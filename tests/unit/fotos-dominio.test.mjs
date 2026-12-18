// v58.20 · Las fotos no se veían (Franco, 17/12/2026: lista de ciudades, Mi viaje y Entradas sin fotos, también con Wi-Fi). Desde ese día la API de Wikipedia entrega las
// miniaturas desde thumb.wikimedia.org (con «?utm_…» al final) y la política de seguridad de la v58.17 solo dejaba mostrar imágenes de upload.wikimedia.org: el navegador las
// bloqueaba antes de pedirlas y la app ponía el ícono. Ninguna prueba lo vio porque todas simulaban Wikipedia con el dominio viejo. Acá se usan respuestas REALES de la API,
// grabadas ese día (fixtures/wikipedia-fotos-2026-12-17.json), y se comprueba:
//   1) que todo sitio de donde la API manda fotos esté permitido por la política (img-src) y lo guarde el service worker (IMG_HOSTS);
//   2) que stdThumb corrija el ancho también en thumb.wikimedia.org y con «?utm_…», sin tocar la consulta (thumb.wikimedia.org contesta 400 a un ancho fuera de su lista);
//   3) que la galería de la ficha no repita la foto principal (la misma foto llega con utm_campaign=api como principal y con utm_campaign=imageinfo en la galería);
//   4) que el control semanal contra la API real (scripts/dev/fotos-dominios.mjs) saque los mismos sitios y nombre el que no esté permitido.
import { t, done, store } from './fakeenv.mjs';
import fs from 'node:fs';
import { SITIOS } from '../../scripts/csp.mjs';

const REPO = new URL('../../', import.meta.url).pathname;
const FX = JSON.parse(fs.readFileSync(REPO + 'tests/unit/fixtures/wikipedia-fotos-2026-12-17.json', 'utf8'));
const iguales = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Las direcciones de fotos de una respuesta, como las usa la app (src/lib/photos.js): thumbnail.source (foto principal, portadas y miniaturas) e imageinfo thumburl, o url si no hay (galería)
const fotosDe = r => Object.values((r && r.query && r.query.pages) || {}).flatMap(p => [p.thumbnail && p.thumbnail.source, ...(p.imageinfo || []).map(ii => ii.thumburl || ii.url)]).filter(Boolean);
const todas = [FX.principal_960, FX.miniatura_250, FX.galeria_960].flatMap(fotosDe);
const sitios = [...new Set(todas.map(u => new URL(u).origin))].sort();

// ---------- 1 · los sitios de donde la API manda fotos están permitidos ----------
t(todas.length >= 12 && sitios.includes('https://thumb.wikimedia.org'), '(control) las respuestas grabadas traen fotos, y de thumb.wikimedia.org (el dominio nuevo)', [todas.length, sitios]);
t(todas.filter(u => u.startsWith('https://thumb.wikimedia.org/')).every(u => /\?utm_source=en\.wikipedia\.org&utm_campaign=(api|imageinfo)&utm_content=thumbnail$/.test(u)), '(control) …y cada una con su «?utm_…» al final, como las manda la API hoy', todas.filter(u => !/\?utm_/.test(u)));
t(sitios.every(s => SITIOS.imagenes.includes(s)), 'v58.20 · todo sitio de donde la API de Wikipedia manda fotos está permitido para mostrar imágenes (img-src de scripts/csp.mjs)', sitios.filter(s => !SITIOS.imagenes.includes(s)));
const sw = fs.readFileSync(REPO + 'public/sw.js', 'utf8');
const lista = /IMG_HOSTS\s*=\s*\[([^\]]*)\]/.exec(sw);
const swHosts = lista ? [...lista[1].matchAll(/'([^']+)'/g)].map(x => 'https://' + x[1]) : [];
t(swHosts.length > 0, '(control) se lee la lista de sitios de fotos del service worker (IMG_HOSTS)', swHosts);
t(sitios.every(s => swHosts.includes(s)), 'v58.20 · …y el service worker las trata como fotos (IMG_HOSTS): se guardan y se ven sin conexión', sitios.filter(s => !swHosts.includes(s)));
const html = fs.readFileSync(REPO + 'docs/index.html', 'utf8');
const pol = (/http-equiv="Content-Security-Policy" content="([^"]*)"/.exec(html) || [])[1] || '';
const imgSrc = ((/(?:^|;\s*)img-src ([^;]*)/.exec(pol) || [])[1] || '').trim().split(/\s+/);
t(sitios.every(s => imgSrc.includes(s)), 'v58.20 · la política armada en docs/index.html (la que se publica) también los deja pasar', imgSrc);
t(imgSrc.includes('https://upload.wikimedia.org'), 'v58.20 · upload.wikimedia.org sigue permitido: los teléfonos tienen direcciones de ahí guardadas y la galería trae originales de ahí', imgSrc);

