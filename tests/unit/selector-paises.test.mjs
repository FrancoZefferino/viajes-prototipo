// v58.16 · Elegir país y ciudad, pantalla nueva: banderas, destacados, orden A–Z, textos, búsqueda dentro de un país y miniaturas de las ciudades
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
import { readFileSync } from 'node:fs';
const { CITIES } = await import('../../src/data/cities.js');
const C = await import('../../src/lib/countries.js');
const { norm } = await import('../../src/lib/utils.js');
const CAT = JSON.parse(readFileSync(new URL('../support/catalogo.json', import.meta.url), 'utf-8'));
const names = l => l.map(e => e.name);

// ---- banderas: salen del código de país que ya tiene cada ciudad (sin archivos nuevos)
t(typeof C.flagOf === 'function', 'hay una función que arma la bandera de un país');
t(C.flagOf('es') === '\u{1F1EA}\u{1F1F8}' && C.flagOf('ES') === '\u{1F1EA}\u{1F1F8}', 'es → bandera de España (también en mayúsculas)', C.flagOf('es'));
t(C.flagOf('gb') === '\u{1F1EC}\u{1F1E7}' && C.flagOf('xk') === '\u{1F1FD}\u{1F1F0}', 'gb → Reino Unido y xk → Kosovo', [C.flagOf('gb'), C.flagOf('xk')]);
t(['', null, undefined, 'e', 'esp', '1a', 'e s'].every(x => C.flagOf(x) === ''), 'sin un código de dos letras no hay bandera (no inventa nada)');

// ---- países armados desde las ciudades
const entries = C.countryEntries ? C.countryEntries(CITIES) : [];
t(entries.length === CAT.paises, `hay ${CAT.paises} países`, entries.length);
t(entries.every(e => /^[a-z]{2}$/.test(e.cc)), 'cada país trae su código de dos letras', entries.filter(e => !/^[a-z]{2}$/.test(e.cc)).map(e => e.name));
t(new Set(entries.map(e => e.cc)).size === entries.length, 'dos países no comparten código (cada uno tiene su bandera)');
t(CITIES.every(c => (entries.find(e => e.name === c.country) || {}).cc === c.cc), 'todas las ciudades de un país tienen el mismo código que el país');
t(entries.every(e => C.flagOf(e.cc).length === 4), 'cada país tiene una bandera de dos símbolos');
t(entries.reduce((n, e) => n + e.ready, 0) === CAT.ciudades, `suman ${CAT.ciudades} ciudades listas`, entries.reduce((n, e) => n + e.ready, 0));
t(JSON.stringify(names(entries).slice(0, 3)) === JSON.stringify(['España', 'Italia', 'Francia']), 'vienen del más al menos visitado', names(entries).slice(0, 3));
const listas = n => CITIES.filter(c => c.country === n && c.ready).length;
t(entries.every(e => e.ready === listas(e.name) && e.cities.length === CITIES.filter(c => c.country === e.name).length), 'cada país cuenta bien sus ciudades (listas y totales)');
t(entries.find(e => e.name === 'España').ready === 22 && entries.find(e => e.name === 'Italia').ready === 31 && entries.find(e => e.name === 'Francia').ready === 20 && entries.find(e => e.name === 'Portugal').ready === 8, 'España 22, Italia 31, Francia 20 y Portugal 8 (los de la maqueta)', ['España', 'Italia', 'Francia', 'Portugal'].map(n => listas(n)));
t(C.countLabel(1) === '1 ciudad' && C.countLabel(2) === '2 ciudades' && C.countLabel(22) === '22 ciudades', 'el conteo dice «1 ciudad» y «N ciudades»', [C.countLabel(1), C.countLabel(22)]);

// ---- destacados: los primeros de la lista de popularidad (España, Italia, Francia, Portugal)
const dest = C.featuredCountries ? C.featuredCountries(entries) : [];
t(JSON.stringify(names(dest)) === JSON.stringify(['España', 'Italia', 'Francia', 'Portugal']), 'destacados: España, Italia, Francia y Portugal', names(dest));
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

