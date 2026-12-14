// Guardado seguro de viajes (incidencias 02, 05, 16): si algo no se puede guardar, no se pierde nada y no se avisa «listo».
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const st = await import('../../src/lib/state.js');
const { S, freshState, addTrip, openTrip, duplicateTrip, importTrip, removeTrip, tripEntries, tripState, activeTripId, save } = st;
const mkTrip = (n, extra = {}) => ({ ...freshState(), onboarded: true, trip: { city: 'paris', legs: [{ id: 'L1', city: 'paris', start: '2027-01-19', end: '2027-01-21', hotel: null }], start: '2027-01-19', days: 3 }, assign: [{ uid: 'a' + n, id: 'eiffel', day: 0 }], ...extra });
const snapshot = () => JSON.stringify({ k: store.dump()['viajes-v4'], r: store.dump()['viajes-trips-v1'] });

// base: dos viajes
Object.assign(S, mkTrip(1)); t(save() === true, 'save() informa que pudo guardar');
const idA = activeTripId();
const idB = addTrip(mkTrip(2), 'B'); t(!!idB && idB !== false, 'se crea un segundo viaje');
t(tripEntries().length === 2, 'hay dos viajes');

// --- 02: abrir otro viaje con el almacenamiento lleno
{
  const before = snapshot(), slots = store.keys().filter(k => k.startsWith('viajes-trip-')).sort().join();
  store.failAfterWrites(1);                                   // la primera escritura pasa (guardar el abierto), la segunda falla
  const r = openTrip(idA);
  store.ok();
  t(r === false, 'openTrip con fallo de escritura devuelve false', r);
  t(activeTripId() === idB, 'sigue abierto el viaje que estaba (memoria)');
  t(S.assign[0].uid === 'a2', 'el estado en memoria sigue siendo el del viaje B', S.assign);
  const slotsAfter = store.keys().filter(k => k.startsWith('viajes-trip-')).sort().join();
  t(store.dump()['viajes-trip-' + idA] != null, 'la copia del viaje A NO se borró');
  t(JSON.parse(store.dump()['viajes-v4']).tid === idB || JSON.parse(store.dump()['viajes-trips-v1']).active === idA, 'el disco queda coherente (se puede reabrir)');
}
// reabrir la app desde lo que quedó en el disco: no desaparece ningún viaje
{
  const raw = store.dump();
  const ids = [idA, idB];
  const present = ids.every(id => (JSON.parse(raw['viajes-v4']).tid === id) || raw['viajes-trip-' + id] != null);
  t(present, 'después de un fallo, los dos viajes siguen en el disco', Object.keys(raw));
}
// --- 02: con espacio, abrir funciona y se limpia
{
  const r = openTrip(idA); t(r === true && activeTripId() === idA && S.assign[0].uid === 'a1', 'abrir con espacio funciona');
  t(store.dump()['viajes-trip-' + idA] == null && store.dump()['viajes-trip-' + idB] != null, 'se limpia solo la copia del viaje abierto');
}
// --- 02: crear viaje con fallo
{
  const n = tripEntries().length; store.failAfterWrites(1);
  const r = addTrip(mkTrip(3), 'C'); store.ok();
  t(r === false, 'addTrip con fallo devuelve false', r);
  t(tripEntries().length === n && activeTripId() === idA && S.assign[0].uid === 'a1', 'addTrip con fallo no cambia nada');
}
// --- 02: eliminar el abierto con fallo
{
  const n = tripEntries().length; store.failAfterWrites(0);
  const r = removeTrip(idA); store.ok();
  t(r === false, 'removeTrip con fallo devuelve false', r);
  t(tripEntries().length === n && activeTripId() === idA, 'removeTrip con fallo conserva los dos viajes');
  t(store.dump()['viajes-trip-' + idB] != null, 'y la copia del otro viaje sigue');
}
// --- 16: importar con fallo del registro
{
  const n = tripEntries().length; store.failKeys(/viajes-trips-v1/);
  const r = importTrip(mkTrip(4), 'D'); store.ok();
  t(r === false, 'importTrip con fallo del registro devuelve false', r);
  t(tripEntries().length === n, 'no queda anotado en memoria');
  t(store.keys().filter(k => k.startsWith('viajes-trip-') && !k.endsWith(idA) && !k.endsWith(idB)).length === 0, 'no quedan copias huérfanas de lo importado', store.keys());
}
// --- duplicar con fallo
{
  const n = tripEntries().length; store.failKeys(/viajes-trips-v1/);
  const r = duplicateTrip(idA, 'copia'); store.ok();
  t(r === false && tripEntries().length === n, 'duplicateTrip con fallo del registro no deja nada a medias', r);
  t(store.keys().filter(k => k.startsWith('viajes-trip-') && !k.endsWith(idA) && !k.endsWith(idB)).length === 0, 'sin copias huérfanas al duplicar', store.keys());
}
// --- save() informa
{ store.failKeys(/viajes-v4/); t(save() === false, 'save() devuelve false cuando no pudo guardar'); store.ok(); t(save() === true, 'y true cuando pudo'); }
// --- 05: más de 300 gastos
{
  const items = Array.from({ length: 1000 }, (_, i) => ({ id: 'b' + i, cat: 'otros', title: 'g' + i, amount: i + 1, cur: 'USD', status: 'pagado', day: null }));
  const id = importTrip(mkTrip(5, { budget: { amount: null, cur: 'USD', people: 1, items } }), 'E');
  t(!!id, 'se importa un viaje con 1000 gastos');
  t(tripState(id).budget.items.length === 1000, 'se conservan los 1000 gastos', tripState(id).budget.items.length);
}
done();
