// v58.8 · Carga de ciudades a pedido. Los datos de cada ciudad ya no viajan dentro de la app: un viaje las pide cuando las usa.
// Todo acá es a prueba de fallas: ensureCities nunca lanza (si algo no baja, lo cuenta) y nunca queda esperando para siempre.
import { CITIES } from './cities.js';
import { registerCity, isLoaded } from './index.js';

const listas = () => CITIES.filter(c => c.ready).map(c => c.id);
const esListo = id => typeof id === 'string' && CITIES.some(c => c.id === id && c.ready);
export const readyIds = listas;
export const allLoaded = () => listas().every(isLoaded);

// Todos los ids de ciudad que menciona un estado de la app (la del viaje, las de cada tramo y las de los lugares propios), sin repetir, tolerando cualquier cosa rara.
function mencionadas(st) {
  const out = new Set(), add = id => { if (typeof id === 'string' && id) out.add(id); };
  if (st && typeof st === 'object') {
    const tr = st.trip;
    if (tr && typeof tr === 'object') {
      add(tr.city);
      if (Array.isArray(tr.legs)) for (const l of tr.legs) if (l && typeof l === 'object') add(l.city);
    }
    if (Array.isArray(st.myPlaces)) for (const p of st.myPlaces) if (p && typeof p === 'object') add(p.city);
  }
  return [...out];
}
// Las que esta versión de la app conoce (hay que cargarlas antes de usar el viaje) y las que no (por ejemplo, un viaje guardado con una ciudad de una etapa posterior).
export const stateCities = st => mencionadas(st).filter(esListo);
export const unknownCities = st => mencionadas(st).filter(id => !esListo(id));

// El cargador: id → Promise<{ mano, gen, walks }>. En el navegador baja un archivo (browserLoader); en Node lo arma la prueba.
let cargador = null;
export const setLoader = fn => { cargador = typeof fn === 'function' ? fn : null; };
const enCurso = new Map();   // id → Promise<boolean>: una sola carga por ciudad aunque la pidan varias veces a la vez

function cargarUna(id) {
  if (isLoaded(id)) return Promise.resolve(true);
  if (enCurso.has(id)) return enCurso.get(id);
  const p = (async () => {
    try {
      if (!cargador) return false;
      const raw = await cargador(id);
      if (!raw || typeof raw !== 'object') return false;
      registerCity(id, raw);
      return isLoaded(id);
    } catch (e) { return false; }
  })().finally(() => enCurso.delete(id));   // un fallo no se recuerda: el próximo pedido vuelve a intentar
  enCurso.set(id, p);
  return p;
}

// → { ok, failed, unknown } en el orden en que se pidieron. failed: no se pudo bajar (se puede reintentar). unknown: esta versión no conoce esa ciudad.
export async function ensureCities(ids) {
  const lista = [...new Set(Array.isArray(ids) ? ids.filter(x => typeof x === 'string' && x) : [])];
  const res = await Promise.all(lista.map(async id => !esListo(id) ? 'unknown' : (await cargarUna(id)) ? 'ok' : 'failed'));
  const de = k => lista.filter((_, i) => res[i] === k);
  return { ok: de('ok'), failed: de('failed'), unknown: de('unknown') };
}

// El cargador del navegador: cada ciudad es un archivo docs/ciudades/<id>.<huella>.js que deja sus datos en self.__BC[id] al ejecutarse.
// manifest: { id → nombre de archivo }. Rechaza si el archivo no baja, no deja datos o tarda más de timeoutMs.
export function browserLoader(manifest, { timeoutMs = 20000, doc = typeof document !== 'undefined' ? document : null, win = typeof self !== 'undefined' ? self : globalThis, base = '' } = {}) {
  return id => new Promise((resolve, reject) => {
    const file = manifest && manifest[id];
    if (!file || !doc) { reject(new Error('sin archivo')); return; }
    const s = doc.createElement('script');
    let fin = false, tm = null;
    const cerrar = () => { fin = true; clearTimeout(tm); s.onload = s.onerror = null; if (s.parentNode) s.parentNode.removeChild(s); };
    tm = setTimeout(() => { if (!fin) { cerrar(); reject(new Error('tiempo')); } }, timeoutMs);
    s.onload = () => {
      if (fin) return;
      const raw = win.__BC && win.__BC[id];
      if (win.__BC) delete win.__BC[id];
      cerrar();
      if (raw) resolve(raw); else reject(new Error('sin datos'));
    };
    s.onerror = () => { if (!fin) { cerrar(); reject(new Error('red')); } };
    s.async = true; s.src = base + 'ciudades/' + file;
    doc.head.appendChild(s);
  });
}
