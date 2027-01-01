// v58.69 · La lista de lugares repetidos (scripts/repetidos/lista.mjs), ciudad por ciudad, contra el catálogo de verdad: que no esconda nada que no deba, que viaje
// en el archivo de cada ciudad y que lo que se ve quede como se acordó. Y el aviso para adelante: si aparecen dos lugares parecidos que nadie miró, esta prueba falla.
// Las reglas sueltas están en repetidos.test.mjs; cómo se decide un repetido, en scripts/repetidos/LEEME.md.
import { t, done } from './fakeenv.mjs';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import '../support/cargar-todo.mjs';
const D = await import('../../src/data/index.js');
const { rawOf, readyIds } = await import('../../scripts/ciudades-fuente.mjs');
const { buildCityFiles } = await import('../../scripts/ciudades-build.mjs');
const { REPETIDOS, repetidosDe, idCompleto } = await import('../../scripts/repetidos/lista.mjs');
const { MANUALES } = await import('../../src/data/manuales.js');
const { norm } = await import('../../src/lib/utils.js');

const ids = readyIds(), ciudades = Object.keys(REPETIDOS), TIPOS = { igual: '=', adentro: '+', noEs: '-' };
const grupos = ciudades.flatMap(c => REPETIDOS[c].map(g => ({ ...g, c })));
const partes = g => Object.keys(TIPOS).flatMap(campo => Object.entries(g[campo] || {}).map(([id, nombre]) => ({ id: idCompleto(id), nombre, tipo: TIPOS[campo] })));
const todo = c => new Map(D.cityAll(c).map(i => [i.id, i]));
const esMano = (c, id) => ((MANUALES[c] || { mano: [] }).mano).some(i => i.id === id);
const mal = f => grupos.filter(g => !f(g)).map(g => `${g.c}: ${g.nombre}`);

