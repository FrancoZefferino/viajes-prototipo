// v58.21 · Controles de un paseo a pie generado. Puro: no lee archivos ni usa internet.
// controlar(paseo, contexto) → { fallas, avisos, valores }. Un paseo con una falla no se genera; uno con avisos se genera marcado «dudoso».
// Los números son valores iniciales (diseño «Paseos a pie», sección 8.1): si un control descarta paseos buenos o deja pasar malos, se ajusta acá
// y se anota en el informe de la versión. Cada par es [aviso, falla].
import { pathLenKm } from '../../src/lib/utils.js';
import { indicesDe, retroceso, solape, distM, entreM, pasadas } from './geo.mjs';

export const LIMITES = {
  anclasMin: 3,                 // menos anclas no fijan un recorrido
  anclaSepKm: [1.0, 1.2],       // dos anclas seguidas, en línea recta
  anclaDistM: [25, 40],         // cada ancla, a la traza
  puntaM: 60,                   // la traza empieza en la primera ancla y termina en la última
  retroceso: [0.05, 0.08],      // parte del recorrido que pasa dos veces por el mismo lugar
  kmMin: 0.8, kmMax: 5.5, kmBorde: 0.1,
  rodeo: [1.3, 1.5],            // entre dos anclas seguidas: recorrido / línea recta
  rodeoPisoKm: 0.15,            // …midiendo la línea recta como de 150 m por lo menos (en tramos cortos, dar vuelta una manzana no es un rodeo)
  pasadaMargenM: 10,            // …y el ancla se ubica en la pasada que la toca: una pasada vecina no cuenta si otra queda más de 10 m más cerca
  extremosM: [400, 300],        // principio y fin, en línea recta (menos es casi un circuito)
  nombradoM: [100, 150],        // cada lugar que el texto nombra, a la traza
  solape: [0.3, 0.4],           // parte compartida con otro paseo de la ciudad, mirada desde los dos
  resumenMin: 3, resumenMax: 12, trazaMax: 250,
  nombreMax: 70, descMin: 120, descMax: 420, tipMax: 220, puntaMax: 40,
  rutaDif: 0.03,                // diferencia entre el largo de la traza y el que informó el servicio de rutas
};
export const REFERENCIAS = ['Wikivoyage', 'Wikidata'];   // lo que puede figurar en «fuentes» además de OpenStreetMap

// Minutos de un paseo: 2,3 km/h (paso de paseo, con paradas) por el factor de cuestas de la ciudad, redondeado a 5 y con 10 como mínimo.
// Es una estimación por fórmula (diseño, «Mis decisiones», punto 6), igual para todos los paseos generados.
export const minutos = (km, walkFactor = 1) => Math.max(10, Math.round(km / 2.3 * 60 * (walkFactor || 1) / 5) * 5);

// ---- texto ----
const pal = s => new RegExp('(?<![\\p{L}\\p{N}])(?:' + s + ')(?![\\p{L}\\p{N}])', 'iu');
const NUM = '(?:medio|media|un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|quince|veinte|treinta|cuarenta|cincuenta|cien|doscientos|trescientos|cuatrocientos|quinientos|mil)';
const PROHIBIDO = [
  ['precios', /[€$£]/u],
  ['precios', pal('euros?|gratis|gratuit[oa]s?|precios?|tarifas?|de pago|se paga|pag[áa]s|pagar|cuestan? (?:unos |unas |casi |cerca de |alrededor de |más de |menos de )?\\d')],
  ['horarios', pal('\\d{1,2}[:.]\\d{2}|(?:a|desde|hasta) las? \\d{1,2}|(?<!se )abren?|(?<!se )cierran?|horarios?|abiert[oa]s? (?:de|desde|hasta|todos|todas|solo|los|las|el)|cerrad[oa]s? (?:de|desde|hasta|los|las|el)|(?:los|el|cada|de|a|y|o) (?:lunes|martes|miércoles|jueves|viernes|sábados?|domingos?)')],
  ['distancias', pal('\\d+(?:[.,]\\d+)? ?(?:km|kilómetros?|m|mts?|metros?|cuadras?)|' + NUM + ' (?:kilómetros?|metros?|cuadras?)')],
  ['duraciones', pal('\\d+(?:[.,]\\d+)? ?(?:h|hs|horas?|min|mins|minutos?)|' + NUM + ' (?:horas?|minutos?)|hora y media|cuartos? de hora')],
];
// el consejo habla de por dónde empezar, de un sentido o de un momento del día: el paseo tiene que declarar su sentido recomendado
// (solo el consejo dado al que camina: «empezá», «conviene terminar»; contar dónde «empieza» o «termina» el paseo no es aconsejar un orden)
const SENTIDO = pal('empezá|empezar|empiec[ea]s?|arrancá|arrancar|comenzá|comenzar|terminá|terminar|termines?|para el final|al revés|sentido|de bajada|de subida|cuesta abajo|cuesta arriba|bajando|subiendo|'
  + 'atardecer|amanecer|anochecer|puesta del? sol|salida del sol|de noche|a la noche|por la noche|de día|por la mañana|a la mañana|de mañana|por la tarde|a la tarde|de tarde|temprano|mediodía|a primera hora|a última hora');
