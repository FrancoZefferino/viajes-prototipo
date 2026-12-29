// v58.62 · Crear el viaje, pantallas nuevas (dibujos de Franco del 29/12/2026): banderas rectas, 6 destacados, textos, fechas largas,
// días sin destino entre dos ciudades, el título del viaje y el buscador de un país que también encuentra ciudades de otros países.
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const { CITIES } = await import('../../src/data/cities.js');
const C = await import('../../src/lib/countries.js');
const T = await import('../../src/lib/trip.js');
const raiz = new URL('../..', import.meta.url).pathname;
const names = l => l.map(e => e.name);

// ---- banderas rectas: un dibujo por país, dentro de la app (sin emoji y sin pedir nada a internet)
const { BANDERAS } = await import('../../src/data/banderas.js').catch(() => ({ BANDERAS: null }));
t(BANDERAS && typeof BANDERAS === 'object', 'existe src/data/banderas.js con los dibujos de las banderas');
const B = BANDERAS || {};
const entries = C.countryEntries(CITIES).filter(e => e.ready > 0);
t(entries.length === 40 && entries.every(e => Array.isArray(B[e.cc])), 'los 40 países con ciudades tienen su bandera', entries.filter(e => !B[e.cc]).map(e => e.name));
t(Object.keys(B).length === entries.length && Object.keys(B).every(cc => entries.some(e => e.cc === cc)), 'y no hay banderas de más (cada dibujo es de un país del catálogo)', Object.keys(B).filter(cc => !entries.some(e => e.cc === cc)));
const forma = Object.entries(B).filter(([, v]) => { const [x, y, w, h] = String(v[0]).split(' ').map(Number); return !(x === 0 && y === 0 && Math.abs(w / h - 1.5) < 0.01); }).map(([k]) => k);
t(Object.keys(B).length > 0 && forma.length === 0, 'todas son rectas y de la misma forma: 3 de ancho por 2 de alto', forma);
const raras = Object.entries(B).filter(([, v]) => /<(?!\/?(?:path|g|circle|rect|polygon|ellipse)\b)|\b(?:id|style|class|href|on[a-z]+)\s*=|url\(|<script/i.test(v[1]) || !/^<[\s\S]+>$/.test(v[1])).map(([k]) => k);
t(Object.keys(B).length > 0 && raras.length === 0, 'cada dibujo trae solo figuras de color liso (nada que cargue otra cosa ni choque entre banderas)', raras);
let control = '';
try { control = execFileSync('node', [raiz + 'scripts/banderas/generar.mjs', '--control'], { encoding: 'utf8' }); } catch (e) { control = 'ERROR ' + (e.stderr || e.message); }
t(/al día/.test(control), 'banderas.js es exactamente lo que arma scripts/banderas/generar.mjs (no se tocó a mano)', control.slice(0, 160));
t(readdirSync(raiz + 'scripts/banderas/svg').length === 40 && /MIT License/.test(readFileSync(raiz + 'scripts/banderas/LICENCIA-country-flag-icons.txt', 'utf8')), 'los 40 archivos de origen y su licencia (MIT) están en scripts/banderas');
const total = JSON.stringify(B).length;
t(total > 5000 && total < 30000, 'las 40 banderas pesan menos de 30 KB en total', total);

// la bandera lista para poner en la pantalla
const fs = C.flagSvg || (() => null);
t(typeof C.flagSvg === 'function', 'existe flagSvg (la bandera recta de un país, lista para dibujar)');
t(/^<svg class="bandera" viewBox="0 0 [0-9.]+ [0-9.]+" aria-hidden="true" focusable="false">.+<\/svg>$/.test(fs('it') || ''), 'it → un dibujo con su clase y escondido para el lector de pantalla (el nombre del país ya está escrito al lado)', (fs('it') || '').slice(0, 90));
t(fs('IT') === fs('it') && fs('gb') !== fs('it') && (fs('xk') || '').includes('<path'), 'también en mayúsculas; cada país, la suya (gb, xk)');
t(['', null, undefined, 'e', 'esp', 'zz', '1a', 'constructor', 'toString', '__proto__'].every(x => fs(x) === ''), 'sin un código conocido no hay bandera (no inventa nada)');
t(entries.every(e => fs(e.cc).length > 100), 'cada país del catálogo tiene su bandera lista');
t(C.flagOf === undefined, 'la bandera de emoji (flagOf) ya no existe: en el iPhone se veía ondulada y en Windows, como dos letras');

// ---- destacados: 6 (pedido de Franco: «pasar de 4 a 6»; con Portugal en lugar de Austria)
const todos = C.countryEntries(CITIES);
t(JSON.stringify(names(C.featuredCountries(todos))) === JSON.stringify(['España', 'Italia', 'Francia', 'Portugal', 'Reino Unido', 'Alemania']), 'destacados: España, Italia, Francia, Portugal, Reino Unido y Alemania', names(C.featuredCountries(todos)));
t(C.featuredCountries(todos, 4).length === 4, 'se sigue pudiendo pedir otra cantidad');

// ---- los títulos de la pantalla de elegir destino
t(C.pickTitle({}) === 'Elegí tus destinos' && C.pickTitle() === 'Elegí tus destinos', 'viaje nuevo: «Elegí tus destinos»', C.pickTitle({}));
t(C.pickTitle({ adding: true }) === 'Elegí otro destino', 'agregar otra ciudad: «Elegí otro destino»', C.pickTitle({ adding: true }));
t(C.pickTitle({ explore: true }) === '¿Qué ciudad querés explorar?', 'explorar desde el mapa: sigue «¿Qué ciudad querés explorar?»', C.pickTitle({ explore: true }));

// ---- el buscador de un país también encuentra ciudades de otros países (se abre directo en un país: no puede decir «no la encontramos» si está en otro)
const todas = typeof C.searchCitiesAll === 'function' ? C.searchCitiesAll : () => ({ propias: [], otras: [] });
t(typeof C.searchCitiesAll === 'function', 'existe searchCitiesAll (las del país y, aparte, las de otros países)');
let r = todas('', 'Italia', CITIES);
t(r.propias.length === 31 && r.propias[0].name === 'Roma' && r.otras.length === 0, 'sin texto: las 31 de Italia en el orden de siempre, y nada de otros países', [r.propias.length, r.otras.length]);
r = todas('pal', 'Italia', CITIES);
t(names(r.propias).join() === 'Palermo' && names(r.otras).join() === 'Palma de Mallorca', '«pal» en Italia: primero Palermo (Italia) y aparte Palma de Mallorca (España)', [names(r.propias), names(r.otras)]);
r = todas('tur', 'Italia', CITIES);
t(names(r.propias).join() === 'Turín' && names(r.otras).join() === 'Turku', '«tur» en Italia: Turín arriba y Turku (Finlandia) aparte', [names(r.propias), names(r.otras)]);
r = todas('paris', 'Italia', CITIES);
t(r.propias.length === 0 && names(r.otras).join() === 'París', '«paris» en Italia: no hay en Italia, pero aparece París en otros países', [names(r.propias), names(r.otras)]);
r = todas('rom', 'Bélgica', CITIES);
t(r.propias.length === 0 && names(r.otras)[0] === 'Roma', '«rom» en Bélgica: Roma aparece entre las de otros países', names(r.otras));
r = todas('zzzz', 'Italia', CITIES);
t(r.propias.length === 0 && r.otras.length === 0, 'lo que no existe no aparece en ningún lado');
r = todas('b', 'España', CITIES);
t(r.propias.every(c => c.country === 'España') && r.otras.every(c => c.country !== 'España' && c.ready) && names(r.propias).includes('Barcelona') && names(r.otras).includes('Berlín'), 'cada ciudad sale en un solo grupo: las de España arriba, las demás abajo (solo ciudades listas)');
const paisDe = r.otras.map(c => c.country), orden = names(C.orderCountries([...new Set(paisDe)].map(n => ({ name: n }))));
t(JSON.stringify([...new Set(paisDe)]) === JSON.stringify(orden), 'las de otros países van agrupadas por país, del más al menos visitado', [...new Set(paisDe)].slice(0, 6));
t(JSON.stringify(names(todas('mad', 'España', CITIES).propias)) === JSON.stringify(names(C.searchCitiesIn('mad', 'España', CITIES))), 'las del país son las mismas que ya encontraba searchCitiesIn');

// ---- fechas escritas en largo («5–8 de enero»)
const fl = T.fmtRangeLong || (() => '');
t(fl({ start: '2027-01-05', end: '2027-01-08' }) === '5–8 de enero', 'mismo mes: «5–8 de enero»', fl({ start: '2027-01-05', end: '2027-01-08' }));
t(fl({ start: '2027-01-05', end: '2027-01-05' }) === '5 de enero', 'un solo día: «5 de enero»', fl({ start: '2027-01-05', end: '2027-01-05' }));
t(fl({ start: '2027-01-28', end: '2027-02-03' }) === '28 de enero – 3 de febrero', 'dos meses: «28 de enero – 3 de febrero»', fl({ start: '2027-01-28', end: '2027-02-03' }));
t(fl({ start: '2026-12-30', end: '2027-01-02' }) === '30 de diciembre de 2026 – 2 de enero de 2027', 'dos años: se dice el año de cada uno', fl({ start: '2026-12-30', end: '2027-01-02' }));
t(fl({ start: '2027-09-01', end: '2027-09-30' }) === '1–30 de septiembre' && fl({ start: '2027-03-31', end: '2027-04-01' }) === '31 de marzo – 1 de abril', 'septiembre, marzo y abril bien escritos');

// ---- el resumen de «Revisá tu viaje»: «5–13 de enero · 9 días · 2 ciudades»
const leg = (id, city, start, end) => ({ id, city, start, end, hotel: null });
const sp = T.tripSpan || (() => ({}));
let s = sp([leg('a', 'madrid', '2027-01-05', '2027-01-08'), leg('b', 'barcelona', '2027-01-09', '2027-01-13')]);
t(s.start === '2027-01-05' && s.end === '2027-01-13' && s.days === 9 && s.cities === 2, 'Madrid 5–8 y Barcelona 9–13: del 5 al 13, 9 días, 2 ciudades', s);
s = sp([leg('b', 'barcelona', '2027-01-09', '2027-01-13'), leg('a', 'madrid', '2027-01-05', '2027-01-09')]);
t(s.start === '2027-01-05' && s.end === '2027-01-13' && s.days === 9 && s.cities === 2, 'da igual el orden, y el día compartido se cuenta una sola vez', s);
s = sp([leg('a', 'roma', '2027-01-05', '2027-01-07'), leg('b', 'florencia', '2027-01-07', '2027-01-09'), leg('c', 'roma', '2027-01-09', '2027-01-10')]);
t(s.days === 6 && s.cities === 2, 'volver a una ciudad no la cuenta dos veces (Roma, Florencia, Roma = 2 ciudades)', s);
s = sp([leg('a', 'roma', '2027-01-05', '2027-01-09')]);
t(s.days === 5 && s.cities === 1, 'una sola ciudad: 5 días, 1 ciudad', s);

// ---- días sin destino entre dos ciudades (no es un error: puede ir a un pueblo que la app no tiene)
const gaps = T.tripGaps || (() => null);
let g = gaps([leg('a', 'madrid', '2027-01-05', '2027-01-08'), leg('b', 'barcelona', '2027-01-11', '2027-01-15')]);
t(Array.isArray(g) && g.length === 1 && g[0].after === 'a' && g[0].before === 'b' && g[0].start === '2027-01-09' && g[0].end === '2027-01-10' && g[0].days === 2, 'Madrid hasta el 8 y Barcelona desde el 11: 2 días sin destino (9 y 10)', g);
g = gaps([leg('a', 'madrid', '2027-01-05', '2027-01-08'), leg('b', 'barcelona', '2027-01-09', '2027-01-13')]);
t(Array.isArray(g) && g.length === 0, 'días seguidos (8 y 9): no hay hueco', g);
g = gaps([leg('a', 'madrid', '2027-01-05', '2027-01-08'), leg('b', 'barcelona', '2027-01-08', '2027-01-13')]);
t(Array.isArray(g) && g.length === 0, 'el día del cambio compartido: no hay hueco', g);
g = gaps([leg('b', 'barcelona', '2027-01-10', '2027-01-13'), leg('a', 'madrid', '2027-01-05', '2027-01-08')]);
t(Array.isArray(g) && g.length === 1 && g[0].after === 'a' && g[0].days === 1 && g[0].start === '2027-01-09' && g[0].end === '2027-01-09', 'un solo día libre, con las ciudades en cualquier orden', g);
g = gaps([leg('a', 'roma', '2027-01-28', '2027-01-30'), leg('b', 'paris', '2027-02-03', '2027-02-05'), leg('c', 'londres', '2027-02-05', '2027-02-08'), leg('d', 'berlin', '2027-02-12', '2027-02-14')]);
t(Array.isArray(g) && g.length === 2 && g[0].days === 3 && g[0].start === '2027-01-31' && g[0].end === '2027-02-02' && g[1].after === 'c' && g[1].days === 3, 'varios huecos, también al cambiar de mes', g);
t(Array.isArray(gaps([leg('a', 'roma', '2027-01-05', '2027-01-09')])) && gaps([leg('a', 'roma', '2027-01-05', '2027-01-09')]).length === 0 && gaps([]).length === 0, 'con una ciudad o ninguna no hay huecos');
const antes = [leg('b', 'barcelona', '2027-01-10', '2027-01-13'), leg('a', 'madrid', '2027-01-05', '2027-01-08')];
gaps(antes); sp(antes);
t(antes[0].id === 'b', 'ninguna de las dos funciones cambia la lista que recibe');

// ---- el título del viaje en Inicio: «Roma, Italia» · «Roma y Florencia» · «Roma, Florencia y Venecia» · «Roma y 3 ciudades más»
const tt = T.citiesTitle || (() => '');
t(tt(['Roma'], 'Italia') === 'Roma, Italia', 'una ciudad: con su país', tt(['Roma'], 'Italia'));
t(tt(['Roma']) === 'Roma', 'una ciudad sin país conocido: solo la ciudad', tt(['Roma']));
t(tt(['Roma', 'Florencia'], 'Italia') === 'Roma y Florencia', 'dos ciudades', tt(['Roma', 'Florencia'], 'Italia'));
t(tt(['Roma', 'Florencia', 'Venecia'], 'Italia') === 'Roma, Florencia y Venecia', 'tres ciudades', tt(['Roma', 'Florencia', 'Venecia'], 'Italia'));
t(tt(['Roma', 'Florencia', 'Venecia', 'Milán'], 'Italia') === 'Roma y 3 ciudades más', 'cuatro o más: «Roma y 3 ciudades más»', tt(['Roma', 'Florencia', 'Venecia', 'Milán'], 'Italia'));
t(tt(['Roma', 'Florencia', 'Roma'], 'Italia') === 'Roma y Florencia', 'una ciudad repetida se nombra una sola vez', tt(['Roma', 'Florencia', 'Roma'], 'Italia'));
t(tt(['Madrid', 'Oviedo']) === 'Madrid y Oviedo' && tt(['Madrid', 'Ibiza']) === 'Madrid e Ibiza', '«e» delante de un nombre que empieza con «i»', [tt(['Madrid', 'Oviedo']), tt(['Madrid', 'Ibiza'])]);

// ---- el calendario de una ciudad nueva que va en un hueco abre en el mes de esos días
const HOY = '2026-12-29';
t(T.calendarRef({ legs: [leg('a', 'madrid', '2027-01-05', '2027-01-08'), leg('b', 'barcelona', '2027-03-11', '2027-03-15')], today: HOY, ref: '2027-01-09' }) === '2027-01-09', 'al agregar un destino en un hueco, abre en el mes del hueco (no en el de la última ciudad)');
t(T.calendarRef({ legs: [leg('a', 'madrid', '2027-01-05', '2027-01-08')], today: HOY }) === '2027-01-08', 'sin hueco: sigue abriendo en el mes en que salís de la última ciudad');
t(T.calendarRef({ today: HOY, ref: '2026-11-02' }) === HOY, 'un hueco que ya pasó: abre en hoy');
t(T.calendarRef({ s: '2027-02-10', legs: [], today: HOY, ref: '2027-01-09' }) === '2027-02-10', 'al cambiar fechas ya cargadas manda la llegada, como siempre');

// ---- créditos: la foto de Inicio y las banderas son de otros; se dice de quién, con qué licencia y qué se les cambió («Acerca de», ancla #fotos)
{
  const { readFileSync, statSync } = await import('node:fs');
  const lee = p => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
  const acerca = lee('public/legal/acerca.html'), main = lee('src/main.js');
  const plano = acerca.replace(/<[^>]+>/g, ' ').replace(/&laquo;/g, '«').replace(/&raquo;/g, '»').replace(/\s+/g, ' ');
  const bloque = (acerca.match(/<h2 id="fotos">[\s\S]*?(?=<h2[ >])/) || [''])[0];
  t(bloque.length > 0, '«Acerca de» tiene el apartado de fotos y banderas (ancla #fotos)');
  t(/href="https:\/\/commons\.wikimedia\.org\/wiki\/File:Colosseum_and_Arch_of_Constantine_seen_from_Palatine\.jpg"/.test(bloque), 'la foto de Inicio: enlace a su página en Wikimedia Commons');
  t(/Livioandronico2013/.test(bloque) && /CC BY-SA 4\.0/.test(bloque) && /href="https:\/\/creativecommons\.org\/licenses\/by-sa\/4\.0\/[^"]*"/.test(bloque), '…con su autor y su licencia (CC BY-SA 4.0, con enlace)');
  t(/recort/i.test(bloque) && /misma licencia/i.test(bloque), '…dice que se recortó y que esa versión va con la misma licencia');
  t(/country-flag-icons/.test(bloque) && /MIT/.test(bloque), 'las banderas: country-flag-icons, licencia MIT');
  // (revisión independiente) la licencia MIT pide que el aviso de derechos y su texto vayan con las copias: se publica el texto y «Acerca de» lo enlaza
  const lic = (() => { try { return lee('public/legal/licencia-banderas.txt'); } catch (e) { return ''; } })();
  t(/Copyright \(c\) 2020/.test(lic) && /Permission is hereby granted/.test(lic) && lic === lee('scripts/banderas/LICENCIA-country-flag-icons.txt'), '…el texto de esa licencia se publica con la app (igual al que está junto a los dibujos)');
  t(/href="licencia-banderas\.txt"/.test(bloque) && /2020/.test(bloque), '…y «Acerca de» nombra el año del aviso y enlaza el texto');
  t(/Livioandronico2013 · CC BY-SA 4\.0/.test(main) && /href="legal\/acerca\.html#fotos"/.test(main), 'en la app, el crédito de la foto nombra al autor y la licencia y lleva a ese apartado');
  t(/Fotos: Wikipedia y Wikimedia Commons/.test(plano), '(control) sigue el crédito general de las fotos');
  const peso = statSync(new URL('../../public/inicio-coliseo.webp', import.meta.url)).size;
  t(peso > 20000 && peso < 160000, 'la foto de Inicio va dentro de la app y es liviana (menos de 160 KB)', peso);
  t(/'inicio-coliseo\.webp'/.test(lee('scripts/build-docs.mjs')), '…y está en la lista de lo que se guarda para usar sin conexión');
}

done();
