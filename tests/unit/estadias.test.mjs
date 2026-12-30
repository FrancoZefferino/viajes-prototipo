// v58.66 · Volver a la misma ciudad (OK de Franco, 30/12/2026)
// Una ciudad que aparece más de una vez en el viaje (Madrid → Barcelona → Madrid) se arma de una sola vez, con todos sus días juntos, para que
// ningún lugar se repita y cada uno quede en el día que mejor le va. Antes cada tramo se armaba por separado y la vuelta repetía lo ya visto.
//   · Se juntan los tramos de la MISMA ciudad con el MISMO alojamiento (los dos sin cargar, o cargados a 50 m o menos).
//   · Con alojamientos distintos, o si una fecha se repite dentro de la ciudad, cada estadía se arma aparte, en orden, y la segunda no
//     vuelve a proponer lo que puso la primera ni lo que tiene entrada para un día de la otra.
// Acá, las reglas como funciones puras (lib/estadias.js). El armado de verdad se comprueba en tests/browser/t84.py.
import { t, done } from './fakeenv.mjs';
const { mismoAlojamiento, tandasDeArmado, tomadoPorOtras } = await import('../../src/lib/estadias.js');

const H1 = { lat: 40.4168, lng: -3.7038, label: 'Hotel Sol' };
const H1cerca = { lat: 40.41705, lng: -3.7038, label: 'Hotel Sol (otra búsqueda)' };   // a unos 28 m
const H2 = { lat: 40.4380, lng: -3.6900, label: 'Hotel lejos' };                          // a más de 2 km
const leg = (id, city, hotel = null) => ({ id, city, hotel });
// los días del viaje como los da journeys(): k seguido, cada tramo con sus fechas (el día de cambio de ciudad aparece en los dos tramos)
const dias = spec => { let k = 0; return spec.flatMap(([legId, fechas]) => fechas.map(date => ({ k: k++, legId, date }))); };
const MBM = [['L1', ['2027-01-19', '2027-01-20', '2027-01-21', '2027-01-22']], ['L2', ['2027-01-22', '2027-01-23', '2027-01-24', '2027-01-25']], ['L3', ['2027-01-25', '2027-01-26']]];
const ver = ts => ts.map(x => `${x.city}:${x.legIds.join('+')}:${x.ks.join(',')}`).join(' | ');

// --- mismoAlojamiento
t(mismoAlojamiento(null, null) && mismoAlojamiento(undefined, null), 'sin alojamiento en ninguna de las dos estadías: es «el mismo»');
t(mismoAlojamiento(H1, { ...H1 }), 'el mismo punto: mismo alojamiento');
t(mismoAlojamiento(H1, H1cerca), 'a menos de 50 m (el mismo hotel buscado dos veces): mismo alojamiento');
t(!mismoAlojamiento(H1, H2), 'a más de 2 km: alojamientos distintos');
t(!mismoAlojamiento(H1, null) && !mismoAlojamiento(null, H1), 'uno cargado y el otro no: no se sabe si es el mismo, se toman como distintos');

