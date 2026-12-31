// v58.21 · Paseos a pie generados (src/data/paseos/<ciudad>.js): cómo entran a los datos de cada ciudad y qué tienen que cumplir.
// Primera parte: la cañería (scripts/ciudades-fuente.mjs suma los generados a los escritos a mano).
// Segunda parte: los paseos reales. Cada archivo generado se vuelve a controlar acá, sin lo crudo (que vive en la rama de datos): si alguien toca
// a mano un paseo, su registro o un límite, esta prueba lo dice. Y para saber que el control controla, se lo prueba con copias rotas a propósito.
import { t, done } from './fakeenv.mjs';
import { mkdtempSync, writeFileSync, rmSync, readdirSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MANUALES } from '../../src/data/manuales.js';
const F = await import('../../scripts/ciudades-fuente.mjs');

// ---------- la cañería ----------
const dir = mkdtempSync(join(tmpdir(), 'paseos-'));
const PASEO = { id: 'w-pruebaciudad-uno', name: 'Paseo de prueba', km: 1.2, visit: 30, desc: 'd', tip: 't', desde: 'A', hasta: 'B', fuentes: [],
  path: [[1, 1], [1, 1.005], [1, 1.01]], traza: [[1, 1], [1, 1.002], [1, 1.005], [1, 1.008], [1, 1.01]] };
writeFileSync(join(dir, 'pruebaciudad.js'), `export const PASEOS = ${JSON.stringify([PASEO])};\n`);
writeFileSync(join(dir, 'londres.js'), `export const PASEOS = ${JSON.stringify([{ ...PASEO, id: 'w-londres-prueba' }])};\n`);
writeFileSync(join(dir, 'rota.js'), 'export const PASEOS = [ esto no es JavaScript ;\n');
writeFileSync(join(dir, 'sinlista.js'), 'export const OTRA = 1;\n');

t(typeof F.paseosGenerados === 'function', 'ciudades-fuente.mjs exporta paseosGenerados(id)');
const pg = F.paseosGenerados || (async () => undefined);
const gen = await pg('pruebaciudad', dir);
t(Array.isArray(gen) && gen.length === 1 && gen[0].id === 'w-pruebaciudad-uno' && gen[0].traza.length === 5, 'paseosGenerados lee los paseos del archivo de la ciudad', gen);
const nada = await pg('ciudadsinarchivo', dir);
t(Array.isArray(nada) && nada.length === 0, 'una ciudad sin archivo de paseos devuelve una lista vacía', nada);
let tiro = null; try { await pg('rota', dir); } catch (e) { tiro = e; }
t(tiro instanceof SyntaxError, 'un archivo de paseos roto NO se traga: tira el error (si no, una ciudad se quedaría sin paseos sin que nadie se entere)', tiro && String(tiro).slice(0, 80));
tiro = null; try { await pg('sinlista', dir); } catch (e) { tiro = e; }
t(tiro && /PASEOS/.test(String(tiro.message)), 'un archivo que no exporta la lista PASEOS también tira un error claro', tiro && String(tiro.message));

// rawOf: lo escrito a mano primero y lo generado después (así los ids de siempre conservan su orden)
// v58.39: ya no queda ningún paseo escrito a mano en el repositorio; el orden «a mano primero, generados después» se prueba con uno de muestra.
const MUESTRA = { id: 'w-l-muestra', name: 'Paseo escrito a mano de muestra', km: 1, visit: 30, desc: 'x', tip: 'x', path: [[51.5, -0.12], [51.51, -0.12]] };
const vacio = mkdtempSync(join(tmpdir(), 'belanco-vacio-'));
const antes = MANUALES.londres.walks;
MANUALES.londres.walks = [MUESTRA];
const hoy = await F.rawOf('londres', { paseos: vacio });
t(JSON.stringify(hoy.walks) === JSON.stringify([MUESTRA]), 'Londres, sin paseos generados: rawOf devuelve los paseos escritos a mano, como siempre', hoy.walks.length);
const con = await F.rawOf('londres', { paseos: dir });
t(con.walks.length === 2 && con.walks[1].id === 'w-londres-prueba' && con.walks[0].id === MUESTRA.id,
  'con un archivo de paseos generados: van DESPUÉS de los escritos a mano', con.walks.map(w => w.id));
MANUALES.londres.walks = antes;
rmSync(vacio, { recursive: true, force: true });
const SIN_MANO = ['paris', 'roma', 'madrid', 'barcelona', 'lisboa', 'berlin', 'munich', 'londres', 'praga', 'viena'];
t(SIN_MANO.every(c => MANUALES[c].walks.length === 0) && Object.values(MANUALES).every(m => m.walks.length === 0), 'v58.22 a v58.39: ninguna ciudad tiene paseos escritos a mano (los 72 pasaron a generados, con el mismo id)', Object.entries(MANUALES).filter(([, m]) => m.walks.length).map(([c, m]) => c + ':' + m.walks.length));
t(JSON.stringify(con.mano) === JSON.stringify(hoy.mano) && con.gen === hoy.gen, '…y los lugares de la ciudad no cambian');
const sola = await F.rawOf('pruebaciudad', { paseos: dir });
t(sola.mano.length === 0 && sola.gen.length === 0 && sola.walks.length === 1, 'una ciudad sin nada escrito a mano recibe igual sus paseos generados', [sola.mano.length, sola.gen.length, sola.walks.length]);
rmSync(dir, { recursive: true, force: true });

// =====================================================================================================================================
// ---------- segunda parte: los paseos reales ----------
const { controlar } = await import('../../scripts/paseos/controles.mjs');
const { CITIES, getCity } = await import('../../src/data/cities.js');
await F.cargarTodo();
const D = await import('../../src/data/index.js');
const RAIZ = new URL('../../', import.meta.url);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const copia = o => JSON.parse(JSON.stringify(o));
const listar = (rel, ext) => readdirSync(new URL(rel, RAIZ)).filter(f => f.endsWith(ext)).map(f => f.slice(0, -ext.length)).sort();

