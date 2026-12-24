import sys; sys.path.insert(0,'/tmp/h8')
from h import *
import json as J
OUT='/tmp/h8/s/t16_'
ok = lambda c, m: print(('OK    ' if c else 'FALLA ')+m)
modal = lambda pg: pg.evaluate("document.querySelector('#modal').classList.contains('open')")
mtxt = lambda pg: pg.evaluate("document.querySelector('#modal').innerText.replace(/\\s+/g,' ')")
body = lambda pg: pg.evaluate("document.querySelector('#pbody').innerText.replace(/\\s+/g,' ')")
st = lambda pg: pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4')||'null')")
def tab(pg, t, mobile):
    # v58.14: «Perfil» ya no es un botón de la barra (se entra por la «F» de arriba, o por Inicio → Preferencias): se abre con App.tab.
    # El resto de las secciones se toca en la barra. Si alguna abriera sola la pantalla de ingreso, se cierra con «Seguir sin cuenta» y se devuelve True (quien llama lo comprueba).
    if t == 'profile': pg.evaluate("App.tab('profile')")
    else: pg.click(f'.bnav [data-tab={t}]' if mobile else f'.tabs [data-tab={t}]')
    pg.wait_for_timeout(450)
    saw = pg.evaluate("document.querySelector('#modal').classList.contains('authsheet') && document.querySelector('#modal').classList.contains('open')")
    if saw: pg.click('text=Seguir sin cuenta'); pg.wait_for_timeout(350)
    return saw
def smart_sin_viaje(pg, mobile):
    # v58.15: sin viaje, Inicio solo trae «Definir viaje»; «Generar itinerario inteligente» sigue en la tarjeta de Perfil (lila hasta la v58.47; verde desde la v58.48) (sin viaje pide primero destino y fechas)
    tab(pg, 'profile', mobile); pg.click('#pbody .pplan'); pg.wait_for_timeout(450)
def hero_click(pg):
    b = pg.evaluate("(()=>{const r=document.querySelector('.hero h2').getBoundingClientRect();return [r.x+r.width/2, r.y+r.height/2]})()")
    pg.mouse.click(b[0], b[1]); pg.wait_for_timeout(450)
