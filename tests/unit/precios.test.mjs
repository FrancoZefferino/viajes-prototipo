// Precios con estados y una sola regla de visita exterior (v58.3, incidencias 94 y 84 de la auditoría de la v58.2):
// un precio que no se conoce NUNCA cuenta como gratis, y un museo nunca se ofrece «desde afuera».
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const D = await import('../../src/data/index.js');
const C = await import('../../src/data/cities.js');
const P = await import('../../src/lib/price.js');
const X = await import('../../src/lib/exterior.js');
const { isFree } = await import('../../src/lib/explore.js');
const { priceKind, priceStatus, isFreeKind, isPaidKind, isFreePlace, openAir, priceBadge, FREE_CATS } = P;
const { canExterior, exteriorState, autoOutside } = X;

// lugares sintéticos con la forma de los reales
const gen = (id, cat, name, price, est) => ({ id, cat, name, price, est, closed: [], city: 'madrid' });
const mano = (id, cat, name, price) => ({ id, cat, name, price, closed: [], city: 'madrid' });

// ---- de dónde viene el dato del precio
t(FREE_CATS.join() === 'monumento,museo,parque', 'el precio solo importa en monumentos, museos y parques');
t(priceStatus(mano('m-x', 'monumento', 'Algo', 5)) === 'manual', 'ciudades armadas a mano: «manual» (sin fuente ni fecha: sin verificar)');
t(priceStatus(gen('wd-Q1', 'monumento', 'Algo', 5, 'v')) === 'confirmado', 'importado sin marca de precio estimado: «confirmado» (lo estimado de horario o de duración no cuenta)');
t(priceStatus(gen('wd-Q1', 'monumento', 'Algo', 5, '')) === 'confirmado', 'importado sin marcas: «confirmado»');
t(priceStatus(gen('wd-Q1', 'monumento', 'Algo', 5, 'hpv')) === 'estimado', 'importado con la marca «p»: «estimado»');
t(priceStatus({ id: 'u1abc', cat: 'monumento', mine: true, price: null }) === 'propio', 'un lugar que agregaste vos: «propio»');
t(priceStatus(gen('r1', 'restaurante', 'Un restaurante', 0, '')) === null && priceStatus(null) === null, 'restaurantes, tiendas, paseos y excursiones no tienen estado de precio, y sin datos no explota');

// ---- el tipo de precio (lo que miran el filtro, las etiquetas, el planificador y el presupuesto)
t(priceKind(mano('m-x', 'monumento', 'Un monumento', 0)) === 'libre', 'a mano y gratis: «libre»');
t(priceKind(mano('m-x', 'museo', 'Un museo', 15)) === 'pago', 'a mano y de pago: «pago»');
t(priceKind(gen('wd-Q2', 'monumento', 'Iglesia de San Jorge', 0, 'v')) === 'libre', 'importado con precio confirmado en 0: «libre»');
t(priceKind(gen('wd-Q3', 'monumento', 'Palacio de Topkapı', 11, 'pv')) === 'estPago', 'importado con precio estimado mayor que 0: «estPago»');
t(priceKind(gen('wd-Q4', 'monumento', 'Palacio de Topkapı', 11, 'v')) === 'pago', 'importado con precio confirmado mayor que 0: «pago»');
t(priceKind(gen('wd-Q5', 'monumento', 'Plaza Taksim', 0, 'hpv')) === 'estLibre', 'estimado en 0 y al aire libre (una plaza): «estLibre»');
t(priceKind(gen('wd-Q6', 'parque', 'Parque de María Luisa', 0, 'pv')) === 'estLibre', 'estimado en 0 y es un parque: «estLibre»');
t(priceKind(gen('wd-Q7', 'monumento', 'Santa Sofía', 0, 'pv')) === 'sinDato', 'estimado en 0 y NO es de aire libre (una iglesia o mezquita): «sinDato», no gratis');
t(priceKind(gen('wd-Q8', 'museo', 'Museo de la Ciudad', 0, 'pv')) === 'sinDato', 'un museo con 0 estimado: «sinDato»');
t(priceKind(gen('wd-Q9', 'parque', 'Jardín Botánico de Madrid', 0, 'pv')) === 'sinDato', 'un jardín botánico o un zoo no se dan por gratis: «sinDato»');
t(priceKind({ id: 'u1abc', cat: 'monumento', mine: true, price: null }) === 'sinDato', 'un lugar tuyo sin precio cargado: «sinDato» (vacío = no se sabe)');
t(priceKind({ id: 'u1abc', cat: 'monumento', mine: true, price: 0 }) === 'libre' && priceKind({ id: 'u1abd', cat: 'monumento', mine: true, price: 7 }) === 'pago', 'un lugar tuyo con 0 es gratis y con importe es de pago (lo que cargaste vos vale)');
t(priceKind(gen('r1', 'restaurante', 'Un restaurante', 0, '')) === null && priceKind(gen('p1', 'paseo', 'Un paseo', 0, '')) === null && priceKind(gen('e1', 'excursion', 'Una excursión', 0, '')) === null && priceKind(null) === null, 'lo que no es monumento, museo o parque: sin tipo de precio');
t(isFreeKind('libre') && isFreeKind('estLibre') && !isFreeKind('sinDato') && !isFreeKind('pago') && !isFreeKind('estPago') && !isFreeKind(null), 'son gratis «libre» y «estLibre»; «sinDato» no');
t(isPaidKind('pago') && isPaidKind('estPago') && !isPaidKind('sinDato') && !isPaidKind('libre') && !isPaidKind(null), 'son de pago «pago» y «estPago»');
t(isFreePlace(mano('m-x', 'monumento', 'Un monumento', 0)) && !isFreePlace(gen('wd-Q7', 'monumento', 'Santa Sofía', 0, 'pv')) && isFreePlace({ id: 'r1', cat: 'restaurante', price: 0 }) && !isFreePlace({ id: 'r2', cat: 'restaurante', price: 12 }), 'isFreePlace: en lo que lleva precio mira el tipo; en lo demás (restaurantes, paseos) el 0 de siempre');

