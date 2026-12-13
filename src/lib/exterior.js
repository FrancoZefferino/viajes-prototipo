// =====================================================================
// VISITAS EXTERIORES (v58.2; una sola regla desde la v58.3, incidencia 84)
// «Priorizar lo gratuito» puede incorporar lugares con entrada paga como VISITA EXTERIOR: se ven y se recorren desde afuera, sin pagar entrada.
// ¿Qué lugares califican? No hay un dato por lugar («su exterior es gratis»), así que el criterio es PRUDENTE: solo cuenta lo que por su tipo se
// ve y se recorre desde la calle o la plaza (palacios, castillos, catedrales, torres, puertas, estadios, ayuntamientos, teatros…).
// Queda afuera todo lo que es solo interior (catacumbas, cisternas, baños, casas museo), lo que está dentro de un recinto cerrado y lo que no se conoce:
// ante la duda, el lugar NO se ofrece como visita exterior (peor es mandar a alguien a ver «desde afuera» algo que no se ve).
//  - Lugares de las ciudades armadas a mano: una lista explícita (sí / no), revisada uno por uno.
//  - Lugares importados (id «wd-…»): por el tipo que dice su nombre, en varios idiomas.
// Solo monumentos con entrada paga o de precio sin confirmar (v58.3): lo gratuito no lo necesita, y los museos, paseos, excursiones y lugares propios
// no se visitan «desde afuera».
// UNA SOLA REGLA (exteriorState): la usan el planificador, el botón «Visita exterior» de cada lugar, el cambio de día u hora y el pase automático de
// un lugar cerrado a visita exterior. Antes la pantalla aceptaba cualquier monumento o museo y el planificador, solo lo de esta lista.
// =====================================================================
import { priceKind } from './price.js';

// ciudades armadas a mano: el exterior se ve y se recorre sin pagar
const SI = new Set(['eiffel', 'arco', 'pantheon', 'conciergerie', 'garnier',
  'r-coliseo', 'r-foro', 'r-panteon', 'r-castel',
  'l-abadia', 'l-torre', 'l-towerbridge', 'l-stpauls', 'l-londoneye', 'l-globe', 'l-greenwich',
  'm-palacio', 'm-bernabeu',
  'b-sagrada', 'b-batllo', 'b-pedrera', 'b-catedral', 'b-marmar', 'b-palau', 'b-montjuic',
  'mu-rathaus', 'mu-residenz', 'mu-peter', 'mu-nymphenburg', 'mu-olympia', 'mu-allianz',
  'be-catedral', 'be-tv', 'be-charlottenburg',
  'v-marcos', 'v-ducal', 'v-campanile', 'v-frari', 'v-fenice', 'v-giorgio', 'v-redentore',
  'li-jeronimos', 'li-belem', 'li-padrao', 'li-castillo', 'li-se', 'li-augusta', 'li-justa', 'li-carmo', 'li-panteon',
  'p-castillo', 'p-torre', 'p-nicolas', 'p-polvora',
  'vi-schonbrunn', 'vi-hofburg', 'vi-opera', 'vi-karlskirche', 'vi-noria']);
// y los que NO: se ven solo por dentro o desde un recinto con control (Sainte-Chapelle está dentro del Palacio de Justicia; Sant Pau, vallado;
// la escalera del Bovolo, en un patio; Torcello y San Lazzaro, en islas lejanas o privadas)
const NO = new Set(['saintechapelle', 'catacumbas', 'b-santpau', 'v-bovolo', 'v-torcello', 'v-lazzaro']);

