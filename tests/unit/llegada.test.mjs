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

// 9) día de cambio de ciudad: la demora en la SEGUNDA ciudad no puede vaciar el día de la primera (revisión C1)
reset('2027-03-02');
S.trip.legs = [{ id: 'LP', city: 'madrid', start: '2027-03-01', end: '2027-03-02', hotel: null }, { id: 'LR', city: 'roma', start: '2027-03-02', end: '2027-03-03', hotel: null }];
trip.syncTrip(); D.setCityData('roma');
mk('sy-m1', 40.4170, -3.7040, '09:00', '20:00', 60); mk('sy-m2', 40.4173, -3.7043, '09:00', '20:00', 60);
const roma = (id, open, close, visit) => mk(id, 41.9000, 12.4800, open, close, visit, { city: 'roma' });
roma('sy-r-reserva', '09:00', '20:00', 60); roma('sy-r-antes', '09:00', '12:50', 45);
S.tickets = [{ placeId: 'sy-r-reserva', date: '2027-03-02', time: '12:30', qty: 1, price: 0 }];
S.assign = [entry('sy-m1', 1), entry('sy-m2', 1), entry('sy-r-antes', 2), entry('sy-r-reserva', 2)];
t(lates().length === 1 && lates()[0][0] === 'sy-r-reserva', 'control: se llega tarde a la reserva de la segunda ciudad', lates());
r = repairDays({ days: [1, 2], made: S.assign.filter(a => a.id !== 'sy-r-reserva') });
t(dayOf('sy-m1') === 1 && dayOf('sy-m2') === 1, 'la primera ciudad queda como estaba', [dayOf('sy-m1'), dayOf('sy-m2'), r.removed]);
t(lates().length === 0 && r.removed.length + r.moved.length + r.swapped.length === 1, 'se toca solo la visita que causaba la demora', [lates(), r.removed, r.moved]);

// 10) la primera visita con el hotel lejos: el motor la marca «tarde» aunque alcance con salir antes. No es un atraso y no apaga lo demás (revisión I1)
reset('2027-03-01');
S.trip.legs[0].hotel = { lat: 40.55, lng: -3.70, label: 'lejos' };
mk('sy-temprano', 40.4170, -3.7040, '08:00', '20:00', 30); RESERVA(); mk('sy-antes-t', 40.4171, -3.7041, '09:00', '16:05', 90);
S.tickets = [{ placeId: 'sy-temprano', date: '2027-03-01', time: '09:00', qty: 1, price: 0 }, { placeId: 'sy-reserva', date: '2027-03-01', time: '15:00', qty: 1, price: 0 }];
mk('sy-largo', 40.4172, -3.7044, '09:00', '14:40', 300);
S.assign = [entry('sy-temprano', 0), entry('sy-largo', 0), entry('sy-reserva', 0)];
t(stepOf('sy-temprano').late && stepOf('sy-reserva').late, 'control: el motor marca las dos como tarde', lates());
r = repairDays({ days: [0], made: S.assign.filter(a => a.id === 'sy-largo') });
t(!stepOf('sy-reserva').late, 'el atraso real de la tarde se corrige igual', [lates(), r.removed]);
t(!r.notes.some(n => n.includes('sy-temprano') && /llegarías/.test(n)), 'no dice «no llegás» a la primera: saliendo antes del hotel llegás', r.notes);

// 11) un imprescindible causa el atraso y no hay otro día: no se sacan opcionales para nada (revisión I2)
reset('2027-03-01'); RESERVA();
mk('sy-must', 40.4170, -3.7040, '09:00', '10:00', 20); mk('sy-opc', 40.4171, -3.7041, '09:00', '10:30', 5);
S.tickets = [{ placeId: 'sy-reserva', date: '2027-03-01', time: '09:45', qty: 1, price: 0 }];
S.assign = [entry('sy-must', 0), entry('sy-opc', 0), entry('sy-reserva', 0)];
t(lates().length === 1, 'control: se llega tarde', lates());
const igual = JSON.stringify(S.assign);
r = repairDays({ days: [0], made: S.assign.filter(a => a.id !== 'sy-reserva'), must: ['sy-must'] });
t(JSON.stringify(S.assign) === igual, 'lo que se probó y no alcanzó se deshace: el itinerario queda idéntico', S.assign);
t(!r.removed.length || !lates().length, 'no queda «saqué X para llegar» junto con «no llegás»', [r.removed, lates()]);
t(!(r.notes.some(n => /para llegar a tiempo/.test(n)) && r.notes.some(n => /llegarías/.test(n))), 'los avisos no se contradicen', r.notes);

