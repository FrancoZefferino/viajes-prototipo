// v54 · Diagnóstico técnico (Ajustes → Ayuda e información): el texto que se ve y se copia para pedir ayuda.
// Cuenta qué servicio calculó las caminatas y por qué falló alguno. Nunca lleva coordenadas, claves, direcciones ni IP.
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const { diagText } = await import('../../src/lib/diag.js');

const NOW = Date.UTC(2026, 11, 11, 20, 55);
const base = () => ({
  fn: { pausedMs: 0, fails: 0, ok: 12, errors: 3, lastOkAt: NOW - 120000, lastError: { code: 'upstream_auth', at: NOW - 300000 } },
  osm: { n: 5, ok: 4, errors: 1, lastOkAt: NOW - 60000, lastError: { code: 'http_429', at: NOW - 60000 } },
  cache: { total: 38, ors: 20, osm: 15, sinDato: 3 },
  store: { idb: 'ok', dirty: 0, lastSave: { ok: true, at: NOW - 60000 } },
  pending: 2,
  search: { maptiler: { n: 6, ok: 4, errors: 1, lastOkAt: NOW - 60000, lastError: { code: 'clave', at: NOW - 300000 } }, nominatim: { n: 0, ok: 0, errors: 0, lastOkAt: 0, lastError: null } },
});
const text = (d = base(), o = {}) => diagText(d, { version: 54, now: NOW, online: true, ...o });
const line = (re, d, o) => { const m = text(d, o).split('\n').find(l => re.test(l)); return m === undefined ? null : m; };
const withFn = patch => { const d = base(); d.fn = { ...d.fn, ...patch }; return d; };
const withOsm = patch => { const d = base(); d.osm = { ...d.osm, ...patch }; return d; };
const withStore = patch => { const d = base(); d.store = { ...d.store, ...patch }; return d; };

// ---------- encabezado ----------
{
  const tx = text();
  t(/^Belanco · diagnóstico técnico$/m.test(tx), '57: el texto empieza diciendo qué es', tx.split('\n')[0]);
  t(/^Versión: 54$/m.test(tx), '57: …con la versión de la app');
  t(/^Fecha: 2026-12-11 20:55 UTC$/m.test(tx), '57: …y la fecha y hora (en UTC, así no depende del teléfono)', line(/^Fecha/));
  t(/^Conexión: en línea$/m.test(tx), '57: …y si hay conexión');
  t(line(/^Conexión/, base(), { online: false }) === 'Conexión: sin conexión', '57: …sin conexión', line(/^Conexión/, base(), { online: false }));
  t(line(/^Conexión/, base(), { online: null }) === 'Conexión: sin dato', '57: …o sin dato si el navegador no lo dice', line(/^Conexión/, base(), { online: null }));
}

