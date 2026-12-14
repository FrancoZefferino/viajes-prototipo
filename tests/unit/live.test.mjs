// Modo Viaje (incidencias 11, 18/31, 32): zonas horarias, simulación aislada, copia de seguridad semántica
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const st = await import('../../src/lib/state.js');
const trip = await import('../../src/lib/trip.js');
const live = await import('../../src/lib/live.js');
const bk = await import('../../src/lib/backup.js');
const tr = await import('../../src/lib/transfers.js');
const { instantOf, partsAt } = await import('../../src/lib/tz.js');
const { S, freshState, save } = st;
const reset = (over = {}) => { store.clear(); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, { ...freshState(), onboarded: true, ...over }); };
const LEGS = [{ id: 'LP', city: 'paris', start: '2027-01-19', end: '2027-01-22', hotel: null }];
const trip1 = () => ({ trip: { city: 'paris', days: 0, start: '2027-01-19', legs: LEGS.map(l => ({ ...l })) } });
const realNow = Date.now;

// ================= 11: zonas horarias =================
t(instantOf('2027-01-19', 15 * 60, 'Europe/Paris') === Date.UTC(2027, 0, 19, 14, 0), '11: París 15:00 en invierno = 14:00 UTC');
t(instantOf('2027-07-15', 15 * 60, 'Europe/Paris') === Date.UTC(2027, 6, 15, 13, 0), '11: París 15:00 en verano = 13:00 UTC (horario de verano)');
t(instantOf('2027-01-19', 24 * 60 + 30, 'Europe/Paris') === Date.UTC(2027, 0, 19, 23, 30) + 0 && true, '11: minutos pasados de 24 h cuentan como día siguiente');
const p0 = partsAt(Date.UTC(2027, 0, 19, 1, 0), 'Europe/Paris'); t(p0.date === '2027-01-19' && p0.min === 120, '11: 01:00 UTC es 02:00 en París');
const outs = ['America/Montevideo', 'Europe/Paris', 'Europe/London', 'Asia/Tokyo'].map(tz => execFileSync(process.execPath, [fileURLToPath(new URL('./tzprobe.mjs', import.meta.url))], { env: { ...process.env, TZ: tz } }).toString().trim());
t(new Set(outs).size === 1, '11: el mismo resultado desde Uruguay, París, Londres y Tokio', outs);
t(JSON.parse(outs[0]).until === 'en 2 h' && JSON.parse(outs[0]).order[0] === 'A' && JSON.parse(outs[0]).order[1].startsWith('Londres 15:30'), '11: faltan 2 h para las 15:00 de París (no 5) y el orden es por instante absoluto');
// «hoy» en el destino: a las 22:00 del 18 en Montevideo ya es el 19 en París
reset(trip1()); trip.syncTrip();
Date.now = () => Date.UTC(2027, 0, 19, 1, 0);      // 22:00 del 18 en Montevideo = 02:00 del 19 en París
let n = live.nowInfo(); t(n.date === '2027-01-19' && n.min === 120 && n.tz === 'Europe/Paris', '11: en medio del viaje, «hoy» es el de la ciudad (02:00 del día 19)', [n.date, n.min]);
t(live.todayJourneys().length === 1, '11: ese día es el Día 1 del viaje');
Date.now = () => Date.UTC(2027, 0, 10, 12, 0);     // antes del viaje: se usa la hora del dispositivo
n = live.nowInfo(); t(n.tz === null && n.date.startsWith('2027-01-1'), '11: fuera de las fechas del viaje se usa el dispositivo');
t(live.untilText('2027-01-19', 9 * 60, 'Europe/Paris') === 'faltan 9 días', '11: faltan 9 días hasta la fecha de la reserva', live.untilText('2027-01-19', 9 * 60, 'Europe/Paris'));
Date.now = realNow;

// ---- traslados entre zonas horarias
reset({ trip: { city: 'madrid', days: 0, start: '2027-03-01', legs: [{ id: 'LM', city: 'madrid', start: '2027-03-01', end: '2027-03-03', hotel: null }, { id: 'LL', city: 'lisboa', start: '2027-03-03', end: '2027-03-05', hotel: null }] } }); trip.syncTrip();
const pr = tr.pairs()[0];
t(tr.errorOf(pr, { type: 'avion', depT: '19:00', arrT: '18:20' }) === null, '11: Madrid 19:00 → Lisboa 18:20 (1 h 20 de vuelo) es válido aunque la hora local sea menor');
t(tr.errorOf(pr, { type: 'avion', depT: '19:00', arrT: '17:30' }) !== null, '11: Madrid 19:00 → Lisboa 17:30 (llega antes de salir) sigue siendo inválido');
t(tr.errorOf(pr, { type: 'avion', depT: '10:00', arrT: '11:15' }) === null, '11: un traslado normal sigue valiendo');
t(tr.errorOf(pr, { type: 'avion', depT: '10:00', arrT: '09:30' }) === null, '11: Madrid 10:00 → Lisboa 09:30 (= 10:30 en Madrid) es válido');
t(tr.errorOf(pr, { type: 'avion', depT: '10:00', arrT: '09:00' }) !== null, '11: Madrid 10:00 → Lisboa 09:00 (= 10:00 en Madrid, sin tiempo de viaje) no lo es');

