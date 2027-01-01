// «Planificación inteligente» (v58.49): lo que el asistente decide sin mirar la pantalla.
// · Horarios: hay un horario general y cada día puede tener el suyo. Se guardan con el viaje (S.autoPrefs.hours) para que el asistente los
//   recuerde al volver a abrirlo. Un horario es { from, hard, until } en minutos: «Empezar a las», si hay un límite en «Terminar antes de las» y cuál es.
//   El armado sigue recibiendo lo mismo que antes; esto solo es la memoria del formulario.
// · v58.72: el asistente trae puesto un horario recomendado (09:00 a 19:30, o a 20:30 en Intenso) que se puede cambiar. rf y ru dicen que «Empezar a
//   las» (rf) o «Terminar antes de las» (ru) es lo recomendado y nadie lo tocó: así sigue al ritmo elegido y «Mi viaje» no dice «Elegiste…».
// · Tope diario: se muestra y se carga POR PERSONA, pero se guarda el total del grupo ({ amount, cur }), como hasta la v58.48
//   (así una copia de seguridad o un viaje abierto con una versión anterior siguen valiendo lo mismo).
import { hm, fmt } from './utils.js';
import { START_DEFAULT, START_MIN, FROM_MAX, UNTIL_DEFAULT, INICIO_RECOMENDADO, finRecomendado, ceil15 } from './wizhours.js';

const MIN_SPAN = 90;        // un límite tiene que dejar al menos 1 h 30 min desde que arranca el día
const MAX_OWN = 400;        // días con horario propio que se guardan (un viaje no tiene más)
const REF = /^[\w-]{1,40}:\d{1,4}$/;   // la misma clave que usan S.limits y S.starts: 'idDelTramo:día'
const entero = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const r2 = n => Math.round(n * 100) / 100;

export const defaultHours = () => ({ from: START_DEFAULT, hard: false, until: UNTIL_DEFAULT });   // el de la app, y el que traía puesto el asistente hasta la v58.71
export const horarioRecomendado = pace => ({ from: INICIO_RECOMENDADO, hard: true, until: finRecomendado(pace), rf: true, ru: true });
// Las marcas de «recomendado» de un horario, solo si valen (sin límite no hay hora recomendada)
const marcas = o => ({ ...(o.rf === true ? { rf: true } : {}), ...(o.ru === true && o.hard === true ? { ru: true } : {}) });

// Un horario guardado, saneado: lo que no se entiende vuelve al valor de siempre
function cleanSlot(o) {
  const d = defaultHours();
  if (!o || typeof o !== 'object' || Array.isArray(o)) return d;
  return { from: entero(o.from, START_MIN, FROM_MAX) ? o.from : d.from, hard: o.hard === true, until: entero(o.until, 360, 1439) ? o.until : d.until, ...marcas(o) };
}
const esSlot = o => !!o && typeof o === 'object' && !Array.isArray(o);

// Los horarios guardados con el viaje → { gen, own } (y v: 2 desde la v58.72, que guarda qué es recomendado) o null si no hay (viajes de antes de la v58.49: ahí se leen S.starts y S.limits)
export function cleanHours(h) {
  if (!h || typeof h !== 'object' || Array.isArray(h) || !esSlot(h.gen)) return null;
  const own = {};
  if (esSlot(h.own)) {
    for (const k of Object.keys(h.own)) {
      if (Object.keys(own).length >= MAX_OWN) break;
      if (!k.startsWith('__') && REF.test(k) && esSlot(h.own[k])) own[k] = cleanSlot(h.own[k]);
    }
  }
  return { ...(h.v === 2 ? { v: 2 } : {}), gen: cleanSlot(h.gen), own };
}

// Con qué horario general abre el asistente. saved: lo que devuelve cleanHours (o null). Un viaje nuevo, con lo recomendado. Uno guardado, con lo suyo; pero
// si es de antes de la v58.72 y quedó con lo que venía puesto (09:30, sin límite), nadie lo eligió: también abre con lo recomendado.
export function horarioInicial(saved, pace) {
  const r = horarioRecomendado(pace), g = saved && saved.gen, d = defaultHours();
  if (!g || (saved.v !== 2 && g.from === d.from && !g.hard)) return r;
  return { ...g, ...(g.ru ? { until: r.until } : {}) };
}

