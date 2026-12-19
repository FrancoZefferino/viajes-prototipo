// v58.21 · Paseos con traza guardada: qué línea dibuja el mapa para el paseo entero, al revés o partido en tramos por el motor.
// El paseo trae dos formas del mismo recorrido: `traza` (completa, para dibujar) y `path` (resumen de hasta 12 puntos, lo que usa el motor).
// Los tramos del motor se miden sobre el resumen; acá se comprueba que cada tramo dibuje SU parte de la traza (y no el paseo entero).
import { t, done } from './fakeenv.mjs';
import { pathLenKm, projectOnPath, subPath } from '../../src/lib/utils.js';
const { trazaCoords, paseosFueraDelArmado } = await import('../../src/lib/traza.js');

// ---- geometría de juguete, en metros desde un origen (latitud de Oslo: ahí un grado de longitud mide la mitad que en el ecuador) ----
const LAT0 = 59.91, LNG0 = 10.74, KY = 110.57, KX = 111.32 * Math.cos(LAT0 * Math.PI / 180);
const P = (x, y) => [+(LAT0 + y / 1000 / KY).toFixed(6), +(LNG0 + x / 1000 / KX).toFixed(6)];
const lenM = pts => pathLenKm(pts) * 1000;
const aLatLng = coords => coords.map(([lng, lat]) => [lat, lng]);
const cerca = (a, b, tol) => Math.abs(a - b) <= tol;
const mismo = (c, p) => Math.abs(c[0] - p[1]) < 1e-9 && Math.abs(c[1] - p[0]) < 1e-9;   // c = [lng, lat] dibujado, p = [lat, lng] del dato
// lo que el motor arma (revWalk y segItem de optimizer.js): heredan todos los campos del paseo, incluida la traza
const inv = W => ({ ...W, id: W.id + '~inv', virtual: true, parent: W.id, rev: true, first: true, path: [...W.path].reverse() });
const tramo = (W, a, b) => ({ ...W, id: `${W.id}#${a.toFixed(2)}-${b.toFixed(2)}`, virtual: true, parent: W.parent || W.id, rev: !!W.rev, path: subPath(W.path, a, b) });

// Paseo en L: 437 m hacia el este y 400 m hacia el norte. La traza zigzaguea (es más larga que el resumen, que corta por las cuerdas).
const A = P(0, 0), ESQ = P(437, 0), FIN = P(437, 400);
const TRZ = [A, P(110, 30), P(220, 0), P(330, -30), ESQ, P(467, 100), P(437, 200), P(407, 300), FIN];
const RES = [A, ESQ, FIN];
const W = { id: 'w-t-ele', name: 'Paseo en L', cat: 'paseo', km: +pathLenKm(TRZ).toFixed(2), path: RES, traza: TRZ };
const BY = { [W.id]: W };
const S1 = pathLenKm([A, ESQ]), S2 = pathLenKm([ESQ, FIN]), LS = S1 + S2;        // resumen: lados y total (km)
const T1 = pathLenKm(TRZ.slice(0, 5)), T2 = pathLenKm(TRZ.slice(4)), LT = T1 + T2;   // traza: lados y total (km)
t(LT > LS * 1.03, '(control) la traza es más larga que su resumen: si se dibujara el resumen se notaría', [LS, LT]);

// ---- sin traza: no es asunto de este módulo ----
t(trazaCoords({ id: 'w-l-southbank', path: RES }, BY) === null, 'un paseo sin traza (los escritos a mano de antes, o uno propio) devuelve null: se sigue dibujando como hoy');
t(trazaCoords(null, BY) === null && trazaCoords(undefined, BY) === null, 'sin paseo devuelve null (no tira)');

