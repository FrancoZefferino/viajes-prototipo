// El corazón del importador: de los datos crudos de una ciudad a los lugares que se cargan en Belanco.
// No usa internet (por eso se puede probar): trabaja sobre lo que bajó descargar.mjs.
import { GRUPOS, NO_VISITABLE, DENEGAR_CLASE, NO_ES_UN_LUGAR, EXIGEN_NOMBRE, TIPOS_FUERTES, CLASES_PROPIAS, PALABRAS_MUSEO, PUERTAS, PISTAS, AIRE_LIBRE } from './clases.mjs';
import { parseHorario, parseCobro, horarioAbsurdo } from './horario.mjs';
import { priceValid, openAir } from '../../src/lib/price.js';   // las mismas reglas que usa la app: precio válido (B07) y lugar de aire libre (B09)

const SIEMPRE = ['00:00', '23:59'];
// Por tipo de lugar: categoría de Belanco · minutos de visita · precio en € · horario · días cerrados (0 = domingo) · cuánta más fama que el mínimo de la ciudad pide (fama)
// · cuántos como máximo por ciudad (tope) · cómo se llama en una frase armada (nombre).
// Todo esto es una ESTIMACIÓN por tipo: se avisa en el «consejo» de cada lugar y se reemplaza por el dato de OpenStreetMap cuando lo hay.
export const TIPOS = {
  castillo:   { cat: 'monumento',   peso: 1.3, visit: 75,  price: 9,  open: '09:30', close: '17:30', closed: [],  fama: 1,   tope: 20, nombre: 'Castillo' },
  iglesia:    { cat: 'monumento',   peso: 1.1, visit: 30,  price: 0,  open: '09:00', close: '18:00', closed: [],  fama: 1,   tope: 25, nombre: 'Iglesia' },
  museo:      { cat: 'museo',       peso: 1.0, visit: 90,  price: 10, open: '10:00', close: '18:00', closed: [1], fama: 1,   tope: 40, nombre: 'Museo' },
  palacio:    { cat: 'monumento',   peso: 1.2, visit: 75,  price: 9,  open: '09:30', close: '17:30', closed: [],  fama: 1,   tope: 25, nombre: 'Palacio' },
  torre:      { cat: 'monumento',   peso: 1.0, visit: 40,  price: 6,  open: '10:00', close: '19:00', closed: [],  fama: 1,   tope: 10, nombre: 'Torre' },
  puente:     { cat: 'monumento',   peso: 0.9, visit: 15,  price: 0,  open: SIEMPRE[0], close: SIEMPRE[1], closed: [], fama: 1, tope: 6, nombre: 'Puente' },
  plaza:      { cat: 'monumento',   peso: 1.0, visit: 20,  price: 0,  open: SIEMPRE[0], close: SIEMPRE[1], closed: [], fama: 1, tope: 14, nombre: 'Plaza' },
  parque:     { cat: 'parque',      peso: 1.0, visit: 60,  price: 0,  open: '07:00', close: '21:00', closed: [],  fama: 1,   tope: 18, nombre: 'Parque' },
  zoo:        { cat: 'parque',      peso: 1.0, visit: 180, price: 22, open: '09:00', close: '18:00', closed: [],  fama: 1,   tope: 3,  nombre: 'Zoo' },
  estadio:    { cat: 'monumento',   peso: 0.35, visit: 90,  price: 25, open: '10:00', close: '17:00', closed: [],  fama: 3.5, abs: 55, tope: 2, nombre: 'Estadio', relleno: false },
  teatro:     { cat: 'monumento',   peso: 0.7, visit: 30,  price: 0,  open: SIEMPRE[0], close: SIEMPRE[1], closed: [], fama: 1.8, tope: 5, relleno: false, nombre: 'Teatro' },
  ruinas:     { cat: 'monumento',   peso: 1.2, visit: 45,  price: 6,  open: '09:00', close: '17:00', closed: [],  fama: 1,   tope: 12, nombre: 'Sitio arqueológico' },
  monumento:  { cat: 'monumento',   peso: 1.0, visit: 15,  price: 0,  open: SIEMPRE[0], close: SIEMPRE[1], closed: [], fama: 1, tope: 20, nombre: 'Monumento' },
  isla:       { cat: 'parque',      peso: 0.8, visit: 90,  price: 0,  open: SIEMPRE[0], close: SIEMPRE[1], closed: [], fama: 1, tope: 5, nombre: 'Isla' },
  colina:     { cat: 'parque',      peso: 0.9, visit: 60,  price: 0,  open: SIEMPRE[0], close: SIEMPRE[1], closed: [], fama: 1, tope: 3, nombre: 'Colina' },
  playa:      { cat: 'parque',      peso: 1.0, visit: 90,  price: 0,  open: SIEMPRE[0], close: SIEMPRE[1], closed: [], fama: 1, tope: 3, nombre: 'Playa' },
  cementerio: { cat: 'monumento',   peso: 0.6, visit: 45,  price: 0,  open: '08:00', close: '18:00', closed: [],  fama: 1.2, tope: 3,  nombre: 'Cementerio', relleno: false },
  comer:      { cat: 'restaurante', peso: 0.8, visit: 60,  price: 0,  open: '12:00', close: '23:00', closed: [],  fama: 1,   tope: 8,  nombre: 'Restaurante', meal: true },
  comprar:    { cat: 'tienda',      peso: 0.7, visit: 60,  price: 0,  open: '10:00', close: '20:00', closed: [],  fama: 1,   tope: 8,  nombre: 'Lugar de compras' },
  centro:     { cat: 'tienda',      peso: 0.6, visit: 60,  price: 0,  open: '10:00', close: '21:00', closed: [],  fama: 2.3, tope: 3,  nombre: 'Centro comercial', relleno: false },
  calle:      { cat: 'monumento',   peso: 0.7, visit: 30,  price: 0,  open: SIEMPRE[0], close: SIEMPRE[1], closed: [], fama: 2, tope: 4, nombre: 'Calle', relleno: false },
  muralla:    { cat: 'monumento',   peso: 0.8, visit: 30,  price: 0,  open: SIEMPRE[0], close: SIEMPRE[1], closed: [], fama: 1, tope: 6, nombre: 'Muralla o fortificación' },
  estatua:    { cat: 'monumento',   peso: 0.7, visit: 10,  price: 0,  open: SIEMPRE[0], close: SIEMPRE[1], closed: [], fama: 2.3, tope: 4, nombre: 'Estatua', relleno: false },
  casco:      { cat: 'monumento',   peso: 1.5, visit: 90,  price: 0,  open: SIEMPRE[0], close: SIEMPRE[1], closed: [], fama: 1.5, tope: 1, nombre: 'Casco antiguo' },
};

