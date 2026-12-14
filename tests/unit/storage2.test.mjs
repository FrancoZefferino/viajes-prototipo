// Guardado seguro, segunda ronda (incidencias 02, 28, 33): para cada operación de Mis viajes se corta el almacenamiento en CADA escritura
// (a) a partir de la escritura n (todas las siguientes fallan, también la recuperación) y (b) solo en la escritura n; después se «cierra y
// abre la app» (módulo nuevo que lee únicamente lo guardado) y se comprueba que ningún viaje que debía conservarse se perdió y que lo que la
// operación informó coincide con lo que quedó guardado.
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
let gen = 0;
const boot = () => import('../../src/lib/state.js?r=' + (++gen));
const mk = (m, marker, extra = {}) => ({ ...m.freshState(), onboarded: true, notes: { m: marker }, trip: { city: 'paris', legs: [{ id: 'L1', city: 'paris', start: '2027-01-19', end: '2027-01-21', hotel: null }], start: '2027-01-19', days: 3 }, ...extra });
const markers = m => m.tripEntries().map(e => (m.tripState(e.id) || {}).notes?.m).filter(Boolean).sort();
const activeMarker = m => (m.S.notes || {}).m;

// ---- base: dos viajes (X1 abierto, X2 aparte)
{ const m = await boot(); Object.assign(m.S, mk(m, 'X1')); m.save(); m.addTrip(mk(m, 'X2'), 'dos'); m.openTrip(m.tripEntries().find(e => !e.active).id); }
const base2 = store.dump();
{ store.clear(); const m = await boot(); Object.assign(m.S, mk(m, 'SOLO')); m.save(); }
const base1 = store.dump();

const NS = [...Array(9).keys()];   // 0..8 escrituras que salen bien antes del corte
const modes = [['desde', n => store.failAfterWrites(n)], ['solo', n => store.failAtWrite(n + 1)]];
async function matrix(name, base, op, check) {
  for (const [mname, arm] of modes) for (const n of NS) {
    store.restore(base);
    const m = await boot(), before = { active: activeMarker(m), all: markers(m) };
    arm(n);
    let res; try { res = op(m); } catch (e) { res = 'EXC:' + e.message; }
    const memAfter = { active: activeMarker(m), all: markers(m) };
    store.ok();
    const m2 = await boot();                       // cerrar y volver a abrir: solo lo guardado
    const after = { active: activeMarker(m2), all: markers(m2) };
    check({ label: `${name} [${mname} ${n}]`, res, before, memAfter, after });
  }
}
const has = (a, x) => a.includes(x);

