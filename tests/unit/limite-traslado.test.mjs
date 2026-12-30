// v58.65 · El día que arma el asistente no termina después de su límite: el del traslado (día de salida de una ciudad) o la «Hora máxima»
// que eligió la persona (OK de Franco para el motor, 30/12/2026: primero el traslado, «Si, corregimos igual, tenes mi ok para el motor», y
// después también la «Hora máxima», «Si corregí»).
// El armado (lib/autoplan.js) mira que cada lugar quepa por separado en la ventana del día y que los minutos alcancen más o menos; no recorre el día
// entero. Medido en la v58.64 (117 armados): el día de salida terminaba después del límite en 7, hasta 18 min; en los 7, por la vuelta al alojamiento.
// Lo corrige el repaso final del asistente, repairDays() (lib/dayfit.js), con la misma simulación que dibuja el día: pasa una visita a otro día,
// la cambia por otra parecida o, si es opcional, la saca. Y todo o nada: si ni así se llega, no saca nada «por las dudas» (igual que con las reservas).
// Lo que no se toca nunca: una entrada, una hora fijada, lo que ya tenías. Un imprescindible se puede pasar de día (no se pierde), pero nunca se
// saca ni se cambia. El día nunca queda sin visitas, y lo que al final no hacía falta tocar vuelve a su lugar.
// Con la «Hora máxima» pasaba lo mismo (1 día de 60, 11 min) y se corrige igual; el aviso dice el motivo de cada cosa.
// Acá, con lugares sintéticos. Los armados reales se miran en tests/browser/t83.py.
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
const D = await import('../../src/data/index.js');
const st = await import('../../src/lib/state.js');
const trip = await import('../../src/lib/trip.js');
const tr = await import('../../src/lib/transfers.js');
const { evalAll, evalUpTo, repairDays } = await import('../../src/lib/dayfit.js');
const { S, freshState } = st;

const HOTEL = { lat: 40.4168, lng: -3.7038, label: 'Hotel de prueba' };
const made = [];
const mk = (id, lat, lng, visit, extra = {}) => {
  const it = { id, cat: 'monumento', name: id, wiki: null, lat, lng, open: '09:00', close: '20:00', closed: [], visit, ticket: false, price: 0, desc: '', tip: '', city: 'madrid', ...extra };
  D.ITEMS.push(it); D.cityItems(it.city).push(it); D.BY_ID[id] = it; made.push(id); return id;
};
const clean = () => {
  for (const id of made.splice(0)) { const it = D.BY_ID[id]; if (!it) continue; const l = D.cityItems(it.city), k = l.findIndex(x => x.id === id); if (k >= 0) l.splice(k, 1); delete D.BY_ID[id]; }
};
// Madrid (con hotel) y después Roma, cada ciudad en sus días. `dias`: cuántos días tiene Madrid. El último es el de salida.
// Tren a las 14:00 → el día de salida se arma hasta las 13:00 (1 h antes).
const SALE = '14:00', LIMITE = 13 * 60;
const reset = (dias = 2, { traslado = true } = {}) => {
  clean();
  store.clear(); for (const k of Object.keys(S)) delete S[k];
  const fin = dias === 1 ? '2027-03-01' : '2027-03-02';
  Object.assign(S, { ...freshState(), onboarded: true, trip: { city: 'madrid', days: 0, start: '2027-03-01', legs: [
    { id: 'LM', city: 'madrid', start: '2027-03-01', end: fin, hotel: HOTEL },
    { id: 'LR', city: 'roma', start: '2027-03-03', end: '2027-03-04', hotel: null }] } });
  trip.syncTrip();
  D.setCityData('madrid');
  S.prefs = { fitness: 5, priority: 'equilibrado', pace: 'normal', interests: { monumento: 4, museo: 3, paseo: 3, parque: 3 } };
  if (traslado) tr.setTransfer('LM>LR', { type: 'tren', depT: SALE, arrT: '19:00', arrDate: fin });
  return dias - 1;   // el día de salida
};
const entry = (id, day, extra = {}) => ({ uid: 'u-' + id + day, id, day, auto: true, ...extra });
const simDe = d => evalUpTo(d).sim;
const over = d => simDe(d).overTransfer || 0;
const overMax = d => simDe(d).overLimit || 0;   // minutos después de la «Hora máxima» elegida
const fin = d => simDe(d).end;
const dayOf = id => { const a = S.assign.find(x => x.id === id); return a ? a.day : null; };
const hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m) % 60).padStart(2, '0');
const hechos = r => r.moved.length + r.swapped.length + r.removed.length;
// tres visitas de 50 min a unos 400 m del hotel: saliendo 09:30, la última termina a las 13:00 y la vuelta al hotel lleva el día a las 13:06
const TRES = () => { mk('lt-a', 40.4200, -3.7038, 50); mk('lt-b', 40.4168, -3.7085, 50); mk('lt-c', 40.4136, -3.7038, 50); return ['lt-a', 'lt-b', 'lt-c']; };

