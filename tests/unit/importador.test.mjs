// v57 · Importador de lugares: las piezas que trabajan sin internet (horarios de OpenStreetMap, estimaciones, elección y unión con los lugares escritos a mano).
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
import { parseHorario, parseCobro } from '../../scripts/importador/horario.mjs';
import { normalizar, mayuscula, tipoDe, estimar, elegir, fusionar, aFila, descripcion, limpiarNombre, elementoOsm, acotarVisita, aplicarCoord, TIPOS } from '../../scripts/importador/armar.mjs';
import { genPlaces } from '../../src/data/make.js';
import { COTIZACION } from '../../src/data/monedas.js';   // v58.7: la cotización de referencia que usan los precios estimados
import { CAT } from '../support/catalogo.mjs';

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
// v58.69: la mañana en una regla y la tarde en otra. Para la norma de OpenStreetMap la segunda reemplaza a la primera, pero quien lo cargó quiso decir las dos (la iglesia del Carmen de Faro, el
// Museo Zuloaga de Segovia, el Arqueológico de Split, el Ayuntamiento de Rothenburg): quedaban como si abrieran recién a las 14, 15 o 16, y el armado no propone solo lo que abre tan tarde.
{
  const es = (s, open, close, closed, que) => t(eq(H(s), { open, close, closed }), 'horario real: ' + que, H(s));
  es('Mo-Sa 10:00-13:00; Mo-Fr 15:00-17:30', '10:00', '13:00', [0], 'la mañana de lunes a sábado y la tarde de lunes a viernes → la mañana, que vale todos los días que abre');
  es('Tu-Su 10:00-14:00; Tu-Sa 16:00-20:00', '10:00', '14:00', [1], 'igual si es el domingo el que abre solo de mañana');
  es('Mo-Fr 15:00-17:30; Mo-Sa 10:00-13:00', '10:00', '13:00', [0], 'y en el otro orden');
  es('Mo,Tu,Th 09:00-12:00, Tu 14:00-16:00, Th 14:00-18:00', '09:00', '12:00', [0, 3, 5, 6], 'separado con comas, cada tarde con su hora');
  es('Mo-Fr 09:00-12:00; Mo-Fr 12:00-18:00', '09:00', '18:00', [0, 6], 'dos tramos seguidos de los mismos días son el día entero, como si estuvieran en una sola regla');
  es('Jun-Sep: Mo-Su 10:30-18:00;Oct-May: We-Mo 10:00-12:00;Oct-May: We-Mo 14:00-17:00', '10:30', '17:00', [], 'también dentro de una temporada');
  // lo que no cambia: si se pisan, la segunda reemplaza; «off» reemplaza; y una temporada con otras horas no se suma a las del resto del año (puede ser que en verano abra solo de tarde)
  es('Mo-Su 09:00-18:00; Sa 10:00-14:00', '10:00', '14:00', [], 'si las horas se pisan, la segunda regla reemplaza a la primera, como siempre');
  es('Mo-Su 09:00-17:00; Fr 18:00-22:00', '09:00', '17:00', [], 'una noche suelta no cambia el horario de la semana');
  es('Mo-Sa 10:00-13:00; Mo off; Mo 15:00-18:00', '10:00', '13:00', [0], 'un «off» en el medio borra lo anterior de ese día');
  t(H('Mo-Su 10:00-13:00; Jun-Sep: Mo-Su 15:00-20:00') === null && H('Apr-Oct: Mo-Sa 10:00-13:00; Nov-Mar: Mo-Sa 15:00-18:00') === null, 'horario real: dos temporadas sin horas en común siguen sin dar un horario para todo el año', [H('Mo-Su 10:00-13:00; Jun-Sep: Mo-Su 15:00-20:00'), H('Apr-Oct: Mo-Sa 10:00-13:00; Nov-Mar: Mo-Sa 15:00-18:00')]);
}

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
t(tipoDe(F('Estación de Sol', ['Q1', 'Q4']), CL) === null, 'tipo: lo que es también estación de metro o universidad se descarta aunque tenga otra clase visitable (salvo que el nombre diga qué edificio es, v57.1)');
t(tipoDe(F('Museo del Metro', ['Q1', 'Q4']), CL) === 'museo', 'tipo: …un museo dentro de una estación sí, si el nombre dice «museo» (v57.1)', tipoDe(F('Museo del Metro', ['Q1', 'Q4']), CL));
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
// v58.69 · La causa de que el Reina Sofía estuviera dos veces: el artículo escrito a mano («Museo_Reina_Sofía») es una redirección y no se parece al título de Wikidata, y el nombre corto no está
// de corrido dentro del largo. Con el número de Wikidata de lo escrito a mano (lo baja la etapa «relaciones»: raw/rel/<ciudad>.json, «mano») se reconoce igual.
const manoR = [{ id: 'm-reina', name: 'Museo Reina Sofía', wiki: 'Museo_Reina_Sofía', lat: 40.4080, lng: -3.6946 }, { id: 'm-cristal', name: 'Palacio de Cristal', wiki: 'Palacio_de_Cristal', lat: 40.4136, lng: -3.6820 }];
const impR = [
  { fila: F('Museo Nacional Centro de Arte Reina Sofía', ['Q1'], { q: 'Q460889', en: 'Museo_Nacional_Centro_de_Arte_Reina_Sofía', lat: 40.4079, lng: -3.6945 }), tipo: 'museo' },
  { fila: F('Palacio de Velázquez', ['Q2'], { q: 'Q9053187', en: 'Palacio_de_Velázquez', lat: 40.4153, lng: -3.6816 }), tipo: 'palacio' },
];
t(fusionar(impR, manoR).nuevos.length === 2, '(control) unir: sin el número, el Reina Sofía entraría dos veces', fusionar(impR, manoR).nuevos.map(x => x.fila.q));
const fr = fusionar(impR, manoR, { numeros: { 'm-reina': 'Q460889', 'm-cristal': null } });
t(fr.nuevos.map(x => x.fila.q).join() === 'Q9053187' && fr.repetidos.map(x => x.fila.q + '=' + x.con).join() === 'Q460889=m-reina' && fr.anotar.length === 0, 'unir: con el número de Wikidata de lo escrito a mano se reconoce aunque el título y el nombre sean otros', [fr.nuevos.map(x => x.fila.q), fr.repetidos.map(x => x.con)]);
// Lo ya publicado no se saca nunca solo (los viajes guardados apuntan a su número): queda, y se avisa para anotarlo en scripts/repetidos/lista.mjs
const fp = fusionar(impR, manoR, { numeros: { 'm-reina': 'Q460889' }, publicados: new Set(['Q460889', 'Q9053187']) });
t(fp.nuevos.map(x => x.fila.q).join() === 'Q460889,Q9053187' && fp.repetidos.length === 0 && fp.anotar.map(x => x.fila.q + '=' + x.con).join() === 'Q460889=m-reina', 'unir: uno que ya está publicado no se saca; se avisa con cuál se repite', [fp.nuevos.map(x => x.fila.q), fp.anotar.map(x => x.con)]);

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
// v57.1 · a veces el «español» de Wikidata es una copia del inglés («cultural property in Seville, Spain»): no se muestra en inglés
t(descripcion(F('X', ['Q2'], { desEs: 'cultural property in Seville, Spain', desEn: 'cultural property in Seville, Spain' }), 'palacio', 'Sevilla', CL) === 'Palacio en Sevilla.', 'descripción: si la «española» es igual a la inglesa, es inglés y se usa la frase armada', descripcion(F('X', ['Q2'], { desEs: 'cultural property in Seville, Spain', desEn: 'cultural property in Seville, Spain' }), 'palacio', 'Sevilla', CL));
t(descripcion(F('X', ['Q2'], { desEs: 'Cultural Property in Seville, Spain.', desEn: 'cultural property in Seville, Spain' }), 'palacio', 'Sevilla', CL) === 'Palacio en Sevilla.', 'descripción: igual a la inglesa aunque cambien las mayúsculas o el punto final');
t(descripcion(F('X', ['Q2'], { desEs: 'palacio de Salzburgo, Austria', desEn: 'palace in Salzburg, Austria' }), 'palacio', 'Salzburgo', CL) === 'Palacio de Salzburgo, Austria.', 'descripción: si la española es distinta de la inglesa se sigue usando');
t(descripcion(F('X', ['Q2'], { desEs: 'a'.repeat(300) }), 'palacio', 'Roma', CL).length <= 161, 'descripción: se acorta si es larguísima');
// Wikidata a veces escribe el «español» con un «in» inglés en el medio («iglesia in Pisa, Italia»): se lee «en». Un «in» que forma parte del nombre (Santa Maria in Trastevere) no se toca.
t(descripcion(F('X', ['Q2'], { desEs: 'iglesia in Pisa, Italia', desEn: 'church in Pisa, Italy' }), 'iglesia', 'Pisa', CL) === 'Iglesia en Pisa, Italia.', 'descripción: «iglesia in Pisa» se lee «Iglesia en Pisa»');
t(descripcion(F('X', ['Q2'], { desEs: 'basílica menor in Bologna, Italia', desEn: 'minor basilica in Bologna, Italy' }), 'iglesia', 'Bolonia', CL) === 'Basílica menor en Bologna, Italia.', 'descripción: también cuando tiene tildes');
t(descripcion(F('X', ['Q2'], { desEs: 'basílica de Santa Maria in Trastevere, Roma' }), 'iglesia', 'Roma', CL) === 'Basílica de Santa Maria in Trastevere, Roma.', 'descripción: el «in» de un nombre propio (Santa Maria in Trastevere) queda como está');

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

