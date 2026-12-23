// v58.21 · Herramientas para generar paseos a pie con datos abiertos (scripts/paseos/): geometría, anclas, controles y el generador.
// Todo con geometría de juguete y un directorio crudo de prueba: acá no hay red ni datos reales.
import { t, done } from './fakeenv.mjs';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { pathLenKm, projectOnPath } from '../../src/lib/utils.js';
import { retrace } from '../../src/lib/routing.js';
const imp = async f => { try { return await import(f); } catch (e) { return { __falta: String(e.message).slice(0, 120) }; } };
const G = await imp('../../scripts/paseos/geo.mjs'), A = await imp('../../scripts/paseos/anclas.mjs');
const C = await imp('../../scripts/paseos/controles.mjs'), GEN = await imp('../../scripts/paseos/generar.mjs');
t(!G.__falta && !A.__falta && !C.__falta && !GEN.__falta, 'existen scripts/paseos/geo.mjs, anclas.mjs, controles.mjs y generar.mjs', [G.__falta, A.__falta, C.__falta, GEN.__falta]);
if (G.__falta || A.__falta || C.__falta || GEN.__falta) done();

// ---- geometría de juguete: metros desde un origen (latitud de Belgrado) ----
const LAT0 = 44.82, LNG0 = 20.45, KY = 110.57, KX = 111.32 * Math.cos(LAT0 * Math.PI / 180);
const P = (x, y) => [+(LAT0 + y / 1000 / KY).toFixed(5), +(LNG0 + x / 1000 / KX).toFixed(5)];
const LL = (x, y) => { const p = P(x, y); return { lat: p[0], lng: p[1] }; };
const linea = (pts, paso = 20) => {   // une los puntos (en metros) con un punto cada `paso` metros
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / paso));
    for (let k = 0; k < n; k++) out.push(P(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n));
  }
  out.push(P(...pts[pts.length - 1]));
  return out;
};
const cerca = (a, b, tol) => Math.abs(a - b) <= tol;
const tira = f => { try { f(); return null; } catch (e) { return String(e.message); } };

// =============== geo.mjs ===============
const recta = linea([[0, 0], [1000, 0]]).map((p, i) => i % 2 ? [+(p[0] + 0.00001).toFixed(5), p[1]] : p);   // 1 km con ±1 m de ruido
const s1 = G.simplificar(recta, 4);
t(s1.length === 2 && s1[0] === recta[0] && s1[1] === recta[recta.length - 1], 'simplificar: una recta con 1 m de ruido queda en sus dos extremos (y devuelve los mismos puntos, no copias)', s1.length);
const ele = linea([[0, 0], [600, 0], [600, 500]]);
const s2 = G.simplificar(ele, 4);
t(s2.length === 3 && s2[1][0] === P(600, 0)[0] && s2[1][1] === P(600, 0)[1], 'simplificar: una L conserva la esquina', s2);

const crudo = []; for (let i = 0; i <= 2000; i++) { const a = i / 2000 * Math.PI; const p = P(800 * Math.cos(a), 800 * Math.sin(a)); crudo.push([p[1] + 1e-7, p[0] + 1e-7]); if (i % 50 === 0) crudo.push([p[1] + 1e-7, p[0] + 1e-7]); }
const tz = G.trazaDe(crudo);
t(tz.length <= 250 && tz.length >= 17, 'trazaDe: un arco de 2.000 puntos queda en 250 o menos (y no menos de los 17 que hacen falta para seguirlo a 4 m)', tz.length);
const desvio = Math.max(...crudo.map(c => G.distM(tz, { lat: c[1], lng: c[0] })));
t(desvio <= 5, '…y ningún punto del recorrido calculado queda a más de 5 m de la traza guardada (4 m de tolerancia + el redondeo)', desvio);
t(tz.every(p => p.length === 2 && Math.abs(p[0] - LAT0) < 0.05 && Math.abs(p[1] - LNG0) < 0.05), '…pasada a [latitud, longitud]', tz[0]);
t(tz.every(p => String(p[0]).replace(/^\d+\.?/, '').length <= 5 && String(p[1]).replace(/^\d+\.?/, '').length <= 5), '…con 5 decimales como mucho', tz.slice(0, 2));
t(tz.every((p, i) => i === 0 || p[0] !== tz[i - 1][0] || p[1] !== tz[i - 1][1]), '…sin puntos repetidos seguidos');
t(cerca(tz[0][1], crudo[0][0], 1e-5) && cerca(tz[tz.length - 1][0], crudo[crudo.length - 1][1], 1e-5), '…y conserva el principio y el final');
t(cerca(pathLenKm(tz), Math.PI * 0.8, 0.02), '…sin perder largo (el arco mide 2,51 km)', pathLenKm(tz));
const aLL = pts => pts.map(([la, lo]) => [lo, la]);
const trB = G.trazaDe(aLL(linea([[0, 0], [300, 8], [1000, 0]])));   // el quiebre no está en el medio: no lo salva la regla de los 3 puntos
t(G.distM(trB, LL(300, 8)) <= 1.5, 'trazaDe: un quiebre de 8 m se conserva (la tolerancia es de 4 m, no más)', [trB.length, G.distM(trB, LL(300, 8))]);
const serrucho = [[0, 0]]; for (let i = 1; i <= 10; i++) serrucho.push([i * 100, i % 2 ? 3 : 0]);
t(G.trazaDe(aLL(linea(serrucho))).length === 3, 'trazaDe: un serrucho de 3 m se alisa (la tolerancia es de 4 m, no menos): quedan los extremos y el punto del medio', G.trazaDe(aLL(linea(serrucho))).length);
const rectaLL = linea([[0, 0], [1000, 0]]).map(([la, lo]) => [lo, la]), trR = G.trazaDe(rectaLL);
t(trR.length === 3 && G.resumenDe(trR).length === 3 && cerca(G.alturaKm(trR, { lat: trR[1][0], lng: trR[1][1] }), 0.5, 0.02), 'trazaDe: una recta perfecta guarda igual un punto en el medio (el resumen necesita 3 puntos que sean de la traza)', trR);
const sinuoso = [[0, 0]]; for (let i = 1; i < 600; i++) sinuoso.push([i * 15, (i % 2 ? 1 : -1) * (6 + (i * 7) % 40)]); sinuoso.push([9000, 0]);
const trS = G.trazaDe(sinuoso.map(([x, y]) => { const q = P(x, y); return [q[1], q[0]]; }));
t(trS.length <= 250 && trS.length >= 200 && trS[0][0] === P(0, 0)[0] && trS[trS.length - 1][1] === P(9000, 0)[1], 'trazaDe: un recorrido con 600 quiebres de más de 4 m se queda con los 250 puntos que más forma dan, y con sus extremos', trS.length);

const largo5 = linea([[0, 0], [300, 200], [700, -100], [1200, 300], [1500, 0], [2100, 400], [2500, 100], [3000, 500], [3300, 100], [3800, 400], [4100, 0], [4600, 300], [5000, 0], [5400, 300], [5800, 0]]);
const r5 = G.resumenDe(largo5);
t(r5.length <= 12 && r5.length >= 3, 'resumenDe: un recorrido con 15 quiebres queda en 12 puntos o menos', r5.length);
t(r5.every(p => largo5.includes(p)), '…que son puntos de la traza (los mismos, no parecidos)');
const idx = G.indicesDe(r5, largo5);
t(Array.isArray(idx) && idx.every((v, i) => i === 0 || v > idx[i - 1]) && idx[0] === 0 && idx[idx.length - 1] === largo5.length - 1, '…en orden, con el primero y el último de la traza', idx);
const r1 = G.resumenDe(linea([[0, 0], [1000, 0]]));
t(r1.length === 3, 'resumenDe: una recta lleva igual 3 puntos (el motor proyecta mejor con un punto en el medio)', r1.length);
t(G.indicesDe([P(0, 0), P(5, 5)], ele) === null, 'indicesDe: null si un punto del resumen no está en la traza');

t(G.retroceso(ele) === 0, 'retroceso: una L no repite nada', G.retroceso(ele));
const idaVuelta = linea([[0, 0], [300, 0], [0, 0]]);
t(G.retroceso(idaVuelta) > 0.3, 'retroceso: ir y volver por la misma calle se nota (más del 30 %)', G.retroceso(idaVuelta));
const conPunta = linea([[0, 0], [500, 0], [500, 60], [500, 0], [1000, 0]]);
t(G.retroceso(conPunta) > 0 && G.retroceso(conPunta) < 0.08, 'retroceso: una punta de 60 m en un paseo de 1 km es poco', G.retroceso(conPunta));
const comoLaApp = tr => retrace(tr.map(([la, lo]) => [lo, la])).km / pathLenKm(tr);
t([ele, idaVuelta, conPunta].every(tr => cerca(G.retroceso(tr), comoLaApp(tr), 0.012)), 'retroceso: mide lo mismo que la revisión de caminatas de la app (retrace, en routing.js)', [idaVuelta, conPunta].map(tr => [G.retroceso(tr), comoLaApp(tr)]));
t(G.solape(ele, ele) === 1 && G.solape(ele, linea([[5000, 5000], [6000, 5000]])) === 0, 'solape: 1 consigo mismo y 0 con uno lejano');
const mitad = G.solape(linea([[0, 0], [600, 0], [600, 600]]), linea([[0, 0], [600, 0], [1200, 0]]));
t(cerca(mitad, 0.5, 0.06), 'solape: dos paseos que comparten la primera mitad dan cerca de 0,5', mitad);
t(cerca(G.distM(ele, LL(300, 45)), 45, 1) && cerca(G.alturaKm(ele, LL(600, 250)), 0.85, 0.005), 'distM y alturaKm: metros hasta la traza y km recorridos hasta ese punto', [G.distM(ele, LL(300, 45)), G.alturaKm(ele, LL(600, 250))]);

