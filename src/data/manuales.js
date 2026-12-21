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

// v58.22 y v58.25: los paseos a pie de París (13), de Roma (8) y de Venecia (5) ya no se escriben a mano: son generados (src/data/paseos/paris.js, roma.js y venecia.js, que suma
// scripts/ciudades-fuente.mjs), con el mismo id y en el mismo orden en que se ofrecían (en París, cortos y largos intercalados: es el orden de su definición).
// En las demás ciudades las caminatas siguen escritas a mano y se respeta el orden en que están.
export const MANUALES = {
  paris: { mano: P_PARIS, walks: [] },
  roma: { mano: P_ROMA, walks: [] },
  londres: { mano: P_LONDRES, walks: W_LONDRES },
  madrid: { mano: MADRID.PLACES, walks: MADRID.WALKS },
  barcelona: { mano: BARCELONA.PLACES, walks: BARCELONA.WALKS },
  venecia: { mano: VENECIA.PLACES, walks: [] },
  berlin: { mano: BERLIN.PLACES, walks: BERLIN.WALKS },
  praga: { mano: PRAGA.PLACES, walks: PRAGA.WALKS },
  viena: { mano: VIENA.PLACES, walks: VIENA.WALKS },
  lisboa: { mano: LISBOA.PLACES, walks: LISBOA.WALKS },
  munich: { mano: MUNICH.PLACES, walks: MUNICH.WALKS },
};
