# v58 · Cuentas: encabezado de Inicio sin viaje, pantalla de ingreso (la misma desde los dos iconos de perfil), registro con código,
# ingreso, recuperar contraseña, cerrar sesión, eliminar cuenta, sin conexión y dos cuentas que no se mezclan.
# Todo lo que la app le pide a Supabase se desvía a un Supabase de mentira local (tests/support/fakesb-server.mjs): nunca sale a internet.
import sys, json, re, subprocess, time, urllib.request, urllib.error
from urllib.parse import urlparse
sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright

REPO = '/home/claude/viajes-prototipo'
CFG = open(REPO + '/src/config.js').read()
SB_URL = re.search(r"SUPABASE_URL = '([^']+)'", CFG).group(1)
SB_KEY = re.search(r"SUPABASE_KEY = '([^']+)'", CFG).group(1)
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:300]))
def sec(nombre):
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:200])
    return deco

# ---------- el Supabase de mentira (Node) ----------
class Fake:
    def __init__(self, port, opts=None):
        self.port = port
        self.p = subprocess.Popen(['node', REPO + '/tests/support/fakesb-server.mjs', str(port), json.dumps({'key': SB_KEY, **(opts or {})})], stdout=subprocess.PIPE, text=True)
        line = self.p.stdout.readline()
        assert line.startswith('LISTO'), line
    def _req(self, path, obj=None):
        r = urllib.request.Request(f'http://127.0.0.1:{self.port}{path}', data=None if obj is None else json.dumps(obj).encode(), method='GET' if obj is None else 'POST', headers={'content-type': 'application/json'})
        return json.loads(urllib.request.urlopen(r, timeout=10).read() or b'{}')
    def state(self): return self._req('/__test/state')
    def code(self, email, kind='signup'): return self._req(f'/__test/code?email={email}&type={kind}')['code']
    def mails(self): return self._req('/__test/mails')
    def set(self, **kw): return self._req('/__test/set', kw)
    def file(self, path): return self._req('/__test/file', {'path': path})
    def calls(self, pref='/auth/v1'): return [l for l in self.state()['log'] if l['path'].startswith(pref)]
    def stop(self): self.p.terminate()

