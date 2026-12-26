// v58.55 · Caminatas 4, parte B · Qué línea tomar en un tramo en transporte (definido con Franco el 26/12/2026).
// La estación se elige por lo que sirve, no por la distancia: primero una línea directa entre estaciones cercanas a las dos puntas; si no hay,
// una combinación (una sola). «Cerca» es el tramo máximo del nivel del viajero, con tope de 800 m. El armado no cambia: esto solo se muestra.
import { t, done } from './fakeenv.mjs';
const imp = async f => { try { return await import(f); } catch (e) { return { __falta: String(e.message).slice(0, 160) }; } };
const L = await imp('../../src/lib/lineas.js');
t(!L.__falta, 'existe src/lib/lineas.js', L.__falta);
const seguro = fn => { try { return fn(); } catch (e) { return { __error: String(e.message).slice(0, 120) }; } };
const ruta = (...a) => (L.buscarRuta ? seguro(() => L.buscarRuta(...a)) : { __error: 'falta buscarRuta' });

// Una red de juguete. Origen 48, 2: 450 unidades de latitud y 672 de longitud son unos 500 m.
const E = [
  [0, 'E0', 0, 0], [0, 'E1', 0, 672], [0, 'E2', 0, 1344], [0, 'E3', 0, 2016], [0, 'E4', 0, 2688], [0, 'E5', 0, 3360],   // 0-5: línea 1, de oeste a este
  [0, 'N0', 900, 2016], [0, 'N1', 450, 2016], [0, 'S1', -450, 2016], [0, 'S2', -900, 2016],                              // 6-9: línea 2, de norte a sur, cruza en E3
  [1, 'T0', 90, 3360], [1, 'T1', 90, 4032], [1, 'T2', 90, 4704],                                                          // 10-12: tranvía T3; T0 está a 100 m de E5
  [5, 'B0', -3000, 0], [5, 'B1', -3000, 672], [5, 'B2', -3000, 1344], [5, 'B3', -3500, 672],                              // 13-16: barco circular
  [0, 'Sin líneas', 430, 2100],                                                                                           // 17: una estación sin ninguna línea
  [1, 'X0', 5000, 0], [1, 'X1', 5000, 672],                                                                               // 18-19: un tranvía suelto, que no toca nada
  [0, 'R0', -6000, 0], [0, 'R1', -6000, 672], [0, 'R2', -6000, 1344], [0, 'R3', -6000, 2016], [0, 'R4', -5550, 1344],    // 20-24: línea 7, con dos ramas
  [0, 'Q0', 8000, 0], [0, 'Q1', 8000, 672], [0, 'Q2', 8000, 1344], [0, 'Q3', 8000, 2016],                                 // 25-28: «9» partida en dos entradas
];
const TR = { v: 1, o: [48, 2], e: E, bus: 0, l: [
  [0, '1', 'ffbe00', [[0, 1, 2, 3, 4, 5]]],
  [0, '2', '0064b0', [[6, 7, 3, 8, 9]]],
  [1, 'T3', '', [[10, 11, 12]]],
  [5, 'A', '', [[13, 14, 15, 16, 13]]],
  [1, 'X', '', [[18, 19]]],
  [0, '7', 'ff82b4', [[20, 21, 22, 23], [20, 21, 22, 24]]],
  [0, '9', '', [[25, 26]]], [0, '9', '', [[26, 27, 28]]],
] };
const P = (dLat, dLng) => ({ lat: 48 + dLat / 1e5, lng: 2 + dLng / 1e5 });
const nombres = v => (v ? [v.de.n, v.a.n] : null);

