# tiempo-maximo: 600
# v58.57 · Caminatas 5C: auto propio o alquilado como forma de moverse (definido con Franco el 27/12/2026).
# La lógica está en src/lib/optimizer.js (el modo «auto»), src/lib/auto.js (dónde entra el auto y los avisos) y src/data/auto.js (las ciudades donde
# el auto del visitante no entra, con su fuente oficial): tests/unit/auto.test.mjs. Acá se mira lo que ve el viajero.
# A. Madrid, nivel 2, con «Auto propio o alquilado»: el tramo largo va en auto. El chip dice «~N min en auto», sin precio; la nota dice «tiempo
#    estimado» y cuánto sería a pie; ofrece ir a pie, en transporte público o en taxi; la tarjeta del día dice «Auto» y el día trae una sola vez el
#    aviso del auto (tiempo estimado, 10 min para estacionar, zonas de acceso restringido, gastos fuera del presupuesto). No hay aviso de taxi.
# B. El Presupuesto no suma ninguna línea por el auto y dice que el alquiler, el combustible, el estacionamiento y los peajes no están incluidos.
#    Sin tramos en auto, esa nota no aparece.
# C. A mano: «Ir a pie», «Ir en taxi», «Ir en auto» y «Traslado recomendado». A quien no viaja en auto no se le ofrece «Ir en auto».
# D. La pregunta «¿Cómo te vas a mover?» tiene tres opciones en Perfil y en el asistente; elegir el auto se guarda y el renglón de «Movilidad» lo dice.
# E. Hallstatt y Venecia con auto elegido: ningún tramo en auto, sin botón «Ir en auto», y un aviso que dice que el auto del visitante no entra.
# F. París con auto: la excursión a Versalles va en auto (sin auto, en tren) y no se cambia a mano.
# K. En el mapa, el cartelito de un tramo en auto dice «En auto» y lleva un dibujo distinto del taxi y del transporte.
# G. A 390 px y a 1280 px nada se desborda y las tres tarjetas de la pregunta entran.
# En todas: sin errores de página.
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
HALLSTATT = ('hallstatt', '2027-03-10', '2027-03-12')
H_PAR = ('wd-Q14546973', 'wd-Q14912597')   # Katholische Pfarrkirche y Schloss Grub: 1,2 km en línea recta
A = lambda uid, id, day: {'uid': uid, 'id': id, 'day': day}
UN_TRAMO = [A('a1', 'm-palacio', 0), A('a2', 'm-prado', 0)]   # 1,9 km en línea recta
def nivel(f, **mas): return {'prefs': {'fitness': f, 'priority': 'equilibrado', 'pace': 'normal', 'interests': {'monumento': 4, 'museo': 3, 'paseo': 3, 'parque': 3}, **mas}}
T = "e => e ? e.textContent.replace(/\\s+/g, ' ').trim() : ''"
FILAS = """() => { const t = %s; return [...document.querySelectorAll('#timeline .legline.mv')].map(e => ({
  cls: e.className, chip: t(e.querySelector('.mvchip')), precio: t(e.querySelector('.mvchip .txp')), nota: t(e.querySelector('.mvnote')), btn: [...e.querySelectorAll('.link')].map(t), txt: t(e),
  icono: (e.querySelector('.mvchip svg') || { outerHTML: '' }).outerHTML, ancho: [e.scrollWidth, e.clientWidth] })); }""" % T
def filas(pg): return pg.evaluate(FILAS)
def tramos(pg, d=0): return pg.evaluate("d => App._taxi(d)", d)
def lineas(pg): return pg.evaluate("() => App._taxiLineas()")
def estado(pg): return pg.evaluate("() => JSON.parse(localStorage.getItem('viajes-v4'))")
def dia(pg, d=0):
    pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); pg.evaluate("d => App.view(d)", d); pg.wait_for_timeout(900)
