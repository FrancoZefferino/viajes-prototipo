# tiempo-maximo: 900
# v58.49 · Red de seguridad de «Planificación inteligente»: el asistente cambió de forma (3 pasos, subpantallas) pero el armado tiene que
# recibir EXACTAMENTE lo mismo que con el asistente de la v58.48. Antes de reescribirlo se grabó, para los 14 casos de wz_casos.py, qué le llegaba
# al planificador en cada ciudad (límites por día, ritmo, horarios, excluidos, imprescindibles, excursiones, entradas, tope por persona…),
# el «no antes de las…» de cada día y lo que quedaba guardado con el viaje (assets/wz_parity.json). Acá se manejan los mismos casos
# por la pantalla nueva y se compara dato por dato. El tiempo de cálculo no se compara (depende de la máquina): se mira lo que entra, no el itinerario.
#
# v58.72 · El asistente trae puesto lo recomendado (09:00 a 19:30, o a 20:30 en Intenso, y «Paseos a pie» según los intereses): es un cambio pedido, y
# lo grabado es de cuando venía 09:30, sin límite y sin paseos. La comparación se hace en dos partes, para no aflojarla:
#   1) los 14 casos, poniendo A MANO lo que antes venía puesto (salvo lo que el caso ya cambia): el armado tiene que recibir lo mismo que antes;
#   2) 5 casos sin tocar nada de eso: lo único distinto de lo grabado tiene que ser lo que ahora viene puesto (ver con_lo_puesto), dato por dato.
import sys, json, copy; sys.path.insert(0, '/tmp/h8')
from datetime import date
from h import *
from wz_casos import CASOS, resumen
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:420]))
def S(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
GRABADO = json.load(open('/tmp/h8/assets/wz_parity.json'))
# v58.50: las tiendas salen del planificador inteligente (decisión de Franco del 23/12/2026). El caso «actividades» se grabó con «Compras» prendido
# (1 tienda por día); el asistente ya no tiene ese interruptor, así que lo esperado para ese caso pasa a ser 0 tiendas por día. Es lo único que se ajusta
# de lo grabado: lo demás del caso (paseos 2, límites, horarios…) se sigue comparando dato por dato, y en los otros 13 casos las tiendas ya iban en 0.
for _a in GRABADO['actividades']['args']:
    assert _a['perDay']['tienda'] == 1, 'lo grabado para «actividades» tenía 1 tienda por día'
    _a['perDay']['tienda'] = 0
assert all(a['perDay']['tienda'] == 0 for c in GRABADO.values() for a in c['args']), 'ningún caso espera tiendas en el armado'


def dif(a, b, ruta=''):
    """Dónde difieren dos resultados (hasta 4 lugares), para que la falla diga qué dato cambió."""
    if type(a) != type(b): return [f'{ruta}: {a!r} ≠ {b!r}']
    if isinstance(a, dict):
        out = []
        for k in sorted(set(a) | set(b), key=str):
            if k not in a or k not in b: out.append(f'{ruta}.{k}: {a.get(k, "(falta)")!r} ≠ {b.get(k, "(falta)")!r}')
            else: out += dif(a[k], b[k], f'{ruta}.{k}')
        return out[:4]
    if isinstance(a, list):
        if len(a) != len(b): return [f'{ruta}: {len(a)} elementos ≠ {len(b)}: {a!r} ≠ {b!r}']
        out = []
        for i, (x, y) in enumerate(zip(a, b)): out += dif(x, y, f'{ruta}[{i}]')
        return out[:4]
    return [] if a == b else [f'{ruta}: {a!r} ≠ {b!r}']


def manejar(pg, ops, como_antes=True):
    """Lo que elige la persona en cada caso, por la pantalla nueva: paso 1 (ritmo), paso 2 (horarios y días) y paso 3 (visitas)."""
    if ops.get('pace'): pg.evaluate("v => document.querySelector('.wz input[name=pf_pace][value=' + v + ']').click()", ops['pace'])
    wz_seguir(pg)
    gen = ops.get('gen') or {}
    if como_antes or gen: wz_general(pg, desde=gen.get('from') or '09:30', maxima=gen.get('hard') or False)
    for k, d in (ops.get('days') or {}).items():
        completa = d.get('mode') == 'fill'   # en un día que se completa, la hora es «Sumar visitas desde las»
        wz_dia(pg, k, on=d.get('on'), modo=d.get('mode'), sumar=d.get('from') if completa else None, desde=None if completa else d.get('from'), maxima=d.get('hard'))
    wz_seguir(pg)
    if 'per' in ops or 'strict' in ops: wz_limites(pg, ops.get('per'), ops.get('strict'))
    if ops.get('walks'):
        assert not pg.is_disabled('#w_paseos'), 'esta ciudad no tiene paseos'
        pg.check('#w_paseos'); pg.wait_for_timeout(100); wz_contador(pg, 'paseo', ops['walks'])
    elif como_antes: pg.uncheck('#w_paseos'); pg.wait_for_timeout(100)
    if ops.get('free'): wz_gratis(pg, bool(ops.get('outside')))
    if 'cap' in ops: wz_tope(pg, ops['cap'])   # por persona: el asistente guarda el total del grupo, como antes
    if ops.get('exc'): wz_excursiones(pg, ops['exc'])
    if ops.get('must'): wz_elegir(pg, 'must', ops['must'])
    if ops.get('excl'): wz_elegir(pg, 'excl', ops['excl'])


def parte(r, claves): return [{k: a.get(k) for k in claves} for a in r['args']]


# v58.59 · Caminatas 6A (reparto del cansancio): el armado recibe DOS datos más que con el asistente de la v58.48, y ninguno otro:
#   nums     qué día DEL VIAJE es cada día que se arma (los días 3, 6 y 9 del viaje son los que menos se caminan, contados sobre el viaje entero)
#   profile  las preferencias de caminata y movilidad de esa ciudad, para medir cada día con el mismo número «A pie» que muestra la app
# No existían cuando se grabó wz_parity.json, así que no se comparan con lo grabado: se comprueban contra lo que tienen que valer (el número de
# día sale de las fechas del viaje; las preferencias, de lo guardado con el viaje) y recién después se apartan, para que «nada más cambió» siga
# comparando todo lo demás dato por dato, igual que antes. Un tercer dato nuevo, o uno de estos dos mal armado, hace fallar la prueba.
INICIO = date.fromisoformat('2027-01-19')   # el primer día del viaje en los 14 casos (wz_casos.py)


def datos_del_reparto(n, r, estado):
    for a in r['args']:
        ciudad = a.get('city')
        esperado = [(date.fromisoformat(f) - INICIO).days + 1 for f in a.get('dates') or []]
        chk(len(esperado) > 0 and a.get('nums') == esperado, f'{n}: el armado recibe qué día del viaje es cada día de {ciudad} (v58.59, reparto del cansancio)', [a.get('nums'), esperado])
        pref = (estado.get('cityPrefs') or {}).get(ciudad) or estado.get('prefs') or {}
        esperado = {k: pref[k] for k in ('fitness', 'priority', 'move') if pref.get(k) is not None}
        recibido = {k: v for k, v in (a.get('profile') or {}).items() if v is not None}
        chk('fitness' in esperado and 'priority' in esperado and recibido == esperado, f'{n}: el armado recibe las preferencias de caminata de {ciudad} (v58.59, para medir el «A pie» de cada día)', [recibido, esperado])
        a.pop('nums', None); a.pop('profile', None)


# v58.67 · «Se suma solo» (lib/alpaso.js): un tercer dato nuevo, que viaja solo cuando hay algo que mandar:
#   yaVisita  lo que el viaje ya visita en esa ciudad fuera de lo que arma esta llamada (las visitas que se conservan y lo que tiene entrada),
#             para no sumar al paso algo que quede pegado (100 m) a eso
# Como los otros dos, no existía cuando se grabó wz_parity.json: se comprueba contra lo que tiene que valer (las visitas del caso que siguen en el
# viaje, con su mismo `uid`, y los lugares con entrada) y recién después se aparta. Sin nada que mandar, el dato no tiene que estar.
def lo_que_ya_visita(n, r, estado, caso):
    antes = {a['uid']: a['id'] for a in (caso['setup'].get('assign') or []) if a.get('uid')}
    quedan = {antes[e['uid']] for e in (estado.get('assign') or []) if e.get('uid') in antes}
    todos = sorted(quedan | {t['placeId'] for t in (estado.get('tickets') or [])})
    for a in r['args']:
        ya = a.pop('yaVisita', None)
        if len(r['args']) == 1:
            chk((ya is None and not todos) or (ya is not None and sorted(ya) == todos), f'{n}: el armado recibe lo que el viaje ya visita (lo que se conserva y lo que tiene entrada), o nada si no hay (v58.67)', [ya, todos])
        else:
            chk(ya is None or (len(ya) > 0 and set(ya) <= set(todos)), f'{n}: en {a.get("city")}, lo que el armado recibe como ya visitado es del viaje, o no viaja el dato (v58.67)', [ya, todos])


# v58.68 · Paseos típicos (lib/zonas.js, src/data/tipicos.js): un cuarto dato nuevo, que también viaja solo cuando hay algo que mandar:
#   tipicos   los paseos típicos de esa ciudad, en orden de prioridad, si en esa ciudad se pidieron paseos (perDay.paseo > 0) y tiene su lista
# Tampoco existía cuando se grabó wz_parity.json: se comprueba contra lo que tiene que valer (la lista aprobada por Franco el 30/12/2026,
# copiada acá a propósito: si alguien cambia el dato, esta prueba lo dice) y recién después se aparta. Sin paseos pedidos, o en una ciudad
# sin lista, el dato no tiene que estar: el armado recibe exactamente lo de siempre.
TIPICOS = {'madrid': ['w-m-granvia', 'w-m-retiro', 'w-m-austrias'], 'paris': ['w-sena', 'w-montmartre', 'w-champs'], 'roma': ['w-r-centro', 'w-r-antigua', 'w-r-trastevere'],
           'praga': ['w-p-real', 'w-p-petrin', 'w-p-josefov'], 'viena': ['w-vi-ring', 'w-vi-centro', 'w-vi-schonbrunn'], 'salzburgo': ['w-salzburgo-altstadt', 'w-salzburgo-monchsberg']}
def los_tipicos(n, r):
    for a in r['args']:
        tip = a.pop('tipicos', None)
        espera = TIPICOS.get(a.get('city'), []) if ((a.get('perDay') or {}).get('paseo') or 0) > 0 else []
        chk((tip is None and not espera) or (tip is not None and tip == espera), f'{n}: en {a.get("city")}, el armado recibe los paseos típicos solo si se pidieron paseos y la ciudad tiene su lista (v58.68)', [tip, espera])


# v58.72 · `general`: un dato nuevo en cada día, que viaja solo si su hora de terminar es la del horario general (la de todos los días) y no una propia
# ni la de un traslado. Como los otros, se comprueba contra lo que tiene que valer y recién después se aparta.
# v58.74 · `desdeGeneral`: lo mismo con la hora de EMPEZAR, y viaja solo si es la general y es después de las 09:30 (el caso «general»: 10:00). Un día con su propia
# hora («horarios»: 11:00), uno que se completa («completar»: 14:00) o el de la llegada («dos_ciudades»: 18:30) no lo llevan.
def la_hora_general(n, r, caso):
    gen = caso['ops'].get('gen') or {}; hard = gen.get('hard'); tarde = (gen.get('from') or '09:30') > '09:30'
    for a in r['args']:
        tiene = [s.pop('general', None) for s in a['slots']]
        chk(tiene == [True if hard else None] * len(a['slots']), f'{n}: en {a.get("city")}, el armado sabe si la hora de terminar es la general (v58.72)', tiene)
        desde = [s.pop('desdeGeneral', None) for s in a['slots']]
        chk(desde == [True if tarde else None] * len(a['slots']), f'{n}: en {a.get("city")}, el armado sabe si todos los días empiezan después de las 09:30 por la hora general (v58.74)', desde)


# v58.72 · Lo grabado, con lo que ahora viene puesto y nada más: los días que iban de 09:30 a «sin límite» van de 09:00 a la hora recomendada para el
# ritmo (`general`), un día que se completa conserva su «desde» y suma esa hora, y los paseos van 1 por día (en todos estos casos el interés es 3).
SIN_TOCAR = ('base', 'guardados', 'completar', 'elecciones', 'traslado_omitido')
def con_lo_puesto(r, caso):
    r = copy.deepcopy(r); hasta = 1230 if caso['ops'].get('pace') == 'intenso' else 1170
    propios = {int(k.split(':')[1]) for c in ('limits', 'starts') for k in (caso['setup'].get('extra') or {}).get(c, {})}
    for a in r['args']:
        a['perDay']['paseo'] = 1
        for i, s in enumerate(a['slots']):
            if i in propios or 'until' in s and s['until'] is not None: continue
            if s['from'] == 570: s['from'] = 540
            s['until'] = hasta; s['general'] = True
    return r


with sync_playwright() as p:
    b = browser(p)
    for c, sin_tocar in [(c, False) for c in CASOS] + [(c, True) for c in CASOS if c['n'] in SIN_TOCAR]:
        n = c['n']; antes = GRABADO[n]
        if sin_tocar: antes = con_lo_puesto(antes, c); n += ' (sin tocar nada)'
        pg, errs = mk(b, 390)
        try:
            pg.route('**/api.frankfurter.*/**', lambda r: r.abort())   # sin cotizaciones nuevas: el tope no depende del día en que se corre
            if c.get('ajustes'):
                pg.goto('http://localhost:5240/'); pg.evaluate("s => localStorage.setItem('viajes-settings-v1', JSON.stringify(s))", c['ajustes'])
            setup(pg, **c['setup'])
            wz_abrir(pg, 1, ms=1)
            manejar(pg, c['ops'], not sin_tocar)
            pg.wait_for_timeout(420)   # «Generar itinerario» no responde en los primeros 0,4 s de la pantalla (doble toque)
            pg.click('#wgo'); pg.wait_for_function("!document.getElementById('thinking') && App._wz", timeout=120000); pg.wait_for_timeout(700)
            estado = S(pg); ahora = resumen(pg.evaluate("App._wz"), estado)
        except Exception as e:
            FAIL(f'{n}: no se pudo armar con el asistente nuevo: ' + str(e).strip().splitlines()[0][:220]); pg.context.close(); continue
        datos_del_reparto(n, ahora, estado)   # v58.59: los dos datos nuevos se comprueban aparte y se apartan (ver arriba)
        lo_que_ya_visita(n, ahora, estado, c)   # v58.67: lo mismo con «yaVisita»
        los_tipicos(n, ahora)                   # v58.68: y con «tipicos»
        if sin_tocar:
            # las 09:00 quedan como hora de empezar de cada día que se armó con ellas (y solo de esos)
            esperan = {k: v for k, v in antes['starts'].items() if v is not None}
            arman = {k: s['from'] for a in antes['args'] for k, s in [(str((date.fromisoformat(f) - INICIO).days), s) for f, s in zip(a['dates'], a['slots'])]}
            chk(len([v for v in ahora['starts'].values() if v == 540]) == len([v for v in arman.values() if v == 540]) and all(ahora['starts'].get(k) == v for k, v in esperan.items()), f'{n}: las 09:00 quedan en los días armados con ellas; las horas que ya tenía el viaje no se tocan', [ahora['starts'], esperan, arman])
            antes['starts'] = ahora['starts']; antes['guardado']['starts'] = ahora['guardado']['starts']
        else: la_hora_general(n, ahora, c)      # v58.72: y con «general»
        for que, claves in (('qué ciudades y qué días se arman', ('city', 'days', 'dates', 'start', 'center', 'hotel', 'noFree')),
                            ('máximos por día, ritmo y si los límites son flexibles', ('perDay', 'pace', 'slack')),
                            ('desde y hasta cuándo se arma cada día, y qué visitas se conservan', ('slots',)),
                            ('excluidos, imprescindibles, excursiones y favoritos', ('exclude', 'must', 'excursions', 'favs')),
                            ('solo gratuitas, visitas exteriores y tope por persona', ('freeBias', 'freeOnly', 'exterior', 'dayBudget')),
                            ('entradas compradas', ('tickets',))):
            x, y = parte(ahora, claves), parte(antes, claves)
            chk(x == y, f'{n}: el armado recibe lo mismo que antes · {que}', dif(x, y))
        for que, k in (('el «no antes de las…» de cada día', 'after'), ('la hora máxima de cada día', 'limits'), ('los días que arrancan antes de las 09:30', 'starts')):
            chk(ahora[k] == antes[k], f'{n}: igual que antes · {que}', dif(ahora[k], antes[k]))
        chk(ahora['guardado'] == antes['guardado'], f'{n}: queda guardado lo mismo que antes (horarios por día, imprescindibles, excluidos, excursiones, tope)', dif(ahora['guardado'], antes['guardado']))
        chk(ahora == antes, f'{n}: nada más cambió en lo que recibe el armado', dif(ahora, antes))
        chk(not errs, f'{n}: sin errores en la consola', errs[:2])
        pg.context.close()
    b.close()
