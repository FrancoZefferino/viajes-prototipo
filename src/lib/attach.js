// =====================================================================
// ARCHIVOS ADJUNTOS DE LAS ENTRADAS (PDF, fotos, capturas de QR)
// Se guardan en el dispositivo (IndexedDB «viajes-adj»): no se envían a ningún servidor y quedan disponibles sin conexión.
// En la entrada (S.tickets[].files) solo queda la ficha { id, name, type, size, k }; el archivo en sí vive acá.
// =====================================================================
const DB = 'viajes-adj', ST = 'files';
export const MAX_MB = 15;
let dbp = null;
const open = () => dbp || (dbp = new Promise((res, rej) => {
  try {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(ST);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error || new Error('indexedDB'));
  } catch (e) { rej(e); }
}));
const run = (mode, f) => open().then(db => new Promise((res, rej) => {
  const t = db.transaction(ST, mode), r = f(t.objectStore(ST));
  t.oncomplete = () => res(r ? r.result : undefined);
  t.onerror = t.onabort = () => rej(t.error || new Error('tx'));
}));
// 'pdf' | 'img' | null (los demás tipos no se aceptan). Es solo un filtro rápido por nombre y tipo declarados (sirve para avisar
// enseguida que algo no va): lo que decide es sniffFile, que mira los bytes.
export const kindOfFile = f => /pdf/i.test(f.type) || /\.pdf$/i.test(f.name) ? 'pdf' : /^image\//.test(f.type) || /\.(png|jpe?g|gif|webp|heic|heif|avif)$/i.test(f.name) ? 'img' : null;
// Qué es un archivo DE VERDAD, mirando sus primeros bytes: el nombre y el tipo que declara pueden mentir (un .zip armado a propósito
// puede traer una página HTML llamada «entrada.pdf» con tipo «text/html»). → { k: 'pdf' | 'img', mime } o null si no es un PDF ni una foto.
// HTML, SVG, texto, video, audio, ZIP y todo lo demás no se acepta. El tipo con el que se guarda y se abre sale de acá, nunca del archivo.
const BRANDS = { heic: 'image/heic', heix: 'image/heic', hevc: 'image/heic', hevx: 'image/heic', heim: 'image/heic', heis: 'image/heic', hevm: 'image/heic', hevs: 'image/heic', mif1: 'image/heif', msf1: 'image/heif', avif: 'image/avif', avis: 'image/avif' };
export async function sniffFile(blob) {
  if (!blob || typeof blob.slice !== 'function' || typeof blob.size !== 'number') return null;
  let u;
  try { u = new Uint8Array(await blob.slice(0, 1024).arrayBuffer()); } catch (e) { return null; }
  const at = (i, txt) => { for (let j = 0; j < txt.length; j++) if (u[i + j] !== txt.charCodeAt(j)) return false; return true; };
  for (let i = 0; i + 5 <= u.length; i++) if (at(i, '%PDF-')) return { k: 'pdf', mime: 'application/pdf' };   // como los visores: dentro de los primeros 1.024 bytes
  if (at(0, '\x89PNG\r\n\x1a\n')) return { k: 'img', mime: 'image/png' };
  if (u[0] === 0xff && u[1] === 0xd8 && u[2] === 0xff) return { k: 'img', mime: 'image/jpeg' };
  if (at(0, 'GIF87a') || at(0, 'GIF89a')) return { k: 'img', mime: 'image/gif' };
  if (at(0, 'RIFF') && at(8, 'WEBP')) return { k: 'img', mime: 'image/webp' };
  if (at(4, 'ftyp') && u.length >= 12) { const mime = BRANDS[String.fromCharCode(u[8], u[9], u[10], u[11])]; if (mime) return { k: 'img', mime }; }   // HEIC, HEIF y AVIF (un video MP4 también es «ftyp», pero con otra marca)
  return null;
}
export const sizeTxt = n => n >= 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
export async function putFile(file) {
  const kind = await sniffFile(file);
  if (!kind) throw new Error('tipo');
  if (file.size > MAX_MB * 1048576) throw new Error('tamaño');
  const id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const blob = new Blob([file], { type: kind.mime });   // el tipo lo fija lo que el archivo ES, no lo que dice ser
  await run('readwrite', s => s.put({ blob, name: file.name }, id));
  return { id, name: file.name || (kind.k === 'pdf' ? 'entrada.pdf' : 'foto'), type: kind.mime, size: file.size, k: kind.k };
}
export const getFile = id => run('readonly', s => s.get(id)).then(r => (r ? r.blob : null));
export const delFiles = ids => (ids && ids.length ? run('readwrite', s => { ids.forEach(i => s.delete(i)); }) : Promise.resolve());
export const allKeys = () => run('readonly', s => s.getAllKeys());
// Direcciones temporales para mostrar o abrir el archivo (se arman una vez por archivo; dos pedidos a la vez comparten la misma).
// Los archivos que ya estaban guardados también se controlan: si no son un PDF ni una foto no se abren (null), y se abren con el
// tipo que les corresponde por sus bytes, no con el que traían guardado.
const urls = new Map();   // id → promesa de la dirección
export function urlOf(id) {
  if (urls.has(id)) return urls.get(id);
  const p = (async () => {
    const b = await getFile(id);
    if (!b) return null;
    const kind = await sniffFile(b);
    if (!kind) return null;
    return URL.createObjectURL(b.type === kind.mime ? b : new Blob([b], { type: kind.mime }));
  })().then(u => { if (!u) urls.delete(id); return u; }, e => { urls.delete(id); throw e; });
  urls.set(id, p);
  return p;
}
export function forgetUrls(ids) { ids.forEach(i => { const p = urls.get(i); if (p) { urls.delete(i); p.then(u => { if (u) URL.revokeObjectURL(u); }, () => {}); } }); }
// Cuánto hace que se subió un archivo (el identificador lleva la hora). Si no se puede saber, se lo trata como recién subido.
export const fileAgeMs = id => { const n = parseInt(String(id).slice(1, 9), 36); return isFinite(n) && n > 1e12 ? Date.now() - n : 0; };
