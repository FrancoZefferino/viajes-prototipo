// Auditoría de una etapa del catálogo (plan-250, sección 6 y 13.3 puntos 5 y 6). No usa internet: lee lo generado (src/data/gen) y lo que bajó el importador
// (carpeta raw: *.vf.json = Wikidata en vivo, *.osm.json y *.osmn.json = OpenStreetMap) y arma el informe con los porcentajes reales.
//
// Uso:  node scripts/dev/auditar-etapa.mjs --etapa 1 --raw /ruta/raw [--out informe.md] [--hoy AAAA-MM-DD] [--lista principales.txt] [ciudad …]
//
// Por ciudad dice: cuántos lugares son (de Wikidata y de OpenStreetMap), qué estado tienen los horarios y los precios (todos y los principales: confirmado, estimado,
// sin dato), cuántos lugares difieren de su fuente en vivo (todos, los principales y la muestra de 10 al azar, con la tasa de error) y cuántos «confirmados» no tienen
// su etiqueta de OpenStreetMap. Lo que no se pudo comprobar (falta el archivo en vivo) se dice, no se da por bueno.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import '../../tests/unit/fakeenv.mjs';
import { cargarTodo } from '../ciudades-fuente.mjs';
import { cityAll } from '../../src/data/index.js';   // v58.69: se audita todo lo generado, también los repetidos que no se ofrecen
import { hoursState, priceState } from '../../src/lib/estado.js';
import { compararFila, muestra, resumir, confirmadoSinFuente, esPrincipal, otraCiudad, posiblesRepetidos } from '../importador/verificar.mjs';
import { CITIES } from '../../src/data/cities.js';
import { elementoOsm } from '../importador/armar.mjs';
import { revisar } from '../importador/informe-datos.mjs';
import { metros } from '../importador/armar.mjs';
import { REVISADOS, REPETIDOS_REVISADOS } from '../importador/revisados.mjs';

const arg = (n, def) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : def; };
const lista = arg('lista', null);   // --lista archivo.txt: los nombres de los lugares principales de cada ciudad, para leerlos de corrido
const etapa = +arg('etapa', 1), raw = resolve(arg('raw', 'raw')), out = arg('out', null), hoy = arg('hoy', new Date().toISOString().slice(0, 10));
const pedidas = process.argv.slice(2).filter((a, i, v) => !a.startsWith('--') && !(v[i - 1] || '').startsWith('--'));
const { ALTAS } = await import(pathToFileURL(resolve(`scripts/dev/altas/etapa-${etapa}.mjs`)).href);
const leer = f => (existsSync(`${raw}/${f}`) ? JSON.parse(readFileSync(`${raw}/${f}`, 'utf8')) : null);
const pc = (n, d) => (d ? `${Math.round((100 * n) / d)} %` : '—');

await cargarTodo();
const nombresP = [];
const filas = [], detalle = [], revisados = [], tot = { lugares: 0, wd: 0, osm: 0, hor: { confirmado: 0, estimado: 0, sinDato: 0, total: 0 }, pre: { confirmado: 0, estimado: 0, sinDato: 0, total: 0 },
  phor: { confirmado: 0, estimado: 0, sinDato: 0, total: 0 }, ppre: { confirmado: 0, estimado: 0, sinDato: 0, total: 0 }, comp: 0, dif: 0, pcomp: 0, pdif: 0, mcomp: 0, mdif: 0, sinFuente: 0, sinVivo: 0, raros: 0 };

