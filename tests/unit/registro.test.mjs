// v58.8 · Registro de ciudades: los datos de una ciudad se registran cuando hacen falta (antes estaban todos metidos dentro de data/index.js).
import { t, done } from './fakeenv.mjs';
import { readFileSync } from 'node:fs';
import * as D from '../../src/data/index.js';
import { rawOf, readyIds, cargarTodo } from '../../scripts/ciudades-fuente.mjs';
import { CAT } from '../support/catalogo.mjs';
import { repetidosDe } from '../../scripts/repetidos/lista.mjs';

const HASH = JSON.parse(readFileSync(new URL('./fixtures/items-hash-0B.json', import.meta.url), 'utf8'));
// v58.69: lo publicado sigue completo (cityAll), pero los lugares repetidos no se ofrecen: la lista de la ciudad (cityItems, ITEMS) tiene esos menos
const ocultos = id => repetidosDe(id).reduce((n, [, g]) => n + Object.values(g).flat().length, 0), ofrece = id => HASH[id].n - ocultos(id);
const mi = (id, city) => ({ id, city, cat: 'parque', name: 'Mi parque', lat: 40.4, lng: -3.7 });

// 1 · al empezar no hay ninguna ciudad cargada
t(D.loadedIds().length === 0 && !D.isLoaded('paris'), 'al empezar no hay ninguna ciudad cargada');
t(D.cityItems('paris').length === 0 && D.ITEMS.length === 0 && D.CITY_ID === null, 'sin ciudades cargadas: no hay lugares ni ciudad actual');
D.setCityData('kotor');
t(D.CITY_ID === null && D.ITEMS.length === 0, 'elegir una ciudad que no está cargada no inventa datos (ni cae en otra)');
t(D.registerMyPlace(mi('uaaa', 'madrid')) === null && !D.BY_ID.uaaa, 'un lugar propio de una ciudad sin cargar no se registra');

// 2 · registrar una ciudad
const crudo = await rawOf('paris');
t(D.registerCity('paris', crudo) === true && D.isLoaded('paris') && D.loadedIds().join() === 'paris', 'registrar París la deja cargada');
t(D.cityAll('paris').length === HASH.paris.n && D.cityAll('paris').every(i => D.BY_ID[i.id] && D.BY_ID[i.id].city === 'paris') && D.BY_ID['w-sena'], 'sus lugares y caminatas quedan en BY_ID, cada uno con su ciudad', D.cityAll('paris').length);
t(ocultos('paris') === 7 && D.cityItems('paris').length === ofrece('paris'), 'y se ofrecen todos menos los 7 repetidos (v58.69)', [ocultos('paris'), D.cityItems('paris').length, HASH.paris.n]);
const antes = D.BY_ID['w-sena'];
t(D.registerCity('paris', crudo) === false && D.BY_ID['w-sena'] === antes && D.cityItems('paris').length === ofrece('paris') && D.cityAll('paris').length === HASH.paris.n, 'registrarla otra vez no hace nada ni duplica');

// 3 · la ciudad actual
D.setCityData('paris');
const arreglo = D.ITEMS;
t(D.CITY_ID === 'paris' && D.ITEMS.length === ofrece('paris'), 'setCityData(paris) llena los lugares de la ciudad actual');
D.setCityData('kotor');
t(D.CITY_ID === 'paris' && D.ITEMS === arreglo && D.ITEMS.length === ofrece('paris'), 'una ciudad desconocida o sin cargar cae en París si está cargada, y ITEMS sigue siendo el mismo arreglo');

// 4 · lugares propios
D.registerCity('madrid', await rawOf('madrid'));
const mp = D.registerMyPlace(mi('uaaa', 'madrid'));
t(mp && mp.mine && mp.city === 'madrid' && D.BY_ID.uaaa === mp && D.cityItems('madrid').length === ofrece('madrid') + 1, 'con la ciudad cargada, un lugar propio se registra');
D.unregisterMyPlace('uaaa');
t(!D.BY_ID.uaaa && D.cityItems('madrid').length === ofrece('madrid'), 'y se saca sin tocar lo demás');

