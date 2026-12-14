/* Presupuesto del viaje.
   Todo lo que cuesta algo se junta en «líneas»: {id, cat, title, amount, cur, status, day, src}.
   Vienen de tres lugares:
   · las entradas (con importe pagado → pagado; sin importe → reservado, con el precio del lugar si se conoce)
   · las visitas del itinerario que cuestan algo y todavía no tienen entrada → estimado (precio por persona × personas)
   · los traslados que tienen costo, y los gastos que carga la persona a mano (alojamiento, comida, etc.)
   Cada línea está siempre en uno de tres estados: estimado, reservado o pagado. Nunca se mezclan.
   Los importes se convierten a la moneda elegida (dólar o euro) con la cotización guardada. */
import { S, upgradeTickets } from './state.js';
import { BY_ID } from '../data/index.js';
import { getCity } from '../data/cities.js';
import { MONEDAS, CODIGOS, COTIZACION, PEDIDAS, isoOf } from '../data/monedas.js';
import { journeys, dIdx } from './trip.js';
import { priceKind, priceValid } from './price.js';
const isIso = s => { if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false; const d = new Date(s + 'T12:00:00'); return !isNaN(d) && d.toISOString().slice(0, 10) === s; };
import { pairByKey } from './transfers.js';

export const B_CATS = [['alojamiento', 'Alojamiento', 'bed-double'], ['entradas', 'Entradas', 'ticket'], ['transporte', 'Transporte', 'train-front'], ['gastronomia', 'Gastronomía', 'utensils'], ['otros', 'Otros', 'wallet']];
export const B_STATUS = [['estimado', 'Estimado'], ['reservado', 'Reservado'], ['pagado', 'Pagado']];
export const DISPLAY = ['USD', 'EUR'];                                  // monedas en las que se muestra todo
export const B_CURS = Object.entries(MONEDAS).map(([k, m]) => [k, m.sym]);   // monedas en las que se carga un gasto: las cuatro de siempre y las del catálogo (data/monedas.js)
export const SYM = Object.fromEntries(B_CURS);
export const isoOfSym = (s, fallback = 'EUR') => isoOf(s, fallback);              // «€» → EUR, «HUF» → HUF; lo ambiguo o desconocido no se adivina
export const catOf = k => B_CATS.find(c => c[0] === k) || B_CATS[4];
export const NOTICE = 'El precio es un estimado; la cotización puede variar según tu banco.';

/* ---------- moneda elegida (se guarda en el dispositivo, vale para todos los viajes) ---------- */
const SKEY = 'viajes-settings-v1';
export function getDisplayCur() {
  try { const s = JSON.parse(localStorage.getItem(SKEY)); if (s && DISPLAY.includes(s.cur)) return s.cur; } catch (e) { /* sin ajustes */ }
  return 'USD';
}
export function setDisplayCur(c) {
  if (!DISPLAY.includes(c)) return;
  let s = {};
  try { s = JSON.parse(localStorage.getItem(SKEY)) || {}; } catch (e) { s = {}; }
  s.cur = c;
  try { localStorage.setItem(SKEY, JSON.stringify(s)); } catch (e) { /* sin lugar */ }
}

/* ---------- cotizaciones ----------
   Se piden a Frankfurter (gratis, sin clave; republica las cotizaciones de referencia del Banco Central Europeo) y se guardan en el dispositivo.
   Se piden todas las monedas del catálogo juntas (data/monedas.js). Sin conexión se usa la última guardada; lo que a esa cotización le falte (el marco bosnio, que es fijo,
   o una moneda que se sumó después de guardarla) sale de la tabla de referencia. Si nunca hubo una, todo sale de la tabla y se marca como aproximado. */
