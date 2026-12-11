// =====================================================================
// ZIP MÍNIMO PROPIO (sin librerías): escribe y lee archivos .zip SIN compresión (método «almacenado»).
// Los PDF y las fotos ya vienen comprimidos, así que comprimir de nuevo casi no ahorra y complicaría la lectura.
// Se lee con cuidado: es un archivo que viene de afuera. Nada de ZIP64, cifrado, nombres con «..» o rutas absolutas, entradas
// repetidas o solapadas, ni tamaños que no coincidan con lo declarado. Cada entrada se comprueba con su CRC al leerla.
// Todo se hace con «Blob»: los archivos grandes no se juntan enteros en memoria.
// =====================================================================
export const MAX_ZIP = 500 * 1048576;     // tamaño máximo de un .zip que se arma o se acepta
export const MAX_ENTRIES = 20000;
const MAX_CD = 8 * 1048576;               // el índice del zip no puede ser enorme
const CHUNK = 4 * 1048576;
const enc = new TextEncoder();
const dec = new TextDecoder('utf-8', { fatal: true });

let T = null;
const table = () => {
  if (T) return T;
  T = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; }
  return T;
};
export function crc32(u8, crc = 0) {
  const t = table(); let c = ~crc >>> 0;
  for (let i = 0; i < u8.length; i++) c = t[(c ^ u8[i]) & 255] ^ (c >>> 8);
  return ~c >>> 0;
}
export async function crcBlob(blob) {
  let crc = 0;
  for (let o = 0; o < blob.size; o += CHUNK) crc = crc32(new Uint8Array(await blob.slice(o, Math.min(blob.size, o + CHUNK)).arrayBuffer()), crc);
  return crc;
}
// Nombre de entrada seguro: relativo, con «/», sin «..», sin letras de control, no vacío. (Una carpeta termina en «/».)
export function okName(n) {
  if (typeof n !== 'string' || !n || n.length > 240) return false;
  if (/[\\\u0000-\u001f\u007f]/.test(n) || n.startsWith('/') || /^[a-zA-Z]:/.test(n)) return false;
  const parts = n.endsWith('/') ? n.slice(0, -1).split('/') : n.split('/');
  return parts.every(p => p && p !== '.' && p !== '..');
}
const dosTime = d => ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF;
const dosDate = d => ((Math.max(0, d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF;

// entries: [{ name, data: Blob | Uint8Array | string }] → { ok: true, blob, size, list: [{ name, size, crc }] } | { ok: false, reason }
export async function writeZip(entries, { at = new Date(), maxBytes = MAX_ZIP } = {}) {
  if (!Array.isArray(entries) || entries.length > MAX_ENTRIES) return { ok: false, reason: 'entradas' };
  const seen = new Set(), list = [], prepared = [];
  let total = 22;
  for (const e of entries) {
    if (!okName(e.name) || e.name.endsWith('/') || seen.has(e.name)) return { ok: false, reason: 'nombre', name: e.name };
    seen.add(e.name);
    const data = typeof e.data === 'string' ? enc.encode(e.data) : e.data;
    const size = data.size != null ? data.size : data.length;
    const nm = enc.encode(e.name);
    total += 30 + nm.length + size + 46 + nm.length;
    if (total > maxBytes || size >= 0xFFFFFFFF) return { ok: false, reason: 'grande' };
    prepared.push({ name: e.name, nm, data, size });
  }
  const time = dosTime(at), date = dosDate(at), parts = [], central = [];
  let off = 0;
  for (const p of prepared) {
    const crc = p.data instanceof Blob ? await crcBlob(p.data) : crc32(p.data);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
    lh.setUint16(10, time, true); lh.setUint16(12, date, true); lh.setUint32(14, crc, true); lh.setUint32(18, p.size, true); lh.setUint32(22, p.size, true);
    lh.setUint16(26, p.nm.length, true); lh.setUint16(28, 0, true);
    parts.push(new Uint8Array(lh.buffer), p.nm, p.data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
    ch.setUint16(12, time, true); ch.setUint16(14, date, true); ch.setUint32(16, crc, true); ch.setUint32(20, p.size, true); ch.setUint32(24, p.size, true);
    ch.setUint16(28, p.nm.length, true); ch.setUint32(42, off, true);
    central.push(new Uint8Array(ch.buffer), p.nm);
    off += 30 + p.nm.length + p.size;
    list.push({ name: p.name, size: p.size, crc });
  }
  const cdSize = central.reduce((a, b) => a + b.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, prepared.length, true); end.setUint16(10, prepared.length, true); end.setUint32(12, cdSize, true); end.setUint32(16, off, true);
  const blob = new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' });
  return { ok: true, blob, size: blob.size, list };
}

// Abre un .zip → { ok: true, entries: [{ name, size, crc, start }], readBytes(name, max), readBlob(name, type) } | { ok: false, reason }
// reason: 'formato' | 'grande' | 'zip64' | 'cifrado' | 'metodo' | 'nombre' | 'solapa' | 'entradas'
export async function readZip(blob, { maxBytes = MAX_ZIP, maxEntries = MAX_ENTRIES } = {}) {
  const bad = reason => ({ ok: false, reason });
  try {
    const size = blob.size;
    if (size < 22) return bad('formato');
    if (size > maxBytes) return bad('grande');
    const tailLen = Math.min(size, 65557), tail = new Uint8Array(await blob.slice(size - tailLen).arrayBuffer());
    let e = -1;
    for (let i = tail.length - 22; i >= 0; i--) {
      if (tail[i] === 0x50 && tail[i + 1] === 0x4b && tail[i + 2] === 5 && tail[i + 3] === 6) {
        const cl = tail[i + 20] | (tail[i + 21] << 8);
        if (i + 22 + cl === tail.length) { e = i; break; }       // el comentario tiene que terminar justo al final del archivo
      }
    }
    if (e < 0) return bad('formato');
    const dv = new DataView(tail.buffer, tail.byteOffset + e, 22);
    const disk = dv.getUint16(4, true), cdDisk = dv.getUint16(6, true), onDisk = dv.getUint16(8, true), n = dv.getUint16(10, true), cdSize = dv.getUint32(12, true), cdOff = dv.getUint32(16, true);
    if (n === 0xFFFF || cdSize === 0xFFFFFFFF || cdOff === 0xFFFFFFFF) return bad('zip64');
    if (disk !== 0 || cdDisk !== 0 || onDisk !== n) return bad('formato');
    if (n > maxEntries) return bad('entradas');
    const eocdAt = size - tailLen + e;
    if (cdSize > MAX_CD || cdOff + cdSize !== eocdAt) return bad('formato');
    const cd = new Uint8Array(await blob.slice(cdOff, cdOff + cdSize).arrayBuffer()), cv = new DataView(cd.buffer);
    const entries = [], names = new Set(); let p = 0, sum = 0;
    for (let i = 0; i < n; i++) {
      if (p + 46 > cd.length || cv.getUint32(p, true) !== 0x02014b50) return bad('formato');
      const flags = cv.getUint16(p + 8, true), method = cv.getUint16(p + 10, true), crc = cv.getUint32(p + 16, true), cs = cv.getUint32(p + 20, true), us = cv.getUint32(p + 24, true);
      const nl = cv.getUint16(p + 28, true), xl = cv.getUint16(p + 30, true), ml = cv.getUint16(p + 32, true), lho = cv.getUint32(p + 42, true);
      if (p + 46 + nl + xl + ml > cd.length) return bad('formato');
      if (flags & 1) return bad('cifrado');
      if (cs === 0xFFFFFFFF || us === 0xFFFFFFFF || lho === 0xFFFFFFFF) return bad('zip64');
      const nb = cd.subarray(p + 46, p + 46 + nl);
      let name;
      if (flags & 0x800) { try { name = dec.decode(nb); } catch (er) { return bad('nombre'); } }
      else { if (nb.some(b => b > 127)) return bad('nombre'); name = String.fromCharCode(...nb); }
      p += 46 + nl + xl + ml;
      if (!okName(name) || names.has(name)) return bad('nombre');
      names.add(name);
      if (name.endsWith('/')) { if (us || cs) return bad('formato'); continue; }       // carpeta: no se guarda nada
      if (method !== 0) return bad('metodo');
      if (cs !== us) return bad('formato');
      sum += us; if (sum > maxBytes) return bad('grande');
      if (lho + 30 + nl > cdOff) return bad('formato');
      const lh = new Uint8Array(await blob.slice(lho, lho + 30 + nl).arrayBuffer()), lv = new DataView(lh.buffer);
      if (lh.length < 30 + nl || lv.getUint32(0, true) !== 0x04034b50 || lv.getUint16(26, true) !== nl) return bad('formato');
      for (let k = 0; k < nl; k++) if (lh[30 + k] !== nb[k]) return bad('formato');
      const start = lho + 30 + nl + lv.getUint16(28, true);
      if (start + us > cdOff) return bad('formato');
      entries.push({ name, size: us, crc, start });
    }
    if (p !== cd.length) return bad('formato');
    const sorted = [...entries].sort((a, b) => a.start - b.start);
    for (let i = 1; i < sorted.length; i++) if (sorted[i].start < sorted[i - 1].start + sorted[i - 1].size) return bad('solapa');
    const byName = new Map(entries.map(x => [x.name, x]));
    const slice = (x, type) => blob.slice(x.start, x.start + x.size, type);
    return {
      ok: true, entries,
      has: name => byName.has(name),
      // El contenido, ya comprobado con su CRC (null si no está o no coincide). max: tamaño máximo que se acepta.
      async readBlob(name, type = '') { const x = byName.get(name); if (!x) return null; const b = slice(x, type); return (await crcBlob(b)) === x.crc ? b : null; },
      async readBytes(name, max = Infinity) { const x = byName.get(name); if (!x || x.size > max) return null; const u = new Uint8Array(await slice(x).arrayBuffer()); return crc32(u) === x.crc ? u : null; },
    };
  } catch (er) { return bad('formato'); }
}
