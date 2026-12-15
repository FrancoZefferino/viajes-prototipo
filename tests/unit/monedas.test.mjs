// Monedas (v58.7, incidencia B12): cada ciudad con su moneda y su código ISO, los precios del catálogo en la moneda de la ciudad,
// cotizaciones de referencia con fecha y fuente, y lo ya guardado (entradas, presupuesto, copias) sin tocar.
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { CAT } from '../support/catalogo.mjs';

const M = await import('../../src/data/monedas.js').catch(e => ({ _error: String(e.message || e) }));
const { CITIES, getCity } = await import('../../src/data/cities.js');
const { FUENTES, CAMBIO } = await import('../../src/data/fuentes.js');
const { BY_ID, cityItems } = await import('../../src/data/index.js');
const util = await import('../../src/lib/utils.js');
const st = await import('../../src/lib/state.js');
const bud = await import('../../src/lib/budget.js');
const bk = await import('../../src/lib/backup.js');
const imp = await import('../../scripts/importador/ciudades.mjs');
const arm = await import('../../scripts/importador/armar.mjs');
const inf = await import('../../scripts/importador/informe-datos.mjs');
const { S, freshState } = st;
const reset = (over = {}) => { store.clear(); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, { ...freshState(), onboarded: true, ...over }); };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const close = (a, b, tol = 1e-6) => typeof a === 'number' && Math.abs(a - b) <= tol;

// ---------------------------------------------------------------- A · la tabla de monedas (data/monedas.js)
t(!M._error && M.MONEDAS && M.COTIZACION, 'A0: existe data/monedas.js con MONEDAS y COTIZACION', M._error);
const CODIGOS = ['EUR', 'USD', 'GBP', 'CZK', 'HUF', 'TRY', 'DKK', 'SEK', 'NOK', 'ISK', 'PLN', 'CHF', 'RON', 'BAM', 'ALL', 'RSD', 'MKD'];   // etapa 1: + lek albanés (Tirana) y dinar serbio (Belgrado); etapa 2: + denar macedonio (Ohrid)
t(M.MONEDAS && eq(Object.keys(M.MONEDAS).sort(), [...CODIGOS].sort()), 'A1: la tabla tiene el euro, el dólar y las 14 monedas del catálogo (libra, corona checa, forinto, lira, coronas danesa/sueca/noruega/islandesa, esloti, franco suizo, leu, marco, lek, dinar serbio)', M.MONEDAS && Object.keys(M.MONEDAS));
t(M.MONEDAS && CODIGOS.every(k => typeof M.MONEDAS[k].sym === 'string' && M.MONEDAS[k].sym && [0, 2].includes(M.MONEDAS[k].dec) && typeof M.MONEDAS[k].nombre === 'string' && M.MONEDAS[k].nombre), 'A2: cada moneda trae símbolo, decimales (0 o 2) y nombre');
t(M.MONEDAS && M.MONEDAS.EUR.sym === '€' && M.MONEDAS.GBP.sym === '£' && M.MONEDAS.CZK.sym === 'Kč' && M.MONEDAS.USD.sym === 'US$', 'A3: el euro, la libra, la corona checa y el dólar conservan el símbolo de siempre (nada cambia en lo ya publicado)');
t(M.MONEDAS && ['HUF', 'TRY', 'DKK', 'SEK', 'NOK', 'ISK', 'PLN', 'CHF', 'RON', 'BAM'].every(k => M.MONEDAS[k].sym === k), 'A4: las monedas nuevas se muestran con su código ISO (kr sería ambiguo entre cuatro países; el código también entra en un PDF)');
t(M.MONEDAS && M.MONEDAS.HUF.dec === 0 && M.MONEDAS.ISK.dec === 0 && ['EUR', 'USD', 'GBP', 'CZK', 'TRY', 'DKK', 'SEK', 'NOK', 'PLN', 'CHF', 'RON', 'BAM'].every(k => M.MONEDAS[k].dec === 2), 'A5: el forinto y la corona islandesa van sin decimales; las demás con dos');
const C = M.COTIZACION || {}, TS = C.tasas || {};
t(/^\d{4}-\d{2}-\d{2}$/.test(C.fecha || '') && !Number.isNaN(Date.parse(C.fecha)) && typeof C.fuente === 'string' && C.fuente.length > 8, 'A6: la cotización de referencia tiene fecha (AAAA-MM-DD) y fuente', [C.fecha, C.fuente]);
t(C.tasas && CODIGOS.every(k => typeof C.tasas[k] === 'number' && isFinite(C.tasas[k]) && C.tasas[k] > 0) && C.tasas.EUR === 1, 'A7: hay una cotización positiva por moneda y el euro vale 1');
t(C.tasas && C.tasas.BAM === 1.95583, 'A8: el marco convertible tiene el cambio fijo por ley: 1 € = 1,95583 BAM');
const RANGOS = { USD: [0.8, 1.5], GBP: [0.7, 1], CZK: [22, 27], HUF: [250, 600], TRY: [20, 200], DKK: [7.3, 7.6], SEK: [8, 14], NOK: [8, 14], ISK: [100, 200], PLN: [3.5, 5.5], CHF: [0.8, 1.1], RON: [4.5, 5.5] };
t(C.tasas && Object.entries(RANGOS).every(([k, [a, b]]) => C.tasas[k] >= a && C.tasas[k] <= b), 'A9: ninguna cotización tiene un orden de magnitud absurdo (un cero de más o de menos)', C.tasas && Object.entries(RANGOS).filter(([k, [a, b]]) => !(C.tasas[k] >= a && C.tasas[k] <= b)));
t(M.isoOf && M.isoOf('€') === 'EUR' && M.isoOf('£') === 'GBP' && M.isoOf('Kč') === 'CZK' && M.isoOf('US$') === 'USD' && M.isoOf('$') === 'USD', 'A10: isoOf entiende los símbolos de siempre');
t(M.isoOf && CODIGOS.every(k => M.isoOf(k) === k), 'A11: …y los códigos ISO tal cual');
t(M.isoOf && M.isoOf('kr') === 'EUR' && M.isoOf('kr', null) === null && M.isoOf(undefined) === 'EUR' && M.isoOf('XXX', 'USD') === 'USD', 'A12: un símbolo ambiguo («kr») o desconocido no se adivina: queda el valor de respaldo');
t(M.tokenOf && CODIGOS.every(k => M.isoOf(M.tokenOf(k)) === k) && M.tokenOf('EUR') === '€' && M.tokenOf('HUF') === 'HUF', 'A13: tokenOf es la inversa de isoOf (lo que se guarda en una entrada y se ve en un formulario)');
t(M.fmtLocal && M.fmtLocal(9, 'EUR') === '€ 9,00' && M.fmtLocal(45.5, 'GBP') === '£ 45,50' && M.fmtLocal(250, 'CZK') === 'Kč 250,00' && M.fmtLocal(7.5, 'USD') === 'US$ 7,50', 'A14: el formato de siempre no cambia: símbolo, espacio, coma decimal', M.fmtLocal && [M.fmtLocal(9, 'EUR'), M.fmtLocal(45.5, 'GBP')]);
t(M.fmtLocal && M.fmtLocal(2700, 'HUF') === 'HUF 2.700' && M.fmtLocal(2699.6, 'HUF') === 'HUF 2.700' && M.fmtLocal(3000, 'ISK') === 'ISK 3.000' && M.fmtLocal(0, 'HUF') === 'HUF 0' && M.fmtLocal(1234567, 'HUF') === 'HUF 1.234.567', 'A15: forintes y coronas islandesas: sin decimales y con punto de miles', M.fmtLocal && [M.fmtLocal(2700, 'HUF'), M.fmtLocal(1234567, 'HUF')]);
t(M.fmtLocal && M.fmtLocal(120, 'DKK') === 'DKK 120,00' && M.fmtLocal(1250, 'TRY') === 'TRY 1250,00' && M.fmtLocal(25, 'CHF') === 'CHF 25,00' && M.fmtLocal(9.9, 'BAM') === 'BAM 9,90', 'A16: las otras monedas nuevas llevan dos decimales', M.fmtLocal && [M.fmtLocal(120, 'DKK'), M.fmtLocal(1250, 'TRY')]);
t(M.fmtLocal && M.fmtLocal(5, 'XXX') === 'XXX 5,00' && M.fmtLocal(5, '€') === '€ 5,00', 'A17: un código desconocido se muestra tal cual y un símbolo de siempre también se acepta');
t(['ALL', 'RSD', 'MKD'].every(k => M.FUENTE_COTIZACION && M.FUENTE_COTIZACION[k] && /^\d{4}-\d{2}-\d{2}$/.test(M.FUENTE_COTIZACION[k].fecha) && M.FUENTE_COTIZACION[k].fuente && TS[k] > 0) && Array.isArray(M.PEDIDAS) && !M.PEDIDAS.includes('MKD'), 'A19: el lek, el dinar serbio y el denar macedonio traen la fecha y la fuente de su banco central, y no se piden al BCE');
t(M.MONEDAS && M.MONEDAS.MKD && M.MONEDAS.MKD.sym === 'MKD' && M.MONEDAS.MKD.dec === 0 && TS.MKD > 60 && TS.MKD < 63, 'A20: el denar macedonio (Ohrid) se muestra con su código, sin decimales, y vale entre 60 y 63 por euro');

