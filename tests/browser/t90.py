# tiempo-maximo: 1500
# v58.72 · Lo que «Planificación inteligente» trae puesto (pedido de Franco del 31/12/2026: «que venga seteado así pero que lo puedan modificar»):
# A. El horario recomendado: 09:00 a 19:30 (20:30 en Intenso), con su texto; lo que se cambia a mano, queda. Un viaje de antes con otra hora elegida la conserva.
# B. El itinerario: arranca a las 09:00, respeta la hora de terminar y «Mi viaje» no dice «Elegiste…» de algo que no se eligió; de lo elegido, sí.
# C. El día que se llega: a la tarde se aprovecha; si no queda tiempo, se dice antes (en la fila) y después (en «Itinerario listo»), y nunca traba.
# F. Un día sin tiempo no se lleva lo que no puede faltar (la entrada, el imprescindible que cabe), y lo que se dice al final es verdad: ni horas imposibles
#    («entre las 09:00 y las 08:00») ni la hora como excusa cuando lo que faltan son lugares (revisión independiente del 1/1/2027).
# D. «Paseos a pie» prendido según los intereses, ciudad por ciudad; apagarlo a mano se recuerda.
# E. Un día que se completa sigue arrancando a su hora.
# Para correr una sola sección: T90_SOLO=C python3 tests/browser/t90.py
import sys, json, os, re; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:420]))
SOLO = os.environ.get('T90_SOLO', ''); ERR = []
def sec(nombre):
    def deco(fn):
        if SOLO and nombre[0] not in SOLO: return
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:260])
    return deco
PREF = lambda ritmo='normal', paseo=3, **i: {'interests': {'monumento': 4, 'museo': 3, 'paseo': paseo, 'parque': 3, **i}, 'pace': ritmo, 'fitness': 6, 'priority': 'equilibrado', 'move': 'transporte'}
DOS = {'city': 'madrid', 'legs': [
    {'id': 'L1', 'city': 'madrid', 'start': '2027-01-19', 'end': '2027-01-20', 'hotel': None},
    {'id': 'L2', 'city': 'roma', 'start': '2027-01-20', 'end': '2027-01-22', 'hotel': None}]}
