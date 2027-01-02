// v58.74 · Lo más importante, primero: la cuenta que usan las pruebas para mirar en qué orden quedaron los días de un viaje armado. Escrita aparte
// de la del armado (src/lib/reparto.js y autoplan.js), a propósito: si las dos dicen lo mismo, es la regla.
// El número uno de un tipo: el de mejor puesto entre los 3 primeros de la ciudad que el viaje visita (van). null si no visita ninguno de los tres.
export const numeroUno = (items, cat, van) => items.filter(i => i.cat === cat && !i.custom).slice(0, 3).map(i => i.id).find(id => van.has(id)) || null;
// atrasos(...)(g, dia): cuánto se atrasa lo más importante que lleva el grupo g si va el día `dia` de la ciudad (1 = el primero). El monumento tiene
// los 2 primeros días y el museo, los 3 primeros; el monumento va primero: un día suyo de atraso pesa más que todos los del museo.
// dias[g]: lo que quedó en cada día ([{ id }]); fuera: lo que el viaje visita en otros días que no se armaron.
export const atrasos = (items, dias, fuera = []) => {
  const van = new Set([...dias.flat().map(x => x.id), ...fuera]), mon = numeroUno(items, 'monumento', van), mus = numeroUno(items, 'museo', van);
  const lleva = (g, id) => id != null && dias[g].some(x => x.id === id);
  return (g, dia) => (lleva(g, mon) ? 1000 * Math.max(0, dia - 2) : 0) + (lleva(g, mus) ? Math.max(0, dia - 3) : 0);
};
