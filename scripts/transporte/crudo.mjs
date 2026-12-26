// v58.54 · Caminatas 4, parte A · Lo que se le pide a OpenStreetMap sobre el transporte público de una ciudad y cómo se guarda (raw/transporte/<ciudad>.json).
// Acá no hay red: la descarga la hace la etapa «transporte» de scripts/importador/descargar.mjs con estas consultas. Ver scripts/transporte/LEEME.md.
// Se guarda más de lo que la app usa hoy (paradas de ómnibus, todos los trenes, etiquetas de servicio): así las versiones que siguen no obligan a bajar todo de nuevo.

// De OpenStreetMap solo se guardan estas etiquetas, en este orden.
export const ETIQUETAS_TR = {
  est: ['name', 'name:es', 'name:en', 'int_name', 'railway', 'station', 'subway', 'light_rail', 'monorail', 'tram', 'train', 'funicular', 'aerialway', 'amenity', 'ferry', 'cargo', 'tourism', 'attraction', 'mooring',
    'operator', 'network', 'public_transport', 'usage', 'wheelchair', 'wikidata', 'disused', 'abandoned'],
  ruta: ['route', 'ref', 'name', 'colour', 'network', 'operator', 'service', 'passenger', 'from', 'to', 'via', 'roundtrip', 'tourism', 'usage', 'interval', 'duration', 'opening_hours', 'wikidata'],
};

// Dos consultas a Overpass dentro de la caja de la ciudad ({ s, w, n, e }, la de cajaDe):
// · paradas: estaciones de riel (metro, tren, tranvía, funicular), de teleférico, terminales de barco y paradas de ómnibus;
// · rutas: los recorridos (relaciones de ruta) de metro, tranvía, funicular, teleférico, barco y tren, con sus paradas. Los de ómnibus no se piden:
//   en OpenStreetMap están incompletos, mezclan buses turísticos y nocturnos y pesan mucho (París: 150 KB).
export function consultasTransporte(caja) {
  const b = `(${caja.s},${caja.w},${caja.n},${caja.e})`;
  return {
    paradas: `[out:json][timeout:170];\n(\n  node["railway"~"^(station|halt|tram_stop)$"]${b};\n  nwr["aerialway"="station"]${b};\n  nwr["amenity"="ferry_terminal"]${b};\n  node["highway"="bus_stop"]${b};\n);\nout tags center;`,
    rutas: `[out:json][timeout:170];\nrelation["type"="route"]["route"~"^(subway|light_rail|monorail|tram|funicular|aerialway|ferry|train)$"]${b}->.r;\n.r out body;\nnode(r.r);\nout;\nway(r.r:"platform");\nout tags center;`,
  };
}

const r6 = v => +(+v).toFixed(6);
const ORDEN = { n: 0, w: 1, r: 2 };
const porClave = (a, b) => ORDEN[a.k[0]] - ORDEN[b.k[0]] || +a.k.slice(1) - +b.k.slice(1);
const lugarDe = e => (Number.isFinite(e.lat) && Number.isFinite(e.lon) ? [e.lat, e.lon] : e.center && Number.isFinite(e.center.lat) && Number.isFinite(e.center.lon) ? [e.center.lat, e.center.lon] : null);
const etiquetas = (tags, lista) => { const t = {}; for (const k of lista) if (tags[k] !== undefined) t[k] = String(tags[k]); return t; };
const elementos = j => ((j && Array.isArray(j.elements)) ? j.elements : []).filter(e => e && /^(node|way|relation)$/.test(e.type) && Number.isFinite(e.id));

// Las dos respuestas de Overpass → { v, caja, est, bus, rutas }, siempre en el mismo orden (la misma respuesta desordenada da exactamente lo mismo).
//   est:   [{ k: 'n123', t: etiquetas que sirven, lat, lng }]  estaciones y terminales (una vía o un área usa su centro)
//   bus:   [[nombre, lat, lng]]                                paradas de ómnibus
//   rutas: [{ k: 'r123', t, p: [[lat, lng, nombre, rol]], fuera }]  paradas del recorrido DENTRO de la caja, en su orden; fuera = cuántas quedaron afuera.
//          rol: 's' parada («stop…»); si el recorrido no tiene ninguna, 'p' andén («platform…»); si tampoco, 'n' punto suelto.
export function reducirTransporte(jParadas, jRutas, caja) {
  const est = new Map(), bus = new Map();
  for (const e of elementos(jParadas)) {
    const tags = e.tags || {}, ll = lugarDe(e);
    if (!ll) continue;
    if (tags.highway === 'bus_stop') { bus.set(e.type[0] + e.id, [String(tags.name || ''), r6(ll[0]), r6(ll[1])]); continue; }
    const t = etiquetas(tags, ETIQUETAS_TR.est);
    if (!t.railway && !t.aerialway && !t.amenity) continue;
    est.set(e.type[0] + e.id, { k: e.type[0] + e.id, t, lat: r6(ll[0]), lng: r6(ll[1]) });
  }
  const puntos = new Map(), rels = new Map();
  for (const e of elementos(jRutas)) {
    if (e.type === 'relation') { if (e.tags && e.tags.route) rels.set(e.id, e); continue; }
    const ll = lugarDe(e);
    if (ll) puntos.set(e.type[0] + e.id, { lat: r6(ll[0]), lng: r6(ll[1]), nombre: String((e.tags && e.tags.name) || '') });
  }
  const dentro = p => p.lat >= caja.s && p.lat <= caja.n && p.lng >= caja.w && p.lng <= caja.e;
  const rutas = [];
  for (const e of rels.values()) {
    const ms = (Array.isArray(e.members) ? e.members : []).filter(m => m && (m.type === 'node' || m.type === 'way') && puntos.has(m.type[0] + m.ref));
    const con = (re, rol) => ms.filter(m => re.test(m.role || '')).map(m => ({ ...puntos.get(m.type[0] + m.ref), rol }));
    let lista = con(/^stop/, 's');
    if (!lista.length) lista = con(/^platform/, 'p');
    if (!lista.length) lista = ms.filter(m => m.type === 'node' && !m.role).map(m => ({ ...puntos.get('n' + m.ref), rol: 'n' }));
    const p = lista.filter(dentro);
    rutas.push({ k: 'r' + e.id, t: etiquetas(e.tags, ETIQUETAS_TR.ruta), p: p.map(x => [x.lat, x.lng, x.nombre, x.rol]), fuera: lista.length - p.length });
  }
  return { v: 1, caja: { s: caja.s, w: caja.w, n: caja.n, e: caja.e }, est: [...est.values()].sort(porClave),
    bus: [...bus.entries()].sort((a, b) => porClave({ k: a[0] }, { k: b[0] })).map(x => x[1]), rutas: rutas.sort(porClave) };
}

// Qué ciudades baja la etapa. Nombrándolas: esas, en ese orden (las que no existen se saltean). Sin nombrar ninguna: solo las que todavía no tienen
// archivo, así la carga de todas se completa en varias corridas sin repetir. hay(id) dice si raw/transporte/<id>.json existe.
export function ciudadesDeTransporte(quiero, ciudades, hay) {
  if (quiero.length) return quiero.map(id => ciudades.find(c => c.id === id)).filter(Boolean);
  return ciudades.filter(c => !hay(c.id));
}
