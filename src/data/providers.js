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

export function offersFor(item) {
  const mk = (prov, opt, feat, mult) => {
    const m = mult + (hash(item.id + prov + opt) % 14) / 100;
    return { prov, opt, feat, price: Math.round(item.price * m * 2) / 2 - 0.1 };
  };
  return [
    mk('gyg', 'Entrada con horario', 'Cancelación gratis hasta 24 h antes', 1.04),
    mk('civ', 'Entrada + audioguía en español', 'Audioguía en el celular', 1.10),
    mk('via', 'Entrada sin fila', 'Acceso prioritario', 1.08),
    mk('gyg', 'Visita guiada en español', 'Grupo reducido · guía local', 1.55),
  ].sort((a, b) => a.price - b.price);
}
