import sys, json, re, datetime; sys.path.insert(0,'/tmp/h8')
from h import *
OK=lambda m: print('OK  ',m)
def FAIL(m): print('FALLA',m)
def chk(c,m): (OK if c else FAIL)(m)
HR={'lat':41.9028,'lng':12.4964,'label':'Hotel Roma'}; HV={'lat':45.4408,'lng':12.3155,'label':'Hotel Venecia'}
A=lambda ids,day=0:[{'id':i,'day':day,'uid':f'{i}{day}'} for i in ids]
D0=['r-coliseo','r-foro','r-panteon','r-trevi','r-navona']
def S(pg): return pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")
def LV(s):
    L = s['live']; return (L.get('sim') or {}).get('parts') or L if L.get('sim') else L   # durante la simulación, lo recalculado vive dentro de la simulación
def base(pg, tickets=None, extra=None, assign=None):
    setup(pg, 'roma','2027-01-19','2027-01-25', assign or (A(D0,0)+A(['r-espana'],1)), HR, tickets, extra)
def names(pg):
    pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); pg.evaluate("App.view(0)"); pg.wait_for_timeout(300)
    return pg.eval_on_selector_all('.stop h4', 'els => els.map(e => e.textContent.trim())')
def mvtxt(pg): return pg.locator('#modal').inner_text()
def nextname(pg): return pg.locator('.mvnext h3').inner_text().strip() if pg.locator('.mvnext h3').count() else None
def arrive(pg):
    m=re.search(r'Llegada prevista (\d\d):(\d\d)', mvtxt(pg)); return int(m.group(1))*60+int(m.group(2)) if m else None
def hm(m): return f'{m//60:02d}:{m%60:02d}'
def overflow(pg):
    return pg.evaluate("""() => { const m = document.querySelector('#modal'); const b = document.querySelector('#pbody');
      return [m.scrollWidth - m.clientWidth, b ? b.scrollWidth - b.clientWidth : 0, document.documentElement.scrollWidth - innerWidth]; }""")