// ---- línea directa
{
  const r = ruta(TR, P(90, 0), P(-90, 2688), 0.8), v = r && r.viajes && r.viajes[0];
  t(r && r.tipo === 'ruta' && r.viajes.length === 1, 'directa: dos lugares junto a la misma línea dan un solo viaje', r);
  t(v && v.medio === 'metro' && v.ref === '1' && v.color === '#ffbe00', 'directa: dice el medio, el número y el color de la línea', v);
  t(v && v.de.n === 'E0' && v.a.n === 'E4' && v.de.i === 0 && v.a.i === 4, 'directa: de la estación junto a la salida a la estación junto al destino', nombres(v));
  t(v && v.paradas === 4, 'directa: cuenta las paradas entre las dos estaciones', v && v.paradas);
  t(v && JSON.stringify(v.hacia) === '["E5"]', 'directa: la dirección es la última estación de la línea hacia donde se viaja', v && v.hacia);
  t(r && Math.abs(r.aPieKm - 0.2) < 0.02, 'directa: lo que se camina hasta las estaciones es la suma de las dos puntas (en línea recta)', r && r.aPieKm);
  t(r && JSON.stringify(r.usadas) === '[0,4]', 'directa: dice qué estaciones usa (para marcarlas en el mapa)', r && r.usadas);
}
{
  const r = ruta(TR, P(0, 2688), P(0, 672), 0.8), v = r && r.viajes && r.viajes[0];
  t(v && v.de.n === 'E4' && v.a.n === 'E1' && v.paradas === 3 && JSON.stringify(v.hacia) === '["E0"]', 'directa al revés: la dirección es la otra punta de la línea', v);
}
{
  // el lugar está pegado a N1 (línea 2) y a 480 m de E3 (líneas 1 y 2); el destino, junto a E5 (línea 1)
  const r = ruta(TR, P(430, 2016), P(0, 3360), 0.8), v = r && r.viajes && r.viajes[0];
  t(r && r.viajes && r.viajes.length === 1 && v.ref === '1' && v.de.n === 'E3' && v.a.n === 'E5', 'elige la estación que sirve (E3, línea directa), no la más cercana (N1)', r && r.viajes && r.viajes.map(nombres));
}
{
  // dos estaciones de la misma línea cerca de la salida: gana la que da menos tiempo en total (caminar + paradas), no la que queda atrás
  const r = ruta(TR, P(0, 1000), P(0, 3360), 0.8), v = r && r.viajes && r.viajes[0];
  t(v && v.de.n === 'E2' && v.a.n === 'E5', 'entre dos estaciones de la misma línea, la que conviene (caminar menos y viajar menos)', nombres(v));
}

// ---- «cerca»
{
  const a = P(360, 0), b = P(0, 2688);   // a 400 m de E0
  t(ruta(TR, a, b, 0.3) === null, 'cerca: con 300 m, una estación a 400 m no se usa (no hay ruta)', ruta(TR, a, b, 0.3));
  const r = ruta(TR, a, b, 0.5);
  t(r && r.tipo === 'ruta' && r.viajes[0].de.n === 'E0', 'cerca: con 500 m, sí', r);
  t(L.cercaDe && L.cercaDe(0.3) === 0.3 && L.cercaDe(0.5) === 0.5 && L.cercaDe(0.8) === 0.8 && L.cercaDe(1.2) === 0.8 && L.cercaDe(2) === 0.8, 'cerca: es el tramo máximo del nivel, con tope de 800 m', L.cercaDe && [0.3, 0.5, 0.8, 1.2, 2].map(L.cercaDe));
  t(L.cercaDe && L.cercaDe() === 0 && L.cercaDe('x') === 0 && L.cercaDe(-1) === 0, 'cerca: un dato raro da cero (no se propone nada)');
}

