// =====================================================================
// «AGREGAR AL CALENDARIO»: arma un archivo .ics (el formato que abren Calendario de Apple, Google Calendar y Outlook).
// Cada evento va con la zona horaria de la ciudad (la hora de la entrada es hora de allá).
// =====================================================================
const TZ = { paris: 'Europe/Paris', roma: 'Europe/Rome', londres: 'Europe/London', madrid: 'Europe/Madrid', barcelona: 'Europe/Madrid', venecia: 'Europe/Rome', berlin: 'Europe/Berlin',
  praga: 'Europe/Prague', viena: 'Europe/Vienna', lisboa: 'Europe/Lisbon', munich: 'Europe/Berlin' };
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
// Las líneas del .ics no pasan de 75 bytes (no de caracteres: una «ó» ocupa 2): lo que sobra sigue en la línea siguiente, con un espacio adelante.
// Nunca se corta en el medio de una letra.
const BYTES = c => (c.codePointAt(0) < 0x80 ? 1 : c.codePointAt(0) < 0x800 ? 2 : c.codePointAt(0) < 0x10000 ? 3 : 4);
const fold = l => {
  const out = []; let cur = '', n = 0;
  for (const c of l) { const b = BYTES(c); if (n + b > 74) { out.push(cur); cur = ' '; n = 1; } cur += c; n += b; }
  out.push(cur); return out.join('\r\n');
};
// 'YYYY-MM-DD' + minutos del día → 'YYYYMMDDTHHMMSS' (pasa al día siguiente si hace falta)
function stamp(date, min) {
  const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + Math.floor(min / 1440)); const m = ((min % 1440) + 1440) % 1440;
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(Math.floor(m / 60))}${pad(m % 60)}00`;
}
// ev: { uid, date, min, dur, title, place, lat, lng, city, desc, alarm }
export function buildIcs(events) {
  const now = new Date(), utc = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Easy Tripsy//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for (const e of events) {
    const tz = TZ[e.city], at = tz ? `;TZID=${tz}` : '';
    L.push('BEGIN:VEVENT', `UID:${e.uid}@easytripsy`, `DTSTAMP:${utc}`, `DTSTART${at}:${stamp(e.date, e.min)}`, `DTEND${at}:${stamp(e.date, e.min + Math.max(30, e.dur || 60))}`, `SUMMARY:${esc(e.title)}`);
    if (e.place) L.push(`LOCATION:${esc(e.place)}`);
    if (e.lat != null && e.lng != null) L.push(`GEO:${(+e.lat).toFixed(6)};${(+e.lng).toFixed(6)}`);
    if (e.desc) L.push(`DESCRIPTION:${esc(e.desc)}`);
    if (e.alarm) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(e.title)}`, `TRIGGER:-PT${e.alarm}M`, 'END:VALARM');
    L.push('END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n') + '\r\n';
}
// Lo entrega al teléfono o a la computadora: en iPhone se abre la hoja «Agregar al calendario»
export function saveIcs(name, text) {
  const blob = new Blob([text], { type: 'text/calendar;charset=utf-8' }), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.rel = 'noopener'; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 5000);
}
