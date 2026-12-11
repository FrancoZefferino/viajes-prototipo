// v52 · Buscador de direcciones (por ejemplo el hotel): MapTiler primero y, si no sirve, Nominatim de OpenStreetMap
import { t, done } from './fakeenv.mjs';
const { geocode } = await import('../../src/lib/routing.js');
const { MAPTILER_KEY } = await import('../../src/config.js');

const PARIS = { cc: 'fr', viewbox: '2.15,48.95,2.55,48.75' };      // oeste, norte, este, sur (como lo pide Nominatim)
const MT = { type: 'FeatureCollection', features: [
  { id: 'poi.1', text: 'Torre Eiffel', place_name: 'Torre Eiffel, 5 Avenue Anatole France, 75007 París, Francia', center: [2.2945, 48.8584], geometry: { type: 'Point', coordinates: [2.2945, 48.8584] } },
  { id: 'poi.2', text: 'Hotel Eiffel Seine', place_name: 'Hotel Eiffel Seine, 3 Boulevard de Grenelle, París', geometry: { type: 'Point', coordinates: [2.2897, 48.8517] } },
] };
const NOM = [{ display_name: 'Torre Eiffel, 5, Avenue Anatole France, París, Francia', lat: '48.8582599', lon: '2.2945006' }];
const KEY = 'CLAVE-DE-PRUEBA-MT';

// Internet de mentira: cada servicio contesta lo que se le indique y se anotan los pedidos
function net({ mt, nom } = {}) {
  const calls = [];
  globalThis.fetch = async url => {
    calls.push(String(url));
    const u = new URL(url), r = u.host === 'api.maptiler.com' ? mt : u.host === 'nominatim.openstreetmap.org' ? nom : new Error('host inesperado ' + u.host);
    if (r instanceof Error) throw r;
    if (!r) throw new Error('sin respuesta preparada');
    return new Response(typeof r.body === 'string' ? r.body : JSON.stringify(r.body), { status: r.status ?? 200 });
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
  t(list.length === 1 && list[0].lat === 48.8582599 && list[0].lng === 2.2945006 && list[0].label === NOM[0].display_name && list[0].src !== 'maptiler', `52: …y los resultados de Nominatim quedan como siempre: ${name}`, list);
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

done();