// ---- el texto de arriba (la pregunta) según desde dónde se elige
t(C.pickTitle({}) === '¿A dónde viajás?', 'viaje nuevo: «¿A dónde viajás?»', C.pickTitle({}));
t(C.pickTitle({ adding: true }) === '¿A qué otro destino viajás?', 'agregar otra ciudad: «¿A qué otro destino viajás?»', C.pickTitle({ adding: true }));
t(C.pickTitle({ explore: true }) === '¿Qué ciudad querés explorar?', 'explorar desde el mapa: «¿Qué ciudad querés explorar?»', C.pickTitle({ explore: true }));
t(C.pickTitle() === '¿A dónde viajás?', 'sin datos: la de viaje nuevo');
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
t(typeof P.cityThumbTitles === 'function' && typeof P.loadCityThumbs === 'function' && typeof P.cityThumbOf === 'function', 'photos.js ofrece cityThumbTitles, loadCityThumbs y cityThumbOf');
if (typeof P.cityThumbTitles === 'function') {
  const T = c => P.cityThumbTitles(c);
  t(JSON.stringify(T({ id: 'paris', name: 'París', wikiWord: 'Paris' })) === JSON.stringify(['Eiffel Tower', 'Paris', 'París']), 'una de las primeras 63: su lugar emblemático, después la ciudad, después el nombre (sin repetir)', T({ id: 'paris', name: 'París', wikiWord: 'Paris' }));
  t(JSON.stringify(T({ id: 'toledo', name: 'Toledo', wikiWord: 'Toledo, Spain' })) === JSON.stringify(['Toledo, Spain', 'Toledo']), 'una ciudad nueva: el artículo en inglés y después su nombre', T({ id: 'toledo', name: 'Toledo', wikiWord: 'Toledo, Spain' }));
  t(JSON.stringify(T({ id: 'zzz', name: 'Zzz' })) === JSON.stringify(['Zzz']), 'sin palabra de Wikipedia usa el nombre', T({ id: 'zzz', name: 'Zzz' }));
}

