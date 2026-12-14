// Las 11 ciudades que tienen lugares y caminatas escritos a mano (el resto solo tiene lo que bajó el importador, en gen/<id>.js).
// v58.8: este archivo NO viaja dentro de la app. Lo usan scripts/ciudades-fuente.mjs y las pruebas para armar los archivos de cada ciudad
// (docs/ciudades/<id>.<huella>.js) que la app baja cuando un viaje usa esa ciudad.
import { PLACES as P_PARIS } from './places.js';
import { WALKS as W_PARIS } from './walks.js';
import { PLACES as P_ROMA, WALKS as W_ROMA } from './roma.js';
import { PLACES as P_LONDRES, WALKS as W_LONDRES } from './londres.js';
import * as MADRID from './madrid.js';
import * as BARCELONA from './barcelona.js';
import * as VENECIA from './venecia.js';
import * as BERLIN from './berlin.js';
import * as PRAGA from './praga.js';
import * as VIENA from './viena.js';
import * as LISBOA from './lisboa.js';
import * as MUNICH from './munich.js';

// Orden en que se ofrecen las caminatas de París (cortas y largas intercaladas) para el armado automático.
// En las demás ciudades se respeta el orden en que están escritas.
const WALK_ORDER = ['w-sena', 'w-trocadero', 'w-montmartre', 'w-islas', 'w-pasajes', 'w-marais', 'w-puentes', 'w-latino', 'w-vendome', 'w-canal', 'w-champs', 'w-eje', 'w-coulee'];
const paris = [...W_PARIS].sort((a, b) => WALK_ORDER.indexOf(a.id) - WALK_ORDER.indexOf(b.id));

export const MANUALES = {
  paris: { mano: P_PARIS, walks: paris },
  roma: { mano: P_ROMA, walks: W_ROMA },
  londres: { mano: P_LONDRES, walks: W_LONDRES },
  madrid: { mano: MADRID.PLACES, walks: MADRID.WALKS },
  barcelona: { mano: BARCELONA.PLACES, walks: BARCELONA.WALKS },
  venecia: { mano: VENECIA.PLACES, walks: VENECIA.WALKS },
  berlin: { mano: BERLIN.PLACES, walks: BERLIN.WALKS },
  praga: { mano: PRAGA.PLACES, walks: PRAGA.WALKS },
  viena: { mano: VIENA.PLACES, walks: VIENA.WALKS },
  lisboa: { mano: LISBOA.PLACES, walks: LISBOA.WALKS },
  munich: { mano: MUNICH.PLACES, walks: MUNICH.WALKS },
};