// lugares importados: por el tipo de lugar que dice el nombre (sin tildes, en minúsculas)
const TIPO_SI = /(palac|palaz|palais|palota|palatul|rumai|saray|schloss|slott|stadtpalais|residenz|castil|castel|kastel|chateau|zamek|\bhrad\b|kasteel|tvrdava|fortale|fortezza|fortress|\bfort\b|ciudadela|alcazar|alcazaba|torre|tower|\btoren\b|\btorn\b|torony|toranj|\bkule\b|kulesi|turm|tarn\b|wieza|baszta|\bvez\b|bastion|campanil|campanar|\bfaro\b|farol|feneri|lighthouse|reloj|puerta|\bporta\b|brama|isartor|karlstor|sendlinger tor|\barco\b|muralla|puente|\bponte\b|bridge|catedral|cathedral|basilic|iglesia|igreja|chiesa|kirche|\bkerk\b|kirke|kostel|templom|cerkev|crkva|biserica|capilla|chapel|monasterio|mosteiro|abadia|abbey|convento|mezquita|sinagoga|synagog|ayuntamiento|rathaus|rotuse|ratusz|raekoda|radhus|stadhuis|city hall|town hall|parlamento|parliament|\bopera\b|\bteatro\b|theatre|theater|estadio|stadium|\barena\b|coliseo|panteon|acropolis)/;
const TIPO_NO = /(catacumb|cripta|crypt|cisterna|subterran|tunel|\bmina\b|cueva|gruta|grotte|bunker|refugio|acuario|aquarium|\bzoo\b|planetari|museo|museum|muzeum|galeria|gallery|exposicion|experience|mirador|rozhledna|noria|wheel|estacion|station|banos|termas|balneario|furdo|cementerio|cemetery|cmentarz|biblioteca|library|hospital|\bcasa\b|\bhouse\b|\btour\b|interior|panorama|prision|carcel|universidad|university|escalera|ascensor|elevador|funicular|teleferico|\bvilla\b|castillo de if|\bisla\b|\binsel\b|\bisland\b|\bisola\b|\bilha\b|anfiteatro|amphitheat)/;
// Sin precio no se sabe si es una iglesia que se ve desde la calle o una capilla dentro de otro edificio (la Capilla Sixtina está dentro de los Museos
// Vaticanos): capillas y claustros no se ofrecen por fuera si además no se sabe su precio.
const SIN_PRECIO_NO = /(capilla|chapel|capella|monasterio|mosteiro|abadia|abbey|convento)/;
const plain = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// ¿Este lugar se puede disfrutar desde afuera, sin pagar? 'si' | 'no' | 'sd' (sin dato: no se sabe, no se ofrece).
//  - 'no': museos, parques, paseos, excursiones, lo tuyo, lo gratis (no lo necesita) y lo que solo se ve por dentro.
//  - 'si': lo de las listas de las ciudades a mano y, entre lo importado, lo que por su tipo se ve y se recorre desde la calle.
//  Un precio sin confirmar (iglesia, catedral…) cuenta como «con entrada»: por fuera nunca se paga y no se promete que sea gratis por dentro.
export function exteriorState(it) {
  if (!it || it.cat !== 'monumento') return 'no';
  if (it.custom || it.path || it.end || it.mine) return 'no';
  const k = priceKind(it);
  if (k !== 'pago' && k !== 'estPago' && k !== 'sinDato') return 'no';   // lo gratis (confirmado o estimado) no necesita visita exterior
  if (NO.has(it.id)) return 'no';
  if (SI.has(it.id)) return 'si';
  if (!/^wd-/.test(String(it.id))) return 'sd';                          // un lugar armado a mano que no está en la lista: no se sabe, no se ofrece
  const n = plain(it.name);
  if (TIPO_NO.test(n)) return 'no';
  if (!TIPO_SI.test(n)) return 'sd';
  return k === 'sinDato' && SIN_PRECIO_NO.test(n) ? 'sd' : 'si';
}
export const canExterior = it => exteriorState(it) === 'si';

// Un lugar que quedó cerrado ese día/hora: ¿se pasa solo a «Visita exterior»? Solo si el exterior se ve de verdad y no es algo que pediste entrar:
// lo imprescindible y todo lo que tiene entrada comprada (de cualquier fecha) se queda como está, con su aviso.
export function autoOutside(it, { must = [], tickets = [] } = {}) {
  return !!it && exteriorState(it) === 'si' && !must.includes(it.id) && !tickets.some(t => t.placeId === it.id);
}