// ---------- servicio principal ----------
{
  t(/^Caminatas · servicio principal \(OpenRouteService\)$/m.test(text()), '57: hay una sección del servicio principal');
  t(line(/^Estado:/) === 'Estado: funcionando', '57: servicio principal: funcionando', line(/^Estado:/));
  t(line(/^Estado:/, withFn({ pausedMs: 240000, fails: 3 })) === 'Estado: en pausa, quedan 4 min (fallos seguidos: 3)', '57: …en pausa, con cuánto falta y los fallos seguidos', line(/^Estado:/, withFn({ pausedMs: 240000, fails: 3 })));
  t(/quedan 45 s\b/.test(line(/^Estado:/, withFn({ pausedMs: 45000, fails: 1 }))), '57: …menos de un minuto se dice en segundos');
  t(/quedan 1 h\b/.test(line(/^Estado:/, withFn({ pausedMs: 3600000, fails: 1 }))), '57: …y hasta 24 horas en horas');
  t(/quedan 24 h\b/.test(line(/^Estado:/, withFn({ pausedMs: 86400000, fails: 1 }))), '57: …(un día entero: 24 h)');
  t(/^Estado: con problemas/.test(line(/^Estado:/, withFn({ pausedMs: 0, fails: 2 }))), '57: …si la pausa ya pasó pero el último pedido falló, dice que tiene problemas', line(/^Estado:/, withFn({ pausedMs: 0, fails: 2 })));
  t(line(/^Estado:/, withFn({ ok: 0, errors: 0, fails: 0, lastOkAt: 0, lastError: null })) === 'Estado: sin usar todavía en esta sesión', '57: …o sin usar todavía', line(/^Estado:/, withFn({ ok: 0, errors: 0, lastError: null })));
  t(line(/^Pedidos: 12/) === 'Pedidos: 12 correctos, 3 con error', '57: cuenta los pedidos correctos y con error', line(/^Pedidos: 12/));
  t(line(/^Última ruta correcta/) === 'Última ruta correcta: hace 2 min', '57: dice cuándo fue la última ruta correcta', line(/^Última ruta correcta/));
  t(line(/^Última ruta correcta/, withFn({ lastOkAt: 0 })) === 'Última ruta correcta: ninguna en esta sesión', '57: …o que no hubo ninguna', line(/^Última ruta correcta/, withFn({ lastOkAt: 0 })));
  t(line(/^Último error: upstream/) === 'Último error: upstream_auth, hace 5 min', '57: dice el último error y cuándo fue', line(/^Último error: upstream/));
  t(/^Último error: ninguno$/m.test(text(withFn({ lastError: null }))), '57: …o que no hubo ninguno');
}

// ---------- respaldo ----------
{
  t(/^Caminatas · respaldo \(OpenStreetMap público\)$/m.test(text()), '57: hay una sección del respaldo');
  t(text().includes('Pedidos: 5 (4 correctos, 1 con error)'), '57: respaldo: cuenta sus pedidos', text());
  t(text().includes('Último error: http_429, hace 1 min'), '57: …y su último error');
  const sin = text(withOsm({ n: 0, ok: 0, errors: 0, lastOkAt: 0, lastError: null }));
  t(sin.includes('Pedidos: sin usar en esta sesión') && sin.includes('Último error: ninguno'), '57: …o dice que no se usó', sin);
}

// ---------- rutas guardadas ----------
{
  t(text().includes('Total: 38 (servicio principal 20 · respaldo 15 · sin dato 3)'), '57: rutas guardadas: total y de quién es cada una', text());
  t(line(/^En cálculo ahora/) === 'En cálculo ahora: 2', '57: …y cuántas se están calculando ahora', line(/^En cálculo ahora/));
  t(line(/^Pendientes de guardar/, withStore({ dirty: 4 })) === 'Pendientes de guardar: 4', '57: …y cuántas faltan guardar', line(/^Pendientes de guardar/, withStore({ dirty: 4 })));
  t(line(/^Último guardado/) === 'Último guardado: correcto, hace 1 min', '57: …el último guardado, correcto', line(/^Último guardado/));
  t(line(/^Último guardado/, withStore({ lastSave: { ok: false, at: NOW - 3600000 } })) === 'Último guardado: con error, hace 1 h', '57: …con error', line(/^Último guardado/, withStore({ lastSave: { ok: false, at: NOW - 3600000 } })));
  t(line(/^Último guardado/, withStore({ lastSave: null })) === 'Último guardado: ninguno en esta sesión', '57: …o ninguno', line(/^Último guardado/, withStore({ lastSave: null })));
  t(line(/^Almacenamiento/) === 'Almacenamiento del navegador: disponible', '57: almacenamiento disponible', line(/^Almacenamiento/));
  t(line(/^Almacenamiento/, withStore({ idb: 'no' })) === 'Almacenamiento del navegador: no disponible (las rutas no se guardan)', '57: …no disponible', line(/^Almacenamiento/, withStore({ idb: 'no' })));
  t(line(/^Almacenamiento/, withStore({ idb: 'sin_probar' })) === 'Almacenamiento del navegador: todavía sin probar', '57: …o todavía sin probar', line(/^Almacenamiento/, withStore({ idb: 'sin_probar' })));
}

