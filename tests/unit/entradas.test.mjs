// v58.19 · Entradas confiables (auditoría funcional de la v58.16, AUD-01 a AUD-06, y el cambio de fechas con entradas compradas).
// Antes de guardar una entrada (compra simulada o registro a mano) se mira el día ENTERO con la misma simulación que dibuja la pantalla:
// lo que la entrada nueva deja en conflicto se avisa ANTES de guardar. Ninguna entrada anterior se mueve ni se pierde por registrar otra.
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
const st = await import('../../src/lib/state.js');
const trip = await import('../../src/lib/trip.js');
const { BY_ID } = await import('../../src/data/index.js');
const E = await import('../../src/lib/entradas.js');
const { S, freshState } = st;
const reset = legs => { store.clear(); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, { ...freshState(), onboarded: true, trip: { city: legs[0].city, days: 0, start: legs[0].start, legs } }); trip.syncTrip(); };
const roma = () => reset([{ id: 'LR', city: 'roma', start: '2027-03-10', end: '2027-03-12', hotel: null }]);
const tk = (placeId, date, time, id = 't' + Math.random()) => ({ id, placeId, date, time, qty: 1, provider: 'Otra', pv: 2, price: null });
const safe = async (name, fn) => { try { await fn(); } catch (e) { t(false, name + ': la sección se interrumpió: ' + String(e && e.stack).slice(0, 300)); } };
const prado = Object.values(BY_ID).find(i => i.city === 'madrid' && /Museo del Prado/.test(i.name));
const brit = Object.values(BY_ID).find(i => i.city === 'londres' && /Museo Británico/.test(i.name));

// ---------------------------------------------------------------------------------------------------------------------
// AUD-02 · la hora recomendada siempre es una de las que se pueden elegir
// ---------------------------------------------------------------------------------------------------------------------
await safe('AUD-02', () => {
  const it = { cat: 'monumento', open: '09:00', close: '19:00', visit: 45 };   // último turno 18:00 (19:00 − 45 min = 18:15)
  const sl = E.timeSlots(it);
  t(sl[0] === '09:00' && sl[sl.length - 1] === '18:00', 'AUD-02: los turnos van de 09:00 a 18:00', [sl[0], sl[sl.length - 1]]);
  const a = E.suggestTime(it, 10 * 60 + 5);
  t(a.time === '10:30' && !a.late, 'AUD-02: llegando 10:05 se recomienda el turno de las 10:30', a);
  const b = E.suggestTime(it, 18 * 60 + 5);
  t(b.time === null && b.late === true && b.last === '18:00', 'AUD-02: llegando 18:05 no se recomienda un turno que no existe (18:30): se avisa que el último es 18:00', b);
  t(E.suggestTime(it, 18 * 60).time === '18:00', 'AUD-02: llegando justo 18:00 se recomienda 18:00');
  const c = E.suggestTime({ cat: 'museo', open: '07:00', close: '12:00', visit: 60 }, 7 * 60 + 10);
  t(c.time === '08:00', 'AUD-02: si abre antes de las 08:00, se recomienda el primer turno que se puede elegir (08:00), no 07:30', c);
  // en todo el catálogo: lo recomendado siempre está en la lista
  let bad = 0, n = 0;
  for (const it2 of Object.values(BY_ID)) {
    if (!it2 || it2.virtual || it2.path || it2.cat === 'excursion' || !it2.open || !it2.close || !it2.visit) continue;
    const s2 = E.timeSlots(it2);
    for (let m = 7 * 60; m <= 23 * 60; m += 7) { const r = E.suggestTime(it2, m); n++; if (r.time != null && !s2.includes(r.time)) bad++; }
  }
  t(n > 100000 && bad === 0, `AUD-02: en todo el catálogo la recomendación está siempre entre los turnos (${n} casos)`, bad);
});

