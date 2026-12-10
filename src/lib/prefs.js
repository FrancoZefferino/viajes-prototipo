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

export const INTEREST_CATS = ['monumento', 'museo', 'paseo', 'parque', 'restaurante', 'tienda'];
export const INTEREST_LABEL = {
  monumento: 'Monumentos históricos', museo: 'Museos', paseo: 'Caminatas',
  parque: 'Parques y jardines', restaurante: 'Comida (restaurantes y cafés)', tienda: 'Tiendas',
};
export const INTEREST_ICON = { monumento: ic('landmark'), museo: ic('image'), paseo: ic('footprints'), parque: ic('trees'), restaurante: ic('utensils'), tienda: ic('shopping-bag') };
export const LEVELS = { none: 'No', some: 'Algo', lots: 'Mucho' };

// Cuántos lugares de cada tipo por día según cuánto te interesan
export const PER_DAY = {
  monumento:   { none: 0, some: 2, lots: 4 },
  museo:       { none: 0, some: 1, lots: 3 },
  paseo:       { none: 0, some: 1, lots: 2 },
  parque:      { none: 0, some: 1, lots: 2 },
  restaurante: { none: 0, some: 2, lots: 3 },
  tienda:      { none: 0, some: 1, lots: 2 },
};

export const PRIO_TXT = {
  ahorrar: 'Ahorrar (caminar más)',
  equilibrado: 'Equilibrado',
  comodidad: 'Comodidad (caminar menos)',
};
export const PACE_TXT = { tranquilo: 'Tranquilo', normal: 'Normal', intenso: 'Intenso' };

export function defaultPrefs() {
  return {
    fitness: 6,                 // 1 (me canso rápido) a 10 (excelente estado)
    priority: 'equilibrado',    // ahorrar | equilibrado | comodidad
    pace: 'normal',             // tranquilo | normal | intenso
    interests: { monumento: 'lots', museo: 'some', paseo: 'some', parque: 'some', restaurante: 'some', tienda: 'some' },
  };
}

// Unifica datos viejos o incompletos
export function cleanPrefs(p) {
  const d = defaultPrefs();
  p = p || {};
  const legacy = { baja: 3, media: 6, alta: 9 };
  let f = typeof p.fitness === 'string' ? legacy[p.fitness] : +p.fitness;
  if (!(f >= 1 && f <= 10)) f = d.fitness;
  return {
    fitness: Math.round(f),
    priority: PRIO_TXT[p.priority] ? p.priority : d.priority,
    pace: PACE_TXT[p.pace] ? p.pace : d.pace,
    interests: { ...d.interests, ...(p.interests || {}) },
  };
}

// Preferencias que valen para el viaje actual (las de la ciudad, si las cambiaste)
export function profileFor(S, city) {
  const c = S.cityPrefs && S.trip && S.cityPrefs[city || S.trip.city];
  return c || S.prefs;
}

export function perDayFrom(interests) {
  const o = {};
  for (const c of INTEREST_CATS) o[c] = PER_DAY[c][(interests && interests[c]) || 'some'];
  return o;
}

// Cuánto caminás: tramo máximo y kilómetros por día, según estado físico (1-10) y prioridad
const PRIO = { ahorrar: 1.5, equilibrado: 1, comodidad: 0.6 };
export function walkLimits(profile) {
  const f = Math.max(1, Math.min(10, +profile.fitness || 6));
  const t = (f - 1) / 9;
  const f2 = PRIO[profile.priority] || 1;
  return { leg: Math.max(0.6, Math.min(4, (0.8 + t * 2.7) * f2)), day: (5 + t * 11) * f2 };
}

export function fitnessText(f) {
  if (f <= 2) return 'Me canso rápido';
  if (f <= 4) return 'Camino poco';
  if (f <= 6) return 'Normal';
  if (f <= 8) return 'Buen estado';
  return 'Excelente, camino todo el día';
}
