// Archivos de comparación de los ids y de los datos de cada ciudad (v58.8; ampliado por etapa del catálogo desde la etapa 1).
//   node scripts/ids-fixture.mjs --write        → (solo la base de la v58.7) guarda los ids y la huella de las 63 ciudades de entonces
//   node scripts/ids-fixture.mjs --etapa N      → guarda tests/unit/fixtures/etapa-N.json: las ciudades que se sumaron en esa etapa (sus ids y su huella) y los lugares
//                                                   que se agregaron a ciudades que ya existían (ej. Viena en la etapa 1: Rathauspark, Burggarten, Eistraum)
//   node scripts/ids-fixture.mjs                → muestra qué cambió respecto de lo guardado
// ids-v587.json: { ciudad: [ids de lugares y caminatas, en orden] } (los ids que ya existen no pueden desaparecer ni cambiar de ciudad)
// items-hash-0B.json: { ciudad: { n, sha256 } } con la huella de JSON.stringify de los lugares ya armados (los datos no cambian al cargar por ciudad)
// etapa-N.json: { etapa, ciudades: { id: { ids, n, sha256 } }, agregadas: { ciudad: [ids] } }. La huella de una ciudad se calcula SIN los ids agregados después.
//   corregidas (opcional): { ciudad: { n, sha256, motivo } } datos de una ciudad de una etapa anterior que esa etapa corrigió a propósito (los ids no cambian, solo un dato);
//   la huella nueva reemplaza a la anterior y el motivo es obligatorio (lo exige tests/unit/ids.test.mjs). Se guardan con --etapa N --motivo ciudad=texto.
// etapa-5.json (v58.21) no suma ciudades: declara como agregados los paseos a pie generados (src/data/paseos/) de 8 ciudades que ya existían.
// etapa-6.json (v58.22) tampoco: declara corregidas París y Roma, cuyos paseos a pie de siempre pasaron a ser generados (mismos ids, mismo orden).
// etapa-7.json (v58.23) tampoco suma ciudades: declara como agregados los paseos a pie generados (src/data/paseos/) de Ámsterdam (4) y Estambul (5), ciudades de la base v58.7.
// etapa-8.json (v58.24) tampoco: declara como agregados los 11 paseos a pie generados de las seis ciudades de Austria (Salzburgo 3, Innsbruck 2, Graz 2, Linz 2, Melk 1 y Zell am See 1).
// etapa-9.json (v58.25) tampoco: declara como agregados los paseos a pie generados de las ciudades de Italia (44 en 28 ciudades) y como corregida a Venecia, cuyos 5 paseos de siempre pasaron a ser generados (mismos ids, mismo orden).
// etapa-10.json (v58.26) tampoco: declara como agregados los 34 paseos a pie generados de las 19 ciudades de España (Granada 2, Valencia 3, San Sebastián 2, Málaga 2, Bilbao 2, Palma 1, Ronda 2, Cádiz 2, Toledo 2, Córdoba 2, Segovia 2, Salamanca 1, Gerona 2, Santiago 2, Alicante 1, Marbella 1, Zaragoza 2, Tarragona 2 e Ibiza 1).
// etapa-11.json (v58.27) tampoco: declara como agregados los 31 paseos a pie generados de las 19 ciudades de Francia (Marsella 3, Niza 2, Estrasburgo 2, Lyon 2, Burdeos 2, Aix-en-Provence 2, Lille 2, Montpellier 2, Ruan 2, Saint-Malo 2, Toulouse 2, Annecy 1, Antibes 1, Aviñón 1, Cannes 1, Carcasona 1, Colmar 1, Mont-Saint-Michel 1 y Nantes 1).
// etapa-12.json (v58.28) tampoco: declara como agregados los 27 paseos a pie generados de las 20 ciudades de Alemania (Potsdam 3, Hamburgo 2, Colonia 2, Lübeck 2, Ratisbona 2, Tréveris 2, Núremberg 1, Heidelberg 1, Dresde 1, Fráncfort 1, Düsseldorf 1, Stuttgart 1, Bremen 1, Leipzig 1, Rothenburg 1, Friburgo 1, Bamberg 1, Wurzburgo 1, Aquisgrán 1 y Baden-Baden 1).
// etapa-13.json (v58.29) tampoco: declara como agregados los 26 paseos a pie generados de las 13 ciudades de Suiza (Zúrich 3, Ginebra 3, Berna 3, Basilea 3, Lucerna 2, Grindelwald 2, Lausana 2, Lugano 2, St. Moritz 2, Interlaken 1, Zermatt 1, Lauterbrunnen 1 y Montreux 1).
// etapa-14.json (v58.30) tampoco: declara como agregados los 10 paseos a pie generados de las 5 ciudades de Países Bajos (Róterdam 3, La Haya 2, Utrecht 2, Delft 2 y Giethoorn 1).
// etapa-15.json (v58.31) tampoco: declara como agregados los 12 paseos a pie generados de las 5 ciudades de Bélgica (Gante 3, Amberes 3, Bruselas 2, Brujas 2 y Lovaina 2).
// etapa-16.json (v58.32) tampoco: declara como agregados los 11 paseos a pie generados de las 6 ciudades de Portugal (Lagos 2, Faro 1, Sintra 2, Cascais 2, Coímbra 2 y Évora 2).
// etapa-17.json (v58.37) tampoco: declara corregidas Madrid, Barcelona y Lisboa, cuyos 17 paseos a pie de siempre pasaron a ser generados (mismos ids, mismo orden).
// etapa-18.json (v58.38) tampoco: declara corregidas Berlín y Múnich, cuyos 11 paseos a pie de siempre pasaron a ser generados (mismos ids, mismo orden), y Madrid, por el consejo del paseo del Retiro.
// etapa-19.json (v58.39) tampoco: declara corregidas Londres, Praga y Viena, cuyos 18 paseos a pie de siempre pasaron a ser generados (mismos ids, mismo orden).
// etapa-20.json (v58.41) tampoco: declara como agregados los 40 paseos a pie generados de 17 ciudades del Reino Unido (Oxford 2, Glasgow 3, Bath 2, Mánchester 2, Liverpool 3, Cambridge 2, Belfast 3, York 3, Brighton 2, Canterbury 2, Windsor 2, Stratford 2, Cardiff 3, Inverness 2, St Andrews 2, Stirling 2 y Edimburgo 3).
// etapa-21.json (v58.43) tampoco: declara como agregados los 51 paseos a pie generados de 26 ciudades nórdicas y bálticas (Copenhague 3, Estocolmo 3, Bergen 3, Ålesund 1, Tromsø 2, Stavanger 2, Trondheim 2, Gotemburgo 3, Malmö 2, Uppsala 1, Visby 2, Aarhus 2, Odense 2, Roskilde 2, Helsinki 3, Turku 2, Rovaniemi 1, Tampere 2, Reikiavik 2, Akureyri 1, Tallin 2, Tartu 1, Riga 2, Jūrmala 1, Vilna 2 y Kaunas 2).
// etapa-22.json (v58.46) tampoco: declara como agregados los 85 paseos a pie generados de 60 ciudades del resto de Europa (Dublín, Killarney, Cork, Cracovia, Varsovia, Poznań, Pécs, Bratislava, Luxemburgo, Mónaco, Split, Zagreb, Liubliana, Santorini, Rodas, Salónica, Bucarest, Brașov, Sofía, Plovdiv, Ohrid, Prizren, Tirana, Berat y La Valeta 2 cada una; Galway, Kilkenny, Gdansk, Breslavia, Zakopane, Český Krumlov, Karlovy Vary, Kutná Hora, Eger, Vaduz, San Marino, Zadar, Rovinj, Pula, Hvar, Šibenik, Bled, Piran, Maribor, Sarajevo, Mostar, Kotor, Cetinje, Belgrado, La Canea, Míkonos, Heraclión, Sibiu, Sighișoara, Cluj-Napoca, Timișoara, Veliko Tarnovo, Skopie, Gjirokastër y Sarandë 1 cada una).
// etapa-23.json (v58.60) tampoco suma ciudades: es la primera que SACA un lugar publicado. Hallstatt tenía la mina de sal dos veces; se quitó una (wd-Q27952749) con el OK
//   de Franco del 28/12/2026 y se sumó el mirador Welterbe-Blick (agregado).
// etapa-24.json (v58.61) tampoco suma ciudades: declara como agregado a Innsbruck la Nordkettenbahn (wd-Q1635786, «Top of Innsbruck»: pedido de Franco del 29/12/2026,
//   para la subida en funicular y teleféricos). Los 30 lugares que ya tenía siguen igual y en el mismo orden.
// etapa-25.json (v58.69) tampoco: declara corregidas Annecy, Faro, Rothenburg, Segovia y Split, por el horario de 6 lugares que OpenStreetMap trae en dos reglas (mañana y tarde) y se
//   leía como si la segunda reemplazara a la primera (scripts/importador/horario.mjs). Los ids no cambian; los lugares repetidos de esa versión tampoco los tocan: se anotan aparte.
//   quitados (opcional): { ciudad: { ids, n, sha256, motivo } } lugares publicados que una etapa sacó a propósito. Un id publicado no se saca sin el OK de Franco
//   (.claude/rules/datos.md): el motivo es obligatorio y tiene que nombrar ese OK (lo exige tests/unit/ids.test.mjs). n y sha256 son la huella de lo que quedó.
//   Se guardan con --etapa N --quitar ciudad=motivo (una vez por ciudad): el guion anota como quitados los ids guardados de esa ciudad que hoy no están.
import '../tests/support/cargar-todo.mjs';   // deja cargadas las ciudades listas (se cargan a pedido desde la v58.8)
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CITIES } from '../src/data/cities.js';
import { cityAll } from '../src/data/index.js';   // v58.69: todo lo publicado, también los lugares repetidos que ya no se ofrecen (los viajes guardados apuntan a ellos)

