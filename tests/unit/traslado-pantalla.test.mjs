// v58.63 · Traslado a pantalla completa (pedido de Franco del 29/12/2026): lo que la pantalla dice y no depende de cómo se dibuja.
//   · la duración del viaje, con la hora local de cada ciudad (París 10:00 → Londres 11:30 son 2 h 30, no 1 h 30)
//   · el texto de «Omitir traslado», que depende de si las dos ciudades comparten el día
//   · «Traslado 1 de 2», cuando el viaje tiene más de un traslado
import { store, t, done } from './fakeenv.mjs';
const st = await import('../../src/lib/state.js');
const trip = await import('../../src/lib/trip.js');
const tr = await import('../../src/lib/transfers.js');
const { S, freshState } = st;
const reset = legs => { store.clear(); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, { ...freshState(), onboarded: true, trip: { city: legs[0].city, days: 0, start: legs[0].start, legs } }); trip.syncTrip(); };
const leg = (id, city, start, end) => ({ id, city, start, end, hotel: null });
const durOf = tr.durOf || (() => undefined), skipNote = tr.skipNote || (() => undefined), orderOf = tr.orderOf || (() => undefined), orderTxt = tr.orderTxt || (() => undefined);
t(typeof tr.durOf === 'function' && typeof tr.skipNote === 'function' && typeof tr.orderOf === 'function' && typeof tr.orderTxt === 'function', 'transfers.js trae durOf, skipNote, orderOf y orderTxt');

// ---- duración: Roma 11-14, Florencia 15-17, Venecia 18-20 de enero (cada ciudad en sus días; se puede llegar el mismo día o el siguiente)
reset([leg('L1', 'roma', '2027-01-11', '2027-01-14'), leg('L2', 'florencia', '2027-01-15', '2027-01-17'), leg('L3', 'venecia', '2027-01-18', '2027-01-20')]);
let p = tr.pairByKey('L1>L2');
t(durOf(p, { type: 'tren', depT: '09:00', arrT: '13:00', arrDate: '2027-01-14' }) === 240, 'Roma 09:00 → Florencia 13:00 el mismo día: 4 h', durOf(p, { depT: '09:00', arrT: '13:00', arrDate: '2027-01-14' }));
t(durOf(p, { type: 'tren', depT: '09:05', arrT: '10:40', arrDate: '2027-01-14' }) === 95, 'con minutos: 09:05 → 10:40 es 1 h 35', durOf(p, { depT: '09:05', arrT: '10:40', arrDate: '2027-01-14' }));
t(durOf(p, { type: 'tren', depT: '22:00', arrT: '07:00', arrDate: '2027-01-15' }) === 540, 'nocturno: sale 22:00 y llega 07:00 del día siguiente: 9 h', durOf(p, { depT: '22:00', arrT: '07:00', arrDate: '2027-01-15' }));
t(durOf(p, { type: 'tren', depT: '09:00', arrT: '13:00', arrDate: '2027-01-15' }) === 28 * 60, 'si la persona elige llegar al día siguiente, la duración lo cuenta (28 h)', durOf(p, { depT: '09:00', arrT: '13:00', arrDate: '2027-01-15' }));
t(durOf(p, { type: 'tren', depT: '09:00', arrT: '', arrDate: '2027-01-14' }) === null && durOf(p, { type: 'tren', depT: '', arrT: '13:00' }) === null && durOf(p, { type: 'tren' }) === null && durOf(p, null) === null,
  'sin la hora de salida o la de llegada no hay duración (no se inventa)');
t(durOf(p, { skip: true }) === null, 'un traslado omitido no tiene duración');
t(durOf(p, { type: 'tren', depT: '13:00', arrT: '09:00', arrDate: '2027-01-14' }) === null && durOf(p, { type: 'tren', depT: '13:00', arrT: '13:00', arrDate: '2027-01-14' }) === null,
  'si la llegada no es después de la salida tampoco: la pantalla muestra el error, no una duración negativa');
const d1 = { type: 'tren', depT: '09:00', arrT: '13:00', arrDate: '2027-01-14' };
t(durOf(p, d1) !== null && tr.errorOf(p, d1) === null && durOf(p, { ...d1, arrT: '08:00' }) === null && tr.errorOf(p, { ...d1, arrT: '08:00' }) !== null, 'hay duración exactamente cuando el traslado se puede guardar (misma regla que el aviso de error)');