// ---- entero y al revés ----
const entero = trazaCoords(W, BY);
t(Array.isArray(entero) && entero.length === TRZ.length, 'paseo entero: se dibuja la traza completa, punto por punto', entero && entero.length);
t(entero && mismo(entero[0], A) && mismo(entero[entero.length - 1], FIN) && mismo(entero[4], ESQ), '…en [longitud, latitud], del principio al final', entero && [entero[0], entero[entero.length - 1]]);
t(Array.isArray(entero) && trazaCoords(W, BY) === entero, '…y la segunda vez devuelve el mismo arreglo (no se recalcula en cada dibujo)');
const WI = inv(W); BY[WI.id] = WI;
const alreves = trazaCoords(WI, BY);
t(alreves && alreves.length === TRZ.length && mismo(alreves[0], FIN) && mismo(alreves[alreves.length - 1], A), 'paseo al revés: la misma traza, del final al principio', alreves && [alreves[0], alreves[alreves.length - 1]]);

// ---- tramos del paseo derecho ----
const tr1 = tramo(W, 0, S1), d1 = trazaCoords(tr1, BY);   // id «#0.00-0.44»: el motor redondea a 10 m, la esquina está a 437 m
t(tr1.id === 'w-t-ele#0.00-0.44', '(control) el id del tramo lleva los km redondeados a 2 decimales, como los arma el motor', tr1.id);
t(d1 && d1.length === 5 && mismo(d1[0], A) && mismo(d1[4], ESQ), 'tramo del principio a la esquina: dibuja los 5 puntos de ese lado y termina EXACTO en la esquina (no a 3 m por el redondeo del id)', d1);
t(d1 && cerca(lenM(aLatLng(d1)), T1 * 1000, 0.5), '…con el largo real de ese lado de la traza, no el de la cuerda del resumen', d1 && [lenM(aLatLng(d1)), T1 * 1000, S1 * 1000]);
t(d1 && d1.length < TRZ.length, '…y no dibuja el paseo entero');

const tr2 = tramo(W, 0.2, 0.6), d2 = trazaCoords(tr2, BY);   // cruza la esquina
const esperado2 = (1 - 0.2 / S1) * T1 + ((0.6 - S1) / S2) * T2;
t(d2 && d2.some(c => mismo(c, ESQ)), 'tramo que cruza la esquina: la esquina queda dentro de lo dibujado', d2);
t(d2 && cerca(lenM(aLatLng(d2)), esperado2 * 1000, 1), '…y mide la parte proporcional de cada lado de la traza', d2 && [lenM(aLatLng(d2)), esperado2 * 1000]);
const ini2 = d2 && projectOnPath(TRZ, { lat: d2[0][1], lng: d2[0][0] });
t(ini2 && ini2.dist * 1000 < 0.5 && cerca(ini2.t * 1000, (0.2 / S1) * T1 * 1000, 1), '…y empieza sobre la traza, a la altura que le corresponde', ini2);

// dos tramos seguidos cubren el paseo sin hueco ni doble pasada
const x = 0.31, dA = trazaCoords(tramo(W, 0, x), BY), dB = trazaCoords(tramo(W, x, LS), BY);
t(dA && dB && cerca(lenM(aLatLng(dA)) + lenM(aLatLng(dB)), LT * 1000, 1), 'dos tramos pegados suman el largo de la traza (ni hueco ni doble pasada)', dA && dB && [lenM(aLatLng(dA)), lenM(aLatLng(dB)), LT * 1000]);
t(dA && dB && cerca(dA[dA.length - 1][0], dB[0][0], 1e-7) && cerca(dA[dA.length - 1][1], dB[0][1], 1e-7), '…y el primero termina donde empieza el segundo');

