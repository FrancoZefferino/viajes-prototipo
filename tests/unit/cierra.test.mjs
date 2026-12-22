// v58.5 «Un día que cierra bien» (86, 90, 95, 97). Código real del planificador; solo los lugares de prueba son sintéticos (ids «sy-…», «ed-…», «cl-…»).
//  95 (B02): la memoria de planDay tiene que mirar la hora de inicio del día («Desde las…») y los datos de cada lugar (un lugar propio que se edita).
//  86 y 90 (B01): el día entero se valida con el mismo simulate; lo que no entra en su horario se arregla (reordenar, pasar a otro día, cambiar por uno
//     cercano, sacar solo lo opcional) y, si no hay arreglo, se deja y se avisa. Nunca se saca solo una reserva ni un imprescindible.
//  97 (B05): el mismo lugar dos veces el mismo día (solo llega por una copia de seguridad o un enlace): una sola visita, y se avisa cuál quedó.
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const D = await import('../../src/data/index.js');
const opt = await import('../../src/lib/optimizer.js');
const st = await import('../../src/lib/state.js');
const trip = await import('../../src/lib/trip.js');
const { S, freshState } = st;

const made = [];
const mk = (id, lat, lng, open, close, visit, extra = {}) => {
  const it = { id, cat: 'monumento', name: id, wiki: null, lat, lng, open, close, closed: [], visit, ticket: false, price: 0, desc: '', tip: '', city: 'madrid', ...extra };
  D.ITEMS.push(it); D.cityItems(it.city).push(it); D.BY_ID[id] = it; made.push(id); return id;
};
const clean = () => {   // saca de las listas los lugares de prueba (así un armado posterior no los encuentra)
  for (const id of made.splice(0)) { for (const c of ['madrid', 'roma']) { const l = D.cityItems(c), k = l.findIndex(x => x.id === id); if (k >= 0) l.splice(k, 1); } delete D.BY_ID[id]; }
};
const reset = (city = 'madrid', end = '2027-03-03', legs = null) => {
  clean();
  store.clear(); for (const k of Object.keys(S)) delete S[k];
  Object.assign(S, { ...freshState(), onboarded: true, trip: { city, days: 0, start: '2027-03-01', legs: legs || [{ id: 'LP', city, start: '2027-03-01', end, hotel: null }] } });
  trip.syncTrip();
  D.setCityData(city);
  S.prefs = { fitness: 5, priority: 'equilibrado', pace: 'normal', interests: { monumento: 4, museo: 3, paseo: 3, parque: 3 } };
};
const sim = (order, ctx) => opt.simulate(order, ctx);
const lateCloses = (order, ctx) => sim(order, ctx).steps.filter(x => x.lateClose).length;

// ============================================================================================================
// 95 · la memoria de planDay (el orden ya calculado de un día) mira la hora de inicio y los datos de cada lugar
// ============================================================================================================
reset();
// 4 lugares de Madrid con horarios justos: con salida a las 07:00 el mejor orden es uno y con las 09:30 es otro (caso real del informe B02)
const CASE = [
  ['sy-5', 40.431610349997136, -3.697251977306977, '09:00', '12:00', 30],
  ['sy-6', 40.41449907221431, -3.6967872505553068, '07:30', '09:30', 60],
  ['sy-7', 40.411146878617075, -3.723517175131664, '09:00', '10:30', 45],
  ['sy-8', 40.430668303799536, -3.7231813840299846, '10:00', '10:30', 30],
].map(r => mk(...r));
const base = opt.makeCtx(S, 0);
const HOTEL = { lat: 40.4168, lng: -3.7038 };
const at = (from, hotel) => ({ ...base, dayFrom: from, hotel: hotel || null });
const fresh = (ids, ctx) => opt.orderDay(ids, ctx);

t(fresh(CASE, at(420)).join() !== fresh(CASE, at(null)).join(), '95: el caso de prueba sirve: con «Desde las 07:00» y con las 09:30 el mejor orden es distinto', [fresh(CASE, at(420)), fresh(CASE, at(null))]);
{
  const a = opt.planDay(CASE, at(420));                         // se calcula con las 07:00 y queda guardado
  const b = opt.planDay(CASE, at(null));                        // los mismos lugares, ahora con las 09:30 de siempre
  t(a.join() === fresh(CASE, at(420)).join(), '95: con «Desde las 07:00», planDay devuelve el mejor orden de ese horario', a);
  t(b.join() === fresh(CASE, at(null)).join(), '95: cambiar de las 07:00 a las 09:30 recalcula el orden (no devuelve el que quedó guardado de las 07:00)', { devuelve: b, correcto: fresh(CASE, at(null)) });
  t(lateCloses(b, at(null)) === lateCloses(fresh(CASE, at(null)), at(null)), '95: con las 09:30 no hay más cierres pasados que con el orden correcto', [lateCloses(b, at(null)), lateCloses(fresh(CASE, at(null)), at(null))]);
  const c = opt.planDay(CASE, at(420));                         // y se puede volver a las 07:00
  t(c.join() === fresh(CASE, at(420)).join(), '95: volver a las 07:00 también recalcula', c);
}
// la misma comparación para 07:00, 08:30 y sin hora elegida; con y sin alojamiento; yendo y viniendo entre los horarios (siempre: planDay = orderDay sin memoria)
{
  const starts = [420, 510, null], bad = [];
  for (const hotel of [null, HOTEL]) {
    for (const order of [[0, 1, 2], [2, 1, 0], [1, 0, 2, 1, 0]]) {
      for (const k of order) {
        const ctx = at(starts[k], hotel);
        if (opt.planDay(CASE, ctx).join() !== fresh(CASE, ctx).join()) bad.push({ hotel: !!hotel, from: starts[k], seq: order.join('') });
      }
    }
  }
  t(bad.length === 0, '95: 07:00, 08:30 y sin hora, con y sin alojamiento, yendo y viniendo: planDay siempre igual al cálculo sin memoria', bad);
}
t(opt.planDay(CASE, at(510)) === opt.planDay(CASE, at(510)), '95: la memoria sigue funcionando: con los mismos datos devuelve lo ya calculado (mismo arreglo)');

