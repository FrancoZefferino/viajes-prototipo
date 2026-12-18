// v58.20 · Control semanal: ¿la API de Wikipedia sigue mandando las fotos desde sitios que la app deja mostrar?
// El 17/12/2026 Wikimedia pasó las miniaturas de upload.wikimedia.org a thumb.wikimedia.org y la política de seguridad de la v58.17 las bloqueó: no se vio ninguna foto y
// ninguna prueba lo detectó, porque todas simulan Wikipedia. Este control hace contra la API REAL lo mismo que hace la app, con su propio código (src/lib/photos.js): la
// ficha de un lugar (foto principal y galería, 960 px), las miniaturas de las listas (250 px) y la portada de una ciudad (960 px). Junta los sitios de esas fotos y falla si
// alguno no está en la política (scripts/csp.mjs, img-src) o no lo guarda el service worker (public/sw.js, IMG_HOSTS). Usa el código de la app y no una copia, así ve
// exactamente lo que se mostraría: por ejemplo, la galería trae íconos de audio servidos desde en.wikipedia.org que la app descarta (solo usa JPEG).
// Después pide una foto de cada sitio como la pide el service worker (con CORS): tiene que llegar, ser una imagen y traer el permiso CORS (sin él la foto se ve,
// pero no se guarda para verla sin conexión).
// Lo corre .github/workflows/fotos-dominios.yml una vez por semana, y se puede correr a mano.
//
// Uso: node scripts/dev/fotos-dominios.mjs
// Sale con 0 si todo está bien; con 1 si la app usaría fotos de un sitio sin permiso, no consigue ninguna foto, la foto no llega o llega sin permiso CORS: hay que
// corregir la app (scripts/csp.mjs, public/sw.js o src/lib/photos.js), con su prueba, y armarla; con 2 si Wikipedia no contestó bien (exceso de pedidos, bloqueo o
// caída) o se acabó el plazo: no concluyente, no dice nada de la app. Termina siempre antes de PLAZO_MS más un pedido: el flujo de GitHub corta a los 10 minutos, y un
// corte por tiempo queda en rojo en lugar del aviso.
// Importarlo no sale a la red: main, pedirReal, fotoReal y fotosDeLaApp reciben de afuera lo que sale a la red (tests/unit/fotos-dominio.test.mjs les pasa respuestas
// grabadas y pedidos de mentira).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITIOS } from '../csp.mjs';

const RAIZ = new URL('../../', import.meta.url);
// Artículos con foto desde hace años: si dejan de traer fotos, algo cambió en la API
const LUGARES = [
  { id: 'coliseo', wiki: 'Colosseum', name: 'Colosseum' },
  { id: 'torre', wiki: 'Eiffel_Tower', name: 'Eiffel Tower' },
  { id: 'duomo', wiki: 'Milan_Cathedral', name: 'Milan Cathedral' },
];
// Wikimedia pide que un programa se identifique con un User-Agent propio. Este no lleva el nombre del proyecto ni un contacto: sumarlos queda para cuando Franco lo apruebe.
const UA = 'fotos-dominios/1.0 (weekly CI check of image hosts; a few requests per week)';
export const PLAZO_MS = 6 * 60 * 1000;   // tope de todo el control (el flujo corta a los 10 minutos: lo comprueba tests/unit/workflows.test.mjs)
const PEDIDO_MS = 20000;                 // tope de cada pedido: una conexión colgada no se come el plazo
export const ORIGEN = 'https://example.org';   // un origen cualquiera para la foto de prueba: Wikimedia le contesta «*» a todos (y así no van datos del proyecto)