// 0) el caso sirve: la ventana es la del tren y, sin reparar, el día de salida termina después del límite
let d = reset(2);
let ids = TRES();
S.assign = ids.map(id => entry(id, d));
t(simDe(d).endMax === LIMITE, 'control: saliendo en tren a las 14:00, el día de salida tiene como límite las 13:00', simDe(d).endMax);
t(over(d) > 0 && over(d) <= 20, `control: sin reparar, el día de salida termina ${hhmm(fin(d))} (${Math.round(over(d))} min después de las 13:00)`, [fin(d), over(d)]);
t(simDe(d).steps.every(s => s.end <= LIMITE), 'control: ninguna visita termina después del límite (lo que se pasa es la vuelta al hotel), como en los casos medidos', simDe(d).steps.map(s => hhmm(s.end)));

// 1) con otro día de la misma ciudad con lugar: una visita se pasa a ese día (no se pierde) y el día de salida entra
let r = repairDays({ days: [0, 1], made: S.assign.slice() });
t(over(d) === 0, `después del repaso, el día de salida termina a las ${hhmm(fin(d))}: no pasa de las 13:00`, [fin(d), over(d)]);
t(r.moved.length === 1 && !r.removed.length && !r.swapped.length && r.moved[0].from === d && r.moved[0].to === 0, 'se pasó una sola visita al otro día de Madrid; no se sacó ni se cambió nada', [r.moved, r.removed, r.swapped]);
t(ids.every(id => dayOf(id) != null) && ids.filter(id => dayOf(id) === d).length === 2, 'las tres visitas siguen en el viaje: dos en el día de salida y una en el otro', ids.map(dayOf));
t(r.notes.length === 1 && /^Pasé «lt-[abc]» del Día 2 al Día 1 para que el Día 2 termine antes de tu traslado\.$/.test(r.notes[0]), 'el aviso dice qué se pasó y por qué: para que el día termine antes del traslado', r.notes);
t(!r.notes.some(n => /no entraba en su horario/.test(n)), 'y no lo cuenta como algo que «no entraba en su horario» (no es eso)', r.notes);
t(r.left.length === 0, 'no queda nada pendiente', r.left);

// 2) sin otro día y con un lugar parecido más corto: se cambia por ese (el día no pierde una visita)
d = reset(1); ids = TRES();
mk('lt-corto', 40.4175, -3.7045, 20);
S.assign = ids.map(id => entry(id, d));
t(over(d) > 0, 'control (un solo día en Madrid): el día de salida se pasa', over(d));
r = repairDays({ days: [0], made: S.assign.slice(), spare: { monumento: [{ id: 'lt-corto' }] } });
t(over(d) === 0 && r.swapped.length === 1 && r.swapped[0].in === 'lt-corto' && !r.removed.length && !r.moved.length, 'se cambió una visita por otra parecida más corta y el día entra', [over(d), r.swapped, r.removed]);
t(S.assign.filter(a => a.day === d).length === 3 && dayOf('lt-corto') === d, 'el día sigue teniendo tres visitas', S.assign.map(a => a.id));
t(r.notes.length === 1 && /^Cambié «lt-[abc]» por «lt-corto» el Día 1 para que termine antes de tu traslado\.$/.test(r.notes[0]), 'el aviso dice qué se cambió y por qué', r.notes);

// 3) sin otro día ni lugar parecido: se saca una sola visita opcional, la menos importante de las que alcanzan
d = reset(1); ids = TRES();
S.assign = ids.map(id => entry(id, d));
r = repairDays({ days: [0], made: S.assign.slice() });
t(over(d) === 0 && r.removed.length === 1 && !r.moved.length && !r.swapped.length, 'se sacó una sola visita y el día entra', [over(d), r.removed]);
t(r.removed[0]?.id === 'lt-c' && dayOf('lt-a') === d && dayOf('lt-b') === d, 'la que se saca es la menos importante (la última de la lista de la ciudad); las otras dos quedan', r.removed);
t(r.notes.length === 1 && r.notes[0] === 'Saqué «lt-c» del Día 1 para que termine antes de tu traslado: no había otro día ni otro lugar parecido.', 'el aviso dice qué se sacó y por qué', r.notes);

// 4) un imprescindible no se saca ni se cambia: se saca lo opcional
d = reset(1); ids = TRES();
S.assign = ids.map(id => entry(id, d));
r = repairDays({ days: [0], made: S.assign.slice(), must: ['lt-c'], spare: { monumento: [] } });
t(over(d) === 0 && dayOf('lt-c') === d && r.removed.length === 1 && r.removed[0]?.id !== 'lt-c', 'con «lt-c» imprescindible, se saca otra y el imprescindible queda', [over(d), r.removed]);

