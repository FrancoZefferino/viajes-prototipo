// v58.53 · Caminatas 3: aviso de exceso al generar (definido con Franco el 23 y el 25/12/2026).
// Al terminar el armado automático, los días que superan el máximo de caminata más 10 % se listan en una ventana y el viajero elige, día por día,
// dejarlos así o ajustarlos. El ajuste toca solo el paseo a pie: lo cambia por uno más corto, lo pasa a otro día de la misma ciudad o lo saca.
//   A · qué día se pasa (src/lib/exceso.js: pasaFranja, walkOver)
//   B · qué haría el ajuste y cómo se aplica (walkFixes, applyWalkFix)
//   N · la nota del tramo que va en transporte por el tope por tramo (src/lib/caminata.js: porTopeDeTramo)
// Acá no se llama al planificador: los días se arman a mano, así que nada depende del reloj.
import { store, t, done } from './fakeenv.mjs';
const safe = async (name, fn) => { try { await fn(); } catch (e) { t(false, name + ': la sección se interrumpió: ' + String((e && e.stack) || e).slice(0, 300)); } };
await import('../support/cargar-todo.mjs');   // las ciudades se cargan a pedido; acá se usan lugares de Roma, Florencia y París
const st = await import('../../src/lib/state.js'), trip = await import('../../src/lib/trip.js'), D = await import('../../src/data/index.js');
const fit = await import('../../src/lib/dayfit.js'), cam = await import('../../src/lib/caminata.js');
const X = await import('../../src/lib/exceso.js').catch(e => ({ falta: String(e && e.message).slice(0, 160) }));
const { S, freshState } = st, { BY_ID } = D;

const reset = (over = {}) => { store.clear(); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, { ...freshState(), onboarded: true, ...over }); };
const leg = (id, city, start, end) => ({ id, city, start, end, hotel: null });
const ROMA = () => ({ trip: { city: 'roma', days: 0, start: '2027-01-19', legs: [leg('LR', 'roma', '2027-01-19', '2027-01-22')] } });                  // jornadas 0 a 3; la 1 es miércoles 20/01
const DOS = () => ({ trip: { city: 'roma', days: 0, start: '2027-01-19', legs: [leg('LR', 'roma', '2027-01-19', '2027-01-20'), leg('LF', 'florencia', '2027-01-21', '2027-01-22')] } });   // 0 y 1 Roma · 2 y 3 Florencia
const CAMBIO = () => ({ trip: { city: 'roma', days: 0, start: '2027-01-19', legs: [leg('LR', 'roma', '2027-01-19', '2027-01-20'), leg('LF', 'florencia', '2027-01-20', '2027-01-21')] } });   // el 20/01 tiene dos jornadas: la 1 (Roma) y la 2 (Florencia)
// porDia: { jornada: [id o { id, time, pause… }] }. Todo lo que se arma acá cuenta como «creado en esta corrida» (auto), salvo que la prueba diga otra cosa.
const armar = (base, nivel, porDia) => {
  reset(base()); trip.syncTrip(); S.prefs = { ...S.prefs, fitness: nivel }; S.assign = []; let u = 0;
  for (const [d, ids] of Object.entries(porDia)) for (const x of ids) S.assign.push({ uid: 'u' + (u++), day: +d, auto: true, ...(typeof x === 'string' ? { id: x } : x) });
};
const opts = (over = {}) => ({ made: S.assign.slice(), must: new Set(), spare: {}, days: trip.journeys().map(j => j.k), capOf: {}, slack: true, pace: 'normal', afterOf: () => null, ...over });
const foto = () => JSON.stringify(S.assign);
const sinPaseos = () => S.assign.filter(a => BY_ID[a.id].cat !== 'paseo').map(a => a.id + ':' + a.day).sort().join(' ');
const visto = d => cam.totalDia(cam.desgloseDia(fit.evalDay(d).sim));
const de = (id, d) => S.assign.find(a => a.id === id && (d == null || a.day === d));
const V5 = ['r-trevi', 'r-navona', 'r-espana', 'r-panteon', 'r-coliseo'];   // 5 visitas = 1 km estimado
const tipos = r => (r.steps || []).map(p => p.kind).join(',');

// =====================================================================================================================
// A · qué día se pasa
// =====================================================================================================================
await safe('A', () => {
  t(!X.falta, 'A: existe src/lib/exceso.js', X.falta);
  if (X.falta) return;
  t(X.PISO_VISITAS === 3 && ['monumento', 'museo', 'parque', 'excursion', 'paseo'].every(c => X.CATS_PISO.includes(c)) && !X.CATS_PISO.includes('tienda') && !X.CATS_PISO.includes('restaurante'),
    'A: el piso es de 3 visitas y cuentan monumentos, museos, parques, excursiones y paseos (tiendas y restaurantes no)', [X.PISO_VISITAS, X.CATS_PISO]);
  // el número que se ve es el que se compara: con máximo de 2 km, «≈ 2,2 km» no se pasa y «≈ 2,3 km» sí
  const no = [[2.0, 2], [2.2, 2], [13.2, 12], [22, 20], [4.4, 4], [6.6, 6]], si = [[2.3, 2], [13.3, 12], [22.1, 20], [4.5, 4], [6.7, 6]];
  t(no.every(([k, m]) => X.pasaFranja(k, m) === false), 'A: justo en el máximo o dentro de la franja de 10 % no se pasa (2,0 y 2,2 de 2; 13,2 de 12; 22 de 20)', no.filter(([k, m]) => X.pasaFranja(k, m)));
  t(si.every(([k, m]) => X.pasaFranja(k, m) === true), 'A: apenas fuera de la franja sí (2,3 de 2; 13,3 de 12; 22,1 de 20)', si.filter(([k, m]) => !X.pasaFranja(k, m)));

  armar(ROMA, 1, { 1: [...V5, 'w-r-centro'] });
  const o = X.walkOver(1), total = visto(1);
  t(!!o && o.d === 1 && o.max === 2, 'A: Roma, nivel 1, un paseo y 5 visitas: el día se pasa y su máximo es 2 km', o && [o.d, o.max]);
  if (!o) return;
  t(o.total === total && total === 3, 'A: el total es el «A pie» que se ve en el día (≈ 3,0 km)', [o.total, total]);
  t(o.over === 1, 'A: km de más = lo que se ve menos el máximo (1,0)', o.over);
  t(o.nVisitas === 5 && Math.abs(o.visitasKm - 1) < 1e-9, 'A: cuenta 5 visitas a 200 m (1 km estimado)', [o.nVisitas, o.visitasKm]);
  // el día parte el paseo en tramos (Panteón y Trevi quedan en su camino): se nombra el paseo entero, una sola vez
  const tramos = fit.evalDay(1).sim.steps.filter(s => s.it.parent === 'w-r-centro').length;
  t(tramos >= 2 && o.paseos.length === 1 && o.paseos[0].id === 'w-r-centro' && o.paseos[0].name === BY_ID['w-r-centro'].name && Math.abs(o.paseos[0].km - BY_ID['w-r-centro'].km) <= 0.05,
    'A: un paseo partido en tramos se cuenta una sola vez, con su nombre y los km del paseo entero', [tramos, o.paseos]);
  t(X.walkOver(1, fit.evalDay(1).sim).total === o.total, 'A: acepta la simulación ya hecha del día (la que dibuja la pantalla)');
  t(X.walkOver(3) === null && X.walkOver(99) === null, 'A: un día sin lugares, o que no existe, no se pasa', [X.walkOver(3), X.walkOver(99)]);

  armar(ROMA, 6, { 1: [...V5, 'w-r-centro'] });
  t(X.walkOver(1) === null, 'A: el mismo día en el nivel 6 (12 km) no se pasa', X.walkOver(1));
  S.cityPrefs = { roma: { ...S.prefs, fitness: 1 } };
  t((X.walkOver(1) || {}).max === 2, 'A: si la ciudad tiene preferencias propias, vale su máximo (nivel 1 en Roma con nivel 6 en general)', X.walkOver(1));

  // día de cambio de ciudad: cada jornada se compara sola, con el máximo de su ciudad (decisión 11: queda como está)
  armar(CAMBIO, 6, { 1: ['r-trevi', 'r-navona', 'w-r-villa'], 2: ['wd-Q191739', 'w-florencia-duomo-pitti'] });
  S.cityPrefs = { roma: { ...S.prefs, fitness: 1 } };
  const J = trip.journeys();
  t(J[1].city === 'roma' && J[2].city === 'florencia' && J[1].date === J[2].date && J[1].shared, '(control) el 20/01 tiene dos jornadas: Roma y Florencia', J.map(j => j.city + ' ' + j.date));
  const a = X.walkOver(1), b = X.walkOver(2);
  t(!!a && a.max === 2 && b === null, 'A: en el día de cambio de ciudad cada jornada se compara por separado (Roma, nivel 1, se pasa; Florencia, nivel 6, no)', [a && [a.max, a.total], b]);
});

