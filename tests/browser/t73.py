# tiempo-maximo: 600
# v58.55 · Caminatas 4, parte B: qué línea tomar en cada tramo en transporte (definido con Franco el 26/12/2026).
# La lógica está en src/lib/lineas.js (tests/unit/lineas.test.mjs). Acá se mira lo que ve el viajero. El armado no cambia: los minutos son los de siempre.
# A. París, del Arco del Triunfo al Louvre: el tramo dice «Metro 1» con su color, «de X a Y», la dirección y las paradas, y cuánto se camina hasta las
#    estaciones. El chip dice la línea; los minutos son los del armado; siguen «estimado», «a pie serían…» y el botón «Ir a pie».
# B. París, del Sacré-Cœur al Panteón: una combinación (dos líneas), cada una con sus estaciones, su dirección y sus paradas. Como entre caminar
#    hasta las estaciones, las paradas y la combinación la cuenta gruesa pasa por más de 10 minutos lo que estimó el armado, el bloque lo avisa
#    (revisión independiente del 26/12/2026: el chip «~26 min» y la caminata de abajo se contradecían). En A no hace falta y no aparece.
# C. El día avisa de dónde salen las líneas (OpenStreetMap, sin horarios) y el desglose «A pie» suma un renglón «Hasta las estaciones», estimado.
#    v58.58 · Caminatas 5B (Franco, 27/12/2026): ese renglón AHORA entra en el total del día (y cuenta para el máximo). Hasta la v58.57 esta
#    sección comprobaba lo contrario («no suma al total»): la expectativa quedó vieja por esa decisión y se corrigió, no se aflojó.
# D. «Ir a pie» saca la línea (el tramo ya no va en transporte) y «Traslado recomendado» la devuelve.
# E. Nivel 2 (500 m), de la Torre Eiffel al Sacré-Cœur: hay estaciones cerca pero ninguna línea las une ni con una combinación → dice una estación
#    cercana y que no encontró línea. Nivel 1 (300 m), de la Torre Eiffel a Notre-Dame: no hay estación cerca → el tramo queda como antes.
# F. Roma (sin datos) y Venecia (ciudad de islas: la línea recta no ve el agua) quedan como antes.
# G. Mapa: las estaciones que usa el viaje se ven aunque «Estaciones» esté apagado o su medio esté filtrado; se pueden tocar; el cartelito del tramo
#    dice la línea. Sin recorridos a la vista («Ninguno») no se marcan.
# H. A 390 px y a 1280 px nada se desborda y los nombres van como texto.
# En todas: sin errores de página.
import sys, json, re; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:500]))
def sec(nombre):
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:240])
    return deco

P = lambda clase, rank: {'type': 'Feature', 'geometry': {'type': 'Point', 'coordinates': [2.35, 48.86]}, 'properties': {'class': clase, 'rank': rank}}
FONDO = json.dumps({'version': 8, 'sources': {'falso': {'type': 'geojson', 'data': {'type': 'FeatureCollection', 'features': [P('railway', 1), P('bus', 2)]}}},
    'layers': [{'id': 'bg', 'type': 'background', 'paint': {'background-color': '#e8eef1'}},
               {'id': 'poi_transit', 'type': 'circle', 'source': 'falso', 'filter': ['match', ['get', 'class'], ['airport', 'bus', 'rail'], True, False], 'paint': {'circle-radius': 3}}]})
def pagina(b, W, H=844, mobile=True):
    pg, errs = mk(b, W, H, mobile)
    pg.route('**/tiles.openfreemap.org/**', lambda r: r.fulfill(status=200, content_type='application/json', body=FONDO))
    return pg, errs

PARIS = ('paris', '2027-03-10', '2027-03-12')
ROMA = ('roma', '2027-01-19', '2027-01-22')
VENECIA = ('venecia', '2027-03-10', '2027-03-12')
A = lambda uid, id, day: {'uid': uid, 'id': id, 'day': day}
DOS_DIAS = [A('a1', 'arco', 0), A('a2', 'louvre', 0), A('a3', 'sacrecoeur', 1), A('a4', 'pantheon', 1)]
nivel = lambda f: {'prefs': {'fitness': f, 'priority': 'equilibrado', 'pace': 'normal'}}
MEDIOS = r'(Metro|Tranvía|Tren|Funicular|Teleférico|Barco)'

