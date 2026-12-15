// Equipo de agentes · Fase 1 · La guarda de proceso (scripts/dev/guardia.sh): avisa o bloquea si una rama toca archivos prohibidos, o archivos protegidos sin la aprobación escrita de Franco.
import { t, done } from './fakeenv.mjs';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const GUARDIA = join(RAIZ, 'scripts', 'dev', 'guardia.sh');
const AUTOR = { GIT_AUTHOR_NAME: 'Prueba', GIT_AUTHOR_EMAIL: 'p@example.com', GIT_COMMITTER_NAME: 'Prueba', GIT_COMMITTER_EMAIL: 'p@example.com' };
const APROBADO = 'Aprobado-por-Franco: 2026-12-15 "ok, tocá el motor para esto"';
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
// Un repositorio de prueba: main con el motor, una librería común y Supabase; la rama sale de ahí.
const nuevo = () => {
  const dir = mkdtempSync(join(tmpdir(), 'guardia-')); dirs.push(dir);
  git(dir, 'init', '-q', '-b', 'main');
  commit(dir, 'base', { 'src/lib/autoplan.js': 'a1\n', 'src/lib/routing.js': 'r1\n', 'src/lib/otro.js': 'o1\n', 'supabase/tests/rls.sql': 's1\n', 'README.md': 'x\n' });
  git(dir, 'checkout', '-q', '-b', 'rama');
  return dir;
};
const guardia = (dir, modo, ...args) => {
  const r = spawnSync('bash', [GUARDIA, ...(args.length ? args : ['rama', 'main'])], { encoding: 'utf8', env: { ...process.env, GUARDIA_REPO: dir, GUARDIA_MODO: modo } });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
};

// 1 · un cambio común no molesta, ni siquiera en modo bloqueo
let d = nuevo();
commit(d, 'cambio común', { 'src/lib/otro.js': 'o2\n' });
let r = guardia(d, 'bloqueo');
t(r.code === 0 && /sin problemas/.test(r.out), 'un cambio común pasa sin avisos, también en modo bloqueo', r);

// 2 · tocar el motor sin aprobación: en modo aviso avisa y no bloquea; en modo bloqueo falla
d = nuevo();
const sinOk = commit(d, 'toca el motor', { 'src/lib/autoplan.js': 'a2\n' });
r = guardia(d, 'aviso');
t(r.code === 0 && r.out.includes('src/lib/autoplan.js') && r.out.includes(sinOk) && /Aprobado-por-Franco/.test(r.out), 'en modo aviso, tocar el motor sin aprobación avisa (archivo, commit y cómo aprobar) y no bloquea', r);
r = guardia(d, 'bloqueo');
t(r.code === 1 && r.out.includes(sinOk), 'en modo bloqueo, tocar el motor sin aprobación falla', r);
r = guardia(d, '');
t(r.code === 0 && r.out.includes('src/lib/autoplan.js'), 'sin indicar modo, avisa y no bloquea (el modo por defecto es aviso)', r);

// 3 · con la línea de aprobación en el mensaje del commit, pasa
d = nuevo();
commit(d, `toca el motor\n\n${APROBADO}`, { 'src/lib/autoplan.js': 'a2\n' });
r = guardia(d, 'bloqueo');
t(r.code === 0 && /con aprobación/.test(r.out), 'con la línea «Aprobado-por-Franco: fecha "frase"» el cambio del motor pasa, también en modo bloqueo', r);

// 4 · cada commit que toca algo protegido necesita su propia aprobación
d = nuevo();
commit(d, `primero\n\n${APROBADO}`, { 'src/lib/autoplan.js': 'a2\n' });
const segundo = commit(d, 'segundo, sin aprobación', { 'src/lib/routing.js': 'r2\n' });
r = guardia(d, 'bloqueo');
t(r.code === 1 && r.out.includes(segundo) && r.out.includes('src/lib/routing.js'), 'si solo el primer commit tiene aprobación, el segundo hace fallar la guarda', r);

// 5 · la línea de aprobación tiene que tener fecha y la frase entre comillas
for (const [nombre, linea] of [['sin fecha ni frase', 'Aprobado-por-Franco: sí'], ['sin frase', 'Aprobado-por-Franco: 2026-12-15'], ['sin fecha', 'Aprobado-por-Franco: "ok"'], ['con la clave mal escrita', 'Aprobado-por Franco: 2026-12-15 "ok, tocá el motor"']]) {
  d = nuevo();
  commit(d, `toca el motor\n\n${linea}`, { 'src/lib/autoplan.js': 'a2\n' });
  r = guardia(d, 'bloqueo');
  t(r.code === 1, `una aprobación ${nombre} no vale`, r);
}

// 6 · Supabase también es protegido (nada en Supabase sin el OK de Franco)
d = nuevo();
commit(d, 'toca supabase', { 'supabase/tests/rls.sql': 's2\n' });
t(guardia(d, 'bloqueo').code === 1, 'un cambio en supabase/ sin aprobación falla en modo bloqueo');

// 7 · archivos prohibidos: notas de trabajo, entornos y claves
d = nuevo();
commit(d, 'sube de más', { '.superpowers/notas.md': 'n\n', '.env': 'A=1\n', 'config/clave.pem': 'x\n' });
r = guardia(d, 'bloqueo');
t(r.code === 1 && r.out.includes('.superpowers/notas.md') && r.out.includes('.env') && r.out.includes('config/clave.pem'), 'las notas de .superpowers, un .env y una clave .pem se marcan como prohibidos (los tres)', r);
r = guardia(d, 'aviso');
t(r.code === 0 && r.out.includes('.superpowers/notas.md'), 'en modo aviso también se nombran, sin bloquear', r);

// 8 · solo cuenta lo que hizo la rama: lo que main avanzó después (y lo que se trae con una fusión) no es suyo
d = nuevo();
commit(d, 'cambio común', { 'src/lib/otro.js': 'o2\n' });
git(d, 'checkout', '-q', 'main');
commit(d, 'main avanzó sobre el motor', { 'src/lib/autoplan.js': 'a9\n' });
git(d, 'checkout', '-q', 'rama');
r = guardia(d, 'bloqueo');
t(r.code === 0, 'lo que main cambió después de que salió la rama no se le cuenta a la rama', r);
git(d, 'merge', '-q', '--no-edit', 'main');
r = guardia(d, 'bloqueo');
t(r.code === 0, 'ni lo que la rama trae de main al fusionarlo', r);

// 9 · borrar un archivo prohibido no es subirlo
d = nuevo();
commit(d, 'agrega nota', { 'notas.txt': 'n\n' });
git(d, 'rm', '-q', 'notas.txt'); git(d, 'commit', '-q', '-m', 'saca la nota');
t(guardia(d, 'bloqueo').code === 0, 'un archivo común agregado y sacado no molesta');

// 10 · uso incorrecto
d = nuevo();
r = spawnSync('bash', [GUARDIA], { encoding: 'utf8', env: { ...process.env, GUARDIA_REPO: d } });
t(r.status === 2 && /uso/.test((r.stdout || '') + (r.stderr || '')), 'sin indicar la rama, explica el uso y sale con 2', r.status);
r = guardia(d, 'bloqueo', 'rama', 'noexiste');
t(r.code === 2 && /base/.test(r.out), 'con una base que no existe, lo dice y sale con 2 (no da el visto bueno por error)', r);

for (const x of dirs) rmSync(x, { recursive: true, force: true });
done();
