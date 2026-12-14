// v52 · Buscador de direcciones (por ejemplo el hotel): MapTiler primero y, si no sirve, Nominatim de OpenStreetMap
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
globalThis.__belancoTune = { searchGapMs: 0 };   // las pruebas de la v52 no esperan entre búsquedas (el ritmo se prueba más abajo)
setTimeout(() => { console.log('FALLA la prueba se quedó esperando: algún pedido no tiene tiempo máximo o no se puede cancelar'); process.exit(1); }, 45000).unref();
const { geocode, cleanPlace, kmBetween, searchStatus, MAX_RESULTS, MAX_LABEL, FAR_KM } = await import('../../src/lib/search.js');
const { MAPTILER_KEY } = await import('../../src/config.js');

const PARIS = { cc: 'fr', viewbox: '2.15,48.95,2.55,48.75' };      // oeste, norte, este, sur (como lo pide Nominatim)
const MT = { type: 'FeatureCollection', features: [
  { id: 'poi.1', text: 'Torre Eiffel', place_name: 'Torre Eiffel, 5 Avenue Anatole France, 75007 París, Francia', center: [2.2945, 48.8584], geometry: { type: 'Point', coordinates: [2.2945, 48.8584] } },
  { id: 'poi.2', text: 'Hotel Eiffel Seine', place_name: 'Hotel Eiffel Seine, 3 Boulevard de Grenelle, París', geometry: { type: 'Point', coordinates: [2.2897, 48.8517] } },
] };
const NOM = [{ display_name: 'Torre Eiffel, 5, Avenue Anatole France, París, Francia', lat: '48.8582599', lon: '2.2945006' }];
const KEY = 'CLAVE-DE-PRUEBA-MT';

// Internet de mentira: cada servicio contesta lo que se le indique y se anotan los pedidos
// r.hang: el servicio no contesta nunca (solo se corta si la app cancela el pedido); r.hangBody: contesta pero el cuerpo no termina
function net({ mt, nom } = {}) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push(String(url)); calls.times = calls.times || []; calls.times.push(performance.now());
    const u = new URL(url), r = u.host === 'api.maptiler.com' ? mt : u.host === 'nominatim.openstreetmap.org' ? nom : new Error('host inesperado ' + u.host);
    if (r instanceof Error) throw r;
    if (!r) throw new Error('sin respuesta preparada');
    if (r.hang) return new Promise((_, no) => {
      const sig = init && init.signal;
      if (sig) { const cut = () => no(new DOMException('Aborted', 'AbortError')); if (sig.aborted) cut(); else sig.addEventListener('abort', cut, { once: true }); }
    });
    if (r.hangBody) return { ok: true, status: 200, headers: new Headers(), json: () => new Promise(() => {}), text: () => new Promise(() => {}) };
    return new Response(typeof r.body === 'string' ? r.body : JSON.stringify(r.body), { status: r.status ?? 200, headers: r.headers });
  };
  return calls;
}
const hostOf = u => new URL(u).host;

