# tiempo-maximo: 1500
# v58.72 · Lo que «Planificación inteligente» trae puesto (pedido de Franco del 31/12/2026: «que venga seteado así pero que lo puedan modificar»):
# A. El horario recomendado: 09:00 a 19:30 (20:30 en Intenso), con su texto; lo que se cambia a mano, queda. Un viaje de antes con otra hora elegida la conserva.
# B. El itinerario: arranca a las 09:00, respeta la hora de terminar y «Mi viaje» no dice «Elegiste…» de algo que no se eligió; de lo elegido, sí.
# C. El día que se llega: a la tarde se aprovecha; si no queda tiempo, se dice antes (en la fila) y después (en «Itinerario listo»), y nunca traba.
# D. «Paseos a pie» prendido según los intereses, ciudad por ciudad; apagarlo a mano se recuerda.
# E. Un día que se completa sigue arrancando a su hora.
# Para correr una sola sección: T90_SOLO=C python3 tests/browser/t90.py
import sys, json, os; sys.path.insert(0, '/tmp/h8')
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
        chk(s['limits'] == {'L:1': 1020} and 'general' not in sl[1] and sl[0].get('general') is True, 'B5: la hora propia de un día sí es especial: ese día no se mueve, y se guarda', [s['limits'], sl]); pg.context.close()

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

    @sec('E · completar un día')
    def _():
        pg = nueva(); wz_abrir(pg, 3, ms=2000); wz_generar(pg); cierra(pg); antes = por_dia(pg)[1]; wz_abrir(pg, 2)
        for k in range(3): pg.uncheck(f'.wz .w_day[value="{k}"]')
        wz_dia(pg, 1, on=True, modo='fill'); f = filas(pg); chk(f[1].endswith(' – 19:30') and f[0] == 'Queda como está', 'E1: un día que se completa dice desde cuándo suma y hasta qué hora', f); wz_seguir(pg); wz_generar(pg); cierra(pg); s = S(pg)
        chk(s['starts'].get('L:1') == 540 and set(antes) <= set(por_dia(pg)[1]), 'E1: el día sigue arrancando a las 09:00: las visitas que ya tenía no se corren', [s['starts'], antes, por_dia(pg)])
        # «Sumar visitas desde las» después de la hora de terminar: no traba
        wz_abrir(pg, 2); wz_dia(pg, 1, on=True, modo='fill', sumar='20:00'); f = filas(pg); chk(f[1] == 'Sin tiempo', 'E2: sumar desde las 20:00 con 19:30 de tope: «Sin tiempo», sin error', f)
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
