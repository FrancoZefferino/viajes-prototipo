// v58.67 · SIN RODEOS INVENTADOS (regla 6 del diseño de paseos; aprobada por Franco el 30/12/2026).
// La ruta a pie de un tramo sale de un servicio de rutas. Muy de vez en cuando, en un tramo corto, el servicio «engancha» una de las puntas a
// una calle que no es (un túnel, un nivel distinto) y devuelve un camino que VA LEJOS Y VUELVE POR EL MISMO LADO. Caso medido: del paseo «Del
// Palacio Real al Templo de Debod» a los Jardines de Sabatini hay unos 90 m y devolvía 1.278 m, de ida y de vuelta: 2,5 km inventados en el
// día, en el mapa y en el total «A pie».
// La regla es una sola para todas las ciudades. Es un rodeo inventado si se dan las CUATRO cosas:
//   1. el tramo es corto: 250 m o menos en línea recta (con más puede haber un río en el medio y el servicio tiene razón);
//   2. el servicio da SEIS VECES esa distancia o más;
//   3. y además son 600 m de más o más;
//   4. y la ruta VUELVE SOBRE SUS PASOS: una cuarta parte de su largo, o más, pasa otra vez por donde ya pasó (a 12 m o menos: es la misma
//      cuenta que ya usa la app para corregir las caminatas, routing.retrace). Una cuarta parte de la ruta es la mitad de la vuelta.
// Por qué la cuarta (revisión independiente del 31/12/2026, medido contra el servicio): con las tres primeras solas se descartaban VUELTAS DE
// VERDAD. En Venecia, de Ca' Rezzonico al Palacio Grassi hay 92 m y 924 m a pie, porque el Gran Canal está en el medio; lo mismo en San
// Sebastián (del funicular del Igueldo a la Montaña Suiza: 225 m y 2,8 km), Copenhague (126 m y 820 m rodeando el agua) y Lyon (Fourvière:
// 166 m y 1,7 km). Esas rutas RODEAN algo y no repiten camino (0 m en las cuatro); la de Sabatini repite 490 m de sus 1.274 (38 %).
// Un tramo con rodeo inventado se trata como cualquier tramo sin ruta: línea recta × 1,3, «(aprox.)», y en el mapa una línea recta.
// LÍMITES CONOCIDOS: una vuelta de verdad que fuera y volviera pegada a sí misma (un muro largo con una sola puerta, caminando de los dos
// lados a menos de 12 m) quedaría subestimada: no se encontró ninguna. Y un rodeo inventado que no repite camino (el servicio engancha las
// dos puntas lejos: Granada, de la Alhambra al Partal, 120 m y 862 m) se sigue mostrando como lo da el servicio, igual que antes de esta regla.
import { distKm } from './utils.js';
import { retrace } from './routing.js';

export const RODEO = { cortoKm: 0.25, veces: 6, deMasKm: 0.6, vuelve: 0.25 };
const EPS = 1e-9;
// Las tres cuentas que salen de las dos distancias (línea recta y ruta), en km
const muchoMasLarga = (rectaKm, rutaKm) => Number.isFinite(rectaKm) && Number.isFinite(rutaKm)
  && rectaKm <= RODEO.cortoKm + EPS && rutaKm >= rectaKm * RODEO.veces - EPS && rutaKm - rectaKm >= RODEO.deMasKm - EPS;
// vueltaKm: cuánto de la ruta pasa otra vez por donde ya pasó. Sin ese dato no se descarta nada: se respeta al servicio.
export const esRodeo = (rectaKm, rutaKm, vueltaKm) => muchoMasLarga(rectaKm, rutaKm) && Number.isFinite(vueltaKm) && vueltaKm >= rutaKm * RODEO.vuelve - EPS;
const VUELTA = new WeakMap();   // trazado → km que repite (se calcula una vez por ruta, y solo para las que pasan las tres primeras cuentas)
const vueltaDe = coords => {
  if (!Array.isArray(coords) || coords.length < 3) return NaN;
  let v = VUELTA.get(coords);
  if (v == null) { v = retrace(coords).km; VUELTA.set(coords, v); }
  return v;
};
// La ruta de un tramo de a → b, o null si no hay o si es un rodeo inventado (r: lo que devuelve getRoute)
export const rutaCreible = (a, b, r) => {
  if (!r) return null;
  const recta = distKm(a, b);
  return muchoMasLarga(recta, r.km) && esRodeo(recta, r.km, vueltaDe(r.coords)) ? null : r;
};