// 5) todo o nada: si los imprescindibles solos ya pasan del límite, no se saca lo opcional para ganar unos minutos
d = reset(1);
mk('lt-m1', 40.4200, -3.7038, 110); mk('lt-m2', 40.4136, -3.7038, 110); mk('lt-opc', 40.4168, -3.7085, 30);
S.assign = ['lt-m1', 'lt-m2', 'lt-opc'].map(id => entry(id, d));
let antes = JSON.stringify(S.assign), o0 = over(d);
S.assign = S.assign.filter(a => a.id !== 'lt-opc'); const sinOpc = over(d); S.assign = JSON.parse(antes).map(a => ({ ...a }));
t(sinOpc > 0 && sinOpc < o0, `control: sin la opcional el día se pasa menos (${Math.round(sinOpc)} min en vez de ${Math.round(o0)}), pero igual se pasa`, [o0, sinOpc]);
r = repairDays({ days: [0], made: S.assign.slice(), must: ['lt-m1', 'lt-m2'] });
t(JSON.stringify(S.assign) === antes && hechos(r) === 0, 'no se toca nada: sacar la opcional no alcanzaba para terminar a tiempo', [S.assign.map(a => a.id), r.removed]);
t(!r.notes.some(n => /traslado/.test(n)), 'y no se dice que se hizo algo', r.notes);
t(over(d) === o0, 'el día queda como estaba (la pantalla lo sigue avisando)', over(d));

// 6) lo que tiene entrada u horario fijado no se toca, y si eso solo ya pasa del límite no se saca nada
d = reset(1);
mk('lt-reserva', 40.4200, -3.7038, 60); mk('lt-opc', 40.4168, -3.7085, 30);
S.tickets = [{ placeId: 'lt-reserva', date: '2027-03-01', time: '12:30', qty: 1, price: 0 }];
S.assign = [entry('lt-opc', d), entry('lt-reserva', d)];
antes = JSON.stringify(S.assign);
t(over(d) > 0, 'control: la entrada de las 12:30 (60 min) termina después de las 13:00', over(d));
r = repairDays({ days: [0], made: S.assign.slice() });
t(JSON.stringify(S.assign) === antes && hechos(r) === 0, 'con una entrada que ya pasa del límite no se saca nada: ni la entrada ni lo opcional', [S.assign.map(a => a.id), r.removed]);
// una visita con hora fijada por la persona: se saca la opcional, nunca la fijada
d = reset(1); ids = TRES();
S.assign = [entry('lt-a', d, { time: '09:45' }), entry('lt-b', d), entry('lt-c', d)];
r = repairDays({ days: [0], made: S.assign.slice() });
t(over(d) === 0 && dayOf('lt-a') === d && S.assign.find(a => a.id === 'lt-a').time === '09:45' && r.removed.length === 1 && r.removed[0]?.id !== 'lt-a', 'una visita con hora fijada queda en su día y a su hora; se saca otra', [over(d), r.removed]);

// 7) lo que la persona ya tenía (no lo agregó el asistente) no se toca, aunque el día se pase
d = reset(2); ids = TRES();
S.assign = ids.map(id => entry(id, d));
antes = JSON.stringify(S.assign);
r = repairDays({ days: [0, 1], made: [] });
t(JSON.stringify(S.assign) === antes && hechos(r) === 0 && over(d) > 0, 'sin nada agregado por el asistente, el repaso no mueve ni saca nada', [r.moved, r.removed]);
// de dos visitas agregadas y una tuya, solo se toca una agregada
d = reset(1); ids = TRES();
S.assign = ids.map(id => entry(id, d));
r = repairDays({ days: [0], made: S.assign.filter(a => a.id !== 'lt-c') });
t(over(d) === 0 && dayOf('lt-c') === d && r.removed.length === 1 && r.removed[0]?.id !== 'lt-c', 'lo tuyo queda; se saca algo de lo que agregó el asistente', [over(d), r.removed]);

// 8) un día que entra no se toca; y sin traslado cargado tampoco hay nada que hacer
d = reset(2);
mk('lt-a', 40.4200, -3.7038, 60); mk('lt-b', 40.4168, -3.7085, 60);
S.assign = [entry('lt-a', d), entry('lt-b', d)];
antes = JSON.stringify(S.assign);
t(over(d) === 0 && fin(d) <= LIMITE, `control: con dos visitas el día de salida termina ${hhmm(fin(d))}, antes de las 13:00`, fin(d));
r = repairDays({ days: [0, 1], made: S.assign.slice() });
t(JSON.stringify(S.assign) === antes && hechos(r) === 0 && !r.notes.length, 'un día de salida que entra queda igual, sin avisos', [r.moved, r.removed, r.notes]);
d = reset(2, { traslado: false }); ids = TRES();
S.assign = ids.map(id => entry(id, d));
antes = JSON.stringify(S.assign);
r = repairDays({ days: [0, 1], made: S.assign.slice() });
t(simDe(d).endMax == null && JSON.stringify(S.assign) === antes && hechos(r) === 0, 'sin traslado cargado no hay límite y el repaso no toca el día', [simDe(d).endMax, r.moved, r.removed]);

// 9) se saca lo justo: con cuatro visitas hacen falta dos, no más
d = reset(1); ids = TRES(); mk('lt-d', 40.4168, -3.6991, 50);
S.assign = [...ids, 'lt-d'].map(id => entry(id, d));
const o4 = over(d);
r = repairDays({ days: [0], made: S.assign.slice() });
t(o4 > 50 && over(d) === 0 && r.removed.length === 2, `con cuatro visitas (se pasaba ${Math.round(o4)} min) se sacan dos y el día entra`, [o4, over(d), r.removed.map(x => x.id)]);
// con cualquiera de las sacadas de vuelta, el día se pasaría: no se sacó de más (se mira cada una, no solo la última)
const conDeVuelta = id => { S.assign.push(entry(id, d)); const con = over(d); S.assign.pop(); return con; };
t(r.removed.length > 0 && r.removed.every(x => !S.assign.some(a => a.id === x.id) && conDeVuelta(x.id) > 0), 'si volviera cualquiera de las que se sacaron, el día se pasaría: no se sacó de más', r.removed.map(x => [x.id, Math.round(conDeVuelta(x.id))]));

