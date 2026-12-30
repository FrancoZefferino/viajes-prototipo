// v58.67 · SIN RODEOS INVENTADOS (regla 6 del diseño de paseos; aprobada por Franco el 30/12/2026).
// La ruta a pie de un tramo sale de un servicio de rutas. Muy de vez en cuando, en un tramo corto, el servicio «engancha» una de las puntas a
// una calle que no es (un túnel, un nivel distinto) y devuelve un camino que va lejos y vuelve. Caso medido: del paseo «Del Palacio Real al
// Templo de Debod» a los Jardines de Sabatini hay unos 90 m y devolvía 1.278 m, de ida y de vuelta: 2,5 km inventados en el día, en el
// mapa y en el total «A pie».
// La regla es una sola para todas las ciudades y mira solo dos números: la distancia en línea recta y la que dio el servicio. Es un rodeo
// inventado si el tramo es corto (250 m o menos), el servicio da SEIS VECES esa distancia o más, y además son 600 m de más o más.
//   · Las tres condiciones juntas: una reja o un canal de verdad obligan a dar una vuelta, pero no tan grande (medido en 46 desvíos de
//     paseos de varias ciudades: el mayor, 103 m → 414 m en la Torre Eiffel, que tiene una reja; no se toca).
//   · Solo en tramos cortos: con más de 250 m entre los dos puntos puede haber un río en el medio y el servicio tiene razón.
// Un tramo con rodeo inventado se trata como cualquier tramo sin ruta: línea recta × 1,3, «(aprox.)», y en el mapa una línea recta.
// LÍMITE CONOCIDO: si en 250 m hubiera de verdad una vuelta de seis veces y 600 m, quedaría subestimada. No se encontró ningún caso.
import { distKm } from './utils.js';

export const RODEO = { cortoKm: 0.25, veces: 6, deMasKm: 0.6 };
const EPS = 1e-9;
export const esRodeo = (rectaKm, rutaKm) => Number.isFinite(rectaKm) && Number.isFinite(rutaKm)
  && rectaKm <= RODEO.cortoKm + EPS && rutaKm >= rectaKm * RODEO.veces - EPS && rutaKm - rectaKm >= RODEO.deMasKm - EPS;
// La ruta de un tramo de a → b, o null si no hay o si es un rodeo inventado (r: lo que devuelve getRoute)
export const rutaCreible = (a, b, r) => (r && !esRodeo(distKm(a, b), r.km) ? r : null);
