// v58.8 · Cargador de ciudades: pide las ciudades que usa un viaje, una sola vez cada una, y nunca lanza: si algo falla lo cuenta.
import { t, done } from './fakeenv.mjs';
import * as D from '../../src/data/index.js';
import { rawOf } from '../../scripts/ciudades-fuente.mjs';
import { stateCities, unknownCities, setLoader, ensureCities, allLoaded, readyIds, browserLoader } from '../../src/data/cargar.js';
import { CAT } from '../support/catalogo.mjs';

const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const espera = ms => new Promise(r => setTimeout(r, ms));
const noLanza = async f => { try { return { v: await f() }; } catch (e) { return { error: e }; } };

// ---------- qué ciudades usa un viaje guardado ----------
const viaje = { trip: { city: 'florencia', legs: [{ id: 'a', city: 'roma' }, { id: 'b', city: 'florencia' }] }, myPlaces: [{ id: 'uxx', city: 'madrid' }, { id: 'uyy', city: 'roma' }] };
t(eq(stateCities(viaje), ['florencia', 'roma', 'madrid']), 'stateCities: la ciudad del viaje, las de cada tramo y las de los lugares propios, sin repetir', stateCities(viaje));
t(eq(stateCities({ trip: { city: 'roma', legs: [{ city: 'roma' }] }, myPlaces: [] }), ['roma']), 'stateCities: un viaje de una ciudad');
const raros = [null, undefined, 5, 'x', [], {}, { trip: null }, { trip: { legs: 'x' } }, { trip: { city: 7, legs: [null, 3, { city: {} }] } }, { myPlaces: [null, 5, { city: 7 }] }, { trip: { legs: { 0: { city: 'roma' } } } }];
const rr = raros.map(x => noLanza(() => stateCities(x)));
t((await Promise.all(rr)).every(r => !r.error && eq(r.v, [])), 'stateCities: con un estado vacío, roto o raro devuelve [] sin lanzar');
t(eq(stateCities({ trip: { city: 'atlantida', legs: [{ city: 'roma' }] } }), ['roma']) && eq(unknownCities({ trip: { city: 'atlantida', legs: [{ city: 'roma' }, { city: 'kotor' }] }, myPlaces: [{ city: 'narnia' }] }), ['atlantida', 'narnia']), 'una ciudad que no está en el índice no se pide: se informa aparte con unknownCities');

// ---------- ensureCities con un cargador de mentira ----------
const llamadas = []; let modo = 'ok';
setLoader(async id => { llamadas.push(id); if (modo === 'falla') throw new Error('sin red'); if (modo === 'vacio') return undefined; await espera(15); return rawOf(id); });
const veces = id => llamadas.filter(x => x === id).length;

let r = await ensureCities(['roma', 'madrid']);
t(eq(r, { ok: ['roma', 'madrid'], failed: [], unknown: [] }) && D.isLoaded('roma') && D.isLoaded('madrid') && D.BY_ID['w-sena'] === undefined, 'ensureCities carga las que faltan y las registra', r);
await ensureCities(['roma']);
t(llamadas.length === 2, 'una ciudad ya cargada no se vuelve a pedir', llamadas);

const dos = await Promise.all([ensureCities(['venecia']), ensureCities(['venecia', 'roma'])]);
t(veces('venecia') === 1 && dos[0].ok[0] === 'venecia' && eq(dos[1].ok, ['venecia', 'roma']), 'dos pedidos a la vez de la misma ciudad hacen una sola carga', [llamadas, dos]);

modo = 'falla';
r = await noLanza(() => ensureCities(['berlin', 'praga']));
t(!r.error && eq(r.v, { ok: [], failed: ['berlin', 'praga'], unknown: [] }) && !D.isLoaded('berlin') && !D.isLoaded('praga'), 'si el cargador falla, ensureCities no lanza: devuelve las que fallaron', r);
modo = 'ok';
r = await ensureCities(['berlin']);
t(eq(r.ok, ['berlin']) && D.isLoaded('berlin') && veces('berlin') === 2, 'un fallo no se recuerda: el siguiente pedido lo reintenta y carga', [r, llamadas]);

modo = 'vacio';
r = await ensureCities(['viena']);
t(eq(r.failed, ['viena']) && !D.isLoaded('viena'), 'si el cargador no devuelve datos, la ciudad cuenta como fallida');
modo = 'ok';

