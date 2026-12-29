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
def mockrates(pg, calls=None, fail=False):
    def h(r):
        if calls is not None: calls.append(r.request.url)
        if fail: return r.abort()
        r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin':'*'}, body=json.dumps(RATES))
    pg.route('**/api.frankfurter.dev/**', h); pg.route('**/api.frankfurter.app/**', h)
def noover(pg):
    return pg.evaluate("""() => { const w = innerWidth, d = document.documentElement.scrollWidth;
      const m = document.querySelector('#modal.open'); return [d <= w + 1, m ? m.scrollWidth <= m.clientWidth + 1 : true, d, w]; }""")
def mt(pg): return pg.evaluate("document.querySelector('#modal').innerText.replace(/\\u00a0/g,' ').replace(/\\s+/g,' ')")
def sel(pg, q): return pg.evaluate("(q) => { const e = document.querySelector(q); return e ? e.innerText.replace(/\\u00a0/g,' ').replace(/\\s+/g,' ').trim() : null }", q)
def has(txt, *xs): return all(x in txt for x in xs)
# v58.3: un museo cerrado ya no pasa solo a «Visita exterior»; el Louvre del martes viene guardado «solo por fuera» (como lo dejaba la v58.2) y no suma entrada
PARIS_ASSIGN=[{'uid':'a1','id':'eiffel','day':0},{'uid':'a2','id':'louvre','day':0,'outside':True},{'uid':'a3','id':'arco','day':1}]
TK=[{'id':'t1','placeId':'arco','date':'2027-01-20','time':'10:00','provider':'Tiqets','qty':2,'price':44,'cur':'€','code':'ZZ9','holder':'Franco'},
    {'id':'t2','placeId':'saintechapelle','date':'2027-01-21','time':'11:00','provider':'Tiqets','qty':2,'price':0,'cur':'€','code':'ZZ8','holder':'Franco'}]
BUD={'amount':None,'cur':'USD','people':2,'items':[
  {'id':'b1','cat':'alojamiento','title':'Hotel Marais','amount':300,'cur':'USD','status':'reservado','day':None},
  {'id':'b2','cat':'gastronomia','title':'Cenas','amount':80,'cur':'EUR','status':'estimado','day':3}]}