const NOMBRES = CITIES.map(c => c.name);   // todas las ciudades del catálogo, para ver si la descripción de un lugar nombra otra
for (const a of ALTAS) {
  const [id, nombre, , , , , tipo] = a, propias = [nombre, ...(a[8] || [])];
  if (pedidas.length && !pedidas.includes(id)) continue;
  const ruta = resolve('src/data/gen', id + '.js');
  if (!existsSync(ruta)) { filas.push(`| ${nombre} | sin archivo de lugares |`); continue; }
  const { GEN } = await import(pathToFileURL(ruta).href + '?t=' + Date.now());
  const items = new Map(cityAll(id).map(it => [it.id, it])), vf = leer(`${id}.vf.json`), osm = leer(`${id}.osm.json`) || {}, osmn = leer(`${id}.osmn.json`) || [];
  const nativos = new Map(osmn.map(e => [e.k, e]));
  const n = GEN.length, esWd = f => /^Q\d+$/.test(f[0]);
  const cuenta = () => ({ confirmado: 0, estimado: 0, sinDato: 0, total: 0 });
  const H = cuenta(), P = cuenta(), PH = cuenta(), PP = cuenta();
  const dif = [], difP = [], revis = [], rarezas = [], sinFuente = [];
  const listaC = [];
  let comp = 0, pcomp = 0;
  GEN.forEach((f, i) => {
    const it = items.get('wd-' + f[0]), principal = esPrincipal(i, n, tipo);
    if (principal) listaC.push(f[2]);
    if (!it) { rarezas.push(`${f[2]}: no está entre los lugares de la ciudad`); return; }
    const h = hoursState(it), p = priceState(it);
    if (h) { H[h] = (H[h] || 0) + 1; H.total++; if (principal) { PH[h] = (PH[h] || 0) + 1; PH.total++; } }
    if (p) { P[p] = (P[p] || 0) + 1; P.total++; if (principal) { PP[p] = (PP[p] || 0) + 1; PP.total++; } }
    for (const r of revisar(it)) { if (REVISADOS[f[0]]) revis.push([f, [r]]); else rarezas.push(`${f[2]}: ${r.texto}`); }   // (lo ya mirado va a «revisadas y conservadas»)
    const otras = otraCiudad(f[11], NOMBRES, propias);
    if (otras.length) { const texto = `la descripción nombra otra ciudad del catálogo (${otras.join(', ')}): «${f[11]}»`; if (REVISADOS[f[0]]) revis.push([f, [{ texto }]]); else rarezas.push(`${f[2]}: ${texto}`); }   // (si ya se miró, va a «revisadas y conservadas»)
    // lo «confirmado» tiene que tener su etiqueta de OpenStreetMap
    const tags = esWd(f) ? (elementoOsm(osm[f[0]]) || {}).t || {} : (nativos.get(f[0].replace(/^osm/, '')) || {}).t || {};
    for (const c of confirmadoSinFuente(f, tags)) sinFuente.push(`${f[2]} (${c})`);
    // contra la fuente
    if (esWd(f) && vf) {
      const d = compararFila(f, vf.q[f[0]] || null, { hoy });
      comp++; if (principal) pcomp++;
      if (d.length && REVISADOS[f[0]]) revis.push([f, d]);   // ya mirada: se deja, con su motivo (revisados.mjs)
      else if (d.length) { dif.push([f, d]); if (principal) difP.push([f, d]); }
    }
  });
  // posibles lugares repetidos (el mismo lugar cargado dos veces, de Wikidata y de OpenStreetMap): los mirados y conservados van a «revisadas y conservadas»
  const repes = [];
  for (const [x, y, d, motivo] of posiblesRepetidos(GEN)) {
    const clave = [x[0], y[0]].sort().join('|'), texto = `posible repetido: «${x[2]}» (${x[0]}) y «${y[2]}» (${y[0]}), ${motivo}`;
    if (REPETIDOS_REVISADOS[clave]) repes.push(`- ${nombre} · ${texto} → se deja: ${REPETIDOS_REVISADOS[clave]}`); else rarezas.push(texto);
  }
  const wd = GEN.filter(esWd), muest = muestra(wd, 10, id), mdif = vf ? muest.filter(f => compararFila(f, vf.q[f[0]] || null, { hoy }).length).length : 0;
  nombresP.push(`${nombre} (${tipo}, ${n}): ${listaC.join(' · ')}`);
  filas.push(`| ${nombre} | ${tipo} | ${n} (${wd.length} + ${n - wd.length}) | ${pc(PH.confirmado, PH.total)} / ${pc(PH.estimado, PH.total)} / ${pc(PH.sinDato, PH.total)} | ${pc(PP.confirmado, PP.total)} / ${pc(PP.estimado, PP.total)} / ${pc(PP.sinDato, PP.total)} | ${vf ? `${dif.length} de ${comp} (${difP.length} en principales)` : 'sin verificar'} | ${vf ? `${mdif} de ${muest.length}` : '—'} | ${sinFuente.length} | ${rarezas.length} |`);
  for (const [f, d] of dif) detalle.push(`- ${nombre} · ${f[2]} (${f[0]}): ${d.map(x => x.texto).join('; ')}`);
  revisados.push(...repes);
  for (const [f, d] of revis) revisados.push(`- ${nombre} · ${f[2]} (${f[0]}): ${d.map(x => x.texto).join('; ')} → se deja: ${REVISADOS[f[0]]}`);
  for (const x of sinFuente) detalle.push(`- ${nombre} · confirmado sin etiqueta: ${x}`);
  for (const x of rarezas) detalle.push(`- ${nombre} · para mirar: ${x}`);
  tot.lugares += n; tot.wd += wd.length; tot.osm += n - wd.length;
  for (const k of ['confirmado', 'estimado', 'sinDato', 'total']) { tot.hor[k] += H[k]; tot.pre[k] += P[k]; tot.phor[k] += PH[k]; tot.ppre[k] += PP[k]; }
  tot.comp += comp; tot.dif += dif.length; tot.pcomp += pcomp; tot.pdif += difP.length; tot.mcomp += vf ? muest.length : 0; tot.mdif += mdif; tot.sinFuente += sinFuente.length; tot.raros += rarezas.length; if (!vf) tot.sinVivo++;
}

