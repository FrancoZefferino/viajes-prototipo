// v58.21 · Explorar lo bajado de una ciudad para escribir sus paseos a pie: qué calles hay, por dónde van y qué queda cerca de cada lugar.
// No decide nada: muestra los datos (lugares de Belanco, filas de Wikidata y elementos de OpenStreetMap) para elegir las anclas sin inventar coordenadas.
// No usa internet: lee lo que dejó scripts/importador/descargar.mjs (etapas wikidata, osmn y paseosf).
//
// Uso: node scripts/paseos/explorar.mjs --raw <carpeta raw> <ciudad> [opción]
//   (sin opción)                 resumen: calles con nombre más largas, plazas, miradores, puentes, rutas señalizadas y artículos de Wikivoyage
//   --lugares                    los lugares de Belanco de la ciudad, con su referencia (b:<id>)
//   --calle "Karl Johans gate"   los tramos de esa calle en orden, con su número (para escribir osm:w…@fracción)
//   --cerca <ref | lat,lng> [--radio 200]   qué hay cerca de un lugar: otros lugares, filas de Wikidata y elementos de OpenStreetMap
//   --ruta "Turvei langs Akerselva"   los tramos de ese sendero señalizado, en orden (aunque no tengan nombre de calle)
//   --busca <texto>              busca por nombre en las tres fuentes (sin importar acentos ni mayúsculas)
//   --wv <texto>                 los párrafos de los artículos de Wikivoyage bajados que nombran ese texto (material de consulta, no se copia)
import { pathToFileURL } from 'node:url';
import { largoKm, distM, alturaKm, entreM } from './geo.mjs';
import { nombreOsm, resolver, cargarDatos } from './anclas.mjs';

export const normal = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').toLowerCase();

const QUE = ['highway', 'tourism', 'place', 'leisure', 'man_made', 'historic', 'amenity', 'natural', 'route', 'bridge', 'waterway'];
const queEs = e => { const k = QUE.find(c => e.t && e.t[c]); return k ? `${k}=${e.t[k]}` : ''; };
const esLinea = e => Array.isArray(e.g) && e.g.length >= 2 && !(e.g.length > 3 && e.g[0][0] === e.g[e.g.length - 1][0] && e.g[0][1] === e.g[e.g.length - 1][1]);

// Las calles, senderos y escaleras con nombre: [{ nombre, km, tipos: { pedestrian: 3, … }, vias: [fila…] }], la más larga primero.
export function callesDe(osm) {
  const por = new Map();
  for (const e of osm) {
    const nombre = e.t && e.t.name;
    if (!nombre || !esLinea(e) || !(e.t.highway || e.t.man_made === 'pier')) continue;
    if (!por.has(nombre)) por.set(nombre, { nombre, km: 0, tipos: {}, vias: [] });
    const c = por.get(nombre), tipo = e.t.highway || e.t.man_made;
    c.km += largoKm(e.g); c.tipos[tipo] = (c.tipos[tipo] || 0) + 1; c.vias.push(e);
  }
  return [...por.values()].map(c => ({ ...c, km: +c.km.toFixed(3) })).sort((a, b) => b.km - a.km || a.nombre.localeCompare(b.nombre));
}

// Los senderos señalizados (rutas a pie de OpenStreetMap) con los tramos que se bajaron: [{ k, nombre, km, vias: [fila…] }], el más largo primero.
export function rutasDe(osm) {
  const por = new Map(osm.map(e => [e.k, e]));
  return osm.filter(e => e.t && e.t.route && e.k[0] === 'r').map(e => {
    const vias = (e.m || []).map(k => por.get(k)).filter(v => v && Array.isArray(v.g) && v.g.length >= 2);
    return { k: e.k, nombre: nombreOsm(e), km: +vias.reduce((a, v) => a + largoKm(v.g), 0).toFixed(3), vias };
  }).sort((a, b) => b.km - a.km || a.nombre.localeCompare(b.nombre));
}

