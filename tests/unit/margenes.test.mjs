// v58.64 · Márgenes del traslado según el medio (decisión de Franco del 29/12/2026).
// Hasta la v58.63 el armado dejaba sin visitas 3 h antes de la salida y 2 h después de la llegada, fuera cual fuera el medio: pensado para un vuelo,
// le sacaba media jornada a quien viaja en tren o en auto. Ahora el margen depende del medio que se cargó en el traslado:
//   Avión 3 h / 2 h · Barco 2 h / 1 h · Tren y autobús 1 h / 1 h · Auto 30 min / 30 min · Otro 3 h / 2 h (el de antes)
// Acá se prueba la cuenta (bufOf y windowOf, lib/transfers.js) y que el motor recibe esa ventana (makeCtx, lib/optimizer.js: no se toca, solo se mira).
// Que el armado respeta una ventana cualquiera ya lo prueba ventana.test.mjs; lo que se ve en pantalla, tests/browser/t82.py.
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
const st = await import('../../src/lib/state.js');
const trip = await import('../../src/lib/trip.js');
const tr = await import('../../src/lib/transfers.js');
const { makeCtx } = await import('../../src/lib/optimizer.js');
const D = await import('../../src/data/index.js');
const { S, freshState } = st;
const reset = legs => { store.clear(); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, { ...freshState(), onboarded: true, trip: { city: legs[0].city, days: 0, start: legs[0].start, legs } }); trip.syncTrip(); };
const leg = (id, city, start, end) => ({ id, city, start, end, hotel: null });
const hm = s => { const [h, m] = String(s).split(':').map(Number); return h * 60 + m; };
const bufOf = tr.bufOf || (() => ({}));
const kDe = (legId, cual) => { const J = trip.journeys().filter(j => j.legId === legId); return (cual === 'ultimo' ? J[J.length - 1] : J[0]).k; };

// ---- la tabla
const TABLA = { avion: [180, 120], barco: [120, 60], tren: [60, 60], bus: [60, 60], auto: [30, 30], otro: [180, 120] };
t(typeof tr.bufOf === 'function', 'transfers.js trae bufOf (el margen según el medio)');
for (const [tipo, [antes, despues]] of Object.entries(TABLA)) {
  const b = bufOf(tipo);
  t(b.before === antes && b.after === despues, `${tipo}: ${antes} min antes de salir y ${despues} min después de llegar`, b);
}
t(tr.KINDS.every(k => TABLA[k[0]]) && tr.KINDS.length === Object.keys(TABLA).length, 'la tabla cubre los 6 medios que ofrece la pantalla, ni uno más', tr.KINDS.map(k => k[0]));
for (const raro of [undefined, null, '', 'cohete', 'AVION']) {
  const b = bufOf(raro);
  t(b.before === 180 && b.after === 120, `un medio que no se conoce (${JSON.stringify(raro)}) usa el margen más largo, el de «Otro»: 3 h y 2 h`, b);
}
t(tr.BUF_BEFORE === undefined && tr.BUF_AFTER === undefined, 'ya no queda un margen único para todos los medios (BUF_BEFORE y BUF_AFTER se fueron)', [tr.BUF_BEFORE, tr.BUF_AFTER]);

// ---- la ventana que el traslado le deja a cada día: Roma 1-3 de marzo, Florencia 3-5 (comparten el 3). Sale 15:00, llega 16:30.
const DOS = [leg('L1', 'roma', '2027-03-01', '2027-03-03'), leg('L2', 'florencia', '2027-03-03', '2027-03-05')];
for (const [tipo, [antes, despues]] of Object.entries(TABLA)) {
  reset(DOS);
  tr.setTransfer('L1>L2', { type: tipo, depT: '15:00', arrT: '16:30', arrDate: '2027-03-03' });
  const wS = tr.windowOf(kDe('L1', 'ultimo')), wL = tr.windowOf(kDe('L2', 'primero'));
  t(wS.until === hm('15:00') - antes && wS.out && wS.out.t.type === tipo && wS.from === 0, `${tipo}, sale 15:00: el último día en Roma se arma hasta ${antes} min antes`, { until: wS.until, from: wS.from });
  t(wL.from === hm('16:30') + despues && wL.in && wL.in.t.type === tipo && wL.until === Infinity, `${tipo}, llega 16:30: el primer día en Florencia se arma desde ${despues} min después`, { from: wL.from, until: wL.until });
  // el motor recibe esa misma ventana (makeCtx es de optimizer.js)
  D.setCityData('roma'); const cS = makeCtx(S, kDe('L1', 'ultimo'));
  D.setCityData('florencia'); const cL = makeCtx(S, kDe('L2', 'primero'));
  t(cS.endMax === hm('15:00') - antes, `${tipo}: el motor toma como límite del día de salida las ${hm('15:00') - antes} (minutos)`, cS.endMax);
  t(cL.startMin === hm('16:30') + despues && cL.endMax == null, `${tipo}: el motor arranca el día de llegada a los ${hm('16:30') + despues} (minutos) y no le pone límite`, { startMin: cL.startMin, endMax: cL.endMax });
  // los demás días no cambian
  const libre = tr.windowOf(0);
  t(libre.from === 0 && libre.until === Infinity && !libre.in && !libre.out, `${tipo}: un día sin traslado no tiene ventana`, libre);
}
// en horas, para que se lea: tren 15:00 → se arma hasta las 14:00 (antes, 12:00); auto → 14:30; avión sigue en 12:00
{
  const hasta = tipo => { reset(DOS); tr.setTransfer('L1>L2', { type: tipo, depT: '15:00', arrT: '16:30', arrDate: '2027-03-03' }); return tr.windowOf(kDe('L1', 'ultimo')).until; };
  t(hasta('tren') === 840 && hasta('bus') === 840 && hasta('auto') === 870 && hasta('barco') === 780 && hasta('avion') === 720 && hasta('otro') === 720,
    'saliendo a las 15:00: tren y autobús hasta las 14:00, auto 14:30, barco 13:00, avión y otro 12:00', ['tren', 'bus', 'auto', 'barco', 'avion', 'otro'].map(hasta));
}

