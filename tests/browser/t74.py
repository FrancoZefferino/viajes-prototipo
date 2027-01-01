# tiempo-maximo: 600
# v58.56 · Caminatas 5A: taxi o app de viajes como forma de moverse (definido con Franco el 26/12/2026).
# La lógica está en src/lib/optimizer.js (el modo «taxi»), src/lib/taxi.js (el precio) y src/data/taxi.js (las tarifas oficiales): tests/unit/taxi.test.mjs.
# Acá se mira lo que ve el viajero.
# A. Madrid, nivel 1 de caminata, sin elegir nada: el tramo largo va en taxi. El chip dice «~N min en taxi o app» y el rango de precio; la nota dice
#    «tiempo y precio estimados»; hay botones para ir a pie o en transporte público; la tarjeta del día dice «Taxi o app» y el día trae el aviso de
#    zonas peatonales una sola vez.
# B. El Presupuesto suma una línea «Taxi o app», en Transporte, como estimado, con el precio base; con 5 viajeros son 2 taxis. No toca el gasto de
#    entradas del día.
# C. Madrid, nivel 2: el tramo sigue en transporte público y dice cuánto sería en taxi (tiempo y precio). «Ir en taxi» lo pasa a taxi como selección
#    manual y «Traslado recomendado» lo devuelve.
# D. La pregunta «¿Cómo te vas a mover?»: en Perfil (fila y ventana), en el formulario de preferencias (sigue a la barra mientras no se toque, y sin
#    tocarla no guarda nada) y en el primer paso del asistente. Elegir «A pie y en transporte público» en el nivel 1 saca el taxi.
# E. París (todavía sin tarifa oficial leída): el tramo va en taxi, sin precio, y lo dice. El Presupuesto no suma nada.
# F. Venecia, nivel 1: no hay taxi (ni tramo, ni botón, ni aviso).
# M. Toledo (sin tarifa propia leída; el precio es la mediana de las ciudades españolas leídas): la app NO dice «tarifa oficial»: dice que es un
#    precio de referencia con las tarifas de otras ciudades del país. En Madrid (tarifa propia) dice «tarifa oficial».
# G. A 390 px y a 1280 px nada se desborda.
# Lo que marcó la revisión independiente (26/12/2026):
#  · el aviso del día dice que el precio no incluye el recargo por pedirlo por app o teléfono, y que una app de viajes puede cobrar otro precio (A, M);
#  · elegir la opción que YA está marcada también es elegir: en la ventana de Perfil, «Guardar» guarda lo que se ve; en el formulario, tocar la
#    tarjeta marcada la deja como elección expresa (D);
#  · el taxi no entra en el gasto de entradas del día que usa el asistente (B);
#  · en el mapa, el cartelito de un tramo en taxi lleva un auto, no un tren (K).
# Lo que marcó la revisión independiente del 27/12/2026 (sobre el estimado para todas las ciudades):
#  · R: en los niveles 1 y 2, la comparación «en taxi serían…» de un tramo en transporte dice de dónde sale el precio cuando no es una tarifa
#    oficial de la ciudad o del país («referencia del país» o «referencia general de Europa»); con tarifa oficial sigue mostrando el rango solo;
#  · D: en el asistente, las dos opciones de la pregunta forman un grupo con nombre (para el lector de pantalla).
# En todas: sin errores de página.
# v58.71 (láminas aprobadas por Franco): el resumen de «Movilidad» dice siempre las dos cosas y en el orden de la pantalla: «Equilibrado · Transporte» (antes, «Balanceado», y cómo te movés solo si no era el transporte público)
import sys, json, re; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:600]))
def sec(nombre):
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:240])
    return deco

MADRID = ('madrid', '2027-03-10', '2027-03-12')
PARIS = ('paris', '2027-03-10', '2027-03-12')
VENECIA = ('venecia', '2027-03-10', '2027-03-12')
TOLEDO = ('wd-Q1289106', 'wd-Q2499221')   # Monasterio de San Juan de los Reyes y Palacio de Galiana: 2,4 km en línea recta
ATENAS = ('wd-Q10288', 'wd-Q637187')      # Partenón y Museo Arqueológico Nacional: 2 km en línea recta
A = lambda uid, id, day: {'uid': uid, 'id': id, 'day': day}
UN_TRAMO = [A('a1', 'm-palacio', 0), A('a2', 'm-prado', 0)]
def nivel(f, **mas): return {'prefs': {'fitness': f, 'priority': 'equilibrado', 'pace': 'normal', 'interests': {'monumento': 4, 'museo': 3, 'paseo': 3, 'parque': 3}, **mas}}
T = "e => e ? e.textContent.replace(/\\s+/g, ' ').trim() : ''"
FILAS = """() => { const t = %s; return [...document.querySelectorAll('#timeline .legline.mv')].map(e => ({
  cls: e.className, chip: t(e.querySelector('.mvchip')), precio: t(e.querySelector('.mvchip .txp')), nota: t(e.querySelector('.mvnote')), btn: [...e.querySelectorAll('.link')].map(t),
  icono: (e.querySelector('.mvchip svg') || { outerHTML: '' }).outerHTML.length, ancho: [e.scrollWidth, e.clientWidth] })); }""" % T