// ---------- 2 · stdThumb: el ancho también en thumb.wikimedia.org y con «?utm_…» ----------
const P = await import('../../src/lib/photos.js');
const S = P.stdThumb;
const Q = '?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail';
const TH = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Tour_Eiffel.jpg/';
const UP = 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Tour_Eiffel.jpg/';
t(S(TH + '785px-Tour_Eiffel.jpg' + Q) === TH + '500px-Tour_Eiffel.jpg' + Q, 'v58.20 · thumb.wikimedia.org con ?utm_…: un ancho fuera de la lista (785) baja al paso de abajo (500) y la consulta queda igual', S(TH + '785px-Tour_Eiffel.jpg' + Q));
t([250, 960, 1280].every(w => S(TH + w + 'px-Tour_Eiffel.jpg' + Q) === TH + w + 'px-Tour_Eiffel.jpg' + Q), 'v58.20 · …un ancho de la lista no se toca: la dirección queda idéntica a la que manda la API', [250, 960, 1280].map(w => S(TH + w + 'px-Tour_Eiffel.jpg' + Q)));
t(S(TH + '240px-Tour_Eiffel.jpg') === TH + '250px-Tour_Eiffel.jpg', 'v58.20 · thumb.wikimedia.org sin consulta: 240 → 250, igual que en upload.wikimedia.org', S(TH + '240px-Tour_Eiffel.jpg'));
t(S(UP + '240px-Tour_Eiffel.jpg' + Q) === UP + '250px-Tour_Eiffel.jpg' + Q, 'v58.20 · upload.wikimedia.org con ?utm_…: también se corrige el ancho, sin tocar la consulta', S(UP + '240px-Tour_Eiffel.jpg' + Q));
t(S(TH + '900px-Tour_Eiffel.jpg#x') === TH + '500px-Tour_Eiffel.jpg#x', 'v58.20 · con un «#…» al final: se corrige el ancho y el resto queda igual', S(TH + '900px-Tour_Eiffel.jpg#x'));
t(S(TH + '240px-Tour_Eiffel.jpg?a=/240px-b') === TH + '250px-Tour_Eiffel.jpg?a=/240px-b', 'v58.20 · una consulta con «/» adentro no confunde: cambia el ancho del camino y la consulta queda igual', S(TH + '240px-Tour_Eiffel.jpg?a=/240px-b'));
const quedan = [
  'https://upload.wikimedia.org/wikipedia/commons/9/97/Construction_tour_eiffel.JPG?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',   // un original (sin /thumb/): así llega en la galería una foto que no se achica
  'https://thumb.wikimedia.org/wikipedia/commons/8/85/Tour_Eiffel_240px-x.jpg?utm_source=x',                                                                              // otro original con «240px-» en el nombre
  'https://thumb.wikimedia.org.otro.example/wikipedia/commons/thumb/8/85/X.jpg/240px-X.jpg',                                                                             // otro sitio que empieza igual
  'https://example.org/wikipedia/commons/thumb/8/85/X.jpg/240px-X.jpg?utm_source=x',                                                                                     // otro sitio con el mismo camino
  'http://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/X.jpg/240px-X.jpg',                                                                                           // sin https
];
t(quedan.every(u => S(u) === u), 'v58.20 · lo que no es una miniatura de Wikimedia por https (originales, otros sitios, http) queda idéntico', quedan.filter(u => S(u) !== u).map(S));
const enorme = TH + '785px-' + 'x'.repeat(2100) + '.jpg' + Q;
t(S(enorme) === enorme, 'v58.20 · una dirección absurdamente larga (más de 2000 caracteres) sigue quedando igual', S(enorme).length);