// ---- tramos del paseo al revés (el motor mide desde el final) ----
const tr3 = tramo(WI, 0, 0.3), d3 = trazaCoords(tr3, BY);
t(tr3.id === 'w-t-ele~inv#0.00-0.30' && tr3.parent === 'w-t-ele' && tr3.rev === true, '(control) tramo del paseo invertido: id con «~inv», padre el paseo derecho', [tr3.id, tr3.parent, tr3.rev]);
t(d3 && mismo(d3[0], FIN), 'tramo del paseo al revés: arranca en el final del paseo', d3 && d3[0]);
t(d3 && cerca(lenM(aLatLng(d3)), (0.3 / S2) * T2 * 1000, 1), '…y dibuja la parte espejada (los últimos 300 m del resumen), no los primeros', d3 && [lenM(aLatLng(d3)), (0.3 / S2) * T2 * 1000]);
const fin3 = d3 && projectOnPath(TRZ, { lat: d3[d3.length - 1][1], lng: d3[d3.length - 1][0] });
t(fin3 && cerca(fin3.t * 1000, (T1 + (1 - 0.3 / S2) * T2) * 1000, 1), '…y termina a la altura correcta de la traza', fin3);
const tr4 = tramo(WI, S2 - 0.1, S2 + 0.1), d4 = trazaCoords(tr4, BY);   // cruza la esquina viniendo desde el final
t(d4 && d4.some(c => mismo(c, ESQ)) && cerca(lenM(aLatLng(d4)), ((0.1 / S2) * T2 + (0.1 / S1) * T1) * 1000, 1), 'tramo del paseo al revés que cruza la esquina: la contiene y mide lo que corresponde', d4 && lenM(aLatLng(d4)));

// ---- paseo con una vuelta: va hasta una punta y vuelve por la misma calle ----
const B = P(200, 0), PUNTA = P(200, 60), C = P(400, 0);
const TRZ_V = [A, P(100, 20), B, PUNTA, B, P(300, -20), C], RES_V = [A, B, PUNTA, B, C];
const V = { id: 'w-t-vuelta', name: 'Con vuelta', cat: 'paseo', path: RES_V, traza: TRZ_V };
BY[V.id] = V;
// tramo que empieza 20 m DESPUÉS de la punta (ya volviendo): ese punto también está en la ida, 40 m antes de la punta
const aV = pathLenKm([A, B]) + 0.06 + 0.02, bV = pathLenKm(RES_V) - 0.02;
const dV = trazaCoords(tramo(V, aV, bV), BY);
t(dV && !dV.some(c => mismo(c, PUNTA)), 'paseo con vuelta: un tramo que arranca ya volviendo de la punta NO dibuja la punta (no confunde la ida con la vuelta)', dV);
const esperadoV = 0.04 + (pathLenKm(TRZ_V.slice(4)) - 0.02 * pathLenKm(TRZ_V.slice(4)) / pathLenKm([B, C]));
t(dV && cerca(lenM(aLatLng(dV)), esperadoV * 1000, 1.5), '…y mide lo que falta de la vuelta más el resto, no 80 m de más', dV && [lenM(aLatLng(dV)), esperadoV * 1000]);

// ---- datos raros: no se rompe ----
const R = { id: 'w-t-raro', name: 'Resumen que no calza', cat: 'paseo', path: [A, P(437, 5), FIN], traza: TRZ };   // el punto del medio no es un punto de la traza
BY[R.id] = R;
let dR = null, tiro = null;
try { dR = trazaCoords(tramo(R, 0.2, 0.5), BY); } catch (e) { tiro = e; }
const ls = pathLenKm(R.path);
t(!tiro && dR && dR.length >= 2, 'si un punto del resumen no está en la traza, no tira: reparte por regla de tres', tiro && String(tiro));
t(dR && cerca(lenM(aLatLng(dR)), 0.3 * LT / ls * 1000, 0.3 * LT / ls * 1000 * 0.05), '…y dibuja una parte de largo proporcional (5 %)', dR && [lenM(aLatLng(dR)), 0.3 * LT / ls * 1000]);
t(trazaCoords({ ...tramo(W, 0, 0.2), parent: 'w-no-existe' }, BY) === null, 'un tramo cuyo paseo no está cargado devuelve null (se dibuja como hoy, sin romper)');
const sinNum = { ...W, id: 'w-t-ele#roto', virtual: true, parent: W.id, path: subPath(RES, 0.1, 0.3) };
let dS = null; try { dS = trazaCoords(sinNum, BY); } catch (e) { tiro = e; }
t(!tiro && dS && cerca(lenM(aLatLng(dS)), (0.2 / S1) * T1 * 1000, 1), 'un tramo con un id que no trae los km: se ubica por sus propios puntos', dS && lenM(aLatLng(dS)));

