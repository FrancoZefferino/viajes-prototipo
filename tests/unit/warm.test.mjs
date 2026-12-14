// v58.8 · warmCities: le pide al service worker que guarde de antemano los archivos de ciudad de los viajes (para abrirlos sin internet).
import { t, done } from './fakeenv.mjs';
import { setManifest, warmCities } from '../../src/data/cargar.js';

const mkSw = ({ active = true, readyMs = 0, boom = false, never = false } = {}) => {
  const sent = [];
  const worker = { postMessage: m => { if (boom) throw new Error('x'); sent.push(m); } };
  return { sent, ready: never ? new Promise(() => {}) : new Promise(ok => setTimeout(() => ok({ active: active ? worker : null }), readyMs)) };
};
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const noLanza = async f => { try { return { v: await f() }; } catch (e) { return { error: e }; } };

setManifest({ paris: 'paris.aaaa1111.js', roma: 'roma.bbbb2222.js', lisboa: 'lisboa.cccc3333.js' });
{
  const sw = mkSw({ readyMs: 5 });
  const r = await warmCities(['paris', 'roma', 'paris', 'atlantida', 'oporto', 42, null, ''], { sw });
  t(r === true && sw.sent.length === 1, 'warmCities: espera al service worker y hace un solo pedido', [r, sw.sent.length]);
  t(eq(sw.sent[0], { t: 'ciudades', urls: ['ciudades/paris.aaaa1111.js', 'ciudades/roma.bbbb2222.js'] }), 'warmCities: pide los archivos (sin repetidos, sin ciudades que la versión no conoce ni sin archivo)', sw.sent[0]);
}
{
  const sw = mkSw();
  t(await warmCities([], { sw }) === false && sw.sent.length === 0, 'warmCities: sin ciudades no pide nada');
  t(await warmCities(undefined, { sw }) === false && await warmCities('paris', { sw }) === false && sw.sent.length === 0, 'warmCities: una lista que no es lista no pide nada ni rompe');
  t(await warmCities(['atlantida'], { sw }) === false && sw.sent.length === 0, 'warmCities: solo ciudades que la versión no conoce: no pide nada');
}
{
  const a = await noLanza(() => warmCities(['paris'], { sw: null }));
  t(!a.error && a.v === false, 'warmCities: sin service worker (navegador viejo, navegación privada): no hace nada y no rompe', a);
  const b = await noLanza(() => warmCities(['paris'], { sw: mkSw({ active: false }) }));
  t(!b.error && b.v === false, 'warmCities: service worker todavía sin activar: no hace nada y no rompe', b);
  const c = await noLanza(() => warmCities(['paris'], { sw: mkSw({ boom: true }) }));
  t(!c.error && c.v === false, 'warmCities: si el pedido al service worker falla, no rompe', c);
  const t0 = Date.now(), d = await noLanza(() => warmCities(['paris'], { sw: mkSw({ never: true }), ms: 40 }));
  t(!d.error && d.v === false && Date.now() - t0 < 1500, 'warmCities: si el service worker nunca contesta, se rinde a tiempo y no rompe', [d, Date.now() - t0]);
  const e = await noLanza(() => warmCities(['paris'], { sw: { get ready() { throw new Error('boom'); } } }));
  t(!e.error && e.v === false, 'warmCities: si preguntar por el service worker falla, no rompe', e);
}
{
  setManifest(null);
  const sw = mkSw();
  t(await warmCities(['paris'], { sw }) === false && sw.sent.length === 0, 'warmCities: sin lista de archivos (desarrollo sin armado) no pide nada');
  setManifest({ paris: 'paris.aaaa1111.js' });
  t(await warmCities(['paris'], { sw }) === true && sw.sent.length === 1, 'warmCities: con la lista de archivos vuelve a andar');
}
done();