// --- tandasDeArmado
{
  const ts = tandasDeArmado([leg('L', 'roma')], dias([['L', ['2027-01-19', '2027-01-20', '2027-01-21']]]));
  t(ts.length === 1 && ts[0].city === 'roma' && ts[0].ks.join() === '0,1,2' && ts[0].hotel === null, 'un solo tramo: una tanda con sus días, como siempre', ver(ts));
}
{
  const ts = tandasDeArmado([leg('L1', 'madrid'), leg('L2', 'barcelona')], dias(MBM.slice(0, 2)));
  t(ver(ts) === 'madrid:L1:0,1,2,3 | barcelona:L2:4,5,6,7', 'dos ciudades distintas: una tanda por ciudad, en el orden del viaje', ver(ts));
}
{
  const legs = [leg('L1', 'madrid'), leg('L2', 'barcelona'), leg('L3', 'madrid')];
  const ts = tandasDeArmado(legs, dias(MBM));
  t(ver(ts) === 'madrid:L1+L3:0,1,2,3,8,9 | barcelona:L2:4,5,6,7', 'Madrid → Barcelona → Madrid sin alojamiento: los días de Madrid van juntos en una tanda', ver(ts));
  t(ts[0].dates.join() === '2027-01-19,2027-01-20,2027-01-21,2027-01-22,2027-01-25,2027-01-26', 'la tanda trae la fecha de cada día, en el mismo orden que sus días', ts[0].dates);
  t(JSON.stringify(legs) === JSON.stringify([leg('L1', 'madrid'), leg('L2', 'barcelona'), leg('L3', 'madrid')]), 'no cambia los tramos que recibe');
}
{
  const ts = tandasDeArmado([leg('L1', 'madrid', H1), leg('L2', 'barcelona'), leg('L3', 'madrid', H1cerca)], dias(MBM));
  t(ver(ts) === 'madrid:L1+L3:0,1,2,3,8,9 | barcelona:L2:4,5,6,7' && ts[0].hotel === H1, 'mismo alojamiento en las dos estadías: van juntas, con ese alojamiento', ver(ts));
}
{
  const ts = tandasDeArmado([leg('L1', 'madrid', H1), leg('L2', 'barcelona'), leg('L3', 'madrid', H2)], dias(MBM));
  t(ver(ts) === 'madrid:L1:0,1,2,3 | barcelona:L2:4,5,6,7 | madrid:L3:8,9' && ts[0].hotel === H1 && ts[2].hotel === H2, 'alojamientos distintos: cada estadía es una tanda, en orden y con el suyo', ver(ts));
}
{
  const ts = tandasDeArmado([leg('L1', 'madrid', H1), leg('L2', 'barcelona'), leg('L3', 'madrid')], dias(MBM));
  t(ver(ts) === 'madrid:L1:0,1,2,3 | barcelona:L2:4,5,6,7 | madrid:L3:8,9', 'una estadía con alojamiento y la otra sin: tandas aparte', ver(ts));
}
{
  // Madrid, un día en Toledo como tramo y vuelta a Madrid el mismo día: el 22 aparece dos veces en Madrid
  const ts = tandasDeArmado([leg('L1', 'madrid'), leg('L2', 'toledo'), leg('L3', 'madrid')],
    dias([['L1', ['2027-01-21', '2027-01-22']], ['L2', ['2027-01-22']], ['L3', ['2027-01-22', '2027-01-23']]]));
  t(ver(ts) === 'madrid:L1:0,1 | toledo:L2:2 | madrid:L3:3,4', 'si una fecha se repite dentro de la misma ciudad, esas estadías no se juntan', ver(ts));
}
{
  // solo se arma la vuelta (los primeros días ya estaban armados y no se eligieron)
  const soloVuelta = dias(MBM).filter(d => d.legId === 'L3');
  const ts = tandasDeArmado([leg('L1', 'madrid'), leg('L2', 'barcelona'), leg('L3', 'madrid')], soloVuelta);
  t(ver(ts) === 'madrid:L3:8,9', 'un tramo sin días para armar no da tanda; la vuelta sola sale con sus días', ver(ts));
  t(tandasDeArmado([leg('L1', 'madrid')], []).length === 0, 'sin días para armar no hay tandas');
}
{
  // tres estadías en la misma ciudad, dos con un alojamiento y la del medio con otro
  const ts = tandasDeArmado([leg('L1', 'roma', H1), leg('L2', 'florencia'), leg('L3', 'roma', H2), leg('L4', 'napoles'), leg('L5', 'roma', H1)],
    dias([['L1', ['2027-03-01', '2027-03-02']], ['L2', ['2027-03-03']], ['L3', ['2027-03-04']], ['L4', ['2027-03-05']], ['L5', ['2027-03-06', '2027-03-07']]]));
  t(ver(ts) === 'roma:L1+L5:0,1,5,6 | florencia:L2:2 | roma:L3:3 | napoles:L4:4', 'tres estadías: se juntan las del mismo alojamiento; la otra va aparte, donde aparece', ver(ts));
}
{
  // los días pueden llegar desordenados: la tanda los devuelve en orden de viaje, con su fecha al lado
  const d = dias(MBM).reverse();
  const ts = tandasDeArmado([leg('L1', 'madrid'), leg('L2', 'barcelona'), leg('L3', 'madrid')], d);
  t(ts[0].ks.join() === '0,1,2,3,8,9' && ts[0].dates[4] === '2027-01-25', 'los días de la tanda quedan en orden de viaje aunque lleguen desordenados', ver(ts));
}

