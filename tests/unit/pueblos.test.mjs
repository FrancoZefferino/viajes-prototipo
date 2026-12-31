// v58.60 · Pueblos (definido con Franco el 28/12/2026)
//   · Un pueblo: hasta 20.000 habitantes y el núcleo de lugares en 1,5 km o menos. Su paseo principal es el que pasa (a 150 m o menos) por más
//     lugares, y es obligatorio solo si pasa por 4 o más. La regla se calcula igual para todas las ciudades (scripts/pueblos/); lo que no sale
//     de ella está escrito a mano, con su motivo (ajustes.mjs).
//   · En un pueblo el paseo principal entra siempre al armado, aunque «Paseos a pie» esté apagado; va en el primer día en el que entra y, ese
//     día, el paseo va antes que lo que queda fuera del pueblo. Después se puede sacar a mano. Si sobran días, quedan libres.
//   · En las demás ciudades no cambia nada.
// Primera parte: la regla (funciones puras, exactas) y los datos. Segunda parte: el armado y el orden del día de verdad, que trabajan contra el
// reloj: se comprueba la regla sobre lo que devuelven, nunca un itinerario exacto (.claude/rules/motor.md).
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
import { readFileSync } from 'node:fs';
const D = await import('../../src/data/index.js');
const { CITIES, getCity } = await import('../../src/data/cities.js');
const { projectOnPath } = await import('../../src/lib/utils.js');
const RG = await import('../../scripts/pueblos/regla.mjs');
const GEN = await import('../../scripts/pueblos/generar.mjs');
const AJ = await import('../../scripts/pueblos/ajustes.mjs');
const P = await import('../../src/lib/pueblos.js').catch(e => ({ falta: e.message }));
const { PUEBLOS } = await import('../../src/data/pueblos.js').catch(() => ({ PUEBLOS: {} }));
const { autoPlan, dayBudgetOf } = await import('../../src/lib/autoplan.js');
const { orderDay, planDay, simulate, makeBlocks, makeCtx } = await import('../../src/lib/optimizer.js');
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const leer = f => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');

// La lista que aprobó Franco el 28/12/2026 (29: Killarney quedó afuera)
const LISTA = ['akureyri', 'alberobello', 'amalfi', 'asis', 'ceskykrumlov', 'cetinje', 'gjirokaster', 'hallstatt', 'hvar', 'kotor', 'kutnahora', 'melk', 'mikonos',
  'montsaintmichel', 'piran', 'portofino', 'positano', 'rothenburg', 'rovinj', 'sangimignano', 'sanmarino', 'santorini', 'saranda', 'sighisoara', 'sorrento',
  'standrews', 'stmoritz', 'taormina', 'vaduz'];

// ---------------------------------------------------------------- 1. la regla (funciones puras)
{
  const { REGLA, esPueblo, nucleoDe, paseoPrincipal, lugaresCerca } = RG;
  t(igual(REGLA, { habMax: 20000, nucleoKm: 1.5, enlaceKm: 0.4, cercaM: 150, lugaresMin: 4 }), 'la regla: 20.000 habitantes, núcleo de 1,5 km, paseo a 150 m de 4 lugares o más', REGLA);
  t(esPueblo({ hab: 20000, nucleoKm: 1.5, lugares: 4 }).cumple, 'justo en el límite (20.000 habitantes, 1,5 km, 4 lugares) es un pueblo');
  t(!esPueblo({ hab: 20001, nucleoKm: 1, lugares: 9 }).cumple && /20001 habitantes/.test(esPueblo({ hab: 20001, nucleoKm: 1, lugares: 9 }).falta.join()), 'con 20.001 habitantes ya no, y dice por qué');
  t(!esPueblo({ hab: 500, nucleoKm: 1.51, lugares: 9 }).cumple, 'con el núcleo de más de 1,5 km, tampoco');
  t(!esPueblo({ hab: 500, nucleoKm: 0.3, lugares: 3 }).cumple, 'si el paseo pasa por menos de 4 lugares, tampoco (Grindelwald, Lauterbrunnen)');
  t(!esPueblo({ hab: null, nucleoKm: 0.3, lugares: 9 }).cumple && /no se sabe/.test(esPueblo({ hab: null, nucleoKm: 0.3, lugares: 9 }).falta.join()), 'sin el dato de habitantes no se presenta como pueblo (lo que no se sabe no se confirma)');
  // núcleo: tres lugares encadenados a 300 m y uno a 5 km
  const en = (dLat, dLng = 0) => ({ cat: 'monumento', lat: 47 + dLat / 110.57, lng: 13 + dLng / 75.9 });
  const n = nucleoDe([en(0), en(0.3), en(0.6), en(5)]);
  t(n.n === 3 && Math.abs(n.km - 0.6) < 0.01, 'el núcleo es el grupo más grande de lugares encadenados a 400 m: lo que queda lejos no lo agranda', n);
  t(nucleoDe([en(0), en(0.41)]).n === 1, 'dos lugares a 410 m no son del mismo núcleo');
  // paseo principal: el que pasa por más lugares
  const linea = (y, x0, x1) => [[47 + y / 110.57, 13 + x0 / 75.9], [47 + y / 110.57, 13 + x1 / 75.9]];
  const L = [en(0.1, 0.1), en(0.1, 0.4), en(0.1, 0.8), en(1.1, 0.2), en(1.1, 0.6)];
  const A = { id: 'w-a', km: 1, path: linea(0, 0, 1) }, B = { id: 'w-b', km: 1, path: linea(1, 0, 1) }, C = { id: 'w-c', km: 0.8, path: linea(0.02, 0, 1) };
  t(lugaresCerca(A, L) === 3 && lugaresCerca(B, L) === 2, 'un paseo «pasa por» un lugar si queda a 150 m o menos de su recorrido', [lugaresCerca(A, L), lugaresCerca(B, L)]);
  t(paseoPrincipal([B, A], L).id === 'w-a', 'el paseo principal es el que pasa por más lugares', paseoPrincipal([B, A], L));
  t(paseoPrincipal([A, C], L).id === 'w-c' && paseoPrincipal([C, A], L).id === 'w-c', 'si empatan a 150, 100 y 50 m, queda el más corto (sin depender del orden en que llegan)', paseoPrincipal([A, C], L));
  t(paseoPrincipal([], L) === null, 'una ciudad sin paseos no tiene paseo principal');
}

