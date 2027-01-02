// v58.59 · Caminatas 6A · Reparto del cansancio (definido con Franco el 27/12/2026)
//   · Ningún día pierde visitas: solo cambia el ORDEN de los días.
//   · Los días 3, 6 y 9 del viaje («valles») son los que menos se caminan; los demás van de más a menos caminados.
//   · Se mide con el «A pie» que muestra cada día (lib/caminata.js). Vale para cualquier largo y se cuenta sobre el viaje entero.
//   · Si sobran días se reparte sin exagerar: hasta un 40 % más de días que los necesarios (5 → 7) y ningún día repartido baja de media
//     jornada (con un 10 % de tolerancia).
// v58.74 · Lo más importante, primero (definido con Franco el 02/01/2027): el monumento número uno de la ciudad va en sus 2 primeros días y el
//   museo número uno, en los 3 primeros; si no se puede, el primer día que se pueda. Con eso fijo, lo de arriba sigue igual.
// Primera parte: las reglas, como funciones puras (exactas). Segunda parte: el armado de verdad, que trabaja contra el reloj: se comprueba la
// regla sobre lo que devuelve (nunca un itinerario exacto: .claude/rules/motor.md).
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
import { atrasos } from '../support/primeros.mjs';
const D = await import('../../src/data/index.js');
const { autoPlan, autoPlanSteps, dayBudgetOf } = await import('../../src/lib/autoplan.js');
const { simulate, planDay } = await import('../../src/lib/optimizer.js');
const { desgloseDia, totalDia } = await import('../../src/lib/caminata.js');
const { getCity } = await import('../../src/data/cities.js');
const R = await import('../../src/lib/reparto.js').catch(e => ({ falta: e.message }));
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---------------------------------------------------------------- 1. las reglas (funciones puras)
t(!R.falta, 'existe src/lib/reparto.js', R.falta);
if (!R.falta) {
  const { ordenDeDias, ordenConVacios, esValle, cargaDe, topeDeDias, pisoDeDia, pesosDeDias, PRIMEROS = {}, atrasoDe = () => NaN, hayOrden = () => null } = R;
  // aplica el orden: qué carga queda en cada día
  const queda = (cargas, valles, puede) => { const p = ordenDeDias({ cargas, valles, puede }); return p && p.map(g => cargas[g]); };
  const vallesDe = nums => nums.map(esValle);

  t(igual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(esValle), [3, 6, 9]), 'los valles son los días 3, 6 y 9 del viaje');
  t(igual(queda([3, 5], vallesDe([1, 2])), [5, 3]), '2 días: el más caminado va primero', queda([3, 5], vallesDe([1, 2])));
  t(igual(queda([2, 5, 4], vallesDe([1, 2, 3])), [5, 4, 2]), '3 días: el menos caminado queda tercero', queda([2, 5, 4], vallesDe([1, 2, 3])));
  t(igual(queda([5.3, 2.7, 3.1, 2.2, 1.6], vallesDe([1, 2, 3, 4, 5])), [5.3, 3.1, 1.6, 2.7, 2.2]),
    '5 días (el ejemplo de París): 5,3 · 3,1 · 1,6 · 2,7 · 2,2: el día 3 es el menos caminado y los demás van de más a menos', queda([5.3, 2.7, 3.1, 2.2, 1.6], vallesDe([1, 2, 3, 4, 5])));
  {
    const c = [4, 9, 1, 7, 3, 8, 2, 10, 6, 5], q = queda(c, vallesDe([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]));
    t(q && igual([q[2], q[5], q[8]].sort((a, b) => a - b), [1, 2, 3]), '10 días: los tres menos caminados van en el 3, el 6 y el 9', q);
    t(q && igual([q[0], q[1], q[3], q[4], q[6], q[7], q[9]], [10, 9, 8, 7, 6, 5, 4]), '10 días: los demás, de más a menos caminados', q);
    t(q && q[8] <= q[5] && q[5] <= q[2], '10 días: el cansancio se acumula: el valle más liviano es el último', q);
  }
  {
    // una ciudad que empieza el día 3 del viaje (viaje de varias ciudades): su primer día es un valle
    const q = queda([6, 2, 4, 5], vallesDe([3, 4, 5, 6]));
    t(igual(q, [4, 6, 5, 2]) || igual(q, [2, 6, 5, 4]), 'se cuenta sobre el viaje entero: en una ciudad que ocupa los días 3 a 6, los dos menos caminados van en el 3 y el 6', q);
    t(igual(q, [4, 6, 5, 2]), '…y el más liviano de los dos, en el último valle', q);
  }
  {
    // el grupo más liviano (índice 4) no puede ir al día 3 (un lugar suyo cierra ese día): va el siguiente más liviano que sí puede
    const c = [5.3, 2.7, 3.1, 2.2, 1.6], q = queda(c, vallesDe([1, 2, 3, 4, 5]), (g, p) => !(g === 4 && p === 2));
    t(q && q[2] === 2.2 && [...q].sort().join() === [...c].sort().join(), 'si el menos caminado no puede ir al día 3 (cierra ese día), va el siguiente', q);
    t(ordenDeDias({ cargas: [1, 2], valles: [false, false], puede: (g, p) => g === 0 && p === 0 }) === null, 'si no hay ninguna forma de ubicar los días, no devuelve nada (el armado deja el orden como está)');
  }
  t(igual(queda([4, 4, 4], vallesDe([1, 2, 3])), [4, 4, 4]), 'con días iguales no se rompe', queda([4, 4, 4], vallesDe([1, 2, 3])));
  t(igual(queda([7], [false]), [7]) && igual(ordenDeDias({ cargas: [], valles: [] }), []), 'un solo día o ninguno: nada que ordenar');
  {
    // desempate: caminan lo mismo (a un decimal, como se ve) → manda el tiempo de visitas
    const a = cargaDe(4.2, 300), b = cargaDe(4.2, 420), c2 = cargaDe(4.3, 100);
    t(b > a && c2 > b && c2 - a >= 0.05, 'cargaDe: primero los km a un decimal; si empatan, el día con más minutos pesa más (y nunca tanto como 100 m)', [a, b, c2]);
    t(cargaDe(4.24, 0) === cargaDe(4.2, 0), 'cargaDe compara los km como se ven: a un decimal', [cargaDe(4.24, 0), cargaDe(4.2, 0)]);
  }
  {
    const n = 30, c = [...Array(n).keys()].map(i => (i * 7) % n + 1), t0 = Date.now(), q = queda(c, vallesDe(c.map((_, i) => i + 1)));
    t(q && q.length === n && Date.now() - t0 < 500, `30 días se ordenan sin demora (${Date.now() - t0} ms)`);
    t(q && igual([2, 5, 8, 11, 14, 17, 20, 23, 26, 29].map(i => q[i]).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), '30 días: los diez menos caminados, en los diez valles', q);
  }
  {
    // un día que quedó sin visitas (carga null) va al final y no ocupa un valle
    const v3 = [false, false, true];
    t(igual(ordenConVacios({ cargas: [5, null, 3], valles: v3 }), [0, 2, 1]), 'un día vacío va al final: los que tienen visitas se ordenan en los primeros lugares', ordenConVacios({ cargas: [5, null, 3], valles: v3 }));
    t(igual(ordenConVacios({ cargas: [5, null, 3], valles: v3, puede: (g, p) => !(g === 2 && p === 1) }), [2, 0, 1]), '…respetando los cierres', ordenConVacios({ cargas: [5, null, 3], valles: v3, puede: (g, p) => !(g === 2 && p === 1) }));
    const soloAsi = (g, p) => !(g === 2 && p < 2) && !(g === 0 && p === 1);   // el grupo 2 solo puede ir al tercer día
    t(igual(ordenConVacios({ cargas: [5, null, 3], valles: v3, puede: soloAsi }), [0, 1, 2]), '…y si los cierres no dejan llevar el vacío al final, se usa cualquier día (antes que no ordenar nada)', ordenConVacios({ cargas: [5, null, 3], valles: v3, puede: soloAsi }));
    t(ordenConVacios({ cargas: [5, 3], valles: [false, false], puede: (g, p) => g === 0 && p === 0 }) === null, '…y si no hay ninguna forma, no devuelve nada');
    t(igual(ordenConVacios({ cargas: [2, 5, 4], valles: v3 }), ordenDeDias({ cargas: [2, 5, 4], valles: v3 })), 'sin días vacíos es lo mismo que ordenDeDias');
  }
  // ---- v58.74 · lo más importante, primero
  t(PRIMEROS.monumento && PRIMEROS.monumento.hasta === 2 && PRIMEROS.museo && PRIMEROS.museo.hasta === 3, 'v58.74: el monumento número uno tiene los 2 primeros días de la ciudad; el museo número uno, los 3 primeros', PRIMEROS);
  t([1, 2].every(d => atrasoDe(['monumento'], d) === 0) && [1, 2, 3].every(d => atrasoDe(['museo'], d) === 0) && atrasoDe([], 9) === 0, 'v58.74: dentro de esos días no hay atraso (y un día sin nada de eso nunca lo tiene)');
  t(atrasoDe(['monumento'], 3) > 0 && atrasoDe(['monumento'], 5) > atrasoDe(['monumento'], 4) && atrasoDe(['museo'], 4) > 0 && atrasoDe(['monumento', 'museo'], 6) === atrasoDe(['monumento'], 6) + atrasoDe(['museo'], 6), 'v58.74: después, el atraso crece con cada día, y si los dos van juntos se suman');
  // lleva[g]: de qué tipo lleva el número uno el grupo g; dias[p]: qué día de la ciudad es la posición p (1 = el primero)
  const conPrimeros = (cargas, valles, lleva, puede, dias = cargas.map((_, i) => i + 1)) => {
    const o = ordenConVacios({ cargas, valles, puede, atraso: (g, p) => atrasoDe(lleva[g] || [], dias[p]) });
    return o && { o, km: o.map(g => cargas[g]), dia: tipo => dias[o.findIndex(g => (lleva[g] || []).includes(tipo))] };
  };
  const OCHO = vallesDe([1, 2, 3, 4, 5, 6, 7, 8]), M = ['monumento'], U = ['museo'];
  {
    // el París de 8 días de Franco, con lo que caminaba cada día en la v58.72: la Torre Eiffel está en el día de 4,2 km (el que menos se camina: iba al
    // sexto día, un valle) y el Louvre en el de 8,1
    const km = [8.1, 11.7, 8.3, 10.5, 11, 4.2, 9.2, 6.2], r = conPrimeros(km, OCHO, { 5: M, 0: U });
    t(r && r.dia('monumento') <= 2, 'v58.74: París, 8 días: el día de la Torre Eiffel va primero o segundo aunque sea el que menos se camina', r);
    t(r && r.dia('museo') <= 3, 'v58.74: París, 8 días: el día del Louvre va entre los tres primeros', r);
    t(r && igual(r.km, [11.7, 4.2, 8.1, 11, 10.5, 6.2, 9.2, 8.3]), 'v58.74: …y con eso fijo, el orden que menos cansa: livianos en el 3 y el 6, y los demás de más a menos', r);
    t(r && igual([...r.o].sort(), [0, 1, 2, 3, 4, 5, 6, 7]), 'v58.74: cada día se mueve entero: están los ocho, ninguno repetido', r);
  }
  {
    const km = [9, 8, 2, 7, 6, 3, 5, 4], a = conPrimeros(km, OCHO, { 5: ['monumento', 'museo'] }), b = conPrimeros(km, OCHO, { 0: M, 5: U });
    t(a && a.dia('monumento') <= 2 && a.dia('museo') <= 2, 'v58.74: si los dos números uno están el mismo día, ese día va primero o segundo', a);
    t(queda(km, OCHO)[0] === km[0] && queda(km, OCHO)[2] === km[5] && b && igual(b.km, queda(km, OCHO)), 'v58.74: si con el orden de siempre ya caen en sus días (el monumento en el 1, el museo en el 3), no cambia nada', [b, queda(km, OCHO)]);
    t(igual(conPrimeros(km, OCHO, {}).km, queda(km, OCHO)), 'v58.74: sin ningún número uno, el orden es el de siempre', conPrimeros(km, OCHO, {}));
  }
  {
    // los cierres mandan, y si lo importante cierra en sus días va al primero que se pueda
    const km = [5, 6, 7, 8, 4], v5 = vallesDe([1, 2, 3, 4, 5]), cierra = (...dias) => (g, p) => !(g === 0 && dias.includes(p + 1));
    t(conPrimeros(km, v5, { 0: M }, cierra(1)).dia('monumento') === 2, 'v58.74: si el monumento número uno cierra el día 1, va el 2');
    t(conPrimeros(km, v5, { 0: M }, cierra(1, 2)).dia('monumento') === 3, 'v58.74: si cierra el 1 y el 2, va el 3 (el primer día que se puede)');
    t(conPrimeros(km, v5, { 0: M }, cierra(1, 2, 3)).dia('monumento') === 4, 'v58.74: si cierra los tres primeros, va el 4');
    t(conPrimeros(km, v5, { 0: U }, cierra(1, 2, 3)).dia('museo') === 4, 'v58.74: lo mismo con el museo número uno');
    const soloUno = conPrimeros([5, 6, 7, 8], [false, false, true, false], { 0: M, 1: U }, (g, p) => !(g === 0 && ![0, 2].includes(p)) && !(g === 1 && ![0, 3].includes(p)));
    t(soloUno && soloUno.dia('monumento') === 1 && soloUno.dia('museo') === 4, 'v58.74: si los dos necesitan el mismo día, el monumento se queda con ese día y el museo va al primero que le sigue', soloUno);
    t(conPrimeros([1, 2], [false, false], { 1: M }, (g, p) => g === 0 && p === 0) === null, 'v58.74: y si no hay ninguna forma de ubicar los días, sigue sin devolver nada');
  }
  {
    // se llega un sábado a la tarde: se ordenan los días 2 a 6. El museo cierra lunes y martes (el 3 y el 4): si no va el 2, espera hasta el 5, dos días de
    // atraso. Igual, el 2 es del monumento (primera revisión del 2/1/2027: la suma de atrasos le daba el 2 al museo y el monumento pasaba al 3)
    const dias = [2, 3, 4, 5, 6], r = conPrimeros([6, 7, 8, 9, 10], vallesDe(dias), { 0: M, 1: U }, (g, p) => !(g === 1 && [3, 4].includes(dias[p])), dias);
    t(r && r.dia('monumento') === 2 && r.dia('museo') === 5, 'v58.74: el monumento va primero, aunque el museo tenga que esperar varios días', r);
  }
  {
    // los primeros días que se pueden mover pueden no ser el 1 y el 2 de la ciudad (una llegada tarde, una entrada): se cuenta con el día de verdad
    const r = conPrimeros([6, 5, 2], [false, false, true], { 2: M }, undefined, [2, 4, 5]), q = conPrimeros([6, 5, 2], [true, false, false], { 2: M }, undefined, [3, 4, 5]);
    t(r && r.dia('monumento') === 2, 'v58.74: con el día 1 y el 3 ocupados por otra cosa, el monumento número uno va el 2', r);
    t(q && q.dia('monumento') === 3, 'v58.74: si los dos primeros días de la ciudad no se pueden mover, va el tercero', q);
  }
  {
    const r = conPrimeros([5, null, 3, 4], [false, false, true, false], { 2: M });
    t(r && r.dia('monumento') <= 2 && r.o[3] === 1, 'v58.74: con un día vacío: lo importante primero y el vacío al final', r);
    // el vacío va al final, salvo que dejarlo en el medio adelante lo importante: el grupo 1 solo puede ir el 1 o el 4 y el monumento, el 1 o el 3
    const puede = (g, p) => (g === 0 ? [0, 2].includes(p) : g === 1 ? [0, 3].includes(p) : true), q = conPrimeros([6, 7, 8, null], [false, false, true, false], { 0: M }, puede);
    t(q && q.dia('monumento') === 1, 'v58.74: …y si el vacío en el medio deja que lo importante vaya antes, se queda en el medio', q);
  }
  {
    // contra todos los órdenes posibles (720 por caso), con cierres al azar y, en uno de cada tres, un día vacío: primero el menor atraso del monumento, después
    // el del museo y, a igual atraso, lo que menos cansa (con el vacío al final si se puede). La cuenta está escrita acá, aparte de la del armado.
    let x = 7; const azar = () => (x = (x * 48271) % 2147483647) / 2147483647, n = 6, v6 = vallesDe([1, 2, 3, 4, 5, 6]), pesos = pesosDeDias(v6);
    const todos = []; (function arma(q, resto) { if (!resto.length) todos.push(q); else resto.forEach((g, i) => arma([...q, g], resto.filter((_, j) => j !== i))); })([], [...Array(n).keys()]);
    const antes = (a, b) => { for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 1e-6) return a[i] < b[i]; return false; };
    let mal = null, nulos = 0, movidos = 0, conVacio = 0, vacioEnMedio = 0;
    for (let caso = 0; caso < 180 && !mal; caso++) {
      const hueco = caso % 3 ? -1 : Math.floor(azar() * n), km = [...Array(n)].map((_, g) => (g === hueco ? null : Math.round(azar() * 120) / 10)), cierre = [...Array(n)].map(() => [...Array(n)].map(() => azar() < 0.3)), lleva = {};
      const con = [...Array(n).keys()].filter(g => g !== hueco), a = con[Math.floor(azar() * con.length)], b = con[Math.floor(azar() * con.length)]; lleva[a] = [...(lleva[a] || []), 'monumento']; lleva[b] = [...(lleva[b] || []), 'museo'];
      const puede = (g, p) => g === hueco || !cierre[g][p], r = conPrimeros(km, v6, lleva, puede);
      const dia = (o, g) => o.indexOf(g) + 1, mide = o => [Math.max(0, dia(o, a) - 2), Math.max(0, dia(o, b) - 3), hueco >= 0 && o[n - 1] !== hueco ? 1 : 0, o.reduce((s, g, p) => s + (km[g] || 0) * pesos[p], 0)];
      let mejor = null; for (const o of todos) { if (!o.every((g, p) => puede(g, p))) continue; const c = mide(o); if (!mejor || antes(c, mejor)) mejor = c; }
      if (!mejor || !r) { nulos++; if (!!mejor !== !!r) mal = { caso, mejor, r }; continue; }
      // (con un vacío, los pesos son los de los días que quedan con visitas: se compara el orden y no el total)
      const c = mide(r.o), hasta = hueco >= 0 ? 3 : 4; if (antes(mejor.slice(0, hasta), c.slice(0, hasta))) mal = { caso, km, lleva, c, mejor, o: r.o };
      if (hueco >= 0) { conVacio++; if (c[2]) vacioEnMedio++; } else if (!igual(r.km, queda(km, v6, puede))) movidos++;
    }
    t(!mal, 'v58.74: contra los 720 órdenes posibles de 180 viajes de 6 días con cierres: siempre el menor atraso (primero el monumento, después el museo) y, a igual atraso, el que menos cansa', mal);
    t(conVacio >= 30 && vacioEnMedio >= 1, '(control) hay viajes con un día vacío, y alguno lo necesita en el medio', [conVacio, vacioEnMedio]);
    t(nulos < 40 && movidos >= 30, '(control) esos viajes sirven: casi todos tienen solución y en muchos la regla cambia el orden', [nulos, movidos]);
  }
  {
    // ¿hay alguna forma de ubicar a todos? (lo que la búsqueda se pregunta en cada paso): contra todos los órdenes posibles, de 1 a 6 grupos, con pocos y con muchos impedimentos
    let x = 11; const azar = () => (x = (x * 48271) % 2147483647) / 2147483647, ordenes = [];
    for (let n = 0; n <= 6; n++) { const q = []; (function arma(a, resto) { if (!resto.length) q.push(a); else resto.forEach((g, i) => arma([...a, g], resto.filter((_, j) => j !== i))); })([], [...Array(n).keys()]); ordenes.push(q); }
    let mal = null, si = 0, no = 0, corridos = 0;
    for (let caso = 0; caso < 3000 && !mal; caso++) {
      const n = 1 + caso % 6, densidad = 0.25 + 0.6 * azar(), va = [...Array(n)].map(() => [...Array(n)].map(() => azar() < densidad)), puede = (g, p) => va[g][p];
      const real = ordenes[n].some(o => o.every((g, p) => puede(g, p))), r = hayOrden(n, puede);
      if (real) si++; else no++;
      if (real && !va.every((f, g) => f[g])) corridos++;
      if (r !== real) mal = { n, va, real, r };
    }
    t(!mal, 'v58.74: «¿hay alguna forma de ubicar a todos?» contesta lo mismo que mirar todos los órdenes posibles (3.000 casos de 1 a 6 grupos)', mal);
    t(si >= 800 && no >= 800 && corridos >= 400, '(control) en esos casos hay de todo: con salida, sin salida y con salida solo moviendo grupos', [si, no, corridos]);
    t(hayOrden(0, () => false) === true, '…y sin grupos no hay nada que ubicar');
  }
  {
    // viajes larguísimos: lo importante manda sobre cualquier cansancio, sin demora
    const n = 60, km = [...Array(n).keys()].map(i => (i === 41 ? 0.1 : i === 7 ? 40 : 30)), t0 = Date.now(), r = conPrimeros(km, vallesDe(km.map((_, i) => i + 1)), { 41: M, 7: U });
    t(r && r.dia('monumento') <= 2 && r.dia('museo') <= 3 && Date.now() - t0 < 1000, `v58.74: 60 días de 30 km: lo importante igual va primero (${Date.now() - t0} ms)`, r && [r.dia('monumento'), r.dia('museo')]);
  }
  // cuántos días se usan, como mucho, cuando sobran: jornada de 450 min (ritmo Normal)
  const usa = (necesarios, disponibles, minutos) => topeDeDias({ necesarios, disponibles, minutos, jornada: 450 });
  t(usa(5, 10, 1805) === 7, 'sobran días (Brujas, 10 días): con contenido para 5 días se usan como mucho 7, no 10', usa(5, 10, 1805));
  t(usa(5, 6, 1805) === 6, 'nunca más días de los que hay', usa(5, 6, 1805));
  t(usa(5, 10, 1170) === 5, 'si repartir deja el promedio por debajo de media jornada, no se reparte (5 días con poco contenido siguen siendo 5)', usa(5, 10, 1170));
  t(usa(5, 10, 1400) === 6, '…y se reparte solo hasta donde el promedio aguanta media jornada (1.400 min: 6 días, no 7)', usa(5, 10, 1400));
  t(usa(1, 3, 400) === 1, 'un pueblo de un día se arma en un día aunque sobren días', usa(1, 3, 400));
  t(usa(3, 3, 1200) === 3 && usa(3, 10, 1200) === 4 && usa(7, 10, 2720) === 9, 'otros casos: 3 de 3 → 3 · 3 de 10 → 4 · 7 de 10 → 9 (Sevilla: queda uno libre)', [usa(3, 3, 1200), usa(3, 10, 1200), usa(7, 10, 2720)]);
  {
    // «como mucho un 40 % más»: nunca se redondea para arriba (4 × 1,4 = 5,6 → 5; 2 × 1,4 = 2,8 → 2)
    const ns = [...Array(30).keys()].map(i => i + 1), topes = ns.map(n => usa(n, 99, n * 450));
    t(ns.every((n, i) => topes[i] >= n && topes[i] <= n * 1.4 + 1e-9), 'nunca más de un 40 % más de días que los necesarios (de 1 a 30 días)', topes);
    t(usa(4, 10, 1600) === 5 && usa(2, 10, 800) === 2 && usa(15, 99, 6750) === 21, '4 → 5 · 2 → 2 (no llega a un día más) · 15 → 21', [usa(4, 10, 1600), usa(2, 10, 800), usa(15, 99, 6750)]);
  }
  t(pisoDeDia(450) === 202.5 && pisoDeDia(330) === 148.5, 'media jornada, con el 10 % de tolerancia: 202 min en ritmo Normal y 148 en Tranquilo', [pisoDeDia(450), pisoDeDia(330)]);
}

