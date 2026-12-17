# v58.17 · A4 · La política de seguridad de contenido (CSP) y el cortafuego de marcos, en un navegador de verdad.
#  A. La página servida lleva la política que arma scripts/csp.mjs (y la de «referrer»).
#  B. La política FRENA lo que tiene que frenar —scripts, estilos, pedidos, imágenes, formularios, <base>, eval, marcos y workers de sitios que no están en la lista— y de esos
#     sitios no sale ningún pedido de la red. También deja pasar lo que la app necesita: cada sitio de la lista, data:, blob: y un worker armado con un blob (el del mapa).
#     Y deja a la vista el límite conocido: el código escrito en la propia página SÍ corre (la app dibuja con onclick="…"); eso lo frena escapar los textos (A3), no la política.
#  C. El mapa anda bajo la política con un estilo que tiene la forma del de OpenFreeMap (estilo, TileJSON, íconos, letras, teselas vectoriales y teselas raster, todo en
#     tiles.openfreemap.org): sin violaciones y sin errores. Las teselas son simuladas (la red de este entorno no llega a OpenFreeMap): que el mapa REAL ande bajo la política
#     hay que verlo en el iPhone una vez publicada la versión.
#  D. Dentro de otra página (un marco de otro sitio) la app no arranca: queda un aviso con un enlace que la abre sola, en una ventana nueva, y ahí sí anda.
#  E. Las esperas de las pruebas (wait_for_function) funcionan con la política puesta: Playwright, para esperar una condición escrita como texto, la evalúa dentro de la página y la
#     política (sin 'unsafe-eval') lo frena; tests/browser/h.py convierte toda condición en una función que sí se puede esperar. Se comprueba con cada forma que puede tener.
# tiempo-maximo: 600
import sys, json, re, struct, zlib, subprocess, threading, http.server, socketserver; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
REPO = '/home/claude/viajes-prototipo'
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:300]))
import os
SOLO = os.environ.get('T58_SOLO', 'ABCDE')   # solo para depurar: T58_SOLO=BD corre únicamente esas secciones
def sec(nombre, letra):
    def deco(fn):
        if letra not in SOLO: return
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:200])
    return deco

# ---- la política y los sitios, leídos del módulo que los arma (no copiados a mano)
_dump = subprocess.run(['node', '-e', "import('%s/scripts/csp.mjs').then(m => console.log(JSON.stringify({csp: m.construirCsp(), sitios: m.SITIOS})))" % REPO], capture_output=True, text=True).stdout
POLITICA = json.loads(_dump)
CSP, PEDIDOS, IMAGENES = POLITICA['csp'], POLITICA['sitios']['pedidos'], POLITICA['sitios']['imagenes']

def png(w, h, rgba=(214, 224, 232, 255)):
    """Un PNG liso de w×h (las teselas raster y los íconos simulados)."""
    raw = b''.join(b'\x00' + bytes(rgba) * w for _ in range(h))
    def trozo(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    return b'\x89PNG\r\n\x1a\n' + trozo(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)) + trozo(b'IDAT', zlib.compress(raw)) + trozo(b'IEND', b'')
PNG256, PNG8 = png(256, 256), png(8, 8)
CORS = {'access-control-allow-origin': '*'}
def vio(pg): return pg.evaluate('window.__cspv')