// ---------- con MapTiler ----------
{
  const calls = net({ mt: { body: MT }, nom: { body: NOM } });
  const list = await geocode('Torre Eiffel', PARIS, { key: KEY });
  t(calls.length === 1 && hostOf(calls[0]) === 'api.maptiler.com', '52: con clave busca solo en MapTiler (Nominatim ni se consulta)', calls);
  const u = new URL(calls[0] || 'http://x/'), q = u.searchParams;
  t(u.pathname === '/geocoding/Torre%20Eiffel.json', '52: el texto buscado va en la dirección, codificado (Torre%20Eiffel.json)', u.pathname);
  t(q.get('key') === KEY, '52: la clave va en el parámetro key', q.get('key'));
  t(q.get('language') === 'es' && q.get('limit') === '6' && q.get('country') === 'fr', '52: resultados en español, hasta 6, solo del país de la ciudad (fr)', [...q]);
  t(q.get('proximity') === '2.3500,48.8500', '52: prioriza lo cercano al centro de la ciudad (lng,lat: 2.35,48.85)', q.get('proximity'));
  t(list.length === 2 && list[0].label === MT.features[0].place_name && list[0].lat === 48.8584 && list[0].lng === 2.2945, '52: cada resultado → { label, lat, lng } (en MapTiler las coordenadas vienen como [lng, lat])', list[0]);
  t(list.every(x => x.src === 'maptiler'), '52: los resultados de MapTiler se marcan como tales (para mostrar su crédito)', list.map(x => x.src));
}
{
  const calls = net({ mt: { body: MT } });
  await geocode('Café/Bar #1? 100% ñandú;x', PARIS, { key: KEY });
  t(new URL(calls[0]).pathname === '/geocoding/Caf%C3%A9%2FBar%20%231%3F%20100%25%20%C3%B1and%C3%BA%3Bx.json', '52: tildes, barras, # ? % y ; se codifican (no rompen la dirección)', new URL(calls[0]).pathname);
  const other = { cc: 'gb', viewbox: '-0.30,51.62,0.10,51.40' };
  await geocode('Tower Bridge', other, { key: KEY });
  const q = new URL(calls[1]).searchParams;
  t(q.get('country') === 'gb' && q.get('proximity') === '-0.1000,51.5100', '52: otra ciudad (Londres): país gb y centro -0.10,51.51', [...q]);
}
{
  const bad = { type: 'FeatureCollection', features: [
    MT.features[0], null, {}, { place_name: 'Sin lugar' }, { place_name: 'Coordenadas fuera', geometry: { coordinates: [999, 1] } },
    { place_name: 'Con texto', geometry: { coordinates: ['2.3', '48.8'] } }, { place_name: '', geometry: { coordinates: [2.3, 48.8] } },
    { text: 'Solo texto', geometry: { coordinates: [2.31, 48.81] } } ] };
  net({ mt: { body: bad } });
  const list = await geocode('x', PARIS, { key: KEY });
  t(list.length === 2 && list[0].lat === 48.8584 && list[1].label === 'Solo texto' && list[1].lat === 48.81, '52: se descartan los resultados rotos y, si falta place_name, se usa text', list);
}

// ---------- cuando MapTiler no sirve: Nominatim ----------
for (const [name, mt] of [
  ['responde 403 (clave inválida o de otro sitio)', { status: 403, body: { message: 'Invalid key' } }],
  ['responde 429', { status: 429, body: {} }],
  ['responde 500', { status: 500, body: 'error' }],
  ['no hay conexión con él', new TypeError('Failed to fetch')],
  ['responde algo que no es JSON', { status: 200, body: 'hola' }],
  ['no encuentra nada', { status: 200, body: { type: 'FeatureCollection', features: [] } }],
  ['responde sin la lista de resultados', { status: 200, body: {} }],
  ['solo trae resultados rotos', { status: 200, body: { features: [{ place_name: 'x', geometry: { coordinates: [999, 999] } }] } }],
]) {
  const calls = net({ mt, nom: { body: NOM } });
  const list = await geocode('Torre Eiffel', PARIS, { key: KEY });
  t(calls.length === 2 && hostOf(calls[0]) === 'api.maptiler.com' && hostOf(calls[1]) === 'nominatim.openstreetmap.org', `52: MapTiler ${name} → se busca en Nominatim`, calls.map(hostOf));
  t(list.length === 1 && list[0].lat === 48.8582599 && list[0].lng === 2.2945006 && list[0].label === NOM[0].display_name && list[0].src === 'nominatim', `52: …y los resultados de Nominatim quedan como siempre (ahora marcados «nominatim»): ${name}`, list);
  t(calls.every(c => hostOf(c) === 'api.maptiler.com' || (c.indexOf(KEY) === -1 && !/[?&]key=/.test(c) && (!MAPTILER_KEY || c.indexOf(MAPTILER_KEY) === -1))), `52: …y ninguna clave de MapTiler se manda a Nominatim: ${name}`);
}
{
  const calls = net({ mt: { status: 500, body: 'x' }, nom: { body: NOM } });
  await geocode('Torre Eiffel', PARIS, { key: KEY });
  const u = new URL(calls[1]);
  t(u.searchParams.get('countrycodes') === 'fr' && u.searchParams.get('viewbox') === PARIS.viewbox && u.searchParams.get('q') === 'Torre Eiffel' && u.searchParams.get('accept-language') === 'es', '52: Nominatim se consulta igual que antes (país, zona, texto, español)', [...u.searchParams]);
}