// ---------------------------------------------------------------- B · money() de la ciudad activa
util.setCurrency('HUF'); const mH = util.money(2700);
util.setCurrency('€'); const mE = util.money(9);
util.setCurrency('£'); const mL = util.money(45.5);
util.setCurrency('Kč'); const mK = util.money(250);
util.setCurrency('ISK'); const mI = util.money(3000);
util.setCurrency('€');
t(mH === 'HUF 2.700' && mI === 'ISK 3.000', 'B1: money() con la moneda de la ciudad activa: Budapest y Reikiavik en su moneda, sin decimales', [mH, mI]);
t(mE === '€ 9,00' && mL === '£ 45,50' && mK === 'Kč 250,00', 'B2: …y Roma, Londres y Praga se ven exactamente como antes', [mE, mL, mK]);

// ---------------------------------------------------------------- C · las ciudades
const NOEURO = { londres: 'GBP', edimburgo: 'GBP', praga: 'CZK', budapest: 'HUF', estambul: 'TRY', copenhague: 'DKK', estocolmo: 'SEK', cracovia: 'PLN', varsovia: 'PLN', gdansk: 'PLN', bergen: 'NOK', oslo: 'NOK', reikiavik: 'ISK', lucerna: 'CHF', zurich: 'CHF', bucarest: 'RON', sarajevo: 'BAM',
  oxford: 'GBP', glasgow: 'GBP', bath: 'GBP', manchester: 'GBP', liverpool: 'GBP', cambridge: 'GBP', interlaken: 'CHF', ginebra: 'CHF', zermatt: 'CHF', berna: 'CHF', basilea: 'CHF', tirana: 'ALL', belgrado: 'RSD',
  mostar: 'BAM', ohrid: 'MKD',   // las de la etapa 1 del catálogo van después, y al final las de la etapa 2 (Mostar y Ohrid)
  // etapa 3 del catálogo (27 ciudades que no usan euro)
  alesund: 'NOK', tromso: 'NOK', stavanger: 'NOK', trondheim: 'NOK', flam: 'NOK', gotemburgo: 'SEK', malmo: 'SEK', uppsala: 'SEK', visby: 'SEK', aarhus: 'DKK', odense: 'DKK', roskilde: 'DKK', akureyri: 'ISK', vik: 'ISK',
  belfast: 'GBP', york: 'GBP', brighton: 'GBP', canterbury: 'GBP', windsor: 'GBP', stratford: 'GBP', cardiff: 'GBP', inverness: 'GBP', standrews: 'GBP', stirling: 'GBP', grindelwald: 'CHF', lauterbrunnen: 'CHF', montreux: 'CHF',
  // etapa 4 del catálogo (21 ciudades que no usan euro: franco suizo, denar, lek, leu, esloti, corona checa y forinto)
  lausana: 'CHF', lugano: 'CHF', stmoritz: 'CHF', vaduz: 'CHF', skopie: 'MKD', berat: 'ALL', gjirokaster: 'ALL', saranda: 'ALL', brasov: 'RON', sibiu: 'RON', sighisoara: 'RON', clujnapoca: 'RON', timisoara: 'RON',
  breslavia: 'PLN', poznan: 'PLN', zakopane: 'PLN', ceskykrumlov: 'CZK', karlovyvary: 'CZK', kutnahora: 'CZK', eger: 'HUF', pecs: 'HUF' };