// Qué ciudades tienen paseos generados. Las 8 de la v58.21, con su cantidad (si una versión posterior cambia un paseo de estas, se actualiza acá a conciencia).
const V5821 = { atenas: 3, budapest: 3, dubrovnik: 2, florencia: 4, hallstatt: 1, oporto: 3, oslo: 4, sevilla: 3 };
const CON = listar('src/data/paseos/', '.js'), REGS = listar('scripts/paseos/controles/', '.json');
t(eq(CON, REGS), 'cada ciudad con paseos generados tiene su registro de controles, y no hay registros sueltos', [CON.filter(c => !REGS.includes(c)), REGS.filter(c => !CON.includes(c))]);
t(CON.every(c => CITIES.some(x => x.id === c && x.ready)), 'todo archivo de paseos es de una ciudad lista del catálogo', CON.filter(c => !CITIES.some(x => x.id === c && x.ready)));
const PASEOS = {}, REG = {};
for (const c of CON) { PASEOS[c] = await F.paseosGenerados(c); REG[c] = JSON.parse(readFileSync(new URL(`scripts/paseos/controles/${c}.json`, RAIZ), 'utf8')); }
t(Object.entries(V5821).every(([c, n]) => (PASEOS[c] || []).length === n), 'v58.21: Atenas 3, Budapest 3, Dubrovnik 2, Florencia 4, Hallstatt 1, Oporto 3, Oslo 4 y Sevilla 3 paseos generados (23)', Object.fromEntries(CON.map(c => [c, PASEOS[c].length])));
t(CON.every(c => REG[c].ciudad === c && eq(Object.keys(REG[c].paseos), PASEOS[c].map(p => p.id))), 'el registro de cada ciudad nombra exactamente los paseos de su archivo, en el mismo orden', CON.filter(c => !eq(Object.keys(REG[c].paseos), PASEOS[c].map(p => p.id))));
const GENERADOS = new Set(CON.flatMap(c => PASEOS[c].map(p => p.id)));
// v58.22: los 13 paseos de París y los 8 de Roma (de los 72 «de siempre», escritos a mano hasta la v58.21) se revisaron con el método nuevo. Conservan
// su id y su orden —los viajes guardados apuntan a ellos— y lo declaran con deSiempre: true. Los ids de siempre son los de la base de la v58.7.
const V587 = JSON.parse(readFileSync(new URL('tests/unit/fixtures/ids-v587.json', RAIZ), 'utf8'));
const DE_SIEMPRE = { paris: ['w-sena', 'w-trocadero', 'w-montmartre', 'w-islas', 'w-pasajes', 'w-marais', 'w-puentes', 'w-latino', 'w-vendome', 'w-canal', 'w-champs', 'w-eje', 'w-coulee'],
  roma: ['w-r-centro', 'w-r-antigua', 'w-r-trastevere', 'w-r-vaticano', 'w-r-villa', 'w-r-gianicolo', 'w-r-aventino', 'w-r-monti'],
  venecia: ['w-v-rialto', 'w-v-dorsoduro', 'w-v-cannaregio', 'w-v-castello', 'w-v-frari'],   // v58.25: Venecia (5)
  madrid: ['w-m-austrias', 'w-m-granvia', 'w-m-arte', 'w-m-retiro', 'w-m-latina', 'w-m-debod'],   // v58.37: Madrid (6), Barcelona (6) y Lisboa (5)
  barcelona: ['w-b-gotico', 'w-b-rambla', 'w-b-born', 'w-b-modernista', 'w-b-mar', 'w-b-montjuic'],
  lisboa: ['w-li-alfama', 'w-li-baixa', 'w-li-belem', 'w-li-bairro', 'w-li-tejo'],
  berlin: ['w-be-linden', 'w-be-muro', 'w-be-eastside', 'w-be-mitte', 'w-be-tiergarten', 'w-be-gendarmen'],   // v58.38: Berlín (6) y Múnich (5)
  munich: ['w-mu-altstadt', 'w-mu-residenz', 'w-mu-englischer', 'w-mu-kunstareal', 'w-mu-isar'],
  londres: ['w-l-westminster', 'w-l-southbank', 'w-l-soho', 'w-l-city', 'w-l-hyde', 'w-l-canal', 'w-l-greenwich', 'w-l-nottinghill'],   // v58.39: Londres (8), Praga (5) y Viena (5)
  praga: ['w-p-real', 'w-p-josefov', 'w-p-petrin', 'w-p-nove', 'w-p-rio'],
  viena: ['w-vi-ring', 'w-vi-centro', 'w-vi-naschmarkt', 'w-vi-schonbrunn', 'w-vi-belvedere'] };
t(Object.entries(DE_SIEMPRE).every(([c, ids]) => eq((PASEOS[c] || []).map(p => p.id), ids)), 'v58.22 a v58.39: París tiene sus 13 paseos de siempre, Roma 8, Venecia 5, Madrid 6, Barcelona 6, Lisboa 5, Berlín 6, Múnich 5, Londres 8, Praga 5 y Viena 5, generados, con el mismo id y en el mismo orden',
  Object.fromEntries(Object.keys(DE_SIEMPRE).map(c => [c, (PASEOS[c] || []).map(p => p.id)])));
