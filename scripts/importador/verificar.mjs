// Verificación de lo importado contra su fuente (plan-250, secciones 6 y 13.3 punto 6). Funciones puras: no usan internet.
// La consulta a Wikidata la hace descargar.mjs (paso «vivo», en GitHub Actions) y deja el resultado en raw/<ciudad>.vf.json;
// scripts/dev/auditar-etapa.mjs junta todo y arma el informe con los porcentajes reales.
//
// Qué se comprueba de cada lugar que vino de Wikidata, contra Wikidata en vivo:
//   existe y tiene coordenadas · las coordenadas están a menos de 150 m · el nombre es el de la fuente (español, inglés o idioma local)
//   · no figura como disuelto o demolido (P576) ni con fecha de fin (P582) ya pasada · no es una página de desambiguación.
// Y de todo lo que figura «confirmado»: que la etiqueta de OpenStreetMap que lo respalda (opening_hours, fee o charge) exista.
import { normalizar, metros } from './armar.mjs';
import { leerPunto, elegirCoordenada } from './coordenadas.mjs';

const DESAMBIGUACION = 'Q4167410';
const TOLERANCIA_M = 150;

// SPARQL de una tanda de números de Wikidata: coordenadas vigentes (cada una con su precisión), fin de existencia, nombres y si es una página de desambiguación.
export const consultaVivo = (qs, lang) => `SELECT ?q ?cla ?clo ?cpr ?dis ?fin ?lEs ?lEn ${lang && lang !== 'es' && lang !== 'en' ? '?lLoc ' : ''}?desamb WHERE {
  VALUES ?q { ${qs.map(q => 'wd:' + q).join(' ')} }
  OPTIONAL { ?q p:P625 ?cs . ?cs a wikibase:BestRank ; psv:P625 ?cv . ?cv wikibase:geoLatitude ?cla ; wikibase:geoLongitude ?clo . OPTIONAL { ?cv wikibase:geoPrecision ?cpr } }
  OPTIONAL { ?q wdt:P576 ?dis }
  OPTIONAL { ?q wdt:P582 ?fin }
  OPTIONAL { ?q rdfs:label ?lEs FILTER(LANG(?lEs) = "es") }
  OPTIONAL { ?q rdfs:label ?lEn FILTER(LANG(?lEn) = "en") }
${lang && lang !== 'es' && lang !== 'en' ? `  OPTIONAL { ?q rdfs:label ?lLoc FILTER(LANG(?lLoc) = "${lang}") }\n` : ''}  OPTIONAL { ?q wdt:P31 wd:${DESAMBIGUACION} . BIND(true AS ?desamb) }
}`;

const val = o => (o && o.value != null ? o.value : null);
const dia = s => (s ? String(s).slice(0, 10) : null);

// bindings de SPARQL → { Q: { lat, lng, nc, es, en, loc, dis, fin, desamb } } (una entidad sale en varias filas por los OPTIONAL: se juntan).
// Un lugar puede tener varias coordenadas vigentes: queda la más precisa (coordenadas.mjs, la misma regla que usa la bajada) y `nc` dice cuántas había.
// `centro` (el círculo de la ciudad: { lat, lng, km }) es opcional; con él una coordenada de otro lado no le gana a la que cae dentro de la ciudad.
export function unirVivo(bindings, centro) {
  const out = {}, puntos = {};
  for (const b of bindings || []) {
    const q = (val(b.q) || '').split('/').pop(); if (!/^Q\d+$/.test(q)) continue;
    const r = out[q] || (out[q] = { lat: null, lng: null, nc: 0, es: null, en: null, loc: null, dis: null, fin: null, desamb: false });
    const lista = puntos[q] || (puntos[q] = new Map());
    const la = val(b.cla), lo = val(b.clo), pr = val(b.cpr);
    const p = la !== null && lo !== null && Number.isFinite(+la) && Number.isFinite(+lo) ? { lat: +la, lng: +lo, ...(pr !== null && Number.isFinite(+pr) ? { pr: +pr } : {}) } : leerPunto(val(b.c));   // (?c = «Point(lng lat)» es la forma vieja de la respuesta)
    if (p) { const k = p.lat + ',' + p.lng; if (!lista.has(k) || (p.pr !== undefined && lista.get(k).pr === undefined)) lista.set(k, p); }
    if (val(b.lEs) && !r.es) r.es = val(b.lEs);
    if (val(b.lEn) && !r.en) r.en = val(b.lEn);
    if (val(b.lLoc) && !r.loc) r.loc = val(b.lLoc);
    if (val(b.dis) && !r.dis) r.dis = dia(val(b.dis));
    if (val(b.fin) && !r.fin) r.fin = dia(val(b.fin));
    if (val(b.desamb) === 'true') r.desamb = true;
  }
  for (const [q, lista] of Object.entries(puntos)) {
    const e = elegirCoordenada([...lista.values()], centro);
    if (e) { out[q].lat = e.lat; out[q].lng = e.lng; }
    out[q].nc = lista.size;
  }
  return out;
}