// ---------- v57.1 · 63 ciudades: monedas distintas del euro, nivel de precios y etapa «clases» acumulativa ----------
const { CIUDADES, monedaDe } = await import('../../scripts/importador/ciudades.mjs');
const { clasesFaltantes, unirClases } = await import('../../scripts/importador/descargar.mjs');
t(CIUDADES.length === CAT.ciudades && new Set(CIUDADES.map(c => c.id)).size === CAT.ciudades, `ciudades: son ${CAT.ciudades} y ninguna se repite`, CIUDADES.length);
const malasC = CIUDADES.filter(c => !(/^[a-z]+$/.test(c.id) && c.nombre && c.lng > -25 && c.lng < 30 && c.lat > 34 && c.lat < 71.5 && c.km >= 1.5 && c.km <= 12 && typeof c.lang === 'string' && /^[a-z]{2}$/.test(c.lang) && Array.isArray(c.alias) && (c.alias.includes(c.nombre) || c.alias.some(a => c.nombre.includes(a))) && c.dl >= 3 && c.minSl >= c.dl && [40, 50, 90, 120].includes(c.tope) && Array.isArray(c.excluir) && (c.nivel === undefined || (c.nivel >= 0.4 && c.nivel <= 2))));
t(malasC.length === 0, 'ciudades: cada una trae centro en Europa, radio de 2 a 12 km, idioma, alias con su nombre, pisos de idiomas coherentes, tope y nivel de precios razonable', malasC.map(c => c.id));
t(CIUDADES.filter(c => c.existente).map(c => c.id).sort().join() === 'barcelona,berlin,lisboa,londres,madrid,munich,paris,praga,roma,venecia,viena', 'ciudades: las que ya tenían lugares escritos a mano (incluida Londres) están marcadas', CIUDADES.filter(c => c.existente).map(c => c.id).join());
const gen2 = CIUDADES.filter(c => !c.existente).map(c => c.id).sort().join(), id13 = ['milan', 'niza', 'salzburgo'];
t(id13.every(i => gen2.split(',').includes(i)) && CIUDADES.filter(c => c.tope >= 100).length >= 35, 'ciudades: Milán, Niza y Salzburgo siguen sin lugares a mano y hay unas 35 o más ciudades grandes (tope 120)');
t(eq(monedaDe(CIUDADES.find(c => c.id === 'praga')), { moneda: 'CZK', fx: 25 }), 'moneda: Praga sigue en coronas con el mismo factor (nada cambia en las ciudades que ya estaban)', monedaDe(CIUDADES.find(c => c.id === 'praga')));
t(['madrid', 'barcelona', 'berlin', 'munich', 'roma', 'milan', 'venecia', 'lisboa', 'paris', 'niza', 'viena', 'salzburgo'].every(i => eq(monedaDe(CIUDADES.find(c => c.id === i)), { moneda: 'EUR', fx: 1 })), 'moneda: las 12 ciudades de euros de la v57 siguen con precio base 1 (no se mueve ningún precio ya publicado)');
const mB = monedaDe(CIUDADES.find(c => c.id === 'budapest')), mZ = monedaDe(CIUDADES.find(c => c.id === 'zurich')), mL = monedaDe(CIUDADES.find(c => c.id === 'londres')), mE = monedaDe(CIUDADES.find(c => c.id === 'edimburgo')), mD = monedaDe(CIUDADES.find(c => c.id === 'dubrovnik'));
t(mB.moneda === 'HUF' && mB.aEur === undefined && Math.abs(mB.fx - COTIZACION.tasas.HUF * 0.8) < 1e-9, 'moneda: Budapest lee forintes y los guarda en forintes (v58.7); su factor es la cotización de referencia por su nivel de precios (0,8)', mB);
t(mZ.moneda === 'CHF' && mZ.aEur === undefined && Math.abs(mZ.fx - COTIZACION.tasas.CHF * 1.6) < 1e-9, 'moneda: Zúrich lee francos suizos (valen casi lo mismo que el euro) y es de las más caras (nivel 1,6)', mZ);
t(mL.moneda === 'GBP' && mE.moneda === 'GBP' && Math.abs(mL.fx - 0.85 * 1.1) < 1e-9 && mE.fx === mL.fx, 'moneda: Londres y Edimburgo van en libras (sin pasar por euros) con nivel 1,1', [mL, mE]);
t(mD.moneda === 'EUR' && mD.fx === 1.4, 'moneda: Dubrovnik (Croacia usa el euro) va en euros con nivel 1,4', mD);
t(CIUDADES.every(c => { const m = monedaDe(c); return m.fx > 0 && isFinite(m.fx) && m.aEur === undefined && COTIZACION.tasas[m.moneda] > 0; }), 'moneda: ninguna ciudad se pasa a euros (los montos de OpenStreetMap se guardan en la moneda local) y todas tienen una moneda con cotización de referencia', CIUDADES.filter(c => !(COTIZACION.tasas[monedaDe(c).moneda] > 0)).map(c => c.id));

t(eq(parseCobro({ fee: 'yes', charge: '2800 HUF' }, 'HUF'), { ticket: true, price: 2800 }) && eq(parseCobro({ fee: 'yes', charge: '4000 Ft' }, 'HUF'), { ticket: true, price: 4000 }), 'cobro: forintes (HUF o Ft)');
t(eq(parseCobro({ fee: 'yes', charge: '60 zł' }, 'PLN'), { ticket: true, price: 60 }) && eq(parseCobro({ fee: 'yes', charge: 'PLN 25' }, 'PLN'), { ticket: true, price: 25 }), 'cobro: eslotis (zł o PLN)');
t(eq(parseCobro({ fee: 'yes', charge: 'CHF 25' }, 'CHF'), { ticket: true, price: 25 }) && eq(parseCobro({ fee: 'yes', charge: '120 kr' }, 'NOK'), { ticket: true, price: 120 }) && eq(parseCobro({ fee: 'yes', charge: '95 SEK' }, 'SEK'), { ticket: true, price: 95 }) && eq(parseCobro({ fee: 'yes', charge: '110 DKK' }, 'DKK'), { ticket: true, price: 110 }), 'cobro: francos suizos y coronas noruegas, suecas y danesas');
t(eq(parseCobro({ fee: 'yes', charge: '12 EUR' }, 'HUF'), { ticket: true, price: null }) && eq(parseCobro({ fee: 'yes', charge: '9 USD' }, 'TRY'), { ticket: true, price: null }), 'cobro: un monto en otra moneda que la local no se toma como si fuera local (queda desconocido)');
t(eq(parseCobro({ fee: 'yes', charge: '150 ₺' }, 'TRY'), { ticket: true, price: 150 }) && eq(parseCobro({ fee: 'yes', charge: '40 lei' }, 'RON'), { ticket: true, price: 40 }) && eq(parseCobro({ fee: 'yes', charge: '10 KM' }, 'BAM'), { ticket: true, price: 10 }), 'cobro: liras turcas, lei rumanos y marcos bosnios');

const lugarOk = { fila: F('Castillo de Buda', ['Q2']), tipo: 'castillo' };
const cb = { id: 'budapest', nombre: 'Budapest', ...monedaDe(CIUDADES.find(c => c.id === 'budapest')) };
const rB = aFila(lugarOk, cb, CL, [{ t: { opening_hours: 'Tu-Su 10:00-18:00', fee: 'yes', charge: '4000 HUF' } }]);
t(rB[10] === 4000 && !/p/.test(rB[12]) && !/h/.test(rB[12]), 'importar: 4000 forintes se guardan como 4000 forintes y el precio ya no queda marcado como estimado (no hay cambio de moneda)', rB);
t(aFila(lugarOk, cb, CL, [{ t: { fee: 'yes', charge: '100 HUF' } }])[10] === 100, 'importar: un cobro chiquito se guarda tal cual (no hay redondeo a euros que lo vuelva 0)');
const rG = aFila(lugarOk, cb, CL, [{ t: { fee: 'no' } }]);
t(rG[10] === 0 && !/p/.test(rG[12]), 'importar: «fee=no» sigue siendo gratis y seguro (sin marca de estimado)', rG);
const rS = aFila(lugarOk, cb, CL, null);
t(rS[10] === estimar('castillo', cb.fx).price && rS[10] >= 1000 && /h/.test(rS[12]) && /p/.test(rS[12]), 'importar: sin datos de OpenStreetMap el precio es el del tipo por el nivel y la cotización de la ciudad, en forintes (Budapest)', rS[10]);
const rM = aFila(lugarOk, { id: 'madrid', nombre: 'Madrid', fx: 1, moneda: 'EUR' }, CL, [{ t: { fee: 'yes', charge: '12 EUR' } }]);
t(rM[10] === 12 && !/p/.test(rM[12]), 'importar: (control) en euros el monto de OpenStreetMap se usa tal cual y no queda como estimado', rM);
const ce = { id: 'estambul', nombre: 'Estambul', ...monedaDe(CIUDADES.find(c => c.id === 'estambul')) };
const rPte = aFila({ fila: F('Puente del Bósforo', ['Q2']), tipo: 'puente' }, ce, CL, [{ t: { charge: '59 TL' } }]);
t(rPte[10] === 0 && /p/.test(rPte[12]), 'importar: el cobro de un puente es el peaje de los autos, no una entrada: sigue gratis (marcado como estimado)', rPte);
t(aFila({ fila: F('Calle peatonal', ['Q2']), tipo: 'calle' }, ce, CL, [{ t: { fee: 'yes', charge: '30 TL' } }])[10] === 0, 'importar: lo mismo en una calle');
t(aFila({ fila: F('Torre de Gálata', ['Q2']), tipo: 'torre' }, ce, CL, [{ t: { fee: 'yes', charge: '650 TL' } }])[10] > 0, 'importar: (control) una torre con cobro sí tiene entrada');

const previo = { clases: { Q1: { es: 'museo', en: 'museum', tops: ['Q33506'] }, Q2: { es: 'sin madre', en: 'x', tops: [] } }, cuenta: { Q1: 5, Q2: 1 } };
t(eq(clasesFaltantes(['Q1', 'Q3', 'Q2', 'Q4'], previo), ['Q3', 'Q4']), 'clases: solo se consultan las que todavía no se conocen (también las que ya se consultaron y no tienen madre)', clasesFaltantes(['Q1', 'Q3', 'Q2', 'Q4'], previo));
t(clasesFaltantes(['Q1', 'Q2'], null).length === 2 && clasesFaltantes(['Q1'], { clases: {} }).length === 1 && clasesFaltantes([], previo).length === 0, 'clases: sin archivo previo se consultan todas; sin clases nuevas, ninguna');
const unido = unirClases(previo, { Q3: { es: 'castillo', en: 'castle', tops: ['Q23413'] }, Q1: { es: 'OTRO', en: 'x', tops: ['Q9'] } }, { Q1: 2, Q3: 4 });
t(unido.clases.Q1.es === 'museo' && eq(unido.clases.Q1.tops, ['Q33506']) && unido.clases.Q3.es === 'castillo' && eq(unido.clases.Q2, previo.clases.Q2), 'clases: lo que ya se sabía no cambia aunque llegue otro dato (así las ciudades ya publicadas quedan igual) y lo nuevo se suma');
t(unido.cuenta.Q1 === 7 && unido.cuenta.Q3 === 4 && unido.cuenta.Q2 === 1 && unido.tops.length > 5, 'clases: el conteo se acumula y se conservan las clases madre', unido.cuenta);
t(unirClases(null, { Q3: { es: 'x', en: 'y', tops: [] } }, { Q3: 1 }).clases.Q3.es === 'x', 'clases: sin archivo previo se arranca de lo nuevo');

