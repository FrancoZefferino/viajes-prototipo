// v57 · Importador de lugares: las piezas que trabajan sin internet (horarios de OpenStreetMap, estimaciones, elección y unión con los lugares escritos a mano).
import { t, done } from './fakeenv.mjs';
import { parseHorario, parseCobro } from '../../scripts/importador/horario.mjs';
import { normalizar, mayuscula, tipoDe, estimar, elegir, fusionar, aFila, descripcion, TIPOS } from '../../scripts/importador/armar.mjs';
import { genPlaces } from '../../src/data/make.js';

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

// ---------- qué es cada cosa (clase de Wikidata → tipo de lugar) ----------
const CL = {   // clases de prueba: número → { nombre en español, clases madre a las que llega }
  Q1: { es: 'museo de arte', tops: ['Q33506', 'Q207694'] }, Q2: { es: 'palacio', tops: ['Q16560'] }, Q3: { es: 'catedral católica', tops: ['Q16970', 'Q2977'] },
  Q4: { es: 'estación de metro', tops: ['Q55488', 'Q928830'] }, Q5: { es: 'plaza', tops: ['Q174782'] }, Q6: { es: 'universidad', tops: ['Q3918'] },
  Q7: { es: 'distrito', tops: ['Q123705'] }, Q8: { es: 'puente', tops: ['Q12280'] }, Q9: { es: 'calle', tops: ['Q79007'] },
  Q10: { es: 'estadio de fútbol', tops: ['Q483110'] }, Q11: { es: 'monumento', tops: ['Q4989906'] }, Q12: { es: 'rascacielos', tops: [] },
  Q13: { es: 'parque', tops: ['Q22698'] }, Q14: { es: 'restaurante', tops: ['Q11707'] }, Q15: { es: 'castillo', tops: ['Q23413'] },
  Q16: { es: 'atracción turística', tops: ['Q570116'] }, Q17: { es: 'museo', tops: ['Q33506'] },
};
const F = (nombre, clases, extra = {}) => ({ q: 'Q' + Math.floor(Math.random() * 1e9), nombre, clases, sl: 20, lat: 40, lng: -3, en: nombre.replace(/ /g, '_'), ...extra });
t(tipoDe(F('Museo del Prado', ['Q1']), CL) === 'museo', 'tipo: museo de arte → museo');
t(tipoDe(F('Palacio Real de Madrid', ['Q2', 'Q17']), CL) === 'palacio', 'tipo: palacio que también es museo, sin «museo» en el nombre → palacio (monumento)', tipoDe(F('Palacio Real de Madrid', ['Q2', 'Q17']), CL));
t(tipoDe(F('Museo de Ca\' Rezzonico', ['Q2', 'Q17']), CL) === 'museo', 'tipo: palacio-museo con «museo» en el nombre → museo');
t(tipoDe(F('Musée de la Vie romantique', ['Q2', 'Q17']), CL) === 'museo' && tipoDe(F('Residenzgalerie', ['Q2', 'Q17']), CL) === 'museo', 'tipo: «musée» y «galerie» también cuentan como museo');
t(tipoDe(F('Catedral de la Almudena', ['Q3']), CL) === 'iglesia', 'tipo: catedral → iglesia');
t(tipoDe(F('Sol', ['Q4']), CL) === null, 'tipo: estación de metro → no es un lugar para visitar');
t(tipoDe(F('Universidad de Viena', ['Q6']), CL) === null, 'tipo: universidad → no');
t(tipoDe(F('Chamberí', ['Q7']), CL) === null, 'tipo: distrito → no');
t(tipoDe(F('Torre Picasso', ['Q12']), CL) === null, 'tipo: rascacielos (sin ninguna clase visitable) → no');
t(tipoDe(F('Sala con museo y metro', ['Q1', 'Q4']), CL) === null, 'tipo: lo que es también estación de metro o universidad se descarta aunque tenga otra clase visitable');
t(tipoDe(F('Plaza Mayor', ['Q5']), CL) === 'plaza', 'tipo: plaza');
t(tipoDe(F('Puente Carlos', ['Q8', 'Q9']), CL) === 'puente', 'tipo: puente que también figura como calle → puente (manda lo más específico)');
t(tipoDe(F('Gran Vía', ['Q9']), CL) === 'calle', 'tipo: calle');
t(tipoDe(F('Castillo de San Jorge', ['Q15', 'Q17']), CL) === 'castillo', 'tipo: castillo con museo adentro → castillo');
t(tipoDe(F('Algo famoso', ['Q16']), CL) === 'monumento', 'tipo: «atracción turística» sola → monumento');
t(tipoDe(F('Sin clase', []), CL) === null && tipoDe(F('Clase rara', ['Q999']), CL) === null, 'tipo: sin clase o con una clase desconocida → no');
t(tipoDe(F('Q123456', ['Q1'], { nombre: 'Q123456', q: 'Q123456' }), CL) === null, 'tipo: si Wikidata no tiene nombre del lugar (solo el número) → no');

