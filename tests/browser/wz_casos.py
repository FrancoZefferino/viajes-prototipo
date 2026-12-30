# Casos para comparar lo que el asistente «Planificación inteligente» le pasa al armado (v58.49).
# Cada caso describe un viaje guardado (setup) y lo que elige la persona (ops), sin decir cómo se toca la pantalla:
# con esta misma lista se grabó el resultado del asistente de la v58.48 (assets/wz_parity.json) y t67.py lo compara con el de ahora.
#
# ops:
#   per      máximos por día {monumento, museo, parque}      strict   límites estrictos (True) o flexibles (False)
#   walks    incluir paseos a pie, con ese máximo por día    (hasta la v58.49 había también «shops», incluir compras: ver el caso «actividades»)
#   free     solo visitas gratuitas                          outside  respuesta al cartel de visitas exteriores
#   cap      tope diario POR PERSONA (en la moneda que se muestra)
#   gen      horario general {from, hard}: «Empezar a las» y, si hay «Hora máxima», su hora
#   days     por día (k desde 0): on (se planifica), from, hard (hora máxima), mode ('fill' completar · 'redo' replanificar)
#   exc / must / excl   excursiones, imprescindibles y lugares a excluir (ids)
#   pace     ritmo de viaje

MADRID = dict(city='madrid', s='2027-01-19', e='2027-01-23')   # 5 días: k de 0 a 4
PD = {'prefsDone': True}
EUR = {'cur': 'EUR'}   # moneda que se muestra = la de Madrid: el tope no depende del tipo de cambio


def _tk(i, pid, fecha, hora):
    return {'id': i, 'placeId': pid, 'date': fecha, 'time': hora, 'provider': 'Tiqets', 'qty': 2, 'price': 30, 'cur': '€', 'code': 'ABC' + i, 'holder': 'Franco'}


DOS = {'city': 'madrid', 'legs': [
    {'id': 'L1', 'city': 'madrid', 'start': '2027-01-19', 'end': '2027-01-22', 'hotel': {'lat': 40.4203, 'lng': -3.7058, 'label': 'Hotel Gran Vía'}},
    {'id': 'L2', 'city': 'roma', 'start': '2027-01-22', 'end': '2027-01-24', 'hotel': None}]}
ROMA_PROPIAS = {'fitness': 6, 'priority': 'equilibrado', 'pace': 'normal', 'interests': {'monumento': 5, 'museo': 1, 'paseo': 0, 'parque': 2}}

CASOS = [
    dict(n='base', setup=dict(**MADRID, extra=PD), ops={}),
    dict(n='limites', setup=dict(**MADRID, extra=PD), ops=dict(per={'monumento': 3, 'museo': 1, 'parque': 0}, strict=True)),
    # v58.50: las tiendas salen del planificador inteligente (decisión de Franco del 23/12/2026): este caso se grabó con «Compras» prendido;
    # el interruptor ya no existe, así que ahora solo prende los paseos (t67 espera 0 tiendas por día en lugar de la 1 que se había grabado).
    dict(n='actividades', setup=dict(**MADRID, extra=PD), ops=dict(walks=2)),
    dict(n='gratis', setup=dict(**MADRID, extra=PD), ops=dict(free=True, outside=False)),
    dict(n='gratis_exteriores', setup=dict(**MADRID, extra=PD), ops=dict(free=True, outside=True)),
    dict(n='tope', setup=dict(**MADRID, extra={**PD, 'budget': {'amount': None, 'cur': 'USD', 'people': 2, 'items': []}}), ajustes=EUR, ops=dict(cap=30)),
    dict(n='horarios', setup=dict(**MADRID, extra=PD),
         ops=dict(days={0: {'from': '08:00'}, 1: {'from': '11:00'}, 2: {'hard': '15:00'}, 3: {'on': False}})),
    dict(n='general', setup=dict(**MADRID, extra=PD), ops=dict(gen={'from': '10:00', 'hard': '17:00'})),
    # horarios que ya estaban guardados con el viaje (versiones anteriores): tienen que seguir valiendo sin tocar nada
    dict(n='guardados', setup=dict(**MADRID, extra={**PD, 'limits': {'L:1': 900}, 'starts': {'L:1': 480, 'L:3': 450}}), ops={}),
    dict(n='completar', setup=dict(**MADRID, extra=PD, assign=[
        {'uid': 'a1', 'id': 'm-prado', 'day': 0}, {'uid': 'a2', 'id': 'm-retiro', 'day': 0},
        {'uid': 'a3', 'id': 'm-palacio', 'day': 1, 'auto': True}, {'uid': 'a4', 'id': 'm-plazamayor', 'day': 1, 'auto': True}]),
         ops=dict(days={0: {'on': True, 'mode': 'fill', 'from': '14:00'}, 1: {'on': True, 'mode': 'redo'}})),
    dict(n='elecciones', setup=dict(**MADRID, extra=PD),
         ops=dict(exc=['m-toledo'], must=['m-prado', 'm-palacio'], excl=['m-bernabeu', 'm-retiro'], pace='intenso')),
    dict(n='entradas', setup=dict(**MADRID, extra=PD, tickets=[_tk('1', 'm-prado', '2027-01-21', '10:00'), _tk('2', 'm-palacio', '2027-01-20', '11:00')]),
         ops=dict(days={2: {'on': False}})),
    # Madrid 19–22 y Roma 22–24: el 22 se sale de Madrid a las 14:00 (se arma hasta las 11:00) y se llega a Roma a las 16:30 (se arma desde las 18:30).
    # k: Madrid 0 a 3, Roma 4 a 6. Roma tiene preferencias propias.
    # v58.64: el margen depende del medio y esas horas (3 h antes, 2 h después) hoy son las del avión: el traslado pasa de 'tren' a 'avion' para que lo
    # grabado en assets/wz_parity.json (until 660, from 1110) siga valiendo sin regrabarlo. Con 'tren' serían 13:00 y 17:30 (lo prueba t82).
    dict(n='dos_ciudades', setup=dict(**MADRID, extra={**PD, 'trip': DOS, 'cityPrefs': {'roma': ROMA_PROPIAS},
                                                       'transfers': {'L1>L2': {'type': 'avion', 'depT': '14:00', 'arrT': '16:30', 'arrDate': '2027-01-22'}}}),
         ops=dict(walks=1, days={5: {'hard': '18:00'}})),
    # el mismo viaje con el traslado omitido: las dos jornadas del 22 no se arman solas
    dict(n='traslado_omitido', setup=dict(**MADRID, extra={**PD, 'trip': DOS, 'transfers': {'L1>L2': {'skip': True}}}), ops={}),
]


# Lo que se compara de cada armado: lo que recibió el planificador en cada ciudad (sin el tiempo de cálculo, que depende de la prueba,
# y sin los paseos no pedidos, que dependen del catálogo), el «no antes de las…» de cada día y lo que queda guardado con el viaje.
def resumen(wz, estado):
    fuera = set(wz.get('fuera') or [])
    args = []
    for a in wz['args']:
        a = dict(a); a.pop('maxMs', None)
        a['exclude'] = sorted(x for x in a.get('exclude', []) if x not in fuera)
        args.append(a)
    ap = estado.get('autoPrefs') or {}
    return {'args': args, 'after': wz.get('after'), 'limits': wz.get('limits'), 'starts': wz.get('starts'),
            'guardado': {'limits': estado.get('limits') or {}, 'starts': estado.get('starts') or {},
                         'autoPrefs': {k: ap.get(k) for k in ('excursions', 'must', 'exclude', 'strict', 'freeFirst', 'outsideFree', 'dayCap')}}}