// ---------------------------------------------------------------------------------------------------------------------
// AUD-04 · una entrada antes de la apertura (o después del cierre, o un día cerrado) se avisa
// ---------------------------------------------------------------------------------------------------------------------
await safe('AUD-04', () => {
  roma();
  const vat = BY_ID['r-vaticanos'];   // abre 09:00, cierra 18:00, cierra los domingos
  t(/09:00/.test(E.closedAt(vat, '2027-03-10', '07:30')), 'AUD-04: Vaticanos a las 07:30: avisa que abre a las 09:00', E.closedAt(vat, '2027-03-10', '07:30'));
  t(/18:00/.test(E.closedAt(vat, '2027-03-10', '18:30')), 'AUD-04: a las 18:30: avisa que cierra a las 18:00');
  t(E.closedAt(vat, '2027-03-10', '10:00') === '', 'AUD-04: a las 10:00 está abierto: sin aviso');
  const sun = '2027-03-14';   // domingo
  t(vat.closed.includes(0) && /no abre/.test(E.closedAt(vat, sun, '10:00')), 'AUD-04: el domingo (cierra los domingos): avisa', E.closedAt(vat, sun, '10:00'));
  t(E.closedAt({ cat: 'parque', open: '00:00', close: '23:59', closed: [] }, '2027-03-10', '06:00') === '', 'AUD-04: un lugar abierto siempre: sin aviso');
  t(E.closedAt({ cat: 'excursion', open: '09:00', close: '18:00', closed: [] }, '2027-03-10', '07:00') === '', 'AUD-04: una excursión sale antes de la «apertura»: sin aviso');
});

// ---------------------------------------------------------------------------------------------------------------------
// AUD-03 · otra entrada al mismo lugar, el mismo día, a otra hora
// ---------------------------------------------------------------------------------------------------------------------
await safe('AUD-03', () => {
  roma();
  S.tickets.push(tk('r-coliseo', '2027-03-10', '10:00', 'k1'));
  t(E.sameDayOther('r-coliseo', '2027-03-10', '14:00')?.id === 'k1', 'AUD-03: segunda entrada al Coliseo a las 14:00: avisa la de las 10:00');
  t(E.sameDayOther('r-coliseo', '2027-03-10', '10:00') === null, 'AUD-03: a la misma hora (más personas) no avisa');
  t(E.sameDayOther('r-coliseo', '2027-03-11', '14:00') === null, 'AUD-03: otro día no avisa');
});

// ---------------------------------------------------------------------------------------------------------------------
// AUD-05 · comprar para otro día no saca la visita del día que ya tiene entrada
// ---------------------------------------------------------------------------------------------------------------------
await safe('AUD-05', () => {
  roma();
  S.assign.push({ uid: 'a1', id: 'r-coliseo', day: 0 });
  S.tickets.push(tk('r-coliseo', '2027-03-10', '10:00'));
  S.tickets.push(tk('r-coliseo', '2027-03-12', '10:00'));
  const r = E.placeTicket('r-coliseo', 2, { move: true });
  const days = S.assign.filter(a => a.id === 'r-coliseo').map(a => a.day).sort();
  t(JSON.stringify(days) === '[0,2]' && r.moved == null, 'AUD-05: con entrada el Día 1, la del Día 3 suma una visita y no saca la del Día 1', { days, r });
  // sin entrada en el día viejo, se sigue moviendo (como antes)
  roma();
  S.assign.push({ uid: 'a1', id: 'r-coliseo', day: 0, time: '11:00', outside: true });
  S.tickets.push(tk('r-coliseo', '2027-03-12', '10:00'));
  const r2 = E.placeTicket('r-coliseo', 2, { move: true });
  const a2 = S.assign.filter(a => a.id === 'r-coliseo');
  t(a2.length === 1 && a2[0].day === 2 && r2.moved === 0 && !a2[0].time && !a2[0].outside, 'AUD-05: sin entrada en el Día 1, la visita pasa al Día 3, sin hora fija ni «por fuera»', { a2, r2 });
  // registro a mano: nunca mueve
  roma();
  S.assign.push({ uid: 'a1', id: 'r-coliseo', day: 0 });
  S.tickets.push(tk('r-coliseo', '2027-03-12', '10:00'));
  E.placeTicket('r-coliseo', 2, { move: false });
  t(S.assign.filter(a => a.id === 'r-coliseo').length === 2, 'AUD-05: el registro a mano suma la visita sin mover la otra');
  // una visita repetida no se duplica
  E.placeTicket('r-coliseo', 2, { move: true });
  t(S.assign.filter(a => a.id === 'r-coliseo' && a.day === 2).length === 1, 'AUD-05: si ya está ese día, no se duplica');
});

