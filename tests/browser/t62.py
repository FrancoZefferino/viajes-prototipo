# v58.21 · Paseos a pie con el recorrido guardado, y la pestaña «Paseos a pie» en una ciudad que todavía no tiene.
#   A · ciudad sin paseos (Belgrado con sus paseos quitados al vuelo, porque desde la v58.46 tiene): la pestaña lo dice y explica cómo armar uno propio; «Ir al mapa» solo en el celular.
#   B · un paseo con traza (de prueba, metido al vuelo en el archivo de Belgrado): se dibuja con su traza, entero y partido en tramos por el motor,
#       y NUNCA pide su ruta (las rutas están caídas en toda la prueba: se cuentan los pedidos). Control: un paseo de los de antes sí la pide.
#   C · datos reales: Oslo tiene paseos en las dos listas, se abren, se dibujan con su traza, no piden ruta, y el asistente deja incluirlos y arma el viaje con ellos.
#   D · ?revisar no lista ni pide los paseos que traen su recorrido guardado.
# El paseo de prueba pasa a 40 m de dos lugares reales de Belgrado (una mezquita y un museo), así el motor lo parte en tres tramos.
import sys, json, re, glob, math; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
REPO = '/home/claude/viajes-prototipo'
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:300]))
def sec(nombre):
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:200])
    return deco
def noerr(errs): return not [e for e in errs if 'PAGEERR' in e or 'CSP' in e]

# ---------- el paseo de prueba ----------
ARCHIVO = glob.glob(REPO + '/docs/ciudades/belgrado.*.js')[0]
ORIGINAL = open(ARCHIVO, encoding='utf-8').read()
CRUDO = json.loads(ORIGINAL[ORIGINAL.index('=', ORIGINAL.index(']=') + 1) + 1:].rstrip().rstrip(';'))
def lugar(q):
    f = [r for r in CRUDO['gen'] if r[0] == q]
    assert f, 'falta en Belgrado el lugar ' + q
    return f[0][4], f[0][5]
QM, QN = 'Q804208', 'Q1277393'            # Mezquita Bajrakli (monumento) y Museo Nacional de Serbia (museo)
M, N = lugar(QM), lugar(QN)
KY = 110.57
def KX(lat): return 111.32 * math.cos(math.radians(lat))
def largo_km(pts):                          # el mismo plano local que usa la app (utils.js)
    kx = KX(pts[0][0]); return sum(math.hypot((b[1] - a[1]) * kx, (b[0] - a[0]) * KY) for a, b in zip(pts, pts[1:]))
ux, uy = (N[1] - M[1]) * KX(M[0]) * 1000, (N[0] - M[0]) * KY * 1000   # de la mezquita al museo, en metros
D = math.hypot(ux, uy); ux, uy = ux / D, uy / D
def s(d, off=0):                            # a d metros de la altura de la mezquita, sobre una línea paralela corrida 40 m; off = zigzag
    x, y = ux * d - uy * (40 + off), uy * d + ux * (40 + off)
    return [round(M[0] + y / 1000 / KY, 5), round(M[1] + x / 1000 / KX(M[0]), 5)]
ALT = [-300, 0, D, D + 300]                 # alturas del resumen: principio, mezquita, museo y final
ds = sorted(set([float(x) for x in range(-300, int(D) + 301, 50)] + ALT))
ds = [d for d in ds if d <= D + 300 and (d in ALT or min(abs(d - a) for a in ALT) >= 20)]
TRAZA = [s(d, 0 if d in ALT else (15 if i % 2 else -15)) for i, d in enumerate(ds)]
RESUMEN = [s(d) for d in ALT]
assert all(p in TRAZA for p in RESUMEN) and D > 400, (D, RESUMEN)
ID = 'w-belgrado-prueba'
PASEO = {'id': ID, 'name': 'Paseo de prueba entre la mezquita y el museo', 'km': round(largo_km(TRAZA), 2), 'visit': 35,
         'desc': 'Un paseo armado para la prueba: pasa junto a la mezquita Bajrakli y junto al Museo Nacional.', 'tip': 'Consejo de prueba.',
         'desde': 'Dorćol', 'hasta': 'Plaza de la República', 'fuentes': ['Wikivoyage'], 'path': RESUMEN, 'traza': TRAZA}
PREFIJO = ORIGINAL[:ORIGINAL.index('=', ORIGINAL.index(']=') + 1) + 1]
def con_paseos(lista):                      # el archivo real de Belgrado con esta lista de paseos en lugar de la suya
    return PREFIJO + json.dumps(dict(CRUDO, walks=lista), ensure_ascii=False, separators=(',', ':')) + ';\n'
