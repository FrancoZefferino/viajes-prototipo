// v58.4 · Horarios reales (auditoría de la v58.2: 93 hora de inicio y de fin, 85 interés 0 en paseos, 87 varias fechas de entrada por lugar)
// La v58 prometía poder arrancar el día a las 8:30 y el selector cambiaba, pero el plan seguía arrancando a las 9:30: acá se mira el horario que SALE, no el selector.
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const st = await import('../../src/lib/state.js');
const trip = await import('../../src/lib/trip.js');
const opt = await import('../../src/lib/optimizer.js');
const bk = await import('../../src/lib/backup.js');
const W = await import('../../src/lib/wizhours.js');
const P = await import('../../src/lib/prefs.js');
const D = await import('../../src/data/index.js');
const { autoPlan } = await import('../../src/lib/autoplan.js');
const { getCity } = await import('../../src/data/cities.js');
const { S, freshState, save } = st;
const reset = (over = {}) => { store.clear(); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, { ...freshState(), onboarded: true, ...over }); };
const legs = (city = 'roma') => ({ trip: { city, days: 0, start: '2027-01-19', legs: [{ id: 'LR', city, start: '2027-01-19', end: '2027-01-22', hotel: null }] } });
const mm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');
const safe = async (name, fn) => { try { await fn(); } catch (e) { t(false, name + ': la sección se interrumpió: ' + String(e && e.message).slice(0, 160)); } };

// =====================================================================================================================
// 93 · «Desde las» y «Hasta las» del asistente
// =====================================================================================================================
await safe('wizhours', () => {
  t(W.START_MIN === 7 * 60, '93: se puede arrancar desde las 07:00', W.START_MIN);
  const early = W.fromTooEarly || (() => null);
  t(early('06:45') === true && early('06:59') === true, '93: antes de las 07:00 no se puede arrancar', [early('06:45'), early('06:59')]);
  t(early('07:00') === false && early('08:30') === false && early('09:30') === false && early('23:45') === false, '93: desde las 07:00 sí', [early('07:00'), early('08:30')]);
  t(early('') === false && early(undefined) === false && early('zz') === false, '93: vacío o inválido no es «muy temprano» (lo resuelve el valor de siempre)');
  const ul = W.untilLimit || (() => NaN);
  t(ul('19:30', true) === 19 * 60 + 30, '93: «Hora máxima» 19:30 es un límite de verdad', ul('19:30', true));
  t(ul('19:30', false) === null, '93: «Según mi ritmo»: el 19:30 que se ofrece no es un límite', ul('19:30', false));
  t(ul('17:00', false) === 17 * 60 && ul('17:00', true) === 17 * 60, '93: cualquier otra hora es siempre un límite', [ul('17:00', false), ul('17:00', true)]);
  t(ul('', true) === null && ul('x', true) === null && ul(undefined, true) === null, '93: vacío o inválido: sin límite', [ul('', true), ul('x', true)]);
  t(W.copyFrom('08:30', 23 * 60) === '23:00', '93: copiar a un día que no puede arrancar antes de las 23:00 da 23:00 (no 21:00, que es antes de lo posible)', W.copyFrom('08:30', 23 * 60));
  t(W.copyFrom('08:30', 23 * 60 + 5) === '23:15', '93: y se redondea al cuarto de hora siguiente', W.copyFrom('08:30', 23 * 60 + 5));
  t(W.copyFrom('08:30', 24 * 60) === '23:45', '93: nunca pasa de lo que ofrece el campo (23:45)', W.copyFrom('08:30', 24 * 60));
  t(W.copyFrom('08:30', 21 * 60 + 40) === '21:45', '93: ni se corta a las 21:00 cuando el día arranca más tarde', W.copyFrom('08:30', 21 * 60 + 40));
  t(W.copyFrom('06:00', 0) === '07:00', '93: una hora de origen anterior a las 07:00 no se copia', W.copyFrom('06:00', 0));
  t(W.copyFrom('07:00', 0) === '07:00' && W.copyFrom('08:30', 0) === '08:30' && W.copyFrom('', 0) === '09:30', '93: desde las 07:00 se copia tal cual; sin dato, 09:30');
  t(W.ceil15 && W.ceil15(8 * 60 + 1) === 8 * 60 + 15 && W.ceil15(24 * 60) === 23 * 60 + 45, '93: el cuarto de hora siguiente, hasta 23:45 (antes se cortaba en 21:00)', W.ceil15 && W.ceil15(24 * 60));
});