// ---------------------------------------------------------------------------------------------------------------------
// AUD-01 · dos entradas seguidas sin tiempo para llegar
// ---------------------------------------------------------------------------------------------------------------------
await safe('AUD-01', () => {
  roma();
  S.assign.push({ uid: 'a1', id: 'r-coliseo', day: 0 });
  S.tickets.push(tk('r-coliseo', '2027-03-10', '10:00'));   // 10:00–12:00
  const before = JSON.stringify([S.assign, S.tickets]);
  const c = E.newConflicts({ placeId: 'r-vaticanos', date: '2027-03-10', time: '12:00' });
  t(c.length === 1 && c[0].id === 'r-vaticanos' && c[0].kind === 'late' && c[0].arrive > 12 * 60, 'AUD-01: Vaticanos 12:00 justo después del Coliseo: no llegás (aviso con la hora de llegada)', c);
  t(JSON.stringify([S.assign, S.tickets]) === before, 'AUD-01: probar no cambia nada guardado');
  t(E.newConflicts({ placeId: 'r-vaticanos', date: '2027-03-10', time: '13:00' }).length === 0, 'AUD-01: a las 13:00 sí llegás: sin aviso');
  // la entrada nueva no puede dejar tarde a una que ya tenías: entrada temprano lejos que empuja la del Coliseo
  roma();
  S.assign.push({ uid: 'a1', id: 'r-coliseo', day: 0 });
  S.tickets.push(tk('r-coliseo', '2027-03-10', '11:00'));
  const c2 = E.newConflicts({ placeId: 'r-vaticanos', date: '2027-03-10', time: '09:00' });   // 09:00–12:00 en el Vaticano
  t(c2.some(x => x.id === 'r-coliseo' && x.kind === 'late'), 'AUD-01: Vaticanos 09:00 deja tarde la entrada del Coliseo de las 11:00: se avisa la del Coliseo', c2);
  // lo que ya estaba mal antes no se cuenta como nuevo
  roma();
  S.assign.push({ uid: 'a1', id: 'r-coliseo', day: 0 }, { uid: 'a2', id: 'r-vaticanos', day: 0 });
  S.tickets.push(tk('r-coliseo', '2027-03-10', '10:00'), tk('r-vaticanos', '2027-03-10', '12:00'));
  const c3 = E.newConflicts({ placeId: 'r-panteon', date: '2027-03-11', time: '10:00' });
  t(c3.length === 0, 'AUD-01: una entrada de otro día no arrastra los avisos que ya había', c3);
});

// La primera visita del día con entrada temprano y el hotel lejos: el motor arranca el día 20 min antes de la entrada sin contar el viaje
// desde el hotel (optimizer.js, sin tocar: propuesto aparte). En la realidad se sale antes del hotel: eso NO es «no llegás».
await safe('primera del día', () => {
  reset([{ id: 'LR', city: 'roma', start: '2027-03-10', end: '2027-03-12', hotel: { lat: 41.93, lng: 12.53, label: 'Hotel lejos' } }]);
  const c = E.newConflicts({ placeId: 'r-coliseo', date: '2027-03-10', time: '09:30' });
  t(c.length === 0, 'primera del día: Coliseo 09:30 con el hotel a ~30 min no es «no llegás» (salís antes del hotel)', c);
  S.assign.push({ uid: 'a1', id: 'r-coliseo', day: 0 }); S.tickets.push(tk('r-coliseo', '2027-03-10', '09:30'));
  const c2 = E.newConflicts({ placeId: 'r-vaticanos', date: '2027-03-10', time: '11:30' });   // Coliseo 09:30–11:30 y Vaticanos 11:30: sí es «no llegás»
  t(c2.some(x => x.id === 'r-vaticanos' && x.kind === 'late'), 'primera del día: la segunda entrada sin tiempo para llegar sigue avisándose', c2);
});