// ---------- el relleno nunca baja del piso de descarga (dl): sin lugares de pocos idiomas por querer llegar al mínimo ----------
const filasDl = [F('Castillo Grande', ['Q10'], { q: 'Q801', sl: 9 }), F('Capilla Chica', ['Q3'], { q: 'Q802', sl: 4 }), F('Iglesia Rara', ['Q3'], { q: 'Q803', sl: 3 })];
const clDl = { ...CL, Q10: { es: 'castillo', tops: ['Q23413'] } };
const conDl = elegir(filasDl, { id: 'x', minSl: 6, dl: 4, tope: 50 }, clDl, { minimo: 30 }).map(x => x.fila.q);
const sinDl = elegir(filasDl, { id: 'x', minSl: 6, tope: 50 }, clDl, { minimo: 30 }).map(x => x.fila.q);
t(conDl.includes('Q801') && conDl.includes('Q802') && !conDl.includes('Q803'), 'elegir: con piso de descarga 4, el relleno usa los de 4 idiomas pero nunca los de 3', conDl);
t(sinDl.includes('Q803'), 'elegir: (control) sin piso de descarga todo vale para llegar al mínimo, como hasta la v57', sinDl);

// ---------- v57.1 · lo que se caía con las 50 ciudades nuevas (Partenón, Reales Alcázares, Castillo de Edimburgo, Parlamento de Budapest…) ----------
const CL58 = {
  ...CL,
  Q501: { es: 'templo griego', tops: ['Q44539', 'Q839954', 'Q1370598'] },
  Q502: { es: 'fortaleza', tops: ['Q23413', 'Q57831'] },
  Q503: { es: 'palacio imperial romano', tops: ['Q16560', 'Q109607', 'Q839954'] },
  Q504: { es: 'villa romana', tops: ['Q839954'] },
  Q505: { es: 'acrópolis', tops: ['Q839954', 'Q57821', 'Q515', 'Q486972'] },                 // clase «mixta»: es ruina y fortificación, pero Wikidata la hace colgar también de «ciudad»
  Q506: { es: 'sitio arqueológico de la antigua Grecia', tops: ['Q839954'] },
  Q507: { es: 'ciudad antigua', tops: ['Q515', 'Q486972'] },                                  // clase «pura»: dice que ES una ciudad
  Q508: { es: 'estructura arquitectónica desaparecida', tops: [] },
  Q509: { es: 'alcázar', tops: ['Q16560', 'Q23413', 'Q57821', 'Q515', 'Q486972'] },
  Q510: { es: 'sede episcopal', tops: ['Q486972'] },
  Q511: { es: 'catedral católica', tops: ['Q16970', 'Q2977', 'Q44539', 'Q1370598'] },
  Q512: { es: 'universidad pública', tops: ['Q3918'] },
  Q513: { es: 'escuela militar', tops: ['Q3914'] },
  Q514: { es: 'estación de ferrocarril', tops: ['Q55488'] },
  Q515: { es: 'sitio de patrimonio cultural', tops: ['Q358'] },
  Q516: { es: 'barrio', tops: ['Q123705', 'Q486972'] },
  Q517: { es: 'Kontor', tops: ['Q330284', 'Q486972'] },                                       // mixta: tiene algo de mercado y de «asentamiento»
  Q518: { es: 'isla', tops: ['Q23442'] },
  Q519: { es: 'exhibición de arte', tops: ['Q1656682'] },
  Q520: { es: 'convento', tops: ['Q1370598', 'Q44613', 'Q486972'] },                          // mixta: culto y monasterio, pero también «asentamiento»
  Q521: { es: 'estadio', tops: ['Q483110'] },
  Q522: { es: 'teatro de ópera', tops: ['Q153562', 'Q24354'] },
  Q523: { es: 'monumento', tops: ['Q4989906'] },
  Q524: { es: 'obelisco', tops: ['Q170980', 'Q4989906'] },
  Q525: { es: 'hipódromo', tops: ['Q483110'] },
  Q526: { es: 'museo', tops: ['Q33506'] },
  Q527: { es: 'seminario', tops: ['Q3918'] },
  Q528: { es: 'iglesia', tops: ['Q16970', 'Q44539', 'Q1370598'] },
  Q529: { es: 'complejo de edificios', tops: [] },
  Q530: { es: 'legislatura unicameral', tops: [] },
  Q531: { es: 'fortificación fronteriza', tops: ['Q57821'] },
  Q532: { es: 'ciudad romana', tops: ['Q515', 'Q839954', 'Q486972'] },                     // clase mixta que SÍ es una ciudad
  Q533: { es: 'colonia de ciudadanos romanos', tops: ['Q515', 'Q839954', 'Q486972'] },
  Q534: { es: 'ciudad antigua', tops: ['Q515', 'Q839954', 'Q486972'] },
  Q535: { es: 'puerta de la ciudad', tops: ['Q82117', 'Q57821'] },
  Q536: { es: 'city hall', tops: [] },
  Q25550691: { es: 'casa consistorial', tops: [] },        // como llega de Wikidata: sin clase madre de las nuestras (se reconoce por su propio número)
  Q7138926: { es: 'edificio parlamentario', tops: [] },
  Q543654: { es: 'rathaus', tops: [] },
  Q65177565: { es: 'antigua casa consistorial', tops: [] },
};
const T58 = (nombre, clases, extra) => tipoDe(F(nombre, clases, extra), CL58);

// lo «antiguo» que sigue en pie (templos, castillos, palacios y ruinas) se ofrece; lo que era una institución y ya no está, no
t(['iglesia', 'ruinas'].includes(T58('Partenón', ['Q501'], { desEn: 'former temple of Athena on the Athenian Acropolis, Greece' })), 'v57.1 tipo: el Partenón («former temple…») sigue en pie y se ofrece', T58('Partenón', ['Q501'], { desEn: 'former temple of Athena on the Athenian Acropolis, Greece' }));
t(T58('Castillo de Edimburgo', ['Q502'], { desEs: 'antigua fortaleza en Edimburgo, Escocia' }) === 'castillo', 'v57.1 tipo: «antigua fortaleza» (Castillo de Edimburgo) es un castillo', T58('Castillo de Edimburgo', ['Q502'], { desEs: 'antigua fortaleza en Edimburgo, Escocia' }));
t(T58('Palacio de Diocleciano', ['Q504', 'Q503'], { desEn: 'ancient palace built for the Roman emperor Diocletian' }) === 'palacio', 'v57.1 tipo: «ancient palace» (Palacio de Diocleciano, Split) es un palacio', T58('Palacio de Diocleciano', ['Q504', 'Q503'], { desEn: 'ancient palace built for the Roman emperor Diocletian' }));
t(T58('Templo de Zeus Olímpico', ['Q501'], { desEn: 'ancient Greek temple in Athens' }) !== null && T58('Teatro de Dioniso', ['Q506'], { desEn: 'ancient theater in the Acropolis of Athens' }) === 'ruinas', 'v57.1 tipo: un templo o un teatro «ancient» que es sitio arqueológico se ofrece', [T58('Templo de Zeus Olímpico', ['Q501'], { desEn: 'ancient Greek temple in Athens' }), T58('Teatro de Dioniso', ['Q506'], { desEn: 'ancient theater in the Acropolis of Athens' })]);
t(T58('Obelisco de Teodosio', ['Q524'], { desEn: 'ancient Egyptian obelisk of Pharaoh Thutmose III re-erected in Constantinople' }) === 'monumento', 'v57.1 tipo: un obelisco antiguo sigue siendo un monumento');
t(T58('Teatro de Dioniso', ['Q522'], { desEn: 'ancient theater in the Acropolis of Athens' }) === 'ruinas' && T58('Estadio Panatenaico', ['Q521'], { desEn: 'ancient Greek stadium in Athens' }) === 'ruinas', 'v57.1 tipo: un «ancient theater» o «ancient stadium» son ruinas y se ofrecen como tales', [T58('Teatro de Dioniso', ['Q522'], { desEn: 'ancient theater in the Acropolis of Athens' }), T58('Estadio Panatenaico', ['Q521'], { desEn: 'ancient Greek stadium in Athens' })]);
t(T58('Lansdowne Road', ['Q521'], { desEn: 'former stadium in Dublin' }) === null && T58('Ópera Real de La Valeta', ['Q522'], { desEn: 'former opera house in Valletta' }) === null && T58('Antiguo Teatro', ['Q522'], { desEs: 'antiguo teatro de la ciudad' }) === null, 'v57.1 tipo: (control) un «antiguo» estadio o teatro es una institución que ya no está: no se ofrece');
t(T58('Hipódromo de Constantinopla', ['Q525'], { desEs: 'antiguo hipódromo en Estambul, Turquía' }) === null, 'v57.1 tipo: (control) un «antiguo hipódromo» (estadio) tampoco: si vale la pena, se agrega a mano (incluir)');
t(T58('Bizancio', ['Q507', 'Q506'], { desEn: 'ancient Greek city, precursor of Constantinople' }) === null && T58('Atenas', ['Q507', 'Q506']) === null, 'v57.1 tipo: una ciudad (aunque sea antigua o sitio arqueológico) no es un lugar para visitar');
t(T58('Palacio demolido', ['Q2'], { desEn: 'demolished palace in Naples' }) === null && T58('Monumento a Stalin', ['Q523'], { desEn: 'destroyed monument in Budapest' }) === null, 'v57.1 tipo: (control) lo demolido o destruido sigue sin ofrecerse');
t(T58('Gran Palacio de Constantinopla', ['Q2', 'Q508']) === null, 'v57.1 tipo: una clase «estructura arquitectónica desaparecida» saca un palacio que ya no está');
t(T58('Santuario de Artemisa Brauronia', ['Q506', 'Q508']) === 'ruinas', 'v57.1 tipo: …pero si lo que queda son ruinas (sitio arqueológico), se ofrece como ruinas');
t(T58('Muro de Berlín', ['Q531', 'Q508']) === 'muralla', 'v57.1 tipo: …y una muralla «desaparecida» (el Muro de Berlín conserva tramos y es de lo más visitado) también', T58('Muro de Berlín', ['Q531', 'Q508']));
t(T58('Lutecia', ['Q532', 'Q506']) === null && T58('Barcino', ['Q533', 'Q506']) === null && T58('Vindobona', ['Q534', 'Q506']) === null, 'v57.1 tipo: una «ciudad romana», una «colonia» o una «ciudad antigua» es la ciudad en sí (Lutecia, Barcino, Vindobona): no se ofrece aunque también sea sitio arqueológico', [T58('Lutecia', ['Q532', 'Q506']), T58('Barcino', ['Q533', 'Q506']), T58('Vindobona', ['Q534', 'Q506'])]);
t(T58('Puerta de Toledo', ['Q535']) !== null && T58('Casa Consistorial', ['Q536', 'Q25550691']) === 'palacio', 'v57.1 tipo: (control) una «puerta de la ciudad» o un «city hall» no son «la ciudad»', [T58('Puerta de Toledo', ['Q535']), T58('Casa Consistorial', ['Q536', 'Q25550691'])]);

