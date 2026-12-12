// v57 · Importador de lugares: las piezas que trabajan sin internet (horarios de OpenStreetMap, estimaciones, elección y unión con los lugares escritos a mano).
import { t, done } from './fakeenv.mjs';
import { parseHorario, parseCobro } from '../../scripts/importador/horario.mjs';
import { normalizar, mayuscula, tipoDe, estimar, elegir, fusionar, aFila, descripcion, limpiarNombre, TIPOS } from '../../scripts/importador/armar.mjs';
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
r = elegir([F('Estadio de afuera', ['Q10'], { q: 'Q92', sl: 41 }), F('Estadio famoso', ['Q10'], { q: 'Q93', sl: 70, lat: 41 })], { ...ciudad, minSl: 5 }, CL, { minimo: 0 });
t(r.map(x => x.fila.q).join() === 'Q93', 'elegir: en una ciudad chica (mínimo 5) un estadio con 41 idiomas tampoco entra: los estadios piden un mínimo propio (Red Bull Arena, en Salzburgo, se colaba)', r.map(x => x.fila.q));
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

// ---------- segunda vuelta con los datos de las 13 ciudades ----------
Object.assign(CL, {
  Q23: { es: 'bolsa de valores', tops: ['Q37654'] },     // llega a «mercado» por herencia: no es un mercado para visitar
  Q24: { es: 'banco', tops: [] },
  Q25: { es: 'mercado cubierto', tops: ['Q330284'] },
});
t(tipoDe(F('Euronext Lisboa', ['Q11691']), { ...CL, Q11691: { es: 'bolsa de valores', tops: ['Q37654'] } }) === null, 'tipo: una bolsa de valores no es un mercado para comprar (Euronext Lisboa, Börse München, Bolsa de Barcelona se colaban)', tipoDe(F('Euronext Lisboa', ['Q11691']), { ...CL, Q11691: { es: 'bolsa de valores', tops: ['Q37654'] } }));
t(tipoDe(F('BayernLB', ['Q896525', 'Q16']), { ...CL, Q896525: { es: 'Landesbank', tops: [] } }) === null, 'tipo: un banco no se ofrece aunque figure también como «atracción»');
t(tipoDe(F('La Boquería', ['Q25']), CL) === 'comprar', 'tipo: un mercado cubierto sí es un lugar de compras');
t(limpiarNombre('Iglesia de San Moisès (Venecia)', ['Venecia', 'Venice', 'Venezia']) === 'Iglesia de San Moisès', 'nombre: se saca la aclaración «(Venecia)» cuando es la ciudad (ya se sabe)');
t(limpiarNombre('Bürgersaal (Munich)', ['Múnich', 'Munich']) === 'Bürgersaal' && limpiarNombre('Basílica de San Lorenzo (Milán)', ['Milán']) === 'Basílica de San Lorenzo', 'nombre: también con el nombre en otro idioma o sin tilde');
t(limpiarNombre('Puente (Rialto)', ['Venecia']) === 'Puente (Rialto)' && limpiarNombre('Plaza Mayor', ['Madrid']) === 'Plaza Mayor', 'nombre: una aclaración que no es la ciudad se deja');
const chica = { ...ciudad, minSl: 5, tope: 40 };
const iglesias = Array.from({ length: 30 }, (_, i) => F('Iglesia ' + i, ['Q3'], { q: 'Q' + (300 + i), sl: 60 - i, lat: 41 + i * 0.01 }));
r = elegir(iglesias, chica, CL, { minimo: 0 });
t(r.length === Math.round(TIPOS.iglesia.tope * 40 / 120), 'elegir: en una ciudad chica los topes por tipo se reducen en proporción (si no, Niza sería casi puras iglesias)', [r.length, Math.round(TIPOS.iglesia.tope * 40 / 120)]);
r = elegir(iglesias, ciudad, CL, { minimo: 0 });
t(r.length === TIPOS.iglesia.tope, 'elegir: en una ciudad grande vale el tope entero', r.length);
t(TIPOS.colina.tope <= 3 && TIPOS.plaza.tope <= 14, 'tipos: pocas colinas y no más de 14 plazas por ciudad', [TIPOS.colina.tope, TIPOS.plaza.tope]);
const fCasco = { fila: F('Historisches Zentrum der Stadt Salzburg', ['Q20'], { q: 'Q1621046', es: undefined, desEs: undefined, en: 'Historic_Centre_of_the_City_of_Salzburg' }), tipo: 'casco' };
t(genPlaces([aFila(fCasco, { id: 'salzburgo', nombre: 'Salzburgo', fx: 1 }, CL, null)])[0].name === 'Casco antiguo de Salzburgo', 'nombre: el casco antiguo sin nombre en español se llama «Casco antiguo de <ciudad>»');
const fCasco2 = { fila: F('Distrito de Ciutat Vella', ['Q20'], { q: 'Q941385', es: 'Ciutat_Vella_(Barcelona)' }), tipo: 'casco' };
t(genPlaces([aFila(fCasco2, { id: 'barcelona', nombre: 'Barcelona', fx: 1 }, CL, null)])[0].name === 'Distrito de Ciutat Vella', 'nombre: …pero si tiene nombre en español (artículo en es.wikipedia) se queda como está');
const fSuf = genPlaces([aFila({ fila: F('Iglesia de San Moisès (Venecia)', ['Q3'], { q: 'Q77' }), tipo: 'iglesia' }, { id: 'venecia', nombre: 'Venecia', alias: ['Venecia', 'Venice'], fx: 1 }, CL, null)])[0];
t(fSuf.name === 'Iglesia de San Moisès', 'compacto: el nombre sale sin «(Venecia)»', fSuf.name);