// ---------- sin clave ----------
{
  const calls = net({ mt: { body: MT }, nom: { body: NOM } });
  const list = await geocode('Torre Eiffel', PARIS, { key: '' });
  t(calls.length === 1 && hostOf(calls[0]) === 'nominatim.openstreetmap.org' && list.length === 1, '52: sin clave se busca directo en Nominatim (MapTiler no se consulta)', calls);
}
{
  const calls = net({ mt: { body: MT }, nom: { body: NOM } });
  await geocode('Torre Eiffel', PARIS);
  t(MAPTILER_KEY ? (hostOf(calls[0]) === 'api.maptiler.com' && new URL(calls[0]).searchParams.get('key') === MAPTILER_KEY) : hostOf(calls[0]) === 'nominatim.openstreetmap.org', '52: si no se indica otra, se usa la clave de src/config.js (y si está vacía, solo Nominatim)', calls[0]);
  await geocode('Torre Eiffel');
  t(calls.length >= 2 && /geocoding\/Torre|nominatim/.test(calls[calls.length - 1] || calls[calls.length - 2]), '52: sin indicar ciudad, sigue usando la de siempre (París)');
}

// ---------- cuando falla todo ----------
{
  net({ mt: { status: 500, body: 'x' }, nom: { status: 500, body: 'x' } });
  let err = null; try { await geocode('Torre Eiffel', PARIS, { key: KEY }); } catch (e) { err = e; }
  t(err && /no disponible/.test(err.message), '52: si fallan los dos, la búsqueda falla como antes («búsqueda no disponible»)', err && err.message);
  net({ mt: new TypeError('x'), nom: new TypeError('y') });
  err = null; try { await geocode('Torre Eiffel', PARIS, { key: KEY }); } catch (e) { err = e; }
  t(!!err, '52: sin internet, también falla (la app muestra «No se pudo buscar»)');
}

// =====================================================================
// v55 · resultados validados, tiempos máximos, cancelación y ritmo (incidencias 54, 55, 59 y 62)
// =====================================================================
const nom1 = (o = {}) => ({ display_name: 'Lugar de prueba, París', lat: '48.85', lon: '2.35', ...o });
const quiet = ms => new Promise(r => setTimeout(r, ms));
const fails = async (fn) => { try { await fn(); return null; } catch (e) { return e; } };