// Los tramos de una calle, unidos por sus puntas: [{ km, desde: [lat, lng], hasta, tramos: [{ k, inv, km, desdeKm }] }], la cadena más larga primero.
// Cada cadena va de oeste a este (o de sur a norte si es vertical); inv dice que el tramo está dibujado al revés de como se recorre la cadena.
export function cadenas(vias) {
  const clave = p => p[0].toFixed(6) + ',' + p[1].toFixed(6);
  const puntas = new Map();
  vias.forEach((v, i) => { for (const p of [v.g[0], v.g[v.g.length - 1]]) { const k = clave(p); if (!puntas.has(k)) puntas.set(k, []); puntas.get(k).push(i); } });
  const libre = new Set(vias.map((_, i) => i)), out = [];
  const grado = p => puntas.get(clave(p)).filter(i => libre.has(i)).length;
  while (libre.size) {
    // se empieza por una punta donde no sigue nadie (la más al oeste); si la calle es un anillo, por cualquiera
    let ini = null;
    for (const i of libre) {
      const v = vias[i];
      for (const inv of [false, true]) {
        const p = inv ? v.g[v.g.length - 1] : v.g[0];
        if (grado(p) !== 1) continue;
        if (!ini || p[1] < ini.p[1] || (p[1] === ini.p[1] && p[0] < ini.p[0])) ini = { i, inv, p };
      }
    }
    if (!ini) { const i = [...libre][0]; ini = { i, inv: false, p: vias[i].g[0] }; }
    const tramos = [];
    let { i, inv } = ini;
    for (;;) {
      libre.delete(i);
      tramos.push({ i, inv });
      const fin = inv ? vias[i].g[0] : vias[i].g[vias[i].g.length - 1];
      const sig = puntas.get(clave(fin)).filter(j => libre.has(j)).sort((a, b) => vias[a].k.localeCompare(vias[b].k))[0];
      if (sig === undefined) break;
      inv = clave(vias[sig].g[0]) !== clave(fin);
      i = sig;
    }
    let pts = x => (x.inv ? [...vias[x.i].g].reverse() : vias[x.i].g);
    let a = pts(tramos[0])[0], b = pts(tramos[tramos.length - 1]).slice(-1)[0];
    if (b[1] < a[1] || (b[1] === a[1] && b[0] < a[0])) { tramos.reverse(); for (const x of tramos) x.inv = !x.inv; [a, b] = [b, a]; }
    let acc = 0;
    const filas = tramos.map(x => { const km = largoKm(vias[x.i].g), f = { k: vias[x.i].k, inv: x.inv, km: +km.toFixed(3), desdeKm: +acc.toFixed(3) }; acc += km; return f; });
    out.push({ km: +acc.toFixed(3), desde: a, hasta: b, tramos: filas });
  }
  return out.sort((x, y) => y.km - x.km || x.tramos[0].k.localeCompare(y.tramos[0].k));
}

// A qué fracción (0 a 1) del largo de una vía queda su punto más cercano a p = { lat, lng }, y a cuántos metros.
export function fraccionCerca(g, p) {
  const largo = largoKm(g);
  return { f: largo > 0 ? +(alturaKm(g, p) / largo).toFixed(3) : 0, d: +distM(g, p).toFixed(1) };
}

// Lo que hay a radioM metros o menos de p: [{ k, nombre, que, d, f? }], lo más cercano primero. Una vía trae la fracción de su punto más cercano.
export function cercaDe(osm, p, radioM) {
  const out = [];
  for (const e of osm) {
    const linea = Array.isArray(e.g) && e.g.length >= 2;
    const d = linea ? distM(e.g, p) : entreM(p, e);
    if (!(d <= radioM)) continue;
    const fila = { k: e.k, nombre: nombreOsm(e), que: queEs(e), d: +d.toFixed(1) };
    if (linea) fila.f = fraccionCerca(e.g, p).f;
    out.push(fila);
  }
  return out.sort((a, b) => a.d - b.d || a.k.localeCompare(b.k));
}

