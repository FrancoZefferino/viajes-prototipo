import sys, json, re; sys.path.insert(0,'/tmp/h8')
from h import *
OUT='/tmp/h8/s/'
_mk=mk; ALL=[]
def mk(*a, **k):
    pg, errs = _mk(*a, **k); ALL.append(errs); return pg, errs
OK=lambda m: print('OK  ',m)
def FAIL(m): print('FALLA',m)
def chk(c,m,x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)))
def S(pg): return pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")
RATES={'amount':1,'base':'EUR','date':'2026-12-09','rates':{'USD':1.2,'GBP':0.8,'CZK':25}}
def mockrates(pg):
    pg.route('**/api.frankfurter.dev/**', lambda r: r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin':'*'}, body=json.dumps(RATES)))
def noover(pg):
    return pg.evaluate("""() => { const w = innerWidth, d = document.documentElement.scrollWidth;
      const m = document.querySelector('#modal.open'); return [d <= w + 1, m ? m.scrollWidth <= m.clientWidth + 1 : true, d, w]; }""")
def prices(pg):   # precio por persona de cada lugar asignado, por día
    return pg.evaluate("""() => { const s = JSON.parse(localStorage.getItem('viajes-v4')); return s.assign.map(a => [a.day, a.id]); }""")
def day0(pg):   # el día 1 tal como lo armó la app (App._plans, el mismo gancho de t32 y t33): a qué hora termina, con qué tope y cuántas paradas
    return pg.evaluate("""() => { const p = App._plans.find(q => q.d === 0); if (!p) return null; const s = p.sim || {}; return { end: Math.round(s.end), lim: s.limitMax, over: s.overLimit || 0, n: (s.steps || []).length }; }""")
hm = lambda m: f'{m // 60}:{m % 60:02d}'
PR={}
def gen(pg, free=False, cap=None, until=None, days=None):
    pg.evaluate("App.wizard()"); pg.wait_for_timeout(500)
    # todos los días
    pg.evaluate("document.querySelectorAll('.w_day').forEach(x => { if (!x.checked) { x.checked = true; } }); App.wdayNote()")
    if free:
        pg.check('#w_free')
        # desde la v58.2, al marcarlo sale «¿Incluir visitas exteriores?»; «Solo actividades gratuitas» deja todo como antes
        pg.wait_for_selector('#dlgback.open #dlgNo', timeout=3000)
        pg.click('#dlgNo'); pg.wait_for_timeout(300)
    if cap is not None: pg.fill('#w_cap', str(cap))
    if until:
        for k,v in until.items(): pg.fill(f'#wu_{k}', v)
    pg.click('#wgo'); pg.wait_for_function("!document.getElementById('thinking')", timeout=60000); pg.wait_for_timeout(800)
    settle(pg)
def settle(pg):
    for _ in range(3):
        pg.evaluate("if (document.querySelector('#dlgback.open')) App.dlg(false)"); pg.wait_for_timeout(300)
        pg.evaluate("if (document.querySelector('#modal.open')) App.close()"); pg.wait_for_timeout(200)

with sync_playwright() as p:
    b = browser(p)
    for W,H,mob in [(390,844,True),(1280,800,False)]:
        print('=== ancho',W)
        pg, errs = mk(b, W, H, mob); mockrates(pg)
        setup(pg,'paris','2027-01-19','2027-01-22',[],None,[],{'budget':{'amount':None,'cur':'USD','people':2,'items':[]}})
        pg.evaluate("window.__WZ_MS = 2500")
        pg.evaluate("App.wizard()"); pg.wait_for_timeout(600)
        t = pg.evaluate("document.querySelector('#modal').innerText.replace(/\\s+/g,' ')")
        chk('Hasta las' in t and 'Priorizar lo gratuito' in t and 'Gasto máximo por día en entradas' in t and 'Para 2 personas' in t, 'el asistente muestra hora de fin, gratis y tope de gasto')
        n = noover(pg); chk(n[0] and n[1], f'asistente sin desborde {n}')
        pg.evaluate("document.querySelector('#modal').scrollTop = 99999"); pg.wait_for_timeout(200)
        pg.screenshot(path=OUT+f'v38_wiz_costos_{W}.png')
        pg.evaluate("document.querySelector('#modal').scrollTop = 0"); pg.wait_for_timeout(100)
        pg.screenshot(path=OUT+f'v38_wiz_dias_{W}.png')
        # validar «hasta»: demasiado temprano
        pg.evaluate("document.querySelectorAll('.w_day').forEach(x => x.checked = true); App.wdayNote()")
        pg.fill('#wu_0','10:00'); pg.click('#wgo'); pg.wait_for_timeout(500)
        tt = pg.evaluate("document.querySelector('#toast').textContent")
        chk('al menos 1 h 30 min' in tt and not pg.query_selector('#thinking'), 'hasta las 10:00 (desde 9:30): avisa y no arma', tt)
        pg.fill('#wu_0','')
        pg.close() if False else None
        # armado base vs con tope
        pg.click('#wgo'); pg.wait_for_function("!document.getElementById('thinking')", timeout=60000); pg.wait_for_timeout(800)
        settle(pg)
        base = prices(pg); chk(len(base) >= 8, f'armado base con {len(base)} lugares')
        b0 = day0(pg)
        a0 = S(pg)['autoPrefs']; chk(a0['freeFirst'] is False and a0['dayCap'] is None, 'sin elegir nada: no queda ni gratis ni tope')
        # con tope bajo (por 2 personas → 12 US$/día = 5 € por persona)
        gen(pg, cap=80)
        a1 = S(pg)['autoPrefs']; chk(a1['dayCap'] == {'amount':80,'cur':'USD'}, f'tope guardado {a1["dayCap"]}')
        capped = prices(pg)
        cost = pg.evaluate("""() => { const s = JSON.parse(localStorage.getItem('viajes-v4')); const r = {}; return null }""")
        pg.evaluate("window.__x = 1")
        chk(len(capped) >= 6, f'con tope: igual arma {len(capped)} lugares')
        # reabrir: el asistente recuerda el tope
        pg.evaluate("App.wizard()"); pg.wait_for_timeout(500)
        chk(pg.input_value('#w_cap') == '80', 'el asistente recuerda el tope')
        pg.evaluate("App.close()"); pg.wait_for_timeout(200)
        # presupuesto: el costo estimado por persona de lo armado respeta el tope (12 US$ / 2 personas / 1,2 = 5 € por persona)
        pg.evaluate("App.budget()"); pg.wait_for_timeout(600)
        days = pg.evaluate("[...document.querySelectorAll('.bday')].map(e => (e.querySelector('summary')||e).innerText.replace(/\\u00a0/g,' ').replace(/\\s+/g,' ').trim())")
        print('   por día con tope:', days[:4])
        vals = [int(re.search(r'US\$ (\d+)', d).group(1)) if re.search(r'US\$ (\d+)', d) else 0 for d in days[:4]]
        chk(all(v <= 80 for v in vals) and max(vals) > 0, f'ningún día pasa US$ 80 (2 personas) y hay visitas con costo: {vals}')
        sinp = [int(re.search(r'US\$ (\d+)', d).group(1)) if re.search(r'US\$ (\d+)', d) else 0 for d in days[:4]]
        pg.evaluate("App.close()"); pg.wait_for_timeout(200)
        # priorizar gratis
        gen(pg, free=True, cap='')
        a2 = S(pg)['autoPrefs']; chk(a2['freeFirst'] is True and a2['dayCap'] is None, 'gratis guardado y tope vacío = sin tope')
        chk(a2['outsideFree'] is False, 'con «Solo actividades gratuitas» no se guardan las visitas exteriores', a2)
        # hasta las: un día con fin temprano → ese día termina a la hora elegida y antes que sin tope.
        # (v58.8: antes se comparaba la cantidad de lugares con «≤ 3»; el armado es una búsqueda con límite de tiempo y, según la carga de
        # la máquina, a veces entran 4 lugares cortos y igual termina a las 12:15. Lo que se promete es la hora, no la cantidad.)
        gen(pg, until={0:'12:30'})
        d0 = [a for a in prices(pg) if a[0]==0]
        u0 = day0(pg)
        chk(b0 is not None and b0['end'] > 750, f'sin tope el día 1 termina a las {hm(b0["end"]) if b0 else "?"} (después de las 12:30)', b0)
        chk(u0 is not None and u0['lim'] == 750 and u0['over'] == 0 and u0['end'] <= 750, f'día 1 hasta las 12:30: termina a las {hm(u0["end"]) if u0 else "?"} con {len(d0)} lugares', u0)
        chk(u0 is not None and b0 is not None and u0['end'] < b0['end'] and len(d0) >= 1, f'día 1 con tope termina antes que sin tope ({hm(u0["end"]) if u0 else "?"} contra {hm(b0["end"]) if b0 else "?"}) y no queda vacío', [u0, b0])
        chk(not [e for e in errs if 'PAGEERR' in e], 'sin errores de página')
        if errs: print('  consola:', errs[:3])
        pg.context.close()
    # datos dañados del armado
    pg, errs = mk(b, 390, 844, True); mockrates(pg)
    setup(pg,'paris','2027-01-19','2027-01-22',[],None,[],{'autoPrefs':{'excursions':[],'must':[],'strict':False,'freeFirst':'sí','dayCap':{'amount':-3,'cur':'XXX'}}})
    pg.evaluate("App.wizard()"); pg.wait_for_timeout(500)
    chk(not pg.is_checked('#w_free') and pg.input_value('#w_cap')=='', 'autoPrefs dañado: se limpia')
    chk(not [e for e in errs if 'PAGEERR' in e], 'sin errores de página'); pg.context.close()
    b.close()
print('TOTAL errores de página:', sum(len([e for e in x if 'PAGEERR' in e]) for x in ALL))