/* ---------- 1 · la lista ---------- */
t(ciudades.every(c => ids.includes(c)), 'las ciudades de la lista existen', ciudades.filter(c => !ids.includes(c)));
t(mal(g => { const k = todo(g.c).get(idCompleto(g.queda)); return k && k.name === g.nombre; }).length === 0, 'el que queda existe en su ciudad y se llama como dice la lista', mal(g => { const k = todo(g.c).get(idCompleto(g.queda)); return k && k.name === g.nombre; }));
{
  const no = grupos.flatMap(g => partes(g).filter(p => (todo(g.c).get(p.id) || {}).name !== p.nombre).map(p => `${g.c}: ${p.id} «${p.nombre}»`));
  t(no.length === 0, 'cada repetido existe en su ciudad y se llama como dice la lista', no);
}
t(mal(g => partes(g).length > 0).length === 0, 'cada grupo tiene al menos un repetido');
const escondidos = grupos.flatMap(g => partes(g).map(p => ({ ...p, c: g.c, de: idCompleto(g.queda) }))), deQuien = new Map(escondidos.map(p => [p.id, p.de]));
t(deQuien.size === escondidos.length, 'un repetido está en un solo grupo', escondidos.filter((p, i) => escondidos.findIndex(x => x.id === p.id) !== i).map(p => p.id));
t(escondidos.every(p => !deQuien.has(p.de)), 'sin cadenas: el que queda no está escondido en otro grupo', escondidos.filter(p => deQuien.has(p.de)).map(p => p.de));
t(new Set(grupos.map(g => g.c + '|' + g.queda)).size === grupos.length, 'cada lugar que queda tiene un solo renglón');
t(escondidos.every(p => !esMano(p.c, p.id)), 'nada escrito a mano se esconde (es lo que la gente espera encontrar y tiene sus datos revisados)', escondidos.filter(p => esMano(p.c, p.id)).map(p => p.id));
t(escondidos.every(p => todo(p.c).get(p.id).cat !== 'paseo'), 'los paseos a pie no se esconden');
// el armado no propone restaurantes ni tiendas: si quedara uno de esos en lugar de un monumento, un museo o un parque, ese lugar dejaría de proponerse
{
  const propone = it => ['monumento', 'museo', 'parque'].includes(it.cat), no = grupos.filter(g => !propone(todo(g.c).get(idCompleto(g.queda))) && partes(g).some(p => propone(todo(g.c).get(p.id)))).map(g => `${g.c}: ${g.nombre}`);
  t(no.length === 0, 'si el armado proponía lo escondido, también propone el que queda', no);
}
t(mal(g => !(g.min || g.datosDe) || !esMano(g.c, g.queda)).length === 0, 'a lo escrito a mano no se le cambian los minutos, el horario ni el precio', mal(g => !(g.min || g.datosDe) || !esMano(g.c, g.queda)));
t(mal(g => !g.min || (Number.isInteger(g.min) && g.min >= todo(g.c).get(idCompleto(g.queda)).visit && g.min <= 240)).length === 0, 'los minutos fijados no son menos que los del lugar solo', mal(g => !g.min || g.min >= todo(g.c).get(idCompleto(g.queda)).visit));
t(mal(g => !g.datosDe || partes(g).some(p => p.id === idCompleto(g.datosDe))).length === 0, 'el horario y el precio se toman de una parte del mismo grupo');
{
  // las marcas dicen qué es estimado: h horario, s sin dato de horario, p precio. Un dato confirmado no se cambia por uno estimado
  const pisa = g => { if (!g.datosDe) return false; const a = todo(g.c).get(idCompleto(g.queda)).est || '', b = todo(g.c).get(idCompleto(g.datosDe)).est || ''; return (!/p/.test(a) && /p/.test(b)) || (!/[hs]/.test(a) && /[hs]/.test(b)); };
  t(mal(g => !pisa(g)).length === 0, 'tomar los datos de una parte nunca cambia un dato confirmado por uno estimado (el Castillo de los duques de Bretaña: patio gratis y horario confirmados)', mal(g => !pisa(g)));
}
{
  // otros datos de la app que nombran lugares por su número: ninguno puede apuntar a uno escondido
  const DIR = new URL('../../src/data/', import.meta.url), textos = ['subidas.js', 'tipicos.js', 'pueblos.js', 'fichas.js', 'manuales.js', 'cities.js'].map(f => readFileSync(new URL(f, DIR), 'utf8'));
  for (const d of ['paseos', 'transporte']) for (const f of readdirSync(new URL(d + '/', DIR))) textos.push(readFileSync(new URL(d + '/' + f, DIR), 'utf8'));
  const nombrados = new Set(textos.join('\n').match(/wd-(Q\d+|osm[nwr]\d+)/g) || []);
  t(nombrados.size > 20 && ![...deQuien.keys()].some(id => nombrados.has(id)), `ninguno de los ${nombrados.size} lugares que usan las subidas y los demás datos está escondido`, [...deQuien.keys()].filter(id => nombrados.has(id)));
}

/* ---------- 2 · lo que viaja en el archivo de cada ciudad ---------- */
{
  const conRep = [], sinRep = [];
  for (const c of ids) ((await rawOf(c)).rep ? conRep : sinRep).push(c);
  t(JSON.stringify(conRep.sort()) === JSON.stringify([...ciudades].sort()), `las ${ciudades.length} ciudades con repetidos lo llevan en su archivo y las demás quedan igual que siempre`, [conRep.filter(c => !REPETIDOS[c]), ciudades.filter(c => !conRep.includes(c))]);
  const m = (await rawOf('madrid')).rep.find(r => r[0] === 'm-reina');
  t(JSON.stringify(m) === JSON.stringify(['m-reina', { '=': ['wd-Q460889'] }]), 'con los números que usa la app', m);
  t(JSON.stringify(repetidosDe('no-existe')) === '[]', 'una ciudad sin repetidos no lleva nada');
  const dir = mkdtempSync(join(tmpdir(), 'rep-'));
  const r = await buildCityFiles(dir, { ids: ['madrid', 'kotor'] }), lee = c => JSON.parse(readFileSync(join(dir, r.manifest[c]), 'utf8').replace(/^\(self\.__BC=self\.__BC\|\|\{\}\)\["\w+"\]=/, '').replace(/;\n$/, ''));
  t(JSON.stringify(lee('madrid').rep) === JSON.stringify((await rawOf('madrid')).rep) && !('rep' in lee('kotor')), 'el archivo que baja la app trae los repetidos de la ciudad');
  t(r.lugares.madrid === D.cityItems('madrid').filter(i => i.cat !== 'paseo').length && r.lugares.kotor === D.cityItems('kotor').filter(i => i.cat !== 'paseo').length, 'y el globo del mapa cuenta los lugares que se ven, sin los repetidos', r.lugares);
  rmSync(dir, { recursive: true });
}

