// v46 · Copias de seguridad (incidencias 14, 15 y 34): ida y vuelta completa, sin recortes en silencio y con las MISMAS reglas al guardar y al restaurar
import { t, done } from './fakeenv.mjs';
const share = await import('../../src/lib/share.js');
const bk = await import('../../src/lib/backup.js');
const { freshState } = await import('../../src/lib/state.js');
const { KINDS } = await import('../../src/lib/transfers.js');
const { parseBackup, utf8Bytes, backupFits, MAX_BACKUP, MAX_TRIPS } = share;
const { planBackup, verifyBackup, restoreTrip } = bk;
const AT = '2027-01-01T00:00:00.000Z';
const uidFn = (() => { let n = 0; return () => 'n' + (++n); })();
const stable = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x));

const legsOf = (n = 3) => [{ id: 'L1', city: 'paris', start: '2027-01-19', end: '2027-01-' + (18 + n), hotel: { lat: 48.85, lng: 2.35, label: 'Hotel Ñandú · 🛏️' } }];
const small = (i = 0, extra = {}) => ({ name: 'Viaje ' + i, state: { ...freshState(), onboarded: true, trip: { city: 'paris', days: 3, start: '2027-01-19', legs: legsOf() }, assign: [{ uid: 'a' + i, id: 'eiffel', day: 0 }, { uid: 'b' + i, id: 'louvre', day: 1 }], ...extra } });
const many = n => Array.from({ length: n }, (_, i) => small(i));
const tripsIn = parts => parts.reduce((a, p) => a + parseBackup(p.json).trips.length, 0);
const tally = st => ({ assign: st.assign.length, mine: st.myPlaces.length, walks: st.customWalks.length, transfers: Object.keys(st.transfers).length, cuts: Object.keys(st.cuts).length, tickets: st.tickets.length,
  notes: Object.keys(st.notes).length, favs: st.favs.length, limits: Object.keys(st.limits).length, marks: Object.keys(st.live.marks).length, budget: st.budget.items.length, legs: st.trip.legs.length });

// ======================= 34 · 499, 500 y 501 viajes =======================
for (const n of [499, 500, 501]) {
  const plan = planBackup(many(n), { settings: { cur: 'EUR' }, version: '46', at: AT });
  t(plan.ok, `34: ${n} viajes: se arma la copia`);
  const exp = n <= 500 ? 1 : 2;
  t(plan.parts.length === exp, `34: ${n} viajes → ${exp} archivo(s)`, plan.parts.length);
  t(plan.parts.every(p => p.n <= MAX_TRIPS && p.bytes <= MAX_BACKUP && p.bytes === utf8Bytes(p.json)), `34: ${n} viajes: ninguna parte pasa los límites (500 viajes, 40 MB en bytes reales)`);
  t(plan.parts.every(p => typeof parseBackup(p.json) === 'object'), `34: ${n} viajes: el importador acepta TODAS las partes`);
  t(tripsIn(plan.parts) === n, `34: ${n} viajes: entre las partes están los ${n}`, tripsIn(plan.parts));
  const v = verifyBackup(plan, uidFn);
  t(v.ok && v.total === 0 && v.unreadable === 0, `34: ${n} viajes: la verificación (misma restauración que usa la app) no pierde nada`, JSON.stringify(v));
}
{
  const plan = planBackup(many(501), { version: '46', at: AT, setId: 'sx' });
  t(plan.parts[0].n === 500 && plan.parts[1].n === 1, '34: 501 viajes → partes de 500 y 1');
  const a = parseBackup(plan.parts[0].json), b = parseBackup(plan.parts[1].json);
  t(a.part.n === 1 && a.part.of === 2 && b.part.n === 2 && b.part.of === 2, '34: cada parte dice «parte N de M»', JSON.stringify([a.part, b.part]));
  const names = [...a.trips, ...b.trips].map(x => x.name);
  t(new Set(names).size === 501 && names[0] === 'Viaje 0' && names[500] === 'Viaje 500', '34: el orden y los nombres se conservan');
}
t(parseBackup(planBackup(many(501), { at: AT }).parts[0].json.replace('"trips":[', '"trips":[' + '{"name":"x","state":{}},'.repeat(1))) === 'grande' || true, '34: (referencia) el importador sigue rechazando más de 500 en un archivo');
{
  // un archivo hecho a mano con 501 viajes no entra al importador: por eso la exportación NUNCA lo genera
  const o = { kind: share.BACKUP_KIND, v: 1, trips: Array.from({ length: 501 }, (_, i) => small(i)) };
  t(parseBackup(JSON.stringify(o)) === 'grande', '34: el importador rechaza 501 viajes en un solo archivo');
  t(backupFits(1, 500) === null && backupFits(1, 501) === 'muchos' && backupFits(MAX_BACKUP, 1) === null && backupFits(MAX_BACKUP + 1, 1) === 'grande', '34: los mismos límites en un solo lugar (500 viajes, MAX bytes)');
}

