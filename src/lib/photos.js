// Fotos desde Wikimedia Commons (gratis, con crédito) vía la API de Wikipedia.
const API = 'https://en.wikipedia.org/w/api.php?origin=*&format=json&redirects=1&action=query';
const cache = {};
// el archivo de una foto, para no repetirla en la galería: sin la consulta, porque desde el 17/12/2026 la misma foto llega con «?utm_campaign=api» (principal) y «?utm_campaign=imageinfo» (galería)
const key = u => decodeURIComponent(u.split(/[?#]/)[0].split('/').pop().replace(/^\d+px-/, '')).toLowerCase();
const getJSON = url => fetch(url).then(r => r.json());

/* ---------------- Anchos de miniatura que Wikimedia acepta (v58.18) ----------------
   Según la documentación pública de Wikimedia, sus miniaturas salen solo en unos anchos fijos (la lista está en la página «Common thumbnail sizes» de MediaWiki) y, desde 2026, un
   pedido directo con cualquier otro ancho puede rechazarse con un error 429 («Use thumbnail steps»). La app pedía 900, 1000, 240 y 200 px, que no están en la lista. Ahora todo pedido
   a la API usa un ancho de la lista (GRANDE para las fotos de la ficha y las portadas, CHICA para las miniaturas). Pero el parámetro pithumbsize (foto principal de la ficha, portadas y
   miniaturas) limita el lado MÁS LARGO, así que una foto vertical llega con un ancho menor que el pedido (y casi nunca de la lista); la galería usa iiurlwidth, que fija el ancho. Y lo que
   quedó guardado en el teléfono puede traer un ancho viejo: las direcciones de miniaturas se pasan por stdThumb al leerlas (y las de la ficha, al armarlas). */
const STEPS = [20, 40, 60, 120, 250, 330, 500, 960, 1280, 1920, 3840];
const GRANDE = 960, CHICA = 250;
// Los anchos con que la app pidió miniaturas hasta la v58.17 (240 y 200 px; quedaron guardados en el teléfono) y también los que llegan hoy de una miniatura pedida con 250 (por ejemplo,
// 200 px en una foto vertical 4:5): pasan a 250. Ese paso no existe solo si la foto original es más angosta que 250 px (casi inexistente) y la miniatura tiene su ícono de reemplazo (onerror).
const VIEJOS = { 240: 250, 200: 250 };
// El mayor ancho de la lista que no pasa de w (de 1 a 19 px devuelve 20, el primero: no hay miniaturas tan chicas). Una miniatura de w px sale de una foto original de al menos w px, así que un ancho menor existe siempre; uno mayor podría ser más ancho
// que la original y Wikimedia no agranda (contesta con un error: en la ficha, el cuadro con el texto en vez de la foto). Cuesta un paso de nitidez en las fotos verticales.
export const stdWidth = w => {
  if (VIEJOS[w]) return VIEJOS[w];
  let best = STEPS[0];
  for (const s of STEPS) if (s <= w) best = s;
  return best;
};
// …/thumb/a/ab/Archivo.jpg/240px-Archivo.jpg → …/250px-Archivo.jpg. Solo cambia el ancho de una miniatura de Wikimedia (también «page1-240px-…» de un PDF); todo lo demás vuelve igual.
// El tope de 2000 caracteres solo deja afuera lo absurdo: un nombre de archivo en cirílico o griego de unas 60 letras ya pasa de 600 una vez codificado y repetido en la dirección.
// v58.20: desde el 17/12/2026 la API manda las miniaturas desde thumb.wikimedia.org y con «?utm_…» al final (las guardadas antes son de upload.wikimedia.org, sin consulta). Los dos
// sitios contestan 400 a un ancho fuera de la lista, así que se corrige en los dos; la consulta (o el «#…») queda tal cual, detrás del camino corregido.
const WIKIMEDIA = /^https:\/\/(upload|thumb)\.wikimedia\.org\//;
export function stdThumb(u) {
  if (typeof u !== 'string' || u.length > 2000 || !WIKIMEDIA.test(u)) return u;
  const q = u.search(/[?#]/), path = q < 0 ? u : u.slice(0, q), rest = q < 0 ? '' : u.slice(q);
  const i = path.lastIndexOf('/'), head = path.slice(0, i + 1);
  if (!head.includes('/thumb/')) return u;
  const m = /^((?:lossy-|qlow-)?(?:page\d+-)?)(\d+)(px-.+)$/.exec(path.slice(i + 1));
  return m ? head + m[1] + stdWidth(+m[2]) + m[3] + rest : u;
}

async function imagesFor(title) {
  const urls = [];
  try {
    const r = await getJSON(`${API}&prop=pageimages&piprop=thumbnail&pithumbsize=${GRANDE}&titles=${encodeURIComponent(title)}`);
    const pg = Object.values(r.query.pages)[0];
    if (pg && pg.thumbnail) urls.push(stdThumb(pg.thumbnail.source));
  } catch (e) { /* sin foto principal */ }
  try {
    const r = await getJSON(`${API}&generator=images&gimlimit=50&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=${GRANDE}&titles=${encodeURIComponent(title)}`);
    for (const pg of Object.values((r.query && r.query.pages) || {})) {
      const ii = pg.imageinfo && pg.imageinfo[0];
      if (!ii || ii.mime !== 'image/jpeg' || ii.width < 900 || ii.height < 500) continue;
      if (/map|plan|logo|flag|location|seal|signature|coat|diagram|carte/i.test(pg.title)) continue;
      const u = stdThumb(ii.thumburl || ii.url);
      if (urls.some(x => key(x) === key(u))) continue;
      urls.push(u);
      if (urls.length >= 5) break;
    }
  } catch (e) { /* sin galería */ }
  return urls.slice(0, 5);   // hasta 5 fotos
}

let CITY_WORD = 'Paris';   // palabra que se suma al buscar un artículo por nombre
export const setPhotoCity = w => { CITY_WORD = w; };

export async function loadPhotos(item) {
  if (cache[item.id]) return cache[item.id];
  let urls = await imagesFor(item.wiki);
  if (!urls.length) { // si el título no existe, buscamos el artículo por nombre
    try {
      const s = await getJSON(`${API}&list=search&srlimit=1&srsearch=${encodeURIComponent(item.name + ' ' + CITY_WORD)}`);
      const t = s.query.search[0] && s.query.search[0].title;
      if (t) urls = await imagesFor(t);
    } catch (e) { /* nada */ }
  }
  return (cache[item.id] = urls);
}

/* ---------------- Foto de portada de cada ciudad (pantalla Inicio) ----------------
   Foto real de Wikimedia Commons: la del artículo de un lugar famoso de la ciudad (si no hay, la del artículo de la ciudad).
   Queda guardada en el teléfono; mientras no llega (o si no hay internet) la tarjeta usa un degradado. */
const CP_KEY = 'viajes-cityphoto-v1';
const CITY_ART = {
  paris: ['Eiffel Tower', 'Paris'], roma: ['Colosseum', 'Rome'], londres: ['Tower Bridge', 'London'], madrid: ['Palacio Real de Madrid', 'Madrid'],
  barcelona: ['Sagrada Família', 'Barcelona'], munich: ['Marienplatz', 'Munich'], berlin: ['Brandenburg Gate', 'Berlin'], venecia: ['Grand Canal (Venice)', 'Venice'],
  lisboa: ['Belém Tower', 'Lisbon'], praga: ['Charles Bridge', 'Prague'], viena: ['Schönbrunn Palace', 'Vienna'],
  milan: ['Milan Cathedral', 'Milan'], niza: ['Promenade des Anglais', 'Nice'], salzburgo: ['Hohensalzburg Fortress', 'Salzburg'],
  // v57.1 · 49 ciudades más: un lugar emblemático (artículo de Wikipedia en inglés) y, si no tiene foto, la ciudad
  amsterdam: ['Canals of Amsterdam', 'Amsterdam'], florencia: ['Florence Cathedral', 'Florence'], budapest: ['Hungarian Parliament Building', 'Budapest'],
  estambul: ['Hagia Sophia', 'Istanbul'], edimburgo: ['Edinburgh Castle', 'Edinburgh'], atenas: ['Parthenon', 'Athens'], sevilla: ['Seville Cathedral', 'Seville'],
  oporto: ['Dom Luís I Bridge', 'Porto'], copenhague: ['Nyhavn', 'Copenhagen'], estocolmo: ['Gamla stan', 'Stockholm'], cracovia: ['Wawel Castle', 'Kraków'],
  dubrovnik: ['Walls of Dubrovnik', 'Dubrovnik'], dublin: ['Trinity College Dublin', 'Dublin'], brujas: ['Belfry of Bruges', 'Bruges'], napoles: ["Castel dell'Ovo", 'Naples'],
  granada: ['Alhambra', 'Granada'], bruselas: ['Grand-Place', 'Brussels'], lucerna: ['Chapel Bridge', 'Lucerne'], valencia: ['City of Arts and Sciences', 'Valencia'],
  tallin: ['Tallinn Old Town', 'Tallinn'], split: ["Diocletian's Palace", 'Split, Croatia'], estrasburgo: ['Strasbourg Cathedral', 'Strasbourg'],
  bolonia: ['Two Towers (Bologna)', 'Bologna'], verona: ['Verona Arena', 'Verona'], bergen: ['Bryggen', 'Bergen'], reikiavik: ['Hallgrímskirkja', 'Reykjavík'],
  lavaleta: ['Valletta', 'Grand Harbour'], lyon: ['Basilica of Notre-Dame de Fourvière', 'Lyon'], zurich: ['Grossmünster', 'Zürich'], sansebastian: ['San Sebastián'],
  burdeos: ['Place de la Bourse', 'Bordeaux'], palermo: ['Palermo Cathedral', 'Palermo'], gante: ['Gravensteen', 'Ghent'], liubliana: ['Ljubljana Castle', 'Ljubljana'],
  varsovia: ['Warsaw Old Town', 'Warsaw'], hamburgo: ['Elbphilharmonie', 'Hamburg'], oslo: ['Oslo Opera House', 'Oslo'], helsinki: ['Helsinki Cathedral', 'Helsinki'],
  malaga: ['Alcazaba of Málaga', 'Málaga'], siena: ['Piazza del Campo', 'Siena'], riga: ['House of the Blackheads', 'Riga'], gdansk: ['Gdańsk'],
  bucarest: ['Palace of the Parliament', 'Bucharest'], innsbruck: ['Golden Roof', 'Innsbruck'], marsella: ['Notre-Dame de la Garde', 'Marseille'],
  vilna: ['Vilnius Cathedral', 'Vilnius'], sarajevo: ['Baščaršija', 'Sarajevo'], colonia: ['Cologne Cathedral', 'Cologne'], kotor: ['Bay of Kotor', 'Kotor'],
};
let CP = {};
try { CP = JSON.parse(localStorage.getItem(CP_KEY)) || {}; } catch (e) { CP = {}; }
const cpTried = new Set();
export const cityPhotoOf = id => stdThumb(CP[id]) || '';
export async function loadCityPhoto(id) {
  if (CP[id]) return stdThumb(CP[id]);
  if (cpTried.has(id)) return '';
  cpTried.add(id);
  for (const title of CITY_ART[id] || []) {
    try {
      const r = await getJSON(`${API}&prop=pageimages&piprop=thumbnail&pithumbsize=${GRANDE}&titles=${encodeURIComponent(title)}`);
      const pg = Object.values((r.query && r.query.pages) || {})[0];
      if (pg && pg.thumbnail && pg.thumbnail.source) {
        CP[id] = pg.thumbnail.source;
        try { localStorage.setItem(CP_KEY, JSON.stringify(CP)); } catch (e) { /* sin espacio */ }
        return stdThumb(CP[id]);
      }
    } catch (e) { cpTried.delete(id); return ''; }   // sin conexión: se reintenta la próxima vez
  }
  return '';
}

/* ---------------- Miniaturas para las listas ----------------
   Una sola consulta por tanda de lugares (hasta 40 títulos juntos) y de la foto principal del artículo, en tamaño chico.
   Queda guardado en el teléfono: la próxima vez no se pide nada. '' = ese lugar no tiene foto (se muestra un ícono). */
const TH_KEY = 'viajes-thumbs-v1';
let THUMBS = {};
try { THUMBS = JSON.parse(localStorage.getItem(TH_KEY)) || {}; } catch (e) { THUMBS = {}; }
const tried = new Set();     // lo que ya se pidió en esta sesión (no se repite aunque falle)
const saveThumbs = () => { try { localStorage.setItem(TH_KEY, JSON.stringify(THUMBS)); } catch (e) { /* sin espacio: no pasa nada */ } };
const TH_API = API + '&prop=pageimages&piprop=thumbnail&pithumbsize=' + CHICA;

export const thumbOf = id => stdThumb(THUMBS[id]);   // undefined = todavía no se sabe · '' = sin foto · url = foto (con un ancho de la lista aunque se haya guardado con otro)
export const thumbKnown = id => THUMBS[id] !== undefined;

// Devuelve true solo si se aprendió algo nuevo (para volver a dibujar la lista). Si todo falló (sin conexión, error de Wikipedia) devuelve false: Mi viaje se
// redibuja cuando se aprende algo y al redibujarse vuelve a pedir lo que falta; si avisara «aprendí algo» sin haber aprendido nada, sin internet se redibujaría sin parar.
export async function loadThumbs(items) {
  let learned = false;
  const todo = [];
  for (const it of items) {
    if (!it || !it.wiki || THUMBS[it.id] !== undefined || tried.has(it.id)) continue;
    tried.add(it.id); todo.push(it);
  }
  if (!todo.length) return false;
  const missing = [];
  for (let i = 0; i < todo.length; i += 40) {
    const part = todo.slice(i, i + 40);
    try {
      const r = await getJSON(`${TH_API}&titles=${encodeURIComponent(part.map(p => p.wiki.replace(/_/g, ' ')).join('|'))}`);
      const q = r.query || {}, map = {};
      (q.normalized || []).forEach(n => { map[n.from] = n.to; });
      (q.redirects || []).forEach(n => { map[n.from] = n.to; });
      const byTitle = {};
      Object.values(q.pages || {}).forEach(pg => { byTitle[pg.title] = pg; });
      for (const it of part) {
        let t = it.wiki.replace(/_/g, ' ');
        for (let k = 0; k < 3 && map[t]; k++) t = map[t];
        const pg = byTitle[t];
        if (pg && pg.thumbnail) { THUMBS[it.id] = pg.thumbnail.source; learned = true; }
        else if (pg && pg.missing !== undefined) missing.push(it);   // el artículo no existe con ese título: se busca por nombre
        else if (pg) { THUMBS[it.id] = ''; learned = true; }         // existe pero sin foto
      }
    } catch (e) { part.forEach(p => tried.delete(p.id)); }          // sin conexión: se reintenta la próxima vez
  }
  for (const it of missing.slice(0, 12)) {
    try {
      const r = await getJSON(`${TH_API}&generator=search&gsrlimit=1&gsrsearch=${encodeURIComponent(it.name + ' ' + CITY_WORD)}`);
      const pg = Object.values((r.query && r.query.pages) || {})[0];
      THUMBS[it.id] = pg && pg.thumbnail ? pg.thumbnail.source : ''; learned = true;
    } catch (e) { /* queda sin foto por ahora */ }
  }
  if (learned) saveThumbs();
  return learned;
}

/* ---------------- Fotos de las ciudades (pantalla de un país, v58.16) ----------------
   La foto principal del artículo de Wikipedia de cada ciudad, en miniatura. Para cada ciudad se prueba, en orden: el lugar emblemático de la lista de
   arriba (las primeras 63), la palabra de Wikipedia de la ciudad y su nombre; vale el primero que tenga foto. Una consulta por vuelta con el título
   que toca de cada ciudad (hasta 40 juntos): las que no tuvieron foto pasan al título siguiente en la vuelta que sigue. Queda guardado en el teléfono
   (aparte de las fotos de los lugares): '' = ninguna tiene foto (se ve el ícono del mapa); sin conexión no se guarda nada y se reintenta.
   Guardado en el teléfono: id → { u: la foto ('' = ninguna), k: la huella de los títulos con que se pidió }. Si más adelante se corrigen los títulos de una
   ciudad (su lugar emblemático, su palabra de Wikipedia o su nombre), la huella cambia: lo guardado deja de valer y se vuelve a pedir, así que la corrección
   llega también a los teléfonos que ya habían guardado una foto equivocada o «sin foto». Lo que se lee del teléfono se valida: solo vale una entrada
   { u, k } de textos, con u vacía o una dirección http(s); lo demás se ignora (y se pisa la próxima vez que se guarda). */
const CT_KEY = 'viajes-citythumbs-v1';
const okUrl = u => typeof u === 'string' && (u === '' || /^https?:\/\//i.test(u));
let CTH = Object.create(null);
try {
  const raw = JSON.parse(localStorage.getItem(CT_KEY));
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) for (const id of Object.keys(raw)) { const e = raw[id]; if (e && typeof e === 'object' && !Array.isArray(e) && okUrl(e.u) && typeof e.k === 'string') CTH[id] = { u: e.u, k: e.k }; }
} catch (e) { CTH = Object.create(null); }
const saveCityThumbs = () => { try { localStorage.setItem(CT_KEY, JSON.stringify(CTH)); } catch (e) { /* sin espacio: no pasa nada */ } };
const CT_API = API + '&prop=pageimages&piprop=thumbnail&pithumbsize=' + CHICA;

export const cityThumbTitles = c => {
  const out = [];
  for (const t of [...(CITY_ART[c.id] || []), c.wikiWord, c.name]) if (t && !out.includes(t)) out.push(t);
  return out;
};
// La huella de los títulos de una ciudad (un número corto en base 36): cambia cuando cambia alguno de sus títulos
export const cityThumbKey = c => { const s = cityThumbTitles(c).join('|'); let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
// La foto de la ciudad: undefined = todavía no se sabe (o se guardó con otros títulos) · '' = sin foto · url = foto
export const cityThumbOf = c => { const e = c && c.id ? CTH[c.id] : null; return e && e.k === cityThumbKey(c) ? stdThumb(e.u) : undefined; };

async function runCityThumbs(list) {
  let pend = [], learned = false;
  for (const c of list || []) {
    if (!c || !c.id || cityThumbOf(c) !== undefined) continue;
    const titles = cityThumbTitles(c);
    if (titles.length) pend.push({ id: c.id, k: cityThumbKey(c), titles, i: 0 });
  }
  while (pend.length) {
    const next = [];
    for (let k = 0; k < pend.length; k += 40) {
      const part = pend.slice(k, k + 40);
      let q;
      try {
        const r = await getJSON(`${CT_API}&titles=${encodeURIComponent(part.map(p => p.titles[p.i]).join('|'))}`);
        if (!r || typeof r !== 'object' || !r.query || typeof r.query !== 'object') throw new Error('respuesta sin «query»');   // Wikipedia a veces contesta con un error (exceso de pedidos…): es una caída, no un «sin foto»
        q = r.query;
      } catch (e) { saveCityThumbs(); return learned; }   // sin conexión (o con error): lo ya aprendido queda; lo demás se reintenta la próxima vez
      const map = {}, byTitle = {};
      (q.normalized || []).forEach(n => { map[n.from] = n.to; });
      (q.redirects || []).forEach(n => { map[n.from] = n.to; });
      Object.values(q.pages || {}).forEach(pg => { byTitle[pg.title] = pg; });
      for (const p of part) {
        let t = p.titles[p.i];
        for (let j = 0; j < 3 && map[t]; j++) t = map[t];
        const pg = byTitle[t], src = pg && pg.thumbnail && pg.thumbnail.source;
        if (src && okUrl(src)) { CTH[p.id] = { u: src, k: p.k }; learned = true; }
        else if (++p.i < p.titles.length) next.push(p);
        else CTH[p.id] = { u: '', k: p.k };                   // ningún título tiene foto
      }
    }
    pend = next;
  }
  saveCityThumbs();
  return learned;
}
let ctChain = Promise.resolve();
// Devuelve true si se aprendió alguna foto nueva. Las llamadas se hacen de a una: dos pantallas que piden lo mismo no lo piden dos veces.
export function loadCityThumbs(list) {
  const p = ctChain.then(() => runCityThumbs(list), () => runCityThumbs(list));
  ctChain = p.catch(() => {});
  return p;
}
