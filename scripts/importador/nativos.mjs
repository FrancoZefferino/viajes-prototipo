// Etapa 1 del catálogo · Lugares con nombre de OpenStreetMap para las ciudades chicas donde Wikidata no alcanza (Zermatt, Sorrento, Taormina, Amalfi…).
// Wikidata solo conoce los lugares con artículo en varios idiomas; en un pueblo turístico eso deja 3 u 8 lugares. OpenStreetMap tiene muchos más con nombre,
// pero sin una medida de fama: acá se eligen por lo que dicen sus etiquetas (Wikipedia, Wikidata, patrimonio, turismo) y solo se usan para completar el mínimo
// de la ciudad, después de lo de Wikidata. No usa internet (la consulta la hace descargar.mjs): sirve y se prueba sobre los archivos de raw/.
import { normalizar, metros, contiene, textoSeguro, TIPOS } from './armar.mjs';

// clave, valor, tipo de Belanco, cómo se llama en una frase, puntos propios (cuánto dice por sí sola esa etiqueta; 3 alcanza para entrar)
// El orden manda: si un elemento tiene varias etiquetas, gana la primera regla que coincide.
// Base 2 en ruinas, sitios arqueológicos y cuevas: con solo el nombre pueden ser cualquier cosa (un auto viejo marcado como ruina, una cueva marina más); entran con Wikipedia, Wikidata, patrimonio o web.
const LAGO = t => ['lake', 'reservoir', 'pond', 'lagoon'].includes(t.water);
const REGLAS = [
  ['tourism', 'museum', 'museo', 'Museo', 3], ['tourism', 'gallery', 'museo', 'Galería de arte', 0],
  ['tourism', 'zoo', 'zoo', 'Zoo', 3], ['tourism', 'aquarium', 'zoo', 'Acuario', 3], ['tourism', 'theme_park', 'parque', 'Parque de atracciones', 3],
  ['historic', 'castle', 'castillo', 'Castillo', 3], ['historic', 'fort', 'castillo', 'Fuerte', 3], ['historic', 'palace', 'palacio', 'Palacio', 3], ['historic', 'manor', 'palacio', 'Casa señorial', 0],
  ['historic', 'citywalls', 'muralla', 'Muralla', 2], ['historic', 'city_gate', 'monumento', 'Puerta de la ciudad', 2],
  ['historic', 'ruins', 'ruinas', 'Ruinas', 2], ['historic', 'archaeological_site', 'ruinas', 'Sitio arqueológico', 2],
  ['historic', 'monastery', 'iglesia', 'Monasterio', 0], ['historic', 'church', 'iglesia', 'Iglesia', 0],
  ['historic', 'tower', 'torre', 'Torre', 0], ['man_made', 'tower', 'torre', 'Torre', 0], ['man_made', 'lighthouse', 'torre', 'Faro', 3], ['man_made', 'windmill', 'monumento', 'Molino', 0],
  ['historic', 'monument', 'monumento', 'Monumento', 0], ['historic', 'memorial', 'monumento', 'Memorial', 0],
  ['amenity', 'place_of_worship', 'iglesia', 'Iglesia', 0],
  ['leisure', 'park', 'parque', 'Parque', 0], ['leisure', 'garden', 'parque', 'Jardín', 0], ['leisure', 'nature_reserve', 'parque', 'Reserva natural', 0],
  ['natural', 'beach', 'playa', 'Playa', 3], ['natural', 'waterfall', 'parque', 'Cascada', 3], ['natural', 'cave_entrance', 'parque', 'Cueva', 2], ['natural', 'hot_spring', 'parque', 'Fuente termal', 3],
  ['natural', 'peak', 'colina', 'Cima', 0], ['natural', 'bay', 'parque', 'Bahía', 0], ['natural', 'glacier', 'parque', 'Glaciar', 0], ['natural', 'water', 'parque', 'Lago', 0, LAGO],
  ['tourism', 'viewpoint', 'monumento', 'Mirador', 2], ['tourism', 'attraction', 'monumento', 'Atracción turística', 2],
];
// Un lugar de culto dice qué es por otras etiquetas.
const CULTO = (t, etiqueta) => {
  if (t.building === 'cathedral') return 'Catedral';
  if (t.building === 'chapel') return 'Capilla';
  if (t.building === 'monastery') return 'Monasterio';
  if (t.building === 'mosque' || t.religion === 'muslim') return 'Mezquita';
  if (t.building === 'synagogue' || t.religion === 'jewish') return 'Sinagoga';
  if (['buddhist', 'hindu', 'shinto', 'sikh'].includes(t.religion)) return 'Templo';
  return etiqueta;
};