const listas = CITIES.filter(c => c.ready);
const isoDe = c => (M.isoOf ? M.isoOf(c.cur, null) : null);
t(listas.length === CAT.ciudades, `C0: (control) hay ${CAT.ciudades} ciudades listas`, listas.length);
t(Object.entries(NOEURO).every(([id, iso]) => isoDe(getCity(id)) === iso), `C1: las ${Object.keys(NOEURO).length} ciudades que no usan euro tienen su moneda (la cantidad sale de la lista de arriba, no se escribe a mano)`, Object.entries(NOEURO).filter(([id, iso]) => isoDe(getCity(id)) !== iso).map(([id]) => id + ':' + getCity(id).cur));
t(listas.filter(c => !NOEURO[c.id]).every(c => c.cur === '€'), `C2: las otras ${listas.filter(c => !NOEURO[c.id]).length} siguen en euros`, listas.filter(c => !NOEURO[c.id] && c.cur !== '€').map(c => c.id + ':' + c.cur));
t(listas.every(c => M.tokenOf && M.tokenOf(isoDe(c)) === c.cur), 'C3: la moneda de cada ciudad está escrita como la tabla manda (símbolo de siempre o código ISO)');
t(getCity('londres').cur === '£' && getCity('edimburgo').cur === '£' && getCity('praga').cur === 'Kč' && getCity('londres').fx === 0.85 && getCity('praga').fx === 25, 'C4: Londres, Edimburgo y Praga no cambian (ni su símbolo ni su factor)');
t(Object.entries(NOEURO).filter(([id]) => !['londres', 'edimburgo', 'praga'].includes(id)).every(([id, iso]) => C.tasas && getCity(id).fx === C.tasas[iso]), 'C5: el factor de cada ciudad nueva es la cotización de referencia de su moneda (para precios de referencia en la moneda local)');
{
  const ids = new Set(listas.map(c => c.id));
  const cr = imp.CIUDADES.filter(c => ids.has(c.id));
  t(cr.length === CAT.ciudades && cr.every(c => imp.monedaDe(c).moneda === isoDe(getCity(c.id))), 'C7: el importador y la app usan la misma moneda para cada ciudad', cr.filter(c => imp.monedaDe(c).moneda !== isoDe(getCity(c.id))).map(c => c.id));
}

