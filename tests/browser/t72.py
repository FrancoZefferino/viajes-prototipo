# tiempo-maximo: 600
# v58.54 · Caminatas 4, parte A: estaciones de transporte público en el mapa (definido con Franco el 26/12/2026).
# Los datos salen de OpenStreetMap (scripts/transporte). Acá se mira lo que ve el viajero:
# A. París: el botón «Estaciones» está y prendido; el mapa tiene las estaciones de la ciudad (metro, tranvía, tren, funicular y barco), sin paradas
#    de ómnibus; aparecen al acercar (desde zoom 13) y los íconos de estaciones del mapa de fondo se tapan. Las paradas de ómnibus y los aeropuertos
#    del mapa de fondo quedan: Belanco todavía no dibuja paradas de ómnibus (revisión del 26/12/2026: antes se tapaban y no quedaba ninguna a la vista).
# B. El botón las oculta y las muestra; la elección queda guardada al recargar.
# C. Filtros: bloque «Transporte público» con una fila por medio que la ciudad tiene; cada fila apaga el suyo; no cuenta en «n/8» ni lo tocan
#    «Marcar todos» y «Desmarcar todos»; con las estaciones ocultas las filas quedan apagadas y lo dice.
# D. Tocar una estación abre una ventanita con su nombre, su medio y sus líneas, y dice que salen de OpenStreetMap y que puede faltar alguna (o que no
#    las tiene). Mientras se señala el alojamiento, no se abre (el toque marca el alojamiento).
# E. Roma (todavía sin datos): ni botón ni filas ni estaciones, y el mapa de fondo queda como viene.
# F. Viaje París + Roma: al cambiar de ciudad cambian el botón, las estaciones y el mapa de fondo.
# G. El tramo en transporte de París dice «en metro, tranvía u ómnibus» (antes, «en transporte público»).
# H. A 390 px y a 1280 px nada se desborda; a 390 el botón es solo el dibujo (con su nombre para lectores de pantalla). Tocar el pin de un lugar cierra la ventanita.
# I. Con el celular acostado (844 × 390) el panel de filtros sigue teniendo su alto de siempre.
# En todas: sin errores de página.
import sys, json; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:400]))
def sec(nombre):
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:240])
    return deco

# Un mapa de fondo de mentira con las dos clases de capa que en el de verdad dibujan estaciones y paradas (poi_transit y poi_r1)
P = lambda clase, rank: {'type': 'Feature', 'geometry': {'type': 'Point', 'coordinates': [2.35, 48.86]}, 'properties': {'class': clase, 'rank': rank}}
F_R1 = ['all', ['>=', ['get', 'rank'], 1], ['<', ['get', 'rank'], 7]]
F_TR = ['match', ['get', 'class'], ['airport', 'bus', 'rail'], True, False]
FONDO = json.dumps({'version': 8, 'sources': {'falso': {'type': 'geojson', 'data': {'type': 'FeatureCollection', 'features': [P('railway', 1), P('bus', 2), P('airport', 1), P('shop', 3)]}}},
    'layers': [{'id': 'bg', 'type': 'background', 'paint': {'background-color': '#e8eef1'}},
               {'id': 'poi_r1', 'type': 'circle', 'source': 'falso', 'filter': F_R1, 'paint': {'circle-radius': 3}},
               {'id': 'poi_transit', 'type': 'circle', 'source': 'falso', 'filter': F_TR, 'paint': {'circle-radius': 3}}]})
def pagina(b, W, H=844, mobile=True):
    pg, errs = mk(b, W, H, mobile)
    pg.route('**/tiles.openfreemap.org/**', lambda r: r.fulfill(status=200, content_type='application/json', body=FONDO))   # la última ruta registrada manda
    return pg, errs

PARIS = ('paris', '2027-03-10', '2027-03-12')
ROMA = ('roma', '2027-01-19', '2027-01-22')
GRUPOS = ['metro', 'tranvia', 'tren', 'cable', 'barco']
EST = "() => App._estaciones()"
def est(pg): return pg.evaluate(EST)
def mapa(pg):
    pg.evaluate("App.tab('map')"); pg.wait_for_function("() => { const e = App._estaciones(); return !!e; }"); pg.wait_for_timeout(500)
