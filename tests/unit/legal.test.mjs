// v52 · Las páginas públicas dicen la verdad: los servicios nuevos figuran en Privacidad y los créditos que piden
// OpenRouteService, MapTiler y OpenStreetMap figuran en «Acerca de».
import { t, done } from './fakeenv.mjs';
import { readFileSync, readdirSync } from 'node:fs';
const read = p => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const readSafe = p => { try { return read(p); } catch (e) { return ''; } };
const plain = html => html.replace(/<[^>]+>/g, ' ').replace(/&copy;/g, '©').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&laquo;/g, '«').replace(/&raquo;/g, '»').replace(/\s+/g, ' ');

const acerca = read('public/legal/acerca.html'), priv = read('public/legal/privacidad.html');
const A = plain(acerca), P = plain(priv);
const rows = [...priv.matchAll(/<tr>(.*?)<\/tr>/gs)].map(m => [...m[1].matchAll(/<t[dh][^>]*>(.*?)<\/t[dh]>/gs)].map(c => plain(c[1]).trim()));
const rowOf = re => rows.find(r => re.test(r[0]));

// ---------- créditos en «Acerca de» ----------
t(A.includes('© openrouteservice.org by HeiGIT | Map data © OpenStreetMap contributors'), '52: «Acerca de» tiene el crédito exacto que pide OpenRouteService');
t(A.includes('© MapTiler © OpenStreetMap contributors'), '52: «Acerca de» tiene el crédito de MapTiler y OpenStreetMap');
t(/href="https:\/\/openrouteservice\.org\/?"/.test(acerca) && /href="https:\/\/www\.maptiler\.com\/copyright\/?"/.test(acerca) && /href="https:\/\/www\.openstreetmap\.org\/copyright"/.test(acerca), '52: …con enlaces a OpenRouteService, a MapTiler y a OpenStreetMap');
t(/Wikipedia y Wikimedia Commons/.test(A), '52: los créditos que ya estaban (Wikipedia y Wikimedia Commons) siguen');
// v57: los lugares que baja el importador salen de datos abiertos con sus licencias
t(/Wikidata/.test(A) && /CC0/.test(A), '57: «Acerca de» acredita a Wikidata (CC0) como fuente de los lugares', A.slice(A.indexOf('Wikidata') - 80, A.indexOf('Wikidata') + 160));
t(/horarios y entradas[^.]*OpenStreetMap[^.]*ODbL/.test(A), '57: …y que algunos horarios y entradas vienen de OpenStreetMap, con su licencia (ODbL)');
t(/href="https:\/\/www\.wikidata\.org\/?"/.test(acerca), '57: …con enlace a Wikidata');