// 10) el día al que se pasa algo no puede quedar peor: si el otro día ya está lleno, no recibe nada (se saca)
d = reset(2); ids = TRES();
for (let i = 0; i < 6; i++) mk('lt-lleno' + i, 40.4168 + 0.002 * i, -3.7000, 90);
S.assign = [...ids.map(id => entry(id, d)), ...[0, 1, 2, 3, 4, 5].map(i => entry('lt-lleno' + i, 0))];
r = repairDays({ days: [0, 1], made: S.assign.filter(a => a.day === d) });
t(over(d) === 0 && !r.moved.length && r.removed.length === 1 && S.assign.filter(a => a.day === 0).length === 6, 'con el otro día lleno no se le suma nada: se saca la visita', [over(d), r.moved, r.removed]);

// 11) día que comparten dos ciudades (Madrid a la mañana, Roma a la tarde): se arregla Madrid y no se toca Roma
clean();
store.clear(); for (const k of Object.keys(S)) delete S[k];
Object.assign(S, { ...freshState(), onboarded: true, trip: { city: 'madrid', days: 0, start: '2027-03-01', legs: [
  { id: 'LM', city: 'madrid', start: '2027-03-01', end: '2027-03-02', hotel: HOTEL },
  { id: 'LR', city: 'roma', start: '2027-03-02', end: '2027-03-03', hotel: null }] } });
trip.syncTrip(); D.setCityData('madrid');
S.prefs = { fitness: 5, priority: 'equilibrado', pace: 'normal', interests: { monumento: 4, museo: 3, paseo: 3, parque: 3 } };
tr.setTransfer('LM>LR', { type: 'tren', depT: SALE, arrT: '17:00', arrDate: '2027-03-02' });
ids = TRES();
mk('lt-r1', 41.9000, 12.4800, 45, { city: 'roma' }); mk('lt-r2', 41.9010, 12.4810, 45, { city: 'roma' });
{
  const J = trip.journeys(), kM = J.filter(j => j.city === 'madrid').pop().k, kR = J.find(j => j.city === 'roma').k;
  t(J[kM].date === J[kR].date && simDe(kM).endMax === LIMITE, 'control: Madrid y Roma comparten el día y Madrid tiene su límite a las 13:00', [J[kM].date, J[kR].date, simDe(kM).endMax]);
  S.assign = [...ids.map(id => entry(id, kM)), entry('lt-r1', kR), entry('lt-r2', kR)];
  t(over(kM) > 0, 'control: la mañana de Madrid se pasa del límite', over(kM));
  r = repairDays({ days: J.map(j => j.k), made: S.assign.slice() });
  t(over(kM) === 0 && hechos(r) === 1, 'se toca una sola visita de Madrid y la mañana entra', [over(kM), r.moved, r.removed]);
  t(dayOf('lt-r1') === kR && dayOf('lt-r2') === kR, 'las visitas de Roma quedan como estaban', [dayOf('lt-r1'), dayOf('lt-r2')]);
  t([...r.moved, ...r.removed.map(x => ({ id: x.id }))].every(x => x.id.startsWith('lt-') && !x.id.startsWith('lt-r')), 'lo que se movió o sacó es de Madrid', [r.moved, r.removed]);
}

// 12) el repaso de siempre sigue igual: lo que no entra en su horario se avisa con su texto de siempre
d = reset(2);
mk('lt-cierra', 40.4200, -3.7038, 60, { open: '09:00', close: '09:40' }); mk('lt-b', 40.4168, -3.7085, 30);
S.assign = [entry('lt-cierra', d), entry('lt-b', d)];
r = repairDays({ days: [1], made: S.assign.slice() });
t(r.notes.some(n => /no entraba en su horario/.test(n)) && !r.notes.some(n => /traslado/.test(n)), 'una visita que no entra en su horario se sigue arreglando y avisando como antes', r.notes);

// ---------- la «Hora máxima» que eligió la persona («Hasta las…», S.limits): lo mismo, con su propio aviso ----------
// 13) Madrid sola, dos días; el Día 2 tiene «Hora máxima» 13:00 y el Día 1 no: una visita pasa al Día 1
d = reset(2, { traslado: false }); ids = TRES();
S.limits = { 'LM:1': LIMITE };
S.assign = ids.map(id => entry(id, d));
t(simDe(d).limitMax === LIMITE && simDe(d).endMax == null, 'control: el día tiene «Hora máxima» 13:00 y ningún traslado', [simDe(d).limitMax, simDe(d).endMax]);
t(overMax(d) > 0 && overMax(d) <= 20 && simDe(d).steps.every(x => x.end <= LIMITE), `control: sin reparar, el día termina ${hhmm(fin(d))}, después de la hora elegida, por la vuelta al hotel`, [fin(d), overMax(d)]);
r = repairDays({ days: [0, 1], made: S.assign.slice() });
t(overMax(d) === 0 && r.moved.length === 1 && !r.removed.length && !r.swapped.length, `después del repaso el día termina ${hhmm(fin(d))}: una visita pasó al otro día y no se perdió nada`, [overMax(d), r.moved, r.removed]);
t(r.notes.length === 1 && /^Pasé «lt-[abc]» del Día 2 al Día 1 para que el Día 2 termine a la hora que elegiste\.$/.test(r.notes[0]), 'el aviso dice el motivo: para terminar a la hora que elegiste (no habla de un traslado)', r.notes);

