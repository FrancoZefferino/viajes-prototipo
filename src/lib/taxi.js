// =====================================================================
// TAXI O APP DE VIAJES: precio estimado de un tramo (v58.56 · Caminatas 5A)
//
// El armado (lib/optimizer.js) decide qué tramos van en taxi y cuánto tardan. Acá se calcula cuánto cuestan, con las tarifas oficiales
// de src/data/taxi.js. Este archivo no toca el armado: solo lee sus tramos.
//
// · Precio base de un vehículo = bajada + km × precio por km (+ minutos × precio por minuto, solo donde la norma dice que se suman),
//   nunca menos que la carrera mínima. Los km son los del armado: línea recta × 1,3 (no se calculan rutas en auto).
// · Lo que se muestra es un rango: de base × 0,85 (hacia abajo) a base × 1,35 (hacia arriba), redondeado según la moneda. El «desde» nunca
//   queda por debajo de lo mínimo que se puede pagar (la carrera mínima o el importe inicial).
//   El taxímetro también cobra el tiempo parado y el recorrido real es más largo o más corto: por eso el rango es ancho.
// · El Presupuesto suma el precio base, por vehículo: un taxi cada 4 viajeros.
// · Una ciudad sin tarifa leída usa una referencia: la de su país (la mediana de las ciudades leídas de ese país; si hay una sola, esa) o, si de su
//   país no se leyó ninguna, la referencia general de Europa (pedido de Franco, 26/12/2026): el valor del medio de todas las tarifas oficiales
//   leídas, en euros, con un rango que va del 10 % más barato al 10 % más caro. Es un dato flojo (los precios reales cambian mucho de un país a
//   otro) y la pantalla lo dice. Venecia no tiene taxi.
// Todo lo que sale de acá es una estimación y así se muestra.
// =====================================================================
import { TAXI_CIUDAD, TAXI_PAIS, PAISES_CON_MEDIANA } from '../data/taxi.js';
import { CITIES } from '../data/cities.js';
import { MONEDAS, isoOf, COTIZACION } from '../data/monedas.js';
import { TUNE } from './optimizer.js';

export const TAXI_BAJO = 0.85, TAXI_ALTO = 1.35, POR_TAXI = 4;
// Redondeo del rango según la moneda: de a 1 (euro, libra, franco, esloti…), de a 10 o de a 100
const PASO = { CZK: 10, DKK: 10, NOK: 10, SEK: 10, TRY: 10, MKD: 10, HUF: 100, ISK: 100, ALL: 100, RSD: 100 };
const pasoDe = cur => PASO[cur] || 1;
const abajo = (v, paso) => Math.floor(v / paso + 1e-9) * paso;
const arriba = (v, paso) => Math.ceil(v / paso - 1e-9) * paso;

const ciudad = id => CITIES.find(c => c.id === id) || null;
// ¿Hay taxi en esta ciudad? En Venecia no (es la misma marca que usa el armado: city.transit.water).
export const hayTaxi = id => { const c = ciudad(id); return !!c && !(c.transit && c.transit.water); };
export const vehiculos = personas => Math.max(1, Math.ceil((+personas || 1) / POR_TAXI));

// Tabla oficial de precios típicos (Londres): se interpola entre filas; por debajo de la primera, desde la carrera mínima; por encima de la última,
// con la pendiente del último tramo.
function tipicoDe(t, km) {
  const m = t.min || 0, pts = [[0, m, m], ...t.tipico];
  let i = pts.findIndex(p => p[0] >= km);
  if (i === -1) i = pts.length - 1;
  if (i === 0) i = 1;
  const [x0, l0, h0] = pts[i - 1], [x1, l1, h1] = pts[i], f = (km - x0) / (x1 - x0);
  return { lo: l0 + (l1 - l0) * f, hi: h0 + (h1 - h0) * f };
}

