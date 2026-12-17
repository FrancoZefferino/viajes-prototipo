// v58.18 · Según la documentación pública de Wikimedia (no comprobada contra su servidor), las miniaturas salen solo en unos anchos fijos (20, 40, 60, 120, 250, 330, 500, 960, 1280,
// 1920 y 3840 px) y, desde 2026, un pedido directo con cualquier otro ancho puede rechazarse con un error 429 («Use thumbnail steps»). La app pedía 900 px (fotos de la ficha), 1000 px (portadas de ciudades),
// 240 px (miniaturas de los lugares) y 200 px (miniaturas de las ciudades): ninguno está en la lista. Ahora todo pedido a la API usa un ancho de la lista (960 las fotos
// grandes y las portadas, 250 las miniaturas) y las direcciones que quedaron guardadas en el teléfono con un ancho viejo (o que Wikipedia devuelve con un ancho raro, como pasa con las
// fotos verticales) se corrigen al leerlas: al mayor ancho de la lista que no pase del que traen, para no pedir nunca una miniatura más ancha que la foto original (revisión independiente, ronda 1).
import { t, done, store } from './fakeenv.mjs';
const P = await import('../../src/lib/photos.js');

const LISTA = [20, 40, 60, 120, 250, 330, 500, 960, 1280, 1920, 3840];
const base = 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Tour_Eiffel.jpg/';

// 1) stdWidth: el mayor ancho de la lista que no pasa de w. Una miniatura de w px sale de una foto original de al menos w px: un ancho menor existe siempre, uno mayor podría ser más
// ancho que la original y Wikimedia no agranda (contesta con un error). Excepción: 240 y 200 px, los anchos con que la app pidió miniaturas hasta la v58.17 (quedaron guardados en el
// teléfono): pasan a 250, que existe salvo en una original más angosta que 250 px (casi inexistente, y la miniatura tiene su ícono de reemplazo).
t(typeof P.stdWidth === 'function' && typeof P.stdThumb === 'function', 'photos.js ofrece stdWidth y stdThumb', [typeof P.stdWidth, typeof P.stdThumb]);
if (typeof P.stdWidth === 'function') {
  const pares = [[1, 20], [20, 20], [29, 20], [30, 20], [39, 20], [40, 40], [119, 60], [120, 120], [200, 250], [240, 250], [249, 120], [250, 250], [251, 250], [300, 250], [329, 250], [330, 330], [499, 330],
    [500, 500], [785, 500], [900, 500], [959, 500], [960, 960], [1000, 960], [1100, 960], [1279, 960], [1280, 1280], [1281, 1280], [1919, 1280], [3840, 3840], [5000, 3840]];
  t(pares.every(([w, e]) => P.stdWidth(w) === e), 'cada ancho pasa al mayor de la lista que no lo supera (240 y 200, los viejos de la app, pasan a 250) y nunca pasa de 3840', pares.filter(([w, e]) => P.stdWidth(w) !== e).map(([w, e]) => [w, e, P.stdWidth(w)]));
  t(LISTA.every(w => P.stdWidth(w) === w), 'los anchos de la lista quedan como están');
  // para cualquier ancho (salvo los dos viejos de la app) el resultado es de la lista y no es más ancho que el de entrada: nunca se pide una miniatura más grande que la original
  const malos = []; for (let w = 20; w <= 6000; w++) { if (w === 240 || w === 200) continue; const r = P.stdWidth(w); if (!LISTA.includes(r) || r > w || LISTA.some(x => x <= w && x > r)) malos.push([w, r]); }
  t(malos.length === 0, 'de 20 a 6000 px: siempre un ancho de la lista, nunca más ancho que el de entrada y siempre el mayor posible', malos.slice(0, 5));
}