// 14) «Hora máxima» en todos los días: no hay a dónde pasarla; se cambia por otra parecida o, si no hay, se saca una
d = reset(1, { traslado: false }); ids = TRES(); mk('lt-corto', 40.4175, -3.7045, 20);
S.limits = { 'LM:0': LIMITE };
S.assign = ids.map(id => entry(id, d));
r = repairDays({ days: [0], made: S.assign.slice(), spare: { monumento: [{ id: 'lt-corto' }] } });
t(overMax(d) === 0 && r.swapped.length === 1 && !r.removed.length && /^Cambié «lt-[abc]» por «lt-corto» el Día 1 para que termine a la hora que elegiste\.$/.test(r.notes[0] || ''), 'con un lugar parecido más corto, se cambia y se dice por qué', [overMax(d), r.swapped, r.notes]);
d = reset(1, { traslado: false }); ids = TRES();
S.limits = { 'LM:0': LIMITE };
S.assign = ids.map(id => entry(id, d));
r = repairDays({ days: [0], made: S.assign.slice() });
t(overMax(d) === 0 && r.removed.length === 1 && r.removed[0]?.id === 'lt-c' && r.notes[0] === 'Saqué «lt-c» del Día 1 para que termine a la hora que elegiste: no había otro día ni otro lugar parecido.', 'sin otro día ni lugar parecido, se saca la menos importante y se dice por qué', [overMax(d), r.removed, r.notes]);

// 15) todo o nada también acá: una entrada que termina después de la hora elegida no se toca, y lo opcional tampoco
d = reset(1, { traslado: false });
mk('lt-reserva', 40.4200, -3.7038, 60); mk('lt-opc', 40.4168, -3.7085, 30);
S.limits = { 'LM:0': LIMITE };
S.tickets = [{ placeId: 'lt-reserva', date: '2027-03-01', time: '12:30', qty: 1, price: 0 }];
S.assign = [entry('lt-opc', d), entry('lt-reserva', d)];
antes = JSON.stringify(S.assign);
t(overMax(d) > 0, 'control: la entrada de las 12:30 termina después de la «Hora máxima»', overMax(d));
r = repairDays({ days: [0], made: S.assign.slice() });
t(JSON.stringify(S.assign) === antes && hechos(r) === 0 && !r.notes.some(n => /hora que elegiste/.test(n)), 'no se saca nada para ganar unos minutos, y no se dice que se hizo algo', [r.removed, r.notes]);

// 16) con los dos límites manda el más temprano, y el aviso nombra ese
d = reset(1); ids = TRES();   // traslado: límite 13:00
S.limits = { 'LM:0': 12 * 60 };   // y «Hora máxima» 12:00, más temprana
S.assign = ids.map(id => entry(id, d));
t(over(d) > 0 && overMax(d) > over(d), 'control: el día pasa de los dos límites, y más de la hora elegida (12:00) que de la del traslado (13:00)', [over(d), overMax(d)]);
r = repairDays({ days: [0], made: S.assign.slice() });
t(over(d) === 0 && overMax(d) === 0 && fin(d) <= 12 * 60, `el día queda dentro de los dos: termina ${hhmm(fin(d))}`, [fin(d), r.removed]);
t(r.notes.length >= 1 && r.notes.every(n => /para que termine a la hora que elegiste/.test(n)), 'y el aviso nombra el límite que mandaba: la hora elegida', r.notes);
d = reset(1); ids = TRES();   // al revés: traslado 13:00 y «Hora máxima» 15:00 → manda el traslado
S.limits = { 'LM:0': 15 * 60 };
S.assign = ids.map(id => entry(id, d));
r = repairDays({ days: [0], made: S.assign.slice() });
t(over(d) === 0 && overMax(d) === 0 && r.notes.length === 1 && /antes de tu traslado/.test(r.notes[0]), 'con la «Hora máxima» más tarde que el traslado, manda el traslado y el aviso lo dice', [over(d), r.notes]);

// 17) un día con «Hora máxima» que entra no se toca
d = reset(2, { traslado: false });
mk('lt-a', 40.4200, -3.7038, 60); mk('lt-b', 40.4168, -3.7085, 60);
S.limits = { 'LM:1': LIMITE };
S.assign = [entry('lt-a', d), entry('lt-b', d)];
antes = JSON.stringify(S.assign);
r = repairDays({ days: [0, 1], made: S.assign.slice() });
t(overMax(d) === 0 && JSON.stringify(S.assign) === antes && hechos(r) === 0 && !r.notes.length, 'un día que termina antes de la hora elegida queda igual, sin avisos', [r.moved, r.removed, r.notes]);

