// Etapas del catálogo · verificación de lo importado contra su fuente (plan-250, secciones 6 y 13.3 punto 6).
// Comprueba las funciones puras de scripts/importador/verificar.mjs: la consulta a Wikidata, el armado de lo que contesta, la comparación de cada lugar
// con su fuente (coordenadas, nombre, si ya no existe, página de desambiguación), la muestra al azar de 10 por ciudad (siempre la misma con la misma semilla)
// y el control de que nada figure «confirmado» sin la etiqueta de OpenStreetMap que lo respalda.
import { t, done } from './fakeenv.mjs';
const { consultaVivo, unirVivo, compararFila, muestra, resumir, confirmadoSinFuente, esPrincipal, otraCiudad, posiblesRepetidos } = await import('../../scripts/importador/verificar.mjs');

// ---------- la consulta ----------
{
  const q = consultaVivo(['Q1', 'Q2'], 'it');
  t(q.includes('wd:Q1 wd:Q2') && q.includes('P625') && q.includes('P576') && q.includes('P582') && q.includes('Q4167410'), 'verificar: la consulta pide coordenadas, fin de existencia y desambiguación de cada número');
  t(q.includes('LANG(?lLoc) = "it"') && !consultaVivo(['Q1'], 'es').includes('lLoc') && !consultaVivo(['Q1'], 'en').includes('lLoc'), 'verificar: pide el nombre en el idioma de la ciudad solo si no es español ni inglés');
}

// ---------- lo que contesta Wikidata ----------
const v = x => ({ value: x });
const B = (q, o = {}) => ({ q: v('http://www.wikidata.org/entity/' + q), ...Object.fromEntries(Object.entries(o).map(([k, x]) => [k, v(x)])) });
{
  const r = unirVivo([
    B('Q1', { c: 'Point(10.39663 43.72296)', lEs: 'Torre inclinada de Pisa', lEn: 'Leaning Tower of Pisa', lLoc: 'Torre pendente di Pisa' }),
    B('Q1', { c: 'Point(10.39663 43.72296)', lEs: 'Torre inclinada de Pisa', dis: '1990-01-01T00:00:00Z' }),   // la misma entidad otra vez (producto de los OPTIONAL)
    B('Q2', { desamb: 'true' }),
    B('Q3', { c: 'Point(-9.39 38.78)', fin: '2999-01-01T00:00:00Z' }),
  ]);
  t(Object.keys(r).join() === 'Q1,Q2,Q3', 'verificar: una entidad que aparece en varias filas se junta en una sola', Object.keys(r));
  t(r.Q1.lat === 43.72296 && r.Q1.lng === 10.39663 && r.Q1.es === 'Torre inclinada de Pisa' && r.Q1.en === 'Leaning Tower of Pisa' && r.Q1.loc === 'Torre pendente di Pisa', 'verificar: las coordenadas (Point(lng lat)) y los tres nombres se leen bien', r.Q1);
  t(r.Q1.dis === '1990-01-01' && r.Q3.fin === '2999-01-01' && r.Q1.fin === null, 'verificar: las fechas de fin quedan como AAAA-MM-DD (o null)', [r.Q1.dis, r.Q3.fin]);
  t(r.Q2.desamb === true && r.Q1.desamb === false && r.Q2.lat === null, 'verificar: la desambiguación se marca y una entidad sin coordenadas queda con null', r.Q2);
}