// 2) stdThumb: solo toca el ancho de una miniatura de Wikimedia; todo lo demás queda igual
if (typeof P.stdThumb === 'function') {
  const S = P.stdThumb;
  t(S(base + '900px-Tour_Eiffel.jpg') === base + '500px-Tour_Eiffel.jpg', '900 px → 500 px (960 podría ser más ancho que la original)', S(base + '900px-Tour_Eiffel.jpg'));
  t(S(base + '785px-Tour_Eiffel.jpg') === base + '500px-Tour_Eiffel.jpg' && S(base + '959px-Tour_Eiffel.jpg') === base + '500px-Tour_Eiffel.jpg', 'una foto vertical (Wikipedia devuelve un ancho raro como 785 px) baja al paso de abajo, nunca sube', [S(base + '785px-Tour_Eiffel.jpg'), S(base + '959px-Tour_Eiffel.jpg')]);
  t(S(base + '240px-Tour_Eiffel.jpg') === base + '250px-Tour_Eiffel.jpg', '240 px → 250 px', S(base + '240px-Tour_Eiffel.jpg'));
  t(S(base + '200px-Tour_Eiffel.jpg') === base + '250px-Tour_Eiffel.jpg', '200 px → 250 px', S(base + '200px-Tour_Eiffel.jpg'));
  t(S(base + '1000px-Tour_Eiffel.jpg') === base + '960px-Tour_Eiffel.jpg', '1000 px → 960 px (la foto original es más ancha que 1000, así que 960 seguro existe)', S(base + '1000px-Tour_Eiffel.jpg'));
  t(S(base + '5000px-Tour_Eiffel.jpg') === base + '3840px-Tour_Eiffel.jpg', 'más de 3840 px → 3840 px (nunca se pide más grande que el último paso)', S(base + '5000px-Tour_Eiffel.jpg'));
  t(LISTA.every(w => S(base + w + 'px-Tour_Eiffel.jpg') === base + w + 'px-Tour_Eiffel.jpg'), 'una miniatura que ya tiene un ancho de la lista no se toca');
  const en = 'https://upload.wikimedia.org/wikipedia/en/thumb/8/8a/Foo.jpg/';
  t(S(en + '240px-Foo.jpg') === en + '250px-Foo.jpg', 'sirve igual para los archivos de la propia Wikipedia (…/wikipedia/en/thumb/…)', S(en + '240px-Foo.jpg'));
  const svg = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Logo.svg/';
  t(S(svg + '240px-Logo.svg.png') === svg + '250px-Logo.svg.png', 'un SVG que Wikimedia entrega como PNG: cambia solo el ancho', S(svg + '240px-Logo.svg.png'));
  const pdf = 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Doc.pdf/';
  t(S(pdf + 'page1-240px-Doc.pdf.jpg') === pdf + 'page1-250px-Doc.pdf.jpg', 'una página de un PDF (page1-240px-…): cambia solo el ancho', S(pdf + 'page1-240px-Doc.pdf.jpg'));
  t(S(pdf + 'lossy-page1-240px-Doc.pdf.jpg') === pdf + 'lossy-page1-250px-Doc.pdf.jpg' && S(base + 'qlow-240px-Tour_Eiffel.jpg') === base + 'qlow-250px-Tour_Eiffel.jpg', 'con los prefijos «lossy-» y «qlow-» que Wikimedia suma a algunas miniaturas: cambia solo el ancho', [S(pdf + 'lossy-page1-240px-Doc.pdf.jpg'), S(base + 'qlow-240px-Tour_Eiffel.jpg')]);
  const raro = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Foo_800px-wide.jpg/';
  t(S(raro + '240px-Foo_800px-wide.jpg') === raro + '250px-Foo_800px-wide.jpg', 'un nombre de archivo que trae «800px-» adentro: solo cambia el ancho del principio del último tramo', S(raro + '240px-Foo_800px-wide.jpg'));
  const original = 'https://upload.wikimedia.org/wikipedia/commons/8/85/Tour_Eiffel_800px-x.jpg';
  t(S(original) === original, 'la foto original (sin /thumb/) queda igual', S(original));
  // revisión independiente, ronda 2: una dirección larga (nombre de archivo en cirílico de unas 60 letras: codificado y repetido en la carpeta y en el último tramo pasa de 600 caracteres) también se corrige
  const cir = encodeURIComponent('Достопримечательность_площадь_старинный_замок_в_центре_города_весной_2019.jpg');
  const larga = 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/' + cir + '/';
  t((larga + '785px-' + cir).length > 600 && (larga + '785px-' + cir).length < 2000, 'precondición: la dirección larga de la prueba pasa de 600 caracteres y no llega a 2000', (larga + '785px-' + cir).length);
  t(S(larga + '785px-' + cir) === larga + '500px-' + cir, 'una dirección de más de 600 caracteres (nombre largo en cirílico) también se corrige: 785 px → 500 px', S(larga + '785px-' + cir).slice(-40));
  const enorme = base + '785px-' + 'x'.repeat(2100) + '.jpg';
  t(S(enorme) === enorme, 'una dirección absurdamente larga (más de 2000 caracteres) queda igual', S(enorme).length);
  const otros = ['https://img/alfa.jpg', 'http://localhost:5240/nope-1.jpg" onerror="window.__xss=9', "http://localhost:5240/nope-2.jpg'+(window.__xss=10)+'", 'data:image/png;base64,AAAA', 'https://example.org/thumb/a/b/F.jpg/240px-F.jpg', ''];
  t(otros.every(u => S(u) === u), 'las direcciones que no son miniaturas de Wikimedia (otros sitios, comillas, data:, vacío) quedan idénticas', otros.map(S));
  t(S(undefined) === undefined && S(null) === null && S(12) === 12, 'lo que no es un texto vuelve igual', [S(undefined), S(null), S(12)]);
}

