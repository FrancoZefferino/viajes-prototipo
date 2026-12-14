// Etapa 1 del catálogo · «Ver [ciudad] como destino»: la excursión que también es una ciudad (Toledo desde Madrid, Sintra desde Lisboa…) conserva su id
// y su ficha ofrece abrir la ciudad nueva como destino de un viaje. Los datos del enlace salen de DESTINO_DE_EXCURSION (data/cities.js).
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
import { CITIES, DESTINO_DE_EXCURSION, destinoDeExcursion } from '../../src/data/cities.js';
import { BY_ID } from '../../src/data/index.js';

const pares = Object.entries(DESTINO_DE_EXCURSION);
t(pares.length === 6 && ['m-toledo', 'm-segovia', 'b-girona', 'li-sintra', 'be-dresde', 'vi-bratislava'].every(e => DESTINO_DE_EXCURSION[e]), 'destino: las 6 excursiones de la etapa 1 que también son ciudad tienen su enlace', pares.map(p => p[0]));
t(pares.every(([exc]) => BY_ID[exc] && BY_ID[exc].cat === 'excursion'), 'destino: cada enlace sale de una excursión que existe (el id de la excursión no cambió)', pares.filter(([e]) => !BY_ID[e] || BY_ID[e].cat !== 'excursion').map(p => p[0]));
t(pares.every(([, id]) => CITIES.some(c => c.id === id && c.ready)), 'destino: y lleva a una ciudad que está lista', pares.filter(([, id]) => !CITIES.some(c => c.id === id && c.ready)));
t(pares.every(([exc, id]) => BY_ID[exc].name === CITIES.find(c => c.id === id).name), 'destino: la excursión y la ciudad tienen el mismo nombre (no hay un cruce de datos)', pares.filter(([exc, id]) => BY_ID[exc].name !== CITIES.find(c => c.id === id).name));
t(pares.every(([exc, id]) => BY_ID[exc].city !== id), 'destino: la excursión sigue siendo de la otra ciudad (se suma la ciudad, no se reemplaza nada)', pares.filter(([exc, id]) => BY_ID[exc].city === id));
const d = destinoDeExcursion('m-toledo');
t(d && d.id === 'toledo' && d.ready, 'destino: destinoDeExcursion(\'m-toledo\') devuelve la ciudad Toledo', d && d.id);
t(destinoDeExcursion('m-escorial') === null && destinoDeExcursion('nada') === null && destinoDeExcursion(undefined) === null, 'destino: una excursión sin ciudad propia (o un id que no existe) no tiene enlace');
done();
