// v58.17 · A9 (y después A7) · Los flujos de GitHub Actions (.github/workflows): el importador no deja pasar nada que no esté en su lista cerrada de etapas
// ni usa lo que escribió quien lo corre sin comillas; después, que todo el CI use versiones fijas.
// Se corre el script REAL del paso «Etapas» con un node y un git de mentira, para ver qué recibiría de verdad.
import { t, done } from './fakeenv.mjs';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, chmodSync, readFileSync, rmSync, existsSync, readdirSync } from 'node:fs';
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
// v58.21: las dos etapas de los paseos a pie (paseosf: fuentes de OpenStreetMap y Wikivoyage; paseost: el trazado de cada paseo) entran a la lista cerrada
{
  const r = correr('paseosf oslo hallstatt;paseost oslo');
  t(r.code === 0 && JSON.stringify(r.node) === JSON.stringify([`${DESC} [paseosf] [oslo] [hallstatt]`, `${DESC} [paseost] [oslo]`]), 'etapas de paseos: paseosf y paseost llegan a node con sus ciudades', r);
}
// v58.54: la etapa de estaciones y recorridos de transporte público (transporte) entra a la lista cerrada
{
  const r = correr('transporte paris hallstatt;transporte');
  t(r.code === 0 && JSON.stringify(r.node) === JSON.stringify([`${DESC} [transporte] [paris] [hallstatt]`, `${DESC} [transporte]`]), 'etapa de transporte: llega a node con sus ciudades, y también sin nombrar ninguna', r);
}
// v58.69: la etapa que baja lo que Wikidata dice de cada lugar publicado (relaciones), para encontrar los repetidos
{
  const r = correr('relaciones;relaciones madrid paris');
  t(r.code === 0 && JSON.stringify(r.node) === JSON.stringify([`${DESC} [relaciones]`, `${DESC} [relaciones] [madrid] [paris]`]), 'etapa de relaciones: llega a node con sus ciudades, y también sin nombrar ninguna', r);
}
// Lo que no está en la lista cerrada no llega a node (antes bastaba con empezar igual: «osmx», «clases-lo-que-sea»)
for (const malo of ['osmx', 'wikidata-malo', 'clasesX', 'vivos', 'rm', 'OSM', 'paseos', 'paseosx', 'paseostt', 'Paseosf', 'transportes', 'Transporte', 'transport', 'relacion', 'relacionesx', 'Relaciones']) {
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

// ---------- A7 · cadena de suministro del CI ----------
// 1 · acciones fijadas a un SHA (una etiqueta como «v4» se puede mover) y «npm ci» (respeta package-lock.json; «npm install» lo reescribe)
for (const f of ['pruebas.yml', 'guardia.yml', 'importador.yml', 'fotos-dominios.yml']) {   // v58.20: también el control semanal de las fotos
  const txt = leer('.github/workflows/' + f);
  const usos = [...txt.matchAll(/^[ \t]*(?:-[ \t]+)?uses:[ \t]*(\S+)([^\n]*)$/gm)];
  t(usos.length > 0, `${f}: usa acciones`);
  for (const [, ref, resto] of usos) t(/^[\w.-]+\/[\w.-]+@[0-9a-f]{40}$/.test(ref) && /#\s*v\d+\.\d+\.\d+/.test(resto), `${f}: «${ref.split('@')[0]}» va fijada a un SHA de 40 caracteres, con su versión en un comentario`, ref + resto);
  t(!/\bnpm install\b/.test(txt), `${f}: no usa «npm install» (usa «npm ci»)`);
}
t(/\bnpm ci\b/.test(leer('.github/workflows/pruebas.yml')) && /\bnpm ci\b/.test(leer('.github/workflows/guardia.yml')), 'pruebas.yml y guardia.yml instalan con «npm ci»');
t(/verificar-vendor\.mjs/.test(leer('.github/workflows/pruebas.yml')), 'pruebas.yml comprueba que el MapLibre vendido es el de package.json');

// v58.20 · el control semanal de las fotos (fotos-dominios.yml): solo lee, sin claves; si Wikipedia no contesta (salida 2) queda un aviso, no rojo,
// y el tope de tiempo del script entra en el del flujo (si GitHub lo corta por tiempo, queda en rojo en lugar del aviso)
{
  const yml = leer('.github/workflows/fotos-dominios.yml');
  t(/^permissions:\n  contents: read\n(?![ \t])/m.test(yml), 'fotos-dominios.yml: solo permiso de lectura (contents: read)');
  t(!/secrets\./.test(yml), 'fotos-dominios.yml: no usa claves');
  t(/^on:\n  schedule:\n    - cron: '[^']+'\n  workflow_dispatch:/m.test(yml), 'fotos-dominios.yml: corre una vez por semana y se puede lanzar a mano');
  const paso = (/run: \|\n((?: {10}.*\n?)+)/.exec(yml) || [])[1] || '';
  t(/set \+e/.test(paso) && /node scripts\/dev\/fotos-dominios\.mjs/.test(paso) && /if \[ "\$c" = 2 \]; then echo "::warning::[^"]+"; exit 0; fi/.test(paso) && /exit "\$c"\s*$/.test(paso), 'fotos-dominios.yml: la salida 2 (no concluyente) queda como aviso; 0 y 1 pasan tal cual', paso);
  const min = +((/timeout-minutes:\s*(\d+)/.exec(yml) || [])[1] || 0);
  const { PLAZO_MS } = await import('../../scripts/dev/fotos-dominios.mjs');
  t(min > 0 && PLAZO_MS > 0 && PLAZO_MS + 2 * 60000 <= min * 60000, 'fotos-dominios.yml: el plazo del control, más 2 minutos de margen, entra en el tope del flujo', { min, PLAZO_MS });
}

// 2 · package-lock.json existe y coincide con package.json; MapLibre con versión exacta (la del archivo vendido)
{
  const pkg = JSON.parse(leer('package.json'));
  t(existsSync(join(RAIZ, 'package-lock.json')), 'existe package-lock.json');
  const lock = existsSync(join(RAIZ, 'package-lock.json')) ? JSON.parse(leer('package-lock.json')) : { packages: {} };
  t(lock.lockfileVersion >= 2, 'package-lock.json: formato moderno (lockfileVersion 2 o más)', lock.lockfileVersion);
  t(/^\d+\.\d+\.\d+$/.test(pkg.dependencies['maplibre-gl']), 'package.json: maplibre-gl con versión exacta (sin ^ ni ~), igual a la del archivo vendido', pkg.dependencies['maplibre-gl']);
  t((lock.packages['node_modules/maplibre-gl'] || {}).version === pkg.dependencies['maplibre-gl'], 'package-lock.json: maplibre-gl en la misma versión que package.json', (lock.packages['node_modules/maplibre-gl'] || {}).version);
  // v58.33 · GHSA-jrc7-96c5-q579: toda versión de MapLibre anterior a la 5.24.1 deja pasar HTML peligroso en su limpiador; no se vuelve atrás de ahí
  const [ma, me, pa] = String(pkg.dependencies['maplibre-gl']).split('.').map(Number);
  t(ma > 5 || (ma === 5 && (me > 24 || (me === 24 && pa >= 1))), 'package.json: maplibre-gl 5.24.1 o más nueva (GHSA-jrc7-96c5-q579)', pkg.dependencies['maplibre-gl']);
  const raiz = lock.packages[''] || {};
  const pedidas = { ...pkg.dependencies, ...pkg.devDependencies }, enLock = { ...raiz.dependencies, ...raiz.devDependencies };
  t(Object.keys(pedidas).length > 0 && Object.entries(pedidas).every(([k, v]) => enLock[k] === v), 'package-lock.json: tiene las mismas dependencias directas que package.json', { pedidas, enLock });
}

// 3 · scripts/dev/verificar-vendor.mjs: el MapLibre de public/vendor es, byte por byte, el del paquete de npm que fija package.json
const VERIF = join(RAIZ, 'scripts', 'dev', 'verificar-vendor.mjs');
const JS = v => `/**\n * MapLibre GL JS\n * @license 3-Clause BSD. Full text of license: https://github.com/maplibre/maplibre-gl-js/blob/v${v}/LICENSE.txt\n */\n(function () { /* ${v} */ })();\n`;
const CSS = '.maplibregl-map { position: relative; }\n';
const fixture = (o = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'vend-')); dirs.push(dir);
  const v = o.version || '5.6.0';
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ dependencies: { 'maplibre-gl': o.rango || v } }));
  mkdirSync(join(dir, 'public/vendor'), { recursive: true });
  writeFileSync(join(dir, 'public/vendor/maplibre-gl.js'), o.jsVendido ?? JS(v));
  writeFileSync(join(dir, 'public/vendor/maplibre-gl.css'), o.cssVendido ?? CSS);
  if (!o.sinNpm) {
    mkdirSync(join(dir, 'node_modules/maplibre-gl/dist'), { recursive: true });
    writeFileSync(join(dir, 'node_modules/maplibre-gl/package.json'), JSON.stringify({ name: 'maplibre-gl', version: o.versionNpm || v }));
    writeFileSync(join(dir, 'node_modules/maplibre-gl/dist/maplibre-gl.js'), JS(o.versionNpm || v));
    writeFileSync(join(dir, 'node_modules/maplibre-gl/dist/maplibre-gl.css'), CSS);
  }
  return dir;
};
const vendor = dir => { const r = spawnSync('node', [VERIF, dir], { encoding: 'utf8' }); return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }; };
{
  const ok = vendor(fixture());
  t(ok.code === 0, 'vendor: todo coincide → sale con 0', ok);
  const rango = vendor(fixture({ rango: '^5.6.0' }));
  t(rango.code === 1 && /exacta/.test(rango.out), 'vendor: package.json con ^ → falla y pide la versión exacta', rango);
  const encabezado = vendor(fixture({ jsVendido: JS('5.5.0') }));
  t(encabezado.code === 1 && /5\.5\.0/.test(encabezado.out), 'vendor: el archivo vendido dice otra versión → falla y la nombra', encabezado);
  const parche = vendor(fixture({ jsVendido: JS('5.6.0') + '// agregado a mano\n' }));
  t(parche.code === 1 && /distinto/.test(parche.out), 'vendor: el JS vendido difiere del de npm → falla', parche);
  const css = vendor(fixture({ cssVendido: CSS + '.x { color: red; }\n' }));
  t(css.code === 1 && /distinto/.test(css.out), 'vendor: el CSS vendido difiere del de npm → falla', css);
  const viejo = vendor(fixture({ versionNpm: '5.24.2' }));
  t(viejo.code === 1 && /npm ci/.test(viejo.out), 'vendor: node_modules tiene otra versión que package.json → falla y pide «npm ci»', viejo);
  const sinNpm = vendor(fixture({ sinNpm: true }));
  t(sinNpm.code === 0 && /sin node_modules/.test(sinNpm.out), 'vendor: sin node_modules compara solo la versión del encabezado, y lo avisa', sinNpm);
  const real = vendor(RAIZ);
  t(real.code === 0, 'vendor: el repositorio real coincide', real);
}

