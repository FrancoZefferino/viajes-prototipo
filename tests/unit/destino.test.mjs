// Etapas 1 a 4 del catálogo · «Ver [ciudad] como destino»: la excursión que también es una ciudad (Toledo desde Madrid, Sintra desde Lisboa…) conserva su id
// y su ficha ofrece abrir la ciudad nueva como destino de un viaje. Los datos del enlace salen de DESTINO_DE_EXCURSION (data/cities.js).
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
import { CITIES, DESTINO_DE_EXCURSION, destinoDeExcursion } from '../../src/data/cities.js';
import { BY_ID } from '../../src/data/index.js';

const pares = Object.entries(DESTINO_DE_EXCURSION);
t(pares.length === 14 && ['m-toledo', 'm-segovia', 'b-girona', 'li-sintra', 'be-dresde', 'vi-bratislava', 'v-padua', 'li-evora', 'li-cascais', 'l-windsor', 'be-potsdam', 'vi-melk', 'p-kutna', 'p-krumlov'].every(e => DESTINO_DE_EXCURSION[e]), 'destino: las 14 excursiones que también son ciudad (6 de la etapa 1, Padua, Évora y Cascais de la etapa 2, Windsor, Potsdam y Melk de la etapa 3 y Kutná Hora y Český Krumlov de la etapa 4) tienen su enlace', pares.map(p => p[0]));
t(pares.every(([exc]) => BY_ID[exc] && BY_ID[exc].cat === 'excursion'), 'destino: cada enlace sale de una excursión que existe (el id de la excursión no cambió)', pares.filter(([e]) => !BY_ID[e] || BY_ID[e].cat !== 'excursion').map(p => p[0]));
t(pares.every(([, id]) => CITIES.some(c => c.id === id && c.ready)), 'destino: y lleva a una ciudad que está lista', pares.filter(([, id]) => !CITIES.some(c => c.id === id && c.ready)));
const mismoNombre = (exc, id) => { const n = CITIES.find(c => c.id === id).name, x = BY_ID[exc].name; return x === n || x.startsWith(n + ' ') || (' ' + x + ' ').includes(' ' + n + ' '); };   // «Cascais y la costa», «Castillo de Windsor» y «Abadía de Melk y el valle del Wachau» llevan el nombre de la ciudad
t(pares.every(([exc, id]) => mismoNombre(exc, id)), 'destino: la excursión y la ciudad tienen el mismo nombre, o la excursión lo lleva como palabra (no hay un cruce de datos)', pares.filter(([exc, id]) => !mismoNombre(exc, id)));
t(pares.every(([exc, id]) => BY_ID[exc].city !== id), 'destino: la excursión sigue siendo de la otra ciudad (se suma la ciudad, no se reemplaza nada)', pares.filter(([exc, id]) => BY_ID[exc].city === id));
const d = destinoDeExcursion('m-toledo');
t(d && d.id === 'toledo' && d.ready, 'destino: destinoDeExcursion(\'m-toledo\') devuelve la ciudad Toledo', d && d.id);
t(['v-padua', 'li-evora', 'li-cascais'].every((e, i) => { const x = destinoDeExcursion(e); return x && x.id === ['padua', 'evora', 'cascais'][i] && x.ready; }), 'destino: Padua (desde Venecia), Évora y Cascais (desde Lisboa) llevan a su ciudad');
t(['l-windsor', 'be-potsdam', 'vi-melk'].every((e, i) => { const x = destinoDeExcursion(e); return x && x.id === ['windsor', 'potsdam', 'melk'][i] && x.ready; }), 'destino: Windsor (desde Londres), Potsdam (desde Berlín) y Melk (desde Viena) llevan a su ciudad');
t(['p-kutna', 'p-krumlov'].every((e, i) => { const x = destinoDeExcursion(e); return x && x.id === ['kutnahora', 'ceskykrumlov'][i] && x.ready; }), 'destino: Kutná Hora y Český Krumlov (desde Praga) llevan a su ciudad', ['p-kutna', 'p-krumlov'].map(e => (destinoDeExcursion(e) || {}).id));
t(destinoDeExcursion('m-escorial') === null && destinoDeExcursion('nada') === null && destinoDeExcursion(undefined) === null, 'destino: una excursión sin ciudad propia (o un id que no existe) no tiene enlace');
done();
