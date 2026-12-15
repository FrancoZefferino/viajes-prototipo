// =====================================================================
// Diagnóstico técnico (Ajustes → Ayuda e información): un texto corto que dice qué servicio calculó las caminatas, si alguno
// falló y qué hay guardado en el dispositivo. Sirve para pedir ayuda: se puede copiar y pegar.
// Solo imprime cuentas y motivos cortos que arma la propia app: nunca coordenadas, claves, direcciones ni IP,
// aunque vengan en los datos que se le pasan.
// diagText(datos de diagnostics() en routing.js + search: searchStatus() de search.js, { version, now, online }) → texto
// =====================================================================
const int = v => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.round(v)) : 0);
const obj = v => (v && typeof v === 'object' ? v : {});
// un motivo de error es una palabra corta (not_configured, http_429…); cualquier otra cosa se limpia o se descarta
const codeOf = c => (typeof c === 'string' ? c.replace(/[^A-Za-z0-9_]/g, '').slice(0, 30) || 'desconocido' : 'desconocido');
// «hace 2 min»
function ago(at, now) {
  const s = Math.max(0, Math.round((now - at) / 1000));
  return s < 60 ? 'hace unos segundos' : s < 3600 ? `hace ${Math.round(s / 60)} min` : s < 86400 ? `hace ${Math.round(s / 3600)} h` : `hace ${Math.round(s / 86400)} d`;
}
// «4 min»: lo que falta de una pausa
function left(ms) {
  const s = Math.ceil(ms / 1000);
  return s < 60 ? `${s} s` : s < 3600 ? `${Math.ceil(s / 60)} min` : `${Math.ceil(s / 3600)} h`;
}
// «6 pedidos (4 correctos, 1 con error, 1 cortado)»; los cortados son los que quien buscaba canceló (otra búsqueda, otra pantalla)
function usage(x) {
  const n = int(x.n), ok = int(x.ok), er = int(x.errors), cut = Math.max(0, n - ok - er);
  return n ? `${n} pedidos (${ok} correctos, ${er} con error${cut ? `, ${cut} ${cut === 1 ? 'cortado' : 'cortados'}` : ''})` : 'sin usar en esta sesión';
}
const lastErr = (e, now) => { const x = obj(e); return x.code === undefined && !x.at ? 'ninguno' : `${codeOf(x.code)}${int(x.at) ? ', ' + ago(x.at, now) : ''}`; };

export function diagText(d, { version = '?', now = Date.now(), online = null } = {}) {
  d = obj(d);
  const fn = obj(d.fn), osm = obj(d.osm), cache = obj(d.cache), store = obj(d.store);
  const mt = obj(obj(d.search).maptiler), nom = obj(obj(d.search).nominatim);
  const fnUsed = int(fn.ok) + int(fn.errors) > 0;
  const estado = int(fn.pausedMs) > 0 ? `en pausa, quedan ${left(int(fn.pausedMs))} (fallos seguidos: ${int(fn.fails)})`
    : int(fn.fails) > 0 ? `con problemas: falló el último pedido, se vuelve a probar en el próximo (fallos seguidos: ${int(fn.fails)})`
    : fnUsed ? 'funcionando' : 'sin usar todavía en esta sesión';
  const ls = store.lastSave && typeof store.lastSave === 'object' ? store.lastSave : null;
  const idb = store.idb === 'ok' ? 'disponible' : store.idb === 'no' ? 'no disponible (las rutas no se guardan)' : 'todavía sin probar';
  const okAt = int(fn.lastOkAt);
  return [
    'Belanco · diagnóstico técnico',
    `Versión: ${String(version).replace(/[^\w.\-]/g, '').slice(0, 12) || '?'}`,
    `Fecha: ${new Date(now).toISOString().slice(0, 16).replace('T', ' ')} UTC`,
    `Conexión: ${online === true ? 'en línea' : online === false ? 'sin conexión' : 'sin dato'}`,
    '',
    'Caminatas · servicio principal (OpenRouteService)',
    `Estado: ${estado}`,
    `Pedidos: ${int(fn.ok)} correctos, ${int(fn.errors)} con error`,
    `Última ruta correcta: ${okAt ? ago(okAt, now) : 'ninguna en esta sesión'}`,
    `Último error: ${lastErr(fn.lastError, now)}`,
    '',
    'Caminatas · respaldo (OpenStreetMap público)',
    `Pedidos: ${int(osm.n) ? `${int(osm.n)} (${int(osm.ok)} correctos, ${int(osm.errors)} con error)` : 'sin usar en esta sesión'}`,
    `Último error: ${lastErr(osm.lastError, now)}`,
    '',
    'Buscador de direcciones',
    `MapTiler: ${usage(mt)}`,
    `Último error de MapTiler: ${lastErr(mt.lastError, now)}`,
    `Respaldo (Nominatim): ${usage(nom)}`,
    `Último error del respaldo: ${lastErr(nom.lastError, now)}`,
    '',
    'Rutas guardadas en este dispositivo',
    `Total: ${int(cache.total)} (servicio principal ${int(cache.ors)} · respaldo ${int(cache.osm)} · sin dato ${int(cache.sinDato)})`,
    `En cálculo ahora: ${int(d.pending)}`,
    `Pendientes de guardar: ${int(store.dirty)}`,
    `Último guardado: ${ls ? `${ls.ok ? 'correcto' : 'con error'}${int(ls.at) ? ', ' + ago(ls.at, now) : ''}` : 'ninguno en esta sesión'}`,
    `Almacenamiento del navegador: ${idb}`,
  ].join('\n');
}
