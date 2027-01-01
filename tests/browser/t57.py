# v58.17 · A3 · Lo que viene de los datos (nombre, descripción, consejo y medio de llegada de un lugar) se escapa al mostrarlo: en la lista de lugares, en la ficha
# y en la lista de «Registrar una entrada». Para verlo se pide el archivo de datos de Roma con el Coliseo y Pompeya cambiados: nombre, descripción, consejo y
# medio de llegada con marcas HTML y un «&». Si no se escapara, aparecería un elemento <img> y se ejecutaría su onerror (window.__xss). El «&» tiene que verse
# tal cual, y los lugares propios (cuya nota se guardaba ya escapada) tienen que seguir viéndose bien, sin «&amp;» ni «<br>» a la vista.
# Después de la primera revisión independiente se sumaron: el resumen de todos los días, la fila de traslado (medio de llegada), la lista de excursiones del asistente, un barrido
# de las pantallas con TODOS los textos de Roma cambiados (si alguna dibuja uno sin escapar aparece un <img src="x">) y las direcciones de las fotos, que vienen de Wikipedia
# y se armaban dentro del HTML (src="…") y dentro de un onerror en línea (this.src='…').
import sys, json, re, glob; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
REPO = '/home/claude/viajes-prototipo'
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:300]))
def sec(nombre):
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:200])
    return deco
def S(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))

NOMBRE = '<img src=x onerror=window.__xss=1>Coliseo & Co'
DESC = '<img src=x onerror=window.__xss=2>Anfiteatro & más'
TIP = '<img src=x onerror=window.__xss=3>Reservá & comprá'
ACCESO = '<img src=x onerror=window.__xss=4>tren & bus'
ARCHIVO = glob.glob(REPO + '/docs/ciudades/roma.*.js')[0]
ORIGINAL = open(ARCHIVO, encoding='utf-8').read()
def cambiar(txt, id_, campo, valor):
    """Cambia el texto de un campo de un lugar del archivo de datos (el primero que aparece después de su id)."""
    nuevo, n = re.subn(r'("id":"%s".*?"%s":)"(?:[^"\\]|\\.)*"' % (re.escape(id_), campo), lambda m: m.group(1) + json.dumps(valor), txt, count=1, flags=re.S)
    assert n == 1, (id_, campo)
    return nuevo
CAMBIADO = cambiar(cambiar(cambiar(ORIGINAL, 'r-coliseo', 'name', NOMBRE), 'r-coliseo', 'desc', DESC), 'r-coliseo', 'tip', TIP)
CAMBIADO = cambiar(CAMBIADO, 'r-pompeya', 'label', ACCESO)
# v58.39: ya no queda ningún paseo escrito a mano. Para que la revisión de caminatas tenga alguna ruta que pedir, se sirve Londres con su primer paseo sin el recorrido guardado.
def sin_traza(txt):
    ini = txt.index('=', txt.index(']=') + 1) + 1
    d = json.loads(txt[ini:].rstrip().rstrip(';'))
    assert d['walks'][0].pop('traza'), 'el primer paseo de Londres tiene que traer su recorrido guardado'
    return txt[:ini] + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n'
LONDRES_SIN_TRAZA = sin_traza(open(glob.glob(REPO + '/docs/ciudades/londres.*.js')[0], encoding='utf-8').read())

# Un estilo de mapa «sucio»: la atribución de su fuente trae HTML con DOS atributos peligrosos seguidos (onload y onerror): el MapLibre 5.6.0 (hasta la v58.32) limpiaba el primero y se
# saltaba el segundo (GHSA-jrc7-96c5-q579, la falla CL-02 de la auditoría), así que el onerror se ejecutaría. Una capa usa esa fuente, de modo que MapLibre la da por «en uso» y su
# control de atribución la dibuja. El mapa de la app no debe dibujarla nunca (con un solo atributo peligroso, MapLibre sí lo limpia: ese caso no prueba nada).
ESTILO_SUCIO = json.dumps({'version': 8, 'name': 'sucio',
    'sources': {'g': {'type': 'geojson', 'data': {'type': 'FeatureCollection', 'features': [{'type': 'Feature', 'properties': {}, 'geometry': {'type': 'Point', 'coordinates': [12.49, 41.89]}}]},
                      'attribution': '<img src=x onload=0 onerror=window.__xss=6>Estilo sucio'}},
    'layers': [{'id': 'bg', 'type': 'background', 'paint': {'background-color': '#e8eef1'}}, {'id': 'g', 'type': 'circle', 'source': 'g'}]})
# Segunda vuelta de la revisión independiente (ronda 1): faltaban tres lugares donde un texto de los datos se dibujaba sin escapar (el resumen de todos los días, el medio de
# transporte entre un lugar y el siguiente y la lista de excursiones del asistente) y la dirección de una foto, que se armaba dentro del HTML y dentro de un onerror en línea.
NOMBRE_EXC = '<img src=x onerror=window.__xss=7>Pompeya & Vesubio'
CAMBIADO_B = cambiar(CAMBIADO, 'r-pompeya', 'name', NOMBRE_EXC)
def todo_hostil(txt):
    """Todos los textos de los lugares del archivo (nombre, descripción, consejo y medio de llegada) con una marca HTML delante: si alguna pantalla dibuja uno sin escapar, aparece un <img src="x">."""
    return re.sub(r'"(name|desc|tip|label)":"((?:[^"\\]|\\.)*)"', lambda m: '"%s":%s' % (m.group(1), json.dumps('<img src=x onerror=window.__xss=11>' + json.loads('"%s"' % m.group(2)))), txt)