// una clase «rara» de Wikidata ya no veta a un palacio, una catedral o un museo
t(['palacio', 'castillo'].includes(T58('Reales Alcázares', ['Q2', 'Q509'])), 'v57.1 tipo: los Reales Alcázares (la clase «alcázar» cuelga también de «ciudad») se ofrecen (como castillo: el nombre dice alcázar)', T58('Reales Alcázares', ['Q2', 'Q509']));
t(T58('Acrópolis de Atenas', ['Q505', 'Q506'], { desEn: 'ancient citadel above the city of Athens' }) === 'ruinas', 'v57.1 tipo: la Acrópolis (clase mixta + sitio arqueológico) se ofrece como ruinas', T58('Acrópolis de Atenas', ['Q505', 'Q506'], { desEn: 'ancient citadel above the city of Athens' }));
t(T58('Catedral de Lyon', ['Q510', 'Q511']) === 'iglesia', 'v57.1 tipo: una catedral que además es «sede episcopal» (asentamiento) se ofrece', T58('Catedral de Lyon', ['Q510', 'Q511']));
t(T58('Museo de Bellas Artes', ['Q526', 'Q520']) === 'museo', 'v57.1 tipo: un museo en un antiguo convento (clase mixta con «asentamiento») se ofrece', T58('Museo de Bellas Artes', ['Q526', 'Q520']));
t(T58('Iglesia de San Francisco', ['Q528', 'Q520']) === 'iglesia', 'v57.1 tipo: una iglesia con clase «convento» se ofrece');
t(T58('Museo Arqueológico Nacional', ['Q526', 'Q519']) === 'museo', 'v57.1 tipo: un museo con una clase de «exhibición» (evento) se ofrece');
t(T58('Castelvecchio', ['Q502', 'Q513']) === 'castillo', 'v57.1 tipo: Castelvecchio (castillo que Wikidata también llama «escuela militar») se ofrece: el nombre dice castillo', T58('Castelvecchio', ['Q502', 'Q513']));
t(T58('Academia Militar', ['Q502', 'Q513']) === null, 'v57.1 tipo: (control) lo que también es escuela solo se ofrece si el nombre dice que es un castillo, un museo, una iglesia…');
t(T58('Universidad de Granada', ['Q526', 'Q512']) === null && T58('Canisianum', ['Q528', 'Q527']) === null, 'v57.1 tipo: (control) una universidad con colección o iglesia no se ofrece por eso');
t(T58('Museo de la Universidad', ['Q526', 'Q512']) === 'museo', 'v57.1 tipo: …salvo que el nombre diga «museo»');
t(T58('Estación de Liubliana', ['Q514', 'Q515']) === null, 'v57.1 tipo: (control) una estación que es «patrimonio» sigue sin ofrecerse');
t(T58('Bryggen', ['Q516', 'Q517']) === null && T58('Djurgården', ['Q516', 'Q518']) === null, 'v57.1 tipo: (control) un barrio o una isla-barrio no se ofrece aunque tenga algo de mercado o de isla');
t(T58('Londinium', ['Q507', 'Q506']) === null, 'v57.1 tipo: (control) una ciudad antigua no se ofrece aunque sea también sitio arqueológico');
t(T58('Aquincum', ['Q516', 'Q506']) === 'ruinas', 'v57.1 tipo: ruinas romanas que Wikidata también llama «asentamiento» se ofrecen (Aquincum)', T58('Aquincum', ['Q516', 'Q506']));

// ayuntamientos y parlamentos (se visitan: Estocolmo, Budapest, Bruselas…)
t(T58('Ayuntamiento de Estocolmo', ['Q25550691']) === 'palacio' && T58('Parlamento de Budapest', ['Q7138926']) === 'palacio' && T58('Ayuntamiento de Tallin', ['Q543654']) === 'palacio' && T58('Ayuntamiento de Bruselas', ['Q65177565']) === 'palacio', 'v57.1 tipo: un ayuntamiento o un edificio de parlamento se ofrece como palacio', ['Q25550691', 'Q7138926', 'Q543654', 'Q65177565'].map(k => T58('X', [k])));
t(T58('Hércules Farnesio', ['Q523'], { desEn: 'ancient statue of Hercules in the National Archaeological Museum' }) === null && T58('Atlas Farnesio', ['Q523'], { desEn: 'ancient Roman marble statue of Atlas' }) === null, 'v57.1 tipo: una estatua antigua de un museo no es un lugar para visitar (Hércules Farnesio, Atlas Farnesio)');
t(T58('Linterna de Lisícrates', ['Q523'], { desEn: 'ancient Greek choragic monument in Athens' }) === 'monumento', 'v57.1 tipo: (control) un «ancient monument» sí');
t(tipoDe(F('Lonja de la Seda', ['Q3257518']), { ...CL58, Q3257518: { es: 'lonja', tops: ['Q11691', 'Q37654'] } }) === null, 'v57.1 tipo: una lonja o bolsa (hereda de «mercado») sigue sin ofrecerse como lugar de compras: si es un monumento famoso, se agrega a mano (incluir)');
t(T58('Parlamento Escocés', ['Q530']) === null, 'v57.1 tipo: (control) la legislatura (la institución) no es un edificio para visitar');
t(T58('Complejo X', ['Q529']) === null, 'v57.1 tipo: (control) un «complejo de edificios» sin otra pista no se ofrece');

// incluir: lo famoso que ninguna regla reconoce se agrega a mano, por su número de Wikidata y con su tipo
const fLonja = F('Lonja de la Seda', ['Q999'], { q: 'Q1226000', sl: 42, lat: 40.02, lng: -3 });
const fOtra = mk(2, 50, ['Q3']);
r = elegir([fLonja, fOtra], ciudad, CL58, { minimo: 0 });
t(!r.some(x => x.fila.q === 'Q1226000'), 'v57.1 elegir: (control) sin «incluir», un lugar sin tipo no entra', r.map(x => x.fila.q));
r = elegir([fLonja, fOtra], ciudad, CL58, { minimo: 0, incluir: { Q1226000: 'monumento' } });
t(r.some(x => x.fila.q === 'Q1226000' && x.tipo === 'monumento') && r.length === 2, 'v57.1 elegir: con «incluir» entra, con el tipo que se le dio', r.map(x => [x.fila.q, x.tipo]));
const fBajo = F('Lugar con pocos idiomas', ['Q999'], { q: 'Q1226001', sl: 3, lat: 41, lng: -3 });
r = elegir([fBajo, fOtra], { ...ciudad, dl: 5 }, CL58, { minimo: 0, incluir: { Q1226001: 'ruinas' } });
t(r.some(x => x.fila.q === 'Q1226001'), 'v57.1 elegir: lo que se incluye a mano entra aunque no llegue al piso de idiomas', r.map(x => x.fila.q));
r = elegir([fLonja, fOtra], ciudad, CL58, { minimo: 0, incluir: { Q1226000: 'monumento' }, excluir: ['Q1226000'] });
t(!r.some(x => x.fila.q === 'Q1226000'), 'v57.1 elegir: si un lugar está en «excluir» y en «incluir», gana «excluir»', r.map(x => x.fila.q));
const fRepe = F('Lonja de la Seda (copia)', ['Q999'], { q: 'Q1226002', sl: 30, lat: 40.02001, lng: -3 });
r = elegir([fLonja, { ...fRepe, nombre: 'Lonja de la Seda' }], ciudad, CL58, { minimo: 0, incluir: { Q1226000: 'monumento', Q1226002: 'monumento' } });
t(r.filter(x => /Lonja/.test(x.fila.nombre)).length === 1, 'v57.1 elegir: lo incluido a mano tampoco se repite (mismo nombre a menos de 60 m)', r.map(x => x.fila.nombre));
const cand58 = ARMAR.candidatos([mk(10, 10), fLonja, mk(11, 50)], CL58, 1, { Q1226000: 'monumento' });
t(cand58.some(f => f.q === 'Q1226000'), 'v57.1 candidatos: lo incluido a mano también se le pide a OpenStreetMap (horarios y entradas), aunque no tenga tipo', cand58.map(f => f.q));

// los barrios y calles agregados a mano (incluir) conservan su nombre; solo el casco antiguo elegido por las reglas, sin nombre en español, se llama «Casco antiguo de …»
// ---------- las estatuas sueltas piden el doble de fama (las de museo —Afrodita de Siracusa, Venus de Capua— se colaban como «monumento») ----------
Object.assign(CL58, { Q540: { es: 'estatua', tops: ['Q179700', 'Q860861'] }, Q541: { es: 'estatua ecuestre y monumento', tops: ['Q179700', 'Q4989906', 'Q860861'] } });
t(T58('Afrodita de Siracusa', ['Q540']) === 'estatua' && TIPOS.estatua && TIPOS.estatua.fama >= 2 && TIPOS.estatua.relleno === false, 'v57.1 tipo: una estatua es su propio tipo («estatua»), pide al menos el doble de fama y no sirve para completar', [T58('Afrodita de Siracusa', ['Q540']), TIPOS.estatua]);
t(T58('Monumento ecuestre', ['Q541']) === 'monumento', 'v57.1 tipo: si además es un monumento, gana «monumento» (sin la exigencia de fama de las estatuas)');
r = elegir([F('Estatua de museo', ['Q540'], { q: 'Q910', sl: 12, lat: 40.1, lng: -3 }), F('Estatua famosa', ['Q540'], { q: 'Q911', sl: 20, lat: 40.2, lng: -3 })], { ...ciudad, minSl: 6 }, CL58, { minimo: 0 });
t(r.map(x => x.fila.q).join() === 'Q911', 'v57.1 elegir: con mínimo 6, una estatua de 12 idiomas no entra (hay que tener 14) y una de 20 sí', r.map(x => x.fila.q));
r = elegir([F('Estatua de museo', ['Q540'], { q: 'Q910', sl: 12, lat: 40.1, lng: -3 }), mk(1, 40)], { ...ciudad, minSl: 6 }, CL58, { minimo: 5 });
t(!r.some(x => x.fila.q === 'Q910'), 'v57.1 elegir: y una estatua tampoco se usa para completar el mínimo', r.map(x => x.fila.q));

