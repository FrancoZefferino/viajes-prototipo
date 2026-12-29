// v58.61 · SUBIDAS: lo que la pantalla dice de una subida (el tramo, el aviso del día, el cierre, la ficha del lugar y el asistente).
// Solo textos, sin HTML: quien los muestra los escapa. La regla y los datos están en lib/subidas.js.
// Lo que no se leyó en el sitio oficial no se inventa: sin precio dice «se paga aparte» y «confirmalo»; los minutos estimados se dicen estimados.
import { subidaPorId, subidasDe, precioDe, comoSeDice, infoSubida, arribaDe, esFueraDelArmado, cierreDe, motivoDeCierre } from './subidas.js';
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

// Las subidas que usa un día: [{ id, k, llega, baja }]. k = la parada más alta a la que llega con cada una; llega = a qué hora se llega a su
// primer lugar de arriba y baja = a qué hora termina el último (minutos del día, según el plan). Sale de las visitas (no de los tramos: un día
// sin alojamiento empieza en su primer lugar y puede no tener ningún tramo de subida).
export function subidasDelDia(sim) {
  const m = new Map();
  for (const st of (sim && sim.steps) || []) {
    const n = arribaDe(st.it);
    if (!n) continue;
    const x = m.get(n.s.id) || { id: n.s.id, k: n.k, llega: st.arrive, baja: st.end };
    x.k = Math.max(x.k, n.k); x.baja = Math.max(x.baja, st.end);
    m.set(n.s.id, x);
  }
  return [...m.values()];
}
const hora = min => String(Math.floor(min / 60) % 24).padStart(2, '0') + ':' + String(Math.round(min % 60) % 60).padStart(2, '0');

// El aviso del día por una subida: se paga aparte, el precio (si se leyó en el sitio oficial, con el sitio y la fecha) y qué confirmar.
// fecha: la del día ('AAAA-MM-DD'), para avisar si no se sabe si ese día funciona.
// llega, baja (opcionales): las horas del plan (subidasDelDia). La app no conoce el horario de la subida ni su última bajada (no es un dato
// que se cargue): le dice a la persona a qué horas la usaría, para que lo confirme.
export function avisoSubida({ id, k, llega, baja }, fecha) {
  const s = subidaPorId(id);
  if (!s || !s.p[k]) return '';
  const precio = precioDe(id, k), L = [`${mayus(comoSeDice(s, k))}: se paga aparte.`];
  if (precio) L.push(`${mayus(precio)}, según ${s.sitio} (leído el ${fechaLarga(s.leido)}). Confirmá ahí el horario y la última bajada.`);
  else L.push(`No tenemos el precio confirmado: confirmalo en ${s.sitio}, junto con el horario y la última bajada.`);
  if (s.p[k].e) L.push('El tiempo de viaje es estimado.');
  if (!s.siempre && (!s.hasta || (fecha && fecha > s.hasta))) L.push('No tenemos sus cierres para esa fecha: confirmá que funcione ese día.');
  if (Number.isFinite(llega) && Number.isFinite(baja)) L.push(`Según este plan llegás arriba a las ${hora(llega)} y empezás a bajar a las ${hora(baja)}: confirmá que funcione a esas horas.`);
  return L.join(' ');
}

// El aviso de una visita cuya subida no funciona ese día (null si funciona, o si el lugar no está arriba)
export function textoCierre(it, fecha) {
  const c = cierreDe(it, fecha), i = c ? infoSubida(it) : null;
  if (!i) return null;
  const como = comoSeDice(subidaPorId(i.id), 0), conNombre = motivoDeCierre(como, c) === c;   // la nota ya nombra la subida: no se repite
  return `No se puede subir ese día${conNombre ? '' : ` (${como})`}: ${c}. Dato de ${i.sitio}.`;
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
// Las subidas obligatorias de esas ciudades, separadas en las que van y las que no funcionan en ninguna de las fechas que se arman.
// fechas (opcional): { ciudad: ['AAAA-MM-DD', …] }.
function obligatoriasEn(ciudades, excluidos, fechas) {
  const ob = [], no = [];
  for (const c of ciudades) for (const s of subidasDe(c)) {
    if (!s.ob || !s.pr || (excluidos && excluidos.has(s.pr))) continue;
    const fs = fechas && fechas[c], cerrada = !!(fs && fs.length) && fs.every(f => cierreDe(s.pr, f) != null);
    (cerrada ? no : ob).push([getCity(c).name, comoSeDice(s, s.l[s.pr][0])]);
  }
  return { ob, no };
}
// «Solo visitas gratuitas»: la subida obligatoria es un imprescindible, así que va igual; no es una entrada y se paga aparte. Se dice.
export function notaGratis(ciudades, excluidos, fechas = null) {
  const { ob } = obligatoriasEn(ciudades, excluidos, fechas), cs = [...new Set(ob.map(x => x[0]))];
  return cs.length ? `La subida principal de ${lista(cs)} va igual: no es una entrada y se paga aparte.` : '';
}
// fechas (opcional): los días que se arman en cada ciudad. Si la subida no funciona en ninguno, no «va siempre».
export function notaDelAsistente(ciudades, excluidos, fechas = null) {
  const { ob, no } = obligatoriasEn(ciudades, excluidos, fechas);
  const L = [];
  if (ob.length) L.push(`En ${lista(ob.map(x => x[0]))} la subida principal va siempre (${ob.map(x => x[1]).join('; ')}). Se paga aparte. Después la podés sacar como cualquier visita.`);
  if (no.length) L.push(`En ${lista(no.map(x => x[0]))} la subida principal (${no.map(x => x[1]).join('; ')}) no funciona en las fechas elegidas: no va a entrar al armado.`);
  return L.join(' ');
}
