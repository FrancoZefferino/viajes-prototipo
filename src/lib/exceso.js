// =====================================================================
// v58.53 · Caminatas 3: EL DÍA QUE SUPERA LA PREFERENCIA DE CAMINATA (definido con Franco el 23 y el 25/12/2026)
// Al terminar el armado automático, los días que quedan por encima del máximo de caminata más la franja de 10 % se listan en una ventana y el
// viajero elige, día por día, dejarlos así o ajustarlos. Este archivo dice qué días se pasan, qué haría el ajuste y lo aplica.
//
// El número que se compara es el «A pie» que se ve en el día (lib/caminata.js: traslados a pie + paseos + 200 m por visita y, desde la v58.58,
// lo que se camina hasta las estaciones de los tramos en transporte con línea), a un decimal.
// A esa altura el armado ya pasó a transporte los tramos que hacía falta para su propia cuenta (paso 3 de simulate(): traslados a pie + paseos +
// visitas, SIN las estaciones). Un día que se pasa por las estaciones puede conservar tramos a pie, a propósito: pasarlos a transporte no servía
// (tramos cortos y sin línea; ver scripts/transporte/LEEME.md, sección 3c). Así que lo único que se toca acá es el paseo a pie; lo que se camina
// hasta las estaciones no se puede bajar: si el día se pasa por eso y no tiene paseo, se dice y no hay ajuste.
// El ajuste toca SOLO paseos a pie, en este orden:
//   1. lo cambia por otro más corto de la misma ciudad, de los que el armado dejó afuera (spare.paseo);
//   2. lo pasa a otro día de la misma ciudad armado en esta corrida, donde entre y que no quede pasado (nunca a un día sin visitas: un día
//      que el armado dejó libre queda libre);
//   3. lo saca.
// Nunca saca ni cambia un monumento, un museo o un parque. Pasar o sacar el paseo no puede dejar el día con menos de 3 visitas (cuentan
// monumentos, museos, parques, excursiones y paseos). No toca imprescindibles, lo que tiene hora fija o entrada, las caminatas propias ni lo
// que ya estaba en el día antes de la corrida. Un paseo con una pausa del viajero se puede pasar de día (con su pausa), no cambiar ni sacar.
// Todo o nada: si el día no queda dentro del máximo más la franja, no se cambia nada y se dice por qué.
// No usa el reloj: el mismo viaje da siempre el mismo ajuste.
// =====================================================================
import { S } from './state.js';
import { BY_ID } from '../data/index.js';
import { journeys, jour } from './trip.js';
import { walkLimits, profileFor, WALK_TOL } from './prefs.js';
import { desgloseDia, totalDia } from './caminata.js';
import { dayBudgetOf } from './autoplan.js';
import { evalUpTo, entriesOf, locked, closedOnDay, dayHas, look, fails, moveEntry, addKm, roomOn } from './dayfit.js';
import { paseoDePueblo } from './pueblos.js';

export const PISO_VISITAS = 3;
export const CATS_PISO = ['monumento', 'museo', 'parque', 'excursion', 'paseo'];   // las tiendas y los restaurantes no cuentan como visita
const MAX_VUELTAS = 6;      // pasos por día, como mucho (un día tiene a lo sumo 2 o 3 paseos)
const MAX_CAMBIOS = 12;     // paseos de reemplazo que se prueban por paseo (el armado deja hasta 12 por ciudad)

const d10 = km => Math.round((km || 0) * 10);   // en décimas de km, enteras: así se compara lo que se ve
// ¿El total del día (tal como se ve, a un decimal) supera el máximo más la franja?
export const pasaFranja = (totalKm, maxKm) => d10(totalKm) > Math.round(maxKm * (1 + WALK_TOL) * 10);

const maxDe = d => { const j = jour(d); return j ? walkLimits(profileFor(S, j.city)).day : null; };
const totalDe = sim => totalDia(desgloseDia(sim));

