// v58.67 · Sin rodeos inventados (regla 6 del diseño de paseos, aprobado por Franco el 30/12/2026).
// En un tramo corto, si el servicio de rutas devuelve un camino muchísimo más largo que la distancia real, ese camino no se usa:
// el tramo se estima como cualquier tramo sin ruta (línea recta × 1,3) y lleva «(aprox.)».
// Caso medido: del corte del paseo «Del Palacio Real al Templo de Debod» a los Jardines de Sabatini hay unos 90 m y el servicio
// público devolvía 1.278 m (bajaba hasta la Almudena y volvía), de ida y de vuelta.
// Revisión independiente (31/12/2026): con las dos distancias solas la regla descartaba VUELTAS DE VERDAD (Venecia: de Ca' Rezzonico al
// Palacio Grassi hay 92 m y 924 m a pie, porque el Gran Canal está en el medio). Lo que distingue al rodeo inventado es que VA Y VUELVE POR
// EL MISMO CAMINO: la ruta de Sabatini pasa de nuevo por donde ya pasó en 490 m de sus 1.274 (38 %); las vueltas de verdad, en 0 m. Las
// rutas de tests/support/rutas-reales.mjs son las que devolvió el servicio.
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
globalThis.__belancoTune = { routeGapMs: 0, routeRetryMs: 0 };
const D = await import('../../src/data/index.js');
const { BY_ID } = D;
const { getCity } = await import('../../src/data/cities.js');
const { distKm } = await import('../../src/lib/utils.js');
const { WALK_FN_URL } = await import('../../src/config.js');
const { requestRoute, getRoute } = await import('../../src/lib/routing.js');
const { makeBlocks, simulate } = await import('../../src/lib/optimizer.js');
const { RUTAS } = await import('../support/rutas-reales.mjs');
const R = await import('../../src/lib/rodeo.js').catch(() => ({}));
const esRodeo = R.esRodeo || (() => null), rutaCreible = R.rutaCreible || ((a, b, r) => r);

// ---------- la regla, sola ----------
// esRodeo(línea recta, ruta, cuánto de la ruta pasa otra vez por donde ya pasó), todo en km
t(esRodeo(0.09, 1.278, 0.49) === true, 'Sabatini: 90 m en línea recta, 1.278 m por el servicio y 490 m de ida y vuelta por el mismo camino: es un rodeo inventado', esRodeo(0.09, 1.278, 0.49));
t(esRodeo(0.092, 0.924, 0) === false, 'Venecia, Gran Canal: 92 m y 924 m, pero la ruta no vuelve sobre sus pasos: es una vuelta de verdad y se respeta', esRodeo(0.092, 0.924, 0));
t(esRodeo(0.09, 1.278, 0.3) === false && esRodeo(0.09, 1.278, 0.32) === true, 'El borde: hace falta que una cuarta parte de la ruta (la mitad de la vuelta) repita camino', [esRodeo(0.09, 1.278, 0.3), esRodeo(0.09, 1.278, 0.32)]);
t(esRodeo(0.09, 1.278) === false && esRodeo(0.09, 1.278, NaN) === false, 'Sin saber cuánto repite, no se descarta nada (se respeta al servicio)', [esRodeo(0.09, 1.278), esRodeo(0.09, 1.278, NaN)]);
t(esRodeo(0.103, 0.414, 0.2) === false, 'Torre Eiffel desde el paseo del Sena: 103 m y 414 m NO es un rodeo (hay una reja de verdad), repita lo que repita', esRodeo(0.103, 0.414, 0.2));
t(esRodeo(0.05, 0.35, 0.17) === false, '50 m y 350 m no es un rodeo: no llega a 600 m de más', esRodeo(0.05, 0.35, 0.17));
t(esRodeo(0.2, 1.1, 0.5) === false, '200 m y 1,1 km: no llega a seis veces la distancia', esRodeo(0.2, 1.1, 0.5));
t(esRodeo(0.2, 1.3, 0.6) === true, '200 m y 1,3 km, yendo y volviendo por el mismo camino: es un rodeo', esRodeo(0.2, 1.3, 0.6));
t(esRodeo(0.3, 2.4, 1.1) === false, 'Un tramo de 300 m ya no es «corto»: se respeta lo que diga el servicio', esRodeo(0.3, 2.4, 1.1));
t(esRodeo(0.1, 0.7, 0.3) === true && esRodeo(0.1, 0.69, 0.3) === false, 'El borde: con 100 m hacen falta 700 m (600 m de más)', [esRodeo(0.1, 0.7, 0.3), esRodeo(0.1, 0.69, 0.3)]);
t(esRodeo(0.09, NaN, 0.5) === false && esRodeo(NaN, 1, 0.5) === false && esRodeo(0.09, null, 0.5) === false, 'Sin un número válido no hay rodeo');
// ---------- con las rutas que devolvió el servicio de verdad ----------
{
  const r = n => ({ km: RUTAS[n].km, coords: RUTAS[n].coords });
  const S = r('sabatini');
  t(distKm(RUTAS.sabatini.a, RUTAS.sabatini.b) < 0.1 && S.km > 1.2, '(control) Sabatini: menos de 100 m en línea recta y más de 1,2 km de ruta', [distKm(RUTAS.sabatini.a, RUTAS.sabatini.b), S.km]);
  t(rutaCreible(RUTAS.sabatini.a, RUTAS.sabatini.b, S) === null, 'La ruta real de Sabatini (va hasta la Almudena y vuelve por el mismo camino) no se usa', rutaCreible(RUTAS.sabatini.a, RUTAS.sabatini.b, S) && 'la devolvió');
  for (const [n, que] of [['granCanal', 'Venecia: de Ca\' Rezzonico al Palacio Grassi (92 m, 924 m por el puente de la Academia)'], ['igueldo', 'San Sebastián: del funicular a la Montaña Suiza (225 m, 2,8 km por la ladera)'], ['puerto', 'Copenhague: de Cirkelbroen al Museo de Fotografía (126 m, 820 m rodeando el agua)']]) {
    const x = RUTAS[n], ruta = r(n), recta = distKm(x.a, x.b);
    t(recta <= 0.25 && ruta.km >= recta * 6 && ruta.km - recta >= 0.6, `(control) ${que}: cumple las tres cuentas de distancia`, [recta, ruta.km]);
    t(rutaCreible(x.a, x.b, ruta) === ruta, `${que}: es una vuelta de verdad y la ruta se usa tal cual`, rutaCreible(x.a, x.b, ruta) === null ? 'la descartó' : 'otra cosa');
  }
  const a = RUTAS.sabatini.a, b = RUTAS.sabatini.b;
  const buena = { km: 0.12, coords: [[a.lng, a.lat], [b.lng, b.lat]] };
  t(rutaCreible(a, b, buena) === buena && rutaCreible(a, b, null) === null, 'rutaCreible: una ruta normal se devuelve tal cual; sin ruta, nada');
  t(rutaCreible(a, b, { km: 1.278 }) && rutaCreible(a, b, { km: 1.278, coords: [] }), 'rutaCreible: una ruta sin trazado no se puede juzgar: se respeta');
}