// =====================================================================================================================
// 93 · el optimizador arranca el día a la hora elegida (antes: siempre 09:30)
// =====================================================================================================================
await safe('optimizador', () => {
  reset(legs()); trip.syncTrip();
  const ids = ['r-trevi', 'r-espana', 'r-navona'];   // al aire libre, abiertos todo el día: no esperan a que abran
  let ctx = opt.makeCtx(S, 1);
  let sim = opt.simulate(opt.planDay(ids, ctx), ctx);
  const end930 = sim.end;
  t(ctx.dayFrom == null, '93: sin «Desde las» guardado no hay hora de arranque propia', ctx.dayFrom);
  t(sim.dayStart === 570 && sim.steps[0].arrive === 570 && sim.steps[0].start === 580, '93: (control) el día arranca a las 09:30: «Llegada 09:30 · Comienzo 09:40»', [mm(sim.dayStart), mm(sim.steps[0].arrive), mm(sim.steps[0].start)]);

  S.starts = { 'LR:1': 8 * 60 + 30 };
  ctx = opt.makeCtx(S, 1);
  t(ctx.dayFrom === 510, '93: makeCtx trae el «Desde las» de la jornada', ctx.dayFrom);
  sim = opt.simulate(opt.planDay(ids, ctx), ctx);
  t(sim.dayStart === 510, '93: con «Desde las 08:30» el día arranca a las 08:30', mm(sim.dayStart));
  t(sim.steps[0].arrive === 510 && sim.steps[0].start === 520, '93: «Llegada 08:30 · Comienzo 08:40» (antes seguía en 09:30 y 09:40)', [mm(sim.steps[0].arrive), mm(sim.steps[0].start)]);
  for (const s of sim.steps) t(s.start >= s.arrive + 10 && s.start % 5 === 0, `93: ${s.id}: el respiro de 10 minutos sigue valiendo`, [mm(s.arrive), mm(s.start)]);

  S.starts = { 'LR:1': 7 * 60 };
  ctx = opt.makeCtx(S, 1); sim = opt.simulate(opt.planDay(ids, ctx), ctx);
  t(sim.dayStart === 420 && sim.steps[0].arrive === 420 && sim.steps[0].start === 430, '93: con «Desde las 07:00»: «Llegada 07:00 · Comienzo 07:10»', [mm(sim.dayStart), mm(sim.steps[0].arrive), mm(sim.steps[0].start)]);
  t(sim.end === end930 - 150, '93: y el día termina 2 h 30 min antes (todo corre desde las 07:00, no desde las 09:30)', [mm(sim.end), mm(end930)]);

  // lo que abre más tarde sigue esperando su hora (no se visita un museo cerrado)
  const sim2 = opt.simulate(['r-maxxi'], ctx);   // MAXXI abre 11:00
  t(sim2.steps[0].start === 11 * 60, '93: un lugar que abre a las 11:00 empieza a las 11:00 aunque el día arranque a las 07:00', mm(sim2.steps[0].start));

  // otra jornada, sin «Desde las»: nada cambia
  const c0 = opt.makeCtx(S, 0), s0 = opt.simulate(opt.planDay(ids, c0), c0);
  t(c0.dayFrom == null && s0.dayStart === 570, '93: los demás días siguen a las 09:30', [c0.dayFrom, mm(s0.dayStart)]);

  // día de traslado: no se puede arrancar antes de que llegues
  S.starts = { 'LR:1': 7 * 60 };
  ctx = opt.makeCtx(S, 1, { startMin: 14 * 60 }); sim = opt.simulate(opt.planDay(ids, ctx), ctx);
  t(sim.dayStart === 14 * 60, '93: con un traslado que llega a las 14:00, el día no arranca antes', mm(sim.dayStart));

  // una entrada temprano sigue mandando: el día arranca 20 minutos antes
  S.tickets = [{ id: 't1', placeId: 'r-coliseo', date: '2027-01-20', time: '08:30', qty: 1, price: 18, pv: 2, cur: '€' }];
  S.starts = { 'LR:1': 8 * 60 + 30 };
  ctx = opt.makeCtx(S, 1); sim = opt.simulate(opt.planDay(['r-coliseo', 'r-trevi'], ctx), ctx);
  t(sim.dayStart === 8 * 60 + 10, '93: con una entrada a las 08:30 el día arranca a las 08:10 (20 min antes), como siempre', mm(sim.dayStart));
  S.tickets = [];

  // un día con pausa («cortado») usa su propio horario de siempre
  S.starts = { 'LR:1': 7 * 60 }; S.cuts = { 'LR:1': { s: 9 * 60, a: 13 * 60, b: 16 * 60, e: 20 * 60 } };
  ctx = opt.makeCtx(S, 1); sim = opt.simulate(opt.planDay(ids, ctx), ctx);
  t(sim.dayStart === 9 * 60, '93: el día con pausa conserva el horario que se le puso a la pausa', mm(sim.dayStart));
  S.cuts = {};
});

