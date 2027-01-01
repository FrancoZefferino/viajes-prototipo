// v58.72 · A qué hora termina el día (pedido de Franco del 31/12/2026: «que venga seteado 19:30 pero que lo puedan modificar»; «para Intenso, 20:30»)
//   · La hora recomendada depende del ritmo. Viene puesta en todos los días, así que NO puede volver «especial» a un día: hasta la v58.71 un día con
//     hora de fin no se ordenaba por cansancio (los días 3, 6 y 9) ni se repartía, porque casi ninguno la tenía.
//   · Un día con su hora propia o con traslado sí queda fijo, como siempre.
//   · Un día que arranca a la tarde (se llega de otra ciudad) se aprovecha: hasta media jornada del ritmo, si entra antes de la hora de terminar.
// El armado trabaja contra el reloj: se comprueban reglas, nunca un itinerario exacto (.claude/rules/motor.md).
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
const D = await import('../../src/data/index.js');
const A = await import('../../src/lib/autoplan.js');
const W = await import('../../src/lib/wizhours.js');
const { simulate, planDay } = await import('../../src/lib/optimizer.js');
const { desgloseDia, totalDia } = await import('../../src/lib/caminata.js');
const { getCity } = await import('../../src/data/cities.js');
const h = (a, b = 0) => a * 60 + b;

// ---------------------------------------------------------------- 1. las horas recomendadas
const rec = W.finRecomendado || (() => NaN), sin = A.finSinLimite || (() => NaN);
const FIN = { tranquilo: h(19, 30), normal: h(19, 30), intenso: h(20, 30) };
t(W.INICIO_RECOMENDADO === h(9), 'A1: el asistente propone empezar a las 09:00', W.INICIO_RECOMENDADO);
t(W.START_DEFAULT === h(9, 30), 'A2: la hora general de la app no cambia (09:30): los días armados a mano arrancan igual');
t(rec('tranquilo') === h(19, 30) && rec('normal') === h(19, 30), 'A3: Relajado y Equilibrado, 19:30', [rec('tranquilo'), rec('normal')]);
t(rec('intenso') === h(20, 30), 'A4: Intenso, 20:30', rec('intenso'));
t(rec(undefined) === h(19, 30) && rec('otro') === h(19, 30), 'A5: un ritmo que no se conoce no rompe nada');
t(sin('tranquilo') === h(19, 30) && sin('normal') === h(19, 30) && sin('intenso') >= h(20, 30), 'A6: sin límite, una tarde se puede usar hasta la hora recomendada (en Intenso, un poco más)', ['tranquilo', 'normal', 'intenso'].map(sin));

