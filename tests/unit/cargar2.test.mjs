// v58.8 · Arranque y recorridos con ciudades a pedido: qué se baja antes de usar un viaje (propio, de una copia o de un enlace) y qué pasa si algo no baja.
// Esta prueba NO carga todas las ciudades de entrada: parte de cero y comprueba que lo que hace falta se baja ANTES de validar.
import { t, done } from './fakeenv.mjs';
import * as D from '../../src/data/index.js';
import { rawOf } from '../../scripts/ciudades-fuente.mjs';
import { setLoader, ensureCities, readyIds, allLoaded, arranque, unknownPlaceIds, prepareState } from '../../src/data/cargar.js';
const { restoreTrip } = await import('../../src/lib/backup.js');
const { decodeLink, encodeLink } = await import('../../src/lib/share.js');
import { readFileSync } from 'node:fs';

globalThis.location = { origin: 'https://x.test', pathname: '/' };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const noLanza = async f => { try { return { v: await f() }; } catch (e) { return { error: e }; } };
const ids = JSON.parse(readFileSync(new URL('./fixtures/ids-v587.json', import.meta.url), 'utf8'));
const roma = ids.roma[0], roma2 = ids.roma[1], vene = ids.venecia[0], vene2 = ids.venecia[1];

const llamadas = []; let caidas = new Set();
setLoader(async id => { llamadas.push(id); if (caidas.has(id)) throw new Error('sin red'); return rawOf(id); });
const veces = id => llamadas.filter(x => x === id).length;
const viajeDe = (...ciudades) => ({ trip: { city: ciudades[0], legs: ciudades.map((c, i) => ({ id: 'L' + i, city: c })) } });

// ---------- arranque: el aviso que deja boot.js para main.js ----------
t(eq(arranque, { failed: [], unknown: [] }), 'arranque: parte vacío (nada falló)', arranque);

// ---------- qué lugares menciona un estado que todavía no están cargados ----------
const estado = {
  trip: { city: 'roma', legs: [{ id: 'a', city: 'roma' }] },
  myPlaces: [{ id: 'uabc', city: 'roma' }],
  customWalks: [{ id: 'cw1', from: roma, to: roma2 }],
  assign: [{ id: roma, day: 0 }, { id: 'uabc', day: 0 }, { id: 'cw1', day: 0 }, { id: vene, day: 9999 }],
  tickets: [{ id: 't1', placeId: vene2 }, { id: 't2', placeId: 'uabc' }],
};
t(eq(unknownPlaceIds(estado).sort(), [roma, roma2, vene, vene2].sort()), 'unknownPlaceIds: con nada cargado devuelve los lugares de visitas, entradas y paseos; no cuenta los lugares propios ni los paseos propios', unknownPlaceIds(estado));
const raros = [null, undefined, 5, 'x', [], {}, { assign: 'x', tickets: [null, 3, {}], customWalks: [null, {}, { from: 7 }], myPlaces: 4 }, { assign: [null, 7, { id: {} }] }];
const rr = await Promise.all(raros.map(x => noLanza(() => unknownPlaceIds(x))));
t(rr.every(r => !r.error && Array.isArray(r.v)), 'unknownPlaceIds: tolera estados rotos o raros sin lanzar');

// ---------- prepareState: una ciudad que no baja ----------
caidas = new Set(['berlin']);
let r = await noLanza(() => prepareState(viajeDe('berlin')));
t(!r.error && eq(r.v, { ok: false, failed: ['berlin'], unknown: [] }) && !D.isLoaded('berlin'), 'prepareState: si la ciudad del viaje no baja devuelve ok:false y cuál falló, sin lanzar', r.error || r.v);
caidas.clear();
r = await prepareState(viajeDe('berlin'));
t(r.ok && D.isLoaded('berlin') && veces('berlin') === 2, 'prepareState: el fallo no se recuerda; al reintentar con conexión baja y queda ok', [r, veces('berlin')]);

// ---------- una ciudad que esta versión no conoce (viaje guardado por una etapa posterior) ----------
r = await noLanza(() => prepareState({ trip: { city: 'atlantida', legs: [{ id: 'a', city: 'atlantida' }] } }));
t(!r.error && r.v.ok && eq(r.v.unknown, ['atlantida']) && D.isLoaded('paris') && veces('atlantida') === 0, 'prepareState: una ciudad desconocida no lanza, se informa en unknown y se deja cargada París (la que muestra el mapa en su lugar)', r.error || [r.v, llamadas]);

// ---------- varios estados a la vez (por ejemplo, todos los viajes de una copia) ----------
r = await prepareState([viajeDe('praga'), viajeDe('viena', 'praga'), null, 5]);
t(r.ok && D.isLoaded('praga') && D.isLoaded('viena') && veces('praga') === 1, 'prepareState acepta una lista de estados: baja la unión, sin repetir, ignorando lo que no es un estado', [r, llamadas.slice(-3)]);

