// =====================================================================
// PAUSAS ENTRE LUGARES · el día (v58.52 · Extensión Caminatas 2)
// Lo que la pantalla necesita saber de las pausas de un día. No es parte del armado: no decide el orden ni deja nada cambiado en el viaje;
// mira el día con la misma simulación que lo dibuja (evalDay, en dayfit.js).
//   dayGaps(steps)              → entre qué lugares se puede poner una pausa
//   lostOf(sim, d)              → qué visitas se pierden en un día ya calculado: terminan después del cierre o se llega tarde a una hora fija
//   chainDays(d)                → la jornada d y las que le siguen ese mismo día (un día de cambio de ciudad son dos jornadas)
//   pauseTrial(d, id, m, outs)  → qué se perdería con una pausa de m minutos después de ese lugar, y cuánto puede durar sin perder nada
//   dayPauses(d, ev)            → las pausas del día, con sus horas y lo que hoy hacen perder
//   jointLost(d, filas, ev)     → lo que se pierde por varias pausas juntas y ninguna explica sola
//   lostShort / lostLong        → los textos del aviso (el horario de un lugar que no está confirmado se marca como tal)
//   groupPause(d, id)           → la pausa de un lugar en un día (si el lugar quedó repetido, la que usa el armado)
//   pauseKey(d)                 → las pausas de un día en una línea (para la clave de lo que se guarda en memoria por día)
//   takePauses / givePauses / settlePauses → al «Replanificar», la pausa sigue a su lugar
//   repairWithPauses(...)       → el repaso final del asistente se hace sin pausas; después vuelven a su lugar y se dice qué no entra por ellas
// «Perder» es lo que pidió Franco (25/12/2026): que avise si por la pausa una visita ya no entra en su horario. Lo que la pausa le hace al final
// del día («Hasta las…», la hora límite de un día de traslado) lo avisa el día como siempre: acá no se repite.
// =====================================================================
import { S } from './state.js';
import { BY_ID } from '../data/index.js';
import { evalDay, problemsOf } from './dayfit.js';
import { journeys } from './trip.js';
import { cleanPause, PAUSE_STEP, PAUSE_MIN } from './pausas.js';
import { hoursSuffix } from './estado.js';
import { fmt, fmtDur } from './utils.js';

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
// d (opcional): la jornada de esa simulación. Con ella, cada renglón lleva su jornada (day) y la clave la incluye: así se pueden juntar renglones de dos
// jornadas del mismo día sin confundir un lugar con otro.
export function lostOf(sim, d = null) {
  const out = new Map(), pre = d == null ? '' : d + ':', mas = d == null ? {} : { day: d };
  for (const s of sim.steps) if (s.late && !out.has(rootIdOf(s))) out.set(rootIdOf(s), { key: pre + rootIdOf(s) + '|tarde', rootId: rootIdOf(s), kind: 'tarde', step: s, ...mas });
  for (const p of problemsOf(sim)) if (p.kind === 'late' && !out.has(p.rootId)) out.set(p.rootId, { key: pre + p.rootId + '|late', rootId: p.rootId, kind: 'late', step: p.step, ...mas });
  return [...out.values()].sort((a, b) => sim.steps.indexOf(a.step) - sim.steps.indexOf(b.step));
}

// El día como lo ve la persona: un día de cambio de ciudad empieza cuando termina el de la ciudad anterior (lo mismo que evalAll() para ese día)
const prevOf = d => { const J = journeys(); return d > 0 && J[d] && J[d - 1].date === J[d].date ? evalDay(d - 1, prevOf(d - 1)) : null; };
const evalNow = d => evalDay(d, prevOf(d));

// Un día de cambio de ciudad son dos jornadas con la misma fecha: la segunda empieza cuando termina la primera (salvo que un traslado cargado diga otra
// cosa), así que una pausa en la primera también corre la segunda. Lo encontró la revisión independiente (25/12/2026): sin un traslado cargado, cuatro
// horas de pausa en París dejaban el Coliseo fuera de su horario y la pausa no avisaba nada.
// chainDays(d): la jornada d y las que le siguen ese mismo día (en un día común, solo d).
export function chainDays(d) {
  const J = journeys(), out = [d];
  for (let k = d + 1; J[d] && J[k] && J[k].date === J[d].date; k++) out.push(k);
  return out;
}
// Lo que se pierde de la jornada d en adelante, ese mismo día (ev: la jornada d ya calculada). Cada renglón lleva su jornada.
function lostFrom(d, ev = evalNow(d)) {
  const out = [];
  let cur = ev;
  for (const k of chainDays(d)) { if (k !== d) cur = evalDay(k, cur); out.push(...lostOf(cur.sim, k)); }
  return out;
}

