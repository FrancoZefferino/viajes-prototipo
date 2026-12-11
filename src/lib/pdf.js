// =====================================================================
// PDF DEL ITINERARIO
// Arma un PDF de texto (A4, letra Helvetica) sin depender de la impresión del navegador: así sale igual en iPhone,
// en la app de la pantalla de inicio y en la computadora. Solo texto: títulos, listas y una línea de pie.
// Entrada: bloques [{ t: 'h1' | 'h2' | 'meta' | 'p' | 'li' | 'sp' | 'rule', text, color? }]. Salida: Uint8Array.
// =====================================================================
const W = 595.28, H = 841.89, MX = 52, MT = 56, MB = 60;

// Ancho de cada letra de Helvetica (milésimas de cuerpo) para los caracteres de 32 a 126
const AW = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556,
  1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556,
  333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
// Caracteres fuera de ASCII que la letra estándar sí tiene en el rango 0x80–0x9F de Windows-1252 (de 0xA0 a 0xFF coinciden con Unicode)
const CP = { '€': 0x80, '‚': 0x82, 'ƒ': 0x83, '„': 0x84, '…': 0x85, '†': 0x86, '‡': 0x87, 'ˆ': 0x88, '‰': 0x89, 'Š': 0x8A, '‹': 0x8B, 'Œ': 0x8C, 'Ž': 0x8E,
  '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '˜': 0x98, '™': 0x99, 'š': 0x9A, '›': 0x9B, 'œ': 0x9C, 'ž': 0x9E, 'Ÿ': 0x9F };
// Ancho (milésimas) de lo que no es ASCII; lo que no está acá usa el de su letra base o 556
const EXTRA_W = { '€': 556, '‚': 222, 'ƒ': 556, '„': 333, '…': 1000, '†': 556, '‡': 556, 'ˆ': 333, '‰': 1000, 'Š': 667, '‹': 333, 'Œ': 1000, 'Ž': 611, '‘': 222, '’': 222, '“': 333, '”': 333, '•': 350,
  '–': 556, '—': 1000, '˜': 333, '™': 1000, 'š': 500, '›': 333, 'œ': 944, 'ž': 500, 'Ÿ': 667, '£': 556, '·': 278, '¡': 333, '¿': 611, 'ß': 611, 'ñ': 556, 'Ñ': 722, 'º': 365, 'ª': 370, '°': 400, '×': 584, '«': 556, '»': 556 };
// Símbolos que la letra no tiene pero que se leen igual con letras comunes (se avisa que se simplificaron)
const SYM = { '→': '->', '←': '<-', '↔': '<->', '⇒': '=>', '⇐': '<=', '≈': '~', '≤': '<=', '≥': '>=', '≠': '!=', '−': '-', '‐': '-', '‑': '-', '‒': '-', '―': '-', '′': "'", '″': '"', '✓': 'v', '✔': 'v', '★': '*', '☆': '*', '※': '*', '∞': 'inf', '‣': '-', '◦': '-', '▪': '-', '■': '-',
  'ł': 'l', 'Ł': 'L', 'đ': 'd', 'Đ': 'D', 'ı': 'i', 'ħ': 'h', 'Ħ': 'H', 'ŧ': 't', 'Ŧ': 'T', 'ĸ': 'k', 'ŉ': "'n", 'ſ': 's', 'ǀ': '|', 'ø': 'o', 'Ø': 'O' };
const SPACES = /[\t\n\r\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/;
const INVISIBLE = /[\u00AD\u200B-\u200F\u2028-\u202E\u2060-\u2064\uFE00-\uFE0F\uFEFF\u0300-\u036F]/;   // sin forma propia o acentos sueltos: no se dibujan
// Un carácter → { out: [bytes], note: 'ok' | 'simple' | 'lost' }. Nada se cambia sin quedar registrado.
function mapChar(ch) {
  if (CP[ch] != null) return { out: [CP[ch]], note: 'ok' };
  const c = ch.codePointAt(0);
  if (c >= 32 && c < 127) return { out: [c], note: 'ok' };
  if (SPACES.test(ch)) return { out: [32], note: 'ok' };
  if (c >= 0xA1 && c <= 0xFF) return { out: [c], note: 'ok' };
  if (INVISIBLE.test(ch)) return { out: [], note: 'ok' };
  if (SYM[ch] != null) return { out: [...SYM[ch]].map(x => x.charCodeAt(0)), note: 'simple' };
  const base = ch.normalize('NFD').replace(/[\u0300-\u036F]/g, '');
  const b = base.codePointAt(0);
  if (base !== ch && b >= 32 && b < 127 && base.length === 1) return { out: [b], note: 'simple' };
  return { out: [63], note: 'lost' };
}
const nfc = s => String(s).normalize('NFC');
// Un texto → los bytes (Windows-1252) que se escriben en el PDF. rep (opcional) junta lo simplificado y lo que no se pudo dibujar.
function toBytes(s, rep) {
  const out = [];
  for (const ch of nfc(s)) {
    const m = mapChar(ch);
    out.push(...m.out);
    if (rep && m.note !== 'ok') { const l = m.note === 'simple' ? rep.simplified : rep.replaced; if (!l.includes(ch)) l.push(ch); }
  }
  return out;
}
// Ancho de un texto (en puntos) con la letra de ese cuerpo; la negrita se calcula un poco más ancha
function width(s, size, bold) {
  let w = 0;
  for (const ch of nfc(s)) {
    for (const b of mapChar(ch).out) w += b >= 32 && b < 127 ? AW[b - 32] : EXTRA_W[ch] != null ? EXTRA_W[ch] : (() => { const k = ch.normalize('NFD').replace(/[\u0300-\u036F]/g, '').codePointAt(0); return k >= 32 && k < 127 ? AW[k - 32] : 556; })();
  }
  return w * size / 1000 * (bold ? 1.07 : 1);
}
// Parte un texto en renglones que entren en el ancho
function wrap(text, size, bold, maxW) {
  const lines = [];
  for (const para of String(text).split('\n')) {
    let cur = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const t = cur ? cur + ' ' + word : word;
      if (cur && width(t, size, bold) > maxW) { lines.push(cur); cur = word; } else cur = t;
      while (width(cur, size, bold) > maxW && cur.length > 1) {   // una palabra más larga que el renglón: se corta
        let k = cur.length - 1; while (k > 1 && width(cur.slice(0, k), size, bold) > maxW) k--;
        lines.push(cur.slice(0, k)); cur = cur.slice(k);
      }
    }
    lines.push(cur);
  }
  return lines;
}
const pstr = bytes => '(' + bytes.map(b => (b === 40 || b === 41 || b === 92 ? '\\' + String.fromCharCode(b) : b >= 32 && b < 127 ? String.fromCharCode(b) : '\\' + b.toString(8).padStart(3, '0'))).join('') + ')';
const n2 = x => (Math.round(x * 100) / 100).toString();
const rgb = hex => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return '0.1 0.13 0.18'; const v = parseInt(m[1], 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255].map(x => n2(x / 255)).join(' '); };

