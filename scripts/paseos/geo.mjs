// v58.21 · Geometría de los paseos a pie generados. Puro: no lee archivos ni usa internet.
// Los puntos son [latitud, longitud]. Todo se mide en el mismo plano local que usa la app (src/lib/utils.js: pathLenKm, projectOnPath),
// así los km que calcula el generador son los que después muestra y reparte la app.
import { pathLenKm, projectOnPath } from '../../src/lib/utils.js';

const KY = 110.57, kxOf = lat => 111.32 * Math.cos(lat * Math.PI / 180);
export const TRAZA_TOL_M = 4, TRAZA_MAX = 250;       // la traza guardada: a 4 m del recorrido calculado, hasta 250 puntos
export const RESUMEN_TOL_M = 10, RESUMEN_MAX = 12;   // el resumen que usa el motor: hasta 12 puntos de la traza (mínimo 3)

const aMetros = pts => { const kx = kxOf(pts[0][0]) * 1000, ky = KY * 1000; return pts.map(p => [p[1] * kx, p[0] * ky]); };
const acumuladoM = m => { const out = [0]; for (let i = 1; i < m.length; i++) out.push(out[i - 1] + Math.hypot(m[i][0] - m[i - 1][0], m[i][1] - m[i - 1][1])); return out; };
// distancia (m) del punto p al segmento a–b, todo en metros
const aSegmento = (p, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], len2 = dx * dx + dy * dy, px = p[0] - a[0], py = p[1] - a[1];
  const u = len2 ? Math.max(0, Math.min(1, (px * dx + py * dy) / len2)) : 0;
  return Math.hypot(px - u * dx, py - u * dy);
};

// Saca los puntos que no cambian la forma: ninguno de los quitados queda a más de tolM metros de la línea que queda (Douglas–Peucker),
// y nunca devuelve más de `max`: si no alcanzan, se queda con los que más forma dan. Devuelve los mismos puntos, no copias.
export function simplificar(pts, tolM, max = Infinity) {
  const n = pts.length;
  if (n <= 2) return pts.slice();
  const m = aMetros(pts);
  const peor = (i, j) => {            // el punto más alejado de la cuerda i–j
    let d = -1, k = -1;
    for (let q = i + 1; q < j; q++) { const e = aSegmento(m[q], m[i], m[j]); if (e > d) { d = e; k = q; } }
    return { i, j, d, k };
  };
  const tramos = [peor(0, n - 1)], quedan = new Set([0, n - 1]);
  while (quedan.size < max) {
    let b = -1;
    for (let q = 0; q < tramos.length; q++) if (tramos[q].k >= 0 && (b < 0 || tramos[q].d > tramos[b].d)) b = q;
    if (b < 0 || tramos[b].d <= tolM) break;
    const { i, j, k } = tramos[b];
    quedan.add(k);
    tramos.splice(b, 1, peor(i, k), peor(k, j));
  }
  return pts.filter((_, i) => quedan.has(i));
}

// el punto de adentro (ni el primero ni el último) más cercano a la mitad del recorrido
function delMedio(pts) {
  const acc = acumuladoM(aMetros(pts)), mitad = acc[acc.length - 1] / 2;
  let best = 1;
  for (let i = 1; i < pts.length - 1; i++) if (Math.abs(acc[i] - mitad) < Math.abs(acc[best] - mitad)) best = i;
  return pts[best];
}

// La respuesta del servicio de rutas ([[longitud, latitud], …]) → la traza que se guarda: [latitud, longitud] con 5 decimales, sin puntos
// repetidos seguidos, simplificada a 4 m y con 250 puntos como mucho. Guarda siempre un punto intermedio (el resumen lleva 3 puntos de la traza).
export function trazaDe(coords) {
  const pts = [];
  for (const c of coords) {
    const p = [+(+c[1]).toFixed(5), +(+c[0]).toFixed(5)], u = pts[pts.length - 1];
    if (!u || u[0] !== p[0] || u[1] !== p[1]) pts.push(p);
  }
  const out = simplificar(pts, TRAZA_TOL_M, TRAZA_MAX);
  return out.length < 3 && pts.length >= 3 ? [pts[0], delMedio(pts), pts[pts.length - 1]] : out;
}

// El resumen que usa el motor: hasta `max` puntos, todos de la traza (los mismos, en orden, con el primero y el último). Mínimo 3 si la traza los tiene.
export function resumenDe(traza, max = RESUMEN_MAX) {
  const r = simplificar(traza, RESUMEN_TOL_M, max);
  return r.length < 3 && traza.length >= 3 ? [traza[0], delMedio(traza), traza[traza.length - 1]] : r;
}