// ---------------------------------------------------------------- 2. el armado de verdad
const fecha = i => new Date(Date.UTC(2027, 2, 1 + i)).toISOString().slice(0, 10);   // el 1/3/2027 es lunes
const PER = { monumento: 3, museo: 2, parque: 1, tienda: 0, excursion: 0, paseo: 0 };
// o.desde: cuántos días después del lunes 1/3/2027 empieza el viaje (2 = miércoles: en 5 días no caen ni el lunes ni el martes, que es cuando
// cierran casi todos los museos, y así casi todos los días se pueden intercambiar). dias[d]: lo que quedó en el día d, en el orden en que lo
// devuelve el armado (el mismo en que lo recibe la pantalla).
const opciones = (city, days, { perDay, desde = 0, ...resto } = {}) => {
  D.setCityData(city);
  const c = getCity(city), dates = [...Array(days).keys()].map(i => fecha(desde + i));
  return { slots: [], start: dates[0], dates, days, perDay: { ...PER, ...(perDay || {}) }, pace: 'normal', hotel: null, maxMs: 2500, slack: true,
    center: { lat: c.center[1], lng: c.center[0] }, ...resto };
};
const arma = (city, days, o = {}) => {
  const op = opciones(city, days, o), r = autoPlan(op);
  return { r, city, dates: op.dates, pace: op.pace, dias: op.dates.map((_, d) => r.assign.filter(a => a.day === d)) };
};
// El «A pie» de un día tal como lo muestra la pantalla: el orden y la simulación del día, y el total de lib/caminata.js (a un decimal, como se ve)
const aPie = (city, puestos, iso, profile = {}) => {
  if (!puestos.length) return 0;
  const dt = new Date(iso + 'T12:00:00'), ids = puestos.map(a => a.id), outside = Object.fromEntries(puestos.filter(a => a.outside).map(a => [a.id, true]));
  const ctx = { fixed: {}, outside, after: {}, pause: {}, tour: {}, limitMax: null, dayFrom: null, wd: dt.getDay(), month: dt.getMonth() + 1, hotel: null, city, profile, prefs: {}, startMin: 0, endMax: null, trf: {}, cut: null };
  return Math.round(totalDia(desgloseDia(simulate(planDay(ids, ctx), ctx))) * 10) / 10;
};
const cerrado = (id, iso) => { const it = D.BY_ID[id], dt = new Date(iso + 'T12:00:00'); return it.closed.includes(dt.getDay()) || !!(it.months && !it.months.includes(dt.getMonth() + 1)); };
// Los pares de días que rompen la regla. Dos días se pueden intercambiar si ningún lugar de uno cierra el día del otro; `fijos`: días que no se mueven.
// Entre dos días que se pueden intercambiar: el valle no camina más que el otro, y de dos días comunes el de antes no camina menos.
// v58.74: lo más importante manda. Un intercambio que lo atrasaría no se compara (ahí el cansancio no decide), y uno que lo adelantaría es un error.
// Se compara el número que se ve (a un decimal), sin tolerancia: el día de la semana solo cuenta para los cierres, y un grupo nunca va a
// un día en que algo suyo cierra, así que lo que midió el armado antes de ordenar es lo mismo que se mide acá después (revisión del 28/12/2026).
const TOL = 0.05;
const rompen = ({ city, dates, dias }, { nums = dates.map((_, i) => i + 1), fijos = [], profile = {}, fuera = [] } = {}) => {
  const km = dias.map((x, d) => aPie(city, x, dates[d], profile)), valle = d => nums[d] % 3 === 0, mov = dias.map((x, d) => d).filter(d => dias[d].length && !fijos.includes(d));
  const cambian = (a, b) => dias[a].every(x => !cerrado(x.id, dates[b])) && dias[b].every(x => !cerrado(x.id, dates[a]));
  const mal = [], atraso = atrasos(D.cityItems(city), dias, fuera);
  let pares = 0, comparados = 0;   // cuántos pares de días se pueden intercambiar (un par que no se puede no dice nada) y en cuántos decide el cansancio
  for (const a of mov) for (const b of mov) {
    if (a >= b || !cambian(a, b)) continue;
    pares++;
    const asi = atraso(a, a + 1) + atraso(b, b + 1), cambiados = atraso(a, b + 1) + atraso(b, a + 1);
    if (cambiados < asi) mal.push([a + 1, b + 1, 'lo más importante podía ir antes']);
    if (cambiados !== asi) continue;
    comparados++;
    const masLiviano = valle(a) === valle(b) ? b : (valle(a) ? a : b), otro = masLiviano === a ? b : a;   // entre dos comunes o dos valles, el de después; si no, el valle
    if (km[masLiviano] > km[otro] + TOL + 1e-9) mal.push([a + 1, b + 1, km[a], km[b]]);
  }
  return { mal, km, pares, comparados };
};
// La regla sobre un armado, con su control: si no hay pares de días intercambiables, la comprobación no diría nada
// (v58.74: y de esos, en la tercera parte por lo menos tiene que decidir el cansancio: en los demás manda lo más importante)
const regla = (p, nombre, o = {}, minPares = 3) => {
  const v = rompen(p, o);
  t(v.pares >= minPares && v.comparados >= Math.ceil(minPares / 3), `(control) ${nombre}: hay días intercambiables para comparar (${v.pares} pares; en ${v.comparados} decide el cansancio)`, v);
  t(!v.mal.length, nombre, v);
  return v;
};
const lugares = p => p.dias.map(x => x.length);

