// Armado automático (v58.2): días variados («mechados» entre monumentos, museos y parques) y lo más importante de cada ciudad siempre adentro
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const D = await import('../../src/data/index.js');
const { autoPlan } = await import('../../src/lib/autoplan.js');
const { quickRoute } = await import('../../src/lib/optimizer.js');
const { getCity } = await import('../../src/data/cities.js');
const { perDayFrom, defaultPrefs } = await import('../../src/lib/prefs.js');

const CORE = ['monumento', 'museo', 'parque'];
const PD = { ...perDayFrom(defaultPrefs().interests), paseo: 0, tienda: 0, excursion: 0 };   // lo que arma la app sin tocar nada: 7 monumentos, 5 museos y 5 parques por día como máximo
const plan = (city, days, o = {}) => {
  D.setCityData(city);
  const c = getCity(city), dates = [...Array(days)].map((_, i) => `2027-03-${String(1 + i).padStart(2, '0')}`);
  return autoPlan({ slots: [], start: dates[0], dates, days, perDay: PD, pace: 'normal', hotel: null, maxMs: 900, center: { lat: c.center[1], lng: c.center[0] }, ...o });
};
const byDay = r => { const m = {}; for (const a of r.assign) (m[a.day] ||= []).push(a.id); return m; };
const counts = ids => { const k = { monumento: 0, museo: 0, parque: 0 }; for (const id of ids) if (CORE.includes(D.BY_ID[id].cat)) k[D.BY_ID[id].cat]++; return k; };
// un día «monótono»: 3 lugares principales o más y, al menos, el 80 % de un solo tipo
const monotone = r => Object.values(byDay(r)).filter(ids => { const k = counts(ids), n = k.monumento + k.museo + k.parque; return n >= 3 && Math.max(k.monumento, k.museo, k.parque) / n >= 0.8; }).length;
const kmOf = r => Object.values(byDay(r)).reduce((s, ids) => s + quickRoute(ids, null).km, 0);

// ciudades donde, sin variedad, aparecen días de «solo monumentos» o «solo museos»; cada una en 4 y en 5 días
const CITIES = ['londres', 'florencia', 'budapest', 'praga', 'paris', 'amsterdam'];
let mon = 0, monOff = 0, km = 0, kmOff = 0, hit = 0, want = 0, days = 0, over = [];
for (const city of CITIES) for (const n of [4, 5]) {
  const r = plan(city, n), off = plan(city, n, { varW: 0 });
  mon += monotone(r); monOff += monotone(off); km += kmOf(r); kmOff += kmOf(off); days += Object.keys(byDay(r)).length;
  const items = D.cityItems(city);
  const top = [...items.filter(i => i.cat === 'monumento').slice(0, 4), ...items.filter(i => i.cat === 'museo').slice(0, 2)].map(i => i.id);
  const ids = new Set(r.assign.map(a => a.id));
  hit += top.filter(i => ids.has(i)).length; want += top.length;
  // ningún día pasa los máximos (con la holgura de +2)
  if (Object.values(byDay(r)).some(d => { const k = counts(d); return k.monumento > 9 || k.museo > 7 || k.parque > 7; })) over.push(city + ' ' + n);
}
t(days >= 50, 'se armaron todos los días de las seis ciudades (4 y 5 días)', days);
t(over.length === 0, 'ningún día pasa los máximos por día (+2 de holgura)', over);
t(mon <= 3, `con la variedad casi no quedan días de un solo tipo (≤ 3 de ${days})`, { conVariedad: mon, sinVariedad: monOff });
t(mon * 2 <= monOff, 'y son la mitad o menos que sin variedad (varW: 0)', { conVariedad: mon, sinVariedad: monOff });
t(km <= kmOff * 1.25, 'la variedad no alarga los recorridos más de un 25 %', { km: +km.toFixed(1), kmSinVariedad: +kmOff.toFixed(1) });
t(hit / want >= 0.8, `lo más importante de cada ciudad entra (≥ 80 % de los 4 monumentos y 2 museos principales): ${hit}/${want}`, [hit, want]);

// ---- el caso que se perdía: Roma sin tocar nada tiene que llevar lo más importante (con el tiempo que le da la app a la búsqueda: de 3,5 a 9 segundos;
//      con 0,9 s, que usan las pruebas de arriba para ir rápido, a veces no alcanza a acomodar todo)
for (const n of [3, 4, 5]) {
  const ids = new Set(plan('roma', n, { maxMs: 3000 }).assign.map(a => a.id));
  t(['r-coliseo', 'r-foro', 'r-vaticanos'].every(i => ids.has(i)), `Roma, ${n} días: el Coliseo, el Foro y los Museos Vaticanos (lo nº 1 de cada tipo) entran`, ['r-coliseo', 'r-foro', 'r-vaticanos'].filter(i => !ids.has(i)));
  if (n >= 4) t(ids.has('r-panteon') && ids.has('r-trevi'), `Roma, ${n} días: y también el Panteón y la Fontana de Trevi`, ['r-panteon', 'r-trevi'].filter(i => !ids.has(i)));
}

// ---- con un solo tipo de lugar pedido no hay nada que mezclar: se arma igual
{
  const solo = plan('madrid', 3, { perDay: { monumento: 4, museo: 0, parque: 0, tienda: 0, excursion: 0, paseo: 0 } });
  const k = counts(solo.assign.map(a => a.id));
  t(solo.assign.length >= 6 && k.museo === 0 && k.parque === 0, 'solo monumentos: arma monumentos y nada más', k);
  const cero = plan('madrid', 3, { perDay: { monumento: 0, museo: 0, parque: 0, tienda: 0, excursion: 0, paseo: 0 } });
  t(cero.assign.length === 0, 'con todo en 0 no arma nada', cero.assign.length);
}
// ---- los imprescindibles y las entradas siguen mandando aunque rompan la variedad
{
  const museos = D.cityItems('madrid').filter(i => i.cat === 'museo').slice(0, 3).map(i => i.id);
  const r = plan('madrid', 3, { must: museos });
  const ids = new Set(r.assign.map(a => a.id));
  t(museos.every(id => ids.has(id)), 'tres museos imprescindibles entran aunque queden juntos', museos.filter(i => !ids.has(i)));
}
done();