// ---------- lo que marcó la revisión independiente de la v58.65 ----------
// 18) el día nunca queda sin visitas: si la única visita del día ya se pasa, no se saca ni se pasa a otro día (queda el aviso en pantalla)
d = reset(2); mk('lt-u', 40.4200, -3.7038, 200);
S.assign = [entry('lt-u', d)];
antes = JSON.stringify(S.assign);
t(over(d) > 0 && over(d) <= 30, `control: con una sola visita de 200 min el día de salida termina ${hhmm(fin(d))}, después de las 13:00`, over(d));
r = repairDays({ days: [0, 1], made: S.assign.slice() });
t(JSON.stringify(S.assign) === antes && hechos(r) === 0 && !r.notes.length, 'con otro día libre: la única visita del día de salida no se pasa (el día quedaría vacío); no se toca nada', [r.moved, r.removed, r.notes]);
d = reset(1); mk('lt-u', 40.4200, -3.7038, 200);
S.assign = [entry('lt-u', d)];
antes = JSON.stringify(S.assign);
r = repairDays({ days: [0], made: S.assign.slice() });
t(JSON.stringify(S.assign) === antes && hechos(r) === 0 && !r.notes.length && over(d) > 0, 'sin otro día: la única visita tampoco se saca; el día queda como estaba, con su aviso', [r.removed, r.notes]);
d = reset(1); mk('lt-u', 40.4200, -3.7038, 200); mk('lt-corto', 40.4175, -3.7045, 20);
S.assign = [entry('lt-u', d)];
r = repairDays({ days: [0], made: S.assign.slice(), spare: { monumento: [{ id: 'lt-corto' }] } });
t(over(d) === 0 && r.swapped.length === 1 && !r.removed.length && S.assign.filter(a => a.day === d).map(a => a.id).join() === 'lt-corto', 'si hay un lugar parecido más corto, la única visita se cambia por ese: el día entra y no queda vacío', [over(d), r.swapped, S.assign.map(a => a.id)]);
// y con dos visitas que tendrían que salir las dos, tampoco: todo o nada, el día queda como estaba
d = reset(1); mk('lt-u', 40.4200, -3.7038, 200); mk('lt-v', 40.4168, -3.7085, 200);
S.assign = [entry('lt-u', d), entry('lt-v', d)];
antes = JSON.stringify(S.assign);
r = repairDays({ days: [0], made: S.assign.slice() });
t(JSON.stringify(S.assign) === antes && hechos(r) === 0, 'si para entrar habría que sacar las dos visitas del día, no se saca ninguna', [S.assign.map(a => a.id), r.removed]);

// 19) lo que al final no hacía falta vuelve a su lugar. Un imprescindible de 120 min, dos visitas de 50 y una de 30 (la menos importante): ninguna
// alcanza sola, así que se empieza por la menos importante; pero sacando las dos de 50 el día ya entra, y la de 30 se queda.
const CUATRO = () => { mk('lt-m', 40.4200, -3.7038, 120); mk('lt-p', 40.4168, -3.7085, 50); mk('lt-q', 40.4136, -3.7038, 50); mk('lt-z', 40.4168, -3.6991, 30); return ['lt-m', 'lt-p', 'lt-q', 'lt-z']; };
d = reset(1); ids = CUATRO();
S.assign = ids.map(id => entry(id, d));
{
  const sin = (...fuera) => { const todo = S.assign; S.assign = todo.filter(a => !fuera.includes(a.id)); const o = over(d); S.assign = todo; return o; };
  t(over(d) > 100 && ['lt-p', 'lt-q', 'lt-z'].every(id => sin(id) > 0) && sin('lt-p', 'lt-q') === 0 && sin('lt-p', 'lt-z') > 0 && sin('lt-q', 'lt-z') > 0,
    `control: el día se pasa ${Math.round(over(d))} min; ninguna opcional alcanza sola y el único par que alcanza es el de las dos de 50`, [over(d), sin('lt-p'), sin('lt-q'), sin('lt-z'), sin('lt-p', 'lt-q'), sin('lt-p', 'lt-z'), sin('lt-q', 'lt-z')]);
}
r = repairDays({ days: [0], made: S.assign.slice(), must: ['lt-m'] });
t(over(d) === 0 && r.removed.map(x => x.id).sort().join() === 'lt-p,lt-q' && dayOf('lt-z') === d && dayOf('lt-m') === d, 'se sacan las dos de 50 y la de 30 se queda: no se saca de más', [over(d), r.removed.map(x => x.id), S.assign.map(a => a.id)]);
t(r.notes.length === 2 && r.notes.every(n => /^Saqué «lt-[pq]» del Día 1 para que termine antes de tu traslado/.test(n)), 'y los avisos nombran solo lo que de verdad salió', r.notes);
// lo mismo cuando hay otro día con lugar y la de 120 min es tuya (no la agregó el asistente: no se toca): se pasan las dos de 50 y la de 30,
// que se había pasado primero, vuelve al día de salida
d = reset(2); ids = CUATRO();
S.assign = ids.map(id => entry(id, d));
antes = JSON.stringify(S.assign.find(a => a.id === 'lt-z'));
// (el otro día tiene su «no antes de las 10:00»: lo que se pasa lo toma, y lo que vuelve tiene que quedar sin él, como estaba)
r = repairDays({ days: [0, 1], made: S.assign.filter(a => a.id !== 'lt-m'), afterOf: k => (k === 0 ? '10:00' : null) });
t(over(d) === 0 && !r.removed.length && r.moved.map(x => x.id).sort().join() === 'lt-p,lt-q' && dayOf('lt-z') === d && dayOf('lt-m') === d, 'con otro día con lugar: se pasan las dos de 50 y la de 30 queda en su día', [over(d), r.moved.map(x => x.id), r.removed, S.assign.map(a => a.id + ':' + a.day)]);
t(S.assign.filter(a => a.day === 0).every(a => a.after === '10:00'), 'control: las que se pasaron tomaron el «no antes de las 10:00» del otro día', S.assign.map(a => [a.id, a.day, a.after]));
t(JSON.stringify(S.assign.find(a => a.id === 'lt-z')) === antes && r.notes.length === 2 && !r.notes.some(n => /lt-z/.test(n)), 'la que volvió queda exactamente como estaba y no se la nombra', [S.assign.find(a => a.id === 'lt-z'), r.notes]);

