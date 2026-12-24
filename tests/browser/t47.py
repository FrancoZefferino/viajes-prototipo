# v58.4 · «Horarios reales» (incidencias 93, 85 y 87 de la auditoría de la v58.2).
# La v58 prometía poder arrancar el día a las 8:30 y el selector cambiaba, pero el plan seguía diciendo «Llegada 09:30 · Comienzo 09:40».
# Acá se mira el HORARIO QUE SALE en Mi viaje (no solo el selector): arrancar a las 09:30 / 08:30 / 07:00, «Según mi ritmo» y «Hora máxima»,
# el mismo horario para varios días sin el tope de las 21:00, el aviso «Elegiste empezar a las…», el 0 en paseos de otra ciudad y las entradas en varias fechas.
import sys, json, re; sys.path.insert(0, '/tmp/h8')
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
def mins(t): h, m = t.split(':'); return int(h) * 60 + int(m)
def hhmm(m): return f'{m // 60:02d}:{m % 60:02d}'
PAT = re.compile(r'^Llegada (\d\d:\d\d)(?: · Tiempo libre [^·]+)?(?: · Comienzo (\d\d:\d\d))? · Duración ([^·]+) · (Salida|Fin) (\d\d:\d\d)$')

# v58.49 · «Planificación inteligente»: los horarios se cargan en el paso 2. Hay un «Horario general» («Empezar a las» y «Terminar»: «Según mi ritmo» u
# «Hora máxima») y cada día puede tener el suyo (se toca el día, se apaga «Usar horario general» y se carga el «Horario de este día»). Ya no hay un par
# de campos «Desde las / Hasta las» por día ni el botón «Copiar a los días siguientes»: lo que antes se copiaba ahora es el horario general.
# Lo que esta prueba mira sigue siendo lo mismo: el horario QUE SALE en Mi viaje y lo que queda guardado (S.starts y S.limits).
def mtxt(pg): return pg.inner_text('#modal') if pg.locator('#modal.open').count() else ''
def settle(pg):
    for _ in range(3):
        pg.evaluate("if (document.querySelector('#dlgback.open')) App.dlg(false)"); pg.wait_for_timeout(300)
        pg.evaluate("if (document.querySelector('#modal.open')) App.close()"); pg.wait_for_timeout(200)
def generar(pg):
    """Desde el paso 2 o el 3: llega al paso 3, genera y espera el resultado."""
    wz_ir(pg, 3); wz_generar(pg, 90000, 800); settle(pg)
def abrir_wiz(pg, city='roma', s='2027-01-19', e='2027-01-21', paso=2, **kw):
    setup(pg, city, s, e, **kw)
    wz_abrir(pg, paso, ms=2500)
def filas(pg, k):
    pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300)
    pg.evaluate(f'App.view({k})'); pg.wait_for_timeout(500)
    return pg.eval_on_selector_all('.stop .when', 'els => els.map(e => e.innerText.replace(/\\s+/g, " ").trim())')
def primera(pg, k):
    r = filas(pg, k)
    m = PAT.match(r[0]) if r else None
    return (mins(m.group(1)), mins(m.group(2)) if m.group(2) else None, r) if m else (None, None, r)
def horas(pg): return pg.evaluate("[...document.querySelectorAll('.wz .wday .wdtime')].map(e => e.innerText.replace(/\\s+/g, ' ').trim())")   # cómo se lee cada día en la lista
def propios(pg): return pg.evaluate("[...document.querySelectorAll('.wz .wday')].filter(d => d.querySelector('.wdtime.own')).map(d => +d.dataset.k)")   # los días con horario propio (en verde)
def modo(pg, caja): return pg.evaluate("c => { const b = document.querySelector(c + ' .wend button.on'); return b ? b.dataset.m : null; }", caja)   # caja: '.wzgen' (general) o '#wd_card' (el día abierto)
def campo(pg, sel): return pg.input_value(sel) if pg.locator(sel).count() else None
def aviso(pg): return pg.evaluate("(document.querySelector('#toast') || {}).textContent || ''")   # el último aviso (el cartel negro de abajo)
def abrir_dia(pg, k, propio=True):
    wz_sub(pg, f'.wday[data-k="{k}"] .wdrow', 'day')
    if propio is not None: pg.set_checked('#wd_gen', not propio); pg.wait_for_timeout(120)
