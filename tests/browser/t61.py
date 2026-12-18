# v58.20 · Las fotos no se veían (Franco, 17/12/2026: «la app sigue sin mostrar fotos (lista de ciudades, Mi viaje y Entradas)», también con Wi-Fi).
# Causa: desde ese día la API de Wikipedia entrega las miniaturas desde thumb.wikimedia.org, con «?utm_…» al final, y la política de seguridad de la v58.17 solo dejaba
# mostrar imágenes de upload.wikimedia.org: el navegador las bloqueaba antes de pedirlas y la app ponía el ícono. Las pruebas no lo vieron porque simulaban Wikipedia con el
# dominio viejo. Acá Wikipedia se simula como contesta hoy (thumb.wikimedia.org, los dos ?utm_… de la API real, la foto principal repetida en la galería) y thumb.wikimedia.org
# sirve una imagen. En cada pantalla que muestra fotos se comprueba que la foto cargó, que la política no bloqueó nada y que ninguna se cambió por el ícono.
# También, que lo que quedó guardado de antes (upload.wikimedia.org) se sigue viendo y que toda foto se pide con un ancho de la lista de Wikimedia.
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
TH = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/'
UP = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/'
Q_API = '?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail'          # como llegan hoy la foto principal y las miniaturas (prop=pageimages)
Q_GAL = '?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail'    # …y las de la galería (prop=imageinfo)
PASOS = {20, 40, 60, 120, 250, 330, 500, 960, 1280, 1920, 3840}
def archivo(t): return re.sub(r'[^A-Za-z0-9]+', '_', t).strip('_') + '.jpg'
def mini(t, w, q=Q_API): f = archivo(t); return f'{TH}{f}/{w}px-{f}{q}'
PEDIDAS = []                                                        # las fotos que el navegador pidió de verdad (las bloqueadas por la política no llegan acá)
def foto(r): PEDIDAS.append(r.request.url); r.fulfill(status=200, content_type='image/png', headers={'access-control-allow-origin': '*'}, body=PNG)

def wiki_hoy(r):
    """Wikipedia como contesta desde el 17/12/2026: toda foto en thumb.wikimedia.org con su ?utm_…; cada título tiene foto; la galería trae la foto principal otra vez."""
    q = urllib.parse.parse_qs(urllib.parse.urlparse(r.request.url).query)
    if q.get('generator', [''])[0] == 'images' and 'titles' in q:
        t = q['titles'][0]
        paginas = {}
        for i, a in enumerate([t, t + ' de noche', t + ' por dentro']):
            paginas[str(-1 - i)] = {'ns': 6, 'title': 'File:' + a, 'missing': '', 'known': '', 'imagerepository': 'shared', 'imageinfo': [{
                'size': 900000, 'width': 3000, 'height': 2000, 'thumburl': mini(a, 960, Q_GAL), 'thumbwidth': 960, 'thumbheight': 640,
                'url': 'https://upload.wikimedia.org/wikipedia/commons/a/ab/' + archivo(a), 'mime': 'image/jpeg'}]}
        cuerpo = {'query': {'pages': paginas}}
    elif q.get('prop', [''])[0] == 'pageimages' and 'titles' in q:
        w = int(q.get('pithumbsize', ['250'])[0])
        paginas = {str(100 + i): {'pageid': 100 + i, 'ns': 0, 'title': t, 'thumbnail': {'source': mini(t, w), 'width': w, 'height': round(w * 0.7)}} for i, t in enumerate(q['titles'][0].split('|'))}
        cuerpo = {'batchcomplete': '', 'query': {'pages': paginas}}
    else: cuerpo = {'batchcomplete': '', 'query': {'pages': {}}}   # (búsquedas y lo demás: sin resultados)
    r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps(cuerpo))

QUITADAS = "window.__quitadas = []; document.addEventListener('error', e => { const x = e.target; if (x && x.tagName === 'IMG') window.__quitadas.push(x.getAttribute('src')); }, true);"
TK = lambda i, pid, t: {'id': i, 'placeId': pid, 'date': '2027-01-19', 'time': t, 'provider': 'Civitatis', 'qty': 1, 'price': 20, 'pv': 2}
ASIG = [{'uid': 'a1', 'id': 'r-coliseo', 'day': 0}, {'uid': 'a2', 'id': 'r-foro', 'day': 0}, {'uid': 'a3', 'id': 'r-panteon', 'day': 1}]