// ---- una combinación
{
  const r = ruta(TR, P(950, 2016), P(0, 3360), 0.5), v = r && r.viajes;
  t(r && r.tipo === 'ruta' && v.length === 2, 'combinación: sin línea directa, propone dos viajes', r);
  t(v && v.length === 2 && v[0].ref === '2' && v[0].de.n === 'N0' && v[0].a.n === 'E3' && v[0].paradas === 2 && JSON.stringify(v[0].hacia) === '["S2"]', 'combinación: el primer viaje, hasta la estación donde se cruzan', v && v[0]);
  t(v && v.length === 2 && v[1].ref === '1' && v[1].de.n === 'E3' && v[1].a.n === 'E5' && v[1].paradas === 2 && JSON.stringify(v[1].hacia) === '["E5"]', 'combinación: el segundo viaje, desde ahí', v && v[1]);
  t(r && JSON.stringify(r.usadas) === '[6,3,5]', 'combinación: usa tres estaciones', r && r.usadas);
}
{
  // de la línea 1 al tranvía, que no comparten estación: E5 y T0 están a 100 m
  const r = ruta(TR, P(0, 0), P(90, 4704), 0.3), v = r && r.viajes;
  t(v && v.length === 2 && v[0].ref === '1' && v[0].a.n === 'E5' && v[1].medio === 'tranvia' && v[1].ref === 'T3' && v[1].de.n === 'T0' && v[1].a.n === 'T2', 'combinación entre dos estaciones vecinas (a 150 m o menos)', v && v.map(nombres));
  t(r && r.aPieKm > 0.09 && r.aPieKm < 0.12 && JSON.stringify(r.usadas) === '[0,5,10,12]', 'combinación entre vecinas: lo que se camina entre las dos cuenta, y se usan las cuatro', r && [r.aPieKm, r.usadas]);
}
{
  const r = ruta(TR, P(8000, 0), P(8000, 2016), 0.3);
  t(r && r.tipo === 'sin-recorrido', 'una línea no «combina» consigo misma: dos entradas con el mismo número no son una combinación', r && (r.viajes ? r.viajes.map(v => v.ref) : r));
}

// ---- cuando no hay
{
  const r = ruta(TR, P(0, 0), P(5000, 672), 0.3);
  t(r && r.tipo === 'sin-recorrido' && r.cercana && r.cercana.n === 'E0' && r.cercana.medio === 'metro' && r.cercana.i === 0 && r.cercana.km < 0.01, 'sin recorrido: hay estación cerca de las dos puntas pero nada las une; devuelve la más cercana a la salida', r);
  t(ruta(TR, P(0, 0), P(9000, 9000), 0.8) === null, 'sin estación cerca del destino: nada (queda el texto de siempre)');
  t(ruta(TR, P(9000, 9000), P(0, 0), 0.8) === null, 'sin estación cerca de la salida: nada');
  t(ruta(TR, P(430, 2100), P(430, 2110), 0.8) === null, 'dos puntos casi en el mismo lugar: nada');
  const s = ruta(TR, P(440, 2130), P(0, 3360), 0.05);   // pegado a «Sin líneas», lejos de todo lo demás
  t(s === null, 'una estación sin líneas no cuenta como estación cercana', s);
}

// ---- líneas circulares y con ramas
{
  const r = ruta(TR, P(-3000, 0), P(-3000, 1344), 0.3), v = r && r.viajes && r.viajes[0];
  t(v && v.medio === 'barco' && v.de.n === 'B0' && v.a.n === 'B2' && v.paradas === 2 && v.hacia.length === 0, 'circular: cuenta las paradas por el lado corto y no da dirección', v);
  const q = ruta(TR, P(-6000, 0), P(-6000, 1344), 0.3), w = q && q.viajes && q.viajes[0];
  t(w && w.ref === '7' && w.paradas === 2 && JSON.stringify([...w.hacia].sort()) === '["R3","R4"]', 'ramas: si el tramo va por el tronco, la dirección son las dos puntas', w);
  const z = ruta(TR, P(-6000, 1344), P(-6000, 0), 0.3), y = z && z.viajes && z.viajes[0];
  t(y && JSON.stringify(y.hacia) === '["R0"]', 'ramas: hacia el otro lado hay una sola punta', y);
  const u = ruta(TR, P(-6000, 0), P(-5550, 1344), 0.3), x = u && u.viajes && u.viajes[0];
  t(x && x.a.n === 'R4' && JSON.stringify(x.hacia) === '["R4"]', 'ramas: si el destino está en una rama, la dirección es la de esa rama', x);
}