def sin_desborde(pg):
    return pg.evaluate("""() => { const w = innerWidth, d = document.documentElement.scrollWidth, m = document.querySelector('#modal.open');
      return d <= w + 1 && (m ? m.scrollWidth <= m.clientWidth + 1 : true); }""")
LID = 'L'   # el tramo que arma h.setup()

with sync_playwright() as p:
    b = browser(p)

    # ---------- A. 93 · el horario que sale: 09:30 / 08:30 / 07:00 ----------
    @sec('A · «Empezar a las» llega al plan')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        chk(campo(pg, '#wg_from') == '09:30' and horas(pg) == ['Desde las 09:30'] * 3, 'A1: cada día arranca con 09:30 (el horario general)', (campo(pg, '#wg_from'), horas(pg)))
        wz_dia(pg, 1, desde='08:30'); wz_dia(pg, 2, desde='07:00')
        generar(pg)
        st = S(pg)
        chk(st.get('starts') == {LID + ':1': 510, LID + ':2': 420}, 'A2: se guardan solo los arranques anteriores a las 09:30 (08:30 y 07:00)', st.get('starts'))
        chk(st.get('limits', {}) == {}, 'A2: «Según mi ritmo» no guarda ningún límite', st.get('limits'))
        res = {}
        for k, want in ((0, 570), (1, 510), (2, 420)):
            ll, cm, r = primera(pg, k)
            res[k] = (ll, cm, len(r))
            chk(ll == want, f'A3: Día {k + 1}: la primera parada dice «Llegada {hhmm(want)}» (antes de la v58.4 decía siempre 09:30)', r[:1])
            chk(cm is not None and cm >= want + 10 and cm % 5 == 0, f'A3: Día {k + 1}: «Comienzo» llega 10 minutos o más después y en múltiplo de 5', r[:1])
        chk(res[2][2] >= res[0][2], 'A4: el día que arranca a las 07:00 no tiene menos visitas que el de las 09:30 (tiene más horas)', res)
        pg.evaluate("App.view(2)"); pg.wait_for_timeout(300)
        t2 = pg.inner_text('#timeline') if pg.query_selector('#timeline') else pg.inner_text('body')
        chk('Elegiste empezar a las 07:00' in t2, 'A5: el Día 3 avisa «Elegiste empezar a las 07:00» (con «Quitar»)', t2[:200])
        pg.evaluate("App.view(0)"); pg.wait_for_timeout(300)
        t0 = pg.inner_text('#timeline') if pg.query_selector('#timeline') else pg.inner_text('body')
        chk('Elegiste empezar' not in t0, 'A5: el Día 1, que arranca como siempre, no muestra ese aviso')
        # los horarios siguen siendo coherentes: cada visita arranca cuando termina la anterior (más traslado)
        r2 = filas(pg, 2)
        ends = [mins(PAT.match(x).group(5)) for x in r2 if PAT.match(x)]
        arr = [mins(PAT.match(x).group(1)) for x in r2 if PAT.match(x)]
        chk(all(arr[i + 1] >= ends[i] for i in range(len(ends) - 1)), 'A6: en el Día 3 cada llegada es posterior a la salida anterior', list(zip(arr, ends)))
        pg.screenshot(path='/tmp/h8/t47_A.png')
        chk(not [e for e in errs if 'PAGEERR' in e], 'A: sin errores de página', errs[:2])
        pg.close()

    # ---------- B. 93 · «Según mi ritmo» y «Hora máxima» ----------
    @sec('B · Según mi ritmo / Hora máxima')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        chk(modo(pg, '.wzgen') == 'pace' and horas(pg) == ['Desde las 09:30'] * 3, 'B1: el horario general, y con él cada día, arranca en «Según mi ritmo»', (modo(pg, '.wzgen'), horas(pg)))
        txt = pg.inner_text('.wzgen')
        chk('Según mi ritmo' in txt and 'Hora máxima' in txt and 'El día termina al completar el plan.' in txt and campo(pg, '#wg_until') is None, 'B1: se ven las dos opciones; con «Según mi ritmo» no hay hora que cargar', txt)
        # v58.49: los dos botones están una vez en el horario general y una vez en el «Horario de este día» (antes, un par por cada día de la lista)
        abrir_dia(pg, 1)
        dos = pg.evaluate("document.querySelectorAll('.wzgen .wend button').length") == 0 and pg.evaluate("document.querySelectorAll('#wd_card .wend button').length") == 2
        chk(dos and modo(pg, '#wd_card') == 'pace' and campo(pg, '#wd_until') is None, 'B1: el horario propio de un día tiene los mismos dos botones y arranca igual que el general', (dos, modo(pg, '#wd_card')))
        chk(sin_desborde(pg), 'B1: sin desborde horizontal')
        pg.click('#wd_card .wend [data-m="hard"]'); pg.wait_for_timeout(200)
        chk(modo(pg, '#wd_card') == 'hard' and campo(pg, '#wd_until') == '19:30', 'B2: «Hora máxima» deja el 19:30 como límite del día', (modo(pg, '#wd_card'), campo(pg, '#wd_until')))
        wz_guardar(pg)
        wz_dia(pg, 2, maxima='17:00')
        # v58.49: la hora solo se puede escribir con «Hora máxima» elegida (antes el campo estaba siempre y escribir en él cambiaba el modo solo)
        chk(horas(pg) == ['Desde las 09:30', '09:30 – 19:30', '09:30 – 17:00'] and propios(pg) == [1, 2], 'B3: cada día muestra su hora máxima en la lista (19:30 y 17:00), en verde por ser horario propio', (horas(pg), propios(pg)))
        abrir_dia(pg, 0); wz_final(pg, 'hard', '17:00', 'wd')
        pg.click('#wd_card .wend [data-m="pace"]'); pg.wait_for_timeout(200)
        chk(modo(pg, '#wd_card') == 'pace' and campo(pg, '#wd_until') is None and 'El día termina al completar el plan.' in pg.inner_text('#wd_card'), 'B4: volver a «Según mi ritmo» saca la hora: el día termina al completar el plan', (modo(pg, '#wd_card'), campo(pg, '#wd_until')))
        wz_guardar(pg)
        chk(horas(pg)[0] == 'Desde las 09:30', 'B4: y en la lista el Día 1 vuelve a leerse «Desde las 09:30» (sin el 17:00 que se había escrito)', horas(pg))
        # v58.49: vaciar la hora ya no cambia el modo a escondidas; «Hora máxima» sin hora se avisa al guardar el día
        abrir_dia(pg, 1, None); wz_hora(pg, '#wd_until', ''); pg.wait_for_timeout(200)
        chk(modo(pg, '#wd_card') == 'hard' and campo(pg, '#wd_until') == '', 'B5: vaciar «Terminar antes de las» deja el día en «Hora máxima», sin hora', (modo(pg, '#wd_card'), campo(pg, '#wd_until')))
        pg.wait_for_timeout(420); pg.click('#wzsave'); pg.wait_for_timeout(500)
        chk(wz_paso(pg) == [2, 'day'] and 'elegí la «hora máxima»' in aviso(pg).lower() and pg.locator('#thinking').count() == 0, 'B6: «Hora máxima» sin hora no se guarda ni genera: pide elegirla', (wz_paso(pg), aviso(pg)))
        wz_hora(pg, '#wd_until', '19:30'); wz_guardar(pg)
        generar(pg)
        lim = S(pg).get('limits', {})
        chk(lim == {LID + ':1': 1170, LID + ':2': 1020}, 'B7: se guardan la «Hora máxima» 19:30 del Día 2 y la de 17:00 del Día 3; el Día 1 («Según mi ritmo») no guarda nada', lim)
        pg.evaluate("App.view(1)"); pg.wait_for_timeout(400)
        t1 = pg.inner_text('#timeline') if pg.query_selector('#timeline') else pg.inner_text('body')
        chk('Elegiste terminar a las 19:30' in t1, 'B8: Mi viaje muestra «Elegiste terminar a las 19:30» (aunque sea el 19:30)', t1[:200])
        # al volver a abrir el asistente se recuerdan los modos y las horas (los días ya armados arrancan sin marcar: se marcan para leer su horario)
        wz_abrir(pg, 2, ms=2500); wz_todos(pg)
        chk(horas(pg) == ['Desde las 09:30', '09:30 – 19:30', '09:30 – 17:00'], 'B9: al reabrir, Día 2 y Día 3 siguen en «Hora máxima» (19:30 y 17:00) y el Día 1 en «Según mi ritmo»', horas(pg))
        abrir_dia(pg, 0, None); pg.click('#wd_card .wend [data-m="hard"]'); pg.wait_for_timeout(200)
        chk(campo(pg, '#wd_until') == '19:30', 'B9: y si ahora se pide «Hora máxima» en el Día 1, se ofrece el 19:30 de referencia (no el 17:00 que se descartó)', campo(pg, '#wd_until'))
        chk(not [e for e in errs if 'PAGEERR' in e], 'B: sin errores de página', errs[:2])
        pg.close()

    # ---------- C. 93 · el mismo horario para varios días ----------
    # v58.49: «Copiar a los días siguientes» ya no existe. Lo que se quiere para todos los días se carga una vez en «Horario general»
    # y vale para cada día que no tenga horario propio. Se comprueba lo mismo que con la copia: llega a todos, sin el tope de las 21:00,
    # sin ofrecer un 19:30 anterior a la hora de inicio y sin pisar lo que un día tiene distinto.
    @sec('C · horario general')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg, e='2027-01-23')   # 5 días
        wz_dia(pg, 0, desde='08:00', maxima='16:00')   # un día con horario propio
        wz_general(pg, desde='07:00', maxima='18:30')
        chk(horas(pg) == ['08:00 – 16:00'] + ['07:00 – 18:30'] * 4, 'C1: el horario general lleva «07:00» y «18:30» a todos los días sin horario propio', horas(pg))
        chk(modo(pg, '.wzgen') == 'hard' and propios(pg) == [0] and 'Se aplica a los días sin horario propio.' in pg.inner_text('.wzgen'), 'C1: y también «Hora máxima»; el día con horario propio queda como estaba', (modo(pg, '.wzgen'), propios(pg)))
        wz_final(pg, 'pace'); wz_hora(pg, '#wg_from', '22:15'); pg.wait_for_timeout(200)
        chk(horas(pg)[1:] == ['Desde las 22:15'] * 4 and campo(pg, '#wg_from') == '22:15', 'C2: un «Empezar a las» de 22:15 llega tal cual a los días (antes se cortaba en 21:00, antes de lo elegido)', horas(pg))
        pg.click('.wzgen .wend [data-m="hard"]'); pg.wait_for_timeout(200)
        chk(modo(pg, '.wzgen') == 'hard' and campo(pg, '#wg_until') == '', 'C3: si el día arranca a las 22:15, «Hora máxima» no ofrece un 19:30 que queda antes de la hora de inicio', campo(pg, '#wg_until'))
        pg.wait_for_timeout(420); pg.click('#wznext'); pg.wait_for_timeout(500)
        chk(wz_paso(pg) == [2, ''] and 'horario general' in aviso(pg).lower() and 'elegí la «hora máxima»' in aviso(pg).lower(), 'C3: y «Continuar» pide elegir la hora (o pasar a «Según mi ritmo»)', (wz_paso(pg), aviso(pg)))
        wz_final(pg, 'pace'); wz_hora(pg, '#wg_from', '08:30'); pg.wait_for_timeout(200)
        chk(horas(pg) == ['08:00 – 16:00'] + ['Desde las 08:30'] * 4 and modo(pg, '.wzgen') == 'pace', 'C4: un horario general en «Según mi ritmo» pasa los días sin horario propio a «Según mi ritmo», con su 08:30', (horas(pg), modo(pg, '.wzgen')))
        pg.click('.wzgen .wend [data-m="hard"]'); pg.wait_for_timeout(200)
        chk(campo(pg, '#wg_until') == '19:30' and horas(pg)[1:] == ['08:30 – 19:30'] * 4, 'C4: y al pedir «Hora máxima» otra vez se ofrece el 19:30 de referencia', (campo(pg, '#wg_until'), horas(pg)))
        wz_sub(pg, '.wday[data-k="3"] .wdrow', 'day')
        fila = pg.inner_text('label.wzline:has(#wd_gen)')
        chk(pg.is_checked('#wd_gen') and '08:30 – 19:30' in fila and pg.locator('#wd_card').count() == 0, 'C5: la pantalla de un día dice qué horario general está usando', fila)
        pg.click('.wzback'); pg.wait_for_timeout(300)
        chk(sin_desborde(pg), 'C: sin desborde horizontal')
        pg.screenshot(path='/tmp/h8/t47_C.png')
        chk(not [e for e in errs if 'PAGEERR' in e], 'C: sin errores de página', errs[:2])
        pg.close()

    # ---------- D. 93 · no se arranca antes de las 07:00 ----------
    @sec('D · antes de las 07:00')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        abrir_dia(pg, 1); wz_hora(pg, '#wd_from', '06:30'); pg.wait_for_timeout(200)
        pg.wait_for_timeout(420); pg.click('#wzsave'); pg.wait_for_timeout(600)
        chk('a partir de las 07:00' in aviso(pg) and wz_paso(pg) == [2, 'day'] and pg.locator('#thinking').count() == 0, 'D1: «Empezar a las 06:30» avisa que tiene que ser a partir de las 07:00 y no se guarda ni genera', (aviso(pg), wz_paso(pg)))
        chk(S(pg).get('starts', {}) == {}, 'D1: no se guarda nada', S(pg).get('starts'))
        wz_hora(pg, '#wd_from', '07:00'); wz_guardar(pg)
        generar(pg)
        chk(S(pg).get('starts') == {LID + ':1': 420}, 'D2: con 07:00 genera y guarda el arranque', S(pg).get('starts'))
        # lo mismo en el horario general: se avisa al tocar «Continuar»
        abrir_wiz(pg)
        wz_hora(pg, '#wg_from', '06:30'); pg.wait_for_timeout(420); pg.click('#wznext'); pg.wait_for_timeout(600)
        chk('a partir de las 07:00' in aviso(pg) and wz_paso(pg) == [2, ''], 'D3: el horario general tampoco acepta las 06:30: «Continuar» avisa y no avanza', (aviso(pg), wz_paso(pg)))
        chk(not [e for e in errs if 'PAGEERR' in e], 'D: sin errores de página', errs[:2])
        pg.close()

    # ---------- E. 93 · el aviso de Mi viaje, «Quitar» y volver a abrir ----------
    @sec('E · quitar el horario y reabrir')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        wz_dia(pg, 1, desde='08:30'); generar(pg)
        ll, _c, r = primera(pg, 1)
        chk(ll == 510, 'E1: el Día 2 arranca a las 08:30', r[:1])
        wz_abrir(pg, 2, ms=2500); wz_todos(pg)
        chk(horas(pg) == ['Desde las 09:30', 'Desde las 08:30', 'Desde las 09:30'] and propios(pg) == [1], 'E2: al reabrir el asistente, el Día 2 recuerda su «Desde las 08:30»', (horas(pg), propios(pg)))
        settle(pg)
        pg.evaluate("App.tab('trip')"); pg.evaluate("App.view(1)"); pg.wait_for_timeout(500)
        btn = pg.locator('.flag:has-text("Elegiste empezar a las 08:30") button:has-text("Quitar")')
        chk(btn.count() == 1, 'E3: el Día 2 muestra «Elegiste empezar a las 08:30» con «Quitar»')
        btn.click(); pg.wait_for_timeout(700)
        chk(S(pg).get('starts', {}) == {}, 'E4: «Quitar» borra el horario guardado', S(pg).get('starts'))
        ll, _c, r = primera(pg, 1)
        chk(ll == 570, 'E5: y el Día 2 vuelve a arrancar a las 09:30', r[:1])
        # v58.49: el asistente recuerda los horarios; lo que se quitó desde Mi viaje no puede volver solo la próxima vez
        wz_abrir(pg, 2, ms=2500); wz_todos(pg)
        chk(horas(pg) == ['Desde las 09:30'] * 3, 'E6: al reabrir el asistente después de «Quitar», el Día 2 ya no propone el 08:30', horas(pg))
        chk(not [e for e in errs if 'PAGEERR' in e], 'E: sin errores de página', errs[:2])
        pg.close()

    # ---------- F. 93 · el arranque viaja en la copia de seguridad ----------
    @sec('F · copia de seguridad')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        wz_dia(pg, 0, desde='08:00'); generar(pg)
        s0 = S(pg)
        chk(s0.get('starts') == {LID + ':0': 480}, 'F1: queda guardado el arranque de las 08:00', s0.get('starts'))
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1200)
        s1 = S(pg)
        chk(s1.get('starts') == {LID + ':0': 480}, 'F2: tras recargar la página sigue guardado', s1.get('starts'))
        ll, _c, r = primera(pg, 0)
        chk(ll == 480, 'F3: y el Día 1 sigue arrancando a las 08:00', r[:1])
        chk(not [e for e in errs if 'PAGEERR' in e], 'F: sin errores de página', errs[:2])
        pg.close()

    # ---------- G. 85 · el 0 en paseos de otra ciudad ----------
    @sec('G · interés 0 en paseos de otra ciudad')
    def _():
        pg, errs = mk(b, 390)
        PR = {'interests': {'monumento': 4, 'museo': 3, 'paseo': 0, 'parque': 3}}
        trip = {'city': 'roma', 'legs': [{'id': 'L1', 'city': 'roma', 'start': '2027-01-19', 'end': '2027-01-21', 'hotel': None},
                                         {'id': 'L2', 'city': 'paris', 'start': '2027-01-22', 'end': '2027-01-24', 'hotel': None}]}
        def armar(prefs_paris):
            setup(pg, extra={'trip': trip, 'cityPrefs': {'paris': prefs_paris}})
            wz_abrir(pg, 2, ms=4500)
            # los días del traslado (último de Roma y primero de París) no se arman: así no hace falta cargar el traslado
            for k in (2, 3): pg.uncheck(f'.wz .w_day[value="{k}"]'); pg.wait_for_timeout(80)
            wz_seguir(pg)
            pg.check('#w_paseos'); pg.wait_for_timeout(200)
        armar(PR)
        chk(pg.is_checked('#w_paseos') and pg.inner_text('#w_paseo').strip() == '1', 'G1: «Paseos a pie» está prendido (máximo 1 por día)', pg.inner_text('#wzwalkn'))
        generar(pg)
        st = S(pg)
        paris = [a for a in st['assign'] if a['day'] in (4, 5)]
        chk(len(paris) > 0 and len([a for a in st['assign'] if a['day'] in (0, 1)]) > 0, 'G2: se armaron los días de Roma y los de París', (len(paris), len(st['assign'])))
        caminatas = [a['id'] for a in paris if a['id'].startswith('w-')]
        chk(caminatas == [], 'G3: ninguna caminata en París (su interés en paseos es 0), aunque «Paseos a pie» esté prendido (antes se forzaba 1 por día)', caminatas)
        chk(st.get('cityPrefs', {}).get('paris', {}).get('interests', {}).get('paseo') == 0, 'G3: y pasar por el paso 1 no le cambió a París su interés en paseos (sigue en 0)', st.get('cityPrefs'))
        chk(not [e for e in errs if 'PAGEERR' in e], 'G: sin errores de página', errs[:2])
        pg.close()
        # con interés 5 en París, sí entran caminatas de París (la opción funciona: la prueba anterior no pasa por no haber paseos)
        pg, errs = mk(b, 390)
        PR3 = {'interests': {'monumento': 4, 'museo': 3, 'paseo': 5, 'parque': 3}}
        armar(PR3)
        generar(pg)
        caminatas = [a['id'] for a in S(pg)['assign'] if a['day'] in (4, 5) and a['id'].startswith('w-')]
        chk(len(caminatas) >= 1, 'G4: (control) con interés 5 en paseos, París sí suma caminatas', caminatas)
        pg.close()

    # ---------- H. 87 · un lugar con entradas en dos fechas ----------
    @sec('H · entradas en varias fechas')
    def _():
        pg, errs = mk(b, 390)
        TK = lambda i, d, h: {'id': i, 'placeId': 'r-coliseo', 'date': d, 'time': h, 'provider': 'Tiqets', 'qty': 1, 'price': 18, 'pv': 2, 'cur': '€'}
        abrir_wiz(pg, tickets=[TK('t1', '2027-01-19', '09:00'), TK('t2', '2027-01-21', '10:00')])
        generar(pg)
        st = S(pg)
        dias = sorted(a['day'] for a in st['assign'] if a['id'] == 'r-coliseo')
        chk(dias == [0, 2], 'H1: el Coliseo, con entradas el Día 1 y el Día 3, queda en los dos días (antes, solo en el primero)', dias)
        for k, hh in ((0, '09:00'), (2, '10:00')):
            r = filas(pg, k)
            tx = pg.inner_text('#timeline') if pg.query_selector('#timeline') else pg.inner_text('body')
            chk('Coliseo' in tx, f'H2: el Día {k + 1} muestra el Coliseo', tx[:160])
        pg.close()
        # una entrada en un día que se arma y otra en un día que no se arma: el día que se arma conserva la suya
        pg, errs = mk(b, 390)
        abrir_wiz(pg, tickets=[TK('t1', '2027-01-19', '09:00'), TK('t2', '2027-01-21', '10:00')], assign=[{'uid': 'm1', 'id': 'r-coliseo', 'day': 0}, {'uid': 'm2', 'id': 'r-coliseo', 'day': 2}, {'uid': 'm3', 'id': 'r-panteon', 'day': 2}])
        # los días que ya tienen visitas arrancan sin marcar: se marca el Día 1 y el Día 3 queda como está
        marcados = pg.evaluate("[...document.querySelectorAll('.wz .w_day')].map(x => x.checked)")
        pg.check('.wz .w_day[value="0"]'); pg.wait_for_timeout(200)
        chk(marcados == [False, True, False] and horas(pg)[2] == 'Queda como está', 'H3: (antes de armar) el Día 3, que ya tiene visitas, viene sin marcar y dice «Queda como está»', (marcados, horas(pg)))
        generar(pg)
        st = S(pg)
        dias = sorted(a['day'] for a in st['assign'] if a['id'] == 'r-coliseo')
        chk(dias == [0, 2], 'H3: al armar el Día 1, el Coliseo conserva la entrada del Día 1 y la del Día 3 (que no se tocó)', dias)
        chk(not [e for e in errs if 'PAGEERR' in e], 'H: sin errores de página', errs[:2])
        pg.close()

    b.close()
print('t47 listo')
