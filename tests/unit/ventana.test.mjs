// Armado con ventana (v58.2): un día que arranca tarde (llegada de un traslado) o termina temprano (salida de un traslado)
// solo recibe lugares que se pueden visitar dentro de su horario. Antes el armado miraba solo cuánto tiempo libre quedaba:
// con «desde las 17:00» le ponía a la tarde un lugar que cerraba a las 16:30, o uno que empezaba justo al cierre.
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const D = await import('../../src/data/index.js');
const { autoPlan } = await import('../../src/lib/autoplan.js');
const { getCity } = await import('../../src/data/cities.js');
const { perDayFrom, defaultPrefs } = await import('../../src/lib/prefs.js');

const PD = { ...perDayFrom(defaultPrefs().interests), paseo: 0, tienda: 0, excursion: 0 };
const HOTEL = { venecia: { lat: 45.4408, lng: 12.3155 }, roma: { lat: 41.9028, lng: 12.4964 } };
const hm = s => { const [h, m] = String(s).split(':').map(Number); return h * 60 + m; };
const plan = (city, days, slots, o = {}) => {
  D.setCityData(city);
  const c = getCity(city), dates = [...Array(days)].map((_, i) => `2027-03-${String(1 + i).padStart(2, '0')}`);
  return autoPlan({ slots, start: dates[0], dates, days, perDay: PD, pace: 'normal', hotel: HOTEL[city], maxMs: 2000, center: { lat: c.center[1], lng: c.center[0] }, ...o });
};
const onDay = (r, d) => r.assign.filter(a => a.day === d).map(a => a.id);
// lo que NO se puede visitar en la ventana: ni 15 minutos después de «desde» (llegar al lugar) alcanzan para hacer la visita entera
// dentro del horario del lugar y antes de «hasta» (a propósito más flojo que la regla del armado, para no repetirla)
const noEntra = (ids, from, until = Infinity) => ids.filter(id => {
  const it = D.BY_ID[id];
  const open = it.open ? hm(it.open) : 0; let close = it.close ? hm(it.close) : 1440; if (close <= open) close += 1440;
  return Math.max(from + 15, open) + it.visit > Math.min(until, close);
});

// ---- llegada a las 17:00 a Venecia (el día 0 arranca tarde): nada de lo que se arma ese día puede estar cerrado
for (let k = 0; k < 3; k++) {
  const r = plan('venecia', 3, [{ from: 17 * 60, keep: [] }]);
  const tarde = onDay(r, 0);
  t(noEntra(tarde, 17 * 60).length === 0, `llegada 17:00 (armado ${k + 1}): todo lo del primer día se puede visitar en su horario`, noEntra(tarde, 17 * 60).map(id => `${id} ${D.BY_ID[id].open}-${D.BY_ID[id].close}`));
  t(r.assign.filter(a => a.day > 0).length >= 8, `llegada 17:00 (armado ${k + 1}): los otros dos días se arman igual`, r.assign.filter(a => a.day > 0).length);
}

// ---- llegada a las 17:30 (el caso de la prueba t18: avión que llega a las 15:30 y 2 h de margen): la Basílica dei Frari cierra a las 18:00
for (let k = 0; k < 4; k++) {
  const r = plan('venecia', 3, [{ from: 17 * 60 + 30, keep: [] }], { maxMs: 3000 });
  const tarde = onDay(r, 0);
  t(noEntra(tarde, 17 * 60 + 30).length === 0, `llegada 17:30 (armado ${k + 1}): nada que cierre antes de poder visitarlo`, noEntra(tarde, 17 * 60 + 30).map(id => `${id} ${D.BY_ID[id].open}-${D.BY_ID[id].close}`));
}

// ---- salida a las 15:00: el último día se arma hasta las 12:00 (3 h antes); lo que entra termina antes y respeta su horario
for (const city of ['venecia', 'roma']) {
  const r = plan(city, 3, [null, null, { from: 570, until: 12 * 60, keep: [] }]);
  const ultimo = onDay(r, 2);
  t(noEntra(ultimo, 570, 12 * 60).length === 0, `${city}: salida con hasta las 12:00: cada lugar entra antes de las 12:00 y dentro de su horario`, noEntra(ultimo, 570, 12 * 60).map(id => `${id} ${D.BY_ID[id].open}-${D.BY_ID[id].close} ${D.BY_ID[id].visit}'`));
  t(r.assign.filter(a => a.day < 2).length >= 8, `${city}: los días comunes se arman igual`, r.assign.filter(a => a.day < 2).length);
}

// ---- lo que pediste a mano o ya tiene entrada manda: entra aunque el día de llegada ya no lo permita
{
  const cerrado = 'wd-Q533680';   // en Venecia, de 10:30 a 16:30
  const r = plan('venecia', 3, [{ from: 17 * 60, keep: [] }], { must: [cerrado] });
  t(r.assign.some(a => a.id === cerrado), 'un imprescindible entra aunque el día que arranca tarde ya no lo permita (va a otro día o, si hace falta, ahí)');
  const r2 = plan('venecia', 3, [{ from: 17 * 60, keep: [] }], { tickets: [{ placeId: cerrado, date: '2027-03-01' }] });
  t(r2.assign.some(a => a.id === cerrado && a.day === 0), 'una entrada comprada para ese día se respeta');
}

// ---- un día común (sin ventana) no se toca: sigue armándose lo mismo de siempre
{
  const r = plan('venecia', 3, []);
  t(r.assign.length >= 14, 'sin ventana, 3 días de Venecia siguen llevando 14 lugares o más', r.assign.length);
  t([0, 1, 2].every(d => onDay(r, d).length >= 4), 'y los tres días quedan armados', [0, 1, 2].map(d => onDay(r, d).length));
}
done();
