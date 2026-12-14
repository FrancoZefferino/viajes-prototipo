// v58.2 · Intereses con escala de 0 a 5 (sin Gastronomía ni Compras) y máximos por día automáticos: 0→0, 1→1, 2→3, 3→5, 4→7, 5→10
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas

// un estado guardado con la versión anterior (Alto / Medio / No me interesa, y con Gastronomía y Compras): se migra al cargar
store.restore({
  'viajes-v4': JSON.stringify({
    onboarded: true, prefsDone: true,
    trip: { city: 'paris', legs: [{ id: 'L', city: 'paris', start: '2027-03-10', end: '2027-03-12', hotel: null }] },
    prefs: { fitness: 7, priority: 'equilibrado', pace: 'normal', interests: { monumento: 'lots', museo: 'none', paseo: 'some', parque: 'some', restaurante: 'lots', tienda: 'none' } },
    cityPrefs: { paris: { fitness: 5, priority: 'comodidad', pace: 'tranquilo', interests: { monumento: 'none', museo: 'lots', paseo: 'none', parque: 'lots', restaurante: 'some', tienda: 'some' } } },
  }),
});
const P = await import('../../src/lib/prefs.js');
const { S } = await import('../../src/lib/state.js');

// ---- qué intereses se piden
t(JSON.stringify(P.INTEREST_CATS) === JSON.stringify(['monumento', 'museo', 'paseo', 'parque']), 'se piden 4 intereses: monumentos, museos, paseos a pie y parques (sin Gastronomía ni Compras)', P.INTEREST_CATS);
t(!('restaurante' in P.INTEREST_LABEL) && !('tienda' in P.INTEREST_LABEL) && P.INTEREST_CATS.every(c => P.INTEREST_LABEL[c] && P.INTEREST_ICON[c]), 'cada interés tiene su nombre y su ícono, y ya no están Gastronomía ni Compras', Object.keys(P.INTEREST_LABEL));
t(P.SCALE_MAX === 5 && JSON.stringify(P.SCALE) === JSON.stringify([0, 1, 2, 3, 4, 5]), 'la escala va de 0 a 5', [P.SCALE_MAX, P.SCALE]);
t(P.LEVELS === undefined, 'ya no existen los niveles «No me interesa / Medio / Alto»');

// ---- los valores por defecto son números de la escala
const d = P.defaultPrefs();
t(P.INTEREST_CATS.every(c => Number.isInteger(d.interests[c]) && d.interests[c] >= 0 && d.interests[c] <= 5), 'por defecto, cada interés es un entero de 0 a 5', d.interests);
t(JSON.stringify(Object.keys(d.interests)) === JSON.stringify(P.INTEREST_CATS), 'por defecto solo están los 4 intereses', Object.keys(d.interests));
t(d.interests.monumento >= d.interests.museo, 'por defecto, los monumentos interesan igual o más que los museos (como antes)', d.interests);

// ---- máximos por día: 0→0, 1→1, 2→3, 3→5, 4→7, 5→10 (monumentos, museos y parques)
t(JSON.stringify(P.PER_DAY_SCALE) === JSON.stringify([0, 1, 3, 5, 7, 10]), 'la tabla es 0→0, 1→1, 2→3, 3→5, 4→7, 5→10', P.PER_DAY_SCALE);
for (const c of ['monumento', 'museo', 'parque']) {
  const got = [0, 1, 2, 3, 4, 5].map(n => P.perDayFrom({ [c]: n })[c]);
  t(JSON.stringify(got) === JSON.stringify([0, 1, 3, 5, 7, 10]), `${c}: escala 0 a 5 → máximo por día 0, 1, 3, 5, 7, 10`, got);
}
const pd = P.perDayFrom({ monumento: 5, museo: 0, parque: 2, paseo: 4 });
t(pd.monumento === 10 && pd.museo === 0 && pd.parque === 3, 'cada categoría usa su propio nivel (5→10, 0→0, 2→3)', pd);
t(pd.tienda === 1 && !('restaurante' in pd), 'las compras ya no dependen de un interés (1 por día si se piden) y no hay restaurantes', pd);
t(JSON.stringify([0, 1, 2, 3, 4, 5].map(n => P.perDayFrom({ paseo: n }).paseo)) === JSON.stringify([0, 1, 1, 1, 2, 2]), 'paseos a pie: 0, 1, 1, 1, 2, 2 por día (se arman solo si se piden)');
const pdDef = P.perDayFrom(undefined);
t(pdDef.monumento === P.PER_DAY_SCALE[d.interests.monumento] && pdDef.museo === P.PER_DAY_SCALE[d.interests.museo] && pdDef.parque === P.PER_DAY_SCALE[d.interests.parque], 'sin preferencias, vale el nivel por defecto', pdDef);