// v56: la política dice lo que de verdad pasa con los datos (auditoría, incidencias 46 y 65)
// ---------- servicios en Privacidad ----------
const sb = rowOf(/Supabase/), mt = rowOf(/MapTiler/), osrm = rowOf(/routing\.openstreetmap\.de/), nom = rowOf(/Nominatim/);
t(sb && /OpenRouteService/.test(sb[0] + sb[1] + sb[2]) && /recorridos a pie/i.test(sb[1]), '52: la tabla de servicios incluye Supabase / OpenRouteService para los recorridos a pie', sb);
t(sb && /Belanco no guarda los puntos del recorrido/.test(sb[2]), '65: …y aclara que Belanco no guarda los puntos del recorrido', sb && sb[2]);
t(sb && !/ni (los puntos ni )?tu IP/.test(sb[2]) && !/Belanco no guarda[^.]*\bIP\b/.test(sb[2]), '65: …y YA NO afirma que Belanco no guarda tu IP (Supabase la registra: se dice más abajo)', sb && sb[2]);
t(sb && /registros? t[eé]cnicos? de cada pedido/i.test(sb[2]) && /\bIP\b/.test(sb[2]) && /ubicaci[oó]n aproximada/i.test(sb[2]) && /navegador/i.test(sb[2]) && /pol[ií]tica/i.test(sb[2]), '65: …y dice que Supabase lleva registros técnicos de cada pedido (tu IP, tu ubicación aproximada y datos del navegador) según su propia política', sb && sb[2]);
t(sb && /en memoria/i.test(sb[2]) && /(un|1) minuto/i.test(sb[2]) && /limit/i.test(sb[2]), '65: …y que la función usa tu IP solo en memoria, cerca de un minuto, para limitar la cantidad de pedidos', sb && sb[2]);
t(sb && /OpenRouteService no (recibe|ve)[^.]*\bIP\b/i.test(sb[2]), '52: …y que OpenRouteService no ve tu IP', sb && sb[2]);
t(sb && /HeiGIT/.test(sb[0] + sb[2]), '53: …y nombra a HeiGIT, que opera OpenRouteService (su dirección ahora es api.heigit.org)', sb);
t(sb && /OpenRouteService[^.]*puede conservar[^<]*pol[ií]tica/i.test(sb[2]), '53: …y avisa que OpenRouteService puede conservar datos de los pedidos según su propia política (Belanco no puede asegurar lo contrario)', sb && sb[2]);
t(mt && /direcciones/i.test(mt[1]) && /texto que escrib/i.test(mt[2]), '52: MapTiler figura para la búsqueda de direcciones y dice qué recibe (el texto que escribís)', mt);
t(osrm && /respaldo/i.test(osrm[1]) && /coordenadas/i.test(osrm[2]), '52: routing.openstreetmap.de figura como respaldo de los recorridos', osrm);
t(nom && /respaldo/i.test(nom[1]) && /texto que escrib/i.test(nom[2]), '52: Nominatim figura como respaldo de la búsqueda de direcciones', nom);
t(!/Cada uno recibe tu dirección IP/.test(P), '52: la introducción ya no afirma que cada servicio recibe tu IP (a OpenRouteService no le llega)');
t(/OpenFreeMap/.test(P) && /Wikipedia y Wikimedia Commons/.test(P) && /Frankfurter/.test(P) && /GitHub Pages/.test(P), '52: los servicios de antes siguen en la tabla');
// unpkg.com figuraba en la tabla pero la librería del mapa viene dentro de la app desde hace varias versiones
const SRC = ['src/main.js', 'src/config.js', 'src/map.js', 'public/sw.js', 'docs/index.html'].map(readSafe).join('\n');
t(SRC.length > 1000 && !/unpkg/i.test(SRC), '65: (control) el código y la página principal no usan unpkg.com', SRC.length);
t(!/unpkg/i.test(P) && !rowOf(/unpkg/i), '65: unpkg.com ya no figura en la política (la librería del mapa viene dentro de la app)');

// la introducción no dice que Belanco no tiene ningún servidor: hay una función propia para los recorridos (que no guarda los puntos)
t(!/ni un servidor propio que reciba tus datos/.test(P) && /ni guardamos tus viajes en ning[uú]n servidor propio/.test(P) && /funci[oó]n nuestra/.test(P), '65: la introducción dice que los viajes no se guardan en ningún servidor propio y que para los recorridos a pie se usa una función nuestra', P.slice(P.indexOf('Belanco te ayuda'), P.indexOf('Belanco te ayuda') + 400));
t(/Última actualización: 11 de diciembre de 2026/.test(P), '65: la fecha de última actualización de la página (la que se ve sin JavaScript) es la de este cambio', P.slice(P.indexOf('Última actualización'), P.indexOf('Última actualización') + 60));
// lo que queda guardado en el dispositivo, también las rutas calculadas
const s2 = P.slice(P.indexOf('2. Qué datos tiene la app'), P.indexOf('3. Tu ubicación'));
t(s2.length > 500, '65: (control) se encontró la sección 2 de la política', s2.length);
t(/rutas a pie/i.test(s2) && /180 d[ií]as/.test(s2) && /Borrar mapa y fotos guardados/.test(s2), '65: la sección 2 dice que las rutas a pie calculadas quedan guardadas en el dispositivo (hasta 180 días) y cómo borrarlas', s2.slice(s2.indexOf('Uso sin conexión'), s2.indexOf('Uso sin conexión') + 700));

