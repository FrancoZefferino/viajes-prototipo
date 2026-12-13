// De dónde salen y de cuándo son los horarios y los precios de cada ciudad (v58.6, incidencias B09 y 98 de la auditoría de la v58.4).
//
// FUENTES: el día en que se bajaron los datos abiertos (Wikidata y OpenStreetMap) con scripts/importador. Es el mismo para toda la ciudad
// porque se bajó de una sola vez; si se vuelve a bajar una ciudad, se cambia su fecha acá (y una prueba avisa si falta alguna).
// Lo escrito a mano en el código no tiene fecha ni fuente verificadas: la app lo dice («cargado a mano, sin verificar»).
//
// VERIFICADO: lo que alguien comprobó a mano contra la fuente oficial, lugar por lugar. Pisa a lo anterior y trae su propia fuente y fecha:
//   'wd-Q123': { fuente: 'Web oficial del museo', fecha: '2026-12-20', horario: true, precio: true }
// (horario y precio son independientes: se marca solo lo que se verificó). Hoy está vacío.

const origen = 'Wikidata y OpenStreetMap';
const dia = (fecha, ids) => Object.fromEntries(ids.split(' ').map(id => [id, { fecha, origen }]));

export const FUENTES = {
  ...dia('2026-12-11', 'barcelona berlin lisboa madrid milan munich niza paris praga roma salzburgo venecia viena'),
  ...dia('2026-12-12', 'amsterdam atenas bergen bolonia brujas bruselas bucarest budapest burdeos colonia copenhague cracovia dublin dubrovnik edimburgo estambul estocolmo estrasburgo florencia gante gdansk granada hamburgo helsinki innsbruck kotor lavaleta liubliana londres lucerna lyon malaga marsella napoles oporto oslo palermo reikiavik riga sansebastian sarajevo sevilla siena split tallin valencia varsovia verona vilna zurich'),
};

export const VERIFICADO = {};
