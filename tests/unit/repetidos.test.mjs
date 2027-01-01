// v58.69 · Lugares repetidos (versión 4 de la mejora del armado; OK de Franco: «Estoy de acuerdo con todo», 30/12/2026, y «Arrancas con la versión 4? Ok para publicar
// si todo sale ok», 31/12/2026). En el catálogo había lugares cargados dos veces con distinto nombre («Museo Reina Sofía» y «Museo Nacional Centro de Arte Reina
// Sofía») o cargados aparte aunque están adentro de otro y se ven en la misma visita (la Capilla Sixtina y los Museos Vaticanos). La regla, para todas las ciudades:
// si con visitar el que queda ya viste el otro, es la misma visita y se muestra uno solo.
//   · Los repetidos no se borran: su número sigue existiendo y un viaje guardado que lo usa lo sigue viendo. Solo dejan de ofrecerse (armado, mapa, Explorar).
//   · Nada de lo que la persona eligió se saca.
// Acá, las reglas como funciones puras (lib/repetidos.js) y su uso al cargar una ciudad (data/index.js). La lista de repetidos, ciudad por ciudad, se
// comprueba en repetidos-datos.test.mjs; la pantalla, en tests/browser/t87.py.
import { t, done } from './fakeenv.mjs';
const R = await import('../../src/lib/repetidos.js');
const { leerRepetidos, ordenBase, listaVisible, usadosDe, enDiasDe, loQueSeVisita, conSusNombres, entraSolo, porOtroNombre, textoIncluye, textoIncluidoEn, mismaVisita } = R;
const D = await import('../../src/data/index.js');
const { coincide } = await import('../../src/lib/utils.js');

/* ---------- 1 · leer los grupos que trae el archivo de la ciudad ---------- */
const hay = new Set(['A', 'A1', 'A2', 'A3', 'B', 'B1', 'C']);
const lee = rep => leerRepetidos(rep, id => hay.has(id));
{
  const g = lee([['A', { '=': ['A1'], '+': ['A2'], '-': ['A3'] }, 120, 'A2'], ['B', { '+': ['B1'] }]]);
  t(g.length === 2 && g[0].queda === 'A' && JSON.stringify(g[0].ocultos) === JSON.stringify([{ id: 'A1', tipo: '=' }, { id: 'A2', tipo: '+' }, { id: 'A3', tipo: '-' }]), 'lee cada grupo: el que queda y sus repetidos con su tipo', g);
  t(g[0].min === 120 && g[0].datos === 'A2' && g[1].min === 0 && g[1].datos === null, 'con los minutos de la visita completa y de quién toma el horario, si los trae', g);
}
t(lee(undefined).length === 0 && lee(null).length === 0 && lee('x').length === 0 && lee({}).length === 0, 'una ciudad sin el dato (un archivo guardado de una versión anterior) no tiene repetidos');
t(lee([['NO', { '=': ['A1'] }]]).length === 0, 'si el que queda no existe, el otro no se esconde: un archivo mal armado no puede hacer desaparecer un lugar');
t(lee([['A', { '=': ['NO'] }]]).length === 0, 'un repetido que no existe se ignora');
t(lee([['A', { '=': ['A'] }]]).length === 0, 'un lugar no es repetido de sí mismo');
t(JSON.stringify(lee([['A', { '+': ['A1', 'A1'] }, 'x', 'B']])) === JSON.stringify([{ queda: 'A', ocultos: [{ id: 'A1', tipo: '+' }], min: 0, datos: null }]), 'sin repetir, con minutos válidos y el horario solo de alguien del grupo');
t(lee([['A', { '+': ['B'] }], ['B', { '+': ['B1'] }]]).every(g => !g.ocultos.some(o => o.id === 'B')), 'sin cadenas: el que queda en un grupo no se esconde en otro');
t(lee([['A', { '+': ['B1'] }], ['B', { '+': ['B1'] }]]).flatMap(g => g.ocultos).length === 1, 'un repetido es de un solo grupo');
t(lee([['A', { '*': ['A1'] }]]).length === 0 && lee([['A', null], null, 7, ['A']]).length === 0, 'un tipo desconocido o un grupo roto se ignora');

