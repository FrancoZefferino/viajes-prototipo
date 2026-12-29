// v58.16 · Elegir país y ciudad, pantalla nueva: banderas, destacados, orden A–Z, textos, búsqueda dentro de un país y miniaturas de las ciudades
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
import { readFileSync } from 'node:fs';
const { CITIES } = await import('../../src/data/cities.js');
const C = await import('../../src/lib/countries.js');
const { norm } = await import('../../src/lib/utils.js');
const CAT = JSON.parse(readFileSync(new URL('../support/catalogo.json', import.meta.url), 'utf-8'));
const names = l => l.map(e => e.name);

// ---- banderas: salen del código de país que ya tiene cada ciudad
// v58.62 (pedido de Franco del 29/12/2026: «recta siempre la bandera»): hasta la v58.61 la bandera era el emoji del país (flagOf), que cada teléfono dibuja a su manera
// (ondeando, redonda o, en Windows, dos letras). Ahora es un dibujo recto, igual en todos lados (flagSvg; el detalle está en crear-viaje.test.mjs). Se comprueba lo mismo de antes:
// que cada código da su bandera, que vale en mayúsculas y que sin un código conocido no se inventa nada.
const esBandera = x => typeof x === 'string' && /^<svg class="bandera" viewBox="0 0 [\d.]+ [\d.]+" aria-hidden="true" focusable="false">[\s\S]+<\/svg>$/.test(x);
t(typeof C.flagSvg === 'function' && C.flagOf === undefined, 'hay una función que arma la bandera de un país (dibujada: la del emoji ya no existe)');
t(esBandera(C.flagSvg('es')) && C.flagSvg('ES') === C.flagSvg('es'), 'es → bandera de España (también en mayúsculas)', String(C.flagSvg('es')).slice(0, 80));
t(esBandera(C.flagSvg('gb')) && esBandera(C.flagSvg('xk')) && C.flagSvg('gb') !== C.flagSvg('xk') && C.flagSvg('gb') !== C.flagSvg('es'), 'gb → Reino Unido y xk → Kosovo (cada una la suya)');
t(['', null, undefined, 'e', 'esp', '1a', 'e s', 'zz'].every(x => C.flagSvg(x) === ''), 'sin un código de dos letras conocido no hay bandera (no inventa nada)');

// ---- países armados desde las ciudades
const entries = C.countryEntries ? C.countryEntries(CITIES) : [];
t(entries.length === CAT.paises, `hay ${CAT.paises} países`, entries.length);
t(entries.every(e => /^[a-z]{2}$/.test(e.cc)), 'cada país trae su código de dos letras', entries.filter(e => !/^[a-z]{2}$/.test(e.cc)).map(e => e.name));
t(new Set(entries.map(e => e.cc)).size === entries.length, 'dos países no comparten código (cada uno tiene su bandera)');
t(CITIES.every(c => (entries.find(e => e.name === c.country) || {}).cc === c.cc), 'todas las ciudades de un país tienen el mismo código que el país');
t(entries.every(e => esBandera(C.flagSvg(e.cc))) && new Set(entries.map(e => C.flagSvg(e.cc))).size === entries.length, 'cada país tiene su bandera dibujada, y no hay dos iguales');
t(entries.reduce((n, e) => n + e.ready, 0) === CAT.ciudades, `suman ${CAT.ciudades} ciudades listas`, entries.reduce((n, e) => n + e.ready, 0));
t(JSON.stringify(names(entries).slice(0, 3)) === JSON.stringify(['España', 'Italia', 'Francia']), 'vienen del más al menos visitado', names(entries).slice(0, 3));
const listas = n => CITIES.filter(c => c.country === n && c.ready).length;
t(entries.every(e => e.ready === listas(e.name) && e.cities.length === CITIES.filter(c => c.country === e.name).length), 'cada país cuenta bien sus ciudades (listas y totales)');
t(entries.find(e => e.name === 'España').ready === 22 && entries.find(e => e.name === 'Italia').ready === 31 && entries.find(e => e.name === 'Francia').ready === 20 && entries.find(e => e.name === 'Portugal').ready === 8, 'España 22, Italia 31, Francia 20 y Portugal 8 (los de la maqueta)', ['España', 'Italia', 'Francia', 'Portugal'].map(n => listas(n)));
t(C.countLabel(1) === '1 ciudad' && C.countLabel(2) === '2 ciudades' && C.countLabel(22) === '22 ciudades', 'el conteo dice «1 ciudad» y «N ciudades»', [C.countLabel(1), C.countLabel(22)]);

