# tiempo-maximo: 900
# v58.68 · Zonas y paseos típicos (reglas 1 a 4 del diseño «Zonas y paseos»; OK de Franco, 30 y 31/12/2026). Con el asistente, en la app:
# A. Madrid, 3 días, con «Paseos a pie»: el armado recibe la lista de paseos típicos de la ciudad y pone los tres (Gran Vía, El Retiro y
#    Madrid de los Austrias), uno por día; lo más importante (Palacio Real, Plaza Mayor, Sol, Prado, Reina Sofía y Thyssen) entra; ningún
#    día queda con más de dos museos grandes ni termina de noche.
# B. Madrid, 2 días: entran los dos primeros de la lista (Gran Vía y El Retiro), uno por día.
# C. (control) Sin «Paseos a pie» el armado no recibe la lista y no pone paseos; lo más importante entra igual.
# D. (control) Lisboa, que no tiene lista de típicos: el armado no recibe nada nuevo y los paseos se suman como siempre.
# E. Madrid y Barcelona en un viaje: cada ciudad recibe lo suyo (Madrid, su lista; Barcelona, nada).
# El planificador trabaja contra el reloj: no se compara el itinerario exacto, solo lo que tiene que valer siempre. Lo que puso el armado se
# mira en App._wz.puso; después, el repaso de horarios de la app (lib/dayfit.js) puede cambiar una visita que no entra en su horario: eso se
# informa como dato y se exige con tolerancia.
# Para correr una sola sección mientras se trabaja: T86_SOLO=A python3 tests/browser/t86.py
# En todas: sin errores de página.
import sys, json, os; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:700]))
SOLO = os.environ.get('T86_SOLO', '')
def sec(nombre):
    def deco(fn):
        if SOLO and nombre[0] not in SOLO: return
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:240])
    return deco