// En qué posición de la traza está cada punto del resumen, buscando hacia adelante (igual que src/lib/traza.js). null si alguno no está, en orden.
export function indicesDe(resumen, traza) {
  const out = [];
  let j = 0;
  for (const [lat, lng] of resumen) {
    while (j < traza.length && (traza[j][0] !== lat || traza[j][1] !== lng)) j++;
    if (j >= traza.length) return null;
    out.push(j); j++;
  }
  return out;
}

// puntos cada `paso` metros a lo largo del trazado (en metros del plano local)
function muestras(pts, paso) {
  const m = aMetros(pts), out = [m[0]];
  let carry = 0;
  for (let i = 1; i < m.length; i++) {
    const [ax, ay] = m[i - 1], [bx, by] = m[i], L = Math.hypot(bx - ax, by - ay);
    let t = paso - carry;
    while (t <= L) { out.push([ax + (bx - ax) * t / L, ay + (by - ay) * t / L]); t += paso; }
    carry = L - (t - paso);
  }
  return out;
}

// Qué parte del recorrido (0 a 1) pasa otra vez por donde ya pasó. La misma medida que usa la app para revisar caminatas
// (retrace en src/lib/routing.js): muestras cada 10 m; una cuenta si queda a menos de 12 m de otra de 80 m antes o más.
export function retroceso(traza) {
  if (!traza || traza.length < 2) return 0;
  const q = muestras(traza, 10), SALTO = 8, CERCA2 = 12 * 12;
  let n = 0;
  for (let i = SALTO; i < q.length; i++) {
    for (let j = 0; j <= i - SALTO; j++) {
      const dx = q[j][0] - q[i][0], dy = q[j][1] - q[i][1];
      if (dx * dx + dy * dy < CERCA2) { n++; break; }
    }
  }
  const largoM = pathLenKm(traza) * 1000;
  return largoM > 0 ? Math.min(1, n * 10 / largoM) : 0;
}

// Qué parte de `a` (0 a 1) va por donde va `b`: muestras de `a` cada 25 m que quedan a menos de 30 m de `b`.
export function solape(a, b) {
  if (!a || !b || a.length < 2 || b.length < 2) return 0;
  const kx = kxOf(a[0][0]) * 1000, ky = KY * 1000, mb = b.map(p => [p[1] * kx, p[0] * ky]), q = muestras(a, 25);
  let n = 0;
  for (const p of q) {
    for (let i = 1; i < mb.length; i++) if (aSegmento(p, mb[i - 1], mb[i]) <= 30) { n++; break; }
  }
  return n / q.length;
}

export const largoKm = traza => pathLenKm(traza);
export const distM = (traza, p) => projectOnPath(traza, p).dist * 1000;     // metros del punto {lat, lng} a la traza
export const alturaKm = (traza, p) => projectOnPath(traza, p).t;            // km recorridos hasta el punto de la traza más cercano
export const entreM = (a, b) => { const kx = kxOf(a.lat) * 1000; return Math.hypot((b.lng - a.lng) * kx, (b.lat - a.lat) * KY * 1000); };   // metros en línea recta

// Cada vez que la traza pasa a menos de tolM metros del punto: [{ t: km recorridos, d: metros }], en orden de recorrido.
// Hace falta para saber si las anclas quedaron en orden cuando el recorrido pasa dos veces cerca de una (una punta, un cruce).
export function pasadas(traza, p, tolM) {
  const m = aMetros(traza), kx = kxOf(traza[0][0]) * 1000, pm = [p.lng * kx, p.lat * KY * 1000], out = [];
  let acc = 0, cur = null;
  for (let i = 1; i < m.length; i++) {
    const a = m[i - 1], b = m[i], dx = b[0] - a[0], dy = b[1] - a[1], len2 = dx * dx + dy * dy, seg = Math.sqrt(len2);
    const u = len2 ? Math.max(0, Math.min(1, ((pm[0] - a[0]) * dx + (pm[1] - a[1]) * dy) / len2)) : 0;
    const d = Math.hypot(pm[0] - a[0] - u * dx, pm[1] - a[1] - u * dy);
    if (d <= tolM) {
      if (!cur) { cur = { t: (acc + u * seg) / 1000, d }; out.push(cur); }
      else if (d < cur.d) { cur.t = (acc + u * seg) / 1000; cur.d = d; }
    } else cur = null;
    acc += seg;
  }
  return out;
}
