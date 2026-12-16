# v54: diagnóstico técnico (Ajustes → Ayuda e información) y marca de proveedor en las rutas guardadas.
# Los servicios están simulados: no se llama a ninguno de verdad.
import sys, json, math, re, os; sys.path.insert(0,'/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK=lambda m: print('OK  ',m)
def FAIL(m): print('FALLA',m)
def chk(c,m,x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)))

VER = re.search(r"APP_VERSION\s*=\s*'?([^';\s]+)", open('/home/claude/viajes-prototipo/src/version.js', encoding='utf-8').read()).group(1)
FN_MARK = 7.77       # los km que «devuelve» la función simulada
A = [{'uid':'a1','id':'eiffel','day':0},{'uid':'a2','id':'louvre','day':0},{'uid':'a3','id':'arco','day':0}]
N = {'fn': 0, 'osrm': 0}
def hav(a, b):
    R=6371; p1=math.radians(a[1]); p2=math.radians(b[1]); dp=p2-p1; dl=math.radians(b[0]-a[0])
    h=math.sin(dp/2)**2+math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2; return 2*R*math.asin(math.sqrt(h))
def fn_ok(route):
    N['fn'] += 1
    try: body = json.loads(route.request.post_data or '{}')
    except Exception: body = {}
    pts = body.get('coordinates') or []
    coords = [pts[0]] if pts else []
    for a, b in zip(pts, pts[1:]): coords += [[(a[0]+b[0])/2 + 0.003, (a[1]+b[1])/2 + 0.003], b]
    route.fulfill(status=200, content_type='application/json', body=json.dumps({'ok': True, 'coords': coords, 'km': FN_MARK, 'snap': [{'d': 0, 'at': p} for p in pts]}))
def fn_down(route):
    N['fn'] += 1
    route.fulfill(status=503, content_type='application/json', body=json.dumps({'ok': False, 'error': 'not_configured'}))
def osrm(route):
    N['osrm'] += 1
    m = re.search(r'/route/v1/driving/([^?]+)', route.request.url)
    pts = [tuple(map(float, x.split(','))) for x in m.group(1).split(';')]
    coords = [list(pts[0])]; km = 0
    for a, b in zip(pts, pts[1:]):
        mid = [(a[0]+b[0])/2 + 0.004, (a[1]+b[1])/2 + 0.004]; coords += [mid, list(b)]; km += hav(a, mid) + hav(mid, b)
    route.fulfill(status=200, content_type='application/json', body=json.dumps({'code':'Ok','routes':[{'geometry':{'type':'LineString','coordinates':coords},'distance':km*1000}],'waypoints':[{'distance':3,'location':list(p)} for p in pts]}))
def saved(pg):
    """lo guardado en el teléfono: [(km, proveedor)]"""
    return pg.evaluate("""() => new Promise(res => { const r = indexedDB.open('viajes-rutas-cache', 1); r.onupgradeneeded = () => r.result.createObjectStore('routes');
      r.onsuccess = () => { const q = r.result.transaction('routes').objectStore('routes').getAll(); q.onsuccess = () => { r.result.close(); res(q.result.map(x => [x.r && x.r.km, x.r && x.r.p])); }; q.onerror = () => res([]); }; r.onerror = () => res([]); })""")
def wait_saved(pg, n=2):
    ks = []
    for _ in range(30):
        pg.wait_for_timeout(500); ks = saved(pg)
        if len(ks) >= n: break
    return ks
def open_diag(pg):
    pg.evaluate("App.appInfo('diag')"); pg.wait_for_selector('#diagtxt')
    return pg.evaluate("document.querySelector('#diagtxt').textContent")
def noerr(errs): return not [e for e in errs if 'PAGEERR' in e]