// ---------- cleanPlace: el esquema común de resultados (55) ----------
{
  const ok = cleanPlace({ label: '  Hotel   Eiffel,  París ', lat: 48.85, lng: 2.35, src: 'maptiler', extra: 'basura' });
  t(ok && ok.label === 'Hotel Eiffel, París' && ok.lat === 48.85 && ok.lng === 2.35 && ok.src === 'maptiler' && !('extra' in ok), '55: un lugar sano se conserva (espacios sobrantes limpios, sin campos de más)', ok);
  t(cleanPlace({ label: 'x', lat: 1, lng: 2, src: 'otro' }).src === undefined, '55: una marca de origen desconocida se descarta');
  for (const [n, v] of [['null', null], ['texto', 'hola'], ['lista', []], ['sin etiqueta', { lat: 1, lng: 2 }], ['etiqueta vacía', { label: '   ', lat: 1, lng: 2 }], ['etiqueta que no es texto', { label: 5, lat: 1, lng: 2 }],
    ['latitud NaN', { label: 'x', lat: NaN, lng: 2 }], ['longitud NaN', { label: 'x', lat: 1, lng: NaN }], ['latitud infinita', { label: 'x', lat: Infinity, lng: 2 }], ['latitud 91', { label: 'x', lat: 91, lng: 2 }], ['latitud -91', { label: 'x', lat: -91, lng: 2 }],
    ['longitud 181', { label: 'x', lat: 1, lng: 181 }], ['longitud 999', { label: 'x', lat: 1, lng: 999 }], ['coordenadas como texto', { label: 'x', lat: '1', lng: '2' }], ['sin coordenadas', { label: 'x' }], ['0,0 (isla nula)', { label: 'x', lat: 0, lng: 0 }], ['null en latitud', { label: 'x', lat: null, lng: 2 }]])
    t(cleanPlace(v) === null, `55: cleanPlace descarta: ${n}`);
  t(cleanPlace({ label: 'x', lat: 0, lng: 2 }) !== null && cleanPlace({ label: 'x', lat: 1, lng: 0 }) !== null, '55: el ecuador o el meridiano de Greenwich solos sí son válidos (solo se descarta 0,0 exacto)');
  t(MAX_LABEL === 200 && cleanPlace({ label: 'x'.repeat(500), lat: 1, lng: 2 }).label.length === 200, '55: una etiqueta larguísima se corta a 200 caracteres', MAX_LABEL);
  t(cleanPlace({ label: 'Calle\n\t\u0000Falsa 123', lat: 1, lng: 2 }).label === 'Calle Falsa 123', '55: los saltos de línea, tabulaciones y caracteres de control de la etiqueta pasan a espacios');
  t(JSON.stringify(cleanPlace(cleanPlace({ label: 'Hotel', lat: 48.85, lng: 2.35, src: 'nominatim' }))) === JSON.stringify({ label: 'Hotel', lat: 48.85, lng: 2.35, src: 'nominatim' }), '55: limpiar dos veces da lo mismo');
  t(MAX_RESULTS === 6, '55: como mucho 6 resultados', MAX_RESULTS);
}

