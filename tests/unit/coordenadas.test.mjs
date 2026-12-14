// Etapa 2 del catálogo · la coordenada de un lugar con varias en Wikidata.
// Hasta la etapa 1 la bajada se quedaba con una cualquiera (SAMPLE) y la verificación en vivo con la primera que viniera: eran distintas, y la elegida quedaba
// a 150 m o 1,4 km de donde está el lugar (cuatro casos, corregidos a mano con «coord»). Desde la etapa 2 las dos puntas eligen con la MISMA regla (coordenadas.mjs):
// la de menor precisión declarada; a igual precisión, la de más decimales; a igual todo, siempre la misma.
import { t, done } from './fakeenv.mjs';
const { elegirCoordenada, leerPunto, leerPuntos, decimales } = await import('../../scripts/importador/coordenadas.mjs');
const { consultaVivo, unirVivo } = await import('../../scripts/importador/verificar.mjs');
const { sparqlLugares, filasLugares, aplicarCoordenadasVivas } = await import('../../scripts/importador/descargar.mjs');

const v = x => ({ value: x });
const B = (q, o = {}) => ({ q: v('http://www.wikidata.org/entity/' + q), ...Object.fromEntries(Object.entries(o).map(([k, x]) => [k, v(x)])) });
const P = (lat, lng, pr) => ({ lat, lng, ...(pr !== undefined ? { pr } : {}) });

// ---------- leer lo que contesta Wikidata ----------
{
  t(JSON.stringify(leerPunto('Point(10.39663 43.72296)')) === '{"lat":43.72296,"lng":10.39663}', 'coordenadas: «Point(lng lat)» se lee como { lat, lng } (la longitud va primero)');
  t(JSON.stringify(leerPunto('Point(-4.2276 55.849)')) === '{"lat":55.849,"lng":-4.2276}' && leerPunto('Point(1.5E-3 -2)') !== null, 'coordenadas: acepta negativos y notación científica');
  t(leerPunto('') === null && leerPunto(undefined) === null && leerPunto('Point(a b)') === null && leerPunto('LINESTRING(1 2)') === null, 'coordenadas: lo que no es un punto da null');
  t(leerPuntos('Point(-4.247 55.856)|Point(-4.2276 55.849)').length === 2 && leerPuntos('Point(1 2)').length === 1 && leerPuntos('').length === 0 && leerPuntos('basura|Point(1 2)').length === 1, 'coordenadas: varias coordenadas pegadas con «|» se leen una por una y se descarta lo roto');
  t(decimales(48.85) === 2 && decimales(48.85837) === 5 && decimales(48) === 0 && decimales(-4.2276) === 4, 'coordenadas: cuenta los decimales con los que está escrito el número');
}