// Un almacenamiento vacío y solo en memoria, como el de un teléfono que entra por primera vez
const vacio = () => {
  const m = new Map();
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); }, clear: () => m.clear(),
    key: i => [...m.keys()][i] ?? null, get length() { return m.size; } };
};
// Las fotos que mostraría la app, con su propio código y con «pedir» (dirección → respuesta de la API ya leída, o null si no hubo) en lugar de la red.
// Corre como en un teléfono nuevo: sin nada guardado (cada foto sale de lo que manda la API hoy) y sin guardar nada donde guarda la app.
export async function fotosDeLaApp(pedir) {
  const antes = globalThis.fetch, ls = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  globalThis.fetch = async url => ({ json: async () => { const r = await pedir(String(url)); if (!r) throw new Error('sin respuesta'); return r; } });
  Object.defineProperty(globalThis, 'localStorage', { value: vacio(), configurable: true, writable: true, enumerable: true });
  try {
    const P = await import('../../src/lib/photos.js?control=' + Date.now() + '-' + Math.random());   // una copia nueva del módulo: nada de otra corrida
    const ficha = await P.loadPhotos(LUGARES[1]);                // foto principal y galería (960 px)
    await P.loadThumbs(LUGARES);                                 // miniaturas de las listas (250 px)
    const miniaturas = LUGARES.map(l => P.thumbOf(l.id));
    const portada = await P.loadCityPhoto('roma');              // portada de una ciudad (960 px)
    return [...ficha, ...miniaturas, portada].filter(u => typeof u === 'string' && u !== '');
  } finally {
    globalThis.fetch = antes;
    if (ls) Object.defineProperty(globalThis, 'localStorage', ls); else delete globalThis.localStorage;
  }
}
export const sitiosDe = urls => [...new Set(urls.map(u => new URL(u).origin))].sort();

// Los sitios de fotos que guarda el service worker (IMG_HOSTS de public/sw.js), con https:// adelante
export function sitiosDelServiceWorker(texto = fs.readFileSync(new URL('public/sw.js', RAIZ), 'utf8')) {
  const m = /IMG_HOSTS\s*=\s*\[([^\]]*)\]/.exec(texto);
  return m ? [...m[1].matchAll(/'([^']+)'/g)].map(x => 'https://' + x[1]) : [];
}
// Los sitios que falta permitir: los que la política no deja mostrar o el service worker no guarda
export const noPermitidos = (sitios, { politica = SITIOS.imagenes, sw = sitiosDelServiceWorker() } = {}) => sitios.filter(s => !politica.includes(s) || !sw.includes(s));

const espera = ms => new Promise(ok => setTimeout(ok, ms));
const fetchReal = globalThis.fetch;   // el de verdad, guardado al cargar (adentro de fotosDeLaApp el fetch global es el de mentira)
// Un error de la API que se reintenta: exceso de pedidos, servidores atrasados o en solo lectura. Cualquier otra respuesta (una galería vacía, sin «query», o un error
// que no es pasajero) es una respuesta: la app la recibiría igual, y si no da fotos el control lo dice.
const PASAJERO = /^(ratelimited|maxlag|readonly)$|^internal_api_error/;

// Un pedido a la API, con reintentos: ante un 429 se espera lo que pide (Retry-After, más 2 s, hasta 2 minutos); ante otra falla, 15, 30 y 45 s. Nunca espera más allá
// del plazo («hasta»): si no le alcanza, devuelve null enseguida.
export async function pedirReal(url, { intentos = 4, hasta = Infinity, fetch = fetchReal, esperar = espera, log = console.log } = {}) {
  for (let n = 1; n <= intentos && Date.now() < hasta; n++) {
    let r = null;
    try { r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(PEDIDO_MS) }); } catch (e) { r = null; }
    if (r && r.ok) {
      try {
        const d = await r.json();
        if (d && typeof d === 'object' && !(d.error && PASAJERO.test(String(d.error.code || '')))) return d;
        log(`pedido ${n}/${intentos}: error pasajero de la API (${d.error.code})`);
      } catch (e) { log(`pedido ${n}/${intentos}: la respuesta no es JSON`); }
    } else log(`pedido ${n}/${intentos}: ${r ? 'HTTP ' + r.status : 'sin conexión o sin respuesta a tiempo'}`);
    const ra = r && r.headers ? Number(r.headers.get('retry-after')) : 0;
    const ms = Math.min(120, ra > 0 ? ra + 2 : 15 * n) * 1000;
    if (n < intentos) { if (Date.now() + ms >= hasta) break; await esperar(ms); }
  }
  return null;
}

