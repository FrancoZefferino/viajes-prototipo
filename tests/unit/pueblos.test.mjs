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
const { orderDay, planDay, simulate } = await import('../../src/lib/optimizer.js');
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
const problemas = s => s.steps.filter(x => x.late || x.lateClose).length + (s.overLimit > 0 ? 1 : 0) + (s.overTransfer > 0 ? 1 : 0);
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
    if (problemas(s) > problemas(sl) || s.end > sl.end + 45 + 1e-9) peor.push([city, problemas(s), problemas(sl), Math.round(s.end - sl.end)]);
    if (antes === null) mal.push([city, 'el orden perdió el paseo']);
    else if (antes.length) (igual(o, libre) ? libres : mal).push([city, antes.map(id => D.BY_ID[id].name)]);
  }
  t(peor.length === 0, 'empezar por el paseo nunca deja un lugar fuera de horario ni alarga el día más de 45 minutos respecto del orden libre', peor);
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
  // un día demasiado cargado (con el yacimiento, 45 minutos más): empezar por el paseo dejaría un lugar fuera de horario → queda el orden de siempre
  const cargado = [...ids, YAC], oc = orderDay(cargado, ctx), sc = simulate(oc, ctx);
  t(problemas(sc) === 0 && igual(oc, orderDay(cargado, { ...ctx, sinPueblo: true })), 'si por empezar por el paseo un lugar quedara fuera de horario, queda el orden de siempre', oc.map(id => D.BY_ID[id].name));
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
    t(problemas(a) <= problemas(b) && a.end <= b.end + 45 + 1e-9, `con «Hasta las ${lim / 60}:00», empezar por el paseo no empeora el día`, [problemas(a), problemas(b), a.end, b.end]);
  }
  // si el paseo se sumó a un día que ya tenía cosas («no antes de las 15:00»), no se espera hasta las 15 para arrancar el día por él
  const ca = ctxDe('hallstatt', fecha(2), { after: { [W]: 15 * 60 } }), oa = orderDay([YAC, TORRE, MIRADOR, W], ca), sa = simulate(oa, ca), sb = simulate(orderDay([YAC, TORRE, MIRADOR, W], { ...ca, sinPueblo: true }), ca);
  t(sa.end <= sb.end + 45 + 1e-9, 'un paseo que recién se puede hacer a la tarde no corre todo el día para ir primero', [sa.end, sb.end, oa.map(id => D.BY_ID[id].name)]);
  // sin el paseo en el día (la persona lo sacó), el día se ordena como siempre
  const sinW = ids.filter(id => id !== W);
  t(igual(orderDay(sinW, ctx), orderDay(sinW, { ...ctx, sinPueblo: true })), 'si la persona sacó el paseo, el día se ordena como siempre');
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
  t(/paseoFijo: /.test(main) && /sinPedir\s*=\s*paseosFueraDelArmado\(pd, cityItems\(l\.city\)\)\.filter\(id => id !== fijo\)/.test(main), 'el paseo del pueblo no queda fuera de la búsqueda y se le pasa al armado (paseoFijo)');
  t(/id="wzpueblo"/.test(main) && /va siempre/.test(main), 'el paso 3 del asistente avisa que en un pueblo el paseo va siempre');
}

done();
