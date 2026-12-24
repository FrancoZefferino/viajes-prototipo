// v58.51 · La barra nueva: «Hasta X km al día». La tabla es fija y la movilidad no la cambia.
import { store, t, done } from './fakeenv.mjs';
const { walkLimits, walkLevel, walkHint, WALK_TOL, MAX_LEG_KM, MAX_DAY_KM } = await import('../../src/lib/prefs.js');
const TABLA = [[1, 2, 0.3], [2, 4, 0.5], [3, 6, 0.8], [4, 8, 1.2], [5, 10, 1.5], [6, 12, 2], [7, 14, 2], [8, 16, 2], [9, 18, 2], [10, 20, 2]];
for (const [f, day, leg] of TABLA) for (const priority of ['ahorrar', 'equilibrado', 'comodidad', 'otra']) {
  const l = walkLimits({ fitness: f, priority });
  t(l.day === day && l.leg === leg, `58.51: nivel ${f}, ${priority}: ${day} km al día y tramo de ${leg} km`, l);
}
t(WALK_TOL === 0.1 && MAX_LEG_KM === 2 && MAX_DAY_KM === 20, '58.51: franja de 10 %, tramo máximo de 2 km y día máximo de 20 km', [WALK_TOL, MAX_LEG_KM, MAX_DAY_KM]);
for (const [raro, nivel] of [[undefined, 6], [null, 6], [0, 6], ['x', 6], [-3, 1], [11, 10], [6.4, 6], ['7', 7]])
  t(walkLevel({ fitness: raro }) === nivel, `58.51: un nivel guardado «${raro}» se lee como ${nivel}`, walkLevel({ fitness: raro }));
t(walkHint(6) === 'Hasta 12 km al día, aprox. Los traslados largos van en transporte.', '58.51: texto bajo la barra, nivel 6', walkHint(6));
t(walkHint(1).startsWith('Hasta 2 km al día') && walkHint(10).startsWith('Hasta 20 km al día'), '58.51: el texto sigue la tabla en las dos puntas', [walkHint(1), walkHint(10)]);
t(walkHint(6, true) === 'Hasta 12 km al día, aprox.', '58.51: texto corto, para el asistente', walkHint(6, true));
done();
