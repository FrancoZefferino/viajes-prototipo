// v58.2 · Calendario de fechas: abre en el mes de hoy (no 30 días después) y no deja ir a meses que ya pasaron
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const T = await import('../../src/lib/trip.js');

const HOY = '2026-12-12';
const leg = (start, end) => ({ id: 'L' + start, city: 'paris', start, end, hotel: null });

// ---- ¿en qué día se abre?
t(typeof T.calendarRef === 'function', 'existe calendarRef (el día de referencia con el que abre el calendario)');
t(T.calendarRef({ today: HOY }) === HOY, 'viaje nuevo, sin ciudades: abre en el mes de hoy (antes abría 30 días después: enero 2027)', T.calendarRef({ today: HOY }));
t(T.calendarRef({ legs: [], today: HOY }).slice(0, 7) === '2026-12', 'con la lista de ciudades vacía: diciembre 2026');
t(T.calendarRef({ legs: [leg('2027-01-19', '2027-01-25')], today: HOY }) === '2027-01-25', 'agregar otra ciudad: abre en el mes de la salida de la última ciudad (2027-01-25)');
t(T.calendarRef({ legs: [leg('2027-01-19', '2027-01-25'), leg('2027-02-26', '2027-03-02')], today: HOY }) === '2027-03-02', 'con varias ciudades, la última (2027-03-02)');
t(T.calendarRef({ legs: [leg('2026-11-01', '2026-11-05')], today: HOY }) === HOY, 'si la última ciudad ya terminó (pasado), abre en hoy, no en un mes bloqueado');
t(T.calendarRef({ s: '2027-02-10', legs: [leg('2027-02-10', '2027-02-14')], today: HOY }) === '2027-02-10', 'cambiar las fechas de una ciudad: abre en su llegada');
t(T.calendarRef({ s: '2026-11-20', legs: [leg('2026-11-20', '2026-11-24')], today: HOY }) === '2026-11-20', 'las fechas ya cargadas se ven aunque sean de un mes pasado');
t(T.calendarRef({ today: '2027-01-31' }) === '2027-01-31', 'hoy a fin de mes: abre en ese mes');
t(T.calendarRef({ today: '2026-12-31' }).slice(0, 7) === '2026-12', 'el 31 de diciembre abre en diciembre (no salta a enero)');

// ---- «Mes anterior»: solo si hay días que se puedan elegir
t(typeof T.canGoBack === 'function', 'existe canGoBack (¿se puede ir a un mes anterior?)');
t(T.canGoBack('2026-12', HOY) === false, 'en el mes de hoy no se puede ir al anterior');
t(T.canGoBack('2027-01', HOY) === true, 'en el mes siguiente sí se puede volver');
t(T.canGoBack('2026-11', HOY) === false, 'en un mes pasado (fechas viejas ya cargadas) tampoco se va más atrás');
t(T.canGoBack('2028-05', HOY) === true, 'más adelante, sí');
t(T.canGoBack('2027-01', '2026-12-31') === true, 'hoy fin de año: enero 2027 deja volver a diciembre');

done();