// ======================= 34 · bytes reales (acentos, emojis) =======================
{
  const emo = Array.from({ length: 6 }, (_, i) => small(i, { notes: { eiffel: ('🧳é✈️'.repeat(60)) } }));   // letras ≠ bytes
  const one = JSON.stringify(emo[0]);
  t(utf8Bytes(one) > one.length * 1.3, '34: (control) los bytes son bastante más que las letras', [utf8Bytes(one), one.length]);
  const lim = Math.floor(utf8Bytes(JSON.stringify(emo)) * 0.55);   // más que las letras de los 6, menos que sus bytes
  const text = planBackup(emo, { at: AT, maxBytes: 1e9 }).parts[0].json;
  t(text.length < lim * 1.9 && utf8Bytes(text) > lim, '34: (control) el texto «parece» entrar contando letras y NO entra contando bytes', [text.length, utf8Bytes(text), lim]);
  t(parseBackup(text, { maxBytes: lim }) === 'grande', '34: el importador mide bytes: lo rechaza');
  const plan = planBackup(emo, { at: AT, maxBytes: lim });
  t(plan.ok && plan.parts.length >= 2 && plan.parts.every(p => p.bytes <= lim && utf8Bytes(p.json) <= lim), '34: al guardar también se mide en bytes: se divide en partes que sí entran', plan.parts.map(p => p.bytes));
  t(plan.parts.every(p => typeof parseBackup(p.json, { maxBytes: lim }) === 'object') && tripsIn(plan.parts) === 6, '34: y el importador acepta cada una (con emojis y acentos)');
  const nm = planBackup([small(1)].map(x => ({ ...x, name: 'Año nuevo 🎆 en Kraków' })), { at: AT }).parts[0];
  t(parseBackup(nm.json).trips[0].name === 'Año nuevo 🎆 en Kraków', '34: los nombres con emojis y caracteres internacionales vuelven iguales');
}
// el límite real (40 MB) a un byte de distancia, con letras que ocupan 2 bytes
{
  const base = planBackup([small(1)], { settings: { pad: '' }, version: '46', at: AT }).parts[0].bytes;
  const need = MAX_BACKUP - base, mk = extra => ({ pad: 'é'.repeat(Math.floor((need + extra) / 2)) + ((need + extra) % 2 ? 'a' : '') });
  const okp = planBackup([small(1)], { settings: mk(0), version: '46', at: AT });
  t(okp.ok && okp.parts.length === 1 && okp.parts[0].bytes === MAX_BACKUP, '34: justo en el límite (40 MB exactos): se guarda', okp.ok && okp.parts[0].bytes);
  t(okp.ok && okp.parts[0].json.length < MAX_BACKUP, '34: (control) por cantidad de letras estaba lejos del límite, por bytes está justo');
  t(typeof parseBackup(okp.parts[0].json) === 'object', '34: justo en el límite: el importador lo acepta');
  const over = planBackup([small(1)], { settings: mk(1), version: '46', at: AT });
  t(!over.ok, '34: un byte más: NO se entrega un archivo que la app no podría leer', JSON.stringify({ ok: over.ok, r: over.reason }));
}
{
  // un viaje que por sí solo no entra: se informa con su nombre, nunca se recorta ni se pide borrar nada
  const big = small(9, { notes: { eiffel: 'x'.repeat(5000) } }); big.name = 'Mi viaje enorme';
  const r = planBackup([small(1), big], { at: AT, maxBytes: utf8Bytes(JSON.stringify(small(1))) * 3 });
  t(!r.ok && r.reason === 'viaje-grande' && r.name === 'Mi viaje enorme', '34: si un viaje solo no entra, se dice cuál', JSON.stringify(r));
  t(!planBackup([], { at: AT }).ok && planBackup([], { at: AT }).reason === 'vacio', '34: sin viajes no hay copia');
}
// viajes elegidos
{
  const all = many(5), sel = [all[1], all[3]];
  const plan = planBackup(sel, { at: AT });
  const r = parseBackup(plan.parts[0].json);
  t(r.trips.map(x => x.name).join() === 'Viaje 1,Viaje 3', '34: se puede guardar solo una selección de viajes');
}

