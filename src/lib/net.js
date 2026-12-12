// =====================================================================
// Ritmo hacia los servicios públicos de respaldo (v55).
//
// OpenStreetMap pide como máximo 1 pedido por segundo, tanto en las rutas (routing.openstreetmap.de) como en las
// búsquedas (Nominatim). Cada servicio tiene su semáforo: deja salir los pedidos de a uno, con un mínimo de tiempo
// entre uno y otro, y se puede frenar más si el servicio pide esperar (429 con retry-after).
//
// Los valores de fábrica se pueden cambiar sin tocar el código, para las pruebas:
//   globalThis.__belancoTune = { routeGapMs: 0, searchGapMs: 0, searchTimeoutMs: 300 }
// =====================================================================
export const LIMITS = {
  routeGapMs: 1100,        // entre pedidos de rutas al servicio público
  searchGapMs: 1100,       // entre pedidos de búsqueda a Nominatim
  searchTimeoutMs: 8000,   // lo máximo que se espera la respuesta de cada servicio de búsqueda
  flushWaitMs: 4000,       // espera antes de volver a guardar las rutas si el guardado falló (se multiplica por el intento)
  routeRetryMs: 1200,      // espera entre intentos seguidos de una ruta al servicio público (se multiplica por el intento)
  authCoolMs: 60000,       // espera entre un código de la cuenta y el siguiente (el servicio de cuentas pide 60 s)
};
const WAIT_MAX = 60000;    // por más que un servicio pida, no se frena más de 1 minuto

export function limit(name) {
  const o = globalThis.__belancoTune, v = o && typeof o === 'object' ? o[name] : undefined;
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : LIMITS[name];
}

// Un reloj que no se puede mover (Date.now sí: las pruebas y los cambios de hora del teléfono lo mueven)
const clock = () => (typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now());

export function makeGate(name) {
  let next = 0;   // desde cuándo puede salir el próximo pedido
  return {
    // Cada quien que llama reserva su lugar enseguida; si todavía no es su hora, espera.
    // La promesa trae .cancel(): si ya no hace falta, devuelve el lugar (solo si nadie reservó después de él).
    wait() {
      const t = clock(), at = Math.max(t, next), mine = at + limit(name);
      next = mine;
      let timer = null;
      const p = new Promise(res => { if (at > t) timer = setTimeout(res, at - t); else res(); });
      p.cancel = () => { clearTimeout(timer); if (next === mine) next = at; };
      return p;
    },
    // El servicio pidió esperar (ms): nadie sale antes, hasta 1 minuto
    penalize(ms) {
      if (typeof ms !== 'number' || !Number.isFinite(ms) || ms <= 0) return;
      const t = clock();
      next = Math.max(next, t + Math.min(ms, WAIT_MAX));
    },
    nextIn: () => Math.max(0, next - clock()),
  };
}
