# tiempo-maximo: 600
# v58.58 · Caminatas 5B: lo que se camina hasta las estaciones suma al total del día (definido con Franco el 27/12/2026).
# La cuenta la anota el armado en cada tramo (paso 3 de simulate(), tests/unit/estcuenta.test.mjs) SIN cambiar el armado. Acá se mira lo que ve el viajero.
# A. París, nivel 2 (máximo 4 km), cinco lugares repartidos y sin alojamiento: el desglose «A pie» tiene el renglón «Hasta las estaciones (estimado)»
#    y el total del día es la suma de los CUATRO renglones (hasta la v58.57 ese renglón decía «no suma al total»). El renglón dice lo mismo que suman
#    los bloques de las líneas de cada tramo. El armado no se mueve: el tramo corto del día (unos 430 m a pie) sigue a pie, aunque con las estaciones
#    el día supere tu máximo más el 10 %; el día muestra su número real y la ventana de los días que superan la preferencia lo explica. El resumen
#    de días, la lista del mapa y el resumen del viaje dicen el mismo total.
# B. París, nivel 2, seis lugares muy repartidos y todos los tramos en transporte: el día supera la franja solo por las estaciones. La ventana lo
#    explica («Hasta las estaciones: … (estimado)») y dice que no hay un paseo que ajustar.
# C. El mismo día de A en taxi: no hay estaciones que contar; el renglón no está y el total es el de los tres renglones de siempre.
# D. Roma (sin estaciones cargadas): igual que siempre, sin renglón.
# E. A 390 px y a 1280 px nada se desborda.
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

P = lambda clase, rank: {'type': 'Feature', 'geometry': {'type': 'Point', 'coordinates': [2.35, 48.86]}, 'properties': {'class': clase, 'rank': rank}}
FONDO = json.dumps({'version': 8, 'sources': {'falso': {'type': 'geojson', 'data': {'type': 'FeatureCollection', 'features': [P('railway', 1), P('bus', 2)]}}},
    'layers': [{'id': 'bg', 'type': 'background', 'paint': {'background-color': '#e8eef1'}}]})
def pagina(b, W, H=844, mobile=True):
    pg, errs = mk(b, W, H, mobile)
    pg.route('**/tiles.openfreemap.org/**', lambda r: r.fulfill(status=200, content_type='application/json', body=FONDO))
    return pg, errs

PARIS = ('paris', '2027-03-10', '2027-03-12')
ROMA = ('roma', '2027-01-19', '2027-01-22')
def dia0(ids): return [{'uid': f'a{i}', 'id': x, 'day': 0} for i, x in enumerate(ids)]
def nivel(f, **mas): return {'prefs': {'fitness': f, 'priority': 'equilibrado', 'pace': 'normal', **mas}}
CINCO = ['perelachaise', 'plantes', 'citroen', 'evolucion', 'jacquemart']                       # con el orden de la app: 3 tramos con línea y uno corto a pie (unos 430 m)
SEIS = ['vincennes', 'boulogne', 'montsouris', 'sacrecoeur', 'perelachaise', 'marmottan']      # muy repartidos: 4 tramos con línea (≈ 4,2 km hasta las estaciones)

T = "const t = e => e ? e.innerText.replace(/\\u00a0/g, ' ').replace(/\\s+/g, ' ').trim() : '';"
def dia(pg, d=0):
    pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); pg.evaluate("d => App.view(d)", d); pg.wait_for_timeout(900)
def rutas(pg, d=0): return pg.evaluate("d => App._rutas(d)", d)
def del_dia(pg, d=0): return pg.evaluate("d => App._rutasDia(d)", d)
def desglose(pg):
    return pg.evaluate("(() => { " + T + """ const bd = document.querySelector('#walkbd'); if (!bd) return null;
      const o = { abierto: !bd.hidden, total: t(document.querySelector('.statcard .scwalk b')), filas: {}, notas: [...bd.querySelectorAll('.wbnote')].map(t), ancho: [bd.scrollWidth, bd.clientWidth] };
      for (const r of bd.querySelectorAll('.wbrow')) o.filas[r.dataset.k] = { txt: t(r.querySelector('.wbl')), v: t(r.querySelector('b')) };
      return o; })()""")
def tramos(pg):
    return pg.evaluate("(() => { " + T + """ return [...document.querySelectorAll('#timeline .legline.mv')].map(e => ({ cls: e.className, chip: t(e.querySelector('.mvchip')), nota: t(e.querySelector('.mvnote')), pie: t(e.querySelector('.mvpie')) })); })()""")