// ---------------------------------------------------------------- D · los datos de las 14 ciudades regeneradas
const FIX = JSON.parse(readFileSync(new URL('./fixtures/precios-eur-v586.json', import.meta.url), 'utf8'));
const huella = r => createHash('sha256').update(JSON.stringify(r.filter((_, i) => i !== 10 && i !== 12))).digest('hex').slice(0, 12);
const sinP = m => String(m || '').replace('p', '');
let malFilas = [], malPrecio = [], malMarcas = [], malCero = [];
for (const [id, fx] of Object.entries(FIX).filter(([k]) => k[0] !== '_')) {
  const { GEN } = await import(`../../src/data/gen/${id}.js`);
  const iso = fx.moneda, tasa = TS[iso];
  if (!(tasa > 0)) { malPrecio.push(id + ': no hay cotización de referencia para ' + iso); continue; }
  if (GEN.length !== fx.filas.length) { malFilas.push(id + ': ' + GEN.length + ' ≠ ' + fx.filas.length); continue; }
  GEN.forEach((r, i) => {
    const [q, eur, marcas, h] = fx.filas[i];
    if (r[0] !== q || huella(r) !== h) malFilas.push(id + ' ' + q);
    if ((eur === 0) !== (r[10] === 0)) malCero.push(id + ' ' + q + ': ' + eur + ' → ' + r[10]);
    if (typeof r[10] === 'number' && eur > 0 && Math.abs(r[10] / tasa - eur) > Math.max(1, 0.25 * eur)) malPrecio.push(`${id} ${q}: ${eur} € → ${r[10]} ${iso} (${(r[10] / tasa).toFixed(2)} €)`);
    if (sinP(r[12]) !== sinP(marcas)) malMarcas.push(id + ' ' + q + ': ' + marcas + ' → ' + r[12]);
  });
}
t(malFilas.length === 0, 'D1: las 14 ciudades regeneradas tienen los mismos lugares y todo lo demás (nombre, coordenadas, horario, descripción) idéntico a la v58.6', malFilas.slice(0, 5));
t(malCero.length === 0, 'D2: lo gratis sigue gratis y lo que costaba algo sigue costando algo', malCero.slice(0, 5));
t(malPrecio.length === 0, 'D3: cada precio en moneda local equivale (al cambio de referencia) al que tenía en euros, con la tolerancia del redondeo', malPrecio.slice(0, 6));
t(malMarcas.length === 0, 'D4: las marcas de horario, visita y comida no cambian (solo puede dejar de ser «estimado» un precio que ahora es exacto)', malMarcas.slice(0, 5));
{
  let nuevosExactos = 0, quedaronEstimados = 0, todosNumeros = true;
  for (const [id, fx] of Object.entries(FIX).filter(([k]) => k[0] !== '_')) {
    const { GEN } = await import(`../../src/data/gen/${id}.js`);
    GEN.forEach((r, i) => { if (!(r[10] === null || (typeof r[10] === 'number' && isFinite(r[10]) && r[10] >= 0))) todosNumeros = false; const antes = fx.filas[i][2]; if (antes.includes('p') && !r[12].includes('p')) nuevosExactos++; if (antes.includes('p') && r[12].includes('p')) quedaronEstimados++; });
  }
  t(todosNumeros, 'D5: todos los precios son un número válido (nunca NaN ni texto)');
  t(nuevosExactos > 0, 'D6: los montos que OpenStreetMap trae en moneda local se guardan exactos y ya no figuran como estimados por un cambio aproximado', nuevosExactos);
  t(quedaronEstimados > 100, 'D7: (control) lo que no tiene dato de OpenStreetMap sigue siendo una estimación por tipo de lugar', quedaronEstimados);
}
t(['budapest', 'estambul', 'oslo', 'reikiavik', 'zurich', 'sarajevo'].every(id => cityItems(id).some(it => it.price > 0)), 'D8: la app carga las ciudades con precios mayores que cero');
{
  const b = cityItems('budapest').filter(it => it.price > 0).map(it => it.price), z = cityItems('zurich').filter(it => it.price > 0).map(it => it.price), r = cityItems('reikiavik').filter(it => it.price > 0).map(it => it.price);
  const med = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
  t(med(b) >= 1000 && med(b) <= 10000, 'D9: en Budapest un precio típico está en el orden de los miles de forintes', med(b));
  t(med(z) >= 5 && med(z) <= 60, 'D10: en Zúrich un precio típico está en el orden de las decenas de francos', med(z));
  t(med(r) >= 500 && med(r) <= 8000, 'D11: en Reikiavik un precio típico está en el orden de los miles de coronas islandesas', med(r));
}
{
  const nivelOk = Object.keys(NOEURO).filter(id => !['londres', 'edimburgo', 'praga'].includes(id)).every(id => { const c = CAMBIO && CAMBIO[id]; return c && c.moneda === NOEURO[id] && typeof c.tasa === 'number' && c.tasa > 0 && /^\d{4}-\d{2}-\d{2}$/.test(c.fecha) && typeof c.fuente === 'string' && c.fuente.length > 8; });
  t(nivelOk, 'D12: cada ciudad que pasó a su moneda guarda el cambio con el que se estimaron sus precios: moneda, cotización, fecha y fuente (B12)', CAMBIO && Object.keys(CAMBIO));
  t(CAMBIO && Object.keys(CAMBIO).length === Object.keys(NOEURO).length - 3 && Object.keys(CAMBIO).every(id => FUENTES[id]), 'D13: hay una por cada ciudad que no usa euro (menos Londres, Edimburgo y Praga, que ya traían el suyo) y todas tienen también su fecha de datos');
}

// ---------------------------------------------------------------- E · cotizaciones y presupuesto (budget.js)
t(eq(bud.B_CURS.slice(0, 4), [['USD', 'US$'], ['EUR', '€'], ['GBP', '£'], ['CZK', 'Kč']]) && CODIGOS.every(k => bud.B_CURS.some(([c]) => c === k)) && bud.B_CURS.length === CODIGOS.length, 'E1: se puede cargar un gasto en las 16 monedas (las cuatro de siempre primero y en el mismo orden)', bud.B_CURS);
t(eq(bud.DISPLAY, ['USD', 'EUR']), 'E2: Ajustes → Moneda sigue siendo dólares o euros');
t(CODIGOS.every(k => bud.SYM[k] === (M.MONEDAS && M.MONEDAS[k].sym)), 'E3: SYM sale de la misma tabla', bud.SYM);
t(bud.isoOfSym('HUF') === 'HUF' && bud.isoOfSym('€') === 'EUR' && bud.isoOfSym('Kč') === 'CZK' && bud.isoOfSym('kr') === 'EUR' && bud.isoOfSym('x', 'USD') === 'USD', 'E4: isoOfSym entiende símbolos y códigos');