// ---------- los centros comerciales y los grandes almacenes piden el doble de fama (Westend, Cevahir, Field's, Kringlan: no son un paseo para un turista) ----------
Object.assign(CL58, {
  Q545: { es: 'centro comercial', tops: ['Q31374404', 'Q11315'] },
  Q546: { es: 'mercado cubierto', tops: ['Q37654'] },
  Q547: { es: 'grandes almacenes', tops: ['Q216107'] },
  Q548: { es: 'galería comercial', tops: ['Q597052'] },
  Q549: { es: 'calle comercial', tops: ['Q21000333'] },
});
t(T58('Westend', ['Q545']) === 'centro' && TIPOS.centro && TIPOS.centro.cat === 'tienda' && TIPOS.centro.fama >= 2 && TIPOS.centro.relleno === false, 'v57.1 tipo: un centro comercial es su propio tipo («centro»), de la categoría tiendas, pide al menos el doble de fama y no sirve para completar', [T58('Westend', ['Q545']), TIPOS.centro]);
t(T58('Stockmann', ['Q547']) === 'centro', 'v57.1 tipo: unos grandes almacenes también son «centro»');
t(T58('Mercado Central', ['Q546', 'Q545']) === 'comprar', 'v57.1 tipo: un mercado cubierto que además es centro comercial sigue siendo un lugar de compras (el mercado gana)');
t(T58('Galleria Umberto I', ['Q548']) === 'comprar' && T58('Oxford Street', ['Q549']) === 'comprar' && T58('Bloemenmarkt', ['Q546']) === 'comprar', 'v57.1 tipo: mercados, galerías comerciales y calles comerciales siguen como «comprar» (sin la exigencia extra)');
t(T58('Centro Comercial Cevahir', ['Q545'], { desEn: 'former shopping mall in Istanbul' }) === null, 'v57.1 tipo: un antiguo centro comercial (cerrado) no se ofrece');
r = elegir([F('Westend', ['Q545'], { q: 'Q920', sl: 8, lat: 40.1, lng: -3 }), F('KaDeWe', ['Q545'], { q: 'Q921', sl: 24, lat: 40.2, lng: -3 })], { ...ciudad, minSl: 6 }, CL58, { minimo: 0 });
t(r.map(x => x.fila.q).join() === 'Q921', 'v57.1 elegir: con mínimo 6, un centro comercial de 8 idiomas no entra (hay que tener 14) y uno de 24 sí', r.map(x => x.fila.q));
r = elegir([F('Westend', ['Q545'], { q: 'Q920', sl: 8, lat: 40.1, lng: -3 }), mk(1, 40)], { ...ciudad, minSl: 6 }, CL58, { minimo: 5 });
t(!r.some(x => x.fila.q === 'Q920'), 'v57.1 elegir: y un centro comercial tampoco se usa para completar el mínimo', r.map(x => x.fila.q));

// ---------- un cementerio «desaparecido» ya no se puede visitar (cementerio de Kopli, Tallin) ----------
Object.assign(CL58, { Q550: { es: 'cementerio desaparecido', tops: ['Q39614'] }, Q551: { es: 'cementerio', tops: ['Q39614'] } });
t(T58('Cementerio de Kopli', ['Q550'], { desEn: 'former cemetery in Tallinn, Estonia' }) === null, 'v57.1 tipo: una clase «cementerio desaparecido» descarta el lugar (ya no existe)');
t(T58('Cementerio de Kopli', ['Q551'], { desEn: 'cemetery in Tallinn, Estonia' }) === 'cementerio', 'v57.1 tipo: un cementerio de verdad sigue siendo un cementerio (control)');

const fKaz = { fila: F('Kazimierz', ['Q999'], { q: 'Q93706', es: undefined, desEs: undefined }), tipo: 'casco', forzado: true };
t(genPlaces([aFila(fKaz, { id: 'cracovia', nombre: 'Cracovia', fx: 1 }, CL, null)])[0].name === 'Kazimierz', 'v57.1 compacto: un barrio incluido a mano como «casco» conserva su nombre (no pasa a llamarse «Casco antiguo de Cracovia»)', genPlaces([aFila(fKaz, { id: 'cracovia', nombre: 'Cracovia', fx: 1 }, CL, null)])[0].name);
t(genPlaces([aFila({ ...fKaz, forzado: false }, { id: 'cracovia', nombre: 'Cracovia', fx: 1 }, CL, null)])[0].name === 'Casco antiguo de Cracovia', 'v57.1 compacto: (control) el casco antiguo que eligieron las reglas, sin nombre en español, sigue llamándose «Casco antiguo de <ciudad>»');
// las listas «incluir» de ciudades.mjs son válidas
import { CIUDADES as CIU58 } from '../../scripts/importador/ciudades.mjs';
const conInc = CIU58.filter(c => c.incluir);
t(conInc.length >= 20, 'v57.1 incluir: hay lugares agregados a mano en bastantes ciudades', conInc.length);
// un número de Wikidata lleva solo el tipo (su importancia es la de Wikipedia); un elemento de OpenStreetMap (etapa 3) lleva «tipo» o «tipo@puntos»
const incluirValido = ([q, tipo]) => /^Q\d+$/.test(q) ? !!TIPOS[tipo] : /^osm[nwr]\d+$/.test(q) && (m => !!m && !!TIPOS[m[1]] && (m[2] === undefined || (+m[2] >= 1 && +m[2] <= 200)))(/^(\w+)(?:@(\d+))?$/.exec(String(tipo)));
t(conInc.every(c => Object.entries(c.incluir).every(incluirValido)), 'v57.1 incluir: cada uno es un número de Wikidata con un tipo que existe (o un elemento de OpenStreetMap con «tipo» o «tipo@puntos»)', conInc.map(c => c.id).filter(id => !Object.entries(CIU58.find(c => c.id === id).incluir).every(incluirValido)));
t(CIU58.every(c => !c.incluir || !(c.excluir || []).some(q => c.incluir[q])), 'v57.1 incluir: nada está a la vez en «incluir» y en «excluir»');

const ex = f => { try { return f(); } catch (e) { return 'error: ' + e.message; } };
// ---------- 0A (v58.6) · B07: una fila importada con precio inválido no se vuelve gratis ----------
{
  const { priceKind } = await import('../../src/lib/price.js');
  const { isFree } = await import('../../src/lib/explore.js');
  const avisos = [];
  const mala = aFila(ok, { id: 'x', nombre: 'Xville', fx: 'abc' }, CL, null, avisos);   // un nivel de precios mal escrito en ciudades.mjs da NaN
  t(mala[10] === null && mala[12].includes('p'), '0A B07 importar: un precio que no sale (NaN por un error de la configuración) queda vacío y marcado como estimado, no como 0', mala);
  t(avisos.length === 1 && /precio/i.test(avisos[0]) && avisos[0].includes(mala[0]), '0A B07 importar: y se avisa para el informe (qué lugar y por qué)', avisos);
  const [lug] = genPlaces([mala]);
  t(priceKind(lug) === 'sinDato' && !isFree(lug) && lug.ticket === false, '0A B07 importar: en la app ese lugar es «sin dato»: no es gratis ni suma al presupuesto', [priceKind(lug), lug.ticket]);
  const sinMarca = genPlaces([[...mala.slice(0, 12), 'v']])[0];   // un archivo viejo o editado a mano: precio vacío SIN la marca de estimado
  t(priceKind(sinMarca) === 'sinDato' && !isFree(sinMarca), '0A B07 importar: aunque el archivo no traiga la marca, un precio vacío sigue siendo «sin dato»');
  const bien = [];
  const f2 = aFila(ok, { id: 'madrid', nombre: 'Madrid', fx: 1 }, CL, null, bien);
  t(f2[10] === 0 && bien.length === 0, '0A B07 importar: (control) con una configuración normal el precio es válido y no hay avisos', [f2[10], bien]);
  const f3 = aFila({ ...ok, tipo: 'museo' }, { id: 'madrid', nombre: 'Madrid', fx: 1 }, CL, [{ t: { fee: 'yes', charge: '9 EUR' } }], bien);
  t(f3[10] === 9 && !f3[12].includes('p') && bien.length === 0, '0A B07 importar: (control) un precio de OpenStreetMap sigue confirmado (sin marca p)', f3);
}

