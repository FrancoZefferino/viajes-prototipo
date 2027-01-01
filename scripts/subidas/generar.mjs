// v58.61 · SUBIDAS: de las definiciones a mano (definiciones.mjs) y las estaciones de OpenStreetMap ya descargadas (raw/transporte/) a
// src/data/subidas.js y a un control por ciudad (scripts/subidas/controles/). No usa internet. Ver LEEME.md.
// Uso:  node scripts/subidas/generar.mjs --raw <carpeta raw>          → escribe los archivos y muestra el informe
//       node scripts/subidas/generar.mjs --raw <carpeta raw> --ver    → solo muestra el informe (no escribe)
// La carpeta raw sale de la rama importador-datos:  git fetch origin importador-datos && git archive FETCH_HEAD raw/transporte | tar -x -C /carpeta/vacia
import '../../tests/support/cargar-todo.mjs';   // deja cargadas las ciudades listas, con sus paseos
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITIES } from '../../src/data/cities.js';
import { cityAll } from '../../src/data/index.js';   // v58.69: también los lugares repetidos: un viaje guardado que usa uno de arriba tiene que seguir subiendo
import { distKm } from '../../src/lib/utils.js';
import { DEFINICIONES } from './definiciones.mjs';

// LO QUE SE ESTIMA (no se cambia sin el OK de Franco). Todo lo que sale de acá se guarda marcado como estimado y la app lo muestra así.
export const REGLA = {
  kmh: 16,            // velocidad media de un funicular o teleférico cuando el sitio oficial no dice cuánto tarda
  porParada: 2,       // minutos que suma cada estación intermedia (cambio o parada)
  minimo: 2,          // ningún viaje estimado dura menos
};
// Palabras de la descripción del catálogo que obligan a decidir a mano, en una ciudad con subidas, dónde queda el lugar (arriba, fuera o abajo)
export const DUDOSO = /^(montaña|cima|cumbre|glaciar|volcán|cueva|colina|pico|macizo|cerro|mirador|lago)\b/i;
// Y las que se listan de todo el catálogo para decidir las próximas ciudades (no cambia nada en la app)
export const DE_MONTANA = /^(montaña|cima|cumbre|glaciar|volcán|pico|macizo)\b/i;

const MEDIOS = ['funi', 'tele', 'tren'];
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const r6 = x => Math.round(x * 1e6) / 1e6;

// Una referencia a OpenStreetMap → { ll: [lat, lng], nombre, ruta, i }. «n123», «w123» o «r123» (una estación), o «r123:Nombre» (una parada de un recorrido)
export function resolver(ref, crudo) {
  const m = /^(r\d+):(.+)$/.exec(ref);
  if (m) {
    const ruta = (crudo.rutas || []).find(x => x.k === m[1]);
    if (!ruta) throw new Error(`no está el recorrido ${m[1]}`);
    const i = ruta.p.findIndex(p => p[2] === m[2]);
    if (i < 0) throw new Error(`el recorrido ${m[1]} no tiene una parada «${m[2]}»`);
    return { ll: [r6(ruta.p[i][0]), r6(ruta.p[i][1])], nombre: ruta.p[i][2], ruta: m[1], i };
  }
  const e = (crudo.est || []).find(x => x.k === ref);
  if (!e) throw new Error(`no está la estación ${ref}`);
  return { ll: [r6(e.lat), r6(e.lng)], nombre: (e.t && e.t.name) || '', ruta: null, i: -1 };
}
// Los puntos por los que pasa el viaje entre dos referencias: si las dos son paradas del mismo recorrido, las paradas intermedias; si no, `via`
function camino(a, b, via, crudo) {
  if (a.ruta && a.ruta === b.ruta && !via.length) {
    const p = crudo.rutas.find(x => x.k === a.ruta).p, [i, j] = a.i < b.i ? [a.i, b.i] : [b.i, a.i];
    const medio = p.slice(i + 1, j).map(q => [q[0], q[1]]);
    return a.i < b.i ? medio : medio.reverse();
  }
  return via.map(v => resolver(v, crudo).ll);
}
const largo = pts => pts.slice(1).reduce((s, p, i) => s + distKm({ lat: pts[i][0], lng: pts[i][1] }, { lat: p[0], lng: p[1] }), 0);