// ---------- nombres ----------
export const normalizar = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// v58.17 (A3): lo que baja de Wikidata y de OpenStreetMap lo puede editar cualquiera. Un nombre o una descripción con «<», «>» o caracteres de control no entra a la app.
// «&» y las comillas SÍ son válidos (Snijders & Rockoxhuis, Kasteel "Te Couwelaar"): se escapan al dibujarlos.
export const textoSeguro = s => typeof s === 'string' && !/[<>\u0000-\u001f\u007f-\u009f]/.test(s);
// «Iglesia de San Moisès (Venecia)» → sin la aclaración cuando es la propia ciudad (en la app ya se sabe de qué ciudad es).
export function limpiarNombre(nombre, alias = []) {
  nombre = String(nombre || '').replace(/\[\[|\]\]/g, '');   // a veces la etiqueta de Wikidata trae marcas de wiki: «Iglesia de San Miguel, [[Cannes]]»
  const m = /^(.*\S)\s*\(([^)]+)\)\s*$/.exec(nombre);
  if (m && alias.some(a => normalizar(a) === normalizar(m[2]))) return m[1];
  return nombre;
}
export const mayuscula = s => (s ? s[0].toLocaleUpperCase('es') + s.slice(1) : s);
export const metros = (a, b) => {   // distancia en metros entre dos puntos { lat, lng }
  const R = 6371000, rad = x => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
export const contiene = (a, b) => {   // ¿un nombre está entero dentro del otro? («gran via» dentro de «gran via y edificio metropolis»)
  const [corto, largo] = a.length <= b.length ? [a, b] : [b, a];
  return corto.length >= 5 && (` ${largo} `).includes(` ${corto} `);
};

// ---------- qué es ----------
// Lo que no es un lugar para visitar aunque Wikidata lo marque como atracción o palacio: hoteles, rascacielos, instituciones.
const NO_SE_VISITA = /^(hotel|gran hotel|skyscraper|rascacielos|office building|edificio de oficinas|group of |grupo de |institution|instituci)/i;
// Lo que ya no existe (o todavía no existe): se descarta siempre.
const SE_FUE = /^(desaparecid|demolished|destroyed|lost|proposed|planned|projected|unbuilt|cancelled|canceled|proyectad|planificad|destruid|demolid)/i;
// «antiguo templo», «former temple», «ancient palace»: dice lo que fue o lo viejo que es, y el edificio o las ruinas pueden seguir en pie (Partenón, Castillo de Edimburgo).
// Solo descarta las instituciones, que con «antiguo» ya no están abiertas (antiguo museo, antiguo estadio, antiguo teatro).
const ANTES = /^(former|formerly|ancien(ne)?\b|ancient|antiguo|antigua)/i;
const INSTITUCIONES = ['museo', 'estadio', 'teatro', 'zoo', 'comer', 'comprar', 'centro'];
// «ancient statue of Hercules in the museum»: una pieza de museo (estatua, relieve, busto), no un lugar al que ir
const PIEZA_DE_MUSEO = /^(ancient|antiguo|antigua|former)\b[^.]*\b(statues?|sculpt\w*|reliefs?|busts?|artefact\w*|artifact\w*|estatuas?|esculturas?|relieves?|bustos?)\b/i;
const CLASE_PERDIDA = /desaparecid|demolid|destruid|\blost\b|destroyed|demolished|defunct/i;   // «estructura arquitectónica desaparecida»
const EDIFICIOS = ['palacio', 'castillo', 'iglesia', 'torre', 'museo', 'teatro', 'estadio', 'zoo', 'cementerio'];   // un edificio «desaparecido» ya no está; una muralla o unas ruinas «desaparecidas» (Muro de Berlín) suelen conservar partes
// Una clase llamada «ciudad romana», «colonia», «municipium», «ciudad antigua»… dice que el lugar ES una ciudad aunque también cuelgue de «sitio arqueológico» (Lutecia, Barcino, Londinium).
const CLASE_CIUDAD = /^((ciudad|city|town)\b(?!\s+(hall|gate|walls?|park|museum|square|cent(er|re)|palace|library|tower|bridge|church|de la\b))|(colonia|colony|municipium|municipio|municipality|polis|asentamiento|settlement|capital|pueblo|village)\b)/i;
const PEAJE = ['puente', 'calle'];
const VISITABLES = new Set(GRUPOS.flatMap(([, qs]) => qs));
const FUERTES = new Set(GRUPOS.filter(([t]) => TIPOS_FUERTES.includes(t)).flatMap(([, qs]) => qs));
// las clases madre de una clase concreta (más ella misma, si es de las que valen por su propio número)
const topsDeClase = (k, clases) => { const s = new Set((clases[k] && clases[k].tops) || []); if (CLASES_PROPIAS.includes(k)) s.add(k); return s; };
const pistaDe = tipo => (tipo === 'museo' ? PALABRAS_MUSEO : PISTAS[tipo]);   // varios tipos: el nombre desempata

export function tipoDe(fila, clases) {
  if (!fila.nombre || /^Q\d+$/.test(fila.nombre)) return null;       // Wikidata no tiene su nombre
  const descs = [fila.desEn || '', fila.desEs || ''];
  if (descs.some(d => NO_SE_VISITA.test(d))) return null;
  if (descs.some(d => SE_FUE.test(d)) || /\b(desaparecid|demolid|destruid)[oa]s?\b/i.test(fila.desEs || '')) return null;   // «edificio desaparecido», «puente proyectado»…
  if (descs.some(d => PIEZA_DE_MUSEO.test(d))) return null;
  if ((fila.clases || []).some(k => DENEGAR_CLASE.includes(k))) return null;
  const cs = (fila.clases || []).map(k => ({ k, tops: topsDeClase(k, clases) }));
  const tops = new Set(); for (const c of cs) for (const t of c.tops) tops.add(t);
  const casco = tops.has('Q676050');                                  // un casco antiguo también es «asentamiento» o «barrio», y aun así se ofrece
  const noVis = c => NO_VISITABLE.filter(t => c.tops.has(t) && !(casco && (t === 'Q486972' || t === 'Q123705')));
  // Clases «no visitables»: una clase mixta (algo visitable y algo no, como «alcázar», que cuelga también de «ciudad») es un tropiezo de Wikidata y no veta.
  // Una clase pura veta, salvo que sea de las blandas (estación, universidad, asentamiento…) y el lugar tenga además una clase propia de edificio o sitio.
  const puras = cs.map(c => ({ c, nv: noVis(c) })).filter(x => x.nv.length && (![...x.c.tops].some(t => VISITABLES.has(t)) || x.nv.some(t => DENEGAR_CLASE.includes(t))));   // (bolsas de valores y bancos cuelgan de «mercado» a propósito: siempre vetan)
  if (!casco && cs.some(c => CLASE_CIUDAD.test((clases[c.k] && (clases[c.k].es || clases[c.k].en)) || ''))) return null;   // la ciudad en sí, no un lugar de la ciudad
  let relajado = false, pideNombre = false;
  if (puras.length) {
    if (puras.some(x => x.nv.some(t => NO_ES_UN_LUGAR.includes(t)))) return null;                    // ES una ciudad, un país, una persona, una película…
    if (!cs.some(c => !noVis(c).length && [...c.tops].some(t => FUERTES.has(t)))) return null;      // y no hay un edificio o sitio propio que lo salve
    relajado = true; pideNombre = puras.some(x => x.nv.some(t => EXIGEN_NOMBRE.includes(t)));
  }
  let tipos = GRUPOS.filter(([, qs]) => qs.some(q => tops.has(q))).map(([tipo]) => tipo);
  if (PUERTAS.some(q => tops.has(q)) && !PISTAS.castillo.test(fila.nombre)) tipos = tipos.filter(t => t !== 'castillo' && t !== 'muralla');
  if (!tipos.length) return null;
  const tipo = elegirTipo(tipos, fila);
  if (relajado && (!TIPOS_FUERTES.includes(tipo) || (pideNombre && !(pistaDe(tipo) && pistaDe(tipo).test(fila.nombre))))) return null;   // una escuela, universidad o estación solo se ofrece si el nombre dice qué edificio es
  if ((tipo === 'teatro' || tipo === 'estadio') && descs.some(d => /^ancient\b/i.test(d))) return 'ruinas';                  // «ancient theater» (Teatro de Dioniso): un teatro de hace dos mil años son ruinas
  if (descs.some(d => ANTES.test(d)) && INSTITUCIONES.includes(tipo)) return null;                                            // «antiguo museo/estadio/teatro»: ya no está abierto
  if (EDIFICIOS.includes(tipo) && cs.some(c => CLASE_PERDIDA.test((clases[c.k] && (clases[c.k].es || clases[c.k].en)) || ''))) return null;   // «estructura arquitectónica desaparecida»: un palacio o iglesia que ya no está (si quedan ruinas o una muralla, se ofrece)
  return tipo;
}

function elegirTipo(tipos, fila) {
  if (tipos.length === 1) return tipos[0];
  const porNombre = tipos.find(t => pistaDe(t) && pistaDe(t).test(fila.nombre));
  if (porNombre) return porNombre;
  if (tipos.includes('museo')) {
    const otros = tipos.filter(t => t !== 'museo' && t !== 'calle');
    if (otros.every(t => t === 'monumento') && !PISTAS.monumento.test(fila.nombre)) return 'museo';   // un museo que además es «monumento» (edificio neoclásico, etc.) es un museo, salvo un memorial
    return otros[0];
  }
  return tipos[0];
}

// Los lugares visitables más famosos de una ciudad (para pedirle a OpenStreetMap horarios solo de ésos).
// incluir: { Q… : tipo } lo que se agregó a mano en ciudades.mjs; también se le pide a OpenStreetMap, aunque ninguna regla lo reconozca.
export const candidatos = (filas, clases, n = 300, incluir = {}) => {
  const base = filas.filter(f => tipoDe(f, clases)).sort((a, b) => b.sl - a.sl).slice(0, n);
  return [...base, ...filas.filter(f => incluir[f.q] && !base.includes(f))];
};

// ---------- estimaciones ----------
// Un precio estimado en una moneda de números grandes (forinto, corona checa o islandesa, lira) se redondea a la decena: 2.060, no 2.063
const aRedondo = (v, fx) => (fx >= 10 ? Math.round(v / 10) * 10 : Math.round(v));
export function estimar(tipo, fx = 1) {
  const T = TIPOS[tipo];
  const price = aRedondo(T.price * fx, fx);
  return { visit: T.visit, price, open: T.open, close: T.close, closed: [...T.closed] };
}

// ---------- elegir los más famosos ----------
// importancia: idiomas de Wikipedia × peso del tipo (una catedral o un castillo vale más que un estadio o una calle con los mismos idiomas)
const importancia = x => x.fila.sl * TIPOS[x.tipo].peso;
const porImportancia = (a, b) => importancia(b) - importancia(a) || porFama(a, b);
const porFama = (a, b) => b.fila.sl - a.fila.sl || (b.fila.en ? 1 : 0) - (a.fila.en ? 1 : 0) || a.fila.nombre.localeCompare(b.fila.nombre);
const mismoLugar = (a, b, radio) => metros(a, b) <= radio && (normalizar(a.nombre) === normalizar(b.nombre) || contiene(normalizar(a.nombre), normalizar(b.nombre)));

// filas: lo que bajó de Wikidata para la ciudad · ciudad: { minSl, tope } · clases: de clases.json
// minimo: cuántos como mínimo (ciudades chicas) · hay: cuántos lugares escritos a mano ya tiene la ciudad (cuentan para el tope).
// incluir: { Q… : tipo } lugares famosos que ninguna regla reconoce, agregados a mano: entran siempre (aunque no lleguen al piso de idiomas), salvo que también estén en «excluir».
export function elegir(filas, ciudad, clases, { minimo = 0, hay = 0, excluir = [], incluir = {} } = {}) {
  const fuera = new Set(excluir), todos = [];
  for (const fila of filas) {
    if (!textoSeguro(fila.nombre)) continue;   // v58.17 (A3): ni siquiera lo que se pide «incluir» a mano entra con «<», «>» o caracteres de control en el nombre
    if (fuera.has(fila.q)) continue;
    if (incluir[fila.q]) { todos.push({ fila, tipo: incluir[fila.q], forzado: true }); continue; }
    if (fila.sl < (ciudad.dl || 0)) continue;                         // dl: piso de descarga; por debajo no se usa nada, ni para completar
    const tipo = tipoDe(fila, clases); if (tipo) todos.push({ fila, tipo });
  }
  todos.sort(porFama);
  const unicos = [];
  for (const x of todos) if (!unicos.some(y => mismoLugar(x.fila, y.fila, 60))) unicos.push(x);

  const cuenta = {}, pasan = [], debajo = [];
  const escala = Math.min(1, Math.max(1 / 3, (ciudad.tope || 120) / 120));                // una ciudad chica no puede ser puras iglesias: los topes por tipo se achican en proporción
  const tope = tipo => Math.max(1, Math.round(TIPOS[tipo].tope * escala));
  for (const x of unicos) {
    const T = TIPOS[x.tipo];
    if (x.forzado) { cuenta[x.tipo] = (cuenta[x.tipo] || 0) + 1; pasan.push(x); continue; }
    const fama = x.tipo === 'parque' && ciudad.famaParque ? ciudad.famaParque : T.fama;           // famaParque (etapa 1): los parques un poco por debajo del mínimo entran en las ciudades nuevas que lo piden
    if (x.fila.sl < Math.max(Math.ceil(ciudad.minSl * fama), T.abs || 0)) { debajo.push(x); continue; }
    if ((cuenta[x.tipo] = (cuenta[x.tipo] || 0) + 1) > tope(x.tipo)) continue;
    pasan.push(x);
  }
  for (const x of debajo) {                                           // ciudades chicas: se completa hasta el mínimo con los siguientes
    if (pasan.length >= minimo) break;
    if (TIPOS[x.tipo].relleno === false) continue;                    // estadios, calles… no se usan para completar
    if ((cuenta[x.tipo] = (cuenta[x.tipo] || 0) + 1) > tope(x.tipo)) continue;
    pasan.push(x);
  }
  pasan.sort(porImportancia);
  return pasan.slice(0, Math.max(0, ciudad.tope - hay));
}

// ---------- unir con lo escrito a mano ----------
// Un lugar bajado de Wikidata no se agrega si ya está: mismo artículo de Wikipedia, o su nombre está dentro del otro y quedan a menos de 250 m.
// v58.69 (opcionales): numeros = { id escrito a mano: número de Wikidata } siguiendo las redirecciones de Wikipedia (raw/rel/<ciudad>.json, etapa «relaciones»): sin eso el Reina Sofía entró dos
// veces, porque «Museo_Reina_Sofía» es una redirección. publicados = los números que ya están en la app: no se sacan (los viajes guardados apuntan a ellos), van a «anotar»: se anotan en
// scripts/repetidos/lista.mjs y dejan de ofrecerse.
export function fusionar(imp, mano, { numeros = {}, publicados = new Set() } = {}) {
  const nuevos = [], repetidos = [], anotar = [];
  for (const x of imp) {
    const en = normalizar(x.fila.en), nom = normalizar(x.fila.nombre);
    const con = mano.find(m => (numeros[m.id] && numeros[m.id] === x.fila.q) || (en && m.wiki && normalizar(m.wiki) === en) || (metros(m, x.fila) <= 250 && contiene(normalizar(m.name), nom)));
    if (con && !publicados.has(x.fila.q)) { repetidos.push({ ...x, con: con.id }); continue; }
    if (con) anotar.push({ ...x, con: con.id });
    nuevos.push(x);
  }
  return { nuevos, repetidos, anotar };
}

// ---------- descripción ----------
const BASURA = /desambiguaci|disambiguation|wikimedia|wikipedia/i;
export function descripcion(fila, tipo, ciudadNombre, clases) {
  let d = (fila.desEs || '').trim();
  if (!textoSeguro(d)) d = '';   // v58.17 (A3): una descripción con «<», «>» o caracteres de control se descarta y queda la frase genérica de abajo
  if (d && fila.desEn && normalizar(d) === normalizar(fila.desEn)) d = '';   // el «español» de Wikidata a veces es una copia del inglés («cultural property in Seville, Spain»)
  d = d.replace(/^([a-záéíóúüñ ,'-]+) in (?=[A-ZÁÉÍÓÚÑ])/, '$1 en ');   // «iglesia in Pisa, Italia» (un «in» inglés en el medio): solo si antes hay palabras en minúscula, para no tocar «Santa Maria in Trastevere»
  if (d && !BASURA.test(d) && normalizar(d) !== normalizar(fila.nombre)) {
    d = mayuscula(d);
    if (d.length > 160) { const i = d.lastIndexOf(' ', 157); d = d.slice(0, i > 60 ? i : 157) + '…'; }
    return /[.!?…]$/.test(d) ? d : d + '.';
  }
  const grupo = (GRUPOS.find(([t]) => t === tipo) || [, []])[1];
  const claseEs = (fila.clases || []).map(k => clases[k]).filter(c => c && textoSeguro(c.es) && c.es && (c.tops || []).some(t => grupo.includes(t))).map(c => c.es).sort((a, b) => a.length - b.length)[0];
  return `${mayuscula(claseEs || (textoSeguro(fila.etiqueta) ? fila.etiqueta : '') || TIPOS[tipo].nombre)} en ${ciudadNombre}.`;   // etiqueta: lo que dice OpenStreetMap que es (Cascada, Mirador…) cuando no hay clase de Wikidata
}

// ---------- la forma compacta con que se guarda en la app ----------
// [número de Wikidata, categoría, nombre, artículo de Wikipedia (inglés) o null, lat, lng, abre, cierra, días cerrados, minutos de visita, precio, descripción, marcas]
// marcas: h = horario estimado · p = precio estimado · v = tiempo de visita estimado · m = conviene a la hora de comer
// Sin dato de horario (v58.6, B09): un monumento o un teatro NO es de aire libre por naturaleza, así que no puede quedar «abierto las 24 horas» por falta de dato.
// Se le da una ventana prudente de 09:00 a 19:00 y la marca «s» (sin dato), salvo que su nombre diga que es de aire libre (plaza, estatua, puente, mirador…).
// Los demás tipos de 24 h (plaza, puente, colina, isla, playa, calle, muralla, estatua, casco) sí son de aire libre: quedan como estaban.
// Un monumento también queda abierto si Wikidata dice que es una fuente, una estatua, una puerta de la ciudad, un arco, un memorial… (clases.mjs, AIRE_LIBRE);
// eso se avisa con el tercer parámetro (aireLibre). Un teatro nunca: tiene puertas y función de noche.
export const VENTANA_SIN_DATO = ['09:00', '19:00'];
const TIPOS_SIN_DATO = ['teatro', 'monumento'];
export const aireLibrePorClase = fila => ((fila && fila.clases) || []).some(q => AIRE_LIBRE.includes(q));
// Recibe una fila ya armada (el formato de make.js, genPlaces) y devuelve la misma o una copia corregida: sirve también para parchear archivos que no se regeneran.
export function aplicarSinDato(row, tipo, aireLibre = false) {
  const [, cat, nombre, , , , open, close, , , , , marcas = ''] = row;
  if (!TIPOS_SIN_DATO.includes(tipo) || !marcas.includes('h') || marcas.includes('s')) return row;
  if (open !== SIEMPRE[0] || close !== SIEMPRE[1] || openAir({ cat, name: nombre }) || (aireLibre && tipo === 'monumento')) return row;
  const r = row.slice();
  [r[6], r[7]] = VENTANA_SIN_DATO;
  r[12] = marcas.replace('h', 'hs');
  return r;
}

// Coordenadas corregidas a mano por ciudad (ciudades.mjs, «coord»: { Q…: [lat, lng] }). Wikidata a veces trae dos coordenadas para un mismo lugar y la bajada se queda con la menos
// precisa (a 150 m a 1,4 km de donde está); el verificador en vivo (auditar-etapa.mjs) lo marca y se corrige con la que coincide con Wikidata hoy y con OpenStreetMap.
// (Eso era hasta la etapa 1: desde la 2 la bajada y la verificación eligen la coordenada más precisa con la misma regla, coordenadas.mjs; esto queda para lo que aun así haya que corregir.)
export function aplicarCoord(filas, coord) {
  if (!coord || !Object.keys(coord).length) return filas;
  return filas.map(f => (coord[f.q] ? { ...f, lat: coord[f.q][0], lng: coord[f.q][1] } : f));
}

// El elemento de OpenStreetMap de donde salen el horario y el cobro de un lugar: el que más etiquetas trae (un mismo lugar puede estar como edificio, como museo y como punto).
// Lo usan el generador y la auditoría (scripts/dev/auditar-etapa.mjs): así no pueden discrepar sobre qué es «confirmado».
export const elementoOsm = osm => (osm || []).slice().sort((a, b) => Object.keys(b.t || {}).length - Object.keys(a.t || {}).length)[0];

// Horario corto (etapa 1): la visita estimada del tipo no puede pasar de un tercio del horario conocido. Dos museos abiertos de 14 a 17 con visita de 90 min no entran en un mismo día
// y el armado no mira eso (es del motor): con un tercio entran tres y el recorrido sigue siendo posible. Es un tiempo estimado (marca «v»), nunca baja de 15 min.
const aMinutos = h => { const [a, b] = String(h).split(':').map(Number); return a * 60 + b; };
export const acotarVisita = (visita, open, close) => {
  const ventana = aMinutos(close) - aMinutos(open);
  if (!(ventana > 0)) return visita;
  return Math.min(visita, Math.max(15, Math.floor(ventana / 3 / 5) * 5));
};

export function aFila({ fila, tipo, forzado }, ciudad, clases, osm, avisos = null) {
  const T = TIPOS[tipo], est = estimar(tipo, ciudad.fx || 1);
  const el = elementoOsm(osm);
  let { open, close, closed, price } = est, marcas = 'v';
  let h = el && parseHorario(el.t.opening_hours);
  if (h && horarioAbsurdo(h)) {   // B09: un horario que cierra de madrugada es un error de carga: no se usa (se avisa en el informe)
    if (avisos) avisos.push(`${fila.q} ${fila.nombre}: se descartó el horario de OpenStreetMap (${h.open}–${h.close}, de madrugada); se usa el del tipo «${tipo}»`);
    h = null;
  }
  if (h) ({ open, close, closed } = h); else marcas = 'h' + marcas;
  const c = el && !PEAJE.includes(tipo) && parseCobro(el.t, ciudad.moneda || 'EUR');   // el «charge» de un puente o una calle es el peaje de los autos, no una entrada
  if (c && c.price != null) price = c.price;      // monto de OpenStreetMap en la moneda de la ciudad: se guarda tal cual y queda como exacto (no se pasa a euros: la app lo muestra en su moneda)
  else if (c && c.ticket === false) price = 0;
  else { if (c && c.ticket && !price) price = aRedondo(5 * (ciudad.fx || 1), ciudad.fx || 1); marcas = marcas.replace('v', 'pv'); }
  // B07: un precio que no es un número finito mayor o igual a 0 (por ejemplo NaN por un nivel de precios mal escrito) nunca llega a la app como 0:
  // queda vacío («sin dato») y marcado como estimado, y se avisa en el informe.
  if (!priceValid(price)) {
    if (avisos) avisos.push(`${fila.q} ${fila.nombre}: el precio no es válido (${String(price)}); queda «sin dato»`);
    price = null; if (!marcas.includes('p')) marcas = marcas.replace('v', 'pv');
  }
  if (T.meal) marcas += 'm';
  const wiki = fila.en ? fila.en.replace(/ /g, '_') : null;
  const nombre = tipo === 'casco' && !forzado && !fila.es && !fila.desEs ? `Casco antiguo de ${ciudad.nombre}` : limpiarNombre(fila.nombre, ciudad.alias || [ciudad.nombre]);   // (un barrio agregado a mano como «casco» conserva su nombre)
  const r = aplicarSinDato([fila.q, T.cat, mayuscula(nombre), wiki, fila.lat, fila.lng, open, close, closed, est.visit, price, descripcion(fila, tipo, ciudad.nombre, clases), marcas], tipo, aireLibrePorClase(fila));
  const visita = acotarVisita(r[9], r[6], r[7]);   // con el horario ya definitivo (el de «sin dato» también)
  return visita === r[9] ? r : Object.assign(r.slice(), { 9: visita });
}
