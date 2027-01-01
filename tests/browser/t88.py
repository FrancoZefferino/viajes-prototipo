# tiempo-maximo: 1500
# v58.70 · La barra de abajo en las pantallas de crear el viaje (pedido de Franco del 31/12/2026: «al apretar generar viaje desaparece la barra de abajo. ¿Se podría dejar?»).
# A. Creando el viaje (países, ciudades, fechas, «Revisá tu viaje») la barra está a la vista, no la tapa nada y «Inicio» es la sección prendida; la ✕ es una flecha.
# B. Irse a otra sección y volver a «Inicio» deja todo como estaba (lo escrito, el día elegido, las ciudades); otro toque en «Inicio» lleva a la portada.
# C. La portada dice «Seguir con tu viaje» y «Empezar de nuevo»; «Planificar mi viaje» desde otra sección también sigue con lo que había.
# D. La flecha: adónde vuelve desde cada pantalla.
# E. Con un viaje ya creado: el nuevo a medio armar se ve en Inicio (seguir o descartar) y «Crear nuevo viaje» pregunta; nunca pisa un viaje que ya existe.
# F. «Planificación inteligente»: la barra está en los 3 pasos, sus subpantallas, el traslado y el calendario; se va y se vuelve al mismo lugar.
# G. Si mientras tanto cambió el viaje (visitas, fechas, ciudades, preferencias, moneda, otro viaje), el asistente se pone al día sin perder lo que sigue valiendo.
# H. «Armando recorrido…» tapa la barra. Los avisos no tapan el botón de abajo.
# I. Computadora: todo como antes (la ✕, sin flecha, sin barra; «Crear viaje» empieza de cero).
# J. Medidas: de 320 a 900 px de ancho y acostado, nada se sale ni queda debajo de la barra.
# K. Las mismas pantallas fuera de crear un viaje: explorar desde el Mapa, sumar una ciudad y el traslado desde «Destinos».
# L. Secuencias raras encontradas en la revisión independiente: señalar el alojamiento y empezar otro viaje, sumar una ciudad o planificar; girar la tableta; salir mientras bajan
#    los lugares; un enlace que llega con una pantalla abierta; el fondo, fuera del alcance del teclado y del lector de pantalla.
# Para correr una sola sección: T88_SOLO=F python3 tests/browser/t88.py
import sys, json, os, datetime; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:500]))
SOLO = os.environ.get('T88_SOLO', ''); ERR = []
def sec(nombre):
    def deco(fn):
        if SOLO and nombre[0] not in SOLO: return
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:260])
    return deco
_h = datetime.date.today(); _m = _h.month + 2; Y, M = _h.year + (_m - 1) // 12, (_m - 1) % 12 + 1
def iso(d, mes=0): m = M + mes; return f'{Y + (m - 1) // 12:04d}-{(m - 1) % 12 + 1:02d}-{d:02d}'
def leg(i, c, a, b): return {'id': i, 'city': c, 'start': a, 'end': b, 'hotel': None}
def S(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4') || '{}'"))

# Qué pantalla hay a la vista, dicho con pocas palabras
PANT = """(() => { const m = document.querySelector('#modal'), ab = m.classList.contains('open'), vis = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const q = s => m.querySelector(s), tx = e => e ? e.innerText.replace(/\\s+/g, ' ').trim() : null;
  const tab = (document.querySelector('.bnav button.active') || {dataset: {}}).dataset.tab || null, r = m.getBoundingClientRect(), b = document.querySelector('.bnav').getBoundingClientRect();
  const wz = q('.wz'), cls = m.classList;
  const p = !ab ? null : cls.contains('wzfull') ? (cls.contains('trfull') ? 'traslado-destinos' : 'wz' + wz.dataset.step + (wz.dataset.sub ? ':' + wz.dataset.sub : '')) : cls.contains('calmodal') ? 'fechas' : cls.contains('rvmodal') ? 'revisa' : cls.contains('pickmodal') ? (vis(q('#countryname')) ? 'pais:' + tx(q('#countryname')) : 'paises') : 'ventana';
  // ¿la barra se puede tocar? (lo que hay en el centro de cada botón es ese botón)
  const libre = [...document.querySelectorAll('.bnav button')].map(x => { const c = x.getBoundingClientRect(), e = document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2); return !!e && x.contains(e); });
  return { p, tab, seccion: [...document.querySelector('.app').classList].filter(c => c.startsWith('scr-')).join(), barra: vis(document.querySelector('.bnav')) && libre.length === 5 && libre.every(Boolean),
    abajo: ab ? Math.round(r.bottom) : null, arribaBarra: Math.round(b.top), izq: Math.round(r.left), der: Math.round(r.right), arr: Math.round(r.top), ancho: innerWidth, alto: innerHeight,
    flecha: ab && [...m.querySelectorAll('.pkback, .wzback')].some(vis), equis: ab && [...m.querySelectorAll('.mclose, .wzx')].some(vis), q: (q('#citysearch') || {}).value || '', top: cls.contains('wzfull') ? (q('.wzbody') || {}).scrollTop : m.scrollTop }; })()"""
def P(pg): return pg.evaluate(PANT)
def es(pg, p, msg):
    s = P(pg); chk(s['p'] == p, msg, s); return s
def ir(pg, t, ms=420): pg.click(f'.bnav [data-tab={t}]'); pg.wait_for_timeout(ms)
def flecha(pg, ms=300): pg.click('#modal .pkback' if pg.locator('#modal .pkback').count() else '#modal .wzback'); pg.wait_for_timeout(ms)
def txt(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\\s+/g, ' ').trim() : ''; }", sel)
def hay(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }", sel)
def sin_desborde(pg): return pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1 && (() => { const m = document.querySelector('#modal'); return m.scrollWidth <= m.clientWidth + 1; })()")
def vacia(pg):
    pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1100)
def crear(pg): pg.click('.hero [data-go=define]'); pg.wait_for_timeout(350)
def al_mes(pg, ym):
    for _ in range(30):
        if pg.locator(f'.cd[onclick*="{ym}-"]').count(): return
        pg.click('.calnav button[aria-label="Mes siguiente"]'); pg.wait_for_timeout(60)
def dia(pg, d, mes=0): al_mes(pg, iso(d, mes)[:7]); pg.click(f'.cd[onclick*="{iso(d, mes)}"]'); pg.wait_for_timeout(120)
def fechas(pg, a, b): dia(pg, a); dia(pg, b); pg.click('text=Confirmar fechas'); pg.wait_for_timeout(300)
def roma(pg, a=5, b=8): crear(pg); pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(300); fechas(pg, a, b)
def nueva(b, W=390, H=844, **k): pg, e = mk(b, W, H, **k); ERR.append(e); return pg
def viaje1(pg, dias=(5, 8), **k): setup(pg, 'roma', iso(dias[0]), iso(dias[1]), **k)
def dos(pg, **k): setup(pg, 'roma', extra={'trip': {'city': 'roma', 'legs': [leg('L1', 'roma', iso(5), iso(7)), leg('L2', 'florencia', iso(8), iso(10))]}, 'transfers': {}, **k})
def girar(pg, w, h):   # cambia el ancho y espera a que termine la animación de la ventana (.modal { transition: .18s }): en una máquina lenta el primer cuadro llega tarde y se la medía a mitad de camino
    pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(300)
    pg.evaluate("(async () => { const cuadro = () => new Promise(r => requestAnimationFrame(r)); await cuadro(); await cuadro(); await Promise.all(document.querySelector('#modal').getAnimations().map(a => a.finished.catch(() => 0))); await cuadro(); })()")
def ficha(pg):   # lo que tiene que cumplir toda pantalla del recorrido en el celular
    s = P(pg); return s['barra'] and s['tab'] == 'home' and s['abajo'] == s['arribaBarra'] and s['izq'] == 0 and s['arr'] == 0 and s['der'] == s['ancho'] and s['flecha'] and not s['equis'], s