// Precio base de un vehículo con una tarifa: km de viaje y minutos de viaje (sin la espera).
export function baseDe(t, km, minViaje) {
  if (t.tipico) { const r = tipicoDe(t, km); return Math.max((r.lo + r.hi) / 2, t.min || 0); }
  let costo = t.ini, a = (t.incl || 0) / 1000;
  if (km > a) {
    for (const [hasta, precio] of Array.isArray(t.km) ? t.km : [[null, t.km]]) {
      const b = hasta == null ? km : Math.min(km, hasta);
      if (b > a) { costo += (b - a) * precio; a = b; }
      if (a >= km) break;
    }
  }
  if (t.pmin) costo += t.pmin * (minViaje || 0);
  return Math.max(costo, t.min || 0);
}

// Lo mínimo que se puede pagar con una tarifa: la carrera mínima o, si no fija una, el importe inicial
export const pisoDe = t => Math.max(t.min || 0, t.tipico ? 0 : t.ini || 0);
// El «desde» del rango: redondeado hacia abajo, pero nunca por debajo de lo mínimo que se paga (si el redondeo lo dejaría abajo, va hacia arriba:
// con un mínimo de 4,62 € se muestra 5, no 4)
const desdeDe = (v, piso, paso) => { const lo = abajo(Math.max(v, piso), paso); return lo < piso - 1e-9 ? arriba(piso, paso) : lo; };
// El rango que se muestra, en la moneda de la tarifa. piso: lo mínimo que se puede pagar (0 si no se sabe)
export function rangoDe(base, cur, piso) {
  const paso = pasoDe(cur), lo = desdeDe(base * TAXI_BAJO, piso || 0, paso);
  return { lo, hi: Math.max(arriba(base * TAXI_ALTO, paso), lo) };
}