// ---------- lo que ya no existe o todavía no existe ----------
t(tipoDe(F('Museum Witt', ['Q1'], { desEn: 'former museum in Germany' }), CL) === null, 'tipo: un «antiguo museo» (ya no existe) no se ofrece', tipoDe(F('Museum Witt', ['Q1'], { desEn: 'former museum in Germany' }), CL));
t(tipoDe(F('Casa Parda', ['Q2'], { desEs: 'edificio desaparecido de Múnich' }), CL) === null, 'tipo: ni lo «desaparecido» (descripción en español)');
t(tipoDe(F('Tercera Travesía', ['Q8'], { desEn: 'proposed bridge in Lisbon' }), CL) === null, 'tipo: ni lo que está proyectado y no existe');
t(tipoDe(F('Museo del Prado', ['Q1'], { desEn: 'art museum in Madrid, Spain' }), CL) === 'museo', 'tipo: (control) un museo con descripción normal sigue');
t(tipoDe(F('Palacio Real', ['Q2'], { desEs: 'palacio antiguo de los reyes' }), CL) === 'palacio', 'tipo: (control) «antiguo» en medio de la descripción no cuenta, solo al principio');

// ---------- murallas y fortificaciones no son castillos; el orden de importancia pesa por tipo ----------
Object.assign(CL, {
  Q26: { es: 'fortificación fronteriza', tops: ['Q57821'] },
  Q27: { es: 'fortaleza', tops: ['Q57831', 'Q57821'] },
  Q28: { es: 'torre fortificada', tops: ['Q12518', 'Q57821'] },
});
t(tipoDe(F('Muro de Berlín', ['Q26']), CL) === 'muralla', 'tipo: el Muro de Berlín (una fortificación, no un castillo) → muralla: gratis y siempre abierto', tipoDe(F('Muro de Berlín', ['Q26']), CL));
t(tipoDe(F('Fortaleza de Hohensalzburg', ['Q27']), CL) === 'castillo', 'tipo: una fortaleza sí es castillo');
t(tipoDe(F('Daliborka', ['Q28']), CL) === 'torre', 'tipo: una torre fortificada es torre');
t(TIPOS.muralla && TIPOS.muralla.price === 0 && TIPOS.muralla.open === '00:00' && TIPOS.muralla.cat === 'monumento', 'tipos: «muralla» no cuesta nada y está siempre abierta');
t(TIPOS.puente.tope <= 6, 'tipos: no más de 6 puentes por ciudad (Praga tenía 8 puentes de ruta)', TIPOS.puente.tope);
t(Object.values(TIPOS).every(x => x.peso > 0 && x.peso <= 1.6), 'tipos: todos tienen un peso de importancia');
r = elegir([F('Estadio Meazza', ['Q10'], { q: 'Q110', sl: 81, lat: 41 }), F('La Scala', ['Q16'], { q: 'Q111', sl: 74, lat: 41.1 }), F('Castillo Sforzesco', ['Q15'], { q: 'Q112', sl: 44, lat: 41.2 }), F('Catedral', ['Q3'], { q: 'Q113', sl: 78, lat: 41.3 })], ciudad, CL, { minimo: 0 });
t(r.map(x => x.fila.q).join() === 'Q113,Q112,Q111,Q110' || r.map(x => x.fila.q).join() === 'Q113,Q111,Q112,Q110', 'elegir: el orden de importancia pesa por tipo (la catedral y el castillo van antes que el estadio, aunque el estadio tenga más idiomas)', r.map(x => x.fila.q));
const cat1 = elegir([F('Estadio Meazza', ['Q10'], { q: 'Q110', sl: 81, lat: 41 }), F('Castillo Sforzesco', ['Q15'], { q: 'Q112', sl: 44, lat: 41.2 })], ciudad, CL, { minimo: 0 });
t(cat1[0].fila.q === 'Q112', 'elegir: un castillo con 44 idiomas va antes que un estadio con 81', cat1.map(x => x.fila.q));