FILAS = """() => { const t = e => e ? e.textContent.replace(/\\s+/g, ' ').trim() : ''; return [...document.querySelectorAll('#timeline .legline.mv')].map(e => { const r = e.querySelector('.mvruta'); return {
  cls: e.className, chip: t(e.querySelector('.mvchip')), nota: t(e.querySelector('.mvnote')), btn: [...e.querySelectorAll('.link')].map(t),
  ruta: r ? { sin: r.classList.contains('sinrec'), txt: t(r), pie: t(r.querySelector('.mvpie')), ojo: t(r.querySelector('.mvojo')), cerca: [...r.querySelectorAll('.mvcerca b')].map(t),
    viajes: [...r.querySelectorAll('.mvv')].map(v => { const l = v.querySelector('.trl'); return { linea: t(l), bg: l ? getComputedStyle(l).backgroundColor : '', est: [...v.querySelectorAll('.mvt b')].map(t), tramo: t(v.querySelector('.mvt')), dir: t(v.querySelector('.mvd')) }; }),
    html: r.querySelectorAll('.mvt b *, .mvd *, .trl *, .mvcerca b *').length } : null,
  ancho: [e.scrollWidth, e.clientWidth], der: Math.round(e.getBoundingClientRect().right) }; }); }"""
def filas(pg): return pg.evaluate(FILAS)
def en_transporte(pg): return [f for f in filas(pg) if 'transit' in f['cls']]
def rutas(pg, d): return pg.evaluate("d => App._rutas(d)", d)
def del_dia(pg, d): return pg.evaluate("d => App._rutasDia(d)", d)
def dia(pg, d):
    pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); pg.evaluate("d => App.view(d)", d); pg.wait_for_timeout(900)
def nota_dia(pg): return pg.evaluate("() => { const e = document.querySelector('#timeline .lineasnota'); return e ? e.textContent.replace(/\\s+/g, ' ').trim() : null; }")
def desglose(pg):
    return pg.evaluate("""() => { const t = e => e ? e.textContent.replace(/\\s+/g, ' ').trim() : ''; const bd = document.querySelector('#walkbd'); if (!bd) return null;
      const o = { abierto: !bd.hidden, total: t(document.querySelector('.statcard .scwalk b')), filas: {} };
      for (const r of bd.querySelectorAll('.wbrow')) o.filas[r.dataset.k] = { txt: t(r.querySelector('.wbl')), v: t(r.querySelector('b')) };
      return o; }""")
# como src/lib/caminata.js: un renglón se muestra de a 10 m hasta 1 km y de a 100 m desde ahí; el total es la suma de los renglones tal como se ven
def de10m(km): k = km + 1e-9; u = int(k * 100 + 0.5); return u if u < 100 else int(k * 10 + 0.5) * 10
def renglon(km): u = de10m(km); return f'{u * 10} m' if u < 100 else f'{u / 100:.1f} km'.replace('.', ',')
def unidades(txt):
    m = re.fullmatch(r'(\d+) m', txt)
    if m: return int(m.group(1)) // 10
    m = re.fullmatch(r'(\d+),(\d) km', txt)
    return int(m.group(1)) * 100 + int(m.group(2)) * 10 if m else None
def total_de(fs): return '≈ ' + f'{int(sum(fs) / 10 + 0.5) / 10:.1f}'.replace('.', ',') + ' km'
EST = "() => App._estaciones()"
def mapa(pg):
    pg.evaluate("App.tab('map')"); pg.wait_for_function("() => !!App._estaciones()"); pg.wait_for_timeout(600)
def ventanita(pg):
    return pg.evaluate("""() => { const t = e => e ? e.textContent.replace(/\\s+/g, ' ').trim() : ''; const p = document.querySelector('.tr-pop'); if (!p) return null;
      return { nombre: t(p.querySelector('.trp-n')), viaje: t(p.querySelector('.trp-viaje')), lineas: [...p.querySelectorAll('.trl')].map(x => t(x)) }; }""")
def tocar_estacion(pg, nombre):
    p = pg.evaluate("n => App._irAEstacion(n)", nombre)
    if not p: return None
    pg.wait_for_timeout(1500); pg.mouse.click(p['x'], p['y']); pg.wait_for_timeout(500)
    return p
# la cuenta gruesa de un recorrido, como la hace la app (src/lib/lineas.js, minutosDeRuta): caminar (línea recta por 1,3, a 4,5 km/h), 2 minutos por parada y 5 por combinar
def gruesa(r): return r['aPieKm'] * 60 / 4.5 * 1.3 + sum(v['paradas'] for v in r['viajes']) * 2 + (len(r['viajes']) - 1) * 5
def cartelitos(pg): return pg.eval_on_selector_all('.tr-mk', "els => els.map(e => e.title)")

