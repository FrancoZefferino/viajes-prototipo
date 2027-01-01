// v58.70 · La barra de abajo en las pantallas de crear el viaje (pedido de Franco del 31/12/2026): lo que no depende de cómo se dibuja.
//   · adónde lleva la flecha de cada pantalla (reemplaza a la ✕ en el celular)
//   · cuándo hay un viaje a medio armar que se puede seguir
//   · qué dice la portada de ese viaje
//   · qué se conserva de lo elegido en «Planificación inteligente» si mientras tanto cambiaron las ciudades del viaje
import { t, done } from './fakeenv.mjs';
const r = await import('../../src/lib/recorrido.js').catch(() => ({}));
const atras = r.atras || (() => undefined), hayBorrador = r.hayBorrador || (() => undefined), resumen = r.resumenBorrador || (() => undefined), podar = r.podar || (() => undefined);
t(['atras', 'hayBorrador', 'resumenBorrador', 'podar'].every(k => typeof r[k] === 'function'), 'recorrido.js trae atras, hayBorrador, resumenBorrador y podar');

// ---- la flecha
t(atras({ pant: 'pick', pais: null, abrio: null, sumando: false }) === 'salir', 'en la primera pantalla de destinos, la flecha sale');
t(atras({ pant: 'pick', pais: 'Italia', abrio: null, sumando: false }) === 'paises', 'con un país abierto vuelve a los países');
t(atras({ pant: 'pick', pais: 'Italia', abrio: 'Italia', sumando: false }) === 'paises', '«Cambiar» en las fechas del primer destino abre en el país: la flecha vuelve a los países, no sale');
t(atras({ pant: 'pick', pais: 'Italia', abrio: 'Italia', sumando: true }) === 'revisar', '«Agregar otro destino» abre en el país de la última ciudad: la flecha vuelve a «Revisá tu viaje»');
t(atras({ pant: 'pick', pais: 'Francia', abrio: 'Italia', sumando: true }) === 'paises', 'sumando una ciudad, si se pasó a otro país vuelve a los países');
t(atras({ pant: 'pick', pais: null, abrio: 'Italia', sumando: true }) === 'revisar', 'sumando una ciudad, desde los países vuelve a «Revisá tu viaje»');
t(atras({ pant: 'cal', tramo: null }) === 'ciudad', 'en las fechas de una ciudad recién elegida vuelve a elegir la ciudad');
t(atras({ pant: 'cal', tramo: 'L1' }) === 'cancelar', 'cambiando las fechas de una ciudad que ya estaba, cancela');
t(atras({ pant: 'rv' }) === 'salir', 'en «Revisá tu viaje», la flecha sale (el viaje queda a medio armar)');

// ---- ¿hay un viaje a medio armar?
const leg = (city, start, end) => ({ id: city, city, start, end });
t(hayBorrador(null) === false && hayBorrador({ legs: [] }) === false, 'sin nada elegido no hay borrador');
t(hayBorrador({ legs: [], vista: { pant: 'pick', pais: 'Italia' } }) === false, 'mirar las ciudades de un país no es haber elegido algo');
t(hayBorrador({ legs: [], vista: { pant: 'cal', cal: { city: 'roma' } } }) === true, 'con una ciudad elegida y las fechas a medio poner, sí');
t(hayBorrador({ legs: [leg('roma', '2027-03-01', '2027-03-05')] }) === true, 'con una ciudad y sus fechas, sí');

// ---- lo que dice la portada
const nom = id => ({ roma: 'Roma', florencia: 'Florencia', venecia: 'Venecia', milan: 'Milán' })[id];
t(resumen({ legs: [leg('roma', '2027-03-01', '2027-03-05')] }, nom) === 'Roma · 1–5 de marzo', 'una ciudad: nombre y fechas', resumen({ legs: [leg('roma', '2027-03-01', '2027-03-05')] }, nom));
t(resumen({ legs: [leg('roma', '2027-03-01', '2027-03-05'), leg('florencia', '2027-03-05', '2027-03-08')] }, nom) === 'Roma y Florencia · 1–8 de marzo', 'dos ciudades', resumen({ legs: [leg('roma', '2027-03-01', '2027-03-05'), leg('florencia', '2027-03-05', '2027-03-08')] }, nom));
const cuatro = [leg('roma', '2027-03-01', '2027-03-05'), leg('florencia', '2027-03-05', '2027-03-08'), leg('venecia', '2027-03-08', '2027-03-12'), leg('milan', '2027-03-12', '2027-03-14')];
t(resumen({ legs: cuatro }, nom) === 'Roma y 3 ciudades más · 1–14 de marzo', 'cuatro o más: la primera y cuántas más, como el título de Inicio (citiesTitle)', resumen({ legs: cuatro }, nom));
t(resumen({ legs: [], vista: { pant: 'cal', cal: { city: 'roma' } } }, nom) === 'Roma · sin fechas todavía', 'solo la ciudad: dice que faltan las fechas (no las inventa)', resumen({ legs: [], vista: { pant: 'cal', cal: { city: 'roma' } } }, nom));
t(resumen({ legs: [leg('roma', '2027-03-01', '2027-03-05'), leg('roma', '2027-03-08', '2027-03-10')] }, nom) === 'Roma · 1–10 de marzo', 'volver a la misma ciudad no la nombra dos veces', resumen({ legs: [leg('roma', '2027-03-01', '2027-03-05'), leg('roma', '2027-03-08', '2027-03-10')] }, nom));

// ---- lo elegido en el asistente cuando cambiaron las ciudades del viaje
const wz = { must: new Set(['a', 'b']), excl: new Set(['c']), exc: new Set(['d', 'e']) };
podar(wz, id => ['a', 'c', 'e'].includes(id));
t([...wz.must].join() === 'a' && [...wz.excl].join() === 'c' && [...wz.exc].join() === 'e', 'podar saca de las tres listas lo que ya no está en el viaje y deja lo demás', [[...wz.must], [...wz.excl], [...wz.exc]]);
done();