// =============== anclas.mjs ===============
const via = linea([[0, 0], [400, 0]]);
const DATOS = {
  belanco: { 'wd-Q1': { id: 'wd-Q1', name: 'Museo de juguete', lat: P(600, 30)[0], lng: P(600, 30)[1], cat: 'museo', wiki: 'Toy_Museum' } },
  wd: { Q9: { q: 'Q9', nombre: 'Plaza de juguete', lat: P(0, 0)[0], lng: P(0, 0)[1], en: 'Toy Square' } },
  osm: { n1: { k: 'n1', t: { tourism: 'viewpoint', name: 'Mirador' }, lat: P(600, 500)[0], lng: P(600, 500)[1] },
    w2: { k: 'w2', t: { highway: 'pedestrian', name: 'Peatonal' }, lat: P(200, 0)[0], lng: P(200, 0)[1], g: via } },
};
const rb = A.resolver('b:wd-Q1', DATOS), rw = A.resolver('wd:Q9', DATOS), rn = A.resolver('osm:n1', DATOS), rv = A.resolver('osm:w2', DATOS), rf = A.resolver('osm:w2@0.25', DATOS);
t(rb.nombre === 'Museo de juguete' && rb.lat === P(600, 30)[0] && rb.ref === 'b:wd-Q1', 'resolver: «b:<id>» es un lugar de Belanco', rb);
t(rw.nombre === 'Plaza de juguete' && rw.lng === P(0, 0)[1], 'resolver: «wd:Q…» es una fila de Wikidata ya bajada', rw);
t(rn.nombre === 'Mirador' && rn.lat === P(600, 500)[0], 'resolver: «osm:n…» es un nodo de OpenStreetMap', rn);
t(cerca(G.distM(via, rv), 0, 1) && cerca(G.alturaKm(via, rv), 0.2, 0.005), 'resolver: «osm:w…» es el punto medio de la vía (sobre la vía)', rv);
t(cerca(G.alturaKm(via, rf), 0.1, 0.005), 'resolver: «osm:w…@0.25» es el punto a un cuarto de la vía', rf);
t(/b:no-existe/.test(tira(() => A.resolver('b:no-existe', DATOS)) || ''), 'resolver: una referencia que no está en los datos bajados tira un error que la nombra', tira(() => A.resolver('b:no-existe', DATOS)));
t(!!tira(() => A.resolver('44.8,20.4', DATOS)) && !!tira(() => A.resolver('osm:x9', DATOS)), 'resolver: una coordenada suelta o una referencia mal escrita no se acepta (ninguna coordenada sale de memoria)');
t(!!tira(() => A.resolver('osm:w2@1.5', DATOS)) && !!tira(() => A.resolver('osm:n1@0.5', DATOS)), 'resolver: la fracción va de 0 a 1 y solo sirve en vías');

// =============== controles.mjs ===============
t(C.minutos(1.4) === 35 && C.minutos(1.4, 1.25) === 45 && C.minutos(0.3) === 10 && C.minutos(5.5, 1.3) === 185, 'minutos: 2,3 km/h por el factor de cuestas, redondeado a 5 y con mínimo de 10', [C.minutos(1.4), C.minutos(1.4, 1.25), C.minutos(0.3), C.minutos(5.5, 1.3)]);
const L = C.LIMITES;
t(L.kmMin === 0.8 && L.kmMax === 5.5 && L.anclaDistM[1] === 40 && L.nombradoM[1] === 150 && L.extremosM[1] === 300 && L.retroceso[1] === 0.08 && L.solape[1] === 0.4 && L.resumenMax === 12, 'LIMITES trae los topes del diseño (0,8–5,5 km, ancla a 40 m, nombrado a 150 m, extremos a 300 m, retroceso 8 %, solape 40 %, resumen de 12)', L);

const TXT = { nombre: 'Del puerto al mirador por la calle peatonal', desde: 'Puerto', hasta: 'Mirador',
  desc: 'Sale del puerto por la calle peatonal, cruza la plaza de juguete y sube hasta el mirador, con la ciudad vieja a un costado durante casi todo el recorrido.',
  tip: 'La plaza tiene bancos a la sombra para hacer una pausa.' };
t(C.controlarTexto(TXT).length === 0, 'texto: uno correcto pasa', C.controlarTexto(TXT));
const malo = (campo, valor) => C.controlarTexto({ ...TXT, [campo]: valor });
t(malo('tip', 'La entrada cuesta 12 € en temporada.').length > 0 && malo('tip', 'Es gratis los domingos, sin fila.').length > 0, 'texto: rechaza precios («12 €», «gratis»)');
t(malo('tip', 'El mercado abre a las 10:30 todos los días.').length > 0 && malo('tip', 'Conviene mirar el horario del funicular.').length > 0, 'texto: rechaza horarios («10:30», «abre», «horario»)');
t(malo('desc', TXT.desc + ' Son 2 km en total.').length > 0 && malo('tip', 'Se hace en 40 minutos sin apuro.').length > 0 && malo('tip', 'El mirador queda a 300 m del final.').length > 0 && malo('tip', 'Calculá media hora más para la plaza.').length > 0,
  'texto: rechaza distancias y duraciones («2 km», «40 minutos», «300 m», «media hora»): esos números viven en los campos');
t(malo('nombre', 'x'.repeat(71)).length > 0 && malo('desc', 'Muy corta.').length > 0 && malo('desc', 'x'.repeat(421)).length > 0 && malo('tip', 'y'.repeat(221)).length > 0 && malo('desde', 'z'.repeat(41)).length > 0 && malo('tip', '').length > 0,
  'texto: rechaza largos fuera de rango (nombre > 70, descripción fuera de 120–420, consejo vacío o > 220, puntas > 40)');
t(malo('tip', 'Empezá por el puerto: el mirador queda para el final.').length > 0 && C.controlarTexto({ ...TXT, tip: 'Empezá por el puerto: el mirador queda para el final.', dir: 'rec' }).length === 0,
  'texto: si habla de orden o de sentido («empezá por…»), el paseo tiene que declarar el sentido recomendado (dir)');
t(malo('tip', 'Al atardecer el fiordo se pone dorado.').length > 0, 'texto: lo mismo si habla del momento del día («al atardecer»)');
t(malo('hasta', 'Puerto').length > 0, 'texto: el principio y el final no pueden llamarse igual');
t(malo('tip', 'Los domingos hay mercado en la plaza.').length > 0 && malo('tip', 'El museo está cerrado los lunes.').length > 0, 'texto: rechaza los días de la semana cuando hablan de un horario');
t(malo('desc', TXT.desc + ' Antes pasa por el Largo de São Domingos.').length === 0 && malo('tip', 'La iglesia de Santo Domingo queda a un costado de la plaza.').length === 0, 'texto: un nombre propio con «Domingo» o «Domingos» no es un horario', malo('desc', TXT.desc + ' Antes pasa por el Largo de São Domingos.'));
t(malo('tip', 'El recorrido termina frente al mercado, que se abre a la plaza.').length === 0, 'texto: contar dónde termina («termina frente al mercado») o que algo «se abre a la plaza» no es un consejo de orden ni un horario', malo('tip', 'El recorrido termina frente al mercado, que se abre a la plaza.'));
t(malo('tip', 'Terminá en el mirador, que es lo mejor del paseo.').length > 0 && malo('tip', 'Conviene empezar por el puerto y dejar el mirador para después.').length > 0, 'texto: aconsejar dónde empezar o terminar («terminá en…», «conviene empezar por…») sí pide declarar el sentido');
// El planificador puede dar vuelta un paseo (y hasta la v58.22 no mira su sentido recomendado): el consejo tiene que ser cierto igual.
const conDir = tip => C.controlarTexto({ ...TXT, tip, dir: 'rec' });
t(conDir('Hacelo en este sentido: las cuestas son empinadas y así las bajás.').some(f => /^sentido: el consejo depende de cómo quedó armado/.test(f))
  && conDir('Seguí este orden: primero el puerto.').length > 0 && conDir('No lo hagas al revés: el mirador queda arriba.').length > 0,
  'texto: «en este sentido», «este orden» o «al revés» dependen de cómo quedó armado el paseo: se rechazan aunque declare su sentido', conDir('Hacelo en este sentido: las cuestas son empinadas y así las bajás.'));
t(conDir('Subí poco antes del atardecer para ver la puesta de sol.').some(f => /^sentido: el consejo depende/.test(f)) && conDir('Tiene escalones: bajalo despacio.').length > 0,
  'texto: mandar a subir o a bajar («subí», «bajalo») supone un sentido: se rechaza', conDir('Subí poco antes del atardecer para ver la puesta de sol.'));
t(conDir('Conviene hacerlo del puerto hacia el mirador: las cuestas son empinadas y así las bajás.').length === 0 && conDir('Conviene llegar al mirador poco antes del atardecer.').length === 0
  && conDir('Conviene hacerlo río abajo y de día.').length === 0 && malo('tip', 'Se pueden subir las escaleras de la plaza.').length === 0,
  'texto: nombrar el sentido por sus puntas («del puerto hacia el mirador»), «así las bajás», «río abajo» o «se pueden subir» pasan',
  [conDir('Conviene hacerlo del puerto hacia el mirador: las cuestas son empinadas y así las bajás.'), conDir('Conviene hacerlo río abajo y de día.'), malo('tip', 'Se pueden subir las escaleras de la plaza.')]);
t(malo('tip', 'Sube una cuesta empinada: llevá calzado cómodo.').length === 0, 'texto: «cuesta» como pendiente no es un precio', malo('tip', 'Sube una cuesta empinada: llevá calzado cómodo.'));
t(malo('tip', 'La subida cuesta 3 euros en el funicular.').length > 0 && malo('tip', 'El mirador es de pago.').length > 0, 'texto: «cuesta 3 euros» y «de pago» sí son precios');
t(malo('tip', 'Tiene <b>sombra</b> casi todo el camino.').length > 0 && malo('tip', 'Tiene sombra  casi todo el camino.').length > 0, 'texto: sin etiquetas ni espacios dobles');

