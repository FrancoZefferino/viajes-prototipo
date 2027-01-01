# v58.2 · Pedido del 12/12 (14:38): inicio con dos botones, selector país → ciudad, calendario en el mes de hoy, escala 0–5 de intereses,
# botón «Agregá tu alojamiento», máximos por día según la escala, variedad en los días y visitas exteriores al priorizar lo gratuito.
import sys, json, re, datetime as dt; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:300]))
def sec(nombre):
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:200])
    return deco
def S(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
MT = {'type': 'FeatureCollection', 'features': [
  {'id': 'poi.1', 'text': 'Hotel Palacio', 'place_name': 'Hotel Palacio, Calle de Bailén 2, 28071 Madrid, España', 'geometry': {'type': 'Point', 'coordinates': [-3.7142, 40.4179]}}]}
def mt_ok(route): route.fulfill(status=200, content_type='application/json', body=json.dumps(MT))

HOY = dt.date.today()
MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
def mes_de(d): return f'{MESES[d.month - 1]} de {d.year}'
def mas_meses(d, n):
    m = d.month - 1 + n
    return dt.date(d.year + m // 12, m % 12 + 1, 1)

with sync_playwright() as p:
    b = browser(p)

    # ---------- A. Calendario: abre en el mes de hoy, con los días anteriores bloqueados ----------
    @sec('A · calendario')
    def _():
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900)
            pg.evaluate('App.planTrip()'); pg.wait_for_timeout(500)
            pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(500)
            titulo = pg.inner_text('.calnav b').strip().lower()
            chk(titulo == mes_de(HOY), f'{W} · A: el calendario de un viaje nuevo abre en el mes de hoy ({mes_de(HOY)})', titulo)
            dis = pg.eval_on_selector_all('.calgrid .cd:not(.empty)', 'els => els.map(e => [e.querySelector("b").innerText.trim(), e.disabled, e.classList.contains("past")])')
            pasados = [d for d, off, past in dis if off]
            chk(pasados == [str(i) for i in range(1, HOY.day)], f'{W} · A: bloqueados exactamente los días anteriores a hoy (1 a {HOY.day - 1}); hoy y los siguientes se pueden elegir', pasados)
            chk(all(past == off for d, off, past in dis), f'{W} · A: los bloqueados se ven apagados (clase «past»)', dis[:3])
            hoy_btn = [d for d, off, past in dis if d == str(HOY.day)]
            chk(len(hoy_btn) == 1 and not [1 for d, off, past in dis if d == str(HOY.day) and off], f'{W} · A: el día de hoy ({HOY.day}) está habilitado', dis)
            prev_off = pg.eval_on_selector('.calnav button[aria-label="Mes anterior"]', 'e => e.disabled')
            chk(prev_off, f'{W} · A: «Mes anterior» está bloqueado en el mes de hoy')
            pg.click('.calnav button[aria-label="Mes siguiente"]'); pg.wait_for_timeout(250)
            sig = mas_meses(HOY, 1)
            chk(pg.inner_text('.calnav b').strip().lower() == mes_de(sig), f'{W} · A: «Mes siguiente» muestra {mes_de(sig)}', pg.inner_text('.calnav b'))
            chk(not pg.eval_on_selector('.calnav button[aria-label="Mes anterior"]', 'e => e.disabled'), f'{W} · A: ya en el mes siguiente, «Mes anterior» se habilita')
            n_dis = pg.eval_on_selector_all('.calgrid .cd:not(.empty)[disabled]', 'els => els.length')
            chk(n_dis == 0, f'{W} · A: en el mes siguiente no hay días bloqueados', n_dis)
            pg.click('.calnav button[aria-label="Mes anterior"]'); pg.wait_for_timeout(250)
            chk(pg.inner_text('.calnav b').strip().lower() == mes_de(HOY), f'{W} · A: «Mes anterior» vuelve al mes de hoy')
            chk(pg.eval_on_selector('.calnav button[aria-label="Mes anterior"]', 'e => e.disabled'), f'{W} · A: y se vuelve a bloquear')
            # elegir fechas desde hoy funciona
            a = HOY + dt.timedelta(days=1) if HOY.day < 28 else HOY
            pg.click(f'.calgrid .cd:not(.empty):has(b:text-is("{HOY.day}"))'); pg.wait_for_timeout(200)
            chk('Tocá el día de salida' in pg.inner_text('.calsum') or 'salida' in pg.inner_text('.calsum'), f'{W} · A: después de la llegada pide el día de salida', pg.inner_text('.calsum'))
            chk(not errs, f'{W} · A: sin errores en la consola', errs[:2])
            pg.context.close()

    # ---------- A2. Agregar una ciudad a un viaje: el calendario abre en el mes en que termina la última (no cambia) ----------
    @sec('A2 · agregar ciudad')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-19', '2027-01-25')
        pg.evaluate("App.legAdd('cur')"); pg.wait_for_timeout(500)
        pick_city(pg, 'Florencia', 'Italia'); pg.wait_for_timeout(500)
        titulo = pg.inner_text('.calnav b').strip().lower()
        chk(titulo == 'enero de 2027', 'A2: al agregar otra ciudad, el calendario abre en el mes de la salida de la última (enero de 2027)', titulo)
        pg.context.close()


    # ---------- B. Inicio sin viaje: un solo botón (v58.15; en la v58.2 eran dos: «Organizar mi viaje» y «Planificación inteligente») ----------
    # v58.62 (dibujo de Franco del 29/12/2026): el título es «Planificá tu viaje a tu manera y en menos tiempo.», el botón dice solo «Crear viaje» con su flecha (antes «Definir viaje»
    # con una segunda línea y un ícono) y el recuadro ya no es un botón entero: lo que se toca, además del botón, es la foto. Elegir destino se titula «Elegí tus destinos».
    @sec('B · inicio sin viaje')
    def _():
        for W in (390, 360, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1000)
            t = pg.inner_text('.hero')
            chk('Planificá tu viaje a tu manera y en menos tiempo.' in t and 'Elegí tus destinos y fechas para empezar.' in t, f'{W} · B: arriba dice «Planificá tu viaje a tu manera y en menos tiempo.» y «Elegí tus destinos y fechas para empezar.»', t)
            btn = pg.query_selector('.hero [data-go=define]')
            chk(btn is not None and pg.evaluate("document.querySelectorAll('.hero .choice').length") == 1 and 'Organizar mi viaje' not in t and 'Generar itinerario inteligente' not in t and 'Planificación inteligente' not in t, f'{W} · B: hay un solo botón, «Crear viaje» (ya no hay «Organizar mi viaje» ni la planificación inteligente)')
            if not btn: pg.context.close(); continue
            bt = btn.inner_text()
            chk(bt.strip() == 'Crear viaje', f'{W} · B: el botón dice solo «Crear viaje»', bt)
            rb, rh = btn.bounding_box(), pg.query_selector('.hero').bounding_box()
            chk(rb['width'] >= rh['width'] * 0.8, f'{W} · B: ocupa casi todo el ancho del recuadro', (rb['width'], rh['width']))
            chk(rb['x'] >= rh['x'] and rb['x'] + rb['width'] <= rh['x'] + rh['width'] + 1, f'{W} · B: y no se sale del recuadro', (rb, rh))
            chk(btn.evaluate('e => e.querySelectorAll("svg").length') == 1, f'{W} · B: lleva su flecha (y ningún otro ícono)')
            colb = btn.evaluate('e => getComputedStyle(e).backgroundColor')
            chk(colb == 'rgb(15, 118, 110)', f'{W} · B: «Crear viaje» es verde', colb)
            # v58.62: tocar la foto (fuera del botón) abre el selector de país; el título ya no es parte de un botón, así que tocarlo no hace nada
            h2 = pg.query_selector('.hero h2').bounding_box()
            pg.mouse.click(h2['x'] + 20, h2['y'] + h2['height'] / 2); pg.wait_for_timeout(450)
            chk(pg.locator('#modal.open').count() == 0, f'{W} · B: tocar el título no abre nada (ya no es un botón)')
            ft = pg.query_selector('.hero .startfoto img').bounding_box()
            pg.mouse.click(ft['x'] + ft['width'] / 2, ft['y'] + ft['height'] / 3); pg.wait_for_timeout(450)
            chk(pg.locator('#modal.open').count() == 1 and 'Elegí tus destinos' in pg.inner_text('#modal'), f'{W} · B: tocar la foto abre «Elegí tus destinos»', pg.inner_text('#modal')[:80])
            cerrar_pant(pg)
            pg.click('.hero [data-go=define]'); pg.wait_for_timeout(450)
            chk('Elegí tus destinos' in pg.inner_text('#modal'), f'{W} · B: «Crear viaje» abre lo mismo', pg.inner_text('#modal')[:80])
            cerrar_pant(pg)
            chk(pg.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1"), f'{W} · B: sin desborde horizontal')
            chk(not errs, f'{W} · B: sin errores en la consola', errs[:2])
            if W == 390: pg.screenshot(path='/tmp/h8/v5815_inicio_sin_viaje_390.png')
            pg.context.close()

    # ---------- C. Inicio con viaje: «¿Cómo querés armar tu viaje?» con dos botones (v58.15; en la v58.2 estaban dentro del recuadro del viaje) ----------
    # v58.48 (dibujo de Franco del 23/12/2026): el bloque se llamaba «¿Cómo querés planificar tu itinerario?», iba dentro de una tarjeta y pintaba el inteligente de lila y el manual de verde.
    # Ahora no tiene recuadro, el inteligente va en verde lleno y el manual en blanco con borde verde (desde la v58.71 no queda ningún violeta). El detalle está en t65.py.
    @sec('C · inicio con viaje')
    def _():
        for W in (390, 360, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            setup(pg, 'madrid', '2027-01-11', '2027-01-17')
            t = pg.inner_text('.hero')
            # v58.62 (dibujo de Franco del 29/12/2026): con el viaje todavía sin lugares el título son las ciudades («Madrid, España»; antes «Tu viaje a Madrid») y las fechas van con el mes entero
            chk('Madrid, España' in t and '11–17 de enero · 7 días' in t and 'Tu viaje a' not in t, f'{W} · C: «Madrid, España» y «11–17 de enero · 7 días»', t)
            chk(pg.evaluate("document.querySelector('.hero [data-go]') === null && document.querySelector('.hero .herocap') === null"), f'{W} · C: el recuadro del viaje ya no lleva botones ni leyendas adentro')
            sm = pg.query_selector('#howplan [data-go=smart]'); ma = pg.query_selector('#howplan [data-go=manual]')
            chk(sm is not None and ma is not None, f'{W} · C: «¿Cómo querés armar tu viaje?» tiene los dos botones')
            if not (sm and ma): pg.context.close(); continue
            chk(sm.query_selector('b').inner_text().strip() == 'Planificación inteligente' and ma.query_selector('b').inner_text().strip() == 'Planificación manual', f'{W} · C: textos de los botones (v58.62: antes «Generar itinerario inteligente» y «Crear itinerario manualmente»)', (sm.inner_text(), ma.inner_text()))
            order = pg.evaluate("""(() => [...document.querySelectorAll('#howplan [data-go]')].map(e => e.dataset.go))()""")
            chk(order == ['smart', 'manual'], f'{W} · C: orden: primero el inteligente, después el manual', order)
            rs, rm = sm.bounding_box(), ma.bounding_box()
            chk(abs(rs['x'] - rm['x']) < 2 and abs(rs['width'] - rm['width']) < 2 and rs['y'] < rm['y'], f'{W} · C: mismo ancho, uno debajo del otro', (rs, rm))
            cs = sm.evaluate('e => getComputedStyle(e).backgroundColor'); cm = ma.evaluate('e => getComputedStyle(e).backgroundColor')
            chk(cs == 'rgb(15, 118, 110)' and cm == 'rgb(255, 255, 255)', f'{W} · C: verde lleno para la inteligente y blanco (con borde verde) para la manual', (cs, cm))
            chk(pg.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1"), f'{W} · C: sin desborde horizontal')
            rc = pg.query_selector('#howplan').bounding_box()
            chk(rm['y'] + rm['height'] <= rc['y'] + rc['height'] + 1 and rs['x'] >= rc['x'] and rs['x'] + rs['width'] <= rc['x'] + rc['width'] + 1, f'{W} · C: los botones quedan dentro de su bloque (ya sin recuadro)')
            chk(not errs, f'{W} · C: sin errores en la consola', errs[:2])
            if W == 390: pg.screenshot(path='/tmp/h8/v5815_inicio_con_viaje_390.png')
            pg.context.close()

    # ---------- D. «Planificación manual» (antes «Crear itinerario manualmente») = a mano: va directo al mapa y no pide preferencias ----------
    @sec('D · organizar a mano')
    def _():
        # con viaje (celular y escritorio)
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': False})
            pg.click('#howplan [data-go=manual]'); pg.wait_for_timeout(700)
            chk(not pg.evaluate("document.querySelector('#modal').classList.contains('open')"), f'{W} · D: con viaje, «Planificación manual» no abre ninguna ventana (no pide preferencias)')
            act = pg.evaluate("document.querySelector('.bnav button.active, .tabs button.active').dataset.tab")
            chk(act == 'map', f'{W} · D: lleva directo al Mapa', act)
            chk(S(pg).get('prefsDone') is False, f'{W} · D: no se marcaron las preferencias como hechas (no se pidieron)', S(pg).get('prefsDone'))
            pg.context.close()
        # con viaje, «Planificación inteligente» sí pide preferencias (primera vez)
        pg, errs = mk(b, 390)
        setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': False})
        pg.click('#howplan [data-go=smart]'); pg.wait_for_timeout(700)
        # v58.49: las preferencias son el paso 1 («Tu estilo de viaje») de «Planificación inteligente»; la ventana «Personalizá tu experiencia» ya no existe
        chk(wz_paso(pg) == [1, ''] and wz_avance(pg) == '1 de 3' and 'Tu estilo de viaje' in pg.inner_text('#modal'), 'D: «Planificación inteligente» sí pide las preferencias (el paso 1 del asistente; v58.62: ya sin el texto «Paso 1 de 3», queda la barra)', pg.inner_text('#modal')[:80])
        pg.context.close()
        # sin viaje, de punta a punta: «Crear viaje» → ciudad y fechas → vuelve a Inicio (sin ventanas ni preferencias), con los dos caminos para elegir
        pg, errs = mk(b, 390)
        pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900)
        pg.click('.hero [data-go=define]'); pg.wait_for_timeout(500)
        pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(400)
        elegir_fechas(pg, 9, 12); pg.click('text=Confirmar fechas'); pg.wait_for_timeout(400)
        pg.click('text=Continuar a la planificación'); pg.wait_for_timeout(1200)   # v58.62: antes «Empezar el viaje»
        s = S(pg)
        chk(s['onboarded'] and s['trip']['legs'][0]['city'] == 'roma', 'D: sin viaje, «Crear viaje»: se crea el viaje a Roma')
        chk(not pg.evaluate("document.querySelector('#modal').classList.contains('open')"), 'D: y no se abre ninguna ventana (ni preferencias ni el asistente)')
        act = pg.evaluate("document.querySelector('.bnav button.active').dataset.tab")
        chk(act == 'home', 'D: y queda en Inicio, con los dos caminos para planificar (v58.15: ya no salta al mapa)', act)
        chk(pg.evaluate("document.querySelectorAll('#howplan [data-go]').length") == 2, 'D: …los dos botones de «¿Cómo querés armar tu viaje?»')
        chk(not s.get('prefsDone'), 'D: sin preguntar preferencias')
        pg.context.close()
        # «Planificación inteligente» sin viaje (desde la tarjeta de Perfil, verde desde la v58.48): pide destino y fechas y después las preferencias
        pg, errs = mk(b, 390)
        pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900)
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(400)
        pg.click('#pbody .pplan'); pg.wait_for_timeout(500)
        pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(400)
        elegir_fechas(pg, 9, 12); pg.click('text=Confirmar fechas'); pg.wait_for_timeout(400)
        pg.click('text=Continuar a la planificación'); pg.wait_for_timeout(1200)   # v58.62: antes «Empezar el viaje»
        chk(wz_paso(pg) == [1, ''] and 'Tu estilo de viaje' in pg.inner_text('#modal'), 'D: sin viaje, inteligente (desde Perfil): después de crear el viaje pide las preferencias (el paso 1 del asistente)', wz_paso(pg))
        pg.context.close()


    # ---------- E. Selector: «es» muestra España (país) y recién al tocarla aparecen sus ciudades (ya hecho en la v58.1; se deja fijado) ----------
    @sec('E · selector país → ciudad')
    def _():
        pg, errs = mk(b, 390)
        pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900)
        pg.click('.hero [data-go=define]'); pg.wait_for_timeout(500)
        vis_p = lambda: pg.evaluate("[...document.querySelectorAll('#pk_countries .pkrow')].filter(e => e.getClientRects().length > 0).map(e => e.querySelector('b').textContent)")
        vis_c = lambda: pg.evaluate("[...document.querySelectorAll('#pk_cities .pkcity, #pk_citylist .pkcity')].filter(e => e.getClientRects().length > 0).map(e => e.querySelector('b').textContent)")
        chk(pg.inner_text('#cityask') == 'Elegí tus destinos', 'E: arriba dice «Elegí tus destinos» (v58.62; antes «¿A dónde viajás?»)', pg.inner_text('#cityask'))
        pg.fill('#citysearch', 'es'); pg.wait_for_timeout(200)
        chk(vis_p()[0] == 'España', 'E: escribir «es» muestra primero el país «España»', vis_p())
        chk('Madrid' not in vis_c() and 'Barcelona' not in vis_c(), 'E: sin las ciudades de España todavía (Madrid, Barcelona no aparecen)', vis_c())
        pg.click('#pk_countries .pkrow:has-text("España")'); pg.wait_for_timeout(300)
        chk(pg.inner_text('#countryname') == 'España', 'E: tocada España, el título pasa a ser «España» con su bandera (v58.16; antes la pregunta «¿Qué ciudad de España vas a visitar?»)', pg.inner_text('#countryname'))
        cs = vis_c()
        ciudades_esp = ['Madrid', 'Barcelona', 'Sevilla', 'Granada', 'Valencia', 'San Sebastián', 'Málaga',   # las primeras
                        'Palma de Mallorca', 'Toledo', 'Córdoba', 'Bilbao', 'Segovia', 'Salamanca', 'Girona', 'Santiago de Compostela', 'Ronda',   # etapa 1 del catálogo (v58.9)
                        'Cádiz', 'Alicante', 'Marbella', 'Zaragoza', 'Tarragona', 'Ibiza (ciudad)']   # etapa 2 del catálogo (v58.10)
        chk('Madrid' in cs and 'Barcelona' in cs and sorted(cs) == sorted(ciudades_esp), 'E: se ven solo las ciudades de España (las 22)', cs)
        chk(vis_p() == [], 'E: y ya no se ve ningún país')
        pg.context.close()


    # ---------- F. Las preferencias al armar: escala de 0 a 5, sin Gastronomía ni Compras ----------
    # v58.49: lo que era la ventana «Personalizá tu experiencia» es el paso 1 («Tu estilo de viaje») de «Planificación inteligente»: una tarjeta por interés
    # (.wzint, antes .irow) con la misma escala 0–5; la frase de la escala es «0 = Nada · 5 = Muchísimo». «Continuar» lleva al paso 2 y los máximos por día
    # se ven en «Límites de visitas por día», en el paso 3 (antes, en la misma ventana de «Crear mi itinerario»).
    @sec('F · escala 0 a 5')
    def _():
        for W in (390, 360, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': False})
            pg.click('#howplan [data-go=smart]'); pg.wait_for_timeout(700)
            m = pg.inner_text('#modal')
            chk(wz_avance(pg) == '1 de 3' and 'Tu estilo de viaje' in m, f'{W} · F: se abre el paso 1, «Tu estilo de viaje»', m[:80])
            labs = pg.eval_on_selector_all('#pfform .wzint .wzintl', 'els => els.map(e => e.innerText.trim())')
            chk(labs == ['Monumentos históricos', 'Museos', 'Paseos a pie', 'Parques y jardines'], f'{W} · F: 4 intereses: monumentos, museos, paseos a pie y parques', labs)
            chk(all(w not in m for w in ('Gastronomía', 'Compras', 'No me interesa', 'Medio', 'Alto')), f'{W} · F: sin Gastronomía, Compras ni las palabras «No me interesa / Medio / Alto»')
            vals = pg.evaluate("Object.fromEntries([...document.querySelectorAll('#pfform .wzint')].map(r => [r.querySelector('input').name, [...r.querySelectorAll('input')].map(i => i.value)]))")
            chk(list(vals.keys()) == ['int_monumento', 'int_museo', 'int_paseo', 'int_parque'] and all(v == ['0', '1', '2', '3', '4', '5'] for v in vals.values()), f'{W} · F: cada interés se elige del 0 al 5', vals)
            txt = pg.eval_on_selector_all('#pfform .wzint[data-c=monumento] .seg3 span', 'els => els.map(e => e.innerText.trim())')
            chk(txt == ['0', '1', '2', '3', '4', '5'], f'{W} · F: se ven los números 0 a 5', txt)
            sel = pg.evaluate("Object.fromEntries([...document.querySelectorAll('#pfform .wzint')].map(r => [r.querySelector('input').name, (r.querySelector('input:checked') || {}).value]))")
            chk(sel == {'int_monumento': '4', 'int_museo': '3', 'int_paseo': '3', 'int_parque': '3'}, f'{W} · F: ya viene marcado un valor medio en cada uno', sel)
            pista = pg.eval_on_selector_all('#pfform .wzhint', 'els => els.map(e => e.innerText.trim())')
            chk('0 = Nada · 5 = Muchísimo' in pista, f'{W} · F: una frase explica la escala (0 = nada, 5 = muchísimo)', pista)
            boxes = pg.eval_on_selector_all('#pfform .wzint[data-c=monumento] .seg3 span', 'els => els.map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })')
            chk(all(w >= 34 and h >= 34 for w, h in boxes), f'{W} · F: cada número se puede tocar con el dedo (≥ 34 px)', boxes)
            ov = pg.evaluate("document.querySelectorAll('#pfform .wzint').length !== 4 || [...document.querySelectorAll('#pfform .wzint')].some(r => r.scrollWidth > r.clientWidth + 1) || document.documentElement.scrollWidth > window.innerWidth + 1")
            chk(not ov, f'{W} · F: nada se sale de su fila')
            if W == 390: pg.screenshot(path='/tmp/h8/v582_escala_390.png', full_page=False)
            # elijo: museos 5, monumentos 1, parques 0
            pg.click('#pfform input[name=int_museo][value="5"] + span'); pg.click('#pfform input[name=int_monumento][value="1"] + span'); pg.click('#pfform input[name=int_parque][value="0"] + span')
            wz_seguir(pg); pg.wait_for_timeout(300)
            chk(wz_paso(pg) == [2, ''] and 'Días y horarios' in pg.inner_text('#modal'), f'{W} · F: «Continuar» sigue con el paso 2, «Días y horarios»', wz_paso(pg))
            iv = S(pg)['prefs']['interests']
            chk(iv == {'monumento': 1, 'museo': 5, 'paseo': 3, 'parque': 0}, f'{W} · F: se guardaron números de la escala', iv)
            wz_seguir(pg); wz_sub(pg, '#limbtn', 'lim')
            mx = pg.evaluate("({ mon: document.querySelector('#w_monumento').textContent.trim(), mus: document.querySelector('#w_museo').textContent.trim(), par: document.querySelector('#w_parque').textContent.trim() })")
            chk(mx == {'mon': '1', 'mus': '10', 'par': '0'}, f'{W} · F: y los máximos por día salen solos de la escala: monumentos 1→1, museos 5→10, parques 0→0', mx)
            chk(not errs, f'{W} · F: sin errores en la consola', errs[:2])
            pg.context.close()
        # cada nivel de la escala da su máximo (0→0, 1→1, 2→3, 3→5, 4→7, 5→10)
        pg, errs = mk(b, 390)
        esperado = {0: '0', 1: '1', 2: '3', 3: '5', 4: '7', 5: '10'}
        for n, mx in esperado.items():
            setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': True, 'prefs': {'fitness': 6, 'priority': 'equilibrado', 'pace': 'normal', 'interests': {'monumento': n, 'museo': n, 'paseo': 3, 'parque': n}}})
            wz_abrir(pg, 3); wz_sub(pg, '#limbtn', 'lim')
            got = pg.evaluate("['monumento', 'museo', 'parque'].map(c => document.querySelector('#w_' + c).textContent.trim())")
            chk(got == [mx, mx, mx], f'F: nivel {n} → máximo por día {mx} en monumentos, museos y parques', got)
        pg.context.close()

    # ---------- G. Perfil: los intereses con su número y se editan con la misma escala ----------
    @sec('G · perfil')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': True, 'prefs': {'fitness': 6, 'priority': 'equilibrado', 'pace': 'normal', 'interests': {'monumento': 5, 'museo': 0, 'paseo': 2, 'parque': 4}}})
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(600)
        chips = pg.eval_on_selector_all('.ichip', 'els => els.map(e => [e.innerText.trim(), e.classList.contains("on")])')
        chk(chips == [['Monumentos históricos · 5', True], ['Museos · 0', False], ['Paseos a pie · 2', True], ['Parques y jardines · 4', True]], 'G: Perfil muestra cada interés con su número (apagado si es 0)', chips)
        pg.evaluate("App.editPref('int')"); pg.wait_for_timeout(400)
        sel = pg.evaluate("Object.fromEntries([...document.querySelectorAll('#modal .irow')].map(r => [r.querySelector('input').name, (r.querySelector('input:checked') || {}).value]))")
        chk(sel == {'int_monumento': '5', 'int_museo': '0', 'int_paseo': '2', 'int_parque': '4'}, 'G: «Tus intereses» abre con lo guardado marcado en la escala', sel)
        chk(all(w not in pg.inner_text('#modal') for w in ('Gastronomía', 'Compras', 'No me interesa')), 'G: sin Gastronomía ni Compras')
        pg.click('#modal input[name=int_museo][value="2"] + span'); pg.click('#modal input[name=int_monumento][value="0"] + span')
        pg.click('#modal .btn.block:has-text("Guardar")'); pg.wait_for_timeout(500)
        st = S(pg)
        chk(st['prefs']['interests'] == {'monumento': 0, 'museo': 2, 'paseo': 2, 'parque': 4}, 'G: se guardó (números)', st['prefs']['interests'])
        chk(st['filters']['museo'] is True and st['filters']['monumento'] is False and st['filters']['parque'] is True, 'G: el mapa muestra lo que interesa (> 0) y oculta lo que está en 0', {k: st['filters'][k] for k in ('monumento', 'museo', 'parque')})
        chk(st['filters']['tienda'] is True, 'G: las compras ya no dependen de los intereses: el filtro del mapa queda como estaba', st['filters']['tienda'])
        pg.context.close()
        # un estado guardado con la versión anterior (palabras) se ve bien y se migra
        pg, errs = mk(b, 390)
        setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': True, 'prefs': {'fitness': 6, 'priority': 'equilibrado', 'pace': 'normal', 'interests': {'monumento': 'lots', 'museo': 'none', 'paseo': 'some', 'parque': 'some', 'restaurante': 'lots', 'tienda': 'none'}}})
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(600)
        chips = pg.eval_on_selector_all('.ichip', 'els => els.map(e => e.innerText.trim())')
        chk(chips == ['Monumentos históricos · 5', 'Museos · 0', 'Paseos a pie · 3', 'Parques y jardines · 3'], 'G: lo guardado con palabras pasa a la escala: Alto 5, No me interesa 0, Medio 3', chips)
        chk(not errs, 'G: sin errores en la consola', errs[:2])
        pg.context.close()

    # ---------- H. El alojamiento, dentro del asistente ----------
    # v58.49: en «Personalizá tu experiencia» había un botón «Agregá tu alojamiento» que cerraba la ventana, llevaba a «Ciudades, fechas y alojamiento» y dejaba
    # una barra para volver. En «Planificación inteligente» el alojamiento se agrega sin salir: la fila «Agregar alojamiento» del paso 2 abre una pantalla con el
    # buscador, el resultado elegido y «Guardar alojamiento»; la flecha vuelve al paso 2. Se comprueba lo mismo que antes pedía el botón: se llega desde el asistente,
    # se guarda, se vuelve a donde uno estaba con lo que ya había marcado, y cancelar o irse a otra sección no rompe nada.
    @sec('H · alojamiento')
    def _():
        PREFS = "({ park: (document.querySelector('#pfform input[name=int_parque]:checked') || {}).value, pace: (document.querySelector('#pfform input[name=pf_pace]:checked') || {}).value })"
        abierto = lambda pg: pg.evaluate("document.querySelector('#modal').classList.contains('open')")
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            pg.route('**/api.maptiler.com/**', mt_ok)
            setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': False})
            pg.click('#howplan [data-go=smart]'); pg.wait_for_timeout(700)
            # cambio algo en el paso 1 antes de seguir (parques 0, ritmo intenso)
            pg.click('#pfform input[name=int_parque][value="0"] + span'); pg.click('#pfform input[name=pf_pace][value="intenso"] + span')
            wz_seguir(pg)
            btn = pg.query_selector('#wzhotel')
            # v58.71 (láminas aprobadas por Franco): la fila se llama siempre «Alojamiento», con «Opcional» al lado (antes, «Agregar alojamiento» hasta cargar uno)
            chk(btn is not None and re.sub(r'\s+', ' ', btn.inner_text()).strip() == 'Alojamiento Opcional', f'{W} · H: en el paso 2 hay una fila «Alojamiento» (opcional)', btn and btn.inner_text())
            if not btn: pg.context.close(); continue
            btn.scroll_into_view_if_needed(); pg.wait_for_timeout(150)
            yd = pg.evaluate("document.querySelector('#wzdays').getBoundingClientRect().bottom")
            yb = btn.bounding_box(); yc = pg.query_selector('#wznext').bounding_box()
            chk(yd <= yb['y'] + 1 and yb['y'] + yb['height'] <= yc['y'] + 1, f'{W} · H: está entre los días a planificar y «Continuar»', (round(yd), yb, yc))
            if W == 390: pg.screenshot(path='/tmp/h8/v582_prefs_alojamiento_390.png')
            wz_sub(pg, '#wzhotel', 'hotel')
            chk(abierto(pg) and wz_paso(pg) == [2, 'hotel'], f'{W} · H: al tocarla se abre la pantalla del alojamiento, sin salir del asistente', wz_paso(pg))
            cab = pg.inner_text('.wzbody')
            chk('Agregar alojamiento' in cab and 'Madrid' in cab and '11' in cab and '17' in cab, f'{W} · H: con su título y la ciudad con sus fechas', cab[:120])
            chk(pg.evaluate("(() => { const q = document.querySelector('#hq'); return !!q && q.getClientRects().length > 0 && q.placeholder === 'Hotel o dirección'; })()"), f'{W} · H: con el buscador del alojamiento a la vista («Hotel o dirección»)')
            chk(pg.locator('.wzback').count() == 1 and wz_avance(pg) == '2 de 3' and pg.is_disabled('#wzsave'), f'{W} · H: con la flecha para volver al paso 2, el avance a la vista (v58.71: también en las pantallas de un paso) y «Guardar alojamiento» apagado hasta elegir uno', wz_avance(pg))
            pg.fill('#hq', 'Hotel Palacio'); pg.evaluate('App.searchHotel()'); pg.wait_for_selector('#hres .hopt', timeout=8000)
            pg.click('#hres .hopt >> nth=0'); pg.wait_for_timeout(500)
            sin_guardar = S(pg)['trip']['legs'][0]['hotel']
            wz_guardar(pg); pg.wait_for_timeout(400)
            h = S(pg)['trip']['legs'][0]['hotel']
            chk(sin_guardar is None and h and 'Palacio' in h['label'], f'{W} · H: se guardó el alojamiento (al tocar «Guardar alojamiento», no antes)', (sin_guardar, h))
            chk(wz_paso(pg) == [2, ''] and abierto(pg), f'{W} · H: y se vuelve al paso 2', wz_paso(pg))
            b2 = pg.query_selector('#wzhotel')
            chk(b2 is not None and 'Hotel Palacio' in b2.inner_text() and 'Agregar alojamiento' not in b2.inner_text(), f'{W} · H: la fila ahora dice «Alojamiento» y su nombre', b2 and b2.inner_text())
            wz_ir(pg, 1)
            back = pg.evaluate(PREFS)
            chk(back == {'park': '0', 'pace': 'intenso'}, f'{W} · H: con lo que ya habías marcado en el paso 1 (parques 0, ritmo intenso)', back)
            act = pg.evaluate("document.querySelector('.bnav button.active, .tabs button.active').dataset.tab")
            chk(act == 'home', f'{W} · H: por detrás queda Inicio', act)
            wz_seguir(pg)
            chk(wz_paso(pg) == [2, ''] and 'Días y horarios' in pg.inner_text('#modal'), f'{W} · H: «Continuar» sigue con el paso 2, «Días y horarios»')
            st = S(pg)
            chk(st['prefs']['pace'] == 'intenso' and st['prefs']['interests']['parque'] == 0 and st['prefsDone'] is True, f'{W} · H: y las preferencias quedaron guardadas', st['prefs'])
            chk(not errs, f'{W} · H: sin errores en la consola', errs[:2])
            pg.context.close()
        # salir de la pantalla del alojamiento con la flecha (aun con un resultado elegido) vuelve al paso 2 sin guardar nada
        pg, errs = mk(b, 390)
        pg.route('**/api.maptiler.com/**', mt_ok)
        setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': False})
        pg.click('#howplan [data-go=smart]'); pg.wait_for_timeout(700)
        pg.click('#pfform input[name=pf_pace][value="tranquilo"] + span')
        wz_seguir(pg); wz_sub(pg, '#wzhotel', 'hotel')
        pg.fill('#hq', 'Hotel Palacio'); pg.evaluate('App.searchHotel()'); pg.wait_for_selector('#hres .hopt', timeout=8000); pg.click('#hres .hopt >> nth=0'); pg.wait_for_timeout(400)
        pg.click('.wzback'); pg.wait_for_timeout(400)
        chk(wz_paso(pg) == [2, ''] and abierto(pg), 'H: la flecha de la pantalla del alojamiento vuelve al paso 2', wz_paso(pg))
        wz_ir(pg, 1)
        chk(pg.evaluate("(document.querySelector('#pfform input[name=pf_pace]:checked') || {}).value") == 'tranquilo', 'H: con el ritmo que habías marcado')
        chk(S(pg)['trip']['legs'][0]['hotel'] is None, 'H: sin alojamiento guardado')
        pg.context.close()
        # «Señalar en el mapa» sale al mapa con un aviso; su «Cancelar» lleva de vuelta al asistente sin cargar nada
        pg, errs = mk(b, 390)
        setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': False})
        pg.click('#howplan [data-go=smart]'); pg.wait_for_timeout(700)
        wz_seguir(pg); wz_sub(pg, '#wzhotel', 'hotel'); pg.click('#wzhmap'); pg.wait_for_timeout(700)
        en_mapa = (not abierto(pg)) and pg.locator('.banner').count() == 1 and 'alojamiento' in pg.inner_text('.banner')
        pg.click('.banner button:has-text("Cancelar")'); pg.wait_for_timeout(700)
        chk(en_mapa and wz_paso(pg) is not None and wz_paso(pg)[0] == 2 and S(pg)['trip']['legs'][0]['hotel'] is None, 'H: el aviso del mapa, con «Cancelar», regresa al asistente sin cargar nada', (en_mapa, wz_paso(pg)))
        pg.context.close()
        # si me voy a otra sección, no me vuelve a abrir el asistente después
        pg, errs = mk(b, 390)
        pg.route('**/api.maptiler.com/**', mt_ok)
        setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': False})
        pg.click('#howplan [data-go=smart]'); pg.wait_for_timeout(700)
        wz_seguir(pg); wz_sub(pg, '#wzhotel', 'hotel'); pg.click('#wzhmap'); pg.wait_for_timeout(600)
        pg.click('.bnav [data-tab=trip]'); pg.wait_for_timeout(500)
        pg.evaluate("App.hotelNext()"); pg.wait_for_selector('#hq'); pg.fill('#hq', 'Hotel Palacio'); pg.evaluate('App.searchHotel()'); pg.wait_for_selector('#hres .hopt', timeout=8000)
        pg.click('#hres .hopt >> nth=0'); pg.wait_for_timeout(700)
        chk(not abierto(pg) and S(pg)['trip']['legs'][0]['hotel'] is not None, 'H: si te fuiste a otra sección, guardar un alojamiento después no reabre el asistente', S(pg)['trip']['legs'][0]['hotel'])
        pg.context.close()
        # ya con alojamiento: la fila del paso 2 dice «Alojamiento» y su nombre
        pg, errs = mk(b, 390)
        setup(pg, 'madrid', '2027-01-11', '2027-01-17', hotel={'lat': 40.4179, 'lng': -3.7142, 'label': 'Hotel Palacio'}, extra={'prefsDone': False})
        pg.click('#howplan [data-go=smart]'); pg.wait_for_timeout(700)
        wz_seguir(pg)
        b3 = pg.query_selector('#wzhotel')
        chk(b3 is not None and 'Hotel Palacio' in b3.inner_text() and 'Agregar alojamiento' not in b3.inner_text(), 'H: con alojamiento ya cargado la fila dice «Alojamiento» y su nombre', b3 and b3.inner_text())
        pg.context.close()
        # el alojamiento está solo en el asistente (no en «Tu estilo de viaje» de Perfil)
        pg, errs = mk(b, 390)
        setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': True})
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(400)
        pg.evaluate("App.editTripPrefs()"); pg.wait_for_timeout(500)
        chk('Tu estilo de viaje' in pg.inner_text('#modal') and pg.query_selector('#modal [data-act=hotel]') is None and pg.query_selector('#modal #wzhotel') is None, 'H: en «Tu estilo de viaje» (Perfil) no está el alojamiento')
        pg.context.close()


    # ---------- I. «Solo visitas gratuitas»: cartel «¿Incluir visitas exteriores?» ----------
    # v58.49: la opción se llama «Solo visitas gratuitas» (hasta la v58.48, «Priorizar lo gratuito») y es un interruptor del paso 3 del asistente.
    def settle(pg):
        for _ in range(3):
            pg.evaluate("if (document.querySelector('#dlgback.open')) App.dlg(false)"); pg.wait_for_timeout(300)
            pg.evaluate("if (document.querySelector('#modal.open')) App.close()"); pg.wait_for_timeout(200)
    def generar(pg):
        wz_generar(pg, 90000, 800); settle(pg)
    def abrir_wiz(pg, extra=None, tickets=None):
        setup(pg, 'roma', '2027-01-19', '2027-01-23', tickets=tickets, extra=extra)   # 5 días
        wz_abrir(pg, 3, ms=2500)
    def dlg_open(pg): return pg.evaluate("document.querySelector('#dlgback').classList.contains('open')")
    TEXTO = 'Incorporá lugares de interés turístico que requieren entrada paga, pero que también pueden disfrutarse desde el exterior, sin costo.'
    AP = lambda **k: {'excursions': [], 'must': [], 'exclude': [], 'strict': False, 'freeFirst': False, 'dayCap': None, **k}

    @sec('I · cartel de visitas exteriores')
    def _():
        for W in (390, 360, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            abrir_wiz(pg)
            chk(not dlg_open(pg) and 'Solo visitas gratuitas' in pg.inner_text('label.wzline:has(#w_free)'), f'{W} · I: al llegar al paso 3 no hay ningún cartel')
            pg.check('#w_free'); pg.wait_for_timeout(500)
            chk(dlg_open(pg), f'{W} · I: al prender «Solo visitas gratuitas» aparece el cartel')
            tit = pg.inner_text('#dlg h3').strip(); txt = pg.inner_text('#dlg .dlgtext').strip()
            chk(tit == '¿Incluir visitas exteriores?', f'{W} · I: título «¿Incluir visitas exteriores?»', tit)
            chk(txt == TEXTO, f'{W} · I: con el texto del pedido', txt)
            si = pg.inner_text('#dlgYes').strip(); no = pg.inner_text('#dlgNo').strip()
            chk(si == 'Sí, incluir visitas exteriores' and no == 'Solo actividades gratuitas', f'{W} · I: botones «Sí, incluir visitas exteriores» y «Solo actividades gratuitas»', (si, no))
            chk(pg.query_selector('#dlg .dlgicon svg') is not None, f'{W} · I: con su ícono de monumento')
            by = pg.eval_on_selector('#dlgYes', 'e => e.getBoundingClientRect().top'); bn = pg.eval_on_selector('#dlgNo', 'e => e.getBoundingClientRect().top')
            wy = pg.eval_on_selector('#dlgYes', 'e => e.getBoundingClientRect().width'); wn = pg.eval_on_selector('#dlgNo', 'e => e.getBoundingClientRect().width')
            chk(by < bn and abs(wy - wn) < 2, f'{W} · I: uno debajo del otro, el «Sí» arriba y del mismo ancho (imagen 10)', (round(by), round(bn), round(wy), round(wn)))
            col = pg.evaluate("(() => { const b = getComputedStyle(document.querySelector('#dlgYes')).backgroundColor; return b; })()")
            chk(col in ('rgb(15, 118, 110)', 'rgb(11, 95, 89)'), f'{W} · I: «Sí» en verde de la app (con el foco, un verde más oscuro)', col)
            ctr = pg.evaluate("getComputedStyle(document.querySelector('#dlg h3')).textAlign + '|' + getComputedStyle(document.querySelector('#dlg .dlgtext')).textAlign")
            chk(ctr == 'center|center', f'{W} · I: título y texto centrados', ctr)
            r = pg.evaluate("(() => { const r = document.querySelector('#dlg').getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom, innerWidth, innerHeight]; })()")
            chk(r[0] >= 0 and r[1] <= r[4] and r[2] >= 0 and r[3] <= r[5], f'{W} · I: el cartel entra en la pantalla', r)
            if W == 390: pg.screenshot(path='/tmp/h8/v582_cartel_exterior_390.png')
            pg.click('#dlgYes'); pg.wait_for_timeout(400)
            chk(not dlg_open(pg) and pg.evaluate("document.querySelector('#w_free').checked"), f'{W} · I: «Sí» cierra el cartel y deja prendido «Solo visitas gratuitas»')
            note = pg.inner_text('#w_freenote').strip()
            chk('visitas exteriores' in note.lower() and 'incluy' in note.lower(), f'{W} · I: debajo se lee que incluye visitas exteriores', note)
            generar(pg)
            st = S(pg)
            chk(st['autoPrefs']['freeFirst'] is True and st['autoPrefs']['outsideFree'] is True, f'{W} · I: se guardó: solo gratuitas + visitas exteriores', st['autoPrefs'])
            fuera = [a for a in st['assign'] if a.get('outside')]
            chk(len(fuera) >= 3, f'{W} · I: el itinerario trae varias visitas exteriores', len(fuera))
            pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(500)
            etiquetas = 0
            for k in range(5):   # los lugares se ven día por día
                pg.evaluate(f"App.view({k})"); pg.wait_for_timeout(450)
                etiquetas += pg.evaluate("[...document.querySelectorAll('.flag.free')].filter(e => /Visita exterior/.test(e.innerText)).length")
            chk(etiquetas == len(fuera), f'{W} · I: en Mi viaje cada una lleva la etiqueta «Visita exterior» (una por cada exterior)', (etiquetas, len(fuera)))
            chk(not [e for e in errs if 'PAGEERR' in e], f'{W} · I: sin errores de página', errs[:2])
            pg.context.close()

        # «Solo actividades gratuitas»: no hay visitas exteriores
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        pg.check('#w_free'); pg.wait_for_timeout(400); pg.click('#dlgNo'); pg.wait_for_timeout(400)
        chk(not dlg_open(pg) and pg.evaluate("document.querySelector('#w_free').checked"), 'I: «Solo actividades gratuitas» cierra el cartel y deja «Solo visitas gratuitas» prendido')
        generar(pg); st = S(pg)
        chk(st['autoPrefs']['freeFirst'] is True and st['autoPrefs']['outsideFree'] is False and not any(a.get('outside') for a in st['assign']), 'I: con «Solo actividades gratuitas» no se arma ninguna visita exterior', (st['autoPrefs'], len(st['assign'])))
        pg.context.close()
        # cerrar el cartel sin elegir (tocar afuera / Esc) equivale a «Solo actividades gratuitas»
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        pg.check('#w_free'); pg.wait_for_timeout(400); pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
        chk(not dlg_open(pg) and pg.evaluate("document.querySelector('#w_free').checked") and wz_paso(pg) == [3, ''], 'I: cerrar el cartel con Esc lo cierra (sin cerrar el asistente) y deja «Solo visitas gratuitas» prendido', wz_paso(pg))
        generar(pg); st = S(pg)
        chk(st['autoPrefs']['outsideFree'] is False and not any(a.get('outside') for a in st['assign']), 'I: y sin elegir no hay visitas exteriores', st['autoPrefs'])
        pg.context.close()
        # sin «Priorizar lo gratuito», nada de esto aparece
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        chk(pg.inner_text('#w_freenote').strip() == '', 'I: sin prender «Solo visitas gratuitas» no hay nota de visitas exteriores')
        generar(pg); st = S(pg)
        chk(st['autoPrefs']['freeFirst'] is False and st['autoPrefs']['outsideFree'] is False and not any(a.get('outside') for a in st['assign']), 'I: sin «Solo visitas gratuitas» no se arman visitas exteriores', st['autoPrefs'])
        pg.context.close()
        # desmarcar quita las exteriores y no vuelve a preguntar; marcar otra vez pregunta de nuevo
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        pg.check('#w_free'); pg.wait_for_timeout(400); pg.click('#dlgYes'); pg.wait_for_timeout(400)
        pg.uncheck('#w_free'); pg.wait_for_timeout(400)
        chk(not dlg_open(pg) and not pg.evaluate("document.querySelector('#w_free').checked") and pg.inner_text('#w_freenote').strip() == '', 'I: al apagarlo no pregunta nada y se va la nota')
        pg.check('#w_free'); pg.wait_for_timeout(400)
        chk(dlg_open(pg), 'I: al volver a prenderlo, el cartel pregunta de nuevo')
        pg.click('#dlgNo'); pg.wait_for_timeout(300)
        pg.context.close()
        # lo que se eligió queda guardado: al volver a abrir no pregunta y se puede cambiar
        pg, errs = mk(b, 390)
        abrir_wiz(pg, extra={'autoPrefs': AP(freeFirst=True, outsideFree=True)})
        chk(pg.evaluate("document.querySelector('#w_free').checked") and not dlg_open(pg), 'I: con lo guardado, «Solo visitas gratuitas» ya viene prendido y no vuelve a preguntar')
        note = pg.inner_text('#w_freenote').strip()
        chk('visitas exteriores' in note.lower() and 'cambiar' in note.lower(), 'I: la nota dice que incluye visitas exteriores y ofrece «Cambiar»', note)
        pg.click('#w_freenote button'); pg.wait_for_timeout(400)
        chk(dlg_open(pg) and pg.inner_text('#dlg h3').strip() == '¿Incluir visitas exteriores?', 'I: «Cambiar» abre el mismo cartel')
        pg.click('#dlgNo'); pg.wait_for_timeout(300)
        note2 = pg.inner_text('#w_freenote').strip()
        chk('solo' in note2.lower() and 'gratuit' in note2.lower(), 'I: y la nota pasa a «Solo actividades gratuitas»', note2)
        pg.context.close()

    @sec('I2 · lo imprescindible y las entradas se respetan')
    def _():
        TKT = {'id': 't1', 'placeId': 'r-foro', 'date': '2027-01-20', 'time': '10:00', 'provider': 'Tiqets', 'qty': 2, 'price': 36, 'code': 'ABC123', 'holder': 'Franco', 'cur': 'EUR'}
        pg, errs = mk(b, 390)
        abrir_wiz(pg, extra={'autoPrefs': AP(freeFirst=True, outsideFree=True, must=['r-coliseo'])}, tickets=[TKT])
        generar(pg); st = S(pg)
        a = {x['id']: x for x in st['assign']}
        chk('r-coliseo' in a and not a['r-coliseo'].get('outside'), 'I2: el imprescindible (el Coliseo) se visita por dentro', a.get('r-coliseo'))
        chk('r-foro' in a and a['r-foro']['day'] == 1 and not a['r-foro'].get('outside'), 'I2: la entrada comprada (el Foro, día 2) queda ese día y por dentro', a.get('r-foro'))
        chk(sum(1 for x in st['assign'] if x.get('outside')) >= 2, 'I2: y igual hay otras visitas exteriores', sum(1 for x in st['assign'] if x.get('outside')))
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(900)
        chk(not [e for e in errs if 'PAGEERR' in e], 'I2: sin errores de página', errs[:2])
        pg.context.close()

    b.close()
