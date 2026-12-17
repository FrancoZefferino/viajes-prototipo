# v58.18 · Entradas: cada entrada lleva una foto chica del lugar (si no hay foto, el ícono de su categoría) y las fotos aparecen solas cuando llegan.
# Franco lo pidió el 17/12 mirando la pantalla Entradas en el iPhone («en entradas se podrá agregar una pequeña foto también? Hoy no muestra»).
# Se simula Wikipedia (qué foto tiene cada título) y upload.wikimedia.org (la imagen); la imagen se sirve con un ancho de la lista (250 px).
import sys, json, re, time, base64, urllib.parse; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:300]))
def sec(nombre):
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:200])
    return deco

PNG = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')
H_ = 'https://upload.wikimedia.org/wikipedia/commons/thumb/'
FOTO_COL, FOTO_FORO = H_ + 'a/ab/Colosseo.jpg/250px-Colosseo.jpg', H_ + 'c/cd/Foro.jpg/250px-Foro.jpg'
FOTOS = {'Colosseum': FOTO_COL, 'Roman Forum': FOTO_FORO}          # el Panteón existe en Wikipedia pero sin foto
PEDIDOS = []                                                        # los títulos que la app le pidió a Wikipedia
RETENER, PENDIENTES = [False], []                                   # con RETENER, las respuestas de Wikipedia esperan hasta que la prueba las suelta
def titulos(u): return urllib.parse.parse_qs(urllib.parse.urlparse(u).query).get('titles', [''])[0].split('|')
def soltar():
    RETENER[0] = False
    while PENDIENTES: responder(PENDIENTES.pop(0))
def wiki_fotos(r):
    if r.request.url and 'prop=pageimages' in r.request.url and 'titles=' in r.request.url: PEDIDOS.extend(titulos(r.request.url))
    if RETENER[0]: PENDIENTES.append(r); return
    responder(r)
def responder(r):
    u = r.request.url
    q = urllib.parse.parse_qs(urllib.parse.urlparse(u).query)
    if q.get('prop', [''])[0] == 'pageimages' and 'titles' in q:
        paginas = {}
        for i, t in enumerate(titulos(u)):
            pg = {'pageid': 100 + i, 'title': t}
            if t in FOTOS: pg['thumbnail'] = {'source': FOTOS[t], 'width': 250, 'height': 167}
            paginas[str(100 + i)] = pg
        cuerpo = {'query': {'pages': paginas}}
    else: cuerpo = {'query': {'pages': {}}}
    r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps(cuerpo))
INTENTOS = []                                                       # las fotos que la app intentó bajar y no existían (404)
def foto_ok(r): r.fulfill(status=200, content_type='image/png', body=PNG)
def foto_rota(r): INTENTOS.append(r.request.url); r.fulfill(status=404, body='')
def hasta(pg, f, ms=8000):
    """Espera hasta que f() sea verdadera (se mira cada 100 ms) en vez de dormir un tiempo fijo: con la máquina cargada la prueba no falla por apuro. Devuelve lo que valga f() al final."""
    t0 = time.time()
    while time.time() - t0 < ms / 1000:
        if f(): return True
        pg.wait_for_timeout(100)
    return bool(f())

TK = lambda i, pid, t: {'id': i, 'placeId': pid, 'date': '2027-01-19', 'time': t, 'provider': 'Civitatis', 'qty': 2, 'price': 32, 'code': 'CIV-ABC123', 'holder': 'Franco'}
ENTRADAS = [TK('t1', 'r-coliseo', '09:00'), TK('t2', 'r-foro', '11:00'), TK('t3', 'r-panteon', '13:00')]
PROPIO = {'id': 'u1', 'city': 'roma', 'name': 'Café de la esquina', 'cat': 'restaurante', 'lat': 41.9, 'lng': 12.49, 'visit': 45, 'price': None, 'note': 'Pedir el café'}

def abrir(b, W, wiki=None, fotos=foto_ok, tickets=None, extra=None, thumbs=None):
    RETENER[0] = False; PENDIENTES.clear(); INTENTOS.clear()         # (si una sección anterior se cortó a la mitad, no arrastra el «retener» ni los pedidos)
    mobile = W < 600
    pg, errs = mk(b, W, 844 if mobile else 800, mobile, wiki=wiki)
    if fotos: pg.route('**/upload.wikimedia.org/**', fotos)        # (pisa la que registra mk(), que las corta todas)
    setup(pg, 'roma', '2027-01-19', '2027-01-25', [], None, tickets if tickets is not None else ENTRADAS, extra)
    if thumbs is not None:
        pg.evaluate("t => localStorage.setItem('viajes-thumbs-v1', JSON.stringify(t))", thumbs); pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900)
    return pg, errs
def card(pg, nombre): return pg.locator(f'.tk:has(h4:has-text("{nombre}"))')
def fotos_de(pg): return pg.eval_on_selector_all('.tk .tkth img', "els => els.map(e => ({src: e.getAttribute('src'), w: e.naturalWidth, alt: e.getAttribute('alt')}))")
def cargadas(pg, n): f = fotos_de(pg); return len(f) == n and all(x['w'] > 0 for x in f)
def caja(pg, sel):
    return pg.evaluate("s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return {x: r.x, y: r.y, w: r.width, h: r.height, b: r.bottom, r: r.right}; }", sel)

