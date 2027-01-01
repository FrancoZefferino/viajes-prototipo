# tiempo-maximo: 600
# v58.64 · Márgenes del traslado según el medio (decisión de Franco del 29/12/2026).
# Hasta la v58.63 el armado no ponía visitas 3 h antes de la salida ni 2 h después de la llegada, con cualquier medio. Ahora depende del medio cargado:
#   Avión 3 h / 2 h · Barco 2 h / 1 h · Tren y autobús 1 h / 1 h · Auto 30 min / 30 min · Otro 3 h / 2 h
# A. La pantalla del traslado dice las horas que le quedan al armado con el margen de cada medio, y las corrige sola al cambiar de medio.
# B. «Destinos»: la tarjeta del traslado dice las mismas horas; el cartel de «varios destinos» ya no promete 3 h y 2 h para todos.
# C. El asistente (paso 2) muestra «hasta las…» y «desde las…» con el margen del medio.
# D. El armado: en tren, el día de salida se arma hasta 1 h antes y no queda pasado; en avión, hasta 3 h antes, como siempre; en tren no entra menos que en avión.
#    El día dice «1 h antes» / «1 h después» (o lo que toque), no «3 h» y «2 h» fijos.
# E. Si el día queda pasado de la hora del traslado, el aviso nombra el margen de ese medio.
# F. Cambiar el medio de un traslado ya guardado desde «Destinos» corrige la tarjeta y el aviso del día.
# G. Llegando temprano (el margen termina antes de las 09:30) no se promete una hora de arranque que no es: se dice desde cuándo se puede.
# (F y G, y los medios que se sumaron a D, salen de la revisión independiente del 30/12/2026.)
# Para correr una sola sección mientras se trabaja: T82_SOLO=D python3 tests/browser/t82.py
# En todas: sin errores de página.
import sys, json, re, os; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:700]))
SOLO = os.environ.get('T82_SOLO', '')
def sec(nombre):
    def deco(fn):
        if SOLO and nombre[0] not in SOLO: return
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:240])
    return deco

HR = {'lat': 41.9028, 'lng': 12.4964, 'label': 'Hotel Roma'}; HV = {'lat': 45.4408, 'lng': 12.3155, 'label': 'Hotel Venecia'}
def leg(i, c, a, b, h=None): return {'id': i, 'city': c, 'start': a, 'end': b, 'hotel': h}
DOS = [leg('L1', 'roma', '2027-01-19', '2027-01-21', HR), leg('L2', 'venecia', '2027-01-21', '2027-01-23', HV)]   # comparten el 21
SEP = [leg('L1', 'roma', '2027-01-19', '2027-01-21', HR), leg('L2', 'venecia', '2027-01-22', '2027-01-24', HV)]   # cada una en sus días
# medio: (minutos antes de salir, minutos después de llegar), en el orden en que la pantalla ofrece los medios
MARGEN = {'tren': (60, 60), 'avion': (180, 120), 'bus': (60, 60), 'auto': (30, 30), 'barco': (120, 60), 'otro': (180, 120)}
def dur(m): return (f'{m // 60} h' + (f' {m % 60} min' if m % 60 else '')) if m >= 60 else f'{m} min'
def hhmm(m): return f'{m // 60:02d}:{m % 60:02d}'
def mins(s): return int(s[:2]) * 60 + int(s[3:])
def viaje(pg, legs, transfers=None): setup(pg, legs[0]['city'], extra={'trip': {'city': legs[0]['city'], 'legs': legs}, 'transfers': transfers or {}})
def S(pg): return pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")
def tras(tipo, dep, arr, dia): return {'L1>L2': {'type': tipo, 'depT': dep, 'arrT': arr, 'arrDate': dia}}
def medio(pg, tipo): pg.click(f'label.trkind:has(input[name=trType][value="{tipo}"])'); pg.wait_for_timeout(200)
def texto(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return e && e.getClientRects().length ? e.innerText.replace(/\\s+/g, ' ').trim() : ''; }", sel)
def flags(pg, sel='.trflag'): return pg.evaluate("s => [...document.querySelectorAll(s)].map(x => x.innerText.replace(/\\s+/g, ' ').trim())", sel)
def cnt(s):
    c = {}
    for a in s['assign']: c[a['day']] = c.get(a['day'], 0) + 1
    return c