// Si la jornada d supera su máximo más la franja, los datos para avisarlo; si no, null. Cada jornada se mira sola, con el máximo de su ciudad
// (en un día de cambio de ciudad hay dos). sim: la simulación ya hecha de esa jornada (la que dibuja la pantalla); sin ella, se calcula.
export function walkOver(d, sim) {
  const max = maxDe(d);
  if (max == null) return null;
  sim = sim || evalUpTo(d).sim;
  if (!sim || !sim.steps || !sim.steps.length) return null;
  const g = desgloseDia(sim), total = totalDia(g);
  if (!pasaFranja(total, max)) return null;
  const km = new Map();   // un paseo que el día parte en tramos se cuenta una sola vez, por el paseo entero
  for (const s of sim.steps) if (s.it && s.it.cat === 'paseo') { const id = s.it.parent || s.it.id; km.set(id, (km.get(id) || 0) + (s.it.km || 0)); }
  const paseos = [...km].map(([id, k]) => ({ id, name: (BY_ID[id] || {}).name || '', km: k })).sort((a, b) => b.km - a.km);
  const fijadosKm = [...sim.steps.map(s => s.leg), sim.back].filter(l => l && l.mode === 'walk' && l.forced).reduce((x, l) => x + (l.km || 0), 0);
  return { d, max, total, over: (d10(total) - d10(max)) / 10, paseos, nVisitas: g.nVisitas, visitasKm: g.visitas, trasladosKm: g.traslados, fijadosKm, estacionesKm: g.estaciones };   // v58.58: estacionesKm
}

/* ---------------- el ajuste ---------------- */
const esPaseo = e => !!BY_ID[e.id] && BY_ID[e.id].cat === 'paseo';
const paseosDe = d => entriesOf(d).filter(esPaseo);
const kmDe = e => BY_ID[e.id].km || 0;
const datos = e => ({ id: e.id, name: BY_ID[e.id].name, km: kmDe(e) });
const visitasDe = d => entriesOf(d).filter(e => CATS_PISO.includes(BY_ID[e.id].cat)).length;
const pierdeElPiso = d => visitasDe(d) - 1 < PISO_VISITAS;
const noEmpeora = (antes, ahora) => ahora.n <= antes.n && ahora.over <= antes.over && ahora.late <= antes.late && ahora.tarde <= antes.tarde;
// El viaje tal como está, para volver atrás sin perder cuál es cada visita (made las guarda por referencia) ni cuál es la lista: se restaura
// la misma lista, no una copia, por si quien llama la tiene a mano (por ejemplo, como «lo creado en esta corrida»).
const foto = () => ({ arr: S.assign, lista: S.assign.slice(), copias: S.assign.map(e => [e, { ...e }]) });
function volver(f) {
  for (const [e, c] of f.copias) { for (const k of Object.keys(e)) if (!(k in c)) delete e[k]; Object.assign(e, c); }
  f.arr.splice(0, f.arr.length, ...f.lista);
  S.assign = f.arr;
}
const norm = o => ({
  made: new Set(o.made || []), must: new Set(o.must || []), spare: o.spare || {}, capOf: o.capOf || {}, slack: o.slack !== false,
  budget: dayBudgetOf(o.pace), afterOf: o.afterOf || null,
  days: [...new Set(o.days || journeys().map(j => j.k))].filter(k => jour(k)).sort((a, b) => a - b),
  noDest: new Set(o.noDest || []),   // días a los que no se pasa nada: los que están pasados
  ocupados: new Set(o.ocupados || []),   // paseos que no se proponen como reemplazo: los que ya están en el viaje al empezar a mirar
});
// Por qué un paseo no se toca (null = se puede tocar)
function porQueNo(e, d, o) {
  const it = BY_ID[e.id];
  if (it.custom || it.mine) return 'propio';
  // v58.60: el paseo de un pueblo llega acá entre los «imprescindibles» (lo cuida el armado), pero la persona no lo marcó: tiene su motivo
  if (o.must.has(e.id)) return paseoDePueblo(it.city) === e.id ? 'pueblo' : 'imprescindible';
  if (locked(e, d)) return 'fijado';
  if (!o.made.has(e)) return 'ya-estaba';
  return null;
}
const tocable = (e, d, o) => !!e && e.day === d && S.assign.includes(e) && esPaseo(e) && !porQueNo(e, d, o);

