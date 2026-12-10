// Genera la versión estática en /docs (la que publica GitHub Pages).
// Uso:  npm run build:docs
// Junta todo el código en un solo archivo (docs/app.js) y deja MapLibre cargándose desde un CDN.
import { build } from 'esbuild';
import fs from 'node:fs';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const out = root + 'docs/';
fs.mkdirSync(out, { recursive: true });

// 'maplibre-gl' pasa a ser el MapLibre global que carga el <script> del CDN
const shim = 'export default window.maplibregl;';
const noCss = {
  name: 'sin-css-ni-maplibre',
  setup(b) {
    b.onResolve({ filter: /\.css$/ }, a => ({ path: a.path, namespace: 'vacio' }));
    b.onLoad({ filter: /.*/, namespace: 'vacio' }, () => ({ contents: '', loader: 'js' }));
    b.onResolve({ filter: /^maplibre-gl$/ }, () => ({ path: 'maplibre', namespace: 'shim' }));
    b.onLoad({ filter: /.*/, namespace: 'shim' }, () => ({ contents: shim, loader: 'js' }));
  },
};

await build({
  entryPoints: [root + 'src/main.js'],
  bundle: true, minify: true, format: 'iife', target: 'es2019',
  outfile: out + 'app.js', plugins: [noCss],
});
fs.copyFileSync(root + 'src/style.css', out + 'style.css');
fs.writeFileSync(out + '.nojekyll', '');
// tipografía autoalojada (Plus Jakarta Sans)
fs.cpSync(root + 'src/fonts', out + 'fonts', { recursive: true });
// imágenes (logo e íconos) de /public
const pub = root + 'public/';
if (fs.existsSync(pub)) fs.cpSync(pub, out, { recursive: true });   // incluye /splash (imágenes de arranque del iPhone)
console.log('Listo: docs/app.js + docs/style.css  (index.html de docs se mantiene)');
