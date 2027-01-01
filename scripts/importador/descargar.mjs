// Descarga los datos abiertos de cada ciudad (Wikidata y OpenStreetMap) y los guarda en raw/.
// Es la ÚNICA parte del importador que usa internet; el resto trabaja sin red sobre estos archivos (y por eso se puede probar).
// Uso:  node scripts/importador/descargar.mjs wikidata|clases|osm|osmn|vivo|paseosf|paseost|transporte|relaciones [id de ciudad …]
//   paseosf y paseost (v58.21) son las descargas de los paseos a pie: fuentes y trazados. Ver «Paseos a pie» en el README.
//   transporte (v58.54): estaciones, paradas y recorridos de transporte público, a raw/transporte/. Ver scripts/transporte/LEEME.md.
//   relaciones (v58.69): qué dice Wikidata de cada lugar publicado para encontrar los repetidos, a raw/rel/. Ver scripts/repetidos/LEEME.md.
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { CIUDADES } from './ciudades.mjs';
import { TOPS } from './clases.mjs';
import { candidatos } from './armar.mjs';
import { consultaNativos } from './nativos.mjs';
import { consultaVivo, unirVivo } from './verificar.mjs';
import { leerPuntos, elegirCoordenada } from './coordenadas.mjs';
import { resolver, cargarDatos, lugaresDe } from '../paseos/anclas.mjs';
import { consultasTransporte, reducirTransporte, ciudadesDeTransporte } from '../transporte/crudo.mjs';
import { consultaRelaciones, consultaNombres, unirRelaciones, unirNombres, pedidoTitulos, unirTitulos, numerosPublicados } from './relaciones.mjs';

// Etapa «clases» ACUMULATIVA: solo se consultan las clases que todavía no se conocen y lo ya conocido no se toca
// (así, sumar ciudades nuevas no cambia cómo se clasifican los lugares de las ciudades que ya están publicadas).
export const clasesFaltantes = (lista, previo) => lista.filter(k => !Object.prototype.hasOwnProperty.call((previo && previo.clases) || {}, k));
export function unirClases(previo, nuevas, cuentaNueva) {
  const p = previo || { clases: {}, cuenta: {} }, cuenta = { ...(p.cuenta || {}) };
  for (const [k, n] of Object.entries(cuentaNueva || {})) cuenta[k] = (cuenta[k] || 0) + n;
  return { tops: TOPS, clases: { ...nuevas, ...(p.clases || {}) }, cuenta };   // lo ya conocido manda
}