with sync_playwright() as p:
    b = browser(p)
    for W, mobile in ((390, True), (360, True), (1280, False)):
        print('=====', W)
        pg, errs = mk(b, W, 844 if mobile else 800, mobile)
        pg.goto('http://localhost:5240/'); pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
        # 1) se entra directo a Inicio, sin ventana bloqueante
        ok(not modal(pg), 'sin ventana al entrar (no obliga a elegir nada)')
        t = body(pg); print('  ', t[:200])
        ok('Planificá tu próximo viaje' in t and 'Elegí tus destinos y fechas para empezar.' in t, 'recuadro: «Planificá tu próximo viaje»')   # v58.15: nuevo subtítulo
        ok('Resumen del viaje' not in t and 'Tu viaje a' not in t, 'sin resumen ni «Tu viaje a …»')
        ok(pg.evaluate("document.querySelectorAll('.hero .choice').length") == 1 and pg.evaluate("!!document.querySelector('.hero [data-go=define]')") and pg.evaluate("!document.querySelector('.hero [data-go=smart]') && !document.querySelector('.hero [data-go=manual]')"), 'v58.15: dentro del recuadro, un solo botón: «Definir viaje» (ya no «Organizar mi viaje» ni «Planificación inteligente»)')
        pg.screenshot(path=f'{OUT}inicio_{W}.png')
        # 2) el resto de la app se puede ver
        tab(pg, 'map', mobile); ok(pg.evaluate("!!document.querySelector('.maplibregl-canvas, #map canvas')"), 'Mapa visible'); 
        ok(pg.evaluate("document.querySelector('#daybar').innerText.trim()") == '', 'Mapa: sin barra de días')
        pg.screenshot(path=f'{OUT}mapa_{W}.png')
        tab(pg, 'trip', mobile); t = body(pg); ok('Todavía no armaste tu viaje' in t and 'Planificar mi viaje' in t, 'Mi viaje: estado vacío con botón'); pg.screenshot(path=f'{OUT}mi_viaje_{W}.png')
        tab(pg, 'tickets', mobile); t = body(pg); ok('Tus entradas, en un solo lugar' in t and 'Planificar mi viaje' in t, 'Entradas: estado vacío con botón')
        saw = tab(pg, 'settings', mobile); ok(not saw and 'Ajustes' in body(pg), 'v58.14: sin viaje ni sesión, el botón «Ajustes» de la barra abre Ajustes y NO la pantalla de ingreso (antes lo hacía «Perfil»)'); tab(pg, 'profile', mobile); t = body(pg); ok('Todavía no tenés ningún viaje' in t and 'Crear nuevo viaje' in t and 'Preferencias distintas por ciudad' not in t, 'Perfil: sin viajes + crear'); pg.screenshot(path=f'{OUT}perfil_{W}.png')
        ok(pg.evaluate("document.querySelectorAll('.trow').length") == 0, 'Perfil: ninguna fila de viaje de ejemplo')
        # preferencias editables sin viaje
        pg.click('.prow >> nth=1'); pg.wait_for_timeout(300); ok(modal(pg), 'se puede cambiar una preferencia'); pg.click('#modal .btn.line'); pg.wait_for_timeout(200)
        # 3) explorar otra ciudad desde el botón de arriba
        tab(pg, 'map', mobile)   # v58: sin viaje, Inicio ya no trae el selector de ciudad; se explora desde el Mapa
        pg.click('[data-cityname]:visible'); pg.wait_for_timeout(300)
        ok('¿Qué ciudad querés explorar?' in mtxt(pg), 'v58.16: botón de la ciudad: «¿Qué ciudad querés explorar?» (antes «Explorar una ciudad»)')
        pg.screenshot(path=f'{OUT}explorar_{W}.png')
        explore_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(900)
        ok(not modal(pg) and pg.evaluate("document.querySelector('[data-cityname]').innerText").strip().startswith('Roma'), 'ciudad cambiada a Roma, sin ventana')
        ok(st(pg)['onboarded'] is False, 'sigue sin viaje (no se marcó nada)')
        # 4) popup de un lugar: sin días, con botón para planificar
        pg.evaluate("App.open('r-coliseo')"); pg.wait_for_timeout(600)
        t = mtxt(pg); ok('Coliseo' in t and 'Planificar mi viaje' in t and '¿Qué día vas a ir?' not in t, 'ficha de lugar: sin elegir día, con Planificar mi viaje'); pg.screenshot(path=f'{OUT}ficha_{W}.png')
        pg.evaluate("App.checkout('r-coliseo', 0)"); pg.wait_for_timeout(300); ok('Primero armá tu viaje' in mtxt(pg), 'reservar entrada: avisa que primero hay que armar el viaje')
        pg.click('#modal .btn.line'); pg.wait_for_timeout(250); ok(not modal(pg), '«Ahora no» cierra')
        # 5) tocar el recuadro abre la bienvenida (primera captura) y se puede cerrar
        tab(pg, 'home', mobile)
        hero_click(pg); ok(modal(pg) and '¿A dónde viajás?' in mtxt(pg) and 'Bienvenido' not in mtxt(pg), 'v58.16: tocar el recuadro abre «¿A dónde viajás?» (ya no hay bienvenida)'); pg.screenshot(path=f'{OUT}elegir_destino_{W}.png')
        ok(pg.evaluate("!document.querySelector('#modal').classList.contains('locked') && !!document.querySelector('#modal .mclose')"), 'la elección de destino no está bloqueada y tiene X')
        pg.click('#modal .mclose'); pg.wait_for_timeout(300); ok(not modal(pg), 'X cierra la elección de destino')
        hero_click(pg); ok('Ahora no, quiero mirar la app' not in mtxt(pg), 'v58.16: ya no está «Ahora no, quiero mirar la app» (se cierra con la ✕)'); pg.click('#modal .mclose'); pg.wait_for_timeout(300); ok(not modal(pg), 'la ✕ cierra (el botón «Ahora no, quiero mirar la app» ya no existe)')
        # fondo: tocar afuera también cierra (v58.16: solo en la compu, donde es una ventana centrada; en el celular ocupa toda la pantalla y no hay «afuera»)
        if not mobile: hero_click(pg); pg.mouse.click(5, 5); pg.wait_for_timeout(300); ok(not modal(pg), 'tocar afuera cierra')
        else: hero_click(pg); ok(pg.evaluate("(() => { const r = document.querySelector('#modal').getBoundingClientRect(); return r.left === 0 && r.top === 0 && r.width === innerWidth; })()"), 'v58.16: en el celular la elección de destino ocupa toda la pantalla'); pg.click('#modal .mclose'); pg.wait_for_timeout(300)
        pg.click('.hero [data-go=define]'); pg.wait_for_timeout(400); ok(modal(pg) and '¿A dónde viajás?' in mtxt(pg), 'v58.16: el botón «Definir viaje» abre «¿A dónde viajás?»'); pg.click('#modal .mclose'); pg.wait_for_timeout(200)
        ok(pg.evaluate("!document.querySelector('.nextstrip') && !document.querySelector('.qcard.wide')"), 'v58.15: ya no están «Siguiente paso» ni «Ciudades, fechas y alojamiento» (queda «Definir viaje»)')
        # 6) «Generar itinerario inteligente» sin viaje (desde Perfil): pide destino y fechas, y se puede volver atrás
        smart_sin_viaje(pg, mobile)
        ok(modal(pg) and '¿A dónde viajás?' in mtxt(pg) and not pg.evaluate("!!document.querySelector('#modal h2')&&document.querySelector('#modal h2').innerText.includes('Crear mi itinerario')"), 'Generar itinerario inteligente: primero destino (una sola ventana)')
        pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(300)
        ok('¿Cuándo viajás?' in mtxt(pg) and pg.evaluate("(document.querySelector('.cityplate')||{innerText:''}).innerText.includes('Roma')"), 'v58.16: calendario «¿Cuándo viajás?» con la tarjeta de Roma (antes «¿Cuándo estás en Roma?»)')
        pg.click('.cityplate >> text=Cambiar'); pg.wait_for_timeout(300); ok(pg.evaluate("!!document.querySelector('#countrybar') && document.querySelector('#countryname').innerText.trim() === 'Italia'"), 'v58.16: «Cambiar» en el calendario vuelve a elegir ciudad (a las ciudades de Italia)')
        pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(300)
        elegir_fechas(pg, 9, 12); pg.click('text=Confirmar fechas'); pg.wait_for_timeout(300)
        ok('Cancelar' in mtxt(pg) and 'Empezar el viaje' in mtxt(pg), 'lista de ciudades con Cancelar')
        pg.click('#modal .btn.line:has-text("Cancelar")'); pg.wait_for_timeout(300); ok(not modal(pg) and st(pg)['onboarded'] is False and st(pg)['assign'] == [], 'Cancelar no crea nada: sigue sin viaje')
        # ahora completo todo: viaje + asistente
        smart_sin_viaje(pg, mobile); pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(300)
        elegir_fechas(pg, 9, 12); pg.click('text=Confirmar fechas'); pg.wait_for_timeout(300)
        pg.click('text=Empezar el viaje'); pg.wait_for_timeout(1100)
        s = st(pg); ok(s['onboarded'] and s['trip']['legs'][0]['city'] == 'roma', 'viaje creado')
        # v58.49: ya no existen la ventana «Personalizá tu experiencia» ni «Crear mi itinerario». La primera vez se entra directo al paso 1 de
        # «Planificación inteligente» («Tu estilo de viaje»: las mismas preferencias), con la flecha de volver y «Continuar»; después viene el paso 2
        ok('Planificación inteligente' in mtxt(pg) and 'Paso 1 de 3' in mtxt(pg) and 'Tu estilo de viaje' in mtxt(pg) and 'Continuar' in mtxt(pg) and pg.evaluate("!!document.querySelector('#modal .wzback')") and 'Personalizá tu experiencia' not in mtxt(pg), 'la primera vez, antes del armado automático: paso 1 «Tu estilo de viaje», con Continuar y la flecha de volver'); pg.screenshot(path=f'{OUT}prefs_{W}.png')
        wz_seguir(pg); pg.wait_for_timeout(400)
        ok(modal(pg) and 'Paso 2 de 3' in mtxt(pg) and 'Días y horarios' in mtxt(pg) and 'Crear mi itinerario' not in mtxt(pg), 'después de «Continuar» se abre el paso 2, «Días y horarios»'); pg.screenshot(path=f'{OUT}asistente_{W}.png')
        wz_cerrar(pg)
        # 7) con viaje: Inicio normal (hero sin botón de fondo)
        tab(pg, 'home', mobile); t = body(pg); ok('Tu viaje a Roma' in t and 'Resumen del viaje' in t, 'con viaje: «Tu viaje a Roma» y resumen')
        ok(pg.evaluate("!document.querySelector('.herogo')"), 'con viaje: el recuadro no es el botón de planificar')
        # 8) eliminar el único viaje: vuelve a Inicio sin viaje, sin ventana
        tab(pg, 'profile', mobile); pg.click('.trow'); pg.click('text=Eliminar viaje'); pg.click('#modal .btn.dng'); pg.wait_for_timeout(800)
        tab(pg, 'home', mobile); t = body(pg); ok(not modal(pg) and 'Planificá tu próximo viaje' in t, 'tras eliminar el único viaje: Inicio sin viaje, sin ventana')
        print('  errores:', errs[:3]); pg.context.close()
    b.close()