// ¿Qué pasa si después del lugar `id`, en el día d, se para m minutos? No deja nada cambiado: prueba y deshace (como fitsOn, en dayfit.js).
//   outs: lugares de ese día que se verían «solo por fuera» (para probar esa salida antes de guardarla; el día se vuelve a ordenar como lo haría la pantalla).
//         Cada uno es un id o { id, day } (el lugar puede estar en la jornada siguiente del mismo día).
// Devuelve { lost, best, active } o null si ese lugar no está ese día.
//   lost: lo que se pierde POR esta pausa: lo que no entra con ella y sí entra sin ella (las demás pausas del día quedan como están). Se mira la jornada d
//         y las que le siguen ese mismo día (chainDays): cada renglón dice en cuál está (day).
//   best: m si no se pierde nada; si no, la pausa más larga (de a 15 minutos) con la que no se pierde nada; 0 si no entra ninguna.
//   active: la pausa cuenta (después de ese lugar hay otro). Al pasar un lugar a «solo por fuera» el día se vuelve a ordenar: el lugar de la pausa
//           puede quedar último, o perderse otra visita. Quien ofrece esa salida mira esto antes de ofrecerla.
export function pauseTrial(d, id, m, outs = []) {
  const es = S.assign.filter(a => a.day === d && a.id === id && BY_ID[a.id]);
  if (!es.length) return null;
  const viejas = es.map(e => [e, Object.prototype.hasOwnProperty.call(e, 'pause'), e.pause]);
  const dias = chainDays(d), marcas = outs.map(x => (typeof x === 'string' ? { id: x } : x)).map(o => S.assign.find(a => a.id === o.id && (o.day == null ? dias.includes(a.day) : a.day === o.day && dias.includes(a.day)))).filter(a => a && !a.outside);
  const poner = min => { es.forEach((e, i) => { if (i === 0 && min > 0) e.pause = { m: min }; else delete e.pause; }); };
  try {
    marcas.forEach(a => { a.outside = true; });
    poner(0);
    const sin = new Set(lostFrom(d).map(x => x.key));
    let active = false;
    const con = (min, mirar) => { poner(min); const ev = evalNow(d); if (mirar) active = ev.sim.steps.some(x => x.pause > 0 && rootIdOf(x) === id); return lostFrom(d, ev).filter(x => !sin.has(x.key)); };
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
    vistos.add(a.id);
    const p = groupPause(d, a.id);
    if (!p) continue;
    const i = ev.sim.steps.findIndex(s => s.pause > 0 && rootIdOf(s) === a.id);
    if (i < 0) { out.push({ id: a.id, ...p, active: false, i: -1, from: null, to: null, lost: [], best: p.m }); continue; }
    const s = ev.sim.steps[i], r = pauseTrial(d, a.id, s.pause);
    out.push({ id: a.id, ...p, m: s.pause, active: true, i, from: s.end, to: s.end + s.pause, lost: r ? r.lost : [], best: r ? r.best : s.pause });
  }
  return out.sort((x, y) => (x.i < 0) - (y.i < 0) || x.i - y.i);
}

