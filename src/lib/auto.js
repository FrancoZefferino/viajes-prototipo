// =====================================================================
// v58.57 · Caminatas 5C: auto propio o alquilado (definido con Franco el 27/12/2026).
// Funciones puras: dónde se puede ir en auto, si un itinerario tiene tramos en auto y los textos de los avisos.
// El tiempo de un tramo en auto lo calcula el armado (autoMinutes, src/lib/optimizer.js). No hay precio: el alquiler, el combustible, el
// estacionamiento y los peajes no se suman al Presupuesto, y se dice (no se muestra como gratis).
// =====================================================================
import { CITIES } from '../data/cities.js';
import { SIN_AUTO } from '../data/auto.js';

const ciudad = id => CITIES.find(c => c.id === id) || null;
const sinAuto = id => (Object.prototype.hasOwnProperty.call(SIN_AUTO, id) ? SIN_AUTO[id] : null);

// ¿El auto del visitante sirve para moverse entre los lugares de esta ciudad? No en las ciudades de agua (Venecia: la misma marca que usa el
// armado, city.transit.water) ni en las de la lista SIN_AUTO (src/data/auto.js), cada una con su fuente oficial.
export const hayAuto = id => { const c = ciudad(id); return !!c && !(c.transit && c.transit.water) && !sinAuto(id); };

// ¿El itinerario ya armado tiene algún tramo en auto? (para mostrar la nota del Presupuesto)
export const usaAuto = plans => (plans || []).some(p => !!(p && p.sim) && [...(p.sim.steps || []).map(s => s.leg), p.sim.back].some(l => !!l && l.mode === 'auto'));

// El aviso de un día con tramos en auto (una vez por día). Los 10 minutos son TUNE.autoPark.
export const avisoAuto = () => 'El tiempo en auto es estimado: no calculamos la ruta ni el tránsito, y sumamos 10 min por tramo para estacionar. '
  + 'En zonas peatonales o de acceso restringido, el auto queda en el estacionamiento más cercano y esa caminata no está contada. '
  + 'Los gastos del auto no están en tu presupuesto.';

// El aviso de un día en una ciudad donde el auto del visitante no entra, para quien eligió «Auto propio o alquilado». '' si el auto entra.
export function avisoSinAuto(id) {
  const c = ciudad(id); if (!c || hayAuto(id)) return '';
  const x = sinAuto(id), medio = (c.transit && c.transit.label) || 'transporte público';
  return `En ${c.name} el auto del visitante no entra${x ? `: queda en ${x.donde}` : ''}. Este día está armado a pie y en ${medio}, y la caminata cuenta como siempre.`;
}

// La nota del Presupuesto cuando el itinerario tiene tramos en auto: los gastos del auto están excluidos, y se dice.
export const NOTA_PRESUPUESTO_AUTO = 'Tu itinerario tiene tramos en auto: el alquiler, el combustible, el estacionamiento y los peajes no están incluidos. Si querés, agregalos a mano.';

// Qué dice la tarjeta del día debajo de «N tramos». noPie: tramos que no se caminan; taxi y auto: cuántos de esos van en taxi y en auto.
export function medioDelDia(noPie, taxi, auto) {
  const pub = Math.max(0, (noPie || 0) - (taxi || 0) - (auto || 0));
  if (auto && !pub && !taxi) return 'Auto';
  if (taxi && !pub && !auto) return 'Taxi o app';
  if (!auto) return taxi ? 'Transporte y taxi' : 'Transporte';
  return pub && taxi ? 'Auto, transporte y taxi' : pub ? 'Auto y transporte' : 'Auto y taxi';
}
