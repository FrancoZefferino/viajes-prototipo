// v58.69 · Lo que Wikidata dice de cada lugar publicado para saber si dos fichas son la misma visita: dónde está, de qué es parte, qué museo ocupa
// un palacio, con qué otros nombres se lo conoce. Y el número de Wikidata de lo escrito a mano, siguiendo las redirecciones de Wikipedia: el museo
// Reina Sofía se cargó dos veces porque su título escrito a mano («Museo_Reina_Sofía») es una redirección y no coincidía con el de Wikidata.
// Acá están los pedidos y cómo se leen las respuestas (sin red, se prueba solo); los baja la etapa «relaciones» de descargar.mjs a raw/rel/<ciudad>.json.
// Con eso se revisan los repetidos de una ciudad: ver scripts/repetidos/LEEME.md.

// Propiedades que unen dos lugares
export const RELACIONES = {
  P276: 'está en', P361: 'es parte de', P527: 'tiene como parte', P466: 'lo ocupa', P1889: 'es distinto de', P460: 'se dice que es el mismo que',
  P1382: 'coincide en parte con', P706: 'está sobre', P3032: 'es vecino de',
};
// Señas: si dos lugares comparten una, hablan del mismo objeto (el mismo dibujo en OpenStreetMap, la misma carpeta de fotos, el mismo número de monumento…)
export const SENAS = {
  P402: 'relación de OpenStreetMap', P10689: 'vía de OpenStreetMap', P11693: 'nodo de OpenStreetMap', P373: 'carpeta de Commons', P18: 'foto', P856: 'sitio oficial',
  P1566: 'GeoNames', P3134: 'Tripadvisor', P380: 'Mérimée', P359: 'Rijksmonument', P808: 'bien de interés cultural', P2186: 'Wiki Loves Monuments', P6375: 'dirección',
};

const nums = qs => qs.map(q => 'wd:' + q).join(' ');
export const consultaRelaciones = qs => `SELECT ?a ?p ?o WHERE {
  VALUES ?a { ${nums(qs)} }
  VALUES ?p { ${[...Object.keys(RELACIONES), ...Object.keys(SENAS)].map(p => 'wdt:' + p).join(' ')} }
  ?a ?p ?o .
}`;
export const consultaNombres = (qs, lang) => `SELECT DISTINCT ?a ?n WHERE {
  VALUES ?a { ${nums(qs)} }
  { ?a rdfs:label ?n } UNION { ?a skos:altLabel ?n }
  FILTER(LANG(?n) IN (${[...new Set(['es', 'en', lang].filter(Boolean))].map(l => `"${l}"`).join(', ')}))
}`;

const val = o => (o && o.value != null ? String(o.value) : null);
const fin = s => (s || '').split('/').pop();
const esQ = q => /^Q\d+$/.test(q);

// → { Q: { rel: [[propiedad, otro Q]], id: { propiedad: [valores] } } }
export function unirRelaciones(bindings) {
  const out = {};
  for (const b of bindings || []) {
    const a = fin(val(b.a)), p = fin(val(b.p)), o = val(b.o);
    if (!esQ(a) || o == null) continue;
    if (p in RELACIONES) {
      const q = fin(o); if (!esQ(q)) continue;
      const r = (out[a] ||= { rel: [], id: {} }).rel;
      if (!r.some(x => x[0] === p && x[1] === q)) r.push([p, q]);
    } else if (p in SENAS) {
      const v = p === 'P18' ? decodeURIComponent(fin(o)) : o, l = ((out[a] ||= { rel: [], id: {} }).id[p] ||= []);
      if (!l.includes(v)) l.push(v);
    }
  }
  return out;
}
// → { Q: [nombres] }
export function unirNombres(bindings) {
  const out = {};
  for (const b of bindings || []) {
    const a = fin(val(b.a)), n = val(b.n);
    if (!esQ(a) || !n) continue;
    const l = (out[a] ||= []); if (!l.includes(n)) l.push(n);
  }
  return out;
}

// Títulos de Wikipedia en inglés (hasta 50 por pedido) → el número de Wikidata del artículo al que llevan
export const pedidoTitulos = titulos => 'https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageprops&ppprop=wikibase_item&titles=' + encodeURIComponent(titulos.join('|'));
// → { título: Q } (null: se buscó y no hay). Sin respuesta no se afirma nada.
export function unirTitulos(json, titulos) {
  const q = json && json.query, out = {};
  if (!q || !q.pages) return out;
  const lleva = new Map([...(q.normalized || []), ...(q.redirects || [])].map(x => [x.from, x.to]));
  const num = new Map(Object.values(q.pages).map(p => [p.title, (p.pageprops && p.pageprops.wikibase_item) || null]));
  for (const t of titulos) { let x = t; for (let i = 0; i < 5 && lleva.has(x); i++) x = lleva.get(x); out[t] = num.get(x) || null; }
  return out;
}

// Los números por los que se pregunta: lo publicado de Wikidata, lo publicado de OpenStreetMap que dice su número y lo escrito a mano
export function numerosPublicados(gen, osmn, mano = []) {
  const de = new Map((osmn || []).map(e => [e.k, e.t && e.t.wikidata]));
  const qs = [...(gen || []).map(f => (/^osm/.test(f[0]) ? de.get(f[0].slice(3)) : f[0])), ...mano];
  return [...new Set(qs.filter(q => typeof q === 'string' && esQ(q)))];
}