store.clear();
{
  const r = bud.getRates();
  t(r.approx === true && r.rates.EUR === 1 && CODIGOS.every(k => typeof r.rates[k] === 'number' && r.rates[k] > 0), 'E5: sin cotización guardada hay una de respaldo con las 14 monedas, marcada como aproximada', Object.keys(r.rates));
  t(C.tasas && close(r.rates.USD, C.tasas.USD) && close(r.rates.HUF, C.tasas.HUF) && r.rates.BAM === 1.95583, 'E6: …y es la de la tabla (BCE, 11/12/2026), no una cifra suelta', r.rates);
}
// una cotización guardada por la v58.6 (solo dólar, libra y corona) se completa con la tabla, sin pisar lo que ya tenía
store.clear();
localStorage.setItem('viajes-rates-v1', JSON.stringify({ date: '2026-12-10', fetched: Date.now(), rates: { EUR: 1, USD: 1.1, GBP: 0.86, CZK: 24.5 }, approx: false }));
{
  const r = bud.getRates();
  t(r.rates.USD === 1.1 && r.rates.GBP === 0.86 && r.rates.CZK === 24.5 && r.date === '2026-12-10' && r.approx === false, 'E7: una cotización guardada por la v58.6 conserva sus valores, su fecha y que era real', r);
  t(C.tasas && CODIGOS.every(k => typeof r.rates[k] === 'number' && r.rates[k] > 0) && close(r.rates.HUF, C.tasas.HUF) && r.rates.BAM === 1.95583, 'E8: …y las monedas nuevas salen de la tabla (convertir nunca deja el importe sin tocar)', r.rates);
  t(close(bud.convert(2700, 'HUF', 'USD'), 2700 / TS.HUF * 1.1, 1e-6), 'E9: 2.700 HUF a dólares usa la cotización guardada del dólar y la de referencia del forinto', bud.convert(2700, 'HUF', 'USD'));
}
t(close(bud.convert(100, 'EUR', 'HUF', { rates: { EUR: 1, HUF: 370 } }), 37000) && close(bud.convert(3700, 'HUF', 'EUR', { rates: { EUR: 1, HUF: 370 } }), 10) && bud.convert(5, 'XXX', 'EUR', { rates: { EUR: 1 } }) === 5, 'E10: convert pasa por el euro (y una moneda desconocida no se inventa)');
// pedir cotizaciones: ahora de todas las monedas, y una guardada sin las nuevas se considera vieja aunque sea de hace un rato
{
  const pedidas = [];
  globalThis.fetch = async url => { pedidas.push(String(url)); return { ok: true, json: async () => ({ date: '2026-12-11', rates: { USD: 1.082, GBP: 0.83505, CZK: 24.495, HUF: 368.43, TRY: 55.4064, DKK: 7.4751, SEK: 11.2785, NOK: 10.726, ISK: 136.8, PLN: 4.4675, CHF: 0.9297, RON: 5.3491 } }) }; };
  store.clear();
  localStorage.setItem('viajes-rates-v1', JSON.stringify({ date: '2026-12-13', fetched: Date.now() - 60e3, rates: { EUR: 1, USD: 1.1, GBP: 0.86, CZK: 24.5 }, approx: false }));
  const r = await bud.refreshRates();
  t(pedidas.length === 1 && ['HUF', 'TRY', 'DKK', 'SEK', 'NOK', 'ISK', 'PLN', 'CHF', 'RON', 'USD', 'GBP', 'CZK'].every(k => (pedidas[0] || '').includes(k)), 'E11: pide a Frankfurter las 12 monedas que cotiza el BCE (no pide BAM: es fija)', pedidas);
  t(pedidas.length > 0 && !pedidas[0].includes('BAM') && pedidas[0].includes('base=EUR'), 'E12: …sin BAM y con el euro como base');
  t(r.rates.HUF === 368.43 && r.rates.BAM === 1.95583 && r.rates.EUR === 1 && r.approx === false && r.date === '2026-12-11', 'E13: guarda todas, completa el marco con su cambio fijo y no las marca como aproximadas', r);
  const g = JSON.parse(localStorage.getItem('viajes-rates-v1'));
  t(g.rates.HUF === 368.43 && g.rates.BAM === 1.95583, 'E14: y queda guardado en el dispositivo', g.rates);
  const n = pedidas.length; await bud.refreshRates();
  t(pedidas.length === n, 'E15: con una cotización completa de hace menos de 12 horas no vuelve a pedir');
  // si el servidor no trae alguna de las nuevas, igual se aprovecha lo que trae y se completa con la tabla
  store.clear(); const antes = pedidas.length;
  globalThis.fetch = async url => { pedidas.push(String(url)); return { ok: true, json: async () => ({ date: '2026-12-12', rates: { USD: 1.09, GBP: 0.84, CZK: 24.4 } }) }; };
  const r2 = await bud.refreshRates(true);
  t(pedidas.length === antes + 1 && r2.rates.USD === 1.09 && r2.approx === false && close(r2.rates.HUF, TS.HUF), 'E16: si el servidor solo trae dólar, libra y corona, se guardan y el resto sale de la tabla (la cotización sigue siendo real)', r2.rates);
  globalThis.fetch = async () => { throw new Error('sin red'); };
  store.clear(); const r3 = await bud.refreshRates(true);
  t(r3.approx === true && CODIGOS.every(k => r3.rates[k] > 0), 'E17: sin conexión ni nada guardado: respaldo aproximado de las 14 monedas');
}
// la cotización del día de pago
{
  store.clear();
  localStorage.setItem('viajes-rates-v1', JSON.stringify({ date: '2026-12-11', fetched: Date.now(), rates: { EUR: 1, USD: 1.082, GBP: 0.83505, CZK: 24.495, HUF: 368.43, TRY: 55.4064, DKK: 7.4751, SEK: 11.2785, NOK: 10.726, ISK: 136.8, PLN: 4.4675, CHF: 0.9297, RON: 5.3491, BAM: 1.95583 }, approx: false }));
  const f = bud.fxNow();
  t(f && f.d === '2026-12-11' && CODIGOS.filter(k => k !== 'EUR').every(k => f.r[k] > 0) && f.r.EUR === undefined, 'E18: la cotización del día de pago incluye todas las monedas (menos el euro, que vale 1)', f);
  t(bud.validFx(f) && bud.validFx({ d: '2026-12-01', r: { USD: 1.1, GBP: 0.86, CZK: 24.5 } }), 'E19: …y una cotización de pago guardada por la v58.6 (solo dólar, libra y corona) sigue siendo válida');
  t(!bud.validFx({ d: null, r: { USD: 1.1, GBP: 0.86 } }) && !bud.validFx({ r: { USD: 1.1, GBP: 0, CZK: 24 } }) && !bud.validFx(null), 'E20: una incompleta o rota no vale');
  const c1 = st.cleanFx(f), c2 = st.cleanFx({ d: '2026-12-01', r: { USD: 1.1, GBP: 0.86, CZK: 24.5 } });
  t(c1 && c1.r.HUF === 368.43 && c1.r.BAM === 1.95583 && Object.keys(c1.r).length === CODIGOS.length - 1, 'E21: al guardar o restaurar se conservan las monedas nuevas', c1 && Object.keys(c1.r));
  t(eq(c2, { d: '2026-12-01', r: { USD: 1.1, GBP: 0.86, CZK: 24.5 } }), 'E22: …y la de la v58.6 queda exactamente igual', c2);
  const c3 = st.cleanFx({ d: '2026-12-01', r: { USD: 1.1, GBP: 0.86, CZK: 24.5, HUF: -3, XXX: 5, TRY: 'x', DKK: 7.4 } });
  t(c3 && eq(Object.keys(c3.r).sort(), ['CZK', 'DKK', 'GBP', 'USD']), 'E23: un valor roto o una moneda desconocida se descartan sin tirar el resto', c3 && c3.r);
  t(st.cleanFx({ r: { USD: 1.1, GBP: 0.86 } }) === null, 'E24: sin dólar, libra o corona no hay cotización de pago');
}

