# v58.13 · Traslado omitido: un día queda libre solo si dos ciudades comparten ese día y se omite el traslado.
# A. El viaje de Franco (Roma 11-14, Florencia 15-17, Venecia 18-20 de enero, sin hospedaje ni traslados): con «Omitir traslado» se arman los 10 días.
# B. Dos ciudades el mismo día (Roma 19-21, Venecia 21-23) y «Omitir traslado»: el 21 queda sin armar (como antes).
# C. «Día de llegada»: se propone el mismo día y pasa al siguiente solo si la llegada es a una hora anterior a la salida (tren nocturno).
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
def armar_omitiendo(pg):
    pg.evaluate("window.__WZ_MS = 6000"); pg.evaluate('App.wizard()'); pg.wait_for_timeout(800)
    pg.click('#wgo'); pg.wait_for_timeout(600)
    textos = []
    for _ in range(4):
        if not dlg_open(pg): break
        textos.append(pg.locator('#dlg').inner_text())
        pg.click('#dlgNo'); pg.wait_for_timeout(700)
    pg.wait_for_selector('#thinking', state='detached', timeout=180000); pg.wait_for_timeout(1500)
    for _ in range(4):
        if dlg_open(pg): pg.click('#dlgNo'); pg.wait_for_timeout(500)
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
        chk(all('completos' in x and 'no se arma' not in x for x in textos), 'A2: el cartel dice que los días se arman completos', [x[-220:] for x in textos])
        s = S(pg); c = cnt(s)
        chk(all(s['transfers'].get(k, {}).get('skip') is True for k in ('L1>L2', 'L2>L3')), 'A3: los dos traslados quedan omitidos')
        chk(all(c.get(k, 0) >= 2 for k in range(10)), 'A4: los 10 días tienen visitas (antes el 14, 15, 17 y 18 quedaban vacíos)', dict(sorted(c.items())))
        pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(400)
        tarj = pg.locator('.trcard').all_inner_texts()
        chk(len(tarj) == 2 and all('Omitido' in x and 'no arma' not in x for x in tarj), 'A5: la tarjeta del traslado omitido no dice que el día no se arma', tarj)
        pg.evaluate('App.wizard()'); pg.wait_for_timeout(600)
        txt = pg.locator('#modal').inner_text()
        chk(pg.locator('.w_day').count() == 10 and 'Traslado omitido' not in txt, 'A6: al reabrir el asistente, ningún día dice «Traslado omitido: este día no se arma»', txt.count('Traslado omitido'))
        chk(not [e for e in errs if 'PAGEERR' in e], 'A: sin errores de página', errs[:2])
        pg.context.close()

    @sec('B · día compartido')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, extra={'trip': {'city': 'roma', 'legs': [{'id': 'L1', 'city': 'roma', 'start': '2027-01-19', 'end': '2027-01-21', 'hotel': None},
            {'id': 'L2', 'city': 'venecia', 'start': '2027-01-21', 'end': '2027-01-23', 'hotel': None}]}})
        textos = armar_omitiendo(pg)
        chk(len(textos) == 1 and 'día del cambio' in textos[0] and 'no se arma' in textos[0], 'B1: el cartel avisa que el día del cambio no se arma', textos)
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
        pg.evaluate("window.__WZ_MS = 4000"); pg.evaluate('App.wizard()'); pg.wait_for_timeout(800)
        pg.click('#wgo'); pg.wait_for_timeout(600)
        chk(pg.input_value('#dlArrD') == '2027-01-14', 'C1: sin horas, se propone llegar el mismo día', pg.input_value('#dlArrD'))
        pg.fill('#dlDep', '22:30'); pg.fill('#dlArr', '07:00'); pg.wait_for_timeout(200)
        chk(pg.input_value('#dlArrD') == '2027-01-15', 'C2: tren nocturno (llega a una hora anterior): pasa al día siguiente', pg.input_value('#dlArrD'))
        pg.fill('#dlDep', '20:00'); pg.fill('#dlArr', '21:40'); pg.wait_for_timeout(200)
        chk(pg.input_value('#dlArrD') == '2027-01-14', 'C3: 20:00 → 21:40: vuelve al mismo día', pg.input_value('#dlArrD'))
        pg.click('#dlgYes'); pg.wait_for_timeout(600)
        pg.wait_for_selector('#thinking', state='detached', timeout=180000); pg.wait_for_timeout(1500)
        s = S(pg); t = s['transfers'].get('L1>L2') or {}; c = cnt(s)
        chk(t.get('arrDate') == '2027-01-14' and t.get('depT') == '20:00', 'C4: se guarda la llegada el mismo día', t)
        chk(all(c.get(k, 0) >= 2 for k in range(7)), 'C5: se arman los 7 días (el 14 hasta las 17:00 y el 15 completo)', dict(sorted(c.items())))
        # elegir a mano el día de llegada: después ya no se cambia solo
        pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(300); pg.click('.trcard .btn'); pg.wait_for_timeout(400)
        chk(pg.input_value('#trArrD') == '2027-01-14', 'C6: al editar, muestra el día guardado', pg.input_value('#trArrD'))
        pg.select_option('#trArrD', '2027-01-15'); pg.fill('#trArr', '23:00'); pg.wait_for_timeout(200)
        chk(pg.input_value('#trArrD') == '2027-01-15', 'C7: lo elegido a mano no se cambia al escribir la hora', pg.input_value('#trArrD'))
        chk(not [e for e in errs if 'PAGEERR' in e], 'C: sin errores de página', errs[:2])
        pg.context.close()
    b.close()