// =====================================================================================================================
// 93 · lo guardado: forma, recarga y copia de seguridad
// =====================================================================================================================
await safe('guardado', async () => {
  t(JSON.stringify(freshState().starts) === '{}', '93: un viaje nuevo no trae ningún «Desde las» guardado', JSON.stringify(freshState().starts));
  const cs = st.cleanStarts || (() => ({ falta: true }));
  const c = cs({ 'LR:0': 420, 'LR:1': 510, 'LR:2': 569, 'LR:3': 570, 'LR:4': 419, 'LR:5': 'x', 'LR:6': 510.5, mal: 510, '__proto__:1': 500 });
  t(JSON.stringify(c) === JSON.stringify({ 'LR:0': 420, 'LR:1': 510, 'LR:2': 569 }), '93: solo se guardan claves tramo:día y arranques entre las 07:00 y las 09:29', JSON.stringify(c));
  t(JSON.stringify(cs(null)) === '{}' && JSON.stringify(cs([1])) === '{}' && JSON.stringify(cs('x')) === '{}', '93: lo inválido → vacío');

  reset(legs()); trip.syncTrip();
  S.assign = [{ uid: 'a', id: 'r-trevi', day: 1 }];
  S.starts = S.starts || {};
  S.starts['LR:1'] = 8 * 60 + 30;
  t(save() === true, '93: se guarda con el «Desde las»');
  const m2 = await import('../../src/lib/state.js?starts=1');
  t(m2.S.starts && m2.S.starts['LR:1'] === 510, '93: tras recargar el «Desde las» sigue', JSON.stringify(m2.S.starts));
  S.trip.legs[0].start = '2027-02-02'; S.trip.legs[0].end = '2027-02-05'; S.trip.start = '2027-02-02'; trip.syncTrip();
  t(opt.makeCtx(S, 1).dayFrom === 510, '93: mover las fechas del tramo no pierde el «Desde las» (la clave es tramo:día)', opt.makeCtx(S, 1).dayFrom);
  S.trip.legs[0].start = '2027-01-19'; S.trip.legs[0].end = '2027-01-22'; S.trip.start = '2027-01-19'; trip.syncTrip();
  const raw = JSON.parse(JSON.stringify(S)); raw.starts = { 'LR:1': 510, 'LR:2': 5, 'LR:3': 700, malo: 500 };
  const r = bk.restoreTrip(raw, () => 'u' + Math.random());
  t(r && JSON.stringify(r.state.starts) === JSON.stringify({ 'LR:1': 510 }), '93: restaurar una copia conserva el «Desde las» válido y descarta lo inválido', r && JSON.stringify(r.state.starts));
});