const RKEY = 'viajes-rates-v1';
const REF = COTIZACION.tasas;     // cuántas unidades de cada moneda vale 1 EUR (solo de respaldo: BCE, 11/12/2026)
const HOURS = 12;
const posNum = v => typeof v === 'number' && v > 0;
function guardada() {
  try {
    const r = JSON.parse(localStorage.getItem(RKEY));
    if (r && r.rates && r.rates.EUR === 1 && Object.values(r.rates).every(posNum)) return r;
  } catch (e) { /* sin cotización guardada */ }
  return null;
}
export function getRates() {
  const r = guardada();
  return r ? { ...r, rates: { ...REF, ...r.rates } } : { date: null, fetched: 0, rates: { ...REF }, approx: true };
}
const URLS = ['https://api.frankfurter.dev/v1/latest?base=EUR&symbols=' + PEDIDAS.join(','), 'https://api.frankfurter.app/latest?from=EUR&to=' + PEDIDAS.join(',')];
let pending = null, lastFail = 0;
// Devuelve la cotización vigente; la pide de nuevo si pasaron más de 12 horas (o si force) o si la guardada no trae alguna moneda del catálogo (una de la v58.6).
// Si falla, queda la que había (y no se vuelve a intentar durante un minuto, para no pedir en cada pantalla que se dibuja sin conexión).
export function refreshRates(force) {
  const cur = getRates(), g = guardada();
  const completa = !!g && PEDIDAS.every(k => posNum(g.rates[k]));
  if (!force && cur.fetched && completa && Date.now() - cur.fetched < HOURS * 3600e3) return Promise.resolve(cur);
  if (!force && Date.now() - lastFail < 60e3) return Promise.resolve(cur);
  if (pending) return pending;
  pending = (async () => {
    for (const u of URLS) {
      try {
        const res = await fetch(u, { cache: 'no-store' });
        if (!res.ok) continue;
        const j = await res.json();
        const got = { EUR: 1, ...j.rates };
        if (!['USD', 'GBP', 'CZK'].every(k => posNum(got[k]))) continue;
        const rates = {}; for (const k of CODIGOS) rates[k] = posNum(got[k]) ? got[k] : REF[k];   // lo que el servidor no trae sale de la tabla
        const r = { date: String(j.date || '').slice(0, 10) || null, fetched: Date.now(), rates, approx: false };
        try { localStorage.setItem(RKEY, JSON.stringify(r)); } catch (e) { /* sin lugar */ }
        lastFail = 0;
        return r;
      } catch (e) { /* se prueba con el otro servidor */ }
    }
    lastFail = Date.now();
    return cur;
  })().finally(() => { pending = null; });
  return pending;
}
export function convert(amount, from, to, rates) {
  if (from === to) return amount;
  const R = (rates || getRates()).rates;
  if (!R[from] || !R[to]) return amount;
  return amount / R[from] * R[to];
}
// La cotización del día en que algo se marca como pagado (para que su costo en la otra moneda no cambie después). null = no hay una cotización real guardada
export function fxNow() {
  const r = getRates();
  if (r.approx || !r.rates) return null;
  const rr = {}; for (const k of CODIGOS) if (k !== 'EUR') rr[k] = r.rates[k];     // el euro vale 1: no se guarda
  return { d: r.date || null, r: rr };
}
export const validFx = f => !!(f && typeof f === 'object' && f.r && typeof f.r === 'object' && ['USD', 'GBP', 'CZK'].every(k => typeof f.r[k] === 'number' && f.r[k] > 0));
const convertFx = (amount, from, to, fx) => convert(amount, from, to, { rates: { EUR: 1, ...fx.r } });
const fxCubre = (fx, a, b) => [a, b].every(k => k === 'EUR' || posNum(fx.r[k]));   // una cotización de pago de la v58.6 no trae las monedas nuevas

/* ---------- precios: null = no se sabe · 0 = gratis (confirmado) · mayor que 0 = importe ----------
   Las entradas guardadas antes de la v42 con importe 0 significaban «sin importe cargado»: al abrirlas pasan a «no se sabe» (no se asume gratis ni pagado). */
export const priceKnown = priceValid;                                    // la misma regla que el filtro «gratis» (price.js)
export { upgradeTickets };

/* ---------- el día de un gasto cargado a mano ----------
   Antes se guardaba el número de día, que cambia cuando se editan los tramos. Ahora se guarda el tramo y la posición dentro del tramo (ref) y la fecha.
   · pagado → manda la fecha (es historia: no se mueve si cambian los tramos)
   · estimado o reservado → manda el tramo y la posición (se mueve con su ciudad)
   Si ese día ya no existe, el gasto queda «fuera del itinerario»: no se reasigna a otro día ni se pierde. */