/* ---------- 2 · el orden de importancia ---------- */
// Las filas de una ciudad están del más al menos importante, con los tipos mezclados: de ese orden salen los 3 primeros monumentos y museos que el armado cuida
{
  const ids = ['m1', 'p1', 'x', 'A1', 'y', 'A', 'z'], g = [{ queda: 'A', ocultos: [{ id: 'A1', tipo: '=' }], min: 0, datos: null }];
  t(ordenBase(ids, g).join() === 'm1,p1,x,A,y,z', 'el repetido no está y el que queda pasa al mejor puesto de los dos (el David es más conocido que la Academia: la Academia toma su lugar)', ordenBase(ids, g));
  t(ordenBase(['A', 'x', 'A1'], g).join() === 'A,x', 'si el que queda ya estaba antes, no se mueve');
  t(ordenBase(ids, []).join() === ids.join(), 'sin repetidos, el orden de siempre');
}
// Lo importante (los 3 primeros monumentos y los 3 primeros museos: lib/zonas.js) no puede perderse por juntar dos lugares de distinto tipo: el Museo de Ronda era el primer museo de la ciudad
// y el que queda, el Palacio de Mondragón donde está, es el sexto monumento. Si un repetido era de los primeros de su tipo, el que queda es de los primeros del suyo.
{
  const cat = { m: 'monumento', u: 'museo', p: 'parque' }, tipo = id => cat[id[0]], orden = (ids, gs) => ordenBase(ids.split(' '), gs.map(([queda, ...o]) => ({ queda, ocultos: o.map(x => ({ id: x.replace(/^[=+-]/, ''), tipo: /^[=-]/.test(x) ? x[0] : '+' })), min: 0, datos: null })), tipo, 3).join(' ');
  const ronda = 'm1 m2 m3 p1 m4 m5 m6 u1 u2 u3 u4';
  t(orden(ronda, [['m6', 'u1']]) === 'm1 m2 m6 m3 p1 m4 m5 u2 u3 u4', 'el palacio de un museo importante pasa a ser el tercero de los monumentos (el último de los tres: no le saca el puesto a los dos primeros)', orden(ronda, [['m6', 'u1']]));
  t(orden(ronda, [['m6', '-u1']]) === 'm1 m2 m6 m3 p1 m4 m5 u2 u3 u4', 'también si lo escondido no era un lugar aparte (los Museos Estatales de Dresde y el Palacio)', orden(ronda, [['m6', '-u1']]));
  t(orden(ronda, [['m6', 'u4']]) === 'm1 m2 m3 p1 m4 m5 m6 u1 u2 u3', 'si el repetido no era importante, el que queda sigue en su puesto', orden(ronda, [['m6', 'u4']]));
  t(orden(ronda, [['m2', 'u1']]) === 'm1 m2 m3 p1 m4 m5 m6 u2 u3 u4', 'si el que queda ya era importante, no se mueve', orden(ronda, [['m2', 'u1']]));
  t(orden(ronda, [['p1', 'u1']]) === 'm1 m2 m3 p1 m4 m5 m6 u2 u3 u4', 'un parque no es «importante» para esa regla: queda donde estaba', orden(ronda, [['p1', 'u1']]));
  t(orden(ronda, [['m5', 'u1'], ['m6', 'u2']]) === 'm1 m5 m6 m2 m3 p1 m4 u3 u4', 'dos palacios con museos importantes entran los dos, en su orden', orden(ronda, [['m5', 'u1'], ['m6', 'u2']]));
  t(orden(ronda, [['m3', 'u2'], ['m6', 'u1']]) === 'm1 m3 m6 m2 p1 m4 m5 u3 u4', 'el que sube no le saca el puesto a otro que también lo tiene que tener: lo deja el que no', orden(ronda, [['m3', 'u2'], ['m6', 'u1']]));
  t(orden('u1 u2 u3 u4 m1 m2 m3 m4', [['u4', 'm1']]) === 'u1 u2 u4 u3 m2 m3 m4', 'vale igual para un museo que tiene adentro un monumento importante', orden('u1 u2 u3 u4 m1 m2 m3 m4', [['u4', 'm1']]));
  t(orden('m1 m2 u1', [['m2', 'u1']]) === 'm1 m2', 'en una ciudad con pocos lugares no hace falta mover nada', orden('m1 m2 u1', [['m2', 'u1']]));
  // Un edificio que ya no existe no le presta su puesto al que queda: el Coloso es lo más conocido de Rodas, y eso no hace del fuerte del puerto lo primero para ver
  t(orden('m1 m2 m3 m4 p1 m5 u1', [['m5', '-m1']]) === 'm2 m3 m4 p1 m5 u1', 'el que queda en lugar de un edificio que ya no existe sigue en su puesto, y el cuarto monumento pasa a ser de los tres primeros', orden('m1 m2 m3 m4 p1 m5 u1', [['m5', '-m1']]));
  t(orden('m1 m3 m2 m4 p1 m5 u1', [['m5', '-m1', 'm2']]) === 'm3 m5 m4 p1 u1', 'si además reemplaza a otro que sí se visita, toma el puesto de ese', orden('m1 m3 m2 m4 p1 m5 u1', [['m5', '-m1', 'm2']]));
  t(orden('p1 m1 p2', [['p2', '-p1']]) === 'm1 p2', 'tampoco un parque que ya no está', orden('p1 m1 p2', [['p2', '-p1']]));
}