TIP = ['w-m-granvia', 'w-m-retiro', 'w-m-austrias']                                      # src/data/tipicos.js, en orden de prioridad
IMP = ['m-palacio', 'm-plazamayor', 'm-sol', 'm-prado', 'm-reina', 'm-thyssen']          # los 3 primeros monumentos y los 3 primeros museos de Madrid
def raiz(i): return i.split('#')[0]
def estado(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
def cerrar_ventanas(pg):
    for _ in range(6):
        v = pg.evaluate("(() => document.querySelector('#dlgback.open #dlg') ? 'dlg' : document.querySelector('#modal.open') ? 'modal' : null)()")
        if not v: break
        if v == 'dlg': pg.click('#dlgNo' if pg.locator('#dlgNo').count() else '#dlgYes')
        else: pg.keyboard.press('Escape')
        pg.wait_for_timeout(450)
# Los días como los muestra la app: a qué hora termina cada uno y qué visita (sin repetir los tramos de un paseo)
DIAS = """() => App._plans.map(p => p && p.sim && p.sim.steps.length ? { fin: p.sim.end, pasos: p.sim.steps.map(x => ({ id: x.id, cat: x.it.cat, visita: x.it.visit })) } : null)"""
WZ = "App._wz && { puso: App._wz.puso, args: (App._wz.args || []).map(a => ({ city: a.city, dates: a.dates, paseo: a.perDay.paseo, tiene: Object.prototype.hasOwnProperty.call(a, 'tipicos'), tipicos: a.tipicos || null })) }"
def generar(pg, paseos):
    if pg.is_disabled('#w_paseos'): raise Exception('esta ciudad no tiene paseos')
    if pg.is_checked('#w_paseos') != paseos: pg.set_checked('#w_paseos', paseos); pg.wait_for_timeout(150)
    wz_generar(pg); pg.wait_for_timeout(600); cerrar_ventanas(pg); pg.wait_for_timeout(900)
    return estado(pg), pg.evaluate(WZ), pg.evaluate(DIAS)
def por_dia(s):
    por = {}
    for a in s['assign']: por.setdefault(a['day'], set()).add(raiz(a['id']))
    return por
def grandes(dia):
    return len({raiz(x['id']) for x in (dia['pasos'] if dia else []) if x['cat'] == 'museo' and x['visita'] >= 120})

with sync_playwright() as p:
    b = browser(p)

    @sec('A. Madrid, 3 días, con «Paseos a pie»')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'madrid', '2027-01-19', '2027-01-21')
        wz_abrir(pg, 3, ms=6000)
        s, wz, dias = generar(pg, True)
        chk(wz and len(wz['args']) == 1 and wz['args'][0]['paseo'] > 0, 'A (control): el armado corrió una vez, con paseos', wz and wz['args'])
        chk(wz['args'][0]['tipicos'] == TIP, 'A: el armado recibe los paseos típicos de Madrid, en el orden de la lista', wz['args'][0]['tipicos'])
        puso = set(raiz(i) for i in wz['puso'][0]); por = por_dia(s); todo = set().union(*por.values()) if por else set()
        chk(all(t in puso for t in TIP), 'A: el armado pone los tres paseos típicos (Gran Vía, El Retiro y Madrid de los Austrias)', [t for t in TIP if t not in puso])
        chk(all(i in puso for i in IMP), 'A: y lo más importante de Madrid (Palacio Real, Plaza Mayor, Sol, Prado, Reina Sofía y Thyssen)', [i for i in IMP if i not in puso])
        donde = {t: [d for d, l in por.items() if t in l] for t in TIP}
        chk(all(len(v) == 1 for v in donde.values()) and len({v[0] for v in donde.values() if v}) == 3, 'A: en el itinerario los tres típicos quedan uno por día (tres días distintos)', donde)
        faltan = [i for i in IMP if i not in todo]
        if faltan: print('     (dato) importantes que el armado puso y el repaso de horarios cambió:', faltan)
        chk(len(faltan) <= 1, 'A: lo más importante sigue en el itinerario después del repaso de horarios (como mucho cambia uno)', faltan)
        chk(len(dias) == 3 and all(dias) and all(grandes(x) <= 2 for x in dias), 'A: ningún día tiene más de dos museos grandes (2 h o más)', [grandes(x) for x in dias])
        chk(all(x and x['fin'] <= 18 * 60 + 30 for x in dias), 'A: ningún día termina después de las 18:30', [x and x['fin'] for x in dias])
        chk(len(todo) >= 14, 'A: el itinerario queda completo (14 lugares o más en los tres días)', len(todo))
        chk(not errs, 'A: sin errores de página', errs[:3])
        pg.context.close()

    @sec('B. Madrid, 2 días: los dos primeros de la lista')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'madrid', '2027-01-19', '2027-01-20')
        wz_abrir(pg, 3, ms=6000)
        s, wz, dias = generar(pg, True)
        chk(wz and wz['args'][0]['tipicos'] == TIP, 'B (control): el armado recibe la lista entera (los tres), aunque el viaje tenga dos días', wz and wz['args'])
        por = por_dia(s); donde = {t: [d for d, l in por.items() if t in l] for t in TIP}
        chk(len(donde[TIP[0]]) == 1 and len(donde[TIP[1]]) == 1 and donde[TIP[0]] != donde[TIP[1]], 'B: entran Gran Vía y El Retiro (los dos primeros de la lista), uno por día', donde)
        chk(not [d for d, l in por.items() if len([t for t in TIP if t in l]) > 1], 'B: ningún día tiene dos paseos típicos', donde)
        chk(not errs, 'B: sin errores de página', errs[:3])
        pg.context.close()

    @sec('C. (control) Sin «Paseos a pie»')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'madrid', '2027-01-19', '2027-01-21')
        wz_abrir(pg, 3, ms=6000)
        s, wz, dias = generar(pg, False)
        chk(wz and len(wz['args']) == 1 and not wz['args'][0]['paseo'] and not wz['args'][0]['tiene'], 'C: sin paseos pedidos el armado no recibe la lista de típicos (ni el campo)', wz and wz['args'])
        chk(not [a for a in s['assign'] if raiz(a['id']).startswith('w-')] and len(s['assign']) >= 9, 'C: el itinerario se arma sin paseos, como siempre', len(s['assign']))
        puso = set(raiz(i) for i in wz['puso'][0])
        chk(all(i in puso for i in IMP), 'C: lo más importante entra igual (la regla 1 no depende de los paseos)', [i for i in IMP if i not in puso])
        chk(not errs, 'C: sin errores de página', errs[:3])
        pg.context.close()

    @sec('D. (control) Lisboa: una ciudad sin lista de típicos')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'lisboa', '2027-01-19', '2027-01-21')
        wz_abrir(pg, 3, ms=6000)
        s, wz, dias = generar(pg, True)
        chk(wz and len(wz['args']) == 1 and wz['args'][0]['paseo'] > 0 and not wz['args'][0]['tiene'], 'D: con paseos pedidos, una ciudad sin lista no recibe nada nuevo (ni el campo)', wz and wz['args'])
        chk(len([a for a in s['assign'] if raiz(a['id']).startswith('w-')]) >= 1 and len(s['assign']) >= 9, 'D: y sus paseos se suman como siempre', len(s['assign']))
        chk(not errs, 'D: sin errores de página', errs[:3])
        pg.context.close()

    @sec('E. Madrid y Barcelona: cada ciudad recibe lo suyo')
    def _():
        pg, errs = mk(b, 390)
        legs = [{'id': 'L1', 'city': 'madrid', 'start': '2027-01-19', 'end': '2027-01-21', 'hotel': None}, {'id': 'L2', 'city': 'barcelona', 'start': '2027-01-21', 'end': '2027-01-23', 'hotel': None}]
        tr = {'L1>L2': {'type': 'tren', 'depT': '19:30', 'arrT': '22:00', 'arrDate': '2027-01-21'}}
        setup(pg, 'madrid', '2027-01-19', '2027-01-21', extra={'trip': {'city': 'madrid', 'legs': legs}, 'transfers': tr})
        wz_abrir(pg, 2, ms=9000); wz_todos(pg); wz_seguir(pg)
        s, wz, dias = generar(pg, True)
        chk(wz and [a['city'] for a in wz['args']] == ['madrid', 'barcelona'] and all(a['paseo'] > 0 for a in wz['args']), 'E (control): el armado corrió una vez por ciudad, con paseos', wz and wz['args'])
        chk(wz['args'][0]['tipicos'] == TIP and not wz['args'][1]['tiene'], 'E: Madrid recibe su lista de típicos y Barcelona, que no tiene, nada', wz['args'])
        por = por_dia(s); donde = {t: [d for d, l in por.items() if t in l] for t in TIP}
        chk(all(len(v) == 1 for v in donde.values()) and len({v[0] for v in donde.values() if v}) == 3 and all(v[0] in (0, 1, 2) for v in donde.values() if v),
            'E: los tres típicos de Madrid quedan uno por día, en los días de Madrid', donde)
        chk(not errs, 'E: sin errores de página', errs[:3])
        pg.context.close()

    b.close()
