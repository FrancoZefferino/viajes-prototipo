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
//   · Si sobran días se reparte sin exagerar («en vez de 5 full, hacer 7 con un par de días más livianos. No rellenar todo»): hasta un 40 % más
//     de días que los necesarios, y ningún día repartido baja de media jornada (con un 10 % de tolerancia, como el máximo de caminata).
// =====================================================================
export const CADA = 3;              // cada tercer día del viaje es un valle
export const esValle = num => Number.isInteger(num) && num > 0 && num % CADA === 0;
const FATIGA = 0.25;                // cuánto más pesa el cansancio del último día común respecto del primero (el más caminado va primero)
const PESO_VALLE = 2;               // un valle pesa más que cualquier día común: ahí van los días más livianos
const PASO_VALLE = 0.01;            // …y cada valle un poco más que el anterior: el cansancio se acumula, el más liviano va al último valle
export const SOBRAN_MAS = 1.4;      // cuando sobran días se usan hasta un 40 % más de los necesarios (5 → 7)
export const MEDIA_JORNADA = 0.5;   // …mientras ningún día armado baje de media jornada
export const TOLERANCIA = 0.1;      // …con un 10 % de tolerancia (un día de 3 h 25 min cuenta como media jornada de 3 h 45 min)

// Cuánto «pesa» un día para ordenarlo: los km a pie como se ven (a un decimal) y, para desempatar, sus minutos de visitas y traslados.
// El desempate nunca llega a valer 100 m: dos días que caminan distinto se ordenan siempre por lo que caminan.
export const cargaDe = (km, minutos = 0) => Math.round((km || 0) * 10) / 10 + Math.min(0.04, Math.max(0, minutos || 0) / 50000);

// El peso de cada posición (un día del viaje, en orden de fecha). valles[i]: ¿esa posición es un valle?
export function pesosDeDias(valles) {
  const comunes = valles.filter(v => !v).length;
  let c = 0, v = 0;
  return valles.map(esV => (esV ? PESO_VALLE + PASO_VALLE * v++ : 1 + (comunes > 1 ? FATIGA * c++ / (comunes - 1) : 0)));
}

// Qué grupo de lugares va en cada día. cargas[g]: cuánto pesa el grupo g (hoy está en la posición g); valles[p]: si la posición p es un valle;
// puede(g, p): si el grupo g puede ir a la posición p (ninguno de sus lugares cierra ese día). Devuelve orden[p] = el grupo que va en la
// posición p, o null si no hay ninguna forma de ubicar todos. Es el reparto de costo mínimo de Σ carga × peso (método húngaro, exacto y sin
// sorteo): sin restricciones, los más livianos quedan en los valles y el resto de mayor a menor; con restricciones, lo más parecido que se puede.
export function ordenDeDias({ cargas, valles, puede = () => true }) {
  const n = cargas.length;
  if (!n) return [];
  const pesos = pesosDeDias(valles), NO = 1e6;   // «no puede»: mucho más que cualquier suma de cargas (un viaje de 60 días a 30 km por día no llega a 5.000)
  const costo = (g, p) => (puede(g, p) ? cargas[g] * pesos[p] : NO);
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

// Cuántos días se arman, COMO MUCHO, cuando sobran. necesarios: los días que hacen falta con jornadas llenas (lo que el armado ya calculaba);
// disponibles: los que hay; minutos: lo que hay para repartir (visitas y lo que esos días ya tienen ocupado); jornada: los minutos de un día
// según el ritmo. Hasta un 40 % más de días, nunca más de los que hay y solo mientras el promedio no baje de media jornada (si el promedio
// baja, algún día baja seguro). Un pueblo de un día sigue siendo de un día (1 × 1,4 redondea a 1). Es un tope: el armado prueba ese número
// y, si el reparto deja algún día por debajo del piso (pisoDeDia), prueba con un día menos, hasta volver a los necesarios.
export function topeDeDias({ necesarios, disponibles, minutos, jornada }) {
  let n = Math.min(disponibles, Math.round(necesarios * SOBRAN_MAS));
  while (n > necesarios && minutos / (n * jornada) < MEDIA_JORNADA) n--;
  return Math.max(n, necesarios);
}

// Los minutos por debajo de los cuales un día repartido ya no es «media jornada» (con la tolerancia).
export const pisoDeDia = jornada => jornada * MEDIA_JORNADA * (1 - TOLERANCIA);
