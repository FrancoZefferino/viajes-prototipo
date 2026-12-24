// v58.51 · Cuánto se camina en días armados de verdad, por nivel de la barra y por movilidad.
// No es una prueba: el armado trabaja contra el reloj, así que los números cambian un poco de una corrida a otra.
// Sirve para comparar el «antes» y el «después» de un cambio del motor, siempre con la máquina libre.
//   node scripts/dev/medir-caminata.mjs <salida.json>
//   NIVELES=1,2,3,4,5,6,8,10   niveles de la barra
//   PRIOS=equilibrado          movilidades: ahorrar, equilibrado, comodidad
//   CIUDADES=paris,roma,lisboa,praga,brujas,siena
//   PACE=normal                ritmo: tranquilo, normal, intenso
//   INT='{"monumento":4,"museo":3,"paseo":3,"parque":3}'   intereses (por defecto, los iniciales)
//   MAXMS=2500                 tiempo de armado por viaje
// El total del día es el que se ve en pantalla: traslados a pie + paseos a pie + 200 m por visita (src/lib/caminata.js).
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import { store } from '../../tests/unit/fakeenv.mjs';
import '../../tests/support/cargar-todo.mjs';
const D = await import('../../src/data/index.js');
const { autoPlan } = await import('../../src/lib/autoplan.js');
const opt = await import('../../src/lib/optimizer.js');
const { S, freshState } = await import('../../src/lib/state.js');
const trip = await import('../../src/lib/trip.js');
const prefs = await import('../../src/lib/prefs.js');
const { getCity } = await import('../../src/data/cities.js');
const { desgloseDia } = await import('../../src/lib/caminata.js');

const FECHAS = ['2027-05-03', '2027-05-04', '2027-05-05', '2027-05-06'];

// Arma 4 días en cada ciudad, con el alojamiento en el centro, para cada nivel y movilidad. Devuelve una fila por día con paradas.
export function armarDias({ ciudades, niveles, prios = ['equilibrado'], pace = 'normal', interests = null, maxMs = 2500 }) {
  const filas = [];
  for (const city of ciudades) for (const prio of prios) for (const f of niveles) {
    const c = getCity(city), hotel = { name: 'Alojamiento', lat: c.center[1], lng: c.center[0] };
    store.clear(); for (const k of Object.keys(S)) delete S[k];
    const fs0 = freshState();
    Object.assign(S, { ...fs0, onboarded: true, prefs: { ...fs0.prefs, fitness: f, priority: prio, pace, interests: interests || fs0.prefs.interests },
      trip: { city, days: 0, start: FECHAS[0], legs: [{ id: 'LP', city, start: FECHAS[0], end: FECHAS[3], hotel }] } });
    trip.syncTrip(); D.setCityData(city);
    const perDay = prefs.perDayFrom(S.prefs.interests); perDay.tienda = 0;
    const r = autoPlan({ slots: [], start: FECHAS[0], dates: FECHAS, days: 4, perDay, pace, hotel, maxMs, center: { lat: c.center[1], lng: c.center[0] } });
    S.assign = r.assign;
    const lim = prefs.walkLimits(S.prefs);
    for (let d = 0; d < 4; d++) {
      const ids = r.assign.filter(a => a.day === d).map(a => a.id); if (!ids.length) continue;
      const sim = opt.simulate(opt.planDay(ids, opt.makeCtx(S, d)), opt.makeCtx(S, d));
      const legs = [...sim.steps.map(x => x.leg), sim.back].filter(Boolean), g = desgloseDia(sim);
      const aPie = legs.filter(l => l.mode === 'walk'), transp = legs.filter(l => l.mode === 'transit');
      filas.push({ city, f, prio, d, max: lim.day, tramo: lim.leg, total: +(g.traslados + g.paseos + g.visitas).toFixed(3), motor: +(sim.walkKm + g.visitas).toFixed(3),
        paseos: +g.paseos.toFixed(3), nVis: g.nVisitas, paradas: sim.steps.length, aPie: aPie.length, transp: transp.length,
        transpCortos: transp.filter(l => l.walkKm < 0.6).length, tramoMasLargoAPie: +Math.max(0, ...aPie.map(l => l.km)).toFixed(3),
        quedaTramoAPie: aPie.some(l => !l.forced), fin: sim.end });
    }
  }
  return filas;
}

const hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');
export function resumen(filas) {
  const g = new Map();
  for (const x of filas) { const k = x.prio + '|' + x.f; if (!g.has(k)) g.set(k, []); g.get(k).push(x); }
  const prom = (a, fn) => a.reduce((s, x) => s + fn(x), 0) / a.length;
  return [...g.entries()].map(([k, a]) => ({ prio: k.split('|')[0], f: +k.split('|')[1], max: a[0].max, tramo: a[0].tramo, dias: a.length,
    promedio: +prom(a, x => x.total).toFixed(2), peor: +Math.max(...a.map(x => x.total)).toFixed(2),
    sobreMax: a.filter(x => x.total > x.max + 1e-9).length, sobreFranja: a.filter(x => x.total > x.max * 1.1 + 1e-9).length,
    sobreFranjaConTramo: a.filter(x => x.total > x.max * 1.1 + 1e-9 && x.quedaTramoAPie).length,
    paradas: +prom(a, x => x.paradas).toFixed(2), transp: +prom(a, x => x.transp).toFixed(2), transpCortos: +prom(a, x => x.transpCortos).toFixed(2),
    tramoMasLargoAPie: +Math.max(...a.map(x => x.tramoMasLargoAPie)).toFixed(2), fin: hhmm(prom(a, x => x.fin)), finMin: +prom(a, x => x.fin).toFixed(1) }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const salida = process.argv[2];
  if (!salida) { console.error('Uso: node scripts/dev/medir-caminata.mjs <salida.json>'); process.exit(2); }
  const lista = (v, d) => (v || d).split(',').map(x => x.trim()).filter(Boolean);
  const filas = armarDias({ ciudades: lista(process.env.CIUDADES, 'paris,roma,lisboa,praga,brujas,siena'), niveles: lista(process.env.NIVELES, '1,2,3,4,5,6,8,10').map(Number),
    prios: lista(process.env.PRIOS, 'equilibrado'), pace: process.env.PACE || 'normal', interests: process.env.INT ? JSON.parse(process.env.INT) : null, maxMs: +process.env.MAXMS || 2500 });
  const res = resumen(filas);
  fs.writeFileSync(salida, JSON.stringify({ filas, resumen: res }));
  const col = (v, n) => String(v).padStart(n);
  console.log('movilidad    niv   máx  tramo  días  promedio   peor  >máx  >máx+10%  …con tramo a pie  paradas  transp/día  transp<600m/día  tramo a pie más largo  fin');
  for (const r of res) console.log(r.prio.padEnd(12), col(r.f, 3), col(r.max.toFixed(1), 5), col(r.tramo.toFixed(2), 6), col(r.dias, 5), col(r.promedio.toFixed(1), 9), col(r.peor.toFixed(1), 6),
    col(r.sobreMax, 5), col(r.sobreFranja, 9), col(r.sobreFranjaConTramo, 17), col(r.paradas.toFixed(1), 8), col(r.transp.toFixed(1), 11), col(r.transpCortos.toFixed(1), 16), col(r.tramoMasLargoAPie.toFixed(2), 22), ' ' + r.fin);
  process.exit(0);
}