/* ---------- 3 · qué se ve, según lo que usa el viaje ---------- */
const G = [{ queda: 'A', ocultos: [{ id: 'A1', tipo: '=' }, { id: 'A2', tipo: '+' }, { id: 'A3', tipo: '-' }], min: 0, datos: null }, { queda: 'B', ocultos: [{ id: 'B1', tipo: '+' }, { id: 'B2', tipo: '+' }], min: 0, datos: null }];
const base = ['x', 'A', 'y', 'B', 'z'];
// usa: todo lo que el viaje usa · dias: lo que se visita de verdad (en un día o con entrada); si no se dice, es lo mismo · armado: mientras se arma un itinerario
const ve = (usa, dias = usa, armado = false) => { const v = listaVisible(base, G, new Set(usa), new Set(dias), armado); return v.ids.join() + ' | ' + [...v.enteras].sort().join(); };
t(ve([]) === 'x,A,y,B,z | A,B', 'un viaje que no usa ningún repetido ve la lista sin ellos, y las visitas son completas', ve([]));
t(ve(['A1']) === 'x,A1,y,B,z | B', 'si el viaje ya tenía el repetido (el mismo lugar con otro nombre), se ve ese y no su gemelo: sigue habiendo uno solo', ve(['A1']));
t(ve(['A1', 'A']) === 'x,A,A1,y,B,z | B', 'si el viaje ya tenía los dos, se ven los dos: no se pierde nada', ve(['A1', 'A']));
t(ve(['B2']) === 'x,A,y,B,B2,z | A', 'si el viaje ya tenía lo que está adentro, se ve al lado del que lo contiene, y el que lo contiene dura lo de siempre (no se cuenta dos veces)', ve(['B2']));
t(ve(['A3']) === 'x,A,A3,y,B,z | A,B', 'algo que no es un lugar aparte y el viaje ya tenía se sigue viendo, sin tocar al otro', ve(['A3']));
t(ve(['B2'], []) === 'x,A,y,B,B2,z | A,B', 'si lo de adentro es solo un favorito (no está en ningún día), se ve, y la visita del que lo contiene sigue siendo la completa', ve(['B2'], []));
t(ve(['A1'], []) === 'x,A1,y,B,z | A,B', 'un favorito con el otro nombre se ve solo: sigue habiendo uno', ve(['A1'], []));
// Al armar: usa = lo que queda fijo (días que no se rehacen, entradas) y lo elegido (imprescindibles, favoritos); dias = lo fijo
t(ve(['B1'], ['B1'], true) === 'x,A,y,B1,z | A', 'al armar, si lo de adentro ya se visita (una entrada, un día que no se rehace), el que lo contiene no se propone además: sería ir dos veces', ve(['B1'], ['B1'], true));
t(ve(['B1', 'B'], ['B1'], true) === 'x,A,y,B,B1,z | A', 'si además se eligió el que lo contiene, entran los dos: lo que la persona elige no se saca', ve(['B1', 'B'], ['B1'], true));
t(ve(['B1'], [], true) === 'x,A,y,B,B1,z | A,B', 'lo elegido que todavía no está fijo no le saca el lugar al que lo contiene', ve(['B1'], [], true));
t(ve(['A1'], [], true) === 'x,A1,y,B,z | A,B', 'con el otro nombre elegido, se propone ese y no los dos', ve(['A1'], [], true));
t(ve(['A3'], ['A3'], true) === 'x,A,A3,y,B,z | A,B', 'al armar, lo que no es un lugar aparte no le saca el lugar al otro', ve(['A3'], ['A3'], true));
t(ve(['B1', 'B2'], ['B1', 'B2'], true) === 'x,A,y,B1,B2,z | A', 'dos partes del mismo lugar ya fijas quedan las dos', ve(['B1', 'B2'], ['B1', 'B2'], true));
t(listaVisible(base, G, new Set()).ids !== base, 'no toca la lista que recibe');

/* ---------- 4 · qué usa un viaje ---------- */
{
  const S = { assign: [{ id: 'a', day: 0 }, { id: 'f', day: 9999 }], favs: ['b'], tickets: [{ placeId: 'c' }], notes: { d: 'nota' }, customWalks: [{ from: 'e1', to: 'e2' }], autoPrefs: { must: ['g'], excursions: ['h'], exclude: ['no'] } };
  t([...usadosDe(S)].sort().join() === 'a,b,c,d,e1,e2,f,g,h', 'un viaje usa lo que tiene en sus días (también lo que quedó fuera de las fechas), sus favoritos, entradas, notas, paseos propios, imprescindibles y excursiones', [...usadosDe(S)]);
  t(!usadosDe(S).has('no'), 'lo excluido no cuenta como usado: excluirlo no lo trae de vuelta');
  t([...enDiasDe(S)].sort().join() === 'a,c', 'lo que se visita de verdad es lo de sus días y lo que tiene entrada (no lo que quedó fuera de las fechas, ni los favoritos)', [...enDiasDe(S)]);
  t([...enDiasDe({ assign: [{ id: 'a', day: 0 }], tickets: [{ placeId: 'c', date: 'x' }, { placeId: 'd', date: 'y' }, null] }, e => e.date === 'y')].join() === 'a,d', 'una entrada para un día que no es del viaje no cuenta como visita');
  t(enDiasDe({}).size === 0 && enDiasDe(null).size === 0 && enDiasDe({ assign: [null, {}, { id: 'a' }], tickets: [null, {}] }).size === 0, 'y un viaje vacío o con datos rotos no falla');
  t(usadosDe({}).size === 0 && usadosDe(null).size === 0 && usadosDe({ assign: [null, {}], favs: null, tickets: [null], notes: null, customWalks: [null], autoPrefs: null }).size === 0, 'un viaje vacío o con datos rotos no usa nada y no falla');
}