// el planificador puede dar vuelta un paseo (y hasta la v58.22 no mira su sentido recomendado): el consejo tiene que ser cierto de los dos lados.
// No vale señalar «este sentido» ni mandar a subir o a bajar: el sentido se nombra por sus puntas («conviene hacerlo de la estación hacia el palacio»).
const SEGUN_ARMADO = pal('est[ea] (?:mismo )?(?:sentido|orden|dirección)|al revés|subí|subil[oa]s?|bajá|bajal[oa]s?');
const CAMPOS = { nombre: 'nombre', desde: 'principio', hasta: 'final', desc: 'descripción', tip: 'consejo' };
const igual = s => String(s || '').trim().toLocaleLowerCase('es');

// → lista de fallas del texto de un paseo ({ nombre, desde, hasta, desc, tip, dir? }). Vacía si está bien.
export function controlarTexto(d) {
  const f = [], L = LIMITES;
  const txt = k => (typeof d[k] === 'string' ? d[k] : '');
  for (const k of Object.keys(CAMPOS)) {
    const v = txt(k);
    if (!v.trim()) { f.push(`texto: falta ${k === 'desc' ? 'la' : 'el'} ${CAMPOS[k]}`); continue; }
    if (v !== v.trim() || /[<>\n\r\t]| {2}/.test(v)) f.push(`texto: ${CAMPOS[k]} con espacios de más, saltos de línea o signos «<» «>»`);
    for (const [que, re] of PROHIBIDO) {
      const m = re.exec(v);
      if (m) f.push(`texto: ${CAMPOS[k]} con ${que} («${m[0]}»): esos datos se vencen o viven en los campos del paseo, no en el texto`);
    }
  }
  const largo = (k, min, max) => { const n = txt(k).length; if (n && (n < min || n > max)) f.push(`texto: ${CAMPOS[k]} de ${n} caracteres (tiene que tener entre ${min} y ${max})`); };
  largo('nombre', 8, L.nombreMax); largo('desc', L.descMin, L.descMax); largo('tip', 10, L.tipMax); largo('desde', 2, L.puntaMax); largo('hasta', 2, L.puntaMax);
  if (txt('desde').trim() && igual(d.desde) === igual(d.hasta)) f.push('texto: el principio y el final se llaman igual');
  if (d.dir != null && d.dir !== 'rec') f.push(`sentido: «${d.dir}» no es un valor conocido (solo «rec»: el sentido escrito es el recomendado)`);
  const ms = SENTIDO.exec(txt('tip'));
  if (ms && d.dir !== 'rec') f.push(`sentido: el consejo habla de un orden, un sentido o un momento del día («${ms[0]}») y el paseo no declara su sentido recomendado (dir)`);
  const ma = SEGUN_ARMADO.exec(txt('tip'));
  if (ma) f.push(`sentido: el consejo depende de cómo quedó armado el paseo («${ma[0]}»): el planificador puede darlo vuelta. El sentido se nombra por sus puntas («de … hacia …») y el consejo no manda a subir ni a bajar`);
  return f;
}

