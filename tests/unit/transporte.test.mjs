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

// =============== armar.mjs: de lo crudo a los datos de la app, con su control ===============
const A = await imp('../../scripts/transporte/armar.mjs');
t(!A.__falta, 'existe scripts/transporte/armar.mjs', A.__falta);
if (A.__falta) done();
t(JSON.stringify(A.MEDIOS) === '["metro","tranvia","tren","funi","tele","barco"]' && A.TOPE_BYTES === 30000, 'armar: los medios tienen un orden fijo y el tope por ciudad es de 30.000 bytes', [A.MEDIOS, A.TOPE_BYTES]);

// geometría de juguete: metros desde un origen (latitud de Innsbruck)
const LAT0 = 47.26, LNG0 = 11.39, KY = 111.32, KX = 111.32 * Math.cos(LAT0 * Math.PI / 180);
const en = (x, y) => [+(LAT0 + y / 1000 / KY).toFixed(6), +(LNG0 + x / 1000 / KX).toFixed(6)];
let nk = 0;
const E = (x, y, tags) => { const [lat, lng] = en(x, y); return { k: 'n' + (++nk), t: tags, lat, lng }; };
const S = (x, y, nombre, rol = 's') => [...en(x, y), nombre, rol];
const R = (tags, p, fuera = 0) => ({ k: 'r' + (++nk), t: tags, p, fuera });
const CRUDO = () => { nk = 0; return { v: 1, ciudad: 'juguete', caja: { s: 47.2, w: 11.3, n: 47.3, e: 11.5 },
  est: [
    E(0, 0, { name: 'Alfa', railway: 'station', station: 'subway' }),
    E(3000, 0, { name: 'Beta', railway: 'tram_stop' }), E(3020, 10, { name: 'Beta', railway: 'tram_stop' }),       // las dos manos de una parada de tranvía
    E(0, 3000, { name: 'Central', railway: 'station' }),
    E(40, 3000, { name: 'Central', railway: 'station', station: 'subway' }),                                    // el metro de la estación de tren: otro medio, no se une
    E(6000, 0, { name: 'Base', railway: 'station', station: 'funicular' }),
    E(6000, 3000, { name: 'Cima "1" <b>', aerialway: 'station' }),
    E(9000, 0, { name: 'Muelle Norte', amenity: 'ferry_terminal' }), E(9000, 2000, { name: 'Muelle Sur', amenity: 'ferry_terminal' }),
    E(9000, 5000, { name: 'Paseo en lancha', amenity: 'ferry_terminal', tourism: 'attraction' }),
    E(9500, 5000, { name: 'Muelle sin línea', amenity: 'ferry_terminal' }),
    E(12000, 0, { name: 'Trencito del parque', railway: 'station', station: 'miniature' }),
    E(12000, 500, { name: 'Playa de cargas', railway: 'station', usage: 'freight' }),
    E(12000, 1000, { railway: 'halt' }),                                                                         // sin nombre y sin línea
    E(3000, 3000, { name: 'Suelta', railway: 'tram_stop' }),                                                     // con nombre y sin línea: entra igual
  ],
  bus: [['Uno', 47.26, 11.39], ['Dos', 47.261, 11.39], ['', 47.262, 11.39]],
  rutas: [
    R({ route: 'subway', ref: '1', colour: '#FFCD00', network: 'Metro' }, [S(10, 5, 'Alfa'), S(1000, 0, 'Gama'), S(2000, 0, 'Delta')]),
    R({ route: 'subway', ref: '1', colour: 'red', network: 'Metro' }, [S(2000, 20, 'Delta'), S(1000, 20, 'Gama'), S(-10, 5, 'Alfa')]),   // la vuelta: no suma otra secuencia
    R({ route: 'subway', ref: '1', network: 'Metro' }, [S(10, 5, 'Alfa'), S(1000, 0, 'Gama'), S(1000, 1500, 'Épsilon')]),                 // un ramal: sí
    R({ route: 'subway', ref: '1', network: 'Metro' }, [S(1000, 0, 'Gama'), S(2000, 0, 'Delta')]),                                       // un servicio corto, contenido en el primero: no
    R({ route: 'light_rail', ref: 'L2', colour: '#0a0' }, [S(60, 3010, 'Central'), S(1000, 1500, 'Épsilon')]),
    R({ route: 'tram', ref: 'T3', colour: '#ff0000;#00ff00' }, [S(3010, 5, 'Beta'), S(4000, 0, '')]),
    R({ route: 'train', ref: 'S1', service: 'commuter', colour: '#00AA55' }, [S(5, 3005, 'Central'), S(0, 6000, 'Afueras')], 7),
    R({ route: 'train', ref: 'S1', service: 'commuter', network: 'Cercanías' }, [S(0, 6000, 'Afueras'), S(5, 3005, 'Central')], 7),      // la vuelta, que además dice su red: es la misma línea
    R({ route: 'train', ref: 'TGV', service: 'high_speed' }, [S(5, 3005, 'Central'), S(0, 6000, 'Afueras')]),
    R({ route: 'train', ref: 'NJ 40', service: 'night' }, [S(5, 3005, 'Central'), S(0, 6000, 'Afueras')]),
    R({ route: 'train', name: 'Regional sin tipo' }, [S(5, 3005, 'Central'), S(0, 6000, 'Afueras')]),
    R({ route: 'funicular', name: 'Funicular del cerro: Base → Medio' }, [S(6000, 5, 'Base'), S(6000, 1500, 'Medio')]),
    R({ route: 'funicular', name: 'Funicular del cerro: Medio → Base' }, [S(6000, 1500, 'Medio'), S(6000, 5, 'Base')]),                  // sin número: el nombre cambia con el sentido
    R({ route: 'aerialway', name: 'Cable' }, [S(6000, 1500, 'Medio', 'n'), S(6000, 2990, '', 'n')]),
    R({ route: 'ferry', ref: 'F1' }, [S(9000, 10, 'Muelle Norte', 'p'), S(9010, 2000, 'Muelle Sur', 'p')]),
    R({ route: 'ferry', name: 'Vuelta al lago con guía', tourism: 'yes' }, [S(9000, 10, 'Muelle Norte'), S(9000, 5000, 'Paseo en lancha')]),
    R({ route: 'ferry', name: 'Bus acuático', network: 'Turibarco' }, [S(9000, 10, 'Muelle Norte'), S(9500, 5000, 'Muelle sin línea')]),
    R({ route: 'tram', ref: 'T9' }, [S(4000, 0, '')], 12),                                                         // una sola parada dentro de la ciudad
  ] }; };