/* ---------- 5 · al cargar una ciudad ---------- */
const fila = (q, cat, nombre, lat, lng, extra = {}) => [q, cat, nombre, extra.wiki || null, lat, lng, extra.abre || '09:30', extra.cierra || '17:30', extra.cerrado || [], extra.min || 45, extra.precio ?? 0, nombre + '.', extra.marcas || 'hpv'];
const crudo = {
  mano: [{ id: 'z-castillo', cat: 'monumento', name: 'Castillo', wiki: null, lat: 1, lng: 1, open: '09:00', close: '17:00', closed: [], visit: 180, ticket: true, price: 10, desc: 'd', tip: 't' }],
  gen: [
    fila('Q1', 'monumento', 'Partenón', 1.0001, 1.0001, { min: 30, wiki: 'Parthenon' }),
    fila('Q2', 'monumento', 'Plaza', 1.1, 1.1, { min: 20 }),
    fila('Q3', 'monumento', 'Acrópolis', 1, 1.0002, { min: 45, precio: 7 }),
    fila('Q4', 'museo', 'Museo de la Acrópolis vieja', 1, 1.0003, { min: 90, precio: 12, abre: '10:00', cierra: '16:00', cerrado: [1], marcas: 'v' }),
    fila('Q5', 'museo', 'Museos de la Ciudad', 1.2, 1.2, { min: 200 }),
    fila('Q6', 'monumento', 'Torre del Castillo', 1, 1, { min: 400, wiki: 'Castle_tower' }),
  ],
  walks: [{ id: 'w-z', name: 'Paseo', wiki: null, km: 1, visit: 20, desc: 'd', tip: 't', path: [[1, 1], [1.1, 1.1]] }],
  rep: [['wd-Q3', { '=': ['wd-Q1'], '+': ['wd-Q4'], '-': ['wd-Q5'] }, 0, 'wd-Q4'], ['z-castillo', { '+': ['wd-Q6'] }, 500]],
};
D.registerCity('kotor', crudo);
const ids = () => D.cityItems('kotor').map(i => i.id).join();
t(ids() === 'z-castillo,wd-Q3,wd-Q2,w-z', 'la ciudad se carga sin los repetidos y el que queda toma el mejor puesto de su grupo', ids());
t(D.cityAll('kotor').map(i => i.id).join() === 'z-castillo,wd-Q1,wd-Q2,wd-Q3,wd-Q4,wd-Q5,wd-Q6,w-z', 'cityAll da todo lo publicado, en el orden de su archivo');
t(D.cityAll('kotor').find(i => i.id === 'wd-Q3').visit === 45 && !('incluye' in D.cityAll('kotor').find(i => i.id === 'wd-Q3')), 'y tal cual está en el archivo, sin los retoques de acá');
t(['wd-Q1', 'wd-Q4', 'wd-Q5', 'wd-Q6'].every(id => D.BY_ID[id] && D.BY_ID[id].city === 'kotor'), 'los repetidos siguen existiendo por su número: un viaje guardado que los usa no pierde nada');
const Q3 = D.BY_ID['wd-Q3'];
t(D.cityItems('kotor')[1] === Q3, 'la lista y BY_ID hablan de la misma ficha');
t(Q3.visit === 90, 'la visita completa dura lo de la parte más larga (sin contar lo que no es un lugar aparte)', Q3.visit);
t(Q3.open === '10:00' && Q3.close === '16:00' && Q3.closed.join() === '1' && Q3.price === 12 && Q3.ticket === true && Q3.est === 'v', 'toma el horario y el precio de quien se indica, con sus marcas: lo confirmado de la parte vale para el conjunto', [Q3.open, Q3.close, Q3.closed, Q3.price, Q3.est]);
t(/tiempo de visita/.test(Q3.tip) && !/horario/.test(Q3.tip), 'y el aviso de estimado dice solo lo que sigue siendo estimado', Q3.tip);
t(JSON.stringify(Q3.incluye) === JSON.stringify([{ id: 'wd-Q1', name: 'Partenón', tipo: '=' }, { id: 'wd-Q4', name: 'Museo de la Acrópolis vieja', tipo: '+' }, { id: 'wd-Q5', name: 'Museos de la Ciudad', tipo: '-' }]), 'el que queda sabe qué incluye', Q3.incluye);
t(Q3.wiki === 'Parthenon', 'si el que queda no tenía fotos y su gemelo sí, usa las del gemelo: es el mismo lugar', Q3.wiki);
t(JSON.stringify(D.BY_ID['wd-Q1'].incluidoEn) === JSON.stringify({ id: 'wd-Q3', tipo: '=' }), 'y el repetido sabe en cuál está');
const C = D.BY_ID['z-castillo'];
t(C.visit === 180 && C.open === '09:00' && C.price === 10 && C.incluye.length === 1, 'a un lugar escrito a mano no se le cambian los minutos, el horario ni el precio', [C.visit, C.open, C.price]);
t(C.wiki === null, 'la foto de algo que está adentro no se usa para el conjunto', C.wiki);

// la ciudad actual
D.setCityData('kotor');
const arreglo = D.ITEMS, lista = D.cityItems('kotor');
t(D.ITEMS.map(i => i.id).join() === ids(), 'la lista de la ciudad actual es la misma');
D.registerMyPlace({ id: 'umio', city: 'kotor', cat: 'parque', name: 'Mi lugar', lat: 1, lng: 1 });
D.verRepetidos(new Set(['wd-Q1']));
t(D.ITEMS === arreglo && D.cityItems('kotor') === lista && ids() === 'z-castillo,wd-Q1,wd-Q2,w-z,umio' && D.ITEMS.map(i => i.id).join() === ids(), 'un viaje que usa el repetido lo ve; las listas son las mismas (se cambian por dentro) y los lugares propios quedan', ids());
D.verRepetidos(new Set(['wd-Q4']));
t(ids() === 'z-castillo,wd-Q3,wd-Q4,wd-Q2,w-z,umio' && Q3.visit === 45, 'con lo de adentro a la vista, el que lo contiene dura lo de siempre', [ids(), Q3.visit]);
D.verRepetidos(new Set(['wd-Q4']), new Set());
t(ids() === 'z-castillo,wd-Q3,wd-Q4,wd-Q2,w-z,umio' && Q3.visit === 90, 'si lo de adentro es solo un favorito, la visita es la completa', [ids(), Q3.visit]);
D.verRepetidos(new Set(['wd-Q4']), new Set(['wd-Q4']), true);
t(ids() === 'z-castillo,wd-Q4,wd-Q2,w-z,umio', 'al armar con lo de adentro ya fijo, el que lo contiene no está');
D.verRepetidos(new Set(['wd-Q6']));
t(ids() === 'z-castillo,wd-Q6,wd-Q3,wd-Q2,w-z,umio' && C.visit === 180 && Q3.visit === 90, 'al cambiar de viaje se rehace con lo que usa el nuevo', [ids(), C.visit, Q3.visit]);
D.verRepetidos(new Set());
t(ids() === 'z-castillo,wd-Q3,wd-Q2,w-z,umio' && Q3.visit === 90, 'y sin repetidos en uso vuelve a la lista sin ellos');
D.unregisterMyPlace('umio');
t(ids() === 'z-castillo,wd-Q3,wd-Q2,w-z' && D.ITEMS.length === 4, 'sacar un lugar propio sigue andando');

