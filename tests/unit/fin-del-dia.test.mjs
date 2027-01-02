// v58.72 · A qué hora termina el día (pedido de Franco del 31/12/2026: «que venga seteado 19:30 pero que lo puedan modificar»; «para Intenso, 20:30»)
//   · La hora recomendada depende del ritmo. Viene puesta en todos los días, así que NO puede volver «especial» a un día: hasta la v58.71 un día con
//     hora de fin no se ordenaba por cansancio (los días 3, 6 y 9) ni se repartía, porque casi ninguno la tenía.
//   · Un día con su hora propia o con traslado sí queda fijo, como siempre.
//   · Un día que arranca a la tarde (se llega de otra ciudad) se aprovecha: hasta media jornada del ritmo, si entra antes de la hora de terminar.
// El armado trabaja contra el reloj: se comprueban reglas, nunca un itinerario exacto (.claude/rules/motor.md).
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
import { atrasos } from '../support/primeros.mjs';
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
// los pares de días que rompen la regla del cansancio (la misma cuenta que tests/unit/reparto.test.mjs; v58.74: solo decide entre los días que se pueden
// intercambiar sin atrasar lo más importante)
const rompen = ({ city, dates, dias }, dayFrom, fijos = []) => {
  const km = dias.map((x, d) => aPie(city, x, dates[d], dayFrom)), mov = dias.map((x, d) => d).filter(d => dias[d].length && !fijos.includes(d)), valle = d => (d + 1) % 3 === 0;
  const cambian = (a, b) => dias[a].every(x => !cerrado(x.id, dates[b])) && dias[b].every(x => !cerrado(x.id, dates[a]));
  const mal = [], atraso = atrasos(D.cityItems(city), dias); let pares = 0, comparados = 0;
  for (const a of mov) for (const b of mov) {
    if (a >= b || !cambian(a, b)) continue;
    pares++;
    const asi = atraso(a, a + 1) + atraso(b, b + 1), cambiados = atraso(a, b + 1) + atraso(b, a + 1);
    if (cambiados < asi) mal.push([a + 1, b + 1, 'lo más importante podía ir antes']);
    if (cambiados !== asi) continue;
    comparados++;
    const liv = valle(a) === valle(b) ? b : (valle(a) ? a : b), otro = liv === a ? b : a;
    if (km[liv] > km[otro] + 0.05 + 1e-9) mal.push([a + 1, b + 1, km[a], km[b]]);
  }
  return { mal, km, pares, comparados };
};
const lugares = p => p.dias.map(x => x.length);

