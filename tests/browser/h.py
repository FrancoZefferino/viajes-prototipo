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
    # v58.62: «Agregar otra ciudad» abre directo en el país de la última ciudad elegida. Si el país abierto no es el que se busca, se vuelve a los países con «← Países».
    abierto = pg.evaluate("(() => { const e = document.querySelector('#modal #countryname'); return e && e.getClientRects().length > 0 ? e.textContent.trim() : null; })()")
    if abierto and abierto != pais:
        pg.click('#countrybar .link'); pg.wait_for_timeout(250)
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

# ---------- v58.49 · «Planificación inteligente»: el asistente de armado en 3 pasos ----------
# Las pruebas lo manejan como una persona: «Continuar» entre pasos, cada subpantalla se abre tocando su fila y se cierra con su botón de guardar.
WZ_PASO = "(() => { const w = document.querySelector('#modal.open.wzfull .wz'); return w ? [+w.dataset.step, w.dataset.sub || ''] : null; })()"
def wz_paso(pg): return pg.evaluate(WZ_PASO)
def wz_avance(pg):
    """v58.62: el asistente ya no escribe «Paso N de 3» (ese contador es ahora el del recorrido entero: destino y fechas, cómo planificar, itinerario).
    Lo que queda es su avance, que para los lectores de pantalla dice «1 de 3: Preferencias» (v58.71: con el nombre del tramo, que mira t89).
    Devuelve «1 de 3», o None si no hay asistente."""
    return pg.evaluate("(() => { const e = document.querySelector('#modal.open.wzfull .wzbar'); return e ? e.getAttribute('aria-valuetext').split(':')[0] : null; })()")
def wz_fuera(pg):
    """Saca el puntero de encima del botón de abajo (si queda ahí, el botón se ve con el color de «pasar por encima»)."""
    pg.mouse.move(1, 1)
def wz_seguir(pg):
    # el asistente ignora el botón de abajo durante 0,4 s después de cambiar de pantalla (un doble toque no puede avanzar dos pasos): se espera ese tiempo
    n = wz_paso(pg)[0]; pg.wait_for_timeout(420); pg.click('#wznext'); pg.wait_for_selector(f'.wz[data-step="{n + 1}"]:not([data-sub])', timeout=8000); wz_fuera(pg); pg.wait_for_timeout(120)
def wz_abrir(pg, paso=1, ms=None):
    """Abre el asistente y avanza hasta el paso pedido (1 a 3). ms: cuánto piensa el armado (window.__WZ_MS)."""
    if ms is not None: pg.evaluate("ms => { window.__WZ_MS = ms; }", ms)
    pg.evaluate('App.wizard()'); pg.wait_for_selector('.wz[data-step]', timeout=8000); pg.wait_for_timeout(150)
    for _ in range(4):   # v58.70: en el celular, si había quedado esperando en otro paso, se retoma ahí: se vuelve al paso 1 con la flecha
        if pg.locator('.wz[data-step="1"]').count(): break
        pg.click('#modal .wzback'); pg.wait_for_timeout(200)
    pg.wait_for_selector('.wz[data-step="1"]', timeout=8000)
    for _ in range(1, paso): wz_seguir(pg)
def wz_ir(pg, paso):
    """Con el asistente abierto, va al paso pedido con la flecha de volver o con «Continuar»."""
    while wz_paso(pg)[1]: pg.click('.wzback'); pg.wait_for_timeout(120)
    while wz_paso(pg)[0] > paso: pg.click('.wzback'); pg.wait_for_timeout(120)
    while wz_paso(pg)[0] < paso: wz_seguir(pg)
def wz_sub(pg, sel, nombre):
    """Toca una fila que abre otra pantalla. v58.71: «Límites de visitas por día» quedó dentro de «Configuración avanzada», que viene plegada: se abre antes."""
    if sel == '#limbtn' and not pg.evaluate("document.querySelector('.wzadv').open"): pg.click('.wzadv summary'); pg.wait_for_timeout(80)
    pg.click(sel); pg.wait_for_selector(f'.wz[data-sub="{nombre}"]', timeout=8000); pg.wait_for_timeout(120)
def wz_guardar(pg):
    pg.click('#wzsave'); pg.wait_for_selector('.wz:not([data-sub])', timeout=8000); wz_fuera(pg); pg.wait_for_timeout(120)
def wz_hora(pg, sel, v):
    pg.fill(sel, v); pg.dispatch_event(sel, 'change'); pg.wait_for_timeout(60)
# v58.71: «Terminar antes de las» está siempre a la vista («Sin límite» hasta que se elige una hora) y cada día se abre en la misma lista, sin otra pantalla
# ni «Guardar día». Por eso los ids de un día llevan su número: #wd_from_0, #wd_until_0, #wd_fill_0, #wd_gen_0. Los ayudantes se llaman igual que antes.
def wz_final(pg, modo, hora=None, k=None):
    """Hasta cuándo: 'pace' (sin límite) u 'hard' (con límite; sin hora, el que se propone al tocar el campo). k: el día, o None para el horario general."""
    pre, x = ('wg', '') if k is None else ('wd', f'_{k}')
    if modo == 'pace':
        if pg.locator(f'#{pre}_sinlim{x}').count(): pg.click(f'#{pre}_sinlim{x}'); pg.wait_for_timeout(80)
    elif hora: wz_hora(pg, f'#{pre}_until{x}', hora)
    else: pg.click(f'#{pre}_until{x}'); pg.wait_for_timeout(80)
def wz_general(pg, desde=None, maxima=None):
    """En el paso 2: el horario general. maxima: la hora de «Terminar antes de las», o False para «Sin límite»."""
    if desde: wz_hora(pg, '#wg_from', desde)
    if maxima: wz_final(pg, 'hard', maxima)
    elif maxima is False: wz_final(pg, 'pace')
