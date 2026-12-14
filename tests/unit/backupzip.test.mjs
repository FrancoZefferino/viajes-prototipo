// v49 · Copia completa (.zip) con adjuntos (incidencia 40): ida y vuelta, sin perder archivos en silencio
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
import { createHash } from 'node:crypto';
const bz = await import('../../src/lib/backupzip.js');
const bk = await import('../../src/lib/backup.js');
const { parseBackup } = await import('../../src/lib/share.js');
const { freshState } = await import('../../src/lib/state.js');
const { crc32 } = await import('../../src/lib/zip.js');
const { planBackup, verifyBackup, restoreTrip, cleanFileMetas } = bk;
const AT = new Date(2027, 0, 1, 12, 0, 0);
const uid = (() => { let n = 0; return () => 'n' + (++n); })();
const rnd = (n, seed) => { const u = new Uint8Array(n); let s = seed; for (let i = 0; i < n; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; u[i] = s >> 16; } return u; };
const sha = u => createHash('sha256').update(u).digest('hex');
const PDF = new TextEncoder().encode('%PDF-1.4\n%entrada de prueba ñ\n%%EOF\n'), QR = rnd(200_000, 7), PHOTO = rnd(1_500_000, 9);
const BLOBS = { fpdf1: PDF, fqr1: QR, fpho1: PHOTO };
const meta = (id, name, k, type) => ({ id, name, type, size: BLOBS[id].length, k });
const getBlob = async id => (BLOBS[id] ? new Blob([BLOBS[id]], { type: 'x/y' }) : null);
const tk = (id, files, extra = {}) => ({ id, placeId: 'eiffel', date: '2027-01-19', time: '10:00', provider: 'Directo', option: '', qty: 2, price: 30, cur: '€', holder: 'Franco', email: '', code: 'ABC', files, ...extra });
const trip = (i, tickets) => ({ name: 'Viaje ' + i, state: { ...freshState(), onboarded: true, trip: { city: 'paris', days: 3, start: '2027-01-19', legs: [{ id: 'L1', city: 'paris', start: '2027-01-19', end: '2027-01-21', hotel: null }] }, assign: [{ uid: 'a' + i, id: 'eiffel', day: 0 }], tickets } });
const A = meta('fpdf1', 'Entrada Torre Eiffel ñ.pdf', 'pdf', 'application/pdf'), B = meta('fqr1', 'QR.png', 'img', 'image/png'), C = meta('fpho1', 'foto', 'img', 'image/jpeg');
const trips = [trip(1, [tk('t1', [A, B]), tk('t2', [A])]), trip(2, [tk('t3', [C]), tk('t4', [])])];     // «A» lo usan dos entradas