// ---------------------------------------------------------------- 2. los datos: la lista y el paseo de cada pueblo
t(!P.falta, 'existe src/lib/pueblos.js', P.falta);
const calc = GEN.calcular();
{
  t(igual(Object.keys(PUEBLOS).sort(), LISTA), `los pueblos son los 29 que aprobó Franco (sin Killarney)`, [Object.keys(PUEBLOS).filter(x => !LISTA.includes(x)), LISTA.filter(x => !(x in PUEBLOS))]);
  t(igual(calc.pueblos, PUEBLOS) && leer('src/data/pueblos.js') === GEN.textoDe(calc.pueblos), 'src/data/pueblos.js es lo que hoy da el generador (si cambió un paseo, el catálogo o la regla: node scripts/pueblos/generar.mjs)',
    Object.keys({ ...calc.pueblos, ...PUEBLOS }).filter(c => calc.pueblos[c] !== PUEBLOS[c]));
  t(calc.errores.length === 0, 'lo decidido a mano (ajustes.mjs) no contradice la regla', calc.errores);
  const mal = [];
  for (const [c, w] of Object.entries(PUEBLOS)) {
    const f = calc.filas.find(x => x.id === c), it = D.cityItems(c).find(x => x.id === w);
    if (!getCity(c) || !it || it.cat !== 'paseo' || !Array.isArray(it.traza)) { mal.push([c, 'el paseo no está']); continue; }
    if (!(f.paseo.n >= 4)) mal.push([c, 'pasa por ' + f.paseo.n]);
    if (!(f.nucleoKm <= 1.5)) mal.push([c, 'núcleo ' + f.nucleoKm]);
    if (!Number.isFinite(f.hab) || !/^Q\d+$/.test(GEN.POBLACION[c].q) || !/^\d{4}/.test(GEN.POBLACION[c].fecha)) mal.push([c, 'sin habitantes con su fuente']);
    if (f.hab > 20000 && !AJ.ADENTRO[c]) mal.push([c, f.hab + ' habitantes sin excepción escrita']);
  }
  t(mal.length === 0, 'cada pueblo tiene su paseo generado, que pasa por 4 lugares o más, el núcleo en 1,5 km y los habitantes con su fuente (Wikidata)', mal);
  t(igual(Object.keys(AJ.ADENTRO).sort(), ['akureyri', 'asis', 'kutnahora', 'saranda', 'sighisoara']) && igual(Object.keys(AJ.AFUERA), ['killarney']),
    'las excepciones escritas a mano: 5 que pasan los 20.000 habitantes y Killarney afuera', [Object.keys(AJ.ADENTRO), Object.keys(AJ.AFUERA)]);
  t([...Object.values(AJ.ADENTRO), ...Object.values(AJ.AFUERA)].every(m => String(m).length >= 40 && /Franco/.test(m) && /28\/12\/2026/.test(m)), 'cada excepción dice por qué, quién la decidió y cuándo');
  t(calc.sinDato.length === 0, 'toda ciudad con forma de pueblo (núcleo en 1,5 km y paseo por 4 lugares o más) tiene los habitantes cargados: la regla se pudo calcular para todas', calc.sinDato);
  const cumplenYNo = calc.filas.filter(f => f.cumple && !f.es).map(f => f.id);
  t(igual(cumplenYNo, ['killarney']), 'ninguna ciudad que cumple la regla quedó afuera sin estar escrita en ajustes.mjs', cumplenYNo);
  if (!P.falta) {
    t(P.paseoDePueblo('hallstatt') === 'w-hallstatt-orilla-del-lago' && P.esPueblo('melk'), 'paseoDePueblo: Hallstatt → su paseo junto al lago');
    t(P.paseoDePueblo('paris') === null && P.paseoDePueblo('killarney') === null && P.paseoDePueblo('grindelwald') === null && !P.esPueblo('roma'), 'París, Killarney y Grindelwald no son pueblos');
    t(P.paseoDePueblo(undefined) === null && P.paseoDePueblo(null) === null && P.paseoDePueblo('constructor') === null && P.paseoDePueblo('toString') === null, 'paseoDePueblo no se confunde con un dato raro');
  }
  // Hallstatt (catálogo, v58.60): la mina de sal estaba dos veces y faltaba el mirador
  const H = D.cityItems('hallstatt');
  t(!H.some(x => x.id === 'wd-Q27952749') && H.some(x => x.id === 'wd-osmn4766732678'), 'Hallstatt: la mina de sal quedó una sola vez (la de la estación del funicular, que trae el horario)');
  const m = H.find(x => x.id === 'wd-osmn7570123878');
  t(m && m.cat === 'monumento' && /Welterbe/.test(m.name) && m.price === 0 && m.est.includes('h') && !m.est.includes('p'), 'Hallstatt: se sumó el mirador Welterbe-Blick, gratis (dato de OpenStreetMap) y con el horario marcado como estimado', m && [m.name, m.est]);
  t(!H.some(x => /Beinhaus|osario/i.test(x.name)), 'Hallstatt: el osario no está (no vino en lo descargado: lo que no se puede confirmar no entra)');
}

