# v58.17 · A3 · Lo que viene de los datos (nombre, descripción, consejo y medio de llegada de un lugar) se escapa al mostrarlo: en la lista de lugares, en la ficha
# y en la lista de «Registrar una entrada». Para verlo se pide el archivo de datos de Roma con el Coliseo y Pompeya cambiados: nombre, descripción, consejo y
# medio de llegada con marcas HTML y un «&». Si no se escapara, aparecería un elemento <img> y se ejecutaría su onerror (window.__xss). El «&» tiene que verse
# tal cual, y los lugares propios (cuya nota se guardaba ya escapada) tienen que seguir viéndose bien, sin «&amp;» ni «<br>» a la vista.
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

def abrir(b, W, extra=None):
    mobile = W < 600
    pg, errs = mk(b, W, 844 if mobile else 800, mobile)
    pg.route('**/ciudades/roma.*.js', lambda r: r.fulfill(status=200, content_type='text/javascript', body=CAMBIADO))
    setup(pg, 'roma')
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
    b.close()
