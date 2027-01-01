// v58.71 · Con qué hora abre el selector la primera vez que se toca un campo de hora vacío, y cómo se lee el fin de un día en la lista del asistente.
import { readFileSync } from 'node:fs';
import { topeAlTocar, trasladoAlTocar, finDelDia, sinTiempo } from '../../src/lib/wizhours.js';
let ok = 0, mal = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) { ok++; console.log('OK   ' + m); } else { mal++; console.log(`FALLA ${m} >>> ${JSON.stringify(a)} (esperado ${JSON.stringify(b)})`); } };
const h = (a, b = 0) => a * 60 + b;

// «Terminar antes de las»: 19:30; si el día arranca tarde, 2 horas después; si ese día te vas de la ciudad, no más tarde que eso
eq(topeAlTocar(h(9, 30)), h(19, 30), 'A1: arrancando 09:30 se propone 19:30');
eq(topeAlTocar(h(18)), h(19, 30), 'A2: arrancando 18:00 todavía entra 1 h 30 min: 19:30');
eq(topeAlTocar(h(18, 15)), h(20, 15), 'A3: arrancando 18:15 ya no: 2 horas después');
eq(topeAlTocar(h(23)), h(23, 45), 'A4: nunca pasa de las 23:45 (no da la vuelta al día siguiente)');
eq(topeAlTocar(h(9, 30), h(15)), h(15), 'A5: el día que te vas, lo que deja el traslado');
eq(topeAlTocar(h(9, 30), h(15, 7)), h(15), 'A6: …redondeado para abajo al cuarto de hora');
eq(topeAlTocar(h(9, 30), h(10)), h(19, 30), 'A7: si el traslado no deja ni 1 h 30 min, se propone lo de siempre (el traslado manda igual)');
eq(topeAlTocar(h(9, 30), Infinity), h(19, 30), 'A8: sin traslado ese día, 19:30');
eq(topeAlTocar(h(9, 30), h(21)), h(19, 30), 'A9: un traslado a la noche no corre las 19:30');
eq(topeAlTocar(h(9), Infinity, h(20, 30)), h(20, 30), 'A11: en Intenso se propone 20:30 (v58.72)');
eq(topeAlTocar(h(19, 15), Infinity, h(20, 30)), h(21, 15), 'A12: …y si el día arranca tan tarde que no entra, 2 horas después');
eq(topeAlTocar(NaN), h(19, 30), 'A10: una hora de inicio que no se entiende no rompe nada');

// El traslado: la salida, al mediodía; la llegada, 2 horas después de la salida
eq(trasladoAlTocar('Dep', ''), '12:00', 'B1: la salida abre en las 12:00');
eq(trasladoAlTocar('Arr', '12:00'), '14:00', 'B2: la llegada, 2 horas después de la salida');
eq(trasladoAlTocar('Arr', '09:15'), '11:15', 'B3: con los minutos de la salida');
eq(trasladoAlTocar('Arr', '23:00'), '01:00', 'B4: saliendo a las 23:00, la 01:00 del día siguiente');
eq(trasladoAlTocar('Arr', '23:00', { mismoDia: true }), '23:55', 'B4b: …salvo que solo se pueda llegar ese mismo día: 23:55, lo último del día');
eq(trasladoAlTocar('Arr', '12:00', { mismoDia: true }), '14:00', 'B4c: a otra hora, eso no cambia nada');
eq(trasladoAlTocar('Arr', '12:00', { mas: 60 }), '15:00', 'B4d: con una hora más, si las dos ciudades tienen horas muy distintas');
eq(trasladoAlTocar('Arr', ''), '14:00', 'B5: sin la salida cargada, 14:00 (2 horas después del mediodía)');
eq(trasladoAlTocar('Arr', 'cualquiera'), '14:00', 'B6: una salida que no se entiende es como no tenerla');

// Hasta cuándo se arma un día: el límite elegido y lo que deja el traslado de salida, lo que termine antes
eq(finDelDia(null, Infinity), null, 'C1: sin límite ni traslado, no hay hora de fin');
eq(finDelDia(h(19, 30), Infinity), h(19, 30), 'C2: con límite, el límite');
eq(finDelDia(null, h(15)), h(15), 'C3: el día que te vas, lo que deja el traslado');
eq(finDelDia(h(19, 30), h(15)), h(15), 'C4: con los dos, lo que termine antes');
eq(finDelDia(h(13), h(15)), h(13), 'C5: …también si es el límite');
// ¿Lo que deja el traslado de salida alcanza para armar algo? Con menos de 75 minutos el armado no pone nada en un día vacío (blockedDay, autoplan.js)
eq(sinTiempo(h(9, 30), Infinity), false, 'C6: sin traslado de salida, hay tiempo');
eq(sinTiempo(h(9, 30), h(10)), true, 'C7: de 09:30 a 10:00, no: la fila no dice «09:30 – 10:00»');
eq(sinTiempo(h(9, 30), h(10, 44)), true, 'C8: con 74 minutos, no');
eq(sinTiempo(h(9, 30), h(10, 45)), false, 'C9: con 75, sí');
eq(sinTiempo(h(9, 30), h(5)), true, 'C10: un traslado de madrugada, no');
eq(sinTiempo(h(13), h(13, 30), true), false, 'C11: un día que se completa ya tiene visitas: ese mínimo no corre');
eq(sinTiempo(h(13), h(12), true), true, 'C12: …salvo que el traslado salga antes');
const motor = readFileSync(new URL('../../src/lib/autoplan.js', import.meta.url), 'utf8');
eq(+((motor.match(/blockedDay = d => hastaDe\(d\) - slot\(d\)\.from < (\d+) && slot\(d\)\.keep\.length === 0/) || [])[1]), 75, 'C13: el mínimo es el mismo que usa el armado');
console.log(`OK=${ok} FALLA=${mal}`); process.exit(mal ? 1 : 0);