// ---------------------------------------------------------------- 2. el armado de verdad
const fecha = i => new Date(Date.UTC(2027, 2, 1 + i)).toISOString().slice(0, 10);   // el 1/3/2027 es lunes
const PER = { monumento: 3, museo: 2, parque: 1, tienda: 0, excursion: 0, paseo: 0 };
const arma = (city, days, { slot = null, slots = null, desde = 2, perDay, ...resto } = {}) => {
  D.setCityData(city);
  const c = getCity(city), dates = [...Array(days).keys()].map(i => fecha(desde + i));
  const r = A.autoPlan({ slots: slots || (slot ? dates.map(() => ({ keep: [], ...slot })) : []), start: dates[0], dates, days, perDay: { ...PER, ...(perDay || {}) }, pace: 'normal', hotel: null, maxMs: 2500, slack: true, center: { lat: c.center[1], lng: c.center[0] }, ...resto });
  return { r, city, dates, dias: dates.map((_, d) => r.assign.filter(a => a.day === d)) };
};
const aPie = (city, puestos, iso, dayFrom = null) => {
  if (!puestos.length) return 0;
  const dt = new Date(iso + 'T12:00:00'), ids = puestos.map(a => a.id);
  const ctx = { fixed: {}, outside: {}, after: {}, pause: {}, tour: {}, limitMax: null, dayFrom, wd: dt.getDay(), month: dt.getMonth() + 1, hotel: null, city, profile: {}, prefs: {}, startMin: 0, endMax: null, trf: {}, cut: null };
  return Math.round(totalDia(desgloseDia(simulate(planDay(ids, ctx), ctx))) * 10) / 10;
};
const cerrado = (id, iso) => { const it = D.BY_ID[id], dt = new Date(iso + 'T12:00:00'); return it.closed.includes(dt.getDay()) || !!(it.months && !it.months.includes(dt.getMonth() + 1)); };
// los pares de días que rompen la regla del cansancio (la misma cuenta que tests/unit/reparto.test.mjs)
const rompen = ({ city, dates, dias }, dayFrom, fijos = []) => {
  const km = dias.map((x, d) => aPie(city, x, dates[d], dayFrom)), mov = dias.map((x, d) => d).filter(d => dias[d].length && !fijos.includes(d)), valle = d => (d + 1) % 3 === 0;
  const cambian = (a, b) => dias[a].every(x => !cerrado(x.id, dates[b])) && dias[b].every(x => !cerrado(x.id, dates[a]));
  const mal = []; let pares = 0;
  for (const a of mov) for (const b of mov) {
    if (a >= b || !cambian(a, b)) continue;
    pares++;
    const liv = valle(a) === valle(b) ? b : (valle(a) ? a : b), otro = liv === a ? b : a;
    if (km[liv] > km[otro] + 0.05 + 1e-9) mal.push([a + 1, b + 1, km[a], km[b]]);
  }
  return { mal, km, pares };
};
const lugares = p => p.dias.map(x => x.length);

// 2a. con la hora general puesta en todos los días, el orden por cansancio sigue valiendo (también cuando la hora recorta: Intenso)
for (const [city, days, pace] of [['paris', 5, 'normal'], ['roma', 6, 'normal'], ['paris', 5, 'intenso']]) {
  const p = arma(city, days, { slot: { from: h(9), until: FIN[pace], general: true }, pace }), v = rompen(p, h(9));
  t(v.pares >= 6, `B1 (control) ${city}, ${days} días, ${pace}: hay días intercambiables para comparar`, v);
  t(!v.mal.length, `B2 ${city}, ${days} días, ${pace}, 09:00 a la hora recomendada: el día 3 es el que menos se camina y los demás van de más a menos`, v);
}
// 2b. …y si sobran días se reparte y quedan días libres igual que sin hora de fin (Brujas tiene contenido para unos 5)
{
  const a = arma('brujas', 10, { desde: 0, maxMs: 6000 }), b = arma('brujas', 10, { desde: 0, maxMs: 6000, slot: { from: h(9), until: h(19, 30), general: true } });
  const usados = p => p.dias.filter(x => x.length).length;
  t(a.r.free.length >= 2, 'B3 (control) Brujas, 10 días sin hora de fin: quedan días libres', lugares(a));
  t(b.r.free.length >= 2 && usados(b) <= usados(a) + 1, 'B4: con la hora general también (no estira las visitas a los diez días)', { sin: lugares(a), con: lugares(b) });
  t(b.r.assign.length >= a.r.assign.length - 1, 'B5: y no se pierden lugares', [a.r.assign.length, b.r.assign.length]);
}
// 2c. un día con su hora propia (o con traslado) no se mueve ni queda libre
{
  const slots = [...Array(10).keys()].map(i => (i === 8 ? { from: h(9), until: h(18), keep: [] } : { from: h(9), until: h(19, 30), general: true, keep: [] }));
  const p = arma('brujas', 10, { desde: 0, maxMs: 6000, slots });
  t(p.dias[8].length > 0 && !p.r.free.includes(8), 'B6: el día con hora propia se arma aunque sobren días', lugares(p));
  t(p.r.free.length >= 1, 'B7: los demás sí pueden quedar libres', p.r.free);
}