// ---- v58.74 · lo más importante, primero (en el armado de verdad; con una ciudad inventada y el resultado exacto: tests/unit/primeros-dias.test.mjs)
// Los viajes empiezan un miércoles: si los dos primeros días fueran lunes y martes, un museo que cierra el lunes y otro que cierra el martes en el mismo día que
// el monumento número uno lo mandarían al tercero (cada día se mueve entero), y estaría bien.
// En qué día quedó un lugar (1 = el primer día; 0 = no está) y cuáles son los números uno de la ciudad
const diaDe = (p, id) => p.dias.findIndex(x => x.some(a => a.id === id)) + 1;
const UNO = (city, cat, n = 0) => { D.setCityData(city); return D.cityItems(city).filter(i => i.cat === cat && !i.custom)[n].id; };
const nombre = id => D.BY_ID[id].name;
{
  // el viaje de Franco: París, 8 días, con su alojamiento, los paseos como vienen y el nivel de caminata 8. La Torre Eiffel le quedaba en el sexto día.
  const eiffel = UNO('paris', 'monumento'), louvre = UNO('paris', 'museo');
  t(eiffel === 'eiffel' && louvre === 'louvre', '(control) los números uno de París son la Torre Eiffel y el Louvre', [eiffel, louvre]);
  const p = arma('paris', 8, { desde: 9, hotel: { name: 'H', lat: 48.859, lng: 2.3283 }, profile: { fitness: 8 }, perDay: { paseo: 2 }, maxMs: 3000 });
  t(diaDe(p, eiffel) >= 1 && diaDe(p, eiffel) <= 2, `v58.74: París, 8 días: la Torre Eiffel va el día 1 o el 2 (quedó en el ${diaDe(p, eiffel)})`, p.dias.map(x => x.map(a => a.id)));
  t(diaDe(p, louvre) >= 1 && diaDe(p, louvre) <= 3, `v58.74: París, 8 días: el Louvre va en los tres primeros días (quedó en el ${diaDe(p, louvre)})`, p.dias.map(x => x.map(a => a.id)));
}
for (const city of ['roma', 'londres', 'barcelona']) {
  // tres de las ciudades donde quedaba más lejos (el monumento número uno en el día 8, el 8 y el 5 de 8)
  const p = arma(city, 8, { desde: 2 }), m = UNO(city, 'monumento'), u = UNO(city, 'museo');
  t(diaDe(p, m) >= 1 && diaDe(p, m) <= 2, `v58.74: ${city}, 8 días: ${nombre(m)} va el día 1 o el 2 (quedó en el ${diaDe(p, m)})`, p.dias.map(x => x.map(a => a.id)));
  t(diaDe(p, u) >= 1 && diaDe(p, u) <= 3, `v58.74: ${city}, 8 días: ${nombre(u)} va en los tres primeros días (quedó en el ${diaDe(p, u)})`, p.dias.map(x => x.map(a => a.id)));
  regla(p, `v58.74: ${city}, 8 días: con lo importante en sus días, los demás se ordenan por cansancio como siempre`, {}, 9);
}
{
  // si la persona sacó el número uno, el que le sigue pasa a ser el número uno de su viaje
  const eiffel = UNO('paris', 'monumento'), arco = UNO('paris', 'monumento', 1), p = arma('paris', 8, { desde: 2, exclude: [eiffel] });
  t(diaDe(p, eiffel) === 0 && diaDe(p, arco) >= 1 && diaDe(p, arco) <= 2, `v58.74: París sin la Torre Eiffel (la sacó la persona): el que le sigue, ${nombre(arco)}, va el día 1 o el 2 (quedó en el ${diaDe(p, arco)})`, p.dias.map(x => x.map(a => a.id)));
  // …pero si el viaje la visita en otro día que no se arma ahora, ya tiene su lugar: nadie se apura por ella
  const q = arma('paris', 8, { desde: 2, exclude: [eiffel], yaVisita: [eiffel] });
  regla(q, 'v58.74: París, con la Torre Eiffel ya puesta en otro día del viaje: los demás monumentos se ordenan solo por cansancio', { fuera: [eiffel] }, 9);
}
{
  // con entrada, manda la fecha de la entrada: no se mueve, y el segundo monumento no se apura por ella
  const eiffel = UNO('paris', 'monumento'), p = arma('paris', 8, { desde: 2, tickets: [{ placeId: eiffel, date: fecha(6), time: '10:00' }] });
  t(diaDe(p, eiffel) === 5, 'v58.74: con una entrada para el día 5, la Torre Eiffel queda en el día 5', diaDe(p, eiffel));
  regla(p, 'v58.74: …y los demás días se ordenan como siempre', { fijos: [4] }, 6);
}
{
  // se llega a las 16:00: el día 1 es una tarde y no se mueve. Lo más importante va en él (si el armado lo puso ahí) o en el día 2, el primero entero.
  const m = UNO('roma', 'monumento'), slots = [...Array(6).keys()].map(i => ({ from: i ? 540 : 960, until: 1170, general: true, keep: [] })), p = arma('roma', 6, { desde: 2, slots });
  t(diaDe(p, m) >= 1 && diaDe(p, m) <= 2, `v58.74: Roma, 6 días, llegando a las 16:00: ${nombre(m)} va el día 1 o el 2 (quedó en el ${diaDe(p, m)})`, p.dias.map(x => x.map(a => a.id)));
}
{
  // empezando todos los días a las 10:00 (la hora general): ningún día es especial por eso, así que vale todo lo de arriba (revisión del 2/1/2027)
  const m = UNO('roma', 'monumento'), slots = [...Array(6).keys()].map(() => ({ from: 600, until: 1170, general: true, desdeGeneral: true, keep: [] })), p = arma('roma', 6, { desde: 2, slots });
  t(diaDe(p, m) >= 1 && diaDe(p, m) <= 2, `v58.74: Roma, 6 días, empezando a las 10:00: ${nombre(m)} va el día 1 o el 2 (quedó en el ${diaDe(p, m)})`, p.dias.map(x => x.map(a => a.id)));
  regla(p, 'v58.74: …y los días se ordenan por cansancio (hasta la v58.73, empezando después de las 09:30 no se ordenaba ninguno)', {}, 6);
}
for (const city of ['paris', 'roma', 'londres', 'madrid']) {
  // hay que irse a las 14:00 del día 4: ese día no se mueve, así que lo más importante no tiene que quedar ahí
  const m = UNO(city, 'monumento'), slots = [...Array(4).keys()].map(i => (i === 3 ? { from: 540, until: 840, keep: [] } : { from: 540, until: 1170, general: true, keep: [] })), p = arma(city, 4, { desde: 2, slots });
  t(diaDe(p, m) >= 1 && diaDe(p, m) <= 2, `v58.74: ${city}, 4 días, con salida a las 14:00 del último: ${nombre(m)} va el día 1 o el 2 (quedó en el ${diaDe(p, m)})`, p.dias.map(x => x.map(a => a.id)));
}