// ---------- 3 · la galería de la ficha no repite la foto principal ----------
// Con la respuesta real de la Torre Eiffel: la foto principal (utm_campaign=api) también viene en la galería (utm_campaign=imageinfo). Se pone primera en la galería para que la
// prueba no dependa del orden en que la API la mande (claves que no son números: el objeto respeta ese orden).
const principal = Object.values(FX.principal_960.query.pages).find(p => p.title === 'Eiffel Tower');
const PRINC = 'File:Tour Eiffel Wikimedia Commons (cropped).jpg';
const galPages = Object.values(FX.galeria_960.query.pages).sort((a, b) => (b.title === PRINC) - (a.title === PRINC));
const galeria = { query: { pages: Object.fromEntries(galPages.map((p, i) => ['g' + i, p])) } };
t(!!principal && galPages[0].title === PRINC && galPages[0].imageinfo[0].thumburl.includes('utm_campaign=imageinfo') && principal.thumbnail.source.includes('utm_campaign=api'), '(control) la foto principal de la Torre Eiffel viene también en la galería, con otro utm_campaign', [principal && principal.thumbnail.source, galPages[0] && galPages[0].imageinfo[0].thumburl]);
store.clear();
const pedidos = [];
globalThis.fetch = async url => {
  const u = new URL(String(url)); pedidos.push(u);
  const cuerpo = u.searchParams.get('generator') === 'images' ? galeria : u.searchParams.get('prop') === 'pageimages' ? { query: { pages: { 1: principal } } } : { query: {} };
  return { json: async () => cuerpo };
};
const R = await import('../../src/lib/photos.js?dominio=' + Date.now());
const fotos = await R.loadPhotos({ id: 'torre', wiki: 'Eiffel Tower', name: 'Torre Eiffel' });
const archivo = u => decodeURIComponent(new URL(u).pathname.split('/').pop().replace(/^\d+px-/, '')).toLowerCase();
t(fotos[0] === principal.thumbnail.source, 'v58.20 · la primera foto de la ficha es la principal, tal cual la manda la API (thumb.wikimedia.org, 960 px, con su ?utm_…)', fotos[0]);
t(new Set(fotos.map(archivo)).size === fotos.length, 'v58.20 · la galería no repite la foto principal (en la principal llega con utm_campaign=api y en la galería con utm_campaign=imageinfo)', fotos.map(archivo));
t(fotos.length === 3 && fotos.every(u => u.startsWith('https://thumb.wikimedia.org/') && u.includes('/960px-')), 'v58.20 · …quedan la principal y las 2 de la galería que pasan los filtros (las otras 2 son originales de menos de 900 px)', fotos);

