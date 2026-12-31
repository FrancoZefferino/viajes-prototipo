# tiempo-maximo: 900
# v58.67 · Los paseos, sin vueltas de más (reglas 5, 6 y 7 del diseño de paseos; OK de Franco, 30/12/2026).
# A. Sin ida y vuelta por la misma calle (regla 7). Madrid, un día con Gran Vía, el Thyssen y el Prado: antes el paseo se cortaba para bajar al
#    museo y volver; ahora Gran Vía se hace entera y de Cibeles se va al Thyssen y al Prado. Lo que está sobre el paseo se sigue visitando al pasar.
# B. Sin rodeos inventados (regla 6). Con un servicio de rutas que, en los tramos cortos, devuelve un camino que va lejos y vuelve (el caso de
#    los Jardines de Sabatini: 90 m que llegaban como 1.278 m): ese tramo se estima como cualquier tramo sin ruta («aprox.»), en el mapa va
#    derecho y el «A pie» del día no suma el rodeo. Un tramo largo con una ruta normal se sigue usando tal cual. También al recargar (con la
#    ruta mala ya guardada en el teléfono, que es como le pasó a Franco).
# B2. Una vuelta de verdad se respeta: si la ruta larga de un tramo corto RODEA algo sin repetir camino (un canal), se usa tal cual.
# C. El paseo suma lo que tiene al paso (regla 5). El asistente en Madrid con «Paseos a pie»: lo que se suma solo queda en el día de un paseo
#    que lo tiene a 150 m o menos, es corto, se dice al terminar y nada se repite. Con «límites estrictos» ningún día pasa su máximo.
# C2. Con máximo de 1 monumento por día y sin museos ni parques (cupo del viaje: 3 monumentos; sobra tiempo): lo que está sobre un paseo se
#     suma igual, hasta la holgura del día, y se dice al terminar con el nombre de cada lugar.
# D. (control) Sin «Paseos a pie» no se suma nada y no aparece el aviso.
# E. Dos ciudades (Madrid y Barcelona, con su traslado): lo que se sumó al paso no se queda en un día sin su paseo, y el aviso nombra solo eso.
# F. Un día que no se rearma ya tiene la Fuente de Cibeles: el armado lo recibe («yaVisita») y no suma sola la Plaza de Cibeles, a 14 m.
# El planificador trabaja contra el reloj: en C y D no se compara el itinerario exacto, solo lo que tiene que valer siempre.
# Para correr una sola sección mientras se trabaja: T85_SOLO=A python3 tests/browser/t85.py
# En todas: sin errores de página.
import sys, json, os, re, math; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:700]))
SOLO = os.environ.get('T85_SOLO', '')
def sec(nombre):
    def deco(fn):
        if SOLO and nombre[0] not in SOLO: return
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:240])
    return deco

def hav(a, b):
    """km entre dos puntos (lat, lng)"""
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * 6371 * math.asin(math.sqrt(h))
def a_linea(p, linea):
    """km de un punto (lat, lng) a una línea [[lng, lat], …] (plano local: alcanza para unos cientos de metros)"""
    kx = 111.32 * math.cos(math.radians(p[0])); ky = 110.574; mejor = 1e9
    P = (p[1] * kx, p[0] * ky)
    for a, b in zip(linea, linea[1:]):
        A, B = (a[0] * kx, a[1] * ky), (b[0] * kx, b[1] * ky)
        dx, dy = B[0] - A[0], B[1] - A[1]; L = dx * dx + dy * dy
        t = 0 if L == 0 else max(0, min(1, ((P[0] - A[0]) * dx + (P[1] - A[1]) * dy) / L))
        mejor = min(mejor, math.hypot(P[0] - (A[0] + t * dx), P[1] - (A[1] + t * dy)))
    return mejor