// ---------- la regla de elección ----------
{
  const gruesa = P(55.856, -4.247, 0.01), fina = P(55.849, -4.2276, 0.0001);
  t(elegirCoordenada([gruesa, fina]) === fina && elegirCoordenada([fina, gruesa]) === fina, 'coordenadas: manda la precisión que declara Wikidata (0,0001 gana a 0,01), venga en el orden que venga');
  // la precisión declarada manda aunque la menos precisa esté escrita con más decimales
  const muchos = P(41.128014, 16.86865, 0.01), pocos = P(41.1281, 16.8687, 0.0001);
  t(elegirCoordenada([muchos, pocos]) === pocos, 'coordenadas: la precisión declarada manda sobre la cantidad de decimales');
  // sin precisión conocida (ausente, 0 o negativa): gana la que tiene más decimales
  const a = P(48.85, 2.35), b = P(48.858222, 2.294481);
  t(elegirCoordenada([a, b]) === b && elegirCoordenada([b, a]) === b, 'coordenadas: sin precisión declarada, gana la escrita con más decimales (la gruesa es 48.85)');
  t(elegirCoordenada([P(1.5, 2.5, 0), P(1.5555, 2.5555, 0.01)]).pr === 0.01 && elegirCoordenada([P(1.5, 2.5, -1), P(1.5555, 2.5555, 0.5)]).pr === 0.5, 'coordenadas: una precisión 0 o negativa no se sabe qué es: pierde contra una conocida');
  t(elegirCoordenada([P(1.5555, 2.5555), P(1.5, 2.5, 0.01)]).pr === 0.01, 'coordenadas: una con precisión declarada gana a una sin precisión aunque tenga menos decimales');
  // empate total: siempre la misma (menor latitud y después menor longitud), sin depender del orden
  const x = P(10.123, 20.123, 0.001), y = P(10.124, 20.124, 0.001), z = P(10.123, 20.122, 0.001);
  t(elegirCoordenada([y, x]) === x && elegirCoordenada([x, y]) === x && elegirCoordenada([x, z]) === z && elegirCoordenada([z, x]) === z, 'coordenadas: a igual todo, gana la de menor latitud y después la de menor longitud (siempre la misma)');
  t(elegirCoordenada([]) === null && elegirCoordenada(undefined) === null && elegirCoordenada([{ lat: NaN, lng: 1 }, null]) === null, 'coordenadas: sin coordenadas válidas da null');
  const unica = P(1, 2);
  t(elegirCoordenada([unica]) === unica, 'coordenadas: con una sola, es esa');
  // el centro de la ciudad: una coordenada fuera del círculo nunca le gana a una que está dentro
  const centro = { lat: 55.8642, lng: -4.2518, km: 5 }, lejos = P(56.5, -3.0, 0.000001), cerca = P(55.86, -4.25, 0.01);
  t(elegirCoordenada([lejos, cerca], centro) === cerca && elegirCoordenada([cerca, lejos], centro) === cerca, 'coordenadas: con el centro de la ciudad, una coordenada de otro lado (aunque sea más precisa) no gana a la que está dentro');
  t(elegirCoordenada([lejos], centro) === lejos && elegirCoordenada([lejos, P(57, -3, 0.1)], centro).pr === 0.000001, 'coordenadas: si ninguna está dentro, se elige entre todas');
  const borde = P(55.8642 + 5.05 / 111.32, -4.2518, 0.01), fuera = P(55.8642 + 5.2 / 111.32, -4.2518, 0.0001);
  t(elegirCoordenada([borde, fuera], centro) === borde, 'coordenadas: el círculo tiene un 2 % de margen (a 5,05 km entra; a 5,2 km no)');
}

// ---------- la verificación en vivo ----------
{
  const q = consultaVivo(['Q1', 'Q2'], 'it');
  t(q.includes('psv:P625') && q.includes('wikibase:geoPrecision') && q.includes('wikibase:BestRank') && q.includes('?cla') && q.includes('?clo') && q.includes('?cpr') && !/\?q wdt:P625/.test(q), 'vivo: la consulta pide cada coordenada vigente con su precisión (no solo una)');
  t(q.includes('wd:Q1 wd:Q2') && q.includes('P576') && q.includes('P582') && q.includes('Q4167410') && q.includes('LANG(?lLoc) = "it"'), 'vivo: sigue pidiendo fin de existencia, desambiguación y nombres');
  // las dos coordenadas llegan en filas distintas (los OPTIONAL multiplican filas)
  const filas = [
    B('Q5', { cla: '55.856', clo: '-4.247', cpr: '0.01', lEs: 'Lugar' }),
    B('Q5', { cla: '55.849', clo: '-4.2276', cpr: '0.0001', lEs: 'Lugar' }),
    B('Q5', { cla: '55.849', clo: '-4.2276', cpr: '0.0001', dis: '2999-01-01T00:00:00Z' }),   // repetida por otro OPTIONAL
    B('Q6', { cla: '43.72296', clo: '10.39663', cpr: '0.00001' }),
    B('Q7', { lEn: 'Sin coordenadas' }),
  ];
  const r = unirVivo(filas);
  t(r.Q5.lat === 55.849 && r.Q5.lng === -4.2276 && r.Q5.nc === 2, 'vivo: de dos coordenadas queda la más precisa y se anota cuántas había (una repetida por otro OPTIONAL no cuenta dos veces)', r.Q5);
  t(r.Q6.lat === 43.72296 && r.Q6.lng === 10.39663 && r.Q6.nc === 1 && r.Q7.lat === null && r.Q7.lng === null && r.Q7.nc === 0, 'vivo: una sola coordenada queda tal cual y sin coordenadas queda null', [r.Q6, r.Q7]);
  t(!('puntos' in r.Q5), 'vivo: el resultado que se guarda no arrastra la lista de puntos');
  // la forma vieja (una sola «Point(…)» en ?c) se sigue entendiendo
  const vieja = unirVivo([B('Q8', { c: 'Point(10.39663 43.72296)' })]);
  t(vieja.Q8.lat === 43.72296 && vieja.Q8.lng === 10.39663 && vieja.Q8.nc === 1, 'vivo: la respuesta con la forma vieja (?c = Point) se sigue leyendo');
  // con el centro de la ciudad, una coordenada de otro lado no gana
  const dos = [B('Q9', { cla: '56.5', clo: '-3', cpr: '0.000001' }), B('Q9', { cla: '55.86', clo: '-4.25', cpr: '0.01' })];
  t(unirVivo(dos, { lat: 55.8642, lng: -4.2518, km: 5 }).Q9.lat === 55.86 && unirVivo(dos).Q9.lat === 56.5, 'vivo: con el centro de la ciudad se descarta la coordenada que está en otro lado');
}