// un lugar propio que se edita (mismo id, otra ubicación, horario o duración) cambia el orden: la memoria tiene que enterarse
const trio = tag => {   // tres lugares en fila de sur a norte, abiertos todo el día, 30 min cada uno
  const ids = [mk(`ed-${tag}-a`, 40.4168, -3.7038, '00:00', '23:59', 30), mk(`ed-${tag}-b`, 40.4300, -3.7038, '00:00', '23:59', 30), mk(`ed-${tag}-c`, 40.4400, -3.7038, '00:00', '23:59', 30)];
  return ids;
};
const edited = (tag, what, change, caseText) => {
  const ids = trio(tag), ctx = opt.makeCtx(S, 0);
  const before = opt.planDay(ids, ctx);                           // orden de antes de editar
  change(D.BY_ID[ids[2]], D.BY_ID[ids[0]]);                       // (c, a) se editan, sin cambiar el id
  const now = opt.planDay(ids, opt.makeCtx(S, 0)), ok = fresh(ids, opt.makeCtx(S, 0));
  t(ok.join() !== before.join(), `95: el caso de «${what}» sirve: editarlo cambia el mejor orden`, { antes: before, despues: ok });
  t(now.join() === ok.join(), `95: editar ${what} de un lugar propio recalcula el orden ${caseText}`, { devuelve: now, correcto: ok });
  return { now, ctx: opt.makeCtx(S, 0) };
};
edited('lat', 'la ubicación', c => { c.lat = 40.4234; }, '(pasa a quedar entre los otros dos)');
{
  const r = edited('close', 'la hora de cierre', c => { c.close = '10:30'; }, '(ahora tiene que ir primero)');
  t(lateCloses(r.now, r.ctx) === 0, '95: …y con el orden nuevo ninguna visita termina después del cierre', lateCloses(r.now, r.ctx));
}
edited('open', 'la hora de apertura', (c, a) => { a.open = '12:00'; }, '(el que abre a las 12:00 pasa al final)');
{
  const ids = trio('vis'); D.BY_ID[ids[2]].close = '14:00';
  const before = opt.planDay(ids, opt.makeCtx(S, 0));
  D.BY_ID[ids[2]].visit = 180;
  const now = opt.planDay(ids, opt.makeCtx(S, 0)), ok = fresh(ids, opt.makeCtx(S, 0));
  t(ok.join() !== before.join(), '95: el caso de «la duración» sirve: una visita más larga cambia el mejor orden', { antes: before, despues: ok });
  t(now.join() === ok.join(), '95: editar la duración de la visita de un lugar propio recalcula el orden', { devuelve: now, correcto: ok });
}

// ============================================================================================================
// 97 · el mismo lugar dos veces el mismo día: al restaurar una copia o abrir un enlace queda UNA visita y se avisa cuál
// ============================================================================================================
const { restoreTrip } = await import('../../src/lib/backup.js');
const { cleanTripCore } = await import('../../src/lib/share.js');
const bud = await import('../../src/lib/budget.js');
const rawTrip = (assign, extra = {}) => ({ trip: { city: 'roma', days: 2, start: '2027-03-01', legs: [{ id: 'LP', city: 'roma', start: '2027-03-01', end: '2027-03-02', hotel: null }] }, assign, customWalks: [], myPlaces: [], transfers: {}, cuts: {}, ...extra });
const newUid = (() => { let n = 0; return () => 'nu' + (++n); })();
const DUP = [{ uid: 'a1', id: 'r-coliseo', day: 0, time: '09:30' }, { uid: 'a2', id: 'r-coliseo', day: 0, time: '16:00' }, { uid: 'a3', id: 'r-foro', day: 0 }];
{
  const res = restoreTrip(rawTrip(DUP), newUid), col = res.state.assign.filter(a => a.id === 'r-coliseo' && a.day === 0);
  t(col.length === 1, '97: restaurar una copia con el Coliseo dos veces el mismo día deja una sola visita', res.state.assign);
  t(res.state.assign.length === 2 && res.state.assign.some(a => a.id === 'r-foro'), '97: …y el resto del día queda igual (el Foro sigue)', res.state.assign.map(a => a.id));
  t(col[0] && col[0].time === '16:00' && col[0].uid === 'a2', '97: queda la visita que el plan ya estaba usando (la última, 16:00): no se inventa otra hora', col);
  const d = (res.dups || [])[0];
  t((res.dups || []).length === 1 && d.id === 'r-coliseo' && d.day === 0 && d.kept.time === '16:00' && d.lost.length === 1 && d.lost[0].time === '09:30', '97: avisa cuál quedó (16:00) y cuál se sacó (09:30)', res.dups);
  t(res.total === 0, '97: no cuenta como dato perdido: la verificación de copias no se bloquea por esto', res.total);
}
{
  const res = restoreTrip(rawTrip([{ uid: 'a1', id: 'r-foro', day: 0, time: '10:00' }, { uid: 'a2', id: 'r-foro', day: 0 }, { uid: 'a3', id: 'r-foro', day: 0 }]), newUid);
  const foro = res.state.assign.filter(a => a.id === 'r-foro');
  t(foro.length === 1 && foro[0].time === '10:00', '97: con tres repetidos, queda una sola, la que tiene hora fija', foro);
  t((res.dups || []).length === 1 && res.dups[0].lost.length === 2, '97: …y avisa que se sacaron dos', res.dups);
}
{
  const res = restoreTrip(rawTrip([{ uid: 'a1', id: 'r-coliseo', day: 0, time: '09:30' }, { uid: 'a2', id: 'r-coliseo', day: 1, time: '16:00' }, { uid: 'a3', id: 'r-foro', day: 0 }]), newUid);
  t(res.state.assign.length === 3 && (res.dups || []).length === 0, '97: el mismo lugar en DOS DÍAS distintos no es un repetido: quedan las dos visitas y no hay aviso', [res.state.assign.length, res.dups]);
  const solo = restoreTrip(rawTrip([{ uid: 'a1', id: 'r-foro', day: 0 }]), newUid);
  t(Array.isArray(solo.dups) && solo.dups.length === 0, '97: sin repetidos, el resultado trae la lista de avisos vacía', solo.dups);
}
{
  const tk = (id, date, time) => ({ id, placeId: 'r-coliseo', date, time, provider: 'Proveedor', option: '', qty: 1, price: 18, pv: 2, cur: '€', holder: '', email: '', code: '', files: [] });
  const res = restoreTrip(rawTrip([...DUP, { uid: 'a4', id: 'r-coliseo', day: 1, time: '16:00' }], { tickets: [tk('t1', '2027-03-01', '09:30'), tk('t2', '2027-03-02', '16:00')] }), newUid);
  t(res.state.tickets.length === 2 && res.state.tickets.map(x => x.date).join() === '2027-03-01,2027-03-02', '97: las entradas de fechas distintas se conservan, cada una en su día', res.state.tickets.map(x => x.date));
  t(res.state.assign.filter(a => a.id === 'r-coliseo').map(a => a.day).sort().join() === '0,1', '97: el Coliseo queda una vez en cada día (0 y 1)', res.state.assign.filter(a => a.id === 'r-coliseo'));
}
{
  const core = cleanTripCore(rawTrip(DUP));   // lo que se abre desde un enlace
  t(core.assign.filter(a => a.id === 'r-coliseo' && a.day === 0).length === 1 && (core.dups || []).length === 1, '97: un enlace con el Coliseo repetido también se abre con una sola visita y con el aviso', [core.assign, core.dups]);
}
// gastos: aunque el viaje guardado ya traiga el repetido, el costo estimado del lugar se cuenta una vez por día
reset('roma', '2027-03-02');
S.assign = DUP.map(a => ({ ...a })).concat([{ uid: 'a9', id: 'r-coliseo', day: 1 }]);
{
  const ls = bud.lines().filter(l => l.src === 'place' && l.title === 'Coliseo');
  t(ls.filter(l => l.day === 0).length === 1, '97: el Coliseo repetido el mismo día no suma su costo dos veces en el presupuesto', ls.map(l => [l.id, l.day]));
  t(ls.filter(l => l.day === 1).length === 1, '97: y el del otro día se cuenta aparte', ls.map(l => [l.id, l.day]));
}
{
  const o = mk('ow-1', 41.9, 12.49, '00:00', '23:59', 60, { mine: true, price: null });
  S.assign = [{ uid: 'o1', id: o, day: 0 }, { uid: 'o2', id: o, day: 0 }];
  t(bud.unknownPrices() === 1, '97: un lugar propio sin precio repetido el mismo día cuenta una sola vez como «precio que no se sabe»', bud.unknownPrices());
}