def gen(pg, paseos=False):
    # v58.72: «Paseos a pie» viene prendido. Un paseo muestra la hora de cada tramo y no «Salida», y acá se lee la de cada visita: se arma sin paseos, como
    # se hacía hasta la v58.71, y aparte se arma una vez con ellos (sección D2).
    wz_abrir(pg, 3, ms=4500)
    pg.set_checked('#w_paseos', paseos); pg.wait_for_timeout(150)
    wz_lanzar(pg); pg.wait_for_timeout(600)
def waitplan(pg):
    pg.wait_for_selector('#thinking', state='detached', timeout=120000); pg.wait_for_timeout(800)
    for _ in range(4):
        if pg.evaluate("document.querySelector('#dlgback').classList.contains('open')"): pg.click('#dlgNo' if pg.locator('#dlgNo').count() else '#dlgYes'); pg.wait_for_timeout(500)
    pg.wait_for_timeout(1500)

todos = []
with sync_playwright() as p:
    b = browser(p)

    @sec('A · La pantalla del traslado dice el margen de cada medio y lo corrige al cambiar de medio')
    def _():
        for W, H in ((390, 844), (320, 568)):
            pg, errs = mk(b, W, H); todos.append(errs)
            viaje(pg, DOS)
            wz_abrir(pg, 2, ms=4500); pg.wait_for_timeout(420); pg.click('#wznext'); pg.wait_for_selector('.wz[data-sub="tr"]', timeout=8000); pg.wait_for_timeout(850)
            pg.fill('#trDep', '09:00'); pg.fill('#trArr', '13:00'); pg.wait_for_timeout(250)
            chk(pg.evaluate("document.querySelector('input[name=trType]:checked').value") == 'tren', f'A ({W}): la pantalla abre con «Tren» elegido')
            for i, (tipo, (antes, desp)) in enumerate(MARGEN.items()):
                if i: medio(pg, tipo)      # la primera vuelta mira lo que dice sin tocar el medio (tren); las demás, que cambia solo al elegir otro
                w = texto(pg, '#trWin')
                chk(hhmm(540 - antes) in w and f'({dur(antes)} antes de salir)' in w and f'En Venecia se puede armar desde las {hhmm(780 + desp)} ({dur(desp)} después de llegar)' in w,
                    f'A ({W}): {tipo}, 09:00 → 13:00: Roma hasta las {hhmm(540 - antes)} ({dur(antes)} antes) y Venecia desde las {hhmm(780 + desp)} ({dur(desp)} después)', w)
            medio(pg, 'tren'); w = texto(pg, '#trWin')
            chk('08:00' in w and '3 h antes' not in w and '2 h después' not in w, f'A ({W}): al volver a «Tren» vuelve a decir 1 h: ya no quedan las 3 h y 2 h del avión', w)
            chk(pg.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1"), f'A ({W}): nada se sale de la pantalla')
            # se guarda con el medio elegido y el asistente sigue
            medio(pg, 'auto'); pg.click('#trgo'); pg.wait_for_timeout(900)
            t = (S(pg).get('transfers') or {}).get('L1>L2')
            chk(t and t['type'] == 'auto' and t['depT'] == '09:00' and t['arrT'] == '13:00', f'A ({W}): se guarda en auto', t)
            chk(not errs, f'A ({W}): sin errores de página', errs[:3])
            pg.context.close()

    @sec('B · «Destinos»: la tarjeta dice las horas con el margen del medio')
    def _():
        pg, errs = mk(b, 390, 844); todos.append(errs)
        for tipo in ('tren', 'auto', 'barco', 'avion'):
            antes, desp = MARGEN[tipo]
            viaje(pg, DOS, tras(tipo, '15:00', '16:30', '2027-01-21'))
            pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(450)
            ct = texto(pg, '.trcard')
            chk(f'no pone visitas en Roma desde las {hhmm(900 - antes)}' in ct and f'ni en Venecia hasta las {hhmm(990 + desp)}' in ct,
                f'B: {tipo} 15:00 → 16:30: sin visitas en Roma desde las {hhmm(900 - antes)} ni en Venecia hasta las {hhmm(990 + desp)}', ct)
        cartel = pg.evaluate("[...document.querySelectorAll('#pbody *')].map(e => e.children.length ? '' : e.innerText || '').join(' ').replace(/\\s+/g, ' ')")
        chk('según el medio' in cartel and '3 h antes de la salida ni 2 h después de la llegada' not in cartel, 'B: el cartel de «varios destinos» dice que el margen depende del medio (ya no «3 h antes… ni 2 h después» para todos)', cartel[:600])
        chk(not errs, 'B: sin errores de página', errs[:3])
        pg.context.close()

    @sec('C · El asistente muestra «hasta las…» y «desde las…» con el margen del medio')
    def _():
        pg, errs = mk(b, 390, 844); todos.append(errs)
        for tipo in ('tren', 'auto', 'avion'):
            antes, desp = MARGEN[tipo]
            viaje(pg, DOS, tras(tipo, '15:00', '16:30', '2027-01-21'))
            wz_abrir(pg, 2, ms=4500); pg.wait_for_timeout(300)
            wn = pg.evaluate("[...document.querySelectorAll('.wz .wday')].map(w=>[w.dataset.k,(w.querySelector('.wtrf')||{innerText:''}).innerText.replace(/\\s+/g,' '),(w.querySelector('.wdtime')||{innerText:''}).innerText.replace(/\\s+/g,' ').trim()])")
            nota = dict((k, t) for k, t, _ in wn); hora = dict((k, v) for k, _, v in wn)
            chk(f'hasta las {hhmm(900 - antes)}' in nota.get('2', '') and f'desde las {hhmm(990 + desp)}' in nota.get('3', ''), f'C: {tipo}: el último día en Roma se arma hasta las {hhmm(900 - antes)} y el primero en Venecia desde las {hhmm(990 + desp)}', [x for x in wn if x[1]])
            # v58.72: con las 19:30 ya puestas, la fila dice también hasta cuándo; si quedan menos de 75 minutos (en avión, 18:30 a 19:30), «Sin tiempo»
            fila3 = f'{hhmm(990 + desp)} – 19:30' if 1170 - (990 + desp) >= 75 else 'Sin tiempo'
            chk(hora.get('3') == fila3, f'C: {tipo}: el día de llegada dice «{fila3}»', hora.get('3'))
            wz_cerrar(pg)
        chk(not errs, 'C: sin errores de página', errs[:3])
        pg.context.close()

    visitas, minutos = {}, {}
    @sec('D · El armado: cada medio deja su margen; en tren no entra menos que en avión')
    def _():
        # sale 15:00 del último día en Roma y llega 08:00 al primero en Venecia (cada ciudad en sus días)
        for tipo in ('tren', 'avion', 'auto', 'bus', 'barco'):
            antes, desp = MARGEN[tipo]
            pg, errs = mk(b, 390, 844); todos.append(errs)
            viaje(pg, SEP, tras(tipo, '15:00', '08:00', '2027-01-22'))
            gen(pg); waitplan(pg)
            c = cnt(S(pg)); visitas[tipo] = c.get(2, 0); print(f'   D {tipo}: visitas por jornada', dict(sorted(c.items())))
            pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); pg.evaluate("App.openDay(2)"); pg.wait_for_timeout(600)
            minutos[tipo] = pg.evaluate("App._plans[2].sim.steps.reduce((x, y) => x + (y.end - y.start), 0)")   # lo que se está adentro de los lugares ese día
            tf = flags(pg); pasado = [t for t in flags(pg, '.flag.warn') if re.search(r'antes de tu traslado|dentro de tu traslado', t)]
            chk(any('Traslado a Venecia' in t and f'Terminá el recorrido a las {hhmm(900 - antes)}, {dur(antes)} antes.' in t for t in tf), f'D: {tipo}: el día de salida dice «Terminá el recorrido a las {hhmm(900 - antes)}, {dur(antes)} antes.»', tf)
            # v58.65: hasta la v58.64 el barco era un «caso conocido» (el día terminaba 13:11 con el límite a las 13:00, por la vuelta al hotel, y
            # se acotaba a 20 min). El repaso final ya lo corrige (lib/dayfit.js, tests/browser/t83.py): ahora se exige lo mismo con todos los medios.
            chk(not pasado, f'D: {tipo}: lo que se armó el día de salida no pasa de las {hhmm(900 - antes)}', pasado)
            llegadas = [x for x in pg.eval_on_selector_all('.stop .when', 'els => els.map(e => (e.innerText.match(/Llegada (\\d\\d:\\d\\d)/) || [])[1] || null)') if x]
            chk(len(llegadas) == c.get(2, 0) and all(mins(x) < 900 - antes for x in llegadas), f'D: {tipo}: todas las visitas del día de salida empiezan antes de las {hhmm(900 - antes)}', llegadas)
            salidas = [x for x in pg.eval_on_selector_all('.stop .when', 'els => els.map(e => (e.innerText.match(/Salida (\\d\\d:\\d\\d)/) || [])[1] || null)') if x]
            chk(len(salidas) == c.get(2, 0) and all(mins(x) <= 900 - antes for x in salidas), f'D: {tipo}: y ninguna termina después de las {hhmm(900 - antes)}', salidas)
            pg.evaluate("App.openDay(3)"); pg.wait_for_timeout(600)
            tf = flags(pg)
            chk(any('Llegás de Roma' in t and f'Podés arrancar el recorrido desde las {hhmm(480 + desp)}, {dur(desp)} después.' in t for t in tf), f'D: {tipo}: el día de llegada dice «Podés arrancar el recorrido desde las {hhmm(480 + desp)}, {dur(desp)} después.»', tf)
            chk(not any('El recorrido arranca a las' in t for t in tf), f'D: {tipo}: ya no promete «El recorrido arranca a las…» (el día puede arrancar más tarde: a las 09:00, la hora del asistente desde la v58.72, si no elegiste otra)', tf)
            lleg3 = [x for x in pg.eval_on_selector_all('.stop .when', 'els => els.map(e => (e.innerText.match(/Llegada (\\d\\d:\\d\\d)/) || [])[1] || null)') if x]
            chk(c.get(3, 0) >= 2 and len(lleg3) == c.get(3, 0) and all(mins(x) >= max(540, 480 + desp) for x in lleg3), f'D: {tipo}: llegando a las 08:00 el primer día en Venecia se arma, y ninguna visita empieza antes de las {hhmm(max(540, 480 + desp))}', lleg3)
            chk(not errs, f'D: {tipo}: sin errores de página', errs[:3])
            if tipo == 'tren':
                # ---- E: el mismo itinerario, pero el tren pasa a salir a las 11:00: el día quedó pasado y el aviso nombra el margen del tren
                s = S(pg); s['transfers']['L1>L2']['depT'] = '11:00'
                pg.evaluate("s => localStorage.setItem('viajes-v4', JSON.stringify(s))", s); pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
                pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); pg.evaluate("App.openDay(2)"); pg.wait_for_timeout(700)
                av = [t for t in flags(pg, '.flag.warn') if 'antes de tu traslado' in t]
                chk(c.get(2, 0) >= 1 and len(av) == 1 and 'después de las 10:00 (1 h antes de tu traslado)' in av[0], 'E: tren adelantado a las 11:00: «…después de las 10:00 (1 h antes de tu traslado)»', av or flags(pg, '.flag.warn'))
                s['transfers']['L1>L2'].update({'type': 'avion', 'depT': '13:00'})
                pg.evaluate("s => localStorage.setItem('viajes-v4', JSON.stringify(s))", s); pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
                pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); pg.evaluate("App.openDay(2)"); pg.wait_for_timeout(700)
                av = [t for t in flags(pg, '.flag.warn') if 'antes de tu traslado' in t]
                chk(len(av) == 1 and 'después de las 10:00 (3 h antes de tu traslado)' in av[0], 'E: en avión a las 13:00: «…después de las 10:00 (3 h antes de tu traslado)»', av or flags(pg, '.flag.warn'))
                chk(not errs, 'E: sin errores de página', errs[:3])
            pg.context.close()
        # el armado trabaja contra el reloj: se compara con tolerancia, no un número exacto
        # v58.72: el día arranca a las 09:00 (media hora antes): entre las 09:00 y las 12:00 puede entrar una visita más que las 1 o 2 de la v58.63
        chk(1 <= visitas.get('avion', 0) <= 3, f"D: en avión (de 09:00 a 12:00) el último día en Roma lleva entre 1 y 3 visitas", visitas)
        # v58.72: se comparan los minutos de visita y no cuántas son. Dos visitas largas (el Foro y los Museos Capitolinos, 210 min) aprovechan el rato mejor que tres
        # cortas (75 min), y contadas de a una parecían menos. Con media hora de tolerancia: cada medio es un armado distinto, contra el reloj.
        chk(visitas.get('tren', 0) >= 2 and all(minutos.get(m, 0) >= minutos.get('avion', 1e9) - 30 for m in ('tren', 'auto', 'bus', 'barco')), 'D: en tren y autobús (hasta las 14:00), en auto (14:30) y en barco (13:00) se visita al menos tanto tiempo como en avión, y en tren hay 2 visitas o más', [visitas, minutos])

    @sec('D2 · Con los paseos a pie prendidos (v58.72: vienen así), el día de salida también termina a tiempo')
    def _():
        for tipo in ('tren', 'avion'):
            antes, desp = MARGEN[tipo]
            pg, errs = mk(b, 390, 844); todos.append(errs)
            viaje(pg, SEP, tras(tipo, '15:00', '08:00', '2027-01-22')); gen(pg, True); waitplan(pg)
            pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); pg.evaluate("App.openDay(2)"); pg.wait_for_timeout(600)
            d2 = pg.evaluate("(() => { const s = App._plans[2].sim; return [s.steps.length, Math.round(s.end), s.steps.map(x => x.it.name)]; })()")
            d3 = pg.evaluate("(() => { const s = App._plans[3].sim; return [s.steps.length, Math.round(s.steps[0].arrive ?? s.start ?? 0)]; })()")
            hay = [a for a in S(pg)['assign'] if a['id'].startswith('w-')]
            chk(len(hay) >= 1, f'D2: {tipo} (control): el viaje tiene paseos a pie', hay)
            chk(d2[0] >= 1 and d2[1] <= 900 - antes, f'D2: {tipo}: el día de salida tiene visitas y termina antes de las {hhmm(900 - antes)}', d2)
            chk(d3[0] >= 2 and d3[1] >= max(540, 480 + desp), f'D2: {tipo}: el día de llegada se arma y no empieza antes de las {hhmm(max(540, 480 + desp))}', d3)
            chk(not errs, f'D2: {tipo}: sin errores de página', errs[:3])
            pg.context.close()

    @sec('F · Cambiar el medio de un traslado guardado corrige la tarjeta y el aviso del día')
    def _():
        pg, errs = mk(b, 390, 844); todos.append(errs)
        viaje(pg, SEP, tras('tren', '15:00', '08:00', '2027-01-22'))
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); pg.evaluate("App.openDay(2)"); pg.wait_for_timeout(600)
        chk(any('Terminá el recorrido a las 14:00, 1 h antes.' in t for t in flags(pg)), 'F: en tren, el último día en Roma dice 14:00, 1 h antes', flags(pg))
        pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(400); pg.click('.trcard .btn'); pg.wait_for_selector('#trDep', timeout=8000); pg.wait_for_timeout(500)
        chk(pg.evaluate("document.querySelector('input[name=trType]:checked').value") == 'tren' and '14:00' in texto(pg, '#trWin'), 'F: al editar abre con el tren y sus horas', texto(pg, '#trWin'))
        medio(pg, 'avion'); pg.click('#trgo'); pg.wait_for_timeout(800)
        t = (S(pg).get('transfers') or {}).get('L1>L2')
        chk(t and t['type'] == 'avion' and t['depT'] == '15:00', 'F: se guarda en avión', t)
        pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(400)
        chk('no pone visitas en Roma desde las 12:00' in texto(pg, '.trcard'), 'F: la tarjeta pasa a decir 12:00', texto(pg, '.trcard'))
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); pg.evaluate("App.openDay(2)"); pg.wait_for_timeout(600)
        chk(any('Terminá el recorrido a las 12:00, 3 h antes.' in t for t in flags(pg)) and not any('14:00' in t for t in flags(pg)), 'F: y el último día en Roma, 12:00, 3 h antes', flags(pg))
        pg.evaluate("App.openDay(3)"); pg.wait_for_timeout(600)
        chk(any('Podés arrancar el recorrido desde las 10:00, 2 h después.' in t for t in flags(pg)), 'F: el primer día en Venecia, desde las 10:00, 2 h después', flags(pg))
        chk(not errs, 'F: sin errores de página', errs[:3])
        pg.context.close()

    @sec('G · Llegando temprano no se promete una hora de arranque que no es')
    def _():
        # tren que llega a las 07:00 (el margen termina a las 08:00, antes de las 09:00 con que arranca un día en el asistente si no se eligió otra hora)
        pg, errs = mk(b, 390, 844); todos.append(errs)
        viaje(pg, DOS, tras('tren', '05:00', '07:00', '2027-01-21'))
        wz_abrir(pg, 2, ms=4500); pg.wait_for_timeout(300)
        wn = pg.evaluate("[...document.querySelectorAll('.wz .wday')].map(w=>[w.dataset.k,(w.querySelector('.wtrf')||{innerText:''}).innerText.replace(/\\s+/g,' '),(w.querySelector('.wdtime')||{innerText:''}).innerText.replace(/\\s+/g,' ').trim()])")
        nota = dict((k, t) for k, t, _ in wn); hora = dict((k, v) for k, _, v in wn)
        chk('se puede armar desde las 08:00' in nota.get('3', '') and hora.get('3') == '09:00 – 19:30', 'G: el asistente dice «se puede armar desde las 08:00» y la fila sigue en «09:00 – 19:30»: no se contradicen', [nota.get('3'), hora.get('3')])
        chk('se arma desde las' not in ' '.join(nota.values()), 'G: ya no dice «se arma desde las…»', list(nota.values()))
        wz_cerrar(pg)
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); pg.evaluate("App.openDay(3)"); pg.wait_for_timeout(600)
        tf = flags(pg)
        chk(any('Llegás de Roma a las 07:00' in t and 'Podés arrancar el recorrido desde las 08:00, 1 h después.' in t for t in tf) and not any('arranca a las' in t for t in tf), 'G: el día de llegada dice desde cuándo se puede, no «arranca a las 08:00»', tf)
        chk(not errs, 'G: sin errores de página', errs[:3])
        pg.context.close()

    chk(not any(todos), 'Sin errores de página en toda la prueba', [e[:2] for e in todos if e])