# como src/lib/caminata.js: un renglón se muestra de a 10 m hasta 1 km y de a 100 m desde ahí; el total es la suma de los renglones tal como se ven
def de10m(km): k = km + 1e-9; u = int(k * 100 + 0.5); return u if u < 100 else int(k * 10 + 0.5) * 10
def renglon(km): u = de10m(km); return f'{u * 10} m' if u < 100 else f'{u / 100:.1f} km'.replace('.', ',')
def unidades(txt):
    m = re.fullmatch(r'(\d+) m', txt or '')
    if m: return int(m.group(1)) // 10
    m = re.fullmatch(r'(\d+),(\d) km', txt or '')
    return int(m.group(1)) * 100 + int(m.group(2)) * 10 if m else None
def total_de(fs): return '≈ ' + f'{int(sum(fs) / 10 + 0.5) / 10:.1f}'.replace('.', ',') + ' km'
def decimas(txt): return int(round(float(txt.replace('≈', '').replace('km', '').strip().replace(',', '.')) * 10))
TOTAL = re.compile(r'≈ \d+,\d km')
def un_total(txt): m = TOTAL.search((txt or '').replace('\u00a0', ' ')); return m.group(0) if m else None
def resumen_viaje(pg):
    return pg.evaluate("(() => { " + T + " const m = document.querySelector('.wsum'); if (!m) return null; return { total: t(m.querySelector('.wsrow[data-k=total] b')), nota: t(document.querySelector('.wsnote')) }; })()")
VENT = "(() => { " + T + """ const d = document.querySelector('#dlgback.open #dlg.exceso'); if (!d) return null;
  return { rows: [...d.querySelectorAll('.excrow')].map(r => ({ d: +r.dataset.d, num: t(r.querySelector('.excnum')), why: t(r.querySelector('.excwhy')), fix: t(r.querySelector('.excfix')), no: !!r.querySelector('.excfix.no'), btns: r.querySelectorAll('.excbtns button').length })),
    ancho: [d.scrollWidth, d.clientWidth], html: d.querySelectorAll('.excwhy *').length }; })()"""
def abrir_exceso(pg, dias):
    pg.evaluate("dias => App._exceso(dias, true, { next: () => {} })", dias); pg.wait_for_timeout(400)
    return pg.evaluate(VENT)