TODO_HOSTIL = todo_hostil(ORIGINAL)
HOTEL = {'lat': 41.9, 'lng': 12.49, 'label': 'Hotel X'}
def dias(*por_dia):
    """Lugares marcados en cada día del viaje: dias(['r-coliseo'], ['r-foro', 'r-pompeya']) pone uno el día 1 y dos el día 2."""
    return [{'uid': f'a{d}{j}', 'id': id_, 'day': d} for d, ids in enumerate(por_dia) for j, id_ in enumerate(ids)]
FOTO_1 = 'http://localhost:5240/nope-1.jpg" onerror="window.__xss=9'          # rompe el atributo src="…" y suma un onerror
FOTO_2 = "http://localhost:5240/nope-2.jpg'+(window.__xss=10)+'"             # rompe la cadena de this.src='…' que había dentro del onerror en línea
PNG = __import__('base64').b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')
def wiki_hostil(r):
    u = r.request.url
    if 'prop=pageimages' in u: cuerpo = {'query': {'pages': {'1': {'thumbnail': {'source': FOTO_1}}}}}
    elif 'generator=images' in u: cuerpo = {'query': {'pages': {'2': {'title': 'File:Vista.jpg', 'imageinfo': [{'mime': 'image/jpeg', 'width': 1200, 'height': 800, 'thumburl': FOTO_2, 'url': FOTO_2}]}}}}
    else: cuerpo = {'query': {'search': []}}
    r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps(cuerpo))
FOTO_OK = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Vista_de_Roma.jpg/960px-Vista_de_Roma.jpg'   # v58.18: la app pide 960 px (un ancho de la lista de Wikimedia); antes pedía 900 y esta respuesta simulada tenía 900
def wiki_normal(r):
    u = r.request.url
    if 'prop=pageimages' in u: cuerpo = {'query': {'pages': {'1': {'thumbnail': {'source': FOTO_OK}}}}}
    else: cuerpo = {'query': {'pages': {}}}
    r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps(cuerpo))
def foto_wikimedia(r):
    if '/1280px-' in r.request.url: r.fulfill(status=404, body='')           # la versión grande «no existe»: el visor tiene que volver a la de 960 px
    else: r.fulfill(status=200, content_type='image/png', body=PNG)
def abrir(b, W, estilo=None, datos=None, wiki=None, **extra):
    mobile = W < 600
    pg, errs = mk(b, W, 844 if mobile else 800, mobile, wiki=wiki)
    pg.route('**/ciudades/roma.*.js', lambda r: r.fulfill(status=200, content_type='text/javascript', body=datos or CAMBIADO))
    if estilo == 'sucio': pg.route('**/tiles.openfreemap.org/**', lambda r: r.fulfill(status=200, content_type='application/json', body=ESTILO_SUCIO))
    elif estilo == 'caido': pg.route('**/tiles.openfreemap.org/**', lambda r: r.abort())
    setup(pg, 'roma', **extra)
    return pg, errs
def txt(pg, sel):
    return pg.evaluate("s => { const e = document.querySelector(s); return e ? e.textContent : null; }", sel)