const igualLL = (a, b) => Math.abs(a[0] - b[0]) < 1.5e-5 && Math.abs(a[1] - b[1]) < 1.5e-5;
const AJ = { fuera: [{ medio: 'barco', network: 'Turibarco', motivo: 'barco turístico: se sube y se baja con un pase' }] };
{
  const { datos: d, control: c } = A.armarTransporte(CRUDO(), AJ);
  const M = A.MEDIOS, est = d.e.map(e => M[e[0]] + ':' + e[1]);
  t(d.v === 1 && d.bus === 3, 'armar: los datos llevan su versión y cuántas paradas de ómnibus hay (las paradas no van)', [d.v, d.bus]);
  t(JSON.stringify(est) === JSON.stringify(['metro:Alfa', 'metro:Central', 'metro:Delta', 'metro:Gama', 'metro:Épsilon', 'tranvia:', 'tranvia:Beta', 'tranvia:Suelta', 'tren:Afueras', 'tren:Central',
    'funi:Base', 'funi:Medio', 'tele:Cima "1" <b>', 'tele:Medio', 'barco:Muelle Norte', 'barco:Muelle Sur']), 'armar: las estaciones salen por medio y por nombre; cada medio tiene las suyas', est);
  t(est.filter(x => x === 'tranvia:Beta').length === 1, 'armar: las dos manos de una parada (mismo medio y nombre, a menos de 250 m) son una sola estación');
  t(est.includes('metro:Central') && est.includes('tren:Central'), 'armar: la estación de tren y la de metro del mismo nombre no se unen (son medios distintos)');
  t(!est.some(x => /Trencito|cargas|Paseo en lancha|sin línea/.test(x)), 'armar: no entran el trencito de un parque, una playa de cargas, un terminal turístico ni un terminal por el que no pasa ninguna línea', est);
  t(d.e.every(e => e[1] !== '' || d.l.some(l => l[3].some(sec => sec.includes(d.e.indexOf(e))))), 'armar: una estación sin nombre entra solo si es parada de una línea');
  t(est.includes('tele:Cima "1" <b>'), 'armar: el nombre queda tal cual está en OpenStreetMap, con sus comillas y signos (la app lo muestra como texto)');
  const alfa = d.e[est.indexOf('metro:Alfa')], [la, lo] = en(0, 0), donde = e => [+(d.o[0] + e[2] / 1e5).toFixed(5), +(d.o[1] + e[3] / 1e5).toFixed(5)];
  t(Array.isArray(d.o) && d.o.length === 2 && d.e.every(e => Number.isInteger(e[2]) && Number.isInteger(e[3]) && e[2] >= 0 && e[3] >= 0), 'armar: el lugar de cada estación se guarda como enteros (cienmilésimas de grado) desde un origen «o»: pesa menos y no pierde precisión', d.o);
  t(igualLL(donde(alfa), [+la.toFixed(5), +lo.toFixed(5)]), 'armar: la estación queda donde está su nodo, con 5 decimales (las paradas de la línea no la mueven)', [donde(alfa), la, lo]);
  const lin = d.l.map(l => M[l[0]] + ':' + l[1] + ':' + l[2]);
  t(JSON.stringify(lin) === JSON.stringify(['metro:1:ffcd00', 'metro:L2:00aa00', 'tranvia:T3:', 'tren:S1:00aa55', 'funi:Funicular del cerro:', 'tele:Cable:', 'barco:F1:']), 'armar: las líneas salen por medio y número; el color es rrggbb o vacío («red» y dos colores juntos no valen)', lin);
  t(d.l[3][3].length === 1 && d.l[4][3].length === 1, 'armar: los dos sentidos de una línea son una sola, aunque uno diga su red y el otro no, o aunque no tenga número y el nombre cambie con el sentido', [d.l[3], d.l[4]]);
  const nombres = sec => sec.map(i => d.e[i][1]).join('>');
  const l1 = d.l[0][3].map(nombres);
  t(JSON.stringify(l1) === JSON.stringify(['Alfa>Gama>Delta', 'Alfa>Gama>Épsilon']), 'armar: la ida, la vuelta y un servicio corto son una secuencia; un ramal suma otra', l1);
  t(nombres(d.l[1][3][0]) === 'Central>Épsilon' && d.e[d.l[1][3][0][0]][0] === 0, 'armar: el metro ligero cuenta como metro y usa la estación de metro, no la de tren que está al lado', d.l[1]);
  t(nombres(d.l[3][3][0]) === 'Central>Afueras' && d.e[d.l[3][3][0][0]][0] === 2, 'armar: el tren de cercanías es una línea, con las estaciones de tren', d.l[3]);
  t(nombres(d.l[5][3][0]) === 'Medio>Cima "1" <b>', 'armar: una parada sin nombre a menos de 100 m de una estación del mismo medio es esa estación', d.l[5]);
  const mot = c.descartes.map(x => x.motivo).sort();
  t(c.descartes.some(x => /TGV/.test(x.que) && x.motivo === 'tren de larga distancia o regional'), 'descartes: un tren que no es urbano ni de cercanías no es una línea', c.descartes);
  t(c.descartes.some(x => /Regional sin tipo/.test(x.que) && x.motivo === 'tren sin tipo de servicio'), 'descartes: un tren que no dice qué servicio es tampoco entra, y queda anotado aparte para mirarlo', c.descartes);
  t(c.descartes.some(x => /NJ 40/.test(x.que) && x.motivo === 'tren nocturno'), 'descartes: el tren nocturno', mot);
  t(c.descartes.some(x => /Vuelta al lago/.test(x.que) && x.motivo === 'barco turístico'), 'descartes: un barco marcado como turismo', mot);
  t(c.descartes.some(x => /Bus acuático/.test(x.que) && x.motivo === 'barco turístico: se sube y se baja con un pase'), 'descartes: lo que se saca a mano en los ajustes de la ciudad lleva su motivo', mot);
  t(c.descartes.some(x => /T9/.test(x.que) && x.motivo === 'sin paradas en la ciudad'), 'descartes: una línea con menos de dos paradas dentro de la ciudad', mot);
  t(c.descartes.some(x => /Paseo en lancha/.test(x.que) && x.motivo === 'barco turístico') && c.descartes.some(x => /Trencito/.test(x.que)) && c.descartes.some(x => /Playa de cargas/.test(x.que)),
    'descartes: también quedan anotadas las estaciones que no entran', c.descartes);
  t(c.medios.metro.est === 5 && c.medios.metro.lineas === 2 && c.medios.tranvia.est === 3 && c.medios.tranvia.lineas === 1 && c.medios.tren.lineas === 1 && c.medios.barco.est === 2 && c.medios.barco.lineas === 1 && c.bus === 3,
    'control: cuenta estaciones y líneas por medio, y las paradas de ómnibus', c.medios);
  t(c.sinLinea.tranvia === 1 && !c.sinLinea.metro, 'control: dice cuántas estaciones de cada medio quedaron sin línea', c.sinLinea);
  t(c.bytes === Buffer.byteLength(JSON.stringify(d)) && c.bytes < A.TOPE_BYTES, 'control: el peso es el de los datos tal como se escriben', c.bytes);
  t(JSON.stringify(c.centro) === JSON.stringify({ metro: 3, tranvia: 1, bus: 3, barco: 0 }), 'control: cuenta cuántas estaciones de cada medio (y paradas de ómnibus) están en la mitad central de la ciudad', c.centro);
  t(c.etiqueta === 'metro u ómnibus' && A.etiquetaDe(c.centro) === c.etiqueta, 'control: la etiqueta nombra solo lo que el viajero tiene en el centro (acá el tranvía y el barco quedan en las afueras)', c.etiqueta);
  // el mismo crudo en otro orden da exactamente lo mismo
  const otro = CRUDO(); otro.est.reverse(); otro.rutas.reverse(); otro.bus.reverse();
  t(JSON.stringify(A.armarTransporte(otro, AJ).datos) === JSON.stringify(d), 'armar: lo crudo en otro orden da exactamente los mismos datos');
  t(JSON.stringify(A.armarTransporte(CRUDO(), AJ)) === JSON.stringify({ datos: d, control: c }), 'armar: dos corridas dan lo mismo, byte por byte');
  const sinAj = A.armarTransporte(CRUDO());
  t(sinAj.datos.l.some(l => l[1] === 'Bus acuático') && sinAj.datos.e.some(e => e[1] === 'Muelle sin línea'), 'armar: sin ajustes, la línea que nadie sacó entra con sus terminales');
  const nada = A.armarTransporte({ v: 1, ciudad: 'x', caja: {}, est: [], bus: [], rutas: [] });
  t(nada.datos.e.length === 0 && nada.datos.l.length === 0 && nada.control.etiqueta === '', 'armar: una ciudad sin nada da datos vacíos y ninguna etiqueta', nada.datos);
}
// barcos: los paseos turísticos se reconocen por su nombre, y un terminal sin línea entra solo donde el barco es transporte de la ciudad
{
  const lago = (dx) => { nk = 0; return { v: 1, ciudad: 'lago', caja: { s: 47.2, w: 11.3, n: 47.3, e: 11.5 },
    est: [
      E(dx + 0, -1100, { name: 'Uno', amenity: 'ferry_terminal', public_transport: 'station' }), E(dx + 800, -1100, { name: 'Dos', amenity: 'ferry_terminal' }), E(dx + 1600, -1100, { name: 'Tres', amenity: 'ferry_terminal' }),
      E(dx + 800, -500, { name: 'Público lejos', amenity: 'ferry_terminal', public_transport: 'station' }),       // a 600 m de «Dos»: entra
      E(dx + 100, -1000, { name: 'Público pegado', amenity: 'ferry_terminal', public_transport: 'station' }),     // a 140 m de «Uno»: es el mismo muelle, no entra
      E(dx + 800, 300, { name: 'Privado', amenity: 'ferry_terminal' }),                                           // no dice que sea transporte público: no entra
      E(dx + 800, 900, { name: 'Jenny Wren Canal Cruises', amenity: 'ferry_terminal', public_transport: 'station' }),   // un paseo turístico: no entra
      E(dx + 800, 1500, { amenity: 'ferry_terminal', public_transport: 'station' }),                             // sin nombre: no entra
    ],
    bus: [],
    rutas: [
      R({ route: 'ferry', ref: 'F1' }, [S(dx + 0, -1100, 'Uno'), S(dx + 800, -1100, 'Dos'), S(dx + 1600, -1100, 'Tres')]),
      R({ route: 'ferry', ref: 'Red Tour', name: 'River Tours: Uno => Tres (Red Tour)' }, [S(dx + 0, -1100, 'Uno'), S(dx + 1600, -1100, 'Tres')]),
      R({ route: 'ferry', name: 'Rundkurs Nord' }, [S(dx + 1600, -1100, 'Tres'), S(dx + 0, -1100, 'Uno')]),
    ] }; };
  const centro = A.armarTransporte(lago(0)), nom = r => r.datos.e.map(e => e[1]);
  t(centro.control.centro.barco >= 3 && JSON.stringify(nom(centro)) === JSON.stringify(['Dos', 'Público lejos', 'Tres', 'Uno']), 'barcos: donde el barco es transporte de la ciudad, entra también el terminal público sin línea que no está pegado a otro (OpenStreetMap no siempre anota las paradas de cada línea)', nom(centro));
  t(centro.control.descartes.some(x => /Red Tour/.test(x.que) && x.motivo === 'barco turístico') && centro.datos.l.map(l => l[1]).join() === 'F1,Rundkurs Nord', 'barcos: una línea que se llama «tour» o «cruise» es un paseo turístico; «Rundkurs» (la vuelta al lago de línea) no', centro.datos.l.map(l => l[1]));
  t(centro.control.descartes.some(x => /Jenny Wren/.test(x.que) && x.motivo === 'barco turístico') && centro.control.descartes.some(x => /Privado|Público pegado/.test(x.que) && x.motivo === 'terminal de barco sin línea'), 'barcos: lo que no entra queda anotado con su motivo', centro.control.descartes);
  const lejos = A.armarTransporte(lago(9000));
  t(lejos.control.centro.barco === 0 && JSON.stringify(nom(lejos)) === JSON.stringify(['Dos', 'Tres', 'Uno']), 'barcos: si los barcos no están en el centro de la ciudad, un terminal sin línea no entra', nom(lejos));
}
// los muelles de una misma parada son una sola estación
{
  nk = 0;
  const r = A.armarTransporte({ v: 1, ciudad: 'muelles', caja: { s: 47.2, w: 11.3, n: 47.3, e: 11.5 },
    est: [E(0, 0, { name: 'Rialto "A"', amenity: 'ferry_terminal' }), E(60, 0, { name: 'Rialto "B"', amenity: 'ferry_terminal' }), E(900, 0, { name: 'Arsenale', amenity: 'ferry_terminal' })], bus: [],
    rutas: [R({ route: 'ferry', ref: '1' }, [S(0, 0, 'Rialto "A"'), S(900, 0, 'Arsenale')]), R({ route: 'ferry', ref: '2' }, [S(60, 0, 'Rialto "B"'), S(900, 0, 'Arsenale')])] });
  t(JSON.stringify(r.datos.e.map(e => e[1])) === JSON.stringify(['Arsenale', 'Rialto']) && r.datos.l.every(l => l[3][0].length === 2), 'barcos: los muelles de una misma parada («Rialto "A"», «Rialto "B"») son una sola estación, sin la letra del muelle', r.datos);
}
// la etiqueta de la ciudad: metro, tranvía, ómnibus y barco regular, los que tenga en la mitad central (3 estaciones o paradas, o más) y en ese orden
// (el barco, además, solo si no son pocos terminales al lado del metro y el tranvía: uno cada cuatro estaciones, o más. En Londres hay barco por el río, pero no es cómo se mueve un viajero)
{
  const casos = [
    [{ metro: 201, tranvia: 22, bus: 2016, barco: 0 }, 'metro, tranvía u ómnibus'], [{ metro: 0, tranvia: 44, bus: 284, barco: 0 }, 'tranvía u ómnibus'], [{ metro: 0, tranvia: 0, bus: 6, barco: 4 }, 'ómnibus o barco'],
    [{ metro: 0, tranvia: 0, bus: 61, barco: 0 }, 'ómnibus'], [{ metro: 88, tranvia: 0, bus: 2157, barco: 14 }, 'metro u ómnibus'], [{ metro: 6, tranvia: 6, bus: 9, barco: 3 }, 'metro, tranvía, ómnibus o barco'], [{ metro: 7, tranvia: 6, bus: 9, barco: 3 }, 'metro, tranvía u ómnibus'], [{ metro: 5, tranvia: 0, bus: 0, barco: 3 }, 'metro o barco'],
    [{ metro: 3, tranvia: 2, bus: 2, barco: 2 }, 'metro'], [{ metro: 2, tranvia: 2, bus: 2, barco: 2 }, ''], [{ metro: 9, tranvia: 9, bus: 9, barco: 9 }, 'metro, tranvía, ómnibus o barco'], [{}, ''],
  ];
  for (const [n, esperado] of casos) t(A.etiquetaDe(n) === esperado, `etiqueta: «${esperado || '(ninguna)'}»`, A.etiquetaDe(n));
}
// qué recorridos son la misma línea, y cómo se la nombra
{
  const k = A.claveLinea, n = A.nombreLinea;
  t(k('tren', { ref: 'U PSB-BRA' }) === k('tren', { ref: 'U BRA-PSB', network: 'CP' }), 'línea: el número que cambia con el sentido («U PSB-BRA» y «U BRA-PSB») es la misma línea, diga o no su red');
  t(k('tren', { ref: 'SN3.1' }) !== k('tren', { ref: 'SN3.10' }) && k('metro', { ref: '1' }) !== k('tranvia', { ref: '1' }) && k('metro', { ref: '1' }) !== k('metro', { ref: '11' }), 'línea: números distintos, o el mismo número en otro medio, son líneas distintas');
  t(k('funi', { name: 'Funicular dos Guindais: Batalha → Ribeira' }) === k('funi', { name: 'Funicular dos Guindais: Ribeira → Batalha' }) && k('tren', { name: 'SWR: Shepperton => Waterloo' }) === k('tren', { name: 'SWR: Waterloo => Shepperton' }),
    'línea: sin número, el nombre que cambia con el sentido es la misma línea');
  t(k('tren', { name: 'Guildford - Waterloo via Cobham' }) !== k('tren', { name: 'Guildford - Waterloo via Epsom' }), 'línea: sin número, dos nombres con palabras distintas son líneas distintas');
  t(n({ ref: 'T3a', name: 'Tram T3a : Pont du Garigliano → Porte de Vincennes' }) === 'T3a' && n({ name: 'Funicular dos Guindais: Batalha → Ribeira' }) === 'Funicular dos Guindais' && n({ name: 'Chessington South - Waterloo' }) === 'Chessington South - Waterloo',
    'línea: se la nombra por su número; si no tiene, por lo que su nombre dice antes de los dos puntos');
  t(n({ name: 'x'.repeat(80) }).length === 48 && n({}) === '?', 'línea: un nombre larguísimo se corta en 48 letras, y sin nombre ni número queda «?»');
}

