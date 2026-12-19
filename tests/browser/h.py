from playwright.sync_api import sync_playwright, Page as _Page, Frame as _Frame
import json
# v58.17 (A4): la página trae una política de seguridad sin 'unsafe-eval'. Cuando la condición de un wait_for_function que es un TEXTO suelto («!document.getElementById('x')») no se cumple de entrada,
# Playwright sigue probándola dentro de la página con eval y la política lo frena (EvalError, y queda anotado como error de la página). En cambio una función («() => …») sí se puede esperar.
# Acá TODA condición escrita como texto (suelta, con «;» al final, una flecha, una flecha entre paréntesis, «function () {…}») se mete en una sola función que Playwright reconoce siempre: la condición
# va dentro de su cuerpo (el navegador la lee como parte de la función, sin eval) y, si vale una función, se la llama (lo mismo que hace Playwright con un texto). Así ninguna prueba, de hoy ni futura,
# tiene que acordarse de escribirla de cierta forma. t58.py (sección E) comprueba en un navegador, con la política puesta, que cada forma espera de verdad y sin violaciones.
def en_funcion(expr):
    """Una condición de espera escrita como texto pasa a ser «(arg) => { const f = (condición); return typeof f === "function" ? f(arg) : f; }»; lo que no es un texto queda igual."""
    if not isinstance(expr, str): return expr
    return '(arg) => { const f = (\n' + expr.strip().rstrip(';').strip() + '\n); return typeof f === "function" ? f(arg) : f; }'
assert en_funcion(None) is None and en_funcion(3) == 3, 'en_funcion: lo que no es texto queda igual'
assert en_funcion('x === 1;').startswith('(arg) => {') and 'x === 1\n)' in en_funcion('x === 1;') and ';\n)' not in en_funcion('x === 1;'), 'en_funcion: saca el «;» del final y deja la condición dentro del cuerpo'
def _con_funcion(original):
    def wait_for_function(self, expression, *a, **k): return original(self, en_funcion(expression), *a, **k)
    return wait_for_function
_Page.wait_for_function = _con_funcion(_Page.wait_for_function)
_Frame.wait_for_function = _con_funcion(_Frame.wait_for_function)
# v58.17 (A4): con la política puesta la página no puede pedir (fetch) un enlace «blob:» —la app nunca lo hace—. Las pruebas que quieren ver QUÉ trae un adjunto que la app abre como blob ya no
# lo piden: el contexto anota cada Blob en el momento en que la app lo convierte en enlace (window.__blobs, por dirección) y la prueba lo lee de ahí (blob_tipo). Solo se guardan los últimos 200.
ANOTAR_BLOBS = "(() => { const crear = URL.createObjectURL.bind(URL); window.__blobs = new Map(); URL.createObjectURL = b => { const u = crear(b); window.__blobs.set(u, b); if (window.__blobs.size > 200) window.__blobs.delete(window.__blobs.keys().next().value); return u; }; })();"
def blob_tipo(pg, href): return pg.evaluate("h => { const b = window.__blobs && window.__blobs.get(h); return b ? b.type : null; }", href)
ML=open('/tmp/mlpkg/package/dist/maplibre-gl.js').read()
MLC=open('/tmp/mlpkg/package/dist/maplibre-gl.css').read()
STYLE=json.dumps({"version":8,"sources":{},"layers":[{"id":"bg","type":"background","paint":{"background-color":"#e8eef1"}}]})
def mk(b, W, H=844, mobile=True, wiki=None, tz=None, tune=None):
    ctx = b.new_context(viewport={'width':W,'height':H}, is_mobile=mobile, has_touch=mobile, device_scale_factor=2 if mobile else 1, service_workers='block', permissions=['clipboard-read','clipboard-write'], **({'timezone_id': tz} if tz else {}))
    # v55: las pruebas no esperan la pausa de 1 s entre pedidos a los servicios de afuera; una prueba puede pedir otros valores con tune={...}
    ctx.add_init_script('window.__belancoTune = ' + json.dumps({'routeGapMs': 0, 'searchGapMs': 0, **(tune or {})}) + ';')
    # v58.17 (A4): la página trae una política de seguridad (CSP). Todo lo que frena se anota en window.__cspv y cuenta como error de la página (errs):
    # así cualquier prueba de pantalla falla si la app intenta algo que la política no deja pasar.
    ctx.add_init_script("window.__cspv = []; document.addEventListener('securitypolicyviolation', e => { const d = e.effectiveDirective || e.violatedDirective; window.__cspv.push([d, e.blockedURI]); console.error('CSP: ' + d + ' · ' + e.blockedURI); });")
    ctx.add_init_script(ANOTAR_BLOBS)
    pg = ctx.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)+' | '+(getattr(e,'stack','') or '')[:600]))
    pg.on('console', lambda m: errs.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
    pg.route('**/maplibre-gl.js', lambda r: r.fulfill(status=200, content_type='text/javascript', body=ML))
    pg.route('**/maplibre-gl.css', lambda r: r.fulfill(status=200, content_type='text/css', body=MLC))
    pg.route('**/tiles.openfreemap.org/**', lambda r: r.fulfill(status=200, content_type='application/json', body=STYLE))
    pg.route('**/routing.openstreetmap.de/**', lambda r: r.abort())
    pg.route('**/*.supabase.co/**', lambda r: r.abort())          # v52: la función de caminatas (por defecto, caída: se usa el respaldo)
    pg.route('**/api.maptiler.com/**', lambda r: r.abort())       # v52: buscador de direcciones
    pg.route('**/nominatim.openstreetmap.org/**', lambda r: r.abort())
    # v58.16: «Wikipedia se corta» tiene que alcanzar a es./en.wikipedia.org y upload.wikimedia.org (el patrón anterior, **/wikipedia.org/**, solo servía para el dominio pelado:
    # en un entorno con internet esas pruebas habrían bajado fotos de verdad; acá, con la red cerrada, daba lo mismo)
    if wiki: pg.route('**/*.wikipedia.org/**', wiki)
    else: pg.route('**/*.wikipedia.org/**', lambda r: r.abort())
    pg.route('**/*.wikimedia.org/**', lambda r: r.abort())
    return pg, errs
def setup(pg, city='roma', s='2027-01-19', e='2027-01-25', assign=None, hotel=None, tickets=None, extra=None):
    pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody')
    st = {'onboarded':True,'restOff':True,'trip':{'city':city,'legs':[{'id':'L','city':city,'start':s,'end':e,'hotel':hotel}]},'assign':assign or [],'tickets':tickets or []}
    if extra: st.update(extra)
    pg.evaluate("s => localStorage.setItem('viajes-v4', JSON.stringify(s))", st)
    pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
def browser(p):
    return p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])