// ---------------------------------------------------------------- F · líneas del presupuesto con precios en moneda local
const wd = id => 'wd-' + id;
const bpIds = cityItems('budapest').filter(it => it.price > 0 && /^wd-/.test(it.id)).slice(0, 2).map(it => it.id);
const legs = (city, start, end) => ({ trip: { city, days: 0, start, legs: [{ id: 'LB', city, start, end, hotel: null }] } });
reset({ ...legs('budapest', '2027-02-01', '2027-02-03'), tickets: [
  { id: 'n1', placeId: bpIds[0], date: '2027-02-02', time: '10:00', qty: 2, price: null, pv: 2 },                                // sin importe: va a la tarifa del lugar (en forintes)
  { id: 'n2', placeId: bpIds[1], date: '2027-02-02', time: '12:00', qty: 1, price: 15, pv: 2, cur: '€' },                          // comprada en la v58.6 en euros: sigue en euros
  { id: 'n3', placeId: bpIds[1], date: '2027-02-02', time: '14:00', qty: 1, price: 3000, pv: 2, cur: 'HUF' },                      // cargada ahora en forintes
  { id: 'n4', placeId: bpIds[1], date: '2027-02-02', time: '16:00', qty: 1, price: 20, pv: 2 },                                    // muy vieja, sin moneda: eran euros
] });
{
  const trip = await import('../../src/lib/trip.js'); trip.syncTrip();
  const L = bud.lines().filter(l => l.src === 'ticket'); const por = id => L.find(l => l.id === 'tk' + id);
  t(por('n1') && por('n1').cur === 'HUF' && por('n1').amount === BY_ID[bpIds[0]].price * 2 && por('n1').status === 'reservado', 'F1: una entrada sin importe de un lugar de Budapest se estima con el precio del lugar, en forintes', por('n1'));
  t(por('n2') && por('n2').cur === 'EUR' && por('n2').amount === 15, 'F2: una entrada pagada en euros en la v58.6 sigue en euros (no se convierte lo ya guardado)', por('n2'));
  t(por('n3') && por('n3').cur === 'HUF' && por('n3').amount === 3000, 'F3: una cargada en forintes queda en forintes', por('n3'));
  t(por('n4') && por('n4').cur === 'EUR' && por('n4').amount === 20, 'F4: una vieja sin moneda de Budapest sigue siendo euros (no pasa a forintes de golpe)', por('n4'));
  const s = bud.summarize(L, 'USD', { rates: { EUR: 1, USD: 1.1, HUF: 400, GBP: 0.86, CZK: 24.5 } });
  const esperado = (por('n1').amount / 400 + 15 + 3000 / 400 + 20) * 1.1;
  t(close(s.total.total, esperado, 0.01), 'F5: el total en dólares suma cada importe convertido desde su moneda', [s.total.total, esperado]);
}
reset({ ...legs('londres', '2027-02-01', '2027-02-03'), tickets: [{ id: 'l1', placeId: cityItems('londres').find(it => it.price > 0).id, date: '2027-02-02', time: '10:00', qty: 1, price: 30, pv: 2 }] });
{
  const L = bud.lines().filter(l => l.src === 'ticket');
  t(L.length === 1 && L[0].cur === 'GBP' && L[0].amount === 30, 'F6: (control) una entrada vieja sin moneda de Londres sigue siendo libras', L[0]);
}
// un pago con cotización en forintes se convierte con la cotización de ese día, no con la de hoy
{
  const fx = { d: '2026-12-01', r: { USD: 1.1, GBP: 0.86, CZK: 24.5, HUF: 400 } };
  const L = [{ id: 'a', cat: 'entradas', title: 'x', amount: 4000, cur: 'HUF', status: 'pagado', day: 0, src: 'manual', fx }];
  const s = bud.summarize(L, 'USD', { rates: { EUR: 1, USD: 1.2, GBP: 0.9, CZK: 25, HUF: 380 } });
  t(close(s.total.total, 4000 / 400 * 1.1, 0.01), 'F7: un pago en forintes se convierte con la cotización del día en que se pagó', s.total);
  const viejo = { d: '2026-12-01', r: { USD: 1.1, GBP: 0.86, CZK: 24.5 } };
  const s2 = bud.summarize([{ ...L[0], fx: viejo }], 'USD', { rates: { EUR: 1, USD: 1.2, GBP: 0.9, CZK: 25, HUF: 380 } });
  t(close(s2.total.total, 4000 / 380 * 1.2, 0.01), 'F8: si esa cotización guardada no incluye el forinto, se usa la de hoy (jamás se deja el importe sin convertir)', s2.total);
}