const DIR = fileURLToPath(new URL('../tests/unit/fixtures/', import.meta.url));
export const sha = text => createHash('sha256').update(text).digest('hex');
const leer = n => JSON.parse(readFileSync(DIR + n, 'utf8'));

export function snapshot() {
  const ids = {}, hash = {};
  for (const c of CITIES.filter(x => x.ready)) {
    const items = cityAll(c.id);
    ids[c.id] = items.map(it => it.id);
    hash[c.id] = { n: items.length, sha256: sha(JSON.stringify(items)) };
  }
  return { ids, hash };
}

// Lo guardado: la base de la v58.7 más una entrada por etapa. base[ciudad] = { ids, n, sha256 } (de cuando se sumó la ciudad); agregadas = ids que se sumaron después a una ciudad ya existente
export function cargarBase(antesDe = Infinity) {   // antesDe: solo las etapas anteriores a esa (sirve para volver a guardar una etapa sin mirar lo que ella misma declaró)
  const v587 = leer('ids-v587.json'), hash = leer('items-hash-0B.json'), base = {}, agregadas = {}, etapas = [];
  for (const [c, ids] of Object.entries(v587)) base[c] = { ids, ...hash[c], desde: '58.7' };
  for (const f of readdirSync(DIR).filter(x => /^etapa-\d+\.json$/.test(x)).sort((a, b) => parseInt(a.slice(6)) - parseInt(b.slice(6)))) {
    const e = leer(f); if (e.etapa >= antesDe) continue; etapas.push(e);
    for (const [c, b] of Object.entries(e.ciudades)) base[c] = { ...b, desde: 'etapa ' + e.etapa };
    for (const [c, l] of Object.entries(e.agregadas || {})) agregadas[c] = [...(agregadas[c] || []), ...l];
    for (const [c, h] of Object.entries(e.corregidas || {})) if (base[c]) base[c] = { ...base[c], n: h.n, sha256: h.sha256, corregida: h.motivo };
    for (const [c, q] of Object.entries(e.quitados || {})) if (base[c]) base[c] = { ...base[c], ids: base[c].ids.filter(id => !q.ids.includes(id)), n: q.n, sha256: q.sha256, quitada: q.motivo };
  }
  return { base, agregadas, etapas };
}

