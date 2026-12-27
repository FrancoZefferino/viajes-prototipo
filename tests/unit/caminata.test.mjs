// v58.50 · Caminatas 1: el total «A pie» de un día sale de tres renglones (traslados a pie, paseos a pie y 200 m por lugar visitado),
// calculados desde el resultado de simulate() sin tocar el motor. Acá se prueba la cuenta, el redondeo «tal como se ve» y el resumen del viaje.
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
const C = await import('../../src/lib/caminata.js');
const { VISITA_KM, CATS_VISITA, desgloseDia, visto, fmtRenglon, totalDia, fmtTotal, resumenViaje } = C;

const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) < tol;
const P = (cat, leg, extra = {}) => ({ it: { cat, ...extra }, leg });           // un paso del día, como los de simulate()
const W = (km, real = true) => ({ mode: 'walk', km, real });                     // traslado a pie
const T = km => ({ mode: 'transit', km, real: true });                           // traslado en transporte

// ---------- valores fijos (decisión de Franco del 23/12/2026) ----------
t(VISITA_KM === 0.2, 'se cuentan 200 m por lugar visitado', VISITA_KM);
t(JSON.stringify(CATS_VISITA) === JSON.stringify(['monumento', 'museo', 'parque', 'excursion']), 'suman 200 m: monumento, museo, parque y excursión', CATS_VISITA);

// ---------- día vacío ----------
{
  const d = desgloseDia({ steps: [], back: null });
  t(d.traslados === 0 && d.paseos === 0 && d.visitas === 0 && d.nVisitas === 0, 'día vacío: los tres renglones en cero', d);
  t(d.trasladosAprox === false && d.paseosAprox === false, 'día vacío: nada marcado como aproximado', d);
  t(totalDia(d) === 0, 'día vacío: total 0', totalDia(d));
}

// ---------- solo traslados ----------
{
  const d = desgloseDia({ steps: [P('restaurante', W(0.6)), P('restaurante', W(0.4))], back: W(0.5) });
  t(cerca(d.traslados, 1.5), 'solo traslados: suma los tramos a pie y la vuelta al alojamiento', d.traslados);
  t(d.paseos === 0 && d.visitas === 0, 'solo traslados: sin paseos ni visitas', d);
}

// ---------- mezcla: lo recorrido en transporte no suma; tienda y restaurante no suman 200 m ----------
{
  const d = desgloseDia({
    steps: [P('museo', W(1.25)), P('monumento', T(3)), P('tienda', W(0.3)), P('restaurante', null), P('excursion', { mode: 'train', km: 20, real: true })],
    back: W(0.5),
  });
  t(cerca(d.traslados, 2.05), 'mezcla: traslados = 1,25 + 0,3 + 0,5 (el transporte y el tren no suman)', d.traslados);
  t(d.nVisitas === 3, 'mezcla: cuentan el museo, el monumento y la excursión; no la tienda ni el restaurante', d.nVisitas);
  t(cerca(d.visitas, 0.6), 'mezcla: 3 visitas = 600 m', d.visitas);
  t(d.paseos === 0, 'mezcla: sin paseos', d.paseos);
  t(d.trasladosAprox === false, 'mezcla: todos los tramos a pie tienen ruta real', d.trasladosAprox);
}
{
  const d = desgloseDia({ steps: [P('museo', T(4))], back: T(4) });
  t(d.traslados === 0, 'un día todo en transporte: 0 km de traslados a pie', d.traslados);
  t(cerca(d.visitas, 0.2), '…y la visita igual suma sus 200 m', d.visitas);
}

// ---------- cada categoría ----------
for (const cat of ['monumento', 'museo', 'parque', 'excursion']) t(desgloseDia({ steps: [P(cat, null)], back: null }).nVisitas === 1, `${cat}: suma 200 m`);
for (const cat of ['tienda', 'restaurante', 'paseo']) t(desgloseDia({ steps: [P(cat, null, { km: 1 })], back: null }).nVisitas === 0, `${cat}: no suma 200 m`);

// ---------- «solo por fuera» cuenta; el mismo lugar dos veces cuenta dos veces ----------
{
  const d = desgloseDia({ steps: [{ ...P('museo', W(0.3)), outside: true }], back: null });
  t(d.nVisitas === 1 && cerca(d.visitas, 0.2), 'una visita «solo por fuera» suma 200 m', d);
  const r = desgloseDia({ steps: [{ id: 'louvre', ...P('museo', W(0.3)) }, P('restaurante', W(0.2)), { id: 'louvre', ...P('museo', W(0.2)) }], back: null });
  t(r.nVisitas === 2 && cerca(r.visitas, 0.4), 'el mismo museo dos veces en el día: 200 m por cada visita', r);
}