t(Object.entries(DE_SIEMPRE).every(([c, ids]) => eq(V587[c].filter(id => /^w-/.test(id)), ids)), '…que son exactamente los paseos de esas ciudades en la base de la v58.7 (ninguno se perdió ni cambió de lugar)',
  Object.fromEntries(Object.keys(DE_SIEMPRE).map(c => [c, V587[c].filter(id => /^w-/.test(id))])));
{
  // deSiempre es lo único que deja pasar un id sin el nombre de la ciudad (controles.mjs): acá se cierra del todo. Lo lleva un paseo generado
  // si y solo si su id ya era un paseo DE ESA MISMA CIUDAD en la base de la v58.7 (no alcanza con que el id exista en otra ciudad).
  const malDeSiempre = porCiudad => Object.entries(porCiudad).flatMap(([c, ps]) => { const deBase = new Set((V587[c] || []).filter(id => /^w-/.test(id)));
    return ps.filter(p => (p.deSiempre === true) !== deBase.has(p.id) || ('deSiempre' in p && p.deSiempre !== true)).map(p => c + ':' + p.id); });
  const real = Object.fromEntries(CON.map(c => [c, PASEOS[c]])), mal = malDeSiempre(real);
  t(mal.length === 0 && CON.flatMap(c => PASEOS[c]).filter(p => p.deSiempre === true).length === 72, 'deSiempre: true lo llevan los 72 paseos generados cuyo id ya era un paseo de su misma ciudad en la v58.7, y ningún otro', mal);
  // roturas a propósito: un paseo de Oslo con un id viejo de Londres, uno nuevo de París que se declara «de siempre», uno de siempre que no lo declara, y un valor que no es true
  const rota = f => { const x = JSON.parse(JSON.stringify(real)); f(x); return malDeSiempre(x); };
  t(eq(rota(x => { x.oslo[0].id = 'w-l-hyde'; x.oslo[0].deSiempre = true; }), ['oslo:w-l-hyde']), '…un paseo de otra ciudad no puede usar un id de siempre ajeno (Oslo con «w-l-hyde», que es de Londres)', rota(x => { x.oslo[0].id = 'w-l-hyde'; x.oslo[0].deSiempre = true; }));
  t(eq(rota(x => { x.paris.push({ id: 'w-paris-nuevo', deSiempre: true }); }), ['paris:w-paris-nuevo']), '…un paseo nuevo no puede declararse «de siempre»', rota(x => { x.paris.push({ id: 'w-paris-nuevo', deSiempre: true }); }));
  t(eq(rota(x => { delete x.roma[0].deSiempre; }), ['roma:' + real.roma[0].id]) && eq(rota(x => { x.roma[1].deSiempre = 'si'; }), ['roma:' + real.roma[1].id]), '…y uno de siempre tiene que declararlo, con true', [rota(x => { delete x.roma[0].deSiempre; }), rota(x => { x.roma[1].deSiempre = 'si'; })]);
}

// --- cuentas propias de esta prueba (no las del generador): largo por la fórmula del círculo máximo y minutos por la fórmula del diseño
const RAD = Math.PI / 180;
const hav = (a, b) => 12742 * Math.asin(Math.sqrt(Math.sin((b[0] - a[0]) * RAD / 2) ** 2 + Math.cos(a[0] * RAD) * Math.cos(b[0] * RAD) * Math.sin((b[1] - a[1]) * RAD / 2) ** 2));
const largoKm = pts => pts.slice(1).reduce((s, p, i) => s + hav(pts[i], p), 0);
const minutosDe = (km, wf) => Math.max(10, Math.round(km / 2.3 * 60 * wf / 5) * 5);   // 2,3 km/h por el factor de cuestas, de a 5 y nunca menos de 10
const esPunto = p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
const mismo = (a, b) => a[0] === b[0] && a[1] === b[1];
const TEXTOS = ['id', 'name', 'desc', 'tip', 'desde', 'hasta'], CAMPOS = [...TEXTOS, 'km', 'visit', 'fuentes', 'path', 'traza', 'wiki', 'dir', 'deSiempre'];

// revisar(paseo, entorno) → lista de problemas (vacía si está bien). entorno: { ciudad, wf, reg, otros, idsUsados }
//   reg: lo que el registro de controles guarda de ese paseo · otros: los paseos anteriores de su ciudad · idsUsados: todos los demás ids del catálogo
function revisar(p, { ciudad, wf, reg, otros, idsUsados }) {
  const m = [];
  // campos y tipos
  for (const k of TEXTOS) if (typeof p[k] !== 'string' || !p[k].trim()) m.push(`campo ${k}: falta o no es un texto`);
  for (const k of ['km', 'visit']) if (typeof p[k] !== 'number' || !Number.isFinite(p[k]) || p[k] <= 0) m.push(`campo ${k}: falta o no es un número`);
  if (!Number.isInteger(p.visit)) m.push('campo visit: no es un número entero de minutos');
  if (!Array.isArray(p.fuentes) || p.fuentes.some(x => typeof x !== 'string')) m.push('campo fuentes: no es una lista de textos');
  if ('wiki' in p && (typeof p.wiki !== 'string' || !p.wiki.trim())) m.push('campo wiki: está y no es un texto');
  const sobran = Object.keys(p).filter(k => !CAMPOS.includes(k));
  if (sobran.length) m.push('campos de más: ' + sobran.join(', '));
  if (!Array.isArray(p.traza) || p.traza.length < 2 || !p.traza.every(esPunto) || !Array.isArray(p.path) || !p.path.length || !p.path.every(esPunto)) { m.push('traza o resumen: no son listas de puntos'); return m; }
  // km = largo de la traza (±1 %: la app mide en un plano local y esta prueba, sobre la esfera) · minutos = fórmula
  const km = largoKm(p.traza);
  if (!(Math.abs(p.km - km) <= km * 0.01)) m.push(`km: dice ${p.km} y la traza mide ${km.toFixed(3)}`);
  if (p.visit !== minutosDe(p.km, wf)) m.push(`minutos: dice ${p.visit} y la fórmula da ${minutosDe(p.km, wf)}`);
  // resumen: de 3 a 12 puntos, que son puntos de la traza, en orden y con los mismos extremos
  if (p.path.length < 3 || p.path.length > 12) m.push(`resumen: ${p.path.length} puntos (de 3 a 12)`);
  let desde = 0, enOrden = true;
  for (const q of p.path) { const i = p.traza.findIndex((x, k) => k >= desde && mismo(x, q)); if (i < 0) { enOrden = false; break; } desde = i + 1; }
  if (!enOrden) m.push('resumen: tiene un punto que no es de la traza, o están en otro orden');
  if (!mismo(p.path[0], p.traza[0]) || !mismo(p.path[p.path.length - 1], p.traza[p.traza.length - 1])) m.push('resumen: no empieza o no termina donde la traza');
  // el registro y los controles, vueltos a correr con lo que el registro guardó (anclas, lugares nombrados y la distancia que informó el servicio de rutas)
  if (!reg || !Array.isArray(reg.anclas) || !Array.isArray(reg.nombrados) || !reg.ruta) { m.push('registro: el paseo no figura (o figura incompleto) en el registro de controles de su ciudad'); return m; }
  const r = controlar(p, { ciudad: { id: ciudad, walkFactor: wf }, anclas: reg.anclas, nombrados: reg.nombrados, otros, idsUsados, ruta: { code: 'Ok', distance: reg.ruta.distanciaM } });
  m.push(...r.fallas.map(x => 'control: ' + x));
  if (!eq(r.avisos, reg.avisos)) m.push('avisos: los controles de hoy dan ' + JSON.stringify(r.avisos) + ' y el registro guarda ' + JSON.stringify(reg.avisos));
  // lo único que acá no se puede volver a mirar es el título de Wikipedia (hace falta lo bajado); todo lo demás se controló
  if (!eq(r.valores.salteados, 'wiki' in p ? ['wiki'] : [])) m.push('controles salteados: ' + r.valores.salteados.join(', '));
  const { salteados: _a, ...hoy } = r.valores, { salteados: _b, ...guardado } = reg.valores || {};
  if (!r.fallas.length && !eq(hoy, guardado)) m.push('valores: los que dan los controles hoy no son los que guarda el registro (' + Object.keys(hoy).filter(k => !eq(hoy[k], guardado[k])).join(', ') + ')');
  return m;
}
const TODOS_LOS_IDS = CITIES.filter(c => c.ready).flatMap(c => D.cityItems(c.id).map(i => i.id));
const entorno = (c, p) => ({ ciudad: c, wf: getCity(c).walkFactor || 1, reg: REG[c].paseos[p.id], otros: PASEOS[c].slice(0, PASEOS[c].indexOf(p)).map(o => ({ id: o.id, traza: o.traza })),
  idsUsados: new Set(TODOS_LOS_IDS.filter(id => id !== p.id)) });