// 5 · todas
await cargarTodo();
const ids = readyIds();
t(ids.length === CAT.ciudades && D.loadedIds().length === CAT.ciudades && ids.every(D.isLoaded), `cargarTodo() deja las ${CAT.ciudades} ciudades cargadas`, [ids.length, D.loadedIds().length]);
t(D.CITY_ID === 'paris' && D.ITEMS.length === ofrece('paris'), 'y la ciudad actual es París, como siempre');
// Viena tiene 3 más que en la v58.7: el Rathauspark, el Burggarten y la pista Wiener Eistraum (pedido de Franco del 14/12/2026, dentro de la etapa 1). Las demás de la v58.7, los mismos.
// Desde la v58.21, siete ciudades de la v58.7 tienen además sus paseos a pie generados (src/data/paseos/): Oslo 4, Florencia 4, Budapest 3, Atenas 3, Sevilla 3, Oporto 3 y Dubrovnik 2.
// Desde la v58.23 se suman Ámsterdam 4 y Estambul 5.
// Desde la v58.24 se suman Salzburgo 3 e Innsbruck 2 (Graz, Linz, Melk y Zell am See no son de la v58.7: sus paseos los declara tests/unit/fixtures/etapa-8.json).
// Desde la v58.25 se suman Milán 3, Nápoles 3, Bolonia 2, Verona 2, Palermo 2 y Siena 2 (las demás ciudades de Italia no son de la v58.7: sus paseos los declara tests/unit/fixtures/etapa-9.json;
// Venecia conserva sus 5 paseos de siempre, ahora generados, y no suma ninguno).
// Desde la v58.26 se suman Granada 2, Valencia 3, San Sebastián 2 y Málaga 2 (las otras 15 ciudades de España no son de la v58.7: sus paseos los declara tests/unit/fixtures/etapa-10.json;
// Madrid y Barcelona siguen con sus 6 paseos escritos a mano cada una y no suman ninguno).
// Desde la v58.27 se suman Niza 2, Estrasburgo 2, Lyon 2, Burdeos 2 y Marsella 3 (las otras 14 ciudades de Francia no son de la v58.7: sus paseos los declara tests/unit/fixtures/etapa-11.json).
// Desde la v58.28 se suman Hamburgo 2 y Colonia 2 (las otras 18 ciudades de Alemania no son de la v58.7: sus paseos los declara tests/unit/fixtures/etapa-12.json;
// Berlín y Múnich siguen con sus paseos escritos a mano, sin cambios, y no suman ninguno).
// Desde la v58.29 se suman Zúrich 3 y Lucerna 2 (las otras 11 ciudades de Suiza no son de la v58.7: sus paseos los declara tests/unit/fixtures/etapa-13.json).
// La v58.30 (Países Bajos) no suma ninguna ciudad de la v58.7: los paseos de sus 5 ciudades los declara tests/unit/fixtures/etapa-14.json.
// Desde la v58.31 se suman Brujas 2, Bruselas 2 y Gante 3 (Amberes y Lovaina no son de la v58.7: sus paseos los declara tests/unit/fixtures/etapa-15.json).
// La v58.32 (Portugal) no suma ninguna ciudad de la v58.7: los paseos de sus 6 ciudades los declara tests/unit/fixtures/etapa-16.json.
// Desde la v58.61 Innsbruck tiene uno más: la Nordkettenbahn («Top of Innsbruck», pedido de Franco del 29/12/2026; lo declara tests/unit/fixtures/etapa-24.json).
const MAS = { viena: 3, oslo: 4, florencia: 4, budapest: 3, atenas: 3, sevilla: 3, oporto: 3, dubrovnik: 2, amsterdam: 4, estambul: 5, salzburgo: 3, innsbruck: 3, milan: 3, napoles: 3, bolonia: 2, verona: 2, palermo: 2, siena: 2, granada: 2, valencia: 3, sansebastian: 2, malaga: 2, niza: 2, estrasburgo: 2, lyon: 2, burdeos: 2, marsella: 3, hamburgo: 2, colonia: 2, zurich: 3, lucerna: 2, brujas: 2, bruselas: 2, gante: 3, edimburgo: 3, copenhague: 3, estocolmo: 3, bergen: 3, helsinki: 3, reikiavik: 2, tallin: 2, riga: 2, vilna: 2, dublin: 2, cracovia: 2, varsovia: 2, gdansk: 1, split: 2, liubliana: 2, sarajevo: 1, kotor: 1, bucarest: 2, lavaleta: 2 };
t(ids.filter(id => HASH[id]).every(id => D.cityAll(id).length === HASH[id].n + (MAS[id] || 0) && D.cityItems(id).length === D.cityAll(id).length - ocultos(id)), 'cada ciudad de la v58.7 tiene la cantidad de lugares de la v58.7 (Viena, tres más por el pedido del 14/12; y los paseos a pie generados de la v58.21 en siete ciudades, de la v58.23 en dos, de la v58.24 en dos, de la v58.25 en seis, de la v58.26 en cuatro, de la v58.27 en cinco, de la v58.28 en dos, de la v58.29 en dos, de la v58.31 en tres, de la v58.41 en una y de la v58.43 en ocho y de la v58.46 en diez)', ids.filter(id => HASH[id] && D.cityItems(id).length !== HASH[id].n + (MAS[id] || 0)));
// (cada una con su mínimo declarado en el importador si es menor: los pueblos más chicos de la etapa 2, como Giethoorn, tienen pocos lugares con nombre y datos)
// v58.69: el mínimo es de lo que trae el importador (cityAll). Sin los repetidos, San Gimignano ofrece 13 y Füssen 14; ninguna ofrece menos de 5.
const { CIUDADES: CONF_CIUDADES } = await import('../../scripts/importador/ciudades.mjs');
const pisoNueva = id => Math.min(16, (CONF_CIUDADES.find(c => c.id === id) || {}).minimo || 16);
t(ids.filter(id => !HASH[id]).length === CAT.ciudades - Object.keys(HASH).length && ids.filter(id => !HASH[id]).every(id => D.cityAll(id).length >= pisoNueva(id) && pisoNueva(id) >= 5 && D.cityItems(id).length >= 5), 'y las que se sumaron después también tienen sus lugares (al menos 16 cada una, o su mínimo declarado si es menor, nunca menos de 5)', ids.filter(id => !HASH[id] && (D.cityAll(id).length < pisoNueva(id) || D.cityItems(id).length < 5)));
D.setCityData('roma');
t(D.CITY_ID === 'roma' && D.ITEMS === arreglo && D.ITEMS.length === ofrece('roma') && D.ITEMS.every(i => i.city === 'roma'), 'cambiar de ciudad actual reemplaza el contenido de ITEMS en el mismo arreglo');
done();