// ---- destacados: los primeros de la lista de popularidad. v58.62 (pedido de Franco): pasan de 4 a 6 (se suman Reino Unido y Alemania)
const dest = C.featuredCountries ? C.featuredCountries(entries) : [];
t(JSON.stringify(names(dest)) === JSON.stringify(['España', 'Italia', 'Francia', 'Portugal', 'Reino Unido', 'Alemania']), 'destacados: España, Italia, Francia, Portugal, Reino Unido y Alemania', names(dest));
t(C.featuredCountries(entries, 2).length === 2 && C.featuredCountries(entries, 2)[1].name === 'Italia', 'se puede pedir otra cantidad');
const sinEsp = entries.map(e => (e.name === 'España' ? { ...e, ready: 0 } : e));
t(C.featuredCountries(sinEsp)[0].name === 'Italia' && !names(C.featuredCountries(sinEsp)).includes('España'), 'un país sin ciudades listas no es destacado');
t(JSON.stringify(names(entries).slice(0, 2)) === JSON.stringify(['España', 'Italia']) && entries[0].ready === 22, 'destacar no cambia la lista que recibe');

// ---- «Todos los países · A–Z»
const az = C.alphaCountries ? C.alphaCountries(entries) : [];
t(az.length === entries.length && new Set(names(az)).size === entries.length, 'A–Z trae los mismos países, sin perder ni repetir ninguno', az.length);
const clave = e => norm(e.name);
t(names(az).every((n, i) => i === 0 || clave(az[i - 1]) <= clave(az[i])), 'A–Z: sin mirar tildes ni mayúsculas, cada nombre va después del anterior', names(az));
t(az[0].name === 'Albania' && az[1].name === 'Alemania' && az[2].name === 'Austria', 'A–Z empieza por Albania, Alemania y Austria', names(az).slice(0, 4));
t(names(az).indexOf('Austria') < names(az).indexOf('Bélgica') && names(az).indexOf('Bélgica') < names(az).indexOf('Bosnia y Herzegovina'), 'Bélgica (con tilde) queda entre Austria y Bosnia', names(az).slice(2, 7));
t(names(az).indexOf('Noruega') < names(az).indexOf('Países Bajos') && names(az).indexOf('Países Bajos') < names(az).indexOf('Polonia'), 'Países Bajos queda entre Noruega y Polonia');
t(JSON.stringify(names(entries).slice(0, 3)) === JSON.stringify(['España', 'Italia', 'Francia']), 'ordenar A–Z no cambia la lista que recibe');

// ---- el texto de arriba (el título) según desde dónde se elige
// v58.62 (dibujo de Franco del 29/12/2026): «Elegí tus destinos» (antes «¿A dónde viajás?») y «Elegí otro destino» (antes «¿A qué otro destino viajás?»)
t(C.pickTitle({}) === 'Elegí tus destinos', 'viaje nuevo: «Elegí tus destinos»', C.pickTitle({}));
t(C.pickTitle({ adding: true }) === 'Elegí otro destino', 'agregar otra ciudad: «Elegí otro destino»', C.pickTitle({ adding: true }));
t(C.pickTitle({ explore: true }) === '¿Qué ciudad querés explorar?', 'explorar desde el mapa: «¿Qué ciudad querés explorar?»', C.pickTitle({ explore: true }));
t(C.pickTitle() === 'Elegí tus destinos', 'sin datos: la de viaje nuevo');
t(C.askText === undefined, 'la pregunta vieja («¿Qué país vas a visitar?») ya no existe');