// ---------------------------------------------------------------- 3. el armado: el paseo del pueblo entra siempre y va el primer día
const fecha = i => new Date(Date.UTC(2027, 2, 1 + i)).toISOString().slice(0, 10);   // el 1/3/2027 es lunes
const PER = { monumento: 3, museo: 2, parque: 1, tienda: 0, excursion: 0, paseo: 0 };
// desde: cuántos días después del lunes 1/3/2027 empieza (2 = miércoles). Con `fijo` se le pasa al armado el paseo del pueblo, como hace la pantalla.
const arma = (city, days, { perDay, desde = 2, fijo = true, maxMs = 900, ...resto } = {}) => {
  D.setCityData(city);
  const c = getCity(city), dates = [...Array(days).keys()].map(i => fecha(desde + i)), W = PUEBLOS[city] || null;
  const r = autoPlan({ slots: [], start: dates[0], dates, days, perDay: { ...PER, ...(perDay || {}) }, pace: 'normal', hotel: null, maxMs, slack: true,
    center: { lat: c.center[1], lng: c.center[0] }, ...(fijo && W ? { paseoFijo: fijo === true ? W : fijo } : {}), ...resto });
  return { r, city, W, dates, dias: dates.map((_, d) => r.assign.filter(a => a.day === d).map(a => a.id)), paseos: r.assign.filter(a => D.BY_ID[a.id] && D.BY_ID[a.id].cat === 'paseo') };
};
const cerrado = (id, iso) => { const it = D.BY_ID[id], dt = new Date(iso + 'T12:00:00'); return it.closed.includes(dt.getDay()) || !!(it.months && !it.months.includes(dt.getMonth() + 1)); };
const sufijo = (free, days) => igual([...free].sort((a, b) => a - b), [...Array(days).keys()].slice(days - free.length));   // ¿los libres son los últimos?
{
  // los 29 pueblos, 2 días, sin pedir paseos: el paseo principal está una sola vez y en el primer día
  const mal = [], otros = [], cierres = [], libres = [];
  const dia1 = {};
  for (const city of LISTA) {
    const p = arma(city, 2);
    const suyo = p.paseos.filter(a => a.id === p.W);
    if (suyo.length !== 1 || suyo[0].day !== 0) mal.push([city, suyo.map(a => a.day)]);
    if (p.paseos.length !== suyo.length) otros.push([city, p.paseos.map(a => a.id)]);
    if (p.r.assign.some(a => cerrado(a.id, p.dates[a.day]))) cierres.push(city);
    if (p.r.free.includes(0) || !sufijo(p.r.free, 2)) libres.push([city, p.r.free]);
    dia1[city] = p.dias[0];
  }
  t(mal.length === 0, 'en los 29 pueblos, con «Paseos a pie» apagado, el paseo principal entra una sola vez y va el primer día', mal);
  t(otros.length === 0, '…y no entra ningún otro paseo (no se pidieron)', otros);
  t(cierres.length === 0, '…sin poner ningún lugar en un día en que cierra', cierres);
  t(libres.length === 0, '…y si sobra un día, el libre es el último (el del pueblo nunca queda libre)', libres);
  globalThis.__DIA1 = dia1;

  // control: sin el dato, el armado no elige paseos (es el dato el que lo hace entrar, no otra cosa)
  const sin = arma('hallstatt', 2, { fijo: false });
  t(sin.paseos.length === 0, '(control) sin pasarle el paseo del pueblo, el armado no suma paseos: en las ciudades que no son pueblos no cambia nada', sin.paseos);
  const H = arma('hallstatt', 2), W = H.W;
  const core = p => p.r.assign.filter(a => D.BY_ID[a.id].cat !== 'paseo').length;
  t(core(H) >= core(sin) - 1, 'Hallstatt, 2 días: sumar el paseo no cuesta más que un lugar', [core(H), core(sin)]);

  // 1 y 3 días
  for (const [city, days] of [['hallstatt', 1], ['hallstatt', 3], ['melk', 3], ['asis', 3], ['kotor', 1], ['sanmarino', 3]]) {
    const p = arma(city, days), suyo = p.paseos.filter(a => a.id === p.W);
    t(suyo.length === 1 && suyo[0].day === 0 && p.paseos.length === 1, `${city}, ${days} día(s): el paseo del pueblo va el primer día`, p.paseos);
    t(!p.r.free.includes(0) && sufijo(p.r.free, days), `${city}, ${days} día(s): los días que sobran quedan libres al final`, p.r.free);
  }
  // se puede dejar afuera de entrada («Lugares a excluir») y un dato raro no rompe nada
  t(arma('hallstatt', 2, { exclude: [W] }).paseos.length === 0, 'si la persona excluyó el paseo, no entra');
  t(arma('hallstatt', 2, { fijo: 'no-existe' }).paseos.length === 0 && arma('hallstatt', 2, { fijo: 'wd-Q16334458' }).paseos.length === 0, 'un paseo que no existe, o un lugar que no es un paseo, se ignora');
  // con paseos pedidos: una sola vez
  const con = arma('hallstatt', 2, { perDay: { paseo: 1 } });
  t(con.paseos.filter(a => a.id === W).length === 1 && con.paseos.find(a => a.id === W).day === 0, 'con «Paseos a pie» prendido, el paseo del pueblo está una sola vez y sigue primero', con.paseos);
  // una entrada con fecha en el día 2 no se mueve, y el paseo sigue en el día 1
  const tk = arma('hallstatt', 2, { tickets: [{ placeId: 'wd-Q16334458', date: fecha(3), time: '11:00' }] });
  t(tk.dias[1].includes('wd-Q16334458') && tk.dias[0].includes(W), 'una entrada con fecha no se mueve: queda en su día y el paseo va el primero', tk.dias);
  // el primer día ya está lleno con lugares de la persona: el paseo va al primer día en el que entra
  const budget = dayBudgetOf('normal'), suyos = [];
  let tm = 0;
  for (const it of D.cityItems('hallstatt').filter(x => ['monumento', 'museo', 'parque'].includes(x.cat))) { if (tm > budget - 30) break; suyos.push(it.id); tm += it.visit + 15; }
  const lleno = arma('hallstatt', 2, { slots: [{ from: 570, keep: suyos }, { from: 570, keep: [] }] });
  t(lleno.paseos.length === 1 && lleno.paseos[0].id === W && lleno.paseos[0].day === 1, 'si el primer día ya está lleno con lugares tuyos, el paseo va al primer día en el que entra', [tm, lleno.paseos]);
  const llenos = arma('hallstatt', 1, { slots: [{ from: 570, keep: suyos }] });
  t(llenos.paseos.length === 0 && llenos.r.notes.some(n => /no entró/.test(n) && n.includes(D.BY_ID[W].name)), 'si no entra en ningún día, no se fuerza y se avisa', [llenos.paseos, llenos.r.notes]);
  // ningún día de la ciudad se puede armar (todos toman una excursión): tampoco se fuerza, y se avisa
  {
    const exc = D.cityItems('hallstatt').find(x => x.cat === 'excursion');
    if (exc) {
      const r = arma('hallstatt', 1, { excursions: [exc.id], perDay: { excursion: 1 } });
      t(r.paseos.length === 0 ? r.r.notes.some(n => /no entró/.test(n) && n.includes(D.BY_ID[W].name)) : r.paseos.length === 1, 'si el único día se va en una excursión, el paseo no se fuerza y se avisa', [r.paseos, r.r.notes]);
    }
  }
  // ningún día de la ciudad tiene horario para armar (cada uno con menos de 75 minutos): no se arma nada, y del paseo se avisa
  {
    const r = arma('hallstatt', 2, { slots: [{ from: 18 * 60, until: 18 * 60 + 30, keep: [] }, { from: 18 * 60, until: 18 * 60 + 30, keep: [] }] });
    t(r.r.assign.length === 0 && r.r.notes.some(n => /no entró/.test(n) && n.includes(D.BY_ID[W].name)), 'si ningún día tiene horario para armar, el paseo del pueblo no entra y se avisa', [r.r.assign.length, r.r.notes]);
    const sin = arma('hallstatt', 2, { fijo: false, slots: [{ from: 18 * 60, until: 18 * 60 + 30, keep: [] }, { from: 18 * 60, until: 18 * 60 + 30, keep: [] }] });
    t(sin.r.notes.every(n => !/no entró/.test(n)), '…y sin paseo fijo ese aviso no aparece', sin.r.notes);
  }
  // el primer día arranca tarde (llegada): el paseo entra igual si hay rato
  const tarde = arma('hallstatt', 2, { slots: [{ from: 16 * 60, keep: [] }, { from: 570, keep: [] }] });
  t(tarde.paseos.length === 1 && tarde.paseos[0].day === 0, 'el día de llegada (desde las 16:00) tiene rato para el paseo: va ese día', tarde.paseos);
}

