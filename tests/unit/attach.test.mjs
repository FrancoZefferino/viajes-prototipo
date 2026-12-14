// v56 · Archivos adjuntos (incidencia 43 de la auditoría): un archivo es lo que SUS BYTES dicen, no lo que dice su nombre o su tipo.
// Antes bastaba que el nombre terminara en «.pdf» (o que el tipo empezara con «image/») para aceptarlo y guardarlo con el tipo que
// declaraba. Un .zip armado a propósito podía traer una página HTML con nombre «entrada.pdf» y tipo «text/html»: al tocar «Abrir»
// se abría dentro de Belanco, con acceso a todo lo guardado. Ahora se miran los primeros bytes y el tipo lo fija lo detectado.
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
import { installFakeIdb } from './fakeidb.mjs';
import { resolveObjectURL } from 'node:buffer';
const idb = installFakeIdb();
setTimeout(() => { console.log('FALLA la prueba se quedó esperando'); process.exit(1); }, 60000).unref();
const A = await import('../../src/lib/attach.js');

const enc = s => new TextEncoder().encode(s);
const cat = (...xs) => { const n = xs.reduce((a, x) => a + x.length, 0), o = new Uint8Array(n); let i = 0; for (const x of xs) { o.set(x, i); i += x.length; } return o; };
const PDF = enc('%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n');
const PNG = cat(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), enc('\0\0\0\rIHDR....'));
const JPG = cat(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]), enc('JFIF\0\x01\x01'));
const GIF87 = enc('GIF87a\x01\0\x01\0'), GIF89 = enc('GIF89a\x01\0\x01\0');
const WEBP = cat(enc('RIFF'), new Uint8Array([0x24, 0, 0, 0]), enc('WEBPVP8 '));
const ftyp = brand => cat(new Uint8Array([0, 0, 0, 0x18]), enc('ftyp' + brand), new Uint8Array([0, 0, 0, 0]), enc(brand + 'mif1'));
const HEIC = ftyp('heic'), HEIF = ftyp('mif1'), AVIF = ftyp('avif');
const HTML = enc('<!doctype html><html><body><script>fetch("/x?"+localStorage.getItem("viajes-v4"))</script></body></html>');
const SVG = enc('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>alert(1)</script></svg>');
const f = (bytes, name, type = '') => new File([bytes], name, { type });
const tryit = async fn => { try { return { v: await fn() }; } catch (e) { return { err: e && e.message ? e.message : String(e) }; } };

// ---------- sniffFile: qué es de verdad ----------
{
  const want = [['PDF', PDF, 'pdf', 'application/pdf'], ['PNG', PNG, 'img', 'image/png'], ['JPEG', JPG, 'img', 'image/jpeg'], ['GIF 87a', GIF87, 'img', 'image/gif'], ['GIF 89a', GIF89, 'img', 'image/gif'],
    ['WebP', WEBP, 'img', 'image/webp'], ['HEIC', HEIC, 'img', 'image/heic'], ['HEIF genérico (mif1)', HEIF, 'img', 'image/heif'], ['AVIF', AVIF, 'img', 'image/avif']];
  for (const [n, bytes, k, mime] of want) {
    const r = await tryit(() => A.sniffFile(f(bytes, 'x')));
    t(r.v && r.v.k === k && r.v.mime === mime, `43: se reconoce ${n} por sus bytes (sin importar el nombre ni el tipo)`, r);
  }
  const conBasura = cat(enc(' \n\r\n'), PDF), r1 = await tryit(() => A.sniffFile(f(conBasura, 'x')));
  t(r1.v && r1.v.k === 'pdf', '43: un PDF con unos bytes de espacio antes del «%PDF-» se acepta (así lo leen los visores)', r1);
  const lejos = cat(enc('x'.repeat(1100)), PDF), r2 = await tryit(() => A.sniffFile(f(lejos, 'x')));
  t(r2.v === null, '43: …pero si el «%PDF-» está pasados los primeros 1.024 bytes, no es un PDF', r2);
  const noSon = [['HTML con script', HTML], ['SVG con script', SVG], ['texto', enc('hola, esto es una nota')], ['vacío', new Uint8Array(0)], ['un solo byte', new Uint8Array([0xff])],
    ['ZIP', cat(enc('PK\x03\x04'), new Uint8Array(30))], ['PNG cortado', PNG.slice(0, 7)], ['video MP4 (ftyp isom)', ftyp('isom')], ['audio WAV (RIFF/WAVE)', cat(enc('RIFF'), new Uint8Array(4), enc('WAVEfmt '))],
    ['ejecutable', cat(enc('MZ'), new Uint8Array(30))], ['JSON', enc('{"a":1}')]];
  for (const [n, bytes] of noSon) {
    const r = await tryit(() => A.sniffFile(f(bytes, 'entrada.pdf', 'application/pdf')));
    t(r.v === null, `43: ${n} NO es un PDF ni una foto, aunque se llame «entrada.pdf» y declare «application/pdf»`, r);
  }
  const r3 = await tryit(() => A.sniffFile(null)), r4 = await tryit(() => A.sniffFile(undefined)), r5 = await tryit(() => A.sniffFile({ name: 'x.pdf', type: 'application/pdf' }));
  t(r3.v === null && r4.v === null && r5.v === null, '43: algo que no es un archivo (nulo, indefinido, un objeto cualquiera) da «no es» y no rompe', [r3, r4, r5]);
}

