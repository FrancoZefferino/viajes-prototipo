// =====================================================================
// COPIA DE SEGURIDAD COMPLETA (.zip): los viajes (el mismo JSON de la copia liviana) + los archivos adjuntos de las entradas.
//   copia.json                  (o copia-1.json, copia-2.json… si los viajes no entran en un solo JSON)
//   adjuntos/<id>.<ext>         cada PDF, foto o captura de QR, una sola vez aunque lo usen varias entradas
//   LEEME.txt                   qué es cada cosa
// La copia liviana (.json) sigue existiendo: este archivo es una alternativa para no perder los adjuntos.
// =====================================================================
import { writeZip, readZip, MAX_ZIP } from './zip.js';
import { MAX_BACKUP } from './share.js';

export const JSON_ENTRY = /^copia(-\d{1,4})?\.json$/;
export const ATT_ENTRY = /^adjuntos\/([A-Za-z0-9_-]{1,40})(\.[A-Za-z0-9]{1,8})?$/;
export const ATT_MAX = 15 * 1048576;          // igual que el límite de cada adjunto en la app

const extOf = m => {
  const x = /\.([a-z0-9]{1,5})$/i.exec(String((m && m.name) || ''));
  if (x) return '.' + x[1].toLowerCase();
  return m && m.k === 'pdf' ? '.pdf' : '';
};
// Los adjuntos que usan estos viajes: Map id → { id, name, type, size, k } (una vez cada uno)
export function collectFiles(trips) {
  const m = new Map();
  for (const t of trips) for (const tk of ((t.state && t.state.tickets) || [])) for (const f of (tk.files || [])) if (f && typeof f.id === 'string' && !m.has(f.id)) m.set(f.id, f);
  return m;
}
const LEEME = (n, f, at) => `Copia de seguridad completa de Belanco
Hecha el ${at}.

Qué hay adentro
- copia.json: tus viajes (itinerarios, entradas, presupuesto, notas).
- adjuntos/: ${f} archivo${f === 1 ? '' : 's'} de tus entradas (PDF, fotos y capturas de QR).

Cómo restaurarla
Abrí Belanco → Ajustes → Aplicación → Copia de seguridad → Restaurar desde un archivo, y elegí este archivo .zip.
Los viajes se suman a los que ya tengas: no se borra ni se reemplaza nada.

Este archivo contiene datos personales (códigos, importes, entradas). Guardalo en un lugar seguro.
Viajes en esta copia: ${n}.
`;

// plan: lo que devuelve planBackup (partes con su JSON). trips: los mismos viajes que se pasaron a planBackup.
// getBlob(id) → Blob | null. Devuelve { ok, blob, size, files, have: Set de ids incluidos, missing: [metadatos] } o { ok: false, reason }.
export async function buildBackupZip(plan, trips, getBlob, { at = new Date(), maxBytes = MAX_ZIP } = {}) {
  if (!plan || !plan.ok) return { ok: false, reason: 'plan' };
  const entries = plan.parts.map((p, i) => ({ name: plan.parts.length === 1 ? 'copia.json' : `copia-${i + 1}.json`, data: p.json }));
  const want = collectFiles(trips), have = new Set(), missing = [], used = new Set();
  for (const [id, meta] of want) {
    let b = null;
    try { b = await getBlob(id); } catch (e) { b = null; }
    if (!b || !b.size || b.size > ATT_MAX) { missing.push(meta); continue; }
    entries.push({ name: `adjuntos/${id}${extOf(meta)}`, data: b });
    have.add(id);
  }
  entries.push({ name: 'LEEME.txt', data: LEEME(plan.trips, have.size, at.toLocaleDateString('es')) });
  const w = await writeZip(entries, { at, maxBytes });
  if (!w.ok) return { ok: false, reason: w.reason === 'grande' ? 'grande' : 'zip' };
  // Se abre lo que se acaba de armar, tal como lo haría la restauración, y se comparan los CRC con lo que se quiso guardar
  const back = await readBackupZip(w.blob);
  if (!back.ok) return { ok: false, reason: 'releer' };
  for (const p of plan.parts) if (!back.jsons.some(j => j.text === p.json)) return { ok: false, reason: 'releer' };
  for (const id of have) if (!back.att.has(id)) return { ok: false, reason: 'releer' };
  for (const x of w.list) { const e = back.zip.entries.find(y => y.name === x.name); if (!e || e.crc !== x.crc || e.size !== x.size) return { ok: false, reason: 'releer' }; }
  return { ok: true, blob: w.blob, size: w.size, files: have.size, have, missing };
}

// Un .zip → { ok: true, jsons: [{ name, text }], att: Map id → { name, size, get(type) → Blob | null (con su CRC comprobado) } } | { ok: false, reason }
export async function readBackupZip(blob) {
  const z = await readZip(blob);
  if (!z.ok) return { ok: false, reason: z.reason };
  const jsons = [], att = new Map();
  const dec = new TextDecoder('utf-8', { fatal: true });
  for (const e of z.entries) {
    if (JSON_ENTRY.test(e.name)) {
      if (e.size > MAX_BACKUP) return { ok: false, reason: 'grande' };
      const u = await z.readBytes(e.name, MAX_BACKUP);
      if (!u) return { ok: false, reason: 'crc' };
      let text; try { text = dec.decode(u); } catch (er) { return { ok: false, reason: 'formato' }; }
      jsons.push({ name: e.name, text });
    } else {
      const m = ATT_ENTRY.exec(e.name);
      if (m && e.size <= ATT_MAX && !att.has(m[1])) att.set(m[1], { name: e.name, size: e.size, get: type => z.readBlob(e.name, type) });
    }
  }
  if (!jsons.length) return { ok: false, reason: 'formato' };
  jsons.sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));
  return { ok: true, jsons, att, zip: z };
}