// ---------- cada lugar contra su fuente ----------
{
  const HOY = '2026-12-14', fila = (o = {}) => ['Q1', 'monumento', 'Torre inclinada de Pisa', 'Leaning_Tower_of_Pisa', 43.72296, 10.39663, '09:00', '18:00', [], 60, 20, 'Torre en Pisa.', 'v', ...[]].map((x, i) => (o[i] !== undefined ? o[i] : x));
  const vivo = (o = {}) => ({ lat: 43.72296, lng: 10.39663, es: 'Torre inclinada de Pisa', en: 'Leaning Tower of Pisa', loc: null, dis: null, fin: null, desamb: false, ...o });
  const codigos = (f, vi) => compararFila(f, vi, { hoy: HOY }).map(x => x.codigo).join();
  t(codigos(fila(), vivo()) === '', 'verificar: un lugar igual a su fuente no tiene diferencias');
  t(codigos(fila(), null) === 'sin-wikidata' && codigos(fila(), vivo({ lat: null, lng: null })) === 'sin-coordenadas', 'verificar: sin respuesta de Wikidata o sin coordenadas se avisa');
  t(codigos(fila(), vivo({ lat: 43.7262 })) === 'coord' && codigos(fila(), vivo({ lat: 43.7235 })) === '', 'verificar: más de 150 m de la fuente es una diferencia (unos 40 m no)');
  t(codigos(fila({ 2: 'Campanario' }), vivo()) === 'nombre', 'verificar: un nombre que no se parece a ninguno de los de la fuente es una diferencia');
  t(codigos(fila({ 2: 'Torre inclinada' }), vivo()) === '' && codigos(fila({ 2: 'Torre pendente di Pisa' }), vivo({ loc: 'Torre pendente di Pisa' })) === '', 'verificar: el nombre puede ser una parte del de la fuente o el del idioma local');
  t(codigos(fila({ 2: 'Lo que sea' }), vivo({ es: null, en: null })) === '', 'verificar: si la fuente no trae ningún nombre no se puede comparar y no se cuenta como diferencia');
  t(codigos(fila(), vivo({ dis: '1990-01-01' })) === 'desaparecido' && codigos(fila(), vivo({ fin: '2020-05-01' })) === 'desaparecido' && codigos(fila(), vivo({ dis: '2999-01-01' })) === '', 'verificar: un fin de existencia ya pasado se avisa como «posiblemente desaparecido»; uno futuro no');
  t(codigos(fila(), vivo({ desamb: true })) === 'desambiguacion', 'verificar: una página de desambiguación no es un lugar');
  t(compararFila(fila(), vivo({ lat: 43.7262 }), { hoy: HOY })[0].texto.includes('m'), 'verificar: cada diferencia trae su texto');
  // «Casco antiguo de X» es el nombre que Belanco le da a un casco antiguo sin nombre en español: no se compara con la etiqueta de Wikidata («San Nicola», «Altstadt»)
  t(codigos(fila({ 2: 'Casco antiguo de Bari' }), vivo({ es: null, en: 'San Nicola' })) === '' && codigos(fila({ 2: 'Casco antiguo de Fráncfort' }), vivo({ es: null, en: 'Altstadt' })) === '', 'verificar: el nombre «Casco antiguo de …» (nombre propio de Belanco) no se marca como diferencia');
  t(codigos(fila({ 2: 'Casco antiguo de Bari' }), vivo({ lat: 43.7262 })) === 'coord' && codigos(fila({ 2: 'Casco antiguo de Bari' }), vivo({ dis: '1990-01-01' })) === 'desaparecido', 'verificar: …pero todo lo demás de un casco antiguo se sigue comparando');
}

// ---------- la muestra ----------
{
  const filas = Array.from({ length: 40 }, (_, i) => ['Q' + (100 + i), 'monumento', 'L' + i]);
  const a = muestra(filas, 10, 'pisa'), b = muestra(filas, 10, 'pisa'), c = muestra(filas, 10, 'sintra');
  t(a.length === 10 && new Set(a.map(x => x[0])).size === 10, 'verificar: la muestra trae 10 lugares distintos');
  t(a.map(x => x[0]).join() === b.map(x => x[0]).join(), 'verificar: con la misma semilla (la ciudad) sale siempre la misma muestra');
  t(a.map(x => x[0]).join() !== c.map(x => x[0]).join(), 'verificar: otra ciudad, otra muestra');
  t(muestra(filas.slice(0, 4), 10, 'x').length === 4 && muestra([], 10, 'x').length === 0, 'verificar: si hay menos de 10, van todos');
  t(filas.indexOf(a[0]) < filas.indexOf(a[a.length - 1]) || a.length === 1, 'verificar: la muestra respeta el orden de la lista');
}

// ---------- el resumen ----------
{
  const r = resumir([{ ok: true }, { ok: true }, { ok: false }, { ok: true }]);
  t(r.comprobadas === 4 && r.conDiferencia === 1 && r.tasa === 25, 'verificar: el resumen cuenta comprobadas, diferencias y la tasa en %', r);
  t(resumir([]).tasa === 0 && resumir([]).comprobadas === 0, 'verificar: sin comprobaciones, tasa 0 y sin dividir por cero');
}