// --- cada paseo real
for (const c of CON) for (const p of PASEOS[c]) {
  const m = revisar(p, entorno(c, p));
  t(m.length === 0, `${p.id}: campos, km, minutos, resumen y todos los controles (${p.km} km, ${p.visit} min, ${p.traza.length} puntos)`, m.slice(0, 4));
}

// --- cada paseo, contra lo que escribió una persona (su definición) y contra las fuentes que citan sus hechos.
// Si alguien cambia un texto en la definición y no genera de nuevo, o toca a mano el texto generado o sus fuentes, esta prueba lo dice.
const { REFERENCIAS } = await import('../../scripts/paseos/controles.mjs');
const DEFS = {};
for (const c of CON) DEFS[c] = (await import(`../../scripts/paseos/definiciones/${c}.mjs`)).default;
const FUENTE = { osm: 'OpenStreetMap', wikidata: 'Wikidata', wikivoyage: 'Wikivoyage' };
// contraDefinicion(paseo, definición, registro) → lista de problemas (vacía si está bien)
function contraDefinicion(p, def, reg) {
  if (!def) return ['definición: el paseo no tiene definición en scripts/paseos/definiciones'];
  const m = [], nada = v => (v == null ? null : v);
  const escrito = { name: def.nombre, desc: def.desc, tip: def.tip, desde: def.desde, hasta: def.hasta, dir: def.dir, deSiempre: def.deSiempre, wiki: def.wiki ? String(def.wiki).trim().replace(/ /g, '_') : null };
  for (const [k, v] of Object.entries(escrito)) if (nada(p[k]) !== nada(v)) m.push(`definición: «${k}» no es lo que dice la definición (se cambia la definición y se genera de nuevo)`);
  if (!reg || !Array.isArray(reg.hechos) || !reg.hechos.length) { m.push('hechos: el registro no guarda los hechos del paseo'); return m; }
  if (!eq(reg.anclas.map(a => a.ref), def.anclas)) m.push('definición: las anclas del registro no son las de la definición');
  if (!eq(reg.nombrados.map(a => a.ref), def.nombra)) m.push('definición: los lugares nombrados del registro no son los de la definición');
  if (!eq(reg.hechos, def.hechos)) m.push('definición: los hechos del registro no son los de la definición');
  const citadas = reg.hechos.map(h => (h && typeof h.dato === 'string' && h.dato.trim() ? FUENTE[String(h.fuente).split(':')[0]] : undefined));
  if (citadas.includes(undefined)) m.push('hechos: hay un hecho vacío o con una fuente que no es osm:…, wikidata:… ni wikivoyage:…');
  const fuentes = REFERENCIAS.filter(r => citadas.includes(r));
  if (!eq(p.fuentes, fuentes)) m.push(`fuentes: el paseo dice [${p.fuentes}] y sus hechos citan [${fuentes}] (OpenStreetMap se nombra siempre)`);
  if (def.refs != null && !eq([...def.refs].sort(), [...fuentes].sort())) m.push(`fuentes: la definición dice [${def.refs}] y sus hechos citan [${fuentes}]`);
  return m;
}
const defDe = (c, id) => DEFS[c].find(d => d.id === id);
t(CON.every(c => eq(DEFS[c].map(d => d.id).filter(id => !(id in (REG[c].descartados || {}))), PASEOS[c].map(p => p.id))),
  'los paseos de cada ciudad son los de su definición, en el mismo orden (menos los descartados, que el registro nombra)', CON.filter(c => !eq(DEFS[c].map(d => d.id).filter(id => !(id in (REG[c].descartados || {}))), PASEOS[c].map(p => p.id))));
{
  const mal = CON.flatMap(c => PASEOS[c].map(p => [p.id, contraDefinicion(p, defDe(c, p.id), REG[c].paseos[p.id])])).filter(x => x[1].length);
  t(mal.length === 0, `los ${GENERADOS.size} paseos generados dicen lo que dice su definición (nombre, textos, puntas, sentido, id de siempre, Wikipedia, anclas, lugares y hechos) y nombran las fuentes que citan sus hechos`, mal.slice(0, 6));
}
{
  const c = 'oslo', id = 'w-oslo-akerselva', real = PASEOS.oslo.find(p => p.id === id);
  const rota = (nombre, espera, cambio) => {
    const p = copia(real), def = copia(defDe(c, id)), reg = copia(REG[c].paseos[id]);
    cambio(p, def, reg);
    const m = contraDefinicion(p, def, reg);
    t(m.some(x => espera.test(x)), `control del control: ${nombre} → lo detecta`, m.slice(0, 3));
  };
  rota('un consejo cambiado en la definición sin generar de nuevo', /^definición: «tip»/, (p, def) => { def.tip += ' Otra frase.'; });
  rota('una descripción tocada a mano en el paseo generado', /^definición: «desc»/, p => { p.desc = p.desc.replace('río', 'arroyo'); });
  rota('un nombre cambiado en la definición sin generar de nuevo', /^definición: «name»/, (p, def) => { def.nombre += ' (nuevo)'; });
  rota('un principio cambiado a mano', /^definición: «desde»/, p => { p.desde = 'Otro lugar'; });
  rota('el sentido recomendado sacado a mano', /^definición: «dir»/, p => { delete p.dir; });
  rota('otro artículo de Wikipedia', /^definición: «wiki»/, p => { p.wiki = 'Oslo'; });
  rota('un ancla cambiada en la definición sin pedir el recorrido de nuevo', /^definición: las anclas/, (p, def) => { def.anclas[2] = 'osm:w1@0.5'; });
  rota('un lugar nombrado de más en la definición', /^definición: los lugares nombrados/, (p, def) => { def.nombra.push('wd:Q1'); });
  rota('un hecho cambiado en la definición sin generar de nuevo', /^definición: los hechos/, (p, def) => { def.hechos[0].dato += ' y algo más'; });
  rota('una fuente de más en el paseo (Wikidata, sin ningún hecho que la cite)', /^fuentes: el paseo dice/, (p, def, reg) => { reg.hechos = reg.hechos.filter(h => !/^wikidata:/.test(h.fuente)); def.hechos = copia(reg.hechos); });
  rota('una fuente de menos en el paseo', /^fuentes: el paseo dice/, p => { p.fuentes = ['Wikivoyage']; });
  rota('un hecho con una fuente que no existe (Komoot)', /^hechos: hay un hecho/, (p, def, reg) => { reg.hechos[0].fuente = 'komoot:123'; def.hechos = copia(reg.hechos); });
  const sinDef = contraDefinicion(real, defDe(c, 'w-oslo-no-existe'), REG[c].paseos[id]);
  t(sinDef.some(x => /^definición: el paseo no tiene/.test(x)), 'control del control: un paseo sin definición → lo detecta', sinDef);
}