// ---- qué es «al aire libre» (muy prudente: ante la duda no lo es)
const aire = (name, cat = 'monumento') => openAir(gen('wd-Q0', cat, name, 0, 'pv'));
for (const n of ['Plaza Mayor', 'Piazza Navona', 'Place de la Concorde', 'Alexanderplatz', 'Puente de Carraia', 'Quaibrücke', 'Fuente Wittelsbacher', 'Fontana di Trevi', 'Murallas de Constantinopla', 'Písecká brána', 'Obelisco de Teodosio', 'Columna de Constantino', 'Monumento a Wellington', 'Acueducto de Valente', 'Baker Street', 'Paseo del Prado', 'Piața C. A. Rosetti', 'Casco antiguo de Bruselas'])
  t(aire(n), `«${n}»: al aire libre`);
t(aire('Parque de María Luisa', 'parque') && aire('Hyde Park', 'parque'), 'cualquier parque común: al aire libre');
for (const n of ['Basílica de San Pedro', 'Mezquita Azul', 'Santa Sofía', 'Iglesia de San Jorge', 'Catedral de San Olaf de Bergen', 'Teatro Olympia de Dublín', 'Plaza de toros de Illumbe', 'Torre de Gálata', 'Palacio de Topkapı', 'Cementerio central de Žale', 'Sinagoga de Cracovia', 'Mercado de la Plaza', 'Estación de Plaza'])
  t(!aire(n), `«${n}»: no se da por gratis`);
t(!aire('Jardín Botánico', 'parque') && !aire('Zoo de la ciudad', 'parque') && !aire('Parque de atracciones', 'parque') && !aire('Acuario', 'parque'), 'un parque que en realidad es un jardín botánico, un zoo, un acuario o un parque de atracciones: no');
t(!aire('Plaza del Museo', 'museo') && !aire('Museo del Prado', 'museo'), 'un museo nunca es de aire libre');
t(!openAir(null) && !openAir({}), 'sin datos no explota');

// ---- etiquetas de la lista
t(JSON.stringify(priceBadge(mano('m-x', 'monumento', 'Un monumento', 0))) === '{"cls":"free","text":"Gratis"}', 'etiqueta «Gratis» para lo gratis confirmado o armado a mano');
t(JSON.stringify(priceBadge(gen('wd-Q5', 'monumento', 'Plaza Taksim', 0, 'hpv'))) === '{"cls":"free est","text":"Gratis (estimado)"}', 'etiqueta «Gratis (estimado)» para lo estimado al aire libre');
t(JSON.stringify(priceBadge(gen('wd-Q7', 'monumento', 'Santa Sofía', 0, 'pv'))) === '{"cls":"unk","text":"Precio sin confirmar"}', 'etiqueta «Precio sin confirmar» cuando no se sabe');
t(priceBadge(mano('m-x', 'museo', 'Un museo', 15)) === null && priceBadge(gen('wd-Q3', 'monumento', 'Palacio', 11, 'pv')) === null && priceBadge({ id: 'r1', cat: 'restaurante', price: 0 }) === null, 'lo de pago y lo que no lleva precio no llevan etiqueta de precio');