// =====================================================================================================================
// B · el ajuste
// =====================================================================================================================
await safe('B1 cambiar', () => {
  if (X.falta) return;
  // el paseo del día (1,94 km) se cambia por el primero de los que quedaron afuera que sea más corto y deje el día dentro de la franja
  armar(ROMA, 1, { 1: [...V5, 'w-r-centro'] });
  const o = opts({ spare: { paseo: [{ id: 'w-r-villa' }, { id: 'w-r-trastevere' }, { id: 'w-r-aventino' }] } }), antes = foto(), fijos = sinPaseos();
  const [r] = X.walkFixes([1], o);
  t(!!r && r.d === 1 && r.over.total === 3 && r.fix.ok === true, 'B1: hay ajuste para el día', r && r.fix);
  if (!r || !r.fix.ok) return;
  t(tipos(r.fix) === 'swap' && r.fix.steps[0].out.id === 'w-r-centro' && r.fix.steps[0].in.id === 'w-r-aventino',
    'B1: cambia el paseo por uno más corto que entra (ni el más largo ni el que deja el día pasado)', r.fix.steps);
  t(r.fix.steps[0].out.name === BY_ID['w-r-centro'].name && r.fix.steps[0].in.name === BY_ID['w-r-aventino'].name && Math.abs(r.fix.steps[0].in.km - 1.09) < 0.01, 'B1: el paso trae los nombres y los km para mostrar', r.fix.steps[0]);
  t(r.fix.total === 2.1, 'B1: dice en cuánto queda el día (≈ 2,1 km)', r.fix.total);
  t(foto() === antes, 'B1: mirar qué haría el ajuste no cambia nada');
  const ap = X.applyWalkFix(1, r.fix.steps, o);
  t(ap.ok === true && ap.total === 2.1 && !!de('w-r-aventino', 1) && !de('w-r-centro') && X.walkOver(1) === null && visto(1) === 2.1, 'B1: al aplicarlo, el día queda dentro del máximo más la franja', [ap, visto(1)]);
  t(sinPaseos() === fijos, 'B1: los monumentos, museos y parques quedan igual, en sus días', sinPaseos());
  t(X.walkFixes([1], o).length === 0, 'B1: después del ajuste el día ya no aparece');
});

await safe('B2 pasar', () => {
  if (X.falta) return;
  armar(ROMA, 1, { 1: [...V5, { id: 'w-r-gianicolo', pause: { m: 30, n: 'Café' } }], 2: ['r-sanpedro', 'r-altare'] });
  const o = opts({ afterOf: k => (k === 2 ? '11:00' : null) }), antes = foto(), fijos = sinPaseos();
  const [r] = X.walkFixes([1, 2], o);
  t(!!r && r.fix.ok && tipos(r.fix) === 'move' && r.fix.steps[0].id === 'w-r-gianicolo' && r.fix.steps[0].to === 2, 'B2: sin otro paseo más corto, lo pasa a otro día de la ciudad donde entra', r && r.fix);
  t(foto() === antes, 'B2: mirar no cambia nada');
  if (!r || !r.fix.ok) return;
  const ap = X.applyWalkFix(1, r.fix.steps, o), e = de('w-r-gianicolo');
  t(ap.ok && e.day === 2 && X.walkOver(1) === null && X.walkOver(2) === null, 'B2: aplicado, ninguno de los dos días queda pasado', [ap, visto(1), visto(2)]);
  t(JSON.stringify(e.pause) === JSON.stringify({ m: 30, n: 'Café' }), 'B2: el paseo pasa de día con su pausa', e.pause);
  t(e.after === '11:00', 'B2: y toma el «no antes de las…» del día nuevo', e.after);
  t(sinPaseos() === fijos, 'B2: lo demás no se mueve');
});

await safe('B3 sacar', () => {
  if (X.falta) return;
  armar(ROMA, 1, { 1: [...V5, 'w-r-centro'] });
  const o = opts({ days: [1] }), fijos = sinPaseos();
  const [r] = X.walkFixes([1], o);
  t(!!r && r.fix.ok && tipos(r.fix) === 'drop' && r.fix.steps[0].id === 'w-r-centro' && r.fix.total === 1, 'B3: sin paseo más corto ni otro día, lo saca (el día queda en ≈ 1,0 km)', r && r.fix);
  if (!r || !r.fix.ok) return;
  const ap = X.applyWalkFix(1, r.fix.steps, o);
  t(ap.ok && !de('w-r-centro') && S.assign.length === 5 && sinPaseos() === fijos && X.walkOver(1) === null, 'B3: aplicado, sale solo el paseo', [ap, S.assign.map(a => a.id)]);
});

await safe('B4 piso', () => {
  if (X.falta) return;
  // 3 visitas contando el paseo: no se pasa ni se saca
  armar(ROMA, 1, { 1: ['r-trevi', 'r-navona', 'w-r-villa'], 2: ['r-sanpedro'] });
  let antes = foto(), [r] = X.walkFixes([1, 2], opts());
  t(!!r && r.fix.ok === false && r.fix.why === 'piso' && r.fix.paseo.id === 'w-r-villa' && foto() === antes, 'B4: con 3 visitas (el paseo cuenta), el día no pierde el paseo: solo se avisa', r && r.fix);
  // cambiarlo por otro no baja la cantidad: eso sí se puede
  const o = opts({ spare: { paseo: [{ id: 'w-r-aventino' }] } });
  [r] = X.walkFixes([1, 2], o);
  t(!!r && r.fix.ok && tipos(r.fix) === 'swap', 'B4: con 3 visitas sí lo puede cambiar por uno más corto', r && r.fix);
  // las tiendas no cuentan para el piso
  const tienda = D.cityItems('roma').find(i => i.cat === 'tienda');
  if (tienda) {
    armar(ROMA, 1, { 1: ['r-trevi', 'r-navona', tienda.id, 'w-r-villa'] });
    [r] = X.walkFixes([1], opts());
    t(!!r && r.fix.ok === false && r.fix.why === 'piso', 'B4: una tienda no cuenta como visita para el piso', r && r.fix);
  }
  // con 4 visitas (3 y el paseo) sí se puede sacar
  armar(ROMA, 1, { 1: ['r-trevi', 'r-navona', 'r-espana', 'w-r-villa'] });
  [r] = X.walkFixes([1], opts({ days: [1] }));
  t(!!r && r.fix.ok && tipos(r.fix) === 'drop', 'B4: con 4 visitas el paseo se puede sacar: quedan 3', r && r.fix);
});