const repetidos = [...GENERADOS].filter(id => TODOS_LOS_IDS.filter(x => x === id).length !== 1);
t(repetidos.length === 0, 'cada paseo generado aparece una sola vez en todo el catálogo (ningún id repetido, ninguno sin armar)', repetidos);

// --- el control controla: el mismo revisar(), sobre copias rotas a propósito de un paseo real, tiene que decir qué está mal
{
  const c = 'oslo', real = PASEOS.oslo.find(p => p.id === 'w-oslo-akerselva');
  t(!!real && real.traza.length >= 20 && real.wiki && revisar(real, entorno(c, real)).length === 0, 'control del control: el paseo de muestra (Akerselva, Oslo) existe, es largo y está bien');
  const rota = (nombre, espera, cambio) => {
    const p = copia(real), e = entorno(c, real); e.reg = copia(e.reg);
    const q = cambio(p, e) || p, m = revisar(q, e);
    t(m.some(x => espera.test(x)), `control del control: ${nombre} → lo detecta`, m.slice(0, 3));
  };
  const corrido = (a, metros) => ({ ...a, lat: a.lat + metros / 111000 });
  rota('km escrito a mano (5 % más)', /^km:/, p => { p.km = +(p.km * 1.05).toFixed(2); });
  rota('minutos escritos a mano', /^minutos:/, p => { p.visit += 5; });
  rota('minutos con decimales', /^campo visit/, p => { p.visit += 0.5; });
  rota('sin descripción', /^campo desc/, p => { delete p.desc; });
  rota('un campo que nadie pidió', /^campos de más: precio/, p => { p.precio = 10; });
  rota('fuentes que no es una lista', /^campo fuentes/, p => { p.fuentes = 'Wikivoyage'; });
  rota('una fuente que no es de las permitidas', /^control: fuentes/, p => { p.fuentes = ['Komoot']; });
  rota('traza que no es una lista de puntos', /^traza o resumen/, p => { p.traza[3] = [59.9]; });
  rota('resumen con un punto que no es de la traza', /^resumen: tiene un punto/, p => { p.path[1] = [p.path[1][0] + 0.001, p.path[1][1]]; });
  rota('resumen en otro orden', /^resumen: tiene un punto/, p => { [p.path[1], p.path[2]] = [p.path[2], p.path[1]]; });
  rota('resumen de 14 puntos', /^resumen: 14 puntos/, p => { p.path = [...p.traza.slice(0, 13), p.traza[p.traza.length - 1]]; });
  rota('resumen de 2 puntos', /^resumen: 2 puntos/, p => { p.path = [p.traza[0], p.traza[p.traza.length - 1]]; });
  rota('resumen que no termina donde la traza', /^resumen: no empieza o no termina/, p => { p.path.pop(); });
  rota('traza cortada por la mitad', /^km:/, p => { p.traza = p.traza.slice(0, p.traza.length >> 1); p.path = [p.traza[0], p.traza[1], p.traza[p.traza.length - 1]]; });
  rota('traza cortada por la mitad (las anclas del final quedan lejos)', /^control: (ancla|puntas)/, p => { p.traza = p.traza.slice(0, p.traza.length >> 1); p.path = [p.traza[0], p.traza[1], p.traza[p.traza.length - 1]]; });
  rota('paseo de ida y vuelta por el mismo lugar', /^control: retroceso/, p => { p.traza = [...p.traza, ...p.traza.slice(0, -1).reverse()]; });
  rota('paseo que termina donde empieza', /^control: principio y fin/, p => { p.traza = [...p.traza, ...p.traza.slice(0, -1).reverse()]; });
  rota('paseo demasiado corto', /^control: largo/, p => { p.traza = p.traza.slice(0, 4); p.path = p.traza.slice(0, 3).concat([p.traza[3]]); });
  rota('un ancla del registro a 200 m del recorrido', /^control: ancla «/, (p, e) => { const i = e.reg.anclas.length >> 1; e.reg.anclas[i] = corrido(e.reg.anclas[i], 200); });
  rota('las anclas del registro en otro orden', /^control: anclas fuera de orden/, (p, e) => { e.reg.anclas.reverse(); });
  rota('un lugar que el texto nombra, a 500 m del recorrido', /^control: lugar nombrado/, (p, e) => { e.reg.nombrados[0] = corrido(e.reg.nombrados[0], 500); });
  rota('un precio en la descripción', /^control: texto: descripción con precios/, p => { p.desc += ' La entrada cuesta 5 euros.'; });
  rota('un horario en el consejo', /^control: texto: consejo con horarios/, p => { p.tip = 'Abre a las 10.'; });
  rota('una distancia en la descripción', /^control: texto: descripción con distancias/, p => { p.desc += ' Son 3 km.'; });
  rota('una duración en el consejo', /^control: texto: consejo con duraciones/, p => { p.tip = 'Lleva dos horas.'; });
  rota('un consejo que pide un sentido, sin declararlo', /^control: sentido/, p => { delete p.dir; p.tip = 'Empezá por arriba y hacelo de bajada.'; });
  rota('un nombre larguísimo', /^control: texto: nombre de \d+ caracteres/, p => { p.name = p.name + ' ' + 'y sigue '.repeat(10).trim(); });
  rota('un id con otra forma', /^control: id «/, p => { p.id = 'w-otraciudad-akerselva'; });
  rota('un id repetido en el catálogo', /^control: id «.*repetido/, (p, e) => { e.idsUsados = new Set([...e.idsUsados, p.id]); });
  rota('otro paseo de la ciudad por el mismo recorrido', /^control: superposición/, (p, e) => { e.otros = [...e.otros, { id: 'w-oslo-copia', traza: copia(p.traza) }]; });
  rota('una traza que no mide lo que informó el servicio de rutas', /^control: trazado/, (p, e) => { e.reg.ruta.distanciaM *= 1.1; });
  rota('un aviso borrado del registro', /^avisos:/, (p, e) => { e.reg.avisos = ['un aviso que hoy no sale']; });
  rota('un valor cambiado en el registro', /^valores:.*retroceso/, (p, e) => { e.reg.valores.retroceso = 0.5; });
  rota('un paseo que no figura en el registro', /^registro:/, (p, e) => { e.reg = undefined; });
  rota('una traza con 6 decimales', /^control: traza: hay puntos con más de 5 decimales/, p => { p.traza[2] = [p.traza[2][0] + 0.000001, p.traza[2][1]]; });
}

