# v58.14 · Ajustes y Perfil. La barra de abajo trae «Ajustes» (idioma, moneda, sin conexión, copia de seguridad, notificaciones, ayuda e información);
# Perfil (la cuenta, Mis viajes y el estilo de viaje) queda detrás de la «F» de arriba, que ahora está con o sin viaje.
# A. Ajustes: la barra, qué se ve y qué no, sin abrir la pantalla de ingreso.   B. La «F» y Perfil (con y sin sesión, con y sin viaje).
# C. Textos, filas con el tamaño de un dedo y nada que se desborde.            D. La computadora (pestañas de arriba).
# Todo lo que la app le pide a Supabase se desvía a un Supabase de mentira local (tests/support/fakesb-server.mjs): nunca sale a internet.
# tiempo-maximo: 600
import sys, json, re, subprocess, urllib.request, urllib.error
from urllib.parse import urlparse
sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright

REPO = '/home/claude/viajes-prototipo'
CFG = open(REPO + '/src/config.js').read()
SB_KEY = re.search(r"SUPABASE_KEY = '([^']+)'", CFG).group(1)
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:300]))
def sec(nombre):
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:200])
    return deco

# ---------- el Supabase de mentira (Node), como en t42 ----------
class Fake:
    def __init__(self, port):
        self.port = port
        self.p = subprocess.Popen(['node', REPO + '/tests/support/fakesb-server.mjs', str(port), json.dumps({'key': SB_KEY})], stdout=subprocess.PIPE, text=True)
        assert self.p.stdout.readline().startswith('LISTO')
    def code(self, email, kind='signup'):
        r = urllib.request.Request(f'http://127.0.0.1:{self.port}/__test/code?email={email}&type={kind}')
        return json.loads(urllib.request.urlopen(r, timeout=10).read())['code']
    def stop(self): self.p.terminate()
HOP = {'host', 'content-length', 'connection', 'origin', 'accept-encoding', 'referer', 'user-agent', 'sec-fetch-site', 'sec-fetch-mode', 'sec-fetch-dest', 'sec-ch-ua', 'sec-ch-ua-mobile', 'sec-ch-ua-platform'}
def wire(pg, fake):
    def h(route, request):
        if request.method == 'OPTIONS':
            route.fulfill(status=204, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': request.headers.get('access-control-request-headers', '*'), 'access-control-allow-methods': 'GET, POST, PUT, DELETE, OPTIONS'}, body=''); return
        u = urlparse(request.url)
        req = urllib.request.Request(f'http://127.0.0.1:{fake.port}{u.path}' + (f'?{u.query}' if u.query else ''), data=request.post_data_buffer, method=request.method, headers={k: v for k, v in request.headers.items() if k.lower() not in HOP})
        try: r = urllib.request.urlopen(req, timeout=15); st, body, hd = r.status, r.read(), dict(r.headers)
        except urllib.error.HTTPError as e: st, body, hd = e.code, e.read(), dict(e.headers)
        hd = {k: v for k, v in hd.items() if k.lower() not in ('transfer-encoding', 'connection', 'keep-alive', 'content-length')}
        hd['access-control-allow-origin'] = '*'; hd['access-control-expose-headers'] = 'retry-after, x-supabase-api-version'
        route.fulfill(status=st, headers=hd, body=body)
    pg.route('**/*.supabase.co/**', h)
def newpage(b, fake, W=390, mobile=True):
    pg, errs = mk(b, W, 844 if mobile else 800, mobile)
    wire(pg, fake)
    return pg, errs

def vis(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return c.display !== 'none' && c.visibility !== 'hidden' && r.width > 0 && r.height > 0; }", sel)
def modal_open(pg): return pg.evaluate("document.querySelector('#modal').classList.contains('open')")
def wait_ui(pg, ms=250): pg.wait_for_timeout(ms)
def goto_guest(pg): pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900)
def texto(pg): return pg.evaluate("document.querySelector('#pbody').innerText")
def titulo(pg): return pg.evaluate("(() => { const h = document.querySelector('#pbody .pagehead h2'); return h ? h.innerText.trim() : ''; })()")
def sheet_text(pg): return pg.evaluate("document.querySelector('#modal').innerText")
def registrar(pg, name, email, password):
    pg.click('.authtabs button:nth-child(2)'); wait_ui(pg)
    pg.fill('#au-name', name); pg.fill('#au-email', email); pg.fill('#au-pass', password); pg.click('#au-go'); pg.wait_for_timeout(800)
    pg.fill('#au-code', fake.code(email.lower(), 'signup')); pg.click('#au-go'); pg.wait_for_timeout(1300)
