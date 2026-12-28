// v58.60 · PUEBLOS: carga en poblacion.json los habitantes de una ciudad, tomados de Wikidata (propiedad P1082, «población»).
// Es lo único de la regla de pueblos que necesita internet; generar.mjs no la usa. Ver LEEME.md.
// Uso:  node scripts/pueblos/habitantes.mjs --faltan                      → ciudades con forma de pueblo y sin habitantes cargados
//       node scripts/pueblos/habitantes.mjs <ciudad>=<Q…> […]             → con el elemento de Wikidata de la localidad (por ejemplo melk=Q131626)
//       node scripts/pueblos/habitantes.mjs <ciudad>="Título en Wikipedia en inglés" […]   → lo busca por el título del artículo
//       … --ver                                                           → muestra lo que encontró y no escribe
// Qué dato toma: el de rango «preferido» de Wikidata; si no hay, el más reciente. Lo que no trae fecha se guarda con la fecha vacía.
// Antes de escribir compara las coordenadas del elemento con el centro de la ciudad en el catálogo: si quedan a más de LEJOS_KM, no escribe
// (suele ser otro lugar con el mismo nombre). Un elemento que es más grande que la localidad (una isla, un municipio) sirve como tope: si
// el tope ya está en 20.000 o menos, alcanza; si lo pasa, hay que buscar el elemento de la localidad.
import '../../tests/support/cargar-todo.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITIES } from '../../src/data/cities.js';
import { distKm } from '../../src/lib/utils.js';
import { agente } from '../importador/descargar.mjs';

const ARCHIVO = fileURLToPath(new URL('./poblacion.json', import.meta.url));
export const LEJOS_KM = 15;
const dormir = ms => new Promise(r => setTimeout(r, ms));

// De las declaraciones P1082 de un elemento, el dato a usar: { hab, fecha } o null
export function mejorDato(declaraciones) {
  const L = (declaraciones || []).filter(s => s.rank !== 'deprecated' && s.mainsnak && s.mainsnak.datavalue)
    .map(s => ({ hab: Math.round(+s.mainsnak.datavalue.value.amount), rango: s.rank,
      fecha: (((s.qualifiers || {}).P585 || [])[0]?.datavalue?.value?.time || '').slice(1, 11) }))
    .filter(x => Number.isFinite(x.hab) && x.hab >= 0);
  const pref = L.filter(x => x.rango === 'preferred'), de = pref.length ? pref : L;
  const m = de.sort((a, b) => b.fecha.localeCompare(a.fecha) || b.hab - a.hab)[0];
  return m ? { hab: m.hab, fecha: m.fecha } : null;
}

async function pedir(url, opts = {}) {
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(url, { ...opts, headers: { 'User-Agent': agente(process.env) }, signal: AbortSignal.timeout(40000) });
      if (r.status < 400) return r;
    } catch { /* se reintenta */ }
    await dormir(4000 * (i + 1));
  }
  return null;
}
// El elemento de Wikidata de un artículo de la Wikipedia en inglés
async function qDeTitulo(titulo) {
  const r = await pedir('https://www.wikidata.org/wiki/Special:ItemByTitle/enwiki/' + encodeURIComponent(titulo.replace(/ /g, '_')), { redirect: 'manual' });
  return ((r && (r.headers.get('location') || '')).match(/Q\d+$/) || [])[0] || null;
}
async function elemento(q) {
  const r = await pedir(`https://www.wikidata.org/wiki/Special:EntityData/${q}.json`);
  if (!r) return null;
  try { const j = await r.json(); return Object.values(j.entities)[0] || null; } catch { return null; }
}

async function main() {
  const args = process.argv.slice(2), ver = args.includes('--ver');
  const datos = JSON.parse(readFileSync(ARCHIVO, 'utf8'));
  if (args.includes('--faltan')) {
    const { calcular } = await import('./generar.mjs');
    const f = calcular().sinDato;
    console.log(f.length ? `Con forma de pueblo y sin habitantes cargados (${f.length}):\n  ${f.join(' ')}` : 'Todas las ciudades con forma de pueblo tienen los habitantes cargados.');
    return;
  }
  const pares = args.filter(a => !a.startsWith('--')).map(a => { const i = a.indexOf('='); return i > 0 ? [a.slice(0, i), a.slice(i + 1)] : [a, null]; });
  if (!pares.length) { console.error('Falta decir qué ciudad: <ciudad>=<Q…> o <ciudad>="Título en Wikipedia en inglés". Con --faltan se ven las que faltan.'); process.exit(1); }
  let mal = 0, cambios = 0;
  for (const [id, valor] of pares) {
    const c = CITIES.find(x => x.id === id);
    if (!c || !valor) { console.error(`✗ ${id}: ${c ? 'falta el elemento (Q…) o el título' : 'no es una ciudad del catálogo'}`); mal++; continue; }
    const q = /^Q\d+$/.test(valor) ? valor : await qDeTitulo(valor);
    const e = q && await elemento(q);
    if (!e) { console.error(`✗ ${id}: no se pudo leer ${q || '«' + valor + '»'} de Wikidata (probá de nuevo en un rato)`); mal++; continue; }
    const g = e.claims?.P625?.[0]?.mainsnak?.datavalue?.value, d = mejorDato(e.claims?.P1082);
    const km = g ? distKm({ lat: g.latitude, lng: g.longitude }, { lat: c.center[1], lng: c.center[0] }) : null;
    const nombre = e.labels?.es?.value || e.labels?.en?.value || '', desc = e.descriptions?.es?.value || e.descriptions?.en?.value || '';
    if (!d) { console.error(`✗ ${id}: ${q} («${nombre}», ${desc}) no tiene habitantes en Wikidata`); mal++; continue; }
    if (km == null || km > LEJOS_KM) { console.error(`✗ ${id}: ${q} («${nombre}», ${desc}) queda a ${km == null ? '?' : km.toFixed(1)} km del centro de la ciudad: no parece el mismo lugar. No se escribió.`); mal++; continue; }
    const nuevo = { q, hab: d.hab, fecha: d.fecha }, viejo = datos.ciudades[id];
    console.log(`✓ ${id}: ${d.hab.toLocaleString('es-AR')} habitantes (${d.fecha || 'sin fecha'}) · ${q} «${nombre}», ${desc} · a ${km.toFixed(1)} km del centro${viejo && JSON.stringify(viejo) !== JSON.stringify(nuevo) ? ` · antes: ${viejo.hab} (${viejo.q})` : ''}`);
    if (JSON.stringify(viejo) !== JSON.stringify(nuevo)) { datos.ciudades[id] = nuevo; cambios++; }
    await dormir(3000);
  }
  if (cambios && !ver) {
    datos.ciudades = Object.fromEntries(Object.entries(datos.ciudades).sort(([a], [b]) => (a < b ? -1 : 1)));
    writeFileSync(ARCHIVO, JSON.stringify(datos, null, 1) + '\n');
    console.log(`\n${cambios} cambio(s) en poblacion.json. Ahora: node scripts/pueblos/generar.mjs`);
  }
  if (mal) process.exit(1);
}

if (process.argv[1] && process.argv[1].endsWith('habitantes.mjs')) main().catch(e => { console.error(e); process.exit(1); });