# v58.21: elegir las fechas de un viaje en el calendario abierto. Hasta acá cada prueba tocaba «el día elegible número i» y «el número j» del mes mostrado
# ('.cd:not(.past):not(.empty)' con nth(i) y nth(j)). Del 19 en adelante el mes ya no tiene 14 días elegibles y la prueba se cortaba esperando un día que
# no existe (pasó el 19/12/2026 con t14 y t21; las que tocan el número 12 se cortaban desde el 20, y así). Ahora se cuenta igual, pero la cuenta sigue en el
# mes siguiente, al que se pasa con la flecha, como haría una persona. Mientras el mes alcanza, toca exactamente los mismos días que antes.
# mismo_mes=True: los dos días tienen que quedar a la vista en el mismo mes (para mirar el rango pintado); si el mes mostrado no alcanza, se eligen en el siguiente.
CAL_DIAS = '.cd:not(.past):not(.empty)'
def elegir_fechas(pg, i, j, mismo_mes=False):
    def siguiente(): pg.click('.calnav button[aria-label="Mes siguiente"]'); pg.wait_for_timeout(150)
    if mismo_mes and pg.locator(CAL_DIAS).count() <= j: siguiente()
    antes = 0   # días elegibles de los meses que ya quedaron atrás
    for k in (i, j):
        for _ in range(3):
            n = pg.locator(CAL_DIAS).count()
            if k - antes < n: break
            antes += n; siguiente()
        pg.locator(CAL_DIAS).nth(k - antes).click()
def pick_city(pg, nombre, pais):
    """v58.16: el selector nuevo empieza por «Todos los países» (y los destacados): se toca el país y después la ciudad
    (si ya está abierta la pantalla de un país, se toca la ciudad). Sirve igual para un viaje nuevo, para sumar una ciudad y para explorar."""
    if pg.evaluate("(() => { const g = document.querySelector('#pk_all'); return !!g && g.getClientRects().length > 0; })()"):
        pg.click(f'#pk_all [data-country="{pais}"]'); pg.wait_for_timeout(250)
    pg.click(f'#pk_citylist .pkcity:has(b:text-is("{nombre}"))')   # el nombre exacto: «Roma» también está en el texto de «Segovia» («acueducto romano»)

def recorrer_paises(pg):
    """v58.16 (revisión): con la primera pantalla del selector abierta, entra a cada país de «Todos los países» y junta las ciudades que ofrece.
    Devuelve (los nombres de todas las ciudades que se vieron, los países cuya cantidad no coincide con su «N ciudades», cuántos países hay).
    Así se comprueba que la pantalla de un país no deja afuera ninguna ciudad (contar la suma de los «N ciudades» sale de los mismos datos y no lo detecta)."""
    paises = pg.evaluate("[...document.querySelectorAll('#pk_all .pkrow')].map(e => [e.dataset.country, parseInt(e.querySelector('small').textContent, 10)])")
    vistas, desparejo = [], []
    for pais, n in paises:
        pg.click(f'#pk_all [data-country="{pais}"]'); pg.wait_for_timeout(120)
        ciu = pg.evaluate("[...document.querySelectorAll('#modal #pk_citylist .pkcity b')].map(e => e.textContent)")
        if len(ciu) != n: desparejo.append((pais, n, len(ciu)))
        vistas += ciu
        pg.click('#countrybar .link'); pg.wait_for_timeout(120)
    return vistas, desparejo, len(paises)

def explore_city(pg, nombre, pais):
    """v58.16: «Explorar una ciudad» (sin viaje) usa la misma pantalla de país y ciudad que armar un viaje."""
    pick_city(pg, nombre, pais)

def app_version():
    """v58.9: la versión que declara el código (src/version.js). Las pruebas no la repiten a mano: así no hay que tocarlas en cada versión."""
    import re
    return re.search(r"APP_VERSION\s*=\s*'([^']+)'", open('/home/claude/viajes-prototipo/src/version.js', encoding='utf-8').read()).group(1)

def ajustes_sub(pg, k, ms=350):
    """v58.15: Ajustes tiene dos niveles. Con la primera pantalla de Ajustes a la vista (App.tab('settings')), entra al tema k:
    cuenta (Mi cuenta, Mis viajes, Preferencias), app (Idioma, Sin conexión, Copia de seguridad, Notificaciones),
    moneda (la tarjeta de Moneda) o ayuda (Diagnóstico técnico, Acerca de, Términos, Privacidad y la versión)."""
    pg.click(f'#pbody [data-sub={k}]'); pg.wait_for_timeout(ms)
