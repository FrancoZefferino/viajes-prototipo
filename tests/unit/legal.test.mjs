// v52 · Las páginas públicas dicen la verdad: los servicios nuevos figuran en Privacidad y los créditos que piden
// OpenRouteService, MapTiler y OpenStreetMap figuran en «Acerca de».
import { t, done } from './fakeenv.mjs';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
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

// ---------- servicios en Privacidad ----------
const sb = rowOf(/Supabase/), mt = rowOf(/MapTiler/), osrm = rowOf(/routing\.openstreetmap\.de/), nom = rowOf(/Nominatim/);
t(sb && /OpenRouteService/.test(sb[0] + sb[1] + sb[2]) && /recorridos a pie/i.test(sb[1]), '52: la tabla de servicios incluye Supabase / OpenRouteService para los recorridos a pie', sb);
t(sb && /no (las |los )?guarda/i.test(sb[2]) && /IP/.test(sb[2]), '52: …y aclara que Belanco no guarda los puntos ni la dirección IP', sb && sb[2]);
t(sb && /OpenRouteService no/i.test(sb[2]), '52: …y que OpenRouteService no ve tu IP', sb && sb[2]);
t(sb && /HeiGIT/.test(sb[0] + sb[2]), '53: …y nombra a HeiGIT, que opera OpenRouteService (su dirección ahora es api.heigit.org)', sb);
t(sb && /OpenRouteService puede conservar[^<]*pol[ií]tica/i.test(sb[2]), '53: …y avisa que OpenRouteService puede conservar datos de los pedidos según su propia política (Belanco no puede asegurar lo contrario)', sb && sb[2]);
t(mt && /direcciones/i.test(mt[1]) && /texto que escrib/i.test(mt[2]), '52: MapTiler figura para la búsqueda de direcciones y dice qué recibe (el texto que escribís)', mt);
t(osrm && /respaldo/i.test(osrm[1]) && /coordenadas/i.test(osrm[2]), '52: routing.openstreetmap.de figura como respaldo de los recorridos', osrm);
t(nom && /respaldo/i.test(nom[1]) && /texto que escrib/i.test(nom[2]), '52: Nominatim figura como respaldo de la búsqueda de direcciones', nom);
t(!/Cada uno recibe tu dirección IP/.test(P), '52: la introducción ya no afirma que cada servicio recibe tu IP (a OpenRouteService no le llega)');
t(/OpenFreeMap/.test(P) && /Wikipedia y Wikimedia Commons/.test(P) && /Frankfurter/.test(P) && /GitHub Pages/.test(P) && /unpkg\.com/.test(P), '52: los servicios de antes siguen en la tabla');

// ---------- ningún servicio nuevo sin explicar ----------
// Se leen las direcciones a las que llama el código (cliente y función) y cada una tiene que figurar en Privacidad.
const EXPLAIN = { 'api.maptiler.com': /MapTiler/, 'nominatim.openstreetmap.org': /Nominatim/, 'routing.openstreetmap.de': /routing\.openstreetmap\.de/, 'supabase.co': /Supabase/, 'api.heigit.org': /HeiGIT/ };   // OpenRouteService atiende en api.heigit.org: Privacidad nombra a HeiGIT, que lo opera
const hosts = new Set();
for (const f of ['src/config.js', 'src/lib/routing.js', 'src/lib/walkfn.js', 'supabase/functions/walk-route/handler.js']) {
  for (const m of read(f).matchAll(/https?:\/\/([a-z0-9][a-z0-9.-]*\.[a-z]{2,})/gi)) hosts.add(m[1].toLowerCase());
}
const own = h => h === 'belanco.app' || h.endsWith('.belanco.app') || h === 'francozefferino.github.io' || h === 'localhost';
const missing = [...hosts].filter(h => !own(h) && !Object.entries(EXPLAIN).some(([k, re]) => (h === k || h.endsWith('.' + k)) && re.test(P)));
t(hosts.size >= 4 && missing.length === 0, '52: cada dirección a la que llama el código (cliente y función) está explicada en la política de privacidad', { hosts: [...hosts], missing });

done();
