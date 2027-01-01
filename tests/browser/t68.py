# tiempo-maximo: 900
# v58.50 · Caminatas 1: mostrar la caminata del día (definido con Franco el 23/12/2026).
# A. El total «A pie» lleva «≈» y es el mismo en sus tres lugares: la lista de días del mapa, el resumen de días y la tarjeta del día.
# B. En la tarjeta del día, tocar «A pie» abre el desglose: «Traslados a pie», «Paseos a pie» y «Dentro de las visitas (mínimo estimado)».
#    Arranca cerrado, la suma de los tres renglones es el total, y lleva el aviso fijo de los 200 m por lugar.
# C. Sin alojamiento cargado, el desglose avisa que no cuenta la ida y la vuelta.
# D. Lo estimado se dice: un traslado o una caminata propia sin ruta real llevan «(aprox.)».
# E. En un celular angosto, con el desglose abierto, nada se desborda.
# F. Arriba del itinerario, al lado de «N lugares», va una etiqueta con los km del viaje («≈ N,N km»). En un celular baja a un segundo renglón.
# G. Al tocarla se abre el resumen: total del viaje, promedio de los días con visitas y día más caminado (con un botón para ir a ese día).
# H. Un viaje sin lugares no muestra la etiqueta. Un día de cambio de ciudad (dos jornadas, una fecha) cuenta como un solo día.
# Las tiendas salen de «Planificación inteligente» (decisión de Franco del 23/12/2026); siguen en el mapa para marcarlas a mano:
# I. El asistente ya no ofrece «Compras», y las tiendas no se pueden elegir como imprescindibles ni figuran entre los lugares a excluir.
# J. Un itinerario nuevo no trae tiendas, tampoco si había quedado una guardada entre los imprescindibles de una versión anterior.
# K. Desde el mapa una tienda se marca a mano como siempre y aparece en el itinerario; no suma los 200 m de «Dentro de las visitas».
# L. Lo que encontró la revisión independiente: el día más caminado abre una jornada con visitas (no la libre del día de cambio de ciudad);
#    completar un día con una tienda puesta a mano no avisa «tu máximo es 0»; sin km para mostrar no hay etiqueta; las aclaraciones se leen bien.
import sys, re, json, math, subprocess; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:300]))
def sec(nombre):
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:200])
    return deco

HOTEL = {'lat': 41.9028, 'lng': 12.4964, 'label': 'Hotel Roma'}
# Día 1: dos visitas · Día 2: dos visitas y un paseo del catálogo · Día 3: una visita y una caminata propia · Días 4 y 5: libres
ASG = [{'uid': f'a{i}', 'id': pid, 'day': d} for i, (pid, d) in enumerate([('r-coliseo', 0), ('r-foro', 0), ('r-panteon', 1), ('r-trevi', 1), ('w-r-centro', 1), ('r-navona', 2), ('cw-1', 2)])]
PROPIA = {'customWalks': [{'id': 'cw-1', 'from': 'r-trevi', 'to': 'r-navona'}]}
AVISO = 'Se cuentan 200 m por lugar. En museos grandes, parques y excursiones se camina más.'
SIN_HOTEL = 'Sin alojamiento cargado: no cuenta la ida y la vuelta.'
TOTAL = re.compile(r'≈ \d+,\d km')

REPO = '/home/claude/viajes-prototipo'
def S(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
def tiendas(city):   # las tiendas de una ciudad, leídas del catálogo (id → nombre)
    js = f"await import('{REPO}/tests/support/cargar-todo.mjs'); const m = await import('{REPO}/src/data/index.js'); console.log(JSON.stringify(Object.fromEntries(Object.values(m.BY_ID).filter(x => x.city === '{city}' && x.cat === 'tienda').map(x => [x.id, x.name]))))"
    return json.loads(subprocess.run(['node', '--input-type=module', '-e', js], capture_output=True, text=True).stdout.strip().splitlines()[-1])
def cuerpo(pg): return pg.evaluate("document.querySelector('.wz .wzbody').innerText.replace(/\\s+/g, ' ').trim()")
def pestanas(pg): return pg.evaluate("[...document.querySelectorAll('.wz .mcats:not(.mcities) .mcat')].map(x => x.innerText.replace(/\\s+/g, ' ').trim())")
def nombres(pg, caja): return pg.evaluate("c => [...document.querySelectorAll('#' + c + ' .mrow .mname')].map(e => e.innerText.trim())", caja)
PARIS = dict(city='paris', s='2027-01-19', e='2027-01-22')   # 4 días
def ruta_fija(r):
    """Hace de servicio de rutas a pie sin salir a internet: une los puntos pedidos con una línea y da su largo × 1,2."""
    pts = [tuple(map(float, x.split(','))) for x in r.request.url.split('/driving/')[1].split('?')[0].split(';')]
    def recta(a, c):
        p1, p2 = math.radians(a[1]), math.radians(c[1]); dl = math.radians(c[0] - a[0])
        return 2 * 6371000 * math.asin(math.sqrt(math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2))
    coords, dist = [], 0
    for a, c in zip(pts, pts[1:]):
        dist += recta(a, c) * 1.2
        coords += [[a[0] + (c[0] - a[0]) * i / 5, a[1] + (c[1] - a[1]) * i / 5] for i in range(6)]
    r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'},
              body=json.dumps({'code': 'Ok', 'routes': [{'distance': dist, 'duration': dist / 1.3, 'geometry': {'type': 'LineString', 'coordinates': coords}}], 'waypoints': [{'distance': 0, 'location': list(q)} for q in pts]}))
HP = {'lat': 48.8656, 'lng': 2.3212, 'label': 'Hotel París'}