// 3) lo que la app le pide a la API de Wikipedia: solo anchos de la lista
const pedidos = [];
let QUERY = {};
globalThis.fetch = async url => {
  const u = new URL(String(url)); pedidos.push(u);
  return { json: async () => ({ query: QUERY }) };
};
const ancho = (pred, nombre) => { const q = pedidos.filter(pred); return q.length ? q.map(u => +(u.searchParams.get('pithumbsize') || u.searchParams.get('iiurlwidth'))) : nombre + ': sin pedido'; };

QUERY = { pages: { 1: { title: 'Eiffel Tower', thumbnail: { source: base + '960px-Tour_Eiffel.jpg' } } } };
await P.loadPhotos({ id: 'torre', wiki: 'Eiffel_Tower', name: 'Torre Eiffel' });
const fichaA = ancho(u => u.searchParams.get('prop') === 'pageimages', 'ficha · foto principal'), fichaB = ancho(u => u.searchParams.get('generator') === 'images', 'ficha · galería');
t(Array.isArray(fichaA) && fichaA.every(w => LISTA.includes(w)) && fichaA[0] === 960, 'la foto principal de la ficha se pide de 960 px', fichaA);
t(Array.isArray(fichaB) && fichaB.every(w => LISTA.includes(w)) && fichaB[0] === 960, 'la galería de la ficha se pide de 960 px', fichaB);