// ---------- nada «confirmado» sin la etiqueta que lo respalda ----------
{
  const F = (marcas, price, cat = 'museo') => ['Q9', cat, 'Museo', 'W', 1, 2, '10:00', '18:00', [], 60, price, 'd', marcas];
  t(confirmadoSinFuente(F('v', 12), { opening_hours: 'Tu-Su 10:00-18:00', fee: 'yes', charge: '12 EUR' }).join() === '', 'verificar: horario y precio confirmados con sus etiquetas: sin problema');
  t(confirmadoSinFuente(F('v', 12), {}).join() === 'horario-sin-fuente,precio-sin-fuente', 'verificar: horario y precio confirmados sin etiquetas: se avisa de los dos');
  t(confirmadoSinFuente(F('hpv', 12), {}).join() === '' && confirmadoSinFuente(F('sv', null), {}).join() === '', 'verificar: lo estimado («h», «p») o sin dato («s») no necesita etiqueta');
  t(confirmadoSinFuente(F('hv', 0), { fee: 'no' }).join() === '' && confirmadoSinFuente(F('hv', 0), {}).join() === 'precio-sin-fuente', 'verificar: un precio 0 confirmado pide fee=no; sin etiqueta se avisa');
  t(confirmadoSinFuente(F('hv', null), {}).join() === '', 'verificar: un precio desconocido (null) no se considera confirmado');
}

