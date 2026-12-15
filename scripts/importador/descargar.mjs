// Descarga los datos abiertos de cada ciudad (Wikidata y OpenStreetMap) y los guarda en raw/.
// Es la ÚNICA parte del importador que usa internet; el resto trabaja sin red sobre estos archivos (y por eso se puede probar).
// Uso:  node scripts/importador/descargar.mjs wikidata|clases|osm|osmn|vivo [id de ciudad …]
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { CIUDADES } from './ciudades.mjs';
import { TOPS } from './clases.mjs';
import { candidatos } from './armar.mjs';
import { consultaNativos } from './nativos.mjs';
import { consultaVivo, unirVivo } from './verificar.mjs';
import { leerPuntos, elegirCoordenada } from './coordenadas.mjs';

// Etapa «clases» ACUMULATIVA: solo se consultan las clases que todavía no se conocen y lo ya conocido no se toca
// (así, sumar ciudades nuevas no cambia cómo se clasifican los lugares de las ciudades que ya están publicadas).
export const clasesFaltantes = (lista, previo) => lista.filter(k => !Object.prototype.hasOwnProperty.call((previo && previo.clases) || {}, k));
export function unirClases(previo, nuevas, cuentaNueva) {
  const p = previo || { clases: {}, cuenta: {} }, cuenta = { ...(p.cuenta || {}) };
  for (const [k, n] of Object.entries(cuentaNueva || {})) cuenta[k] = (cuenta[k] || 0) + n;
  return { tops: TOPS, clases: { ...nuevas, ...(p.clases || {}) }, cuenta };   // lo ya conocido manda
}

export const UA = 'Belanco-importador/1.0 (https://belanco.app; belanco.app@gmail.com)';

// Caja (sur, oeste, norte, este) que rodea el círculo de la ciudad, con un 8 % de margen.
export function cajaDe(c) {
  const dLat = (c.km / 111.32) * 1.08;
  const dLng = (c.km / (111.32 * Math.cos((c.lat * Math.PI) / 180))) * 1.08;
  const r = n => +n.toFixed(4);
  return { s: r(c.lat - dLat), w: r(c.lng - dLng), n: r(c.lat + dLat), e: r(c.lng + dLng) };
}

// Wikidata: todo lo que está a menos de `km` del centro y tiene artículo en al menos `dl` idiomas de Wikipedia.
// Los nombres salen en español; si no hay, en el idioma local de la ciudad y, si tampoco, en inglés.
// Un lugar puede tener varias coordenadas: se traen todas las que caen dentro del círculo, separadas por «|» (desde la etapa 2; antes se tomaba una al azar con SAMPLE).
export const sparqlLugares = c => `
SELECT ?item ?label ?desEs ?desEn ?coord ?sl ?enTitle ?esTitle ?img ?classes WHERE {
  {
    SELECT ?item (GROUP_CONCAT(DISTINCT STR(?coord0); separator="|") AS ?coord) ?sl (SAMPLE(?img0) AS ?img) (GROUP_CONCAT(DISTINCT ?kk; separator="|") AS ?classes) WHERE {
      SERVICE wikibase:around { ?item wdt:P625 ?coord0 . bd:serviceParam wikibase:center "Point(${c.lng} ${c.lat})"^^geo:wktLiteral . bd:serviceParam wikibase:radius "${c.km}" . }
      ?item wikibase:sitelinks ?sl . FILTER(?sl >= ${c.dl || c.minSl})
      OPTIONAL { ?item wdt:P18 ?img0 }
      OPTIONAL { ?item wdt:P31 ?k0 . BIND(STRAFTER(STR(?k0), "entity/") AS ?kk) }
    }
    GROUP BY ?item ?sl
    ORDER BY DESC(?sl) LIMIT 2500
  }
  OPTIONAL { ?item schema:description ?desEs FILTER(LANG(?desEs) = "es") }
  OPTIONAL { ?item schema:description ?desEn FILTER(LANG(?desEn) = "en") }
  OPTIONAL { ?a schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?enTitle }
  OPTIONAL { ?b schema:about ?item ; schema:isPartOf <https://es.wikipedia.org/> ; schema:name ?esTitle }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "es,${c.lang || 'en'},en,mul". ?item rdfs:label ?label . }
}`;

