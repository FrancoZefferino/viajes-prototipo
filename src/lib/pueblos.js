// v58.60 · PUEBLOS (definido con Franco el 28/12/2026). Un pueblo es una ciudad chica que se recorre entera a pie; la lista y el paseo principal
// de cada uno salen de scripts/pueblos/ (regla, habitantes y lo decidido a mano) y quedan en src/data/pueblos.js.
// En un pueblo, el paseo principal entra siempre al armado (aunque «Paseos a pie» esté apagado), su día va primero y, ese día, el paseo va
// antes que lo que queda fuera del pueblo. Después se puede sacar a mano, como cualquier visita. En las demás ciudades no cambia nada.
import { PUEBLOS } from '../data/pueblos.js';

// El paseo principal del pueblo (su id), o null si la ciudad no es un pueblo
export const paseoDePueblo = city => (typeof city === 'string' && Object.prototype.hasOwnProperty.call(PUEBLOS, city) ? PUEBLOS[city] : null);
export const esPueblo = city => paseoDePueblo(city) != null;
// A cuántos km del recorrido del paseo un lugar todavía «es del paseo» (la misma medida con la que se elige el paseo principal: 150 m)
export const CERCA_PUEBLO_KM = 0.15;