def abrir(b, W, thumbs=None):
    PEDIDAS.clear()
    pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600, wiki=wiki_hoy)
    pg.route('**/thumb.wikimedia.org/**', foto); pg.route('**/upload.wikimedia.org/**', foto)   # (pisan la de mk(), que corta Wikimedia)
    pg.add_init_script(QUITADAS)
    setup(pg, 'roma', '2027-01-19', '2027-01-21', ASIG, None, [TK('k1', 'r-coliseo', '10:00'), TK('k2', 'r-foro', '15:00')])
    if thumbs is not None:
        pg.evaluate("t => localStorage.setItem('viajes-thumbs-v1', JSON.stringify(t))", thumbs); pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900)
    return pg, errs
def imgs(pg, sel): return pg.eval_on_selector_all(sel, "els => els.map(e => ({src: e.getAttribute('src'), w: e.naturalWidth, ok: e.complete && e.naturalWidth > 0}))")
def hasta(pg, f, ms=8000):
    t0 = time.time()
    while time.time() - t0 < ms / 1000:
        if f(): return True
        pg.wait_for_timeout(100)
    return bool(f())
def listas(pg, sel, n): f = imgs(pg, sel); return len(f) >= n and all(x['ok'] for x in f)
def limpio(pg, errs, tag, que):
    v, qu = pg.evaluate('window.__cspv'), pg.evaluate('window.__quitadas')
    chk(v == [], f'{tag}: {que} · la política de seguridad no bloqueó ninguna foto', v[:3])
    chk(qu == [], f'{tag}: {que} · ninguna foto se cambió por el ícono (onerror)', qu[:3])
    chk(not errs, f'{tag}: {que} · sin errores de página', errs[:2])
def de_hoy(f, w):
    return all(x['src'].startswith(TH) and x['src'].endswith(Q_API) and f'/{w}px-' in x['src'] for x in f)