// ---------- putFile: se guarda con el tipo que le corresponde ----------
{
  const get = id => A.getFile(id);
  // el caso del ataque: una página HTML con nombre de PDF
  let r = await tryit(() => A.putFile(f(HTML, 'entrada.pdf', 'text/html')));
  t(r.err === 'tipo', '43: una página HTML llamada «entrada.pdf» se rechaza (error «tipo») y no se guarda', r);
  r = await tryit(() => A.putFile(f(HTML, 'foto.jpg', 'image/jpeg')));
  t(r.err === 'tipo', '43: una página HTML llamada «foto.jpg» también', r);
  r = await tryit(() => A.putFile(f(SVG, 'logo.png', 'image/svg+xml')));
  t(r.err === 'tipo', '43: un SVG con script (tipo «image/svg+xml») se rechaza', r);
  r = await tryit(() => A.putFile(f(enc('hola'), 'nota.txt', 'text/plain')));
  t(r.err === 'tipo', '43: un archivo de texto se rechaza', r);
  t(idb.rows('files').size === 0, '43: de todos esos rechazos no quedó nada guardado en el teléfono', idb.rows('files').size);

  // un PDF de verdad que declara cualquier cosa: se guarda como PDF
  r = await tryit(() => A.putFile(f(PDF, 'entrada.pdf', 'text/html')));
  const ficha = r.v, blob = ficha && await get(ficha.id);
  t(ficha && ficha.k === 'pdf' && ficha.type === 'application/pdf' && ficha.name === 'entrada.pdf' && ficha.size === PDF.length, '43: un PDF verdadero que declaraba «text/html» queda con la ficha de un PDF (tipo «application/pdf»)', r);
  t(blob && blob.type === 'application/pdf' && blob.size === PDF.length, '43: …y lo guardado es un Blob «application/pdf» (el tipo declarado no se conserva)', blob && [blob.type, blob.size]);
  const bytes = blob ? new Uint8Array(await blob.arrayBuffer()) : null;
  t(bytes && bytes.length === PDF.length && bytes.every((b, i) => b === PDF[i]), '43: …con exactamente los mismos bytes');

  // una foto cuyo nombre y tipo mienten sobre el formato: lo que vale es el contenido
  r = await tryit(() => A.putFile(f(PNG, 'foto.jpg', 'image/jpeg')));
  const b2 = r.v && await get(r.v.id);
  t(r.v && r.v.k === 'img' && r.v.type === 'image/png' && b2 && b2.type === 'image/png', '43: un PNG que se llama «foto.jpg» se guarda como PNG', r);
  // un nombre y tipo vacíos (los de algunos teléfonos) no impiden guardar algo que es una foto de verdad
  r = await tryit(() => A.putFile(f(JPG, '', '')));
  t(r.v && r.v.k === 'img' && r.v.type === 'image/jpeg' && r.v.name === 'foto', '43: un JPEG sin nombre ni tipo se guarda como «foto»', r);
  r = await tryit(() => A.putFile(f(PDF, '', '')));
  t(r.v && r.v.k === 'pdf' && r.v.name === 'entrada.pdf', '43: un PDF sin nombre se guarda como «entrada.pdf»', r);
  // un PDF con otra extensión: lo detectado manda
  r = await tryit(() => A.putFile(f(PDF, 'entrada.txt', 'text/plain')));
  t(r.v && r.v.k === 'pdf' && r.v.type === 'application/pdf', '43: un PDF con nombre «entrada.txt» se guarda como PDF (lo que vale es el contenido)', r);
  // cada formato con su tipo
  for (const [n, bytes, mime] of [['HEIC', HEIC, 'image/heic'], ['WebP', WEBP, 'image/webp'], ['GIF', GIF89, 'image/gif'], ['AVIF', AVIF, 'image/avif']]) {
    r = await tryit(() => A.putFile(f(bytes, 'a.' + n.toLowerCase(), '')));
    const bb = r.v && await get(r.v.id);
    t(r.v && r.v.type === mime && bb && bb.type === mime, `43: ${n} se guarda con tipo «${mime}»`, r);
  }
  // el límite de tamaño sigue
  const grande = new Uint8Array(A.MAX_MB * 1048576 + 1); grande.set(PDF);
  r = await tryit(() => A.putFile(f(grande, 'grande.pdf', 'application/pdf')));
  t(r.err === 'tamaño', '43: pasado el tamaño máximo, sigue rechazándose por tamaño', r);
  const justo = new Uint8Array(A.MAX_MB * 1048576); justo.set(PDF);
  r = await tryit(() => A.putFile(f(justo, 'justo.pdf', 'application/pdf')));
  t(r.v && r.v.size === A.MAX_MB * 1048576, '43: y uno que justo entra se acepta', r.err);
  const ids = new Set(); for (let i = 0; i < 5; i++) { const x = await tryit(() => A.putFile(f(PNG, 'a.png', 'image/png'))); if (x.v) ids.add(x.v.id); }
  t(ids.size === 5, '43: cada archivo guardado tiene su propio identificador', ids.size);
  // el nombre se conserva tal cual (se muestra escapado en pantalla)
  r = await tryit(() => A.putFile(f(PDF, 'Entrada Torre Eiffel ñ.pdf', 'application/pdf')));
  t(r.v && r.v.name === 'Entrada Torre Eiffel ñ.pdf', '43: el nombre original se conserva', r);
}

