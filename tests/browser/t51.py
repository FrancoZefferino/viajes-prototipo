import sys, json, re; sys.path.insert(0,'/tmp/h8')
from h import *
# v58.8 · Carga por ciudad en el navegador: la app baja solo las ciudades que usa el viaje, y si una no baja avisa y no toca nada.
OK=lambda m: print('OK  ',m)
def FAIL(m): print('FALLA',m)
def chk(c,m,x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)))
_mk=mk; ALL=[]
def mk(*a, **k):
    pg, errs = _mk(*a, **k); ALL.append(errs); return pg, errs

HITS = {}      # id de ciudad → veces que se pidió su archivo
FAILS = set()  # ciudades cuyo archivo "no baja"
DELAY = {'ms': 0}
def city_route(pg):
    def h(route):
        m = re.search(r'/ciudades/([a-z0-9-]+)\.[0-9a-f]{8}\.js', route.request.url)
        cid = m.group(1) if m else '?'
        HITS[cid] = HITS.get(cid, 0) + 1
        if cid in FAILS: route.abort(); return
        route.continue_()
    pg.route('**/ciudades/*.js', h)

def trip(city, s='2027-03-01', e='2027-03-03', assign=None, legs=None):
    return {'onboarded': True, 'restOff': True, 'prefsDone': True, 'trip': {'city': city, 'legs': legs or [{'id': 'L-' + city, 'city': city, 'start': s, 'end': e, 'hotel': None}]}, 'assign': assign or [], 'tickets': []}

def seed(pg, active, others=()):
    """active = (tid, estado); others = [(tid, estado)]. Deja el almacenamiento listo y recarga la app."""
    tid, st = active
    st = {**st, 'tid': tid, 'ts': 1000}
    reg = {'active': tid, 'list': [{'id': tid, 'name': ''}] + [{'id': t, 'name': ''} for t, _ in others]}
    slots = {t: {**s, 'tid': t, 'ts': 900} for t, s in others}
    pg.evaluate("""([act, reg, slots]) => { localStorage.clear(); localStorage.setItem('viajes-v4', JSON.stringify(act)); localStorage.setItem('viajes-trips-v1', JSON.stringify(reg));
      for (const [k, v] of Object.entries(slots)) localStorage.setItem('viajes-trip-' + k, JSON.stringify(v)); }""", [st, reg, slots])

def boot(pg, wait=1600):
    HITS.clear()
    pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_function("typeof window.App !== 'undefined'", timeout=20000); pg.wait_for_timeout(wait)
def reg(pg): return pg.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1'))")
def main_state(pg): return pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")
def dlg(pg): return pg.evaluate("(() => { const b = document.querySelector('#dlgback'); return b && b.classList.contains('open') ? document.querySelector('#dlg').innerText.replace(/\\s+/g,' ') : '' })()")
def trip_text(pg):
    pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(500)
    return pg.evaluate("document.querySelector('#pbody').innerText.replace(/\\s+/g,' ')")
def uno(d): return sorted(d.items())

