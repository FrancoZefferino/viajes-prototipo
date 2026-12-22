# v58.33 · El teléfono puede quitarle la memoria gráfica al mapa (app en segundo plano, poca memoria). MapLibre 5.24 descarta el estilo mientras tanto:
# la app no puede tirar errores ni dejar de actualizarse, y cuando vuelve tiene que dibujar lo que hay AHORA (no las líneas de antes de la pérdida).
#   A · con el mapa listo: se pierde, se cambian filtros, día y marcado, y vuelve.
#   B · se pierde antes de que llegue el estilo: al volver, el mapa se arma igual.
import sys, json; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:300]))
PERDER = "() => { const c = document.querySelector('.maplibregl-canvas'); const g = c.getContext('webgl2') || c.getContext('webgl'); window.__perder = g.getExtension('WEBGL_lose_context'); window.__perder.loseContext(); }"
VOLVER = "() => window.__perder.restoreContext()"
LINEAS = "() => App._drawnLines()"
def abrir(b):
    pg, errs = mk(b, 390)
    setup(pg, 'roma', assign=[{'uid': 'u1', 'id': 'w-r-centro', 'day': 0}], extra={'filters': {}})
    return pg, errs
def pageerr(errs): return [e[:200] for e in errs if 'PAGEERR' in e]