// Wikidata: nombre (es / en) de cada clase concreta, p. ej. «basílica menor».
export const sparqlNombresClases = clases => `
SELECT ?k ?kEs ?kEn WHERE {
  VALUES ?k { ${clases.map(q => 'wd:' + q).join(' ')} }
  OPTIONAL { ?k rdfs:label ?kEs FILTER(LANG(?kEs) = "es") }
  OPTIONAL { ?k rdfs:label ?kEn FILTER(LANG(?kEn) = "en") }
}`;

// Wikidata: de cuáles clases madre (TOPS) desciende cada clase concreta (se sube una sola vez por clase y después se filtra).
export const sparqlAncestros = (clases, tops) => `
SELECT ?k ?anc WHERE {
  VALUES ?k { ${clases.map(q => 'wd:' + q).join(' ')} }
  ?k wdt:P279* ?anc .
  FILTER(?anc IN (${tops.map(q => 'wd:' + q).join(', ')}))
}`;

// Nombre en inglés de cada clase madre (para comprobar que los números están bien).
export const sparqlNombres = qs => `
SELECT ?q ?l WHERE { VALUES ?q { ${qs.map(q => 'wd:' + q).join(' ')} } ?q rdfs:label ?l FILTER(LANG(?l) = "en") }`;

// OpenStreetMap: de esos lugares, lo que tienen cargado (horario, entrada, web). Se buscan por su número de Wikidata dentro de la caja de la ciudad.
export const overpassPorWikidata = (qids, caja) =>
  `[out:json][timeout:120];nwr["wikidata"~"^(${qids.join('|')})$"](${caja.s},${caja.w},${caja.n},${caja.e});out tags center;`;

const qDe = uri => String(uri || '').split('/').pop();
const val = b => (b ? b.value : undefined);

// Resultado de Wikidata → una fila simple por lugar. Si el lugar trae varias coordenadas, queda la más precisa que se pueda saber sin más datos (la de más decimales)
// y la fila lleva `nc` (cuántas había): wikidata() las confirma después con la precisión que declara Wikidata (aplicarCoordenadasVivas).
// `ciudad` { lat, lng, km } es opcional: con el círculo de la ciudad, una coordenada de otro lado no gana a la que cae dentro.
export function filasLugares(json, ciudad) {
  const out = new Map();
  for (const b of (json.results && json.results.bindings) || []) {
    const q = qDe(val(b.item));
    if (!q || out.has(q)) continue;
    const pts = [...new Map(leerPuntos(val(b.coord)).map(p => [p.lat + ',' + p.lng, p])).values()];
    const e = elegirCoordenada(pts, ciudad);
    if (!e) continue;
    out.set(q, {
      q, nombre: val(b.label) || q, desEs: val(b.desEs), desEn: val(b.desEn),
      lat: +e.lat.toFixed(5), lng: +e.lng.toFixed(5), ...(pts.length > 1 ? { nc: pts.length } : {}), sl: +val(b.sl),
      en: val(b.enTitle), es: val(b.esTitle), img: val(b.img) ? decodeURIComponent(val(b.img).split('/').pop()) : undefined,
      clases: (val(b.classes) || '').split('|').filter(Boolean),
    });
  }
  return [...out.values()];
}