// ---------- no se cuela nada que no corresponde ----------
{
  const d = base();
  d.fn.lastError = { code: 'upstream_auth<script>alert(1)</script>', at: NOW - 1000 };
  d.osm.lastError = { code: 'a'.repeat(200), at: NOW - 1000 };
  const tx = text(d);
  const errLines = tx.split('\n').filter(l => /^Último error:/.test(l));   // las de caminatas (v55 sumó las del buscador, con otro nombre)
  t(errLines.length === 2 && errLines.every(l => /^Último error: [A-Za-z0-9_]+, hace [^<>()]+$/.test(l)), '57: un «código» de error con etiquetas o símbolos se limpia (solo letras, números y guion bajo)', errLines);
  t(tx.split('\n').every(l => l.length < 140), '57: …y uno larguísimo se corta', Math.max(...tx.split('\n').map(l => l.length)));
  const d2 = base(); d2.fn.lastError = { code: 5, at: NOW }; d2.osm.lastError = { code: null, at: NOW };
  t(text(d2).includes('Último error: desconocido'), '57: un código que no es texto se muestra como «desconocido»', text(d2));
  // lo que no es parte del diagnóstico no se imprime, aunque venga en el objeto
  const d3 = base(); d3.coords = [[2.2945, 48.8584]]; d3.key = 'CLAVE-DE-MENTIRA-123'; d3.ip = '203.0.113.7'; d3.fn.url = 'https://x.supabase.co/functions/v1/walk-route'; d3.cache.keys = ['48.85840,2.29450;48.86060,2.33760'];
  const tx3 = text(d3);
  t(!/\d{1,3}\.\d{3,}/.test(tx3) && !/eyJ|CLAVE-DE-MENTIRA/.test(tx3) && !/203\.0\.113/.test(tx3) && !/https?:/.test(tx3) && !/supabase/i.test(tx3), '57: no imprime coordenadas, claves, IP ni direcciones aunque vengan en los datos', tx3);
  t(/^Rutas guardadas en este dispositivo$/m.test(tx3) && tx3.split('\n').length >= 15 && tx3.length < 2000, '57: es un texto corto y ordenado', [tx3.split('\n').length, tx3.length]);
}

// ---------- datos que faltan ----------
{
  let ok = true, out = '';
  try { out = diagText({}, { version: 54, now: NOW }); diagText(null, { now: NOW }); diagText(undefined); diagText({ fn: { ok: 'x', errors: NaN, pausedMs: -5 }, osm: {}, cache: { total: 'a' }, store: {} }, { now: NOW }); } catch (e) { ok = false; out = String(e); }
  t(ok, '57: con datos incompletos o raros no se rompe', out);
  const raro = diagText({ fn: { ok: 'x', errors: NaN, pausedMs: -5 }, osm: {}, cache: { total: 'a' }, store: {} }, { version: 54, now: NOW });
  t(!/NaN|undefined|null|Infinity/.test(raro), '57: …ni escribe «NaN», «undefined» o «null»', raro);
}