// ---------- en el armado del día: el tramo no usa el rodeo ----------
const FORZADAS = new Map();   // «lng,lat;lng,lat» → { m: metros que devuelve el servicio, forma: 'vuelve' (va lejos y vuelve por el mismo camino) | 'rodea' (da la vuelta a algo) }
const clave = (a, b) => [a, b].map(p => p.lng.toFixed(5) + ',' + p.lat.toFixed(5)).join(';');
globalThis.fetch = async url => {
  const u = new URL(url);
  if (u.host === new URL(WALK_FN_URL).host) return new Response('{}', { status: 503 });   // la función principal, caída: se usa el servicio público
  const k = u.pathname.split('/').pop(), pts = k.split(';').map(s => s.split(',').map(Number));
  const f = FORZADAS.get(k);
  if (f == null) return new Response(JSON.stringify({ code: 'NoRoute' }), { status: 200 });
  // 'vuelve': baja derecho hacia el sur la mitad de lo que sobra y vuelve por el mismo camino antes de ir al destino (como en Sabatini);
  // 'rodea': baja, cruza de costado a 60 m o más y sube (una vuelta alrededor de algo: un canal, una reja)
  const [A, B] = pts, grados = km => km / 111.32, sobra = Math.max(0, f.m / 1000 - 0.1) / 2;
  const coordinates = f.forma === 'vuelve' ? [A, [A[0], A[1] - grados(sobra)], [A[0] + 0.00001, A[1]], B]
    : [A, [A[0] - 0.0012, A[1] - grados(sobra)], [B[0] + 0.0012, B[1] - grados(sobra)], B];
  return new Response(JSON.stringify({ code: 'Ok', routes: [{ geometry: { type: 'LineString', coordinates }, distance: f.m }], waypoints: pts.map(p => ({ distance: 2, location: p })) }), { status: 200 });
};
const pedir = async (a, b, m, forma = 'rodea') => { FORZADAS.set(clave(a, b), { m, forma }); requestRoute([a, b]); for (let i = 0; i < 80 && !getRoute([a, b]); i++) await new Promise(r => setTimeout(r, 25)); return getRoute([a, b]); };
const ctxDe = (city, iso, extra = {}) => { const dt = new Date(iso + 'T12:00:00'); return { fixed: {}, outside: {}, after: {}, pause: {}, tour: {}, limitMax: null, dayFrom: null, wd: dt.getDay(), month: dt.getMonth() + 1, fecha: iso, hotel: null, city, profile: {}, prefs: {}, startMin: 0, endMax: null, trf: {}, cut: null, ...extra }; };