// y si la de 120 min es un imprescindible que se puede pasar a otro día, se pasa ese solo: un cambio en vez de dos, y no se pierde nada
d = reset(2); ids = CUATRO();
S.assign = ids.map(id => entry(id, d));
r = repairDays({ days: [0, 1], made: S.assign.slice(), must: ['lt-m'] });
t(over(d) === 0 && !r.removed.length && r.moved.length === 1 && r.moved[0]?.id === 'lt-m' && dayOf('lt-m') === 0 && S.assign.length === 4, 'un imprescindible que solo alcanza y tiene lugar en otro día: se pasa ese (un cambio en vez de dos)', [over(d), r.moved.map(x => x.id), r.removed]);

// de dos que podrían volver pero no las dos juntas, vuelve la más importante. Con dos visitas de 30 («lt-z», y «lt-y», la menos importante de todas):
// salen las cuatro opcionales y, con las dos de 50 afuera, entra una sola de 30
d = reset(1); ids = CUATRO(); mk('lt-y', 40.4175, -3.6995, 30);
S.assign = [...ids, 'lt-y'].map(id => entry(id, d));
{
  const sin = (...fuera) => { const todo = S.assign; S.assign = todo.filter(a => !fuera.includes(a.id)); const o = over(d); S.assign = todo; return o; };
  t(sin('lt-p', 'lt-q', 'lt-y') === 0 && sin('lt-p', 'lt-q', 'lt-z') === 0 && sin('lt-p', 'lt-q') > 0, 'control: sin las dos de 50, entra cualquiera de las de 30 pero no las dos', [sin('lt-p', 'lt-q', 'lt-y'), sin('lt-p', 'lt-q', 'lt-z'), sin('lt-p', 'lt-q')]);
}
r = repairDays({ days: [0], made: S.assign.slice(), must: ['lt-m'] });
t(over(d) === 0 && dayOf('lt-z') === d && dayOf('lt-y') === null && r.removed.map(x => x.id).sort().join() === 'lt-p,lt-q,lt-y', 'vuelve «lt-z» (más importante) y «lt-y» queda afuera', [over(d), r.removed.map(x => x.id), S.assign.map(a => a.id)]);

// 20) primero lo que con un solo cambio alcanza: tres de 50 y una de 30 (la menos importante). Sacar la de 30 no alcanza; sacar una de 50, sí
d = reset(1); ids = TRES(); mk('lt-z', 40.4168, -3.6991, 30);
S.assign = [...ids, 'lt-z'].map(id => entry(id, d));
r = repairDays({ days: [0], made: S.assign.slice() });
t(over(d) === 0 && r.removed.length === 1 && r.removed[0]?.id === 'lt-c' && dayOf('lt-z') === d, 'se saca una sola: la menos importante de las que solas alcanzan; la de 30, que no alcanzaba, se queda', [over(d), r.removed.map(x => x.id)]);

// 21) un cambio vale solo si con él el día entra: un lugar parecido apenas más corto (48 min en vez de 50) no sirve, y no se usa
d = reset(1); ids = TRES(); mk('lt-largo', 40.4136, -3.7038, 48);
S.assign = ids.map(id => entry(id, d));
{
  const e = S.assign.find(a => a.id === 'lt-c'); e.id = 'lt-largo'; const con = over(d); e.id = 'lt-c';
  t(con > 0 && con < over(d), `control: cambiando «lt-c» por la de 48 min el día se pasa menos (${Math.round(con)} min), pero se sigue pasando`, [over(d), con]);
}
r = repairDays({ days: [0], made: S.assign.filter(a => a.id === 'lt-c'), spare: { monumento: [{ id: 'lt-largo' }] } });   // solo «lt-c» es del asistente
t(over(d) === 0 && !r.swapped.length && r.removed.length === 1 && r.removed[0]?.id === 'lt-c' && !S.assign.some(a => a.id === 'lt-largo'), 'no se cambia por un lugar con el que el día se seguiría pasando: se saca', [over(d), r.swapped, r.removed]);

