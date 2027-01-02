// =====================================================================
// ARMADO AUTOMÁTICO DEL VIAJE
// Con los días, lo que le gusta al viajero (máximo por día de cada tipo de
// lugar), las excursiones elegidas y el ritmo, propone un viaje completo:
//  1. Las entradas ya compradas quedan fijas en su día.
//  2. Cada excursión ocupa un día completo, repartidas en el viaje y evitando
//     sus días de cierre.
//  3. Los lugares "principales" (monumentos, museos, caminatas y parques) se
//     eligen por importancia y tiempo disponible, se reparten por cercanía y
//     después se MEJORA el reparto: se prueban mover y cambiar lugares entre
//     días y se queda la combinación en la que la suma de los recorridos es
//     más corta. Dos días que pasan por la misma zona nunca son lo más corto:
//     si un día cruza por donde otro va a comer, ese lugar se pasa al día que
//     ya anda por ahí (y una caminata recomendada cuenta los lugares que
//     quedan en su camino, así no se recorre la misma calle de ida y vuelta).
//  4. Después se eligen las tiendas (y, si se pidieron, los paseos a pie): cada una va al día que ya pasa cerca
//     (el que menos alarga el recorrido), prefiriendo las más importantes.
//     Los restaurantes NO se arman solos (el motor no distingue bien qué es
//     cada uno y terminaba yendo de restaurante en restaurante): quedan en el
//     mapa y en Explorar para que cada viajero los sume a mano.
//  5. Se completan los días con tiempo libre y se hace una última mejora.
//  6. Se repite todo con muchos puntos de partida distintos y se queda el mejor; después se sigue buscando sobre ese
//     mejor (se mueven unos lugares y se vuelve a mejorar) mientras haya tiempo y sigan saliendo repartos mejores.
//     Al final los días se ordenan por cansancio (v58.59 · Caminatas 6A, reglas en lib/reparto.js): los días 3, 6 y 9 del viaje son
//     los que menos se caminan y los demás van de más a menos caminados (el primer día es el de más energía). Ningún día pierde visitas:
//     solo cambia el orden. Se mide con el «A pie» que muestra cada día. Desde la v58.74 lo más importante manda sobre el cansancio: el
//     día del monumento número uno va en los 2 primeros de la ciudad y el del museo número uno, en los 3 primeros (o el primero que se pueda).
//  7. DÍAS LIBRES: si todo lo que te gusta entra en menos días (una ciudad chica y muchos días), no se arman todos. Desde la v58.59 se
//     reparte sin exagerar: como mucho un 40 % más de días que los necesarios con jornadas llenas (5 → 7), y solo si ningún día baja de
//     media jornada (con un 10 % de tolerancia); los últimos quedan libres. No se reparte 1 lugar por día.
//  8. Además de los kilómetros, el objetivo castiga los recorridos de dos días que pasan por la misma zona
//     (kilómetros de un día que quedan a menos de 250 m del recorrido de otro).
//  9. PUEBLOS (v58.60, definido con Franco el 28/12/2026; la lista y la regla están en lib/pueblos.js y scripts/pueblos/): en un pueblo, su
//     paseo principal entra siempre, aunque no se hayan pedido paseos, y queda fijo en el primer día en el que entra (como una entrada con
//     fecha): los lugares del pueblo se juntan solos en ese día, porque comparten camino con el paseo. En las demás ciudades no cambia nada.
// 10. SUBIDAS (v58.61, definido con Franco el 29/12/2026; la regla y los datos están en lib/subidas.js y scripts/subidas/): en una ciudad con
//     funiculares o teleféricos cargados,
//       · los lugares de una misma subida van el MISMO DÍA (un solo viaje): ninguno entra a un día si otro de su subida ya está en otro;
//       · el viaje (dos esperas, ida, vuelta y lo que se camina arriba) ocupa tiempo del día: cuenta una vez por subida y por día, con el
//         del lugar más costoso de alcanzar de los que están ese día (tOf);
//       · un lugar de arriba está cerrado el día en que su subida no funciona (cierres con fecha del sitio oficial);
//       · las cumbres, los glaciares y los casos dudosos (fuera del armado) no se eligen nunca, y tampoco un lugar de arriba al que hay que
//         caminar desde la parada más que el máximo a pie por tramo del viajero. Lo imprescindible y lo que tiene entrada entran igual.
//     Que la subida principal sea obligatoria lo pide la pantalla, pasando su lugar principal como imprescindible (must).
//     En una ciudad sin subidas no cambia nada.
// 11. ZONAS Y PASEOS TÍPICOS (v58.68; las medidas y las cuentas están en lib/zonas.js). El diseño lo aprobó Franco el 30/12/2026; al medirlo,
//     el 31/12/2026, la regla de zona quedó más suave que la diseñada (no cuenta el salto más largo del día) y se sumaron la guarda de la
//     mejora y los cuidados para los favoritos y para lo imprescindible, que no estaban en el diseño. Para todas las ciudades:
//       · LO MÁS IMPORTANTE (los 3 primeros monumentos y los 3 primeros museos del catálogo de la ciudad) se elige antes que el resto (COLA)
//         y se reparte primero, empezando por lo que tiene menos días posibles (un museo que cierra un día del viaje) y por lo que más
//         tiempo lleva; la mejora no lo saca ni lo cambia por otro porque quede lejos. Si igual quedó afuera con los días llenos, entra
//         en el día donde menos hay que sacar (y, a igualdad, donde mejor queda) y salen de ahí las visitas de menos valor que hagan falta
//         (entraLoImportante). Los gustos de la persona mandan igual: no pasa los máximos por día, las exclusiones ni la jornada; lo que
//         ni así entra queda afuera (en 250 ciudades, 3 y 5 días, entra casi todo: ver el informe de la versión);
//       · LOS FAVORITOS DE LA PERSONA VAN ANTES QUE LO IMPORTANTE: se eligen primero, lo importante no los saca y al comparar repartos valen
//         como lo más importante de su tipo. Sin esto, en un viaje corto lo importante se llevaba el tiempo y los favoritos quedaban afuera;
//       · ZONA: el objetivo suma, por cada día, lo que cuestan sus saltos de más de 800 m (más cuanto más largos), SIN CONTAR EL MÁS LARGO
//         DEL DÍA (el traslado de «mañana en una zona, tarde en otra» se tolera): lo que se castiga es ir y volver. Así lo que no es
//         importante se acomoda cerca de lo que sí, o le deja el lugar a algo parecido que queda cerca. La regla ordena; no decide si un
//         paseo o una tienda se suman (eso se sigue decidiendo por los kilómetros: tiendasPass);
//       · MUSEOS: un día no lleva más de dos museos grandes (2 h o más), salvo por lo imprescindible o lo que tiene entrada. La mezcla de
//         tipos entre los días (VAR_W) queda como en la v58.67;
//       · PASEOS TÍPICOS (opción `tipicos`, la lista de la ciudad): si se pidieron paseos entran con los principales, hasta uno por día y en
//         el orden de la lista, dentro de la jornada normal (no la alargan como un imprescindible), y la mejora no los saca. Los demás
//         paseos se suman como siempre (punto 4). Sin `tipicos` o sin pedir paseos, esta parte no hace nada;
//       · LA MEJORA PIERDE MUCHOS MENOS LUGARES POR EL CAMINO: no deja un lugar en un día del que el paso de «sacar» lo sacaría por lejano
//         (sacable). No es una regla de zonas: es una falla que el armado ya tenía y que estas reglas dejaban a la vista (ver improve);
//       · UN IMPRESCINDIBLE ALARGA EL DÍA SOLO SI NO ENTRA DE OTRA FORMA: lo imprescindible se reparte antes que todo y primero dentro de la
//         jornada normal (el permiso de alargar el día queda para lo que no entró así: ver el reparto inicial), y la mejora no lo pasa a un
//         día para dejarlo más largo que el que deja (pasaMas; ver improve). Con lo importante protegido, sin esto los viajes con
//         imprescindibles quedaban con muchos más días largos que en la v58.67;
//       · LO QUE ESTO NO HACE: el armado sigue sin mirar la hora de cierre de un día común (decide por tiempo). Con lo importante adentro
//         casi siempre, alguna vez una visita termina unos minutos después de su cierre: eso lo corrige el repaso de horarios de la pantalla
//         (lib/dayfit.js), que no sabe qué es «importante» y puede cambiarla por otra parecida (tests/unit/catalogo.test.mjs lo mide).
// =====================================================================
import { ITEMS, BY_ID } from '../data/index.js';
import { distKm, pathLenKm, projectOnPath, islandOf, hm } from './utils.js';
import { dateAt, dayIndexOf, quickRoute, OUTSIDE_MIN, simulate, planDay } from './optimizer.js';
import { canExterior } from './exterior.js';
import { FREE_CATS, priceKind, priceValid, isPaidKind, isFreeKind, isFreePlace } from './price.js';
import { getCity } from '../data/cities.js';
import { START_MIN, finRecomendado } from './wizhours.js';
import { desgloseDia, totalDia } from './caminata.js';
import { ordenConVacios, hayOrden, esValle, cargaDe, topeDeDias, pisoDeDia, PRIMEROS, atrasoDe } from './reparto.js';
import { haySubidas, grupoDe, extraDe, cierreDe, esFueraDelArmado, kmDesdeParada, infoSubida, motivoDeCierre } from './subidas.js';
import { walkLimits } from './prefs.js';
import { AL_PASO, esPaseo, quedaAlPaso, ahorroAlPaso, seSumaSolo } from './alpaso.js';
import { ZONAS, costoDeSaltos, saltosDe, puestosDe, esImportante, esMuseoGrande } from './zonas.js';

const BUDGET = { tranquilo: 330, normal: 450, intenso: 570 }; // minutos de visitas + traslados por día
export const dayBudgetOf = pace => BUDGET[pace] || BUDGET.normal;    // lo usa también la reparación de lo que no entra en su horario (lib/dayfit.js)
const DAY0 = 570;   // 9:30, cuando arranca un día normal
// v58.72: hasta qué hora se puede usar una tarde cuando no hay hora de terminar: la recomendada para ese ritmo o, si el día de ese ritmo termina
// después (Intenso), esa. La pantalla usa la misma cuenta para decir «Sin tiempo».
export const finSinLimite = pace => Math.max(DAY0 + dayBudgetOf(pace) * 1.25, finRecomendado(pace));
export const MUST_SLACK = 1.4;   // un día con imprescindibles puede pasarse del tiempo normal hasta este factor
// Cuánto puede pasarse un día de su máximo de un tipo cuando el máximo es una guía (slack): +2 si el máximo es 3 o más, +1 si es 1 o 2
export const slackExtra = (cap, slack) => !slack || cap < 1 ? 0 : cap >= 3 ? 2 : 1;
const CORE = ['monumento', 'museo', 'parque'];   // las caminatas no se arman solas (salvo que se pidan: ver FLEXC); si no, se suman a mano, con un click
const FLEX = ['tienda'];   // restaurantes: fuera del armado automático, se agregan a mano
const BETA = 0.6;        // cuánto importa que los días queden parejos (km equivalentes por hora² de diferencia)
const FREE_LIFT = 0.35;  // «priorizar lo gratuito»: un lugar sin costo pesa como si estuviera en el puesto (puesto × 0,35) de su categoría
const FREE_KM = 2;      // y, al elegir entre dos lugares o decidir si un desvío vale la pena, se le descuentan estos km (igual que a un favorito)
const FAV_LIFT = 0.35;   // un favorito pesa como si estuviera en el puesto (puesto × 0,35) de su categoría
const FAV_KM = 2;       // un favorito «vale» hasta 2 km de recorrido extra (un imprescindible no tiene tope: entra sí o sí)
const RANK_KM = 0.06;    // cuánto "vale" cada puesto de importancia, medido en km de recorrido
const FLEX_MAX_KM = 2.5;  // una tienda no puede alargar el recorrido del día más que esto
const FILL_KM = 1.6;     // al completar días, un lugar nuevo no puede alargar el recorrido más que esto
const LEJOS_KM = 18;     // v58.74: castigo por cada día de atraso con el que terminaría el museo número uno; el monumento, el doble (ver `lejos`)
const OVERLAP_KM = 1.0;  // castigo (en km de recorrido) por cada lugar de OTRO día que queda sobre el camino de una caminata
const NEAR_KM = 0.6;     // a esta distancia del trazado de una caminata se considera "en su camino"
const PROX_KM = 0.6;     // dos lugares a menos de esto se prefieren en el mismo día (si no, el viajero vuelve a la misma zona otro día)
const PROX_W = 0.7;      // castigo (en km de recorrido) por separar dos lugares pegados; baja a 0 al llegar a PROX_KM
const MAX_MS = 2200;     // tope de tiempo total para probar variantes del reparto
const TRIES = 400;       // máximo de repartos "desde cero" que se prueban (se queda el mejor); cada uno tarda unos 15 ms
const START_SHARE = 0.4; // qué parte del tiempo se usa en probar arranques distintos (el resto, en mejorar el mejor)
const STALE_TRIES = 40;  // si pasan tantos arranques seguidos sin mejorar, se pasa a mejorar el mejor
const STALE_KICKS = 160; // si pasan tantas variantes del mejor seguidas sin mejorar, se deja de buscar
const REPARTO_SHARE = 0.6; // v58.59: los armados de prueba del reparto en días de más se hacen solo dentro de esta parte del tiempo (si no alcanza, no se reparte)
const REPARTO_MAX = 0.2;   // …y entre todos no usan más que esta parte del tiempo: es lo más que pierde la búsqueda cuando al final no se reparte
const SLICE_MS = 220;    // tiempo máximo de cada paso de búsqueda (entre paso y paso la pantalla puede respirar)
const FILL = 0.92;       // un día "lleno" ocupa esta parte del tiempo disponible; con eso se decide si sobran días
const CROSS_KM = 0.25;   // dos recorridos a menos de esto se consideran "pisados"
const SAMPLE_KM = 0.15;  // cada cuántos km se toma un punto de un recorrido para medir el pisado
const CROSS_W = 4.0;     // castigo (en km de recorrido) por cada km de un día que pisa el recorrido de otro
const MIN_LEN = 0.3;     // un día de un solo lugar "mide" al menos esto para el pisado
const PLACE_KM = 4.0;    // al comparar repartos, cada lugar incluido "vale" tanto (en km de recorrido)
const TOP_VAL = [120, 60, 36, 24, 12];  // y lo más importante de cada tipo vale mucho más: el nº 1 de su categoría suma 120 de más, el 2º 60, el 3º 36, el 4º 24 y el 5º 12 (después, nada).
const TOP_PARK = 0.5;   //   Los parques, la mitad: casi nunca son lo que se viene a ver. Así, con máximos por día altos y días variados,
//                          no se cambia el Coliseo ni los Museos Vaticanos por tres lugares chicos solo porque quedan más cerca.
const VAR_W = 1.0;       // variedad: castigo (en km de recorrido) por cada lugar de diferencia² entre lo que tiene un día de un tipo y lo que le tocaría si ese tipo se repartiera parejo
const DROP_KM = 2.0;     // un lugar que obliga a desviarse más que esto (km) se saca; los más importantes aguantan más desvío
const dropTol = r => DROP_KM + Math.max(0, 8 - (r ?? 8)) * 0.3;
const center = it => (it.end ? { lat: (it.lat + it.end.lat) / 2, lng: (it.lng + it.end.lng) / 2 } : it);
const mean = pts => ({ lat: pts.reduce((s, p) => s + p.lat, 0) / pts.length, lng: pts.reduce((s, p) => s + p.lng, 0) / pts.length });

