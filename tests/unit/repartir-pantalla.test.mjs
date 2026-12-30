// v58.66 · La regresión repartida (flujo «Pruebas de la rama», trabajo «pantalla»): las pruebas de pantalla se reparten en partes para
// correrlas a la vez en varias máquinas. Lo que no puede pasar: que una prueba quede sin correr, o que corra dos veces.
import { t, done } from './fakeenv.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { repartir, pruebasDePantalla } from '../../scripts/dev/repartir-pantalla.mjs';

const dir = new URL('../browser/', import.meta.url).pathname;
const todas = readdirSync(dir).filter(f => /^t[0-9].*\.py$/.test(f) && f !== 't25_tpl.py').map(f => f.replace(/\.py$/, '')).sort();
const pruebas = pruebasDePantalla(dir);

t(pruebas.length === todas.length && pruebas.length >= 70, 'se reparten todas las pruebas de pantalla (las mismas que corre verificar.sh: t*.py menos la plantilla t25_tpl)', [pruebas.length, todas.length]);
t(pruebas.every(p => p.peso > 0) && pruebas.find(p => p.nombre === 't41').peso === 7200 && pruebas.find(p => p.nombre === 't84').peso === 900, 'el peso de una prueba es su «# tiempo-maximo:» (t41: 7200 · t84: 900)');

for (const de of [1, 2, 4, 8, 12]) {
  const partes = repartir(pruebas, de), juntas = partes.flat();
  t(partes.length === de, de + ' partes: devuelve ' + de + ' listas', partes.length);
  t(juntas.length === todas.length && JSON.stringify([...juntas].sort()) === JSON.stringify(todas), de + ' partes: entre todas están todas las pruebas, cada una una sola vez', juntas.length);
}
const p8 = repartir(pruebas, 8);
t(JSON.stringify(p8) === JSON.stringify(repartir([...pruebas].reverse(), 8)), 'el reparto no depende del orden en que se leen los archivos');
t(p8.every(x => x.length >= 1), 'con 8 partes ninguna queda vacía', p8.map(x => x.length));
const pesoDe = n => pruebas.find(p => p.nombre === n).peso, pesos = p8.map(x => x.reduce((s, n) => s + pesoDe(n), 0));
const sinLaMasLarga = pesos.filter((_, i) => !p8[i].includes('t41'));
t(Math.max(...sinLaMasLarga) - Math.min(...sinLaMasLarga) <= 1800, 'las partes quedan parejas (sin contar la de t41, que es más larga que cualquier parte)', pesos);
t(JSON.stringify(repartir([{ nombre: 'b', peso: 300 }, { nombre: 'a', peso: 300 }, { nombre: 'c', peso: 900 }], 2)) === JSON.stringify([['c'], ['a', 'b']]), 'de la más pesada a la más liviana, cada una a la parte que menos lleva; a igual peso, por nombre');

// por línea de comandos: lo que usa el flujo
const cli = (...a) => execFileSync('node', ['scripts/dev/repartir-pantalla.mjs', ...a], { cwd: new URL('../../', import.meta.url).pathname, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
t(cli('3', '8') === p8[2].join(','), 'por línea de comandos: «3 8» da los nombres de la parte 3, separados por comas');
let mal = 0; for (const a of [['0', '8'], ['9', '8'], ['x', '8'], ['1']]) { try { cli(...a); } catch (e) { if (e.status === 2) mal++; } }
t(mal === 4, 'por línea de comandos: una parte que no existe o un pedido mal escrito sale con 2 (no corre «todas» por error)', mal);

// el flujo: mismas 8 partes en la matriz y en el pedido, solo a pedido, y la regresión es la de siempre
const yml = readFileSync(new URL('../../.github/workflows/pruebas.yml', import.meta.url), 'utf8');
t(/parte: \[1, 2, 3, 4, 5, 6, 7, 8\]/.test(yml) && /repartir-pantalla\.mjs "\$PARTE" 8\)/.test(yml), 'pruebas.yml: la matriz tiene 8 partes y pide «<parte> 8»');
t(/pantalla:\n    if: \$\{\{ github\.event_name == 'workflow_dispatch' && inputs\.pantalla \}\}/.test(yml), 'pruebas.yml: las pruebas de pantalla corren solo a pedido (no en cada subida)');
t(/verificar\.sh pantalla --forzar --solo="\$SOLO"/.test(yml) && /fail-fast: false/.test(yml), 'pruebas.yml: cada parte corre verificar.sh con --forzar, y una parte que falla no corta a las demás');
t(/playwright==1\.63\.0/.test(yml), 'pruebas.yml: el navegador es el de Playwright 1.63.0 (el del entorno de trabajo)');
t(/pip install[^\n]*pillow[^\n]*numpy/.test(yml), 'pruebas.yml: instala pillow y numpy (las pruebas que comparan capturas no corren sin ellas)');
t(/apt-get install[^\n]*qpdf[^\n]*poppler-utils/.test(yml), 'pruebas.yml: instala qpdf y poppler (las pruebas que leen los PDF exportados no corren sin ellos)');
t(/ln -sfn "\$GITHUB_WORKSPACE" \/home\/claude\/viajes-prototipo/.test(yml), 'pruebas.yml: deja el repositorio donde lo buscan las pruebas de pantalla (/home/claude/viajes-prototipo)');
done();