// ---- tren nocturno, cada ciudad en sus días: sale 22:00 del último día en Roma y llega 07:00 al primero en Florencia
{
  reset([leg('L1', 'roma', '2027-03-01', '2027-03-03'), leg('L2', 'florencia', '2027-03-04', '2027-03-06')]);
  tr.setTransfer('L1>L2', { type: 'tren', depT: '22:00', arrT: '07:00', arrDate: '2027-03-04' });
  const wS = tr.windowOf(kDe('L1', 'ultimo')), wL = tr.windowOf(kDe('L2', 'primero'));
  t(wS.until === hm('21:00') && wL.from === hm('08:00'), 'tren nocturno 22:00 → 07:00: Roma se arma hasta las 21:00 y Florencia desde las 08:00', { until: wS.until, from: wL.from });
  // si llega el mismo día de la salida (antes del primer día en la ciudad nueva), ese primer día queda entero
  tr.setTransfer('L1>L2', { type: 'auto', depT: '17:00', arrT: '19:30', arrDate: '2027-03-03' });
  const w2 = tr.windowOf(kDe('L2', 'primero'));
  t(w2.from === 0 && !w2.in && tr.windowOf(kDe('L1', 'ultimo')).until === hm('16:30'), 'en auto, llegando la noche anterior: el primer día en la ciudad nueva queda entero y la salida pide 30 min', w2);
}

// ---- una ciudad de un solo día, con llegada y salida ese mismo día: cada traslado pone el margen de SU medio
{
  reset([leg('L1', 'roma', '2027-03-01', '2027-03-03'), leg('L2', 'pisa', '2027-03-03', '2027-03-03'), leg('L3', 'florencia', '2027-03-03', '2027-03-05')]);
  tr.setTransfer('L1>L2', { type: 'auto', depT: '07:00', arrT: '10:00', arrDate: '2027-03-03' });
  tr.setTransfer('L2>L3', { type: 'avion', depT: '20:00', arrT: '21:00', arrDate: '2027-03-03' });
  const w = tr.windowOf(kDe('L2', 'primero'));
  t(w.from === hm('10:30') && w.until === hm('17:00') && w.in.t.type === 'auto' && w.out.t.type === 'avion', 'Pisa en el día: llega en auto 10:00 (se arma desde las 10:30) y sale en avión 20:00 (hasta las 17:00)', { from: w.from, until: w.until });
  tr.setTransfer('L1>L2', { type: 'avion', depT: '07:00', arrT: '10:00', arrDate: '2027-03-03' });
  tr.setTransfer('L2>L3', { type: 'tren', depT: '20:00', arrT: '21:00', arrDate: '2027-03-03' });
  const w2 = tr.windowOf(kDe('L2', 'primero'));
  t(w2.from === hm('12:00') && w2.until === hm('19:00'), 'al revés: llega en avión 10:00 (desde las 12:00) y sale en tren 20:00 (hasta las 19:00)', { from: w2.from, until: w2.until });
}

// ---- omitido o sin cargar: no hay ventana, como siempre
{
  reset(DOS); tr.setTransfer('L1>L2', { skip: true });
  const a = tr.windowOf(kDe('L1', 'ultimo')), b = tr.windowOf(kDe('L2', 'primero'));
  t(a.until === Infinity && b.from === 0 && !a.out && !b.in, 'un traslado omitido no reserva ningún margen');
  reset(DOS); tr.setTransfer('L1>L2', { type: 'tren', depT: '15:00', arrT: '' });
  t(tr.windowOf(kDe('L1', 'ultimo')).until === Infinity, 'un traslado a medio cargar (sin hora de llegada) tampoco');
}

// ---- un traslado guardado sin medio (no debería pasar: la pantalla siempre manda uno) se trata como «Otro», el margen más largo
{
  reset(DOS); tr.setTransfer('L1>L2', { depT: '15:00', arrT: '16:30', arrDate: '2027-03-03' });
  const a = tr.windowOf(kDe('L1', 'ultimo')), b = tr.windowOf(kDe('L2', 'primero'));
  t(a.until === hm('12:00') && b.from === hm('18:30'), 'sin medio guardado: 3 h antes y 2 h después', { until: a.until, from: b.from });
}

// ---- las visitas con hora siguen pudiendo usar el margen (clashOn solo mira el viaje en sí)
{
  reset(DOS); tr.setTransfer('L1>L2', { type: 'tren', depT: '15:00', arrT: '16:30', arrDate: '2027-03-03' });
  t(!tr.clashOn('2027-03-03', hm('14:10'), hm('14:50')) && !!tr.clashOn('2027-03-03', hm('14:40'), hm('15:20')) && !tr.clashOn('2027-03-03', hm('16:30'), hm('17:00')),
    'una visita con hora dentro del margen se puede fijar; dentro del viaje, no (igual que antes)');
}
done();
