// v48 · Rutas guardadas (incidencia 41): lo que viene del disco se valida antes de usarse
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const { cleanRoute, R_MAX, R_TTL } = await import('../../src/lib/routing.js');
const good = { coords: [[2.3, 48.8], [2.31, 48.81]], km: 1.2, snap: [{ d: 3, at: [2.3, 48.8] }, { d: 0, at: null }], fixed: 1, rep: 0.05 };
const r = cleanRoute(good);
t(r && r.km === 1.2 && r.coords.length === 2 && r.snap.length === 2 && r.fixed === 1 && r.rep === 0.05, '41: una ruta sana se conserva igual');
t(JSON.stringify(cleanRoute(JSON.parse(JSON.stringify(good)))) === JSON.stringify(r), '41: limpiar dos veces da lo mismo');
for (const [n, v] of [['null', null], ['sin trazado', { km: 1 }], ['un solo punto', { coords: [[1, 1]], km: 1 }], ['coordenada fuera de rango', { coords: [[999, 1], [1, 1]], km: 1 }], ['latitud fuera de rango', { coords: [[1, 95], [1, 1]], km: 1 }],
  ['km no numérico', { coords: good.coords, km: 'x' }], ['km negativo', { coords: good.coords, km: -1 }], ['km absurdo', { coords: good.coords, km: 9999 }], ['NaN', { coords: [[NaN, 1], [1, 1]], km: 1 }], ['texto', 'hola'], ['coords no es lista', { coords: 'x', km: 1 }]])
  t(cleanRoute(v) === null, `41: se descarta: ${n}`);
const messy = cleanRoute({ ...good, snap: [{ d: 'x', at: [999, 1] }, null], fixed: 'a', rep: -4, extra: 'basura' });
t(messy && messy.snap[0].d === 0 && messy.snap[0].at === null && messy.fixed === undefined && messy.rep === undefined && !('extra' in messy), '41: los datos sueltos dañados se limpian y lo sobrante no pasa');
t(R_MAX === 600 && R_TTL === 180 * 86400000, '41: límites: 600 rutas y 180 días');

// v54 · cada ruta guarda quién la calculó («ors» = servicio principal, «osm» = respaldo público); las viejas no lo traen
for (const prov of ['ors', 'osm']) {
  const c = cleanRoute({ ...good, p: prov });
  t(c && c.p === prov, `57: cleanRoute conserva el proveedor «${prov}»`, c && c.p);
}
t(cleanRoute(good) && !('p' in cleanRoute(good)), '57: una ruta vieja, sin proveedor, queda sin proveedor (no se inventa uno)');
for (const raro of ['mapbox', 'ORS', '', 5, null, {}, ['ors']]) {
  const c = cleanRoute({ ...good, p: raro });
  t(c && !('p' in c), `57: un proveedor desconocido (${JSON.stringify(raro)}) se descarta`, c && c.p);
}

done();