export function refOfK(k) { const j = journeys()[k]; return j ? { ref: j.legId + ':' + j.off, date: j.date } : null; }
export function expenseDay(i, js = journeys()) {
  if (i.ref == null && i.day == null && !i.date) return { k: -1, orphan: false };            // todo el viaje
  const [lid, off] = String(i.ref || '').split(':');
  const byRef = i.ref ? js.find(j => j.legId === lid && String(j.off) === off) : null;
  const byDate = isIso(i.date) ? (js.find(j => j.date === i.date && (!lid || j.legId === lid)) || js.find(j => j.date === i.date)) : null;
  const j = i.status === 'pagado' ? (byDate || (!i.date ? byRef : null)) : (byRef || (!i.ref && !isIso(i.date) && Number.isInteger(i.day) ? js[i.day] : null));
  if (j) return { k: j.k, orphan: false };
  if (!i.ref && !isIso(i.date) && Number.isInteger(i.day) && js[i.day]) return { k: i.day, orphan: false };
  return { k: -1, orphan: true };
}
// Una sola vez por viaje: los gastos con número de día pasan a guardar tramo + posición + fecha (se usa el itinerario actual)
export function upgradeBudget() {
  const B = S.budget; if (!B || !Array.isArray(B.items)) return;
  const js = journeys();
  for (const i of B.items) {
    if (i.ref || isIso(i.date) || !Number.isInteger(i.day)) continue;
    const j = js[i.day]; if (!j) continue;
    i.ref = j.legId + ':' + j.off; i.date = j.date;
  }
  S.tickets = upgradeTickets(S.tickets);
}

/* ---------- líneas ---------- */
const cityCur = id => isoOfSym(getCity(id).cur);
// La moneda de una entrada que no trae la suya (muy viejas): la de su ciudad como se veía antes de la v58.7 (euros en las 14 ciudades que pasaron entonces a su moneda)
export const cityCurAntes = id => { const c = getCity(id); return isoOfSym(c.curAntes || c.cur); };
export const ticketCur = (t, it) => isoOfSym(t.cur, it ? cityCurAntes(it.city) : 'EUR');
const catOfPlace = it => (it.cat === 'restaurante' ? 'gastronomia' : it.cat === 'tienda' ? 'otros' : 'entradas');
const emptyAmt = () => ({ estimado: 0, reservado: 0, pagado: 0, total: 0 });

// Todo lo que cuesta algo en este viaje, en su moneda original. day: número de día del viaje (o -1 si no es de un día en particular)
export function lines() {
  const out = [], B = S.budget || {}, people = B.people || 1, K = S.trip.days || 0;
  const tk = S.tickets || [];
  // entradas
  for (const t of tk) {
    const it = t.placeId ? BY_ID[t.placeId] : null, day = dIdx(t.date, t.placeId);
    const title = it ? it.name : (t.provider || 'Entrada');
    const price = t.pv === 2 ? t.price : (t.price > 0 ? t.price : null);   // sin migrar: un 0 viejo es «sin importe cargado»
    if (price > 0) out.push({ id: 'tk' + t.id, cat: 'entradas', title, amount: price, cur: ticketCur(t, it), status: 'pagado', day, src: 'ticket', qty: t.qty || 1, fx: validFx(t.fx) ? t.fx : null });
    else if (price === 0) continue;                                          // gratis, confirmado: no suma nada
    else if (it && priceValid(it.price) && it.price > 0) out.push({ id: 'tk' + t.id, cat: 'entradas', title, amount: it.price * (t.qty || 1), cur: cityCur(it.city), status: 'reservado', day, src: 'ticket', qty: t.qty || 1 });
  }
  // visitas del itinerario con costo y sin entrada ese día (un lugar repetido el mismo día es una sola visita: el costo se cuenta una vez)
  const counted = new Set();
  for (const a of S.assign || []) {
    if (a.day >= K || a.outside) continue;                                   // «solo por fuera» no cuesta entrada
    const it = BY_ID[a.id];
    if (!it || !(priceValid(it.price) && it.price > 0)) continue;       // un precio que no vale (vacío, NaN, negativo, texto) no suma: se cuenta aparte como «sin precio»
    if (tk.some(t => t.placeId === a.id && dIdx(t.date, t.placeId) === a.day)) continue;
    if (counted.has(a.id + '|' + a.day)) continue;
    counted.add(a.id + '|' + a.day);
    out.push({ id: 'as' + a.uid, cat: catOfPlace(it), title: it.name, amount: it.price * people, cur: cityCur(it.city), status: 'estimado', day: a.day, src: 'place', qty: people });
  }
  // traslados con costo
  for (const [key, t] of Object.entries(S.transfers || {})) {
    if (!t || t.skip || !(t.price > 0)) continue;
    const p = pairByKey(key); if (!p) continue;
    const j = journeys().find(x => x.date === p.from.end && x.city === p.from.city);
    out.push({ id: 'tr' + key, cat: 'transporte', title: `${getCity(p.from.city).name} → ${getCity(p.to.city).name}`, amount: t.price, cur: B_CURS.some(c => c[0] === t.cur) ? t.cur : 'EUR',
      status: B_STATUS.some(s => s[0] === t.pstatus) ? t.pstatus : 'reservado', day: j ? j.k : -1, src: 'transfer', key, fx: validFx(t.fx) ? t.fx : null });
  }
  // gastos cargados a mano
  const js = journeys();
  for (const i of B.items || []) { const d = expenseDay(i, js); out.push({ id: i.id, cat: i.cat, title: i.title || catOf(i.cat)[1], amount: i.amount, cur: i.cur, status: i.status, day: d.k, orphan: d.orphan, src: 'manual', fx: validFx(i.fx) ? i.fx : null }); }
  return out;
}
// Los lugares del itinerario que necesitan entrada y todavía no la tienen para la fecha de su visita.
// Se mira cada visita: «solo por fuera» no necesita entrada, y una entrada solo cubre la visita de su fecha (la del lunes no cubre la del jueves).
export function placesNeedingTicket() {
  const K = S.trip.days || 0;
  return [...new Set((S.assign || []).filter(a => a.day < K && !a.outside && BY_ID[a.id] && BY_ID[a.id].ticket && !(S.tickets || []).some(k => k.placeId === a.id && dIdx(k.date, k.placeId) === a.day)).map(a => a.id))];
}
// Cuántas entradas o lugares del viaje no tienen precio (no se sabe): el total es parcial.
// Cuentan los lugares tuyos sin importe y (v58.3) los importados con un 0 estimado en un lugar que podría cobrar (priceKind «sinDato»): ni se dan por gratis ni suman.
export function unknownPrices() {
  let n = 0; const K = S.trip.days || 0;
  for (const t of S.tickets || []) { const it = t.placeId ? BY_ID[t.placeId] : null; const p = t.pv === 2 ? t.price : (t.price > 0 ? t.price : null); if (p == null && !(it && priceValid(it.price) && it.price > 0)) n++; }
  const counted = new Set();   // un lugar repetido el mismo día es una sola visita
  for (const a of S.assign || []) { if (a.day >= K || a.outside) continue; const it = BY_ID[a.id]; if (it && ((it.mine && !priceValid(it.price)) || priceKind(it) === 'sinDato') && !(S.tickets || []).some(t => t.placeId === a.id && dIdx(t.date, t.placeId) === a.day) && !counted.has(a.id + '|' + a.day)) { counted.add(a.id + '|' + a.day); n++; } }
  return n;
}

