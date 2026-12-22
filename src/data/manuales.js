// Las 11 ciudades que tienen lugares y caminatas escritos a mano (el resto solo tiene lo que bajó el importador, en gen/<id>.js).
// v58.8: este archivo NO viaja dentro de la app. Lo usan scripts/ciudades-fuente.mjs y las pruebas para armar los archivos de cada ciudad
// (docs/ciudades/<id>.<huella>.js) que la app baja cuando un viaje usa esa ciudad.
import { PLACES as P_PARIS } from './places.js';
import { PLACES as P_ROMA } from './roma.js';
import { PLACES as P_LONDRES, WALKS as W_LONDRES } from './londres.js';
import * as MADRID from './madrid.js';
import * as BARCELONA from './barcelona.js';
import * as VENECIA from './venecia.js';
import * as BERLIN from './berlin.js';
import * as PRAGA from './praga.js';
import * as VIENA from './viena.js';
import * as LISBOA from './lisboa.js';
import * as MUNICH from './munich.js';

// v58.22, v58.25, v58.37 y v58.38: los paseos a pie de París (13), Roma (8), Venecia (5), Madrid (6), Barcelona (6), Lisboa (5), Berlín (6) y Múnich (5) ya no se escriben a mano: son generados
// (src/data/paseos/<ciudad>.js, que suma scripts/ciudades-fuente.mjs), con el mismo id y en el mismo orden en que se ofrecían (en París, cortos y largos
// intercalados: es el orden de su definición). En las demás ciudades las caminatas siguen escritas a mano y se respeta el orden en que están.
export const MANUALES = {
  paris: { mano: P_PARIS, walks: [] },
  roma: { mano: P_ROMA, walks: [] },
  londres: { mano: P_LONDRES, walks: W_LONDRES },
  madrid: { mano: MADRID.PLACES, walks: [] },
  barcelona: { mano: BARCELONA.PLACES, walks: [] },
  venecia: { mano: VENECIA.PLACES, walks: [] },
  berlin: { mano: BERLIN.PLACES, walks: [] },
  praga: { mano: PRAGA.PLACES, walks: PRAGA.WALKS },
  viena: { mano: VIENA.PLACES, walks: VIENA.WALKS },
  lisboa: { mano: LISBOA.PLACES, walks: [] },
  munich: { mano: MUNICH.PLACES, walks: [] },
};