// ---------- nombres ----------
t(normalizar('Basílica de San Marcos') === 'basilica de san marcos' && normalizar("Ca' d'Oro") === 'ca d oro' && normalizar('Royal_Palace_of_Madrid') === 'royal palace of madrid', 'normalizar: sin tildes, sin signos ni guiones bajos', [normalizar("Ca' d'Oro"), normalizar('Royal_Palace_of_Madrid')]);
t(mayuscula('puente de Rialto') === 'Puente de Rialto' && mayuscula('Ñandú') === 'Ñandú' && mayuscula('') === '' && mayuscula('3 Torres') === '3 Torres', 'mayúscula inicial: Wikidata escribe «puente de Rialto» en minúscula');

// ---------- estimaciones por tipo ----------
const eMuseo = estimar('museo', 1), ePuente = estimar('puente', 1);
t(eMuseo.visit === 90 && eMuseo.price === 10 && eMuseo.open === '10:00' && eMuseo.close === '18:00' && eq(eMuseo.closed, [1]), 'estimar: un museo = 90 min, 10 €, de 10 a 18, cierra los lunes', eMuseo);
t(ePuente.price === 0 && ePuente.open === '00:00' && ePuente.close === '23:59' && ePuente.visit === 15, 'estimar: un puente = 15 min, gratis, siempre abierto', ePuente);
t(estimar('museo', 25).price === 250 && estimar('museo', 0.85).price === 9, 'estimar: el precio se pasa a la moneda de la ciudad (25 Kč por €; 0,85 £ por €)', [estimar('museo', 25).price, estimar('museo', 0.85).price]);
t(Object.values(TIPOS).every(x => ['monumento', 'museo', 'parque', 'tienda', 'restaurante'].includes(x.cat) && x.visit > 0 && x.price >= 0), 'estimar: todos los tipos caen en una categoría que Belanco conoce');

// ---------- elegir los más famosos ----------
const ciudad = { id: 'x', nombre: 'Xville', minSl: 10, tope: 120 };
const mk = (n, sl, cl = ['Q5'], o = {}) => F('Plaza ' + n, cl, { q: 'Q' + n, sl, lat: 40 + n * 0.01, lng: -3, ...o });
let filas = [mk(1, 50), mk(2, 30), mk(3, 12), mk(4, 9), mk(5, 40, ['Q4'])];
let r = elegir(filas, ciudad, CL, { minimo: 0 });
t(r.map(x => x.fila.q).join() === 'Q1,Q2,Q3', 'elegir: ordena por fama, deja afuera lo que no llega al mínimo de la ciudad (9 < 10) y lo que no es visitable (metro)', r.map(x => x.fila.q));
r = elegir(filas, { ...ciudad, tope: 2 }, CL, { minimo: 0 });
t(r.length === 2 && r[0].fila.q === 'Q1', 'elegir: respeta el tope de la ciudad', r.length);
r = elegir(filas, ciudad, CL, { minimo: 4 });
t(r.length === 4 && r[3].fila.q === 'Q4', 'elegir: en las ciudades chicas, si no se llega al mínimo (30 en la app) se completa con los siguientes más famosos', r.map(x => x.fila.q));
const muchas = Array.from({ length: 40 }, (_, i) => F('Iglesia ' + i, ['Q3'], { q: 'Q' + (100 + i), sl: 60 - i, lat: 41 + i * 0.01 }));
r = elegir(muchas, ciudad, CL, { minimo: 0 });
t(r.length === TIPOS.iglesia.tope, 'elegir: ningún tipo ocupa todo (hay un tope de iglesias para que no sean 70 iglesias)', [r.length, TIPOS.iglesia.tope]);
r = elegir([F('Gran Vía', ['Q9'], { q: 'Q50', sl: 14 }), F('Estadio chico', ['Q10'], { q: 'Q51', sl: 14 }), mk(6, 14)], ciudad, CL, { minimo: 0 });
t(r.map(x => x.fila.q).join() === 'Q6', 'elegir: las calles y los estadios necesitan más fama que una plaza (14 idiomas no alcanza)', r.map(x => x.fila.q));
r = elegir([F('Palacio de Mirabell', ['Q2'], { q: 'Q60', sl: 31, lat: 47.8055, lng: 13.0420 }), F('Jardín de Mirabell', ['Q13'], { q: 'Q61', sl: 20, lat: 47.8056, lng: 13.0421 }), F('Palacio de Mirabell', ['Q2'], { q: 'Q62', sl: 15, lat: 47.80552, lng: 13.04202 })], ciudad, CL, { minimo: 0 });
t(r.map(x => x.fila.q).join() === 'Q60,Q61', 'elegir: dos números de Wikidata para el mismo lugar (mismo nombre, a pocos metros) quedan en uno: el más famoso', r.map(x => x.fila.q));
r = elegir(filas, ciudad, CL, { minimo: 0, hay: 119 });
t(r.length === 1, 'elegir: si la ciudad ya tiene lugares cargados a mano, el tope total los incluye (120 − 119 = 1)', r.length);