// dates (opcional): la fecha de cada día a armar, si no son seguidos (la persona eligió qué días armar).
// exclude (opcional): lugares que ya están en otros días del viaje; no se vuelven a proponer.
// yaVisita (opcional, v58.67): de esos, los que el viaje VISITA en otros días (no los que la persona sacó). Solo lo mira «se suma solo»: no
//   suma algo pegado a un lugar que ya se visita otro día (la Plaza de Cibeles, si la Fuente de Cibeles está en otro día).
// slots (opcional): por cada día a armar, { from, until, keep }: desde qué hora (minutos) se arma, hasta qué hora (opcional: el día en que
//   se sale de una ciudad hay que terminar un rato antes del traslado: el margen de su medio, lib/transfers.js) y qué lugares tuyos ya tiene ese día (se completan: quedan, cuentan
//   para el recorrido y no se devuelven). Un día con menos de 75 minutos entre "desde" y "hasta" no se arma.
//   general (v58.72): true si ese "hasta" es la hora general del viaje (la misma para todos los días), no la de un traslado ni una propia del
//   día. Un día así es un día común: se ordena por cansancio, se reparte y puede quedar libre, como uno sin hora de terminar.
//   desdeGeneral (v58.74): true si ese "desde" es la hora general de empezar y es después de las 9:30 (todos los días arrancan a las 10:00, por ejemplo).
//   Al ordenar los días, ninguno es especial por eso: se cambian entre ellos. Para todo lo demás sigue siendo especial, como hasta la v58.73: no puede
//   quedar libre ni se reparte si sobran días.
// slack: los máximos por día son una guía y un día puede pasarse un poco (+2 si el máximo es 3 o más, +1 si es 1 o 2;
//   si es 0 sigue en 0). Así se juntan en un mismo día lugares que están a pocas cuadras. El total del viaje no cambia
//   y el tiempo del día sigue mandando. Sin slack, el máximo por día es exacto.
// dayBudget (opcional): gasto máximo por día en entradas y visitas con costo, POR PERSONA y en la moneda de la ciudad. Lo imprescindible, lo que ya
//   tiene entrada y lo tuyo no se tocan (pueden pasarlo); lo que el armado elige no lo pasa. Sin dayBudget no cambia nada.
// freeBias (opcional): prefiere los lugares sin costo cuando hay opciones parecidas (prioridad suave: suben de puesto y se les descuentan kilómetros). Sin freeBias no cambia nada.
// freeOnly (opcional, v58.3): «Solo actividades gratuitas» de verdad. De monumentos, museos y parques entra SOLO lo gratis (confirmado, armado a mano o estimado
//   y de aire libre: ver price.js) o lo que se ve por fuera (con exterior). Lo que no se sabe cuánto cuesta (sinDato) tampoco entra. Lo imprescindible y lo que ya
//   tiene entrada comprada se arman igual, con un aviso. Lo que no lleva precio (restaurantes, paseos, excursiones elegidas) no se filtra. Sin freeOnly no cambia nada.
// exterior (opcional, v58.2): los lugares con entrada paga cuyo exterior se ve y se recorre sin pagar (ver exterior.js) se arman como VISITA EXTERIOR:
//   quedan marcados con outside: true, duran OUTSIDE_MIN, no cuestan nada (no cuentan para el tope de gasto) y no importa si están cerrados ese día.
//   Lo imprescindible, las entradas compradas y lo tuyo siguen siendo visitas normales, con su costo. Sin exterior no cambia nada.
// varW (opcional, v58.2): cuánto pesa que cada día mezcle monumentos, museos y parques (0 = sin variedad).
// noFree (opcional): días (0, 1, 2…) que no pueden quedar libres (por ejemplo el día en que se cambia de ciudad).
// shouldStop (opcional): función que devuelve true para cortar la búsqueda y quedarse con lo mejor encontrado hasta ahora.
// profile (opcional, v58.59): las preferencias de caminata y movilidad del viajero en esta ciudad ({ fitness, priority, move }). Con ellas se
//   calcula el «A pie» de cada día para ordenar los días por cansancio; sin el dato se usa el nivel inicial. No cambia qué lugares se eligen.
// nums (opcional, v58.59): qué día DEL VIAJE es cada día a armar (1, 2, 3…), para contar los valles (3, 6, 9) sobre el viaje entero cuando
//   hay varias ciudades. Sin el dato, los días a armar se cuentan desde 1.
// paseoFijo (opcional, v58.60 · Pueblos): el paseo principal de un pueblo (su id; lo pasa la pantalla con lib/pueblos.js). Entra siempre, aunque
//   perDay.paseo sea 0, y queda fijo en el primer día a armar en el que entra: que no sea de excursión, que no tenga ya la jornada ocupada (por
//   entradas, lugares tuyos o porque arranca tarde) y que tenga rato para hacerlo. Ese día no se mueve al ordenar por cansancio ni queda libre.
//   No entra si la persona lo excluyó o ya lo tiene en otro día (exclude); si no hay ningún día con lugar, no se fuerza y se avisa (notes).
//   Sin paseoFijo, o si no es un paseo de esta ciudad, no cambia nada.
// tipicos (opcional, v58.68): los paseos típicos de la ciudad (sus ids, en orden de prioridad; los pasa la pantalla con lib/zonas.js). Si se
//   pidieron paseos (perDay.paseo > 0) entran con los lugares principales: hasta uno por día y en el orden de la lista. No entra el que la
//   persona excluyó o ya tiene en otro día (exclude), ni el que no cabe en ningún día sin alargarlo. Sin tipicos no cambia nada.
// Devuelve además free: los días que quedaron libres porque con menos alcanza para todo lo que te gusta.
// Y reparto (v58.59): { necesarios, usados }, cuántos días hacían falta con jornadas llenas y en cuántos se repartió; null si no sobraban días.
export function autoPlan(opts) {
  const g = autoPlanSteps(opts);
  let r = g.next();
  while (!r.done) r = g.next();
  return r.value;
}
// La misma búsqueda, pero "por pasos": cada tanto devuelve { t, tried } (t: de 0 a 1, cuánto del tiempo se usó) para que la
// pantalla pueda mostrar el avance y respirar mientras se piensa. El resultado final es lo que devuelve al terminar.
export function* autoPlanSteps({ start, days, perDay, excursions = [], pace = 'normal', tickets = [], hotel = null, must = [], favs = [], dayBudget = null, freeBias = false, freeOnly = false, exterior = false, varW = VAR_W, center: CENTER = { lat: 48.8606, lng: 2.3376 }, dates = null, exclude = [], slots = null, slack = false, noFree = [], shouldStop = null, maxMs = MAX_MS, profile = null, nums = null, paseoFijo = null, yaVisita = [], tipicos = [] }) {
  const out = [], notes = [];
  const EX = new Set(exclude);
  const slot = d => (slots && slots[d]) || { from: DAY0, keep: [] };
  // until: hasta qué hora se arma ese día (día de salida de una ciudad: la hora del traslado menos el margen de su medio, lib/transfers.js). Sin dato, no hay tope.
  const untilOf = d => (slot(d).until == null ? Infinity : slot(d).until);
  const restricted = d => slot(d).from > DAY0 || untilOf(d) < Infinity;
  // v58.72 · ESPECIAL: el día que no se mueve de lugar ni puede quedar libre, porque arranca más tarde o termina a una hora que es solo suya (un
  // traslado, una hora propia). Desde que el asistente trae puesta la hora de terminar, todos los días tienen una: con `restricted` en su lugar,
  // ninguno era «común» y se apagaban el orden por cansancio (v58.59) y los días libres. Medido el 1/1/2027: en Roma el día 3 pasaba a ser el
  // que más se caminaba, y Brujas en 10 días pasaba de 7 días llenos y 3 libres a 10 días con 2 o 3 visitas.
  const especial = d => slot(d).from > DAY0 || (untilOf(d) < Infinity && !slot(d).general);
  // v58.74: lo mismo, para ORDENAR los días. Si todos arrancan a la hora general (desdeGeneral), ninguno es especial por arrancar tarde: con `especial`
  // acá, quien elegía empezar a las 10:00 se quedaba sin el orden por cansancio y con lo más importante en cualquier día.
  const noSeMueve = d => (slot(d).from > DAY0 && !slot(d).desdeGeneral) || (untilOf(d) < Infinity && !slot(d).general);
  const horasDe = d => slot(d).from + '|' + untilOf(d);   // dos días solo se cambian entre sí si arrancan y terminan a la misma hora
  const numOf = d => (nums && Number.isInteger(nums[d]) ? nums[d] : d + 1);   // qué día del viaje es
  const diaEn = d => numOf(d) - numOf(0) + 1;   // v58.74: y qué día de la ciudad (1 = el primero que se arma): si se rehacen el 1 y el 8, el segundo es el 8, no el 2
  const hastaDe = d => (untilOf(d) < Infinity ? untilOf(d) : finSinLimite(pace));   // v58.72: hasta cuándo se puede usar ese día
  // un día con menos de 75 minutos de margen entre "desde" y "hasta" (o con un traslado que lo ocupa) no se arma: queda para el traslado
  // (v58.72: sin hora de terminar cuenta la de su ritmo: llegar a las 21:30 no deja nada para armar)
  const blockedDay = d => hastaDe(d) - slot(d).from < 75 && slot(d).keep.length === 0;
  const keepAll = [...new Set((slots || []).flatMap(x => (x && x.keep) || []))].filter(id => BY_ID[id]);
  keepAll.forEach(id => EX.add(id));
  const partial = d => slot(d).keep.length > 0 || slot(d).from > DAY0 + 60 || untilOf(d) < 17 * 60;   // un día a medias no sirve para una excursión
  // lo que recién abre a la tarde-noche (Fuente Mágica 20:00, un monasterio de 15:25 a 17:00) no entra solo en el armado: obligaría a esperar
  // horas en el medio del día. Si lo marcaste imprescindible o tenés entrada, sí.
  const LATE = it => !!it.open && hm(it.open) >= 15 * 60;
  // Costo por persona de un lugar. Si ya tenés entrada con importe cargado, manda lo que pagaste de verdad (total ÷ personas, en la moneda de la ciudad,
  // gratis incluido: t.pp lo calcula quien llama); si no, el precio de referencia (0 = gratis o sin dato). Sin tope de gasto esto no cambia nada del armado.
  const realPP = new Map();
  for (const t of tickets) if (typeof t.pp === 'number' && isFinite(t.pp) && t.pp >= 0) realPP.set(t.placeId, [...(realPP.get(t.placeId) || []), t.pp]);
  const priceOf = it => (!it ? 0 : realPP.has(it.id) ? realPP.get(it.id).reduce((x, y) => x + y, 0) / realPP.get(it.id).length : isExt(it) ? 0 : priceValid(it.price) && it.price > 0 ? it.price : 0);
  const DCAP = dayBudget > 0 ? dayBudget : Infinity;             // tope de gasto por día (por persona)
  const keepsAnyway = it => must.includes(it.id) || tickets.some(t => t.placeId === it.id);
  // visita exterior: solo si se pidió, el lugar califica y no es imprescindible ni tiene entrada ni es tuyo
  const isExt = it => !!exterior && !!it && !keepsAnyway(it) && !EX.has(it.id) && canExterior(it);
  // v58.61 · SUBIDAS (punto 10 de arriba). CON_SUB: ¿esta ciudad tiene subidas cargadas? Si no, nada de lo que sigue hace algo.
  // tOf(it, ids): lo que un lugar le suma a un día (o a una lista) que ya tiene `ids`: la visita y sus 15 minutos, como siempre, y, si el
  // lugar es de una subida, el viaje. Cada subida se hace una vez por día: cuenta el viaje del lugar más costoso de alcanzar de los que están
  // ese día (extraDe: dos esperas, ida, vuelta y lo que se camina arriba), así que un lugar suma solo lo que le agrega al viaje de su subida
  // (todo, si es el primero de su subida en el día; nada, si ya hay otro igual o más lejos). Sin `ids`, el lugar solo. Con esto el tiempo de
  // un día es siempre: visitas + el viaje de cada subida que tiene, sea cual sea el lugar del grupo que entre.
  const CON_SUB = haySubidas((ITEMS.find(it => it && it.city) || {}).city);
  const VIAJE = new Map();
  const viajeDe = it => { let v = VIAJE.get(it.id); if (v == null) { v = extraDe(it); VIAJE.set(it.id, v); } return v; };
  const viajeYa = (g, ids, yo) => { let m = 0; if (ids) for (const id of ids) if (id !== yo && grupoDe(id) === g && BY_ID[id]) m = Math.max(m, viajeDe(BY_ID[id])); return m; };
  // v58.67 · AL PASO (lib/alpaso.js): un lugar a 400 m o menos de un paseo del mismo día se visita durante el paseo y paga 3 minutos menos de
  // traslado. Solo corre si en este armado puede haber un paseo de la app (se pidieron paseos, es un pueblo, hay uno con entrada o uno tuyo
  // que se queda): si no, CON_PASEO es falso y la cuenta es exactamente la de siempre. Como con las subidas, lo que un lugar suma depende de
  // lo que el día ya tiene, y el total de un día no depende del orden en que se sumó.
  const CON_PASEO = (perDay.paseo || 0) > 0 || esPaseo(BY_ID[paseoFijo]) || tickets.some(t => esPaseo(BY_ID[t.placeId])) || keepAll.some(id => esPaseo(BY_ID[id]));
  const APASO = new Map(), alPaso = (W, x) => { const k = W.id + '|' + x.id; let v = APASO.get(k); if (v == null) { v = quedaAlPaso(W, x); APASO.set(k, v); } return v; };
  const CON_HORA = new Set(tickets.map(t => t.placeId));   // con entrada hay hora fija: el orden del día no mete ese lugar en un paseo, así que no paga menos
  const tOf = (it, ids) => {
    const b = (isExt(it) ? Math.min(it.visit, OUTSIDE_MIN) : it.visit) + 15 - (CON_PASEO ? ahorroAlPaso(it, ids, BY_ID, alPaso, CON_HORA) : 0);
    if (!CON_SUB) return b;
    const g = grupoDe(it.id);
    return g ? b + Math.max(0, viajeDe(it) - viajeYa(g, ids, it.id)) : b;
  };
  // el tiempo de una lista entera, sumado en su orden
  // ya0 (opcional): lo que ya está puesto en los días que se miran (su viaje ya está contado ahí: no se paga otra vez)
  const tDe = (its, ya0 = null) => { let x = 0; const ya = ya0 ? [...ya0] : []; for (const it of its) { x += tOf(it, ya); ya.push(it.id); } return x; };
  // «solo gratuitas» (v58.3): lo que lleva precio entra solo si es gratis, si se ve por fuera, o si es imprescindible o tiene entrada
  const freeOk = it => !freeOnly || !FREE_CATS.includes(it.cat) || isFreeKind(priceKind(it)) || keepsAnyway(it) || isExt(it);
  // v58.61: fuera del armado quedan las cumbres, los glaciares y los casos dudosos de la ciudad, y lo de arriba que queda a más caminata de su
  // parada que el máximo a pie por tramo del viajero (arriba no hay otra forma de llegar). Lo imprescindible y lo que tiene entrada, no.
  const TRAMO_KM = CON_SUB ? walkLimits(profile || {}).leg : Infinity;
  const noSeElige = it => CON_SUB && !keepsAnyway(it) && (esFueraDelArmado(it.id) || kmDesdeParada(it) > TRAMO_KM + 1e-9);
  const POOL = ITEMS.filter(it => !EX.has(it.id) && freeOk(it) && !(LATE(it) && !keepsAnyway(it) && !isExt(it)) && !(priceOf(it) > DCAP && !keepsAnyway(it)) && !noSeElige(it));
  must = must.filter(id => BY_ID[id] && BY_ID[id].cat !== 'restaurante' && BY_ID[id].cat !== 'paseo' && !EX.has(id));   // por si quedó guardado alguno de un armado anterior
  excursions = excursions.filter(id => !EX.has(id));
  const dt = d => dates ? new Date(dates[d] + 'T12:00:00') : dateAt(start, d);
  // v58.61: la fecha de cada día (AAAA-MM-DD) y, si la subida de un lugar no funciona ese día, la nota de su cierre (null si funciona o no es de arriba)
  const isoDe = d => { if (dates) return dates[d]; const x = dateAt(start, d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const sinSubida = (it, d) => (CON_SUB ? cierreDe(it, isoDe(d)) : null);
  // ¿se puede visitar el lugar dentro de la ventana de ese día? Un día que arranca más tarde (llegada de un traslado) o termina antes (salida)
  // tiene poco margen y ahí el orden de las visitas no arregla un horario: un lugar que ya cerró, o que cierra antes de terminar la visita, no se
  // puede visitar (el armado solo miraba cuánto tiempo libre quedaba y, con «desde las 17:00», le ponía a la tarde un lugar que cerraba a las 16:30).
  // Hace falta un rato para llegar (WIN_WALK) y la visita entera entre la apertura y el cierre del lugar y antes de «hasta». Un día común no se toca;
  // lo imprescindible, lo que ya tiene entrada, las visitas por fuera y las excursiones (que piden un día libre) no se descartan por esto.
  const WIN_WALK = 25;
  const cierraA = it => { const a = it.open ? hm(it.open) : 0, c = it.close ? hm(it.close) : 24 * 60; return c <= a ? c + 24 * 60 : c; };   // (puede cerrar pasada la medianoche)
  const terminaria = (it, desde) => Math.max(desde + WIN_WALK, it.open ? hm(it.open) : 0) + it.visit;   // saliendo a esa hora, cuándo termina la visita
  const inWindow = (it, d) => {
    if (!restricted(d) || keepsAnyway(it) || isExt(it) || it.cat === 'excursion' || (!it.open && !it.close)) return true;
    return terminaria(it, slot(d).from) <= Math.min(untilOf(d), cierraA(it));
  };
  const closedOn = (it, d) => !!sinSubida(it, d) || (!isExt(it) && (it.closed.includes(dt(d).getDay()) || !!(it.months && !it.months.includes(dt(d).getMonth() + 1)) || !inWindow(it, d)));   // por fuera se ve igual, aunque esté cerrado (sin la subida no se llega: v58.61)
  const cap = c => perDay[c] || 0;
  // «Incluir paseos a pie»: solo si se pidieron (perDay.paseo > 0) entran como las tiendas, en el día que ya pasa cerca. Sin pedirlos, nada cambia.
  const FLEXC = cap('paseo') > 0 ? [...FLEX, 'paseo'] : FLEX;

  // 1) entradas compradas. Un lugar con entradas en varias fechas queda fijo en la primera; cada fecha de más es una parada bloqueada
  // (ocupa su rato en ese día y se suma al resultado), así el lugar aparece en todas las fechas que tienen entrada.
  const pinned = {}, extraPins = [];
  for (const t of tickets) {
    const d = dates ? dates.indexOf(t.date) : dayIndexOf(start, days, t.date);
    // la entrada de un día que se arma manda: aunque el lugar ya esté tomado por otra fecha (otra entrada en un día que no se arma, una visita tuya en otro día),
    // salvo que ese mismo día ya se quede (completar un día: lo tuyo no se repite)
    if (!(d >= 0 && BY_ID[t.placeId]) || slot(d).keep.includes(t.placeId)) continue;
    if (pinned[t.placeId] == null) pinned[t.placeId] = d;
    else if (pinned[t.placeId] !== d && BY_ID[t.placeId].cat !== 'excursion' && !extraPins.some(x => x.id === t.placeId && x.day === d)) extraPins.push({ id: t.placeId, day: d });
  }

  // 2) excursiones (una por día, nunca todos los días); las que se marcaron como imprescindibles se suman
  excursions = [...new Set([...excursions, ...must.filter(id => BY_ID[id] && BY_ID[id].cat === 'excursion')])];
  const excDays = new Set();
  const exc = excursions.map(id => BY_ID[id]).filter(Boolean);
  const usable = days > 1 ? exc.slice(0, days - 1) : [];
  if (exc.length > usable.length) notes.push('Algunas excursiones requieren más días disponibles.');
  usable.forEach((it, i) => {
    if (pinned[it.id] != null) { excDays.add(pinned[it.id]); out.push({ id: it.id, day: pinned[it.id] }); return; }
    const target = Math.min(days - 1, Math.max(1, Math.round((i + 1) * days / (usable.length + 1))));
    let chosen = -1, half = false;
    for (const o of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5]) {
      const d = target + o;
      if (d < 0 || d >= days || excDays.has(d) || closedOn(it, d) || blockedDay(d)) continue;
      if (partial(d)) { half = true; continue; }
      chosen = d; break;
    }
    if (chosen < 0) { notes.push(half ? `${it.name} necesita un día completo libre.` : `${it.name} no abre en las fechas de tu viaje.`); return; }
    excDays.add(chosen);
    out.push({ id: it.id, day: chosen });
  });

  // 3) días en la ciudad
  let R = [...Array(days).keys()].filter(d => !excDays.has(d) && !blockedDay(d));
  // v58.60 · PUEBLOS: el paseo principal del pueblo, si hay que ponerlo (no lo hay si no es un paseo de la app, la persona lo excluyó, ya está en un
  // día que no se arma o ya quedó fijo por una entrada)
  const WP = paseoFijo && BY_ID[paseoFijo] && BY_ID[paseoFijo].cat === 'paseo' && !BY_ID[paseoFijo].custom && !EX.has(paseoFijo) && pinned[paseoFijo] == null ? BY_ID[paseoFijo] : null;
  const paseoNoEntro = () => `El paseo «${WP.name}» no entró: ningún día tiene tiempo libre para hacerlo. Podés sumarlo a mano.`;
  // v58.72 · NINGÚN DÍA TIENE TIEMPO (una noche de paso: se llega a la tarde y se sale temprano). No se arma nada, pero lo que no puede faltar va igual: lo que
  // tiene entrada, en su fecha, y el paseo del pueblo y los imprescindibles que caben enteros antes de la hora de terminar. Los que no caben se devuelven
  // (noEntraron) para que la pantalla lo diga, si no quedaron en otra estadía en la misma ciudad.
  if (!R.length) {
    for (const [id, d] of Object.entries(pinned)) if (BY_ID[id].cat !== 'excursion') out.push({ id, day: d });
    for (const { id, day } of extraPins) out.push({ id, day });
    const conEntrada = new Set(out.map(x => x.day)), sale = {}, noEntraron = [];
    // a qué hora termina ese día si se suma este lugar: después de lo que ya se puso y, si se sube en funicular o teleférico, con su viaje
    const fin = (it, d) => terminaria(it, sale[d] ?? slot(d).from) + (CON_SUB && grupoDe(it.id) ? Math.max(0, viajeDe(it) - viajeYa(grupoDe(it.id), out.filter(x => x.day === d).map(x => x.id), it.id)) : 0);
    for (const it of [WP, ...must.map(id => BY_ID[id])]) {
      if (!it || it.cat === 'excursion' || pinned[it.id] != null) continue;
      const d = [...Array(days).keys()].find(x => !excDays.has(x) && !conEntrada.has(x) && !closedOn(it, x) && fin(it, x) <= Math.min(hastaDe(x), cierraA(it)));
      if (d != null) { const t = fin(it, d); out.push({ id: it.id, day: d }); sale[d] = t; }
      else if (it === WP) notes.push(paseoNoEntro());
      else noEntraron.push(it.id);
    }
    return { assign: out, dropped: 0, notes, free: [], spare: {}, alPaso: [], noEntraron };
  }
  const R0 = R.slice();   // todos los días de la ciudad (algunos pueden terminar libres)
  const budget = dayBudgetOf(pace);
  // un día que arranca más tarde tiene menos tiempo: el día "termina" más o menos a la misma hora
  const END = DAY0 + budget * 1.25;
  // (si el día tiene hora límite, lo que queda después también cuenta como ocupado)
  // Arrancar antes de las 9:30 (desde las 7:00) suma tiempo de visita: used0 queda en negativo y ese tiempo se agrega a la capacidad del día.
  // v58.72 · UN DÍA QUE ARRANCA A LA TARDE (se llega de otra ciudad). La cuenta de arriba da por terminado el día a la hora en que termina uno que
  // arrancó a la mañana (Relajado, 16:22; Equilibrado, 18:52): llegando a las 17:30 en Relajado, o a las 18:30 en Equilibrado, el día quedaba vacío
  // aunque hubiera tiempo. El ritmo dice cuánto se hace, no a qué hora se termina: a la tarde se puede usar lo que queda hasta la hora de terminar
  // (hastaDe), con un tope de media jornada. Empieza a pesar cuando quedaba menos que eso (Relajado, desde las 13:00; Equilibrado, desde las 14:15;
  // en Intenso casi nunca). Un día que se completa no cambia: ya tiene su mañana.
  const MEDIA = 0.5;
  const rinde = min => budget * Math.max(0, min) / (END - DAY0);   // cuántos minutos de visitas y traslados entran en un rato
  const tarde = d => (slot(d).from > DAY0 && !slot(d).keep.length ? Math.min(budget * MEDIA, rinde(hastaDe(d) - slot(d).from)) : 0);
  const used0 = d => budget - Math.max(rinde(Math.min(END, untilOf(d)) - Math.max(START_MIN, slot(d).from)), tarde(d));
  // lo que ya está ocupado al empezar el día: lo de antes de «desde las…» (menos lo tuyo que se queda, que cuenta dentro de ese rato) o, si arranca temprano, el tiempo de más
  const pre = (d, kt) => { const u = used0(d); return u < 0 ? u : Math.max(0, u - kt); };

  // v58.60 · PUEBLOS: el paseo principal del pueblo queda fijo en el primer día en el que entra, igual que una entrada con fecha (desde acá lo
  // trata todo lo que ya trata a las entradas: no se mueve de día, su día no queda libre ni cambia de lugar al ordenar por cansancio, y los
  // lugares que comparten camino con él tienden a ir ese mismo día). `ocupado`: lo que ese día ya tiene tomado antes de armar, como lo cuenta reset().
  if (WP) {
    const W = WP;
    const ocupado = d => {
      let fijo = 0, kt = 0; const ya = [];   // ya: lo que el día lleva sumado (v58.61: el viaje de una subida cuenta una vez)
      for (const [id, x] of Object.entries(pinned)) if (x === d && BY_ID[id].cat !== 'excursion') { fijo += tOf(BY_ID[id], ya); ya.push(id); }
      for (const id of slot(d).keep) if (BY_ID[id] && pinned[id] == null) { kt += tOf(BY_ID[id], ya); ya.push(id); }
      for (const x of extraPins) if (x.day === d) { fijo += tOf(BY_ID[x.id], ya); ya.push(x.id); }
      return fijo + kt + pre(d, kt);
    };
    const dia = R.find(d => !closedOn(W, d) && ocupado(d) + tOf(W) <= budget);
    if (dia != null) pinned[paseoFijo] = dia;
    else notes.push(paseoNoEntro());
  }

  // imprescindibles: entran sí o sí (aunque pasen el máximo por día), salvo que estén cerrados todos los días del viaje
  const mustSet = new Set();
  for (const id of must) {
    const it = BY_ID[id];
    if (!it || it.cat === 'excursion' || pinned[id] != null) continue;
    if (R.every(d => closedOn(it, d))) {
      const c = R.every(d => sinSubida(it, d)) ? sinSubida(it, R[0]) : null;   // v58.61: el motivo, si es por la subida
      notes.push(c ? `No se puede subir a «${it.name}» en las fechas de tu viaje (${motivoDeCierre(infoSubida(it).como, c)}).` : `${it.name} no abre en las fechas de tu viaje.`);
      continue;
    }
    mustSet.add(id);
  }
  const mustCnt = {};
  for (const id of mustSet) mustCnt[BY_ID[id].cat] = (mustCnt[BY_ID[id].cat] || 0) + 1;

  // estado: qué hay en cada día
  const st = Object.fromEntries(R.map(d => [d, { ids: [], cnt: {}, time: 0, cost: 0, info: null }]));
  const dayOf = {}, fixedIds = new Set(), lockIds = new Set(), tot = {};
  // (v58.61: el tiempo que suma o resta un lugar se mide contra lo que el día tiene sin él: ver tOf)
  const add = (it, d) => { const s = st[d]; s.time += tOf(it, s.ids); s.ids.push(it.id); s.cnt[it.cat] = (s.cnt[it.cat] || 0) + 1; s.cost += priceOf(it); s.info = null; dayOf[it.id] = d; tot[it.cat] = (tot[it.cat] || 0) + 1; };
  const del = (it, d) => { const s = st[d]; s.ids.splice(s.ids.indexOf(it.id), 1); s.cnt[it.cat]--; s.time -= tOf(it, s.ids); s.cost -= priceOf(it); s.info = null; delete dayOf[it.id]; tot[it.cat]--; };
  const extraFor = c => slackExtra(cap(c), slack);
  const dayCap = c => cap(c) + extraFor(c);   // máximo por día (con slack: un poco más si conviene por cercanía)
  const quota = c => cap(c) * R0.length;      // cuántos de cada tipo entran en todo el viaje (máximo por día × días)
  const move = (it, a, b) => { del(it, a); add(it, b); };
  const reset = () => {
    for (const d of R) st[d] = { ids: [], cnt: {}, time: 0, cost: 0, info: null };
    for (const k of Object.keys(dayOf)) delete dayOf[k];
    for (const k of Object.keys(tot)) delete tot[k];
    fixedIds.clear(); lockIds.clear();
    for (const [id, d] of Object.entries(pinned)) {
      const it = BY_ID[id];
      if (it.cat === 'excursion') continue;
      if (st[d]) { add(it, d); fixedIds.add(id); }
    }
    // días que se completan: lo tuyo queda fijo, y el rato antes de "desde las…" ya está ocupado
    for (const d of R) {
      let kt = 0;
      for (const id of slot(d).keep) { const it = BY_ID[id]; if (!it || dayOf[id] != null) continue; const x = tOf(it, st[d].ids); add(it, d); lockIds.add(id); kt += x; }
      st[d].time += pre(d, kt);
    }
    // las fechas de más de un lugar con entradas: cada una ocupa su rato en ese día
    for (const { id, day } of extraPins) {
      const s = st[day], it = BY_ID[id];
      if (!s) continue;
      s.time += tOf(it, s.ids); s.ids.push(id); s.cnt[it.cat] = (s.cnt[it.cat] || 0) + 1; s.cost += priceOf(it); s.info = null; tot[it.cat] = (tot[it.cat] || 0) + 1;
    }
  };
  for (const [id, d] of Object.entries(pinned)) if (BY_ID[id].cat !== 'excursion' && !st[d]) out.push({ id, day: d });
  for (const { id, day } of extraPins) out.push({ id, day });
  reset();

  // recorrido aproximado de un día (km en línea recta y orden de visita), con memoria
  const infoCache = new Map();
  const infoOf = ids => {
    const k = ids.slice().sort().join(',');
    let v = infoCache.get(k);
    if (!v) {
      const r = ids.length < 2 && !hotel ? { km: 0, order: ids.map(i => [i]) } : quickRoute(ids, hotel);
      v = { key: k, km: r.km, order: r.order, shape: null, n: ids.length };
      infoCache.set(k, v);
    }
    return v;
  };
  const routeKm = ids => infoOf(ids).km;
  const dayInfo = d => st[d].info || (st[d].info = infoOf(st[d].ids));

  // forma del recorrido de un día (puntos cada ~150 m, en km sobre un plano) para medir cuánto pisa a otro día
  const KY = 110.57, KX = 111.32 * Math.cos(CENTER.lat * Math.PI / 180), GC = CROSS_KM;
  const itemPts = new Map();
  const ptsOfItem = id => {
    let v = itemPts.get(id);
    if (v) return v;
    const it = BY_ID[id], raw = [];
    if (it.path && it.path.length) for (const q of it.path) raw.push([(q[1] - CENTER.lng) * KX, (q[0] - CENTER.lat) * KY]);
    else { raw.push([(it.lng - CENTER.lng) * KX, (it.lat - CENTER.lat) * KY]); if (it.end) raw.push([(it.end.lng - CENTER.lng) * KX, (it.end.lat - CENTER.lat) * KY]); }
    v = raw; itemPts.set(id, v); return v;
  };
  const shapeOf = info => {
    if (info.shape) return info.shape;
    const pts = [];
    for (const b of info.order) for (const id of b) if (BY_ID[id]) for (const q of ptsOfItem(id)) pts.push(q);
    const xs = [], ys = []; let len = 0;
    for (let i = 0; i < pts.length; i++) {
      xs.push(pts[i][0]); ys.push(pts[i][1]);
      if (i + 1 < pts.length) {
        const dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], d = Math.hypot(dx, dy), n = Math.floor(d / SAMPLE_KM);
        len += d;
        for (let j = 1; j <= n; j++) { const f = j / (n + 1); xs.push(pts[i][0] + dx * f); ys.push(pts[i][1] + dy * f); }
      }
    }
    const grid = new Map();
    for (let i = 0; i < xs.length; i++) { const key = Math.floor(xs[i] / GC) * 100003 + Math.floor(ys[i] / GC); const l = grid.get(key); if (l) l.push(i); else grid.set(key, [i]); }
    return (info.shape = { xs, ys, len: Math.max(len, MIN_LEN), grid });
  };
  const shareOf = (A, B) => {   // qué parte del recorrido A pasa a menos de CROSS_KM del recorrido B
    let n = 0;
    for (let i = 0; i < A.xs.length; i++) {
      const cx = Math.floor(A.xs[i] / GC), cy = Math.floor(A.ys[i] / GC);
      let hit = false;
      for (let a = -1; a <= 1 && !hit; a++) for (let b = -1; b <= 1 && !hit; b++) {
        const l = B.grid.get((cx + a) * 100003 + cy + b);
        if (l) for (const j of l) { const dx = B.xs[j] - A.xs[i], dy = B.ys[j] - A.ys[i]; if (dx * dx + dy * dy < GC * GC) { hit = true; break; } }
      }
      if (hit) n++;
    }
    return n / A.xs.length;
  };
  const pairCache = new Map();
  const crossPair = (ia, ib) => {   // km de recorrido que un día pisa sobre el otro (promedio de los dos sentidos)
    if (!ia.n || !ib.n) return 0;
    const k = ia.key < ib.key ? ia.key + '|' + ib.key : ib.key + '|' + ia.key;
    let v = pairCache.get(k);
    if (v == null) {
      const A = shapeOf(ia), B = shapeOf(ib);
      v = (shareOf(A, B) * A.len + shareOf(B, A) * B.len) / 2;
      if (pairCache.size > 300000) pairCache.clear();
      pairCache.set(k, v);
    }
    return v;
  };

  // lista de candidatos de cada categoría (el orden de la lista = importancia)
  const byCat = Object.fromEntries([...CORE, ...FLEXC].map(c => [c, POOL.filter(it => it.cat === c && pinned[it.id] == null)]));
  // favoritos: suben de puesto en su categoría (a poco más de un tercio del lugar que tenían: el 30.º pasa a ser el 11.º) y, al elegir entre
  // dos lugares o decidir si un desvío vale la pena, se les descuentan FAV_KM km. Desde la v58.68, además, se eligen antes que lo más
  // importante de la ciudad, lo importante no los saca y al comparar repartos valen como lo más importante de su tipo (COLA, placeVal,
  // entraLoImportante). Sin favoritos, nada de esto cambia. Un «imprescindible» sigue mandando: entra sí o sí; un favorito entra si hay lugar.
  const fv = new Set(favs || []);
  const isFree = id => !!freeBias && !!BY_ID[id] && (isFreePlace(BY_ID[id]) || isExt(BY_ID[id])) && BY_ID[id].cat !== 'excursion';
  const bonus = id => (fv.has(id) ? FAV_KM : 0) + (isFree(id) ? FREE_KM : 0);
  if (fv.size || freeBias) {
    for (const c of Object.keys(byCat)) if (byCat[c].some(it => fv.has(it.id) || isFree(it.id))) {
      const eff = new Map(byCat[c].map((it, i) => [it.id, i * (fv.has(it.id) ? FAV_LIFT : 1) * (isFree(it.id) ? FREE_LIFT : 1)]));
      byCat[c] = byCat[c].map((it, i) => ({ it, i })).sort((a, b) => (eff.get(a.it.id) - eff.get(b.it.id)) || (a.i - b.i)).map(x => x.it);
    }
  }
  const rank = {};
  for (const c of Object.keys(byCat)) byCat[c].forEach((it, i) => { rank[it.id] = i; });
  // v58.68 · ZONAS Y PASEOS TÍPICOS (punto 11 de arriba; lib/zonas.js)
  // IMP: lo más importante de la ciudad que este armado puede elegir. TIPL: los paseos típicos que este armado puede poner (solo si se
  // pidieron paseos; no los que la persona excluyó, ni los que ya están fijos por una entrada o por ser el paseo del pueblo).
  const PUESTO = puestosDe(ITEMS);
  const IMP = new Set(POOL.filter(it => esImportante(it, PUESTO) && rank[it.id] != null).map(it => it.id));
  const TIPL = cap('paseo') > 0 ? [...new Set(tipicos || [])].map(id => BY_ID[id]).filter(it => esPaseo(it) && rank[it.id] != null) : [];
  const TIP = new Set(TIPL.map(it => it.id));
  const TIPDIA = new Set(cap('paseo') > 0 ? (tipicos || []) : []);   // todos los típicos de la ciudad, también los que ya puso la persona (lo suyo de un día que se completa, una entrada)
  const protegido = it => IMP.has(it.id) || TIP.has(it.id);
  // orden del reparto inicial: primero lo imprescindible de la persona (y primero dentro de la jornada normal: ver el reparto inicial),
  // después los paseos típicos, después lo más importante y al final el resto
  const prioridad = it => (mustSet.has(it.id) ? -1 : TIP.has(it.id) ? 0 : IMP.has(it.id) ? 1 : 2);
  const GRANDE = new Map(), esGrande = it => { let v = GRANDE.get(it.id); if (v == null) { v = esMuseoGrande(it, isExt(it) ? Math.min(it.visit, OUTSIDE_MIN) : it.visit); GRANDE.set(it.id, v); } return v; };
  // ¿cabe en un día que ya tiene `ids`, por estas dos reglas? Hasta un paseo típico por día y hasta dos museos grandes por día.
  const cabePorZona = (it, ids) => {
    if (!ids) return true;
    if (TIP.has(it.id)) { for (const id of ids) if (id !== it.id && TIPDIA.has(id)) return false; return true; }
    if (it.cat !== 'museo' || !esGrande(it)) return true;
    let n = 0; for (const id of ids) if (id !== it.id && BY_ID[id] && BY_ID[id].cat === 'museo' && esGrande(BY_ID[id])) n++;
    return n < ZONAS.grandesDia;
  };

  // lugares que "comparten camino": si van en días distintos, el viajero pasa dos veces por la misma zona
  //  - un lugar a menos de 600 m del trazado de una caminata
  //  - dos caminatas que van por el mismo lado
  //  - dos lugares pegados (cuanto más cerca, más conviene el mismo día)
  const conflicts = [];   // [a, b, peso]
  const water = !!(POOL[0] && (getCity(POOL[0].city).transit || {}).water);
  const nearKm = water ? 0.25 : NEAR_KM;   // en Venecia, cerca en línea recta puede ser del otro lado del Gran Canal
  const walkOverlap = (A, B) => {   // qué parte del trazado de A está pegada al trazado de B
    let near = 0; for (const p of A.path) if (projectOnPath(B.path, { lat: p[0], lng: p[1] }).dist <= 0.25) near++;
    return near / A.path.length;
  };
  {
    const cands = [...POOL.filter(it => pinned[it.id] == null), ...Object.keys(pinned).map(id => BY_ID[id]), ...keepAll.map(id => BY_ID[id])]
      .filter(it => it && it.cat !== 'excursion' && !it.access && !it.custom);
    for (let i = 0; i < cands.length; i++) for (let j = i + 1; j < cands.length; j++) {
      const A = cands[i], B = cands[j];
      if (islandOf(A) !== islandOf(B)) continue;   // Venecia: con agua en el medio no "comparten camino"
      if (A.path && B.path) { if (Math.max(walkOverlap(A, B), walkOverlap(B, A)) >= 0.4) conflicts.push([A.id, B.id, 2]); }
      else if (A.path) { if (projectOnPath(A.path, B).dist <= nearKm) conflicts.push([A.id, B.id, 1]); }
      else if (B.path) { if (projectOnPath(B.path, A).dist <= nearKm) conflicts.push([A.id, B.id, 1]); }
      else { const dd = distKm(A, B); if (dd < PROX_KM) conflicts.push([A.id, B.id, PROX_W * (1 - dd / PROX_KM)]); }
    }
  }
  const overlapCount = () => {
    let ov = 0;
    for (const [a, b, w] of conflicts) { const da = dayOf[a], db = dayOf[b]; if (da != null && db != null && da !== db) ov += w; }
    return ov;
  };
  const crossKm = () => {
    let x = 0;
    for (let i = 0; i < R.length; i++) { const A = dayInfo(R[i]); if (!A.n) continue; for (let j = i + 1; j < R.length; j++) x += crossPair(A, dayInfo(R[j])); }
    return x;
  };
  // variedad: cada tipo de lugar (monumentos, museos, parques) se reparte parejo entre los días, así no queda un día entero de
  // museos y otro de monumentos (agotador). Es la suma, por tipo, de cuánto se aleja cada día de la cantidad que le tocaría si ese tipo se repartiera parejo.
  const variety = () => {
    if (!varW) return 0;
    let v = 0;
    for (const c of CORE) {
      const n = tot[c] || 0;
      if (n < 2) continue;
      let sq = 0;
      for (const d of R) { const x = st[d].cnt[c] || 0; sq += x * x; }
      v += sq - n * n / R.length;
    }
    return v;
  };
  // v58.68 · ZONA: lo que cuestan los saltos largos de un día (sin el más largo), sobre su orden aproximado (el mismo con el que se cuentan sus km)
  const zonaDe = info => (info.zona != null ? info.zona : (info.zona = info.n < 2 ? 0 : costoDeSaltos(saltosDe(info.order.flat().map(id => BY_ID[id]).filter(Boolean)))));
  // v58.74 · LO MÁS IMPORTANTE, EN UN DÍA QUE SE PUEDA ADELANTAR. Con la búsqueda terminada, el día del número uno se lleva entero a los primeros de la ciudad
  // (fatigueOrder). Pero hay días que no se mueven (el de salida, el de una entrada, el que tiene horario propio) y un día no va a una fecha en que algo suyo
  // cierra. Si la búsqueda no lo mira, lo deja en el día en que hay que irse, o con un museo que cierra lunes y martes en un viaje que empieza un lunes, y queda
  // atrasado. Por eso en cada paso se pregunta qué día TERMINARÍA siendo el suyo con el mejor orden posible de los días, y cada día de atraso cuesta LEJOS_KM (el doble
  // si es el monumento: si no entran los dos, primero él). Así, si los dos primeros días ya están llenos, va el tercero y no el de salida.
  // Es un costo, no una prohibición. No visitarlo cuesta lo mismo que dejarlo para el último día: por esto nunca queda afuera. Y adelantar un día el monumento vale
  // menos (36) que lo tercero más importante de un tipo (40, ver placeVal): un armado que pierde algo importante o un favorito no gana por eso.
  // Por qué 18 (medido el 2/1/2027 en 30 estadías de 3 y 4 días con llegada a las 16:00 y salida a las 14:00): en la v58.73 el monumento quedaba en término en 19; con
  // 12, en 29; con 18 y con 20, en las 30, y entra lo mismo de importante que antes; con cien veces más para el monumento, también en las 30, pero con 3 visitas menos.
  //   UNOS: el monumento y el museo número uno, en ese orden; desde: el primer día de la ciudad en el que pueden estar (2 y 3, o después si antes cierran)
  //   llegan: ¿pueden quedar ESTOS números uno hasta el día que dice cada uno, a la vez, y todos los demás días en una fecha en la que no cierra nada suyo? Hay que mirarlos
  //   juntos: en Venecia, desde un sábado, cada uno llegaba por su cuenta, pero el martes (el cuarto día) no podía ser de ningún otro y uno de los dos se atrasaba.
  const conFecha = new Set([...Object.entries(pinned).filter(([id]) => BY_ID[id].cat !== 'excursion').map(([, d]) => d), ...extraPins.map(x => x.day)]);
  const QUIETOS = new Set(R0.filter(d => conFecha.has(d) || slot(d).keep.length > 0 || noSeMueve(d))), HORAS = new Map(R0.map(d => [d, horasDe(d)]));
  const ULTIMO = Math.max(...R0.map(diaEn)), cuesta = (u, dia) => LEJOS_KM * (u.tipo === 'monumento' ? 2 : 1) * Math.max(0, dia - PRIMEROS[u.tipo].hasta);
  const UNOS = Object.entries(numerosUno(Object.fromEntries([...[...IMP].filter(id => R0.some(d => !closedOn(BY_ID[id], d))), ...Object.keys(pinned)].map(id => [id, 0]))))
    .filter(([, id]) => IMP.has(id)).sort(([a], [b]) => PRIMEROS[b].pesa - PRIMEROS[a].pesa)
    .map(([tipo, id]) => ({ id, tipo, desde: Math.max(PRIMEROS[tipo].hasta, Math.min(...R0.filter(d => !closedOn(BY_ID[id], d)).map(diaEn))) }));
  const abreEl = d => { const i = dayInfo(d); return i.abre || (i.abre = new Set(R0.filter(x => st[d].ids.every(id => !closedOn(BY_ID[id], x))))); };   // en qué fechas no cierra nada de lo que hoy está en ese día
  let deR = null, sueltos = [];   // los días que se pueden cambiar entre sí, de los que se están armando (R cambia mientras se decide cuántos quedan libres)
  const llegan = van => {
    if (deR !== R) { deR = R; sueltos = R.filter(d => !QUIETOS.has(d)); }
    return hayOrden(sueltos.length, (g, p) => {
      const d = sueltos[g], x = sueltos[p];
      return HORAS.get(d) === HORAS.get(x) && (g === p || abreEl(d).has(x)) && van.every(v => dayOf[v.id] !== d || diaEn(x) <= v.hasta);
    });
  };
  const lejos = () => {
    let km = 0;
    const van = [];
    for (const u of UNOS) {
      const d = dayOf[u.id];
      if (d == null || QUIETOS.has(d)) km += cuesta(u, d == null ? ULTIMO : diaEn(d)); else van.push({ id: u.id, u, hasta: u.desde });
    }
    // casi siempre llegan los dos y alcanza con preguntarlo una vez; si no, de a uno y en orden: cada uno, lo antes que se pueda con el anterior ya ubicado
    if (van.length && !llegan(van)) van.forEach((v, i) => { const hasta = van.slice(0, i + 1); while (v.hasta < ULTIMO && !llegan(hasta)) v.hasta++; });
    return van.reduce((sum, v) => sum + cuesta(v.u, v.hasta), km);
  };
  // objetivo a minimizar: suma de recorridos + saltos largos (zona) + desparejo entre días + lugares que dos días comparten de camino + recorridos que se pisan + variedad
  // + el atraso con el que terminaría lo más importante (v58.74)
  // (conZona = false: el objetivo de siempre, sin la zona. Lo usa tiendasPass para decidir SI algo se suma: la zona ordena, no decide cuánto entra)
  const objective = (conZona = true) => {
    let km = 0, tt = 0;
    for (const d of R) { const i = dayInfo(d); km += i.km + (conZona ? ZONAS.peso * zonaDe(i) : 0); tt += st[d].time; }
    const m = tt / R.length;
    let bal = 0;
    for (const d of R) bal += ((st[d].time - m) / 60) ** 2;
    return km + BETA * bal + OVERLAP_KM * overlapCount() + CROSS_W * crossKm() + varW * variety() + lejos();
  };
  // (ids, v58.61: lo que ese día ya tiene; un lugar de una subida que ya está en el día no vuelve a sumar el viaje)
  const fits = (cnt, time, it, cost = 0, ids = null) => mustSet.has(it.id)
    ? time + tOf(it, ids) <= budget * MUST_SLACK
    : (cnt[it.cat] || 0) < dayCap(it.cat) && time + tOf(it, ids) <= budget && (priceOf(it) === 0 || cost + priceOf(it) <= DCAP + 1e-9) && cabePorZona(it, ids);   // lo gratis siempre entra, aunque el día ya haya pasado el tope
  // v58.61 · SUBIDAS: los lugares de una misma subida van el mismo día. otroDia(it, d, a): ¿otro lugar de su subida ya está en un día que no es d?
  // (a: lo que lleva repartido el reparto inicial, que todavía no está en dayOf)
  const otroDia = (it, d, a = null) => {
    if (!CON_SUB) return false;
    const g = grupoDe(it.id);
    if (!g) return false;
    let otro = false;   // si en el día d ya hay alguno de los suyos, entra (aunque el viajero haya dejado otro en otro día)
    for (const id in dayOf) if (id !== it.id && grupoDe(id) === g) { if (dayOf[id] === d) return false; otro = true; }
    if (a) for (const id in a) if (id !== it.id && grupoDe(id) === g) { if (a[id] === d) return false; otro = true; }
    return otro;
  };
  // un lugar nuevo tampoco puede pasar el total del viaje de su tipo (máximo por día × días)
  const canAdd = (it, d) => !closedOn(it, d) && !otroDia(it, d) && fits(st[d].cnt, st[d].time, it, st[d].cost, st[d].ids)
    && (dayOf[it.id] != null || mustSet.has(it.id) || (tot[it.cat] || 0) < quota(it.cat));

  // números "al azar" repetibles (para que el mismo viaje dé siempre el mismo armado)
  const prng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const shuffled = (a, rnd) => { const b = a.slice(); if (!rnd) return b; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  // v58.61 · SUBIDAS: los lugares de una subida van el mismo día, así que de un mismo tipo no pueden entrar más que el máximo por día de ese
  // tipo. Lo que pase de ahí no entra a la lista de principales y su lugar lo toma el siguiente en importancia (si no, el cupo del viaje se
  // perdía en un lugar que no tiene dónde ir: con 1 parque por día, el segundo parque del Gornergrat dejaba afuera a Sunnegga o al Schwarzsee).
  // Sigue pudiendo entrar después, al completar los días, si el máximo lo deja. En una ciudad sin subidas es la lista de siempre.
  const principales = c => {
    if (!CON_SUB) return byCat[c].slice(0, quota(c));
    const n = {}, out = [];
    for (const id of mustSet) { const g = grupoDe(id); if (g && BY_ID[id].cat === c) n[g] = (n[g] || 0) + 1; }   // lo imprescindible ya ocupa su lugar
    for (const it of byCat[c]) {
      if (out.length >= quota(c)) break;
      const g = grupoDe(it.id);
      if (g && !mustSet.has(it.id)) { if ((n[g] || 0) >= dayCap(c)) continue; n[g] = (n[g] || 0) + 1; }
      out.push(it);
    }
    return out;
  };
  const coreLists = CORE.map(principales);
  const coreQueue = [];
  for (let i = 0; ; i++) { let any = false; for (const l of coreLists) if (i < l.length) { coreQueue.push(l[i]); any = true; } if (!any) break; }
  // v58.68: lo más importante se elige antes que el resto, y antes todavía los favoritos de la persona: lo que ella marcó no le deja el
  // lugar a lo que eligió el catálogo. Si no, en un viaje corto lo importante se llevaba todo el tiempo y los favoritos quedaban afuera
  // (medido el 31/12/2026, 7 favoritos en 2 días: Roma y Viena 0 de 7, Madrid 1 de 7; con la v58.67, 4, 6 y 6). Sin favoritos no cambia nada.
  const grupo = it => (fv.has(it.id) ? 0 : IMP.has(it.id) ? 1 : 2);
  const COLA = [0, 1, 2].flatMap(g => coreQueue.filter(it => grupo(it) === g));
  const mustCore = [...mustSet].map(id => BY_ID[id]).filter(it => CORE.includes(it.cat));

  // los lugares principales: los más importantes que entran en el tiempo disponible de los días que se arman
  const pickCore = () => {
    const free = R.reduce((s, d) => s + budget - st[d].time, 0) * 0.95;
    // v58.68: los paseos típicos se eligen acá, con los principales (hasta uno por día); el rato que se guarda para los demás paseos no los cuenta
    const tipHoy = TIPL.slice(0, R.length);
    const flexWant = FLEXC.reduce((s, c) => s + tDe(c === 'paseo' && tipHoy.length ? byCat[c].filter(it => !TIP.has(it.id)).slice(0, Math.max(0, quota(c) - tipHoy.length)) : byCat[c].slice(0, quota(c))), 0);
    let coreFree = free - Math.min(flexWant, free * 0.45);
    // ya (v58.61): lo elegido hasta acá; el viaje de una subida cuenta una vez en todo el viaje (sus lugares van el mismo día). Arranca con
    // lo que los días ya tienen fijo (una entrada, un día que se completa): ese viaje ya está en st[d].time (segunda revisión del 29/12/2026:
    // arrancaba vacío y el primer lugar de la misma subida lo pagaba de nuevo, así que entraba un lugar de menos)
    const picked = [...mustCore], ya = CON_SUB ? R.flatMap(d => st[d].ids) : [];
    for (const it of mustCore) { coreFree -= tOf(it, ya); ya.push(it.id); }
    for (const it of tipHoy) { const x = tOf(it, ya); if (x <= coreFree) { picked.push(it); coreFree -= x; ya.push(it.id); } }
    // con tope de gasto por día: lo que entra en total también tiene que alcanzar (tope × días, menos lo que ya está puesto)
    let cash = DCAP * R.length - R.reduce((sc, d) => sc + st[d].cost, 0) - mustCore.reduce((sc, it) => sc + priceOf(it), 0);
    // (v58.68: lo más importante se elige antes que el resto, así en un viaje corto no le saca el lugar un parque o algo menor)
    for (const it of COLA) { const x = tOf(it, ya); if (!mustSet.has(it.id) && x <= coreFree && (priceOf(it) === 0 || priceOf(it) <= cash + 1e-9)) { picked.push(it); coreFree -= x; cash -= priceOf(it); ya.push(it.id); } }
    return picked;
  };

  // CANSANCIO (v58.59 · Caminatas 6A, definido con Franco el 27/12/2026; las reglas están en lib/reparto.js): los días valen igual para el
  // reparto, pero no para quien camina. Ningún día pierde visitas: se cambia el ORDEN de los días. Los días 3, 6 y 9 del viaje son los que
  // menos se caminan y los demás van de más a menos caminados (el primer día es el de más energía).
  // v58.74: antes que el cansancio va lo más importante: el día del monumento número uno, en los 2 primeros de la ciudad; el del museo, en los 3 primeros.
  // Solo se mueven los días "comunes": no los que tienen entradas con fecha, lugares tuyos o arrancan más tarde.
  // «Cuánto se camina» es el «A pie» que muestra la pantalla para ese día (lib/caminata.js sobre simulate(): traslados a pie, paseos, 200 m
  // por visita y la caminata hasta las estaciones), con el nivel de caminata y la movilidad del viajero. Es una estimación, como en pantalla:
  //   · incluye lo que se camina hasta las estaciones, así que cargar las estaciones de una ciudad puede cambiar qué día va primero
  //     (no qué lugares se eligen, ni los tramos, ni el orden dentro del día);
  //   · se mide cada grupo una sola vez, en el día en que quedó: en otro día da lo mismo, porque el día de la semana solo cuenta para los
  //     cierres y un grupo nunca va a un día en que algo suyo cierra (y solo se mueve entre días que arrancan a la misma hora);
  //   · los lugares se pasan en el orden del catálogo (ORD), el mismo en que los recibe la pantalla: con 8 paradas o más el orden del día
  //     se busca por aproximación y depende del orden de entrada.
  const ORD = new Map(POOL.map((it, i) => [it.id, i]));
  const CITY = (ITEMS.find(it => it && it.city) || {}).city || null;
  const aPieDe = (ids, d) => {
    if (!ids.length) return 0;
    const outside = {};
    for (const id of ids) if (isExt(BY_ID[id])) outside[id] = true;
    // el mismo contexto con el que la pantalla simula un día común recién armado (makeCtx, lib/optimizer.js)
    const ctx = { fixed: {}, outside, after: {}, pause: {}, tour: {}, limitMax: null, dayFrom: slot(d).from < DAY0 ? slot(d).from : null, wd: dt(d).getDay(), month: dt(d).getMonth() + 1, fecha: isoDe(d),
      hotel, city: CITY, profile: profile || {}, prefs: {}, startMin: 0, endMax: null, trf: {}, cut: null };
    return totalDia(desgloseDia(simulate(planDay(ids, ctx), ctx)));
  };
  function fatigueOrder(dayOf) {
    const pinnedDays = new Set([...[...fixedIds].map(id => dayOf[id]), ...extraPins.map(x => x.day)]);
    const freeAll = R.filter(d => !pinnedDays.has(d) && slot(d).keep.length === 0 && !noSeMueve(d));
    // un día que arranca más temprano tiene más tiempo que otro: los días solo se intercambian entre los que arrancan (y, v58.72, terminan) a la misma hora
    const byFrom = new Map();
    for (const d of freeAll) { const k = horasDe(d); if (!byFrom.has(k)) byFrom.set(k, []); byFrom.get(k).push(d); }
    const uno = numerosUno(dayOf);
    let res = dayOf;
    for (const free of byFrom.values()) res = fatigueGroup(res, free, uno);
    return res;
  }
  // v58.74 · LO MÁS IMPORTANTE, PRIMERO (la regla está en lib/reparto.js): el monumento y el museo de mejor puesto entre lo que el viaje visita en esta
  // ciudad, si están entre los importantes (los 3 primeros de su tipo). Si la persona sacó el número uno, manda el que le sigue. Cuenta también lo que se
  // mantiene y lo de otros días (yaVisita): si el número uno ya tiene su día (una entrada, un día que no se rehace, la otra estadía), nadie se apura por él.
  function numerosUno(dayOf) {
    const uno = {};
    for (const id of new Set([...Object.keys(dayOf), ...keepAll, ...yaVisita])) {
      const it = BY_ID[id];
      if (esImportante(it, PUESTO) && (uno[it.cat] == null || PUESTO[id] < PUESTO[uno[it.cat]])) uno[it.cat] = id;
    }
    return uno;
  }
  function fatigueGroup(dayOf, free, uno) {
    if (free.length < 2) return dayOf;
    const grp = Object.fromEntries(free.map(d => [d, []]));
    for (const [id, d] of Object.entries(dayOf)) if (grp[d]) grp[d].push(id);
    for (const d of free) grp[d].sort((a, b) => (ORD.has(a) ? ORD.get(a) : 1e9) - (ORD.has(b) ? ORD.get(b) : 1e9));
    // cuánto pesa cada día: lo que se camina y, si empatan, las visitas más unos 10 min por km de recorrido (lo que se miraba hasta la v58.58)
    // (un día que quedó sin nada no tiene carga: va al final y no ocupa un valle; ver ordenConVacios)
    const carga = d => (grp[d].length ? cargaDe(aPieDe(grp[d], d), tDe(grp[d].map(id => BY_ID[id])) + 10 * routeKm(grp[d])) : null);
    // v58.74: de qué tipo lleva cada día el número uno (casi siempre de ninguno)
    const lleva = free.map(d => Object.keys(PRIMEROS).filter(c => uno[c] != null && grp[d].includes(uno[c])));
    // orden[p] = qué grupo (el del día free[g]) va en el día free[p]; un lugar no va a un día en que está cerrado. Si no hay forma, queda como está.
    const orden = ordenConVacios({ cargas: free.map(carga), valles: free.map(d => esValle(numOf(d))), puede: (g, p) => grp[free[g]].every(id => !closedOn(BY_ID[id], free[p])),
      atraso: (g, p) => atrasoDe(lleva[g], diaEn(free[p])) });
    if (!orden) return dayOf;
    const out2 = { ...dayOf };
    orden.forEach((g, p) => { for (const id of grp[free[g]]) out2[id] = free[p]; });
    return out2;
  }

  // v58.68 · GUARDA DE LA MEJORA: ¿el último paso de la mejora («sacar un lugar que obliga a un desvío grande») sacaría a este lugar del
  // día en el que está? Si sí, la mejora no lo deja ahí: ni pasándolo, ni intercambiándolo, ni como reemplazo de otro.
  // Por qué: esos tres pasos deciden por el objetivo (recorrido, días parejos, mezcla, zona) y «sacar» decide solo por el desvío. Un lugar
  // lejano podía entrar a un día porque lo dejaba más parejo y salir enseguida por lejano; como entraba en lugar de otro, cada vuelta se
  // perdía un lugar. Pasaba desde antes, pero la búsqueda casi siempre terminaba en un reparto estable; con lo más importante primero y la
  // regla de zona dejó de encontrarlo (Salzburgo, 7 días, sin paseos: de 29 lugares a 21 o 23; con la guarda, 28 o 29. Medido el 31/12/2026).
  // Lo imprescindible y lo protegido no se sacan, así que no cuentan.
  const sacable = (it, d) => !mustSet.has(it.id) && !protegido(it) && routeKm(st[d].ids) - routeKm(st[d].ids.filter(x => x !== it.id)) > dropTol(rank[it.id]) + bonus(it.id);
  // mejora: pasar lugares de un día a otro, intercambiarlos o reemplazarlos, mientras baje el objetivo
  // v58.68 · UN IMPRESCINDIBLE ALARGA EL DÍA SOLO SI NO ENTRA DE OTRA FORMA. Lo imprescindible puede dejar un día pasado de la jornada (entra sí
  // o sí, hasta MUST_SLACK), y la mejora usaba ese permiso para acortar el recorrido: pasaba un imprescindible a un día ya lleno y el hueco
  // que dejaba se volvía a llenar, así que cada imprescindible terminaba sumando una visita al viaje. Con lo más importante protegido (no sale
  // ni se cambia) eso dejó de corregirse solo. Medido el 31/12/2026 en 24 viajes de 2 y 3 días con 4 imprescindibles (60 días): en la v58.67,
  // 13 a 15 viajes con «jornadas extensas» y 7 a 9 días que terminan después de las 18:00, sin que hiciera falta en ninguno; con lo
  // importante protegido y sin esto, 22 o 23 viajes y 21 a 24 días; con esto, 0 viajes y 2 días, y entran los mismos imprescindibles.
  // pasaMas: ¿pasar `it` al día d lo deja pasado de la jornada y peor que el día del que sale? (Para lo que no es imprescindible canAdd ya
  // no deja pasar la jornada: esto solo cambia viajes con imprescindibles o con días ya pasados por algo fijo.)
  const pasaMas = (it, from, d) => { const x = st[d].time + tOf(it, st[d].ids); return x > budget + 1e-9 && x > st[from].time + 1e-9; };
  const improve = (until, rnd) => {
    let cur = objective();
    const movable = () => shuffled(Object.keys(dayOf).filter(id => !fixedIds.has(id) && !lockIds.has(id)).map(id => BY_ID[id]), rnd);
    for (let pass = 0; pass < 40 && Date.now() < until; pass++) {
      let improved = false;
      for (const it of movable()) {                 // pasar un lugar a otro día
        const from = dayOf[it.id];
        for (const d of R) {
          if (d === from || !canAdd(it, d) || pasaMas(it, from, d)) continue;
          move(it, from, d);
          const c = objective();
          if (c < cur - 1e-6 && !sacable(it, d)) { cur = c; improved = true; break; }
          move(it, d, from);
        }
      }
      const ms = movable();
      for (let i = 0; i < ms.length && Date.now() < until; i++) for (let j = i + 1; j < ms.length; j++) {   // intercambiar dos lugares
        const a = ms[i], b = ms[j], da = dayOf[a.id], db = dayOf[b.id];
        if (da === db) continue;
        const peor = Math.max(st[da].time, st[db].time);
        del(a, da); del(b, db);
        const ok = canAdd(a, db) && canAdd(b, da);
        add(a, db); add(b, da);
        if (ok && !(Math.max(st[da].time, st[db].time) > Math.max(budget, peor) + 1e-9)) {   // (v58.68: el cambio no deja un día pasado de jornada y peor que antes)
          const c = objective();
          if (c < cur - 1e-6 && !sacable(a, db) && !sacable(b, da)) { cur = c; improved = true; continue; }
        }
        del(a, db); del(b, da); add(a, da); add(b, db);
      }
      for (const it of movable()) {                 // reemplazar un lugar por otro de su categoría que todavía no está
        if (Date.now() >= until) break;
        const from = dayOf[it.id];
        if (from == null || mustSet.has(it.id) || protegido(it)) continue;   // (v58.68: lo más importante y los paseos típicos no se cambian por otro)
        const spare = byCat[it.cat] ? byCat[it.cat].filter(c => dayOf[c.id] == null && rank[c.id] < quota(it.cat) + 8) : [];
        for (const c of spare) {
          del(it, from);
          if (canAdd(c, from)) {
            add(c, from);
            const cost = objective() + RANK_KM * (rank[c.id] - rank[it.id]) - bonus(c.id) + bonus(it.id);   // lo menos importante tiene que compensar con recorrido más corto
            if (cost < cur - 1e-6 && !sacable(c, from)) { cur = objective(); improved = true; break; }
            del(c, from);
          }
          add(it, from);
        }
      }
      for (const it of movable()) {                 // sacar un lugar que obliga a un desvío grande (queda lejos de todo lo del día)
        const d = dayOf[it.id];
        if (d == null || mustSet.has(it.id) || protegido(it)) continue;   // (v58.68: ni se sacan por quedar lejos)
        const before = routeKm(st[d].ids);
        del(it, d);
        if (before - routeKm(st[d].ids) > dropTol(rank[it.id]) + bonus(it.id)) { cur = objective(); improved = true; continue; }
        add(it, d);
      }
      if (!improved) break;
    }
  };

  // 4) tiendas: cada una al día que ya pasa cerca (el que menos alarga el recorrido)
  const tiendasPass = () => {
    // (v58.68: los paseos típicos que ya entraron con los principales ocupan su lugar en el cupo de paseos)
    const yaTip = TIPL.filter(it => dayOf[it.id] != null).length;
    const want = Object.fromEntries(FLEXC.map(c => [c, Math.max(0, quota(c) - (mustCnt[c] || 0) - (c === 'paseo' ? yaTip : 0))]));
    for (;;) {
      const base = objective(), base0 = objective(false);
      let best = null;
      for (const c of FLEXC) {
        if (want[c] <= 0) continue;
        for (const it of byCat[c]) {
          if (dayOf[it.id] != null) continue;
          for (const d of R) {
            if (!canAdd(it, d)) continue;
            add(it, d);
            const delta = objective() - base, delta0 = objective(false) - base0;
            del(it, d);
            // (v58.68: si se suma o no se decide sin la zona, como hasta la v58.67; a qué día va, con la zona)
            if (delta0 > FLEX_MAX_KM && !mustSet.has(it.id)) continue;   // una tienda que queda lejísimos de todo no se agrega
            const score = delta + RANK_KM * rank[it.id] - bonus(it.id);
            if (!best || score < best.score) best = { it, d, score };
          }
        }
      }
      if (!best) break;
      add(best.it, best.d); want[best.it.cat]--;
    }
  };

  // 5) completar días con tiempo libre con lo que quede a su paso (por importancia)
  const fillQueue = [];
  {
    const lists = [...CORE, ...FLEXC].map(c => byCat[c].slice(0, quota(c) + 4));
    for (let i = 0; ; i++) { let any = false; for (const l of lists) if (i < l.length) { fillQueue.push(l[i]); any = true; } if (!any) break; }
  }
  const fillPass = () => {
    for (const it of fillQueue) {
      if (dayOf[it.id] != null) continue;
      let best = null;
      for (const d of R) {
        if (!st[d].ids.length || !canAdd(it, d)) continue;
        const dk = routeKm([...st[d].ids, it.id]) - routeKm(st[d].ids);
        if (dk <= FILL_KM && (!best || dk < best.dk)) best = { d, dk };
      }
      if (best) add(it, best.d);
    }
  };

  // (v58.68: un paseo típico vale como lo segundo más importante de un tipo: un reparto que lo deja afuera no gana por ser más corto)
  // (v58.68: un favorito de la persona vale, además, como lo más importante de su tipo: al comparar repartos, uno que cambió un favorito
  // por algo importante no gana por eso. Sin favoritos no cambia nada)
  const placeVal = id => PLACE_KM + (rank[id] != null && CORE.includes(BY_ID[id].cat) ? (TOP_VAL[rank[id]] || 0) * (BY_ID[id].cat === 'parque' ? TOP_PARK : 1) : 0) + (TIP.has(id) ? ZONAS.valorTipico : 0) + (fv.has(id) ? TOP_VAL[0] : 0);
  const result = () => ({ score: objective() - Object.keys(dayOf).reduce((sum, id) => sum + placeVal(id), 0), dayOf: { ...dayOf } });

  // v58.68 · LO MÁS IMPORTANTE ENTRA (punto 11): lo más importante, o un paseo típico de los que tocan, que quedó afuera entra en el día
  // donde menos hay que sacar para que entre y, a igualdad, donde mejor queda. Si el día está lleno, salen de ahí las visitas de menos
  // valor que no sean importantes, solo las que haga falta según lo que traba la entrada (el máximo de su tipo, el tope de museos
  // grandes, el gasto máximo del día o el tiempo). No saca lo imprescindible, lo fijo, un favorito ni otra cosa importante, y no pasa la
  // jornada ni los máximos por día: si ni así entra (un día en que cierra, un viaje demasiado corto), queda afuera.
  const entraLoImportante = () => {
    let algo = false;
    for (const it of [...TIPL.slice(0, R.length), ...COLA.filter(x => IMP.has(x.id))]) {
      if (dayOf[it.id] != null || mustSet.has(it.id) || fixedIds.has(it.id)) continue;
      let best = null;
      for (const d of R) {
        if (closedOn(it, d) || otroDia(it, d)) continue;
        if (TIP.has(it.id) && !cabePorZona(it, st[d].ids)) continue;   // ese día ya tiene su paseo típico, que no se saca
        // (solo puede salir lo que el armado puso ese día —dayOf—: la fecha de más de un lugar con entradas en varias fechas está en el día
        // sin pasar por dayOf y no se toca; sacarla no libera nada, porque esa visita se devuelve igual)
        // tampoco sale un favorito de la persona: lo que ella marcó no le deja el lugar a lo que eligió el catálogo
        const cand = st[d].ids.map(id => BY_ID[id]).filter(x => dayOf[x.id] === d && !mustSet.has(x.id) && !fixedIds.has(x.id) && !lockIds.has(x.id) && !protegido(x) && !fv.has(x.id)).sort((a, b) => placeVal(a.id) - placeVal(b.id));
        const fuera = [];
        while (!canAdd(it, d)) {
          // qué traba la entrada y qué tiene que salir para destrabarla: el máximo de su tipo (el del día o el del viaje) → uno de su tipo;
          // el tope de museos grandes → un museo grande; el gasto máximo del día → algo pago; si no, es el tiempo → lo de menos valor
          const lleno = (st[d].cnt[it.cat] || 0) >= dayCap(it.cat) || (tot[it.cat] || 0) >= quota(it.cat);
          const grandes = !lleno && it.cat === 'museo' && !cabePorZona(it, st[d].ids);
          const caro = !lleno && !grandes && priceOf(it) > 0 && st[d].cost + priceOf(it) > DCAP + 1e-9;
          const i = cand.findIndex(x => (lleno ? x.cat === it.cat : grandes ? (x.cat === 'museo' && esGrande(x)) : caro ? priceOf(x) > 0 : true));
          if (i < 0) break;
          const x = cand.splice(i, 1)[0]; del(x, d); fuera.push(x);
        }
        if (canAdd(it, d)) {
          add(it, d);
          const perd = fuera.reduce((sum, x) => sum + placeVal(x.id), 0), c = objective();
          del(it, d);
          // (primero el día en el que se pierde menos; la zona y el recorrido solo desempatan: no se saca un lugar para acomodar mejor)
          // (se probó devolver al día lo que salió y todavía entraba, por si salía algo de más: en las medidas no cambió ni las visitas ni el
          // ir y volver, así que quedó la forma simple; lo que quedó afuera lo repone después «completar», que mira la distancia)
          if (!best || perd < best.perd - 1e-9 || (perd < best.perd + 1e-9 && c < best.c)) best = { c, d, perd, fuera: fuera.slice() };
        }
        for (const x of fuera.reverse()) add(x, d);   // (se vuelve a dejar el día como estaba: se elige después de probar todos)
      }
      if (best) { for (const x of best.fuera) del(x, best.d); add(it, best.d); algo = true; }
    }
    return algo;
  };

  // un intento completo de armado, desde cero
  function attempt(k, until) {
    const rnd = k ? prng(1234 + k * 77) : null;
    reset();
    // 3a) lugares principales
    const picked = pickCore();

    // semillas: un punto de partida por día, bien separados (entre los más importantes)
    const src = picked.slice(0, Math.max(R.length * 3, 6));
    const cents = {}, used = [];
    for (const d of R) if (st[d].ids.length) { cents[d] = mean(st[d].ids.map(id => center(BY_ID[id]))); used.push(cents[d]); }
    for (const d of R) {
      if (cents[d]) continue;
      let best = null, bd = -Infinity;
      if (rnd && !used.length && src.length) { best = center(src[Math.floor(rnd() * src.length)]); }
      else for (const it of src) {
        const p = center(it);
        const dd = (used.length ? Math.min(...used.map(s => distKm(s, p))) : -distKm(p, CENTER)) + (rnd ? rnd() * 0.6 : 0);
        if (dd > bd) { bd = dd; best = p; }
      }
      cents[d] = best || CENTER; used.push(cents[d]);
    }

    // reparto inicial por cercanía a las semillas (con límites por categoría, tiempo y días de cierre)
    for (let iter = 0; iter < 12; iter++) {
      const load = Object.fromEntries(R.map(d => [d, { time: st[d].time, cost: st[d].cost, cnt: { ...st[d].cnt }, ids: st[d].ids.slice() }]));
      const pairs = [];
      for (const it of picked) for (const d of R) if (!closedOn(it, d)) pairs.push([distKm(center(it), cents[d]), it, d]);
      // v58.68: primero se ubica lo imprescindible de la persona (por cercanía; ver `prioridad`), después los paseos típicos (uno por día: son
      // el eje del día), después lo más importante y después el resto. Entre
      // los típicos y entre lo importante, primero lo que tiene menos días posibles (Madrid, martes y miércoles: el Reina Sofía cierra el
      // martes; si no va primero, el miércoles se llena con el Prado y el Thyssen —el tope de dos museos grandes— y queda afuera) y, a
      // igualdad, lo que más tiempo lleva (Praga, 2 días: el Castillo, de más de 3 horas, quedaba afuera por 2 minutos porque los dos días
      // ya tenían su paseo típico y otras cosas importantes más cortas). El resto, por cercanía a las semillas, como siempre
      const abre = {}, largo = {};
      for (const it of picked) if (protegido(it)) { abre[it.id] = R.filter(d => !closedOn(it, d)).length; largo[it.id] = tOf(it, []); }
      // (lo imprescindible —prioridad −1— va solo por cercanía: `abre` y `largo` existen nada más que para lo protegido)
      pairs.sort((a, b) => (prioridad(a[1]) - prioridad(b[1])) || (prioridad(a[1]) >= 0 && protegido(a[1]) ? (abre[a[1].id] - abre[b[1].id]) || (largo[b[1].id] - largo[a[1].id]) : 0) || (a[0] - b[0]));
      const a = {};
      // v58.68: lo imprescindible se reparte primero DENTRO DE LA JORNADA NORMAL (primera vuelta); el permiso de alargar el día (MUST_SLACK)
      // queda para lo que no entró así (segunda vuelta, con todo lo demás). Si no, los imprescindibles que quedan cerca entre sí —lo famoso
      // suele estar junto— caían todos en el día de la semilla más cercana, hasta 1,4 jornadas, aunque el otro día estuviera vacío (Roma,
      // 2 días, 8 imprescindibles cerca del Coliseo: días de 555 y 490 minutos de visitas; con esto y con la v58.67, 450 o menos)
      const ubicar = (it, d, normal) => {
        if (a[it.id] != null) return;
        const L = load[d];
        if (!fits(L.cnt, L.time, it, L.cost, L.ids) || otroDia(it, d, a)) return;   // (v58.61: lo de una misma subida, el mismo día)
        if (normal && L.time + tOf(it, L.ids) > budget + 1e-9) return;
        a[it.id] = d; L.time += tOf(it, L.ids); L.ids.push(it.id); L.cost += priceOf(it); L.cnt[it.cat] = (L.cnt[it.cat] || 0) + 1;
      };
      for (const [, it, d] of pairs) if (mustSet.has(it.id)) ubicar(it, d, true);
      for (const [, it, d] of pairs) ubicar(it, d, false);
      let moved = false;
      for (const d of R) {
        const pts = [...st[d].ids.map(id => BY_ID[id]), ...picked.filter(it => a[it.id] === d)].map(center);
        if (!pts.length) continue;
        const m = mean(pts);
        if (distKm(m, cents[d]) > 0.02) moved = true;
        cents[d] = m;
      }
      if (!moved || iter === 11) { for (const it of picked) if (a[it.id] != null) add(it, a[it.id]); break; }
    }

    // imprescindibles que quedaron afuera (por cupo o tiempo): se ponen donde menos alargan el recorrido
    const todo = [...mustSet].map(id => BY_ID[id]).filter(it => dayOf[it.id] == null && !fixedIds.has(it.id));
    for (const it of todo) {
      let bestD = null, bc = Infinity;
      for (const d of R) {
        if (closedOn(it, d) || otroDia(it, d)) continue;
        add(it, d); const c = objective() + 0.5 * (st[d].time > budget ? (st[d].time - budget) / 60 : 0); del(it, d);
        if (c < bc) { bc = c; bestD = d; }
      }
      if (bestD != null) add(it, bestD);
    }
    entraLoImportante();   // v58.68: lo más importante y los paseos típicos que el reparto inicial dejó afuera
    improve(until, rnd);
    entraLoImportante();
    tiendasPass();
    fillPass();
    improve(until, rnd);
    if (entraLoImportante()) fillPass();
    return result();
  }

  // otra variante del mejor reparto: se mueven unos pocos lugares al azar y se vuelve a mejorar
  function variant(snap, k, until) {
    const rnd = prng(98765 + k * 131);
    reset();
    for (const [id, d] of Object.entries(snap)) if (dayOf[id] == null) add(BY_ID[id], d);
    const ids = () => Object.keys(dayOf).filter(id => !fixedIds.has(id) && !lockIds.has(id));
    const n = 1 + Math.floor(rnd() * 3) + (k % 4 === 3 ? 2 : 0);   // de vez en cuando, un cambio más grande
    for (let i = 0; i < n; i++) {
      const pool = ids(); if (!pool.length) break;
      const it = BY_ID[pool[Math.floor(rnd() * pool.length)]], from = dayOf[it.id], r = rnd();
      if (r < 0.55) {                                    // pasarlo a otro día
        const opts = R.filter(d => d !== from && canAdd(it, d) && !pasaMas(it, from, d));   // (v58.68: sin pasar un día de la jornada, como en la mejora)
        if (opts.length) move(it, from, opts[Math.floor(rnd() * opts.length)]);
      } else if (r < 0.85) {                             // intercambiarlo con un lugar de otro día
        const others = pool.filter(id => dayOf[id] !== from);
        if (!others.length) continue;
        const o = BY_ID[others[Math.floor(rnd() * others.length)]], dO = dayOf[o.id];
        const peor = Math.max(st[from].time, st[dO].time);
        del(it, from); del(o, dO);
        const ok = canAdd(it, dO) && canAdd(o, from);
        add(it, dO); add(o, from);
        if (!ok || Math.max(st[from].time, st[dO].time) > Math.max(budget, peor) + 1e-9) { del(it, dO); del(o, from); add(it, from); add(o, dO); }
      } else if (!mustSet.has(it.id) && !protegido(it)) del(it, from);     // sacarlo (después se repone con lo que mejor queda); lo más importante y los típicos, no (v58.68)
    }
    improve(until, rnd);
    entraLoImportante();   // (v58.68)
    fillPass();
    improve(until, rnd);
    if (entraLoImportante()) fillPass();
    return result();
  }

  // DÍAS LIBRES: ¿todo lo que te gusta entra en menos días? Se prueban 0, 1, 2… días sueltos (los últimos) y se queda el
  // menor número de días en el que entra todo sin pasar de FILL del tiempo ni de los máximos por día, y sin perder ningún
  // lugar (se arma un reparto de prueba). Los días con entradas compradas, con lugares tuyos
  // o que arrancan más tarde, y los de noFree, nunca quedan libres.
  const t0 = Date.now(), tEnd = t0 + maxMs;
  const pinnedDays = new Set([...Object.entries(pinned).filter(([id, d]) => BY_ID[id].cat !== 'excursion' && R0.includes(d)).map(([, d]) => d), ...extraPins.filter(x => R0.includes(x.day)).map(x => x.day)]);
  const fixedDay = d => pinnedDays.has(d) || slot(d).keep.length > 0 || especial(d) || noFree.includes(d);
  const hard = R0.filter(fixedDay), loose = R0.filter(d => !fixedDay(d));
  // v58.59: cuando se reparte en más días de los necesarios, `piso` son los minutos de media jornada: ningún día común queda por debajo.
  // livianos(): cuántos días comunes quedan por debajo del piso en un reparto. «Común» es el día que el orden por cansancio puede cambiar
  // de lugar: sin entradas con fecha, sin lugares tuyos y con el horario de siempre (incluye el día compartido entre dos ciudades cuando
  // no arranca más tarde: no puede quedar libre, pero su grupo de lugares sí puede terminar en otro día).
  // `semilla`: el armado de prueba con el que se decidió repartir. Es un armado completo, tiene los lugares y cumple el piso: la búsqueda parte
  // de él y solo lo cambia por otro que también los cumpla (ver `mejora`). `sondeos`: el primer armado de prueba de cada juego de días.
  // `reparto` (para el informe y las pruebas): cuántos días hacían falta con jornadas llenas y en cuántos se repartió; null si no sobraban días.
  // `nucleo` y `minLug`: los lugares elegidos y cuántos de ellos tienen que entrar como mínimo cuando se reparte: los mismos que entraban
  // sin repartir (ver `mejora`, más abajo).
  // `desde`: el primer arranque que le queda por probar a la búsqueda (los anteriores ya se hicieron como armados de prueba del reparto).
  let piso = 0, semilla = null, reparto = null, perdido = 0, nucleo = [], minLug = 0, desde = 0;
  const sondeos = new Map();
  const comun = d => !pinnedDays.has(d) && slot(d).keep.length === 0 && !especial(d);
  const livianos = (dOf, act, min) => {
    const tm = {}, ya = {};
    for (const [id, d] of Object.entries(dOf)) { tm[d] = (tm[d] || 0) + tOf(BY_ID[id], ya[d] || (ya[d] = [])); ya[d].push(id); }
    return act.filter(d => comun(d) && (tm[d] || 0) < min).length;
  };
  const entran = r => nucleo.filter(it => r.dayOf[it.id] != null).length;
  if (loose.length) {
    R = R0; reset();
    const full = pickCore(), cnt = {};
    for (const it of full) cnt[it.cat] = (cnt[it.cat] || 0) + 1;
    const probe = act => {   // cuántos de los lugares elegidos entran, en unos pocos armados de prueba, usando solo estos días
      R = act; let n = 0;
      for (let k = 0; k < 2 && n < full.length; k++) { const r = attempt(k, Date.now() + 1500); if (!k) sondeos.set(act.join(), r); n = Math.max(n, full.filter(it => r.dayOf[it.id] != null).length); }
      return n;
    };
    let found = null, target = null, base = 0;   // base: cuántos de los lugares elegidos entran con los días necesarios (en su armado de prueba)
    for (let m = 0; m < loose.length; m++) {
      const act = [...hard, ...loose.slice(0, m)].sort((a, b) => a - b);
      if (!act.length) continue;
      R = act; reset();
      if (pickCore().length < full.length) continue;                                                  // no entra todo
      if (tDe(full, CON_SUB ? act.flatMap(d => st[d].ids) : null) > act.reduce((x, d) => x + Math.max(0, budget * FILL - st[d].time), 0)) continue;   // días muy cargados
      if (CORE.some(c => (cnt[c] || 0) > act.length * dayCap(c))) continue;                          // pasaría el máximo por día
      if (target == null) target = probe(R0);                                                         // lo que entra usando todos los días
      const pr = probe(act);
      if (pr >= target - Math.floor(target * 0.06)) { found = act; base = pr; break; }   // se tolera perder un lugar de cada ~17 (los menos importantes)                                          // y con menos días no se pierde ningún lugar
    }
    // v58.59 · Caminatas 6A (Franco, 27/12/2026: «en vez de 5 full, hacer 7 con un par de días más livianos. No rellenar todo»): si sobran
    // días se reparte sin exagerar. Como mucho, un 40 % más de días que los necesarios con jornadas llenas (topeDeDias, lib/reparto.js).
    // De más a menos días, se queda el primer número con el que un armado de prueba no pierde ningún lugar respecto de los días necesarios
    // (tienen que entrar al menos los `base` que entraban sin repartir) ni deja un día por debajo de media jornada (pisoDeDia, con su 10 %
    // de tolerancia); si ninguno sirve, quedan los días necesarios, como hasta la v58.58. El resto queda libre al final, como siempre.
    // Tiempo: estos armados de prueba solo se hacen antes del 60 % del tiempo (REPARTO_SHARE) y entre todos no usan más del 20 %
    // (REPARTO_MAX). Lo que se llevan los que se descartan (`perdido`) se le devuelve a la etapa de arranques distintos de la búsqueda.
    if (found) {
      R = found; reset();
      const minutos = tDe(full.filter(it => dayOf[it.id] == null), CON_SUB ? found.flatMap(d => st[d].ids) : null) + found.reduce((x, d) => x + st[d].time, 0);
      const tope = topeDeDias({ necesarios: found.length, disponibles: R0.length, minutos, jornada: budget });
      const tRep = Math.min(Date.now() + maxMs * REPARTO_MAX, t0 + maxMs * REPARTO_SHARE);
      reparto = { necesarios: found.length, usados: found.length };
      let corta = false;
      for (let n = tope; n > found.length && !corta; n--) {
        const act = [...hard, ...loose.slice(0, n - hard.length)].sort((a, b) => a - b);
        const sirve = r => full.filter(it => r.dayOf[it.id] != null).length >= base   // con estos días no se pierde ningún lugar
          && !livianos(r.dayOf, act, pisoDeDia(budget));                              // y ningún día queda demasiado liviano
        // hasta dos armados de prueba por número de días, como en probe(): el 0 no sortea nada (con todos los días ya está hecho) y el 1 arranca
        // de otras semillas (`base` también es lo mejor de dos, así que con uno solo el reparto corría con desventaja: Hallstatt)
        let r = sondeos.get(act.join()) || null, k = r ? 1 : 0, gasto = 0;
        for (; !(r && sirve(r)) && k < 2; k++) {
          const tA = Date.now();
          if (tA >= tRep || (shouldStop && shouldStop())) { corta = true; break; }
          R = act; r = attempt(k, Math.min(tA + 1500, tRep)); gasto += Date.now() - tA;
          yield { t: Math.min(1, (Date.now() - t0) / maxMs), tried: 0 };                                       // que la pantalla respire entre un armado de prueba y otro
        }
        if (!(r && sirve(r))) { perdido += gasto; continue; }
        found = act; piso = pisoDeDia(budget); semilla = r; desde = k; nucleo = full; minLug = base; reparto.usados = n; break;
      }
    }
    R = found || R0; reset();
  }
  const freeDays = R0.filter(d => !R.includes(d));

  // se prueban muchos repartos (cada uno parte de semillas distintas) y después se sigue mejorando el mejor, mientras haya tiempo
  let best = semilla, stale = 0, tried = semilla ? 1 : 0;
  const prog = () => ({ t: Math.min(1, (Date.now() - t0) / maxMs), tried });
  // v58.59: si se repartió en días de más, manda primero que repartir no cueste lugares ni deje días flojos, y recién después el puntaje:
  //   1. un reparto al que le faltan lugares elegidos (menos que `minLug`: los que entraban con los días necesarios, sin repartir) no le gana
  //      a uno que los tiene (la búsqueda sola podía preferir uno más corto con menos lugares: Pula, 8 días, bajaba de 27 a 25);
  //   2. uno que deja un día por debajo de media jornada no le gana a uno que no;
  //   3. el puntaje, como siempre.
  // La semilla cumple 1 y 2, así que el resultado también. Sin días de más, `piso` es 0 y se compara solo el puntaje, igual que hasta la v58.58.
  const faltan = r => (r.fal == null ? (r.fal = piso ? Math.max(0, minLug - entran(r)) : 0) : r.fal);
  const flojos = r => (r.liv == null ? (r.liv = piso ? livianos(r.dayOf, R, piso) : 0) : r.liv);
  const mejora = (r, b) => (faltan(r) !== faltan(b) ? faltan(r) < faltan(b) : flojos(r) !== flojos(b) ? flojos(r) < flojos(b) : r.score < b.score - 1e-6);
  for (let k = desde; k < TRIES; k++) {   // con semilla, los primeros arranques ya están hechos (uno de ellos es la semilla)
    const now = Date.now();
    if (k > 0 && (now > t0 + maxMs * START_SHARE + perdido || tEnd - now < 25 || (shouldStop && shouldStop()))) break;
    const r = attempt(k, Math.min(now + SLICE_MS, tEnd)); tried++;
    if (!best || mejora(r, best)) { best = r; stale = 0; } else if (++stale >= STALE_TRIES) break;
    yield prog();
  }
  let kicks = 0, still = 0;
  while (Date.now() < tEnd - 25 && still < STALE_KICKS && !(shouldStop && shouldStop())) {
    const r = variant(best.dayOf, kicks++, Math.min(Date.now() + SLICE_MS, tEnd)); tried++;
    if (mejora(r, best)) { best = r; still = 0; } else still++;
    if (kicks % 3 === 0) yield prog();
  }
  best.dayOf = fatigueOrder(best.dayOf);
  // v58.67 · SE SUMA SOLO (lib/alpaso.js): con el armado ya elegido, lo rápido y gratis que está sobre un paseo del día (150 m o menos) entra
  // aunque el viaje ya tenga el cupo de su tipo (máximo por día × días): hasta 2 por paseo, por importancia, de los 15 primeros de su tipo en
  // la ciudad (el puesto es el del catálogo de la ciudad, no el de lo que quedó para elegir: con medio catálogo ya usado en otros días no
  // entra lo que viene mucho más atrás). Los máximos POR DÍA se respetan como siempre (dayCap: con «límites estrictos», el máximo; si no, el
  // máximo con su holgura, y la pantalla lo avisa con el «Por cercanía…» de siempre; con 0 de un tipo no entra ninguno). No entra lo que ese
  // día cierra, lo que hay que subir a buscar, lo que queda pegado (100 m) a algo que el viaje ya visita —en estos días, en un día que se
  // completa o en otro día del viaje (yaVisita)—, ni nada que haga pasar la jornada.
  // Va después de la búsqueda: no cambia qué armado se elige ni lo que ese armado ya tenía.
  const sumados = [];
  if (CON_PASEO) {
    reset();
    for (const [id, d] of Object.entries(best.dayOf)) if (dayOf[id] == null && st[d] && BY_ID[id]) add(BY_ID[id], d);
    const libre = it => isFreePlace(it) && !isExt(it);
    const puesto = {}, van = {};   // el puesto de cada lugar entre los de su tipo, en el catálogo de la ciudad
    for (const it of ITEMS) puesto[it.id] = van[it.cat] = (van[it.cat] ?? -1) + 1;
    const otros = [...new Set([...yaVisita, ...R.flatMap(d => slot(d).keep)])].map(id => BY_ID[id]).filter(x => x && !x.path && x.lat != null);
    const pegado = it => otros.some(x => x.id !== it.id && distKm(x, it) <= AL_PASO.juntoKm)
      || Object.keys(dayOf).some(id => { const x = BY_ID[id]; return x && !x.path && x.lat != null && distKm(x, it) <= AL_PASO.juntoKm; });
    for (const d of R) for (const w of st[d].ids.filter(id => esPaseo(BY_ID[id]))) {
      const W = BY_ID[w];
      const cands = POOL.filter(it => rank[it.id] != null && puesto[it.id] < AL_PASO.soloTop && seSumaSolo(W, it, libre) && !grupoDe(it.id))
        .sort((a, b) => rank[a.id] - rank[b.id] || projectOnPath(W.path, a).dist - projectOnPath(W.path, b).dist);   // por importancia; un favorito, primero (`rank`)
      let n = 0;
      for (const it of cands) {
        if (n >= AL_PASO.soloMax) break;
        if (dayOf[it.id] != null || closedOn(it, d) || (st[d].cnt[it.cat] || 0) >= dayCap(it.cat) || pegado(it) || st[d].time + tOf(it, st[d].ids) > budget) continue;
        add(it, d); best.dayOf[it.id] = d; sumados.push(it.id); n++;
      }
    }
  }
  // para el informe, la pantalla y las pruebas: si se repartió, cuántos de los lugares elegidos entraron (y el mínimo exigido) y qué días son
  // los comunes, los que el reparto dejó más livianos a propósito (los de entradas, lugares tuyos u horario propio no los tocó)
  if (reparto && reparto.usados > reparto.necesarios) Object.assign(reparto, { entran: entran(best), minimo: minLug, dias: R.filter(comun) });

  for (const it of POOL) if (best.dayOf[it.id] != null && !fixedIds.has(it.id)) out.push({ id: it.id, day: best.dayOf[it.id], ...(isExt(it) ? { outside: true } : {}) });
  for (const id of fixedIds) out.push({ id, day: best.dayOf[id] });
  const dropped = coreQueue.filter(it => best.dayOf[it.id] == null && !mustSet.has(it.id)).length;
  // ¿algún día quedó más largo de lo normal por los imprescindibles?
  if (mustSet.size) {
    const tm = Object.fromEntries(R.map(d => [d, 0])), ya = Object.fromEntries(R.map(d => [d, []]));
    for (const id of Object.keys(best.dayOf)) { const d = best.dayOf[id]; if (tm[d] != null) { tm[d] += tOf(BY_ID[id], ya[d]); ya[d].push(id); } }
    for (const { id, day } of extraPins) if (tm[day] != null) { tm[day] += tOf(BY_ID[id], ya[day]); ya[day].push(id); }
    for (const d of R) tm[d] += pre(d, tDe(slot(d).keep.map(id => BY_ID[id]).filter(Boolean)));
    if (R.some(d => tm[d] > budget)) notes.push('Para incluir todas las visitas imprescindibles, algunas jornadas quedaron extensas: podés pasar visitas a otro día.');
  }
  // con tope de gasto: ¿algún día lo pasó por lo imprescindible o por entradas que ya tenías?
  if (DCAP < Infinity) {
    const spent = Object.fromEntries(R.map(d => [d, 0]));
    for (const [id, d] of Object.entries(best.dayOf)) if (spent[d] != null) spent[d] += priceOf(BY_ID[id]);
    const over = R.filter(d => spent[d] > DCAP + 1e-9).length;
    if (over) notes.push(over === 1 ? 'Un día pasa el gasto máximo que elegiste por lo imprescindible o por entradas que ya tenías.' : `${over} días pasan el gasto máximo que elegiste por lo imprescindible o por entradas que ya tenías.`);
  }
  // «solo gratuitas»: qué quedó afuera y qué se mantuvo por imprescindible o por tener entrada
  if (freeOnly) {
    const out2 = [...out];
    const kept = out2.filter(a => BY_ID[a.id] && FREE_CATS.includes(BY_ID[a.id].cat) && keepsAnyway(BY_ID[a.id]) && isPaidKind(priceKind(BY_ID[a.id])) && !a.outside);
    const nKept = new Set(kept.map(a => a.id)).size;
    const nOut = ITEMS.filter(it => !EX.has(it.id) && FREE_CATS.includes(it.cat) && !freeOk(it)).length;
    const cityName = ITEMS[0] && getCity(ITEMS[0].city) ? getCity(ITEMS[0].city).name : '';
    if (nOut) notes.push(`Solo gratuitas${cityName ? ` en ${cityName}` : ''}: quedaron afuera ${nOut} lugar${nOut === 1 ? '' : 'es'} con entrada o sin precio confirmado.`);
    if (nKept) notes.push(nKept === 1 ? 'Se mantuvo 1 lugar con entrada porque es imprescindible o ya tenés la entrada.' : `Se mantuvieron ${nKept} lugares con entrada porque son imprescindibles o ya tenés la entrada.`);
  }
  // largo aproximado de cada día (para comparar este armado con otro)
  const dayIds = Object.fromEntries(R.map(d => [d, []]));
  for (const [id, d] of Object.entries(best.dayOf)) if (dayIds[d]) dayIds[d].push(id);
  const km = R.reduce((x, d) => x + routeKm(dayIds[d]), 0);
  // lugares del mismo tipo que quedaron afuera, por importancia: la reparación de lo que no entra en su horario puede cambiar uno por otro de estos
  const placed = new Set(out.map(a => a.id)), spare = {};
  for (const c of Object.keys(byCat)) spare[c] = byCat[c].filter(it => !placed.has(it.id)).slice(0, 12).map(it => ({ id: it.id, ...(isExt(it) ? { outside: true } : {}) }));
  return { assign: out, dropped, notes, score: best.score, km, tried, free: freeDays, spare, reparto, alPaso: sumados };
}