// =============== Correcciones de la revisión independiente (26/12/2026): las reglas que faltaban ===============
const CAJA_J = { s: 47.2, w: 11.3, n: 47.3, e: 11.5 };
// lo que no es una estación de pasajeros no entra: tren turístico, fuera de servicio (por una etiqueta, por su nombre o por quien la opera) y playa de cargas (por su nombre)
{
  nk = 0;
  const r = A.armarTransporte({ v: 1, ciudad: 'noson', caja: CAJA_J, bus: [], rutas: [], est: [
    E(0, 0, { name: 'Jardín de rosas', railway: 'halt', usage: 'tourism' }),
    E(500, 0, { name: 'ehemalige Seilbahnstation Krippenbrunn', aerialway: 'station', operator: 'stillgelegt' }),
    E(1000, 0, { name: 'Viejo apeadero', railway: 'tram_stop', disused: 'yes' }),
    E(1500, 0, { name: 'Estación de Mercancías Madrid - Abroñigal', railway: 'station' }),
    E(2000, 0, { name: 'Güterbahnhof Nord', railway: 'station' }),
    E(2500, 0, { name: 'Estación del Norte', railway: 'station' }),
    E(3000, 0, { name: 'Cerro', aerialway: 'station', operator: 'Cables del Cerro' }),
  ] });
  const mot = q => (r.control.descartes.find(x => x.que.includes(q)) || {}).motivo;
  t(JSON.stringify(r.datos.e.map(e => e[1])) === JSON.stringify(['Estación del Norte', 'Cerro']), 'no son estaciones: solo quedan la estación de pasajeros y el teleférico que funciona', r.datos.e.map(e => e[1]));
  t(mot('Jardín de rosas') === 'tren turístico', 'no son estaciones: el trencito de un parque (uso turístico) queda afuera como «tren turístico»', mot('Jardín de rosas'));
  t(mot('Krippenbrunn') === 'fuera de servicio' && mot('Viejo apeadero') === 'fuera de servicio', 'no son estaciones: una que dice «ex» en su nombre, que opera «fuera de servicio» o que está marcada en desuso queda afuera', [mot('Krippenbrunn'), mot('Viejo apeadero')]);
  t(mot('Abroñigal') === 'no es una estación de pasajeros' && mot('Güterbahnhof') === 'no es una estación de pasajeros', 'no son estaciones: una playa de cargas (por su nombre) queda afuera', [mot('Abroñigal'), mot('Güterbahnhof')]);
}
// barcos: el paseo turístico se reconoce también con el nombre mal escrito, por quien opera el terminal y aunque la línea tenga número; un recorrido sin número ni nombre no entra
{
  nk = 0;
  const r = A.armarTransporte({ v: 1, ciudad: 'puerto', caja: CAJA_J, bus: [],
    est: [
      E(0, -1100, { name: 'Uno', amenity: 'ferry_terminal' }), E(800, -1100, { name: 'Dos', amenity: 'ferry_terminal' }), E(1600, -1100, { name: 'Tres', amenity: 'ferry_terminal' }),
      E(800, -300, { name: 'Msc croisère Terminal', amenity: 'ferry_terminal', operator: 'Msc Croisère', public_transport: 'station' }),
      E(800, 500, { name: 'Muelle Este', amenity: 'ferry_terminal', operator: 'Harbour Cruises Ltd', public_transport: 'station' }),
      E(800, 1300, { name: 'Paseos del Canal', amenity: 'ferry_terminal', public_transport: 'station' }),
      E(800, 2100, { name: 'Muelle Oeste', amenity: 'ferry_terminal', public_transport: 'station' }),
    ],
    rutas: [
      R({ route: 'ferry', ref: 'F1' }, [S(0, -1100, 'Uno'), S(800, -1100, 'Dos'), S(1600, -1100, 'Tres')]),
      R({ route: 'ferry', ref: '2', name: 'Sunset River Cruise' }, [S(0, -1100, 'Uno'), S(1600, -1100, 'Tres')]),
      R({ route: 'ferry', name: 'Blue Line: Harbour cruise' }, [S(0, -1100, 'Uno'), S(800, -1100, 'Dos')]),
      R({ route: 'ferry' }, [S(0, -1100, 'Uno'), S(800, -1100, 'Dos')]),
      R({ route: 'ferry', ref: ' ' }, [S(800, -1100, 'Dos'), S(1600, -1100, 'Tres')]),
    ] }, { fuera: [{ medio: 'barco', name: 'Paseos del Canal', motivo: 'barco turístico por el canal' }] });
  const mot = q => (r.control.descartes.find(x => x.que.includes(q)) || {}).motivo;
  t(JSON.stringify(r.datos.e.map(e => e[1])) === JSON.stringify(['Dos', 'Muelle Oeste', 'Tres', 'Uno']), 'barcos: de los terminales sin línea entra solo el que no es de paseos', r.datos.e.map(e => e[1]));
  t(mot('Msc') === 'barco turístico' && mot('Muelle Este') === 'barco turístico', 'barcos: un terminal de cruceros queda afuera aunque el nombre esté mal escrito («croisère») o solo lo diga quien lo opera', [mot('Msc'), mot('Muelle Este')]);
  t(mot('Paseos del Canal') === 'barco turístico por el canal', 'ajustes: una estación se saca a mano por su nombre, con su motivo', mot('Paseos del Canal'));
  t(JSON.stringify(r.datos.l.map(l => l[1])) === JSON.stringify(['F1']) && mot('Sunset') === 'barco turístico' && mot('Blue Line') === 'barco turístico', 'barcos: un paseo turístico queda afuera aunque tenga número («2 · Sunset River Cruise») o lo diga después de los dos puntos', [r.datos.l.map(l => l[1]), mot('Sunset'), mot('Blue Line')]);
  const sinNada = r.control.descartes.filter(x => x.motivo === 'sin número ni nombre').reduce((n, x) => n + x.n, 0);
  t(sinNada === 2 && !r.datos.l.some(l => l[1] === '?'), 'líneas: los recorridos sin número ni nombre no entran (antes se juntaban todos en una línea «?»)', [sinNada, r.datos.l.map(l => l[1])]);
}
// el número de vía o de andén no es parte del nombre: la parada «Atocha - Vía 6» es la estación «Atocha-Cercanías», no otra estación
{
  nk = 0;
  const r = A.armarTransporte({ v: 1, ciudad: 'andenes', caja: CAJA_J, bus: [],
    est: [
      E(0, 0, { name: 'Atocha-Cercanías', railway: 'station', train: 'yes' }),
      E(-200, -100, { name: 'Madrid-Puerta de Atocha-Almudena Grandes', railway: 'station', train: 'yes' }),
      E(0, 2000, { name: 'Nuevos Ministerios', railway: 'station' }),
      E(0, 4000, { name: 'Madrid-Chamartín-Clara Campoamor', railway: 'station' }),
      E(0, 6000, { name: 'Canary Wharf', railway: 'station' }),
      E(0, 8000, { name: 'Hauptbahnhof', railway: 'station' }),
      E(0, 10000, { name: 'Lejana Norte', railway: 'station' }),
      E(5000, 0, { name: 'Gran Vía', railway: 'station', station: 'subway' }),
    ],
    rutas: [
      R({ route: 'train', ref: 'C-3', service: 'commuter' }, [S(110, -140, 'Atocha - Vía 6'), S(150, 2100, 'Nuevos Ministerios Vía 8'), S(180, 4090, 'Madrid-Chamartín-Clara Campoamor (Vía 3)'), S(150, 6120, 'Canary Wharf Platforms 3 & 4'), S(120, 8150, 'Hauptbahnhof Gleis 12')]),
      R({ route: 'train', ref: 'C-4', service: 'commuter' }, [S(-90, 120, 'Atocha - Vía 2'), S(-150, 2100, 'Nuevos Ministerios - Vía 2'), S(0, 10350, 'Lejana')]),
    ] });
  const nom = r.datos.e.map(e => e[1]), i = n => nom.indexOf(n);
  t(JSON.stringify(nom) === JSON.stringify(['Gran Vía', 'Atocha-Cercanías', 'Canary Wharf', 'Hauptbahnhof', 'Lejana', 'Lejana Norte', 'Madrid-Chamartín-Clara Campoamor', 'Madrid-Puerta de Atocha-Almudena Grandes', 'Nuevos Ministerios']),
    'andenes: «X - Vía 6», «X (Vía 3)», «X Platforms 3 & 4» y «X Gleis 12» no crean otra estación; «Gran Vía» conserva su nombre', nom);
  const c3 = r.datos.l.find(l => l[1] === 'C-3'), c4 = r.datos.l.find(l => l[1] === 'C-4');
  t(c3 && JSON.stringify(c3[3]) === JSON.stringify([[i('Atocha-Cercanías'), i('Nuevos Ministerios'), i('Madrid-Chamartín-Clara Campoamor'), i('Canary Wharf'), i('Hauptbahnhof')]]),
    'andenes: la línea pasa por las estaciones de siempre («Atocha», a 178 m y sin el mismo nombre, es «Atocha-Cercanías»: la más cercana cuyo nombre lo contiene)', c3 && c3[3]);
  t(c4 && JSON.stringify(c4[3]) === JSON.stringify([[i('Atocha-Cercanías'), i('Nuevos Ministerios'), i('Lejana')]]),
    'andenes: entre dos estaciones cuyo nombre contiene el de la parada gana la más cercana; a más de 300 m ya es otra estación («Lejana»)', c4 && c4[3]);
}
// el paso del nombre contenido solo mira estaciones de OpenStreetMap: dos paradas distintas de una línea («Rua da Graça» y «Graça», a 216 m) no se unen entre sí
{
  nk = 0;
  const r = A.armarTransporte({ v: 1, ciudad: 'contenidas', caja: CAJA_J, bus: [], est: [],
    rutas: [R({ route: 'tram', ref: '28' }, [S(0, 0, 'Rua da Graça'), S(216, 0, 'Graça'), S(900, 0, 'Sapadores')])] });
  t(JSON.stringify(r.datos.e.map(e => e[1])) === JSON.stringify(['Graça', 'Rua da Graça', 'Sapadores']) && r.datos.l[0][3][0].length === 3, 'andenes: dos paradas distintas con un nombre contenido en el otro («Graça», «Rua da Graça») siguen siendo dos', r.datos.e.map(e => e[1]));
}
// el número de andén se saca solo si es una palabra aparte («Bolívia 3» no es «Bolí» + «vía 3»), y también cuando es un rango («Gleis 1-2»)
{
  nk = 0;
  const r = A.armarTransporte({ v: 1, ciudad: 'andenes2', caja: CAJA_J, bus: [], rutas: [],
    est: [E(0, 0, { name: 'Bolívia 3', railway: 'tram_stop' }), E(1000, 0, { name: 'Hauptbahnhof Gleis 1-2', railway: 'station' }), E(2000, 0, { name: 'Central Platforms 1–4', railway: 'station' })] });
  t(JSON.stringify(r.datos.e.map(e => e[1])) === JSON.stringify(['Bolívia 3', 'Central', 'Hauptbahnhof']), 'andenes: «Bolívia 3» conserva su nombre; «Gleis 1-2» y «Platforms 1–4» se sacan', r.datos.e.map(e => e[1]));
}
// los nombres que no usan letras latinas (griego, cirílico) también se comparan: las dos manos de una parada son una, y la parada de una línea es su estación
{
  nk = 0;
  const r = A.armarTransporte({ v: 1, ciudad: 'atenas', caja: CAJA_J, bus: [],
    est: [E(0, 0, { name: 'Σύνταγμα', railway: 'tram_stop' }), E(22, 0, { name: 'Σύνταγμα', railway: 'tram_stop' }), E(200, 0, { name: 'Ομόνοια', railway: 'tram_stop' }), E(1000, 0, { name: 'Сердика', railway: 'station', station: 'subway' })],
    rutas: [R({ route: 'tram', ref: 'Τ6' }, [S(165, 60, 'Σύνταγμα'), S(200, 0, 'Ομόνοια')]), R({ route: 'subway', ref: 'М1' }, [S(1000, 170, 'Сердика'), S(3000, 0, 'Опълченска')])] });
  const nom = r.datos.e.map(e => e[1]);
  t(JSON.stringify(nom) === JSON.stringify(['Опълченска', 'Сердика', 'Ομόνοια', 'Σύνταγμα']), 'otros alfabetos: dos «Σύνταγμα» a 22 m son una estación y la parada «Сердика» a 170 m es su estación (no otra)', nom);
  t(JSON.stringify(r.datos.l.map(l => [l[1], l[3]])) === JSON.stringify([['М1', [[1, 0]]], ['Τ6', [[3, 2]]]]), 'otros alfabetos: cada línea pasa por sus estaciones, no por la que quedó más cerca', r.datos.l.map(l => [l[1], l[3]]));
}
// lo crudo guarda el nombre en español, en inglés y el internacional (para las ciudades que no usan letras latinas) y si la estación está en desuso
{
  const r = C.reducirTransporte({ elements: [nodo(1, 48.85, 2.35, { railway: 'station', name: 'Σύνταγμα', 'name:es': 'Sintagma', 'name:en': 'Syntagma', int_name: 'Syntagma', disused: 'yes', abandoned: 'no', 'name:de': 'no hace falta' })] }, {}, CAJA);
  t(JSON.stringify(r.est[0].t) === JSON.stringify({ name: 'Σύνταγμα', 'name:es': 'Sintagma', 'name:en': 'Syntagma', int_name: 'Syntagma', railway: 'station', disused: 'yes', abandoned: 'no' }), 'reducir: guarda los nombres en español, inglés e internacional y las marcas de desuso', r.est[0].t);
}
// un nombre largo de línea se corta en una palabra, con puntos suspensivos
t(A.nombreLinea({ name: 'Marne Bois Bateau-Bus – Desserte semaine, itinéraire complet del domingo' }) === 'Marne Bois Bateau-Bus – Desserte semaine…', 'línea: un nombre largo se corta al final de una palabra y lo dice con «…»', A.nombreLinea({ name: 'Marne Bois Bateau-Bus – Desserte semaine, itinéraire complet del domingo' }));