// ---- v58.59 · el orden por cansancio
{
  const p = arma('paris', 5, { desde: 2 });
  t(p.dias.every(x => x.length >= 3), '(control) París, 5 días: los cinco días tienen visitas', lugares(p));
  const v = regla(p, 'París, 5 días: el día 3 es el que menos se camina y los demás van de más a menos (según el «A pie» que se ve)', {}, 6);
  t(Math.max(...v.km) - Math.min(...v.km) >= 0.5, '(control) París, 5 días: no todos los días caminan lo mismo, así que la regla tiene qué ordenar', v.km);
}
{
  const p = arma('paris', 10);
  t(p.dias.filter(x => x.length).length === 10, '(control) París, 10 días: se arman los diez', lugares(p));
  regla(p, 'París, 10 días: los días 3, 6 y 9 son los que menos se caminan (antes, con más de 7 días no se ordenaba nada)', {}, 12);
}
{
  // una ciudad que ocupa los días 3 a 6 del viaje: sus valles son su primer día y el último
  const p = arma('roma', 4, { desde: 2, nums: [3, 4, 5, 6] });
  regla(p, 'varias ciudades: Roma en los días 3 a 6 del viaje: los que menos se caminan son el 3 y el 6 (su primer día y el último)', { nums: [3, 4, 5, 6] }, 4);
}
{
  // nivel 2 de caminata (tramo de 500 m): casi todo va en transporte y el «A pie» de cada día es otro. El orden sale de ESE número.
  const prof = { fitness: 2 }, p = arma('roma', 5, { desde: 2, profile: prof });
  regla(p, 'Roma, 5 días, nivel 2 de caminata: el orden sale del «A pie» de ese nivel', { profile: prof }, 6);
}
{
  // con paseos a pie pedidos: el día del paseo camina más, y eso cuenta
  const p = arma('roma', 5, { desde: 2, perDay: { paseo: 1 } });
  t(p.dias.flat().some(x => D.BY_ID[x.id].cat === 'paseo'), '(control) Roma con paseos pedidos: hay al menos un paseo en el viaje');
  regla(p, 'Roma, 5 días con paseos: los km del paseo cuentan para decidir qué día es más liviano', {}, 6);
}
{
  // días largos: con 8 paradas o más la pantalla busca el orden del día por aproximación y el resultado depende del orden en que recibe los
  // lugares. El armado tiene que medir con ese mismo orden (el del catálogo), o el número con el que ordena no es el que se ve.
  // (Viena es el caso que lo distingue: midiendo en otro orden, el día 1 quedaba con 5,3 km y el 2 con 6,6. Roma pasaba igual.)
  for (const city of ['viena', 'roma']) {
    const p = arma(city, 5, { desde: 2, pace: 'intenso', perDay: { monumento: 6, museo: 2, parque: 1 } });
    t(p.dias.some(x => x.length >= 8), `(control) ${city}, ritmo Intenso: hay días de 8 paradas o más`, lugares(p));
    regla(p, `${city}, 5 días largos (8 paradas o más): el orden sale del «A pie» que se ve`, {}, 6);
  }
}
{
  // visitas por fuera (45 min como mucho cada una): entran más lugares por día y se miden como visitas por fuera
  const p = arma('roma', 5, { desde: 2, exterior: true });
  t(p.dias.flat().some(x => x.outside), '(control) Roma con visitas por fuera: hay visitas por fuera en el viaje', p.dias.flat().filter(x => x.outside).length);
  regla(p, 'Roma, 5 días con visitas por fuera: el orden sale del «A pie» que se ve', {}, 6);
}
{
  // un día con entrada comprada no se mueve: la entrada queda en su fecha y la regla vale entre los demás
  D.setCityData('paris');
  const museo = D.cityItems('paris').find(i => i.cat === 'museo' && !i.closed.length);
  const p = arma('paris', 5, { desde: 2, tickets: [{ placeId: museo.id, date: fecha(3), time: '10:00' }] });
  t(p.dias[1].some(x => x.id === museo.id), 'con una entrada para el día 2, ese lugar queda en el día 2', [museo.name, p.dias.map(x => x.some(y => y.id === museo.id))]);
  regla(p, '…y la regla vale entre los días que sí se pueden mover', { fijos: [1] }, 4);
}

