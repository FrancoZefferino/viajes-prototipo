// v58.54 · Caminatas 4, parte A · Estaciones y recorridos de transporte público (scripts/transporte/ y lo que la app hace con ellos).
// Todo con respuestas de juguete: acá no hay red ni datos reales.
import { t, done } from './fakeenv.mjs';
const imp = async f => { try { return await import(f); } catch (e) { return { __falta: String(e.message).slice(0, 160) }; } };

// =============== crudo.mjs: las consultas y la reducción de la respuesta ===============
const C = await imp('../../scripts/transporte/crudo.mjs');
t(!C.__falta, 'existe scripts/transporte/crudo.mjs', C.__falta);
if (C.__falta) done();

const CAJA = { s: 48.8, w: 2.2, n: 48.9, e: 2.5 };
{
  const q = C.consultasTransporte(CAJA), b = '(48.8,2.2,48.9,2.5)';
  t(typeof q.paradas === 'string' && typeof q.rutas === 'string', 'consultas: son dos textos, uno de paradas y otro de recorridos');
  t(q.paradas.includes(b) && q.rutas.includes(b), 'consultas: las dos nombran la caja de la ciudad (sur, oeste, norte, este)', q.rutas.slice(0, 200));
  t(/railway"~"\^\(station\|halt\|tram_stop\)\$"/.test(q.paradas) && /"aerialway"="station"/.test(q.paradas) && /"amenity"="ferry_terminal"/.test(q.paradas) && /"highway"="bus_stop"/.test(q.paradas),
    'consultas: se piden estaciones de riel, de teleférico, terminales de barco y paradas de ómnibus', q.paradas);
  for (const m of ['subway', 'light_rail', 'monorail', 'tram', 'funicular', 'aerialway', 'ferry', 'train']) t(new RegExp('[(|]' + m + '[|)]').test(q.rutas), 'consultas: se piden los recorridos de ' + m);
  t(!/bus/.test(q.rutas), 'consultas: no se piden recorridos de ómnibus (en OpenStreetMap están incompletos y pesan mucho)');
  t(/\[out:json\]\[timeout:170\]/.test(q.paradas) && /\[out:json\]\[timeout:170\]/.test(q.rutas), 'consultas: piden JSON y le dan 170 s al servidor');
}