// ---------- ningún servicio nuevo sin explicar ----------
// Se leen las direcciones a las que llama el código (cliente y función) y cada una tiene que figurar en Privacidad.
const EXPLAIN = { 'api.maptiler.com': /MapTiler/, 'nominatim.openstreetmap.org': /Nominatim/, 'routing.openstreetmap.de': /routing\.openstreetmap\.de/, 'supabase.co': /Supabase/, 'api.heigit.org': /HeiGIT/ };   // OpenRouteService atiende en api.heigit.org: Privacidad nombra a HeiGIT, que lo opera
const hosts = new Set();
for (const f of ['src/config.js', 'src/lib/routing.js', 'src/lib/walkfn.js', 'src/lib/search.js', 'supabase/functions/walk-route/handler.js']) {   // search.js: MapTiler y Nominatim viven ahí desde la v55
  for (const m of read(f).matchAll(/https?:\/\/([a-z0-9][a-z0-9.-]*\.[a-z]{2,})/gi)) hosts.add(m[1].toLowerCase());
}
const own = h => h === 'belanco.app' || h.endsWith('.belanco.app') || h === 'francozefferino.github.io' || h === 'localhost';
const missing = [...hosts].filter(h => !own(h) && !Object.entries(EXPLAIN).some(([k, re]) => (h === k || h.endsWith('.' + k)) && re.test(P)));
t(hosts.has('api.maptiler.com') && hosts.has('nominatim.openstreetmap.org'), '65: (control) la prueba ve las direcciones de la búsqueda de direcciones (MapTiler y Nominatim)', [...hosts]);
t(hosts.size >= 4 && missing.length === 0, '52: cada dirección a la que llama el código (cliente y función) está explicada en la política de privacidad', { hosts: [...hosts], missing });

// ---------- y al revés: nada figura en la tabla si el código ya no lo usa ----------
const walk = dir => readdirSync(new URL('../../' + dir, import.meta.url), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(dir + '/' + e.name) : /\.(js|mjs)$/.test(e.name) ? [dir + '/' + e.name] : []);
const CODE = [...walk('src'), 'supabase/functions/walk-route/handler.js', 'public/sw.js'].map(readSafe).join('\n');
const RULES = [[/GitHub Pages/, null], [/OpenFreeMap/, /openfreemap\.org/], [/Supabase/, /supabase\.co/], [/routing\.openstreetmap\.de/, /routing\.openstreetmap\.de/], [/MapTiler/, /api\.maptiler\.com/], [/Nominatim/, /nominatim\.openstreetmap\.org/],
  [/Wikipedia/, /wikipedia\.org/], [/Google Maps/, /google\.com\/maps/], [/Frankfurter/, /frankfurter/]];   // GitHub Pages es donde se aloja la app: no se llama desde el código
const tbl = rows.filter(r => r.length === 3 && r[0] !== 'Servicio');
const sinRegla = tbl.filter(r => !RULES.some(([re]) => re.test(r[0]))).map(r => r[0]);
const sobran = tbl.filter(r => { const rule = RULES.find(([re]) => re.test(r[0])); return rule && rule[1] && !rule[1].test(CODE); }).map(r => r[0]);
t(tbl.length >= 8, '65: (control) se leyeron las filas de la tabla de servicios', tbl.length);
t(sinRegla.length === 0, '65: cada servicio de la tabla tiene su regla de control (si se suma uno, se suma acá también)', sinRegla);
t(sobran.length === 0, '65: cada servicio de la tabla lo usa el código de verdad (ninguno quedó de adorno)', sobran);

done();