with sync_playwright() as p:
    b = browser(p)
    for W in (360, 390, 1280):
        tag = str(W)

        @sec(f'{tag} · las fotos llegan solas')
        def _():
            PEDIDOS.clear(); PENDIENTES.clear()
            pg, errs = abrir(b, W, wiki=wiki_fotos)
            PEDIDOS.clear(); RETENER[0] = True                       # Wikipedia no contesta hasta que la prueba lo decida
            pg.evaluate("App.tab('tickets')"); hasta(pg, lambda: len(PENDIENTES) >= 1)
            chk(pg.locator('.tk').count() == 3, f'{tag}: Entradas muestra las 3 entradas del día', pg.locator('.tk').count())
            chk(pg.locator('.tk .tkth').count() == 3, f'{tag}: cada entrada tiene su lugar para la foto chica (.tkth), también antes de que llegue la foto', pg.locator('.tk .tkth').count())
            chk(len(fotos_de(pg)) == 0 and len(PENDIENTES) >= 1, f'{tag}: mientras Wikipedia no contesta, se ve el ícono y no hay fotos', [fotos_de(pg), len(PENDIENTES)])
            soltar(); hasta(pg, lambda: cargadas(pg, 2))
            f = fotos_de(pg)
            chk(sorted(x['src'] for x in f) == sorted([FOTO_COL, FOTO_FORO]), f'{tag}: cuando llegan las fotos, el Coliseo y el Foro las muestran solos (sin tocar nada)', f)
            chk(len(f) == 2 and all(x['w'] > 0 for x in f), f'{tag}: …y las imágenes cargaron de verdad (naturalWidth > 0)', f)
            chk(all(x['alt'] == '' for x in f), f'{tag}: …como decoración (alt vacío: el nombre ya está escrito al lado)', f)
            chk(card(pg, 'Coliseo').locator('.tkth img').count() == 1 and card(pg, 'Foro Romano').locator('.tkth img').count() == 1, f'{tag}: cada foto está en la entrada de su lugar')
            pan = card(pg, 'Panteón')
            chk(pan.count() == 1 and pan.locator('.tkth img').count() == 0 and pan.locator('.tkth .th svg').count() >= 1 and pan.locator('.tkth .th.has').count() == 0, f'{tag}: el Panteón (Wikipedia no tiene foto) muestra el ícono de su categoría')
            chk(sorted(PEDIDOS) == ['Colosseum', 'Pantheon, Rome', 'Roman Forum'], f'{tag}: se le pidió a Wikipedia solo lo de las 3 entradas, una vez cada título', sorted(PEDIDOS))
            chk(pg.evaluate("document.documentElement.scrollWidth <= innerWidth"), f'{tag}: la pantalla no se desborda hacia el costado', pg.evaluate("[document.documentElement.scrollWidth, innerWidth]"))
            chk(not errs, f'{tag}: las fotos llegan solas · sin errores de página', errs[:2])
            pg.context.close()

        @sec(f'{tag} · la forma de la tarjeta')
        def _():
            pg, errs = abrir(b, W, wiki=wiki_fotos)
            pg.evaluate("App.tab('tickets')"); hasta(pg, lambda: cargadas(pg, 2))            # se mide con las fotos ya puestas
            t = caja(pg, '.tk .time'); th = caja(pg, '.tk .tkth'); gr = caja(pg, '.tk .grow'); tk = caja(pg, '.tk')
            chk(t and th and gr and tk, f'{tag}: la hora, la foto chica y el texto están a la vista', [t, th, gr])
            if t and th and gr and tk:
                chk(abs(th['w'] - 56) <= 1 and abs(th['h'] - 56) <= 1, f'{tag}: la foto chica mide 56 × 56', th)
                chk(th['y'] >= t['b'] - 1 and abs(th['x'] - t['x']) <= 1, f'{tag}: está debajo de la hora, en la misma columna', [t, th])
                chk(gr['x'] >= th['r'] + 8, f'{tag}: el texto queda a la derecha de la columna de la hora y la foto', [th, gr])
                chk(gr['w'] >= (200 if W < 600 else 300), f'{tag}: el texto no queda angosto (ancho {gr["w"]:.0f} px)', gr)
                chk(th['b'] <= tk['b'] - 8, f'{tag}: la foto cabe dentro de la tarjeta sin tocar el borde de abajo', [th, tk])
            chk(pg.locator('.tk .pdfbtn').count() == 3 and pg.locator('.tk .time').first.is_visible(), f'{tag}: «Ver entrada» y la hora siguen donde estaban')
            chk(not errs, f'{tag}: la forma de la tarjeta · sin errores de página', errs[:2])
            pg.context.close()

        @sec(f'{tag} · sin Wikipedia')
        def _():
            pg, errs = abrir(b, W, wiki=None)               # mk() corta Wikipedia y Wikimedia
            pg.evaluate("App.tab('tickets')"); hasta(pg, lambda: pg.locator('.tk .tkth').count() == 3); pg.wait_for_timeout(800)
            chk(pg.locator('.tk .tkth').count() == 3 and pg.locator('.tk .tkth .th svg').count() >= 3 and len(fotos_de(pg)) == 0, f'{tag}: sin Wikipedia las 3 entradas muestran el ícono de su lugar', pg.locator('.tk .tkth .th').count())
            chk(pg.evaluate("document.documentElement.scrollWidth <= innerWidth"), f'{tag}: sin Wikipedia · la pantalla no se desborda')
            pg.evaluate("App.ticket('t1')"); hasta(pg, lambda: 'Coliseo' in pg.locator('#modal').inner_text())
            chk(pg.locator('#modal .tkt, #modal').count() >= 1 and 'Coliseo' in pg.locator('#modal').inner_text(), f'{tag}: «Ver entrada» abre la entrada igual', pg.locator('#modal').inner_text()[:80])
            chk(not errs, f'{tag}: sin Wikipedia · sin errores de página', errs[:2])
            pg.context.close()

        @sec(f'{tag} · una foto que no carga')
        def _():
            pg, errs = abrir(b, W, wiki=wiki_fotos, fotos=foto_rota)
            pg.evaluate("App.tab('tickets')"); hasta(pg, lambda: len(INTENTOS) >= 2); hasta(pg, lambda: pg.locator('.tk .tkth .th.has').count() == 0)
            chk(sorted(set(INTENTOS)) == sorted([FOTO_COL, FOTO_FORO]), f'{tag}: (antes de mirar el ícono) la app intentó bajar las dos fotos y no existían', INTENTOS)
            chk(len(fotos_de(pg)) == 0 and pg.locator('.tk .tkth .th.has').count() == 0 and pg.locator('.tk .tkth .th svg').count() >= 3, f'{tag}: si la imagen no carga, la foto se saca y vuelve el ícono (nada de cuadro roto con el texto de la foto)', fotos_de(pg))
            chk(pg.evaluate("document.documentElement.scrollWidth <= innerWidth"), f'{tag}: foto que no carga · la pantalla no se desborda')
            pg.context.close()

        @sec(f'{tag} · lugar propio y lugar que no está')
        def _():
            PEDIDOS.clear(); RETENER[0] = False
            ent = [TK('t1', 'u1', '10:00'), TK('t2', 'ya-no-existe', '12:00')]
            pg, errs = abrir(b, W, wiki=wiki_fotos, tickets=ent, extra={'myPlaces': [PROPIO]})
            PEDIDOS.clear()                                          # (al abrir, la app ya pidió la foto de portada de Roma —«Colosseum» y «Rome»—: eso no es de Entradas)
            pg.evaluate("App.tab('tickets')"); hasta(pg, lambda: pg.locator('.tk .tkth').count() == 2); pg.wait_for_timeout(800)
            chk(pg.locator('.tk').count() == 2 and pg.locator('.tk .tkth').count() == 2 and len(fotos_de(pg)) == 0, f'{tag}: un lugar propio y un lugar que ya no está: las dos tarjetas con el ícono, sin foto', pg.locator('.tk .tkth').count())
            chk(pg.locator('.tk .tkth .th svg').count() >= 2, f'{tag}: …y los dos con su ícono')
            chk('Café de la esquina' in pg.locator('.tk').first.inner_text() and 'Lugar' in pg.locator('.tk').nth(1).inner_text(), f'{tag}: …y los textos de siempre', pg.locator('.tk').all_inner_texts())
            chk(PEDIDOS == [], f'{tag}: ninguno de los dos le pide nada a Wikipedia (no tienen artículo)', PEDIDOS)
            chk(not errs, f'{tag}: lugar propio · sin errores de página', errs[:2])
            pg.context.close()

        @sec(f'{tag} · lo que quedó guardado con el ancho viejo')
        def _():
            PEDIDOS.clear(); RETENER[0] = False
            viejo = {'r-coliseo': H_ + 'a/ab/Colosseo.jpg/240px-Colosseo.jpg', 'r-foro': H_ + 'c/cd/Foro.jpg/240px-Foro.jpg', 'r-panteon': ''}
            pg, errs = abrir(b, W, wiki=None, thumbs=viejo)
            pg.evaluate("App.tab('tickets')"); hasta(pg, lambda: cargadas(pg, 2))
            f = fotos_de(pg)
            chk(sorted(x['src'] for x in f) == sorted([FOTO_COL, FOTO_FORO]), f'{tag}: las fotos guardadas con 240 px se muestran con 250 px (un ancho que Wikimedia acepta), aun sin Wikipedia', f)
            chk(len(f) == 2 and all(x['w'] > 0 for x in f), f'{tag}: …y cargan', f)
            chk(not errs, f'{tag}: ancho viejo · sin errores de página', errs[:2])
            pg.context.close()

    b.close()
