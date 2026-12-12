// v57 · Importador de lugares: las piezas que trabajan sin internet (horarios de OpenStreetMap, estimaciones, elección y unión con los lugares escritos a mano).
import { t, done } from './fakeenv.mjs';
import { parseHorario, parseCobro } from '../../scripts/importador/horario.mjs';

// ---------- horarios de OpenStreetMap → abre / cierra / días cerrados (0 = domingo … 6 = sábado) ----------
const H = s => parseHorario(s);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
t(eq(H('Mo-Su 09:00-18:00'), { open: '09:00', close: '18:00', closed: [] }), 'horario: todos los días 9 a 18', H('Mo-Su 09:00-18:00'));
t(eq(H('Tu-Su 10:00-18:00'), { open: '10:00', close: '18:00', closed: [1] }), 'horario: de martes a domingo → cierra los lunes', H('Tu-Su 10:00-18:00'));
t(eq(H('Mo-Sa 09:00-17:00; Su off'), { open: '09:00', close: '17:00', closed: [0] }), 'horario: «Su off» → cierra los domingos', H('Mo-Sa 09:00-17:00; Su off'));
t(eq(H('24/7'), { open: '00:00', close: '23:59', closed: [] }), 'horario: 24/7 = siempre abierto', H('24/7'));
t(eq(H('Mo-Su 00:00-24:00'), { open: '00:00', close: '23:59', closed: [] }), 'horario: 00:00-24:00 = siempre abierto (24:00 pasa a 23:59)', H('Mo-Su 00:00-24:00'));
t(eq(H('Mo-Su 09:00-13:00,14:00-18:00'), { open: '09:00', close: '18:00', closed: [] }), 'horario: la pausa del mediodía no corta el día', H('Mo-Su 09:00-13:00,14:00-18:00'));
t(eq(H('Mo-Su 09:00-18:00; PH off'), { open: '09:00', close: '18:00', closed: [] }), 'horario: «PH off» (feriados) no cierra los demás días', H('Mo-Su 09:00-18:00; PH off'));
t(eq(H('Mo,We,Fr 10:00-16:00'), { open: '10:00', close: '16:00', closed: [0, 2, 4, 6] }), 'horario: lista de días sueltos', H('Mo,We,Fr 10:00-16:00'));
t(eq(H('Apr-Oct: Mo-Su 09:00-19:00; Nov-Mar: Mo-Su 09:00-17:00'), { open: '09:00', close: '17:00', closed: [] }), 'horario: con temporadas se toma lo más acotado (verano 19:00, invierno 17:00 → 17:00)', H('Apr-Oct: Mo-Su 09:00-19:00; Nov-Mar: Mo-Su 09:00-17:00'));
t(eq(H('Mo-Fr 09:00-17:00; Sa 10:00-14:00; Su off'), { open: '10:00', close: '14:00', closed: [0] }), 'horario: si el sábado es más corto, manda lo más acotado (que nunca caiga fuera de hora)', H('Mo-Fr 09:00-17:00; Sa 10:00-14:00; Su off'));
t(eq(H('Mo-Fr 09:00-18:00; Sa 17:00-18:00'), { open: '09:00', close: '18:00', closed: [0] }), 'horario: si lo común a todos los días es menos de 3 h, se queda con el horario de la mayoría de los días', H('Mo-Fr 09:00-18:00; Sa 17:00-18:00'));
t(eq(H('Mo-Su 10:00-20:00 "con cita previa"'), { open: '10:00', close: '20:00', closed: [] }), 'horario: se ignoran los comentarios entre comillas', H('Mo-Su 10:00-20:00 "con cita previa"'));
t(eq(H('Mo-Su 09:00-18:00 || "ver la web"'), { open: '09:00', close: '18:00', closed: [] }), 'horario: lo que viene después de «||» (alternativa) se ignora', H('Mo-Su 09:00-18:00 || "ver la web"'));
t(H('sunrise-sunset') === null, 'horario: «sunrise-sunset» no se interpreta → null (se usa la estimación)');
t(H('Mo-Su 09:00+') === null, 'horario: sin hora de cierre → null');
t(H('by appointment') === null && H('') === null && H(undefined) === null && H(null) === null, 'horario: texto sin horas, vacío o ausente → null');
t(H('Mo-Su 25:00-26:00') === null, 'horario: horas imposibles → null');