// ---- el catálogo real
const all = [];
for (const c of C.CITIES) { D.setCityData(c.id); for (const it of D.cityItems(c.id)) all.push(it); }
const prm = all.filter(it => FREE_CATS.includes(it.cat) && !it.mine);
const imp = prm.filter(it => /^wd-/.test(it.id)), man = prm.filter(it => !/^wd-/.test(it.id));
const estP = it => String(it.est || '').includes('p');
t(imp.length > 3000 && man.length > 250, `hay lugares importados y escritos a mano (${imp.length} y ${man.length})`);
t(imp.every(it => { const k = priceKind(it); return it.price > 0 ? (estP(it) ? k === 'estPago' : k === 'pago') : (estP(it) ? (k === 'estLibre' || k === 'sinDato') : k === 'libre'); }), 'importados: cada lugar queda en el tipo que dicen sus datos', imp.filter(it => { const k = priceKind(it); return !(it.price > 0 ? (estP(it) ? k === 'estPago' : k === 'pago') : (estP(it) ? (k === 'estLibre' || k === 'sinDato') : k === 'libre')); }).slice(0, 3).map(it => it.id));
t(!imp.some(it => estP(it) && it.price === 0 && priceKind(it) === 'libre'), 'ningún gratis estimado se vuelve «libre» (confirmado)');
t(man.every(it => priceKind(it) === (it.price > 0 ? 'pago' : 'libre')), 'las ciudades armadas a mano: solo «libre» o «pago»');
const estFree = imp.filter(it => estP(it) && it.price === 0), nAire = estFree.filter(it => priceKind(it) === 'estLibre').length, nSin = estFree.filter(it => priceKind(it) === 'sinDato').length;
t(estFree.length > 2000 && nAire + nSin === estFree.length, `los gratis estimados se reparten en aire libre y sin dato (${nAire} + ${nSin} = ${estFree.length})`);
t(nAire > 500 && nSin > 1000, 'hay cientos de aire libre y más de mil sin dato (iglesias, mezquitas, museos…): eso ya no se da por gratis', { nAire, nSin });
// casos conocidos
const id = x => D.BY_ID[x];
t(id('wd-Q12506') && priceKind(id('wd-Q12506')) === 'sinDato', 'Santa Sofía (Estambul): sin dato (hoy cobra entrada a extranjeros)', id('wd-Q12506') && priceKind(id('wd-Q12506')));
t(id('wd-Q80541') && priceKind(id('wd-Q80541')) === 'sinDato', 'Mezquita Azul: sin dato');
t(id('wd-Q4484') && priceKind(id('wd-Q4484')) === 'estLibre' && id('wd-Q81523') && priceKind(id('wd-Q81523')) === 'estLibre', 'puentes de Estambul: gratis (estimado)');
t(id('wd-Q170495') && priceKind(id('wd-Q170495')) === 'estPago', 'Palacio de Topkapı: de pago (estimado)');
t(priceKind(id('m-prado')) === 'pago' && priceKind(id('r-sanpedro')) === 'libre', 'Prado: pago; San Pedro (Roma): libre');
const sinDatoCat = imp.filter(it => priceKind(it) === 'sinDato');
t(sinDatoCat.every(it => it.price === 0 && estP(it)), 'un «sinDato» siempre es un 0 estimado: no pierde ningún precio');

// ---- «Gratis» en Explorar: lo que no se sabe no es gratis
t(isFree(mano('m-x', 'monumento', 'Un monumento', 0)) && isFree(gen('wd-Q5', 'monumento', 'Plaza Taksim', 0, 'hpv')) && isFree(gen('wd-Q2', 'parque', 'Parque', 0, 'v')), '«Gratis»: lo libre y lo estimado al aire libre');
t(!isFree(gen('wd-Q7', 'monumento', 'Santa Sofía', 0, 'pv')) && !isFree(mano('m-x', 'museo', 'Un museo', 15)) && !isFree(gen('wd-Q3', 'monumento', 'Palacio', 11, 'pv')), '«Gratis»: ni lo que no se sabe ni lo de pago');
t(!isFree({ id: 'r1', cat: 'restaurante', price: 0 }), '«Gratis»: los restaurantes y tiendas no se filtran por precio');
const filtrados = all.filter(it => isFree(it));
t(filtrados.length > 0 && filtrados.every(it => { const k = priceKind(it); return k === 'libre' || k === 'estLibre'; }), `«Gratis» en todo el catálogo: ${filtrados.length} lugares, todos libres o estimados al aire libre`);
t(!filtrados.some(it => priceKind(it) === 'sinDato'), 'y ninguno es «sinDato»');