with sync_playwright() as p:
    b = browser(p)

    # ---------- A: el día cuenta las estaciones ----------
    pg, errs = pagina(b, 390)
    @sec('A')
    def _():
        setup(pg, *PARIS, assign=dia0(CINCO), extra=nivel(2)); dia(pg)
        R, D, tr = rutas(pg), del_dia(pg), tramos(pg)
        con = [x for x in R if x['r'] and x['r']['tipo'] == 'ruta']
        chk(len(R) == 4 and len(con) == 3 and D['conLinea'] == 3 and D['km'] > 2.5, 'A: el día tiene 4 tramos y a 3 se les muestra una línea (unos 3 km hasta las estaciones)', [[x['modo'] for x in R], D])
        chk(all(isinstance(x.get('est'), (int, float)) for x in R) and abs(sum(x['est'] for x in R) - D['km']) < 1e-6 and all((x['est'] > 0) == bool(x['r'] and x['r']['tipo'] == 'ruta') for x in R),
            'A: el armado guarda en cada tramo lo que se camina hasta sus estaciones, y es lo mismo que dicen los bloques de las líneas', [[x.get('est') for x in R], D['km']])
        pg.click('.statcard .scwalk'); pg.wait_for_timeout(300)
        d = desglose(pg); f = d['filas'].get('estaciones') if d else None
        chk(d is not None and d['abierto'] and list(d['filas'].keys()) == ['traslados', 'paseos', 'visitas', 'estaciones'], 'A: el desglose «A pie» tiene cuatro renglones; el de las estaciones va al final', d)
        chk(f is not None and f['txt'] == 'Hasta las estaciones (estimado)' and f['v'] == renglon(D['km']), 'A: el renglón dice «Hasta las estaciones (estimado)» y lo que suman las líneas del día; ya no dice «no suma al total»', [f, D['km']])
        cuatro = [unidades(d['filas'][k]['v']) for k in ('traslados', 'paseos', 'visitas', 'estaciones')]
        chk(None not in cuatro and d['total'] == total_de(cuatro) and d['total'] != total_de(cuatro[:3]), 'A: el total del día es la suma de los cuatro renglones tal como se ven (las estaciones entran)', [d['total'], cuatro])
        chk('Lo de las estaciones es una estimación: la distancia en línea recta hasta cada estación, más un 30 %.' in d['notas'], 'A: una nota del desglose dice de dónde sale lo de las estaciones y que es una estimación', d['notas'])
        # el armado no se mueve por las estaciones: el tramo corto sigue a pie y el día muestra su número real, por encima de 4,4 km
        chk([x['modo'] for x in R].count('walk') == 1 and [x['modo'] for x in R].count('transit') == 3 and not any(x.get('capped') for x in R), 'A: contar las estaciones no pasa ningún tramo a transporte: el tramo corto del día sigue a pie', [[x['modo'], x.get('capped')] for x in R])
        chk(not any('según tu límite de distancia a pie' in x['nota'] for x in tr) and sum(1 for x in tr if 'walk' in x['cls']) == 1, 'A: ningún tramo dice «según tu límite de distancia a pie»', [[x['cls'], x['nota']] for x in tr])
        chk(decimas(d['total']) > 44 and unidades(d['filas']['traslados']['v']) is not None and unidades(d['filas']['traslados']['v']) > 30, 'A: el día muestra su número real, por encima de tu máximo más el 10 % (4 km → hasta 4,4)', [d['total'], d['filas']['traslados']])
        chk(sum(1 for x in tr if x['pie'].startswith('Unos ') and x['pie'].endswith('a pie hasta las estaciones (estimado)')) == 3, 'A: cada tramo con línea sigue diciendo cuánto se camina hasta sus estaciones (estimado)', [x['pie'] for x in tr])
        chk(d['ancho'][0] <= d['ancho'][1] + 1, 'A: a 390 px el desglose no se desborda', d['ancho'])
        total = d['total']
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(200); pg.evaluate("App.view('all')"); pg.wait_for_timeout(600)
        resumen = [un_total(x) for x in pg.evaluate("[...document.querySelectorAll('.sumday .sumwalk')].map(e => e.textContent)")]
        chk(resumen[:1] == [total], 'A: el resumen de días dice el mismo total', [resumen, total])
        pg.evaluate("App.tab('map')"); pg.evaluate("App.view('all')"); pg.wait_for_timeout(500)
        lista = [un_total(x) for x in pg.evaluate("[...document.querySelectorAll('#legend .lrow small')].map(e => e.textContent)")]
        chk(total in lista, 'A: la lista de días del mapa dice el mismo total', [lista, total])
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(200); pg.evaluate("App.walkSummary()"); pg.wait_for_timeout(400)
        ws = resumen_viaje(pg)
        chk(ws is not None and ws['total'] == total and ws['nota'] == 'Incluye traslados a pie, paseos, un mínimo estimado de 200 m por lugar visitado y lo que se camina hasta las estaciones (estimado). En museos grandes, parques y excursiones se camina más.',
            'A: el resumen de la caminata del viaje da el mismo total y su nota dice que incluye las estaciones (estimado)', ws)
        pg.evaluate("App.close()"); pg.wait_for_timeout(200)
        v = abrir_exceso(pg, [0]); r = v['rows'][0] if v and v['rows'] else None
        chk(r is not None and len(v['rows']) == 1 and total in r['num'] and f"Hasta las estaciones: {renglon(D['km'])} (estimado)" in r['why'] and f"Traslados a pie: {d['filas']['traslados']['v']}" in r['why'],
            'A: la ventana de los días que superan tu preferencia lista el día y dice de dónde sale el total, con las estaciones como estimado', r)
        chk(r is not None and r['no'] and r['fix'] == 'No hay un paseo a pie para ajustar: el total viene de las visitas, de los traslados a pie y de lo que se camina hasta las estaciones.', 'A: …y por qué no tiene ajuste', r and r['fix'])
        chk(not errs, 'A: sin errores de página', errs[:3])
    pg.context.close()

    # ---------- B: un día que se pasa solo por las estaciones ----------
    pg, errs = pagina(b, 390)
    @sec('B')
    def _():
        setup(pg, *PARIS, assign=[{**x, 'auto': True} for x in dia0(SEIS)], extra=nivel(2)); dia(pg)
        R, D = rutas(pg), del_dia(pg)
        chk(all(x['modo'] != 'walk' for x in R) and D['conLinea'] >= 4 and D['km'] > 3.6, 'B: seis lugares muy repartidos: ningún tramo a pie y más de 3,6 km hasta las estaciones', [[x['modo'] for x in R], D])
        pg.click('.statcard .scwalk'); pg.wait_for_timeout(300); d = desglose(pg)
        chk(d is not None and decimas(d['total']) > 44 and d['filas']['estaciones']['v'] == renglon(D['km']), 'B: el día muestra su número real, por encima de tu máximo más el 10 %', d and [d['total'], d['filas']])
        v = abrir_exceso(pg, [0])
        r = v['rows'][0] if v and v['rows'] else None
        chk(r is not None and len(v['rows']) == 1 and 'Tu máximo: 4 km' in r['num'] and d['total'] in r['num'], 'B: la ventana de los días que superan tu preferencia lista ese día con su total', v)
        chk(r is not None and f"Hasta las estaciones: {renglon(D['km'])} (estimado)" in r['why'] and '6 visitas: 1,2 km' in r['why'], 'B: …y explica de dónde sale: las visitas y «Hasta las estaciones: … (estimado)»', r and r['why'])
        chk(r is not None and r['no'] and r['btns'] == 0 and r['fix'] == 'No hay un paseo a pie para ajustar: el total viene de las visitas y de lo que se camina hasta las estaciones.', 'B: no ofrece un ajuste que no existe y dice por qué', r and r['fix'])
        chk(v is not None and v['ancho'][0] <= v['ancho'][1] + 1 and v['html'] == 0, 'B: a 390 px la ventana no se desborda', v and v['ancho'])
        chk(not errs, 'B: sin errores de página', errs[:3])
    pg.context.close()

    # ---------- C y D: donde no hay estaciones que contar, todo como siempre ----------
    pg, errs = pagina(b, 390)
    @sec('C')
    def _():
        setup(pg, *PARIS, assign=dia0(CINCO), extra=nivel(2, move='taxi')); dia(pg)
        R = rutas(pg)
        chk(any(x['modo'] == 'taxi' for x in R) and any(x['modo'] == 'walk' for x in R) and all(x.get('est') == 0 for x in R) and not any(x.get('capped') for x in R), 'C: en taxi no se cuenta ninguna estación y el tramo corto se camina, como en la v58.57', [[x['modo'], x.get('est')] for x in R])
        pg.click('.statcard .scwalk'); pg.wait_for_timeout(300); d = desglose(pg)
        tres = [unidades(d['filas'][k]['v']) for k in ('traslados', 'paseos', 'visitas')] if d else []
        chk(d is not None and 'estaciones' not in d['filas'] and None not in tres and d['total'] == total_de(tres), 'C: el desglose no tiene el renglón de las estaciones y el total es el de los tres renglones', d)
        chk(not any('estaciones' in n for n in d['notas']), 'C: …ni la nota de las estaciones', d['notas'])
        chk(not errs, 'C: sin errores de página', errs[:3])
    @sec('D')
    def _():
        setup(pg, *ROMA, assign=dia0(['r-coliseo', 'r-vaticanos', 'r-borghese', 'r-trevi']), extra=nivel(2)); dia(pg)
        R = rutas(pg)
        chk(len(R) == 3 and any(x['modo'] == 'transit' for x in R) and all(x.get('est') == 0 for x in R), 'D: Roma no tiene estaciones cargadas: hay tramos en transporte y ninguno cuenta caminata', [[x['modo'], x.get('est')] for x in R])
        pg.click('.statcard .scwalk'); pg.wait_for_timeout(300); d = desglose(pg)
        tres = [unidades(d['filas'][k]['v']) for k in ('traslados', 'paseos', 'visitas')] if d else []
        chk(d is not None and 'estaciones' not in d['filas'] and None not in tres and d['total'] == total_de(tres), 'D: sin renglón de estaciones; el total es el de siempre', d)
        pg.evaluate("App.walkSummary()"); pg.wait_for_timeout(400); ws = resumen_viaje(pg)
        chk(ws is not None and ws['nota'] == 'Incluye traslados a pie, paseos y un mínimo estimado de 200 m por lugar visitado. En museos grandes, parques y excursiones se camina más.', 'D: la nota del resumen del viaje es la de siempre (no nombra estaciones)', ws)
        pg.evaluate("App.close()"); pg.wait_for_timeout(200)
        chk(not errs, 'D: sin errores de página', errs[:3])
    pg.context.close()

    # ---------- E: en la computadora ----------
    pg, errs = pagina(b, 1280, 800, False)
    @sec('E')
    def _():
        setup(pg, *PARIS, assign=[{**x, 'auto': True} for x in dia0(SEIS)], extra=nivel(2)); dia(pg)
        pg.click('.statcard .scwalk'); pg.wait_for_timeout(300); d = desglose(pg)
        chk(d is not None and d['abierto'] and 'estaciones' in d['filas'] and d['ancho'][0] <= d['ancho'][1] + 1, 'E: a 1280 px el desglose con el renglón de las estaciones no se desborda', d and d['ancho'])
        v = abrir_exceso(pg, [0])
        chk(v is not None and len(v['rows']) == 1 and v['ancho'][0] <= v['ancho'][1] + 1, 'E: …ni la ventana del día que supera tu preferencia', v and v['ancho'])
        chk(not errs, 'E: sin errores de página', errs[:3])
    pg.context.close()
    b.close()
