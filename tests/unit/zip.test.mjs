// v49 · ZIP propio (incidencia 40): lo que se escribe lo abre cualquier programa, lo que viene de afuera se lee con desconfianza
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const { writeZip, readZip, crc32, crcBlob, okName, MAX_ZIP } = await import('../../src/lib/zip.js');
const dir = mkdtempSync(join(tmpdir(), 'zt-'));
const py = (code, ...args) => execFileSync('python3', ['-I', '-c', code, ...args], { encoding: 'utf8' });
const rnd = n => { const u = new Uint8Array(n); let s = 12345; for (let i = 0; i < n; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; u[i] = s >> 16; } return u; };
const blobOf = b => new Blob([b]);
const rd = async (b, o) => readZip(b instanceof Blob ? b : blobOf(b), o);

// ---------- CRC ----------
t(crc32(new TextEncoder().encode('123456789')) === 0xCBF43926, '40: CRC32 de «123456789» = CBF43926 (valor oficial)');
t((await crcBlob(new Blob([rnd(9_000_000)]))) === crc32(rnd(9_000_000)), '40: el CRC por tramos de un archivo grande da lo mismo que de una sola vez');

// ---------- escribir: lo abre Python y unzip ----------
const pdf = new TextEncoder().encode('%PDF-1.4\n1 0 obj<<>>endobj\n%%EOF\n'), png = rnd(3_000_000), ñ = 'Entrada ñandú ✓.txt';
const w = await writeZip([{ name: 'copia.json', data: '{"a":"ñ ü 🛏️"}' }, { name: 'adjuntos/f1.pdf', data: new Blob([pdf]) }, { name: 'adjuntos/f2.png', data: new Blob([png]) }, { name: 'adjuntos/' + ñ, data: new Uint8Array(0) }, { name: 'LEEME.txt', data: 'hola' }], { at: new Date(2027, 0, 19, 10, 30, 12) });
t(w.ok && w.blob.type === 'application/zip' && w.list.length === 5, '40: se arma un zip con 5 entradas');
const zp = join(dir, 'a.zip'); writeFileSync(zp, Buffer.from(await w.blob.arrayBuffer()));
t(py('import zipfile,sys\nz=zipfile.ZipFile(sys.argv[1]); print(z.testzip()); print(len(z.namelist()))', zp).trim() === 'None\n5', '40: Python (zipfile) lo abre y verifica todos los CRC');
const un = execFileSync('unzip', ['-t', zp], { encoding: 'utf8' });
t(/No errors detected/.test(un), '40: «unzip -t» no encuentra errores', un.slice(-120));
t(py('import zipfile,sys,hashlib\nz=zipfile.ZipFile(sys.argv[1]); print(hashlib.sha256(z.read("adjuntos/f2.png")).hexdigest()); print(z.read("copia.json").decode("utf8")); print(z.infolist()[0].date_time)', zp).trim() === (await import('node:crypto')).createHash('sha256').update(png).digest('hex') + '\n{"a":"ñ ü 🛏️"}\n(2027, 1, 19, 10, 30, 12)', '40: el contenido, los acentos y la fecha salen iguales al abrirlo con Python');
t(py('import zipfile,sys\nz=zipfile.ZipFile(sys.argv[1]); print([i.compress_type for i in z.infolist()])', zp).trim() === '[0, 0, 0, 0, 0]', '40: todo va «almacenado» (sin compresión)');