// ============================================================================================================
// 86 y 90 · el día entero se valida con el mismo simulate que ve la persona: lo que no entra en su horario se arregla o se avisa
// ============================================================================================================
const { autoPlan } = await import('../../src/lib/autoplan.js');
const { perDayFrom } = await import('../../src/lib/prefs.js');
const { hm, fmt } = await import('../../src/lib/utils.js');
const { getCity } = await import('../../src/data/cities.js');
let fit = {}, fitErr = null;
try { fit = await import('../../src/lib/dayfit.js'); } catch (e) { fitErr = e; }
t(!fitErr, '86/90: existe el módulo del día entero (src/lib/dayfit.js)', fitErr && String(fitErr.message).slice(0, 140));
// una prueba que se rompe por un error se anota como falla y el archivo sigue
const guard = (name, fn) => { try { fn(); } catch (e) { t(false, name + ': se rompió', String((e && e.stack) || e).split('\n').slice(0, 3).join(' | ').slice(0, 280)); } };
const dow = n => `2027-03-0${n}`;                  // 2027-03-01 es lunes
let UID = 0;
const ent = a => ({ uid: 'u' + (++UID), ...a, auto: true });
const PD = () => ({ ...perDayFrom(S.prefs.interests), paseo: 0, tienda: 0, excursion: 0 });
const realOf = city => D.cityItems(city).filter(i => !made.includes(i.id)).map(i => i.id);
// El armado real (sin los lugares de la ciudad: solo los de prueba) y lo que el asistente hace con el resultado: entradas nuevas marcadas «auto»
function build(n, { city = 'madrid', real = false, must = [], exclude = [], tickets = [], perDay = PD(), maxMs = 250, kept = [] } = {}) {
  const ds = [...Array(n)].map((_, i) => dow(1 + i)), c = getCity(city);
  const r = autoPlan({ start: ds[0], dates: ds, days: n, pace: 'normal', hotel: null, maxMs, center: { lat: c.center[1], lng: c.center[0] }, perDay, must, tickets, slack: true,
    exclude: [...(real ? [] : realOf(city)), ...exclude, ...kept.map(a => a.id)] });
  const ents = r.assign.map(ent);
  S.assign = [...kept, ...ents];
  return { r, ents, kept, n, perDay, must };
}
const days0 = n => new Set([...Array(n).keys()]);
const ropts = (b, extra = {}) => ({ days: days0(b.n), made: b.ents, must: new Set(b.must), spare: b.r && b.r.spare, capOf: Object.fromEntries([...days0(b.n)].map(k => [k, b.perDay])), slack: true, pace: 'normal', afterOf: () => undefined, maxEval: 3000, maxMs: 1e9, ...extra });
// v58.34: en lo pendiente (y en el aviso) también van las llegadas tarde a una hora fija, así que se cuentan junto con lo que no entra
const probs = n => fit.evalAll().filter(p => p.d < n).flatMap(p => [...fit.problemsOf(p.sim), ...fit.tardesOf(p)].map(x => ({ d: p.d, id: x.rootId, kind: x.kind })));
const dayOfId = id => { const a = S.assign.find(x => x.id === id); return a ? a.day : null; };
const J = o => JSON.stringify(o).slice(0, 320);