def largo(linea): return sum(hav((a[1], a[0]), (b[1], b[0])) for a, b in zip(linea, linea[1:]))
def raiz(i): return i.split('#')[0]
def estado(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
# Un día como lo simula la app: cada parada con su lugar y el tramo con el que se llega
DIA = """d => { const p = App._plans[d]; if (!p || !p.sim) return null;
  return { walkKm: p.sim.walkKm, pasos: p.sim.steps.map(x => ({ id: x.id, nombre: x.it.name, cat: x.it.cat, lat: x.it.lat, lng: x.it.lng, visita: x.it.visit, tramo: !!(x.it.virtual && x.it.path),
    leg: x.leg ? { modo: x.leg.mode, km: x.leg.km, min: x.leg.min, recta: x.leg.straight, real: !!x.leg.real, de: [x.leg.from.lat, x.leg.from.lng], a: [x.leg.to.lat, x.leg.to.lng] } : null })) }; }"""
def dia(pg, d=0): return pg.evaluate(DIA, d)
def lista_del_dia(pg):
    pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(500); pg.evaluate("App.view(0)"); pg.wait_for_timeout(900)
    return pg.inner_text('#pbody')
def lineas(pg):
    pg.evaluate("App.tab('map')"); pg.wait_for_function("() => App._drawnLines() && App._drawnLines().length > 0"); pg.wait_for_timeout(700)
    return pg.evaluate("App._drawnLines(true)")
def linea_de(ls, leg):
    """La línea del mapa que une los dos puntos de ese tramo (por sus puntas)"""
    cerca = lambda c, p: hav((c[1], c[0]), p) < 0.004
    for l in ls:
        c = l.get('coords') or []
        if len(c) >= 2 and cerca(c[0], leg['de']) and cerca(c[-1], leg['a']): return c
    return None
def cerrar_ventanas(pg):
    for _ in range(6):
        v = pg.evaluate("(() => document.querySelector('#dlgback.open #dlg') ? 'dlg' : document.querySelector('#modal.open') ? 'modal' : null)()")
        if not v: break
        if v == 'dlg': pg.click('#dlgNo' if pg.locator('#dlgNo').count() else '#dlgYes')
        else: pg.keyboard.press('Escape')
        pg.wait_for_timeout(450)

GV = 'w-m-granvia'
DEBOD = 'w-m-debod'

# ---------- el servicio de rutas de mentira (sección B) ----------
N = {'osrm': 0, 'rodeos': 0}
FORMA = {'corta': 'vuelve'}   # cómo es la ruta larga de un tramo corto: 'vuelve' (va lejos y vuelve por el mismo camino) o 'rodea' (da la vuelta a algo)
def fn_caida(route): route.fulfill(status=503, content_type='application/json', body=json.dumps({'ok': False, 'error': 'not_configured'}))
def osrm_con_rodeos(route):
    """En un tramo de 250 m o menos devuelve un camino de más de 1,2 km: se va unos 610 m al norte y VUELVE POR EL MISMO CAMINO (el rodeo
    inventado, como el de Sabatini) o, con FORMA['corta'] = 'rodea', da la vuelta por el costado sin repetir camino (una vuelta de verdad,
    como la de un canal). En los demás tramos, la línea casi recta."""
    N['osrm'] += 1
    m = re.search(r'/route/v1/[a-z]+/([^?]+)', route.request.url)
    pts = [tuple(map(float, x.split(','))) for x in m.group(1).split(';')]   # (lng, lat)
    coords = [list(pts[0])]; km = 0
    for a, b in zip(pts, pts[1:]):
        recta = hav((a[1], a[0]), (b[1], b[0]))
        if recta <= 0.25 and len(pts) == 2:
            N['rodeos'] += 1
            if FORMA['corta'] == 'vuelve': tramo = [[a[0], a[1] + 0.0055], [a[0] + 0.00001, a[1]], list(b)]   # 610 m al norte y de vuelta al punto de salida
            else: tramo = [[a[0] - 0.0015, a[1] + 0.0055], [b[0] + 0.0015, b[1] + 0.0055], list(b)]            # sube por un lado, cruza y baja por el otro (a más de 100 m)
        else: tramo = [[(a[0] + b[0]) / 2 + 0.0002, (a[1] + b[1]) / 2 + 0.0002], list(b)]
        for q in tramo: km += hav((coords[-1][1], coords[-1][0]), (q[1], q[0])); coords.append(q)
    route.fulfill(status=200, content_type='application/json', body=json.dumps({'code': 'Ok', 'routes': [{'geometry': {'type': 'LineString', 'coordinates': coords}, 'distance': km * 1000}], 'waypoints': [{'distance': 3, 'location': list(p)} for p in pts]}))

with sync_playwright() as p:
    b = browser(p)

    @sec('A. Gran Vía con el Thyssen: sin ida y vuelta')
    def _():
        pg, errs = mk(b, 390)
        ids = [GV, 'm-espana', 'm-granvia', 'm-thyssen', 'm-cibeles', 'm-prado']
        setup(pg, 'madrid', '2027-01-19', '2027-01-20', assign=[{'id': i, 'day': 0} for i in ids])
        pg.wait_for_timeout(1200)
        D = dia(pg); pasos = D['pasos'] if D else []; orden = [x['id'] for x in pasos]
        traza = pg.evaluate(f"App._walkLine('{GV}')")
        tr = [i for i, x in enumerate(pasos) if x['tramo'] and raiz(x['id']) == GV]
        chk(sorted(set(map(raiz, orden))) == sorted(ids) and len(tr) >= 2 and traza and len(traza) > 10, 'A (control): el día trae Gran Vía (partida en tramos) y sus cinco lugares', orden)
        lejos = {x['id']: round(a_linea((x['lat'], x['lng']), traza) * 1000) for x in pasos if not x['tramo']}
        chk(lejos.get('m-thyssen', 0) >= 100 and lejos.get('m-granvia', 999) < 100 and lejos.get('m-cibeles', 999) < 100,
            'A (control): el Thyssen queda a 100 m o más del recorrido; Metrópolis y Cibeles, sobre él', lejos)
        entre = [orden[i] for i in range(tr[0], tr[-1]) if not pasos[i]['tramo']] if tr else ['?']
        chk('m-thyssen' not in entre and all(lejos.get(i, 999) < 100 for i in entre), 'A: Gran Vía no se corta para ir al Thyssen y volver: entre sus tramos solo se visita lo que está sobre el paseo', [orden, lejos])
        chk('m-granvia' in entre, 'A: lo que está sobre el paseo se sigue visitando al pasar (Metrópolis, entre dos tramos)', orden)
        i = orden.index('m-thyssen') if 'm-thyssen' in orden else -1
        vecinos = {orden[i - 1] if i > 0 else None, orden[i + 1] if 0 <= i < len(orden) - 1 else None}
        chk(vecinos == {'m-cibeles', 'm-prado'}, 'A: de Cibeles (una punta del paseo) se va al Thyssen y al Prado, sin volver a Gran Vía', orden)
        afuera = orden[:tr[0]] + orden[tr[-1] + 1:] if tr else []
        chk('m-thyssen' in afuera and 'm-prado' in afuera, 'A: el Thyssen y el Prado se visitan antes de empezar el paseo o después de terminarlo', orden)
        n = len(tr); nombres = [pasos[i]['nombre'] for i in tr]
        chk(all(f'tramo {k + 1} de {n}' in nombres[k] for k in range(n)), 'A: los tramos se llaman «tramo 1 de N», «tramo 2 de N»… en el orden en que se caminan', nombres)
        t = lista_del_dia(pg)
        chk(all(f'tramo {k + 1} de {n}' in t for k in range(n)) and f'de {n + 1})' not in t, 'A: y así se leen en el itinerario del día', re.findall(r'tramo \d+ de \d+', t))
        chk(not errs, 'A: sin errores de página', errs[:3])
        pg.context.close()

    @sec('B. Sin rodeos inventados')
    def _():
        pg, errs = mk(b, 390)
        pg.route('**/functions/v1/walk-route', fn_caida); pg.route('**/routing.openstreetmap.de/**', osrm_con_rodeos)
        ids = [DEBOD, 'm-sabatini', 'm-plazamayor']
        setup(pg, 'madrid', '2027-01-19', '2027-01-20', assign=[{'id': i, 'day': 0} for i in ids])
        def mirar(tag):
            # se espera a que lleguen las rutas: el tramo largo pasa a tener ruta
            D = None
            for _ in range(40):
                pg.wait_for_timeout(500); D = dia(pg)
                if D and any(x['leg'] and x['leg']['modo'] == 'walk' and x['leg']['real'] for x in D['pasos']): break
            pasos = D['pasos'] if D else []
            a_pie = [(i, x) for i, x in enumerate(pasos) if x['leg'] and x['leg']['modo'] == 'walk' and x['leg']['recta'] > 0.005]
            cortos = [(i, x) for i, x in a_pie if x['leg']['recta'] <= 0.25]
            largos = [(i, x) for i, x in a_pie if x['leg']['recta'] > 0.3]
            sab = [(i, x) for i, x in cortos if x['id'] == 'm-sabatini']
            chk(N['osrm'] >= 2 and N['rodeos'] >= 1, f'B{tag} (control): la app pidió rutas y el servicio de mentira contestó con un rodeo en lo corto', dict(N))
            chk(len(sab) == 1 and largos, f'B{tag} (control): el día tiene el tramo corto a los Jardines de Sabatini y uno largo a pie', [(x['id'], x['leg']) for x in pasos if x['leg']])
            malos = [(x['id'], x['leg']['km'], x['leg']['recta'], x['leg']['real']) for _, x in cortos if x['leg']['real'] or x['leg']['km'] > x['leg']['recta'] * 1.3 + 0.03]
            chk(cortos and not malos, f'B{tag}: un tramo corto con una ruta que va lejos y vuelve por el mismo camino se estima (línea recta × 1,3) y no usa esa ruta', malos)
            buenos = [(x['id'], x['leg']['km'], x['leg']['recta']) for _, x in largos if x['leg']['real'] and x['leg']['recta'] <= x['leg']['km'] <= x['leg']['recta'] * 1.15]
            chk(len(buenos) == len(largos), f'B{tag}: un tramo largo con una ruta normal se sigue usando tal cual', [(x['id'], x['leg']) for _, x in largos])
            suma = sum(x['leg']['km'] for _, x in a_pie)
            chk(D and suma < sum(x['leg']['recta'] for _, x in a_pie) * 1.3 + 0.1 and all(x['leg']['km'] < 0.4 for _, x in cortos), f'B{tag}: lo caminado entre lugares no suma los rodeos (más de 1,2 km cada uno)', [round(suma, 2), D and D['walkKm']])
            t = lista_del_dia(pg)
            chk('(aprox.)' in t, f'B{tag}: el tramo estimado se muestra como «(aprox.)» en el itinerario del día', re.findall(r'a pie · [^\n]*', t)[:6])
            ls = lineas(pg) or []
            l_sab = linea_de(ls, sab[0][1]['leg']) if sab else None
            chk(l_sab is not None and len(l_sab) == 2 and largo(l_sab) < 0.25, f'B{tag}: en el mapa, el tramo a Sabatini va derecho (dos puntos), sin el rodeo', l_sab and [len(l_sab), round(largo(l_sab), 3)])
            l_lar = linea_de(ls, largos[0][1]['leg']) if largos else None
            chk(l_lar is not None and len(l_lar) == 3, f'B{tag}: y el tramo largo se dibuja con su ruta (los tres puntos que devolvió el servicio)', l_lar and len(l_lar))
        mirar('')
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1500)
        mirar(' (al recargar, con la ruta ya guardada)')
        chk(not errs, 'B: sin errores de página', errs[:3])
        pg.context.close()

    @sec('B2. Una vuelta de verdad se respeta')
    def _():
        # Revisión independiente (31/12/2026): con las distancias solas, la regla descartaba vueltas de verdad (en Venecia, 92 m en línea recta y
        # 924 m a pie con el Gran Canal en el medio). Una ruta larga que RODEA algo, sin repetir camino, se usa tal cual.
        FORMA['corta'] = 'rodea'
        try:
            pg, errs = mk(b, 390)
            pg.route('**/functions/v1/walk-route', fn_caida); pg.route('**/routing.openstreetmap.de/**', osrm_con_rodeos)
            setup(pg, 'madrid', '2027-01-19', '2027-01-20', assign=[{'id': i, 'day': 0} for i in [DEBOD, 'm-sabatini', 'm-plazamayor']])
            sab = None
            for _ in range(40):
                pg.wait_for_timeout(500); D = dia(pg)
                sab = next((x for x in (D['pasos'] if D else []) if x['id'] == 'm-sabatini' and x['leg'] and x['leg']['modo'] == 'walk'), None)
                if sab and sab['leg']['real']: break
            chk(sab is not None and sab['leg']['recta'] <= 0.25, 'B2 (control): el día tiene el tramo corto a los Jardines de Sabatini', sab and sab['leg'])
            chk(sab is not None and sab['leg']['real'] and sab['leg']['km'] > 1.2, 'B2: una ruta larga que rodea algo (no vuelve sobre sus pasos) se usa tal cual: más de 1,2 km y «real»', sab and sab['leg'])
            l_sab = linea_de(lineas(pg) or [], sab['leg']) if sab else None
            chk(l_sab is not None and len(l_sab) == 4 and largo(l_sab) > 1.2, 'B2: y en el mapa se dibuja con su ruta (los cuatro puntos que devolvió el servicio), no derecho', l_sab and [len(l_sab), round(largo(l_sab), 3)])
            chk(not errs, 'B2: sin errores de página', errs[:3])
            pg.context.close()
        finally: FORMA['corta'] = 'vuelve'

    def armar(pg, paseos, estrictos=None, ms=6000, maximos=None):
        setup(pg, 'madrid', '2027-01-19', '2027-01-21')
        wz_abrir(pg, 3, ms=ms)
        if pg.is_checked('#w_paseos') != paseos: pg.set_checked('#w_paseos', paseos); pg.wait_for_timeout(150)
        if estrictos is not None or maximos: wz_limites(pg, maximos, estrictos)
        wz_generar(pg); pg.wait_for_timeout(600)
        aviso = pg.evaluate("(() => { const d = document.querySelector('#dlgback.open #dlg'); return d ? d.innerText : ''; })()")
        cerrar_ventanas(pg); pg.wait_for_timeout(900)
        wz = pg.evaluate("App._wz && { alPaso: App._wz.alPaso, over: App._wz.over, strict: App._wz.strict, args: (App._wz.args || []).map(a => ({ perDay: a.perDay, slack: a.slack, yaVisita: a.yaVisita })) }")
        return estado(pg), wz, aviso
    def revisar(pg, tag, s, wz, aviso, estrictos, minimo=9):
        al = [i for l in (wz.get('alPaso') or []) for i in l]
        chk(isinstance(wz.get('alPaso'), list) and len(wz['alPaso']) == len(wz['args']) == 1, f'{tag}: el armado dice qué sumó al paso (una lista por llamada)', wz.get('alPaso'))
        por = {}
        for a in s['assign']: por.setdefault(a['day'], []).append(raiz(a['id']))
        todo = [i for l in por.values() for i in set(l)]
        chk(len(todo) == len(set(todo)) and len(todo) >= minimo, f'{tag}: itinerario completo ({minimo} lugares o más) y ningún lugar en más de un día', {k: len(v) for k, v in por.items()})
        dias = {d: dia(pg, d) for d in por}
        malos = []
        for i in al:
            d = next((k for k, l in por.items() if i in l), None)
            if d is None: continue   # el repaso final lo cambió o lo sacó: no está, y no se anuncia
            x = next((y for y in dias[d]['pasos'] if y['id'] == i), None)
            paseos_d = sorted({raiz(y['id']) for y in dias[d]['pasos'] if y['cat'] == 'paseo'})
            cerca = [w for w in paseos_d if x and a_linea((x['lat'], x['lng']), pg.evaluate(f"App._walkLine('{w}')") or [[0, 0], [0, 0]]) <= 0.15]
            if not x or not cerca or x['visita'] > 20 or x['cat'] == 'paseo': malos.append((i, d, paseos_d, x and x['visita']))
        chk(not malos, f'{tag}: lo que se sumó al paso está en el día de un paseo que lo tiene a 150 m o menos, y es una visita de 20 min o menos', malos)
        quedan = [i for i in al if i in todo]
        dicho = 'al paso de un paseo' in aviso
        chk(dicho == bool(quedan), f'{tag}: al terminar se dice lo que se sumó al paso (y solo si se sumó algo que quedó)', [quedan, aviso[:300]])
        if quedan:
            nombres = pg.evaluate("ids => ids.map(i => { for (const p of App._plans) for (const x of (p.sim ? p.sim.steps : [])) if (x.id === i) return x.it.name; return null; })", quedan)
            chk(all(n and n in aviso for n in nombres), f'{tag}: el aviso nombra cada lugar sumado', [nombres, aviso[:300]])
        maximo = wz['args'][0]['perDay']
        cuenta = {d: {} for d in por}
        for d in por:
            for y in dias[d]['pasos']:
                cuenta[d].setdefault(y['cat'], set()).add(raiz(y['id']))
        pasan = [(d, c, len(v), maximo.get(c)) for d in cuenta for c, v in cuenta[d].items() if c in ('monumento', 'museo', 'parque') and len(v) > maximo.get(c, 99)]
        if estrictos: chk(not pasan and not (wz.get('over') or []), f'{tag}: con «límites estrictos» ningún día pasa su máximo', pasan)
        else:
            chk(all(n <= m + 2 for _, _, n, m in pasan), f'{tag}: con límites flexibles un día pasa su máximo, como mucho, por la holgura de siempre (2)', pasan)
            chk(bool(pasan) == ('Por cercanía' in aviso), f'{tag}: y si algún día lo pasa, se avisa con el «Por cercanía…» de siempre', [pasan, aviso[:300]])
        return al

    @sec('C. El asistente con «Paseos a pie»')
    def _():
        for estrictos in (False, True):
            tag = 'C (estrictos)' if estrictos else 'C'
            pg, errs = mk(b, 390)
            s, wz, aviso = armar(pg, True, estrictos)
            chk(wz and wz['args'] and wz['args'][0]['perDay'].get('paseo', 0) > 0 and wz['args'][0]['slack'] == (not estrictos), f'{tag} (control): el armado recibió los paseos y los límites {"estrictos" if estrictos else "flexibles"}', wz and wz['args'])
            hay = [a['id'] for a in s['assign'] if raiz(a['id']).startswith('w-')]
            chk(len(hay) >= 1, f'{tag} (control): el itinerario trae paseos', hay)
            revisar(pg, tag, s, wz, aviso, estrictos)
            chk(not errs, f'{tag}: sin errores de página', errs[:3])
            pg.context.close()

    @sec('C2. Con máximo de 1 monumento por día')
    def _():
        # el cupo del viaje son 3 monumentos (1 por día × 3 días) y no hay museos ni parques, así que a los días les sobra tiempo: lo que está
        # sobre un paseo se suma igual, hasta la holgura del día (2 monumentos), y se dice
        pg, errs = mk(b, 390)
        s, wz, aviso = armar(pg, True, False, maximos={'monumento': 1, 'museo': 0, 'parque': 0})
        chk(wz and wz['args'] and wz['args'][0]['perDay'].get('monumento') == 1 and wz['args'][0]['perDay'].get('museo') == 0 and wz['args'][0]['slack'] is True, 'C2 (control): el armado recibió máximo 1 monumento por día y nada más, con límites flexibles', wz and wz['args'])
        al = revisar(pg, 'C2', s, wz, aviso, False, minimo=5)
        ids = {raiz(a['id']) for a in s['assign']}
        chk(len([i for i in al if i in ids]) >= 1, 'C2: con el cupo del viaje lleno, se suma al paso al menos un lugar (y queda en el itinerario)', [al, aviso[:200]])
        chk(not errs, 'C2: sin errores de página', errs[:3])
        pg.context.close()

    @sec('D. (control) Sin «Paseos a pie»')
    def _():
        pg, errs = mk(b, 390)
        s, wz, aviso = armar(pg, False)
        chk(wz and wz['args'] and not wz['args'][0]['perDay'].get('paseo'), 'D (control): el armado no recibió paseos', wz and wz['args'])
        chk(wz.get('alPaso') == [[]] and 'al paso de un paseo' not in aviso, 'D: sin paseos no se suma nada al paso ni aparece el aviso', [wz.get('alPaso'), aviso[:200]])
        chk(not [a for a in s['assign'] if raiz(a['id']).startswith('w-')] and len(s['assign']) >= 9, 'D: el itinerario se arma como siempre, sin paseos', len(s['assign']))
        chk(not errs, 'D: sin errores de página', errs[:3])
        pg.context.close()

    @sec('E. Dos ciudades: lo sumado no se queda sin su paseo')
    def _():
        # Madrid (19 al 21) y Barcelona (21 al 23), con el traslado del 21 cargado a la noche (19:30 a 22:00, así Madrid tiene sus tres días y,
        # con máximo 1 monumento, le queda lugar para sumar lo que está sobre un paseo): el armado corre una vez por ciudad y el
        # repaso final puede pasar cosas de día o sacarlas. Lo que el armado había sumado por estar al paso de un paseo no se queda en un día
        # sin ese paseo, y el aviso de «Sumé…» nombra solo lo que quedó con su paseo (revisión independiente del 31/12/2026).
        # (El recorte «la mitad para cada ciudad» del día compartido solo corre sin traslado cargado, y el asistente hoy deja ese día sin armar
        # si el traslado se omite: esa parte la cubre alPasoVigentes en tests/unit/alpaso.test.mjs.)
        pg, errs = mk(b, 390)
        legs = [{'id': 'L1', 'city': 'madrid', 'start': '2027-01-19', 'end': '2027-01-21', 'hotel': None}, {'id': 'L2', 'city': 'barcelona', 'start': '2027-01-21', 'end': '2027-01-23', 'hotel': None}]
        tr = {'L1>L2': {'type': 'tren', 'depT': '19:30', 'arrT': '22:00', 'arrDate': '2027-01-21'}}
        setup(pg, 'madrid', '2027-01-19', '2027-01-21', extra={'trip': {'city': 'madrid', 'legs': legs}, 'transfers': tr})
        wz_abrir(pg, 2, ms=9000); wz_todos(pg); wz_seguir(pg)
        if not pg.is_checked('#w_paseos'): pg.set_checked('#w_paseos', True); pg.wait_for_timeout(150)
        wz_limites(pg, {'monumento': 1, 'museo': 0, 'parque': 0}, False)
        wz_generar(pg); pg.wait_for_timeout(600)
        aviso = pg.evaluate("(() => { const d = document.querySelector('#dlgback.open #dlg'); return d ? d.innerText : ''; })()")
        cerrar_ventanas(pg); pg.wait_for_timeout(900)
        wz = pg.evaluate("App._wz && { alPaso: App._wz.alPaso, puso: App._wz.puso, args: (App._wz.args || []).map(a => ({ city: a.city, dates: a.dates, paseo: a.perDay.paseo, perDay: a.perDay, slack: a.slack })) }")
        s = estado(pg)
        chk(wz and len(wz['args']) == 2 and [a['city'] for a in wz['args']] == ['madrid', 'barcelona'] and wz['args'][0]['dates'][-1] == wz['args'][1]['dates'][0] == '2027-01-21' and all(a['paseo'] > 0 for a in wz['args']),
            'E (control): el armado corrió una vez por ciudad, con paseos, y el 21 es de las dos', wz and wz['args'])
        al = [i for l in (wz.get('alPaso') or []) for i in l]
        por = {}
        for a in s['assign']: por.setdefault(a['day'], []).append(raiz(a['id']))
        final = {i for l in por.values() for i in l}
        sacados = [i for l in (wz.get('puso') or []) for i in l if raiz(i).startswith('w-') and raiz(i) not in final]
        chk(len(al) >= 1 and len(final) >= 6 and len(wz['alPaso']) == 2, 'E (control): el armado sumó algo al paso (una lista por ciudad) y el itinerario salió completo', [wz.get('alPaso'), len(final), {k: v for k, v in por.items()}])
        print('     (dato) paseos que puso el armado y el repaso final sacó:', sacados, '· sumado que ya no está:', [i for i in al if i not in final])
        sin_paseo, quedan = [], []
        for i in al:
            d = next((k for k, l in por.items() if i in l), None)
            if d is None: continue
            D = dia(pg, d); x = next((y for y in D['pasos'] if y['id'] == i), None)
            paseos_d = sorted({raiz(y['id']) for y in D['pasos'] if y['cat'] == 'paseo'})
            cerca = [w for w in paseos_d if x and a_linea((x['lat'], x['lng']), pg.evaluate(f"App._walkLine('{w}')") or [[0, 0], [0, 0]]) <= 0.15]
            (quedan if cerca else sin_paseo).append((i, d, x and x['nombre']))
        chk(not sin_paseo, 'E: nada de lo que se sumó al paso queda en un día sin un paseo que lo tenga a 150 m o menos', sin_paseo)
        chk(('al paso de un paseo' in aviso) == bool(quedan) and all(n and n in aviso for _, _, n in quedan), 'E: el aviso de «Sumé…» aparece solo si algo sumado quedó con su paseo, y nombra cada uno', [quedan, aviso[:400]])
        chk(len(quedan) >= 1, 'E: en este viaje algo de lo sumado queda en el itinerario, con su paseo', [al, quedan])
        chk(not errs, 'E: sin errores de página', errs[:3])
        pg.context.close()

    @sec('F. Lo que el viaje ya visita otro día llega al armado')
    def _():
        # El Día 1 ya tiene la Fuente de Cibeles y no se rearma; se arman los Días 2 y 3 con paseos. El armado recibe esa visita en `yaVisita`
        # (lo arma main.js) y no suma sola la Plaza de Cibeles, que está a 14 m: sería ver lo mismo dos veces (segunda revisión independiente,
        # 31/12/2026: la prueba unitaria le pasa `yaVisita` a mano, y nada comprobaba que la pantalla lo mandara).
        pg, errs = mk(b, 390)
        setup(pg, 'madrid', '2027-01-19', '2027-01-21', assign=[{'uid': 'f0', 'id': 'wd-Q2736564', 'day': 0}])
        wz_abrir(pg, 3, ms=6000)
        if not pg.is_checked('#w_paseos'): pg.set_checked('#w_paseos', True); pg.wait_for_timeout(150)
        wz_limites(pg, {'monumento': 1, 'museo': 0, 'parque': 0}, False)
        wz_generar(pg); pg.wait_for_timeout(600)
        cerrar_ventanas(pg); pg.wait_for_timeout(900)
        wz = pg.evaluate("App._wz && { alPaso: App._wz.alPaso, args: (App._wz.args || []).map(a => ({ dates: a.dates, yaVisita: a.yaVisita || null, paseo: a.perDay.paseo })) }")
        s = estado(pg)
        chk(wz and len(wz['args']) == 1 and wz['args'][0]['dates'] == ['2027-01-20', '2027-01-21'] and wz['args'][0]['paseo'] > 0, 'F (control): se armaron los Días 2 y 3, con paseos; el Día 1 no', wz and wz['args'])
        chk('wd-Q2736564' in (wz['args'][0].get('yaVisita') or []), 'F: el armado recibe en «yaVisita» la Fuente de Cibeles, que el viaje visita el Día 1', wz['args'][0].get('yaVisita'))
        al = [i for l in (wz.get('alPaso') or []) for i in l]
        chk('m-cibeles' not in al, 'F: y no suma sola la Plaza de Cibeles, que está a 14 m de la fuente', al)
        # (con máximos tan bajos el armado puede dejar libre uno de los dos días, como siempre: «Con tus preferencias alcanzan…»)
        chk([raiz(a['id']) for a in s['assign'] if a['day'] == 0] == ['wd-Q2736564'] and any(a['day'] in (1, 2) for a in s['assign']), 'F: el Día 1 queda como estaba (solo su visita) y lo nuevo va a los otros días', sorted((a['day'], raiz(a['id'])) for a in s['assign']))
        chk(not errs, 'F: sin errores de página', errs[:3])
        pg.context.close()

    b.close()
