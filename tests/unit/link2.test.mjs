// v46 · Enlace compartido (incidencias 25 y 26): el que lo abre ve lo mismo que se mandó, y nunca se entrega un enlace que no se pueda abrir completo
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const { publicCore, toPayload, encodeLink, decodeLink, makeLink } = await import('../../src/lib/share.js');
const { freshState } = await import('../../src/lib/state.js');
globalThis.location = { origin: 'https://x.test', pathname: '/' };

const legs = [{ id: 'L1', city: 'paris', start: '2027-01-19', end: '2027-01-21', hotel: { lat: 48.85, lng: 2.35, label: 'Hotel Ñandú' } }];
const st = { ...freshState(), onboarded: true, trip: { city: 'paris', days: 3, legs }, assign: [{ uid: 'a1', id: 'eiffel', day: 0, time: '10:00' }, { uid: 'a2', id: 'louvre', day: 0, outside: true }, { uid: 'a3', id: 'arco', day: 1 }] };
const shown = [{ date: '2027-01-19', city: 'paris', hotel: 'Hotel Ñandú', transfers: ['Traslado a Roma: Tren 09:00 → 13:30'], stops: [{ id: 'eiffel', fromM: 600, toM: 690 }, { id: 'louvre', fromM: 720, toM: 780, outside: true }] },
  { date: '2027-01-20', city: 'paris', stops: [{ id: 'arco', fromM: 600, toM: 640 }] }];
const core = publicCore(st, 'Viaje', true);
const hash = async (c, s) => { const u = await encodeLink(toPayload(c, s)); return u.slice(u.indexOf('#')); };

// ---- 25: lo que se manda es lo que se ve
{
  const d = await decodeLink(await hash(core, shown));
  const day0 = d.shown[0];
  t(day0.stops[0].toM === 690 && day0.stops[1].fromM === 720 && day0.stops[1].toM === 780, '25: el enlace lleva la hora de fin de cada visita', JSON.stringify(day0.stops));
  t(day0.stops[1].outside === true && !day0.stops[0].outside, '25: las visitas «por fuera» se marcan como tales');
  t(day0.tr && day0.tr[0] === 'Traslado a Roma: Tren 09:00 → 13:30', '25: el traslado del día viaja y se ve', JSON.stringify(day0.tr));
  t(day0.hotel === 'Hotel Ñandú', '25: el alojamiento viaja solo si se eligió incluirlo');
  t(d.shown[1].tr === undefined || d.shown[1].tr.length === 0, '25: un día sin traslados no inventa nada');
  const sin = await decodeLink(await hash(publicCore(st, 'Viaje', false), shown.map(x => ({ ...x, hotel: null }))));
  t(!JSON.stringify(sin).includes('Ñandú'), '25: sin elegirlo, el alojamiento no viaja en ningún lado');
}
// un enlace viejo (3 datos por visita, sin traslados) se sigue abriendo
{
  const old = toPayload(core, shown); old.days.forEach(d => { delete d.tr; delete d.hotel; d.stops = d.stops.map(s => s.slice(0, 3)); });
  const u = await encodeLink(old); const d = await decodeLink(u.slice(u.indexOf('#')));
  t(typeof d === 'object' && d.shown[0].stops.length === 2 && !d.shown[0].stops[1].outside, '25: los enlaces de la versión anterior se abren igual');
}
// datos de más o dañados se limpian al abrir
{
  const p = toPayload(core, shown);
  p.days[0].tr = ['ok', 5, null, 'x'.repeat(500), 'a\u0000b\u0007c', ...Array.from({ length: 30 }, (_, i) => 't' + i)];
  p.days[0].hotel = 'H'.repeat(300);
  const u = await encodeLink(p); const d = await decodeLink(u.slice(u.indexOf('#')));
  const tr = d.shown[0].tr;
  t(tr.length <= 8 && tr.every(x => typeof x === 'string' && x.length <= 200 && !/[\u0000-\u001f]/.test(x)), '25: los traslados que vienen en el enlace se limpian: texto, sin controles, máximo 200 letras y pocos', JSON.stringify(tr).slice(0, 200));
  t(d.shown[0].hotel.length <= 80, '25: el nombre del alojamiento se acota');
}

// ---- 26: nunca se entrega un enlace roto o recortado
{
  const ok = await makeLink(core, shown);
  t(ok.ok && ok.url.includes('#') && ok.url.length < 40000, '26: un enlace sano se entrega');
  const again = await decodeLink(ok.url.slice(ok.url.indexOf('#')));
  t(typeof again === 'object' && again.shown.length === 2, '26: y el que se entregó se abre completo');
}
{
  const many = Array.from({ length: 13 }, (_, i) => ({ id: 'L' + (i + 1), city: 'paris', start: `2027-0${(i % 9) + 1}-01`, end: `2027-0${(i % 9) + 1}-02`, hotel: null }));
  const st2 = { ...st, trip: { city: 'paris', days: 3, legs: many } };
  const c2 = publicCore(st2, 'x', false);
  t(c2.dropped && c2.dropped.legs >= 1, '26: (control) el límite del enlace deja afuera tramos');
  const r = await makeLink(c2, shown);
  t(!r.ok && r.reason === 'recortado' && r.dropped.legs >= 1, '26: si el enlace perdería tramos, NO se entrega', JSON.stringify({ ok: r.ok, reason: r.reason }));
}
{
  const bigAssign = Array.from({ length: 650 }, (_, i) => ({ uid: 'u' + i, id: i % 2 ? 'eiffel' : 'louvre', day: i % 3 }));
  const c3 = publicCore({ ...st, assign: bigAssign }, 'x', false);
  const r = await makeLink(c3, shown);
  t(!r.ok && r.reason === 'recortado' && r.dropped.assign > 0, '26: si el enlace perdería visitas, NO se entrega y se dice qué', JSON.stringify({ ok: r.ok, reason: r.reason, d: r.dropped }));
}
{
  // enlace demasiado largo (datos que no comprimen)
  const rnd = () => Array.from({ length: 6 }, () => Array.from({ length: 190 }, () => String.fromCharCode(33 + Math.floor(Math.random() * 90))).join(''));
  const days = Array.from({ length: 80 }, (_, i) => ({ date: i % 2 ? '2027-01-20' : '2027-01-19', city: 'paris', transfers: rnd(), stops: [{ id: 'eiffel', fromM: 600, toM: 690 }] }));
  const r = await makeLink(core, days);
  t(!r.ok && (r.reason === 'largo' || r.reason === 'incompleto'), '26: un enlace que no cabe o que no se leería completo NO se entrega', JSON.stringify({ ok: r.ok, reason: r.reason }));
}
{
  // un lugar que quien abre no podría mostrar: la ida y vuelta lo detecta
  const rare = [{ date: '2027-01-19', city: 'paris', stops: [{ id: 'eiffel', fromM: 600, toM: 690 }, { id: 'no-existe-en-la-app', fromM: 700, toM: 760 }] }];
  const r = await makeLink(core, rare);
  t(!r.ok && r.reason === 'incompleto', '26: si al abrirlo faltaría una visita, NO se entrega', JSON.stringify({ ok: r.ok, reason: r.reason }));
}
done();
