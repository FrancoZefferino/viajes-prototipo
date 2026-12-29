// v58.61 · SUBIDAS: lo que la pantalla dice de una subida (el tramo, el aviso del día, el cierre, la ficha del lugar y el asistente).
// Solo textos, sin HTML: quien los muestra los escapa. La regla y los datos están en lib/subidas.js.
// Lo que no se leyó en el sitio oficial no se inventa: sin precio dice «se paga aparte» y «confirmalo»; los minutos estimados se dicen estimados.
import { subidaPorId, subidasDe, precioDe, comoSeDice, infoSubida, arribaDe, esFueraDelArmado, cierreDe } from './subidas.js';
import { getCity } from '../data/cities.js';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const fechaLarga = iso => { const [a, m, d] = String(iso).split('-'); return `${+d} de ${MESES[+m - 1]} de ${a}`; };
const mayus = t => t.charAt(0).toUpperCase() + t.slice(1);
const lista = l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l[0] || '');

// Las partes de un tramo que va por una subida, en el orden en que pasan:
//   al subir   «4 min a pie hasta la estación, ~10 de espera, 3 de viaje y 10 a pie arriba»
//   al bajar   «7 min a pie arriba, ~10 de espera, 3 de viaje y 14 a pie desde la estación»
// La espera es siempre estimada (~); el viaje lleva «~» cuando el sitio oficial no da los minutos.
export function partesDeSubida(l) {
  if (!l || !l.sub) return '';
  const s = l.sub, a = l.acc, sube = !!s.sube, dos = sube && s.paradas.length > 1;
  const abajo = a && a.min > 0 ? [a.min, `${a.mode === 'walk' ? 'a pie' : a.mode === 'taxi' ? 'en taxi' : a.mode === 'auto' ? 'en auto' : 'en ' + (a.label || 'transporte público')} ${dos ? 'entre las dos estaciones' : sube ? 'hasta la estación' : 'desde la estación'}`] : null;
  const arriba = l.arribaMin > 0 ? [l.arribaMin, 'a pie arriba'] : null;
  const medio = [['~' + s.esperaMin, 'de espera'], [(s.est ? '~' : '') + s.viajeMin, 'de viaje']];
  const partes = (sube && !dos ? [abajo, ...medio, arriba] : [arriba, ...medio, abajo]).filter(Boolean);
  return lista(partes.map(([n, txt], i) => `${n}${i === 0 ? ' min' : ''} ${txt}`));
}

// Las subidas que usa un día y la parada más alta a la que llega con cada una: [{ id, k }]. Sale de las visitas (no de los tramos: un día sin
// alojamiento empieza en su primer lugar y puede no tener ningún tramo de subida).
export function subidasDelDia(sim) {
  const max = new Map();
  for (const st of (sim && sim.steps) || []) { const n = arribaDe(st.it); if (n && !(max.get(n.s.id) >= n.k)) max.set(n.s.id, n.k); }
  return [...max].map(([id, k]) => ({ id, k }));
}

// El aviso del día por una subida: se paga aparte, el precio (si se leyó en el sitio oficial, con el sitio y la fecha) y qué confirmar.
// fecha: la del día ('AAAA-MM-DD'), para avisar si no se sabe si ese día funciona.
export function avisoSubida({ id, k }, fecha) {
  const s = subidaPorId(id);
  if (!s || !s.p[k]) return '';
  const precio = precioDe(id, k), L = [`${mayus(comoSeDice(s, k))}: se paga aparte.`];
  if (precio) L.push(`${mayus(precio)}, según ${s.sitio} (leído el ${fechaLarga(s.leido)}). Confirmá ahí el horario y la última bajada.`);
  else L.push(`No tenemos el precio confirmado: confirmalo en ${s.sitio}, junto con el horario y la última bajada.`);
  if (s.p[k].e) L.push('El tiempo de viaje es estimado.');
  if (!s.siempre && (!s.hasta || (fecha && fecha > s.hasta))) L.push('No tenemos sus cierres para esa fecha: confirmá que funcione ese día.');
  return L.join(' ');
}

// El aviso de una visita cuya subida no funciona ese día (null si funciona, o si el lugar no está arriba)
export function textoCierre(it, fecha) {
  const c = cierreDe(it, fecha), i = c ? infoSubida(it) : null;
  return i ? `No se puede subir ese día (${comoSeDice(subidaPorId(i.id), 0)}): ${c}. Dato de ${i.sitio}.` : null;
}

// La ficha de un lugar: cómo se llega si está arriba, o por qué el armado no lo elige. null si es un lugar como cualquiera
export function notaDeLugar(it) {
  if (!it) return null;
  const i = infoSubida(it);
  if (i) {
    const s = subidaPorId(i.id);
    return `Se llega en ${i.como}: ${i.estimado ? '~' : ''}${i.min} min de viaje${i.estimado ? ' (estimado)' : ''}${s.abN ? ' desde ' + s.abN : ''}${i.pieMin ? ` y ${i.pieMin} min a pie desde la parada` : ''}. `
      + (i.precio ? `Se paga aparte: ${i.precio}, según ${i.sitio} (leído el ${fechaLarga(i.leido)}).` : `Se paga aparte: no tenemos el precio confirmado, confirmalo en ${i.sitio}.`);
  }
  if (esFueraDelArmado(it.id)) return 'El armado automático no lo incluye: es alta montaña o no pudimos confirmar cómo se llega. Sigue en el mapa y lo podés sumar a mano.';
  return null;
}

// El aviso del asistente: en qué ciudades del armado la subida principal va siempre. excluidos: lo que la persona puso en «Lugares a excluir»
export function notaDelAsistente(ciudades, excluidos) {
  const ob = [];
  for (const c of ciudades) for (const s of subidasDe(c)) if (s.ob && s.pr && !(excluidos && excluidos.has(s.pr))) ob.push([getCity(c).name, comoSeDice(s, s.l[s.pr][0])]);
  if (!ob.length) return '';
  return `En ${lista(ob.map(x => x[0]))} la subida principal va siempre (${ob.map(x => x[1]).join('; ')}). Se paga aparte. Después la podés sacar como cualquier visita.`;
}