def boton(pg):
    return pg.evaluate("""() => { const b = document.querySelector('#filters .trbtn'); if (!b) return null; const r = b.getBoundingClientRect();
      return { pressed: b.getAttribute('aria-pressed'), label: b.getAttribute('aria-label') || '', txt: b.innerText.replace(/\\s+/g, ' ').trim(), ic: !!b.querySelector('svg'), w: Math.round(r.width), right: Math.round(r.right), visible: r.width > 0 }; }""")
def filas(pg):
    return pg.evaluate("""() => { const t = e => e ? e.innerText.replace(/\\s+/g, ' ').trim() : ''; const b = document.querySelector('#filters .fmenu .ftr'); if (!b) return null;
      return { titulo: (b.querySelector('.ftrh') || {}).textContent || '', nota: t(b.querySelector('.fnote')),
        filas: [...b.querySelectorAll('.frow')].map(r => ({ k: r.dataset.tr, txt: t(r.querySelector('.fl')), on: r.querySelector('input').checked, off: r.querySelector('input').disabled, img: !!r.querySelector('img, svg') })) }; }""")
def cuenta(pg): return pg.evaluate("() => (document.querySelector('#filters .fbtn small') || {}).textContent || ''")
def guardado(pg): return pg.evaluate("() => (JSON.parse(localStorage.getItem('viajes-v4')) || {}).tr || null")
def abrir_filtros(pg):
    if not pg.query_selector('#filters .fmenu'): pg.click('#filters .fbtn:not(.onlybtn):not(.trbtn)'); pg.wait_for_timeout(200)
def cerrar_filtros(pg):
    if pg.query_selector('#filters .fmenu'): pg.click('#filters .fbtn:not(.onlybtn):not(.trbtn)'); pg.wait_for_timeout(200)
def ventanita(pg):
    return pg.evaluate("""() => { const t = e => e ? e.textContent.replace(/\\s+/g, ' ').trim() : ''; const p = document.querySelector('.tr-pop'); if (!p) return null;
      return { nombre: t(p.querySelector('.trp-n')), medio: t(p.querySelector('.trp-m')), lineas: [...p.querySelectorAll('.trl')].map(x => t(x)), nota: t(p.querySelector('.trp-nota')), html: p.querySelectorAll('.trp-n *').length }; }""")
def tocar_estacion(pg, nombre):
    p = pg.evaluate("n => App._irAEstacion(n)", nombre)
    if not p: return None
    pg.wait_for_timeout(1500)          # que el mapa termine de dibujar y acomodar los íconos
    pg.mouse.click(p['x'], p['y']); pg.wait_for_timeout(500)
    return p