// ---------- Nominatim: lo que llega se valida igual que lo de MapTiler (55) ----------
{
  const bad = [
    nom1(), nom1({ lat: '', display_name: 'lat vacía' }), nom1({ lat: 'abc', display_name: 'lat texto' }), nom1({ lat: 'NaN', display_name: 'lat NaN' }), nom1({ lat: '91', display_name: 'lat 91' }),
    nom1({ lon: '999', display_name: 'lon 999' }), nom1({ lon: '', display_name: 'lon vacía' }), nom1({ lat: null, display_name: 'lat null' }), nom1({ lon: undefined, display_name: 'sin lon' }),
    nom1({ lat: '0', lon: '0', display_name: 'isla nula' }), nom1({ display_name: '' }), nom1({ display_name: undefined }), nom1({ display_name: 12 }), nom1({ lat: '4.885e1', display_name: 'notación científica' }),
    nom1({ lat: '48.85 abc', display_name: 'texto pegado' }), null, 'x', 5, [], {},
    nom1({ lat: 48.86, lon: 2.36, display_name: 'Con números (no texto)' }), nom1({ lat: ' 48.87 ', lon: ' 2.37 ', display_name: 'Con espacios' }) ];
  net({ nom: { body: bad } });
  const list = await geocode('x', PARIS, { key: '' });
  const names = list.map(x => x.label);
  t(JSON.stringify(names) === JSON.stringify(['Lugar de prueba, París', 'Con números (no texto)', 'Con espacios']), '55: Nominatim: se descartan latitudes y longitudes vacías, no numéricas, fuera de rango, 0,0 y etiquetas vacías', names);
  t(list[0].lat === 48.85 && list[0].lng === 2.35 && list[2].lat === 48.87 && list[2].lng === 2.37, '55: …y las coordenadas que quedan son números', list.map(x => [x.lat, x.lng]));
  t(list.every(x => x.src === 'nominatim'), '55: …todas marcadas «nominatim»', list.map(x => x.src));
}
{
  net({ nom: { body: Array.from({ length: 10 }, (_, i) => nom1({ display_name: 'L' + i, lat: String(48.8 + i / 100) })) } });
  let list = await geocode('x', PARIS, { key: '' });
  t(list.length === 6 && list[5].label === 'L5', '55: Nominatim: aunque mande más, se muestran como mucho 6', list.length);
  net({ mt: { body: { features: Array.from({ length: 10 }, (_, i) => ({ place_name: 'M' + i, geometry: { coordinates: [2.3 + i / 100, 48.8] } })) } } });
  list = await geocode('x', PARIS, { key: KEY });
  t(list.length === 6 && list[5].label === 'M5', '55: MapTiler: lo mismo, como mucho 6', list.length);
  net({ mt: { body: { features: [{ place_name: 'Isla nula', geometry: { coordinates: [0, 0] } }, { place_name: 'y'.repeat(400), geometry: { coordinates: [2.3, 48.8] } }] } } });
  list = await geocode('x', PARIS, { key: KEY });
  t(list.length === 1 && list[0].label.length === 200, '55: MapTiler: se descarta 0,0 y se corta una etiqueta larguísima', list.map(x => x.label.length));
}
for (const [name, body] of [['un objeto', {}], ['null', null], ['texto', 'hola'], ['un número', 5]]) {
  net({ nom: { body } });
  const err = await fails(() => geocode('x', PARIS, { key: '' }));
  t(err && err.code === 'error' && /no disponible/.test(err.message), `55: Nominatim contesta ${name} en vez de una lista → falla con motivo «error» (no un fallo raro del programa)`, err && [err.code, err.message]);
}
{
  net({ nom: { body: [] } });
  const list = await geocode('x', PARIS, { key: '' });
  t(Array.isArray(list) && list.length === 0, '55: Nominatim sin resultados ([]) → lista vacía, no error');
}

// ---------- kmBetween y FAR_KM (55: avisar si el alojamiento queda muy lejos de la ciudad) ----------
{
  const centro = { lat: 48.8606, lng: 2.3364 }, eiffel = { lat: 48.8584, lng: 2.2945 }, versalles = { lat: 48.8049, lng: 2.1204 }, reims = { lat: 49.2583, lng: 4.0317 };
  const a = kmBetween(centro, eiffel), b = kmBetween(centro, versalles), c = kmBetween(centro, reims);
  t(Math.abs(a - 3.1) < 0.3 && Math.abs(b - 17) < 1.5 && Math.abs(c - 131) < 5, '55: kmBetween mide kilómetros entre dos puntos (París–Eiffel ~3 km, París–Versalles ~17 km, París–Reims ~131 km)', [a, b, c]);
  t(kmBetween(centro, centro) === 0 && Math.abs(kmBetween(centro, reims) - kmBetween(reims, centro)) < 1e-9, '55: kmBetween: mismo punto = 0 y da lo mismo de ida que de vuelta');
  t(FAR_KM === 60 && b < FAR_KM && c > FAR_KM, '55: FAR_KM = 60: Versalles queda dentro y Reims fuera', FAR_KM);
}

