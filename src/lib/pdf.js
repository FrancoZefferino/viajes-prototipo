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
// Caracteres fuera de ASCII que la letra estándar sí tiene (código de Windows-1252)
const CP = { '€': 0x80, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '™': 0x99 };
const EXTRA_W = { '€': 556, '…': 1000, '‘': 222, '’': 222, '“': 333, '”': 333, '•': 350, '–': 556, '—': 1000, '™': 1000, '£': 556, '·': 278, '¡': 333, '¿': 611, 'ß': 611, 'ñ': 556, 'Ñ': 722, 'º': 365, 'ª': 370, '°': 400, '×': 584, '«': 556, '»': 556 };

// Un texto → los bytes (Windows-1252) que se escriben en el PDF. Lo que la letra no tiene pierde el acento (Kč → Kc) o pasa a «?».
function toBytes(s) {
  const out = [];
  for (const ch of String(s)) {
    const c = ch.codePointAt(0);
    if (CP[ch] != null) { out.push(CP[ch]); continue; }
    if (c >= 32 && c < 127) { out.push(c); continue; }
    if (c >= 0xA0 && c <= 0xFF) { out.push(c); continue; }
    if (c === 9 || c === 10 || c === 13 || c === 0xA0) { out.push(32); continue; }
    const base = ch.normalize('NFD').replace(/[̀-ͯ]/g, '');
    const b = base.codePointAt(0);
    out.push(base !== ch && b >= 32 && b < 127 ? b : 63);
  }
  return out;
}
// Ancho de un texto (en puntos) con la letra de ese cuerpo; la negrita se calcula un poco más ancha
function width(s, size, bold) {
  let w = 0;
  for (const ch of String(s)) {
    const c = ch.codePointAt(0);
    if (c >= 32 && c < 127) w += AW[c - 32];
    else if (EXTRA_W[ch] != null) w += EXTRA_W[ch];
    else { const b = ch.normalize('NFD').replace(/[̀-ͯ]/g, '').codePointAt(0); w += b >= 32 && b < 127 ? AW[b - 32] : 556; }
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
      cur().push(`BT /F${s.bold ? 2 : 1} ${s.size} Tf ${color} rg ${n2(x)} ${n2(y)} Td ${pstr(toBytes(ln))} Tj ET`);
    });
  });
  // pie de cada página
  pages.forEach((ops, i) => {
    const t = `${footer} · Página ${i + 1} de ${pages.length}`;
    ops.push(`BT /F1 8.5 Tf 0.39 0.45 0.55 rg ${n2((W - width(t, 8.5, false)) / 2)} ${n2(30)} Td ${pstr(toBytes(t))} Tj ET`);
  });
  // objetos: 1 catálogo, 2 páginas, 3 y 4 letras, 5 datos del documento, luego (página, contenido) por cada página
  const objs = [];
  const kids = pages.map((_, i) => `${6 + i * 2} 0 R`).join(' ');
  objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objs[2] = `<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`;
  objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  objs[5] = `<< /Title ${pstr(toBytes(title))} /Producer (Easy Tripsy) /Creator (Easy Tripsy) >>`;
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
  return bytes;
}
