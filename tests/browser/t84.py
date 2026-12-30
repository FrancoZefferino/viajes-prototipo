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
#    (Con el mismo alojamiento, o sin ninguno, lo comprueba t78, sección J.) Lo de arriba del funicular no se reparte entre las dos estadías.
# E2. Lo mismo con «Paseos a pie» prendido: el paseo del pueblo queda excluido de la segunda llamada (apagados, ya lo estaba por no pedirse).
# E3. El pueblo con una entrada para lo de arriba en la vuelta: la primera estadía no sube y todo lo de arriba queda el día de la entrada.
# F. Una entrada para el día de la vuelta: el lugar queda ese día y solo ese día (juntas y con alojamientos distintos).
# G. Un imprescindible queda una sola vez en el viaje.
# H. (control) Si solo se arma la vuelta, lo de los primeros días no se repite: ya era así.
# I. (control) Un viaje sin vuelta se arma como siempre: una llamada por ciudad, cada una con sus fechas, sin nada excluido de más.
# E4. El pueblo cuando las dos estadías suben (un imprescindible arriba en la ida y una entrada en la vuelta): el mirador obligatorio no se pierde.
# J. Cambio de alojamiento sin salir de la ciudad, con una entrada ese día: dos llamadas, el lugar una sola vez (en el día de su entrada), nada repetido.
# K. Una excursión de día completo queda una sola vez (antes, una en la ida y otra en la vuelta) y en un día sin traslado, también con el
#    tren de salida a la tarde: con una excursión elegida las dos estadías se arman aparte.
# Lo que devolvió cada llamada antes del repaso final se lee de App._wz.puso (el repaso de horarios puede cambiar después una visita por otra).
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
    args, puso = (pg.evaluate("App._wz && App._wz.args") or []), (pg.evaluate("App._wz && App._wz.puso") or [])
    for i, a in enumerate(args): a['_puso'] = [raiz(x) for x in puso[i]] if i < len(puso) else None   # lo que devolvió esa llamada, antes del repaso final
    return estado(pg), args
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
        # se mira lo que devolvió la primera llamada (no el itinerario final: el repaso de horarios puede cambiar después una visita por otra)
        por = de_ciudad(s, legs, 'madrid'); ida = (m[0].get('_puso') or []) if m else []
        falta = [i for i in ida if len(m) == 2 and i not in m[1]['exclude']]
        chk(len(m) == 2 and len(ida) >= 6 and not falta, 'C: la segunda llamada trae excluido todo lo que puso la primera', falta or len(ida))
        puso2 = m[1].get('_puso') if len(m) == 2 else None
        chk(puso2 is not None and len(puso2) >= 2 and not (set(puso2) & set(ida)), 'C: la segunda llamada devuelve lugares nuevos, ninguno de los que puso la primera', sorted(set(puso2 or []) & set(ida)) or puso2)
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
        puso2 = h[1].get('_puso') if len(h) == 2 else None; sube2 = [i for i in (puso2 or []) if i in ARRIBA_H]
        chk(puso2 is not None and not sube2, 'E: la segunda llamada no vuelve a subir: no devuelve nada de arriba', sube2 if puso2 is not None else 'no se sabe qué devolvió la llamada')
        chk(len(en1) + len(en3) >= 1 and not (en1 and en3), 'E: en el itinerario, lo de arriba queda en una sola de las dos estadías', arriba)
        faltan = [i for i in ARRIBA_H if len(h) == 2 and i not in h[1]['exclude']]
        chk(len(h) == 2 and not faltan, 'E: la segunda llamada trae excluidos los cinco lugares de arriba, también los que la primera no puso', faltan)
        chk(not errs, 'E: sin errores de página', errs[:3])
        pg.context.close()

    @sec('E2. El mismo pueblo con «Paseos a pie» prendido')
    def _():
        # con los paseos apagados, el paseo del pueblo ya queda fuera de la segunda llamada por no haberse pedido paseos; prendidos, solo lo
        # saca la regla de la vuelta (hasta la v58.65 esto lo miraba t78, sección J, cuando el pueblo sin alojamiento eran dos llamadas)
        pg, errs = mk(b, 390); todos.append(errs)
        legs = [leg('L1', 'hallstatt', '2027-03-09', '2027-03-11', HH1), leg('L2', 'viena', '2027-03-11', '2027-03-13'), leg('L3', 'hallstatt', '2027-03-13', '2027-03-15', HH2)]
        tr = {'L1>L2': {'type': 'tren', 'depT': '09:00', 'arrT': '13:00', 'arrDate': '2027-03-11'}, 'L2>L3': {'type': 'tren', 'depT': '09:00', 'arrT': '13:00', 'arrDate': '2027-03-13'}}
        def prender(pg): pg.check('#w_paseos'); pg.wait_for_timeout(150)
        s, args = armar(pg, legs, tr, antes=prender)
        h = de(args, 'hallstatt')
        chk([x.get('paseoFijo') for x in h] == [W_HALL, None], 'E2: con «Paseos a pie» prendido el paseo del pueblo va fijo solo en la primera llamada', [x.get('paseoFijo') for x in h])
        chk(len(h) == 2 and h[0]['perDay'].get('paseo', 0) > 0 and W_HALL not in h[0]['exclude'] and W_HALL in h[1]['exclude'], 'E2: con paseos pedidos, la segunda llamada trae el paseo del pueblo excluido', [(x['perDay'].get('paseo'), W_HALL in x['exclude']) for x in h])
        ps = [a['day'] for a in s['assign'] if raiz(a['id']) == W_HALL]
        chk(len(ps) == 1, 'E2: el paseo del pueblo queda una sola vez en el viaje', ps)
        rep = repetidos(de_ciudad(s, legs, 'hallstatt'))
        chk(not rep, 'E2: ningún lugar de Hallstatt queda en más de un día', rep)
        chk(not errs, 'E2: sin errores de página', errs[:3])
        pg.context.close()

    @sec('E3. El pueblo con una entrada para lo de arriba en la vuelta')
    def _():
        # la entrada a la mina de sal (arriba del funicular) es para un día de la segunda estadía: la primera no sube (ni siquiera por el
        # mirador obligatorio) y todo lo de arriba queda el día de la entrada
        pg, errs = mk(b, 390); todos.append(errs)
        legs = [leg('L1', 'hallstatt', '2027-03-09', '2027-03-11', HH1), leg('L2', 'viena', '2027-03-11', '2027-03-13'), leg('L3', 'hallstatt', '2027-03-13', '2027-03-15', HH2)]
        tr = {'L1>L2': {'type': 'tren', 'depT': '09:00', 'arrT': '13:00', 'arrDate': '2027-03-11'}, 'L2>L3': {'type': 'tren', 'depT': '09:00', 'arrT': '13:00', 'arrDate': '2027-03-13'}}
        MINA, MIRADOR = 'wd-osmn4766732678', 'wd-osmn7570123878'
        k_ent = [j['k'] for j in jornadas(legs) if j['leg'] == 'L3' and j['date'] == '2027-03-14'][0]
        tk = [{'id': 't1', 'placeId': MINA, 'date': '2027-03-14', 'time': '11:00', 'provider': 'Salzwelten', 'qty': 2, 'price': 40, 'code': 'ABC123', 'holder': 'Franco'}]
        s, args = armar(pg, legs, tr, tickets=tk)
        h = de(args, 'hallstatt')
        chk(len(h) == 2 and MIRADOR not in h[0]['must'] and MIRADOR in h[1]['must'], 'E3: el mirador obligatorio se le pide a la estadía que tiene la entrada, no a la primera', [x['must'] for x in h])
        puso1 = h[0].get('_puso') if len(h) == 2 else None; sube1 = [i for i in (puso1 or []) if i in ARRIBA_H]
        chk(puso1 is not None and not sube1, 'E3: la primera llamada no sube: no devuelve nada de arriba', sube1 if puso1 is not None else 'no se sabe qué devolvió la llamada')
        arriba = {a['id']: a['day'] for a in s['assign'] if a['id'] in ARRIBA_H}
        chk(arriba.get(MINA) == k_ent, 'E3: la mina de sal queda el día de su entrada', arriba)
        chk(arriba and set(arriba.values()) == {k_ent}, 'E3: todo lo de arriba queda ese mismo día (una sola subida en el viaje)', arriba)
        chk(not repetidos(de_ciudad(s, legs, 'hallstatt')), 'E3: ningún lugar de Hallstatt queda en más de un día', repetidos(de_ciudad(s, legs, 'hallstatt')))
        chk(not errs, 'E3: sin errores de página', errs[:3])
        pg.context.close()

    @sec('E4. El pueblo cuando las dos estadías suben')
    def _():
        # la torre de arriba es imprescindible (la pone la primera estadía) y la mina tiene entrada en la vuelta: suben las dos.
        # El mirador obligatorio no se puede perder: se le pide a la estadía de la entrada, que sube igual
        pg, errs = mk(b, 390); todos.append(errs)
        legs = [leg('L1', 'hallstatt', '2027-03-09', '2027-03-11', HH1), leg('L2', 'viena', '2027-03-11', '2027-03-13'), leg('L3', 'hallstatt', '2027-03-13', '2027-03-15', HH2)]
        tr = {'L1>L2': {'type': 'tren', 'depT': '09:00', 'arrT': '13:00', 'arrDate': '2027-03-11'}, 'L2>L3': {'type': 'tren', 'depT': '09:00', 'arrT': '13:00', 'arrDate': '2027-03-13'}}
        MINA, MIRADOR, TORRE = 'wd-osmn4766732678', 'wd-osmn7570123878', 'wd-Q2174349'
        k_ent = [j['k'] for j in jornadas(legs) if j['leg'] == 'L3' and j['date'] == '2027-03-14'][0]
        tk = [{'id': 't1', 'placeId': MINA, 'date': '2027-03-14', 'time': '11:00', 'provider': 'Salzwelten', 'qty': 2, 'price': 40, 'code': 'ABC123', 'holder': 'Franco'}]
        s, args = armar(pg, legs, tr, tickets=tk, antes=lambda pg: wz_elegir(pg, 'must', [TORRE]))
        h = de(args, 'hallstatt')
        chk(len(h) == 2 and [MIRADOR in x['must'] for x in h] == [False, True], 'E4: el mirador obligatorio se le pide a la estadía de la entrada', [x['must'] for x in h])
        arriba = {a['id']: a['day'] for a in s['assign'] if a['id'] in ARRIBA_H}
        chk(arriba.get(MIRADOR) == k_ent and arriba.get(MINA) == k_ent, 'E4: el mirador obligatorio queda en el itinerario, el día de la entrada a la mina', arriba)
        chk(TORRE in arriba, 'E4: la torre, pedida como imprescindible, queda en el itinerario', arriba)
        chk(not repetidos(de_ciudad(s, legs, 'hallstatt')), 'E4: ningún lugar de Hallstatt queda en más de un día', repetidos(de_ciudad(s, legs, 'hallstatt')))
        chk(not errs, 'E4: sin errores de página', errs[:3])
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
        # sin vuelta no hay nada «tomado por otra estadía»: en un viaje recién creado lo único excluido son los paseos que no se pidieron
        fuera = set(pg.evaluate("App._wz && App._wz.fuera") or [])   # los paseos que no se pidieron (la app los deja fuera de la búsqueda)
        de_mas = [(x['city'], i) for x in args for i in x['exclude'] if i not in fuera]
        chk(bool(args) and not de_mas, 'I: ninguna llamada trae excluido nada de más (a lo sumo, los paseos que no se pidieron)', de_mas[:6])
        chk(not errs, 'I: sin errores de página', errs[:3])
        pg.context.close()

    @sec('J. Cambio de alojamiento sin salir de la ciudad, con una entrada ese día')
    def _():
        # Madrid del 19 al 22 en un hotel y del 22 al 24 en otro: el 22 está en las dos estadías (dos llamadas, la fecha no se junta).
        # La entrada de ese día la reciben las dos: cada una arma su parte del día sabiendo que a esa hora está la visita. En el itinerario
        # el lugar queda una sola vez, en el día del viaje de la entrada. Con el Prado a las 16:00 ya era así (la copia no entraba por horario);
        # con el Palacio Real a las 12:00 la copia entraba y el lugar quedaba dos veces el mismo día.
        for lugar, nombre, hora in ((PRADO, 'el Museo del Prado', '16:00'), (PALACIO, 'el Palacio Real', '12:00')):
            pg, errs = mk(b, 390); todos.append(errs)
            legs = [leg('L1', 'madrid', '2027-01-19', '2027-01-22', H1), leg('L2', 'madrid', '2027-01-22', '2027-01-24', H2)]
            tr = {'L1>L2': {'type': 'auto', 'depT': '11:00', 'arrT': '11:30', 'arrDate': '2027-01-22'}}
            tk = [{'id': 't1', 'placeId': lugar, 'date': '2027-01-22', 'time': hora, 'provider': 'Tiqets', 'qty': 2, 'price': 30, 'code': 'ABC123', 'holder': 'Franco'}]
            s, args = armar(pg, legs, tr, tickets=tk)
            m = de(args, 'madrid'); tag = f'J ({nombre}, {hora})'
            chk(len(m) == 2 and [len(x['dates']) for x in m] == [4, 3], f'{tag}: la fecha repetida no se junta: dos llamadas (4 y 3 días)', [x['dates'] for x in m])
            dias = [a['day'] for a in s['assign'] if a['id'] == lugar]
            chk(dias == [3], f'{tag}: el lugar con entrada el día del cambio queda una sola vez, en el día de su entrada', dias)
            chk(len(m) == 2 and [len([t for t in x['tickets'] if t['placeId'] == lugar]) for x in m] == [1, 1], f'{tag}: las dos llamadas saben de la entrada (cada una arma su parte del día alrededor de esa hora)', [[t['date'] for t in x['tickets']] for x in m])
            puso1, puso2 = (m[0].get('_puso'), m[1].get('_puso')) if len(m) == 2 else (None, None)
            chk(puso1 is not None and puso2 is not None and not ((set(puso1) & set(puso2)) - {lugar}), f'{tag}: fuera de la entrada, la segunda llamada no devuelve nada de lo que puso la primera', sorted((set(puso1 or []) & set(puso2 or [])) - {lugar}))
            rep = repetidos(de_ciudad(s, legs, 'madrid'))
            chk(not rep, f'{tag}: ningún lugar de Madrid queda en más de un día', rep)
            chk(not errs, f'{tag}: sin errores de página', errs[:3])
            pg.context.close()

    @sec('K. Una excursión, una sola vez y en un día sin traslado')
    def _():
        # el armado reparte las excursiones contando días seguidos: con una excursión elegida, las dos estadías de la ciudad se arman aparte
        # (como con alojamientos distintos). La excursión va en la primera, en uno de sus días enteros, y la segunda no la repite. Con el
        # tren a las 18:30 el día de salida cuenta como día entero para el armado: juntas, la excursión caía ese día.
        for nombre, salida, llegada in (('tren a las 09:00', '09:00', '11:30'), ('tren a las 18:30', '18:30', '21:00')):
            pg, errs = mk(b, 390); todos.append(errs)
            legs, tr = ida_y_vuelta('madrid', 'barcelona'); J = jornadas(legs)
            tr = dict(tr); tr['L1>L2'] = {'type': 'tren', 'depT': salida, 'arrT': llegada, 'arrDate': legs[0]['end']}
            s, args = armar(pg, legs, tr, antes=lambda pg: wz_excursiones(pg, ['m-toledo']))
            m = de(args, 'madrid'); tag = f'K ({nombre})'
            chk([len(x['dates']) for x in m] == [4, 2], f'{tag}: con una excursión elegida, las dos estadías de Madrid se arman aparte', [x['dates'] for x in m])
            chk(len(m) == 2 and 'm-toledo' in m[0]['excursions'] and 'm-toledo' in m[1]['exclude'], f'{tag}: la excursión se le pide a la primera y la segunda la trae excluida', [(x['excursions'], 'm-toledo' in x['exclude']) for x in m])
            dias = [a['day'] for a in s['assign'] if a['id'] == 'm-toledo']
            chk(len(dias) == 1, f'{tag}: Toledo queda una sola vez en el viaje', dias)
            compartidos = {j['k'] for j in J if sum(1 for x in J if x['date'] == j['date']) > 1}
            chk(len(dias) == 1 and dias[0] not in compartidos, f'{tag}: y no cae en un día de traslado', dias)
            solos = [k for k in dias if [a['id'] for a in s['assign'] if a['day'] == k] != ['m-toledo']]
            chk(not solos, f'{tag}: el día de la excursión no tiene otras visitas', {k: [a['id'] for a in s['assign'] if a['day'] == k] for k in solos})
            chk(not repetidos(de_ciudad(s, legs, 'madrid')), f'{tag}: ningún lugar de Madrid queda en más de un día', repetidos(de_ciudad(s, legs, 'madrid')))
            chk(not errs, f'{tag}: sin errores de página', errs[:3])
            pg.context.close()

    chk(not any(todos), 'sin errores de página', [e for errs in todos for e in errs][:3])
    print('PAGEERR total:', sum(len(e) for e in todos))
    b.close()
