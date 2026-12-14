// Informe de datos por ciudad (v58.6). No usa internet: lee el catálogo tal como lo usa la app.
// Para cada ciudad dice cuántos horarios y precios están confirmados, estimados, sin dato o cargados a mano, de qué fuente y fecha son,
// qué lugares no tienen horario conocido y cuáles tienen algo raro que conviene mirar (horarios de madrugada, un cierre antes de la apertura,
// una visita que no entra en el horario del lugar, un precio con un valor roto). Sirve para revisar una ciudad nueva antes de abrirla a la gente.
//
// Uso:  node scripts/importador/informe-datos.mjs [--out informe-datos.md] [--fecha AAAA-MM-DD] [ciudad …]
//   sin nombres de ciudad: las 63 (o las que estén listas); con nombres: solo esas (por id o por nombre, con o sin tildes).
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { CITIES } from '../../src/data/cities.js';
import { cityItems } from '../../src/data/index.js';
import { cargarTodo } from '../ciudades-fuente.mjs';
import { FUENTES, CAMBIO } from '../../src/data/fuentes.js';
import { hoursState, resumenCiudad } from '../../src/lib/estado.js';
import { priceValid } from '../../src/lib/price.js';

const MADRUGADA = 6 * 60;   // antes de las 06:00 no abre nada salvo un parque (y 00:00 es «abierto todo el día»)
const aMin = s => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s ?? '')); return m ? +m[1] * 60 + +m[2] : NaN; };
const dmy = iso => iso.split('-').reverse().join('/');
const num = n => n.toLocaleString('es-UY');
const porc = (n, total) => (n > 0 && total > 0 ? `${Math.round((100 * n) / total)} %` : '—');
const sinTildes = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const porNombre = (a, b) => a.nombre.localeCompare(b.nombre, 'es');

// Qué tiene de raro un lugar del catálogo: lista de { codigo, texto } (vacía = nada raro). Un paseo a pie no tiene horario y un lugar que cargó la persona no es del catálogo.
export function revisar(it) {
  if (!it || it.mine || it.cat === 'paseo') return [];
  const out = [], o = aMin(it.open), c = aMin(it.close);
  if (Number.isFinite(o) && Number.isFinite(c)) {
    const horas = `${it.open}–${it.close}`;
    if ((o > 0 && o < MADRUGADA && it.cat !== 'parque') || c <= MADRUGADA) out.push({ codigo: 'madrugada', texto: `horario de madrugada (${horas})` });
    if (c <= o) out.push({ codigo: 'cierre', texto: `cierra (${it.close}) antes o a la hora en que abre (${it.open})` });
    else if (Number.isFinite(it.visit) && it.visit > c - o) out.push({ codigo: 'visita', texto: `la visita (${it.visit} min) no entra en su horario (${horas}, ${c - o} min)` });
  }
  const p = it.price;
  if (p != null && !priceValid(p)) {
    const que = typeof p === 'number' ? (Number.isNaN(p) ? 'no es un número' : p < 0 ? `es negativo (${p})` : 'es infinito')
      : typeof p === 'string' ? `es un texto («${p}»), no un número` : 'no es un número';
    out.push({ codigo: 'precio-invalido', texto: `el precio ${que}` });
  }
  return out;
}

// Todo lo que el informe dice de una ciudad. fuente: { fecha, origen } de data/fuentes.js, o null si no hay (no se inventa una fecha).
export function datosCiudad(id, items) {
  const c = CITIES.find(x => x.id === id), lista = items || [];
  const sinHorario = lista.filter(it => hoursState(it) === 'sinDato').map(it => ({ id: it.id, nombre: it.name })).sort(porNombre);
  const raros = [];
  for (const it of lista) for (const r of revisar(it)) raros.push({ id: it.id, nombre: it.name, codigo: r.codigo, texto: r.texto });
  return { id, nombre: c ? c.name : id, pais: c ? c.country : '', fuente: FUENTES[id] || null, cambio: CAMBIO[id] || null, resumen: resumenCiudad(lista), sinHorario, revisar: raros };
}

// Las ciudades listas del catálogo (o solo las pedidas), ordenadas por nombre
export function cargarCiudades(ids = null) {
  const listas = CITIES.filter(c => c.ready && (!ids || ids.includes(c.id)));
  return listas.map(c => datosCiudad(c.id, cityItems(c.id))).sort(porNombre);
}

const suma = (ciudades, campo, k) => ciudades.reduce((n, c) => n + c.resumen[campo][k], 0);

