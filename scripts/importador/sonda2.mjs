// Sonda 2 (temporal): baja los datos crudos de Wikidata de las 13 ciudades para diseñar la clasificación con datos reales.
import { writeFileSync, mkdirSync } from 'node:fs';
import { CIUDADES } from './ciudades.mjs';
const UA = 'Belanco-importador/1.0 (https://belanco.app; belanco.app@gmail.com)';
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function pedir(url, opts = {}, intentos = 4) {
  for (let i = 1; i <= intentos; i++) {
    const t0 = Date.now();
    try {
      const r = await fetch(url, { ...opts, headers: { 'User-Agent': UA, ...(opts.headers || {}) }, signal: AbortSignal.timeout(100000) });
      const txt = await r.text();
      if (r.ok) return { ok: true, status: r.status, ms: Date.now() - t0, txt };
      console.log(`  intento ${i}: estado ${r.status} (${Date.now() - t0} ms) ${txt.slice(0, 120).replace(/\s+/g, ' ')}`);
      if (r.status === 429) await sleep((+r.headers.get('retry-after') || 20) * 1000); else await sleep(6000 * i);
    } catch (e) { console.log(`  intento ${i}: ${(e && e.message) || e}`); await sleep(6000 * i); }
  }
  return { ok: false, status: 0, ms: 0, txt: '' };
}
const consulta = c => `
SELECT ?item ?label ?des ?coord ?sl ?enTitle ?esTitle ?img ?classes WHERE {
  {
    SELECT ?item (SAMPLE(?coord0) AS ?coord) ?sl (SAMPLE(?img0) AS ?img) (GROUP_CONCAT(DISTINCT ?cl; separator="|") AS ?classes) WHERE {
      SERVICE wikibase:around { ?item wdt:P625 ?coord0 . bd:serviceParam wikibase:center "Point(${c.lng} ${c.lat})"^^geo:wktLiteral . bd:serviceParam wikibase:radius "${c.km}" . }
      ?item wikibase:sitelinks ?sl . FILTER(?sl >= ${c.minSl})
      OPTIONAL { ?item wdt:P18 ?img0 }
      OPTIONAL { ?item wdt:P31 ?k . ?k rdfs:label ?cl FILTER(LANG(?cl) = "en") }
    }
    GROUP BY ?item ?sl
    ORDER BY DESC(?sl) LIMIT 2500
  }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en,de,it,pt,cs,fr". ?item rdfs:label ?label . ?item schema:description ?des . }
  OPTIONAL { ?a schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?enTitle }
  OPTIONAL { ?b schema:about ?item ; schema:isPartOf <https://es.wikipedia.org/> ; schema:name ?esTitle }
}`;
mkdirSync('raw', { recursive: true });
console.log('=== Wikidata, 13 ciudades');
for (const c of CIUDADES) {
  const r = await pedir('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(consulta(c)), { headers: { Accept: 'application/sparql-results+json' } });
  if (!r.ok) { console.log(c.id.padEnd(10), 'FALLÓ'); continue; }
  const rows = JSON.parse(r.txt).results.bindings;
  writeFileSync(`raw/${c.id}.json`, JSON.stringify(rows));
  console.log(c.id.padEnd(10), String(rows.length).padStart(5), 'filas', String(r.ms).padStart(6), 'ms', (r.txt.length / 1024).toFixed(0) + ' KB', rows.length >= 2500 ? '(TOPE)' : '');
  await sleep(6000);
}
console.log('\n=== Espejos de Overpass (estado)');
for (const base of ['https://overpass-api.de/api', 'https://overpass.kumi.systems/api', 'https://overpass.private.coffee/api', 'https://maps.mail.ru/osm/tools/overpass/api']) {
  const r = await pedir(base + '/status', {}, 1);
  console.log(base.padEnd(52), r.ok ? 'OK ' + r.ms + ' ms ' + r.txt.replace(/\s+/g, ' ').slice(0, 70) : 'no responde');
}