// ---------- paseos: entero, invertido y partido en tramos ----------
{
  const d = desgloseDia({
    steps: [P('paseo', W(0.2), { id: 'w-a', km: 1.93 }), P('paseo', W(0.1), { id: 'w-b~inv', km: 0.5 }),
      P('paseo', null, { id: 'w-c#0-2', km: 0.5, virtual: true, parent: 'w-c', first: true }), P('museo', W(0.05)), P('paseo', W(0.05), { id: 'w-c#2-5', km: 0.37, virtual: true, parent: 'w-c' })],
    back: null,
  });
  t(cerca(d.paseos, 3.3), 'paseos: entero + invertido + dos tramos, cada uno con su parte de km', d.paseos);
  t(d.nVisitas === 1, 'paseos: un paseo no suma 200 m (el museo del camino sí)', d.nVisitas);
  t(cerca(d.traslados, 0.4), 'paseos: llegar a pie al paseo es un traslado, no un paseo', d.traslados);
  t(d.paseosAprox === false, 'un paseo del catálogo nunca se marca como aproximado', d.paseosAprox);
}

// ---------- lo estimado se dice ----------
{
  const d = desgloseDia({ steps: [P('museo', W(0.7, false)), P('museo', W(0.4))], back: W(0.3) });
  t(d.trasladosAprox === true, 'un traslado a pie sin ruta real marca los traslados como aproximados', d);
  const b = desgloseDia({ steps: [P('museo', W(0.7))], back: W(0.3, false) });
  t(b.trasladosAprox === true, '…también si el tramo sin ruta real es la vuelta al alojamiento', b);
  const tr = desgloseDia({ steps: [P('museo', { mode: 'transit', km: 3, real: false })], back: null });
  t(tr.trasladosAprox === false, 'un tramo en transporte sin ruta real no marca nada: no suma', tr);
  const propio = { id: 'c-1', km: 0.9, custom: true };
  const sinRuta = desgloseDia({ steps: [P('paseo', W(0.2), propio)], back: null }, { rutaReal: () => false });
  t(sinRuta.paseosAprox === true, 'una caminata propia sin ruta real marca los paseos como aproximados', sinRuta);
  const conRuta = desgloseDia({ steps: [P('paseo', W(0.2), propio)], back: null }, { rutaReal: it => it.id === 'c-1' });
  t(conRuta.paseosAprox === false, 'una caminata propia con ruta real no', conRuta);
  const cat = desgloseDia({ steps: [P('paseo', W(0.2), { id: 'w-a', km: 2 })], back: null }, { rutaReal: () => false });
  t(cat.paseosAprox === false, 'a un paseo del catálogo no se le pregunta por la ruta', cat);
}

