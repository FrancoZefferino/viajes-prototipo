// =====================================================================
// Plataformas de entradas — EJEMPLO.
// Los precios se generan a partir del precio de referencia de cada lugar.
// Cuando tengas acceso a las APIs, offersFor() pasa a consultar
// GetYourGuide / Civitatis / Viator desde tu servidor.
// =====================================================================
import { hash } from '../lib/utils.js';

export const PROVIDERS = {
  gyg: { name: 'GetYourGuide', color: '#ff5533', code: 'GYG' },
  civ: { name: 'Civitatis', color: '#e0003c', code: 'CIV' },
  via: { name: 'Viator', color: '#11847c', code: 'VIA' },
};

// Excursiones de día completo: paquetes con transporte (y guía o entradas) desde la ciudad.
// Precio de referencia: un fijo + según lo lejos que queda + la entrada principal (en la moneda de la ciudad: fx = cuánto vale 1 € ahí).
export const tourBase = (item, fx = 1) => Math.round((45 + (item.access ? item.access.min : 60) * 0.35) * fx + (item.price || 0) * 1.1);
function tourOffers(item, fx) {
  const base = tourBase(item, fx), dest = item.name.replace(/ \(.*\)$/, '');
  const mk = (prov, opt, feat, mult) => {
    const m = mult + (hash(item.id + prov + opt) % 12) / 100;
    return { prov, opt, feat, price: Math.round(base * m) - 0.1, tour: true };
  };
  return [
    mk('civ', `Excursión a ${dest} en bus`, 'Solo transporte ida y vuelta · el día es libre', 0.68),
    mk('gyg', `Excursión de día completo a ${dest}`, 'Transporte + guía en español', 1.0),
    mk('civ', `Excursión a ${dest} con entradas`, 'Transporte, guía en español y entradas principales', 1.18),
    mk('via', `${dest} en grupo reducido`, 'Máx. 12 personas · recogida en tu alojamiento', 1.45),
  ].sort((a, b) => a.price - b.price);
}

export function offersFor(item, fx = 1) {
  if (item.cat === 'excursion') return tourOffers(item, fx);
  const mk = (prov, opt, feat, mult) => {
    const m = mult + (hash(item.id + prov + opt) % 14) / 100;
    return { prov, opt, feat, price: Math.round(item.price * m * 2) / 2 - 0.1 };
  };
  return [
    mk('gyg', 'Entrada con horario reservado', 'Cancelación gratuita hasta 24 h antes', 1.04),
    mk('civ', 'Entrada + audioguía en español', 'Audioguía digital', 1.10),
    mk('via', 'Entrada con acceso prioritario', 'Ingreso sin hacer fila', 1.08),
    mk('gyg', 'Visita guiada en español', 'Grupo reducido · guía local', 1.55),
  ].sort((a, b) => a.price - b.price);
}