// ---------- unir con lo escrito a mano ----------
const mano = [{ id: 'm-palacio', name: 'Palacio Real', wiki: 'Royal_Palace_of_Madrid', lat: 40.4180, lng: -3.7143 }, { id: 'm-sol', name: 'Puerta del Sol', wiki: 'Puerta_del_Sol', lat: 40.4169, lng: -3.7035 }, { id: 'm-gv', name: 'Gran Vía y edificio Metrópolis', wiki: 'Metrópolis_Building', lat: 40.4197, lng: -3.6978 }];
const imp = [
  { fila: F('Palacio Real de Madrid', ['Q2'], { q: 'Q1', en: 'Royal_Palace_of_Madrid', lat: 40.4179, lng: -3.7142 }), tipo: 'palacio' },       // mismo artículo
  { fila: F('Puerta del Sol', ['Q5'], { q: 'Q2', en: 'Puerta_del_Sol_(plaza)', lat: 40.41695, lng: -3.70352 }), tipo: 'plaza' },   // otro título pero mismo nombre y lugar
  { fila: F('Gran Vía', ['Q9'], { q: 'Q3', en: 'Gran_Vía', lat: 40.4200, lng: -3.6990 }), tipo: 'calle' },                       // comparte la palabra «gran vía» y está cerca
  { fila: F('Museo del Prado', ['Q1'], { q: 'Q4', en: 'Museo_del_Prado', lat: 40.4138, lng: -3.6921 }), tipo: 'museo' },        // no está
  { fila: F('Plaza del Callao', ['Q5'], { q: 'Q5', en: 'Callao', lat: 40.4200, lng: -3.7057 }), tipo: 'plaza' },                 // otra plaza cercana a la Gran Vía: se queda
];
const f = fusionar(imp, mano);
t(f.nuevos.map(x => x.fila.q).join() === 'Q4,Q5', 'unir: se sacan los que ya están escritos a mano (mismo artículo de Wikipedia, o mismo nombre y mismo lugar) y se dejan los demás', f.nuevos.map(x => x.fila.q));
t(f.repetidos.length === 3 && f.repetidos.every(x => x.con), 'unir: se anota con cuál de los escritos a mano se repetían (para el informe)', f.repetidos.map(x => x.con));

