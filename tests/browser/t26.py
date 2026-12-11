# v40: adjuntos compartidos al duplicar (01), restaurar en una instalación nueva (17), simulación del Modo Viaje (18)
import sys, json, re; sys.path.insert(0,'/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK=lambda m: print('OK  ',m)
def FAIL(m): print('FALLA',m)
def chk(c,m,x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)))
def S(pg): return pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")
def idbKeys(pg): return pg.evaluate("""() => new Promise(res => { const r = indexedDB.open('viajes-adj'); r.onerror = () => res(null); r.onsuccess = () => { const db = r.result; if (!db.objectStoreNames.contains('files')) return res([]); const q = db.transaction('files').objectStore('files').getAllKeys(); q.onsuccess = () => res(q.result); }; })""")
def putIdb(pg, key):
    pg.evaluate("""(k) => new Promise((res, rej) => { const r = indexedDB.open('viajes-adj', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => { const tx = r.result.transaction('files', 'readwrite'); tx.objectStore('files').put({ blob: new Blob(['%PDF-1.4 prueba'], { type: 'application/pdf' }), name: 'e.pdf' }, k); tx.oncomplete = () => res(1); tx.onerror = () => rej(1); }; })""", key)
import time as _t
OLDID = 'f' + format(int(_t.time()*1000) - 3600000, 'x') + 'abcd'
OLDID = 'f' + __import__('numpy').base_repr(int(_t.time()*1000) - 3600000, 36).lower() + 'abcd'
TK = [{'id':'t1','placeId':'louvre','date':'2027-01-20','time':'10:00','provider':'Tiqets','option':'','qty':1,'price':20,'cur':'€','holder':'F','email':'','code':'C1','files':[{'id':OLDID,'name':'e.pdf','type':'application/pdf','size':15,'k':'pdf'}]}]
with sync_playwright() as p:
    b = browser(p)
    # ---------- 01 ----------
    pg, errs = mk(b, 390)
    setup(pg, 'paris', '2027-01-19', '2027-01-25', [{'uid':'a1','id':'louvre','day':1}], None, TK)
    putIdb(pg, OLDID); pg.wait_for_timeout(300)
    orig = pg.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1')).active")
    pg.evaluate("App.profileTab ? 0 : 0"); pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(500)
    pg.evaluate(f"App.tripMenu('{orig}')"); pg.wait_for_timeout(300); pg.evaluate("App.tripDup()"); pg.wait_for_timeout(600)
    reg = pg.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1'))"); dup = [t['id'] for t in reg['list'] if t['id'] != orig][0]
    chk(len(reg['list']) == 2, '01: se duplicó el viaje')
    pg.evaluate(f"App.tripMenu('{dup}')"); pg.wait_for_timeout(300); pg.evaluate(f"App.tripOpen('{dup}')"); pg.wait_for_timeout(900)
    chk(S(pg)['tid'] == dup and S(pg)['tickets'][0]['files'][0]['id'] == OLDID, '01: en la copia, la entrada tiene su adjunto')
    pg.evaluate("App.ticket('t1')"); pg.wait_for_timeout(600)
    pg.evaluate(f"App.tkFileDel('t1','{OLDID}')"); pg.wait_for_timeout(300); pg.evaluate("App.dlg(true)"); pg.wait_for_timeout(900)
    chk(S(pg)['tickets'][0]['files'] == [], '01: se quitó de la copia')
    chk(OLDID in (idbKeys(pg) or []), '01: el archivo SIGUE en el dispositivo (el original lo usa)', idbKeys(pg))
    pg.evaluate("App.close()"); pg.wait_for_timeout(200)
    pg.evaluate(f"App.tab('profile')"); pg.wait_for_timeout(300); pg.evaluate(f"App.tripMenu('{orig}')"); pg.wait_for_timeout(300); pg.evaluate(f"App.tripOpen('{orig}')"); pg.wait_for_timeout(900)
    chk(S(pg)['tid'] == orig and S(pg)['tickets'][0]['files'][0]['id'] == OLDID, '01: el original conserva su referencia')
    # ahora quitarlo también del original → recién ahí se borra
    pg.evaluate("App.ticket('t1')"); pg.wait_for_timeout(500); pg.evaluate(f"App.tkFileDel('t1','{OLDID}')"); pg.wait_for_timeout(300); pg.evaluate("App.dlg(true)"); pg.wait_for_timeout(900)
    chk(OLDID not in (idbKeys(pg) or []), '01: al quitar la última referencia el archivo se borra', idbKeys(pg))
    chk(not [e for e in errs if 'PAGEERR' in e], '01: sin errores de página', errs[:2])
    pg.context.close()
    # ---------- 17 ----------
    pg, errs = mk(b, 390)
    pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(800)
    def tripState(city, start, end, uid):
        return {'onboarded':True,'restOff':True,'trip':{'city':city,'legs':[{'id':'L','city':city,'start':start,'end':end,'hotel':None}],'start':start,'days':3},'assign':[{'uid':uid,'id':'eiffel' if city=='paris' else 'colosseo','day':0,'after':'13:00','auto':True},{'uid':uid+'x','id':'louvre' if city=='paris' else 'pantheon','day':9999}],'tickets':[],
                'live':{'sim':None,'marks':{'L:0|eiffel':'done'},'ended':{'L:0':True},'order':{},'eta':{},'last':{}}}
    bk = {'kind':'easy-tripsy-copia','v':1,'app':'Easy Tripsy','version':'39','at':'2026-12-10T10:00:00Z','settings':{'cur':'EUR'},'trips':[{'name':'París','state':tripState('paris','2027-01-19','2027-01-21','ua')},{'name':'Roma','state':tripState('roma','2027-02-02','2027-02-04','ub')}]}
    open('/tmp/h8/bk26.json','w').write(json.dumps(bk))
    pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(500)
    pg.evaluate("App.appInfo('bak')"); pg.wait_for_timeout(500)
    pg.set_input_files('#bkFile', '/tmp/h8/bk26.json'); pg.wait_for_timeout(600); pg.evaluate("App.dlg(true)"); pg.wait_for_timeout(1200)
    pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(600)
    rows = pg.evaluate("document.querySelectorAll('.mytrips .trow').length")
    chk(rows == 2, '17: después de restaurar en una instalación nueva, Mis viajes muestra los 2 viajes', rows)
    pg.evaluate("App.appInfo('bak')"); pg.wait_for_timeout(500)
    btn = pg.evaluate("[...document.querySelectorAll('#modal button')].find(b => /Guardar copia/.test(b.textContent))")
    txt = pg.evaluate("(([...document.querySelectorAll('#modal button')].find(b => /Guardar copia/.test(b.textContent)) || {}).textContent || '').replace(/\\s+/g,' ').trim()")
    dis = pg.evaluate("!!([...document.querySelectorAll('#modal button')].find(b => /Guardar copia/.test(b.textContent)) || {}).disabled")
    chk('2 viajes' in txt and not dis, '17: se puede guardar una copia de los 2 viajes (y el de ejemplo no cuenta)', (txt, dis))
    # ida y vuelta: lo que se restauró conserva horarios, visitas fuera del viaje y progreso (14)
    reg = pg.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1'))")
    act = S(pg)
    chk(act['onboarded'] is True, '17: quedó abierto un viaje de verdad', act.get('onboarded'))
    a0 = [a for a in act['assign'] if a['id'] in ('eiffel','colosseo')]
    chk(a0 and a0[0].get('after') == '13:00' and a0[0].get('auto') is True, '14: se conserva «después de las» y lo automático', act['assign'])
    chk(any(a['day'] == 9999 for a in act['assign']), '14: se conserva la visita que quedó fuera de las fechas', act['assign'])
    chk(any(v == 'done' for v in (act.get('live') or {}).get('marks', {}).values()) and (act.get('live') or {}).get('ended'), '14: se conserva el progreso del Modo Viaje', act.get('live'))
    pg.context.close()
    # ---------- 18 ----------
    pg, errs = mk(b, 390)
    setup(pg, 'paris', '2027-01-19', '2027-01-25', [{'uid':'a1','id':'louvre','day':0},{'uid':'a2','id':'orsay','day':0},{'uid':'a3','id':'eiffel','day':1}], None, [])
    before = S(pg); before_assign = json.dumps(before['assign'], sort_keys=True); before_live = json.dumps(before.get('live'), sort_keys=True)
    pg.evaluate("App.simStart()"); pg.wait_for_timeout(700)
    pg.evaluate("App.mvDone('louvre')"); pg.wait_for_timeout(300)
    pg.evaluate("App.mvMove('orsay')"); pg.wait_for_timeout(300); pg.evaluate("App.mvMoveTo(2)"); pg.wait_for_timeout(500)
    pg.evaluate("App.mvEnd()"); pg.wait_for_timeout(300)
    if pg.evaluate("document.querySelector('#dlgback').classList.contains('open')"): pg.evaluate("App.dlg(true)"); pg.wait_for_timeout(500)
    mid = S(pg)
    sp = (mid['live'].get('sim') or {}).get('parts') or {}
    chk(sp.get('ended') and any(v == 'done' for v in sp.get('marks', {}).values()), '18: (control) lo simulado queda dentro de la simulación', mid['live'])
    chk(json.dumps(mid['assign'], sort_keys=True) == before_assign and not mid['live'].get('ended') and not mid['live'].get('marks'), '18/31: durante la simulación el viaje real (visitas y progreso) no cambia, ni siquiera «pasar a otro día»')
    # cerrar y reabrir la app en medio de la simulación: sigue la simulación y el viaje real no se tocó todavía
    pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1200)
    pg.evaluate("App.simStop()"); pg.wait_for_timeout(700)
    after = S(pg)
    chk(json.dumps(after['assign'], sort_keys=True) == before_assign, '18: al terminar la simulación las visitas quedan como antes', after['assign'])
    lv = after.get('live') or {}
    chk(not lv.get('marks') and not lv.get('ended') and not lv.get('order') and not lv.get('sim'), '18: sin marcas, sin día terminado, sin orden recalculado, sin simulación', lv)
    chk(not [e for e in errs if 'PAGEERR' in e], '18: sin errores de página', errs[:2])
    pg.context.close()
    b.close()
print('listo')