// Con qué horario abre un día. saved: lo que devuelve cleanHours (o null). start y limit: lo guardado en S.starts y S.limits para ese día.
// Con horarios guardados manda la memoria del asistente; en un viaje de antes, un «Desde las» o un «Hasta las» guardado es el horario propio del día.
export function dayHours({ saved, ref, start = null, limit = null, gen = null }) {
  if (saved) {
    const o = ref && saved.own[ref];
    return o ? { own: true, ...o } : { own: false, ...saved.gen };
  }
  const g = gen || defaultHours();
  if (start == null && limit == null) return { own: false, ...g };
  return { own: true, from: start != null ? start : START_DEFAULT, hard: limit != null, until: limit != null ? limit : UNTIL_DEFAULT };
}

// La hora con la que arranca un día que NO se está completando.
// base: «Empezar a las» (general o propio), en minutos · prevEnd: si ese día se cambia de ciudad, cuándo termina la primera · twFrom: llegada del traslado + el margen de su medio.
// forced: la hora no la eligió la persona (la impone el cambio de ciudad o la llegada): esas visitas no llevan «no antes de las…».
export function dayDefault({ base, prevEnd = null, twFrom = 0 }) {
  let m = prevEnd != null ? ceil15(prevEnd) : base, forced = prevEnd != null;
  if (twFrom > m) { m = ceil15(twFrom); forced = true; }
  return { text: fmt(m), forced };
}

// ¿Qué le falta al horario de un día elegido? null si está bien.
// from: texto «HH:MM» con el que arranca · until: minutos de «Terminar antes de las» (o null) · floor: llegada del traslado + el margen de su medio (minutos)
export function slotError({ from, hard, until, floor = 0 }) {
  const ok = typeof from === 'string' && /^\d{1,2}:\d{2}$/.test(from);
  if (ok && hm(from) < START_MIN) return 'early';
  if (!hard) return null;
  if (until == null) return 'nohour';
  return until < Math.max(ok ? hm(from) : START_DEFAULT, floor) + MIN_SPAN ? 'short' : null;
}

// Cómo se lee un día en la lista: «Desde las 09:30» o, con hora máxima, «09:30 – 15:00»
export const slotLabel = ({ from, hard, until }) => (hard && until != null ? `${from} – ${fmt(until)}` : `Desde las ${from}`);

const mismo = (a, b) => a.from === b.from && a.hard === b.hard && (!a.hard || a.until === b.until);
// Lo que se guarda de un horario. Sin límite, la hora que haya quedado escrita no vale nada: se guarda la de siempre (19:30), que es la que se ofrece al pedir una
const slotDe = d => ({ from: d.from, hard: !!d.hard, until: d.hard ? d.until : UNTIL_DEFAULT, ...marcas(d) });

// Lo que se guarda al generar: el general y los días que tienen horario propio
export function hoursToSave(gen, days) {
  const own = {};
  for (const d of days) if (d.own && d.ref && REF.test(d.ref)) own[d.ref] = slotDe(d);
  return { v: 2, gen: slotDe(gen), own };
}

// Desde Mi viaje se puede quitar el «Hasta las…» o el «Desde las…» de un día. Para que el asistente no lo vuelva a poner la próxima vez,
// ese día queda con horario propio sin ese dato (o vuelve al general, si ya no tiene nada distinto). Devuelven una copia.
function forget(h, ref, cambiar) {
  const c = cleanHours(h);
  if (!c || !ref || !REF.test(ref)) return c;
  const d = cambiar({ ...(c.own[ref] || c.gen) });
  if (mismo(d, c.gen)) delete c.own[ref]; else c.own[ref] = d;
  return c;
}
export const forgetLimit = (h, ref) => forget(h, ref, d => slotDe({ ...d, hard: false }));
export const forgetStart = (h, ref) => forget(h, ref, ({ rf, ...d }) => ({ ...d, from: d.from < START_DEFAULT ? START_DEFAULT : d.from }));   // (rf: la de las 09:30 ya no es la recomendada)

// ---------- tope diario por persona ----------
const gente = n => (Number.isInteger(n) && n > 0 ? n : 1);
const positivo = v => typeof v === 'number' && isFinite(v) && v > 0;
export const capPerPerson = (total, people) => (positivo(total) ? r2(total / gente(people)) : null);
export const capTotal = (pp, people) => (positivo(pp) ? r2(pp * gente(people)) : null);
// Cambió la cantidad de viajeros: el total guardado se ajusta para que el tope POR PERSONA quede igual
export function rescaleCap(cap, oldPeople, newPeople) {
  if (!cap || !positivo(cap.amount)) return cap || null;
  const a = gente(oldPeople), b = gente(newPeople);
  return a === b ? cap : { ...cap, amount: r2(cap.amount / a * b) };
}
