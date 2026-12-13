# v58.4 · «Horarios reales» (incidencias 93, 85 y 87 de la auditoría de la v58.2).
# La v58 prometía poder arrancar el día a las 8:30 y el selector cambiaba, pero el plan seguía diciendo «Llegada 09:30 · Comienzo 09:40».
# Acá se mira el HORARIO QUE SALE en Mi viaje (no solo el selector): arrancar a las 09:30 / 08:30 / 07:00, «Según mi ritmo» y «Hora máxima»,
# copiar horarios sin el tope de las 21:00, el aviso «Elegiste empezar a las…», el 0 en paseos de otra ciudad y las entradas en varias fechas.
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

def mtxt(pg): return pg.inner_text('#modal') if pg.locator('#modal.open').count() else ''
def settle(pg):
    for _ in range(3):
        pg.evaluate("if (document.querySelector('#dlgback.open')) App.dlg(false)"); pg.wait_for_timeout(300)
        pg.evaluate("if (document.querySelector('#modal.open')) App.close()"); pg.wait_for_timeout(200)
def generar(pg):
    pg.click('#wgo'); pg.wait_for_function("!document.getElementById('thinking')", timeout=90000); pg.wait_for_timeout(800); settle(pg)
def abrir_wiz(pg, city='roma', s='2027-01-19', e='2027-01-21', **kw):
    setup(pg, city, s, e, **kw)
    pg.evaluate("window.__WZ_MS = 2500"); pg.evaluate("App.wizard()"); pg.wait_for_timeout(800)
def filas(pg, k):
    pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300)
    pg.evaluate(f'App.view({k})'); pg.wait_for_timeout(500)
    return pg.eval_on_selector_all('.stop .when', 'els => els.map(e => e.innerText.replace(/\\s+/g, " ").trim())')
def primera(pg, k):
    r = filas(pg, k)
    m = PAT.match(r[0]) if r else None
    return (mins(m.group(1)), mins(m.group(2)) if m.group(2) else None, r) if m else (None, None, r)
def modo(pg, k): return pg.evaluate(f"(() => {{ const b = document.querySelector('.wday[data-k=\"{k}\"] .wend button.on'); return b ? b.dataset.m : null; }})()")
def desde(pg): return pg.evaluate("[...document.querySelectorAll('.w_from')].map(e => e.value)")
def hasta(pg): return pg.evaluate("[...document.querySelectorAll('.w_until')].map(e => e.value)")
def sin_desborde(pg):
    return pg.evaluate("""() => { const w = innerWidth, d = document.documentElement.scrollWidth, m = document.querySelector('#modal.open');
      return d <= w + 1 && (m ? m.scrollWidth <= m.clientWidth + 1 : true); }""")
LID = 'L'   # el tramo que arma h.setup()

