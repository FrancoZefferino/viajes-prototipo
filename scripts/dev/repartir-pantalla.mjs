// v58.66 · Reparte las pruebas de pantalla (tests/browser/t*.py) en N partes parejas, para correrlas a la vez en varias máquinas de GitHub
// (flujo «Pruebas de la rama», trabajo «pantalla», solo a pedido). No cambia qué se prueba: cada prueba cae en una sola parte y entre todas
// las partes están todas.
//   node scripts/dev/repartir-pantalla.mjs <parte> <de>   → los nombres de esa parte, separados por comas (lo que recibe verificar.sh --solo=)
// El peso de cada prueba es su «# tiempo-maximo:» si lo declara (las largas lo declaran) o 300 s. Se reparte siempre igual: de la más pesada
// a la más liviana, cada una a la parte que menos lleva; a igual peso, por nombre.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export function repartir(pruebas, de) {
  const partes = Array.from({ length: de }, () => ({ peso: 0, nombres: [] }));
  for (const p of [...pruebas].sort((a, b) => b.peso - a.peso || a.nombre.localeCompare(b.nombre))) {
    const menor = partes.reduce((m, x) => (x.peso < m.peso ? x : m), partes[0]);
    menor.peso += p.peso; menor.nombres.push(p.nombre);
  }
  return partes.map(x => x.nombres.sort());
}
export function pruebasDePantalla(dir) {
  return readdirSync(dir).filter(f => /^t[0-9].*\.py$/.test(f) && f !== 't25_tpl.py').map(f => {
    const m = /^# *tiempo-maximo: *([0-9]+)/m.exec(readFileSync(path.join(dir, f), 'utf8'));
    return { nombre: f.replace(/\.py$/, ''), peso: m ? +m[1] : 300 };
  });
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const parte = +process.argv[2], de = +process.argv[3];
  if (!(Number.isInteger(de) && de >= 1 && Number.isInteger(parte) && parte >= 1 && parte <= de)) { console.error('uso: repartir-pantalla.mjs <parte> <de>'); process.exit(2); }
  const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  console.log(repartir(pruebasDePantalla(path.join(raiz, 'tests/browser')), de)[parte - 1].join(','));
}
