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
    R({ route: 'train', ref: 'TGV', service: 'high_speed' }, [S(5, 3005, 'Central'), S(0, 6000, 'Afueras')]),
    R({ route: 'train', ref: 'NJ 40', service: 'night' }, [S(5, 3005, 'Central'), S(0, 6000, 'Afueras')]),
    R({ route: 'train', name: 'Regional sin tipo' }, [S(5, 3005, 'Central'), S(0, 6000, 'Afueras')]),
    R({ route: 'funicular', name: 'Funicular del cerro' }, [S(6000, 5, 'Base'), S(6000, 1500, 'Medio')]),
    R({ route: 'aerialway', name: 'Cable' }, [S(6000, 1500, 'Medio', 'n'), S(6000, 2990, '', 'n')]),
    R({ route: 'ferry', ref: 'F1' }, [S(9000, 10, 'Muelle Norte', 'p'), S(9010, 2000, 'Muelle Sur', 'p')]),
    R({ route: 'ferry', name: 'Vuelta al lago con guía', tourism: 'yes' }, [S(9000, 10, 'Muelle Norte'), S(9000, 5000, 'Paseo en lancha')]),
    R({ route: 'ferry', name: 'Bus acuático', network: 'Turibarco' }, [S(9000, 10, 'Muelle Norte'), S(9500, 5000, 'Muelle sin línea')]),
    R({ route: 'tram', ref: 'T9' }, [S(4000, 0, '')], 12),                                                         // una sola parada dentro de la ciudad
  ] }; };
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
  const alfa = d.e[est.indexOf('metro:Alfa')], [la, lo] = en(0, 0);
  t(alfa[2] === +la.toFixed(5) && alfa[3] === +lo.toFixed(5), 'armar: la estación queda donde está su nodo, con 5 decimales (las paradas de la línea no la mueven)', alfa);
  const lin = d.l.map(l => M[l[0]] + ':' + l[1] + ':' + l[2]);
  t(JSON.stringify(lin) === JSON.stringify(['metro:1:ffcd00', 'metro:L2:00aa00', 'tranvia:T3:', 'tren:S1:00aa55', 'funi:Funicular del cerro:', 'tele:Cable:', 'barco:F1:']), 'armar: las líneas salen por medio y número; el color es rrggbb o vacío («red» y dos colores juntos no valen)', lin);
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
  t(c.etiqueta === 'metro, tranvía, ómnibus o barco' && A.etiquetaDe(d) === c.etiqueta, 'control: trae la etiqueta de la ciudad, la misma que sale de los datos', c.etiqueta);
  // el mismo crudo en otro orden da exactamente lo mismo
  const otro = CRUDO(); otro.est.reverse(); otro.rutas.reverse(); otro.bus.reverse();
  t(JSON.stringify(A.armarTransporte(otro, AJ).datos) === JSON.stringify(d), 'armar: lo crudo en otro orden da exactamente los mismos datos');
  t(JSON.stringify(A.armarTransporte(CRUDO(), AJ)) === JSON.stringify({ datos: d, control: c }), 'armar: dos corridas dan lo mismo, byte por byte');
  const sinAj = A.armarTransporte(CRUDO());
  t(sinAj.datos.l.some(l => l[1] === 'Bus acuático') && sinAj.datos.e.some(e => e[1] === 'Muelle sin línea'), 'armar: sin ajustes, la línea que nadie sacó entra con sus terminales');
  const nada = A.armarTransporte({ v: 1, ciudad: 'x', caja: {}, est: [], bus: [], rutas: [] });
  t(nada.datos.e.length === 0 && nada.datos.l.length === 0 && nada.control.etiqueta === '', 'armar: una ciudad sin nada da datos vacíos y ninguna etiqueta', nada.datos);
}
// la etiqueta de la ciudad: metro, tranvía, ómnibus y barco regular, los que tenga y en ese orden
{
  const D = (lineas, bus, est = []) => ({ v: 1, e: est, l: lineas.map(m => [A.MEDIOS.indexOf(m), '1', '', [[0, 1]]]), bus });
  const casos = [
    [D(['metro', 'tranvia'], 500), 'metro, tranvía u ómnibus'], [D(['tranvia'], 300), 'tranvía u ómnibus'], [D(['barco'], 21), 'ómnibus o barco'], [D([], 166), 'ómnibus'],
    [D(['metro', 'barco'], 0), 'metro o barco'], [D(['metro'], 2), 'metro'], [D([], 2), ''], [D(['tren', 'funi', 'tele'], 0), ''], [D(['tren', 'funi'], 40), 'ómnibus'],
    [D([], 0, [[1, 'a', 0, 0], [1, 'b', 0, 0], [1, 'c', 0, 0]]), 'tranvía'], [D([], 0, [[0, 'a', 0, 0], [0, 'b', 0, 0]]), ''],
  ];
  for (const [d, esperado] of casos) t(A.etiquetaDe(d) === esperado, `etiqueta: «${esperado || '(ninguna)'}»`, A.etiquetaDe(d));
}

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
  t(/tren nocturno/.test(md) && /barco turístico: se sube y se baja con un pase/.test(md) && /metro, tranvía, ómnibus o barco/.test(md) && /Metro[^\n]*5 estaciones[^\n]*2 líneas/i.test(md), 'generar: el control de la ciudad lista cantidades, descartes con su motivo y la etiqueta', md.slice(0, 400));
  const e = await import(pathToFileURL(eti).href);
  t(JSON.stringify(e.ETIQUETAS_TRANSPORTE) === JSON.stringify({ juguete: 'metro, tranvía, ómnibus o barco' }), 'generar: el archivo de etiquetas tiene una por ciudad con transporte, y nada para la que no tiene', e.ETIQUETAS_TRANSPORTE);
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

done();
