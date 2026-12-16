// v58.17 · A3 · Los textos que vienen de los datos (nombre, descripción, consejo) son TEXTO PLANO y se escapan UNA sola vez, al dibujarlos.
// Antes la nota de un lugar propio se guardaba ya escapada («&amp;», «<br>») y la ficha dibujaba la descripción sin escapar: si se escapaba otra vez en
// pantalla, un «&» se habría visto como «&amp;». Ahora el dato queda tal cual lo escribió quien lo escribió y el único que escapa es escBr().
// Además el importador (la puerta de entrada de lo que edita cualquiera en Wikidata y OpenStreetMap) rechaza «<», «>» y caracteres de control,
// y el catálogo que ya está en la app se revisa con esa misma regla. «&» y las comillas SÍ son válidos: son parte de nombres reales.
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // las ciudades se cargan a pedido; la revisión del catálogo usa los lugares de todas
import * as U from '../../src/lib/utils.js';
import * as D from '../../src/data/index.js';
import { CITIES } from '../../src/data/cities.js';
import * as A from '../../scripts/importador/armar.mjs';
import { nativos } from '../../scripts/importador/nativos.mjs';

// ---------- 1 · escBr: de texto plano a HTML seguro (con los saltos de línea como <br>) ----------
const eb = typeof U.escBr === 'function' ? U.escBr : () => '(escBr no existe)';
t(typeof U.escBr === 'function', 'escBr existe: texto plano → HTML seguro, conservando los saltos de línea');
t(eb('Snijders & Rockoxhuis') === 'Snijders &amp; Rockoxhuis', 'escBr: el «&» pasa a &amp; (el navegador lo muestra como «&»)', eb('Snijders & Rockoxhuis'));
t(eb('<img src=x onerror=1>') === '&lt;img src=x onerror=1&gt;', 'escBr: una marca HTML deja de ser marca', eb('<img src=x onerror=1>'));
t(eb('Kasteel "Te Couwelaar" d\'Orsay') === 'Kasteel &quot;Te Couwelaar&quot; d&#39;Orsay', 'escBr: comillas y apóstrofe', eb('Kasteel "Te Couwelaar" d\'Orsay'));
t(eb('uno\ndos') === 'uno<br>dos' && eb('uno\r\ndos') === 'uno<br>dos', 'escBr: el salto de línea (también el de Windows) pasa a <br>', [eb('uno\ndos'), eb('uno\r\ndos')]);
t(eb(null) === '' && eb(undefined) === '', 'escBr: sin texto → vacío (nunca «null» ni «undefined»)', [eb(null), eb(undefined)]);
t(!/<(?!br>)/.test(eb('<b>x</b>\n<script>y</script>')), 'escBr: de todo lo escrito, la única marca que sobrevive es <br>', eb('<b>x</b>\n<script>y</script>'));
t(U.esc('Snijders & Rockoxhuis') === 'Snijders &amp; Rockoxhuis', 'esc: sigue igual que siempre (la usan muchos lugares)');

// ---------- 2 · lugares propios: la descripción es la nota tal cual (texto plano) ----------
const base = { id: 'uesc1', city: 'madrid', cat: 'parque', name: 'Mi parque & cía', lat: 40.4, lng: -3.7, visit: 30 };
const nota = 'Ver <b>todo</b> & más\nSegunda línea';
const mio = D.registerMyPlace({ ...base, note: nota });
t(!!mio && mio.desc === nota, 'lugar propio: la descripción queda como texto plano (se escapa al dibujar, una sola vez)', mio && mio.desc);
t(!!mio && eb(mio.desc) === 'Ver &lt;b&gt;todo&lt;/b&gt; &amp; más<br>Segunda línea', 'lugar propio: dibujada, la nota muestra las marcas como texto, el «&» entero y el salto de línea', mio && eb(mio.desc));
t(!!mio && mio.name === 'Mi parque & cía', 'lugar propio: el nombre tampoco se toca en los datos', mio && mio.name);
D.unregisterMyPlace('uesc1');
const sinNota = D.registerMyPlace({ ...base, note: '' });
t(!!sinNota && sinNota.desc === 'Un lugar que agregaste vos.', 'lugar propio sin nota: el texto de siempre', sinNota && sinNota.desc);
D.unregisterMyPlace('uesc1');
t(!D.BY_ID.uesc1, '(control) el lugar de prueba se sacó del registro');

// ---------- 3 · importador: textoSeguro ----------
const ts = typeof A.textoSeguro === 'function' ? A.textoSeguro : () => null;
t(typeof A.textoSeguro === 'function', 'importador: existe textoSeguro (la regla de lo que puede entrar a la app)');
t(['Snijders & Rockoxhuis', 'Kasteel "Te Couwelaar"', "Café d'Orsay — ñandú ✓", 'Hash Marihuana & Hemp Museum', ''].every(s => ts(s) === true), 'textoSeguro: acepta «&», comillas, apóstrofes, tildes y símbolos (nombres reales del catálogo)', ['Snijders & Rockoxhuis', 'Kasteel "Te Couwelaar"', "Café d'Orsay — ñandú ✓"].map(ts));
t(['<b>x', 'a>b', '<img src=x onerror=1>', 'x\ny', 'x\ty', 'x\u0000y', 'x\u001fy', 'x\u007fy', 'x\u0085y'].every(s => ts(s) === false), 'textoSeguro: rechaza «<», «>» y caracteres de control (salto de línea, tabulación, NUL, DEL, C1)', ['<b>x', 'a>b', 'x\ny', 'x\u0000y', 'x\u007fy', 'x\u0085y'].map(ts));
t(ts(null) === false && ts(undefined) === false && ts(5) === false && ts({}) === false, 'textoSeguro: lo que no es texto no es seguro', [ts(null), ts(undefined), ts(5), ts({})]);