def wz_dia_abrir(pg, k, abierto=True):
    """En el paso 2: abre (o cierra) el día k en la lista."""
    if (pg.get_attribute(f'#wd_row_{k}', 'aria-expanded') == 'true') != abierto: pg.click(f'#wd_row_{k}'); pg.wait_for_timeout(100)
def wz_dia(pg, k, on=None, modo=None, sumar=None, propio=None, desde=None, maxima=None, guardar=True):
    """En el paso 2: abre el día k y cambia lo pedido. propio=False vuelve al horario general; desde o maxima lo hacen propio. guardar=False lo deja abierto."""
    if on is not None: pg.set_checked(f'.wz .w_day[value="{k}"]', on); pg.wait_for_timeout(100)
    wz_dia_abrir(pg, k)
    if modo: pg.click(f'.wday[data-k="{k}"] .wmode [data-m="{modo}"]'); pg.wait_for_timeout(100)
    if sumar: wz_hora(pg, f'#wd_fill_{k}', sumar)
    if propio is None and (desde or maxima is not None): propio = True
    if propio is not None: pg.set_checked(f'#wd_gen_{k}', not propio); pg.wait_for_timeout(100)
    if desde: wz_hora(pg, f'#wd_from_{k}', desde)
    if maxima: wz_final(pg, 'hard', maxima, k)
    elif maxima is False: wz_final(pg, 'pace', None, k)
    if guardar: wz_dia_abrir(pg, k, False)
def wz_contador(pg, campo, valor):
    """Lleva un contador (− n +) al valor pedido, tocando sus botones."""
    for _ in range(30):
        v = int(pg.inner_text(f'#w_{campo}'))
        if v == valor: return
        pg.click(f'.wzstepper[data-f="{campo}"] [data-d="{1 if v < valor else -1}"]'); pg.wait_for_timeout(40)
    raise AssertionError(f'el contador {campo} no llegó a {valor}')
def wz_limites(pg, valores=None, estrictos=None):
    """En el paso 3: «Límites de visitas por día» (valores: {monumento, museo, parque}; estrictos: True / False)."""
    wz_sub(pg, '#limbtn', 'lim')
    for c, v in (valores or {}).items(): wz_contador(pg, c, v)
    if estrictos is not None: pg.check(f'input[name=w_strict][value="{1 if estrictos else 0}"]')
    wz_guardar(pg)
def wz_tope(pg, valor):
    """En el paso 3: «Tope diario por persona» (valor por persona, o None para «Sin tope»)."""
    wz_sub(pg, '#capbtn', 'cap')
    if valor is None: pg.check('input[name=w_capmode][value=none]')
    else: pg.check('input[name=w_capmode][value=max]'); pg.wait_for_timeout(80); pg.fill('#w_cap', str(valor))
    wz_guardar(pg)
def wz_elegir(pg, tipo, ids):
    """En el paso 3: marca lugares como imprescindibles (tipo 'must') o a excluir ('excl')."""
    wz_sub(pg, f'#{tipo}btn', 'pick')
    for i in ids: pg.check(f'.mrow input[value="{i}"]')
    wz_guardar(pg)
def wz_excursiones(pg, ids):
    wz_sub(pg, '#excbtn', 'exc')
    for i in ids: pg.check(f'.w_exc[value="{i}"]')
    wz_guardar(pg)
def wz_gratis(pg, exteriores):
    """En el paso 3: «Solo visitas gratuitas» y la respuesta al cartel de visitas exteriores."""
    pg.check('#w_free'); pg.wait_for_selector('#dlgback.open'); pg.wait_for_timeout(150)
    pg.click('#dlgYes' if exteriores else '#dlgNo'); pg.wait_for_timeout(200)
def wz_lanzar(pg):
    """Toca «Crear mi itinerario» y no espera a que termine (para mirar la pantalla «Armando recorrido…»)."""
    pg.wait_for_timeout(420)   # misma espera que en wz_seguir: «Crear mi itinerario» no responde al segundo toque de un doble toque
    pg.click('#wgo')
def wz_generar(pg, espera=120000, pausa=800):
    wz_lanzar(pg); pg.wait_for_function("!document.getElementById('thinking')", timeout=espera); pg.wait_for_timeout(pausa)
def wz_todos(pg):
    """En el paso 2: marca todos los días (los que ya tienen visitas arrancan sin marcar, para que queden como están)."""
    for k in pg.evaluate("[...document.querySelectorAll('.wz .w_day')].filter(x => !x.checked && !x.disabled).map(x => x.value)"):
        pg.check(f'.wz .w_day[value="{k}"]'); pg.wait_for_timeout(40)
def wz_cerrar(pg):
    """Sale del asistente como lo haría la persona: la ✕ en la computadora; en el celular (v58.70) no hay ✕: la flecha, paso a paso, hasta salir."""
    for _ in range(8):
        if not pg.locator('#modal.open .wz').count(): return
        x = pg.locator('#modal .wzx:visible')
        if x.count(): x.click()
        else: pg.click('#modal .wzback')
        pg.wait_for_timeout(300)
    raise AssertionError('wz_cerrar: el asistente sigue abierto')
def cerrar_pant(pg):
    """Cierra una pantalla completa (elegir destino, fechas, «Revisá tu viaje») o una ventana: la ✕ si está a la vista; si no, la flecha del celular (v58.70)."""
    x = pg.locator('#modal .mclose:visible')
    (x if x.count() else pg.locator('#modal .pkback')).click(); pg.wait_for_timeout(300)