// ---- qué paseos quedan fuera de la búsqueda del armado automático cuando NO se pidieron paseos ----
// El planificador no elige paseos si no se piden, pero igual los compara con cada lugar en cada reparto que prueba: con paseos en la ciudad,
// llega al mismo itinerario probando menos repartos por segundo. Los que traen su recorrido guardado se sacan de entrada (así el armado sin
// paseos de una ciudad queda como antes de tener paseos). Los escritos a mano y los propios no se tocan en esta versión.
{
  const lista = [{ id: 'm1', cat: 'monumento' }, { id: 'w-viejo', cat: 'paseo', path: [[1, 1], [1, 2]] }, { id: 'w-x-nuevo', cat: 'paseo', path: [[1, 1], [1, 2]], traza: [[1, 1], [1, 1.5], [1, 2]] },
    { id: 'w-x-otro', cat: 'paseo', path: [[2, 1], [2, 2]], traza: [[2, 1], [2, 2]] }, { id: 'cw-mio', cat: 'paseo', custom: true, path: [[1, 1], [1, 2]], traza: [[1, 1], [1, 2]] }, { id: 'p1', cat: 'parque', traza: [[1, 1], [1, 2]] },
    { id: 'w-revisado', cat: 'paseo', deSiempre: true, path: [[3, 1], [3, 2]], traza: [[3, 1], [3, 1.5], [3, 2]] }];
  const f = paseosFueraDelArmado || (() => undefined), eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  t(typeof paseosFueraDelArmado === 'function', 'traza.js exporta paseosFueraDelArmado(perDay, lugares)');
  t(eq(f({ monumento: 2, paseo: 0 }, lista), ['w-x-nuevo', 'w-x-otro']), 'sin paseos pedidos (paseo: 0): quedan fuera los paseos de la ciudad que traen su recorrido guardado', f({ monumento: 2, paseo: 0 }, lista));
  t(eq(f({ monumento: 2 }, lista), ['w-x-nuevo', 'w-x-otro']) && eq(f(null, lista), ['w-x-nuevo', 'w-x-otro']), 'sin el dato de paseos (o sin máximos) es lo mismo que 0', [f({ monumento: 2 }, lista), f(null, lista)]);
  t(eq(f({ paseo: 1 }, lista), []) && eq(f({ paseo: 3 }, lista), []), 'con paseos pedidos no se saca ninguno', f({ paseo: 1 }, lista));
  t(!(f({ paseo: 0 }, lista) || []).includes('w-viejo'), 'un paseo escrito a mano (sin traza) no se saca: las ciudades de siempre arman igual que ayer');
  t(!(f({ paseo: 0 }, lista) || []).includes('w-revisado'), 'v58.22: un paseo de siempre revisado (trae traza y deSiempre: true) tampoco se saca: París y Roma arman igual que ayer');
  t(!(f({ paseo: 0 }, lista) || []).includes('cw-mio'), 'un paseo propio tampoco');
  t(!(f({ paseo: 0 }, lista) || []).includes('p1') && !(f({ paseo: 0 }, lista) || []).includes('m1'), 'ni nada que no sea un paseo');
  t(eq(f({ paseo: 0 }, []), []) && eq(f({ paseo: 0 }, undefined), []), 'una ciudad sin lugares (o sin lista) devuelve una lista vacía, sin romper', [f({ paseo: 0 }, [])]);
}

done();