// ---------- v55 · buscador de direcciones (incidencia 62): si MapTiler falla en silencio y responde el respaldo, se nota acá ----------
{
  const tx = text();
  t(/^Buscador de direcciones$/m.test(tx), '62: el diagnóstico tiene su sección del buscador de direcciones', tx);
  t(line(/^MapTiler:/) === 'MapTiler: 6 pedidos (4 correctos, 1 con error, 1 cortado)', '62: MapTiler: pedidos, correctos, con error y cortados (los que la persona canceló)', line(/^MapTiler:/));
  t(line(/^Último error de MapTiler/) === 'Último error de MapTiler: clave, hace 5 min', '62: …y su último error con hace cuánto', line(/^Último error de MapTiler/));
  t(line(/^Respaldo \(Nominatim\)/) === 'Respaldo (Nominatim): sin usar en esta sesión', '62: el respaldo sin usar se dice así', line(/^Respaldo \(Nominatim\)/));
  t(line(/^Último error del respaldo/) === 'Último error del respaldo: ninguno', '62: …y sin error dice «ninguno»', line(/^Último error del respaldo/));
  const d2 = base(); d2.search.nominatim = { n: 3, ok: 1, errors: 2, lastOkAt: NOW - 1000, lastError: { code: 'ocupado', at: NOW - 30000 } }; d2.search.maptiler.n = 5;
  t(line(/^Respaldo \(Nominatim\)/, d2) === 'Respaldo (Nominatim): 3 pedidos (1 correctos, 2 con error)', '62: el respaldo usado cuenta sus pedidos (sin «cortados» si no hubo)', line(/^Respaldo \(Nominatim\)/, d2));
  t(line(/^MapTiler:/, d2) === 'MapTiler: 5 pedidos (4 correctos, 1 con error)', '62: …y MapTiler sin cortados tampoco los nombra', line(/^MapTiler:/, d2));
  t(line(/^Último error del respaldo/, d2) === 'Último error del respaldo: ocupado, hace unos segundos', '62: …con su último error', line(/^Último error del respaldo/, d2));
  const d3 = base(); d3.search.maptiler.n = 8;
  t(line(/^MapTiler:/, d3) === 'MapTiler: 8 pedidos (4 correctos, 1 con error, 3 cortados)', '62: varios cortados, en plural', line(/^MapTiler:/, d3));
  // un código de error del buscador con símbolos se limpia, igual que los de las caminatas
  const d6 = base(); d6.search.maptiler.lastError = { code: 'clave<script>alert(1)</script>', at: NOW - 1000 }; d6.search.nominatim = { n: 1, ok: 0, errors: 1, lastError: { code: 'z'.repeat(200), at: NOW - 1000 } };
  const e6 = text(d6).split('\n').filter(l => /^Último error (de MapTiler|del respaldo):/.test(l));
  t(e6.length === 2 && e6.every(l => /: [A-Za-z0-9_]+, hace [^<>()]+$/.test(l)) && e6.every(l => l.length < 90), '62: un código de error del buscador con símbolos se limpia y se corta', e6);
  // sin datos del buscador (una versión que no los pasa): no se rompe
  const d4 = base(); delete d4.search;
  const t4 = text(d4);
  t(/^MapTiler: sin usar en esta sesión$/m.test(t4) && /^Respaldo \(Nominatim\): sin usar en esta sesión$/m.test(t4) && !/NaN|undefined|null/.test(t4), '62: si no llegan datos del buscador, dice «sin usar» y no escribe «NaN», «undefined» ni «null»', t4);
  // lo que no es parte del diagnóstico no se imprime: ni lo buscado, ni coordenadas, ni direcciones
  const d5 = base(); d5.search.maptiler.query = 'Hotel Torre Eiffel'; d5.search.maptiler.url = 'https://api.maptiler.com/geocoding/x.json?key=CLAVE-DE-MENTIRA-123'; d5.search.maptiler.lastError = { code: 'ocupado', at: NOW, text: 'Hotel Torre Eiffel', url: 'https://api.maptiler.com/x?q=Torre Eiffel 48.85840' }; d5.search.nominatim.coords = [2.2945, 48.8584];
  const t5 = text(d5);
  t(!/Eiffel|CLAVE-DE-MENTIRA|maptiler\.com|\d{1,3}\.\d{3,}|https?:/i.test(t5.replace(/MapTiler/g, '')), '62: no imprime lo que se buscó, claves, direcciones ni coordenadas', t5);
  t(t5.split('\n').every(l => l.length < 140), '62: ninguna línea del buscador es larguísima', Math.max(...t5.split('\n').map(l => l.length)));
  t(tx.length < 2400 && tx.split('\n').length <= 40, '62: con la sección nueva el texto sigue siendo corto', [tx.length, tx.split('\n').length]);
}

done();