// ---------- 0A (v58.6) · B09: sin horario conocido, un monumento o un teatro NO queda «abierto siempre» ----------
// Sin dato de OpenStreetMap, el tipo «monumento» (y el teatro) tenía 24 horas: un teatro de noche o una casa museo no están abiertos a las 3 de la mañana.
// Ahora usan una ventana prudente de 09:00 a 19:00 con la marca «s» (sin dato), salvo lo que es de aire libre por su nombre (plaza, estatua, puente, mirador…).
{
  const ciu = { id: 'madrid', nombre: 'Madrid', fx: 1 };
  const nuevo = (nombre, tipo, osm = null, avisos = null) => aFila({ fila: F(nombre, ['Q2']), tipo }, ciu, CL, osm, avisos);
  const v = r => ({ abre: r[6], cierra: r[7], marcas: r[12] });
  const rT = nuevo('Teatro Real', 'teatro');
  t(rT[6] === '09:00' && rT[7] === '19:00' && /h/.test(rT[12]) && /s/.test(rT[12]) && /v/.test(rT[12]), '0A B09 importar: un teatro sin horario no queda abierto las 24 h: usa 09:00–19:00 y la marca «s»', v(rT));
  const rM = nuevo('Casa de Cervantes', 'monumento');
  t(rM[6] === '09:00' && rM[7] === '19:00' && /s/.test(rM[12]), '0A B09 importar: un monumento (casa, edificio) sin horario usa 09:00–19:00 con la marca «s»', v(rM));
  const rC = nuevo('Castillo de la Aljafería', 'monumento');
  t(rC[6] === '09:00' && /s/.test(rC[12]), '0A B09 importar: «Castillo…» es un recinto: nunca se da por aire libre', v(rC));
  for (const n of ['Monumento a Cervantes', 'Estatua ecuestre de Felipe III', 'Puerta de Alcalá', 'Columna de la Victoria', 'Mirador del Río']) {
    const r = nuevo(n, 'monumento');
    t(r[6] === '00:00' && r[7] === '23:59' && !/s/.test(r[12]) && /h/.test(r[12]), `0A B09 importar: «${n}» es de aire libre: sigue abierto siempre (estimado, sin «s»)`, v(r));
  }
  // lo que Wikidata dice que es (fuente, estatua, puerta de la ciudad, arco, memorial…) vale más que adivinar por el nombre: nombres en cualquier idioma
  const clasesAire = { 'Neptuno': 'Q483453', 'Manneken Pis': 'Q860861', 'Siegestor': 'Q143912', 'Kruispoort': 'Q82117', 'Sarkano strēlnieku piemineklis': 'Q5003624', 'Frihedsstøtten': 'Q170980', 'Homomonument': 'Q575759', 'Atenea Partenos': 'Q1779653', 'Loggia del Mercato Nuovo': 'Q466544', 'Nowy Świat': 'Q79007' };
  for (const [n, q] of Object.entries(clasesAire)) {
    const r = aFila({ fila: F(n, [q]), tipo: 'monumento' }, ciu, CL, null, null);
    t(r[6] === '00:00' && r[7] === '23:59' && !/s/.test(r[12]) && /h/.test(r[12]), `0A B09 importar: «${n}» es de aire libre según Wikidata (${q}): sigue abierto siempre, sin «s»`, v(r));
  }
  const rG = aFila({ fila: F('Casa de Lope de Vega', ['Q570116', 'Q41176']), tipo: 'monumento' }, ciu, CL, null, null);
  t(rG[6] === '09:00' && /s/.test(rG[12]), '0A B09 importar: (control) una atracción turística genérica o un edificio no es de aire libre: sin horario usa 09:00–19:00', v(rG));
  const rTe = aFila({ fila: F('Teatro Real', ['Q24354', 'Q483453']), tipo: 'teatro' }, ciu, CL, null, null);
  t(/s/.test(rTe[12]) && rTe[6] === '09:00', '0A B09 importar: un teatro nunca es de aire libre por una clase suelta (Wikidata a veces le pone una fuente en la fachada)', v(rTe));
  const filaFuente = ['Q2', 'monumento', 'Fuente rara', 'x', 40, -3, '00:00', '23:59', [], 15, 0, 'd', 'hpv'];
  t(ex(() => ARMAR.aplicarSinDato(filaFuente, 'monumento', true)) === filaFuente, '0A B09 aplicarSinDato: con el aviso de aire libre (tercer parámetro) no cambia la fila');
  const abiertos = Object.entries(TIPOS).filter(([k, T]) => T.open === '00:00' && !['teatro', 'monumento'].includes(k)).map(([k]) => k);
  t(abiertos.length >= 8, '0A B09 importar: hay al menos 8 tipos de aire libre con 24 h (plaza, puente, colina, isla, playa, calle, muralla, estatua, casco)', abiertos);
  for (const k of abiertos) { const r = nuevo('Lugar sin nombre claro', k); t(r[6] === '00:00' && r[7] === '23:59' && !/s/.test(r[12]), `0A B09 importar: el tipo «${k}» es de aire libre por naturaleza: sigue 24 h, aunque el nombre no lo diga`, v(r)); }
  const rO = nuevo('Teatro Real', 'teatro', [{ t: { opening_hours: 'Mo-Su 10:00-22:00' } }]);
  t(rO[6] === '10:00' && rO[7] === '22:00' && rO[12] === 'v' || (rO[6] === '10:00' && rO[7] === '22:00' && !/[hs]/.test(rO[12])), '0A B09 importar: con horario de OpenStreetMap manda ese horario (sin «h» ni «s»)', v(rO));
  const rA = nuevo('Casa de Cervantes', 'monumento', [{ t: { opening_hours: '24/7' } }]);
  t(rA[6] === '00:00' && rA[7] === '23:59' && !/[hs]/.test(rA[12]), '0A B09 importar: si OpenStreetMap dice 24/7, es un dato: sigue 24 h y confirmado', v(rA));
  const tip = genPlaces([[...rT]])[0].tip;
  t(/Sin horario conocido/.test(tip) && /09:00 a 19:00/.test(tip) && /precio/.test(tip) && /tiempo de visita/.test(tip) && !/El horario es estimado|horario, el precio/.test(tip), '0A B09 aviso de la ficha: «Sin horario conocido: el plan usa de 09:00 a 19:00…», sin repetir «horario estimado»', tip);
  t(genPlaces([[...rT]])[0].est === rT[12].replace('m', ''), '0A B09 genPlaces: la marca «s» llega al lugar (it.est)');
  t(genPlaces([[...nuevo('Plaza Mayor', 'plaza')]])[0].tip.startsWith('El horario') || /Horario|horario/.test(genPlaces([[...nuevo('Plaza Mayor', 'plaza')]])[0].tip), '0A B09 aviso: (control) una plaza sigue con el aviso de siempre (horario estimado)');
  // la regla suelta, para parchear los archivos que no se regeneran
  const filaVieja = ['Q1', 'monumento', 'Casa de Lope de Vega', 'x', 40, -3, '00:00', '23:59', [], 15, 0, 'desc', 'hpv'];
  const ap = ex(() => ARMAR.aplicarSinDato(filaVieja, 'monumento'));
  t(Array.isArray(ap) && ap[6] === '09:00' && ap[7] === '19:00' && ap[12] === 'hspv' && filaVieja[6] === '00:00', '0A B09 aplicarSinDato: pasa una fila vieja a 09:00–19:00 y «hspv» sin tocar la original', ap);
  t(Array.isArray(ap) && JSON.stringify(ex(() => ARMAR.aplicarSinDato(ap, 'monumento'))) === JSON.stringify(ap), '0A B09 aplicarSinDato: es idempotente (aplicarla dos veces da lo mismo)');
  t(ex(() => ARMAR.aplicarSinDato(filaVieja, 'plaza')) === filaVieja && ex(() => ARMAR.aplicarSinDato(['Q1', 'monumento', 'Plaza Mayor', 'x', 40, -3, '00:00', '23:59', [], 15, 0, 'd', 'hpv'], 'monumento'))[6] === '00:00', '0A B09 aplicarSinDato: un tipo de aire libre o un nombre de aire libre no cambia');
}

// ---------- 0A (v58.6) · B09: horarios absurdos de OpenStreetMap se descartan (caso real: la Capilla de las Almas, «Tu 03:00-05:15») ----------
{
  const ciu = { id: 'oporto', nombre: 'Oporto', fx: 1 };
  const avisos = [];
  const r = aFila({ fila: F('Capilla de las Almas', ['Q3'], { q: 'Q9695712' }), tipo: 'iglesia' }, ciu, CL, [{ t: { opening_hours: 'Tu 03:00-05:15' } }], avisos);
  t(r[6] === '09:00' && r[7] === '18:00' && r[8].length === 0 && /h/.test(r[12]) && !/s/.test(r[12]), '0A B09 importar: un horario que cierra de madrugada (03:00–05:15) se descarta y se usa el del tipo, marcado como estimado', [r[6], r[7], r[8], r[12]]);
  t(avisos.length === 1 && /Q9695712/.test(avisos[0]) && /horario/i.test(avisos[0]) && /03:00/.test(avisos[0]), '0A B09 importar: y el descarte queda en el informe (lugar, horario descartado)', avisos);
  const ok1 = aFila({ fila: F('Iglesia de Santa Clara', ['Q3']), tipo: 'iglesia' }, ciu, CL, [{ t: { opening_hours: 'Mo-Su 06:30-20:00' } }], avisos);
  t(ok1[6] === '06:30' && ok1[7] === '20:00' && !/h/.test(ok1[12]) && avisos.length === 1, '0A B09 importar: (control) abrir a las 06:30 es normal: se respeta', [ok1[6], ok1[7], ok1[12]]);
  const ok2 = aFila({ fila: F('Parque del Retiro', ['Q13']), tipo: 'parque' }, ciu, CL, [{ t: { opening_hours: 'Mo-Su 05:00-24:00' } }], avisos);
  t(ok2[6] === '05:00' && ok2[7] === '23:59' && avisos.length === 1, '0A B09 importar: (control) un parque que abre a las 05:00 y cierra a medianoche es plausible: se respeta', [ok2[6], ok2[7]]);
}

// ---------- Etapa 1 del catálogo: un parque un poco por debajo del mínimo entra en las ciudades que lo piden (famaParque); lo demás no cambia ----------
{
  const parqueChico = F('Parque del Ayuntamiento', ['Q13'], { q: 'Q9001', sl: 8, lat: 40.2 });
  const plazaChica = F('Plaza menor', ['Q5'], { q: 'Q9002', sl: 8, lat: 40.3 });
  const base = { ...ciudad, minSl: 10 };
  const sin = elegir([parqueChico, plazaChica], base, CL, { minimo: 0 }).map(x => x.fila.q);
  const con = elegir([parqueChico, plazaChica], { ...base, famaParque: 0.8 }, CL, { minimo: 0 }).map(x => x.fila.q);
  t(sin.length === 0, 'famaParque: sin la opción, un parque de 8 idiomas no llega al mínimo 10 (todo igual que antes)', sin);
  t(con.join() === 'Q9001', 'famaParque: con 0,8 (el mínimo baja a 8) entra el parque de 8 idiomas y la plaza del mismo tamaño sigue afuera', con);
  const muyChico = F('Parque de barrio', ['Q13'], { q: 'Q9003', sl: 7, lat: 40.4 });
  t(elegir([muyChico], { ...base, famaParque: 0.8 }, CL, { minimo: 0 }).length === 0, 'famaParque: un parque de 7 idiomas sigue afuera (el piso es 8)');
  t(CIUDADES.filter(c => c.famaParque !== undefined).every(c => !c.existente && c.famaParque > 0 && c.famaParque < 1), 'famaParque: solo lo traen ciudades nuevas (ninguna de las que ya estaban cambia su selección)');
}

// ---------- Etapa 1 del catálogo: un nombre de Wikidata con marcas de wiki («[[Cannes]]») sale limpio ----------
t(limpiarNombre('Iglesia de San Miguel Arcángel, [[Cannes]]', ['Cannes']) === 'Iglesia de San Miguel Arcángel, Cannes', 'limpiarNombre: las marcas [[ ]] de wiki se sacan', limpiarNombre('Iglesia de San Miguel Arcángel, [[Cannes]]', ['Cannes']));
t(limpiarNombre('Iglesia de San Moisès (Cannes)', ['Cannes']) === 'Iglesia de San Moisès', 'limpiarNombre: (control) la aclaración con la propia ciudad se sigue sacando');

