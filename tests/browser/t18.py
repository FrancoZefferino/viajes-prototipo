import sys, json; sys.path.insert(0,'/tmp/h8')
from h import *
OK=lambda m: print('OK  ',m)
def FAIL(m): print('FALLA',m)
def chk(c,m): (OK if c else FAIL)(m)
HR={'lat':41.9028,'lng':12.4964,'label':'Hotel Roma'}; HV={'lat':45.4408,'lng':12.3155,'label':'Hotel Venecia'}
def legs(shared=True):
    return {'city':'roma','legs':[{'id':'L1','city':'roma','start':'2027-01-19','end':'2027-01-21','hotel':HR},
        {'id':'L2','city':'venecia','start':'2027-01-21' if shared else '2027-01-22','end':'2027-01-23' if shared else '2027-01-24','hotel':HV}]}
def st(pg, shared=True, transfers=None, tickets=None):
    setup(pg, extra={'trip':legs(shared),'transfers':transfers or {}, 'tickets': tickets or []})
def S(pg): return pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")
def gen(pg):
    # v58.49: el asistente tiene 3 pasos; «Generar itinerario» está en el último
    wz_abrir(pg, 3, ms=4500); wz_lanzar(pg); pg.wait_for_timeout(600)
def pedir(pg):
    # v58.49: el traslado que falta se pide al continuar el paso 2 («Días y horarios»). Antes se pedía al tocar «Crear mi itinerario»,
    # que estaba en la misma ventana que los días; ahora ese botón está un paso más adelante y hasta ahí no se llega sin resolver el traslado
    wz_abrir(pg, 2, ms=4500); pg.wait_for_timeout(420); pg.click('#wznext'); pg.wait_for_timeout(600)
def cerrar_dlg(pg):   # v58.15: la ventana de avisos «Itinerario listo» no tiene «No»: se cierra con «Entendido»; las demás, con «No» como siempre
    pg.click('#dlgNo' if pg.locator('#dlgNo').count() else '#dlgYes')
def waitplan(pg):
    pg.wait_for_selector('#thinking', state='detached', timeout=120000); pg.wait_for_timeout(800)
    for _ in range(4):
        if pg.evaluate("document.querySelector('#dlgback').classList.contains('open')"): cerrar_dlg(pg); pg.wait_for_timeout(500)
    pg.wait_for_timeout(1500)
def cnt(s):
    c={}
    for a in s['assign']: c[a['day']]=c.get(a['day'],0)+1
    return c
