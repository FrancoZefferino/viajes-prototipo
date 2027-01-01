// v58.69 · LUGARES REPETIDOS (versión 4 de la mejora del armado; OK de Franco del 30 y el 31/12/2026)
// Un mismo lugar podía estar dos veces en el catálogo con distinto nombre, o tener cargado aparte algo que está adentro y se ve en la misma visita
// (la Capilla Sixtina y los Museos Vaticanos), y el armado ponía los dos. La regla, para todas las ciudades: si con visitar el que queda ya viste el
// otro, es la misma visita y se ofrece uno solo. Qué lugares son, ciudad por ciudad y con su explicación: scripts/repetidos/ (LEEME.md, lista.mjs).
//   =  el mismo lugar con otro nombre
//   +  está adentro, o es el edificio de ese museo: se ve en la misma visita
//   -  no es un lugar para visitar aparte (la institución que reúne museos ya cargados, un museo que cerró, un edificio que ya no existe)
// NADA SE BORRA NI SE MIGRA: el repetido sigue en los datos con su número de siempre. Deja de ofrecerse (armado, mapa, Explorar), salvo en un viaje que ya lo
// usa: ahí se sigue viendo. Y lo que la persona eligió no se saca nunca.
// Acá están las reglas, sin pantalla ni datos; las usan data/index.js (al cargar una ciudad y al cambiar de viaje) y main.js (al armar y en las fichas).
const TIPOS = ['=', '+', '-'];
const texto = x => typeof x === 'string' && x.length > 0;

// Lo que trae el archivo de la ciudad: [[queda, { '=': [ids], '+': [ids], '-': [ids] }, minutos?, datosDe?], …] → [{ queda, ocultos: [{ id, tipo }], min, datos }].
//   min: lo que dura la visita completa, si se fijó (0 = la parte más larga) · datos: de quién toma el horario y el precio el que queda (null = los suyos)
// existe(id): si ese lugar está en la ciudad. Ante cualquier duda (un archivo viejo, roto o a medias) no se esconde nada.
export function leerRepetidos(rep, existe) {
  const gs = (Array.isArray(rep) ? rep : []).filter(g => Array.isArray(g) && texto(g[0]) && existe(g[0]) && g[1] && typeof g[1] === 'object');
  const quedan = new Set(gs.map(g => g[0])), vistos = new Set(), out = [];
  for (const [queda, por, min, datos] of gs) {
    const ocultos = [];
    for (const tipo of TIPOS) for (const id of Array.isArray(por[tipo]) ? por[tipo] : []) {
      if (!texto(id) || !existe(id) || quedan.has(id) || vistos.has(id)) continue;   // el que queda en un grupo no se esconde en otro (sin cadenas), y cada uno es de un solo grupo
      vistos.add(id); ocultos.push({ id, tipo });
    }
    if (ocultos.length && !out.some(g => g.queda === queda)) out.push({ queda, ocultos, min: Number.isInteger(min) && min > 0 ? min : 0, datos: ocultos.some(o => o.id === datos) ? datos : null });
  }
  return out;
}

// El orden de la ciudad sin los repetidos. Las filas van de la más a la menos importante: el que queda toma el mejor puesto de su grupo.
// De ese orden salen los primeros monumentos y museos que el armado cuida (lib/zonas.js: top = 3 de cada tipo), y eso no se pierde por juntar dos tipos distintos: si un repetido era de los
// primeros del suyo, el que queda es de los primeros del suyo. Va último entre esos, y el que pasa al puesto siguiente es el menos importante de los que no reemplazan a nadie. (El Museo de
// Ronda era el primer museo de la ciudad, y el palacio donde está, el sexto monumento.) tipo(id) = su categoría; sin ese dato, solo el mejor puesto.
const CUIDADOS = ['monumento', 'museo'];
export function ordenBase(ids, grupos, tipo = null, top = 0) {
  const pos = new Map(ids.map((id, i) => [id, i])), fuera = new Set();
  for (const g of grupos) {
    for (const o of g.ocultos) fuera.add(o.id);
    pos.set(g.queda, Math.min(...[g.queda, ...g.ocultos.map(o => o.id)].map(id => pos.get(id) ?? Infinity)));
  }
  let out = ids.filter(id => !fuera.has(id)).sort((a, b) => pos.get(a) - pos.get(b));
  const de = (l, c) => (tipo ? l.filter(id => tipo(id) === c) : []), eran = new Set(CUIDADOS.flatMap(c => de(ids, c).slice(0, top)));
  const reemplazan = new Set(grupos.filter(g => g.ocultos.some(o => eran.has(o.id))).map(g => g.queda));
  for (const c of CUIDADOS) {
    const suyos = de(out, c), fijos = suyos.filter(id => reemplazan.has(id)).slice(0, top);
    const primeros = new Set([...fijos, ...suyos.filter(id => !reemplazan.has(id)).slice(0, top - fijos.length)]);
    const sale = suyos.find(id => !primeros.has(id)), suben = suyos.slice(suyos.indexOf(sale)).filter(id => primeros.has(id));
    if (!sale || !suben.length) continue;
    out = out.filter(id => !suben.includes(id));
    out.splice(out.indexOf(sale), 0, ...suben);
  }
  return out;
}

