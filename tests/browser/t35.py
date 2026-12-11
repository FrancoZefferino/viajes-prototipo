# v52: caminatas con la función de Supabase (OpenRouteService) y buscador de hoteles con MapTiler, los dos con respaldo.
# Los servicios están simulados: no se llama a ninguno de verdad.
import sys, json, math, re, os; sys.path.insert(0,'/tmp/h8')
from urllib.parse import urlparse, parse_qs, unquote
from h import *
from playwright.sync_api import sync_playwright
OK=lambda m: print('OK  ',m)
def FAIL(m): print('FALLA',m)
def chk(c,m,x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)))

CFG = open('/home/claude/viajes-prototipo/src/config.js', encoding='utf-8').read()
KEY = re.search(r"MAPTILER_KEY = '([^']*)'", CFG).group(1)
FN_MARK = 7.77       # los km que «devuelve» la función simulada: así se distingue de lo que da el servicio de respaldo
A = [{'uid':'a1','id':'eiffel','day':0},{'uid':'a2','id':'louvre','day':0},{'uid':'a3','id':'arco','day':0}]

N = {}
def reset(): N.clear(); N.update(fn=0, osrm=0, mt=0, nom=0, fn_req=[], mt_urls=[], nom_urls=[])
reset()
def hav(a, b):
    R=6371; p1=math.radians(a[1]); p2=math.radians(b[1]); dp=p2-p1; dl=math.radians(b[0]-a[0])
    h=math.sin(dp/2)**2+math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2; return 2*R*math.asin(math.sqrt(h))

# ---- servicios simulados ----
def fn_ok(route):
    r = route.request; N['fn'] += 1
    try: body = json.loads(r.post_data or '{}')
    except Exception: body = {}
    N['fn_req'].append({'method': r.method, 'headers': {k.lower(): v for k, v in r.headers.items()}, 'body': body})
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
MT = {'type':'FeatureCollection','features':[
  {'id':'poi.1','text':'Torre Eiffel','place_name':'Torre Eiffel, 5 Avenue Anatole France, 75007 París, Francia','geometry':{'type':'Point','coordinates':[2.2945, 48.8584]}},
  {'id':'poi.2','text':'Hotel Eiffel Seine','place_name':'Hotel Eiffel Seine, 3 Boulevard de Grenelle, París','geometry':{'type':'Point','coordinates':[2.2897, 48.8517]}}]}
def mt_ok(route):
    N['mt'] += 1; N['mt_urls'].append(route.request.url)
    route.fulfill(status=200, content_type='application/json', body=json.dumps(MT))
def mt_403(route):
    N['mt'] += 1; N['mt_urls'].append(route.request.url)
    route.fulfill(status=403, content_type='application/json', body=json.dumps({'message': 'Invalid key'}))
def mt_empty(route):
    N['mt'] += 1; N['mt_urls'].append(route.request.url)
    route.fulfill(status=200, content_type='application/json', body=json.dumps({'type':'FeatureCollection','features':[]}))
def nom_ok(route):
    N['nom'] += 1; N['nom_urls'].append(route.request.url)
    route.fulfill(status=200, content_type='application/json', body=json.dumps([{'display_name':'Torre Eiffel, 5, Avenue Anatole France, París, Francia','lat':'48.8582599','lon':'2.2945006'}]))
def nom_empty(route):
    N['nom'] += 1; N['nom_urls'].append(route.request.url)
    route.fulfill(status=200, content_type='application/json', body='[]')

def search(pg, q):
    pg.evaluate("App.hotelNext()"); pg.wait_for_selector('#hq')       # Destinos → alojamiento de la primera ciudad sin alojamiento
    pg.fill('#hq', q); pg.evaluate("App.searchHotel()")
    pg.wait_for_function("() => { const h = document.querySelector('#hres'); return !!h && h.textContent.trim().length > 0 && !/Buscando/.test(h.textContent); }", timeout=8000)
    return pg.evaluate("document.querySelector('#hres').innerText"), pg.evaluate("document.querySelectorAll('#hres .hopt').length")
def hotel(pg):
    st = json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
    return st['trip']['legs'][0].get('hotel')
def rkm(pg):
    return pg.evaluate("""() => new Promise(res => { const r = indexedDB.open('viajes-rutas-cache', 1); r.onupgradeneeded = () => r.result.createObjectStore('routes');
      r.onsuccess = () => { const q = r.result.transaction('routes').objectStore('routes').getAll(); q.onsuccess = () => { r.result.close(); res(q.result.map(x => x.r && x.r.km)); }; q.onerror = () => res([]); }; r.onerror = () => res([]); })""")