// ---- el caso del informe: dos imprescindibles de 50 min que abren de 10:00 a 11:00 (con el respiro de 10 min, el segundo sería de 11:00 a 11:50)
for (const n of [1, 2, 3]) guard(`dos imprescindibles de 50 min, ${n} día(s)`, () => {
  reset('madrid', dow(n));
  const a = mk('ed-a', 40.4168, -3.7038, '10:00', '11:00', 50), b = mk('ed-b', 40.4170, -3.7040, '10:00', '11:00', 50);
  const bd = build(n, { must: [a, b] });
  const dd = bd.ents.filter(e => e.id === a || e.id === b).map(e => e.day);
  t(dd.length === 2 && new Set(dd).size === 1, `control (${n} d): el armado deja los dos imprescindibles el mismo día; por eso hace falta arreglarlo después`, dd);
  t(probs(n).length === 1, `control (${n} d): y ese día queda con una visita que termina después del cierre`, J(probs(n)));
  const res = fit.repairDays(ropts(bd));
  if (n === 1) {
    t(res.left.length === 1 && res.left[0].kind === 'late', '1 solo día: no hay a dónde pasar uno: se dejan los dos y se avisa del que no entra', J(res.left));
    t(S.assign.filter(x => x.id === a || x.id === b).length === 2 && !res.removed.length && !res.moved.length && !res.swapped.length, '1 solo día: un imprescindible nunca se saca solo ni se cambia', J(res));
    const tx = (res.left[0] || {}).text || '';
    t(/ed-[ab]/.test(tx) && /10:00/.test(tx) && /11:00/.test(tx) && /11:50/.test(tx), 'el aviso dice cuál es, de qué hora a qué hora abre y a qué hora terminaría', tx);
  } else {
    t(probs(n).length === 0 && !res.left.length, `${n} días: no queda ninguna visita fuera de su horario`, J(probs(n)));
    t(new Set([a, b].map(dayOfId)).size === 2 && res.moved.length === 1 && !res.removed.length && !res.swapped.length, `${n} días: uno de los dos pasa a otro día; no se saca ni se cambia ninguno`, J(res));
    t(res.notes.length === 1 && /ed-[ab]/.test(res.notes[0]) && /Día \d/.test(res.notes[0]), `${n} días: se cuenta en una frase qué se pasó y a qué día`, res.notes);
  }
});

// ---- dos visitas de 30 min con cierre a las 11:00: la segunda sería de 10:40 a 11:10 (con el respiro ya no entra)
for (const [n, must] of [[1, false], [2, false], [2, true], [3, true]]) guard(`dos visitas de 30 min, ${n} día(s)${must ? ', imprescindibles' : ''}`, () => {
  reset('madrid', dow(n));
  const a = mk('ed-c', 40.4168, -3.7038, '10:00', '11:00', 30), b = mk('ed-d', 40.4168, -3.7038, '10:00', '11:00', 30);
  const bd = build(n, { must: must ? [a, b] : [] });
  const antes = probs(n).length;
  const res = fit.repairDays(ropts(bd));
  if (n === 1 && !must) {
    t(antes === 1 && probs(1).length === 0 && res.removed.length === 1 && !res.left.length, '1 día, los dos opcionales: se saca uno solo (el que no entraba) y el día queda bien', J(res));
    t(S.assign.length === 1, 'queda una sola visita en el día', S.assign.map(x => x.id));
  } else {
    t(probs(n).length === 0 && !res.left.length, 'ninguna visita queda fuera de su horario', J(probs(n)));
    t(res.removed.length === 0 && S.assign.length === 2, 'con más de un día no se saca nada: se pasa a otro día', J(res));
    t(antes === 0 ? !res.moved.length : res.moved.length === 1, 'se mueve una sola visita, y solo si hacía falta', [antes, res.moved.length]);
  }
});

// ---- lo que tiene entrada o horario fijo, y lo que la persona ya tenía, no se toca
guard('con entrada comprada', () => {
  reset('madrid', dow(2));
  const a = mk('ed-e', 40.4168, -3.7038, '10:00', '11:00', 50), b = mk('ed-f', 40.4170, -3.7040, '10:00', '11:00', 50);
  S.tickets = [{ id: 'tk1', placeId: a, date: dow(1), time: '10:00', provider: 'P', qty: 1, price: 0, cur: '€' }];
  const bd = build(2, { must: [a, b], tickets: [{ placeId: a, date: dow(1), time: '10:00' }] });
  const res = fit.repairDays(ropts(bd));
  t(dayOfId(a) === 0 && S.tickets[0].date === dow(1) && S.tickets[0].time === '10:00', 'la visita con entrada se queda en su día y la entrada no cambia', J(S.assign));
  t(dayOfId(b) === 1 && probs(2).length === 0 && !res.left.length, 'el otro imprescindible queda en el día que sí le entra', J(res));
});
guard('lo que ya tenía la persona no se mueve (aunque tenga hora fija)', () => {
  for (const conHora of [false, true]) {
    reset('madrid', dow(2));
    const a = mk('ed-g', 40.4168, -3.7038, '10:00', '11:00', 50), b = mk('ed-h', 40.4170, -3.7040, '10:00', '11:00', 50);
    const kept = [{ uid: 'k1', id: a, day: 0, ...(conHora ? { time: '10:00' } : {}) }];
    const bd = build(2, { must: [b], kept });
    bd.ents.forEach(e => { if (e.id === b) e.day = 0; });   // se fuerza el choque: el armado lo deja en el día 0
    const res = fit.repairDays(ropts(bd));
    const ka = S.assign.find(x => x.id === a);
    t(ka.day === 0 && ka.time === (conHora ? '10:00' : undefined), `lo que ya estaba (${conHora ? 'con hora fija' : 'sin hora'}) queda igual`, J(ka));
    t(dayOfId(b) === 1 && res.moved.length === 1 && probs(2).length === 0, 'se pasa lo nuevo, no lo que ya estaba', J(res));
  }
});