// ---- las puntas de verdad (v58.55): una línea cortada por el borde de la ciudad no va «hacia» su última estación cargada
// tr.p = nombres de puntas; línea[4] = por secuencia, dos valores (hacia el final, hacia el principio): 0 la estación del extremo, n = p[n - 1], [n, m] varias, [] no se sabe
{
  const con = (l4, p = ['Lejos Este', 'Lejos Oeste', 'Otra Rama']) => ({ ...TR, p, l: [[0, '1', 'ffbe00', [[0, 1, 2, 3, 4, 5]], l4]] });
  const ida = tr => { const r = ruta(tr, P(0, 0), P(0, 2688), 0.8); return r && r.viajes && r.viajes[0] && r.viajes[0].hacia; };
  const vuelta = tr => { const r = ruta(tr, P(0, 2688), P(0, 0), 0.8); return r && r.viajes && r.viajes[0] && r.viajes[0].hacia; };
  t(JSON.stringify(ida(con([1, 2]))) === '["Lejos Este"]' && JSON.stringify(vuelta(con([1, 2]))) === '["Lejos Oeste"]', 'puntas: la dirección es la punta de la línea, aunque quede fuera de la ciudad', [ida(con([1, 2])), vuelta(con([1, 2]))]);
  t(JSON.stringify(ida(con([[1, 3], 0]))) === '["Lejos Este","Otra Rama"]' && JSON.stringify(vuelta(con([[1, 3], 0]))) === '["E0"]', 'puntas: varias puntas de un lado, y la estación del extremo del otro', [ida(con([[1, 3], 0])), vuelta(con([[1, 3], 0]))]);
  t(JSON.stringify(ida(con([[], 2]))) === '[]' && JSON.stringify(vuelta(con([[], 2]))) === '["Lejos Oeste"]', 'puntas: si no se sabe la punta, no hay dirección (no se inventa la última estación)', [ida(con([[], 2])), vuelta(con([[], 2]))]);
  const rotas = [con([9, 'x']), con([1, 2], undefined && 0), con('x'), con([1]), con([1, 2], 'x'), con([[1, 99], { a: 1 }]), con([1.5, -1])];
  t(rotas.every(tr => { const h = ida(tr), g = vuelta(tr); return Array.isArray(h) && Array.isArray(g) && [...h, ...g].every(n => typeof n === 'string' && n); }), 'puntas: con el dato roto no se rompe ni muestra nada raro', rotas.map(tr => [ida(tr), vuelta(tr)]));
  // dos ramas: la del tronco suma las puntas de las dos secuencias
  const ramas = { ...TR, p: ['Fin Norte', 'Fin Sur'], l: [[0, '7', '', [[20, 21, 22, 23], [20, 21, 22, 24]], [1, 0, 2, 0]]] };
  const tronco = ruta(ramas, P(-6000, 0), P(-6000, 1344), 0.3), h = tronco && tronco.viajes && tronco.viajes[0].hacia;
  t(h && JSON.stringify([...h].sort()) === '["Fin Norte","Fin Sur"]', 'puntas: en el tronco de una línea con ramas van las puntas de las dos', h);
}

// ---- datos rotos
{
  const malos = [null, undefined, 'x', {}, { e: 'x', l: [] }, { v: 1, o: [48, 2], e: E, l: 'x' }, { v: 1, e: E, l: TR.l }, { v: 1, o: [48, 2], e: [[9, 'x', 0, 0], 'x', [0, 'y', 'a', 0]], l: [[0, '1', '', [[0, 1, 2], 'x', [7, 8]]], 'x', [0, '2']] }];
  t(malos.every(m => ruta(m, P(0, 0), P(0, 2688), 0.8) === null), 'datos rotos o ausentes: nada, sin romperse', malos.map(m => ruta(m, P(0, 0), P(0, 2688), 0.8)));
  t([null, {}, { lat: 'x', lng: 2 }].every(p => ruta(TR, p, P(0, 2688), 0.8) === null && ruta(TR, P(0, 0), p, 0.8) === null), 'un punto sin coordenadas: nada');
  t(ruta(TR, P(0, 0), P(0, 2688), 0) === null && ruta(TR, P(0, 0), P(0, 2688)) === null, 'sin «cerca»: nada');
  const raro = { ...TR, l: [[0, '1', 'zzz<b>', [[0, 1, 2, 3, 4, 5]]]] }, r = ruta(raro, P(0, 0), P(0, 2688), 0.8);
  t(r && r.viajes && r.viajes[0].color === '', 'un color que no es «rrggbb» no pasa', r && r.viajes && r.viajes[0].color);
}

