// =====================================================================
// v58.59 · Caminatas 6A · REPARTO DEL CANSANCIO (definido con Franco el 27/12/2026)
// Las reglas, como funciones puras: no miran el reloj ni el viaje guardado, así que el mismo dato da siempre el mismo resultado
// (se prueban en tests/unit/reparto.test.mjs). Las usa el armado automático (src/lib/autoplan.js) al final, cuando ya eligió qué va en cada día.
//
//   · Ningún día pierde visitas: solo cambia el ORDEN de los días («está bien dejarlo lleno […] que todos estén cargados pero el día 3 sea
//     el que se camina menos»).
//   · Los días 3, 6 y 9 del viaje son los «valles»: van los que menos se caminan. Los demás van de más a menos caminados (el primer día es
//     el de más energía). Se cuenta sobre el viaje entero: en un viaje de varias ciudades el día 3 puede ser el primero de la segunda ciudad.
//   · «Cuánto se camina» es el «A pie» que muestra cada día (src/lib/caminata.js), a un decimal; si dos días caminan lo mismo, desempata
//     el tiempo de visitas y traslados.
//   · Vale «cuando se puede»: un día con entrada, con hora fija, con traslado o con lugares puestos a mano no se mueve (el armado no lo
//     ofrece para ordenar), y un lugar no va a un día en que está cerrado (`puede`).
//   · LO MÁS IMPORTANTE, PRIMERO (v58.74, definido con Franco el 02/01/2027: «Sería lo ideal que se vaya repartiendo el cansancio, pero es
//     fundamental más que nada los lugares a visitar»; la Torre Eiffel le quedaba en el sexto día y «debería ser el uno o el dos»): el día del
//     monumento número uno de la ciudad va en sus 2 primeros días y el del museo número uno, en los 3 primeros (PRIMEROS). Si ahí no se puede
//     (algo de ese día cierra, o esos días no se mueven), va al primer día que se pueda. Si no entran los dos, primero el monumento. Manda sobre
//     el cansancio; con eso fijo, lo de arriba sigue igual. «Número uno» es el primero de su tipo en nuestro catálogo, no un dato de visitas.
//     Medido el 2/1/2027 en 75 viajes (15 ciudades, 5 y 8 días, empezando lunes, martes, sábado y domingo) contra la v58.73: el monumento número
//     uno caía en los 2 primeros días en 20 y el museo número uno, en los 3 primeros en 32; ahora, los dos en los 75. El tercer día pasa de 5,1 a
//     5,4 km de promedio. Para que se pueda, también cuenta qué se eligió para cada día: ver `lejos` en autoplan.js.
//   · Si sobran días se reparte sin exagerar («en vez de 5 full, hacer 7 con un par de días más livianos. No rellenar todo»): nunca más de
//     un 40 % más de días que los necesarios (5 → 7, 7 → 9), y ningún día repartido baja de media jornada (con un 10 % de tolerancia, como
//     el máximo de caminata).
// =====================================================================
export const CADA = 3;              // cada tercer día del viaje es un valle
export const esValle = num => Number.isInteger(num) && num > 0 && num % CADA === 0;
const FATIGA = 0.25;                // cuánto más pesa el cansancio del último día común respecto del primero (el más caminado va primero)
const PESO_VALLE = 2;               // un valle pesa más que cualquier día común: ahí van los días más livianos
const PASO_VALLE = 0.01;            // …y cada valle un poco más que el anterior: el cansancio se acumula, el más liviano va al último valle
// Cuántos días tiene lo más importante (se cuenta desde el primer día en la ciudad) y cuánto pesa cada día de atraso. El monumento va primero: un
// día suyo pesa más que todos los que pueda esperar el museo. ATRASO: un día de atraso cuesta más que cualquier cansancio que se pueda ahorrar.
export const PRIMEROS = { monumento: { hasta: 2, pesa: 100 }, museo: { hasta: 3, pesa: 1 } };
const ATRASO = 5000;
export const SOBRAN_MAS = 1.4;      // cuando sobran días se usan, como mucho, un 40 % más de los necesarios (5 → 7, 7 → 9; nunca se redondea para arriba)
export const MEDIA_JORNADA = 0.5;   // …mientras ningún día armado baje de media jornada
export const TOLERANCIA = 0.1;      // …con un 10 % de tolerancia (un día de 3 h 25 min cuenta como media jornada de 3 h 45 min)