// ---------- abrir un enlace: se baja lo del enlace ANTES de validarlo ----------
const payload = {
  v: 1, name: 'Roma en dos días',
  legs: [{ id: 'a', city: 'roma', start: '2027-03-01', end: '2027-03-02' }],
  assign: [{ id: roma, day: 0, time: '09:30' }],
  mine: [{ id: 'uabc', city: 'londres', name: 'Mi lugar', cat: 'museo', lat: 51.5, lng: -0.12 }],
  days: [{ date: '2027-03-01', city: 'roma', stops: [[roma, 570, 630]] }],
};
const frag = (await encodeLink(payload)); const hash = frag.slice(frag.indexOf('#'));
let sin = await decodeLink(hash);
t(typeof sin !== 'string' && sin.core.assign.length === 0 && sin.core.dropped.assign === 1 && sin.shown[0].stops.length === 0 && !D.isLoaded('roma'), 'decodeLink sin prepare y sin la ciudad cargada: la visita se descarta (esto es lo que prepare evita)', sin.core && sin.core.dropped);
const pedidos = []; let alValidar = null;
const prepare = async ciudades => { pedidos.push(ciudades.slice()); const x = await prepareState({ trip: { legs: ciudades.map(city => ({ city })) } }); alValidar = D.isLoaded('roma'); return x.ok; };
const con = await decodeLink(hash, { prepare });
t(typeof con !== 'string' && pedidos.length === 1 && eq([...pedidos[0]].sort(), ['londres', 'roma']) && alValidar === true && con.core.assign.length === 1 && con.shown[0].stops.length === 1 && con.shown[0].stops[0].id === roma, 'decodeLink con prepare: le pasa las ciudades de los tramos y de los lugares propios, la espera, y recién ahí valida: la visita queda', [pedidos, con.core && con.core.dropped]);
const noOk = await decodeLink(hash, { prepare: async () => false });
const rompe = await decodeLink(hash, { prepare: async () => { throw new Error('sin red'); } });
t(noOk === 'ciudades' && rompe === 'ciudades', 'decodeLink: si prepare dice que no (o lanza), devuelve «ciudades» en vez de abrir un viaje incompleto', [noOk, rompe]);
let llamo = 0;
const malo = await decodeLink('#viaje=p.@@@', { prepare: async () => { llamo++; return true; } });
const grande = await decodeLink('#viaje=x', { prepare: async () => { llamo++; return true; } });
t(malo === 'formato' && grande === 'formato' && llamo === 0, 'decodeLink: un enlace roto no dispara ninguna descarga', [malo, grande, llamo]);

// ---------- una copia con visitas y entradas de otra ciudad que no es del viaje: nada se descarta sin avisar ----------
const copia = {
  trip: { city: 'roma', legs: [{ id: 'a', city: 'roma', start: '2027-03-01', end: '2027-03-03', hotel: null }], start: '2027-03-01', days: 3 },
  assign: [{ id: roma, day: 0, uid: 'u1' }, { id: vene, day: 9999, uid: 'u2' }],
  tickets: [{ id: 't1', placeId: vene, date: '2027-03-02', time: '10:00', qty: 2, price: 30, cur: '€', provider: 'GetYourGuide', option: 'General', holder: '', email: '', code: '', files: [] }],
  customWalks: [], myPlaces: [], transfers: {}, cuts: {},
};
let res = restoreTrip(copia, () => 'nuevo');
t(res && res.dropped.assign === 1 && res.dropped.tickets === 1 && res.total === 2, 'restoreTrip con Venecia sin cargar: descarta 1 visita y 1 entrada (esto es lo que hay que evitar)', res && res.dropped);
t(eq(unknownPlaceIds(copia), [vene]) && !D.isLoaded('venecia'), 'unknownPlaceIds detecta en la copia el lugar de una ciudad sin cargar (una sola vez, aunque tenga visita y entrada)', unknownPlaceIds(copia));
r = await prepareState(copia);
t(r.ok && !D.isLoaded('venecia') && veces('venecia') === 0, 'prepareState sin la opción orphans NO baja todo por lugares sueltos (el arranque no se vuelve pesado)', llamadas.slice(-3));

// si algunas ciudades no bajan, pero ninguna hace falta para los lugares sueltos, la copia se puede restaurar igual
const antes = llamadas.length;
const X = readyIds().find(id => !D.isLoaded(id) && id !== 'venecia');      // una ciudad cualquiera que no baja
caidas = new Set([X]);
r = await prepareState(copia, { orphans: true });
res = restoreTrip(copia, () => 'nuevo');
t(r.ok && r.failed.length === 0 && D.isLoaded('venecia') && res && res.total === 0 && res.state.assign.length === 2 && res.state.tickets.length === 1, 'prepareState con orphans: baja todas las ciudades; si la que falla no era la que hacía falta, igual queda ok y la copia se restaura completa', [r, res && res.dropped]);
t(!allLoaded() && !D.isLoaded(X) && llamadas.length > antes, 'con una ciudad que no baja, allLoaded sigue en false (se podrá reintentar)');

// si la que no baja es justo la que tiene los lugares sueltos, no hay forma de comprobarlos: ok:false (la app avisa y no restaura a medias)
const copia2 = { ...copia, assign: [{ id: ids[X][0], day: 9999, uid: 'u9' }], tickets: [] };
r = await prepareState(copia2, { orphans: true });
t(r.ok === false && eq(r.failed, [X]) && !D.isLoaded(X), 'prepareState con orphans: si falla justo la ciudad de los lugares sueltos, ok:false y dice cuál', r);
caidas = new Set();
r = await prepareState(copia2, { orphans: true });
t(r.ok && D.isLoaded(X) && allLoaded(), 'al reintentar con conexión baja lo que faltaba y queda todo cargado', r);
const n = llamadas.length;
await prepareState(copia2, { orphans: true }); await ensureCities(readyIds());
t(llamadas.length === n, 'con todo cargado, nada se vuelve a pedir');

done();