// Un lugar del catálogo ([q, cat, nombre, wiki, lat, lng, …]) contra lo que Wikidata dice hoy → [{ codigo, texto }] (vacío = igual a su fuente)
export function compararFila(fila, vivo, { hoy = new Date().toISOString().slice(0, 10) } = {}) {
  if (!vivo) return [{ codigo: 'sin-wikidata', texto: 'Wikidata ya no devuelve este número (borrado o fusionado)' }];
  const out = [], nombre = normalizar(fila[2]);
  if (vivo.lat === null || vivo.lng === null) out.push({ codigo: 'sin-coordenadas', texto: 'Wikidata ya no tiene coordenadas para este lugar' });
  else { const d = metros({ lat: fila[4], lng: fila[5] }, vivo); if (d > TOLERANCIA_M) out.push({ codigo: 'coord', texto: `las coordenadas difieren ${Math.round(d)} m de las de Wikidata` }); }
  const etiquetas = [vivo.es, vivo.en, vivo.loc].filter(Boolean).map(normalizar);
  if (etiquetas.length && nombre && !/^casco antiguo de /.test(nombre) && !etiquetas.some(e => e === nombre || e.includes(nombre) || nombre.includes(e))) out.push({ codigo: 'nombre', texto: `el nombre «${fila[2]}» no coincide con «${vivo.es || vivo.en || vivo.loc}»` });
  const fin = [vivo.dis, vivo.fin].filter(Boolean).sort()[0];
  if (fin && fin <= hoy) out.push({ codigo: 'desaparecido', texto: `Wikidata lo da por terminado o demolido (${fin})` });
  if (vivo.desamb) out.push({ codigo: 'desambiguacion', texto: 'es una página de desambiguación, no un lugar' });
  return out;
}

// Mulberry32: un generador chico con semilla, para que la muestra sea siempre la misma con la misma ciudad
const semilla = s => { let h = 1779033703 ^ String(s).length; for (const ch of String(s)) { h = Math.imul(h ^ ch.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); } return h >>> 0; };
const mulberry = a => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// n lugares al azar (siempre los mismos para la misma semilla), en el orden de la lista
export function muestra(filas, n, clave) {
  const rnd = mulberry(semilla(clave)), idx = filas.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx.slice(0, n).sort((a, b) => a - b).map(i => filas[i]);
}

export function resumir(resultados) {
  const comprobadas = resultados.length, conDiferencia = resultados.filter(r => !r.ok).length;
  return { comprobadas, conDiferencia, tasa: comprobadas ? Math.round((1000 * conDiferencia) / comprobadas) / 10 : 0 };
}

// Un horario o un precio «confirmado» tiene que venir de una etiqueta explícita de OpenStreetMap. marcas: h = horario estimado · s = sin dato · p = precio estimado.
// Devuelve los códigos de lo que figura confirmado sin su etiqueta ('horario-sin-fuente', 'precio-sin-fuente'); vacío = todo respaldado.
export function confirmadoSinFuente(fila, tags = {}) {
  const marcas = String(fila[12] || ''), out = [];
  if (!marcas.includes('h') && !marcas.includes('s') && !tags.opening_hours) out.push('horario-sin-fuente');
  if (!marcas.includes('p') && fila[10] != null && !(tags.fee || tags.charge)) out.push('precio-sin-fuente');
  return out;
}