// Cuánto «pesa» un día para ordenarlo: los km a pie como se ven (a un decimal) y, para desempatar, sus minutos de visitas y traslados.
// El desempate nunca llega a valer 100 m: dos días que caminan distinto se ordenan siempre por lo que caminan.
export const cargaDe = (km, minutos = 0) => Math.round((km || 0) * 10) / 10 + Math.min(0.04, Math.max(0, minutos || 0) / 50000);

// El atraso de lo más importante: tipos = de qué tipo («monumento», «museo») lleva el número uno un día; dia = en qué día de la ciudad quedaría
// (1 = el primero). 0 = en término.
export const atrasoDe = (tipos, dia) => tipos.reduce((s, c) => s + PRIMEROS[c].pesa * Math.max(0, dia - PRIMEROS[c].hasta), 0);

// El peso de cada posición (un día del viaje, en orden de fecha). valles[i]: ¿esa posición es un valle?
export function pesosDeDias(valles) {
  const comunes = valles.filter(v => !v).length;
  let c = 0, v = 0;
  return valles.map(esV => (esV ? PESO_VALLE + PASO_VALLE * v++ : 1 + (comunes > 1 ? FATIGA * c++ / (comunes - 1) : 0)));
}

// Qué grupo de lugares va en cada día. cargas[g]: cuánto pesa el grupo g (hoy está en la posición g); valles[p]: si la posición p es un valle;
// puede(g, p): si el grupo g puede ir a la posición p (ninguno de sus lugares cierra ese día); atraso(g, p) (v58.74): cuánto se atrasa ahí lo
// más importante que lleva el grupo (atrasoDe). Devuelve orden[p] = el grupo que va en la posición p, o null si no hay ninguna forma de ubicar
// todos. Es el reparto de costo mínimo de Σ carga × peso (método húngaro, exacto y sin sorteo) entre los de menor atraso: sin restricciones, los
// más livianos quedan en los valles y el resto de mayor a menor; con restricciones, lo más parecido que se puede.
export function ordenDeDias({ cargas, valles, puede = () => true, atraso = () => 0 }) {
  const n = cargas.length;
  if (!n) return [];
  const pesos = pesosDeDias(valles), NO = 1e9;   // «no puede»: mucho más que cualquier suma de cargas (un viaje de 60 días a 30 km por día no llega a 5.000) y de atrasos (30 millones)
  const costo = (g, p) => (puede(g, p) ? cargas[g] * pesos[p] + ATRASO * atraso(g, p) : NO);
  // método húngaro (filas: grupos; columnas: posiciones), con potenciales u y v
  const u = new Array(n + 1).fill(0), v = new Array(n + 1).fill(0), fila = new Array(n + 1).fill(0), camino = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    fila[0] = i;
    let j0 = 0;
    const minv = new Array(n + 1).fill(Infinity), usado = new Array(n + 1).fill(false);
    do {
      usado[j0] = true;
      const i0 = fila[j0];
      let delta = Infinity, j1 = 0;
      for (let j = 1; j <= n; j++) {
        if (usado[j]) continue;
        const cur = costo(i0 - 1, j - 1) - u[i0] - v[j];
        if (cur < minv[j]) { minv[j] = cur; camino[j] = j0; }
        if (minv[j] < delta) { delta = minv[j]; j1 = j; }
      }
      for (let j = 0; j <= n; j++) { if (usado[j]) { u[fila[j]] += delta; v[j] -= delta; } else minv[j] -= delta; }
      j0 = j1;
    } while (fila[j0] !== 0);
    do { const j1 = camino[j0]; fila[j0] = fila[j1]; j0 = j1; } while (j0);
  }
  const orden = new Array(n);
  for (let j = 1; j <= n; j++) orden[j - 1] = fila[j] - 1;
  return orden.every((g, p) => puede(g, p)) ? orden : null;
}