// ---------- tiempos máximos (62) ----------
{
  const calls = net({ mt: { hang: true }, nom: { body: NOM } });
  const t0 = performance.now();
  const list = await geocode('Torre Eiffel', PARIS, { key: KEY, timeoutMs: 60 });
  const dt = performance.now() - t0;
  t(calls.length === 2 && hostOf(calls[1]) === 'nominatim.openstreetmap.org' && list.length === 1 && dt >= 55 && dt < 500, '62: si MapTiler no contesta, se corta al llegar al tiempo máximo y se busca en Nominatim', [calls.map(hostOf), dt]);
}
{
  net({ mt: { hang: true }, nom: { hang: true } });
  const t0 = performance.now();
  const err = await fails(() => geocode('x', PARIS, { key: KEY, timeoutMs: 60 }));
  const dt = performance.now() - t0;
  t(err && err.code === 'demora' && /no disponible/.test(err.message) && dt >= 110 && dt < 700, '62: si ninguno contesta, falla con motivo «demora» (no se queda esperando para siempre)', [err && err.code, dt]);
}
{
  net({ nom: { hangBody: true } });
  const t0 = performance.now();
  const err = await fails(() => geocode('x', PARIS, { key: '', timeoutMs: 60 }));
  t(err && err.code === 'demora' && performance.now() - t0 < 500, '62: si la respuesta llega pero no termina de llegar, también se corta («demora»)', err && err.code);
}
{
  globalThis.__belancoTune = { searchGapMs: 0, searchTimeoutMs: 50 };
  net({ nom: { hang: true } });
  const err = await fails(() => geocode('x', PARIS, { key: '' }));
  t(err && err.code === 'demora', '62: sin indicar tiempo, se usa el de fábrica de net.js (acá acortado a 50 ms)', err && err.code);
  globalThis.__belancoTune = { searchGapMs: 0 };
}

// ---------- errores clasificados (62) ----------
for (const [name, nom, code] of [
  ['sin conexión', new TypeError('Failed to fetch'), 'sin_conexion'],
  ['429 (saturado)', { status: 429, body: {} }, 'ocupado'], ['500', { status: 500, body: 'x' }, 'ocupado'], ['503', { status: 503, body: 'x' }, 'ocupado'],
  ['403 (bloqueado)', { status: 403, body: {} }, 'clave'], ['401', { status: 401, body: {} }, 'clave'],
  ['404', { status: 404, body: {} }, 'error'], ['400', { status: 400, body: {} }, 'error'], ['no es JSON', { status: 200, body: 'hola' }, 'error'],
]) {
  net({ nom });
  const err = await fails(() => geocode('x', PARIS, { key: '' }));
  t(err && err.code === code && /no disponible/.test(err.message), `62: Nominatim ${name} → falla con motivo «${code}»`, err && [err.code, err.message]);
}
{
  net({ mt: { hang: true }, nom: { status: 429, body: {} } });
  let err = await fails(() => geocode('x', PARIS, { key: KEY, timeoutMs: 40 }));
  t(err && err.code === 'ocupado', '62: MapTiler no contesta y Nominatim está saturado → «ocupado» (el motivo del último que se probó)', err && err.code);
  net({ mt: { status: 403, body: {} }, nom: new TypeError('x') });
  err = await fails(() => geocode('x', PARIS, { key: KEY }));
  t(err && err.code === 'sin_conexion', '62: MapTiler rechaza la clave y no hay conexión para Nominatim → «sin_conexion»', err && err.code);
}

// ---------- cancelar una búsqueda (54) ----------
{
  const ac = new AbortController(); ac.abort();
  const calls = net({ mt: { body: MT }, nom: { body: NOM } });
  const err = await fails(() => geocode('x', PARIS, { key: KEY, signal: ac.signal }));
  t(err && err.code === 'cancelada' && calls.length === 0, '54: si ya estaba cancelada, no se hace ningún pedido («cancelada»)', [err && err.code, calls.length]);
}
{
  const ac = new AbortController();
  const calls = net({ mt: { hang: true }, nom: { body: NOM } });
  const p = fails(() => geocode('x', PARIS, { key: KEY, signal: ac.signal }));
  await quiet(30); ac.abort();
  const err = await p;
  t(err && err.code === 'cancelada' && calls.length === 1, '54: si se cancela mientras MapTiler piensa, termina «cancelada» y NO sigue con Nominatim', [err && err.code, calls.map(hostOf)]);
}
{
  const ac = new AbortController();
  net({ nom: { hang: true } });
  const p = fails(() => geocode('x', PARIS, { key: '', signal: ac.signal }));
  await quiet(30); ac.abort();
  const err = await p;
  t(err && err.code === 'cancelada', '54: cancelar mientras Nominatim piensa también termina «cancelada» (no «demora»)', err && err.code);
}
{
  globalThis.__belancoTune = { searchGapMs: 400 };
  const calls = net({ nom: { body: NOM } });
  await geocode('a', PARIS, { key: '' });                       // ocupa el turno
  const ac = new AbortController();
  const p = fails(() => geocode('b', PARIS, { key: '', signal: ac.signal }));
  await quiet(40); const t0 = performance.now(); ac.abort();
  const err = await p; const dt = performance.now() - t0;
  await quiet(450);
  t(err && err.code === 'cancelada' && dt < 150, '54: cancelar mientras espera su turno corta enseguida (no espera a que le toque)', [err && err.code, dt]);
  t(calls.length === 1, '54: …y ese pedido no sale nunca', calls.length);
  globalThis.__belancoTune = { searchGapMs: 0 };
}