// ---------- línea de comandos ----------
const c5 = v => (+v).toFixed(5);
async function main(argv) {
  const op = { raw: null, radio: 200 }, libres = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--raw') op.raw = argv[++i];
    else if (a === '--radio') op.radio = +argv[++i];
    else if (a === '--calle' || a === '--ruta' || a === '--cerca' || a === '--busca' || a === '--wv') op[a.slice(2)] = argv[++i];
    else if (a === '--lugares' || a === '--todas') op[a.slice(2)] = true;
    else if (a.startsWith('--')) { console.error(`no entiendo «${a}»`); return 1; }
    else libres.push(a);
  }
  if (!op.raw || libres.length !== 1) { console.error('uso: node scripts/paseos/explorar.mjs --raw <carpeta raw> <ciudad> [--lugares | --calle <nombre> | --cerca <ref | lat,lng> [--radio m] | --busca <texto> | --wv <texto>]'); return 1; }
  const ciudad = libres[0], datos = await cargarDatos(op.raw, ciudad);
  const osm = Object.values(datos.osm), lugares = Object.values(datos.belanco), wd = Object.values(datos.wd);
  const calles = callesDe(osm);

  if (op.lugares) {
    for (const l of lugares.sort((a, b) => a.name.localeCompare(b.name))) console.log(`b:${l.id}`.padEnd(16), String(l.cat).padEnd(12), `${c5(l.lat)},${c5(l.lng)}`, ' ', l.name, l.wiki ? ` · wiki «${String(l.wiki).replace(/_/g, ' ')}»` : '');
    return 0;
  }
  if (op.calle) {
    const c = calles.filter(x => normal(x.nombre) === normal(op.calle));
    if (!c.length) { console.log('no hay una calle con ese nombre exacto; parecidas:', calles.filter(x => normal(x.nombre).includes(normal(op.calle))).slice(0, 15).map(x => x.nombre).join(' · ') || '(ninguna)'); return 0; }
    for (const calle of c) {
      console.log(`== ${calle.nombre} · ${calle.km.toFixed(2)} km en ${calle.vias.length} tramos · ${Object.entries(calle.tipos).map(([k, n]) => `${k}×${n}`).join(' ')}`);
      for (const cad of cadenas(calle.vias)) {
        const junto = p => { const m = lugares.map(l => ({ l, d: entreM({ lat: p[0], lng: p[1] }, l) })).sort((a, b) => a.d - b.d)[0]; return m ? `${m.l.name} a ${Math.round(m.d)} m` : ''; };
        console.log(`-- cadena de ${cad.km.toFixed(2)} km · de ${c5(cad.desde[0])},${c5(cad.desde[1])} (${junto(cad.desde)}) a ${c5(cad.hasta[0])},${c5(cad.hasta[1])} (${junto(cad.hasta)})`);
        for (const x of cad.tramos) { const e = datos.osm[x.k]; console.log('  ', `osm:${x.k}`.padEnd(18), `${x.desdeKm.toFixed(2)}–${(x.desdeKm + x.km).toFixed(2)} km`.padEnd(16), x.inv ? 'al revés (@1 → @0)' : '(@0 → @1)        ', queEs(e), e.t.bridge ? '· puente' : '', e.t.tunnel ? '· túnel' : ''); }
      }
    }
    return 0;
  }
  if (op.ruta) {
    const rs = rutasDe(osm).filter(x => normal(x.nombre).includes(normal(op.ruta)));
    if (!rs.length) { console.log('no hay un sendero señalizado con ese nombre'); return 0; }
    for (const r of rs) {
      console.log(`== ${r.nombre} · osm:${r.k} · ${r.km.toFixed(2)} km bajados en ${r.vias.length} tramos`);
      for (const cad of cadenas(r.vias).slice(0, 12)) {
        console.log(`-- cadena de ${cad.km.toFixed(2)} km · de ${c5(cad.desde[0])},${c5(cad.desde[1])} a ${c5(cad.hasta[0])},${c5(cad.hasta[1])}`);
        for (const x of cad.tramos) { const e = datos.osm[x.k]; console.log('  ', `osm:${x.k}`.padEnd(18), `${x.desdeKm.toFixed(2)}–${(x.desdeKm + x.km).toFixed(2)} km`.padEnd(16), x.inv ? 'al revés (@1 → @0)' : '(@0 → @1)        ', queEs(e), e.t.name ? `· ${e.t.name}` : '', e.t.bridge ? '· puente' : ''); }
      }
    }
    return 0;
  }
  if (op.cerca) {
    let p;
    const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(op.cerca);
    if (m) p = { lat: +m[1], lng: +m[2], nombre: op.cerca }; else p = resolver(op.cerca, datos);
    console.log(`== a ${op.radio} m o menos de ${p.nombre} (${c5(p.lat)},${c5(p.lng)})`);
    console.log('-- lugares de Belanco');
    for (const x of lugares.map(l => ({ l, d: entreM(p, l) })).filter(x => x.d <= op.radio).sort((a, b) => a.d - b.d)) console.log('  ', `${Math.round(x.d)} m`.padStart(6), `b:${x.l.id}`.padEnd(16), x.l.name);
    console.log('-- filas de Wikidata');
    for (const x of wd.map(f => ({ f, d: entreM(p, f) })).filter(x => x.d <= op.radio).sort((a, b) => a.d - b.d).slice(0, 40)) console.log('  ', `${Math.round(x.d)} m`.padStart(6), `wd:${x.f.q}`.padEnd(14), x.f.nombre, x.f.desEn ? `· ${x.f.desEn}` : '');
    console.log('-- OpenStreetMap');
    const vistos = new Map();
    for (const x of cercaDe(osm, p, op.radio)) {
      const k = x.nombre + '|' + x.que;
      if (x.f !== undefined && vistos.has(k) && vistos.get(k) >= 3) continue;     // de una misma calle, los tres tramos más cercanos
      vistos.set(k, (vistos.get(k) || 0) + 1);
      console.log('  ', `${Math.round(x.d)} m`.padStart(6), (x.f !== undefined ? `osm:${x.k}@${x.f}` : `osm:${x.k}`).padEnd(24), x.nombre, x.que ? `· ${x.que}` : '');
    }
    return 0;
  }
  if (op.busca) {
    const q = normal(op.busca), si = s => s && normal(s).includes(q);
    console.log('-- lugares de Belanco');
    for (const l of lugares.filter(l => si(l.name) || si(l.wiki))) console.log('  ', `b:${l.id}`.padEnd(16), `${c5(l.lat)},${c5(l.lng)}`, l.name);
    console.log('-- filas de Wikidata');
    for (const f of wd.filter(f => si(f.nombre) || si(f.en) || si(f.es)).slice(0, 40)) console.log('  ', `wd:${f.q}`.padEnd(14), `${c5(f.lat)},${c5(f.lng)}`, f.nombre, f.en ? `· en «${f.en}»` : '', f.desEn ? `· ${f.desEn}` : '');
    console.log('-- calles de OpenStreetMap');
    for (const c of calles.filter(c => si(c.nombre)).slice(0, 40)) console.log('  ', `${c.km.toFixed(2)} km`.padStart(9), `${c.vias.length} tramos`.padEnd(10), c.nombre);
    console.log('-- otros elementos de OpenStreetMap');
    for (const e of osm.filter(e => !esLinea(e) || !e.t.highway).filter(e => si(e.t.name) || si(e.t['name:es']) || si(e.t['name:en'])).slice(0, 40)) console.log('  ', `osm:${e.k}`.padEnd(18), `${c5(e.lat)},${c5(e.lng)}`, nombreOsm(e), '·', queEs(e));
    return 0;
  }
  if (op.wv) {
    const q = normal(op.wv);
    for (const a of [...datos.wv.es, ...datos.wv.en]) {
      const parr = a.texto.split(/\n+/).filter(l => normal(l).includes(q));
      if (!parr.length) continue;
      console.log(`== Wikivoyage ${a.idioma} «${a.titulo}» (revisión ${a.revid}) · referencia: wikivoyage:${a.idioma}:${a.titulo}`);
      for (const l of parr.slice(0, 12)) console.log('  ·', l.slice(0, 700));
    }
    return 0;
  }
  console.log(`== ${ciudad}: ${lugares.length} lugares de Belanco · ${wd.length} filas de Wikidata · ${osm.length} elementos de OpenStreetMap (${osm.filter(esLinea).length} líneas) · ${calles.length} calles con nombre`);
  console.log(`-- calles, senderos y escaleras con nombre (${op.todas ? 'todas' : 'las 70 más largas; con --todas, todas'})`);
  for (const c of calles.slice(0, op.todas ? Infinity : 70)) console.log('  ', `${c.km.toFixed(2)} km`.padStart(9), `${c.vias.length} tr`.padStart(6), ' ', c.nombre, '·', Object.entries(c.tipos).map(([k, n]) => `${k}×${n}`).join(' '));
  const lista = (titulo, f) => { const l = osm.filter(f); console.log(`-- ${titulo} (${l.length})`); for (const e of l.slice(0, op.todas ? Infinity : 60)) console.log('  ', `osm:${e.k}`.padEnd(18), `${c5(e.lat)},${c5(e.lng)}`, nombreOsm(e)); };
  lista('plazas', e => e.t.place === 'square');
  lista('miradores', e => e.t.tourism === 'viewpoint');
  lista('puentes con nombre', e => e.t.bridge && e.t.name && esLinea(e));
  lista('muelles', e => e.t.man_made === 'pier');
  lista('parques y jardines', e => /^(park|garden)$/.test(e.t.leisure || ''));
  lista('esculturas y atracciones con nombre', e => /^(artwork|attraction)$/.test(e.t.tourism || '') && e.t.name);
  lista('monumentos y sitios históricos con nombre', e => e.t.historic && e.t.name);
  lista('fuentes con nombre', e => e.t.amenity === 'fountain' && e.t.name);
  console.log('-- senderos señalizados (con --ruta <nombre>, sus tramos)');
  for (const r of rutasDe(osm).slice(0, op.todas ? Infinity : 40)) console.log('  ', `osm:${r.k}`.padEnd(18), `${r.km.toFixed(2)} km en ${r.vias.length} tramos`.padEnd(24), r.nombre);
  console.log('-- Wikivoyage');
  for (const a of [...datos.wv.es, ...datos.wv.en]) console.log('  ', `wikivoyage:${a.idioma}:${a.titulo}`.padEnd(44), `${a.texto.length} caracteres · revisión ${a.revid} · ${String(a.fecha).slice(0, 10)}`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = await main(process.argv.slice(2));