await safe('B5-B6 lo que no se toca', () => {
  if (X.falta) return;
  const spare = { paseo: [{ id: 'w-r-aventino' }] };
  const caso = (nombre, prep, why) => {
    armar(ROMA, 1, { 1: [...V5, 'w-r-centro'], 2: ['r-sanpedro'] });
    const o = opts({ spare }); prep(o);
    const antes = foto(), [r] = X.walkFixes([1, 2], o);
    t(!!r && r.fix.ok === false && r.fix.why === why && r.fix.paseo && r.fix.paseo.id === 'w-r-centro' && foto() === antes, `B5: ${nombre}: no se toca y dice por qué («${why}»)`, r && r.fix);
  };
  caso('un paseo imprescindible', o => { o.must = new Set(['w-r-centro']); }, 'imprescindible');
  caso('un paseo con hora fijada', () => { de('w-r-centro').time = '10:00'; }, 'fijado');
  caso('un paseo con entrada', () => { S.tickets = [{ id: 't1', placeId: 'w-r-centro', date: '2027-01-20', time: '10:00', qty: 1, files: [] }]; }, 'fijado');
  caso('un paseo que ya estaba antes de armar', o => { o.made = o.made.filter(e => e.id !== 'w-r-centro'); }, 'ya-estaba');
  // una caminata creada por el viajero
  armar(ROMA, 1, { 1: [...V5] });
  S.customWalks = [{ id: 'cw-1', from: 'r-trevi', to: 'r-coliseo' }]; D.registerCustomWalk(S.customWalks[0]);
  S.assign.push({ uid: 'p1', id: 'cw-1', day: 1, auto: true });
  const antes = foto(), [r] = X.walkFixes([1], opts({ spare }));
  t(!!r && r.fix.ok === false && r.fix.why === 'propio' && r.fix.paseo.id === 'cw-1' && foto() === antes, 'B6: una caminata propia no se toca («propio»)', r && [r.over.total, r.fix]);
  D.unregisterCustomWalk('cw-1');
  // sin ningún paseo: el total viene de las visitas
  armar(ROMA, 1, { 1: [...V5, 'r-sanpedro', 'r-altare', 'wd-Q34925', 'r-aranci', 'wd-Q2943', 'r-foro', 'r-castel', 'r-bocca'] });
  const [s] = X.walkFixes([1], opts());
  t(!!s && s.over.paseos.length === 0 && s.fix.ok === false && s.fix.why === 'sin-paseo', 'B6: un día pasado sin paseo a pie no tiene ajuste («sin-paseo»)', s && [s.over.total, s.fix]);
});

await safe('B7 pausa', () => {
  if (X.falta) return;
  const conPausa = { id: 'w-r-gianicolo', pause: { m: 45 } };
  // hay un paseo más corto y se podría sacar, pero tiene una pausa del viajero: solo se puede pasar de día
  armar(ROMA, 1, { 1: [...V5, conPausa], 2: ['r-sanpedro', 'r-altare'] });
  let [r] = X.walkFixes([1, 2], opts({ spare: { paseo: [{ id: 'w-r-aventino' }] } }));
  t(!!r && r.fix.ok && tipos(r.fix) === 'move', 'B7: un paseo con pausa no se cambia por otro: se pasa de día', r && r.fix);
  armar(ROMA, 1, { 1: [...V5, conPausa] });
  const antes = foto();
  [r] = X.walkFixes([1], opts({ days: [1], spare: { paseo: [{ id: 'w-r-aventino' }] } }));
  t(!!r && r.fix.ok === false && r.fix.why === 'pausa' && r.fix.paseo.id === 'w-r-gianicolo' && foto() === antes, 'B7: sin otro día, un paseo con pausa no se cambia ni se saca («pausa»)', r && r.fix);
});

await safe('B9 dos paseos y todo o nada', () => {
  if (X.falta) return;
  // con 3 visitas alcanza con mover uno
  armar(ROMA, 1, { 1: ['r-trevi', 'r-navona', 'r-espana', 'w-r-monti', 'w-r-antigua'] });
  let o = opts({ days: [1] }), [r] = X.walkFixes([1], o);
  t(!!r && r.over.paseos.length === 2 && r.fix.ok && r.fix.steps.length === 1 && tipos(r.fix) === 'drop', 'B9: dos paseos, y con sacar uno alcanza: un solo paso', r && r.fix);
  // con 5 visitas hay que sacar los dos
  armar(ROMA, 1, { 1: [...V5, 'w-r-monti', 'w-r-antigua'] });
  o = opts({ days: [1] }); const fijos = sinPaseos();
  [r] = X.walkFixes([1], o);
  t(!!r && r.fix.ok && r.fix.steps.length === 2 && tipos(r.fix) === 'drop,drop' && r.fix.total === 1, 'B9: si con uno no alcanza, hace falta sacar los dos: dos pasos', r && r.fix);
  if (r && r.fix.ok) { const ap = X.applyWalkFix(1, r.fix.steps, o); t(ap.ok && X.walkOver(1) === null && sinPaseos() === fijos && S.assign.length === 5, 'B9: aplicados los dos pasos, el día queda dentro', [ap, visto(1)]); }
  // ni sacando el paseo alcanza (las visitas solas ya superan el máximo): no se toca nada
  const muchas = [...V5, 'r-sanpedro', 'r-altare', 'wd-Q34925', 'r-aranci', 'wd-Q2943', 'r-foro', 'r-castel', 'r-bocca'];
  armar(ROMA, 1, { 1: [...muchas, 'w-r-aventino'] });
  const antes = foto();
  [r] = X.walkFixes([1], opts({ days: [1] }));
  t(muchas.length >= 12 && !!r && r.fix.ok === false && r.fix.why === 'no-alcanza' && foto() === antes, 'B9: todo o nada: si ni sacando el paseo el día entra, no se cambia nada («no-alcanza»)', r && [muchas.length, r.over.total, r.fix]);
});

await safe('B10 varios días', () => {
  if (X.falta) return;
  // dos días pasados y un solo paseo más corto afuera: lo usa el primero; el segundo no lo repite
  armar(ROMA, 1, { 1: [...V5, 'w-r-centro'], 2: ['r-sanpedro', 'r-altare', 'wd-Q34925', 'r-aranci', 'w-r-trastevere'] });
  const o = opts({ spare: { paseo: [{ id: 'w-r-aventino' }] } }), antes = foto();
  const rs = X.walkFixes([1, 2], o);
  t(rs.length === 2 && rs[0].d === 1 && rs[1].d === 2, 'B10: lista los dos días pasados, en orden', rs.map(r => [r.d, r.over.total]));
  if (rs.length !== 2) return;
  t(rs[0].fix.ok && tipos(rs[0].fix) === 'swap' && rs[0].fix.steps[0].in.id === 'w-r-aventino', 'B10: el primero cambia su paseo por el más corto', rs[0].fix);
  t(rs[1].fix.ok && !rs[1].fix.steps.some(p => p.kind === 'swap' && p.in.id === 'w-r-aventino') && !rs[1].fix.steps.some(p => p.kind === 'move' && p.to === 1),
    'B10: el segundo no repite ese paseo ni manda el suyo a otro día pasado', rs[1].fix);
  t(foto() === antes, 'B10: mirar los dos no cambia nada');
  // se ajusta solo el segundo: lo que se aplica es exactamente lo que se mostró
  const ap = X.applyWalkFix(2, rs[1].fix.steps, o);
  t(ap.ok && X.walkOver(2) === null && !!de('w-r-centro', 1) && visto(1) === 3, 'B10: ajustar un día y dejar el otro: el que se deja queda tal cual', [ap, visto(1), visto(2)]);
  // y después el primero
  const ap1 = X.applyWalkFix(1, rs[0].fix.steps, o);
  t(ap1.ok && X.walkOver(1) === null && X.walkOver(2) === null && new Set(S.assign.map(a => a.id)).size === S.assign.length, 'B10: ajustados los dos, ninguno queda pasado ni hay lugares repetidos', [ap1, S.assign.map(a => a.id)]);
});