// ---------- Etapa 1 del catálogo: lugares con nombre de OpenStreetMap para las ciudades chicas donde Wikidata no alcanza ----------
{
  const { tipoOsm, puntosOsm, nativos, consultaNativos } = await import('../../scripts/importador/nativos.mjs');
  t(tipoOsm({ tourism: 'museum' }).tipo === 'museo' && tipoOsm({ tourism: 'museum' }).etiqueta === 'Museo', 'OSM nativo: un museo es museo');
  t(tipoOsm({ historic: 'castle' }).tipo === 'castillo' && tipoOsm({ historic: 'ruins' }).tipo === 'ruinas', 'OSM nativo: castillo y ruinas');
  t(tipoOsm({ amenity: 'place_of_worship', building: 'cathedral' }).etiqueta === 'Catedral' && tipoOsm({ amenity: 'place_of_worship', building: 'chapel' }).etiqueta === 'Capilla' && tipoOsm({ amenity: 'place_of_worship', religion: 'muslim' }).etiqueta === 'Mezquita', 'OSM nativo: el lugar de culto dice si es catedral, capilla o mezquita');
  t(tipoOsm({ natural: 'waterfall' }).tipo === 'parque' && tipoOsm({ natural: 'waterfall' }).etiqueta === 'Cascada' && tipoOsm({ tourism: 'viewpoint' }).etiqueta === 'Mirador', 'OSM nativo: cascada y mirador con su nombre propio');
  t(tipoOsm({ tourism: 'hotel' }) === null && tipoOsm({ shop: 'bakery' }) === null && tipoOsm({}) === null, 'OSM nativo: un hotel, una panadería o nada no son un lugar para visitar');
  t(puntosOsm({ historic: 'castle' }) === 3 && puntosOsm({ tourism: 'viewpoint' }) === 2 && puntosOsm({ tourism: 'viewpoint', website: 'https://x.test' }) === 3, 'OSM nativo: un castillo vale 3; un mirador solo, 2, y con sitio web, 3');
  t(puntosOsm({ amenity: 'place_of_worship' }) === 0 && puntosOsm({ amenity: 'place_of_worship', wikidata: 'Q1' }) === 3 && puntosOsm({ amenity: 'place_of_worship', wikipedia: 'it:Duomo', wikidata: 'Q1' }) === 6 && puntosOsm({ amenity: 'place_of_worship', heritage: '2' }) === 2, 'OSM nativo: una iglesia sin más datos no vale nada; con Wikidata, 3; con Wikipedia y Wikidata, 6; solo patrimonio, 2');

  const C = { id: 'zz', nombre: 'Zermatt', lat: 46.0207, lng: 7.7491, km: 6, alias: ['Zermatt'] };
  const el = (k, t0, lat, lng) => ({ k, t: t0, lat, lng });
  const items = [
    el('n1', { name: 'Riffelsee', natural: 'waterfall', wikidata: 'Q672967', 'name:en': 'Riffel Lake' }, 45.99, 7.77),
    el('w2', { name: 'Chiesa di San Mauro', amenity: 'place_of_worship', building: 'church', wikipedia: 'en:Church of St. Maurice' }, 46.021, 7.749),
    el('w3', { name: 'Chiesa di San Mauro', amenity: 'place_of_worship', building: 'church', wikidata: 'Q99' }, 46.0211, 7.7491),   // el mismo templo cargado dos veces
    el('n4', { name: 'Capilla sin nada', amenity: 'place_of_worship' }, 46.02, 7.75),                      // sin Wikipedia, Wikidata ni patrimonio: afuera
    el('n5', { tourism: 'museum' }, 46.02, 7.75),                                                           // sin nombre: afuera
    el('n6', { name: 'Gornergrat', 'name:es': 'Gornergrat (mirador)', tourism: 'viewpoint', website: 'https://g.test', opening_hours: 'Mo-Su 08:00-18:00' }, 45.983, 7.785),
    el('n7', { name: 'Museo ya elegido', tourism: 'museum', wikidata: 'Q15251785' }, 46.0, 7.75),            // ya está en Wikidata (mismo número)
    el('n8', { name: 'Matterhorn Museum', tourism: 'museum' }, 46.0197, 7.7465),                            // ya elegido por nombre y cercanía
    el('n9', { name: 'Castillo lejano', historic: 'castle' }, 46.2, 7.75),                                  // a más de 1,15 radios
    el('n10', { name: 'Excluido a mano', historic: 'castle', wikidata: 'Q777' }, 46.02, 7.75),
    el('r11', { name: 'Parque sin fama', leisure: 'park' }, 46.02, 7.75),                                   // parque sin Wikipedia ni Wikidata: afuera
    el('n12', { name: 'Hotel Palace', tourism: 'hotel', wikidata: 'Q5' }, 46.02, 7.75),
  ];
  const r = nativos(items, C, { qs: new Set(['Q15251785']), ya: [{ nombre: 'Matterhorn Museum', lat: 46.0198, lng: 7.7466 }], excluir: ['Q777'] });
  const ids = r.map(x => x.fila.q);
  t(ids.join() === 'osmn1,osmn6,osmw2', 'OSM nativo: quedan el lago, el mirador y la iglesia (una sola vez), de más a menos puntos', ids);
  t(r[0].fila.nombre === 'Riffelsee' && r[1].fila.nombre === 'Gornergrat (mirador)', 'OSM nativo: el nombre sale de name:es si hay, y si no de name', r.map(x => x.fila.nombre));
  t(r[2].fila.en === 'Church of St. Maurice' && r[0].fila.en === null, 'OSM nativo: el artículo de Wikipedia en inglés sirve para la foto; otro idioma o ninguno, sin foto', r.map(x => x.fila.en));
  t(r[0].tipo === 'parque' && r[0].fila.etiqueta === 'Cascada' && r[2].tipo === 'iglesia' && r[2].fila.etiqueta === 'Iglesia' && r.every(x => x.nativo === true && Array.isArray(x.fila.clases) && x.fila.clases.length === 0 && x.fila.desEs === null), 'OSM nativo: llevan tipo y etiqueta, no tienen clases de Wikidata ni descripción propia');
  t(r[1].tags.opening_hours === 'Mo-Su 08:00-18:00' && r[0].tags.wikidata === 'Q672967', 'OSM nativo: las etiquetas viajan para sacar el horario y la entrada', r[2].tags);
  const solo8 = [items.find(i => i.k === 'n8')];
  t(nativos(solo8, C, {}).length === 1 && nativos(solo8, C, { ya: [{ nombre: 'Matterhorn Museum', lat: 46.0198, lng: 7.7466 }] }).length === 0, 'OSM nativo: sin el lugar ya elegido entra; con él, por nombre y cercanía, no se repite');
  t(nativos([], C, {}).length === 0 && nativos(null, C, {}).length === 0, 'OSM nativo: sin datos, nada');

  // limpieza de la revisión de la Etapa 1 (lo que se vio al mirar las 11 primeras ciudades chicas)
  t(tipoOsm({ tourism: 'hotel', historic: 'castle', wikidata: 'Q1' }) === null && tipoOsm({ tourism: 'guest_house', historic: 'manor' }) === null && tipoOsm({ tourism: 'resort', historic: 'monastery' }) === null, 'OSM nativo: un hotel dentro de un castillo o un monasterio sigue siendo un hotel: no es un lugar para visitar');
  t(puntosOsm({ tourism: 'gallery', website: 'https://x.test', opening_hours: 'Mo-Su 10:00-18:00' }) < 3 && puntosOsm({ tourism: 'gallery', wikidata: 'Q1' }) >= 3 && puntosOsm({ tourism: 'museum' }) === 3, 'OSM nativo: una galería de arte entra solo con Wikipedia, Wikidata o patrimonio (las comerciales no); un museo sigue entrando solo');
  const K = [el('w21', { name: 'Kreuzwegkapelle II', amenity: 'place_of_worship', wikidata: 'Q21' }, 46.02, 7.75), el('w22', { name: 'Chemin de croix', amenity: 'place_of_worship', heritage: '2' }, 46.02, 7.75),
    el('w23', { name: 'Capilla de la Cruz', amenity: 'place_of_worship', wikidata: 'Q23' }, 46.0201, 7.7501)];
  t(nativos(K, C, {}).map(x => x.fila.q).join() === 'osmw23', 'OSM nativo: las estaciones del vía crucis no entran una por una', nativos(K, C, {}).map(x => x.fila.nombre));
  // Etapa 3: las placas Stolpersteine («piedras de tropiezo»: una por persona) traen Wikidata en Noruega y Wikipedia en Alemania, pero no son un lugar para visitar
  const S = [el('n61', { name: 'Israel Steinfeld', historic: 'memorial', website: 'https://www.snublestein.no/Israel-Steinfeld/p=414/', wikidata: 'Q44182443' }, 46.02, 7.75),
    el('n62', { name: 'Sonja Prenski geb. Lawenda', historic: 'memorial', wikipedia: 'de:Liste der Stolpersteine in Lübeck', wikidata: 'Q62' }, 46.021, 7.751),
    el('n63', { name: 'Monumento a Fulano', historic: 'memorial', wikipedia: 'de:Fulano-Denkmal', wikidata: 'Q63' }, 46.022, 7.752),
    el('n64', { name: 'Piedra de tropiezo X', historic: 'memorial', memorial: 'stolperstein', wikidata: 'Q64' }, 46.023, 7.753),
    el('n65', { name: 'Placa de Y', historic: 'memorial', memorial: 'plaque', wikidata: 'Q65' }, 46.024, 7.754)];
  t(nativos(S, C, {}).map(x => x.fila.q).join() === 'osmn63', 'OSM nativo: las placas Stolpersteine y las placas sueltas no entran (son una persona, no un lugar para visitar); un monumento de verdad sí', nativos(S, C, {}).map(x => x.fila.nombre));
  // Etapa 3 · «incluir» también vale para lo que solo está en OpenStreetMap: el mirador de Aksla (Ålesund) no tiene Wikipedia ni Wikidata y ninguna regla lo deja entrar solo
  const { nativosForzados } = await import('../../scripts/importador/nativos.mjs');
  const FZ = [el('n81', { name: 'Aksla', tourism: 'viewpoint', natural: 'peak' }, 46.02, 7.75), el('w82', { name: 'Jardín sin fama', leisure: 'garden', opening_hours: 'Mo-Su 09:00-17:00' }, 46.021, 7.751), el('n83', { name: 'Otra cosa', tourism: 'attraction' }, 46.022, 7.752)];
  const fz = nativosForzados(FZ, { osmn81: 'colina@20', osmw82: 'parque', osmn99: 'parque' }, C);
  t(nativos(FZ, C, {}).length === 0, 'OSM nativo: sin pedirlo, un mirador, un jardín y una atracción sin Wikipedia ni Wikidata no entran', nativos(FZ, C, {}).map(x => x.fila.nombre));
  t(fz.length === 2 && fz[0].fila.q === 'osmn81' && fz[0].tipo === 'colina' && fz[0].fila.sl === 20 && fz[1].fila.q === 'osmw82' && fz[1].tipo === 'parque' && fz[1].fila.sl === 10 && fz.every(x => x.nativo && x.forzado && x.tags && x.fila.nombre), 'OSM nativo: con «incluir» entra lo pedido (con su tipo y sus puntos: 10 si no se dicen) aunque ninguna regla lo reconozca; un número que no está no hace nada', fz.map(x => [x.fila.q, x.tipo, x.fila.sl]));
  t(nativosForzados(FZ, { osmn81: 'nave' }, C).length === 0 && nativosForzados(null, { osmn81: 'colina' }, C).length === 0 && nativosForzados(FZ, undefined, C).length === 0 && nativosForzados(FZ, { Q5: 'parque' }, C).length === 0, 'OSM nativo: un tipo que no existe, datos vacíos, nada pedido o un número de Wikidata no traen nada');
  t(fz[0].fila.etiqueta === 'Cima' && fz[1].fila.etiqueta === 'Jardín', 'OSM nativo: lo pedido a mano dice qué es como cualquier otro (cima, jardín)', fz.map(x => x.fila.etiqueta));
  t(nativos([el('n31', { name: 'Κυδωνία', 'name:en': 'Kydonia', tourism: 'attraction', wikidata: 'Q31' }, 46.02, 7.75)], C, {})[0].fila.nombre === 'Kydonia', 'OSM nativo: un nombre en otro alfabeto se cambia por el inglés si lo hay');
  t(nativos([el('n32', { name: 'Κυδωνία', tourism: 'attraction', wikidata: 'Q32' }, 46.02, 7.75)], C, {})[0].fila.nombre === 'Κυδωνία' && nativos([el('n33', { name: 'Riffelsee', 'name:en': 'Riffel Lake', tourism: 'attraction', wikidata: 'Q33' }, 46.02, 7.75)], C, {})[0].fila.nombre === 'Riffelsee', 'OSM nativo: sin inglés, o si el nombre del lugar ya está en alfabeto latino, queda el del lugar');
  const V = [el('n41', { name: 'La petite Venise', tourism: 'attraction', wikipedia: 'fr:Petite Venise', wikidata: 'Q41' }, 46.0200, 7.7500), el('n42', { name: 'La petite Venise', tourism: 'viewpoint', wikipedia: 'fr:Petite Venise' }, 46.0220, 7.7510)];   // a unos 240 m
  t(nativos(V, C, {}).length === 1 && nativos(V, C, {})[0].fila.q === 'osmn41', 'OSM nativo: dos puntos con el mismo nombre a menos de 600 m son el mismo lugar (queda el de más puntos)', nativos(V, C, {}).map(x => x.fila.q));
  t(nativos([el('n51', { name: 'Plaza Mayor', tourism: 'attraction', wikidata: 'Q51' }, 46.0200, 7.7500), el('n52', { name: 'Plaza Mayor', tourism: 'attraction', wikidata: 'Q52' }, 46.0300, 7.7500)], C, {}).length === 2, 'OSM nativo: el mismo nombre a más de 600 m son lugares distintos');

  // el elemento de OpenStreetMap de donde salen el horario y el cobro: el que más etiquetas trae (lo usan el generador y la auditoría, para que no puedan discrepar)
  const E3 = [{ t: { building: 'yes' } }, { t: { name: 'Museo', opening_hours: 'Th-Su 14:00-18:00', tourism: 'museum' } }, { t: { name: 'Museo', building: 'yes' } }];
  t(elementoOsm(E3).t.opening_hours === 'Th-Su 14:00-18:00' && elementoOsm([{ t: { a: '1' } }]).t.a === '1' && elementoOsm([]) === undefined && elementoOsm(null) === undefined && elementoOsm(undefined) === undefined, 'OSM: se usa el elemento con más etiquetas (no el primero) y sin elementos no hay ninguno', elementoOsm(E3));
  t(E3[0].t.building === 'yes' && E3.length === 3, 'OSM: elegir el elemento no altera la lista original');

  // limpieza de la revisión de Amalfi y Taormina: lo que solo trae un nombre y nada que diga que vale la pena (una cueva marina suelta, un auto viejo marcado como ruina)
  t(puntosOsm({ historic: 'ruins' }) < 3 && puntosOsm({ historic: 'archaeological_site' }) < 3 && puntosOsm({ natural: 'cave_entrance' }) < 3, 'OSM nativo: una ruina, un sitio arqueológico o una cueva con solo nombre no alcanzan (puede ser un auto viejo o una cueva marina más)', [puntosOsm({ historic: 'ruins' }), puntosOsm({ natural: 'cave_entrance' })]);
  t(puntosOsm({ historic: 'ruins', wikidata: 'Q1' }) >= 3 && puntosOsm({ historic: 'archaeological_site', website: 'https://x.test', opening_hours: 'Mo-Su 09:00-17:00' }) >= 3 && puntosOsm({ natural: 'cave_entrance', wikipedia: 'it:Grotta Azzurra' }) >= 3, 'OSM nativo: las ruinas y las cuevas con Wikipedia, Wikidata, o web y horario sí entran');
  t(puntosOsm({ natural: 'beach' }) === 3 && puntosOsm({ natural: 'waterfall' }) === 3 && puntosOsm({ historic: 'castle' }) === 3, 'OSM nativo: una playa, una cascada o un castillo con nombre siguen entrando (son lugares que se visitan)');
  const R = [el('n61', { name: 'Carcassa vecchia auto', historic: 'ruins' }, 46.0210, 7.7495), el('n62', { name: 'Grotta dei Gamberi', natural: 'cave_entrance' }, 46.0211, 7.7496), el('n63', { name: 'Sala dei Cavalieri', historic: 'ruins', wikidata: 'Q63' }, 46.0212, 7.7497), el('n64', { name: 'Playa Chica', natural: 'beach' }, 46.0213, 7.7498)];
  t(nativos(R, C, {}).map(x => x.fila.q).join() === 'osmn63,osmn64', 'OSM nativo: entran la ruina con Wikidata y la playa; no el auto viejo ni la cueva sin más datos', nativos(R, C, {}).map(x => x.fila.q));

  const q = consultaNativos({ ...C, km: 6.5 });
  t(/\[out:json\]\[timeout:\d+\]/.test(q) && q.includes('around:6500,46.0207,7.7491') && q.includes('out center tags') && q.includes('["wikidata"]') && q.includes('place_of_worship'), 'OSM nativo: la consulta pide lo que tiene nombre alrededor del centro (radio en metros) y trae el centro de las áreas', q.slice(0, 160));

  // el lugar nativo se arma como cualquier otro: horario y entrada de OpenStreetMap, descripción con su etiqueta y un id estable
  const ciuN = { ...C, fx: 1, moneda: 'EUR' }, CLn = {};
  const row = aFila({ fila: r[1].fila, tipo: r[1].tipo }, ciuN, CLn, [{ t: r[1].tags, lat: 45.983, lng: 7.785 }]);
  t(row[0] === 'osmn6' && row[6] === '08:00' && row[7] === '18:00' && !row[12].includes('h') && row[11] === 'Mirador en Zermatt.', 'OSM nativo: se arma con el horario de OpenStreetMap y la descripción con su etiqueta', row);
  const g = genPlaces([row]);
  t(g[0].id === 'wd-osmn6' && g[0].cat === 'monumento' && /estimad/.test(g[0].tip), 'OSM nativo: en la app es «wd-osmn6», con su categoría y el aviso de dato estimado', [g[0].id, g[0].cat, g[0].tip]);
}

