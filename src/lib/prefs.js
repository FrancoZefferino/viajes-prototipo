import { ic } from './icons.js';
// =====================================================================
// PREFERENCIAS DEL VIAJERO
// - Generales (S.prefs): lo que te gusta, tu estado físico (1 a 10), cómo
//   querés moverte y el ritmo. Se piden al entrar por primera vez y se
//   cambian desde la rueda de ajustes.
// - Por ciudad (S.cityPrefs[ciudad]): al armar un viaje se pregunta si
//   seguís con las generales o las cambiás solo para esa ciudad.
// Este archivo no depende del navegador: lo usan el motor y las pruebas.
// =====================================================================

// v58.2: se piden 4 intereses, cada uno en una escala de 0 a 5 (0 = nada, 5 = me encantaría). Gastronomía y Compras se sacaron de acá:
// los restaurantes no se arman solos y las compras se pedían más abajo, en «Crear mi itinerario» (hasta la v58.49; desde la v58.50 las tiendas solo se suman a mano).
export const INTEREST_CATS = ['monumento', 'museo', 'paseo', 'parque'];
export const INTEREST_LABEL = {
  monumento: 'Monumentos históricos', museo: 'Museos', paseo: 'Paseos a pie', parque: 'Parques y jardines',
};
export const INTEREST_ICON = { monumento: ic('landmark'), museo: ic('image'), paseo: ic('footprints'), parque: ic('trees') };
export const SCALE_MAX = 5;
export const SCALE = [0, 1, 2, 3, 4, 5];

// Máximo de lugares por día según la escala (monumentos, museos y parques): 0 → 0, 1 → 1, 2 → 3, 3 → 5, 4 → 7, 5 → 10
export const PER_DAY_SCALE = [0, 1, 3, 5, 7, 10];
// Paseos a pie por día (solo se arman si se piden en «Crear mi itinerario»)
export const PER_DAY_WALKS = [0, 1, 1, 1, 2, 2];
// Compras: ya no son un interés; si se piden, el punto de partida es 1 por día
const SHOPS_PER_DAY = 1;

// v58.71: los nombres cortos de la lámina aprobada por Franco (antes «Priorizar el ahorro», «Balanceado» y «Priorizar la comodidad»), iguales en Perfil y en el asistente
export const PRIO_TXT = { ahorrar: 'Ahorrar', equilibrado: 'Equilibrado', comodidad: 'Comodidad' };
export const PRIO_HINT = { ahorrar: 'Caminás más', equilibrado: 'Un punto medio', comodidad: 'Caminás menos' };   // en Perfil, tres tarjetas angostas
export const PRIO_AYUDA = { ahorrar: 'Caminás más y gastás menos.', equilibrado: 'Un poco de cada cosa.', comodidad: 'Menos caminata, más transporte.' };   // en el asistente, a todo el ancho
export const PACE_TXT = { tranquilo: 'Relajado', normal: 'Equilibrado', intenso: 'Intenso' };
export const PACE_ICON = { tranquilo: 'coffee', normal: 'compass', intenso: 'zap' };
// v58.56 · Caminatas 5A: «¿Cómo te vas a mover?». Decide en qué van los tramos que NO se caminan (lo que se camina lo sigue mandando la barra).
// Si no se eligió nada (prefs.move ausente) queda en automático: el nivel 1 de caminata va en taxi o app, y el resto en transporte público.
// v58.57 · Caminatas 5C: tercera opción, «Auto propio o alquilado». Nadie la tiene sin elegirla.
export const MOVE_TXT = { publico: 'A pie y en transporte público', taxi: 'Taxi o app', auto: 'Auto propio o alquilado' };
export const MOVE_HINT = { publico: 'Los tramos largos, en metro, tranvía u ómnibus', taxi: 'Los tramos largos, en taxi o app', auto: 'Los tramos largos, en auto' };
export const MOVE_ICON = { publico: 'tram-front', taxi: 'car', auto: 'car-front' };

export function defaultPrefs() {
  return {
    fitness: 6,                 // 1 (me canso rápido) a 10 (excelente estado)
    priority: 'equilibrado',    // ahorrar | equilibrado | comodidad
    pace: 'normal',             // tranquilo | normal | intenso
    interests: { monumento: 4, museo: 3, paseo: 3, parque: 3 },   // de 0 a 5
  };
}

// Un interés de la escala de 0 a 5. Lo guardado hasta la v58.1 usaba palabras: «No me interesa» (none) → 0, «Medio» (some) → 3 y «Alto» (lots) → 5.
const OLD_LEVEL = { none: 0, some: 3, lots: 5 };
export function level(v, def = 3) {
  if (typeof v === 'string' && Object.prototype.hasOwnProperty.call(OLD_LEVEL, v)) return OLD_LEVEL[v];
  if (v === null || v === undefined || v === '' || typeof v === 'boolean' || typeof v === 'object') return def;
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.min(SCALE_MAX, Math.round(n))) : def;
}

