// v58.20 · Control semanal: ¿la API de Wikipedia sigue mandando las fotos desde sitios que la app deja mostrar?
// El 17/12/2026 Wikimedia pasó las miniaturas de upload.wikimedia.org a thumb.wikimedia.org y la política de seguridad de la v58.17 las bloqueó: no se vio ninguna foto y
// ninguna prueba lo detectó, porque todas simulan Wikipedia. Este control hace contra la API REAL lo mismo que hace la app, con su propio código (src/lib/photos.js): la
// ficha de un lugar (foto principal y galería, 960 px), las miniaturas de las listas (250 px) y la portada de una ciudad (960 px). Junta los sitios de esas fotos y falla si
// alguno no está en la política (scripts/csp.mjs, img-src) o no lo guarda el service worker (public/sw.js, IMG_HOSTS). Usa el código de la app y no una copia, así ve
// exactamente lo que se mostraría: por ejemplo, la galería trae íconos de audio servidos desde en.wikipedia.org que la app descarta (solo usa JPEG).
// Lo corre .github/workflows/fotos-dominios.yml una vez por semana, y se puede correr a mano.
//
// Uso: node scripts/dev/fotos-dominios.mjs
// Sale con 0 si todo está permitido; con 1 si la app usaría fotos de un sitio sin permiso (o no consigue ninguna foto): hay que sumarlo en scripts/csp.mjs y en
// public/sw.js, con su prueba, y armar la app; con 2 si Wikipedia no contestó bien después de reintentar (exceso de pedidos o caída): no concluyente, no dice nada de la app.
// Importarlo no sale a la red: fotosDeLaApp recibe la función que contesta los pedidos (tests/unit/fotos-dominio.test.mjs le pasa respuestas grabadas).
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
const UA = 'fotos-dominios/1.0 (weekly CI check of thumbnail hosts; 4 requests per week)';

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
// Un pedido a la API, con reintentos: ante un 429 se espera lo que pide (Retry-After, hasta 2 minutos); ante otra falla, un rato cada vez más largo
async function pedirReal(url, intentos = 4) {
  for (let n = 1; n <= intentos; n++) {
    let r = null;
    try { r = await fetchReal(url, { headers: { 'User-Agent': UA } }); } catch (e) { r = null; }
    if (r && r.ok) { try { const d = await r.json(); if (d && typeof d === 'object' && d.query) return d; } catch (e) { /* no era JSON: se reintenta */ } }
    console.log(`pedido ${n}/${intentos}: ${r ? 'HTTP ' + r.status : 'sin conexión'}`);
    const ra = r ? Number(r.headers.get('retry-after')) : 0;
    if (n < intentos) await espera(Math.min(120, ra > 0 ? ra + 2 : 15 * n) * 1000);
  }
  return null;
}

async function main() {
  const fallidos = [];
  const fotos = await fotosDeLaApp(async url => { const r = await pedirReal(url); if (!r) fallidos.push(url); await espera(1500); return r; });
  if (fallidos.length) {
    console.log(`NO CONCLUYENTE: Wikipedia no contestó bien ${fallidos.length} pedido(s) después de reintentar (exceso de pedidos o caída). No dice nada de la app.`);
    return 2;
  }
  const sitios = sitiosDe(fotos), faltan = noPermitidos(sitios);
  console.log(`Fotos que mostraría la app: ${fotos.length} · sitios: ${sitios.join(' ') || '(ninguno)'}`);
  if (!fotos.length) {
    console.log('FALLA: la app no consiguió ninguna foto de artículos que siempre la tuvieron. Revisar si cambió el formato de la respuesta de la API.');
    return 1;
  }
  if (faltan.length) {
    console.log('FALLA: la app no deja mostrar o no guarda fotos de ' + faltan.join(' ') + '. Sumarlo en SITIOS.imagenes y DERIVADOS de scripts/csp.mjs y en IMG_HOSTS de public/sw.js, con su prueba, y armar la app (node scripts/build-docs.mjs).');
    return 1;
  }
  console.log('OK: la política deja mostrar y el service worker guarda las fotos de todos esos sitios.');
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(await main());
