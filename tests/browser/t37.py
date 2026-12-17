# v55: buscador de alojamiento (incidencias 54, 55, 62) y «Borrar mapa» (58).
# Lo que se prueba: una respuesta que llega tarde no pisa a la búsqueda nueva ni se guarda en otra ciudad; cancelar corta
# la búsqueda; cada falla tiene su mensaje y «Reintentar»; un alojamiento muy lejos del centro pide confirmación;
# resultados inválidos no se muestran; «Borrar mapa» avisa si no pudo borrar. Los servicios están simulados.
import sys, json, re, os; sys.path.insert(0,'/tmp/h8')
from urllib.parse import unquote
from h import *
from playwright.sync_api import sync_playwright
OK=lambda m: print('OK  ',m)
def FAIL(m): print('FALLA',m)
def chk(c,m,x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)))
def noerr(errs): return not [e for e in errs if 'PAGEERR' in e]

def feat(text, label, lng, lat): return {'id': 'poi.' + text, 'text': text, 'place_name': label, 'geometry': {'type': 'Point', 'coordinates': [lng, lat]}}
def mt_body(*fs): return json.dumps({'type': 'FeatureCollection', 'features': list(fs)})
EIFFEL = feat('Torre Eiffel', 'Torre Eiffel, 5 Avenue Anatole France, 75007 París, Francia', 2.2945, 48.8584)
LOUVRE = feat('Museo del Louvre', 'Museo del Louvre, Rue de Rivoli, 75001 París, Francia', 2.3376, 48.8606)
REIMS = feat('Hotel de la Cathédrale', 'Hotel de la Cathédrale, Reims, Francia', 4.0317, 49.2583)
COLOSEO = feat('Coliseo', 'Coliseo, Piazza del Colosseo, Roma, Italia', 12.4922, 41.8902)
TWO_LEGS = {'trip': {'city': 'paris', 'legs': [
    {'id': 'L1', 'city': 'paris', 'start': '2027-01-19', 'end': '2027-01-21', 'hotel': None},
    {'id': 'L2', 'city': 'roma', 'start': '2027-01-22', 'end': '2027-01-24', 'hotel': None}]}}

def ok_json(body): return lambda route: route.fulfill(status=200, content_type='application/json', body=body)
def status(code, body='{}', headers=None): return lambda route: route.fulfill(status=code, content_type='application/json', body=body, headers=headers or {})
def soltar(held):
    # v58.17: un pedido que la prueba deja colgado a propósito («colgado», o una respuesta tardía que no llegó a darse) queda pendiente en Playwright hasta que el proceso termina, y entonces la herramienta
    # imprime un CancelledError de cada uno (ruido de la herramienta, no de la app: pasa igual con la app de la v58.16; que se vea o no depende de detalles del apagado). Se los cierra antes de apagar el contexto.
    for r in held:
        try: r.abort()
        except Exception: pass

def legs(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))['trip']['legs']
def hres(pg): return pg.evaluate("(document.querySelector('#hres') || {innerText: ''}).innerText")
def nopt(pg): return pg.evaluate("document.querySelectorAll('#hres .hopt').length")
def toast_txt(pg): return pg.evaluate("document.querySelector('#toast').textContent")
def dlg_open(pg): return pg.evaluate("document.querySelector('#dlgback').classList.contains('open')")
def dlg_txt(pg): return pg.evaluate("document.querySelector('#dlg').innerText")
def overflow(pg): return pg.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1")
def start(pg, q, leg=None):
    pg.evaluate("App.hotelNext()" if leg is None else f"App.tab('dest'); App.hotelEdit('{leg}')"); pg.wait_for_selector('#hq'); pg.fill('#hq', q)
def settled(pg, timeout=8000):
    pg.wait_for_function("() => { const h = document.querySelector('#hres'); return !!h && h.textContent.trim().length > 0 && !/Buscando/.test(h.textContent); }", timeout=timeout)
    return hres(pg)