// ---- 28: borrar el viaje abierto (había otro)
await matrix('borrar abierto', base2, m => m.removeTrip(m.activeTripId()), ({ label, res, before, after }) => {
  const other = before.all.find(x => x !== before.active);
  t(has(after.all, other), `${label}: el otro viaje sigue guardado`);
  t(res === true ? !has(after.all, before.active) : has(after.all, before.active), `${label}: lo informado (${res}) coincide con lo guardado`);
  t(typeof res !== 'string' || !res.startsWith('EXC'), `${label}: sin excepciones`);
  t(!!after.active, `${label}: al reabrir hay un viaje abierto`);
});
// ---- borrar uno que no está abierto
await matrix('borrar otro', base2, m => m.removeTrip(m.tripEntries().find(e => !e.active).id), ({ label, res, before, after }) => {
  t(has(after.all, before.active), `${label}: el abierto sigue`);
  const other = before.all.find(x => x !== before.active);
  t(res === true ? !has(after.all, other) : has(after.all, other), `${label}: lo informado (${res}) coincide con lo guardado`);
});
// ---- abrir otro viaje
await matrix('abrir otro', base2, m => m.openTrip(m.tripEntries().find(e => !e.active).id), ({ label, res, before, after, memAfter }) => {
  for (const x of before.all) t(has(after.all, x), `${label}: no se perdió «${x}»`);
  if (res === false) t(memAfter.active === before.active, `${label}: si falló, en pantalla sigue el mismo viaje`);
});
// ---- viaje nuevo
await matrix('viaje nuevo', base2, m => m.addTrip(mk(m, 'NUEVO'), 'n'), ({ label, res, before, after }) => {
  for (const x of before.all) t(has(after.all, x), `${label}: no se perdió «${x}»`);
  t(res ? has(after.all, 'NUEVO') : true, `${label}: si informó éxito, el viaje nuevo está guardado`);
});
// ---- importar / duplicar / renombrar
await matrix('importar', base2, m => m.importTrip(mk(m, 'IMP'), 'i'), ({ label, res, before, after }) => {
  for (const x of before.all) t(has(after.all, x), `${label}: no se perdió «${x}»`);
  t(res ? has(after.all, 'IMP') : !has(after.all, 'IMP'), `${label}: lo informado coincide con lo guardado`);
});
await matrix('duplicar', base2, m => m.duplicateTrip(m.activeTripId(), 'copia'), ({ label, res, before, after }) => {
  for (const x of before.all) t(has(after.all, x), `${label}: no se perdió «${x}»`);
  t(res ? after.all.filter(x => x === before.active).length === 2 : after.all.filter(x => x === before.active).length === 1, `${label}: lo informado coincide con lo guardado`);
});
await matrix('renombrar', base2, m => m.renameTrip(m.activeTripId(), 'otro nombre'), ({ label, before, after }) => { for (const x of before.all) t(has(after.all, x), `${label}: no se perdió «${x}»`); });
// ---- guardar cambios del viaje abierto: o queda el nuevo o el anterior, nunca nada
await matrix('guardar cambios', base2, m => { m.S.notes = { m: 'X1' }; m.S.budget.items.push({ id: 'b1', cat: 'otros', title: 'x', amount: 5, cur: 'USD', status: 'estimado', day: null }); return m.save(); }, ({ label, res, before, after }) => {
  t(after.active === before.active, `${label}: el viaje sigue ahí`);
  t(res === true || res === false, `${label}: informa true o false`);
});
// ---- el único viaje: «eliminar» = empezar de cero
await matrix('eliminar el único', base1, m => m.resetState(), ({ label, res, after }) => {
  t(res === true ? after.all.length === 0 || !has(after.all, 'SOLO') : has(after.all, 'SOLO'), `${label}: lo informado (${res}) coincide con lo guardado`);
});
// ---- tx: un cambio con varios pasos se deshace entero si no se pudo guardar
{ store.restore(base2); const m = await boot(); store.failAfterWrites(0);
  const ok = m.tx(() => { m.S.budget.items.push({ id: 'b9', cat: 'otros', title: 'z', amount: 9, cur: 'USD', status: 'estimado', day: null }); m.S.notes.extra = 'x'; });
  t(ok === false && m.S.budget.items.length === 0 && !m.S.notes.extra, 'tx: si no se pudo guardar, la pantalla vuelve a lo guardado');
  store.ok(); const m2 = await boot(); t(m2.S.budget.items.length === 0, 'tx: y al reabrir tampoco hay nada a medias'); }
// ---- viajes sin registro (se perdió o se corrompió): no se pierde ningún viaje guardado
{ store.restore(base2); localStorage.removeItem('viajes-trips-v1'); const m = await boot();
  t(markers(m).length === 2, 'sin registro: se vuelven a listar los dos viajes', markers(m)); }
{ store.restore(base2); localStorage.setItem('viajes-trips-v1', '{roto'); const m = await boot();
  t(markers(m).length === 2, 'registro corrupto: se vuelven a listar los dos viajes', markers(m)); }
// ---- viaje abierto con dos copias (principal vieja + aparte nueva): gana la más reciente
{ store.restore(base2); const m = await boot(); const id = m.activeTripId(); m.S.notes = { m: 'X1-nuevo' };
  const raw = JSON.parse(localStorage.getItem('viajes-v4')); localStorage.setItem('viajes-trip-' + id, JSON.stringify({ ...m.S, tid: id, ts: raw.ts + 5000 }));
  const m2 = await boot(); t(activeMarker(m2) === 'X1-nuevo', 'dos copias del abierto: gana la más reciente'); }
// ---- 33: la limpieza de archivos solo decide con lo guardado y se detiene ante cualquier duda
{ store.restore(base2); const m = await boot();
  const r = m.storedTrips(); t(r.ok && r.trips.length >= 2, 'storedTrips: todo legible → ok', JSON.stringify(r.ok));
  const other = m.tripEntries().find(e => !e.active).id;
  localStorage.setItem('viajes-trip-' + other, '{roto'); t(m.storedTrips().ok === false, 'storedTrips: un viaje ilegible → NO se debe borrar nada');
  localStorage.removeItem('viajes-trip-' + other); t(m.storedTrips().ok === false, 'storedTrips: un viaje listado sin datos → NO se debe borrar nada'); }
done();