// Cada intento hace el cambio y devuelve { paso, undo }, o null si no se puede (y entonces no cambió nada). Ninguno mira si el día d ya quedó
// dentro de la franja: eso lo decide quien llama. Los tres sirven para buscar el ajuste y para repetir, tal cual, el que se le mostró al viajero.
function cambio(e, d, o, id) {
  const it = BY_ID[e.id], n = BY_ID[id];
  if (!tocable(e, d, o) || e.pause || !n || n.cat !== 'paseo' || n.custom || n.city !== jour(d).city || !((n.km || 0) < (it.km || 0))) return null;
  if (o.ocupados.has(id) || S.assign.some(a => a.id === id) || closedOnDay(n, d)) return null;
  const antes = look(d).h, viejo = e.id;
  e.id = id;
  const r = look(d);
  if (!fails(id, r.ev) && noEmpeora(antes, r.h)) return { paso: { kind: 'swap', uid: e.uid, out: { id: viejo, name: it.name, km: it.km || 0 }, in: datos(e) }, undo: () => { e.id = viejo; } };
  e.id = viejo;
  return null;
}
const destinos = (e, d, o) => {
  const it = BY_ID[e.id], J = journeys();
  return o.days.filter(k => k !== d && !o.noDest.has(k) && J[k].city === J[d].city && entriesOf(k).length > 0 && !dayHas(k, c => c.cat === 'excursion')
    && !S.assign.some(a => a.day === k && a.id === e.id) && !closedOnDay(it, k) && roomOn(e, k, o)).sort((a, b) => addKm(e.id, a) - addKm(e.id, b) || a - b);
};
function pase(e, d, o, k) {
  if (!tocable(e, d, o) || pierdeElPiso(d) || !destinos(e, d, o).includes(k)) return null;
  const antesK = look(k).h, antesD = look(d).h, undo = moveEntry(e, k, o.afterOf);
  const rk = look(k), rd = look(d);
  if (!fails(e.id, rk.ev) && noEmpeora(antesK, rk.h) && !walkOver(k, rk.ev.sim) && noEmpeora(antesD, rd.h)) return { paso: { kind: 'move', uid: e.uid, ...datos(e), to: k }, undo };
  undo();
  return null;
}
function saque(e, d, o) {
  if (!tocable(e, d, o) || e.pause || pierdeElPiso(d)) return null;
  const antes = look(d).h, i = S.assign.indexOf(e), paso = { kind: 'drop', uid: e.uid, ...datos(e) };
  S.assign.splice(i, 1);
  if (noEmpeora(antes, look(d).h)) return { paso, undo: () => { S.assign.splice(i, 0, e); } };
  S.assign.splice(i, 0, e);
  return null;
}
// Las variantes de cada acción para un paseo, en el orden en que se prueban
// (en un viaje de varias ciudades el asistente junta en una sola lista los paseos que quedaron afuera en cada una: primero se dejan los de
// la ciudad del día y recién después se corta)
const cambios = (e, d, o) => { const c = jour(d).city; return (o.spare.paseo || []).filter(s => BY_ID[s.id] && BY_ID[s.id].city === c).slice(0, MAX_CAMBIOS).map(s => () => cambio(e, d, o, s.id)); };
const pases = (e, d, o) => destinos(e, d, o).map(k => () => pase(e, d, o, k));
const saques = (e, d, o) => [() => saque(e, d, o)];
// La primera variante que se puede hacer; con `dentro`, solo vale si además deja el día d dentro de la franja
function primera(variantes, d, dentro) {
  for (const v of variantes) {
    const r = v();
    if (!r) continue;
    if (!dentro || !walkOver(d)) return r.paso;
    r.undo();
  }
  return null;
}

