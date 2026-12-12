// Sonda temporal: ¿llegan los servicios abiertos desde GitHub Actions y qué devuelven? Se borra al terminar el importador.
const UA = 'Belanco-importador/1.0 (https://belanco.app; belanco.app@gmail.com)';
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url, opts = {}) {
  const t0 = Date.now();
  try {
    const r = await fetch(url, { ...opts, headers: { 'User-Agent': UA, ...(opts.headers || {}) }, signal: AbortSignal.timeout(90000) });
    const txt = await r.text();
    return { ok: r.ok, status: r.status, ms: Date.now() - t0, txt };
  } catch (e) { return { ok: false, status: 0, ms: Date.now() - t0, txt: String((e && e.message) || e) }; }
}
const sparql = q => get('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), { headers: { Accept: 'application/sparql-results+json' } });
const overpass = q => get('https://overpass-api.de/api/interpreter', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(q) });

const near = (lng, lat, km, minSl) => `
SELECT ?item ?itemLabel ?itemDescription ?coord ?sl (SAMPLE(?img0) AS ?img) (GROUP_CONCAT(DISTINCT ?cl; separator=" | ") AS ?classes) WHERE {
  SERVICE wikibase:around { ?item wdt:P625 ?coord . bd:serviceParam wikibase:center "Point(${lng} ${lat})"^^geo:wktLiteral . bd:serviceParam wikibase:radius "${km}" . }
  ?item wikibase:sitelinks ?sl . FILTER(?sl >= ${minSl})
  OPTIONAL { ?item wdt:P18 ?img0 }
  OPTIONAL { ?item wdt:P31 ?c . ?c rdfs:label ?cl FILTER(LANG(?cl) = "en") }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en". }
}
GROUP BY ?item ?itemLabel ?itemDescription ?coord ?sl
ORDER BY DESC(?sl) LIMIT 400`;

const CIUDADES = [
  { id: 'madrid', lng: -3.7038, lat: 40.4168, km: 7, minSl: 8, show: 90 },
  { id: 'salzburgo', lng: 13.0550, lat: 47.8000, km: 4, minSl: 6, show: 60 },
  { id: 'venecia', lng: 12.3155, lat: 45.4408, km: 4, minSl: 6, show: 60 },
];

console.log('=== 1. Alcance');
for (const [n, u] of [['wikidata api', 'https://www.wikidata.org/w/api.php?action=query&meta=siteinfo&format=json'], ['wikipedia es', 'https://es.wikipedia.org/api/rest_v1/page/summary/Museo_del_Prado'], ['overpass estado', 'https://overpass-api.de/api/status']]) {
  const r = await get(u); console.log(n.padEnd(16), r.status, r.ms + ' ms', r.txt.slice(0, 90).replace(/\s+/g, ' '));
}

for (const c of CIUDADES) {
  console.log(`\n=== 2. Wikidata cerca de ${c.id} (${c.km} km, al menos ${c.minSl} idiomas de Wikipedia)`);
  const r = await sparql(near(c.lng, c.lat, c.km, c.minSl));
  console.log('estado', r.status, r.ms + ' ms');
  if (!r.ok) { console.log(r.txt.slice(0, 400)); await sleep(5000); continue; }
  const rows = JSON.parse(r.txt).results.bindings;
  console.log('filas:', rows.length);
  const freq = {};
  for (const b of rows) for (const k of (b.classes ? b.classes.value.split(' | ') : [])) if (k) freq[k] = (freq[k] || 0) + 1;
  console.log('clases más frecuentes:', Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 45).map(([k, v]) => `${k}(${v})`).join(', '));
  rows.slice(0, c.show).forEach((b, i) => {
    const m = /Point\(([-\d.]+) ([-\d.]+)\)/.exec(b.coord.value) || [];
    console.log(`${String(i + 1).padStart(3)} sl=${String(b.sl.value).padStart(3)} ${b.itemLabel.value} | ${(b.itemDescription || { value: '' }).value.slice(0, 50)} | ${(b.classes ? b.classes.value : '').slice(0, 70)} | ${(+m[2]).toFixed(4)},${(+m[1]).toFixed(4)}${b.img ? ' [img]' : ''}`);
  });
  await sleep(8000);
}

console.log('\n=== 3. OpenStreetMap (Overpass) en el centro de Madrid');
const q = `[out:json][timeout:60];
( nwr["tourism"~"^(attraction|museum|gallery|viewpoint|zoo|theme_park|artwork)$"]["wikidata"](40.38,-3.75,40.45,-3.65);
  nwr["historic"]["wikidata"](40.38,-3.75,40.45,-3.65); );
out tags center 600;`;
const o = await overpass(q);
console.log('estado', o.status, o.ms + ' ms');
if (o.ok) {
  const els = JSON.parse(o.txt).elements;
  const has = k => els.filter(e => e.tags && e.tags[k]).length;
  console.log('elementos:', els.length, '| con opening_hours:', has('opening_hours'), '| fee:', has('fee'), '| website:', has('website') + has('contact:website'), '| wheelchair:', has('wheelchair'), '| wikipedia:', has('wikipedia'));
  els.slice(0, 12).forEach(e => console.log(' ', e.type, e.tags.wikidata, e.tags.name || '(sin nombre)', '|', e.tags.tourism || e.tags.historic, '|', e.tags.opening_hours || '-', '|', e.tags.fee || '-', '|', e.tags.wheelchair || '-'));
} else console.log(o.txt.slice(0, 400));
