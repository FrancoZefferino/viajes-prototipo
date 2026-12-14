// v58.8 · Las pruebas que necesitan los lugares de las ciudades importan este archivo: deja cargadas todas las ciudades listas
// (hasta la v58.7 estaban metidas dentro de data/index.js; ahora se registran a pedido).
import '../unit/fakeenv.mjs';
import { cargarTodo } from '../../scripts/ciudades-fuente.mjs';
await cargarTodo();
