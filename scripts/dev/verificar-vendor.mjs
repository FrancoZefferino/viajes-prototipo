#!/usr/bin/env node
// v58.17 (A7) · MapLibre se guarda dentro de la app (public/vendor, sin CDN). Este control comprueba que lo guardado es, byte por byte, lo que publica
// npm para la versión EXACTA que fija package.json. Sin esto, una versión vieja o retocada del archivo vendido pasa desapercibida: «npm audit» solo mira
// lo que dice package.json, no lo que de verdad se le sirve a la gente.
//   node scripts/dev/verificar-vendor.mjs [carpeta-del-repositorio]      Sale con 1 si algo no coincide.
// Con node_modules (después de «npm ci») compara los bytes de maplibre-gl.js y maplibre-gl.css con los del paquete instalado;
// sin node_modules solo compara la versión que declara el encabezado del archivo (y lo avisa).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'));
const ruta = (...p) => path.join(raiz, ...p);
const hash = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const problemas = [], avisos = [];

const pkg = JSON.parse(fs.readFileSync(ruta('package.json'), 'utf8'));
const pedida = (pkg.dependencies || {})['maplibre-gl'];
const exacta = typeof pedida === 'string' && /^\d+\.\d+\.\d+$/.test(pedida);
if (!pedida) problemas.push('package.json no declara maplibre-gl');
else if (!exacta) problemas.push(`package.json pide maplibre-gl «${pedida}»: tiene que ser una versión exacta (sin ^ ni ~), la misma que el archivo vendido`);

const vendido = ruta('public', 'vendor', 'maplibre-gl.js');
if (!fs.existsSync(vendido)) problemas.push('falta public/vendor/maplibre-gl.js');
else {
  const encabezado = (/maplibre-gl-js\/blob\/v(\d+\.\d+\.\d+)\//.exec(fs.readFileSync(vendido, 'utf8').slice(0, 600)) || [])[1];
  if (!encabezado) problemas.push('no se pudo leer la versión en el encabezado de public/vendor/maplibre-gl.js');
  else if (exacta && encabezado !== pedida) problemas.push(`public/vendor/maplibre-gl.js es la versión ${encabezado} y package.json pide ${pedida}`);
}

const paquete = ruta('node_modules', 'maplibre-gl');
if (!fs.existsSync(paquete)) avisos.push('sin node_modules/maplibre-gl: solo se comparó la versión del encabezado (correr «npm ci» para comparar los archivos byte por byte)');
else {
  const instalada = JSON.parse(fs.readFileSync(path.join(paquete, 'package.json'), 'utf8')).version;
  if (exacta && instalada !== pedida) problemas.push(`node_modules tiene maplibre-gl ${instalada} y package.json pide ${pedida}: correr «npm ci»`);
  else for (const f of ['maplibre-gl.js', 'maplibre-gl.css']) {
    const a = ruta('public', 'vendor', f), b = path.join(paquete, 'dist', f);
    if (!fs.existsSync(a)) problemas.push(`falta public/vendor/${f}`);
    else if (!fs.existsSync(b)) problemas.push(`el paquete de npm no trae dist/${f}`);
    else if (hash(a) !== hash(b)) problemas.push(`public/vendor/${f} es distinto del dist/${f} que publica npm para maplibre-gl ${instalada}`);
  }
}

for (const a of avisos) console.log('AVISO: ' + a);
for (const p of problemas) console.log('PROBLEMA: ' + p);
if (problemas.length) process.exit(1);
console.log(`OK: el MapLibre ${pedida} vendido coincide con package.json${avisos.length ? ' (solo el encabezado)' : ' y con el paquete de npm (JS y CSS idénticos)'}`);
