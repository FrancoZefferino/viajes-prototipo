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
// v58.21: los paseos a pie recomendados (recorrido trazado sobre OpenStreetMap; Wikivoyage es referencia, no texto copiado) y la cobertura real del catálogo
t(/Paseos a pie recomendados:[^.]*recorridos trazados sobre datos de OpenStreetMap[^.]*ODbL[^.]*Wikivoyage[^.]*referencia/.test(A), '58.21: «Acerca de» acredita los paseos a pie recomendados: recorridos trazados sobre datos de OpenStreetMap (ODbL), con Wikivoyage como referencia', A.slice(A.indexOf('Paseos a pie recomendados'), A.indexOf('Paseos a pie recomendados') + 260));
t(/href="https:\/\/www\.wikivoyage\.org\/?"/.test(acerca), '58.21: …con enlace a Wikivoyage');
const CAT = JSON.parse(read('tests/support/catalogo.json'));
t(CAT.ciudades >= 250 && CAT.paises >= 40 && A.includes(`Hoy cubre ${CAT.ciudades} ciudades de ${CAT.paises} países.`), `58.21: «Acerca de» dice la cobertura real del catálogo (${CAT.ciudades} ciudades de ${CAT.paises} países)`, A.slice(A.indexOf('Estado'), A.indexOf('Estado') + 200));
t(!/Hoy cubre París/.test(A) && !/Praga y Viena/.test(A), '58.21: …y ya no dice que cubre solo las 11 ciudades del principio');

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
t(!/ni un servidor propio que reciba tus datos/.test(P) && /no guardamos tus viajes en ning[uú]n servidor propio/.test(P) && /funci[oó]n nuestra/.test(P), '65: la introducción dice que (por ahora) los viajes no se guardan en ningún servidor propio y que para los recorridos a pie se usa una función nuestra', P.slice(P.indexOf('Belanco te ayuda'), P.indexOf('Belanco te ayuda') + 500));
t(/Última actualización: 12 de diciembre de 2026/.test(P), '65: la fecha de última actualización de la página (la que se ve sin JavaScript) es la de este cambio', P.slice(P.indexOf('Última actualización'), P.indexOf('Última actualización') + 60));
t(/actualizado: '12 de diciembre de 2026'/.test(read('public/legal/datos.js')), '58: …y la de datos.js (la que se ve con JavaScript) es la misma');
// lo que queda guardado en el dispositivo, también las rutas calculadas
const s2 = P.slice(P.indexOf('2. Qué datos tiene la app'), P.indexOf('3. Tu cuenta'));
t(s2.length > 500, '65: (control) se encontró la sección 2 de la política', s2.length);
t(/rutas a pie/i.test(s2) && /180 d[ií]as/.test(s2) && /Borrar mapa y fotos guardados/.test(s2), '65: la sección 2 dice que las rutas a pie calculadas quedan guardadas en el dispositivo (hasta 180 días) y cómo borrarlas', s2.slice(s2.indexOf('Uso sin conexión'), s2.indexOf('Uso sin conexión') + 700));