// ---------- 4 · GitHub tiene que poder LEER cada flujo (hallazgo del 16/12, v58.17) ----------
// Un título con «: » sin comillas («- name: Instalar (npm ci: …)») es YAML inválido: GitHub no arma ningún trabajo y la corrida
// queda en «failure» sin pasos. Pasó en dos subidas seguidas (A7 y A4) y las pruebas de la rama no corrieron, sin que nada lo mostrara.
// Se lee con un lector de YAML de verdad (PyYAML o Ruby, el que haya); sin ninguno se avisa y no se comprueba.
const LECTORES = [
  { nombre: 'PyYAML', cmd: 'python3', sonda: ['-I', '-c', 'import yaml'], args: ['-I', '-c', 'import sys, json, yaml; print(json.dumps(yaml.safe_load(open(sys.argv[1], encoding="utf-8"))))'] },
  { nombre: 'Ruby', cmd: 'ruby', sonda: ['-ryaml', '-e', ''], args: ['-ryaml', '-rjson', '-e', 'puts JSON.generate(YAML.safe_load(File.read(ARGV[0], encoding: "UTF-8")))'] },
];
const lector = LECTORES.find(l => { const p = spawnSync(l.cmd, l.sonda, { encoding: 'utf8' }); return !p.error && p.status === 0; });
if (!lector) {
  console.log('NOTA: no hay PyYAML ni Ruby en esta máquina; no se comprobó que los flujos sean YAML válido');
  t(!process.env.CI, 'en GitHub (CI) tiene que haber un lector de YAML: sin uno esta sección no comprobaría nada y lo diría solo en una nota');
} else {
  const leerYaml = abs => {
    const p = spawnSync(lector.cmd, [...lector.args, abs], { encoding: 'utf8' });
    if (p.status !== 0) return { ok: false, error: (p.stderr || '').trim().split('\n').slice(-3).join(' | ') };
    try { return { ok: true, datos: JSON.parse(p.stdout) }; } catch (e) { return { ok: false, error: 'salida ilegible: ' + e.message }; }
  };
  // el lector no es complaciente: rechaza justo el error que pasó y lee bien el arreglo
  const tmp = mkdtempSync(join(tmpdir(), 'yml-')); dirs.push(tmp);
  const prueba = (nombre, txt) => { const f = join(tmp, nombre); writeFileSync(f, txt); return leerYaml(f); };
  const roto = prueba('roto.yml', 'jobs:\n  a:\n    steps:\n      - name: Instalar (npm ci: exactamente las versiones)\n        run: npm ci\n');
  t(!roto.ok, `lector de YAML (${lector.nombre}): rechaza un título con «: » sin comillas`, roto);
  const rotoRun = prueba('roto2.yml', 'jobs:\n  a:\n    steps:\n      - run: echo "dice: hola"\n');
  t(!rotoRun.ok, `lector de YAML (${lector.nombre}): rechaza un «run:» de una línea con «: » sin comillas`, rotoRun);
  const bien = prueba('bien.yml', 'name: x\non:\n  push:\n    branches: [main]\njobs:\n  a:\n    runs-on: ubuntu-latest\n    steps:\n      - name: Instalar con npm ci (las versiones exactas)\n        run: |\n          echo "dice: hola"\n');
  t(bien.ok && bien.datos.jobs.a.steps[0].name === 'Instalar con npm ci (las versiones exactas)' && /dice: hola/.test(bien.datos.jobs.a.steps[0].run), `lector de YAML (${lector.nombre}): lee bien el título sin «: » y un «: » dentro de un «run: |»`, bien);

  // lo que escribe quien corre un flujo (inputs.*, github.event.*, nombres de rama…) nunca va pegado dentro de un «run:» (se vuelve un comando): llega por «env:» y se usa entre comillas
  const conInterpolacion = d => Object.entries((d && d.jobs) || {}).flatMap(([id, job]) => (job.steps || []).filter(s => typeof s.run === 'string' && /\$\{\{/.test(s.run)).map(s => `${id}: ${String(s.name || s.run).slice(0, 50)}`));
  const inyectable = prueba('inyectable.yml', 'jobs:\n  a:\n    steps:\n      - name: Malo\n        run: echo ${{ inputs.etapas }}\n      - name: Bueno\n        env:\n          X: ${{ inputs.etapas }}\n        run: echo "$X"\n');
  t(inyectable.ok && conInterpolacion(inyectable.datos).length === 1 && conInterpolacion(inyectable.datos)[0].startsWith('a: Malo'), 'regla «sin ${{ }} dentro de un run»: marca el paso que pega la entrada en el comando y deja pasar el que la pasa por env:', conInterpolacion(inyectable.datos));

  const flujos = readdirSync(join(RAIZ, '.github', 'workflows')).filter(n => /\.ya?ml$/.test(n)).sort();
  t(flujos.length >= 3, 'hay al menos los tres flujos (pruebas, guardia, importador)', flujos);
  for (const f of flujos) {
    const y = leerYaml(join(RAIZ, '.github', 'workflows', f));
    t(y.ok, `${f}: es YAML válido (GitHub lo puede leer)`, y.error);
    if (!y.ok) continue;
    const d = y.datos, on = d.on ?? d.true;   // «on» sin comillas lo leen como true los lectores de YAML 1.1
    t(typeof d.name === 'string' && d.name.length > 0 && !!on && d.jobs && Object.keys(d.jobs).length > 0, `${f}: tiene nombre, disparador y al menos un trabajo`);
    t(conInterpolacion(d).length === 0, `${f}: ningún «run:» lleva «\${{ }}» pegado (las entradas llegan por env:)`, conInterpolacion(d));
    for (const [id, job] of Object.entries(d.jobs || {})) {
      const pasos = job.steps || [];
      t(pasos.length > 0 && pasos.every(s => typeof s.uses === 'string' || typeof s.run === 'string'), `${f}: el trabajo «${id}» tiene pasos y cada uno usa una acción o corre un comando`);
      t(pasos.every(s => s.name === undefined || typeof s.name === 'string'), `${f}: el trabajo «${id}» tiene todos los títulos de los pasos como texto`);
    }
  }
}

for (const d of dirs) rmSync(d, { recursive: true, force: true });
done();