// una ciudad sin repetidos
const sin = { mano: [], gen: [fila('Q11', 'museo', 'Museo', 2, 2)], walks: [] };
D.registerCity('budva', sin);
t(D.cityItems('budva').length === 1 && D.cityAll('budva').length === 1 && D.cityAll('budva')[0] === D.cityItems('budva')[0] && !('incluye' in D.BY_ID['wd-Q11']), 'una ciudad sin repetidos se carga igual que siempre');
t(D.cityAll('no-existe').length === 0, 'una ciudad sin cargar no tiene nada');

/* ---------- 6 · buscar por el nombre de un repetido ---------- */
const busca = (it, q) => porOtroNombre(it, n => coincide(q, n));
t(busca(Q3, 'parten') === 'También figura como «Partenón»', 'buscar por el otro nombre encuentra el lugar y dice por qué', busca(Q3, 'parten'));
t(busca(Q3, 'acropolis vieja') === 'Incluye «Museo de la Acrópolis vieja»', 'buscar algo que está adentro lleva al que lo contiene', busca(Q3, 'acropolis vieja'));
t(busca(Q3, 'museos de la ciudad') === 'Relacionado con «Museos de la Ciudad»', 'y lo que no es un lugar aparte lleva al que se visita, sin decir que está adentro', busca(Q3, 'museos de la ciudad'));
t(busca(Q3, 'acropolis') === '', 'si coincide el nombre propio no hace falta aclarar nada');
t(busca(Q3, 'no está') === null && busca(D.BY_ID['wd-Q2'], 'no está') === null && porOtroNombre(null, () => true) === null, 'si no coincide nada, null: no va en la lista');
t(busca(D.BY_ID['wd-Q2'], 'plaza') === '', 'un lugar sin repetidos se busca por su nombre, como siempre');

/* ---------- 7 · los textos de la ficha ---------- */
const ficha = (...inc) => ({ id: 'k', name: 'K', incluye: inc.map(([name, tipo]) => ({ id: name, name, tipo })) });
t(textoIncluye(ficha(['Centro de Arte Reina Sofía', '='])) === 'También figura como «Centro de Arte Reina Sofía».', 'el mismo lugar con otro nombre', textoIncluye(ficha(['Centro de Arte Reina Sofía', '='])));
t(textoIncluye(ficha(['Capilla Sixtina', '+'])) === 'En la misma visita: «Capilla Sixtina».', 'lo que está adentro', textoIncluye(ficha(['Capilla Sixtina', '+'])));
t(textoIncluye(ficha(['A', '+'], ['B', '+'], ['C', '='], ['D', '-'])) === 'También figura como «C». En la misma visita: «A» y «B».', 'las dos cosas; lo que no es un lugar aparte no se nombra', textoIncluye(ficha(['A', '+'], ['B', '+'], ['C', '='], ['D', '-'])));
t(textoIncluye(ficha(['D', '-'])) === '' && textoIncluye({ id: 'x', name: 'X' }) === '', 'sin nada que decir, nada');
{
  // un lugar gratis con un museo adentro que se paga: el museo ya no tiene su propia ficha con su precio, así que lo dice la del que queda
  const k = { ...ficha(['Claustro', '+'], ['Museo Diocesano', '+']), price: 0 }; k.incluye[1].aparte = true;
  t(textoIncluye(k) === 'En la misma visita: «Claustro» y «Museo Diocesano» (puede tener entrada aparte).', 'lo que puede tener su propia entrada se aclara', textoIncluye(k));
  const ap = (queda, parte) => R.entradaAparte({ cat: 'monumento', price: 0, ...queda }, { cat: 'museo', price: 8, ...parte });
  t(ap() && ap({ cat: 'parque' }) && ap({ price: null }), 'un museo con precio adentro de una iglesia, un castillo o un parque gratis', [ap(), ap({ cat: 'parque' }), ap({ price: null })]);
  t(!ap({ price: 5 }) && !ap({}, { price: 0 }) && !ap({}, { cat: 'monumento' }) && !ap({ cat: 'museo' }), 'no si el que queda ya tiene precio, si el museo es gratis, si no es un museo, o si el que queda es el museo y lo de adentro, su edificio', [ap({ price: 5 }), ap({}, { price: 0 }), ap({}, { cat: 'monumento' }), ap({ cat: 'museo' })]);
}
t(textoIncluidoEn({ incluidoEn: { id: 'k', tipo: '=' } }, 'Museo Reina Sofía') === 'Es el mismo lugar que «Museo Reina Sofía».', 'la ficha de un repetido que el viaje ya tenía dice cuál es el otro');
t(textoIncluidoEn({ incluidoEn: { id: 'k', tipo: '+' } }, 'Acrópolis') === 'Se ve en la misma visita que «Acrópolis».', 'o en qué visita está');
t(textoIncluidoEn({ incluidoEn: { id: 'k', tipo: '-' } }, 'X') === '' && textoIncluidoEn({}, 'X') === '' && textoIncluidoEn({ incluidoEn: { id: 'k', tipo: '=' } }, '') === '', 'lo demás no dice nada');