// Los lugares con varias coordenadas pasan a la que Wikidata declara más precisa (`vivas` es lo que devuelve unirVivo con la consulta de consultaVivo).
// Lo que Wikidata no contestó (o ya no tiene coordenadas) queda como estaba. Cambia las filas en su lugar y devuelve cuántas corrigió o confirmó.
export function aplicarCoordenadasVivas(filas, vivas) {
  let n = 0;
  for (const f of filas) {
    const v = f.nc > 1 && vivas && vivas[f.q];
    if (!v || v.lat === null || v.lng === null || v.lat === undefined || v.lng === undefined) continue;
    f.lat = +v.lat.toFixed(5); f.lng = +v.lng.toFixed(5); n++;
  }
  return n;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function pedir(url, opts = {}, intentos = 4) {
  for (let i = 1; i <= intentos; i++) {
    const t0 = Date.now();
    try {
      const r = await fetch(url, { ...opts, headers: { 'User-Agent': UA, ...(opts.headers || {}) }, signal: AbortSignal.timeout(+process.env.TIEMPO_PEDIDO || 130000) });
      const txt = await r.text();
      if (r.ok) return { ok: true, ms: Date.now() - t0, txt };
      console.log(`  intento ${i}: estado ${r.status} (${Date.now() - t0} ms) ${txt.slice(0, 100).replace(/\s+/g, ' ')}`);
      await sleep(r.status === 429 ? (+r.headers.get('retry-after') || 30) * 1000 : 5000 * i);
    } catch (e) { console.log(`  intento ${i}: ${(e && e.message) || e}`); await sleep(5000 * i); }
  }
  return { ok: false, ms: 0, txt: '' };
}
const sparql = async (q, intentos = 3) => {
  for (let i = 1; i <= intentos; i++) {
    const r = await pedir('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), { headers: { Accept: 'application/sparql-results+json' } }, 1);
    if (r.ok) { try { return { ...r, json: JSON.parse(r.txt) }; } catch (e) { console.log(`  intento ${i}: respuesta cortada (${r.txt.length} caracteres)`); } }
    await sleep(6000 * i);
  }
  return { ok: false };
};
// De OpenStreetMap solo se guarda lo que el importador usa.
const ETIQUETAS = ['name', 'opening_hours', 'fee', 'charge', 'website', 'contact:website', 'wheelchair', 'tourism', 'historic', 'amenity', 'leisure', 'building', 'shop', 'wikipedia'];
const ESPEJOS = [
  'https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter',
];
// OpenStreetMap suele estar saturado: en cada vuelta se prueba cada espejo una vez; si todos fallan se espera y se vuelve a empezar (hasta 3 vueltas),
// con un tope de tiempo por ciudad y otro total. Una respuesta con «remark» de error de ejecución (se quedó sin tiempo o sin memoria) viene cortada: no se usa.
async function overpass(q, hasta) {
  for (let vuelta = 1; vuelta <= 3; vuelta++) {
    for (const base of ESPEJOS) {
      if (Date.now() > hasta) return { ok: false };
      const r = await pedir(base, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }, 1);
      if (r.ok) {
        try {
          const json = JSON.parse(r.txt);
          if (json.remark && /runtime error|out of memory|timed out/i.test(json.remark)) console.log('  respuesta cortada de', base, '·', String(json.remark).slice(0, 80));
          else return { ...r, json, base };
        } catch (e) { console.log('  respuesta no es JSON de', base); }
      }
      await sleep(3000);
    }
    const espera = 45000 * vuelta;
    if (vuelta === 3 || Date.now() + espera > hasta) break;
    console.log('  todos los espejos ocupados: se espera', espera / 1000, 's (vuelta', vuelta, 'de 3)');
    await sleep(espera);
  }
  return { ok: false };
}

async function main() {
  const [etapa, ...quiero] = process.argv.slice(2);   // etapa: wikidata | clases | osm
  const ciudades = quiero.length ? quiero.map(id => CIUDADES.find(c => c.id === id)).filter(Boolean) : CIUDADES;   // en el orden pedido
  mkdirSync('raw', { recursive: true });
  if (etapa === 'wikidata') await wikidata(ciudades);
  else if (etapa === 'clases') await clases(ciudades);
  else if (etapa === 'osm') await osm(ciudades);
  else if (etapa === 'osmn') await osmn(ciudades);
  else if (etapa === 'vivo') await vivo(ciudades);
  else { console.log('Uso: node descargar.mjs wikidata|clases|osm|osmn|vivo [ciudad …]'); process.exit(2); }
}

async function wikidata(ciudades) {
  console.log('=== Wikidata: lugares de', ciudades.length, 'ciudades');
  for (const c of ciudades) {
    const r = await sparql(sparqlLugares(c));
    if (!r.ok) { console.log(c.id.padEnd(10), 'FALLÓ'); continue; }
    const filas = filasLugares(r.json, c);
    // los lugares con más de una coordenada se confirman con la precisión que declara Wikidata (la misma consulta y la misma regla que la verificación en vivo)
    const varias = filas.filter(f => f.nc > 1), vivas = {};
    for (let i = 0; i < varias.length; i += 80) {
      const rr = await sparql(consultaVivo(varias.slice(i, i + 80).map(f => f.q), c.lang));
      if (rr.ok) Object.assign(vivas, unirVivo(rr.json.results.bindings, c)); else console.log(c.id.padEnd(10), 'no se pudo confirmar la precisión del tramo', i);
      await sleep(1500);
    }
    const confirmadas = aplicarCoordenadasVivas(filas, vivas);
    writeFileSync(`raw/${c.id}.wd.json`, JSON.stringify(filas));
    console.log(c.id.padEnd(10), String(filas.length).padStart(5), 'lugares', String(r.ms).padStart(6), 'ms', filas.length >= 2500 ? '(TOPE)' : '', '· con varias coordenadas:', varias.length, '(confirmadas con su precisión:', confirmadas + ')');
    await sleep(4000);
  }
}

async function clases(ciudades) {
  const cuenta = new Map();
  for (const c of ciudades) {
    if (!existsSync(`raw/${c.id}.wd.json`)) continue;
    for (const f of JSON.parse(readFileSync(`raw/${c.id}.wd.json`, 'utf8'))) for (const k of f.clases) cuenta.set(k, (cuenta.get(k) || 0) + 1);
  }
  const previo = existsSync('raw/clases.json') ? JSON.parse(readFileSync('raw/clases.json', 'utf8')) : null;
  const todas = [...cuenta.keys()], lista = clasesFaltantes(todas, previo);
  console.log('=== Wikidata: ' + todas.length + ' clases distintas, ' + lista.length + ' todavía sin consultar · nombres y clases madre');
  const mapa = {}, fallidas = new Set();
  for (let i = 0; i < lista.length; i += 300) {
    const r = await sparql(sparqlNombresClases(lista.slice(i, i + 300)));
    if (!r.ok) { console.log('nombres: FALLÓ el tramo', i); lista.slice(i, i + 300).forEach(k => fallidas.add(k)); continue; }
    for (const b of r.json.results.bindings) { const k = qDe(val(b.k)); const o = (mapa[k] = mapa[k] || { es: undefined, en: undefined, tops: [] }); o.es = o.es || val(b.kEs); o.en = o.en || val(b.kEn); }
    await sleep(3000);
  }
  let fallos = 0;
  for (let i = 0; i < lista.length; i += 100) {
    const r = await sparql(sparqlAncestros(lista.slice(i, i + 100), TOPS));
    if (!r.ok) { fallos++; console.log('madres: FALLÓ el tramo', i); lista.slice(i, i + 100).forEach(k => fallidas.add(k)); continue; }
    for (const b of r.json.results.bindings) {
      const k = qDe(val(b.k)), t = qDe(val(b.anc));
      const o = (mapa[k] = mapa[k] || { es: undefined, en: undefined, tops: [] });
      if (!o.tops.includes(t)) o.tops.push(t);
    }
    await sleep(2000);
  }
  // una clase cuya consulta falló (nombres o madres) no se guarda: así la próxima vez vuelve a pedirse y no queda «sin madre» por un corte de red
  for (const k of fallidas) delete mapa[k];
  const unido = unirClases(previo, mapa, Object.fromEntries([...cuenta].filter(([k]) => k in mapa)));
  writeFileSync('raw/clases.json', JSON.stringify(unido));
  if (lista.length || !existsSync('raw/tops.json')) {
    const nom = await sparql(sparqlNombres(TOPS));
    const nombres = {};
    if (nom.ok) for (const b of nom.json.results.bindings) nombres[qDe(val(b.q))] = val(b.l);
    if (Object.keys(nombres).length || !existsSync('raw/tops.json')) writeFileSync('raw/tops.json', JSON.stringify(nombres));
  }
  console.log('clases nuevas:', Object.keys(mapa).length, 'con alguna madre:', Object.values(mapa).filter(o => o.tops.length).length, '· total guardado:', Object.keys(unido.clases).length, '· tramos fallidos:', fallos);
}

async function osm(ciudades) {
  console.log('=== OpenStreetMap: horarios y entradas de los lugares más conocidos');
  const total = Date.now() + 14 * 60 * 1000;   // en total no más de 14 minutos
  for (const c of ciudades) {
    if (Date.now() > total) { console.log(c.id.padEnd(10), 'sin tiempo: se salta'); continue; }
    if (!existsSync(`raw/${c.id}.wd.json`)) { console.log(c.id.padEnd(10), 'falta el archivo de Wikidata'); continue; }
    const todas = JSON.parse(readFileSync(`raw/${c.id}.wd.json`, 'utf8'));
    const filas = existsSync('raw/clases.json') ? candidatos(todas, JSON.parse(readFileSync('raw/clases.json', 'utf8')).clases, 320, c.incluir) : todas.sort((a, b) => b.sl - a.sl).slice(0, 320);
    const t0 = Date.now();
    const r = await overpass(overpassPorWikidata(filas.map(f => f.q), cajaDe(c)), Math.min(total, Date.now() + 240 * 1000));
    if (!r.ok) { console.log(c.id.padEnd(10), 'OpenStreetMap no respondió'); continue; }
    const els = r.json.elements || [];
    const por = {};
    for (const e of els) {
      const q = e.tags && e.tags.wikidata; if (!q) continue;
      const t = {}; for (const k of ETIQUETAS) if (e.tags[k] !== undefined) t[k] = e.tags[k];
      (por[q] = por[q] || []).push({ t, lat: e.lat || (e.center && e.center.lat), lng: e.lon || (e.center && e.center.lon) });
    }
    writeFileSync(`raw/${c.id}.osm.json`, JSON.stringify(por));
    const n = k => Object.values(por).filter(a => a.some(x => x.t[k])).length;
    console.log(c.id.padEnd(10), 'con datos:', String(Object.keys(por).length).padStart(4), '· horario', String(n('opening_hours')).padStart(3), '· entrada', String(n('fee') + n('charge')).padStart(3), '· web', String(n('website') + n('contact:website')).padStart(3), '·', Math.round((Date.now() - t0) / 1000) + ' s', r.base.replace('https://', '').split('/')[0]);
    await sleep(5000);
  }
}
// Lugares con nombre de OpenStreetMap (etapa 1 del catálogo): para las ciudades chicas donde Wikidata no alcanza. No depende de lo que se haya elegido de Wikidata.
const ETIQUETAS_NATIVOS = [...ETIQUETAS, 'name:es', 'name:en', 'wikidata', 'heritage', 'natural', 'man_made', 'water', 'religion', 'memorial'];   // memorial (etapa 3): para dejar afuera las placas Stolpersteine
async function osmn(ciudades) {
  console.log('=== OpenStreetMap: lugares con nombre de', ciudades.length, 'ciudades chicas');
  const total = Date.now() + 14 * 60 * 1000;   // en total no más de 14 minutos
  for (const c of ciudades) {
    if (Date.now() > total) { console.log(c.id.padEnd(10), 'sin tiempo: se salta'); continue; }
    const r = await overpass(consultaNativos(c), Math.min(total, Date.now() + 270 * 1000));
    if (!r.ok) { console.log(c.id.padEnd(10), 'OpenStreetMap no respondió'); continue; }
    const items = [];
    for (const e of r.json.elements || []) {
      const lat = e.lat !== undefined ? e.lat : e.center && e.center.lat, lng = e.lon !== undefined ? e.lon : e.center && e.center.lon;
      if (lat === undefined || lng === undefined || !e.tags) continue;
      const t = {}; for (const k of ETIQUETAS_NATIVOS) if (e.tags[k] !== undefined) t[k] = e.tags[k];
      items.push({ k: e.type[0] + e.id, t, lat, lng });
    }
    writeFileSync(`raw/${c.id}.osmn.json`, JSON.stringify(items));
    console.log(c.id.padEnd(10), String(items.length).padStart(5), 'elementos con nombre',);
    await sleep(5000);
  }
}

if (process.argv[1] && process.argv[1].endsWith('descargar.mjs')) main().catch(e => { console.error(e); process.exit(1); });

// Verificación en vivo (etapas del catálogo): vuelve a pedirle a Wikidata las coordenadas, los nombres y el fin de existencia de TODO lo que quedó en
// src/data/gen/<ciudad>.js y lo guarda en raw/<ciudad>.vf.json. Corre después de generar los archivos; scripts/dev/auditar-etapa.mjs lo compara.
async function vivo(ciudades) {
  console.log('=== Wikidata en vivo: verificación de', ciudades.length, 'ciudades');
  const fecha = new Date().toISOString().slice(0, 10);
  for (const c of ciudades) {
    const ruta = resolve('src/data/gen', c.id + '.js');
    if (!existsSync(ruta)) { console.log(c.id.padEnd(10), 'sin archivo de lugares'); continue; }
    const { GEN } = await import(pathToFileURL(ruta).href);
    const qs = GEN.map(f => f[0]).filter(q => /^Q\d+$/.test(q)), q = {};
    let fallo = false;
    for (let i = 0; i < qs.length && !fallo; i += 80) {
      const r = await sparql(consultaVivo(qs.slice(i, i + 80), c.lang));
      if (!r.ok) fallo = true; else Object.assign(q, unirVivo(r.json.results.bindings, c));
      await sleep(1500);
    }
    if (fallo) { console.log(c.id.padEnd(10), 'FALLÓ'); continue; }
    writeFileSync(`raw/${c.id}.vf.json`, JSON.stringify({ fecha, q }));
    console.log(c.id.padEnd(10), String(Object.keys(q).length).padStart(4), 'de', String(qs.length).padStart(4), 'números respondidos');
    await sleep(2000);
  }
}