// ---------- leer lo propio ----------
{
  const r = await rd(w.blob);
  t(r.ok && r.entries.length === 5, '40: se lee lo que se escribió');
  const b = await r.readBlob('adjuntos/f2.png', 'image/png');
  t(b && b.type === 'image/png' && b.size === png.length && crc32(new Uint8Array(await b.arrayBuffer())) === crc32(png), '40: el adjunto sale idéntico (con su tipo)');
  t((await r.readBytes('copia.json')) && new TextDecoder().decode(await r.readBytes('copia.json')) === '{"a":"ñ ü 🛏️"}', '40: el JSON sale igual, con acentos y emojis');
  t((await r.readBytes('no-esta')) === null && !r.has('no-esta'), '40: lo que no está da null');
  t((await r.readBytes('adjuntos/f2.png', 1000)) === null, '40: un límite de tamaño por entrada se respeta');
}
// ---------- leer un zip de otro programa (almacenado) ----------
{
  const p = join(dir, 'py.zip');
  py('import zipfile,sys\nz=zipfile.ZipFile(sys.argv[1],"w",zipfile.ZIP_STORED)\nz.writestr("copia.json","{}")\nz.writestr("adjuntos/x.pdf",b"%PDF-1")\nz.writestr("carpeta/",b"")\nz.close()', p);
  const r = await rd(readFileSync(p));
  t(r.ok && r.entries.length === 2 && (await r.readBlob('adjuntos/x.pdf')).size === 6, '40: un zip hecho por Python (almacenado, con carpeta) se lee');
  const pz = join(dir, 'zipcli.zip'); execFileSync('zip', ['-0', '-q', '-j', pz, p]);
  const r2 = await rd(readFileSync(pz)); t(r2.ok && r2.entries.length === 1, '40: un zip hecho con el programa «zip» (-0) se lee');
}
// ---------- rechazos ----------
const reason = async (b, o) => (await rd(b, o)).reason;
{
  const p = join(dir, 'defl.zip'); py('import zipfile,sys\nz=zipfile.ZipFile(sys.argv[1],"w",zipfile.ZIP_DEFLATED)\nz.writestr("copia.json","a"*5000)\nz.close()', p);
  t(await reason(readFileSync(p)) === 'metodo', '40: un zip comprimido (deflate) no se acepta: «metodo»');
  const bomb = join(dir, 'bomb.zip'); py('import zipfile,sys\nz=zipfile.ZipFile(sys.argv[1],"w",zipfile.ZIP_DEFLATED)\nz.writestr("copia.json","\\0"*50_000_000)\nz.close()', bomb);
  t(await reason(readFileSync(bomb)) === 'metodo' && readFileSync(bomb).length < 100_000, '40: una «bomba» (50 MB que ocupan unos KB) se rechaza sin descomprimir nada');
  for (const [nm, why] of [['../evil.json', 'con ..'], ['/abs.json', 'ruta absoluta'], ['a\\b.json', 'con barra invertida'], ['a/../../b', 'con .. en el medio'], ['C:/x', 'con unidad'], ['a//b', 'con barra doble'], ['x\x01y', 'con letra de control']]) {
    const q = join(dir, 'n.zip'); py('import zipfile,sys\nz=zipfile.ZipFile(sys.argv[1],"w",zipfile.ZIP_STORED)\nz.writestr(zipfile.ZipInfo(sys.argv[2]),"x")\nz.close()', q, nm);
    t(await reason(readFileSync(q)) === 'nombre', `40: se rechaza un nombre ${why}`, await reason(readFileSync(q)));
  }
  const dup = join(dir, 'dup.zip'); py('import zipfile,sys,warnings\nwarnings.simplefilter("ignore")\nz=zipfile.ZipFile(sys.argv[1],"w",zipfile.ZIP_STORED)\nz.writestr("a","1")\nz.writestr("a","2")\nz.close()', dup);
  t(await reason(readFileSync(dup)) === 'nombre', '40: dos entradas con el mismo nombre se rechazan');
}
{
  const good = Buffer.from(await w.blob.arrayBuffer());
  const mut = (f) => { const b = Buffer.from(good); f(b); return b; };
  const eocd = good.length - 22;
  t(await reason(good.subarray(0, good.length - 30)) === 'formato', '40: un zip cortado se rechaza');
  t(await reason(Buffer.from('esto no es un zip, es texto cualquiera para probar')) === 'formato', '40: un archivo cualquiera se rechaza');
  t(await reason(Buffer.alloc(0)) === 'formato', '40: un archivo vacío se rechaza');
  t(await reason(Buffer.concat([good, Buffer.from('basura')])) === 'formato', '40: basura pegada al final se rechaza');
  t(await reason(mut(b => { b.writeUInt16LE(0xFFFF, eocd + 10); })) === 'zip64', '40: ZIP64 no se acepta');
  t(await reason(mut(b => { b.writeUInt16LE(7, eocd + 10); b.writeUInt16LE(7, eocd + 8); })) === 'formato', '40: cantidad de entradas que no coincide con el índice se rechaza');
  t(await reason(good, { maxEntries: 3 }) === 'entradas', '40: más entradas que el límite se rechazan');
  t(await reason(good, { maxBytes: 1000 }) === 'grande', '40: un zip más grande que el límite se rechaza');
  const cdOff = good.readUInt32LE(eocd + 16);
  t(await reason(mut(b => { b.writeUInt16LE(b.readUInt16LE(cdOff + 8) | 1, cdOff + 8); })) === 'cifrado', '40: una entrada cifrada se rechaza');
  t(['formato', 'solapa'].includes(await reason(mut(b => { b.writeUInt32LE(b.readUInt32LE(cdOff + 20) + 5000, cdOff + 20); b.writeUInt32LE(b.readUInt32LE(cdOff + 24) + 5000, cdOff + 24); }))), '40: tamaño declarado que invade lo que sigue se rechaza');
  let last = cdOff; for (let i = 0; i < 4; i++) last += 46 + good.readUInt16LE(last + 28) + good.readUInt16LE(last + 30) + good.readUInt16LE(last + 32);
  t(await reason(mut(b => { b.writeUInt32LE(b.readUInt32LE(last + 20) + 5000, last + 20); b.writeUInt32LE(b.readUInt32LE(last + 24) + 5000, last + 24); })) === 'formato', '40: tamaño declarado que se sale del archivo se rechaza');
  t(await reason(mut(b => { b.writeUInt32LE(b.readUInt32LE(cdOff + 24) + 1, cdOff + 24); })) === 'formato', '40: tamaño comprimido distinto del real (en método almacenado) se rechaza');
  t(await reason(mut(b => { b.writeUInt16LE(b.readUInt16LE(cdOff + 28) + 1, cdOff + 28); })) === 'formato', '40: largo de nombre que no coincide con la entrada local se rechaza');
  // dos entradas apuntando a los mismos bytes
  const second = cdOff + 46 + b4(good, cdOff);
  function b4(b, o) { return b.readUInt16LE(o + 28) + b.readUInt16LE(o + 30) + b.readUInt16LE(o + 32); }
  t(['formato', 'solapa'].includes(await reason(mut(b => { b.writeUInt32LE(b.readUInt32LE(cdOff + 42), second + 42); }))), '40: dos entradas que apuntan al mismo lugar se rechazan');
  {
    // una entrada «b» cuyo encabezado se esconde dentro de los datos de «a»: los rangos se pisan
    const zb = Buffer.from(await (await writeZip([{ name: 'b', data: 'xyz' }])).blob.arrayBuffer()), fake = zb.subarray(0, 30 + 1 + 3);
    const z2 = Buffer.from(await (await writeZip([{ name: 'a', data: new Uint8Array(fake) }, { name: 'b', data: 'xyz' }])).blob.arrayBuffer());
    const e2 = z2.length - 22, cd2 = z2.readUInt32LE(e2 + 16), bEntry = cd2 + 46 + 1;      // segunda entrada del índice
    t((await reason(z2)) === undefined, '40: (control) el zip armado a mano sin tocar es válido');
    z2.writeUInt32LE(31, bEntry + 42);
    t((await reason(z2)) === 'solapa', '40: entradas que se pisan entre sí se rechazan («solapa»)', await reason(z2));
  }
  // un byte cambiado en el contenido: el CRC lo delata al leer
  const r = await rd(mut(b => { b[30 + 'copia.json'.length + 2] ^= 0xff; }));
  t(r.ok && (await r.readBytes('copia.json')) === null && (await r.readBlob('copia.json')) === null, '40: un byte cambiado en el contenido: al leerlo se detecta (CRC) y no se entrega');
  t(r.ok && (await r.readBytes('LEEME.txt')) !== null, '40: las demás entradas siguen sanas');
}
t(await reason(Buffer.from(await (await writeZip([{ name: 'x', data: 'y' }])).blob.arrayBuffer()).subarray(0)) === undefined, '40: (control) un zip sano no tiene motivo de rechazo');
// ---------- escribir: lo inválido no se escribe ----------
t((await writeZip([{ name: '../x', data: 'a' }])).reason === 'nombre', '40: no se escribe un nombre con ..');
t((await writeZip([{ name: 'a', data: 'a' }, { name: 'a', data: 'b' }])).reason === 'nombre', '40: no se escribe un nombre repetido');
t((await writeZip([{ name: 'a', data: new Uint8Array(2000) }], { maxBytes: 1000 })).reason === 'grande', '40: no se escribe un zip que pasa el límite');
t(MAX_ZIP === 500 * 1048576 && okName('adjuntos/f1.pdf') && !okName('') && !okName('a/./b'), '40: límite 500 MB y reglas de nombre');
done();