// =============== generar.mjs: escribe los archivos de cada ciudad ===============
const G = await imp('../../scripts/transporte/generar.mjs');
t(!G.__falta, 'existe scripts/transporte/generar.mjs', G.__falta);
if (G.__falta) done();
{
  const { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os'); const { join } = await import('node:path'); const { pathToFileURL } = await import('node:url');
  const T = mkdtempSync(join(tmpdir(), 'tr-')), raw = join(T, 'raw'), out = join(T, 'out'), ctl = join(T, 'ctl'), eti = join(T, 'etiquetas.js');
  mkdirSync(join(raw, 'transporte'), { recursive: true });
  writeFileSync(join(raw, 'transporte', 'juguete.json'), JSON.stringify({ ...CRUDO(), bajado: '2026-12-26' }));
  writeFileSync(join(raw, 'transporte', 'vacia.json'), JSON.stringify({ v: 1, ciudad: 'vacia', bajado: '2026-12-26', caja: {}, est: [], bus: [], rutas: [] }));
  const r = await G.generar({ raw, out, controles: ctl, etiquetas: eti, ajustes: { juguete: AJ } });
  t(JSON.stringify(r.escritas) === '["juguete","vacia"]' && r.pasadas.length === 0, 'generar: escribe una ciudad por cada archivo crudo, en orden', r);
  const m = await import(pathToFileURL(join(out, 'juguete.js')).href);
  t(JSON.stringify(m.TRANSPORTE) === JSON.stringify(A.armarTransporte(CRUDO(), AJ).datos), 'generar: el archivo de la ciudad exporta TRANSPORTE con los datos armados (y sus ajustes)');
  const txt = readFileSync(join(out, 'juguete.js'), 'utf8');
  t(/OpenStreetMap/.test(txt.split('\n')[0]) && /ODbL/.test(txt.split('\n')[0]) && /2026-12-26/.test(txt.split('\n')[0]), 'generar: la primera línea nombra la fuente, su licencia y la fecha de la bajada', txt.split('\n')[0]);
  const md = readFileSync(join(ctl, 'juguete.md'), 'utf8');
  t(/tren nocturno/.test(md) && /barco turístico: se sube y se baja con un pase/.test(md) && /«metro u ómnibus»/.test(md) && /Metro[^\n]*5 estaciones[^\n]*2 líneas[^\n]*3 en el centro/i.test(md), 'generar: el control de la ciudad lista cantidades, descartes con su motivo y la etiqueta', md.slice(0, 400));
  const e = await import(pathToFileURL(eti).href);
  t(m.ETIQUETA === 'metro u ómnibus' && (await import(pathToFileURL(join(out, 'vacia.js')).href)).ETIQUETA === '', 'generar: el archivo de la ciudad exporta también su ETIQUETA (vacía si no hay nada que nombrar)', m.ETIQUETA);
  t(JSON.stringify(e.ETIQUETAS_TRANSPORTE) === JSON.stringify({ juguete: 'metro u ómnibus' }), 'generar: el archivo de etiquetas tiene una por ciudad con transporte, y nada para la que no tiene', e.ETIQUETAS_TRANSPORTE);
  const antes = readFileSync(join(out, 'juguete.js'), 'utf8');
  await G.generar({ raw, out, controles: ctl, etiquetas: eti, ajustes: { juguete: AJ } });
  t(readFileSync(join(out, 'juguete.js'), 'utf8') === antes, 'generar: correrlo de nuevo no cambia ni un byte');
  // una ciudad que pasa el tope no se escribe y queda avisada
  const out2 = join(T, 'out2');
  const r2 = await G.generar({ raw, out: out2, controles: join(T, 'ctl2'), etiquetas: join(T, 'eti2.js'), ajustes: {}, tope: 200 });
  t(r2.pasadas.length === 1 && r2.pasadas[0].id === 'juguete' && r2.pasadas[0].bytes > 200 && !existsSync(join(out2, 'juguete.js')) && existsSync(join(out2, 'vacia.js')), 'generar: la ciudad que pasa el tope de peso no se escribe y queda en la lista de avisos', r2);
  const r3 = await G.generar({ raw, out: join(T, 'out3'), controles: join(T, 'ctl3'), etiquetas: join(T, 'eti3.js'), ajustes: {}, ids: ['vacia', 'noexiste'] });
  t(JSON.stringify(r3.escritas) === '["vacia"]' && JSON.stringify(r3.faltan) === '["noexiste"]', 'generar: nombrando ciudades, arma solo esas y avisa de la que no tiene archivo crudo', r3);
  rmSync(T, { recursive: true, force: true });
}

// =============== El estado guardado: ver u ocultar las estaciones, y cada medio (S.tr) ===============
{
  const ST = await import('../../src/lib/state.js');
  const TODO = { on: true, metro: true, tranvia: true, tren: true, cable: true, barco: true }, igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const leer = guardado => ST.tripState(ST.importTrip(guardado));
  t(igual(ST.freshState().tr, TODO), 'estado: en un viaje nuevo las estaciones arrancan a la vista, con todos los medios', ST.freshState().tr);
  t(igual(leer({ onboarded: true }).tr, TODO), 'estado: un viaje guardado antes de esta versión (sin el dato) queda con todo a la vista', leer({ onboarded: true }).tr);
  t(igual(leer({ tr: { on: false, tren: false } }).tr, { ...TODO, on: false, tren: false }), 'estado: lo que el viajero apagó sigue apagado, y lo que faltaba queda prendido', leer({ tr: { on: false, tren: false } }).tr);
  t(igual(leer({ tr: 'x' }).tr, TODO) && igual(leer({ tr: null }).tr, TODO) && igual(leer({ tr: [false] }).tr, TODO), 'estado: un dato roto no rompe: queda todo a la vista');
  t(igual(leer({ tr: { on: 0, metro: 'no', otro: false } }).tr, TODO), 'estado: solo vale un «false» de verdad, y no se guarda una clave desconocida', leer({ tr: { on: 0, metro: 'no', otro: false } }).tr);
}

// =============== Los datos llegan a la app: el archivo de la ciudad, el registro y lo que dibuja el mapa ===============
{
  const { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os'); const { join } = await import('node:path');
  const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const F = await import('../../scripts/ciudades-fuente.mjs'), B = await import('../../scripts/ciudades-build.mjs');
  const T = mkdtempSync(join(tmpdir(), 'trb-')), dirT = join(T, 'tr'); mkdirSync(dirT);
  const TR = { v: 1, o: [47, 11], e: [[0, 'Alfa', 10000, 10000], [1, 'Beta', 20000, 20000], [2, 'Central', 30000, 30000], [3, 'Base', 40000, 40000], [4, 'Cima "1" <b>', 50000, 50000], [5, 'Muelle', 60000, 60000], [0, 'Gama', 70000, 70000], [0, 'Delta', 80000, 80001]],
    l: [[0, '1', 'ffcd00', [[0, 6]]], [0, '2', '', [[6, 7]]], [1, 'T3', '00aa00', [[1, 1]]], [0, 'X', 'javascript:alert(1)', [[7, 6]]]], bus: 12 };
  writeFileSync(join(dirT, 'conest.js'), 'export const TRANSPORTE = ' + JSON.stringify(TR) + ';\n');
  writeFileSync(join(dirT, 'sinest.js'), 'export const TRANSPORTE = ' + JSON.stringify({ v: 1, o: [0, 0], e: [], l: [], bus: 40 }) + ';\n');
  writeFileSync(join(dirT, 'rota.js'), 'export const OTRA = 1;\n');
  t(typeof F.transporteGenerado === 'function' && igual(await F.transporteGenerado('conest', dirT), TR), 'fuente: una ciudad con estaciones generadas trae sus datos de transporte');
  t(typeof F.transporteGenerado === 'function' && await F.transporteGenerado('sinest', dirT) === null && await F.transporteGenerado('noexiste', dirT) === null, 'fuente: una ciudad sin estaciones, o sin archivo, no tiene datos de transporte');
  let err = null; try { await F.transporteGenerado('rota', dirT); } catch (e) { err = String(e.message); }
  t(/TRANSPORTE/.test(err || ''), 'fuente: un archivo que no exporta TRANSPORTE tira un error (no se pierde en silencio)', err);
  t(!('tr' in await F.rawOf('roma')), 'fuente: una ciudad sin datos de transporte (Roma) no trae la clave «tr»');
  // el archivo que baja el teléfono
  const base = { mano: [{ id: 'x', name: 'X' }], gen: [], walks: [] };
  const out = join(T, 'ciudades'), r = await B.buildCityFiles(out, { fuente: async id => ({ ...base, ...(id === 'con' ? { tr: TR } : {}) }), ids: ['con', 'sin'] });
  const cuerpo = id => readFileSync(join(out, r.manifest[id]), 'utf8');
  t(cuerpo('sin') === `(self.__BC=self.__BC||{})["sin"]=${JSON.stringify(base)};\n`, 'archivo de una ciudad sin transporte: es, byte por byte, el de siempre (no cambia su nombre ni se vuelve a bajar)', cuerpo('sin').slice(0, 120));
  const m = /\]=(.*);\n$/s.exec(cuerpo('con'));
  t(!!m && igual(JSON.parse(m[1]).tr, TR) && igual(JSON.parse(m[1]).mano, base.mano), 'archivo de una ciudad con transporte: lleva sus estaciones y líneas en «tr»');
  // el registro de la app
  const D = await import('../../src/data/index.js');
  D.registerCity('zz-con', { ...base, tr: TR }); D.registerCity('zz-sin', base); D.registerCity('zz-rota', { ...base, tr: 'x' }); D.registerCity('zz-rota2', { ...base, tr: { e: 'x', l: [] } }); D.registerCity('zz-vacia', { ...base, tr: { v: 1, o: [0, 0], e: [], l: [] } }); D.registerCity('zz-sino', { ...base, tr: { v: 1, e: [[0, 'A', 1, 1]], l: [] } });
  t(typeof D.cityTransport === 'function' && igual(D.cityTransport('zz-con'), TR), 'registro: la ciudad cargada con «tr» da sus datos de transporte');
  t(typeof D.cityTransport === 'function' && ['zz-sin', 'zz-rota', 'zz-rota2', 'zz-vacia', 'zz-sino', 'zz-nunca'].every(id => D.cityTransport(id) === null),
    'registro: sin «tr» (ciudad sin datos o archivo viejo en el teléfono), con «tr» roto o vacío, o sin cargar: no hay transporte y nada se rompe');
  // lo que usa el mapa
  const ES = await imp('../../src/lib/estaciones.js');
  t(!ES.__falta, 'existe src/lib/estaciones.js', ES.__falta);
  if (ES.__falta) done();
  const ST = await import('../../src/lib/state.js'), TODO = ST.freshState().tr;
  t(igual(ES.MEDIOS_TR, A.MEDIOS), 'estaciones: la app y el generador nombran los medios igual y en el mismo orden', ES.MEDIOS_TR);
  t(igual(['on', ...ES.GRUPOS_TR.map(g => g.k)], Object.keys(TODO)) && ES.GRUPOS_TR.every(g => g.label && /^#[0-9a-f]{6}$/.test(g.color)), 'estaciones: hay un grupo de filtro por cada dato guardado (metro, tranvía, tren, funicular y teleférico, barco), con nombre y color', ES.GRUPOS_TR);
  t(igual(ES.gruposDe(TR), ['metro', 'tranvia', 'tren', 'cable', 'barco']) && igual(ES.gruposDe({ v: 1, o: [0, 0], e: [[1, 'B', 1, 1], [4, 'C', 1, 1]], l: [] }), ['tranvia', 'cable']) && igual(ES.gruposDe(null), []),
    'estaciones: los filtros de una ciudad son solo los de los medios que tiene');
  const g = ES.estacionesGeo(TR, TODO), de = n => g.features.find(f => f.properties.n === n);
  t(g.type === 'FeatureCollection' && g.features.length === 8 && g.features.every(f => f.type === 'Feature' && f.geometry.type === 'Point'), 'estaciones: con todo prendido, un punto por estación', g.features.length);
  t(igual(de('Alfa').geometry.coordinates, [11.1, 47.1]) && igual(de('Delta').geometry.coordinates, [11.80001, 47.8]) && de('Alfa').properties.m === 'metro' && de('Alfa').properties.g === 'metro' && de('Alfa').properties.i === 0, 'estaciones: cada punto lleva longitud y latitud, su medio, su grupo y su número', de('Alfa'));
  t(de('Cima "1" <b>').properties.m === 'tele' && de('Cima "1" <b>').properties.g === 'cable' && de('Base').properties.m === 'funi' && de('Base').properties.g === 'cable', 'estaciones: funicular y teleférico tienen cada uno su dibujo y comparten el filtro');
  t(de('Gama').properties.p < de('Alfa').properties.p && de('Alfa').properties.p < de('Central').properties.p && de('Central').properties.p < de('Beta').properties.p,
    'estaciones: si no entran todas, primero el metro (y la estación con más líneas), después el tren y al final el tranvía', g.features.map(f => [f.properties.n, f.properties.p]));
  t(ES.estacionesGeo(TR, { ...TODO, on: false }).features.length === 0 && ES.estacionesGeo(null, TODO).features.length === 0, 'estaciones: apagadas, o en una ciudad sin datos, no hay ningún punto');
  for (const gr of ES.GRUPOS_TR) {
    const f = ES.estacionesGeo(TR, { ...TODO, [gr.k]: false }).features;
    t(f.length > 0 && f.length < 8 && f.every(x => x.properties.g !== gr.k) && f.length === g.features.filter(x => x.properties.g !== gr.k).length, `estaciones: apagar «${gr.label}» saca solo las suyas`, f.length);
  }
  t(igual(ES.lineasDe(TR, 6), [{ medio: 'metro', ref: '1', color: '#ffcd00' }, { medio: 'metro', ref: '2', color: '' }, { medio: 'metro', ref: 'X', color: '' }]),
    'estaciones: las líneas de una estación, con su color validado (lo que no es rrggbb queda vacío aunque el archivo lo traiga)', ES.lineasDe(TR, 6));
  t(igual(ES.lineasDe(TR, 3), []) && igual(ES.lineasDe(TR, 99), []) && igual(ES.lineasDe(null, 0), []), 'estaciones: una estación sin líneas, un número que no existe o una ciudad sin datos dan una lista vacía');
  const rota = ES.estacionesGeo({ v: 1, o: [47, 11], e: [[0, 'A', 'x', 1], [9, 'B', 1, 1], null, [0, 'C', 1, 2]], l: [[0, '1', '', 'x'], null] }, TODO);
  t(rota.features.length === 1 && rota.features[0].properties.n === 'C', 'estaciones: un renglón roto (sin lugar, con un medio desconocido) se saltea sin romper el resto', rota.features);
  t(ES.estacionesGeo({ v: 1, e: [[0, 'C', 1, 2]], l: [] }, TODO).features.length === 0 && ES.estacionesGeo({ v: 1, o: ['x', 1], e: [[0, 'C', 1, 2]], l: [] }, TODO).features.length === 0, 'estaciones: sin un origen válido no se dibuja nada (antes que dibujar en cualquier lado)');
  // v58.55 · parte B: las estaciones que usa el viaje (tercer dato: sus números) se ven siempre y van marcadas con u = 1
  const uA = ES.estacionesGeo(TR, TODO, [0, 6]), marcadas = x => x.features.filter(f => f.properties.u === 1).map(f => f.properties.i).sort();
  t(uA.features.length === 8 && igual(marcadas(uA), [0, 6]) && uA.features.every(f => f.properties.u === 1 || !('u' in f.properties)), 'estaciones del viaje: con todo prendido están todas, y las del viaje van marcadas', uA.features.map(f => f.properties));
  const uB = ES.estacionesGeo(TR, { ...TODO, on: false }, [0, 6]);
  t(uB.features.length === 2 && igual(marcadas(uB), [0, 6]), 'estaciones del viaje: con «Estaciones» apagado quedan solo las del viaje', uB.features.map(f => f.properties));
  const uC = ES.estacionesGeo(TR, { ...TODO, metro: false }, [0, 6]);
  t(igual(marcadas(uC), [0, 6]) && uC.features.filter(f => f.properties.g === 'metro').length === 2, 'estaciones del viaje: con su medio filtrado, las del viaje siguen', uC.features.map(f => [f.properties.i, f.properties.g, f.properties.u]));
  t(ES.estacionesGeo(TR, { ...TODO, on: false }, []).features.length === 0 && ES.estacionesGeo(TR, { ...TODO, on: false }, null).features.length === 0 && ES.estacionesGeo(TR, { ...TODO, on: false }, 'x').features.length === 0
    && ES.estacionesGeo(TR, { ...TODO, on: false }, [99, -1, 'a', null, 2.5]).features.length === 0, 'estaciones del viaje: sin ninguna, o con números que no existen, apagadas no hay puntos');
  t(ES.estacionesGeo(TR, null, [0]).features.length === 1 && ES.estacionesGeo(null, TODO, [0]).features.length === 0, 'estaciones del viaje: sin filtros guardados se ven igual; sin datos de la ciudad, nada');
  rmSync(T, { recursive: true, force: true });
}

// el dibujo del tramo en transporte y las líneas repetidas de una estación
{
  const ES = await import('../../src/lib/estaciones.js');
  const ico = ES.iconoDeTramo;
  t(ico('vaporetto') === 'ship' && ico('barco') === 'ship' && ico('ómnibus o barco') === 'bus' && ico('ómnibus') === 'bus' && ico('metro, tranvía u ómnibus') === 'tram-front' && ico('tranvía u ómnibus') === 'tram-front' && ico('transporte público') === 'tram-front' && ico(undefined) === 'tram-front',
    'tramo: el dibujo es un barco si se va en vaporetto o en barco, un ómnibus si el ómnibus es lo primero que tiene la ciudad, y el de siempre en las demás');
  // la ventanita dice de dónde salen las líneas y que puede faltar alguna (revisión del 26/12/2026: lo no confirmado no se presenta como confirmado)
  const nota = ES.notaDeLineas;
  t(typeof nota === 'function' && nota('metro', 4) === 'Líneas según OpenStreetMap: puede faltar alguna.' && nota('barco', 1) === nota('metro', 4), 'ventanita: con líneas, dice que salen de OpenStreetMap y que puede faltar alguna', typeof nota === 'function' && nota('metro', 4));
  // sin líneas, la nota habla de lo que Belanco tiene cargado, no de lo que hay: muchas veces OpenStreetMap sí tiene la línea y es el generador el que
  // no la carga (un tren que no dice su tipo de servicio, una estación gemela a pocos metros). Revisión del 26/12/2026, ronda 2.
  t(typeof nota === 'function' && nota('barco', 0) === 'No tenemos cargadas las líneas de esta estación.' && nota('tele', 0) === nota('barco', 0) && nota('metro', 0) === nota('barco', 0), 'ventanita: sin líneas, dice que no las tenemos cargadas (no que no pase ninguna)', typeof nota === 'function' && nota('barco', 0));
  t(typeof nota === 'function' && nota('tren', 2) === 'Solo trenes de cercanías, según OpenStreetMap: puede faltar alguno.' && nota('tren', 0) === 'No tenemos cargados los trenes de esta estación.', 'ventanita: en una estación de tren aclara que solo se muestran los de cercanías; sin ninguno, que no los tenemos cargados', typeof nota === 'function' && [nota('tren', 2), nota('tren', 0)]);
  const rep = { v: 1, o: [47, 11], e: [[2, 'Central', 1, 1], [2, 'Norte', 9, 9]], l: [[2, 'SWR', '', [[0, 1]]], [2, 'SWR', '112233', [[1, 0]]], [2, 'S1', '', [[0, 1]]]] };
  t(JSON.stringify(ES.lineasDe(rep, 0)) === JSON.stringify([{ medio: 'tren', ref: 'SWR', color: '#112233' }, { medio: 'tren', ref: 'S1', color: '' }]), 'estaciones: dos líneas que se llaman igual en la misma estación se muestran una sola vez (con el color de la que lo tenga)', ES.lineasDe(rep, 0));
}

// =============== La etiqueta del transporte de cada ciudad (y el armado, que no cambia) ===============
{
  await import('../support/cargar-todo.mjs');
  const { getCity } = await import('../../src/data/cities.js');
  const et = id => (getCity(id).transit || {}).label;
  t(et('paris') === 'metro, tranvía u ómnibus', 'etiqueta de París: «metro, tranvía u ómnibus»', et('paris'));
  t(et('innsbruck') === 'tranvía u ómnibus', 'etiqueta de Innsbruck: «tranvía u ómnibus»', et('innsbruck'));
  t(et('hallstatt') === 'ómnibus o barco', 'etiqueta de Hallstatt: «ómnibus o barco»', et('hallstatt'));
  const v = getCity('venecia').transit, l = getCity('lisboa');
  t(v.label === 'vaporetto' && v.base === 12 && v.speed === 13 && v.water === true, 'Venecia conserva lo escrito a mano: «vaporetto» y sus tiempos', v);
  t(l.transit.label === 'metro, tranvía u ómnibus' && l.walkFactor === 1.25, 'Lisboa conserva lo escrito a mano', l.transit);
  t(et('roma') === undefined, 'una ciudad sin datos de transporte (Roma) no tiene etiqueta: la app dice «transporte público»', et('roma'));
  // el armado: mismos tramos, minutos y kilómetros con la etiqueta nueva que sin ella; solo cambia el texto
  const D = await import('../../src/data/index.js'), { simulate } = await import('../../src/lib/optimizer.js');
  D.setCityData('paris');
  const ids = ['pantheon', 'notredame', 'saintechapelle', 'louvre', 'orsay', 'orangerie', 'sacrecoeur'].filter(id => D.BY_ID[id]);
  const ctx = { fixed: {}, outside: {}, after: {}, wd: 3, month: 5, hotel: { lat: 48.8656, lng: 2.3212 }, city: 'paris', profile: { fitness: 2, priority: 'comodidad' }, prefs: {} };
  const tramos = sim => sim.steps.map(s => s.leg && [s.leg.mode, s.leg.min, s.leg.km]), textos = sim => [...new Set(sim.steps.filter(s => s.leg && s.leg.mode === 'transit').map(s => s.leg.label))];
  const con = simulate(ids, ctx), paris = getCity('paris'), guardada = paris.transit;
  paris.transit = undefined;
  const sin = simulate(ids, ctx);
  paris.transit = guardada;
  t(ids.length >= 6 && textos(con).length === 1 && textos(con)[0] === 'metro, tranvía u ómnibus' && textos(sin)[0] === 'transporte público', 'armado: los tramos en transporte de París dicen «metro, tranvía u ómnibus» (antes, «transporte público»)', [textos(con), textos(sin)]);
  t(JSON.stringify(tramos(con)) === JSON.stringify(tramos(sin)) && con.end === sin.end && con.walkKm === sin.walkKm, 'armado: con la etiqueta nueva, cada tramo va en el mismo medio y dura y mide lo mismo; el día termina a la misma hora', [con.end, sin.end]);
}

// =============== v58.55 · parte B: hacia dónde va cada línea (la «dirección» del tramo) ===============
// Una secuencia se guarda en un solo sentido y cortada por la caja de la ciudad: su última estación NO es siempre la punta de la línea (el RER A de París
// queda cortado en «Saint-Maur Créteil» y va a «Boissy-Saint-Léger»). Formato (compacto, por el tope de peso: Berlín quedaba afuera con los nombres repetidos):
//   datos.p = los nombres de las puntas que no son una estación de la ciudad, ordenados y sin repetir (no está si no hay ninguno);
//   línea[4] = por cada secuencia, dos valores seguidos (hacia el final, hacia el principio): 0 = la punta es la estación del extremo;
//              n = datos.p[n - 1]; [n, m] = varias; [] = no se sabe (no se dice dirección). No está si toda la línea es 0.
//              -1 (solo en «hacia el principio») = la secuencia no se viaja al revés: es de una sola mano (revisión del 26/12/2026).
// «puntas(datos, línea)» lo desarma: por secuencia [hacia el final, hacia el principio], con 1 = la estación del extremo, 0 = ese sentido no se viaja
// y [nombres] en los otros casos.
const puntas = (d, l) => l[3].map((_, s) => [0, 1].map(k => { const v = l[4] ? l[4][2 * s + k] : 0; return v === 0 ? 1 : v === -1 ? 0 : (Array.isArray(v) ? v : [v]).map(n => (d.p || [])[n - 1]); }));
{
  const caja = { s: 47.2, w: 11.3, n: 47.3, e: 11.5 };
  const arma = (rutas, ajustes) => A.armarTransporte({ v: 1, ciudad: 'puntas', caja, est: [], bus: [], rutas }, ajustes);
  const P3 = (x0 = 0) => [S(x0, 0, 'Uno'), S(x0 + 600, 0, 'Dos'), S(x0 + 1200, 0, 'Tres')], inv = p => [...p].reverse();
  const de = (r, ref) => r.datos.l.find(l => l[1] === ref), pu = (r, ref) => JSON.stringify(puntas(r.datos, de(r, ref)));
  // entera, con «to» igual a su última parada: la punta es la estación, y no se guarda nada
  let r = arma([R({ route: 'subway', ref: '1', from: 'Uno', to: 'Tres' }, P3()), R({ route: 'subway', ref: '1', from: 'Tres', to: 'Uno' }, inv(P3()))]);
  t(pu(r, '1') === '[[1,1]]' && de(r, '1').length === 4 && !('p' in r.datos), 'puntas: una línea entera cuyas puntas son sus estaciones de los extremos no guarda nada (ni lista de nombres)', [de(r, '1'), r.datos.p]);
  // cortada por la caja: la punta es la que dice OpenStreetMap, no la última estación cargada; varias puntas (ramas afuera) van todas
  r = arma([R({ route: 'train', ref: 'A', service: 'commuter', from: 'Lejos Oeste', to: 'Lejos Este' }, P3(), 9), R({ route: 'train', ref: 'A', service: 'commuter', from: 'Lejos Este', to: 'Lejos Oeste' }, inv(P3()), 9),
    R({ route: 'train', ref: 'A', service: 'commuter', from: 'Otra Rama', to: 'Lejos Este' }, P3(), 12), R({ route: 'train', ref: 'A', service: 'commuter', from: 'Lejos Este', to: 'Otra Rama' }, inv(P3()), 12)]);
  const pa = de(r, 'A'), fin = pa && r.datos.e[pa[3][0][pa[3][0].length - 1]][1], a = pa && puntas(r.datos, pa)[0];
  t(pa && pa[3].length === 1 && a && JSON.stringify(fin === 'Tres' ? a : [a[1], a[0]]) === '[["Lejos Este"],["Lejos Oeste","Otra Rama"]]', 'puntas: una línea cortada por la caja lleva las puntas que dice OpenStreetMap, todas las de cada lado', [pa, r.datos.p]);
  t(JSON.stringify(r.datos.p) === '["Lejos Este","Lejos Oeste","Otra Rama"]' && pa[4].length === 2, 'puntas: los nombres van una sola vez, ordenados, en la lista de la ciudad', [r.datos.p, pa[4]]);
  // un solo sentido cargado: el otro sale de su «from»
  r = arma([R({ route: 'tram', ref: '5', from: 'Cochera', to: 'Playa' }, P3(), 4)]);
  t(pu(r, '5') === '[[["Playa"],["Cochera"]]]', 'puntas: con un solo sentido cargado, la vuelta va hacia donde sale la ida', de(r, '5'));
  // sin «from» ni «to»: entera, las estaciones de los extremos; cortada, no se sabe
  r = arma([R({ route: 'tram', ref: '6' }, P3()), R({ route: 'tram', ref: '7' }, P3(2000), 3)]);
  t(pu(r, '6') === '[[1,1]]' && pu(r, '7') === '[[[],[]]]', 'puntas: sin «to» ni «from», una línea entera usa sus extremos y una cortada no dice nada', [de(r, '6'), de(r, '7')]);
  // el mismo nombre escrito distinto es una sola punta; un texto larguísimo no entra
  r = arma([R({ route: 'tram', ref: '8', from: 'A', to: 'Saint-Germain-en-Laye' }, P3(), 2), R({ route: 'tram', ref: '8', from: 'B', to: 'saint germain en laye' }, P3(), 5), R({ route: 'tram', ref: '8', from: 'C', to: 'x'.repeat(80) }, P3(), 6)]);
  t(JSON.stringify(puntas(r.datos, de(r, '8'))[0][0]) === '["Saint-Germain-en-Laye"]', 'puntas: el mismo nombre con otra ortografía no se repite, y uno de más de 40 letras no entra', [de(r, '8'), r.datos.p]);
  // una variante corta (contenida en la larga) no agrega su punta: ese tren no llega a todas las estaciones de la secuencia
  r = arma([R({ route: 'subway', ref: '9', from: 'Uno', to: 'Cuatro' }, [...P3(), S(1800, 0, 'Cuatro')]), R({ route: 'subway', ref: '9', from: 'Uno', to: 'Tres' }, P3())]);
  t(pu(r, '9') === '[[1,1]]' && de(r, '9')[3].length === 1, 'puntas: un servicio corto, contenido en el largo, no suma su punta', de(r, '9'));
  // la punta escrita con el barrio adelante («Mitte, Tres») o con otra forma del mismo nombre es la estación del extremo
  r = arma([R({ route: 'tram', ref: '10', from: 'Ciudad Uno', to: 'Mitte, Tres' }, P3()), R({ route: 'tram', ref: '11', from: 'Lejísimos', to: 'Tres (andén 2)' }, P3(3000), 7)]);
  t(pu(r, '10') === '[[1,1]]' && pu(r, '11') === '[[1,["Lejísimos"]]]', 'puntas: «Mitte, Tres» o «Tres (andén 2)» es la estación «Tres» (también en una línea cortada del otro lado)', [de(r, '10'), de(r, '11')]);
  // las mismas palabras en otro orden («Noisy-le-Sec-Gare» y «Gare de Noisy-le-Sec») también son el mismo lugar
  r = arma([R({ route: 'tram', ref: '14', from: 'Uno Gare', to: 'Tres-Gare' }, [S(6000, 0, 'Gare de Uno'), S(6600, 0, 'Dos'), S(7200, 0, 'Gare de Tres')])]);
  t(pu(r, '14') === '[[1,1]]', 'puntas: el mismo nombre con las palabras en otro orden es la estación del extremo', [de(r, '14'), r.datos.p]);
  // entera, pero el cartel dice otra cosa que la última parada (un lazo al final): vale el cartel. Si lo que dice es la PRIMERA parada, el dato se contradice: vale la estación
  r = arma([R({ route: 'tram', ref: '12', from: 'Uno', to: 'Estación Central' }, P3()), R({ route: 'tram', ref: '13', from: 'Tres', to: 'Uno' }, P3(3000))]);
  t(pu(r, '12') === '[[["Estación Central"],1]]' && pu(r, '13') === '[[1,1]]', 'puntas: en una línea entera vale el cartel si no es la última parada; si nombra la primera, se usa la estación del extremo', [de(r, '12'), de(r, '13'), r.datos.p]);
  // el mismo recorrido con un servicio que termina en la última estación cargada y otro que sigue afuera: las dos puntas
  r = arma([R({ route: 'train', ref: 'B', service: 'commuter', from: 'Uno', to: 'Tres' }, P3()), R({ route: 'train', ref: 'B', service: 'commuter', from: 'Uno', to: 'Aeropuerto' }, P3(), 5)]);
  t(pu(r, 'B') === '[[["Aeropuerto","Tres"],1]]', 'puntas: si un servicio termina en la estación del extremo y otro sigue afuera, van las dos', [de(r, 'B'), r.datos.p]);
  t(r.datos.l.every(l => l.length === 4 || (Array.isArray(l[4]) && l[4].length === 2 * l[3].length)), 'puntas: cada línea lleva dos valores por secuencia, o nada', r.datos.l);
  const otro = arma([R({ route: 'train', ref: 'B', service: 'commuter', from: 'Uno', to: 'Aeropuerto' }, P3(), 5), R({ route: 'train', ref: 'B', service: 'commuter', from: 'Uno', to: 'Tres' }, P3())]);
  t(JSON.stringify(otro.datos) === JSON.stringify(r.datos), 'puntas: el orden de los recorridos en lo crudo no cambia el resultado', [otro.datos.l, r.datos.l]);

  // ===== Sentidos (revisión independiente del 26/12/2026): una secuencia guardada NO se viaja siempre en los dos sentidos =====
  // Antes se guardaba cada recorrido una vez y la app lo recorría al derecho y al revés: en el anillo de Berlín proponía el S41 (horario) para ir en
  // sentido antihorario, y en una línea con paradas de una sola mano (Metro 10 de París, tranvías de Lisboa) mandaba a esperar donde el tren no pasa.
  const P4 = () => [S(0, 0, 'Uno'), S(600, 0, 'Dos'), S(1200, 0, 'Tres'), S(1800, 0, 'Cuatro')], nom = (r, ref) => de(r, ref)[3].map(q => q.map(i => r.datos.e[i][1]).join('>'));
  // ida y vuelta con paradas distintas: cada recorrido vale en su sentido, y solo en ese
  r = arma([R({ route: 'tram', ref: '20', from: 'Uno', to: 'Cuatro' }, P4()), R({ route: 'tram', ref: '20', from: 'Cuatro', to: 'Uno' }, [S(1800, 0, 'Cuatro'), S(1200, 0, 'Tres'), S(600, 800, 'Otra'), S(0, 0, 'Uno')])]);
  t(JSON.stringify(nom(r, '20').sort()) === '["Cuatro>Tres>Otra>Uno","Uno>Dos>Tres>Cuatro"]' && pu(r, '20') === '[[1,0],[1,0]]', 'sentidos: ida y vuelta con paradas distintas son dos recorridos de una sola mano', [nom(r, '20'), de(r, '20')[4]]);
  // la vuelta cargada solo en un pedazo: el recorrido largo no se viaja al revés, y el pedazo de vuelta se guarda (antes se tiraba por estar «contenido»)
  r = arma([R({ route: 'tram', ref: '23', from: 'Uno', to: 'Cuatro' }, P4()), R({ route: 'tram', ref: '23', from: 'Tres', to: 'Uno' }, inv(P4()).slice(1))]);
  t(JSON.stringify(nom(r, '23')) === '["Uno>Dos>Tres>Cuatro","Tres>Dos>Uno"]' && pu(r, '23') === '[[1,0],[1,0]]', 'sentidos: si la vuelta está cargada solo en un pedazo, cada recorrido vale en su sentido y el pedazo se guarda', [nom(r, '23'), de(r, '23')[4]]);
  // un lazo (termina donde empieza) con un solo recorrido: una sola mano. Con el recorrido inverso cargado, las dos
  const lazo = () => [S(0, 0, 'Uno'), S(600, 0, 'Dos'), S(600, 600, 'Tres'), S(0, 600, 'Cuatro'), S(0, 0, 'Uno')];
  r = arma([R({ route: 'tram', ref: '21' }, lazo()), R({ route: 'tram', ref: '24' }, lazo()), R({ route: 'tram', ref: '24' }, inv(lazo()))]);
  t(pu(r, '21') === '[[1,0]]' && de(r, '21')[3].length === 1, 'sentidos: un lazo con un solo recorrido se viaja en un solo sentido', de(r, '21'));
  t(pu(r, '24') === '[[1,1]]' && de(r, '24')[3].length === 1 && de(r, '24').length === 4, 'sentidos: un lazo con sus dos recorridos se viaja en los dos (y no guarda nada de más)', de(r, '24'));
  // un recorrido que dice que es de ida y vuelta en uno solo (roundtrip=yes) es de una sola mano aunque la caja lo corte y no cierre
  r = arma([R({ route: 'tram', ref: '22', roundtrip: 'yes' }, P3(), 4)]);
  t(pu(r, '22') === '[[[],0]]', 'sentidos: un recorrido «roundtrip» cortado por la caja es de una sola mano', de(r, '22'));
  // si NINGÚN recorrido de la línea va para el otro lado, OpenStreetMap cargó un solo sentido para los dos (pasa en funiculares y teleféricos): se viaja en los dos
  r = arma([R({ route: 'funicular', ref: '25', from: 'Uno', to: 'Tres' }, P3()), R({ route: 'tram', ref: '26', from: 'Uno', to: 'Cuatro' }, P4()), R({ route: 'tram', ref: '26', from: 'Uno', to: 'Tres' }, P4().slice(0, 3))]);
  t(pu(r, '25') === '[[1,1]]' && pu(r, '26') === '[[1,1]]' && de(r, '26')[3].length === 1, 'sentidos: una línea con un solo sentido cargado (ninguno va para el otro lado) se viaja en los dos', [de(r, '25'), de(r, '26')]);
  t(r.datos.l.every(l => !l[4] || l[4].every((v, i) => v !== -1 || i % 2 === 1)), 'sentidos: el «no se viaja» solo va en el sentido hacia el principio', r.datos.l.map(l => l[4]));

  // ===== Cortes (misma revisión): una línea que sale de la caja de la ciudad y vuelve a entrar =====
  // Lo crudo solo dice cuántas paradas quedaron afuera, no dónde. Al sacarlas, dos estaciones lejanas quedaban seguidas: el C-7 de Madrid daba
  // «1 parada» de Ramón y Cajal a Pozuelo (10 km y 12 paradas afuera). Regla: en un recorrido con paradas afuera, un salto de más de 2 km y de más de
  // 3 veces lo normal en esa línea se corta (son dos recorridos). Un salto así que es de verdad (un puente, un tramo sin paradas) se confirma en ajustes.mjs.
  const largo = () => [S(0, 0, 'Uno'), S(600, 0, 'Dos'), S(1200, 0, 'Tres'), S(10200, 0, 'Lejos'), S(10800, 0, 'Mas'), S(11400, 0, 'Fin')];
  const C7 = fuera => [R({ route: 'train', ref: 'C7', service: 'commuter', from: 'Uno', to: 'Fin' }, largo(), fuera), R({ route: 'train', ref: 'C7', service: 'commuter', from: 'Fin', to: 'Uno' }, inv(largo()), fuera)];
  r = arma(C7(12));
  const sal = r.control.saltos || [];
  t(JSON.stringify(nom(r, 'C7').sort()) === '["Lejos>Mas>Fin","Uno>Dos>Tres"]' || JSON.stringify(nom(r, 'C7').sort()) === '["Fin>Mas>Lejos","Tres>Dos>Uno"]' || JSON.stringify(nom(r, 'C7').map(x => x.split('>').sort().join()).sort()) === '["Dos,Tres,Uno","Fin,Lejos,Mas"]',
    'cortes: un salto enorme en un recorrido con paradas afuera se corta: quedan dos recorridos', nom(r, 'C7'));
  t(sal.length === 1 && sal[0].cortado === true && /C7/.test(sal[0].linea) && [sal[0].de, sal[0].a].sort().join() === 'Lejos,Tres' && Math.abs(sal[0].km - 9) < 0.2 && sal[0].fuera === 12, 'cortes: el control dice qué se cortó, entre qué estaciones, de cuántos km y con cuántas paradas afuera', sal);
  const pC = puntas(r.datos, de(r, 'C7')), nC = nom(r, 'C7'), iU = nC.findIndex(x => /Uno/.test(x)), haciaFin = nC[iU].startsWith('Uno') ? 0 : 1;
  t(JSON.stringify(pC[iU][haciaFin]) === '["Fin"]' && pC[iU][1 - haciaFin] === 1, 'cortes: cada pedazo sabe hacia dónde va el tren (la punta de verdad, del otro lado del corte)', [nC, pC]);
  r = arma(C7(0));
  t(de(r, 'C7')[3].length === 1 && de(r, 'C7')[3][0].length === 6 && (r.control.saltos || []).length === 0, 'cortes: sin paradas afuera no se corta nada (el recorrido está entero: ese salto es de verdad)', [nom(r, 'C7'), r.control.saltos]);
  r = arma(C7(12), { seguidas: [{ medio: 'tren', ref: 'C7', entre: ['Lejos', 'Tres'], motivo: 'puente sin paradas' }] });
  const conf = r.control.saltos || [];
  t(de(r, 'C7')[3].length === 1 && conf.length === 1 && conf[0].cortado === false && conf[0].motivo === 'puente sin paradas', 'cortes: un salto confirmado a mano en ajustes.mjs (con su motivo) no se corta, y el control lo dice', [nom(r, 'C7'), conf]);
  r = arma(C7(12), { seguidas: [{ medio: 'tren', ref: 'OTRA', entre: ['Lejos', 'Tres'], motivo: 'x' }, { medio: 'metro', ref: 'C7', entre: ['Lejos', 'Tres'], motivo: 'x' }, { medio: 'tren', ref: 'C7', entre: ['Lejos', 'Dos'], motivo: 'x' }] });
  t(de(r, 'C7')[3].length === 2, 'cortes: la confirmación vale solo para esa línea, ese medio y esas dos estaciones', nom(r, 'C7'));
  // un salto largo que es lo normal en la línea (un tren con paradas cada 5 km) no se corta
  const ralo = () => [S(0, 0, 'Uno'), S(5000, 0, 'Dos'), S(10000, 0, 'Tres'), S(16000, 0, 'Cuatro'), S(21000, 0, 'Cinco')];
  r = arma([R({ route: 'train', ref: 'R1', service: 'commuter' }, ralo(), 9)]);
  t(de(r, 'R1')[3].length === 1 && (r.control.saltos || []).length === 0, 'cortes: un salto largo que es lo normal en esa línea no se corta', [nom(r, 'R1'), r.control.saltos]);
  // ronda 2 de la revisión: dos garantías que no tenían prueba
  // un salto de menos de 2 km no se corta aunque sea muchas veces lo normal de la línea (un tranvía con paradas cada 400 m y un cruce de 1,9 km)
  const corto = () => [S(0, 0, 'Uno'), S(400, 0, 'Dos'), S(800, 0, 'Tres'), S(1200, 0, 'Cuatro'), S(3100, 0, 'Cinco'), S(3500, 0, 'Seis')];
  r = arma([R({ route: 'tram', ref: 'T9' }, corto(), 5)]);
  t(de(r, 'T9')[3].length === 1 && de(r, 'T9')[3][0].length === 6 && (r.control.saltos || []).length === 0, 'cortes: un salto de menos de 2 km no se corta por más que sea varias veces lo normal', [nom(r, 'T9'), r.control.saltos]);
  // si el corte deja una estación sola, esa estación sigue teniendo la línea (en el mapa, parte A): el pedazo de una estación se guarda
  const sola = () => [S(0, 0, 'Sola'), S(9000, 0, 'Lejos'), S(9600, 0, 'Mas'), S(10200, 0, 'Fin'), S(10800, 0, 'Otro')];
  r = arma([R({ route: 'train', ref: 'S1', service: 'commuter' }, sola(), 7)]);
  const iSola = r.datos.e.findIndex(e => e[1] === 'Sola'), lS1 = de(r, 'S1');
  t(iSola >= 0 && lS1 && lS1[3].some(q => q.includes(iSola)) && !lS1[3].some(q => q.includes(iSola) && q.length > 1), 'cortes: una estación que queda sola de un lado del corte sigue mostrando la línea (y no queda unida al otro lado)', lS1 && lS1[3]);
  t(lS1 && (!lS1[4] || lS1[4].length === 2 * lS1[3].length), 'cortes: con un pedazo de una sola estación el dato de las puntas sigue bien formado', lS1 && lS1[4]);
}

// =============== v58.61 · Ciudades de montaña y Bergen: lo que apareció al leer sus controles ===============
// un funicular o un teleférico que por número lleva un código de horario («2440», «GB 2445») se nombra por sus puntas: el código no le dice nada a un viajero
{
  const n = A.nombreLinea;
  t(n({ ref: '2440', name: 'GB 2440: First => Grindelwald', from: 'First', to: 'Grindelwald' }, 'tele') === 'First–Grindelwald', 'línea: un teleférico con un código de horario por número se nombra por sus puntas', n({ ref: '2440', name: 'GB 2440: First => Grindelwald', from: 'First', to: 'Grindelwald' }, 'tele'));
  t(n({ name: 'GB 2445: Grindelwald → Männlichen', from: 'Grindelwald', to: 'Männlichen' }, 'tele') === 'Grindelwald–Männlichen' && n({ ref: '2463', name: 'FUN 2463: Allmendhubel => Mürren', from: 'Allmendhubel', to: 'Mürren' }, 'funi') === 'Allmendhubel–Mürren',
    'línea: vale también si el código está en el nombre («GB 2445: …») y para un funicular', [n({ name: 'GB 2445: Grindelwald → Männlichen', from: 'Grindelwald', to: 'Männlichen' }, 'tele'), n({ ref: '2463', from: 'Allmendhubel', to: 'Mürren' }, 'funi')]);
  t(n({ ref: '2440', from: 'A', to: 'B' }, 'metro') === '2440' && n({ ref: '2070', from: 'A', to: 'B' }, 'barco') === '2070' && n({ ref: '2440', from: 'A', to: 'B' }) === '2440', 'línea: en metro, tranvía, tren y barco el número se respeta siempre (ahí sí es la línea que busca el viajero)');
  t(n({ ref: '51E', from: 'A', to: 'B' }, 'funi') === '51E' && n({ ref: 'HBB', from: 'A', to: 'B' }, 'funi') === 'HBB' && n({ name: 'Fløibanen', from: 'A', to: 'B' }, 'funi') === 'Fløibanen' && n({ ref: '28', from: 'A', to: 'B' }, 'funi') === '28',
    'línea: un funicular con número corto, sigla o nombre propio no cambia («51E», «HBB», «Fløibanen»)');
  t(n({ ref: '2440' }, 'tele') === '2440' && n({ ref: '2440', from: 'First' }, 'tele') === '2440', 'línea: sin las dos puntas no hay con qué nombrarla: queda el código');
}
{
  nk = 0;
  const r = A.armarTransporte({ v: 1, ciudad: 'alpes', caja: CAJA_J, bus: [], est: [E(0, 0, { name: 'Pueblo (cable)', aerialway: 'station' }), E(-2000, 1030, { aerialway: 'station' })], rutas: [
    R({ route: 'aerialway', ref: '2440', name: 'GB 2440: Cumbre => Pueblo', from: 'Cumbre', to: 'Pueblo' }, [S(0, 3000, ''), S(0, 1500, 'Medio'), S(0, 0, 'Pueblo (cable)')]),
    R({ route: 'aerialway', ref: '2440', name: 'GB 2440: Pueblo => Cumbre', from: 'Pueblo', to: 'Cumbre' }, [S(0, 0, 'Pueblo (cable)'), S(0, 1500, 'Medio'), S(0, 3000, '')]),
    R({ route: 'aerialway', ref: '2442', name: 'GB 2442: Pueblo => Lejos', from: 'Pueblo', to: 'Lejos' }, [S(0, 0, 'Pueblo (cable)'), S(4000, 0, '')], 2),
    R({ route: 'funicular', name: 'Funicular del lago', from: 'Lago', to: 'Balcón' }, [S(2000, 0, ''), S(2000, 500, ''), S(2000, 900, '')]),
    R({ route: 'aerialway', name: 'Telesilla', from: 'Base', to: 'Mirador' }, [S(-2000, 0, 'Base'), S(-2000, 1000, '')]),
  ] });
  const d = r.datos, nom = l => l[3].map(q => q.map(i => d.e[i][1]).join('>')).join(' / ');
  const l40 = d.l.filter(l => l[0] === 4 && /Cumbre/.test(l[1]));
  t(l40.length === 1 && l40[0][1] === 'Cumbre–Pueblo' && l40[0][3].length === 1, 'armar: la ida y la vuelta de un teleférico con código siguen siendo una sola línea, con el nombre de sus puntas', d.l.map(l => l[1]));
  t(l40.length === 1 && nom(l40[0]) === 'Cumbre>Medio>Pueblo (cable)', 'armar: una parada sin nombre en la punta de un recorrido entero toma el nombre de esa punta («from» o «to»)', l40.map(nom));
  const l42 = d.l.find(l => l[0] === 4 && /Lejos/.test(l[1]));
  t(l42 && nom(l42) === 'Pueblo (cable)>', 'armar: si el recorrido sigue fuera de la ciudad, su última parada de adentro no es la punta: queda sin nombre', l42 && nom(l42));
  const ts = d.l.find(l => l[0] === 4 && l[1] === 'Telesilla');
  t(ts && nom(ts) === 'Base>Mirador' && d.e.filter(e => e[1] === 'Mirador').length === 1, 'armar: si la estación de la punta está en OpenStreetMap pero sin nombre, es esa misma estación la que toma el nombre (no se crea otra)', [ts && nom(ts), d.e.map(e => e[1])]);
  const fl = d.l.find(l => l[0] === 3);
  t(fl && nom(fl) === 'Lago>>Balcón', 'armar: las paradas sin nombre del medio quedan sin nombre (no se inventa)', fl && nom(fl));
}
// un tranvía o un tren que opera un museo no es transporte: sale los domingos de verano (el «Museumslinjen» de Bergen)
{
  nk = 0;
  const r = A.armarTransporte({ v: 1, ciudad: 'museo', caja: CAJA_J, bus: [], rutas: [], est: [
    E(0, 0, { name: 'Cine', railway: 'tram_stop', operator: 'Bergens Tekniske Museum', network: 'Museumslinjen' }),
    E(300, 0, { name: 'Plaza', railway: 'tram_stop', network: 'Tranvía del Museo' }),
    E(600, 0, { name: 'Apeadero', railway: 'halt', operator: 'Musée des transports' }),
    E(900, 0, { name: 'Museo', railway: 'tram_stop', operator: 'Tranvías de la ciudad' }),
    E(1200, 0, { name: 'Museum', railway: 'station', station: 'subway', network: 'Metro' }),
  ] });
  const mot = q => (r.control.descartes.find(x => x.que.includes(q)) || {}).motivo;
  t(mot('Cine') === 'tren turístico' && mot('Plaza') === 'tren turístico' && mot('Apeadero') === 'tren turístico', 'no son estaciones: las de un tranvía o un tren que opera un museo quedan afuera como «tren turístico»', [mot('Cine'), mot('Plaza'), mot('Apeadero')]);
  t(JSON.stringify(r.datos.e.map(e => e[1])) === JSON.stringify(['Museum', 'Museo']), 'no son estaciones: una parada que se llama «Museo» pero es de la red de la ciudad sí entra', r.datos.e.map(e => e[1]));
}

// =============== Los datos de las ciudades cargadas (lo que la revisión del 26/12/2026 encontró mirándolos) ===============
{
  const { readdirSync } = await import('node:fs');
  const ES = await import('../../src/lib/estaciones.js');
  const dir = new URL('../../src/data/transporte/', import.meta.url);
  const ciudades = readdirSync(dir).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort(), TR = {};
  for (const c of ciudades) TR[c] = (await import(new URL(c + '.js', dir).href)).TRANSPORTE;
  const todos = ciudades.flatMap(c => TR[c].e.map(e => c + ': ' + e[1]));
  t(ciudades.length >= 10 && todos.length > 2000, 'datos: están las ciudades cargadas', [ciudades.length, todos.length]);
  const anden = todos.filter(n => /\b(v[ií]a|platforms?|gleis|voie|binario)\s*\d/i.test(n));
  t(anden.length === 0, 'datos: ninguna estación lleva el número de vía o de andén en su nombre', anden.slice(0, 8));
  const noSon = todos.filter(n => /mercanc|ehemalig|güterbahnhof/i.test(n)).concat(ciudades.flatMap(c => TR[c].e.filter(e => e[0] === 5 && /crois|cruise/i.test(e[1])).map(e => c + ': ' + e[1])));
  t(noSon.length === 0, 'datos: ninguna playa de cargas, estación fuera de servicio ni terminal de cruceros', noSon.slice(0, 8));
  const de = (c, medio, nombres) => TR[c].e.filter(e => e[0] === medio && nombres.includes(e[1])).map(e => e[1]);
  t(de('berlin', 2, ['Rosengarten', 'Festplatz', 'Kalenderplatz', 'Heidehof', 'Buckower Damm']).length === 0, 'datos: en Berlín no está el trencito del parque (Britzer Garten)', de('berlin', 2, ['Rosengarten', 'Festplatz', 'Kalenderplatz', 'Heidehof', 'Buckower Damm']));
  t(de('londres', 5, ['London Waterbus', 'Thames River Boats']).length === 0, 'datos: en Londres no están los terminales de los barcos de paseo', de('londres', 5, ['London Waterbus', 'Thames River Boats']));
  const M = TR.madrid, atocha = M.e.findIndex(e => e[0] === 2 && e[1] === 'Atocha-Cercanías'), refs = atocha < 0 ? [] : ES.lineasDe(M, atocha).map(l => l.ref);
  t(['C-2', 'C-3', 'C-4', 'C-5', 'C-7', 'C-10'].every(x => refs.includes(x)), 'datos: en Madrid, «Atocha-Cercanías» tiene sus líneas (antes C-3 y C-4 estaban en otra estación, «Atocha - Vía 6»)', refs);
  t(M.e.filter(e => e[0] === 2 && /Chamartín/.test(e[1])).length === 1 && M.e.filter(e => e[0] === 2 && /^Atocha$/.test(e[1])).length === 0, 'datos: en Madrid, Chamartín y Atocha son una estación de tren cada una', M.e.filter(e => e[0] === 2 && /Chamart|Atocha/.test(e[1])).map(e => e[1]));
  t(!M.l.some(l => /Zaragoza/.test(l[1])), 'datos: en Madrid no hay una línea de cercanías «Zaragoza» (es una de media distancia mal anotada)', M.l.filter(l => /Zaragoza/.test(l[1])).map(l => l[1]));
  // v58.61: Zermatt, Grindelwald, Lauterbrunnen y Bergen
  const lin = c => (TR[c] ? TR[c].l.map(l => A.MEDIOS[l[0]] + ':' + l[1]) : []);
  t(['zermatt', 'grindelwald', 'lauterbrunnen', 'bergen'].every(c => TR[c]), 'datos: están Zermatt, Grindelwald, Lauterbrunnen y Bergen', ciudades);
  const codigos = ['grindelwald', 'lauterbrunnen', 'zermatt', 'bergen', 'innsbruck', 'hallstatt'].flatMap(c => lin(c).filter(x => /^(funi|tele):([A-Za-z]{1,4}[\s.-]*)?\d{3,}$/.test(x)).map(x => c + ' ' + x));
  t(codigos.length === 0, 'datos: ningún funicular ni teleférico se llama por un código de horario', codigos);
  t(lin('grindelwald').includes('tele:First–Grindelwald') && lin('lauterbrunnen').includes('tele:Lauterbrunnen–Grütschalp'), 'datos: el teleférico a First y el de Grütschalp se nombran por sus puntas', [lin('grindelwald'), lin('lauterbrunnen')]);
  t(!lin('bergen').some(x => /deltrinn|til Fyllingsdalen/.test(x)) && lin('bergen').includes('metro:1') && lin('bergen').includes('metro:2'), 'datos: en Bergen están las líneas 1 y 2 del Bybanen y no las relaciones de la obra de la línea 2', lin('bergen'));
  t(de('bergen', 1, ['Bergen Kino', 'Engen', 'Johanneskirken', 'Muséplassen', 'Møhlenpris']).length === 0 && de('bergen', 2, ['Helldal', 'Grimåsen', 'Brattland']).length === 0, 'datos: en Bergen no están las paradas del tranvía de museo ni los apeaderos del tren de museo', TR.bergen && TR.bergen.e.filter(e => e[0] === 1 || e[0] === 2).map(e => e[1]));
  const ET = (await import('../../src/data/transporte-etiquetas.js'));
  const etq = Object.values(ET).find(v => v && typeof v === 'object' && 'paris' in v) || {};
  t(etq.bergen === 'metro u ómnibus' && etq.zermatt === 'ómnibus' && etq.grindelwald === 'ómnibus' && etq.lauterbrunnen === 'ómnibus', 'datos: las etiquetas de las cuatro ciudades (Bergen sin «tranvía»: el único que hay es el de museo)', [etq.bergen, etq.zermatt, etq.grindelwald, etq.lauterbrunnen]);
  const pesadas = ciudades.filter(c => Buffer.byteLength(JSON.stringify(TR[c])) > A.TOPE_BYTES);
  t(pesadas.length === 0, 'datos: ninguna ciudad pasa el tope de peso', pesadas);
}

// v58.55: las puntas de las líneas que siguen fuera de la ciudad son las de verdad, no la estación donde las corta la caja
{
  const todas = async id => (await import(`../../src/data/transporte/${id}.js`)).TRANSPORTE;
  const paris = await todas('paris'), berlin = await todas('berlin');
  const planas = (d, l) => (l ? puntas(d, l).flat(2).filter(x => typeof x === 'string') : []);
  const rerA = paris.l.find(l => l[0] === 2 && l[1] === 'A'), m1 = paris.l.find(l => l[0] === 0 && l[1] === '1');
  t(rerA && planas(paris, rerA).includes('Boissy-Saint-Léger') && planas(paris, rerA).includes('Saint-Germain-en-Laye') && !planas(paris, rerA).includes('Saint-Maur Créteil'), 'datos: el RER A de París va a Boissy-Saint-Léger y a Saint-Germain-en-Laye, no a la estación del borde', rerA && rerA[4]);
  t(m1 && m1.length === 4, 'datos: el Metro 1 de París, que entra entero, usa sus estaciones de los extremos (no guarda puntas)', m1 && m1[4]);
  const s3 = berlin.l.find(l => l[1] === 'S3');
  t(s3 && planas(berlin, s3).some(n => /Erkner/.test(n)), 'datos: el S3 de Berlín va a Erkner', s3 && s3[4]);
  for (const id of ['berlin', 'brujas', 'hallstatt', 'innsbruck', 'lisboa', 'londres', 'madrid', 'oporto', 'paris', 'venecia']) {
    const d = await todas(id), P = d.p || [], num = n => Number.isInteger(n) && n >= 1 && n <= P.length;
    const mal = d.l.filter(l => l.length !== 4 && !(l.length === 5 && Array.isArray(l[4]) && l[4].length === 2 * l[3].length && l[4].some(v => v !== 0) && l[4].every((v, i) => v === 0 || (v === -1 && i % 2 === 1) || num(v) || (Array.isArray(v) && v.length !== 1 && v.every(num)))));
    const usados = new Set(d.l.flatMap(l => (l[4] || []).flat()).filter(n => n > 0));
    t(mal.length === 0, `datos: ${id}, todas las líneas llevan sus puntas bien formadas`, mal.slice(0, 2));
    t(P.every((n, i) => typeof n === 'string' && n && n.length <= 40 && (i === 0 || P[i - 1] < n)) && usados.size === P.length && (!('p' in d) || P.length > 0), `datos: ${id}, la lista de puntas está ordenada, sin repetir, y se usa entera`, [P.length, usados.size]);
    t(Buffer.byteLength(JSON.stringify(d)) <= A.TOPE_BYTES, `datos: ${id} sigue bajo el tope de peso con las puntas`, Buffer.byteLength(JSON.stringify(d)));
  }
  t(berlin.p && berlin.p.length > 0 && paris.p && paris.p.length > 0, 'datos: Berlín y París traen puntas fuera de la ciudad', [berlin.p && berlin.p.length, paris.p && paris.p.length]);
  // lo que encontró la revisión independiente del 26/12/2026 (sentidos y cortes)
  const madrid = await todas('madrid'), londres = await todas('londres');
  const unaMano = (d, l) => (l ? puntas(d, l).map(x => x[1] === 0) : []), seguidas = (d, l, a, b) => !!l && l[3].some(q => q.some((i, k) => k > 0 && [d.e[q[k - 1]][1], d.e[i][1]].sort().join('|') === [a, b].sort().join('|')));
  for (const ref of ['S41', 'S42']) { const l = berlin.l.find(x => x[1] === ref); t(l && l[3].length === 1 && unaMano(berlin, l)[0] === true, `datos: el ${ref} de Berlín (el anillo) se viaja en un solo sentido`, l && l[4]); }
  const m10 = paris.l.find(l => l[0] === 0 && l[1] === '10');
  t(m10 && m10[3].length >= 2 && unaMano(paris, m10).every(Boolean), 'datos: el Metro 10 de París (paradas de una sola mano en Auteuil) son dos recorridos, cada uno en su sentido', m10 && m10[4]);
  t(m1 && unaMano(paris, m1).every(x => !x), 'datos: el Metro 1 de París se viaja en los dos sentidos', m1 && m1[4]);
  const c7 = madrid.l.find(l => l[0] === 2 && l[1] === 'C-7'), c10 = madrid.l.find(l => l[0] === 2 && l[1] === 'C-10');
  t(c7 && !seguidas(madrid, c7, 'Ramón y Cajal', 'Pozuelo'), 'datos: el C-7 de Madrid no une Ramón y Cajal con Pozuelo como si fueran paradas seguidas (sale de la ciudad y vuelve)', c7 && c7[3].map(q => q.map(i => madrid.e[i][1]).join('>')));
  t(c10 && seguidas(madrid, c10, 'Madrid-Príncipe Pío', 'Aravaca'), 'datos: el C-10 de Madrid sí une Príncipe Pío con Aravaca (son seguidas de verdad: confirmado en ajustes.mjs)', c10 && c10[3].map(q => q.map(i => madrid.e[i][1]).join('>')));
  const t2 = londres.l.find(l => l[0] === 1 && l[1] === '2');
  t(t2 && !seguidas(londres, t2, 'Avenue Road', 'Morden Road'), 'datos: el tranvía 2 de Londres no une Avenue Road con Morden Road (sale de la ciudad y vuelve)', t2 && t2[3].map(q => q.length));
}
done();