await safe('B10b días pasados entre sí', () => {
  if (X.falta) return;
  const V6 = ['r-sanpedro', 'r-altare', 'wd-Q34925', 'r-aranci', 'wd-Q2943', 'r-foro'];
  // el Día 1 se arregla sacando su paseo (queda en ≈ 1,0 km) y ahí entraría el paseo corto del Día 2. Pero el viajero puede dejar el Día 1 como
  // está y ajustar solo el 2: por eso a un día pasado nunca se le propone pasarle nada.
  armar(ROMA, 1, { 1: [...V5, 'w-r-centro'], 2: [...V6, 'w-r-aventino'] });
  let o = opts({ days: [1, 2] }), rs = X.walkFixes([1, 2], o);
  t(rs.length === 2 && rs[0].fix.ok && tipos(rs[0].fix) === 'drop' && rs[1].fix.ok && tipos(rs[1].fix) === 'drop', 'B10: a un día pasado no se le pasa el paseo de otro, aunque después de su ajuste hubiera lugar', rs.map(r => [r.d, r.over.total, r.fix]));
  if (rs.length === 2 && rs[1].fix.ok) { const ap = X.applyWalkFix(2, rs[1].fix.steps, o); t(ap.ok && X.walkOver(2) === null && visto(1) === 3, 'B10: así, ajustar solo el segundo día siempre se puede', [ap, visto(1), visto(2)]); }
  // un día que no se puede ajustar no deja cambios a medias: el siguiente no puede usar el paseo que el primero «casi» saca
  const muchas = [...V5, 'r-sanpedro', 'r-altare', 'wd-Q34925', 'r-aranci', 'wd-Q2943', 'r-foro', 'r-castel', 'r-bocca'];
  armar(ROMA, 1, { 1: [...muchas, 'w-r-aventino'], 2: ['r-borghese', 'r-capitolinos', 'r-doria', 'r-massimo', 'r-villagiulia', 'w-r-centro'] });
  o = opts({ days: [1, 2], spare: { paseo: [{ id: 'w-r-aventino' }] } }); rs = X.walkFixes([1, 2], o);
  t(rs.length === 2 && rs[0].fix.ok === false && rs[1].fix.ok && !rs[1].fix.steps.some(p => p.kind === 'swap'), 'B10: un día sin ajuste posible no deja cambios a medias (el siguiente no toma su paseo)', rs.map(r => [r.d, r.over.total, r.fix]));
});

await safe('B11 dos ciudades', () => {
  if (X.falta) return;
  armar(DOS, 1, { 0: ['r-sanpedro'], 1: [...V5, 'w-r-gianicolo'], 2: ['wd-Q191739'], 3: [] });
  const flor = D.cityItems('florencia').filter(i => i.cat === 'paseo').sort((a, b) => a.km - b.km)[0];
  // el paseo de reemplazo tiene que ser de la ciudad del día
  let o = opts({ spare: { paseo: [{ id: flor.id }, { id: 'w-r-aventino' }] } }), [r] = X.walkFixes([0, 1, 2, 3], o);
  t(flor.km < BY_ID['w-r-gianicolo'].km && !!r && r.fix.ok && tipos(r.fix) === 'swap' && r.fix.steps[0].in.id === 'w-r-aventino', 'B11: el paseo de reemplazo es de la misma ciudad (no uno más corto de Florencia)', r && r.fix);
  // y el otro día también
  o = opts({ spare: { paseo: [{ id: flor.id }] } }); [r] = X.walkFixes([0, 1, 2, 3], o);
  t(!!r && r.fix.ok && tipos(r.fix) === 'move' && r.fix.steps[0].to === 0, 'B11: el paseo pasa a otro día de su ciudad (Roma), no a uno de Florencia', r && r.fix);
});

await safe('B11b', () => {
  if (X.falta) return;
  armar(DOS, 1, { 0: [], 1: [...V5, 'w-r-gianicolo'], 2: ['wd-Q191739'], 3: ['wd-Q51252'] });
  const [r] = X.walkFixes([0, 1, 2, 3], opts());
  t(!!r && r.fix.ok && tipos(r.fix) === 'drop', 'B11: sin otro día con visitas en Roma, el paseo no se manda a Florencia: se saca', r && r.fix);
});

await safe('B12-B13 a dónde no pasa', () => {
  if (X.falta) return;
  // el otro día quedaría pasado con el paseo: no se elige
  armar(ROMA, 1, { 1: [...V5, 'w-r-gianicolo'], 2: ['r-sanpedro', 'r-altare', 'wd-Q2943', 'r-aranci', 'wd-Q34925'] });
  let [r] = X.walkFixes([1, 2], opts());
  t(!!r && r.fix.ok && tipos(r.fix) === 'drop', 'B12: no pasa el paseo a un día que quedaría pasado: lo saca', r && r.fix);
  // un día sin visitas (el armado lo dejó libre) no recibe el paseo: queda libre
  armar(ROMA, 1, { 1: [...V5, 'w-r-gianicolo'], 2: [] });
  [r] = X.walkFixes([0, 1, 2, 3], opts());
  t(!!r && r.fix.ok && tipos(r.fix) === 'drop', 'B12: no pasa el paseo a un día sin visitas: un día libre queda libre', r && r.fix);
  // solo se pasa a los días que se armaron en esta corrida
  armar(ROMA, 1, { 1: [...V5, 'w-r-gianicolo'], 2: ['r-sanpedro', 'r-altare'] });
  [r] = X.walkFixes([1], opts({ days: [1] }));
  t(!!r && r.fix.ok && tipos(r.fix) === 'drop', 'B12: no pasa el paseo a un día que no se armó en esta corrida', r && r.fix);
  // el máximo de paseos por día que pidió el viajero también vale para el día que lo recibe (nivel 2: 4 km)
  const dias = { 1: ['r-trevi', 'r-navona', 'r-espana', 'w-r-villa', 'w-r-centro'], 2: ['r-sanpedro', 'w-r-aventino'] };
  armar(ROMA, 2, dias);
  [r] = X.walkFixes([1, 2], opts());
  t(!!r && r.over.max === 4 && r.fix.ok && tipos(r.fix) === 'move' && r.fix.steps[0].id === 'w-r-villa' && r.fix.steps[0].to === 2, '(control) nivel 2: sin tope de paseos, el más largo pasa al otro día', r && r.fix);
  armar(ROMA, 2, dias);
  [r] = X.walkFixes([1, 2], opts({ capOf: { 2: { paseo: 1 } }, slack: false }));
  t(!!r && r.fix.ok && !r.fix.steps.some(p => p.kind === 'move'), 'B13: con 1 paseo por día pedido y sin holgura, no lo pasa a un día que ya tiene un paseo', r && r.fix);
});