// ---------- pasar a la forma compacta con que se guarda en la app, y volver ----------
const ok = { fila: F('catedral de la Almudena', ['Q3'], { q: 'Q555', lat: 40.41571, lng: -3.71418, en: 'Almudena_Cathedral', desEs: 'catedral católica de Madrid' }), tipo: 'iglesia' };
const row = aFila(ok, { id: 'madrid', nombre: 'Madrid', fx: 1 }, CL, null);
const [lugar] = genPlaces([row]);
t(lugar.id === 'wd-Q555' && lugar.cat === 'monumento' && lugar.name === 'Catedral de la Almudena' && lugar.wiki === 'Almudena_Cathedral', 'compacto: el id sale del número de Wikidata (estable), el nombre con mayúscula y el artículo en inglés', lugar);
t(lugar.lat === 40.41571 && lugar.visit === 30 && lugar.price === 0 && lugar.ticket === false && lugar.open === '09:00' && lugar.close === '18:00', 'compacto: horario, visita y precio estimados del tipo «iglesia»', lugar);
t(lugar.desc === 'Catedral católica de Madrid.', 'compacto: la descripción viene de Wikidata en español, con mayúscula y punto final', lugar.desc);
t(/horario/i.test(lugar.tip) && /precio/i.test(lugar.tip) && /tiempo de visita/i.test(lugar.tip) && /estimad/i.test(lugar.tip), 'compacto: el consejo avisa que el horario, el precio y el tiempo de visita son estimados', lugar.tip);
const conOsm = aFila(ok, { id: 'madrid', nombre: 'Madrid', fx: 1, moneda: 'EUR' }, CL, [{ t: { opening_hours: 'Tu-Su 10:00-18:00', fee: 'yes', charge: '12 EUR' } }]);
const [l2] = genPlaces([conOsm]);
t(l2.open === '10:00' && l2.close === '18:00' && eq(l2.closed, [1]) && l2.price === 12 && l2.ticket === true, 'compacto: si OpenStreetMap trae horario y precio, se usan ésos', l2);
t(!/horario/i.test(l2.tip) && !/precio/i.test(l2.tip) && /tiempo de visita/i.test(l2.tip), 'compacto: y entonces el consejo solo avisa lo que sigue siendo estimado (el tiempo de visita)', l2.tip);
const sinEn = genPlaces([aFila({ fila: F('Hangar-7', ['Q1'], { q: 'Q7', en: undefined }), tipo: 'museo' }, { id: 'salzburgo', nombre: 'Salzburgo', fx: 1 }, CL, null)])[0];
t(sinEn.wiki === null, 'compacto: sin artículo en inglés no hay fotos (wiki = null)', sinEn.wiki);
const rest = genPlaces([aFila({ fila: F('Café Tomaselli', ['Q14'], { q: 'Q8' }), tipo: 'comer' }, { id: 'salzburgo', nombre: 'Salzburgo', fx: 1 }, CL, null)])[0];
t(rest.cat === 'restaurante' && rest.meal === true && rest.price === 0 && rest.ticket === false, 'compacto: un restaurante va en su categoría, conviene a la hora de comer y no tiene entrada', rest);

// ---------- descripciones ----------
t(descripcion(F('X', ['Q2'], { desEs: 'palacio de Salzburgo, Austria' }), 'palacio', 'Salzburgo', CL) === 'Palacio de Salzburgo, Austria.', 'descripción: la de Wikidata en español, con mayúscula y punto');
t(descripcion(F('X', ['Q2'], { desEs: 'página de desambiguación de Wikimedia' }), 'palacio', 'Salzburgo', CL) === 'Palacio en Salzburgo.', 'descripción: si es una página de desambiguación, se usa la frase armada', descripcion(F('X', ['Q2'], { desEs: 'página de desambiguación de Wikimedia' }), 'palacio', 'Salzburgo', CL));
t(descripcion(F('X', ['Q1'], { desEn: 'art museum in Salzburg, Austria' }), 'museo', 'Salzburgo', CL) === 'Museo de arte en Salzburgo.', 'descripción: si solo está en inglés, no se muestra en inglés: se arma con la clase en español', descripcion(F('X', ['Q1'], { desEn: 'art museum in Salzburg, Austria' }), 'museo', 'Salzburgo', CL));
t(descripcion(F('X', ['Q999'], {}), 'iglesia', 'Roma', CL) === 'Iglesia en Roma.', 'descripción: sin nada de Wikidata, se usa el nombre del tipo');
t(descripcion(F('X', ['Q2'], { desEs: 'a'.repeat(300) }), 'palacio', 'Roma', CL).length <= 161, 'descripción: se acorta si es larguísima');

