// v58.67 · Sin rodeos inventados (regla 6 del diseño de paseos, aprobado por Franco el 30/12/2026).
// En un tramo corto, si el servicio de rutas devuelve un camino muchísimo más largo que la distancia real, ese camino no se usa:
// el tramo se estima como cualquier tramo sin ruta (línea recta × 1,3) y lleva «(aprox.)».
// Caso medido: del corte del paseo «Del Palacio Real al Templo de Debod» a los Jardines de Sabatini hay unos 90 m y el servicio
// público devolvía 1.278 m (bajaba hasta la Almudena y volvía), de ida y de vuelta.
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
const R = await import('../../src/lib/rodeo.js').catch(() => ({}));
const esRodeo = R.esRodeo || (() => null), rutaCreible = R.rutaCreible || ((a, b, r) => r);

// ---------- la regla, sola ----------
t(esRodeo(0.09, 1.278) === true, 'Sabatini: 90 m en línea recta y 1.278 m por el servicio es un rodeo inventado', esRodeo(0.09, 1.278));
t(esRodeo(0.103, 0.414) === false, 'Torre Eiffel desde el paseo del Sena: 103 m y 414 m NO es un rodeo (hay una reja de verdad)', esRodeo(0.103, 0.414));
t(esRodeo(0.05, 0.35) === false, 'Un canal: 50 m y 350 m (hasta el puente) no es un rodeo: no llega a 600 m de más', esRodeo(0.05, 0.35));
t(esRodeo(0.2, 1.1) === false, '200 m y 1,1 km: no llega a seis veces la distancia', esRodeo(0.2, 1.1));
t(esRodeo(0.2, 1.3) === true, '200 m y 1,3 km: seis veces y media y 1,1 km de más, es un rodeo', esRodeo(0.2, 1.3));
t(esRodeo(0.3, 2.4) === false, 'Un tramo de 300 m ya no es «corto»: se respeta lo que diga el servicio (puede haber un río)', esRodeo(0.3, 2.4));
t(esRodeo(0.1, 0.7) === true && esRodeo(0.1, 0.69) === false, 'El borde: con 100 m hacen falta 700 m (600 m de más)', [esRodeo(0.1, 0.7), esRodeo(0.1, 0.69)]);
t(esRodeo(0.09, NaN) === false && esRodeo(NaN, 1) === false && esRodeo(0.09, null) === false, 'Sin un número válido no hay rodeo');
{
  const a = { lat: 40.42055, lng: -3.71297 }, b = { lat: 40.4206, lng: -3.714 };
  const larga = { km: 1.278, coords: [[a.lng, a.lat], [-3.7134, 40.4160], [b.lng, b.lat]] }, buena = { km: 0.12, coords: [[a.lng, a.lat], [b.lng, b.lat]] };
  t(rutaCreible(a, b, larga) === null, 'rutaCreible: la ruta con rodeo no se devuelve', rutaCreible(a, b, larga));
  t(rutaCreible(a, b, buena) === buena && rutaCreible(a, b, null) === null, 'rutaCreible: una ruta normal se devuelve tal cual; sin ruta, nada');
}

// ---------- en el armado del día: el tramo no usa el rodeo ----------
const FORZADAS = new Map();   // «lng,lat;lng,lat» → metros que devuelve el servicio
const clave = (a, b) => [a, b].map(p => p.lng.toFixed(5) + ',' + p.lat.toFixed(5)).join(';');
globalThis.fetch = async url => {
  const u = new URL(url);
  if (u.host === new URL(WALK_FN_URL).host) return new Response('{}', { status: 503 });   // la función principal, caída: se usa el servicio público
  const k = u.pathname.split('/').pop(), pts = k.split(';').map(s => s.split(',').map(Number));
  const m = FORZADAS.get(k);
  if (m == null) return new Response(JSON.stringify({ code: 'NoRoute' }), { status: 200 });
  const medio = [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2 - 0.004];
  return new Response(JSON.stringify({ code: 'Ok', routes: [{ geometry: { type: 'LineString', coordinates: [pts[0], medio, pts[1]] }, distance: m }], waypoints: pts.map(p => ({ distance: 2, location: p })) }), { status: 200 });
};
const pedir = async (a, b, m) => { FORZADAS.set(clave(a, b), m); requestRoute([a, b]); for (let i = 0; i < 80 && !getRoute([a, b]); i++) await new Promise(r => setTimeout(r, 25)); return getRoute([a, b]); };
const ctxDe = (city, iso, extra = {}) => { const dt = new Date(iso + 'T12:00:00'); return { fixed: {}, outside: {}, after: {}, pause: {}, tour: {}, limitMax: null, dayFrom: null, wd: dt.getDay(), month: dt.getMonth() + 1, fecha: iso, hotel: null, city, profile: {}, prefs: {}, startMin: 0, endMax: null, trf: {}, cut: null, ...extra }; };

D.setCityData('madrid');
{
  const cadena = makeBlocks(['w-m-debod', 'm-sabatini'], { fixed: {} }).find(b => b.includes('m-sabatini'));
  const i = cadena.indexOf('m-sabatini'), antes = BY_ID[cadena[i - 1]], despues = BY_ID[cadena[i + 1]], S = BY_ID['m-sabatini'];
  t(i > 0 && antes && antes.end && despues && despues.path, 'Madrid: los Jardines de Sabatini se visitan en medio del paseo «Del Palacio Real al Templo de Debod»', cadena);
  const corte = { lat: antes.end.lat, lng: antes.end.lng }, recta = distKm(corte, S);
  t(recta > 0.05 && recta < 0.15, 'El corte del paseo queda a unos 90 m de los jardines', Math.round(recta * 1000));
  const ida = await pedir(corte, S, 1278), vuelta = await pedir(S, { lat: despues.lat, lng: despues.lng }, 1278);
  t(ida && ida.km === 1.278 && vuelta && vuelta.km === 1.278, 'El servicio (simulado) devuelve 1.278 m de ida y 1.278 m de vuelta, y quedan guardados', [ida && ida.km, vuelta && vuelta.km]);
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
done();