// Lo que se pierde por las pausas del día EN CONJUNTO y ninguna fila dice. Cada pausa muestra lo que se pierde POR ella (lo que entraría sacándola);
// con dos pausas largas que, cada una por su lado, ya hacen perder la misma visita, ninguna la «explica» sola y el aviso no saldría en ningún lado.
// filas: lo que devolvió dayPauses(d, ev). Devuelve renglones como los de lostOf: lo que hoy se pierde, no está en ninguna fila y sin pausas entraría.
// Mira, como las filas, la jornada d y las que le siguen ese mismo día. Lo que NO junta son pausas de dos jornadas distintas del mismo día (una en cada
// ciudad): si entre las dos hacen perder algo que ninguna explica sola, lo sigue avisando el día de siempre (la visita fuera de horario), sin nombrar la pausa.
export function jointLost(d, filas, ev = evalNow(d)) {
  if (filas.filter(x => x.active).length < 2) return [];   // con una sola pausa, lo que se pierde por ella ya está en su fila
  const dichas = new Set(filas.flatMap(x => x.lost.map(l => l.key)));
  const falta = lostFrom(d, ev).filter(l => !dichas.has(l.key));
  if (!falta.length) return [];
  const es = S.assign.filter(a => a.day === d && a.pause !== undefined), viejas = es.map(e => e.pause);
  try {   // sin ninguna pausa (se apagan sin sacar la marca, para no cambiarle el orden a los datos de la visita)
    es.forEach(e => { e.pause = undefined; });
    const sin = new Set(lostFrom(d).map(x => x.key));
    return falta.filter(l => !sin.has(l.key));
  } finally { es.forEach((e, i) => { e.pause = viejas[i]; }); }
}

/* ---------------- los textos del aviso ---------------- */
const lista = a => (a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1]);
const lugarDe = l => BY_ID[l.rootId] || l.step.it;   // de un paseo en tramos se nombra el paseo, que es lo que está en el itinerario
// El aviso corto: qué no entra por esta pausa (la fila del día) o por las pausas del día en conjunto (varias = true)
export function lostShort(lost, varias = false) {
  const con = varias ? 'Con las pausas de este día' : 'Con esta pausa', n = lista(lost.map(l => `«${lugarDe(l).name}»`));
  if (lost.every(l => l.kind === 'tarde')) return `${con} no llegás a tiempo a ${n}.`;
  if (lost.every(l => l.kind === 'late')) return `${con} no ${lost.length === 1 ? 'entra' : 'entran'} ${n}.`;
  return `${con} no entran en su horario ${n}.`;
}
// El aviso con las horas (la ventana), un renglón por visita que se pierde con una pausa de m minutos. Regla de datos del proyecto: lo estimado no
// se presenta como confirmado, así que la hora de cierre lleva la misma marca que en la ficha del lugar («(estimado)», «(sin confirmar)», «(aprox.)»).
export function lostLong(l, m) {
  const s = l.step, it = lugarDe(l);
  if (l.kind === 'tarde') return `Con una pausa de ${fmtDur(m)} no llegás a «${it.name}» a las ${fmt(s.fixed)}: llegarías a las ${fmt(s.arrive)}.`;
  const hs = hoursSuffix(it);
  return `Con una pausa de ${fmtDur(m)}, la visita a «${it.name}» sería de ${fmt(s.start)} a ${fmt(s.end)} y cierra a las ${it.close}${hs ? ' ' + hs : ''}.`;
}

// La pausa de un lugar en un día. Un lugar puede haber quedado dos veces el mismo día (solo con una copia o un enlace viejos): vale la de la
// última visita del grupo que tenga una, que es la que usa el armado (makeCtx, en optimizer.js). null si no tiene.
export function groupPause(d, id) {
  let p = null;
  for (const a of S.assign) if (a.day === d && a.id === id) p = cleanPause(a.pause) || p;
  return p;
}

/* ---------------- «Replanificar»: la pausa sigue a su lugar ---------------- */
// El asistente reemplaza las visitas de los días que vuelve a armar por otras nuevas. Lo que Franco eligió es «pausa después de este lugar»:
// si el lugar vuelve (el mismo día u otro), vuelve con su pausa; si ya no está, la pausa se va con él y se avisa.
// takePauses(viejas): las pausas de las visitas que se van, por lugar (de cada lugar, la primera que valga).
export function takePauses(viejas) {
  const m = new Map();
  for (const a of viejas) { const p = cleanPause(a.pause); if (p && !m.has(a.id)) m.set(a.id, p); }
  return m;
}
// givePauses(pausas, nuevas): cada lugar que vuelve recibe su pausa, una sola vez (una visita que ya trae la suya no se pisa).
// Devuelve a qué visitas se les dio y de qué lugar era cada una (para settlePauses). Se llama después del repaso del armado, con las visitas
// que quedaron (repairWithPauses, más abajo): una visita que el repaso cambió por otro lugar ya tiene su lugar nuevo y no recibe la pausa del viejo.
export function givePauses(pausas, nuevas) {
  const dadas = new Map(), usados = new Set();
  for (const e of nuevas) {
    const p = pausas.get(e.id);
    if (!p || usados.has(e.id)) continue;
    usados.add(e.id);
    if (cleanPause(e.pause)) continue;
    e.pause = { ...p }; dadas.set(e, e.id);
  }
  return dadas;
}
// settlePauses(pausas, dadas): cierra la cuenta. Si una visita que recibió una pausa ya no es de ese lugar, se le quita (la pausa era del lugar).
// Devuelve los lugares cuya pausa ya no está en el viaje (no volvieron, o el repaso los cambió por otro o los sacó), para avisarlo.
export function settlePauses(pausas, dadas) {
  for (const [e, id] of dadas) if (e.id !== id) delete e.pause;
  const quedan = new Set(S.assign.filter(a => cleanPause(a.pause)).map(a => a.id));
  return [...pausas.keys()].filter(id => !quedan.has(id));
}

