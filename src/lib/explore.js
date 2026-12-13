// =====================================================================
// FILTROS DE EXPLORAR: favoritos, gratuitos, duración, imprescindibles y accesibles.
// Funciones puras (sin navegador): las usan la lista, el mapa, «Cerca de mí» y las pruebas.
// =====================================================================
import { fichaOf } from '../data/fichas.js';
import { FREE_CATS, priceKind, isFreeKind } from './price.js';

export { FREE_CATS };                                                   // restaurantes, tiendas y excursiones no se filtran por «gratis»
export const DURS = [['d1', 'Hasta 1 h', 0, 60], ['d2', '1 a 2 h', 61, 120], ['d3', 'Más de 2 h', 121, 99999]];
export const emptyX = () => ({ fav: false, free: false, dur: null, must: false, acc: false });
export const anyX = x => !!(x && (x.fav || x.free || x.dur || x.must || x.acc));
// «Gratis» (v58.3): lo gratis confirmado o armado a mano y lo estimado al aire libre. Un precio que no se sabe (un 0 estimado en una iglesia, una mezquita…) NO es gratis.
export const isFree = it => isFreeKind(priceKind(it));
// favs: un Set con los ids favoritos
export function passX(it, x, favs) {
  if (!anyX(x)) return true;
  if (x.fav && !(favs && favs.has(it.id))) return false;
  if (x.free && !isFree(it)) return false;
  if (x.dur) { const b = DURS.find(d => d[0] === x.dur); if (b && !(it.visit >= b[2] && it.visit <= b[3])) return false; }
  const f = fichaOf(it.id);
  if (x.must && !(f && f.must)) return false;
  if (x.acc && !(f && f.acc && f.acc.lvl === 'si')) return false;
  return true;
}
// Texto de un nombre de lugar propio: sin caracteres que rompan la pantalla
export const cleanName = s => String(s || '').replace(/<[^>]*>/g, '').replace(/[<>"`\\\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
export const cleanNote = s => String(s || '').replace(/\u0000/g, '').slice(0, 600);