// ---- una línea que no ahorra caminata no se ofrece (v58.55, al mirar Hallstatt: para un tramo de 700 m proponía un barco con 1,8 km a pie)
// Lo que se camina hasta las estaciones (en línea recta, las dos puntas más la combinación) no puede pasar de la mitad del tramo.
{
  // tramo de 1.000 m (de arriba de E1 a arriba de E3); las estaciones quedan a 350 m de cada punta: 700 m a pie para ahorrar 300
  const lejos = ruta(TR, P(315, 672), P(315, 2016), 0.8);
  t(lejos === null, 'caminata: si hay que caminar más de la mitad del tramo para tomarla, no se ofrece nada', lejos && (lejos.viajes ? lejos.viajes.map(nombres) : lejos));
  // las mismas estaciones a 200 m de cada punta: 400 m a pie para un tramo de 1.000
  const bien = ruta(TR, P(180, 672), P(180, 2016), 0.8), v = bien && bien.viajes && bien.viajes[0];
  t(v && v.de.n === 'E1' && v.a.n === 'E3' && bien.aPieKm <= 0.5, 'caminata: con la mitad o menos del tramo a pie, sí', bien && (bien.viajes ? [bien.viajes.map(nombres), bien.aPieKm] : bien));
  // con dos opciones, no gana una que pasa el tope aunque tenga menos paradas: gana la que camina menos de la mitad
  const r = ruta(TR, P(0, 300), P(0, 2400), 0.8), w = r && r.viajes && r.viajes[0];
  t(w && r.aPieKm <= 0.5 * 1.57, 'caminata: la que se ofrece respeta el tope', r && [r.viajes && r.viajes.map(nombres), r.aPieKm]);
  // la combinación también cuenta lo que se camina entre las dos estaciones
  const c = ruta(TR, P(950, 2016), P(0, 3360), 0.5);
  t(c && c.tipo === 'ruta' && c.aPieKm <= 0.5 * 1.7, 'caminata: una combinación que entra en el tope sigue saliendo', c && [c.viajes && c.viajes.map(nombres), c.aPieKm]);
}

// ---- los textos
if (L.nombreViaje && L.textoHacia && L.textoParadas && L.resumenRuta && L.kmHastaEstaciones) {
  t(L.nombreViaje({ medio: 'metro', ref: '1' }) === 'Metro 1' && L.nombreViaje({ medio: 'tranvia', ref: 'T3' }) === 'Tranvía T3' && L.nombreViaje({ medio: 'tren', ref: 'C-4' }) === 'Tren C-4', 'nombre: el medio y el número');
  t(L.nombreViaje({ medio: 'funi', ref: '' }) === 'Funicular' && L.nombreViaje({ medio: 'tele', ref: 'Hungerburgbahn' }) === 'Teleférico Hungerburgbahn', 'nombre: sin número, solo el medio; con nombre, el nombre');
  t(L.nombreViaje({ medio: 'barco', ref: '1' }, 'vaporetto') === 'Vaporetto 1' && L.nombreViaje({ medio: 'barco', ref: '1' }, 'ómnibus o barco') === 'Barco 1' && L.nombreViaje({ medio: 'barco', ref: '1' }) === 'Barco 1', 'nombre: en una ciudad de vaporetto, el barco se llama vaporetto');
  t(L.nombreViaje({ medio: 'metro', ref: 'Metro 4' }) === 'Metro 4' && L.nombreViaje({ medio: 'tranvia', ref: 'Tranvía 28' }) === 'Tranvía 28', 'nombre: no repite el medio si el número ya lo trae');
  t(L.textoHacia({ hacia: ['A'] }) === 'dirección A' && L.textoHacia({ hacia: ['A', 'B'] }) === 'dirección A o B' && L.textoHacia({ hacia: ['A', 'B', 'C'] }) === 'dirección A, B o C', 'dirección: una, dos o tres puntas');
  t(L.textoHacia({ hacia: [] }) === '' && L.textoHacia({ hacia: ['A', 'B', 'C', 'D'] }) === '' && L.textoHacia({}) === '', 'dirección: sin punta o con más de tres, no se dice');
  t(L.textoParadas(1) === '1 parada' && L.textoParadas(8) === '8 paradas' && L.textoParadas(0) === '' && L.textoParadas() === '', 'paradas: singular y plural');
  const dir = ruta(TR, P(90, 0), P(-90, 2688), 0.8), comb = ruta(TR, P(950, 2016), P(0, 3360), 0.5), sin = ruta(TR, P(0, 0), P(5000, 672), 0.3);
  t(L.resumenRuta(dir) === 'Metro 1, de E0 a E4', 'resumen de una línea directa', L.resumenRuta(dir));
  t(L.resumenRuta(comb) === 'Metro 2, de N0 a E3, y Metro 1 hasta E5', 'resumen de una combinación', L.resumenRuta(comb));
  t(L.resumenRuta(sin) === '' && L.resumenRuta(null) === '', 'sin ruta no hay resumen');
  t(Math.abs(L.kmHastaEstaciones(dir) - 0.2 * 1.3) < 0.03 && L.kmHastaEstaciones(sin) === 0 && L.kmHastaEstaciones(null) === 0, 'hasta las estaciones: lo que se camina, estimado como el resto de la app (línea recta por 1,3)', L.kmHastaEstaciones(dir));
} else t(false, 'existen nombreViaje, textoHacia, textoParadas, resumenRuta y kmHastaEstaciones');

