// v58.6 · Informe de datos por ciudad (scripts/importador/informe-datos.mjs).
// Para cada ciudad del catálogo: cuántos horarios y precios están confirmados, estimados, sin dato o cargados a mano, de qué fuente y
// fecha son, y qué lugares conviene revisar. Lee el catálogo tal como lo usa la app (sin internet) y sirve para mirar una ciudad nueva
// antes de abrirla a la gente. Código real; los lugares sintéticos de abajo (ids «sy-…») no se agregan al catálogo.
import './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
import { t, done } from './fakeenv.mjs';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const D = await import('../../src/data/index.js');
const { CITIES } = await import('../../src/data/cities.js');
const E = await import('../../src/lib/estado.js');
const M = await import('../../scripts/importador/informe-datos.mjs').catch(e => ({ _error: e.message }));
t(!M._error, 'el módulo del informe se carga', M._error);
const ex = f => { try { return f(); } catch (e) { return 'ERROR: ' + e.message; } };
const obj = f => { const r = ex(f); return r && typeof r === 'object' ? r : null; };   // un objeto, o null si falló
const codes = it => { const r = ex(() => M.revisar(it)); return Array.isArray(r) ? r.map(x => x.codigo).sort() : r; };
const mk = (o = {}) => ({ id: 'sy-1', cat: 'monumento', name: 'Lugar de prueba', open: '10:00', close: '17:00', visit: 90, price: 5, ticket: true, city: 'roma', est: '', ...o });

// ---------- A · qué lugar conviene revisar ----------
t(JSON.stringify(codes(mk())) === '[]', 'A1: un museo normal (10:00–17:00, visita de 90 min) no tiene nada que revisar', codes(mk()));
t(JSON.stringify(codes(mk({ open: '00:00', close: '23:59', visit: 60, cat: 'plaza' }))) === '[]', 'A2: un lugar abierto todo el día no tiene nada que revisar', codes(mk({ open: '00:00', close: '23:59', cat: 'plaza' })));
t(JSON.stringify(codes(mk({ cat: 'parque', open: '05:00', close: '22:00', visit: 60, price: 0 }))) === '[]', 'A3: un parque que abre a las 05:00 es normal', codes(mk({ cat: 'parque', open: '05:00', close: '22:00', price: 0 })));
t(JSON.stringify(codes(mk({ open: '03:00', close: '12:00' }))) === '["madrugada"]', 'A4: una iglesia o monumento que abre a las 03:00 se marca «madrugada»', codes(mk({ open: '03:00', close: '12:00' })));
t(codes(mk({ open: '09:00', close: '03:30' })).includes('madrugada'), 'A5: cerrar a las 03:30 también es de madrugada', codes(mk({ open: '09:00', close: '03:30' })));
t(JSON.stringify(codes(mk({ open: '05:59', close: '12:00' }))) === '["madrugada"]', 'A5b: abrir a las 05:59 es de madrugada (el límite son las 06:00)', codes(mk({ open: '05:59', close: '12:00' })));
t(JSON.stringify(codes(mk({ open: '06:00', close: '12:00' }))) === '[]', 'A5c: abrir a las 06:00 ya no', codes(mk({ open: '06:00', close: '12:00' })));
t(JSON.stringify(codes(mk({ cat: 'parque', open: '05:00', close: '06:00', visit: 60, price: 0 }))) === '["madrugada"]', 'A5d: cerrar a las 06:00 sí es de madrugada (aunque sea un parque)', codes(mk({ cat: 'parque', open: '05:00', close: '06:00', visit: 60, price: 0 })));
t(JSON.stringify(codes(mk({ cat: 'parque', open: '05:00', close: '06:01', visit: 30, price: 0 }))) === '[]', 'A5e: cerrar a las 06:01 no', codes(mk({ cat: 'parque', open: '05:00', close: '06:01', visit: 30, price: 0 })));
t(codes(mk({ open: '18:00', close: '09:00' })).includes('cierre'), 'A6: cerrar antes de abrir se marca «cierre»', codes(mk({ open: '18:00', close: '09:00' })));
t(codes(mk({ open: '09:00', close: '09:00' })).includes('cierre'), 'A7: cerrar a la misma hora en que abre también', codes(mk({ open: '09:00', close: '09:00' })));
t(JSON.stringify(codes(mk({ open: '09:00', close: '10:00', visit: 180 }))) === '["visita"]', 'A8: una visita de 3 h en un horario de 1 h se marca «visita» (nunca entraría en un día)', codes(mk({ open: '09:00', close: '10:00', visit: 180 })));
t(JSON.stringify(codes(mk({ open: '09:00', close: '10:00', visit: 60 }))) === '[]', 'A9: una visita que entra justo en el horario está bien', codes(mk({ open: '09:00', close: '10:00', visit: 60 })));
for (const [v, nombre] of [[NaN, 'NaN'], [-3, 'negativo'], ['12', 'texto'], [Infinity, 'infinito']])
  t(JSON.stringify(codes(mk({ price: v }))) === '["precio-invalido"]', `A10: un precio ${nombre} se marca «precio-invalido»`, codes(mk({ price: v })));