// Qué se ve en un viaje. usados: los ids que ese viaje usa (ver usadosDe) · dias: los que se visitan de verdad, en un día o con entrada (ver enDiasDe).
// Los repetidos que usa se suman al lado del que queda, y:
//   · si el viaje usa el repetido («el mismo lugar con otro nombre») y no el que queda, se ve solo el suyo: sigue habiendo uno.
//   · armado (true mientras se arma un itinerario; usados = lo fijo y lo elegido, dias = lo fijo): si algo que está adentro ya se visita, el que lo contiene no
//     se propone además, salvo que también se lo haya elegido: sería ir dos veces.
// → { ids, enteras }: enteras = los que quedan cuya visita es la completa. Si algo de adentro se visita aparte, el que lo contiene dura lo de siempre (no se
// cuenta dos veces).
export function listaVisible(base, grupos, usados, dias = usados, armado = false) {
  const de = new Map(grupos.map(g => [g.queda, g])), ids = [], enteras = new Set();
  for (const id of base) {
    const g = de.get(id);
    if (!g) { ids.push(id); continue; }
    const suyos = g.ocultos.filter(o => usados.has(o.id)), aparte = g.ocultos.filter(o => o.tipo !== '-' && dias.has(o.id));
    if (usados.has(id) || !(suyos.some(o => o.tipo === '=') || (armado && aparte.length))) ids.push(id);
    ids.push(...suyos.map(o => o.id));
    if (!aparte.length) enteras.add(id);
  }
  return { ids, enteras };
}

// Los ids que usa un viaje: lo que tiene en sus días (también lo que quedó fuera de las fechas), favoritos, entradas, notas, paseos propios, imprescindibles y
// excursiones. Lo excluido NO cuenta: haberlo excluido no lo trae de vuelta.
const lista = x => (Array.isArray(x) ? x : []);
export function usadosDe(S) {
  const s = S || {}, a = s.autoPrefs || {};
  return new Set([...lista(s.assign).map(x => x && x.id), ...lista(s.favs), ...lista(s.tickets).map(x => x && x.placeId), ...Object.keys(s.notes || {}),
    ...lista(s.customWalks).flatMap(c => (c ? [c.from, c.to] : [])), ...lista(a.must), ...lista(a.excursions)].filter(texto));
}
// Y los que se visitan de verdad: los de sus días y los que tienen entrada (no lo que quedó fuera de las fechas: ahí el día es 9999, OUT_DAY en lib/trip.js).
export function enDiasDe(S) {
  const s = S || {};
  return new Set([...lista(s.assign).filter(x => x && Number.isInteger(x.day) && x.day < 9999).map(x => x.id), ...lista(s.tickets).map(x => x && x.placeId)].filter(texto));
}

// Al armar: elegir (como imprescindible o favorito) algo que está adentro de otro lugar es elegir la visita que lo contiene: a la Capilla Sixtina se entra por los
// Museos Vaticanos. Queda como está si ese lugar ya tiene algo fijo que no es el conjunto (fijos: una entrada, un día que no se rehace) o si la persona excluyó el
// conjunto. → { ids: lo que se pide, sin repetir, pasaron: [{ de, a }] para decirlo }
export function loQueSeVisita(ids, byId, fijos = new Set(), excluidos = new Set()) {
  const out = [], pasaron = [];
  for (const id of ids) {
    const en = byId[id] && byId[id].incluidoEn, k = en && en.tipo === '+' && !excluidos.has(en.id) ? byId[en.id] : null;
    const pasa = !!k && !(k.incluye || []).some(o => o.tipo !== '-' && fijos.has(o.id)), v = pasa ? k.id : id;
    if (pasa) pasaron.push({ de: id, a: v });
    if (!out.includes(v)) out.push(v);
  }
  return { ids: out, pasaron };
}

// Para los buscadores: '' si coincide el nombre del lugar; si coincide el de uno que incluye, qué decir («Partenón» → Acrópolis: «Incluye «Partenón»»); null si nada.
export function porOtroNombre(it, coincide) {
  if (!it) return null;
  if (coincide(it.name)) return '';
  const x = (it.incluye || []).find(o => coincide(o.name));
  return !x ? null : `${x.tipo === '=' ? 'También figura como' : x.tipo === '+' ? 'Incluye' : 'Relacionado con'} «${x.name}»`;
}

// ¿Este lugar es la misma visita que alguno de estos (ids)? Sirve para no sugerir la Acrópolis en un viaje que ya tiene el Partenón, ni al revés.
export const mismaVisita = (it, ids) => !!it && ((it.incluye || []).some(o => o.tipo !== '-' && ids.has(o.id)) || !!(it.incluidoEn && it.incluidoEn.tipo !== '-' && ids.has(it.incluidoEn.id)));

// Los textos de la ficha. Son texto plano: quien los dibuja los escapa.
const nombres = l => { const q = l.map(o => `«${o.name}»`); return q.length > 1 ? `${q.slice(0, -1).join(', ')} y ${q[q.length - 1]}` : q[0]; };
export function textoIncluye(it) {
  const de = tipo => ((it && it.incluye) || []).filter(o => o.tipo === tipo), igual = de('='), adentro = de('+');
  return [igual.length ? `También figura como ${nombres(igual)}.` : '', adentro.length ? `En la misma visita: ${nombres(adentro)}.` : ''].filter(Boolean).join(' ');
}
export function textoIncluidoEn(it, nombre) {
  const t = it && it.incluidoEn && it.incluidoEn.tipo;
  return !nombre ? '' : t === '=' ? `Es el mismo lugar que «${nombre}».` : t === '+' ? `Se ve en la misma visita que «${nombre}».` : '';
}