const t = (o) => `${pc(o.confirmado, o.total)} confirmado / ${pc(o.estimado, o.total)} estimado / ${pc(o.sinDato, o.total)} sin dato (de ${o.total})`;
const md = [
  `# Auditoría de la Etapa ${etapa} (${hoy})`, '',
  `Ciudades auditadas: ${filas.length} · lugares: ${tot.lugares} (${tot.wd} de Wikidata y ${tot.osm} de OpenStreetMap).`, '',
  `**Horarios** (todos los lugares): ${t(tot.hor)}.  `, `**Horarios** (principales): ${t(tot.phor)}.  `,
  `**Precios de entrada** (todos los que llevan precio): ${t(tot.pre)}.  `, `**Precios de entrada** (principales): ${t(tot.ppre)}.`, '',
  tot.comp ? `**Contra Wikidata en vivo:** ${tot.comp} lugares comparados (coordenadas, nombre, fin de existencia, desambiguación): ${tot.dif} con alguna diferencia (${pc(tot.dif, tot.comp)}); entre los principales ${tot.pdif} de ${tot.pcomp} (${pc(tot.pdif, tot.pcomp)}).${tot.sinVivo ? ` Ciudades sin verificar: ${tot.sinVivo}.` : ''}` : `**Contra Wikidata en vivo:** todavía sin verificar (${tot.sinVivo} ciudades).`,
  tot.mcomp ? `**Muestra de 10 lugares al azar por ciudad:** ${tot.mdif} con diferencias de ${tot.mcomp} (tasa de error ${resumir([...Array(tot.mcomp)].map((_, i) => ({ ok: i >= tot.mdif }))).tasa} %).` : '',
  `**«Confirmado» sin la etiqueta que lo respalda:** ${tot.sinFuente} (tiene que ser 0).  `, `**Lugares con algo para mirar** (horario de madrugada, cierre antes de abrir, visita que no entra, precio roto, posible lugar repetido): ${tot.raros}.`, '',
  '| Ciudad | Clase | Lugares (Wikidata + OSM) | Horario de los principales: conf. / est. / sin dato | Precio de los principales: conf. / est. / sin dato | Difieren de Wikidata (todos) | Muestra de 10 con diferencias | Confirmado sin etiqueta | Para mirar |', '|---|---|---|---|---|---|---|---|---|', ...filas, '',
  '## Detalle (pendientes)', '', ...(detalle.length ? detalle : ['Nada pendiente.']), '',
  `## Revisadas y conservadas (${revisados.length})`, '', ...(revisados.length ? revisados : ['Ninguna.']), '',
].join('\n');
if (out) writeFileSync(out, md); else console.log(md);
if (lista) writeFileSync(lista, nombresP.join('\n') + '\n');
console.log(`\nauditadas ${filas.length} ciudades · ${tot.lugares} lugares · horarios principales ${t(tot.phor)} · difieren ${tot.dif}/${tot.comp} (más ${revisados.length} revisadas y conservadas) · muestra ${tot.mdif}/${tot.mcomp} · confirmado sin etiqueta ${tot.sinFuente} · para mirar ${tot.raros}${out ? ` · informe en ${out}` : ''}`);