// Suma las líneas en la moneda elegida: total, por categoría y por día; siempre separado en estimado, reservado y pagado
export function summarize(ls, to, rates) {
  const tot = emptyAmt(), cat = {}, day = {}, none = emptyAmt();
  let hist = 0, eq = 0;       // pagos convertidos con la cotización del día que se pagaron / con la de hoy (no se guardó la del día)
  B_CATS.forEach(c => { cat[c[0]] = emptyAmt(); });
  const add = (o, st, v) => { o[st] += v; o.total += v; };
  for (const l of ls) {
    const hasFx = l.status === 'pagado' && validFx(l.fx) && l.cur !== to && fxCubre(l.fx, l.cur, to);
    if (l.status === 'pagado' && l.cur !== to) { if (hasFx) hist++; else eq++; }
    const v = hasFx ? convertFx(l.amount, l.cur, to, l.fx) : convert(l.amount, l.cur, to, rates);
    add(tot, l.status, v); add(cat[l.cat] || cat.otros, l.status, v);
    if (l.day >= 0) add(day[l.day] || (day[l.day] = emptyAmt()), l.status, v); else add(none, l.status, v);
  }
  return { total: tot, cat, day, none, n: ls.length, hist, eq };
}

// Lo que se ve en pantalla: «US$ 1.234» (importes en números redondos: son estimados) y, solo si es menos de 10, con centavos («US$ 4,80»)
// Importes exactos (pagos, subtotales, totales): siempre con centavos
const sinDecimales = cur => !!(MONEDAS[cur] && MONEDAS[cur].dec === 0);       // forinto y corona islandesa
export function fmtExact(v, cur) {
  const d = sinDecimales(cur) ? 0 : 2;
  const s = (Math.round(v * 10 ** d) / 10 ** d).toLocaleString('es-UY', { minimumFractionDigits: d, maximumFractionDigits: d });
  return (SYM[cur] || cur) + ' ' + s;
}
export function fmtMoney(v, cur) {
  const big = Math.abs(v) >= 10 || sinDecimales(cur);
  const s = (big ? Math.round(v) : Math.round(v * 100) / 100).toLocaleString('es-UY', big ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (SYM[cur] || cur) + ' ' + s;
}