export const UA = 'Belanco-importador/1.0 (https://belanco.app; belanco.app@gmail.com)';
// Con qué nombre se presenta cada pedido. En GitHub siempre es el del importador; IMPORTADOR_UA sirve para una prueba local (por ejemplo, probar
// el trazado de un paseo antes de fijarlo) y solo acepta un nombre simple, de una línea.
export const agente = env => (typeof env.IMPORTADOR_UA === 'string' && /^[\w .\/()-]{3,80}$/.test(env.IMPORTADOR_UA) ? env.IMPORTADOR_UA : UA);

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
// Cuánto se espera una respuesta: lo que diga TIEMPO_PEDIDO (130 s si no dice nada) o, si el pedido necesita más, ese mínimo.
export const tiempoPedido = (env, minimo = 0) => Math.max(+env.TIEMPO_PEDIDO || 130000, +minimo || 0);
// La consulta de paseos de una ciudad grande puede correr hasta su «timeout» (170 s) en el servidor: se la espera eso y un poco más.
export const ESPERA_PASEOS_MS = 185000;
async function pedir(url, opts = {}, intentos = 4, minimo = 0) {
  for (let i = 1; i <= intentos; i++) {
    const t0 = Date.now();
    try {
      const r = await fetch(url, { ...opts, headers: { 'User-Agent': agente(process.env), ...(opts.headers || {}) }, signal: AbortSignal.timeout(tiempoPedido(process.env, minimo)) });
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
async function overpass(q, hasta, minimo = 0) {
  for (let vuelta = 1; vuelta <= 3; vuelta++) {
    for (const base of ESPEJOS) {
      if (Date.now() > hasta) return { ok: false };
      const r = await pedir(base, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }, 1, minimo);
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
  if (etapa === 'paseosf' || etapa === 'paseost') {   // sin nombrar ciudades: solo las que tienen definiciones de paseos (nunca las 250)
    const lista = quiero.length ? ciudades : CIUDADES.filter(c => existsSync(`scripts/paseos/definiciones/${c.id}.mjs`));
    await (etapa === 'paseosf' ? paseosf : paseost)(lista);
    return;
  }
  if (etapa === 'transporte') {   // sin nombrar ciudades: solo las que todavía no tienen archivo
    await transporte(ciudadesDeTransporte(quiero, CIUDADES, id => existsSync(`raw/transporte/${id}.json`)));
    return;
  }
  if (etapa === 'wikidata') await wikidata(ciudades);
  else if (etapa === 'clases') await clases(ciudades);
  else if (etapa === 'osm') await osm(ciudades);
  else if (etapa === 'osmn') await osmn(ciudades);
  else if (etapa === 'vivo') await vivo(ciudades);
  else if (etapa === 'relaciones') await relaciones(ciudades);
  else { console.log('Uso: node descargar.mjs wikidata|clases|osm|osmn|vivo|paseosf|paseost|transporte|relaciones [ciudad …]'); process.exit(2); }
}

// v58.54 · Transporte público (Caminatas 4): dos pedidos a OpenStreetMap por ciudad (paradas y recorridos) → raw/transporte/<ciudad>.json.
// El archivo se escribe solo si los dos respondieron; si no, queda el anterior. Cada ciudad tiene hasta 11 minutos y la etapa entera, 45.
async function transporte(ciudades) {
  console.log('=== Transporte público · estaciones, paradas y recorridos de', ciudades.length, 'ciudades (OpenStreetMap)');
  mkdirSync('raw/transporte', { recursive: true });
  const total = Date.now() + 45 * 60 * 1000;
  for (const c of ciudades) {
    if (Date.now() > total) { console.log(c.id.padEnd(10), 'sin tiempo: se salta'); continue; }
    const caja = cajaDe(c), q = consultasTransporte(caja), t0 = Date.now(), hasta = Math.min(total, Date.now() + 660 * 1000);
    const a = await overpass(q.paradas, hasta, ESPERA_PASEOS_MS);
    const b = a.ok ? await overpass(q.rutas, hasta, ESPERA_PASEOS_MS) : { ok: false };
    if (!a.ok || !b.ok) { console.log(c.id.padEnd(10), 'OpenStreetMap no respondió: se conserva lo anterior'); await sleep(5000); continue; }
    const r = { ciudad: c.id, bajado: new Date().toISOString().slice(0, 10), ...reducirTransporte(a.json, b.json, caja) };
    writeFileSync(`raw/transporte/${c.id}.json`, JSON.stringify(r));
    const n = ruta => r.rutas.filter(x => x.t.route === ruta).length;
    console.log(c.id.padEnd(10), 'estaciones', String(r.est.length).padStart(4), '· paradas de ómnibus', String(r.bus.length).padStart(5), '· recorridos', String(r.rutas.length).padStart(4),
      `(metro ${n('subway') + n('light_rail') + n('monorail')}, tranvía ${n('tram')}, tren ${n('train')}, barco ${n('ferry')}, funicular ${n('funicular')}, teleférico ${n('aerialway')})`,
      '· sin paradas en la ciudad', r.rutas.filter(x => x.p.length < 2).length, '·', Math.round((Date.now() - t0) / 1000) + ' s', b.base.replace(/^https:\/\/([^/]+).*/, '$1'));
    await sleep(5000);
  }
}

// v58.69 · Lo que Wikidata dice de cada lugar PUBLICADO (src/data/gen y lo escrito a mano), para encontrar los repetidos → raw/rel/<ciudad>.json:
// { ciudad, bajado, mano: { id: Q|null }, q: { Q: { rel, id } }, n: { Q: [nombres] } }. El archivo se escribe solo si todo respondió; si no, queda el anterior.
async function relaciones(ciudades) {
  const { MANUALES } = await import('../../src/data/manuales.js');
  console.log('=== Wikidata: relaciones y otros nombres de los lugares publicados de', ciudades.length, 'ciudades');
  mkdirSync('raw/rel', { recursive: true });
  const total = Date.now() + 45 * 60 * 1000;
  for (const c of ciudades) {
    if (Date.now() > total) { console.log(c.id.padEnd(10), 'sin tiempo: se salta'); continue; }
    if (!existsSync(`src/data/gen/${c.id}.js`)) { console.log(c.id.padEnd(10), 'sin lugares publicados'); continue; }
    const { GEN } = await import(pathToFileURL(resolve(`src/data/gen/${c.id}.js`)).href);
    const mano = ((MANUALES[c.id] || {}).mano || []).filter(m => m.wiki), osmn = existsSync(`raw/${c.id}.osmn.json`) ? JSON.parse(readFileSync(`raw/${c.id}.osmn.json`, 'utf8')) : [];
    let bien = true;
    const deTitulo = {};
    for (let i = 0; i < mano.length; i += 50) {
      const lote = mano.slice(i, i + 50).map(m => m.wiki), r = await pedir(pedidoTitulos(lote));
      try { Object.assign(deTitulo, unirTitulos(JSON.parse(r.txt), lote)); } catch (e) { bien = false; }
      await sleep(1500);
    }
    const qs = numerosPublicados(GEN, osmn, Object.values(deTitulo)), q = {}, n = {};
    for (let i = 0; i < qs.length && bien; i += 150) {
      const lote = qs.slice(i, i + 150), a = await sparql(consultaRelaciones(lote)), b = a.ok ? await sparql(consultaNombres(lote, c.lang)) : { ok: false };
      if (!a.ok || !b.ok) { bien = false; break; }
      Object.assign(q, unirRelaciones(a.json.results.bindings)); Object.assign(n, unirNombres(b.json.results.bindings));
      await sleep(700);
    }
    if (!bien) { console.log(c.id.padEnd(10), 'no respondió: se conserva lo anterior'); continue; }
    writeFileSync(`raw/rel/${c.id}.json`, JSON.stringify({ ciudad: c.id, bajado: new Date().toISOString().slice(0, 10), mano: Object.fromEntries(mano.map(m => [m.id, deTitulo[m.wiki] ?? null])), q, n }));
    console.log(c.id.padEnd(10), 'lugares', String(qs.length).padStart(4), '· con relaciones', String(Object.values(q).filter(x => x.rel.length).length).padStart(4), '· a mano sin número', mano.filter(m => !deTitulo[m.wiki]).map(m => m.id).join(' ') || '0');
  }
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

// ---------- v58.21 · Paseos a pie: fuentes (paseosf) y trazados (paseost) ----------
// Los paseos nuevos se arman con datos abiertos (ver scripts/paseos/): estas dos etapas bajan lo que hace falta y lo dejan en raw/paseos/.
//   paseosf: de OpenStreetMap, las calles y los lugares para caminar de la ciudad; de Wikivoyage, el artículo en español y en inglés (referencia).
//   paseost: el recorrido de cada paseo definido, pedido una sola vez al servicio público de rutas a pie de OpenStreetMap (el mismo que usa la app).
// Las funciones de arriba de cada etapa son puras (se prueban sin red en tests/unit/paseos-gen.test.mjs).
const ETIQUETAS_PASEOS = ['name', 'name:es', 'name:en', 'alt_name', 'highway', 'footway', 'bridge', 'tunnel', 'man_made', 'tourism', 'place', 'leisure', 'natural', 'historic', 'waterway',
  'area', 'foot', 'access', 'surface', 'step_count', 'incline', 'covered', 'wikidata', 'wikipedia', 'route', 'network', 'ref', 'amenity', 'artwork_type', 'memorial', 'from', 'to'];
const NO_A_PIE = '["highway"!~"^(motorway|motorway_link|trunk|trunk_link|construction|proposed|raceway|bus_guideway)$"]';

// La consulta de una ciudad. caja: { s, w, n, e }. lugares: [{ lat, lng }] (los de Belanco: se bajan las calles con nombre que los rodean).
// calles: nombres exactos de calles que se quieren además; extras: elementos por número («w123», «n45», «r6»). Estos dos salen de la definición de la ciudad.
export function overpassPaseos(caja, { lugares = [], calles = [], extras = [] } = {}) {
  const b = `(${caja.s},${caja.w},${caja.n},${caja.e})`, ids = { n: [], w: [], r: [] };
  for (const c of calles) if (typeof c !== 'string' || !c.trim() || /["\\\n\r]/.test(c)) throw new Error(`paseosf: nombre de calle no válido: ${JSON.stringify(c)}`);
  for (const x of extras) { const m = /^([nwr])(\d+)$/.exec(String(x)); if (!m) throw new Error(`paseosf: elemento no válido: ${JSON.stringify(x)}`); ids[m[1]].push(m[2]); }
  // en una cadena de Overpass la barra invertida se escribe doble: primero se escapan los signos de la expresión y después las barras
  const expr = calles.map(c => c.replace(/[.*+?^${}()|[\]]/g, '\\$&').replace(/\\/g, '\\\\')).join('|');
  const lineas = [
    `way["highway"~"^(pedestrian|footway|path|steps|living_street|track|cycleway)$"]["name"]${b};`,
    `way["highway"]["bridge"]["name"]${b};`,
    `way["man_made"="pier"]["name"]${b};`,
    ...(calles.length ? [`way["highway"]["name"~"^(${expr})$"]${b};`] : []),
    ...lugares.map(p => `way(around:300,${p.lat},${p.lng})["highway"]["name"]${NO_A_PIE};`),
    ...(ids.w.length ? [`way(id:${ids.w.join(',')});`] : []),
    ...(ids.n.length ? [`node(id:${ids.n.join(',')});`] : []),
    `way(r.rutas)${b};`,                                    // los tramos de los senderos señalizados: muchos no tienen nombre (un sendero de parque, la orilla de un río)
  ];
  const areas = [
    `nwr["tourism"="viewpoint"]${b};`,
    `nwr["place"="square"]["name"]${b};`,
    `nwr["leisure"~"^(park|garden)$"]["name"]${b};`,
    `nwr["tourism"~"^(artwork|attraction)$"]["name"]${b};`,     // esculturas, monumentos y fuentes con nombre: por dónde pasar dentro de un parque o de una plaza
    `nwr["historic"]["name"]["memorial"!~"^(stolperstein|plaque)$"]${b};`,
    `nwr["amenity"="fountain"]["name"]${b};`,
    ...(ids.r.length ? [`relation(id:${ids.r.join(',')});`] : []),
  ];
  // .rutas: las rutas a pie señalizadas con nombre; salen con la lista de sus tramos (out body) para saber qué vías son de cada una
  return `[out:json][timeout:170];\nrelation["route"~"^(foot|hiking)$"]["name"]${b}->.rutas;\n(\n  ${lineas.join('\n  ')}\n)->.lineas;\n(\n  ${areas.join('\n  ')}\n)->.areas;\n.lineas out tags geom;\n.areas out tags center;\n.rutas out body center;`;
}

// La respuesta de Overpass → filas { k: 'w123', t: etiquetas que sirven, lat, lng, g?: [[lat, lng], …] } en un orden fijo (nodos, vías y relaciones, por número).
// Una vía trae su recorrido (g) y su centro; un área, solo su centro. Lo que no tiene etiquetas o lugar no se guarda.
// Una ruta a pie señalizada trae además m: las claves de sus tramos que están entre las vías bajadas.
export function reducirOsmPaseos(json) {
  const r6 = v => +(+v).toFixed(6), por = new Map(), miembros = new Map();
  for (const e of (json && json.elements) || []) {
    if (!e || !e.tags || !/^(node|way|relation)$/.test(e.type)) continue;
    const t = {};
    for (const k of ETIQUETAS_PASEOS) if (e.tags[k] !== undefined) t[k] = e.tags[k];
    const g = e.type === 'way' && Array.isArray(e.geometry) ? e.geometry.filter(p => p && Number.isFinite(p.lat) && Number.isFinite(p.lon)).map(p => [r6(p.lat), r6(p.lon)]) : [];
    let lat, lng;
    if (Number.isFinite(e.lat) && Number.isFinite(e.lon)) { lat = e.lat; lng = e.lon; }
    else if (e.center) { lat = e.center.lat; lng = e.center.lon; }
    else if (e.bounds) { lat = (e.bounds.minlat + e.bounds.maxlat) / 2; lng = (e.bounds.minlon + e.bounds.maxlon) / 2; }
    else if (g.length) { lat = g.reduce((a, p) => a + p[0], 0) / g.length; lng = g.reduce((a, p) => a + p[1], 0) / g.length; }
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    const fila = { k: e.type[0] + e.id, t, lat: r6(lat), lng: r6(lng) };
    if (g.length >= 2) fila.g = g;
    const ya = por.get(fila.k);
    if (!ya || (fila.g && !ya.g)) por.set(fila.k, fila);      // un mismo elemento puede venir dos veces: gana el que trae su recorrido
    if (e.type === 'relation' && e.tags.route && Array.isArray(e.members)) miembros.set(fila.k, e.members.filter(m => m && m.type === 'way').map(m => 'w' + m.ref));
  }
  // una ruta señalizada guarda cuáles de las vías bajadas son sus tramos, en su orden (las que quedaron fuera de la ciudad no se bajaron)
  for (const [k, lista] of miembros) por.get(k).m = lista.filter(w => por.has(w) && por.get(w).g);
  const orden = { n: 0, w: 1, r: 2 };
  return [...por.values()].sort((a, b) => orden[a.k[0]] - orden[b.k[0]] || +a.k.slice(1) - +b.k.slice(1));
}

// Artículos de Wikivoyage de cada ciudad (referencia para escribir los paseos; no se copia ni se traduce). Una ciudad que no está acá usa su nombre.
// Los que no existen se saltean y quedan anotados en la salida de la etapa.
export const WV_TITULOS = {
  oslo: { es: ['Oslo'], en: ['Oslo', 'Oslo/Sentrum'] },
  hallstatt: { es: ['Hallstatt'], en: ['Hallstatt'] },
  // v58.24 · Austria: en Wikivoyage en inglés Salzburgo se llama «Salzburg»; las demás coinciden con su nombre (se listan igual para que se vea qué se pide)
  salzburgo: { es: ['Salzburgo'], en: ['Salzburg'] },
  innsbruck: { es: ['Innsbruck'], en: ['Innsbruck'] },
  graz: { es: ['Graz'], en: ['Graz'] },
  linz: { es: ['Linz'], en: ['Linz'] },
  melk: { es: ['Melk'], en: ['Melk'] },
  zellamsee: { es: ['Zell am See'], en: ['Zell am See'] },
  amsterdam: { es: ['Ámsterdam'], en: ['Amsterdam', 'Amsterdam/Binnenstad', 'Amsterdam/Canal District', 'Amsterdam/Jordaan'] },
  estambul: { es: ['Estambul'], en: ['Istanbul', 'Istanbul/Sultanahmet-Old City', 'Istanbul/Galata'] },
  florencia: { es: ['Florencia'], en: ['Florence'] },
  budapest: { es: ['Budapest'], en: ['Budapest', 'Budapest/Castle Hill', 'Budapest/Central Pest'] },
  atenas: { es: ['Atenas'], en: ['Athens'] },
  sevilla: { es: ['Sevilla'], en: ['Seville'] },
  oporto: { es: ['Oporto'], en: ['Porto'] },
  dubrovnik: { es: ['Dubrovnik'], en: ['Dubrovnik'] },
  // v58.22 · las dos primeras ciudades «de siempre» que se revisan con el método nuevo: la ciudad y los distritos por donde van sus paseos
  paris: { es: ['París'], en: ['Paris', 'Paris/1st arrondissement', 'Paris/2nd arrondissement', 'Paris/3rd arrondissement', 'Paris/4th arrondissement', 'Paris/5th arrondissement',
    'Paris/6th arrondissement', 'Paris/7th arrondissement', 'Paris/8th arrondissement', 'Paris/9th arrondissement', 'Paris/10th arrondissement', 'Paris/11th arrondissement',
    'Paris/12th arrondissement', 'Paris/16th arrondissement', 'Paris/18th arrondissement'] },
  roma: { es: ['Roma'], en: ['Rome', 'Rome/Old Rome', 'Rome/Modern Centre', 'Rome/Colosseo', 'Rome/Vatican', 'Rome/Trastevere', 'Rome/Aventino-Testaccio', 'Rome/North Centre', 'Rome/Esquilino-San Giovanni'] },
  // v58.25 · Italia: en Wikivoyage en inglés casi todas llevan su nombre en inglés (los que no existen se saltean y quedan anotados en la salida de la etapa)
  milan: { es: ['Milán'], en: ['Milan', 'Milan/Centro Storico', 'Milan/South', 'Milan/West', 'Milan/North'] },
  napoles: { es: ['Nápoles'], en: ['Naples'] },
  bolonia: { es: ['Bolonia'], en: ['Bologna'] },
  verona: { es: ['Verona'], en: ['Verona'] },
  palermo: { es: ['Palermo'], en: ['Palermo'] },
  siena: { es: ['Siena'], en: ['Siena'] },
  pisa: { es: ['Pisa'], en: ['Pisa'] },
  sorrento: { es: ['Sorrento'], en: ['Sorrento'] },
  turin: { es: ['Turín'], en: ['Turin'] },
  amalfi: { es: ['Amalfi'], en: ['Amalfi'] },
  taormina: { es: ['Taormina'], en: ['Taormina'] },
  catania: { es: ['Catania'], en: ['Catania'] },
  genova: { es: ['Génova'], en: ['Genoa'] },
  bari: { es: ['Bari'], en: ['Bari'] },
  positano: { es: ['Positano'], en: ['Positano'] },
  matera: { es: ['Matera'], en: ['Matera'] },
  lucca: { es: ['Lucca'], en: ['Lucca'] },
  padua: { es: ['Padua'], en: ['Padua'] },
  ravena: { es: ['Rávena'], en: ['Ravenna'] },
  perugia: { es: ['Perugia'], en: ['Perugia'] },
  asis: { es: ['Asís'], en: ['Assisi'] },
  sangimignano: { es: ['San Gimignano'], en: ['San Gimignano'] },
  alberobello: { es: ['Alberobello'], en: ['Alberobello'] },
  lecce: { es: ['Lecce'], en: ['Lecce'] },
  siracusa: { es: ['Siracusa'], en: ['Syracuse (Italy)', 'Siracusa'] },
  laspezia: { es: ['La Spezia'], en: ['La Spezia'] },
  monterosso: { es: ['Monterosso al Mare'], en: ['Monterosso al Mare', 'Cinque Terre'] },
  portofino: { es: ['Portofino'], en: ['Portofino'] },
  venecia: { es: ['Venecia'], en: ['Venice', 'Venice/San Marco', 'Venice/Cannaregio', 'Venice/Castello', 'Venice/Dorsoduro', 'Venice/San Polo', 'Venice/Santa Croce', 'Venice/Giudecca', 'Venice/Lido'] },
  // v58.26 · España (los títulos que no existen se saltean y quedan anotados en la salida de la etapa)
  granada: { es: ['Granada'], en: ['Granada'] },
  valencia: { es: ['Valencia'], en: ['Valencia'] },
  sansebastian: { es: ['San Sebastián'], en: ['San Sebastián'] },
  malaga: { es: ['Málaga'], en: ['Málaga'] },
  palma: { es: ['Palma de Mallorca'], en: ['Palma de Mallorca'] },
  toledo: { es: ['Toledo'], en: ['Toledo'] },
  cordoba: { es: ['Córdoba (España)'], en: ['Córdoba (city, Spain)'] },
  bilbao: { es: ['Bilbao'], en: ['Bilbao'] },
  segovia: { es: ['Segovia'], en: ['Segovia'] },
  salamanca: { es: ['Salamanca'], en: ['Salamanca'] },
  girona: { es: ['Gerona'], en: ['Girona'] },
  santiago: { es: ['Santiago de Compostela'], en: ['Santiago de Compostela'] },
  ronda: { es: ['Ronda'], en: ['Ronda'] },
  cadiz: { es: ['Cádiz'], en: ['Cádiz'] },
  alicante: { es: ['Alicante'], en: ['Alicante'] },
  marbella: { es: ['Marbella'], en: ['Marbella'] },
  zaragoza: { es: ['Zaragoza'], en: ['Zaragoza'] },
  tarragona: { es: ['Tarragona'], en: ['Tarragona'] },
  ibiza: { es: ['Ibiza (ciudad)'], en: ['Ibiza (city)'] },
  // v58.27 · Francia (los títulos que no existen se saltean y quedan anotados en la salida de la etapa)
  niza: { es: ['Niza'], en: ['Nice'] },
  estrasburgo: { es: ['Estrasburgo'], en: ['Strasbourg'] },
  lyon: { es: ['Lyon'], en: ['Lyon'] },
  burdeos: { es: ['Burdeos'], en: ['Bordeaux'] },
  marsella: { es: ['Marsella'], en: ['Marseille'] },
  cannes: { es: ['Cannes'], en: ['Cannes'] },
  annecy: { es: ['Annecy'], en: ['Annecy'] },
  colmar: { es: ['Colmar'], en: ['Colmar'] },
  avinon: { es: ['Aviñón'], en: ['Avignon'] },
  toulouse: { es: ['Toulouse'], en: ['Toulouse'] },
  carcasona: { es: ['Carcasona'], en: ['Carcassonne'] },
  aixenprovence: { es: ['Aix-en-Provence'], en: ['Aix-en-Provence'] },
  antibes: { es: ['Antibes'], en: ['Antibes'] },
  saintmalo: { es: ['Saint-Malo'], en: ['Saint-Malo'] },
  montsaintmichel: { es: ['Mont-Saint-Michel'], en: ['Mont Saint-Michel'] },
  ruan: { es: ['Ruan'], en: ['Rouen'] },
  nantes: { es: ['Nantes'], en: ['Nantes'] },
  lille: { es: ['Lille'], en: ['Lille'] },
  montpellier: { es: ['Montpellier'], en: ['Montpellier'] },
  // v58.28 · Alemania (los títulos que no existen se saltean y quedan anotados en la salida de la etapa)
  hamburgo: { es: ['Hamburgo'], en: ['Hamburg'] },
  colonia: { es: ['Colonia'], en: ['Cologne'] },
  nuremberg: { es: ['Núremberg'], en: ['Nuremberg'] },
  heidelberg: { es: ['Heidelberg'], en: ['Heidelberg'] },
  dresde: { es: ['Dresde'], en: ['Dresden'] },
  francfort: { es: ['Fráncfort del Meno'], en: ['Frankfurt'] },
  dusseldorf: { es: ['Düsseldorf'], en: ['Düsseldorf'] },
  stuttgart: { es: ['Stuttgart'], en: ['Stuttgart'] },
  bremen: { es: ['Bremen'], en: ['Bremen'] },
  leipzig: { es: ['Leipzig'], en: ['Leipzig'] },
  rothenburg: { es: ['Rothenburg ob der Tauber'], en: ['Rothenburg ob der Tauber'] },
  lubeck: { es: ['Lübeck'], en: ['Lübeck'] },
  potsdam: { es: ['Potsdam'], en: ['Potsdam'] },
  friburgo: { es: ['Friburgo de Brisgovia'], en: ['Freiburg'] },
  bamberg: { es: ['Bamberg'], en: ['Bamberg'] },
  ratisbona: { es: ['Ratisbona'], en: ['Regensburg'] },
  wurzburgo: { es: ['Wurzburgo'], en: ['Würzburg'] },
  aquisgran: { es: ['Aquisgrán'], en: ['Aachen'] },
  treveris: { es: ['Tréveris'], en: ['Trier'] },
  badenbaden: { es: ['Baden-Baden'], en: ['Baden-Baden'] },
  // v58.29 · Suiza (los títulos que no existen se saltean y quedan anotados en la salida de la etapa)
  zurich: { es: ['Zúrich'], en: ['Zurich'] },
  lucerna: { es: ['Lucerna'], en: ['Lucerne'] },
  interlaken: { es: ['Interlaken'], en: ['Interlaken'] },
  ginebra: { es: ['Ginebra'], en: ['Geneva'] },
  zermatt: { es: ['Zermatt'], en: ['Zermatt'] },
  berna: { es: ['Berna'], en: ['Bern'] },
  basilea: { es: ['Basilea'], en: ['Basel'] },
  grindelwald: { es: ['Grindelwald'], en: ['Grindelwald'] },
  lauterbrunnen: { es: ['Lauterbrunnen'], en: ['Lauterbrunnen'] },
  montreux: { es: ['Montreux'], en: ['Montreux'] },
  lausana: { es: ['Lausana'], en: ['Lausanne'] },
  lugano: { es: ['Lugano'], en: ['Lugano'] },
  stmoritz: { es: ['St. Moritz', 'Sankt Moritz'], en: ['St. Moritz'] },
  // v58.30 · Países Bajos (Ámsterdam ya se hizo en la v58.23; los títulos que no existen se saltean y quedan anotados en la salida de la etapa)
  roterdam: { es: ['Róterdam'], en: ['Rotterdam'] },
  lahaya: { es: ['La Haya'], en: ['The Hague'] },
  utrecht: { es: ['Utrecht'], en: ['Utrecht'] },
  delft: { es: ['Delft'], en: ['Delft'] },
  giethoorn: { es: ['Giethoorn'], en: ['Giethoorn'] },
  // v58.31 · Bélgica (los títulos que no existen se saltean y quedan anotados en la salida de la etapa)
  brujas: { es: ['Brujas'], en: ['Bruges'] },
  bruselas: { es: ['Bruselas'], en: ['Brussels'] },
  gante: { es: ['Gante'], en: ['Ghent'] },
  amberes: { es: ['Amberes'], en: ['Antwerp'] },
  lovaina: { es: ['Lovaina'], en: ['Leuven'] },
  // v58.32 · Portugal (Oporto ya tiene paseos generados y Lisboa es «de siempre»; los títulos que no existen se saltean y quedan anotados en la salida de la etapa)
  sintra: { es: ['Sintra'], en: ['Sintra'] },
  coimbra: { es: ['Coímbra'], en: ['Coimbra'] },
  lagos: { es: ['Lagos (Portugal)'], en: ['Lagos (Portugal)'] },
  faro: { es: ['Faro'], en: ['Faro'] },
  evora: { es: ['Évora'], en: ['Évora'] },
  cascais: { es: ['Cascais'], en: ['Cascais'] },
  // v58.37 a v58.46 · las ciudades de siempre que faltaban, Gran Bretaña y el resto (los títulos que no existen se saltean y quedan anotados en la salida de la etapa)
  madrid: { es: ['Madrid', 'Madrid/Centro'], en: ['Madrid', 'Madrid/Centro', 'Madrid/La Latina-Austrias', 'Madrid/Sol-Letras-Lavapiés', 'Madrid/Retiro-Paseo del Arte', 'Madrid/Moncloa', 'Madrid/Malasaña-Chueca', 'Madrid/Salamanca'] },
  barcelona: { es: ['Barcelona'], en: ['Barcelona', 'Barcelona/Ciutat Vella', 'Barcelona/Eixample', 'Barcelona/Sants-Montjuïc', 'Barcelona/Sant Martí'] },
  lisboa: { es: ['Lisboa'], en: ['Lisbon', 'Lisbon/Alfama', 'Lisbon/Baixa', 'Lisbon/Belém', 'Lisbon/Bairro Alto'] },
  berlin: { es: ['Berlín', 'Berlín/Mitte'], en: ['Berlin', 'Berlin/Mitte', 'Berlin/City West', 'Berlin/East Central'] },
  munich: { es: ['Múnich'], en: ['Munich', 'Munich/Altstadt', 'Munich/Maxvorstadt', 'Munich/Ludwigsvorstadt-Isarvorstadt', 'Munich/Haidhausen', 'Munich/North'] },
  praga: { es: ['Praga'], en: ['Prague', 'Prague/Old Town and Josefov', 'Prague/Castle and Lesser Town', 'Prague/New Town and Vysehrad'] },
  viena: { es: ['Viena'], en: ['Vienna', 'Vienna/Innere Stadt', 'Vienna/Landstraße', 'Vienna/Wieden', 'Vienna/Mariahilf', 'Vienna/Neubau', 'Vienna/Inner East', 'Vienna/Hietzing'] },
  londres: { es: ['Londres'], en: ['London', 'London/Westminster', 'London/South Bank', 'London/City of London', 'London/Covent Garden', 'London/Soho', 'London/Bloomsbury', 'London/Mayfair-Marylebone', 'London/South Kensington-Chelsea', 'London/Notting Hill-North Kensington', 'London/Camden', 'London/East End', 'London/Greenwich', 'London/Hampstead'] },
  edimburgo: { es: ['Edimburgo'], en: ['Edinburgh', 'Edinburgh/Old Town', 'Edinburgh/New Town', 'Edinburgh/Stockbridge and Canonmills', 'Edinburgh/Leith'] },
  oxford: { es: ['Oxford'], en: ['Oxford'] },
  glasgow: { es: ['Glasgow'], en: ['Glasgow'] },
  bath: { es: ['Bath'], en: ['Bath (England)', 'Bath'] },
  manchester: { es: ['Manchester', 'Mánchester'], en: ['Manchester', 'Manchester/Piccadilly-East Centre', 'Manchester/Victoria-Shopping District', 'Manchester/Spinningfields-Albert Square', 'Manchester/Castlefield-Petersfield', 'Manchester/The Quays'] },
  liverpool: { es: ['Liverpool'], en: ['Liverpool'] },
  cambridge: { es: ['Cambridge'], en: ['Cambridge (England)', 'Cambridge'] },
  belfast: { es: ['Belfast'], en: ['Belfast'] },
  york: { es: ['York'], en: ['York (England)', 'York'] },
  brighton: { es: ['Brighton'], en: ['Brighton and Hove', 'Brighton'] },
  canterbury: { es: ['Canterbury'], en: ['Canterbury (England)', 'Canterbury'] },
  windsor: { es: ['Windsor'], en: ['Windsor (England)', 'Windsor'] },
  stratford: { es: ['Stratford-upon-Avon'], en: ['Stratford-upon-Avon'] },
  cardiff: { es: ['Cardiff'], en: ['Cardiff'] },
  inverness: { es: ['Inverness'], en: ['Inverness'] },
  standrews: { es: ['St Andrews', 'Saint Andrews'], en: ['St Andrews'] },
  stirling: { es: ['Stirling'], en: ['Stirling'] },
  copenhague: { es: ['Copenhague'], en: ['Copenhagen', 'Copenhagen/Indre By', 'Copenhagen/Christianshavn', 'Copenhagen/Vesterbro', 'Copenhagen/Frederiksberg', 'Copenhagen/Østerbro'] },
  estocolmo: { es: ['Estocolmo'], en: ['Stockholm', 'Stockholm/Gamla Stan', 'Stockholm/Södermalm', 'Stockholm/Norrmalm', 'Stockholm/Djurgården', 'Stockholm/Östermalm', 'Stockholm/Kungsholmen'] },
  bergen: { es: ['Bergen'], en: ['Bergen'] },
  alesund: { es: ['Ålesund'], en: ['Ålesund'] },
  tromso: { es: ['Tromsø'], en: ['Tromsø'] },
  stavanger: { es: ['Stavanger'], en: ['Stavanger'] },
  trondheim: { es: ['Trondheim'], en: ['Trondheim'] },
  flam: { es: ['Flåm'], en: ['Flåm'] },
  gotemburgo: { es: ['Gotemburgo'], en: ['Gothenburg'] },
  malmo: { es: ['Malmö', 'Malmo'], en: ['Malmö'] },
  uppsala: { es: ['Uppsala', 'Upsala'], en: ['Uppsala'] },
  visby: { es: ['Visby'], en: ['Visby'] },
  aarhus: { es: ['Aarhus', 'Århus'], en: ['Aarhus'] },
  odense: { es: ['Odense'], en: ['Odense'] },
  roskilde: { es: ['Roskilde'], en: ['Roskilde'] },
  helsinki: { es: ['Helsinki'], en: ['Helsinki', 'Helsinki/Kamppi', 'Helsinki/Kruununhaka', 'Helsinki/Katajanokka', 'Helsinki/Southern', 'Helsinki/Töölö'] },
  turku: { es: ['Turku'], en: ['Turku'] },
  rovaniemi: { es: ['Rovaniemi'], en: ['Rovaniemi'] },
  tampere: { es: ['Tampere'], en: ['Tampere'] },
  reikiavik: { es: ['Reikiavik'], en: ['Reykjavík', 'Reykjavik'] },
  akureyri: { es: ['Akureyri'], en: ['Akureyri'] },
  vik: { es: ['Vík'], en: ['Vík', 'Vík í Mýrdal'] },
  tallin: { es: ['Tallin'], en: ['Tallinn', 'Tallinn/Old Town'] },
  tartu: { es: ['Tartu'], en: ['Tartu'] },
  riga: { es: ['Riga'], en: ['Riga'] },
  jurmala: { es: ['Jūrmala', 'Jurmala'], en: ['Jūrmala'] },
  vilna: { es: ['Vilna', 'Vilnius'], en: ['Vilnius'] },
  kaunas: { es: ['Kaunas'], en: ['Kaunas'] },
  dublin: { es: ['Dublín'], en: ['Dublin'] },
  killarney: { es: ['Killarney'], en: ['Killarney'] },
  galway: { es: ['Galway'], en: ['Galway'] },
  cork: { es: ['Cork'], en: ['Cork', 'Cork (city)'] },
  kilkenny: { es: ['Kilkenny'], en: ['Kilkenny'] },
  cracovia: { es: ['Cracovia'], en: ['Kraków', 'Kraków/Old Town', 'Kraków/Kazimierz'] },
  varsovia: { es: ['Varsovia'], en: ['Warsaw', 'Warsaw/Old and New Town', 'Warsaw/Śródmieście', 'Warsaw/Western Centre', 'Warsaw/Praga'] },
  gdansk: { es: ['Gdansk', 'Gdańsk'], en: ['Gdańsk'] },
  breslavia: { es: ['Breslavia', 'Breslau'], en: ['Wrocław'] },
  poznan: { es: ['Poznan', 'Poznań'], en: ['Poznań'] },
  zakopane: { es: ['Zakopane'], en: ['Zakopane'] },
  ceskykrumlov: { es: ['Český Krumlov'], en: ['Český Krumlov'] },
  karlovyvary: { es: ['Karlovy Vary'], en: ['Karlovy Vary'] },
  kutnahora: { es: ['Kutná Hora'], en: ['Kutná Hora'] },
  eger: { es: ['Eger'], en: ['Eger'] },
  pecs: { es: ['Pécs'], en: ['Pécs'] },
  bratislava: { es: ['Bratislava'], en: ['Bratislava'] },
  vaduz: { es: ['Vaduz'], en: ['Vaduz'] },
  luxemburgo: { es: ['Luxemburgo', 'Ciudad de Luxemburgo'], en: ['Luxembourg (city)', 'Luxembourg City'] },
  monaco: { es: ['Mónaco'], en: ['Monaco'] },
  sanmarino: { es: ['San Marino'], en: ['San Marino', 'City of San Marino'] },
  split: { es: ['Split'], en: ['Split'] },
  zagreb: { es: ['Zagreb'], en: ['Zagreb'] },
  zadar: { es: ['Zadar'], en: ['Zadar'] },
  rovinj: { es: ['Rovinj'], en: ['Rovinj'] },
  pula: { es: ['Pula'], en: ['Pula'] },
  hvar: { es: ['Hvar'], en: ['Hvar', 'Hvar (town)'] },
  sibenik: { es: ['Šibenik', 'Sibenik'], en: ['Šibenik'] },
  liubliana: { es: ['Liubliana'], en: ['Ljubljana'] },
  bled: { es: ['Bled'], en: ['Bled'] },
  piran: { es: ['Piran', 'Pirán'], en: ['Piran'] },
  maribor: { es: ['Maribor'], en: ['Maribor'] },
  sarajevo: { es: ['Sarajevo'], en: ['Sarajevo'] },
  mostar: { es: ['Mostar'], en: ['Mostar'] },
  kotor: { es: ['Kotor'], en: ['Kotor'] },
  budva: { es: ['Budva'], en: ['Budva'] },
  cetinje: { es: ['Cetinje', 'Cetiña'], en: ['Cetinje'] },
  belgrado: { es: ['Belgrado'], en: ['Belgrade'] },
  santorini: { es: ['Santorini'], en: ['Santorini', 'Fira'] },
  rodas: { es: ['Rodas'], en: ['Rhodes (city)', 'Rhodes'] },
  lacanea: { es: ['La Canea', 'Chania'], en: ['Chania'] },
  salonica: { es: ['Salónica', 'Tesalónica'], en: ['Thessaloniki'] },
  mikonos: { es: ['Míkonos', 'Mykonos'], en: ['Mykonos'] },
  heraclion: { es: ['Heraclión'], en: ['Heraklion'] },
  lavaleta: { es: ['La Valeta'], en: ['Valletta'] },
  bucarest: { es: ['Bucarest'], en: ['Bucharest'] },
  brasov: { es: ['Brasov', 'Brașov'], en: ['Brașov'] },
  sibiu: { es: ['Sibiu'], en: ['Sibiu'] },
  sighisoara: { es: ['Sighisoara', 'Sighișoara'], en: ['Sighișoara'] },
  clujnapoca: { es: ['Cluj-Napoca'], en: ['Cluj-Napoca'] },
  timisoara: { es: ['Timisoara', 'Timișoara'], en: ['Timișoara'] },
  sofia: { es: ['Sofía'], en: ['Sofia'] },
  plovdiv: { es: ['Plovdiv'], en: ['Plovdiv'] },
  velikotarnovo: { es: ['Veliko Tarnovo', 'Veliko Tárnovo'], en: ['Veliko Tarnovo'] },
  ohrid: { es: ['Ohrid', 'Ohrida'], en: ['Ohrid'] },
  skopie: { es: ['Skopie'], en: ['Skopje'] },
  prizren: { es: ['Prizren'], en: ['Prizren'] },
  tirana: { es: ['Tirana'], en: ['Tirana'] },
  berat: { es: ['Berat'], en: ['Berat'] },
  gjirokaster: { es: ['Gjirokastra', 'Gjirokastër'], en: ['Gjirokastër'] },
  saranda: { es: ['Saranda', 'Sarandë'], en: ['Saranda', 'Sarandë'] },
};
export function urlWikivoyage(idioma, titulo) {
  if (idioma !== 'es' && idioma !== 'en') throw new Error('Wikivoyage: solo en español (es) o en inglés (en)');
  const p = new URLSearchParams({ action: 'query', prop: 'revisions|info', rvprop: 'ids|timestamp|content', rvslots: 'main', inprop: 'url', redirects: '1', format: 'json', formatversion: '2', titles: String(titulo) });
  return `https://${idioma}.wikivoyage.org/w/api.php?${p}`;
}
// La respuesta de la API → { idioma, titulo, pedido, revid, fecha, url, licencia, texto }, o null si el artículo no existe.
export function articuloWv(json, idioma, pedido) {
  const pg = json && json.query && Array.isArray(json.query.pages) ? json.query.pages[0] : null;
  const rev = pg && !pg.missing && Array.isArray(pg.revisions) ? pg.revisions[0] : null;
  const texto = rev && rev.slots && rev.slots.main ? rev.slots.main.content : null;
  if (typeof texto !== 'string') return null;
  return { idioma, titulo: pg.title, pedido, revid: rev.revid, fecha: rev.timestamp, url: pg.fullurl || `https://${idioma}.wikivoyage.org/wiki/${encodeURIComponent(String(pg.title).replace(/ /g, '_'))}`,
    licencia: 'CC BY-SA 4.0 (texto de Wikivoyage, de sus autores)', texto };
}

// El pedido de un recorrido: el mismo servicio y la misma forma que usa la app (src/lib/routing.js). puntos: [[lat, lng], …] en orden.
export function urlRuta(puntos) {
  if (!Array.isArray(puntos) || puntos.length < 2 || !puntos.every(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]))) throw new Error('urlRuta: hacen falta dos puntos [latitud, longitud] o más');
  const n = v => String(+(+v).toFixed(6));
  return `https://routing.openstreetmap.de/routed-foot/route/v1/driving/${puntos.map(p => `${n(p[1])},${n(p[0])}`).join(';')}?overview=full&geometries=geojson`;
}
// De la respuesta se guarda el recorrido, su largo y dónde cayó cada punto pedido (lo demás no hace falta para auditar).
export function respuestaRuta(json) {
  if (!json || typeof json !== 'object') return { code: 'sin respuesta' };
  const r0 = Array.isArray(json.routes) ? json.routes[0] : null;
  if (json.code !== 'Ok' || !r0) return { code: String(json.code || 'sin respuesta'), ...(json.message ? { message: String(json.message).slice(0, 200) } : {}) };
  return { code: 'Ok', routes: [{ distance: r0.distance, duration: r0.duration, geometry: r0.geometry }],
    waypoints: (json.waypoints || []).map(w => ({ name: w.name, location: w.location, distance: w.distance })) };
}
// Qué paseos hay que pedir: los que no tienen recorrido, los que cambiaron de anclas, aquellos donde un ancla cambió de lugar y los que no dieron recorrido.
// → { pedir: [{ id, anclas, puntos, url }], quedan: { id: trazado anterior }, errores: [{ id, error }] }. Lo que ya no está definido no queda.
export function rutasPendientes(defs, previas, datos) {
  const out = { pedir: [], quedan: {}, errores: [] };
  for (const d of defs) {
    let puntos;
    try { puntos = d.anclas.map(r => resolver(r, datos)).map(a => [a.lat, a.lng]); }
    catch (e) { out.errores.push({ id: d.id, error: (e && e.message) || String(e) }); continue; }
    if (puntos.length < 2) { out.errores.push({ id: d.id, error: 'hacen falta dos anclas o más' }); continue; }
    const pv = (previas || {})[d.id];
    const igual = pv && pv.respuesta && pv.respuesta.code === 'Ok' && JSON.stringify(pv.anclas) === JSON.stringify(d.anclas) && Array.isArray(pv.puntos) && pv.puntos.length === puntos.length
      && pv.puntos.every((q, i) => Math.abs(q[0] - puntos[i][0]) < 1e-6 && Math.abs(q[1] - puntos[i][1]) < 1e-6);
    if (igual) out.quedan[d.id] = pv;
    else out.pedir.push({ id: d.id, anclas: d.anclas, puntos, url: urlRuta(puntos) });
  }
  return out;
}

// Lo que escribió una persona para la ciudad: sus paseos (export default) y, si hace falta, calles por nombre (CALLES) y elementos por número (EXTRAS).
async function definicionesDe(id) {
  const f = resolve('scripts/paseos/definiciones', id + '.mjs');
  if (!existsSync(f)) return { defs: [], calles: [], extras: [] };
  const m = await import(pathToFileURL(f).href);
  return { defs: Array.isArray(m.default) ? m.default : [], calles: m.CALLES || [], extras: m.EXTRAS || [] };
}

async function paseosf(ciudades) {
  console.log('=== Paseos a pie · fuentes de', ciudades.length, 'ciudades: OpenStreetMap (calles y lugares para caminar) y Wikivoyage (referencia)');
  mkdirSync('raw/paseos', { recursive: true });
  const total = Date.now() + 45 * 60 * 1000;
  for (const c of ciudades) {
    if (Date.now() > total) { console.log(c.id.padEnd(10), 'sin tiempo: se salta'); continue; }
    const d = await definicionesDe(c.id);
    const lugares = (await lugaresDe(c.id)).map(l => ({ lat: +l.lat.toFixed(4), lng: +l.lng.toFixed(4) }));
    const t0 = Date.now();
    const r = await overpass(overpassPaseos(cajaDe(c), { lugares, calles: d.calles, extras: d.extras }), Math.min(total, Date.now() + 660 * 1000), ESPERA_PASEOS_MS);
    if (!r.ok) console.log(c.id.padEnd(10), 'OpenStreetMap no respondió');
    else {
      const filas = reducirOsmPaseos(r.json), n = f => filas.filter(f).length;
      writeFileSync(`raw/paseos/${c.id}.osm.json`, JSON.stringify(filas));
      console.log(c.id.padEnd(10), 'elementos', String(filas.length).padStart(5), '· vías con recorrido', String(n(x => x.g)).padStart(5), '· miradores', String(n(x => x.t.tourism === 'viewpoint')).padStart(3),
        '· plazas', String(n(x => x.t.place === 'square')).padStart(3), '· rutas señalizadas', String(n(x => x.m)).padStart(3), '(con tramos:', n(x => x.m && x.m.length) + ')',
        '·', Math.round((Date.now() - t0) / 1000) + ' s', r.base.replace(/^https:\/\/([^/]+).*/, '$1'));
      const faltan = d.calles.filter(nombre => !filas.some(x => x.t.name === nombre));
      if (faltan.length) console.log(c.id.padEnd(10), 'calles pedidas que OpenStreetMap no tiene con ese nombre:', faltan.join(' · '));
    }
    const tit = WV_TITULOS[c.id] || { es: [c.nombre], en: [c.nombre] }, wv = { ciudad: c.id, es: [], en: [] };
    let caidos = 0;
    for (const idioma of ['es', 'en']) {
      for (const titulo of tit[idioma]) {
        const p = await pedir(urlWikivoyage(idioma, titulo), {}, 3);
        let a = null;
        if (!p.ok) caidos++;
        else { try { a = articuloWv(JSON.parse(p.txt), idioma, titulo); } catch (e) { caidos++; } }
        if (a) wv[idioma].push(a);
        console.log(c.id.padEnd(10), `Wikivoyage ${idioma} «${titulo}»:`, a ? `${a.texto.length} caracteres (revisión ${a.revid})` : (p.ok ? 'no existe' : 'no respondió'));
        await sleep(1100);
      }
    }
    if (!caidos || wv.es.length + wv.en.length) writeFileSync(`raw/paseos/${c.id}.wv.json`, JSON.stringify(wv));   // si no respondió nada, se conserva lo anterior
    await sleep(5000);
  }
}

async function paseost(ciudades) {
  console.log('=== Paseos a pie · trazados de', ciudades.length, 'ciudades: un pedido por paseo al servicio de rutas a pie de OpenStreetMap');
  mkdirSync('raw/paseos', { recursive: true });
  for (const c of ciudades) {
    const d = await definicionesDe(c.id);
    if (!d.defs.length) { console.log(c.id.padEnd(10), 'sin paseos definidos'); continue; }
    const datos = await cargarDatos('raw', c.id);
    const f = `raw/paseos/${c.id}.rutas.json`, previas = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
    const { pedir: lista, quedan, errores } = rutasPendientes(d.defs, previas, datos), rutas = { ...quedan };
    for (const e of errores) console.log(c.id.padEnd(10), 'no se pide', e.id, '·', e.error);
    for (const x of lista) {
      const r = await pedir(x.url, {}, 3);
      let json = null;
      if (r.ok) { try { json = JSON.parse(r.txt); } catch (e) { json = null; } }
      const respuesta = respuestaRuta(json);
      rutas[x.id] = { anclas: x.anclas, puntos: x.puntos, pedido: x.url, cuando: new Date().toISOString(), respuesta };
      console.log(c.id.padEnd(10), x.id.padEnd(34), respuesta.code, respuesta.code === 'Ok' ? `· ${(respuesta.routes[0].distance / 1000).toFixed(2)} km · ${respuesta.routes[0].geometry.coordinates.length} puntos` : '');
      await sleep(1100);
    }
    const enOrden = {};
    for (const def of d.defs) if (rutas[def.id]) enOrden[def.id] = rutas[def.id];
    writeFileSync(f, JSON.stringify(enOrden));
    console.log(c.id.padEnd(10), 'pedidos:', lista.length, '· sin cambios:', Object.keys(quedan).length, '· con error:', errores.length);
  }
}