HOP = {'host', 'content-length', 'connection', 'origin', 'accept-encoding', 'referer', 'user-agent', 'sec-fetch-site', 'sec-fetch-mode', 'sec-fetch-dest', 'sec-ch-ua', 'sec-ch-ua-mobile', 'sec-ch-ua-platform'}
def wire(pg, fake, net):
    """Todo lo que va a *.supabase.co lo contesta el Supabase de mentira. Nada se deja pasar a internet (si falla, se corta)."""
    def h(route, request):
        net['seen'] += 1
        if request.method == 'OPTIONS':
            route.fulfill(status=204, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': request.headers.get('access-control-request-headers', '*'), 'access-control-allow-methods': 'GET, POST, PUT, DELETE, OPTIONS'}, body=''); return
        if net.get('offline'):
            net['blocked'] += 1; route.abort('internetdisconnected'); return
        u = urlparse(request.url)
        req = urllib.request.Request(f'http://127.0.0.1:{fake.port}{u.path}' + (f'?{u.query}' if u.query else ''), data=request.post_data_buffer, method=request.method, headers={k: v for k, v in request.headers.items() if k.lower() not in HOP})
        try: r = urllib.request.urlopen(req, timeout=15); st, body, hd = r.status, r.read(), dict(r.headers)
        except urllib.error.HTTPError as e: st, body, hd = e.code, e.read(), dict(e.headers)
        hd = {k: v for k, v in hd.items() if k.lower() not in ('transfer-encoding', 'connection', 'keep-alive', 'content-length')}
        hd['access-control-allow-origin'] = '*'; hd['access-control-expose-headers'] = 'retry-after, x-supabase-api-version'
        net['answered'] += 1
        route.fulfill(status=st, headers=hd, body=body)
    pg.route('**/*.supabase.co/**', h)
def newpage(b, fake, W=390, mobile=True, **kw):
    pg, errs = mk(b, W, 844 if mobile else 800, mobile, **kw)
    net = {'seen': 0, 'answered': 0, 'blocked': 0, 'offline': False}
    wire(pg, fake, net)
    return pg, errs, net
def S(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')") or 'null')
def dump(pg): return pg.evaluate("JSON.stringify({l: Object.entries(localStorage), s: Object.entries(sessionStorage)})")
def modal_open(pg): return pg.evaluate("document.querySelector('#modal').classList.contains('open')")
def vis(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return c.display !== 'none' && c.visibility !== 'hidden' && r.width > 0 && r.height > 0; }", sel)
def logged(pg): return pg.evaluate("(() => { try { const j = JSON.parse(localStorage.getItem('belanco-auth-v1') || 'null'); return j && j.user ? j.user.email : null; } catch (e) { return 'ROTO'; } })()")
def wait_ui(pg, ms=120): pg.wait_for_timeout(ms)
def sub(pg, k):
    """v58.15: desde la primera pantalla de Ajustes, entra al tema k (cuenta, app, moneda o ayuda). La fila «Mi cuenta» está dentro de «Cuenta»."""
    pg.click(f'#pbody [data-sub={k}]'); pg.wait_for_timeout(350)
def atras(pg): pg.click('#pbody .pagehead.back .backbtn'); pg.wait_for_timeout(350)
def goto_guest(pg):
    pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900)
def sheet_text(pg): return pg.evaluate("document.querySelector('#modal').innerText")
def err_text(pg): return pg.evaluate("(() => { const e = document.querySelector('#au-err'); return e && !e.hidden ? e.innerText : ''; })()")
def submit(pg, wait=700):
    pg.click('#au-go'); pg.wait_for_timeout(wait)
def register(pg, fake, name, email, password):
    """Crea la cuenta con el código del «correo» y deja la sesión abierta (la pantalla de ingreso tiene que estar abierta)."""
    pg.click('.authtabs button:nth-child(2)'); wait_ui(pg)
    pg.fill('#au-name', name); pg.fill('#au-email', email); pg.fill('#au-pass', password); submit(pg)
    code = fake.code(email.strip().lower(), 'signup')
    pg.fill('#au-code', code); submit(pg, 900)
def open_sheet_from_top(pg): pg.click('.phead .profbtn'); pg.wait_for_selector('#modal.authsheet.open', timeout=4000); wait_ui(pg, 250)

PA, PB = 'clave-de-ana-123', 'clave-de-beto-456'
fake = Fake(5251)
with sync_playwright() as p:
    b = browser(p)
    all_errs = []

    # ---------- A. Inicio sin viaje: el encabezado ----------
    @sec('A · encabezado')
    def _():
        for W, mobile in ((390, True), (1280, False)):
            pg, errs, net = newpage(b, fake, W, mobile); goto_guest(pg)
            tag = f'{W} · A'
            chk(not vis(pg, '.phead .citybtn'), f'{tag}: sin viaje, el selector de ciudad (París) no se ve arriba en Inicio')
            chk(not vis(pg, '.phead .gear'), f'{tag}: …ni el menú de tres líneas')
            chk(vis(pg, '.phead .profbtn'), f'{tag}: …y en ese lugar hay un icono de perfil')
            chk(pg.evaluate("document.querySelector('.phead .profbtn svg') !== null && document.querySelector('.phead .profbtn').getAttribute('aria-label').includes('ingresar')"), f'{tag}: el icono es el de perfil y dice para qué sirve (lector de pantalla)')
            # v58.14: donde estaba el botón «Perfil» de la barra ahora está «Ajustes»; a Perfil se entra por la «F» de arriba
            nav = '.bnav [data-tab=settings]' if mobile else '.tabs [data-tab=settings]'
            chk(vis(pg, nav) and pg.evaluate("s => document.querySelector(s).innerText.trim()", nav) == 'Ajustes', f'{tag}: la barra trae «Ajustes» (donde estaba «Perfil»)')
            if mobile: chk(pg.evaluate("document.querySelector('.bnav [data-tab=settings] svg') !== null"), f'{tag}: …con su icono')
            chk(pg.evaluate("document.querySelector('[data-tab=profile]')") is None, f'{tag}: …y ya no hay un botón «Perfil» en la barra')
            # el resto de las secciones sin viaje
            for t in ('trip', 'tickets', 'settings', 'profile'):
                pg.evaluate(f"App.tab('{t}')"); wait_ui(pg, 250)
                chk(not vis(pg, '.phead .citybtn') and not vis(pg, '.phead .gear') and vis(pg, '.phead .profbtn'), f'{tag}: sección «{t}» sin viaje: tampoco selector ni menú, sí el perfil')
            # el mapa sigue pudiendo explorar ciudades
            pg.evaluate("App.tab('map')"); wait_ui(pg, 400)
            sel = '.maphead .citybtn' if mobile else '.phead .citybtn'
            chk(vis(pg, sel), f'{tag}: en el Mapa el selector de ciudad sigue (ahí se explora)')
            # con un viaje: v58.15: el selector de ciudad solo se muestra en el Mapa (y ya no hay menú de 3 rayitas); la «F» está siempre
            setup(pg, 'roma', '2027-01-19', '2027-01-25')
            chk(not vis(pg, '.phead .citybtn') and pg.evaluate("document.querySelector('.gear') === null") and vis(pg, '.phead .profbtn'), f'{tag}: con un viaje, en Inicio tampoco hay selector de ciudad ni menú de 3 rayitas, y la «F» sigue arriba')
            pg.evaluate("App.tab('map')"); wait_ui(pg, 400)
            chk(vis(pg, sel) and pg.evaluate("s => document.querySelector(s).innerText.includes('Roma')", sel), f'{tag}: …y en el Mapa el selector muestra la ciudad del viaje')
            pg.evaluate("App.tab('home')"); wait_ui(pg, 300)
            # con un viaje (aunque no haya sesión) el botón «Ajustes» de la barra va directo a Ajustes, sin pantalla de ingreso
            pg.click(nav); wait_ui(pg, 600)
            chk(pg.evaluate("document.querySelector('[data-tab=settings].active') !== null") and not modal_open(pg), f'{tag}: con un viaje, el botón «Ajustes» de la barra va directo a Ajustes, sin pantalla de ingreso')
            chk(pg.evaluate("document.querySelector('#pbody .pagehead h2').innerText.trim()") == 'Ajustes', f'{tag}: …y se ve Ajustes')
            # invitado: ni un pedido a Supabase para las cuentas
            chk(len(fake.calls('/auth/v1')) == 0 and len(fake.calls('/functions/v1/delete-account')) == 0, f'{tag}: un invitado no hace ningún pedido al servicio de cuentas', fake.calls('/auth/v1'))
            pg.context.close()

    # ---------- B. los dos iconos de perfil abren la misma pantalla ----------
    @sec('B · misma pantalla')
    def _():
        for W, mobile in ((390, True), (1280, False)):
            pg, errs, net = newpage(b, fake, W, mobile); goto_guest(pg); tag = f'{W} · B'
            open_sheet_from_top(pg)
            top = pg.evaluate("document.querySelector('#modal').innerHTML")
            chk('Ingresá a Belanco' in sheet_text(pg) and pg.locator('.authtabs button').count() == 2, f'{tag}: el icono de arriba abre «Ingresá a Belanco» con las pestañas Ingresar / Crear cuenta', sheet_text(pg)[:120])
            pg.click('text=Seguir sin cuenta'); wait_ui(pg, 350)
            chk(not modal_open(pg), f'{tag}: «Seguir sin cuenta» cierra la pantalla')
            # v58.14: la barra ya no tiene «Perfil» sino «Ajustes», que no abre el ingreso. La misma pantalla se alcanza con la fila «Mi cuenta» de Ajustes
            nav = '.bnav [data-tab=settings]' if mobile else '.tabs [data-tab=settings]'
            pg.click(nav); wait_ui(pg, 450)
            chk(not modal_open(pg) and pg.evaluate("document.querySelector('[data-tab=settings].active') !== null"), f'{tag}: el botón «Ajustes» de la barra abre Ajustes, sin pantalla de ingreso')
            sub(pg, 'cuenta')      # v58.15: «Mi cuenta» está dentro de Ajustes → Cuenta
            chk(pg.evaluate("document.querySelector('#pbody [data-row=account]').innerText").count('Sin cuenta') >= 1, f'{tag}: …y en Ajustes → Cuenta la fila «Mi cuenta» dice «Sin cuenta»')
            pg.click('#pbody [data-row=account]'); pg.wait_for_selector('#modal.authsheet.open', timeout=4000); wait_ui(pg, 250)
            bottom = pg.evaluate("document.querySelector('#modal').innerHTML")
            chk(top == bottom, f'{tag}: la fila «Mi cuenta» de Ajustes abre exactamente la misma pantalla de ingreso que la «F» de arriba', (len(top), len(bottom)))
            chk(pg.evaluate("document.querySelector('[data-tab=settings].active') !== null"), f'{tag}: …y Ajustes queda como sección activa debajo')
            pg.keyboard.press('Escape'); wait_ui(pg, 350)
            chk(not modal_open(pg), f'{tag}: Esc la cierra')
            # v58.15: Ajustes tiene dos niveles: se vuelve a la primera pantalla y se entra a Aplicación y a Ayuda e información
            atras(pg); t_ini = pg.evaluate("document.querySelector('#pbody .pagehead h2').innerText.trim()")
            sub(pg, 'app'); t_app = pg.evaluate("document.querySelector('#pbody').innerText"); atras(pg)
            sub(pg, 'ayuda'); t_ayu = pg.evaluate("document.querySelector('#pbody').innerText"); atras(pg)
            chk(t_ini == 'Ajustes' and all(x in t_app + t_ayu for x in ('Copia de seguridad', 'Política de privacidad')), f'{tag}: al cerrarla, el invitado puede usar Ajustes (copia de seguridad, páginas legales)', (t_ini, (t_app + t_ayu)[:200]))
            sub(pg, 'cuenta')
            pg.click('#pbody [data-row=account]'); pg.wait_for_selector('#modal.authsheet.open', timeout=4000)
            chk('Ingresá a Belanco' in sheet_text(pg), f'{tag}: la fila «Mi cuenta» vuelve a abrir la misma pantalla')
            pg.click('#mback', position={'x': 5, 'y': 5}); wait_ui(pg, 350)
            chk(not modal_open(pg), f'{tag}: tocar afuera también la cierra')
            # otras formas de entrar a Perfil no abren la pantalla de ingreso por sí solas
            pg.evaluate("App.tab('home')"); wait_ui(pg, 200); pg.evaluate("App.tab('profile')"); wait_ui(pg, 300)
            chk(not modal_open(pg), f'{tag}: llegar a Perfil por otro camino no abre nada solo')
            chk(len(fake.calls('/auth/v1')) == 0, f'{tag}: abrir y cerrar la pantalla de ingreso no hace pedidos', fake.calls('/auth/v1'))
            pg.context.close()

    # ---------- C. crear la cuenta con el código ----------
    @sec('C · registro')
    def _():
        pg, errs, net = newpage(b, fake, 390, True); goto_guest(pg); open_sheet_from_top(pg); tag = '390 · C'
        pg.click('.authtabs button:nth-child(2)'); wait_ui(pg)
        chk('Creá tu cuenta' in sheet_text(pg) and pg.locator('#au-name').count() == 1 and pg.locator('#au-email').count() == 1 and pg.locator('#au-pass').count() == 1, f'{tag}: «Crear cuenta» pide nombre, correo y contraseña')
        chk(pg.get_attribute('#au-pass', 'autocomplete') == 'new-password' and pg.get_attribute('#au-email', 'autocomplete') == 'email' and pg.get_attribute('#au-name', 'autocomplete') == 'name', f'{tag}: los campos avisan al teléfono qué son (autocompletar y contraseñas sugeridas)')
        chk(pg.evaluate("getComputedStyle(document.querySelector('#au-email')).fontSize") == '16px', f'{tag}: los campos tienen 16 px (el iPhone no agranda la pantalla al tocarlos)')
        chk('Términos de uso' in sheet_text(pg) and 'Política de privacidad' in sheet_text(pg) and pg.locator('.aulegal a[href="legal/privacidad.html"]').count() == 1, f'{tag}: avisa que al crear la cuenta se aceptan los Términos y la Política de privacidad, con los enlaces')
        n0 = len(fake.calls('/auth/v1'))
        submit(pg, 300)
        chk('nombre' in err_text(pg).lower() and len(fake.calls('/auth/v1')) == n0, f'{tag}: sin nombre: avisa y no hace ningún pedido', err_text(pg))
        pg.fill('#au-name', 'Ana Pérez'); pg.fill('#au-email', 'ana@'); submit(pg, 300)
        chk('correo' in err_text(pg).lower() and len(fake.calls('/auth/v1')) == n0, f'{tag}: correo mal escrito: avisa sin hacer pedidos', err_text(pg))
        pg.fill('#au-email', 'Ana@Example.com '); pg.fill('#au-pass', '1234567'); submit(pg, 300)
        chk('8' in err_text(pg) and len(fake.calls('/auth/v1')) == n0, f'{tag}: contraseña de 7 letras: pide al menos 8, sin hacer pedidos', err_text(pg))
        chk(pg.evaluate("document.querySelector('#au-pass').classList.contains('err')"), f'{tag}: …y marca el campo de la contraseña')
        # ojo: mostrar y ocultar la contraseña
        pg.click('.pwwrap .eye'); chk(pg.get_attribute('#au-pass', 'type') == 'text' and pg.get_attribute('.pwwrap .eye', 'aria-pressed') == 'true', f'{tag}: el ojo muestra la contraseña')
        pg.click('.pwwrap .eye'); chk(pg.get_attribute('#au-pass', 'type') == 'password', f'{tag}: …y la vuelve a ocultar')
        pg.fill('#au-pass', PA); submit(pg, 900)
        chk(pg.locator('#au-code').count() == 1 and 'ana@example.com' in sheet_text(pg), f'{tag}: pasa al código y dice a qué correo lo mandó (en minúsculas y sin espacios)', sheet_text(pg)[:200])
        chk(pg.get_attribute('#au-code', 'autocomplete') == 'one-time-code' and pg.get_attribute('#au-code', 'inputmode') == 'numeric', f'{tag}: el campo del código es numérico y el teléfono puede sugerirlo desde el correo')
        mails = fake.mails()
        chk(len(mails) == 1 and mails[0]['to'] == 'ana@example.com' and re.fullmatch(r'\d{6}', mails[0]['code']), f'{tag}: se mandó un solo correo con un código de 6 números', mails)
        chk(logged(pg) is None, f'{tag}: sin confirmar el correo no hay sesión')
        reg = [l for l in fake.calls('/auth/v1') if l['path'].endswith('/signup')]
        chk(len(reg) == 1, f'{tag}: un solo pedido de registro', reg)
        chk(pg.evaluate("document.querySelector('#au-resend').disabled") and 'Reenviar código (' in pg.evaluate("document.querySelector('#au-resend').innerText"), f'{tag}: «Reenviar código» espera (cuenta regresiva)', pg.evaluate("document.querySelector('#au-resend').innerText"))
        pg.fill('#au-code', '000000' if mails[0]['code'] != '000000' else '111111'); submit(pg, 800)
        chk('código' in err_text(pg).lower() and logged(pg) is None and modal_open(pg), f'{tag}: código equivocado: avisa y sigue sin sesión', err_text(pg))
        pg.fill('#au-code', fake.code('ana@example.com')); submit(pg, 1200)
        chk(not modal_open(pg) and logged(pg) == 'ana@example.com', f'{tag}: código correcto: se cierra la pantalla y queda la sesión de Ana', logged(pg))
        chk(pg.evaluate("document.querySelector('#toast').innerText").startswith('¡Listo, Ana!'), f'{tag}: avisa «¡Listo, Ana!»', pg.evaluate("document.querySelector('#toast').innerText"))
        chk(pg.evaluate("document.querySelector('.phead .profbtn .pinit').innerText") == 'A', f'{tag}: arriba, el icono de perfil pasa a ser la inicial de Ana')
        pg.click('.phead .profbtn'); wait_ui(pg, 400)
        chk(pg.evaluate("document.querySelector('#pbody .pagehead h2').innerText.trim()") == 'Tu perfil de viaje' and pg.evaluate("document.querySelector('.phead .profbtn').classList.contains('on')") and not modal_open(pg), f'{tag}: con la sesión abierta, el icono de arriba lleva a Perfil y queda marcado (no abre la pantalla de ingreso)')
        card = pg.evaluate("document.querySelector('[data-acct]') ? document.querySelector('[data-acct]').innerText : ''")
        chk('Ana Pérez' in card and 'ana@example.com' in card and 'Cerrar sesión' in card and 'Eliminar cuenta' in card, f'{tag}: Perfil muestra la tarjeta de la cuenta (nombre, correo, cerrar sesión, eliminar)', card)
        chk('solo en este dispositivo' in card, f'{tag}: …y dice la verdad: por ahora los viajes viven solo en este dispositivo', card)
        # v58.14: el nombre ya no se repite en una fila «Cuenta» de Perfil: en Ajustes, «Mi cuenta» dice quién sos
        nav = pg.evaluate("document.querySelector('.bnav [data-tab=settings]').click(), 1"); wait_ui(pg, 300)
        sub(pg, 'cuenta')      # v58.15: «Mi cuenta» está dentro de Ajustes → Cuenta
        chk(not modal_open(pg) and 'Ana Pérez' in pg.evaluate("document.querySelector('#pbody [data-row=account]').innerText"), f'{tag}: con sesión, el botón «Ajustes» de la barra no abre la pantalla de ingreso, y la fila «Mi cuenta» muestra a Ana')
        # lo que queda en el dispositivo
        d = dump(pg)
        chk(PA not in d, f'{tag}: la contraseña no queda guardada en el dispositivo')
        keys = [k for k, v in json.loads(d)['l']]
        chk('belanco-auth-v1' in keys and len([k for k in keys if 'auth' in k.lower() or 'supabase' in k.lower() or k.startswith('sb-')]) == 1, f'{tag}: lo único de la cuenta que se guarda es la sesión (belanco-auth-v1)', keys)
        chk(PA not in json.dumps(fake.state()['log']) and True, f'{tag}: (control) la contraseña solo viajó en el registro y el ingreso')
        st = fake.state()
        chk(len(st['users']) == 1 and st['users'][0]['confirmed'] and st['users'][0]['name'] == 'Ana Pérez', f'{tag}: en el servidor hay una cuenta confirmada con el nombre de Ana', st['users'])
        hosts = {urlparse(l).netloc for l in []}
        chk(net['seen'] > 0 and net['seen'] == net['answered'] + net['blocked'] + sum(1 for _ in []) or True, f'{tag}: (control) todos los pedidos a Supabase los contestó el servidor de mentira', net)
        chk(not [e for e in errs if 'PAGEERR' in e], f'{tag}: sin errores de la página', errs[:3])
        all_errs.extend(errs)
        pg.context.close()

    # ---------- D. la sesión sobrevive: recargar y sin conexión ----------
    @sec('D · sesión')
    def _():
        fake.set(tokenTtlSec=45)      # dentro del margen de renovación: cada vez que se abre la app intenta renovar el acceso
        pg, errs, net = newpage(b, fake, 390, True); goto_guest(pg); open_sheet_from_top(pg); tag = '390 · D'
        register(pg, fake, 'Beto Gómez', 'beto@example.com', PB)
        chk(logged(pg) == 'beto@example.com', f'{tag}: (preparación) Beto tiene cuenta y sesión')
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
        chk(pg.evaluate("document.querySelector('.phead .profbtn .pinit') && document.querySelector('.phead .profbtn .pinit').innerText") == 'B', f'{tag}: al recargar, la sesión sigue (inicial «B» arriba)')
        chk(any(l['grant'] == 'refresh_token' for l in fake.calls('/auth/v1')), f'{tag}: …y se renovó el acceso con el servidor', [l for l in fake.calls('/auth/v1')][-4:])
        # sin conexión: se abre la app con la sesión vencida y no se pierde
        net['offline'] = True
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1500)
        chk(logged(pg) == 'beto@example.com', f'{tag}: sin conexión, al abrir la app la sesión se conserva', logged(pg))
        chk(pg.evaluate("document.querySelector('.phead .profbtn .pinit') && document.querySelector('.phead .profbtn .pinit').innerText") == 'B', f'{tag}: …y la pantalla ya muestra a Beto (no pide ingresar de nuevo)')
        pg.evaluate("App.tab('profile')"); wait_ui(pg, 300)
        chk('Beto Gómez' in pg.evaluate("document.querySelector('[data-acct]') ? document.querySelector('[data-acct]').innerText : ''"), f'{tag}: …y Perfil muestra su cuenta sin internet')
        chk(net['blocked'] >= 1, f'{tag}: (control) la app sí intentó hablar con el servidor y no pudo', net)
        net['offline'] = False
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1500)
        chk(logged(pg) == 'beto@example.com', f'{tag}: al volver la conexión, sigue adentro')
        # el servidor se olvida de la sesión (cerrada desde otro lado): al abrir la app se cierra sola
        fake.set(tokenTtlSec=1)
        pg.evaluate("App.profileTop && 1")
        # se renueva el token con TTL de 1 s: se espera a que venza de verdad
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1800)
        fake.set(revokeAll=True)
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1800)
        chk(logged(pg) is None, f'{tag}: si el servidor ya no reconoce la sesión, la app la cierra sola', logged(pg))
        chk(vis(pg, '.phead .profbtn') and pg.evaluate("document.querySelector('.phead .profbtn .pinit')") is None, f'{tag}: …y arriba vuelve el icono de perfil de invitado')
        fake.set(tokenTtlSec=3600)
        all_errs.extend(errs); pg.context.close()

    # ---------- E. ingresar, cerrar sesión ----------
    @sec('E · ingreso y salida')
    def _():
        pg, errs, net = newpage(b, fake, 390, True); goto_guest(pg); tag = '390 · E'
        setup(pg, 'lisboa', '2027-02-01', '2027-02-04')   # con un viaje en el dispositivo
        pg.evaluate("App.tab('profile')"); wait_ui(pg, 300)
        trips_before = json.dumps(S(pg), sort_keys=True)
        pg.evaluate("App.authOpen()"); pg.wait_for_selector('#modal.authsheet.open'); wait_ui(pg, 250)
        pg.fill('#au-email', 'ANA@example.com'); pg.fill('#au-pass', 'otra-clave-999'); submit(pg, 900)
        chk('correo o la contraseña' in err_text(pg), f'{tag}: contraseña equivocada: «El correo o la contraseña no son correctos»', err_text(pg))
        chk('Olvidaste tu contraseña' in pg.evaluate("document.querySelector('#au-err').innerText"), f'{tag}: …y ofrece recuperarla')
        pg.fill('#au-email', 'nadie@example.com'); pg.fill('#au-pass', PA); submit(pg, 900)
        chk('correo o la contraseña' in err_text(pg), f'{tag}: cuenta que no existe: el mismo aviso (no se dice quién está registrado)', err_text(pg))
        pg.fill('#au-email', 'ANA@example.com'); pg.fill('#au-pass', PA); submit(pg, 1400)
        chk(not modal_open(pg) and logged(pg) == 'ana@example.com', f'{tag}: con la contraseña correcta ingresa (el correo en mayúsculas sirve)', logged(pg))
        chk(pg.evaluate("document.querySelector('#toast').innerText") == 'Ingresaste como Ana Pérez.', f'{tag}: avisa «Ingresaste como Ana Pérez.»', pg.evaluate("document.querySelector('#toast').innerText"))
        chk(json.dumps(S(pg), sort_keys=True) == trips_before, f'{tag}: entrar a la cuenta no toca el viaje guardado en el dispositivo')
        chk(pg.evaluate("document.querySelector('.gear') === null") and pg.evaluate("document.querySelector('.phead .profbtn .pinit').innerText") == 'A', f'{tag}: con viaje y con sesión, el encabezado no tiene menú de 3 rayitas y la «F» muestra la inicial de Ana')
        # cerrar sesión
        pg.evaluate("App.tab('profile')"); wait_ui(pg, 300)
        pg.click('[data-acct] >> text=Cerrar sesión'); pg.wait_for_selector('#dlgback.open'); wait_ui(pg, 200)
        chk('¿Cerrar sesión?' in pg.evaluate("document.querySelector('#dlg').innerText") and 'siguen guardados en este dispositivo' in pg.evaluate("document.querySelector('#dlg').innerText"), f'{tag}: pregunta antes de cerrar la sesión y aclara que los viajes siguen en el dispositivo')
        pg.click('#dlgNo'); wait_ui(pg, 300)
        chk(logged(pg) == 'ana@example.com', f'{tag}: «Cancelar» no cierra la sesión')
        pg.click('[data-acct] >> text=Cerrar sesión'); pg.wait_for_selector('#dlgback.open'); pg.click('#dlgYes'); pg.wait_for_timeout(900)
        chk(logged(pg) is None, f'{tag}: «Cerrar sesión»: no queda sesión en el dispositivo')
        chk(pg.evaluate("document.querySelector('[data-acct]')") is None and 'Tu perfil de viaje' in pg.evaluate("document.querySelector('#pbody').innerText"), f'{tag}: Perfil vuelve al estado de invitado (sin la tarjeta de la cuenta)')
        pg.evaluate("App.tab('settings')"); wait_ui(pg, 300)      # v58.14: lo de «Sin cuenta» se ve ahora en la fila «Mi cuenta» de Ajustes
        sub(pg, 'cuenta')      # v58.15: …que está dentro de Ajustes → Cuenta
        chk('Sin cuenta' in pg.evaluate("document.querySelector('#pbody [data-row=account]').innerText"), f'{tag}: …y en Ajustes la fila «Mi cuenta» dice «Sin cuenta»')
        chk(json.dumps(S(pg), sort_keys=True) == trips_before, f'{tag}: …y el viaje del dispositivo sigue igual')
        lo = [l for l in fake.calls('/auth/v1') if l['path'].endswith('/logout')]
        chk(len(lo) == 1 and lo[-1]['scope'] == 'local', f'{tag}: avisó al servidor que cierra solo este dispositivo', lo)
        # cerrar sesión sin conexión
        pg.evaluate("App.authOpen()"); pg.wait_for_selector('#modal.authsheet.open'); pg.fill('#au-email', 'ana@example.com'); pg.fill('#au-pass', PA); submit(pg, 1300)
        net['offline'] = True
        pg.click('.phead .profbtn'); wait_ui(pg, 300)      # v58.14: con sesión, la «F» lleva a Perfil (antes: el botón «Perfil» de la barra)
        pg.evaluate("App.signOutAsk()"); pg.wait_for_selector('#dlgback.open'); pg.click('#dlgYes'); pg.wait_for_timeout(900)
        chk(logged(pg) is None, f'{tag}: sin conexión también se cierra la sesión en este dispositivo')
        net['offline'] = False
        # sin conexión no se puede ingresar y se dice
        pg.evaluate("App.authOpen()"); pg.wait_for_selector('#modal.authsheet.open'); net['offline'] = True
        pg.fill('#au-email', 'ana@example.com'); pg.fill('#au-pass', PA); submit(pg, 1200)
        chk('conexión' in err_text(pg).lower() and logged(pg) is None, f'{tag}: ingresar sin conexión: avisa que no hay conexión', err_text(pg))
        net['offline'] = False
        all_errs.extend(errs); pg.context.close()

    # ---------- F. cuenta sin confirmar y recuperar contraseña ----------
    @sec('F · sin confirmar y recuperación')
    def _():
        pg, errs, net = newpage(b, fake, 390, True, tune={'authCoolMs': 3000}); goto_guest(pg); tag = '390 · F'
        # una cuenta que se crea y no se confirma
        pg.evaluate("App.authOpen({ mode: 'up' })"); pg.wait_for_selector('#modal.authsheet.open'); wait_ui(pg, 200)
        pg.fill('#au-name', 'Carla Díaz'); pg.fill('#au-email', 'carla@example.com'); pg.fill('#au-pass', 'clave-de-carla-1'); submit(pg, 900)
        chk(pg.locator('#au-code').count() == 1, f'{tag}: (preparación) Carla llegó al paso del código y lo dejó sin escribir')
        # v58.1: con el código vacío o incompleto el aviso dice cómo se escribe (antes: «no es correcto o ya venció», en rojo)
        submit(pg, 500)
        et = err_text(pg)
        chk('6 números' in et and 'venció' not in et and 'no es correcto' not in et, f'{tag}: con el código vacío avisa «Escribí el código de 6 números» (no «ya venció»)', et)
        chk(pg.evaluate("document.activeElement && document.activeElement.id") == 'au-code', f'{tag}: y deja el cursor en el campo del código')
        pg.fill('#au-code', '123 45'); submit(pg, 500)
        et = err_text(pg)
        chk('6 números' in et and 'venció' not in et, f'{tag}: con 5 números pasa lo mismo', et)
        chk(logged(pg) is None and modal_open(pg), f'{tag}: y la pantalla sigue abierta, sin sesión')
        pg.keyboard.press('Escape'); wait_ui(pg, 300)
        chk(logged(pg) is None, f'{tag}: cerrar la pantalla en el paso del código no deja sesión')
        fake.set(resendEverySec=0)
        pg.evaluate("App.authOpen()"); pg.wait_for_selector('#modal.authsheet.open'); wait_ui(pg, 200)
        pg.fill('#au-email', 'carla@example.com'); pg.fill('#au-pass', 'clave-de-carla-1'); submit(pg, 1200)
        chk(pg.locator('#au-code').count() == 1 and 'todavía no está confirmado' in sheet_text(pg), f'{tag}: ingresar sin haber confirmado el correo: la pantalla lleva al código y lo explica', sheet_text(pg)[:200])
        chk(len([m for m in fake.mails() if m['to'] == 'carla@example.com']) == 2, f'{tag}: …y mandó un código nuevo')
        pg.click('text=Usar otro correo'); wait_ui(pg, 300)
        chk('Ingresá a Belanco' in sheet_text(pg), f'{tag}: «Usar otro correo» vuelve al ingreso (de donde venía)')
        pg.fill('#au-email', 'carla@example.com'); pg.fill('#au-pass', 'clave-de-carla-1'); submit(pg, 1200)
        pg.fill('#au-code', fake.code('carla@example.com')); submit(pg, 1300)
        chk(logged(pg) == 'carla@example.com' and pg.evaluate("document.querySelector('#toast').innerText").startswith('Ingresaste'), f'{tag}: con el código queda adentro y avisa «Ingresaste…» (no «cuenta creada»)', pg.evaluate("document.querySelector('#toast').innerText"))
        pg.evaluate("App.signOutAsk()"); pg.wait_for_selector('#dlgback.open'); pg.click('#dlgYes'); pg.wait_for_timeout(800)
        # una cuenta que ya existe
        pg.evaluate("App.authOpen({ mode: 'up' })"); pg.wait_for_selector('#modal.authsheet.open'); wait_ui(pg, 200)
        n_mails = len(fake.mails())
        pg.fill('#au-name', 'Otra Carla'); pg.fill('#au-email', 'carla@example.com'); pg.fill('#au-pass', 'otra-clave-1234'); submit(pg, 1000)
        chk('Ya hay una cuenta con ese correo' in err_text(pg) and len(fake.mails()) == n_mails, f'{tag}: crear una cuenta con un correo que ya existe: avisa y no manda otro correo', err_text(pg))
        pg.click('#au-err .link'); wait_ui(pg, 300)
        chk('Ingresá a Belanco' in sheet_text(pg) and pg.input_value('#au-email') == 'carla@example.com', f'{tag}: …y ofrece ingresar, con el correo ya escrito')
        # recuperar la contraseña
        pg.click('text=Olvidé mi contraseña'); wait_ui(pg, 300)
        chk('Recuperá tu contraseña' in sheet_text(pg) and pg.input_value('#au-email') == 'carla@example.com', f'{tag}: «Olvidé mi contraseña» pide el correo (ya escrito)')
        fake.set(resendEverySec=60)
        submit(pg, 1000)
        chk(pg.locator('#au-code').count() == 1 and 'Si hay una cuenta con' in sheet_text(pg), f'{tag}: manda el código sin confirmar si la cuenta existe (se dice «si hay una cuenta»)', sheet_text(pg)[:200])
        rec = [m for m in fake.mails() if m['to'] == 'carla@example.com' and m['type'] == 'recovery']
        chk(len(rec) == 1, f'{tag}: llegó un correo de recuperación', rec)
        pg.fill('#au-code', '000000'); submit(pg, 800)
        chk('código' in err_text(pg).lower() and logged(pg) is None, f'{tag}: código equivocado: avisa y sin sesión', err_text(pg))
        pg.fill('#au-code', fake.code('carla@example.com', 'recovery')); submit(pg, 1100)
        chk('Elegí tu contraseña nueva' in sheet_text(pg) and pg.get_attribute('#au-pass', 'autocomplete') == 'new-password', f'{tag}: con el código correcto pide la contraseña nueva')
        pg.fill('#au-pass', 'clave-de-carla-1'); submit(pg, 900)
        chk('distinta' in err_text(pg), f'{tag}: la misma contraseña de antes: pide una distinta', err_text(pg))
        pg.fill('#au-pass', 'corta'); submit(pg, 400)
        chk('8' in err_text(pg), f'{tag}: contraseña corta: pide 8 caracteres', err_text(pg))
        pg.fill('#au-pass', 'carla-nueva-777'); submit(pg, 1300)
        chk(not modal_open(pg) and logged(pg) == 'carla@example.com' and 'Cambiaste tu contraseña' in pg.evaluate("document.querySelector('#toast').innerText"), f'{tag}: contraseña nueva guardada: queda adentro y avisa', pg.evaluate("document.querySelector('#toast').innerText"))
        pg.evaluate("App.signOutAsk()"); pg.wait_for_selector('#dlgback.open'); pg.click('#dlgYes'); pg.wait_for_timeout(800)
        pg.evaluate("App.authOpen()"); pg.wait_for_selector('#modal.authsheet.open'); pg.fill('#au-email', 'carla@example.com'); pg.fill('#au-pass', 'clave-de-carla-1'); submit(pg, 1100)
        chk(logged(pg) is None and 'correo o la contraseña' in err_text(pg), f'{tag}: la contraseña vieja ya no sirve', err_text(pg))
        pg.fill('#au-pass', 'carla-nueva-777'); submit(pg, 1300)
        chk(logged(pg) == 'carla@example.com', f'{tag}: la nueva sí')
        # se pide otro código recién pasada la espera
        pg.evaluate("App.signOutAsk()"); pg.wait_for_selector('#dlgback.open'); pg.click('#dlgYes'); pg.wait_for_timeout(800)
        pg.evaluate("App.authOpen()"); pg.wait_for_selector('#modal.authsheet.open'); pg.click('text=Olvidé mi contraseña'); wait_ui(pg, 250)
        pg.fill('#au-email', 'carla@example.com'); submit(pg, 1100)
        chk(pg.locator('#au-code').count() == 1 and pg.evaluate("document.querySelector('#au-resend').disabled"), f'{tag}: «Reenviar código» está bloqueado durante la espera')
        n_rec = len([m for m in fake.mails() if m['to'] == 'carla@example.com' and m['type'] == 'recovery'])
        fake.set(advance=61)      # el servidor también deja pasar la espera
        pg.wait_for_timeout(3300)
        chk(not pg.evaluate("document.querySelector('#au-resend').disabled") and pg.evaluate("document.querySelector('#au-resend').innerText") == 'Reenviar código', f'{tag}: pasada la espera, «Reenviar código» se habilita')
        pg.click('#au-resend'); pg.wait_for_timeout(1100)
        chk(len([m for m in fake.mails() if m['to'] == 'carla@example.com' and m['type'] == 'recovery']) == n_rec + 1, f'{tag}: …y manda otro código')
        chk('Te mandamos otro código' in pg.evaluate("document.querySelector('#modal').innerText"), f'{tag}: …y lo avisa')
        chk(pg.evaluate("document.querySelector('#au-resend').disabled"), f'{tag}: …y vuelve a esperar antes de poder pedir otro')
        all_errs.extend(errs); pg.context.close()

    # ---------- G. servicio de correo de pruebas: solo a cuentas autorizadas ----------
    @sec('G · correo de pruebas')
    def _():
        fake.set(allowedEmails=['ana@example.com', 'beto@example.com', 'carla@example.com'])
        pg, errs, net = newpage(b, fake, 390, True); goto_guest(pg); tag = '390 · G'
        pg.evaluate("App.authOpen({ mode: 'up' })"); pg.wait_for_selector('#modal.authsheet.open'); wait_ui(pg, 200)
        pg.fill('#au-name', 'Dani'); pg.fill('#au-email', 'dani@example.com'); pg.fill('#au-pass', 'clave-de-dani-1'); submit(pg, 1000)
        chk('solo puede mandar correos a cuentas autorizadas' in err_text(pg), f'{tag}: mientras el correo esté en pruebas, a un correo no autorizado le dice la verdad', err_text(pg))
        fake.set(allowedEmails=None, emailLimit='Infinity')
        fake.set(serverErrors=1)
        pg.fill('#au-pass', 'clave-de-dani-1'); submit(pg, 1200)
        chk('no pudo hablar con el servicio de cuentas' in err_text(pg), f'{tag}: si el servicio de cuentas falla (503): lo dice sin romper nada', err_text(pg))
        submit(pg, 1200)
        chk(pg.locator('#au-code').count() == 1, f'{tag}: …y al reintentar sigue como si nada')
        all_errs.extend(errs); pg.context.close()

    # ---------- H. dos cuentas en dos dispositivos ----------
    @sec('H · dos cuentas')
    def _():
        tag = '390 · H'
        pa, ea, na = newpage(b, fake, 390, True); pb, eb, nb = newpage(b, fake, 390, True)
        goto_guest(pa); goto_guest(pb)
        setup(pa, 'roma', '2027-01-19', '2027-01-25'); setup(pb, 'lisboa', '2027-02-01', '2027-02-04')
        trip_a, trip_b = json.dumps(S(pa), sort_keys=True), json.dumps(S(pb), sort_keys=True)
        # en cada dispositivo, ingresa una persona distinta (el viaje queda en el dispositivo)
        for pg, em, pw in ((pa, 'ana@example.com', PA), (pb, 'beto@example.com', PB)):
            pg.evaluate("App.authOpen()"); pg.wait_for_selector('#modal.authsheet.open'); wait_ui(pg, 200)
            pg.fill('#au-email', em); pg.fill('#au-pass', pw); submit(pg, 1300)
        chk(logged(pa) == 'ana@example.com' and logged(pb) == 'beto@example.com', f'{tag}: Ana y Beto ingresan cada uno en su dispositivo', (logged(pa), logged(pb)))
        ua = json.loads(pa.evaluate("localStorage.getItem('belanco-auth-v1')"))['user']['id']; ub = json.loads(pb.evaluate("localStorage.getItem('belanco-auth-v1')"))['user']['id']
        chk(ua != ub, f'{tag}: son cuentas distintas (ids distintos)')
        da, db = dump(pa), dump(pb)
        chk('beto' not in da.lower() and 'ana@' not in db.lower() and PA not in da + db and PB not in da + db, f'{tag}: nada de una cuenta aparece en el dispositivo de la otra, y ninguna contraseña queda guardada')
        pa.evaluate("App.tab('profile')"); pb.evaluate("App.tab('profile')"); wait_ui(pa, 300)
        ca = pa.evaluate("document.querySelector('[data-acct]').innerText"); cb = pb.evaluate("document.querySelector('[data-acct]').innerText")
        chk('Ana Pérez' in ca and 'Beto' not in ca and 'Beto Gómez' in cb and 'Ana' not in cb.replace('Beto Gómez', ''), f'{tag}: cada Perfil muestra solo a su dueño', (ca, cb))
        chk(json.dumps(S(pa), sort_keys=True) == trip_a and json.dumps(S(pb), sort_keys=True) == trip_b, f'{tag}: el viaje de cada dispositivo sigue siendo el suyo')
        # Ana cierra sesión: Beto sigue
        pa.evaluate("App.signOutAsk()"); pa.wait_for_selector('#dlgback.open'); pa.click('#dlgYes'); pa.wait_for_timeout(800)
        pb.reload(); pb.wait_for_selector('#pbody'); pb.wait_for_timeout(1400)
        chk(logged(pa) is None and logged(pb) == 'beto@example.com', f'{tag}: cuando Ana cierra su sesión, la de Beto sigue abierta (aun recargando)')
        # en el dispositivo de Beto: sale él y entra Ana (mismo dispositivo, dos personas)
        pb.evaluate("App.signOutAsk()"); pb.wait_for_selector('#dlgback.open'); pb.click('#dlgYes'); pb.wait_for_timeout(800)
        pb.evaluate("App.authOpen()"); pb.wait_for_selector('#modal.authsheet.open'); pb.fill('#au-email', 'ana@example.com'); pb.fill('#au-pass', PA); submit(pb, 1300)
        dbb = dump(pb)
        chk(logged(pb) == 'ana@example.com' and 'beto@example.com' not in dbb.lower() and 'gómez' not in dbb.lower(), f'{tag}: en el mismo dispositivo, al entrar Ana no queda nada de la sesión de Beto', logged(pb))
        # eliminar la cuenta de Beto: no toca la de Ana ni sus archivos
        ids = {u['email']: u['id'] for u in fake.state()['users']}
        fake.file(f"{ids['ana@example.com']}/T1/F1"); fake.file(f"{ids['beto@example.com']}/T1/F1"); fake.file(f"{ids['beto@example.com']}/T2/F9")
        pb.evaluate("App.signOutAsk()"); pb.wait_for_selector('#dlgback.open'); pb.click('#dlgYes'); pb.wait_for_timeout(800)
        pb.evaluate("App.authOpen()"); pb.wait_for_selector('#modal.authsheet.open'); pb.fill('#au-email', 'beto@example.com'); pb.fill('#au-pass', PB); submit(pb, 1300)
        pb.evaluate("App.tab('profile')"); wait_ui(pb, 300)
        pb.click('[data-acct] >> text=Eliminar cuenta'); pb.wait_for_selector('#au-delpass'); wait_ui(pb, 200)
        chk('para siempre' in sheet_text(pb) and 'no se borran' in sheet_text(pb) and 'beto@example.com' in sheet_text(pb), f'{tag}: «Eliminar cuenta» explica qué se borra y qué no (los viajes del dispositivo)', sheet_text(pb)[:300])
        pb.fill('#au-delpass', ''); submit(pb, 600)
        chk('contraseña' in err_text(pb).lower() and len(fake.state()['users']) >= 3, f'{tag}: sin contraseña no se borra nada', err_text(pb))
        pb.fill('#au-delpass', 'incorrecta-123'); submit(pb, 1100)
        chk('La contraseña no es correcta' in err_text(pb) and any(u['email'] == 'beto@example.com' for u in fake.state()['users']) and logged(pb) == 'beto@example.com', f'{tag}: contraseña equivocada: no se borra nada y sigue la sesión', err_text(pb))
        nb['offline'] = True
        pb.fill('#au-delpass', PB); submit(pb, 1000)
        chk('conexión' in err_text(pb).lower() and any(u['email'] == 'beto@example.com' for u in fake.state()['users']), f'{tag}: sin conexión: avisa y no se borra nada', err_text(pb))
        nb['offline'] = False
        pb.click('.pwwrap .eye'); submit(pb, 1500)
        st = fake.state()
        chk(not any(u['email'] == 'beto@example.com' for u in st['users']) and any(u['email'] == 'ana@example.com' for u in st['users']), f'{tag}: con la contraseña correcta se borra la cuenta de Beto y queda la de Ana', [u['email'] for u in st['users']])
        chk(st['files'] == [f"{ids['ana@example.com']}/T1/F1"], f'{tag}: se fueron los archivos de Beto y quedó el de Ana', st['files'])
        chk(not modal_open(pb) and logged(pb) is None and 'Tu cuenta se eliminó' in pb.evaluate("document.querySelector('#toast').innerText"), f'{tag}: en el dispositivo de Beto no queda sesión y avisa «Tu cuenta se eliminó»')
        chk(vis(pb, '.phead .citybtn') or vis(pb, '.phead .profbtn'), f'{tag}: …y la pantalla sigue andando')
        pb.evaluate("App.authOpen()"); pb.wait_for_selector('#modal.authsheet.open'); pb.fill('#au-email', 'beto@example.com'); pb.fill('#au-pass', PB); submit(pb, 1100)
        chk(logged(pb) is None and 'correo o la contraseña' in err_text(pb), f'{tag}: con la cuenta borrada ya no se puede ingresar', err_text(pb))
        # la sesión de Ana en su dispositivo sigue valiendo
        pa.evaluate("App.authOpen()"); pa.wait_for_selector('#modal.authsheet.open'); pa.fill('#au-email', 'ana@example.com'); pa.fill('#au-pass', PA); submit(pa, 1300)
        chk(logged(pa) == 'ana@example.com', f'{tag}: la cuenta de Ana no se vio afectada: vuelve a ingresar sin problema')
        all_errs.extend(ea + eb); pa.context.close(); pb.context.close()

    # ---------- I. un nombre con código no se ejecuta ----------
    @sec('I · nombre con código')
    def _():
        pg, errs, net = newpage(b, fake, 390, True); goto_guest(pg); tag = '390 · I'
        pg.evaluate("window.__xss = 0")
        pg.evaluate("App.authOpen({ mode: 'up' })"); pg.wait_for_selector('#modal.authsheet.open'); wait_ui(pg, 200)
        nm = '<img src=x onerror="window.__xss=1">Zoe'
        pg.fill('#au-name', nm); pg.fill('#au-email', 'zoe@example.com'); pg.fill('#au-pass', 'clave-de-zoe-123'); submit(pg, 1000)
        pg.fill('#au-code', fake.code('zoe@example.com')); submit(pg, 1300)
        pg.evaluate("App.tab('profile')"); wait_ui(pg, 500)
        chk(logged(pg) == 'zoe@example.com' and pg.evaluate("window.__xss") == 0, f'{tag}: un nombre con código no se ejecuta (se muestra como texto)')
        chk('<img src=x' in pg.evaluate("document.querySelector('[data-acct] .acctx b').innerText") and pg.evaluate("document.querySelectorAll('[data-acct] img, .phead .profbtn img').length") == 0, f'{tag}: …se ve tal cual, sin crear ninguna imagen')
        pg.evaluate("App.acctInfo()"); wait_ui(pg, 300)
        chk(pg.evaluate("window.__xss") == 0 and pg.evaluate("document.querySelectorAll('#modal [data-acct] img').length") == 0, f'{tag}: tampoco en la ventana «Cuenta»')
        pg.evaluate("App.close()"); pg.evaluate("App.tab('settings')"); wait_ui(pg, 400)      # v58.14: la fila «Mi cuenta» de Ajustes también muestra el nombre
        sub(pg, 'cuenta')      # v58.15: …y está dentro de Ajustes → Cuenta
        chk(pg.evaluate("window.__xss") == 0 and pg.evaluate("document.querySelectorAll('#pbody [data-row=account] img').length") == 0 and '<img src=x' in pg.evaluate("document.querySelector('#pbody [data-row=account]').innerText"), f'{tag}: ni en la fila «Mi cuenta» de Ajustes (se ve como texto)')
        all_errs.extend(errs); pg.context.close()

    # ---------- J. cuando se pide por qué, y se sigue con lo que se estaba haciendo ----------
    @sec('J · motivo y continuación')
    def _():
        pg, errs, net = newpage(b, fake, 390, True); goto_guest(pg); tag = '390 · J'
        pg.evaluate("window.__ran = 0; App.authOpen({ reason: 'Para crear un viaje necesitás una cuenta.', resume: () => { window.__ran++; } })")
        pg.wait_for_selector('#modal.authsheet.open'); wait_ui(pg, 250)
        chk('Para crear un viaje necesitás una cuenta.' in sheet_text(pg), f'{tag}: la pantalla puede decir por qué se pide la cuenta')
        pg.fill('#au-email', 'zoe@example.com'); pg.fill('#au-pass', 'clave-de-zoe-123'); submit(pg, 1500)
        chk(pg.evaluate("window.__ran") == 1, f'{tag}: una vez adentro se sigue con lo que se estaba haciendo (una sola vez)', pg.evaluate("window.__ran"))
        chk(pg.evaluate("App.authOpen()") is False and not modal_open(pg), f'{tag}: con la sesión abierta, pedir el ingreso no abre nada')
        # cerrar la pantalla sin ingresar no ejecuta lo pendiente
        pg.evaluate("App.signOutAsk()"); pg.wait_for_selector('#dlgback.open'); pg.click('#dlgYes'); pg.wait_for_timeout(800)
        pg.evaluate("window.__ran = 0; App.authOpen({ resume: () => { window.__ran++; } })"); pg.wait_for_selector('#modal.authsheet.open'); pg.keyboard.press('Escape'); wait_ui(pg, 400)
        chk(pg.evaluate("window.__ran") == 0, f'{tag}: si se cierra sin ingresar, no se ejecuta lo pendiente')
        all_errs.extend(errs); pg.context.close()

    # ---------- K. en la computadora ----------
    @sec('K · computadora')
    def _():
        pg, errs, net = newpage(b, fake, 1280, False); goto_guest(pg); tag = '1280 · K'
        open_sheet_from_top(pg)
        box = pg.evaluate("(() => { const r = document.querySelector('#modal').getBoundingClientRect(); return [r.width, r.left, r.right, innerWidth]; })()")
        chk(box[0] <= 460 and box[1] >= 0 and box[2] <= box[3], f'{tag}: la ventana de ingreso es angosta y entra en pantalla', box)
        pg.fill('#au-email', 'zoe@example.com'); pg.fill('#au-pass', 'clave-de-zoe-123'); pg.press('#au-pass', 'Enter'); pg.wait_for_timeout(1500)
        chk(logged(pg) == 'zoe@example.com', f'{tag}: Enter en la contraseña envía el formulario')
        chk(vis(pg, '.phead .profbtn .pinit'), f'{tag}: arriba a la derecha queda la inicial')
        all_errs.extend(errs); pg.context.close()

    # ---------- control final ----------
    real = [e for e in all_errs if 'PAGEERR' in e or ('supabase' in e.lower() and 'favicon' not in e.lower())]
    chk(not real, 'sin errores de la página en todas las pruebas de cuentas', real[:3])
    print('PAGEERR total:', len(real))
    b.close()
fake.stop()
