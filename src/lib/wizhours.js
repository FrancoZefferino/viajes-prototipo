// Horarios de «Crear mi itinerario»: el 19:30 que se ofrece en «Hasta las» y cómo se copian los horarios a los días siguientes
import { hm, fmt } from './utils.js';

export const UNTIL_DEFAULT = 19 * 60 + 30;   // fin de jornada que se ofrece: se ve en el campo, pero no es un límite que la persona eligió
const MIN_SPAN = 90;                         // «Hasta las» tiene que dejar al menos 1 h 30 min desde que arranca el día

const minutes = text => { if (!text || typeof text !== 'string' || !/^\d{1,2}:\d{2}$/.test(text)) return null; const m = hm(text); return Number.isFinite(m) ? m : null; };

// «Hasta las» con el que se abre cada día: 19:30, salvo que el día arranque tan tarde que no queden 1 h 30 min
export const untilOffer = fromMin => (fromMin + MIN_SPAN <= UNTIL_DEFAULT ? fmt(UNTIL_DEFAULT) : '');

// Lo que dice el campo → límite elegido (minutos) o null si no hay límite.
// El 19:30 que se ofrece cuenta como «sin límite» (el día termina según el ritmo), salvo que ya hubiera un 19:30 guardado a propósito (saved).
export function untilChosen(text, saved) {
  const m = minutes(text);
  if (m == null) return null;
  return m === UNTIL_DEFAULT && saved !== UNTIL_DEFAULT ? null : m;
}

// «Desde las» que recibe un día al copiar: el de origen, pero nunca antes de lo que permite ese día (por ejemplo, un traslado que llega más tarde)
export function copyFrom(text, minFrom = 0) {
  const m = minutes(text) ?? 9 * 60 + 30;
  if (!(minFrom > m)) return fmt(Math.min(21 * 60, m));
  return fmt(Math.min(21 * 60, Math.ceil(minFrom / 15) * 15));
}