def encabezado(pg):
    """Las cinco piezas de arriba: dentro de la pantalla, sin pisarse, con «Belanco» y «Modo demostración» enteros, y cuánto del nombre de la ciudad se ve."""
    return pg.evaluate("""() => {
      const els = ['.phead .logo-mark', '.phead .brand', '.phead .citybtn', '.phead .gear', '.phead .profbtn'].map(s => document.querySelector(s)).filter(e => e && getComputedStyle(e).display !== 'none');
      const r = els.map(e => e.getBoundingClientRect()), W = document.documentElement.clientWidth;
      let pisa = false; for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) if (r[i].left < r[j].right - 0.5 && r[j].left < r[i].right - 0.5) pisa = true;
      const nom = document.querySelector('.phead .brand b'), demo = document.querySelector('.phead .brand small'), cn = document.querySelector('.phead .citybtn .cn');
      return { n: els.length, dentro: r.every(x => x.left >= -0.5 && x.right <= W + 0.5), pisa, nombreEntero: !!nom && nom.scrollWidth <= nom.clientWidth + 1,
               demoEntero: !!demo && demo.scrollWidth <= demo.clientWidth + 1, ciudad: cn ? cn.textContent : null, ciudadCortada: !!cn && cn.scrollWidth > cn.clientWidth + 1, ciudadVisible: cn ? cn.clientWidth : 0, ciudadNecesita: cn ? cn.scrollWidth : 0 };
    }""")