const nodo = (id, lat, lon, tags) => ({ type: 'node', id, lat, lon, tags });
const J_PARADAS = { elements: [
  nodo(10, 48.85, 2.35, { railway: 'station', station: 'subway', name: 'Alfa', source: 'survey' }),
  nodo(11, 48.851, 2.36, { railway: 'tram_stop', name: 'Beta' }),
  { type: 'way', id: 12, center: { lat: 48.86, lon: 2.37 }, tags: { aerialway: 'station', name: 'Cima', building: 'yes' } },
  nodo(13, 48.87, 2.38, { amenity: 'ferry_terminal', name: 'Muelle "B" <b>', tourism: 'attraction' }),
  nodo(14, 48.8712345678, 2.3912345678, { highway: 'bus_stop', name: 'Parada 1' }),
  nodo(15, 48.872, 2.392, { highway: 'bus_stop' }),
  nodo(16, 48.873, 2.393, {}),
  { type: 'way', id: 17, tags: { aerialway: 'station', name: 'Sin lugar' } },
] };
const mi = (type, ref, role) => ({ type, ref, role });
const J_RUTAS = { elements: [
  { type: 'relation', id: 100, tags: { type: 'route', route: 'subway', ref: '1', colour: '#FFCD00', name: 'Línea 1', note: 'no hace falta' },
    members: [mi('node', 20, 'stop'), mi('way', 30, ''), mi('node', 21, 'stop_entry_only'), mi('node', 22, 'stop'), mi('way', 31, 'platform'), mi('node', 25, 'platform')] },
  { type: 'relation', id: 101, tags: { type: 'route', route: 'ferry', name: 'Lancha' }, members: [mi('node', 23, 'platform'), mi('way', 30, ''), mi('node', 24, 'platform_exit_only')] },
  { type: 'relation', id: 102, tags: { type: 'route', route: 'train', service: 'long_distance', ref: 'TGV' }, members: [mi('way', 30, ''), mi('way', 34, '')] },
  { type: 'relation', id: 103, tags: { type: 'route', route: 'tram', ref: 'T3' }, members: [mi('way', 33, 'platform'), mi('way', 32, 'platform')] },
  { type: 'relation', id: 104, tags: { type: 'route', route: 'aerialway', name: 'Cable' }, members: [mi('node', 26, ''), mi('way', 30, ''), mi('node', 27, '')] },
  nodo(20, 48.85, 2.35, { name: 'Alfa', railway: 'stop', subway: 'yes' }),
  nodo(21, 48.855, 2.36, { name: 'Gama' }),
  nodo(22, 48.95, 2.36, { name: 'Lejos' }),
  nodo(23, 48.87, 2.38, { name: 'Muelle "B" <b>' }),
  nodo(24, 48.88, 2.4, {}),
  nodo(25, 48.85, 2.3501, { name: 'Andén' }),
  nodo(26, 48.86, 2.37, { name: 'Cima' }),
  nodo(27, 48.861, 2.371, { name: 'Valle' }),
  { type: 'way', id: 31, center: { lat: 48.85, lon: 2.35 }, tags: { name: 'Andén de vía' } },
  { type: 'way', id: 32, center: { lat: 48.84, lon: 2.3 }, tags: { name: 'Dos' } },
  { type: 'way', id: 33, center: { lat: 48.83, lon: 2.3 }, tags: { name: 'Uno' } },
] };
{
  const r = C.reducirTransporte(J_PARADAS, J_RUTAS, CAJA);
  t(r.v === 1 && JSON.stringify(r.caja) === JSON.stringify(CAJA), 'reducir: el resultado lleva su versión y la caja con la que se bajó', r && r.caja);
  t(JSON.stringify(r.est.map(e => e.k)) === '["n10","n11","n13","w12"]', 'reducir: las estaciones salen en orden fijo (nodos y después vías, por número); sin etiquetas o sin lugar no entran', r.est.map(e => e.k));
  t(JSON.stringify(r.est[0]) === JSON.stringify({ k: 'n10', t: { name: 'Alfa', railway: 'station', station: 'subway' }, lat: 48.85, lng: 2.35 }), 'reducir: de una estación quedan solo las etiquetas que sirven, en el orden de la lista', r.est[0]);
  t(r.est[3].lat === 48.86 && r.est[3].lng === 2.37 && r.est[3].t.aerialway === 'station' && r.est[3].t.building === undefined, 'reducir: una estación dibujada como edificio usa su centro', r.est[3]);
  t(r.est[2].t.tourism === 'attraction' && r.est[2].t.name === 'Muelle "B" <b>', 'reducir: el terminal conserva su nombre tal cual y la marca de atracción turística (la usa el generador para descartarlo)', r.est[2]);
  t(JSON.stringify(r.bus) === JSON.stringify([['Parada 1', 48.871235, 2.391235], ['', 48.872, 2.392]]), 'reducir: las paradas de ómnibus son [nombre, latitud, longitud] con 6 decimales, y no están entre las estaciones', r.bus);
  t(JSON.stringify(r.rutas.map(x => x.k)) === '["r100","r101","r102","r103","r104"]', 'reducir: los recorridos salen por número', r.rutas.map(x => x.k));
  const r100 = r.rutas[0];
  t(JSON.stringify(r100.t) === JSON.stringify({ route: 'subway', ref: '1', name: 'Línea 1', colour: '#FFCD00' }), 'reducir: de un recorrido quedan solo las etiquetas que sirven', r100.t);
  t(JSON.stringify(r100.p) === JSON.stringify([[48.85, 2.35, 'Alfa', 's'], [48.855, 2.36, 'Gama', 's']]) && r100.fuera === 1, 'reducir: las paradas van en el orden del recorrido, solo las de rol «stop», y las de fuera de la caja se cuentan aparte', r100);
  t(JSON.stringify(r.rutas[1].p) === JSON.stringify([[48.87, 2.38, 'Muelle "B" <b>', 'p'], [48.88, 2.4, '', 'p']]), 'reducir: un recorrido sin paradas «stop» usa sus andenes («platform»)', r.rutas[1].p);
  t(r.rutas[2].p.length === 0 && r.rutas[2].fuera === 0 && r.rutas[2].t.service === 'long_distance', 'reducir: un recorrido sin paradas queda con la lista vacía (el generador lo anota)', r.rutas[2]);
  t(JSON.stringify(r.rutas[3].p) === JSON.stringify([[48.83, 2.3, 'Uno', 'p'], [48.84, 2.3, 'Dos', 'p']]), 'reducir: los andenes dibujados como vía usan su centro, en el orden del recorrido', r.rutas[3].p);
  t(JSON.stringify(r.rutas[4].p) === JSON.stringify([[48.86, 2.37, 'Cima', 'n'], [48.861, 2.371, 'Valle', 'n']]), 'reducir: sin «stop» ni andenes, valen los puntos sueltos del recorrido', r.rutas[4].p);
  const al = j => ({ elements: [...j.elements].reverse() });
  t(JSON.stringify(C.reducirTransporte(al(J_PARADAS), al(J_RUTAS), CAJA)) === JSON.stringify(r), 'reducir: la misma respuesta en otro orden da exactamente lo mismo');
  const vacio = C.reducirTransporte({}, null, CAJA);
  t(vacio.est.length === 0 && vacio.bus.length === 0 && vacio.rutas.length === 0, 'reducir: una respuesta vacía o rota no rompe: quedan las tres listas vacías', vacio);
}

// Sin nombrar ciudades, la etapa baja solo las que todavía no tienen archivo (así la carga de las 250 se completa en varias corridas sin repetir)
{
  const todas = [{ id: 'a' }, { id: 'b' }, { id: 'c' }], hay = id => id === 'b';
  t(JSON.stringify(C.ciudadesDeTransporte([], todas, hay).map(c => c.id)) === '["a","c"]', 'etapa sin ciudades: toma las que no tienen archivo todavía');
  t(JSON.stringify(C.ciudadesDeTransporte(['b', 'x', 'a'], todas, hay).map(c => c.id)) === '["b","a"]', 'etapa con ciudades: baja las nombradas, en ese orden, aunque ya tengan archivo; las que no existen se saltean');
}

done();
