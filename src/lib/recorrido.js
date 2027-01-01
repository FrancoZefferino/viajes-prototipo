// v58.70 · Crear el viaje y «Planificación inteligente» viven dentro de «Inicio», con la barra de abajo a la vista (pedido de Franco del 31/12/2026).
// Acá está lo que no depende de cómo se dibuja; las pantallas y el ir y volver están en main.js.
// Un viaje nuevo a medio armar es { legs, vista }: las ciudades con sus fechas y la pantalla en la que se dejó (vista.pant: 'pick' elegir destino, 'cal' fechas, 'rv' «Revisá tu viaje»).
import { citiesTitle, fmtRangeLong, tripSpan } from './trip.js';

// Adónde lleva la flecha de arriba (en el celular reemplaza a la ✕).
//   pais: el país abierto · abrio: el país en el que se abrió la pantalla («Agregar otro destino» abre en el de la última ciudad) · sumando: ya hay ciudades elegidas
//   tramo: la ciudad del viaje a la que se le están cambiando las fechas (null si es una recién elegida)
export function atras({ pant, pais = null, abrio = null, sumando = false, tramo = null }) {
  if (pant === 'cal') return tramo ? 'cancelar' : 'ciudad';
  if (pant === 'rv') return 'salir';
  if (pais && !(sumando && pais === abrio)) return 'paises';
  return sumando ? 'revisar' : 'salir';
}

// ¿Quedó algo elegido? Una ciudad con sus fechas, o una ciudad con las fechas a medio poner. Haber mirado las ciudades de un país no cuenta.
export const hayBorrador = nt => !!nt && (nt.legs.length > 0 || !!(nt.vista && nt.vista.pant === 'cal' && nt.vista.cal));

// «Roma y Florencia · 1–8 de marzo». nombre: id de la ciudad → su nombre
export function resumenBorrador(nt, nombre) {
  if (!nt.legs.length) return `${nombre(nt.vista.cal.city)} · sin fechas todavía`;
  return `${citiesTitle(nt.legs.map(l => nombre(l.city)))} · ${fmtRangeLong(tripSpan(nt.legs))}`;
}

// Si mientras el asistente esperaba se cambiaron las ciudades del viaje, lo elegido en una que ya no está se descarta
export function podar(wz, sirve) {
  for (const k of ['must', 'excl', 'exc']) wz[k] = new Set([...wz[k]].filter(sirve));
}