pedidos.length = 0;
QUERY = { pages: { 1: { title: 'Eiffel Tower', thumbnail: { source: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Tour_Eiffel.jpg/250px-Tour_Eiffel.jpg' } } } };
await P.loadThumbs([{ id: 'torre2', wiki: 'Eiffel Tower', name: 'Torre Eiffel' }]);
const th = ancho(u => u.searchParams.get('prop') === 'pageimages', 'miniaturas de los lugares');
t(Array.isArray(th) && th.length >= 1 && th.every(w => LISTA.includes(w)) && th[0] === 250, 'las miniaturas de los lugares se piden de 250 px', th);

pedidos.length = 0;
await P.loadCityThumbs([{ id: 'xx', name: 'Xx', wikiWord: 'Xx' }]);
const ct = ancho(u => u.searchParams.get('prop') === 'pageimages', 'miniaturas de las ciudades');
t(Array.isArray(ct) && ct.length >= 1 && ct.every(w => LISTA.includes(w)) && ct[0] === 250, 'las miniaturas de las ciudades se piden de 250 px', ct);

pedidos.length = 0;
await P.loadCityPhoto('paris');
const cp = ancho(u => u.searchParams.get('prop') === 'pageimages', 'portada de la ciudad');
t(Array.isArray(cp) && cp.length >= 1 && cp.every(w => LISTA.includes(w)) && cp[0] === 960, 'la portada de una ciudad se pide de 960 px (como antes: 1000 px más o menos)', cp);

// 4) si Wikipedia contesta con un ancho viejo (240 o 200 px) o lo que ya estaba guardado en el teléfono lo tiene, se lee con un ancho de la lista
store.clear(); pedidos.length = 0;
QUERY = { pages: { 1: { title: 'Alfa', thumbnail: { source: base + '240px-Tour_Eiffel.jpg' } } } };
await P.loadThumbs([{ id: 'alfa', wiki: 'Alfa', name: 'Alfa' }]);
t(P.thumbOf('alfa') === base + '250px-Tour_Eiffel.jpg', 'una miniatura que llega con 240 px se muestra con 250 px', P.thumbOf('alfa'));
t(P.thumbOf('nunca') === undefined, 'un lugar que no se conoce sigue en «no se sabe» (undefined)', P.thumbOf('nunca'));

const ciudad = { id: 'paris', name: 'París', wikiWord: 'Paris' };
const huella = P.cityThumbKey(ciudad);
store.restore({
  'viajes-thumbs-v1': JSON.stringify({ a: base + '240px-Tour_Eiffel.jpg', b: '', c: 'https://img/c.jpg' }),
  'viajes-citythumbs-v1': JSON.stringify({ paris: { u: base + '200px-Tour_Eiffel.jpg', k: huella }, sinfoto: { u: '', k: 'zz' } }),
  'viajes-cityphoto-v1': JSON.stringify({ paris: base + '1000px-Tour_Eiffel.jpg', roma: 'https://img/roma.jpg' }),
});
const Q = await import('../../src/lib/photos.js?guardado=' + Date.now());
t(Q.thumbOf('a') === base + '250px-Tour_Eiffel.jpg', 'lo guardado de los lugares con 240 px se lee con 250 px', Q.thumbOf('a'));
t(Q.thumbOf('b') === '' && Q.thumbOf('c') === 'https://img/c.jpg' && Q.thumbOf('zz') === undefined, '…«sin foto», una dirección de otro sitio y un lugar desconocido quedan como estaban', [Q.thumbOf('b'), Q.thumbOf('c'), Q.thumbOf('zz')]);
t(Q.cityThumbOf(ciudad) === base + '250px-Tour_Eiffel.jpg', 'lo guardado de las ciudades con 200 px se lee con 250 px', Q.cityThumbOf(ciudad));
t(Q.cityThumbOf({ id: 'sinfoto', name: 'Zzz', wikiWord: 'Zzz' }) === undefined, '…y una ciudad guardada con otros títulos sigue valiendo «no se sabe»', Q.cityThumbOf({ id: 'sinfoto', name: 'Zzz', wikiWord: 'Zzz' }));
t(Q.cityPhotoOf('paris') === base + '960px-Tour_Eiffel.jpg' && Q.cityPhotoOf('roma') === 'https://img/roma.jpg' && Q.cityPhotoOf('nada') === '', 'lo guardado de las portadas con 1000 px se lee con 960 px (y lo demás queda igual)', [Q.cityPhotoOf('paris'), Q.cityPhotoOf('roma'), Q.cityPhotoOf('nada')]);
pedidos.length = 0;
const guardada = await Q.loadCityPhoto('paris');
t(guardada === base + '960px-Tour_Eiffel.jpg' && pedidos.length === 0, 'la portada que ya estaba guardada (1000 px) vuelve con 960 px al pedirla y no hace ningún pedido (revisión independiente, ronda 2: borrar stdThumb de ese camino no hacía fallar nada)', [guardada, pedidos.length]);

// 5) lo que Wikipedia devuelve se corrige antes de usarse. Una foto vertical llega con un ancho raro (el pedido con pithumbsize limita el lado más largo, así que el ancho queda más chico):
// la ficha, la portada de una ciudad y las miniaturas tienen que usar un ancho de la lista que no pase del que llegó (revisión independiente, ronda 1: sin estas pruebas, borrar
// stdThumb de imagesFor, de loadCityPhoto o de loadThumbs no hacía fallar nada)
store.clear(); pedidos.length = 0;
const R = await import('../../src/lib/photos.js?api=' + Date.now());
// (el 1000 px de la galería es un dato inventado para detectar si falta la corrección: iiurlwidth fija el ancho, así que en la práctica llega 960)
const base2 = 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Otra_vista.jpg/', orig3 = 'https://upload.wikimedia.org/wikipedia/commons/d/d1/Original_sin_miniatura.jpg';
QUERY = { pages: {
  1: { title: 'Vertical', thumbnail: { source: base + '785px-Tour_Eiffel.jpg' }, imageinfo: [{ mime: 'image/jpeg', width: 3000, height: 2000, thumburl: base2 + '1000px-Otra_vista.jpg', url: base2.replace('/thumb/', '/').replace('/Otra_vista.jpg/', '/Otra_vista.jpg') }] },
  2: { title: 'Original', imageinfo: [{ mime: 'image/jpeg', width: 950, height: 700, url: orig3 }] },
} };
const fotos = await R.loadPhotos({ id: 'vertical', wiki: 'Vertical', name: 'Vertical' });
t(fotos[0] === base + '500px-Tour_Eiffel.jpg', 'la foto principal de la ficha (vertical, llega con 785 px) se muestra con 500 px', fotos);
t(fotos[1] === base2 + '960px-Otra_vista.jpg', 'una foto de la galería que llega con 1000 px se muestra con 960 px', fotos);
t(fotos[2] === orig3 && fotos.length === 3, 'una foto de la galería sin miniatura (la original) queda tal cual', fotos);

QUERY = { pages: { 1: { title: 'Colosseum', thumbnail: { source: base + '1000px-Tour_Eiffel.jpg' } } } };
const portada = await R.loadCityPhoto('roma');
t(portada === base + '960px-Tour_Eiffel.jpg' && R.cityPhotoOf('roma') === base + '960px-Tour_Eiffel.jpg', 'la portada de una ciudad que llega con 1000 px se muestra con 960 px', [portada, R.cityPhotoOf('roma')]);

QUERY = { pages: { 1: { title: 'Zeta', thumbnail: { source: base + '187px-Tour_Eiffel.jpg' } } } };
await R.loadThumbs([{ id: 'zeta', wiki: 'Zeta', name: 'Zeta' }]);
t(R.thumbOf('zeta') === base + '120px-Tour_Eiffel.jpg', 'una miniatura vertical que llega con 187 px se muestra con 120 px (nunca más ancha que la que llegó)', R.thumbOf('zeta'));

done();
