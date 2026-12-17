// v58.17 · A8 · scripts/dev/secretos.sh: la salida no muestra el valor (solo archivo, línea, tipo y largo), detecta la clave de rutas en base64
// y tiene un modo que revisa todo el historial. Los valores falsos se arman acá, en tiempo de ejecución y por partes: si estuvieran escritos
// enteros, el propio control marcaría este archivo.
import { t, done } from './fakeenv.mjs';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SECRETOS = join(RAIZ, 'scripts', 'dev', 'secretos.sh');
const AUTOR = { GIT_AUTHOR_NAME: 'Prueba', GIT_AUTHOR_EMAIL: 'p@example.com', GIT_COMMITTER_NAME: 'Prueba', GIT_COMMITTER_EMAIL: 'p@example.com' };
const dirs = [];

const git = (dir, ...args) => {
  const r = spawnSync('git', ['-c', 'commit.gpgsign=false', ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, ...AUTOR } });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')} falló: ${r.stderr}`);
  return r.stdout.trim();
};
const escribe = (dir, ruta, texto) => { mkdirSync(dirname(join(dir, ruta)), { recursive: true }); writeFileSync(join(dir, ruta), texto); };
const commit = (dir, mensaje, archivos) => {
  for (const [ruta, texto] of Object.entries(archivos)) escribe(dir, ruta, texto);
  git(dir, 'add', '--', ...Object.keys(archivos));
  git(dir, 'commit', '-q', '-m', mensaje);
  return git(dir, 'rev-parse', '--short', 'HEAD');
};
const nuevo = (base = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'secretos-')); dirs.push(dir);
  git(dir, 'init', '-q', '-b', 'main');
  commit(dir, 'base', { 'README.md': 'x\n', 'src/a.js': 'const a = 1;\n', ...base });
  git(dir, 'checkout', '-q', '-b', 'rama');
  return dir;
};
const correr = (dir, ...args) => {
  const r = spawnSync('bash', [SECRETOS, ...args], { encoding: 'utf8', env: { ...process.env, SECRETOS_REPO: dir } });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
};

// Valores falsos con la forma de las claves de verdad, sin letras repetidas en fila (para poder comprobar que ningún tramo sale en la salida)
const mezcla = (n, sem) => { const a = 'k7QxZ9mPw4Ld2RtB8vNcHs5YfJ3gUe6'; let s = ''; for (let i = 0; i < n; i++) s += a[(i * 7 + sem * 5 + (i >> 2)) % a.length]; return s; };
const FALSOS = {
  'jwt': ['eyJ' + mezcla(24, 1), mezcla(24, 2), mezcla(16, 3)].join('.'),
  'clave-rutas': 'eyJvcm' + 'ciOiI' + mezcla(48, 4),                                   // la clave nueva de OpenRouteService es JSON en base64: empieza igual
  'clave-rutas-vieja': '5b3ce3597851110001' + 'cf6248' + 'abcdef0123456789abcd',      // el formato anterior
  'token-github': 'gh' + 'p_' + mezcla(36, 5),
};
// ¿la salida muestra algún tramo de 8 o más caracteres del valor? (si sí, el control filtra la clave en el registro de quien lo corre)
const muestraValor = (salida, valor) => { for (let i = 0; i + 8 <= valor.length; i++) if (salida.includes(valor.slice(i, i + 8))) return true; return false; };

// 1 · un cambio común no molesta
{
  const dir = nuevo();
  commit(dir, 'cambio común', { 'src/b.js': 'export const b = 2;\n// nada raro por acá\n' });
  const r = correr(dir, 'rama', 'main');
  t(r.code === 0, 'cambio común: sale con 0', r);
  t(/con coincidencias nuevas: 0/.test(r.out) && /agregadas: 0/.test(r.out), 'cambio común: el resumen dice 0 y 0', r.out);
}

// 2 · cada tipo de clave se detecta, se nombra por su tipo y su largo, y el valor NO aparece en la salida
for (const [tipo, valor] of Object.entries(FALSOS)) {
  const dir = nuevo();
  commit(dir, 'agrega ' + tipo, { 'src/config.js': `// config\nconst x = '${valor}';\n` });
  const r = correr(dir, 'rama', 'main');
  t(r.code === 1, `${tipo}: se detecta (sale con 1)`, r);
  t(r.out.includes('src/config.js'), `${tipo}: dice en qué archivo`, r.out);
  t(/línea 2\b/.test(r.out), `${tipo}: dice en qué línea`, r.out);
  t(r.out.includes(` ${tipo} `) || r.out.includes(`· ${tipo} ·`), `${tipo}: dice de qué tipo es`, r.out);
  t(r.out.includes(`largo ${valor.length}`), `${tipo}: dice cuántos caracteres tiene (${valor.length})`, r.out);
  t(!muestraValor(r.out, valor), `${tipo}: la salida NO muestra ningún tramo del valor`, r.out);
}

