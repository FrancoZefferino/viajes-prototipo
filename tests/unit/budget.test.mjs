// Presupuesto y precios (incidencias 03, 04, 05/30, 06, 07, 08, 09, 10)
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const st = await import('../../src/lib/state.js');
const bud = await import('../../src/lib/budget.js');
const trip = await import('../../src/lib/trip.js');
const { autoPlan } = await import('../../src/lib/autoplan.js');
const { S, freshState, save } = st;
const reset = (over = {}) => { store.clear(); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, { ...freshState(), onboarded: true, ...over }); };
const legs2 = () => ({ trip: { city: 'paris', days: 0, start: '2027-01-01', legs: [{ id: 'LP', city: 'paris', start: '2027-01-01', end: '2027-01-03', hotel: null }, { id: 'LR', city: 'roma', start: '2027-01-04', end: '2027-01-06', hotel: null }] } });
const sum = (ls, st2) => ls.filter(l => !st2 || l.status === st2).reduce((a, l) => a + l.amount, 0);

// ---- 09: 0 (gratis) ≠ null (no se sabe) ≠ importe
reset({ ...legs2(), tickets: [{ id: 'a', placeId: 'louvre', date: '2027-01-02', time: '10:00', qty: 1, price: 0, pv: 2, cur: '€' }, { id: 'b', placeId: 'louvre', date: '2027-01-02', time: '12:00', qty: 2, price: null, pv: 2, cur: '€' }] });
trip.syncTrip();
let ls = bud.lines();
t(!ls.some(l => l.id === 'tka'), '09: una entrada con 0 explícito es gratis: no suma nada');
const { BY_ID: BI } = await import('../../src/data/index.js'); const ref = BI.louvre.price;
t(ls.some(l => l.id === 'tkb' && l.status === 'reservado' && l.amount === ref * 2), '09: un campo vacío sigue siendo «no se sabe» (reservado al precio de referencia × personas)');
// migración: una entrada vieja con 0 NO se vuelve gratis
const old = st.upgradeTickets([{ id: 'x', price: 0 }, { id: 'y', price: 15, cur: '€' }, { id: 'z', price: 0, pv: 2 }]);
t(old[0].price === null && old[0].pv === 2, '09: una entrada vieja con 0 pasa a «no se sabe» (no se asume gratis)');
t(old[1].price === 15, '09: una con importe lo conserva');
t(old[2].price === 0, '09: un 0 explícito ya migrado se conserva');

// ---- 03: visita «solo por fuera» no cuesta entrada
reset({ ...legs2(), assign: [{ uid: 'u1', id: 'louvre', day: 1 }], budget: { ...freshState().budget, people: 2 } });
trip.syncTrip();
const dentro = bud.lines().filter(l => l.src === 'place');
t(dentro.length === 1 && dentro[0].amount > 0, '03: (control) entrando, la visita suma su entrada × personas', dentro.length);
S.assign[0].outside = true;
t(bud.lines().filter(l => l.src === 'place').length === 0, '03: «solo por fuera» no suma entrada');
S.tickets = [{ id: 'p', placeId: 'louvre', date: '2027-01-02', time: '10:00', qty: 2, price: 50, pv: 2, cur: '€' }];
t(bud.lines().some(l => l.id === 'tkp' && l.status === 'pagado' && l.amount === 50), '03: el pago histórico se conserva');

// ---- 08: entradas por visita
reset({ ...legs2(), assign: [{ uid: 'u1', id: 'eiffel', day: 1 }, { uid: 'u2', id: 'arco', day: 1, outside: true }] }); trip.syncTrip();
t(JSON.stringify(bud.placesNeedingTicket()) === '["eiffel"]', '08: una visita exterior no pide entrada');
S.tickets = [{ id: 'l', placeId: 'eiffel', date: '2027-01-01', time: '10:00', qty: 1, price: 20, pv: 2, cur: '€' }];   // del día 1, la visita es el día 2
t(bud.placesNeedingTicket().includes('eiffel'), '08: una entrada de otra fecha no cubre la visita');
S.tickets[0].date = '2027-01-02';
t(bud.placesNeedingTicket().length === 0, '08: la entrada de la fecha correcta sí');

