# tiempo-maximo: 900
# v58.50 · Caminatas 1: mostrar la caminata del día (definido con Franco el 23/12/2026).
# A. El total «A pie» lleva «≈» y es el mismo en sus tres lugares: la lista de días del mapa, el resumen de días y la tarjeta del día.
# B. En la tarjeta del día, tocar «A pie» abre el desglose: «Traslados a pie», «Paseos a pie» y «Dentro de las visitas (mínimo estimado)».
#    Arranca cerrado, la suma de los tres renglones es el total, y lleva el aviso fijo de los 200 m por lugar.
# C. Sin alojamiento cargado, el desglose avisa que no cuenta la ida y la vuelta.
# D. Lo estimado se dice: un traslado o una caminata propia sin ruta real llevan «(aprox.)».
# E. En un celular angosto, con el desglose abierto, nada se desborda.
import sys, re; sys.path.insert(0, '/tmp/h8')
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

def itinerario(pg, v='all'): pg.evaluate("App.tab('trip')"); pg.evaluate("v => App.view(v)", v); pg.wait_for_timeout(350)
def hay(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }", sel)
def sin_desborde(pg): return pg.evaluate("document.documentElement.scrollWidth - window.innerWidth") <= 0
def un_total(txt):
    m = TOTAL.search(txt or ''); return m.group(0) if m else None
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

    b.close()