with sync_playwright() as p:
    b = browser(p)
    for W, H, mob in [(390, 844, True), (1280, 800, False)]:
        print('=== ancho', W)
        pg, errs = mk(b, W, H, mob); city_route(pg)
        pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(800)

        # ---- A. arranque con un viaje de dos ciudades: se piden solo esas dos
        two = trip('roma', legs=[{'id': 'La', 'city': 'roma', 'start': '2027-03-01', 'end': '2027-03-02', 'hotel': None}, {'id': 'Lb', 'city': 'florencia', 'start': '2027-03-03', 'end': '2027-03-04', 'hotel': None}],
                   assign=[{'uid': 'a1', 'id': 'r-coliseo', 'day': 0}, {'uid': 'a2', 'id': 'wd-Q191739', 'day': 2}])
        seed(pg, ('T1', two), [('T2', trip('venecia', assign=[{'uid': 'b1', 'id': 'v-marcos', 'day': 0}])), ('T3', trip('madrid', assign=[{'uid': 'c1', 'id': 'm-palacio', 'day': 0}])), ('T4', trip('praga', assign=[{'uid': 'd1', 'id': 'p-castillo', 'day': 0}]))])
        boot(pg)
        txt = trip_text(pg)
        chk(uno(HITS) == [('florencia', 1), ('roma', 1)], f'{W} A: al abrir se piden solo las 2 ciudades del viaje, una vez cada una', HITS)
        chk('Coliseo' in txt and 'Santa María del Fiore' in txt, f'{W} A: el itinerario muestra los lugares de las dos ciudades', txt[:200])
        chk(dlg(pg) == '', f'{W} A: sin avisos al abrir', dlg(pg))

        # ---- B. abrir otro viaje: se baja su ciudad y se abre
        HITS.clear(); pg.evaluate("App.tripOpen('T2')"); pg.wait_for_timeout(900)
        chk(uno(HITS) == [('venecia', 1)] and reg(pg)['active'] == 'T2', f'{W} B: al abrir otro viaje se baja su ciudad (una vez) y queda abierto', [HITS, reg(pg)['active']])
        chk('Basílica de San Marcos' in trip_text(pg), f'{W} B: el itinerario del viaje nuevo muestra sus lugares')

        # ---- C. dos toques seguidos: una sola descarga, un solo cambio
        HITS.clear(); pg.evaluate("App.tripOpen('T3'); App.tripOpen('T3');"); pg.wait_for_timeout(900)
        chk(uno(HITS) == [('madrid', 1)] and reg(pg)['active'] == 'T3', f'{W} C: dos toques seguidos bajan la ciudad una sola vez y abren el viaje', [HITS, reg(pg)['active']])

        # ---- D. una ciudad que no baja: aviso con «Reintentar», nada cambia; al reintentar con conexión, abre
        FAILS.add('praga'); HITS.clear(); before = json.dumps(main_state(pg), sort_keys=True)
        pg.evaluate("App.tripOpen('T4')"); pg.wait_for_timeout(1000)
        d = dlg(pg)
        chk('No pude bajar los datos de Praga' in d and 'Reintentar' in d, f'{W} D: aviso claro con «Reintentar»', d)
        chk(reg(pg)['active'] == 'T3' and json.dumps(main_state(pg), sort_keys=True) == before, f'{W} D: el viaje abierto y los datos guardados no cambiaron')
        FAILS.clear(); pg.click('#dlgYes'); pg.wait_for_timeout(1000)
        chk(reg(pg)['active'] == 'T4' and HITS.get('praga') == 2 and dlg(pg) == '', f'{W} D: «Reintentar» con conexión abre el viaje', [reg(pg)['active'], HITS])
        chk('Castillo de Praga' in trip_text(pg), f'{W} D: el itinerario muestra los lugares')

        # ---- E. borrar el viaje abierto: pasa a abrirse otro, y su ciudad (que no estaba cargada) se baja ANTES de borrar
        seed(pg, ('T1', trip('roma', assign=[{'uid': 'a1', 'id': 'r-coliseo', 'day': 0}])), [('T5', trip('lisboa', assign=[{'uid': 'e1', 'id': 'li-jeronimos', 'day': 0}]))])
        boot(pg, 900); HITS.clear()
        pg.evaluate("App.reset()"); pg.wait_for_timeout(300); pg.evaluate("App.tripDeleteOk()"); pg.wait_for_timeout(1200)
        chk(reg(pg)['active'] == 'T5' and all(t['id'] != 'T1' for t in reg(pg)['list']) and uno(HITS) == [('lisboa', 1)], f'{W} E: se borró el viaje abierto, se bajó la ciudad del que pasa a abrirse y quedó abierto', [reg(pg), HITS])
        chk('Monasterio de los Jerónimos' in trip_text(pg), f'{W} E: el viaje que pasó a abrirse muestra sus lugares')

        # ---- E3. borrar el viaje abierto con la ciudad del siguiente sin conexión: avisa y NO borra nada; al reintentar con conexión, sí
        seed(pg, ('T1', trip('roma', assign=[{'uid': 'a1', 'id': 'r-coliseo', 'day': 0}])), [('T5', trip('lisboa', assign=[{'uid': 'e1', 'id': 'li-jeronimos', 'day': 0}]))])
        boot(pg, 900); FAILS.add('lisboa'); HITS.clear(); before = json.dumps(main_state(pg), sort_keys=True); regb = json.dumps(reg(pg), sort_keys=True)
        pg.evaluate("App.reset()"); pg.wait_for_timeout(300); pg.evaluate("App.tripDeleteOk()"); pg.wait_for_timeout(1200)
        chk('No pude bajar los datos de Lisboa' in dlg(pg) and json.dumps(reg(pg), sort_keys=True) == regb and json.dumps(main_state(pg), sort_keys=True) == before, f'{W} E3: sin conexión, borrar el viaje abierto avisa y no borra nada', [dlg(pg), reg(pg)])
        FAILS.clear(); HITS.clear(); pg.click('#dlgYes'); pg.wait_for_timeout(1500)
        chk(reg(pg)['active'] == 'T5' and all(t['id'] != 'T1' for t in reg(pg)['list']) and HITS.get('lisboa') == 1, f'{W} E3: «Reintentar» con conexión borra el viaje y abre el siguiente (ciudad bajada una vez)', [reg(pg), HITS])

        # ---- E2. borrar el único viaje: se empieza de cero con París, que tiene que estar cargada
        seed(pg, ('T6', trip('oporto', assign=[{'uid': 'f1', 'id': 'wd-Q1322447', 'day': 0}]))); boot(pg, 900); HITS.clear()
        pg.evaluate("App.reset()"); pg.wait_for_timeout(300); pg.evaluate("App.tripDeleteOk()"); pg.wait_for_timeout(1200)
        chk(HITS.get('paris') == 1 and main_state(pg)['trip']['city'] == 'paris' and not main_state(pg).get('onboarded'), f'{W} E2: al borrar el único viaje se baja París y se empieza de cero', [HITS, main_state(pg)['trip']['city']])

        # ---- I. sumar una ciudad a un viaje que ya existe (calendario de tramos): se baja antes de usarla; sin conexión avisa y no agrega nada
        seed(pg, ('T1', trip('roma', assign=[{'uid': 'a1', 'id': 'r-coliseo', 'day': 0}]))); boot(pg, 900)
        def add_leg(pg, city, a, b):
            pg.evaluate("App.legAdd('trip')"); pg.wait_for_timeout(300)
            pg.evaluate(f"App.pickCity('{city}')"); pg.wait_for_timeout(300)
            pg.evaluate(f"App.calPick('{a}'); App.calPick('{b}')"); pg.wait_for_timeout(200)
        FAILS.add('lisboa'); HITS.clear(); add_leg(pg, 'lisboa', '2027-03-10', '2027-03-12')
        pg.evaluate("App.calOk()"); pg.wait_for_timeout(1000)
        chk('No pude bajar los datos de Lisboa' in dlg(pg) and len(main_state(pg)['trip']['legs']) == 1, f'{W} I: sin conexión, sumar una ciudad avisa y no agrega nada', [dlg(pg), len(main_state(pg)['trip']['legs'])])
        FAILS.clear(); HITS.clear(); pg.click('#dlgYes'); pg.wait_for_timeout(1200)
        stI = main_state(pg)
        chk(len(stI['trip']['legs']) == 2 and HITS.get('lisboa') == 1 and 'Lisboa' in trip_text(pg), f'{W} I: «Reintentar» con conexión suma la ciudad (una sola vez) y aparece en el viaje', [len(stI['trip']['legs']), HITS])
        seed(pg, ('T1', trip('roma'))); boot(pg, 900); HITS.clear(); add_leg(pg, 'lisboa', '2027-03-10', '2027-03-12')
        pg.evaluate("App.calOk(); App.calOk();"); pg.wait_for_timeout(1200)
        chk(len(main_state(pg)['trip']['legs']) == 2 and HITS.get('lisboa') == 1, f'{W} I: dos toques en «Confirmar fechas» suman la ciudad una sola vez', [len(main_state(pg)['trip']['legs']), HITS])

        # ---- J. empezar un viaje nuevo (primer viaje): la ciudad se baja antes de empezarlo; sin conexión avisa y no empieza nada; dos toques = un viaje
        pg.evaluate("localStorage.clear()"); boot(pg, 900)
        def new_trip(pg, city, a, b):
            pg.evaluate("App.planTrip()"); pg.wait_for_timeout(400)
            pg.evaluate(f"App.pickCity('{city}')"); pg.wait_for_timeout(300)
            pg.evaluate(f"App.calPick('{a}'); App.calPick('{b}'); App.calOk()"); pg.wait_for_timeout(400)
        FAILS.add('venecia'); HITS.clear(); new_trip(pg, 'venecia', '2027-03-10', '2027-03-12')
        pg.evaluate("App.startTrip()"); pg.wait_for_timeout(1000)
        stJ = main_state(pg) or {}
        chk('No pude bajar los datos de Venecia' in dlg(pg) and not stJ.get('onboarded'), f'{W} J: sin conexión, empezar el viaje avisa y no lo empieza', [dlg(pg), stJ.get('onboarded')])
        FAILS.clear(); HITS.clear(); pg.click('#dlgYes'); pg.wait_for_timeout(1200)
        stJ = main_state(pg) or {}
        chk(stJ.get('onboarded') and stJ['trip']['legs'][0]['city'] == 'venecia' and HITS.get('venecia') == 1, f'{W} J: «Reintentar» con conexión empieza el viaje (ciudad bajada una vez)', [stJ.get('onboarded'), HITS])
        pg.evaluate("localStorage.clear()"); boot(pg, 900); HITS.clear(); new_trip(pg, 'venecia', '2027-03-10', '2027-03-12')
        pg.evaluate("App.startTrip(); App.startTrip();"); pg.wait_for_timeout(1300)
        stJ = main_state(pg) or {}; regJ = reg(pg) or {'list': []}
        chk(stJ.get('onboarded') and len(regJ['list']) == 1 and HITS.get('venecia') == 1, f'{W} J: dos toques en «Continuar a la planificación» (antes «Empezar el viaje») empiezan un solo viaje', [len(regJ['list']), HITS])

        # ---- F. arranque con una ciudad que no baja: avisa, no toca nada, la app se puede usar; «Reintentar» la arregla
        FAILS.add('praga')
        seed(pg, ('T9', trip('praga', assign=[{'uid': 'd1', 'id': 'p-castillo', 'day': 0}, {'uid': 'd2', 'id': 'p-vito', 'day': 1}])))
        before = main_state(pg); boot(pg, 2200)
        d = dlg(pg); st = main_state(pg)
        chk('No pude bajar los datos de Praga' in d and 'Reintentar' in d, f'{W} F: al abrir sin la ciudad, aviso con «Reintentar»', d)
        chk(st['trip'] == before['trip'] and st['assign'] == before['assign'], f'{W} F: el viaje guardado queda intacto', st['assign'])
        pg.click('#dlgNo'); pg.wait_for_timeout(300)
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(500)
        chk('Mis viajes' in pg.evaluate("document.querySelector('#pbody').innerText"), f'{W} F: la app se puede usar (Perfil abre)')
        pg.evaluate("App.wizard()"); pg.wait_for_timeout(1000)
        chk('No pude bajar los datos de Praga' in dlg(pg) and main_state(pg)['assign'] == before['assign'], f'{W} F: planificar sin los lugares de la ciudad no se hace (avisa y no vacía el itinerario)', dlg(pg))
        FAILS.clear(); pg.click('#dlgYes'); pg.wait_for_timeout(1300)
        txt = trip_text(pg)
        chk('Castillo de Praga' in txt and dlg(pg) == '' or 'Castillo de Praga' in txt, f'{W} F: con conexión, «Reintentar» carga la ciudad y el itinerario aparece', txt[:160])

        # ---- G. un viaje con una ciudad que esta versión no tiene
        seed(pg, ('T8', trip('atlantida', assign=[{'uid': 'z1', 'id': 'zz-no-existe', 'day': 0}])))
        before = main_state(pg); boot(pg, 2200)
        st = main_state(pg)
        chk('no está en esta versión' in dlg(pg), f'{W} G: ciudad desconocida: aviso claro', dlg(pg))
        chk(st['trip'] == before['trip'] and st['assign'] == before['assign'], f'{W} G: el viaje guardado queda tal cual (nada se pierde en silencio)', st['trip'])
        chk('paris' in HITS and 'atlantida' not in HITS, f'{W} G: se baja París (la que se muestra en su lugar) y no se pide la desconocida', HITS)

        # ---- K. viaje abierto con un lugar suelto de otra ciudad (visita «fuera de las fechas» de un tramo que se quitó): no rompe, no se pierde y se completa
        seed(pg, ('T7', trip('paris', assign=[{'uid': 'k1', 'id': 'tuileries', 'day': 0}, {'uid': 'k2', 'id': 'r-coliseo', 'day': 1}])))
        before = main_state(pg); boot(pg, 3200)
        st = main_state(pg); eK = [e for e in errs if 'PAGEERR' in e]
        chk(not eK, f'{W} K: con un lugar suelto de otra ciudad, la app arranca sin errores de página', eK[:2])
        chk(st['assign'] == before['assign'], f'{W} K: los dos lugares siguen asignados (nada se pierde en silencio)', st['assign'])
        chk(HITS.get('roma') == 1 and HITS.get('paris') == 1 and dlg(pg) == '', f'{W} K: la ciudad del lugar suelto se baja en segundo plano (una vez) y sin avisos', [HITS.get('roma'), HITS.get('paris'), dlg(pg)])
        chk('Jardín de las Tullerías' in trip_text(pg), f'{W} K: el itinerario muestra el lugar de la ciudad del viaje')

        # ---- H. al abrir sin viaje se baja solo París
        pg.evaluate("localStorage.clear()"); boot(pg, 1200)
        chk(uno(HITS) == [('paris', 1)], f'{W} H: sin viaje guardado se baja solo París', HITS)
        errs_now = [e for e in errs if 'PAGEERR' in e]
        chk(not errs_now, f'{W}: sin errores de página', errs_now[:2])
        print('   errs:', [e for e in errs][:3])
        pg.close()
    b.close()