// =====================================================================================================================
// 93 · el armado cuenta con las horas de más (o de menos) del día
// =====================================================================================================================
await safe('armado: capacidad', () => {
  D.setCityData('roma');
  const c = getCity('roma'), dates = ['2027-03-01', '2027-03-02', '2027-03-03'];
  const plan = (from, o = {}) => autoPlan({ start: dates[0], dates, days: 3, slots: dates.map(() => ({ from, keep: [] })), perDay: { monumento: 10, museo: 10, parque: 10, tienda: 0, excursion: 0 },
    pace: 'normal', hotel: null, maxMs: 1500, slack: false, center: { lat: c.center[1], lng: c.center[0] }, ...o });
  const n = r => r.assign.length;
  const r700 = plan(7 * 60), r930 = plan(570), r1300 = plan(13 * 60);
  t(n(r700) > n(r930), '93: arrancando a las 07:00 entran más lugares que arrancando a las 09:30 (el día tiene más horas)', [n(r700), n(r930)]);
  t(n(r930) > n(r1300), '93: (control) arrancando a las 13:00 entran menos, como siempre', [n(r930), n(r1300)]);
  const r830 = plan(8 * 60 + 30);
  t(n(r830) >= n(r930) && n(r830) <= n(r700), '93: y a las 08:30 queda entre las dos', [n(r930), n(r830), n(r700)]);
  t(new Set(r700.assign.map(a => a.id)).size === r700.assign.length, '93: sin repetir lugares');
});

// =====================================================================================================================
// 85 · el 0 en paseos se respeta en todas las ciudades del viaje
// =====================================================================================================================
await safe('paseos 0', () => {
  const po = P.perDayOther || (() => ({ falta: true }));
  const pf0 = P.perDayFrom({ monumento: 4, museo: 3, paseo: 0, parque: 3 }), pf3 = P.perDayFrom({ monumento: 4, museo: 3, paseo: 3, parque: 3 }), pf5 = P.perDayFrom({ monumento: 4, museo: 3, paseo: 5, parque: 3 });
  t(typeof P.perDayOther === 'function', '85: existe perDayOther(preferencias de la ciudad, opciones)');
  t(po(pf0, { walks: true }).paseo === 0, '85: una ciudad con interés 0 en paseos no suma ninguno, aunque «Incluir paseos a pie» esté tildado (antes pasaba a 1)', po(pf0, { walks: true }));
  t(po(pf3, { walks: true }).paseo === 1 && po(pf5, { walks: true }).paseo === 2, '85: con interés 3 suma 1 por día y con 5, 2', [po(pf3, { walks: true }).paseo, po(pf5, { walks: true }).paseo]);
  t(po(pf3, { walks: false }).paseo === 0 && po(pf3, {}).paseo === 0, '85: sin tildar «Incluir paseos a pie» no hay paseos', po(pf3, {}));
  const base = po(pf3, { walks: true });
  t(base.monumento === pf3.monumento && base.museo === pf3.museo && base.parque === pf3.parque, '85: monumentos, museos y parques salen de las preferencias de esa ciudad', base);
  t(po(pf3, {}).tienda === 0 && po(pf3, { shops: true }).tienda === pf3.tienda, '85: las compras solo si se pidieron', [po(pf3, {}).tienda, po(pf3, { shops: true }).tienda]);
});