t(JSON.stringify(codes(mk({ price: null }))) === '[]' && JSON.stringify(codes(mk({ price: undefined }))) === '[]', 'A11: un precio vacío no es una anomalía (es «sin dato» y se cuenta aparte)', [codes(mk({ price: null })), codes(mk({ price: undefined }))]);
t(JSON.stringify(codes(mk({ cat: 'paseo', open: '00:00', close: '23:59', visit: 600 }))) === '[]', 'A12: un paseo a pie no tiene horario que revisar', codes(mk({ cat: 'paseo', visit: 600 })));
t(JSON.stringify(codes(mk({ mine: true, open: '03:00', close: '02:00', price: NaN }))) === '[]', 'A13: un lugar que cargó la persona no es parte del catálogo y no se revisa', codes(mk({ mine: true, open: '03:00', close: '02:00', price: NaN })));
const dos = ex(() => M.revisar(mk({ open: '03:00', close: '02:00', visit: 600, price: NaN })));
t(Array.isArray(dos) && dos.length >= 3 && dos.every(x => typeof x.texto === 'string' && x.texto.length > 5 && !/undefined|NaN|null/.test(x.texto.replace('precio-invalido', ''))), 'A14: cada aviso trae su texto legible (sin «undefined» ni «null»)', dos);

// ---------- B · una ciudad ----------
const roma = obj(() => M.datosCiudad('roma', D.cityItems('roma')));
t(roma && roma.id === 'roma' && roma.nombre === 'Roma' && roma.pais, 'B1: datosCiudad trae el nombre y el país de la ciudad', roma && [roma.id, roma.nombre, roma.pais]);
t(roma && roma.resumen && roma.resumen.lugares === E.resumenCiudad(D.cityItems('roma')).lugares, 'B2: y el mismo resumen que usa la app (resumenCiudad)', roma && roma.resumen);
t(roma && roma.fuente && roma.fuente.fecha === '2026-12-11' && /OpenStreetMap/.test(roma.fuente.origen), 'B3: Roma es de las 13 primeras: datos del 11/12/2026 de Wikidata y OpenStreetMap', roma && roma.fuente);
const cph = obj(() => M.datosCiudad('copenhague', D.cityItems('copenhague')));
t(cph && cph.fuente && cph.fuente.fecha === '2026-12-12', 'B4: Copenhague es de las otras 50: datos del 12/12/2026', cph && cph.fuente);
t(cph && Array.isArray(cph.sinHorario) && cph.sinHorario.some(x => x.id === 'wd-Q2562959' && x.nombre === 'Det Ny Teater'), 'B5: Copenhague lista el Det Ny Teater entre los lugares sin horario conocido', cph && cph.sinHorario);
t(cph && cph.sinHorario.length === cph.resumen.horario.sinDato, 'B6: la lista de «sin horario» tiene tantos lugares como dice el resumen', cph && [cph.sinHorario.length, cph.resumen.horario.sinDato]);
t(roma && roma.resumen.horario.manual > 0 && roma.resumen.horario.confirmado > 0, 'B7: Roma (armada a mano y con importados) cuenta las dos cosas', roma && roma.resumen.horario);
// una ciudad que no está en la tabla de fuentes: se dice, no se inventa
const zz = obj(() => M.datosCiudad('zz-prueba', [mk({ id: 'wd-Qzz1', city: 'zz-prueba', est: 'hpv' }), mk({ id: 'wd-Qzz2', city: 'zz-prueba', est: '' })]));
t(zz && zz.fuente === null && zz.nombre === 'zz-prueba', 'B8: una ciudad sin fuente registrada queda con fuente null y su id como nombre (no se inventa una fecha)', zz && [zz.fuente, zz.nombre]);
t(zz && zz.resumen.horario.estimado === 1 && zz.resumen.horario.confirmado === 1, 'B9: y se cuenta igual', zz && zz.resumen.horario);
const conAviso = obj(() => M.datosCiudad('zz-prueba', [mk({ id: 'wd-Qzz3', city: 'zz-prueba', open: '03:00', close: '12:00', est: 'h' })]));
t(conAviso && conAviso.revisar.length === 1 && conAviso.revisar[0].id === 'wd-Qzz3' && conAviso.revisar[0].codigo === 'madrugada', 'B10: los lugares raros de la ciudad van en «revisar» con su id y su motivo', conAviso && conAviso.revisar);