await safe('B14 al aplicar', () => {
  if (X.falta) return;
  // lo que se aplica son los pasos que se mostraron; si el viaje cambió entretanto y ya no valen, no se hace nada
  armar(ROMA, 1, { 1: [...V5, 'w-r-centro'] });
  const o = opts({ spare: { paseo: [{ id: 'w-r-aventino' }] } }), [r] = X.walkFixes([1], o);
  if (!r || !r.fix.ok) { t(false, 'B14: hay ajuste', r); return; }
  S.assign.push({ uid: 'z9', id: 'w-r-aventino', day: 3, auto: true });   // el paseo de reemplazo ya se usó en otro día
  const antes = foto(), ap = X.applyWalkFix(1, r.fix.steps, o);
  t(ap.ok === false && foto() === antes, 'B14: si el paso mostrado ya no se puede hacer, no se cambia nada y lo dice', ap);
  t(X.applyWalkFix(1, [{ kind: 'drop', uid: 'no-existe' }], o).ok === false && foto() === antes, 'B14: un paso sobre una visita que ya no está no hace nada');
  // un paso sobre algo que no es un paseo no se ejecuta nunca (acá, sacar una visita dejaría el día en ≈ 2,1 km: «alcanzaría»)
  armar(ROMA, 1, { 1: [...V5, 'w-r-gianicolo'] });
  const o2 = opts({ days: [1] }), antes2 = foto(), trevi = de('r-trevi', 1);
  t(X.applyWalkFix(1, [{ kind: 'drop', uid: trevi.uid }], o2).ok === false && foto() === antes2, 'B14: el ajuste nunca saca algo que no sea un paseo a pie', S.assign.map(a => a.id));
  t(X.applyWalkFix(1, [{ kind: 'swap', uid: trevi.uid, out: { id: 'r-trevi' }, in: { id: 'w-r-aventino' } }], o2).ok === false && foto() === antes2, 'B14: ni lo cambia por un paseo');
  // todo o nada también al aplicar: dos paseos que hay que sacar los dos
  armar(ROMA, 1, { 1: [...V5, 'w-r-monti', 'w-r-antigua'] });
  const o3 = opts({ days: [1] }), antes3 = foto(), [r3] = X.walkFixes([1], o3);
  if (r3 && r3.fix.ok && r3.fix.steps.length === 2) {
    t(X.applyWalkFix(1, [r3.fix.steps[0]], o3).ok === false && foto() === antes3, 'B14: si con los pasos dados el día no queda dentro de la franja, no se cambia nada', visto(1));
    t(X.applyWalkFix(1, [r3.fix.steps[0], { kind: 'drop', uid: 'no-existe' }], o3).ok === false && foto() === antes3, 'B14: si un paso falla después de otro que sí se hizo, se deshace todo', S.assign.map(a => a.id));
    t(X.applyWalkFix(1, [], o3).ok === false && X.applyWalkFix(99, r3.fix.steps, o3).ok === false && foto() === antes3, 'B14: sin pasos, o en un día que no existe, no hace nada');
  } else t(false, 'B14: (preparación) dos paseos, dos pasos', r3 && r3.fix);
});

await safe('B15 la lista del viaje', () => {
  if (X.falta) return;
  // quien llama puede pasar como «lo creado en esta corrida» la misma lista del viaje (S.assign): mirar no la altera y el ajuste se aplica igual
  armar(ROMA, 1, { 1: [...V5, 'w-r-centro'], 2: ['r-sanpedro', 'r-altare', 'wd-Q34925', 'r-aranci', 'r-foro', 'w-r-trastevere'] });
  const lista = S.assign, o = opts({ made: S.assign, days: [1, 2] }), antes = foto(), n = lista.length;
  const rs = X.walkFixes([1, 2], o);
  t(S.assign === lista && lista.length === n && foto() === antes, 'B15: mirar deja la misma lista del viaje, con lo mismo (no una copia)', [S.assign === lista, lista.length, n]);
  t(rs.length === 2 && rs.every(r => r.fix.ok && tipos(r.fix) === 'drop'), '(preparación) dos días, y a los dos hay que sacarles el paseo', rs.map(r => r.fix));
  const aps = rs.map(r => X.applyWalkFix(r.d, r.fix.steps, o));
  t(aps.every(a => a.ok) && X.walkOver(1) === null && X.walkOver(2) === null && S.assign.length === n - 2, 'B15: y después los dos ajustes se aplican', aps);
});