if (typeof P.loadCityThumbs === 'function') {
  const calls = [];
  let FOTOS = {}, REDIR = {}, CAIDA = false;
  globalThis.fetch = async url => {
    const u = new URL(String(url)); calls.push(u);
    if (CAIDA) throw new Error('sin conexión');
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
  const ciudad = (id, name, wikiWord) => ({ id, name, wikiWord });
  const guardado = () => JSON.parse(localStorage.getItem('viajes-citythumbs-v1') || '{}');

  // 1) una sola consulta con el primer título de cada ciudad; las que quedan sin foto prueban con el siguiente
  FOTOS = { 'Eiffel Tower': 'https://img/eiffel.jpg', 'Toledo, Spain': 'https://img/toledo.jpg', 'Nada': null, 'Y': 'https://img/y.jpg' };   // «Y1w» no existe en Wikipedia; «Nada» existe pero sin foto
  const lote = [ciudad('paris', 'París', 'Paris'), ciudad('toledo', 'Toledo', 'Toledo, Spain'), ciudad('x1', 'Nada', 'Nada'), ciudad('y1', 'Y', 'Y1w')];
  const cambio = await P.loadCityThumbs(lote);
  t(cambio === true, 'avisa que aprendió fotos nuevas', cambio);
  t(P.cityThumbOf('paris') === 'https://img/eiffel.jpg' && P.cityThumbOf('toledo') === 'https://img/toledo.jpg', 'cada ciudad queda con la foto de su artículo', [P.cityThumbOf('paris'), P.cityThumbOf('toledo')]);
  t(P.cityThumbOf('y1') === 'https://img/y.jpg', 'si el primer título no existe o no tiene foto, prueba con el siguiente (su palabra de Wikipedia no existe: sale la foto de su nombre)', P.cityThumbOf('y1'));
  t(P.cityThumbOf('x1') === '', 'si ningún título tiene foto queda en «sin foto» (el ícono del lugar)', P.cityThumbOf('x1'));
  t(calls.length === 2 && calls[0].searchParams.get('titles') === 'Eiffel Tower|Toledo, Spain|Nada|Y1w', 'una consulta con el primer título de todas', calls.map(u => u.searchParams.get('titles')));
  t(calls[1] && calls[1].searchParams.get('titles') === 'Y', 'y una segunda solo con el título siguiente de las que no tuvieron foto (las que ya tienen o ya no tienen más títulos no se vuelven a pedir)', calls[1] && calls[1].searchParams.get('titles'));
  t(calls.every(u => u.hostname === 'en.wikipedia.org' && u.searchParams.get('prop') === 'pageimages' && u.searchParams.get('pithumbsize') && +u.searchParams.get('pithumbsize') <= 400), 'pide miniaturas chicas (hasta 400 px) a Wikipedia', calls.map(u => u.searchParams.get('pithumbsize')));
  t(guardado().paris === 'https://img/eiffel.jpg' && guardado().x1 === '', 'queda guardado en el teléfono (también «sin foto»)', guardado());

  // 2) la próxima vez no se pide nada
  const antes = calls.length;
  const otra = await P.loadCityThumbs(lote);
  t(calls.length === antes && otra === false, 'con todo ya sabido no hace ninguna consulta y no avisa cambios', [calls.length - antes, otra]);

  // 3) una redirección (Wikipedia cambia el título): la foto igual llega a su ciudad
  FOTOS = { 'Toledo, Castilla-La Mancha': 'https://img/redir.jpg' }; REDIR = { 'Villa Uno': 'Toledo, Castilla-La Mancha' };
  await P.loadCityThumbs([ciudad('r1', 'Villa', 'Villa Uno')]);
  t(P.cityThumbOf('r1') === 'https://img/redir.jpg', 'sigue las redirecciones de Wikipedia', P.cityThumbOf('r1'));
  REDIR = {};

  // 4) muchas ciudades: tandas de hasta 40 títulos
  FOTOS = {}; for (let i = 0; i < 85; i++) FOTOS['Ciudad ' + i] = 'https://img/c' + i + '.jpg';
  const mil = Array.from({ length: 85 }, (_, i) => ciudad('m' + i, 'Ciudad ' + i, 'Ciudad ' + i));
  const n0 = calls.length;
  await P.loadCityThumbs(mil);
  t(calls.length - n0 === 3 && calls.slice(n0).map(u => u.searchParams.get('titles').split('|').length).join() === '40,40,5', '85 ciudades se piden en 3 consultas (40, 40 y 5)', calls.slice(n0).map(u => u.searchParams.get('titles').split('|').length));
  t(mil.every((c, i) => P.cityThumbOf(c.id) === 'https://img/c' + i + '.jpg'), 'y todas quedan con su foto');

  // 5) sin conexión: no se guarda nada falso y la próxima vez se reintenta
  CAIDA = true; FOTOS = { 'Lejos': 'https://img/lejos.jpg' };
  const n1 = calls.length;
  const caida = await P.loadCityThumbs([ciudad('z1', 'Lejos', 'Lejos')]);
  t(caida === false && P.cityThumbOf('z1') === undefined && guardado().z1 === undefined, 'sin conexión no guarda «sin foto» (todavía no se sabe)', [caida, P.cityThumbOf('z1')]);
  CAIDA = false;
  await P.loadCityThumbs([ciudad('z1', 'Lejos', 'Lejos')]);
  t(calls.length > n1 + 1 && P.cityThumbOf('z1') === 'https://img/lejos.jpg', 'y al volver la conexión lo vuelve a pedir y lo guarda', [calls.length - n1, P.cityThumbOf('z1')]);

  // 6) una consulta que no llega a mitad de camino no deja fotos a medias
  const n2 = calls.length;
  t((await P.loadCityThumbs([])) === false && calls.length === n2, 'una lista vacía no consulta nada');
}

done();
