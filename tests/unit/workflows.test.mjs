// v58.17 · A9 (y después A7) · Los flujos de GitHub Actions (.github/workflows): el importador no deja pasar nada que no esté en su lista cerrada de etapas
// ni usa lo que escribió quien lo corre sin comillas; después, que todo el CI use versiones fijas.
// Se corre el script REAL del paso «Etapas» con un node y un git de mentira, para ver qué recibiría de verdad.
import { t, done } from './fakeenv.mjs';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, chmodSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const leer = ruta => readFileSync(join(RAIZ, ruta), 'utf8');
const dirs = [];

// ---------- importador.yml ----------
const yml = leer('.github/workflows/importador.yml');
const paso = yml.split(/\n {6}- /).find(p => /^name: Etapas/.test(p));
t(!!paso, 'importador: existe el paso «Etapas»');
// el texto del «run: |» del paso (las líneas con 10 espacios o más de sangría), sin la sangría
const bloqueRun = txt => {
  const ls = txt.split('\n'); const i = ls.findIndex(l => /^ {8}run: \|\s*$/.test(l));
  if (i < 0) return '';
  const out = [];
  for (const l of ls.slice(i + 1)) { if (l.trim() === '') { out.push(''); continue; } if (!/^ {10}/.test(l)) break; out.push(l.slice(10)); }
  return out.join('\n');
};
const script = bloqueRun(paso || '');
t(script.length > 50, 'importador: se pudo leer el script del paso «Etapas»', script.length);
t(!/\$\{\{/.test(script), 'importador: lo que escribe quien lo corre llega por una variable de entorno, no pegado dentro del script (ningún «${{» en el script)');
t(/ETAPAS: \$\{\{ inputs\.etapas \}\}/.test(paso || ''), 'importador: la entrada «etapas» entra por env: ETAPAS');

// Un node y un git de mentira que anotan con qué argumentos los llamaron (cada argumento entre corchetes)
const correr = etapas => {
  const dir = mkdtempSync(join(tmpdir(), 'wf-')); dirs.push(dir);
  const bin = join(dir, 'bin'); mkdirSync(bin);
  const reg = join(dir, 'llamadas.txt'); writeFileSync(reg, '');
  for (const n of ['node', 'git']) {
    writeFileSync(join(bin, n), `#!/bin/bash\n{ printf '${n.toUpperCase()}'; for a in "$@"; do printf ' [%s]' "$a"; done; printf '\\n'; } >> "$REGISTRO"\n`);
    chmodSync(join(bin, n), 0o755);
  }
  for (const f of ['a.txt', 'b.txt', 'c.txt']) writeFileSync(join(dir, f), 'x\n');   // para ver si un «*» se expande
  const r = spawnSync('bash', ['-e', '-c', script], { cwd: dir, encoding: 'utf8', env: { PATH: bin + ':' + process.env.PATH, HOME: dir, ETAPAS: etapas, TIEMPO_PEDIDO: '1', REGISTRO: reg } });
  const llamadas = readFileSync(reg, 'utf8').split('\n').filter(Boolean);
  return { code: r.status, out: (r.stdout || '') + (r.stderr || ''), node: llamadas.filter(l => l.startsWith('NODE')).map(l => l.slice(5)), git: llamadas.filter(l => l.startsWith('GIT')).map(l => l.slice(4)) };
};
const DESC = '[scripts/importador/descargar.mjs]';

{
  const r = correr('wikidata;clases;osm');
  t(r.code === 0 && JSON.stringify(r.node) === JSON.stringify([`${DESC} [wikidata]`, `${DESC} [clases]`, `${DESC} [osm]`]), 'etapas buenas: se llama una vez por etapa con los argumentos exactos', r);
}
{
  const r = correr(' osm  berlin madrid ; osmn   roma ;; vivo');
  t(JSON.stringify(r.node) === JSON.stringify([`${DESC} [osm] [berlin] [madrid]`, `${DESC} [osmn] [roma]`, `${DESC} [vivo]`]), 'etapa con ciudades y espacios de más: cada palabra es un argumento aparte y los vacíos se saltean', r);
}
// Lo que no está en la lista cerrada no llega a node (antes bastaba con empezar igual: «osmx», «clases-lo-que-sea»)
for (const malo of ['osmx', 'wikidata-malo', 'clasesX', 'vivos', 'rm', 'OSM']) {
  const r = correr(malo);
  t(r.node.length === 0 && /etapa desconocida/.test(r.out), `etapa fuera de la lista («${malo}»): no llega a node`, r);
}
// Ni una ciudad que no sea un nombre simple: nada de comodines, sustituciones, opciones, rutas ni comillas
for (const malo of ['osm *', 'osm $(echo hola)', 'osm `echo hola`', 'osm --help', 'osm -x', 'osm ../x', 'osm "berlin"', "osm 'berlin'", 'osm ber/lin', 'osm Berlin']) {
  const r = correr(malo);
  t(r.node.length === 0 && /ciudad no v/.test(r.out), `ciudad rara («${malo}»): no llega a node`, r);
}
{
  const r = correr('osm; rm -rf x');
  t(JSON.stringify(r.node) === JSON.stringify([`${DESC} [osm]`]) && /etapa desconocida: rm/.test(r.out), 'un «;» con otro comando: lo segundo se descarta como etapa desconocida y nunca se ejecuta', r);
}
{
  const r = correr('osm berlin;osmx;clases');
  t(JSON.stringify(r.node) === JSON.stringify([`${DESC} [osm] [berlin]`, `${DESC} [clases]`]), 'una etapa mala en el medio no frena a las buenas', r);
}
// El único empuje es a la rama de datos
{
  const r = correr('wikidata;clases');
  const pushes = r.git.filter(l => l.startsWith('[push]'));
  t(pushes.length === 2 && pushes.every(l => / \[origin\] \[importador-datos\]$/.test(l)), 'importador: cada etapa empuja solo a origin importador-datos', r.git);
  t(!/git push[^\n]*\b(main|v\d)/.test(script), 'importador: el script no empuja a main ni a ramas de versión');
}

for (const d of dirs) rmSync(d, { recursive: true, force: true });
done();
