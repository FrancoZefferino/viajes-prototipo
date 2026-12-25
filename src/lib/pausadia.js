// =====================================================================
// PAUSAS ENTRE LUGARES · el día (v58.52 · Extensión Caminatas 2)
// Lo que la pantalla necesita saber de las pausas de un día. No es parte del armado: no decide el orden ni deja nada cambiado en el viaje;
// mira el día con la misma simulación que lo dibuja (evalDay, en dayfit.js).
//   dayGaps(steps)              → entre qué lugares se puede poner una pausa
//   lostOf(sim)                 → qué visitas se pierden en un día ya calculado: terminan después del cierre o se llega tarde a una hora fija
//   pauseTrial(d, id, m, outs)  → qué se perdería con una pausa de m minutos después de ese lugar, y cuánto puede durar sin perder nada
//   dayPauses(d, ev)            → las pausas del día, con sus horas y lo que hoy hacen perder
// «Perder» es lo que pidió Franco (25/12/2026): que avise si por la pausa una visita ya no entra en su horario. Lo que la pausa le hace al final
// del día («Hasta las…», la hora límite de un día de traslado) lo avisa el día como siempre: acá no se repite.
// =====================================================================
import { S } from './state.js';
import { BY_ID } from '../data/index.js';
import { evalDay, problemsOf } from './dayfit.js';
import { journeys } from './trip.js';
import { cleanPause, PAUSE_STEP, PAUSE_MIN } from './pausas.js';

const rootIdOf = s => s.it.parent || s.id;   // un tramo de un paseo apunta a su paseo, que es lo que está en el itinerario

// Entre qué lugares se puede poner una pausa: después de cada lugar que no es el último del día. Un paseo que viene en tramos (con visitas en su
// camino) tiene un solo hueco, después de su último tramo. { id: el lugar de antes, next: el de después, i: el paso tras el que va }
export function dayGaps(steps) {
  const ultimo = {};
  steps.forEach((s, i) => { ultimo[rootIdOf(s)] = i; });
  const out = [];
  steps.forEach((s, i) => { const id = rootIdOf(s); if (i < steps.length - 1 && ultimo[id] === i) out.push({ id, next: rootIdOf(steps[i + 1]), i }); });
  return out;
}

// Qué se pierde en un día ya calculado, un renglón por lugar y en el orden del recorrido:
//   kind 'tarde': se llega después de una entrada o de una hora fijada (step.fixed es esa hora y step.arrive, la llegada);
//   kind 'late':  la visita terminaría después del cierre (step.start, step.end y step.it.close).
// Un lugar cerrado ese día o fuera de temporada no entra acá: eso no depende de la hora.
export function lostOf(sim) {
  const out = new Map();
  for (const s of sim.steps) if (s.late && !out.has(rootIdOf(s))) out.set(rootIdOf(s), { key: rootIdOf(s) + '|tarde', rootId: rootIdOf(s), kind: 'tarde', step: s });
  for (const p of problemsOf(sim)) if (p.kind === 'late' && !out.has(p.rootId)) out.set(p.rootId, { key: p.rootId + '|late', rootId: p.rootId, kind: 'late', step: p.step });
  return [...out.values()].sort((a, b) => sim.steps.indexOf(a.step) - sim.steps.indexOf(b.step));
}

// El día como lo ve la persona: un día de cambio de ciudad empieza cuando termina el de la ciudad anterior (lo mismo que evalAll() para ese día)
const prevOf = d => { const J = journeys(); return d > 0 && J[d] && J[d - 1].date === J[d].date ? evalDay(d - 1, prevOf(d - 1)) : null; };
const evalNow = d => evalDay(d, prevOf(d));

// ¿Qué pasa si después del lugar `id`, en el día d, se para m minutos? No deja nada cambiado: prueba y deshace (como fitsOn, en dayfit.js).
//   outs: lugares de ese día que se verían «solo por fuera» (para probar esa salida antes de guardarla; el día se vuelve a ordenar como lo haría la pantalla).
// Devuelve { lost, best, active } o null si ese lugar no está ese día.
//   lost: lo que se pierde POR esta pausa: lo que no entra con ella y sí entra sin ella (las demás pausas del día quedan como están).
//   best: m si no se pierde nada; si no, la pausa más larga (de a 15 minutos) con la que no se pierde nada; 0 si no entra ninguna.
//   active: la pausa cuenta (después de ese lugar hay otro). Al pasar un lugar a «solo por fuera» el día se vuelve a ordenar: el lugar de la pausa
//           puede quedar último, o perderse otra visita. Quien ofrece esa salida mira esto antes de ofrecerla.
export function pauseTrial(d, id, m, outs = []) {
  const es = S.assign.filter(a => a.day === d && a.id === id && BY_ID[a.id]);
  if (!es.length) return null;
  const viejas = es.map(e => [e, Object.prototype.hasOwnProperty.call(e, 'pause'), e.pause]);
  const marcas = outs.map(x => S.assign.find(a => a.day === d && a.id === x)).filter(a => a && !a.outside);
  const poner = min => { es.forEach((e, i) => { if (i === 0 && min > 0) e.pause = { m: min }; else delete e.pause; }); };
  try {
    marcas.forEach(a => { a.outside = true; });
    poner(0);
    const sin = new Set(lostOf(evalNow(d).sim).map(x => x.key));
    let active = false;
    const con = (min, mirar) => { poner(min); const sim = evalNow(d).sim; if (mirar) active = sim.steps.some(x => x.pause > 0 && rootIdOf(x) === id); return lostOf(sim).filter(x => !sin.has(x.key)); };
    const lost = con(m, true);
    let best = m;
    if (lost.length) { best = 0; for (let x = m - PAUSE_STEP; x >= PAUSE_MIN; x -= PAUSE_STEP) if (!con(x).length) { best = x; break; } }
    return { lost, best, active };
  } finally {
    marcas.forEach(a => { delete a.outside; });
    viejas.forEach(([e, tenia, v]) => { if (tenia) e.pause = v; else delete e.pause; });
  }
}

// Las pausas del día d, en el orden del recorrido (ev: el día ya calculado, si se tiene). Cada una: { id, m, n?, active, i, from, to, lost, best }
//   active: cuenta (hay otro lugar después). i: el paso tras el que va; from y to: de qué hora a qué hora. lost y best: como en pauseTrial.
//   La del último lugar del día no cuenta: active false, i −1, sin horas.
export function dayPauses(d, ev = evalNow(d)) {
  const out = [], vistos = new Set();
  for (const a of S.assign) {
    if (a.day !== d || !BY_ID[a.id] || vistos.has(a.id)) continue;
    const p = cleanPause(a.pause);
    if (!p) continue;
    vistos.add(a.id);
    const i = ev.sim.steps.findIndex(s => s.pause > 0 && rootIdOf(s) === a.id);
    if (i < 0) { out.push({ id: a.id, ...p, active: false, i: -1, from: null, to: null, lost: [], best: p.m }); continue; }
    const s = ev.sim.steps[i], r = pauseTrial(d, a.id, s.pause);
    out.push({ id: a.id, ...p, m: s.pause, active: true, i, from: s.end, to: s.end + s.pause, lost: r ? r.lost : [], best: r ? r.best : s.pause });
  }
  return out.sort((x, y) => (x.i < 0) - (y.i < 0) || x.i - y.i);
}