/* ---------- 3 · lo que se ve ---------- */
const ve = c => D.cityItems(c), tiene = (c, id) => ve(c).some(i => i.id === id);
t(escondidos.every(p => !tiene(p.c, p.id) && tiene(p.c, p.de) && D.BY_ID[p.id]), `los ${escondidos.length} repetidos no se ofrecen, el que queda sí, y todos siguen existiendo por su número`);
t(ids.every(c => ve(c).length === D.cityAll(c).length - escondidos.filter(p => p.c === c).length), 'en cada ciudad falta eso y nada más', ids.filter(c => ve(c).length !== D.cityAll(c).length - escondidos.filter(p => p.c === c).length));
{
  // los que nombró Franco: uno solo de cada uno
  const cuantos = re => ve('madrid').filter(i => i.cat !== 'paseo' && re.test(norm(i.name))).map(i => i.name);
  t(cuantos(/reina sofia/).join() === 'Museo Reina Sofía', 'Madrid: un solo Museo Reina Sofía', cuantos(/reina sofia/));
  t(cuantos(/palacio de cristal/).join() === 'Palacio de Cristal (Retiro)', 'Madrid: un solo Palacio de Cristal', cuantos(/palacio de cristal/));
  t(cuantos(/cibeles/).sort().join() === 'Palacio de Cibeles,Plaza de Cibeles', 'Madrid: la plaza de Cibeles con su fuente, y el palacio (otro lugar, con su mirador)', cuantos(/cibeles/));
  t(cuantos(/gran via/).join() === 'Gran Vía y edificio Metrópolis', 'Madrid: una sola Gran Vía', cuantos(/gran via/));
}
{
  const it = id => D.BY_ID[id];
  const acro = it('wd-Q131013'), igual = it('wd-Q47476');
  t(acro.visit === 120 && acro.incluye.some(o => o.name === 'Partenón') && !tiene('atenas', 'wd-Q10288'), 'Atenas: el Partenón se ve en la visita a la Acrópolis, que pasa a durar 2 horas', [acro.visit, acro.incluye.map(o => o.name)]);
  t(igual.visit === 180, 'Granada: la Alhambra pasa a durar 3 horas', igual.visit);
  t(it('wd-Q62566432').open === '09:00' && it('wd-Q62566432').close === '13:00' && !/h/.test(it('wd-Q62566432').est), 'Bari: el palacio toma el horario confirmado de la pinacoteca que tiene adentro', [it('wd-Q62566432').open, it('wd-Q62566432').close, it('wd-Q62566432').est]);
}
{
  // un museo que se paga adentro de un lugar gratis: la ficha del que queda lo aclara
  const dice = id => (D.BY_ID[id].incluye || []).filter(o => o.aparte).map(o => o.name).join();
  t(dice('wd-Q1289258') === 'Musée d\'histoire de Nantes' && D.BY_ID['wd-Q1289258'].price === 0 && !/p/.test(D.BY_ID['wd-Q1289258'].est), 'Nantes: el castillo es gratis (confirmado) y avisa que su museo puede tener entrada aparte', [dice('wd-Q1289258'), D.BY_ID['wd-Q1289258'].price, D.BY_ID['wd-Q1289258'].est]);
  const no = grupos.map(g => D.BY_ID[idCompleto(g.queda)]).filter(k => k.incluye.some(o => !!o.aparte !== (o.tipo === '+' && !(k.price > 0) && k.cat !== 'museo' && D.BY_ID[o.id].cat === 'museo' && D.BY_ID[o.id].price > 0)));
  t(no.length === 0 && !dice('wd-Q131013'), 'y en las demás ciudades, solo donde corresponde', no.map(k => k.name));
}
{
  const flojos = grupos.filter(g => !esMano(g.c, g.queda)).filter(g => { const k = D.BY_ID[idCompleto(g.queda)]; return k.est && !/v/.test(k.est); }).map(g => g.nombre);
  t(flojos.length === 0, 'el tiempo de la visita completa se presenta siempre como estimado', flojos);
  const sinAviso = grupos.map(g => D.BY_ID[idCompleto(g.queda)]).filter(k => k.est && !k.tip);
  t(sinAviso.length === 0, 'y su ficha lo dice', sinAviso.map(k => k.name));
}
{
  const sinFoto = grupos.map(g => D.BY_ID[idCompleto(g.queda)]).filter(k => !k.wiki && k.incluye.some(o => o.tipo === '=' && D.BY_ID[o.id].wiki));
  t(sinFoto.length === 0 && D.BY_ID['wd-Q9054457'].wiki === 'Knossos', 'ningún lugar se queda sin fotos si su gemelo las tiene (el Palacio de Cnosos usa las de «Knossos Palace»)', sinFoto.map(k => k.name));
}
// el puesto de cada lugar (qué se saca primero cuando un día no cierra: lib/dayfit.js) es el de siempre, contando los repetidos: esconder uno no corre a los demás
// Un edificio que ya no existe no le presta su puesto al que queda; un museo (la institución, o el que cerró y dejó su colección) sí
const cuenta = o => o.tipo !== '-' || D.BY_ID[o.id].cat === 'museo';
{
  const dif = ids.filter(c => { const p = D.cityRank(c), a = D.cityAll(c).map(i => i.id), de = new Map(D.cityItems(c).filter(i => i.incluye).map(i => [i.id, [i.id, ...i.incluye.filter(cuenta).map(o => o.id)]]));
    return p.size !== a.length || a.some((id, i) => p.get(id) !== (de.has(id) ? Math.min(...de.get(id).map(x => a.indexOf(x))) : i)); });
  t(dif.length === 0, 'el puesto de cada lugar en su ciudad no cambia (el que queda de un grupo tiene el mejor del grupo, sin contar un edificio que ya no existe)', dif.slice(0, 8));
  D.registerMyPlace({ id: 'u-prueba', city: 'atenas', cat: 'parque', name: 'Mi parque', lat: 37.97, lng: 23.72 });
  t(D.cityRank('atenas').get('u-prueba') === D.cityAll('atenas').length && D.cityRank('atlantida').size === 0, 'un lugar propio va después de todos, como siempre; una ciudad sin cargar no tiene puestos', D.cityRank('atenas').get('u-prueba'));
  D.unregisterMyPlace('u-prueba');
}
// lo importante de cada ciudad (los 3 primeros monumentos y los 3 primeros museos, que el armado cuida) no se pierde al juntar: si un repetido lo era, el que queda lo es
{
  const { puestosDe, esImportante } = await import('../../src/lib/zonas.js');
  const casos = ciudades.flatMap(c => { const antes = puestosDe(D.cityAll(c)), ahora = puestosDe(ve(c)), de = todo(c);
    return REPETIDOS[c].filter(g => ['monumento', 'museo'].includes(de.get(idCompleto(g.queda)).cat) && partes(g).some(p => cuenta(p) && esImportante(de.get(p.id), antes))).map(g => ({ que: `${c}: ${g.nombre}`, ok: esImportante(D.BY_ID[idCompleto(g.queda)], ahora) })); });
  t(casos.length >= 30 && casos.every(x => x.ok), `los ${casos.length} lugares que quedan en vez de uno importante siguen siendo importantes (el Palacio de Mondragón por el Museo de Ronda)`, casos.filter(x => !x.ok).map(x => x.que));
  // el Coloso es el primero de la lista de Rodas y ya no existe: no se ofrece, y el fuerte donde se cree que estuvo sigue en su puesto
  const r = D.cityAll('rodas').map(i => i.id), v = ve('rodas').map(i => i.id);
  t(r[0] === 'wd-Q41553' && !v.includes('wd-Q41553') && v[0] === r[1] && D.cityRank('rodas').get('wd-Q12885884') === r.indexOf('wd-Q12885884') && !esImportante(D.BY_ID['wd-Q12885884'], puestosDe(ve('rodas'))), 'Rodas: el Coloso no se ofrece y el fuerte del puerto no hereda su importancia', [r.slice(0, 2), v.slice(0, 3), D.cityRank('rodas').get('wd-Q12885884')]);
}
// el horario de estos salía de dos reglas de OpenStreetMap (mañana y tarde) leídas como si la segunda reemplazara a la primera: el armado no los proponía
{
  const h = id => { const i = D.BY_ID[id]; return [i.open, i.close, i.closed.join('')].join(' '); };
  t(h('wd-osmw295463814') === '10:00 13:00 0', 'Faro: la iglesia del Carmen abre de mañana (de lunes a sábado)', h('wd-osmw295463814'));
  t(h('wd-Q28664145') === '10:00 14:00 1', 'Segovia: el Museo Zuloaga abre de mañana (de martes a domingo)', h('wd-Q28664145'));
  t(h('wd-Q598800') === '09:00 14:00 0' && h('wd-Q41424928') === '09:00 12:00 0356', 'Split y Rothenburg: el museo arqueológico y el ayuntamiento también', [h('wd-Q598800'), h('wd-Q41424928')]);
}
// una ciudad no puede quedar vacía por esto
t(ids.every(c => ve(c).filter(i => i.cat !== 'paseo').length >= 5), 'ninguna ciudad queda con menos de 5 lugares', ids.filter(c => ve(c).filter(i => i.cat !== 'paseo').length < 5));