def itinerario(pg, v='all'): pg.evaluate("App.tab('trip')"); pg.evaluate("v => App.view(v)", v); pg.wait_for_timeout(350)
def hay(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }", sel)
def sin_desborde(pg): return pg.evaluate("document.documentElement.scrollWidth - window.innerWidth") <= 0
def un_total(txt):   # donde el renglón se puede partir, «≈» va pegado a su número con un espacio que no corta: acá se lee como un espacio común
    m = TOTAL.search((txt or '').replace('\u00a0', ' ')); return m.group(0) if m else None
def decimas(txt):   # '≈ 9,1 km' → 91
    return int(round(float(txt.replace('≈', '').replace('km', '').strip().replace(',', '.')) * 10))
def metros(txt):    # '460 m' → 460 · '1,2 km' → 1200
    v = txt.strip()
    return int(v[:-2]) if v.endswith(' m') else int(round(float(v[:-3].replace(',', '.')) * 1000))
def total_tarjeta(pg): return pg.evaluate("(document.querySelector('.statcard .scwalk b') || {textContent: ''}).textContent.trim()")
def abierto(pg): return pg.evaluate("(document.querySelector('.statcard .scwalk') || {getAttribute: () => null}).getAttribute('aria-expanded')")
def tocar(pg): pg.click('.statcard .scwalk'); pg.wait_for_timeout(250)
RENGLONES = """(() => [...document.querySelectorAll('#walkbd .wbrow')].map(e => { const q = e.getBoundingClientRect(), l = e.querySelector('.wbl'), v = e.querySelector('b'), ql = l.getBoundingClientRect(), qv = v.getBoundingClientRect();
  return {k: e.dataset.k, rotulo: l.textContent.replace(/\\s+/g, ' ').trim(), valor: v.textContent.trim(), dentro: ql.left >= q.left - 1 && qv.right <= q.right + 1, sin_pisarse: ql.right <= qv.left + 1, lineas_valor: v.getClientRects().length}; }))()"""
def renglones(pg): return pg.evaluate(RENGLONES)
def notas(pg): return pg.evaluate("[...document.querySelectorAll('#walkbd .wbnote')].filter(e => e.getClientRects().length).map(e => e.textContent.replace(/\\s+/g, ' ').trim())")
def cierra(pg):     # ¿la suma de los tres renglones, a un decimal y con el medio para arriba, es el total?
    r = renglones(pg); suma = sum(metros(x['valor']) for x in r)
    return (suma + 50) // 100 == decimas(total_tarjeta(pg)), (r, total_tarjeta(pg))

