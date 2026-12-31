// v58.67 · EL PASEO SUMA LO QUE TIENE AL PASO (regla 5 del diseño de paseos; aprobada por Franco el 30/12/2026:
// «El paseo suma lo que tiene en el medio y lo pegado a sus puntas»). Acá están las medidas y las cuentas; las usa el armado (lib/autoplan.js).
//   1. AL PASO: un lugar que queda a 400 m o menos del trazado de un paseo que se hace ese mismo día se visita durante el paseo (eso ya lo
//      hacía el orden del día: lib/optimizer.js), así que no necesita un traslado propio. En la cuenta de tiempo del armado, donde cada
//      visita lleva 15 minutos de traslado, paga 3 minutos menos. Un lugar al paso de dos paseos del día cuenta una sola vez, y el total
//      de un día no depende del orden en que se fueron sumando las cosas (ahorroAlPaso).
//      Por qué 3 y no los 6 del diseño (medido el 31/12/2026 en la app, 18 viajes con paseos de 3 y 4 días en seis ciudades, 63 días): en
//      la versión anterior los días con paseo terminaban unos 15 minutos antes que los días sin paseo (se caminaba menos entre lugares de
//      lo que la cuenta suponía). Con 6 minutos se pasaban para el otro lado: terminaban 12 minutos DESPUÉS que los días sin paseo, y los
//      días que pasan de las 17:30 iban de 7 a 19. Con 3 quedan parejos con los demás: 7 días después de las 17:30 (igual que antes), el
//      más tarde a las 17:55 (igual que antes), y entran 4 % más de visitas. Parte de lo que se ahorra en traslado se va en partir el
//      paseo en tramos (cada tramo redondea sus minutos).
//   2. SE SUMA SOLO: lo rápido (visita de 20 minutos o menos) y gratis que está a 150 m o menos de un paseo del día entra aunque el viaje
//      ya tenga el cupo de su tipo (ejemplo: la Plaza de Cibeles, a 36 m del final de Gran Vía). Con cuidado, para no llenar el día de cosas
//      menores: hasta 2 por paseo, de lo más importante de la ciudad (los 15 primeros de su tipo, en el orden del catálogo) y nunca algo
//      pegado (100 m) a un lugar que el viaje ya visita (sería verlo dos veces: Fuente de Cibeles y Plaza de Cibeles). Que ese día abra,
//      que la jornada tenga lugar y que no se pase el máximo por día que eligió la persona lo mira el armado.
// Nada de esto corre en un viaje sin paseos. Las medidas no se cambian sin el OK de Franco.
import { projectOnPath, islandOf } from './utils.js';
import { mismoNivel } from './subidas.js';

export const AL_PASO = { km: 0.4, min: 3, soloKm: 0.15, soloVisita: 20, soloMax: 2, soloTop: 15, juntoKm: 0.1 };
// Un paseo de la app (no una caminata armada por la persona, ni un tramo de un paseo partido)
export const esPaseo = it => !!(it && it.cat === 'paseo' && it.path && !it.custom && !it.virtual);
// ¿El lugar x queda al paso del paseo W? (mismo lado del agua en Venecia y mismo nivel en una ciudad con subidas, como en el orden del día)
export const quedaAlPaso = (W, x, km = AL_PASO.km) => !!(W && x && W.path && !x.path && x.cat !== 'excursion' && x.lat != null
  && islandOf(W) === islandOf(x) && mismoNivel(x, W) && projectOnPath(W.path, x).dist <= km);
// Minutos que `it` paga de menos al sumarse a un día que ya tiene `ids` (byId: el catálogo; alPaso: opcional, la misma pregunta con memoria).
//   · un lugar: AL_PASO.min minutos si alguno de los paseos del día lo tiene al paso;
//   · un paseo: AL_PASO.min minutos por cada lugar del día que queda al paso de él y de ningún otro paseo del día (esos ya los tenían descontados).
export function ahorroAlPaso(it, ids, byId, alPaso = quedaAlPaso) {
  if (!it || !ids || !ids.length) return 0;
  if (!esPaseo(it)) { for (const id of ids) { const W = byId[id]; if (id !== it.id && esPaseo(W) && alPaso(W, it)) return AL_PASO.min; } return 0; }
  const otros = [];
  for (const id of ids) { const W = byId[id]; if (id !== it.id && esPaseo(W)) otros.push(W); }
  let n = 0;
  for (const id of ids) { const x = byId[id]; if (x && id !== it.id && !esPaseo(x) && alPaso(it, x) && !otros.some(W => alPaso(W, x))) n++; }
  return AL_PASO.min * n;
}
// ¿Este lugar es de los que se suman solos a un paseo? (lo que se puede decir mirando solo el lugar y el paseo)
export const seSumaSolo = (W, x, libre) => !!(x && ['monumento', 'museo', 'parque'].includes(x.cat) && x.visit <= AL_PASO.soloVisita && libre(x) && quedaAlPaso(W, x, AL_PASO.soloKm));