const r1 = v => Math.round(v * 10) / 10, r3 = v => Math.round(v * 1000) / 1000;
const coma = (v, d = 2) => v.toFixed(d).replace('.', ',');
const pct = v => `${coma(v * 100, 0)} %`;
const esPunto = p => Array.isArray(p) && p.length === 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180;
const decimales = v => { const s = String(v), i = s.indexOf('.'); return /e/i.test(s) ? 99 : i < 0 ? 0 : s.length - i - 1; };

// paseo: como queda en src/data/paseos/<ciudad>.js. ctx: { ciudad: { id, walkFactor }, anclas, nombrados, otros, idsUsados, wikis, ruta }.
// Lo que falte en ctx no se controla y queda anotado en valores.salteados (así lo usa la prueba de datos, que no tiene el andamiaje).
export function controlar(paseo, ctx = {}) {
  const fallas = [], avisos = [], salteados = [], valores = { salteados }, L = LIMITES, ciudad = ctx.ciudad || {};
  // franja con máximo: sobre «falla» es una falla; sobre «aviso», un aviso
  const tope = (v, [aviso, falla], texto) => { if (v > falla) fallas.push(texto(falla)); else if (v > aviso) avisos.push(texto(falla)); };

  // id. v58.22: un paseo «de siempre» (uno de los 72 que se escribieron a mano, vuelto a hacer con este método) conserva su id publicado, que no
  // lleva el nombre de la ciudad (w-sena, w-r-centro): los viajes guardados apuntan a él. Lo declara con deSiempre: true (tests/unit/paseos-datos.test.mjs
  // comprueba contra los ids guardados de la v58.7 que solo lo lleven esos paseos, y todos ellos).
  if (paseo.deSiempre !== undefined && paseo.deSiempre !== true) fallas.push(`deSiempre: «${paseo.deSiempre}» no es un valor conocido (solo true, en un paseo de los de siempre; si no, el campo no va)`);
  const reId = paseo.deSiempre === true ? /^w-[a-z0-9]+(?:-[a-z0-9]+)*$/
    : new RegExp('^w-' + (ciudad.id ? String(ciudad.id).replace(/[^a-z0-9]/g, '') : '[a-z0-9]+') + '-[a-z0-9]+(?:-[a-z0-9]+)*$');
  if (typeof paseo.id !== 'string' || !reId.test(paseo.id)) fallas.push(`id «${paseo.id}»: tiene que ser w-${paseo.deSiempre === true ? '<nombre corto> (el id de siempre)' : (ciudad.id || '<ciudad>') + '-<nombre corto>'}, solo con minúsculas, números y guiones`);
  if (ctx.idsUsados) { if (ctx.idsUsados.has(paseo.id)) fallas.push(`id «${paseo.id}»: repetido`); } else salteados.push('id repetido');

  // texto y sentido
  fallas.push(...controlarTexto({ nombre: paseo.name, desde: paseo.desde, hasta: paseo.hasta, desc: paseo.desc, tip: paseo.tip, dir: paseo.dir }));

  // fuentes
  if (!Array.isArray(paseo.fuentes) || paseo.fuentes.some(x => !REFERENCIAS.includes(x)) || new Set(paseo.fuentes).size !== paseo.fuentes.length) {
    fallas.push(`fuentes: tiene que ser una lista sin repetir, con ${REFERENCIAS.join(' o ')} (OpenStreetMap se nombra siempre)`);
  }

  // traza
  const tz = paseo.traza;
  if (!Array.isArray(tz) || tz.length < 2 || !tz.every(esPunto)) { fallas.push('traza: no es una lista de puntos [latitud, longitud]'); return { fallas, avisos, valores }; }
  if (tz.length > L.trazaMax) fallas.push(`traza: ${tz.length} puntos (máximo ${L.trazaMax})`);
  if (tz.some(p => decimales(p[0]) > 5 || decimales(p[1]) > 5)) fallas.push('traza: hay puntos con más de 5 decimales');
  if (tz.some((p, i) => i > 0 && p[0] === tz[i - 1][0] && p[1] === tz[i - 1][1])) fallas.push('traza: hay puntos repetidos seguidos');
  const km = pathLenKm(tz);
  valores.km = r3(km); valores.puntos = tz.length;

  // resumen (lo que usa el motor)
  const rs = paseo.path, idx = Array.isArray(rs) && rs.every(esPunto) ? indicesDe(rs, tz) : null;
  valores.resumen = Array.isArray(rs) ? rs.length : 0;
  if (!idx) fallas.push('resumen: tiene un punto que no es un punto de la traza, o los trae en otro orden');
  else {
    if (rs.length < L.resumenMin || rs.length > L.resumenMax) fallas.push(`resumen: ${rs.length} puntos (tiene que tener entre ${L.resumenMin} y ${L.resumenMax})`);
    if (idx[0] !== 0 || idx[idx.length - 1] !== tz.length - 1) fallas.push('resumen: no empieza o no termina donde la traza');
  }

  // km y minutos: salen de la traza y de la fórmula, no se escriben a mano
  if (paseo.km !== +km.toFixed(2)) fallas.push(`km: dice ${paseo.km} y la traza mide ${km.toFixed(2)}`);
  const min = minutos(+km.toFixed(2), ciudad.walkFactor);
  valores.minutos = min;
  if (paseo.visit !== min) fallas.push(`minutos: dice ${paseo.visit} y la cuenta da ${min}`);

  // largo
  if (km < L.kmMin || km > L.kmMax) fallas.push(`largo: ${coma(km)} km (tiene que estar entre ${coma(L.kmMin, 1)} y ${coma(L.kmMax, 1)} km)`);
  else if (km < L.kmMin + L.kmBorde || km > L.kmMax - L.kmBorde) avisos.push(`largo: ${coma(km)} km, cerca del límite (${coma(L.kmMin, 1)} a ${coma(L.kmMax, 1)} km)`);

  // retroceso
  const rep = retroceso(tz);
  valores.retroceso = r3(rep);
  if (rep >= L.retroceso[1]) fallas.push(`retroceso: repite el ${pct(rep)} del recorrido (máximo ${pct(L.retroceso[1])})`);
  else if (rep >= L.retroceso[0]) avisos.push(`retroceso: repite el ${pct(rep)} del recorrido (máximo ${pct(L.retroceso[1])})`);

  // principio y fin
  const a0 = { lat: tz[0][0], lng: tz[0][1] }, a1 = { lat: tz[tz.length - 1][0], lng: tz[tz.length - 1][1] }, ext = entreM(a0, a1);
  valores.extremosM = Math.round(ext);
  if (ext < L.extremosM[1]) fallas.push(`principio y fin: quedan a ${Math.round(ext)} m en línea recta (mínimo ${L.extremosM[1]}): es casi un circuito`);
  else if (ext < L.extremosM[0]) avisos.push(`principio y fin: quedan a ${Math.round(ext)} m en línea recta (mínimo ${L.extremosM[1]}): es casi un circuito`);

  // anclas
  if (Array.isArray(ctx.anclas)) {
    const an = ctx.anclas;
    if (an.length < L.anclasMin) fallas.push(`anclas: tiene ${an.length} y hacen falta ${L.anclasMin} o más`);
    valores.anclas = [];
    let prev = 0, sepMax = 0, rodeoMax = 0;
    const alt = [];
    an.forEach((a, i) => {
      const d = distM(tz, a);
      tope(d, L.anclaDistM, max => `ancla «${a.nombre}» (${a.ref}): queda a ${Math.round(d)} m de la traza (máximo ${max})`);
      // por dónde pasa el recorrido por esta ancla: de las pasadas que no retroceden respecto de la anterior, la primera que la toca.
      // En un zigzag de rampas el recorrido pasa cerca del ancla (por la rampa de abajo) antes de pasar por ella: esa pasada no cuenta
      // si hay otra más de pasadaMargenM metros más cerca. Si pasa dos veces por el ancla misma, vale la primera.
      const ps = pasadas(tz, a, Math.max(L.anclaDistM[1], d + 5)), validas = ps.filter(p => p.t >= prev - 0.005);
      const mejor = validas.reduce((m, p) => Math.min(m, p.d), Infinity), sig = validas.find(p => p.d <= mejor + L.pasadaMargenM);
      if (!sig) fallas.push(`anclas fuera de orden: el recorrido pasa por «${a.nombre}» (${a.ref}) antes que por la anterior${i > 0 ? ` («${an[i - 1].nombre}»)` : ''}`);
      const t = sig ? sig.t : (ps.length ? ps[ps.length - 1].t : 0);
      alt.push(t); prev = Math.max(prev, t);
      valores.anclas.push({ ref: a.ref, distM: r1(d), km: r3(t) });
      if (i > 0) {
        const recta = entreM(an[i - 1], a) / 1000;
        sepMax = Math.max(sepMax, recta);
        tope(recta, L.anclaSepKm, max => `anclas: «${an[i - 1].nombre}» y «${a.nombre}» se separan ${coma(recta)} km en línea recta (máximo ${coma(max, 1)})`);
        const veces = Math.max(0, t - alt[i - 1]) / Math.max(recta, L.rodeoPisoKm);
        rodeoMax = Math.max(rodeoMax, veces);
        tope(veces, L.rodeo, max => `rodeo: entre «${an[i - 1].nombre}» y «${a.nombre}» el recorrido mide ${coma(veces)} veces la línea recta (máximo ${coma(max, 1)}): el servicio dio una vuelta`);
      }
    });
    valores.sepMaxKm = r3(sepMax); valores.rodeo = r3(rodeoMax);
    if (an.length) {
      const d0 = entreM(an[0], a0), d1 = entreM(an[an.length - 1], a1);
      if (d0 > L.puntaM) fallas.push(`puntas: la traza empieza a ${Math.round(d0)} m de la primera ancla «${an[0].nombre}» (máximo ${L.puntaM})`);
      if (d1 > L.puntaM) fallas.push(`puntas: la traza termina a ${Math.round(d1)} m de la última ancla «${an[an.length - 1].nombre}» (máximo ${L.puntaM})`);
    }
  } else salteados.push('anclas');

  // lugares que el texto nombra
  if (Array.isArray(ctx.nombrados)) {
    valores.nombrados = ctx.nombrados.map(n => {
      const d = distM(tz, n);
      tope(d, L.nombradoM, max => `lugar nombrado «${n.nombre}» (${n.ref}): queda a ${Math.round(d)} m de la traza (máximo ${max})`);
      return { ref: n.ref, nombre: n.nombre, distM: r1(d) };
    });
  } else salteados.push('lugares nombrados');

  // superposición con los otros paseos de la ciudad, mirada desde los dos (un paseo corto metido dentro de uno largo también es repetir)
  if (Array.isArray(ctx.otros)) {
    valores.solapes = [];
    for (const o of ctx.otros) {
      const lin = o.traza || o.path;
      if (!lin || lin.length < 2) continue;
      const s = Math.max(solape(tz, lin), solape(lin, tz));
      if (s > 0) valores.solapes.push({ id: o.id, parte: r3(s) });
      if (s >= L.solape[1]) fallas.push(`superposición: el ${pct(s)} va por donde va ${o.id} (máximo ${pct(L.solape[1])})`);
      else if (s >= L.solape[0]) avisos.push(`superposición: el ${pct(s)} va por donde va ${o.id} (máximo ${pct(L.solape[1])})`);
    }
  } else salteados.push('superposición');

  // el trazado crudo: qué contestó el servicio de rutas
  if (ctx.ruta) {
    if (ctx.ruta.code !== 'Ok') fallas.push(`trazado: el servicio de rutas contestó «${ctx.ruta.code}»`);
    else {
      const dif = Math.abs(km * 1000 - ctx.ruta.distance) / ctx.ruta.distance;
      valores.rutaDif = r3(dif);
      if (!(dif <= L.rutaDif)) fallas.push(`trazado: la traza mide ${Math.round(km * 1000)} m y el servicio informó ${Math.round(ctx.ruta.distance)} m (${coma(dif * 100, 1)} % de diferencia; máximo ${pct(L.rutaDif)})`);
    }
  } else salteados.push('trazado');

  // wiki: el título tiene que figurar en los datos bajados (una fila de Wikidata o un lugar de Belanco)
  if (paseo.wiki != null) {
    if (ctx.wikis) { if (!ctx.wikis.has(String(paseo.wiki).replace(/_/g, ' '))) fallas.push(`wiki «${paseo.wiki}»: no figura en los datos bajados de la ciudad`); }
    else salteados.push('wiki');
  }
  return { fallas, avisos, valores };
}