// ---------------------------------------------------------------- 4. el orden del día: primero el paseo, después lo que queda fuera del pueblo
const raiz = id => (D.BY_ID[id] && D.BY_ID[id].parent) || id;
const CERCA = P.CERCA_PUEBLO_KM;
// ¿El día empieza por el paseo? Antes de su primer tramo solo puede haber lugares del paseo (a 150 m o menos de su recorrido)
const lineaDe = W => D.BY_ID[W].traza || D.BY_ID[W].path;
const antesDelPaseo = (orden, W) => { const k = orden.findIndex(id => raiz(id) === W); return k < 0 ? null : orden.slice(0, k).filter(id => projectOnPath(lineaDe(W), D.BY_ID[id]).dist > CERCA + 1e-9); };
const ctxDe = (city, iso, extra = {}) => { const dt = new Date(iso + 'T12:00:00'); return { fixed: {}, outside: {}, after: {}, pause: {}, tour: {}, limitMax: null, dayFrom: null, wd: dt.getDay(), month: dt.getMonth() + 1, hotel: null, city, profile: {}, prefs: {}, startMin: 0, endMax: null, trf: {}, cut: null, ...extra }; };
// Los problemas de horario de un día, medidos acá con los horarios de cada paso (no con la cuenta del motor): por lugar, cuántos minutos se
// llega tarde a su hora fija y cuántos minutos termina la visita después de su cierre; más lo que el día pasa de «Hasta las…» y del traslado.
const medirDia = s => {
  const tarde = {}, cierre = {};
  for (const x of s.steps) {
    const k = raiz(x.id);
    if (x.fixed != null && x.arrive > x.fixed) tarde[k] = Math.max(tarde[k] || 0, x.arrive - x.fixed);
    if (!x.outside && x.end > x.close) cierre[k] = Math.max(cierre[k] || 0, x.end - x.close);
  }
  return { tarde, cierre, limite: s.overLimit || 0, traslado: s.overTransfer || 0, corte: s.cut ? Math.max(0, s.end - s.cut.e) : 0, fin: s.end };
};
const problemas = s => { const m = medirDia(s); return Object.keys(m.tarde).length + Object.keys(m.cierre).length + (m.limite > 0 ? 1 : 0) + (m.traslado > 0 ? 1 : 0); };
// ¿En qué empeora el día `a` respecto del `b`? Lista vacía = en nada: ningún lugar llega más tarde a su hora fija ni pasa más su cierre, el día
// no pasa más de «Hasta las…» ni de la hora del traslado, y no termina más de 45 minutos después.
const empeora = (a, b) => {
  const A = medirDia(a), B = medirDia(b), out = [], n = id => D.BY_ID[id].name;
  for (const [k, v] of Object.entries(A.tarde)) if (v > (B.tarde[k] || 0) + 0.01) out.push(`llega ${Math.round(v)} min tarde a «${n(k)}» (con el orden libre, ${Math.round(B.tarde[k] || 0)})`);
  for (const [k, v] of Object.entries(A.cierre)) if (v > (B.cierre[k] || 0) + 0.01) out.push(`«${n(k)}» termina ${Math.round(v)} min después de su cierre (con el orden libre, ${Math.round(B.cierre[k] || 0)})`);
  if (A.limite > B.limite + 0.01) out.push(`pasa «Hasta las…» por ${Math.round(A.limite)} min (con el orden libre, ${Math.round(B.limite)})`);
  if (A.traslado > B.traslado + 0.01) out.push(`pasa la hora del traslado por ${Math.round(A.traslado)} min (con el orden libre, ${Math.round(B.traslado)})`);
  if (A.corte > B.corte + 0.01) out.push(`pasa la hora de terminar del día cortado por ${Math.round(A.corte)} min (con el orden libre, ${Math.round(B.corte)})`);
  if (A.fin > B.fin + 45 + 0.01) out.push(`termina ${Math.round(A.fin - B.fin)} min después`);
  return out;
};
{
  t(CERCA === 0.15, 'un lugar «es del paseo» si queda a 150 m o menos de su recorrido (la misma medida de la regla)', CERCA);
  // el primer día que armó el planificador en cada pueblo
  const mal = [], peor = [], libres = [];
  for (const city of LISTA) {
    D.setCityData(city);
    const ids = globalThis.__DIA1[city], W = PUEBLOS[city], ctx = ctxDe(city, fecha(2));
    if (!ids || !ids.includes(W)) { mal.push([city, 'el primer día no tiene el paseo']); continue; }
    const o = orderDay(ids, ctx), libre = orderDay(ids, { ...ctx, sinPueblo: true });
    const s = simulate(o, ctx), sl = simulate(libre, ctx), antes = antesDelPaseo(o, W);
    if (empeora(s, sl).length) peor.push([city, ...empeora(s, sl)]);
    if (antes === null) mal.push([city, 'el orden perdió el paseo']);
    else if (antes.length) (igual(o, libre) ? libres : mal).push([city, antes.map(id => D.BY_ID[id].name)]);
  }
  t(peor.length === 0, 'empezar por el paseo no empeora el horario de ningún lugar ni alarga el día más de 45 minutos respecto del orden libre', peor);
  t(mal.length === 0, 'en el día del pueblo, antes del paseo solo hay lugares del paseo (a 150 m o menos): lo de afuera va después', mal);
  // donde empezar por el paseo era peor (un lugar fuera de horario o el día 45 min más largo) queda el orden de siempre: tiene que ser la excepción
  t(libres.length <= 3, `el orden de siempre queda solo como excepción (${libres.length} de ${LISTA.length} pueblos)`, libres);

  // Hallstatt: el pueblo completo y después la subida (la mina, la torre y el mirador de arriba)
  D.setCityData('hallstatt');
  const W = PUEBLOS.hallstatt, MINA = 'wd-osmn4766732678', TORRE = 'wd-Q2174349', MIRADOR = 'wd-osmn7570123878', YAC = 'wd-Q14544359';
  const delPueblo = ['wd-osmn8754248059', 'wd-Q16334458', 'wd-osmn1493026407', 'wd-Q19796924', 'wd-Q14546973'], AFUERA = [MINA, TORRE, MIRADOR];
  const ids = [...AFUERA, ...delPueblo, W], ctx = ctxDe('hallstatt', fecha(2));
  const o = orderDay(ids, ctx), nombres = o.map(id => D.BY_ID[id].name);
  const k0 = o.findIndex(id => raiz(id) === W), k1 = o.length - 1 - [...o].reverse().findIndex(id => raiz(id) === W);
  t(igual(antesDelPaseo(o, W), []), 'Hallstatt: el día arranca por el paseo del pueblo (no por la mina ni por el mirador de arriba)', nombres);
  t(AFUERA.every(id => o.indexOf(id) > k1), 'Hallstatt: la mina, la torre y el mirador de arriba van después de terminar el paseo', nombres);
  t(delPueblo.every(id => o.indexOf(id) < Math.min(...AFUERA.map(x => o.indexOf(x)))), 'Hallstatt: los lugares del pueblo se visitan antes que los de afuera', nombres);
  t(k0 >= 0 && igual([...o].sort(), [...new Set(o)].sort()) && ids.every(id => o.some(x => raiz(x) === id)), 'el orden tiene todo lo del día, una sola vez', nombres);
  t(problemas(simulate(o, ctx)) === 0, '…y nada queda fuera de horario', simulate(o, ctx).steps.filter(x => x.late || x.lateClose).map(x => x.it.name));
  {
    const libre = orderDay(ids, { ...ctx, sinPueblo: true }), al = antesDelPaseo(libre, W);
    t(al && al.length > 0, '(control) sin la regla ese día arrancaba por lo de afuera: es la regla la que lo cambia', libre.map(id => D.BY_ID[id].name));
    t(simulate(o, ctx).end <= simulate(libre, ctx).end + 45, '…y el día no termina más de 45 minutos después', [simulate(o, ctx).end, simulate(libre, ctx).end]);
  }
  // el planDay de siempre (con memoria) devuelve lo mismo
  t(igual(planDay(ids, ctx), o), 'planDay (lo que usa la pantalla) da ese mismo orden');
  // un día demasiado cargado (con el yacimiento, que cierra a las 17): empezar por el paseo dejaría un lugar fuera de horario → queda el orden de siempre.
  // v58.61: desde que a lo de arriba se sube en el funicular (con su espera y su viaje, no «10 minutos a pie»), el día con el yacimiento y la torre
  // ya no entra en horario en ningún orden. El caso se arma sin la torre: empezando por el paseo se llega al yacimiento después de su cierre;
  // subiendo primero entra todo. Tiene que quedar ese orden (el de siempre), y no el que arranca por el paseo.
  const cargado = [...ids.filter(id => id !== TORRE), YAC], oc = orderDay(cargado, ctx), sc = simulate(oc, ctx);
  t(problemas(sc) === 0 && igual(oc, orderDay(cargado, { ...ctx, sinPueblo: true })), 'si por empezar por el paseo un lugar quedara fuera de horario, queda el orden de siempre', oc.map(id => D.BY_ID[id].name));
  t((antesDelPaseo(oc, W) || []).length > 0, '(control) ese día no arranca por el paseo: arrancar por él dejaba el yacimiento fuera de horario', oc.map(id => D.BY_ID[id].name));
  // en el Modo Viaje, al recalcular desde donde estás, manda llegar bien a lo que falta: la regla no corre
  const cv = { ...ctx, startPos: { lat: D.BY_ID[TORRE].lat, lng: D.BY_ID[TORRE].lng } };
  t(igual(orderDay(ids, cv), orderDay(ids, { ...cv, sinPueblo: true })), 'en el Modo Viaje (recalcular desde donde estás) el orden es el de siempre');

  // una hora fija manda: con entrada a la mina a las 9:30, se va primero a la mina (no se llega tarde por hacer antes el paseo)
  const cf = ctxDe('hallstatt', fecha(2), { fixed: { [MINA]: 9 * 60 + 30 } });
  const of = orderDay(ids, cf), sf = simulate(of, cf);
  t(!sf.steps.some(x => x.late) && of.indexOf(MINA) < of.findIndex(id => raiz(id) === W), 'con una entrada temprano en la mina, primero la mina: el paseo no hace llegar tarde a una hora fija', of.map(id => D.BY_ID[id].name));
  // «Hasta las…»: si empezar por el paseo hace pasar la hora máxima y el orden libre no, queda el orden libre
  for (const lim of [13 * 60, 15 * 60, 17 * 60]) {
    const cl = ctxDe('hallstatt', fecha(2), { limitMax: lim }), a = simulate(orderDay(ids, cl), cl), b = simulate(orderDay(ids, { ...cl, sinPueblo: true }), cl);
    t(empeora(a, b).length === 0, `con «Hasta las ${lim / 60}:00», empezar por el paseo no empeora el día`, empeora(a, b));
  }
  // si el paseo se sumó a un día que ya tenía cosas («no antes de las 15:00»), no se espera hasta las 15 para arrancar el día por él
  const ca = ctxDe('hallstatt', fecha(2), { after: { [W]: 15 * 60 } }), oa = orderDay([YAC, TORRE, MIRADOR, W], ca), sa = simulate(oa, ca), sb = simulate(orderDay([YAC, TORRE, MIRADOR, W], { ...ca, sinPueblo: true }), ca);
  t(sa.end <= sb.end + 45 + 1e-9, 'un paseo que recién se puede hacer a la tarde no corre todo el día para ir primero', [sa.end, sb.end, oa.map(id => D.BY_ID[id].name)]);
  // sin el paseo en el día (la persona lo sacó), el día se ordena como siempre
  const sinW = ids.filter(id => id !== W);
  t(igual(orderDay(sinW, ctx), orderDay(sinW, { ...ctx, sinPueblo: true })), 'si la persona sacó el paseo, el día se ordena como siempre');
}
{
  // Una hora fija manda SIEMPRE (revisión independiente del 28/12/2026: la primera versión contaba problemas sin mirar cuáles ni de cuántos
  // minutos, y por arrancar por el paseo se llegaba tarde a una entrada a la que el orden libre llegaba bien).
  // Caso de la revisión, Akureyri (miércoles de mayo): entrada a Nonnahús a las 13:15. El orden libre llega a tiempo; arrancando por el paseo se llegaba 132 minutos tarde.
  const MAYO = '2027-05-05';   // miércoles
  {
    D.setCityData('akureyri');
    const ids = ['wd-osmw420580954', 'wd-osmn12883875001', 'wd-Q1629739', PUEBLOS.akureyri], ctx = ctxDe('akureyri', MAYO, { fixed: { 'wd-osmw420580954': 13 * 60 + 15 } });
    const a = simulate(orderDay(ids, ctx), ctx), b = simulate(orderDay(ids, { ...ctx, sinPueblo: true }), ctx);
    t(Object.keys(medirDia(b).tarde).length === 0, '(control) Akureyri, entrada a las 13:15: con el orden libre se llega a tiempo', medirDia(b).tarde);
    t(Object.keys(medirDia(a).tarde).length === 0 && empeora(a, b).length === 0, 'Akureyri, entrada a las 13:15: por arrancar por el paseo no se llega tarde a la entrada', empeora(a, b));
  }
  {
    D.setCityData('rothenburg');
    const ids = ['wd-Q1668828', 'wd-Q23787389', PUEBLOS.rothenburg], ctx = ctxDe('rothenburg', MAYO, { fixed: { 'wd-Q1668828': 14 * 60 } });
    const a = simulate(orderDay(ids, ctx), ctx), b = simulate(orderDay(ids, { ...ctx, sinPueblo: true }), ctx);
    t(Object.keys(medirDia(b).tarde).length === 0, '(control) Rothenburg, hora fija a las 14:00: con el orden libre se llega a tiempo', medirDia(b).tarde);
    t(empeora(a, b).length === 0, 'Rothenburg, hora fija a las 14:00: no se cambia un cierre ajustado por llegar tarde a la hora fija', empeora(a, b));
  }
  // Los 29 pueblos, el Día 1 que armó el planificador: una hora fija en cada lugar, a cinco horas distintas
  const mal = [], malLim = [], malTras = [];
  let casos = 0, cambia = 0, aTiempo = 0;
  for (const city of LISTA) {
    D.setCityData(city);
    const ids = globalThis.__DIA1[city], W = PUEBLOS[city];
    if (!ids || !ids.includes(W)) continue;
    for (const id of ids.filter(x => x !== W)) for (const h of [10, 11.5, 13, 14.5, 16]) {
      const ctx = ctxDe(city, fecha(2), { fixed: { [id]: h * 60 } });
      const o = orderDay(ids, ctx), l = orderDay(ids, { ...ctx, sinPueblo: true }), so = simulate(o, ctx), sl = simulate(l, ctx);
      casos++; if (!igual(o, l)) cambia++; if (!Object.keys(medirDia(sl).tarde).length) aTiempo++;
      const e = empeora(so, sl);
      if (e.length) mal.push([city, D.BY_ID[id].name, h, e[0]]);
    }
    for (const lim of [12, 14, 16, 18]) {
      const cl = ctxDe(city, fecha(2), { limitMax: lim * 60 }), e = empeora(simulate(orderDay(ids, cl), cl), simulate(orderDay(ids, { ...cl, sinPueblo: true }), cl));
      if (e.length) malLim.push([city, lim, e[0]]);
      const ct = ctxDe(city, fecha(2), { endMax: lim * 60 }), e2 = empeora(simulate(orderDay(ids, ct), ct), simulate(orderDay(ids, { ...ct, sinPueblo: true }), ct));
      if (e2.length) malTras.push([city, lim, e2[0]]);
    }
  }
  t(casos >= 400 && aTiempo >= casos / 2 && cambia >= 40, `(control) ${casos} días con una hora fija: en ${aTiempo} el orden libre llega a tiempo y en ${cambia} la regla cambia el orden`, [casos, aTiempo, cambia]);
  t(mal.length === 0, 'con una hora fija en cualquier lugar del día, arrancar por el paseo no hace llegar más tarde a ninguna hora fija ni pasar más ningún cierre', [mal.length, ...mal.slice(0, 6)]);
  t(malLim.length === 0, 'con «Hasta las…» (12, 14, 16 y 18 h) en los 29 pueblos, arrancar por el paseo no empeora nada', [malLim.length, ...malLim.slice(0, 6)]);
  t(malTras.length === 0, 'en un día de traslado (salida a las 12, 14, 16 y 18 h) en los 29 pueblos, arrancar por el paseo no empeora nada', [malTras.length, ...malTras.slice(0, 6)]);
}
{
  // Segunda ronda de la revisión independiente (28/12/2026): dos huecos que quedaban.
  // (a) Un pueblo con DOS paseos y un día de 7 bloques. Con 7 bloques el motor solo llega a probar los dos sentidos de un paseo (MAX_SIMS). El
  //     orden libre tiene que salir de la búsqueda de siempre (los dos sentidos del primer paseo de la lista, sea o no el del pueblo): si no, la
  //     regla se compara con otra vara y el día puede quedar peor que antes, a veces sin siquiera arrancar por el paseo.
  let sem = 21; const rnd = () => { sem = (sem * 1103515245 + 12345) & 0x7fffffff; return sem / 0x7fffffff; }, R = n => Math.floor(rnd() * n);
  const mal = [], noArranca = []; let dias = 0, cambia = 0;
  for (const city of ['asis', 'santorini', 'standrews', 'stmoritz']) for (const modo of ['libre', 'fija', 'limite', 'traslado']) {
    D.setCityData(city);
    const W = PUEBLOS[city], todos = D.cityItems(city), otro = todos.find(x => x.cat === 'paseo' && x.id !== W), pl = todos.filter(x => ['monumento', 'museo', 'parque'].includes(x.cat));
    if (!otro) continue;
    for (let n = 0, g = 0; n < 30 && g < 800; g++) {
      const l = [], q = 5 + R(5); while (l.length < Math.min(q, pl.length)) { const id = pl[R(pl.length)].id; if (!l.includes(id)) l.push(id); }
      const ids = [otro.id, W, ...l];   // el otro paseo va antes en la lista
      const ctx = ctxDe(city, fecha(R(7)), modo === 'fija' ? { fixed: { [l[R(l.length)]]: 600 + R(14) * 30 } } : modo === 'limite' ? { limitMax: (14 + R(5)) * 60 } : modo === 'traslado' ? { endMax: (14 + R(5)) * 60 } : {});
      const bloques = makeBlocks(ids, ctx);
      if (bloques.length !== 7) continue;
      n++; dias++;
      const oa = orderDay(ids, ctx), ob = orderDay(ids, { ...ctx, sinPueblo: true });
      if (igual(oa, ob)) continue;
      cambia++;
      const e = empeora(simulate(oa, ctx), simulate(ob, ctx));
      if (e.length) mal.push([city, modo, e[0]]);
      const bl = bloques.find(b => b.some(id => raiz(id) === W));
      if (![bl, bl.alt].filter(Boolean).some(v => igual(oa.slice(0, v.length), v))) noArranca.push([city, modo, D.BY_ID[oa[0]].name]);
    }
  }
  t(dias >= 100 && cambia >= 20, `(control) ${dias} días de 7 bloques con dos paseos; en ${cambia} la regla cambia el orden`, [dias, cambia]);
  t(mal.length === 0, 'pueblo con dos paseos, día de 7 bloques: arrancar por el paseo del pueblo no empeora nada respecto del orden libre de siempre', [mal.length, ...mal.slice(0, 6)]);
  t(noArranca.length === 0, '…y si el orden no es el libre, arranca por el bloque del paseo del pueblo', [noArranca.length, ...noArranca.slice(0, 6)]);
}
{
  // (b) El día que se cambia de ciudad sin traslado cargado, la jornada de la segunda ciudad empieza cuando termina la del pueblo. Ahí el pueblo
  //     no puede terminar más tarde que con el orden libre (ctx.sigue): los 45 minutos de margen correrían lo que sigue (una entrada, un cierre).
  const tarde = [], peor = [], conMargen = []; let difiere = null;
  for (const city of LISTA) {
    D.setCityData(city);
    const ids = globalThis.__DIA1[city], W = PUEBLOS[city];
    if (!ids || !ids.includes(W)) continue;
    // v58.68: las horas fijas que se prueban pasan de 3 (11, 13 y 15) a 7 (de 10 a 16). Con lo más importante primero, el día 1 de estos
    // pueblos quedó armado de otra manera y arrancar por el paseo atrasa el final en menos pueblos (medido el 31/12/2026: en 2 de los 29,
    // Hallstatt y St. Moritz; con la v58.67 eran 8). Con 3 horas el control de abajo juntaba 4 casos (pide 5); con 7 junta 11, y la
    // comprobación que importa (que el pueblo no termine más tarde el día que se cambia de ciudad) se hace sobre más del doble de días.
    for (const extra of [{}, ...ids.filter(x => x !== W).flatMap(id => [10, 11, 12, 13, 14, 15, 16].map(h => ({ fixed: { [id]: h * 60 } })))]) {
      const ctx = ctxDe(city, fecha(2), extra), cs = { ...ctx, sigue: true };
      const libre = simulate(orderDay(ids, { ...ctx, sinPueblo: true }), ctx), o = orderDay(ids, cs), a = simulate(o, cs), comun = orderDay(ids, ctx);
      if (a.end > libre.end + 0.01) tarde.push([city, Math.round(a.end - libre.end)]);
      if (empeora(a, libre).length) peor.push([city, empeora(a, libre)[0]]);
      if (simulate(comun, ctx).end > libre.end + 0.01) { conMargen.push(city); if (!difiere && !igual(comun, o)) difiere = { ids, ctx, cs }; }
    }
  }
  t(conMargen.length >= 5, '(control) en un día común, arrancar por el paseo hace terminar el pueblo más tarde en varios casos (hasta 45 min)', conMargen.length);
  t(tarde.length === 0 && peor.length === 0, 'el día que se cambia de ciudad (ctx.sigue), el pueblo no termina más tarde que con el orden libre', [tarde.length, ...tarde.slice(0, 5), ...peor.slice(0, 3)]);
  if (difiere) {   // la memoria de planDay no mezcla un día común con uno que sigue en otra ciudad
    const { ids, ctx, cs } = difiere, comun = planDay(ids, ctx), sigue = planDay(ids, cs);
    t(igual(comun, orderDay(ids, ctx)) && igual(sigue, orderDay(ids, cs)) && !igual(comun, sigue), 'planDay guarda por separado el día común y el día que sigue en otra ciudad');
  } else t(false, '(control) hay un día en el que la marca cambia el orden');
  // makeCtx marca la jornada correcta: la del pueblo, cuando ese mismo día sigue otra ciudad
  const { store } = await import('./fakeenv.mjs');
  const st = await import('../../src/lib/state.js'), trip = await import('../../src/lib/trip.js');
  store.clear(); for (const k of Object.keys(st.S)) delete st.S[k];
  Object.assign(st.S, { ...st.freshState(), onboarded: true, trip: { city: 'melk', days: 0, start: '2027-03-10', legs: [
    { id: 'L1', city: 'melk', start: '2027-03-10', end: '2027-03-11', hotel: null }, { id: 'L2', city: 'viena', start: '2027-03-11', end: '2027-03-12', hotel: null }] } });
  trip.syncTrip();
  const J = trip.journeys();
  t(J.length === 4 && J[1].date === J[2].date && J[1].city === 'melk' && J[2].city === 'viena', '(control) Melk y Viena comparten el 11/3: cuatro jornadas', J.map(j => [j.city, j.date]));
  t(igual(J.map((_, d) => !!makeCtx(st.S, d).sigue), [false, true, false, false]), 'makeCtx marca solo la jornada a la que le sigue otra ciudad el mismo día', J.map((_, d) => makeCtx(st.S, d).sigue));
}
{
  // (c) Día cortado (una pausa larga y una hora de terminar): arrancar por el paseo no hace pasar más esa hora. La hora de terminar se pone justo
  //     donde termina el orden libre, que es donde un corrimiento de pocos minutos se nota.
  const mal = []; let casos = 0;
  for (const city of LISTA) {
    D.setCityData(city);
    const ids = globalThis.__DIA1[city], W = PUEBLOS[city];
    if (!ids || !ids.includes(W)) continue;
    for (const [a, b] of [[12 * 60, 14 * 60], [13 * 60, 15 * 60 + 30]]) {
      const lejos = ctxDe(city, fecha(2), { cut: { s: 9 * 60 + 30, a, b, e: 23 * 60 } });
      const fin = Math.round(simulate(orderDay(ids, { ...lejos, sinPueblo: true }), lejos).end);
      for (const e of [fin, fin + 10, fin + 20]) {
        const ctx = ctxDe(city, fecha(2), { cut: { s: 9 * 60 + 30, a, b, e } });
        const m = empeora(simulate(orderDay(ids, ctx), ctx), simulate(orderDay(ids, { ...ctx, sinPueblo: true }), ctx));
        casos++; if (m.length) mal.push([city, e, m[0]]);
      }
    }
  }
  t(casos >= 150 && mal.length === 0, 'en un día cortado, arrancar por el paseo no hace pasar más la hora de terminar', [casos, mal.length, ...mal.slice(0, 5)]);
}
{
  // en una ciudad que no es un pueblo el orden del día no cambia, tenga o no un paseo
  const casos = [];
  for (const city of ['paris', 'roma', 'salzburgo', 'killarney', 'grindelwald']) {
    D.setCityData(city);
    const its = D.cityItems(city), w = its.find(x => x.cat === 'paseo'), cerca = its.filter(x => ['monumento', 'museo', 'parque'].includes(x.cat)).slice(0, 6).map(x => x.id);
    const ids = w ? [...cerca, w.id] : cerca, ctx = ctxDe(city, fecha(2));
    if (!igual(orderDay(ids, ctx), orderDay(ids, { ...ctx, sinPueblo: true }))) casos.push(city);
  }
  t(casos.length === 0, 'en París, Roma, Salzburgo, Killarney y Grindelwald (no son pueblos) el orden del día es el de siempre', casos);
}