// ---- una sola regla de visita exterior (incidencia 84)
t(exteriorState(id('r-coliseo')) === 'si' && exteriorState(id('eiffel')) === 'si', 'lo armado a mano y listado como «sí»: sí');
t(exteriorState(id('saintechapelle')) === 'no' && exteriorState(id('catacumbas')) === 'no', 'lo listado como «no»: no');
t(exteriorState(id('r-sanpedro')) === 'no', 'lo gratis no necesita visita exterior: no');
t(exteriorState(mano('m-zzz', 'monumento', 'Algo sin listar', 12)) === 'sd', 'lo armado a mano que no está en ninguna lista: sin dato (no se ofrece)');
t(exteriorState(gen('wd-Q3', 'monumento', 'Palacio de Topkapı', 11, 'pv')) === 'si', 'importado de pago estimado y de tipo palacio: sí');
t(exteriorState(gen('wd-Q7', 'monumento', 'Catedral de Bergen', 0, 'pv')) === 'si', 'importado con precio sin confirmar y de tipo catedral: sí (siempre se ve por fuera sin pagar)');
t(exteriorState(gen('wd-Q2943', 'monumento', 'Capilla Sixtina', 0, 'pv')) === 'sd', 'una capilla sin precio (la Capilla Sixtina está dentro de los Museos Vaticanos): sin dato, no se ofrece');
t(exteriorState(gen('wd-Q14', 'monumento', 'Capilla de San José', 6, 'pv')) === 'si', 'una capilla con precio estimado sigue como siempre: sí (regla de la v58.2)');
t(exteriorState(gen('wd-Q2', 'monumento', 'Catedral de Bergen', 0, 'v')) === 'no', 'importado con precio confirmado en 0: no hace falta');
t(exteriorState(gen('wd-Q5', 'monumento', 'Plaza Taksim', 0, 'hpv')) === 'no', 'una plaza gratis (estimada): no hace falta');
t(exteriorState(gen('wd-Q10', 'monumento', 'Cisterna Basílica', 11, 'pv')) === 'no', 'lo que se ve solo por dentro (una cisterna): no');
t(exteriorState(gen('wd-Q11', 'monumento', 'Catacumbas de Roma', 0, 'pv')) === 'no', 'lo que se ve solo por dentro y no tiene precio: no');
t(exteriorState(mano('m-prado', 'museo', 'Museo del Prado', 15)) === 'no', 'museo armado a mano: no');
t(exteriorState(gen('wd-Q12', 'museo', 'Museo del Palacio Real', 12, 'pv')) === 'no' && exteriorState(gen('wd-Q13', 'museo', 'Museo del Castillo', 0, 'pv')) === 'no', 'museo importado: no, aunque el nombre diga «palacio» o «castillo»');
t(exteriorState({ id: 'u1abc', cat: 'monumento', mine: true, price: 5 }) === 'no' && exteriorState({ id: 'c1', cat: 'paseo', price: 0, custom: true }) === 'no' && exteriorState(null) === 'no', 'lo tuyo, los paseos y sin datos: no');
t(all.every(it => canExterior(it) === (exteriorState(it) === 'si')), 'canExterior es exactamente exteriorState === «si»');
const museos = all.filter(it => it.cat === 'museo');
t(museos.length > 900 && museos.every(it => exteriorState(it) !== 'si'), `ninguno de los ${museos.length} museos se ofrece «desde afuera»`);
const siImp = all.filter(it => /^wd-/.test(it.id) && it.cat === 'monumento' && exteriorState(it) === 'si');
t(siImp.length > 600 && siImp.every(it => priceKind(it) !== 'libre' && priceKind(it) !== 'estLibre'), `${siImp.length} importados se ofrecen por fuera y ninguno es gratis`);
const sdNuevos = siImp.filter(it => priceKind(it) === 'sinDato');
t(sdNuevos.length > 100, `y ${sdNuevos.length} de ellos son de precio sin confirmar (iglesias, catedrales…)`);

// ---- un lugar cerrado ese día no se convierte solo en «visita exterior» si no corresponde
const cerr = id('r-coliseo'), prado = id('m-prado');
t(autoOutside(cerr, {}) === true && autoOutside(cerr) === true, 'un lugar que se ve por fuera y quedó cerrado: se puede pasar a visita exterior');
t(autoOutside(prado, {}) === false, 'un museo cerrado NO se convierte solo en visita exterior');
t(autoOutside(cerr, { must: ['r-coliseo'] }) === false, 'una visita imprescindible NO se convierte sola');
t(autoOutside(cerr, { tickets: [{ placeId: 'r-coliseo', date: '2027-03-05' }] }) === false, 'con una entrada comprada (de cualquier fecha) NO se convierte sola');
t(autoOutside(cerr, { must: ['otro'], tickets: [{ placeId: 'otro', date: '2027-03-05' }] }) === true, 'lo imprescindible y las entradas de OTROS lugares no cuentan');
t(autoOutside(mano('m-zzz', 'monumento', 'Algo sin listar', 12), {}) === false && autoOutside(null, {}) === false, 'sin dato de exterior o sin lugar: no');
done();
