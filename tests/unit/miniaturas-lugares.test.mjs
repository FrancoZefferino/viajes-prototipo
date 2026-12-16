// v58.16 (hallazgo al corregir el corte de Wikipedia en las pruebas de pantalla) · Las miniaturas de los lugares (Mi viaje) solo avisan «aprendí algo nuevo»
// cuando de verdad aprendieron algo. Antes devolvían siempre true, incluso con la conexión caída: Mi viaje se redibuja cuando se aprende algo y, al redibujarse,
// vuelve a pedir las fotos que faltan, así que sin internet se quedaba redibujando unas 40 veces por segundo (y los botones no se dejaban tocar).
import { t, done } from './fakeenv.mjs';
const P = await import('../../src/lib/photos.js');
const guardado = () => JSON.parse(localStorage.getItem('viajes-thumbs-v1') || '{}');

const calls = [];
let FOTOS = {}, CAIDA = false, CORTE_EN = 0, ERROR_JSON = false, BUSCA = null;
globalThis.fetch = async url => {
  const u = new URL(String(url)); calls.push(u);
  if (CAIDA || (CORTE_EN && calls.length === CORTE_EN)) throw new Error('sin conexión');
  if (ERROR_JSON) return { json: async () => ({ error: { code: 'ratelimited', info: 'demasiados pedidos' } }) };   // 200 con un error, sin «query»
  if (u.searchParams.get('generator') === 'search') {   // la búsqueda por nombre de los artículos que no existen con ese título
    if (BUSCA === 'caida') throw new Error('sin conexión');
    return { json: async () => ({ query: { pages: BUSCA ? { 7: { pageid: 7, title: 'Hallado', thumbnail: { source: BUSCA } } } : {} } }) };
  }
  const pages = {};
  (u.searchParams.get('titles') || '').split('|').forEach((tt, i) => {
    if (tt in FOTOS) pages[100 + i] = { pageid: 100 + i, title: tt, ...(FOTOS[tt] ? { thumbnail: { source: FOTOS[tt] } } : {}) };
    else pages['-' + (i + 1)] = { title: tt, missing: '' };
  });
  return { json: async () => ({ query: { pages } }) };
};
const lugar = (id, wiki) => ({ id, wiki, name: wiki });

// 1) sin conexión: no aprendió nada → false, y no queda ninguna foto inventada
CAIDA = true; FOTOS = { Alfa: 'https://img/alfa.jpg' };
const r1 = await P.loadThumbs([lugar('a1', 'Alfa')]);
t(r1 === false, 'sin conexión avisa que no aprendió nada (así Mi viaje no se vuelve a dibujar)', r1);
t(P.thumbOf('a1') === undefined && !P.thumbKnown('a1'), 'sin conexión la foto sigue «sin saber» (ni foto ni «sin foto»)', P.thumbOf('a1'));
t(guardado().a1 === undefined, 'sin conexión no se guarda nada de ese lugar', guardado());

// 2) la próxima vez se reintenta (y sigue sin avisar cambios mientras no haya conexión)
const n0 = calls.length;
const r2 = await P.loadThumbs([lugar('a1', 'Alfa')]);
t(calls.length === n0 + 1 && r2 === false, 'al reintentar vuelve a pedir una vez y sigue sin avisar cambios', [calls.length - n0, r2]);

// 3) vuelve la conexión: llega la foto y ahora sí avisa
CAIDA = false;
const r3 = await P.loadThumbs([lugar('a1', 'Alfa')]);
t(r3 === true && P.thumbOf('a1') === 'https://img/alfa.jpg', 'con conexión llega la foto y avisa que aprendió algo', [r3, P.thumbOf('a1')]);
t(guardado().a1 === 'https://img/alfa.jpg', 'y queda guardada en el teléfono', guardado().a1);

// 4) lo que ya se sabe no se vuelve a pedir ni a avisar
const n1 = calls.length;
const r4 = await P.loadThumbs([lugar('a1', 'Alfa')]);
t(calls.length === n1 && r4 === false, 'con la foto ya sabida no pide nada y no avisa cambios', [calls.length - n1, r4]);

// 5) un artículo que existe pero no tiene foto también es «aprender algo» (el lugar pasa a mostrar su ícono)
FOTOS = { Beta: null };
const r5 = await P.loadThumbs([lugar('b1', 'Beta')]);
t(r5 === true && P.thumbOf('b1') === '', 'un artículo sin foto queda como «sin foto» y avisa', [r5, P.thumbOf('b1')]);

// 6) Wikipedia contesta con un error (200, sin «query»): no aprendió nada
ERROR_JSON = true; FOTOS = { Gamma: 'https://img/gamma.jpg' };
const r6 = await P.loadThumbs([lugar('g1', 'Gamma')]);
ERROR_JSON = false;
t(r6 === false && P.thumbOf('g1') === undefined, 'una respuesta de error de Wikipedia no cuenta como haber aprendido algo y no inventa «sin foto»', [r6, P.thumbOf('g1')]);

// 7) el artículo no existe con ese título: se busca por nombre; si la búsqueda falla no se aprendió nada, y si funciona sí
FOTOS = {}; BUSCA = 'caida';
const r7 = await P.loadThumbs([lugar('d1', 'Delta')]);
t(r7 === false && P.thumbOf('d1') === undefined, 'si el título no existe y la búsqueda por nombre también falla, no se aprendió nada', [r7, P.thumbOf('d1')]);
BUSCA = 'https://img/hallado.jpg';
const r7b = await P.loadThumbs([lugar('e1', 'Epsilon')]);
t(r7b === true && P.thumbOf('e1') === 'https://img/hallado.jpg', 'si la búsqueda por nombre encuentra una foto, se aprendió algo', [r7b, P.thumbOf('e1')]);
BUSCA = null;

// 8) tandas de 40: si una falla y otra funciona, avisa por la que funcionó y la que falló se reintenta la próxima vez
FOTOS = {}; for (let i = 0; i < 45; i++) FOTOS['Lugar ' + i] = 'https://img/l' + i + '.jpg';
const lote = Array.from({ length: 45 }, (_, i) => lugar('l' + i, 'Lugar ' + i));
const n2 = calls.length; CORTE_EN = n2 + 1;   // cae la primera consulta (40 lugares); la segunda (5) funciona
const r8 = await P.loadThumbs(lote);
CORTE_EN = 0;
t(r8 === true && lote.slice(40).every(l => P.thumbOf(l.id) === 'https://img/' + l.id + '.jpg') && lote.slice(0, 40).every(l => P.thumbOf(l.id) === undefined), 'si cae la primera tanda y la segunda funciona: avisa, guarda solo las 5 que llegaron y no inventa las otras 40', [r8, lote.filter(l => P.thumbOf(l.id) !== undefined).length]);
const n3 = calls.length;
const r8b = await P.loadThumbs(lote);
t(calls.length === n3 + 1 && calls[n3].searchParams.get('titles').split('|').length === 40 && r8b === true && lote.every(l => P.thumbOf(l.id) !== undefined), 'la próxima vez se reintentan solo las 40 que faltaban y quedan todas', [calls.length - n3, r8b]);

done();
