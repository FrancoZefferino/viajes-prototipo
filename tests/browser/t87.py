# tiempo-maximo: 900
# v58.69 · Lugares repetidos (versión 4 de la mejora del armado; OK de Franco, 30 y 31/12/2026). En la app:
# A. Atenas, viaje nuevo: el Partenón, el Erecteión y los demás que se ven en la visita a la Acrópolis no se ofrecen aparte (Explorar, mapa); la Acrópolis dura 2 h y
#    su ficha dice qué incluye. Buscar «Partenón» (en Explorar, en «Cerca de mí» y en los imprescindibles) encuentra la Acrópolis y dice por qué.
# B. Atenas, un viaje guardado que ya tenía el Partenón en un día: no pierde nada. Se ve en el día, en Explorar y en el mapa; su ficha dice en qué visita está; la
#    Acrópolis no se sugiere además; sacarlo y volver a ponerlo funciona.
# C. Atenas, armado desde cero: nunca dos lugares de la misma visita; la Acrópolis entra, con sus 2 h. Un lugar repetido que estaba excluido no saca al que queda.
# D. Atenas, con el Partenón como imprescindible y el Hefestión como favorito (guardados de antes): el armado pide la visita que los contiene y lo dice.
# E. Atenas, con una entrada para el Partenón: la entrada se respeta y la Acrópolis no se propone además.
# F. Atenas, con el Erecteión en «Lugares a excluir»: se sigue viendo ahí y se puede sacar.
# G. Madrid, un día que no se rehace con el Reina Sofía de nombre largo (el gemelo): el armado de los otros días no pone el otro Reina Sofía.
# H. Madrid, con los dos Reina Sofía elegidos de antes (uno imprescindible y el otro favorito): va una sola vez, y se dice.
# I. Madrid, con el gemelo en «Lugares a excluir»: el Reina Sofía no aparece con el otro nombre.
#    (H e I salen de la revisión independiente del 1/1/2027)
# J. Milán y Florencia, con máximos por tipo distintos: lo que puede entrar se mira con los de la ciudad de cada lugar. La Pinacoteca y el Castillo Sforzesco van una sola
#    vez y el favorito no se pierde (segunda revisión, 1/1/2027).
# El planificador trabaja contra el reloj: no se compara el itinerario exacto, solo lo que tiene que valer siempre.
# Para correr una sola sección mientras se trabaja: T87_SOLO=A python3 tests/browser/t87.py
# En todas: sin errores de página.
import sys, json, os; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:700]))
SOLO = os.environ.get('T87_SOLO', '')
def sec(nombre):
    def deco(fn):
        if SOLO and nombre[0] not in SOLO: return
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:240])
    return deco

ACRO = 'wd-Q131013'                                                                              # Acrópolis de Atenas
DENTRO = ['wd-Q10288', 'wd-Q242741', 'wd-Q384813', 'wd-Q3407649', 'wd-Q683988', 'wd-Q2070605', 'wd-Q394211']   # Partenón, Erecteión, Atenea Niké, Propileos…
PARTENON, ERECTEION = DENTRO[0], DENTRO[1]
AGORA, HEFESTION = 'wd-Q395367', 'wd-Q756824'
# los grupos de Atenas (scripts/repetidos/lista.mjs): el que queda y lo que se ve en la misma visita
GRUPOS = [[ACRO] + DENTRO, [AGORA, HEFESTION, 'wd-Q2383284', 'wd-Q2405583', 'wd-Q745797', 'wd-Q3142437', 'wd-Q2615369', 'wd-Q3250992'], ['wd-Q630974', 'wd-Q3708916', 'wd-Q2372311', 'wd-Q2574469'],
          ['wd-Q1435551', 'wd-Q372717', 'wd-Q5445954'], ['wd-Q1227044', 'wd-Q1905296', 'wd-Q2290491', 'wd-Q2278514', 'wd-Q3323331'], ['wd-Q3531128', 'wd-Q7084890'], ['wd-Q19363322', 'wd-Q822101', 'wd-Q4343385']]