// Lo mismo cuando algún grupo puede estar vacío (carga null: un día que quedó sin visitas). El vacío va al final y no ocupa un valle: se ordenan
// los grupos con visitas en las primeras posiciones. Si los cierres no lo permiten, o si así se atrasa lo más importante (v58.74), se prueba con
// todas las posiciones (el vacío queda donde haga falta); si tampoco, null. Devuelve orden[p] = el grupo que va en la posición p (los vacíos incluidos).
export function ordenConVacios({ cargas, valles, puede = () => true, atraso = () => 0 }) {
  const n = cargas.length, con = [], sin = [];
  for (let g = 0; g < n; g++) (cargas[g] == null ? sin : con).push(g);
  const a = ordenDeDias({ cargas: con.map(g => cargas[g]), valles: valles.slice(0, con.length), puede: (i, p) => puede(con[i], p), atraso: (i, p) => atraso(con[i], p) });
  const alFinal = a && [...a.map(i => con[i]), ...sin], demora = o => o.reduce((s, g, p) => s + (cargas[g] == null ? 0 : atraso(g, p)), 0);
  if (!sin.length || (alFinal && !demora(alFinal))) return alFinal;
  const b = ordenDeDias({ cargas: cargas.map(c => (c == null ? 0 : c)), valles, puede: (g, p) => cargas[g] == null || puede(g, p), atraso: (g, p) => (cargas[g] == null ? 0 : atraso(g, p)) });
  return alFinal && (!b || demora(b) >= demora(alFinal)) ? alFinal : b;
}

// ¿Hay alguna forma de ubicar a todos? puede(g, p): si el grupo g (hoy está en la posición g) puede ir a la p. Es lo que ordenDeDias contesta con null, sin la
// cuenta del cansancio: la búsqueda lo pregunta en cada paso (v58.74; ver `lejos` en autoplan.js). Arranca de cómo están hoy y solo le busca lugar al que no
// puede quedarse en el suyo; si el lugar que le sirve está ocupado, intenta correr al que lo ocupa (exacto y sin sorteo).
export function hayOrden(n, puede) {
  const quien = new Array(n).fill(-1), faltan = [];
  for (let g = 0; g < n; g++) if (puede(g, g)) quien[g] = g; else faltan.push(g);
  const ubica = (g, vista) => {
    for (let p = 0; p < n; p++) {
      if (vista[p] || !puede(g, p)) continue;
      vista[p] = true;
      if (quien[p] < 0 || ubica(quien[p], vista)) { quien[p] = g; return true; }
    }
    return false;
  };
  return faltan.every(g => ubica(g, new Array(n).fill(false)));
}

// Cuántos días se arman, COMO MUCHO, cuando sobran. necesarios: los días que hacen falta con jornadas llenas (lo que el armado ya calculaba);
// disponibles: los que hay; minutos: lo que hay para repartir (visitas y lo que esos días ya tienen ocupado); jornada: los minutos de un día
// según el ritmo. Nunca más de un 40 % más de días (4 → 5, 5 → 7, 7 → 9: el resto se descarta, no se redondea para arriba), nunca más de
// los que hay y solo mientras el promedio no baje de media jornada (si el promedio baja, algún día baja seguro). Uno o dos días necesarios
// no se reparten (1 × 1,4 y 2 × 1,4 no llegan a un día más). Es un tope: el armado prueba ese número y, si el reparto deja algún día por
// debajo del piso (pisoDeDia), prueba con un día menos, hasta volver a los necesarios.
export function topeDeDias({ necesarios, disponibles, minutos, jornada }) {
  let n = Math.min(disponibles, Math.floor(necesarios * SOBRAN_MAS + 1e-9));
  while (n > necesarios && minutos / (n * jornada) < MEDIA_JORNADA) n--;
  return Math.max(n, necesarios);
}

// Los minutos por debajo de los cuales un día repartido ya no es «media jornada» (con la tolerancia).
export const pisoDeDia = jornada => jornada * MEDIA_JORNADA * (1 - TOLERANCIA);