// un paseo bueno: 1,5 km en L, anclas sobre el recorrido, un lugar nombrado a 30 m
const TB = linea([[0, 0], [900, 0], [900, 600]]), RB = G.resumenDe(TB), KMB = +pathLenKm(TB).toFixed(2);
const bueno = () => ({ id: 'w-juguete-puerto', name: TXT.nombre, km: KMB, visit: C.minutos(KMB), desc: TXT.desc, tip: TXT.tip, desde: 'Puerto', hasta: 'Mirador', fuentes: ['Wikivoyage'], path: RB, traza: TB });
const ancla = (x, y, n = 'ancla') => ({ ref: 'osm:n' + Math.abs(x * 31 + y), nombre: n, ...LL(x, y) });
const CTX = () => ({ ciudad: { id: 'juguete', walkFactor: 1 }, anclas: [ancla(0, 0), ancla(500, 0), ancla(900, 100), ancla(900, 600)], nombrados: [ancla(600, 30, 'Museo de juguete')],
  otros: [], idsUsados: new Set(), wikis: new Set(['Toy Square']), ruta: { code: 'Ok', distance: pathLenKm(TB) * 1000 } });
const r0 = C.controlar(bueno(), CTX());
t(r0.fallas.length === 0 && r0.avisos.length === 0, 'controlar: el paseo bueno pasa sin fallas ni avisos', r0);
t(r0.valores && cerca(r0.valores.km, 1.5, 0.01) && r0.valores.retroceso === 0 && cerca(r0.valores.extremosM, Math.hypot(900, 600), 3), '…y devuelve los valores medidos (km, retroceso, distancia entre extremos…)', r0.valores);
const con = (cambiaPaseo, cambiaCtx) => { const p = bueno(), c = CTX(); if (cambiaPaseo) cambiaPaseo(p); if (cambiaCtx) cambiaCtx(c); return C.controlar(p, c); };
const falla = (r, re) => r.fallas.some(f => re.test(f)), aviso = (r, re) => r.fallas.length === 0 && r.avisos.some(f => re.test(f));
const conTraza = pts => p => { p.traza = linea(pts); p.path = G.resumenDe(p.traza); p.km = +pathLenKm(p.traza).toFixed(2); p.visit = C.minutos(p.km); };
const anclasDe = pts => c => { c.anclas = pts.map(([x, y]) => ancla(x, y)); c.nombrados = []; c.ruta = null; };

t(falla(con(null, c => { c.anclas = c.anclas.slice(0, 2); }), /anclas/i), 'control · menos de 3 anclas: falla');
t(falla(con(conTraza([[0, 0], [1300, 0], [1300, 300]]), anclasDe([[0, 0], [1300, 0], [1300, 300]])), /separa/i), 'control · dos anclas seguidas a 1,3 km: falla');
t(aviso(con(conTraza([[0, 0], [1100, 0], [1100, 300]]), anclasDe([[0, 0], [1100, 0], [1100, 300]])), /separa/i), 'control · dos anclas seguidas a 1,1 km: aviso');
t(falla(con(null, c => { c.anclas[1] = ancla(500, 50); }), /ancla.*traza|lejos/i), 'control · un ancla a 50 m de la traza: falla');
t(aviso(con(null, c => { c.anclas[1] = ancla(500, 30); }), /ancla.*traza|lejos/i), 'control · un ancla a 30 m de la traza: aviso');
t(falla(con(null, c => { c.anclas = [c.anclas[0], c.anclas[2], c.anclas[1], c.anclas[3]]; }), /orden/i), 'control · anclas fuera de orden a lo largo de la traza: falla');
t(falla(con(conTraza([[0, 0], [600, 0], [600, 150], [600, 0], [1200, 0]]), anclasDe([[0, 0], [600, 0], [1200, 0]])), /retroce|repite/i), 'control · retroceso de 8 % o más (una punta de 150 m en 1,5 km): falla');
t(aviso(con(conTraza([[0, 0], [600, 0], [600, 110], [600, 0], [1200, 0]]), anclasDe([[0, 0], [600, 0], [600, 110], [1200, 0]])), /retroce|repite/i), 'control · retroceso entre 5 y 8 % (una punta de 110 m en 1,4 km): aviso');
t(falla(con(conTraza([[0, 0], [400, 0], [400, 300]]), anclasDe([[0, 0], [400, 0], [400, 300]])), /largo|km/i), 'control · 0,7 km: falla por corto');
t(aviso(con(conTraza([[0, 0], [500, 0], [500, 350]]), anclasDe([[0, 0], [500, 0], [500, 350]])), /largo|km/i), 'control · 0,85 km: aviso (cerca del mínimo)');
const zig = n => { const pts = [[0, 0]]; for (let i = 1; i <= n; i++) pts.push([i * 800, i % 2 ? 300 : 0]); return pts; };
t(falla(con(conTraza(zig(7)), anclasDe(zig(7))), /largo|km/i), 'control · casi 6 km: falla por largo');
const otras = con(null, c => { c.anclas = [ancla(0, 0), ancla(450, 0), ancla(900, 0), ancla(900, 600)]; c.ruta = null; });
t(otras.fallas.length === 0 && otras.avisos.length === 0, '(control de la prueba) el paseo bueno con otras anclas sobre la traza sigue sin fallas ni avisos', otras);
t(falla(con(conTraza([[0, 0], [300, 400], [600, 0], [900, 400], [1200, 0]]), anclasDe([[0, 0], [600, 0], [1200, 0]])), /anclas|rodeo|vuelta/i), 'control · la traza mide más de 1,5 veces la línea de anclas: falla (el servicio dio un rodeo)');
t(aviso(con(conTraza([[0, 0], [300, 330], [600, 0], [900, 330], [1200, 0]]), c => { c.anclas = [ancla(0, 0), ancla(300, 330), ancla(600, 0), ancla(1200, 0)]; c.nombrados = []; c.ruta = null; }), /anclas|rodeo|vuelta/i), 'control · entre 1,3 y 1,5 veces: aviso');
t(falla(con(conTraza([[0, 0], [1000, 0], [1500, 600], [2000, 0], [3000, 0]]), anclasDe([[0, 0], [1000, 0], [2000, 0], [3000, 0]])), /rodeo/i), 'control · el rodeo se mide entre anclas seguidas: una vuelta de 1,56 veces en un tramo falla aunque el paseo entero mida 1,19 veces su línea de anclas');
// un zigzag de rampas (subida a un mirador): rampas a 25 m una de otra; el ancla del medio está a mitad de la segunda rampa,
// y la primera rampa pasa a 25 m de ella ANTES de dar la vuelta. El recorrido «pasa por» el ancla donde la toca, no donde pasa cerca.
const ZIG = [[-500, 0], [80, 0], [80, 25], [0, 25], [0, 50], [600, 50]];
const zz = con(conTraza(ZIG), c => { c.anclas = [ancla(-500, 0), ancla(0, 0), ancla(20, 25), ancla(300, 50), ancla(600, 50)]; c.nombrados = []; c.ruta = null; });
t(!zz.fallas.some(f => /rodeo/i.test(f)) && !zz.avisos.some(f => /rodeo/i.test(f)), 'control · zigzag de rampas: un ancla a mitad de rampa se mide donde el recorrido pasa por ella (no donde pasa cerca, por la rampa de abajo): no inventa un rodeo', zz);
t(zz.valores && zz.valores.anclas && cerca(zz.valores.anclas[2].km, 0.665, 0.005), '…y su lugar en el recorrido es el de esa pasada (665 m, no los 520 m de la rampa de abajo)', zz.valores && zz.valores.anclas);
// si el recorrido pasa dos veces por el ancla misma (una vuelta que vuelve a cruzarla), vale la primera: la vuelta se le cuenta al tramo siguiente y sigue siendo un rodeo
const dosVeces = con(conTraza([[0, 0], [600, 0], [900, 0], [900, 300], [600, 300], [600, -300], [1500, -300]]), anclasDe([[0, 0], [600, 0], [600, -300], [1500, -300]]));
t(dosVeces.valores && cerca(dosVeces.valores.anclas[1].km, 0.6, 0.005) && falla(dosVeces, /rodeo/i), 'control · si pasa dos veces por el ancla misma, vale la primera pasada y la vuelta se sigue viendo como rodeo', dosVeces);
t(falla(con(null, c => { c.anclas = [ancla(0, 0), ancla(450, 0), ancla(900, 0), ancla(900, 300)]; c.ruta = null; }), /puntas/i), 'control · la traza sigue 300 m después de la última ancla: falla (el recorrido tiene que ir de la primera ancla a la última)');
t(falla(con(conTraza([[0, 0], [500, 0], [500, 450], [200, 150]]), anclasDe([[0, 0], [500, 0], [500, 450], [200, 150]])), /principio|extremos|circuito/i), 'control · termina a 250 m de donde empezó: falla (casi un circuito)');
t(aviso(con(conTraza([[0, 0], [500, 0], [500, 450], [280, 210]]), anclasDe([[0, 0], [500, 0], [500, 450], [280, 210]])), /principio|extremos|circuito/i), 'control · termina a 350 m: aviso');
t(falla(con(null, c => { c.nombrados = [ancla(400, 200, 'Lejano')]; }), /Lejano/), 'control · un lugar nombrado a 200 m de la traza: falla y dice cuál');
t(aviso(con(null, c => { c.nombrados = [ancla(400, 120, 'Algo lejos')]; }), /Algo lejos/), 'control · un lugar nombrado a 120 m: aviso');
t(falla(con(null, c => { c.otros = [{ id: 'w-juguete-otro', traza: linea([[0, 0], [900, 0], [1500, 0]]) }]; }), /w-juguete-otro/), 'control · se superpone 60 % con otro paseo de la ciudad: falla y dice con cuál');
t(aviso(con(null, c => { c.otros = [{ id: 'w-juguete-otro', traza: linea([[420, 0], [900, 0], [2000, 0]]) }]; }), /w-juguete-otro/), 'control · se superpone entre 30 y 40 % (mirado desde cualquiera de los dos): aviso');
t(falla(con(null, c => { c.otros = [{ id: 'w-juguete-corto', traza: linea([[300, 0], [700, 0]]) }]; }), /w-juguete-corto/), 'control · otro paseo corto queda entero adentro de este (31 % de este, 100 % del otro): falla, la superposición se mira desde los dos');
t(falla(con(p => { p.fuentes = ['Komoot']; }), /fuentes/i) && con(p => { p.fuentes = []; }).fallas.length === 0, 'control · «fuentes» solo admite las referencias abiertas (Wikivoyage, Wikidata); vacía vale: el recorrido siempre nombra a OpenStreetMap');
t(falla(con(p => { p.id = 'w-otra-puerto'; }), /id/i) && falla(con(p => { p.id = 'w-juguete-Puerto!'; }), /id/i) && falla(con(null, c => { c.idsUsados = new Set(['w-juguete-puerto']); }), /id/i), 'control · id de otra ciudad, con caracteres raros o repetido: falla');
// v58.22 · un paseo «de siempre» (uno de los 72 escritos a mano, vuelto a hacer con este método) conserva su id publicado, que no lleva el nombre de la ciudad
t(falla(con(p => { p.id = 'w-sena'; }), /id «w-sena»/), 'control · un id sin el nombre de la ciudad falla si el paseo no se declara «de siempre»');
t(con(p => { p.id = 'w-sena'; p.deSiempre = true; }).fallas.length === 0 && con(p => { p.id = 'w-r-centro'; p.deSiempre = true; }).fallas.length === 0,
  'control · un paseo «de siempre» (deSiempre: true) conserva su id viejo (w-sena, w-r-centro)', con(p => { p.id = 'w-sena'; p.deSiempre = true; }).fallas);