def notas(pg, sel): return pg.evaluate("s => [...document.querySelectorAll('#timeline ' + s)].map(%s)" % T, sel)
def tarjeta(pg): return pg.evaluate("() => { const t = %s; const c = document.querySelector('#timeline .statcard .scgrid > div'); return c ? t(c.querySelector('b')) + ' · ' + t(c.querySelector('small')) : null; }" % T)
def tocar(pg, texto):
    pg.evaluate("""x => { const b = [...document.querySelectorAll('#timeline .legline.mv .link')].find(e => e.textContent.trim() === x); if (!b) throw new Error('no está el botón ' + x); b.click(); }""", texto)
    pg.wait_for_timeout(900)
def desborde(pg): return pg.evaluate("() => ({ w: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth })")

with sync_playwright() as p:
    b = browser(p)
    pg, errs = mk(b, 390)

    @sec('A')
    def _():
        setup(pg, *MADRID, assign=UN_TRAMO, extra=nivel(2, move='auto')); dia(pg)
        tx, fs = tramos(pg), filas(pg)
        chk(tx is not None and len(tx) == 1 and tx[0]['modo'] == 'auto' and not tx[0]['forzado'], 'A: con «Auto propio o alquilado», el tramo Palacio Real – Prado va en auto', tx)
        chk(len(fs) == 1 and 'auto' in fs[0]['cls'].split() and 'transit' in fs[0]['cls'].split() and 'taxi' not in fs[0]['cls'].split(), 'A: el renglón del tramo es de auto (con la guía de los tramos que no se caminan)', fs)
        chk(fs[0]['chip'] == f"~{tx[0]['min']} min en auto" and len(fs[0]['icono']) > 0, 'A: el chip dice «~N min en auto», con su ícono, y los minutos son los del armado', [fs[0]['chip'], tx[0]['min']])
        chk(fs[0]['precio'] == '' and '€' not in fs[0]['txt'], 'A: el tramo en auto no muestra ningún precio', fs[0]['txt'])
        chk('tiempo estimado' in fs[0]['nota'] and 'a pie serían' in fs[0]['nota'] and 'precio' not in fs[0]['nota'], 'A: la nota dice «tiempo estimado» y cuánto sería a pie', fs[0]['nota'])
        chk(fs[0]['btn'] == ['Ir a pie', 'Usar transporte público', 'Ir en taxi'], 'A: ofrece las otras tres formas: a pie, transporte público y taxi', fs[0]['btn'])
        chk(tarjeta(pg) == '1 tramo · Auto', 'A: la tarjeta del día dice «1 tramo · Auto»', tarjeta(pg))
        n = notas(pg, '.autonota')
        chk(len(n) == 1 and 'estimado' in n[0] and '10 min' in n[0] and 'estacionar' in n[0], 'A: el día trae una sola vez el aviso del auto: tiempo estimado y 10 min por tramo para estacionar', n)
        chk(len(n) == 1 and 'acceso restringido' in n[0] and 'no está contada' in n[0] and 'no están en tu presupuesto' in n[0], 'A: …que en zonas de acceso restringido la caminata desde el auto no está contada, y que sus gastos no están en el presupuesto', n)
        chk(not notas(pg, '.taxinota') and not notas(pg, '.sinauto'), 'A: no hay aviso de taxi ni de «el auto no entra»', [notas(pg, '.taxinota'), notas(pg, '.sinauto')])
        chk(desborde(pg)['sw'] <= desborde(pg)['w'] and fs[0]['ancho'][0] <= fs[0]['ancho'][1] + 1, 'A: a 390 px el renglón no se desborda', [desborde(pg), fs[0]['ancho']])
        chk(not errs, 'A: sin errores de página', errs[:3])

    @sec('B')
    def _():
        chk(lineas(pg) == [], 'B: el Presupuesto no recibe ninguna línea por los tramos en auto', lineas(pg))
        pg.evaluate("App.budget()"); pg.wait_for_timeout(700)
        txt = pg.evaluate("() => (document.querySelector('#modal') || document.body).textContent.replace(/\\s+/g, ' ')")
        nota = pg.evaluate("() => { const e = document.querySelector('.bauto'); return e ? e.textContent.replace(/\\s+/g, ' ').trim() : null; }")
        chk(nota is not None and 'tramos en auto' in nota and 'el alquiler, el combustible, el estacionamiento y los peajes no están incluidos' in nota, 'B: el Presupuesto dice que el alquiler, el combustible, el estacionamiento y los peajes no están incluidos', nota)
        chk(re.search(r'gratis|sin costo', txt, re.I) is None and 'Taxi o app' not in txt, 'B: no lo muestra como gratis ni suma una línea de taxi', txt[-300:])
        m = pg.evaluate("() => { const e = document.querySelector('.bauto'); return e ? [e.scrollWidth, e.clientWidth] : null; }")
        chk(m is not None and m[0] <= m[1] + 1 and desborde(pg)['sw'] <= desborde(pg)['w'], 'B: la nota entra en el ancho de la pantalla', [m, desborde(pg)])
        pg.evaluate("App.close && App.close()"); pg.wait_for_timeout(200)
        setup(pg, *MADRID, assign=UN_TRAMO, extra=nivel(2)); dia(pg)
        pg.evaluate("App.budget()"); pg.wait_for_timeout(700)
        chk(pg.evaluate("() => !document.querySelector('.bauto')"), 'B: sin tramos en auto, la nota no aparece', None)
        pg.evaluate("App.close && App.close()"); pg.wait_for_timeout(200)
        chk(not errs, 'B: sin errores de página', errs[:3])

    @sec('C')
    def _():
        setup(pg, *MADRID, assign=UN_TRAMO, extra=nivel(2, move='auto')); dia(pg)
        tocar(pg, 'Ir a pie')
        tx, fs = tramos(pg), filas(pg)
        chk(tx[0]['modo'] == 'walk' and tx[0]['forzado'] and 'selección manual' in fs[0]['nota'] and fs[0]['btn'] == ['Usar transporte público', 'Ir en taxi', 'Ir en auto', 'Traslado recomendado'], 'C: «Ir a pie» lo fija a pie y ofrece volver al auto con «Ir en auto»', [tx, fs[0]['btn']])
        chk(not notas(pg, '.autonota'), 'C: sin tramos en auto, el aviso del auto se va', notas(pg, '.autonota'))
        tocar(pg, 'Ir en taxi')
        tx, fs = tramos(pg), filas(pg)
        chk(tx[0]['modo'] == 'taxi' and tx[0]['forzado'] and fs[0]['btn'] == ['Ir a pie', 'Usar transporte público', 'Ir en auto', 'Traslado recomendado'] and len(lineas(pg)) == 1 and tarjeta(pg) == '1 tramo · Taxi o app', 'C: «Ir en taxi» lo pasa a taxi (ese sí suma al Presupuesto)', [tx, fs[0]['btn'], lineas(pg), tarjeta(pg)])
        tocar(pg, 'Ir en auto')
        tx, fs = tramos(pg), filas(pg)
        chk(tx[0]['modo'] == 'auto' and tx[0]['forzado'] and 'selección manual' in fs[0]['nota'] and not lineas(pg) and len(notas(pg, '.autonota')) == 1, 'C: «Ir en auto» lo fija en auto, como selección manual, y vuelve el aviso', [tx, fs[0]['nota']])
        tocar(pg, 'Traslado recomendado')
        chk(tramos(pg)[0]['modo'] == 'auto' and not tramos(pg)[0]['forzado'] and not estado(pg)['legPrefs'], 'C: «Traslado recomendado» lo deja en auto sin nada guardado', [tramos(pg), estado(pg)['legPrefs']])
        setup(pg, *MADRID, assign=UN_TRAMO, extra=nivel(2)); dia(pg)
        fs = filas(pg)
        chk(tramos(pg)[0]['modo'] == 'transit' and 'Ir en auto' not in fs[0]['btn'] and 'auto' not in fs[0]['txt'].lower(), 'C: a quien no viaja en auto no se le ofrece «Ir en auto» ni se le nombra el auto', fs[0])
        chk(not errs, 'C: sin errores de página', errs[:3])

    @sec('D')
    def _():
        setup(pg, *MADRID, assign=UN_TRAMO, extra=nivel(4))
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(500); pg.evaluate("App.editPref('move')"); pg.wait_for_timeout(400)
        m = pg.evaluate("() => { const t = %s; const b = document.querySelector('#pf_movebox'); return b ? { ops: [...b.querySelectorAll('.tile-r')].map(t), valores: [...b.querySelectorAll('input')].map(i => i.value), marcada: (b.querySelector('input:checked') || {}).value, ayuda: t(b.querySelector('.movehint')), caben: [...b.querySelectorAll('.tile-r')].every(e => e.scrollWidth <= e.clientWidth + 1) } : null; }" % T)
        chk(m is not None and m['valores'] == ['publico', 'taxi', 'auto'] and m['ops'][2].startswith('Auto propio o alquilado') and 'Los tramos largos, en tu auto' in m['ops'][2] and m['marcada'] == 'publico', 'D: la ventana de Perfil tiene tres opciones; la tercera es «Auto propio o alquilado», con su subtítulo', m)
        chk(m is not None and 'los gastos del auto no entran en el presupuesto' in m['ayuda'] and m['caben'] and desborde(pg)['sw'] <= desborde(pg)['w'], 'D: la ayuda dice que los gastos del auto no entran en el presupuesto, y las tres tarjetas entran a 390 px', [m, desborde(pg)])
        pg.evaluate("() => { document.querySelector('#pf_movebox input[value=auto]').click(); App.savePref(); }"); pg.wait_for_timeout(900)
        chk(estado(pg)['prefs'].get('move') == 'auto', 'D: al elegir el auto y guardar queda guardado', estado(pg)['prefs'])
        fila = pg.evaluate("() => { const t = %s; const e = [...document.querySelectorAll('#pbody .prow')].find(x => /Cómo te vas a mover/.test(x.textContent)); return e ? t(e) : null; }" % T)
        chk(fila is not None and fila.endswith('Auto'), 'D: la fila de Perfil dice «Auto»', fila)
        dia(pg)
        chk(tramos(pg)[0]['modo'] == 'auto', 'D: …y el tramo pasa a ir en auto', tramos(pg))
        # asistente, paso 1
        wz_abrir(pg, 1)
        WZ = """() => { const t = %s; const d = document.querySelector('.wzmov'), b = document.querySelector('.wzmov #pf_movebox'); return d && b ? { abierta: d.open, ops: [...b.querySelectorAll('.wzopt')].map(t),
          marcada: (b.querySelector('input[name=pf_move]:checked') || {}).value, resumen: t(d.querySelector('summary')), ayuda: t(b.querySelector('.wzhint')) } : null; }""" % T
        w = pg.evaluate(WZ)
        chk(w is not None and not w['abierta'] and len(w['ops']) == 3 and w['ops'][2] == 'Auto propio o alquilado Los tramos largos, en tu auto' and w['marcada'] == 'auto' and w['resumen'] == 'Movilidad Auto · Balanceado', 'D: el asistente trae las tres opciones dentro de «Movilidad» y el renglón plegado dice «Auto · Balanceado»', w)
        pg.click('.wzmov summary'); pg.wait_for_timeout(150)
        pg.check('.wzmov input[name=pf_move][value=publico]'); pg.wait_for_timeout(150)
        w2 = pg.evaluate(WZ)
        pg.check('.wzmov input[name=pf_move][value=auto]'); pg.wait_for_timeout(150)
        w3 = pg.evaluate(WZ)
        chk(w2['resumen'] == 'Movilidad Balanceado' and w3['resumen'] == 'Movilidad Auto · Balanceado' and 'gastos del auto' in w3['ayuda'], 'D: al cambiar la opción en el asistente, el renglón de «Movilidad» lo va diciendo', [w2, w3])
        chk(desborde(pg)['sw'] <= desborde(pg)['w'], 'D: con «Movilidad» abierta nada se desborda a 390 px', desborde(pg))
        wz_seguir(pg)
        chk((estado(pg)['cityPrefs'].get('madrid') or estado(pg)['prefs']).get('move') == 'auto', 'D: …y «Continuar» lo guarda', [estado(pg)['cityPrefs'], estado(pg)['prefs']])
        chk(not errs, 'D: sin errores de página', errs[:3])

    @sec('E')
    def _():
        setup(pg, *HALLSTATT, assign=[A('a1', H_PAR[0], 0), A('a2', H_PAR[1], 0)], extra=nivel(2, move='auto')); dia(pg)
        tx, fs = tramos(pg), filas(pg)
        chk(len(tx) == 1 and tx[0]['modo'] == 'transit', 'E: Hallstatt con auto elegido: el tramo va en transporte, no en auto', tx)
        chk('Ir en auto' not in fs[0]['btn'] and 'en auto' not in fs[0]['chip'], 'E: no hay botón «Ir en auto»', fs[0])
        n = notas(pg, '.sinauto')
        chk(len(n) == 1 and 'Hallstatt' in n[0] and 'no entra' in n[0] and 'a pie' in n[0] and 'la caminata cuenta como siempre' in n[0], 'E: un aviso dice que en Hallstatt el auto del visitante no entra y que el día está armado a pie y en transporte', n)
        chk(len(notas(pg, '.autonota')) == 1 and desborde(pg)['sw'] <= desborde(pg)['w'], 'E: es el único aviso del auto en el día, y nada se desborda', [notas(pg, '.autonota'), desborde(pg)])
        pg.evaluate("App.budget()"); pg.wait_for_timeout(600)
        chk(pg.evaluate("() => !document.querySelector('.bauto')"), 'E: como no hay tramos en auto, el Presupuesto no trae la nota del auto', None)
        pg.evaluate("App.close && App.close()"); pg.wait_for_timeout(200)
        setup(pg, *HALLSTATT, assign=[A('a1', H_PAR[0], 0), A('a2', H_PAR[1], 0)], extra=nivel(2)); dia(pg)
        chk(not notas(pg, '.sinauto'), 'E: a quien no eligió el auto, en Hallstatt no se le dice nada del auto', notas(pg, '.sinauto'))
        setup(pg, *VENECIA, assign=[A('a1', 'v-marcos', 0), A('a2', 'v-rialto', 0)], extra=nivel(1, move='auto')); dia(pg)
        tx, fs, n = tramos(pg), filas(pg), notas(pg, '.sinauto')
        chk(len(tx) == 1 and tx[0]['modo'] != 'auto' and 'Ir en auto' not in fs[0]['btn'], 'E: Venecia con auto elegido: ningún tramo en auto ni botón «Ir en auto»', [tx, fs[0]['btn']])
        chk(len(n) == 1 and 'Venecia' in n[0] and 'no entra' in n[0] and 'vaporetto' in n[0], 'E: …y el aviso nombra el vaporetto', n)
        chk(not errs, 'E: sin errores de página', errs[:3])

    @sec('F')
    def _():
        setup(pg, *PARIS, assign=[A('a1', 'louvre', 0), A('a2', 'versalles', 0)], extra=nivel(6, move='auto')); dia(pg)
        tx, fs = tramos(pg), filas(pg)
        ida = [f for f in fs if 'en auto' in f['chip']]
        chk(len(tx) >= 1 and tx[0]['modo'] == 'auto' and len(ida) >= 1, 'F: París con auto: el tramo a Versalles va en auto', [tx, [f['chip'] for f in fs]])
        chk(bool(ida) and ida[0]['btn'] == [] and 'a pie serían' not in ida[0]['nota'] and 'tiempo estimado' in ida[0]['nota'], 'F: …no se cambia a mano ni dice cuánto sería a pie; dice «tiempo estimado»', ida[:1])
        chk(len(notas(pg, '.autonota')) == 1, 'F: el día trae el aviso del auto', notas(pg, '.autonota'))
        setup(pg, *PARIS, assign=[A('a1', 'louvre', 0), A('a2', 'versalles', 0)], extra=nivel(6)); dia(pg)
        tx, fs = tramos(pg), filas(pg)
        chk(len(tx) >= 1 and tx[0]['modo'] == 'train' and any('tren RER C' in f['txt'] for f in fs) and not notas(pg, '.autonota'), 'F: sin auto sigue en tren (RER C), como antes', [tx, [f['txt'][:60] for f in fs]])
        chk(not errs, 'F: sin errores de página', errs[:3])

    @sec('K')
    def _():
        MK = "() => [...document.querySelectorAll('.tr-mk')].map(e => ({ cls: e.className, title: e.title, txt: e.textContent.trim(), svg: (e.querySelector('svg') || { outerHTML: '' }).outerHTML.slice(0, 400) }))"
        setup(pg, *MADRID, assign=UN_TRAMO, extra=nivel(2, move='auto')); dia(pg)
        pg.evaluate("App.tab('map')"); pg.wait_for_selector('.tr-mk', timeout=15000); pg.wait_for_timeout(500)
        k, tx = pg.evaluate(MK), tramos(pg)
        chk(len(k) == 1 and 'auto' in k[0]['cls'].split() and k[0]['title'] == f"En auto: ~{tx[0]['min']} min (estimado)" and k[0]['txt'] == f"{tx[0]['min']}′", 'K: en el mapa, el cartelito del tramo dice «En auto» y sus minutos', k)
        setup(pg, *MADRID, assign=UN_TRAMO, extra=nivel(2, move='taxi')); dia(pg)
        pg.evaluate("App.tab('map')"); pg.wait_for_selector('.tr-mk', timeout=15000); pg.wait_for_timeout(500)
        k2 = pg.evaluate(MK)
        setup(pg, *MADRID, assign=UN_TRAMO, extra=nivel(2)); dia(pg)
        pg.evaluate("App.tab('map')"); pg.wait_for_selector('.tr-mk', timeout=15000); pg.wait_for_timeout(500)
        k3 = pg.evaluate(MK)
        chk(len(k2) == 1 and len(k3) == 1 and k and len({k[0]['svg'], k2[0]['svg'], k3[0]['svg']}) == 3, 'K: …con un dibujo distinto del taxi y del transporte público', [k and k[0]['svg'][:80], k2 and k2[0]['svg'][:80], k3 and k3[0]['svg'][:80]])
        chk(not errs, 'K: sin errores de página', errs[:3])
    pg.context.close()

    pg, errs = mk(b, 1280, 800, False)
    @sec('G')
    def _():
        setup(pg, *MADRID, assign=UN_TRAMO, extra=nivel(2, move='auto')); dia(pg)
        fs, m = filas(pg), desborde(pg)
        chk(len(fs) == 1 and 'auto' in fs[0]['cls'].split() and fs[0]['ancho'][0] <= fs[0]['ancho'][1] + 1 and m['sw'] <= m['w'], 'G: a 1280 px el tramo en auto se ve entero y nada se desborda', [fs, m])
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(400); pg.evaluate("App.editPref('move')"); pg.wait_for_timeout(400)
        t = pg.evaluate("() => [...document.querySelectorAll('#pf_movebox .tile-r')].map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.width), e.scrollWidth <= e.clientWidth + 1, Math.round(r.top)]; })")
        chk(len(t) == 3 and abs(t[0][0] - t[1][0]) <= 2 and abs(t[1][0] - t[2][0]) <= 2 and all(x[1] for x in t), 'G: las tres tarjetas de la pregunta tienen el mismo ancho y su texto entra', t)
        chk(not errs, 'G: sin errores de página', errs[:3])
    pg.context.close()
    b.close()