// ---- una visita con horario fijado no se mueve ni se saca, aunque la haya armado el asistente; y lo que se pasa de día toma el «no antes de las…» del día nuevo
guard('horario fijado y «no antes de las…»', () => {
  reset('madrid', dow(2));
  const a = mk('ed-af', 40.4168, -3.7038, '10:00', '11:00', 50), b = mk('ed-ag', 40.4170, -3.7040, '10:00', '11:00', 50);
  let ents = [ent({ id: a, day: 0, time: '10:00' }), ent({ id: b, day: 0, time: '10:30' })]; S.assign = ents;
  const res = fit.repairDays({ days: days0(2), made: ents, must: new Set(), maxEval: 500 });
  t(!res.moved.length && !res.removed.length && !res.swapped.length && ents.every(x => x.day === 0), 'con horario fijado no se toca nada (aunque el choque exista): solo se avisa', J(res));
  t(res.left.length >= 1 && res.left.every(x => x.fixed === true), 'y el aviso dice que es por el horario que fijaste', J(res.left));
  // el «no antes de las…» del día de origen se cambia por el del día nuevo
  for (const [af1, esperado] of [[undefined, undefined], ['10:30', '10:30']]) {
    reset('madrid', dow(2));
    // el segundo cierra a las 11:30: el día 1 puede recibirlo aun con «no antes de las 10:30» (10:30 a 11:20)
    const c = mk('ed-ah', 40.4168, -3.7038, '10:00', '20:00', 50), d = mk('ed-ai', 40.4170, -3.7040, '10:00', '11:00', 50), e2 = mk('ed-aj', 40.4172, -3.7042, '10:00', '11:30', 50);
    ents = [ent({ id: d, day: 0, after: '10:00' }), ent({ id: e2, day: 0, after: '10:00' }), ent({ id: c, day: 1 })]; S.assign = ents;
    const r2 = fit.repairDays({ days: days0(2), made: ents, must: new Set([d, e2]), afterOf: k => (k === 1 ? af1 : '10:00'), maxEval: 500 });
    const moved = r2.moved[0] && ents.find(x => x.id === r2.moved[0].id);
    t(moved && moved.day === 1 && moved.after === esperado, `lo que se pasa al día 2 toma su «no antes de las…» (${esperado || 'ninguno'})`, J({ r2, moved }));
  }
});

// ---- cerrado ese día / fuera de temporada (armado a mano, porque el armado ya evita los días de cierre)
guard('cerrado ese día y fuera de temporada', () => {
  reset('madrid', dow(2));
  const c = mk('ed-i', 40.4168, -3.7038, '09:00', '20:00', 60, { closed: [1] });   // cierra los lunes
  let ents = [ent({ id: c, day: 0 })]; S.assign = ents;
  t(probs(2).length === 1 && probs(2)[0].kind === 'closed' && probs(2)[0].id === c, 'un lugar que cierra los lunes, un lunes: se detecta como «cerrado ese día»', J(probs(2)));
  let res = fit.repairDays({ days: days0(2), made: ents, must: new Set(), maxEval: 500 });
  t(dayOfId(c) === 1 && res.moved.length === 1 && res.moved[0].from === 0 && res.moved[0].to === 1 && probs(2).length === 0, 'pasa al martes, que sí abre', J(res));
  // un solo día: lo opcional se saca, lo imprescindible se queda y se avisa
  reset('madrid', dow(1));
  const c2 = mk('ed-j', 40.4168, -3.7038, '09:00', '20:00', 60, { closed: [1] });
  ents = [ent({ id: c2, day: 0 })]; S.assign = ents;
  res = fit.repairDays({ days: days0(1), made: ents, must: new Set(), maxEval: 500 });
  t(res.removed.length === 1 && !S.assign.length && !res.left.length, 'opcional cerrado ese único día: se saca y se cuenta', J(res));
  S.assign = ents = [ent({ id: c2, day: 0 })];
  res = fit.repairDays({ days: days0(1), made: ents, must: new Set([c2]), maxEval: 500 });
  t(S.assign.length === 1 && res.left.length === 1 && res.left[0].kind === 'closed' && /lunes/.test(res.left[0].text), 'imprescindible cerrado ese único día: se queda y el aviso dice que cierra los lunes', J(res.left));
  // fuera de temporada
  reset('madrid', dow(2));
  const m = mk('ed-k', 40.4168, -3.7038, '09:00', '20:00', 60, { months: [7, 8] });
  ents = [ent({ id: m, day: 0 })]; S.assign = ents;
  t(probs(2).length === 1 && probs(2)[0].kind === 'season', 'un lugar que abre solo en julio y agosto, en marzo: se detecta como «fuera de temporada»', J(probs(2)));
  res = fit.repairDays({ days: days0(2), made: ents, must: new Set([m]), maxEval: 500 });
  t(S.assign.length === 1 && res.left.length === 1 && res.left[0].kind === 'season' && !res.moved.length, 'ningún día del viaje abre: se queda y se avisa (no se mueve de día en día)', J(res));
});
guard('una visita exterior no es un problema de horario', () => {
  reset('madrid', dow(1));
  const c = mk('ed-l', 40.4168, -3.7038, '09:00', '20:00', 60, { closed: [1] });
  S.assign = [ent({ id: c, day: 0, outside: true })];
  t(probs(1).length === 0, 'por fuera se ve igual aunque esté cerrado: no se marca ni se mueve', J(probs(1)));
});