with sync_playwright() as p:
    b=browser(p)
    for W in (390,360,1280):
        mob=W<600; H=844 if mob else 900
        print('=== ancho',W)
        # ---------- A. cargar el traslado (día de cambio) ----------
        pg,errs=mk(b,W,H,mobile=mob); st(pg)
        pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(400)
        chk(pg.locator('.trcard').count()==1 and 'Traslado Roma → Venecia' in pg.locator('.trcard').inner_text() and 'Cargar' in pg.locator('.trcard .btn').inner_text(), f'{W}: tarjeta de traslado "Cargar"')
        if W==390: pg.screenshot(path='/tmp/h8/s/v34_dest_vacio.png', full_page=True)
        pg.click('.trcard .btn'); pg.wait_for_timeout(400)
        chk(pg.locator('#modal.open').count()==1 and pg.locator('input[name=trType]').count()==6, f'{W}: modal abre con 6 tipos')
        chk(pg.locator('#trArrD').count()==0, f'{W}: dia compartido: sin selector de dia de llegada')
        pg.fill('#trDep','12:00'); pg.fill('#trArr','11:00'); pg.wait_for_timeout(200)
        chk(pg.locator('#trErr').is_visible() and 'después de la salida' in pg.locator('#trErr').inner_text(), f'{W}: error llegada antes de salida')
        pg.click('text=Guardar traslado'); pg.wait_for_timeout(300)
        chk(pg.locator('#modal.open').count()==1 and not S(pg)['transfers'], f'{W}: no guarda con error')
        pg.fill('#trArr','15:30'); pg.wait_for_timeout(200)
        # v58.64: el margen depende del medio. Este traslado se guarda en avión (3 h y 2 h): se elige «Avión» ANTES de leer el resumen, que hasta la v58.63
        # decía 09:00 y 17:30 con cualquier medio (con el tren que viene elegido ahora dice 11:00 y 16:30; eso lo mira t82)
        pg.click('label.trkind >> nth=1'); pg.wait_for_timeout(200)
        w=pg.locator('#trWin').inner_text()
        chk('09:00' in w and '17:30' in w, f'{W}: resumen de horas libres: {w[:110]}')
        pg.fill('#trRef','FR 1234'); pg.fill('#trNote','Terminal 1')
        if W==390: pg.screenshot(path='/tmp/h8/s/v34_modal.png')
        pg.click('text=Guardar traslado'); pg.wait_for_timeout(600)
        s=S(pg); t=s['transfers'].get('L1>L2')
        chk(t and t['type']=='avion' and t['depT']=='12:00' and t['arrT']=='15:30' and t['ref']=='FR 1234' and t['arrDate']=='2027-01-21', f'{W}: guardado {t}')
        pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(300)
        ct=pg.locator('.trcard').inner_text()
        chk('Avión' in ct and '12:00' in ct and '15:30' in ct and 'FR 1234' in ct and 'Editar' in ct, f'{W}: tarjeta con datos')
        if W==390: pg.screenshot(path='/tmp/h8/s/v34_dest_cargado.png', full_page=True)
        # ---------- B. el asistente respeta el traslado ----------
        wz_abrir(pg, 2, ms=4500); pg.wait_for_timeout(300)
        # v58.49: los días están en el paso 2 y la hora desde la que se arma cada uno se lee en su fila («Desde las 17:30»); antes era un campo (.w_from)
        wn=pg.evaluate("[...document.querySelectorAll('.wz .wday')].map(w=>[w.dataset.k,(w.querySelector('.wtrf')||{innerText:''}).innerText.replace(/\\s+/g,' '),(w.querySelector('.wdtime')||{innerText:''}).innerText.replace(/\\s+/g,' ').trim()])")
        # v58.71: si el traslado no deja tiempo (hay que terminar a las 09:00 y el día empieza a las 09:30), la nota lo dice; antes decía «se arma hasta las 09:00» y no se armaba nada
        chk('no queda tiempo para armar este día' in dict((k,t) for k,t,_ in wn)['2'] and 'desde las 17:30' in dict((k,t) for k,t,_ in wn)['3'], f'{W}: notas del asistente {[x for x in wn if x[1]]}')
        chk(dict((k,v) for k,_,v in wn)['3']=='17:30 – 19:30', f'{W}: el día de llegada se arma de 17:30 a 19:30')   # v58.72: la hora de terminar viene puesta; antes, «Desde las 17:30»
        if W==390: pg.screenshot(path='/tmp/h8/s/v34_wizard.png')
        wz_seguir(pg); wz_lanzar(pg)
        waitplan(pg)
        s=S(pg); c=cnt(s)
        print('   visitas por jornada:', dict(sorted(c.items())))
        chk(c.get(2,0)==0, f'{W}: salida 12:00 -> Roma (jornada 2) sin visitas ({c.get(2,0)})')
        # el día de llegada arranca 2 h después (17:30): puede quedar sin visitas o con un par de visitas cortas al aire libre (el armado reparte con tiempo
        # y esto cambia de una vez a otra, también en la v58.3), pero ninguna antes de las 17:30
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); pg.evaluate("App.view(3)"); pg.wait_for_timeout(500)
        llegadas=pg.eval_on_selector_all('.stop .when', 'els => els.map(e => (e.innerText.match(/Llegada (\\d\\d:\\d\\d)/) || [])[1] || null)')
        pg.evaluate("App.view('all')"); pg.wait_for_timeout(300)
        chk(c.get(3,0)<=2 and len(llegadas)==c.get(3,0) and all(x and int(x[:2])*60+int(x[3:])>=17*60+30 for x in llegadas), f'{W}: llegada 15:30 -> Venecia (jornada 3): sin visitas o pocas y todas desde las 17:30 ({c.get(3,0)}: {llegadas})')
        chk(sum(v for k,v in c.items() if k in (0,1,4,5))>=4, f'{W}: el resto de los días sí se arma')
        # el día de salida no pasa del límite
        pg.evaluate("App.openDay(2)"); pg.wait_for_timeout(600)
        txt=pg.locator('#pbody').inner_text() if pg.locator('#pbody').count() else ''
        tf=pg.evaluate("[...document.querySelectorAll('.trflag')].map(x=>x.innerText.replace(/\\s+/g,' '))")
        print('   flags jornada 2:', tf, '| exceso:', pg.evaluate("[...document.querySelectorAll('.flag.warn')].map(x=>x.innerText.replace(/\\s+/g,' ')).filter(t=>/3 h antes/.test(t))"))
        chk(any('Traslado a Venecia' in t and '09:00' in t for t in tf), f'{W}: día de salida muestra el traslado y las 09:00')
        pg.evaluate("App.openDay(3)"); pg.wait_for_timeout(500)
        tf=pg.evaluate("[...document.querySelectorAll('.trflag')].map(x=>x.innerText.replace(/\\s+/g,' '))")
        chk(any('Llegás de Roma' in t and '17:30' in t for t in tf), f'{W}: día de llegada (libre) muestra llegada y 17:30: {tf}')
        print('   ERR', errs[:3]); pg.context.close()
        # ---------- G. salida a las 15:00 y llegada al día siguiente 08:00: se arma lo que entra ----------
        # v58.64: el margen depende del medio. Este caso es el de las 3 h antes (se arma hasta las 12:00): hoy eso es un vuelo, así que el traslado pasa de
        # 'tren' a 'avion' y la expectativa queda igual. El mismo viaje en tren (hasta las 14:00, más visitas) lo prueba t82, sección D.
        pg,errs=mk(b,W,H,mobile=mob); st(pg, shared=False, transfers={'L1>L2':{'type':'avion','depT':'15:00','arrT':'08:00','arrDate':'2027-01-22'}})
        gen(pg); waitplan(pg)
        s=S(pg); c=cnt(s); print('   G visitas por jornada:', dict(sorted(c.items())))
        # v58.72: el asistente arranca a las 09:00 (antes 09:30): con media hora más pueden entrar 3. Lo que importa es que termine a tiempo para el vuelo
        pg.evaluate("App.tab('trip'); App.view(2)"); pg.wait_for_timeout(500); dd=pg.inner_text('#pbody')
        chk(1<=c.get(2,0)<=3 and 'Con este recorrido terminás' not in dd, f'{W}: salida 15:00 -> Roma último día con 1 a 3 visitas, y termina antes de las 12:00 ({c.get(2,0)})')
        chk(c.get(3,0)>=2, f'{W}: llegada 08:00 -> primer día de Venecia armado ({c.get(3,0)})')
        pg.evaluate("App.openDay(2)"); pg.wait_for_timeout(500)
        ex=pg.evaluate("[...document.querySelectorAll('.flag.warn')].map(x=>x.innerText.replace(/\\s+/g,' ')).filter(t=>/3 h antes|dentro de tu traslado/.test(t))")
        fin=pg.evaluate("[...document.querySelectorAll('.endpill, .edge')].map(x=>x.innerText.replace(/\\s+/g,' '))")
        chk(not ex, f'{W}: el último día de Roma no pasa de la hora límite {ex} {fin[-2:]}')
        print('   ERR', errs[:3]); pg.context.close()
        # ---------- C. sin traslado: se pide en su pantalla (v58.63: pantalla completa dentro del asistente; hasta la v58.62, un cartel chico) ----------
        pg,errs=mk(b,W,H,mobile=mob); st(pg)
        pedir(pg)
        chk(wz_paso(pg)==[2,'tr'] and not pg.evaluate("document.querySelector('#dlgback').classList.contains('open')") and 'Roma → Venecia' in pg.locator('#modal .wzh1').inner_text(), f'{W}: pantalla del traslado al pedir el armado (al continuar el paso 2)')
        if W==390: pg.screenshot(path='/tmp/h8/s/v34_popup.png')
        # error: llegada antes que salida
        pg.fill('#trDep','14:00'); pg.fill('#trArr','10:00'); pg.click('#trgo'); pg.wait_for_timeout(400)
        chk(wz_paso(pg)==[2,'tr'] and 'después de la salida' in pg.locator('#trErr').inner_text() and pg.input_value('#trDep')=='14:00' and not S(pg)['transfers'], f'{W}: la pantalla avisa el error, conserva lo escrito y no guarda')
        # cancelar: la flecha del encabezado (v58.63; antes, el enlace «Cancelar» del cartel)
        pg.click('.wzback'); pg.wait_for_timeout(450)
        chk(not pg.evaluate("document.querySelector('#dlgback').classList.contains('open')") and pg.locator('#thinking').count()==0 and pg.locator('#modal.open').count()==1 and wz_paso(pg)==[2,''] and not S(pg)['transfers'], f'{W}: la flecha vuelve al asistente sin armar ni guardar')
        # omitir (v58.49: después de omitir se sigue al paso 3, y ahí se genera)
        pg.click('#wznext'); pg.wait_for_selector('.wz[data-sub="tr"]', timeout=8000); pg.wait_for_timeout(850)   # «Omitir traslado» no responde en los primeros 0,8 s
        pg.click('#trskip'); pg.wait_for_timeout(600)
        wz_lanzar(pg); pg.wait_for_timeout(600)
        waitplan(pg)
        s=S(pg); c=cnt(s)
        chk(s['transfers'].get('L1>L2',{}).get('skip') is True, f'{W}: Omitir guarda skip')
        chk(c.get(2,0)==0 and c.get(3,0)==0, f'{W}: días del traslado omitido sin visitas {dict(sorted(c.items()))}')
        chk(sum(v for k,v in c.items() if k in (0,1,4,5))>=4, f'{W}: el resto se arma')
        pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(300)
        chk('Omitido' in pg.locator('.trcard').inner_text() and 'Cargar' in pg.locator('.trcard .btn').inner_text(), f'{W}: tarjeta dice Omitido')
        if W==390: pg.screenshot(path='/tmp/h8/s/v34_dest_omitido.png', full_page=True)
        # reabrir el asistente: los dias del traslado omitido arrancan sin marcar
        pg.click('#howplan [data-go=smart]') if pg.locator('#howplan [data-go=smart]').count() else pg.evaluate("App.wizard()"); pg.wait_for_timeout(500)
        wz_ir(pg, 2)   # v58.49: los días están en el paso 2
        un=pg.evaluate("[...document.querySelectorAll('.wz .w_day')].map(x=>[x.value,x.checked])")
        print('   días asistente:', un)
        chk(dict(un).get('2') is False and dict(un).get('3') is False, f'{W}: días omitidos sin marcar')
        print('   ERR', errs[:3]); pg.context.close()
        # ---------- D. pantalla del traslado: guardar y seguir ----------
        pg,errs=mk(b,W,H,mobile=mob); st(pg)
        pedir(pg)
        # v58.64: el margen depende del medio. La expectativa de abajo (nada en Roma ese día, a lo sumo una visita en Venecia) es la de 3 h y 2 h: se elige «Avión».
        pg.click('label.trkind >> nth=1'); pg.wait_for_timeout(200)
        pg.fill('#trDep','13:00'); pg.fill('#trArr','16:00'); pg.click('#trgo'); pg.wait_for_timeout(600)
        wz_lanzar(pg); pg.wait_for_timeout(600)   # v58.49: «Guardar y seguir» lleva al paso 3; ahí se genera
        waitplan(pg)
        s=S(pg); t=s['transfers'].get('L1>L2'); c=cnt(s)
        chk(t and t['type']=='avion' and t['depT']=='13:00' and t['arrT']=='16:00' and not t.get('skip'), f'{W}: Guardar y seguir {t}')
        chk(c.get(2,0)==0 and c.get(3,0)<=1, f'{W}: se arma respetando el traslado (sale 13:00, llega 16:00) {dict(sorted(c.items()))}')
        print('   ERR', errs[:3]); pg.context.close()
        # ---------- E. de un día a otro (tren nocturno) ----------
        pg,errs=mk(b,W,H,mobile=mob); st(pg, shared=False)
        pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(300); pg.click('.trcard .btn'); pg.wait_for_timeout(400)
        chk(pg.locator('#trArrD').count()==1 and pg.locator('#trArrD option').count()==2, f'{W}: dias no seguidos: selector de dia de llegada')
        pg.fill('#trDep','22:30'); pg.fill('#trArr','07:00'); pg.select_option('#trArrD','2027-01-22'); pg.wait_for_timeout(200)
        w=pg.locator('#trWin').inner_text()
        # v58.64: en tren el margen es 1 h y 1 h: Roma hasta las 21:30 y Venecia desde las 08:00 (hasta la v58.63, 19:30 y 09:00 con cualquier medio)
        chk('21:30' in w and '08:00' in w and '19:30' not in w and '09:00' not in w, f'{W}: tren nocturno: {w[:130]}')
        pg.click('text=Guardar traslado'); pg.wait_for_timeout(500)
        t=S(pg)['transfers']['L1>L2']; chk(t['arrDate']=='2027-01-22' and t['arrT']=='07:00', f'{W}: guarda dia de llegada {t["arrDate"]}')
        pg.evaluate("App.openDay(3)"); pg.wait_for_timeout(500)
        tf=pg.evaluate("[...document.querySelectorAll('.trflag')].map(x=>x.innerText.replace(/\\s+/g,' '))")
        chk(any('08:00' in t and '1 h después' in t for t in tf), f'{W}: primer dia de Venecia arranca a las 08:00, 1 h después de llegar en tren: {tf}')
        print('   ERR', errs[:3]); pg.context.close()
        # ---------- F. horarios fijos dentro del traslado ----------
        pg,errs=mk(b,W,H,mobile=mob)
        # v58.64: 'avion' en vez de 'tren': la entrada de las 09:30 tiene que caer dentro del margen (en avión, desde las 09:00; en tren el margen arranca a las 11:00)
        st(pg, transfers={'L1>L2':{'type':'avion','depT':'12:00','arrT':'15:30','arrDate':'2027-01-21'}})
        pg.evaluate("App.tab('tickets')"); pg.evaluate("App.manual()"); pg.wait_for_timeout(400)
        pg.select_option('#mPlace','r-'+pg.evaluate("document.querySelector('#mPlace option').value").replace('r-','')) if False else None
        # elegir un lugar de Roma
        roma=pg.evaluate("[...document.querySelectorAll('#mPlace option')].map(o=>o.value).find(v=>v.startsWith('r-'))")
        pg.select_option('#mPlace',roma); pg.fill('#mDate','2027-01-21'); pg.fill('#mTime','13:30'); pg.click('text=Guardar entrada'); pg.wait_for_timeout(500)
        chk('Cae dentro de tu traslado' in pg.locator('#dlg h3').inner_text() and not S(pg)['tickets'], f'{W}: entrada dentro del traslado bloqueada')
        pg.click('#dlgYes'); pg.wait_for_timeout(300)
        # v58.19: 09:30 y no 09:00: el primer lugar de Roma de la lista (Altar de la Patria) abre a las 09:30 y ahora una entrada antes de abrir se avisa (AUD-04)
        pg.fill('#mTime','09:30'); pg.click('text=Guardar entrada'); pg.wait_for_timeout(500)
        chk(len(S(pg)['tickets'])==1, f'{W}: dentro del margen de 3 h antes sí se puede (09:30 con salida 12:00)')
        print('   ERR', errs[:3]); pg.context.close()
    b.close()