// =====================================================================================================================
// 87 · un lugar con entradas en varias fechas aparece en cada fecha
// =====================================================================================================================
await safe('varias fechas', () => {
  D.setCityData('roma');
  const c = getCity('roma');
  const days4 = ['2027-03-01', '2027-03-02', '2027-03-03', '2027-03-04'];
  const tk = (placeId, date, time) => ({ id: 'x' + date + placeId, placeId, date, time, qty: 1, price: 18, pv: 2, cur: '€', pp: 18 });
  const plan = (dates, tickets, o = {}) => autoPlan({ start: dates[0], dates, days: dates.length, slots: dates.map(() => ({ from: 570, keep: [] })),
    perDay: { monumento: 3, museo: 2, parque: 1, tienda: 0, excursion: 0 }, pace: 'normal', hotel: null, maxMs: 1500, slack: false, center: { lat: c.center[1], lng: c.center[0] }, tickets, ...o });
  const three = days4.slice(0, 3);
  const two = plan(three, [tk('r-coliseo', three[0], '09:00'), tk('r-coliseo', three[2], '10:00')]);
  const cols = two.assign.filter(a => a.id === 'r-coliseo').map(a => a.day).sort();
  t(JSON.stringify(cols) === '[0,2]', '87: el Coliseo con entradas el día 1 y el día 3 aparece en los dos días (antes, solo en el primero)', cols);
  t(two.assign.filter(a => a.id === 'r-coliseo').length === 2, '87: y no más veces');
  const load = (r, d) => r.assign.filter(a => a.day === d).reduce((s, a) => s + D.BY_ID[a.id].visit + 15, 0);
  t(load(two, 0) <= 450 + 1e-9 && load(two, 2) <= 450 + 1e-9, '87: el rato del Coliseo cuenta en el tiempo de cada uno de esos días', [load(two, 0), load(two, 2)]);
  const same = plan(three, [tk('r-coliseo', three[0], '09:00'), tk('r-coliseo', three[0], '15:00')]);
  t(same.assign.filter(a => a.id === 'r-coliseo').length === 1, '87: dos entradas el mismo día son una sola parada', same.assign.filter(a => a.id === 'r-coliseo'));
  const one = plan(three, [tk('r-coliseo', three[1], '09:00')]);
  t(JSON.stringify(one.assign.filter(a => a.id === 'r-coliseo').map(a => a.day)) === '[1]', '87: (control) una sola entrada, un solo día', one.assign.filter(a => a.id === 'r-coliseo'));
  // un día con una entrada nunca queda libre (aunque con pocos lugares por día alcanzaría con menos días)
  const lean = plan(days4, [tk('r-coliseo', days4[0], '09:00'), tk('r-coliseo', days4[3], '10:00')], { perDay: { monumento: 1, museo: 0, parque: 0, tienda: 0, excursion: 0 }, pace: 'tranquilo' });
  t(!lean.free.includes(0) && !lean.free.includes(3), '87: el día de cada entrada no queda libre', lean.free);
  t(JSON.stringify(lean.assign.filter(a => a.id === 'r-coliseo').map(a => a.day).sort()) === '[0,3]', '87: y el Coliseo está en los dos', lean.assign.filter(a => a.id === 'r-coliseo'));
  // la entrada de un día que se arma vale aunque el lugar esté afuera por otra fecha (otra entrada en un día que no se arma o una visita tuya en otro día)
  const kept = plan(three, [tk('r-coliseo', three[0], '09:00')], { exclude: ['r-coliseo'] });
  t(JSON.stringify(kept.assign.filter(a => a.id === 'r-coliseo').map(a => a.day)) === '[0]', '87: el Coliseo con entrada el Día 1 queda en el Día 1 aunque ya esté tomado por otra fecha (antes se perdía)', kept.assign.filter(a => a.id === 'r-coliseo'));
  const once = plan(three, [tk('r-coliseo', three[0], '09:00')], { exclude: ['r-coliseo'], slots: three.map((d, i) => ({ from: 570, keep: i === 0 ? ['r-coliseo'] : [] })) });
  t(once.assign.filter(a => a.id === 'r-coliseo').length === 0, '87: si el lugar ya se queda ese mismo día (completar), el armado no lo repite', once.assign.filter(a => a.id === 'r-coliseo'));
  // sin entradas, nada cambia
  const none = plan(three, []);
  t(none.assign.length > 0 && !none.assign.some(a => a.id === 'r-coliseo' && a.day === undefined), '87: (control) sin entradas arma lo de siempre', none.assign.length);
});

done();