// ---- varias ciudades: solo se pasa a un día de la misma ciudad
guard('viaje con dos ciudades', () => {
  const legs = [{ id: 'LM', city: 'madrid', start: dow(1), end: dow(2), hotel: null }, { id: 'LR', city: 'roma', start: dow(3), end: dow(4), hotel: null }];
  reset('madrid', dow(4), legs);
  const a = mk('ed-m', 40.4168, -3.7038, '10:00', '11:00', 50), b = mk('ed-n', 40.4170, -3.7040, '10:00', '11:00', 50);
  let ents = [ent({ id: a, day: 0 }), ent({ id: b, day: 0 })]; S.assign = ents;
  let res = fit.repairDays({ days: days0(4), made: ents, must: new Set([a, b]), maxEval: 800 });
  t([dayOfId(a), dayOfId(b)].sort().join() === '0,1' && res.moved.length === 1, 'se pasa a otro día de Madrid (día 1 o 2), no a Roma', [dayOfId(a), dayOfId(b)]);
  reset('madrid', dow(3), [{ id: 'LM', city: 'madrid', start: dow(1), end: dow(1), hotel: null }, { id: 'LR', city: 'roma', start: dow(2), end: dow(3), hotel: null }]);
  const a2 = mk('ed-o', 40.4168, -3.7038, '10:00', '11:00', 50), b2 = mk('ed-p', 40.4170, -3.7040, '10:00', '11:00', 50);
  ents = [ent({ id: a2, day: 0 }), ent({ id: b2, day: 0 })]; S.assign = ents;
  res = fit.repairDays({ days: days0(3), made: ents, must: new Set([a2, b2]), maxEval: 800 });
  t(dayOfId(a2) === 0 && dayOfId(b2) === 0 && res.left.length === 1 && !res.moved.length, 'Madrid con un solo día: no se manda nada a los días de Roma; se avisa', J(res));
});

// ---- cambio por otro cercano, y los límites de cada día
guard('cambio por otro lugar', () => {
  reset('madrid', dow(1));
  const a = mk('ed-q', 40.4168, -3.7038, '10:00', '11:00', 50), b = mk('ed-r', 40.4170, -3.7040, '10:00', '11:00', 50), c = mk('ed-s', 40.4172, -3.7042, '10:00', '20:00', 30);
  const ents = [ent({ id: a, day: 0 }), ent({ id: b, day: 0 })]; S.assign = ents;
  const res = fit.repairDays({ days: days0(1), made: ents, must: new Set(), spare: { monumento: [{ id: c }] }, maxEval: 800 });
  t(res.swapped.length === 1 && res.swapped[0].in === c && [a, b].includes(res.swapped[0].out) && !res.removed.length, 'en lugar de sacarlo, se cambia por otro del mismo tipo que sí entra', J(res));
  t(S.assign.length === 2 && S.assign.some(x => x.id === c) && probs(1).length === 0, 'el día queda con dos visitas y sin problemas', J(S.assign.map(x => x.id)));
  // un lugar de otro tipo no sirve de reemplazo
  reset('madrid', dow(1));
  const a3 = mk('ed-t', 40.4168, -3.7038, '10:00', '11:00', 50), b3 = mk('ed-u', 40.4170, -3.7040, '10:00', '11:00', 50), m3 = mk('ed-v', 40.4172, -3.7042, '10:00', '20:00', 30, { cat: 'museo' });
  const e3 = [ent({ id: a3, day: 0 }), ent({ id: b3, day: 0 })]; S.assign = e3;
  const r3 = fit.repairDays({ days: days0(1), made: e3, must: new Set(), spare: { museo: [{ id: m3 }] }, maxEval: 800 });
  t(r3.removed.length === 1 && !r3.swapped.length, 'un museo no reemplaza a un monumento: se saca el que no entraba', J(r3));
});
guard('el día de destino no se pasa de lo que pediste', () => {
  const mkDay1 = (cantidad, kept) => {   // el día 2 ya tiene «cantidad» monumentos
    const a = mk('ed-w', 40.4168, -3.7038, '10:00', '11:00', 50), b = mk('ed-x', 40.4170, -3.7040, '10:00', '11:00', 50);
    const otros = [...Array(cantidad)].map((_, i) => mk('ed-y' + i, 40.4168 + 0.001 * i, -3.7038, '09:00', '22:00', 30));
    const ents = [ent({ id: a, day: 0 }), ent({ id: b, day: 0 }), ...otros.map(id => ent({ id, day: 1 }))];
    S.assign = kept ? [...ents.slice(0, 2), ...otros.map(id => ({ uid: 'q' + id, id, day: 1 }))] : ents;
    return { a, b, ents: ents.slice(0, 2) };
  };
  // máximo 1 monumento por día, sin holgura: el día 2 ya tiene uno → el que no entra no se pasa ahí (se saca: es opcional)
  reset('madrid', dow(2));
  let x = mkDay1(1, true);
  let res = fit.repairDays({ days: days0(2), made: x.ents, must: new Set(), capOf: { 0: { monumento: 1 }, 1: { monumento: 1 } }, slack: false, maxEval: 800 });
  t(!res.moved.length && res.removed.length === 1, 'sin holgura y con el máximo del día 2 completo: no se pasa ahí, se saca', J(res));
  // con holgura (+1) sí entra
  reset('madrid', dow(2)); x = mkDay1(1, true);
  res = fit.repairDays({ days: days0(2), made: x.ents, must: new Set(), capOf: { 0: { monumento: 1 }, 1: { monumento: 1 } }, slack: true, maxEval: 800 });
  t(res.moved.length === 1 && !res.removed.length, 'con holgura entra uno más en ese día', J(res));
  // un imprescindible no mira ese máximo
  reset('madrid', dow(2)); x = mkDay1(1, true);
  res = fit.repairDays({ days: days0(2), made: x.ents, must: new Set([x.a, x.b]), capOf: { 0: { monumento: 1 }, 1: { monumento: 1 } }, slack: false, maxEval: 800 });
  t(res.moved.length === 1 && !res.removed.length, 'un imprescindible se pasa aunque el día ya tenga su máximo', J(res));
  // el tiempo del día: 6 visitas de 60 min (6 × 75 = 450 min = un día «normal» lleno)
  reset('madrid', dow(2));
  const a = mk('ed-z1', 40.4168, -3.7038, '10:00', '11:00', 50), b = mk('ed-z2', 40.4170, -3.7040, '10:00', '11:00', 50);
  const llenos = [...Array(6)].map((_, i) => mk('ed-zz' + i, 40.4168 + 0.0008 * i, -3.7038, '09:00', '22:00', 60));
  const mine = [ent({ id: a, day: 0 }), ent({ id: b, day: 0 })];
  S.assign = [...mine, ...llenos.map(id => ({ uid: 'f' + id, id, day: 1 }))];
  res = fit.repairDays({ days: days0(2), made: mine, must: new Set(), pace: 'normal', maxEval: 800 });
  t(!res.moved.length && res.removed.length === 1, 'un día que ya tiene todo su tiempo ocupado no recibe una visita más (se saca la que no entraba)', J(res));
});

