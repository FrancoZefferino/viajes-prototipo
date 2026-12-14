// Etapa 1 del catálogo · Lugares con nombre de OpenStreetMap para las ciudades chicas donde Wikidata no alcanza (Zermatt, Sorrento, Taormina, Amalfi…).
// Wikidata solo conoce los lugares con artículo en varios idiomas; en un pueblo turístico eso deja 3 u 8 lugares. OpenStreetMap tiene muchos más con nombre,
// pero sin una medida de fama: acá se eligen por lo que dicen sus etiquetas (Wikipedia, Wikidata, patrimonio, turismo) y solo se usan para completar el mínimo
// de la ciudad, después de lo de Wikidata. No usa internet (la consulta la hace descargar.mjs): sirve y se prueba sobre los archivos de raw/.
import { normalizar, metros, contiene } from './armar.mjs';

// clave, valor, tipo de Belanco, cómo se llama en una frase, puntos propios (cuánto dice por sí sola esa etiqueta; 3 alcanza para entrar)
// El orden manda: si un elemento tiene varias etiquetas, gana la primera regla que coincide.
const LAGO = t => ['lake', 'reservoir', 'pond', 'lagoon'].includes(t.water);
const REGLAS = [
  ['tourism', 'museum', 'museo', 'Museo', 3], ['tourism', 'gallery', 'museo', 'Galería de arte', 3],
  ['tourism', 'zoo', 'zoo', 'Zoo', 3], ['tourism', 'aquarium', 'zoo', 'Acuario', 3], ['tourism', 'theme_park', 'parque', 'Parque de atracciones', 3],
  ['historic', 'castle', 'castillo', 'Castillo', 3], ['historic', 'fort', 'castillo', 'Fuerte', 3], ['historic', 'palace', 'palacio', 'Palacio', 3], ['historic', 'manor', 'palacio', 'Casa señorial', 0],
  ['historic', 'citywalls', 'muralla', 'Muralla', 2], ['historic', 'city_gate', 'monumento', 'Puerta de la ciudad', 2],
  ['historic', 'ruins', 'ruinas', 'Ruinas', 3], ['historic', 'archaeological_site', 'ruinas', 'Sitio arqueológico', 3],
  ['historic', 'monastery', 'iglesia', 'Monasterio', 0], ['historic', 'church', 'iglesia', 'Iglesia', 0],
  ['historic', 'tower', 'torre', 'Torre', 0], ['man_made', 'tower', 'torre', 'Torre', 0], ['man_made', 'lighthouse', 'torre', 'Faro', 3], ['man_made', 'windmill', 'monumento', 'Molino', 0],
  ['historic', 'monument', 'monumento', 'Monumento', 0], ['historic', 'memorial', 'monumento', 'Memorial', 0],
  ['amenity', 'place_of_worship', 'iglesia', 'Iglesia', 0],
  ['leisure', 'park', 'parque', 'Parque', 0], ['leisure', 'garden', 'parque', 'Jardín', 0], ['leisure', 'nature_reserve', 'parque', 'Reserva natural', 0],
  ['natural', 'beach', 'playa', 'Playa', 3], ['natural', 'waterfall', 'parque', 'Cascada', 3], ['natural', 'cave_entrance', 'parque', 'Cueva', 3], ['natural', 'hot_spring', 'parque', 'Fuente termal', 3],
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

// { tipo, etiqueta, base } del primer rasgo que coincide, o null si no es un lugar para visitar (hotel, tienda, nada).
export function tipoOsm(t = {}) {
  for (const [clave, valor, tipo, etiqueta, base, extra] of REGLAS) {
    if (t[clave] !== valor || (extra && !extra(t))) continue;
    return { tipo, etiqueta: tipo === 'iglesia' ? CULTO(t, etiqueta) : etiqueta, base };
  }
  return null;
}

// Cuánto dice de importante lo que trae el elemento. 3 o más entra; menos, no (un parque o una iglesia sin Wikipedia, Wikidata ni patrimonio pueden ser cualquiera).
export function puntosOsm(t = {}) {
  const r = tipoOsm(t); if (!r) return 0;
  return r.base + (t.wikipedia ? 3 : 0) + (t.wikidata ? 3 : 0) + (t.heritage ? 2 : 0) + (t.website || t['contact:website'] ? 1 : 0) + (t.opening_hours ? 1 : 0);
}

const mismoLugar = (a, b, radio) => metros(a, b) <= radio && (normalizar(a.nombre) === normalizar(b.nombre) || contiene(normalizar(a.nombre), normalizar(b.nombre)));

// items: lo que bajó de OpenStreetMap ([{ k: 'n123', t: etiquetas, lat, lng }]) · ciudad: { lat, lng, km }
// qs: números de Wikidata que ya están entre los candidatos · ya: [{ nombre, lat, lng }] lo que ya se eligió · excluir: números de Wikidata o «osmn123» que no van.
// Devuelve [{ fila, tipo, nativo: true, tags }] de más a menos puntos, sin repetir (un mismo templo cargado como punto y como edificio).
export function nativos(items, ciudad, { qs = new Set(), ya = [], excluir = [] } = {}) {
  const fuera = new Set(excluir), cands = [];
  for (const it of items || []) {
    const t = it.t || {}, nombre = String(t['name:es'] || t.name || t['name:en'] || '').trim()   // español, si no el del lugar (idioma local) y, si tampoco, inglés;
    if (nombre.length < 3 || !Number.isFinite(it.lat) || !Number.isFinite(it.lng)) continue;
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
