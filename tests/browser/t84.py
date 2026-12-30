# tiempo-maximo: 900
# v58.66 · Volver a la misma ciudad sin repetir lugares (OK de Franco, 30/12/2026).
# Madrid → Barcelona → Madrid un día más: el asistente armaba cada tramo por separado y la vuelta repetía lo ya visto (medido en la v58.64:
# 9 de los 10 lugares de la vuelta estaban también en los primeros días). Ahora los días de una misma ciudad se arman juntos (una sola
# llamada al armado con todos sus días): cada lugar entra una vez, en el día que mejor le va. Con alojamientos distintos en cada estadía
# el armado sale de uno solo, así que cada una se arma aparte, en orden, y la segunda no vuelve a proponer lo de la primera.
# A. Madrid → Barcelona → Madrid sin alojamiento: una sola llamada para Madrid con sus seis fechas; ningún lugar repetido; la vuelta con visitas.
# B. Lo mismo con el mismo alojamiento en las dos estadías: una llamada, con ese alojamiento.
# C. Con alojamientos distintos: dos llamadas, cada una con el suyo; la segunda trae excluido lo que puso la primera; nada repetido.
# D. Otra ciudad (Roma → Florencia → Roma): nada repetido.
# E. Un pueblo con alojamientos distintos (Hallstatt ida y vuelta): el paseo del pueblo va fijo solo la primera vez y queda una sola vez.
#    (Con el mismo alojamiento, o sin ninguno, lo comprueba t78, sección J.)
# F. Una entrada para el día de la vuelta: el lugar queda ese día y solo ese día (juntas y con alojamientos distintos).
# G. Un imprescindible queda una sola vez en el viaje.
# H. (control) Si solo se arma la vuelta, lo de los primeros días no se repite: ya era así.
# I. (control) Un viaje sin vuelta se arma como siempre: una llamada por ciudad, cada una con sus fechas.
# El planificador trabaja contra el reloj: no se compara el itinerario exacto, solo que nada se repita y que cada cosa esté donde tiene que estar.
# Para correr una sola sección mientras se trabaja: T84_SOLO=A python3 tests/browser/t84.py
# En todas: sin errores de página.
import sys, json, os; sys.path.insert(0, '/tmp/h8')
from datetime import date, timedelta
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:700]))
SOLO = os.environ.get('T84_SOLO', '')
def sec(nombre):
    def deco(fn):
        if SOLO and nombre[0] not in SOLO: return
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:240])
    return deco