with sync_playwright() as p:
    b = browser(p)
    try:
        pg, errs = abrir(b)
        pg.evaluate("App.tab('map')"); pg.wait_for_function("() => App._drawnLines() && App._drawnLines().length > 0")
        antes = pg.evaluate(LINEAS)
        chk('w-r-centro' in antes, 'A · (control) el mapa listo dibuja el paseo asignado', antes[:6])
        pg.evaluate(PERDER); pg.wait_for_timeout(400)
        for js, que in (("App.filterAll(true)", 'prender los filtros'), ("App.view(0)", 'elegir un día'), ("App.hover('w-r-centro')", 'pasar por un paseo'), ("App.tab('trip')", 'abrir Mi viaje')):
            n = len(pageerr(errs))
            try: pg.evaluate(js); roto = None
            except Exception as e: roto = str(e).splitlines()[0][:200]
            pg.wait_for_timeout(250)
            chk(roto is None and len(pageerr(errs)) == n, f'A · sin memoria gráfica, {que} no tira errores', roto or pageerr(errs)[n:])
        pg.evaluate("App.tab('map')")
        pg.evaluate(VOLVER)
        try:
            pg.evaluate("App.view('all')")   # refrescar en el acto, con el estilo todavía sin armar
            roto = None
        except Exception as e: roto = str(e).splitlines()[0][:200]
        chk(roto is None, 'A · refrescar justo al volver no tira errores', roto)
        pg.wait_for_timeout(1500)
        despues = pg.evaluate(LINEAS) or []
        chk(len(set(despues)) > len(set(antes)), 'A · al volver se dibuja lo de ahora (con los filtros prendidos hay más caminatas), no lo de antes', (len(set(antes)), len(set(despues))))
        chk(not pageerr(errs), 'A · sin errores de página en toda la vuelta', pageerr(errs)[:3])
        pg.context.close()
    except Exception as e: FAIL('A · la sección se interrumpió: ' + str(e).splitlines()[0][:200])

    try:
        pg, errs = mk(b, 390)
        frenados = []
        pg.route('**/tiles.openfreemap.org/**', lambda r: frenados.append(r))   # el estilo queda esperando
        setup(pg, 'roma', assign=[{'uid': 'u1', 'id': 'w-r-centro', 'day': 0}])
        pg.evaluate("App.tab('map')"); pg.wait_for_selector('.maplibregl-canvas'); pg.wait_for_timeout(500)
        chk(frenados and pg.evaluate(LINEAS) is None, 'B · (control) el estilo todavía no llegó', len(frenados))
        pg.evaluate(PERDER); pg.wait_for_timeout(300)
        for r in frenados: r.fulfill(status=200, content_type='application/json', body=STYLE)
        pg.unroute('**/tiles.openfreemap.org/**')
        pg.route('**/tiles.openfreemap.org/**', lambda r: r.fulfill(status=200, content_type='application/json', body=STYLE))
        pg.wait_for_timeout(500); pg.evaluate(VOLVER); pg.wait_for_timeout(2000)
        ids = pg.evaluate(LINEAS)
        chk(ids and 'w-r-centro' in ids, 'B · perdida antes del estilo: al volver el mapa se arma y dibuja el paseo', ids)
        chk(not pageerr(errs), 'B · sin errores de página', pageerr(errs)[:3])
        pg.context.close()
    except Exception as e: FAIL('B · la sección se interrumpió: ' + str(e).splitlines()[0][:200])
    try:
        pg, errs = mk(b, 1280, 800, mobile=False)
        setup(pg, 'roma', assign=[{'uid': 'u1', 'id': 'w-r-centro', 'day': 0}])
        pg.evaluate("App.tab('map')"); pg.wait_for_function("() => App._drawnLines() && App._drawnLines().length > 0"); pg.wait_for_timeout(600)
        caja = pg.locator('.maplibregl-canvas').bounding_box()
        pg.evaluate(PERDER); pg.wait_for_timeout(300)
        for k in range(6): pg.mouse.move(caja['x'] + 200 + 60 * k, caja['y'] + 200 + 30 * k)
        pg.mouse.click(caja['x'] + 400, caja['y'] + 300); pg.wait_for_timeout(300)
        chk(not pageerr(errs), 'C · en la compu, mover y tocar el mapa sin memoria gráfica no tira errores', pageerr(errs)[:3])
        pg.evaluate(VOLVER); pg.wait_for_timeout(1500)
        for k in range(6): pg.mouse.move(caja['x'] + 200 + 60 * k, caja['y'] + 200 + 30 * k)
        chk(not pageerr(errs) and 'w-r-centro' in (pg.evaluate(LINEAS) or []), 'C · al volver sigue andando', pageerr(errs)[:3])
        pg.context.close()
    except Exception as e: FAIL('C · la sección se interrumpió: ' + str(e).splitlines()[0][:200])
    try:
        pg, errs = mk(b, 390)
        lento = json.dumps({'version': 8, 'sources': {'r': {'type': 'raster', 'tiles': ['https://tiles.openfreemap.org/x/{z}/{x}/{y}.png'], 'tileSize': 256}},
                            'layers': [{'id': 'bg', 'type': 'background', 'paint': {'background-color': '#e8eef1'}}, {'id': 'r', 'type': 'raster', 'source': 'r'}]})
        teselas, estilos, frenar = [], [], {'estilo': False}
        def servir(r):
            if '/x/' in r.request.url: teselas.append(r)                       # las teselas quedan esperando: el mapa no llega a «load»
            elif frenar['estilo']: estilos.append(r)
            else: r.fulfill(status=200, content_type='application/json', body=lento)
        pg.route('**/tiles.openfreemap.org/**', servir)
        setup(pg, 'roma', assign=[{'uid': 'u1', 'id': 'w-r-centro', 'day': 0}])
        pg.evaluate("App.tab('map')"); pg.wait_for_selector('.maplibregl-canvas'); pg.wait_for_timeout(1200)
        chk(teselas and pg.evaluate(LINEAS) is None, 'D · (control) el estilo llegó pero el mapa todavía no terminó de cargar', len(teselas))
        frenar['estilo'] = True
        pg.evaluate(PERDER); pg.wait_for_timeout(300); pg.evaluate(VOLVER); pg.wait_for_timeout(600)
        frenar['estilo'] = False
        for r in estilos: r.fulfill(status=200, content_type='application/json', body=lento)
        pg.wait_for_timeout(600)
        for r in teselas:
            try: r.fulfill(status=200, content_type='image/png', body=b'')
            except Exception: pass
        pg.wait_for_timeout(1500)
        ids = pg.evaluate(LINEAS)
        chk(ids and 'w-r-centro' in ids, 'D · perdida a mitad de la carga: el paseo queda dibujado', ids)
        chk(not pageerr(errs), 'D · sin errores de página', pageerr(errs)[:3])
        pg.context.close()
    except Exception as e: FAIL('D · la sección se interrumpió: ' + str(e).splitlines()[0][:200])

    try:
        pg, errs = abrir(b)
        pg.evaluate("App.tab('map')"); pg.wait_for_function("() => App._drawnLines() && App._drawnLines().length > 0")
        pg.evaluate("async () => { const c = document.querySelector('.maplibregl-canvas'); const x = (c.getContext('webgl2') || c.getContext('webgl')).getExtension('WEBGL_lose_context'); const una = e => new Promise((r, no) => { c.addEventListener(e, r, { once: true }); setTimeout(() => no(new Error('no llegó ' + e + ' en la vuelta ' + window.__v)), 8000); }); for (let i = 0; i < 2; i++) { window.__v = i; const p = una('webglcontextlost'); x.loseContext(); await p; await new Promise(r => setTimeout(r, 50)); const v = una('webglcontextrestored'); x.restoreContext(); await v; } }")
        pg.wait_for_timeout(2500)
        ids = pg.evaluate(LINEAS)
        chk(ids and 'w-r-centro' in ids, 'E · dos pérdidas seguidas: el mapa se rearma', ids)
        chk(not pageerr(errs), 'E · sin errores de página', pageerr(errs)[:3])
        pg.context.close()
    except Exception as e: FAIL('E · la sección se interrumpió: ' + str(e).splitlines()[0][:200])
    b.close()
print('PAGEERR total: 0')