// ---- cambio de hora entre países: cada hora es la de su ciudad
reset([leg('L1', 'paris', '2027-01-10', '2027-01-12'), leg('L2', 'londres', '2027-01-12', '2027-01-15')]);
p = tr.pairByKey('L1>L2');
t(durOf(p, { type: 'tren', depT: '10:00', arrT: '11:30', arrDate: '2027-01-12' }) === 150, 'París 10:00 → Londres 11:30: 2 h 30 (en Londres es una hora menos), no 1 h 30', durOf(p, { depT: '10:00', arrT: '11:30', arrDate: '2027-01-12' }));
reset([leg('L1', 'londres', '2027-01-10', '2027-01-12'), leg('L2', 'paris', '2027-01-12', '2027-01-15')]);
p = tr.pairByKey('L1>L2');
t(durOf(p, { type: 'tren', depT: '10:00', arrT: '13:20', arrDate: '2027-01-12' }) === 140, 'Londres 10:00 → París 13:20: 2 h 20, no 3 h 20', durOf(p, { depT: '10:00', arrT: '13:20', arrDate: '2027-01-12' }));
reset([leg('L1', 'madrid', '2027-01-10', '2027-01-12'), leg('L2', 'lisboa', '2027-01-12', '2027-01-15')]);
p = tr.pairByKey('L1>L2');
t(durOf(p, { type: 'avion', depT: '19:00', arrT: '19:20', arrDate: '2027-01-12' }) === 80, 'Madrid 19:00 → Lisboa 19:20: 1 h 20 (en Lisboa es una hora menos), no 20 minutos', durOf(p, { depT: '19:00', arrT: '19:20', arrDate: '2027-01-12' }));
t(durOf(p, { type: 'avion', depT: '19:00', arrT: '18:20', arrDate: '2027-01-12' }) === 20, 'Madrid 19:00 → Lisboa 18:20 (llega «antes» por el reloj): es válido y dura 20 minutos', durOf(p, { depT: '19:00', arrT: '18:20', arrDate: '2027-01-12' }));
reset([leg('L1', 'atenas', '2027-01-10', '2027-01-12'), leg('L2', 'roma', '2027-01-12', '2027-01-15')]);
p = tr.pairByKey('L1>L2');
t(durOf(p, { type: 'avion', depT: '12:00', arrT: '13:05', arrDate: '2027-01-12' }) === 125, 'Atenas 12:00 → Roma 13:05: 2 h 05 (en Roma es una hora menos)', durOf(p, { depT: '12:00', arrT: '13:05', arrDate: '2027-01-12' }));

// ---- ¿las dos ciudades tienen la misma hora ese día? (si no, la pantalla aclara que cada hora es la de su ciudad)
const tzDiffer = tr.tzDiffer || (() => undefined);
const par = (a, b) => { reset([leg('L1', a, '2027-01-10', '2027-01-12'), leg('L2', b, '2027-01-12', '2027-01-15')]); return tr.pairByKey('L1>L2'); };
t(typeof tr.tzDiffer === 'function' && tzDiffer(par('paris', 'londres')) === true && tzDiffer(par('madrid', 'lisboa')) === true && tzDiffer(par('atenas', 'roma')) === true && tzDiffer(par('reikiavik', 'londres')) === false,
  'tzDiffer: París–Londres, Madrid–Lisboa y Atenas–Roma no tienen la misma hora; Reikiavik y Londres, en enero, sí', [tzDiffer(par('paris', 'londres')), tzDiffer(par('madrid', 'lisboa')), tzDiffer(par('atenas', 'roma')), tzDiffer(par('reikiavik', 'londres'))]);
t(tzDiffer(par('roma', 'venecia')) === false && tzDiffer(par('madrid', 'barcelona')) === false && tzDiffer(par('paris', 'roma')) === false, 'tzDiffer: Roma–Venecia, Madrid–Barcelona y París–Roma tienen la misma hora');
reset([leg('L1', 'reikiavik', '2027-07-10', '2027-07-12'), leg('L2', 'londres', '2027-07-12', '2027-07-15')]);
t(tzDiffer(tr.pairByKey('L1>L2')) === true, 'tzDiffer: en julio Londres está una hora adelante de Reikiavik (Islandia no cambia la hora)');

// ---- la noche en que cambia la hora (último domingo de marzo y de octubre): la duración es la real
reset([leg('L1', 'roma', '2027-03-26', '2027-03-28'), leg('L2', 'venecia', '2027-03-28', '2027-03-30')]);
p = tr.pairByKey('L1>L2');
t(durOf(p, { type: 'tren', depT: '01:00', arrT: '05:00', arrDate: '2027-03-28' }) === 180, '28 de marzo de 2027 (se adelanta el reloj): 01:00 → 05:00 son 3 h de viaje', durOf(p, { depT: '01:00', arrT: '05:00', arrDate: '2027-03-28' }));
reset([leg('L1', 'roma', '2027-10-29', '2027-10-31'), leg('L2', 'venecia', '2027-10-31', '2027-11-02')]);
p = tr.pairByKey('L1>L2');
t(durOf(p, { type: 'tren', depT: '01:00', arrT: '05:00', arrDate: '2027-10-31' }) === 300, '31 de octubre de 2027 (se atrasa el reloj): 01:00 → 05:00 son 5 h de viaje', durOf(p, { depT: '01:00', arrT: '05:00', arrDate: '2027-10-31' }));

