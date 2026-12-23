# tiempo-maximo: 900
# v58.47 · Mapa: «Solo mi viaje» / «Ver otros lugares» (pedido de Franco, 23/12/2026, con captura) y sin «Tus entradas» entre los botones de abajo del mapa.
import sys; sys.path.insert(0, '/tmp/h8')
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
ASG = [{'uid': 'a1', 'id': 'r-coliseo', 'day': 0}, {'uid': 'a2', 'id': 'r-foro', 'day': 0}, {'uid': 'a3', 'id': 'r-panteon', 'day': 1}]
VIS = "[...document.querySelectorAll('#map .mk')].filter(e => getComputedStyle(e).display !== 'none')"
def grises(pg): return pg.evaluate(VIS + ".filter(e => e.classList.contains('idle')).length")
def propios(pg): return pg.evaluate(VIS + ".filter(e => !e.classList.contains('idle')).length")
def boton(pg): return pg.evaluate("(() => { const e = document.querySelector('.onlybtn'); return e && e.getClientRects().length ? e.innerText.trim() : null; })()")
def tocar(pg): pg.click('.onlybtn'); pg.wait_for_timeout(350)
def mapa(pg): pg.evaluate("App.tab('map')"); pg.wait_for_timeout(500)
def guardado(pg): return pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4')).onlyTrip")