// ---- se puede cortar por presupuesto de cálculo sin romper nada; y la reparación se puede repetir sin cambiar nada
guard('tope de cálculos y repetir', () => {
  reset('madrid', dow(2));
  const a = mk('ed-aa', 40.4168, -3.7038, '10:00', '11:00', 50), b = mk('ed-ab', 40.4170, -3.7040, '10:00', '11:00', 50);
  let ents = [ent({ id: a, day: 0 }), ent({ id: b, day: 0 })]; S.assign = ents;
  let res = fit.repairDays({ days: days0(2), made: ents, must: new Set([a, b]), maxEval: 1 });
  t(res.stopped === true && res.left.length >= 1 && S.assign.length === 2 && S.assign.every(x => x.day === 0 || x.day === 1), 'con un tope de 1 cálculo se corta, queda todo como estaba y lo que sigue mal se avisa', J(res));
  S.assign = ents = [ent({ id: a, day: 0 }), ent({ id: b, day: 0 })];
  res = fit.repairDays({ days: days0(2), made: ents, must: new Set([a, b]), maxEval: 800 });
  const foto = JSON.stringify(S.assign.map(x => [x.id, x.day]));
  const res2 = fit.repairDays({ days: days0(2), made: ents, must: new Set([a, b]), maxEval: 800 });
  t(!res2.moved.length && !res2.swapped.length && !res2.removed.length && JSON.stringify(S.assign.map(x => [x.id, x.day])) === foto, 'repetir la reparación no cambia nada', J(res2));
});

// ---- el aviso con texto concreto (lo usan la tarjeta del día y el aviso al terminar el armado)
guard('texto del aviso', () => {
  reset('madrid', dow(1));
  const a = mk('ed-ac', 40.4168, -3.7038, '10:00', '11:00', 50), c = mk('ed-ad', 40.4168, -3.7038, '09:00', '20:00', 60, { closed: [1] });
  S.assign = [ent({ id: a, day: 0 }), ent({ id: c, day: 0 })];
  const ps = fit.evalAll()[0], pr = fit.problemsOf(ps.sim);
  const cerrado = pr.find(x => x.kind === 'closed');
  t(cerrado && /ed-ad/.test(fit.problemText(cerrado, 0)) && /lunes/.test(fit.problemText(cerrado, 0)), 'cerrado: dice el nombre y que cierra los lunes', cerrado && fit.problemText(cerrado, 0));
});

// ---- repetidos que ya quedaron guardados: se detectan y se deja una sola
guard('lugar repetido el mismo día (ya guardado)', () => {
  reset('madrid', dow(2));
  const a = mk('ed-ae', 40.4168, -3.7038, '09:00', '20:00', 60);
  S.assign = [{ uid: 'x1', id: a, day: 0, time: '09:30' }, { uid: 'x2', id: a, day: 0 }, { uid: 'x3', id: a, day: 1 }];
  t(JSON.stringify(fit.dupIds(0)) === JSON.stringify([a]) && fit.dupIds(1).length === 0, 'se detecta el lugar repetido el día 1 y no el que está en otro día', J([fit.dupIds(0), fit.dupIds(1)]));
  t(fit.dedupeDay(0, a) === true && S.assign.filter(x => x.id === a && x.day === 0).length === 1 && S.assign.some(x => x.id === a && x.day === 1), 'queda una sola visita ese día y la del otro día no se toca', J(S.assign));
  t(S.assign.find(x => x.id === a && x.day === 0).time === '09:30', 'queda la que tenía hora fija (la misma regla que al restaurar una copia)', J(S.assign));
});