// ---------- hoteles, rascacielos e instituciones no son lugares para visitar; las esculturas sueltas tampoco ----------
t(tipoDe(F('Hotel Danieli', ['Q2'], { desEn: 'hotel' }), CL) === null && tipoDe(F('Hyatt Regency', ['Q16'], { desEs: 'hotel rascacielos en París, Francia' }), CL) === null, 'tipo: un hotel no se ofrece aunque sea famoso o figure como palacio/atracción', [tipoDe(F('Hotel Danieli', ['Q2'], { desEn: 'hotel' }), CL), tipoDe(F('Hyatt Regency', ['Q16'], { desEs: 'hotel rascacielos en París, Francia' }), CL)]);
t(tipoDe(F('Torre A2A', ['Q4989906'], { desEn: 'skyscraper in Milan' }), { Q4989906: { es: 'monumento', tops: ['Q4989906'] } }) === null, 'tipo: ni un rascacielos');
t(tipoDe(F('Museos Estatales', ['Q1'], { desEn: 'group of institutions in Berlin, Germany' }), CL) === null, 'tipo: ni un grupo de instituciones');
t(tipoDe(F('Hotel de Ville', ['Q2'], { desEs: 'ayuntamiento de París' }), CL) === 'palacio', 'tipo: (control) un «Hôtel de Ville» que es el ayuntamiento sigue (la descripción no empieza con hotel)');
t(!TIPOS.escultura && tipoDe(F('La Piedad', ['Q860861'], {}), { Q860861: { es: 'escultura', tops: ['Q860861'] } }) === null, 'tipo: una escultura suelta no se ofrece (la Piedad, el Laocoonte o la Victoria de Samotracia están dentro de un museo o una iglesia)');

// ---------- un parque arqueológico con nombre de ruina (termas, foro, anfiteatro) es ruinas, no parque ----------
Object.assign(CL, { Q60: { es: 'parque arqueológico', tops: ['Q22698', 'Q839954'] } });
t(tipoDe(F('Termas de Caracalla', ['Q60']), CL) === 'ruinas', 'tipo: las Termas de Caracalla (parque + sitio arqueológico) son ruinas', tipoDe(F('Termas de Caracalla', ['Q60']), CL));
t(tipoDe(F('Foro de Trajano', ['Q60']), CL) === 'ruinas' && tipoDe(F('Anfiteatro de Pompeya', ['Q60']), CL) === 'ruinas', 'tipo: un foro o un anfiteatro también');
t(tipoDe(F('Parque de los Príncipes', ['Q60']), CL) === 'parque', 'tipo: (control) un parque sin nombre de ruina sigue siendo parque');

// ---------- los teatros no sirven para completar la lista (Venecia y Milán tienen teatros históricos que ya no funcionan) ----------
t(TIPOS.teatro.relleno === false, 'tipos: un teatro solo entra si pasa el piso de idiomas; nunca para completar hasta el tope');
const chico = { id: 'x', minSl: 10, tope: 120 };
r = elegir([F('Teatro Viejo', ['Q10'], { q: 'Q900', sl: 9 }), F('Iglesia Chica', ['Q3'], { q: 'Q901', sl: 8 })].map(f => ({ ...f, clases: f.clases })), chico, { ...CL, Q10: { es: 'teatro', tops: ['Q24354'] } }, { minimo: 5 });
t(!r.some(x => x.fila.q === 'Q900'), 'elegir: un teatro por debajo del piso no se usa de relleno', r.map(x => x.fila.q));