// ---------------------------------------------------------------- G · estado guardado y copias de seguridad
{
  const viejo = { amount: 900, cur: 'USD', people: 2, items: [
    { id: 'g1', cat: 'otros', title: 'taxi', amount: 30, cur: 'EUR', status: 'pagado', day: 0, fx: { d: '2026-12-01', r: { USD: 1.1, GBP: 0.86, CZK: 24.5 } } },
    { id: 'g2', cat: 'transporte', title: 'tren', amount: 800, cur: 'CZK', status: 'reservado', day: 1 },
    { id: 'g3', cat: 'entradas', title: 'museo', amount: 12, cur: 'GBP', status: 'estimado', day: 2 },
    { id: 'g4', cat: 'otros', title: 'café', amount: 5, cur: 'USD', status: 'estimado', day: null } ] };
  const nuevo = { ...viejo, items: [...viejo.items, { id: 'g5', cat: 'gastronomia', title: 'cena', amount: 9000, cur: 'HUF', status: 'estimado', day: 1 }, { id: 'g6', cat: 'otros', title: 'raro', amount: 5, cur: 'XXX', status: 'estimado', day: 1 }] };
  const abrir = async (budget, n) => { store.clear(); localStorage.setItem('viajes-v4', JSON.stringify({ ...freshState(), onboarded: true, budget })); return (await import('../../src/lib/state.js?relee=' + n)).S.budget; };
  const b1 = await abrir(viejo, 1);
  t(eq(b1, viejo), 'G1: un presupuesto de la v58.6 se lee idéntico (monedas, importes, estados, días y cotización de pago)', b1);
  const b2 = await abrir(nuevo, 2);
  const it = id => b2.items.find(i => i.id === id);
  t(it('g5') && it('g5').cur === 'HUF' && it('g5').amount === 9000, 'G2: un gasto en forintes se conserva al volver a abrir la app', b2.items.map(i => i.id + ':' + i.cur));
  t(it('g6') && it('g6').cur === 'USD', 'G3: una moneda desconocida cae en dólares como siempre', b2.items.map(i => i.id + ':' + i.cur));
  t(eq(it('g1').fx, { d: '2026-12-01', r: { USD: 1.1, GBP: 0.86, CZK: 24.5 } }) && it('g2').cur === 'CZK' && it('g3').cur === 'GBP', 'G4: lo viejo (cotización de pago, coronas, libras) queda igual', b2.items.slice(0, 3));
  const b3 = await abrir({ ...nuevo, cur: 'HUF' }, 3);
  t(b3.cur === 'HUF', 'G5: el presupuesto total también puede estar en una moneda nueva', b3.cur);
}
{
  const trip = { city: 'budapest', days: 0, start: '2027-02-01', legs: [{ id: 'LB', city: 'budapest', start: '2027-02-01', end: '2027-02-03', hotel: null }] };
  const raw = { trip, assign: [], tickets: [
    { id: 'k1', placeId: bpIds[0], date: '2027-02-02', time: '10:00', qty: 1, price: 15, pv: 2, cur: '€' },
    { id: 'k2', placeId: bpIds[0], date: '2027-02-02', time: '12:00', qty: 1, price: 3000, pv: 2, cur: 'HUF', fx: { d: '2026-12-11', r: { USD: 1.082, GBP: 0.83505, CZK: 24.495, HUF: 368.43 } } },
    { id: 'k3', placeId: bpIds[0], date: '2027-02-02', time: '14:00', qty: 1, price: 7, pv: 2, cur: 'XXX' },
    { id: 'k4', placeId: bpIds[0], date: '2027-02-02', time: '16:00', qty: 1, price: 9, pv: 2, cur: 'Kč' } ] };
  let n = 0; const uid = () => 'u' + (++n).toString(36) + 'xyz';
  const r = bk.restoreTrip(raw, uid);
  const tk = r && r.state && r.state.tickets, por = id => tk && tk.find(x => x.id === id);
  t(tk && tk.length === 4 && por('k1').cur === '€' && por('k2').cur === 'HUF' && por('k4').cur === 'Kč', 'G6: una copia de seguridad restaura entradas en euros, forintes y coronas con su moneda', tk && tk.map(x => x.id + ':' + x.cur));
  t(tk && por('k3').cur === '€', 'G7: una moneda desconocida en una copia cae en euros como antes', tk && tk.map(x => x.id + ':' + x.cur));
  t(tk && por('k2').fx && por('k2').fx.r.HUF === 368.43 && por('k1').fx === undefined, 'G8: la cotización del día de pago en forintes sobrevive a la copia', tk && por('k2').fx);
  const raw2 = { ...raw, tickets: [], transfers: { 'LB>LB': { price: 2000, cur: 'HUF', pstatus: 'reservado' } }, budget: { amount: 500, cur: 'HUF', people: 1, items: [{ id: 'gb1', cat: 'otros', title: 'x', amount: 4000, cur: 'HUF', status: 'estimado', day: null }] } };
  const r2 = bk.restoreTrip(raw2, uid), b = r2 && r2.state && r2.state.budget;
  t(b && b.cur === 'HUF' && b.items.length === 1 && b.items[0].cur === 'HUF', 'G9: el presupuesto de una copia puede estar en forintes', b);
}