// ---------- ritmo hacia Nominatim (59) ----------
{
  globalThis.__belancoTune = { searchGapMs: 150 };
  const calls = net({ nom: { body: NOM } });
  await Promise.all([geocode('a', PARIS, { key: '' }), geocode('b', PARIS, { key: '' }), geocode('c', PARIS, { key: '' })]);
  const gaps = calls.times.slice(1).map((x, i) => x - calls.times[i]);
  t(calls.length === 3 && gaps.every(g => g >= 140), '59: tres búsquedas seguidas en Nominatim salen separadas por al menos el ritmo (150 ms acá; 1,1 s de fábrica)', gaps);
  const c2 = net({ mt: { body: MT } });
  const t0 = performance.now();
  await Promise.all([geocode('a', PARIS, { key: KEY }), geocode('b', PARIS, { key: KEY }), geocode('c', PARIS, { key: KEY })]);
  t(c2.length === 3 && performance.now() - t0 < 100, '59: MapTiler (servicio con clave propia) no tiene ese freno', performance.now() - t0);
  globalThis.__belancoTune = { searchGapMs: 0 };
}
{
  net({ nom: { status: 429, body: {}, headers: { 'Retry-After': '1' } } });
  const err = await fails(() => geocode('a', PARIS, { key: '' }));
  t(err && err.code === 'ocupado', '59: Nominatim contesta 429 → «ocupado»', err && err.code);
  const t0 = performance.now();
  net({ nom: { body: NOM } });
  await geocode('b', PARIS, { key: '' });
  t(performance.now() - t0 >= 900, '59: …y como pidió esperar 1 segundo (retry-after), la búsqueda siguiente espera', performance.now() - t0);
}

// ---------- cuenta de lo que pasó, para el diagnóstico (62) ----------
{
  const before = searchStatus();
  t(before && before.maptiler && before.nominatim && Number.isInteger(before.maptiler.n) && Number.isInteger(before.nominatim.errors), '62: searchStatus() cuenta pedidos y errores de cada servicio', before);
  net({ mt: { status: 500, body: 'x' }, nom: { body: NOM } });
  await geocode('Torre Eiffel secreta', PARIS, { key: KEY });
  const after = searchStatus();
  t(after.maptiler.n === before.maptiler.n + 1 && after.maptiler.errors === before.maptiler.errors + 1 && after.maptiler.lastError.code === 'ocupado' && after.nominatim.n === before.nominatim.n + 1 && after.nominatim.ok === before.nominatim.ok + 1, '62: MapTiler con error 500 y Nominatim bien → cada servicio cuenta lo suyo', [before, after]);
  const txt = JSON.stringify(after);
  t(!/secreta/.test(txt) && txt.indexOf(KEY) === -1 && !/https?:/.test(txt) && !/\d{1,3}\.\d{3,}/.test(txt), '62: searchStatus() no guarda lo que se buscó, ni claves, ni direcciones, ni coordenadas', txt);
  after.maptiler.n = 9999;
  t(searchStatus().maptiler.n !== 9999, '62: searchStatus() entrega una copia (cambiarla no cambia la cuenta)');
}

done();
