// v58.34 «Las reservas mandan»: el armado no puede dejar que se llegue tarde a una entrada o a un horario fijado por culpa de algo que agregó él.
// La búsqueda automática pone la entrada en su fecha pero no mira la hora; repairDays() es quien lo corrige (mueve, cambia o saca lo opcional).
// Casos medidos sobre la v58.32 por una auditoría externa: Atenas +72 min, Bari +18, Cannes +18, Córdoba +39. Acá, con lugares sintéticos.
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
const D = await import('../../src/data/index.js');
const st = await import('../../src/lib/state.js');
const trip = await import('../../src/lib/trip.js');
const { evalAll, repairDays } = await import('../../src/lib/dayfit.js');
const { S, freshState } = st;

const made = [];
const mk = (id, lat, lng, open, close, visit, extra = {}) => {
  const it = { id, cat: 'monumento', name: id, wiki: null, lat, lng, open, close, closed: [], visit, ticket: false, price: 0, desc: '', tip: '', city: 'madrid', ...extra };
  D.ITEMS.push(it); D.cityItems(it.city).push(it); D.BY_ID[id] = it; made.push(id); return id;
};
const clean = () => {
  for (const id of made.splice(0)) { const l = D.cityItems('madrid'), k = l.findIndex(x => x.id === id); if (k >= 0) l.splice(k, 1); delete D.BY_ID[id]; }
};
const reset = (end = '2027-03-02') => {
  clean();
  store.clear(); for (const k of Object.keys(S)) delete S[k];
  Object.assign(S, { ...freshState(), onboarded: true, trip: { city: 'madrid', days: 0, start: '2027-03-01', legs: [{ id: 'LP', city: 'madrid', start: '2027-03-01', end, hotel: null }] } });
  trip.syncTrip();
  D.setCityData('madrid');
  S.prefs = { fitness: 5, priority: 'equilibrado', pace: 'normal', interests: { monumento: 4, museo: 3, paseo: 3, parque: 3 } };
};
const entry = (id, day, extra = {}) => ({ uid: 'u-' + id + day, id, day, auto: true, ...extra });
const steps = () => evalAll().flatMap(ev => ev.sim.steps.map(s => ({ ...s, day: ev.d })));
const stepOf = id => steps().find(s => s.id === id);
const lates = () => steps().filter(s => s.late).map(s => [s.id, s.arrive - s.fixed]);
const dayOf = id => { const a = S.assign.find(x => x.id === id); return a ? a.day : null; };

// Reserva a las 10:00. La visita «sy-antes» cierra 10:25: el recorrido la pone primero (llegar tarde «cuesta» menos que perderla) y se llega 20 min tarde.
const PREVIA = () => mk('sy-antes', 40.4170, -3.7040, '09:00', '10:25', 40);
const RESERVA = () => mk('sy-reserva', 40.4172, -3.7042, '09:00', '20:00', 60);
const caso = (end, extraPrevia = {}) => {
  reset(end); PREVIA(); RESERVA();
  S.tickets = [{ placeId: 'sy-reserva', date: '2027-03-01', time: '10:00', qty: 1, price: 0 }];
  S.assign = [entry('sy-antes', 0, extraPrevia), entry('sy-reserva', 0)];
  return S.assign.filter(a => a.id === 'sy-antes');
};

// 1) sin reparar, se llega tarde (el caso sirve)
let mias = caso('2027-03-02');
t(lates().length === 1 && lates()[0][0] === 'sy-reserva', 'control: antes de reparar se llega tarde a la reserva', lates());

// 2) con otro día disponible: la visita opcional se pasa a ese día, y la reserva queda como estaba
let r = repairDays({ days: [0, 1], made: mias });
t(lates().length === 0, 'después de reparar no se llega tarde', lates());
t(dayOf('sy-reserva') === 0 && stepOf('sy-reserva').fixed === 600, 'la reserva no se mueve: mismo día, misma hora');
t(dayOf('sy-antes') === 1 && r.moved.length === 1 && !r.removed.length, 'lo opcional se pasa al otro día (no se pierde)', [dayOf('sy-antes'), r.removed]);
t(r.notes.some(n => n.includes('sy-antes') && n.includes('sy-reserva') && /llegar a tiempo/.test(n)), 'el aviso dice por qué se movió: para llegar a tiempo a la reserva', r.notes);