with sync_playwright() as p:
    b = browser(p)
    chk(json.dumps(NOMBRE) in CAMBIADO and json.dumps(DESC) in CAMBIADO and json.dumps(TIP) in CAMBIADO and json.dumps(ACCESO) in CAMBIADO,
        '(control) el archivo de Roma de la prueba trae nombre, descripción, consejo y medio de llegada con marcas HTML')
    for W in (390, 1280):
        tag = str(W)

        # ---------- la lista de lugares ----------
        @sec(f'{tag} · lista')
        def _():
            pg, errs = abrir(b, W)
            pg.evaluate("App.tab('map')"); pg.wait_for_timeout(900)
            if W < 600: pg.evaluate("App.sheet(true)"); pg.wait_for_timeout(500)
            nm = pg.locator('.li[data-id="r-coliseo"] .nm')
            chk(nm.count() == 1, f'{tag}: la lista muestra el lugar cambiado', nm.count())
            if nm.count() == 1:
                chk(nm.first.evaluate("e => e.textContent") == NOMBRE, f'{tag}: el nombre se ve tal cual, con el «&» y las marcas como texto', nm.first.evaluate("e => e.textContent"))
                chk(pg.locator('.li[data-id="r-coliseo"] .nm img').count() == 0, f'{tag}: el nombre no crea ningún elemento <img> en la lista')
            if pg.locator('.li[data-id="r-pompeya"]').count() == 0: pg.evaluate("App.filter('excursion')"); pg.wait_for_timeout(600)
            sb = pg.locator('.li[data-id="r-pompeya"] .sub')
            chk(sb.count() == 1, f'{tag}: la lista muestra la excursión cambiada', sb.count())
            if sb.count() == 1:
                chk(sb.first.evaluate("e => e.textContent") == 'Día completo · ' + ACCESO, f'{tag}: el medio de llegada de la excursión se ve tal cual', sb.first.evaluate("e => e.textContent"))
                chk(pg.locator('.li[data-id="r-pompeya"] .sub img').count() == 0, f'{tag}: el medio de llegada no crea ningún elemento <img> en la lista')
            chk(pg.evaluate("window.__xss === undefined"), f'{tag}: no se ejecutó nada al dibujar la lista', pg.evaluate("String(window.__xss)"))
            chk(not errs, f'{tag}: lista · sin errores de página', errs[:2])
            pg.context.close()

        # ---------- la ficha ----------
        @sec(f'{tag} · ficha')
        def _():
            pg, errs = abrir(b, W)
            pg.evaluate("App.tab('map')"); pg.wait_for_timeout(700)
            pg.evaluate("App.open('r-coliseo')"); pg.wait_for_timeout(1000)
            d = pg.locator('#modal p.desc')
            chk(d.count() >= 1, f'{tag}: la ficha tiene su descripción', d.count())
            if d.count() >= 1:
                chk(d.first.evaluate("e => e.textContent") == DESC, f'{tag}: la descripción se ve tal cual, con el «&» y las marcas como texto', d.first.evaluate("e => e.textContent"))
                chk(pg.locator('#modal p.desc img').count() == 0, f'{tag}: la descripción no crea ningún elemento <img>')
            tp = pg.locator('#modal .tip')
            chk(tp.count() >= 1 and TIP in tp.first.evaluate("e => e.textContent"), f'{tag}: el consejo se ve tal cual, con el «&» y las marcas como texto', tp.first.evaluate("e => e.textContent") if tp.count() else None)
            chk(pg.locator('#modal .tip img').count() == 0, f'{tag}: el consejo no crea ningún elemento <img>')
            h = pg.locator('#modal .ttl h2')
            chk(h.count() >= 1 and h.first.evaluate("e => e.textContent") == NOMBRE, f'{tag}: el título de la ficha sigue escapado', h.first.evaluate("e => e.textContent") if h.count() else None)
            pg.evaluate("App.close()"); pg.wait_for_timeout(400)
            pg.evaluate("App.open('r-pompeya')"); pg.wait_for_timeout(1000)
            mt = txt(pg, '#modal .meta')
            chk(mt is not None and ACCESO in mt, f'{tag}: la ficha de la excursión muestra el medio de llegada tal cual', mt)
            chk(pg.locator('#modal .meta img').count() == 0, f'{tag}: …y no crea ningún elemento <img>')
            chk(pg.evaluate("window.__xss === undefined"), f'{tag}: no se ejecutó nada al abrir las fichas', pg.evaluate("String(window.__xss)"))
            chk(not errs, f'{tag}: ficha · sin errores de página', errs[:2])
            pg.context.close()

        # ---------- «Registrar una entrada»: la lista de lugares ----------
        @sec(f'{tag} · registrar entrada')
        def _():
            pg, errs = abrir(b, W)
            pg.evaluate("App.manual()"); pg.wait_for_timeout(700)
            op = pg.locator('#mPlace option[value="r-coliseo"]')
            chk(op.count() == 1, f'{tag}: «Registrar una entrada» lista el lugar cambiado', op.count())
            if op.count() == 1:
                chk(op.first.evaluate("e => e.textContent") == NOMBRE, f'{tag}: la opción muestra el nombre tal cual (con las marcas como texto, sin perderlas)', op.first.evaluate("e => e.textContent"))
            chk(pg.evaluate("window.__xss === undefined"), f'{tag}: no se ejecutó nada al abrir el registro', pg.evaluate("String(window.__xss)"))
            chk(not errs, f'{tag}: registro · sin errores de página', errs[:2])
            pg.context.close()

        # ---------- un lugar propio: su nota se sigue viendo bien (ya no llega escapada de los datos) ----------
        @sec(f'{tag} · lugar propio')
        def _():
            pg, errs = abrir(b, W)
            nota = 'Pedir el croissant & el café <img src=x onerror=window.__xss=5>\nSegunda línea'
            propio = {'id': 'u1', 'city': 'roma', 'name': "Café de la esquina & Cía", 'cat': 'restaurante', 'lat': 41.9, 'lng': 12.49, 'visit': 45, 'price': None, 'note': nota}
            pg.evaluate("""p => { const s = JSON.parse(localStorage.getItem('viajes-v4')); s.myPlaces = [p]; localStorage.setItem('viajes-v4', JSON.stringify(s)); }""", propio)
            pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1500)
            pg.evaluate("App.tab('map')"); pg.wait_for_timeout(900)
            pg.evaluate("App.open('u1')"); pg.wait_for_timeout(1000)
            d = pg.locator('#modal p.desc')
            chk(d.count() >= 1, f'{tag}: el lugar propio abre su ficha con su nota', d.count())
            if d.count() >= 1:
                chk(d.first.evaluate("e => e.innerText.replace(/\\r/g, '')") == 'Pedir el croissant & el café <img src=x onerror=window.__xss=5>\nSegunda línea',
                    f'{tag}: la nota se ve tal cual: el «&» entero (nada de «&amp;»), las marcas como texto y el salto de línea', d.first.evaluate("e => e.innerText"))
                chk(pg.locator('#modal p.desc br').count() == 1 and pg.locator('#modal p.desc img').count() == 0, f'{tag}: la nota tiene un solo <br> (el salto de línea) y ningún <img>')
            h = pg.locator('#modal .ttl h2')
            chk(h.count() >= 1 and h.first.evaluate("e => e.textContent") == 'Café de la esquina & Cía', f'{tag}: el nombre del lugar propio se ve con su «&»', h.first.evaluate("e => e.textContent") if h.count() else None)
            chk(pg.evaluate("window.__xss === undefined"), f'{tag}: no se ejecutó nada con la nota', pg.evaluate("String(window.__xss)"))
            chk(not errs, f'{tag}: lugar propio · sin errores de página', errs[:2])
            pg.context.close()

        # ---------- A1 · el crédito del mapa es nuestro: texto fijo, siempre visible y sin HTML que venga del estilo ----------
        @sec(f'{tag} · crédito del mapa')
        def _():
            pg, errs = abrir(b, W, estilo='sucio')
            pg.evaluate("App.tab('map')"); pg.wait_for_timeout(1800)
            n_attr = pg.evaluate("document.querySelectorAll('.maplibregl-ctrl-attrib').length")
            chk(n_attr == 0, f'{tag}: no está el control de atribución de MapLibre (arma su HTML con lo que dice el estilo)', n_attr)
            chk(pg.evaluate("window.__xss === undefined"), f'{tag}: un estilo con HTML en su atribución no ejecuta nada', pg.evaluate("String(window.__xss)"))
            n_img = pg.evaluate("document.querySelectorAll('.maplibregl-ctrl img, .map-credit img').length")
            chk(n_img == 0, f'{tag}: …ni dibuja ningún <img> en los controles del mapa', n_img)
            enlaces = pg.evaluate("[...document.querySelectorAll('.map-credit a')].map(a => [a.textContent, a.getAttribute('href'), a.getAttribute('target'), a.getAttribute('rel')])")
            chk([e[0] for e in enlaces] == ['OpenFreeMap', '© OpenMapTiles', 'Datos de OpenStreetMap'], f'{tag}: el crédito nombra a OpenFreeMap, OpenMapTiles y OpenStreetMap', enlaces)
            chk([e[1] for e in enlaces] == ['https://openfreemap.org', 'https://www.openmaptiles.org/', 'https://www.openstreetmap.org/copyright'], f'{tag}: …con sus enlaces', enlaces)
            chk(len(enlaces) == 3 and all(e[2] == '_blank' and 'noopener' in (e[3] or '') and 'noreferrer' in (e[3] or '') for e in enlaces), f'{tag}: …que abren en otra pestaña con rel="noopener noreferrer"', enlaces)
            vis = pg.evaluate("""() => { const c = document.querySelector('.map-credit'); if (!c) return null; const r = c.getBoundingClientRect(); if (!r.width || !r.height) return { w: r.width, h: r.height };
                const x = r.left + r.width / 2, y = r.top + r.height / 2, top = document.elementFromPoint(x, y);
                return { dentro: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, libre: !!top && !!top.closest('.map-credit'), w: Math.round(r.width), h: Math.round(r.height) }; }""")
            chk(bool(vis) and bool(vis.get('dentro')) and bool(vis.get('libre')), f'{tag}: el crédito se ve entero y no lo tapa nada', vis)
            chk(not errs, f'{tag}: crédito · sin errores de página', errs[:2])
            pg.context.close()

        @sec(f'{tag} · crédito sin estilo')
        def _():
            pg, errs = abrir(b, W, estilo='caido')
            pg.evaluate("App.tab('map')"); pg.wait_for_timeout(1800)
            n = pg.evaluate("document.querySelectorAll('.map-credit').length")
            vis = pg.evaluate("(() => { const c = document.querySelector('.map-credit'); return !!c && c.getClientRects().length > 0; })()")
            chk(n == 1 and vis, f'{tag}: aunque el estilo del mapa no llegue, el crédito sigue a la vista', [n, vis])
            pg.context.close()

        # ---------- Revisión independiente, ronda 1 · el resumen de todos los días, el medio de transporte entre lugares y la lista de excursiones del asistente ----------
        @sec(f'{tag} · resumen, traslados y asistente')
        def _():
            pg, errs = abrir(b, W, datos=CAMBIADO_B, hotel=HOTEL, assign=dias(['r-coliseo'], ['r-foro', 'r-pompeya']))
            imgs = lambda: pg.evaluate("document.querySelectorAll('img[src=\"x\"]').length")
            pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(900)
            pg.evaluate("App.view('all')"); pg.wait_for_timeout(700)
            rutas = pg.eval_on_selector_all('.sumday .route', "els => els.map(e => e.textContent)")
            chk(len(rutas) >= 2 and rutas[0] == NOMBRE, f'{tag}: el resumen de todos los días muestra el nombre del lugar tal cual, con el «&» y las marcas como texto', rutas[:2])
            chk(len(rutas) >= 2 and NOMBRE_EXC in rutas[1] and 'Foro Romano' in rutas[1] and ' → ' in rutas[1], f'{tag}: …y en un día con dos lugares los une con « → » sin perder ninguno', rutas[:2])
            chk(pg.locator('.sumday .route img').count() == 0 and imgs() == 0, f'{tag}: el resumen no crea ningún elemento <img>', [pg.locator('.sumday .route img').count(), imgs()])
            pg.evaluate("App.view(1)"); pg.wait_for_timeout(900)
            tr = pg.eval_on_selector_all('.legline.mv.transit .mvchip', "els => els.map(e => e.textContent.replace(/\\s+/g, ' ').trim())")
            chk(len(tr) >= 1 and all(ACCESO in t for t in tr), f'{tag}: la fila de traslado de la excursión muestra el medio de llegada tal cual', tr)
            chk(pg.locator('.legline img').count() == 0 and imgs() == 0, f'{tag}: …y no crea ningún elemento <img>', [pg.locator('.legline img').count(), imgs()])
            # v58.49: la lista de excursiones del asistente está en su propia pantalla (paso 3 → «Excursiones de día completo»). Cada fila lleva una foto
            # (un <img> legítimo, fuera del nombre) y el nombre va en .mname: lo que no puede aparecer es un elemento DENTRO del nombre, ni el <img src="x"> de los datos.
            wz_abrir(pg, 3); wz_sub(pg, '#excbtn', 'exc'); pg.wait_for_timeout(400)
            exc = pg.eval_on_selector_all('.w_exc', "els => els.map(e => e.closest('label').querySelector('.mname').textContent.trim())")
            chk(any(NOMBRE_EXC in e for e in exc), f'{tag}: la lista de excursiones del asistente muestra el nombre tal cual', exc)
            chk(pg.locator('.wzexc .mname *:not(small)').count() == 0 and imgs() == 0, f'{tag}: …y no crea ningún elemento <img>', [pg.locator('.wzexc .mname *:not(small)').count(), imgs()])
            # v58.49: al elegirla, su nombre se escribe también en la fila «Excursiones de día completo» del paso 3
            pg.check('.w_exc[value="r-pompeya"]'); wz_guardar(pg)
            fila = pg.inner_text('#excbtn')
            chk(NOMBRE_EXC in fila and pg.locator('#excbtn img').count() == 0 and imgs() == 0, f'{tag}: v58.49: la fila de excursiones del paso 3 muestra el nombre elegido tal cual, sin crear ningún elemento', [fila, pg.locator('#excbtn img').count(), imgs()])
            chk(pg.evaluate("window.__xss === undefined"), f'{tag}: no se ejecutó nada al dibujar el resumen, el traslado ni el asistente', pg.evaluate("String(window.__xss)"))
            chk(not errs, f'{tag}: resumen, traslados y asistente · sin errores de página', errs[:2])
            pg.context.close()

        # ---------- el mismo control, pero con TODOS los textos de Roma cambiados y recorriendo las pantallas: si alguna dibuja un texto de los datos sin escapar, aparece un <img src="x"> ----------
        @sec(f'{tag} · barrido con todos los textos de Roma cambiados')
        def _():
            entrada = {'id': 't1', 'placeId': 'r-coliseo', 'date': '2027-01-20', 'time': '10:00', 'provider': 'Tiqets', 'qty': 2, 'price': 32, 'code': 'ABC123', 'holder': 'Franco'}
            chk(TODO_HOSTIL.count('onerror=window.__xss=11') >= 60, f'{tag}: (control) el archivo de Roma de la prueba trae cambiados todos sus nombres, descripciones, consejos y medios de llegada', TODO_HOSTIL.count('onerror=window.__xss=11'))
            pg, errs = abrir(b, W, datos=TODO_HOSTIL, hotel=HOTEL, assign=dias(['r-coliseo', 'r-foro', 'r-panteon'], ['r-pompeya'], ['r-tivoli']), tickets=[entrada])
            def limpio(donde):
                # (la marca se borra después de leerla: así cada pantalla se juzga por sí sola y un fallo no tapa a las siguientes)
                n = pg.evaluate("document.querySelectorAll('img[src=\"x\"]').length"); x = pg.evaluate("String(window.__xss)"); pg.evaluate("delete window.__xss")
                chk(n == 0 and x == 'undefined', f'{tag}: {donde}: ningún texto de los datos crea un elemento ni ejecuta nada', [n, x])
            pg.evaluate("App.tab('map')"); pg.wait_for_timeout(900)
            if W < 600: pg.evaluate("App.sheet(true)"); pg.wait_for_timeout(500)
            vistos = pg.eval_on_selector_all('.li .nm', "els => els.filter(e => e.textContent.startsWith('<img src=x onerror=window.__xss=11>')).length")
            chk(vistos >= 3, f'{tag}: (control) la lista muestra los nombres cambiados como texto, así que el barrido no mira una pantalla vacía', vistos)
            limpio('lista de lugares')
            pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(900)
            for v in ('all', 0, 1, 2):
                pg.evaluate(f"App.view({json.dumps(v)})"); pg.wait_for_timeout(800)
                limpio(f'itinerario ({"todos los días" if v == "all" else "día %d" % (v + 1)})')
            for id_ in ('r-coliseo', 'r-pompeya', 'r-tivoli', 'r-foro'):
                pg.evaluate(f"App.open('{id_}')"); pg.wait_for_timeout(900)
                limpio(f'ficha de {id_}')
                pg.evaluate("App.close()"); pg.wait_for_timeout(300)
            pg.evaluate("App.tab('tickets')"); pg.wait_for_timeout(900)
            limpio('entradas')
            pg.evaluate("App.budget()"); pg.wait_for_timeout(700)
            limpio('presupuesto')
            pg.evaluate("App.close()"); pg.wait_for_timeout(300)
            pg.evaluate("App.manual()"); pg.wait_for_timeout(700)
            limpio('registrar una entrada')
            pg.evaluate("App.close()"); pg.wait_for_timeout(300)
            # v58.49: el asistente son 3 pasos y varias subpantallas: se recorren todas las que escriben textos de los datos (antes era una sola ventana)
            wz_abrir(pg, 1); limpio('asistente del itinerario · paso 1')
            wz_seguir(pg); wz_todos(pg); limpio('asistente del itinerario · paso 2 (días y horarios)')
            wz_dia(pg, 0, propio=True, guardar=False); limpio('asistente del itinerario · un día abierto'); wz_dia(pg, 0, propio=False)   # v58.71: el día se abre en la misma lista
            wz_seguir(pg); limpio('asistente del itinerario · paso 3')
            wz_sub(pg, '#mustbtn', 'pick'); pg.wait_for_timeout(400)
            nombres = pg.eval_on_selector_all('.mrow .mname', "els => els.filter(e => e.textContent.startsWith('<img src=x onerror=window.__xss=11>')).length")
            chk(nombres >= 3, f'{tag}: (control) la lista de imprescindibles muestra los nombres cambiados como texto', nombres)
            limpio('asistente del itinerario · imprescindibles')
            pg.fill('#wzq', 'img'); pg.wait_for_timeout(350); limpio('asistente del itinerario · imprescindibles, buscando')
            pg.fill('#wzq', ''); pg.wait_for_timeout(250); pg.check('.mrow input[value="r-coliseo"]'); wz_guardar(pg)
            limpio('asistente del itinerario · paso 3 con un imprescindible elegido')
            wz_sub(pg, '#exclbtn', 'pick'); pg.wait_for_timeout(400); limpio('asistente del itinerario · lugares a excluir')
            pg.check('.mrow input[value="r-foro"]'); wz_guardar(pg); limpio('asistente del itinerario · paso 3 con un lugar excluido')
            wz_sub(pg, '#excbtn', 'exc'); pg.wait_for_timeout(400); limpio('asistente del itinerario · excursiones')
            pg.check('.w_exc[value="r-pompeya"]'); wz_guardar(pg); limpio('asistente del itinerario · paso 3 con una excursión elegida')
            elegidos = [pg.inner_text(s) for s in ('#mustbtn', '#exclbtn', '#excbtn')]
            chk(all('<img src=x onerror=window.__xss=11>' in e for e in elegidos), f'{tag}: (control) las tres filas del paso 3 escriben el nombre elegido como texto', elegidos)
            chk(not errs, f'{tag}: barrido · sin errores de página', errs[:2])
            pg.context.close()

        # ---------- las fotos: la dirección viene de Wikipedia y se arma dentro del HTML (src="…") y dentro de un onerror en línea (this.src='…') ----------
        @sec(f'{tag} · fotos con direcciones raras')
        def _():
            pg, errs = abrir(b, W, wiki=wiki_hostil)
            pg.evaluate("App.tab('map')"); pg.wait_for_timeout(700)
            pg.evaluate("App.open('r-coliseo')"); pg.wait_for_timeout(2500)
            fotos = pg.eval_on_selector_all('#photos img', "els => els.map(e => ({src: e.getAttribute('src'), onerror: e.hasAttribute('onerror')}))")
            chk([f['src'] for f in fotos] == [FOTO_1, FOTO_2], f'{tag}: la ficha muestra las dos fotos con su dirección tal cual (las comillas de la dirección no abren atributos)', fotos)
            chk(len(fotos) == 2 and not any(f['onerror'] for f in fotos), f'{tag}: …y ninguna foto de la ficha recibe un onerror que venga de la dirección', fotos)
            pg.evaluate("App.lightbox(0)"); pg.wait_for_timeout(1800)
            lb = pg.eval_on_selector_all('#lightbox img', "els => els.map(e => ({src: e.getAttribute('src'), orig: e.getAttribute('data-orig')}))")
            chk([x['src'] for x in lb] == [FOTO_1, FOTO_2], f'{tag}: el visor muestra las dos fotos con su dirección tal cual', lb)
            chk(pg.evaluate("window.__xss === undefined"), f'{tag}: no se ejecutó nada con las direcciones de las fotos (ni en la ficha ni en el visor)', pg.evaluate("String(window.__xss)"))
            chk(not errs, f'{tag}: fotos con direcciones raras · sin errores de página', errs[:2])
            pg.context.close()

        # el arreglo no tiene que romper lo que el visor ya hacía: si la foto grande (1280 px) no existe, vuelve a la de 960 px (v58.18; antes 900)
        @sec(f'{tag} · el visor vuelve a la foto chica')
        def _():
            pg, errs = abrir(b, W, wiki=wiki_normal)
            pg.route('**/upload.wikimedia.org/**', foto_wikimedia)       # (pisa la que registra mk(), que las corta todas)
            pg.evaluate("App.tab('map')"); pg.wait_for_timeout(700)
            pg.evaluate("App.open('r-coliseo')"); pg.wait_for_timeout(2500)
            tira = pg.eval_on_selector_all('#photos img', "els => els.map(e => ({src: e.getAttribute('src'), w: e.naturalWidth}))")
            chk(len(tira) == 1 and tira[0]['src'] == FOTO_OK and tira[0]['w'] == 1, f'{tag}: (control) la ficha muestra la foto de 960 px', tira)
            pg.evaluate("App.lightbox(0)"); pg.wait_for_timeout(1800)
            lb = pg.eval_on_selector_all('#lightbox img', "els => els.map(e => ({src: e.src, w: e.naturalWidth}))")
            chk(len(lb) == 1 and lb[0]['src'] == FOTO_OK and lb[0]['w'] == 1, f'{tag}: el visor pide la versión grande, no existe y vuelve a la de 960 px', lb)
            chk(not errs, f'{tag}: el visor vuelve a la foto chica · sin errores de página', errs[:2])
            pg.context.close()

        # ---------- A6 · los enlaces que hacen cosas (?nosw borra lo guardado, ?revisar gasta el cupo de rutas) piden confirmación antes ----------
        # Se abre la app con el enlace y se mira, SIN tocar nada, que no haya pasado nada todavía; después se contesta de las cuatro formas (Cancelar, Esc, tocar afuera, aceptar).
        def con_enlace(query):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            pedidos = []
            def contar(r): pedidos.append(r.request.url); r.abort()
            pg.route('**/routing.openstreetmap.de/**', contar); pg.route('**/*.supabase.co/**', contar)   # (las que registra mk() las pisan estas, que además cuentan)
            pg.route('**/ciudades/londres.*.js', lambda r: r.fulfill(status=200, content_type='text/javascript', body=LONDRES_SIN_TRAZA))
            setup(pg, 'roma')
            pg.evaluate("caches.open('et:/:map-v1').then(c => c.put('/falso.pbf', new Response('x')))")   # algo «guardado para usar sin conexión» que ?nosw borraría
            pedidos.clear()
            pg.goto('http://localhost:5240/' + query); pg.wait_for_selector('#pbody')
            pg.evaluate("window.__marca = 1")                                                              # si la página se recarga, esto desaparece
            return pg, errs, pedidos
        def cartel(pg, ms=6000):
            try: pg.wait_for_selector('#dlgback.open', timeout=ms); return True
            except Exception: return False
        def hay_guardado(pg): return 'et:/:map-v1' in pg.evaluate("caches.keys()")
        def cuadro(pg):
            try: pg.wait_for_function("document.activeElement && document.activeElement.id", timeout=1500)   # la app pone el foco 40 ms después de abrir el cuadro
            except Exception: pass
            return pg.evaluate("""() => ({ titulo: (document.querySelector('#dlg h3') || {}).textContent, botones: [...document.querySelectorAll('#dlg .dlgbtns button')].map(b => b.textContent.trim()),
                                          foco: document.activeElement && document.activeElement.id })""")
        def contestar(pg, como):
            if como == 'cancelar': pg.click('#dlgNo')
            elif como == 'esc': pg.keyboard.press('Escape')
            elif como == 'afuera': pg.mouse.click(4, 4)          # el cuadro está centrado: la esquina es la capa de atrás
            else: pg.click('#dlgYes')
        COMO = {'cancelar': 'Cancelar', 'esc': 'Esc', 'afuera': 'tocar afuera', 'aceptar': 'aceptar'}

        @sec(f'{tag} · ?nosw pide confirmación')
        def _():
            for como in ('cancelar', 'esc', 'afuera', 'aceptar'):
                nom = f'{tag} · ?nosw ({COMO[como]})'
                pg, errs, _p = con_enlace('?nosw&zz=1')
                hay = cartel(pg)
                chk(hay, f'{nom}: aparece un cuadro que pregunta antes de hacer nada')
                if hay:
                    c = cuadro(pg)
                    chk(c['titulo'] == '¿Restablecer lo guardado?' and c['botones'] == ['Cancelar', 'Restablecer'], f'{nom}: dice qué se va a hacer y ofrece Cancelar / Restablecer', c)
                    chk(c['foco'] == 'dlgNo', f'{nom}: el foco queda en «Cancelar» (un Enter distraído no borra nada)', c)
                pg.wait_for_timeout(1500)
                chk(hay_guardado(pg) and pg.evaluate("window.__marca === 1"), f'{nom}: mientras no contestás, lo guardado sigue ahí y la página no se recargó', [hay_guardado(pg), pg.evaluate("String(window.__marca)")])
                if hay: contestar(pg, como)
                if como != 'aceptar':
                    pg.wait_for_timeout(2500)
                    chk(not pg.evaluate("document.querySelector('#dlgback').classList.contains('open')"), f'{nom}: el cuadro se cierra')
                    chk(hay_guardado(pg) and pg.evaluate("window.__marca === 1"), f'{nom}: no se borró nada y no se recargó', [hay_guardado(pg), pg.evaluate("String(window.__marca)")])
                    chk('nosw' not in pg.url and 'zz=1' in pg.url, f'{nom}: la dirección queda sin «nosw» y conserva lo demás', pg.url)
                    pg.reload(); pg.wait_for_selector('#pbody')
                    chk(not cartel(pg, 1800) and hay_guardado(pg), f'{nom}: al recargar no vuelve a preguntar y lo guardado sigue', pg.url)
                else:
                    try: pg.wait_for_function("!location.search.includes('nosw')", timeout=10000); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1200)
                    except Exception as e: FAIL(f'{nom}: no se recargó sin «nosw»: ' + str(e).strip().splitlines()[0][:150])
                    chk(not hay_guardado(pg), f'{nom}: ahora sí se borró lo guardado', pg.evaluate("caches.keys()"))
                    chk('nosw' not in pg.url and 'zz=1' in pg.url, f'{nom}: la dirección queda sin «nosw» y conserva lo demás', pg.url)
                    chk(not cartel(pg, 1500), f'{nom}: la app recargada no vuelve a preguntar')
                chk(not errs, f'{nom}: sin errores de página', errs[:2])
                pg.context.close()

        @sec(f'{tag} · ?revisar pide confirmación')
        def _():
            for como in ('cancelar', 'esc', 'afuera', 'aceptar'):
                nom = f'{tag} · ?revisar ({COMO[como]})'
                # v58.22: el enlace revisaba Roma, pero sus paseos ya traen el recorrido guardado y la revisión no los pide (v58.21); se usa Londres, que se sirve con un paseo sin recorrido (v58.39)
                pg, errs, pedidos = con_enlace('?revisar=londres&zz=1')
                hay = cartel(pg)
                chk(hay, f'{nom}: aparece un cuadro que pregunta antes de hacer nada')
                if hay:
                    c = cuadro(pg)
                    chk(c['titulo'] == '¿Revisar las caminatas?' and c['botones'] == ['Cancelar', 'Revisar caminatas'], f'{nom}: dice qué se va a hacer y ofrece Cancelar / Revisar caminatas', c)
                    chk(c['foco'] == 'dlgNo', f'{nom}: el foco queda en «Cancelar»', c)
                pg.wait_for_timeout(2500)
                chk(not pedidos and pg.locator('#audit').count() == 0, f'{nom}: mientras no contestás no se pide ninguna ruta y no se abre la revisión', [pedidos[:2], pg.locator('#audit').count()])
                if hay: contestar(pg, como)
                if como != 'aceptar':
                    pg.wait_for_timeout(3500)
                    chk(not pg.evaluate("document.querySelector('#dlgback').classList.contains('open')"), f'{nom}: el cuadro se cierra')
                    chk(not pedidos and pg.locator('#audit').count() == 0, f'{nom}: no se pidió ninguna ruta ni se abrió la revisión', [pedidos[:2], pg.locator('#audit').count()])
                    chk('revisar' not in pg.url and 'zz=1' in pg.url, f'{nom}: la dirección queda sin «revisar» y conserva lo demás', pg.url)
                    pg.reload(); pg.wait_for_selector('#pbody')
                    chk(not cartel(pg, 1800) and pg.locator('#audit').count() == 0, f'{nom}: al recargar no vuelve a preguntar ni a revisar', pg.url)
                else:
                    try: pg.wait_for_selector('#audit', timeout=10000)
                    except Exception: pass
                    chk(pg.locator('#audit').count() == 1, f'{nom}: recién ahora se abre la revisión')
                    t0 = 0
                    while not pedidos and t0 < 8000: pg.wait_for_timeout(250); t0 += 250
                    chk(len(pedidos) > 0, f'{nom}: …y se empiezan a pedir las rutas', len(pedidos))
                    chk(pg.evaluate("[...document.querySelectorAll('#auditlist h3')].map(h => h.textContent)") == ['Londres'], f'{nom}: revisa solo la ciudad que dice el enlace', pg.evaluate("[...document.querySelectorAll('#auditlist h3')].map(h => h.textContent)"))
                    chk('revisar' not in pg.url and 'zz=1' in pg.url, f'{nom}: la dirección queda sin «revisar» y conserva lo demás', pg.url)
                chk(not errs, f'{nom}: sin errores de página', errs[:2])
                pg.context.close()
    b.close()