// ---------- la bajada ----------
{
  const c = { id: 'glasgow', lng: -4.2518, lat: 55.8642, km: 5, lang: 'en', dl: 4, minSl: 6 };
  const s = sparqlLugares(c);
  t(!s.includes('SAMPLE(?coord0)') && s.includes('GROUP_CONCAT(DISTINCT STR(?coord0)') && s.includes('AS ?coord)'), 'bajada: la consulta trae todas las coordenadas de cada lugar (ya no una al azar)');
  t(s.includes('SAMPLE(?img0)') && s.includes('?classes') && s.includes('LIMIT 2500') && s.includes('wikibase:around'), 'bajada: lo demás de la consulta sigue igual (foto, clases, tope y círculo)');
  const fila = (q, coord, sl = '10') => ({ item: v('http://www.wikidata.org/entity/' + q), label: v('Lugar ' + q), coord: v(coord), sl: v(sl), classes: v('Q1|Q2') });
  const json = { results: { bindings: [
    fila('Q1', 'Point(10.39663 43.72296)'),                                   // la forma de siempre: una sola
    fila('Q2', 'Point(-4.247 55.856)|Point(-4.2276 55.849)'),                 // dos en el círculo
    fila('Q3', 'Point(2.35 48.85)|Point(2.294481 48.858222)|Point(2.35 48.85)'),
    fila('Q4', ''),                                                           // sin coordenadas: se salta
  ] } };
  const f = filasLugares(json, c), por = Object.fromEntries(f.map(x => [x.q, x]));
  t(f.length === 3 && !por.Q4, 'bajada: un lugar sin coordenadas se salta');
  t(por.Q1.lat === 43.72296 && por.Q1.lng === 10.39663 && !('nc' in por.Q1), 'bajada: una sola coordenada queda como siempre y sin marca');
  t(por.Q2.nc === 2 && por.Q2.lat === 55.849 && por.Q2.lng === -4.2276, 'bajada: con dos coordenadas se anota nc = 2 y por ahora queda la de más decimales (la verificación la confirma con la precisión de Wikidata)', por.Q2);
  t(por.Q3.nc === 2 && por.Q3.lat === 48.85822 && por.Q3.lng === 2.29448, 'bajada: una coordenada repetida cuenta una vez y los números quedan a 5 decimales', por.Q3);
  t(filasLugares(json).length === 3, 'bajada: sin pasar la ciudad también anda (sin el filtro del círculo)');

  // la segunda mirada: lo que Wikidata contesta con la precisión de cada coordenada corrige a las filas con varias
  const vivas = unirVivo([
    B('Q2', { cla: '55.856', clo: '-4.247', cpr: '0.0001' }), B('Q2', { cla: '55.849', clo: '-4.2276', cpr: '0.01' }),   // acá la fina es la primera
    B('Q3', { cla: '48.85', clo: '2.35', cpr: '0.01' }),
  ], c);
  const n = aplicarCoordenadasVivas(f, vivas);
  t(n === 2 && por.Q2.lat === 55.856 && por.Q2.lng === -4.247 && por.Q3.lat === 48.85 && por.Q3.lng === 2.35, 'bajada: las filas con varias coordenadas pasan a la que Wikidata declara más precisa (y se cuentan)', [n, por.Q2, por.Q3]);
  t(por.Q1.lat === 43.72296 && por.Q2.nc === 2, 'bajada: las filas con una sola no se tocan y la marca nc se conserva');
  const sinResp = [{ q: 'Q5', lat: 1, lng: 2, nc: 2 }, { q: 'Q6', lat: 3, lng: 4 }];
  t(aplicarCoordenadasVivas(sinResp, {}) === 0 && sinResp[0].lat === 1 && aplicarCoordenadasVivas(sinResp, { Q5: { lat: null, lng: null, nc: 0 } }) === 0 && sinResp[0].lng === 2, 'bajada: si Wikidata no contestó o ya no tiene coordenadas, la fila queda como estaba');
}

done();
