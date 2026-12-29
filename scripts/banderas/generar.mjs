// v58.62 · Banderas rectas (pedido de Franco del 29/12/2026: «recta siempre la bandera»).
// Hasta la v58.61 las banderas eran emoji: en el iPhone se ven onduladas y en Windows salen como dos letras.
// Acá se arma src/data/banderas.js con el dibujo de cada bandera (SVG de 3 de ancho por 2 de alto), para dibujarlas dentro de la app, sin pedir nada a internet.
//
// Uso:  node scripts/banderas/generar.mjs            escribe src/data/banderas.js
//       node scripts/banderas/generar.mjs --control  no escribe: sale con error si el archivo no coincide con lo que saldría (lo usa tests/unit/crear-viaje.test.mjs)
//
// De dónde salen: scripts/banderas/svg/<código>.svg, copiados sin tocar del paquete «country-flag-icons» 1.6.21, carpeta 3x2 (licencia MIT, en LICENCIA-country-flag-icons.txt).
// Para sumar un país: copiar su archivo 3x2/<CÓDIGO>.svg de ese paquete a scripts/banderas/svg/<código>.svg (en minúscula) y correr este script.
// No se dibuja ni se retoca ninguna bandera a mano (lo único que cambia el script está dicho en leerBandera).
import fs from 'node:fs';

const raiz = new URL('../..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const DIR = raiz + 'scripts/banderas/svg/', SALIDA = raiz + 'src/data/banderas.js';

export function leerBandera(svg, cc) {
  const m = /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="([0-9. ]+)">([\s\S]*)<\/svg>\s*$/.exec(svg);
  if (!m) throw new Error(`${cc}: el archivo no tiene la forma esperada (<svg xmlns viewBox>…</svg>)`);
  const [, caja, crudo] = m, [x, y, w, h] = caja.split(' ').map(Number);
  const dibujo = crudo.replace(/\sclass="[\w -]*"/g, '');   // un «class» suelto (lo trae la de Letonia) no dibuja nada en el archivo original y dentro de la app podría agarrar un estilo ajeno: se saca
  if (x !== 0 || y !== 0 || !(w > 0) || !(h > 0) || Math.abs(w / h - 1.5) > 0.01) throw new Error(`${cc}: la bandera no es de 3 por 2 (viewBox «${caja}»)`);
  // Solo figuras con color liso: nada que cargue otra cosa, corra código o pueda chocar entre banderas (id, estilos, referencias)
  const raro = /<(?!\/?(?:path|g|circle|rect|polygon|ellipse)\b)|\b(?:id|style|class|href|on[a-z]+)\s*=|url\(|<!--|&/i.exec(dibujo);
  if (raro) throw new Error(`${cc}: el dibujo trae algo que no se acepta («${raro[0]}»)`);
  return [caja, dibujo];
}

export function generar() {
  const codigos = fs.readdirSync(DIR).filter(f => /^[a-z]{2}\.svg$/.test(f)).map(f => f.slice(0, 2)).sort();
  const filas = codigos.map(cc => { const [caja, dibujo] = leerBandera(fs.readFileSync(DIR + cc + '.svg', 'utf8'), cc); return `  ${cc}: [${JSON.stringify(caja)}, ${JSON.stringify(dibujo)}],`; });
  return `// GENERADO por scripts/banderas/generar.mjs: no editar a mano (para sumar un país, ver ese archivo).
// El dibujo de cada bandera, de 3 de ancho por 2 de alto: código de país → [viewBox, figuras]. Dibujos de «country-flag-icons» 1.6.21 (licencia MIT, scripts/banderas/LICENCIA-country-flag-icons.txt).
export const BANDERAS = {
${filas.join('\n')}
};
`;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  const texto = generar();
  if (process.argv.includes('--control')) {
    const actual = fs.existsSync(SALIDA) ? fs.readFileSync(SALIDA, 'utf8') : '';
    if (actual !== texto) { console.error('src/data/banderas.js no coincide con scripts/banderas/svg: corré node scripts/banderas/generar.mjs'); process.exit(1); }
    console.log('banderas.js al día');
  } else { fs.writeFileSync(SALIDA, texto); console.log(`Listo: src/data/banderas.js (${(texto.match(/^  [a-z]{2}: /gm) || []).length} banderas, ${texto.length} caracteres)`); }
}