// 22) los imprescindibles: nunca se sacan ni se cambian. Se pueden pasar de día (no se pierde nada), y siempre después de probar con lo opcional
d = reset(2); ids = TRES();
S.assign = ids.map(id => entry(id, d));
r = repairDays({ days: [0, 1], made: S.assign.slice(), must: ['lt-c'] });   // «lt-c» es la última de la lista de la ciudad: sin ser imprescindible, sería la primera en moverse
t(over(d) === 0 && r.moved.length === 1 && r.moved[0]?.id !== 'lt-c' && dayOf('lt-c') === d && !r.removed.length, 'con otro día con lugar se pasa una opcional; el imprescindible queda en su día', [over(d), r.moved, r.removed]);
// si lo opcional no se puede pasar (el otro día ya tiene su máximo de monumentos) pero el imprescindible sí (no mira los máximos), se pasa el
// imprescindible antes que sacar una opcional: así no se pierde ninguna visita. Es lo mismo que hace el repaso con lo que no entra en su horario.
d = reset(2); ids = TRES(); mk('lt-x', 40.4175, -3.7045, 60);
S.assign = [entry('lt-x', 0), ...ids.map(id => entry(id, d))];
r = repairDays({ days: [0, 1], made: S.assign.slice(), must: ['lt-a'], capOf: { 0: { monumento: 1 }, 1: { monumento: 3 } }, slack: false });
t(over(d) === 0 && !r.removed.length && !r.swapped.length && r.moved.length === 1 && r.moved[0]?.id === 'lt-a' && dayOf('lt-a') === 0 && S.assign.length === 4,
  'con el otro día en su máximo, se pasa de día el imprescindible (sigue en el viaje) y no se saca nada', [over(d), r.moved, r.removed, S.assign.map(a => a.id + ':' + a.day)]);
t(r.notes.length === 1 && r.notes[0] === 'Pasé «lt-a» del Día 2 al Día 1 para que el Día 2 termine antes de tu traslado.', 'y se dice', r.notes);

// 23) si se acaba el tope de cálculos no se saca nada «por las dudas»: o se llegó a arreglar pasando una visita, o el viaje queda como estaba
{
  const malos = [], sacados = [];
  for (let n = 1; n <= 60; n++) {
    d = reset(2); ids = TRES();
    S.assign = ids.map(id => entry(id, d));
    const a0 = JSON.stringify(S.assign);
    const rr = repairDays({ days: [0, 1], made: S.assign.slice(), maxEval: n });
    if (rr.removed.length) sacados.push(n);
    if (!(over(d) === 0 && rr.moved.length === 1) && !(JSON.stringify(S.assign) === a0 && hechos(rr) === 0)) malos.push([n, over(d), hechos(rr)]);
  }
  t(!sacados.length, 'con cualquier tope de cálculos (de 1 a 60), habiendo otro día con lugar nunca se saca una visita', sacados);
  t(!malos.length, 'y el resultado es siempre uno de dos: una visita pasada y el día dentro del límite, o nada tocado', malos);
}

// 24) (segunda ronda de revisión) el repaso no deja el mismo lugar dos veces en un día. «lt-x» cierra 09:40 y el repaso de horarios lo cambia por
// «lt-s» (10 min); después, para entrar en el límite, este paso saca «lt-s» y otra visita, y no puede volver a traer «lt-s» cambiándolo por otra
// (si lo hiciera, al devolver lo que no hacía falta quedaría dos veces, y los avisos dirían «Saqué «lt-s»» con «lt-s» en el día)
d = reset(1);
mk('lt-M', 40.4200, -3.7038, 100); mk('lt-q', 40.4136, -3.7038, 60); mk('lt-p', 40.4168, -3.7085, 70); mk('lt-x', 40.4168, -3.7000, 30, { close: '09:40' }); mk('lt-s', 40.4170, -3.7000, 10);
S.assign = ['lt-M', 'lt-q', 'lt-p', 'lt-x'].map(id => entry(id, d));
r = repairDays({ days: [0], made: S.assign.slice(), must: ['lt-M'], spare: { monumento: [{ id: 'lt-s' }] } });
{
  const enDia = S.assign.filter(a => a.day === d).map(a => a.id);
  t(new Set(enDia).size === enDia.length, 'ningún lugar queda dos veces en el día', enDia);
  t(over(d) === 0 && enDia.includes('lt-M'), `el día entra (termina ${hhmm(fin(d))}) y el imprescindible sigue`, [over(d), enDia]);
  const sacados = r.notes.filter(n => /^Saqué/.test(n)).flatMap(n => n.match(/«[^»]+»/g) || []).map(x => x.slice(1, -1));
  t(!sacados.some(id => enDia.includes(id)), 'ningún aviso dice «Saqué» de un lugar que sigue en el día', [r.notes, enDia]);
}

clean();
done();
