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
// 'pdf' | 'img' | null (los demás tipos no se aceptan)
export const kindOfFile = f => /pdf/i.test(f.type) || /\.pdf$/i.test(f.name) ? 'pdf' : /^image\//.test(f.type) || /\.(png|jpe?g|gif|webp|heic|heif|avif)$/i.test(f.name) ? 'img' : null;
export const sizeTxt = n => n >= 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
export async function putFile(file) {
  const k = kindOfFile(file);
  if (!k) throw new Error('tipo');
  if (file.size > MAX_MB * 1048576) throw new Error('tamaño');
  const id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  await run('readwrite', s => s.put({ blob: file, name: file.name }, id));
  return { id, name: file.name || (k === 'pdf' ? 'entrada.pdf' : 'foto'), type: file.type || (k === 'pdf' ? 'application/pdf' : 'image/jpeg'), size: file.size, k };
}
export const getFile = id => run('readonly', s => s.get(id)).then(r => (r ? r.blob : null));
export const delFiles = ids => (ids && ids.length ? run('readwrite', s => { ids.forEach(i => s.delete(i)); }) : Promise.resolve());
export const allKeys = () => run('readonly', s => s.getAllKeys());
// Direcciones temporales para mostrar o abrir el archivo (se arman una vez por archivo)
const urls = new Map();
export async function urlOf(id) {
  if (urls.has(id)) return urls.get(id);
  const b = await getFile(id);
  if (!b) return null;
  const u = URL.createObjectURL(b); urls.set(id, u); return u;
}
export function forgetUrls(ids) { ids.forEach(i => { if (urls.has(i)) { URL.revokeObjectURL(urls.get(i)); urls.delete(i); } }); }
// Cuánto hace que se subió un archivo (el identificador lleva la hora). Si no se puede saber, se lo trata como recién subido.
export const fileAgeMs = id => { const n = parseInt(String(id).slice(1, 9), 36); return isFinite(n) && n > 1e12 ? Date.now() - n : 0; };