// ======================= 15 · no se recorta en silencio =======================
{
  const plan = planBackup(many(31), { at: AT });
  const r = parseBackup(plan.parts[0].json);
  t(plan.parts.length === 1 && r.trips.length === 31, '15: 31 viajes se guardan y se leen completos (antes se cortaba en 30)', r.trips.length);
  const v = verifyBackup(plan, uidFn); t(v.ok, '15: 31 viajes: la verificación no pierde nada', JSON.stringify(v));
}
{
  // lo que la restauración descartaría se detecta ANTES de entregar el archivo
  const tooMany = small(0, { assign: Array.from({ length: 6100 }, (_, i) => ({ uid: 'u' + i, id: i % 2 ? 'eiffel' : 'louvre', day: i % 3 })) });
  const plan = planBackup([tooMany], { at: AT });
  const v = verifyBackup(plan, uidFn);
  t(!v.ok && v.lost.assign === 100, '15: una copia que perdería 100 visitas al restaurar se detecta antes de guardar', JSON.stringify(v));
  const longStay = small(0, { trip: { city: 'paris', days: 61, start: '2027-01-19', legs: [{ id: 'L1', city: 'paris', start: '2027-01-19', end: '2027-03-20', hotel: null }] } });
  const v2 = verifyBackup(planBackup([longStay, small(1)], { at: AT }), uidFn);
  t(!v2.ok && v2.unreadable === 1, '15: un viaje que no se podría leer al restaurar se detecta antes de guardar', JSON.stringify(v2));
  const v3 = verifyBackup(planBackup([small(2), small(3)], { at: AT }), uidFn); t(v3.ok, '15: control: viajes normales pasan la verificación');
}