// ---------- horarios cortos: la visita estimada tiene que poder repetirse en el día (etapa 1: dos museos abiertos de 14 a 17 con visita de 90 min no entran en un mismo día) ----------
{
  const ciu = { id: 'oxford', nombre: 'Oxford', fx: 1, moneda: 'GBP' }, CLv = {};
  const lugar = (nombre, tipo, horas, q = 'Q90') => aFila({ fila: F(nombre, ['Q3'], { q }), tipo }, ciu, CLv, horas ? [{ t: { opening_hours: horas } }] : null);
  t(lugar('Galería', 'museo', 'Mo-Su 14:00-17:00')[9] === 60, 'horario corto: un museo abierto de 14 a 17 (3 h) queda con visita de 60 min (un tercio del horario), no 90', lugar('Galería', 'museo', 'Mo-Su 14:00-17:00')[9]);
  t(lugar('Galería', 'museo', 'Mo-Su 14:00-18:00')[9] === 80, 'horario corto: abierto de 14 a 18 (4 h), 80 min (se redondea hacia abajo de a 5)', lugar('Galería', 'museo', 'Mo-Su 14:00-18:00')[9]);
  t(lugar('Museo', 'museo', 'Mo-Su 10:00-18:00')[9] === 90, 'horario corto: un museo abierto 8 h conserva su visita de 90 min');
  t(lugar('Museo', 'museo', null)[9] === 90, 'horario corto: sin horario de OpenStreetMap (ventana estimada del tipo) no cambia nada');
  t(lugar('Capilla', 'iglesia', 'Mo-Su 14:00-17:00')[9] === 30, 'horario corto: lo que ya dura menos de un tercio del horario (iglesia de 30 min en 3 h) no cambia');
  t(lugar('Galería', 'museo', 'Mo-Su 14:00-14:30')[9] === 15, 'horario corto: nunca baja de 15 minutos');
  t(acotarVisita(90, '00:00', '23:59') === 90 && acotarVisita(90, '10:00', '10:00') === 90, 'horario corto: abierto las 24 h o con un horario que no se entiende, la visita queda como está');
}

// ---------- coordenadas corregidas a mano (el verificador en vivo encontró que la bajada traía la menos precisa de dos coordenadas de Wikidata) ----------
{
  const filas = [{ q: 'Q1', nombre: 'a', lat: 55.856, lng: -4.247 }, { q: 'Q2', nombre: 'b', lat: 3, lng: 4 }];
  const r = aplicarCoord(filas, { Q1: [55.849, -4.2276] });
  t(r[0].lat === 55.849 && r[0].lng === -4.2276 && r[0].nombre === 'a' && r[1] === filas[1], 'coordenadas: la corregida reemplaza a la bajada y lo demás queda igual');
  t(filas[0].lat === 55.856, 'coordenadas: no toca la lista original');
  t(aplicarCoord(filas, undefined) === filas && aplicarCoord(filas, {}) === filas, 'coordenadas: sin correcciones devuelve la misma lista');
  t(aplicarCoord(filas, { Q9: [1, 2] }).every((f, i) => f === filas[i]), 'coordenadas: un número que no está en la lista no cambia nada');
}

// ---------- etapa 4: un «castillo» de OpenStreetMap que por su nombre es un palacio se llama palacio (Biskupska palača en Zadar, Pałac Mielżyńskich en Poznań) ----------
{
  const { tipoOsm } = await import('../../scripts/importador/nativos.mjs');
  const pal = (name, extra = {}) => tipoOsm({ name, historic: 'castle', ...extra });
  t(['Biskupska palača', 'Pałac Mielżyńskich', 'Palác Kinských', 'Palatul Culturii', 'Palazzo Ducale', 'Palais Lascaris', 'Old Palace', 'Pálffy palota'].every(n => pal(n).etiqueta === 'Palacio' && pal(n).tipo === 'palacio'), 'OSM nativo: un «castle» con palacio en el nombre (en croata, polaco, checo, rumano, italiano, francés, inglés y húngaro) es un palacio', ['Biskupska palača', 'Pałac Mielżyńskich', 'Palác Kinských', 'Palatul Culturii', 'Palazzo Ducale', 'Palais Lascaris', 'Old Palace', 'Pálffy palota'].map(n => pal(n).etiqueta));
  t(['Castello della Guaita', 'Fort Stoja', 'Citadela', 'Torre del Montale', 'Schloss Vaduz', 'Hrad Kost'].every(n => pal(n).etiqueta === 'Castillo' && pal(n).tipo === 'castillo'), 'OSM nativo: castillos, fuertes, torres y ciudadelas siguen siendo «Castillo»', ['Castello della Guaita', 'Fort Stoja', 'Citadela', 'Torre del Montale'].map(n => pal(n).etiqueta));
  t(tipoOsm({ historic: 'castle' }).etiqueta === 'Castillo' && tipoOsm({ name: 'Palace', historic: 'palace' }).etiqueta === 'Palacio' && tipoOsm({ name: 'Fortezza', historic: 'fort' }).etiqueta === 'Fuerte', 'OSM nativo: sin nombre sigue como antes; historic=palace sigue siendo palacio y historic=fort sigue siendo fuerte');
  t(tipoOsm({ name: 'Palace Hotel', tourism: 'hotel', historic: 'castle' }) === null, 'OSM nativo: un hotel con palacio en el nombre sigue sin ser un lugar para visitar');
  t(pal('Biskupska palača').base === tipoOsm({ historic: 'castle' }).base, 'OSM nativo: el palacio conserva los puntos propios del castillo (la etiqueta cambia, no la importancia)');
}

done();