// ---------- armar ----------
const plan = planBackup(trips, { version: '49', at: AT.toISOString() });
const z = await bz.buildBackupZip(plan, trips, getBlob, { at: AT });
t(z.ok && z.files === 3 && z.missing.length === 0 && z.have.size === 3, '40: se arma la copia completa con los 3 adjuntos (el repetido va una sola vez)', [z.ok, z.reason, z.files]);
const r = await bz.readBackupZip(z.blob);
t(r.ok && r.jsons.length === 1 && r.jsons[0].name === 'copia.json' && r.att.size === 3, '40: se vuelve a abrir: 1 JSON y 3 adjuntos');
t(r.zip.entries.map(e => e.name).sort().join('|') === 'LEEME.txt|adjuntos/fpdf1.pdf|adjuntos/fpho1|adjuntos/fqr1.png|copia.json', '40: nombres de entradas: JSON, LEEME y adjuntos con su extensión', r.zip.entries.map(e => e.name));
for (const [id, u] of Object.entries(BLOBS)) { const b = await r.att.get(id).get('application/octet-stream'); t(b && sha(new Uint8Array(await b.arrayBuffer())) === sha(u), `40: el adjunto ${id} sale idéntico (SHA-256)`); }
const parsed = parseBackup(r.jsons[0].text);
t(typeof parsed === 'object' && parsed.trips.length === 2 && parsed.trips[0].state.tickets[0].files.length === 2, '40: el JSON de adentro es la misma copia de siempre y lleva las fichas de los adjuntos');
// ---------- restaurar ----------
{
  const have = id => r.att.has(id);
  const res = restoreTrip(parsed.trips[0].state, uid, { have });
  t(res && res.dropped.files === undefined && res.state.tickets[0].files.length === 2 && res.state.tickets[1].files[0].id === 'fpdf1', '40: al restaurar con la copia completa las entradas conservan sus fichas de adjuntos');
  t(res.state.tickets[0].files[0].name === 'Entrada Torre Eiffel ñ.pdf' && res.state.tickets[0].files[0].type === 'application/pdf' && res.state.tickets[0].files[0].k === 'pdf', '40: nombre, tipo y clase del adjunto se conservan');
  const light = restoreTrip(parsed.trips[0].state, uid);
  t(light.state.tickets.every(x => x.files.length === 0) && !light.dropped.files, '40: la copia liviana (sin zip) sigue restaurando las entradas sin adjuntos, como siempre');
  const v = verifyBackup(plan, uid, {}, have);
  t(v.ok && v.total === 0, '40: la comprobación de la copia completa no encuentra pérdidas', JSON.stringify(v));
}
// ---------- adjunto que falta ----------
{
  const gb = async id => (id === 'fqr1' ? null : getBlob(id));
  const z2 = await bz.buildBackupZip(plan, trips, gb, { at: AT });
  t(z2.ok && z2.files === 2 && z2.missing.length === 1 && z2.missing[0].id === 'fqr1' && !z2.have.has('fqr1'), '40: si un adjunto ya no está en el dispositivo se avisa cuál es (no se inventa)');
  const v = verifyBackup(plan, uid, {}, id => z2.have.has(id));
  t(!v.ok && v.lost.files === 1, '40: la comprobación cuenta el adjunto perdido: la app avisa antes de guardar', JSON.stringify(v));
  const gb2 = async id => { if (id === 'fpho1') throw new Error('boom'); return getBlob(id); };
  const z3 = await bz.buildBackupZip(plan, trips, gb2, { at: AT });
  t(z3.ok && z3.missing.length === 1 && z3.missing[0].id === 'fpho1', '40: si leer un adjunto falla, también queda como faltante (no se cuelga ni se cae)');
}
// ---------- partes ----------
{
  const many = Array.from({ length: 501 }, (_, i) => trip(i, i === 0 ? [tk('t1', [A])] : []));
  const p2 = planBackup(many, { version: '49', at: AT.toISOString() });
  const zz = await bz.buildBackupZip(p2, many, getBlob, { at: AT });
  const rr = await bz.readBackupZip(zz.blob);
  t(zz.ok && p2.parts.length === 2 && rr.ok && rr.jsons.map(j => j.name).join() === 'copia-1.json,copia-2.json', '40: 501 viajes → 2 JSON dentro del mismo zip', rr.jsons && rr.jsons.map(j => j.name));
  t(rr.jsons.reduce((a, j) => a + parseBackup(j.text).trips.length, 0) === 501 && rr.att.size === 1, '40: entre los dos JSON están los 501 viajes y el adjunto');
}
// ---------- límites y archivos ajenos ----------
t((await bz.buildBackupZip(plan, trips, getBlob, { at: AT, maxBytes: 100_000 })).reason === 'grande', '40: si la copia completa pasa el límite se dice «grande» (no se recorta nada)');
t((await bz.readBackupZip(new Blob(['no soy un zip'.repeat(10)]))).reason === 'formato', '40: un archivo que no es zip se rechaza');
{
  const { writeZip } = await import('../../src/lib/zip.js');
  const ajeno = await writeZip([{ name: 'foto.jpg', data: 'x' }]);
  t((await bz.readBackupZip(ajeno.blob)).reason === 'formato', '40: un zip que no es una copia de Easy Tripsy (sin copia.json) se rechaza');
  const malo = await writeZip([{ name: 'copia.json', data: JSON.stringify({ kind: 'easy-tripsy-copia', v: 1, trips: [{ name: 'x', state: {} }] }) }, { name: 'adjuntos/../x', data: 'a' }]);
  t(!malo.ok && malo.reason === 'nombre', '40: ni siquiera se puede armar un zip con un nombre peligroso');
  const raro = await writeZip([{ name: 'copia.json', data: '{}' }, { name: 'adjuntos/a b.pdf', data: 'x' }, { name: 'adjuntos/ok1.pdf', data: 'x' }, { name: 'otra/cosa.txt', data: 'x' }]);
  const rr = await bz.readBackupZip(raro.blob);
  t(rr.ok && rr.att.size === 1 && rr.att.has('ok1'), '40: entradas con nombres que no son adjuntos válidos se ignoran, no se restauran');
}
// ---------- fichas dañadas ----------
{
  const have = () => true;
  const raw = [A, A, { ...B, k: 'zip' }, { ...B, size: 99e6 }, { ...B, id: '../x' }, { ...B, name: '<b>QR</b>\u0001.png', type: 'text/<x>' }, null, 'x'];
  const out = cleanFileMetas(raw, have);
  t(out.files.length === 2 && out.dropped === 6, '40: fichas repetidas, de tipo raro, enormes o con id peligroso se descartan', JSON.stringify(out));
  t(out.files[1].name === 'QR.png' && out.files[1].type === 'image/jpeg', '40: el nombre se limpia y un tipo raro se cambia por uno seguro', JSON.stringify(out.files[1]));
  t(cleanFileMetas(raw, null).files.length === 0 && cleanFileMetas('x', have).files.length === 0, '40: sin zip no se restaura ninguna ficha; datos que no son lista no rompen nada');
  const many = Array.from({ length: 80 }, (_, i) => ({ ...B, id: 'x' + i }));
  t(cleanFileMetas(many, have).files.length === 50, '40: máximo 50 adjuntos por entrada');
}
done();