with sync_playwright() as p:
    b = browser(p)
    for W in (390, 1280):
        tag = str(W)

        @sec(f'{tag} · Inicio: la portada de la ciudad')
        def _():
            pg, errs = abrir(b, W)
            pg.evaluate("App.tab('home')"); hasta(pg, lambda: listas(pg, '#hero .heroimg', 1))
            f = imgs(pg, '#hero .heroimg')
            chk(len(f) == 1 and f[0]['ok'], f'{tag}: la portada de Roma se ve (la foto cargó)', f)
            chk(de_hoy(f, 960), f'{tag}: …y es la que manda la API hoy: thumb.wikimedia.org, 960 px, con su ?utm_…', f)
            limpio(pg, errs, tag, 'portada')
            pg.context.close()

        @sec(f'{tag} · Mi viaje')
        def _():
            pg, errs = abrir(b, W)
            pg.evaluate("App.tab('trip')"); hasta(pg, lambda: listas(pg, '#pbody img[src*="wikimedia"]', 2))
            f = imgs(pg, '#pbody img[src*="wikimedia"]')
            chk(len(f) >= 2 and all(x['ok'] for x in f), f'{tag}: Mi viaje muestra las fotos de los lugares (cargaron)', f)
            chk(de_hoy(f, 250), f'{tag}: …de thumb.wikimedia.org, 250 px, con su ?utm_…', [x['src'][-90:] for x in f])
            limpio(pg, errs, tag, 'Mi viaje')
            pg.context.close()

        @sec(f'{tag} · Entradas')
        def _():
            pg, errs = abrir(b, W)
            pg.evaluate("App.tab('tickets')"); hasta(pg, lambda: listas(pg, '.tk .tkth img', 2))
            f = imgs(pg, '.tk .tkth img')
            chk(len(f) == 2 and all(x['ok'] for x in f) and de_hoy(f, 250), f'{tag}: Entradas muestra la foto chica de las 2 entradas (thumb.wikimedia.org, 250 px)', f)
            limpio(pg, errs, tag, 'Entradas')
            pg.context.close()

        @sec(f'{tag} · la ficha, su galería y la foto grande')
        def _():
            pg, errs = abrir(b, W)
            pg.evaluate("App.open('r-coliseo')"); hasta(pg, lambda: listas(pg, '#photos img', 3))
            f = imgs(pg, '#photos img')
            nombres = [re.sub(r'^\d+px-', '', x['src'].split('?')[0].split('/')[-1]) for x in f]
            chk(len(f) == 3 and all(x['ok'] for x in f), f'{tag}: la ficha del Coliseo muestra 3 fotos y cargaron', f)
            chk(len(set(nombres)) == len(nombres), f'{tag}: …sin repetir la foto principal (en la galería llega con otro utm_campaign)', nombres)
            chk(len(f) > 0 and f[0]['src'].endswith(Q_API) and all(x['src'].endswith(Q_GAL) for x in f[1:]), f'{tag}: …la principal primero y después las de la galería, cada una con su ?utm_…', [x['src'][-60:] for x in f])
            pg.evaluate("App.lightbox(0)"); hasta(pg, lambda: listas(pg, '#lightbox .lbslide img', 3))
            g = imgs(pg, '#lightbox .lbslide img')
            chk(len(g) == 3 and all(x['ok'] for x in g), f'{tag}: la foto grande se ve (las 3)', g)
            chk(len(g) > 0 and '/1280px-' in g[0]['src'] and g[0]['src'].endswith(Q_API), f'{tag}: …en 1280 px, sin perder su ?utm_…', g[0]['src'][-90:] if g else g)
            chk(any('/1280px-' in u for u in PEDIDAS), f'{tag}: …y se pidió de verdad la de 1280 px', [u[-70:] for u in PEDIDAS][-4:])
            limpio(pg, errs, tag, 'ficha y foto grande')
            pg.context.close()

        @sec(f'{tag} · la lista de ciudades de un país')
        def _():
            pg, errs = abrir(b, W)
            pg.evaluate("App.newTrip()"); pg.wait_for_timeout(600)
            pg.click('#pk_all [data-country="Italia"]')
            n = pg.locator('#modal #pk_citylist .pkcity').count()
            hasta(pg, lambda: listas(pg, '#modal #pk_citylist .pkthumb img', n), 10000)
            f = imgs(pg, '#modal #pk_citylist .pkthumb img')
            chk(n >= 10 and len(f) == n and all(x['ok'] for x in f), f'{tag}: Italia: cada una de las {n} ciudades muestra su foto (cargó)', [n, len(f), sum(1 for x in f if x['ok'])])
            chk(de_hoy(f, 250), f'{tag}: …de thumb.wikimedia.org, 250 px, con su ?utm_…', [x['src'][-80:] for x in f[:2]])
            limpio(pg, errs, tag, 'lista de ciudades')
            pg.context.close()

        @sec(f'{tag} · lo guardado de antes (upload.wikimedia.org)')
        def _():
            viejo = {'r-coliseo': UP + 'Colosseo.jpg/240px-Colosseo.jpg', 'r-foro': UP + 'Foro.jpg/250px-Foro.jpg'}
            pg, errs = abrir(b, W, thumbs=viejo)
            pg.evaluate("App.tab('tickets')"); hasta(pg, lambda: listas(pg, '.tk .tkth img', 2))
            f = imgs(pg, '.tk .tkth img')
            chk(len(f) == 2 and all(x['ok'] for x in f) and sorted(x['src'] for x in f) == sorted([UP + 'Colosseo.jpg/250px-Colosseo.jpg', UP + 'Foro.jpg/250px-Foro.jpg']), f'{tag}: las fotos guardadas con la dirección vieja (upload.wikimedia.org) se siguen viendo, con un ancho de la lista', f)
            limpio(pg, errs, tag, 'lo guardado de antes')
            pg.context.close()

        @sec(f'{tag} · cada foto se pide con un ancho de la lista')
        def _():
            pg, errs = abrir(b, W)
            pg.evaluate("App.tab('trip')"); hasta(pg, lambda: listas(pg, '#pbody img[src*="wikimedia"]', 2))
            pg.evaluate("App.open('r-foro')"); hasta(pg, lambda: listas(pg, '#photos img', 3))
            anchos = [int(m.group(1)) for u in PEDIDAS for m in [re.search(r'/(\d+)px-[^/?#]+(?:[?#]|$)', u)] if m]
            chk(len(PEDIDAS) >= 4 and len(anchos) == len(PEDIDAS) and all(w in PASOS for w in anchos), f'{tag}: todas las fotos pedidas tienen un ancho de la lista de Wikimedia (thumb.wikimedia.org contesta 400 a otro ancho)', sorted(set(anchos)))
            chk(all('?utm_' in u for u in PEDIDAS if u.startswith('https://thumb.wikimedia.org/')), f'{tag}: …y se pidieron con su ?utm_…, tal como las manda la API', [u for u in PEDIDAS if '?utm_' not in u][:2])
            limpio(pg, errs, tag, 'anchos')
            pg.context.close()

    b.close()