// Los principales de una ciudad: los 20 primeros de la lista (los 10 primeros en un pueblo). Plan-250, sección 6: 15–20 en las ciudades y 5–10 en los pueblos.
export const esPrincipal = (i, total, tipo) => i < (tipo === 'pueblo' ? 10 : 20) && i < total;

// Las ciudades del catálogo que nombra la descripción de un lugar y que no son las propias. Atrapa un lugar de otra ciudad con coordenadas mal cargadas en Wikidata
// (el «Madrid Arena» aparecía en Bilbao: su descripción dice «en la ciudad de Madrid»). Busca la palabra entera, sin mayúsculas ni tildes. `todas` y `propias`: nombres.
// Una palabra al principio de la descripción seguida de «en», «de», «del», «situado»… es el TIPO de lugar («Faro en Antibes»: un faro, no la ciudad de Faro).
const TIPO_AL_PRINCIPIO = /^\s*(en|de|del|situad[oa]|ubicad[oa])\s/;
export function otraCiudad(descripcion, todas = [], propias = []) {
  const texto = ` ${normalizar(descripcion)} `, mias = new Set(propias.map(normalizar));
  return todas.filter(n => {
    const k = normalizar(n); if (!k || mias.has(k) || !texto.includes(` ${k} `)) return false;
    const i = texto.indexOf(` ${k} `);   // la primera aparición; si es la primera palabra y sigue una de las de arriba, es el tipo de lugar y no la ciudad (salvo que vuelva a aparecer más adelante)
    return !(i === 0 && TIPO_AL_PRINCIPIO.test(texto.slice(k.length + 1)) && !texto.slice(k.length + 2).includes(` ${k} `));
  });
}

// Posibles lugares repetidos dentro de una ciudad (filas de src/data/gen: [id, cat, nombre, wiki, lat, lng, …]). Un lugar de OpenStreetMap («osm…») que repite a otro suele estar a pocos metros
// (el castillo de Wikidata y el «mirador» de OpenStreetMap que es la misma ruina; el palacio y el museo que tiene adentro) o tener el mismo nombre en otro idioma a menos de 60 m (dos palabras de 4 o más
// letras en común: «samostan» y «marije»); y la misma página de Wikipedia en dos filas es el mismo lugar, esté donde esté. Dos de Wikidata cercanos NO se avisan (cada número es un lugar: la plaza y su
// monumento); salvo dos de la misma categoría, los dos con entrada de pago, a 30 m o menos (la Casa Sfatului y el museo que está adentro, Brașov; el hammam y la galería nacional, Skopie): dos entradas para
// el mismo edificio. Devuelve [[fila, fila, metros, motivo]…] para MIRAR a mano, no decide: los pares mirados y conservados van a REPETIDOS_REVISADOS (revisados.mjs).
export function posiblesRepetidos(filas, { cerca = 20, parecidos = 60, pago = 30 } = {}) {
  const palabras = n => new Set(normalizar(n).split(' ').filter(p => p.length >= 4));
  const nativo = f => /^osm/.test(String(f[0])), out = [];
  for (let i = 0; i < filas.length; i++) for (let j = i + 1; j < filas.length; j++) {
    const a = filas[i], b = filas[j], d = Math.round(metros({ lat: a[4], lng: a[5] }, { lat: b[4], lng: b[5] }));
    let motivo = null;
    if (a[3] && a[3] === b[3]) motivo = `la misma página de Wikipedia (${a[3]}), a ${d} m`;
    else if (nativo(a) || nativo(b)) {
      if (d <= cerca) motivo = `a ${d} m uno del otro (uno es de OpenStreetMap)`;
      else if (d <= parecidos) { const pa = palabras(a[2]), comunes = [...palabras(b[2])].filter(p => pa.has(p)); if (comunes.length >= 2) motivo = `a ${d} m y con «${comunes.join('» y «')}» en el nombre`; }
    }
    if (!motivo && a[1] === b[1] && a[10] > 0 && b[10] > 0 && d <= pago) motivo = `a ${d} m, los dos de pago y de la misma categoría (¿el mismo edificio con dos entradas?)`;
    if (motivo) out.push([a, b, d, motivo]);
  }
  return out;
}