/* ---------- 8 · sugerencias: no proponer lo que ya se visita ---------- */
// misma(lugar, …lo que el viaje ya tiene)
const misma = (id, ...ya) => mismaVisita(typeof id === 'string' ? D.BY_ID[id] : id, new Set(ya), D.BY_ID);
t(misma('wd-Q3', 'wd-Q1') && misma('wd-Q3', 'wd-Q4'), 'si el viaje ya tiene el Partenón, la Acrópolis es la misma visita');
t(misma('wd-Q4', 'wd-Q3'), 'y al revés');
t(!misma('wd-Q3', 'wd-Q5') && !misma('wd-Q5', 'wd-Q3'), 'lo que no es un lugar aparte no cuenta como visitado');
t(!misma('wd-Q3', 'wd-Q2') && !misma('wd-Q2', 'wd-Q1', 'wd-Q3'), 'dos lugares distintos no son la misma visita');
t(!misma(undefined, 'wd-Q1') && !misma({ id: 'x', name: 'x' }, 'x'), 'sin lugar, o uno sin repetidos, no');
{
  // K queda · E y F son el mismo lugar con otro nombre · A y B están adentro · N no es un lugar aparte
  const l = [['E', '='], ['F', '='], ['A', '+'], ['B', '+'], ['N', '-']].map(([id, tipo]) => ({ id, name: id, tipo })), by = { K: { id: 'K', incluye: l }, ...Object.fromEntries(l.map(o => [o.id, { id: o.id, incluidoEn: { id: 'K', tipo: o.tipo } }])) };
  const m = (id, ...ya) => mismaVisita(by[id], new Set(ya), by);
  t(m('A', 'E') && m('E', 'A') && m('E', 'F') && m('K', 'F') && m('F', 'K'), 'con otro nombre en el viaje, lo de adentro ya se ve (el Museo Histórico Alemán y el Zeughaus), y al revés', [m('A', 'E'), m('E', 'A'), m('E', 'F'), m('K', 'F'), m('F', 'K')]);
  t(!m('A', 'B') && !m('N', 'K', 'E') && !m('K', 'N'), 'dos partes distintas no son la misma visita, y lo que no es un lugar aparte no cuenta', [m('A', 'B'), m('N', 'K', 'E'), m('K', 'N')]);
}

