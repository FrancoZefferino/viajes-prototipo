# v58.13 · Traslado omitido: un día queda libre solo si dos ciudades comparten ese día y se omite el traslado.
# A. El viaje de Franco (Roma 11-14, Florencia 15-17, Venecia 18-20 de enero, sin hospedaje ni traslados): con «Omitir traslado» se arman los 10 días.
# B. Dos ciudades el mismo día (Roma 19-21, Venecia 21-23) y «Omitir traslado»: el 21 queda sin armar (como antes).
# C. «Día de llegada»: se propone el mismo día y pasa al siguiente solo si la llegada es a una hora anterior a la salida (tren nocturno), también al editar
#    y después de un error; la tarjeta y el aviso dicen que el primer día en la ciudad nueva se arma completo.
# D. Un día de llegada elegido a mano no se cambia solo (ni al editar).
# tiempo-maximo: 600
import sys, json; sys.path.insert(0, '/tmp/h8')
from h import *
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:300]))
def sec(nombre):
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:160])
    return deco
def S(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
def cnt(s):
    c = {}
    for a in s['assign']: c[a['day']] = c.get(a['day'], 0) + 1
    return c
def dlg_open(pg): return pg.evaluate("document.querySelector('#dlgback').classList.contains('open')")
def cerrar_dlg(pg):   # v58.15: la ventana de avisos «Itinerario listo» no tiene «No»: se cierra con «Entendido»; las demás, con «No» como siempre
    pg.click('#dlgNo' if pg.locator('#dlgNo').count() else '#dlgYes')
def armar_omitiendo(pg):
    # v58.49: los traslados que faltan se piden al continuar el paso 2 («Días y horarios»); una vez resueltos se pasa al paso 3, y ahí se genera.
    # Antes se pedían al tocar «Crear mi itinerario», que estaba en la misma ventana que los días.
    wz_abrir(pg, 2, ms=6000); pg.wait_for_timeout(420)
    pg.click('#wznext'); pg.wait_for_timeout(900)   # «Omitir traslado» no responde en los primeros 0,8 s de cada pantalla
    textos = []
    for _ in range(4):   # v58.63: cada traslado que falta se pide en su pantalla (antes, un cartel); se omite con «Omitir traslado»
        if wz_paso(pg)[1] != 'tr': break
        textos.append(pg.locator('#modal').inner_text())
        pg.click('#trskip'); pg.wait_for_timeout(900)
    pg.wait_for_selector('.wz[data-step="3"]:not([data-sub])', timeout=8000)
    wz_lanzar(pg); pg.wait_for_timeout(600)
    pg.wait_for_selector('#thinking', state='detached', timeout=180000); pg.wait_for_timeout(1500)
    for _ in range(4):
        if dlg_open(pg): cerrar_dlg(pg); pg.wait_for_timeout(500)
    return textos

with sync_playwright() as p:
    b = browser(p)

    @sec('A · días separados')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, extra={'trip': {'city': 'roma', 'legs': [{'id': 'L1', 'city': 'roma', 'start': '2027-01-11', 'end': '2027-01-14', 'hotel': None},
            {'id': 'L2', 'city': 'florencia', 'start': '2027-01-15', 'end': '2027-01-17', 'hotel': None},
            {'id': 'L3', 'city': 'venecia', 'start': '2027-01-18', 'end': '2027-01-20', 'hotel': None}]}})
        textos = armar_omitiendo(pg)
        chk(len(textos) == 2, 'A1: pregunta por los dos traslados', len(textos))
        # v58.63 (texto acordado con Franco): con cada ciudad en sus días, «Si lo omitís, no se reserva tiempo para viajar.» (antes: «…se arman completos, como si viajaras de noche»)
        chk(all('Si lo omitís, no se reserva tiempo para viajar.' in x and 'sin armar' not in x for x in textos), 'A2: la pantalla dice que, si se omite, no se reserva tiempo para viajar (y no que un día queda sin armar)', [x[-220:] for x in textos])
        s = S(pg); c = cnt(s)
        chk(all(s['transfers'].get(k, {}).get('skip') is True for k in ('L1>L2', 'L2>L3')), 'A3: los dos traslados quedan omitidos')
        chk(all(c.get(k, 0) >= 2 for k in range(10)), 'A4: los 10 días tienen visitas (antes el 14, 15, 17 y 18 quedaban vacíos)', dict(sorted(c.items())))
        pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(400)
        tarj = pg.locator('.trcard').all_inner_texts()
        chk(len(tarj) == 2 and all('Omitido' in x and 'no arma' not in x for x in tarj), 'A5: la tarjeta del traslado omitido no dice que el día no se arma', tarj)
        wz_abrir(pg, 2); pg.wait_for_timeout(300)   # v58.49: los días están en el paso 2
        txt = pg.locator('#modal').inner_text()
        chk(pg.locator('.wz .w_day').count() == 10 and 'Traslado omitido' not in txt, 'A6: al reabrir el asistente, ningún día dice «Traslado omitido: este día no se arma»', txt.count('Traslado omitido'))
        chk(not [e for e in errs if 'PAGEERR' in e], 'A: sin errores de página', errs[:2])
        pg.context.close()

    @sec('B · día compartido')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, extra={'trip': {'city': 'roma', 'legs': [{'id': 'L1', 'city': 'roma', 'start': '2027-01-19', 'end': '2027-01-21', 'hotel': None},
            {'id': 'L2', 'city': 'venecia', 'start': '2027-01-21', 'end': '2027-01-23', 'hotel': None}]}})
        textos = armar_omitiendo(pg)
        # v58.63 (texto acordado con Franco): «Si lo omitís, el 21 de enero queda sin armar.» (antes: «…el jueves, 21 de enero (día del cambio) no se arma»)
        chk(len(textos) == 1 and 'Si lo omitís, el 21 de enero queda sin armar.' in textos[0], 'B1: la pantalla avisa que el día del cambio (21 de enero) queda sin armar', textos)
        c = cnt(S(pg))
        chk(c.get(2, 0) == 0 and c.get(3, 0) == 0, 'B2: el 21 (en Roma y en Venecia) queda sin armar', dict(sorted(c.items())))
        chk(all(c.get(k, 0) >= 2 for k in (0, 1, 4, 5)), 'B3: el resto se arma', dict(sorted(c.items())))
        chk(not [e for e in errs if 'PAGEERR' in e], 'B: sin errores de página', errs[:2])
        pg.context.close()

    @sec('C · día de llegada')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, extra={'trip': {'city': 'roma', 'legs': [{'id': 'L1', 'city': 'roma', 'start': '2027-01-11', 'end': '2027-01-14', 'hotel': None},
            {'id': 'L2', 'city': 'florencia', 'start': '2027-01-15', 'end': '2027-01-17', 'hotel': None}]}})
        # v58.49: el traslado que falta se pide al continuar el paso 2
        wz_abrir(pg, 2, ms=4000); pg.wait_for_timeout(420)
        pg.click('#wznext'); pg.wait_for_timeout(600)
        chk(pg.input_value('#trArrD') == '2027-01-14', 'C1: sin horas, se propone llegar el mismo día', pg.input_value('#trArrD'))
        # después de un error (falta la llegada) el día sigue acomodándose solo
        pg.fill('#trDep', '22:30'); pg.click('#trgo'); pg.wait_for_timeout(500)
        chk(wz_paso(pg) == [2, 'tr'] and 'Falta' in pg.locator('#trErr').inner_text(), 'C2: sin hora de llegada, la pantalla avisa el error y no avanza')
        pg.fill('#trArr', '07:00'); pg.wait_for_timeout(200)
        chk(pg.input_value('#trArrD') == '2027-01-15', 'C3: tren nocturno (llega a una hora anterior), también después del error: pasa al día siguiente', pg.input_value('#trArrD'))
        pg.fill('#trDep', '20:00'); pg.fill('#trArr', '21:40'); pg.wait_for_timeout(200)
        chk(pg.input_value('#trArrD') == '2027-01-14', 'C4: 20:00 → 21:40: vuelve al mismo día', pg.input_value('#trArrD'))
        pg.click('#trgo'); pg.wait_for_timeout(600)
        wz_lanzar(pg); pg.wait_for_timeout(600)   # v58.49: con el traslado guardado se sigue al paso 3; ahí se genera
        pg.wait_for_selector('#thinking', state='detached', timeout=180000); pg.wait_for_timeout(1500)
        s = S(pg); t = s['transfers'].get('L1>L2') or {}; c = cnt(s)
        chk(t.get('arrDate') == '2027-01-14' and t.get('depT') == '20:00' and not t.get('arrPick'), 'C5: se guarda la llegada el mismo día, como propuesta (no elegida a mano)', t)
        chk(all(c.get(k, 0) >= 2 for k in range(7)), 'C6: se arman los 7 días', dict(sorted(c.items())))
        # v58.72: los paseos a pie vienen prendidos y el armado puede traer un aviso («Por cercanía, Día 1 tiene 2 paseos…»): se cierra, como la persona
        if dlg_open(pg): cerrar_dlg(pg); pg.wait_for_timeout(300)
        pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(300)
        tj = pg.locator('.trcard').inner_text()
        chk('primer día se arma completo' in tj and 'hasta las 23:40' not in tj, 'C7: la tarjeta dice que el primer día en Florencia se arma completo', tj[-200:])
        # al editar un traslado guardado con el día propuesto, el día sigue acomodándose con las horas
        pg.click('.trcard .btn'); pg.wait_for_timeout(400)
        w = pg.locator('#trWin').inner_text()
        # v58.64: el texto de la llegada pasó de «se arma desde las…» a «se puede armar desde las…»: se mira que no aparezca ninguno de los dos
        chk(pg.input_value('#trArrD') == '2027-01-14' and 'primer día se arma completo' in w and 'se arma desde' not in w and 'armar desde' not in w, 'C8: al editar, día guardado y aviso correcto debajo de los campos', (pg.input_value('#trArrD'), w))
        pg.fill('#trDep', '22:30'); pg.fill('#trArr', '07:00'); pg.wait_for_timeout(200)
        chk(pg.input_value('#trArrD') == '2027-01-15', 'C9: al editar, un nocturno pasa al día siguiente', pg.input_value('#trArrD'))
        chk(not [e for e in errs if 'PAGEERR' in e], 'C: sin errores de página', errs[:2])
        pg.context.close()

    @sec('D · día elegido a mano')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, extra={'trip': {'city': 'roma', 'legs': [{'id': 'L1', 'city': 'roma', 'start': '2027-01-11', 'end': '2027-01-14', 'hotel': None},
            {'id': 'L2', 'city': 'florencia', 'start': '2027-01-15', 'end': '2027-01-17', 'hotel': None}]}})
        pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(300); pg.click('.trcard .btn'); pg.wait_for_timeout(400)
        chk(pg.input_value('#trArrD') == '2027-01-14', 'D1: traslado nuevo: se propone el mismo día', pg.input_value('#trArrD'))
        pg.select_option('#trArrD', '2027-01-15'); pg.fill('#trDep', '20:00'); pg.fill('#trArr', '21:40'); pg.wait_for_timeout(200)
        chk(pg.input_value('#trArrD') == '2027-01-15', 'D2: lo elegido a mano no se cambia al escribir las horas', pg.input_value('#trArrD'))
        pg.evaluate('App.trSave()'); pg.wait_for_timeout(500)
        t = S(pg)['transfers'].get('L1>L2') or {}
        chk(t.get('arrDate') == '2027-01-15' and t.get('arrPick') is True, 'D3: se guarda como elegido a mano', t)
        pg.click('.trcard .btn'); pg.wait_for_timeout(400)
        pg.fill('#trArr', '23:00'); pg.wait_for_timeout(200)
        chk(pg.input_value('#trArrD') == '2027-01-15', 'D4: al editar, lo elegido a mano se mantiene', pg.input_value('#trArrD'))
        chk(not [e for e in errs if 'PAGEERR' in e], 'D: sin errores de página', errs[:2])
        pg.context.close()
    b.close()
