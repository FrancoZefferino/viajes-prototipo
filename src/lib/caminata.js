// v58.50 · Caminatas 1: cuánto se camina en un día y de qué está hecho ese número.
// Lee el resultado de simulate() (src/lib/optimizer.js). Las funciones de este archivo solo muestran; las dos constantes de abajo las usa además el armado.
// v58.59 · Caminatas 6A: el armado (lib/autoplan.js) usa además totalDia(desgloseDia(sim)) para ordenar los días por cansancio: el día que menos
// se camina va al 3, al 6 y al 9 del viaje. Cambiar cómo se cuenta el total cambia ese orden (no qué lugares se eligen ni los tramos).
//   traslados → los tramos a pie entre lugares, con la ida desde el alojamiento y la vuelta
//   paseos    → los km de los paseos a pie del día (enteros, invertidos o partidos en tramos: cada tramo trae su parte)
//   visitas   → 200 m por lugar visitado. Es un mínimo estimado (decisión de Franco del 23/12/2026): un piso, no una medición
// v58.51 · Caminatas 2: el armado usa estas dos constantes para comparar el día contra su máximo (paso 3 de simulate()): el número que se ve
// y el que el armado respeta se cuentan igual.
export const VISITA_KM = 0.2;
export const CATS_VISITA = ['monumento', 'museo', 'parque', 'excursion'];   // las tiendas, los restaurantes y los paseos a pie no suman

// rutaReal(it): ¿los km de esta caminata propia salen de una ruta real? (los de un paseo del catálogo siempre salen de su recorrido)
export function desgloseDia(sim, { rutaReal = () => true } = {}) {
  const pasos = (sim && sim.steps) || [];
  const tramos = [...pasos.map(s => s.leg), sim && sim.back].filter(Boolean);
  const aPie = tramos.filter(l => l.mode === 'walk');
  const paseos = pasos.filter(s => s.it && s.it.cat === 'paseo');
  const nVisitas = pasos.filter(s => s.it && CATS_VISITA.includes(s.it.cat)).length;   // «solo por fuera» también cuenta
  return {
    // v58.61 · subidas: un tramo que va por un funicular o un teleférico también se camina, hasta la estación de abajo (si se va a pie) y
    // arriba, de la parada al lugar (l.pieKm, lo anota simulate()). Va en este renglón. En una ciudad sin subidas no suma nada.
    traslados: aPie.reduce((s, l) => s + (l.km || 0), 0) + tramos.reduce((s, l) => s + (l.sub && l.pieKm > 0 ? l.pieKm : 0), 0),
    paseos: paseos.reduce((s, p) => s + (p.it.km || 0), 0),
    visitas: nVisitas * VISITA_KM,
    nVisitas,
    // v58.58 · Caminatas 5B: lo que se camina hasta las estaciones de los tramos en transporte que tienen línea. Lo calcula el armado
    // (paso 3 de simulate(), l.estKm) y es el mismo número con el que compara el día contra su máximo. Es estimado.
    estaciones: [...pasos.map(s => s.leg), sim && sim.back].reduce((s, l) => s + (l && l.mode === 'transit' && l.estKm > 0 ? l.estKm : 0), 0),
    trasladosAprox: aPie.some(l => !l.real) || tramos.some(l => !!l.sub && l.pieKm > 0),   // un tramo sin ruta real es la línea recta por 1,3 (y lo que se camina en una subida siempre es estimado)
    paseosAprox: paseos.some(p => !!p.it.custom && !rutaReal(p.it)),
  };
}

// Un renglón se ve de a 10 m bajo 1 km y de a 100 m desde 1 km. Se cuenta en enteros de 10 m para que la suma cierre sin errores de coma flotante.
const de10m = km => { const k = (km || 0) + 1e-9, u = Math.round(k * 100); return u < 100 ? u : Math.round(k * 10) * 10; };
export const visto = km => de10m(km) / 100;
export function fmtRenglon(km) { const u = de10m(km); return u < 100 ? u * 10 + ' m' : (u / 100).toFixed(1).replace('.', ',') + ' km'; }

// El total del día es la suma de los renglones tal como se ven, a un decimal (el medio va para arriba).
// v58.58: son cuatro; se suma «Hasta las estaciones» (si el día no tiene tramos con línea, vale 0 y el total es el de siempre).
export const totalDia = d => Math.round((de10m(d.traslados) + de10m(d.paseos) + de10m(d.visitas) + de10m(d.estaciones)) / 10) / 10;
export const fmtTotal = km => '≈ ' + (km || 0).toFixed(1).replace('.', ',') + ' km';   // «≈»: incluye una estimación

// v58.53 · ¿Este tramo va en transporte solo por el máximo a pie por tramo? (a pie se llegaría igual o antes; nadie lo fijó a mano y no lo pasó
// a transporte el máximo del día, que tienen su propia nota). Es para decirlo en el renglón: «según tu preferencia de caminata».
// Con prioridad «comodidad» un tramo dentro del tope también puede ir en transporte, pero solo cuando el transporte llega antes: no entra acá.
// v58.56: vale igual para un tramo en taxi, comparando con lo que tarda el taxi (l.min), no con el transporte público.
// v58.57: y para uno en auto, comparando con lo que tarda el auto.
export function porTopeDeTramo(l) {
  if (!l || (l.mode !== 'transit' && l.mode !== 'taxi' && l.mode !== 'auto') || l.forced || l.capped || l.boat || l.exc) return false;
  const otro = l.mode === 'transit' ? l.transitMin : l.min;
  return Number.isFinite(l.walkMin) && Number.isFinite(otro) && l.walkMin <= otro;
}

// Resumen del viaje. dias: una entrada por jornada → { d, fecha, total, paradas } (total = totalDia de esa jornada).
// Dos jornadas con la misma fecha (el día que se cambia de ciudad) son un solo día para quien viaja.
// El promedio se hace con los días que tienen al menos una parada; el día más caminado abre en su primera jornada con paradas (nunca en una libre).
export function resumenViaje(dias) {
  const porFecha = new Map();
  for (const j of dias || []) {
    const g = porFecha.get(j.fecha) || { ds: [], u: 0, paradas: 0 };   // u: décimas de km, en enteros · ds: las jornadas de esa fecha que tienen paradas
    g.u += Math.round((j.total || 0) * 10); g.paradas += j.paradas || 0;
    if (j.paradas > 0) g.ds.push(j.d);
    porFecha.set(j.fecha, g);
  }
  const todos = [...porFecha.values()], con = todos.filter(g => g.paradas > 0);
  const u = todos.reduce((s, g) => s + g.u, 0);
  const top = con.reduce((m, g) => (m && m.u >= g.u ? m : g), null);   // ante un empate queda el primero
  return { total: u / 10, dias: con.length, promedio: con.length ? Math.round(u / con.length) / 10 : 0, max: top ? { d: top.ds[0], total: top.u / 10, ds: top.ds } : null };   // d: la primera jornada con paradas de ese día (nunca una libre)
}
