// v58.67 · EL PASEO SUMA LO QUE TIENE AL PASO (regla 5 del diseño de paseos; aprobada por Franco el 30/12/2026:
// «El paseo suma lo que tiene en el medio y lo pegado a sus puntas»). Acá están las medidas y las cuentas; las usa el armado (lib/autoplan.js).
//   1. AL PASO: un lugar que queda a 400 m o menos del trazado de un paseo que se hace ese mismo día se visita durante el paseo (eso ya lo
//      hacía el orden del día: lib/optimizer.js), así que no necesita un traslado propio. En la cuenta de tiempo del armado, donde cada
//      visita lleva 15 minutos de traslado, paga 3 minutos menos. Un lugar al paso de dos paseos del día cuenta una sola vez, y el total
//      de un día no depende del orden en que se fueron sumando las cosas (ahorroAlPaso).
//      Por qué 3 y no los 6 del diseño (medido el 31/12/2026 en la app, 18 viajes con paseos de 3 y 4 días en seis ciudades, 63 días): en
//      la versión anterior los días con paseo terminaban unos 15 minutos antes que los días sin paseo (se caminaba menos entre lugares de
//      lo que la cuenta suponía). Con 6 minutos se pasaban para el otro lado: terminaban 12 minutos DESPUÉS que los días sin paseo, y los
//      días que pasan de las 17:30 iban de 7 a 19. Con 3 quedan parejos con los demás (repetido con el código final, dos corridas): los días
//      con paseo terminan 17:01 y los días sin paseo 17:10; 8 días a las 17:30 o después contra 6 y 7 de antes (de esos, con paseo: 3 y 4
//      contra 4); el más tarde, 17:55 o 18:00 según la corrida (el de las 18:00 es un día sin paseo, que la versión anterior ordena
//      igual), y entran entre 2 % y 3 % más de visitas. Parte de lo que se ahorra en traslado se va en partir el paseo en tramos (cada
//      tramo redondea sus minutos).
//   2. SE SUMA SOLO: lo rápido (visita de 20 minutos o menos) y gratis que está a 150 m o menos de un paseo del día entra aunque el viaje
//      ya tenga el cupo de su tipo (ejemplo: la Plaza de Cibeles, a 36 m del final de Gran Vía). Con cuidado, para no llenar el día de cosas
//      menores: hasta 2 por paseo, de lo más importante de la ciudad (los 15 primeros de su tipo, en el orden del catálogo de la ciudad:
//      no de lo que quedó para elegir) y nunca algo pegado (100 m) a un lugar que el viaje ya visita, ese día u otro (sería verlo dos
//      veces: Fuente de Cibeles y Plaza de Cibeles). Que ese día abra, que la jornada tenga lugar y que no se pase el máximo por día que
//      eligió la persona lo mira el armado. Si después la pantalla saca el paseo de ese día, lo sumado se va con él (alPasoVigentes).
// Nada de esto corre en un viaje sin paseos. Las medidas no se cambian sin el OK de Franco.
import { projectOnPath, islandOf } from './utils.js';
import { mismoNivel } from './subidas.js';
import { onwayKm } from './optimizer.js';

export const AL_PASO = { km: 0.4, min: 3, soloKm: 0.15, soloVisita: 20, soloMax: 2, soloTop: 15, juntoKm: 0.1 };
// Un paseo de la app (no una caminata armada por la persona, ni un tramo de un paseo partido)
export const esPaseo = it => !!(it && it.cat === 'paseo' && it.path && !it.custom && !it.virtual);
// ¿El lugar x queda al paso del paseo W? Como en el orden del día: mismo lado del agua en Venecia, mismo nivel en una ciudad con subidas, y
// nunca más lejos de lo que el orden del día mete en un paseo (onwayKm: 600 m; en Venecia 250 m, así que ahí «al paso» son 250 m y no 400).
// Es una cuenta rápida: el orden del día además mira cuánto desvío junta el paseo (y deja afuera lo que tiene hora fija: ver ahorroAlPaso).
export const quedaAlPaso = (W, x, km = AL_PASO.km) => !!(W && x && W.path && !x.path && x.cat !== 'excursion' && x.lat != null
  && islandOf(W) === islandOf(x) && mismoNivel(x, W) && projectOnPath(W.path, x).dist <= Math.min(km, onwayKm(W)));
// Minutos que `it` paga de menos al sumarse a un día que ya tiene `ids` (byId: el catálogo; alPaso: opcional, la misma pregunta con memoria).
//   · un lugar: AL_PASO.min minutos si alguno de los paseos del día lo tiene al paso;
//   · un paseo: AL_PASO.min minutos por cada lugar del día que queda al paso de él y de ningún otro paseo del día (esos ya los tenían descontados).
// conHora (opcional): los lugares con hora fija (una entrada). El orden del día no los mete en un paseo, así que ni pagan menos ni le
// descuentan al paseo.
export function ahorroAlPaso(it, ids, byId, alPaso = quedaAlPaso, conHora = null) {
  if (!it || !ids || !ids.length) return 0;
  const fijo = id => !!(conHora && conHora.has(id));
  if (!esPaseo(it)) { if (fijo(it.id)) return 0; for (const id of ids) { const W = byId[id]; if (id !== it.id && esPaseo(W) && alPaso(W, it)) return AL_PASO.min; } return 0; }
  const otros = [];
  for (const id of ids) { const W = byId[id]; if (id !== it.id && esPaseo(W)) otros.push(W); }
  let n = 0;
  for (const id of ids) { const x = byId[id]; if (x && id !== it.id && !esPaseo(x) && !fijo(id) && alPaso(it, x) && !otros.some(W => alPaso(W, x))) n++; }
  return AL_PASO.min * n;
}
// ¿Este lugar es de los que se suman solos a un paseo? (lo que se puede decir mirando solo el lugar y el paseo)
export const seSumaSolo = (W, x, libre) => !!(x && ['monumento', 'museo', 'parque'].includes(x.cat) && x.visit <= AL_PASO.soloVisita && libre(x) && quedaAlPaso(W, x, AL_PASO.soloKm));
// De los lugares que se sumaron solos (ids), los que siguen siendo ciertos en el itinerario `assign` ([{ id, day }]): están en un día que
// todavía tiene un paseo de la app con ellos sobre su recorrido. Después del armado la pantalla puede sacar el paseo (el día compartido entre
// dos ciudades se queda con la mitad de las cosas) o pasar el lugar a otro día (el repaso de horarios): ahí «queda al paso de un paseo de ese
// día» dejó de ser verdad.
export function alPasoVigentes(ids, assign, byId) {
  const out = [];
  for (const id of new Set(ids || [])) {
    const x = byId[id], a = x && (assign || []).find(e => e.id === id);
    if (a && assign.some(e => e.day === a.day && e.id !== id && esPaseo(byId[e.id]) && quedaAlPaso(byId[e.id], x, AL_PASO.soloKm))) out.push(id);
  }
  return out;
}