// Un hotel instalado en un castillo o un monasterio sigue siendo un hotel.
const ALOJAMIENTO = ['hotel', 'hostel', 'motel', 'guest_house', 'apartment', 'chalet', 'resort', 'camp_site', 'caravan_site'];
// Las estaciones del vía crucis son un solo recorrido: cada capilla suelta es ruido en una lista de lugares.
const ESTACIONES = /kreuzweg|v[ií]a\s*crucis|chemin\s+de\s+croix|stations?\s+of\s+the\s+cross/i;
// Etapa 3 · Las placas Stolpersteine («piedras de tropiezo», una por persona) y las placas sueltas no son un lugar para visitar: en Noruega traen Wikidata y en Alemania una
// Wikipedia que apunta a la lista de piedras, y sin esta regla entrarían de a decenas con muchos puntos.
const PIEDRAS = /stolperstein|snublestein|snubbelsten|struikelsteen|pietre\s+d.inciampo|pierres?\s+d.achoppement|stumbling\s*stone/i;
const esPiedra = t => ['stolperstein', 'plaque'].includes(t.memorial) || PIEDRAS.test([t.name, t.website, t.wikipedia, t['name:es'], t['name:en']].filter(Boolean).join(' '));

// Etapa 4 · Un «castle» de OpenStreetMap que por su nombre es un palacio (Biskupska palača en Zadar, Pałac Mielżyńskich en Poznań) se llama palacio; los fuertes, las torres y las ciudadelas
// siguen como castillo. Palabras enteras: «Palacký» o «Palatine» no cuentan.
const PALACIO = /(?<![\p{L}])(?:pala[cč]a|pa[łl]ac|pal[aá]c|palota|palat(?:ul)?|palazzo|palais|palast|pal[aá]cio|palace|paleis)(?![\p{L}])/iu;

// { tipo, etiqueta, base } del primer rasgo que coincide, o null si no es un lugar para visitar (hotel, tienda, nada).
export function tipoOsm(t = {}) {
  if (ALOJAMIENTO.includes(t.tourism)) return null;
  for (const [clave, valor, tipo, etiqueta, base, extra] of REGLAS) {
    if (t[clave] !== valor || (extra && !extra(t))) continue;
    if (tipo === 'castillo' && etiqueta === 'Castillo' && PALACIO.test(t.name || '')) return { tipo: 'palacio', etiqueta: 'Palacio', base };
    return { tipo, etiqueta: tipo === 'iglesia' ? CULTO(t, etiqueta) : etiqueta, base };
  }
  return null;
}

// Cuánto dice de importante lo que trae el elemento. 3 o más entra; menos, no (un parque o una iglesia sin Wikipedia, Wikidata ni patrimonio pueden ser cualquiera).
export function puntosOsm(t = {}) {
  const r = tipoOsm(t); if (!r) return 0;
  return r.base + (t.wikipedia ? 3 : 0) + (t.wikidata ? 3 : 0) + (t.heritage ? 2 : 0) + (t.website || t['contact:website'] ? 1 : 0) + (t.opening_hours ? 1 : 0);
}

// Dos puntos son el mismo lugar si se llaman igual y están a menos de 600 m (una plaza o un barrio cargado con varios puntos), o si uno contiene el nombre del otro a menos de `radio`.
const mismoLugar = (a, b, radio) => { const d = metros(a, b), na = normalizar(a.nombre), nb = normalizar(b.nombre); return (na === nb && d <= 600) || (d <= radio && contiene(na, nb)); };
// En alfabeto latino si la mitad o más de sus letras lo son (un nombre en griego, cirílico o árabe no le dice nada al que lee en español).
const latino = s => { const L = s.match(/\p{L}/gu) || [], lat = s.match(/\p{Script=Latin}/gu) || []; return L.length > 0 && lat.length / L.length >= 0.5; };
// español → el del lugar (si está en alfabeto latino o no hay inglés) → inglés
const nombreDe = t => { const es = String(t['name:es'] || '').trim(), loc = String(t.name || '').trim(), en = String(t['name:en'] || '').trim();
  return es || (loc && (latino(loc) || !en) ? loc : en || loc); };

