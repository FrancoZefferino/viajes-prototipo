# v58.14 · Ajustes y Perfil. La barra de abajo trae «Ajustes» (idioma, moneda, sin conexión, copia de seguridad, notificaciones, ayuda e información);
# Perfil (la cuenta, Mis viajes y el estilo de viaje) queda detrás de la «F» de arriba, que ahora está con o sin viaje.
# A. Ajustes: la barra, qué se ve y qué no, sin abrir la pantalla de ingreso.   B. La «F» y Perfil (con y sin sesión, con y sin viaje).
# C. Textos, filas con el tamaño de un dedo y nada que se desborde.            D. La computadora (pestañas de arriba).
# Todo lo que la app le pide a Supabase se desvía a un Supabase de mentira local (tests/support/fakesb-server.mjs): nunca sale a internet.
# tiempo-maximo: 600
# v58.15: Ajustes tiene dos niveles (una primera pantalla con 4 botones: Cuenta, Aplicación, Moneda y precios, Ayuda e información; cada uno abre su tema con una flecha para volver);
# Perfil lleva una flecha que vuelve a Cuenta cuando se llegó desde ahí (y ninguna cuando se llegó por la «F»).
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
def sub(pg, k):
    """v58.15: desde la primera pantalla de Ajustes, entra al tema k (cuenta, app, moneda o ayuda)."""
    pg.click(f'#pbody [data-sub={k}]'); wait_ui(pg, 350)
def flecha(pg): return pg.evaluate("(() => { const b = document.querySelector('#pbody .pagehead.back .backbtn'); if (!b) return null; const r = b.getBoundingClientRect(); return { label: b.getAttribute('aria-label'), w: Math.round(r.width), h: Math.round(r.height) }; })()")
def atras(pg): pg.click('#pbody .pagehead.back .backbtn'); wait_ui(pg, 350)
def registrar(pg, name, email, password):
    pg.click('.authtabs button:nth-child(2)'); wait_ui(pg)
    pg.fill('#au-name', name); pg.fill('#au-email', email); pg.fill('#au-pass', password); pg.click('#au-go'); pg.wait_for_timeout(800)
    pg.fill('#au-code', fake.code(email.lower(), 'signup')); pg.click('#au-go'); pg.wait_for_timeout(1300)
def encabezado(pg):
    """v58.15: las piezas de arriba (logo, «Belanco» y la «F»; el selector de ciudad solo aparece en el Mapa): dentro de la pantalla, sin pisarse y con «Belanco» entero. Si el selector está a la vista (escritorio, en el Mapa), también cuánto del nombre de la ciudad se ve."""
    return pg.evaluate("""() => {
      const els = ['.phead .logo-mark', '.phead .brand', '.phead .citybtn', '.phead .profbtn'].map(s => document.querySelector(s)).filter(e => e && getComputedStyle(e).display !== 'none');
      const r = els.map(e => e.getBoundingClientRect()), W = document.documentElement.clientWidth;
      let pisa = false; for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) if (r[i].left < r[j].right - 0.5 && r[j].left < r[i].right - 0.5) pisa = true;
      const nom = document.querySelector('.phead .brand b'), cn = document.querySelector('.phead .citybtn .cn');
      return { n: els.length, dentro: r.every(x => x.left >= -0.5 && x.right <= W + 0.5), pisa, nombreEntero: !!nom && nom.scrollWidth <= nom.clientWidth + 1,
               sinDemo: document.querySelector('.phead .brand small') === null, ciudad: cn ? cn.textContent : null, ciudadCortada: !!cn && cn.scrollWidth > cn.clientWidth + 1, ciudadVisible: cn ? cn.clientWidth : 0, ciudadNecesita: cn ? cn.scrollWidth : 0 };
    }""")