// 2d. llegar a la tarde: se arma algo antes de la hora de terminar
const tarde = (city, pace, from, until, o = {}) => arma(city, 3, { pace, slots: [{ from, ...(until ? { until } : {}), keep: [] }, { from: h(9), until: FIN[pace], general: true, keep: [] }, { from: h(9), until: FIN[pace], general: true, keep: [] }], ...o });
const noEntra = (ids, from, until) => ids.filter(id => {
  const it = D.BY_ID[id], open = it.open ? +it.open.slice(0, 2) * 60 + +it.open.slice(3) : 0; let close = it.close ? +it.close.slice(0, 2) * 60 + +it.close.slice(3) : 1440; if (close <= open) close += 1440;
  return Math.max(from + 15, open) + it.visit > Math.min(until, close);
});
for (const city of ['roma', 'madrid', 'paris']) {
  for (const [pace, from, until] of [['tranquilo', h(17, 30), h(19, 30)], ['normal', h(17, 30), h(19, 30)], ['tranquilo', h(15), h(19, 30)], ['normal', h(17, 30), 0], ['normal', h(18, 30), h(22)]]) {
    const p = tarde(city, pace, from, until), ids = p.dias[0].map(x => x.id), fin = until || sin(pace), hh = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
    const nom = `${city}, ${pace}, se arma desde las ${hh(from)} ${until ? 'hasta las ' + hh(until) : 'sin límite'}`;
    t(ids.length >= 1, `C1 ${nom}: el día de llegada no queda vacío`, lugares(p));
    t(!noEntra(ids, from, fin || h(24)).length, `C2 ${nom}: todo lo que entra se puede visitar antes de terminar`, noEntra(ids, from, fin));
    const min = p.dias[0].reduce((s, a) => s + D.BY_ID[a.id].visit + 15, 0);
    t(min <= A.dayBudgetOf(pace) / 2 + 1e-9 || min <= 0.8 * Math.max(0, 570 + A.dayBudgetOf(pace) * 1.25 - from) + 1e-9, `C3 ${nom}: no más de media jornada de su ritmo`, [min, A.dayBudgetOf(pace)]);
    t(p.dias[1].length >= 2 && p.dias[2].length >= 2, `C4 ${nom}: los otros días se arman igual`, lugares(p));
  }
}
// si no queda ni una hora y cuarto, no se arma (es lo que dice la pantalla: «Sin tiempo»)
for (const [pace, from, until] of [['normal', h(18, 30), h(19, 30)], ['tranquilo', h(18, 30), 0], ['normal', h(21, 30), 0], ['intenso', h(20, 30), 0]]) {
  const p = tarde('roma', pace, from, until);
  t(p.dias[0].length === 0, `C5: ${pace}, desde las ${from / 60} ${until ? 'hasta las ' + until / 60 : 'sin límite'}: no se arma`, lugares(p));
}
// una mañana o un mediodía no cambian: el tiempo que queda es el de siempre
{
  const B = A.dayBudgetOf('normal'), p = tarde('roma', 'normal', h(11), h(19, 30)), min = p.dias[0].reduce((s, a) => s + D.BY_ID[a.id].visit + 15, 0);
  t(min > 0 && min <= 0.8 * (570 + B * 1.25 - h(11)) + 1e-9, 'C6: arrancando a las 11:00 el día tiene el mismo lugar que antes', min);
}
// un día que se completa (con visitas tuyas) tampoco cambia
{
  D.setCityData('roma');
  const mio = D.cityItems('roma').find(i => i.cat === 'museo' && i.visit >= 120).id;
  const p = arma('roma', 2, { pace: 'tranquilo', slots: [{ from: h(17), until: h(19, 30), keep: [mio] }, { from: h(9), until: h(19, 30), general: true, keep: [] }] });
  t(p.dias[0].filter(a => a.id !== mio).length === 0, 'C7: un día tuyo que ya terminaste en Relajado a las 17:00 no se estira', lugares(p));
}
done();
