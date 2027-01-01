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
    # v58.49: el asistente tiene 3 pasos. Los días y la hora máxima de cada uno están en el paso 2 (cada día, en su pantalla);
    # lo gratuito y el tope, en el paso 3. cap: el tope POR PERSONA ('' = «Sin tope»); antes se escribía el total del grupo.
    wz_abrir(pg, 2)
    wz_todos(pg)   # todos los días
    for k, v in (until or {}).items(): wz_dia(pg, k, maxima=v)
    wz_seguir(pg)
    if free:
        # desde la v58.2, al marcarlo sale «¿Incluir visitas exteriores?»; «Solo actividades gratuitas» deja todo como antes
        wz_gratis(pg, False)
    if cap is not None: wz_tope(pg, cap or None)
    wz_generar(pg, 60000, 800)
    settle(pg)
txt = lambda pg, sel='#modal': pg.evaluate("s => document.querySelector(s).innerText.replace(/\\u00a0/g, ' ').replace(/\\s+/g, ' ')", sel)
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
        # v58.49: «Planificación inteligente» en 3 pasos. La hora de fin está en el paso 2 (v58.72: «Terminar antes de las», a la vista, con las 19:30 recomendadas y «Quitar límite»;
        # en la v58.71 venía «Sin límite»; antes «Según mi ritmo» u «Hora máxima», y antes «Hasta las»); lo gratuito («Solo visitas gratuitas», antes «Priorizar lo gratuito») y el tope («Tope diario por persona», antes
        # «Gasto máximo por día en entradas») están en el paso 3. El tope se escribe por persona y su pantalla dice cuánto es para el grupo.
        wz_abrir(pg, 2)
        t2 = txt(pg); n2 = noover(pg)
        pg.screenshot(path=OUT+f'v38_wiz_dias_{W}.png')
        wz_seguir(pg)
        t3 = txt(pg); n3 = noover(pg)
        pg.screenshot(path=OUT+f'v38_wiz_costos_{W}.png')
        wz_sub(pg, '#capbtn', 'cap'); pg.check('input[name=w_capmode][value=max]'); pg.wait_for_timeout(80); pg.fill('#w_cap', '40'); pg.wait_for_timeout(150)
        grupo = txt(pg, '#wzcapgrp')
        pg.click('.wzback'); pg.wait_for_timeout(200)   # se vuelve sin guardar: sigue sin tope
        chk('Terminar antes de las' in t2 and 'Recomendado.' in t2 and 'Quitar límite' in t2 and '09:00 – 19:30' in t2 and 'Solo visitas gratuitas' in t3 and 'Tope diario por persona' in t3 and 'Para 2 personas: US$ 80 por día' in grupo, 'el asistente muestra hora de fin, gratis y tope de gasto', [grupo, t2[-160:], t3[-260:]])
        chk(n2[0] and n2[1] and n3[0] and n3[1], f'asistente sin desborde {n2} {n3}')
        chk('Sin tope' in txt(pg, '#capbtn'), 'v58.49: salir de la pantalla del tope con la flecha no lo guarda (sigue «Sin tope»)', txt(pg, '#capbtn'))
        # validar la hora máxima: demasiado temprano. v58.71: se cambia en el día, abierto en la lista; el aviso sale ahí mismo y, al tocar «Continuar», no se avanza
        wz_ir(pg, 2); wz_todos(pg)
        wz_dia(pg, 0, maxima='10:00', guardar=False); en_el_dia = txt(pg, '#wd_err_0'); pg.wait_for_timeout(420); pg.click('#wznext'); pg.wait_for_timeout(500)
        tt = pg.evaluate("document.querySelector('#toast').textContent")
        chk('al menos 1 h 30 min' in tt and 'al menos 1 h 30 min' in en_el_dia and not pg.query_selector('#thinking') and wz_paso(pg) == [2, ''], 'hasta las 10:00 (desde las 9:00): avisa y no arma', [tt, en_el_dia, wz_paso(pg)])
        wz_dia(pg, 0, propio=False)   # el día vuelve al horario general
        # armado base vs con tope
        wz_seguir(pg); wz_generar(pg, 60000, 800)
        settle(pg)
        base = prices(pg); chk(len(base) >= 8, f'armado base con {len(base)} lugares')
        b0 = day0(pg)
        a0 = S(pg)['autoPrefs']; chk(a0['freeFirst'] is False and a0['dayCap'] is None, 'sin elegir nada: no queda ni gratis ni tope')
        # con tope bajo. v58.49: se escribe por persona: US$ 40 por persona × 2 personas = US$ 80 por día para el grupo, que es lo que se guarda (como antes)
        gen(pg, cap=40)
        a1 = S(pg)['autoPrefs']; chk(a1['dayCap'] == {'amount':80,'cur':'USD'}, f'tope guardado {a1["dayCap"]}')
        capped = prices(pg)
        cost = pg.evaluate("""() => { const s = JSON.parse(localStorage.getItem('viajes-v4')); const r = {}; return null }""")
        pg.evaluate("window.__x = 1")
        chk(len(capped) >= 6, f'con tope: igual arma {len(capped)} lugares')
        # reabrir: el asistente recuerda el tope (v58.49: lo muestra por persona, en la fila del paso 3 y en su pantalla, con el total del grupo abajo)
        wz_abrir(pg, 3)
        fila = txt(pg, '#capbtn'); wz_sub(pg, '#capbtn', 'cap')
        chk(pg.input_value('#w_cap') == '40' and 'US$ 40' in fila and 'Para 2 personas: US$ 80 por día' in txt(pg, '#wzcapgrp'), 'el asistente recuerda el tope', [fila, pg.input_value('#w_cap'), txt(pg, '#wzcapgrp')])
        wz_cerrar(pg)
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
    wz_abrir(pg, 3)   # v58.49: lo gratuito y el tope están en el paso 3; el tope, en su pantalla («Sin tope» elegido y sin número)
    libre = pg.is_checked('#w_free'); fila = txt(pg, '#capbtn'); wz_sub(pg, '#capbtn', 'cap')
    chk(not libre and 'Sin tope' in fila and pg.is_checked('input[name=w_capmode][value=none]') and pg.locator('#w_cap').count() == 0, 'autoPrefs dañado: se limpia', [libre, fila])
    chk(not [e for e in errs if 'PAGEERR' in e], 'sin errores de página'); pg.context.close()
    b.close()
print('TOTAL errores de página:', sum(len([e for e in x if 'PAGEERR' in e]) for x in ALL))