// Estilo de cada tipo de bloque: cuerpo, interlineado, negrita, espacio antes, sangría, color
const STY = {
  h1: { size: 20, lead: 25, bold: true, before: 0, indent: 0, color: '#0B3B36' },
  meta: { size: 10, lead: 14, bold: false, before: 2, indent: 0, color: '#64748B' },
  h2: { size: 13, lead: 17, bold: true, before: 16, indent: 0, color: '#0F766E', keep: 3 },
  p: { size: 10.5, lead: 14.5, bold: false, before: 3, indent: 0, color: '#1E293B' },
  li: { size: 10.5, lead: 14.5, bold: false, before: 3, indent: 14, color: '#1E293B' },
  note: { size: 9.5, lead: 13, bold: false, before: 3, indent: 14, color: '#64748B' },
};

export function buildPdf({ title = 'Itinerario', blocks = [], footer = 'Easy Tripsy' } = {}) {
  const rep = { simplified: [], replaced: [] };         // lo que no se pudo escribir tal cual: se devuelve en bytes.loss
  const pages = [[]];       // operaciones de dibujo por página
  let y = H - MT, first = true;
  const cur = () => pages[pages.length - 1];
  const newPage = () => { pages.push([]); y = H - MT; };
  const room = need => y - need >= MB;
  blocks.forEach((b, bi) => {
    if (b.t === 'sp') { y -= b.h || 8; return; }
    if (b.t === 'rule') { if (!room(10)) newPage(); y -= 6; cur().push(`0.86 0.89 0.92 rg ${MX} ${n2(y)} ${n2(W - 2 * MX)} 0.8 re f`); y -= 6; return; }
    const s = STY[b.t] || STY.p;
    const lines = wrap(b.text || '', s.size, s.bold, W - 2 * MX - s.indent);
    const keepN = s.keep ? Math.min(lines.length, 1) + s.keep : 1;                      // un título no queda solo al pie de la página
    const need = (first ? 0 : s.before) + s.lead * Math.min(lines.length, keepN);
    if (!room(need) && !first) newPage();
    if (!first) y -= s.before;
    first = false;
    lines.forEach((ln, li) => {
      if (!room(s.lead)) newPage();
      y -= s.lead;
      const x = MX + s.indent;
      const color = rgb(b.color || s.color);
      if (b.t === 'li' && li === 0 && b.bullet !== false) cur().push(`BT /F1 ${s.size} Tf ${color} rg ${n2(MX + 2)} ${n2(y)} Td ${pstr([0x95])} Tj ET`);
      cur().push(`BT /F${s.bold ? 2 : 1} ${s.size} Tf ${color} rg ${n2(x)} ${n2(y)} Td ${pstr(toBytes(ln, rep))} Tj ET`);
    });
  });
  // pie de cada página
  pages.forEach((ops, i) => {
    const t = `${footer} · Página ${i + 1} de ${pages.length}`;
    ops.push(`BT /F1 8.5 Tf 0.39 0.45 0.55 rg ${n2((W - width(t, 8.5, false)) / 2)} ${n2(30)} Td ${pstr(toBytes(t, rep))} Tj ET`);
  });
  // objetos: 1 catálogo, 2 páginas, 3 y 4 letras, 5 datos del documento, luego (página, contenido) por cada página
  const objs = [];
  const kids = pages.map((_, i) => `${6 + i * 2} 0 R`).join(' ');
  objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objs[2] = `<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`;
  objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  objs[5] = `<< /Title ${pstr(toBytes(title, rep))} /Producer (Easy Tripsy) /Creator (Easy Tripsy) >>`;
  pages.forEach((ops, i) => {
    const content = ops.join('\n');
    objs[6 + i * 2] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${7 + i * 2} 0 R >>`;
    objs[7 + i * 2] = `<< /Length ${content.length} >>\nstream\n${content}\nendstream`;
  });
  let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const off = [];
  for (let i = 1; i < objs.length; i++) { off[i] = out.length; out += `${i} 0 obj\n${objs[i]}\nendobj\n`; }
  const xref = out.length;
  out += `xref\n0 ${objs.length}\n0000000000 65535 f \n` + off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  out += `trailer\n<< /Size ${objs.length} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
  bytes.loss = rep;
  return bytes;
}