// ---------- 4 · importador: descripcion() ----------
const clasesDemo = {};
const fila = (extra = {}) => ({ q: 'Q1', nombre: 'Iglesia de San Mauro', desEs: 'Iglesia gótica del siglo XV', desEn: '', clases: [], etiqueta: 'Iglesia', ...extra });
t(A.descripcion(fila(), 'iglesia', 'Xville', clasesDemo) === 'Iglesia gótica del siglo XV.', 'descripción: una descripción de Wikidata normal se conserva', A.descripcion(fila(), 'iglesia', 'Xville', clasesDemo));
t(A.descripcion(fila({ desEs: 'Iglesia gótica & del siglo "XV"' }), 'iglesia', 'Xville', clasesDemo) === 'Iglesia gótica & del siglo "XV".', 'descripción: «&» y comillas se conservan', A.descripcion(fila({ desEs: 'Iglesia gótica & del siglo "XV"' }), 'iglesia', 'Xville', clasesDemo));
const sucia = A.descripcion(fila({ desEs: 'Bonita <img src=x onerror=1> iglesia' }), 'iglesia', 'Xville', clasesDemo);
t(sucia === 'Iglesia en Xville.', 'descripción: una descripción con marcas HTML se descarta y queda la frase genérica', sucia);
const sucia2 = A.descripcion(fila({ desEs: 'Iglesia\nde dos líneas' }), 'iglesia', 'Xville', clasesDemo);
t(sucia2 === 'Iglesia en Xville.', 'descripción: una descripción con salto de línea (carácter de control) se descarta', sucia2);
const sucia3 = A.descripcion(fila({ desEs: '', etiqueta: '<b>Iglesia</b>' }), 'iglesia', 'Xville', clasesDemo);
t(ts(sucia3) === true && sucia3 === 'Iglesia en Xville.', 'descripción: una etiqueta de OpenStreetMap con marcas tampoco llega a la frase genérica', sucia3);

// ---------- 5 · importador: elegir() y nativos() no ofrecen lugares con nombre inseguro ----------
const CL = { Q5: { es: 'plaza', tops: ['Q174782'] } };
const plaza = (n, nombre, extra = {}) => ({ q: 'Q' + n, nombre, clases: ['Q5'], sl: 50, lat: 40 + n * 0.01, lng: -3, en: String(nombre).replace(/ /g, '_'), ...extra });
const ciudad = { id: 'x', nombre: 'Xville', minSl: 10, tope: 120 };
const buenas = A.elegir([plaza(1, 'Plaza Mayor'), plaza(2, 'Plaza <img src=x onerror=1>'), plaza(3, 'Plaza & Cía'), plaza(4, 'Plaza\nMala'), plaza(5, 'Plaza "Vieja"')], ciudad, CL, { minimo: 0 });
t(buenas.map(x => x.fila.q).sort().join() === 'Q1,Q3,Q5', 'elegir: deja afuera los nombres con «<» o con caracteres de control y conserva «&» y comillas', buenas.map(x => x.fila.nombre));
const forzada = A.elegir([plaza(7, 'Plaza <b>forzada</b>'), plaza(8, 'Plaza Sana')], ciudad, CL, { minimo: 0, incluir: { Q7: 'plaza' } });
t(forzada.map(x => x.fila.q).join() === 'Q8', 'elegir: ni siquiera lo que se pide «incluir» a mano entra con un nombre inseguro', forzada.map(x => x.fila.nombre));
const C = { id: 'zz', nombre: 'Zermatt', lat: 46.0207, lng: 7.7491, km: 6, alias: ['Zermatt'] };
const el = (k, t0, lat, lng) => ({ k, t: t0, lat, lng });
const nat = nativos([
  el('n1', { name: 'Riffelsee', natural: 'waterfall', wikidata: 'Q672967' }, 45.99, 7.77),
  el('n2', { name: 'Cascada <script>alert(1)</script>', natural: 'waterfall', wikidata: 'Q672968' }, 45.99, 7.78),
  el('n3', { name: 'Cascada\nSucia', natural: 'waterfall', wikidata: 'Q672969' }, 45.99, 7.79),
  el('n4', { name: 'Cascada & Cía', natural: 'waterfall', wikidata: 'Q672970' }, 45.99, 7.80),
], C, {});
t(nat.map(x => x.fila.q).sort().join() === 'osmn1,osmn4', 'nativos de OpenStreetMap: los nombres con «<» o con caracteres de control no entran; «&» sí', nat.map(x => x.fila.nombre));

// ---------- 6 · el catálogo que ya está en la app cumple la misma regla ----------
const sucios = [];
let revisados = 0;
for (const c of CITIES.filter(x => x.ready)) {
  for (const it of D.cityItems(c.id)) {
    revisados++;
    for (const campo of ['name', 'desc', 'tip']) if (it[campo] != null && it[campo] !== '' && !ts(it[campo])) sucios.push(`${c.id}/${it.id}/${campo}`);
  }
}
t(revisados >= 9000, `catálogo: se revisaron los lugares de todas las ciudades (${revisados})`, revisados);
t(sucios.length === 0, 'catálogo: ningún nombre, descripción ni consejo trae «<», «>» ni caracteres de control', sucios.slice(0, 5));
const ampersands = D.cityItems('amberes').filter(it => /&/.test(it.name + it.desc)).length;
t(ampersands >= 1, '(control) el catálogo SÍ trae nombres con «&» (por ejemplo Snijders & Rockoxhuis en Amberes) y la regla no los toca', ampersands);

done();