// ---------- C · el informe entero ----------
const listas = CITIES.filter(c => c.ready);
const todas = ex(() => M.cargarCiudades());
t(Array.isArray(todas) && todas.length === listas.length && listas.every(c => todas.some(x => x.id === c.id)), `C1: cargarCiudades trae las ${listas.length} ciudades listas`, Array.isArray(todas) ? todas.length : todas);
const txt = ex(() => M.renderInforme(todas, { fecha: '2026-12-13' }));
const txtOk = typeof txt === 'string' && !txt.startsWith('ERROR');
t(typeof txt === 'string' && txt.startsWith('# Datos del catálogo por ciudad'), 'C2: el informe empieza con su título', String(txt).slice(0, 80));
t(typeof txt === 'string' && txt.includes('13/12/2026'), 'C3: dice de qué fecha es el informe', String(txt).slice(0, 300));
t(typeof txt === 'string' && listas.every(c => txt.includes('## ' + c.name)), 'C4: hay una sección por cada ciudad lista', typeof txt === 'string' && listas.filter(c => !txt.includes('## ' + c.name)).map(c => c.name));
t(txtOk && !/NaN|undefined|\bnull\b|\[object/.test(txt), 'C5: no se cuela ningún «NaN», «undefined» ni «null»', typeof txt === 'string' && (txt.match(/.{20}(NaN|undefined|\bnull\b|\[object).{20}/) || [])[0]);
t(txtOk && txt === ex(() => M.renderInforme(todas, { fecha: '2026-12-13' })), 'C6: el mismo catálogo da siempre el mismo informe');
t(typeof txt === 'string' && txt.split('\n').filter(l => l.startsWith('| ') && !l.startsWith('| Ciudad') && !l.startsWith('| ---')).length === listas.length + 1, 'C7: la tabla del resumen tiene una fila por ciudad más la de totales', typeof txt === 'string' && txt.split('\n').filter(l => l.startsWith('| ')).length);
// los totales de la tabla = la suma de las ciudades = lo que cuenta la app
const T = Array.isArray(todas) ? todas : [];
const suma = T.reduce((a, c) => ({ lugares: a.lugares + c.resumen.lugares, hs: a.hs + c.resumen.horario.sinDato, hc: a.hc + c.resumen.horario.confirmado, he: a.he + c.resumen.horario.estimado, hm: a.hm + c.resumen.horario.manual }), { lugares: 0, hs: 0, hc: 0, he: 0, hm: 0 });
t(suma.lugares === listas.reduce((n, c) => n + E.resumenCiudad(D.cityItems(c.id)).lugares, 0), 'C8: la suma de lugares de las ciudades es la que cuenta la app', suma);
t(T.length > 0 && suma.hc + suma.he + suma.hs + suma.hm === suma.lugares, 'C9: confirmado + estimado + sin dato + manual = todos los lugares con horario', suma);
t(typeof txt === 'string' && txt.includes(suma.lugares.toLocaleString('es-UY')), 'C10: el informe dice cuántos lugares hay en total', suma.lugares);
// C11: la guarda de siempre (150 a 300) vale para las 63 ciudades de la v58.7; las que se sumaron después se miden por proporción (un «sin dato» es un teatro o un monumento sin horario en OpenStreetMap)
const V587 = JSON.parse(readFileSync(new URL('./fixtures/ids-v587.json', import.meta.url), 'utf8'));
const hsViejas = T.filter(c => V587[c.id]).reduce((n, c) => n + c.resumen.horario.sinDato, 0);
const nuevasT = T.filter(c => !V587[c.id]), hsNuevas = nuevasT.reduce((n, c) => n + c.resumen.horario.sinDato, 0), lugaresNuevas = nuevasT.reduce((n, c) => n + c.resumen.lugares, 0);
t(hsViejas >= 150 && hsViejas <= 300 && hsViejas + hsNuevas === suma.hs, 'C11: hay entre 150 y 300 horarios «sin dato» en las ciudades de la v58.7 (hoy son 209)', [hsViejas, hsNuevas, suma.hs]);
t(hsNuevas <= Math.ceil(lugaresNuevas * 0.08), 'C11b: en las ciudades nuevas los horarios «sin dato» no pasan del 8 % de sus lugares', [hsNuevas, lugaresNuevas]);
const listados = (txt.match(/Sin horario conocido \((\d+)\)/g) || []).map(s => +s.match(/\((\d+)\)/)[1]).reduce((a, b) => a + b, 0);
t(T.length > 0 && listados === suma.hs, 'C12: las listas «Sin horario conocido» suman los mismos horarios sin dato', [listados, suma.hs]);
t(typeof txt === 'string' && txt.includes('Datos del 11/12/2026') && txt.includes('Datos del 12/12/2026'), 'C13: cada ciudad dice la fecha de sus datos (11/12 las 13 primeras, 12/12 las otras 50)');
t(typeof txt === 'string' && (txt.match(/Datos del 11\/12\/2026/g) || []).length === 13 && (txt.match(/Datos del 12\/12\/2026/g) || []).length === 50, 'C14: 13 ciudades del 11/12 y 50 del 12/12', typeof txt === 'string' && [(txt.match(/Datos del 11\/12\/2026/g) || []).length, (txt.match(/Datos del 12\/12\/2026/g) || []).length]);
// porcentajes de la tabla: entre 0 y 100 y, por ciudad, cerca de 100 al sumar los estados del horario
const filas = typeof txt === 'string' ? txt.split('\n').filter(l => l.startsWith('| ') && !l.startsWith('| Ciudad') && !l.startsWith('| ---')) : [];
const celdas = l => l.split('|').slice(1, -1).map(s => s.trim());
const pcts = l => celdas(l).slice(2, 10).map(s => (s === '—' ? 0 : parseFloat(s.replace('%', '').replace(',', '.'))));
t(filas.length > 0 && filas.every(l => pcts(l).every(n => Number.isFinite(n) && n >= 0 && n <= 100)), 'C15: todos los porcentajes de la tabla están entre 0 y 100', filas.find(l => !pcts(l).every(n => Number.isFinite(n) && n >= 0 && n <= 100)));
t(filas.length > 0 && filas.every(l => { const c = celdas(l), h = pcts(l).slice(0, 4).reduce((a, b) => a + b, 0); return Math.abs(h - 100) <= 2; }), 'C16: en cada fila los cuatro estados del horario suman 100 % (con 2 puntos de margen por el redondeo)', filas.find(l => Math.abs(pcts(l).slice(0, 4).reduce((a, b) => a + b, 0) - 100) > 2));
// sin ningún lugar raro, el informe lo dice; con uno, lo muestra
t(typeof txt === 'string' && /Nada raro que revisar/.test(txt), 'C17: el informe dice «Nada raro que revisar» para las ciudades sin avisos', null);
const rara = ex(() => M.renderInforme([conAviso], { fecha: '2026-12-13' }));
t(typeof rara === 'string' && rara.includes('Para revisar (1)') && rara.includes('wd-Qzz3') && /madrugada/.test(rara), 'C18: una ciudad con un lugar raro lo lista con su id y su motivo', String(rara).slice(0, 400));
t(typeof rara === 'string' && /Sin fuente registrada/.test(rara), 'C19: y una ciudad sin fuente lo dice', String(rara).slice(0, 400));

// una ciudad con lugares armados a mano lo dice en su encabezado (esos lugares no vienen de la fuente ni tienen fecha)
const seccion = nombre => { const L = txtOk ? txt.split('\n') : [], i = L.indexOf('## ' + nombre); if (i < 0) return ''; const j = L.findIndex((l, k) => k > i && l.startsWith('## ')); return L.slice(i, j < 0 ? L.length : j).join('\n'); };
const manualesRoma = roma ? roma.resumen.horario.manual : -1;
t(txtOk && seccion('Roma').includes(`(${manualesRoma} armados a mano, sin fuente verificada)`), 'C20: Roma dice cuántos de sus lugares están armados a mano', seccion('Roma').split('\n')[2]);
t(txtOk && seccion('Copenhague').length > 0 && !seccion('Copenhague').includes('armados a mano'), 'C21: Copenhague (toda importada) no dice nada de lugares armados a mano', seccion('Copenhague').split('\n')[2]);

// ---------- D · el comando ----------
const dir = mkdtempSync(join(tmpdir(), 'informe-'));
const run = args => spawnSync('node', ['scripts/importador/informe-datos.mjs', ...args], { cwd: new URL('../..', import.meta.url).pathname, encoding: 'utf8' });
const out1 = join(dir, 'dos.md');
const r1 = run(['--out', out1, '--fecha', '2026-12-13', 'copenhague', 'roma']);
t(r1.status === 0 && existsSync(out1), 'D1: el comando con dos ciudades termina bien y escribe el archivo', [r1.status, r1.stderr && r1.stderr.slice(0, 200)]);
const f1 = existsSync(out1) ? readFileSync(out1, 'utf8') : '';
t(f1.includes('## Copenhague') && f1.includes('## Roma') && !f1.includes('## París') && f1.includes('13/12/2026'), 'D2: y trae solo esas dos ciudades, con la fecha pedida', f1.slice(0, 200));
const out2 = join(dir, 'todas.md');
const r2 = run(['--out', out2, '--fecha', '2026-12-13']);
const f2 = existsSync(out2) ? readFileSync(out2, 'utf8') : '';
t(r2.status === 0 && listas.every(c => f2.includes('## ' + c.name)), 'D3: sin nombres de ciudad trae todas', [r2.status, r2.stderr && r2.stderr.slice(0, 200)]);
t(f2 === txt, 'D4: y es exactamente el mismo texto que arma la función', null);
const r3 = run(['--out', join(dir, 'x.md'), 'ciudadquenoexiste']);
t(r3.status === 1 && /ciudad desconocida/i.test(r3.stderr) && !existsSync(join(dir, 'x.md')), 'D5: una ciudad que no existe termina con error, lo dice y no escribe nada', [r3.status, r3.stderr.slice(0, 200)]);
const r4 = run(['--out', join(dir, 'y.md'), '--fecha', 'ayer']);
t(r4.status === 1 && /fecha/i.test(r4.stderr), 'D6: una fecha que no es AAAA-MM-DD termina con error', [r4.status, r4.stderr.slice(0, 200)]);
rmSync(dir, { recursive: true, force: true });

done();
