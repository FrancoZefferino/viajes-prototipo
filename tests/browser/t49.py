# v58.6 · «Datos con estado, fuente y fecha» (B09 / 98) y el precio vacío que no se da por gratis (B07). Datos REALES de Copenhague y Roma.
# La ficha dice de dónde sale cada horario y precio (confirmado, estimado, sin dato, cargado a mano) y de qué fecha; un horario sin dato usa 09:00–19:00 y la tarjeta del día lo avisa.
import sys, json, re; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OUT = '/tmp/h8/s/'
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:300]))
def sec(nombre):
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:200])
    return deco
def S(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
def modal_txt(pg): return pg.evaluate("document.querySelector('#modal').innerText.replace(/\\u00a0/g, ' ').replace(/\\s+/g, ' ')")
def sin_desborde(pg): return pg.evaluate("() => document.documentElement.scrollWidth <= innerWidth + 1")
def meta(pg): return pg.evaluate("(document.querySelector('#modal .meta') || {innerText: ''}).innerText.replace(/\\s+/g, ' ')")
def datos(pg): return pg.evaluate("(document.querySelector('#modal .fdatos') || {innerText: ''}).innerText.replace(/\\s+/g, ' ')")
def tip(pg): return pg.evaluate("(document.querySelector('#modal .tip') || {innerText: ''}).innerText.replace(/\\s+/g, ' ')")
def abrir(pg, pid):
    pg.evaluate(f"App.open('{pid}')"); pg.wait_for_timeout(700)
def cerrar(pg):
    pg.evaluate("App.close()"); pg.wait_for_timeout(250)

CPH = ('copenhague', '2027-01-19', '2027-01-21')
TEATRO, MUSEO, PALACIO, SIRENA = 'wd-Q2562959', 'wd-Q648166', 'wd-Q211053', 'wd-Q214619'   # Det Ny Teater · Museo Nacional · Amalienborg · La Sirenita

with sync_playwright() as p:
    b = browser(p)

    # ---------- A. la ficha dice de dónde sale cada dato ----------
    @sec('A · ficha')
    def _():
        for W in (390, 360):
            pg, errs = mk(b, W)
            setup(pg, *CPH)
            abrir(pg, MUSEO)
            m, d = meta(pg), datos(pg)
            chk(re.search(r'10:00–17:00(?! \()', m) is not None and 'Abierto' not in m and 'sin confirmar' not in m.lower().replace('precio sin confirmar', ''), f'A1 ({W}): el horario que viene de OpenStreetMap va sin etiqueta (Museo Nacional de Dinamarca)', m)
            chk('Horario: confirmado en OpenStreetMap' in d and 'Precio: estimado según el tipo de lugar' in d and 'Datos del 12/12/2026' in d and 'confirmalos en la web oficial' in d, f'A2 ({W}): y dice la fuente, qué es estimado y la fecha de la descarga', d)
            cerrar(pg)
            abrir(pg, PALACIO)
            m, d = meta(pg), datos(pg)
            chk('09:30–17:30' in m and '(estimado)' in m, f'A3 ({W}): un horario estimado por tipo lleva «(estimado)» (Palacio de Amalienborg)', m)
            chk(d.startswith('Horario: estimado según el tipo de lugar. Precio: estimado según el tipo de lugar.') and 'Datos del 12/12/2026' in d, f'A4 ({W}): y la línea de datos lo explica', d)
            cerrar(pg)
            abrir(pg, TEATRO)
            m, d, tp = meta(pg), datos(pg), tip(pg)
            chk('09:00–19:00' in m and '(sin confirmar)' in m and 'Abierto siempre' not in m, f'A5 ({W}): un teatro sin horario no queda «abierto siempre»: 09:00–19:00 (sin confirmar) (Det Ny Teater)', m)
            chk('Horario: sin dato (el plan usa de 09:00 a 19:00)' in d and 'Precio: sin dato' in d, f'A6 ({W}): la línea de datos dice «sin dato» y qué ventana usa el plan', d)
            chk('Sin horario conocido: el plan usa de 09:00 a 19:00' in tp, f'A7 ({W}): el aviso de la ficha también', tp)
            chk('Precio sin confirmar' in m, f'A8 ({W}): y el precio no se da por gratis: «Precio sin confirmar»', m)
            chk(sin_desborde(pg), f'A9 ({W}): sin desborde horizontal')
            if W == 390: pg.screenshot(path=OUT + 'v586_ficha_sin_dato_390.png')
            cerrar(pg)
            abrir(pg, SIRENA)
            m = meta(pg)
            chk('Abierto siempre' in m and '(estimado)' in m, f'A10 ({W}): una estatua (aire libre según Wikidata) sigue «Abierto siempre (estimado)» (La Sirenita)', m)
            chk(not [e for e in errs if 'PAGEERR' in e], f'A11 ({W}): sin errores de página', errs[:2]); pg.context.close()
        # armado a mano: sin fuente verificada ni fecha
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-19', '2027-01-22')
        abrir(pg, 'r-coliseo')
        m, d = meta(pg), datos(pg)
        chk('08:30–18:30' in m and '(aprox.)' in m, 'A12: lo armado a mano sigue con «(aprox.)» (Coliseo)', m)
        chk(d.startswith('Horario y precio: cargados a mano, sin verificar con la fuente oficial.') and 'Datos del' not in d, 'A13: y dice que no está verificado, sin inventar una fecha', d)
        pg.context.close()

    # ---------- B. la tarjeta del día avisa ----------
    @sec('B · tarjeta del día')
    def _():
        for W in (390, 360):
            pg, errs = mk(b, W)
            setup(pg, *CPH, assign=[{'uid': 'a1', 'id': MUSEO, 'day': 0}, {'uid': 'a2', 'id': TEATRO, 'day': 0}])
            pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300)
            pg.evaluate("App.view(0)"); pg.wait_for_timeout(500)
            t = pg.evaluate("document.querySelector('#pbody').innerText.replace(/\\u00a0/g, ' ').replace(/\\s+/g, ' ')")
            chk(t.count('Horario sin confirmar: se usó de 09:00 a 19:00') == 1, f'B1 ({W}): solo el teatro lleva «Horario sin confirmar: se usó de 09:00 a 19:00»', t.count('Horario sin confirmar'))
            m = re.search(r'Det Ny Teater Llegada (\d\d):(\d\d) · Comienzo (\d\d):(\d\d) · Duración [^·]+ · Salida (\d\d):(\d\d)', t)
            ok = bool(m) and 9 * 60 <= int(m.group(3)) * 60 + int(m.group(4)) and int(m.group(5)) * 60 + int(m.group(6)) <= 19 * 60
            chk(ok, f'B2 ({W}): y la visita cae dentro de esa ventana', m.group(0) if m else t[:300])
            chk(sin_desborde(pg), f'B3 ({W}): sin desborde horizontal en el día')
            if W == 390: pg.screenshot(path=OUT + 'v586_dia_sin_dato_390.png')
            chk(not [e for e in errs if 'PAGEERR' in e], f'B4 ({W}): sin errores de página', errs[:2]); pg.context.close()

    print('FIN t49')