with sync_playwright() as p:
    b = browser(p)

    @sec('A · La barra, creando el viaje')
    def _():
        pg = nueva(b); vacia(pg); crear(pg)
        r, s = ficha(pg); chk(r and s['p'] == 'paises', 'A1 países: la barra a la vista y libre, «Inicio» prendido, la pantalla termina donde empieza la barra, flecha en lugar de ✕', s)
        chk(pg.evaluate("document.querySelector('#modal').getAttribute('aria-modal')") == 'false', 'A2: con la barra a la vista, un lector de pantalla también puede llegar a la barra (aria-modal en falso)')
        pg.click('#pk_all [data-country="Italia"]'); pg.wait_for_timeout(300); r, s = ficha(pg); chk(r and s['p'] == 'pais:Italia', 'A3 ciudades de un país: igual', s)
        pg.evaluate("document.querySelector('#modal').scrollTop = 600"); pg.wait_for_timeout(150); r, s = ficha(pg)
        chk(r and pg.evaluate("(() => { const r = document.querySelector('.pkback').getBoundingClientRect(), e = document.elementFromPoint(r.left + 22, r.top + 22); return r.top >= 0 && r.width >= 44 && r.height >= 44 && document.querySelector('.pkback').contains(e); })()"), 'A4: deslizando la lista, la flecha sigue arriba y se puede tocar (44 px)', s)
        pg.evaluate("document.querySelector('#modal').scrollTop = 0"); pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(300); r, s = ficha(pg); chk(r and s['p'] == 'fechas', 'A5 fechas: igual', s)
        bt = pg.evaluate("(() => { const r = [...document.querySelectorAll('#modal .calfoot .btn')].pop().getBoundingClientRect(), b = document.querySelector('.bnav').getBoundingClientRect(); return [r.bottom, b.top]; })()")
        chk(0 <= bt[1] - bt[0] <= 60, 'A6: «Confirmar fechas» queda pegado arriba de la barra', bt)
        fechas(pg, 5, 8); r, s = ficha(pg); chk(r and s['p'] == 'revisa', 'A7 «Revisá tu viaje»: igual', s)
        pg.click('text=Continuar a la planificación'); pg.wait_for_timeout(1000); s = P(pg); chk(s['p'] is None and s['tab'] == 'home' and 'Paso 2 de 3' in txt(pg, '#pbody'), 'A8: al continuar queda en Inicio, «Paso 2 de 3»', s)
        pg.context.close()

    @sec('B · Ir a otra sección y volver')
    def _():
        pg = nueva(b); vacia(pg); crear(pg); pg.click('#pk_all [data-country="Italia"]'); pg.wait_for_timeout(250); pg.fill('#citysearch', 'flo'); pg.wait_for_timeout(200)
        antes = txt(pg, '#pklist')
        ir(pg, 'tickets'); s = P(pg); chk(s['p'] is None and s['seccion'] == 'scr-tickets' and s['tab'] == 'tickets', 'B1: desde las ciudades, «Entradas» lleva a Entradas', s)
        ir(pg, 'home'); s = es(pg, 'pais:Italia', 'B2: «Inicio» vuelve a las ciudades de Italia'); chk(s['q'] == 'flo' and txt(pg, '#pklist') == antes and ficha(pg)[0], 'B3: con lo escrito en el buscador y su resultado', [s, txt(pg, '#pklist')[:80]])
        ir(pg, 'home'); s = P(pg); chk(s['p'] is None and 'Planificá tu viaje a tu manera' in txt(pg, '#pbody') and txt(pg, '.startgo b') == 'Crear viaje', 'B4: otro toque en «Inicio» lleva a la portada (sin nada elegido: «Crear viaje»)', [s, txt(pg, '.startgo')])
        crear(pg); es(pg, 'paises', 'B5: sin nada elegido, «Crear viaje» empieza por los países')
        # la lista de ciudades a mitad de camino
        pg.click('#pk_all [data-country="Italia"]'); pg.wait_for_timeout(250); pg.evaluate("document.querySelector('#modal').scrollTop = 700"); ir(pg, 'map'); s = P(pg); chk(s['p'] is None and s['tab'] == 'map', 'B6: al Mapa', s)
        ir(pg, 'home'); s = P(pg); chk(s['p'] == 'pais:Italia' and abs(s['top'] - 700) < 3, 'B7: vuelve a la misma altura de la lista', s)
        # fechas con un solo día elegido
        pg.evaluate("document.querySelector('#modal').scrollTop = 0"); pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(250); dia(pg, 5)
        ir(pg, 'settings'); chk(P(pg)['tab'] == 'settings' and P(pg)['p'] is None, 'B8: a Ajustes'); ir(pg, 'home'); s = es(pg, 'fechas', 'B9: vuelve a las fechas de Roma')
        chk(pg.evaluate("document.querySelectorAll('.cd.edge').length") == 1 and 'Roma' in txt(pg, '.cityplate') and 'Elegí un día' in txt(pg, '.dateboxes') and pg.evaluate(f"!!document.querySelector('.cd.edge[onclick*=\"{iso(5)}\"]')"), 'B10: en el mismo mes y con el día de llegada puesto', txt(pg, '.dateboxes'))
        dia(pg, 8); pg.click('text=Confirmar fechas'); pg.wait_for_timeout(300); es(pg, 'revisa', 'B11: y se sigue desde ahí')
        ir(pg, 'trip'); ir(pg, 'home'); s = es(pg, 'revisa', 'B12: «Revisá tu viaje» también espera'); chk('Roma' in txt(pg, '.rv'), 'B13: con Roma')
        # desde la portada, ir y volver: se queda en la portada (es donde se había dejado Inicio)
        ir(pg, 'home'); ir(pg, 'map'); ir(pg, 'home'); s = P(pg); chk(s['p'] is None and s['tab'] == 'home', 'B14: si se había ido a la portada, «Inicio» vuelve a la portada', s)
        # cambiar la ciudad de un tramo, a medio camino
        pg.click('.startgo'); pg.wait_for_timeout(300); pg.click('.rvmore'); pg.click('text=Cambiar ciudad'); pg.wait_for_timeout(250); ir(pg, 'tickets'); ir(pg, 'home'); es(pg, 'pais:Italia', 'B15: «Cambiar ciudad» espera en su país')
        pick_city(pg, 'Florencia', 'Italia'); pg.wait_for_timeout(300); es(pg, 'revisa', 'B16: al elegir, vuelve a «Revisá tu viaje»'); t = txt(pg, '.rv'); chk('Florencia' in t and 'Roma' not in t, 'B17: y reemplazó a Roma (no se sumó)', t)
        chk(S(pg).get('onboarded') in (False, None), 'B18: nada de esto creó un viaje')
        pg.context.close()

    @sec('C · La portada y «Planificar mi viaje»')
    def _():
        pg = nueva(b, 375, 667); vacia(pg); crear(pg); pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(250); ir(pg, 'home')
        chk(txt(pg, '.startgo b') == 'Seguir con tu viaje' and 'Empezar de nuevo' in txt(pg, '#pbody') and 'Roma · sin fechas todavía' in txt(pg, '#pbody'), 'C1: con la ciudad elegida y sin fechas: «Seguir con tu viaje», «Empezar de nuevo» y qué quedó a medias', txt(pg, '#pbody')[:300])
        c = pg.evaluate("(() => { const a = document.querySelector('.startgo').getBoundingClientRect(), e = document.querySelector('#empezar').getBoundingClientRect(), b = document.querySelector('.bnav').getBoundingClientRect(); return [a.bottom, e.top, e.bottom, e.height, b.top]; })()")
        chk(c[2] <= c[4] and c[1] >= c[0] and c[3] >= 44, 'C2: en un celular chico los dos botones se ven sin deslizar, y «Empezar de nuevo» se toca bien (44 px)', c)
        pg.click('.startgo'); pg.wait_for_timeout(300); es(pg, 'fechas', 'C3: «Seguir con tu viaje» vuelve a las fechas'); fechas(pg, 5, 8)
        ir(pg, 'home'); chk('Roma · ' in txt(pg, '#pbody') and 'sin fechas' not in txt(pg, '#pbody'), 'C4: ahora dice Roma y sus fechas', txt(pg, '#pbody')[:200])
        ir(pg, 'tickets'); chk('Planificar mi viaje' in txt(pg, '#pbody'), 'C5: en Entradas, sin viaje, está «Planificar mi viaje»'); pg.click('.emptycard .btn'); pg.wait_for_timeout(350); r, s = ficha(pg); chk(r and s['p'] == 'revisa' and 'Roma' in txt(pg, '.rv'), 'C6: sigue con lo que había (antes empezaba de cero), dentro de Inicio', s)
        ir(pg, 'map'); pg.click('.mapacts .go'); pg.wait_for_timeout(350); es(pg, 'revisa', 'C7: «Planificar» del Mapa también sigue con lo que había')
        pg.click('text=Continuar a la planificación'); pg.wait_for_timeout(1000); s = P(pg); chk(s['p'] == 'wz1', 'C8: y como se pidió planificar, al terminar abre «Planificación inteligente»', s)
        # empezar de nuevo
        vacia(pg); roma(pg); ir(pg, 'home'); pg.click('#empezar'); pg.wait_for_timeout(300); chk('Roma' in txt(pg, '#dlg') and P(pg)['p'] is None, 'C9: «Empezar de nuevo» pregunta antes de descartar lo elegido, y dice qué', txt(pg, '#dlg')); pg.click('#dlgNo'); pg.wait_for_timeout(250); chk(txt(pg, '.startgo b') == 'Seguir con tu viaje', 'C9: «Cancelar» no cambia nada'); pg.click('#empezar'); pg.wait_for_timeout(250); pg.click('#dlgYes'); pg.wait_for_timeout(350); es(pg, 'paises', 'C9: y al confirmar abre los países'); chk('Elegí tus destinos' in txt(pg, '#pktop') and 'Volver a tu viaje' not in txt(pg, '#modal'), 'C10: como un viaje nuevo («Elegí tus destinos»)', txt(pg, '#pktop'))
        flecha(pg); chk(txt(pg, '.startgo b') == 'Crear viaje' and not hay(pg, '#empezar'), 'C11: y lo anterior ya no está', txt(pg, '#pbody')[:160])
        # la foto hace lo mismo que el botón
        roma(pg); ir(pg, 'home'); pg.click('.startfoto img'); pg.wait_for_timeout(300); es(pg, 'revisa', 'C12: tocar la foto también sigue con el viaje')
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900); chk(txt(pg, '.startgo b') == 'Crear viaje', 'C13: al cerrar la app del todo no queda guardado (como siempre)')
        pg.context.close()

    @sec('D · La flecha')
    def _():
        pg = nueva(b); vacia(pg); crear(pg); flecha(pg); s = P(pg); chk(s['p'] is None and s['tab'] == 'home' and hay(pg, '.startgo'), 'D1: desde los países sale a la portada', s)
        crear(pg); pg.click('#pk_all [data-country="Italia"]'); pg.wait_for_timeout(250); flecha(pg); es(pg, 'paises', 'D2: desde las ciudades vuelve a los países')
        pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(250); flecha(pg); es(pg, 'pais:Italia', 'D3: desde las fechas vuelve a las ciudades de Italia'); flecha(pg); es(pg, 'paises', 'D4: y de ahí a los países')
        pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(250); fechas(pg, 5, 8)
        pg.click('.rvmain'); pg.wait_for_timeout(250); es(pg, 'fechas', 'D5: tocar Roma abre sus fechas'); flecha(pg); es(pg, 'revisa', 'D6: y la flecha vuelve a «Revisá tu viaje» sin cambiarlas')
        pg.click('.rvadd'); pg.wait_for_timeout(250); es(pg, 'pais:Italia', 'D7: «Agregar otro destino» abre en Italia'); flecha(pg); es(pg, 'revisa', 'D8: y la flecha vuelve a «Revisá tu viaje»')
        pg.click('.rvadd'); pg.wait_for_timeout(250); pg.click('#countrybar .link'); pg.wait_for_timeout(200); pg.click('#pk_all [data-country="Francia"]'); pg.wait_for_timeout(250); flecha(pg); es(pg, 'paises', 'D9: en otro país vuelve a los países'); flecha(pg); es(pg, 'revisa', 'D10: y de los países, a «Revisá tu viaje»')
        pg.click('.rvadd'); pg.wait_for_timeout(250); pick_city(pg, 'Florencia', 'Italia'); pg.wait_for_timeout(250); flecha(pg); es(pg, 'pais:Italia', 'D11: en las fechas de una segunda ciudad vuelve a elegir la ciudad'); flecha(pg); es(pg, 'revisa', 'D12: y de ahí a «Revisá tu viaje»')
        flecha(pg); s = P(pg); chk(s['p'] is None and txt(pg, '.startgo b') == 'Seguir con tu viaje', 'D13: desde «Revisá tu viaje» sale a la portada y el viaje queda a medio armar (con la ✕ se perdía)', s)
        pg.click('.startgo'); pg.wait_for_timeout(300); es(pg, 'revisa', 'D14: y se puede seguir')
        # desde otra sección, sin elegir nada, la flecha vuelve a esa sección
        vacia(pg); ir(pg, 'tickets'); pg.click('.emptycard .btn'); pg.wait_for_timeout(350); r, s = ficha(pg); chk(r and s['p'] == 'paises', 'D15: desde Entradas, «Planificar mi viaje» abre los países dentro de Inicio', s); flecha(pg); s = P(pg); chk(s['p'] is None and s['tab'] == 'tickets', 'D16: y sin elegir nada, la flecha vuelve a Entradas', s)
        pg.keyboard.press('Escape'); pg.context.close()

    @sec('E · Con un viaje ya creado')
    def _():
        pg = nueva(b); viaje1(pg, assign=[{'uid': 'u1', 'id': 'r-coliseo', 'day': 0}]); ir(pg, 'home'); chk(not hay(pg, '#borrador'), 'E1: sin nada a medias, Inicio no muestra nada nuevo')
        pg.evaluate("App.profileTop && App.tab('profile')"); pg.wait_for_timeout(350); pg.click('#misviajes .btn.block'); pg.wait_for_timeout(350); r, s = ficha(pg); chk(r and s['p'] == 'paises', 'E2: «Crear nuevo viaje» abre los países, con la barra', s)
        pick_city(pg, 'Florencia', 'Italia'); pg.wait_for_timeout(250); fechas(pg, 12, 14); ir(pg, 'home'); t = txt(pg, '#borrador')
        chk('Florencia · ' in t and 'Seguir' in t and 'Descartar' in t and 'Tu viaje a Roma' in txt(pg, '#pbody'), 'E3: Inicio muestra el viaje abierto (Roma) y, aparte, el nuevo a medio armar', t)
        pg.click('#borrador .btn'); pg.wait_for_timeout(300); es(pg, 'revisa', 'E4: «Seguir» vuelve a «Revisá tu viaje»'); ir(pg, 'home')
        pg.evaluate("App.newTrip()"); pg.wait_for_timeout(300); chk(pg.evaluate("document.querySelector('#dlgback').classList.contains('open')") and 'Florencia' in txt(pg, '#dlg'), 'E5: «Crear nuevo viaje» con uno a medias pregunta', txt(pg, '#dlg'))
        pg.keyboard.press('Escape'); pg.wait_for_timeout(250); chk(P(pg)['p'] is None and 'Florencia' in txt(pg, '#borrador'), 'E6: cerrar la pregunta no cambia nada')
        pg.evaluate("App.newTrip()"); pg.wait_for_timeout(250); pg.click('#dlgYes'); pg.wait_for_timeout(300); es(pg, 'revisa', 'E7: «Seguir con ese viaje» sigue'); ir(pg, 'home'); pg.evaluate("App.newTrip()"); pg.wait_for_timeout(250); pg.click('#dlgNo'); pg.wait_for_timeout(300); es(pg, 'paises', 'E8: «Empezar de nuevo» arranca de cero'); flecha(pg); ir(pg, 'home'); chk(not hay(pg, '#borrador'), 'E9: y el anterior ya no está')
        pg.evaluate("App.newTrip()"); pg.wait_for_timeout(300); pick_city(pg, 'Florencia', 'Italia'); pg.wait_for_timeout(250); fechas(pg, 12, 14); ir(pg, 'home'); pg.click('#borrador .link'); pg.wait_for_timeout(300); pg.click('#dlgYes'); pg.wait_for_timeout(300); chk(not hay(pg, '#borrador') and P(pg)['p'] is None, 'E10: «Descartar» pregunta y lo saca de Inicio')
        # terminar el nuevo no toca el que estaba
        pg.evaluate("App.newTrip()"); pg.wait_for_timeout(300); pick_city(pg, 'Florencia', 'Italia'); pg.wait_for_timeout(250); fechas(pg, 12, 14); ir(pg, 'trip'); ir(pg, 'home'); pg.click('text=Continuar a la planificación'); pg.wait_for_timeout(1100)
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(300); t = txt(pg, '#misviajes'); chk('Roma' in t and 'Florencia' in t, 'E11: al terminar hay dos viajes: Roma sigue y Florencia es nuevo', t)
        # empezado sin viaje, y mientras tanto entró otro viaje: terminarlo no puede pisar el que entró
        otro = nueva(b); setup(otro, 'madrid', extra={'trip': {'city': 'madrid', 'legs': [leg('X', 'madrid', iso(20), iso(22))]}, 'assign': [{'uid': 'x1', 'id': 'm-prado', 'day': 0}]})
        otro.evaluate("App.share()"); otro.wait_for_timeout(300); otro.evaluate("App.shLink()"); otro.wait_for_timeout(700); url = otro.evaluate("(document.querySelector('#shUrl') || {}).value || ''"); otro.context.close()
        vacia(pg); roma(pg); ir(pg, 'tickets'); chk('#' in url, 'E12: (prueba) hay un enlace de otro viaje', url[:80])
        if '#' in url:
            pg.evaluate("h => { location.hash = h; }", url.split('#', 1)[1]); pg.wait_for_timeout(1500); pg.evaluate("App.shImport()"); pg.wait_for_timeout(1500)
            chk('Florencia' not in txt(pg, '#pbody') and hay(pg, '#borrador') and 'Roma · ' in txt(pg, '#borrador'), 'E13: el viaje que entró queda abierto y el de Roma sigue a medio armar', txt(pg, '#pbody')[:200])
            pg.click('#borrador .btn'); pg.wait_for_timeout(300); chk('Tu viaje actual queda guardado' in txt(pg, '#modal'), 'E14: «Revisá tu viaje» ya sabe que hay un viaje abierto'); pg.click('text=Continuar a la planificación'); pg.wait_for_timeout(1100)
            pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(300); t = txt(pg, '#misviajes'); chk('Madrid' in t and 'Roma' in t, 'E15: terminar el de Roma no pisó el que había entrado', t)
        # (al abrir otro viaje se limpia lo que era del anterior: filtros del mapa y «señalar un lugar propio»)
        pg.evaluate("App.tab('map')"); pg.wait_for_timeout(300); pg.evaluate("App.xf('free')"); pg.wait_for_timeout(200); con = pg.evaluate("document.querySelectorAll('#xbar .xchip.on').length")
        # abrir otro viaje de la lista no borra el que está a medias
        pg.evaluate("App.newTrip()"); pg.wait_for_timeout(300); pick_city(pg, 'Florencia', 'Italia'); pg.wait_for_timeout(250); fechas(pg, 12, 14); pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(300)
        pg.click('.trow:not(.on)'); pg.wait_for_timeout(250); pg.click('text=Abrir este viaje'); pg.wait_for_timeout(1200); s = P(pg); chk(s['p'] is None and s['tab'] == 'home' and 'Florencia · ' in txt(pg, '#borrador'), 'E16: mirar otro viaje guardado no borra el que está a medio armar', [s, txt(pg, '#borrador')])
        pg.evaluate("App.tab('map')"); pg.wait_for_timeout(300); sin = pg.evaluate("document.querySelectorAll('#xbar .xchip.on').length"); chk(con == 1 and sin == 0, 'E17: y los filtros del mapa del viaje anterior se limpian', [con, sin])
        pg.context.close()

    @sec('F · «Planificación inteligente»')
    def _():
        pg = nueva(b); viaje1(pg); ir(pg, 'home'); pg.click('[data-go=smart]'); pg.wait_for_timeout(400); r, s = ficha(pg); chk(r and s['p'] == 'wz1', 'F1 paso 1: la barra a la vista y libre, «Inicio» prendido, la pantalla termina donde empieza la barra, sin ✕', s)
        chk(pg.evaluate("(() => { const r = document.querySelector('#wznext').getBoundingClientRect(), b = document.querySelector('.bnav').getBoundingClientRect(), t = document.querySelector('.wztitle').getBoundingClientRect(); return b.top - r.bottom >= 6 && b.top - r.bottom <= 16 && Math.abs((t.left + t.right) / 2 - innerWidth / 2) < 2; })()"), 'F2: «Continuar» justo arriba de la barra y el título centrado')
        # paso 1: lo tocado y no guardado
        pg.evaluate("document.querySelector('input[name=int_museo][value=\"1\"]').click()"); pg.evaluate("document.querySelector('.wzbody').scrollTop = 90"); pg.wait_for_timeout(100); alto = P(pg)['top']
        ir(pg, 'tickets'); s = P(pg); chk(s['p'] is None and s['tab'] == 'tickets', 'F3: a Entradas', s); ir(pg, 'home'); s = es(pg, 'wz1', 'F4: «Inicio» vuelve al paso 1')
        chk(pg.evaluate("document.querySelector('input[name=int_museo]:checked').value") == '1' and abs(s['top'] - alto) < 3, 'F5: con el interés que se había cambiado y a la misma altura', [alto, s['top'], pg.evaluate("document.querySelector('input[name=int_museo]:checked').value")])
        ir(pg, 'home'); s = P(pg); chk(s['p'] is None and 'Elegí cómo planificar' in txt(pg, '#pbody') and 'Seguí donde la dejaste' in txt(pg, '[data-go=smart]'), 'F6: otro toque en «Inicio»: la portada del viaje, y la opción dice que se puede seguir', [s, txt(pg, '[data-go=smart]')])
        pg.click('[data-go=smart]'); pg.wait_for_timeout(400); es(pg, 'wz1', 'F7: «Planificación inteligente» sigue'); chk(pg.evaluate("document.querySelector('input[name=int_museo]:checked').value") == '1', 'F8: con lo elegido')
        wz_seguir(pg); chk(S(pg)['prefs']['interests']['museo'] == 1, 'F9: y al continuar se guarda como siempre'); r, s = ficha(pg); chk(r and s['p'] == 'wz2', 'F10 paso 2: la barra', s)
        # paso 2: un día sin planificar y el horario general
        pg.uncheck('.w_day[value="1"]'); wz_hora(pg, '#wg_from', '10:15'); ir(pg, 'map'); ir(pg, 'home'); es(pg, 'wz2', 'F11: vuelve al paso 2'); chk(not pg.is_checked('.w_day[value="1"]') and pg.is_checked('.w_day[value="0"]') and pg.input_value('#wg_from') == '10:15', 'F12: con el día desmarcado y la hora')
        # v58.71: el día se abre en la misma lista (ya no es otra pantalla, ni hay «Guardar día»): al volver tiene que seguir abierto, con su hora
        wz_dia(pg, 0, desde='11:30', guardar=False); r, s = ficha(pg); chk(r, 'F13 un día abierto: la barra', s); ir(pg, 'trip'); ir(pg, 'home'); es(pg, 'wz2', 'F14: vuelve al paso 2'); chk(hay(pg, '#wdx_0') and pg.input_value('#wd_from_0') == '11:30', 'F15: con el día abierto y su hora'); chk('11:30' in txt(pg, '.wday[data-k="0"] .wdtime'), 'F16: y su fila la dice'); wz_dia_abrir(pg, 0, False)
        # el calendario de «Cambiar fechas»
        pg.click('#wzdates'); pg.wait_for_timeout(300); r, s = ficha(pg); chk(r and s['p'] == 'fechas', 'F17 «Cambiar fechas»: la barra', s); ir(pg, 'tickets'); ir(pg, 'home'); es(pg, 'fechas', 'F18: vuelve al calendario'); flecha(pg); es(pg, 'wz2', 'F19: y la flecha vuelve al paso 2'); chk(not pg.is_checked('.w_day[value="1"]') and pg.input_value('#wg_from') == '10:15', 'F20: con lo elegido')
        # paso 3
        wz_seguir(pg); r, s = ficha(pg); chk(r and s['p'] == 'wz3', 'F21 paso 3: la barra', s)
        wz_elegir(pg, 'must', ['r-coliseo']); wz_sub(pg, '#exclbtn', 'pick'); pg.check('.mrow input[value="r-trevi"]'); r, s = ficha(pg); chk(r, 'F22 elegir lugares: la barra', s); ir(pg, 'settings'); ir(pg, 'home'); es(pg, 'wz3:pick', 'F23: vuelve a la lista de lugares'); chk(pg.is_checked('.mrow input[value="r-trevi"]'), 'F24: con lo marcado sin guardar'); wz_guardar(pg)
        ir(pg, 'home'); ir(pg, 'map'); pg.click('.mapacts .go'); pg.wait_for_timeout(400); es(pg, 'wz3', 'F25: «Planificar» del Mapa sigue en el paso 3'); t = txt(pg, '.wzbody'); chk('Coliseo' in t and 'Trevi' in t, 'F26: con los imprescindibles y los excluidos', t[:300])
        # la flecha: 3 → 2 → 1 → Inicio; y nada se pierde
        flecha(pg); es(pg, 'wz2', 'F27: la flecha del paso 3 vuelve al 2'); flecha(pg); es(pg, 'wz1', 'F28: y al 1'); flecha(pg); s = P(pg); chk(s['p'] is None, 'F29: y del 1 sale', s)
        ir(pg, 'home'); pg.click('[data-go=smart]'); pg.wait_for_timeout(400); es(pg, 'wz1', 'F30: al volver a entrar'); wz_seguir(pg); wz_seguir(pg); t = txt(pg, '.wzbody'); chk('Coliseo' in t, 'F31: sigue lo elegido', t[:200])
        # armar: termina y la próxima vez empieza de nuevo
        pg.evaluate("window.__WZ_MS = 1500"); wz_generar(pg, pausa=1200); pg.evaluate("document.querySelector('#modal.open') && App.close()"); s = P(pg); chk(s['tab'] == 'trip', 'F32: al armar queda en «Mi viaje»', s); ir(pg, 'home'); s = P(pg); chk(s['p'] is None, 'F33: con el itinerario armado, «Inicio» muestra Inicio (no vuelve al asistente)', s)
        pg.context.close()
        # el traslado que falta y el alojamiento
        pg = nueva(b); dos(pg); ir(pg, 'home'); pg.click('[data-go=smart]'); pg.wait_for_timeout(350); wz_seguir(pg); pg.wait_for_timeout(420); pg.click('#wznext'); pg.wait_for_selector('.wz[data-sub="tr"]'); pg.wait_for_timeout(200)
        r, s = ficha(pg); chk(r and s['p'] == 'wz2:tr', 'F34 traslado: la barra', s)
        pg.click('.trkind:has(input[value=bus])'); pg.fill('#trDep', '12:00'); pg.fill('#trArr', '14:00'); pg.wait_for_timeout(150); ir(pg, 'tickets'); ir(pg, 'home'); es(pg, 'wz2:tr', 'F35: vuelve al traslado')
        v = pg.evaluate("[document.querySelector('input[name=trType]:checked').value, document.querySelector('#trDep').value, document.querySelector('#trArr').value, document.querySelector('#trDur').innerText.trim(), [...document.querySelectorAll('.trbox')].some(e => e.classList.contains('vacio'))]"); chk(v[:3] == ['bus', '12:00', '14:00'] and '2 h' in v[3] and not v[4], 'F36: con el medio y las horas que no se habían guardado', v)
        pg.wait_for_timeout(850); pg.click('#trgo'); pg.wait_for_timeout(400); es(pg, 'wz3', 'F37: «Guardar y continuar» sigue al paso 3'); tr = S(pg).get('transfers') or {}; chk(any(x.get('depT') == '12:00' and x.get('type') == 'bus' for x in tr.values()), 'F38: y guarda el traslado', tr)
        flecha(pg); wz_sub(pg, '#wzhotel', 'hotel'); pg.click('.wzrow[data-leg="L1"], [data-leg="L1"]') if pg.locator('.wz [data-leg="L1"]').count() else None; pg.wait_for_timeout(250)
        if pg.locator('#modal [onclick*="wzHotelMap"]').count():
            pg.click('#modal [onclick*="wzHotelMap"]'); pg.wait_for_timeout(500); s = P(pg); chk(s['p'] is None and s['tab'] == 'map' and hay(pg, '#banner .banner'), 'F39: «Señalar en el mapa» muestra el Mapa con su aviso', s)
            ir(pg, 'home'); s = es(pg, 'wz2', 'F40: «Inicio» vuelve al asistente (antes se perdía)'); chk(not pg.evaluate("!!document.querySelector('#banner .banner')"), 'F41: y se deja de señalar')
        else: FAIL('F39: no se encontró «Señalar en el mapa»: ' + txt(pg, '.wz')[:200])
        pg.context.close()

    @sec('G · Mientras tanto cambió el viaje')
    def _():
        pg = nueva(b); viaje1(pg); ir(pg, 'home'); pg.click('[data-go=smart]'); pg.wait_for_timeout(350); wz_seguir(pg); pg.uncheck('.w_day[value="2"]')
        ir(pg, 'map'); pg.evaluate("App.pickDay('r-coliseo', 0)"); pg.wait_for_timeout(400); ir(pg, 'home'); es(pg, 'wz2', 'G1: vuelve al paso 2'); t = txt(pg, '.wday[data-k="0"]'); chk('1 visita' in t and not pg.is_checked('.w_day[value="2"]'), 'G2: el día 1 muestra la visita que se sumó en el Mapa y el día 3 sigue desmarcado', t)
        # preferencias cambiadas en Perfil mientras el paso 1 esperaba: valen las guardadas
        flecha(pg); es(pg, 'wz1', 'G3: paso 1'); pg.evaluate("document.querySelector('input[name=int_parque][value=\"0\"]').click()"); ir(pg, 'settings')
        pg.evaluate("App.editTripPrefs()"); pg.wait_for_timeout(300); pg.evaluate("document.querySelector('#modal input[name=int_parque][value=\"5\"]').click()"); pg.evaluate("App.savePrefs()"); pg.wait_for_timeout(300)
        ir(pg, 'home'); es(pg, 'wz1', 'G4: vuelve al paso 1'); chk(pg.evaluate("document.querySelector('input[name=int_parque]:checked').value") == '5', 'G5: si las preferencias se guardaron en otro lado, se ven esas', pg.evaluate("document.querySelector('input[name=int_parque]:checked').value"))
        # la moneda
        wz_seguir(pg); wz_seguir(pg); wz_tope(pg, 50); eur = txt(pg, '#capbtn'); ir(pg, 'settings'); pg.evaluate("App.setCur('EUR')"); pg.wait_for_timeout(300); ir(pg, 'home'); otra = txt(pg, '#capbtn'); n = float(otra.split()[-1].replace(',', '.')); chk('US$' in eur and '€' in otra and 30 < n < 49.9, 'G6: el tope diario pasa a la moneda nueva con su valor (no quedan «50» de otra moneda)', [eur, otra])
        # los viajeros: el tope por persona queda igual (es lo que se eligió), no el total
        antes = txt(pg, '#capbtn'); ir(pg, 'settings'); pg.evaluate("App.budget()"); pg.wait_for_timeout(250); pg.evaluate("App.bPeople(1)"); pg.wait_for_timeout(200); pg.evaluate("App.bPeople(1)"); pg.evaluate("App.close()"); pg.wait_for_timeout(200); ir(pg, 'home'); chk(txt(pg, '#capbtn') == antes and S(pg)['budget']['people'] > 1, 'G7: con más viajeros, el tope por persona es el mismo', [antes, txt(pg, '#capbtn'), S(pg)['budget']['people']])
        pg.context.close()
        # «Hasta las…» quitado en «Mi viaje», y una visita sumada al día que estaba abierto
        pg = nueva(b); viaje1(pg, extra={'limits': {'L:0': 1080}}, assign=[{'uid': 'u1', 'id': 'r-coliseo', 'day': 0}]); wz_abrir(pg, 2); pg.check('.w_day[value="0"]'); pg.wait_for_timeout(100); t = txt(pg, '.wday[data-k="0"]'); chk('18:00' in t, 'G8: (preparación) el día 1 tenía que terminar antes de las 18:00', t)
        wz_dia_abrir(pg, 1); ir(pg, 'trip'); pg.evaluate("App.clearLimit(0)"); pg.evaluate("App.pickDay('r-trevi', 1)"); pg.wait_for_timeout(400); ir(pg, 'home'); es(pg, 'wz2', 'G9: vuelve al paso 2'); chk(hay(pg, '#wdx_1'), 'G9: con el día 2, que estaba abierto'); m = pg.evaluate("(document.querySelector('.wz .wmode button.on') || {dataset: {}}).dataset.m || null"); chk(m == 'fill', 'G10: ahora tiene una visita suya: propone «Completar», no rehacer el día', [m, txt(pg, '.wzbody')[:200]])
        t = txt(pg, '.wday[data-k="0"]'); chk('18:00' not in t, 'G11: y el día 1 ya no muestra el límite que se quitó en «Mi viaje»', t)
        pg.context.close()
        # cambiaron las ciudades
        pg = nueva(b); dos(pg); ir(pg, 'home'); pg.evaluate("App.wizard()"); pg.wait_for_timeout(350); wz_seguir(pg); pg.wait_for_timeout(420); pg.click('#wznext'); pg.wait_for_timeout(900); pg.click('#trskip'); pg.wait_for_timeout(400); es(pg, 'wz3', 'G12: paso 3 con dos ciudades')
        wz_sub(pg, '#mustbtn', 'pick'); pg.check('.mrow input[value="r-coliseo"]'); pg.wait_for_timeout(100); wz_guardar(pg); chk('Coliseo' in txt(pg, '#mustbtn'), 'G13: el Coliseo es imprescindible')
        ir(pg, 'home'); pg.evaluate("App.tab('dest'); App.legRemove('trip', 'L1')"); pg.wait_for_timeout(300); pg.click('#dlgYes'); pg.wait_for_timeout(700); ir(pg, 'home'); pg.evaluate("App.wizard()"); pg.wait_for_timeout(400); s = P(pg); chk(s['p'] in ('wz3', 'wz2'), 'G14: con Roma quitada del viaje, el asistente sigue', s); chk('Coliseo' not in txt(pg, '.wzbody'), 'G15: y el Coliseo ya no figura', txt(pg, '.wzbody')[:200])
        # otro viaje
        ir(pg, 'home'); pg.evaluate("App.newTrip()"); pg.wait_for_timeout(300); pick_city(pg, 'Madrid', 'España'); pg.wait_for_timeout(250); fechas(pg, 20, 22); pg.click('text=Continuar a la planificación'); pg.wait_for_timeout(1100); chk('Seguí donde la dejaste' not in txt(pg, '#pbody'), 'G16: en un viaje recién creado no hay nada para seguir'); pg.click('[data-go=smart]'); pg.wait_for_timeout(400); es(pg, 'wz1', 'G17: «Planificación inteligente» de otro viaje empieza de nuevo')
        pg.context.close()

    @sec('H · Armando el recorrido, y los avisos')
    def _():
        pg = nueva(b); viaje1(pg); wz_abrir(pg, 2, ms=3500); pg.evaluate("document.querySelectorAll('.w_day:checked').forEach(x => x.click())"); pg.wait_for_timeout(100)
        pg.evaluate("App.wzDayOn(0, true)"); wz_hora(pg, '#wg_from', '05:10'); pg.wait_for_timeout(420); pg.click('#wznext'); pg.wait_for_timeout(350)
        c = pg.evaluate("(() => { const t = document.querySelector('#toast'), a = t.getBoundingClientRect(), b = document.querySelector('.wzfoot .btn').getBoundingClientRect(); return [t.classList.contains('show'), a.bottom, b.top, t.innerText]; })()"); chk(c[0] and c[1] <= c[2] + 1, 'H1: un aviso se ve arriba del botón, sin taparlo', c)
        wz_hora(pg, '#wg_from', '09:30'); wz_seguir(pg); wz_lanzar(pg); pg.wait_for_selector('#thinking.show'); pg.wait_for_timeout(450); s = P(pg); chk(s['barra'] is False, 'H2: mientras arma el recorrido la barra no está', s)
        pg.wait_for_function("!document.getElementById('thinking')", timeout=120000); pg.wait_for_timeout(1200); s = P(pg); chk(s['tab'] == 'trip', 'H3: y vuelve con el itinerario', s); pg.context.close()

    @sec('I · Computadora')
    def _():
        pg = nueva(b, 1280, 860, mobile=False); vacia(pg); pg.click('.hero [data-go=define]'); pg.wait_for_timeout(350); s = P(pg); chk(s['p'] == 'paises' and s['equis'] and not s['flecha'] and not s['barra'] and s['izq'] > 100, 'I1: la ventana de siempre, con la ✕, sin flecha ni barra', s)
        chk(pg.evaluate("document.querySelector('#modal').getAttribute('aria-modal')") == 'true', 'I2: y es una ventana para los lectores de pantalla')
        pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(250); fechas(pg, 5, 8); pg.click('#modal .mclose'); pg.wait_for_timeout(300); chk(txt(pg, '.startgo b') == 'Crear viaje' and not hay(pg, '#empezar'), 'I3: al cerrar, la portada es la de siempre'); pg.click('.startgo'); pg.wait_for_timeout(300); es(pg, 'paises', 'I4: «Crear viaje» empieza de cero, como hasta ahora'); pg.click('#modal .mclose')
        viaje1(pg); pg.evaluate("App.tab('trip'); App.wizard()"); pg.wait_for_timeout(400); s = P(pg); chk(s['p'] == 'wz1' and s['equis'] and s['flecha'] and not s['barra'] and s['abajo'] == s['alto'], 'I5: el asistente a toda la pantalla, con flecha y ✕', s)
        pg.click('.wzx'); pg.wait_for_timeout(300); chk(pg.evaluate("document.querySelector('.tabs button.active').dataset.tab") == 'trip', 'I6: y al cerrarlo se sigue en «Mi viaje»'); pg.context.close()

    @sec('J · Medidas')
    def _():
        for W, H in ((320, 568), (360, 740), (375, 667), (390, 664), (430, 932), (768, 1024), (844, 390)):
            tag = f'{W}×{H}'; pg = nueva(b, W, H); vacia(pg); malas = []
            def mira(nom, boton=None):
                r, s = ficha(pg)
                if not r or not sin_desborde(pg): malas.append([nom, s])
                if boton:
                    c = pg.evaluate("s => { const l = [...document.querySelectorAll(s)], e = l[l.length - 1]; if (!e) return null; const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return [r.top, r.bottom, e.contains(h)]; }", boton)
                    if not c or not c[2]: malas.append([nom, 'botón tapado', c])
            crear(pg); mira('países'); pg.click('#pk_all [data-country="Italia"]'); pg.wait_for_timeout(200); mira('ciudades'); pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(250); mira('fechas', '.calfoot .btn'); fechas(pg, 5, 7); mira('revisá', '.calfoot .btn')
            pg.click('.rvadd'); pg.wait_for_timeout(200); pick_city(pg, 'Florencia', 'Italia'); pg.wait_for_timeout(200); mira('fechas de la segunda', '.calfoot .btn'); fechas(pg, 8, 10); mira('revisá dos', '.calfoot .btn'); pg.click('text=Continuar a la planificación'); pg.wait_for_timeout(900)
            pg.click('[data-go=smart]'); pg.wait_for_timeout(350); mira('paso 1', '#wznext'); wz_seguir(pg); mira('paso 2', '#wznext'); pg.wait_for_timeout(420); pg.click('#wznext'); pg.wait_for_timeout(950); mira('traslado', '#trgo'); mira('traslado omitir', '#trskip')
            pg.click('#trskip'); pg.wait_for_timeout(450); mira('paso 3', '#wgo'); chk(not malas, f'J {tag}: todas las pantallas terminan donde empieza la barra, sin desborde y con su botón a la vista', malas); pg.context.close()
        # un iPhone de verdad: la franja de arriba y la rayita de abajo también ocupan lugar
        pg = nueva(b); pg.context.new_cdp_session(pg).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': 47, 'topMax': 47, 'bottom': 34, 'bottomMax': 34}}); dos(pg); ir(pg, 'home'); pg.click('[data-go=smart]'); pg.wait_for_timeout(350); wz_seguir(pg); pg.wait_for_timeout(420); pg.click('#wznext'); pg.wait_for_timeout(950)
        r, s = ficha(pg); c = pg.evaluate("(() => { const b = document.querySelector('.wzbody'), f = document.querySelector('.trskipnote').getBoundingClientRect(), n = document.querySelector('.bnav').getBoundingClientRect(), h = document.querySelector('.wzhead .wzback').getBoundingClientRect(); return [b.scrollHeight, b.clientHeight, Math.round(n.top - f.bottom), n.height, h.top]; })()")
        chk(r and c[3] == 100 and c[4] >= 47, 'J iPhone 390×844 con la franja de arriba (47) y la rayita (34): la flecha queda debajo de la franja y la barra deja lugar a la rayita', [s, c]); chk(c[0] <= c[1] + 1 and 4 <= c[2] <= 14, 'J iPhone: el traslado entra entero, sin deslizar, y el pie no deja un hueco doble', c)
        pg.evaluate("App.tab('home', true)"); pg.wait_for_timeout(200); pg.evaluate("App.newTrip()"); pg.wait_for_timeout(300); pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(250); r, s = ficha(pg); c = pg.evaluate("(() => { const a = document.querySelector('.pkback').getBoundingClientRect(), f = document.querySelector('#modal .calfoot .btn').getBoundingClientRect(), n = document.querySelector('.bnav').getBoundingClientRect(); return [a.top, n.top - f.bottom]; })()"); chk(r and c[0] >= 47 and 8 <= c[1] <= 20, 'J iPhone: en las fechas también', [s, c]); pg.context.close()
        # a 900 px todavía hay barra; a 901 ya es la computadora
        pg = nueva(b, 900, 800, mobile=False); vacia(pg); crear(pg); r, s = ficha(pg); chk(r, 'J 900: con barra, la pantalla ocupa todo el ancho', s); girar(pg, 901, 800); s = P(pg); chk(s['equis'] and not s['flecha'] and not s['barra'] and s['izq'] > 50, 'J 901: ventana centrada, como en la computadora', s); pg.context.close()

    @sec('K · Las mismas pantallas fuera de crear un viaje')
    def _():
        pg = nueva(b); vacia(pg); ir(pg, 'map'); pg.click('.maphead .citybtn') if hay(pg, '.maphead .citybtn') else pg.evaluate("App.cityMenu()"); pg.wait_for_timeout(350); s = P(pg); chk(s['p'] == 'paises' and s['barra'] and s['tab'] == 'map' and s['flecha'] and not s['equis'], 'K1: explorar desde el Mapa: con la barra y «Mapa» prendido', s)
        pg.click('#pk_all [data-country="Italia"]'); pg.wait_for_timeout(200); flecha(pg); es(pg, 'paises', 'K2: la flecha vuelve a los países'); flecha(pg); s = P(pg); chk(s['p'] is None and s['tab'] == 'map', 'K3: y al Mapa', s)
        pg.evaluate("App.cityMenu()"); pg.wait_for_timeout(250); ir(pg, 'home'); s = P(pg); chk(s['p'] is None and s['tab'] == 'home' and txt(pg, '.startgo b') == 'Crear viaje', 'K4: desde ahí, «Inicio» lleva a la portada', s); ir(pg, 'map'); ir(pg, 'home'); chk(P(pg)['p'] is None, 'K5: explorar no deja nada pendiente')
        # «Ver … como destino» con un viaje a medio armar: la ciudad se suma a ese viaje
        roma(pg); ir(pg, 'map'); pg.evaluate("App.destino('florencia')"); pg.wait_for_timeout(400); es(pg, 'fechas', 'K6: «Ver Florencia como destino» abre sus fechas'); fechas(pg, 9, 11); t = txt(pg, '.rv'); chk('Roma' in t and 'Florencia' in t, 'K7: y se suma al viaje a medio armar (no lo borra)', t)
        dos(pg); pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(350); pg.evaluate("App.legAdd('trip')"); pg.wait_for_timeout(300); s = P(pg); chk(s['barra'] and s['flecha'] and not s['equis'] and s['p'] == 'pais:Italia', 'K8: sumar una ciudad a un viaje ya creado: con la barra y la flecha', s); flecha(pg); s = P(pg); chk(s['p'] is None and s['seccion'] in ('scr-home,scr-dest', 'scr-dest,scr-home', 'scr-home'), 'K9: la flecha vuelve a «Ciudades, fechas y alojamiento»', s)
        pg.evaluate("App.legDates('trip', 'L1')"); pg.wait_for_timeout(300); s = P(pg); chk(s['barra'] and s['p'] == 'fechas', 'K10: cambiar fechas desde ahí: con la barra', s); ir(pg, 'map'); s = P(pg); chk(s['p'] is None and s['tab'] == 'map', 'K11: tocar otra sección la cierra y va', s); ir(pg, 'home'); chk(P(pg)['p'] is None, 'K12: y no deja nada pendiente')
        pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(300); pg.click('.trcard .btn'); pg.wait_for_timeout(350); s = P(pg); chk(s['p'] == 'traslado-destinos' and s['barra'] and s['abajo'] == s['arribaBarra'], 'K13: el traslado desde «Destinos» también tiene la barra', s); flecha(pg); chk(P(pg)['p'] is None, 'K14: y su flecha de siempre')
        # las ventanas comunes siguen siendo ventanas: con ✕ y la barra detrás
        pg.evaluate("App.open('r-coliseo')"); pg.wait_for_timeout(400); s = P(pg); chk(s['p'] == 'ventana' and s['equis'] and not s['barra'] and pg.evaluate("document.querySelector('#modal').getAttribute('aria-modal')") == 'true', 'K15: la ficha de un lugar sigue siendo una ventana con ✕', s); pg.click('#modal .mclose'); pg.wait_for_timeout(250); s = P(pg); chk(s['barra'], 'K16: al cerrarla la barra está libre', s)
        pg.context.close()

    def senalar(pg, pierna='L1'):   # asistente, paso 2 → Alojamiento → «Señalar en el mapa»
        wz_sub(pg, '#wzhotel', 'hotel')
        if pg.locator(f'.wz [data-leg="{pierna}"]').count(): pg.click(f'.wz [data-leg="{pierna}"]'); pg.wait_for_timeout(150)
        pg.click('#wzhmap'); pg.wait_for_timeout(450)
    def al_paso2(pg): ir(pg, 'home'); pg.click('[data-go=smart]'); pg.wait_for_timeout(350); wz_seguir(pg)

    @sec('L · Secuencias raras (revisión independiente)')
    def _():
        pg = nueva(b); dos(pg); al_paso2(pg); wz_hora(pg, '#wg_from', '11:15'); senalar(pg); pg.click('.maphead .citybtn'); pg.wait_for_timeout(300); pg.click('text=Empezar un viaje nuevo'); pg.wait_for_timeout(400); pick_city(pg, 'Madrid', 'España'); pg.wait_for_timeout(250); fechas(pg, 20, 22); pg.click('text=Continuar a la planificación'); pg.wait_for_timeout(1100)
        ir(pg, 'map'); s = P(pg); chk(s['tab'] == 'map' and not hay(pg, '#banner .banner'), 'L1: empezado otro viaje mientras se señalaba el alojamiento, «Mapa» responde y ya no se está señalando', s)
        ir(pg, 'tickets'); ir(pg, 'home'); s = P(pg); chk(s['p'] is None and s['tab'] == 'home', 'L2: y «Inicio» no abre el asistente del viaje anterior', s); pg.context.close()
        pg = nueva(b); dos(pg); al_paso2(pg); senalar(pg); pg.click('.maphead .citybtn'); pg.wait_for_timeout(300); pg.click('text=Agregar otra ciudad'); pg.wait_for_timeout(300); pick_city(pg, 'Venecia', 'Italia'); pg.wait_for_timeout(250); fechas(pg, 11, 13); pg.wait_for_timeout(900); ir(pg, 'map'); s = P(pg); chk(s['tab'] == 'map', 'L3: sumada una ciudad mientras se señalaba, «Mapa» responde al primer toque', s); pg.context.close()
        pg = nueva(b); dos(pg); al_paso2(pg); pg.uncheck('.w_day[value="1"]'); wz_hora(pg, '#wg_from', '10:15'); senalar(pg, 'L2'); pg.click('.mapacts .go'); pg.wait_for_timeout(500); es(pg, 'wz2', 'L4: «Planificar», mientras se señala el alojamiento, vuelve al paso 2'); chk(pg.locator('#wg_from').count() and not pg.is_checked('.w_day[value="1"]') and pg.input_value('#wg_from') == '10:15', 'L5: con lo elegido (antes empezaba de nuevo)'); chk(S(pg)['trip']['city'] == 'roma', 'L6: y la ciudad activa vuelve a ser la de antes de señalar', S(pg)['trip']['city'])
        senalar(pg, 'L2'); ir(pg, 'map'); chk(hay(pg, '#banner .banner'), 'L7: tocar «Mapa» mientras se señala no corta el modo'); pg.evaluate("App.sheet(true)"); pg.wait_for_timeout(300); ir(pg, 'map'); chk(pg.evaluate("!document.querySelector('.app').classList.contains('sheet')") and hay(pg, '#banner .banner'), 'L8: y cierra la lista de Explorar, si estaba abierta'); ir(pg, 'home'); chk(S(pg)['trip']['city'] == 'roma' and P(pg)['p'] == 'wz2', 'L9: con «Inicio» también vuelve la ciudad de antes', [S(pg)['trip']['city'], P(pg)['p']]); pg.context.close()
        # girar una tableta: de 820 a 1180 px de ancho
        pg = nueva(b, 820, 1180); vacia(pg); roma(pg); ir(pg, 'home'); girar(pg, 1180, 820); pg.click('.startgo'); pg.wait_for_timeout(350); s = P(pg); chk(s['p'] == 'revisa' and 'Roma' in txt(pg, '.rv'), 'L10: girar la tableta no borra el viaje a medio armar: «Seguir con tu viaje» sigue', s)
        chk(pg.evaluate("document.querySelector('#modal').getAttribute('aria-modal')") == 'true', 'L11: acostada es una ventana, como en la computadora'); girar(pg, 820, 1180); r, s = ficha(pg); chk(r and pg.evaluate("document.querySelector('#modal').getAttribute('aria-modal')") == 'false', 'L12: y al enderezarla vuelve la barra', s); pg.context.close()
        # «Continuar» mientras bajan los lugares, y salir con la flecha
        pg = nueva(b); vacia(pg); crear(pg); pick_city(pg, 'Budapest', 'Hungría'); pg.wait_for_timeout(250); fechas(pg, 5, 8); pend = []; pg.route(lambda u: '/ciudades/budapest' in u, lambda r: pend.append(r)); pg.evaluate("App.startTrip(); 0"); pg.wait_for_timeout(400); flecha(pg); ir(pg, 'tickets'); [r.continue_() for r in pend]; pg.wait_for_timeout(1500); s = P(pg); chk(len(pend) > 0 and s['tab'] == 'tickets' and not S(pg).get('onboarded'), 'L13: si se sale con la flecha mientras bajan los lugares, el viaje no se crea solo', [len(pend), s, S(pg).get('onboarded')]); ir(pg, 'home'); chk(txt(pg, '.startgo b') == 'Seguir con tu viaje', 'L14: y queda para seguirlo'); pg.context.close()
        # un enlace compartido que llega con una pantalla abierta
        pg = nueva(b); setup(pg, 'madrid', extra={'trip': {'city': 'madrid', 'legs': [leg('X', 'madrid', iso(20), iso(22))]}, 'assign': [{'uid': 'x1', 'id': 'm-prado', 'day': 0}]}); pg.evaluate("App.share()"); pg.wait_for_timeout(300); pg.evaluate("App.shLink()"); pg.wait_for_timeout(700); h = pg.evaluate("(document.querySelector('#shUrl') || {}).value || ''").split('#', 1)[1]; pg.context.close()
        llega = lambda pg: (pg.evaluate("h => { location.hash = h; }", h), pg.wait_for_timeout(1400), pg.evaluate("App.shClose()"), pg.wait_for_timeout(300))
        pg = nueva(b); vacia(pg); roma(pg); llega(pg); chk(txt(pg, '.startgo b') == 'Seguir con tu viaje', 'L15: un enlace abierto encima de «Revisá tu viaje»: al cerrarlo, la portada ofrece seguir', txt(pg, '.startgo')); pg.context.close()
        pg = nueva(b); viaje1(pg); al_paso2(pg); pg.uncheck('.w_day[value="1"]'); llega(pg); pg.click('[data-go=smart]'); pg.wait_for_timeout(400); es(pg, 'wz2', 'L16: encima del asistente: se puede seguir donde estaba'); chk(not pg.is_checked('.w_day[value="1"]'), 'L17: con lo elegido')
        pg.click('#wzdates'); pg.wait_for_timeout(300); llega(pg); pg.evaluate("App.newTrip()"); pg.wait_for_timeout(300); pick_city(pg, 'Florencia', 'Italia'); pg.wait_for_timeout(250); ir(pg, 'home'); chk('Florencia · sin fechas todavía' in txt(pg, '#borrador'), 'L18: encima del calendario del asistente: el viaje nuevo que se empieza después queda a medio armar como cualquiera', txt(pg, '#borrador')); pg.context.close()
        # lo escrito en el buscador de alojamiento, y las preferencias sin guardar si solo cambiaron las fechas
        pg = nueva(b); viaje1(pg); al_paso2(pg); wz_sub(pg, '#wzhotel', 'hotel'); pg.fill('#hq', 'Via Cavour 15'); ir(pg, 'tickets'); ir(pg, 'home'); chk(P(pg)['p'] == 'wz2:hotel' and pg.input_value('#hq') == 'Via Cavour 15', 'L19: lo escrito en el buscador de alojamiento sigue ahí', P(pg)['p']); pg.context.close()
        pg = nueva(b); dos(pg); ir(pg, 'home'); pg.click('[data-go=smart]'); pg.wait_for_timeout(350); pg.evaluate("document.querySelector('input[name=int_museo][value=\"1\"]').click()"); ir(pg, 'map'); pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(300); pg.evaluate("App.legDates('trip', 'L2')"); pg.wait_for_timeout(300); fechas(pg, 9, 12); pg.wait_for_timeout(900)
        if P(pg)['p'] is None: pg.evaluate("App.wizard()"); pg.wait_for_timeout(400)
        chk(P(pg)['p'] == 'wz1' and pg.evaluate("document.querySelector('input[name=int_museo]:checked').value") == '1' and S(pg)['trip']['legs'][1]['end'] == iso(12), 'L20: cambiar las fechas no borra las preferencias que se estaban eligiendo', [P(pg)['p'], S(pg)['trip']['legs']]); pg.context.close()
        # el fondo no se alcanza con el teclado ni con el lector de pantalla; la barra, sí
        pg = nueva(b); vacia(pg); crear(pg); fondo = "(() => { const e = document.querySelector('.startgo'); e.focus(); return [document.activeElement === e, !!document.querySelector('.bnav').closest('[inert]')]; })()"; c = pg.evaluate(fondo); chk(c == [False, False], 'L21: el botón tapado de la portada no recibe el foco; la barra sigue libre', c); flecha(pg); c = pg.evaluate(fondo); chk(c == [True, False], 'L22: al volver a la portada, sí', c); pg.context.close()
        # segunda ronda de la revisión
        pg = nueva(b); viaje1(pg); pg.evaluate("App.newTrip()"); pg.wait_for_timeout(300); pick_city(pg, 'Florencia', 'Italia'); pg.wait_for_timeout(250); fechas(pg, 12, 14); pg.evaluate("window.__sí = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('x', 'QuotaExceededError'); }; 0"); pg.click('text=Continuar a la planificación'); pg.wait_for_timeout(1000)
        chk('No hay espacio' in txt(pg, '#toast') and 'Florencia' in txt(pg, '#borrador'), 'L24: si no hay espacio para guardar el viaje nuevo, se avisa y queda a medio armar en Inicio', [txt(pg, '#toast'), txt(pg, '#borrador')]); pg.evaluate("Storage.prototype.setItem = window.__sí; 0"); pg.click('#borrador .btn') if hay(pg, '#borrador') else None; pg.wait_for_timeout(300); pg.click('text=Continuar a la planificación') if P(pg)['p'] == 'revisa' else None; pg.wait_for_timeout(1000); chk(S(pg)['trip']['legs'][0]['city'] == 'florencia', 'L25: y con lugar libre se crea desde ahí', S(pg)['trip']['legs']); pg.context.close()
        pg = nueva(b, 820, 1180); vacia(pg); crear(pg); pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(250); ir(pg, 'home'); girar(pg, 1180, 820); pg.click('.startgo'); pg.wait_for_timeout(300); pg.evaluate("App.close()"); pg.wait_for_timeout(250); pg.click('.startgo'); pg.wait_for_timeout(350); s = P(pg); chk(s['p'] == 'fechas' and 'Roma' in txt(pg, '#modal'), 'L26: tableta acostada: cerrar las fechas y volver a «Seguir con tu viaje» abre las fechas de Roma', s); pg.context.close()
        pg = nueva(b); vacia(pg); pg.add_init_script("MediaQueryList.prototype.addEventListener = undefined"); pg.reload(); pg.wait_for_timeout(1300); chk(hay(pg, '.startgo'), 'L27: la app arranca en un navegador sin avisos de cambio de ancho (Safari viejo)'); pg.context.close()
        pg = nueva(b); vacia(pg); roma(pg); ir(pg, 'home'); pg.click('#empezar'); pg.wait_for_timeout(300); c = pg.evaluate("document.activeElement.id"); chk(c == 'dlgNo', 'L28: en la pregunta de descartar, el foco queda en «Cancelar»', c); pg.context.close()
        pg = nueva(b); vacia(pg); crear(pg); pick_city(pg, 'Budapest', 'Hungría'); pg.wait_for_timeout(250); fechas(pg, 5, 8); pend = []; bud = lambda u: '/ciudades/budapest' in u; pg.route(bud, lambda r: pend.append(r)); pg.evaluate("App.startTrip(); 0"); pg.wait_for_timeout(400); flecha(pg); [r.abort() for r in pend]; pg.wait_for_timeout(1200); pg.unroute(bud); n = len(ERR); chk('No pude bajar' in txt(pg, '#dlg'), 'L29: si la descarga falla después de salir, se avisa', txt(pg, '#dlg')); pg.click('#dlgYes'); pg.wait_for_timeout(1800); s = S(pg); chk(s.get('onboarded') and s['trip']['legs'][0]['city'] == 'budapest', 'L30: y «Reintentar» sigue desde «Revisá tu viaje» y crea el viaje', [P(pg), s.get('trip')]); pg.context.close()
        # un iPad acostado (1180 px): el pie del asistente queda como estaba
        pg = nueva(b, 1180, 820); pg.context.new_cdp_session(pg).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'bottom': 20, 'bottomMax': 20}}); viaje1(pg); pg.evaluate("App.wizard()"); pg.wait_for_timeout(400); c = pg.evaluate("innerHeight - document.querySelector('#wznext').getBoundingClientRect().bottom"); chk(c == 18, 'L23: iPad acostado (más de 900 px): el pie del asistente mide lo mismo que en la v58.69', c); pg.context.close()
    b.close()
malos = [e for l in ERR for e in l]
chk(not malos, 'sin errores de página', malos[:3])
print('PAGEERR total:', len(malos))
