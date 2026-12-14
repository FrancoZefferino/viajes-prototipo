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


    # ---------- B. Inicio sin viaje: dos botones (Organizar mi viaje / Planificación inteligente), uno debajo del otro ----------
    @sec('B · inicio sin viaje')
    def _():
        for W in (390, 360, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1000)
            t = pg.inner_text('.hero')
            chk('Planificá tu próximo viaje' in t and 'Elegí tus destinos, fechas y experiencias.' in t, f'{W} · B: el recuadro dice «Planificá tu próximo viaje» y «Elegí tus destinos, fechas y experiencias.»', t)
            man = pg.query_selector('.hero [data-go=manual]'); smt = pg.query_selector('.hero [data-go=smart]')
            chk(man is not None and smt is not None, f'{W} · B: hay un botón «Organizar mi viaje» y otro «Planificación inteligente» dentro del recuadro')
            if not (man and smt): pg.context.close(); continue
            mt = man.inner_text(); st_ = smt.inner_text()
            chk('Organizar mi viaje' in mt and 'Armá tu itinerario paso a paso.' in mt, f'{W} · B: «Organizar mi viaje» con «Armá tu itinerario paso a paso.»', mt)
            chk('Planificación inteligente' in st_ and 'Creá un itinerario automático según tus preferencias.' in st_, f'{W} · B: «Planificación inteligente» con «Creá un itinerario automático según tus preferencias.»', st_)
            rm, rs, rh = man.bounding_box(), smt.bounding_box(), pg.query_selector('.hero').bounding_box()
            chk(rm['y'] + rm['height'] <= rs['y'] + 1 and abs(rm['x'] - rs['x']) < 2 and abs(rm['width'] - rs['width']) < 2, f'{W} · B: uno debajo del otro, con el mismo ancho (verde arriba, lila abajo)', (rm, rs))
            chk(rm['width'] >= rh['width'] * 0.8, f'{W} · B: ocupan casi todo el ancho del recuadro', (rm['width'], rh['width']))
            chk(rm['x'] >= rh['x'] and rm['x'] + rm['width'] <= rh['x'] + rh['width'] + 1 and rs['x'] + rs['width'] <= rh['x'] + rh['width'] + 1, f'{W} · B: y no se salen del recuadro', (rm, rs, rh))
            chk(man.evaluate('e => e.querySelectorAll("svg").length') >= 2 and smt.evaluate('e => e.querySelectorAll("svg").length') >= 2, f'{W} · B: cada botón lleva su ícono y su flecha')
            colm = man.evaluate('e => getComputedStyle(e).backgroundColor'); cols = smt.evaluate('e => getComputedStyle(e).backgroundColor')
            chk(colm == 'rgb(15, 118, 110)', f'{W} · B: «Organizar mi viaje» es verde', colm)
            chk(cols == 'rgb(241, 238, 253)', f'{W} · B: «Planificación inteligente» es lila claro', cols)
            # tocar el título (fuera de los dos botones) sigue abriendo el selector de país, como desde la v32.1; los dos botones se tocan sin pasar por ahí
            h2 = pg.query_selector('.hero h2').bounding_box()
            pg.mouse.click(h2['x'] + 20, h2['y'] + h2['height'] / 2); pg.wait_for_timeout(450)
            chk('¿Qué país vas a visitar?' in pg.inner_text('#modal'), f'{W} · B: tocar el título abre «¿Qué país vas a visitar?» (como antes)', pg.inner_text('#modal')[:80])
            pg.click('#modal .mclose'); pg.wait_for_timeout(300)
            chk(pg.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1"), f'{W} · B: sin desborde horizontal')
            chk(not errs, f'{W} · B: sin errores en la consola', errs[:2])
            if W == 390: pg.screenshot(path='/tmp/h8/v582_inicio_sin_viaje_390.png')
            pg.context.close()

    # ---------- C. Inicio con viaje: dos botones con su leyenda ----------
    @sec('C · inicio con viaje')
    def _():
        for W in (390, 360, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            setup(pg, 'madrid', '2027-01-11', '2027-01-17')
            t = pg.inner_text('.hero')
            chk('Tu viaje a Madrid' in t and '11' in t and '17 ene' in t.lower() and '7 días' in t, f'{W} · C: «Tu viaje a Madrid», fechas y 7 días', t)
            sm = pg.query_selector('.hero [data-go=smart]'); ma = pg.query_selector('.hero [data-go=manual]')
            chk(sm is not None and ma is not None, f'{W} · C: el recuadro tiene los dos botones')
            if not (sm and ma): pg.context.close(); continue
            chk(sm.inner_text().strip() == 'Planificación inteligente' and ma.inner_text().strip() == 'Organizar mi viaje', f'{W} · C: textos de los botones', (sm.inner_text(), ma.inner_text()))
            caps = pg.eval_on_selector_all('.hero .herocap', 'els => els.map(e => e.innerText.trim())')
            chk(caps == ['Dejá que la app organice tu itinerario.', 'Armá tu itinerario a tu ritmo.'], f'{W} · C: cada botón lleva su leyenda debajo', caps)
            ys = pg.evaluate("""(() => ['[data-go=smart]', '.herocap', '[data-go=manual]', '.herocap:nth-of-type(2)'].map(q => 0).length)()""")
            order = pg.evaluate("""(() => { const h = document.querySelector('.hero'); return [...h.querySelectorAll('[data-go], .herocap')].map(e => e.dataset.go || 'cap'); })()""")
            chk(order == ['smart', 'cap', 'manual', 'cap'], f'{W} · C: orden: Planificación inteligente, su leyenda, Organizar mi viaje, su leyenda', order)
            rs, rm = sm.bounding_box(), ma.bounding_box()
            chk(abs(rs['x'] - rm['x']) < 2 and abs(rs['width'] - rm['width']) < 2 and rs['y'] < rm['y'], f'{W} · C: mismo ancho, uno debajo del otro', (rs, rm))
            cs = sm.evaluate('e => getComputedStyle(e).backgroundColor'); cm = ma.evaluate('e => getComputedStyle(e).backgroundColor')
            chk(cs == 'rgb(115, 87, 232)' and cm == 'rgb(15, 118, 110)', f'{W} · C: violeta para la inteligente y verde para organizar', (cs, cm))
            chk(pg.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1"), f'{W} · C: sin desborde horizontal')
            chk(rm['y'] + rm['height'] <= pg.query_selector('.hero').bounding_box()['y'] + pg.query_selector('.hero').bounding_box()['height'] + 1, f'{W} · C: los botones quedan dentro del recuadro')
            chk(not errs, f'{W} · C: sin errores en la consola', errs[:2])
            if W == 390: pg.screenshot(path='/tmp/h8/v582_inicio_con_viaje_390.png')
            pg.context.close()

    # ---------- D. «Organizar mi viaje» = a mano: va directo al mapa y no pide preferencias ----------
    @sec('D · organizar a mano')
    def _():
        # con viaje (celular y escritorio)
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': False})
            pg.click('.hero [data-go=manual]'); pg.wait_for_timeout(700)
            chk(not pg.evaluate("document.querySelector('#modal').classList.contains('open')"), f'{W} · D: con viaje, «Organizar mi viaje» no abre ninguna ventana (no pide preferencias)')
            act = pg.evaluate("document.querySelector('.bnav button.active, .tabs button.active').dataset.tab")
            chk(act == 'map', f'{W} · D: lleva directo al Mapa', act)
            chk(S(pg).get('prefsDone') is False, f'{W} · D: no se marcaron las preferencias como hechas (no se pidieron)', S(pg).get('prefsDone'))
            pg.context.close()
        # con viaje, «Planificación inteligente» sí pide preferencias (primera vez)
        pg, errs = mk(b, 390)
        setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': False})
        pg.click('.hero [data-go=smart]'); pg.wait_for_timeout(700)
        chk('Personalizá tu experiencia' in pg.inner_text('#modal'), 'D: «Planificación inteligente» sí pide las preferencias (primera vez)')
        pg.context.close()
        # sin viaje: de punta a punta, a mano
        pg, errs = mk(b, 390)
        pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900)
        pg.click('.hero [data-go=manual]'); pg.wait_for_timeout(500)
        pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(400)
        pg.locator('.cd:not(.past):not(.empty)').nth(9).click(); pg.locator('.cd:not(.past):not(.empty)').nth(12).click(); pg.click('text=Confirmar fechas'); pg.wait_for_timeout(400)
        pg.click('text=Empezar el viaje'); pg.wait_for_timeout(1200)
        s = S(pg)
        chk(s['onboarded'] and s['trip']['legs'][0]['city'] == 'roma', 'D: sin viaje, a mano: se crea el viaje a Roma')
        chk(not pg.evaluate("document.querySelector('#modal').classList.contains('open')"), 'D: y no se abre ninguna ventana (ni preferencias ni «Crear mi itinerario»)')
        act = pg.evaluate("document.querySelector('.bnav button.active').dataset.tab")
        chk(act == 'map', 'D: y queda en el Mapa para armarlo a mano', act)
        chk(not s.get('prefsDone'), 'D: sin preguntar preferencias')
        # la inteligente, de punta a punta: pide preferencias y después el asistente
        pg.context.close()
        pg, errs = mk(b, 390)
        pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900)
        pg.click('.hero [data-go=smart]'); pg.wait_for_timeout(500)
        pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(400)
        pg.locator('.cd:not(.past):not(.empty)').nth(9).click(); pg.locator('.cd:not(.past):not(.empty)').nth(12).click(); pg.click('text=Confirmar fechas'); pg.wait_for_timeout(400)
        pg.click('text=Empezar el viaje'); pg.wait_for_timeout(1200)
        chk('Personalizá tu experiencia' in pg.inner_text('#modal'), 'D: sin viaje, inteligente: después de crear el viaje pide las preferencias')
        pg.context.close()
        # el «Siguiente paso» de Inicio sin viaje sigue el camino de antes (queda en Inicio, con el aviso)
        pg, errs = mk(b, 390)
        pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900)
        pg.click('.nextstrip'); pg.wait_for_timeout(500)
        pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(400)
        pg.locator('.cd:not(.past):not(.empty)').nth(9).click(); pg.locator('.cd:not(.past):not(.empty)').nth(12).click(); pg.click('text=Confirmar fechas'); pg.wait_for_timeout(400)
        pg.click('text=Empezar el viaje'); pg.wait_for_timeout(1200)
        act = pg.evaluate("document.querySelector('.bnav button.active').dataset.tab")
        chk(act == 'home', 'D: «Siguiente paso» (sin elegir cómo) deja el viaje creado en Inicio, con los dos botones', act)
        pg.context.close()


    # ---------- E. Selector: «es» muestra España (país) y recién al tocarla aparecen sus ciudades (ya hecho en la v58.1; se deja fijado) ----------
    @sec('E · selector país → ciudad')
    def _():
        pg, errs = mk(b, 390)
        pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900)
        pg.click('.hero [data-go=manual]'); pg.wait_for_timeout(500)
        vis_p = lambda: pg.evaluate("[...document.querySelectorAll('#countrygrid .city')].filter(e => e.getClientRects().length > 0).map(e => e.querySelector('b').textContent)")
        vis_c = lambda: pg.evaluate("[...document.querySelectorAll('#citygrid .city')].filter(e => e.getClientRects().length > 0).map(e => e.querySelector('b').textContent)")
        chk(pg.inner_text('#cityask') == '¿Qué país vas a visitar?', 'E: arriba dice «¿Qué país vas a visitar?» (país, no ciudad)', pg.inner_text('#cityask'))
        pg.fill('#citysearch', 'es'); pg.wait_for_timeout(200)
        chk(vis_p()[0] == 'España', 'E: escribir «es» muestra primero el país «España»', vis_p())
        chk('Madrid' not in vis_c() and 'Barcelona' not in vis_c(), 'E: sin las ciudades de España todavía (Madrid, Barcelona no aparecen)', vis_c())
        pg.click('#countrygrid .city:has-text("España")'); pg.wait_for_timeout(300)
        chk(pg.inner_text('#cityask') == '¿Qué ciudad de España vas a visitar?', 'E: tocada España, la pregunta pasa a «¿Qué ciudad de España vas a visitar?»', pg.inner_text('#cityask'))
        cs = vis_c()
        ciudades_esp = ['Madrid', 'Barcelona', 'Sevilla', 'Granada', 'Valencia', 'San Sebastián', 'Málaga',   # las primeras
                        'Palma de Mallorca', 'Toledo', 'Córdoba', 'Bilbao', 'Segovia', 'Salamanca', 'Girona', 'Santiago de Compostela', 'Ronda',   # etapa 1 del catálogo (v58.9)
                        'Cádiz', 'Alicante', 'Marbella', 'Zaragoza', 'Tarragona', 'Ibiza (ciudad)']   # etapa 2 del catálogo (v58.10)
        chk('Madrid' in cs and 'Barcelona' in cs and sorted(cs) == sorted(ciudades_esp), 'E: se ven solo las ciudades de España (las 22)', cs)
        chk(vis_p() == [], 'E: y ya no se ve ningún país')
        pg.context.close()


    # ---------- F. «Personalizá tu experiencia»: escala de 0 a 5, sin Gastronomía ni Compras ----------
    @sec('F · escala 0 a 5')
    def _():
        for W in (390, 360, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': False})
            pg.click('.hero [data-go=smart]'); pg.wait_for_timeout(700)
            m = pg.inner_text('#modal')
            chk('Personalizá tu experiencia' in m, f'{W} · F: se abre «Personalizá tu experiencia»')
            labs = pg.eval_on_selector_all('#pfform .irow .il', 'els => els.map(e => e.innerText.trim())')
            chk(labs == ['Monumentos históricos', 'Museos', 'Paseos a pie', 'Parques y jardines'], f'{W} · F: 4 intereses: monumentos, museos, paseos a pie y parques', labs)
            chk(all(w not in m for w in ('Gastronomía', 'Compras', 'No me interesa', 'Medio', 'Alto')), f'{W} · F: sin Gastronomía, Compras ni las palabras «No me interesa / Medio / Alto»')
            vals = pg.evaluate("Object.fromEntries([...document.querySelectorAll('#pfform .irow')].map(r => [r.querySelector('input').name, [...r.querySelectorAll('input')].map(i => i.value)]))")
            chk(list(vals.keys()) == ['int_monumento', 'int_museo', 'int_paseo', 'int_parque'] and all(v == ['0', '1', '2', '3', '4', '5'] for v in vals.values()), f'{W} · F: cada interés se elige del 0 al 5', vals)
            txt = pg.eval_on_selector_all('#pfform .irow:first-child .seg3 span', 'els => els.map(e => e.innerText.trim())')
            chk(txt == ['0', '1', '2', '3', '4', '5'], f'{W} · F: se ven los números 0 a 5', txt)
            sel = pg.evaluate("Object.fromEntries([...document.querySelectorAll('#pfform .irow')].map(r => [r.querySelector('input').name, (r.querySelector('input:checked') || {}).value]))")
            chk(sel == {'int_monumento': '4', 'int_museo': '3', 'int_paseo': '3', 'int_parque': '3'}, f'{W} · F: ya viene marcado un valor medio en cada uno', sel)
            chk('0' in pg.inner_text('#pfform .ihint') and '5' in pg.inner_text('#pfform .ihint') and 'encantar' in pg.inner_text('#pfform .ihint'), f'{W} · F: una frase explica la escala (0 = nada, 5 = me encantaría)', pg.inner_text('#pfform .ihint'))
            boxes = pg.eval_on_selector_all('#pfform .irow:first-child .seg3 span', 'els => els.map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })')
            chk(all(w >= 34 and h >= 34 for w, h in boxes), f'{W} · F: cada número se puede tocar con el dedo (≥ 34 px)', boxes)
            ov = pg.evaluate("[...document.querySelectorAll('#pfform .irow')].some(r => r.scrollWidth > r.clientWidth + 1) || document.documentElement.scrollWidth > window.innerWidth + 1")
            chk(not ov, f'{W} · F: nada se sale de su fila')
            if W == 390: pg.screenshot(path='/tmp/h8/v582_escala_390.png', full_page=False)
            # elijo: museos 5, monumentos 1, parques 0
            pg.click('#pfform input[name=int_museo][value="5"] + span'); pg.click('#pfform input[name=int_monumento][value="1"] + span'); pg.click('#pfform input[name=int_parque][value="0"] + span')
            pg.click('#modal .btn.block:has-text("Continuar")'); pg.wait_for_timeout(900)
            chk('Crear mi itinerario' in pg.inner_text('#modal'), f'{W} · F: «Continuar» sigue con «Crear mi itinerario»')
            iv = S(pg)['prefs']['interests']
            chk(iv == {'monumento': 1, 'museo': 5, 'paseo': 3, 'parque': 0}, f'{W} · F: se guardaron números de la escala', iv)
            mx = pg.evaluate("({ mon: document.querySelector('#w_monumento').value, mus: document.querySelector('#w_museo').value, par: document.querySelector('#w_parque').value })")
            chk(mx == {'mon': '1', 'mus': '10', 'par': '0'}, f'{W} · F: y los máximos por día salen solos de la escala: monumentos 1→1, museos 5→10, parques 0→0', mx)
            chk(not errs, f'{W} · F: sin errores en la consola', errs[:2])
            pg.context.close()
        # cada nivel de la escala da su máximo (0→0, 1→1, 2→3, 3→5, 4→7, 5→10)
        pg, errs = mk(b, 390)
        esperado = {0: '0', 1: '1', 2: '3', 3: '5', 4: '7', 5: '10'}
        for n, mx in esperado.items():
            setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': True, 'prefs': {'fitness': 6, 'priority': 'equilibrado', 'pace': 'normal', 'interests': {'monumento': n, 'museo': n, 'paseo': 3, 'parque': n}}})
            pg.evaluate('App.wizard()'); pg.wait_for_timeout(700)
            got = pg.evaluate("[...document.querySelectorAll('.wgrid select')].map(s => s.value)")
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

    # ---------- H. «Agregá tu alojamiento» dentro de «Personalizá tu experiencia» ----------
    @sec('H · alojamiento')
    def _():
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            pg.route('**/api.maptiler.com/**', mt_ok)
            setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': False})
            pg.click('.hero [data-go=smart]'); pg.wait_for_timeout(700)
            btn = pg.query_selector('#modal [data-act=hotel]')
            chk(btn is not None and 'Agregá tu alojamiento' in btn.inner_text(), f'{W} · H: hay un botón «Agregá tu alojamiento»', btn and btn.inner_text())
            if not btn: pg.context.close(); continue
            yt = pg.evaluate("(() => { const t = [...document.querySelectorAll('#pfform .tiles')].pop().getBoundingClientRect(); return [t.bottom]; })()")[0]
            yb = btn.bounding_box(); yc = pg.query_selector('#modal .btn.block:has-text("Continuar")').bounding_box()
            chk(yt <= yb['y'] + 1 and yb['y'] + yb['height'] <= yc['y'] + 1, f'{W} · H: está entre «Ritmo de viaje» y «Continuar»', (round(yt), yb, yc))
            if W == 390: pg.screenshot(path='/tmp/h8/v582_prefs_alojamiento_390.png')
            # cambio algo antes de irme (parques 0, ritmo intenso)
            pg.click('#pfform input[name=int_parque][value="0"] + span'); pg.click('#pfform input[name=pf_pace][value="intenso"] + span')
            btn.click(); pg.wait_for_timeout(700)
            chk(not pg.evaluate("document.querySelector('#modal').classList.contains('open')"), f'{W} · H: al tocarlo se cierra la ventana de preferencias')
            chk('Ciudades, fechas y alojamiento' in pg.inner_text('.pagehead'), f'{W} · H: y se abre «Ciudades, fechas y alojamiento»', pg.inner_text('.pagehead'))
            chk(pg.evaluate("!!document.querySelector('#hq') && document.activeElement && document.activeElement.id === 'hq'"), f'{W} · H: con el buscador del alojamiento listo para escribir')
            chk(pg.query_selector('.resumebar') is not None and 'preferencias' in pg.inner_text('.resumebar').lower(), f'{W} · H: y un aviso con el camino de vuelta a tus preferencias', pg.query_selector('.resumebar') and pg.inner_text('.resumebar'))
            pg.fill('#hq', 'Hotel Palacio'); pg.evaluate('App.searchHotel()'); pg.wait_for_selector('#hres .hopt', timeout=8000)
            pg.click('#hres .hopt >> nth=0'); pg.wait_for_timeout(900)
            h = S(pg)['trip']['legs'][0]['hotel']
            chk(h and 'Palacio' in h['label'], f'{W} · H: se guardó el alojamiento', h)
            chk('Personalizá tu experiencia' in pg.inner_text('#modal') and pg.evaluate("document.querySelector('#modal').classList.contains('open')"), f'{W} · H: y se vuelve a «Personalizá tu experiencia»')
            back = pg.evaluate("({ park: (document.querySelector('#pfform input[name=int_parque]:checked') || {}).value, pace: (document.querySelector('#pfform input[name=pf_pace]:checked') || {}).value })")
            chk(back == {'park': '0', 'pace': 'intenso'}, f'{W} · H: con lo que ya habías marcado (parques 0, ritmo intenso)', back)
            b2 = pg.query_selector('#modal [data-act=hotel]')
            chk(b2 is not None and 'Alojamiento cargado' in b2.inner_text(), f'{W} · H: el botón ahora dice «Alojamiento cargado»', b2 and b2.inner_text())
            act = pg.evaluate("document.querySelector('.bnav button.active, .tabs button.active').dataset.tab")
            chk(act == 'home', f'{W} · H: por detrás queda Inicio', act)
            pg.click('#modal .btn.block:has-text("Continuar")'); pg.wait_for_timeout(900)
            chk('Crear mi itinerario' in pg.inner_text('#modal'), f'{W} · H: «Continuar» sigue con «Crear mi itinerario»')
            st = S(pg)
            chk(st['prefs']['pace'] == 'intenso' and st['prefs']['interests']['parque'] == 0 and st['prefsDone'] is True, f'{W} · H: y las preferencias quedaron guardadas', st['prefs'])
            chk(not errs, f'{W} · H: sin errores en la consola', errs[:2])
            pg.context.close()
        # cancelar el alojamiento también vuelve a las preferencias
        pg, errs = mk(b, 390)
        setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': False})
        pg.click('.hero [data-go=smart]'); pg.wait_for_timeout(700)
        pg.click('#pfform input[name=pf_pace][value="tranquilo"] + span')
        pg.click('#modal [data-act=hotel]'); pg.wait_for_timeout(600)
        pg.click('.hlinks button:has-text("Cancelar")'); pg.wait_for_timeout(600)
        chk('Personalizá tu experiencia' in pg.inner_text('#modal') and pg.evaluate("document.querySelector('#modal').classList.contains('open')"), 'H: «Cancelar» el alojamiento vuelve a «Personalizá tu experiencia»')
        chk(pg.evaluate("(document.querySelector('#pfform input[name=pf_pace]:checked') || {}).value") == 'tranquilo', 'H: con el ritmo que habías marcado')
        chk(S(pg)['trip']['legs'][0]['hotel'] is None, 'H: sin alojamiento guardado')
        pg.context.close()
        # el aviso lleva de vuelta a las preferencias sin cargar nada
        pg, errs = mk(b, 390)
        setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': False})
        pg.click('.hero [data-go=smart]'); pg.wait_for_timeout(700)
        pg.click('#modal [data-act=hotel]'); pg.wait_for_timeout(600)
        pg.click('.resumebar button'); pg.wait_for_timeout(600)
        chk('Personalizá tu experiencia' in pg.inner_text('#modal') and pg.evaluate("document.querySelector('#modal').classList.contains('open')"), 'H: «Volver a mis preferencias» regresa sin cargar nada')
        pg.context.close()
        # si me voy a otra sección, no me vuelve a abrir las preferencias después
        pg, errs = mk(b, 390)
        pg.route('**/api.maptiler.com/**', mt_ok)
        setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': False})
        pg.click('.hero [data-go=smart]'); pg.wait_for_timeout(700)
        pg.click('#modal [data-act=hotel]'); pg.wait_for_timeout(600)
        pg.click('.bnav [data-tab=trip]'); pg.wait_for_timeout(500)
        pg.evaluate("App.hotelNext()"); pg.wait_for_selector('#hq'); pg.fill('#hq', 'Hotel Palacio'); pg.evaluate('App.searchHotel()'); pg.wait_for_selector('#hres .hopt', timeout=8000)
        pg.click('#hres .hopt >> nth=0'); pg.wait_for_timeout(700)
        chk(not pg.evaluate("document.querySelector('#modal').classList.contains('open')"), 'H: si te fuiste a otra sección, guardar un alojamiento después no reabre las preferencias')
        pg.context.close()
        # ya con alojamiento: el botón dice «Alojamiento cargado» y lleva a revisarlo
        pg, errs = mk(b, 390)
        setup(pg, 'madrid', '2027-01-11', '2027-01-17', hotel={'lat': 40.4179, 'lng': -3.7142, 'label': 'Hotel Palacio'}, extra={'prefsDone': False})
        pg.click('.hero [data-go=smart]'); pg.wait_for_timeout(700)
        b3 = pg.query_selector('#modal [data-act=hotel]')
        chk(b3 is not None and 'Alojamiento cargado' in b3.inner_text() and 'Agregá tu alojamiento' not in b3.inner_text(), 'H: con alojamiento ya cargado dice «Alojamiento cargado»', b3 and b3.inner_text())
        pg.context.close()
        # solo en la primera vez (no en Ajustes ni en «Tu estilo de viaje»)
        pg, errs = mk(b, 390)
        setup(pg, 'madrid', '2027-01-11', '2027-01-17', extra={'prefsDone': True})
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(400)
        pg.evaluate("App.editTripPrefs()"); pg.wait_for_timeout(500)
        chk('Tu estilo de viaje' in pg.inner_text('#modal') and pg.query_selector('#modal [data-act=hotel]') is None, 'H: en «Tu estilo de viaje» no está el botón del alojamiento')
        pg.context.close()


    # ---------- I. «Priorizar lo gratuito»: cartel «¿Incluir visitas exteriores?» ----------
    def settle(pg):
        for _ in range(3):
            pg.evaluate("if (document.querySelector('#dlgback.open')) App.dlg(false)"); pg.wait_for_timeout(300)
            pg.evaluate("if (document.querySelector('#modal.open')) App.close()"); pg.wait_for_timeout(200)
    def generar(pg):
        pg.click('#wgo'); pg.wait_for_function("!document.getElementById('thinking')", timeout=90000); pg.wait_for_timeout(800); settle(pg)
    def abrir_wiz(pg, extra=None, tickets=None):
        setup(pg, 'roma', '2027-01-19', '2027-01-23', tickets=tickets, extra=extra)   # 5 días
        pg.evaluate("window.__WZ_MS = 2500"); pg.evaluate("App.wizard()"); pg.wait_for_timeout(800)
    def dlg_open(pg): return pg.evaluate("document.querySelector('#dlgback').classList.contains('open')")
    TEXTO = 'Incorporá lugares de interés turístico que requieren entrada paga, pero que también pueden disfrutarse desde el exterior, sin costo.'
    AP = lambda **k: {'excursions': [], 'must': [], 'exclude': [], 'strict': False, 'freeFirst': False, 'dayCap': None, **k}

    @sec('I · cartel de visitas exteriores')
    def _():
        for W in (390, 360, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            abrir_wiz(pg)
            chk(not dlg_open(pg), f'{W} · I: al abrir «Crear mi itinerario» no hay ningún cartel')
            pg.click('#w_free'); pg.wait_for_timeout(500)
            chk(dlg_open(pg), f'{W} · I: al marcar «Priorizar lo gratuito» aparece el cartel')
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
            chk(not dlg_open(pg) and pg.evaluate("document.querySelector('#w_free').checked"), f'{W} · I: «Sí» cierra el cartel y deja marcado «Priorizar lo gratuito»')
            note = pg.inner_text('#w_freenote').strip()
            chk('visitas exteriores' in note.lower() and 'incluy' in note.lower(), f'{W} · I: debajo se lee que incluye visitas exteriores', note)
            generar(pg)
            st = S(pg)
            chk(st['autoPrefs']['freeFirst'] is True and st['autoPrefs']['outsideFree'] is True, f'{W} · I: se guardó: priorizar lo gratuito + visitas exteriores', st['autoPrefs'])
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
        pg.click('#w_free'); pg.wait_for_timeout(400); pg.click('#dlgNo'); pg.wait_for_timeout(400)
        chk(not dlg_open(pg) and pg.evaluate("document.querySelector('#w_free').checked"), 'I: «Solo actividades gratuitas» cierra el cartel y deja «Priorizar lo gratuito» marcado')
        generar(pg); st = S(pg)
        chk(st['autoPrefs']['freeFirst'] is True and st['autoPrefs']['outsideFree'] is False and not any(a.get('outside') for a in st['assign']), 'I: con «Solo actividades gratuitas» no se arma ninguna visita exterior', (st['autoPrefs'], len(st['assign'])))
        pg.context.close()
        # cerrar el cartel sin elegir (tocar afuera / Esc) equivale a «Solo actividades gratuitas»
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        pg.click('#w_free'); pg.wait_for_timeout(400); pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
        chk(not dlg_open(pg) and pg.evaluate("document.querySelector('#w_free').checked"), 'I: cerrar el cartel con Esc lo cierra y deja «Priorizar lo gratuito» marcado')
        generar(pg); st = S(pg)
        chk(st['autoPrefs']['outsideFree'] is False and not any(a.get('outside') for a in st['assign']), 'I: y sin elegir no hay visitas exteriores', st['autoPrefs'])
        pg.context.close()
        # sin «Priorizar lo gratuito», nada de esto aparece
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        chk(pg.inner_text('#w_freenote').strip() == '', 'I: sin marcar «Priorizar lo gratuito» no hay nota de visitas exteriores')
        generar(pg); st = S(pg)
        chk(st['autoPrefs']['freeFirst'] is False and st['autoPrefs']['outsideFree'] is False and not any(a.get('outside') for a in st['assign']), 'I: sin «Priorizar lo gratuito» no se arman visitas exteriores', st['autoPrefs'])
        pg.context.close()
        # desmarcar quita las exteriores y no vuelve a preguntar; marcar otra vez pregunta de nuevo
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        pg.click('#w_free'); pg.wait_for_timeout(400); pg.click('#dlgYes'); pg.wait_for_timeout(400)
        pg.click('#w_free'); pg.wait_for_timeout(400)
        chk(not dlg_open(pg) and not pg.evaluate("document.querySelector('#w_free').checked") and pg.inner_text('#w_freenote').strip() == '', 'I: al desmarcar no pregunta nada y se va la nota')
        pg.click('#w_free'); pg.wait_for_timeout(400)
        chk(dlg_open(pg), 'I: al volver a marcar, el cartel pregunta de nuevo')
        pg.click('#dlgNo'); pg.wait_for_timeout(300)
        pg.context.close()
        # lo que se eligió queda guardado: al volver a abrir no pregunta y se puede cambiar
        pg, errs = mk(b, 390)
        abrir_wiz(pg, extra={'autoPrefs': AP(freeFirst=True, outsideFree=True)})
        chk(pg.evaluate("document.querySelector('#w_free').checked") and not dlg_open(pg), 'I: con lo guardado, «Priorizar lo gratuito» ya viene marcado y no vuelve a preguntar')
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
