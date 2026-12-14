// v46 · PDF (incidencia 27): ningún carácter se cambia en silencio por «?»
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const { buildPdf } = await import('../../src/lib/pdf.js');
const raw = bytes => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return s; };
// Lo que quedó escrito en las páginas, con los números octales ya convertidos a su byte
const shown = bytes => raw(bytes).replace(/\\(\d{3})/g, (_, o) => String.fromCharCode(parseInt(o, 8)));
const make = text => { const b = buildPdf({ title: 'Prueba', blocks: [{ t: 'p', text }] }); return { b, s: shown(b), loss: b.loss }; };

{
  const r = make('Paseo a pie: Louvre → Orsay. Tren 10:00 → 14:00 ← vuelta ↔ ≈ 5 ≤ 6 ≥ 3 ≠ 4');
  t(r.s.includes('Louvre -> Orsay') && r.s.includes('10:00 -> 14:00') && r.s.includes('<- vuelta') && r.s.includes('<->'), '27: las flechas se leen como -> y <- (antes salían «?»)');
  t(!r.s.includes('Louvre ? Orsay'), '27: ya no hay «?» donde iba una flecha');
  t(r.s.includes('~ 5 <= 6 >= 3 != 4'), '27: ≈ ≤ ≥ ≠ se leen igual de claro');
  t(r.loss && r.loss.simplified.includes('→') && r.loss.replaced.length === 0, '27: se informa qué se simplificó y que nada se perdió', JSON.stringify(r.loss));
}
{
  const r = make('Œuvre œ Šibenik šš Žilina ž Ÿ ƒ „x“ † ‡ ˆ ‰ ‹x› ˜ ‚');
  for (const [ch, code] of [['Œ', 0x8C], ['œ', 0x9C], ['Š', 0x8A], ['š', 0x9A], ['Ž', 0x8E], ['ž', 0x9E], ['Ÿ', 0x9F], ['ƒ', 0x83], ['„', 0x84], ['†', 0x86], ['‡', 0x87], ['ˆ', 0x88], ['‰', 0x89], ['‹', 0x8B], ['›', 0x9B], ['˜', 0x98], ['‚', 0x82]])
    t(r.s.includes(String.fromCharCode(code)), `27: «${ch}» se escribe con su propia letra (byte ${code.toString(16)}), no se cambia`);
  t(!r.s.includes('?'), '27: ninguna «?» en el texto');
  t(r.loss.simplified.length === 0 && r.loss.replaced.length === 0, '27: nada simplificado ni perdido', JSON.stringify(r.loss));
}
{
  const r = make('Łódź đ Đ ı ħ — Kraków; Čeština; São Tomé; Ñandú; Zürich');
  t(r.s.includes('L\xF3dz d D i h') && r.s.includes('Ce\x9Atina') && r.s.includes('Krak\xF3w') && r.s.includes('S\xE3o') && r.s.includes('\xD1and\xFA'), '27: las letras sin equivalente pasan a la más parecida y las que la letra sí tiene quedan intactas', r.s.slice(0, 600));
  t(r.loss.simplified.includes('Ł') && r.loss.simplified.includes('Č') && r.loss.simplified.includes('ź') && r.loss.replaced.length === 0, '27: y se avisa de lo simplificado', JSON.stringify(r.loss));
}
{
  const r = make('Hola 🌍 Ελλάδα 東京 Привет ok');
  t(r.loss.replaced.includes('🌍') && r.loss.replaced.includes('東') && r.loss.replaced.includes('Ж') === false && r.loss.replaced.includes('П'), '27: lo que la letra no puede dibujar se cuenta con su carácter', JSON.stringify(r.loss));
  t(r.loss.replaced.length >= 10 && new Set(r.loss.replaced).size === r.loss.replaced.length, '27: la lista no repite caracteres');
  t(r.s.includes('Hola ?'), '27: queda una «?» visible (no desaparece el hueco)');
}
{
  const r = make('Solo texto normal y acentos: áéíóú ñ ü ¿¡ € 12,50');
  t(r.loss.simplified.length === 0 && r.loss.replaced.length === 0, '27: un texto normal no genera avisos');
  t(r.b[0] === 0x25 && raw(r.b.slice(0, 5)) === '%PDF-', '27: sigue siendo un PDF');
  const fl = buildPdf({ title: 'x', blocks: [{ t: 'p', text: 'é à' }] }); t(shown(fl).includes('\xE9 \xE0'), '27: una letra con el acento suelto (e + ´) se arma como é');
}
{
  // el título del documento y el pie también cuentan
  const b = buildPdf({ title: 'Viaje → Roma 🌍', blocks: [{ t: 'p', text: 'x' }] });
  t(b.loss.replaced.includes('🌍') && b.loss.simplified.includes('→'), '27: el título también se revisa', JSON.stringify(b.loss));
}
done();