/* ---------- 4 · para adelante: lo que se parece y nadie miró ---------- */
const { parecidos, sinMirar } = await import('../../scripts/repetidos/detector.mjs');
const { DISTINTOS } = await import('../../scripts/repetidos/distintos.mjs');
const L = (id, name, lat, lng, wiki = null) => ({ id, name, lat, lng, wiki });
const por = (a, b, op) => parecidos([a, b], op).map(p => p.por.join(' y ')).join();
t(/página de Wikipedia/.test(por(L('a', 'Torre', 45, 13, 'Tower_X'), L('b', 'Torre vieja', 45.02, 13, 'Tower_X'))), 'detector: la misma página de Wikipedia, aunque estén lejos', por(L('a', 'Torre', 45, 13, 'Tower_X'), L('b', 'Torre vieja', 45.02, 13, 'Tower_X')));
t(/mismo punto/.test(por(L('a', 'Monte Táber', 41.38, 2.17), L('b', 'Templo de Augusto', 41.38005, 2.17))), 'detector: dos lugares en el mismo punto (a 10 m o menos)');
t(/«cristal retiro»/.test(por(L('a', 'Palacio de Cristal (Retiro)', 40.41, -3.68), L('b', 'Palacio de Cristal del Retiro', 40.4102, -3.68))), 'detector: el mismo nombre, sin contar las palabras comunes', por(L('a', 'Palacio de Cristal (Retiro)', 40.41, -3.68), L('b', 'Palacio de Cristal del Retiro', 40.4102, -3.68)));
t(/«cibeles»/.test(por(L('a', 'Plaza de Cibeles', 40.41, -3.68), L('b', 'Fuente de la diosa Cibeles', 40.4101, -3.68))), 'detector: un nombre adentro del otro, cerca');
t(por(L('a', 'Catedral de Toledo', 39.85, -4.02), L('b', 'Museo de Toledo', 39.851, -4.02), { ciudad: 'Toledo', pais: 'España' }) === '', 'detector: compartir solo el nombre de la ciudad no dice nada');
t(por(L('a', 'Museo de Cera', 40.41, -3.68), L('b', 'Museo Naval', 40.4102, -3.68)) === '', 'detector: dos vecinos con nombres distintos no se avisan');
t(por(L('a', 'Iglesia de San Marcos', 40.41, -3.68), L('b', 'Plaza de San Marcos', 40.47, -3.68)) === '', 'detector: el mismo nombre en la otra punta de la ciudad tampoco');
{
  const wikidata = { q: { Q1: { rel: [['P276', 'Q2']], id: { P373: ['Carpeta'] } }, Q3: { rel: [], id: { P373: ['Carpeta'] } }, Q2: { rel: [], id: {} } }, n: { Q4: ['Casa Vieja'], Q5: ['Casa Vieja'] }, mano: { 'm-uno': 'Q1' } };
  const con = (a, b) => por(a, b, { wikidata });
  t(/está en/.test(con(L('wd-Q1', 'Pinacoteca', 41, 16), L('wd-Q2', 'Palacio Provincial', 41.0005, 16))), 'detector con Wikidata: uno está en el otro', con(L('wd-Q1', 'Pinacoteca', 41, 16), L('wd-Q2', 'Palacio Provincial', 41.0005, 16)));
  t(/Commons/.test(con(L('wd-Q1', 'Pinacoteca', 41, 16), L('wd-Q3', 'Otra', 41.01, 16))), 'detector con Wikidata: la misma carpeta de fotos');
  t(/«casa vieja»/i.test(con(L('wd-Q4', 'Uno', 41, 16), L('wd-Q5', 'Dos', 41.0005, 16))), 'detector con Wikidata: otro nombre en común');
  t(/mismo número/.test(con(L('m-uno', 'Museo', 41, 16), L('wd-Q1', 'Museum', 41.002, 16))), 'detector con Wikidata: lo escrito a mano tiene el mismo número (así entró dos veces el Reina Sofía)', con(L('m-uno', 'Museo', 41, 16), L('wd-Q1', 'Museum', 41.002, 16)));
}
{
  const { CITIES } = await import('../../src/data/cities.js');
  const nuevos = ids.flatMap(c => sinMirar(c, D.cityAll(c), CITIES.find(x => x.id === c)).map(p => `${c}: «${D.BY_ID[p.a].name}» y «${D.BY_ID[p.b].name}» (${p.por.join(' y ')})`));
  t(nuevos.length === 0, 'no hay en ninguna ciudad dos lugares parecidos sin revisar. Si esta prueba falla: mirá el par y anotalo en scripts/repetidos/ (lista.mjs si es la misma visita, distintos.mjs si no)', nuevos.slice(0, 8));
  const pares = Object.entries(DISTINTOS).flatMap(([c, l]) => l.map(([a, b]) => [c, idCompleto(a), idCompleto(b)]));
  t(pares.length > 50 && pares.every(([c, a, b]) => todo(c).has(a) && todo(c).has(b) && a !== b), `los ${pares.length} pares mirados que no son repetidos existen`, pares.filter(([c, a, b]) => !todo(c).has(a) || !todo(c).has(b)));
  const grupoDe = id => deQuien.get(id) || id;
  t(pares.every(([, a, b]) => grupoDe(a) !== grupoDe(b)), 'y ninguno está a la vez en la lista de repetidos', pares.filter(([, a, b]) => grupoDe(a) === grupoDe(b)));
}
{
  // el guion que se corre a mano (con lo que bajó la etapa «relaciones» se encuentra lo que los nombres no dicen)
  const raiz = new URL('../..', import.meta.url).pathname, corre = (...args) => spawnSync('node', ['scripts/repetidos/revisar.mjs', ...args], { cwd: raiz, encoding: 'utf8' });
  const bien = corre('atenas', 'madrid');
  t(bien.status === 0 && /2 ciudades/.test(bien.stdout) && /No queda ninguno sin mirar/.test(bien.stdout), 'revisar.mjs: en Atenas y Madrid no queda nada por mirar', (bien.stdout + bien.stderr).slice(0, 400));
  const dir = mkdtempSync(join(tmpdir(), 'rel-'));
  try {
    writeFileSync(join(dir, 'atenas.json'), JSON.stringify({ ciudad: 'atenas', bajado: '2027-01-01', mano: {}, q: { Q421084: { rel: [], id: { P373: ['Carpeta de prueba'] } }, Q1123019: { rel: [], id: { P373: ['Carpeta de prueba'] } } }, n: {} }));
    const mal = corre('atenas', '--rel=' + dir), n = id => D.BY_ID[id].name;
    t(mal.status === 1 && mal.stdout.includes(n('wd-Q421084')) && mal.stdout.includes(n('wd-Q1123019')) && /la misma carpeta de Commons/.test(mal.stdout) && mal.stdout.includes('lista.mjs'), 'revisar.mjs: un par nuevo se muestra con su motivo, dice dónde anotarlo y sale con error', (mal.stdout + mal.stderr).slice(0, 500));
  } finally { rmSync(dir, { recursive: true, force: true }); }
  const no = corre('atlantida');
  t(no.status === 2 && /atlantida/.test(no.stderr), 'revisar.mjs: una ciudad que no existe se dice', no.stderr.slice(0, 200));
}
done();