// ---- 04: el día de un gasto no se corre al editar los tramos
reset({ ...legs2(), budget: { ...freshState().budget, items: [{ id: 'g1', cat: 'otros', title: 'cena', amount: 100, cur: 'EUR', status: 'estimado', day: 3 }, { id: 'g2', cat: 'otros', title: 'taxi', amount: 30, cur: 'EUR', status: 'pagado', day: 3 }] } });
trip.syncTrip(); bud.upgradeBudget();
const dayOfExp = id => bud.lines().find(l => l.id === id).day, dateOfK = k => trip.jour(k).date;
t(dateOfK(dayOfExp('g1')) === '2027-01-04', '04: (control) el gasto está el 4 de enero (primer día de Roma)');
trip.editLegs(legs => { legs.find(l => l.id === 'LP').end = '2027-01-02'; });       // París se acorta: Roma pasa a ser el día índice 2
t(dateOfK(dayOfExp('g1')) === '2027-01-04', '04: tras acortar París, el gasto estimado sigue en el 4 de enero', dateOfK(dayOfExp('g1')));
t(dateOfK(dayOfExp('g2')) === '2027-01-04', '04: y el pagado también (manda la fecha)');
trip.editLegs(legs => { const i = legs.findIndex(l => l.id === 'LR'); legs.splice(i, 1); });   // se borra Roma
const g1 = bud.lines().find(l => l.id === 'g1');
t(g1 && g1.day === -1 && g1.orphan === true && g1.amount === 100, '04: si el día desaparece, el gasto queda fuera del itinerario (no se reasigna, no se pierde)');
t(sum(bud.lines()) === 130, '04: no se pierde dinero');

// ---- 05/30: 4.999, 5.000 y 5.001 gastos sobreviven a recargar
for (const n of [4999, 5000, 5001]) {
  reset({ ...legs2() });
  S.budget.items = Array.from({ length: n }, (_, i) => ({ id: 'b' + i, cat: 'otros', title: '', amount: 1 + (i % 7), cur: 'USD', status: 'estimado', day: null }));
  t(save() === true, `05/30: se guardan ${n} gastos`);
  const m2 = await import('../../src/lib/state.js?n=' + n);
  t(m2.S.budget.items.length === n, `05/30: tras recargar siguen los ${n}`, m2.S.budget.items.length);
}

// ---- 06: el costo pagado no cambia con la cotización de hoy
reset({ ...legs2() });
const fx = { d: '2026-12-01', r: { USD: 1.10, GBP: 0.86, CZK: 24.5 } };
const rates = r => ({ rates: { EUR: 1, USD: r, GBP: 0.86, CZK: 24.5 } });
const L = [{ id: 'p1', cat: 'otros', title: 'x', amount: 100, cur: 'EUR', status: 'pagado', day: -1, fx }, { id: 'p2', cat: 'otros', title: 'y', amount: 100, cur: 'EUR', status: 'pagado', day: -1 }, { id: 'e1', cat: 'otros', title: 'z', amount: 100, cur: 'EUR', status: 'estimado', day: -1 }];
const a = bud.summarize(L, 'USD', rates(1.10)), b = bud.summarize(L, 'USD', rates(1.15));
t(Math.abs(b.total.pagado - a.total.pagado - 5) < 1e-9, '06: de los 2 pagos de €100, el que tiene su cotización queda en US$110 y el otro (sin cotización) acompaña a la actual', [a.total.pagado, b.total.pagado]);
t(a.hist === 1 && a.eq === 1, '06: se cuenta cuántos pagos usan la cotización del día y cuántos el equivalente de hoy', [a.hist, a.eq]);
t(Math.abs(b.total.estimado - 115) < 1e-9, '06: lo estimado sí sigue la cotización actual');