// Busca el ajuste del día d y lo deja hecho si lo encuentra. Si no, deja todo como estaba y dice por qué.
function ajustar(d, o) {
  const ini = walkOver(d);
  if (!ini) return { ok: true, steps: [], total: totalDe(evalUpTo(d).sim) };
  const todos = paseosDe(d);
  if (!todos.length) return { ok: false, why: 'sin-paseo' };
  const f = foto(), steps = [];
  for (let v = 0; v < MAX_VUELTAS && walkOver(d); v++) {
    const P = paseosDe(d).filter(e => !porQueNo(e, d, o)).sort((a, b) => kmDe(b) - kmDe(a));   // del más largo al más corto
    if (!P.length) break;
    // primero lo que alcanza solo: cambiar, después pasar de día, después sacar
    let paso = null;
    for (const accion of [cambios, pases, saques]) { for (const e of P) { paso = primera(accion(e, d, o), d, true); if (paso) break; } if (paso) break; }
    // si nada alcanza solo (un día con dos paseos), se pasa o se saca el más largo que se pueda y se vuelve a mirar
    if (!paso) for (const e of P) { paso = primera([...pases(e, d, o), ...saques(e, d, o)], d, false); if (paso) break; }
    if (!paso) break;
    steps.push(paso);
  }
  const fin = walkOver(d);
  if (!fin) return { ok: true, steps, total: totalDe(evalUpTo(d).sim) };
  volver(f);
  // por qué no: si aun sin los paseos que se pueden tocar el día seguiría pasado, lo que lo impide es el paseo que no se toca
  const noToc = todos.map(e => ({ e, por: porQueNo(e, d, o) })).filter(x => x.por).sort((a, b) => kmDe(b.e) - kmDe(a.e));
  const toc = todos.filter(e => !porQueNo(e, d, o)).sort((a, b) => kmDe(b) - kmDe(a));
  const sinTocables = ini.total - toc.reduce((x, e) => x + kmDe(e), 0);
  if (noToc.length && (!toc.length || pasaFranja(sinTocables, ini.max))) return { ok: false, why: noToc[0].por, paseo: datos(noToc[0].e) };
  if (!toc.length || pasaFranja(sinTocables, ini.max)) return { ok: false, why: 'no-alcanza' };
  if (pierdeElPiso(d)) return { ok: false, why: 'piso', paseo: datos(toc[0]) };
  if (toc.every(e => e.pause)) return { ok: false, why: 'pausa', paseo: datos(toc[0]) };
  return { ok: false, why: 'no-alcanza' };
}

// Repite en el día d los pasos dados, tal cual y con los mismos controles. Deja hecho lo que pudo: quien llama vuelve atrás si devuelve false.
function repetir(d, steps, o) {
  for (const p of steps) {
    const e = S.assign.find(a => a.uid === p.uid && a.day === d);
    const r = !e || !p ? null : p.kind === 'swap' ? (e.id === p.out.id ? cambio(e, d, o, p.in.id) : null) : p.kind === 'move' ? pase(e, d, o, p.to) : p.kind === 'drop' ? saque(e, d, o) : null;
    if (!r) return false;
  }
  return !walkOver(d);
}
// ¿El ajuste del día d se puede hacer, y deja el día en el total mostrado, se ajusten o no las otras jornadas de esa misma fecha (`otras`:
// las que van antes y tienen ajuste)? Se prueban todas las combinaciones, como las haría applyWalkFix. Deja el viaje como en la foto f.
function valeSiempre(d, fix, otras, o, f) {
  const alAplicar = { ...o, noDest: new Set(), ocupados: new Set() };
  let vale = true;
  for (let m = 0; vale && m < 1 << otras.length; m++) {
    volver(f);
    vale = otras.every((y, i) => !(m >> i & 1) || repetir(y.d, y.fix.steps, alAplicar)) && repetir(d, fix.steps, alAplicar) && d10(totalDe(evalUpTo(d).sim)) === d10(fix.total);
  }
  volver(f);
  return vale;
}