APP_ROWS = ['Idioma', 'Moneda', 'Sin conexión', 'Copia de seguridad', 'Notificaciones', 'Diagnóstico técnico', 'Acerca de Belanco', 'Términos de uso', 'Política de privacidad']
SOLO_PERFIL = ['Mi estilo de viaje', 'Cerrar sesión', 'Eliminar cuenta', 'Planificación inteligente', 'Capacidad para caminar']
SOLO_AJUSTES = ['Idioma', 'Sin conexión', 'Copia de seguridad', 'Notificaciones', 'Política de privacidad', 'Términos de uso', 'Diagnóstico técnico', 'Acerca de Belanco', 'Mostrar precios']
PA, PB = 'clave-de-ana-123', 'clave-de-beto-456'
fake = Fake(5254)
with sync_playwright() as p:
    b = browser(p)

    # ---------- A. Ajustes ----------
    @sec('A · Ajustes')
    def _():
        for W, mobile in ((390, True), (1280, False)):
            pg, errs = newpage(b, fake, W, mobile); goto_guest(pg); tag = f'{W} · A'
            nav = '.bnav' if mobile else '.tabs'
            tabs = pg.evaluate(f"[...document.querySelectorAll('{nav} button')].map(x => x.dataset.tab)")
            rot = pg.evaluate(f"[...document.querySelectorAll('{nav} button .lbl, {nav} button')].filter(x => x.matches('.lbl') || !x.querySelector('.lbl')).map(x => x.innerText.replace(/\\s+/g, ' ').trim())")
            chk(tabs == ['home', 'map', 'trip', 'tickets', 'settings'], f'{tag}: las secciones son Inicio, Mapa, Mi viaje, Entradas y Ajustes (ya no Perfil)', tabs)
            chk(rot == ['Inicio', 'Mapa', 'Mi viaje', 'Entradas', 'Ajustes'], f'{tag}: …y se leen así', rot)
            if mobile: chk(pg.evaluate("document.querySelector('.bnav [data-tab=settings] svg') !== null"), f'{tag}: «Ajustes» lleva su icono')
            pg.click(f'{nav} [data-tab=settings]'); wait_ui(pg, 500)
            chk(titulo(pg) == 'Ajustes' and pg.evaluate("document.querySelector('[data-tab=settings].active') !== null"), f'{tag}: «Ajustes» abre la pantalla Ajustes y queda como sección activa', titulo(pg))
            chk(not modal_open(pg), f'{tag}: sin viaje y sin sesión, «Ajustes» NO abre la pantalla de ingreso')
            tx = texto(pg)
            for r in APP_ROWS: chk(r in tx or (r == 'Moneda' and 'Mostrar precios y presupuesto en' in tx), f'{tag}: Ajustes muestra «{r}»', tx[:200])
            for r in SOLO_PERFIL: chk(r not in tx, f'{tag}: …y no muestra «{r}» (eso es de Perfil)')
            chk(pg.evaluate("document.querySelector('#pbody .mytrips')") is None, f'{tag}: …ni la lista de viajes (Ajustes solo tiene la fila «Mis viajes»; la lista es de Perfil)')
            heads = pg.evaluate("[...document.querySelectorAll('#pbody .sech')].map(x => x.innerText.trim())")
            chk(heads[:1] == ['Cuenta'] and 'Aplicación' in heads and 'Ayuda e información' in heads, f'{tag}: está ordenado en grupos: Cuenta, Aplicación y Ayuda e información', heads)
            # privacidad, términos y acerca de: directo en Ajustes, sin una página más en el medio
            for k in ('acerca', 'terminos', 'privacidad'):
                chk(vis(pg, f'#pbody a.prow[href="legal/{k}.html"]'), f'{tag}: el enlace a legal/{k}.html está a la vista en Ajustes')
            chk(f'Belanco · versión {app_version()}' in tx, f'{tag}: al final dice la versión ({app_version()})')
            # lo que todavía no existe no se muestra como si existiera
            chk(pg.evaluate("document.querySelector('#pbody [data-row=notif]').innerText").count('Próximamente') == 1, f'{tag}: «Notificaciones» sigue diciendo «Próximamente»')
            chk('Descargá mapas' not in tx and 'mapas enteros' not in tx, f'{tag}: «Sin conexión» no promete bajar mapas (la app no los baja)')
            chk(pg.evaluate("document.querySelector('#offchip') !== null"), f'{tag}: «Sin conexión» muestra su estado a la derecha')
            # moneda a un toque, con el cartel de precio estimado
            chk('El precio es un estimado; la cotización puede variar según tu banco.' in pg.evaluate("document.querySelector('.pcur').innerText"), f'{tag}: Moneda sigue con el cartel de precio estimado')
            pg.click('.pcur .mini-seg button:has-text("Euro")'); wait_ui(pg, 300)
            chk(pg.evaluate("document.querySelector('.pcur .mini-seg button.on').innerText.includes('Euro')"), f'{tag}: Moneda se cambia con un toque (Euro)')
            pg.click('.pcur .mini-seg button:has-text("Dólar")'); wait_ui(pg, 200)
            # Idioma y Copia de seguridad se abren desde acá
            pg.click('#pbody [data-row=lang]'); wait_ui(pg, 400)
            chk(modal_open(pg) and 'Belanco está en' in sheet_text(pg), f'{tag}: «Idioma» abre su hoja')
            pg.evaluate("App.close()"); wait_ui(pg, 350)
            pg.click('#pbody [data-row=backup]'); wait_ui(pg, 400)
            chk(modal_open(pg) and 'Restaurar desde un archivo' in sheet_text(pg), f'{tag}: «Copia de seguridad» abre su hoja desde Ajustes')
            pg.evaluate("App.close()"); wait_ui(pg, 350)
            pg.click('#pbody [data-row=offline]'); pg.wait_for_function("document.querySelector('#modal').innerText.includes('Ajustes → Copia de seguridad')", timeout=5000); wait_ui(pg, 100)
            chk('Perfil → Copia de seguridad' not in sheet_text(pg), f'{tag}: «Sin conexión» manda a «Ajustes → Copia de seguridad» (ya no a Perfil)')
            pg.evaluate("App.close()"); wait_ui(pg, 350)
            # la cuenta: invitado
            chk('Sin cuenta' in pg.evaluate("document.querySelector('#pbody [data-row=account]').innerText"), f'{tag}: invitado: «Mi cuenta» dice «Sin cuenta»')
            pg.click('#pbody [data-row=account]'); pg.wait_for_selector('#modal.authsheet.open', timeout=4000); wait_ui(pg, 250)
            chk('Ingresá a Belanco' in sheet_text(pg), f'{tag}: …y lleva a la pantalla de ingreso')
            pg.click('text=Seguir sin cuenta'); wait_ui(pg, 350)
            chk(not modal_open(pg) and titulo(pg) == 'Ajustes', f'{tag}: «Seguir sin cuenta» la cierra y se queda en Ajustes')
            # «Preferencias de viaje» lleva a Perfil, parado en «Mi estilo de viaje»
            pg.click('#pbody [data-row=travelprefs]'); wait_ui(pg, 500)
            chk(titulo(pg) == 'Tu perfil de viaje', f'{tag}: «Preferencias de viaje» lleva a Perfil (también un invitado)', titulo(pg))
            chk(pg.evaluate("(() => { const a = document.querySelector('#estilo'), c = document.querySelector('#pbody'); if (!a) return false; const r = a.getBoundingClientRect(), q = c.getBoundingClientRect(); return r.top >= q.top - 2 && r.top < q.bottom - 40; })()"), f'{tag}: …y se ve «Mi estilo de viaje» (no hay que buscarlo)')
            # (revisión, ronda 2) no alcanza con ver el título «Mi estilo de viaje» pegado al borde de abajo: la primera preferencia tiene que verse entera
            chk(pg.evaluate("(() => { const a = document.querySelector('#pbody .plist .prow'), c = document.querySelector('#pbody'); if (!a) return false; const r = a.getBoundingClientRect(), q = c.getBoundingClientRect(); return r.top >= q.top - 2 && r.bottom <= q.bottom + 2; })()"), f'{tag}: …con su primera preferencia («Capacidad para caminar») a la vista, entera')
            # «Mis viajes» (abrir, duplicar o eliminar viajes y crear uno nuevo) tiene su fila en Ajustes: sin cuenta, la «F» abre el ingreso y no habría otra forma a la vista de llegar a la lista
            pg.click(f'{nav} [data-tab=settings]'); wait_ui(pg, 400)
            fila = pg.evaluate("(() => { const r = document.querySelector('#pbody [data-row=trips]'); return r ? r.innerText.replace(/\\s+/g, ' ').trim() : null; })()")
            chk(fila is not None and fila.startswith('Mis viajes'), f'{tag}: Ajustes → Cuenta tiene la fila «Mis viajes»', fila)
            orden = pg.evaluate("[...document.querySelectorAll('#pbody [data-row]')].slice(0, 3).map(x => x.dataset.row)")
            chk(orden == ['account', 'trips', 'travelprefs'], f'{tag}: …entre «Mi cuenta» y «Preferencias de viaje»', orden)
            pg.click('#pbody [data-row=trips]'); wait_ui(pg, 500)
            chk(titulo(pg) == 'Tu perfil de viaje' and not modal_open(pg), f'{tag}: «Mis viajes» lleva a Perfil, sin pantalla de ingreso (también un invitado)', titulo(pg))
            chk(pg.evaluate("(() => { const a = document.querySelector('#misviajes'), c = document.querySelector('#pbody'); if (!a) return false; const r = a.getBoundingClientRect(), q = c.getBoundingClientRect(); return r.top >= q.top - 2 && r.bottom <= q.bottom + 2; })()"), f'{tag}: …con la tarjeta «Mis viajes» a la vista')
            # (revisión, ronda 2) sin cuenta, «Mis viajes» es lo primero que hay debajo del título: no hace falta desplazar nada y el título «Tu perfil de viaje» no se esconde
            chk(pg.evaluate("document.querySelector('#pbody').scrollTop") == 0 and pg.evaluate("(() => { const h = document.querySelector('#pbody .pagehead h2'), c = document.querySelector('#pbody'); if (!h) return false; const r = h.getBoundingClientRect(), q = c.getBoundingClientRect(); return r.top >= q.top - 2 && r.bottom <= q.bottom + 2; })()"), f'{tag}: …sin esconder el título «Tu perfil de viaje» (sin cuenta no hay nada que desplazar)', pg.evaluate("document.querySelector('#pbody').scrollTop"))
            # (revisión, ronda 2) sin cuenta, la «F» abre el ingreso: no es «la página actual» para un lector de pantalla, aunque estés mirando Perfil
            chk(pg.evaluate("document.querySelector('.phead .profbtn').getAttribute('aria-current')") is None, f'{tag}: …y la «F» no se anuncia como «página actual» (sin cuenta abre el ingreso)')
            chk(vis(pg, '#misviajes button.btn') and 'Crear nuevo viaje' in pg.evaluate("document.querySelector('#misviajes').innerText"), f'{tag}: …y «Crear nuevo viaje» a un toque')
            chk(not [e for e in errs if 'PAGEERR' in e], f'{tag}: sin errores de página', errs[:2])
            pg.context.close()

    # ---------- B. la «F» y Perfil ----------
    @sec('B · la F y Perfil')
    def _():
        for W, mobile, email in ((390, True, 'ana@example.com'), (1280, False, 'beto@example.com')):
            pg, errs = newpage(b, fake, W, mobile); goto_guest(pg); tag = f'{W} · B'
            chk(vis(pg, '.phead .profbtn') and not vis(pg, '.phead .gear'), f'{tag}: sin viaje, arriba está la «F» (silueta de invitado) y no el menú')
            # con un viaje: ahora la «F» queda junto al selector y al menú
            setup(pg, 'roma', '2027-01-19', '2027-01-25')
            chk(vis(pg, '.phead .citybtn') and vis(pg, '.phead .gear') and vis(pg, '.phead .profbtn'), f'{tag}: con un viaje, arriba están el selector de ciudad, el menú Y la «F»')
            # el ≡ abre las preferencias del viaje y no se llama «Ajustes» (así se llama la sección de la barra)
            pg.click('.phead .gear'); wait_ui(pg, 400)
            h = pg.evaluate("(document.querySelector('#modal h2') || {innerText: ''}).innerText.trim()")
            chk(modal_open(pg) and h == 'Ajustes del viaje', f'{tag}: el menú ≡ abre «Ajustes del viaje» (no «Ajustes»)', h)
            chk('Guardar cambios' in sheet_text(pg) and 'Guardar ajustes' not in sheet_text(pg), f'{tag}: …con el botón «Guardar cambios»')
            pg.evaluate("App.close()"); wait_ui(pg, 300)
            # invitado con viaje: la «F» abre la pantalla de ingreso; «Ajustes» no
            pg.click('.phead .profbtn'); pg.wait_for_selector('#modal.authsheet.open', timeout=4000); wait_ui(pg, 250)
            chk('Ingresá a Belanco' in sheet_text(pg), f'{tag}: invitado con viaje: la «F» abre «Ingresá a Belanco»')
            chk(pg.evaluate("document.querySelector('.authtabs') !== null"), f'{tag}: …con Ingresar / Crear cuenta')
            registrar(pg, 'Ana Pérez' if mobile else 'Beto Gómez', email, PA if mobile else PB)
            chk(not modal_open(pg) and pg.evaluate("document.querySelector('.phead .profbtn .pinit').innerText") == ('A' if mobile else 'B'), f'{tag}: con la cuenta creada, la «F» pasa a ser la inicial')
            nombre = 'Ana Pérez' if mobile else 'Beto Gómez'
            # la «F» lleva directo a Perfil
            pg.click('.phead .profbtn'); wait_ui(pg, 500)
            chk(titulo(pg) == 'Tu perfil de viaje' and not modal_open(pg), f'{tag}: con sesión, la «F» lleva directo a Perfil', titulo(pg))
            chk(pg.evaluate("document.querySelector('.phead .profbtn').classList.contains('on')"), f'{tag}: …y la «F» se marca como la pantalla en la que estás')
            chk(pg.evaluate("document.querySelector('.phead .profbtn').getAttribute('aria-current')") == 'page', f'{tag}: …y se anuncia con aria-current=«page» (para lectores de pantalla)')
            card = pg.evaluate("document.querySelector('[data-acct]') ? document.querySelector('[data-acct]').innerText : ''")
            chk(nombre in card and email in card and 'Cerrar sesión' in card and 'Eliminar cuenta' in card, f'{tag}: Perfil muestra la cuenta (nombre, correo, cerrar sesión, eliminar)', card)
            chk('solo en este dispositivo' in card, f'{tag}: …y sigue diciendo que los viajes viven solo en este dispositivo', card)
            tx = texto(pg)
            chk(pg.locator('#pbody .mytrips .trow').count() == 1 and 'Crear nuevo viaje' in tx and 'Roma' in pg.evaluate("document.querySelector('#pbody .mytrips .trow').innerText"), f'{tag}: Perfil tiene «Mis viajes» con el viaje a Roma y «Crear nuevo viaje»')
            for r in ('Mi estilo de viaje', 'Capacidad para caminar', 'Ritmo de viaje', 'Preferencias de movilidad', 'Tus intereses', 'Planificación inteligente'):
                chk(r in tx, f'{tag}: Perfil tiene «{r}»')
            for r in SOLO_AJUSTES: chk(r not in tx, f'{tag}: …y no tiene «{r}» (eso es de Ajustes)')
            chk('versión' not in tx, f'{tag}: …ni la versión de la app')
            # Ajustes con sesión: «Mi cuenta» dice quién sos y lleva a Perfil
            pg.click(f"{'.bnav' if mobile else '.tabs'} [data-tab=settings]"); wait_ui(pg, 400)
            fila = pg.evaluate("document.querySelector('#pbody [data-row=account]').innerText")
            chk(nombre in fila and email in fila, f'{tag}: en Ajustes, «Mi cuenta» muestra {nombre} y su correo', fila)
            chk(not modal_open(pg) and not pg.evaluate("document.querySelector('.phead .profbtn').classList.contains('on')") and pg.evaluate("document.querySelector('.phead .profbtn').getAttribute('aria-current')") is None, f'{tag}: …y con Ajustes abierto la «F» ya no está marcada (ni anunciada)')
            pg.click('#pbody [data-row=account]'); wait_ui(pg, 400)
            chk(titulo(pg) == 'Tu perfil de viaje' and not modal_open(pg), f'{tag}: con sesión, «Mi cuenta» lleva a Perfil', titulo(pg))
            # con sesión, la fila «Mis viajes» de Ajustes también lleva a la lista
            pg.click(f"{'.bnav' if mobile else '.tabs'} [data-tab=settings]"); wait_ui(pg, 400)
            pg.click('#pbody [data-row=trips]'); wait_ui(pg, 500)
            chk(titulo(pg) == 'Tu perfil de viaje' and 'Roma' in pg.evaluate("(document.querySelector('#misviajes') || {innerText: ''}).innerText"), f'{tag}: con sesión, «Mis viajes» de Ajustes lleva a Perfil con el viaje a Roma a la vista', titulo(pg))
            # Inicio sigue teniendo su tarjeta «Preferencias» hacia Perfil
            pg.evaluate("App.tab('home')"); wait_ui(pg, 400)
            pg.click('#pbody .qcard:has-text("Preferencias")'); wait_ui(pg, 400)
            chk(titulo(pg) == 'Tu perfil de viaje', f'{tag}: la tarjeta «Preferencias» de Inicio sigue llevando a Perfil', titulo(pg))
            # cerrar sesión: Perfil sigue andando y la «F» vuelve a la silueta
            pg.click('[data-acct] >> text=Cerrar sesión'); pg.wait_for_selector('#dlgback.open'); pg.click('#dlgYes'); pg.wait_for_timeout(900)
            chk(titulo(pg) == 'Tu perfil de viaje' and pg.evaluate("document.querySelector('[data-acct]')") is None, f'{tag}: al cerrar la sesión, Perfil sigue (sin la tarjeta de la cuenta)')
            chk(vis(pg, '.phead .profbtn') and pg.evaluate("document.querySelector('.phead .profbtn .pinit')") is None, f'{tag}: …y arriba vuelve la silueta de invitado')
            pg.click(f"{'.bnav' if mobile else '.tabs'} [data-tab=settings]"); wait_ui(pg, 400)
            chk('Sin cuenta' in pg.evaluate("document.querySelector('#pbody [data-row=account]').innerText"), f'{tag}: …y Ajustes vuelve a decir «Sin cuenta»')
            chk(not [e for e in errs if 'PAGEERR' in e], f'{tag}: sin errores de página', errs[:2])
            pg.context.close()

    # ---------- C. el encabezado no se rompe, nada se desborda, filas del tamaño de un dedo ----------
    @sec('C · medidas')
    def _():
        for W in (430, 390, 375, 360, 320):
            for ciudad in ('roma', 'barcelona', 'sansebastian'):
                pg, errs = newpage(b, fake, W, True); goto_guest(pg); setup(pg, ciudad, '2027-01-19', '2027-01-25'); tag = f'{W} · {ciudad} · C'
                e = encabezado(pg)
                chk(e['n'] == 5 and e['dentro'] and not e['pisa'] and e['nombreEntero'], f'{tag}: con viaje, el encabezado entra en la pantalla, sin pisarse y con «Belanco» entero', e)
                chk(e['demoEntero'], f'{tag}: …y «Modo demostración» no queda cortado con «…»', e)
                # la «F» le quita lugar a la ciudad: un nombre normal se tiene que seguir leyendo entero (Roma y Barcelona; a 320 px, Roma)
                if ciudad == 'roma' or (ciudad == 'barcelona' and W >= 360):
                    chk(not e['ciudadCortada'], f'{tag}: …y el nombre de la ciudad se lee entero', e)
                if ciudad == 'sansebastian' and W >= 360:
                    chk(e['ciudadVisible'] >= 0.7 * e['ciudadNecesita'], f'{tag}: …y de un nombre largo se ve la mayor parte (con «…» al final)', e)
                for t in ('settings', 'profile'):
                    pg.evaluate(f"App.tab('{t}')"); wait_ui(pg, 350)
                    ov = pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
                    chk(ov <= 0, f'{tag}: «{t}» no se desborda a los costados', ov)
                pg.evaluate("App.tab('settings')"); wait_ui(pg, 300)
                bajos = pg.evaluate("[...document.querySelectorAll('#pbody .prow')].filter(x => x.getBoundingClientRect().height < 44).map(x => x.innerText.slice(0, 20))")
                chk(not bajos, f'{tag}: todas las filas de Ajustes miden al menos 44 px de alto (para el dedo)', bajos)
                chk(not [x for x in errs if 'PAGEERR' in x], f'{tag}: sin errores de página', errs[:2])
                pg.context.close()
        # sin viaje, a 320 px: también entra
        pg, errs = newpage(b, fake, 320, True); goto_guest(pg)
        e = encabezado(pg)
        chk(e['dentro'] and not e['pisa'] and e['nombreEntero'], '320 · sin viaje: el encabezado entra y «Belanco» se lee entero', e)
        pg.context.close()

    # ---------- E. nombres y correos larguísimos ----------
    @sec('E · textos largos')
    def _():
        NOMBRE = 'Nombre Apellido Segundo Apellido Muy Largo'
        for W in (390, 320):
            CORREO = f'nombre.apellido.muy.largo.de.prueba.{W}.1234567890@subdominio-largo.ejemplo.com'   # uno por ancho: el servidor de mentira ya conoce el anterior
            pg, errs = newpage(b, fake, W, True); goto_guest(pg); tag = f'{W} · E'
            setup(pg, 'roma', '2027-01-19', '2027-01-25')
            pg.click('.phead .profbtn'); pg.wait_for_selector('#modal.authsheet.open', timeout=4000); wait_ui(pg, 250)
            ov = pg.evaluate("(() => { const m = document.querySelector('#modal'); return { hoja: m.scrollWidth - m.clientWidth, pagina: document.documentElement.scrollWidth - window.innerWidth }; })()")
            chk(ov['hoja'] <= 1 and ov['pagina'] <= 0, f'{tag}: la hoja de ingreso no se desborda', ov)
            pg.click('.authtabs button:nth-child(2)'); wait_ui(pg, 250)
            ov = pg.evaluate("(() => { const m = document.querySelector('#modal'); return { hoja: m.scrollWidth - m.clientWidth, pagina: document.documentElement.scrollWidth - window.innerWidth }; })()")
            chk(ov['hoja'] <= 1 and ov['pagina'] <= 0, f'{tag}: …ni la de «Crear cuenta»', ov)
            registrar(pg, NOMBRE, CORREO, 'clave-larga-789')
            pg.evaluate("App.tab('settings')"); wait_ui(pg, 400)
            fila = pg.evaluate("""() => { const r = document.querySelector('#pbody [data-row=account]'), s = r.querySelector('.ptx small'), t = s.querySelector('.trunc') || s;
                const a = r.getBoundingClientRect(), c = t.getBoundingClientRect();
                return { texto: s.innerText, dentro: c.right <= a.right + 0.5 && c.left >= a.left - 0.5, sinPasarse: t.scrollWidth <= t.clientWidth + 1 || (getComputedStyle(t).textOverflow === 'ellipsis' && getComputedStyle(t).overflowX === 'hidden' && getComputedStyle(t).whiteSpace === 'nowrap'), alto: a.height, ancho: document.documentElement.scrollWidth - window.innerWidth }; }""")
            chk(NOMBRE.split()[0] in fila['texto'] and 'nombre.apellido' in fila['texto'] and f'.{W}.1234567890@' in fila['texto'], f'{tag}: «Mi cuenta» muestra el nombre y el correo (completos en el texto)', fila['texto'])
            chk(fila['dentro'] and fila['sinPasarse'], f'{tag}: …y con un correo larguísimo el texto no se sale de la fila (se corta con «…»)', fila)
            chk(fila['ancho'] <= 0, f'{tag}: …ni empuja la pantalla hacia los costados', fila['ancho'])
            chk(fila['alto'] < 90, f'{tag}: …y la fila sigue siendo de una sola línea de subtítulo', fila['alto'])
            pg.click('.phead .profbtn'); wait_ui(pg, 500)
            ov = pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
            chk(titulo(pg) == 'Tu perfil de viaje' and ov <= 0, f'{tag}: Perfil con esos mismos datos tampoco se desborda', ov)
            chk(pg.evaluate("document.querySelector('.phead .profbtn .pinit').innerText") == 'N', f'{tag}: la «F» muestra la inicial del nombre (N)')
            chk(not [x for x in errs if 'PAGEERR' in x], f'{tag}: sin errores de página', errs[:2])
            pg.context.close()

    # ---------- D. computadora ----------
    @sec('D · computadora')
    def _():
        pg, errs = newpage(b, fake, 1280, False); goto_guest(pg); setup(pg, 'roma', '2027-01-19', '2027-01-25'); tag = '1280 · D'
        chk(pg.evaluate("document.querySelector('.tabs [data-tab=profile]')") is None, f'{tag}: las pestañas de arriba ya no tienen «Perfil»')
        pg.click('.tabs [data-tab=settings]'); wait_ui(pg, 400)
        chk(titulo(pg) == 'Ajustes' and 'Política de privacidad' in texto(pg), f'{tag}: la pestaña «Ajustes» abre Ajustes, con la política de privacidad a la vista')
        chk(vis(pg, '.phead .profbtn'), f'{tag}: la «F» está arriba también con un viaje')
        chk(not [x for x in errs if 'PAGEERR' in x], f'{tag}: sin errores de página', errs[:2])
        pg.context.close()
    b.close()
fake.stop()