// ---------------------------------------------------------------- H · el importador
{
  const bu = { id: 'budapest', nombre: 'Budapest', ...imp.monedaDe(imp.CIUDADES.find(c => c.id === 'budapest')) };
  const mB = imp.monedaDe(imp.CIUDADES.find(c => c.id === 'budapest')), mZ = imp.monedaDe(imp.CIUDADES.find(c => c.id === 'zurich')), mP = imp.monedaDe(imp.CIUDADES.find(c => c.id === 'praga')), mL = imp.monedaDe(imp.CIUDADES.find(c => c.id === 'londres')), mM = imp.monedaDe(imp.CIUDADES.find(c => c.id === 'madrid'));
  t(mB.moneda === 'HUF' && C.tasas && close(mB.fx, TS.HUF * 0.8, 1e-6) && mB.aEur === undefined, 'H1: Budapest: forintes, el factor es la cotización de referencia por su nivel de precios (0,8) y ya no se pasa a euros', mB);
  t(mZ.moneda === 'CHF' && C.tasas && close(mZ.fx, TS.CHF * 1.6, 1e-6) && mZ.aEur === undefined, 'H2: Zúrich: francos, con su nivel (1,6)', mZ);
  t(eq(mP, { moneda: 'CZK', fx: 25 }) && close(mL.fx, 0.85 * 1.1, 1e-9) && mL.moneda === 'GBP' && eq(mM, { moneda: 'EUR', fx: 1 }), 'H3: Praga, Londres y las ciudades de euros se calculan exactamente como antes', [mP, mL, mM]);
  t(imp.CIUDADES.every(c => { const m = imp.monedaDe(c); return m.fx > 0 && isFinite(m.fx) && m.aEur === undefined && M.MONEDAS && M.MONEDAS[m.moneda]; }), 'H4: todas las ciudades tienen moneda de la tabla y un factor válido');
  const F = (nombre, q = 'Q1') => ({ q, nombre, es: nombre, en: nombre, desEs: '', desEn: '', lat: 47.5, lng: 19, sl: 20, clases: ['Q1'] });
  const CLS = { Q1: { es: 'castillo', tops: ['castillo'] } };
  const lugar = { fila: F('Castillo de Buda'), tipo: 'castillo' };
  const r = arm.aFila(lugar, bu, CLS, [{ t: { opening_hours: 'Tu-Su 10:00-18:00', fee: 'yes', charge: '4000 HUF' } }]);
  t(r[10] === 4000 && !/p/.test(r[12]) && !/h/.test(r[12]), 'H5: 4000 forintes de OpenStreetMap se guardan como 4000 forintes y el precio ya no queda como estimado', r);
  t(arm.aFila(lugar, bu, CLS, [{ t: { fee: 'yes', charge: '100 HUF' } }])[10] === 100, 'H6: un cobro chico se guarda tal cual');
  const g = arm.aFila(lugar, bu, CLS, [{ t: { fee: 'no' } }]);
  t(g[10] === 0 && !/p/.test(g[12]), 'H7: «fee=no» sigue siendo gratis y seguro', g);
  const e = arm.aFila(lugar, bu, CLS, null);
  t(e[10] >= 1000 && e[10] <= 8000 && /p/.test(e[12]) && /h/.test(e[12]), 'H8: sin datos de OpenStreetMap el precio es una estimación por tipo en forintes (y queda marcada como tal)', e[10]);
  const o = arm.aFila(lugar, bu, CLS, [{ t: { fee: 'yes', charge: '12 EUR' } }]);
  t(o[10] !== 12 && /p/.test(o[12]), 'H9: un monto en otra moneda que la local no se toma como si fuera forintes: queda estimado', o);
  const m = arm.aFila(lugar, { id: 'madrid', nombre: 'Madrid', fx: 1, moneda: 'EUR' }, CLS, [{ t: { fee: 'yes', charge: '12 EUR' } }]);
  t(m[10] === 12 && !/p/.test(m[12]), 'H10: (control) en euros el monto se usa tal cual', m);
}
{
  const ciudades = inf.cargarCiudades(['budapest', 'roma']);
  const txt = inf.renderInforme(ciudades, { fecha: '2026-12-13' });
  const seccion = n => { const i = txt.indexOf('## ' + n + '\n'); return i < 0 ? '' : txt.slice(i, txt.indexOf('\n## ', i + 4) < 0 ? undefined : txt.indexOf('\n## ', i + 4)); };
  const sb = seccion('Budapest'), sr = seccion('Roma');
  t(/Moneda: HUF/.test(sb) && /368,43/.test(sb) && /11\/12\/2026/.test(sb) && /Banco Central Europeo/.test(sb), 'H12: el informe de Budapest dice la moneda y el cambio usado (valor, fecha y fuente)', sb.slice(0, 500));
  t(sr && !/Cambio usado/.test(sr), 'H13: el de una ciudad en euros no lleva línea de cambio', sr.slice(0, 300));
}

done();