// --- ya armados, como los ve la app
const armadoMal = [];
for (const c of CON) for (const p of PASEOS[c]) {
  const it = D.BY_ID[p.id], n = p.traza.length - 1;
  if (!it || it.cat !== 'paseo' || it.city !== c || !eq(it.traza, p.traza) || !eq(it.path, p.path) || it.km !== p.km || it.visit !== p.visit || it.name !== p.name || it.desc !== p.desc || it.tip !== p.tip
    || it.desde !== p.desde || it.hasta !== p.hasta || !eq(it.fuentes, p.fuentes) || it.dir !== p.dir
    || it.lat !== p.traza[0][0] || it.lng !== p.traza[0][1] || !it.end || it.end.lat !== p.traza[n][0] || it.end.lng !== p.traza[n][1] || it.ticket !== false || it.price !== 0) armadoMal.push(p.id);
}
t(armadoMal.length === 0, 'cada paseo generado queda armado como un paseo de su ciudad: con su traza, su resumen, sus textos, su principio y su final, y sin entrada', armadoMal);
const todosLosPaseos = CITIES.filter(c => c.ready).flatMap(c => D.cityItems(c.id).filter(i => i.cat === 'paseo'));
const viejos = todosLosPaseos.filter(i => !GENERADOS.has(i.id));
// Hasta la v58.21 eran 72; pasaron a generados entre la v58.22 y la v58.39: ya no queda ninguno escrito a mano.
t(viejos.length === 0, 'no queda ningún paseo escrito a mano: los 72 de siempre son generados', viejos.map(i => i.id));
t(todosLosPaseos.every(i => i.traza && i.desde && i.hasta && Array.isArray(i.fuentes) && i.fuentes.length), 'todos los paseos traen traza, principio, final y fuentes', todosLosPaseos.filter(i => !(i.traza && i.desde && i.hasta && i.fuentes)).map(i => i.id).slice(0, 5));
t(todosLosPaseos.length === GENERADOS.size && GENERADOS.size >= 72, `en total, ${todosLosPaseos.length} paseos, todos generados`, [todosLosPaseos.length, GENERADOS.size]);
{
  const ids = new Set(todosLosPaseos.map(i => i.id)), deBase = Object.values(V587).flat().filter(id => /^w-/.test(id));
  t(deBase.length === 72 && deBase.every(id => ids.has(id)) && todosLosPaseos.length === ids.size, 'los 72 paseos de siempre siguen estando, cada uno una sola vez', [deBase.length, deBase.filter(id => !ids.has(id)), todosLosPaseos.length - ids.size]);
}

