// v58.74 · Lo más importante, en los primeros días: el armado de verdad, con una ciudad inventada donde hay UNA sola forma razonable de repartir
// los lugares. Así se sabe de antemano qué tiene que quedar en cada día y la prueba no depende de la velocidad de la máquina (con las ciudades
// de verdad, en tests/unit/reparto.test.mjs y tests/browser/t77.py, se comprueban reglas, nunca un itinerario).
// Salió de la primera revisión independiente de la v58.74 (2/1/2027): la hora general tardía, los días salteados, el día de salida y qué pasa
// cuando el número uno ya tiene su día.
import { t, done } from './fakeenv.mjs';
const D = await import('../../src/data/index.js');
const { autoPlan } = await import('../../src/lib/autoplan.js');
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// La ciudad: barrios a unos 6 km uno del otro (ningún día junta dos) con 3 lugares en fila, que llenan un día: 2 monumentos y 1 museo de 100
// minutos, siempre abiertos. Lo que se camina en cada barrio sale de cuánto están separados: del que menos (A) al que más (F).
// Lo más importante está a propósito en los barrios que menos se caminan: el monumento número uno en A, el segundo en C y el museo número uno en B.
// Solo por cansancio, el barrio A iría al último valle: el sexto día, como la Torre Eiffel del viaje de Franco.
const BARRIOS = 'ABCDEF', PASO = { A: 0.3, B: 0.45, C: 0.6, D: 0.75, E: 0.9, F: 1.05, V: 0.3, W: 0.3 }, VECINO = { V: ['A', 0.7], W: ['D', 1.2] }, KM = { lat: 1 / 110.57, lng: 1 / (111.32 * Math.cos(Math.PI / 4)) };
// sin: lugares que no van; dura: { id: minutos } si no son 100; cierra: { id: [días de la semana] } (0 = domingo, 1 = lunes). El barrio V es vecino de A (a 700 m) y W, de D
// (a 1,2 km): los únicos que se pueden mezclar con otro.
const ciudad = (id, barrios, { sin = [], cierra = {}, dura = {} } = {}) => {
  const lugar = (b, n, cat) => {
    const [de, lejos] = VECINO[b] || [b, 0], r = 6 + lejos, ang = BARRIOS.indexOf(de) * Math.PI / 3, x = r * Math.cos(ang) - (n - 1) * PASO[b] * Math.sin(ang), y = r * Math.sin(ang) + (n - 1) * PASO[b] * Math.cos(ang);
    return { id: `${id}-${b}${n}`, cat, name: `${cat} ${b}${n}`, wiki: null, lat: 45 + y * KM.lat, lng: 10 + x * KM.lng, open: '00:00', close: '23:59', closed: cierra[b + n] || [], visit: dura[b + n] || 100, ticket: false, price: 0, desc: '', tip: '' };
  };
  // el orden es la importancia: primero el 0 de cada barrio (A, C y los demás), después los otros monumentos; los museos, B primero
  const orden = pref => [...pref, ...barrios.filter(b => !pref.includes(b))].filter(b => barrios.includes(b));
  const mano = [...orden(['A', 'C']).map(b => lugar(b, 0, 'monumento')), ...orden(['B']).map(b => lugar(b, 1, 'museo')), ...[...barrios].reverse().map(b => lugar(b, 2, 'monumento'))].filter(x => !sin.includes(x.id.slice(id.length + 1)));
  D.registerCity(id, { mano, gen: [], walks: [] });
};
const fecha = i => new Date(Date.UTC(2027, 2, 1 + i)).toISOString().slice(0, 10);   // el 1/3/2027 es lunes
const arma = (city, days, { desde = 0, ...o } = {}) => {   // desde: qué día empieza el viaje (0 = el lunes 1/3)
  D.setCityData(city);
  const dates = [...Array(days).keys()].map(i => fecha(desde + i));
  const r = autoPlan({ slots: [], start: dates[0], dates, days, perDay: { monumento: 2, museo: 1, parque: 0, tienda: 0, excursion: 0, paseo: 0 }, pace: 'normal', hotel: null, maxMs: 2500, slack: false, center: { lat: 45, lng: 10 }, ...o });
  return dates.map((_, d) => r.assign.filter(a => a.day === d).map(a => a.id.slice(city.length + 1)).sort());
};
// el barrio de cada día («A», o «AB» si se mezclaron) y en qué día quedó un lugar (1 = el primero; 0 = no está)
const barrios = dias => dias.map(x => [...new Set(x.map(i => i[0]))].sort().join('')).join(' ');
const dia = (dias, id) => dias.findIndex(x => x.includes(id)) + 1;
const todos = (n, o) => Array.from({ length: n }, () => ({ keep: [], ...o }));

