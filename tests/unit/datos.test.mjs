// v57/v57.1 · Los datos de TODAS las ciudades (63: escritos a mano + importados): sin repetidos, con lo mínimo que la app necesita,
// los importados después de los escritos a mano en cada categoría, y el armado automático anda en cada ciudad (también las nuevas).
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
import { CAT } from '../support/catalogo.mjs';
const D = await import('../../src/data/index.js');
const { CITIES } = await import('../../src/data/cities.js');
const { TZ } = await import('../../src/lib/tz.js');
const { autoPlan } = await import('../../src/lib/autoplan.js');
const { esFueraDelArmado } = await import('../../src/lib/subidas.js');
const { normalizar } = await import('../../scripts/importador/armar.mjs');
const { CIUDADES } = await import('../../scripts/importador/ciudades.mjs');
const CONF = Object.fromEntries(CIUDADES.map(c => [c.id, c]));
const ready = CITIES.filter(c => c.ready);
const km = (a, b) => { const R = 6371, r = x => x * Math.PI / 180, h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const HM = /^([01]\d|2[0-3]):[0-5]\d$/;

t(['milan', 'niza', 'salzburgo'].every(id => ready.some(c => c.id === id)), 'ciudades: Milán, Niza y Salzburgo están en la lista');
t(ready.length === CAT.ciudades, `ciudades: hay ${CAT.ciudades} listas (63 hasta la v58.8 y las de cada etapa del catálogo)`, ready.length);
t(CIUDADES.length === CAT.ciudades && CIUDADES.every(c => ready.some(r => r.id === c.id)), 'ciudades: las del importador están todas en la lista de la app', CIUDADES.filter(c => !ready.some(r => r.id === c.id)).map(c => c.id));
// Cada ciudad se mide con su propio mínimo declarado (scripts/importador/ciudades.mjs): los pueblos más chicos (Giethoorn, Alberobello, Positano) tienen pocos lugares con
// nombre y datos, y no se rellenan con basura. Nadie puede declarar menos de 5 (la meta del plan para un pueblo) ni tener menos de lo que declara.
const pisoDe = c => Math.min(12, (CONF[c.id] || {}).minimo || 12);
t(ready.every(c => D.cityItems(c.id).length >= pisoDe(c)), 'ciudades: todas tienen datos cargados (ninguna lista vacía que caiga en París; las chicas, al menos su mínimo declarado)', ready.filter(c => D.cityItems(c.id).length < pisoDe(c)).map(c => c.id));
t(ready.every(c => pisoDe(c) >= 5), 'ciudades: ninguna declara menos de 5 lugares (la meta del plan para un pueblo)', ready.filter(c => pisoDe(c) < 5).map(c => c.id));
t(ready.every(c => TZ[c.id]), 'ciudades: todas tienen su zona horaria', ready.filter(c => !TZ[c.id]).map(c => c.id));
t(ready.every(c => c.center && c.viewbox && c.cc && c.wikiWord && c.blurb), 'ciudades: todas tienen centro, caja de búsqueda, país, palabra de Wikipedia y descripción', ready.filter(c => !(c.center && c.viewbox && c.cc && c.wikiWord && c.blurb)).map(c => c.id));

// ---------- v57.1 · el buscador de ciudades del selector ----------
// Busca por el principio de cada palabra del nombre o del país: «lon» es Londres (no Barcelona ni Colonia, que lo llevan en el medio) y «san seb» es San Sebastián.
const { coincide } = await import('../../src/lib/utils.js');
const busca = q => ready.filter(c => coincide(q, c.name + ' ' + c.country)).map(c => c.name).sort();
const nombresDe = pais => ready.filter(c => c.country === pais).map(c => c.name).sort();
t(JSON.stringify(busca('lon')) === JSON.stringify(['Londres']), 'buscador: «lon» encuentra solo Londres (no Barcelona ni Colonia)', busca('lon'));
t(JSON.stringify(busca('amsterdam')) === JSON.stringify(['Ámsterdam']) && JSON.stringify(busca('AMSTERDAM')) === JSON.stringify(['Ámsterdam']), 'buscador: sin tilde y en mayúsculas encuentra Ámsterdam', busca('amsterdam'));
t(JSON.stringify(busca('SAN SEB')) === JSON.stringify(['San Sebastián']) && JSON.stringify(busca('  san  seb ')) === JSON.stringify(['San Sebastián']), 'buscador: varias palabras, mayúsculas y espacios de más → San Sebastián', busca('SAN SEB'));
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();   // (con las etapas del catálogo la lista crece: se compara contra otra forma de calcular lo mismo, no contra una lista fija)
const conPalabraQueEmpieza = p => ready.filter(c => norm(c.name + ' ' + c.country).split(/[^a-z0-9]+/).some(w => w.startsWith(p))).map(c => c.name).sort();
t(JSON.stringify(busca('sa')) === JSON.stringify(conPalabraQueEmpieza('sa')) && ['Salzburgo', 'San Sebastián', 'Sarajevo'].every(n => busca('sa').includes(n)), 'buscador: «sa» encuentra las que tienen una palabra que empieza así', busca('sa'));
t(JSON.stringify(busca('italia')) === JSON.stringify(nombresDe('Italia')) && nombresDe('Italia').length >= 9, 'buscador: el país «Italia» deja todas sus ciudades', busca('italia'));
t(JSON.stringify(busca('reino unido')) === JSON.stringify(nombresDe('Reino Unido')) && ['Edimburgo', 'Londres'].every(n => nombresDe('Reino Unido').includes(n)) && JSON.stringify(busca('paises bajos')) === JSON.stringify(nombresDe('Países Bajos')) && nombresDe('Países Bajos').includes('Ámsterdam') && JSON.stringify(busca('bosnia')) === JSON.stringify(nombresDe('Bosnia y Herzegovina')) && nombresDe('Bosnia y Herzegovina').includes('Sarajevo'), 'buscador: países con varias palabras (Reino Unido, Países Bajos) y Bosnia dejan todas sus ciudades', [busca('reino unido'), busca('paises bajos'), busca('bosnia')]);
t(busca('').length === ready.length && busca('   ').length === ready.length, 'buscador: sin texto están todas', busca('').length);
t(busca('zzzz').length === 0 && busca('ona').length === 0 && busca('lonx').length === 0, 'buscador: lo que no empieza ninguna palabra (zzzz, «ona» del medio de Barcelona) no encuentra nada', [busca('zzzz'), busca('ona'), busca('lonx')]);

// ---------- ids únicos en toda la app ----------
const todos = ready.flatMap(c => D.cityAll(c.id));   // v58.69: todo lo publicado, también los repetidos que no se ofrecen (un viaje guardado los puede usar)
const ids = new Map();
for (const it of todos) ids.set(it.id, (ids.get(it.id) || 0) + 1);
t([...ids.values()].every(n => n === 1), 'ids: ningún lugar repetido entre ciudades ni dentro de una', [...ids].filter(([, n]) => n > 1).map(([i]) => i).slice(0, 10));

// ---------- cada lugar trae lo que la app necesita ----------
const malos = [];
for (const c of ready) for (const it of new Set([...D.cityAll(c.id), ...D.cityItems(c.id)])) {   // (lo que se ofrece va aparte porque el que queda de un grupo de repetidos es una ficha nueva: otra duración y, a veces, otro horario)
  if (it.cat === 'paseo') continue;
  const f = [];
  if (!D.CATS[it.cat]) f.push('categoría');
  if (typeof it.name !== 'string' || it.name.length < 2) f.push('nombre');
  if (!Number.isFinite(it.lat) || !Number.isFinite(it.lng)) f.push('coordenadas');
  else if (it.cat !== 'excursion' && km({ lat: c.center[1], lng: c.center[0] }, it) > 20) f.push('lejos (' + Math.round(km({ lat: c.center[1], lng: c.center[0] }, it)) + ' km)');
  if (!HM.test(it.open) || !HM.test(it.close) || it.open >= it.close) f.push('horario ' + it.open + '-' + it.close);
  if (!Array.isArray(it.closed) || it.closed.some(d => !(d >= 0 && d <= 6))) f.push('días cerrados');
  if (!(it.visit >= 5 && it.visit <= 600)) f.push('visita ' + it.visit);
  if (!(it.price >= 0) || it.ticket !== (it.price > 0)) f.push('precio/entrada ' + it.price + '/' + it.ticket);
  if (typeof it.desc !== 'string' || it.desc.length < 5) f.push('descripción');
  if (f.length) malos.push(c.id + ' · ' + it.id + ' · ' + f.join(', '));
}
t(malos.length === 0, 'datos: todos los lugares tienen categoría, nombre, coordenadas cerca de su ciudad, horario válido, visita, precio y descripción', malos.slice(0, 12));

// ---------- los importados ----------
const gen = todos.filter(it => it.id.startsWith('wd-'));
t(gen.length > 3500, 'importados: se cargaron los de todas las ciudades', gen.length);
t(gen.every(it => /^wd-(Q\d+|osm[nwr]\d+)$/.test(it.id) && /estimad/.test(it.tip) && (it.wiki === null || /^[^ ]+$/.test(it.wiki))), 'importados: id estable de Wikidata, el consejo avisa lo estimado y el artículo no tiene espacios', gen.filter(it => !(/^wd-Q\d+$/.test(it.id) && /estimad/.test(it.tip) && (it.wiki === null || /^[^ ]+$/.test(it.wiki)))).map(it => it.id).slice(0, 5));
t(gen.every(it => !/^[A-Za-z ,'-]+ (in|of) [A-Z]/.test(it.desc) || /[ñáéíóú]/.test(it.desc)), 'importados: las descripciones no están en inglés', gen.filter(it => /^[A-Za-z ,'-]+ (in|of) [A-Z]/.test(it.desc) && !/[ñáéíóú]/.test(it.desc)).map(it => it.desc).slice(0, 5));

for (const c of ready) {
  const its = D.cityItems(c.id), mano = its.filter(it => !it.id.startsWith('wd-') && it.cat !== 'paseo'), imp = its.filter(it => it.id.startsWith('wd-'));
  if (!imp.length) continue;
  // dentro de cada categoría, los importados van después de todos los escritos a mano (la lista es el orden de importancia)
  const mal = [];
  for (const cat of Object.keys(D.CATS)) {
    const ult = its.map((it, i) => (it.cat === cat && !it.id.startsWith('wd-') ? i : -1)).reduce((a, b) => Math.max(a, b), -1);
    const prim = its.findIndex(it => it.cat === cat && it.id.startsWith('wd-'));
    if (prim >= 0 && ult > prim) mal.push(cat);
  }
  t(mal.length === 0, `${c.id}: los importados van al final de cada categoría (después de los escritos a mano)`, mal);
  // no repetir lo que ya estaba escrito a mano
  const rep = [];
  for (const g of imp) for (const m of mano) {
    const a = normalizar(g.name), b = normalizar(m.name), [co, la] = a.length <= b.length ? [a, b] : [b, a];
    if (km(g, m) < 0.25 && co.length >= 5 && (' ' + la + ' ').includes(' ' + co + ' ')) rep.push(g.name + ' = ' + m.name);
    else if (g.wiki && m.wiki && normalizar(g.wiki) === normalizar(m.wiki)) rep.push(g.name + ' = ' + m.name + ' (mismo artículo)');
  }
  t(rep.length === 0, `${c.id}: ningún importado repite uno escrito a mano`, rep.slice(0, 6));
  const total = D.cityAll(c.id).filter(it => it.id.startsWith('wd-') || !['paseo', 'excursion'].includes(it.cat)).length;   // v58.69: lo que trae el importador más lo escrito a mano, con los repetidos
  // v57.1: cada ciudad trae hasta su «tope» (120 las grandes, 50 las chicas, 40 Niza y Salzburgo) y menos si no hay tantos lugares conocidos; las 12 grandes de la v57 (con lo escrito a mano) quedan cerca de 120
  const tope = (CONF[c.id] || {}).tope || 120, chica = tope <= 50, v57 = ['madrid', 'barcelona', 'berlin', 'munich', 'roma', 'milan', 'venecia', 'lisboa', 'paris', 'praga', 'viena', 'londres'].includes(c.id);
  // Etapa 1: una ciudad con su propio «minimo» (pueblos y ciudades dentro de una región turística: Zermatt, Hallstatt, Sorrento…) se mide con ese mínimo; el resto, con 20 o 30 como siempre.
  const piso = (CONF[c.id] || {}).minimo || (chica ? 20 : 30);
  t(v57 ? total >= 100 && total <= 125 : total >= piso && total <= tope + 5, `${c.id}: ${total} lugares (${v57 ? 'cerca de 120' : 'hasta ' + tope + ', al menos ' + piso})`, total);
}

// ---------- el armado automático anda en todas las ciudades ----------
for (const c of ready) {
  D.setCityData(c.id);
  const dates = ['2027-03-01', '2027-03-02', '2027-03-03'];
  const t0 = Date.now();
  const r = autoPlan({ slots: [], start: dates[0], dates, days: 3, perDay: { monumento: 3, museo: 2, parque: 1, tienda: 0, excursion: 0 }, pace: 'normal', hotel: null, maxMs: 1200, center: { lat: c.center[1], lng: c.center[0] } });
  const ms = Date.now() - t0, usados = r.assign.map(x => x.id);
  // lo mínimo que se espera: 9 lugares (o el 60 % de la ciudad si es chica), pero nunca más del 80 % de lo que el perfil de la prueba (3 monumentos, 2 museos y 1 parque por día) le puede pedir:
  // un pueblo de montaña como Zermatt tiene 11 parques, 3 museos y 2 monumentos, y con un parque por día el armado propone 7 (no 9)
  // v58.61 · subidas (Franco, 29/12/2026): las cumbres, los glaciares y los casos dudosos de una ciudad con subidas el armado no los elige nunca
  // (siguen en el mapa), así que no cuentan para lo que se le puede pedir. Franco aceptó que Grindelwald quede con pocos lugares (de sus 7, cuatro
  // son cumbres o glaciares). En las ciudades sin subidas la cuenta es la de siempre.
  const elegibles = D.cityItems(c.id).filter(it => !esFueraDelArmado(it.id));
  const cuenta = {}; for (const it of elegibles) cuenta[it.cat] = (cuenta[it.cat] || 0) + 1;
  const capacidad = Math.min(cuenta.monumento || 0, 9) + Math.min(cuenta.museo || 0, 6) + Math.min(cuenta.parque || 0, 3);
  const piso = Math.min(9, Math.floor(elegibles.length * 0.6), Math.floor(capacidad * 0.8));
  t(r.assign.length >= piso && new Set(usados).size === usados.length && usados.every(id => D.BY_ID[id] && D.BY_ID[id].city === c.id), `${c.id}: el armado de 3 días propone ${r.assign.length} lugares, sin repetir y todos de la ciudad (${ms} ms)`, [r.assign.length, usados.length, new Set(usados).size]);
  t(ms < 4000, `${c.id}: el armado no se pasa de tiempo`, ms);
}
D.setCityData('paris');
done();