// ================= 18/31: la simulación no toca el viaje real =================
reset({ ...trip1(), assign: [{ uid: 'a', id: 'eiffel', day: 0 }, { uid: 'b', id: 'louvre', day: 0 }] }); trip.syncTrip();
live.setMark(0, 'eiffel', 'done'); live.setEnded(1, true); live.setPlan(2, ['louvre'], { louvre: [600, 610, 630, ''], _t: 540 });
const real0 = JSON.stringify({ m: S.live.marks, e: S.live.ended, o: S.live.order, ea: S.live.eta, l: S.live.last });
live.startSim(9 * 60);
t(live.markOf(0, 'eiffel') === null && !live.dayEnded(1), '18: al empezar la simulación arranca limpia (no hereda el progreso real)');
live.setMark(0, 'louvre', 'done'); live.setMark(0, 'eiffel', 'skip'); live.setEnded(0, true); live.setLast(0, 'louvre'); live.setPlan(0, ['arco'], { arco: [1, 2, 3, 'Cerrado'], _t: 600 });
t(JSON.stringify({ m: S.live.marks, e: S.live.ended, o: S.live.order, ea: S.live.eta, l: S.live.last }) === real0, '18: marcar, saltar, terminar el día y recalcular en la simulación no escribe en el progreso real');
t(live.markOf(0, 'louvre') === 'done' && live.dayEnded(0) && live.orderOf(0)[0] === 'arco', '18: dentro de la simulación se ven esas marcas');
// ediciones reales durante la simulación
S.assign.push({ uid: 'c', id: 'versalles', day: 1 }); S.tickets.push({ id: 'tn', placeId: 'versalles', date: '2027-01-20', time: '10:00', qty: 1, price: 20, pv: 2, cur: '€', files: [] });
t(save() === true, '31: se guarda con la simulación en curso');
const m2 = await import('../../src/lib/state.js?sim=1');
t(m2.S.live.sim && m2.S.live.sim.parts && m2.S.live.sim.parts.marks, '18: al cerrar y reabrir la app la simulación sigue con su propio estado');
t(Object.keys(m2.S.live.marks).length === 1 && Object.keys(m2.S.live.marks)[0].endsWith('|eiffel'), '18: y el progreso real recargado es el de antes', Object.keys(m2.S.live.marks));
live.stopSim();
t(S.assign.some(a => a.id === 'versalles') && S.tickets.some(x => x.id === 'tn'), '31: al terminar la simulación, lo que agregaste de verdad (visita y entrada) sigue');
t(JSON.stringify({ m: S.live.marks, e: S.live.ended, o: S.live.order, ea: S.live.eta, l: S.live.last }) === real0, '18: el progreso real quedó exactamente igual');
t(S.live.sim === null && live.markOf(0, 'louvre') === null && !live.dayEnded(0), '18: lo simulado se descartó');
// duplicar / abrir otro viaje con una simulación en curso
live.startSim(10 * 60); live.setMark(0, 'eiffel', 'done');
const nid = st.duplicateTrip(st.activeTripId(), 'copia');
t(nid && st.tripState(nid).live.sim === null, '31: duplicar con una simulación en curso: la copia nace sin simulación');
t(JSON.stringify(live.realView(JSON.parse(JSON.stringify(S))).live.sim) === 'null', '18: realView (copias y exportación) nunca lleva la simulación');
live.stopSim();
// una simulación de la v40/v41 guardaba una foto del progreso real: se vuelve a ese progreso
const old = { ...freshState(), live: { sim: { min: 540, at: Date.now(), snap: { assign: [], live: { marks: { 'LP:0|eiffel': 'done' }, ended: {}, order: {}, eta: {}, last: {} } } }, marks: { 'LP:0|louvre': 'done' }, ended: {}, order: {}, eta: {}, last: {} } };
store.restore({ 'viajes-v4': JSON.stringify(old) });
const m3 = await import('../../src/lib/state.js?old=1');
t(m3.S.live.sim === null && JSON.stringify(m3.S.live.marks) === '{"LP:0|eiffel":"done"}', '18: una simulación vieja se cierra y vuelve el progreso real de antes', JSON.stringify(m3.S.live));
const stale = { ...freshState(), live: { sim: { min: 540, at: Date.now() - 13 * 3600 * 1000, parts: {} }, marks: {}, ended: {}, order: {}, eta: {}, last: {} } };
store.restore({ 'viajes-v4': JSON.stringify(stale) });
const m4 = await import('../../src/lib/state.js?stale=1');
t(m4.S.live.sim === null, '18: una simulación abandonada hace más de 12 h se descarta');

