// Genera la versión estática en /docs (la que publica GitHub Pages).
// Uso:  npm run build:docs
// Junta todo el código en un solo archivo (docs/app.js). MapLibre va guardado dentro de la app (public/vendor → docs/vendor), sin CDN.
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
// Uso sin conexión: el service worker lleva la lista de archivos de esta versión y su número (así cada versión nueva lo actualiza)
{
  const html = fs.readFileSync(out + 'index.html', 'utf8');
  const version = (/APP_VERSION\s*=\s*'([^']+)'/.exec(fs.readFileSync(root + 'src/version.js', 'utf8')) || [])[1] || '0';
  // la página tiene que apuntar al código de ESTA versión: si no, el service worker nunca podría guardar una versión coherente
  if (!html.includes('app.js?v=' + version) || !html.includes('style.css?v=' + version)) throw new Error('docs/index.html no apunta a app.js?v=' + version + ' / style.css?v=' + version);
  const own = new Set(['./', 'index.html', 'logo-96.png', 'logo-192.png', 'logo-512.jpg']);   // lo que la app usa pero index.html no nombra (menú y bienvenida)
  const cdn = new Set();
  for (const m of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
    const u = m[1];
    if (/^https:\/\/unpkg\.com\//.test(u)) cdn.add(u);
    else if (!/^(https?:|data:|mailto:)/.test(u) && !/^splash\//.test(u)) own.add(u);
  }
  for (const d of ['fonts', 'legal']) for (const f of fs.readdirSync(out + d)) if (!/\.txt$/.test(f)) own.add(d + '/' + f);
  const sw = fs.readFileSync(out + 'sw.js', 'utf8').replace("'__VERSION__'", JSON.stringify(version)).replace('= __FILES__;', '= ' + JSON.stringify([...own], null, 1) + ';').replace('= __CDN__;', '= ' + JSON.stringify([...cdn], null, 1) + ';');
  fs.writeFileSync(out + 'sw.js', sw);
  console.log(`Sin conexión: v${version}, ${own.size} archivos propios y ${cdn.size} de afuera`);
}
console.log('Listo: docs/app.js + docs/style.css  (index.html de docs se mantiene)');
