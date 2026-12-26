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
  // --- revisión independiente del 26/12/2026 (sentidos, estación repetida, tope de caminata) ---
  [0, 'U0', 10000, 0], [0, 'U1', 10000, 672], [0, 'U2', 10000, 1344], [0, 'U3', 10000, 2016], [0, 'U2b', 10300, 1344],   // 29-33: «U», ida y vuelta con una parada distinta (U2 solo a la ida, U2b solo a la vuelta)
  [1, 'K0', 12000, 0], [1, 'K1', 12000, 672], [1, 'K2', 12000, 1344], [1, 'K3', 12450, 1344], [1, 'K4', 12450, 672], [1, 'K5', 12450, 0],   // 34-39: «K», un lazo de una sola mano
  [0, 'CH', 14000, 0], [0, 'CE', 14000, 672], [0, 'C2', 14000, 1344], [0, 'C3', 14450, 2016], [0, 'CV', 14900, 1344], [0, 'C5', 14450, 672],   // 40-45: «C», una espiral: pasa dos veces por CE
  [0, 'M0', 16000, 0], [0, 'M1', 16000, 1344], [0, 'Z0', 16450, 0], [0, 'Zx', 17500, 0], [0, 'Y1', 16450, 1344], [0, 'Yx', 17500, 1344],   // 46-51: «M» une los dos lugares pero queda a 500 m de cada uno; «Z» e «Y» están pegadas y no sirven
  ...Array.from({ length: 9 }, (_, i) => [1, 'G' + i, 18000, 202 * i]), [2, 'H0', 18315, 0], [2, 'H1', 18315, 1616],     // 52-60: «LOC», 9 paradas cada 150 m; 61-62: «EXP», directo, a 350 m de cada punta
  [0, 'P0', 20000, 0], [0, 'P1', 20000, 1000], [0, 'Q0b', 20126, 1000], [0, 'Q1b', 20270, 0],                             // 63-66: «P» y «Qb» combinan caminando 140 m
];
const TR = { v: 1, o: [48, 2], e: E, bus: 0, l: [
  [0, '1', 'ffbe00', [[0, 1, 2, 3, 4, 5]]],
  [0, '2', '0064b0', [[6, 7, 3, 8, 9]]],
  [1, 'T3', '', [[10, 11, 12]]],
  [5, 'A', '', [[13, 14, 15, 16, 13]]],
  [1, 'X', '', [[18, 19]]],
  [0, '7', 'ff82b4', [[20, 21, 22, 23], [20, 21, 22, 24]]],
  [0, '9', '', [[25, 26]]], [0, '9', '', [[26, 27, 28]]],
  [0, 'U', '', [[29, 30, 31, 32], [32, 33, 30, 29]], [0, -1, 0, -1]],   // -1 hacia el principio: esa secuencia no se viaja al revés
  [1, 'K', '', [[34, 35, 36, 37, 38, 39, 34]], [0, -1]],
  [0, 'C', '', [[40, 41, 42, 43, 44, 45, 41]]],
  [0, 'M', '', [[46, 47]]], [0, 'Z', '', [[48, 49]]], [0, 'Y', '', [[50, 51]]],
  [1, 'LOC', '', [[52, 53, 54, 55, 56, 57, 58, 59, 60]]], [2, 'EXP', '', [[61, 62]]],
  [0, 'P', '', [[63, 64]]], [0, 'Qb', '', [[65, 66]]],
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
  t(v && v.medio === 'barco' && v.de.n === 'B0' && v.a.n === 'B2' && v.paradas === 2 && v.hacia.length === 0, 'circular sin marca de una sola mano (se viaja en los dos sentidos): cuenta las paradas por el lado corto y no da dirección', v);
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
  const rotas = [con([9, 'x']), con([1, 2], undefined && 0), con('x'), con([1]), con([1, 2], 'x'), con([[1, 99], { a: 1 }]), con([1.5, -2])];
  t(rotas.every(tr => { const h = ida(tr), g = vuelta(tr); return Array.isArray(h) && Array.isArray(g) && [...h, ...g].every(n => typeof n === 'string' && n); }), 'puntas: con el dato roto no se rompe ni muestra nada raro', rotas.map(tr => [ida(tr), vuelta(tr)]));
  // dos ramas: la del tronco suma las puntas de las dos secuencias
  const ramas = { ...TR, p: ['Fin Norte', 'Fin Sur'], l: [[0, '7', '', [[20, 21, 22, 23], [20, 21, 22, 24]], [1, 0, 2, 0]]] };
  const tronco = ruta(ramas, P(-6000, 0), P(-6000, 1344), 0.3), h = tronco && tronco.viajes && tronco.viajes[0].hacia;
  t(h && JSON.stringify([...h].sort()) === '["Fin Norte","Fin Sur"]', 'puntas: en el tronco de una línea con ramas van las puntas de las dos', h);
}

// ---- sentidos (revisión independiente del 26/12/2026): una secuencia marcada con -1 no se viaja al revés
{
  const v1 = r => r && r.viajes && r.viajes[0];
  const ida = ruta(TR, P(10000, 0), P(10000, 1344), 0.25), a = v1(ida);
  t(a && a.ref === 'U' && a.de.n === 'U0' && a.a.n === 'U2' && a.paradas === 2 && JSON.stringify(a.hacia) === '["U3"]', 'una mano: en su sentido la secuencia se viaja como siempre', a);
  const sinVuelta = ruta(TR, P(10000, 1344), P(10000, 0), 0.25);
  t(!sinVuelta || sinVuelta.tipo !== 'ruta', 'una mano: desde una parada por la que el tren pasa solo a la ida no se ofrece volver por ahí', sinVuelta && sinVuelta.viajes);
  const vuelta = ruta(TR, P(10000, 1344), P(10000, 0), 0.8), b = v1(vuelta);
  t(b && b.de.n === 'U2b' && b.a.n === 'U0' && b.paradas === 2 && JSON.stringify(b.hacia) === '["U0"]', 'una mano: para volver manda a la parada de la vuelta (U2b), con su dirección', b);
  const todo = v1(ruta(TR, P(10000, 2016), P(10000, 0), 0.25));
  t(todo && todo.paradas === 3 && JSON.stringify(todo.hacia) === '["U0"]', 'una mano: la dirección sale solo del recorrido que va para ese lado', todo);
  // un lazo de una sola mano: las paradas se cuentan en el sentido en que gira, no por el lado corto
  const k = v1(ruta(TR, P(12000, 672), P(12450, 0), 0.3)), k2 = v1(ruta(TR, P(12450, 0), P(12000, 672), 0.3));
  t(k && k.ref === 'K' && k.paradas === 4 && k.hacia.length === 0, 'lazo de una mano: de K1 a K5 son 4 paradas (no 2 por el otro lado)', k);
  t(k2 && k2.paradas === 2, 'lazo de una mano: de K5 a K1 son 2 (pasa por K0)', k2);
  // una combinación tampoco usa una secuencia al revés
  const conU = { ...TR, l: [...TR.l, [0, 'W', '', [[31, 46]]]] };   // «W» une U2 con M0
  const comb = ruta(conU, P(16000, 0), P(10000, 0), 0.25);
  t(!comb || comb.tipo !== 'ruta' || comb.viajes.every(x => !(x.ref === 'U' && x.de.n === 'U2')), 'una mano: una combinación no toma el tren al revés en la parada de la ida', comb && comb.viajes);
  // el dato roto no rompe: sin el quinto dato, o mal formado, se viaja en los dos sentidos (como antes)
  const sinDato = { ...TR, l: TR.l.map(l => (l[1] === 'U' ? l.slice(0, 4) : l)) };
  t(v1(ruta(sinDato, P(10000, 1344), P(10000, 0), 0.25)) && v1(ruta(sinDato, P(10000, 1344), P(10000, 0), 0.25)).de.n === 'U2', 'una mano: sin la marca, la secuencia se viaja en los dos sentidos');
}
// ---- una estación que aparece dos veces en la secuencia (la línea Circle de Londres pasa dos veces por Edgware Road): la dirección sale del
// pedazo que de verdad se viaja. Antes se buscaba la primera aparición y la dirección salía al revés («dirección» = la estación donde ya estás).
{
  const v = (a, b) => { const r = ruta(TR, a, b, 0.25); return r && r.viajes && r.viajes[0]; };
  const aE = v(P(14900, 1344), P(14000, 672)), deE = v(P(14000, 672), P(14900, 1344));
  t(aE && aE.ref === 'C' && aE.paradas === 2 && JSON.stringify(aE.hacia) === '["CE"]', 'estación repetida: de CV a CE por el lado corto, y el tren termina en CE', aE);
  t(deE && deE.paradas === 2 && JSON.stringify(deE.hacia) === '["CH"]', 'estación repetida: de CE a CV por el lado corto, y ese tren sigue hacia CH (no «dirección CE»)', deE);
}
// ---- «sin recorrido» es solo cuando NO hay línea que una los dos puntos. Si la hay pero obliga a caminar más de la mitad del tramo, no se dice nada:
// antes caía en «No encontramos una línea…», que era falso (la revisión contó que eran la mayoría de esos avisos).
{
  const r = ruta(TR, P(16450, 0), P(16450, 1344), 0.8);
  t(r === null, 'tope de caminata: si la única línea que sirve queda demasiado lejos, no se dice «no encontramos una línea» (nada)', r);
  const s = ruta(TR, P(0, 0), P(5000, 672), 0.3);
  t(s && s.tipo === 'sin-recorrido', 'sin recorrido de verdad (ninguna línea une los dos puntos) sigue avisando', s);
  // el tope decide: «EXP» (1 parada, 700 m a pie) le ganaría a «LOC» (8 paradas, sin caminar) si no existiera el tope de la mitad del tramo (1,2 km → 600 m)
  const g = ruta(TR, P(18000, 0), P(18000, 1616), 0.8), w = g && g.viajes && g.viajes[0];
  t(w && w.ref === 'LOC' && w.paradas === 8 && g.aPieKm < 0.01, 'tope de caminata: no gana la línea que obliga a caminar más de la mitad del tramo, aunque tenga menos paradas', g && [g.viajes && g.viajes.map(nombres), g.aPieKm]);
  // en una combinación también cuenta lo que se camina entre las dos estaciones: 100 m + 140 m para un tramo de 400 m pasa el tope (200 m)
  // con «cerca» de 300 m no hay ninguna directa posible (ni sin el tope): el «nada» sale de que la combinación existe pero pasa el tope
  const c = ruta(TR, P(19910, 0), P(20270, 0), 0.3);
  t(c === null, 'tope de caminata: una combinación cuenta lo que se camina entre las dos estaciones', c && (c.viajes ? [c.viajes.map(nombres), c.aPieKm] : c));
  const c2 = ruta(TR, P(20000, 0), P(20270, 0), 0.3);
  t(c2 && c2.tipo === 'ruta' && c2.viajes.length === 2 && Math.abs(c2.aPieKm - 0.14) < 0.02, 'tope de caminata: la misma combinación sin la caminata del principio sí sale', c2 && (c2.viajes ? [c2.viajes.map(nombres), c2.aPieKm] : c2));
}
// ---- los minutos del tramo los pone el armado y no son los de esa línea. Si solo caminar hasta las estaciones ya lleva eso, no se ofrece la línea;
// y la cuenta gruesa del recorrido (caminar + 2 min por parada + 5 por combinar) sirve para avisar cuando queda muy por arriba.
if (L.minutosDeRuta && L.rutaDeTramo) {
  const D = await import('../../src/data/index.js');
  D.registerCity('zz-minutos', { mano: [{ id: 'zzm', name: 'X' }], gen: [], walks: [], tr: TR });
  const dir = ruta(TR, P(90, 0), P(-90, 2688), 0.8), comb = ruta(TR, P(950, 2016), P(0, 3360), 0.5);
  t(Math.abs(L.minutosDeRuta(dir) - (0.2 * 60 / 4.5 * 1.3 + 4 * 2)) < 0.5, 'cuenta gruesa de una línea directa: caminar (línea recta × 1,3 a 4,5 km/h) y 2 minutos por parada', L.minutosDeRuta(dir));
  t(Math.abs(L.minutosDeRuta(comb) - (comb.aPieKm * 60 / 4.5 * 1.3 + (comb.viajes[0].paradas + comb.viajes[1].paradas) * 2 + 5)) < 0.01 && L.minutosDeRuta(null) === 0 && L.minutosDeRuta({ tipo: 'sin-recorrido' }) === 0, 'cuenta gruesa de una combinación: suma 5 minutos por combinar; sin ruta, 0', L.minutosDeRuta(comb));
  const tramo = min => ({ mode: 'transit', from: P(90, 0), to: P(-90, 2688), min }), niv = { fitness: 6 };
  // 200 m en línea recta hasta las estaciones son unos 3,5 minutos a pie
  t(L.rutaDeTramo(tramo(3), 'zz-minutos', niv) === null && L.rutaDeTramo(tramo(4), 'zz-minutos', niv) !== null, 'minutos: si caminar hasta las estaciones ya lleva lo que el armado calculó para el tramo, no se ofrece la línea', [L.rutaDeTramo(tramo(3), 'zz-minutos', niv), L.rutaDeTramo(tramo(4), 'zz-minutos', niv)]);
  t(L.rutaDeTramo(tramo(undefined), 'zz-minutos', niv) !== null && L.rutaDeTramo(tramo('x'), 'zz-minutos', niv) !== null, 'minutos: un tramo sin minutos (o con un dato raro) no pierde su línea');
  const dia = L.rutasDelDia({ steps: [{ leg: tramo(3) }, { leg: tramo(20) }], back: null }, 'zz-minutos', niv);
  t(dia.conLinea === 1, 'minutos: el día cuenta solo los tramos que muestran línea', dia);
} else t(false, 'existen minutosDeRuta y rutaDeTramo');

// ---- «directa primero» tiene un límite (revisión independiente, ronda 2, 26/12/2026): en Londres mandaba 25 paradas por la línea Circle, casi toda la
// vuelta, cuando combinando eran 10. Si combinando la cuenta gruesa baja MÁS de un cuarto de hora, gana la combinación; si no, sigue ganando la
// directa (no combinar es más simple, y eso vale unos minutos de más).
{
  // A y B a 2 km. «LARGA» los une dando una vuelta de n paradas por estaciones lejanas; «C1» y «C2» los unen combinando en H (1 parada cada una: 9 minutos)
  const red = n => ({ v: 1, o: [48, 2], e: [[0, 'A', 0, 0], [0, 'B', 0, 2688], [0, 'H', 0, 1344], ...Array.from({ length: n - 1 }, (_, i) => [0, 'D' + i, 3000 + 100 * i, 1344])],
    l: [[0, 'LARGA', '', [[0, ...Array.from({ length: n - 1 }, (_, i) => 3 + i), 1]]], [0, 'C1', '', [[0, 2]]], [0, 'C2', '', [[2, 1]]]] });
  const ver = r => r && r.viajes && r.viajes.map(v => [v.ref, v.paradas]);
  const larga = ruta(red(13), P(0, 0), P(0, 2688), 0.3);     // directa: 13 paradas (26 min); combinando se ahorran 17
  t(larga && larga.tipo === 'ruta' && JSON.stringify(ver(larga)) === '[["C1",1],["C2",1]]', 'directa contra combinación: si combinando se ahorra más de un cuarto de hora, gana la combinación', ver(larga));
  t(larga && JSON.stringify([...larga.usadas].sort()) === '[0,1,2]' && Math.abs(larga.aPieKm) < 0.01, 'directa contra combinación: la combinación que gana dice sus estaciones y su caminata', larga && [larga.usadas, larga.aPieKm]);
  const media = ruta(red(10), P(0, 0), P(0, 2688), 0.3);     // directa: 10 paradas (20 min); se ahorran 11: no alcanza
  t(media && JSON.stringify(ver(media)) === '[["LARGA",10]]', 'directa contra combinación: si el ahorro no pasa el cuarto de hora, sigue ganando la directa', ver(media));
  const justo = ruta(red(12), P(0, 0), P(0, 2688), 0.3);     // 24 − 9 = 15: justo en el límite, directa
  t(justo && JSON.stringify(ver(justo)) === '[["LARGA",12]]', 'directa contra combinación: justo un cuarto de hora de ahorro no alcanza (tiene que ser más)', ver(justo));
}
// ---- la dirección nunca es la estación donde uno sube (ronda 2): un ida y vuelta guardado como A-B-A (la lancha de Hallstatt decía «de Hallstatt
// Bahnhof a Hallstatt Markt, dirección Hallstatt Bahnhof») o una línea que termina donde uno sube (Circle saliendo de Edgware Road)
{
  const lancha = { v: 1, o: [48, 2], e: [[5, 'Muelle', 0, 0], [5, 'Pueblo', 0, 1344]], l: [[5, 'BF', '', [[0, 1, 0]]]] };
  const r = ruta(lancha, P(0, 0), P(0, 1344), 0.3), v = r && r.viajes && r.viajes[0];
  t(v && v.de.n === 'Muelle' && v.paradas === 1 && v.hacia.length === 0, 'ida y vuelta guardado como A-B-A: 1 parada y sin dirección (no «dirección Muelle» saliendo del Muelle)', v);
  const r2 = ruta(lancha, P(0, 1344), P(0, 0), 0.3), v2 = r2 && r2.viajes && r2.viajes[0];
  t(v2 && v2.de.n === 'Pueblo' && v2.paradas === 1 && v2.hacia.length === 0, 'ida y vuelta A-B-A, al volver: 1 parada y sin dirección', v2);
  const x = ruta(TR, P(14000, 672), P(14000, 1344), 0.25), vx = x && x.viajes && x.viajes[0];   // de CE a C2 en la espiral «C»: ese tren termina en CE
  t(vx && vx.de.n === 'CE' && vx.a.n === 'C2' && vx.paradas === 1 && !vx.hacia.includes('CE'), 'la dirección nunca es la estación donde uno sube', vx);
}
// ---- la dirección mira también las otras secuencias de la línea, y en cada una respeta el sentido y elige el par de apariciones con menos paradas
{
  const e = [[0, 'v0', 0, 0], [0, 'v1', 0, 672], [0, 'v2', 0, 1344], [0, 'v3', 0, 2016], [0, 'v4', 0, 2688], [0, 't0', 900, 0], [0, 't1', 900, 2688], [0, 'y', 900, 1344]];
  // la ida llega hasta v3; la vuelta sale de más lejos (v4) y es de una sola mano: yendo de v0 a v2 solo cuenta la ida
  const dos = { v: 1, o: [48, 2], e, l: [[0, 'V', '', [[0, 1, 2, 3], [4, 3, 2, 1, 0]], [0, -1, 0, -1]]] };
  const a = ruta(dos, P(0, 0), P(0, 1344), 0.2), va = a && a.viajes && a.viajes[0];
  t(va && va.paradas === 2 && JSON.stringify(va.hacia) === '["v3"]', 'dirección: otra secuencia de la línea que no se viaja en ese sentido no suma su punta', va);
  // «v1» aparece dos veces en la otra secuencia (t0, v1, y, v2, v1, t1): de v1 a v2 el par con menos paradas es el de la segunda aparición, hacia atrás (punta t0)
  const rep = { v: 1, o: [48, 2], e, l: [[0, 'W', '', [[1, 2], [5, 1, 7, 2, 1, 6]]]] };
  const b = ruta(rep, P(0, 672), P(0, 1344), 0.2), vb = b && b.viajes && b.viajes[0];
  t(vb && vb.paradas === 1 && JSON.stringify([...vb.hacia].sort()) === '["t0","v2"]', 'dirección: en otra secuencia con la estación repetida se usa el par de apariciones con menos paradas', vb);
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
  // ---- lo que encontró la revisión independiente del 26/12/2026, con los datos de verdad
  const londres = (await imp('../../src/data/transporte/londres.js')).TRANSPORTE, lisboa = (await imp('../../src/data/transporte/lisboa.js')).TRANSPORTE;
  // el lugar de una estación por su nombre, entre las que están en alguna secuencia de esa línea
  const lugar = (d, ref, nombre) => { const l = d.l.filter(x => x[1] === ref), i = d.e.findIndex((e, j) => e[1] === nombre && l.some(x => x[3].some(q => q.includes(j)))); return i < 0 ? null : { lat: d.o[0] + d.e[i][2] / 1e5, lng: d.o[1] + d.e[i][3] / 1e5 }; };
  const ver = r => (r && r.viajes ? r.viajes.map(x => [x.medio, x.ref, x.de.n, x.a.n, x.paradas, x.hacia]) : r);
  // Berlín, el anillo: el S41 gira en sentido horario y el S42 al revés. De Schönhauser Allee a Westkreuz son 8 paradas en el S42 (19 en el S41)
  const sa = lugar(berlin, 'S41', 'Schönhauser Allee'), wk = lugar(berlin, 'S41', 'Westkreuz'), an = sa && wk && ruta(berlin, sa, wk, 0.1), va = an && an.viajes && an.viajes[0];
  t(va && an.viajes.length === 1 && !(va.ref === 'S41' && va.paradas < 15), 'Berlín, anillo: de Schönhauser Allee a Westkreuz no se ofrece el S41 «por el lado corto» (ese tren gira para el otro lado)', ver(an));
  const an2 = sa && wk && ruta(berlin, wk, sa, 0.1), vb = an2 && an2.viajes && an2.viajes[0];
  t(vb && !(vb.ref === 'S42' && vb.paradas < 15), 'Berlín, anillo: y a la vuelta no se ofrece el S42 por el lado corto', ver(an2));
  // Londres, Circle: pasa dos veces por Edgware Road. De Victoria a Edgware Road el tren termina ahí; al revés, NO va «dirección Edgware Road»
  const vic = lugar(londres, 'Circle', 'Victoria'), er = lugar(londres, 'Circle', 'Edgware Road'), ci = vic && er && ruta(londres, vic, er, 0.05), vc = ci && ci.viajes && ci.viajes[0];
  t(vc && vc.paradas <= 9 && !vc.hacia.some(n => /Hammersmith/.test(n)), 'Londres, de Victoria a Edgware Road: la dirección no es Hammersmith (eso es dar toda la vuelta)', ver(ci));
  const ci2 = vic && er && ruta(londres, er, vic, 0.05), vd = ci2 && ci2.viajes && ci2.viajes[0];
  t(vd && vd.paradas <= 9 && !vd.hacia.some(n => /^Edgware Road$/.test(n)), 'Londres, de Edgware Road a Victoria: la dirección no es la estación donde ya estás', ver(ci2));
  // París, Metro 10: por Michel-Ange - Auteuil el tren pasa solo hacia el oeste. Hacia el este no se toma ahí
  const maa = lugar(paris, '10', 'Michel-Ange - Auteuil'), mab = lugar(paris, '10', 'Mabillon'), d10 = maa && mab && ruta(paris, maa, mab, 0.1);
  t(maa && mab && !(d10 && d10.viajes && d10.viajes.some(x => x.ref === '10' && x.de.n === 'Michel-Ange - Auteuil')), 'París, Metro 10: de Michel-Ange - Auteuil hacia el centro no se ofrece el 10 (por ahí pasa solo hacia Boulogne)', ver(d10));
  const o10 = maa && mab && ruta(paris, mab, maa, 0.1), vo = o10 && o10.viajes && o10.viajes[0];
  t(vo && vo.ref === '10' && vo.a.n === 'Michel-Ange - Auteuil', 'París, Metro 10: del centro a Michel-Ange - Auteuil sí (ese es el sentido en que pasa)', ver(o10));
  // Madrid, C-7: sale de la ciudad por Pitis y vuelve por Pozuelo. De Príncipe Pío a Nuevos Ministerios no es «5 paradas en el C-7»
  const pp = lugar(madrid, 'C-7', 'Madrid-Príncipe Pío'), nm = lugar(madrid, 'C-7', 'Nuevos Ministerios'), c7 = pp && nm && ruta(madrid, pp, nm, 0.1);
  t(pp && nm && !(c7 && c7.viajes && c7.viajes.some(x => x.ref === 'C-7' && /Príncipe Pío|Aravaca|Pozuelo/.test(x.de.n) && !/Príncipe Pío|Aravaca|Pozuelo/.test(x.a.n))), 'Madrid, de Príncipe Pío a Nuevos Ministerios: no se ofrece el C-7 cruzando el pedazo que va por fuera de la ciudad', ver(c7));
  // Lisboa, tranvía 15E: de Praça da Figueira a Praça do Comércio el tranvía va hacia Algés, no «dirección Praça do Comércio»
  const pf = lugar(lisboa, '15E', 'Praça da Figueira'), pc = lugar(lisboa, '15E', 'Praça do Comércio'), e15 = pf && pc && ruta(lisboa, pf, pc, 0.05), ve = e15 && e15.viajes && e15.viajes.find(x => x.ref === '15E');
  t(pf && pc && (!ve || !ve.hacia.some(n => /Praça do Comércio/.test(n))), 'Lisboa, 15E de Praça da Figueira a Praça do Comércio: la dirección no es la parada a la que vas', ver(e15));
  // ---- ronda 2 de la revisión, con los datos de verdad
  // Londres, del museo V&A a Portobello Road: la línea Circle los une «directo» dando casi toda la vuelta (25 paradas); combinando en Edgware Road son 10
  const museoVA = { lat: 51.4966, lng: -0.1722 }, portobello = { lat: 51.5171, lng: -0.2056 };
  for (const [x, y, n] of [[museoVA, portobello, 'de ida'], [portobello, museoVA, 'de vuelta']]) {
    const r = ruta(londres, x, y, 0.8), tot = r && r.viajes ? r.viajes.reduce((k, v) => k + v.paradas, 0) : 99;
    t(r && r.tipo === 'ruta' && tot <= 12, `Londres, del V&A a Portobello Road, ${n}: no manda a dar toda la vuelta por la línea Circle (25 paradas)`, ver(r));
  }
  // en ninguna ciudad, entre dos estaciones seguidas de una línea, la dirección es la estación donde uno sube (la lancha de Hallstatt, Circle desde Edgware Road, los tranvías de Berlín que dan la vuelta en la terminal)
  const malas = [];
  for (const c of ['berlin', 'hallstatt', 'innsbruck', 'lisboa', 'londres', 'madrid', 'oporto', 'paris']) {
    const d = (await imp(`../../src/data/transporte/${c}.js`)).TRANSPORTE, pt = i => ({ lat: d.o[0] + d.e[i][2] / 1e5, lng: d.o[1] + d.e[i][3] / 1e5 });
    for (const l of d.l) for (const q of l[3]) for (let k = 1; k < q.length; k++) for (const [i, j] of [[q[k - 1], q[k]], [q[k], q[k - 1]]]) {
      const r = ruta(d, pt(i), pt(j), 0.05);
      for (const v of (r && r.viajes) || []) if (v.hacia.includes(v.de.n)) malas.push([c, v.ref, v.de.n, v.a.n, v.hacia]);
    }
  }
  t(malas.length === 0, 'en las ciudades cargadas, la dirección de un viaje nunca es la estación donde uno sube', [malas.length, ...malas.slice(0, 4)]);
  // rapidez: un día tiene pocos tramos, pero la pantalla se redibuja seguido
  const t0 = Date.now(); for (let i = 0; i < 40; i++) ruta(paris, { lat: 48.84 + i * 0.001, lng: 2.30 + i * 0.002 }, { lat: 48.88 - i * 0.001, lng: 2.38 - i * 0.002 }, 0.8);
  const ms = Date.now() - t0;
  t(ms < 4000, '40 búsquedas en París (575 estaciones) tardan menos de 4 segundos en total', ms + ' ms');
}
done();