# ---- un OpenFreeMap simulado, con la forma del real (el estilo «liberty»: sprite, letras, una fuente vectorial por TileJSON y una fuente raster, todo en el mismo sitio)
HOST = 'https://tiles.openfreemap.org'
ESTILO = {'version': 8, 'name': 'Liberty (simulado)', 'sprite': HOST + '/sprites/ofm_f384/ofm', 'glyphs': HOST + '/fonts/{fontstack}/{range}.pbf',
    'sources': {'ne2_shaded': {'type': 'raster', 'tiles': [HOST + '/natural_earth/ne2sr/{z}/{x}/{y}.png'], 'tileSize': 256, 'maxzoom': 6},
                'openmaptiles': {'type': 'vector', 'url': HOST + '/planet'},
                'rotulo': {'type': 'geojson', 'data': {'type': 'FeatureCollection', 'features': [{'type': 'Feature', 'properties': {'n': 'Belanco'}, 'geometry': {'type': 'Point', 'coordinates': [12.4964, 41.9028]}}]}}},
    'layers': [{'id': 'fondo', 'type': 'background', 'paint': {'background-color': '#e8eef1'}},
               {'id': 'ne2', 'type': 'raster', 'source': 'ne2_shaded'},
               {'id': 'agua', 'type': 'fill', 'source': 'openmaptiles', 'source-layer': 'water', 'paint': {'fill-color': '#bcd'}},
               {'id': 'rotulo', 'type': 'symbol', 'source': 'rotulo', 'layout': {'text-field': ['get', 'n'], 'text-font': ['Noto Sans Regular'], 'text-size': 14}}]}
TILEJSON = {'tilejson': '3.0.0', 'tiles': [HOST + '/planet/20261214_190122_pt/{z}/{x}/{y}.pbf'], 'minzoom': 0, 'maxzoom': 14, 'bounds': [-180, -85.05, 180, 85.05]}
def servir_mapa(vistos):
    def h(r):
        ruta = r.request.url.split('tiles.openfreemap.org', 1)[1].split('?')[0]
        def dar(clave, cuerpo, tipo):
            vistos[clave] = vistos.get(clave, 0) + 1
            r.fulfill(status=200, content_type=tipo, headers=CORS, body=cuerpo)
        if ruta.startswith('/styles/'): dar('estilo', json.dumps(ESTILO), 'application/json')
        elif ruta == '/planet': dar('tilejson', json.dumps(TILEJSON), 'application/json')
        elif ruta.startswith('/planet/') and ruta.endswith('.pbf'): dar('teselas', b'', 'application/x-protobuf')
        elif ruta.startswith('/natural_earth/'): dar('raster', PNG256, 'image/png')
        elif ruta.startswith('/fonts/'): dar('letras', b'', 'application/x-protobuf')
        elif ruta.startswith('/sprites/') and ruta.endswith('.json'): dar('sprite_json', '{}', 'application/json')
        elif ruta.startswith('/sprites/') and ruta.endswith('.png'): dar('sprite_png', PNG8, 'image/png')
        else: vistos.setdefault('otros', []).append(ruta); r.fulfill(status=404, headers=CORS, body='no')
    return h