with sync_playwright() as p:
    b = browser(p)
    for W, H, mobile in ((390, 844, True), (320, 640, True), (1280, 800, False), (1000, 760, False)):
        @sec(f'{W}')
        def _():
            pg, errs = mk(b, W, H, mobile); t = f'{W}'
            setup(pg, 'roma', '2027-01-19', '2027-01-21', ASG); mapa(pg)
            n = grises(pg)
            chk(boton(pg) == 'Solo mi viaje' and n > 5 and propios(pg) == 3, f'{t}: de entrada se ve todo y el botón ofrece «Solo mi viaje»', (boton(pg), n, propios(pg)))
            geo = pg.evaluate("""(() => { const q = s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
              return {o: q('.onlybtn'), f: q('.fbtn'), d: q('#daybar .dpick'), m: q('.mapwrap')}; })()""")
            pisa = lambda a, c: a[0] < c[2] and c[0] < a[2] and a[1] < c[3] and c[1] < a[3]
            chk(not pisa(geo['o'], geo['f']) and not pisa(geo['o'], geo['d']) and geo['o'][0] >= geo['m'][0] and geo['o'][2] <= geo['m'][2], f'{t}: el botón entra en el mapa y no pisa Filtros ni el selector de días', geo)
            if mobile:
                chk(abs(geo['o'][1] - geo['f'][1]) < 2 and geo['m'][2] - geo['o'][2] < 14, f'{t}: …va a la derecha, en el renglón de Filtros', geo)
                bs = pg.evaluate("[...document.querySelectorAll('.mapacts button')].map(e => e.innerText.trim())")
                chk(bs == ['Explorar', 'Planificar'], f'{t}: abajo del mapa quedan Explorar y Planificar (sin «Tus entradas»)', bs)
            tocar(pg)
            chk(grises(pg) == 0 and propios(pg) == 3 and boton(pg) == 'Ver otros lugares', f'{t}: al tocarlo quedan solo los 3 lugares del viaje y ofrece «Ver otros lugares»', (grises(pg), propios(pg), boton(pg)))
            g2 = pg.evaluate("(() => { const a = document.querySelector('.onlybtn').getBoundingClientRect(), f = document.querySelector('.fbtn').getBoundingClientRect(), m = document.querySelector('.mapwrap').getBoundingClientRect(); return [a.left, f.right, a.right, m.right, a.top, f.bottom]; })()")
            chk((g2[0] >= g2[1] or g2[4] >= g2[5]) and g2[2] <= g2[3], f'{t}: …y con el texto más largo también entra', g2)
            chk(guardado(pg) is True, f'{t}: la elección se guarda')
            pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1000); mapa(pg)
            chk(grises(pg) == 0 and boton(pg) == 'Ver otros lugares', f'{t}: al recargar sigue igual')
            tocar(pg)
            chk(grises(pg) == n and boton(pg) == 'Solo mi viaje', f'{t}: «Ver otros lugares» los trae de vuelta', (grises(pg), n))
            chk(not errs, f'{t}: sin errores', errs)
            pg.context.close()

    @sec('casos')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-19', '2027-01-21', ASG, extra={'onlyTrip': True}); mapa(pg)
        chk(grises(pg) == 0, 'casos: arranca viendo solo el viaje')
        pg.evaluate("App.view(0)"); pg.wait_for_timeout(500)
        chk(grises(pg) == 0 and boton(pg) == 'Ver otros lugares', 'casos: en un día suelto tampoco hay lugares grises')
        pg.evaluate("App.view('all')"); pg.wait_for_timeout(400)
        pg.evaluate("App.walkFrom('r-coliseo')"); pg.wait_for_timeout(500)
        chk(grises(pg) > 5, 'casos: al elegir el destino de un paseo propio se ven todos (hay que poder tocarlos)', grises(pg))
        pg.evaluate("App.cancelModes()"); pg.wait_for_timeout(500); mapa(pg)
        chk(grises(pg) == 0, 'casos: …y al cancelar vuelve a quedar solo el viaje', grises(pg))
        pg.evaluate("App.filter('restaurante')"); pg.wait_for_timeout(400)
        chk(grises(pg) > 5 and boton(pg) == 'Solo mi viaje', 'casos: prender un filtro vuelve a mostrar los otros lugares (si no, parecería que no hace nada)', (grises(pg), boton(pg)))
        tocar(pg); pg.evaluate("App.filter('restaurante')"); pg.wait_for_timeout(400)
        chk(grises(pg) == 0, 'casos: apagar un filtro no cambia la vista')
        pg.evaluate("App.filterAll(true)"); pg.wait_for_timeout(400)
        chk(grises(pg) > 5, 'casos: «Marcar todos» también los trae')
        tocar(pg)
        chk(grises(pg) == 0, 'casos: con todos los filtros prendidos (paseos incluidos), solo el viaje')
        chk(not errs, 'casos: sin errores', errs)
        pg.context.close()

    @sec('paseo propio')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-19', '2027-01-21', ASG, extra={'onlyTrip': True}); mapa(pg)
        pg.evaluate("App.walkFrom('r-coliseo')"); pg.wait_for_timeout(500)
        chk(boton(pg) is None, 'paseo propio: mientras se elige el destino no hay botón', boton(pg))
        pg.evaluate("[...document.querySelectorAll('#map .mk.idle')].find(e => e.title.includes('Trevi')).click()"); pg.wait_for_timeout(500)
        chk(pg.evaluate("document.querySelector('#modal').classList.contains('open')"), 'paseo propio: tocar un lugar que no está en el viaje abre el paseo nuevo')
        pg.evaluate("App.close()"); pg.wait_for_timeout(500); mapa(pg)
        chk(grises(pg) == 0 and boton(pg) == 'Ver otros lugares', 'paseo propio: al terminar vuelve a quedar solo el viaje', (grises(pg), boton(pg)))
        chk(not errs, 'paseo propio: sin errores', errs)
        pg.context.close()
    @sec('Explorar')
    def _():
        pg, errs = mk(b, 1280, 800, False)
        setup(pg, 'roma', '2027-01-19', '2027-01-21', ASG); mapa(pg)
        pg.evaluate("[...document.querySelectorAll('#map .mk.idle')].find(e => e.title.includes('Trevi')).click()"); pg.wait_for_timeout(500); pg.evaluate("App.close()"); pg.wait_for_timeout(400)
        chk(pg.locator('#map .mk.idle.sel').count() == 1, 'Explorar: (control) quedó marcado un lugar que no está en el viaje')
        tocar(pg)
        chk(grises(pg) == 0, 'Explorar: «Solo mi viaje» también esconde el que estaba marcado', grises(pg))
        tocar(pg); pg.evaluate("App.filter('restaurante')"); tocar(pg)
        SW = '#pbody .switch input[onchange*=restaurante]'
        chk(not pg.is_checked(SW), 'Explorar: con «Solo mi viaje», «Ver en el mapa» de restaurantes figura apagado (en el mapa no se ven)')
        pg.click('#pbody .switch:has(input[onchange*=restaurante])'); pg.wait_for_timeout(400)
        chk(pg.is_checked(SW) and grises(pg) > 5 and boton(pg) == 'Solo mi viaje', 'Explorar: …y con un solo toque se prende y aparecen', (grises(pg), boton(pg)))
        tocar(pg); pg.evaluate("App.xf('free')"); pg.wait_for_timeout(400)
        chk(grises(pg) > 0 and boton(pg) == 'Solo mi viaje', 'Explorar: tocar «Gratis» también trae los lugares al mapa', (grises(pg), boton(pg)))
        tocar(pg); pg.evaluate("App.xf('free')"); pg.wait_for_timeout(400)
        chk(grises(pg) == 0, 'Explorar: sacar «Gratis» no cambia la vista', grises(pg))
        pg.evaluate("App.xf('free'); App.xf('fav'); 0"); pg.wait_for_timeout(300); tocar(pg); pg.evaluate("App.xf('free')"); pg.wait_for_timeout(300)
        chk(boton(pg) == 'Ver otros lugares', 'Explorar: con dos fichas puestas, sacar una no apaga «Solo mi viaje»', boton(pg))
        pg.evaluate("App.fav('r-trevi')"); pg.wait_for_timeout(400)
        chk(boton(pg) == 'Ver otros lugares', 'Explorar: …ni tampoco marcar un favorito', boton(pg))
        chk(not errs, 'Explorar: sin errores', errs)
        pg.context.close()
    @sec('varias ciudades')
    def _():
        pg, errs = mk(b, 390)
        legs = [{'id': 'L', 'city': 'roma', 'start': '2027-01-19', 'end': '2027-01-20', 'hotel': None}, {'id': 'M', 'city': 'santiago', 'start': '2027-01-21', 'end': '2027-01-22', 'hotel': None}]
        setup(pg, 'roma', assign=ASG, extra={'onlyTrip': True, 'trip': {'city': 'roma', 'legs': legs}}); mapa(pg)
        chk(grises(pg) == 0, 'varias ciudades: en Roma, solo el viaje')
        pg.evaluate("App.showCity('santiago')"); pg.wait_for_timeout(1500)
        chk(grises(pg) > 5 and boton(pg) is None, 'varias ciudades: Santiago todavía vacía se ve entera y sin botón', (grises(pg), boton(pg)))
        chk(guardado(pg) is not True, 'varias ciudades: …y queda en «ver todo»: al sumar el primer lugar no se esconden los demás de golpe', guardado(pg))
        chk(not errs, 'varias ciudades: sin errores', errs)
        pg.context.close()
        for W in (910, 1000, 1130, 1145, 1200, 1280):
            pg, errs = mk(b, W, 800, False)
            setup(pg, 'santiago', extra={'trip': {'city': 'santiago', 'legs': [dict(legs[1], start='2027-01-19', end='2027-01-20'), dict(legs[0], start='2027-01-21', end='2027-01-22')]}}); mapa(pg)
            ID = pg.evaluate("document.querySelector('.li[data-id]').dataset.id")
            pg.evaluate("i => { const s = JSON.parse(localStorage.getItem('viajes-v4')); s.assign = [{uid: 'z', id: i, day: 0}]; s.onlyTrip = true; localStorage.setItem('viajes-v4', JSON.stringify(s)); }", ID)
            pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300); mapa(pg)
            g = pg.evaluate("['.onlybtn', '#daybar .dpick'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })")
            chk(g[0][2] <= g[1][0] or g[0][1] >= g[1][3], f'{W}: con un nombre de ciudad largo, el botón no pisa el selector de días', g)
            pg.context.close()
    @sec('carteles')
    def _():
        CH = "(() => { const o = document.querySelector('.onlybtn'), c = document.querySelector('#banner .banner'); if (!c) return 'sin cartel'; if (!o) return false; const a = o.getBoundingClientRect(), d = c.getBoundingClientRect(); return a.left < d.right && d.left < a.right && a.top < d.bottom && d.top < a.bottom; })()"
        for W, mobile in ((390, True), (1024, False)):
            pg, errs = mk(b, W, 800, mobile)
            setup(pg, 'roma', '2027-01-19', '2027-01-21', ASG, extra={'onlyTrip': True}); mapa(pg)
            for que, abre in (('tu alojamiento', "App.pickHotel()"), ('un lugar propio', "App.placeNew(); App.plPick()")):
                pg.evaluate(abre); pg.wait_for_timeout(500); r = pg.evaluate(CH)
                chk(r is False, f'{W}: el botón no tapa el cartel para marcar {que}', r)
                pg.evaluate("App.cancelModes(); App.close()"); pg.wait_for_timeout(500); mapa(pg)
                chk(boton(pg) == 'Ver otros lugares' and grises(pg) == 0, f'{W}: …y al cancelar el botón vuelve ({que})', (boton(pg), grises(pg)))
            chk(not errs, f'{W}: carteles sin errores', errs)
            pg.context.close()
    @sec('sin lugares')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-19', '2027-01-21', [], extra={'onlyTrip': True}); mapa(pg)
        chk(grises(pg) > 5 and boton(pg) is None, 'sin lugares en el viaje: no hay botón y el mapa no queda vacío', (grises(pg), boton(pg)))
        pg.context.close()
    @sec('sin viaje')
    def _():
        pg, errs = mk(b, 390)
        pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900); mapa(pg)
        chk(boton(pg) is None and pg.locator('.mapacts button').count() == 2, 'sin viaje: no hay botón; abajo, Explorar y Planificar')
        pg.context.close()
    b.close()
