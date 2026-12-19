// v58.21 · Paseos con el recorrido guardado (los generados de src/data/paseos/): qué línea dibuja el mapa.
// Un paseo así trae dos formas del mismo recorrido:
//   traza: el recorrido completo, calculado una vez sobre OpenStreetMap y guardado (para dibujar);
//   path:  un resumen de hasta 12 puntos, que son puntos de la traza (lo que usa el motor: con la traza entera el armado se vuelve lento).
// El motor parte un paseo en tramos y los mide en km sobre el RESUMEN (del paseo derecho o del invertido). Acá cada tramo se pasa a la
// parte de la TRAZA que le corresponde: exacto en cada punto del resumen y proporcional entre dos. Este archivo no pide nada a internet.
import { pathLenKm, subPath } from './utils.js';

const KY = 110.57, kxOf = lat => 111.32 * Math.cos(lat * Math.PI / 180);   // el mismo plano local que utils.js (pathLenKm, subPath)
const CERCA_KM = 0.002;        // un extremo de tramo está «sobre» una cuerda del resumen si queda a menos de 2 m
const memo = new WeakMap(), tablas = new WeakMap();
const lngLat = pts => pts.map(([lat, lng]) => [lng, lat]);
const sinRepetidos = pts => pts.filter((p, i) => i === 0 || Math.abs(p[0] - pts[i - 1][0]) > 1e-12 || Math.abs(p[1] - pts[i - 1][1]) > 1e-12);

// km acumulados en cada punto de un trazado
function acumulado(pts) {
  const kx = kxOf(pts[0][0]), out = [0];
  for (let i = 1; i < pts.length; i++) out.push(out[i - 1] + Math.hypot((pts[i][1] - pts[i - 1][1]) * kx, (pts[i][0] - pts[i - 1][0]) * KY));
  return out;
}

// Para cada punto del resumen: su altura sobre el resumen (S) y la del mismo punto sobre la traza (T). T = null si algún punto del resumen
// no aparece en la traza, en orden (no debería pasar: lo comprueba tests/unit/paseos-datos.test.mjs); entonces se reparte por regla de tres.
function tablaDe(root) {
  let tb = tablas.get(root);
  if (tb) return tb;
  const S = acumulado(root.path), at = acumulado(root.traza);
  let T = [], j = 0;
  for (const [lat, lng] of root.path) {
    while (j < root.traza.length && (root.traza[j][0] !== lat || root.traza[j][1] !== lng)) j++;
    if (j >= root.traza.length) { T = null; break; }
    T.push(at[j]); j++;
  }
  tb = { S, T, Ls: S[S.length - 1], Lt: at[at.length - 1] };
  tablas.set(root, tb);
  return tb;
}

// Altura (km sobre el resumen) de un punto que está sobre el resumen. Si el recorrido pasa dos veces por ahí (ida y vuelta por la misma
// calle), gana la pasada más cercana a la pista (los km que trae el id del tramo). Sin pista: la más cercana al punto.
function alturaEn(path, S, p, pista) {
  const kx = kxOf(path[0][0]);
  let mejor = null, lejos = { d: Infinity, h: 0 };
  for (let i = 0; i < path.length - 1; i++) {
    const ax = (path[i][1] - p[1]) * kx, ay = (path[i][0] - p[0]) * KY;
    const dx = (path[i + 1][1] - path[i][1]) * kx, dy = (path[i + 1][0] - path[i][0]) * KY, len2 = dx * dx + dy * dy;
    const u = len2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
    const d = Math.hypot(ax + u * dx, ay + u * dy), h = S[i] + u * Math.sqrt(len2);
    if (d < lejos.d) lejos = { d, h };
    if (d <= CERCA_KM && pista != null && (mejor == null || Math.abs(h - pista) < Math.abs(mejor - pista))) mejor = h;
  }
  return mejor != null ? mejor : lejos.h;
}

// km sobre el resumen → km sobre la traza
function aTraza(tb, s) {
  const { S, T, Ls, Lt } = tb;
  if (!T || !(Ls > 0)) return Ls > 0 ? s * Lt / Ls : 0;
  if (s <= 0) return T[0];
  for (let i = 0; i < S.length - 1; i++) {
    if (s <= S[i + 1]) { const seg = S[i + 1] - S[i]; return seg > 0 ? T[i] + (s - S[i]) / seg * (T[i + 1] - T[i]) : T[i]; }
  }
  return T[T.length - 1];
}

// → [[lng, lat], …] para dibujar, o null si este paseo no trae traza (se dibuja como siempre: con la ruta pedida o sus puntos unidos).
// it: el paseo, su versión invertida («…~inv») o un tramo («…#a-b») de cualquiera de los dos. byId: los lugares cargados (BY_ID).
export function trazaCoords(it, byId) {
  if (!it || !it.traza || !it.path) return null;
  let c = memo.get(it);
  if (c) return c;
  const k = String(it.id).indexOf('#');
  if (k < 0) c = lngLat(it.rev ? [...it.traza].reverse() : it.traza);
  else {
    const root = byId && byId[it.parent];
    if (!root || !root.traza || !root.path) return null;
    const tb = tablaDe(root), m = /^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)$/.exec(String(it.id).slice(k + 1));
    const a = m ? +m[1] : null, b = m ? +m[2] : null;            // km sobre el resumen del paseo del que salió el tramo (derecho o invertido)
    const p0 = it.path[0], p1 = it.path[it.path.length - 1];
    // del paseo invertido: su km 0 es el final del paseo derecho
    const hIni = alturaEn(root.path, tb.S, it.rev ? p1 : p0, m ? (it.rev ? tb.Ls - b : a) : null);
    const hFin = alturaEn(root.path, tb.S, it.rev ? p0 : p1, m ? (it.rev ? tb.Ls - a : b) : null);
    const parte = sinRepetidos(subPath(root.traza, aTraza(tb, Math.min(hIni, hFin)), aTraza(tb, Math.max(hIni, hFin))));
    c = lngLat(it.rev ? parte.reverse() : parte);
  }
  memo.set(it, c);
  return c;
}

// Qué paseos quedan FUERA de la búsqueda del armado automático: los que traen su recorrido guardado, cuando no se pidieron paseos
// (perDay.paseo en 0 o sin dato). El planificador no elige paseos si no se piden, pero igual los compara con cada lugar («comparten camino»)
// en cada reparto que prueba: medido en la v58.21, una ciudad con paseos llega al MISMO itinerario tardando entre 8 % y 24 % más. Sacándolos
// de entrada (van en «exclude»), el armado sin paseos de esa ciudad queda como antes de tener paseos. No cambia el resultado: un paseo que no
// está en ningún día no pesa en el puntaje. Los paseos escritos a mano y los propios no se tocan acá (las ciudades de siempre arman igual).
// v58.22: tampoco los paseos de siempre que se revisaron con el método nuevo (traen traza y deSiempre: true): París y Roma siguen armando como ayer.
// Sacarlos también a ellos es una propuesta aparte, que necesita el OK de Franco.
export const paseosFueraDelArmado = (perDay, lugares) => ((perDay && perDay.paseo > 0) ? []
  : (lugares || []).filter(it => it.cat === 'paseo' && Array.isArray(it.traza) && !it.custom && !it.deSiempre).map(it => it.id));