// ---------- un museo que también es «monumento» (edificio neoclásico, etc.) es un museo ----------
t(tipoDe(F('Gliptoteca de Múnich', ['Q1', 'Q11']), CL) === 'museo', 'tipo: una clase de museo + «monumento» genérico → museo (la Gliptoteca)', tipoDe(F('Gliptoteca de Múnich', ['Q1', 'Q11']), CL));
t(tipoDe(F('Palacio Real de Madrid', ['Q2', 'Q17']), CL) === 'palacio', 'tipo: (control) palacio + museo sigue siendo palacio');
t(tipoDe(F('Monumento a la Paz', ['Q11']), CL) === 'monumento', 'tipo: (control) un monumento que no es museo sigue siendo monumento');

// ---------- ...salvo que el nombre diga que es un memorial: ahí es un monumento aunque tenga un centro de visitantes ----------
t(['Gedenkstätte Berliner Mauer', 'Memoriale della Shoah', 'Národní památník na Vítkově', 'Memorial de Auschwitz', 'Mémorial de la Shoah', 'Denkmal für die ermordeten Juden'].every(n => tipoDe(F(n, ['Q1', 'Q11']), CL) === 'monumento'), 'tipo: un memorial con museo (nombre de memorial) → monumento', ['Gedenkstätte Berliner Mauer', 'Memoriale della Shoah', 'Národní památník na Vítkově'].map(n => tipoDe(F(n, ['Q1', 'Q11']), CL)));
t(tipoDe(F('Gliptoteca de Múnich', ['Q1', 'Q11']), CL) === 'museo' && tipoDe(F('Palacio de Velázquez', ['Q1', 'Q11']), CL) === 'museo', 'tipo: (control) la Gliptoteca y el Palacio de Velázquez siguen siendo museos');