// 3 · un valor que ya estaba en la base no se marca como nuevo si no se lo vuelve a agregar
{
  const v = FALSOS['token-github'];
  const dir = nuevo({ 'src/viejo.js': `const k = '${v}';\n` });
  commit(dir, 'toca otra cosa del mismo archivo', { 'src/viejo.js': `const k = '${v}';\n// un comentario nuevo\n` });
  const r = correr(dir, 'rama', 'main');
  t(r.code === 0, 'valor ya existente en la base: no se marca', r);
}

// 4 · el mismo valor agregado de nuevo en otra línea sí se marca (línea agregada), con archivo, tipo y largo y sin el valor
{
  const v = FALSOS['token-github'];
  const dir = nuevo({ 'src/viejo.js': `const k = '${v}';\n` });
  commit(dir, 'copia la clave a otra línea', { 'src/viejo.js': `const k = '${v}';\nconst otra = '${v}';\n` });
  const r = correr(dir, 'rama', 'main');
  t(r.code === 1, 'mismo valor en otra línea: se marca', r);
  t(r.out.includes('src/viejo.js') && r.out.includes('token-github') && r.out.includes(`largo ${v.length}`), 'mismo valor en otra línea: dice archivo, tipo y largo', r.out);
  t(!muestraValor(r.out, v), 'mismo valor en otra línea: sin el valor', r.out);
}

// 5 · el propio script no se marca a sí mismo (contiene los patrones)
{
  const dir = nuevo({ 'scripts/dev/secretos.sh': '# base\n' });
  commit(dir, 'cambia el script', { 'scripts/dev/secretos.sh': `# base\nPAT='${FALSOS['token-github']}'\n` });
  const r = correr(dir, 'rama', 'main');
  t(r.code === 0, 'el propio script queda afuera del control', r);
}

// 6 · modo historial: encuentra lo que se agregó y se borró después; el modo común (rama contra base) no lo ve
{
  const v = FALSOS['clave-rutas'];
  const dir = nuevo();
  const h = commit(dir, 'sube la clave por error', { 'src/viejo.js': `const k = '${v}';\n` });
  commit(dir, 'la saca', { 'src/viejo.js': 'const k = null;\n' });
  const comun = correr(dir, 'rama', 'main');
  t(comun.code === 0, 'historial: el modo común no ve lo que se agregó y se borró', comun);
  const r = correr(dir, '--historia', 'rama');
  t(r.code === 1, 'historial: el modo --historia lo encuentra (sale con 1)', r);
  t(r.out.includes(h), 'historial: dice en qué commit', r.out);
  t(r.out.includes('src/viejo.js') && r.out.includes('clave-rutas') && r.out.includes(`largo ${v.length}`), 'historial: dice archivo, tipo y largo', r.out);
  t(!muestraValor(r.out, v), 'historial: sin el valor', r.out);
}
{
  const dir = nuevo();
  commit(dir, 'cambio común', { 'src/b.js': 'export const b = 2;\n' });
  const r = correr(dir, '--historia', 'rama');
  t(r.code === 0 && /agregadas: 0/.test(r.out), 'historial limpio: sale con 0', r);
}

// 7 · una línea AGREGADA que empieza con «++ b/» se ve en el diff como «+++ b/…», igual que el encabezado de un archivo (revisión independiente, ronda 2). No se puede tomar por un
//     archivo: se revisa como cualquier otra línea agregada, y su texto nunca sale como «nombre de archivo» en la línea de la coincidencia que viene después.
{
  const gh = FALSOS['token-github'], jwt = FALSOS['jwt'];
  const dir = nuevo({ 'src/viejo.js': `const a = '${gh}';\nconst b = '${jwt}';\n` });   // los dos valores ya estaban en la base: lo único que puede marcarlos son las líneas agregadas
  commit(dir, 'una línea que imita un encabezado', { 'src/viejo.js': `const a = '${gh}';\nconst b = '${jwt}';\n++ b/${gh}\nconst c = '${jwt}';\n` });
  const r = correr(dir, 'rama', 'main');
  t(r.code === 1, 'línea agregada que imita un encabezado: se revisa y se marca (sale con 1)', r);
  t(r.out.includes('src/viejo.js · token-github · largo ' + gh.length), 'línea que imita un encabezado: la marca con su archivo de verdad, su tipo y su largo', r.out);
  t(r.out.includes('src/viejo.js · jwt · largo ' + jwt.length), 'línea que imita un encabezado: la línea que viene después también se marca con su archivo de verdad', r.out);
  t(!muestraValor(r.out, gh) && !muestraValor(r.out, jwt), 'línea que imita un encabezado: ni el valor ni un tramo sale como «nombre de archivo»', r.out);
  const h = correr(dir, '--historia', 'rama');
  t(h.code === 1 && !muestraValor(h.out, gh) && !muestraValor(h.out, jwt), 'línea que imita un encabezado: en el modo --historia también se marca y sin mostrar el valor', h);
}

for (const d of dirs) rmSync(d, { recursive: true, force: true });
done();
