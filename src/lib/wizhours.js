// Horarios de «Crear mi itinerario»: desde qué hora arranca cada día, hasta cuándo, y cómo se copian a los días siguientes
import { hm, fmt } from './utils.js';

export const START_DEFAULT = 9 * 60 + 30;    // el día arranca a las 09:30 si no se elige otra hora
export const START_MIN = 7 * 60;             // lo más temprano que se puede arrancar
export const FROM_MAX = 23 * 60 + 45;        // lo más tarde que ofrece el campo «Desde las»
export const UNTIL_DEFAULT = 19 * 60 + 30;   // fin de jornada recomendado (Relajado y Equilibrado)
// v58.72 · Lo que «Planificación inteligente» trae puesto, para cambiarlo si se quiere (pedido de Franco del 31/12/2026: «que venga seteado así pero que lo
// puedan modificar»; «para Intenso me gusta 20:30»). START_DEFAULT (09:30) sigue siendo la hora de la app: los días armados a mano no se corren.
export const INICIO_RECOMENDADO = 9 * 60;
export const finRecomendado = pace => (pace === 'intenso' ? 20 * 60 + 30 : UNTIL_DEFAULT);
const MIN_SPAN = 90;                         // «Hasta las» tiene que dejar al menos 1 h 30 min desde que arranca el día

const minutes = text => { if (!text || typeof text !== 'string' || !/^\d{1,2}:\d{2}$/.test(text)) return null; const m = hm(text); return Number.isFinite(m) ? m : null; };

// el cuarto de hora siguiente (sin pasar de lo que ofrece el campo)
export const ceil15 = m => Math.min(FROM_MAX, Math.ceil(m / 15) * 15);

// ¿«Desde las» es antes de lo que se puede? (un campo vacío o inválido no cuenta: se usa la hora de siempre)
export const fromTooEarly = text => { const m = minutes(text); return m != null && m < START_MIN; };

// Lo que dice «Hasta las» → límite elegido (minutos) o null si no hay límite.
// Con límite (hard): vale la hora del campo, también 19:30. Sin límite: el 19:30 que se ofrece no es un límite (el día termina según el ritmo),
// pero cualquier otra hora que se escriba sí lo es.
export function untilLimit(text, hard) {
  const m = minutes(text);
  if (m == null) return null;
  return m === UNTIL_DEFAULT && !hard ? null : m;
}

// «Desde las» que recibe un día al copiar: el de origen, pero nunca antes de lo que permite ese día (por ejemplo, un traslado que llega más tarde)
export function copyFrom(text, minFrom = 0) {
  const m = minutes(text);
  const base = m == null ? START_DEFAULT : Math.max(START_MIN, Math.min(FROM_MAX, m));
  return fmt(minFrom > base ? ceil15(minFrom) : base);
}

// ---------- v58.71 · con qué hora abre el selector la primera vez que se toca un campo vacío ----------
// Un campo de hora vacío abre, en el teléfono, en la hora del momento («vienen horarios raros»). Por eso, al tocarlo, se carga una hora con sentido.
// «Terminar antes de las»: la recomendada (rec: 19:30, o 20:30 en Intenso); si el día arranca tan tarde que no quedan 1 h 30 min, 2 horas después del
// arranque. hasta: lo que deja el traslado de ese día.
export function topeAlTocar(from, hasta = Infinity, rec = UNTIL_DEFAULT) {
  const f = Number.isFinite(from) ? from : START_DEFAULT, h = Number.isFinite(hasta) ? Math.floor(hasta / 15) * 15 : Infinity;
  const base = f + MIN_SPAN <= rec ? rec : Math.min(FROM_MAX, f + 120);
  return h >= f + MIN_SPAN ? Math.min(base, h) : base;
}
// El traslado entre ciudades: la salida, al mediodía; la llegada, 2 horas después de la salida. Si da la vuelta, es del día siguiente; si solo se puede
// llegar el mismo día (mismoDia: la otra ciudad empieza esa fecha), lo último del día. mas: minutos de más, cuando la hora de las dos ciudades es muy distinta.
const MEDIODIA = 12 * 60, FIN_DEL_DIA = 23 * 60 + 55;
export function trasladoAlTocar(campo, salida, { mismoDia = false, mas = 0 } = {}) {
  if (campo === 'Dep') return fmt(MEDIODIA);
  const s = minutes(salida);
  const m = (s == null ? MEDIODIA : s) + 120 + mas;
  return fmt(mismoDia ? Math.min(FIN_DEL_DIA, m) : m % 1440);
}
// ¿Lo que queda hasta la hora de terminar o el traslado (hasta) no alcanza para armar nada? Con menos de 75 minutos el armado saltea un día vacío (blockedDay, en autoplan.js).
// completa: el día ya tiene visitas y se le suman otras; ahí ese mínimo no corre.
const MIN_ARMADO = 75;
export const sinTiempo = (from, hasta, completa = false) => Number.isFinite(hasta) && hasta - from < (completa ? 1 : MIN_ARMADO);
// Hasta qué hora se arma un día, para decirlo en la lista: el límite elegido (o null) y lo que deja el traslado de salida, lo que termine antes.
export function finDelDia(tope, hasta = Infinity) {
  const h = Number.isFinite(hasta) ? hasta : null;
  return tope != null && h != null ? Math.min(tope, h) : tope ?? h;
}
