// El corazón del importador: de los datos crudos de una ciudad a los lugares que se cargan en Belanco.
// No usa internet (por eso se puede probar): trabaja sobre lo que bajó descargar.mjs.
import { GRUPOS, NO_VISITABLE, DENEGAR_CLASE, PALABRAS_MUSEO, PUERTAS, PISTAS } from './clases.mjs';
import { parseHorario, parseCobro } from './horario.mjs';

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
  calle:      { cat: 'monumento',   peso: 0.7, visit: 30,  price: 0,  open: SIEMPRE[0], close: SIEMPRE[1], closed: [], fama: 2, tope: 4, nombre: 'Calle', relleno: false },
  muralla:    { cat: 'monumento',   peso: 0.8, visit: 30,  price: 0,  open: SIEMPRE[0], close: SIEMPRE[1], closed: [], fama: 1, tope: 6, nombre: 'Muralla o fortificación' },
  casco:      { cat: 'monumento',   peso: 1.5, visit: 90,  price: 0,  open: SIEMPRE[0], close: SIEMPRE[1], closed: [], fama: 1.5, tope: 1, nombre: 'Casco antiguo' },
};

// ---------- nombres ----------
export const normalizar = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// «Iglesia de San Moisès (Venecia)» → sin la aclaración cuando es la propia ciudad (en la app ya se sabe de qué ciudad es).
export function limpiarNombre(nombre, alias = []) {
  const m = /^(.*\S)\s*\(([^)]+)\)\s*$/.exec(nombre || '');
  if (m && alias.some(a => normalizar(a) === normalizar(m[2]))) return m[1];
  return nombre;
}
export const mayuscula = s => (s ? s[0].toLocaleUpperCase('es') + s.slice(1) : s);
const metros = (a, b) => {   // distancia en metros entre dos puntos { lat, lng }
  const R = 6371000, rad = x => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
const contiene = (a, b) => {   // ¿un nombre está entero dentro del otro? («gran via» dentro de «gran via y edificio metropolis»)
  const [corto, largo] = a.length <= b.length ? [a, b] : [b, a];
  return corto.length >= 5 && (` ${largo} `).includes(` ${corto} `);
};

// ---------- qué es ----------
// Lo que no es un lugar para visitar aunque Wikidata lo marque como atracción o palacio: hoteles, rascacielos, instituciones.
const NO_SE_VISITA = /^(hotel|gran hotel|skyscraper|rascacielos|office building|edificio de oficinas|group of |grupo de |institution|instituci)/i;
const YA_NO_EXISTE = /^(former|formerly|ancien|antiguo|antigua|desaparecid|demolished|destroyed|lost|proposed|planned|projected|unbuilt|cancelled|canceled|proyectad|planificad|destruid|demolid)/i;
const TOPS_DE = (fila, clases) => { const s = new Set(); for (const k of fila.clases || []) for (const t of (clases[k] && clases[k].tops) || []) s.add(t); return s; };
export function tipoDe(fila, clases) {
  if (!fila.nombre || /^Q\d+$/.test(fila.nombre)) return null;       // Wikidata no tiene su nombre
  if (NO_SE_VISITA.test(fila.desEn || '') || NO_SE_VISITA.test(fila.desEs || '')) return null;
  if (YA_NO_EXISTE.test(fila.desEn || '') || YA_NO_EXISTE.test(fila.desEs || '') || /\b(desaparecid|demolid|destruid)[oa]s?\b/i.test(fila.desEs || '')) return null;   // «antiguo museo», «edificio desaparecido», «puente proyectado»…
  const tops = TOPS_DE(fila, clases);
  const casco = tops.has('Q676050');                                  // un casco antiguo también es «asentamiento» o «barrio», y aun así se ofrece
  if (NO_VISITABLE.some(t => tops.has(t) && !(casco && (t === 'Q486972' || t === 'Q123705')))) return null;
  if ((fila.clases || []).some(k => DENEGAR_CLASE.includes(k))) return null;
  let tipos = GRUPOS.filter(([, qs]) => qs.some(q => tops.has(q))).map(([tipo]) => tipo);
  if (PUERTAS.some(q => tops.has(q)) && !PISTAS.castillo.test(fila.nombre)) tipos = tipos.filter(t => t !== 'castillo' && t !== 'muralla');
  if (!tipos.length) return null;
  if (tipos.length === 1) return tipos[0];
  const pista = t => (t === 'museo' ? PALABRAS_MUSEO : PISTAS[t]);   // varios tipos: el nombre desempata
  const porNombre = tipos.find(t => pista(t) && pista(t).test(fila.nombre));
  if (porNombre) return porNombre;
  if (tipos.includes('museo')) {
    const otros = tipos.filter(t => t !== 'museo' && t !== 'calle');
    if (otros.every(t => t === 'monumento') && !PISTAS.monumento.test(fila.nombre)) return 'museo';   // un museo que además es «monumento» (edificio neoclásico, etc.) es un museo, salvo un memorial
    return otros[0];
  }
  return tipos[0];
}

// Los lugares visitables más famosos de una ciudad (para pedirle a OpenStreetMap horarios solo de ésos).
export const candidatos = (filas, clases, n = 300) => filas.filter(f => tipoDe(f, clases)).sort((a, b) => b.sl - a.sl).slice(0, n);

// ---------- estimaciones ----------
export function estimar(tipo, fx = 1) {
  const T = TIPOS[tipo];
  const price = fx >= 10 ? Math.round((T.price * fx) / 10) * 10 : Math.round(T.price * fx);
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
export function elegir(filas, ciudad, clases, { minimo = 0, hay = 0, excluir = [] } = {}) {
  const fuera = new Set(excluir), todos = [];
  for (const fila of filas) { if (fuera.has(fila.q)) continue; const tipo = tipoDe(fila, clases); if (tipo) todos.push({ fila, tipo }); }
  todos.sort(porFama);
  const unicos = [];
  for (const x of todos) if (!unicos.some(y => mismoLugar(x.fila, y.fila, 60))) unicos.push(x);

  const cuenta = {}, pasan = [], debajo = [];
  const escala = Math.min(1, Math.max(1 / 3, (ciudad.tope || 120) / 120));                // una ciudad chica no puede ser puras iglesias: los topes por tipo se achican en proporción
  const tope = tipo => Math.max(1, Math.round(TIPOS[tipo].tope * escala));
  for (const x of unicos) {
    const T = TIPOS[x.tipo];
    if (x.fila.sl < Math.max(Math.ceil(ciudad.minSl * T.fama), T.abs || 0)) { debajo.push(x); continue; }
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
export function fusionar(imp, mano) {
  const nuevos = [], repetidos = [];
  for (const x of imp) {
    const en = normalizar(x.fila.en), nom = normalizar(x.fila.nombre);
    const con = mano.find(m => (en && m.wiki && normalizar(m.wiki) === en) || (metros(m, x.fila) <= 250 && contiene(normalizar(m.name), nom)));
    if (con) repetidos.push({ ...x, con: con.id }); else nuevos.push(x);
  }
  return { nuevos, repetidos };
}

// ---------- descripción ----------
const BASURA = /desambiguaci|disambiguation|wikimedia|wikipedia/i;
export function descripcion(fila, tipo, ciudadNombre, clases) {
  let d = (fila.desEs || '').trim();
  if (d && !BASURA.test(d) && normalizar(d) !== normalizar(fila.nombre)) {
    d = mayuscula(d);
    if (d.length > 160) { const i = d.lastIndexOf(' ', 157); d = d.slice(0, i > 60 ? i : 157) + '…'; }
    return /[.!?…]$/.test(d) ? d : d + '.';
  }
  const grupo = (GRUPOS.find(([t]) => t === tipo) || [, []])[1];
  const claseEs = (fila.clases || []).map(k => clases[k]).filter(c => c && c.es && (c.tops || []).some(t => grupo.includes(t))).map(c => c.es).sort((a, b) => a.length - b.length)[0];
  return `${mayuscula(claseEs || TIPOS[tipo].nombre)} en ${ciudadNombre}.`;
}

// ---------- la forma compacta con que se guarda en la app ----------
// [número de Wikidata, categoría, nombre, artículo de Wikipedia (inglés) o null, lat, lng, abre, cierra, días cerrados, minutos de visita, precio, descripción, marcas]
// marcas: h = horario estimado · p = precio estimado · v = tiempo de visita estimado · m = conviene a la hora de comer
export function aFila({ fila, tipo }, ciudad, clases, osm) {
  const T = TIPOS[tipo], est = estimar(tipo, ciudad.fx || 1);
  const el = (osm || []).slice().sort((a, b) => Object.keys(b.t || {}).length - Object.keys(a.t || {}).length)[0];
  let { open, close, closed, price } = est, marcas = 'v';
  const h = el && parseHorario(el.t.opening_hours);
  if (h) ({ open, close, closed } = h); else marcas = 'h' + marcas;
  const c = el && parseCobro(el.t, ciudad.moneda || 'EUR');
  if (c && c.price != null) {
    if (ciudad.aEur && c.price > 0) { price = Math.max(1, Math.round(c.price * ciudad.aEur)); marcas = marcas.replace('v', 'pv'); }   // monto en otra moneda: pasado a euros a ojo, así que queda como estimado
    else price = c.price;
  }
  else if (c && c.ticket === false) price = 0;
  else { if (c && c.ticket && !price) price = Math.round(5 * (ciudad.fx || 1)); marcas = marcas.replace('v', 'pv'); }
  if (T.meal) marcas += 'm';
  const wiki = fila.en ? fila.en.replace(/ /g, '_') : null;
  const nombre = tipo === 'casco' && !fila.es && !fila.desEs ? `Casco antiguo de ${ciudad.nombre}` : limpiarNombre(fila.nombre, ciudad.alias || [ciudad.nombre]);
  return [fila.q, T.cat, mayuscula(nombre), wiki, fila.lat, fila.lng, open, close, closed, est.visit, price, descripcion(fila, tipo, ciudad.nombre, clases), marcas];
}