// 2a. con la hora general puesta en todos los días, el orden por cansancio sigue valiendo (también cuando la hora recorta: Intenso)
for (const [city, days, pace] of [['paris', 5, 'normal'], ['roma', 6, 'normal'], ['paris', 5, 'intenso']]) {
  const p = arma(city, days, { slot: { from: h(9), until: FIN[pace], general: true }, pace }), v = rompen(p, h(9));
  t(v.pares >= 6 && v.comparados >= 2, `B1 (control) ${city}, ${days} días, ${pace}: hay días intercambiables para comparar`, v);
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

// ---------------------------------------------------------------- 3. ningún día tiene tiempo: lo que no puede faltar va igual
// (revisión independiente del 1/1/2027: con la hora de terminar puesta, una noche de paso dejaba afuera la entrada comprada y el imprescindible, sin decirlo)
const noche = (city, slots, o = {}) => { const p = arma(city, slots.length, { slots: slots.map(s => ({ keep: [], ...s })), ...o }); return { ...p, ids: p.dias.map(x => x.map(a => a.id)), faltan: p.r.noEntraron || [] }; };
const TARDE = { from: h(18, 30), until: h(19, 30), general: true }, entrada = (id, i, time = '20:30') => ({ placeId: id, date: fecha(2 + i), time });
{
  const p = noche('roma', [TARDE], { tickets: [entrada('r-coliseo', 0)] });
  t(p.ids[0].join() === 'r-coliseo', 'D1: la entrada comprada para esa noche sigue en el itinerario', p.ids);
  const s = noche('roma', [{ from: h(9), until: h(8) }], { tickets: [entrada('r-coliseo', 0, '09:00')] });
  t(s.ids[0].join() === 'r-coliseo', 'D2: también el día que se sale temprano', s.ids);
  const dos = noche('roma', [TARDE, TARDE], { tickets: [entrada('r-coliseo', 0), entrada('r-coliseo', 1)] });
  t(dos.ids[0].join() === 'r-coliseo' && dos.ids[1].join() === 'r-coliseo', 'D3: y si hay entrada para dos noches, va en las dos', dos.ids);
}
{
  const p = noche('roma', [TARDE], { must: ['r-trevi'] });
  t(p.ids[0].join() === 'r-trevi' && !p.faltan.length, 'D4: un imprescindible corto que cabe antes de la hora de terminar entra (20 minutos, abierto siempre), y nada más', [p.ids, p.faltan]);
  const c = noche('roma', [TARDE], { must: ['r-coliseo'] });
  t(!c.ids[0].length && c.faltan.join() === 'r-coliseo', 'D5: uno que no cabe (2 horas, cierra 18:30) no se pone fuera de hora: se devuelve para decirlo', [c.ids, c.faltan]);
  const v = noche('roma', [TARDE], { must: ['r-trevi', 'r-espana'] });
  t(v.ids[0].join() === 'r-trevi' && v.faltan.join() === 'r-espana', 'D6: si caben de a uno, el segundo se devuelve', [v.ids, v.faltan]);
  const w = noche('roma', [TARDE, TARDE], { must: ['r-trevi', 'r-espana'] });
  t(w.ids[0].join() === 'r-trevi' && w.ids[1].join() === 'r-espana' && !w.faltan.length, 'D7: …o va la otra noche, si hay', [w.ids, w.faltan]);
  const e = noche('roma', [TARDE], { must: ['r-trevi'], tickets: [entrada('r-coliseo', 0, '19:00')] });
  t(e.ids[0].join() === 'r-coliseo' && e.faltan.join() === 'r-trevi', 'D8: la noche que tiene una entrada no se llena: lo otro se devuelve', [e.ids, e.faltan]);
  const x = noche('roma', [TARDE], { must: ['r-trevi'], exclude: ['r-trevi'] });
  t(!x.ids[0].length && !x.faltan.length, 'D9: lo que ya está en otra parte del viaje (o se excluyó) ni se repite ni se reclama', [x.ids, x.faltan]);
  const n = noche('roma', [TARDE, { from: h(9), until: h(19, 30), general: true }], { must: ['r-coliseo'] });
  t(!n.ids[0].length && n.ids[1].includes('r-coliseo') && !n.faltan.length, 'D10: si otro día tiene tiempo, el imprescindible va ahí, como siempre', [n.ids, n.faltan]);
}
{
  const p = noche('hallstatt', [TARDE], { paseoFijo: 'w-hallstatt-orilla-del-lago' });
  t(p.ids[0].join() === 'w-hallstatt-orilla-del-lago' && !p.r.notes.some(x => /no entró/.test(x)), 'D11: el paseo del pueblo (media hora) también entra en una noche de paso', [p.ids, p.r.notes]);
  const q = noche('hallstatt', [{ from: h(19), until: h(19, 30), general: true }], { paseoFijo: 'w-hallstatt-orilla-del-lago' });
  t(!q.ids[0].length && q.r.notes.some(x => /no entró/.test(x)), 'D12: y si no cabe, lo dice como siempre', [q.ids, q.r.notes]);
  // un lugar al que se sube en funicular: también cuenta el viaje (Welterbe-Blick: 25 min para llegar, 15 de visita y 30 de funicular)
  const subir = until => noche('hallstatt', [{ from: h(9), until, general: true }], { must: ['wd-osmn7570123878'] }), no = subir(h(10)), si = subir(h(10, 12));
  t(!no.ids[0].length && no.faltan.join() === 'wd-osmn7570123878', 'D13: con una hora no alcanza para subir en funicular, ver y bajar: se devuelve', [no.ids, no.faltan]);
  t(si.ids[0].join() === 'wd-osmn7570123878' && !si.faltan.length, 'D14: con 1 h 12 min, sí', [si.ids, si.faltan]);
}

// ---------------------------------------------------------------- 4. los días solo se cambian entre sí si terminan a la misma hora
// (sin esto, el orden por cansancio podía pasar un día largo a uno que termina temprano)
{
  const corto = d => d % 2 === 1, p = arma('roma', 6, { maxMs: 4000, slots: [...Array(6).keys()].map(d => ({ from: h(9), until: corto(d) ? h(13) : h(19, 30), general: true, keep: [] })) });
  const min = p.dias.map(x => x.reduce((s, a) => s + D.BY_ID[a.id].visit + 15, 0)), cabe = h(13) - h(9) + 15;
  t(p.dias.every(x => x.length), 'E1 (control): los seis días tienen visitas', lugares(p));
  t(min.every((m, d) => !corto(d) || m <= cabe), 'E2: lo que va en un día que termina a las 13:00 entra antes de las 13:00', min);
  t(Math.min(...min.filter((_, d) => !corto(d))) > cabe, 'E3 (control): los otros llevan más que eso', min);
}
done();