// ---------- v58 · cuentas: la política, los términos y «Acerca de» dicen la verdad ----------
const T = plain(read('public/legal/terminos.html'));
const lead = P.slice(P.indexOf('Belanco te ayuda'), P.indexOf('1. Quién es responsable'));
const s3 = P.slice(P.indexOf('3. Tu cuenta'), P.indexOf('4. Tu ubicación'));
const s9 = P.slice(P.indexOf('9. Tus derechos'), P.indexOf('10. Cambios'));
const s10 = P.slice(P.indexOf('10. Cambios'), P.indexOf('11. Contacto'));
t(!/no tenemos cuentas de usuario/i.test(P) && !/No hay cuentas/i.test(A) && !/No pedimos nombre, correo/.test(P), '58: ni la política ni «Acerca de» dicen ya que no hay cuentas ni que no se pide el correo', [P.includes('no tenemos cuentas de usuario'), A.includes('No hay cuentas')]);
t(lead.length > 200 && /sin cuenta/i.test(lead) && /nombre/.test(lead) && /correo/.test(lead) && /contraseña/.test(lead), '58: la introducción dice que se puede usar sin cuenta y que con una cuenta se guardan el nombre, el correo y la contraseña', lead);
t(/solo en tu (propio )?dispositivo/.test(lead), '58: …y que los viajes, por ahora, siguen solo en el dispositivo', lead);
t(s3.length > 900, '58: (control) existe la sección «3. Tu cuenta»', s3.length);
t(/sin cuenta/i.test(s3) && /nombre/.test(s3) && /correo/.test(s3) && /c[oó]digo/.test(s3), '58: la sección de la cuenta dice qué se pide (nombre y correo), para qué sirve el correo (los códigos) y que se puede explorar sin cuenta', s3);
t(/contraseña[^.]*cifrad/i.test(s3) && /no[^.]*en texto/i.test(s3), '58: …y que la contraseña se guarda solo cifrada, nunca en texto', s3);
t(/\bIP\b/.test(s3) && /navegador/.test(s3) && /ingreso/.test(s3), '58: …y que el servicio de cuentas registra de cada ingreso la IP y datos del navegador', s3);
t(/S[aã]o Paulo/.test(s3) && /Brasil/.test(s3) && /Supabase/.test(s3), '58: …y dónde se guardan los datos de la cuenta (Supabase, en São Paulo, Brasil)', s3);
t(/sesi[oó]n/.test(s3) && /tu dispositivo/.test(s3) && /no tu contraseña/.test(s3), '58: …y que, para mantenerte ingresado, el navegador guarda una sesión (no tu contraseña) en el dispositivo', s3);
t(/por ahora/i.test(s3) && /viajes/.test(s3) && /solo en tu dispositivo/.test(s3) && /actualizamos esta pol[ií]tica/.test(s3), '58: …y que por ahora los viajes no se guardan en la cuenta, y que se avisa en esta política antes de que eso cambie', s3);
t(/eliminar tu cuenta/i.test(s3) && /para siempre/.test(s3) && /pedimos tu contraseña/.test(s3) && /no se borran/.test(s3) && /cerrar la sesi[oó]n/.test(s3), '58: …y cómo se cierra la sesión y se elimina la cuenta (con la contraseña, para siempre, sin tocar lo que hay en el dispositivo)', s3);
t(/registros t[eé]cnicos/.test(s3) && /pol[ií]tica/.test(s3), '58: …y que los registros técnicos del proveedor pueden quedar un tiempo según su política', s3);
const cu = rowOf(/Supabase \(cuentas\)/);
t(cu && /cuenta/i.test(cu[1]) && /c[oó]digos?/.test(cu[1]) && /nombre/.test(cu[2]) && /correo/.test(cu[2]) && /contraseña/.test(cu[2]) && /cifrad/.test(cu[2]) && /\bIP\b/.test(cu[2]) && /sin cuenta/.test(cu[2]), '58: la tabla de servicios tiene la fila «Supabase (cuentas)», con lo que recibe y que sin cuenta la app no se conecta', cu);
t(rowOf(/Supabase/) && /OpenRouteService/.test(rowOf(/Supabase/)[0]), '58: (control) la primera fila de Supabase sigue siendo la de los recorridos a pie');
t(/eliminar (tu )?cuenta/i.test(s9) && /Perfil/.test(s9), '58: «Tus derechos» dice dónde se elimina la cuenta', s9);
t(/viajes/.test(s10) && /tu cuenta/.test(s10) && /antes de que/.test(s10), '58: «Cambios» promete avisar antes de que los viajes empiecen a guardarse en la cuenta', s10);
t(/Tu cuenta\./.test(T) && /contraseña/.test(T) && /eliminar la cuenta/.test(T) && /suspender/.test(T), '58: los términos tienen la cláusula de la cuenta (cuidar la contraseña, eliminarla cuando quieras, suspensión por abuso)', T.slice(T.indexOf('Tu cuenta.') - 20, T.indexOf('Tu cuenta.') + 400));
t(/sin cuenta/.test(A) && /nombre/.test(A) && /correo/.test(A), '58: «Acerca de» dice que se puede usar sin cuenta y qué se guarda si creás una', A.slice(A.indexOf('Tu privacidad'), A.indexOf('Tu privacidad') + 500));
t(/Última actualización: 12 de diciembre de 2026/.test(T), '58: los términos también tienen la fecha de este cambio', T.slice(T.indexOf('Última actualización'), T.indexOf('Última actualización') + 60));

