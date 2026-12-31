// v58.68 · ZONAS Y PASEOS TÍPICOS (reglas 1 a 4 del diseño «Zonas y paseos»; aprobado por Franco el 30/12/2026: «Lo más importante entra
// siempre, aunque quede lejos. La zona ordena el resto», «Hasta dos museos grandes por día», «Los paseos típicos de cada ciudad entran
// siempre»). Acá están las medidas y las cuentas; las usa el armado (lib/autoplan.js, punto 11). Las mismas para todas las ciudades.
//   1. IMPORTANTE: los 3 primeros monumentos y los 3 primeros museos de la ciudad, en el orden de importancia del catálogo (el de la
//      ciudad entera: no el de lo que quedó para elegir). El armado no los saca ni los cambia por otro porque queden lejos. No pasa por
//      encima de los gustos de la persona: si pidió 0 museos, o el máximo por día no da, no entran. Un parque no es «importante» para esto.
//   2. ZONA: dentro de un día, cada salto de un lugar al siguiente de más de 800 m cuesta, y cuesta más cuanto más largo: lo que pasa de
//      800 m, al cuadrado, más eso mismo (en km), por 4 (`peso`) en el objetivo del armado. Solo mira distancias: no hay zonas dibujadas ni
//      barrios. Lo importante que queda lejos entra igual (regla 1) y el resto del día se acomoda cerca.
//      EL SALTO MÁS LARGO DEL DÍA NO CUENTA: es el traslado de «mañana en una zona, tarde en otra», o el viaje hasta algo que queda lejos
//      de todo. Del segundo salto largo en adelante cuentan enteros: lo que se castiga es ir y volver.
//      LA REGLA ORDENA; NO DECIDE CUÁNTO ENTRA: no cuenta para decidir si un paseo o una tienda se suman (autoplan.js, tiendasPass).
//      Por qué (medido el 31/12/2026 contra la v58.67 en las 250 ciudades, viajes de 3 y 5 días, 2.000 días; y con el tiempo de armado de
//      la app en 14 pueblos): cuando el salto más largo costaba algo (se probó con un tope de 1,8 km), a un lugar lejano le convenía quedar
//      solo en un día casi vacío antes que al final de un día normal: los días de una sola visita pasaban de 8 a 18 y los vacíos de 130 a
//      150 (Pula, 8 días con ritmo tranquilo: 26 lugares en 7 días, uno con una sola visita, contra 27 bien repartidos en 8). Y cuando la
//      regla contaba para sumar paseos, entraban menos (Killarney). Los kilómetros de verdad de cada salto se siguen sumando como siempre.
//   3. MUSEOS GRANDES: un museo de 2 horas o más. Entran hasta dos por día (lo imprescindible y lo que tiene entrada pueden pasar ese tope,
//      como pasan los demás). La mezcla de tipos entre los días queda como en la v58.67 (monumentos, museos y parques parejos). El diseño
//      pedía mezclar solo los museos; medido en las 250 ciudades, eso no mejoraba las zonas y dejaba los días desparejos (un día con 9 a 11
//      lugares y otro vacío: Girona, Canterbury, Taormina), porque esa mezcla es también lo que mantiene parejos los días.
//   4. PASEOS TÍPICOS (src/data/tipicos.js): con «Paseos a pie» activado entran siempre, hasta uno por día y en el orden de la lista.
//      Ocupan su tiempo dentro de la jornada normal (no la alargan). Los demás paseos se siguen sumando como siempre.
// Las medidas no se cambian sin el OK de Franco.
import { hopKm } from './utils.js';
import { TIPICOS } from '../data/tipicos.js';

export const ZONAS = { saltoKm: 0.8, peso: 4, top: 3, grandeMin: 120, grandesDia: 2, valorTipico: 60 };
// Lo que cuestan los saltos de un día (km de un lugar al siguiente): de cada uno, lo que pasa de 800 m, al cuadrado, más eso mismo; el
// más largo del día no cuenta
const costoDe = x => x * x + x;
export const costoDeSaltos = kms => {
  let z = 0, max = 0;
  for (const k of kms) { const x = Math.max(0, k - ZONAS.saltoKm); z += costoDe(x); if (x > max) max = x; }
  return z - costoDe(max);
};
// Los saltos de una lista de lugares en el orden en que se visitan. De un paseo se sale por su final.
const salida = it => (it.end ? { lat: it.end.lat, lng: it.end.lng, island: it.island } : it);
export const saltosDe = its => { const out = []; for (let i = 1; i < its.length; i++) out.push(hopKm(salida(its[i - 1]), its[i])); return out; };
// El puesto de cada lugar entre los de su tipo (0 = el primero), en el orden del catálogo de la ciudad. Lo que cargó la persona no cuenta.
export const puestosDe = items => { const p = {}, van = {}; for (const it of items) if (it && !it.custom) p[it.id] = van[it.cat] = (van[it.cat] ?? -1) + 1; return p; };
export const esImportante = (it, puestos) => !!it && (it.cat === 'monumento' || it.cat === 'museo') && !it.custom && puestos[it.id] != null && puestos[it.id] < ZONAS.top;
// minutos (opcional): lo que dura la visita en este armado (un museo que se ve por fuera dura menos y no es «grande»)
export const esMuseoGrande = (it, minutos = it ? it.visit : 0) => !!it && it.cat === 'museo' && minutos >= ZONAS.grandeMin;
// Los paseos típicos de una ciudad (sus ids, en orden de prioridad), o ninguno si la ciudad no tiene lista. Devuelve una copia.
export const tipicosDe = city => (typeof city === 'string' && Object.prototype.hasOwnProperty.call(TIPICOS, city) ? TIPICOS[city].slice() : []);