SIN_PASEOS, CAMBIADO = con_paseos([]), con_paseos([PASEO])
def sin_paseos(pg): pg.route('**/ciudades/belgrado.*.js', lambda r: r.fulfill(status=200, content_type='text/javascript', body=SIN_PASEOS))
LARGO = largo_km(TRAZA)
def largo_dibujado(coords): return largo_km([[c[1], c[0]] for c in coords])

def con_rutas_caidas(pg, parche=True):
    """Las rutas a pie no contestan (ni la función ni el servicio público): se anota cuántos puntos traía cada pedido. Con parche, Belgrado trae el paseo de prueba."""
    pedidos = []
    def fn(route):
        try: n = len((json.loads(route.request.post_data or '{}')).get('coordinates') or [])
        except Exception: n = -1
        pedidos.append(n); route.abort()
    def osrm(route):
        m = re.search(r'/route/v1/driving/([^?]+)', route.request.url)
        pedidos.append(len(m.group(1).split(';')) if m else -1); route.abort()
    pg.route('**/*.supabase.co/**', fn); pg.route('**/routing.openstreetmap.de/**', osrm)
    if parche: pg.route('**/ciudades/belgrado.*.js', lambda r: r.fulfill(status=200, content_type='text/javascript', body=CAMBIADO))
    return pedidos
def paseos(pg): pg.evaluate("App.tab('walks')"); pg.evaluate("if (window.matchMedia('(max-width: 900px)').matches) App.sheet(true)"); pg.wait_for_timeout(350)
def cuerpo(pg): return pg.inner_text('#pbody').replace('\u00a0', ' ')

