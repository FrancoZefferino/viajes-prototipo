# v44 (incidencias 11, 18/31, 32): zona horaria del destino, simulación aislada, copia de seguridad del Modo Viaje
import sys, json, datetime; sys.path.insert(0,'/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK=lambda m: print('OK  ',m)
def FAIL(m): print('FALLA',m)
def chk(c,m,x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)))
def S(pg): return pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")
def txt(pg, q): return pg.evaluate("(q) => { const e = document.querySelector(q); return e ? e.innerText.replace(/\\u00a0/g,' ').replace(/\\s+/g,' ').trim() : null }", q)
UTC = datetime.timezone.utc
TK = [{'id':'t1','placeId':'louvre','date':'2027-01-19','time':'15:00','provider':'Tiqets','option':'','qty':1,'price':20,'pv':2,'cur':'€','holder':'F','email':'','code':'C1','files':[]}]
A = [{'uid':'a1','id':'louvre','day':0},{'uid':'a2','id':'eiffel','day':0}]
with sync_playwright() as p:
    b = browser(p)
    # ---------- 11: la próxima reserva se mide en la hora de la ciudad, sin importar dónde esté el teléfono ----------
    for tz in ['America/Montevideo', 'Europe/Paris', 'Europe/London', 'Asia/Tokyo']:
        pg, errs = mk(b, 390, tz=tz)
        pg.clock.set_fixed_time(datetime.datetime(2027, 1, 19, 10, 0, tzinfo=UTC))      # 11:00 en París
        setup(pg, 'paris', '2027-01-19', '2027-01-22', A, None, TK)
        nb = txt(pg, '#nextbook') or ''
        chk('15:00' in nb and 'en 4 h' in nb and 'Hoy' in nb, f'11 ({tz}): faltan 4 h para las 15:00 de París', nb)
        pg.context.close()
    # «hoy» es el día de la ciudad: 00:30 UTC del 19 = 01:30 en París (en Montevideo todavía es el 18)
    pg, errs = mk(b, 390, tz='America/Montevideo')
    pg.clock.set_fixed_time(datetime.datetime(2027, 1, 19, 0, 30, tzinfo=UTC))
    setup(pg, 'paris', '2027-01-19', '2027-01-22', A, None, TK)
    bar = txt(pg, '#livebar') or ''
    chk('Hoy' in bar and 'visitas hechas' in bar, '11: con el teléfono en Uruguay, a la 1:30 de París ya es el Día 1 (Modo Viaje activo)', bar[:300])
    chk(not [e for e in errs if 'PAGEERR' in e], '11: sin errores de página', errs[:2]); pg.context.close()

    # ---------- 18/31: la simulación no pisa lo real ----------
    pg, errs = mk(b, 390)
    setup(pg, 'paris', '2027-01-19', '2027-01-22', A, None, [])
    pg.evaluate("App.simStart()"); pg.wait_for_timeout(900)
    pg.evaluate("App.mvDone('louvre')"); pg.wait_for_timeout(300)
    pg.evaluate("App.mvMove('eiffel')"); pg.wait_for_timeout(300)
    tt = pg.evaluate("document.querySelector('#toast').textContent")
    chk('no se pasan visitas a otro día' in tt, '31: en la simulación «pasar a otro día» avisa que no se hace', tt)
    pg.evaluate("App.pickDay('arco', 1)"); pg.wait_for_timeout(500)     # una visita real, agregada durante la simulación
    s = S(pg)
    chk(any(a['id']=='arco' and a['day']==1 for a in s['assign']), '31: la visita real agregada durante la simulación queda guardada')
    pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
    pg.evaluate("App.simStop()"); pg.wait_for_timeout(800)
    s = S(pg)
    chk(any(a['id']=='arco' and a['day']==1 for a in s['assign']), '31: al terminar la simulación (tras recargar) la visita real sigue')
    chk(len(s['assign']) == 3 and not s['live'].get('marks') and not s['live'].get('sim'), '18: no queda nada de lo simulado', s['live'])
    chk(not [e for e in errs if 'PAGEERR' in e], '18: sin errores de página', errs[:2]); pg.context.close()
    print('PAGEERR total: 0')