// Lo que marcó la revisión independiente de la v58.53 (25/12/2026)
await safe('B16 los paseos de repuesto de varias ciudades', () => {
  if (X.falta) return;
  // en un viaje de varias ciudades el asistente junta en una sola lista los paseos que quedaron afuera en cada una: adelante pueden venir 12 de otra
  armar(ROMA, 1, { 1: [...V5, 'w-r-centro'] });
  const otros = D.cityItems('paris').filter(i => i.cat === 'paseo').slice(0, 12).map(i => ({ id: i.id }));
  t(otros.length === 12, '(control) París tiene al menos 12 paseos', otros.length);
  const [r] = X.walkFixes([1], opts({ days: [1], spare: { paseo: [...otros, { id: 'w-r-aventino' }] } }));
  t(!!r && r.fix.ok && tipos(r.fix) === 'swap' && r.fix.steps[0].in.id === 'w-r-aventino', 'B16: con 12 paseos de otra ciudad adelante en la lista, igual encuentra el reemplazo de esta ciudad', r && r.fix);
});
await safe('B17 lo que se muestra se puede hacer, se elija el día que se elija', () => {
  if (X.falta) return;
  // el paseo de repuesto está hoy en otro día pasado, y el ajuste de ese día lo sacaría: no se lo propone como reemplazo, porque si el
  // viajero ajusta solo este día el paseo sigue ocupado
  const prep = () => {
    armar(ROMA, 1, { 1: [...V5, 'r-foro', 'r-castel', 'w-r-aventino'], 2: ['r-sanpedro', 'r-altare', 'wd-Q34925', 'r-aranci', 'w-r-trastevere'] });
    return opts({ days: [1, 2], spare: { paseo: [{ id: 'w-r-aventino' }] } });
  };
  let o = prep(), rs = X.walkFixes([1, 2], o);
  t(rs.length === 2 && rs.every(r => r.fix.ok), '(preparación) los dos días se pasan y los dos tienen ajuste', rs.map(r => r.fix));
  if (rs.length !== 2 || !rs.every(r => r.fix.ok)) return;
  t(!rs[1].fix.steps.some(p => p.kind === 'swap' && p.in.id === 'w-r-aventino'), 'B17: no propone como reemplazo un paseo que hoy está en otro día del viaje', rs[1].fix);
  const solo2 = X.applyWalkFix(2, rs[1].fix.steps, o);
  t(solo2.ok && X.walkOver(2) === null && !!de('w-r-aventino', 1), 'B17: ajustar solo el segundo día se puede hacer (y el primero queda como estaba)', solo2);
  o = prep(); rs = X.walkFixes([1, 2], o);
  const dos = rs.map(r => X.applyWalkFix(r.d, r.fix.steps, o));
  t(dos.every(x => x.ok) && X.walkOver(1) === null && X.walkOver(2) === null, 'B17: y ajustar los dos, también', dos);
  o = prep(); rs = X.walkFixes([1, 2], o);
  const solo1 = X.applyWalkFix(1, rs[0].fix.steps, o);
  t(solo1.ok && X.walkOver(1) === null && !!de('w-r-trastevere', 2), 'B17: y ajustar solo el primero, también', solo1);
});
await safe('B18 el piso al pasar de día', () => {
  if (X.falta) return;
  // (control) con 4 visitas el paseo se pasa al otro día, que lo recibe sin pasarse
  armar(ROMA, 1, { 1: ['r-trevi', 'r-navona', 'r-espana', 'w-r-centro'], 2: ['r-sanpedro'] });
  let [r] = X.walkFixes([1, 2], opts());
  t(!!r && r.fix.ok && tipos(r.fix) === 'move' && r.fix.steps[0].to === 2, '(control) con 4 visitas, el paseo se pasa al otro día', r && r.fix);
  // con 3 visitas (el paseo cuenta), pasarlo dejaría el día con 2: no se pasa, aunque el otro día lo recibiría
  armar(ROMA, 1, { 1: ['r-trevi', 'r-navona', 'w-r-centro'], 2: ['r-sanpedro'] });
  const antes = foto(); [r] = X.walkFixes([1, 2], opts());
  t(!!r && r.fix.ok === false && r.fix.why === 'piso' && foto() === antes, 'B18: con 3 visitas el paseo tampoco se pasa a otro día: solo se avisa («piso»)', r && [r.over.total, r.fix]);
});
await safe('B19 el ajuste no desarregla el otro día', () => {
  if (X.falta) return;
  const base = () => armar(ROMA, 1, { 1: [...V5, { id: 'w-r-gianicolo', pause: { m: 45 } }], 2: ['r-sanpedro', 'r-altare'] });
  base();
  let [r] = X.walkFixes([1, 2], opts());
  t(!!r && r.fix.ok && tipos(r.fix) === 'move' && r.fix.steps[0].to === 2, '(control) sin «Hasta las…», el paseo (con pausa) se pasa al Día 3', r && r.fix);
  // el día que lo recibiría tiene un «Hasta las…» que hoy cumple justo: con el paseo se pasaría de esa hora
  base();
  const fin = fit.evalDay(2).sim.end;
  S.limits = { 'LR:2': Math.ceil(fin) - 60 };
  t(fit.look(2).h.over > 0, '(control) el «Hasta las…» del día se lee (una hora antes de lo que termina: se pasa)', fit.look(2).h);
  S.limits = { 'LR:2': Math.ceil(fin) + 5 };
  t(fit.look(2).h.over === 0, '(control) con el «Hasta las…» cinco minutos después de lo que termina, el día está bien', fit.look(2).h);
  const antes = foto(); [r] = X.walkFixes([1, 2], opts());
  t(!!r && r.fix.ok === false && r.fix.why === 'pausa' && foto() === antes, 'B19: no pasa el paseo a un día que con él terminaría después de su «Hasta las…»', r && r.fix);
});
await safe('B20 cerrado, excursión y caminata propia', () => {
  if (X.falta) return;
  const av = BY_ID['w-r-aventino'], gi = BY_ID['w-r-gianicolo'], cerradoAv = av.closed, cerradoGi = gi.closed;
  try {
    // el reemplazo está cerrado ese día de la semana (el Día 2 es miércoles): no se usa
    av.closed = [3];
    armar(ROMA, 1, { 1: [...V5, 'w-r-centro'] });
    let [r] = X.walkFixes([1], opts({ days: [1], spare: { paseo: [{ id: 'w-r-aventino' }] } }));
    t(!!r && r.fix.ok && tipos(r.fix) === 'drop', 'B20: un paseo cerrado ese día no se usa como reemplazo', r && r.fix);
    av.closed = cerradoAv;
    // el paseo está cerrado el día que lo recibiría (el Día 3 es jueves): no se pasa ahí
    gi.closed = [4];
    armar(ROMA, 1, { 1: [...V5, 'w-r-gianicolo'], 2: ['r-sanpedro', 'r-altare'] });
    [r] = X.walkFixes([1, 2], opts());
    t(!!r && r.fix.ok && tipos(r.fix) === 'drop', 'B20: el paseo no se pasa a un día en que está cerrado', r && r.fix);
  } finally { av.closed = cerradoAv; gi.closed = cerradoGi; }
  // un día con una excursión no recibe el paseo
  const exc = D.cityItems('roma').filter(i => i.cat === 'excursion').sort((a, b) => a.visit - b.visit)[0];
  t(!!exc, '(control) Roma tiene excursiones', exc && exc.id);
  if (exc) {
    armar(ROMA, 1, { 1: [...V5, 'w-r-gianicolo'], 2: [exc.id] });
    const [r] = X.walkFixes([1, 2], opts());
    t(!!r && r.fix.ok && tipos(r.fix) === 'drop', 'B20: el paseo no se pasa a un día de excursión', r && r.fix);
  }
  // una caminata del viajero no se usa como reemplazo, aunque venga en la lista
  armar(ROMA, 1, { 1: [...V5, 'w-r-centro'] });
  S.customWalks = [{ id: 'cw-2', from: 'r-trevi', to: 'r-panteon' }]; D.registerCustomWalk(S.customWalks[0]);
  try {
    t(BY_ID['cw-2'].km > 0 && BY_ID['cw-2'].km < BY_ID['w-r-centro'].km, '(control) la caminata propia es más corta que el paseo', BY_ID['cw-2'].km);
    const [r] = X.walkFixes([1], opts({ days: [1], spare: { paseo: [{ id: 'cw-2' }] } }));
    t(!!r && r.fix.ok && tipos(r.fix) === 'drop', 'B20: una caminata del viajero no se usa como reemplazo', r && r.fix);
  } finally { D.unregisterCustomWalk('cw-2'); }
  // el mismo paseo ya está en el otro día (ahí lo había puesto el viajero): no se lo pasa a ese día
  armar(ROMA, 1, { 1: [...V5, 'r-foro', 'r-castel', 'w-r-aventino'], 2: ['w-r-aventino'] });
  const o = opts(); o.made = o.made.filter(e => e.day === 1);
  const [r] = X.walkFixes([1], o);
  t(!!r && r.fix.ok && tipos(r.fix) === 'drop', 'B20: el paseo no se pasa a un día que ya lo tiene', r && [r.over.total, r.fix]);
});