with sync_playwright() as p:
    b = browser(p)
    for W,H,mob in [(390,844,True),(360,740,True),(1280,800,False)]:
        print('=== ancho',W)
        pg, errs = mk(b, W, H, mob); calls=[]; mockrates(pg, calls)
        setup(pg,'paris','2027-01-19','2027-01-25',PARIS_ASSIGN,None,TK,{'budget':BUD})
        # ---- Inicio
        c = sel(pg,'#budcard')
        pg.wait_for_timeout(800); c = sel(pg,'#budcard')
        chk(c and has(c,'Presupuesto','≈ US$ 566','Pagado ≈ US$ 53','Reservado ≈ US$ 331','Estimado ≈ US$ 182'), 'Inicio: tarjeta con total y los 3 estados (ya corregida con la cotización)', c)
        chk(c and 'Cargá tu presupuesto disponible' in c, 'Inicio: pide cargar el presupuesto disponible')
        chk(len(calls)>=1, f'se pidió la cotización ({len(calls)} pedidos)')
        rt = pg.evaluate("JSON.parse(localStorage.getItem('viajes-rates-v1'))")
        chk(rt and rt['rates']['USD']==1.2 and rt['date']=='2026-12-09' and rt['approx'] is False, 'cotización guardada en el dispositivo')
        # ---- Mi viaje
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(500)
        c = sel(pg,'#budcard'); chk(c and 'US$ 566' in c, 'Mi viaje: tarjeta de presupuesto con el mismo total')
        n = noover(pg); chk(n[0], f'Mi viaje sin desborde {n}')
        pg.screenshot(path=OUT+f'v38_trip_{W}.png')
        # ---- Pantalla Presupuesto
        pg.click('#budcard'); pg.wait_for_timeout(500)
        t = mt(pg)
        chk(has(t,'Total del viaje','US$ 566,40'), 'Presupuesto: total US$ 566,40 (el Louvre guardado «solo por fuera» no suma entrada)')
        chk(has(t,'Pagado US$ 52,80','Reservado US$ 331,20','Estimado US$ 182,40'), 'Presupuesto: estimado/reservado/pagado separados', t[:400])
        cats = pg.evaluate("[...document.querySelectorAll('.bcat')].map(e => e.innerText.replace(/\\u00a0/g,' ').replace(/\\s+/g,' ').trim())")
        chk(len(cats)==5, f'5 categorías ({len(cats)})')
        chk(has(cats[0],'Alojamiento','US$ 300') and has(cats[1],'Entradas','US$ 170') and has(cats[2],'Transporte','Sin gastos') and has(cats[3],'Gastronomía','US$ 96') and 'Sin gastos' in cats[4], f'por categoría OK {cats}')
        days = pg.evaluate("[...document.querySelectorAll('.bday')].map(e => (e.querySelector('summary')||e).innerText.replace(/\\u00a0/g,' ').replace(/\\s+/g,' ').trim())")
        chk(len(days)==8, f'7 días + "Todo el viaje" ({len(days)})')
        chk('US$ 86' in days[0] and 'US$ 52' in days[1] and 'US$ 31' in days[2] and 'US$ 96' in days[3] and '—' in days[4], 'por día OK', days[:5])
        chk('Todo el viaje' in days[7] and 'US$ 300' in days[7], 'Todo el viaje: US$ 300')
        # la entrada de arco (día 2) no se suma dos veces con la visita
        chk(not has(days[1],'US$ 74'), 'visita con entrada ese día no se cuenta doble')
        # detalle del día 1
        pg.locator('.bday').nth(0).locator('summary').click(); pg.wait_for_timeout(250)
        d0 = pg.evaluate("document.querySelectorAll('.bday')[0].innerText.replace(/\\u00a0/g,' ')")
        chk(has(d0,'Torre Eiffel','Estimado','2 personas') and 'Louvre' not in d0, 'detalle del día 1: la Torre Eiffel suma; el Louvre (guardado solo por fuera) no')
        pg.locator('.bday').nth(1).locator('summary').click(); pg.wait_for_timeout(250)
        d1 = pg.evaluate("document.querySelectorAll('.bday')[1].innerText.replace(/\\u00a0/g,' ')")
        chk(has(d1,'Pagado','(€ 44)'), f'importe original visible en otra moneda')
        n = noover(pg); chk(n[0] and n[1], f'Presupuesto sin desborde {n}')
        pg.screenshot(path=OUT+f'v38_budget_{W}.png')
        chk(has(t,'El precio es un estimado; la cotización puede variar según tu banco.'), 'aviso de cotización visible')
        chk(has(t,'Cotización de referencia del 9 de diciembre'), 'fecha de la cotización visible')
        # ---- presupuesto disponible
        pg.fill('#bAmt','800'); pg.press('#bAmt','Tab'); pg.wait_for_timeout(400)
        t = mt(pg); chk(has(t,'Te quedan US$ 233,60','de tu presupuesto'), 'Quedan US$ 233,60 de 800', t[:500])
        chk(S(pg)['budget']['amount']==800 and S(pg)['budget']['cur']=='USD', 'presupuesto guardado')
        pg.fill('#bAmt','500'); pg.press('#bAmt','Tab'); pg.wait_for_timeout(400)
        t = mt(pg); chk(has(t,'Te pasás por US$ 66,40'), 'Te pasás por US$ 66,40', t[:500])
        pg.screenshot(path=OUT+f'v38_budget_over_{W}.png')
        c = sel(pg,'#budcard'); chk(c and 'Te pasás por ≈ US$ 66' in c or 'Te pasás por US$ 66' in c, 'la tarjeta de fondo también avisa')
        # ---- moneda
        pg.click('.bcurseg button:has-text("Euro")'); pg.wait_for_timeout(400)
        t = mt(pg); chk(has(t,'€ 472,00','Todo en €'), 'en euros: 566,4/1,2 = € 472')
        chk(has(t,'Te pasás por € 55,33'), 'presupuesto 500 USD = € 416,67 -> te pasás por € 55,33', t[:500])
        chk(pg.evaluate("JSON.parse(localStorage.getItem('viajes-settings-v1')).cur")=='EUR', 'moneda elegida guardada')
        chk('€ 472' in (sel(pg,'#budcard') or ''), 'la tarjeta de fondo también cambió a euros')
        pg.click('.bcurseg button:has-text("Dólar")'); pg.wait_for_timeout(400)
        # ---- personas
        pg.click('button[aria-label="Más personas"]'); pg.wait_for_timeout(400)
        t = mt(pg); chk(S(pg)['budget']['people']==3 and has(t,'US$ 609,60'), 'con 3 personas las visitas suben: total US$ 609,60')
        pg.click('button[aria-label="Menos personas"]'); pg.wait_for_timeout(300)
        for _ in range(3): pg.click('button[aria-label="Menos personas"]') if pg.evaluate("!document.querySelector('button[aria-label=\"Menos personas\"]').disabled") else None
        pg.wait_for_timeout(300)
        chk(S(pg)['budget']['people']==1 and pg.evaluate("document.querySelector('button[aria-label=\"Menos personas\"]').disabled"), 'mínimo 1 persona')
        pg.click('button[aria-label="Más personas"]'); pg.wait_for_timeout(300)
        # ---- gasto a mano
        pg.click('text=Agregar gasto'); pg.wait_for_timeout(350)
        n = noover(pg); chk(n[0] and n[1], f'formulario de gasto sin desborde {n}')
        pg.screenshot(path=OUT+f'v38_gasto_{W}.png')
        pg.click('button:has-text("Guardar")'); pg.wait_for_timeout(250)
        chk('mayor a cero' in mt(pg), 'importe vacío: avisa')
        pg.fill('#bfTitle','Taxi aeropuerto'); pg.select_option('#bfCat','transporte'); pg.select_option('#bfSt','pagado'); pg.fill('#bfAmt','20'); pg.select_option('#bfCur','EUR'); pg.select_option('#bfDay','1')
        pg.click('button:has-text("Guardar")'); pg.wait_for_timeout(500)
        bi = S(pg)['budget']['items']; chk(len(bi)==3 and bi[2]['title']=='Taxi aeropuerto' and bi[2]['day']==1 and bi[2]['cur']=='EUR' and bi[2]['status']=='pagado', 'gasto guardado con día, moneda y estado')
        t = mt(pg); chk(has(t,'Total del viaje','US$ 590,40'), f'total = 566,40 + 24 = US$ 590,40')
        # editar
        pg.locator('.bday').nth(1).locator('summary').click() if not pg.evaluate("document.querySelectorAll('.bday')[1].open") else None
        pg.wait_for_timeout(200)
        pg.locator('.bledit').first.click(); pg.wait_for_timeout(350)
        chk(pg.input_value('#bfTitle')=='Taxi aeropuerto', 'editar abre el gasto')
        pg.fill('#bfAmt','50'); pg.click('button:has-text("Guardar")'); pg.wait_for_timeout(500)
        chk(S(pg)['budget']['items'][2]['amount']==50 and 'US$ 626,40' in mt(pg), 'gasto editado: total US$ 626,40')
        # eliminar
        pg.locator('.bledit').first.click(); pg.wait_for_timeout(300)
        pg.click('text=Eliminar gasto'); pg.wait_for_timeout(300)
        pg.click('#dlgYes'); pg.wait_for_timeout(500)
        chk(len(S(pg)['budget']['items'])==2 and 'US$ 566,40' in mt(pg), 'gasto eliminado: vuelve a US$ 566,40')
        # persistencia
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1200)
        chk('US$ 566' in (sel(pg,'#budcard') or ''), 'después de recargar sigue igual')
        # ---- Ajustes: moneda
        pg.evaluate("App.tab('settings')"); pg.wait_for_timeout(500)
        ajustes_sub(pg, 'moneda')      # v58.15: la tarjeta de Moneda está en Ajustes → Moneda y precios
        pt = pg.evaluate("document.querySelector('#pbody').innerText.replace(/\\u00a0/g,' ')")
        chk(has(pt,'Moneda','Mostrar precios y presupuesto en','Dólar','Euro','El precio es un estimado'), 'Ajustes: sección Moneda')
        pg.click('.pcur button:has-text("Euro")'); pg.wait_for_timeout(300)
        chk(pg.evaluate("JSON.parse(localStorage.getItem('viajes-settings-v1')).cur")=='EUR', 'Ajustes: cambia a euro')
        n = noover(pg); chk(n[0], f'Ajustes sin desborde {n}')
        pg.screenshot(path=OUT+f'v38_ajustes_{W}.png')
        pg.click('.pcur button:has-text("Dólar")'); pg.wait_for_timeout(300)
        # ---- pago: aviso + aproximado
        pg.evaluate("App.tab('map')"); pg.wait_for_timeout(500)
        pg.evaluate("App.compare('orsay')"); pg.wait_for_timeout(600); pg.evaluate("App.checkout('orsay', 0)"); pg.wait_for_timeout(600)
        t = mt(pg)
        chk(has(t,'El precio es un estimado; la cotización puede variar según tu banco.'), 'pago: aviso visible')
        chk(re.search(r'≈ US\$ \d', t) is not None, f'pago: equivalente en dólares ({re.findall(r"≈ [^\\n]*", t)})')
        n = noover(pg); chk(n[0] and n[1], f'pago sin desborde {n}')
        pg.screenshot(path=OUT+f'v38_pago_{W}.png')
        pg.evaluate("App.close()"); pg.wait_for_timeout(300)
        chk(not [e for e in errs if 'PAGEERR' in e], 'sin errores de página')
        if errs: print('  consola:', errs[:3])
        pg.context.close()

    # ---- traslado con costo (dos ciudades)
    print('=== traslado con costo')
    pg, errs = mk(b, 390, 844, True); mockrates(pg)
    pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody')
    st={'onboarded':True,'restOff':True,'trip':{'city':'paris','legs':[{'id':'L1','city':'paris','start':'2027-01-19','end':'2027-01-21','hotel':None},{'id':'L2','city':'londres','start':'2027-01-22','end':'2027-01-24','hotel':None}]},'assign':[],'tickets':[],
        'transfers':{'L1>L2':{'type':'tren','depT':'09:00','arrDate':'2027-01-21','arrT':'12:30','price':50,'cur':'GBP','pstatus':'pagado'}},'budget':{'amount':None,'cur':'USD','people':1,'items':[]}}
    pg.evaluate("s => localStorage.setItem('viajes-v4', JSON.stringify(s))", st); pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
    # v58.62 (decisión de Franco del 29/12/2026): con el viaje todavía sin lugares, Inicio ya no muestra «Presupuesto» (ahí se elige cómo planificar); se abre desde «Mi viaje»
    chk(pg.evaluate("!document.querySelector('#budcard')"), 'v58.62: con el viaje sin lugares, Inicio no muestra «Presupuesto»')
    pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(500)
    pg.click('#budcard'); pg.wait_for_timeout(500)
    t = mt(pg); cats = pg.evaluate("[...document.querySelectorAll('.bcat')].map(e => e.innerText.replace(/\\u00a0/g,' ').replace(/\\s+/g,' ').trim())")
    chk(has(cats[2],'Transporte','US$ 75','Pagado'), f'traslado 50 GBP pagado = US$ 75 (50/0,8*1,2) {cats[2]}')
    days = pg.evaluate("[...document.querySelectorAll('.bday')].map(e => (e.querySelector('summary')||e).innerText.replace(/\\u00a0/g,' ').replace(/\\s+/g,' ').trim())")
    chk('US$ 75' in days[2], f'el traslado cae en el último día de París (Día 3): {days[2]}')
    pg.locator('.bday').nth(2).locator('summary').click(); pg.wait_for_timeout(250)
    chk(has(pg.evaluate("document.querySelectorAll('.bday')[2].innerText.replace(/\\u00a0/g,' ')"),'París → Londres','Traslado','(£ 50)'), 'detalle: París → Londres con importe en £')
    pg.evaluate("App.close()"); pg.wait_for_timeout(300)
    # formulario del traslado
    pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(500)
    pg.evaluate("App.trOpen('L1>L2')"); pg.wait_for_timeout(500)
    chk(pg.input_value('#trPrice')=='50' and pg.input_value('#trCur')=='GBP' and pg.input_value('#trPSt')=='pagado', 'el formulario del traslado trae el costo cargado')
    n = noover(pg); chk(n[0] and n[1], f'traslado sin desborde {n}')
    pg.screenshot(path=OUT+'v38_traslado.png')
    pg.fill('#trPrice','80'); pg.select_option('#trCur','EUR'); pg.select_option('#trPSt','estimado'); pg.click('button:has-text("Guardar traslado")'); pg.wait_for_timeout(500)
    tr = S(pg)['transfers']['L1>L2']; chk(tr['price']==80 and tr['cur']=='EUR' and tr['pstatus']=='estimado' and tr['depT']=='09:00', 'traslado guardado con su costo (y sin perder lo anterior)')
    pg.evaluate("App.trOpen('L1>L2')"); pg.wait_for_timeout(400); pg.fill('#trPrice',''); pg.click('button:has-text("Guardar traslado")'); pg.wait_for_timeout(400)
    tr = S(pg)['transfers']['L1>L2']; chk('price' not in tr and 'cur' not in tr and 'pstatus' not in tr, 'sin costo: se limpian los campos')
    chk(not [e for e in errs if 'PAGEERR' in e], 'sin errores de página'); pg.context.close()

    # ---- sin conexión: con y sin cotización guardada
    print('=== sin conexión')
    pg, errs = mk(b, 390, 844, True); mockrates(pg, None, True)
    setup(pg,'paris','2027-01-19','2027-01-25',PARIS_ASSIGN,None,TK,{'budget':BUD})
    pg.click('#budcard'); pg.wait_for_timeout(700)
    t = mt(pg); chk(has(t,'Cotización aproximada'), 'sin cotización guardada y sin red: avisa que es aproximada')
    chk(re.search(r'Total del viaje\s*US\$ \d', t) is not None, 'y igual muestra un total')
    chk(not [e for e in errs if 'PAGEERR' in e], 'sin errores de página'); pg.context.close()
    pg, errs = mk(b, 390, 844, True); mockrates(pg, None, True)
    pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody')
    pg.evaluate("r => localStorage.setItem('viajes-rates-v1', JSON.stringify(r))", {'date':'2026-11-01','fetched':1,'approx':False,'rates':{'EUR':1,'USD':1.5,'GBP':0.8,'CZK':25}})
    setup(pg,'paris','2027-01-19','2027-01-25',PARIS_ASSIGN,None,TK,{'budget':BUD})
    pg.click('#budcard'); pg.wait_for_timeout(700)
    t = mt(pg); chk(has(t,'Cotización de referencia del 1 de noviembre') and 'aproximada' not in t, 'sin red pero con cotización guardada: usa la última')
    chk(not [e for e in errs if 'PAGEERR' in e], 'sin errores de página'); pg.context.close()

    # ---- datos dañados
    print('=== datos dañados')
    pg, errs = mk(b, 390, 844, True); mockrates(pg)
    bad={'amount':-5,'cur':'XXX','people':99,'items':[{'id':'x','cat':'zzz','title':'<b>a</b>','amount':'12','cur':'EUR','status':'qqq','day':-3},{'id':'y','cat':'otros','title':'ok','amount':15,'cur':'GBP','status':'pagado','day':2},None,5,{'amount':0}]}
    setup(pg,'paris','2027-01-19','2027-01-25',[],None,[],{'budget':bad})
    pg.click('#budcard') if pg.query_selector('#budcard') else None
    pg.wait_for_timeout(500)
    pg.evaluate("App.budget()"); pg.wait_for_timeout(500)
    t = mt(pg); chk(has(t,'Total del viaje','US$ 22,50') and pg.input_value('#bAmt')=='' and pg.inner_text('#bPeople')=='1', 'datos dañados: se limpian (solo queda el gasto válido de £ 15 = US$ 23, sin tope, 1 persona)', t[:300])
    b2 = pg.evaluate("(() => { App.budget(); return 1 })()")
    sb = pg.evaluate("document.querySelector('#modal').innerHTML.includes('<b>a</b>')"); chk(not sb, 'el título no se mete como HTML')
    chk(not [e for e in errs if 'PAGEERR' in e], 'sin errores de página'); pg.context.close()
    b.close()
print('TOTAL errores de consola:', sum(len([e for e in x if 'PAGEERR' in e]) for x in ALL))