// ---- buscar dentro de un país (la pantalla del país tiene su propio buscador)
const en = (q, p) => (C.searchCitiesIn ? C.searchCitiesIn(q, p, CITIES) : []).map(c => c.name);
t(en('mad', 'España').join() === 'Madrid', '«mad» en España → Madrid', en('mad', 'España'));
t(en('CORDOBA', 'España').join() === 'Córdoba', 'sin tildes ni mayúsculas: «CORDOBA» → Córdoba', en('CORDOBA', 'España'));
t(en('sebastian', 'España').join() === 'San Sebastián', 'vale la segunda palabra: «sebastian» → San Sebastián', en('sebastian', 'España'));
t(en('rom', 'España').length === 0 && en('rom', 'Italia').join() === 'Roma', '«rom»: Roma está en Italia y no en España');
t(en('f', 'Italia').length > 0 && en('f', 'Italia').every(n => /(^|[^a-zà-ÿ])f/i.test(norm(n))), '«f» en Italia: solo nombres con una palabra que empieza con f', en('f', 'Italia'));
t(en('', 'España').length === 22 && en('   ', 'España').length === 22, 'sin texto trae todas las ciudades del país', en('', 'España').length);
t(JSON.stringify(en('', 'España')) === JSON.stringify(CITIES.filter(c => c.country === 'España' && c.ready).map(c => c.name)), 'y en el orden de siempre del país');
t(en('zzzz', 'España').length === 0, 'sin coincidencias: nada');
t(en('paris', 'Francia').join() === 'París', '«paris» en Francia → París');

// ---- miniaturas de las ciudades (foto del artículo de Wikipedia, una consulta por tanda)
const P = await import('../../src/lib/photos.js');
t(typeof P.cityThumbTitles === 'function' && typeof P.loadCityThumbs === 'function' && typeof P.cityThumbOf === 'function' && typeof P.cityThumbKey === 'function', 'photos.js ofrece cityThumbTitles, cityThumbKey, loadCityThumbs y cityThumbOf');
if (typeof P.cityThumbTitles === 'function') {
  const T = c => P.cityThumbTitles(c);
  t(JSON.stringify(T({ id: 'paris', name: 'París', wikiWord: 'Paris' })) === JSON.stringify(['Eiffel Tower', 'Paris', 'París']), 'una de las primeras 63: su lugar emblemático, después la ciudad, después el nombre (sin repetir)', T({ id: 'paris', name: 'París', wikiWord: 'Paris' }));
  t(JSON.stringify(T({ id: 'toledo', name: 'Toledo', wikiWord: 'Toledo, Spain' })) === JSON.stringify(['Toledo, Spain', 'Toledo']), 'una ciudad nueva: el artículo en inglés y después su nombre', T({ id: 'toledo', name: 'Toledo', wikiWord: 'Toledo, Spain' }));
  t(JSON.stringify(T({ id: 'zzz', name: 'Zzz' })) === JSON.stringify(['Zzz']), 'sin palabra de Wikipedia usa el nombre', T({ id: 'zzz', name: 'Zzz' }));
}