with sync_playwright() as p:
    b = browser(p)

    # ---------- A. la página lleva la política ----------
    @sec('A · la página lleva la política', 'A')
    def _():
        pg, errs = mk(b, 1280, 800, False)
        pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(600)
        metas = pg.evaluate("[...document.querySelectorAll('meta[http-equiv=\"Content-Security-Policy\"]')].map(m => m.content)")
        chk(len(metas) == 1 and metas[0] == CSP, 'A: la página lleva una sola política y es la que arma scripts/csp.mjs', metas)
        chk(pg.evaluate("(document.querySelector('meta[name=referrer]') || {}).content") == 'strict-origin-when-cross-origin', 'A: y la política de «referrer» (a otros sitios va solo el origen)')
        chk(pg.evaluate("window.top === window.self") and pg.evaluate("!!document.querySelector('#pbody')") and not pg.evaluate("/dentro de otra página/.test(document.body.innerText)"), 'A: abierta sola, la app se ve y el cortafuego no dice nada')
        chk(not errs and vio(pg) == [], 'A: el arranque no dispara ninguna violación ni error', (errs, vio(pg)))
        pg.context.close()

    # ---------- B. frena lo que tiene que frenar, deja pasar lo que la app necesita ----------
    @sec('B · la política frena y deja pasar', 'B')
    def _():
        pg, errs = mk(b, 1280, 800, False)
        llegaron = []   # los pedidos que SÍ salieron del navegador hacia estos sitios (un pedido frenado por la política nunca llega a la red)
        def alcanzo(r):
            llegaron.append(r.request.url)
            if re.search(r'\.(png|gif)(\?|$)', r.request.url): r.fulfill(status=200, content_type='image/png', headers=CORS, body=PNG8)
            else: r.fulfill(status=200, content_type='application/json', headers=CORS, body='{}')
        sitios_re = '|'.join(re.escape(h.split('//', 1)[1]) for h in sorted(set(PEDIDOS + IMAGENES)))
        pg.route(re.compile(r'^https?://(%s|sitio-ajeno\.test|[a-z.]+\.sitio-ajeno\.test|es\.wikipedia\.org|en\.wikipedia\.org\.sitio-ajeno\.test)(:\d+)?/' % sitios_re), alcanzo)
        pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900)

        def intento(codigo, espera=450):
            pg.evaluate('window.__cspv = []'); n0 = len(llegaron)
            r = pg.evaluate(codigo); pg.wait_for_timeout(espera)
            return r, vio(pg), llegaron[n0:]
        def frena(nombre, codigo, directivas, salida='frenado', espera=450, leer=None):
            r, v, sal = intento(codigo, espera)
            if leer: r = pg.evaluate(leer)
            chk(r == salida, f'B · frena: {nombre}', r)
            chk(any(d in directivas for d, _u in v), f'B · …y avisa la violación ({" / ".join(directivas)})', v)
            chk(not sal, f'B · …y no sale ningún pedido a ese sitio', sal)
        def pasa(nombre, codigo, esperado, espera=450):
            r, v, sal = intento(codigo, espera)
            chk(r == esperado and v == [], f'B · deja pasar: {nombre}', (r, v))
            return sal

        AJENO = 'https://sitio-ajeno.test'
        frena('un script de otro sitio', "() => new Promise(res => { const s = document.createElement('script'); s.src = '%s/robo.js'; s.onload = () => res('cargó'); s.onerror = () => res('frenado'); document.head.appendChild(s); })" % AJENO, ['script-src-elem', 'script-src'])
        frena('una hoja de estilo de otro sitio', "() => new Promise(res => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '%s/s.css'; l.onload = () => res('cargó'); l.onerror = () => res('frenado'); document.head.appendChild(l); })" % AJENO, ['style-src-elem', 'style-src'])
        frena('un pedido de datos a otro sitio (fetch)', "() => fetch('%s/robo?x=1').then(() => 'salió', () => 'frenado')" % AJENO, ['connect-src'])
        frena('…a un sitio parecido, con el nombre de la lista adelante', "() => fetch('https://en.wikipedia.org.sitio-ajeno.test/x').then(() => 'salió', () => 'frenado')", ['connect-src'])
        frena('…a otro idioma de Wikipedia (la lista nombra solo en.wikipedia.org)', "() => fetch('https://es.wikipedia.org/x').then(() => 'salió', () => 'frenado')", ['connect-src'])
        frena('…a un sitio de la lista pero sin candado (http://)', "() => fetch('http://en.wikipedia.org/x').then(() => 'salió', () => 'frenado')", ['connect-src'])
        frena('un pedido de datos al sitio de las fotos (solo puede mostrarlas)', "() => fetch('https://upload.wikimedia.org/x').then(() => 'salió', () => 'frenado')", ['connect-src'])
        frena('una imagen de otro sitio', "() => new Promise(res => { const i = new Image(); i.onload = () => res('cargó'); i.onerror = () => res('frenado'); i.src = '%s/p.png'; })" % AJENO, ['img-src'])
        frena('una imagen de un sitio que solo puede recibir pedidos de datos', "() => new Promise(res => { const i = new Image(); i.onload = () => res('cargó'); i.onerror = () => res('frenado'); i.src = 'https://api.maptiler.com/p.png'; })", ['img-src'])
        frena('un formulario que manda datos a otro sitio', "() => { const f = document.createElement('form'); f.method = 'post'; f.action = '%s/post'; document.body.appendChild(f); f.submit(); return 'frenado'; }" % AJENO, ['form-action'])
        chk(pg.evaluate("window.top === window.self && !!document.querySelector('#pbody') && location.href.startsWith('http://localhost:5240')"), 'B · …y la página sigue donde estaba')
        frena('un <base> que cambia a dónde van las direcciones relativas', "() => { const e = document.createElement('base'); e.href = '%s/'; document.head.appendChild(e); return document.baseURI.startsWith('http://localhost:5240') ? 'frenado' : 'cambió: ' + document.baseURI; }" % AJENO, ['base-uri'])
        pg.evaluate("document.querySelectorAll('base').forEach(e => e.remove())")
        # (una función que corre el propio DevTools puede usar eval aunque la política no lo deje: se prueba desde un script de la página, en otro turno)
        def desde_la_pagina(cuerpo): return "() => { window.__ev = 'pendiente'; const s = document.createElement('script'); s.textContent = %s; document.head.appendChild(s); return 'pendiente'; }" % json.dumps("setTimeout(() => { try { window.__ev = String(" + cuerpo + "); } catch (e) { window.__ev = 'frenado'; } }, 0)")
        frena('eval', desde_la_pagina("eval('1 + 1')"), ['script-src'], leer='window.__ev')
        frena('new Function', desde_la_pagina("new Function('return 1')()"), ['script-src'], leer='window.__ev')
        # (un marco bloqueado igual dispara «load» con una página de error: la señal es la violación y que no salga ningún pedido, no el evento)
        frena('un marco con la página de otro sitio', "() => { const f = document.createElement('iframe'); f.src = '%s/'; document.body.appendChild(f); return 'frenado'; }" % AJENO, ['frame-src', 'child-src'], espera=600)
        pg.evaluate("document.querySelectorAll('iframe').forEach(e => e.remove())")
        frena('un worker armado con data:', "() => { try { const w = new Worker('data:text/javascript,postMessage(1)'); return new Promise(res => { w.onmessage = () => res('cargó'); w.onerror = () => res('frenado'); setTimeout(() => res('frenado'), 1200); }); } catch (e) { return 'frenado'; } }", ['worker-src', 'child-src', 'script-src'], espera=300)

        # lo que la app necesita tiene que pasar
        for sitio in PEDIDOS:
            sal = pasa(f'pedirle datos a {sitio}', "() => fetch('%s/ok?i=1').then(r => r.status === 200 ? 'pasó' : 'estado ' + r.status, e => 'frenado: ' + e)" % sitio, 'pasó')
            chk(any(u.startswith(sitio + '/ok') for u in sal), f'B · …y el pedido a {sitio} sale de verdad', sal)
        for sitio in IMAGENES:
            sal = pasa(f'mostrar una imagen de {sitio}', "() => new Promise(res => { const i = new Image(); i.onload = () => res('pasó'); i.onerror = () => res('frenado'); i.src = '%s/i.png'; })" % sitio, 'pasó')
            chk(any(u.startswith(sitio + '/i.png') for u in sal), f'B · …y la imagen de {sitio} se pide de verdad', sal)
        pasa('una imagen data:', "() => new Promise(res => { const i = new Image(); i.onload = () => res('pasó'); i.onerror = () => res('frenado'); i.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; })", 'pasó')
        pasa('una imagen blob: (los adjuntos y el QR)', "() => new Promise(res => { const c = document.createElement('canvas'); c.width = c.height = 4; c.toBlob(bl => { const i = new Image(); i.onload = () => res('pasó'); i.onerror = () => res('frenado'); i.src = URL.createObjectURL(bl); }); })", 'pasó')
        pasa('un worker armado con un blob: (así trabaja el mapa)', "() => new Promise(res => { const w = new Worker(URL.createObjectURL(new Blob(['postMessage(7)'], { type: 'text/javascript' }))); w.onmessage = e => res(e.data === 7 ? 'pasó' : 'otro'); w.onerror = () => res('frenado'); setTimeout(() => res('sin respuesta'), 3000); })", 'pasó')
        pasa('una hoja de estilo propia', "() => new Promise(res => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'style.css?v=prueba'; l.onload = () => res('pasó'); l.onerror = () => res('frenado'); document.head.appendChild(l); })", 'pasó')
        # el límite que hay que conocer: el código escrito en la propia página corre (los onclick de la app lo necesitan)
        pasa('(límite conocido) un script en línea corre: lo que frena eso es escapar los textos (A3), no esta política', "() => { const s = document.createElement('script'); s.textContent = 'window.__enLinea = 1'; document.head.appendChild(s); return window.__enLinea === 1 ? 'pasó' : 'no corrió'; }", 'pasó')
        pasa('(límite conocido) un onclick="…" corre', "() => { const e = document.createElement('button'); e.setAttribute('onclick', 'window.__clic = 1'); document.body.appendChild(e); e.click(); return window.__clic === 1 ? 'pasó' : 'no corrió'; }", 'pasó')
        pg.context.close()

    # ---------- C. el mapa anda bajo la política ----------
    for W in (390, 1280):
        @sec(f'{W} · el mapa bajo la política', 'C')
        def _():
            mobile = W < 600
            pg, errs = mk(b, W, 844 if mobile else 800, mobile)
            vistos = {}
            pg.route('**/tiles.openfreemap.org/**', servir_mapa(vistos))
            setup(pg, 'roma'); pg.wait_for_timeout(3500)
            chk(pg.evaluate("!!document.querySelector('.maplibregl-canvas')"), f'{W} · C: el mapa se dibuja')
            for k, que in (('estilo', 'el estilo'), ('tilejson', 'el TileJSON de la fuente vectorial'), ('sprite_json', 'el índice de íconos'), ('sprite_png', 'la imagen de íconos'),
                           ('letras', 'las letras (glyphs)'), ('teselas', 'las teselas vectoriales (las pide el worker del mapa)'), ('raster', 'las teselas raster')):
                chk(vistos.get(k, 0) >= 1, f'{W} · C: se pidió {que} a tiles.openfreemap.org y la política lo dejó pasar', vistos)
            chk(not vistos.get('otros'), f'{W} · C: el mapa no pidió nada raro a ese sitio', vistos.get('otros'))
            chk(vio(pg) == [], f'{W} · C: ninguna violación de la política con el mapa andando', vio(pg))
            chk(not errs, f'{W} · C: sin errores de página ni de consola', errs[:4])
            # un recorrido corto por la app con el mapa andando: sin violaciones
            for pestana in ('trip', 'tickets', 'settings', 'home'):
                pg.evaluate("t => App.tab(t)", pestana); pg.wait_for_timeout(450)
            chk(vio(pg) == [] and not errs, f'{W} · C: …tampoco al pasar por Mi viaje, Entradas, Ajustes e Inicio', (vio(pg), errs[:3]))
            pg.context.close()

    # ---------- D. dentro de otra página, la app no arranca ----------
    def marco_de_afuera():
        pg, errs = mk(b, 1280, 800, False)
        pedidos = []
        pg.on('request', lambda r: pedidos.append(r.url))
        pg.goto('http://localhost:5249/'); pg.wait_for_timeout(2500)
        hijos = [f for f in pg.frames if f != pg.main_frame]
        chk(len(hijos) == 1 and hijos[0].url.startswith('http://localhost:5240'), 'D: la página de afuera trae a Belanco en un marco', [f.url for f in pg.frames])
        fr = hijos[0]
        chk(fr.evaluate("window.top !== window.self"), 'D: (control) desde el marco, la ventana de arriba es otra')
        chk(fr.evaluate("!document.querySelector('#pbody') && !document.querySelector('.maplibregl-canvas')"), 'D: dentro del marco la app NO se dibuja')
        chk(fr.evaluate("!document.querySelector('#splash') && document.body.children.length === 2 && document.documentElement.children.length === 1"), 'D: …ni siquiera se armó el resto de la página (se frenó la carga: no hay pantalla de inicio, solo el aviso)', fr.evaluate('document.documentElement.outerHTML.length'))
        chk('Por seguridad, Belanco no se muestra dentro de otra página.' in fr.evaluate("document.body.innerText"), 'D: …y se lee por qué', fr.evaluate("document.body.innerText"))
        enlace = fr.evaluate("(() => { const a = document.querySelector('a'); return a ? [a.href, a.target, a.rel, a.textContent] : null; })()")
        chk(enlace and enlace[0] == 'http://localhost:5240/' and enlace[1] == '_blank' and 'noopener' in enlace[2] and enlace[3] == 'Abrir Belanco en una ventana nueva', 'D: …con un enlace que abre Belanco en una ventana nueva', enlace)
        chk(not [u for u in pedidos if '/app.js' in u or '/style.css' in u], 'D: la app ni siquiera se descargó (se frenó la carga antes del código)', [u for u in pedidos if '/app.js' in u or '/style.css' in u])
        chk(pg.evaluate("document.title") == 'marco' and pg.url.startswith('http://localhost:5249'), 'D: la página de afuera sigue donde estaba (el cortafuego no la redirige)', pg.url)
        with pg.context.expect_page() as nueva:
            fr.click('a', force=True)   # force: la espera de «estable» de Playwright pide cuadros de animación que un marco frenado no da; el clic es de verdad
        pn = nueva.value; pn.wait_for_load_state()
        try: pn.wait_for_selector('#pbody', timeout=8000)
        except Exception: pass
        chk(pn.url.startswith('http://localhost:5240') and pn.evaluate("window.top === window.self && !!document.querySelector('#pbody')"), 'D: el enlace abre Belanco solo, en una ventana nueva, y ahí sí anda', pn.url)
        chk(pn.evaluate("window.opener === null"), 'D: …sin darle a esa ventana acceso a la de afuera (noopener)')
        pg.context.close()

    @sec('D · cortafuego de marcos', 'D')
    def _():
        # La página de afuera: un servidor de verdad en otro puerto de localhost (otro ORIGEN, pero del mismo «barrio»: una página con un nombre público no puede abrir localhost
        # —protección de red local de Chrome— y una respuesta inventada con route.fulfill cuenta como pública).
        PAGINA = b'<!doctype html><title>marco</title><iframe id="f" src="http://localhost:5240/" style="width:390px;height:700px;border:0"></iframe>'
        class Marco(http.server.BaseHTTPRequestHandler):
            def log_message(self, *a): pass
            def do_GET(self):
                self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(PAGINA))); self.end_headers(); self.wfile.write(PAGINA)
        class Serv(socketserver.ThreadingMixIn, http.server.HTTPServer): daemon_threads = True; allow_reuse_address = True
        srv = Serv(('127.0.0.1', 5249), Marco); threading.Thread(target=srv.serve_forever, daemon=True).start()
        try: marco_de_afuera()
        finally: srv.shutdown(); srv.server_close()

    # ---------- E. las esperas de las pruebas con la política puesta ----------
    @sec('E · las esperas de las pruebas con la política puesta', 'E')
    def _():
        pg, errs = mk(b, 1280, 800, False)
        pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody')
        formas = [('un texto suelto', "window.__listo === true"), ('un texto con «;» al final', "window.__listo === true;"), ('una función flecha', "() => window.__listo === true"),
                  ('una función entre paréntesis', "(() => window.__listo === true)"), ('una flecha con una llamada entre sus parámetros', "(a = Math.abs(1)) => window.__listo === true"),
                  ('una función con «function»', "function () { return window.__listo === true; }")]
        for nombre, cond in formas:
            pg.evaluate("window.__listo = false; setTimeout(() => { window.__listo = true; }, 500)")
            try: pg.wait_for_function(cond, timeout=6000); ok, por = pg.evaluate("window.__listo === true"), None
            except Exception as e: ok, por = False, str(e).strip().splitlines()[0][:160]
            chk(ok, f'E: una espera escrita como {nombre} espera de verdad hasta que se cumple', por)
        chk(vio(pg) == [] and not errs, 'E: …y ninguna espera dispara una violación de la política ni un error de la página', (vio(pg), errs[:2]))
        pg.context.close()

    b.close()