// --- lo que ya se mantiene en dos estadías (completar días de un viaje armado antes de la v58.66, que ya trae repetidos)
{
  const legs = [leg('L1', 'madrid'), leg('L2', 'barcelona'), leg('L3', 'madrid')];
  const con = (spec, tiene) => dias(spec).map(d => (tiene[d.k] ? { ...d, tiene: tiene[d.k] } : d));
  t(ver(tandasDeArmado(legs, con(MBM, { 1: ['m-prado'], 9: ['m-prado'] }))) === 'madrid:L1:0,1,2,3 | barcelona:L2:4,5,6,7 | madrid:L3:8,9',
    'si las dos estadías ya tienen el mismo lugar (se mantiene en un día de cada una), no se juntan: cada una se completa viendo lo suyo', ver(tandasDeArmado(legs, con(MBM, { 1: ['m-prado'], 9: ['m-prado'] }))));
  t(ver(tandasDeArmado(legs, con(MBM, { 1: ['m-prado'], 9: ['m-sol'] }))) === 'madrid:L1+L3:0,1,2,3,8,9 | barcelona:L2:4,5,6,7',
    'si lo que se mantiene en cada estadía es distinto, se juntan igual', ver(tandasDeArmado(legs, con(MBM, { 1: ['m-prado'], 9: ['m-sol'] }))));
  t(ver(tandasDeArmado(legs, con(MBM, { 1: ['m-prado', 'm-sol'], 2: ['m-prado'] }))) === 'madrid:L1+L3:0,1,2,3,8,9 | barcelona:L2:4,5,6,7',
    'un lugar repetido dentro de la misma estadía no separa nada (el caso es entre estadías)');
  const tres = [leg('A', 'madrid'), leg('B', 'toledo'), leg('C', 'madrid'), leg('D', 'toledo'), leg('E', 'madrid')];
  const esp = [['A', ['2027-01-19', '2027-01-20']], ['B', ['2027-01-20', '2027-01-21']], ['C', ['2027-01-21', '2027-01-22']], ['D', ['2027-01-22', '2027-01-23']], ['E', ['2027-01-23', '2027-01-24']]];
  t(ver(tandasDeArmado(tres, con(esp, { 0: ['m-prado'], 9: ['m-prado'] }))) === 'madrid:A+C:0,1,4,5 | toledo:B+D:2,3,6,7 | madrid:E:8,9',
    'con tres estadías, la que repite algo de las ya juntadas va aparte; las otras dos siguen juntas', ver(tandasDeArmado(tres, con(esp, { 0: ['m-prado'], 9: ['m-prado'] }))));
}
// --- tramos que se arman aparte (planAll lo pide para una ciudad con excursiones elegidas)
{
  const legs = [{ ...leg('L1', 'madrid'), aparte: true }, leg('L2', 'barcelona'), { ...leg('L3', 'madrid'), aparte: true }];
  t(ver(tandasDeArmado(legs, dias(MBM))) === 'madrid:L1:0,1,2,3 | barcelona:L2:4,5,6,7 | madrid:L3:8,9',
    'los tramos marcados «aparte» no se juntan aunque sean de la misma ciudad y el mismo alojamiento', ver(tandasDeArmado(legs, dias(MBM))));
  const mezcla = [leg('A', 'roma'), { ...leg('B', 'madrid'), aparte: true }, leg('C', 'roma'), { ...leg('D', 'madrid'), aparte: true }];
  const esp = [['A', ['2027-01-19', '2027-01-20']], ['B', ['2027-01-20', '2027-01-21']], ['C', ['2027-01-21', '2027-01-22']], ['D', ['2027-01-22', '2027-01-23']]];
  t(ver(tandasDeArmado(mezcla, dias(esp))) === 'roma:A+C:0,1,4,5 | madrid:B:2,3 | madrid:D:6,7', 'lo de «aparte» vale tramo por tramo: las demás ciudades se siguen juntando', ver(tandasDeArmado(mezcla, dias(esp))));
  t(!('aparte' in tandasDeArmado(legs, dias(MBM))[0]), 'la tanda no arrastra la marca');
}
// --- tomadoPorOtras: lo que una tanda no puede volver a proponer
{
  const vuelta = { city: 'madrid', hotel: H2, legIds: ['L3'], ks: [8, 9], dates: ['2027-01-25', '2027-01-26'] };
  const ida = { city: 'madrid', hotel: H1, legIds: ['L1'], ks: [0, 1, 2, 3], dates: [] };
  t(tomadoPorOtras(vuelta, ['m-prado', 'm-retiro', 'm-prado'], []).join() === 'm-prado,m-retiro', 'lo que ya puso otra estadía de la ciudad no se vuelve a proponer (sin repetir ids)');
  t(tomadoPorOtras(ida, [], [{ id: 'm-palacio', k: 8 }]).join() === 'm-palacio', 'un lugar con entrada para un día de la otra estadía no se propone en esta');
  t(tomadoPorOtras(vuelta, [], [{ id: 'm-palacio', k: 8 }]).length === 0, 'la entrada de un día de esta misma estadía no saca el lugar');
  t(tomadoPorOtras(ida, [], [{ id: 'm-palacio', k: 8 }, { id: 'm-palacio', k: 1 }]).length === 0, 'con entrada en las dos estadías, el lugar sigue disponible en cada una (va en sus dos fechas)');
  t(tomadoPorOtras(ida, ['m-sol'], [{ id: 'm-palacio', k: 9 }, { id: 'm-prado', k: 2 }]).join() === 'm-sol,m-palacio', 'se suman las dos razones: lo ya puesto y lo que tiene entrada en la otra');
}
done();