// --- el archivo de cada ciudad que se publica (docs/ciudades/<id>.<huella>.js) trae sus paseos
const publicados = readdirSync(new URL('docs/ciudades/', RAIZ)), sinPublicar = [];
for (const c of CON) {
  const f = publicados.filter(x => new RegExp('^' + c + '\\.[0-9a-f]{8}\\.js$').test(x)), caja = { self: {} };
  if (f.length === 1) vm.runInNewContext(readFileSync(new URL('docs/ciudades/' + f[0], RAIZ), 'utf8'), caja);
  const walks = (caja.self.__BC && caja.self.__BC[c] && caja.self.__BC[c].walks) || [];
  if (!eq(walks, (await F.rawOf(c)).walks) || !PASEOS[c].every(p => walks.some(w => w.id === p.id && eq(w.traza, p.traza)))) sinPublicar.push(c);
}
t(sinPublicar.length === 0, 'el archivo armado de cada ciudad (docs/ciudades) trae sus paseos generados, con su traza', sinPublicar);

// =====================================================================================================================================
// ---------- el armado automático con «Incluir paseos a pie» en ciudades con paseos nuevos ----------
// Oslo (llana), Oporto (con cuestas: sus paseos y sus caminatas llevan 25 % más de tiempo) y Budapest. Se compara contra el armado sin paseos de la misma ciudad.
// (El planificador trabaja contra el reloj: se miran propiedades del resultado, no un itinerario exacto.)
const { autoPlan } = await import('../../src/lib/autoplan.js');
const opt = await import('../../src/lib/optimizer.js');
const { freshState, S: SG } = await import('../../src/lib/state.js');
const trip = await import('../../src/lib/trip.js');
const DIAS = ['2027-03-01', '2027-03-02', '2027-03-03'], TOPE = 450;   // ritmo normal: 450 minutos por día (visita + 15 de traslado por lugar, como en armado.test.mjs)
const armar = (ciudad, paseo) => {
  D.setCityData(ciudad);
  const c = getCity(ciudad), t0 = Date.now();
  const r = autoPlan({ slots: [], start: DIAS[0], dates: DIAS, days: 3, perDay: { monumento: 2, museo: 1, parque: 1, tienda: 0, excursion: 0, paseo }, pace: 'normal', hotel: null, slack: false, maxMs: 1500,
    center: { lat: c.center[1], lng: c.center[0] } });
  return { r, ms: Date.now() - t0 };
};
// v58.67: lo que queda al paso de un paseo del mismo día (400 m o menos de su recorrido) cuenta 3 minutos menos de traslado (lib/alpaso.js): es la
// cuenta con la que el armado llena el día. Sin paseos en el día no hay descuento y la cuenta es la de siempre (visita + 15).
const { ahorroAlPaso } = await import('../../src/lib/alpaso.js');
const cargaMax = r => { const m = {}, ya = {}; for (const a of r.assign) { const it = D.BY_ID[a.id], l = (ya[a.day] ||= []); m[a.day] = (m[a.day] || 0) + it.visit + 15 - ahorroAlPaso(it, l, D.BY_ID); l.push(a.id); } return Math.max(0, ...Object.values(m)); };
// El mismo tope sin usar el código del descuento (revisión independiente del 31/12/2026): con la cuenta de siempre (visita + 15), cuánto pasa
// cada día de lo que le corresponde como mucho: el tope más 3 minutos por cada lugar suyo a 400 m o menos del recorrido de un paseo de ese día.
const { projectOnPath: proyectar } = await import('../../src/lib/utils.js');
const pasaDelTope = (r, tope) => { const pd = {}; for (const a of r.assign) (pd[a.day] ||= []).push(D.BY_ID[a.id]);
  return Math.max(...Object.values(pd).map(l => { const ws = l.filter(x => x.cat === 'paseo' && x.path), n = l.filter(x => x.cat !== 'paseo' && !x.path && ws.some(W => proyectar(W.path, x).dist <= 0.4)).length;
    return l.reduce((s, x) => s + x.visit + 15, 0) - (tope + 3 * n); })); };
const poner = (ciudad, assign) => { for (const k of Object.keys(SG)) delete SG[k];
  Object.assign(SG, { ...freshState(), onboarded: true, trip: { city: ciudad, days: 3, start: DIAS[0], legs: [{ id: 'L1', city: ciudad, start: DIAS[0], end: DIAS[2], hotel: null }] }, assign }); trip.syncTrip(); return SG; };