// ---------- con simulate() de verdad: traslados + paseos es exactamente lo que el motor llama walkKm ----------
{
  const D = await import('../../src/data/index.js');
  const { planDay, simulate } = await import('../../src/lib/optimizer.js');
  D.setCityData('paris');
  const sena = D.BY_ID['w-sena'];
  const ids = ['pantheon', 'notredame', 'saintechapelle', 'louvre', 'orsay', 'orangerie', 'w-sena'];
  t(ids.every(id => D.BY_ID[id]) && sena.cat === 'paseo', 'París: existen los seis lugares y el paseo «w-sena»');
  for (const profile of [{ fitness: 6, priority: 'equilibrado' }, { fitness: 2, priority: 'comodidad' }]) {
    const ctx = { fixed: {}, outside: {}, after: {}, wd: 3, month: 5, hotel: { lat: 48.8656, lng: 2.3212 }, city: 'paris', profile, prefs: {} };
    const sim = simulate(planDay(ids, ctx), ctx), d = desgloseDia(sim), n = `París, caminata ${profile.fitness}/10`;
    t(cerca(d.traslados + d.paseos, sim.walkKm), `${n}: traslados + paseos = sim.walkKm`, [d.traslados, d.paseos, sim.walkKm]);
    t(d.nVisitas === 6 && cerca(d.visitas, 1.2), `${n}: 6 visitas = 1,2 km`, d);
    const tramos = sim.steps.filter(s => s.it.cat === 'paseo').length;
    t(cerca(d.paseos, sena.km, 0.05), `${n}: el paseo suma una sola vez aunque quede partido en ${tramos} tramo(s)`, [d.paseos, sena.km]);
    // v58.58 · Caminatas 5B (Franco, 27/12/2026): el total suma además lo que se camina hasta las estaciones de los tramos en transporte con línea.
    // Hasta la v58.57 esta comprobación decía «los tres renglones»: París tiene estaciones cargadas y estos dos días tienen tramos con línea, así
    // que la expectativa quedó vieja por esa decisión (el total subió de 9,1 a 10,4 km y de 6,0 a 6,7 km). Se corrige a los cuatro renglones.
    const suma = visto(d.traslados) + visto(d.paseos) + visto(d.visitas) + visto(d.estaciones);
    t(Math.abs(totalDia(d) - suma) <= 0.05 + 1e-9 && cerca(totalDia(d) * 10, Math.round(totalDia(d) * 10)),
      `${n}: el total es la suma de los cuatro renglones tal como se ven, a un decimal`, [totalDia(d), visto(d.traslados), visto(d.paseos), visto(d.visitas), visto(d.estaciones)]);
    t(d.estaciones > 0.3 && cerca(d.estaciones, sim.estKm), `${n}: el renglón de las estaciones es lo que contó el armado (sim.estKm)`, [d.estaciones, sim.estKm]);
    t(totalDia(d) > Math.round(sim.walkKm * 10) / 10, `${n}: el total nuevo es mayor que el «A pie» de antes (suma las visitas)`, [totalDia(d), sim.walkKm]);
  }
}

// ---------- cómo se ve un renglón: metros bajo 1 km, km con un decimal desde 1 km ----------
t(visto(0) === 0 && visto(0.2) === 0.2 && visto(0.464) === 0.46 && visto(0.996) === 1 && visto(1.24) === 1.2 && visto(4.81) === 4.8, 'visto(): de a 10 m bajo 1 km y de a 100 m desde 1 km',
  [0, 0.2, 0.464, 0.996, 1.24, 4.81].map(visto));
t(visto(1.249) === 1.2, 'visto(): 1,249 km se ve 1,2 (no se redondea dos veces)', visto(1.249));
t(fmtRenglon(0) === '0 m', "fmtRenglon(0) = '0 m'", fmtRenglon(0));
t(fmtRenglon(0.2) === '200 m', "fmtRenglon(0,2) = '200 m'", fmtRenglon(0.2));
t(fmtRenglon(0.464) === '460 m', "fmtRenglon(0,464) = '460 m'", fmtRenglon(0.464));
t(fmtRenglon(0.996) === '1,0 km', "fmtRenglon(0,996) = '1,0 km'", fmtRenglon(0.996));
t(fmtRenglon(4.81) === '4,8 km', "fmtRenglon(4,81) = '4,8 km'", fmtRenglon(4.81));
t(fmtRenglon(12.34) === '12,3 km', "fmtRenglon(12,34) = '12,3 km'", fmtRenglon(12.34));

// ---------- el total cierra: es la suma de los renglones tal como se ven ----------
t(totalDia({ traslados: 3.14, paseos: 4.81, visitas: 1.2 }) === 9.1, 'total: 3,1 + 4,8 + 1,2 = 9,1', totalDia({ traslados: 3.14, paseos: 4.81, visitas: 1.2 }));
t(totalDia({ traslados: 0.964, paseos: 1.24, visitas: 0.4 }) === 2.6, 'total: 960 m + 1,2 km + 400 m = 2,56 → 2,6', totalDia({ traslados: 0.964, paseos: 1.24, visitas: 0.4 }));
t(totalDia({ traslados: 0.2, paseos: 0, visitas: 0.25 }) === 0.5, 'total: 0,45 → 0,5 (el medio va para arriba)', totalDia({ traslados: 0.2, paseos: 0, visitas: 0.25 }));
t(totalDia({ traslados: 0.1, paseos: 0.2, visitas: 0.2 }) === 0.5, 'total: 100 m + 200 m + 200 m = 0,5 exacto (sin error de coma flotante)', totalDia({ traslados: 0.1, paseos: 0.2, visitas: 0.2 }));
t(fmtTotal(9.1) === '≈ 9,1 km', "fmtTotal(9,1) = '≈ 9,1 km'", fmtTotal(9.1));
t(fmtTotal(0) === '≈ 0,0 km', "fmtTotal(0) = '≈ 0,0 km'", fmtTotal(0));
t(fmtTotal(12) === '≈ 12,0 km', "fmtTotal(12) = '≈ 12,0 km'", fmtTotal(12));