// ---------- v58 · 63 ciudades: monedas distintas del euro, nivel de precios y etapa «clases» acumulativa ----------
const { CIUDADES, monedaDe } = await import('../../scripts/importador/ciudades.mjs');
const { clasesFaltantes, unirClases } = await import('../../scripts/importador/descargar.mjs');
t(CIUDADES.length === 63 && new Set(CIUDADES.map(c => c.id)).size === 63, 'ciudades: son 63 y ninguna se repite', CIUDADES.length);
const malasC = CIUDADES.filter(c => !(/^[a-z]+$/.test(c.id) && c.nombre && c.lng > -25 && c.lng < 30 && c.lat > 34 && c.lat < 66 && c.km >= 2 && c.km <= 12 && typeof c.lang === 'string' && /^[a-z]{2}$/.test(c.lang) && Array.isArray(c.alias) && c.alias.includes(c.nombre) && c.dl >= 3 && c.minSl >= c.dl && [40, 50, 120].includes(c.tope) && Array.isArray(c.excluir) && (c.nivel === undefined || (c.nivel >= 0.4 && c.nivel <= 2))));
t(malasC.length === 0, 'ciudades: cada una trae centro en Europa, radio de 2 a 12 km, idioma, alias con su nombre, pisos de idiomas coherentes, tope y nivel de precios razonable', malasC.map(c => c.id));
t(CIUDADES.filter(c => c.existente).map(c => c.id).sort().join() === 'barcelona,berlin,lisboa,londres,madrid,munich,paris,praga,roma,venecia,viena', 'ciudades: las que ya tenían lugares escritos a mano (incluida Londres) están marcadas', CIUDADES.filter(c => c.existente).map(c => c.id).join());
const gen2 = CIUDADES.filter(c => !c.existente).map(c => c.id).sort().join(), id13 = ['milan', 'niza', 'salzburgo'];
t(id13.every(i => gen2.split(',').includes(i)) && CIUDADES.filter(c => c.tope >= 100).length >= 35, 'ciudades: Milán, Niza y Salzburgo siguen sin lugares a mano y hay unas 35 o más ciudades grandes (tope 120)');
t(eq(monedaDe(CIUDADES.find(c => c.id === 'praga')), { moneda: 'CZK', fx: 25, aEur: 0 }), 'moneda: Praga sigue en coronas con el mismo factor (nada cambia en las ciudades que ya estaban)', monedaDe(CIUDADES.find(c => c.id === 'praga')));
t(['madrid', 'barcelona', 'berlin', 'munich', 'roma', 'milan', 'venecia', 'lisboa', 'paris', 'niza', 'viena', 'salzburgo'].every(i => eq(monedaDe(CIUDADES.find(c => c.id === i)), { moneda: 'EUR', fx: 1, aEur: 0 })), 'moneda: las 12 ciudades de euros de la v57 siguen con precio base 1 (no se mueve ningún precio ya publicado)');
const mB = monedaDe(CIUDADES.find(c => c.id === 'budapest')), mZ = monedaDe(CIUDADES.find(c => c.id === 'zurich')), mL = monedaDe(CIUDADES.find(c => c.id === 'londres')), mE = monedaDe(CIUDADES.find(c => c.id === 'edimburgo')), mD = monedaDe(CIUDADES.find(c => c.id === 'dubrovnik'));
t(mB.moneda === 'HUF' && mB.aEur > 0 && mB.fx === 0.8, 'moneda: Budapest lee forintes, los pasa a euros y su nivel de precios es 0,8', mB);
t(mZ.moneda === 'CHF' && mZ.aEur > 1 && mZ.fx === 1.6, 'moneda: Zúrich lee francos suizos (valen más que el euro) y es de las más caras', mZ);
t(mL.moneda === 'GBP' && mE.moneda === 'GBP' && mL.aEur === 0 && Math.abs(mL.fx - 0.85 * 1.1) < 1e-9 && mE.fx === mL.fx, 'moneda: Londres y Edimburgo van en libras (sin pasar por euros) con nivel 1,1', [mL, mE]);
t(mD.moneda === 'EUR' && mD.aEur === 0 && mD.fx === 1.4, 'moneda: Dubrovnik (Croacia usa el euro) va en euros con nivel 1,4', mD);
t(CIUDADES.every(c => { const m = monedaDe(c); return m.fx > 0 && m.aEur >= 0 && (m.aEur > 0) === !['EUR', 'GBP', 'CZK'].includes(m.moneda); }), 'moneda: todo lo que no es euro, libra ni corona se pasa a euros con un cambio aproximado (y solo eso)', CIUDADES.filter(c => (monedaDe(c).aEur > 0) === ['EUR', 'GBP', 'CZK'].includes(monedaDe(c).moneda)).map(c => c.id));

t(eq(parseCobro({ fee: 'yes', charge: '2800 HUF' }, 'HUF'), { ticket: true, price: 2800 }) && eq(parseCobro({ fee: 'yes', charge: '4000 Ft' }, 'HUF'), { ticket: true, price: 4000 }), 'cobro: forintes (HUF o Ft)');
t(eq(parseCobro({ fee: 'yes', charge: '60 zł' }, 'PLN'), { ticket: true, price: 60 }) && eq(parseCobro({ fee: 'yes', charge: 'PLN 25' }, 'PLN'), { ticket: true, price: 25 }), 'cobro: eslotis (zł o PLN)');
t(eq(parseCobro({ fee: 'yes', charge: 'CHF 25' }, 'CHF'), { ticket: true, price: 25 }) && eq(parseCobro({ fee: 'yes', charge: '120 kr' }, 'NOK'), { ticket: true, price: 120 }) && eq(parseCobro({ fee: 'yes', charge: '95 SEK' }, 'SEK'), { ticket: true, price: 95 }) && eq(parseCobro({ fee: 'yes', charge: '110 DKK' }, 'DKK'), { ticket: true, price: 110 }), 'cobro: francos suizos y coronas noruegas, suecas y danesas');
t(eq(parseCobro({ fee: 'yes', charge: '12 EUR' }, 'HUF'), { ticket: true, price: null }) && eq(parseCobro({ fee: 'yes', charge: '9 USD' }, 'TRY'), { ticket: true, price: null }), 'cobro: un monto en otra moneda que la local no se toma como si fuera local (queda desconocido)');
t(eq(parseCobro({ fee: 'yes', charge: '150 ₺' }, 'TRY'), { ticket: true, price: 150 }) && eq(parseCobro({ fee: 'yes', charge: '40 lei' }, 'RON'), { ticket: true, price: 40 }) && eq(parseCobro({ fee: 'yes', charge: '10 KM' }, 'BAM'), { ticket: true, price: 10 }), 'cobro: liras turcas, lei rumanos y marcos bosnios');