// ---------- principales ----------
{
  t(esPrincipal(0, 100, 'grande') && esPrincipal(19, 100, 'grande') && !esPrincipal(20, 100, 'grande'), 'verificar: en una ciudad grande los principales son los 20 primeros');
  t(esPrincipal(9, 100, 'pueblo') && !esPrincipal(10, 100, 'pueblo') && esPrincipal(7, 8, 'pueblo') && !esPrincipal(8, 8, 'pueblo'), 'verificar: en un pueblo son los 10 primeros (o todos si hay menos)');
}
// ---------- la descripción nombra otra ciudad ----------
{
  const TODAS = ['Madrid', 'Bilbao', 'Mónaco', 'Roma', 'Santiago de Compostela', 'Niza'];
  t(otraCiudad('Pabellón multiusos situado en la ciudad de Madrid, España.', TODAS, ['Bilbao']).join() === 'Madrid', 'verificar: un lugar de Madrid con coordenadas de Bilbao se detecta por su descripción', otraCiudad('Pabellón multiusos situado en la ciudad de Madrid, España.', TODAS, ['Bilbao']));
  t(otraCiudad('Catedral de Bilbao', TODAS, ['Bilbao']).length === 0 && otraCiudad('Palacio en Madrid', TODAS, ['Madrid']).length === 0, 'verificar: nombrar la propia ciudad no es una rareza');
  t(otraCiudad('Estatua romana en el Foro', TODAS, []).length === 0 && otraCiudad('Palacio en Madrileños', TODAS, []).length === 0, 'verificar: se busca la palabra entera (romana no es Roma)');
  t(otraCiudad('Museo en MONACO', TODAS, ['Bilbao']).join() === 'Mónaco' && otraCiudad('Castillo en Niza y en Roma', TODAS, []).join() === 'Roma,Niza', 'verificar: sin importar mayúsculas ni tildes; devuelve todas las que nombra, en el orden de la lista');
  // un faro (el tipo de lugar) no es la ciudad de Faro: al principio de la descripción, seguido de «en», «de», «situado»…, la palabra es el tipo de lugar
  t(otraCiudad('Faro en Antibes.', ['Faro', 'Antibes'], ['Antibes']).length === 0 && otraCiudad('Faro situado en Portugal.', ['Faro'], []).length === 0 && otraCiudad('Faro de las Islas Baleares, España.', ['Faro'], []).length === 0, 'verificar: «Faro» al principio de la descripción es el tipo de lugar (un faro), no la ciudad de Faro');
  t(otraCiudad('Museo cerca de Faro, Portugal.', ['Faro'], []).join() === 'Faro' && otraCiudad('Faro, ciudad de Portugal.', ['Faro'], []).join() === 'Faro', 'verificar: «Faro» en otro lugar de la descripción, o seguido de una coma, sí es la ciudad');
  t(otraCiudad('', TODAS, []).length === 0 && otraCiudad(null, TODAS, []).length === 0 && otraCiudad('Iglesia en Madrid', [], []).length === 0, 'verificar: sin descripción o sin lista de ciudades, nada');
  t(otraCiudad('Iglesia de Santiago de Compostela', TODAS, ['Santiago']).length === 1 && otraCiudad('Iglesia de Santiago de Compostela', TODAS, ['Santiago de Compostela', 'Santiago']).length === 0, 'verificar: los alias de la propia ciudad se pasan como propios');
}
// ---------- posibles lugares repetidos (etapa 4: Vaduz, Zadar, Cluj-Napoca, Timișoara, Český Krumlov y Sibiu traían el mismo lugar dos veces) ----------
{
  const F = (id, cat, nombre, lat, lng, wiki = null) => [id, cat, nombre, wiki, lat, lng, '09:00', '18:00', [], 60, 0, 'x', 'hpv'];
  const ids = r => r.map(([a, b]) => `${a[0]}|${b[0]}`).join();
  // el castillo de Wikidata y el «mirador» de OpenStreetMap que es la misma ruina (Vaduz: 7 m)
  const a = posiblesRepetidos([F('Q1', 'monumento', 'Castillo Schalun', 47.1509, 9.5336), F('osmn2', 'monumento', 'Wildschloss', 47.15085, 9.53355)]);
  t(a.length === 1 && ids(a) === 'Q1|osmn2' && a[0][2] <= 10 && /m/.test(a[0][3]), 'repetidos: un lugar de OpenStreetMap a pocos metros de uno de Wikidata se avisa, con la distancia y el motivo', a);
  // el palacio (monumento) y el museo que tiene adentro (museo): otra categoría, el mismo lugar (Timișoara: 9 m)
  t(posiblesRepetidos([F('Q1', 'monumento', 'Palacio Barroco', 45.7536, 21.2257), F('osmn2', 'museo', 'Muzeul de Artă', 45.75367, 21.2257)]).length === 1, 'repetidos: la categoría distinta no lo salva (el palacio y el museo que tiene adentro)');
  // dos de Wikidata (una plaza y su monumento) no son repetidos: cada número de Wikidata es un lugar
  t(posiblesRepetidos([F('Q1', 'monumento', 'Plaza Mayor', 52.4082, 16.9335), F('Q2', 'monumento', 'Fuente de la plaza', 52.40822, 16.93352)]).length === 0, 'repetidos: dos lugares de Wikidata cercanos no se avisan (son dos números distintos)');
  // pero la misma página de Wikipedia en dos lugares, sí, aunque estén lejos
  t(posiblesRepetidos([F('Q1', 'monumento', 'Torre', 45.0, 13.0, 'Tower_X'), F('Q2', 'monumento', 'Torre vieja', 45.003, 13.0, 'Tower_X')]).length === 1, 'repetidos: la misma página de Wikipedia en dos lugares se avisa, aunque estén a 300 m');
  // el mismo monasterio con el nombre en dos idiomas (Zadar: 27 m): dos palabras largas en común, a menos de 60 m
  t(posiblesRepetidos([F('Q1', 'monumento', 'Benediktinski samostan sv. Marije', 44.11627, 15.2255), F('osmw2', 'monumento', 'Samostan svete Marije', 44.11645, 15.22565)]).length === 1, 'repetidos: el mismo nombre en dos idiomas a menos de 60 m (dos palabras de 4 o más letras en común) se avisa');
  // una sola palabra genérica en común («muzeul») no alcanza, y a 100 m tampoco
  t(posiblesRepetidos([F('Q1', 'museo', 'Muzeul Astra din Sibiu', 45.7971, 24.1519), F('osmn2', 'museo', 'Muzeul de Etnografie și Artă Populară', 45.79745, 24.1519)]).length === 0, 'repetidos: una sola palabra genérica en común («muzeul») no es un repetido (a 39 m)');
  t(posiblesRepetidos([F('Q1', 'monumento', 'Benediktinski samostan sv. Marije', 44.11627, 15.2255), F('osmw2', 'monumento', 'Samostan svete Marije', 44.1172, 15.2255)]).length === 0, 'repetidos: ni siquiera con el nombre parecido a 100 m: son dos lugares');
  // cada par una sola vez, de a tres: el de OpenStreetMap con los dos de Wikidata vecinos
  const c = posiblesRepetidos([F('Q1', 'monumento', 'A', 45.0, 13.0), F('Q2', 'monumento', 'B', 45.00005, 13.0), F('osmn3', 'monumento', 'C', 45.00002, 13.0)]);
  t(c.length === 2 && c.every(([x, y]) => y[0] === 'osmn3' || x[0] === 'osmn3'), 'repetidos: el de OpenStreetMap se compara con cada vecino una sola vez (y los dos de Wikidata entre sí, no)', c.map(x => [x[0][0], x[1][0]]));
  t(posiblesRepetidos([]).length === 0 && posiblesRepetidos([F('Q1', 'museo', 'Solo', 45, 13)]).length === 0, 'repetidos: sin lugares, o con uno solo, no hay nada que avisar');
  // dos de OpenStreetMap en el mismo punto también se avisan (la misma cosa cargada dos veces)
  t(posiblesRepetidos([F('osmn1', 'monumento', 'Iglesia', 45.0, 13.0), F('osmw2', 'monumento', 'Kirche', 45.00001, 13.0)]).length === 1, 'repetidos: dos de OpenStreetMap en el mismo punto se avisan');
}