// Las pausas de un día en una línea: «lugar:minutos», en el orden del viaje. Lo que se guarda en memoria por día (las sugerencias de «termina temprano»)
// la lleva en su clave: con otra pausa, o la misma en otro lugar, la cuenta es otra. El nombre no entra: no mueve ninguna hora.
export function pauseKey(d) {
  return S.assign.filter(a => a.day === d && cleanPause(a.pause)).map(a => a.id + ':' + a.pause.m).join(',');
}

/* ---------------- el repaso final del asistente no ve las pausas ---------------- */
// Franco eligió (25/12/2026): el asistente arma como siempre, sin descontar las pausas; si por una pausa algo no entra, «sale el aviso y vos decidís si
// sacás un lugar o acortás una pausa». La búsqueda del asistente no las ve (recibe solo los lugares). Su repaso final (repairDays, en dayfit.js) sí las
// vería, porque mira el día con la simulación de siempre: pasaría de día, cambiaría o sacaría un lugar por culpa de una pausa, sin preguntar, y al
// reordenarse el día la pausa podía quedar en el último lugar, donde ya no cuenta (se perdían el lugar y la pausa). Lo encontró la revisión independiente.
// Por eso el repaso se hace con todas las pausas apagadas y recién después cada pausa vuelve a su lugar.
//   pausas: lo que devolvió takePauses() con las visitas que el asistente reemplaza · fresh: las visitas nuevas (lo único que el repaso puede tocar)
//   repair: () => repairDays({ … }) · days: los días que se armaron
// Devuelve { fit, sinPausa, porPausas }: lo que devolvió el repaso; los lugares cuya pausa ya no está en el viaje (settlePauses); y las visitas de esos
// días que no entran en su horario POR las pausas, [{ id, day }], para que el asistente lo avise al terminar.
export function repairWithPauses(pausas, fresh, repair, days = []) {
  const ocultas = S.assign.filter(a => a.pause !== undefined).map(a => [a, a.pause]);
  let fit;
  try { ocultas.forEach(([a]) => { a.pause = undefined; }); fit = repair(); }   // se apagan sin sacar la marca (no le cambia el orden a los datos de la visita)
  finally { ocultas.forEach(([a, p]) => { a.pause = p; }); }
  const dadas = givePauses(pausas, fresh.filter(e => S.assign.includes(e)));
  const sinPausa = settlePauses(pausas, dadas);
  // se miran los días armados y las demás jornadas de esas mismas fechas (la pausa que corre una ciudad puede estar en la jornada de la ciudad anterior)
  const J = journeys(), fechas = new Set([...days].map(d => J[d] && J[d].date)), vistos = new Set(), porPausas = [];
  for (const d of J.map((j, k) => k).filter(k => fechas.has(J[k].date))) {
    if (!S.assign.some(a => a.day === d && cleanPause(a.pause))) continue;
    const ev = evalNow(d), filas = dayPauses(d, ev);
    for (const l of [...filas.flatMap(x => x.lost), ...jointLost(d, filas, ev)]) if (!vistos.has(l.key)) { vistos.add(l.key); porPausas.push({ id: l.rootId, day: l.day }); }
  }
  return { fit, sinPausa, porPausas };
}