// ---- 10: importes exactos
t(bud.fmtExact(12.49, 'EUR') === '€ 12,49' && bud.fmtExact(25.75, 'USD') === 'US$ 25,75' && bud.fmtExact(1234.5, 'EUR') === '€ 1.234,50', '10: los importes se muestran con centavos', [bud.fmtExact(12.49, 'EUR'), bud.fmtExact(1234.5, 'EUR')]);

// ---- 07: el tope diario usa lo que pagaste de verdad
{
  const base = { slots: [{ from: 570, keep: ['eiffel'] }], start: '2027-01-19', dates: ['2027-01-19'], days: 1, perDay: { monumento: 3, museo: 2, parque: 1, tienda: 0, excursion: 0 }, pace: 'normal', hotel: null, dayBudget: 120, maxMs: 1500, center: { lat: 48.8606, lng: 2.3376 } };
  const { BY_ID } = await import('../../src/data/index.js');
  const cost = ids => ids.reduce((a2, id) => a2 + (BY_ID[id].price > 0 ? BY_ID[id].price : 0), 0);
  const tkRef = [{ placeId: 'eiffel', pp: 36 }], tkReal = [{ placeId: 'eiffel', pp: 100 }];
  const r1 = autoPlan({ ...base, tickets: tkRef }), r2 = autoPlan({ ...base, tickets: tkReal });
  const others = r => r.assign.filter(x => x.id !== 'eiffel').map(x => x.id);
  t(cost(others(r1)) <= 120 - 36 + 1e-9, '07: (control) con precio de referencia el resto puede sumar hasta 84', cost(others(r1)));
  t(cost(others(r2)) <= 120 - 100 + 1e-9, '07: con €100 pagados en la Torre Eiffel, al resto le quedan €20 (no €84)', cost(others(r2)));
  const free = autoPlan({ ...base, tickets: [{ placeId: 'eiffel', pp: 0 }] });
  t(free.assign.length > 0, '07: una entrada gratis confirmada no consume tope');
}

// ---- 94 (v58.3): un lugar importado sin precio confirmado cuenta como «sin precio» (no como gratis) y no suma nada
{
  const { cityItems, BY_ID: BX } = await import('../../src/data/index.js');
  const { priceKind } = await import('../../src/lib/price.js');
  const sd = cityItems('paris').find(i => priceKind(i) === 'sinDato'), al = cityItems('paris').find(i => priceKind(i) === 'estLibre'), lb = BX.eiffel;
  t(!!sd && !!al, '94: hay un lugar de París sin precio confirmado y otro gratis estimado de aire libre', { sd: sd && sd.id, al: al && al.id });
  reset({ ...legs2(), assign: [{ uid: 'q1', id: sd.id, day: 1 }, { uid: 'q2', id: al.id, day: 1 }, { uid: 'q3', id: 'eiffel', day: 1 }], budget: { ...freshState().budget, people: 2 } });
  trip.syncTrip();
  t(bud.unknownPrices() === 1, '94: solo el lugar sin precio confirmado cuenta como «sin precio» (el gratis estimado y el de precio conocido no)', bud.unknownPrices());
  t(!bud.lines().some(l => l.id === 'asq1' || l.id === 'asq2'), '94: y ni el sin precio ni el gratis estimado suman nada al presupuesto');
  S.assign[0].outside = true;
  t(bud.unknownPrices() === 0, '94: si va «solo por fuera» no hay entrada: ya no cuenta como sin precio');
  delete S.assign[0].outside;
  S.tickets = [{ id: 'k1', placeId: sd.id, date: '2027-01-02', time: '10:00', qty: 1, price: 4, pv: 2, cur: '€' }];
  t(bud.unknownPrices() === 0, '94: con entrada cargada ese día (con importe) deja de contar', bud.unknownPrices());
}
done();
