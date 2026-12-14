// v56 · Cantidad de personas de una entrada (incidencia 45 de la auditoría): el campo del formulario tiene min=1 y max=20, pero
// escribiendo a mano se podía guardar 2,7 personas, -3 o 999 (y el presupuesto dividía el precio por ese número).
// Ahora siempre queda un número entero de 1 a 20.
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const U = await import('../../src/lib/utils.js');
const q = v => { try { return typeof U.clampQty === 'function' ? U.clampQty(v) : 'sin función'; } catch (e) { return 'error: ' + e.message; } };

t(U.MAX_QTY === 20, '45: el máximo de personas es 20 (el mismo del campo del formulario)', U.MAX_QTY);
for (const [entrada, quiero, nota] of [['1', 1, ''], ['2', 2, ''], ['5', 5, ''], ['20', 20, 'el máximo entra'], [3, 3, 'un número'], ['  4  ', 4, 'con espacios']]) t(q(entrada) === quiero, `45: ${JSON.stringify(entrada)} → ${quiero} ${nota}`.trim(), q(entrada));
for (const [entrada, quiero] of [['2.7', 3], ['2.4', 2], ['2,6', 3], [2.5, 3], ['1.5', 2], ['0.4', 1], ['19.6', 20]]) t(q(entrada) === quiero, `45: ${JSON.stringify(entrada)} (con decimales) → ${quiero}`, q(entrada));
for (const [entrada, quiero] of [['-3', 1], ['0', 1], [-0.2, 1], ['-1e9', 1]]) t(q(entrada) === quiero, `45: ${JSON.stringify(entrada)} (cero o negativo) → ${quiero}`, q(entrada));
for (const [entrada, quiero] of [['21', 20], ['999', 20], ['1e9', 20], [1e300, 20], ['1e3', 20]]) t(q(entrada) === quiero, `45: ${JSON.stringify(entrada)} (demasiado) → ${quiero}`, q(entrada));
for (const entrada of ['', '   ', 'abc', '3 personas', null, undefined, NaN, Infinity, -Infinity, {}, [], '1,2,3', 'Infinity']) t(q(entrada) === 1, `45: ${String(entrada === '' ? '(vacío)' : JSON.stringify(entrada) ?? entrada)} (no es un número) → 1`, q(entrada));
t([1, 2.2, 7.5, 19, 20, 33, -4, '', 'x'].every(v => Number.isInteger(q(v)) && q(v) >= 1 && q(v) <= 20), '45: siempre un entero entre 1 y 20, pase lo que pase');
done();