const lugarOk = { fila: F('Castillo de Buda', ['Q2']), tipo: 'castillo' };
const cb = { id: 'budapest', nombre: 'Budapest', ...monedaDe(CIUDADES.find(c => c.id === 'budapest')) };
const rB = aFila(lugarOk, cb, CL, [{ t: { opening_hours: 'Tu-Su 10:00-18:00', fee: 'yes', charge: '4000 HUF' } }]);
t(rB[10] === 10 && /p/.test(rB[12]) && !/h/.test(rB[12]), 'importar: 4000 forintes se guardan como 10 € y el precio queda marcado como estimado (el cambio es aproximado)', rB);
t(aFila(lugarOk, cb, CL, [{ t: { fee: 'yes', charge: '100 HUF' } }])[10] === 1, 'importar: un cobro chiquito nunca se vuelve gratis por el redondeo (mínimo 1 €)');
const rG = aFila(lugarOk, cb, CL, [{ t: { fee: 'no' } }]);
t(rG[10] === 0 && !/p/.test(rG[12]), 'importar: «fee=no» sigue siendo gratis y seguro (sin marca de estimado)', rG);
const rS = aFila(lugarOk, cb, CL, null);
t(rS[10] === Math.round(TIPOS.castillo.price * 0.8) && /h/.test(rS[12]) && /p/.test(rS[12]), 'importar: sin datos de OpenStreetMap el precio es el del tipo por el nivel de la ciudad (Budapest 0,8)', rS[10]);
const rM = aFila(lugarOk, { id: 'madrid', nombre: 'Madrid', fx: 1, moneda: 'EUR' }, CL, [{ t: { fee: 'yes', charge: '12 EUR' } }]);
t(rM[10] === 12 && !/p/.test(rM[12]), 'importar: (control) en euros el monto de OpenStreetMap se usa tal cual y no queda como estimado', rM);

const previo = { clases: { Q1: { es: 'museo', en: 'museum', tops: ['Q33506'] }, Q2: { es: 'sin madre', en: 'x', tops: [] } }, cuenta: { Q1: 5, Q2: 1 } };
t(eq(clasesFaltantes(['Q1', 'Q3', 'Q2', 'Q4'], previo), ['Q3', 'Q4']), 'clases: solo se consultan las que todavía no se conocen (también las que ya se consultaron y no tienen madre)', clasesFaltantes(['Q1', 'Q3', 'Q2', 'Q4'], previo));
t(clasesFaltantes(['Q1', 'Q2'], null).length === 2 && clasesFaltantes(['Q1'], { clases: {} }).length === 1 && clasesFaltantes([], previo).length === 0, 'clases: sin archivo previo se consultan todas; sin clases nuevas, ninguna');
const unido = unirClases(previo, { Q3: { es: 'castillo', en: 'castle', tops: ['Q23413'] }, Q1: { es: 'OTRO', en: 'x', tops: ['Q9'] } }, { Q1: 2, Q3: 4 });
t(unido.clases.Q1.es === 'museo' && eq(unido.clases.Q1.tops, ['Q33506']) && unido.clases.Q3.es === 'castillo' && eq(unido.clases.Q2, previo.clases.Q2), 'clases: lo que ya se sabía no cambia aunque llegue otro dato (así las ciudades ya publicadas quedan igual) y lo nuevo se suma');
t(unido.cuenta.Q1 === 7 && unido.cuenta.Q3 === 4 && unido.cuenta.Q2 === 1 && unido.tops.length > 5, 'clases: el conteo se acumula y se conservan las clases madre', unido.cuenta);
t(unirClases(null, { Q3: { es: 'x', en: 'y', tops: [] } }, { Q3: 1 }).clases.Q3.es === 'x', 'clases: sin archivo previo se arranca de lo nuevo');

done();