with sync_playwright() as p:
    b = browser(p)

    # ---------- con la función andando ----------
    for W in (390, 1280):
        N.update(fn=0, osrm=0)
        pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
        pg.route('**/functions/v1/walk-route', fn_ok); pg.route('**/routing.openstreetmap.de/**', osrm)
        setup(pg, 'paris', '2027-01-19', '2027-01-22', A, None, [])
        ks = wait_saved(pg, 2)
        chk(len(ks) >= 2 and all(abs(k[0] - FN_MARK) < 1e-9 and k[1] == 'ors' for k in ks), f'{W}: lo guardado en el teléfono lleva la marca «ors» (calculado por la función)', ks)
        # la fila está en Ajustes → Ayuda e información
        pg.evaluate("App.tab('settings')"); pg.wait_for_timeout(500)
        ajustes_sub(pg, 'ayuda')      # v58.15: Ajustes tiene dos niveles; «Diagnóstico técnico» está en Ayuda e información
        row = pg.evaluate("[...document.querySelectorAll('.prow')].some(r => /Diagnóstico técnico/.test(r.textContent))")
        chk(row, f'{W}: en Ajustes → Ayuda e información hay una fila «Diagnóstico técnico»')
        txt = open_diag(pg)
        chk('Belanco · diagnóstico técnico' in txt and f'Versión: {VER}' in txt, f'{W}: el diagnóstico dice qué es y la versión ({VER})', txt[:80])
        chk('Caminatas · servicio principal (OpenRouteService)' in txt and 'Caminatas · respaldo (OpenStreetMap público)' in txt and 'Rutas guardadas en este dispositivo' in txt, f'{W}: tiene las tres secciones', txt)
        m = re.search(r'Pedidos: (\d+) correctos, (\d+) con error', txt)
        chk(m and int(m.group(1)) >= 2 and int(m.group(2)) == 0, f'{W}: cuenta los pedidos correctos de la función y ningún error', m and m.groups())
        chk('Estado: funcionando' in txt and 'Pedidos: sin usar en esta sesión' in txt, f'{W}: la función figura funcionando y el respaldo sin usar', txt)
        m = re.search(r'Total: (\d+) \(servicio principal (\d+) · respaldo (\d+) · sin dato (\d+)\)', txt)
        chk(m and int(m.group(1)) >= 2 and int(m.group(2)) == int(m.group(1)) and int(m.group(3)) == 0, f'{W}: las rutas guardadas figuran del servicio principal', m and m.groups())
        chk('Almacenamiento del navegador: disponible' in txt, f'{W}: el almacenamiento figura disponible', txt)
        chk(not re.search(r'\d{1,3}\.\d{3,}', txt) and 'eyJ' not in txt and 'http' not in txt and 'supabase' not in txt.lower(), f'{W}: no hay coordenadas, claves ni direcciones en el texto', txt)
        ov = pg.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1")
        chk(not ov, f'{W}: sin desborde horizontal con el diagnóstico abierto')
        fits = pg.evaluate("""() => { const m = document.querySelector('#diagtxt'); const r = m.getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth + 1 && r.bottom <= window.innerHeight + 1; }""")
        chk(fits, f'{W}: el cuadro del texto entra en la pantalla')
        # copiar
        pg.evaluate("App.diagCopy()"); pg.wait_for_timeout(500)
        try: clip = pg.evaluate("navigator.clipboard.readText()")
        except Exception as e: clip = 'ERR ' + str(e)[:80]
        chk(clip == txt, f'{W}: «Copiar» deja el texto completo en el portapapeles', [clip[:60], len(clip), len(txt)])
        chk('Diagnóstico copiado' in pg.evaluate("document.querySelector('#toast').textContent"), f'{W}: avisa que se copió')
        pg.screenshot(path=f'/tmp/h8/s/t36_diag_{W}.png') if os.path.isdir('/tmp/h8/s') else None
        pg.evaluate("App.close()"); pg.wait_for_timeout(300)
        chk(pg.evaluate("!document.querySelector('#modal').classList.contains('open') && !document.querySelector('#mback').classList.contains('open')"), f'{W}: «Cerrar» cierra la ventana')
        chk(noerr(errs), f'{W}: sin errores de página', errs[:2])
        pg.context.close()

    # ---------- con la función caída: el respaldo calcula y el diagnóstico lo cuenta ----------
    N.update(fn=0, osrm=0)
    pg, errs = mk(b, 390)
    pg.route('**/functions/v1/walk-route', fn_down); pg.route('**/routing.openstreetmap.de/**', osrm)
    setup(pg, 'paris', '2027-01-19', '2027-01-22', A, None, [])
    ks = wait_saved(pg, 2)
    pg.wait_for_timeout(1000)
    chk(len(ks) >= 2 and all(k[1] == 'osm' for k in ks), 'respaldo: lo guardado lleva la marca «osm» (calculado por el servicio público)', ks)
    txt = open_diag(pg)
    chk('Estado: en pausa' in txt and 'Último error: not_configured' in txt, 'respaldo: el diagnóstico muestra la función en pausa y su último error («not_configured»)', txt)
    m = re.search(r'Pedidos: (\d+) \((\d+) correctos, (\d+) con error\)', txt)
    chk(m and int(m.group(2)) >= 2 and int(m.group(3)) == 0, 'respaldo: cuenta los pedidos correctos del respaldo', m and m.groups())
    m = re.search(r'Total: (\d+) \(servicio principal (\d+) · respaldo (\d+) · sin dato (\d+)\)', txt)
    chk(m and int(m.group(3)) >= 2 and int(m.group(2)) == 0, 'respaldo: las rutas guardadas figuran del respaldo', m and m.groups())
    chk(noerr(errs), 'respaldo: sin errores de página', errs[:2])
    pg.context.close()

    # ---------- rutas guardadas de versiones anteriores (sin marca): se cuentan «sin dato» y se siguen usando ----------
    N.update(fn=0, osrm=0)
    pg, errs = mk(b, 390)
    pg.route('**/functions/v1/walk-route', fn_ok); pg.route('**/routing.openstreetmap.de/**', osrm)
    pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody')
    # una ruta vieja, sin «p», en el mismo lugar donde la guarda la app (para los puntos de la caminata Eiffel → Louvre → Arco)
    pg.evaluate("""() => new Promise(res => { const r = indexedDB.open('viajes-rutas-cache', 1); r.onupgradeneeded = () => r.result.createObjectStore('routes');
      r.onsuccess = () => { const tx = r.result.transaction('routes', 'readwrite'); tx.objectStore('routes').put({ t: Date.now(), r: { coords: [[2.29450, 48.85840], [2.3, 48.857], [2.33760, 48.86060]], km: 3.21 } }, '48.85840,2.29450;48.86060,2.33760'); tx.oncomplete = () => { r.result.close(); res(); }; }; })""")
    setup(pg, 'paris', '2027-01-19', '2027-01-22', A, None, [])
    pg.wait_for_timeout(2500)
    txt = open_diag(pg)
    m = re.search(r'Total: (\d+) \(servicio principal (\d+) · respaldo (\d+) · sin dato (\d+)\)', txt)
    chk(m and int(m.group(4)) >= 1, 'versiones anteriores: una ruta guardada antes de la v54 se cuenta «sin dato» (no se inventa de quién es)', m and m.groups())
    chk(noerr(errs), 'versiones anteriores: sin errores de página', errs[:2])
    pg.context.close()
    b.close()
