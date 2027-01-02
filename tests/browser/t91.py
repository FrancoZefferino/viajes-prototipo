# v58.73 · El alojamiento no se corre solo (pedido de Franco, 2/1/2027: «Eso tendría que quedar fijo. Que no se corra "tan fácil"»).
# Hasta la v58.72 el ícono de la cama se arrastraba en el mapa: al mover el mapa con el dedo encima, el alojamiento quedaba en otro lugar (a Franco se le corrió 3 km) y se
# guardaba en el momento. Ahora está fijo: se cambia solo a propósito, desde su tarjeta («Cambiar»).
# A. En el celular: pasar el dedo desde el ícono (también dejándolo apretado antes) mueve el mapa, no el alojamiento; no se guarda nada ni sale un aviso. El ícono acompaña al mapa.
# B. En la computadora, lo mismo con el mouse; el ícono no invita a arrastrarlo.
# C. La tarjeta del alojamiento no dice que se arrastra: dice cómo cambiarlo. «Cambiar» → «Señalar en mapa» → tocar el mapa lo deja donde se tocó, también al recargar.
# En todas: sin errores de página.
import sys, json; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:500]))

HOTEL = {'lat': 48.8590, 'lng': 2.3283, 'label': 'Hotel de prueba'}
DIA = [{'id': 'louvre', 'day': 0}, {'id': 'notredame', 'day': 0}]
def guardado(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))['trip']['legs'][0]['hotel']
def caja(pg, que='.hotel-mk'): return pg.evaluate("q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }", que)
LOUVRE = '.mk[title="Museo del Louvre"]'   # otro pin: si se mueve, se movió el mapa (y no solo el ícono)
def aviso(pg): return pg.evaluate("(() => { const e = document.getElementById('toast'); return e ? e.textContent : ''; })()")
def igual(a, b): return abs(a['lat'] - b['lat']) < 1e-9 and abs(a['lng'] - b['lng']) < 1e-9 and a.get('label') == b.get('label')
def dedo(pg, desde, hasta, espera=0):
    """un dedo que se apoya, espera (ms), se mueve y se levanta"""
    c = pg.context.new_cdp_session(pg)
    c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': desde[0], 'y': desde[1]}]}); pg.wait_for_timeout(espera + 30)
    for i in range(1, 11):
        c.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': desde[0] + (hasta[0] - desde[0]) * i / 10, 'y': desde[1] + (hasta[1] - desde[1]) * i / 10}]}); pg.wait_for_timeout(20)
    pg.wait_for_timeout(150)   # el dedo quieto antes de levantarlo: sin envión
    c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); pg.wait_for_timeout(700); c.detach()
def raton(pg, desde, hasta):
    pg.mouse.move(*desde); pg.mouse.down(); pg.wait_for_timeout(60); pg.mouse.move(*hasta, steps=10); pg.wait_for_timeout(150); pg.mouse.up(); pg.wait_for_timeout(700)
def en_el_mapa(pg):
    pg.evaluate("App.tab('map')"); pg.wait_for_timeout(900)
    pg.wait_for_function("() => { const e = document.querySelector('.hotel-mk'); return !!e && e.getClientRects().length > 0; }")

with sync_playwright() as p:
    b = browser(p)
    # A
    pg, errs = mk(b, 390)
    setup(pg, city='paris', s='2027-05-10', e='2027-05-12', assign=DIA, hotel=HOTEL); en_el_mapa(pg)
    for nombre, espera in (('pasar el dedo desde el ícono', 0), ('dejarlo apretado y después moverlo', 700)):
        a = caja(pg); m = caja(pg, LOUVRE); dedo(pg, a, (a[0] + 60, a[1] + 80), espera); z = caja(pg); n = caja(pg, LOUVRE)
        chk(igual(guardado(pg), HOTEL), f'A · {nombre}: el alojamiento queda donde estaba', guardado(pg))
        chk(all(abs(y[0] - x[0] - 60) <= 12 and abs(y[1] - x[1] - 80) <= 12 for x, y in ((a, z), (m, n))), f'A · {nombre}: se mueve el mapa, y el ícono lo acompaña', [a, z, m, n])
        chk('ajustada' not in aviso(pg), f'A · {nombre}: no aparece ningún aviso de que se movió', aviso(pg))
    pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1000)
    chk(igual(guardado(pg), HOTEL), 'A · al recargar sigue donde estaba', guardado(pg))
    # C
    pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(600)
    txt = pg.inner_text('.desthotel')
    chk('arrastr' not in txt.lower() and 'Cambiar' in txt and 'Hotel de prueba' in txt, 'C · la tarjeta nombra el alojamiento, no dice que se arrastra y ofrece «Cambiar»', txt)
    chk('queda fijo' in txt.lower(), 'C · …y dice que queda fijo en el mapa', txt)
    pg.click('.desthotel button:has-text("Cambiar")'); pg.wait_for_timeout(300)
    pg.click('.hlinks button:has-text("Señalar en mapa")'); pg.wait_for_timeout(900)
    pg.touchscreen.tap(195, 420); pg.wait_for_timeout(900)
    h = guardado(pg)
    chk(not igual(h, HOTEL) and abs(h['lat'] - 48.86) < 0.2 and abs(h['lng'] - 2.33) < 0.2, 'C · «Cambiar» → «Señalar en mapa» → tocar el mapa: el alojamiento queda donde se tocó', h)
    pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1000)
    chk(igual(guardado(pg), h), 'C · …y sigue ahí al recargar', guardado(pg))
    chk(not errs, 'A y C · sin errores de página', errs[:3]); pg.context.close()
    # B
    pg, errs = mk(b, 1280, 800, mobile=False)
    setup(pg, city='paris', s='2027-05-10', e='2027-05-12', assign=DIA, hotel=HOTEL); pg.wait_for_selector('.hotel-mk')
    a = caja(pg); m = caja(pg, LOUVRE); raton(pg, a, (a[0] + 70, a[1] + 60)); z = caja(pg); n = caja(pg, LOUVRE)
    chk(igual(guardado(pg), HOTEL), 'B · con el mouse, arrastrar desde el ícono no cambia el alojamiento', guardado(pg))
    chk(all(abs(y[0] - x[0] - 70) <= 12 and abs(y[1] - x[1] - 60) <= 12 for x, y in ((a, z), (m, n))), 'B · …mueve el mapa, y el ícono lo acompaña', [a, z, m, n])
    chk('arrastr' not in pg.get_attribute('.hotel-mk', 'title').lower() and 'grab' not in pg.evaluate("getComputedStyle(document.querySelector('.hotel-mk')).cursor"), 'B · el ícono no invita a arrastrarlo (ni el cartel ni el cursor)', pg.get_attribute('.hotel-mk', 'title'))
    chk(not errs, 'B · sin errores de página', errs[:3]); pg.context.close()
    b.close()