def filas(pg): return pg.evaluate(FILAS)
def taxi(pg, d=0): return pg.evaluate("d => App._taxi(d)", d)
def lineas(pg): return pg.evaluate("() => App._taxiLineas()")
def estado(pg): return pg.evaluate("() => JSON.parse(localStorage.getItem('viajes-v4'))")
def dia(pg, d=0):
    pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); pg.evaluate("d => App.view(d)", d); pg.wait_for_timeout(900)
def notas_dia(pg): return pg.evaluate("() => [...document.querySelectorAll('#timeline .taxinota')].map(%s)" % T)
def tarjeta(pg): return pg.evaluate("() => { const t = %s; const c = document.querySelector('#timeline .statcard .scgrid > div'); return c ? t(c.querySelector('b')) + ' · ' + t(c.querySelector('small')) : null; }" % T)
def tocar(pg, texto):
    pg.evaluate("""x => { const b = [...document.querySelectorAll('#timeline .legline.mv .link')].find(e => e.textContent.trim() === x); if (!b) throw new Error('no está el botón ' + x); b.click(); }""", texto)
    pg.wait_for_timeout(900)
def desborde(pg): return pg.evaluate("() => ({ w: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth })")
RANGO = r'€ \d+ a \d+'

with sync_playwright() as p:
    b = browser(p)
    pg, errs = mk(b, 390)

    @sec('A')
    def _():
        setup(pg, *MADRID, assign=UN_TRAMO, extra=nivel(1)); dia(pg)
        tx, fs = taxi(pg), filas(pg)
        chk(tx is not None and len(tx) == 1 and tx[0]['modo'] == 'taxi' and not tx[0]['forzado'] and tx[0]['precio'] is not None, 'A: nivel 1 sin elegir nada: el tramo Palacio Real – Prado va en taxi y tiene precio', tx)
        pr = tx[0]['precio']
        chk(len(fs) == 1 and 'taxi' in fs[0]['cls'].split() and 'transit' in fs[0]['cls'].split(), 'A: el renglón del tramo es de taxi (con la guía de los tramos que no se caminan)', fs)
        chk(fs[0]['chip'].startswith(f"~{tx[0]['min']} min en taxi o app") and fs[0]['icono'] > 0, 'A: el chip dice «~N min en taxi o app», con su ícono, y los minutos son los del armado', [fs[0]['chip'], tx[0]['min']])
        chk(fs[0]['precio'] == f"€ {pr['lo']} a {pr['hi']}" and re.fullmatch(RANGO, fs[0]['precio']) is not None and pr['lo'] < pr['base'] < pr['hi'], 'A: el chip muestra el rango de precio («€ X a Y») y el precio base cae adentro', [fs[0]['precio'], pr])
        chk(pr['ref'] == 'ciudad' and pr['cur'] == 'EUR' and pr['veh'] == 1 and 'bocm.es' in pr['fuente'], 'A: el precio sale de la tarifa oficial de Madrid (un taxi, en euros, con su fuente)', pr)
        chk('tiempo y precio estimados' in fs[0]['nota'] and 'a pie serían' in fs[0]['nota'], 'A: la nota dice «tiempo y precio estimados» y cuánto sería a pie', fs[0]['nota'])
        chk(fs[0]['btn'] == ['Ir a pie', 'Usar transporte público'], 'A: ofrece las otras dos formas: «Ir a pie» y «Usar transporte público»', fs[0]['btn'])
        chk(tarjeta(pg) == '1 tramo · Taxi o app', 'A: la tarjeta del día dice «1 tramo · Taxi o app»', tarjeta(pg))
        n = notas_dia(pg)
        chk(len(n) == 1 and 'zonas peatonales' in n[0] and 'estimados' in n[0] and 'suplementos' in n[0], 'A: el día trae una sola vez el aviso de zonas peatonales y de que el precio es estimado, sin suplementos', n)
        chk('tarifa oficial de día' in n[0] and 'otras ciudades' not in n[0], 'A: en Madrid (tarifa propia leída) el aviso dice que el precio sale de la tarifa oficial', n)
        chk('pedido por app o teléfono' in n[0] and 'Una app de viajes puede cobrar otro precio' in n[0], 'A (revisión): el aviso dice que el precio no incluye el recargo por pedirlo por app o teléfono, y que una app de viajes puede cobrar otro precio', n)
        chk(desborde(pg)['sw'] <= desborde(pg)['w'] and fs[0]['ancho'][0] <= fs[0]['ancho'][1] + 1, 'A: a 390 px el renglón no se desborda', [desborde(pg), fs[0]['ancho']])
        chk(not errs, 'A: sin errores de página', errs[:3])

    @sec('B')
    def _():
        ls, tx = lineas(pg), taxi(pg)
        chk(len(ls) == 1 and ls[0]['day'] == 0 and ls[0]['cat'] == 'transporte' and ls[0]['status'] == 'estimado' and ls[0]['src'] == 'taxi' and ls[0]['cur'] == 'EUR' and ls[0]['qty'] == 1 and abs(ls[0]['amount'] - tx[0]['precio']['base']) < 0.005,
            'B: el Presupuesto recibe una línea del día: Transporte, estimado, con el precio base del tramo', [ls, tx])
        pg.evaluate("App.budget()"); pg.wait_for_timeout(700)
        txt = pg.evaluate("() => [...document.querySelectorAll('.bln')].map(%s)" % T)
        chk(any('Taxi o app' in x and '1 tramo del itinerario' in x for x in txt), 'B: la pantalla de Presupuesto muestra «Taxi o app · 1 tramo del itinerario»', txt)
        ayuda = pg.evaluate("() => (document.querySelector('#modal') || document.body).textContent")
        chk('los tramos en taxi de tu itinerario' in ayuda, 'B: la explicación de qué se suma nombra los tramos en taxi', ayuda[-400:])
        fila = pg.evaluate("() => { const t = %s; const e = [...document.querySelectorAll('.bln')].find(x => /Taxi o app/.test(x.textContent)); return e ? { txt: t(e), estado: t(e.querySelector('.bst')), editar: !!e.querySelector('.bledit') } : null; }" % T)
        chk(fila is not None and fila['estado'] == 'Estimado' and not fila['editar'], 'B: figura como «Estimado» y no se edita a mano (sale del itinerario)', fila)
        g = pg.evaluate("() => App._gastoEntradas(0)")
        chk(g is not None and abs(g['entradas'] - 29) < 0.01 and g['taxi'] > 0, 'B (revisión): el gasto de entradas del día (lo que mira el tope del asistente) son las dos visitas (14 + 15 €), sin el taxi', g)
        pg.evaluate("App.close && App.close()"); pg.wait_for_timeout(200)
        # cinco viajeros: dos taxis
        setup(pg, *MADRID, assign=UN_TRAMO, extra={**nivel(1), 'budget': {'people': 5, 'items': [], 'cur': 'EUR', 'amount': 0}}); dia(pg)
        ls, tx, fs = lineas(pg), taxi(pg), filas(pg)
        chk(tx[0]['precio']['veh'] == 2 and len(ls) == 1 and ls[0]['veh'] == 2 and abs(ls[0]['amount'] - 2 * tx[0]['precio']['base']) < 0.005, 'B: con 5 viajeros son 2 taxis y la línea suma el doble', [ls, tx])
        chk(fs[0]['precio'].endswith('(2 taxis)') and fs[0]['precio'].startswith(f"€ {tx[0]['precio']['lo'] * 2} a {tx[0]['precio']['hi'] * 2}"), 'B: …y el tramo muestra el rango de los dos taxis', fs[0]['precio'])
        chk(not errs, 'B: sin errores de página', errs[:3])

    @sec('C')
    def _():
        setup(pg, *MADRID, assign=UN_TRAMO, extra=nivel(2)); dia(pg)
        tx, fs = taxi(pg), filas(pg)
        chk(len(tx) == 1 and tx[0]['modo'] == 'transit', 'C: nivel 2 sin elegir: el tramo sigue en transporte público', tx)
        pr = tx[0]['precio']
        chk(re.search(r'en taxi serían ~\d+ min \(' + RANGO + r'\)', fs[0]['nota']) is not None and f"(€ {pr['lo']} a {pr['hi']})" in fs[0]['nota'], 'C: la nota dice cuánto sería en taxi: tiempo y precio estimados', fs[0]['nota'])
        chk(fs[0]['btn'] == ['Ir a pie', 'Ir en taxi'] and not lineas(pg) and not notas_dia(pg), 'C: ofrece «Ir a pie» e «Ir en taxi»; sin taxi elegido no suma al Presupuesto ni hay aviso de taxi', [fs[0]['btn'], lineas(pg), notas_dia(pg)])
        chk(tarjeta(pg) == '1 tramo · Transporte', 'C: la tarjeta del día dice «Transporte»', tarjeta(pg))
        tocar(pg, 'Ir en taxi')
        tx, fs = taxi(pg), filas(pg)
        chk(tx[0]['modo'] == 'taxi' and tx[0]['forzado'] and 'selección manual' in fs[0]['nota'] and fs[0]['btn'] == ['Ir a pie', 'Usar transporte público', 'Traslado recomendado'], 'C: «Ir en taxi» lo pasa a taxi como selección manual, y aparece «Traslado recomendado»', [tx, fs])
        chk(len(lineas(pg)) == 1 and len(notas_dia(pg)) == 1 and tarjeta(pg) == '1 tramo · Taxi o app', 'C: …ahora suma al Presupuesto, aparece el aviso y la tarjeta dice «Taxi o app»', [lineas(pg), tarjeta(pg)])
        tocar(pg, 'Usar transporte público')
        chk(taxi(pg)[0]['modo'] == 'transit' and taxi(pg)[0]['forzado'], 'C: «Usar transporte público» lo fija en transporte', taxi(pg))
        tocar(pg, 'Traslado recomendado')
        chk(taxi(pg)[0]['modo'] == 'transit' and not taxi(pg)[0]['forzado'] and not estado(pg)['legPrefs'], 'C: «Traslado recomendado» lo devuelve a lo automático y no queda nada guardado', [taxi(pg), estado(pg)['legPrefs']])
        chk(not errs, 'C: sin errores de página', errs[:3])

    @sec('D')
    def _():
        # (revisión) la opción que ya está marcada también se puede elegir
        setup(pg, *MADRID, assign=UN_TRAMO, extra=nivel(1))
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(500); pg.evaluate("App.editPref('move')"); pg.wait_for_timeout(400)
        pg.evaluate("App.savePref()"); pg.wait_for_timeout(900)
        chk(estado(pg)['prefs'].get('move') == 'taxi', 'D (revisión): en la ventana de Perfil, «Guardar» sin tocar nada guarda la opción que se ve (es una elección expresa)', estado(pg)['prefs'])
        setup(pg, *MADRID, assign=UN_TRAMO, extra=nivel(1))
        pg.evaluate("App.editTripPrefs()"); pg.wait_for_timeout(500)
        f = pg.evaluate("""() => { const b = document.querySelector('#pf_movebox'), v = () => (b.querySelector('input:checked') || {}).value; const antes = [v(), b.dataset.auto];
          b.querySelector('input[value=taxi]').click();
          const r = document.querySelector('#pf_fit'); r.value = 4; r.dispatchEvent(new Event('input', { bubbles: true })); return { antes, despues: [v(), b.dataset.auto] }; }""")
        chk(f == {'antes': ['taxi', '1'], 'despues': ['taxi', '']}, 'D (revisión): en el formulario, tocar la tarjeta que ya está marcada la deja como elección expresa: la barra ya no la cambia', f)
        pg.evaluate("App.savePrefs()"); pg.wait_for_timeout(900)
        e = estado(pg)['cityPrefs'].get('madrid') or {}
        chk(e.get('move') == 'taxi' and e.get('fitness') == 4, 'D (revisión): …y se guarda («Taxi o app» con nivel 4)', estado(pg)['cityPrefs'])
        dia(pg)
        chk(taxi(pg)[0]['modo'] == 'taxi', 'D (revisión): …con lo que el tramo va en taxi aunque el nivel sea 4', taxi(pg))
        # Perfil, nivel 1, sin elegir
        setup(pg, *MADRID, assign=UN_TRAMO, extra=nivel(1))
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(500)
        fila = pg.evaluate("() => { const t = %s; const e = [...document.querySelectorAll('#pbody .prow')].find(x => /Cómo te vas a mover/.test(x.textContent)); return e ? t(e) : null; }" % T)
        chk(fila is not None and 'Taxi o app' in fila, 'D: Perfil muestra la fila «¿Cómo te vas a mover?» y, en el nivel 1 sin elegir, dice «Taxi o app»', fila)
        chk('move' not in estado(pg)['prefs'], 'D: …sin que haya nada guardado (es lo automático)', estado(pg)['prefs'])
        pg.evaluate("App.editPref('move')"); pg.wait_for_timeout(400)
        m = pg.evaluate("() => { const t = %s; const b = document.querySelector('#pf_movebox'); return b ? { auto: b.dataset.auto, ops: [...b.querySelectorAll('.tile-r')].map(t), marcada: (b.querySelector('input:checked') || {}).value, titulo: t(document.querySelector('#modal h2')) } : null; }" % T)
        # v58.57 (Caminatas 5C): la pregunta suma una tercera opción, «Auto propio o alquilado» (tests/browser/t75.py); las dos primeras no cambian
        chk(m is not None and m['titulo'] == '¿Cómo te vas a mover?' and len(m['ops']) == 3 and m['ops'][0].startswith('A pie y en transporte público') and m['ops'][1].startswith('Taxi o app') and 'Los tramos largos, en taxi o app' in m['ops'][1] and m['ops'][2].startswith('Auto propio o alquilado') and m['marcada'] == 'taxi',
            'D: la ventana tiene las opciones con su subtítulo (desde la v58.57 son tres) y marca «Taxi o app»', m)
        pg.evaluate("() => { document.querySelector('#pf_movebox input[value=publico]').click(); App.savePref(); }"); pg.wait_for_timeout(900)
        chk(estado(pg)['prefs'].get('move') == 'publico', 'D: al elegir «A pie y en transporte público» y guardar queda guardado', estado(pg)['prefs'])
        dia(pg)
        chk(taxi(pg)[0]['modo'] == 'transit' and not lineas(pg), 'D: …y el tramo del nivel 1 pasa a transporte público (la elección expresa prevalece)', taxi(pg))
        # formulario completo: sin tocar la pregunta, sigue a la barra y no guarda nada
        setup(pg, *MADRID, assign=UN_TRAMO, extra=nivel(6))
        pg.evaluate("App.editTripPrefs()"); pg.wait_for_timeout(500)
        f = pg.evaluate("""() => { const b = document.querySelector('#pf_movebox'), v = () => (b.querySelector('input:checked') || {}).value; const antes = v();
          const r = document.querySelector('#pf_fit'); r.value = 1; r.dispatchEvent(new Event('input', { bubbles: true })); const en1 = v();
          r.value = 4; r.dispatchEvent(new Event('input', { bubbles: true })); return { antes, en1, en4: v(), auto: b.dataset.auto }; }""")
        chk(f == {'antes': 'publico', 'en1': 'taxi', 'en4': 'publico', 'auto': '1'}, 'D: en el formulario, mientras no se toque, la pregunta sigue a la barra de caminata (nivel 1 → taxi)', f)
        pg.evaluate("() => { const r = document.querySelector('#pf_fit'); r.value = 1; r.dispatchEvent(new Event('input', { bubbles: true })); App.savePrefs(); }"); pg.wait_for_timeout(900)
        e = estado(pg)['cityPrefs'].get('madrid') or {}   # el formulario se abre en la pestaña de la ciudad: lo que se cambia vale para Madrid
        chk(e.get('fitness') == 1 and 'move' not in e, 'D: guardar sin tocarla no escribe nada: queda en automático', estado(pg)['cityPrefs'])
        dia(pg)
        chk(taxi(pg)[0]['modo'] == 'taxi', 'D: …y con el nivel 1 el tramo va en taxi', taxi(pg))
        # formulario: al tocarla, queda guardada y ya no sigue a la barra
        pg.evaluate("App.editTripPrefs()"); pg.wait_for_timeout(500)
        f = pg.evaluate("""() => { const b = document.querySelector('#pf_movebox'); b.querySelector('input[value=publico]').click();
          const r = document.querySelector('#pf_fit'); r.value = 1; r.dispatchEvent(new Event('input', { bubbles: true })); return { marcada: (b.querySelector('input:checked') || {}).value, auto: b.dataset.auto }; }""")
        chk(f == {'marcada': 'publico', 'auto': ''}, 'D: después de tocarla, la barra ya no la cambia', f)
        pg.evaluate("App.savePrefs()"); pg.wait_for_timeout(900)
        chk((estado(pg)['cityPrefs'].get('madrid') or {}).get('move') == 'publico', 'D: …y se guarda lo elegido (para Madrid)', estado(pg)['cityPrefs'])
        # asistente, paso 1
        # La pregunta va dentro del desplegable «Movilidad»: como tarjeta aparte, el paso 1 dejaba de entrar en un teléfono (había que deslizar 281 px
        # y el diseño de la v58.49 admite 80: t66 I1). Plegado, el renglón dice «Taxi o app» cuando esa es la forma de moverse.
        wz_abrir(pg, 1)
        WZ = """() => { const t = %s; const d = document.querySelector('.wzmov'), b = document.querySelector('.wzmov #pf_movebox'); return d && b ? { tarjeta: !!document.querySelector('.wzmove'), abierta: d.open,
          titulo: t(b.querySelector('.wzmvh')), ops: [...b.querySelectorAll('.wzopt')].map(t), marcada: (b.querySelector('input[name=pf_move]:checked') || {}).value, auto: b.dataset.auto, resumen: t(d.querySelector('summary')) } : null; }""" % T
        w = pg.evaluate(WZ)
        chk(w == {'tarjeta': False, 'abierta': False, 'titulo': '¿Cómo te vas a mover?', 'ops': ['A pie y en transporte público Los tramos largos, en metro, tranvía u ómnibus', 'Taxi o app Los tramos largos, en taxi o app', 'Auto propio o alquilado Los tramos largos, en auto'],   # v58.57: la tercera
                  'marcada': 'publico', 'auto': '', 'resumen': 'Movilidad Equilibrado · Transporte'}, 'D: el primer paso del asistente trae la pregunta dentro de «Movilidad» (plegada), con lo guardado', w)
        g = pg.evaluate("() => { const t = %s; const b = document.querySelector('.wzmov #pf_movebox'); const l = b && document.getElementById(b.getAttribute('aria-labelledby') || '-'); return b ? { role: b.getAttribute('role'), nombre: t(l) } : null; }" % T)
        chk(g == {'role': 'radiogroup', 'nombre': '¿Cómo te vas a mover?'}, 'D (revisión): en el asistente, las dos opciones de la pregunta forman un grupo con nombre para el lector de pantalla', g)
        pg.click('.wzmov summary'); pg.wait_for_timeout(150)
        pg.check('.wzmov input[name=pf_move][value=taxi]'); pg.wait_for_timeout(150)
        w = pg.evaluate(WZ)
        chk(w is not None and w['marcada'] == 'taxi' and w['resumen'] == 'Movilidad Equilibrado · Taxi o app', 'D: al elegir «Taxi o app» en el asistente, el renglón de «Movilidad» lo dice', w)
        wz_seguir(pg)
        chk((estado(pg)['cityPrefs'].get('madrid') or {}).get('move') == 'taxi', 'D: …y «Continuar» lo guarda', estado(pg)['cityPrefs'])
        # asistente sin nada elegido: la pregunta sigue a la barra, el renglón lo va diciendo y «Continuar» no escribe nada
        setup(pg, *MADRID, assign=UN_TRAMO, extra={**nivel(6), 'prefsDone': True}); wz_abrir(pg, 1)
        a = pg.evaluate("""() => { const t = %s; const b = document.querySelector('.wzmov #pf_movebox'); if (!b) return null; const v = () => [(b.querySelector('input:checked') || {}).value, t(document.querySelector('.wzmov summary'))]; const antes = v();
          const r = document.querySelector('#pf_fit'); r.value = 1; r.dispatchEvent(new Event('input', { bubbles: true })); return { antes, en1: v(), auto: b.dataset.auto }; }""" % T)
        chk(a == {'antes': ['publico', 'Movilidad Equilibrado · Transporte'], 'en1': ['taxi', 'Movilidad Equilibrado · Taxi o app'], 'auto': '1'}, 'D: en el asistente, sin tocarla, sigue a la barra (nivel 1 → «Taxi o app» a la vista en el renglón)', a)
        wz_seguir(pg)
        e = estado(pg)['prefs']
        chk(e.get('fitness') == 1 and 'move' not in e, 'D: …y «Continuar» no guarda nada elegido: queda en automático', e)
        chk(not errs, 'D: sin errores de página', errs[:3])

    @sec('E')
    def _():
        # París no tiene tarifa propia leída. Hasta el pedido de Franco del 26/12/2026 («Podes hacer un promedio y dejar los 29 países sin tarifas con algo
        # estimado?») quedaba sin precio; ahora usa la referencia de su país, que en Francia sale de la única ciudad leída (Lyon).
        setup(pg, *PARIS, assign=[A('a1', 'arco', 0), A('a2', 'louvre', 0)], extra=nivel(1)); dia(pg)
        tx, fs = taxi(pg), filas(pg)
        pr = tx[0]['precio'] if len(tx) == 1 else None
        chk(pr is not None and tx[0]['modo'] == 'taxi' and pr['ref'] == 'mediana' and pr.get('n') == 1 and pr['cur'] == 'EUR' and pr['fuente'] is None, 'E: París, nivel 1: el tramo va en taxi y el precio es la referencia del país, que sale de una sola ciudad (Lyon)', tx)
        chk(fs[0]['chip'].startswith(f"~{tx[0]['min']} min en taxi o app") and re.fullmatch(RANGO, fs[0]['precio']) is not None and 'precio de referencia del país' in fs[0]['nota'] and 'tiempo y precio estimados' in fs[0]['nota'], 'E: el tramo muestra el rango y dice que es un precio de referencia del país', fs[0])
        n = notas_dia(pg)
        chk(len(n) == 1 and 'zonas peatonales' in n[0] and 'tarifa oficial de día' not in n[0] and 'no tenemos la tarifa oficial de esta ciudad' in n[0] and 'la tarifa oficial de taxi de otra ciudad del país' in n[0] and 'otras ciudades' not in n[0] and 'suplementos' in n[0],
            'E: el aviso del día dice que la referencia sale de la tarifa oficial de otra ciudad del país (una sola), no de «otras ciudades»', n)
        chk(len(lineas(pg)) == 1 and lineas(pg)[0]['status'] == 'estimado' and lineas(pg)[0]['cur'] == 'EUR', 'E: el Presupuesto lo suma como estimado', lineas(pg))
        chk(not errs, 'E: sin errores de página', errs[:3])

    @sec('N')
    def _():
        # De Grecia no hay ninguna tarifa leída en la fuente oficial: usa la referencia general de Europa (el valor del medio de las tarifas oficiales
        # leídas, en euros). Es un dato flojo y la pantalla lo tiene que decir.
        setup(pg, 'atenas', '2027-03-10', '2027-03-12', assign=[A('a1', ATENAS[0], 0), A('a2', ATENAS[1], 0)], extra=nivel(1)); dia(pg)
        tx, fs = taxi(pg), filas(pg)
        pr = tx[0]['precio'] if len(tx) == 1 else None
        chk(pr is not None and tx[0]['modo'] == 'taxi' and pr['ref'] == 'general' and pr['cur'] == 'EUR' and pr['fuente'] is None and pr['lo'] <= pr['base'] <= pr['hi'], 'N: Atenas, nivel 1: el tramo va en taxi y el precio es la referencia general, en euros', tx)
        chk(re.fullmatch(RANGO, fs[0]['precio']) is not None and 'referencia general de Europa' in fs[0]['nota'] and 'tiempo y precio estimados' in fs[0]['nota'] and 'del país' not in fs[0]['nota'], 'N: el tramo muestra el rango y dice «referencia general de Europa»', fs[0])
        chk(fs[0]['ancho'][0] <= fs[0]['ancho'][1] + 1 and desborde(pg)['sw'] <= desborde(pg)['w'], 'N: el renglón entra en el ancho de la pantalla', [fs[0]['ancho'], desborde(pg)])
        n = notas_dia(pg)
        chk(len(n) == 1 and 'zonas peatonales' in n[0] and 'tarifa oficial de día' not in n[0] and 'ni de su país' in n[0] and 'referencia general' in n[0] and 'otras ciudades de Europa' in n[0] and 'puede quedar lejos del precio real' in n[0] and 'Una app de viajes puede cobrar otro precio' in n[0],
            'N: el aviso del día dice que es una referencia general de Europa y que puede quedar lejos del precio real', n)
        l = lineas(pg)
        chk(len(l) == 1 and l[0]['status'] == 'estimado' and l[0]['cur'] == 'EUR' and pr is not None and abs(l[0]['amount'] - pr['base']) < 0.01, 'N: el Presupuesto suma la base, en euros y como estimado', l)
        chk(not errs, 'N: sin errores de página', errs[:3])

    @sec('F')
    def _():
        setup(pg, *VENECIA, assign=[A('a1', 'v-marcos', 0), A('a2', 'v-rialto', 0)], extra=nivel(1, move='taxi')); dia(pg)
        tx, fs = taxi(pg), filas(pg)
        chk(len(tx) == 1 and tx[0]['modo'] == 'transit' and tx[0]['precio'] is None, 'F: Venecia, nivel 1 y «Taxi o app» elegido: el tramo va en transporte, sin taxi', tx)
        chk('Ir en taxi' not in fs[0]['btn'] and 'en taxi' not in fs[0]['nota'] and not notas_dia(pg) and not lineas(pg), 'F: no hay botón «Ir en taxi», ni alternativa en taxi, ni aviso, ni línea de presupuesto', [fs[0], notas_dia(pg)])
        chk(not errs, 'F: sin errores de página', errs[:3])
    @sec('M')
    def _():
        setup(pg, 'toledo', '2027-03-10', '2027-03-12', assign=[A('a1', TOLEDO[0], 0), A('a2', TOLEDO[1], 0)], extra=nivel(1)); dia(pg)
        tx, fs = taxi(pg), filas(pg)
        chk(len(tx) == 1 and tx[0]['modo'] == 'taxi' and tx[0]['precio'] is not None and tx[0]['precio']['ref'] == 'mediana' and tx[0]['precio']['fuente'] is None, 'M: Toledo: el tramo va en taxi y el precio sale de la mediana del país (sin fuente propia)', tx)
        chk(re.fullmatch(RANGO, fs[0]['precio']) is not None and 'precio de referencia del país' in fs[0]['nota'] and 'tiempo y precio estimados' in fs[0]['nota'], 'M: el tramo muestra el rango y dice que es un precio de referencia del país', fs[0])
        n = notas_dia(pg)
        chk(len(n) == 1 and 'tarifa oficial de día' not in n[0] and 'no tenemos la tarifa oficial de esta ciudad' in n[0] and 'otras ciudades del país' in n[0] and 'suplementos' in n[0] and 'pedido por app o teléfono' in n[0], 'M: el aviso del día NO dice «tarifa oficial»: dice que es una referencia con las tarifas de otras ciudades del país', n)
        chk(len(lineas(pg)) == 1 and lineas(pg)[0]['status'] == 'estimado', 'M: el Presupuesto lo suma como estimado', lineas(pg))
        chk(not errs, 'M: sin errores de página', errs[:3])
    @sec('R')
    def _():
        # Revisión independiente del 27/12/2026: en los niveles 1 y 2, un tramo en transporte público dice cuánto sería en taxi. Donde el precio no sale
        # de la tarifa oficial de la ciudad o del país, esa comparación también tiene que decir de dónde sale: mostraba el rango solo, igual que en
        # Madrid, y como el día no tiene ningún tramo en taxi tampoco trae el aviso que lo explica.
        casos = (('atenas', [A('a1', ATENAS[0], 0), A('a2', ATENAS[1], 0)], 'general', 'referencia general de Europa', 'del país'),
                 ('toledo', [A('a1', TOLEDO[0], 0), A('a2', TOLEDO[1], 0)], 'mediana', 'referencia del país', 'de Europa'),
                 ('paris', [A('a1', 'arco', 0), A('a2', 'louvre', 0)], 'mediana', 'referencia del país', 'de Europa'))
        for cid, asg, ref, dice, no_dice in casos:
            setup(pg, cid, '2027-03-10', '2027-03-12', assign=asg, extra=nivel(2)); dia(pg)
            tx, fs = taxi(pg), filas(pg)
            pr = tx[0]['precio'] if len(tx) == 1 else None
            chk(pr is not None and tx[0]['modo'] == 'transit' and pr['ref'] == ref, f'R: {cid}, nivel 2 sin elegir: el tramo va en transporte público y el precio del taxi sería una referencia ({ref})', tx)
            nota = fs[0]['nota'] if fs else ''
            chk(pr is not None and re.search(r'en taxi serían ~\d+ min \(', nota) is not None and f"(€ {pr['lo']} a {pr['hi']}, {dice})" in nota and no_dice not in nota,
                f'R: {cid}: la comparación «en taxi serían…» dice de dónde sale el precio: «{dice}»', nota)
            m = desborde(pg)
            chk(bool(fs) and fs[0]['ancho'][0] <= fs[0]['ancho'][1] + 1 and m['sw'] <= m['w'], f'R: {cid}: el renglón entra en el ancho de la pantalla', [fs[0]['ancho'] if fs else None, m])
            chk(not lineas(pg) and not notas_dia(pg), f'R: {cid}: sin ningún tramo en taxi, no suma al Presupuesto ni hay aviso de taxi', [lineas(pg), notas_dia(pg)])
        # con tarifa oficial (Madrid) la comparación sigue como estaba: el rango solo
        setup(pg, *MADRID, assign=UN_TRAMO, extra=nivel(2)); dia(pg)
        fs = filas(pg)
        nota = fs[0]['nota'] if fs else ''
        chk(re.search(r'en taxi serían ~\d+ min \(' + RANGO + r'\)', nota) is not None and 'referencia' not in nota, 'R: Madrid (tarifa oficial): la comparación muestra el rango solo, sin «referencia»', nota)
        chk(not errs, 'R: sin errores de página', errs[:3])

    @sec('K')
    def _():
        setup(pg, *MADRID, assign=UN_TRAMO, extra=nivel(1)); dia(pg)
        pg.evaluate("App.tab('map')"); pg.wait_for_selector('.tr-mk', timeout=15000); pg.wait_for_timeout(500)
        k = pg.evaluate("() => [...document.querySelectorAll('.tr-mk')].map(e => ({ cls: e.className, title: e.title, txt: e.textContent.trim(), auto: !!e.querySelector('svg.lucide-car, svg[data-ic=car]'), svg: (e.querySelector('svg') || { outerHTML: '' }).outerHTML.slice(0, 160) }))")
        tx = taxi(pg)
        chk(len(k) == 1 and 'taxi' in k[0]['cls'].split() and k[0]['title'] == f"En taxi o app: ~{tx[0]['min']} min (estimado)" and k[0]['txt'] == f"{tx[0]['min']}′", 'K (revisión): en el mapa, el cartelito del tramo dice «En taxi o app» y sus minutos', k)
        setup(pg, *MADRID, assign=UN_TRAMO, extra=nivel(2)); dia(pg)
        pg.evaluate("App.tab('map')"); pg.wait_for_selector('.tr-mk', timeout=15000); pg.wait_for_timeout(500)
        k2 = pg.evaluate("() => [...document.querySelectorAll('.tr-mk')].map(e => ({ cls: e.className, svg: (e.querySelector('svg') || { outerHTML: '' }).outerHTML.slice(0, 160) }))")
        chk(len(k2) == 1 and 'taxi' not in k2[0]['cls'].split() and k and k[0]['svg'] != k2[0]['svg'], 'K (revisión): …con un dibujo distinto del de un tramo en transporte público (un auto, no un tren)', [k and k[0]['svg'], k2])
        chk(not errs, 'K: sin errores de página', errs[:3])
    pg.context.close()

    pg, errs = mk(b, 1280, 800, False)
    @sec('G')
    def _():
        setup(pg, *MADRID, assign=UN_TRAMO, extra=nivel(1)); dia(pg)
        fs, m = filas(pg), desborde(pg)
        chk(len(fs) == 1 and 'taxi' in fs[0]['cls'].split() and re.fullmatch(RANGO, fs[0]['precio']) is not None and fs[0]['ancho'][0] <= fs[0]['ancho'][1] + 1 and m['sw'] <= m['w'], 'G: a 1280 px el tramo en taxi se ve entero y nada se desborda', [fs, m])
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(400); pg.evaluate("App.editPref('move')"); pg.wait_for_timeout(400)
        t = pg.evaluate("() => [...document.querySelectorAll('#pf_movebox .tile-r')].map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.width), e.scrollWidth <= e.clientWidth + 1]; })")
        # v58.57: son tres tarjetas (se sumó el auto)
        chk(len(t) == 3 and abs(t[0][0] - t[1][0]) <= 2 and abs(t[1][0] - t[2][0]) <= 2 and all(x[1] for x in t), 'G: las tarjetas de la pregunta (tres desde la v58.57) tienen el mismo ancho y su texto entra', t)
        chk(not errs, 'G: sin errores de página', errs[:3])
    pg.context.close()
    b.close()