def seed_route(pg):
    pg.evaluate("""() => new Promise(res => { const r = indexedDB.open('viajes-rutas-cache', 1); r.onupgradeneeded = () => r.result.createObjectStore('routes');
      r.onsuccess = () => { const tx = r.result.transaction('routes', 'readwrite'); tx.objectStore('routes').put({ t: Date.now(), r: { coords: [[2.3, 48.85], [2.31, 48.86]], km: 1.2 } }, 'k-prueba'); tx.oncomplete = () => { r.result.close(); res(1); }; tx.onerror = () => res(0); }; r.onerror = () => res(0); })""")
def count_routes(pg):
    return pg.evaluate("""() => new Promise(res => { const r = indexedDB.open('viajes-rutas-cache', 1); r.onupgradeneeded = () => r.result.createObjectStore('routes');
      r.onsuccess = () => { const q = r.result.transaction('routes').objectStore('routes').count(); q.onsuccess = () => { r.result.close(); res(q.result); }; q.onerror = () => res(-1); }; r.onerror = () => res(-1); })""")

def sec(nombre):
    """Corre una sección; si se interrumpe (algo que debía estar en pantalla no está), lo anota como falla y sigue con la próxima."""
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:140])
    return deco

with sync_playwright() as p:
    b = browser(p)
    # ---------- una búsqueda nueva reemplaza a la anterior; la respuesta vieja no la pisa (54) ----------
    @sec('una búsqueda nueva reemplaza a la anterior; la respuesta vie')
    def _():
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            held, seen, cortadas, nom = [], [], [], []
            pg.on('requestfailed', lambda r: cortadas.append(r.url) if 'maptiler' in r.url else None)
            def mt_carrera(route):
                u = unquote(route.request.url); seen.append(u)
                if 'Eiffel' in u: held.append(route)                              # la primera búsqueda queda esperando
                else: route.fulfill(status=200, content_type='application/json', body=mt_body(LOUVRE))
            pg.route('**/api.maptiler.com/**', mt_carrera)
            pg.route('**/nominatim.openstreetmap.org/**', lambda r: (nom.append(1), r.abort()))
            setup(pg, 'paris')
            start(pg, 'Torre Eiffel'); pg.evaluate("App.searchHotel()"); pg.wait_for_timeout(300)
            chk(len(held) == 1 and 'Buscando' in hres(pg), f'{W} · 54: la primera búsqueda sigue esperando y se ve «Buscando…»', [len(held), hres(pg)])
            pg.fill('#hq', 'Louvre'); pg.evaluate("App.searchHotel()")
            txt = settled(pg)
            chk(nopt(pg) == 1 and 'Louvre' in txt, f'{W} · 54: la búsqueda nueva muestra su resultado', txt)
            try: held[0].fulfill(status=200, content_type='application/json', body=mt_body(EIFFEL)); tarde = 'ok'
            except Exception as e: tarde = 'ya cortada: ' + str(e)[:40]
            pg.wait_for_timeout(500)
            txt2 = hres(pg)
            chk(nopt(pg) == 1 and 'Louvre' in txt2 and 'Eiffel' not in txt2, f'{W} · 54: la respuesta vieja que llega tarde ({tarde}) no pisa a la nueva', txt2)
            chk(len(cortadas) >= 1, f'{W} · 54: la búsqueda vieja se cortó en la red (no solo se la ignora)', cortadas)
            chk(len(nom) == 0, f'{W} · 54: cortar una búsqueda no la manda a Nominatim', len(nom))
            pg.evaluate("App.chooseHotel(0)"); pg.wait_for_timeout(300)
            h = legs(pg)[0].get('hotel') or {}
            chk((h.get('label') or '').startswith('Museo del Louvre') and abs(h.get('lat', 0) - 48.8606) < 1e-6, f'{W} · 54: elegir guarda el resultado de la búsqueda vigente', h)
            chk(noerr(errs), f'{W} · 54: sin errores de página', errs[:2])
            soltar(held)
            pg.context.close()

    # ---------- cambiar de ciudad con una búsqueda en camino (54) ----------
    @sec('cambiar de ciudad con una búsqueda en camino (54)')
    def _():
        pg, errs = mk(b, 390)
        held, cortadas = [], []
        pg.on('requestfailed', lambda r: cortadas.append(r.url) if 'maptiler' in r.url else None)
        def mt_ciudades(route):
            u = unquote(route.request.url)
            if 'Eiffel' in u: held.append(route)
            else: route.fulfill(status=200, content_type='application/json', body=mt_body(COLOSEO))
        pg.route('**/api.maptiler.com/**', mt_ciudades)
        setup(pg, 'paris', extra=TWO_LEGS)
        start(pg, 'Torre Eiffel', 'L1'); pg.evaluate("App.searchHotel()"); pg.wait_for_timeout(300)
        pg.evaluate("App.hotelEdit('L2')"); pg.wait_for_selector('#hq'); pg.wait_for_timeout(200)
        try: held[0].fulfill(status=200, content_type='application/json', body=mt_body(EIFFEL))
        except Exception: pass
        pg.wait_for_timeout(500)
        chk(hres(pg).strip() == '' and nopt(pg) == 0, '54: la respuesta de París no aparece en la búsqueda de Roma', hres(pg))
        pg.evaluate("App.chooseHotel(0)"); pg.wait_for_timeout(200)
        lg = legs(pg)
        chk(not lg[0].get('hotel') and not lg[1].get('hotel'), '54: elegir con una búsqueda que ya no está vigente no guarda nada en ninguna ciudad', [lg[0].get('hotel'), lg[1].get('hotel')])
        chk('ya no está vigente' in toast_txt(pg), '54: …y avisa que hay que buscar de nuevo', toast_txt(pg))
        chk(len(cortadas) >= 1, '54: cambiar de ciudad corta la búsqueda en la red', cortadas)
        pg.fill('#hq', 'Coliseo'); pg.evaluate("App.searchHotel()"); settled(pg)
        pg.evaluate("App.chooseHotel(0)"); pg.wait_for_timeout(300)
        lg = legs(pg)
        chk(not lg[0].get('hotel') and (lg[1].get('hotel') or {}).get('label', '').startswith('Coliseo'), '54: una búsqueda nueva en Roma guarda el alojamiento en Roma (y París queda sin alojamiento)', [lg[0].get('hotel'), lg[1].get('hotel')])
        chk(noerr(errs), '54: sin errores de página', errs[:2])
        soltar(held)
        pg.context.close()

    # ---------- cancelar con la búsqueda en camino (54) ----------
    @sec('cancelar con la búsqueda en camino (54)')
    def _():
        pg, errs = mk(b, 390)
        held, cortadas = [], []
        pg.on('requestfailed', lambda r: cortadas.append(r.url) if 'maptiler' in r.url else None)
        pg.route('**/api.maptiler.com/**', lambda route: held.append(route))
        setup(pg, 'paris')
        start(pg, 'Torre Eiffel'); pg.evaluate("App.searchHotel()"); pg.wait_for_timeout(300)
        pg.evaluate("App.hotelCancel()"); pg.wait_for_timeout(300)
        try: held[0].fulfill(status=200, content_type='application/json', body=mt_body(EIFFEL))
        except Exception: pass
        pg.wait_for_timeout(400)
        chk(pg.evaluate("!document.querySelector('#hq')") and not (legs(pg)[0].get('hotel')), '54: «Cancelar» cierra la búsqueda y la respuesta que llega después no guarda nada')
        chk(len(cortadas) >= 1, '54: «Cancelar» corta el pedido en la red', cortadas)
        chk(noerr(errs), '54: sin errores de página', errs[:2])
        soltar(held)
        pg.context.close()

    # ---------- cada falla, su mensaje y «Reintentar» (62) ----------
    @sec('cada falla, su mensaje y «Reintentar» (62)')
    def _():
        casos = [
            ('sin conexión', None, None, None, r'No se pudo buscar.*conexión', True),
            ('demora', 'colgado', 'colgado', 300, r'tardó demasiado', True),
            ('servicio ocupado (429)', status(429), status(429), None, r'muy ocupado', True),
            ('servicio caído (503)', status(503), status(503), None, r'muy ocupado', True),
            ('acceso rechazado (403)', status(403), status(403), None, r'no está disponible', False),
            ('respuesta rara (404)', status(404), status(404), None, r'No se pudo buscar\.', True),
        ]
        for nombre, mt, nom, ms, rx, reintento in casos:
            for W in ((390, 1280) if nombre == 'sin conexión' else (390,)):
                pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
                held = []
                if mt: pg.route('**/api.maptiler.com/**', (lambda route: held.append(route)) if mt == 'colgado' else mt)
                if nom: pg.route('**/nominatim.openstreetmap.org/**', (lambda route: held.append(route)) if nom == 'colgado' else nom)
                setup(pg, 'paris')
                if ms: pg.evaluate("ms => { window.__belancoTune = { routeGapMs: 0, searchGapMs: 0, searchTimeoutMs: ms }; }", ms)
                start(pg, 'Torre Eiffel'); pg.evaluate("App.searchHotel()")
                txt = settled(pg)
                btn = pg.evaluate("[...document.querySelectorAll('#hres button')].some(x => /Reintentar/.test(x.textContent))")
                chk(re.search(rx, txt, re.S) is not None, f'{W} · 62: {nombre}: el mensaje explica qué pasó', txt)
                chk('mapa' in txt, f'{W} · 62: {nombre}: sugiere señalar el alojamiento en el mapa', txt)
                chk(btn == reintento, f'{W} · 62: {nombre}: {"tiene" if reintento else "no tiene"} el botón «Reintentar»', btn)
                chk(pg.evaluate("[...document.querySelectorAll('.hlinks button')].some(x => /Señalar en mapa/.test(x.textContent))"), f'{W} · 62: {nombre}: «Señalar en mapa» sigue ahí')
                chk(not overflow(pg), f'{W} · 62: {nombre}: sin desborde horizontal')
                if nombre == 'sin conexión' and W == 390:
                    pg.route('**/api.maptiler.com/**', ok_json(mt_body(EIFFEL)))      # vuelve la conexión
                    pg.click("#hres button:has-text('Reintentar')")
                    txt = settled(pg)
                    chk(nopt(pg) == 1 and 'Torre Eiffel' in txt, '390 · 62: «Reintentar» repite la búsqueda y ahora muestra el resultado', txt)
                chk(noerr(errs), f'{W} · 62: {nombre}: sin errores de página', errs[:2])
                soltar(held)
                pg.context.close()

    # ---------- resultados que no sirven (55) ----------
    @sec('resultados que no sirven (55)')
    def _():
        pg, errs = mk(b, 390)
        raros = [feat('Cero', 'Punto en el océano', 0, 0), feat('Fuera', 'Latitud imposible', 2.3, 999), feat('', '', 2.3, 48.8), LOUVRE]
        pg.route('**/api.maptiler.com/**', ok_json(mt_body(*raros)))
        setup(pg, 'paris')
        start(pg, 'algo'); pg.evaluate("App.searchHotel()"); txt = settled(pg)
        chk(nopt(pg) == 1 and 'Louvre' in txt and 'océano' not in txt and 'imposible' not in txt, '55: los resultados con coordenadas imposibles o sin nombre no se muestran', txt)
        chk(noerr(errs), '55: sin errores de página', errs[:2])
        pg.context.close()

    # ---------- alojamiento muy lejos del centro (55) ----------
    @sec('alojamiento muy lejos del centro (55)')
    def _():
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            pg.route('**/api.maptiler.com/**', ok_json(mt_body(REIMS, EIFFEL)))
            setup(pg, 'paris')
            start(pg, 'Hotel Cathédrale'); pg.evaluate("App.searchHotel()"); settled(pg)
            pg.evaluate("App.chooseHotel(1)"); pg.wait_for_timeout(300)
            chk(not dlg_open(pg) and (legs(pg)[0].get('hotel') or {}).get('label', '').startswith('Torre Eiffel'), f'{W} · 55: un alojamiento cerca del centro se guarda sin preguntar', [dlg_open(pg), legs(pg)[0].get('hotel')])
            pg.evaluate("App.hotelEdit('L')"); pg.wait_for_selector('#hq'); pg.fill('#hq', 'Hotel Cathédrale'); pg.evaluate("App.searchHotel()"); settled(pg)
            pg.evaluate("App.chooseHotel(0)"); pg.wait_for_timeout(300)
            chk(dlg_open(pg) and re.search(r'\d+ km', dlg_txt(pg)) and 'París' in dlg_txt(pg), f'{W} · 55: uno a más de 60 km del centro pide confirmación (dice cuántos km y de qué ciudad)', dlg_txt(pg))
            chk((legs(pg)[0].get('hotel') or {}).get('label', '').startswith('Torre Eiffel'), f'{W} · 55: mientras no se confirma, se conserva el alojamiento anterior', legs(pg)[0].get('hotel'))
            chk(not overflow(pg), f'{W} · 55: la confirmación no genera desborde horizontal')
            pg.click('#dlgNo'); pg.wait_for_timeout(300)
            chk(not dlg_open(pg) and nopt(pg) == 2 and (legs(pg)[0].get('hotel') or {}).get('label', '').startswith('Torre Eiffel'), f'{W} · 55: «Elegir otro» cierra el aviso, deja los resultados a la vista y no cambia nada', [dlg_open(pg), nopt(pg)])
            pg.evaluate("App.chooseHotel(0)"); pg.wait_for_timeout(200); pg.click('#dlgYes'); pg.wait_for_timeout(400)
            h = legs(pg)[0].get('hotel') or {}
            chk(not dlg_open(pg) and h.get('label', '').startswith('Hotel de la Cathédrale') and abs(h.get('lat', 0) - 49.2583) < 1e-6, f'{W} · 55: «Sí, usarlo» lo guarda', h)
            chk(noerr(errs), f'{W} · 55: sin errores de página', errs[:2])
            pg.context.close()

    # ---------- «Borrar mapa» y «Restablecer»: avisan lo que pasó de verdad (58) ----------
    @sec('«Borrar mapa» y «Restablecer»: avisan lo que pasó de verdad ')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'paris')
        seed_route(pg)
        chk(count_routes(pg) >= 1, '58: (preparación) hay una ruta guardada en el teléfono', count_routes(pg))
        pg.evaluate("App.offClear()")
        pg.wait_for_function("document.querySelector('#toast').textContent.length > 0")
        chk('Borré el mapa y las fotos' in toast_txt(pg) and count_routes(pg) == 0, '58: «Borrar mapa» borra de verdad y lo dice', [toast_txt(pg), count_routes(pg)])
        seed_route(pg)
        pg.evaluate("(() => { IDBObjectStore.prototype.clear = function () { this.transaction.abort(); }; })()")      # el teléfono no deja borrar
        pg.evaluate("document.querySelector('#toast').textContent = ''"); pg.evaluate("App.offClear()")
        pg.wait_for_function("document.querySelector('#toast').textContent.length > 0")
        chk('No pude borrar' in toast_txt(pg) and 'Borré el mapa' not in toast_txt(pg) and count_routes(pg) >= 1, '58: si el teléfono no deja borrar, no dice «Borré…»: avisa que no pudo', [toast_txt(pg), count_routes(pg)])
        pg.evaluate("document.querySelector('#toast').textContent = ''"); pg.evaluate("App.offReset()")
        pg.wait_for_selector('#dlgYes'); pg.click('#dlgYes')
        pg.wait_for_function("document.querySelector('#toast').textContent.length > 0")
        chk('no pude borrar' in toast_txt(pg).lower() and 'Listo' not in toast_txt(pg), '58: «Restablecer» tampoco dice «Listo» si no pudo borrar los trazados', toast_txt(pg))
        chk(noerr(errs), '58: sin errores de página', errs[:2])
        pg.context.close()

        pg, errs = mk(b, 390)
        setup(pg, 'paris')
        pg.evaluate("App.offReset()"); pg.wait_for_selector('#dlgYes'); pg.click('#dlgYes')
        pg.wait_for_function("document.querySelector('#toast').textContent.length > 0")
        chk('Listo' in toast_txt(pg), '58: «Restablecer» sin problemas dice «Listo…»', toast_txt(pg))
        chk(noerr(errs), '58: sin errores de página', errs[:2])
        pg.context.close()

    b.close()
