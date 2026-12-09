// Fotos desde Wikimedia Commons (gratis, con crédito) vía la API de Wikipedia.
const API = 'https://en.wikipedia.org/w/api.php?origin=*&format=json&redirects=1&action=query';
const cache = {};
const key = u => decodeURIComponent(u.split('/').pop().replace(/^\d+px-/, '')).toLowerCase();
const getJSON = url => fetch(url).then(r => r.json());

async function imagesFor(title) {
  const urls = [];
  try {
    const r = await getJSON(`${API}&prop=pageimages&piprop=thumbnail&pithumbsize=900&titles=${encodeURIComponent(title)}`);
    const pg = Object.values(r.query.pages)[0];
    if (pg && pg.thumbnail) urls.push(pg.thumbnail.source);
  } catch (e) { /* sin foto principal */ }
  try {
    const r = await getJSON(`${API}&generator=images&gimlimit=50&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=900&titles=${encodeURIComponent(title)}`);
    for (const pg of Object.values((r.query && r.query.pages) || {})) {
      const ii = pg.imageinfo && pg.imageinfo[0];
      if (!ii || ii.mime !== 'image/jpeg' || ii.width < 900 || ii.height < 500) continue;
      if (/map|plan|logo|flag|location|seal|signature|coat|diagram|carte/i.test(pg.title)) continue;
      const u = ii.thumburl || ii.url;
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