// items: lo que bajó de OpenStreetMap ([{ k: 'n123', t: etiquetas, lat, lng }]) · ciudad: { lat, lng, km }
// qs: números de Wikidata que ya están entre los candidatos · ya: [{ nombre, lat, lng }] lo que ya se eligió · excluir: números de Wikidata o «osmn123» que no van.
// Devuelve [{ fila, tipo, nativo: true, tags }] de más a menos puntos, sin repetir (un mismo templo cargado como punto y como edificio).
export function nativos(items, ciudad, { qs = new Set(), ya = [], excluir = [] } = {}) {
  const fuera = new Set(excluir), cands = [];
  for (const it of items || []) {
    const t = it.t || {}, nombre = nombreDe(t);
    if (nombre.length < 3 || !textoSeguro(nombre) || ESTACIONES.test(nombre) || esPiedra(t) || !Number.isFinite(it.lat) || !Number.isFinite(it.lng)) continue;
    const r = tipoOsm(t), puntos = puntosOsm(t); if (!r || puntos < 3) continue;
    const q = /^Q\d+$/.test(t.wikidata || '') ? t.wikidata : null, clave = 'osm' + it.k;
    if (fuera.has(clave) || (q && (fuera.has(q) || qs.has(q)))) continue;
    if (metros(ciudad, it) > ciudad.km * 1000 * 1.15) continue;
    const en = /^en:(.+)$/.exec(t.wikipedia || '');
    cands.push({ fila: { q: clave, nombre, desEs: null, desEn: null, lat: +it.lat.toFixed(5), lng: +it.lng.toFixed(5), sl: puntos, en: en ? en[1] : null, es: null, img: null, clases: [], etiqueta: r.etiqueta }, tipo: r.tipo, nativo: true, tags: t, puntos });
  }
  cands.sort((a, b) => b.puntos - a.puntos || a.fila.nombre.localeCompare(b.fila.nombre));
  const out = [];
  for (const x of cands) {
    if (ya.some(y => mismoLugar(x.fila, y, 200)) || out.some(y => mismoLugar(x.fila, y.fila, 200))) continue;
    out.push(x);
  }
  return out;
}

// Etapa 3 · «incluir» (ciudades.mjs) también vale para lo que solo está en OpenStreetMap, sin Wikipedia ni Wikidata (el mirador de Aksla en Ålesund): { osmn123: 'colina@20', osmw45: 'parque' }.
// El tipo puede llevar «@puntos» (cuánto pesa frente a lo de Wikidata, que usa sus idiomas de Wikipedia; 10 si no se dice). Entran siempre, salvo que también estén en «excluir».
// Devuelve [{ fila, tipo, nativo: true, forzado: true, tags, puntos }] en el orden del archivo; lo que no está en los datos bajados, o con un tipo que no existe, no trae nada.
export function nativosForzados(items, incluir, ciudad) {
  const out = [];
  if (!incluir || typeof incluir !== 'object') return out;
  for (const it of items || []) {
    const clave = 'osm' + it.k, pedido = incluir[clave]; if (!pedido) continue;
    const [tipo, p] = String(pedido).split('@'); if (!TIPOS[tipo]) continue;
    const t = it.t || {}, nombre = nombreDe(t);
    if (nombre.length < 2 || !Number.isFinite(it.lat) || !Number.isFinite(it.lng)) continue;
    const puntos = +p > 0 ? +p : 10, r = tipoOsm(t), en = /^en:(.+)$/.exec(t.wikipedia || '');
    out.push({ fila: { q: clave, nombre, desEs: null, desEn: null, lat: +it.lat.toFixed(5), lng: +it.lng.toFixed(5), sl: puntos, en: en ? en[1] : null, es: null, img: null, clases: [], etiqueta: r ? r.etiqueta : TIPOS[tipo].nombre }, tipo, nativo: true, forzado: true, tags: t, puntos });
  }
  return out;
}

// La consulta a Overpass: lo que tiene nombre alrededor del centro. Lo que trae su propia señal de turismo (museo, castillo, mirador…) entra solo con nombre;
// lo demás (iglesias, parques, cimas, torres…) pide además Wikipedia, Wikidata o patrimonio, para no traer cada capilla y cada plaza del barrio.
const FUERTES = [['tourism', 'attraction|museum|gallery|viewpoint|zoo|aquarium|theme_park'], ['historic', 'castle|fort|citywalls|city_gate|palace|ruins|archaeological_site'], ['natural', 'beach|waterfall|cave_entrance|hot_spring'], ['man_made', 'lighthouse']];
const DEBILES = [['historic', 'manor|monastery|tower|monument|memorial|church'], ['amenity', 'place_of_worship'], ['leisure', 'park|garden|nature_reserve'], ['natural', 'peak|bay|water|glacier'], ['man_made', 'tower|windmill']];
export const consultaNativos = c => {
  const donde = `(around:${Math.round(c.km * 1000)},${c.lat},${c.lng})`;
  const s = (clave, valores, extra = '') => `nwr["${clave}"~"^(${valores})$"]["name"]${extra}${donde};`;
  return `[out:json][timeout:120];(${[
    ...FUERTES.map(([k, v]) => s(k, v)),
    ...DEBILES.flatMap(([k, v]) => ['["wikidata"]', '["wikipedia"]', '["heritage"]'].map(e => s(k, v, e))),
  ].join('')});out center tags;`;
};