if (typeof P.loadCityThumbs === 'function') {
  const calls = [];
  let FOTOS = {}, REDIR = {}, CAIDA = false, ERROR_JSON = false, CORTE_EN = 0;
  globalThis.fetch = async url => {
    const u = new URL(String(url)); calls.push(u);
    if (CAIDA || (CORTE_EN && calls.length === CORTE_EN)) throw new Error('sin conexión');
    if (ERROR_JSON) return { json: async () => ({ error: { code: 'ratelimited', info: 'demasiados pedidos' } }) };   // Wikipedia responde 200 con un error, sin «query»
    const titulos = (u.searchParams.get('titles') || '').split('|');
    const pages = {}, redirects = [];
    titulos.forEach((tt, i) => {
      const fin = REDIR[tt] || tt;
      if (REDIR[tt]) redirects.push({ from: tt, to: fin });
      if (fin in FOTOS) pages[100 + i] = { pageid: 100 + i, title: fin, ...(FOTOS[fin] ? { thumbnail: { source: FOTOS[fin] } } : {}) };
      else pages['-' + (i + 1)] = { title: fin, missing: '' };
    });
    return { json: async () => ({ query: { redirects, pages } }) };
  };
  const REG = {};
  const ciudad = (id, name, wikiWord) => (REG[id] = { id, name, wikiWord });
  const of = id => P.cityThumbOf(REG[id]);   // v58.16 (revisión): la foto se valida contra los títulos de la ciudad tal como está ahora
  const guardado = () => JSON.parse(localStorage.getItem('viajes-citythumbs-v1') || '{}');   // id → { u: foto o '', k: huella de los títulos con que se pidió }

  // 1) una sola consulta con el primer título de cada ciudad; las que quedan sin foto prueban con el siguiente
  FOTOS = { 'Eiffel Tower': 'https://img/eiffel.jpg', 'Toledo, Spain': 'https://img/toledo.jpg', 'Nada': null, 'Y': 'https://img/y.jpg' };   // «Y1w» no existe en Wikipedia; «Nada» existe pero sin foto
  const lote = [ciudad('paris', 'París', 'Paris'), ciudad('toledo', 'Toledo', 'Toledo, Spain'), ciudad('x1', 'Nada', 'Nada'), ciudad('y1', 'Y', 'Y1w')];
  const cambio = await P.loadCityThumbs(lote);
  t(cambio === true, 'avisa que aprendió fotos nuevas', cambio);
  t(of('paris') === 'https://img/eiffel.jpg' && of('toledo') === 'https://img/toledo.jpg', 'cada ciudad queda con la foto de su artículo', [of('paris'), of('toledo')]);
  t(of('y1') === 'https://img/y.jpg', 'si el primer título no existe o no tiene foto, prueba con el siguiente (su palabra de Wikipedia no existe: sale la foto de su nombre)', of('y1'));
  t(of('x1') === '', 'si ningún título tiene foto queda en «sin foto» (el ícono del lugar)', of('x1'));
  t(calls.length === 2 && calls[0].searchParams.get('titles') === 'Eiffel Tower|Toledo, Spain|Nada|Y1w', 'una consulta con el primer título de todas', calls.map(u => u.searchParams.get('titles')));
  t(calls[1] && calls[1].searchParams.get('titles') === 'Y', 'y una segunda solo con el título siguiente de las que no tuvieron foto (las que ya tienen o ya no tienen más títulos no se vuelven a pedir)', calls[1] && calls[1].searchParams.get('titles'));
  t(calls.every(u => u.hostname === 'en.wikipedia.org' && u.searchParams.get('prop') === 'pageimages' && u.searchParams.get('pithumbsize') && +u.searchParams.get('pithumbsize') <= 400), 'pide miniaturas chicas (hasta 400 px) a Wikipedia', calls.map(u => u.searchParams.get('pithumbsize')));
  t(guardado().paris && guardado().paris.u === 'https://img/eiffel.jpg' && guardado().x1 && guardado().x1.u === '' && guardado().paris.k === P.cityThumbKey(REG.paris), 'queda guardado en el teléfono con la huella de sus títulos (también «sin foto»)', guardado());

  // 2) la próxima vez no se pide nada
  const antes = calls.length;
  const otra = await P.loadCityThumbs(lote);
  t(calls.length === antes && otra === false, 'con todo ya sabido no hace ninguna consulta y no avisa cambios', [calls.length - antes, otra]);

  // 3) una redirección (Wikipedia cambia el título): la foto igual llega a su ciudad
  FOTOS = { 'Toledo, Castilla-La Mancha': 'https://img/redir.jpg' }; REDIR = { 'Villa Uno': 'Toledo, Castilla-La Mancha' };
  await P.loadCityThumbs([ciudad('r1', 'Villa', 'Villa Uno')]);
  t(of('r1') === 'https://img/redir.jpg', 'sigue las redirecciones de Wikipedia', of('r1'));
  REDIR = {};

  // 4) muchas ciudades: tandas de hasta 40 títulos
  FOTOS = {}; for (let i = 0; i < 85; i++) FOTOS['Ciudad ' + i] = 'https://img/c' + i + '.jpg';
  const mil = Array.from({ length: 85 }, (_, i) => ciudad('m' + i, 'Ciudad ' + i, 'Ciudad ' + i));
  const n0 = calls.length;
  await P.loadCityThumbs(mil);
  t(calls.length - n0 === 3 && calls.slice(n0).map(u => u.searchParams.get('titles').split('|').length).join() === '40,40,5', '85 ciudades se piden en 3 consultas (40, 40 y 5)', calls.slice(n0).map(u => u.searchParams.get('titles').split('|').length));
  t(mil.every((c, i) => of(c.id) === 'https://img/c' + i + '.jpg'), 'y todas quedan con su foto');

  // 5) sin conexión: no se guarda nada falso y la próxima vez se reintenta
  CAIDA = true; FOTOS = { 'Lejos': 'https://img/lejos.jpg' };
  const n1 = calls.length;
  const caida = await P.loadCityThumbs([ciudad('z1', 'Lejos', 'Lejos')]);
  t(caida === false && of('z1') === undefined && guardado().z1 === undefined, 'sin conexión no guarda «sin foto» (todavía no se sabe)', [caida, of('z1')]);
  CAIDA = false;
  await P.loadCityThumbs([ciudad('z1', 'Lejos', 'Lejos')]);
  t(calls.length > n1 + 1 && of('z1') === 'https://img/lejos.jpg', 'y al volver la conexión lo vuelve a pedir y lo guarda', [calls.length - n1, of('z1')]);

  // 6) una lista vacía no consulta nada
  const n2 = calls.length;
  t((await P.loadCityThumbs([])) === false && calls.length === n2, 'una lista vacía no consulta nada');

  // 7) (revisión de la v58.16) si se corrigen los títulos de una ciudad, lo guardado ya no vale y se vuelve a pedir; también si estaba «sin foto»
  FOTOS = { 'Vieja': 'https://img/vieja.jpg', 'Nueva': 'https://img/nueva.jpg', 'Sin': null, 'Con': 'https://img/con.jpg' };
  await P.loadCityThumbs([ciudad('k1', 'K1', 'Vieja'), ciudad('k2', 'K2', 'Sin')]);
  t(of('k1') === 'https://img/vieja.jpg' && of('k2') === '', 'se guardan una foto y un «sin foto»', [of('k1'), of('k2')]);
  const k1b = ciudad('k1', 'K1', 'Nueva'), k2b = ciudad('k2', 'K2', 'Con');
  t(P.cityThumbOf(k1b) === undefined && P.cityThumbOf(k2b) === undefined, 'con otros títulos lo guardado no vale: todavía no se sabe (no se muestra una foto equivocada)', [P.cityThumbOf(k1b), P.cityThumbOf(k2b)]);
  const n3 = calls.length;
  const cambio3 = await P.loadCityThumbs([k1b, k2b]);
  t(cambio3 === true && calls.length > n3 && of('k1') === 'https://img/nueva.jpg' && of('k2') === 'https://img/con.jpg' && guardado().k1.u === 'https://img/nueva.jpg', 'y se vuelve a pedir con los títulos nuevos (también la que estaba «sin foto»)', [cambio3, of('k1'), of('k2')]);
  const n4 = calls.length;
  await P.loadCityThumbs([k1b, k2b]);
  t(calls.length === n4, 'con los mismos títulos no se vuelve a pedir');
  t(P.cityThumbKey(ciudad('q', 'Q', 'A')) !== P.cityThumbKey(ciudad('q', 'Q', 'B')) && P.cityThumbKey(ciudad('q', 'Q', 'A')) === P.cityThumbKey({ id: 'otro', name: 'Q', wikiWord: 'A' }), 'la huella depende de los títulos (no del id) y es la misma para los mismos títulos');

  // 8) (revisión) una respuesta de error de Wikipedia (200, sin «query»: por ejemplo por exceso de pedidos) es una caída, no un «sin foto» para siempre
  ERROR_JSON = true; FOTOS = { 'Quedó': 'https://img/quedo.jpg' };
  const n5 = calls.length;
  const e1 = await P.loadCityThumbs([ciudad('e1', 'Quedó', 'Quedó')]);
  t(e1 === false && of('e1') === undefined && guardado().e1 === undefined && calls.length === n5 + 1, 'un error de Wikipedia no se guarda y no se insiste en la misma vuelta', [e1, of('e1'), calls.length - n5]);
  ERROR_JSON = false;
  await P.loadCityThumbs([REG.e1]);
  t(of('e1') === 'https://img/quedo.jpg', 'y cuando Wikipedia responde bien, la foto llega', of('e1'));

  // 9) la conexión se corta a mitad de camino (después de la primera tanda de 40): lo aprendido queda y lo que falta se pide la próxima vez
  FOTOS = {}; for (let i = 0; i < 45; i++) FOTOS['Mitad ' + i] = 'https://img/mitad' + i + '.jpg';
  const medio = Array.from({ length: 45 }, (_, i) => ciudad('h' + i, 'Mitad ' + i, 'Mitad ' + i));
  CORTE_EN = calls.length + 2;
  const parcial = await P.loadCityThumbs(medio);
  CORTE_EN = 0;
  const sabidas = medio.filter(c => of(c.id) !== undefined);
  t(parcial === true && sabidas.length === 40 && sabidas.every(c => of(c.id) === 'https://img/mitad' + c.id.slice(1) + '.jpg') && Object.keys(guardado()).filter(k => /^h\d+$/.test(k)).length === 40, 'lo aprendido en la primera tanda (40) queda guardado y las 5 que faltaban no se inventan', [parcial, sabidas.length]);
  const n6 = calls.length;
  await P.loadCityThumbs(medio);
  t(calls.length === n6 + 1 && calls[n6].searchParams.get('titles').split('|').length === 5 && medio.every(c => of(c.id) === 'https://img/mitad' + c.id.slice(1) + '.jpg'), 'y la próxima vez se piden solo esas 5', [calls.length - n6, calls[n6] && calls[n6].searchParams.get('titles')]);

  // 10) (revisión) lo que haya guardado en el teléfono se valida al leerlo: roto, de otra forma o con una dirección que no es de una foto no rompe nada ni se usa
  const KEY = 'viajes-citythumbs-v1';
  const paris = ciudad('paris', 'París', 'Paris'), bueno = { u: 'https://img/guardada.jpg', k: P.cityThumbKey(paris) };
  const rotos = {
    'un número': '5', 'un texto': '"texto"', 'una lista': '[]', 'null': 'null', 'que no es JSON': '{no es json',
    'un valor que no es de la forma esperada': JSON.stringify({ paris: { a: 1 }, x1: null, x2: 7, x3: 'https://img/viejo-formato.jpg' }),
    'una dirección que no es de una foto': JSON.stringify({ paris: { u: 'javascript:alert(1)', k: bueno.k }, toledo: { u: 'data:text/html,hola', k: 'abc' } }),
    'una entrada buena y otras rotas': JSON.stringify({ paris: bueno, rota: 3, rota2: { u: 5, k: 'x' }, otra: [] }),
  };
  let n = 0;
  for (const [que, valor] of Object.entries(rotos)) {
    localStorage.setItem(KEY, valor);
    let Q = null, err = null;
    try { Q = await import('../../src/lib/photos.js?roto=' + (++n)); } catch (e) { err = e; }
    t(!err && Q && Q.cityThumbOf(paris) === (que.startsWith('una entrada buena') ? bueno.u : undefined), `caché guardado con ${que}: se carga sin romper y solo vale lo que tiene la forma correcta`, err && String(err.message));
    if (!Q) continue;
    FOTOS = { 'Paris': 'https://img/nueva-paris.jpg', 'Eiffel Tower': 'https://img/nueva-paris.jpg' };
    if (!que.startsWith('una entrada buena')) {
      await Q.loadCityThumbs([paris]);
      const g = guardado();
      t(Q.cityThumbOf(paris) === 'https://img/nueva-paris.jpg' && g.paris && g.paris.u === 'https://img/nueva-paris.jpg' && typeof g.paris.k === 'string' && Object.values(g).every(e => e && typeof e.u === 'string' && typeof e.k === 'string'), `…y lo que se guarda después queda en la forma correcta (caché con ${que})`, g);
    }
  }

  // 11) (revisión, ronda 2) la misma regla al GUARDAR: si Wikipedia contestara una «foto» cuya dirección no es http(s), no se guarda ni se usa
  FOTOS = { 'Raro 1, Lugar': 'javascript:alert(1)', 'Raro Uno': 'https://img/raro1.jpg', 'Raro Dos': 'data:text/html,hola', 'Raro Tres': 'ftp://img/raro3.jpg' };
  const raro1 = ciudad('raro1', 'Raro Uno', 'Raro 1, Lugar'), raro2 = ciudad('raro2', 'Raro Dos', 'Raro Dos'), raro3 = ciudad('raro3', 'Raro Tres', 'Raro Tres');
  const cambio11 = await P.loadCityThumbs([raro1, raro2, raro3]);
  const g11 = guardado();
  t(of('raro1') === 'https://img/raro1.jpg', 'una dirección que no es http(s) no vale como foto: se prueba con el título que sigue', of('raro1'));
  t(of('raro2') === '' && of('raro3') === '', 'y si ningún título trae una dirección válida, la ciudad queda «sin foto» (no se usa la rara)', [of('raro2'), of('raro3')]);
  t(cambio11 === true && Object.values(g11).every(e => e && /^(https?:\/\/.*)?$/i.test(e.u)), 'y en el teléfono no se guarda ninguna dirección rara', Object.values(g11).map(e => e && e.u));
}

done();