// ---- el texto de «Omitir traslado»: depende de si las dos ciudades comparten el día
reset([leg('L1', 'roma', '2027-01-07', '2027-01-10'), leg('L2', 'venecia', '2027-01-10', '2027-01-13')]);
p = tr.pairByKey('L1>L2');
t(skipNote(p) === 'Si lo omitís, el 10 de enero queda sin armar.', 'mismo día para las dos ciudades: ese día no se arma, y lo dice con la fecha', skipNote(p));
tr.setTransfer('L1>L2', { skip: true });
t([...tr.skippedDays()].length === 2, '…y es cierto: omitido, el 10 de enero (las dos jornadas) queda sin armar', [...tr.skippedDays()]);
reset([leg('L1', 'roma', '2027-01-07', '2027-01-10'), leg('L2', 'venecia', '2027-01-11', '2027-01-13')]);
p = tr.pairByKey('L1>L2');
t(skipNote(p) === 'Si lo omitís, no se reserva tiempo para viajar.', 'días separados: no se reserva tiempo para viajar', skipNote(p));
tr.setTransfer('L1>L2', { skip: true });
t(tr.skippedDays().size === 0, '…y es cierto: omitido, los dos días se arman completos', [...tr.skippedDays()]);
reset([leg('L1', 'roma', '2027-01-28', '2027-02-01'), leg('L2', 'venecia', '2027-02-01', '2027-02-03')]);
t(skipNote(tr.pairByKey('L1>L2')) === 'Si lo omitís, el 1 de febrero queda sin armar.', 'la fecha es la del día del cambio (1 de febrero)', skipNote(tr.pairByKey('L1>L2')));

// ---- «Traslado 1 de 2»: el lugar del traslado dentro del viaje
reset([leg('L1', 'roma', '2027-01-11', '2027-01-14'), leg('L2', 'florencia', '2027-01-15', '2027-01-17'), leg('L3', 'venecia', '2027-01-18', '2027-01-20')]);
const o1 = orderOf(tr.pairByKey('L1>L2')) || {}, o2 = orderOf(tr.pairByKey('L2>L3')) || {};
t(o1.n === 1 && o1.of === 2 && o2.n === 2 && o2.of === 2, 'tres ciudades: Roma → Florencia es el 1 de 2 y Florencia → Venecia el 2 de 2', [o1, o2]);
t(orderTxt(tr.pairByKey('L1>L2')) === 'Traslado 1 de 2' && orderTxt(tr.pairByKey('L2>L3')) === 'Traslado 2 de 2', 'el texto: «Traslado 1 de 2» y «Traslado 2 de 2»', [orderTxt(tr.pairByKey('L1>L2')), orderTxt(tr.pairByKey('L2>L3'))]);
tr.setTransfer('L1>L2', { type: 'tren', depT: '09:00', arrT: '10:40', arrDate: '2027-01-14' });
t(orderTxt(tr.pairByKey('L2>L3')) === 'Traslado 2 de 2', 'con el primero ya cargado, el que falta sigue siendo el 2 de 2 (cuenta el viaje, no los que faltan)', orderTxt(tr.pairByKey('L2>L3')));
reset([leg('L1', 'roma', '2027-01-11', '2027-01-14'), leg('L2', 'florencia', '2027-01-15', '2027-01-17')]);
t(orderTxt(tr.pairByKey('L1>L2')) === '', 'con un solo traslado no se numera', orderTxt(tr.pairByKey('L1>L2')));
// el orden es el de las fechas, aunque las ciudades se hayan cargado en otro orden
reset([leg('B', 'venecia', '2027-01-18', '2027-01-20'), leg('A', 'roma', '2027-01-11', '2027-01-14'), leg('C', 'florencia', '2027-01-15', '2027-01-17')]);
t(orderTxt(tr.pairByKey('A>C')) === 'Traslado 1 de 2' && orderTxt(tr.pairByKey('C>B')) === 'Traslado 2 de 2', 'el orden es el de las fechas del viaje, no el de carga', tr.pairs().map(x => x.key));

done();