// ---------- afinado con los datos reales (listas de Madrid, Milán, Venecia, Niza y Salzburgo) ----------
import * as ARMAR from '../../scripts/importador/armar.mjs';
Object.assign(CL, {
  Q18: { es: 'puerta de la ciudad', tops: ['Q82117', 'Q57821'] },    // llega a «fortificación» (castillo) por herencia, pero no es un castillo
  Q19: { es: 'château', tops: ['Q751876'] },
  Q20: { es: 'casco antiguo', tops: ['Q486972', 'Q676050'] },        // también es un «asentamiento humano» (se descarta), salvo el casco antiguo
  Q22: { es: 'monasterio', tops: ['Q44613', 'Q1370598'] },
});
t(tipoDe(F('Puerta de Toledo', ['Q18']), CL) === 'monumento', 'tipo: una puerta de la ciudad es un monumento, no un castillo', tipoDe(F('Puerta de Toledo', ['Q18']), CL));
t(tipoDe(F('Castillo de la Puerta', ['Q18', 'Q15']), CL) === 'castillo', 'tipo: pero si el nombre dice «castillo», es castillo');
t(tipoDe(F('Palacio de Mirabell', ['Q19']), CL) === 'palacio', 'tipo: un «château» es un palacio (el de Mirabell, Salzburgo, se estaba quedando afuera)', tipoDe(F('Palacio de Mirabell', ['Q19']), CL));
t(tipoDe(F('Schloss Leopoldskron', ['Q22', 'Q2']), CL) === 'palacio', 'tipo: si es antiguo monasterio y palacio, el nombre «Schloss» decide: palacio', tipoDe(F('Schloss Leopoldskron', ['Q22', 'Q2']), CL));
t(tipoDe(F('Real Monasterio de la Encarnación', ['Q22', 'Q2']), CL) === 'iglesia', 'tipo: y si el nombre dice «monasterio», iglesia');
t(tipoDe(F('Palacio de Santa Cruz', ['Q3', 'Q2']), CL) === 'palacio', 'tipo: «Palacio …» con una clase de iglesia → palacio');
t(tipoDe(F('Casco antiguo de Salzburgo', ['Q20']), CL) === 'casco', 'tipo: el casco antiguo se ofrece aunque sea también un «asentamiento»', tipoDe(F('Casco antiguo de Salzburgo', ['Q20']), CL));
t(tipoDe(F('Corsico', ['Q7']), CL) === null, 'tipo: un barrio sigue sin ofrecerse');
t(TIPOS.casco && TIPOS.casco.cat === 'monumento', 'tipos: existe «casco» (casco antiguo)');
t(descripcion(F('X', ['Q20'], {}), 'casco', 'Salzburgo', CL) === 'Casco antiguo en Salzburgo.', 'descripción: «Casco antiguo en Salzburgo.»', descripcion(F('X', ['Q20'], {}), 'casco', 'Salzburgo', CL));

t(TIPOS.estadio.fama >= 3 && TIPOS.estadio.tope <= 2, 'tipos: un estadio necesita mucha más fama que una plaza y no hay más de 2 por ciudad', [TIPOS.estadio.fama, TIPOS.estadio.tope]);
r = elegir([F('Campo de Fútbol de Vallecas', ['Q10'], { q: 'Q90', sl: 30 }), F('Estadio Giuseppe Meazza', ['Q10'], { q: 'Q91', sl: 81, lat: 41 })], ciudad, CL, { minimo: 0 });
t(r.map(x => x.fila.q).join() === 'Q91', 'elegir: un estadio de barrio con 30 idiomas queda afuera; San Siro con 81 entra', r.map(x => x.fila.q));
r = elegir([F('Calle A', ['Q9'], { q: 'Q70', sl: 22 }), F('Calle B', ['Q9'], { q: 'Q71', sl: 18, lat: 41 })], ciudad, CL, { minimo: 0 });
t(r.map(x => x.fila.q).join() === 'Q70', 'elegir: una calle necesita el doble de fama que una plaza (22 sí, 18 no, con mínimo 10)', r.map(x => x.fila.q));
r = elegir([mk(1, 50), mk(2, 8), F('Estadio X', ['Q10'], { q: 'Q80', sl: 9, lat: 42 }), F('Calle X', ['Q9'], { q: 'Q81', sl: 9, lat: 43 }), mk(7, 7)], ciudad, CL, { minimo: 4 });
t(r.map(x => x.fila.q).join() === 'Q1,Q2,Q7', 'elegir: para completar el mínimo de una ciudad chica no se usan estadios ni calles que no llegan', r.map(x => x.fila.q));
r = elegir(filas, ciudad, CL, { minimo: 0, excluir: ['Q1'] });
t(!r.some(x => x.fila.q === 'Q1') && r.length === 2, 'elegir: se puede excluir un lugar por su número de Wikidata (lo que se revisó a mano y no sirve)', r.map(x => x.fila.q));
r = elegir([F('Altstadt', ['Q20'], { q: 'Q95', sl: 21 }), F('Altstadt vieja', ['Q20'], { q: 'Q96', sl: 12, lat: 41 })], ciudad, CL, { minimo: 0 });
t(r.length === 1 && r[0].fila.q === 'Q95', 'elegir: un solo casco antiguo por ciudad (el más famoso)', r.map(x => x.fila.q));
const cand = ARMAR.candidatos ? ARMAR.candidatos([mk(1, 10), mk(2, 50), mk(3, 30, ['Q4']), mk(4, 20)], CL, 2) : null;
t(cand && cand.map(f => f.q).join() === 'Q2,Q4', 'candidatos: para pedirle horarios a OpenStreetMap solo se usan los visitables más famosos (el metro no, y con tope)', cand && cand.map(f => f.q));

done();
