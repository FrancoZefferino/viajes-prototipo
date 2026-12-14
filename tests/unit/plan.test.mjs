// Planificación (incidencias 12, 19, 20): «Hasta las…» persistente y respetado por el recorrido
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const st = await import('../../src/lib/state.js');
const trip = await import('../../src/lib/trip.js');
const opt = await import('../../src/lib/optimizer.js');
const bk = await import('../../src/lib/backup.js');
const { S, freshState, save, cleanLimits } = st;
const reset = (over = {}) => { store.clear(); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, { ...freshState(), onboarded: true, ...over }); };
const legs = () => ({ trip: { city: 'paris', days: 0, start: '2027-01-19', legs: [{ id: 'LP', city: 'paris', start: '2027-01-19', end: '2027-01-22', hotel: null }] } });

// ---- saneo
const c = cleanLimits({ 'LP:0': 840, 'LP:1': 100, 'LP:2': 'x', 'LP:3': 840.5, 'mal': 840, '__proto__:1': 900, 'LP:4': 1440 });
t(JSON.stringify(c) === JSON.stringify({ 'LP:0': 840, 'LP:4': 1440 }), '20: solo claves tramo:día y horas válidas', JSON.stringify(c));
t(JSON.stringify(cleanLimits(null)) === '{}' && JSON.stringify(cleanLimits([1])) === '{}', '20: entradas inválidas → vacío');

// ---- persistencia tras recargar
reset(legs()); trip.syncTrip();
S.assign = [{ uid: 'a', id: 'eiffel', day: 1 }, { uid: 'b', id: 'louvre', day: 1 }, { uid: 'c', id: 'arco', day: 1 }];
S.limits['LP:1'] = 14 * 60;
t(save() === true, '20: se guarda con el límite');
const m2 = await import('../../src/lib/state.js?limits=1');
t(m2.S.limits['LP:1'] === 840, '20: tras recargar el «Hasta las» sigue', JSON.stringify(m2.S.limits));

// ---- el recorrido lo usa (makeCtx) y la clave sobrevive a mover fechas
let ctx = opt.makeCtx(S, 1);
t(ctx.limitMax === 840, '20: makeCtx trae el límite de la jornada', ctx.limitMax);
t(opt.makeCtx(S, 0).limitMax === null, '20: otra jornada sin límite → null');
S.trip.legs[0].start = '2027-02-02'; S.trip.legs[0].end = '2027-02-05'; S.trip.start = '2027-02-02'; trip.syncTrip();
t(opt.makeCtx(S, 1).limitMax === 840, '20: mover las fechas del tramo no pierde el límite');
S.trip.legs[0].start = '2027-01-19'; S.trip.legs[0].end = '2027-01-22'; S.trip.start = '2027-01-19'; trip.syncTrip();

// ---- se castiga y se avisa pasarse; sin límite nada cambia
const ids = ['eiffel', 'louvre', 'arco'];
const ctxNo = (() => { const s0 = S.limits; S.limits = {}; const c0 = opt.makeCtx(S, 1); S.limits = s0; return c0; })();
const orderNo = opt.planDay(ids, ctxNo), simNo = opt.simulate(orderNo, ctxNo);
t(simNo.overLimit === 0 && simNo.limitMax === null, '20: sin límite no hay aviso', simNo.overLimit);
ctx = opt.makeCtx(S, 1); S.limits['LP:1'] = 11 * 60; ctx = opt.makeCtx(S, 1);
const simL = opt.simulate(opt.planDay(ids, ctx), ctx);
t(simL.end > 11 * 60 && simL.overLimit === simL.end - 11 * 60 && simL.limitMax === 660, '20: con 3 visitas y límite 11:00, el exceso queda medido', [simL.end, simL.overLimit]);
t(Math.abs(simNo.cost - opt.simulate(orderNo, { ...ctxNo }).cost) < 1e-9, '20: sin límite, el costo del recorrido es el de siempre');
// hora fija (entrada): puede pasar el límite y se avisa
S.tickets = [{ id: 't1', placeId: 'arco', date: '2027-01-20', time: '17:00', qty: 1, price: 22, pv: 2, cur: '€' }];
S.limits['LP:1'] = 14 * 60; ctx = opt.makeCtx(S, 1);
const simF = opt.simulate(opt.planDay(ids, ctx), ctx);
t(simF.overLimit > 0 && simF.lateFixed === true, '20: una visita con entrada a las 17:00 pasa el límite de 14:00 y se avisa como excepción', [simF.end, simF.overLimit, simF.lateFixed]);
S.tickets = [];

// ---- copia de seguridad: el límite viaja y se sanea
reset(legs()); trip.syncTrip();
S.limits['LP:1'] = 840;
const raw = JSON.parse(JSON.stringify(S)); raw.limits = { 'LP:1': 840, 'LP:2': 5, malo: 900 };
const r = bk.restoreTrip(raw, () => 'u' + Math.random());
t(r && JSON.stringify(r.state.limits) === JSON.stringify({ 'LP:1': 840 }), '20: restaurar copia conserva el límite válido y descarta lo inválido', r && JSON.stringify(r.state.limits));
done();