with sync_playwright() as p:
    b = browser(p)

    # ---------- A a D: París, nivel de caminata por defecto (hasta 800 m a una estación), en el celular ----------
    pg, errs = pagina(b, 390)
    @sec('A')
    def _():
        setup(pg, *PARIS, assign=DOS_DIAS); dia(pg, 0)
        R, tr = rutas(pg, 0), en_transporte(pg)
        r = R[0]['r'] if R and len(R) == 1 else None
        chk(r is not None and R[0]['modo'] == 'transit' and r['tipo'] == 'ruta' and len(r['viajes']) == 1, 'A: el armado puso el tramo Arco – Louvre en transporte y hay una línea directa', R)
        v = r['viajes'][0]; ida = 'Étoile' in v['de']['n']
        chk(len(tr) == 1 and tr[0]['ruta'] is not None and not tr[0]['ruta']['sin'] and len(tr[0]['ruta']['viajes']) == 1, 'A: el tramo en transporte muestra una línea', tr)
        x = tr[0]['ruta']['viajes'][0]
        chk(x['linea'] == 'Metro 1' and x['bg'] == 'rgb(255, 190, 0)', 'A: dice «Metro 1» con el color de la línea', x)
        chk(x['est'] == [v['de']['n'], v['a']['n']] and {('Étoile' in n) or ('Louvre' in n) for n in x['est']} == {True} and x['tramo'] == f"de {v['de']['n']} a {v['a']['n']}", 'A: dice de qué estación a cuál («de … Étoile a … Louvre», en el sentido del viaje)', x)
        chk(x['dir'] == ('dirección Château de Vincennes · 6 paradas' if ida else 'dirección La Défense - Grande Arche · 6 paradas'), 'A: dice la dirección (la punta de la línea hacia donde se viaja) y las paradas', x['dir'])
        chk(tr[0]['chip'] == f"~{R[0]['min']} min en Metro 1", 'A: el chip dice la línea, y los minutos son los del armado (no cambian)', [tr[0]['chip'], R[0]['min']])
        chk('estimado' in tr[0]['nota'] and 'a pie serían' in tr[0]['nota'] and 'Ir a pie' in tr[0]['btn'], 'A: sigue diciendo «estimado», cuánto sería a pie y el botón «Ir a pie»', tr[0])
        chk(tr[0]['ruta']['pie'] == f"Unos {renglon(r['aPieKm'] * 1.3)} a pie hasta las estaciones (estimado)", 'A: dice cuánto se camina hasta las estaciones, como estimado', [tr[0]['ruta']['pie'], r['aPieKm']])
        chk(tr[0]['ruta']['html'] == 0, 'A: los nombres de estaciones y líneas van como texto', tr[0]['ruta'])
        chk(gruesa(r) <= R[0]['min'] + 10 and tr[0]['ruta']['ojo'] == '', 'A: el recorrido entra en los minutos estimados (con 10 de margen): no hay aviso de minutos', [gruesa(r), R[0]['min'], tr[0]['ruta']['ojo']])
    @sec('B')
    def _():
        dia(pg, 1)
        R, tr = rutas(pg, 1), en_transporte(pg)
        r = R[0]['r'] if R and len(R) == 1 else None
        chk(r is not None and r['tipo'] == 'ruta' and len(r['viajes']) == 2, 'B: del Sacré-Cœur al Panteón hay una combinación', R)
        n = [('Metro ' if v['medio'] == 'metro' else 'Tren ') + v['ref'] for v in r['viajes']]
        chk(sorted(n) == ['Metro 4', 'Tren B'], 'B: la combinación es Metro 4 y RER B (se llama «Tren B»)', n)
        vs = tr[0]['ruta']['viajes'] if len(tr) == 1 and tr[0]['ruta'] else []
        chk(len(vs) == 2 and [x['linea'] for x in vs] == n and tr[0]['chip'] == f"~{R[0]['min']} min en {n[0]} y {n[1]}", 'B: el chip nombra las dos líneas, en el orden en que se toman', [tr[0]['chip'] if tr else None, vs])
        chk(len(vs) == 2 and all(vs[i]['est'] == [r['viajes'][i]['de']['n'], r['viajes'][i]['a']['n']] for i in (0, 1)) and vs[0]['tramo'].startswith('de ') and vs[1]['tramo'].startswith('después, de '),
            'B: cada línea dice sus dos estaciones; la segunda empieza con «después, de…»', vs)
        chk(len(vs) == 2 and all(re.fullmatch(r'(dirección .+ · )?\d+ paradas?', x['dir']) for x in vs) and all(re.fullmatch(r'rgb\(\d+, \d+, \d+\)', x['bg']) for x in vs), 'B: cada una con su dirección, sus paradas y su color', vs)
        chk(any('Luxembourg' in e for x in vs for e in x['est']) and tr[0]['ruta']['html'] == 0, 'B: se baja (o se sube) en Luxembourg; los nombres van como texto', vs)
        chk(gruesa(r) > R[0]['min'] + 10 and tr[0]['ruta']['ojo'] == f"Contando la caminata y la combinación, puede llevar más que los ~{R[0]['min']} min estimados.",
            'B: la caminata, las paradas y la combinación pasan lo estimado por más de 10 minutos: el bloque lo avisa', [gruesa(r), R[0]['min'], tr[0]['ruta']['ojo']])
        chk(tr[0]['ancho'][0] <= tr[0]['ancho'][1] + 1 and tr[0]['der'] <= 390, 'B: a 390 px el tramo con dos líneas no se desborda (con el aviso)', [tr[0]['ancho'], tr[0]['der']])
    @sec('C')
    def _():
        n = nota_dia(pg)
        chk(n is not None and 'OpenStreetMap' in n and 'horarios' in n and 'revisá' in n, 'C: el día avisa que las líneas salen de OpenStreetMap, sin horarios, y pide revisar', n)
        pg.click('.statcard .scwalk'); pg.wait_for_timeout(300)
        d, D = desglose(pg), del_dia(pg, 1)
        f = d['filas'].get('estaciones') if d else None
        chk(d is not None and d['abierto'] and f is not None and f['txt'] == 'Hasta las estaciones (estimado)' and 'no suma' not in f['txt'], 'C: el desglose «A pie» tiene un renglón «Hasta las estaciones (estimado)»; ya no dice «no suma al total» (v58.58)', d)
        chk(f is not None and D['conLinea'] == 1 and f['v'] == renglon(D['km']) and D['km'] > 0.3, 'C: el renglón dice lo que se camina hasta las estaciones del día', [f, D])
        cuatro = [unidades(d['filas'][k]['v']) for k in ('traslados', 'paseos', 'visitas', 'estaciones')]
        chk(None not in cuatro and d['total'] == total_de(cuatro) and d['total'] != total_de(cuatro[:3]), 'C: el total «A pie» es la suma de los CUATRO renglones: el de las estaciones entra (v58.58)', [d['total'], cuatro])
        chk(list(d['filas'].keys()) == ['traslados', 'paseos', 'visitas', 'estaciones'], 'C: el renglón nuevo va al final', list(d['filas'].keys()))
    @sec('D')
    def _():
        dia(pg, 0)
        pg.click('#timeline .legline.mv.transit .link:has-text("Ir a pie")'); pg.wait_for_timeout(900)
        f = filas(pg)
        chk(len(f) == 1 and 'walk' in f[0]['cls'] and f[0]['ruta'] is None and nota_dia(pg) is None, 'D: con «Ir a pie» el tramo ya no muestra línea ni el aviso del día', f)
        pg.click('.statcard .scwalk'); pg.wait_for_timeout(300); d = desglose(pg)
        chk(d is not None and 'estaciones' not in d['filas'], 'D: sin tramos con línea, el desglose no tiene el renglón de las estaciones', d)
        pg.click('#timeline .legline.mv .link:has-text("Traslado recomendado")'); pg.wait_for_timeout(900)
        tr = en_transporte(pg)
        chk(len(tr) == 1 and tr[0]['ruta'] is not None and tr[0]['ruta']['viajes'][0]['linea'] == 'Metro 1', 'D: «Traslado recomendado» devuelve la línea', tr)
        chk(not errs, 'A a D (390 px): sin errores de página', errs[:3])
    pg.context.close()

    # ---------- E: niveles 2 y 1 (estaciones a 500 m y a 300 m) ----------
    pg, errs = pagina(b, 390)
    @sec('E')
    def _():
        setup(pg, *PARIS, assign=[A('a1', 'eiffel', 0), A('a2', 'sacrecoeur', 0)], extra=nivel(2)); dia(pg, 0)
        R, tr = rutas(pg, 0), en_transporte(pg)
        r = R[0]['r'] if R and len(R) == 1 else None
        chk(r is not None and R[0]['modo'] == 'transit' and r['tipo'] == 'sin-recorrido', 'E: nivel 2, Torre Eiffel – Sacré-Cœur: hay estaciones a menos de 500 m pero ninguna línea las une ni con una combinación', R)
        x = tr[0]['ruta'] if len(tr) == 1 else None
        m = re.fullmatch(r'Estación cercana: (.+) \(' + MEDIOS + r', a unos (\d+ m|\d+,\d km)\)\. No encontramos una línea que una los dos puntos con una sola combinación\.', x['txt']) if x else None
        chk(x is not None and x['sin'] and m is not None and m.group(1) == r['cercana']['n'] and x['cerca'] == [r['cercana']['n']] and not x['viajes'] and x['html'] == 0,
            'E: dice una estación cercana (como texto, sin afirmar que es «la más cercana») y que no encontró una línea', x)
        chk(m is not None and m.group(3) == renglon(r['cercana']['km'] * 1.3), 'E: la distancia a esa estación es la estimada de la app (línea recta por 1,3)', [m and m.group(3), r['cercana']])
        chk(len(tr) == 1 and tr[0]['chip'] == f"~{R[0]['min']} min en metro, tranvía u ómnibus" and 'estimado' in tr[0]['nota'], 'E: el chip sigue diciendo «en metro, tranvía u ómnibus»', tr)
        chk(nota_dia(pg) is None, 'E: sin ninguna línea para mostrar, el día no lleva el aviso de las líneas', nota_dia(pg))
        # v58.56: desde Caminatas 5A el nivel 1 sin elegir va en taxi (ahí no hay línea que buscar: tests/browser/t74.py). Acá se mira el radio de
        # 300 m del nivel 1 para un tramo en transporte, así que se elige «transporte público».
        setup(pg, *PARIS, assign=[A('a1', 'eiffel', 0), A('a2', 'notredame', 0)], extra={'prefs': {**nivel(1)['prefs'], 'move': 'publico'}}); dia(pg, 0)
        R, tr = rutas(pg, 0), en_transporte(pg)
        chk(R and len(R) == 1 and R[0]['modo'] == 'transit' and R[0]['r'] is None, 'E: nivel 1, Torre Eiffel – Notre-Dame: no hay estación a menos de 300 m de las dos puntas', R)
        chk(len(tr) == 1 and tr[0]['ruta'] is None and tr[0]['chip'] == f"~{R[0]['min']} min en metro, tranvía u ómnibus" and nota_dia(pg) is None, 'E: el tramo queda como antes', tr)
        chk(not errs, 'E: sin errores de página', errs[:3])
    pg.context.close()

    # ---------- F: Roma (sin datos) y Venecia (islas) ----------
    pg, errs = pagina(b, 390)
    @sec('F')
    def _():
        setup(pg, *ROMA, assign=[A('a1', 'r-coliseo', 0), A('a2', 'r-sanpedro', 0)]); dia(pg, 0)
        R, tr = rutas(pg, 0), en_transporte(pg)
        chk(R and any(x['modo'] == 'transit' for x in R) and all(x['r'] is None for x in R), 'F: en Roma (sin datos de transporte) ningún tramo tiene línea', R)
        chk(len(tr) >= 1 and all(t['ruta'] is None and re.fullmatch(r'~\d+ min en transporte público', t['chip']) for t in tr) and nota_dia(pg) is None, 'F: los tramos de Roma quedan como antes («en transporte público»)', tr)
        setup(pg, *VENECIA, assign=[A('a1', 'v-marcos', 0), A('a2', 'v-giorgio', 0)]); dia(pg, 0)
        R, tr = rutas(pg, 0), en_transporte(pg)
        chk(R and any(x['modo'] == 'transit' for x in R) and all(x['r'] is None for x in R), 'F: en Venecia no se sugiere línea (medir en línea recta no ve el agua)', R)
        chk(len(tr) >= 1 and all(t['ruta'] is None and ' en vaporetto' in t['chip'] for t in tr) and nota_dia(pg) is None, 'F: los tramos de Venecia quedan como antes («en vaporetto»)', tr)
        mapa(pg); e = pg.evaluate(EST)
        chk(e is not None and e.get('usadas') == [], 'F: en el mapa de Venecia no se marca ninguna estación «del viaje»', e and e.get('usadas'))
        chk(not errs, 'F: sin errores de página', errs[:3])
    pg.context.close()

    # ---------- G: el mapa ----------
    pg, errs = pagina(b, 390)
    @sec('G')
    def _():
        setup(pg, *PARIS, assign=DOS_DIAS); dia(pg, 0)
        r0, r1 = rutas(pg, 0)[0]['r'], rutas(pg, 1)[0]['r']
        n0, n1 = [r0['viajes'][0]['de']['n'], r0['viajes'][0]['a']['n']], [x for v in r1['viajes'] for x in (v['de']['n'], v['a']['n'])]
        mapa(pg); e = pg.evaluate(EST)
        chk(e is not None and sorted(e['usadas']) == sorted(n0) and e['total'] > 400, 'G: viendo el día 1, el mapa marca las dos estaciones que usa ese día (además de las demás)', e and [e.get('usadas'), e['total']])
        chk(e['capaViaje'] is not None and e['capaViaje']['minzoom'] < e['minzoom'], 'G: las del viaje se ven desde más lejos que las demás', e.get('capaViaje'))
        ts = cartelitos(pg)
        chk(len(ts) == 1 and ts[0] == f"En Metro 1, de {n0[0]} a {n0[1]}: ~{rutas(pg, 0)[0]['min']} min (estimado)", 'G: el cartelito del tramo en el mapa dice la línea y las estaciones', ts)
        # «Estaciones» apagado: quedan solo las del viaje
        pg.click('#filters .trbtn'); pg.wait_for_timeout(500); e = pg.evaluate(EST)
        chk(sorted(e['usadas']) == sorted(n0) and e['total'] == 2, 'G: con «Estaciones» apagado quedan a la vista solo las que usa el viaje', [e['usadas'], e['total']])
        t = tocar_estacion(pg, n0[0]); v = ventanita(pg)
        chk(t is not None and v is not None and v['nombre'] == n0[0] and '1' in v['lineas'] and v['viaje'] == 'La usa una línea sugerida para tu viaje', 'G: una estación del viaje se puede tocar aunque «Estaciones» esté apagado, y dice que la usa una línea sugerida para tu viaje', v)
        pg.keyboard.press('Escape'); pg.mouse.click(195, 300); pg.wait_for_timeout(300)
        # todos los días: las de los dos días
        pg.evaluate("App.view('all')"); pg.wait_for_timeout(700); e = pg.evaluate(EST)
        chk(sorted(e['usadas']) == sorted(set(n0 + n1)), 'G: viendo todos los días se marcan las estaciones de todos', [e['usadas'], n0, n1])
        # sin recorridos a la vista no se marcan
        pg.evaluate("App.view('none')"); pg.wait_for_timeout(700); e = pg.evaluate(EST)
        chk(e['usadas'] == [] and e['total'] == 0, 'G: sin recorridos a la vista («Ninguno») no se marca ninguna', [e['usadas'], e['total']])
        # «Estaciones» prendido y el metro filtrado: las del viaje (que son de metro) siguen
        pg.evaluate("App.view(0)"); pg.wait_for_timeout(500); pg.click('#filters .trbtn'); pg.wait_for_timeout(400)
        pg.evaluate("App.trFilter('metro')"); pg.wait_for_timeout(500); e = pg.evaluate(EST)
        chk(sorted(e['usadas']) == sorted(n0) and e['porGrupo'].get('metro') == 2 and e['total'] > 100, 'G: con el metro filtrado, las dos estaciones de metro del viaje siguen a la vista', [e['usadas'], e['porGrupo']])
        chk(not errs, 'G: sin errores de página', errs[:3])
    pg.context.close()

    # ---------- H: pantalla grande ----------
    pg, errs = pagina(b, 1280, 800, False)
    @sec('H')
    def _():
        setup(pg, *PARIS, assign=DOS_DIAS); dia(pg, 1)
        tr = en_transporte(pg)
        m = pg.evaluate("() => ({ w: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth })")
        chk(len(tr) == 1 and tr[0]['ruta'] is not None and len(tr[0]['ruta']['viajes']) == 2 and tr[0]['ancho'][0] <= tr[0]['ancho'][1] + 1 and m['sw'] <= m['w'], 'H: a 1280 px la combinación se ve entera y nada se desborda', [tr, m])
        chk(tr[0]['ruta']['html'] == 0 and nota_dia(pg) is not None, 'H: los nombres van como texto y está el aviso del día', tr[0]['ruta'])
        chk(not errs, 'H: sin errores de página', errs[:3])
    pg.context.close()
    b.close()