r = await ensureCities(['atlantida', 'lisboa']);
t(eq(r, { ok: ['lisboa'], failed: [], unknown: ['atlantida'] }) && veces('atlantida') === 0, 'un id que no está en el índice va a unknown y no se pide', r);

setLoader(null);
r = await noLanza(() => ensureCities(['munich']));
t(!r.error && eq(r.v.failed, ['munich']), 'sin cargador configurado, no lanza: falla la ciudad');
setLoader(async id => { llamadas.push(id); await espera(15); return rawOf(id); });

const entradas = await Promise.all([undefined, null, 'roma', [null, 5, {}, 'roma', 'roma']].map(x => noLanza(() => ensureCities(x))));
t(entradas.every(e => !e.error) && eq(entradas[0].v.ok, []) && eq(entradas[3].v.ok, ['roma']), 'ensureCities tolera entradas raras (undefined, null, ids repetidos o que no son texto)', entradas.map(e => e.error && e.error.message));

r = await ensureCities(['oporto', 'amsterdam', 'florencia']);
t(eq(r.ok, ['oporto', 'amsterdam', 'florencia']), 'el resultado respeta el orden en que se pidieron', r);

t(allLoaded() === false, 'allLoaded: todavía faltan ciudades');
r = await ensureCities(readyIds());
t(readyIds().length === CAT.ciudades && r.failed.length === 0 && r.unknown.length === 0 && allLoaded() && D.loadedIds().length === CAT.ciudades, `ensureCities(readyIds()) deja las ${CAT.ciudades} ciudades cargadas`);

// ---------- el cargador del navegador (con un document de mentira) ----------
const RAW = { mano: [], gen: [], walks: [] };
const falso = comportamiento => {
  const win = {}, quitados = [], creados = [];
  const doc = { createElement: tag => { const s = { tag }; creados.push(s); return s; },
    head: { appendChild(s) { s.parentNode = this; setTimeout(() => comportamiento(s, win), 0); }, removeChild(s) { s.parentNode = null; quitados.push(s); } } };
  return { doc, win, quitados, creados };
};
const MAN = { roma: 'roma.abcd1234.js' };
let f = falso((s, win) => { win.__BC = { roma: RAW }; s.onload && s.onload(); });
let v = await noLanza(() => browserLoader(MAN, { doc: f.doc, win: f.win })('roma'));
t(v.v === RAW && f.creados[0].src === 'ciudades/roma.abcd1234.js' && f.win.__BC.roma === undefined && f.quitados.length === 1, 'browserLoader: baja el archivo, toma los datos que dejó, borra la entrada y saca el script', [v, f.creados[0] && f.creados[0].src]);
f = falso((s) => s.onerror && s.onerror());
v = await noLanza(() => browserLoader(MAN, { doc: f.doc, win: f.win })('roma'));
t(v.error && f.quitados.length === 1, 'browserLoader: si el archivo no baja (onerror), rechaza');
f = falso(() => {});
const t0 = Date.now(); v = await noLanza(() => browserLoader(MAN, { doc: f.doc, win: f.win, timeoutMs: 30 })('roma'));
t(v.error && Date.now() - t0 < 1000 && f.quitados.length === 1, 'browserLoader: si no responde, se corta por tiempo (no queda esperando para siempre)', Date.now() - t0);
await espera(5);
f = falso((s, win) => { s.onload && s.onload(); });
v = await noLanza(() => browserLoader(MAN, { doc: f.doc, win: f.win })('roma'));
t(v.error, 'browserLoader: si el archivo cargó pero no dejó datos, rechaza');
v = await noLanza(() => browserLoader(MAN, { doc: f.doc, win: f.win })('kotor'));
t(v.error && f.creados.length === 1, 'browserLoader: una ciudad que no está en el manifiesto rechaza sin crear ningún script');
f = falso((s, win) => { setTimeout(() => { win.__BC = { roma: RAW }; s.onload && s.onload(); }, 60); });
v = await noLanza(() => browserLoader(MAN, { doc: f.doc, win: f.win, timeoutMs: 20 })('roma'));
await espera(80);
t(v.error && f.quitados.length === 1, 'browserLoader: una respuesta tardía (después del corte por tiempo) no rompe nada');

done();