// ---------- ningún servicio nuevo sin explicar ----------
// Se leen las direcciones a las que llama el código (cliente y función) y cada una tiene que figurar en Privacidad.
const EXPLAIN = { 'api.maptiler.com': /MapTiler/, 'nominatim.openstreetmap.org': /Nominatim/, 'routing.openstreetmap.de': /routing\.openstreetmap\.de/, 'supabase.co': /Supabase/, 'api.heigit.org': /HeiGIT/ };   // OpenRouteService atiende en api.heigit.org: Privacidad nombra a HeiGIT, que lo opera
const hosts = new Set();
for (const f of ['src/config.js', 'src/lib/routing.js', 'src/lib/walkfn.js', 'src/lib/search.js', 'src/lib/auth.js', 'src/authui.js', 'supabase/functions/walk-route/handler.js', 'supabase/functions/delete-account/handler.js']) {   // search.js: MapTiler y Nominatim viven ahí desde la v55
  for (const m of read(f).matchAll(/https?:\/\/([a-z0-9][a-z0-9.-]*\.[a-z]{2,})/gi)) hosts.add(m[1].toLowerCase());
}
const own = h => h === 'belanco.app' || h.endsWith('.belanco.app') || h === 'francozefferino.github.io' || h === 'localhost';
const missing = [...hosts].filter(h => !own(h) && !Object.entries(EXPLAIN).some(([k, re]) => (h === k || h.endsWith('.' + k)) && re.test(P)));
t(hosts.has('api.maptiler.com') && hosts.has('nominatim.openstreetmap.org'), '65: (control) la prueba ve las direcciones de la búsqueda de direcciones (MapTiler y Nominatim)', [...hosts]);
t(hosts.size >= 4 && missing.length === 0, '52: cada dirección a la que llama el código (cliente y función) está explicada en la política de privacidad', { hosts: [...hosts], missing });

// ---------- y al revés: nada figura en la tabla si el código ya no lo usa ----------
const walk = dir => readdirSync(new URL('../../' + dir, import.meta.url), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(dir + '/' + e.name) : /\.(js|mjs)$/.test(e.name) ? [dir + '/' + e.name] : []);
const CODE = [...walk('src'), 'supabase/functions/walk-route/handler.js', 'public/sw.js'].map(readSafe).join('\n');
const RULES = [[/GitHub Pages/, null], [/OpenFreeMap/, /openfreemap\.org/], [/Supabase \(cuentas\)/, /\/auth\/v1/], [/Supabase/, /supabase\.co/], [/routing\.openstreetmap\.de/, /routing\.openstreetmap\.de/], [/MapTiler/, /api\.maptiler\.com/], [/Nominatim/, /nominatim\.openstreetmap\.org/],
  [/Wikipedia/, /wikipedia\.org/], [/Google Maps/, /google\.com\/maps/], [/Frankfurter/, /frankfurter/]];   // GitHub Pages es donde se aloja la app: no se llama desde el código
const tbl = rows.filter(r => r.length === 3 && r[0] !== 'Servicio');
const sinRegla = tbl.filter(r => !RULES.some(([re]) => re.test(r[0]))).map(r => r[0]);
const sobran = tbl.filter(r => { const rule = RULES.find(([re]) => re.test(r[0])); return rule && rule[1] && !rule[1].test(CODE); }).map(r => r[0]);
t(tbl.length >= 8, '65: (control) se leyeron las filas de la tabla de servicios', tbl.length);
t(sinRegla.length === 0, '65: cada servicio de la tabla tiene su regla de control (si se suma uno, se suma acá también)', sinRegla);
t(sobran.length === 0, '65: cada servicio de la tabla lo usa el código de verdad (ninguno quedó de adorno)', sobran);

done();