H1 = {'lat': 40.4168, 'lng': -3.7038, 'label': 'Hotel Sol'}
H1B = {'lat': 40.41705, 'lng': -3.7038, 'label': 'Hotel Sol (buscado otra vez)'}   # el mismo hotel, a unos 28 m
H2 = {'lat': 40.4380, 'lng': -3.6900, 'label': 'Hotel Chamberí'}                   # a más de 2 km
HH1 = {'lat': 47.5622, 'lng': 13.6493, 'label': 'Pensión del lago'}
HH2 = {'lat': 47.5540, 'lng': 13.6470, 'label': 'Pensión Lahn'}                     # a unos 900 m
W_HALL = 'w-hallstatt-orilla-del-lago'
PRADO, PALACIO = 'm-prado', 'm-palacio'
# lo de arriba del funicular de Hallstatt (los cinco lugares de su subida: mirador, torre, yacimiento, tumba y mina de sal), como en t79
ARRIBA_H = ['wd-osmn7570123878', 'wd-Q2174349', 'wd-Q14544359', 'wd-osmw356237258', 'wd-osmn4766732678']
def leg(i, c, a, b, h=None): return {'id': i, 'city': c, 'start': a, 'end': b, 'hotel': h}
def tren(dia): return {'type': 'tren', 'depT': '09:00', 'arrT': '11:30', 'arrDate': dia}
def estado(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
def raiz(i): return i.split('#')[0]
def fechas(a, b):
    d, f, out = date.fromisoformat(a), date.fromisoformat(b), []
    while d <= f: out.append(d.isoformat()); d += timedelta(days=1)
    return out
def jornadas(legs):
    """Los días del viaje como los cuenta la app: cada tramo con todas sus fechas; el día de cambio de ciudad aparece en los dos tramos."""
    out = []
    for l in legs:
        for f in fechas(l['start'], l['end']): out.append({'k': len(out), 'leg': l['id'], 'city': l['city'], 'date': f})
    return out
def ida_y_vuelta(c1, c2, h1=None, h3=None, base='2027-01-19'):
    """c1 cuatro días, c2 cuatro días (comparte el de llegada y el de salida) y vuelta a c1 dos días."""
    f = fechas(base, (date.fromisoformat(base) + timedelta(days=7)).isoformat())
    legs = [leg('L1', c1, f[0], f[3], h1), leg('L2', c2, f[3], f[6]), leg('L3', c1, f[6], f[7], h3)]
    return legs, {'L1>L2': tren(f[3]), 'L2>L3': tren(f[6])}
def cerrar_ventanas(pg):
    for _ in range(6):
        v = pg.evaluate("(() => document.querySelector('#dlgback.open #dlg') ? 'dlg' : document.querySelector('#modal.open') ? 'modal' : null)()")
        if not v: break
        if v == 'dlg': pg.click('#dlgNo' if pg.locator('#dlgNo').count() else '#dlgYes')
        else: pg.keyboard.press('Escape')
        pg.wait_for_timeout(450)
def armar(pg, legs, tr, todos=True, ms=5000, antes=None, **extra):
    """Carga el viaje, arma con el asistente (todos los días, o solo los que vienen marcados) y devuelve (estado, llamadas al armado)."""
    setup(pg, legs[0]['city'], extra={'trip': {'city': legs[0]['city'], 'legs': legs}, 'transfers': tr, **extra})
    wz_abrir(pg, 2, ms=ms)
    if todos: wz_todos(pg)
    wz_seguir(pg)
    if antes: antes(pg)
    wz_generar(pg); pg.wait_for_timeout(600); cerrar_ventanas(pg); pg.wait_for_timeout(900)
    return estado(pg), (pg.evaluate("App._wz && App._wz.args") or [])
def de_ciudad(s, legs, city):
    """Las visitas de una ciudad, por día del viaje: {k: [ids]} (por la raíz: un paseo partido en tramos cuenta una vez)."""
    ks = {j['k'] for j in jornadas(legs) if j['city'] == city}; out = {}
    for a in s['assign']:
        if a['day'] in ks: out.setdefault(a['day'], []).append(raiz(a['id']))
    return out
def repetidos(por_dia):
    vistos, rep = {}, {}
    for k, ids in sorted(por_dia.items()):
        for i in set(ids):
            if i in vistos: rep.setdefault(i, [vistos[i]]).append(k)
            else: vistos[i] = k
    return rep
def de(args, city): return [x for x in args if x['city'] == city]

with sync_playwright() as p:
    b = browser(p)
    todos = []

    @sec('A. Madrid → Barcelona → Madrid, sin alojamiento')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        legs, tr = ida_y_vuelta('madrid', 'barcelona'); J = jornadas(legs)
        s, args = armar(pg, legs, tr)
        m = de(args, 'madrid'); vuelta = [j['k'] for j in J if j['leg'] == 'L3']
        chk(len(m) == 1, 'A: Madrid se arma de una sola vez, aunque aparezca dos veces en el viaje', [x['dates'] for x in m])
        chk(m and m[0]['dates'] == [j['date'] for j in J if j['city'] == 'madrid'] and len(m[0]['dates']) == 6, 'A: esa llamada trae las seis fechas de Madrid, las de la ida y las de la vuelta', m and m[0]['dates'])
        chk(len(de(args, 'barcelona')) == 1 and len(args) == 2, 'A: Barcelona sigue con su propia llamada', [x['city'] for x in args])
        por = de_ciudad(s, legs, 'madrid'); rep = repetidos(por)
        chk(not rep, 'A: ningún lugar de Madrid queda en más de un día', rep)
        chk(all(por.get(k) for k in vuelta), 'A: los días de la vuelta quedan con visitas', {k: por.get(k) for k in vuelta})
        chk(sum(len(v) for v in por.values()) >= 12, 'A: Madrid queda con un itinerario completo (12 visitas o más en sus seis días)', {k: len(v) for k, v in por.items()})
        chk(not errs, 'A: sin errores de página', errs[:3])
        pg.context.close()

    @sec('B. Mismo alojamiento en las dos estadías')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        legs, tr = ida_y_vuelta('madrid', 'barcelona', H1, H1B)
        s, args = armar(pg, legs, tr)
        m = de(args, 'madrid')
        chk(len(m) == 1 and len(m[0]['dates']) == 6, 'B: con el mismo alojamiento, Madrid se arma de una sola vez con sus seis fechas', [x['dates'] for x in m])
        chk(m and m[0]['hotel'] and m[0]['hotel']['label'] == 'Hotel Sol', 'B: el armado sale de ese alojamiento', m and m[0]['hotel'])
        rep = repetidos(de_ciudad(s, legs, 'madrid'))
        chk(not rep, 'B: ningún lugar de Madrid queda en más de un día', rep)
        chk(not errs, 'B: sin errores de página', errs[:3])
        pg.context.close()

    @sec('C. Alojamientos distintos')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        legs, tr = ida_y_vuelta('madrid', 'barcelona', H1, H2); J = jornadas(legs)
        s, args = armar(pg, legs, tr)
        m = de(args, 'madrid'); vuelta = [j['k'] for j in J if j['leg'] == 'L3']
        chk(len(m) == 2 and [len(x['dates']) for x in m] == [4, 2], 'C: con alojamientos distintos, cada estadía tiene su llamada (4 días y 2 días)', [x['dates'] for x in m])
        chk(len(m) == 2 and m[0]['hotel']['label'] == 'Hotel Sol' and m[1]['hotel']['label'] == 'Hotel Chamberí', 'C: cada una sale de su alojamiento', [x.get('hotel') for x in m])
        por = de_ciudad(s, legs, 'madrid'); ida = {i for k, v in por.items() if k not in vuelta for i in v}
        falta = [i for i in ida if len(m) == 2 and i not in m[1]['exclude']]
        chk(len(m) == 2 and ida and not falta, 'C: la segunda llamada trae excluido todo lo que quedó en los primeros días', falta)
        rep = repetidos(por)
        chk(not rep, 'C: ningún lugar de Madrid queda en más de un día', rep)
        chk(all(por.get(k) for k in vuelta), 'C: los días de la vuelta quedan con visitas', {k: por.get(k) for k in vuelta})
        chk(not errs, 'C: sin errores de página', errs[:3])
        pg.context.close()

    @sec('D. Roma → Florencia → Roma')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        legs, tr = ida_y_vuelta('roma', 'florencia'); J = jornadas(legs)
        s, args = armar(pg, legs, tr)
        r = de(args, 'roma'); vuelta = [j['k'] for j in J if j['leg'] == 'L3']
        chk(len(r) == 1 and len(r[0]['dates']) == 6, 'D: Roma se arma de una sola vez con sus seis fechas', [x['dates'] for x in r])
        por = de_ciudad(s, legs, 'roma'); rep = repetidos(por)
        chk(not rep, 'D: ningún lugar de Roma queda en más de un día', rep)
        chk(all(por.get(k) for k in vuelta), 'D: los días de la vuelta quedan con visitas', {k: por.get(k) for k in vuelta})
        chk(not errs, 'D: sin errores de página', errs[:3])
        pg.context.close()

    @sec('E. Un pueblo, ida y vuelta, con alojamientos distintos')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        legs = [leg('L1', 'hallstatt', '2027-03-09', '2027-03-11', HH1), leg('L2', 'viena', '2027-03-11', '2027-03-13'), leg('L3', 'hallstatt', '2027-03-13', '2027-03-15', HH2)]
        tr = {'L1>L2': {'type': 'tren', 'depT': '09:00', 'arrT': '13:00', 'arrDate': '2027-03-11'}, 'L2>L3': {'type': 'tren', 'depT': '09:00', 'arrT': '13:00', 'arrDate': '2027-03-13'}}
        s, args = armar(pg, legs, tr)
        h = de(args, 'hallstatt')
        chk([x.get('paseoFijo') for x in h] == [W_HALL, None], 'E: con alojamientos distintos el pueblo tiene dos llamadas y su paseo va fijo solo en la primera', [x.get('paseoFijo') for x in h])
        chk(len(h) == 2 and W_HALL in h[1]['exclude'], 'E: la segunda vez el paseo del pueblo queda excluido de la búsqueda', len(h))
        ps = [a['day'] for a in s['assign'] if raiz(a['id']) == W_HALL]
        chk(len(ps) == 1, 'E: el paseo del pueblo queda una sola vez en el viaje', ps)
        rep = repetidos(de_ciudad(s, legs, 'hallstatt'))
        chk(not rep, 'E: ningún lugar de Hallstatt queda en más de un día', rep)
        # la subida (funicular): lo de arriba se hace en un solo viaje. Si la primera estadía ya subió, la segunda no propone los demás lugares
        # de arriba (sería subir otra vez), aunque la primera no los haya puesto todos
        k1 = {j['k'] for j in jornadas(legs) if j['leg'] == 'L1'}; k3 = {j['k'] for j in jornadas(legs) if j['leg'] == 'L3'}
        arriba = {a['id']: a['day'] for a in s['assign'] if a['id'] in ARRIBA_H}
        en1, en3 = [i for i, d in arriba.items() if d in k1], [i for i, d in arriba.items() if d in k3]
        chk(len(en1) >= 1, 'E: la primera estadía sube en el funicular (el mirador es obligatorio en Hallstatt)', arriba)
        chk(not en3, 'E: la segunda estadía no vuelve a subir: nada de arriba queda en sus días', arriba)
        faltan = [i for i in ARRIBA_H if len(h) == 2 and i not in h[1]['exclude']]
        chk(len(h) == 2 and not faltan, 'E: la segunda llamada trae excluidos los cinco lugares de arriba, también los que la primera no puso', faltan)
        chk(not errs, 'E: sin errores de página', errs[:3])
        pg.context.close()

    @sec('F. Una entrada para el día de la vuelta')
    def _():
        for nombre, h1, h3 in (('juntas', None, None), ('alojamientos distintos', H1, H2)):
            pg, errs = mk(b, 390); todos.append(errs)
            legs, tr = ida_y_vuelta('madrid', 'barcelona', h1, h3); J = jornadas(legs)
            ultimo = [j for j in J if j['leg'] == 'L3'][-1]
            tk = [{'id': 't1', 'placeId': PRADO, 'date': ultimo['date'], 'time': '12:00', 'provider': 'Tiqets', 'qty': 2, 'price': 30, 'code': 'ABC123', 'holder': 'Franco'}]
            s, args = armar(pg, legs, tr, tickets=tk)
            dias = [a['day'] for a in s['assign'] if a['id'] == PRADO]
            chk(dias == [ultimo['k']], f'F ({nombre}): el Museo del Prado queda el día de su entrada y solo ese día', dias)
            rep = repetidos(de_ciudad(s, legs, 'madrid'))
            chk(not rep, f'F ({nombre}): ningún lugar de Madrid queda en más de un día', rep)
            chk(not errs, f'F ({nombre}): sin errores de página', errs[:3])
            pg.context.close()

    @sec('G. Un imprescindible, una sola vez')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        legs, tr = ida_y_vuelta('madrid', 'barcelona')
        s, args = armar(pg, legs, tr, antes=lambda pg: wz_elegir(pg, 'must', [PALACIO]))
        dias = [a['day'] for a in s['assign'] if a['id'] == PALACIO]
        chk(len(dias) == 1, 'G: el Palacio Real, pedido como imprescindible, queda una sola vez en el viaje', dias)
        m = de(args, 'madrid')
        chk(len(m) == 1 and PALACIO in m[0]['must'], 'G: el armado de Madrid lo recibe como imprescindible', [x['must'] for x in m])
        chk(not errs, 'G: sin errores de página', errs[:3])
        pg.context.close()

    @sec('H. (control) Solo se arma la vuelta')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        legs, tr = ida_y_vuelta('madrid', 'barcelona'); J = jornadas(legs)
        ya = [PALACIO, 'm-plazamayor', 'm-sol', 'm-almudena', 'm-debod', 'm-alcala', 'm-cibeles', PRADO]
        assign = [{'uid': f'u{n}', 'id': i, 'day': n // 2} for n, i in enumerate(ya)]   # dos por día en los cuatro primeros días
        s, args = armar(pg, legs, tr, todos=False, assign=assign)
        m = de(args, 'madrid'); vuelta = [j['k'] for j in J if j['leg'] == 'L3']
        chk(len(m) == 1 and m[0]['dates'] == [j['date'] for j in J if j['leg'] == 'L3'], 'H: solo se arman los días de la vuelta', [x['dates'] for x in m])
        por = de_ciudad(s, legs, 'madrid'); rep = repetidos(por)
        chk(not rep, 'H: lo que ya estaba en los primeros días no se repite en la vuelta', rep)
        chk(all(i in [x for k in range(4) for x in por.get(k, [])] for i in ya), 'H: los primeros días quedan como estaban', {k: por.get(k) for k in range(4)})
        chk(all(por.get(k) for k in vuelta), 'H: los días de la vuelta quedan con visitas', {k: por.get(k) for k in vuelta})
        chk(not errs, 'H: sin errores de página', errs[:3])
        pg.context.close()

    @sec('I. (control) Un viaje sin vuelta')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        legs = [leg('L1', 'madrid', '2027-01-19', '2027-01-22'), leg('L2', 'barcelona', '2027-01-22', '2027-01-25')]
        s, args = armar(pg, legs, {'L1>L2': tren('2027-01-22')})
        chk([x['city'] for x in args] == ['madrid', 'barcelona'] and [len(x['dates']) for x in args] == [4, 4], 'I: una llamada por ciudad, en el orden del viaje, cada una con sus cuatro fechas', [(x['city'], x['dates']) for x in args])
        chk(not repetidos(de_ciudad(s, legs, 'madrid')) and not repetidos(de_ciudad(s, legs, 'barcelona')), 'I: nada repetido en ninguna de las dos')
        chk(all(de_ciudad(s, legs, c) for c in ('madrid', 'barcelona')), 'I: las dos ciudades quedan con visitas')
        chk(not errs, 'I: sin errores de página', errs[:3])
        pg.context.close()

    chk(not any(todos), 'sin errores de página', [e for errs in todos for e in errs][:3])
    print('PAGEERR total:', sum(len(e) for e in todos))
    b.close()