// Revisión 1: con un traslado que llega temprano (bus 06:00; ventana desde las 07:00 desde la v58.64, antes 08:00) el día lo arranca igual la entrada: no es «no llegás»
await safe('llegada temprano', () => {
  reset([{ id: 'LM', city: 'madrid', start: '2027-03-10', end: '2027-03-11', hotel: null }, { id: 'LL', city: 'londres', start: '2027-03-12', end: '2027-03-14', hotel: { lat: 51.60, lng: -0.25, label: 'Hotel lejos' } }]);
  S.transfers = { 'LM>LL': { type: 'bus', depT: '22:00', arrDate: '2027-03-12', arrT: '06:00' } };
  const c = E.newConflicts({ placeId: brit.id, date: '2027-03-12', time: '10:00' });
  t(c.filter(x => x.kind === 'late').length === 0, 'revisión 1: bus que llega 06:00 y Museo Británico 10:00 con el hotel lejos: sin «no llegás» (te sobran 2 h)', c);
  // revisión 2: si el día no puede empezar antes (llegada + 2 h = 09:35) y desde el hotel lejos se tarda ~40 min, no llegás a las 10:00: es real
  // v58.64: el margen depende del medio. Las 2 h después de llegar hoy son las del avión (el autobús deja 1 h), así que el caso pasa de 'bus' a 'avion'
  // y la expectativa queda igual; abajo, el mismo viaje en autobús, que ahora sí llega.
  S.transfers = { 'LM>LL': { type: 'avion', depT: '22:00', arrDate: '2027-03-12', arrT: '07:35' } };
  const c2 = E.newConflicts({ placeId: brit.id, date: '2027-03-12', time: '10:00' });
  t(c2.some(x => x.id === brit.id && x.kind === 'late'), 'revisión 2: avión que llega 07:35 (el día arranca 09:35) y el museo a las 10:00 con ~40 min desde el hotel: avisa «no llegás»', c2);
  S.transfers = { 'LM>LL': { type: 'bus', depT: '22:00', arrDate: '2027-03-12', arrT: '07:35' } };
  const c3 = E.newConflicts({ placeId: brit.id, date: '2027-03-12', time: '10:00' });
  t(c3.filter(x => x.kind === 'late').length === 0, 'v58.64: el mismo viaje en autobús (1 h después de llegar: el día puede arrancar 08:35): se llega a las 10:00, sin «no llegás»', c3);
});
// Revisión 2: día compartido sin traslado cargado: la segunda ciudad arranca cuando termina la primera; si desde ahí no llegás, se avisa
await safe('día compartido', () => {
  reset([{ id: 'LM', city: 'madrid', start: '2027-03-10', end: '2027-03-12', hotel: null }, { id: 'LL', city: 'londres', start: '2027-03-12', end: '2027-03-14', hotel: { lat: 51.60, lng: -0.25, label: 'Hotel lejos' } }]);
  S.assign.push({ uid: 'a1', id: prado.id, day: 2 }); S.tickets.push(tk(prado.id, '2027-03-12', '14:00'));   // Madrid hasta las 17:00
  const c = E.newConflicts({ placeId: brit.id, date: '2027-03-12', time: '17:20' });
  t(c.some(x => x.id === brit.id && x.kind === 'late'), 'revisión 2: Londres a las 17:20 cuando lo de Madrid termina 17:00 y desde el hotel se tarda ~40 min: avisa «no llegás»', c);
  const c2 = E.newConflicts({ placeId: brit.id, date: '2027-03-12', time: '18:30' });
  t(c2.filter(x => x.kind === 'late').length === 0, 'revisión 2: a las 18:30 sí llegás: sin «no llegás»', c2);
});
// Revisión 1: un conflicto que ya estaba y la entrada nueva empeora (más de 10 min) también se avisa
await safe('empeora', () => {
  roma();
  S.assign.push({ uid: 'a1', id: 'r-coliseo', day: 0 }, { uid: 'a2', id: 'r-vaticanos', day: 0 });
  S.tickets.push(tk('r-coliseo', '2027-03-10', '10:00'), tk('r-vaticanos', '2027-03-10', '12:00'));   // los Vaticanos ya llegaban ~12:23
  const c = E.newConflicts({ placeId: 'r-panteon', date: '2027-03-10', time: '12:05' });   // el Panteón en el medio empuja los Vaticanos más tarde
  t(c.some(x => x.id === 'r-vaticanos' && x.kind === 'late'), 'revisión 1: los Vaticanos, que ya llegaban tarde, llegan bastante más tarde: se avisa', c);
});
// Revisión 1 y 2: si la simulación falla, se guarda sin avisos y el estado queda como estaba. Se fuerza un error de verdad: un lugar con datos
// rotos (closed: null) que hace fallar la simulación del día SOLO al probar la entrada nueva (el día de antes está bien).
await safe('falla', () => {
  roma();
  S.assign.push({ uid: 'a1', id: 'r-coliseo', day: 0 });
  BY_ID['zz-roto'] = { id: 'zz-roto', city: 'roma', name: 'Lugar roto', cat: 'museo', open: '09:00', close: '18:00', visit: 60, lat: 41.9, lng: 12.5, closed: null };
  try {
    const antes = JSON.stringify([S.assign, S.tickets]);
    let tiro = null;
    try { E.newConflicts({ placeId: 'zz-roto', date: '2027-03-10', time: '15:00', move: true }); } catch (e) { tiro = e; }
    t(tiro !== null, 'falla: el lugar roto hace fallar la simulación (si no, esta prueba no probaría nada)');
    t(JSON.stringify([S.assign, S.tickets]) === antes, 'falla: aunque la simulación falle, lo guardado queda como estaba');
    let r = null, err = null;
    try { r = E.ticketChecks({ placeId: 'zz-roto', date: '2027-03-10', time: '15:00', move: true, it: BY_ID['zz-roto'] }); } catch (e) { err = e; }
    t(!err && r && Array.isArray(r.conflicts) && r.conflicts.length === 0, 'falla: ticketChecks no se rompe y deja guardar sin avisos', String(err));
    t(JSON.stringify([S.assign, S.tickets]) === antes, 'falla: y no cambia nada');
  } finally { delete BY_ID['zz-roto']; }
});