with sync_playwright() as p:
    b = browser(p)

    for W, movil, donde in ((390, True, 'celular'), (1280, False, 'computadora')):
        @sec(f'A · ciudad sin paseos ({donde})')
        def _():
            pg, errs = mk(b, W, mobile=movil)
            sin_paseos(pg)
            setup(pg, 'belgrado', '2027-01-19', '2027-01-21')
            paseos(pg); t = cuerpo(pg)
            chk('Todavía no hay paseos recomendados para Belgrado.' in t, f'A {donde}: la pestaña dice que la ciudad todavía no tiene paseos recomendados, con su nombre', t[:200])
            chk('Podés armar el tuyo: abrí un lugar en el mapa, tocá «Crear paseo a pie» y elegí adónde querés llegar.' in t, f'A {donde}: y explica cómo armar uno propio', t[:300])
            chk('Paseos a pie cortos' not in t and 'Paseos a pie largos' not in t and pg.locator('#pbody .switch').count() == 0, f'A {donde}: no muestra listas vacías ni interruptores «Ver en el mapa»', t[:300])
            chk('Descubrí la ciudad a pie' not in t and 'Activá «Ver en el mapa»' not in t, f'A {donde}: no invita a activar paseos que no existen', t[:300])
            chk(pg.locator('#pbody .exseg button.on').inner_text().strip() == 'Paseos a pie', f'A {donde}: la pestaña sigue siendo «Paseos a pie» (con su selector arriba)')
            boton = pg.locator('#pbody .nowalks button')
            if movil:
                chk(boton.count() == 1 and boton.inner_text().strip() == 'Ir al mapa', f'A {donde}: hay un botón «Ir al mapa»', boton.count())
                chk(pg.evaluate("document.querySelector('.app').classList.contains('sheet-open')"), f'A {donde}: (control) la lista está abierta sobre el mapa')
                if boton.count(): boton.click(); pg.wait_for_timeout(350)
                chk(not pg.evaluate("document.querySelector('.app').classList.contains('sheet-open')"), f'A {donde}: «Ir al mapa» cierra la lista y deja el mapa a la vista')
            else:
                chk(boton.count() == 0, f'A {donde}: sin botón «Ir al mapa» (el mapa ya está al lado)', boton.count())
            chk(noerr(errs), f'A {donde}: sin errores de página', errs[:2])
            pg.context.close()

    @sec('A · ciudad sin paseos, con un paseo propio')
    def _():
        pg, errs = mk(b, 390)
        sin_paseos(pg)
        setup(pg, 'belgrado', '2027-01-19', '2027-01-21', assign=[{'uid': 'a1', 'id': 'cw-prueba', 'day': 0}],
              extra={'customWalks': [{'id': 'cw-prueba', 'from': 'wd-' + QM, 'to': 'wd-' + QN}]})
        paseos(pg); t = cuerpo(pg)
        chk('Todavía no hay paseos recomendados para Belgrado.' in t, 'A propio: el aviso sigue (no hay paseos recomendados)', t[:200])
        chk('Mis paseos a pie' in t and pg.locator('#pbody .li[data-id="cw-prueba"]').count() == 1, 'A propio: y debajo aparece «Mis paseos a pie» con el paseo propio', t[:400])
        chk(noerr(errs), 'A propio: sin errores de página', errs[:2])
        pg.context.close()

    @sec('B · paseo con traza: no pide ruta y se dibuja con su traza')
    def _():
        pg, errs = mk(b, 1280, mobile=False)
        pedidos = con_rutas_caidas(pg)
        setup(pg, 'belgrado', '2027-01-19', '2027-01-21')
        paseos(pg); t = cuerpo(pg)
        fila = pg.locator(f'#pbody .li[data-id="{ID}"]')
        chk('Todavía no hay paseos recomendados' not in t and fila.count() == 1, 'B: (control) Belgrado trae el paseo de prueba y la pestaña lo lista', t[:200])
        chk('Paseos a pie cortos' in t and ('%s km' % ('%.1f' % PASEO['km']).replace('.', ',')) in fila.inner_text(), 'B: aparece entre los cortos, con sus km', fila.inner_text() if fila.count() else None)
        chk(pg.evaluate("typeof App._walkLine") == 'function', 'B: la app ofrece App._walkLine(id) para ver qué línea dibuja de un paseo')
        linea = pg.evaluate(f"App._walkLine ? App._walkLine('{ID}') : null")
        chk(isinstance(linea, list) and len(linea) == len(TRAZA) and linea[0] == [TRAZA[0][1], TRAZA[0][0]] and linea[-1] == [TRAZA[-1][1], TRAZA[-1][0]],
            'B: el paseo entero se dibuja con su traza completa (no con los 4 puntos del resumen unidos)', None if not linea else [len(linea), len(TRAZA)])
        pg.evaluate("App.filter('walkShort')"); pg.wait_for_timeout(500)              # «Ver en el mapa»
        if fila.count(): fila.hover()
        pg.wait_for_timeout(300)
        pg.evaluate(f"App.select('{ID}')"); pg.wait_for_timeout(300)                    # marcado en la lista
        pg.evaluate(f"App.open('{ID}')"); pg.wait_for_selector('#modal.open'); pg.wait_for_timeout(300)
        ficha = pg.inner_text('#modal')
        chk('Recorrido trazado sobre OpenStreetMap' in ficha and 'Referencia: Wikivoyage' in ficha, 'B: la ficha dice de dónde sale el recorrido (OpenStreetMap) y la referencia (Wikivoyage)', ficha[-300:])
        pg.evaluate("App.close()"); pg.wait_for_timeout(900)
        chk(not [n for n in pedidos if n >= 3], 'B: con «Ver en el mapa», el cursor encima, marcado y la ficha abierta, NO se pidió la ruta del paseo', pedidos)
        # asignado a un día junto con los dos lugares que le quedan al paso: el motor lo parte en tramos
        pedidos.clear()
        setup(pg, 'belgrado', '2027-01-19', '2027-01-21', assign=[{'uid': 'a1', 'id': ID, 'day': 0}, {'uid': 'a2', 'id': 'wd-' + QM, 'day': 0}, {'uid': 'a3', 'id': 'wd-' + QN, 'day': 0}])
        pg.wait_for_function("window.App && App._plans && App._plans.length > 0", timeout=15000); pg.wait_for_timeout(1500)
        pasos = pg.evaluate("""() => App._plans.find(q => q.d === 0).sim.steps.map(s => ({ id: s.it.id, paseo: !!s.it.path, km: s.it.km, linea: s.it.path && App._walkLine ? App._walkLine(s.it.id) : null }))""")
        tramos = [x for x in pasos if x['paseo']]
        chk(len(tramos) >= 2 and all('#' in x['id'] for x in tramos), 'B: (control) con dos lugares al paso el motor parte el paseo en tramos', [x['id'] for x in pasos])
        chk(tramos and all(isinstance(x['linea'], list) and 2 <= len(x['linea']) < len(TRAZA) for x in tramos), 'B: cada tramo dibuja una parte de la traza, no el paseo entero', [(x['id'], x['linea'] and len(x['linea'])) for x in tramos])
        suma = sum(largo_dibujado(x['linea']) for x in tramos if x['linea'])
        chk(tramos and abs(suma - LARGO) <= LARGO * 0.03, 'B: lo dibujado entre todos los tramos mide lo que mide la traza (3 %): ni huecos ni partes repetidas', [round(suma, 3), round(LARGO, 3)])
        chk(tramos and all(x['linea'] and abs(largo_dibujado(x['linea']) - x['km'] * LARGO / PASEO['km']) <= 0.03 for x in tramos), 'B: y cada tramo mide lo que dice su parte del paseo (30 m)', [(x['km'], round(largo_dibujado(x['linea']), 3)) for x in tramos if x['linea']])
        chk(not [n for n in pedidos if n >= 3], 'B: asignado y partido en tramos, tampoco se pidió ninguna ruta de paseo (solo, a lo sumo, tramos entre dos lugares)', pedidos)
        chk(noerr(errs), 'B: sin errores de página', errs[:2])
        pg.context.close()

    @sec('B · control: un paseo sin recorrido guardado sí pide su ruta')
    def _():
        pg, errs = mk(b, 1280, mobile=False)
        pedidos = con_rutas_caidas(pg, parche=False)
        # v58.22: el control era «Orillas del Sena» en París. Desde la v58.39 no queda ningún paseo escrito a mano: a «South Bank» (Londres) se le saca el recorrido del archivo que se sirve.
        arch = glob.glob(REPO + '/docs/ciudades/londres.*.js'); txt = open(arch[0], encoding='utf-8').read() if len(arch) == 1 else ''
        ini = txt.index('=', txt.index(']=') + 1) + 1
        datos = json.loads(txt[ini:].rstrip().rstrip(';'))
        viejo = [w for w in datos['walks'] if w['id'] == 'w-l-southbank']
        quitada = [w.pop('traza', None) for w in viejo]
        servido = txt[:ini] + json.dumps(datos, ensure_ascii=False) + ';\n'
        pg.route('**/ciudades/londres.*.js', lambda r: r.fulfill(status=200, content_type='text/javascript', body=servido))
        setup(pg, 'londres', '2027-01-19', '2027-01-21', assign=[{'uid': 'a1', 'id': 'w-l-southbank', 'day': 0}])
        pg.wait_for_function("window.App && App._plans && App._plans.length > 0", timeout=15000); pg.wait_for_timeout(2500)
        arch = glob.glob(REPO + '/docs/ciudades/londres.*.js'); txt = open(arch[0], encoding='utf-8').read() if len(arch) == 1 else ''
        viejo = [w for w in (json.loads(txt[txt.index('=', txt.index(']=') + 1) + 1:].rstrip().rstrip(';'))['walks'] if txt else []) if w['id'] == 'w-l-southbank']
        chk(len(viejo) == 1 and quitada[0] and len(viejo[0].get('path') or []) >= 3, 'B control: (control) «South Bank» trae su recorrido en el archivo que se publica y acá se sirve sin él', viejo and list(viejo[0].keys()))
        chk([n for n in pedidos if n >= 3], 'B control: sin recorrido guardado, «South Bank» pide su ruta como siempre', pedidos)
        linea = pg.evaluate("App._walkLine ? App._walkLine('w-l-southbank') : null")
        chk(isinstance(linea, list) and len(linea) >= 2, 'B control: y mientras la ruta no llega se dibuja uniendo sus puntos', linea and len(linea))
        chk(noerr(errs), 'B control: sin errores de página', errs[:2])
        pg.context.close()

    @sec('C · datos reales: los paseos de Oslo')
    def _():
        arch = glob.glob(REPO + '/docs/ciudades/oslo.*.js')
        txt = open(arch[0], encoding='utf-8').read() if len(arch) == 1 else ''
        reales = json.loads(txt[txt.index('=', txt.index(']=') + 1) + 1:].rstrip().rstrip(';'))['walks'] if txt else []
        chk(len(reales) >= 3 and all(w['id'].startswith('w-oslo-') and len(w.get('traza') or []) >= 2 for w in reales), 'C: (control) el archivo de Oslo que se publica trae sus paseos, cada uno con su traza', [w.get('id') for w in reales])
        cortos, largos = [w['id'] for w in reales if w['km'] < 2], [w['id'] for w in reales if w['km'] >= 2]
        plano = lambda x: re.sub(r'\s+', ' ', x.replace('\u00a0', ' '))
        for W, movil, donde in ((1280, False, 'computadora'), (390, True, 'celular')):
            pg, errs = mk(b, W, mobile=movil)
            pedidos = con_rutas_caidas(pg, parche=False)
            setup(pg, 'oslo', '2027-01-19', '2027-01-21')
            paseos(pg); t = cuerpo(pg)
            chk('Todavía no hay paseos recomendados' not in t, f'C {donde}: la pestaña de Oslo ya no dice que no hay paseos', t[:200])
            chk(cortos and largos and 'Paseos a pie cortos' in t and 'Paseos a pie largos' in t, f'C {donde}: Oslo tiene paseos en las dos listas (cortos y largos)', [cortos, largos, t[:200]])
            filas = pg.evaluate("[...document.querySelectorAll('#pbody .li[data-id^=\"w-oslo-\"]')].map(e => e.dataset.id)")
            chk(sorted(filas) == sorted(w['id'] for w in reales), f'C {donde}: la pestaña lista los {len(reales)} paseos de Oslo, una vez cada uno', filas)
            pg.evaluate("App.filter('walkShort')"); pg.evaluate("App.filter('walkLong')"); pg.wait_for_timeout(600)      # «Ver en el mapa» en las dos listas
            for w in reales:
                linea = pg.evaluate(f"App._walkLine('{w['id']}')")
                tz = w['traza']
                chk(isinstance(linea, list) and len(linea) == len(tz) and linea[0] == [tz[0][1], tz[0][0]] and linea[-1] == [tz[-1][1], tz[-1][0]],
                    f"C {donde}: {w['id']} se dibuja con su traza completa ({len(tz)} puntos)", None if not linea else [len(linea), len(tz)])
                pg.evaluate(f"App.open('{w['id']}')"); pg.wait_for_selector('#modal.open'); pg.wait_for_timeout(250)
                ficha = plano(pg.inner_text('#modal'))
                chk(plano(w['name']) in ficha and 'Recorrido trazado sobre OpenStreetMap' in ficha and ('Referencia' in ficha) == bool(w.get('fuentes')),
                    f"C {donde}: {w['id']} se abre: su nombre, de dónde sale el recorrido y sus referencias", ficha[:160] + ' … ' + ficha[-200:])
                pg.evaluate("App.close()"); pg.wait_for_timeout(200)
            pg.wait_for_timeout(900)
            chk(not [n for n in pedidos if n >= 3], f'C {donde}: con las dos listas en el mapa y cada paseo abierto, NO se pidió ninguna ruta de paseo', pedidos)
            # el asistente deja incluirlos (antes, en Oslo, la opción estaba apagada con «todavía no hay paseos»)
            pedidos.clear()
            # v58.49: las actividades están en el paso 3 del asistente. La opción se llama «Paseos a pie» (antes «Incluir paseos a pie») y es un interruptor;
            # al prenderlo aparece debajo «Máximo por día» con su contador (antes era un campo que se habilitaba). «Lugares a excluir» es una pantalla propia.
            wz_abrir(pg, 3, ms=2500)
            tm = pg.inner_text('#modal')
            chk('Paseos a pie' in pg.inner_text('label.wzline:has(#w_paseos)') and not pg.is_disabled('#w_paseos') and 'todavía no hay paseos' not in tm.lower(), f'C {donde}: el asistente ofrece «Incluir paseos a pie» y se puede tildar', tm[:300])
            pg.check('#w_paseos'); pg.wait_for_timeout(150)
            chk(pg.is_checked('#w_paseos') and 'Máximo por día' in pg.inner_text('#wzwalkn') and pg.inner_text('#w_paseo').strip() == '1' and not pg.is_disabled('.wzstepper[data-f="paseo"] [data-d="1"]'), f'C {donde}: al tildar se habilita el máximo de paseos por día', pg.inner_text('#wzwalkn'))
            wz_sub(pg, '#exclbtn', 'pick'); pg.wait_for_timeout(300)
            tabs = pg.evaluate("[...document.querySelectorAll('#wzcats .mcat')].map(e => e.innerText.replace(/\\s+/g, ' ').trim())")
            chk(any('Paseos a pie' in x for x in tabs), f'C {donde}: y en «Excluir» aparece la solapa de paseos', tabs)
            pg.click('.wzback'); pg.wait_for_timeout(250)   # se vuelve al paso 3 sin excluir nada
            if not movil:
                # y arma el viaje con ellos, sin pedir la ruta de ningún paseo
                wz_generar(pg, 90000, 2500)
                ids = [a['id'] for a in json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))['assign']]
                puestos = [i for i in ids if i.startswith('w-oslo-')]
                chk(len(ids) >= 6 and len(puestos) >= 1, 'C: el asistente arma el viaje de Oslo con al menos un paseo a pie nuevo', [len(ids), puestos])
                dibujados = pg.evaluate("""() => App._plans.flatMap(q => q.sim.steps).filter(s => s.it.path).map(s => ({ id: s.it.id, n: (App._walkLine(s.it.id) || []).length }))""")
                chk(dibujados and all(x['id'].split('~')[0].split('#')[0] in puestos and x['n'] >= 2 for x in dibujados), 'C: y cada paseo (o tramo de paseo) del itinerario tiene su línea para dibujar', dibujados)
                chk(not [n for n in pedidos if n >= 3], 'C: armado el viaje, tampoco se pidió ninguna ruta de paseo', pedidos)
                chk(pg.evaluate("App._wz && App._wz.fuera") == [], 'C: con paseos pedidos, ninguno queda fuera de la búsqueda del armado', pg.evaluate("App._wz && App._wz.fuera"))
            else:
                # sin pedir paseos: los de Oslo (con su recorrido guardado) quedan fuera de la búsqueda, y el viaje se arma sin ninguno
                pg.uncheck('#w_paseos'); pg.wait_for_timeout(150)
                wz_generar(pg, 90000, 1500)
                ids = [a['id'] for a in json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))['assign']]
                fuera = pg.evaluate("App._wz && App._wz.fuera")
                chk(len(ids) >= 6 and not [i for i in ids if i.startswith('w-oslo-')], 'C celular: sin pedir paseos, el viaje de Oslo se arma sin ninguno', [len(ids), [i for i in ids if i.startswith('w-')]])
                chk(isinstance(fuera, list) and sorted(fuera) == sorted(w['id'] for w in reales), 'C celular: y los paseos de Oslo quedan fuera de la búsqueda del armado (así tarda lo mismo que antes de tenerlos)', fuera)
            chk(noerr(errs), f'C {donde}: sin errores de página', errs[:2])
            pg.context.close()

    @sec('C · control: en Roma (paseos de siempre, revisados en la v58.22: traen su recorrido y deSiempre) el armado sin paseos no saca ninguno de la búsqueda')
    def _():
        pg, errs = mk(b, 1280, mobile=False)
        setup(pg, 'roma', '2027-01-19', '2027-01-21')
        wz_abrir(pg, 3, ms=2500)   # v58.49: «Generar itinerario» está en el paso 3
        wz_generar(pg, 90000, 1200)
        ids = [a['id'] for a in json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))['assign']]
        chk(len(ids) >= 6 and pg.evaluate("App._wz && App._wz.fuera") == [], 'C control: Roma arma como siempre y no deja ningún paseo fuera de la búsqueda', [len(ids), pg.evaluate("App._wz && App._wz.fuera")])
        chk(noerr(errs), 'C control: sin errores de página', errs[:2])
        pg.context.close()

    @sec('D · ?revisar no pide los paseos con el recorrido guardado')
    def _():
        pg, errs = mk(b, 1280, mobile=False)
        pedidos = con_rutas_caidas(pg)
        setup(pg, 'belgrado', '2027-01-19', '2027-01-21')
        pedidos.clear()
        pg.goto('http://localhost:5240/?revisar=belgrado'); pg.wait_for_selector('#pbody')
        pg.wait_for_selector('#dlgback.open', timeout=8000)
        pg.click('#dlg .dlgbtns button:has-text("Revisar caminatas")')
        pg.wait_for_selector('#audit', timeout=15000); pg.wait_for_timeout(3500)
        t = pg.inner_text('#modal')
        chk(pg.locator('#auditlist li').count() == 0 and PASEO['name'] not in t, 'D: la revisión no lista el paseo de prueba (su recorrido ya está guardado y controlado)', t[:300])
        chk('Listo.' in t, 'D: y termina enseguida («Listo»), sin quedarse esperando', t[:200])
        chk('1 paseo trae su recorrido guardado' in t, 'D: avisa cuántos paseos no hace falta pedir', t[:400])
        chk(not [n for n in pedidos if n >= 3], 'D: no se pidió ninguna ruta de paseo', pedidos)
        chk(noerr(errs), 'D: sin errores de página', errs[:2])
        pg.context.close()

    b.close()