export function renderInforme(ciudades, { fecha = null } = {}) {
  const lugares = ciudades.reduce((n, c) => n + c.resumen.lugares, 0);
  const L = [];
  L.push('# Datos del catálogo por ciudad', '');
  L.push(`${fecha ? `Informe del ${dmy(fecha)} · ` : ''}${num(ciudades.length)} ciudades · ${num(lugares)} lugares con horario.`, '');
  L.push('**Cómo leerlo**', '');
  L.push('- Confirmado: viene de OpenStreetMap, o alguien lo verificó a mano contra la fuente oficial.');
  L.push('- Estimado: lo calculó el importador según el tipo de lugar (iglesia, museo, parque…). Es orientativo.');
  L.push('- Sin dato: no se sabe. El horario usa de 09:00 a 19:00 y el precio no se da por gratis.');
  L.push('- Manual: armado a mano en el código, sin fuente verificada.', '');

  const fila = (nombre, lug, h, p, fechaTxt) => `| ${nombre} | ${num(lug)} | ${[h.confirmado, h.estimado, h.sinDato, h.manual].map(n => porc(n, h.total)).join(' | ')} | ${[p.confirmado, p.estimado, p.sinDato, p.manual].map(n => porc(n, p.total)).join(' | ')} | ${fechaTxt} |`;
  L.push('## Resumen', '');
  L.push('| Ciudad | Lugares | Horario confirmado | Horario estimado | Horario sin dato | Horario manual | Precio confirmado | Precio estimado | Precio sin dato | Precio manual | Datos del |');
  L.push('| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |');
  for (const c of ciudades) L.push(fila(c.nombre, c.resumen.lugares, c.resumen.horario, c.resumen.precio, c.fuente ? dmy(c.fuente.fecha) : '—'));
  const tot = campo => ({ total: suma(ciudades, campo, 'total'), confirmado: suma(ciudades, campo, 'confirmado'), estimado: suma(ciudades, campo, 'estimado'), sinDato: suma(ciudades, campo, 'sinDato'), manual: suma(ciudades, campo, 'manual') });
  L.push(fila('**Total**', lugares, tot('horario'), tot('precio'), ''), '');

  for (const c of ciudades) {
    const h = c.resumen.horario, p = c.resumen.precio;
    L.push(`## ${c.nombre}`, '');
    const aMano = h.manual ? ` (${num(h.manual)} armados a mano, sin fuente verificada)` : '';   // lo armado a mano no viene de la fuente ni tiene fecha
    L.push(`${c.pais ? c.pais + ' · ' : ''}${c.fuente ? `Datos del ${dmy(c.fuente.fecha)} de ${c.fuente.origen}` : 'Sin fuente registrada'} · ${num(c.resumen.lugares)} lugares${aMano}`, '');
    const partes = (r, nombres) => nombres.filter(([k]) => r[k] > 0).map(([k, t]) => `${num(r[k])} ${t}`).join(' · ') || 'sin datos';
    const ESTADOS = [['confirmado', 'confirmado'], ['estimado', 'estimado'], ['sinDato', 'sin dato'], ['manual', 'manual']];
    L.push(`- Horario: ${partes(h, ESTADOS)}`);
    L.push(`- Precio: ${partes(p, ESTADOS)}`);
    if (c.cambio) L.push(`- Moneda: ${c.cambio.moneda} · Cambio usado para los precios estimados: 1 € = ${String(c.cambio.tasa).replace('.', ',')} ${c.cambio.moneda} (${c.cambio.fuente}, ${dmy(c.cambio.fecha)})`);
    if (c.sinHorario.length) L.push(`- Sin horario conocido (${c.sinHorario.length}): ${c.sinHorario.map(x => x.nombre).join(', ')}`);
    if (c.revisar.length) {
      L.push(`- Para revisar (${c.revisar.length}):`);
      for (const r of c.revisar) L.push(`  - ${r.id} «${r.nombre}»: ${r.texto} (${r.codigo})`);
    } else L.push('- Nada raro que revisar.');
    L.push('');
  }
  L.push('Se genera con `node scripts/importador/informe-datos.mjs [--out archivo.md] [--fecha AAAA-MM-DD] [ciudad …]`.', '');
  return L.join('\n');
}

/* ---------------- el comando ---------------- */
async function main(argv) {
  await cargarTodo();   // v58.8: las ciudades se registran a pedido; el informe las mira todas
  const falla = msg => { console.error(msg); process.exit(1); };
  let out = 'informe-datos.md', fecha = new Date().toISOString().slice(0, 10);
  const pedidas = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out') out = argv[++i] || falla('Falta el nombre del archivo después de --out.');
    else if (argv[i] === '--fecha') fecha = argv[++i] || falla('Falta la fecha después de --fecha.');
    else pedidas.push(argv[i]);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || Number.isNaN(Date.parse(fecha))) falla(`La fecha tiene que ser AAAA-MM-DD (por ejemplo 2026-12-13): «${fecha}».`);
  const listas = CITIES.filter(c => c.ready);
  const ids = pedidas.map(p => { const c = listas.find(x => sinTildes(x.id) === sinTildes(p) || sinTildes(x.name) === sinTildes(p)); return c ? c.id : falla(`Ciudad desconocida: «${p}». Ciudades listas: ${listas.map(c => c.id).join(', ')}.`); });
  const ciudades = cargarCiudades(ids.length ? ids : null);
  writeFileSync(out, renderInforme(ciudades, { fecha }));
  console.log(`Informe escrito en ${out}: ${ciudades.length} ciudades, ${num(ciudades.reduce((n, c) => n + c.resumen.lugares, 0))} lugares.`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main(process.argv.slice(2));