t(falla(con(p => { p.id = 'w-Sena!'; p.deSiempre = true; }), /id «/) && falla(con(p => { p.id = 'sena'; p.deSiempre = true; }), /id «/) && falla(con(p => { p.deSiempre = 'sí'; }), /deSiempre/) && falla(con(p => { p.deSiempre = false; }), /deSiempre/),
  '…pero igual tiene que ser w-<nombre> con minúsculas, números y guiones, y deSiempre solo puede valer true (si no, no va)');
t(falla(con(p => { p.id = 'w-sena'; p.deSiempre = true; }, c => { c.idsUsados = new Set(['w-sena']); }), /repetido/), '…y tampoco se puede repetir');
t(falla(con(null, c => { c.ruta = { code: 'NoRoute', distance: 0 }; }), /servicio|trazado/i) && falla(con(null, c => { c.ruta.distance *= 1.06; }), /servicio|trazado/i), 'control · el servicio no contestó «Ok», o la traza mide 6 % distinto de lo que informó: falla');
t(falla(con(p => { p.wiki = 'Inventada'; }), /wiki/i) && con(p => { p.wiki = 'Toy_Square'; }).fallas.length === 0, 'control · «wiki» tiene que figurar en los datos bajados (con espacios o guiones bajos)');
t(falla(con(p => { p.km = 2.4; }), /km/i) && falla(con(p => { p.visit = 90; }), /minutos|visit/i), 'control · km o minutos que no salen de la traza y de la fórmula: falla');
t(falla(con(p => { p.path = [P(0, 0), P(450, 7), P(900, 600)]; }), /resumen/i) && falla(con(p => { p.path = p.traza.slice(0, 13); }), /resumen/i) && falla(con(p => { p.path = p.path.slice(0, -1); }), /resumen/i),
  'control · resumen con un punto que no es de la traza, con más de 12 puntos o que no llega al final: falla');
t(falla(con(p => { p.tip = 'El mirador abre a las 9:00.'; }), /horario|texto/i), 'control · el texto también se controla acá');
const sinCtx = C.controlar(bueno(), { ciudad: { id: 'juguete', walkFactor: 1 } });
t(sinCtx.fallas.length === 0 && Array.isArray(sinCtx.valores.salteados) && sinCtx.valores.salteados.length >= 3, 'controlar sin anclas ni trazado crudo (así lo usa la prueba de datos): corre lo que puede y dice qué salteó', sinCtx.valores.salteados);

// =============== generar.mjs (de punta a punta, con un crudo de prueba) ===============
const raiz = mkdtempSync(join(tmpdir(), 'paseos-gen-')), raw = join(raiz, 'raw'), out = join(raiz, 'out'), ctl = join(raiz, 'ctl');
mkdirSync(join(raw, 'paseos'), { recursive: true });
const LUGARES = [{ id: 'wd-Q1', name: 'Museo de juguete', cat: 'museo', wiki: 'Toy_Museum', ...LL(600, 30) }, { id: 'wd-Q2', name: 'Torre lejana', cat: 'monumento', wiki: null, ...LL(3000, 3000) }];
writeFileSync(join(raw, 'juguete.wd.json'), JSON.stringify([{ q: 'Q9', nombre: 'Plaza de juguete', ...LL(0, 0), en: 'Toy Square' }, { q: 'Q10', nombre: 'Esquina', ...LL(900, 0) }]));
writeFileSync(join(raw, 'paseos', 'juguete.osm.json'), JSON.stringify([{ k: 'n1', t: { tourism: 'viewpoint', name: 'Mirador' }, ...LL(900, 600) }, { k: 'w2', t: { highway: 'pedestrian', name: 'Peatonal' }, ...LL(450, 0), g: linea([[0, 0], [900, 0]]) }]));
writeFileSync(join(raw, 'paseos', 'juguete.wv.json'), JSON.stringify({ ciudad: 'juguete', es: [{ idioma: 'es', titulo: 'Juguete', revid: 1, texto: 'x' }, { idioma: 'es', titulo: 'Juguete/Centro', revid: 2, texto: 'y' }], en: [] }));
const DEF = { id: 'w-juguete-puerto', nombre: TXT.nombre, wiki: 'Toy Square', anclas: ['wd:Q9', 'osm:w2@0.5', 'wd:Q10', 'osm:n1'], desde: 'Puerto', hasta: 'Mirador', desc: TXT.desc, tip: TXT.tip,
  nombra: ['b:wd-Q1'], hechos: [{ dato: 'calle peatonal', fuente: 'osm:w2' }, { dato: 'mirador', fuente: 'osm:n1' }, { dato: 'referencia general', fuente: 'wikivoyage:es:Juguete' }], refs: ['Wikivoyage'] };
const datos = await A.cargarDatos(raw, 'juguete', { lugares: LUGARES });
t(datos.belanco['wd-Q1'] && datos.wd.Q9 && datos.osm.w2 && datos.osm.w2.g.length > 10 && datos.wikis.has('Toy Square') && datos.wikis.has('Toy Museum') && datos.wv.es.length === 2 && datos.wv.en.length === 0, 'cargarDatos junta los lugares de Belanco, las filas de Wikidata, los elementos de OSM, los títulos de Wikipedia y los artículos de Wikivoyage', Object.keys(datos));
const puntos = DEF.anclas.map(r => A.resolver(r, datos)).map(a => [a.lat, a.lng]);
const geo = TB.map(([lat, lng]) => [lng, lat]);
const rutaOk = { anclas: DEF.anclas, puntos, pedido: 'https://ejemplo/…', cuando: '2026-12-18T12:00:00Z', respuesta: { code: 'Ok', routes: [{ distance: pathLenKm(TB) * 1000, duration: 1000, geometry: { type: 'LineString', coordinates: geo } }], waypoints: [] } };
const DEF2 = { ...DEF, id: 'w-juguete-lejos', nombre: 'Paseo que nombra una torre lejana', nombra: ['b:wd-Q2'] };            // nombra algo a kilómetros: se descarta
const DEF3 = { ...DEF, id: 'w-juguete-viejo', nombre: 'Paseo con el trazado hecho con otras anclas', anclas: ['wd:Q9', 'wd:Q10', 'osm:n1'] };   // el trazado guardado es de otras anclas
const DEF4 = { ...DEF, id: 'w-juguete-sinruta', nombre: 'Paseo todavía sin trazar' };
const DEF5 = { ...DEF, id: 'w-juguete-sinfuente', nombre: 'Paseo con un hecho sin fuente comprobable', hechos: [{ dato: 'algo', fuente: 'osm:w999' }] };
writeFileSync(join(raw, 'paseos', 'juguete.rutas.json'), JSON.stringify({ 'w-juguete-puerto': rutaOk, 'w-juguete-lejos': rutaOk, 'w-juguete-viejo': rutaOk, 'w-juguete-sinfuente': rutaOk }));
const res = await GEN.generarCiudad('juguete', { rawDir: raw, defs: [DEF, DEF2, DEF3, DEF4, DEF5], outDir: out, ctrlDir: ctl, lugares: LUGARES, ciudad: { id: 'juguete', name: 'Juguete', walkFactor: 1.2 } });
t(JSON.stringify(res.escritos) === JSON.stringify(['w-juguete-puerto']), 'generarCiudad: escribe solo el paseo que pasa todos los controles', res.escritos);
const desc = Object.fromEntries((res.descartados || []).map(d => [d.id, d.fallas.join(' | ')]));
t(/Torre lejana/.test(desc['w-juguete-lejos'] || ''), '…descarta el que nombra un lugar lejano, con su motivo', desc['w-juguete-lejos']);
t(/trazado viejo|otras anclas/i.test(desc['w-juguete-viejo'] || ''), '…descarta el que tiene un trazado hecho con otras anclas («trazado viejo»)', desc['w-juguete-viejo']);
t(/sin trazado|falta el trazado/i.test(desc['w-juguete-sinruta'] || ''), '…descarta el que todavía no fue trazado', desc['w-juguete-sinruta']);
t(/osm:w999/.test(desc['w-juguete-sinfuente'] || ''), '…descarta el que cita como fuente algo que no está en los datos bajados', desc['w-juguete-sinfuente']);
const ap = d => GEN.armarPaseo(d, { ruta: rutaOk, datos, ciudad: { id: 'juguete', walkFactor: 1 } });
t(ap(DEF).paseo && ap(DEF).fallas.length === 0, '(control de la prueba) armarPaseo arma el paseo bueno', ap(DEF).fallas);
const sinHechos = ap({ ...DEF, hechos: [], refs: undefined });
t(!sinHechos.paseo && /no cita ninguna fuente/i.test(sinHechos.fallas.join(' ')), 'armarPaseo: un paseo sin ningún hecho con su fuente se descarta', sinHechos.fallas);
t(!ap({ ...DEF, refs: ['Wikidata'] }).paseo && /refs/i.test(ap({ ...DEF, refs: ['Wikidata'] }).fallas.join(' ')), 'armarPaseo: las referencias declaradas tienen que ser las que citan los hechos', ap({ ...DEF, refs: ['Wikidata'] }).fallas);
const conWd = ap({ ...DEF, refs: undefined, hechos: [...DEF.hechos, { dato: 'plaza', fuente: 'wikidata:Q9' }] });
t(conWd.paseo && JSON.stringify(conWd.paseo.fuentes) === '["Wikivoyage","Wikidata"]', 'armarPaseo: sin «refs», las fuentes salen de lo que citan los hechos, en un orden fijo', conWd.paseo ? conWd.paseo.fuentes : conWd.fallas);
const { wiki: _w, ...DEFsinWiki } = DEF, sw = ap(DEFsinWiki);
t(sw.paseo && sw.paseo.wiki === null && JSON.stringify(Object.keys(sw.paseo)) === JSON.stringify(Object.keys(ap(DEF).paseo)), 'armarPaseo: sin «wiki» el paseo lleva wiki: null (la misma forma que los demás)', sw.paseo ? Object.keys(sw.paseo) : sw.fallas);
const TIPDIR = 'Empezá por el puerto: el mirador queda para el final.', cd = ap({ ...DEF, tip: TIPDIR, dir: 'rec' });
t(cd.paseo && cd.paseo.dir === 'rec' && Object.keys(cd.paseo).join() === 'id,name,wiki,km,visit,desc,tip,desde,hasta,dir,fuentes,path,traza' && !ap({ ...DEF, tip: TIPDIR }).paseo, 'armarPaseo: «dir» va después de las puntas; el mismo consejo sin «dir» se descarta', cd.paseo ? Object.keys(cd.paseo) : cd.fallas);
const ds = ap({ ...DEF, id: 'w-puerto', deSiempre: true }), dsd = ap({ ...DEF, id: 'w-puerto', deSiempre: true, tip: TIPDIR, dir: 'rec' });
t(ds.paseo && ds.paseo.id === 'w-puerto' && ds.paseo.deSiempre === true && Object.keys(ds.paseo).join() === 'id,name,wiki,km,visit,desc,tip,desde,hasta,deSiempre,fuentes,path,traza'
  && dsd.paseo && Object.keys(dsd.paseo).join() === 'id,name,wiki,km,visit,desc,tip,desde,hasta,dir,deSiempre,fuentes,path,traza' && !ap({ ...DEF, id: 'w-puerto' }).paseo && !('deSiempre' in ap(DEF).paseo),
  'armarPaseo: un paseo «de siempre» conserva su id y lleva deSiempre: true (después de las puntas y del sentido); sin declararlo, ese id se descarta', ds.paseo ? Object.keys(ds.paseo) : ds.fallas);