REPETIDOS = {i for g in GRUPOS for i in g[1:]}
ODEON = 'wd-Q1328165'                                                                            # Odeón de Herodes Ático: al lado de la Acrópolis, y es otra visita
FECHAS = ('2027-05-18', '2027-05-20')                                                            # de martes a jueves, con todo abierto
def raiz(i): return i.split('#')[0]
def estado(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
def poner(pg, **cambios):
    """Cambia el viaje guardado, como si viniera de antes, y vuelve a abrir la app."""
    pg.evaluate("c => { const s = JSON.parse(localStorage.getItem('viajes-v4')); for (const k in c) s[k] = k === 'autoPrefs' ? { ...(s.autoPrefs || {}), ...c[k] } : c[k]; localStorage.setItem('viajes-v4', JSON.stringify(s)); }", cambios)
    pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
def explorar(pg, q=''):
    pg.evaluate("App.tab('map'); App.sheet(true)"); pg.wait_for_timeout(350)
    pg.fill('#q', q); pg.wait_for_timeout(250)
    return pg.eval_on_selector_all('#elist .li', "els => els.map(e => ({ id: e.dataset.id, n: e.querySelector('.nm').textContent.trim(), sub: e.querySelector('.sub').textContent.trim(), otro: (e.querySelector('.otro') || { textContent: '' }).textContent.trim() }))")
def en_mapa(pg, nombre): return pg.evaluate("n => [...document.querySelectorAll('.mk')].filter(e => e.title === n).length", nombre)
def ficha(pg, i):
    pg.evaluate("i => App.open(i)", i); pg.wait_for_selector('#modal.open .pop, #modal.open .ttl'); pg.wait_for_timeout(200)
    r = pg.evaluate("(() => { const m = document.querySelector('#modal'); return { t: m.querySelector('.ttl h2').textContent.trim(), meta: m.querySelector('.meta').textContent, inc: (m.querySelector('.incluye') || { textContent: '' }).textContent.trim(), tip: (m.querySelector('.tip') || { textContent: '' }).textContent }; })()")
    pg.evaluate("App.close()"); pg.wait_for_timeout(250)
    return r
def cerrar_ventanas(pg):
    """Cierra lo que sale al terminar el armado y devuelve lo que decía."""
    dicho = []
    for _ in range(6):
        v = pg.evaluate("(() => document.querySelector('#dlgback.open #dlg') ? 'dlg' : document.querySelector('#modal.open') ? 'modal' : null)()")
        if not v: break
        dicho.append(pg.evaluate("v => document.querySelector(v === 'dlg' ? '#dlg' : '#modal').innerText", v))
        if v == 'dlg': pg.click('#dlgNo' if pg.locator('#dlgNo').count() else '#dlgYes')
        else: pg.keyboard.press('Escape')
        pg.wait_for_timeout(450)
    return '\n'.join(dicho)
DIAS = """() => App._plans.map(p => p && p.sim && p.sim.steps.length ? { fin: p.sim.end, pasos: p.sim.steps.map(x => ({ id: x.id, visita: x.it.visit })) } : null)"""
WZ = "App._wz && { puso: App._wz.puso, args: (App._wz.args || []).map(a => ({ must: a.must, favs: a.favs, exclude: a.exclude, tickets: a.tickets })) }"
def generar(pg):
    wz_generar(pg); pg.wait_for_timeout(600); dicho = cerrar_ventanas(pg); pg.wait_for_timeout(700)
    return estado(pg), pg.evaluate(WZ), pg.evaluate(DIAS), dicho
def puestos(s): return {raiz(a['id']) for a in s['assign']}
def dobles(ids): return [[i for i in g if i in ids] for g in GRUPOS if len([i for i in g if i in ids]) > 1]

with sync_playwright() as p:
    b = browser(p)

    @sec('A. Atenas, viaje nuevo: se ofrece uno solo')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'atenas', *FECHAS)
        filas = explorar(pg); ids = {f['id'] for f in filas}
        acro = next((f for f in filas if f['id'] == ACRO), None)
        chk(len(filas) > 40 and acro is not None, 'A (control): Explorar muestra los lugares de Atenas, con la Acrópolis', len(filas))
        chk(not (ids & REPETIDOS), 'A: los que se ven en la visita de otro no se ofrecen aparte (el Partenón, el Erecteión, el Hefestión…)', [f['n'] for f in filas if f['id'] in REPETIDOS])
        chk(acro and acro['sub'].startswith('2 h'), 'A: la Acrópolis dura la visita completa: 2 h', acro)
        chk(en_mapa(pg, 'Acrópolis de Atenas') == 1 and en_mapa(pg, 'Partenón') == 0 and en_mapa(pg, 'Erecteión') == 0, 'A: en el mapa hay un solo punto', [en_mapa(pg, n) for n in ('Acrópolis de Atenas', 'Partenón', 'Erecteión')])
        filas = explorar(pg, 'parteno')
        chk(ACRO in [f['id'] for f in filas] and not ({f['id'] for f in filas} & REPETIDOS), 'A: buscar «parteno» en Explorar encuentra la Acrópolis', filas)
        chk(next((f['otro'] for f in filas if f['id'] == ACRO), None) == 'Incluye «Partenón»', 'A: y la fila dice por qué: «Incluye «Partenón»»', filas)
        filas = explorar(pg, 'acrópolis de atenas')
        chk([f['otro'] for f in filas if f['id'] == ACRO] == [''], 'A: si coincide su propio nombre, no aclara nada', filas)
        pg.evaluate("App.nearCenter()"); pg.wait_for_timeout(400)
        filas = explorar(pg, 'parteno')
        chk([(f['id'], f['otro']) for f in filas if f['id'] == ACRO] == [(ACRO, 'Incluye «Partenón»')], 'A: en «Cerca de mí», igual', filas)
        pg.evaluate("App.near()"); explorar(pg, '')
        f = ficha(pg, ACRO)
        chk('En la misma visita' in f['inc'] and '«Partenón»' in f['inc'] and '«Erecteión»' in f['inc'], 'A: la ficha de la Acrópolis dice qué se ve en la misma visita', f)
        chk('Visita: 2 h' in f['meta'] and 'estimado' in f['tip'], 'A: con su duración, y el aviso de que es estimada', f)
        wz_abrir(pg, 3, ms=3000); wz_sub(pg, '#mustbtn', 'pick')
        pg.fill('#wzq', 'parteno'); pg.wait_for_timeout(300)
        filas = pg.eval_on_selector_all('.mrow', "els => els.map(e => [e.querySelector('input').value, e.querySelector('.mname').textContent.replace(/\\s+/g, ' ').trim()])")
        chk([x[0] for x in filas if x[0] == ACRO] == [ACRO] and not ({x[0] for x in filas} & REPETIDOS) and 'Incluye «Partenón»' in dict(filas).get(ACRO, ''), 'A: en «Imprescindibles», buscar «parteno» ofrece la Acrópolis y dice por qué', filas)
        chk(pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), 'A: nada se sale de la pantalla')
        chk(not errs, 'A: sin errores de página', errs[:3])
        pg.context.close()

    @sec('B. Atenas, un viaje guardado que ya tenía el Partenón')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'atenas', *FECHAS, assign=[{'uid': 'a1', 'id': PARTENON, 'day': 0}, {'uid': 'a2', 'id': ODEON, 'day': 0}])
        antes = estado(pg)['assign']
        chk([a['id'] for a in antes] == [PARTENON, ODEON], 'B: el viaje guardado sigue igual', antes)
        dias = pg.evaluate(DIAS)
        chk(dias[0] and PARTENON in [x['id'] for x in dias[0]['pasos']], 'B: el Partenón sigue en su día', dias[0])
        filas = explorar(pg); ids = {f['id'] for f in filas}
        chk(PARTENON in ids and ACRO in ids and ids & REPETIDOS == {PARTENON}, 'B: en Explorar se ve el que el viaje usa, y ningún otro repetido', [f['n'] for f in filas if f['id'] in REPETIDOS])
        chk(en_mapa(pg, 'Partenón') == 1, 'B: y en el mapa', en_mapa(pg, 'Partenón'))
        f = ficha(pg, PARTENON)
        chk(f['inc'] == 'Se ve en la misma visita que «Acrópolis de Atenas».', 'B: su ficha dice en qué visita está', f)
        acro = next(x for x in filas if x['id'] == ACRO)
        chk(acro['sub'].startswith('45 min'), 'B: con el Partenón visitado aparte, la Acrópolis dura lo de siempre (no se cuenta dos veces)', acro)
        sug = pg.evaluate("App._early(0)")
        chk(len(sug) > 0 and ACRO not in sug and not (set(sug) & set(DENTRO)), 'B: no se sugiere sumar la Acrópolis a un viaje que ya tiene el Partenón', sug[:12])
        pg.evaluate("i => App.pickDay(i, 0)", PARTENON); pg.wait_for_timeout(400)
        chk(PARTENON not in puestos(estado(pg)), 'B (control): sacarlo del día lo saca')
        filas = explorar(pg)
        chk(PARTENON in {f['id'] for f in filas} and next(x for x in filas if x['id'] == ACRO)['sub'].startswith('2 h'), 'B: al sacarlo no desaparece de golpe (se puede volver a poner), y la Acrópolis vuelve a durar la visita completa', [f for f in filas if f['id'] in (PARTENON, ACRO)])
        sug = pg.evaluate("App._early(0)")
        chk(ACRO in sug, 'B (control): sin el Partenón en el viaje, la Acrópolis sí se sugiere', sug[:12])
        pg.evaluate("i => App.pickDay(i, 0)", PARTENON); pg.wait_for_timeout(400)
        chk(PARTENON in puestos(estado(pg)), 'B: volver a ponerlo funciona')
        pg.evaluate("i => App.pickDay(i, 0)", PARTENON); pg.wait_for_timeout(300); pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
        filas = explorar(pg)
        chk(PARTENON not in {f['id'] for f in filas}, 'B: y al volver a abrir la app, si el viaje ya no lo usa, queda uno solo')
        chk(not errs, 'B: sin errores de página', errs[:3])
        pg.context.close()

    @sec('C. Atenas, armado desde cero')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'atenas', *FECHAS, extra={'autoPrefs': {'exclude': [ERECTEION]}})
        wz_abrir(pg, 3, ms=5000)
        s, wz, dias, _d = generar(pg)
        puso = {raiz(i) for l in (wz or {}).get('puso', []) for i in l}; todo = puestos(s)
        chk(len(todo) >= 8, 'C (control): el armado corrió y puso visitas en los tres días', len(todo))
        chk(not (puso & REPETIDOS) and not (todo & REPETIDOS), 'C: el armado no pone ningún repetido', list((puso | todo) & REPETIDOS))
        chk(not dobles(todo), 'C: nunca dos lugares de la misma visita', dobles(todo))
        chk(ACRO in puso, 'C: la Acrópolis entra, aunque estuviera excluido el Erecteión (excluir una parte no saca el conjunto)', list(puso)[:20])
        v = [x['visita'] for d in dias if d for x in d['pasos'] if x['id'] == ACRO]
        chk(v == [120] or ACRO not in todo, 'C: y en su día ocupa 2 horas', v)
        if ACRO not in todo: print('     (dato) el repaso de horarios cambió la Acrópolis')
        chk(not errs, 'C: sin errores de página', errs[:3])
        pg.context.close()

    @sec('D. Atenas, con un imprescindible y un favorito de antes')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'atenas', *FECHAS, extra={'favs': [HEFESTION], 'autoPrefs': {'must': [PARTENON]}})
        filas = explorar(pg); ids = {f['id'] for f in filas}
        chk({PARTENON, HEFESTION} <= ids and next(x for x in filas if x['id'] == AGORA)['sub'].startswith('2 h'), 'D: lo que la persona había elegido se sigue viendo, y el conjunto dura la visita completa', [f for f in filas if f['id'] in (PARTENON, HEFESTION, AGORA)])
        wz_abrir(pg, 3, ms=5000)
        chk('Partenón' in pg.inner_text('#mustbtn'), 'D: el asistente recuerda el imprescindible', pg.inner_text('#mustbtn'))
        s, wz, dias, dicho = generar(pg)
        a = wz['args'][0]; puso = {raiz(i) for i in wz['puso'][0]}; todo = puestos(s)
        chk(a['must'] == [ACRO], 'D: el armado pide como imprescindible la visita que lo contiene: la Acrópolis', a['must'])
        chk(AGORA in a['favs'] and HEFESTION not in a['favs'], 'D: y como favorito, el Ágora en lugar del Hefestión', a['favs'])
        chk(ACRO in todo and PARTENON not in puso | todo, 'D: entra la Acrópolis, y el Partenón no va además', list(todo & set(GRUPOS[0])))
        chk(not dobles(todo), 'D: nunca dos lugares de la misma visita', dobles(todo))
        chk('«Partenón» se ve en la misma visita que «Acrópolis de Atenas»' in dicho, 'D: al terminar se le dice', dicho[:600])
        chk(s['autoPrefs']['must'] == [ACRO], 'D: y el imprescindible queda guardado como la Acrópolis', s['autoPrefs'].get('must'))
        chk(s['favs'] == [HEFESTION], 'D: los favoritos no se tocan', s['favs'])
        chk(not errs, 'D: sin errores de página', errs[:3])
        pg.context.close()

    @sec('E. Atenas, con una entrada para el Partenón')
    def _():
        pg, errs = mk(b, 390)
        tk = [{'id': 't1', 'placeId': PARTENON, 'date': '2027-05-19', 'time': '10:00', 'provider': 'Tiqets', 'qty': 2, 'price': 30, 'cur': '€', 'code': 'ABC1', 'holder': 'Franco'}]
        setup(pg, 'atenas', *FECHAS, tickets=tk)
        wz_abrir(pg, 3, ms=5000)
        s, wz, dias, _d = generar(pg)
        puso = {raiz(i) for i in wz['puso'][0]}; todo = puestos(s)
        chk([a['day'] for a in s['assign'] if a['id'] == PARTENON] == [1], 'E: el Partenón queda en el día de su entrada', [a for a in s['assign'] if a['id'] == PARTENON])
        chk(ACRO not in puso | todo and not dobles(todo), 'E: y la Acrópolis no se propone además (sería ir dos veces)', list((puso | todo) & set(GRUPOS[0])))
        chk(len(s['tickets']) == 1 and s['tickets'][0]['placeId'] == PARTENON, 'E: la entrada no se toca', s['tickets'])
        chk(not errs, 'E: sin errores de página', errs[:3])
        pg.context.close()

    @sec('F. Atenas, un repetido en «Lugares a excluir»')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'atenas', *FECHAS, extra={'autoPrefs': {'exclude': [ERECTEION]}})
        chk(ERECTEION not in {f['id'] for f in explorar(pg)}, 'F (control): haberlo excluido no lo trae de vuelta a Explorar')
        wz_abrir(pg, 3, ms=3000); wz_sub(pg, '#exclbtn', 'pick')
        fila = pg.evaluate("i => { const e = document.querySelector(`.mrow input[value=\"${i}\"]`); return e ? e.checked : null; }", ERECTEION)
        chk(fila is True, 'F: en «Lugares a excluir» se ve, marcado', fila)
        pg.uncheck(f'.mrow input[value="{ERECTEION}"]'); pg.wait_for_timeout(150); wz_guardar(pg)
        chk('Erecteión' not in pg.inner_text('#exclbtn'), 'F: y se puede sacar', pg.inner_text('#exclbtn'))
        chk(not errs, 'F: sin errores de página', errs[:3])
        pg.context.close()

    @sec('G. Madrid, el gemelo en un día que no se rehace')
    def _():
        pg, errs = mk(b, 390)
        G1, G2 = 'm-reina', 'wd-Q460889'
        setup(pg, 'madrid', '2027-01-19', '2027-01-21', assign=[{'uid': 'a1', 'id': G2, 'day': 0}])
        ids = {f['id'] for f in explorar(pg)}
        chk(G2 in ids and G1 not in ids, 'G: se ve el que el viaje tiene y no su gemelo: sigue habiendo un solo Reina Sofía', [i for i in (G1, G2) if i in ids])
        f = ficha(pg, G2)
        chk(f['inc'] == 'Es el mismo lugar que «Museo Reina Sofía».', 'G: su ficha dice cuál es el otro', f)
        wz_abrir(pg, 3, ms=5000)
        s, wz, dias, _d = generar(pg)
        puso = {raiz(i) for i in wz['puso'][0]}; todo = puestos(s)
        chk([a['day'] for a in s['assign'] if a['id'] == G2] == [0], 'G (control): el día que no se rehace queda como estaba', [a for a in s['assign'] if a['day'] == 0])
        chk(len(puso) >= 6 and G1 not in puso | todo and G2 not in puso, 'G: y en los otros días no aparece ninguno de los dos', [i for i in (G1, G2) if i in puso | todo])
        chk(not errs, 'G: sin errores de página', errs[:3])
        pg.context.close()

    @sec('H. Madrid, los dos nombres del Reina Sofía elegidos')
    def _():
        pg, errs = mk(b, 390)
        G1, G2 = 'm-reina', 'wd-Q460889'
        setup(pg, 'madrid', '2027-01-19', '2027-01-21', extra={'favs': [G2], 'autoPrefs': {'must': [G1]}})
        ids = {f['id'] for f in explorar(pg)}
        chk({G1, G2} <= ids, 'H (control): los dos que la persona había elegido se siguen viendo', [i for i in (G1, G2) if i in ids])
        wz_abrir(pg, 3, ms=5000)
        s, wz, dias, dicho = generar(pg)
        a = wz['args'][0]; puso = {raiz(i) for i in wz['puso'][0]}; todo = puestos(s)
        chk(a['must'] == [G1] and G2 not in a['favs'], 'H: al armado se le pide uno solo', [a['must'], a['favs']])
        chk(G1 in puso and G2 not in puso | todo, 'H: y el Reina Sofía va una sola vez', [i for i in (G1, G2) if i in puso | todo])
        chk('«Museo Nacional Centro de Arte Reina Sofía» es el mismo lugar que «Museo Reina Sofía»: va una sola vez.' in dicho, 'H: al terminar se le dice', dicho[:600])
        chk(s['favs'] == [G2] and s['autoPrefs']['must'] == [G1], 'H: lo que había elegido no se toca', [s['favs'], s['autoPrefs'].get('must')])
        chk(not errs, 'H: sin errores de página', errs[:3])
        pg.context.close()

    @sec('I. Madrid, el gemelo en «Lugares a excluir»')
    def _():
        pg, errs = mk(b, 390)
        G1, G2 = 'm-reina', 'wd-Q460889'
        setup(pg, 'madrid', '2027-01-19', '2027-01-21', extra={'autoPrefs': {'exclude': [G2]}})
        wz_abrir(pg, 3, ms=5000)
        s, wz, dias, _d = generar(pg)
        a = wz['args'][0]; puso = {raiz(i) for i in wz['puso'][0]}; todo = puestos(s)
        chk({G1, G2} <= set(a['exclude']), 'I: excluir un nombre excluye el lugar', [i for i in (G1, G2) if i in a['exclude']])
        chk(len(puso) >= 8 and not ({G1, G2} & (puso | todo)), 'I: y no aparece con el otro', [i for i in (G1, G2) if i in puso | todo])
        chk(s['autoPrefs']['exclude'] == [G2], 'I: lo que queda guardado es lo que eligió', s['autoPrefs'].get('exclude'))
        chk(not errs, 'I: sin errores de página', errs[:3])
        pg.context.close()

    @sec('J. Dos ciudades con distintos máximos')
    def _():
        # La Pinacoteca del Castello (museo) está adentro del Castillo Sforzesco (monumento). Un favorito pasa al que lo contiene si el armado lo pondría, y eso depende de los máximos
        # de SU ciudad: los de la que se está mirando no cuentan (segunda revisión independiente, 1/1/2027)
        PINACO, CASTILLO = 'wd-Q3905124', 'wd-Q23354'
        tramos = [{'id': 'L1', 'city': 'milan', 'start': '2027-05-11', 'end': '2027-05-13', 'hotel': None}, {'id': 'L2', 'city': 'florencia', 'start': '2027-05-14', 'end': '2027-05-15', 'hotel': None}]
        tren = {'type': 'tren', 'depT': '20:00', 'arrT': '22:00', 'arrDate': '2027-05-13'}
        def gustos(m): return {'fitness': 6, 'priority': 'equilibrado', 'pace': 'normal', 'interests': {'monumento': m, 'museo': 3, 'paseo': 3, 'parque': 3}}
        for que, mirada, milan, va, no in (('la ciudad que se mira pidió 0 monumentos; Milán, no', 0, 4, CASTILLO, PINACO), ('al revés: Milán pidió 0 monumentos', 4, 0, PINACO, CASTILLO)):
            pg, errs = mk(b, 390)
            setup(pg, 'florencia', '2027-05-14', '2027-05-15', extra={'trip': {'city': 'florencia', 'legs': tramos}, 'transfers': {'L1>L2': tren}, 'favs': [PINACO], 'cityPrefs': {'florencia': gustos(mirada), 'milan': gustos(milan)}})
            pg.wait_for_timeout(1200); wz_abrir(pg, 3, ms=5000)
            s, wz, dias, _d = generar(pg)
            a = wz['args'][0]; todo = puestos(s)
            chk(len(todo) >= 8 and va in a['favs'] and no not in a['favs'], f'J: {que}: se le pide al armado el que puede entrar', [len(todo), [i for i in (PINACO, CASTILLO) if i in a['favs']]])
            chk(va in todo and no not in todo, f'J: {que}: y va ese, una sola vez', [i for i in (PINACO, CASTILLO) if i in todo])
            chk(not errs, f'J: {que}: sin errores de página', errs[:3])
            pg.context.close()
    b.close()