// ---------- urlOf: lo que ya estaba guardado también se controla ----------
{
  const seed = (id, bytes, type) => idb.seed('files', id, { blob: new Blob([bytes], { type }), name: 'x' });
  const typeOf = u => { const b = resolveObjectURL(u); return b ? b.type : null; };
  seed('fviejo1', PDF, 'text/html');                 // un archivo que quedó guardado con un tipo peligroso (de una restauración anterior)
  seed('fviejo2', HTML, 'application/pdf');          // una página HTML que se hizo pasar por PDF
  seed('fviejo3', PNG, 'image/png');                 // uno normal
  seed('fviejo4', SVG, 'image/svg+xml');
  seed('fviejo5', JPG, '');                          // foto guardada sin tipo
  let r = await tryit(() => A.urlOf('fviejo1'));
  t(typeof r.v === 'string' && typeOf(r.v) === 'application/pdf', '43: un PDF guardado antes con tipo «text/html» se abre como «application/pdf»', [r, r.v && typeOf(r.v)]);
  r = await tryit(() => A.urlOf('fviejo2'));
  t(r.v === null, '43: una página HTML guardada como si fuera PDF NO se abre (urlOf da null)', r);
  r = await tryit(() => A.urlOf('fviejo3'));
  const u3 = r.v;
  t(typeof u3 === 'string' && typeOf(u3) === 'image/png', '43: un archivo normal se abre con su tipo', r);
  const again = await tryit(() => A.urlOf('fviejo3'));
  t(again.v === u3, '43: …y la dirección se arma una sola vez por archivo', [u3, again.v]);
  r = await tryit(() => A.urlOf('fviejo4'));
  t(r.v === null, '43: un SVG guardado no se abre', r);
  r = await tryit(() => A.urlOf('fviejo5'));
  t(typeof r.v === 'string' && typeOf(r.v) === 'image/jpeg', '43: una foto guardada sin tipo se abre como JPEG', [r, r.v && typeOf(r.v)]);
  r = await tryit(() => A.urlOf('no-existe'));
  t(r.v === null, '43: un archivo que no existe da null (como antes)', r);
  // dos pedidos a la vez del mismo archivo no arman dos direcciones
  seed('fviejo6', PDF, 'application/pdf');
  const [x, y] = await Promise.all([A.urlOf('fviejo6'), A.urlOf('fviejo6')]);
  t(x === y, '43: dos pedidos al mismo tiempo del mismo archivo reciben la misma dirección', [x, y]);
}

