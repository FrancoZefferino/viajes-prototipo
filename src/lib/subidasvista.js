// v58.61 · SUBIDAS: lo que la pantalla dice de una subida (el tramo, el aviso del día, el cierre, la ficha del lugar y el asistente).
// Solo textos, sin HTML: quien los muestra los escapa. La regla y los datos están en lib/subidas.js.
// Lo que no se leyó en el sitio oficial no se inventa: sin precio dice «se paga aparte» y «confirmalo»; los minutos estimados se dicen estimados.
import { subidaPorId, subidasDe, precioDe, comoSeDice, infoSubida, arribaDe, esFueraDelArmado, cierreDe, motivoDeCierre, tramoSubida, finalDe, sigueArriba } from './subidas.js';
import { fmt } from './utils.js';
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

// Las subidas que usa un día: [{ id, k, sube, baja }]. k = la parada más alta a la que llega con cada una. sube = a qué hora se TOMA la subida
// por primera vez y baja = a qué hora se TOMA la última bajada (minutos del día, según el plan; null si el día no tiene ese tramo: un día sin
// alojamiento empieza en su primer lugar y puede no tener ningún tramo de subida). Son las horas que hay que comparar con un horario: la de
// la bajada ya cuenta lo que se camina hasta la parada, la espera y las pausas (segunda revisión del 29/12/2026: antes era la hora en que
// terminaba la última visita de arriba, y quedaba hasta una hora antes de la real).
// Sale de los tramos: uno que sube termina en «lo que se camina arriba», y antes el viaje; uno que baja empieza por lo que se camina arriba y
// la espera. Con dos subidas en un mismo tramo (se baja de una y se sube a otra), lo caminado arriba se reparte según los km de cada lado.
export function subidasDelDia(sim) {
  const m = new Map(), pasos = (sim && sim.steps) || [];
  for (const st of pasos) {
    const n = arribaDe(st.it);
    if (!n) continue;
    const x = m.get(n.s.id);
    if (!x) m.set(n.s.id, { id: n.s.id, k: n.k, sube: null, baja: null }); else if (n.k > x.k) x.k = n.k;
  }
  const viaje = n => subidaPorId(n.s).p[n.k].min;
  for (const [l, llega] of [...pasos.map(st => [st.leg, st.arrive]), [sim && sim.back, sim && sim.end]]) {
    const s = l && l.sub;
    if (!s || !Number.isFinite(llega)) continue;
    const A = s.desde, B = s.hasta;
    if (A && B && A.s === B.s) continue;   // de una parada a otra de la misma subida: ni la primera subida ni la última bajada
    const pie = l.arribaMin || 0, km = (A ? A.km : 0) + (B ? B.km : 0), pieB = B ? (A ? (km > 0 ? pie * B.km / km : 0) : pie) : 0, pieA = pie - pieB;
    if (B && m.has(B.s)) { const x = m.get(B.s), h = llega - pieB - viaje(B); if (x.sube == null || h < x.sube) x.sube = h; }
    if (A && m.has(A.s)) { const x = m.get(A.s), h = llega - l.min + pieA + s.esperaMin / (A && B ? 2 : 1); if (x.baja == null || h > x.baja) x.baja = h; }
  }
  return [...m.values()];
}
// La hora se escribe con `fmt`, que redondea los minutos antes de separar la hora (tercera revisión del 29/12/2026: 779,7 minutos salían
// como «12:00» en vez de «13:00»; los minutos traen decimales cuando en un mismo tramo se baja de una subida y se toma otra)
const hora = fmt;

// El aviso del día por una subida: se paga aparte, el precio (si se leyó en el sitio oficial, con el sitio y la fecha) y qué confirmar.
// fecha: la del día ('AAAA-MM-DD'), para avisar si no se sabe si ese día funciona.
// sube, baja (opcionales): las horas del plan (subidasDelDia). La app no conoce el horario de la subida ni su última bajada (no es un dato
// que se cargue): le dice a la persona a qué horas la tomaría, para que lo confirme.
export function avisoSubida({ id, k, sube, baja }, fecha) {
  const s = subidaPorId(id);
  if (!s || !s.p[k]) return '';
  const precio = precioDe(id, k), L = [`${mayus(comoSeDice(s, k))}: se paga aparte.`];
  if (precio) L.push(`${mayus(precio)}, según ${s.sitio} (leído el ${fechaLarga(s.leido)}). Confirmá ahí el horario y la última bajada.`);
  else L.push(`No tenemos el precio confirmado: confirmalo en ${s.sitio}, junto con el horario y la última bajada.`);
  if (s.p[k].e) L.push('El tiempo de viaje es estimado.');
  if (!s.siempre && (!s.hasta || (fecha && fecha > s.hasta))) L.push('No tenemos sus cierres para esa fecha: confirmá que funcione ese día.');
  const hs = [Number.isFinite(sube) ? `la subida cerca de las ${hora(sube)}` : null, Number.isFinite(baja) ? `la bajada cerca de las ${hora(baja)}` : null].filter(Boolean);
  if (hs.length) L.push(`Según este plan tomás ${hs.join(' y ')}: confirmá que funcione a ${hs.length > 1 ? 'esas horas' : 'esa hora'}.`);
  return L.join(' ');
}

// De un lugar a otro, cuando cambia el nivel: por dónde se va («Se sube en funicular Salzbergbahn.»). '' si los dos están en el mismo nivel
// (se camina). `a` puede faltar (se sale de abajo). Lo usa la «próxima parada» del Modo Viaje, que si no diría minutos a pie en línea recta.
// De una subida a otra distinta, de la primera se baja y a la segunda se sube.
export function notaDeTramo(a, b) {
  const t = b ? tramoSubida(a || {}, b) : null;
  if (!t || t.arriba) return '';
  if (t.desde && t.hasta && t.desde.s !== t.hasta.s) { const como = x => comoSeDice(subidaPorId(x.s), x.k); return `Se baja en ${como(t.desde)} y se sube en ${como(t.hasta)}.`; }
  return `${t.sube ? 'Se sube' : t.hasta ? 'Se va' : 'Se baja'} en ${t.como}.`;
}

// La nota de la «próxima parada» del Modo Viaje: por dónde se va hasta `proxima` desde donde está la persona. Igual que el recálculo del
// día (liveRecalc, main.js): se sale de la última visita hecha (`ultima`; de una caminata, de donde termina), y quien terminó una visita de
// arriba sigue arriba; con GPS (`pos`), solo si `sigueArriba` lo confirma: si no, se toma como abajo (tercera revisión del 29/12/2026: a
// quien ya había bajado se le decía «Se baja en funicular…»). lugar: id → lugar del catálogo.
export function notaDeProxima(ultima, proxima, pos = null, lugar = () => null) {
  const deId = ultima ? finalDe(ultima) : null;
  const arriba = !!deId && !!arribaDe(deId) && (!pos || sigueArriba(deId, pos, lugar));
  return notaDeTramo(arriba ? lugar(deId) || { id: deId } : null, proxima);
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