TK=lambda d,t,pid='r-coliseo',i='t1':{'id':i,'placeId':pid,'date':d,'time':t,'provider':'Tiqets','qty':2,'price':32,'code':'ABC123','holder':'Franco'}
with sync_playwright() as p:
    b=browser(p)
    for W in (390,360,1280):
        mob=W<600; H=844 if mob else 900
        print('=== ancho',W)
        # ---------- A. próxima reserva ----------
        pg,errs=mk(b,W,H,mobile=mob); base(pg, tickets=[TK('2027-01-20','10:00')])
        pg.evaluate("App.tab('home')"); pg.wait_for_timeout(400)
        t=pg.locator('#nextbook').inner_text()
        chk('Próxima reserva' in t and 'Coliseo' in t and re.search(r'faltan \d+ días', t) and '10:00' in t, f'{W}: tarjeta próxima reserva: {t.replace(chr(10)," | ")}')
        if W==390: pg.screenshot(path='/tmp/h8/s/v35_home.png', full_page=True)
        pg.click('#nextbook .nextbook'); pg.wait_for_timeout(400)
        chk(pg.locator('#modal.open .tkview').count()==1, f'{W}: tocar la tarjeta abre la entrada')
        pg.evaluate("App.close()")
        # sin reservas: no hay tarjeta
        base(pg); pg.evaluate("App.tab('home')"); pg.wait_for_timeout(300)
        chk(pg.locator('#nextbook .nextbook').count()==0, f'{W}: sin reservas no hay tarjeta')
        # el traslado entra antes que la entrada
        LG={'city':'roma','legs':[{'id':'L1','city':'roma','start':'2027-01-19','end':'2027-01-21','hotel':HR},{'id':'L2','city':'venecia','start':'2027-01-21','end':'2027-01-23','hotel':HV}]}
        setup(pg,'roma','2027-01-19','2027-01-21',A(D0,0),HR,[TK('2027-01-22','09:00','r-coliseo','t9')],{'trip':LG,'transfers':{'L1>L2':{'type':'tren','depT':'12:00','arrDate':'2027-01-21','arrT':'15:30','ref':'FR 9'}}})
        pg.evaluate("App.tab('home')"); pg.wait_for_timeout(300)
        t=pg.locator('#nextbook').inner_text()
        chk('Tren a Venecia' in t and '12:00' in t, f'{W}: el traslado más cercano va primero: {t.replace(chr(10)," | ")}')
        pg.click('#nextbook .nextbook'); pg.wait_for_timeout(400)
        chk(pg.evaluate("UI_tab()") if False else pg.locator('.trcard').count()>=1, f'{W}: el traslado lleva a Ciudades y fechas')
        pg.close()

        # ---------- B. Modo Viaje simulado ----------
        pg,errs=mk(b,W,H,mobile=mob); base(pg)
        nm=names(pg)
        chk(len(nm)==5, f'{W}: el día 1 tiene 5 paradas: {nm}')
        chk(pg.locator('#livebar .livebar').count()==0 and pg.locator('text=Probar el Modo Viaje').count()==1, f'{W}: Mi viaje ofrece probar el Modo Viaje')
        pg.click('text=Probar el Modo Viaje'); pg.wait_for_timeout(700)
        chk(pg.locator('#modal.open.mvmodal').count()==1, f'{W}: se abre el Modo Viaje')
        s=S(pg); chk(s['live']['sim'] is not None, f'{W}: simulación guardada')
        tx=mvtxt(pg)
        chk('Simulación' in tx and '0 de 5' in tx and 'En hora' in tx, f'{W}: simulación, 0 de 5, en hora')
        chk(nextname(pg)==nm[0], f'{W}: próxima parada = primera del plan ({nextname(pg)} / {nm[0]})')
        href=pg.locator('a.mvgo').get_attribute('href')
        chk(('destination=' in href and 'google' in href) or 'maps.apple.com' in href, f'{W}: "Ir a la próxima" abre un mapa: {href[:70]}')
        chk(pg.locator('.mvalt a').count()==1, f'{W}: enlace al otro mapa')
        if W==390: pg.screenshot(path='/tmp/h8/s/v35_mv_inicio.png')
        # ya lo visité
        pg.click('text=Ya lo visité'); pg.wait_for_timeout(400)
        chk('1 de 5' in mvtxt(pg) and nextname(pg)==nm[1], f'{W}: 1 de 5 y pasa a la segunda: {nextname(pg)}')
        chk(pg.locator('.mvrow.muted:has-text("Visitado")').count()==1, f'{W}: queda en "Ya pasó"')
        # saltar
        pg.click('.mvbtns .btn.line'); pg.wait_for_timeout(400)
        tx=mvtxt(pg); chk('1 de 5' in tx and '1 salteada' in tx and nextname(pg)==nm[2], f'{W}: saltar cuenta como pasada: {nextname(pg)}')
        # deshacer el salto
        pg.click('.mvrow.muted:has-text("Salteado") .link'); pg.wait_for_timeout(400)
        chk('1 de 5' in mvtxt(pg) and nextname(pg)==nm[1], f'{W}: deshacer vuelve a esa parada ({nextname(pg)})')
        # retraso: hora simulada = llegada prevista + 40
        a=arrive(pg); pg.evaluate(f"App.simTime('{hm(a+40)}')"); pg.wait_for_timeout(400)
        tx=mvtxt(pg); chk(re.search(r'(39|40|41) min atrasado', tx) and 'vas' not in tx.lower().split('atrasado')[0][-12:], f'{W}: "N min atrasado": {re.findall(r"[0-9]+ min atrasado", tx)}')
        chk('hot' in (pg.locator('.mvrecalc').get_attribute('class') or ''), f'{W}: el recalcular se resalta con retraso')
        # recalcular
        pg.click('.mvrecalc .btn'); pg.wait_for_timeout(600)
        s=S(pg); chk(len(LV(s)['order'])==1 and len(list(LV(s)['order'].values())[0])==4, f'{W}: recálculo guardado con 4 pendientes')
        a2=arrive(pg); chk(a2 is not None and a2>=a+40-1, f'{W}: ahora llega recién a las {hm(a2)} (hora simulada {hm(a+40)})')
        chk('En hora' in mvtxt(pg) or 'atrasado' not in mvtxt(pg), f'{W}: tras recalcular ya no figura atrasado')
        chk('Recalculado a las' in mvtxt(pg), f'{W}: dice a qué hora se recalculó')
        if W==390: pg.screenshot(path='/tmp/h8/s/v35_mv_recalc.png')
        # marcar otro fuera de orden: recalcula solo
        before=len(list(LV(S(pg))['order'].values())[0])
        pg.click('.mvrow:not(.muted) .mvchk >> nth=1'); pg.wait_for_timeout(600)
        s=S(pg); o=list(LV(s)['order'].values())[0]
        chk(len(o)==3 and '2 de 5' in mvtxt(pg), f'{W}: fuera de orden → 2 de 5 y quedan {len(o)} en el recorrido nuevo')
        chk(overflow(pg)[0]<=1, f'{W}: sin desborde horizontal {overflow(pg)}')
        # no entra: 22:30 y recalcular. En la simulación no se pasan visitas a otro día (el viaje real no se toca)
        pg.evaluate("App.simTime('22:30')"); pg.wait_for_timeout(300)
        s0=S(pg); pg.click('.mvrecalc .btn'); pg.wait_for_timeout(700)
        chk(not pg.evaluate("document.querySelector('#dlgback').classList.contains('open')") and 'no se pasan visitas a otro día' in pg.evaluate("document.querySelector('#toast').textContent"), f'{W}: en la simulación avisa que no entra pero no ofrece mover visitas')
        chk(json.dumps(S(pg)['assign'], sort_keys=True) == json.dumps(s0['assign'], sort_keys=True) and 'Pasar a otro día' not in mvtxt(pg), f'{W}: el itinerario real no cambia')
        # finalizar (sin pendientes: directo al resumen)
        pg.evaluate("App.simTime('09:30')")
        pg.click('text=Finalizar el día'); pg.wait_for_timeout(500)
        if pg.evaluate("document.querySelector('#dlgback').classList.contains('open')"): pg.click('#dlgYes'); pg.wait_for_timeout(500)
        tx=mvtxt(pg); chk('Día terminado' in tx and re.search(r'Hiciste \d+ de \d+', tx), f'{W}: resumen del día: {re.findall(r"Hiciste[^.]*", tx)}')
        if W==390: pg.screenshot(path='/tmp/h8/s/v35_mv_fin.png')
        pg.click('text=Reabrir el día'); pg.wait_for_timeout(400)
        chk('Día terminado' not in mvtxt(pg), f'{W}: reabrir el día')
        # persiste: recarga con la simulación activa
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1200)
        pg.evaluate("App.tab('home')"); pg.wait_for_timeout(300)
        chk(pg.locator('#livebar .livebar.sim').count()==1 and 'Simulación' in pg.locator('#livebar').inner_text(), f'{W}: tras recargar sigue la simulación en Inicio')
        pg.click('#livebar .btn'); pg.wait_for_timeout(500)
        chk(pg.locator('#modal.open.mvmodal').count()==1, f'{W}: la tarjeta abre el Modo Viaje')
        pg.click('#modal >> text=Terminar simulación'); pg.wait_for_timeout(500)
        s=S(pg); chk(s['live']['sim'] is None and pg.locator('#modal.open').count()==0, f'{W}: se termina la simulación')
        pg.evaluate("App.tab('home')"); pg.wait_for_timeout(300)
        chk(pg.locator('#livebar .livebar').count()==0, f'{W}: sin simulación no hay tarjeta de hoy')
        chk(not [e for e in errs if 'PAGEERR' in e], f'{W}: sin errores de página {errs[:2]}')
        pg.close()

        # ---------- B2. finalizar con pendientes ----------
        pg,errs=mk(b,W,H,mobile=mob); base(pg)
        pg.evaluate("App.simStart()"); pg.wait_for_timeout(600)
        pg.click('text=Finalizar el día'); pg.wait_for_timeout(400)
        chk(pg.evaluate("document.querySelector('#dlgback').classList.contains('open')") and '5 visitas sin marcar' in pg.locator('#dlg').inner_text(), f'{W}: pregunta antes de finalizar con pendientes')
        pg.click('#dlgNo'); pg.wait_for_timeout(300)
        chk('Día terminado' not in mvtxt(pg), f'{W}: "Seguir" no finaliza')
        pg.click('text=Finalizar el día'); pg.wait_for_timeout(400); pg.click('#dlgYes'); pg.wait_for_timeout(500)
        tx=mvtxt(pg); chk('Día terminado' in tx and 'Hiciste 0 de 5' in tx and 'Quedaron sin visitar' in tx and pg.locator('.mvrow.muted').count()==5, f'{W}: resumen con 5 sin visitar')
        chk(pg.locator('text=Pasarlos a otro día').count()==0, f'{W}: en la simulación no se ofrece pasar visitas a otro día')
        pg.close()

        # ---------- B3. mover visitas a otro día (Modo Viaje real: 22:30 en Roma del día 1) ----------
        pg,errs=mk(b,W,H,mobile=mob)
        pg.clock.set_fixed_time(datetime.datetime(2027,1,19,21,30,tzinfo=datetime.timezone.utc)); base(pg)
        pg.evaluate("App.mv()"); pg.wait_for_timeout(900)
        pg.click('.mvrecalc .btn'); pg.wait_for_timeout(700)
        chk(pg.evaluate("document.querySelector('#dlgback').classList.contains('open')") and 'No entra todo hoy' in pg.locator('#dlg').inner_text(), f'{W}: (real) avisa que no entra todo hoy')
        pg.click('#dlgYes'); pg.wait_for_timeout(500)
        chk('Pasar a otro día' in mvtxt(pg) and pg.locator('.mvday').count()>=3, f'{W}: (real) ofrece días ({pg.locator(".mvday").count()})')
        s0=S(pg); n0=len([a for a in s0['assign'] if a['day']==0])
        pg.click('.mvday >> nth=0'); pg.wait_for_timeout(700)
        s1=S(pg); n1=len([a for a in s1['assign'] if a['day']==0]); moved=[a for a in s1['assign'] if a['day']==1 and a['id']!='r-espana']
        chk(n1<n0 and len(moved)>=1 and len([a for a in s1['assign'] if a['id']=='r-coliseo'])==1, f'{W}: (real) se pasaron {n0-n1} lugares al otro día ({[a["id"] for a in moved]})')
        pg.close()
        pg,errs=mk(b,W,H,mobile=mob)
        pg.clock.set_fixed_time(datetime.datetime(2027,1,19,21,30,tzinfo=datetime.timezone.utc)); base(pg)
        pg.evaluate("App.mv()"); pg.wait_for_timeout(900)
        pg.click('text=Finalizar el día'); pg.wait_for_timeout(400); pg.click('#dlgYes'); pg.wait_for_timeout(500)
        pg.click('text=Pasarlos a otro día'); pg.wait_for_timeout(400); pg.click('.mvday >> nth=1'); pg.wait_for_timeout(600)
        s=S(pg); chk(len([a for a in s['assign'] if a['day']==2])==5 and not [a for a in s['assign'] if a['day']==0], f'{W}: (real) pasó los 5 al día elegido')
        chk(not [e for e in errs if 'PAGEERR' in e], f'{W}: sin errores de página {errs[:2]}')
        pg.close()

        # ---------- C. Día libre y sin lugares ----------
        pg,errs=mk(b,W,H,mobile=mob); base(pg, assign=A(['r-espana'],3))
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); pg.click('text=Probar el Modo Viaje'); pg.wait_for_timeout(600)
        chk('Hoy no tenés nada programado' in mvtxt(pg), f'{W}: día vacío: aviso')
        pg.close()

        # ---------- D. GPS y Cerca de mí ----------
        pg,errs=mk(b,W,H,mobile=mob); base(pg)
        pg.context.grant_permissions(['geolocation']); pg.context.set_geolocation({'latitude':41.8902,'longitude':12.4925})   # junto al Coliseo
        pg.evaluate("App.tab('map')"); pg.wait_for_timeout(900)
        chk(pg.locator('.loc-ctl').count()==1, f'{W}: botón Mi ubicación en el mapa')
        pg.click('.loc-ctl'); pg.wait_for_timeout(1500)
        chk(pg.locator('.me-mk').count()==1, f'{W}: punto azul en el mapa')
        if W==390: pg.screenshot(path='/tmp/h8/s/v35_mapa_gps.png')
        pg.evaluate("App.sheet(true)"); pg.wait_for_timeout(500)
        pg.click('.nchip'); pg.wait_for_timeout(1200)
        rows=pg.eval_on_selector_all('#elist .li', "els => els.map(e => [e.querySelector('.nm').textContent.trim(), e.querySelector('.sub').textContent.trim()])")
        chk(len(rows)>=5 and rows[0][0].startswith('Coliseo') and 'a pie' in rows[0][1] and 'línea recta' in rows[0][1], f'{W}: Cerca de mí: primero {rows[0] if rows else None}')
        def dm(t):
            m=re.match(r'([\d,]+) (m|km)', t); v=float(m.group(1).replace(',','.')); return v/1000 if m.group(2)=='m' else v
        ds=[dm(r[1]) for r in rows]
        chk(all(ds[i]<=ds[i+1]+1e-9 for i in range(len(ds)-1)), f'{W}: ordenado de más cerca a más lejos ({ds[:4]}…)')
        if W==390: pg.screenshot(path='/tmp/h8/s/v35_cerca.png')
        pg.click('.nchip'); pg.wait_for_timeout(500)
        chk(pg.locator('#elist .group').count()>=2, f'{W}: apagar Cerca de mí vuelve a la lista por categorías')
        # lejos de la ciudad
        pg.context.set_geolocation({'latitude':-34.9,'longitude':-56.16}); pg.click('.nchip'); pg.wait_for_timeout(5200)
        t=pg.locator('#elist').inner_text()
        chk('Estás a unos' in t and 'Probar desde el centro' in t, f'{W}: avisa que estás lejos: {t[:90]!r}')
        pg.click('#elist .link'); pg.wait_for_timeout(700)
        rows=pg.eval_on_selector_all('#elist .li', "els => els.map(e => e.querySelector('.sub').textContent.trim())")
        chk(len(rows)>=5 and 'Ubicación de prueba' in pg.locator('#nearbar').inner_text(), f'{W}: ubicación de prueba en el centro ({rows[:1]})')
        pg.close()

        # Modo Viaje con GPS (real, sin simulación): hoy no es día de viaje → avisa
        pg,errs=mk(b,W,H,mobile=mob); base(pg)
        pg.evaluate("App.mv()"); pg.wait_for_timeout(300)
        chk(pg.locator('#modal.open').count()==0, f'{W}: fuera de las fechas del viaje, Modo Viaje no se abre')
        pg.close()

        # ---------- E. Modo Viaje con GPS simulado en la ciudad ----------
        pg,errs=mk(b,W,H,mobile=mob); base(pg)
        pg.context.grant_permissions(['geolocation']); pg.context.set_geolocation({'latitude':41.9009,'longitude':12.4833})  # cerca de Trevi
        pg.evaluate("App.simStart()"); pg.wait_for_timeout(800)
        chk('Usar mi ubicación' in mvtxt(pg), f'{W}: sin GPS ofrece "Usar mi ubicación"')
        pg.click('text=Usar mi ubicación'); pg.wait_for_timeout(1800)
        chk(re.search(r'A [\d,]+ (m|km) de vos', mvtxt(pg)) is not None, f'{W}: con GPS muestra distancia a la próxima: {re.findall(r"A [0-9,]+ (?:m|km) de vos[^\\n]*", mvtxt(pg))}')
        if W==390: pg.screenshot(path='/tmp/h8/s/v35_mv_gps.png')
        pg.evaluate("App.simStop()"); pg.wait_for_timeout(300)
        pg.close()

        # ---------- F. permiso denegado ----------
        pg,errs=mk(b,W,H,mobile=mob); base(pg)
        pg.evaluate("App.tab('map')"); pg.wait_for_timeout(700)
        pg.click('.loc-ctl'); pg.wait_for_timeout(1500)
        d=pg.evaluate("document.querySelector('#dlgback').classList.contains('open')")
        chk(d and ('permiso' in pg.locator('#dlg').inner_text().lower() or 'no pudimos' in pg.locator('#dlg').inner_text().lower()), f'{W}: sin permiso: mensaje claro ({pg.locator("#dlg").inner_text()[:70]!r})')
        chk(pg.locator('.me-mk').count()==0, f'{W}: sin permiso no hay punto')
        pg.close()
    b.close()