with sync_playwright() as p:
    b = browser(p)

    # ---------- A a D y G: París, en el celular ----------
    pg, errs = pagina(b, 390)
    @sec('A')
    def _():
        setup(pg, *PARIS); mapa(pg)
        bt, e = boton(pg), est(pg)
        chk(bt is not None and bt['pressed'] == 'true' and bt['ic'] and 'Estaciones' in bt['label'], 'A: en París está el botón «Estaciones», prendido', bt)
        chk(e['ciudad'] == 'paris' and e['total'] > 400 and sorted(e['porGrupo'].keys()) == sorted(GRUPOS), 'A: el mapa tiene las estaciones de París: metro, tranvía, tren, funicular y barco', e)
        chk(e['porGrupo'].get('metro', 0) > 250 and 'bus' not in e['porGrupo'] and 'omnibus' not in e['porGrupo'], 'A: son las del metro y los demás medios; no hay paradas de ómnibus', e['porGrupo'])
        chk(e['minzoom'] == 13, 'A: las estaciones aparecen al acercar el mapa (desde zoom 13)', e['minzoom'])
        f = e['base'].get('poi_transit'); tapa = json.dumps(f[2]) if isinstance(f, list) and len(f) == 3 else ''
        chk(set(e['base'].keys()) == {'poi_r1', 'poi_transit'} and all(c in tapa for c in ['railway', 'ferry_terminal', 'aerialway']) and f[1] == F_TR,
            'A: en el mapa de fondo se tapan sus íconos de estaciones (lo demás queda como viene)', e['base'])
        chk(tapa != '' and 'bus' not in tapa and 'airport' not in tapa, 'A: las paradas de ómnibus y los aeropuertos del mapa de fondo no se tapan (Belanco todavía no dibuja paradas de ómnibus)', tapa)
    @sec('B')
    def _():
        total = est(pg)['total']
        pg.click('#filters .trbtn'); pg.wait_for_timeout(400)
        bt, e, g = boton(pg), est(pg), guardado(pg)
        chk(bt['pressed'] == 'false' and e['total'] == 0 and g and g['on'] is False, 'B: tocar el botón oculta las estaciones y lo guarda', [bt, e['total'], g])
        chk('railway' in json.dumps(e['base']), 'B: con las estaciones ocultas el mapa de fondo no vuelve a mostrar las suyas (el mapa queda limpio)', e['base'])
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300); mapa(pg)
        bt, e = boton(pg), est(pg)
        chk(bt['pressed'] == 'false' and e['total'] == 0, 'B: al recargar siguen ocultas', [bt, e['total']])
        pg.click('#filters .trbtn'); pg.wait_for_timeout(400)
        bt, e = boton(pg), est(pg)
        chk(bt['pressed'] == 'true' and e['total'] == total and guardado(pg)['on'] is True, 'B: tocarlo de nuevo las muestra todas', [bt, e['total'], total])
    @sec('C')
    def _():
        antes, n8 = est(pg), cuenta(pg)
        abrir_filtros(pg); f = filas(pg)
        chk(f is not None and f['titulo'] == 'Transporte público' and [x['k'] for x in f['filas']] == GRUPOS and all(x['on'] and not x['off'] and x['img'] for x in f['filas']),
            'C: el panel de filtros tiene «Transporte público» con una fila por medio de París, todas marcadas', f)
        chk([x['txt'] for x in f['filas']] == ['Metro', 'Tranvía', 'Tren', 'Funicular y teleférico', 'Barco'] and 'acercar' in f['nota'] and 'OpenStreetMap' in f['nota'], 'C: las filas se llaman como los medios y la nota dice que aparecen al acercar y de dónde salen', f)
        pg.click('#filters .ftr .frow[data-tr="tranvia"] input'); pg.wait_for_timeout(400)
        e, f = est(pg), filas(pg)
        chk('tranvia' not in e['porGrupo'] and e['porGrupo'].get('metro') == antes['porGrupo']['metro'] and e['total'] == antes['total'] - antes['porGrupo']['tranvia'], 'C: desmarcar «Tranvía» saca solo las del tranvía', [e['porGrupo'], antes['porGrupo']])
        chk(f['filas'][1]['on'] is False and guardado(pg)['tranvia'] is False and cuenta(pg) == n8, 'C: queda guardado, y la cuenta de filtros («n/8») no cambia', [f['filas'][1], guardado(pg), cuenta(pg), n8])
        pg.click('#filters .fall button:has-text("Desmarcar todos")'); pg.wait_for_timeout(400)
        e1 = est(pg)
        pg.click('#filters .fall button:has-text("Marcar todos")'); pg.wait_for_timeout(400)
        e2 = est(pg)
        chk(e1['porGrupo'] == e['porGrupo'] and e2['porGrupo'] == e['porGrupo'], 'C: «Desmarcar todos» y «Marcar todos» son de los lugares: no tocan el transporte', [e1['porGrupo'], e2['porGrupo']])
        cerrar_filtros(pg); pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300); mapa(pg)
        chk('tranvia' not in est(pg)['porGrupo'], 'C: al recargar el tranvía sigue desmarcado', est(pg)['porGrupo'])
        pg.click('#filters .trbtn'); pg.wait_for_timeout(300); abrir_filtros(pg); f = filas(pg)
        chk(all(x['off'] for x in f['filas']) and 'ocultas' in f['nota'], 'C: con las estaciones ocultas las filas quedan apagadas y la nota lo dice', f)
        cerrar_filtros(pg); pg.click('#filters .trbtn'); pg.wait_for_timeout(300); abrir_filtros(pg)
        pg.click('#filters .ftr .frow[data-tr="tranvia"] input'); pg.wait_for_timeout(400); cerrar_filtros(pg)
        chk(est(pg)['porGrupo'] == antes['porGrupo'], 'C: marcar de nuevo «Tranvía» las devuelve', est(pg)['porGrupo'])
    @sec('D')
    def _():
        chk(ventanita(pg) is None, 'D: de entrada no hay ninguna ventanita abierta')
        pt = tocar_estacion(pg, 'Cité'); v = ventanita(pg)
        chk(pt is not None and v is not None and v['nombre'] == 'Cité' and v['medio'] == 'Metro' and v['lineas'] == ['4'] and v['html'] == 0, 'D: tocar la estación «Cité» abre su ventanita: nombre, «Metro» y la línea 4', [pt, v])
        chk(v is not None and v['nota'] == 'Líneas según OpenStreetMap: puede faltar alguna.', 'D: la ventanita dice de dónde salen las líneas y que puede faltar alguna', v)
        tocar_estacion(pg, 'Paris Montparnasse'); v = ventanita(pg)
        chk(v is not None and v['medio'] == 'Tren' and v['lineas'] == [] and v['nota'] == 'No tenemos cargados los trenes de esta estación.', 'D: una estación de tren sin líneas dice que no las tenemos cargadas (no que no pase ningún tren)', v)
        pt = tocar_estacion(pg, 'Châtelet'); v = ventanita(pg)
        chk(v is not None and v['nombre'] == 'Châtelet' and len(v['lineas']) >= 4 and '1' in v['lineas'] and len(pg.query_selector_all('.tr-pop')) == 1, 'D: tocar otra («Châtelet») cambia la ventanita: una sola abierta, con sus líneas', v)
        pg.click('#filters .trbtn'); pg.wait_for_timeout(400)
        chk(ventanita(pg) is None, 'D: al ocultar las estaciones la ventanita se cierra')
        pg.click('#filters .trbtn'); pg.wait_for_timeout(400)
        pg.evaluate("App.pickHotel()"); pg.wait_for_timeout(500)
        chk(boton(pg) is not None, 'D: mientras se señala el alojamiento el botón sigue', boton(pg))
        tocar_estacion(pg, 'Cité'); pg.wait_for_timeout(600)
        h = pg.evaluate("() => { const s = JSON.parse(localStorage.getItem('viajes-v4')); return s.trip.legs[0].hotel; }")
        chk(ventanita(pg) is None and h is not None and abs(h['lat'] - 48.8553) < 0.003, 'D: mientras se señala el alojamiento, tocar una estación no abre la ventanita: marca el alojamiento ahí', [ventanita(pg), h])
    @sec('G')
    def _():
        setup(pg, *PARIS, assign=[{'uid': 'a1', 'id': 'sacrecoeur', 'day': 0}, {'uid': 'a2', 'id': 'pantheon', 'day': 0}], extra={'prefs': {'fitness': 2, 'priority': 'comodidad', 'pace': 'normal'}})
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(400); pg.evaluate("App.view(0)"); pg.wait_for_timeout(900)
        tr = pg.eval_on_selector_all('.legline.mv.transit .mvchip', "els => els.map(e => e.textContent.replace(/\\s+/g, ' ').trim())")
        # v58.55 (parte B): la expectativa cambió a propósito. Antes el chip decía siempre la etiqueta de la ciudad («en metro, tranvía u ómnibus»);
        # ahora, si se encontró una línea que sirve, dice la línea («en Metro 4 y Tren B»). Lo que sigue valiendo de la parte A es que nunca vuelve
        # a decir «transporte público» a secas en una ciudad con su transporte nombrado. El detalle de la línea lo comprueba t73.
        import re
        bien = lambda x: 'en metro, tranvía u ómnibus' in x or re.search(r' en (Metro|Tranvía|Tren|Funicular|Teleférico) ?\S*', x)
        chk(len(tr) >= 1 and all(bien(x) and 'transporte público' not in x for x in tr), 'G: el tramo en transporte de París dice «en metro, tranvía u ómnibus» o el nombre de la línea, nunca «transporte público»', tr)
        chk(not errs, 'A a D y G (390 px): sin errores de página', errs[:3])
    pg.context.close()

    # ---------- E y F: Roma, y un viaje con las dos ----------
    pg, errs = pagina(b, 390)
    @sec('E')
    def _():
        setup(pg, *ROMA); mapa(pg)
        e = est(pg); abrir_filtros(pg)
        chk(boton(pg) is None and filas(pg) is None, 'E: en Roma (sin datos todavía) no hay botón «Estaciones» ni filas de transporte', [boton(pg), filas(pg)])
        chk(e['ciudad'] is None and e['total'] == 0 and e['base'] == {'poi_r1': F_R1, 'poi_transit': F_TR}, 'E: no hay estaciones y el mapa de fondo queda como viene', e)
        cerrar_filtros(pg)
    @sec('F')
    def _():
        legs = [{'id': 'L1', 'city': 'paris', 'start': '2027-03-10', 'end': '2027-03-12', 'hotel': None}, {'id': 'L2', 'city': 'roma', 'start': '2027-03-12', 'end': '2027-03-14', 'hotel': None}]
        setup(pg, 'paris', extra={'trip': {'city': 'paris', 'legs': legs}}); mapa(pg)
        e = est(pg)
        chk(boton(pg) is not None and e['ciudad'] == 'paris' and e['total'] > 400, 'F: viaje París + Roma, viendo París: botón y estaciones', [boton(pg), e['ciudad'], e['total']])
        tocar_estacion(pg, 'Cité')
        chk(ventanita(pg) is not None, 'F: se abre la ventanita de una estación de París', ventanita(pg))
        pg.evaluate("App.showCity('roma')"); pg.wait_for_timeout(1200)
        e = est(pg)
        chk(boton(pg) is None and e['ciudad'] is None and e['total'] == 0 and e['base'] == {'poi_r1': F_R1, 'poi_transit': F_TR} and ventanita(pg) is None, 'F: al pasar a Roma se van el botón, las estaciones y la ventanita, y vuelve el mapa de fondo', [boton(pg), e])
        pg.evaluate("App.showCity('paris')"); pg.wait_for_timeout(1200)
        e = est(pg)
        chk(boton(pg) is not None and e['ciudad'] == 'paris' and e['total'] > 400 and 'railway' in json.dumps(e['base']), 'F: al volver a París, vuelven', [boton(pg), e['ciudad'], e['total']])
        chk(not errs, 'E y F: sin errores de página', errs[:3])
    pg.context.close()

    # ---------- H: nada se desborda ----------
    for W, H, mobile in ((390, 844, True), (1280, 800, False)):
        pg, errs = pagina(b, W, H, mobile)
        @sec(f'H {W}')
        def _():
            setup(pg, *PARIS, assign=[{'uid': 'a1', 'id': 'louvre', 'day': 0}]); mapa(pg)
            bt = boton(pg)
            m = pg.evaluate("""() => { const w = document.documentElement.clientWidth, bs = [...document.querySelectorAll('#filters .fbtn')].map(b => b.getBoundingClientRect());
              return { w, sw: document.documentElement.scrollWidth, n: bs.length, derecha: Math.max(...bs.map(r => Math.round(r.right))), filas: new Set(bs.map(r => Math.round(r.top))).size,
                pisan: bs.some((a, i) => bs.some((c, j) => j > i && a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1)) }; }""")
            chk(bt is not None and m['n'] == 3 and m['sw'] <= m['w'] and m['derecha'] <= m['w'] and not m['pisan'], f'H {W}: «Filtros», «Estaciones» y «Solo mi viaje» entran sin pisarse ni desbordar', [bt, m])
            if W == 390: chk(m['filas'] == 1 and bt['txt'] == '' and bt['w'] <= 48, 'H 390: los tres van en un renglón; «Estaciones» es solo el dibujo (su nombre va para lectores de pantalla)', [bt, m])
            else: chk('Estaciones' in bt['txt'], 'H 1280: en pantalla grande el botón dice «Estaciones»', bt)
            abrir_filtros(pg)
            f = pg.evaluate("""() => { const m = document.querySelector('#filters .fmenu'), r = m.getBoundingClientRect(); return { r: Math.round(r.right), w: document.documentElement.clientWidth, sw: m.scrollWidth, cw: m.clientWidth }; }""")
            chk(f['r'] <= f['w'] and f['sw'] <= f['cw'], f'H {W}: el panel de filtros con el bloque de transporte no se desborda', f)
            v = pg.evaluate("""() => { const m = document.querySelector('#filters .fmenu').getBoundingClientRect(), h = document.querySelector('#filters .ftrh').getBoundingClientRect(), f1 = document.querySelector('#filters .ftr .frow').getBoundingClientRect(),
              d = document.querySelector('#daybar').getBoundingClientRect(); return { menu: Math.round(m.bottom), titulo: Math.round(h.bottom), fila: Math.round(f1.bottom), dias: d.height ? Math.round(d.top) : null }; }""")
            chk(v['titulo'] <= v['menu'] and v['fila'] <= v['menu'], f'H {W}: al abrir los filtros se ve que hay transporte público sin tener que bajar (el título y la primera fila)', v)
            if W == 390: chk(v['dias'] is None or v['menu'] <= v['dias'], 'H 390: el panel de filtros no tapa el selector de días', v)
            if W == 390:
                cerrar_filtros(pg); tocar_estacion(pg, 'Cité'); abierta = ventanita(pg) is not None
                pg.mouse.move(195, 560); pg.mouse.wheel(0, 500); pg.wait_for_timeout(1500)       # se aleja el mapa para tener pines a la vista (la ventanita sigue abierta)
                sigue = ventanita(pg) is not None
                pin = pg.evaluate("""() => { const w = innerWidth, h = innerHeight; for (const m of document.querySelectorAll('.mk')) { const r = m.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
                  if (x < 20 || x > w - 20 || y < 130 || y > h - 170) continue; const e = document.elementFromPoint(x, y); if (e && e.closest('.mk') === m) return { x, y }; } return null; }""")
                if pin: pg.mouse.click(pin['x'], pin['y']); pg.wait_for_timeout(600)
                chk(abierta and sigue and pin is not None and ventanita(pg) is None, 'H 390: tocar el pin de un lugar cierra la ventanita de la estación', [abierta, sigue, pin, ventanita(pg)])
            chk(not errs, f'H {W}: sin errores de página', errs[:3])
        pg.context.close()

    # ---------- I: el celular acostado ----------
    pg, errs = pagina(b, 844, 390, True)
    @sec('I')
    def _():
        setup(pg, *PARIS); mapa(pg); abrir_filtros(pg)
        m = pg.evaluate("() => { const m = document.querySelector('#filters .fmenu'), r = m.getBoundingClientRect(); return { alto: Math.round(r.height), vh: innerHeight, abajo: Math.round(r.bottom), filas: m.querySelectorAll('.frow').length }; }")
        chk(m['alto'] >= 0.44 * m['vh'] and m['abajo'] <= m['vh'] and m['filas'] >= 8, 'I: con el celular acostado (844 × 390) el panel de filtros tiene el alto de siempre (46 % de la pantalla), no una rendija', m)
        chk(not errs, 'I: sin errores de página', errs[:3])
    pg.context.close()
    b.close()