D.setCityData('madrid');
{
  const cadena = makeBlocks(['w-m-debod', 'm-sabatini'], { fixed: {} }).find(b => b.includes('m-sabatini'));
  const i = cadena.indexOf('m-sabatini'), antes = BY_ID[cadena[i - 1]], despues = BY_ID[cadena[i + 1]], S = BY_ID['m-sabatini'];
  t(i > 0 && antes && antes.end && despues && despues.path, 'Madrid: los Jardines de Sabatini se visitan en medio del paseo «Del Palacio Real al Templo de Debod»', cadena);
  const corte = { lat: antes.end.lat, lng: antes.end.lng }, recta = distKm(corte, S);
  t(recta > 0.05 && recta < 0.15, 'El corte del paseo queda a unos 90 m de los jardines', Math.round(recta * 1000));
  const ida = await pedir(corte, S, 1278, 'vuelve'), vuelta = await pedir(S, { lat: despues.lat, lng: despues.lng }, 1278, 'vuelve');
  t(ida && ida.km === 1.278 && vuelta && vuelta.km === 1.278, 'El servicio (simulado) devuelve 1.278 m de ida y 1.278 m de vuelta, yendo y volviendo por el mismo camino, y quedan guardados', [ida && ida.km, vuelta && vuelta.km]);
  const s = simulate(cadena, ctxDe('madrid', '2027-01-19')), pasos = s.steps;
  const lIda = pasos[i].leg, lVuelta = pasos[i + 1].leg;
  t(lIda && lIda.mode === 'walk' && lIda.km < 0.2 && lIda.real === false, 'El tramo hasta los jardines no usa el rodeo: se camina, mide lo estimado y va como «aprox.»', lIda && [lIda.mode, lIda.km, lIda.real]);
  t(lVuelta && lVuelta.mode === 'walk' && lVuelta.km < 0.2 && lVuelta.real === false, 'La vuelta al paseo tampoco', lVuelta && [lVuelta.mode, lVuelta.km, lVuelta.real]);
  t(Math.abs(lIda.km - recta * 1.3) < 0.002, 'Mide lo de cualquier tramo sin ruta: la línea recta × 1,3', [lIda.km, recta * 1.3]);
  t(s.walkKm < BY_ID['w-m-debod'].km + 0.45, 'El «A pie» del día no suma los 2,5 km inventados', s.walkKm);
}
// una ruta larga pero creíble se sigue usando tal cual
{
  const a = BY_ID['m-espana'], b = BY_ID['m-debod'], recta = distKm(a, b), m = Math.round(recta * 1000 * 1.6);
  const r = await pedir(a, b, m), s = simulate(['m-espana', 'm-debod'], ctxDe('madrid', '2027-01-19')), l = s.steps[1].leg;
  t(r && l && l.real === true && Math.abs(l.walkKm - m / 1000) < 1e-9, 'Un tramo con una ruta normal (1,6 veces la línea recta) usa la ruta del servicio', l && [l.walkKm, l.real, recta]);
}
// un rodeo de verdad en un tramo corto (reja, canal): se respeta
{
  const cadena = makeBlocks(['w-m-debod', 'wd-Q205524'], { fixed: {} }).find(b => b.includes('wd-Q205524'));
  const i = cadena.indexOf('wd-Q205524'), antes = BY_ID[cadena[i - 1]], P = BY_ID['wd-Q205524'], corte = { lat: antes.end.lat, lng: antes.end.lng }, recta = distKm(corte, P);
  const m = Math.round(recta * 1000 * 4);
  await pedir(corte, P, m);
  const l = simulate(cadena, ctxDe('madrid', '2027-01-19')).steps[i].leg;
  t(l && l.real === true && Math.abs(l.walkKm - m / 1000) < 1e-9, 'Cuatro veces la línea recta en un tramo corto no es un rodeo inventado: se usa la ruta', l && [l.walkKm, l.real, recta]);
}
// una vuelta de verdad que cumple las tres cuentas de distancia (como el Gran Canal): la ruta rodea, no vuelve sobre sus pasos, y se usa
{
  D.setCityData('venecia');
  const A = BY_ID['v-rezzonico'], G = BY_ID['wd-Q907964'], recta = distKm(A, G);
  t(A && G && recta < 0.12, 'Venecia: Ca\' Rezzonico y el Palacio Grassi están a menos de 120 m en línea recta', recta);
  const r = await pedir(A, G, 924, 'rodea'), l = simulate(['v-rezzonico', 'wd-Q907964'], ctxDe('venecia', '2027-01-19')).steps[1].leg;
  t(r && l && l.mode === 'walk' && l.real === true && Math.abs(l.walkKm - 0.924) < 1e-9, 'Con el Gran Canal en el medio se usa la ruta del servicio (924 m), no una línea recta sobre el agua', l && [l.mode, l.walkKm, l.real]);
}
done();
