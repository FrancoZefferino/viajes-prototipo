// =====================================================================
// PRECIOS CON ESTADOS (v58.3, incidencia 94 de la auditoría de la v58.2)
// Un precio que no se conoce NUNCA cuenta como gratis.
//
// Un precio es válido solo si es un número finito mayor o igual a 0 (v58.6, B07). Vacío, undefined, NaN, negativo, infinito o texto («5»)
// no son un precio: son «sin dato», en todos los orígenes (importado, escrito a mano, tuyo). Todo lo que decide qué es gratis (filtro, armado,
// etiquetas, presupuesto) pasa por priceKind, así que no puede haber dos respuestas distintas para el mismo lugar.
//
// Cada lugar importado (id «wd-…») trae un precio y una marca «p» cuando ese precio es ESTIMADO (no viene de la fuente). Casi todos los
// «gratis» importados (el 95 %) son un 0 estimado: sin dato. Las ciudades armadas a mano no guardan fuente ni fecha del precio.
// De ahí salen estos tipos (solo para monumentos, museos y parques; restaurantes, tiendas, paseos y excursiones no se filtran por precio):
//   libre     gratis y confirmado (importado sin la marca «p»), o escrito a mano o cargado por vos
//   pago      con entrada y precio confirmado (o escrito a mano)
//   estLibre  0 estimado, pero es un lugar de AIRE LIBRE (parque, plaza, puente, fuente, muralla…): se rotula «Gratis (estimado)»
//   estPago   con entrada y precio estimado
//   sinDato   0 estimado en un lugar que podría cobrar (iglesia, mezquita, museo…): no se sabe, no se da por gratis ni se suma al presupuesto
// =====================================================================

export const FREE_CATS = ['monumento', 'museo', 'parque'];

// ¿Es un precio que se puede usar? Un número finito mayor o igual a 0 (0 = gratis; mayor que 0 = importe). Todo lo demás es «sin dato».
export const priceValid = p => typeof p === 'number' && Number.isFinite(p) && p >= 0;

const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Lo que se ve y se recorre al aire libre, sin entrada (en varios idiomas; el nombre va sin tildes y en minúsculas). Muy prudente: ante la duda NO.
const AIRE = new RegExp('\\b(' + [
  'plaza', 'piazza', 'piazzale', 'campo', 'campiello', 'place', 'platz', 'square', 'namesti', 'plac', 'trg', 'torg', 'torv', 'laukums', 'piata',   // plazas
  'calle', 'paseo', 'street', 'rue', 'via', 'strasse', 'gasse', 'gatan', 'gade', 'ulica', 'ulice', 'utca', 'iela',                              // calles
  'puente', 'ponte', 'pont', 'brucke', 'brug', 'bridge', 'most', 'tilts', 'sild', 'steg',                                                      // puentes
  'fuente', 'fontana', 'fontaine', 'brunnen', 'fountain', 'fontein',                                                                          // fuentes
  'muralla', 'murallas', 'mura', 'murs', 'stadtmauer', 'walls', 'puerta', 'porta', 'porte', 'tor', 'brama', 'brana', 'gate', 'poort', 'vrata',   // murallas y puertas
  'estatua', 'statue', 'monumento a', 'monumento al', 'monument a', 'monument', 'pomnik', 'denkmal', 'memorial',                                 // estatuas y monumentos conmemorativos
  'columna', 'colonna', 'colonne', 'obelisco', 'obelisk', 'arco de', 'arco di', 'arc de', 'acueducto', 'aqueduct', 'acquedotto', 'aqueduto',     // columnas, arcos y acueductos
  'casco antiguo', 'ciudad vieja', 'old town', 'altstadt', 'centro historico',                                                                 // cascos antiguos
  'mirador', 'miradouro', 'viewpoint', 'belvedere', 'aussichtspunkt',                                                                           // miradores
].join('|') + ')\\b|(brucke|bron|brug|steg|brana|strasse|gasse|gatan|torv|torg|platz)\\b');
// y lo que, aunque el nombre diga «plaza» o «parque», es un recinto, un edificio o algo que suele cobrar: nunca se da por gratis
const RECINTO = /(museo|museum|muzeum|muzej|galeri|gallery|palacio|palace|palazzo|palais|castillo|castle|castello|chateau|schloss|zamek|fortale|fortress|fortezza|\bfort\b|citadel|ciudadela|alcazar|alcazaba|kasteel|torre|tower|turm|toren|wieza|noria|wheel|funicular|teleferic|telefer|teatro|theatre|theater|opera|estadio|stadium|toros|bullring|arena|acuario|aquarium|zoo|botanic|atracciones|amusement|tivoli|safari|catacumb|cripta|crypt|abadia|abbey|monasterio|monastery|convento|iglesia|church|chiesa|eglise|kirche|kerk|kosciol|cerkev|capilla|chapel|capella|ermita|santuario|sanctuary|shrine|catedral|cathedral|basilica|mezquita|mosque|sinagoga|synagogue|zsinagoga|templo|temple|hammam|banos|termas|thermal|cementerio|cemetery|cimitero|biblioteca|library|ayuntamiento|town hall|rathaus|parlamento|parliament|universidad|university|hospital|estacion|station|aeropuerto|mercado|market|halle|hotel|albergue|bunker|\bmina\b|\bmine\b|cueva|\bcave\b|grotta)/;