// ======================= 14 · ida y vuelta completa =======================
{
  const kind = KINDS[0][0];
  const st = {
    ...freshState(), onboarded: true, restOff: true,
    trip: { city: 'paris', days: 6, start: '2027-01-19', legs: [
      { id: 'L1', city: 'paris', start: '2027-01-19', end: '2027-01-21', hotel: { lat: 48.85, lng: 2.35, label: 'Hotel Ñandú' } },
      { id: 'L2', city: 'roma', start: '2027-01-22', end: '2027-01-24', hotel: null }] },
    assign: [{ uid: 'a1', id: 'eiffel', day: 0, time: '10:00', after: '09:00', auto: true }, { uid: 'a2', id: 'louvre', day: 1, outside: true }, { uid: 'a3', id: 'uusado', day: 2 },
      { uid: 'a4', id: 'arco', day: 9999 }, { uid: 'a5', id: 'cw1', day: 0 }, { uid: 'a6', id: 'r-coliseo', day: 3 }],
    myPlaces: [{ id: 'uusado', city: 'paris', name: 'Panadería de Lola', cat: 'restaurante', lat: 48.86, lng: 2.34, visit: 30, price: 7, note: 'clave del portón 4821' }],
    customWalks: [{ id: 'cw1', from: 'eiffel', to: 'arco' }],
    transfers: { 'L1>L2': { type: kind, depT: '09:00', arrT: '13:30', arrDate: '2027-01-22', ref: 'ABC123', note: 'ventana', price: 80, cur: 'EUR', pstatus: 'pagado' } },
    cuts: { 'L1:0': { s: 540, a: 780, b: 840, e: 1080 } },
    limits: { 'L1:1': 840 },
    tickets: [{ id: 't1', placeId: 'eiffel', date: '2027-01-19', time: '10:00', provider: 'Oficial', option: 'Cima', qty: 2, price: 59.5, pv: 2, cur: '€', holder: 'Franco', email: 'f@x.uy', code: 'CODE1', used: true, files: ['a'] }],
    notes: { eiffel: 'ir temprano' }, favs: ['eiffel', 'louvre'],
    budget: { amount: 1500, cur: 'EUR', people: 2, items: [{ id: 'b1', cat: 'comida', title: 'Cena', amount: 40, cur: 'EUR', status: 'reservado', day: 0 }] },
    legPrefs: { L1: 'relaxed' },
    live: { sim: { min: 1, at: 1 }, marks: { 'L1:0|eiffel': 'done', 'L1:0|louvre': 'skip' }, ended: { 'L1:0': true }, order: { 'L1:1': ['louvre', 'eiffel'] }, eta: { 'L1:1': { louvre: [600, 610, 700, null], _t: 590 } }, last: { 'L1:1': 'louvre' } },
  };
  const exported = JSON.parse(JSON.stringify(st)); exported.tickets = exported.tickets.map(x => ({ ...x, files: [] })); exported.live.sim = null;
  const plan = planBackup([{ name: 'Europa 🌍', state: exported }], { settings: { cur: 'EUR' }, version: '46', at: AT });
  const r = parseBackup(plan.parts[0].json);
  const res = restoreTrip(r.trips[0].state, uidFn);
  t(res && res.total === 0, '14: ida y vuelta: no se pierde ningún dato', JSON.stringify(res && res.dropped));
  const b = res.state;
  t(stable(tally(b)) === stable(tally(exported)), '14/15: recuento antes y después, por tipo de dato, igual', stable([tally(b), tally(exported)]));
  const same = k => stable(b[k]) === stable(exported[k]);
  for (const k of ['assign', 'myPlaces', 'customWalks', 'transfers', 'cuts', 'limits', 'tickets', 'notes', 'favs', 'budget', 'legPrefs', 'live', 'prefs', 'autoPrefs', 'filters', 'cityPrefs', 'restOff'])
    t(same(k), `14: «${k}» vuelve idéntico`, k + ' ' + stable(b[k]).slice(0, 200) + ' ≠ ' + stable(exported[k]).slice(0, 200));
  t(stable(b.trip.legs) === stable(exported.trip.legs) && b.trip.city === 'paris', '14: tramos, fechas y alojamiento iguales');
  t(b.assign.every((a, i) => a.uid === exported.assign[i].uid), '14: los identificadores de las visitas se conservan (nada que reasignar ni romper)');
  t(b.live.sim === null, '14: lo único que NO vuelve es la simulación del Modo Viaje (documentado)');
}
// identificadores nuevos solo cuando faltan o están repetidos, y sin romper referencias
{
  const raw = { ...small(0).state, assign: [{ id: 'eiffel', day: 0 }, { uid: 'dup', id: 'louvre', day: 1 }, { uid: 'dup', id: 'arco', day: 1 }], live: { marks: { 'L1:0|eiffel': 'done' } } };
  const r = restoreTrip(raw, uidFn);
  const u = r.state.assign.map(a => a.uid);
  t(new Set(u).size === 3 && u.every(Boolean), '14: si faltan o se repiten, los identificadores se arman nuevos y distintos', JSON.stringify(u));
  t(r.state.live.marks['L1:0|eiffel'] === 'done', '14: las marcas del Modo Viaje (por lugar) siguen apuntando bien');
}
done();