const movida = { ...rutaOk, puntos: rutaOk.puntos.map((q, i) => (i === 1 ? [q[0] + 0.0005, q[1]] : q)) };
t(/trazado viejo/i.test(GEN.armarPaseo(DEF, { ruta: movida, datos, ciudad: { id: 'juguete', walkFactor: 1 } }).fallas.join(' ')), 'armarPaseo: si un ancla cambió de lugar desde que se pidió el recorrido, el trazado es viejo', GEN.armarPaseo(DEF, { ruta: movida, datos, ciudad: { id: 'juguete', walkFactor: 1 } }).fallas);
t(GEN.fuenteDe('wikivoyage:es:Juguete/Centro', datos) === 'Wikivoyage' && GEN.fuenteDe('wikivoyage:es:Otra', datos) === null && GEN.fuenteDe('wikivoyage:en:Juguete', datos) === null && GEN.fuenteDe('osm:w2', datos) === 'OpenStreetMap' && GEN.fuenteDe('wikidata:Q1', datos) === 'Wikidata' && GEN.fuenteDe('komoot:1', datos) === null,
  'fuenteDe: una fuente vale si es un elemento de OpenStreetMap, una fila de Wikidata (o un lugar de Belanco con ese Q) o un artículo de Wikivoyage bajado, en ese idioma; cualquier otra, no');
const archivo = join(out, 'juguete.js');
t(existsSync(archivo) && /No se edita a mano/.test(readFileSync(archivo, 'utf8')) && /OpenStreetMap/.test(readFileSync(archivo, 'utf8')), 'el archivo de la ciudad dice que es generado y de dónde sale el recorrido');
const { PASEOS } = existsSync(archivo) ? await import(pathToFileURL(archivo).href) : { PASEOS: [] };
const w = PASEOS[0] || {};
t(PASEOS.length === 1 && w.id === 'w-juguete-puerto' && w.name === TXT.nombre && w.desde === 'Puerto' && w.hasta === 'Mirador' && w.desc === TXT.desc && w.tip === TXT.tip, 'el paseo generado lleva id, nombre, puntas y textos de la definición', w);
t(w.traza && w.path && w.path.length <= 12 && w.path.every(p => w.traza.some(q => q[0] === p[0] && q[1] === p[1])) && cerca(w.km, pathLenKm(w.traza), 0.006), '…traza, resumen de hasta 12 puntos de la traza y km = largo de la traza', [w.km, w.path && w.path.length]);
t(w.visit === C.minutos(w.km, 1.2) && w.wiki === 'Toy_Square' && JSON.stringify(w.fuentes) === '["Wikivoyage"]' && !('anclas' in w) && !('hechos' in w), '…minutos por la fórmula con las cuestas de la ciudad, wiki con guiones bajos, fuentes; y nada del andamiaje (anclas, hechos)', [w.visit, w.wiki, w.fuentes]);
t(JSON.stringify(Object.keys(w)) === JSON.stringify(['id', 'name', 'wiki', 'km', 'visit', 'desc', 'tip', 'desde', 'hasta', 'fuentes', 'path', 'traza']), '…con los campos en un orden fijo (sin «dir» si no se declaró)', Object.keys(w));
const reg = existsSync(join(ctl, 'juguete.json')) ? JSON.parse(readFileSync(join(ctl, 'juguete.json'), 'utf8')) : {};
const rg = (reg.paseos || {})['w-juguete-puerto'] || {};
t(reg.ciudad === 'juguete' && rg.anclas && rg.anclas.length === 4 && rg.anclas.every(a => a.ref && typeof a.lat === 'number' && a.distM <= 40) && rg.nombrados[0].nombre === 'Museo de juguete' && rg.hechos.length === 3 && rg.ruta && /^[0-9a-f]{64}$/.test(rg.ruta.sha256) && rg.valores.km > 1,
  'el registro de controles guarda las anclas resueltas con su distancia a la traza, los lugares nombrados, los hechos con su fuente, los valores medidos y la huella del trazado crudo', rg);
t(reg.descartados && Object.keys(reg.descartados).length === 4, '…y los descartados con su motivo', reg.descartados && Object.keys(reg.descartados));
t(/w-juguete-puerto/.test(res.informe) && /descartad/i.test(res.informe) && /Torre lejana/.test(res.informe), 'el informe en texto lista lo generado y lo descartado con su motivo', (res.informe || '').slice(0, 200));
const antes = existsSync(archivo) ? readFileSync(archivo, 'utf8') : '';
const res2 = await GEN.generarCiudad('juguete', { rawDir: raw, defs: [DEF, DEF2, DEF3, DEF4, DEF5], outDir: out, ctrlDir: ctl, lugares: LUGARES, ciudad: { id: 'juguete', name: 'Juguete', walkFactor: 1.2 } });
t(res2.escritos.length === 1 && antes.length > 200 && readFileSync(archivo, 'utf8') === antes && JSON.stringify(JSON.parse(readFileSync(join(ctl, 'juguete.json'), 'utf8'))) === JSON.stringify(reg), 'generar dos veces con lo mismo da exactamente lo mismo (sin fechas de hoy ni orden al azar)');
const dudoso = await GEN.generarCiudad('juguete', { rawDir: raw, defs: [{ ...DEF, nombra: [] }, { ...DEF, id: 'w-juguete-dos', nombre: 'Segundo paseo, casi igual al primero', nombra: [] }], outDir: join(raiz, 'out2'), ctrlDir: join(raiz, 'ctl2'), lugares: LUGARES, ciudad: { id: 'juguete', name: 'Juguete', walkFactor: 1 },
  rutas: { 'w-juguete-puerto': rutaOk, 'w-juguete-dos': rutaOk } });
t(dudoso.escritos.length === 1 && dudoso.descartados.length === 1 && /w-juguete-puerto/.test(dudoso.descartados[0].fallas.join(' ')), 'dos paseos iguales en la misma ciudad: el segundo se descarta por superponerse con el primero', dudoso.descartados);
mkdirSync(join(raiz, 'out3'), { recursive: true }); writeFileSync(join(raiz, 'out3', 'juguete.js'), 'export const PASEOS = [];\n');   // quedó de una corrida anterior
const sinNada = await GEN.generarCiudad('juguete', { rawDir: raw, defs: [DEF2], outDir: join(raiz, 'out3'), ctrlDir: join(raiz, 'ctl3'), lugares: LUGARES, ciudad: { id: 'juguete', name: 'Juguete', walkFactor: 1 } });
t(sinNada.escritos.length === 0 && !existsSync(join(raiz, 'out3', 'juguete.js')) && existsSync(join(raiz, 'ctl3', 'juguete.json')), 'una ciudad que se queda sin ningún paseo no deja archivo de paseos, ni siquiera el de una corrida anterior (la app lo dice en vez de inventarlo), pero sí el registro de por qué');