// Una foto, pedida como la pide el service worker (con CORS, para poder guardarla): código, tipo y permiso CORS. null si no hubo respuesta a tiempo.
export async function fotoReal(url, { fetch = fetchReal } = {}) {
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA, Origin: ORIGEN }, signal: AbortSignal.timeout(PEDIDO_MS) });
    try { if (r.body && r.body.cancel) await r.body.cancel(); } catch (e) { /* no hace falta el contenido */ }
    return { status: r.status, tipo: r.headers.get('content-type') || '', cors: r.headers.get('access-control-allow-origin') || '' };
  } catch (e) { return null; }
}

export async function main({ pedir = pedirReal, pedirFoto = fotoReal, hasta = Date.now() + PLAZO_MS, esperaEntre = 1500, log = console.log } = {}) {
  const fallidos = [];
  const fotos = await fotosDeLaApp(async url => {
    // Después de un pedido fallido (o sin tiempo) no se pide nada más: el resultado ya no es concluyente, y cada pedido fallido gasta minutos en reintentos
    if (fallidos.length || Date.now() >= hasta) { fallidos.push(url); return null; }
    const r = await pedir(url, { hasta, log });
    if (!r) fallidos.push(url); else if (esperaEntre) await espera(esperaEntre);
    return r;
  });
  if (fallidos.length) {
    log('NO CONCLUYENTE: Wikipedia no contestó bien después de reintentar (exceso de pedidos, bloqueo o caída), o se acabó el plazo. No dice nada de la app.');
    return 2;
  }
  const sitios = sitiosDe(fotos), faltan = noPermitidos(sitios);
  log(`Fotos que mostraría la app: ${fotos.length} · sitios: ${sitios.join(' ') || '(ninguno)'}`);
  if (!fotos.length) {
    log('FALLA: la app no consiguió ninguna foto de artículos que siempre la tuvieron. Revisar si cambió el formato de la respuesta de la API.');
    return 1;
  }
  if (faltan.length) {
    log('FALLA: la app no deja mostrar o no guarda fotos de ' + faltan.join(' ') + '. Sumarlo en SITIOS.imagenes y DERIVADOS de scripts/csp.mjs y en IMG_HOSTS de public/sw.js, con su prueba, y armar la app (node scripts/build-docs.mjs).');
    return 1;
  }
  // Una foto de cada sitio, como la pide el service worker
  for (const s of sitios) {
    const u = fotos.find(f => f.startsWith(s + '/'));
    const f = Date.now() < hasta ? await pedirFoto(u, { hasta }) : null;
    if (!f || f.status === 403 || f.status === 429 || f.status >= 500) {
      log(`NO CONCLUYENTE: la foto de prueba de ${s} no llegó (${f ? 'HTTP ' + f.status : 'sin respuesta a tiempo'}). No dice nada de la app.`);
      return 2;
    }
    if (f.status !== 200 || !/^image\//.test(f.tipo)) {
      log(`FALLA: una foto que pediría la app no llega: ${u} → HTTP ${f.status} ${f.tipo || '(sin tipo)'}. Revisar el ancho o la dirección en src/lib/photos.js.`);
      return 1;
    }
    if (f.cors !== '*' && f.cors !== ORIGEN) {
      log(`FALLA: las fotos de ${s} se ven, pero llegan sin permiso CORS (Access-Control-Allow-Origin): el service worker no las puede guardar para verlas sin conexión.`);
      return 1;
    }
  }
  log('OK: la política deja mostrar, el service worker guarda y las fotos llegan con su permiso CORS, de todos esos sitios.');
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(await main());
