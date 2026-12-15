// v58.13 · Traslado omitido: un día queda libre solo si dos ciudades comparten ese día y se omite el traslado.
// Con cada ciudad en sus propios días, omitir el traslado arma los días completos (como si se viajara de noche).
// Además: el «Día de llegada» que se propone es el mismo día si la llegada es después de la salida.
import { store, t, done } from './fakeenv.mjs';
const st = await import('../../src/lib/state.js');
const trip = await import('../../src/lib/trip.js');
const tr = await import('../../src/lib/transfers.js');
const { S, freshState } = st;
const reset = legs => { store.clear(); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, { ...freshState(), onboarded: true, trip: { city: legs[0].city, days: 0, start: legs[0].start, legs } }); trip.syncTrip(); };
const dias = ks => [...ks].sort((a, b) => a - b);

// ---- el viaje de Franco: Roma 11-14, Florencia 15-17, Venecia 18-20 de enero (cada ciudad en sus días)
reset([{ id: 'L1', city: 'roma', start: '2027-01-11', end: '2027-01-14', hotel: null },
  { id: 'L2', city: 'florencia', start: '2027-01-15', end: '2027-01-17', hotel: null },
  { id: 'L3', city: 'venecia', start: '2027-01-18', end: '2027-01-20', hotel: null }]);
tr.setTransfer('L1>L2', { skip: true }); tr.setTransfer('L2>L3', { skip: true });
t(trip.journeys().length === 10, 'viaje de 10 días', trip.journeys().length);
t(tr.skippedDays().size === 0, 'días separados + traslados omitidos: ningún día queda sin armar', dias(tr.skippedDays()));

// ---- dos ciudades el mismo día (Roma 19-21, Venecia 21-23): omitir deja libre el día del cambio (en las dos ciudades)
reset([{ id: 'L1', city: 'roma', start: '2027-01-19', end: '2027-01-21', hotel: null },
  { id: 'L2', city: 'venecia', start: '2027-01-21', end: '2027-01-23', hotel: null }]);
t(tr.skippedDays().size === 0, 'día compartido sin omitir: nada bloqueado');
tr.setTransfer('L1>L2', { skip: true });
const J = trip.journeys(), sk = tr.skippedDays();
t(dias(sk).length === 2 && dias(sk).every(k => J[k].date === '2027-01-21'), 'día compartido + omitido: el 21 (las dos jornadas) queda sin armar', dias(sk));

// ---- mezcla: un traslado con día compartido y otro con días separados, los dos omitidos
reset([{ id: 'L1', city: 'roma', start: '2027-01-19', end: '2027-01-21', hotel: null },
  { id: 'L2', city: 'florencia', start: '2027-01-21', end: '2027-01-22', hotel: null },
  { id: 'L3', city: 'venecia', start: '2027-01-23', end: '2027-01-24', hotel: null }]);
tr.setTransfer('L1>L2', { skip: true }); tr.setTransfer('L2>L3', { skip: true });
const J2 = trip.journeys(), sk2 = dias(tr.skippedDays());
t(sk2.length === 2 && sk2.every(k => J2[k].date === '2027-01-21'), 'mezcla: solo el día compartido queda sin armar', sk2.map(k => J2[k].date));

// ---- día de llegada propuesto
const p = { from: { end: '2027-01-14', city: 'roma' }, to: { start: '2027-01-15', city: 'florencia' } };
t(tr.autoArrDate(p, '', '') === '2027-01-14', 'sin horas: se propone el mismo día');
t(tr.autoArrDate(p, '20:00', '21:40') === '2027-01-14', 'llega después de salir: el mismo día');
t(tr.autoArrDate(p, '22:30', '07:00') === '2027-01-15', 'llega a una hora anterior (nocturno): el día siguiente');
t(tr.autoArrDate(p, '10:00', '10:00') === '2027-01-15', 'misma hora: el día siguiente');
const ps = { from: { end: '2027-01-21', city: 'roma' }, to: { start: '2027-01-21', city: 'venecia' } };
t(tr.autoArrDate(ps, '22:30', '07:00') === '2027-01-21', 'día compartido: solo hay un día posible');
// Madrid 19:00 → Lisboa 18:20 (una hora menos): es el mismo día, aunque la hora escrita sea menor
const pz = { from: { end: '2027-01-14', city: 'madrid' }, to: { start: '2027-01-15', city: 'lisboa' } };
t(tr.autoArrDate(pz, '19:00', '18:20') === '2027-01-14', 'con husos distintos se comparan instantes (Madrid 19:00 → Lisboa 18:20, el mismo día)');
done();