// Lo que se agregó a las ciudades de la base respecto de lo guardado (sirve para --etapa)
function agregadasHoy(base, previas) {
  const out = {};
  for (const [c, b] of Object.entries(base)) {
    if (!CITIES.some(x => x.id === c && x.ready)) continue;
    const ya = new Set([...b.ids, ...(previas[c] || [])]), nuevos = cityAll(c).map(i => i.id).filter(id => !ya.has(id));
    if (nuevos.length) out[c] = nuevos;
  }
  return out;
}

const entrada = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (entrada) {
  const now = snapshot(), args = process.argv.slice(2);
  if (args.includes('--write')) {
    writeFileSync(DIR + 'ids-v587.json', JSON.stringify(now.ids) + '\n');
    writeFileSync(DIR + 'items-hash-0B.json', JSON.stringify(now.hash, null, 1) + '\n');
    console.log(`Guardado: ${Object.keys(now.ids).length} ciudades, ${Object.values(now.ids).reduce((a, l) => a + l.length, 0)} ids`);
  } else if (args.includes('--etapa')) {
    const n = parseInt(args[args.indexOf('--etapa') + 1]);
    if (!(n >= 1)) { console.error('Falta el número de la etapa: --etapa N'); process.exit(2); }
    const previo = cargarBase(n);
    const previas = previo.etapas, baseAntes = {}, agrAntes = {};
    for (const [c, b] of Object.entries(previo.base)) if (b.desde === '58.7' || previas.some(e => e.ciudades[c])) baseAntes[c] = b;
    for (const e of previas) for (const [c, l] of Object.entries(e.agregadas || {})) agrAntes[c] = [...(agrAntes[c] || []), ...l];
    const ciudades = {}, agregadas = agregadasHoy(baseAntes, agrAntes);
    for (const c of CITIES.filter(x => x.ready && !baseAntes[x.id])) {
      const items = cityAll(c.id);
      ciudades[c.id] = { ids: items.map(i => i.id), n: items.length, sha256: sha(JSON.stringify(items)) };
    }
    // datos de ciudades anteriores que esta etapa cambió a propósito (con los mismos ids): se guardan con su motivo (--motivo ciudad=texto, una vez por ciudad)
    const motivos = Object.fromEntries(args.map((a, i) => (args[i - 1] === '--motivo' ? a.split(/=(.*)/s).slice(0, 2) : null)).filter(Boolean));
    const corregidas = {};
    for (const [c, b] of Object.entries(baseAntes)) {
      if (!CITIES.some(x => x.id === c && x.ready)) continue;
      const extra = new Set(agrAntes[c] || []), items = cityAll(c).filter(i => !extra.has(i.id) && !(agregadas[c] || []).includes(i.id));
      if (JSON.stringify(items.map(i => i.id)) === JSON.stringify(b.ids) && (items.length !== b.n || sha(JSON.stringify(items)) !== b.sha256)) corregidas[c] = { n: items.length, sha256: sha(JSON.stringify(items)), motivo: motivos[c] || '' };
    }
    // lugares publicados que esta etapa sacó a propósito (--quitar ciudad=motivo, una vez por ciudad): los ids guardados de esa ciudad que hoy no están
    const pedidos = Object.fromEntries(args.map((a, i) => (args[i - 1] === '--quitar' ? a.split(/=(.*)/s).slice(0, 2) : null)).filter(Boolean));
    const quitados = {};
    for (const [c, motivo] of Object.entries(pedidos)) {
      const b = baseAntes[c]; if (!b) continue;
      const hoy = new Set(cityAll(c).map(i => i.id)), ids = b.ids.filter(id => !hoy.has(id)); if (!ids.length) continue;
      const extra = new Set([...(agrAntes[c] || []), ...(agregadas[c] || [])]), items = cityAll(c).filter(i => !extra.has(i.id));
      quitados[c] = { ids, n: items.length, sha256: sha(JSON.stringify(items)), motivo: motivo || '' };
    }
    writeFileSync(DIR + `etapa-${n}.json`, JSON.stringify({ etapa: n, ciudades, agregadas, ...(Object.keys(corregidas).length ? { corregidas } : {}), ...(Object.keys(quitados).length ? { quitados } : {}) }) + '\n');
    console.log(`Etapa ${n}: ${Object.keys(ciudades).length} ciudades nuevas (${Object.values(ciudades).reduce((a, x) => a + x.n, 0)} lugares) y ${Object.values(agregadas).reduce((a, l) => a + l.length, 0)} lugares agregados a ciudades que ya existían (${Object.keys(agregadas).join(', ') || 'ninguno'})${Object.keys(quitados).length ? ` · quitados: ${Object.entries(quitados).map(([c, q]) => c + ' ' + q.ids.join(' ')).join(', ')}` : ''}`);
  } else {
    const { base, agregadas } = cargarBase();
    let dif = 0;
    for (const c of new Set([...Object.keys(base), ...Object.keys(now.ids)])) {
      const b = base[c], extra = new Set(agregadas[c] || []), hoy = (now.ids[c] || []).filter(id => !extra.has(id));
      if (!b || JSON.stringify(b.ids) !== JSON.stringify(hoy)) { dif++; console.log('ids distintos en', c); continue; }
      const items = cityAll(c).filter(i => !extra.has(i.id));
      if (items.length !== b.n || sha(JSON.stringify(items)) !== b.sha256) { dif++; console.log('huella distinta en', c); }
    }
    console.log(dif ? `${dif} diferencias` : 'Sin diferencias');
    process.exit(dif ? 1 : 0);
  }
}