// Sobran días. El armado dice cuántos días hacían falta con jornadas llenas y en cuántos repartió (r.reparto); las visitas se miden acá,
// como en pantalla: los minutos de cada lugar más 15 de llegada. Que se reparta o no depende de si un armado de prueba con más días deja
// días flojos y de que haya tiempo para probarlo: lo que se comprueba siempre son las reglas; que de verdad reparte, solo donde sobra margen.
const minutosDe = p => p.dias.map(x => x.reduce((s, a) => s + D.BY_ID[a.id].visit + 15, 0));
const repartido = (p, nombre) => {
  const B = dayBudgetOf(p.pace), usados = p.dias.filter(x => x.length).length, rp = p.r.reparto, min = minutosDe(p), dias = p.dates.length;
  t(!!rp && rp.usados === usados && rp.necesarios <= usados, `${nombre}: el armado informa en cuántos días repartió (${rp && rp.necesarios} hacían falta, ${usados} armados)`, [rp, lugares(p)]);
  if (!rp) return null;
  t(usados <= rp.necesarios * 1.4 + 1e-9, `${nombre}: nunca más de un 40 % más de días que los necesarios`, rp);
  t(igual(p.r.free, [...Array(dias - usados).keys()].map(i => usados + i)), `${nombre}: los días libres quedan al final`, p.r.free);
  if (usados === rp.necesarios) return { usados, rp, min };   // no se repartió: no hay más que comprobar
  // los días comunes (los que el reparto dejó más livianos): los que tienen entrada, lugares tuyos u horario propio no cuentan para el piso
  const comunes = Array.isArray(rp.dias) ? rp.dias : [];
  t(comunes.length > 0 && comunes.every(d => p.dias[d] && p.dias[d].length), `${nombre}: el armado dice qué días repartió (${comunes.map(d => d + 1).join(', ')})`, rp);
  t(comunes.every(d => min[d] >= 0.45 * B), `${nombre}: ningún día repartido baja de media jornada (${comunes.map(d => Math.round(100 * min[d] / B)).join(' · ')} %)`, min);
  // en ritmo Tranquilo una sola visita larga puede llenar media jornada; en Normal ningún lugar del catálogo llega solo
  if (p.pace === 'normal') t(comunes.every(d => p.dias[d].length !== 1), `${nombre}: ningún día repartido queda con una sola visita`, lugares(p));
  t(rp.entran >= rp.minimo && rp.entran <= p.r.assign.length, `${nombre}: repartir no saca lugares (de los elegidos entran ${rp.entran}; sin repartir entraban ${rp.minimo})`, rp);
  return { usados, rp, min };
};
{
  // Brujas tiene contenido para unos 5 días. Con 10, hasta la v58.58 armaba 5 llenos y dejaba 5 libres. (Con 6 s de armado, los armados de
  // prueba del reparto tienen 1,2 s y acá tardan 0,2: sobra margen aunque la máquina sea varias veces más lenta.)
  const p = arma('brujas', 10, { maxMs: 6000 }), x = repartido(p, 'Brujas, 10 días');
  t(x && x.usados > x.rp.necesarios && x.usados < 10, `Brujas, 10 días: se reparte sin exagerar (hacían falta ${x && x.rp.necesarios}; se arman ${x && x.usados}, no 10)`, lugares(p));
  t(p.r.assign.length >= 27, `Brujas, 10 días: repartir no saca visitas (${p.r.assign.length} lugares; con 5 días llenos eran 29)`, p.r.assign.length);
  regla(p, 'Brujas, 10 días: entre los días armados, el 3 y el 6 son los que menos se caminan', {}, 6);
}
{
  // un día que no puede quedar libre (el que comparten dos ciudades) también cuenta: su grupo de lugares puede terminar en cualquier día común
  const p = arma('brujas', 10, { maxMs: 6000, noFree: [0] }), x = repartido(p, 'Brujas, 10 días, con el día 1 que no puede quedar libre');
  t(x && x.usados > x.rp.necesarios, `Brujas con un día que no puede quedar libre: igual se reparte (${x && x.rp.necesarios} → ${x && x.usados})`, lugares(p));
}
// Sevilla, 10 días: hacían falta 7. Sin el piso, repartir dejaba un día con una sola visita (7 % de la jornada) y otro con dos. Con 9 s
// (lo que le da la app) acá hay tiempo para probar el reparto; en una máquina más lenta puede no repartir, y está bien: valen las mismas reglas.
repartido(arma('sevilla', 10, { maxMs: 9000 }), 'Sevilla, 10 días');
{
  // Pula, 8 días, ritmo Tranquilo: el armado de prueba con 8 días tenía los 27 lugares, pero la búsqueda posterior se quedaba con 25 (hasta la
  // v58.58, con 7 días llenos, entraban los 27). Repartir no puede costar lugares (revisión del 28/12/2026).
  const p = arma('pula', 8, { pace: 'tranquilo', maxMs: 9000 }), x = repartido(p, 'Pula, 8 días, Tranquilo');
  t(x && x.usados > x.rp.necesarios, `(control) Pula, 8 días, Tranquilo: se reparte (${x && x.rp.necesarios} → ${x && x.usados})`, lugares(p));
}
{
  // un día con entrada no es un día repartido: el reparto no lo toca y la pantalla no lo trata como «liviano a propósito»
  D.setCityData('brujas');
  const museo = D.cityItems('brujas').find(i => i.cat === 'museo' && !i.closed.length);
  const p = arma('brujas', 10, { maxMs: 6000, tickets: [{ placeId: museo.id, date: fecha(1), time: '10:00' }] }), rp = p.r.reparto;
  t(!!rp && rp.usados > rp.necesarios, `(control) Brujas, 10 días, con una entrada el día 2: se reparte (${rp && rp.necesarios} → ${rp && rp.usados})`, [rp, lugares(p)]);
  t(p.dias[1].some(a => a.id === museo.id), 'Brujas con una entrada el día 2: la entrada queda en su día', museo.name);
  t(!!rp && Array.isArray(rp.dias) && !rp.dias.includes(1) && rp.dias.length === rp.usados - 1, 'Brujas con una entrada el día 2: ese día no figura entre los repartidos; los demás sí', rp);
}
{
  // El armado por pasos: entre un armado de prueba del reparto y otro, la pantalla respira (un paso con `tried` en 0) y, si se pide cortar,
  // no se prueba ningún reparto más. No depende de la velocidad: Brujas con 10 días necesita al menos un armado de prueba (el de 7 días).
  const pasos = o => { const g = autoPlanSteps(opciones('brujas', 10, { maxMs: 6000, ...o })); let n = 0; for (;;) { const r = g.next(); if (r.done) return { r: r.value, n }; if (r.value.tried === 0) n++; } };
  const libre = pasos({}), cortado = pasos({ shouldStop: () => true });
  t(libre.r.reparto && libre.r.reparto.usados > libre.r.reparto.necesarios && libre.n >= 1, `el armado por pasos avisa entre los armados de prueba del reparto (${libre.n} pasos)`, [libre.n, libre.r.reparto]);
  t(cortado.r.reparto && cortado.r.reparto.usados === cortado.r.reparto.necesarios && cortado.n === 0 && cortado.r.assign.length > 0, 'si se pide cortar, no se prueba ningún reparto y el armado igual devuelve un itinerario', [cortado.n, cortado.r.reparto, cortado.r.assign.length]);
}
{
  // un día que quedó sin visitas va al final y no ocupa un valle. Hallstatt tiene 4 museos: con 1 museo por día y 7 días que no pueden quedar
  // libres, quedan 3 días vacíos. (Sin esto el vacío, que es «el que menos se camina», iba al día 3 y al 6.)
  const p = arma('hallstatt', 7, { perDay: { monumento: 0, museo: 1, parque: 0 }, noFree: [0, 1, 2, 3, 4, 5, 6], maxMs: 3000 }), n = lugares(p), con = n.filter(x => x).length;
  t(con >= 2 && con < 7, '(control) Hallstatt con 1 museo por día y 7 días: quedan días con visitas y días vacíos', n);
  t(n.slice(0, con).every(x => x > 0), 'los días que quedaron vacíos van al final, no en el día 3 ni en el 6', n);
}
// otras ciudades donde sobran días: se reparta o no, valen las mismas reglas
for (const [city, days] of [['salzburgo', 7], ['oporto', 7], ['innsbruck', 7], ['hallstatt', 5], ['gante', 7]]) repartido(arma(city, days, { maxMs: 4000 }), `${city}, ${days} días`);
{
  // sin días de sobra no hay nada que repartir: París en 5 días
  const p = arma('paris', 5);
  t(p.r.reparto === null && !p.r.free.length, 'París, 5 días: no sobran días, no se reparte nada', p.r.reparto);
}
{
  // un pueblo: Hallstatt en 3 días ya usaba los 3 (no sobra ninguno): sigue igual, y ordenado
  const p = arma('hallstatt', 3, { maxMs: 6000 });
  t(p.dias.every(x => x.length) && !p.r.free.length, '(control) Hallstatt, 3 días: se arman los tres', lugares(p));
  regla(p, 'Hallstatt, 3 días: el menos caminado queda tercero', {}, 1);   // en Hallstatt los cierres dejan pocos días intercambiables
}
done();
