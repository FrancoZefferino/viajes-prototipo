// v58.17 · A4 · La política de seguridad de contenido (CSP) de la app y el cortafuego de marcos (scripts/csp.mjs → bloque de docs/index.html).
// Qué se comprueba acá (lo que se puede sin red ni navegador): que la política tenga las reglas que tiene que tener y ninguna de las peligrosas, que cada
// sitio de afuera que nombra el código esté clasificado (a dónde pide datos, de dónde muestra imágenes, o solo enlace), que el service worker y la política
// hablen de los mismos sitios, que docs/index.html lleve el bloque exacto (y que armarlo dos veces dé lo mismo) y que el cortafuego haga lo que dice.
// La parte que necesita un navegador (que la política deje andar todo y frene lo que tiene que frenar) la prueba tests/browser/t58.py.
import { t, done } from './fakeenv.mjs';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { construirCsp, bloqueSeguridad, aplicarBloque, SITIOS, DERIVADOS, CORTAFUEGO, MARCA_INICIO, MARCA_FIN } from '../../scripts/csp.mjs';

const REPO = new URL('../../', import.meta.url).pathname;
const leer = r => fs.readFileSync(REPO + r, 'utf8');
const csp = construirCsp();
const dir = Object.fromEntries(csp.split(';').map(s => s.trim()).filter(Boolean).map(s => { const [k, ...v] = s.split(/\s+/); return [k, v]; }));
const hostsDe = lista => lista.filter(x => /^https?:\/\//.test(x)).sort();
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---------- 1 · las reglas de la política ----------
t(igual(dir['default-src'], ["'self'"]), 'A4 · default-src: solo lo propio', dir['default-src']);
t(dir['script-src'].includes("'self'") && dir['script-src'].includes("'unsafe-inline'") && !dir['script-src'].includes("'unsafe-eval'"), "A4 · script-src: lo propio y en línea (la app dibuja con onclick=\"…\"), nunca eval", dir['script-src']);
t(dir['script-src'].every(s => s.startsWith("'")), 'A4 · script-src: ningún sitio de afuera puede poner código (ni https:, ni data:, ni blob:)', dir['script-src']);
t(igual(dir['object-src'], ["'self'", 'blob:']), "A4 · object-src: nada de afuera (los PDF adjuntos son blob: de la propia app)", dir['object-src']);
t(igual(dir['base-uri'], ["'self'"]) && igual(dir['form-action'], ["'self'"]), 'A4 · base-uri y form-action: solo lo propio (nadie cambia la base de las direcciones ni manda un formulario afuera)', [dir['base-uri'], dir['form-action']]);
t(igual(dir['worker-src'], ["'self'", 'blob:']) && igual(dir['child-src'], ["'self'", 'blob:']), 'A4 · worker-src y child-src: lo propio y blob: (el mapa arma su worker con un blob; el service worker es propio)', [dir['worker-src'], dir['child-src']]);
t(!('frame-src' in dir), 'A4 · sin frame-src propio: los marcos siguen la regla de child-src (propios y blob:, ninguno de afuera)', dir['frame-src']);
t(igual(dir['manifest-src'], ["'self'"]) && igual(dir['font-src'], ["'self'", 'data:']), 'A4 · manifest-src y font-src: lo propio (la tipografía va con la app)', [dir['manifest-src'], dir['font-src']]);
t(['data:', 'blob:'].every(s => dir['img-src'].includes(s)) && dir['img-src'].includes("'self'"), 'A4 · img-src: lo propio, data: (íconos y QR) y blob: (adjuntos y mapa)', dir['img-src']);
t(igual(dir['style-src'], ["'self'", "'unsafe-inline'"]), 'A4 · style-src: lo propio y en línea (la pantalla de inicio y los estilos que arma MapLibre)', dir['style-src']);
for (const prohibida of ['frame-ancestors', 'report-uri', 'report-to', 'sandbox']) t(!(prohibida in dir), `A4 · no lleva «${prohibida}»: un <meta> no lo admite (el navegador lo ignora y avisa en la consola)`);
t(!/[*]/.test(csp) && !/(^|[\s;])http:/.test(csp) && !/'unsafe-eval'|'wasm-unsafe-eval'|'strict-dynamic'/.test(csp), 'A4 · ni comodines (*), ni http:, ni eval en toda la política', csp);
{
  const origenes = Object.values(dir).flat().filter(x => /^https?:/.test(x));
  t(origenes.length > 0 && origenes.every(x => /^https:\/\/[a-z0-9.-]+$/.test(x) && !x.includes('..')), 'A4 · cada sitio de afuera es https:// + el nombre completo (sin comodines ni rutas)', origenes);
}
t(igual(hostsDe(dir['connect-src']), [...SITIOS.pedidos].sort()) && dir['connect-src'].includes("'self'") && igual(dir['connect-src'].filter(x => !/^https:/.test(x)), ["'self'"]), 'A4 · connect-src: lo propio + exactamente los sitios a los que la app pide datos', dir['connect-src']);
t(igual(hostsDe(dir['img-src']), [...SITIOS.imagenes].sort()), 'A4 · img-src: exactamente los sitios de donde la app muestra imágenes', dir['img-src']);
for (const k of Object.keys(dir)) if (!['connect-src', 'img-src'].includes(k)) t(hostsDe(dir[k]).length === 0, `A4 · ${k}: sin sitios de afuera`, dir[k]);

// ---------- 2 · cada sitio de afuera que nombra el código está clasificado (y no sobra ninguno) ----------
function archivos(d, salida = []) {
  for (const e of fs.readdirSync(REPO + d, { withFileTypes: true })) {
    const r = d + '/' + e.name;
    if (e.isDirectory()) { if (e.name !== 'node_modules') archivos(r, salida); } else if (/\.(js|mjs|css|html)$/.test(e.name)) salida.push(r);
  }
  return salida;
}
const origen = u => { const m = /^(https?:\/\/[A-Za-z0-9.-]+)/.exec(u); return m ? m[1].replace(/\.$/, '') : null; };
const enCodigo = new Map();   // origen → archivos donde aparece
// el bloque de seguridad de docs/index.html nombra todos los sitios de la política: se lo saca, si no cada permiso se «justificaría» a sí mismo
const sinBloque = txt => { const i = txt.indexOf(MARCA_INICIO), j = txt.indexOf(MARCA_FIN); return i >= 0 && j > i ? txt.slice(0, i) + txt.slice(j + MARCA_FIN.length) : txt; };
for (const f of [...archivos('src'), 'docs/index.html', 'index.html']) {
  for (const m of sinBloque(leer(f)).matchAll(/https?:\/\/[A-Za-z0-9.-]+/g)) { const o = origen(m[0]); if (o) enCodigo.set(o, [...(enCodigo.get(o) || []), f]); }
}
const clasificados = new Set([...SITIOS.pedidos, ...SITIOS.imagenes, ...SITIOS.enlaces, ...SITIOS.nombres]);
t(enCodigo.size >= 10, 'A4 · (control) el recorrido del código encuentra los sitios de afuera', [...enCodigo.keys()]);
{
  const sinClasificar = [...enCodigo.keys()].filter(o => !clasificados.has(o));
  t(!sinClasificar.length, 'A4 · todo sitio de afuera que nombra el código está clasificado en scripts/csp.mjs (pide datos / muestra imágenes / solo enlace): si hay uno nuevo, decidir cuál es', sinClasificar.map(o => [o, enCodigo.get(o)[0]]));
  const sobran = [...SITIOS.pedidos, ...SITIOS.imagenes].filter(o => !enCodigo.has(o) && !(o in DERIVADOS));
  t(!sobran.length, 'A4 · no sobra ningún permiso: cada sitio de la política aparece en el código (o está declarado como «derivado» con su motivo)', sobran);
  t(Object.entries(DERIVADOS).every(([o, motivo]) => /^https:\/\/[a-z0-9.-]+$/.test(o) && typeof motivo === 'string' && motivo.length > 20 && (SITIOS.pedidos.includes(o) || SITIOS.imagenes.includes(o))), 'A4 · los «derivados» son sitios de la política y traen su motivo', DERIVADOS);
  t(SITIOS.enlaces.every(o => !SITIOS.pedidos.includes(o) && !SITIOS.imagenes.includes(o)), 'A4 · un sitio «solo enlace» no entra a la política', SITIOS.enlaces.filter(o => SITIOS.pedidos.includes(o) || SITIOS.imagenes.includes(o)));
  t(new Set([...SITIOS.pedidos]).size === SITIOS.pedidos.length && new Set([...SITIOS.imagenes]).size === SITIOS.imagenes.length, 'A4 · sin sitios repetidos en las listas');
}
// los datos de las ciudades (docs/ciudades/*.js) no traen direcciones: nada de lo que viene de los datos se pide ni se dibuja desde afuera
{
  let con = [];
  for (const f of fs.readdirSync(REPO + 'docs/ciudades')) if (/https?:\/\//.test(fs.readFileSync(REPO + 'docs/ciudades/' + f, 'utf8'))) con.push(f);
  t(con.length === 0, 'A4 · los archivos de datos de las ciudades no llevan direcciones de internet', con.slice(0, 5));
}

// ---------- 3 · el service worker y la política hablan de los mismos sitios ----------
{
  const sw = leer('public/sw.js');
  const lista = nombre => { const m = new RegExp(nombre + "\\s*=\\s*\\[([^\\]]*)\\]").exec(sw); return m ? [...m[1].matchAll(/'([^']+)'/g)].map(x => 'https://' + x[1]) : null; };
  const mapa = lista('MAP_HOSTS'), fotos = lista('IMG_HOSTS'), api = lista('API_HOSTS');
  t(mapa && fotos && api && mapa.length && fotos.length && api.length, 'A4 · (control) se leen las tres listas de sitios del service worker', [mapa, fotos, api]);
  t((mapa || []).every(o => SITIOS.pedidos.includes(o)), 'A4 · los sitios del mapa que guarda el service worker están permitidos para pedir datos', mapa);
  t((api || []).every(o => SITIOS.pedidos.includes(o)), 'A4 · los sitios de datos que guarda el service worker están permitidos para pedir datos', api);
  t((fotos || []).every(o => SITIOS.imagenes.includes(o)), 'A4 · los sitios de fotos que guarda el service worker están permitidos para mostrar imágenes', fotos);
  t(!/importScripts/.test(sw), 'A4 · el service worker no trae scripts de afuera (importScripts)');
}

// ---------- 4 · docs/index.html lleva el bloque, exacto y una sola vez ----------
{
  const html = leer('docs/index.html'), bloque = bloqueSeguridad();
  t(html.includes(bloque), 'A4 · docs/index.html lleva el bloque de seguridad exacto (si no, correr: node scripts/build-docs.mjs)');
  t(html.split(MARCA_INICIO).length === 2 && html.split(MARCA_FIN).length === 2, 'A4 · …una sola vez');
  t((html.match(/http-equiv="Content-Security-Policy"/g) || []).length === 1 && (html.match(/name="referrer"/g) || []).length === 1, 'A4 · una sola política y una sola política de «referrer»');
  const iCharset = html.search(/<meta\s+charset=/i), iBloque = html.indexOf(MARCA_INICIO);
  t(iCharset >= 0 && iBloque > iCharset && html.slice(iCharset, iBloque).split('\n').length <= 2, 'A4 · el bloque va justo después de <meta charset>', [iCharset, iBloque]);
  const antes = html.slice(0, iBloque);
  t(iBloque > 0 && !/<(script|link|style|img|iframe|object|embed|base|form)\b/i.test(antes), 'A4 · …antes de cualquier script, estilo, enlace o marco que cargue algo (la política rige para todo lo que sigue)', antes.slice(-160));
  t(aplicarBloque(html) === html, 'A4 · armar el bloque sobre el index.html ya armado no cambia nada (idempotente)');
  const sinBloque = html.replace(bloque + '\n', '');
  t(sinBloque !== html && aplicarBloque(sinBloque) === html, 'A4 · sin el bloque, se inserta en el mismo lugar y queda igual al actual');
  const viejo = html.replace(/content="default-src[^"]*"/, 'content="default-src *"');
  t(viejo !== html && aplicarBloque(viejo) === html, 'A4 · con un bloque desactualizado, se reemplaza y queda igual al actual');
  let sinCharset = null; try { aplicarBloque('<html><head><title>x</title></head></html>'); } catch (e) { sinCharset = e.message; }
  t(typeof sinCharset === 'string' && /charset/i.test(sinCharset), 'A4 · una página sin <meta charset> no se arma en silencio: da error', sinCharset);
  t(!/(?:href|src)="/.test(bloque), 'A4 · el bloque no nombra archivos con href=" ni src=" (el armado de la lista sin conexión los tomaría por archivos de la app)');
  t(!/\$\{|`/.test(bloque.replace(/<script>[\s\S]*<\/script>/, '')), 'A4 · el bloque se arma sin restos de plantilla');
}

// ---------- 5 · el cortafuego de marcos ----------
function simular({ enMarco, topFalla = false, href = 'https://belanco.test/?x=1#a"b' }) {
  const log = { parado: 0 };
  const el = nombre => ({ nombre, hijos: [], style: {}, attrs: {}, appendChild(h) { this.hijos.push(h); return h; }, removeChild(h) { this.hijos = this.hijos.filter(x => x !== h); }, get firstChild() { return this.hijos[0] || null; } });
  const raiz = el('html'); raiz.hijos.push(el('head'), el('body'));
  const win = { stop() { log.parado++; } };
  win.self = win; Object.defineProperty(win, 'top', { get() { if (topFalla) throw new Error('acceso denegado'); return enMarco ? { otra: true } : win; } });
  const contexto = { window: win, document: { documentElement: raiz, createElement: el }, location: { href } };
  let error = null;
  try { vm.runInNewContext(CORTAFUEGO, contexto); } catch (e) { error = String(e && e.message); }
  const cuerpo = raiz.hijos[0];
  return { log, raiz, cuerpo, error };
}
{
  const libre = simular({ enMarco: false });
  t(libre.error === null, 'A4 · cortafuego: la app abierta sola no da error', libre.error);
  t(libre.log.parado === 0 && libre.raiz.hijos.length === 2 && libre.raiz.hijos[0].nombre === 'head', 'A4 · cortafuego: la app abierta sola no se toca (no frena la carga ni cambia la página)', libre.log);
  const m = simular({ enMarco: true });
  t(m.error === null, 'A4 · cortafuego: dentro de otra página no da error', m.error);
  t(m.log.parado === 1, 'A4 · cortafuego: dentro de otra página frena la carga (la app no arranca)', m.log);
  t(m.raiz.hijos.length === 1 && m.cuerpo.nombre === 'body', 'A4 · …y deja solo un aviso (se saca todo lo demás)', m.raiz.hijos.map(h => h.nombre));
  const enlace = m.cuerpo.hijos.find(h => h.nombre === 'a');
  t(enlace && enlace.href === 'https://belanco.test/?x=1#a"b' && enlace.target === '_blank' && /noopener/.test(enlace.rel) && /ventana nueva/i.test(enlace.textContent || ''), 'A4 · …con un enlace para abrir la app en una ventana nueva (con noopener, sin armar HTML con la dirección)', enlace);
  t(m.cuerpo.hijos.some(h => h.nombre === 'p' && /otra página/.test(h.textContent || '')), 'A4 · …que explica por qué');
  const raro = simular({ enMarco: true, topFalla: true });
  t(raro.error === null, 'A4 · cortafuego: si preguntar quién es «top» falla, no da error', raro.error);
  t(raro.log.parado === 1 && raro.raiz.hijos.length === 1, 'A4 · cortafuego: si preguntar quién es «top» falla, se trata como enmarcada (no se deja la app a la vista)', raro.log);
  t(!/location\.(replace|assign)|\.top\.location|top\.location\s*=/.test(CORTAFUEGO), 'A4 · el cortafuego no redirige a la ventana de arriba (solo avisa)');
  t(!/(?:href|src)="/.test(CORTAFUEGO) && !/innerHTML|document\.write/.test(CORTAFUEGO), 'A4 · …y arma el aviso con el DOM (sin innerHTML ni document.write)');
}
done();
