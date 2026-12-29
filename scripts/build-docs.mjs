// Genera la versión estática en /docs (la que publica GitHub Pages).
// Uso:  npm run build:docs
// Junta todo el código en un solo archivo (docs/app.js). MapLibre va guardado dentro de la app (public/vendor → docs/vendor), sin CDN.
import { build } from 'esbuild';
import fs from 'node:fs';
import { buildCityFiles } from './ciudades-build.mjs';
import { rawOf, readyIds } from './ciudades-fuente.mjs';
import { aplicarBloque } from './csp.mjs';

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

// v58.8: cada ciudad es un archivo aparte (docs/ciudades/<id>.<huella>.js); el paquete solo lleva la lista (nombre de archivo por ciudad)
const { manifest, lugares } = await buildCityFiles(out + 'ciudades');   // v58.15: «lugares» (id → cantidad) va al paquete para los globos del mapa, sin bajar las ciudades
await build({
  entryPoints: [root + 'src/boot.js'],
  bundle: true, minify: true, format: 'iife', target: 'es2019',
  outfile: out + 'app.js', plugins: [noCss],
  define: { __CIUDADES__: JSON.stringify(manifest), __LUGARES__: JSON.stringify(lugares) },
});
// Controles del armado: si algo de esto falla, no se publica un paquete roto o con los datos otra vez adentro
{
  const MAX_APP_BYTES = 900000;   // v58.7: 1.423.918 (con las 63 ciudades adentro). Si vuelve a pasar de acá, alguien metió datos de ciudades en el paquete.
  const app = fs.readFileSync(out + 'app.js', 'utf8');
  const ids = readyIds();
  const sinArchivo = ids.filter(id => !manifest[id] || !fs.existsSync(out + 'ciudades/' + manifest[id]) || !app.includes(manifest[id]));
  if (sinArchivo.length) throw new Error('Ciudades sin archivo o fuera del manifiesto de app.js: ' + sinArchivo.join(', '));
  const adentro = [];
  for (const id of ids) {   // la descripción de los primeros lugares de cada ciudad es texto único: si está en app.js, los datos volvieron a entrar al paquete
    const raw = await rawOf(id);
    for (const l of [...raw.mano, ...raw.gen.map(r => ({ desc: r[11] }))].slice(0, 2)) if (l.desc && l.desc.length >= 40 && app.includes(l.desc.slice(0, 40))) adentro.push(id);
  }
  if (adentro.length) throw new Error('Datos de ciudades dentro de app.js: ' + [...new Set(adentro)].join(', '));
  if (app.length > MAX_APP_BYTES) throw new Error(`app.js pesa ${app.length} bytes (tope ${MAX_APP_BYTES}): los datos de las ciudades tienen que ir en docs/ciudades/`);
  const kb = Object.values(fs.readdirSync(out + 'ciudades')).reduce((a, f) => a + fs.statSync(out + 'ciudades/' + f).size, 0);
  console.log(`Ciudades: ${ids.length} archivos (${Math.round(kb / 1024)} KB en total) · app.js ${Math.round(app.length / 1024)} KB`);
}
fs.copyFileSync(root + 'src/style.css', out + 'style.css');
fs.writeFileSync(out + '.nojekyll', '');
// tipografía autoalojada (Plus Jakarta Sans)
fs.cpSync(root + 'src/fonts', out + 'fonts', { recursive: true });
// imágenes (logo e íconos) de /public
const pub = root + 'public/';
if (fs.existsSync(pub)) fs.cpSync(pub, out, { recursive: true });   // incluye /splash (imágenes de arranque del iPhone)
// Uso sin conexión: el service worker lleva la lista de archivos de esta versión y su número (así cada versión nueva lo actualiza)
{
  // v58.17 (A4): la política de seguridad, el «referrer» y el cortafuego de marcos quedan en docs/index.html (los arma scripts/csp.mjs). Se escribe solo si cambia algo.
  const actual = fs.readFileSync(out + 'index.html', 'utf8'), html = aplicarBloque(actual);
  if (html !== actual) fs.writeFileSync(out + 'index.html', html);
  const version =(/APP_VERSION\s*=\s*'([^']+)'/.exec(fs.readFileSync(root + 'src/version.js', 'utf8')) || [])[1] || '0';
  // la página tiene que apuntar al código de ESTA versión: si no, el service worker nunca podría guardar una versión coherente
  if (!html.includes('app.js?v=' + version) || !html.includes('style.css?v=' + version)) throw new Error('docs/index.html no apunta a app.js?v=' + version + ' / style.css?v=' + version);
  const own = new Set(['./', 'index.html', 'logo-96.png', 'logo-192.png', 'logo-512.jpg', 'inicio-coliseo.webp']);   // lo que la app usa pero index.html no nombra (menú, bienvenida y, desde la v58.62, la foto de Inicio sin viaje)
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
