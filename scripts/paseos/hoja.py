#!/usr/bin/env python3
# v58.21 · La hoja de los paseos a pie: cada paseo generado dibujado sobre el mapa real (el mismo de la app), con su texto, sus números,
# sus fuentes y sus avisos. Es para mirar los paseos antes de publicarlos: lo que no convence se corrige en la definición o se saca.
#
# Uso:  python3 scripts/paseos/hoja.py --salida <carpeta> [--paseos src/data/paseos] [--controles scripts/paseos/controles] [ciudad …]
#   deja en <carpeta>: una imagen por paseo (<id>.jpg), hoja.html (todo junto, con las imágenes adentro) y hoja.pdf.
#   sin ciudades: todas las que tienen archivo de paseos.
# Necesita internet para el mapa de fondo (tiles.openfreemap.org) y el paquete de MapLibre que usan las pruebas (/tmp/mlpkg; lo deja
# scripts/dev/preparar-entorno.sh). No escribe nada en el repositorio: la hoja es un documento de trabajo, nunca va a docs/.
import base64, html, json, os, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parents[2]
ML = Path('/tmp/mlpkg/package/dist')
ESTILO = 'https://tiles.openfreemap.org/styles/liberty'
ANCHO, ALTO = 720, 500

def nodo(codigo):
    r = subprocess.run(['node', '--input-type=module', '-e', codigo], cwd=RAIZ, capture_output=True, text=True)
    if r.returncode != 0: sys.exit('node falló: ' + r.stderr[:600])
    return json.loads(r.stdout)

def leer_ciudad(dir_paseos, ciudad):
    f = Path(dir_paseos).resolve() / (ciudad + '.js')
    return nodo(f"const m = await import({json.dumps(f.as_uri())}); console.log(JSON.stringify(m.PASEOS));")

def nombres_ciudades():
    return nodo("const m = await import('./src/data/cities.js'); console.log(JSON.stringify(Object.fromEntries(m.CITIES.map(c => [c.id, c.name]))));")

PAGINA = """<!doctype html><html><head><meta charset="utf-8"><style>%(css)s
html,body{margin:0;background:#fff} #map{width:%(w)dpx;height:%(h)dpx}</style></head><body><div id="map"></div>
<script>%(js)s</script><script>
const map = new maplibregl.Map({ container: 'map', style: %(estilo)s, center: [0, 0], zoom: 1, interactive: false, attributionControl: false, fadeDuration: 0, preserveDrawingBuffer: true });
window.__cargado = false; window.__listo = false; window.__errores = [];
map.on('error', e => window.__errores.push(String((e && e.error && e.error.message) || e)));
map.on('load', () => {
  const vacio = { type: 'FeatureCollection', features: [] };
  for (const s of ['linea', 'anclas', 'lugares', 'puntas']) map.addSource(s, { type: 'geojson', data: vacio });
  map.addLayer({ id: 'linea-borde', type: 'line', source: 'linea', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffffff', 'line-width': 9 } });
  map.addLayer({ id: 'linea', type: 'line', source: 'linea', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#1d4ed8', 'line-width': 5 } });
  map.addLayer({ id: 'anclas', type: 'circle', source: 'anclas', paint: { 'circle-radius': 4, 'circle-color': '#ffffff', 'circle-stroke-color': '#1d4ed8', 'circle-stroke-width': 2 } });
  map.addLayer({ id: 'lugares', type: 'circle', source: 'lugares', paint: { 'circle-radius': 10, 'circle-color': '#f59e0b', 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 2 } });
  map.addLayer({ id: 'lugares-n', type: 'symbol', source: 'lugares', layout: { 'text-field': ['get', 'n'], 'text-size': 12, 'text-font': ['Noto Sans Bold'], 'text-allow-overlap': true, 'text-ignore-placement': true }, paint: { 'text-color': '#111827' } });
  map.addLayer({ id: 'puntas', type: 'circle', source: 'puntas', paint: { 'circle-radius': 12, 'circle-color': ['get', 'color'], 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 3 } });
  map.addLayer({ id: 'puntas-n', type: 'symbol', source: 'puntas', layout: { 'text-field': ['get', 'n'], 'text-size': 13, 'text-font': ['Noto Sans Bold'], 'text-allow-overlap': true, 'text-ignore-placement': true }, paint: { 'text-color': '#ffffff' } });
  window.__cargado = true;
});
// traza: [[lat, lng], …] · anclas y lugares: [{ lat, lng, n? }]
window.mostrar = (traza, anclas, lugares) => {
  window.__listo = false;
  const ll = p => [p[1], p[0]], pt = (p, props) => ({ type: 'Feature', properties: props || {}, geometry: { type: 'Point', coordinates: [p.lng, p.lat] } });
  map.getSource('linea').setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: traza.map(ll) } });
  map.getSource('anclas').setData({ type: 'FeatureCollection', features: anclas.map(a => pt(a)) });
  map.getSource('lugares').setData({ type: 'FeatureCollection', features: lugares.map(a => pt(a, { n: String(a.n) })) });
  const a = traza[0], b = traza[traza.length - 1];
  map.getSource('puntas').setData({ type: 'FeatureCollection', features: [pt({ lat: a[0], lng: a[1] }, { n: 'A', color: '#15803d' }), pt({ lat: b[0], lng: b[1] }, { n: 'B', color: '#b91c1c' })] });
  const caja = new maplibregl.LngLatBounds();
  for (const p of traza) caja.extend(ll(p));
  for (const l of lugares) caja.extend([l.lng, l.lat]);
  map.fitBounds(caja, { padding: 55, maxZoom: 16.6, animate: false });
  map.once('idle', () => { window.__listo = true; });
};
</script></body></html>"""