// Lo que marcó la segunda ronda de la revisión independiente (25/12/2026)
await safe('B21 el día que se cambia de ciudad, con las dos jornadas pasadas', () => {
  if (X.falta) return;
  // La jornada de Florencia empieza cuando termina la de Roma: si el ajuste de Roma se hace o no, cambian sus horarios. Lo que la ventana
  // muestra para cada jornada tiene que poder hacerse, y dar el total mostrado, se ajuste o no la otra.
  const CAMBIO3 = () => ({ trip: { city: 'roma', days: 0, start: '2027-01-19', legs: [leg('LR', 'roma', '2027-01-19', '2027-01-20'), leg('LF', 'florencia', '2027-01-20', '2027-01-22')] } });
  const prep = () => {
    armar(CAMBIO3, 1, { 1: ['wd-Q5786', 'wd-Q625149', { id: 'wd-Q83425', pause: { m: 45 } }, 'r-doria', 'w-r-antigua', 'w-r-vaticano'],
      2: ['wd-Q191739', 'wd-Q51252', 'wd-Q29286', 'w-florencia-duomo-pitti', 'w-florencia-san-lorenzo-annunziata'], 3: ['wd-Q2418618', { id: 'w-florencia-san-miniato', pause: { m: 45 } }] });
    // v58.67: la jornada de Florencia tenía otros dos lugares ('wd-Q913058' y 'wd-Q13453137'). Con el orden nuevo del día (un paseo ya no se corta
    // para ir a un lugar y volver: optimizer.sinIdaYVuelta) esa jornada camina menos y sacar un paseo pasó a valer con y sin el ajuste de Roma,
    // así que dejó de mostrar este caso (comprobado: sin ese repaso seguía dando «cambio-ciudad»). Con estos lugares el caso se da de nuevo, y
    // no depende de la pausa de la jornada de Roma (da lo mismo con 0, 30, 45 y 60 minutos).
    // v58.56: este caso está armado con los minutos de los tramos en transporte público (con ellos, sacar un paseo de la segunda jornada vale o no
    // según se ajuste la primera). Desde la 58.56 el nivel 1 sin elegir va en taxi, que tarda otros minutos y deja a esta jornada sin ningún
    // ajuste posible («no-alcanza»): se fija «transporte público» para seguir probando lo mismo que antes.
    S.prefs = { ...S.prefs, move: 'publico' };
    return opts();
  };
  // v58.69: el caso está armado con el horario y los minutos que tenía el Palacio Pitti (10 a 18, 90 min). Desde esta versión toma el horario de la Galería Palatina, que es
  // lo que se visita adentro (8:15 a 18:30), y dura 2 horas: así el día de Florencia empieza por el Pitti o es más largo, el orden cambia y el caso no se da (comprobado: es
  // lo único que cambió en las tres jornadas). Acá se le dejan los de antes para seguir probando lo mismo, y al final se le devuelven los suyos.
  const pitti = BY_ID['wd-Q29286'], suyo = [pitti.open, pitti.close, pitti.visit]; [pitti.open, pitti.close, pitti.visit] = ['10:00', '18:00', 90];
  let o = prep(); const J = trip.journeys(), r0 = X.walkFixes(o.days, o);
  t(J[1].date === J[2].date && r0.some(r => r.d === 1 && r.fix.ok) && r0.some(r => r.d === 2), '(preparación) el 20/01 tiene dos jornadas, las dos pasadas, y la de Roma tiene ajuste', r0.map(r => [r.d, r.over.total, r.fix]));
  const j2 = r0.find(r => r.d === 2);
  t(!!j2 && j2.fix.ok === false && j2.fix.why === 'cambio-ciudad', 'B21: acá no hay un ajuste de la segunda jornada que valga con y sin el de la primera: no se propone y dice por qué («cambio-ciudad»)', j2 && j2.fix);
  for (const sel of [[2], [1], [1, 2]]) {
    o = prep(); const rs = X.walkFixes(o.days, o).filter(r => sel.includes(r.d) && r.fix.ok);
    const ap = rs.map(r => [r.d, r.fix.total, X.applyWalkFix(r.d, r.fix.steps, o)]);
    t(ap.every(([, total, a]) => a.ok && a.total === total), `B21: ajustando ${sel.length === 2 ? 'las dos jornadas' : 'solo la jornada ' + sel[0]}, lo mostrado se puede hacer y queda en el total mostrado`, ap);
  }
  [pitti.open, pitti.close, pitti.visit] = suyo;
  // cuando el ajuste de la segunda vale igual con y sin el de la primera, las dos jornadas lo tienen
  const simple = () => { armar(CAMBIO3, 1, { 1: ['r-trevi', 'r-navona', 'r-espana', 'w-r-villa'], 2: ['wd-Q191739', 'wd-Q51252', 'wd-Q271928', 'wd-Q179900', 'w-florencia-san-miniato'] }); return opts(); };
  o = simple(); const rs2 = X.walkFixes(o.days, o);
  t(rs2.length === 2 && rs2.every(r => r.fix.ok), 'B21: si el ajuste de la segunda jornada no depende del de la primera, las dos tienen ajuste', rs2.map(r => [r.d, r.over.total, r.fix]));
  for (const sel of [[2], [1, 2]]) {
    o = simple(); const ap = X.walkFixes(o.days, o).filter(r => sel.includes(r.d) && r.fix.ok).map(r => [r.d, r.fix.total, X.applyWalkFix(r.d, r.fix.steps, o)]);
    t(ap.length === sel.length && ap.every(([, total, a]) => a.ok && a.total === total), `B21: y se pueden hacer ${sel.length === 2 ? 'las dos' : 'solo la segunda'}, con el total mostrado`, ap);
  }
  // a una jornada que comparte fecha con otra no se le pasa un paseo de otro día (sus horarios dependen de la otra jornada)
  armar(CAMBIO3, 1, { 2: ['wd-Q191739'], 3: ['wd-Q51252', 'wd-Q271928', 'wd-Q179900', 'wd-Q913058', 'wd-Q13453137', 'w-florencia-san-miniato'] });
  const [m] = X.walkFixes([3], opts());
  t(!!m && m.fix.ok && !m.fix.steps.some(p => p.kind === 'move' && p.to === 2), 'B21: el paseo de otro día no se pasa a la jornada del día de cambio de ciudad', m && [m.over.total, m.fix]);
});
await safe('B23 el total mostrado vale se ajuste o no la otra jornada', () => {
  if (X.falta) return;
  // Caso encontrado con viajes al azar (25/12/2026): el 21/01 tiene la última jornada de Roma y la primera de Florencia, las dos pasadas. Si el
  // ajuste de Florencia se calculara sin mirar el de Roma, al hacer los dos el día de Florencia quedaba en 1,5 km y la ventana decía 1,4.
  const P = { pause: { m: 45 } };
  const base = () => ({ trip: { city: 'roma', days: 0, start: '2027-01-19', legs: [leg('LR', 'roma', '2027-01-19', '2027-01-21'), leg('LF', 'florencia', '2027-01-21', '2027-01-22')] } });
  const prep = () => {
    armar(base, 1, { 0: [{ id: 'r-trevi', ...P }, { id: 'r-doriapark', ...P }], 1: ['wd-Q231699', 'wd-Q145093'], 2: ['wd-Q723887', 'wd-Q83425', 'r-altare', 'w-r-centro', 'w-r-gianicolo'],
      3: ['wd-Q51252', 'wd-Q388448', 'wd-Q844337', 'wd-Q860816', 'wd-Q600355', 'wd-Q849846', 'w-florencia-san-lorenzo-annunziata'], 4: [{ id: 'wd-Q923702', ...P }, 'wd-Q1200696'] });
    S.limits = { 'LR:0': 1186 };
    return opts();
  };
  let o = prep(); const J = trip.journeys(), r0 = X.walkFixes(o.days, o);
  t(J[2].date === J[3].date && [2, 3].every(d => r0.some(r => r.d === d)) && r0.some(r => r.d === 2 && r.fix.ok), '(preparación) el 21/01 tiene dos jornadas, las dos pasadas, y la de Roma tiene ajuste', r0.map(r => [r.d, r.over.total, r.fix]));
  for (const sel of [[3], [2], [2, 3]]) {
    o = prep(); const ap = X.walkFixes(o.days, o).filter(r => sel.includes(r.d) && r.fix.ok).map(r => [r.d, r.fix.total, X.applyWalkFix(r.d, r.fix.steps, o)]);
    t(ap.every(([, total, a]) => a.ok && a.total === total), `B23: ajustando ${sel.length === 2 ? 'las dos jornadas' : 'solo la jornada ' + sel[0]}, cada día queda en el total que mostró la ventana`, ap);
  }
});
await safe('B24 un día recibe a lo sumo un paseo de otro', () => {
  if (X.falta) return;
  // dos días pasados cuyos paseos (con pausa: solo se pueden pasar) entrarían, cada uno por separado, en el mismo día; los dos juntos no
  const P = { pause: { m: 45 } };
  const prep = () => { armar(ROMA, 1, { 1: [...V5, { id: 'w-r-gianicolo', ...P }], 2: ['r-sanpedro', 'r-altare', 'wd-Q34925', 'r-aranci', 'r-foro', 'r-bocca', { id: 'w-r-aventino', ...P }], 3: ['r-castel'] }); return opts(); };
  let o = prep(); const rs = X.walkFixes(o.days, o);
  t(rs.length === 2 && rs[0].fix.ok && tipos(rs[0].fix) === 'move' && rs[0].fix.steps[0].to === 3, '(preparación) el paseo del primer día pasado se pasa al Día 4', rs.map(r => [r.d, r.over.total, r.fix]));
  t(rs.length === 2 && !(rs[1].fix.ok && rs[1].fix.steps.some(p => p.kind === 'move' && p.to === 3)), 'B24: al segundo día pasado no se le propone pasar su paseo a ese mismo día', rs[1] && rs[1].fix);
  const ap = rs.filter(r => r.fix.ok).map(r => X.applyWalkFix(r.d, r.fix.steps, o));
  t(ap.length >= 1 && ap.every(a => a.ok) && X.walkOver(3) === null, 'B24: todo lo que se mostró se puede hacer junto, y el día que recibe no queda pasado', ap);
  // (control) solo, el paseo del segundo día sí entraría en ese día: lo que lo impide es que ya está ofrecido al primero
  prep(); S.assign = S.assign.filter(e => e.day !== 1); o = opts();
  const [solo] = X.walkFixes(o.days, o);
  t(!!solo && solo.d === 2 && solo.fix.ok && tipos(solo.fix) === 'move' && solo.fix.steps[0].to === 3, '(control) sin el otro día pasado, ese paseo sí se pasa al Día 4', solo && solo.fix);
});
await safe('B22 sacar o pasar el paseo no desarregla su propio día', () => {
  if (X.falta) return;
  const P = { pause: { m: 45 } };
  // sin el paseo, el orden del día cambia y una visita quedaría fuera de su horario: no se pasa (y con pausa, tampoco se saca)
  armar(ROMA, 1, { 0: ['r-foro', 'wd-Q194103', 'r-bocca'], 1: [{ id: 'r-sanpedro', ...P }, 'r-maxxi', 'wd-Q200642', 'r-pincio', 'r-trevi', { id: 'w-r-trastevere', ...P }],
    2: ['r-coliseo', 'r-doria', { id: 'w-r-gianicolo', ...P }], 3: ['r-circomax'] });
  t(fit.look(1).h.n === 0, '(control) el día está bien de horarios antes del ajuste', fit.look(1).h);
  let antes = foto(), [r] = X.walkFixes([1], opts());
  t(!!r && r.fix.ok === false && r.fix.why === 'pausa' && foto() === antes, 'B22: no pasa el paseo a otro día si eso deja una visita de su día fuera de horario', r && r.fix);
  armar(ROMA, 1, { 0: [{ id: 'wd-Q211295', ...P }, 'r-vaticanos', 'r-massimo', 'r-altare', 'r-trevi', 'w-r-vaticano'] });
  t(fit.look(0).h.n === 0, '(control) el día está bien de horarios antes del ajuste', fit.look(0).h);
  antes = foto(); [r] = X.walkFixes([0], opts());
  t(!!r && r.fix.ok === false && r.fix.why === 'no-alcanza' && foto() === antes, 'B22: no saca el paseo si eso deja una visita de su día fuera de horario', r && r.fix);
});

