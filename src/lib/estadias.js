// v58.66 · Volver a la misma ciudad (OK de Franco, 30/12/2026)
// Una ciudad puede aparecer más de una vez en el viaje (Madrid → Barcelona → Madrid). El asistente armaba cada tramo por separado, sin saber
// qué había puesto en el otro, y la vuelta repetía lo ya visto. Ahora los días de una misma ciudad se arman juntos, en una sola «tanda»: el
// armado ve todos los días a la vez, cada lugar entra una sola vez y queda en el día que mejor le va.
// Acá solo se decide QUÉ días van juntos y qué no se puede volver a proponer; el armado en sí (lib/autoplan.js) no cambia.
import { distKm } from './utils.js';

// ¿Las dos estadías salen del mismo alojamiento? Sin cargar en ninguna, sí (no hay de dónde salir en ninguna de las dos). Cargado en las dos,
// si están a 50 m o menos (el mismo hotel buscado dos veces no da exactamente el mismo punto). Cargado en una sola, no se sabe: se toman
// como distintos.
const MISMO_KM = 0.05;
export const mismoAlojamiento = (a, b) => (!a && !b) || (!!a && !!b && distKm(a, b) <= MISMO_KM);

// Las tandas del armado: cada una es una llamada al armado, con todos sus días.
//   legs: los tramos del viaje, en orden ({ id, city, hotel, aparte? }).
//   dias: los días que se arman ({ k: día del viaje, legId, date: 'AAAA-MM-DD', tiene?: [lugares que ese día ya tiene y se mantienen] }).
// Se juntan los tramos de la misma ciudad y el mismo alojamiento. No se juntan si una fecha quedaría repetida dentro de la tanda (el armado
// ubica cada entrada por su fecha) ni con alojamientos distintos (el armado sale de uno solo): esas estadías van aparte, en el orden del
// viaje, y planAll les saca lo que ya puso la anterior (tomadoPorOtras).
// Tampoco se juntan dos estadías que ya tienen el mismo lugar (`tiene`: al completar días de un viaje armado antes de esta versión, que ya
// trae repetidos): juntas, el armado contaría ese lugar en un solo día y vería el otro más vacío de lo que está.
// Un tramo marcado `aparte` no se junta con ninguno: planAll marca así los de una ciudad con excursiones elegidas. El armado reparte las
// excursiones contando días seguidos; con la ida y la vuelta juntas, una excursión podía caer en el día de salida (con el tren a la tarde
// ese día cuenta como entero). Aparte, cada estadía recibe lo mismo que antes de esta versión, menos lo que ya puso la anterior.
// Devuelve [{ city, hotel, legIds, ks, dates }]: `ks` en orden de viaje y `dates` con la fecha de cada uno; las tandas, en el orden en que
// cada una aparece por primera vez en el viaje.
export function tandasDeArmado(legs, dias) {
  const out = [];
  for (const l of legs) {
    const mios = dias.filter(d => d.legId === l.id);
    if (!mios.length) continue;
    const hotel = l.hotel || null;
    const yaTienen = x => { const suyos = new Set(x.dias.flatMap(y => y.tiene || [])); return mios.some(d => (d.tiene || []).some(id => suyos.has(id))); };
    const t = l.aparte ? null : out.find(x => !x.aparte && x.city === l.city && mismoAlojamiento(x.hotel, hotel) && !mios.some(d => x.dias.some(y => y.date === d.date)) && !yaTienen(x));
    if (t) { t.legIds.push(l.id); t.dias.push(...mios); }
    else out.push({ city: l.city, hotel, legIds: [l.id], dias: [...mios], aparte: !!l.aparte });
  }
  return out.map(({ dias: ds, aparte, ...t }) => {
    const orden = [...ds].sort((a, b) => a.k - b.k);
    return { ...t, ks: orden.map(d => d.k), dates: orden.map(d => d.date) };
  });
}

// Lo que una tanda no puede volver a proponer cuando su ciudad se arma en más de una tanda:
//   puestos: los lugares que ya pusieron las tandas anteriores de esa ciudad.
//   entradas: las entradas de esa ciudad en días que se arman ({ id: el lugar, k: el día del viaje }).
// Un lugar con entrada para un día de OTRA tanda no se propone en esta (va en su fecha), salvo que también tenga entrada en esta.
export function tomadoPorOtras(tanda, puestos, entradas) {
  const mias = new Set(entradas.filter(e => tanda.ks.includes(e.k)).map(e => e.id));
  return [...new Set([...puestos, ...entradas.filter(e => !tanda.ks.includes(e.k) && !mias.has(e.id)).map(e => e.id)])];
}