// ================= 32: la copia de seguridad conserva el Modo Viaje =================
const aud = { 'L1:0': { louvre: [600, 610, 630, 'Cerrado'], _t: 540 } };
let r = bk.cleanLive({ marks: { 'L1:0|louvre': 'done', 'L1:1|mal': 'otro' }, ended: { 'L1:0': true }, last: { 'L1:0': 'louvre' }, order: { 'L1:0': ['louvre'] }, eta: aud });
t(JSON.stringify(r.out.eta) === JSON.stringify(aud), '32: el recálculo del Modo Viaje con motivo («Cerrado») y _t se conserva completo', JSON.stringify(r.out.eta));
t(r.dropped === 1, '32: se cuenta lo descartado (1 marca inválida)', r.dropped);
r = bk.cleanLive({ eta: { 'L1:0': { a: [1, 2, 3, { x: 1 }], b: 'texto', _t: 'no', c: [1, 2, null, false, 'ok'] }, 'raro clave': {} } });
t(JSON.stringify(r.out.eta['L1:0']) === JSON.stringify({ c: [1, 2, null, false, 'ok'] }) && r.dropped === 4, '32: lo inválido se descarta y se cuenta (a, b, _t y la clave)', [JSON.stringify(r.out.eta), r.dropped]);

// ---- ida y vuelta completa: exportar → restaurar → comparar
reset({ ...trip1(), assign: [{ uid: 'a', id: 'eiffel', day: 0, time: '10:00' }, { uid: 'b', id: 'louvre', day: 0, outside: true }, { uid: 'c', id: 'arco', day: 1, after: '14:00', auto: true }],
  tickets: [{ id: 't1', placeId: 'eiffel', date: '2027-01-19', time: '10:00', provider: 'Tiqets', option: '', qty: 2, price: 55.5, pv: 2, cur: '€', files: [{ id: 'fx', name: 'x.pdf' }], used: true, code: 'ABC', holder: 'Franco', email: '' }],
  notes: { eiffel: 'llevar abrigo' }, favs: ['louvre', 'arco'], limits: { 'LP:1': 840 }, legPrefs: {},
  autoPrefs: { excursions: [], must: ['eiffel'], strict: true, freeFirst: true, dayCap: { amount: 80, cur: 'USD' } },
  budget: { amount: 900, cur: 'USD', people: 2, items: [{ id: 'g1', cat: 'otros', title: 'taxi', amount: 30, cur: 'EUR', status: 'pagado', day: 0, ref: 'LP:0', date: '2027-01-19', fx: { d: '2026-12-01', r: { USD: 1.1, GBP: 0.86, CZK: 24.5 } } }] },
  live: { sim: null, marks: { 'LP:0|eiffel': 'done' }, ended: { 'LP:0': true }, order: { 'LP:1': ['arco'] }, eta: { 'LP:1': { arco: [600, 610, 700, 'Cerrado'], _t: 580 } }, last: { 'LP:0': 'eiffel' } } });
trip.syncTrip();
const raw = JSON.parse(JSON.stringify(S)); raw.tickets = raw.tickets.map(x => ({ ...x, files: [] }));
const back = bk.restoreTrip(JSON.parse(JSON.stringify(raw)), () => 'nuevo');
const pick = o => ({ assign: o.assign, tickets: o.tickets.map(x => ({ ...x, files: [] })), notes: o.notes, favs: o.favs, limits: o.limits, autoPrefs: o.autoPrefs, budget: o.budget, live: o.live, legs: o.trip.legs, transfers: o.transfers });
const A = pick(raw), B = pick(back.state);
const canon = x => JSON.stringify(x, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b))) : v));
for (const k of Object.keys(A)) t(canon(A[k]) === canon(B[k]), `32: ida y vuelta de la copia conserva «${k}»`, k + ' ' + canon(A[k]) + ' | ' + canon(B[k]));
t(back.total === 0, '32: sin nada descartado', JSON.stringify(back.dropped));
done();