def TREN(sale, llega): return {'L1>L2': {'type': 'tren', 'depT': sale, 'arrT': llega, 'arrDate': '2027-01-20'}}
def S(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4') || '{}'"))
def txt(pg, sel='.wz'): return pg.evaluate("s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\\s+/g, ' ').trim() : ''; }", sel)
def hay(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }", sel)
def dia(k): return f'.wday[data-k="{k}"]'
def filas(pg): return pg.evaluate("[...document.querySelectorAll('.wz .wday')].map(w => w.querySelector('.wdtime').innerText.replace(/\\s+/g, ' ').trim())")
def horas(pg): return [pg.input_value('#wg_from'), pg.input_value('#wg_until')]
def wz(pg): return json.loads(pg.evaluate("JSON.stringify(App._wz || {})"))
def por_dia(pg):
    r = {}
    for a in S(pg)['assign']: r.setdefault(a['day'], []).append(a['id'])
    return r
def avisos(pg): return txt(pg, '#dlg')   # «Itinerario listo», si hay algo que avisar
def cierra(pg):
    for _ in range(8):
        if pg.locator('#dlgback.open').count(): pg.click('#dlgNo' if hay(pg, '#dlgNo') else '#dlgYes')
        elif pg.locator('#modal.open').count(): pg.keyboard.press('Escape')
        else: return
        pg.wait_for_timeout(450)
def ver(pg, k):
    pg.evaluate(f"App.tab('trip'); App.view({k})"); pg.wait_for_timeout(350); return txt(pg, '#pbody')
# «Fin previsto» y la hora de la primera visita del día en pantalla
def fin(pg): return pg.evaluate("(() => { const b = [...document.querySelectorAll('.statcard .scgrid > div')].find(x => /Fin previsto/.test(x.innerText)); const m = b && b.innerText.match(/(\\d\\d:\\d\\d)/); return m ? m[1] : null; })()")

with sync_playwright() as p:
    b = browser(p)
    def nueva(ciudad='madrid', desde='2027-01-19', hasta='2027-01-21', prefs=None, extra=None, assign=None, tickets=None, ancho=390, alto=844, mobile=True):
        pg, errs = mk(b, ancho, alto, mobile); ERR.append(errs)
        setup(pg, ciudad, desde, hasta, assign=assign, tickets=tickets, extra={'prefsDone': True, 'prefs': prefs or PREF(), **(extra or {})}); return pg

    @sec('A · el horario recomendado')
    def _():
        for ritmo, tope, mas in (('normal', '19:30', False), ('tranquilo', '19:30', True), ('intenso', '20:30', False)):
            pg = nueva(prefs=PREF(ritmo)); wz_abrir(pg, 2); t = txt(pg, '#wg_lim')
            chk(horas(pg) == ['09:00', tope] and filas(pg) == [f'09:00 – {tope}'] * 3, f'A1 {ritmo}: abre con 09:00 y {tope}, y todos los días lo dicen', [horas(pg), filas(pg)])
            chk(t == 'Recomendado. Vale para los días sin horario propio. ' + ('Puede terminar antes, según tu ritmo. ' if mas else '') + 'Quitar límite', f'A1 {ritmo}: dice que es lo recomendado y que se puede quitar', t); pg.context.close()
        # al cambiar el ritmo, la recomendada lo sigue; la elegida no
        pg = nueva(); wz_abrir(pg, 2); wz_ir(pg, 1); pg.check('.wz input[name=pf_pace][value=intenso]', force=True); wz_seguir(pg)
        chk(horas(pg) == ['09:00', '20:30'], 'A2: al pasar a Intenso, la hora recomendada pasa a 20:30', horas(pg))
        wz_hora(pg, '#wg_until', '18:00'); t = txt(pg, '#wg_lim')
        chk('Recomendado' not in t and filas(pg)[0] == '09:00 – 18:00', 'A2: si se la cambia, ya no dice «Recomendado»', t)
        wz_ir(pg, 1); pg.check('.wz input[name=pf_pace][value=tranquilo]', force=True); wz_seguir(pg)
        chk(horas(pg) == ['09:00', '18:00'], 'A2: y otro ritmo no la pisa', horas(pg))
        pg.click('#wg_sinlim'); pg.wait_for_timeout(80); wz_ir(pg, 1); wz_seguir(pg)
        chk(horas(pg) == ['09:00', ''] and filas(pg)[0] == 'Desde las 09:00', 'A2: «Sin límite» tampoco se pisa', [horas(pg), filas(pg)])
        pg.click('#wg_until'); pg.wait_for_timeout(100); chk(horas(pg)[1] == '19:30' and 'Recomendado' in txt(pg, '#wg_lim'), 'A2: al tocar el campo vuelve la recomendada del ritmo elegido', horas(pg))
        pg.fill('#wg_from', ''); pg.dispatch_event('#wg_from', 'change'); pg.wait_for_timeout(60); chk(horas(pg)[0] == '09:00', 'A2: «Empezar a las» vaciado vuelve a las 09:00', horas(pg))
        # si se arranca tan tarde que la recomendada no alcanza, acompaña
        wz_hora(pg, '#wg_from', '18:30'); chk(horas(pg) == ['18:30', '20:30'] and not hay(pg, '#wg_err *'), 'A3: empezando a las 18:30, la de terminar (que nadie tocó) pasa a 20:30, sin error', [horas(pg), txt(pg, '#wg_err')])
        wz_hora(pg, '#wg_from', '10:00'); chk(horas(pg) == ['10:00', '19:30'], 'A3: y vuelve sola', horas(pg)); pg.context.close()
        # lo guardado con versiones anteriores
        viejo = lambda **g: {'autoPrefs': {'excursions': [], 'must': [], 'exclude': [], 'strict': False, 'freeFirst': False, 'outsideFree': False, 'dayCap': None, 'hours': {'gen': g, 'own': {}}}}
        for g, esp, que in (({'from': 570, 'hard': False, 'until': 1170}, ['09:00', '19:30'], 'quedó con lo que venía puesto: abre con lo recomendado'),
                            ({'from': 600, 'hard': False, 'until': 1170}, ['10:00', ''], 'había elegido las 10:00: se respeta'),
                            ({'from': 570, 'hard': True, 'until': 1020}, ['09:30', '17:00'], 'había elegido terminar a las 17:00: se respeta')):
            pg = nueva(extra=viejo(**g)); wz_abrir(pg, 2); chk(horas(pg) == esp, f'A4: un viaje de antes que {que}', horas(pg)); pg.context.close()

    @sec('B · el itinerario')
    def _():
        pg = nueva(); wz_abrir(pg, 3, ms=2500); wz_generar(pg); s = S(pg); w = wz(pg); cierra(pg)
        sl = w['args'][0]['slots']
        chk(all(x['from'] == 540 and x.get('until') == 1170 and x.get('general') is True for x in sl), 'B1: el armado recibe 09:00 a 19:30, como hora general de todos los días', sl)
        chk(s['starts'] == {'L:0': 540, 'L:1': 540, 'L:2': 540} and s['limits'] == {}, 'B1: se guarda la hora de empezar; la de terminar, que nadie eligió, no', [s['starts'], s['limits']])
        chk(len(por_dia(pg)) == 3 and all(len(v) >= 3 for v in por_dia(pg).values()), 'B1: los 3 días quedan armados', por_dia(pg))
        for k in range(3):
            t = ver(pg, k); f = fin(pg)
            chk('Elegiste' not in t, f'B2: «Mi viaje», día {k + 1}: no dice «Elegiste…» de algo que no se eligió', t[:300])
            chk(f and '12:00' < f <= '19:30', f'B2: el día {k + 1} termina antes de las 19:30', f)
            h = pg.evaluate("(document.querySelector('#pbody').innerText.match(/\\b\\d\\d:\\d\\d\\b/g) || []).sort()[0]"); chk(h and '09:00' <= h < '10:00', f'B2: y arranca después de las 09:00 (la primera hora del día, antes de las 10:00)', h)
        # al volver a abrir el asistente sigue siendo lo recomendado
        wz_abrir(pg, 2); chk(horas(pg) == ['09:00', '19:30'] and 'Recomendado' in txt(pg, '#wg_lim'), 'B3: al volver a planificar sigue siendo lo recomendado', [horas(pg), txt(pg, '#wg_lim')]); pg.context.close()
        # lo que se elige sí se dice
        pg = nueva(); wz_abrir(pg, 2, ms=2500); wz_general(pg, '08:00', '18:00'); wz_seguir(pg); wz_generar(pg); cierra(pg); s = S(pg)
        chk(set(s['limits'].values()) == {1080} and set(s['starts'].values()) == {480}, 'B4: las horas elegidas se guardan con cada día', [s['starts'], s['limits']])
        chk(all(x.get('general') is True for x in wz(pg)['args'][0]['slots']), 'B4: siguen siendo las de todos los días: los días se pueden ordenar por cansancio')
        t = ver(pg, 0); chk('Elegiste empezar a las 08:00' in t and 'Elegiste terminar a las 18:00' in t, 'B4: y «Mi viaje» lo dice, con «Quitar»', t[:400]); pg.context.close()
        pg = nueva(); wz_abrir(pg, 2, ms=2500); wz_dia(pg, 1, desde='10:00', maxima='17:00'); wz_seguir(pg); wz_generar(pg); cierra(pg); s = S(pg); sl = wz(pg)['args'][0]['slots']
        chk(s['limits'] == {'L:1': 1020} and 'general' not in sl[1] and sl[0].get('general') is True, 'B5: la hora propia de un día sí es especial: ese día no se mueve, y se guarda', [s['limits'], sl])
        t0, t1 = ver(pg, 0), ver(pg, 1); chk('Elegiste' not in t0 and 'Elegiste terminar a las 17:00' in t1, 'B5: «Mi viaje» lo dice solo en ese día', [t0[:260], t1[:260]]); pg.context.close()
        # la ventana de los días que superan tu caminata: mientras está abierta, y después de ajustar, la hora recomendada no queda guardada como elegida
        pg = nueva('paris', '2027-03-02', '2027-03-04', prefs={**PREF(paseo=5), 'fitness': 1}); wz_abrir(pg, 3, ms=3000); wz_generar(pg); vio = False
        for _ in range(8):
            if pg.locator('#dlgback.open #dlg.exceso').count():
                vio = True; lim = S(pg)['limits']; chk(lim == {}, 'B6: con la ventana de la caminata abierta no hay ninguna hora guardada como elegida', lim)
                for bt in pg.locator('#dlg.exceso .excbtns button', has_text='Ajustar').all(): bt.click(); pg.wait_for_timeout(120)
            if not pg.locator('#dlgback.open').count(): break
            pg.click('#dlgYes' if pg.locator('#dlg.exceso').count() else '#dlgNo' if hay(pg, '#dlgNo') else '#dlgYes'); pg.wait_for_timeout(600)
        chk(vio, 'B6 (control): con caminata 1 y paseos en París aparece la ventana'); chk(S(pg)['limits'] == {}, 'B6: después de ajustar, tampoco', S(pg)['limits'])
        fs = [(ver(pg, k), fin(pg))[1] for k in range(3)]; chk(all(x and x <= '19:30' for x in fs), 'B6: y los días siguen terminando antes de las 19:30', fs); pg.context.close()

    @sec('C · el día que se llega')
    def _():
        # Relajado, llegada a las 16:30: se arma desde las 17:30. Hasta la v58.71 quedaba vacío sin aviso
        pg = nueva(prefs=PREF('tranquilo'), extra={'trip': DOS, 'transfers': TREN('14:00', '16:30')}); wz_abrir(pg, 2, ms=2500)
        chk(filas(pg)[2] == '17:30 – 19:30' and 'Llegás a las 16:30: se puede armar desde las 17:30.' in txt(pg, dia(2)), 'C1: la fila dice de qué hora a qué hora', txt(pg, dia(2)))
        wz_seguir(pg); wz_generar(pg); a = avisos(pg); cierra(pg); d = por_dia(pg)
        chk(1 <= len(d.get(2, [])) <= 3, 'C1: en Relajado, la tarde de la llegada tiene algo para hacer', d); chk('quedó sin visitas' not in a, 'C1: y no hay nada que avisar', a)
        t = ver(pg, 2); chk('Elegiste' not in t, 'C1: ese día tampoco dice «Elegiste…»', t[:300]); pg.context.close()
        # llegada más tarde: no alcanza, se dice y no traba
        pg = nueva(extra={'trip': DOS, 'transfers': TREN('15:00', '17:30')}); wz_abrir(pg, 2, ms=2500)
        chk(filas(pg)[2] == 'Sin tiempo' and 'Llegás a las 17:30: no queda tiempo para armar antes de las 19:30 (se arma desde las 18:30). Para sumar algo, dale un horario propio.' in txt(pg, dia(2)), 'C2: si no queda ni una hora y cuarto, la fila dice «Sin tiempo», por qué y qué hacer', txt(pg, dia(2)))
        wz_seguir(pg); chk(wz_paso(pg) == [3, ''] and 'Todo listo' in txt(pg, '#wzlisto'), 'C2: «Continuar» no se traba', txt(pg, '#wzlisto'))
        wz_generar(pg); a = avisos(pg); cierra(pg); d = por_dia(pg)
        chk(2 not in d and 3 in d and 0 in d, 'C2: ese día queda sin visitas y los demás se arman', d)
        chk('El Día 2 (Roma) quedó sin visitas: no entraba ninguna entre las 18:30 y las 19:30.' in a, 'C2: «Itinerario listo» lo dice, y en qué ciudad (la mañana en Madrid sí tiene)', a)
        # con un horario propio se suma algo esa noche: con un toque alcanza
        wz_abrir(pg, 2, ms=2500); wz_dia(pg, 2, on=True, propio=True)
        chk(filas(pg)[2] == '18:30 – 20:30', 'C3: «horario propio» propone 2 horas desde que se puede empezar', filas(pg)); wz_todos(pg); wz_seguir(pg); wz_generar(pg); cierra(pg); d = por_dia(pg)
        chk(len(d.get(2, [])) >= 1, 'C3: y esa noche tiene algo', d); pg.context.close()
        # todos los días sin tiempo: lo dice el final
        pg = nueva(); wz_abrir(pg, 2); wz_general(pg, '19:00', False); chk(filas(pg) == ['Sin tiempo'] * 3 and 'Arranca a las 19:00: no queda tiempo para armar, según tu ritmo.' in txt(pg, dia(0)), 'C4: empezar a las 19:00 sin límite: ya no dice «Desde las 19:00» para dejar el día vacío', [filas(pg), txt(pg, dia(0))])
        wz_seguir(pg); chk('Con esos horarios no entra ninguna visita' in txt(pg, '#wzlisto'), 'C4: y el final dice el motivo', txt(pg, '#wzlisto')); pg.context.close()

    # las horas de un aviso tienen que poder ser: «entre las 09:00 y las 08:00» no dice nada
    def imposibles(t): return [x for x in re.findall(r'entre las (\d\d:\d\d) y las (\d\d:\d\d)', t) if x[0] >= x[1]]
    def MEDIO(tipo, sale, llega, dia='2027-01-20'): return {'L1>L2': {'type': tipo, 'depT': sale, 'arrT': llega, 'arrDate': dia}}
    def solo(pg, k, modo=None):   # en el paso 2: se planifica solo ese día
        for x in pg.evaluate("[...document.querySelectorAll('.wz .w_day')].filter(x => x.checked).map(x => +x.value)"):
            if x != k: pg.uncheck(f'.wz .w_day[value="{x}"]'); pg.wait_for_timeout(40)
        wz_dia(pg, k, on=True, modo=modo)

    def elegir(pg, ciudad, ids):   # imprescindibles de una ciudad que no es la primera: se toca su nombre en la lista
        wz_sub(pg, '#mustbtn', 'pick'); pg.click(f'.wz .mcat[onclick*="wzPickCity(\'{ciudad}\')"]'); pg.wait_for_timeout(200)
        for i in ids: pg.check(f'.mrow input[value="{i}"]')
        wz_guardar(pg)

    @sec('F · un día sin tiempo')
    def _():
        ENTRADA = [{'id': '1', 'placeId': 'r-coliseo', 'date': '2027-01-20', 'time': '20:30', 'provider': 'Tiqets', 'qty': 2, 'price': 30, 'cur': '€', 'code': 'ABC1', 'holder': 'Franco'}]
        pg = nueva(extra={'trip': DOS, 'transfers': TREN('15:00', '17:30')}, tickets=ENTRADA, assign=[{'uid': 'a1', 'id': 'r-coliseo', 'day': 2}]); wz_abrir(pg, 2, ms=2000); solo(pg, 2, 'redo')
        chk(filas(pg)[2] == 'Sin tiempo' and '(las entradas compradas se mantienen)' in txt(pg, '#wdaynote'), 'F1 (control): el día no tiene tiempo y la pantalla promete que las entradas se mantienen', [txt(pg, dia(2)), txt(pg, '#wdaynote')])
        wz_seguir(pg); wz_generar(pg); a = avisos(pg); cierra(pg); d = por_dia(pg)
        chk(d.get(2) == ['r-coliseo'] and 'quedó sin visitas' not in a, 'F1: y se mantienen', [d, a]); pg.context.close()
        # imprescindibles en una noche de paso: el que cabe entra; el que no, se dice
        pg = nueva(extra={'trip': DOS, 'transfers': TREN('15:00', '17:30')}); wz_abrir(pg, 2, ms=2000); solo(pg, 2); wz_seguir(pg); elegir(pg, 'roma', ['r-trevi', 'r-coliseo']); wz_generar(pg); a = avisos(pg); cierra(pg); d = por_dia(pg)
        chk(d == {2: ['r-trevi']}, 'F2: la Fontana di Trevi, elegida como imprescindible, entra esa noche', d)
        chk('«Coliseo» no entró: no queda tiempo en el día que marcaste en Roma. Podés sumarlo a mano.' in a and 'quedó sin visitas' not in a, 'F2: el Coliseo no cabe, y se dice', a); pg.context.close()
        # el motivo es el que es: si el lugar cierra ese día, no es que falte tiempo (la Galería Borghese cierra los lunes; se llega un lunes)
        LUN = {'city': 'madrid', 'legs': [{'id': 'L1', 'city': 'madrid', 'start': '2027-01-17', 'end': '2027-01-18', 'hotel': None}, {'id': 'L2', 'city': 'roma', 'start': '2027-01-18', 'end': '2027-01-20', 'hotel': None}]}
        pg = nueva(extra={'trip': LUN, 'transfers': MEDIO('tren', '15:00', '17:30', '2027-01-18')}); wz_abrir(pg, 2, ms=2000); solo(pg, 2); wz_seguir(pg); elegir(pg, 'roma', ['r-borghese', 'r-coliseo']); wz_generar(pg); a = avisos(pg); cierra(pg)
        chk('«Galería Borghese» no entró: no abre el día que marcaste en Roma.' in a and '«Coliseo» no entró: no queda tiempo en el día que marcaste en Roma.' in a, 'F2: la Galería Borghese cierra ese día: se dice eso, y no que falta tiempo', a); pg.context.close()
        # lo que no cabe en esa noche va otro día: no hay nada que reclamar
        pg = nueva(extra={'trip': DOS, 'transfers': TREN('15:00', '17:30')}); wz_abrir(pg, 3, ms=2500); elegir(pg, 'roma', ['r-coliseo']); wz_generar(pg); a = avisos(pg); cierra(pg); d = por_dia(pg)
        chk(any('r-coliseo' in d.get(k, []) for k in (3, 4)) and 'no entró' not in a, 'F2: si otro día en Roma tiene tiempo, el Coliseo va ahí, sin aviso', [d, a]); pg.context.close()
        # salir a la mañana o llegar de noche: la fila ya lo dijo, con su motivo; el final no inventa horas
        for que, tr, k in (('un vuelo a las 11:00', MEDIO('avion', '11:00', '13:30'), 1), ('una llegada a las 23:30', MEDIO('avion', '21:00', '23:30'), 2)):
            pg = nueva(extra={'trip': DOS, 'transfers': tr}); wz_abrir(pg, 2, ms=2500); f = filas(pg); t = txt(pg, dia(k))
            chk(f[k] == 'Sin tiempo' and 'no queda tiempo para armar este día' in t, f'F3: con {que}, la fila dice «Sin tiempo» y por qué', t)
            wz_seguir(pg); wz_generar(pg); a = avisos(pg); cierra(pg); d = por_dia(pg)
            chk(k not in d and not imposibles(a) and 'quedó sin visitas' not in a, f'F3: con {que}, el final no dice horas imposibles ni repite lo obvio', [d, a]); pg.context.close()
        # un día entero que queda vacío porque no hay lugares (acá, se excluyeron todos): no se le echa la culpa a la hora
        pg = nueva('hallstatt', '2027-03-09', '2027-03-09'); wz_abrir(pg, 3, ms=1500); wz_sub(pg, '#exclbtn', 'pick'); ids = pg.evaluate("[...document.querySelectorAll('.mrow input')].map(x => x.value)")
        for i in ids: pg.check(f'.mrow input[value="{i}"]')
        wz_guardar(pg); wz_generar(pg); a = avisos(pg); cierra(pg); d = por_dia(pg)
        chk(len(ids) >= 10 and not d and 'El Día 1 quedó sin visitas: no encontré lugares para sumar ese día.' in a and 'no entraba ninguna' not in a, 'F4: si el día queda vacío porque no hay lugares, se dice eso y no «no entraba ninguna entre las 09:00 y las 19:30»', [len(ids), d, a]); pg.context.close()
        # la hora propia que pone la app cuando la elegida para todos no alcanza es una recomendación, no una elección
        pg = nueva(extra={'trip': DOS, 'transfers': TREN('15:00', '17:30')}); wz_abrir(pg, 2, ms=2500); wz_hora(pg, '#wg_until', '17:00'); wz_dia(pg, 2, on=True, propio=True, guardar=False)
        chk(pg.input_value('#wd_until_2') == '20:30' and 'Recomendado' in txt(pg, '#wd_lim_2'), 'F5: con «17:00» para todos, el horario propio de la noche de llegada propone 20:30 y dice que es lo recomendado', [pg.input_value('#wd_until_2'), txt(pg, '#wd_lim_2')])
        wz_seguir(pg); wz_generar(pg); cierra(pg); s = S(pg); chk('L2:0' not in s['limits'] and s['limits'].get('L1:0') == 1020, 'F5: se guarda la elegida; la que puso la app, no', s['limits'])
        t0, t2 = ver(pg, 0), ver(pg, 2); chk('Elegiste terminar a las 17:00' in t0 and 'Elegiste terminar' not in t2, 'F5: «Mi viaje» no dice que elegiste las 20:30', [t0[:260], t2[:260]]); pg.context.close()

    @sec('D · paseos a pie')
    def _():
        for n, esp in ((0, False), (2, False), (3, True), (5, True)):
            pg = nueva(prefs=PREF(paseo=n)); wz_abrir(pg, 3); chk(pg.is_checked('#w_paseos') is esp and hay(pg, '.wzstepper[data-f=paseo]') is esp, f'D1: con interés {n} en paseos viene {"prendido" if esp else "apagado"}', txt(pg, '.wzbody')); pg.context.close()
        # se apaga con un toque y queda apagado
        pg = nueva(); wz_abrir(pg, 3, ms=2000); pg.click('#w_paseos'); pg.wait_for_timeout(80); chk(not pg.is_checked('#w_paseos') and not hay(pg, '.wzstepper[data-f=paseo]'), 'D2: se apaga con un toque')
        wz_generar(pg); cierra(pg); w = wz(pg); chk(w['args'][0]['perDay']['paseo'] == 0 and S(pg)['autoPrefs'].get('walks') is False, 'D2: el armado no recibe paseos y queda guardado', [w['args'][0]['perDay'], S(pg)['autoPrefs']])
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900); wz_abrir(pg, 3); chk(not pg.is_checked('#w_paseos'), 'D2: al volver a planificar sigue apagado')
        pg.click('#w_paseos'); pg.wait_for_timeout(80); chk(pg.is_checked('#w_paseos'), 'D2: y se vuelve a prender'); pg.click('#w_paseos')
        wz_ir(pg, 1); pg.check('.wz input[name=int_paseo][value="5"]', force=True); wz_ir(pg, 3); chk(pg.is_checked('#w_paseos'), 'D3: si se cambia el interés por los paseos, vale lo que dice ahora')
        wz_ir(pg, 1); pg.check('.wz input[name=int_paseo][value="1"]', force=True); wz_ir(pg, 3); chk(not pg.is_checked('#w_paseos'), 'D3: y con poco interés se apaga'); pg.click('#w_paseos'); wz_generar(pg); cierra(pg)
        w = wz(pg); chk(w['args'][0]['perDay']['paseo'] >= 1 and S(pg)['autoPrefs'].get('walks') is True, 'D4: con poco interés, prenderlo a mano los suma igual', [w['args'][0]['perDay'], S(pg)['autoPrefs'].get('walks')]); pg.context.close()
        # cada ciudad con sus intereses
        pg = nueva(extra={'trip': DOS, 'transfers': TREN('10:00', '12:00'), 'cityPrefs': {'roma': PREF(paseo=1)}}); wz_abrir(pg, 3, ms=2500)
        chk(pg.is_checked('#w_paseos') and txt(pg, '#wzwalkc') == 'En Madrid, según tus intereses.', 'D5: con intereses distintos, dice en qué ciudad van', txt(pg, '#wzwalkn'))
        wz_generar(pg); cierra(pg); c = {x['city']: x['perDay']['paseo'] for x in wz(pg)['args']}
        chk(c.get('madrid', 0) >= 1 and c.get('roma') == 0 and 'walks' not in S(pg)['autoPrefs'], 'D5: en Madrid sí y en Roma no; nada quedó «elegido a mano»', [c, S(pg)['autoPrefs'].get('walks')]); pg.context.close()

        # una ciudad que no tiene paseos cargados no decide por las otras: prenderlo a mano hace algo
        FM = {'city': 'fussen', 'legs': [{'id': 'L1', 'city': 'fussen', 'start': '2027-03-09', 'end': '2027-03-10', 'hotel': None}, {'id': 'L2', 'city': 'munich', 'start': '2027-03-10', 'end': '2027-03-12', 'hotel': None}]}
        pg = nueva(prefs=PREF(paseo=4), extra={'trip': FM, 'transfers': MEDIO('tren', '10:00', '12:00', '2027-03-10'), 'cityPrefs': {'munich': PREF(paseo=2)}}); wz_abrir(pg, 3, ms=3000)
        chk(not pg.is_checked('#w_paseos'), 'D6: Füssen (interés 4) no tiene paseos cargados y en Múnich interesan poco: viene apagado', txt(pg, '#wzwalkn'))
        pg.click('#w_paseos'); pg.wait_for_timeout(80); chk(pg.is_checked('#w_paseos'), 'D6: se prende con un toque')
        wz_generar(pg); cierra(pg); c = {x['city']: x['perDay']['paseo'] for x in wz(pg)['args']}; hay_p = [x for x in S(pg)['assign'] if x['id'].startswith('w-')]
        chk(c.get('munich', 0) >= 1 and len(hay_p) >= 1, 'D6: y prendido a mano trae paseos en Múnich', [c, hay_p]); pg.context.close()
        pg = nueva(prefs=PREF(paseo=4), extra={'trip': FM, 'transfers': MEDIO('tren', '10:00', '12:00', '2027-03-10')}); wz_abrir(pg, 3, ms=1500)
        chk(pg.is_checked('#w_paseos') and not hay(pg, '#wzwalkc'), 'D7: si van en todas las que tienen paseos, no hace falta aclarar en cuáles', txt(pg, '#wzwalkn')); pg.context.close()

    @sec('E · completar un día')
    def _():
        pg = nueva(); wz_abrir(pg, 3, ms=2000); wz_generar(pg); cierra(pg); antes = por_dia(pg)[1]; wz_abrir(pg, 2)
        for k in range(3): pg.uncheck(f'.wz .w_day[value="{k}"]')
        wz_dia(pg, 1, on=True, modo='fill'); f = filas(pg); chk(f[1].endswith(' – 19:30') and f[0] == 'Queda como está', 'E1: un día que se completa dice desde cuándo suma y hasta qué hora', f); wz_seguir(pg); wz_generar(pg); cierra(pg); s = S(pg)
        chk(s['starts'].get('L:1') == 540 and set(antes) <= set(por_dia(pg)[1]), 'E1: el día sigue arrancando a las 09:00: las visitas que ya tenía no se corren', [s['starts'], antes, por_dia(pg)])
        # «Sumar visitas desde las» después de la hora de terminar: no traba
        wz_abrir(pg, 2); wz_dia(pg, 1, on=True, modo='fill', sumar='20:00'); f = filas(pg); chk(f[1] == 'Sin tiempo', 'E2: sumar desde las 20:00 con 19:30 de tope: «Sin tiempo», sin error', f)
        n = txt(pg, '#wdaynote'); chk('se suman otras' not in n and 'se mantienen tus visitas; no queda tiempo para sumar otras' in n, 'E2: y la nota de abajo no promete sumar', n)
        wz_seguir(pg); chk(wz_paso(pg) == [3, ''], 'E2: y se puede seguir', wz_paso(pg)); pg.context.close()

    @sec('G · medidas')
    def _():
        for w, h, mob in ((320, 568, True), (390, 844, True), (1280, 800, False)):
            pg = nueva(ancho=w, alto=h, mobile=mob, prefs=PREF('tranquilo'), extra={'trip': DOS, 'transfers': TREN('15:00', '17:30'), 'cityPrefs': {'roma': PREF('tranquilo', paseo=1)}}); mal = []
            sale = lambda: not pg.evaluate("(() => { const b = document.querySelector('.wzbody'); return document.documentElement.scrollWidth <= innerWidth && b.scrollWidth <= b.clientWidth + 1; })()")
            wz_abrir(pg, 2)
            if sale(): mal.append('paso 2')
            wz_dia_abrir(pg, 2); pg.uncheck('#wd_gen_2'); pg.wait_for_timeout(80)
            if sale(): mal.append('día abierto')
            wz_seguir(pg)
            if sale(): mal.append('paso 3')
            chk(not mal, f'G1: {w} × {h}: nada se sale', mal); pg.context.close()
    for e in ERR:
        for x in e: FAIL('error de página: ' + str(x)[:200])
    print('PAGEERR total:', sum(len(e) for e in ERR)); b.close()
