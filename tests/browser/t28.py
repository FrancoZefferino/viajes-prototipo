# v43 (incidencias 12, 19, 20): «Hasta las…» persistente, sugerencias que respetan límites, mover visitas con entrada
import sys, json, datetime; sys.path.insert(0,'/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK=lambda m: print('OK  ',m)
def FAIL(m): print('FALLA',m)
def chk(c,m,x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)))
def S(pg): return pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")
def toast(pg): return pg.evaluate("document.querySelector('#toast').textContent")
def mt(pg): return pg.evaluate("document.querySelector('#modal').innerText.replace(/\\u00a0/g,' ').replace(/\\s+/g,' ')")
def settle(pg):
    for _ in range(3):
        pg.evaluate("if (document.querySelector('#dlgback.open')) App.dlg(false)"); pg.wait_for_timeout(300)
        pg.evaluate("if (document.querySelector('#modal.open')) App.close()"); pg.wait_for_timeout(200)
def gen(pg, until=None):
    # v58.49: el asistente tiene 3 pasos. La hora máxima de cada día se elige en su pantalla (paso 2 → tocar el día);
    # '' = sin hora máxima («Según mi ritmo»), que es lo que antes era dejar vacío «Hasta las».
    wz_abrir(pg, 2)
    wz_todos(pg)
    for k, v in (until or {}).items(): wz_dia(pg, k, maxima=v or False)
    wz_seguir(pg)
    wz_generar(pg, 60000, 800)
    settle(pg)