/* ---------- 9 · al armar: lo que la persona había elegido y ahora se ve en otra visita ---------- */
// Un imprescindible o un favorito de antes («Capilla Sixtina») pide la visita que lo contiene («Museos Vaticanos»). Si no, el armado pondría 30 minutos en la Capilla
// Sixtina y dejaría afuera los Museos, que es por donde se entra. Y nunca se pide dos veces el mismo lugar. (Los casos de gemelos, lo fijo, lo excluido y lo que no puede
// entrar salen de la revisión independiente del 1/1/2027: con los dos Reina Sofía elegidos, el armado seguía poniendo los dos.)
// Un grupo entero: K queda · E y F son el mismo lugar con otro nombre · A y B están adentro · N no es un lugar aparte · x no tiene nada que ver
const inc = [['E', '='], ['F', '='], ['A', '+'], ['B', '+'], ['N', '-']].map(([id, tipo]) => ({ id, name: id, tipo }));
const gr = { K: { id: 'K', name: 'K', incluye: inc }, x: { id: 'x', name: 'x' }, ...Object.fromEntries(inc.map(o => [o.id, { id: o.id, name: o.id, incluidoEn: { id: 'K', tipo: o.tipo } }])) };
// → «imprescindibles / favoritos | lo que cambió» (A>K: se ve en la visita de K · E=K: es el mismo lugar que K)
const pide = (must, favs = [], { fijos = [], excluidos = [], puede } = {}) => {
  const r = loQueSeVisita({ must, favs }, gr, { fijos: new Set(fijos), excluidos: new Set(excluidos), ...(puede ? { puede } : {}) });
  return `${r.must.join()} / ${r.favs.join()} | ${r.pasaron.map(c => c.de + (c.igual ? '=' : '>') + c.a).join()}`;
};
const da = (args, espera, que) => { const r = pide(...args); t(r === espera, que, r); };
da([['A', 'x']], 'K,x /  | A>K', 'elegir algo que está adentro es elegir la visita que lo contiene, y se sabe qué cambió para decirlo');
da([[], ['A', 'x']], ' / K,x | A>K', 'lo mismo con un favorito');
da([['A', 'K']], 'K /  | A>K', 'si había elegido los dos, es una sola visita');
da([['E', 'N', 'no-existe']], 'E,N,no-existe /  | ', 'el mismo lugar con otro nombre, lo que no es un lugar aparte y un número desconocido quedan como los eligió');
da([[]], ' /  | ', 'sin nada elegido, nada');
// los gemelos
da([[], ['K', 'E']], ' / K | E=K', 'si eligió los dos nombres del mismo lugar, se pide uno solo: el que queda');
da([[], ['E', 'K']], ' / K | E=K', 'en cualquier orden');
da([['E'], ['K']], 'K / K | E=K', 'uno imprescindible y el otro favorito: un solo lugar, imprescindible');
da([['K'], ['E']], 'K / K | E=K', 'y al revés');
da([[], ['E', 'F']], ' / E | F=E', 'con dos gemelos y sin el que queda, el primero');
da([[], ['E', 'A']], ' / E | A>E', 'con un gemelo elegido, lo de adentro se ve ahí: no se suma además el que queda');
// lo que ya está fijo (una entrada, un día que no se rehace)
da([['A'], [], { fijos: ['A'] }], 'A /  | ', 'si ya está fijo, no cambia');
da([['A'], [], { fijos: ['B'] }], 'A /  | ', 'tampoco si ya está fija otra parte de ese lugar: pedir el conjunto sería ir dos veces');
da([['A'], [], { fijos: ['K'] }], 'K /  | A>K', 'si lo fijo es el que lo contiene, ya está visto');
da([['A'], ['B'], { fijos: ['E'] }], 'E / E | A>E,B>E', 'también si lo fijo es su gemelo');
da([['K'], [], { fijos: ['E'] }], 'E /  | K=E', 'con un gemelo fijo no se pide el otro: es el mismo lugar');
da([[], ['K'], { fijos: ['E'] }], ' / E | K=E', 'ni como favorito');
da([[], ['K'], { fijos: ['A'] }], ' /  | ', 'con una parte ya fija, el conjunto como simple favorito no se suma: sería ir dos veces');
da([['K'], [], { fijos: ['A'] }], 'K /  | ', 'pero un imprescindible se respeta: lo pidió expresamente');
// lo que no va o no puede entrar
da([['A'], ['B'], { excluidos: ['K'] }], 'A / B | ', 'si el que lo contiene está excluido o quedó fuera de las fechas, se pide lo que eligió: no se pierde');
da([[], ['A'], { excluidos: ['A'] }], ' / A | ', 'algo excluido que además es favorito no trae al que lo contiene');
da([['E'], ['K'], { excluidos: ['E'] }], 'E / K | ', 'y un gemelo excluido no cuenta como elegido');
const sinK = id => id !== 'K';
da([[], ['A'], { puede: sinK }], ' / A | ', 'un favorito no pasa al que lo contiene si el armado no lo pondría (se paga y se pidió solo lo gratuito, abre a las 15): se quedaría sin ninguno de los dos');
da([['A'], [], { puede: sinK }], 'K /  | A>K', 'un imprescindible sí: el armado lo pone igual');
da([['K'], ['A'], { puede: sinK }], 'K / K | A>K', 'y un favorito que se ve en un imprescindible, también');
da([[], ['A'], { puede: id => sinK(id) && id !== 'A' }], ' / K | A>K', 'si tampoco entraba solo, da lo mismo');
da([[], ['K', 'E'], { puede: sinK }], ' / E | K=E', 'de dos gemelos elegidos va el que puede entrar');
// (Los que siguen son de la segunda revisión, también del 1/1/2027: en Roma, con solo lo gratuito, marcar «Monumento a Víctor Manuel II» como favorito hacía desaparecer el Altar de la Patria.)
const soloK = id => id === 'K';
da([[], ['E'], { puede: soloK }], ' / K | E=K', 'un gemelo favorito que no puede entrar pide el que queda, que sí puede: marcarlo no hace desaparecer el lugar');
da([[], ['E', 'F'], { puede: soloK }], ' / K | E=K,F=K', 'también con dos');
da([[], ['E'], { puede: () => false }], ' / E | ', 'si no puede ninguno, queda como lo eligió');
da([[], ['E'], { puede: soloK, excluidos: ['K'] }], ' / E | ', 'y nunca trae uno excluido');
da([['E'], [], { puede: soloK }], 'E /  | ', 'un imprescindible entra igual: se respeta el nombre que eligió');
da([['K'], ['B'], { fijos: ['A'] }], 'K / K | B>K', 'con el conjunto imprescindible, otra parte favorita se ve ahí, aunque ya haya una parte fija');
da([['K', 'B'], [], { fijos: ['A'] }], 'K /  | B>K', 'y si las dos cosas son imprescindibles, también');
da([['E'], ['B', 'K'], { fijos: ['A'] }], 'K / K | E=K,B>K', 'lo mismo si el conjunto se pidió con otro nombre');
da([['K'], ['E'], { fijos: ['A'], excluidos: ['K'] }], 'K /  | ', 'un conjunto imprescindible que quedó fuera de las fechas no cuenta: su gemelo favorito no se suma a la parte fija');
// Excluir un lugar es excluirlo con todos sus nombres: si no, al sacar el «Museo Nacional Centro de Arte Reina Sofía» aparecía el «Museo Reina Sofía»
const fuera = (ids, salvo = []) => conSusNombres(ids, gr, new Set(salvo)).sort().join();
t(fuera(['E']) === 'E,F,K' && fuera(['K']) === 'E,F,K', 'excluir un nombre excluye el lugar, con todos sus nombres', [fuera(['E']), fuera(['K'])]);
t(fuera(['A']) === 'A' && fuera(['N', 'x', 'no-existe']) === 'N,no-existe,x' && fuera([]) === '', 'excluir una parte no excluye el conjunto, y lo demás queda igual', [fuera(['A']), fuera(['N', 'x'])]);
t(fuera(['E'], ['K']) === 'E,F', 'si la persona eligió el otro nombre, excluir uno es sacar el repetido: el elegido queda', fuera(['E'], ['K']));
// Todas las combinaciones de un grupo (K queda, E es su gemelo, A y B están adentro): cada uno puede ser imprescindible, favorito, fijo, excluido y de los que el armado no pondría. Son 160.000
// y se mira lo que le llega al armado: lo que se ve (listaVisible), menos lo fijo y lo excluido, y de eso lo pedido como imprescindible o lo que puede entrar.
{
  const ids = ['K', 'E', 'A', 'B'], NOMBRES = ['K', 'E'], PARTES = ['A', 'B'], partes = Array.from({ length: 16 }, (_, m) => ids.filter((_x, i) => (m >> i) & 1));
  const g1 = [{ queda: 'K', ocultos: [{ id: 'E', tipo: '=' }, { id: 'A', tipo: '+' }, { id: 'B', tipo: '+' }], min: 0, datos: null }], i1 = inc.filter(o => ids.includes(o.id));
  const by = { K: { id: 'K', incluye: i1 }, ...Object.fromEntries(i1.map(o => [o.id, { id: o.id, incluidoEn: { id: 'K', tipo: o.tipo } }])) };
  const MAL = { 'dos nombres del mismo lugar': 0, 'el conjunto y una parte': 0, 'otro nombre de algo ya fijo': 0, 'una parte de algo ya fijo': 0, 'el conjunto con una parte ya fija, sin que sea imprescindible': 0, 'un imprescindible que se pierde': 0,
    'un favorito que podía entrar y se pierde': 0, 'un favorito que hace desaparecer el lugar': 0, 'algo excluido que vuelve': 0 };
  const ej = {}, mal = (k, o) => { MAL[k]++; ej[k] = ej[k] || o; };
  let n = 0;
  for (const must of partes) for (const favs of partes) for (const fijos of partes) for (const excl of partes) {
    if (excl.some(x => must.includes(x) || fijos.includes(x))) continue;   // lo excluido no se puede elegir como imprescindible, y lo fijo no se toca
    const F = new Set(fijos), X = new Set(conSusNombres(excl, by, new Set([...must, ...favs, ...fijos])).filter(x => !F.has(x)));
    for (const no of partes) {
      n++;
      const puede = i => !no.includes(i), r = loQueSeVisita({ must, favs }, by, { fijos: F, excluidos: X, puede });
      const C = listaVisible(['K'], g1, new Set([...fijos, ...r.must, ...r.favs]), F, true).ids.filter(i => !X.has(i) && !F.has(i) && (r.must.includes(i) || puede(i)));
      const hay = i => C.includes(i) || F.has(i), nombre = NOMBRES.some(hay), parteFija = PARTES.some(i => F.has(i)), o = { must, favs, fijos, excl, no, pide: [r.must, r.favs], entran: C };
      const nC = NOMBRES.filter(i => C.includes(i)), pC = PARTES.filter(i => C.includes(i)), fijo = NOMBRES.some(i => F.has(i));
      if (nC.length > 1) mal('dos nombres del mismo lugar', o);
      if (nC.length && pC.length) mal('el conjunto y una parte', o);
      if (nC.length && fijo) mal('otro nombre de algo ya fijo', o);
      if (pC.length && fijo) mal('una parte de algo ya fijo', o);
      if (nC.length && parteFija && !must.some(i => NOMBRES.includes(i))) mal('el conjunto con una parte ya fija, sin que sea imprescindible', o);
      if (must.some(i => !hay(i) && !nombre)) mal('un imprescindible que se pierde', o);
      if (favs.some(i => !X.has(i) && puede(i) && !hay(i) && !nombre && !(NOMBRES.includes(i) && parteFija))) mal('un favorito que podía entrar y se pierde', o);
      if (!C.length && !fijos.length && puede('K') && !X.has('K')) mal('un favorito que hace desaparecer el lugar', o);
      if (C.some(i => X.has(i)) || (excl.some(i => NOMBRES.includes(i)) && nC.length && ![...must, ...favs].some(i => NOMBRES.includes(i)))) mal('algo excluido que vuelve', o);
    }
  }
  t(n === 160000, 'se miran las 160.000 combinaciones', n);
  for (const k of Object.keys(MAL)) t(MAL[k] === 0, `en ninguna hay ${k}`, [MAL[k], ej[k]]);
}
// ¿El armado lo pondría sin que nadie lo pida? Un favorito solo pasa al que lo contiene si la respuesta es sí (o si tampoco entraba solo)
{
  const lugar = (extra = {}) => ({ id: 'wd-Q9', name: 'Museo de prueba', cat: 'museo', open: '10:00', close: '18:00', price: 12, est: '', ...extra }), torre = { id: 'eiffel', name: 'Torre', cat: 'monumento', open: '09:30', close: '23:00', price: 29 };
  const cupo = { monumento: 3, museo: 2, parque: 1, tienda: 0, paseo: 0 };
  t(entraSolo(lugar()) && entraSolo(lugar(), { cupo, tope: 30 }) && !entraSolo(undefined), 'un lugar común entra solo; uno que no existe, no');
  t(!entraSolo(lugar(), { gratis: true }) && !entraSolo(lugar({ price: 0, est: 'p' }), { gratis: true }) && entraSolo(lugar({ price: 0 }), { gratis: true }), 'con solo lo gratuito no entra lo que se paga ni lo que no se sabe; lo gratis confirmado, sí');
  t(!entraSolo(torre, { gratis: true }) && entraSolo(torre, { gratis: true, exterior: true }), 'salvo que se pueda ver por fuera y la persona lo haya aceptado');
  t(!entraSolo(lugar({ open: '15:00' })) && entraSolo(lugar({ open: '14:59' })) && entraSolo(lugar({ open: null, close: null })), 'lo que abre a las 15 o después no entra solo; sin horario, sí');
  t(!entraSolo(lugar(), { tope: 11 }) && entraSolo(lugar(), { tope: 12 }) && entraSolo(lugar(), { tope: null }) && entraSolo(lugar(), { tope: 0 }), 'ni lo que cuesta más que el tope de gasto del día');
  t(!entraSolo(lugar(), { cupo: { ...cupo, museo: 0 } }) && !entraSolo(torre, { gratis: true, exterior: true, cupo: { ...cupo, monumento: 0 } }) && !entraSolo(lugar({ cat: 'tienda' }), { cupo }), 'ni lo de un tipo que la persona puso en cero (o del que el armado no pone, como las tiendas), tampoco por fuera');
}
done();