// ---- lote: 100 combinaciones con semilla fija (armado real + reparación) y las reglas que siempre tienen que cumplirse
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
const BAD = { silent: [], tickets: [], kept: [], must: [], again: [], log: [], dup: [], worse: [], crash: [] };
let conProblemas = 0, hechos = 0, movidos = 0, cambiados = 0, sacados = 0, avisados = 0;
for (let i = 0; i < 100; i++) {
  try {
    const R = rng(7000 + i), pick = a => a[Math.floor(R() * a.length)];
    const n = pick([1, 2, 2, 3, 3, 4]);
    reset('madrid', dow(n));
    const ids = [], m = 3 + Math.floor(R() * 7);
    for (let k = 0; k < m; k++) {
      const open = pick(['09:00', '10:00', '11:00', '12:00', '14:00']), o = hm(open), len = pick([60, 60, 90, 120, 180, 300, 480]);
      const x = { cat: pick(['monumento', 'monumento', 'museo', 'parque']) };
      if (R() < 0.15) x.closed = [1 + Math.floor(R() * 5)];
      if (R() < 0.04) x.months = [7, 8];
      ids.push(mk(`bt-${i}-${k}`, 40.4168 + (R() - 0.5) * 0.02, -3.7038 + (R() - 0.5) * 0.02, open, fmt(Math.min(o + len, 23 * 60)), pick([20, 30, 45, 60, 90, 120]), x));
    }
    const must = ids.filter(() => R() < 0.25).slice(0, 3);
    const tks = [];
    if (R() < 0.3) { const id = pick(ids); tks.push({ id: 'tk' + i, placeId: id, date: dow(1 + Math.floor(R() * n)), time: D.BY_ID[id].open, provider: 'P', qty: 1, price: 0, cur: '€' }); }
    S.tickets = tks;
    const kept = [];
    if (R() < 0.2) { const id = ids.find(x => !must.includes(x) && !tks.some(q => q.placeId === x)); if (id) kept.push({ uid: 'k' + i, id, day: Math.floor(R() * n), ...(R() < 0.5 ? { time: D.BY_ID[id].open } : {}) }); }
    const bd = build(n, { must, tickets: tks, kept, maxMs: 120 });
    const before = probs(n), keptBefore = JSON.stringify(kept.map(x => ({ ...x })));
    const preIds = new Set(S.assign.map(a => a.id)), preDay = new Map(S.assign.map(a => [a.id, a.day]));
    const res = fit.repairDays(ropts(bd));
    const after = probs(n);
    hechos++; if (before.length) conProblemas++;
    movidos += res.moved.length; cambiados += res.swapped.length; sacados += res.removed.length; avisados += res.left.length;
    const lk = new Set(res.left.map(x => x.id + '@' + x.day));
    if (res.left.length !== after.length || after.some(p => !lk.has(p.id + '@' + p.d))) BAD.silent.push(i);
    if (!S.tickets.every(q => { const d = Number(q.date.slice(-2)) - 1; return !preIds.has(q.placeId) || S.assign.some(a => a.id === q.placeId && a.day === d); })) BAD.tickets.push(i);
    if (JSON.stringify(kept.map(x => ({ ...x }))) !== keptBefore || !kept.every(k => S.assign.includes(k))) BAD.kept.push(i);
    if (!must.every(id => !preIds.has(id) || S.assign.some(a => a.id === id))) BAD.must.push(i);
    const gone = [...preIds].filter(id => !S.assign.some(a => a.id === id)), changed = [...preIds].filter(id => S.assign.some(a => a.id === id) && dayOfId(id) !== preDay.get(id));
    if (gone.some(id => !res.removed.some(x => x.id === id) && !res.swapped.some(x => x.out === id)) || changed.some(id => !res.moved.some(x => x.id === id)) || res.swapped.some(x => !S.assign.some(a => a.id === x.in)) || res.moved.some(x => dayOfId(x.id) !== x.to)) BAD.log.push(i);
    const keys = S.assign.map(a => a.id + '@' + a.day);
    if (new Set(keys).size !== keys.length || new Set(S.assign.map(a => a.id)).size !== S.assign.length) BAD.dup.push(i);
    if (after.length > before.length) BAD.worse.push(i);
    const snap = JSON.stringify(S.assign.map(a => [a.id, a.day]));
    const r2 = fit.repairDays(ropts({ ...bd, ents: bd.ents.filter(e => S.assign.includes(e)) }));
    if (r2.moved.length || r2.swapped.length || r2.removed.length || JSON.stringify(S.assign.map(a => [a.id, a.day])) !== snap) BAD.again.push(i);
  } catch (e) { BAD.crash.push(i + ': ' + String(e && e.message).slice(0, 80)); }
}
t(hechos === 100 && conProblemas >= 8, 'lote: el armado deja algún problema en al menos 8 de las 100 combinaciones (si no, el lote no prueba nada)', { hechos, conProblemas });
t(!BAD.crash.length, 'lote: ninguna combinación rompe el programa', BAD.crash.slice(0, 3));
t(!BAD.silent.length, 'lote: nada queda fuera de su horario sin estar en el aviso («left»)', BAD.silent.slice(0, 5));
t(!BAD.tickets.length, 'lote: ninguna visita con entrada cambia de día', BAD.tickets.slice(0, 5));
t(!BAD.kept.length, 'lote: lo que ya tenía la persona (con o sin hora fija) queda exactamente igual', BAD.kept.slice(0, 5));
t(!BAD.must.length, 'lote: ningún imprescindible se saca ni se cambia', BAD.must.slice(0, 5));
t(!BAD.log.length, 'lote: todo lo que se movió, se cambió o se sacó está en el registro de la reparación', BAD.log.slice(0, 5));
t(!BAD.dup.length, 'lote: ningún lugar queda repetido', BAD.dup.slice(0, 5));
t(!BAD.worse.length, 'lote: la reparación nunca deja más problemas que los que había', BAD.worse.slice(0, 5));
t(!BAD.again.length, 'lote: repetir la reparación no cambia nada', BAD.again.slice(0, 5));
console.log('   (lote) combinaciones:', hechos, '· con problemas tras el armado:', conProblemas, '· pasadas a otro día:', movidos, '· cambiadas:', cambiados, '· sacadas:', sacados, '· avisadas:', avisados);
t(movidos + cambiados + sacados >= 5, 'lote: la reparación actúa (mueve, cambia o saca) en varias combinaciones', { movidos, cambiados, sacados, avisados });

// ---- datos reales: el armado de cada ciudad (3 días) con la reparación no deja nada fuera de horario sin avisar
guard('ciudades reales', () => {
  let tot = 0, conP = 0; const silencio = [], peor = [];
  for (const city of ['madrid', 'roma', 'paris', 'barcelona', 'berlin', 'lisboa', 'viena', 'praga', 'venecia', 'londres', 'amsterdam', 'florencia']) {
    if (!D.cityItems(city).length) continue;
    reset(city, dow(3));
    const bd = build(3, { city, real: true, maxMs: 200 });
    const b0 = probs(3).length, res = fit.repairDays(ropts(bd));
    const af = probs(3), lk = new Set(res.left.map(x => x.id + '@' + x.day));
    tot++; if (b0) conP++;
    if (af.some(p => !lk.has(p.id + '@' + p.d)) || res.left.length !== af.length) silencio.push(city);
    if (af.length > b0) peor.push(city);
  }
  t(tot >= 8 && !silencio.length && !peor.length, `ciudades reales (${tot}): nada queda fuera de horario sin avisar y la reparación no empeora nada (con problema antes: ${conP})`, { silencio, peor });
});

done();