CSS_HOJA = """
body{font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;margin:0;padding:18px;background:#fff;font-size:15px;line-height:1.45}
h1{font-size:24px;margin:0 0 4px} h2{font-size:21px;margin:30px 0 6px;padding-top:10px;border-top:3px solid #1d4ed8} h3{font-size:17px;margin:0 0 2px}
.nota{color:#4b5563;font-size:13px} .paseo{margin:16px 0 26px;page-break-inside:avoid;break-inside:avoid} .paseo img{width:100%;max-width:720px;border:1px solid #d1d5db;border-radius:8px;display:block;margin:8px 0 4px}
.num{font-weight:600} .tip{background:#eff6ff;border-left:4px solid #1d4ed8;padding:6px 10px;margin:6px 0;border-radius:4px}
.aviso{background:#fef3c7;border-left:4px solid #d97706;padding:6px 10px;margin:6px 0;border-radius:4px} .ok{color:#15803d}
ol{margin:4px 0 0 20px;padding:0} li{margin:1px 0} .id{font-family:ui-monospace,Menlo,monospace;font-size:12px;color:#6b7280}
.a{display:inline-block;width:18px;height:18px;line-height:18px;border-radius:50%;color:#fff;text-align:center;font-size:11px;font-weight:700}
"""

def main():
    args = sys.argv[1:]
    op = {'--paseos': str(RAIZ / 'src/data/paseos'), '--controles': str(RAIZ / 'scripts/paseos/controles'), '--salida': None}
    ciudades = []
    i = 0
    while i < len(args):
        if args[i] in op: op[args[i]] = args[i + 1]; i += 2
        elif args[i].startswith('--'): sys.exit('no entiendo «%s»' % args[i])
        else: ciudades.append(args[i]); i += 1
    if not op['--salida']: sys.exit('uso: python3 scripts/paseos/hoja.py --salida <carpeta> [--paseos <dir>] [--controles <dir>] [ciudad …]')
    salida = Path(op['--salida']); salida.mkdir(parents=True, exist_ok=True)
    if not ciudades: ciudades = sorted(p.stem for p in Path(op['--paseos']).glob('*.js'))
    nombres = nombres_ciudades()
    datos = []
    for c in ciudades:
        paseos = leer_ciudad(op['--paseos'], c)
        fc = Path(op['--controles']) / (c + '.json')
        ctrl = json.loads(fc.read_text(encoding='utf-8')) if fc.exists() else {'paseos': {}, 'descartados': {}}
        datos.append((c, paseos, ctrl))

    pagina = PAGINA % {'css': (ML / 'maplibre-gl.css').read_text(encoding='utf-8'), 'js': (ML / 'maplibre-gl.js').read_text(encoding='utf-8'), 'w': ANCHO, 'h': ALTO, 'estilo': json.dumps(ESTILO)}
    partes, total, dudosos = [], 0, 0
    with sync_playwright() as p:
        proxy = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
                              proxy={'server': proxy} if proxy else None)
        ctx = b.new_context(viewport={'width': ANCHO, 'height': ALTO}, device_scale_factor=2)
        pg = ctx.new_page()
        pg.set_content(pagina)
        pg.wait_for_function('() => window.__cargado === true', timeout=90000)
        for c, paseos, ctrl in datos:
            partes.append('<h2>%s</h2>' % html.escape(nombres.get(c, c)))
            if not paseos: partes.append('<p class="nota">Sin paseos generados.</p>')
            for w in paseos:
                reg = ctrl['paseos'].get(w['id'], {})
                lugares = [{'lat': x['lat'], 'lng': x['lng'], 'n': k + 1, 'nombre': x['nombre'], 'd': x.get('distM')} for k, x in enumerate(reg.get('nombrados', []))]
                anclas = [{'lat': x['lat'], 'lng': x['lng']} for x in reg.get('anclas', [])]
                pg.evaluate('([t, a, l]) => window.mostrar(t, a, l)', [w['traza'], anclas, lugares])
                pg.wait_for_function('() => window.__listo === true', timeout=90000)
                pg.wait_for_timeout(400)
                img = salida / (w['id'] + '.jpg')
                pg.locator('#map').screenshot(path=str(img), type='jpeg', quality=80)
                total += 1
                avisos = reg.get('avisos', [])
                if avisos: dudosos += 1
                h, m = divmod(w['visit'], 60)
                dur = ('%d h %02d' % (h, m)) if h else ('%d min' % m)
                partes.append('<div class="paseo"><h3>%s</h3><div class="id">%s</div>' % (html.escape(w['name']), html.escape(w['id'])))
                partes.append('<div><span class="a" style="background:#15803d">A</span> %s &nbsp;→&nbsp; <span class="a" style="background:#b91c1c">B</span> %s</div>' % (html.escape(w['desde']), html.escape(w['hasta'])))
                partes.append('<div class="num">%s km · %s (estimado)%s</div>' % (str(w['km']).replace('.', ','), dur, ' · sentido recomendado: de A a B' if w.get('dir') == 'rec' else ' · sin sentido recomendado'))
                partes.append('<img src="data:image/jpeg;base64,%s" alt="mapa">' % base64.b64encode(img.read_bytes()).decode('ascii'))
                partes.append('<div class="nota">Mapa: OpenFreeMap · © OpenMapTiles · datos de OpenStreetMap. Línea azul: el recorrido guardado. Puntos blancos: por dónde se le pidió pasar.</div>')
                partes.append('<p>%s</p><div class="tip"><b>Consejo:</b> %s</div>' % (html.escape(w['desc']), html.escape(w['tip'])))
                if lugares:
                    partes.append('<div class="nota">Lugares que nombra el texto (número naranja en el mapa) y a cuánto quedan del recorrido:</div><ol>')
                    for l in lugares: partes.append('<li>%s — %s m</li>' % (html.escape(l['nombre']), ('%d' % round(l['d'])) if l['d'] is not None else '?'))
                    partes.append('</ol>')
                refs = w.get('fuentes') or []
                partes.append('<div class="nota">Recorrido trazado sobre OpenStreetMap.%s</div>' % ((' Referencia%s: %s.' % ('s' if len(refs) > 1 else '', ', '.join(refs))) if refs else ''))
                if avisos: partes.append('<div class="aviso"><b>Dudoso</b> (pasó los controles con aviso): %s</div>' % html.escape(' · '.join(avisos)))
                else: partes.append('<div class="ok">Pasó todos los controles automáticos sin avisos.</div>')
                partes.append('</div>')
            for pid, fallas in (ctrl.get('descartados') or {}).items():
                partes.append('<div class="paseo aviso"><b>Descartado</b> <span class="id">%s</span>: %s</div>' % (html.escape(pid), html.escape(' | '.join(fallas))))
        errores = pg.evaluate('() => window.__errores')
        cab = ('<h1>Paseos a pie nuevos</h1><p class="nota">%d paseos en %d ciudades · %d con aviso («dudoso»). Cada uno está dibujado sobre el mapa real, con el recorrido tal como queda guardado. '
               'Los kilómetros salen del recorrido; los minutos son una estimación.</p>') % (total, len(datos), dudosos)
        doc = '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Paseos a pie nuevos</title><style>%s</style></head><body>%s%s</body></html>' % (CSS_HOJA, cab, ''.join(partes))
        (salida / 'hoja.html').write_text(doc, encoding='utf-8')
        pg2 = ctx.new_page()
        pg2.set_content(doc)
        pg2.wait_for_timeout(600)
        pg2.pdf(path=str(salida / 'hoja.pdf'), format='A4', margin={'top': '12mm', 'bottom': '12mm', 'left': '10mm', 'right': '10mm'}, print_background=True)
        b.close()
    print('hoja: %d paseos (%d dudosos) en %d ciudades → %s' % (total, dudosos, len(datos), salida))
    if errores: print('errores del mapa (%d): %s' % (len(errores), ' | '.join(errores[:4])[:500]))

if __name__ == '__main__':
    main()