with sync_playwright() as p:
    b = browser(p)

    # ---------- A. 93 · el horario que sale: 09:30 / 08:30 / 07:00 ----------
    @sec('A · «Desde las» llega al plan')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        chk(desde(pg) == ['09:30'] * 3, 'A1: cada día arranca con 09:30', desde(pg))
        pg.fill('#wf_1', '08:30'); pg.fill('#wf_2', '07:00')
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
        chk([modo(pg, k) for k in range(3)] == ['pace'] * 3, 'B1: cada día arranca en «Según mi ritmo»', [modo(pg, k) for k in range(3)])
        txt = mtxt(pg)
        chk('Según mi ritmo' in txt and 'Hora máxima' in txt and 'a partir de' not in txt.split('Hora máxima')[0][-5:], 'B1: se ven las dos opciones en cada día')
        chk(pg.evaluate("[...document.querySelectorAll('.wend')].every(e => e.querySelectorAll('button').length === 2)"), 'B1: dos botones por día')
        chk(sin_desborde(pg), 'B1: sin desborde horizontal')
        pg.click('.wday[data-k="1"] .wend button[data-m="hard"]'); pg.wait_for_timeout(200)
        chk(modo(pg, 1) == 'hard' and pg.input_value('#wu_1') == '19:30', 'B2: «Hora máxima» deja el 19:30 como límite del día', (modo(pg, 1), pg.input_value('#wu_1')))
        pg.fill('#wu_2', '17:00'); pg.wait_for_timeout(200)
        chk(modo(pg, 2) == 'hard', 'B3: escribir otra hora cambia solo a «Hora máxima»', modo(pg, 2))
        pg.fill('#wu_0', '17:00'); pg.wait_for_timeout(200)
        pg.click('.wday[data-k="0"] .wend button[data-m="pace"]'); pg.wait_for_timeout(200)
        chk(modo(pg, 0) == 'pace' and pg.input_value('#wu_0') == '19:30', 'B4: volver a «Según mi ritmo» devuelve el 19:30 de referencia', (modo(pg, 0), pg.input_value('#wu_0')))
        pg.fill('#wu_1', ''); pg.wait_for_timeout(200)
        chk(modo(pg, 1) == 'pace', 'B5: vaciar «Hasta las» vuelve a «Según mi ritmo»', modo(pg, 1))
        pg.click('.wday[data-k="1"] .wend button[data-m="hard"]'); pg.wait_for_timeout(200)
        pg.click('#wgo'); pg.wait_for_timeout(500)
        chk(pg.locator('#thinking').count() == 0 and 'Hora máxima' in mtxt(pg) or 'elegí la «Hora máxima»' in pg.inner_text('body'), 'B6: «Hora máxima» sin hora no genera: pide elegirla', pg.inner_text('body')[-200:])
        pg.fill('#wu_1', '19:30'); pg.wait_for_timeout(200)
        generar(pg)
        lim = S(pg).get('limits', {})
        chk(lim == {LID + ':1': 1170, LID + ':2': 1020}, 'B7: se guardan la «Hora máxima» 19:30 del Día 2 y la de 17:00 del Día 3; el Día 1 («Según mi ritmo») no guarda nada', lim)
        pg.evaluate("App.view(1)"); pg.wait_for_timeout(400)
        t1 = pg.inner_text('#timeline') if pg.query_selector('#timeline') else pg.inner_text('body')
        chk('Elegiste terminar a las 19:30' in t1, 'B8: Mi viaje muestra «Elegiste terminar a las 19:30» (aunque sea el 19:30)', t1[:200])
        # al volver a abrir el asistente se recuerdan los modos y las horas
        pg.evaluate("window.__WZ_MS = 2500"); pg.evaluate("App.wizard()"); pg.wait_for_timeout(800)
        chk([modo(pg, k) for k in range(3)] == ['pace', 'hard', 'hard'] and hasta(pg) == ['19:30', '19:30', '17:00'], 'B9: al reabrir, Día 2 y Día 3 siguen en «Hora máxima» (19:30 y 17:00) y el Día 1 en «Según mi ritmo»', ([modo(pg, k) for k in range(3)], hasta(pg)))
        chk(not [e for e in errs if 'PAGEERR' in e], 'B: sin errores de página', errs[:2])
        pg.close()

    # ---------- C. 93 · copiar a los días siguientes ----------
    @sec('C · copiar horarios')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg, e='2027-01-23')   # 5 días
        pg.fill('#wf_0', '07:00'); pg.click('.wday[data-k="0"] .wend button[data-m="hard"]'); pg.fill('#wu_0', '18:30'); pg.wait_for_timeout(200)
        pg.click('.wday[data-k="0"] .wcopy'); pg.wait_for_timeout(300)
        chk(desde(pg) == ['07:00'] * 5 and hasta(pg) == ['18:30'] * 5, 'C1: copiar lleva «07:00» y «18:30» a todos los días siguientes', (desde(pg), hasta(pg)))
        chk([modo(pg, k) for k in range(5)] == ['hard'] * 5, 'C1: y también «Hora máxima»', [modo(pg, k) for k in range(5)])
        pg.fill('#wf_1', '22:15'); pg.wait_for_timeout(200)
        pg.click('.wday[data-k="1"] .wcopy'); pg.wait_for_timeout(300)
        chk(desde(pg)[2:] == ['22:15'] * 3, 'C2: un «Desde las» de 22:15 se copia tal cual (antes se cortaba en 21:00, antes de lo elegido)', desde(pg))
        pg.click('.wday[data-k="1"] .wend button[data-m="pace"]'); pg.wait_for_timeout(200)
        chk(pg.input_value('#wu_1') == '', 'C3: si el día arranca a las 22:15, «Según mi ritmo» no ofrece un 19:30 que queda antes de la hora de inicio', pg.input_value('#wu_1'))
        pg.fill('#wf_1', '08:30'); pg.click('.wday[data-k="1"] .wend button[data-m="hard"]'); pg.click('.wday[data-k="1"] .wend button[data-m="pace"]'); pg.wait_for_timeout(200)
        pg.click('.wday[data-k="1"] .wcopy'); pg.wait_for_timeout(300)
        chk([modo(pg, k) for k in range(5)] == ['hard', 'pace', 'pace', 'pace', 'pace'] and desde(pg)[1:] == ['08:30'] * 4 and hasta(pg)[1:] == ['19:30'] * 4, 'C4: copiar un día en «Según mi ritmo» pasa los siguientes a «Según mi ritmo» con el 19:30 de referencia', ([modo(pg, k) for k in range(5)], desde(pg), hasta(pg)))
        chk(sin_desborde(pg), 'C: sin desborde horizontal')
        pg.screenshot(path='/tmp/h8/t47_C.png')
        chk(not [e for e in errs if 'PAGEERR' in e], 'C: sin errores de página', errs[:2])
        pg.close()

    # ---------- D. 93 · no se arranca antes de las 07:00 ----------
    @sec('D · antes de las 07:00')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        pg.fill('#wf_1', '06:30'); pg.wait_for_timeout(200)
        pg.click('#wgo'); pg.wait_for_timeout(600)
        body = pg.inner_text('body')
        chk('a partir de las 07:00' in body and pg.locator('#thinking').count() == 0, 'D1: «Desde las 06:30» avisa que tiene que ser a partir de las 07:00 y no genera', body[-250:])
        chk(S(pg).get('starts', {}) == {}, 'D1: no se guarda nada', S(pg).get('starts'))
        pg.fill('#wf_1', '07:00'); pg.wait_for_timeout(200)
        generar(pg)
        chk(S(pg).get('starts') == {LID + ':1': 420}, 'D2: con 07:00 genera y guarda el arranque', S(pg).get('starts'))
        chk(not [e for e in errs if 'PAGEERR' in e], 'D: sin errores de página', errs[:2])
        pg.close()

    # ---------- E. 93 · el aviso de Mi viaje, «Quitar» y volver a abrir ----------
    @sec('E · quitar el horario y reabrir')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        pg.fill('#wf_1', '08:30'); generar(pg)
        ll, _c, r = primera(pg, 1)
        chk(ll == 510, 'E1: el Día 2 arranca a las 08:30', r[:1])
        pg.evaluate("window.__WZ_MS = 2500"); pg.evaluate("App.wizard()"); pg.wait_for_timeout(800)
        chk(desde(pg) == ['09:30', '08:30', '09:30'], 'E2: al reabrir el asistente, «Desde las» recuerda el 08:30 del Día 2', desde(pg))
        settle(pg)
        pg.evaluate("App.tab('trip')"); pg.evaluate("App.view(1)"); pg.wait_for_timeout(500)
        btn = pg.locator('.flag:has-text("Elegiste empezar a las 08:30") button:has-text("Quitar")')
        chk(btn.count() == 1, 'E3: el Día 2 muestra «Elegiste empezar a las 08:30» con «Quitar»')
        btn.click(); pg.wait_for_timeout(700)
        chk(S(pg).get('starts', {}) == {}, 'E4: «Quitar» borra el horario guardado', S(pg).get('starts'))
        ll, _c, r = primera(pg, 1)
        chk(ll == 570, 'E5: y el Día 2 vuelve a arrancar a las 09:30', r[:1])
        chk(not [e for e in errs if 'PAGEERR' in e], 'E: sin errores de página', errs[:2])
        pg.close()

    # ---------- F. 93 · el arranque viaja en la copia de seguridad ----------
    @sec('F · copia de seguridad')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        pg.fill('#wf_0', '08:00'); generar(pg)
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
        setup(pg, extra={'trip': trip, 'cityPrefs': {'paris': PR}})
        pg.evaluate("window.__WZ_MS = 4500"); pg.evaluate("App.wizard()"); pg.wait_for_timeout(800)
        # los días del traslado (último de Roma y primero de París) no se arman: así no hace falta cargar el traslado
        for k in (2, 3): pg.evaluate(f"document.querySelector('.wday[data-k=\"{k}\"] .w_day').click()")
        pg.evaluate("document.querySelector('#w_paseos').click()"); pg.wait_for_timeout(200)
        chk(pg.evaluate("document.querySelector('#w_paseos').checked") is True, 'G1: «Incluir paseos a pie» está tildado')
        generar(pg)
        st = S(pg)
        paris = [a for a in st['assign'] if a['day'] in (4, 5)]
        chk(len(paris) > 0 and len([a for a in st['assign'] if a['day'] in (0, 1)]) > 0, 'G2: se armaron los días de Roma y los de París', (len(paris), len(st['assign'])))
        caminatas = [a['id'] for a in paris if a['id'].startswith('w-')]
        chk(caminatas == [], 'G3: ninguna caminata en París (su interés en paseos es 0), aunque «Incluir paseos a pie» esté tildado (antes se forzaba 1 por día)', caminatas)
        chk(not [e for e in errs if 'PAGEERR' in e], 'G: sin errores de página', errs[:2])
        pg.close()
        # con interés 3 en París, sí entran caminatas de París (la opción funciona: la prueba anterior no pasa por no haber paseos)
        pg, errs = mk(b, 390)
        PR3 = {'interests': {'monumento': 4, 'museo': 3, 'paseo': 5, 'parque': 3}}
        setup(pg, extra={'trip': trip, 'cityPrefs': {'paris': PR3}})
        pg.evaluate("window.__WZ_MS = 4500"); pg.evaluate("App.wizard()"); pg.wait_for_timeout(800)
        for k in (2, 3): pg.evaluate(f"document.querySelector('.wday[data-k=\"{k}\"] .w_day').click()")
        pg.evaluate("document.querySelector('#w_paseos').click()"); pg.wait_for_timeout(200)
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
        pg.evaluate("document.querySelector('.wday[data-k=\"2\"] .w_day').checked = false"); pg.evaluate("App.wdayNote()")
        pg.evaluate("document.querySelector('.wday[data-k=\"0\"] .w_day').checked = true"); pg.wait_for_timeout(200)
        generar(pg)
        st = S(pg)
        dias = sorted(a['day'] for a in st['assign'] if a['id'] == 'r-coliseo')
        chk(dias == [0, 2], 'H3: al rehacer solo el Día 1, el Coliseo conserva la entrada del Día 1 y la del Día 3 (que no se tocó)', dias)
        chk(not [e for e in errs if 'PAGEERR' in e], 'H: sin errores de página', errs[:2])
        pg.close()

    b.close()
print('t47 listo')