def wait_routes(pg, n=2):
    ks = []
    for _ in range(30):
        pg.wait_for_timeout(500); ks = rkm(pg)
        if len(ks) >= n: break
    return ks
def noerr(errs): return not [e for e in errs if 'PAGEERR' in e]

with sync_playwright() as p:
    b = browser(p)

    # ---------- buscador con MapTiler ----------
    for W in (390, 1280):
        reset()
        pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
        pg.route('**/api.maptiler.com/**', mt_ok); pg.route('**/nominatim.openstreetmap.org/**', nom_ok)
        setup(pg, 'paris')
        txt, n = search(pg, 'Torre Eiffel')
        chk(N['mt'] == 1 and N['nom'] == 0, f'{W}: el buscador consulta MapTiler (una vez) y no toca Nominatim', [N['mt'], N['nom']])
        u = urlparse(N['mt_urls'][0]) if N['mt_urls'] else urlparse('http://x/'); q = parse_qs(u.query)
        chk(u.hostname == 'api.maptiler.com' and unquote(u.path) == '/geocoding/Torre Eiffel.json', f'{W}: pide a la dirección de geocoding con el texto buscado', u.path)
        chk(q.get('key') == [KEY] and len(KEY) >= 10, f'{W}: manda la clave pública de src/config.js', q.get('key') and len(q['key'][0]))
        chk(q.get('language') == ['es'] and q.get('country') == ['fr'] and q.get('limit') == ['6'] and q.get('proximity') == ['2.3500,48.8500'], f'{W}: en español, solo Francia, 6 resultados, cerca del centro de París', q)
        chk(n == 2 and 'Torre Eiffel, 5 Avenue Anatole France' in txt and 'Hotel Eiffel Seine' in txt, f'{W}: se muestran los 2 resultados', [n, txt[:120]])
        chk('© MapTiler' in txt and '© OpenStreetMap contributors' in txt, f'{W}: debajo de los resultados de MapTiler se muestra su crédito', txt)
        ov = pg.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1")
        chk(not ov, f'{W}: sin desborde horizontal con los resultados y el crédito')
        pg.screenshot(path=f'/tmp/h8/s/t35_busqueda_{W}.png') if os.path.isdir('/tmp/h8/s') else None
        pg.evaluate("App.chooseHotel(0)"); pg.wait_for_timeout(300)
        h = hotel(pg) or {}
        chk(abs(h.get('lat', 0) - 48.8584) < 1e-6 and abs(h.get('lng', 0) - 2.2945) < 1e-6 and (h.get('label') or '').startswith('Torre Eiffel'), f'{W}: elegir un resultado guarda el alojamiento con sus coordenadas ([lng, lat] bien leídas)', h)
        chk(noerr(errs), f'{W}: sin errores de página', errs[:2])
        pg.context.close()

    # ---------- MapTiler falla: Nominatim de respaldo ----------
    reset()
    pg, errs = mk(b, 390)
    pg.route('**/api.maptiler.com/**', mt_403); pg.route('**/nominatim.openstreetmap.org/**', nom_ok)
    setup(pg, 'paris')
    txt, n = search(pg, 'Torre Eiffel')
    chk(N['mt'] == 1 and N['nom'] == 1 and n == 1 and 'Torre Eiffel' in txt, 'respaldo: MapTiler da 403 → se busca en Nominatim y se muestra el resultado', [N['mt'], N['nom'], n])
    chk('© MapTiler' not in txt, 'respaldo: los resultados de Nominatim no llevan el crédito de MapTiler', txt)
    ntest = N['nom_urls'][0] if N['nom_urls'] else ''
    chk(KEY not in ntest and 'key=' not in ntest, 'respaldo: la clave de MapTiler no se manda a Nominatim')
    pg.evaluate("App.chooseHotel(0)"); pg.wait_for_timeout(300)
    h = hotel(pg) or {}
    chk(abs(h.get('lat', 0) - 48.8582599) < 1e-6 and abs(h.get('lng', 0) - 2.2945006) < 1e-6, 'respaldo: elegir el resultado de Nominatim guarda el alojamiento bien', h)
    chk(noerr(errs), 'respaldo: sin errores de página', errs[:2])
    pg.context.close()

    reset()
    pg, errs = mk(b, 390)
    pg.route('**/api.maptiler.com/**', mt_empty); pg.route('**/nominatim.openstreetmap.org/**', nom_empty)
    setup(pg, 'paris')
    txt, n = search(pg, 'xyzzy inexistente')
    chk(N['mt'] == 1 and N['nom'] == 1 and n == 0 and 'No se encontraron resultados' in txt and '© MapTiler' not in txt, 'sin resultados en ninguno: «No se encontraron resultados…» y sin crédito', [N['mt'], N['nom'], txt[:100]])
    pg.context.close()

    reset()
    pg, errs = mk(b, 390)      # MapTiler y Nominatim caídos (por defecto, abortan)
    setup(pg, 'paris')
    txt, n = search(pg, 'Torre Eiffel')
    chk(n == 0 and 'No se pudo buscar' in txt, 'sin internet: «No se pudo buscar…» como siempre', txt[:100])
    chk(noerr(errs), 'sin internet: sin errores de página', errs[:2])
    pg.context.close()

    # ---------- caminatas con la función ----------
    reset()
    pg, errs = mk(b, 390)
    pg.route('**/functions/v1/walk-route', fn_ok); pg.route('**/routing.openstreetmap.de/**', osrm)
    setup(pg, 'paris', '2027-01-19', '2027-01-22', A, None, [])
    ks = wait_routes(pg, 2)
    chk(N['fn'] >= 1 and len(ks) >= 2, 'caminatas: con la función andando, las rutas se piden a la función y quedan guardadas', [N['fn'], len(ks)])
    chk(N['osrm'] == 0, 'caminatas: …sin tocar el servicio público de respaldo', N['osrm'])
    chk(ks and all(abs(k - FN_MARK) < 1e-9 for k in ks), 'caminatas: lo guardado es lo que devolvió la función', ks)
    rq = N['fn_req'][0] if N['fn_req'] else {'method': '', 'headers': {}, 'body': {}}
    cs = rq['body'].get('coordinates') or []
    chk(rq['method'] == 'POST' and len(cs) >= 2 and all(len(c) == 2 and 2.0 < c[0] < 2.7 and 48.7 < c[1] < 49.0 for c in cs), 'caminatas: el pedido es un POST con los puntos [lng, lat] de París', cs[:3])
    chk(set(rq['body'].keys()) == {'coordinates'}, 'caminatas: del pedido solo viajan los puntos', list(rq['body'].keys()))
    hd = rq['headers']
    chk('authorization' not in hd and 'apikey' not in hd and 'x-api-key' not in hd and 'cookie' not in hd, 'caminatas: el pedido no lleva claves ni cookies', sorted(hd.keys()))
    chk(noerr(errs), 'caminatas: sin errores de página', errs[:2])
    pg.context.close()

    reset()
    pg, errs = mk(b, 390)
    pg.route('**/functions/v1/walk-route', fn_down); pg.route('**/routing.openstreetmap.de/**', osrm)
    setup(pg, 'paris', '2027-01-19', '2027-01-22', A, None, [])
    ks = wait_routes(pg, 2)
    pg.wait_for_timeout(1500)
    chk(len(ks) >= 2 and all(abs(k - FN_MARK) > 0.5 for k in ks), 'respaldo: con la función caída (503) las rutas igual se calculan con el servicio público', ks)
    chk(N['osrm'] >= 2, 'respaldo: …se pidieron al servicio público', N['osrm'])
    chk(1 <= N['fn'] <= 2, 'respaldo: a la función se la intentó 1 o 2 veces y después, en pausa, no se la volvió a molestar', N['fn'])
    chk(noerr(errs), 'respaldo: sin errores de página', errs[:2])
    pg.context.close()

    # ---------- páginas públicas armadas ----------
    base = '/home/claude/viajes-prototipo/docs/legal/'
    ac = open(base + 'acerca.html', encoding='utf-8').read().replace('&copy;', '©')
    pv = open(base + 'privacidad.html', encoding='utf-8').read()
    chk('© <a href="https://openrouteservice.org/">openrouteservice.org</a> by HeiGIT' in ac and '© <a href="https://www.maptiler.com/copyright/">MapTiler</a>' in ac, 'legal: la página armada «Acerca de» tiene los créditos de OpenRouteService y MapTiler')
    chk('MapTiler' in pv and 'OpenRouteService' in pv and 'Supabase' in pv, 'legal: la página armada de privacidad lista los servicios nuevos')
    b.close()