with sync_playwright() as p:
    b = browser(p)

    # ---------- A. El mismo total, con «≈», en los tres lugares ----------
    for W, H, mobile in ((390, 844, True), (1280, 800, False)):
        @sec(f'A · {W}')
        def _():
            pg, errs = mk(b, W, H, mobile); t = f'A · {W}'
            setup(pg, 'roma', '2027-01-19', '2027-01-23', ASG, HOTEL, extra=PROPIA)
            pg.evaluate("App.tab('map')"); pg.evaluate("App.view('all')"); pg.wait_for_timeout(450)
            mapa = [un_total(x) for x in pg.evaluate("[...document.querySelectorAll('#legend .lrow small')].map(e => e.textContent)")]
            chk(len(mapa) == 3 and all(mapa), f'{t}: la lista de días del mapa muestra el total de cada día con «≈» (3 días con paradas)', mapa)
            itinerario(pg)
            resumen = [un_total(x) for x in pg.evaluate("[...document.querySelectorAll('.sumday .sumwalk')].map(e => e.textContent)")]
            chk(len(resumen) == 3 and all(resumen), f'{t}: el resumen de días muestra el total de cada día con «≈»', resumen)
            tarjeta = []
            for d in (0, 1, 2):
                itinerario(pg, d); tarjeta.append(total_tarjeta(pg))
            chk(all(TOTAL.fullmatch(x or '') for x in tarjeta), f'{t}: la tarjeta de cada día muestra «A pie» con la forma «≈ N,N km»', tarjeta)
            chk(mapa == resumen == tarjeta, f'{t}: el total es el mismo en los tres lugares', (mapa, resumen, tarjeta))
            chk(pg.evaluate("document.querySelector('.statcard .scwalk small').textContent.trim()").startswith('A pie'), f'{t}: el rótulo sigue siendo «A pie»')
            itinerario(pg, 3)
            chk(not hay(pg, '.statcard'), f'{t}: un día libre no muestra la tarjeta ni el desglose')
            chk(sin_desborde(pg), f'{t}: no se desborda a los costados')
            chk(not [e for e in errs if 'PAGEERR' in e], f'{t}: sin errores de página', errs[:2])
            pg.context.close()

    # ---------- B. El desglose de la tarjeta del día ----------
    @sec('B')
    def _():
        pg, errs = mk(b, 390, 844, True); t = 'B'
        setup(pg, 'roma', '2027-01-19', '2027-01-23', ASG, HOTEL, extra=PROPIA)
        itinerario(pg, 0)
        chk(not hay(pg, '#walkbd') and abierto(pg) == 'false', f'{t}: el desglose arranca cerrado', abierto(pg))
        chk(pg.evaluate("document.querySelector('.statcard .scwalk').tagName") == 'BUTTON' and pg.evaluate("document.querySelector('.statcard .scwalk').getAttribute('aria-controls')") == 'walkbd', f'{t}: «A pie» es un botón que dice qué abre')
        tocar(pg)
        chk(hay(pg, '#walkbd') and abierto(pg) == 'true', f'{t}: al tocar «A pie» se abre', abierto(pg))
        r = renglones(pg)
        chk([x['k'] for x in r] == ['traslados', 'paseos', 'visitas'], f'{t}: tres renglones, en orden: traslados, paseos y visitas', r)
        chk(len(r) == 3 and r[0]['rotulo'].startswith('Traslados a pie') and r[1]['rotulo'] == 'Paseos a pie' and r[2]['rotulo'] == 'Dentro de las visitas (mínimo estimado)', f'{t}: con sus textos fijos', [x['rotulo'] for x in r])
        chk(len(r) == 3 and r[2]['valor'] == '400 m', f'{t}: un día con dos visitas suma «400 m» dentro de las visitas', r)
        chk(len(r) == 3 and r[1]['valor'] == '0 m', f'{t}: un día sin paseos dice «0 m» en paseos a pie', r)
        chk(len(r) == 3 and metros(r[0]['valor']) > 0, f'{t}: los traslados a pie cuentan (hay alojamiento: van la ida y la vuelta)', r)
        ok, x = cierra(pg)
        chk(ok, f'{t}: la suma de los tres renglones, tal como se ven, es el total del día', x)
        chk(notas(pg) == [AVISO], f'{t}: debajo va el aviso fijo de los 200 m por lugar (y ningún otro, porque hay alojamiento)', notas(pg))
        chk('promedio' not in pg.evaluate("document.querySelector('.statcard').textContent").lower(), f'{t}: no se usa la palabra «promedio»')
        tocar(pg)
        chk(not hay(pg, '#walkbd') and abierto(pg) == 'false', f'{t}: otro toque lo cierra', abierto(pg))
        tocar(pg); itinerario(pg, 1); itinerario(pg, 0)
        chk(not hay(pg, '#walkbd') and abierto(pg) == 'false', f'{t}: cambiar de día y volver lo deja cerrado', abierto(pg))
        tocar(pg); itinerario(pg, 'all'); itinerario(pg, 0)
        chk(not hay(pg, '#walkbd'), f'{t}: ir al resumen de días y volver también lo deja cerrado')
        # un día con un paseo del catálogo: suma en «Paseos a pie», una sola vez, y no suma 200 m
        itinerario(pg, 1); tocar(pg); r = renglones(pg)
        chk(len(r) == 3 and abs(metros(r[1]['valor']) - 1940) <= 100, f'{t}: el paseo «Centro histórico» (1,94 km) suma una sola vez en «Paseos a pie»', r)
        chk(len(r) == 3 and r[1]['rotulo'] == 'Paseos a pie', f'{t}: un paseo del catálogo no lleva «(aprox.)»', r)
        chk(len(r) == 3 and r[2]['valor'] == '400 m', f'{t}: el paseo no suma 200 m: siguen siendo dos visitas', r)
        ok, x = cierra(pg)
        chk(ok, f'{t}: con un paseo, la suma de los renglones también es el total', x)
        chk(not [e for e in errs if 'PAGEERR' in e], f'{t}: sin errores de página', errs[:2])
        pg.context.close()

    # ---------- C. Sin alojamiento ----------
    @sec('C')
    def _():
        pg, errs = mk(b, 390, 844, True); t = 'C'
        setup(pg, 'roma', '2027-01-19', '2027-01-23', ASG, None, extra=PROPIA)
        itinerario(pg, 0); tocar(pg)
        chk(notas(pg) == [AVISO, SIN_HOTEL], f'{t}: sin alojamiento cargado, el desglose avisa que no cuenta la ida y la vuelta', notas(pg))
        ok, x = cierra(pg)
        chk(ok, f'{t}: y la suma de los renglones sigue siendo el total', x)
        chk(not [e for e in errs if 'PAGEERR' in e], f'{t}: sin errores de página', errs[:2])
        pg.context.close()

    # ---------- D. Lo estimado se dice ----------
    @sec('D')
    def _():
        pg, errs = mk(b, 390, 844, True); t = 'D'
        setup(pg, 'roma', '2027-01-19', '2027-01-23', ASG, HOTEL, extra=PROPIA)
        itinerario(pg, 0); tocar(pg); r = renglones(pg)
        chk(len(r) == 3 and r[0]['rotulo'] == 'Traslados a pie (aprox.)', f'{t}: sin rutas reales (acá están caídas), «Traslados a pie» lleva «(aprox.)»', r)
        itinerario(pg, 2); tocar(pg); r = renglones(pg)
        chk(len(r) == 3 and r[1]['rotulo'] == 'Paseos a pie (aprox.)' and metros(r[1]['valor']) > 0, f'{t}: una caminata propia sin ruta real: «Paseos a pie» lleva «(aprox.)»', r)
        chk(len(r) == 3 and r[2]['valor'] == '200 m', f'{t}: ese día tiene una sola visita: 200 m', r)
        ok, x = cierra(pg)
        chk(ok, f'{t}: con una caminata propia, la suma de los renglones es el total', x)
        chk(not [e for e in errs if 'PAGEERR' in e], f'{t}: sin errores de página', errs[:2])
        pg.context.close()

    # ---------- E. Celular angosto ----------
    for W, H in ((360, 740), (320, 640)):
        @sec(f'E · {W}')
        def _():
            pg, errs = mk(b, W, H, True); t = f'E · {W}'
            setup(pg, 'roma', '2027-01-19', '2027-01-23', ASG, None, extra=PROPIA)
            itinerario(pg, 2); tocar(pg); r = renglones(pg)
            chk(sin_desborde(pg), f'{t}: con el desglose abierto no se desborda a los costados')
            chk(len(r) == 3 and all(x['dentro'] and x['sin_pisarse'] and x['lineas_valor'] == 1 for x in r), f'{t}: cada renglón se ve entero: el texto no pisa el número y el número queda en una línea', r)
            tot = pg.evaluate("(() => { const b = document.querySelector('.statcard .scwalk b'), q = b.getBoundingClientRect(), c = b.closest('.scwalk').getBoundingClientRect(); return [b.getClientRects().length, q.left >= c.left - 1 && q.right <= c.right + 1]; })()")
            chk(tot == [1, True], f'{t}: el total «≈ N,N km» entra entero y en una línea en su casilla', tot)
            alto = pg.evaluate("document.querySelector('.statcard .scwalk').getBoundingClientRect().height")
            chk(alto >= 44, f'{t}: «A pie» tiene buen tamaño para el dedo', alto)
            chk(not [e for e in errs if 'PAGEERR' in e], f'{t}: sin errores de página', errs[:2])
            pg.context.close()

    # ---------- F. La etiqueta de km del viaje ----------
    CAB = """(() => { const r = s => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return {l: q.left, r: q.right, t: q.top, b: q.bottom, w: q.width, h: q.height}; };
      const w = document.querySelector('#timeline .tlhead .tlwalk');
      return {cab: r('#timeline .tlhead'), h3: r('#timeline .tlhead h3'), lugares: r('#timeline .tlhead .tlchip:not(.tlwalk)'), km: r('#timeline .tlhead .tlwalk'), compartir: r('#timeline .tlhead .tlshare'),
        txt: w ? w.textContent.replace(/\\s+/g, ' ').trim() : null, boton: !!w && w.tagName === 'BUTTON', lineas: w ? new Set([...w.querySelectorAll('*')].concat([w]).map(e => Math.round(e.getBoundingClientRect().top))).size : 0}; })()"""
    def dias_resumen(pg): return [un_total(x) for x in pg.evaluate("[...document.querySelectorAll('.sumday .sumwalk')].map(e => e.textContent)")]
    for W, H, mobile in ((390, 844, True), (360, 740, True), (320, 640, True), (768, 1024, False), (1280, 800, False)):
        @sec(f'F · {W}')
        def _():
            pg, errs = mk(b, W, H, mobile); t = f'F · {W}'
            setup(pg, 'roma', '2027-01-19', '2027-01-23', ASG, HOTEL, extra=PROPIA)
            itinerario(pg); c = pg.evaluate(CAB)
            chk(c['km'] is not None and c['boton'] and TOTAL.fullmatch(c['txt'] or ''), f'{t}: arriba del itinerario hay un botón con los km del viaje, «≈ N,N km»', c['txt'])
            if c['km'] is None: pg.context.close(); return
            dias = dias_resumen(pg)
            chk(len(dias) == 3 and sum(decimas(x) for x in dias) == decimas(c['txt']), f'{t}: es la suma de los totales de los días', (dias, c['txt']))
            chk(sin_desborde(pg) and c['km']['l'] >= c['cab']['l'] - 1 and c['km']['r'] <= c['cab']['r'] + 1, f'{t}: se ve entera y no desborda', c)
            chk(c['compartir']['t'] < c['h3']['b'] and c['compartir']['b'] > c['h3']['t'], f'{t}: el botón de compartir sigue en el renglón del título', c)
            chk(c['lugares']['t'] < c['h3']['b'] and c['lugares']['b'] > c['h3']['t'], f'{t}: «N lugares» sigue en el renglón del título', c)
            if W <= 390:
                chk(c['km']['t'] >= c['h3']['b'] - 1 and c['km']['l'] - c['cab']['l'] <= 2, f'{t}: en un celular la etiqueta baja a un segundo renglón, a la izquierda', c)
                chk(c['cab']['h'] <= 80, f'{t}: …y la cabecera no crece más que ese renglón ({round(c["cab"]["h"])} px)', c['cab'])
            else:
                chk(c['km']['t'] < c['h3']['b'] and c['km']['b'] > c['h3']['t'] and c['lugares']['r'] <= c['km']['l'] and c['km']['r'] <= c['compartir']['l'], f'{t}: con lugar, va en el renglón del título, entre «N lugares» y compartir', c)
            alto = pg.evaluate("(() => { const e = document.querySelector('#timeline .tlwalk'), q = e.getBoundingClientRect(), x = q.left + q.width / 2; let a = 0; for (let y = q.top - 14; y <= q.bottom + 14; y++) if (document.elementFromPoint(x, y) && document.elementFromPoint(x, y).closest('.tlwalk')) a++; return a; })()")
            chk(alto >= 40, f'{t}: se puede tocar cómodo (zona de toque de {alto} px de alto)', alto)
            itinerario(pg, 0)
            chk(pg.evaluate(CAB)['txt'] == c['txt'], f'{t}: la etiqueta sigue igual al mirar un día', pg.evaluate(CAB)['txt'])
            chk(not [e for e in errs if 'PAGEERR' in e], f'{t}: sin errores de página', errs[:2])
            pg.context.close()

    # ---------- G. El resumen del viaje ----------
    RES = """(() => { const m = document.querySelector('#modal'); if (!m || !m.classList.contains('open')) return null;
      const fila = k => { const e = m.querySelector('.wsrow[data-k=' + k + ']'); return e ? {rotulo: e.querySelector('.wsl').firstChild.textContent.trim(), sub: (e.querySelector('.wsl small') || {textContent: ''}).textContent.replace(/\\s+/g, ' ').trim(), valor: e.querySelector('b').textContent.trim()} : null; };
      return {titulo: (m.querySelector('h2') || {textContent: ''}).textContent.trim(), filas: [...m.querySelectorAll('.wsrow')].map(e => e.dataset.k), total: fila('total'), promedio: fila('promedio'), max: fila('max'),
        nota: (m.querySelector('.wsnote') || {textContent: ''}).textContent.replace(/\\s+/g, ' ').trim(), boton: (m.querySelector('.wsgo') || {textContent: ''}).textContent.replace(/\\s+/g, ' ').trim()}; })()"""
    def modal_abierto(pg): return pg.evaluate("document.querySelector('#modal').classList.contains('open')")
    for W, H, mobile in ((390, 844, True), (1280, 800, False)):
        @sec(f'G · {W}')
        def _():
            pg, errs = mk(b, W, H, mobile); t = f'G · {W}'
            setup(pg, 'roma', '2027-01-19', '2027-01-23', ASG, HOTEL, extra=PROPIA)
            itinerario(pg); etiqueta = pg.evaluate(CAB)['txt']; dias = dias_resumen(pg)
            pg.click('#timeline .tlwalk'); pg.wait_for_timeout(350); r = pg.evaluate(RES)
            chk(r is not None and r['titulo'] == 'Caminata del viaje', f'{t}: tocar la etiqueta abre «Caminata del viaje»', r)
            if r is None: pg.context.close(); return
            chk(r['filas'] == ['total', 'promedio', 'max'], f'{t}: tres datos: total, promedio y día más caminado', r['filas'])
            chk(r['total'] == {'rotulo': 'Total del viaje', 'sub': '', 'valor': etiqueta}, f'{t}: el total del viaje es el de la etiqueta', r['total'])
            tot = decimas(etiqueta); prom = (2 * tot + 3) // 6   # tres días con visitas; el medio va para arriba
            chk(r['promedio']['rotulo'] == 'Promedio por día' and r['promedio']['sub'] == '3 días con visitas' and decimas(r['promedio']['valor']) == prom, f'{t}: el promedio se hace con los 3 días que tienen visitas (los 2 libres no cuentan)', (r['promedio'], tot))
            mayor = max(range(3), key=lambda i: decimas(dias[i]))
            chk(r['max']['rotulo'] == 'Día más caminado' and r['max']['valor'] == dias[mayor] and r['max']['sub'].startswith(f'Día {mayor + 1}'), f'{t}: el día más caminado es el de mayor total (Día {mayor + 1})', (r['max'], dias))
            chk(r['nota'] == 'Incluye traslados a pie, paseos y un mínimo estimado de 200 m por lugar visitado. En museos grandes, parques y excursiones se camina más.', f'{t}: con la nota de qué incluye', r['nota'])
            chk(r['boton'] == f'Ver el Día {mayor + 1}', f'{t}: y un botón «Ver el Día {mayor + 1}»', r['boton'])
            chk(sin_desborde(pg), f'{t}: el resumen no se desborda')
            pg.click('#modal .wsgo'); pg.wait_for_timeout(450)
            chk(not modal_abierto(pg) and total_tarjeta(pg) == dias[mayor], f'{t}: el botón cierra el resumen y abre ese día', (modal_abierto(pg), total_tarjeta(pg)))
            pg.click('#timeline .tlwalk'); pg.wait_for_timeout(300); pg.click('#modal .mclose'); pg.wait_for_timeout(300)
            chk(not modal_abierto(pg), f'{t}: el resumen se cierra con su ✕')
            chk(not [e for e in errs if 'PAGEERR' in e], f'{t}: sin errores de página', errs[:2])
            pg.context.close()

    # ---------- H. Sin lugares, y con un día de cambio de ciudad ----------
    @sec('H')
    def _():
        pg, errs = mk(b, 390, 844, True); t = 'H'
        setup(pg, 'roma', '2027-01-19', '2027-01-23', [], HOTEL)
        itinerario(pg)
        chk(not hay(pg, '.tlwalk'), f'{t}: un viaje sin lugares no muestra la etiqueta de km')
        pg.context.close()
        # Roma del 19 al 21 y Venecia del 21 al 23: el 21 son dos jornadas (una en cada ciudad) y un solo día para quien viaja
        HV = {'lat': 45.4408, 'lng': 12.3155, 'label': 'Hotel Venecia'}
        viaje = {'trip': {'city': 'roma', 'legs': [{'id': 'L1', 'city': 'roma', 'start': '2027-01-19', 'end': '2027-01-21', 'hotel': HOTEL}, {'id': 'L2', 'city': 'venecia', 'start': '2027-01-21', 'end': '2027-01-23', 'hotel': HV}]}}
        asg = [{'uid': f'c{i}', 'id': pid, 'day': d} for i, (pid, d) in enumerate([('r-trevi', 0), ('r-coliseo', 2), ('r-foro', 2), ('r-panteon', 2), ('v-marcos', 3), ('v-ducal', 3)])]   # el 21 (dos jornadas) se camina más que el 19
        pg, errs = mk(b, 390, 844, True)
        setup(pg, extra={**viaje, 'assign': asg})
        itinerario(pg); etiqueta = pg.evaluate(CAB)['txt']; dias = dias_resumen(pg)
        chk(len(dias) == 3 and all(dias) and TOTAL.fullmatch(etiqueta or '') is not None and sum(decimas(x) for x in dias) == decimas(etiqueta), f'{t}: con dos ciudades, la etiqueta suma las jornadas de todo el viaje', (dias, etiqueta))
        pg.click('#timeline .tlwalk'); pg.wait_for_timeout(350); r = pg.evaluate(RES)
        chk(r is not None and r['promedio']['sub'] == '2 días con visitas', f'{t}: el día de cambio de ciudad cuenta una sola vez: 2 días con visitas (no 3)', r and r['promedio'])
        if r is not None:
            tot = decimas(etiqueta); junto = decimas(dias[1]) + decimas(dias[2])
            chk(decimas(r['promedio']['valor']) == (2 * tot + 2) // 4, f'{t}: …y el promedio se hace sobre esos 2 días', (r['promedio'], tot))
            chk(junto > decimas(dias[0]) and decimas(r['max']['valor']) == junto and r['max']['sub'].startswith('Día 3'), f'{t}: el día más caminado suma las dos jornadas del 21 y se llama Día 3', (r['max'], dias))
            chk(r['max']['sub'].startswith('Día 3 · Roma y Venecia · '), f'{t}: …y nombra las dos ciudades de ese día, porque el total es de las dos', r['max']['sub'])
        chk(not [e for e in errs if 'PAGEERR' in e], f'{t}: sin errores de página', errs[:2])
        pg.context.close()

    # ---------- I. El asistente no ofrece «Compras» ni deja elegir tiendas ----------
    @sec('I')
    def _():
        t = 'I'; TI = tiendas('paris')
        chk('lafayette' in TI and TI['lafayette'] == 'Galeries Lafayette Haussmann' and len(TI) >= 5, f'{t}: (de partida) el catálogo de París sigue teniendo sus tiendas', len(TI))
        pg, errs = mk(b, 390, 844, True)
        setup(pg, **PARIS, hotel=HP, extra={'prefsDone': True})
        wz_abrir(pg, 3); c = cuerpo(pg)
        chk(pg.locator('#w_shops').count() == 0 and 'Compras' not in c, f'{t}: el paso 3 no tiene «Compras»', c[:200])
        chk(pg.locator('#w_paseos').count() == 1 and 'Paseos a pie' in c and pg.locator('#excbtn').count() == 1 and 'restaurantes' not in c.lower(), f'{t}: siguen «Paseos a pie» y las excursiones (v58.71: la nota de los restaurantes pasó a «Mi viaje»; la mira t89)', c[:200])
        wz_sub(pg, '#mustbtn', 'pick'); cats = pestanas(pg); filas = nombres(pg, 'mustbox')
        chk(cats == ['Todos', 'Monumentos', 'Museos', 'Parques'], f'{t}: imprescindibles se busca por Todos, Monumentos, Museos y Parques (sin «Tiendas»)', cats)
        chk('Museo del Louvre' in filas and len(filas) >= 20, f'{t}: entre los imprescindibles está el Museo del Louvre', filas[:4])
        chk(not [n for n in filas if n in TI.values()], f'{t}: …y ninguna tienda (ni «Galeries Lafayette Haussmann»)', [n for n in filas if n in TI.values()][:4])
        pg.fill('#wzq', 'Lafayette'); pg.wait_for_timeout(350); busc = nombres(pg, 'mustbox')
        chk('Galeries Lafayette Haussmann' not in busc, f'{t}: tampoco aparece al buscarla por su nombre', busc[:4])
        pg.click('.wzback'); pg.wait_for_timeout(200)
        wz_sub(pg, '#exclbtn', 'pick'); cats = pestanas(pg); filas = nombres(pg, 'exclbox')
        chk('Tiendas' not in cats and 'Paseos a pie' in cats and 'Monumentos' in cats, f'{t}: en «Lugares a excluir» no hay tiendas (no se arman solas): siguen monumentos, museos, parques y paseos a pie', cats)
        chk(not [n for n in filas if n in TI.values()] and 'Museo del Louvre' in filas, f'{t}: …ni una tienda en su lista', [n for n in filas if n in TI.values()][:4])
        chk(not [e for e in errs if 'PAGEERR' in e], f'{t}: sin errores de página', errs[:2])
        pg.context.close()

    # ---------- J. Un itinerario nuevo no trae tiendas ----------
    @sec('J')
    def _():
        TI = tiendas('paris')
        def armar(t, extra):
            pg, errs = mk(b, 390, 844, True)
            setup(pg, **PARIS, hotel=HP, extra={'prefsDone': True, **extra})
            wz_abrir(pg, 3, ms=1500)
            fila = pg.evaluate("document.querySelector('#mustbtn').innerText.replace(/\\s+/g, ' ').trim()")
            wz_generar(pg)
            wz = pg.evaluate("App._wz"); st = S(pg); ids = [a['id'] for a in st['assign']]
            if pg.locator('#dlgback.open').count(): pg.click('#dlgYes'); pg.wait_for_timeout(250)
            return pg, errs, fila, wz, st, ids
        t = 'J · armado nuevo'
        pg, errs, fila, wz, st, ids = armar(t, {})
        chk(len(ids) >= 8, f'{t}: se arma el itinerario de París de 4 días', len(ids))
        chk(all(a['perDay'].get('tienda', 0) == 0 for a in wz['args']), f'{t}: al planificador se le piden 0 tiendas por día', [a['perDay'] for a in wz['args']])
        chk(not [i for i in ids if i in TI], f'{t}: el itinerario no trae ninguna tienda', [TI[i] for i in ids if i in TI])
        chk(not [e for e in errs if 'PAGEERR' in e], f'{t}: sin errores de página', errs[:2])
        pg.context.close()
        # una tienda que quedó guardada como imprescindible con una versión anterior: no se muestra ni se le pasa al armado
        t = 'J · tienda guardada como imprescindible'
        pg, errs, fila, wz, st, ids = armar(t, {'autoPrefs': {'must': ['lafayette', 'louvre']}})
        chk('Museo del Louvre' in fila and 'Lafayette' not in fila, f'{t}: la fila «Imprescindibles» muestra el Louvre y no la tienda', fila)
        chk([a['must'] for a in wz['args']] == [['louvre']], f'{t}: al planificador le llega solo el Louvre como imprescindible', [a['must'] for a in wz['args']])
        chk('louvre' in ids and not [i for i in ids if i in TI], f'{t}: el itinerario trae el Louvre y ninguna tienda', [TI[i] for i in ids if i in TI])
        chk((st.get('autoPrefs') or {}).get('must') == ['louvre'], f'{t}: y con el viaje queda guardado solo el Louvre', (st.get('autoPrefs') or {}).get('must'))
        chk(not [e for e in errs if 'PAGEERR' in e], f'{t}: sin errores de página', errs[:2])
        pg.context.close()

    # ---------- K. A mano, desde el mapa, una tienda se marca como siempre ----------
    @sec('K')
    def _():
        t = 'K'
        pg, errs = mk(b, 390, 844, True)
        setup(pg, **PARIS, assign=[{'uid': 'k1', 'id': 'louvre', 'day': 0}, {'uid': 'k2', 'id': 'orsay', 'day': 0}], hotel=HP)
        def visitas():
            itinerario(pg, 0); tocar(pg)
            return next((x['valor'] for x in renglones(pg) if x['k'] == 'visitas'), None), total_tarjeta(pg)
        antes, tot0 = visitas()
        chk(antes == '400 m', f'{t}: (de partida) dos museos: «Dentro de las visitas» dice 400 m', antes)
        pg.evaluate("App.tab('map')"); pg.wait_for_timeout(400)
        pg.evaluate("App.filterMenu()"); pg.wait_for_timeout(250)
        filtros = pg.evaluate("[...document.querySelectorAll('#filters .frow')].map(e => [e.querySelector('.fl').innerText.replace(/\\s+/g, ' ').trim(), e.querySelector('input').checked])")
        chk(any('Tiendas' in f[0] and f[1] for f in filtros), f'{t}: el mapa sigue teniendo su filtro «Tiendas», marcado', filtros)
        pg.evaluate("App.filterMenu()")
        pg.evaluate("App.open('lafayette')"); pg.wait_for_selector('#popDays .dbtn', timeout=8000); pg.wait_for_timeout(400)
        chk('Galeries Lafayette Haussmann' in pg.inner_text('#modal'), f'{t}: la ficha de la tienda se abre desde el mapa')
        pg.locator('#popDays .dbtn').first.click(); pg.wait_for_timeout(700)
        st = S(pg)
        chk(any(a['id'] == 'lafayette' and a['day'] == 0 for a in st['assign']), f'{t}: al tocar el Día 1 la tienda queda marcada para ese día', st['assign'])
        if pg.evaluate("!!document.querySelector('#modal.open')"): pg.evaluate("App.close()"); pg.wait_for_timeout(250)
        despues, tot1 = visitas()
        paradas = pg.evaluate("[...document.querySelectorAll('#timeline .stop')].map(e => e.dataset.root)")
        chk('lafayette' in paradas and 'louvre' in paradas and 'orsay' in paradas, f'{t}: y aparece entre las paradas del día', paradas)
        chk(despues == '400 m', f'{t}: la tienda no suma a «Dentro de las visitas»: sigue en 400 m', despues)
        ok, det = cierra(pg)
        chk(ok, f'{t}: el total sigue siendo la suma de sus tres renglones', det)
        chk(not [e for e in errs if 'PAGEERR' in e], f'{t}: sin errores de página', errs[:2])
        pg.context.close()

    # ---------- L. Hallazgos de la revisión independiente ----------
    @sec('L · día de cambio de ciudad')
    def _():
        # Roma del 19 al 21 y Venecia del 21 al 23. El 21 no hay nada en Roma y sí en Venecia: el día más caminado es el 21, y es la jornada de Venecia.
        t = 'L · cambio de ciudad'
        # v58.51: el alojamiento de Venecia de esta sección se acerca (Campo Santa Margherita). Con el de antes (45.4408, 12.3155) la vuelta
        # Rialto → hotel son 2,1 km a pie: hasta la v58.50 se caminaba (el vaporetto ahorraba menos de 8 min) y desde la v58.51 el tramo
        # de 2 km es un tope duro, así que va en vaporetto y el 21 quedaba en 1,4 km, menos que el día de Roma (3,1 km). La prueba
        # necesita de partida que el 21 sea el día más caminado; lo que comprueba (qué jornada se nombra y se abre) no cambia.
        HV = {'lat': 45.4350, 'lng': 12.3235, 'label': 'Hotel Venecia'}
        viaje = {'trip': {'city': 'roma', 'legs': [{'id': 'L1', 'city': 'roma', 'start': '2027-01-19', 'end': '2027-01-21', 'hotel': HOTEL}, {'id': 'L2', 'city': 'venecia', 'start': '2027-01-21', 'end': '2027-01-23', 'hotel': HV}]}}
        asg = [{'uid': f'l{i}', 'id': pid, 'day': d} for i, (pid, d) in enumerate([('r-trevi', 0), ('v-marcos', 3), ('v-ducal', 3), ('v-rialto', 3)])]
        pg, errs = mk(b, 390, 844, True)
        setup(pg, extra={**viaje, 'assign': asg})
        itinerario(pg); dias = dias_resumen(pg)
        pg.click('#timeline .tlwalk'); pg.wait_for_timeout(350); r = pg.evaluate(RES)
        chk(r is not None and r['max']['valor'] == dias[-1] and decimas(dias[-1]) > decimas(dias[0]), f'{t}: (de partida) el día más caminado es el 21, con lo de Venecia', (r and r['max'], dias))
        chk(r is not None and r['max']['sub'].startswith('Día 3 · Venecia · '), f'{t}: se nombra «Día 3 · Venecia» (no Roma, que ese día está libre)', r and r['max']['sub'])
        pg.click('#modal .wsgo'); pg.wait_for_timeout(450)
        paradas = pg.evaluate("[...document.querySelectorAll('#timeline .stop')].map(e => e.dataset.root)")
        chk(total_tarjeta(pg) == dias[-1] and 'v-marcos' in paradas, f'{t}: «Ver el Día 3» abre la jornada de Venecia, con sus visitas y ese mismo total (no un día libre)', (total_tarjeta(pg), paradas))
        chk(not [e for e in errs if 'PAGEERR' in e], f'{t}: sin errores de página', errs[:2])
        pg.context.close()

    @sec('L · completar un día con una tienda')
    def _():
        # Las tiendas ya no tienen máximo en el asistente: una que la persona marcó a mano no puede dar el aviso «Por cercanía… tiene 1 tiendas (tu máximo es 0)».
        t = 'L · completar con tienda'
        pg, errs = mk(b, 390, 844, True)
        # El día tiene además dos museos puestos a mano y el máximo de museos se baja a 1 (flexible): ese aviso sí corresponde y tiene que seguir saliendo.
        setup(pg, **PARIS, hotel=HP, assign=[{'uid': 'm1', 'id': 'lafayette', 'day': 0}, {'uid': 'm2', 'id': 'louvre', 'day': 0}, {'uid': 'm3', 'id': 'orsay', 'day': 0}], extra={'prefsDone': True})
        wz_abrir(pg, 2, ms=1500)
        wz_dia(pg, 0, on=True, modo='fill', sumar='14:00')
        wz_seguir(pg); wz_limites(pg, {'museo': 1}, False); wz_generar(pg)
        texto = pg.evaluate("[...document.querySelectorAll('#dlgback.open, #modal.open, .toast')].map(e => e.innerText).join(' | ').replace(/\\s+/g, ' ')")
        wz = pg.evaluate("App._wz"); st = S(pg)
        chk(any(a['id'] == 'lafayette' and a['day'] == 0 for a in st['assign']), f'{t}: (de partida) la tienda marcada a mano sigue en su día', [a['id'] for a in st['assign'] if a['day'] == 0])
        chk(len([a for a in st['assign'] if a['day'] == 0]) >= 2 and 'Itinerario listo' in texto, f'{t}: (de partida) el día se completó y se avisa «Itinerario listo»', texto[:200])
        chk(not [o for o in wz['over'] if o['c'] == 'tienda'], f'{t}: la tienda no cuenta como un máximo pasado', wz['over'])
        chk('tiendas' not in texto.lower() and 'tu máximo es 0' not in texto, f'{t}: el aviso final no habla de tiendas ni de un máximo de 0', texto[:300])
        mus = [o for o in wz['over'] if o['c'] == 'museo' and o['k'] == 0]
        chk(len(mus) == 1 and mus[0]['n'] >= 2 and mus[0]['max'] == 1, f'{t}: el máximo de museos pasado (2 o más, con máximo 1) sí se registra', wz['over'])
        chk(mus and f"Día 1 tiene {mus[0]['n']} museos (tu máximo es 1)" in texto, f'{t}: …y se avisa: los avisos de las demás categorías siguen saliendo', texto[:400])
        chk(not [e for e in errs if 'PAGEERR' in e], f'{t}: sin errores de página', errs[:2])
        pg.context.close()

    @sec('L · sin km no hay etiqueta')
    def _():
        t = 'L · sin km'
        pg, errs = mk(b, 390, 844, True)
        setup(pg, **PARIS, assign=[{'uid': 'z1', 'id': 'lafayette', 'day': 0}])   # una sola tienda y sin alojamiento: 0 km a pie
        itinerario(pg)
        chk(hay(pg, '#timeline .tlhead .tlchip') and not hay(pg, '.tlwalk'), f'{t}: con 0 km para mostrar no aparece la etiqueta («≈ 0,0 km» no dice nada); «1 lugar» sigue', pg.evaluate(CAB))
        chk(not [e for e in errs if 'PAGEERR' in e], f'{t}: sin errores de página', errs[:2])
        pg.context.close()

    @sec('L · las aclaraciones se leen')
    def _():
        # El aviso de los 200 m y «(aprox.)» son los textos que dicen qué es estimado: contraste de al menos 4,5 a 1 contra su fondo (WCAG AA)
        t = 'L · contraste'
        pg, errs = mk(b, 390, 844, True)
        setup(pg, 'roma', '2027-01-19', '2027-01-23', ASG, None, extra=PROPIA)
        itinerario(pg, 2); tocar(pg)
        C = """(() => { const rgb = c => c.match(/[\\d.]+/g).map(Number), lum = c => { const [r, g, b] = rgb(c).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
          const fondo = e => { for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor, p = rgb(c); if (p.length < 4 || p[3] > 0) return c; } return 'rgb(255,255,255)'; };
          const razon = e => { const a = lum(getComputedStyle(e).color), b = lum(fondo(e)); return Math.round((Math.max(a, b) + .05) / (Math.min(a, b) + .05) * 100) / 100; };
          return [...document.querySelectorAll('#walkbd .wbnote, #walkbd .wbl i')].filter(e => e.getClientRects().length).map(e => [e.textContent.trim().slice(0, 28), razon(e)]); })()"""
        r = pg.evaluate(C)
        chk(len(r) >= 3 and any(x[0] == '(aprox.)' for x in r), f'{t}: (de partida) se miden los avisos y «(aprox.)»', r)
        chk(all(x[1] >= 4.5 for x in r), f'{t}: los avisos del desglose y «(aprox.)» tienen contraste de 4,5 a 1 o más', r)
        pg.context.close()

    @sec('L · con rutas calculadas')
    def _():
        # La otra mitad de la sección D: cuando el servicio de rutas responde, ni los traslados ni una caminata propia son estimados, y no llevan «(aprox.)».
        t = 'L · con rutas'
        pg, errs = mk(b, 390, 844, True)
        pg.unroute('**/routing.openstreetmap.de/**'); pg.route('**/routing.openstreetmap.de/**', ruta_fija)
        setup(pg, 'roma', '2027-01-19', '2027-01-23', [{'uid': 'q1', 'id': 'r-navona', 'day': 0}, {'uid': 'q2', 'id': 'cw-1', 'day': 0}], HOTEL, extra=PROPIA)
        itinerario(pg, 0); pg.wait_for_timeout(2500); tocar(pg); r = renglones(pg)
        rot = {x['k']: x['rotulo'] for x in r}
        chk(rot.get('traslados') == 'Traslados a pie' and metros(next(x['valor'] for x in r if x['k'] == 'traslados')) > 0, f'{t}: con la ruta calculada, «Traslados a pie» va sin «(aprox.)»', r)
        chk(rot.get('paseos') == 'Paseos a pie' and metros(next(x['valor'] for x in r if x['k'] == 'paseos')) > 0, f'{t}: y la caminata propia, ya con su ruta, tampoco lo lleva', r)
        ok, det = cierra(pg)
        chk(ok, f'{t}: el total es la suma de los tres renglones', det)
        chk(not [e for e in errs if 'PAGEERR' in e], f'{t}: sin errores de página', errs[:2])
        pg.context.close()

    b.close()
