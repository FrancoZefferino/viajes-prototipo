// v58.55 · Caminatas 4, parte B · Cómo se escribe la línea de un tramo en transporte (lo que encuentra src/lib/lineas.js).
// Los nombres de estaciones y líneas vienen de OpenStreetMap: acá salen SIEMPRE escapados; lo que se devuelve como texto suelto (chipDeRuta,
// tituloDeTramo) lo escapa quien lo pone en la página. Se prueba en tests/unit/lineasvista.test.mjs.
import { esc, fmtDur } from './utils.js';
import { ic } from './icons.js';
import { fmtRenglon } from './caminata.js';
import { NOMBRE_TR, esClaro } from './estaciones.js';
import { nombreViaje, textoHacia, textoParadas, resumenRuta, kmHastaEstaciones, minutosDeRuta } from './lineas.js';

const hayRuta = r => !!r && r.tipo === 'ruta' && Array.isArray(r.viajes) && r.viajes.length > 0;
const estacion = e => (e && e.n ? e.n : 'una estación sin nombre');
// El aviso de un día en el que algún tramo muestra una línea (lo estimado no se presenta como confirmado)
export const NOTA_LINEAS = 'Las líneas y las estaciones salen de OpenStreetMap y no incluyen horarios: revisá el recorrido antes de salir. Los minutos de cada tramo son una estimación general, no de esa línea.';

// Lo que va en el chip después de «en»: «Metro 1», o «Metro 4 y Tren B» (texto sin escapar)
export const chipDeRuta = (r, etiqueta) => (hayRuta(r) ? r.viajes.map(v => nombreViaje(v, etiqueta)).join(' y ') : '');
// El dibujo del chip: el del primer medio que se toma
export const iconoDeRuta = r => { const m = hayRuta(r) ? r.viajes[0].medio : ''; return m === 'barco' ? 'ship' : m === 'tren' ? 'train-front' : 'tram-front'; };

// Cuánto puede pasarse la cuenta gruesa del recorrido de los minutos del tramo sin que haga falta decirlo. Son 10 y no 5: la cuenta gruesa tiene su
// propio error (2 minutos por parada es de más en un metro como el de París) y, medido el 26/12/2026 en las ciudades cargadas, con 5 el aviso salía en
// la mitad de los tramos con línea (con 10: París 27 %, Londres 13 %, Madrid 16 %, Berlín 21 %, Lisboa 39 %). Un aviso que sale siempre no avisa nada.
const MARGEN_MIN = 10;
// El bloque que va debajo del tramo. Con ruta: por cada línea, su nombre (con su color), «de X a Y» y «dirección Z · N paradas»; al final, cuánto se
// camina hasta las estaciones. Sin recorrido: una estación cercana y el aviso. Sin nada que decir: ''.
// «min» son los minutos del tramo, los que muestra el chip: los pone el armado y son una estimación general, no de esta línea. Si la cuenta gruesa de
// este recorrido (caminar + paradas + combinar) queda más de 10 minutos por arriba, el bloque lo avisa: si no, el chip y la caminata se contradicen.
export function htmlRuta(r, etiqueta, min) {
  if (hayRuta(r)) {
    const filas = r.viajes.map((v, i) => {
      const c = /^#[0-9a-f]{6}$/.test(v.color || '') ? v.color : '', det = [textoHacia(v), textoParadas(v.paradas)].filter(Boolean).join(' · ');
      return `<div class="mvv"><span class="trl"${c ? ` style="background:${c};border-color:${c};color:${esClaro(c) ? '#111' : '#fff'}"` : ''}>${esc(nombreViaje(v, etiqueta))}</span> `
        + `<span class="mvt">${i ? 'después, ' : ''}de <b>${esc(estacion(v.de))}</b> a <b>${esc(estacion(v.a))}</b></span>${det ? ` <span class="mvd">${esc(det)}</span>` : ''}</div>`;   // con espacios: así se lee bien con un lector de pantalla o al copiar
    }).join('');
    const ojo = Number.isFinite(min) && min > 0 && minutosDeRuta(r) > min + MARGEN_MIN
      ? `<div class="mvojo">Contando la caminata${r.viajes.length > 1 ? ' y la combinación' : ''}, puede llevar más que los ~${esc(fmtDur(min))} estimados.</div>` : '';
    return `<div class="mvruta">${filas}<div class="mvpie">${ic('footprints', 13)} Unos ${fmtRenglon(kmHastaEstaciones(r))} a pie hasta las estaciones (estimado)</div>${ojo}</div>`;
  }
  if (r && r.tipo === 'sin-recorrido' && r.cercana) {
    const c = r.cercana, medio = NOMBRE_TR[c.medio] || '', lejos = Number.isFinite(c.km) ? `a unos ${fmtRenglon(c.km * 1.3)}` : '', entre = [medio, lejos].filter(Boolean).join(', ');
    return `<div class="mvruta sinrec"><span class="mvcerca">Estación cercana: <b>${esc(estacion(c))}</b>${entre ? ` (${entre})` : ''}.</span> No encontramos una línea que una los dos puntos con una sola combinación.</div>`;
  }
  return '';
}

// El texto del cartelito de un tramo en el mapa (va a un atributo title). Con línea: «En Metro 1, de A a B: ~22 min (estimado)»
export function tituloDeTramo(l, r, etiqueta) {
  if (!l) return '';
  if (l.mode === 'train') return `En ${l.label || 'tren'}: ~${l.min} min`;
  return `En ${hayRuta(r) ? resumenRuta(r, etiqueta) : l.label || 'transporte público'}: ~${l.min} min (estimado)`;
}