// ---------- 4 · el control semanal contra la API real ----------
// Hace lo mismo que la app con el código de la app (src/lib/photos.js). Acá contesta con las respuestas grabadas, más una entrada real de la misma galería que no es imagen
// (un audio: la API le pone de miniatura un ícono servido desde en.wikipedia.org). La app la descarta, y el control no tiene que avisar por ella.
let C = null, errC = null;
try { C = await import('../../scripts/dev/fotos-dominios.mjs'); } catch (e) { errC = e.message; }
t(!!C, 'v58.20 · existe el control semanal contra la API real (scripts/dev/fotos-dominios.mjs), y se puede importar sin que salga a la red', errC);
if (C) {
  const conAudio = { query: { pages: { ...galeria.query.pages, ...FX.galeria_960_no_imagen.query.pages } } };
  const pedidosC = [];
  const contestar = async url => {
    const u = new URL(url); pedidosC.push(u);
    if (u.searchParams.get('generator') === 'images') return conAudio;
    if (u.searchParams.get('prop') === 'pageimages') {
      const fuente = u.searchParams.get('pithumbsize') === '960' ? FX.principal_960 : FX.miniatura_250, pedidosT = (u.searchParams.get('titles') || '').split('|');
      return { query: { pages: Object.fromEntries(Object.entries(fuente.query.pages).filter(([, pg]) => pedidosT.includes(pg.title))) } };
    }
    return { query: {} };
  };
  // Lo guardado de antes no cuenta: el control mira lo que manda la API hoy, como un teléfono que entra por primera vez, y no toca lo guardado
  const viejas = { 'viajes-thumbs-v1': JSON.stringify({ coliseo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Colosseo_2020.jpg/250px-Colosseo_2020.jpg' }),
    'viajes-cityphoto-v1': JSON.stringify({ roma: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Colosseo_2020.jpg/960px-Colosseo_2020.jpg' }) };
  store.restore(viejas);
  const antes = globalThis.fetch, lsAntes = globalThis.localStorage;
  const fotosC = await C.fotosDeLaApp(contestar);
  t(globalThis.fetch === antes, 'v58.20 · el control devuelve el fetch como estaba (usa el de mentira solo mientras corre el código de la app)');
  t(globalThis.localStorage === lsAntes && JSON.stringify(store.dump()) === JSON.stringify(viejas), 'v58.20 · …y no lee ni cambia lo guardado: corre como un teléfono nuevo, con lo que manda la API hoy', store.dump());
  t(fotosC.length === 7 && fotosC.every(u => u.startsWith('https://thumb.wikimedia.org/')), 'v58.20 · el control junta las fotos que mostraría la app: la ficha (principal y 2 de la galería), 3 miniaturas y una portada', fotosC.map(u => u.slice(0, 90)));
  t(iguales(C.sitiosDe(fotosC), ['https://thumb.wikimedia.org']), 'v58.20 · …de un solo sitio: el ícono de audio de en.wikipedia.org que trae la galería no cuenta, porque la app no lo muestra', C.sitiosDe(fotosC));
  t(iguales(C.noPermitidos(C.sitiosDe(fotosC)), []), 'v58.20 · con la política y el service worker de esta versión, el control no encuentra ningún sitio sin permiso', C.noPermitidos(C.sitiosDe(fotosC)));
  t(iguales(C.noPermitidos(['https://thumb.wikimedia.org'], { politica: ['https://upload.wikimedia.org'], sw: ['https://upload.wikimedia.org'] }), ['https://thumb.wikimedia.org']), 'v58.20 · con la política y el service worker de la v58.19 (solo upload.wikimedia.org), el control habría avisado', C.noPermitidos(['https://thumb.wikimedia.org'], { politica: ['https://upload.wikimedia.org'], sw: ['https://upload.wikimedia.org'] }));
  t(iguales(C.noPermitidos(['https://thumb.wikimedia.org', 'https://fotos.nuevas.example']), ['https://fotos.nuevas.example']), 'v58.20 · si la API empieza a mandar fotos desde un sitio nuevo, el control lo nombra', C.noPermitidos(['https://thumb.wikimedia.org', 'https://fotos.nuevas.example']));
  t(iguales(C.noPermitidos(['https://upload.wikimedia.org'], { politica: ['https://upload.wikimedia.org'], sw: [] }), ['https://upload.wikimedia.org']), 'v58.20 · …y también uno que la política deja pasar pero el service worker no guarda');
  t(iguales(C.sitiosDelServiceWorker(), swHosts), 'v58.20 · el control lee del service worker la misma lista de sitios de fotos', C.sitiosDelServiceWorker());
  const anchos = pedidosC.map(u => +(u.searchParams.get('pithumbsize') || u.searchParams.get('iiurlwidth')));
  t(pedidosC.length === 4 && pedidosC.every(u => u.origin === 'https://en.wikipedia.org' && u.pathname === '/w/api.php'), 'v58.20 · el control hace 4 pedidos, a la misma API que la app', pedidosC.map(String));
  t(iguales([...new Set(anchos)].sort((a, b) => a - b), [250, 960]) && pedidosC.some(u => u.searchParams.get('generator') === 'images'), 'v58.20 · …los mismos que la app: foto principal de 960 y de 250 px, y la galería de 960 px', anchos);
  const sinRed = await C.fotosDeLaApp(async () => null);
  t(Array.isArray(sinRed) && sinRed.length === 0 && globalThis.fetch === antes, 'v58.20 · sin respuestas (Wikipedia caída) el control no consigue fotos y no se rompe', sinRed);
}

done();