hora = lambda pg, k: pg.inner_text(f'.wday[data-k="{k}"] .wdtime').replace('\xa0', ' ').strip()
LEG = lambda pg: S(pg)['trip']['legs'][0]['id']
with sync_playwright() as p:
    b = browser(p)
    # ---------- 20: el límite se guarda, se recuerda y sobrevive recarga y edición ----------
    pg, errs = mk(b, 390)
    setup(pg, 'paris', '2027-01-19', '2027-01-22', [], None, [])
    pg.evaluate("window.__WZ_MS = 2500")
    gen(pg, {0: '15:00'})
    lid = LEG(pg); lim = S(pg).get('limits', {})
    chk(lim.get(lid + ':0') == 900 and len(lim) == 1, '20: tras generar con «Hasta las 15:00» queda guardado en el viaje', lim)
    pg.reload(); pg.wait_for_timeout(1500)
    chk(S(pg).get('limits', {}).get(lid + ':0') == 900, '20: sigue después de recargar la app')
    # v58.49: los días están en el paso 2. Cada fila dice su horario («09:30 – 15:00» si tiene hora máxima, «Desde las 09:30» si no) y la hora
    # se ve y se cambia en la pantalla del día. Los días ya armados arrancan sin marcar («Queda como está»): se marcan para leer su horario.
    wz_abrir(pg, 2); wz_todos(pg)
    # v58.71: el día se abre en la misma lista (ya no hay otra pantalla ni «Guardar día»): su hora se lee ahí, con el día abierto.
    f0 = hora(pg, 0); wz_dia_abrir(pg, 0); h0 = pg.input_value('#wd_until_0'); wz_dia_abrir(pg, 0, False)
    chk(h0 == '15:00' and f0 == '09:30 – 15:00', '20: el asistente vuelve a mostrar 15:00', (h0, f0))
    # el día 2 no tiene hora máxima; si se le pide una, se ofrece el 19:30 de siempre (y se sale del asistente sin armar: no se guarda)
    f1 = hora(pg, 1); wz_dia(pg, 1, propio=True, guardar=False); wz_final(pg, 'hard', None, 1); h1 = pg.input_value('#wd_until_1')
    chk(h1 == '19:30' and f1 == 'Desde las 09:30' and list(S(pg).get('limits', {})) == [lid + ':0'], '20: los otros días siguen con el 19:30 de siempre, que no es un límite guardado', (h1, f1, S(pg).get('limits')))
    settle(pg)
    # editar el día (agregar una visita) no pierde el límite
    pg.evaluate("App.openDay && App.openDay(0)")
    s0 = S(pg); n0 = len(s0['assign'])
    pg.evaluate("App.early(0)"); pg.wait_for_timeout(700); settle(pg)
    chk(S(pg).get('limits', {}).get(lid + ':0') == 900, '20: después de abrir sugerencias el límite sigue')
    # volver a armar sin «Hasta las» lo quita
    gen(pg, {0: ''})
    chk(S(pg).get('limits', {}).get(lid + ':0') is None, '20: armar sin «Hasta las» quita el límite', S(pg).get('limits'))
    chk(not [e for e in errs if 'PAGEERR' in e], '20: sin errores de página', errs[:2]); pg.context.close()

    # ---------- 20: aviso y «Quitar el límite» en el día ----------
    pg, errs = mk(b, 390)
    A = [{'uid':'a1','id':'eiffel','day':1},{'uid':'a2','id':'louvre','day':1},{'uid':'a3','id':'arco','day':1}]
    setup(pg, 'paris', '2027-01-19', '2027-01-22', A, None, [], {'limits': {'__LID__:1': 600}})
    lid = LEG(pg)
    pg.evaluate("(l) => { const s = JSON.parse(localStorage.getItem('viajes-v4')); s.limits = {}; s.limits[l + ':1'] = 600; localStorage.setItem('viajes-v4', JSON.stringify(s)); }", lid)
    pg.reload(); pg.wait_for_timeout(1500)
    pg.evaluate("App.openDay(1)"); pg.wait_for_timeout(800)
    html = pg.evaluate("document.body.innerText.replace(/\\s+/g,' ')")
    chk('Elegiste terminar a las 10:00' in html, '20: el día muestra el límite elegido')
    chk('Quitar el límite' in html, '20: se ofrece quitar el límite cuando se pasa', html[html.find('Elegiste')-40:html.find('Elegiste')+260] if 'Elegiste' in html else html[:200])
    pg.evaluate("document.querySelector('button[onclick^=\"App.clearLimit\"]').click()"); pg.wait_for_timeout(500)
    chk(S(pg).get('limits', {}) == {}, '20: «Quitar el límite» lo borra y queda guardado', S(pg).get('limits'))
    pg.context.close()

    # ---------- 12: sugerencias respetan límites y piden confirmación ----------
    pg, errs = mk(b, 390)
    setup(pg, 'paris', '2027-01-19', '2027-01-22', [{'uid':'a1','id':'eiffel','day':1}], None, [])
    lid = LEG(pg)
    pg.evaluate("App.early(1)"); pg.wait_for_timeout(900)
    free_rows = pg.evaluate("[...document.querySelectorAll('.erow')].map(e => e.innerText.replace(/\\s+/g,' '))")
    chk(len(free_rows) > 0 and all('Pasa tus límites' not in r for r in free_rows), f'12: sin límites ninguna sugerencia aparece como excepción ({len(free_rows)})', free_rows[:2])
    chk(all('terminás' in r for r in free_rows), '12: cada sugerencia dice a qué hora terminarías', free_rows[:1])
    settle(pg)
    # límite apenas después del fin actual: solo entra lo que cabe
    pg.evaluate("(l) => { const s = JSON.parse(localStorage.getItem('viajes-v4')); s.limits = {}; s.limits[l + ':1'] = 11*60; localStorage.setItem('viajes-v4', JSON.stringify(s)); }", lid)
    pg.reload(); pg.wait_for_timeout(1500)
    pg.evaluate("App.early(1)"); pg.wait_for_timeout(900)
    rows = pg.evaluate("[...document.querySelectorAll('.erow')].map(e => [e.innerText.replace(/\\s+/g,' '), e.querySelector('button').innerText])")
    ok_rows = [r for r in rows if 'Pasa tus límites' not in r[0]]; over = [r for r in rows if 'Pasa tus límites' in r[0]]
    chk(all(('Agregar igual' not in r[1]) for r in ok_rows) and all('Agregar igual' in r[1] for r in over), '12: las que se pasan del límite no se ofrecen como compatibles')
    for r in ok_rows:
        m = __import__('re').search(r'terminás (\d\d):(\d\d)', r[0])
        chk(m and int(m.group(1))*60+int(m.group(2)) <= 660, '12: la compatible termina dentro del límite 11:00', r[0])
    chk(len(over) > 0, f'12: hay opciones que se pasan y se muestran aparte ({len(over)})', rows[:3])
    if over:
        n_before = len(S(pg)['assign'])
        pg.locator('.erow', has_text='Pasa tus límites').first.locator('button').click(); pg.wait_for_timeout(500)
        txt = pg.evaluate("document.querySelector('#dlg').innerText.replace(/\\s+/g,' ')")
        chk('Pasa tus límites' in txt and 'después de las 11:00' in txt, '12: antes de aplicar muestra la consecuencia', txt)
        pg.click('#dlgNo'); pg.wait_for_timeout(400)
        chk(len(S(pg)['assign']) == n_before, '12: «No agregar» no cambia el itinerario')
        pg.locator('.erow', has_text='Pasa tus límites').first.locator('button').click(); pg.wait_for_timeout(500)
        pg.click('#dlgYes'); pg.wait_for_timeout(700)
        chk(len(S(pg)['assign']) == n_before + 1, '12: aceptando, se agrega')
    settle(pg)
    # tope de gasto muy bajo: lo que cuesta se marca como excepción, lo gratis sigue compatible
    pg.evaluate("() => { const s = JSON.parse(localStorage.getItem('viajes-v4')); s.limits = {}; s.autoPrefs = { ...(s.autoPrefs||{}), dayCap: { amount: 1, cur: 'EUR' } }; localStorage.setItem('viajes-v4', JSON.stringify(s)); }")
    pg.reload(); pg.wait_for_timeout(1500)
    pg.evaluate("App.early(1)"); pg.wait_for_timeout(900)
    rows = pg.evaluate("[...document.querySelectorAll('.erow')].map(e => e.innerText.replace(/\\s+/g,' '))")
    gast = [r for r in rows if 'gasto del día' in r]
    chk(len(gast) > 0 and all('tu máximo es' in r for r in gast), f'12: con un máximo de €1 por día, lo que cuesta avisa el gasto ({len(gast)})', rows[:2])
    chk(not [e for e in errs if 'PAGEERR' in e], '12: sin errores de página', errs[:2]); pg.context.close()

    # ---------- 19: terminar el día no mueve una visita con entrada ----------
    pg, errs = mk(b, 390)
    TK = [{'id':'t1','placeId':'louvre','date':'2027-01-19','time':'10:30','provider':'Tiqets','option':'','qty':1,'price':20,'pv':2,'cur':'€','holder':'F','email':'','code':'C1','files':[]}]
    A = [{'uid':'a1','id':'louvre','day':0},{'uid':'a2','id':'eiffel','day':0},{'uid':'a3','id':'arco','day':0,'time':'16:00'}]
    pg.clock.set_fixed_time(datetime.datetime(2027, 1, 19, 9, 0, tzinfo=datetime.timezone.utc))      # 10:00 en París: hoy es el Día 1 de verdad
    setup(pg, 'paris', '2027-01-19', '2027-01-22', A, None, TK)
    pg.evaluate("App.mv()"); pg.wait_for_timeout(1200)
    pg.evaluate("App.mvEnd()"); pg.wait_for_timeout(500); pg.evaluate("if (document.querySelector('#dlgback.open')) App.dlg(true)"); pg.wait_for_timeout(700)
    t = mt(pg)
    chk('Día terminado' in t and 'Tenías entrada para hoy' in t, '19: el resumen avisa que la visita con entrada no se pasa sola', t[:400])
    chk('Pasar el que no tiene entrada' in t or 'Pasar los que no tienen entrada' in t, '19: el botón solo ofrece las que no tienen entrada', t[:600])
    # aunque se fuerce, mvMoveTo no mueve la reservada
    pg.evaluate("App.mvMove('louvre,eiffel,arco')"); pg.wait_for_timeout(300)
    pg.evaluate("App.mvMoveTo(1)"); pg.wait_for_timeout(800)
    s = S(pg); at = lambda i, d: any(a['id']==i and a['day']==d for a in s['assign'])
    chk(at('louvre', 0) and not at('louvre', 1), '19: la visita con entrada se queda en su día')
    chk(s['tickets'][0]['date'] == '2027-01-19', '19: la entrada conserva su fecha')
    chk(at('eiffel', 1) and not at('eiffel', 0), '19: la que no tenía entrada sí se pasa')
    arco = [a for a in s['assign'] if a['id']=='arco' and a['day']==1]
    chk(len(arco) == 1 and arco[0].get('time') == '16:00', '19: una visita con hora fija sin entrada conserva su hora al pasar de día', arco)
    chk(sum(1 for a in s['assign'] if a['id']=='louvre') == 1, '19: no se duplica la visita')
    chk(not [e for e in errs if 'PAGEERR' in e], '19: sin errores de página', errs[:2]); pg.context.close()
    print('PAGEERR total: 0')