// Ciudades con tarifa por fórmula, por país (para la mediana)
const POR_PAIS = {};
for (const id of Object.keys(TAXI_CIUDAD)) { const c = ciudad(id); if (c && !TAXI_CIUDAD[id].tipico) (POR_PAIS[c.country] = POR_PAIS[c.country] || []).push(TAXI_CIUDAD[id]); }
const mediana = xs => { const s = [...xs].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
// Las tarifas de las ciudades leídas del país de una ciudad sin tarifa propia ([] si su país no usa esa referencia)
const delPais = c => (PAISES_CON_MEDIANA.includes(c.country) ? POR_PAIS[c.country] || [] : []);

// Referencia general de Europa: para un mismo viaje, lo que costaría con cada tarifa oficial leída (ciudades y países), pasado a euros con la
// cotización de referencia de la app. La base es el valor del medio; el rango, del 10 % más barato al 10 % más caro. Con menos de 10 tarifas no se calcula.
export const GENERAL_BAJO = 0.1, GENERAL_ALTO = 0.9, GENERAL_MIN = 10;
const TODAS = [...Object.values(TAXI_CIUDAD), ...Object.values(TAXI_PAIS)].filter(t => COTIZACION.tasas[t.cur] > 0);
const cuantil = (s, q) => { const i = (s.length - 1) * q, a = Math.floor(i), b = Math.ceil(i); return s[a] + (s[b] - s[a]) * (i - a); };
function generalDe(km, minViaje) {
  if (TODAS.length < GENERAL_MIN) return null;
  const s = TODAS.map(t => baseDe(t, km, minViaje) / COTIZACION.tasas[t.cur]).sort((a, b) => a - b);
  const lo = Math.max(abajo(cuantil(s, GENERAL_BAJO), 1), 1);
  return { base: cuantil(s, 0.5), lo, hi: Math.max(arriba(cuantil(s, GENERAL_ALTO), 1), lo), n: s.length };
}

// Precio estimado de un tramo en taxi. straight: km en línea recta (los del armado). Devuelve null si no hay taxi (o no hay ninguna tarifa cargada).
// { base, lo, hi: por vehículo · veh: taxis que hacen falta · total: base × veh · cur · ref: 'ciudad' | 'pais' | 'mediana' | 'general' ·
//   n: con cuántas tarifas se calculó la referencia · desde, fuente, norma }
export function precioTaxi(cityId, straight, personas) {
  const c = ciudad(cityId);
  if (!c || !hayTaxi(cityId) || !(straight > 0)) return null;
  const km = straight * TUNE.taxiDetour, minViaje = km / TUNE.taxiSpeed * 60, veh = vehiculos(personas);
  const t = TAXI_CIUDAD[cityId] || TAXI_PAIS[c.country];
  if (t) {
    const base = baseDe(t, km, minViaje), paso = pasoDe(t.cur);
    const r = t.tipico ? (x => ({ lo: desdeDe(x.lo, pisoDe(t), paso), hi: arriba(x.hi, paso) }))(tipicoDe(t, km)) : rangoDe(base, t.cur, pisoDe(t));
    return { base, lo: r.lo, hi: r.hi, cur: t.cur, veh, total: base * veh, ref: TAXI_CIUDAD[cityId] ? 'ciudad' : 'pais', desde: t.desde, fuente: t.fuente, norma: t.norma };
  }
  const ts = delPais(c);
  if (ts.length) {
    // Con una sola ciudad leída la referencia es la tarifa de esa ciudad: el rango lleva su mínimo y se ve igual que en ella (en Francia el mínimo de
    // 8 € es nacional). Con varias, cada ciudad tiene su mínimo y la mediana va sin piso.
    const base = mediana(ts.map(x => baseDe(x, km, minViaje))), cur = isoOf(c.cur), r = rangoDe(base, cur, ts.length === 1 ? pisoDe(ts[0]) : 0);
    return { base, lo: r.lo, hi: r.hi, cur, veh, total: base * veh, ref: 'mediana', n: ts.length, desde: null, fuente: null, norma: null };
  }
  const g = generalDe(km, minViaje);
  return g && { base: g.base, lo: g.lo, hi: g.hi, cur: 'EUR', veh, total: g.base * veh, ref: 'general', n: g.n, desde: null, fuente: null, norma: null };
}

// De dónde sale el precio de una ciudad: 'ciudad' (su tarifa oficial), 'pais' (la tarifa oficial nacional), 'mediana' (no tiene tarifa leída: es la
// referencia de las ciudades leídas de su país), 'general' (de su país no se leyó ninguna: es la referencia general de Europa) o null (no hay precio:
// no hay taxi). Lo usa la pantalla para no llamar «tarifa oficial» a una referencia.
export function origenPrecio(cityId) {
  const c = ciudad(cityId);
  if (!c || !hayTaxi(cityId)) return null;
  if (TAXI_CIUDAD[cityId]) return 'ciudad';
  if (TAXI_PAIS[c.country]) return 'pais';
  return delPais(c).length ? 'mediana' : TODAS.length >= GENERAL_MIN ? 'general' : null;
}
// Con cuántas ciudades leídas se arma la referencia del país de una ciudad sin tarifa propia (0 si no usa esa referencia)
export const ciudadesDeReferencia = cityId => { const c = ciudad(cityId); return c && origenPrecio(cityId) === 'mediana' ? delPais(c).length : 0; };

// «€ 8 a 13», «HUF 2.800 a 4.600», «£ 18 a 26 (2 taxis)»: el rango de todos los vehículos, escrito como el resto de la app (símbolo adelante)
const miles = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export function textoRango(p) {
  const sym = MONEDAS[p.cur] ? MONEDAS[p.cur].sym : p.cur, v = p.veh || 1;
  return `${sym} ${miles(p.lo * v)} a ${miles(p.hi * v)}${v > 1 ? ` (${v} taxis)` : ''}`;
}

// Las líneas del Presupuesto: una por día que tenga tramos en taxi con precio. Suma el precio base de cada tramo, por vehículo.
// plans: los días ya armados ({ sim }); cityOf(d): la ciudad de ese día; personas: los viajeros del presupuesto.
export function lineasDeTaxi(plans, cityOf, personas) {
  const out = [];
  (plans || []).forEach((p, d) => {
    if (!p || !p.sim) return;
    let amount = 0, n = 0, cur = null, veh = 1;
    for (const l of [...(p.sim.steps || []).map(s => s.leg), p.sim.back]) {
      if (!l || l.mode !== 'taxi') continue;
      const pr = precioTaxi(cityOf(d), l.straight, personas);
      if (!pr) continue;
      amount += pr.total; n++; cur = pr.cur; veh = pr.veh;
    }
    if (n) out.push({ id: 'tx' + d, cat: 'transporte', title: 'Taxi o app', amount, cur, status: 'estimado', day: d, src: 'taxi', qty: n, veh });
  });
  return out;
}