// =============== descargas (scripts/importador/descargar.mjs): solo las partes puras, sin red ===============
const D = await imp('../../scripts/importador/descargar.mjs');
const hay = n => typeof D[n] === 'function';
t(!D.__falta && ['overpassPaseos', 'reducirOsmPaseos', 'urlWikivoyage', 'articuloWv', 'urlRuta', 'respuestaRuta', 'rutasPendientes'].every(hay) && !!D.WV_TITULOS, 'descargar.mjs exporta las partes puras de las etapas de paseos', D.__falta || ['overpassPaseos', 'reducirOsmPaseos', 'urlWikivoyage', 'articuloWv', 'urlRuta', 'respuestaRuta', 'rutasPendientes'].filter(n => !hay(n)));
if (!D.__falta && hay('overpassPaseos') && hay('rutasPendientes')) {
  const q = D.overpassPaseos({ s: 59.8, w: 10.6, n: 60.0, e: 10.9 }, { lugares: [{ lat: 59.9066, lng: 10.7362 }, { lat: 59.9172, lng: 10.7275 }], calles: ['Karl Johans gate', 'Calle (rara) 1.5'], extras: ['w123', 'n45', 'r6'] });
  t(/^\[out:json\]\[timeout:\d+\];/.test(q) && q.includes('(59.8,10.6,60,10.9)'), 'overpassPaseos: consulta en JSON, con tope de tiempo y dentro de la caja de la ciudad (sur, oeste, norte, este)', q.slice(0, 160));
  t(/way\["highway"~"\^\(pedestrian\|footway\|path\|steps[^"]*\)\$"\]\["name"\]/.test(q) && /"tourism"="viewpoint"/.test(q) && /"place"="square"/.test(q) && /\["bridge"\]\["name"\]/.test(q) && /"man_made"="pier"/.test(q), '…pide calles peatonales, senderos y escaleras con nombre, puentes y muelles con nombre, miradores y plazas');
  t(q.includes('way(around:300,59.9066,10.7362)["highway"]["name"]') && q.includes('(around:300,59.9172,10.7275)') && /motorway/.test(q), '…y las calles con nombre a 300 m o menos de cada lugar de Belanco (sin autopistas)');
  t(q.includes('["name"~"^(Karl Johans gate|Calle \\\\(rara\\\\) 1\\\\.5)$"]'), '…y las calles pedidas por nombre exacto, con los signos de la expresión escapados', q.split('\n').find(l => /Karl Johans/.test(l)));
  t(q.includes('way(id:123)') && q.includes('node(id:45)') && q.includes('relation(id:6)'), '…y los elementos pedidos por número');
  t(/out tags geom;/.test(q) && /out tags center;/.test(q), '…las líneas con su recorrido y las áreas solo con su centro');
  t(/relation\["route"~"\^\(foot\|hiking\)\$"\]\["name"\]\(59\.8,10\.6,60,10\.9\)->\.rutas;/.test(q) && q.includes('way(r.rutas)(59.8,10.6,60,10.9);') && /\.rutas out body center;/.test(q),
    '…y los senderos señalizados con nombre: la ruta con la lista de sus tramos, y sus tramos (tengan nombre o no) dentro de la caja de la ciudad', q.split('\n').filter(l => /rutas/.test(l)));
  t(/nwr\["tourism"~"\^\(artwork\|attraction\)\$"\]\["name"\]/.test(q) && /nwr\["amenity"="fountain"\]\["name"\]/.test(q) && /nwr\["historic"\]\["name"\]\["memorial"!~"\^\(stolperstein\|plaque\)\$"\]/.test(q),
    '…y esculturas, monumentos y fuentes con nombre (sin placas ni piedras de tropiezo), para tener por dónde pasar dentro de un parque', q.split('\n').filter(l => /artwork|fountain|historic/.test(l)));
  const q0 = D.overpassPaseos({ s: 1, w: 2, n: 3, e: 4 }, {});
  t(!/name"~"\^\(\)/.test(q0) && !/id:\)/.test(q0) && !/around/.test(q0), 'overpassPaseos sin lugares, calles ni extras no deja cláusulas vacías', q0);
  t(!!tira(() => D.overpassPaseos({ s: 1, w: 2, n: 3, e: 4 }, { extras: ['x1'] })) && !!tira(() => D.overpassPaseos({ s: 1, w: 2, n: 3, e: 4 }, { calles: ['con "comillas"'] })), '…y rechaza un extra mal escrito o un nombre con comillas (no se arma una consulta con texto raro)');

  const crudoOsm = { elements: [
    { type: 'way', id: 9, tags: { highway: 'pedestrian', name: 'Peatonal', source: 'x', created_by: 'y', surface: 'paving_stones' }, bounds: { minlat: 1, minlon: 2, maxlat: 1.002, maxlon: 2.004 }, geometry: [{ lat: 1.00000049, lon: 2 }, { lat: 1.001, lon: 2.002 }, { lat: 1.002, lon: 2.004 }] },
    { type: 'node', id: 5, lat: 1.5, lon: 2.5, tags: { tourism: 'viewpoint', name: 'Mirador', 'name:es': 'Mirador del Sur' } },
    { type: 'way', id: 7, center: { lat: 1.2, lon: 2.2 }, tags: { place: 'square', name: 'Plaza' } },
    { type: 'relation', id: 3, center: { lat: 1.3, lon: 2.3 }, tags: { route: 'foot', name: 'Camino' } },
    { type: 'node', id: 6, lat: 1, lon: 2 },                                    // sin etiquetas: no sirve
    { type: 'way', id: 8, tags: { highway: 'footway', name: 'Sin lugar' } },    // sin coordenadas: no sirve
  ] };
  const red = D.reducirOsmPaseos(crudoOsm);
  t(JSON.stringify(red.map(e => e.k)) === '["n5","w7","w9","r3"]', 'reducirOsmPaseos: una fila por elemento con etiquetas y lugar, con su clave (n…, w…, r…), en un orden fijo', red.map(e => e.k));
  const w9 = red.find(e => e.k === 'w9') || {};
  t(w9.g && w9.g.length === 3 && w9.g[0][0] === 1 && w9.g[2][1] === 2.004 && cerca(w9.lat, 1.001, 1e-9) && cerca(w9.lng, 2.002, 1e-9), '…una vía trae su recorrido [latitud, longitud] con 6 decimales y su centro', w9);
  t(w9.t && w9.t.highway === 'pedestrian' && w9.t.surface === 'paving_stones' && !('source' in w9.t) && !('created_by' in w9.t) && red[0].t['name:es'] === 'Mirador del Sur' && !red.find(e => e.k === 'w7').g, '…guarda solo las etiquetas que sirven, y un área queda con su centro, sin recorrido');

  const conRuta = D.reducirOsmPaseos({ elements: [
    { type: 'way', id: 21, tags: { highway: 'footway' }, geometry: [{ lat: 1, lon: 2 }, { lat: 1.001, lon: 2 }] },              // tramo de la ruta, sin nombre
    { type: 'way', id: 22, tags: { highway: 'path', name: 'Sendero' }, geometry: [{ lat: 1.001, lon: 2 }, { lat: 1.002, lon: 2 }] },
    { type: 'relation', id: 30, center: { lat: 1.001, lon: 2 }, tags: { route: 'foot', name: 'Camino del río' },
      members: [{ type: 'way', ref: 22, role: '' }, { type: 'way', ref: 21, role: '' }, { type: 'way', ref: 99, role: '' }, { type: 'node', ref: 5, role: 'guidepost' }] },
    { type: 'relation', id: 31, center: { lat: 1.3, lon: 2.3 }, tags: { place: 'square', name: 'Plaza grande' }, members: [{ type: 'way', ref: 21, role: 'outer' }] },
  ] });
  const r30 = conRuta.find(e => e.k === 'r30') || {};
  t(JSON.stringify(r30.m) === '["w22","w21"]' && !r30.g && conRuta.some(e => e.k === 'w21' && e.g), 'reducirOsmPaseos: una ruta señalizada guarda la lista de sus tramos bajados, en su orden (los que quedaron fuera de la ciudad no figuran), y un tramo sin nombre se conserva', r30);
  t(!('m' in (conRuta.find(e => e.k === 'r31') || { m: 1 })), '…y lo que no es una ruta (una plaza hecha de varias partes) no lleva lista de tramos', conRuta.find(e => e.k === 'r31'));

  const u = D.urlWikivoyage('es', 'Ámsterdam');
  t(u.startsWith('https://es.wikivoyage.org/w/api.php?') && /action=query/.test(u) && /titles=%C3%81msterdam/.test(u) && /redirects=1/.test(u) && /rvprop=ids%7Ctimestamp%7Ccontent/.test(u) && /format=json/.test(u) && /formatversion=2/.test(u), 'urlWikivoyage: la API de MediaWiki de Wikivoyage en ese idioma, con el título codificado y las redirecciones resueltas', u);
  t(!!tira(() => D.urlWikivoyage('de', 'Oslo')) && !!tira(() => D.urlWikivoyage('es.evil.example/', 'Oslo')), '…solo en español o en inglés');
  const art = D.articuloWv({ query: { pages: [{ pageid: 1, title: 'Oslo', fullurl: 'https://en.wikivoyage.org/wiki/Oslo', revisions: [{ revid: 77, timestamp: '2026-11-02T10:00:00Z', slots: { main: { content: 'Texto del artículo' } } }] }] } }, 'en', 'Oslo');
  t(art && art.idioma === 'en' && art.titulo === 'Oslo' && art.revid === 77 && art.fecha === '2026-11-02T10:00:00Z' && art.url === 'https://en.wikivoyage.org/wiki/Oslo' && /CC BY-SA/.test(art.licencia) && art.texto === 'Texto del artículo', 'articuloWv: guarda el título, la revisión, la fecha, la dirección, la licencia y el texto', art);
  t(D.articuloWv({ query: { pages: [{ title: 'Nada', missing: true }] } }, 'en', 'Nada') === null && D.articuloWv({}, 'en', 'x') === null, '…y null si el artículo no existe');
  t(['oslo', 'hallstatt', 'amsterdam', 'estambul', 'florencia', 'budapest', 'atenas', 'sevilla', 'oporto', 'dubrovnik', 'salzburgo', 'innsbruck', 'graz', 'linz', 'melk', 'zellamsee',
    'milan', 'napoles', 'bolonia', 'verona', 'palermo', 'siena', 'pisa', 'sorrento', 'turin', 'amalfi', 'taormina', 'catania', 'genova', 'bari', 'positano', 'matera', 'lucca', 'padua', 'ravena', 'perugia', 'asis', 'sangimignano', 'alberobello', 'lecce', 'siracusa', 'laspezia', 'monterosso', 'portofino', 'venecia',
    'granada', 'valencia', 'sansebastian', 'malaga', 'palma', 'toledo', 'cordoba', 'bilbao', 'segovia', 'salamanca', 'girona', 'santiago', 'ronda', 'cadiz', 'alicante', 'marbella', 'zaragoza', 'tarragona', 'ibiza',
    'niza', 'estrasburgo', 'lyon', 'burdeos', 'marsella', 'cannes', 'annecy', 'colmar', 'avinon', 'toulouse', 'carcasona', 'aixenprovence', 'antibes', 'saintmalo', 'montsaintmichel', 'ruan', 'nantes', 'lille', 'montpellier',
    'hamburgo', 'colonia', 'nuremberg', 'heidelberg', 'dresde', 'francfort', 'dusseldorf', 'stuttgart', 'bremen', 'leipzig', 'rothenburg', 'lubeck', 'potsdam', 'friburgo', 'bamberg', 'ratisbona', 'wurzburgo', 'aquisgran', 'treveris', 'badenbaden',
    'zurich', 'lucerna', 'interlaken', 'ginebra', 'zermatt', 'berna', 'basilea', 'grindelwald', 'lauterbrunnen', 'montreux', 'lausana', 'lugano', 'stmoritz',
    'roterdam', 'lahaya', 'utrecht', 'delft', 'giethoorn',
    'brujas', 'bruselas', 'gante', 'amberes', 'lovaina',
    'lagos', 'faro', 'sintra', 'cascais', 'coimbra', 'evora',
    'oxford', 'glasgow', 'bath', 'manchester', 'liverpool', 'cambridge', 'belfast', 'york', 'brighton', 'canterbury', 'windsor', 'stratford', 'cardiff', 'inverness', 'standrews', 'stirling', 'edimburgo',
    'copenhague', 'estocolmo', 'bergen', 'alesund', 'tromso', 'stavanger', 'trondheim', 'gotemburgo', 'malmo', 'uppsala', 'visby', 'aarhus', 'odense', 'roskilde', 'helsinki', 'turku', 'rovaniemi', 'tampere', 'reikiavik', 'akureyri', 'tallin', 'tartu', 'riga', 'jurmala', 'vilna', 'kaunas',
    'dublin', 'killarney', 'galway', 'cork', 'kilkenny', 'cracovia', 'varsovia', 'gdansk', 'breslavia', 'poznan', 'zakopane', 'ceskykrumlov', 'karlovyvary', 'kutnahora', 'eger', 'pecs', 'bratislava', 'vaduz', 'luxemburgo', 'monaco', 'sanmarino', 'split', 'zagreb', 'zadar', 'rovinj', 'pula', 'hvar', 'sibenik', 'liubliana', 'bled', 'piran', 'maribor', 'sarajevo', 'mostar', 'kotor', 'cetinje', 'belgrado', 'santorini', 'rodas', 'lacanea', 'salonica', 'mikonos', 'heraclion', 'bucarest', 'brasov', 'sibiu', 'sighisoara', 'clujnapoca', 'timisoara', 'sofia', 'plovdiv', 'velikotarnovo', 'ohrid', 'skopie', 'prizren', 'tirana', 'berat', 'gjirokaster', 'saranda', 'lavaleta'].every(c => D.WV_TITULOS[c] && D.WV_TITULOS[c].es.length >= 1 && D.WV_TITULOS[c].en.length >= 1), 'WV_TITULOS: las 235 ciudades tienen su artículo en español y en inglés');
  t(['paris', 'roma'].every(c => D.WV_TITULOS[c] && D.WV_TITULOS[c].es.length === 1 && D.WV_TITULOS[c].en.length >= 9 && D.WV_TITULOS[c].en.every(x => x === D.WV_TITULOS[c].en[0] || x.startsWith(D.WV_TITULOS[c].en[0] + '/'))),
    'WV_TITULOS (v58.22): París y Roma piden el artículo de la ciudad y los de los distritos por donde van sus paseos');

  const ur = D.urlRuta([[59.9109, 10.7505], [59.91722, 10.7275001]]);
  t(ur === 'https://routing.openstreetmap.de/routed-foot/route/v1/driving/10.7505,59.9109;10.7275,59.91722?overview=full&geometries=geojson', 'urlRuta: el servicio de rutas a pie de OpenStreetMap, con los puntos en orden longitud,latitud (el mismo pedido que hace la app)', ur);
  t(!!tira(() => D.urlRuta([[59.9, 10.7]])) && !!tira(() => D.urlRuta([[59.9, 10.7], ['a', 1]])), '…con menos de dos puntos o un punto que no es un número, no arma el pedido');
  const rr = D.respuestaRuta({ code: 'Ok', routes: [{ distance: 1300.5, duration: 900, weight: 1, weight_name: 'duration', legs: [{ steps: [], summary: '' }], geometry: { type: 'LineString', coordinates: [[10.75, 59.91], [10.72, 59.92]] } }, { distance: 9 }], waypoints: [{ hint: 'AAAA', name: 'Karl Johans gate', location: [10.75, 59.91], distance: 3.2 }] });
  t(rr.code === 'Ok' && rr.routes.length === 1 && rr.routes[0].distance === 1300.5 && rr.routes[0].geometry.coordinates.length === 2 && !('legs' in rr.routes[0]) && rr.waypoints[0].name === 'Karl Johans gate' && rr.waypoints[0].distance === 3.2 && !('hint' in rr.waypoints[0]), 'respuestaRuta: de la respuesta se guarda el recorrido, su largo y dónde cayó cada punto; lo demás no', rr);
  t(D.respuestaRuta({ code: 'NoRoute', message: 'x' }).code === 'NoRoute' && D.respuestaRuta(null).code === 'sin respuesta', '…y una respuesta sin recorrido queda con su código');

  const dA = { id: 'w-juguete-a', anclas: ['wd:Q9', 'osm:w2@0.5', 'osm:n1'] }, dB = { id: 'w-juguete-b', anclas: ['wd:Q9', 'wd:Q10', 'osm:n1'] }, dC = { id: 'w-juguete-c', anclas: ['wd:Q9', 'b:no-existe', 'osm:n1'] };
  const ptsA = dA.anclas.map(r => A.resolver(r, datos)).map(a => [a.lat, a.lng]);
  const previas = { 'w-juguete-a': { anclas: dA.anclas, puntos: ptsA, respuesta: { code: 'Ok' } }, 'w-juguete-b': { anclas: ['wd:Q9', 'osm:n1'], puntos: [], respuesta: { code: 'Ok' } }, 'w-juguete-borrado': { anclas: [], puntos: [] } };
  const pe = D.rutasPendientes([dA, dB, dC], previas, datos);
  t(JSON.stringify(pe.pedir.map(x => x.id)) === '["w-juguete-b"]' && pe.pedir[0].puntos.length === 3 && pe.pedir[0].url === D.urlRuta(pe.pedir[0].puntos), 'rutasPendientes: se pide solo el paseo cuyas anclas cambiaron (o que no tiene trazado)', pe.pedir);
  t(Object.keys(pe.quedan).join() === 'w-juguete-a' && pe.errores.length === 1 && pe.errores[0].id === 'w-juguete-c' && /b:no-existe/.test(pe.errores[0].error), '…el que no cambió no se vuelve a pedir, el borrado de las definiciones se va, y el que tiene un ancla que no existe queda como error', [Object.keys(pe.quedan), pe.errores]);
  const movidas = { 'w-juguete-a': { anclas: dA.anclas, puntos: ptsA.map((q, i) => (i === 1 ? [q[0] + 0.001, q[1]] : q)), respuesta: { code: 'Ok' } } };
  t(D.rutasPendientes([dA], movidas, datos).pedir.length === 1, '…y si un ancla cambió de lugar (cambiaron los datos), también se vuelve a pedir');
  t(D.rutasPendientes([dA], { 'w-juguete-a': { anclas: dA.anclas, puntos: ptsA, respuesta: { code: 'NoRoute' } } }, datos).pedir.length === 1, '…lo mismo si el pedido anterior no dio un recorrido');
}