// v58.22: también París y Roma, cuyos paseos de siempre ahora traen su recorrido guardado. Un viaje guardado apunta al paseo por su id (w-sena, w-r-centro);
// los tramos («…#a-b») y el sentido inverso («…~inv») los arma el planificador cada vez, sobre el resumen nuevo: acá se comprueba que cada uno se dibuja
// con la parte de la traza que le toca (sus puntas quedan donde empieza y termina ese tramo).
// v58.25: también Venecia (agua e islas): sus 5 paseos de siempre están en el centro histórico, sin `island`, así que el motor los trata como isla principal.
const { trazaCoords } = await import('../../src/lib/traza.js');
const lejosM = (lngLat, lat, lng) => hav([lngLat[1], lngLat[0]], [lat, lng]) * 1000;
for (const ciudad of ['oslo', 'oporto', 'budapest', 'paris', 'roma', 'venecia']) {
  const sin = armar(ciudad, 0), con = armar(ciudad, 1);
  const usados = con.r.assign.map(a => a.id), nuevos = usados.filter(id => GENERADOS.has(id));
  t(!sin.r.assign.some(a => GENERADOS.has(a.id)) && sin.r.assign.length >= 6, `${ciudad}: (control) sin pedir paseos el armado no pone ninguno y arma lo de siempre`, sin.r.assign.length);
  t(usados.length >= 6 && new Set(usados).size === usados.length && usados.every(id => D.BY_ID[id] && D.BY_ID[id].city === ciudad), `${ciudad}: con «Incluir paseos a pie» sale un itinerario (${usados.length} lugares), sin repetir y todo de la ciudad`, usados.length);
  t(nuevos.length >= 1 && nuevos.length <= 3, `${ciudad}: …que incluye al menos un paseo nuevo, y no más de uno por día (${nuevos.join(', ')})`, nuevos);
  t(cargaMax(con.r) <= Math.max(TOPE, cargaMax(sin.r)), `${ciudad}: ningún día queda más cargado que el tope del ritmo (${TOPE} min) ni que el día más cargado sin paseos`, [cargaMax(con.r), cargaMax(sin.r)]);
  t(pasaDelTope(con.r, Math.max(TOPE, cargaMax(sin.r))) <= 1e-9, `${ciudad}: tope independiente (cuenta de siempre): ningún día pasa de ese tope más 3 min por cada lugar a 400 m o menos de un paseo de ese día`, pasaDelTope(con.r, Math.max(TOPE, cargaMax(sin.r))));
  // cada día, ordenado y simulado como lo hace la app: las visitas no se pisan, nada termina después del cierre y el paseo está en el recorrido
  const S = poner(ciudad, con.r.assign.map((x, i) => ({ uid: 'u' + i, id: x.id, day: x.day }))), malos = [], caminados = new Set(), malDibujo = [], formas = new Set();
  for (let d = 0; d < 3; d++) {
    const ids = con.r.assign.filter(x => x.day === d).map(x => x.id); if (!ids.length) continue;
    const ctx = opt.makeCtx(S, d), sim = opt.simulate(opt.orderDay(ids, ctx), ctx);
    sim.steps.forEach((s, k) => {
      const ant = sim.steps[k - 1], base = String(s.it.id).split(/[~#]/)[0];
      if (GENERADOS.has(base)) {
        caminados.add(base); formas.add(/#/.test(s.it.id) ? 'tramo' : /~inv$/.test(s.it.id) ? 'inverso' : 'entero');
        const co = trazaCoords(s.it, D.BY_ID), fin = s.it.end || {};
        if (!co || co.length < 2 || lejosM(co[0], s.it.lat, s.it.lng) > 120 || lejosM(co[co.length - 1], fin.lat, fin.lng) > 120) malDibujo.push(s.it.id);
      }
      if (ant && s.start < ant.end) malos.push(`día ${d + 1}: ${s.it.id} empieza antes de que termine ${ant.it.id}`);
      if (s.lateClose) malos.push(`día ${d + 1}: ${s.it.id} termina después del cierre`);
      if (!(s.end > s.start)) malos.push(`día ${d + 1}: ${s.it.id} sin duración`);
    });
  }
  t(malos.length === 0, `${ciudad}: los tres días son posibles (sin pisarse y dentro del horario)`, malos.slice(0, 3));
  t(nuevos.every(id => caminados.has(id)), `${ciudad}: y cada paseo nuevo está en el recorrido de su día`, nuevos.filter(id => !caminados.has(id)));
  t(malDibujo.length === 0, `${ciudad}: cada paseo del recorrido (${[...formas].sort().join(', ')}) se dibuja con la parte de su traza que le toca`, malDibujo);
  t(con.ms < 4000 && sin.ms < 4000, `${ciudad}: el armado no se pasa de tiempo (con paseos ${con.ms} ms, sin paseos ${sin.ms} ms; presupuesto 1500)`, [con.ms, sin.ms]);
}
// ---------- sin pedir paseos, sacarlos de la búsqueda no cambia el itinerario ----------
// main.js le pasa al planificador, en «exclude», los paseos con recorrido guardado cuando no se pidieron (traza.js, paseosFueraDelArmado): así no
// los compara con cada lugar en cada reparto. Acá se comprueba que eso es neutro. Hallstatt: su búsqueda termina sola mucho antes del presupuesto
// (no la corta el reloj), así que los dos armados tienen que dar lo mismo, reparto por reparto.
{
  const { paseosFueraDelArmado } = await import('../../src/lib/traza.js');
  D.setCityData('hallstatt');
  const c = getCity('hallstatt'), perDay = { monumento: 2, museo: 1, parque: 1, tienda: 0, excursion: 0, paseo: 0 };
  const correr = exclude => autoPlan({ slots: [], start: DIAS[0], dates: DIAS, days: 3, perDay, pace: 'normal', hotel: null, slack: false, maxMs: 6000, exclude, center: { lat: c.center[1], lng: c.center[0] } });
  const fuera = paseosFueraDelArmado(perDay, D.cityItems('hallstatt')), reparto = r => r.assign.map(a => a.id + ':' + a.day).sort().join(' ');
  t(eq(fuera, PASEOS.hallstatt.map(p => p.id)), 'Hallstatt sin paseos pedidos: quedan fuera de la búsqueda sus paseos generados', fuera);
  const con = correr([]), sin = correr(fuera);
  t(con.assign.length >= 6 && Math.abs(con.score - sin.score) < 1e-9 && reparto(con) === reparto(sin), 'con los paseos fuera de la búsqueda el armado da el mismo itinerario y el mismo puntaje', [con.score, sin.score, con.assign.length, sin.assign.length]);
  t(con.tried === sin.tried, 'y prueba la misma cantidad de repartos (la búsqueda es la misma, solo que más liviana)', [con.tried, sin.tried]);
  const uno = con.assign[0].id, sinUno = correr([uno]);
  t(!sinUno.assign.some(a => a.id === uno) && reparto(sinUno) !== reparto(con), '(control) excluir un lugar de verdad sí cambia el itinerario: la comparación ve las diferencias', uno);
  t(eq(paseosFueraDelArmado({ ...perDay, paseo: 1 }, D.cityItems('hallstatt')), []), 'con paseos pedidos no queda ninguno fuera');
  t(eq(paseosFueraDelArmado(perDay, [{ id: 'w-prueba-a-mano', cat: 'paseo' }]), []), 'un paseo sin traza (como los que se escribían a mano) no se saca: arma igual que ayer');
  for (const c of ['paris', 'roma', 'venecia', 'madrid', 'barcelona', 'lisboa', 'berlin', 'munich', 'londres', 'praga', 'viena']) t(eq(paseosFueraDelArmado(perDay, D.cityItems(c)), []) && D.cityItems(c).filter(i => i.cat === 'paseo' && i.traza && i.deSiempre === true).length === DE_SIEMPRE[c].length,
    `en ${c} (paseos de siempre, revisados: traen traza y deSiempre) tampoco se saca ninguno: arma con los mismos paseos a la vista que ayer`, paseosFueraDelArmado(perDay, D.cityItems(c)));
}
D.setCityData('paris');

done();