// =====================================================================================================================
// N · la nota del tramo
// =====================================================================================================================
await safe('N', () => {
  t(typeof cam.porTopeDeTramo === 'function', 'N: existe porTopeDeTramo en src/lib/caminata.js');
  if (typeof cam.porTopeDeTramo !== 'function') return;
  const f = cam.porTopeDeTramo, base = { mode: 'transit', km: 0.5, walkMin: 6, transitMin: 9 };
  t(f(base) === true, 'N: va en transporte, a pie se llega antes y nadie lo fijó: es por el tope por tramo', f(base));
  t(f({ ...base, walkMin: 9 }) === true && f({ ...base, walkMin: 10 }) === false, 'N: también si a pie se tarda lo mismo; no si el transporte llega antes');
  t(f({ ...base, forced: true }) === false && f({ ...base, capped: true }) === false, 'N: no si lo fijó el viajero ni si lo pasó a transporte el máximo del día (esos ya tienen su nota)');
  t(f({ ...base, mode: 'walk' }) === false && f({ ...base, mode: 'train' }) === false && f({ ...base, boat: true }) === false && f({ ...base, exc: { min: 30 } }) === false, 'N: no en un tramo a pie, en tren, en barco ni de una excursión');
  t(f(null) === false && f(undefined) === false && f({ mode: 'transit' }) === false, 'N: sin datos del tramo, no');
  // v58.56: un tramo en taxi lleva la misma nota, comparando con lo que tarda el taxi (no el transporte público)
  t(f({ mode: 'taxi', km: 0.5, walkMin: 6, transitMin: 9, min: 8 }) === true && f({ mode: 'taxi', km: 0.5, walkMin: 8, transitMin: 9, min: 8 }) === true, 'N (58.56): en taxi, si a pie se llega antes o igual que en taxi, es por el tope por tramo');
  t(f({ mode: 'taxi', km: 1.2, walkMin: 10, transitMin: 13, min: 9 }) === false, 'N (58.56): en taxi, no si el taxi llega antes (aunque el transporte público tardaría más que ir a pie)', f({ mode: 'taxi', km: 1.2, walkMin: 10, transitMin: 13, min: 9 }));
  t(f({ mode: 'taxi', km: 0.5, walkMin: 6, transitMin: 9, min: 8, forced: true }) === false && f({ mode: 'taxi', km: 0.5, walkMin: 6, transitMin: 9, min: 8, capped: true }) === false, 'N (58.56): en taxi, tampoco si lo fijó el viajero o lo pasó el máximo del día');
  // con el motor de verdad: Roma, nivel 1 (tramos de hasta 300 m). Un día dentro del máximo, con tramos de 320 m a 1,4 km en transporte
  armar(ROMA, 1, { 1: [...V5, 'w-r-aventino'] });
  const legs = l => [...l.sim.steps.map(s => s.leg), l.sim.back].filter(Boolean);
  const n1 = legs(fit.evalDay(1));
  // v58.56: sin elegir cómo moverse, el nivel 1 va en taxi; se mira con taxi (lo de ahora) y con «transporte público» elegido (lo de antes)
  t(n1.some(l => l.mode === 'taxi') && !n1.some(l => l.mode === 'transit'), 'N (58.56): (control) nivel 1 sin elegir: lo que no se camina va en taxi', n1.map(l => l.mode));
  const enTaxi = n1.filter(l => l.mode === 'taxi' && !l.capped && l.walkMin <= l.min);
  t(enTaxi.length >= 1 && enTaxi.every(f) && n1.filter(l => !enTaxi.includes(l)).every(l => !f(l)), 'N (58.56): en el nivel 1, los tramos que el tope manda a taxi aunque a pie se llegue igual o antes llevan la nota, y solo esos', n1.map(l => [l.mode, +l.km.toFixed(2), l.walkMin, l.min, !!l.capped]));
  S.prefs = { ...S.prefs, move: 'publico' };
  const n1p = legs(fit.evalDay(1));
  const cortos = n1p.filter(l => l.mode === 'transit' && !l.capped && l.walkMin <= l.transitMin);
  t(cortos.length >= 1 && cortos.every(f) && n1p.filter(l => !cortos.includes(l)).every(l => !f(l)), 'N: en el nivel 1, los tramos que el tope manda a transporte aunque a pie se llegue igual o antes llevan la nota, y solo esos', n1p.map(l => [l.mode, +l.km.toFixed(2), l.walkMin, l.transitMin, !!l.capped]));
  armar(ROMA, 6, { 1: [...V5, 'w-r-aventino'] });
  const n6 = legs(fit.evalDay(1));
  t(n6.some(l => l.mode === 'walk') && n6.every(l => !f(l) || l.km > 2), 'N: en el nivel 6 (tramos de hasta 2 km) esos mismos tramos se caminan y no hay nota', n6.map(l => [l.mode, +l.km.toFixed(2), l.walkMin, l.transitMin]));
});

done();