// ¿Es un lugar de aire libre, sin entrada? Un parque común, o una plaza, un puente, una fuente, una muralla… Un museo nunca.
export function openAir(it) {
  if (!it || it.cat === 'museo') return false;
  const n = plain(it.name);
  if (!n || RECINTO.test(n)) return false;
  return it.cat === 'parque' ? true : AIRE.test(n);
}

// De dónde sale el precio: 'confirmado' | 'estimado' (importados), 'manual' (ciudades armadas a mano: sin fuente ni fecha, «sin verificar»), 'propio' (lo cargaste vos)
export function priceStatus(it) {
  if (!it || !FREE_CATS.includes(it.cat)) return null;
  if (it.mine) return 'propio';
  if (/^wd-/.test(String(it.id))) return String(it.est || '').includes('p') ? 'estimado' : 'confirmado';
  return 'manual';
}

// 'libre' | 'pago' | 'estLibre' | 'estPago' | 'sinDato' | null (lo que no lleva precio)
export function priceKind(it) {
  const s = priceStatus(it);
  if (!s) return null;
  const p = it.price;
  if (!priceValid(p)) return 'sinDato';                                     // vacío, NaN, negativo o texto: no se sabe (en todos los orígenes)
  if (s === 'propio') return p > 0 ? 'pago' : 'libre';                      // 0 = gratis (lo que cargaste vos vale)
  if (s === 'estimado') return p > 0 ? 'estPago' : openAir(it) ? 'estLibre' : 'sinDato';
  return p > 0 ? 'pago' : 'libre';                                          // confirmado o armado a mano
}
export const isFreeKind = k => k === 'libre' || k === 'estLibre';
export const isPaidKind = k => k === 'pago' || k === 'estPago';
// Para el armado y las preferencias: en lo que lleva precio, el tipo; en lo demás (restaurantes, paseos…), el 0 de siempre
export const isFreePlace = it => !!it && (FREE_CATS.includes(it.cat) ? isFreeKind(priceKind(it)) : it.price === 0);

// Etiqueta de la lista: {cls, text} o null (lo de pago y lo que no lleva precio no tienen etiqueta; un lugar tuyo sin precio tampoco: ya lo sabés)
export function priceBadge(it) {
  const k = priceKind(it);
  if (k === 'libre') return { cls: 'free', text: 'Gratis' };
  if (k === 'estLibre') return { cls: 'free est', text: 'Gratis (estimado)' };
  if (k === 'sinDato' && !it.mine) return { cls: 'unk', text: 'Precio sin confirmar' };
  return null;
}