// ---------- forgetUrls: al quitar un archivo se libera su dirección y, si vuelve, se arma una nueva ----------
{
  idb.seed('files', 'fforget1', { blob: new Blob([PDF], { type: 'application/pdf' }), name: 'x.pdf' });
  idb.seed('files', 'fforget2', { blob: new Blob([PNG], { type: 'image/png' }), name: 'y.png' });
  const u1 = await A.urlOf('fforget1'), u2 = await A.urlOf('fforget2');
  t(typeof u1 === 'string' && !!resolveObjectURL(u1) && !!resolveObjectURL(u2), '43: (control) las dos direcciones se arman y se pueden abrir', [u1, u2]);
  A.forgetUrls(['fforget1']); await new Promise(r => setTimeout(r, 30));
  t(!resolveObjectURL(u1), '43: forgetUrls libera la dirección del archivo que se quita', resolveObjectURL(u1));
  t(!!resolveObjectURL(u2), '43: …y no toca la de los otros');
  const u1b = await A.urlOf('fforget1');
  t(typeof u1b === 'string' && u1b !== u1 && !!resolveObjectURL(u1b), '43: si el archivo se vuelve a pedir, se arma una dirección nueva', [u1, u1b]);
  A.forgetUrls(['no-existe', 'fforget2', 'fforget2']); await new Promise(r => setTimeout(r, 30));
  t(!resolveObjectURL(u2), '43: forgetUrls con ids repetidos o inexistentes no rompe');
  // una dirección pedida y soltada antes de resolverse tampoco queda abierta
  idb.seed('files', 'fforget3', { blob: new Blob([PDF], { type: 'application/pdf' }), name: 'z.pdf' });
  const pend = A.urlOf('fforget3'); A.forgetUrls(['fforget3']); const u3 = await pend; await new Promise(r => setTimeout(r, 30));
  t(typeof u3 === 'string' && !resolveObjectURL(u3), '43: soltar un archivo mientras se abría tampoco deja la dirección abierta', u3);
}

// ---------- kindOfFile sigue sirviendo de filtro rápido (la ventana de elegir archivos) ----------
{
  const k = A.kindOfFile;
  t(k({ name: 'a.pdf', type: '' }) === 'pdf' && k({ name: 'a', type: 'application/pdf' }) === 'pdf' && k({ name: 'a.PNG', type: '' }) === 'img' && k({ name: 'a', type: 'image/heic' }) === 'img' && k({ name: 'a.txt', type: 'text/plain' }) === null,
    '43: kindOfFile (por nombre o tipo) sigue sirviendo para avisar enseguida que algo no es PDF ni foto');
}

done();