// 3) sin otro día: se saca lo opcional y se avisa por qué
mias = caso('2027-03-01');
r = repairDays({ days: [0], made: mias });
t(lates().length === 0 && dayOf('sy-antes') === null && dayOf('sy-reserva') === 0, 'con un solo día, lo opcional se saca y se llega a tiempo', [lates(), r.removed]);
t(r.notes.some(n => n.includes('sy-antes') && n.includes('sy-reserva') && /llegar a tiempo/.test(n)), 'y el aviso lo explica', r.notes);

// 4) lo que la persona ya tenía no se toca: se llega tarde, pero queda avisado
caso('2027-03-01');
r = repairDays({ days: [0], made: [] });
t(dayOf('sy-antes') === 0 && lates().length === 1, 'lo que ya tenías no se saca solo', r.removed);
t(r.left.some(p => p.id === 'sy-reserva' && p.kind === 'tarde') && r.notes.some(n => n.includes('sy-reserva') && /llegarías/.test(n)), 'queda en lo pendiente, con un aviso que dice a qué hora llegarías', [r.left, r.notes]);

// 5) un imprescindible se puede pasar de día, pero nunca sacar
mias = caso('2027-03-01');
r = repairDays({ days: [0], made: mias, must: ['sy-antes'] });
t(dayOf('sy-antes') === 0 && !r.removed.length, 'un imprescindible no se saca aunque haga llegar tarde', r.removed);

// 6) un horario fijado a mano («Fijar horario») vale igual que una entrada
reset('2027-03-02'); PREVIA(); RESERVA();
S.assign = [entry('sy-antes', 0), entry('sy-reserva', 0, { time: '10:00' })];
r = repairDays({ days: [0, 1], made: S.assign.filter(a => a.id === 'sy-antes') });
t(lates().length === 0 && dayOf('sy-antes') === 1, 'con horario fijado a mano también se respeta', lates());

// 7) Córdoba: dos visitas previas y ninguna sobra por sí sola → igual se llega a tiempo
reset('2027-03-01'); RESERVA();
mk('sy-a', 40.4170, -3.7040, '09:00', '10:20', 15); mk('sy-b', 40.4171, -3.7041, '09:00', '10:20', 15);
S.tickets = [{ placeId: 'sy-reserva', date: '2027-03-01', time: '10:00', qty: 1, price: 0 }];
S.assign = [entry('sy-a', 0), entry('sy-b', 0), entry('sy-reserva', 0)];
t(lates().length === 1, 'control: con las dos previas se llega tarde', lates());
r = repairDays({ days: [0], made: S.assign.filter(a => a.id !== 'sy-reserva') });
t(lates().length === 0, 'con dos visitas previas, se sacan las que haga falta hasta llegar a tiempo', [lates(), r.removed]);

// 8) si ni sacando todo lo agregado se llega (la demora la causa algo tuyo), no se saca nada «por las dudas»: solo se avisa
reset('2027-03-01'); RESERVA();
mk('sy-mia', 40.4170, -3.7040, '09:00', '10:25', 90); mk('sy-extra', 40.4171, -3.7041, '09:00', '20:00', 20);
S.tickets = [{ placeId: 'sy-reserva', date: '2027-03-01', time: '10:00', qty: 1, price: 0 }];
S.assign = [entry('sy-mia', 0, { time: '09:30' }), entry('sy-extra', 0), entry('sy-reserva', 0)];
t(lates().length === 1, 'control: lo tuyo ya hace llegar tarde', lates());
r = repairDays({ days: [0], made: S.assign.filter(a => a.id === 'sy-extra') });
t(dayOf('sy-extra') === 0 && !r.removed.length, 'si no hay forma de llegar, no se saca nada para ganar unos minutos', r.removed);
t(r.notes.some(n => n.includes('sy-reserva') && /llegarías/.test(n)), 'y se avisa', r.notes);

clean();
done();
