// Enlace para compartir (incidencia 13): solo viaja lo del itinerario; nada privado. Copia (14/15): se restaura todo y lo que no sirve se cuenta.
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const { publicCore, toPayload, encodeLink, decodeLink, cleanTripCore } = await import('../../src/lib/share.js');
const { restoreTrip, cleanLive } = await import('../../src/lib/backup.js');
const { freshState } = await import('../../src/lib/state.js');
const { BY_ID } = await import('../../src/data/index.js');
globalThis.location = { origin: 'https://x.test', pathname: '/' };

const st = { ...freshState(), onboarded: true, trip: { city: 'paris', days: 3, legs: [{ id: 'L1', city: 'paris', start: '2027-01-19', end: '2027-01-21', hotel: { lat: 48.85, lng: 2.35, label: 'Mi hotel secreto' } }] },
  assign: [{ uid: 'a1', id: 'eiffel', day: 0, time: '10:00' }, { uid: 'a2', id: 'uusado', day: 1 }, { uid: 'a3', id: 'arco', day: 9999 }, { uid: 'a4', id: 'eiffel', day: 5 }],
  myPlaces: [{ id: 'uusado', city: 'paris', name: 'Panadería de Lola', cat: 'comida', lat: 48.86, lng: 2.34, visit: 30, price: 7, note: 'clave del portón 4821' },
             { id: 'usinuso', city: 'paris', name: 'Casa de mi ex', cat: 'monumento', lat: 48.8, lng: 2.3, visit: 30, price: 0, note: 'no ir' }],
  notes: { eiffel: 'nota privada' }, tickets: [{ id: 't1', placeId: 'eiffel', date: '2027-01-19', time: '10:00', code: 'SECRETO', price: 99, files: [] }] };
// registrar el lugar propio para que cityOfItem lo acepte
const core = publicCore(st, 'Mi viaje', false);
t(core && core.assign.length === 2, '13: solo viajan las visitas de días del viaje (no la de «fuera»)', core && core.assign.length);
t(core.myPlaces.length === 1 && core.myPlaces[0].id === 'uusado', '13: solo el lugar propio que está en el recorrido');
t(!core.myPlaces[0].note && core.myPlaces[0].price == null, '13: el lugar propio va sin nota ni precio');
t(core.legs[0].hotel === null, '13: sin alojamiento si no se pidió');
const link = await encodeLink(toPayload(core, [{ date: '2027-01-19', city: 'paris', stops: [{ id: 'eiffel', fromM: 600, toM: 660 }] }]));
const raw = decodeURIComponent(link);
const dec = await decodeLink(link.slice(link.indexOf('#')));
const txt = JSON.stringify(dec);
for (const secret of ['4821', 'usinuso', 'Casa de mi ex', 'SECRETO', 'nota privada', 'Mi hotel secreto', 'Mi hotel']) t(!txt.includes(secret), '13: el enlace no contiene «' + secret + '»');
t(typeof dec === 'object' && dec.core.myPlaces[0].name === 'Panadería de Lola', '13: el nombre del lugar propio sí viaja');
// aunque alguien arme un enlace a mano con nota/precio, al abrirlo se ignoran
const bad = cleanTripCore({ trip: st.trip, assign: [{ id: 'uusado', day: 1 }], myPlaces: st.myPlaces });
t(bad.myPlaces[0].note === '' && bad.myPlaces[0].price == null, '13: un enlace armado a mano con nota/precio se limpia al abrir');

// --- copia de seguridad
const raw2 = { ...st, assign: [{ uid: 'a1', id: 'eiffel', day: 0, time: '10:00', after: '09:00', auto: true }, { id: 'arco', day: 9999 }, { id: 'noexiste', day: 0 }],
  live: { sim: { min: 1, at: 1 }, marks: { 'L1:0|eiffel': 'done', malo: 'x' }, ended: { 'L1:0': true }, order: { 'L1:0': ['eiffel'] }, eta: {}, last: { 'L1:0': 'eiffel' } } };
const r = restoreTrip(raw2, () => 'nuevo' + Math.random().toString(36).slice(2, 6));
t(!!r, '14: la copia se lee');
const a = r.state.assign;
t(a.length === 2, '14: se descarta solo lo que no sirve (y se cuenta)', a.length);
t(a[0].after === '09:00' && a[0].auto === true && a[0].uid === 'a1', '14: se conserva «después de las», lo automático y el identificador');
t(a[1].day === 9999 && a[1].uid, '14: se conserva la visita fuera de las fechas y recibe identificador');
t(r.dropped.assign === 1, '14: se informa 1 visita descartada', JSON.stringify(r.dropped));
t(r.state.live.sim === null && r.state.live.marks['L1:0|eiffel'] === 'done' && !r.state.live.marks.malo && r.state.live.ended['L1:0'], '14: se restaura el progreso del Modo Viaje (sin simulación)');
t(r.state.myPlaces.find(p => p.id === 'uusado').note === 'clave del portón 4821', '14: en tu propia copia los lugares conservan nota y precio');
t(r.state.onboarded === true, '14: el viaje restaurado es de verdad');
// sin recorte silencioso: 1500 visitas válidas y DISTINTAS (v58.5: el mismo lugar el mismo día es una sola visita, así que cada par lugar-día va una vez), en 12 días de París
const { cityItems } = await import('../../src/data/index.js');
const pids = cityItems('paris').map(i => i.id);
const big = { ...st, trip: { city: 'paris', days: 12, legs: [{ id: 'L1', city: 'paris', start: '2027-01-19', end: '2027-01-30', hotel: null }] } };
const many = { ...big, assign: Array.from({ length: 1500 }, (_, i) => ({ id: pids[i % pids.length], day: Math.floor(i / pids.length) })) };
const rm = restoreTrip(many, () => 'u' + Math.random().toString(36).slice(2, 8));
t(rm.state.assign.length === 1500, '15: una copia grande no se recorta en silencio', rm.state.assign.length);
t(!rm.dropped.assign && (rm.dups || []).length === 0, '15: y no se cuenta nada como perdido ni como repetido', JSON.stringify(rm.dropped) + ' ' + (rm.dups || []).length);
const lv = cleanLive({ marks: { a: 'done' }, sim: { min: 5 } });
t(lv.out.sim === null, '14: la simulación nunca se restaura');
done();