// 12) primero lo que resuelve: si una visita basta (aunque haya que sacarla) no se toca antes otra que solo recorta minutos (caso real: Annecy)
reset('2027-03-02'); RESERVA();
mk('sy-basta', 40.4170, -3.7040, '09:00', '10:00', 20, { closed: [2] }); mk('sy-poco', 40.4171, -3.7041, '09:00', '10:30', 5);   // sy-basta no abre el martes (día 2)
S.tickets = [{ placeId: 'sy-reserva', date: '2027-03-01', time: '09:45', qty: 1, price: 0 }];
S.assign = [entry('sy-basta', 0), entry('sy-poco', 0), entry('sy-reserva', 0)];
t(lates().length === 1, 'control: se llega tarde', lates());
r = repairDays({ days: [0, 1], made: S.assign.filter(a => a.id !== 'sy-reserva') });
t(!lates().length && dayOf('sy-poco') === 0 && r.moved.length + r.removed.length + r.swapped.length === 1, 'se toca solo la que resuelve', [lates(), r.moved, r.removed]);

// 13) si sacar una deja otra visita fuera de su horario, se prueba con la otra (caso real de Annecy, con los lugares del catálogo)
reset('2027-03-01');
S.trip = { city: 'annecy', days: 0, start: '2027-03-01', legs: [{ id: 'LA', city: 'annecy', start: '2027-03-01', end: '2027-03-01', hotel: null }] };
trip.syncTrip(); D.setCityData('annecy');
{
  const { getCity } = await import('../../src/data/cities.js'), c = getCity('annecy').center;
  S.trip.legs[0].hotel = { lat: c[1] + 0.02, lng: c[0] + 0.02, label: 'h' };
  const museo = D.cityAll('annecy').find(i => i.name.startsWith('Musée d\'art contemporain'));
  const ids = ['wd-Q2887157', 'wd-Q1083336', 'wd-osmn4891589832', 'wd-osmn12157595234', 'w-annecy-catedral-palais-isle-amours-paquier'];
  S.tickets = [{ placeId: museo.id, date: '2027-03-01', time: '15:00', qty: 1, price: 0 }];
  S.assign = [...ids, museo.id].map(id => entry(id, 0));
  D.verRepetidos(new Set(S.assign.map(a => a.id)));   // v58.69: el museo, el observatorio y el centro de interpretación se ven en la visita al castillo y al Palais de l'Isle: ya no se ofrecen aparte, pero un viaje que los tenía los sigue viendo (como acá)
  // v58.69: con los horarios que tenían cuando apareció el caso. OpenStreetMap trae la mañana y la tarde de los dos museos del castillo en dos reglas y el importador leía solo la tarde
  // (14:00 a 17:00, una hora de visita); con el horario entero (desde las 10:30) se llega a tiempo y lo que se prueba acá, que es el arreglo del día, no se daría.
  for (const id of [museo.id, 'wd-osmn4891589832']) Object.assign(D.BY_ID[id], { open: '14:00', close: '17:00', visit: 60 });
  t(lates().length === 1, 'control: Annecy, se llega tarde al museo', lates());
  const antes = steps().filter(x => x.lateClose).length;
  r = repairDays({ days: [0], made: S.assign.filter(a => a.id !== museo.id) });
  t(!lates().length && steps().filter(x => x.lateClose).length <= antes, 'se llega a tiempo sin dejar otra visita fuera de su horario', [lates(), r.removed.map(x => x.name)]);
}

// 14) si se acaba el tope de cálculos, no se saca nada sin haber probado otro día (revisión, ronda 2)
for (let tope = 1; tope <= 6; tope++) {
  mias = caso('2027-03-02'); const igual = JSON.stringify(S.assign);
  r = repairDays({ days: [0, 1], made: mias, maxEval: tope });
  if (r.removed.length) { t(false, 'con el tope en ' + tope + ' no se saca una visita que entraba otro día', r.removed); break; }
  if (lates().length && JSON.stringify(S.assign) !== igual) { t(false, 'con el tope en ' + tope + ' lo que quedó a medias se deshace', S.assign); break; }
  if (tope === 6) t(true, 'con topes de 1 a 6 cálculos nunca se saca una visita que entraba otro día');
}

clean();
done();