// ---------- dos lugares de pago de la misma categoría pegados (etapa 4: Brașov, Skopie y Kaunas traían dos entradas para el mismo edificio) ----------
{
  const P = (id, cat, nombre, lat, lng, precio) => [id, cat, nombre, null, lat, lng, '10:00', '18:00', [], 90, precio, 'x', 'hpv'];
  // la Casa Sfatului y el museo que está adentro: los dos museos, los dos con entrada, a 12 m (Brașov)
  const a = posiblesRepetidos([P('Q439345', 'museo', 'Casa Sfatului', 45.6424, 25.58888, 27), P('Q4959053', 'museo', 'Muzeul Județean de Istorie', 45.6423, 25.58881, 27)]);
  t(a.length === 1 && a[0][2] <= 15 && /pago/.test(a[0][3]), 'repetidos: dos lugares de pago de la misma categoría a 12 m se avisan (puede ser el mismo edificio)', JSON.stringify(a.map(x => x[3])));
  // si uno es gratis (la plaza y la fuente), no
  t(posiblesRepetidos([P('Q1', 'monumento', 'Plaza', 45.0, 13.0, 0), P('Q2', 'monumento', 'Fuente', 45.0001, 13.0, 6)]).length === 0, 'repetidos: si uno de los dos es gratis no se avisa por esta regla');
  // de distinta categoría (el palacio y el museo de adentro) tampoco: uno se mira por fuera y el otro por dentro
  t(posiblesRepetidos([P('Q1', 'monumento', 'Palacio', 45.0, 13.0, 6), P('Q2', 'museo', 'Museo', 45.0001, 13.0, 10)]).length === 0, 'repetidos: de distinta categoría no se avisa por esta regla');
  // más lejos de 30 m no
  t(posiblesRepetidos([P('Q1', 'museo', 'Museo A', 45.0, 13.0, 10), P('Q2', 'museo', 'Museo B', 45.0004, 13.0, 10)]).length === 0, 'repetidos: a 45 m no se avisa por esta regla');
  // justo en el borde: a 28 m sí, a 35 m no
  t(posiblesRepetidos([P('Q1', 'museo', 'Museo A', 45.0, 13.0, 10), P('Q2', 'museo', 'Museo B', 45.00025, 13.0, 10)]).length === 1, 'repetidos: a 28 m se avisa');
  t(posiblesRepetidos([P('Q1', 'museo', 'Museo A', 45.0, 13.0, 10), P('Q2', 'museo', 'Museo B', 45.00032, 13.0, 10)]).length === 0, 'repetidos: a 35 m no se avisa');
  // el par de un lugar de OpenStreetMap que ya se avisó por otra regla no se repite
  t(posiblesRepetidos([P('Q1', 'museo', 'Museo A', 45.0, 13.0, 10), P('osmn2', 'museo', 'Otro museo', 45.00005, 13.0, 10)]).length === 1, 'repetidos: un par que ya se avisa por otra regla sale una sola vez');
}

// ---------- etapa 4: ningún posible repetido sin mirar en las 37 ciudades (los mirados y conservados están en REPETIDOS_REVISADOS) ----------
{
  const { readFileSync } = await import('node:fs');
  const { REPETIDOS_REVISADOS } = await import('../../scripts/importador/revisados.mjs');
  const fx = JSON.parse(readFileSync(new URL('./fixtures/etapa-4.json', import.meta.url), 'utf8'));
  const sin = [], usados = new Set();
  for (const id of Object.keys(fx.ciudades)) {
    const filas = readFileSync(new URL(`../../src/data/gen/${id}.js`, import.meta.url), 'utf8').split('\n').filter(l => l.trimStart().startsWith('["')).map(l => JSON.parse(l.trim().replace(/,$/, '')));
    for (const [x, y] of posiblesRepetidos(filas)) { const k = [x[0], y[0]].sort().join('|'); if (REPETIDOS_REVISADOS[k]) usados.add(k); else sin.push(`${id}: ${k}`); }
  }
  t(Object.keys(fx.ciudades).length === 37 && sin.length === 0, 'etapa 4: ningún posible lugar repetido sin mirar en las 37 ciudades (los mirados y conservados están en REPETIDOS_REVISADOS)', sin);
  t(Object.keys(REPETIDOS_REVISADOS).every(k => usados.has(k)), 'etapa 4: cada par de REPETIDOS_REVISADOS sigue existiendo (si ya no, se saca de la lista)', Object.keys(REPETIDOS_REVISADOS).filter(k => !usados.has(k)));
}

done();