// ---------------------------------------------------------------- 5. la pantalla le pasa el dato al armado
{
  const main = leer('src/main.js');
  t(/import \{ paseoDePueblo \} from '\.\/lib\/pueblos\.js'/.test(main), 'main.js usa lib/pueblos.js');
  t(/paseoFijo: /.test(main) && /paseosFueraDelArmado\(pd, cityItems\(tanda\.city\)\)\.filter\(id => id !== fijo\)/.test(main), 'el paseo del pueblo no queda fuera de la búsqueda y se le pasa al armado (paseoFijo)');   // v58.66: el armado va por tandas (lib/estadias.js), ya no por tramo: `l.city` pasó a ser `tanda.city`
  t(/id="wzpueblo"/.test(main) && /va siempre/.test(main), 'el paso 3 del asistente avisa que en un pueblo el paseo va siempre');
  t(/!WZ\.excl\.has\(w\)/.test(main) && /d\.on && d\.city === c/.test(main), 'el aviso no nombra un pueblo cuyo paseo está excluido o que no tiene ningún día para armar');
  t(/repetido = !!delPueblo0 && assign\.some\(a => a\.id === delPueblo0\)/.test(main) && /fijo = delPueblo0 && !repetido \? delPueblo0 : null/.test(main) && /\.\.\.\(repetido \? \[delPueblo0\] : \[\]\)/.test(main),
    'un pueblo que aparece dos veces en el viaje recibe el paseo fijo solo la primera vez, y la segunda queda fuera de la búsqueda (desde la v58.66 eso vale cuando las dos estadías se arman aparte, con alojamientos distintos: se prueba en t84, secciones E y E2; juntas, en t78, sección J)');
}