ciudad('zz-seis', [...BARRIOS]);
{
  const p = arma('zz-seis', 6);
  t(p.every(x => x.length === 3) && barrios(p).split(' ').every(b => b.length === 1), '(control) ciudad inventada, 6 días: cada día es un barrio entero', p);
  t(barrios(p) === 'F A B E D C', '6 días: el monumento número uno (barrio A) va el día 2 y el museo número uno (B), el 3; con eso fijo, lo que menos cansa', barrios(p));
  t(barrios(arma('zz-seis', 6, { slots: todos(6, { from: 540, until: 1170, general: true }) })) === 'F A B E D C', '6 días con las horas que propone el asistente (09:00 a 19:30): igual', p);
}
{
  // la persona empieza TODOS los días a las 10:00 (la hora general): ningún día es especial por eso, así que se ordenan entre sí
  const diez = { from: 600, until: 1170, general: true, desdeGeneral: true }, p = arma('zz-seis', 6, { slots: todos(6, diez) });
  t(barrios(p) === 'F A B E D C', 'con la hora general a las 10:00, lo más importante también va en los primeros días', barrios(p));
  const q = arma('zz-seis', 6, { slots: todos(6, { ...diez, from: 690 }) });
  t(barrios(q) === 'F A B E D C', '…y a las 11:30', barrios(q));
  // un día con su propia hora de empezar no se mueve, aunque los demás tengan la general
  const slots = todos(6, diez); slots[3] = { from: 780, until: 1170, general: true, keep: [] };
  const s = arma('zz-seis', 6, { slots });
  t(dia(s, 'A0') >= 1 && dia(s, 'A0') <= 2 && dia(s, 'B1') >= 1 && dia(s, 'B1') <= 3, '…y con un día que empieza a las 13:00 (hora propia), lo importante va igual en los primeros', s);
  t(s[3].length >= 1 && s[3].length <= 2, '(control) el día de las 13:00 tiene menos visitas: es el que arranca tarde, y no se movió', s);
}
{
  // se rehacen solo los días 1 y 8 del viaje: «los primeros días» son los de la ciudad, no los primeros de los que se arman
  ciudad('zz-dos', ['A', 'F']);
  t(barrios(arma('zz-dos', 2, { nums: [1, 2] })) === 'F A', '(control) dos días seguidos: el monumento número uno puede ir el 2 (el que más se camina va primero)');
  t(barrios(arma('zz-dos', 2, { nums: [1, 8] })) === 'A F', 'días 1 y 8 del viaje: el monumento número uno va el 1, no el 8');
  ciudad('zz-tres', ['A', 'E', 'F']);
  t(dia(arma('zz-tres', 3, { nums: [4, 5, 6] }), 'A0') <= 2, 'una ciudad que empieza el día 4 del viaje: se cuenta desde su primer día', arma('zz-tres', 3, { nums: [4, 5, 6] }));
}
{
  // el número uno ya tiene su día: nadie se apura por él. El segundo (C0) va donde le toca por cansancio; si el número uno no está en el viaje, se apura.
  const A0 = 'zz-seis-A0', ver = p => [barrios(p), dia(p, 'C0')];
  const sinEl = arma('zz-seis', 6, { exclude: [A0] }), ya = arma('zz-seis', 6, { exclude: [A0], yaVisita: [A0] });
  t(dia(sinEl, 'C0') >= 1 && dia(sinEl, 'C0') <= 2, 'la persona sacó el monumento número uno: el segundo pasa a ser el primero y va el día 1 o el 2', ver(sinEl));
  t(dia(ya, 'C0') === 5, '…pero si el viaje lo visita en otro día que no se arma ahora, el segundo no se apura: va el 5, donde le toca por cansancio', ver(ya));
  const con = arma('zz-seis', 6, { tickets: [{ placeId: A0, date: fecha(4), time: '10:00' }] });
  t(dia(con, 'A0') === 5 && barrios(con) === 'F E B D A C', 'con entrada para el día 5 queda el 5 y el segundo no se apura: va el 6, donde le toca (el museo número uno, el 3)', barrios(con));
  const slots = todos(6, { from: 540, until: 1170, general: true }); slots[4] = { ...slots[4], keep: [A0] };
  const queda = arma('zz-seis', 6, { slots });
  t(dia(queda, 'C0') === 6, '…y lo mismo si está en un día que se completa (el 5): el segundo va el 6, donde le toca', ver(queda));
}
{
  // EL DÍA DE SALIDA no se mueve (hay que irse a las 14:00) y entran dos visitas. El barrio A tiene solo dos lugares: el armado lo ponía justo ahí, el
  // último día, y como ese día no se mueve, el monumento número uno quedaba para el final. Ahora prefiere otro día.
  ciudad('zz-salida', ['A', 'C', 'D', 'E'], { sin: ['A2'] });
  const slots = n => { const s = todos(n, { from: 540, until: 1170, general: true }); s[n - 1] = { from: 540, until: 840, keep: [] }; return s; };
  const p = arma('zz-salida', 4, { slots: slots(4) });
  t(dia(p, 'A0') >= 1 && dia(p, 'A0') <= 2, 'con salida a las 14:00 del día 4, el monumento número uno no queda para el último día', p);
  t(p[3].length >= 1 && p[3].length <= 2 && p.flat().length >= 10, '…el día de salida igual se aprovecha y no se pierden visitas por eso', p);
  // y si se va el día 2 no hay ningún apuro: el 2 es de los primeros
  ciudad('zz-corta', ['A', 'F'], { sin: ['A2'] });
  t(barrios(arma('zz-corta', 2, { slots: slots(2) })) === 'F A', 'con salida el día 2, puede ir ese día (es de los primeros)');
}
{
  // LOS DOS PRIMEROS DÍAS YA ESTÁN LLENOS (segunda revisión, 2/1/2027): uno se completa con sus tres visitas y el otro tiene tres entradas. El monumento número uno
  // no entra en ninguno de los dos: tiene que ir el tercero, el primer día que se puede, y no el sexto, que es el de salida y después no se mueve.
  ciudad('zz-llenos', ['A', 'B', 'C', 'D', 'E', 'F'], { sin: ['A2'] });
  const s = todos(6, { from: 540, until: 1170, general: true }); s[0] = { ...s[0], keep: ['zz-llenos-B0', 'zz-llenos-B1', 'zz-llenos-B2'] }; s[5] = { from: 540, until: 840, keep: [] };
  const tickets = ['F0', 'F1', 'F2'].map((id, i) => ({ placeId: 'zz-llenos-' + id, date: fecha(1), time: ['09:30', '12:30', '15:30'][i] })), p = arma('zz-llenos', 6, { slots: s, tickets });
  t(igual(p[1], ['F0', 'F1', 'F2']) && p[0].length === 0, '(control) el primer día es el que se completa (no devuelve nada nuevo) y el segundo, el de las tres entradas', p);
  t(dia(p, 'A0') === 3, 'con los dos primeros días llenos, el monumento número uno va el tercero (el primero que se puede) y no el de salida', p);
  // …y cada día de atraso cuenta: con los dos primeros llenos (lunes y martes) y algo de su barrio que cierra miércoles y jueves, no da lo mismo el miércoles que el viernes
  ciudad('zz-atraso', ['A', 'V', 'D', 'B', 'F'], { cierra: { A1: [3, 4] } });
  const lleno = b => ({ from: 540, until: 1170, general: true, keep: [0, 1, 2].map(n => `zz-atraso-${b}${n}`) }), libre = { from: 540, until: 1170, general: true, keep: [] }, r = arma('zz-atraso', 5, { slots: [lleno('B'), lleno('F'), libre, libre, libre] });
  t(r.flat().length === 9 && dia(r, 'A0') === 3, '…y va el tercero aunque algo de su mismo barrio cierre ese día y el siguiente (se separan)', r);
  // y si no hay ningún día de los que se mueven donde entre antes, el de salida está bien: no se queda afuera
  const s2 = [s[0], { ...s[0], keep: ['zz-llenos-F0', 'zz-llenos-F1', 'zz-llenos-F2'] }, s[5]], q = arma('zz-llenos', 3, { slots: s2 });
  t(dia(q, 'A0') === 3, '…y si el único lugar que queda es el día de salida, va ahí: nunca queda afuera por esto', q);
}
{
  // UNA ENTRADA AL LADO, TARDE. Hay entrada para A1, del mismo barrio que el monumento número uno, el quinto día. Ese día no se mueve: si la búsqueda junta todo el
  // barrio con la entrada, el monumento queda quinto.
  const p = arma('zz-seis', 6, { tickets: [{ placeId: 'zz-seis-A1', date: fecha(4), time: '10:00' }] });
  t(dia(p, 'A1') === 5, '(control) la entrada queda en su fecha, el quinto día', p);
  t(dia(p, 'A0') >= 1 && dia(p, 'A0') <= 2, 'con una entrada en su mismo barrio para el quinto día, el monumento número uno va igual el 1 o el 2', p);
}
{
  // SI NO ENTRAN LOS DOS, PRIMERO EL MONUMENTO. Cuatro días: los dos primeros llenos, el tercero libre y el cuarto, el de salida (hasta las 14:00). El monumento y el museo
  // número uno llevan casi 4 horas cada uno: cualquiera de los dos entra en cualquiera de los dos días que quedan, pero no juntos. Por recorrido conviene el museo el
  // tercero, con el otro lugar de su barrio, y el monumento, que está solo en el suyo, el de salida.
  ciudad('zz-uno', ['A', 'B', 'C', 'F'], { sin: ['A1', 'A2', 'B2'], dura: { A0: 222, B1: 225 } });
  const lleno = b => ({ from: 540, until: 1170, general: true, keep: [0, 1, 2].map(n => `zz-uno-${b}${n}`) });
  const p = arma('zz-uno', 4, { slots: [lleno('C'), lleno('F'), { from: 540, until: 1170, general: true, keep: [] }, { from: 540, until: 840, keep: [] }] });
  t(p.flat().length === 3 && dia(p, 'B1') >= 3, '(control) entran los tres lugares que quedaban, y el museo número uno también', p);
  t(dia(p, 'A0') === 3, 'si en el primer día posible no entran los dos, va el monumento (y no el museo, aunque se camine menos)', p);
}
{
  // LOS CIERRES DE LO QUE COMPARTE SU DÍA. El monumento número uno está siempre abierto, pero el museo de al lado cierra el lunes y el otro monumento, el martes:
  // si van los tres juntos, ese día no puede ser ni el 1 (lunes) ni el 2 (martes). Pasaba con la Puerta de Brandeburgo (Berlín, 8 días, medido el 2/1/2027).
  // El barrio V está al lado y siempre abierto: alcanza con cambiar una visita por otra.
  ciudad('zz-cierres', ['A', 'V', 'F'], { cierra: { A1: [1], A2: [2] } });
  const p = arma('zz-cierres', 3);
  t(p.every(x => x.length === 3), '(control) ciudad con cierres, 3 días desde un lunes: entran los nueve lugares', p);
  t(dia(p, 'A0') >= 1 && dia(p, 'A0') <= 2, 'el monumento número uno no queda con un lugar que cierra el lunes y otro que cierra el martes: va el día 1 o el 2', p);
  // si el que cierra es él, no hay nada que acomodar: el primer día que se pueda
  ciudad('zz-cerrado', ['A', 'V', 'F'], { cierra: { A0: [1, 2] } });
  t(dia(arma('zz-cerrado', 3), 'A0') === 3, '…y si el que cierra lunes y martes es el número uno, va el miércoles');
}
{
  // LOS DOS A LA VEZ. Viaje de sábado a martes. En D y en W (vecinos) hay algo que cierra el martes: si quedan separados, el martes —el cuarto día— solo puede
  // ser del monumento o del museo número uno, y uno de los dos se atrasa. Cada uno por su cuenta llegaba bien: hay que mirarlos juntos. Alcanza con juntar en
  // un mismo día los dos que cierran. Pasaba con la Accademia (Venecia, 5 días desde un sábado, medido el 2/1/2027).
  ciudad('zz-juntos', ['A', 'B', 'D', 'W'], { cierra: { D0: [2], W0: [2] } });
  const p = arma('zz-juntos', 4, { desde: 5 });
  t(p.every(x => x.length === 3), '(control) ciudad con cierres, 4 días desde un sábado: entran los doce lugares', p);
  t(dia(p, 'A0') >= 1 && dia(p, 'A0') <= 2 && dia(p, 'B1') >= 1 && dia(p, 'B1') <= 3, 'el martes no queda como el único día posible para uno de los dos: el monumento va el 1 o el 2 y el museo, el 1, el 2 o el 3', p);
  // y si no hay forma de que entren los dos (viaje de domingo a miércoles; el lunes y el martes, todo lo demás cierra), primero el monumento
  ciudad('zz-primero', ['A', 'B', 'D', 'W'], { cierra: Object.fromEntries(['D', 'W'].flatMap(b => [0, 1, 2].map(n => [b + n, [0, 1]]))) });
  const q = arma('zz-primero', 4, { desde: 6 });
  t(q.flat().length === 12 && dia(q, 'A0') >= 1 && dia(q, 'A0') <= 2 && dia(q, 'B1') >= 1 && dia(q, 'B1') <= 2, '(control) domingo y lunes solo abren el monumento y el museo: van ahí los dos', q);
}
done();