// ---- limpiar datos: viejos, raros o incompletos
const c1 = P.cleanPrefs({ interests: { monumento: 'lots', museo: 'some', paseo: 'none', parque: 'some', restaurante: 'lots', tienda: 'none' } });
t(c1.interests.monumento === 5 && c1.interests.museo === 3 && c1.interests.paseo === 0 && c1.interests.parque === 3, 'migra: Alto→5, Medio→3, No me interesa→0', c1.interests);
t(!('restaurante' in c1.interests) && !('tienda' in c1.interests), 'migra: se descartan Gastronomía y Compras', c1.interests);
t(P.cleanPrefs({ interests: { monumento: 7, museo: -3, paseo: 2.6, parque: '4' } }).interests.monumento === 5, 'un valor mayor a 5 se queda en 5');
const c2 = P.cleanPrefs({ interests: { monumento: 7, museo: -3, paseo: 2.6, parque: '4' } });
t(c2.interests.museo === 0 && c2.interests.paseo === 3 && c2.interests.parque === 4, 'menor a 0 → 0, 2,6 → 3 y «4» (texto) → 4', c2.interests);
const c3 = P.cleanPrefs({ interests: { monumento: 'cualquiera', museo: null, paseo: NaN, parque: {} } });
t(P.INTEREST_CATS.every(c => c3.interests[c] === d.interests[c]), 'datos que no se entienden vuelven al valor por defecto', c3.interests);
t(JSON.stringify(P.cleanPrefs(undefined).interests) === JSON.stringify(d.interests) && JSON.stringify(P.cleanPrefs({}).interests) === JSON.stringify(d.interests), 'sin datos: los de por defecto');
t(JSON.stringify(P.cleanPrefs(c1)) === JSON.stringify(c1), 'limpiar dos veces da lo mismo');
t(P.cleanPrefs({ interests: { monumento: 0 } }).interests.monumento === 0, 'un 0 exacto se respeta (no se confunde con «vacío»)');

// ---- el estado guardado con la versión anterior se migró al cargar
t(S.prefs.interests.monumento === 5 && S.prefs.interests.museo === 0 && S.prefs.interests.paseo === 3 && S.prefs.interests.parque === 3, 'estado viejo: las preferencias generales pasaron a la escala (5, 0, 3, 3)', S.prefs.interests);
t(JSON.stringify(Object.keys(S.prefs.interests)) === JSON.stringify(P.INTEREST_CATS), 'estado viejo: ya no tiene Gastronomía ni Compras', Object.keys(S.prefs.interests));
const cp = S.cityPrefs.paris;
t(cp && cp.interests.monumento === 0 && cp.interests.museo === 5 && cp.interests.parque === 5 && cp.fitness === 5 && cp.priority === 'comodidad', 'estado viejo: las preferencias de una ciudad también se migraron (0, 5, 5) y conservan lo demás', cp);
const per = P.perDayFrom(S.prefs.interests);
t(per.monumento === 10 && per.museo === 0 && per.parque === 5, 'y de ahí salen los máximos por día (10, 0, 5)', per);

done();