// ---------------------------------------------------------------- 6. habitantes: qué dato de Wikidata se toma
{
  const { mejorDato, LEJOS_KM } = await import('../../scripts/pueblos/habitantes.mjs');
  const dec = (n, fecha, rank = 'normal') => ({ rank, mainsnak: { datavalue: { value: { amount: '+' + n } } }, ...(fecha ? { qualifiers: { P585: [{ datavalue: { value: { time: '+' + fecha + 'T00:00:00Z' } } }] } } : {}) });
  t(igual(mejorDato([dec(900, '2001-01-01'), dec(741, '2026-01-01'), dec(800, '2011-01-01')]), { hab: 741, fecha: '2026-01-01' }), 'habitantes: sin dato preferido, se toma el más nuevo');
  t(igual(mejorDato([dec(900, '2001-01-01', 'preferred'), dec(741, '2026-01-01')]), { hab: 900, fecha: '2001-01-01' }), 'habitantes: el dato «preferido» de Wikidata manda, aunque sea más viejo');
  t(igual(mejorDato([dec(5000, '2030-01-01', 'deprecated'), dec(741, '2026-01-01')]), { hab: 741, fecha: '2026-01-01' }), 'habitantes: un dato marcado como obsoleto no se usa');
  t(igual(mejorDato([dec(10134, null)]), { hab: 10134, fecha: '' }) && mejorDato([]) === null && mejorDato(undefined) === null, 'habitantes: un dato sin fecha se guarda con la fecha vacía; sin datos, no hay número');
  t(mejorDato([{ rank: 'normal', mainsnak: {} }]) === null, 'habitantes: una declaración sin valor («desconocido») no cuenta');
  t(LEJOS_KM === 15, 'habitantes: un elemento a más de 15 km del centro de la ciudad no se escribe (es otro lugar)', LEJOS_KM);
}

