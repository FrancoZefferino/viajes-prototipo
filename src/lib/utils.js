import { fmtLocal } from '../data/monedas.js';
export const hm = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
// Venecia: en qué isla está un lugar (sin island = la isla grande). En otras ciudades todo es "main".
export const islandOf = it => (it && it.island) || 'main';
export const ISLAND_KM = 1.5;   // cruzar a otra isla (vaporetto) "cuesta" como caminar esto de más
// distancia para comparar recorridos: en línea recta, más el cruce si hay que tomar un vaporetto
export const hopKm = (a, b) => distKm(a, b) + (islandOf(a) !== islandOf(b) ? ISLAND_KM : 0);
export const fmt = m => { m = Math.round(m); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
export const fmtDur = m => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h ? `${h} h${r ? ' ' + r + ' min' : ''}` : `${r} min`; };
let SYM = '€';                                   // moneda de la ciudad activa: su símbolo de siempre (€ £ Kč) o su código (HUF, TRY, DKK…)
export const setCurrency = s => { SYM = s; };
export const money = n => fmtLocal(n, SYM);       // «€ 9,00», «£ 45,50», «HUF 2.700» (forintes y coronas islandesas sin decimales)
export const km = n => n.toFixed(1).replace('.', ',') + ' km';
export const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const fmtDay = d => d.toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' });
export const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// ¿El texto tiene, para cada palabra de la búsqueda, una palabra que empieza igual? («lon» → «Londres», no «Barcelona»; «san seb» → «San Sebastián»). Sin tildes ni mayúsculas.
export const coincide = (consulta, texto) => {
  const palabras = s => norm(String(s || '')).split(/[^a-z0-9]+/).filter(Boolean);
  const pide = palabras(consulta), hay = palabras(texto);
  return pide.every(q => hay.some(w => w.startsWith(q)));
};
// Cantidad de personas de una entrada: siempre un entero de 1 a MAX_QTY (lo escrito a mano puede venir con decimales, negativo, vacío o enorme)
export const MAX_QTY = 20;
export const clampQty = v => { const n = Number(String(v == null ? '' : v).trim().replace(',', '.')); return Number.isFinite(n) ? Math.min(MAX_QTY, Math.max(1, Math.round(n))) : 1; };
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Texto plano → HTML seguro: escapa y deja los saltos de línea como <br>. Las notas y las descripciones se guardan tal cual se escribieron y se escapan UNA vez, al dibujarlas.
export const escBr = s => (s == null ? '' : esc(s)).replace(/\r?\n/g, '<br>');
export function hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
export function distKm(a, b) {
  const R = 6371, r = x => x * Math.PI / 180, dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// ---- geometría de un trazado [[lat,lng],...] (en km, plano local de París) ----
const KY = 110.57, kxOf = lat => 111.32 * Math.cos(lat * Math.PI / 180);
export function pathLenKm(path) {
  const kx = kxOf(path[0][0]);
  let acc = 0;
  for (let i = 0; i < path.length - 1; i++) acc += Math.hypot((path[i + 1][1] - path[i][1]) * kx, (path[i + 1][0] - path[i][0]) * KY);
  return acc;
}
// Punto del trazado más cercano a p: { dist (km hasta el trazado), t (km recorridos sobre el trazado hasta ese punto), lat, lng }
export function projectOnPath(path, p) {
  const kx = kxOf(path[0][0]);
  let best = { dist: Infinity, t: 0, lat: path[0][0], lng: path[0][1] }, acc = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const [la, lo] = path[i], [lb, lob] = path[i + 1];
    const ax = (lo - p.lng) * kx, ay = (la - p.lat) * KY, dx = (lob - lo) * kx, dy = (lb - la) * KY;
    const len2 = dx * dx + dy * dy, seg = Math.sqrt(len2);
    const u = len2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
    const d = Math.hypot(ax + u * dx, ay + u * dy);
    if (d < best.dist) best = { dist: d, t: acc + u * seg, lat: la + u * (lb - la), lng: lo + u * (lob - lo) };
    acc += seg;
  }
  return best;
}
// Parte del trazado entre los km t0 y t1
export function subPath(path, t0, t1) {
  const kx = kxOf(path[0][0]), out = [];
  const at = (i, u) => [path[i][0] + u * (path[i + 1][0] - path[i][0]), path[i][1] + u * (path[i + 1][1] - path[i][1])];
  let acc = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const seg = Math.hypot((path[i + 1][1] - path[i][1]) * kx, (path[i + 1][0] - path[i][0]) * KY), a = acc, b = acc + seg;
    acc = b;
    if (b < t0 || a > t1) continue;
    if (!out.length) out.push(at(i, seg ? Math.max(0, (t0 - a) / seg) : 0));
    if (b <= t1) out.push(at(i, 1));
    else { out.push(at(i, (t1 - a) / seg)); break; }
  }
  return out.length >= 2 ? out : [path[0], path[path.length - 1]];
}