def barra_mapa(pg):
    """v58.15: en el celular el selector de ciudad vive solo en la barra del Mapa («Belanco» + la ciudad): dentro de la pantalla, sin pisarse, y cuánto del nombre se ve."""
    return pg.evaluate("""() => {
      const els = ['.maphead .mh-brand', '.maphead .citybtn'].map(s => document.querySelector(s)).filter(e => e && getComputedStyle(e).display !== 'none');
      const r = els.map(e => e.getBoundingClientRect()), W = document.documentElement.clientWidth;
      let pisa = false; for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) if (r[i].left < r[j].right - 0.5 && r[j].left < r[i].right - 0.5) pisa = true;
      const cn = document.querySelector('.maphead .citybtn .cn');
      return { n: els.length, dentro: r.every(x => x.left >= -0.5 && x.right <= W + 0.5), pisa, ciudad: cn ? cn.textContent : null, ciudadCortada: !!cn && cn.scrollWidth > cn.clientWidth + 1, ciudadVisible: cn ? cn.clientWidth : 0, ciudadNecesita: cn ? cn.scrollWidth : 0 };
    }""")

SUBS = [('Cuenta', 'Tu perfil, viajes y preferencias'), ('Aplicación', 'Idioma, sin conexión y notificaciones'), ('Moneda y precios', 'Moneda, precios y presupuesto'), ('Ayuda e información', 'Soporte, acerca de Belanco y más')]
APP_ROWS = ['Idioma', 'Moneda', 'Sin conexión', 'Copia de seguridad', 'Notificaciones', 'Diagnóstico técnico', 'Acerca de Belanco', 'Términos de uso', 'Política de privacidad']
SOLO_PERFIL = ['Mi estilo de viaje', 'Cerrar sesión', 'Eliminar cuenta', 'Planificación inteligente', 'Preferencia de caminata']   # v58.62: «Generar itinerario inteligente» pasó a llamarse «Planificación inteligente» en toda la app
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
            # v58.15: la primera pantalla de Ajustes tiene 4 botones y cada uno abre su tema (con título y una flecha para volver)
            tx0 = texto(pg)
            orden4 = pg.evaluate("[...document.querySelectorAll('#pbody [data-sub]')].map(x => x.dataset.sub)")
            chk(orden4 == ['cuenta', 'app', 'moneda', 'ayuda'], f'{tag}: la primera pantalla tiene 4 botones, en este orden: Cuenta, Aplicación, Moneda y precios, Ayuda e información', orden4)
            for r, d in SUBS: chk(r in tx0 and d in tx0, f'{tag}: …«{r}» con su descripción «{d}»', tx0[:240])
            chk(pg.evaluate("document.querySelector('#pbody [data-row]')") is None and flecha(pg) is None, f'{tag}: …y la primera pantalla no trae filas sueltas ni flecha para volver (no hay a dónde)')
            tx = ''
            for k, t_ in (('cuenta', 'Cuenta'), ('app', 'Aplicación'), ('moneda', 'Moneda y precios'), ('ayuda', 'Ayuda e información')):
                sub(pg, k); fl = flecha(pg)
                chk(titulo(pg) == t_ and fl is not None and fl['label'] == 'Volver a Ajustes' and fl['w'] >= 44 and fl['h'] >= 44, f'{tag}: «{t_}» abre su pantalla, con título y una flecha para volver a Ajustes (de 44 px o más)', (titulo(pg), fl))
                tx += '\n' + texto(pg)
                if k == 'cuenta': chk(pg.evaluate("document.querySelector('#pbody .mytrips')") is None, f'{tag}: …Cuenta no trae la lista de viajes (eso es de Perfil; acá solo está la fila «Mis viajes»)')
                if k == 'ayuda':
                    # privacidad, términos y acerca de: directo en Ayuda e información, sin una página más en el medio
                    for k2 in ('acerca', 'terminos', 'privacidad'):
                        chk(vis(pg, f'#pbody a.prow[href="legal/{k2}.html"]'), f'{tag}: el enlace a legal/{k2}.html está a la vista en Ayuda e información')
                    chk(f'Belanco · versión {app_version()}' in texto(pg), f'{tag}: al final de Ayuda e información dice la versión ({app_version()})')
                atras(pg)
                chk(titulo(pg) == 'Ajustes' and flecha(pg) is None, f'{tag}: …y la flecha de «{t_}» vuelve a la primera pantalla de Ajustes', titulo(pg))
            for r in APP_ROWS: chk(r in tx or (r == 'Moneda' and 'Mostrar precios y presupuesto en' in tx), f'{tag}: entre los cuatro temas Ajustes muestra «{r}»', tx[:200])
            for r in SOLO_PERFIL: chk(r not in tx, f'{tag}: …y no muestra «{r}» (eso es de Perfil)')
            sub(pg, 'app')
            # lo que todavía no existe no se muestra como si existiera
            chk(pg.evaluate("document.querySelector('#pbody [data-row=notif]').innerText").count('Próximamente') == 1, f'{tag}: «Notificaciones» sigue diciendo «Próximamente»')
            chk('Descargá mapas' not in tx and 'mapas enteros' not in tx, f'{tag}: «Sin conexión» no promete bajar mapas (la app no los baja)')
            chk(pg.evaluate("document.querySelector('#offchip') !== null"), f'{tag}: «Sin conexión» muestra su estado a la derecha')
            atras(pg); sub(pg, 'moneda')
            # moneda a un toque, con el cartel de precio estimado
            chk('El precio es un estimado; la cotización puede variar según tu banco.' in pg.evaluate("document.querySelector('.pcur').innerText"), f'{tag}: Moneda sigue con el cartel de precio estimado')
            pg.click('.pcur .mini-seg button:has-text("Euro")'); wait_ui(pg, 300)
            chk(pg.evaluate("document.querySelector('.pcur .mini-seg button.on').innerText.includes('Euro')"), f'{tag}: Moneda se cambia con un toque (Euro)')
            pg.click('.pcur .mini-seg button:has-text("Dólar")'); wait_ui(pg, 200)
            atras(pg); sub(pg, 'app')
            # Idioma y Copia de seguridad se abren desde acá
            pg.click('#pbody [data-row=lang]'); wait_ui(pg, 400)
            chk(modal_open(pg) and 'Belanco está en' in sheet_text(pg), f'{tag}: «Idioma» abre su hoja')
            pg.evaluate("App.close()"); wait_ui(pg, 350)
            pg.click('#pbody [data-row=backup]'); wait_ui(pg, 400)
            chk(modal_open(pg) and 'Restaurar desde un archivo' in sheet_text(pg), f'{tag}: «Copia de seguridad» abre su hoja desde Ajustes')
            pg.evaluate("App.close()"); wait_ui(pg, 350)
            pg.click('#pbody [data-row=offline]'); pg.wait_for_function("document.querySelector('#modal').innerText.includes('Ajustes → Aplicación → Copia de seguridad')", timeout=5000); wait_ui(pg, 100)
            chk('Perfil → Copia de seguridad' not in sheet_text(pg), f'{tag}: «Sin conexión» manda a «Ajustes → Aplicación → Copia de seguridad» (ya no a Perfil)')
            pg.evaluate("App.close()"); wait_ui(pg, 350)
            atras(pg); sub(pg, 'cuenta')
            # la cuenta: invitado
            chk('Sin cuenta' in pg.evaluate("document.querySelector('#pbody [data-row=account]').innerText"), f'{tag}: invitado: «Mi cuenta» dice «Sin cuenta»')
            pg.click('#pbody [data-row=account]'); pg.wait_for_selector('#modal.authsheet.open', timeout=4000); wait_ui(pg, 250)
            chk('Ingresá a Belanco' in sheet_text(pg), f'{tag}: …y lleva a la pantalla de ingreso')
            pg.click('text=Seguir sin cuenta'); wait_ui(pg, 350)
            chk(not modal_open(pg) and titulo(pg) == 'Cuenta', f'{tag}: «Seguir sin cuenta» la cierra y se queda en Ajustes → Cuenta', titulo(pg))
            # «Preferencias de viaje» lleva a Perfil, parado en «Mi estilo de viaje»
            pg.click('#pbody [data-row=travelprefs]'); wait_ui(pg, 500)
            chk(titulo(pg) == 'Tu perfil de viaje', f'{tag}: «Preferencias de viaje» lleva a Perfil (también un invitado)', titulo(pg))
            chk(pg.evaluate("(() => { const a = document.querySelector('#estilo'), c = document.querySelector('#pbody'), h = document.querySelector('#pbody .pagehead.back'); if (!a) return false; const r = a.getBoundingClientRect(), q = c.getBoundingClientRect(); return r.top >= (h ? h.getBoundingClientRect().bottom : q.top) - 2 && r.top < q.bottom - 40; })()"), f'{tag}: …y se ve «Mi estilo de viaje» (no hay que buscarlo)')
            # (revisión, ronda 2) no alcanza con ver el título «Mi estilo de viaje» pegado al borde de abajo: la primera preferencia tiene que verse entera
            chk(pg.evaluate("(() => { const a = document.querySelector('#pbody .plist .prow'), c = document.querySelector('#pbody'), h = document.querySelector('#pbody .pagehead.back'); if (!a) return false; const r = a.getBoundingClientRect(), q = c.getBoundingClientRect(); return r.top >= (h ? h.getBoundingClientRect().bottom : q.top) - 2 && r.bottom <= q.bottom + 2; })()"), f'{tag}: …con su primera preferencia («Tus intereses») a la vista, entera')
            # v58.15: se llegó por Ajustes → Cuenta: Perfil trae una flecha que vuelve a Cuenta, y de ahí otra flecha vuelve a Ajustes
            fl = flecha(pg)
            chk(fl is not None and fl['label'] == 'Volver a Cuenta' and fl['w'] >= 44, f'{tag}: …y Perfil trae una flecha para volver a Cuenta (se llegó desde ahí)', fl)
            atras(pg)
            chk(titulo(pg) == 'Cuenta' and pg.evaluate("document.querySelector('[data-tab=settings].active') !== null"), f'{tag}: …la flecha vuelve a Cuenta, dentro de Ajustes', titulo(pg))
            atras(pg)
            chk(titulo(pg) == 'Ajustes' and flecha(pg) is None, f'{tag}: …y otra vez la flecha vuelve a la primera pantalla de Ajustes', titulo(pg))
            # «Mis viajes» (abrir, duplicar o eliminar viajes y crear uno nuevo) tiene su fila en Ajustes: sin cuenta, la «F» abre el ingreso y no habría otra forma a la vista de llegar a la lista
            pg.click(f'{nav} [data-tab=settings]'); wait_ui(pg, 400); sub(pg, 'cuenta')
            fila = pg.evaluate("(() => { const r = document.querySelector('#pbody [data-row=trips]'); return r ? r.innerText.replace(/\\s+/g, ' ').trim() : null; })()")
            chk(fila is not None and fila.startswith('Mis viajes'), f'{tag}: Ajustes → Cuenta tiene la fila «Mis viajes»', fila)
            orden = pg.evaluate("[...document.querySelectorAll('#pbody [data-row]')].slice(0, 3).map(x => x.dataset.row)")
            chk(orden == ['account', 'trips', 'travelprefs'], f'{tag}: …entre «Mi cuenta» y «Preferencias de viaje»', orden)
            pg.click('#pbody [data-row=trips]'); wait_ui(pg, 500)
            chk(titulo(pg) == 'Tu perfil de viaje' and not modal_open(pg), f'{tag}: «Mis viajes» lleva a Perfil, sin pantalla de ingreso (también un invitado)', titulo(pg))
            chk(pg.evaluate("(() => { const a = document.querySelector('#misviajes'), c = document.querySelector('#pbody'), h = document.querySelector('#pbody .pagehead.back'); if (!a) return false; const r = a.getBoundingClientRect(), q = c.getBoundingClientRect(); return r.top >= (h ? h.getBoundingClientRect().bottom : q.top) - 2 && r.bottom <= q.bottom + 2; })()"), f'{tag}: …con la tarjeta «Mis viajes» a la vista')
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
            chk(vis(pg, '.phead .profbtn') and pg.evaluate("document.querySelector('.gear') === null"), f'{tag}: sin viaje, arriba está la «F» (silueta de invitado) y no el menú')
            # con un viaje (v58.15): arriba quedan el logo, «Belanco» y la «F»; el selector de ciudad solo está en el Mapa y ya no hay menú de 3 rayitas
            setup(pg, 'roma', '2027-01-19', '2027-01-25')
            chk(vis(pg, '.phead .profbtn') and not vis(pg, '.phead .citybtn') and pg.evaluate("document.querySelector('.gear') === null"), f'{tag}: con un viaje, en Inicio arriba solo está la «F» (sin selector de ciudad y sin el menú ≡)')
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
            for r in ('Mi estilo de viaje', 'Tus intereses', 'Ritmo de viaje', 'Preferencia de caminata', 'Preferencia de movilidad', 'Planificación inteligente'):
                chk(r in tx, f'{tag}: Perfil tiene «{r}»')
            for r in SOLO_AJUSTES: chk(r not in tx, f'{tag}: …y no tiene «{r}» (eso es de Ajustes)')
            chk('versión' not in tx, f'{tag}: …ni la versión de la app')
            # Ajustes con sesión: «Mi cuenta» dice quién sos y lleva a Perfil
            pg.click(f"{'.bnav' if mobile else '.tabs'} [data-tab=settings]"); wait_ui(pg, 400); sub(pg, 'cuenta')
            fila = pg.evaluate("document.querySelector('#pbody [data-row=account]').innerText")
            chk(nombre in fila and email in fila, f'{tag}: en Ajustes, «Mi cuenta» muestra {nombre} y su correo', fila)
            chk(not modal_open(pg) and not pg.evaluate("document.querySelector('.phead .profbtn').classList.contains('on')") and pg.evaluate("document.querySelector('.phead .profbtn').getAttribute('aria-current')") is None, f'{tag}: …y con Ajustes abierto la «F» ya no está marcada (ni anunciada)')
            pg.click('#pbody [data-row=account]'); wait_ui(pg, 400)
            chk(titulo(pg) == 'Tu perfil de viaje' and not modal_open(pg), f'{tag}: con sesión, «Mi cuenta» lleva a Perfil', titulo(pg))
            # con sesión, la fila «Mis viajes» de Ajustes también lleva a la lista
            pg.click(f"{'.bnav' if mobile else '.tabs'} [data-tab=settings]"); wait_ui(pg, 400); sub(pg, 'cuenta')
            pg.click('#pbody [data-row=trips]'); wait_ui(pg, 500)
            chk(titulo(pg) == 'Tu perfil de viaje' and 'Roma' in pg.evaluate("(document.querySelector('#misviajes') || {innerText: ''}).innerText"), f'{tag}: con sesión, «Mis viajes» de Ajustes lleva a Perfil con el viaje a Roma a la vista', titulo(pg))
            # v58.15: con un viaje, Inicio ya no repite las 4 tarjetas (Mapa, Entradas, Mi viaje, Preferencias): están en la barra de abajo y en la «F»;
            # a Perfil se llega con la «F» (antes también con la tarjeta «Preferencias», que ahora solo queda en el Inicio sin viaje)
            pg.evaluate("App.tab('home')"); wait_ui(pg, 400)
            chk(pg.evaluate("document.querySelectorAll('#pbody .qcard').length") == 0, f'{tag}: con un viaje, Inicio ya no repite las tarjetas de la barra (Mapa, Entradas, Mi viaje, Preferencias)')
            pg.click('.phead .profbtn'); wait_ui(pg, 400)
            chk(titulo(pg) == 'Tu perfil de viaje', f'{tag}: …y la «F» lleva a Perfil', titulo(pg))
            # cerrar sesión: Perfil sigue andando y la «F» vuelve a la silueta
            pg.click('[data-acct] >> text=Cerrar sesión'); pg.wait_for_selector('#dlgback.open'); pg.click('#dlgYes'); pg.wait_for_timeout(900)
            chk(titulo(pg) == 'Tu perfil de viaje' and pg.evaluate("document.querySelector('[data-acct]')") is None, f'{tag}: al cerrar la sesión, Perfil sigue (sin la tarjeta de la cuenta)')
            chk(vis(pg, '.phead .profbtn') and pg.evaluate("document.querySelector('.phead .profbtn .pinit')") is None, f'{tag}: …y arriba vuelve la silueta de invitado')
            pg.click(f"{'.bnav' if mobile else '.tabs'} [data-tab=settings]"); wait_ui(pg, 400); sub(pg, 'cuenta')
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
                chk(e['n'] == 3 and e['dentro'] and not e['pisa'] and e['nombreEntero'], f'{tag}: con viaje, el encabezado (logo, «Belanco» y la «F») entra en la pantalla, sin pisarse y con «Belanco» entero', e)
                chk(e['sinDemo'], f'{tag}: …y debajo de «Belanco» ya no hay ningún subtítulo («Modo demostración»)', e)
                # el selector de ciudad vive solo en la barra del Mapa: ahí, un nombre normal se tiene que seguir leyendo entero (Roma y Barcelona; a 320 px, Roma)
                pg.evaluate("App.tab('map')"); wait_ui(pg, 450)
                m = barra_mapa(pg)
                chk(m['n'] == 2 and m['dentro'] and not m['pisa'], f'{tag}: …y en el Mapa, «Belanco» y la ciudad entran en la pantalla sin pisarse', m)
                if ciudad == 'roma' or (ciudad == 'barcelona' and W >= 360):
                    chk(not m['ciudadCortada'], f'{tag}: …y el nombre de la ciudad se lee entero', m)
                if ciudad == 'sansebastian' and W >= 360:
                    chk(m['ciudadVisible'] >= 0.7 * m['ciudadNecesita'], f'{tag}: …y de un nombre largo se ve la mayor parte (con «…» al final)', m)
                for t in ('settings', 'profile'):
                    pg.evaluate(f"App.tab('{t}')"); wait_ui(pg, 350)
                    ov = pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
                    chk(ov <= 0, f'{tag}: «{t}» no se desborda a los costados', ov)
                bajos, desb = [], []
                for k in (None, 'cuenta', 'app', 'moneda', 'ayuda'):   # v58.15: las cinco pantallas de Ajustes (la primera y los cuatro temas)
                    pg.evaluate("App.tab('settings')"); wait_ui(pg, 250)
                    if k: pg.evaluate(f"App.setPage('{k}')"); wait_ui(pg, 250)
                    bajos += pg.evaluate("[...document.querySelectorAll('#pbody .prow')].filter(x => x.getBoundingClientRect().height < 44).map(x => x.innerText.slice(0, 20))")
                    if pg.evaluate("document.documentElement.scrollWidth - window.innerWidth") > 0: desb.append(k)
                chk(not bajos, f'{tag}: todas las filas de Ajustes (la primera pantalla y los cuatro temas) miden al menos 44 px de alto (para el dedo)', bajos)
                chk(not desb, f'{tag}: …y ninguna de esas pantallas se desborda a los costados', desb)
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
            pg.evaluate("App.tab('settings')"); pg.evaluate("App.setPage('cuenta')"); wait_ui(pg, 400)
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
        chk(titulo(pg) == 'Ajustes' and 'Ayuda e información' in texto(pg), f'{tag}: la pestaña «Ajustes» abre Ajustes, con sus cuatro botones')
        sub(pg, 'ayuda')
        chk('Política de privacidad' in texto(pg), f'{tag}: …y «Ayuda e información» trae la política de privacidad a la vista')
        chk(vis(pg, '.phead .profbtn'), f'{tag}: la «F» está arriba también con un viaje')
        chk(not [x for x in errs if 'PAGEERR' in x], f'{tag}: sin errores de página', errs[:2])
        pg.context.close()
    b.close()
fake.stop()