// ---------------------------------------------------------------- 7. el ajuste por caminata no dice que el paseo del pueblo «es imprescindible para vos»
{
  const { store } = await import('./fakeenv.mjs');
  const st = await import('../../src/lib/state.js'), trip = await import('../../src/lib/trip.js'), X = await import('../../src/lib/exceso.js');
  const motivos = [];
  // nivel 1 de caminata («Paseos a pie» apagado): el paseo del pueblo solo ya pasa lo que la persona quiere caminar
  for (const city of ['kotor', 'amalfi', 'santorini', 'sorrento', 'vaduz', 'montsaintmichel', 'akureyri']) {
    store.clear(); for (const k of Object.keys(st.S)) delete st.S[k];
    Object.assign(st.S, { ...st.freshState(), onboarded: true, trip: { city, days: 0, start: '2027-03-10', legs: [{ id: 'L', city, start: '2027-03-10', end: '2027-03-11', hotel: null }] } });
    trip.syncTrip(); D.setCityData(city); st.S.prefs = { ...st.S.prefs, fitness: 1 };
    const c = getCity(city), W = PUEBLOS[city];
    const r = autoPlan({ slots: [], start: '2027-03-10', dates: ['2027-03-10', '2027-03-11'], days: 2, perDay: PER, pace: 'normal', hotel: null, maxMs: 400, slack: true,
      center: { lat: c.center[1], lng: c.center[0] }, paseoFijo: W, profile: { fitness: 1 } });
    st.S.assign = r.assign.map((a, i) => ({ uid: 'u' + i, ...a, auto: true }));
    const o = { made: st.S.assign.slice(), spare: r.spare || {}, days: [0, 1], capOf: {}, slack: true, pace: 'normal', afterOf: () => null, must: new Set([W]) };   // como lo arma la pantalla
    for (const x of X.walkFixes([0, 1], o)) if (!x.fix.ok && x.fix.paseo && x.fix.paseo.id === W) motivos.push([city, x.fix.why]);
  }
  t(motivos.length >= 3, '(control) con nivel 1 de caminata, en varios pueblos el paseo del pueblo es lo que no se puede ajustar', motivos);
  t(motivos.every(m => m[1] === 'pueblo'), 'el motivo es «es el paseo del pueblo», no «es imprescindible para vos» (la persona nunca lo marcó)', motivos.filter(m => m[1] !== 'pueblo'));
  const main = leer('src/main.js');
  t(/case 'pueblo': return `No lo ajusto: «\$\{n\}» es el paseo del pueblo/.test(main), 'la ventana de caminata tiene su texto para el paseo del pueblo, y dice que se puede sacar a mano');
}

done();