// Los días pasados entre `days` (los que se armaron en la corrida), en orden, cada uno con lo que haría su ajuste:
//   [{ d, over: walkOver(d), fix: { ok: true, steps, total } | { ok: false, why, paseo? } }]
//   steps: [{ kind: 'swap', uid, out: { id, name, km }, in: { id, name, km } } | { kind: 'move', uid, id, name, km, to } | { kind: 'drop', uid, id, name, km }]
//   why: 'sin-paseo' | 'propio' | 'imprescindible' | 'pueblo' | 'fijado' | 'ya-estaba' | 'piso' | 'pausa' | 'cambio-ciudad' | 'no-alcanza'
// opts: lo mismo que recibe repairDays (made, must, spare, days, capOf, slack, pace, afterOf).
// No cambia nada: prueba y deshace. El viajero puede ajustar unos días y otros no, así que lo que se le muestra a cada día tiene que poder
// hacerse, y dar el total mostrado, se ajusten o no los demás. Para eso:
//   · el ajuste de cada día se busca con el viaje tal como está (no con los otros días ya ajustados);
//   · un paseo de reemplazo se propone a un solo día, y nunca uno que ya está en el viaje (aunque el ajuste de otro día lo vaya a sacar);
//   · un día recibe a lo sumo un paseo pasado desde otro, nunca un día pasado ni una jornada que comparte fecha con otra (el día que se cambia
//     de ciudad: sus horarios dependen de la otra jornada);
//   · en el día que se cambia de ciudad, la segunda jornada empieza cuando termina la primera: si las dos están pasadas, el ajuste de la
//     segunda tiene que valer con y sin el de la primera; si no hay uno que valga en los dos casos, no se propone ('cambio-ciudad').
// Si aun así, al aplicar, un paso ya no vale, applyWalkFix no cambia nada y lo dice.
export function walkFixes(days, opts = {}) {
  const pasados = [...new Set(days || [])].filter(k => jour(k)).sort((a, b) => a - b).map(d => ({ d, over: walkOver(d) })).filter(x => x.over);
  if (!pasados.length) return [];
  const J = journeys(), comparte = k => J.some(j => j.k !== k && j.date === J[k].date);
  const o = norm({ ...opts, noDest: [...pasados.map(x => x.d), ...J.map(j => j.k).filter(comparte)], ocupados: S.assign.map(a => a.id) }), f = foto(), out = [];
  try {
    for (const x of pasados) {
      volver(f);
      const otras = out.filter(y => y.fix.ok && y.fix.steps.length && J[y.d].date === J[x.d].date);
      let fix = ajustar(x.d, o);
      if (fix.ok && otras.length && !valeSiempre(x.d, fix, otras, o, f)) {
        // se busca de nuevo con las otras jornadas de la fecha ya ajustadas: a veces ese ajuste sí vale en los dos casos
        volver(f);
        const alAplicar = { ...o, noDest: new Set(), ocupados: new Set() };
        const otro = otras.every(y => repetir(y.d, y.fix.steps, alAplicar)) ? ajustar(x.d, o) : { ok: false };
        fix = otro.ok && valeSiempre(x.d, otro, otras, o, f) ? otro : { ok: false, why: 'cambio-ciudad' };
      }
      if (fix.ok) for (const p of fix.steps) { if (p.kind === 'swap') o.ocupados.add(p.in.id); else if (p.kind === 'move') o.noDest.add(p.to); }
      out.push({ d: x.d, over: x.over, fix });
    }
  } finally { volver(f); }
  return out;
}

// Hace en el día d los pasos que se le mostraron al viajero (fix.steps de walkFixes), tal cual y con los mismos controles. Todo o nada: si
// alguno ya no se puede hacer, o el día no queda dentro de la franja, no cambia nada. Devuelve { ok, steps?, total? }.
export function applyWalkFix(d, steps, opts = {}) {
  if (!jour(d) || !Array.isArray(steps) || !steps.length) return { ok: false };
  const o = norm({ ...opts, noDest: (opts.noDest || []).filter(k => k !== d) }), f = foto();
  if (!repetir(d, steps, o)) { volver(f); return { ok: false }; }
  return { ok: true, steps, total: totalDe(evalUpTo(d).sim) };
}
