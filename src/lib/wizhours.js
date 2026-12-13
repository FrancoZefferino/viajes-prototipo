// Horarios de «Crear mi itinerario»: desde qué hora arranca cada día, hasta cuándo, y cómo se copian a los días siguientes
import { hm, fmt } from './utils.js';

export const START_DEFAULT = 9 * 60 + 30;    // el día arranca a las 09:30 si no se elige otra hora
export const START_MIN = 7 * 60;             // lo más temprano que se puede arrancar
export const FROM_MAX = 23 * 60 + 45;        // lo más tarde que ofrece el campo «Desde las»
export const UNTIL_DEFAULT = 19 * 60 + 30;   // fin de jornada que se ofrece: se ve en el campo, pero solo es un límite si se elige «Hora máxima»
const MIN_SPAN = 90;                         // «Hasta las» tiene que dejar al menos 1 h 30 min desde que arranca el día

const minutes = text => { if (!text || typeof text !== 'string' || !/^\d{1,2}:\d{2}$/.test(text)) return null; const m = hm(text); return Number.isFinite(m) ? m : null; };

// el cuarto de hora siguiente (sin pasar de lo que ofrece el campo)
export const ceil15 = m => Math.min(FROM_MAX, Math.ceil(m / 15) * 15);

// ¿«Desde las» es antes de lo que se puede? (un campo vacío o inválido no cuenta: se usa la hora de siempre)
export const fromTooEarly = text => { const m = minutes(text); return m != null && m < START_MIN; };

// «Hasta las» con el que se abre cada día: 19:30, salvo que el día arranque tan tarde que no queden 1 h 30 min
export const untilOffer = fromMin => (fromMin + MIN_SPAN <= UNTIL_DEFAULT ? fmt(UNTIL_DEFAULT) : '');

// Lo que dice «Hasta las» → límite elegido (minutos) o null si no hay límite.
// «Hora máxima» (hard): vale la hora del campo, también 19:30. «Según mi ritmo»: el 19:30 que se ofrece no es un límite (el día termina según el ritmo),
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