// ---------- resumen del viaje: total, promedio de los días con visitas y día más caminado ----------
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const J = (d, fecha, total, paradas) => ({ d, fecha, total, paradas });
{
  const r = resumenViaje([]);
  t(igual(r, { total: 0, dias: 0, promedio: 0, max: null }), 'resumen de un viaje sin días: todo en cero y sin día más caminado', r);
  const libre = resumenViaje([J(0, 'a', 0, 0), J(1, 'b', 0, 0)]);
  t(igual(libre, { total: 0, dias: 0, promedio: 0, max: null }), 'resumen de un viaje con todos los días libres: no divide por cero', libre);
}
{
  const r = resumenViaje([J(0, 'a', 9.1, 5), J(1, 'b', 0, 0), J(2, 'c', 4.5, 3)]);
  t(r.total === 13.6, 'resumen: el total es la suma de los días', r.total);
  t(r.dias === 2, 'resumen: un día sin paradas no cuenta como día con visitas', r.dias);
  t(r.promedio === 6.8, 'resumen: el promedio se hace solo con los días que tienen visitas (13,6 / 2)', r.promedio);
  t(igual(r.max, { d: 0, total: 9.1, ds: [0] }), 'resumen: el día más caminado es el de mayor total', r.max);
}
{
  // día de cambio de ciudad: dos jornadas con la misma fecha son un solo día para el viajero
  const r = resumenViaje([J(0, 'a', 6.5, 4), J(1, 'b', 3, 2), J(2, 'b', 4, 3)]);
  t(r.total === 13.5 && r.dias === 2, 'cambio de ciudad: dos jornadas con la misma fecha cuentan como un día', r);
  t(r.promedio === 6.8, 'cambio de ciudad: promedio 13,5 / 2 = 6,75 → 6,8', r.promedio);
  t(igual(r.max, { d: 1, total: 7, ds: [1, 2] }), 'cambio de ciudad: el día más caminado suma sus dos jornadas, abre en la primera y dice cuáles son (ds)', r.max);
  // Revisión de la v58.50: acá se esperaba `d: 0`, la primera jornada de la fecha aunque estuviera libre. Era un error: el botón «Ver el Día N» abría un día vacío
  // y el resumen nombraba la ciudad equivocada. El día más caminado abre en la primera jornada de esa fecha que tenga paradas.
  const m = resumenViaje([J(0, 'a', 0, 0), J(1, 'a', 2.5, 2)]);
  t(m.dias === 1 && igual(m.max, { d: 1, total: 2.5, ds: [1] }), 'cambio de ciudad: si la primera jornada del día está libre, el día más caminado abre en la que tiene paradas', m);
  const n = resumenViaje([J(0, 'a', 2, 2), J(1, 'b', 0, 0), J(2, 'b', 6, 3)]);
  t(igual(n.max, { d: 2, total: 6, ds: [2] }), 'cambio de ciudad: lo mismo cuando ese día es el más caminado del viaje (no la jornada libre de la otra ciudad)', n.max);
  const o = resumenViaje([J(0, 'a', 3, 2), J(1, 'a', 0, 0)]);
  t(igual(o.max, { d: 0, total: 3, ds: [0] }), 'cambio de ciudad: si la libre es la segunda jornada, abre en la primera', o.max);
}
{
  const r = resumenViaje([J(0, 'a', 5, 3), J(1, 'b', 7.2, 4), J(2, 'c', 7.2, 4)]);
  t(igual(r.max, { d: 1, total: 7.2, ds: [1] }), 'resumen: ante un empate, el día más caminado es el primero', r.max);
  const f = resumenViaje([J(0, 'a', 0.1, 1), J(1, 'b', 0.2, 1)]);
  t(f.total === 0.3 && f.promedio === 0.2, 'resumen: 0,1 + 0,2 = 0,3 exacto; promedio 0,15 → 0,2', f);
  const cero = resumenViaje([J(0, 'a', 0, 2)]);
  t(cero.dias === 1 && cero.promedio === 0 && igual(cero.max, { d: 0, total: 0, ds: [0] }), 'resumen: un día con paradas y 0 km cuenta como día con visitas', cero);
}

done();