// ---- el tramo del día: cuándo se busca
if (L.rutaDeTramo) {
  const D = await import('../../src/data/index.js');
  D.registerCity('zz-lineas', { mano: [{ id: 'zzl', name: 'X' }], gen: [], walks: [], tr: TR });
  D.registerCity('zz-nada', { mano: [{ id: 'zzn', name: 'X' }], gen: [], walks: [] });
  const tramo = (x = {}) => ({ mode: 'transit', from: P(90, 0), to: P(-90, 2688), ...x }), nivel = f => ({ fitness: f });
  const r = seguro(() => L.rutaDeTramo(tramo(), 'zz-lineas', nivel(6)));
  t(r && r.tipo === 'ruta' && r.viajes[0].ref === '1', 'tramo en transporte de una ciudad con datos: tiene su línea', r);
  t(seguro(() => L.rutaDeTramo(tramo(), 'zz-lineas', nivel(6))) === r, 'la misma pregunta no se vuelve a calcular (devuelve el mismo objeto)');
  t(seguro(() => L.rutaDeTramo(tramo({ mode: 'walk' }), 'zz-lineas', nivel(6))) === null, 'un tramo a pie no lleva línea');
  t(seguro(() => L.rutaDeTramo(tramo({ mode: 'train' }), 'zz-lineas', nivel(6))) === null, 'un tramo largo en tren queda como está');
  t(seguro(() => L.rutaDeTramo(tramo({ exc: { label: 'tren', min: 40 } }), 'zz-lineas', nivel(6))) === null, 'el viaje a una excursión queda como está');
  t(seguro(() => L.rutaDeTramo(tramo(), 'zz-nada', nivel(6))) === null && seguro(() => L.rutaDeTramo(tramo(), 'no-existe', nivel(6))) === null, 'una ciudad sin datos: nada');
  t(seguro(() => L.rutaDeTramo(null, 'zz-lineas', nivel(6))) === null && seguro(() => L.rutaDeTramo({ mode: 'transit' }, 'zz-lineas', nivel(6))) === null, 'un tramo vacío o sin puntas: nada');
  const lejos = tramo({ from: P(360, 0) });   // a 400 m de E0
  t(seguro(() => L.rutaDeTramo(lejos, 'zz-lineas', nivel(1))) === null && seguro(() => L.rutaDeTramo(lejos, 'zz-lineas', nivel(2))) !== null, 'el nivel del viajero decide qué es «cerca»: 300 m en el 1, 500 m en el 2', [seguro(() => L.rutaDeTramo(lejos, 'zz-lineas', nivel(1))), seguro(() => L.rutaDeTramo(lejos, 'zz-lineas', nivel(2)))]);
  const a700 = tramo({ from: P(630, 0) });    // a 700 m de E0
  t(seguro(() => L.rutaDeTramo(a700, 'zz-lineas', nivel(2))) === null && seguro(() => L.rutaDeTramo(a700, 'zz-lineas', nivel(3))) !== null && seguro(() => L.rutaDeTramo(tramo({ from: P(810, 0) }), 'zz-lineas', nivel(10))) === null, '800 m desde el nivel 3, y nunca más, aunque el nivel camine más');
  // las estaciones que usa un día entero (para el mapa) y lo que suma «Hasta las estaciones»
  const sim = { steps: [{ leg: tramo() }, { leg: tramo({ mode: 'walk' }) }, { leg: null }, { leg: tramo({ from: P(950, 2016), to: P(0, 3360) }) }], back: tramo({ from: P(0, 2688), to: P(0, 672) }) };
  const d = L.rutasDelDia ? seguro(() => L.rutasDelDia(sim, 'zz-lineas', nivel(2))) : null;
  t(d && JSON.stringify(d.usadas) === '[0,4,6,3,5,1]', 'un día: las estaciones que usan todos sus tramos, sin repetir (también la vuelta al alojamiento)', d && d.usadas);
  t(d && d.conLinea === 3 && Math.abs(d.km - (0.2 + 0.055 + 0) * 1.3) < 0.03, 'un día: cuántos tramos tienen línea y cuánto se camina hasta las estaciones', d && [d.conLinea, d.km]);
  const vacio = L.rutasDelDia ? seguro(() => L.rutasDelDia({ steps: [] }, 'zz-nada', nivel(6))) : null;
  t(vacio && vacio.usadas.length === 0 && vacio.km === 0 && vacio.conLinea === 0 && seguro(() => L.rutasDelDia(null, 'zz-lineas', nivel(6))).km === 0, 'un día sin tramos o una ciudad sin datos: nada');
  // ciudades de islas (Venecia): «cerca» se mide en línea recta y no ve el agua. De San Marcos a la Giudecca proponía bajar en Zattere, del otro lado del
  // canal; y dentro de la isla grande, Salute y Giglio están a 250 m en línea recta y a más de 1 km a pie. Hasta tener distancias a pie de verdad, no se sugiere línea.
  const ferrovia = { lat: 45.4411, lng: 12.3211 }, sanMarcos = { lat: 45.4341, lng: 12.3388 }, vTr = (await imp('../../src/data/transporte/venecia.js')).TRANSPORTE;
  D.registerCity('venecia', { mano: [{ id: 'v-zz', name: 'X' }], gen: [], walks: [], tr: vTr });
  const enVenecia = seguro(() => L.rutaDeTramo({ mode: 'transit', from: ferrovia, to: sanMarcos }, 'venecia', nivel(6)));
  t(ruta(vTr, ferrovia, sanMarcos, 0.8) && enVenecia === null, 'agua: en una ciudad de islas no se sugiere línea, aunque la búsqueda encuentre una', enVenecia);
  t(seguro(() => L.rutaDeTramo(tramo({ boat: true }), 'zz-lineas', nivel(6))) === null, 'agua: un tramo que cruza de isla en barco no lleva línea', seguro(() => L.rutaDeTramo(tramo({ boat: true }), 'zz-lineas', nivel(6))));
} else t(false, 'existe rutaDeTramo');