// Una ciudad: sus definiciones + lo descargado → lo que se guarda, con los avisos y los errores
export function armarCiudad(ciudad, def, crudo, items) {
  const errores = [], avisos = [], porId = new Map(items.map(it => [it.id, it]));
  const visto = new Map();   // id de lugar → dónde quedó (para que no esté dos veces)
  const anotar = (id, donde) => {
    if (!porId.has(id)) errores.push(`${ciudad}: «${id}» (${donde}) no está en el catálogo de la ciudad`);
    if (visto.has(id)) errores.push(`${ciudad}: «${id}» está dos veces (${visto.get(id)} y ${donde})`);
    visto.set(id, donde);
  };
  const subidas = [];
  for (const s of def.subidas || []) {
    try {
      if (!/^[a-z0-9-]+$/.test(s.id) || !s.id.startsWith(ciudad + '-')) throw new Error('el id tiene que empezar con la ciudad y un guion');
      if (!MEDIOS.includes(s.medio)) throw new Error(`medio desconocido: ${s.medio}`);
      if (!s.sitio || !FECHA.test(s.leido || '')) throw new Error('falta el sitio oficial o la fecha en que se leyó');
      const ab = resolver(s.abajo, crudo);
      let previo = ab, km = 0, paradasEnMedio = 0;
      const paradas = s.paradas.map(p => {
        const r = resolver(p.osm, crudo), medio = camino(previo, r, p.via || [], crudo);
        km += largo([previo.ll, ...medio, r.ll]); paradasEnMedio += medio.length;
        previo = r;
        if (p.min != null && !(Number.isInteger(p.min) && p.min > 0 && p.fuenteMin)) throw new Error(`«${p.nombre}»: los minutos van enteros y con su fuente`);
        return { def: p, n: p.nombre || r.nombre, ll: r.ll, km, enMedio: paradasEnMedio, min: p.min ?? null };
      });
      // minutos que el sitio no da: en proporción a la parada confirmada más cercana (primero las de más arriba); sin ninguna, por la fórmula
      paradas.forEach((p, k) => {
        if (p.min != null) return;
        const conf = [...paradas.slice(k + 1), ...paradas.slice(0, k).reverse()].find(x => x.def.min != null && x.km > 0);
        p.min = Math.max(REGLA.minimo, Math.round(conf ? conf.def.min * p.km / conf.km : p.km / REGLA.kmh * 60 + REGLA.porParada * p.enMedio));
        p.e = true;
      });
      for (const p of paradas) if (p.def.aprox) p.e = true;   // el sitio no da ese total exacto: se muestra como estimado
      for (let k = 1; k < paradas.length; k++) if (paradas[k].min <= paradas[k - 1].min) throw new Error(`«${paradas[k].n}» no puede tardar menos que la parada anterior`);
      const cierres = l => (l || []).map(c => {
        if (!FECHA.test(c.desde) || !FECHA.test(c.hasta) || c.hasta < c.desde || !c.nota) throw new Error(`cierre mal escrito: ${JSON.stringify(c)}`);
        return [c.desde, c.hasta, c.nota];
      });
      const precio = p => (p ? (() => { if (!p.texto || !/^https:\/\//.test(p.fuente || '')) throw new Error('un precio lleva su texto y la página oficial de donde salió'); return { t: p.texto }; })() : null);
      const lugares = {}; let principal = null;
      for (const l of s.lugares || []) {
        if (!(l.parada >= 0 && l.parada < paradas.length) || !l.motivo) throw new Error(`«${l.id}»: falta la parada o el motivo`);
        anotar(l.id, `arriba, ${s.id}`);
        if (l.pieMin != null && !(Number.isInteger(l.pieMin) && l.pieMin > 0 && l.fuentePie)) throw new Error(`«${l.id}»: los minutos a pie van enteros y con su fuente`);
        lugares[l.id] = l.pieMin != null ? [l.parada, l.pieMin] : [l.parada];
        if (l.principal) { if (principal) throw new Error('hay dos lugares principales'); principal = l.id; }
      }
      if (!principal) throw new Error('falta el lugar principal');
      if (porId.has(principal) && porId.get(principal).cat === 'paseo') throw new Error('el lugar principal no puede ser un paseo');
      const sem = (s.semanal || []).map(x => { if (!(x.dia >= 0 && x.dia <= 6) || !Array.isArray(x.meses) || !x.nota) throw new Error('cierre semanal mal escrito'); return [x.dia, x.meses, x.nota]; });
      if (s.hasta != null && !FECHA.test(s.hasta)) throw new Error('`hasta` va como AAAA-MM-DD');
      subidas.push({
        id: s.id, n: s.nombre, m: s.medio, como: s.como || null, ob: !!s.obligatoria, pr: principal,
        ab: ab.ll, abN: ab.nombre || null,
        p: paradas.map(p => ({ n: p.n, ll: p.ll, min: p.min, ...(p.e ? { e: 1 } : {}), ...(p.def.como ? { como: p.def.como } : {}), ...(p.def.tramo ? { tr: p.def.tramo } : {}),
          ...(p.def.precio ? { precio: precio(p.def.precio) } : {}), ...(p.def.cierres ? { cierres: cierres(p.def.cierres) } : {}) })),
        l: lugares, precio: precio(s.precio), cierres: cierres(s.cierres), ...(sem.length ? { sem } : {}),
        hasta: s.hasta || null, sitio: s.sitio, leido: s.leido, ...(s.todoElAnio ? { siempre: 1 } : {}),
      });
    } catch (e) { errores.push(`${ciudad} · ${s.id}: ${e.message}`); }
  }
  for (const f of def.fuera || []) { if (!f.motivo) errores.push(`${ciudad}: «${f.id}» (fuera) no tiene motivo`); anotar(f.id, 'fuera'); }
  for (const f of def.abajo || []) { if (!f.motivo) errores.push(`${ciudad}: «${f.id}» (abajo) no tiene motivo`); anotar(f.id, 'abajo'); }
  // casos dudosos: lo que el catálogo describe como montaña, mirador, lago… tiene que estar decidido a mano. Si no, no se genera nada
  for (const it of items) if (it.cat !== 'paseo' && DUDOSO.test(it.desc || '') && !visto.has(it.id)) errores.push(`${ciudad}: «${it.name}» (${it.id}, «${it.desc}») es un caso dudoso sin decidir: va en lugares, en fuera o en abajo, con su motivo`);
  // un lugar de arriba que el catálogo ubica lejos de su parada: se avisa (no frena)
  for (const s of subidas) for (const [id, v] of Object.entries(s.l)) {
    const it = porId.get(id); if (!it) continue;
    const d = distKm(it, { lat: s.p[v[0]].ll[0], lng: s.p[v[0]].ll[1] });
    if (d > 1 && v[1] == null) avisos.push(`${it.name}: está a ${d.toFixed(1)} km en línea recta de la parada «${s.p[v[0]].n}» (se camina)`);
  }
  return { subidas, fuera: (def.fuera || []).map(f => f.id), errores, avisos };
}

const cab = `// Subidas en funicular, teleférico y tren de montaña (v58.61). Archivo generado por scripts/subidas/generar.mjs. No se edita a mano: se cambian
// las definiciones (scripts/subidas/definiciones.mjs) y se genera de nuevo. Ver scripts/subidas/LEEME.md.
// Estaciones: © colaboradores de OpenStreetMap (ODbL). Minutos, precios y cierres: el sitio oficial de cada medio (\`sitio\`), leído el día \`leido\`.
// Por ciudad: s = sus subidas; f = lugares que el armado no elige nunca (cumbres, glaciares y casos dudosos).
// De cada subida: ab = estación de abajo [lat, lng] · p = paradas de abajo hacia arriba (min = minutos de viaje desde abajo; e: 1 = estimado) ·
// l = lugares de arriba: id → [índice de parada, minutos a pie desde la parada si el sitio oficial los da] · pr = el lugar principal ·
// ob = su lugar principal entra siempre al armado · precio (null = «se paga aparte, confirmalo») · cierres = [desde, hasta, nota] ·
// sem = cierres semanales [día (0 = domingo), meses, nota] · hasta = hasta qué fecha llega lo leído sobre cierres.
`;
export const textoDe = datos => `${cab}export const SUBIDAS = ${JSON.stringify(datos, null, 1).replace(/\[\n\s+(-?[\d.]+),\n\s+(-?[\d.]+)\n\s+\]/g, '[$1, $2]')};\n`;

function control(ciudad, nombre, r, def, items) {
  const porId = new Map(items.map(it => [it.id, it])), n = id => (porId.get(id) ? porId.get(id).name : id);
  const L = [`# ${nombre} · subidas (control generado; no se edita a mano)`, ''];
  for (const s of r.subidas) {
    const d = def.subidas.find(x => x.id === s.id);
    L.push(`## ${s.n} (${s.m})${s.ob ? ' · obligatoria' : ''}`, '', `- Se dice: «en ${s.como || s.n}». Sitio oficial: ${s.sitio}, leído el ${s.leido}.`,
      `- Estación de abajo: ${s.abN || '(sin nombre en OpenStreetMap)'} [${s.ab.join(', ')}] (${d.abajo})`);
    s.p.forEach((p, k) => L.push(`- Parada ${k}: ${p.n} [${p.ll.join(', ')}] (${d.paradas[k].osm}) · ${p.min} min desde abajo · ${p.e ? (d.paradas[k].aprox ? 'ESTIMADO (' + d.paradas[k].fuenteMin + ')' : 'ESTIMADO (el sitio no lo dice)') : d.paradas[k].fuenteMin}`));
    L.push(`- Precio: ${s.precio ? s.precio.t + ' · ' + d.precio.fuente : 'SIN DATO: la app dice «se paga aparte, confirmalo»'}`);
    s.p.forEach((p, k) => { if (p.precio) L.push(`  - hasta ${p.n}: ${p.precio.t}`); });
    L.push(`- Cierres: ${[...s.cierres.map(c => c[2]), ...(s.sem || []).map(c => c[2]), ...s.p.flatMap(p => (p.cierres || []).map(c => `${p.n}: ${c[2]}`))].join('; ') || (s.siempre ? 'ninguno (' + d.todoElAnio + ')' : 'SIN DATO confirmado')}${s.hasta ? ` · lo leído llega hasta el ${s.hasta}` : ''}`,
      '', '| Lugar de arriba | Parada | A pie desde la parada | Motivo |', '|---|---|---|---|');
    for (const l of d.lugares) {
      const it = porId.get(l.id), p = s.p[l.parada], km = it ? distKm(it, { lat: p.ll[0], lng: p.ll[1] }) * 1.3 : 0;
      L.push(`| ${n(l.id)}${l.principal ? ' (principal)' : ''} | ${p.n} | ${l.pieMin != null ? l.pieMin + ' min (' + l.fuentePie + ')' : '≈ ' + (km < 1 ? Math.round(km * 100) * 10 + ' m' : km.toFixed(1) + ' km') + ' (estimado)'} | ${l.motivo} |`);
    }
    L.push('');
  }
  if ((def.fuera || []).length) L.push('## Fuera del armado (siguen en el mapa)', '', ...def.fuera.map(f => `- ${n(f.id)}: ${f.motivo}`), '');
  if ((def.abajo || []).length) L.push('## Parecen de montaña y quedan como siempre', '', ...def.abajo.map(f => `- ${n(f.id)}: ${f.motivo}`), '');
  if (r.avisos.length) L.push('## Avisos', '', ...r.avisos.map(a => `- ${a}`), '');
  return L.join('\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const arg = n => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : null; };
  const RAW = arg('raw'), ver = process.argv.includes('--ver');
  if (!RAW) { console.error('Falta --raw <carpeta raw> (la de la rama importador-datos)'); process.exit(2); }
  const datos = {}, errores = [], controles = {};
  for (const ciudad of Object.keys(DEFINICIONES).sort()) {
    const c = CITIES.find(x => x.id === ciudad), f = `${RAW}/transporte/${ciudad}.json`;
    if (!c) { errores.push(`${ciudad}: no es una ciudad de la app`); continue; }
    if (!existsSync(f)) { errores.push(`${ciudad}: falta ${f}`); continue; }
    const items = cityAll(ciudad), r = armarCiudad(ciudad, DEFINICIONES[ciudad], JSON.parse(readFileSync(f, 'utf8')), items);
    errores.push(...r.errores);
    datos[ciudad] = { s: r.subidas, f: r.fuera };
    controles[ciudad] = control(ciudad, c.name, r, DEFINICIONES[ciudad], items);
    console.log(`${c.name}: ${r.subidas.length} subida(s), ${r.subidas.reduce((x, s) => x + Object.keys(s.l).length, 0)} lugar(es) arriba, ${r.fuera.length} fuera del armado`);
    for (const s of r.subidas) console.log(`  ${s.id}: ${s.p.map(p => `${p.n} ${p.min} min${p.e ? ' (estimado)' : ''}`).join(' · ')}${s.precio ? '' : ' · sin precio general'}`);
    for (const a of r.avisos) console.log(`  aviso: ${a}`);
  }
  // todo el catálogo: lo descrito como montaña, cima o glaciar en ciudades que todavía no tienen subidas (para decidir las próximas)
  const sosp = [];
  for (const c of CITIES.filter(x => x.ready && !DEFINICIONES[x.id])) for (const it of cityAll(c.id)) if (it.cat !== 'paseo' && DE_MONTANA.test(it.desc || '')) sosp.push(`| ${c.name} | ${it.name} | ${it.desc} |`);
  const textoSosp = ['# Lugares descritos como montaña, cima o glaciar en ciudades sin subidas cargadas (control generado)', '',
    'No cambia nada en la app: es la lista para decidir las próximas ciudades. Hoy el armado los trata como cualquier lugar.', '', `Son ${sosp.length}.`, '', '| Ciudad | Lugar | Descripción |', '|---|---|---|', ...sosp, ''].join('\n');
  console.log(`Catálogo: ${sosp.length} lugares descritos como montaña, cima o glaciar en ciudades sin subidas cargadas`);
  if (errores.length) { console.error('ERRORES (no se escribe nada):\n  ' + errores.join('\n  ')); process.exit(1); }
  if (!ver) {
    writeFileSync(fileURLToPath(new URL('../../src/data/subidas.js', import.meta.url)), textoDe(datos));
    const dir = fileURLToPath(new URL('./controles/', import.meta.url)); mkdirSync(dir, { recursive: true });
    for (const [c, t] of Object.entries(controles)) writeFileSync(dir + c + '.md', t);
    writeFileSync(dir + 'sospechosos.md', textoSosp);
    console.log('Escrito: src/data/subidas.js y scripts/subidas/controles/');
  }
}
