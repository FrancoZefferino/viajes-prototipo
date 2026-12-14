// =====================================================================
// Monedas (v58.7 · incidencia B12). Una sola tabla para toda la app: el catálogo de lugares, las entradas, el presupuesto y el importador.
//
// Cómo se muestran: el euro, la libra, la corona checa y el dólar conservan el símbolo de siempre (€ £ Kč US$), así lo que ya estaba publicado se ve igual.
// Las monedas nuevas se muestran con su código ISO («HUF 2.700»): «kr» sería ambiguo entre cuatro países y el código también entra bien en un PDF.
// Decimales: el forinto y la corona islandesa se usan sin centavos; las demás, con dos.
//
// Cotizaciones de referencia: tipos de cambio del Banco Central Europeo (1 € = X). Sirven para dos cosas:
//   1) pasar a moneda local los precios de referencia del catálogo cuando se generan (el importador), y
//   2) convertir cuando no hay conexión ni una cotización guardada en el dispositivo. Con red, la app pide la del día (Frankfurter, que republica las del BCE).
// El marco convertible de Bosnia (BAM) tiene el cambio fijado por ley, igual que antes lo tuvo el euro con otras monedas.
// Para sumar una moneda: una línea en MONEDAS y su cotización en COTIZACION.tasas (y, si el BCE la publica, su código en PEDIDAS).
// =====================================================================

// El orden es el de los selectores del presupuesto: las cuatro de siempre primero y después las nuevas.
export const MONEDAS = {
  USD: { sym: 'US$', dec: 2, nombre: 'Dólar estadounidense' },
  EUR: { sym: '€', dec: 2, nombre: 'Euro' },
  GBP: { sym: '£', dec: 2, nombre: 'Libra esterlina' },
  CZK: { sym: 'Kč', dec: 2, nombre: 'Corona checa' },
  HUF: { sym: 'HUF', dec: 0, nombre: 'Forinto húngaro' },
  TRY: { sym: 'TRY', dec: 2, nombre: 'Lira turca' },
  DKK: { sym: 'DKK', dec: 2, nombre: 'Corona danesa' },
  SEK: { sym: 'SEK', dec: 2, nombre: 'Corona sueca' },
  NOK: { sym: 'NOK', dec: 2, nombre: 'Corona noruega' },
  ISK: { sym: 'ISK', dec: 0, nombre: 'Corona islandesa' },
  PLN: { sym: 'PLN', dec: 2, nombre: 'Esloti polaco' },
  CHF: { sym: 'CHF', dec: 2, nombre: 'Franco suizo' },
  RON: { sym: 'RON', dec: 2, nombre: 'Leu rumano' },
  BAM: { sym: 'BAM', dec: 2, nombre: 'Marco convertible bosnio' },
  ALL: { sym: 'ALL', dec: 0, nombre: 'Lek albanés' },
  RSD: { sym: 'RSD', dec: 0, nombre: 'Dinar serbio' },
  MKD: { sym: 'MKD', dec: 0, nombre: 'Denar macedonio' },
};

export const CODIGOS = Object.keys(MONEDAS);

// Cotización de referencia: 1 € = X unidades (BCE, 11/12/2026). Los valores se cargan a mano y no se tocan solos: cambiarlos cambia los precios de referencia
// con los que se generaron las ciudades, que quedan escritos en src/data/fuentes.js (CAMBIO).
export const COTIZACION = Object.freeze({
  fecha: '2026-12-11',
  fuente: 'Banco Central Europeo (tipos de cambio de referencia)',
  tasas: Object.freeze({
    EUR: 1, USD: 1.082, GBP: 0.83505, CZK: 24.495, HUF: 368.43, TRY: 55.4064, DKK: 7.4751, SEK: 11.2785, NOK: 10.726, ISK: 136.8, PLN: 4.4675, CHF: 0.9297, RON: 5.3491,
    BAM: 1.95583,
    ALL: 90.72, RSD: 117.4948, MKD: 61.6196,   // el BCE no las publica: salen del banco central de cada país (FUENTE_COTIZACION)
  }),
});

// Etapas 1 y 2 del catálogo (Tirana, Belgrado y Ohrid): el lek albanés, el dinar serbio y el denar macedonio no están entre las monedas del BCE (ni de Frankfurter), así que su cotización de referencia sale
// del banco central de cada país, con su propia fecha. No se pide por red: si cambia mucho, se cambia acá (y se vuelven a generar los precios estimados de esa ciudad).
export const FUENTE_COTIZACION = Object.freeze({
  ALL: Object.freeze({ fecha: '2026-11-11', fuente: 'Banka e Shqipërisë (tipo de cambio oficial)' }),
  RSD: Object.freeze({ fecha: '2026-10-05', fuente: 'Narodna banka Srbije (tipo de cambio oficial medio)' }),
  MKD: Object.freeze({ fecha: '2026-12-14', fuente: 'Narodna banka na Severna Makedonija (tipo de cambio medio oficial; consultado en allratestoday.com)' }),
});

// Las que el BCE (y por lo tanto Frankfurter) publica todos los días: se piden juntas. El euro vale 1, el marco bosnio tiene cambio fijo y el lek, el dinar serbio y el denar no los publica el BCE: no se piden.
export const PEDIDAS = CODIGOS.filter(k => !['EUR', 'BAM', 'ALL', 'RSD', 'MKD'].includes(k));

// Símbolos de siempre que se guardaron en entradas y ciudades antes de que existiera esta tabla
const DE_SIMBOLO = { '€': 'EUR', '£': 'GBP', 'Kč': 'CZK', 'US$': 'USD', $: 'USD' };

// «€» → 'EUR', 'HUF' → 'HUF'. Algo ambiguo («kr») o desconocido no se adivina: devuelve el valor de respaldo (euro, salvo que se pida otro, o null).
export function isoOf(token, fallback = 'EUR') {
  if (typeof token === 'string') {
    if (Object.prototype.hasOwnProperty.call(DE_SIMBOLO, token)) return DE_SIMBOLO[token];
    if (Object.prototype.hasOwnProperty.call(MONEDAS, token)) return token;
  }
  return fallback;
}

// Lo que se guarda en una entrada y se ve en un formulario: 'EUR' → '€', 'HUF' → 'HUF'
export const tokenOf = iso => (MONEDAS[iso] ? MONEDAS[iso].sym : iso);

// Orden de los formularios de entradas y lugares propios: las cuatro de siempre y después las nuevas
export const TOKENS = ['EUR', 'GBP', 'USD', 'CZK', ...CODIGOS.filter(k => !['EUR', 'GBP', 'USD', 'CZK'].includes(k))].map(tokenOf);

const miles = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// 2700 HUF → «HUF 2.700»; 9 EUR → «€ 9,00». Acepta el código o el símbolo de siempre; un código desconocido se muestra tal cual, con dos decimales.
export function fmtLocal(n, cur) {
  const iso = isoOf(cur, null), m = iso ? MONEDAS[iso] : null;
  const v = Number.isFinite(+n) ? +n : 0;
  const sym = m ? m.sym : String(cur);
  return sym + ' ' + (m && m.dec === 0 ? miles(Math.round(v)) : v.toFixed(2).replace('.', ','));
}