// ---- con los datos de verdad
{
  const paris = (await imp('../../src/data/transporte/paris.js')).TRANSPORTE, venecia = (await imp('../../src/data/transporte/venecia.js')).TRANSPORTE, madrid = (await imp('../../src/data/transporte/madrid.js')).TRANSPORTE;
  const arco = { lat: 48.8738, lng: 2.295 }, louvre = { lat: 48.861, lng: 2.3358 }, sacre = { lat: 48.8867, lng: 2.3431 }, panteon = { lat: 48.8462, lng: 2.3464 };
  const r = ruta(paris, arco, louvre, 0.8), v = r && r.viajes && r.viajes[0];
  t(r && r.tipo === 'ruta' && r.viajes.length === 1 && v.medio === 'metro' && v.ref === '1' && /Étoile/.test(v.de.n) && /Louvre/.test(v.a.n) && JSON.stringify(v.hacia) === '["Château de Vincennes"]' && v.paradas >= 6 && v.paradas <= 7,
    'París, del Arco del Triunfo al Louvre: Metro 1 desde Étoile, dirección Château de Vincennes', r && r.viajes);
  const s = ruta(paris, sacre, panteon, 0.8);
  t(s && s.tipo === 'ruta' && s.viajes.length <= 2 && s.viajes.every(x => x.paradas >= 1 && x.de.n && x.a.n), 'París, del Sacré-Cœur al Panteón: hay una ruta con una combinación como mucho', s && s.viajes && s.viajes.map(x => [x.medio, x.ref, x.de.n, x.a.n, x.paradas]));
  const sanMarcos = { lat: 45.4341, lng: 12.3388 }, ferrovia = { lat: 45.4411, lng: 12.3211 }, w = ruta(venecia, ferrovia, sanMarcos, 0.8);
  t(w && w.tipo === 'ruta' && w.viajes.every(x => x.medio === 'barco'), 'Venecia, de la estación de tren a San Marcos: en barco', w && (w.viajes ? w.viajes.map(x => [x.medio, x.ref, x.de.n, x.a.n, x.paradas]) : w));
  const sol = { lat: 40.4169, lng: -3.7035 }, bernabeu = { lat: 40.4531, lng: -3.6883 }, m = ruta(madrid, sol, bernabeu, 0.8);
  t(m && m.tipo === 'ruta' && m.viajes.length <= 2, 'Madrid, de Sol al Bernabéu: hay ruta', m && (m.viajes ? m.viajes.map(x => [x.medio, x.ref, x.de.n, x.a.n, x.paradas]) : m));
  // la punta de verdad: el RER A hacia el este va a Boissy-Saint-Léger, no a la estación donde lo corta el borde de la ciudad
  const etoile = { lat: 48.8738, lng: 2.295 }, nation = { lat: 48.8484, lng: 2.3959 }, q = ruta(paris, etoile, nation, 0.3), vq = q && q.viajes && q.viajes[0];
  t(vq && q.viajes.length === 1 && vq.medio === 'tren' && vq.ref === 'A' && vq.hacia.includes('Boissy-Saint-Léger') && !vq.hacia.some(n => /Saint-Maur/.test(n)),
    'París, de Étoile a Nation con solo 300 m de «cerca»: RER A, dirección Boissy-Saint-Léger', q && (q.viajes ? q.viajes.map(x => [x.medio, x.ref, x.de.n, x.a.n, x.paradas, x.hacia]) : q));
  const berlin = (await imp('../../src/data/transporte/berlin.js')).TRANSPORTE, k = ruta(berlin, { lat: 52.5163, lng: 13.3777 }, { lat: 52.5050, lng: 13.4397 }, 0.8), vk = k && k.viajes && k.viajes[0];
  t(vk && vk.hacia.length >= 1 && !vk.hacia.some(n => /^Karlshorst$/.test(n)), 'Berlín, de la Puerta de Brandeburgo a la East Side Gallery: la dirección no es la estación del borde (Karlshorst)', k && (k.viajes ? k.viajes.map(x => [x.medio, x.ref, x.de.n, x.a.n, x.paradas, x.hacia]) : k));
  // rapidez: un día tiene pocos tramos, pero la pantalla se redibuja seguido
  const t0 = Date.now(); for (let i = 0; i < 40; i++) ruta(paris, { lat: 48.84 + i * 0.001, lng: 2.30 + i * 0.002 }, { lat: 48.88 - i * 0.001, lng: 2.38 - i * 0.002 }, 0.8);
  const ms = Date.now() - t0;
  t(ms < 4000, '40 búsquedas en París (575 estaciones) tardan menos de 4 segundos en total', ms + ' ms');
}
done();
