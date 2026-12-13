// Estado, fuente y fecha de los horarios y los precios (v58.6, incidencias B09 y 98 de la auditoría de la v58.4).
//
//   confirmado  viene de la fuente (OpenStreetMap) o alguien lo verificó a mano contra la fuente oficial
//   estimado    lo calculó el importador según el tipo de lugar (iglesia, museo, parque…): es orientativo
//   sinDato     no se sabe. El precio nunca se da por gratis; el horario usa una ventana prudente de 09:00 a 19:00 (marca «s», ver armar.mjs)
//   manual      armado a mano en el código, sin fuente ni fecha verificadas
//   propio      lo cargaste vos
//
// Las marcas que trae cada lugar importado (it.est): h = horario estimado · s = sin dato de horario · p = precio estimado · v = visita estimada.
// El precio se decide en price.js (priceStatus / priceKind); acá solo se le pone nombre, fuente y fecha, y se cuenta por ciudad.
import { priceKind, priceStatus, priceValid } from './price.js';
import { FUENTES, VERIFICADO } from '../data/fuentes.js';

const importado = it => /^wd-/.test(String(it.id));
const verificado = (it, campo) => { const v = VERIFICADO[it.id]; return v && v[campo] ? v : null; };   // campo: 'horario' | 'precio'

// 'confirmado' | 'estimado' | 'sinDato' | 'manual' | 'propio' | null (un paseo a pie no tiene horario)
export function hoursState(it) {
  if (!it || it.cat === 'paseo') return null;
  if (it.mine) return 'propio';
  if (verificado(it, 'horario')) return 'confirmado';
  if (!importado(it)) return 'manual';
  const m = String(it.est || '');
  return m.includes('s') ? 'sinDato' : m.includes('h') ? 'estimado' : 'confirmado';
}

// Lo mismo para el precio de entrada; null en lo que no lo lleva (restaurantes, tiendas, paseos, excursiones)
export function priceState(it) {
  const s = priceStatus(it);
  if (!s) return null;
  if (verificado(it, 'precio') && priceValid(it.price)) return 'confirmado';
  return priceKind(it) === 'sinDato' ? 'sinDato' : s;
}

const estadoDe = (it, campo) => (campo === 'horario' ? hoursState(it) : priceState(it));

// De dónde sale el dato: { fuente, fecha } (fecha 'AAAA-MM-DD' o null) o null si no aplica
export function sourceOf(it, campo) {
  const st = estadoDe(it, campo);
  if (!st) return null;
  if (st === 'propio') return { fuente: 'Cargado por vos', fecha: null };
  if (st === 'manual') return { fuente: 'Cargado a mano', fecha: null };
  if (st === 'sinDato') return { fuente: 'Sin dato', fecha: null };
  const v = verificado(it, campo);
  if (v) return { fuente: v.fuente, fecha: v.fecha };
  const f = FUENTES[it.city];
  return { fuente: st === 'confirmado' ? 'OpenStreetMap' : 'Estimación según el tipo de lugar', fecha: f ? f.fecha : null };
}

// Lo que se agrega a la hora en la ficha: lo confirmado va tal cual; lo demás dice qué es
export function hoursSuffix(it) {
  const s = hoursState(it);
  return s === 'estimado' ? '(estimado)' : s === 'sinDato' ? '(sin confirmar)' : s === 'manual' ? '(aprox.)' : '';
}

const dmy = iso => (iso ? iso.split('-').reverse().join('/') : '');
// El texto de la ficha sobre los datos del lugar (sin HTML). '' para un lugar tuyo o un paseo.
export function datosLine(it) {
  if (!it || it.mine || it.cat === 'paseo') return '';
  const campos = [];
  for (const [campo, nombre] of [['horario', 'Horario'], ['precio', 'Precio']]) {
    const st = estadoDe(it, campo); if (!st) continue;
    const src = sourceOf(it, campo);
    const txt = st === 'confirmado' ? `confirmado en ${src.fuente}` : st === 'estimado' ? 'estimado según el tipo de lugar'
      : st === 'sinDato' ? (campo === 'horario' ? `sin dato (el plan usa de ${it.open} a ${it.close})` : 'sin dato') : 'cargado a mano, sin verificar';
    campos.push({ nombre, st, txt, fecha: src.fecha });
  }
  if (!campos.length) return '';
  const fechas = [...new Set(campos.map(c => c.fecha).filter(Boolean))];
  const aparte = fechas.length > 1;
  let out;
  if (campos.length === 2 && campos.every(c => c.st === 'manual')) out = 'Horario y precio: cargados a mano, sin verificar con la fuente oficial.';
  else out = campos.map(c => `${c.nombre}: ${c.txt}${aparte && c.fecha ? ` (${dmy(c.fecha)})` : ''}.`).join(' ');
  if (fechas.length === 1) out += ` Datos del ${dmy(fechas[0])}.`;
  return out + ' Pueden haber cambiado: confirmalos en la web oficial antes de ir.';
}

// Cuántos horarios y precios hay en cada estado en una lista de lugares (una ciudad): lo que no aplica no se cuenta
export function resumenCiudad(items) {
  const cero = () => ({ confirmado: 0, estimado: 0, sinDato: 0, manual: 0, propio: 0, total: 0 });
  const r = { lugares: 0, horario: cero(), precio: cero() };
  for (const it of items || []) {
    const h = hoursState(it); if (h) { r.horario[h]++; r.horario.total++; r.lugares++; }
    const p = priceState(it); if (p) { r.precio[p]++; r.precio.total++; }
  }
  return r;
}