// casos reales de OpenStreetMap (v57)
t(eq(H('Mo-Su,PH 05:00-24:00'), { open: '05:00', close: '23:59', closed: [] }), 'horario real: «Mo-Su,PH» (feriados dentro de la lista de días)', H('Mo-Su,PH 05:00-24:00'));
t(eq(H('Tu-Su 10:00-17:00, We 10:00-20:00'), { open: '10:00', close: '17:00', closed: [1] }), 'horario real: dos grupos separados por coma (manda lo más acotado)', H('Tu-Su 10:00-17:00, We 10:00-20:00'));
t(eq(H('Mar 30-Oct 25: Mo-Fr 07:30-22:00, Sa,Su,PH 09:00-22:00; Oct 26-Mar 28: Mo-Fr 07:30-20:00, Sa,Su,PH 09:00-20:00'), { open: '09:00', close: '20:00', closed: [] }), 'horario real: temporadas con fechas (mes y día) y grupos de días', H('Mar 30-Oct 25: Mo-Fr 07:30-22:00, Sa,Su,PH 09:00-22:00; Oct 26-Mar 28: Mo-Fr 07:30-20:00, Sa,Su,PH 09:00-20:00'));
t(eq(H('Apr-Oct Mo-Sa 10:00-18:00; Nov-Mar Mo-Sa 09:30-16:30; Su off; PH off'), { open: '10:00', close: '16:30', closed: [0] }), 'horario real: temporadas sin dos puntos y «Su off»', H('Apr-Oct Mo-Sa 10:00-18:00; Nov-Mar Mo-Sa 09:30-16:30; Su off; PH off'));
t(eq(H('Mo-Su 10:00-20:00; Dec 25,Jan 01,Jan 06 off'), { open: '10:00', close: '20:00', closed: [] }), 'horario real: las fechas sueltas (25 de diciembre…) no cambian el horario normal', H('Mo-Su 10:00-20:00; Dec 25,Jan 01,Jan 06 off'));
t(eq(H('Mo-Su 10:00-20:00; Dec 24 10:00-15:00'), { open: '10:00', close: '20:00', closed: [] }), 'horario real: una fecha suelta con otro horario tampoco', H('Mo-Su 10:00-20:00; Dec 24 10:00-15:00'));
t(H('closed') === null && H('off') === null, 'horario real: «closed» / «off» solos → null (siempre cerrado: se usa la estimación)');
t(H('Mo-Fr 09:00-20:00+; Sa 09:00-14:00+') === null, 'horario real: horarios abiertos con «+» no se interpretan → null');

// ---------- entrada: «fee» y «charge» de OpenStreetMap ----------
t(eq(parseCobro({ fee: 'no' }, 'EUR'), { ticket: false, price: 0 }), 'cobro: fee=no → gratis', parseCobro({ fee: 'no' }, 'EUR'));
t(eq(parseCobro({ fee: 'yes' }, 'EUR'), { ticket: true, price: null }), 'cobro: fee=yes sin monto → se cobra, precio desconocido', parseCobro({ fee: 'yes' }, 'EUR'));
t(eq(parseCobro({ fee: 'yes', charge: '12 EUR' }, 'EUR'), { ticket: true, price: 12 }), 'cobro: charge=«12 EUR» → 12', parseCobro({ fee: 'yes', charge: '12 EUR' }, 'EUR'));
t(eq(parseCobro({ charge: '8,50 €' }, 'EUR'), { ticket: true, price: 8.5 }), 'cobro: «8,50 €» con coma → 8.5', parseCobro({ charge: '8,50 €' }, 'EUR'));
t(eq(parseCobro({ fee: 'yes', charge: '200 CZK' }, 'CZK'), { ticket: true, price: 200 }), 'cobro: en Praga la moneda es coronas', parseCobro({ fee: 'yes', charge: '200 CZK' }, 'CZK'));
t(eq(parseCobro({ fee: 'yes', charge: '12 GBP' }, 'EUR'), { ticket: true, price: null }), 'cobro: si el monto está en otra moneda, no se usa (queda desconocido)', parseCobro({ fee: 'yes', charge: '12 GBP' }, 'EUR'));
t(parseCobro({}, 'EUR') === null && parseCobro(undefined, 'EUR') === null && parseCobro({ fee: 'donation' }, 'EUR') === null, 'cobro: sin datos (o «donation») → null', parseCobro({ fee: 'donation' }, 'EUR'));

done();