// ---------------------------------------------------------------------------------------------------------------------
// AUD-06 · el día del traslado: cada ciudad con su hora (también con husos distintos)
// ---------------------------------------------------------------------------------------------------------------------
await safe('AUD-06', () => {
  const ml = () => reset([{ id: 'LM', city: 'madrid', start: '2027-03-10', end: '2027-03-12', hotel: null }, { id: 'LL', city: 'londres', start: '2027-03-12', end: '2027-03-14', hotel: null }]);
  ml(); S.transfers = { 'LM>LL': { type: 'avion', depT: '10:00', arrDate: '2027-03-12', arrT: '12:30' } };
  const a = E.newConflicts({ placeId: prado.id, date: '2027-03-12', time: '15:00' });
  t(a.some(x => x.id === prado.id && x.kind === 'salida'), 'AUD-06: Prado 15:00 el día que el vuelo sale 10:00: «ya saliste de Madrid»', a);
  t(E.newConflicts({ placeId: prado.id, date: '2027-03-12', time: '06:30' }).filter(x => x.kind === 'salida').length === 0, 'AUD-06: Prado 06:30–09:30 (termina antes de que salga el vuelo de las 10:00): no avisa salida');
  ml(); S.transfers = { 'LM>LL': { type: 'avion', depT: '19:00', arrDate: '2027-03-12', arrT: '18:30' } };   // Madrid 19:00 → Londres 18:30 (una hora menos)
  const b = E.newConflicts({ placeId: prado.id, date: '2027-03-12', time: '19:30' });
  t(b.some(x => x.kind === 'salida'), 'AUD-06: con el huso invertido, Prado 19:30 después de despegar también se avisa', b);
  const c = E.newConflicts({ placeId: brit.id, date: '2027-03-12', time: '17:30' });
  t(c.some(x => x.id === brit.id && x.kind === 'late'), 'AUD-06: Museo Británico 17:30 antes de aterrizar (18:30): no llegás', c);
});

// ---------------------------------------------------------------------------------------------------------------------
// Cambio de fechas · las entradas que quedan fuera del viaje se cuentan para avisar
// ---------------------------------------------------------------------------------------------------------------------
await safe('fechas', () => {
  roma();
  S.tickets.push(tk('r-coliseo', '2027-03-11', '10:00', 'k1'), tk('r-panteon', '2027-03-12', '10:00', 'k2'));
  const antes = E.ticketsInTrip();
  trip.editLegs(L => { L[0].start = '2027-03-12'; L[0].end = '2027-03-14'; });
  const fuera = E.ticketsLeftOut(antes);
  t(fuera.length === 1 && fuera[0].id === 'k1', 'fechas: al correr el viaje, la entrada del 11/03 queda fuera y se avisa (la del 12/03 sigue adentro)', fuera.map(x => x.id));
  // revisión 1: una entrada ya usada no se avisa
  roma(); S.tickets.push({ ...tk('r-coliseo', '2027-03-11', '10:00', 'k3'), used: true });
  const a2 = E.ticketsInTrip(); trip.editLegs(L => { L[0].start = '2027-03-12'; L[0].end = '2027-03-14'; });
  t(E.ticketsLeftOut(a2).length === 0, 'revisión 1: una entrada ya usada que queda fuera no se avisa');
});

done();
