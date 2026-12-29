import sys; sys.path.insert(0,'/tmp/h8')
# v58.14: «Perfil» ya no es un botón de la barra (la barra trae «Ajustes»): se abre con App.tab('profile'), que es lo que hacen la «F» de arriba y Inicio → Preferencias.
from h import *
import json as J
OUT='/tmp/h8/s/t14_'
def photo(route):
    route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin':'*'}, body=J.dumps({'query':{'pages':{'1':{'thumbnail':{'source':'http://localhost:5240/logo-192.png'}}}}}))
ls = lambda pg: pg.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('viajes-')).sort()")
reg = lambda pg: pg.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1')||'null')")
rows = lambda pg: pg.evaluate("[...document.querySelectorAll('.trow')].map(r=>r.innerText.replace(/\\s+/g,' ').trim())")
cur = lambda pg: pg.evaluate("(()=>{const s=JSON.parse(localStorage.getItem('viajes-v4'));return s.trip.legs.map(l=>l.city).join('+')+' / assign='+s.assign.length+' / tid='+(s.tid||'')})()")
ok = lambda c, m: print(('OK    ' if c else 'FALLA ')+m)
with sync_playwright() as p:
    b = browser(p)
    for W, mobile in ((390, True), (360, True), (1280, False)):
        print('=====', W)
        pg, errs = mk(b, W, 844 if mobile else 800, mobile, wiki=photo)
        asg = [{'uid':'a1','id':'r-coliseo','day':0},{'uid':'a2','id':'r-foro','day':0},{'uid':'a3','id':'r-panteon','day':1}]
        setup(pg, 'roma', '2027-01-19', '2027-01-25', asg, None, [], None)
        # 1) migración: el viaje que ya tenías es el primero, abierto
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(500)
        r = rows(pg); print(r)
        ok(len(r) == 1 and 'Roma' in r[0] and 'Abierto' in r[0] and 'Enero 2027' in r[0] and '7 días' in r[0] and 'Próximo viaje' in r[0], 'migración: una fila Roma Abierto, Enero 2027 · 7 días · Próximo viaje')
        ok(len(ls(pg)) >= 2 and reg(pg) and len(reg(pg)['list']) == 1, 'registro creado: ' + str(ls(pg)))
        ok(pg.evaluate("!!document.querySelector('.tcover img')"), 'portada con foto')
        pg.screenshot(path=f'{OUT}perfil1_{W}.png')
        # 2) crear un viaje nuevo: no borra el anterior
        pg.click('.mytrips .btn'); pg.wait_for_timeout(400)
        ok(pg.evaluate("!!document.querySelector('.flag.free') && document.querySelector('.flag.free').innerText.includes('Mis viajes')"), 'aviso: el viaje actual queda guardado')
        pick_city(pg, 'París', 'Francia'); pg.wait_for_timeout(300)
        # calendario: dos días, contados desde hoy (si el mes no alcanza, la cuenta sigue en el siguiente)
        elegir_fechas(pg, 9, 13); pg.click('text=Confirmar fechas'); pg.wait_for_timeout(300)
        pg.click('text=Continuar a la planificación'); pg.wait_for_timeout(900)   # v58.62: el botón que cierra el paso 1 se llama «Continuar a la planificación» (antes «Empezar el viaje»)
        print(' toast:', pg.evaluate("document.querySelector('#toast').innerText"), '| actual:', cur(pg))
        ok('paris' in cur(pg) and 'assign=0' in cur(pg), 'viaje nuevo (París) abierto y vacío')
        ok(len(reg(pg)['list']) == 2, 'registro con 2 viajes')
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(500)
        r = rows(pg); print(r)
        ok(len(r) == 2 and 'París' in r[1] and 'Abierto' in r[1] and 'Roma' in r[0] and 'Abierto' not in r[0] and 'En preparación' in r[1], 'lista: Roma (guardado) y París (Abierto, En preparación)')
        pg.screenshot(path=f'{OUT}perfil2_{W}.png')
        # 3) abrir Roma: vuelven sus lugares
        pg.click('.trow:nth-child(1)'); pg.wait_for_timeout(300)
        pg.screenshot(path=f'{OUT}menu_{W}.png')
        ok(pg.evaluate("document.querySelector('#modal').innerText.includes('Abrir este viaje')"), 'menú del viaje con «Abrir este viaje»')
        pg.click('text=Abrir este viaje'); pg.wait_for_timeout(1000)
        print(' toast:', pg.evaluate("document.querySelector('#toast').innerText"), '| actual:', cur(pg), '| tab:', pg.evaluate("document.querySelector('.app').className"))
        ok('roma' in cur(pg) and 'assign=3' in cur(pg), 'Roma abierto con sus 3 lugares')
        ok('scr-home' in pg.evaluate("document.querySelector('.app').className"), 'va a Inicio')
        ok(pg.evaluate("document.querySelector('.hero h2, .herotxt h2').innerText").find('Roma') >= 0, 'Inicio muestra Roma')
        # 4) renombrar
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(400)
        pg.click('.trow:nth-child(1)'); pg.click('text=Cambiar nombre'); pg.wait_for_timeout(300)
        pg.fill('#tname', 'Vacaciones de enero'); pg.click('#modal >> text=Guardar'); pg.wait_for_timeout(400)
        r = rows(pg); print(r); ok('Vacaciones de enero' in r[0], 'renombrado')
        # 5) duplicar
        pg.click('.trow:nth-child(1)'); pg.click('text=Duplicar'); pg.wait_for_timeout(400)
        r = rows(pg); print(r); ok(len(r) == 3 and 'Vacaciones de enero (copia)' in r[1] and 'Abierto' not in r[1], 'duplicado (queda sin abrir, después del original)')
        # abrir la copia: tiene los mismos lugares
        pg.click('.trow:nth-child(2)'); pg.click('text=Abrir este viaje'); pg.wait_for_timeout(900)
        ok('assign=3' in cur(pg), 'la copia tiene los 3 lugares'); print('  ', cur(pg))
        # 6) eliminar la copia (abierta): pasa a abrirse otro
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(400)
        pg.click('.trow:nth-child(2)'); pg.click('text=Eliminar viaje'); pg.wait_for_timeout(300)
        ok(pg.evaluate("document.querySelector('#modal').innerText.includes('¿Eliminar este viaje?')"), 'pide confirmación')
        pg.screenshot(path=f'{OUT}borrar_{W}.png')
        pg.click('.btn.dng'); pg.wait_for_timeout(900)
        print(' actual:', cur(pg), '| reg:', reg(pg)['list'])
        ok(len(reg(pg)['list']) == 2, 'quedan 2 viajes')
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(400)
        r = rows(pg); print(r); ok(len(r) == 2 and sum('Abierto' in x for x in r) == 1, 'una sola fila abierta')
        # eliminar uno que no está abierto
        idx = [i for i, x in enumerate(r) if 'Abierto' not in x][0] + 1
        pg.click(f'.trow:nth-child({idx})'); pg.click('text=Eliminar viaje'); pg.click('.btn.dng'); pg.wait_for_timeout(600)
        r = rows(pg); print(r); ok(len(r) == 1 and 'Abierto' in r[0], 'queda 1 viaje abierto')
        print(' claves:', ls(pg))
        ok(not any(k.startswith('viajes-trip-') for k in ls(pg)), 'sin viajes guardados de más en el almacenamiento')
        # 7) eliminar el único: empieza de cero
        pg.click('.trow:nth-child(1)'); pg.click('text=Eliminar viaje'); pg.wait_for_timeout(300)
        ok('único viaje' in pg.evaluate("document.querySelector('#modal').innerText"), 'aviso de único viaje')
        pg.click('.btn.dng'); pg.wait_for_timeout(900)
        ok(not pg.evaluate("document.querySelector('#modal').classList.contains('open')"), 'sin ventana: queda Inicio sin viaje')
        # 8) recarga: todo se mantiene
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900)
        ok(len(reg(pg)['list']) == 1, 'registro sobrevive a recargar')
        print(' errores:', [e for e in errs][:3])
        pg.context.close()
    b.close()