// Unifica datos viejos o incompletos
export function cleanPrefs(p) {
  const d = defaultPrefs();
  p = p || {};
  const legacy = { baja: 3, media: 6, alta: 9 };
  let f = typeof p.fitness === 'string' ? legacy[p.fitness] : +p.fitness;
  if (!(f >= 1 && f <= 10)) f = d.fitness;
  const it = p.interests || {};
  const out = {
    fitness: Math.round(f),
    priority: PRIO_TXT[p.priority] ? p.priority : d.priority,
    pace: PACE_TXT[p.pace] ? p.pace : d.pace,
    interests: Object.fromEntries(INTEREST_CATS.map(c => [c, level(it[c], d.interests[c])])),   // Gastronomía y Compras de versiones anteriores se descartan
  };
  if (esMove(p.move)) out.move = p.move;   // v58.56: solo si se eligió; sin elegir, el campo no existe (automático)
  return out;
}

// Preferencias que valen para el viaje actual (las de la ciudad, si las cambiaste)
export function profileFor(S, city) {
  const c = S.cityPrefs && S.trip && S.cityPrefs[city || S.trip.city];
  return c || S.prefs;
}

// Máximo por día de cada tipo, a partir de la escala (es lo que se ofrece ya cargado en «Crear mi itinerario»)
export function perDayFrom(interests) {
  const d = defaultPrefs().interests, lv = interests || {}, n = c => level(lv[c], d[c]);
  return {
    monumento: PER_DAY_SCALE[n('monumento')], museo: PER_DAY_SCALE[n('museo')], parque: PER_DAY_SCALE[n('parque')],
    paseo: PER_DAY_WALKS[n('paseo')], tienda: SHOPS_PER_DAY,
  };
}

// Máximos por día de una ciudad que no se está mirando en el formulario (viajes de varias ciudades): salen de sus propios gustos.
// Un 0 en paseos se respeta; los paseos solo entran si se pidieron en «Planificación inteligente». Desde la v58.50 las tiendas no se piden
// (solo se suman a mano): `shops` queda sin uso y siempre vale false.
export function perDayOther(pf, { walks = false, shops = false } = {}) {
  return { monumento: pf.monumento, museo: pf.museo, parque: pf.parque, tienda: shops ? pf.tienda : 0, paseo: walks ? pf.paseo || 0 : 0 };
}

// Cuánto caminás: tramo máximo y kilómetros por día, según el nivel de la barra «Preferencia de caminata» (1 a 10).
// v58.51 · Caminatas 2: una tabla fija reemplaza a la fórmula de la v58.1. La barra dice «Hasta X km al día» y el armado respeta ese número
// (src/lib/optimizer.js, pasos 2 y 3 de simulate()). La movilidad ya no multiplica estos números: solo inclina la elección de cada tramo.
// El armado nunca elige caminar un tramo de más de 2 km (≈ 27 min a pie); sí puede ser más largo un tramo fijado a mano con «Ir a pie», o un paseo a pie.
export const WALK_TABLE = {
  1: { day: 2, leg: 0.3 }, 2: { day: 4, leg: 0.5 }, 3: { day: 6, leg: 0.8 }, 4: { day: 8, leg: 1.2 }, 5: { day: 10, leg: 1.5 },
  6: { day: 12, leg: 2 }, 7: { day: 14, leg: 2 }, 8: { day: 16, leg: 2 }, 9: { day: 18, leg: 2 }, 10: { day: 20, leg: 2 },
};
export const MAX_LEG_KM = 2, MAX_DAY_KM = 20;
export const WALK_TOL = 0.1;   // franja de tolerancia: el armado actúa recién cuando el día supera el máximo más 10 %
// El nivel guardado puede venir vacío, como texto o fuera de rango (estados viejos, enlaces): siempre se lee como un entero de 1 a 10 (inicial: 6)
export const walkLevel = profile => Math.max(1, Math.min(10, Math.round(+(profile || {}).fitness || 6)));
export function walkLimits(profile) {
  const r = WALK_TABLE[walkLevel(profile)];
  return { leg: r.leg, day: r.day };
}
// v58.56 · En qué van los tramos que no se caminan: lo elegido en «¿Cómo te vas a mover?» o, sin elegir, taxi en el nivel 1 y transporte público en el resto.
const esMove = m => typeof m === 'string' && Object.prototype.hasOwnProperty.call(MOVE_TXT, m);
export const moveMode = profile => (esMove((profile || {}).move) ? profile.move : walkLevel(profile) === 1 ? 'taxi' : 'publico');
// El texto que va debajo de la barra. `corto`: la línea de «Planificación inteligente», sin la segunda oración.
export function walkHint(f, corto = false) {
  const hasta = `Hasta ${walkLimits({ fitness: f }).day} km al día, aprox.`;
  return corto ? hasta : hasta + ' Los traslados largos van en transporte.';
}

export function fitnessText(f) {
  if (f <= 2) return 'Muy baja';
  if (f <= 4) return 'Baja';
  if (f <= 6) return 'Moderada';
  if (f <= 8) return 'Alta';
  return 'Muy alta';
}