// con qué nombre se presentan los pedidos: el del importador, salvo en una prueba local (IMPORTADOR_UA)
// la consulta de paseos de una ciudad grande (Ámsterdam, Estambul) tarda más que los 60 s que el workflow le da a un pedido común:
// la descarga de fuentes espera lo que la consulta puede tardar en el servidor, diga lo que diga TIEMPO_PEDIDO
t(typeof D.tiempoPedido === 'function' && D.tiempoPedido({}) === 130000 && D.tiempoPedido({ TIEMPO_PEDIDO: '60000' }) === 60000, 'tiempoPedido: un pedido común espera lo que diga TIEMPO_PEDIDO (130 s si no dice nada)', typeof D.tiempoPedido);
if (typeof D.tiempoPedido === 'function') {
  t(D.tiempoPedido({ TIEMPO_PEDIDO: '60000' }, 185000) === 185000 && D.tiempoPedido({ TIEMPO_PEDIDO: '300000' }, 185000) === 300000 && D.tiempoPedido({ TIEMPO_PEDIDO: 'x' }, 0) === 130000, '…y una consulta que necesita más espera ese mínimo (nunca menos de lo que diga TIEMPO_PEDIDO)');
  const qT = D.overpassPaseos({ s: 1, w: 2, n: 3, e: 4 }, {}), seg = +(/\[timeout:(\d+)\]/.exec(qT) || [])[1];
  t(seg > 0 && D.ESPERA_PASEOS_MS >= (seg + 10) * 1000, 'la descarga de paseos espera al menos lo que la consulta puede correr en el servidor (su «timeout») más 10 s', [seg, D.ESPERA_PASEOS_MS]);
  const fuente = readFileSync(new URL('../../scripts/importador/descargar.mjs', import.meta.url), 'utf8');
  t(/overpass\(overpassPaseos\([^\n]*ESPERA_PASEOS_MS\)/.test(fuente) && /AbortSignal\.timeout\(tiempoPedido\(process\.env, minimo\)\)/.test(fuente), '…y ese mínimo llega de verdad al pedido (paseosf se lo pasa a la consulta y el pedido lo usa)');
}
t(typeof D.agente === 'function' && D.agente({}) === D.UA && /belanco\.app/.test(D.UA), 'agente: sin nada puesto, los pedidos se presentan como el importador de Belanco', typeof D.agente);
if (typeof D.agente === 'function') {
  t(D.agente({ IMPORTADOR_UA: 'prueba-local/1.0' }) === 'prueba-local/1.0', '…para una prueba local se puede poner otro nombre');
  t(D.agente({ IMPORTADOR_UA: 'x\r\nHost: otro' }) === D.UA && D.agente({ IMPORTADOR_UA: '' }) === D.UA && D.agente({ IMPORTADOR_UA: 'a'.repeat(200) }) === D.UA, '…que no puede traer saltos de línea, quedar vacío ni ser larguísimo: ahí vale el del importador');
}

// =============== la línea de comandos ===============
// Con una ciudad real (Belgrado: sus lugares salen de los datos de la app) y definiciones de prueba en una carpeta aparte.
import { spawnSync } from 'node:child_process';
const defsDir = join(raiz, 'defs'), rawCli = join(raiz, 'rawcli'), outCli = join(raiz, 'outcli'), ctlCli = join(raiz, 'ctlcli'), infCli = join(raiz, 'informe.md');
mkdirSync(defsDir, { recursive: true }); mkdirSync(join(rawCli, 'paseos'), { recursive: true });
writeFileSync(join(defsDir, 'belgrado.mjs'), 'export default ' + JSON.stringify([{ ...DEF, id: 'w-belgrado-prueba', anclas: ['b:wd-Q804208', 'b:wd-Q1277393', 'b:no-existe'], nombra: [], hechos: [{ dato: 'x', fuente: 'wikidata:Q804208' }], refs: ['Wikidata'], wiki: undefined }]) + ';\n');
const cli = (...a) => spawnSync(process.execPath, ['scripts/paseos/generar.mjs', ...a], { cwd: new URL('../..', import.meta.url), encoding: 'utf8' });
const c0 = cli();
t(c0.status === 1 && /--raw/.test(c0.stderr), 'línea de comandos: sin --raw termina con error y dice qué falta', [c0.status, c0.stderr.slice(0, 120)]);
const c1 = cli('--raw', rawCli, '--defs', defsDir, 'atenas');
t(c1.status === 1 && /atenas/.test(c1.stderr), '…una ciudad sin definiciones es un error que la nombra', [c1.status, c1.stderr.slice(0, 160)]);
const c2 = cli('--raw', rawCli, '--defs', defsDir, '--out', outCli, '--controles', ctlCli, '--informe', infCli);
t(c2.status === 0 && /belgrado: 0 paseo\(s\), 1 descartado\(s\)/.test(c2.stdout) && /b:no-existe/.test(c2.stdout) && /sin trazado/.test(c2.stdout), '…sin nombrar ciudades toma las que tienen definiciones; dice cuántos paseos salieron y por qué se descartó cada uno', [c2.status, c2.stdout.slice(0, 300), c2.stderr.slice(0, 200)]);
t(existsSync(join(ctlCli, 'belgrado.json')) && !existsSync(join(outCli, 'belgrado.js')) && existsSync(infCli) && /w-belgrado-prueba/.test(readFileSync(infCli, 'utf8')), '…escribe el registro de controles y el informe donde se le pide, y ningún archivo de paseos si no quedó ninguno');
rmSync(raiz, { recursive: true, force: true });

// =============== explorar.mjs: buscar en lo bajado las calles y los puntos para las anclas ===============
const X = await imp('../../scripts/paseos/explorar.mjs');
t(!X.__falta, 'existe scripts/paseos/explorar.mjs', X.__falta);
if (!X.__falta) {
  const via = (k, name, pts, extra = {}) => ({ k, t: { name, highway: 'pedestrian', ...extra }, lat: pts[0][0], lng: pts[0][1], g: pts });
  const filasX = [
    via('w3', 'Calle Larga', linea([[400, 0], [900, 0]], 100)),                 // el tramo del medio
    via('w1', 'Calle Larga', linea([[0, 0], [400, 0]], 100)),                   // el primero
    via('w2', 'Calle Larga', linea([[1500, 0], [900, 0]], 100)),                // el último, dibujado al revés
    via('w9', 'Calle Larga', linea([[3000, 500], [3200, 500]], 100)),           // un pedazo suelto con el mismo nombre
    via('w5', 'Pasaje Corto', linea([[400, 0], [400, 150]], 50), { highway: 'steps' }),
    { k: 'n7', t: { tourism: 'viewpoint', name: 'Mirador' }, lat: P(700, 40)[0], lng: P(700, 40)[1] },
    { k: 'w8', t: { name: 'Plaza', place: 'square' }, lat: P(100, 100)[0], lng: P(100, 100)[1] },   // un área: sin recorrido
  ];
  const calles = X.callesDe(filasX);
  t(calles.length === 2 && calles[0].nombre === 'Calle Larga' && calles[0].vias.length === 4 && cerca(calles[0].km, 1.7, 0.01) && calles[1].nombre === 'Pasaje Corto' && cerca(calles[1].km, 0.15, 0.01),
    'callesDe: junta las vías por nombre, la más larga primero, y no cuenta lo que no es una línea', calles.map(c => [c.nombre, c.km, c.vias.length]));
  t(calles[0].tipos.pedestrian === 4 && calles[1].tipos.steps === 1, '…y dice de qué tipo son sus tramos', calles.map(c => c.tipos));
  const cad = X.cadenas(calles[0].vias);
  t(cad.length === 2 && cad[0].tramos.map(x => x.k).join() === 'w1,w3,w2' && cad[0].tramos[2].inv === true && cad[0].tramos[0].inv === false && cad[0].tramos[1].inv === false && cerca(cad[0].km, 1.5, 0.01),
    'cadenas: ordena los tramos de una calle de punta a punta (de oeste a este), marcando el que está dibujado al revés', cad.map(c => [c.km, c.tramos.map(x => x.k + (x.inv ? '~' : ''))]));
  t(cad[1].tramos.length === 1 && cad[1].tramos[0].k === 'w9' && cerca(cad[1].km, 0.2, 0.01), '…y deja aparte el pedazo suelto, después del largo', cad[1]);
  t(cerca(cad[0].tramos[0].desdeKm, 0, 0.001) && cerca(cad[0].tramos[1].desdeKm, 0.4, 0.01) && cerca(cad[0].tramos[2].desdeKm, 0.9, 0.01), '…con el kilómetro de la calle donde empieza cada tramo', cad[0].tramos.map(x => x.desdeKm));
  t(cerca(cad[0].desde[1], P(0, 0)[1], 1e-5) && cerca(cad[0].hasta[1], P(1500, 0)[1], 1e-5), '…y las dos puntas de la cadena', [cad[0].desde, cad[0].hasta]);
  const fr = X.fraccionCerca(filasX[2].g, LL(1200, 30));   // w2 va de 1.500 a 900: x = 1.200 queda en la mitad
  t(cerca(fr.f, 0.5, 0.01) && cerca(fr.d, 30, 2), 'fraccionCerca: a qué fracción del largo de la vía queda su punto más cercano a un lugar, y a cuántos metros', fr);
  const fr0 = X.fraccionCerca(filasX[2].g, LL(1600, 0));
  t(fr0.f === 0 && cerca(fr0.d, 100, 2), '…y pasada la punta, la fracción es la de la punta', fr0);
  const cc = X.cercaDe(filasX, LL(700, 0), 120);
  t(cc.length === 2 && cc[0].k === 'w3' && cerca(cc[0].d, 0, 1) && cerca(cc[0].f, 0.6, 0.01) && cc[1].k === 'n7' && cerca(cc[1].d, 40, 2) && cc[1].f === undefined,
    'cercaDe: lo que hay a tantos metros o menos de un punto, lo más cercano primero; en una vía, con la fracción lista para escribir el ancla', cc);
  t(cc[0].nombre === 'Calle Larga' && cc[0].que === 'highway=pedestrian' && cc[1].que === 'tourism=viewpoint', '…con el nombre y qué es cada cosa', cc.map(x => [x.nombre, x.que]));
  t(X.cercaDe(filasX, LL(100, 100), 30).some(x => x.k === 'w8') && !X.cercaDe(filasX, LL(100, 100), 30).some(x => x.k === 'w1'), '…un área cuenta por su centro, y lo que queda más lejos no aparece', X.cercaDe(filasX, LL(100, 100), 30));
  const filasR = [...filasX, via('w40', undefined, linea([[0, 300], [500, 300]], 100), { highway: 'footway' }), via('w41', 'Costanera', linea([[500, 300], [800, 300]], 100)),
    { k: 'r50', t: { route: 'foot', name: 'Camino del río' }, lat: P(400, 300)[0], lng: P(400, 300)[1], m: ['w41', 'w40', 'w77'] },
    { k: 'r51', t: { route: 'hiking', name: 'Ruta sin tramos' }, lat: 1, lng: 2 }];
  const rutasX = X.rutasDe(filasR);
  t(rutasX.length === 2 && rutasX[0].nombre === 'Camino del río' && rutasX[0].k === 'r50' && rutasX[0].vias.map(v => v.k).join() === 'w41,w40' && cerca(rutasX[0].km, 0.8, 0.01) && rutasX[1].vias.length === 0,
    'rutasDe: los senderos señalizados con sus tramos bajados (tengan nombre o no) y su largo, el más largo primero', rutasX.map(r => [r.k, r.nombre, r.km, r.vias.map(v => v.k)]));
  const cadR = X.cadenas(rutasX[0].vias);
  t(cadR.length === 1 && cadR[0].tramos.map(x => x.k).join() === 'w40,w41' && cerca(cadR[0].km, 0.8, 0.01), '…que se pueden ordenar de punta a punta igual que una calle', cadR);
  const sinT = X.normal('Akersgåta — İstiklal Çaddesi');
  t(sinT === 'akersgata — istiklal caddesi', 'normal: para buscar por texto no importan los acentos ni las mayúsculas', sinT);
}

done();
