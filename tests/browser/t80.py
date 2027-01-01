# tiempo-maximo: 600
# v58.62 · Crear el viaje con las pantallas nuevas (dibujos y decisiones de Franco del 29/12/2026). Un solo recorrido de 3 pasos:
# 1 destinos y fechas (termina en «Revisá tu viaje») · 2 elegir cómo planificar (Inicio) · 3 organizar el itinerario.
# A. Inicio sin viaje: título nuevo, la foto real del Coliseo guardada en la app (con su crédito), un solo botón «Crear viaje», «Tu viaje en 3 pasos»;
#    sin los 4 atajos ni la brújula; en un celular chico el botón se ve sin deslizar.
# B. Inicio con viaje y sin lugares: el título son las ciudades («Roma, Italia»), la foto va limpia con el título afuera, «Paso 2 de 3», las dos opciones
#    con sus nombres nuevos, y sin Presupuesto ni Resumen. Con itinerario: queda como estaba, salvo «Agregar hotel» sin color de alerta.
# C. Elegir destino: «Paso 1 de 3», «Elegí tus destinos», 6 destacados en 3 columnas (solo bandera y nombre), banderas rectas (ningún emoji),
#    «Todos los países» con «N ciudades» a la derecha, la ✕ sin círculo.
# D. Las ciudades de un país: «← Países», «Paso 1 de 3» al lado, «31 ciudades», foto ancha y solo el nombre; el buscador también encuentra
#    ciudades de otros países.
# E. Fechas: «Paso 1 de 3» (ya no la barra «Destino · Fechas · Planificación»), sin la oración de ayuda de los días compartidos.
# F. «Revisá tu viaje»: resumen, línea de tiempo, días sin destino con «Agregar destino», «Cambiar ciudad» y «Quitar» en el menú de tres puntos,
#    «Agregar otro destino» abre directo en el país de la última ciudad, «Continuar a la planificación».
# G. «Planificación inteligente»: queda la barra de avance, sin «Paso N de 3».
# H. Los cuadros «Salida» y «Llegada» del traslado no se pisan en una pantalla angosta.
# Para correr una sola sección mientras se trabaja: T80_SOLO=F python3 tests/browser/t80.py
# En todas: sin errores de página.
import sys, json, re, os, datetime; sys.path.insert(0, '/tmp/h8')
from h import *
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:600]))
SOLO = os.environ.get('T80_SOLO', '')
def sec(nombre):
    def deco(fn):
        if SOLO and nombre[0] not in SOLO: return
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:240])
    return deco

VERDE = 'rgb(15, 118, 110)'
EMOJI_BANDERA = re.compile('[\U0001F1E6-\U0001F1FF]')
MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
# Las fechas de la prueba: el mes que empieza dentro de dos meses (así no depende del día en que se corre)
_h = datetime.date.today(); _m = _h.month + 2; Y, M = _h.year + (_m - 1) // 12, (_m - 1) % 12 + 1
def iso(d, mes=0): m = M + mes; return f'{Y + (m - 1) // 12:04d}-{(m - 1) % 12 + 1:02d}-{d:02d}'
def largo(a, b):
    """Las fechas como las escribe la pantalla («5–8 de enero»), armadas acá aparte para comparar."""
    (ya, ma, da), (yb, mb, db) = [list(map(int, x.split('-'))) for x in (a, b)]
    if ya != yb: return f'{da} de {MESES[ma - 1]} de {ya} – {db} de {MESES[mb - 1]} de {yb}'
    if ma != mb: return f'{da} de {MESES[ma - 1]} – {db} de {MESES[mb - 1]}'
    return f'{da} de {MESES[ma - 1]}' if da == db else f'{da}–{db} de {MESES[mb - 1]}'

THUMB = 'http://localhost:5240/logo-96.png'
def wiki(route):
    q = parse_qs(urlparse(route.request.url).query); titulos = q['titles'][0].split('|') if 'titles' in q else []
    pages = {str(100 + i): {'pageid': 100 + i, 'title': t, 'thumbnail': {'source': THUMB}, 'original': {'source': THUMB}} for i, t in enumerate(titulos)}
    route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps({'query': {'pages': pages}}))

def txt(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\\s+/g, ' ').trim() : null; }", sel)
def txts(pg, sel): return pg.evaluate("s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length > 0).map(e => e.innerText.replace(/\\s+/g, ' ').trim())", sel)
def hay(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }", sel)
def caja(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return {l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height}; }", sel)
def estilo(pg, sel, prop): return pg.evaluate("([s, p]) => { const e = document.querySelector(s); return e ? getComputedStyle(e)[p] : null; }", [sel, prop])
def modal_txt(pg): return pg.inner_text('#modal') if pg.locator('#modal.open').count() else ''
def sin_desborde(pg): return pg.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1 && (() => { const m = document.querySelector('#modal'); return !m || m.scrollWidth <= m.clientWidth + 1; })()")
def inicio(pg): pg.evaluate("App.tab('home')"); pg.wait_for_timeout(450)
def sin_viaje(pg):
    pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1200)
    if pg.locator('#modal.open').count(): pg.evaluate('App.close()'); pg.wait_for_timeout(300)
def banderas(pg, sel):
    """Las banderas que hay dentro de sel: [ancho, alto] de cada dibujo (tienen que ser rectas, de 3 por 2)."""
    return pg.evaluate("s => [...document.querySelectorAll(s + ' svg.bandera')].filter(e => e.getClientRects().length > 0).map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10]; })", sel)
def rectas(l): return len(l) > 0 and all(h > 0 and abs(w / h - 1.5) < 0.06 for w, h in l)
def ir_a_mes(pg, ym):
    for _ in range(30):
        if pg.locator(f'.cd[onclick*="{ym}-"]').count(): return
        pg.click('.calnav button[aria-label="Mes siguiente"]'); pg.wait_for_timeout(80)
def mes_abierto(pg): return pg.evaluate("(() => { const b = document.querySelector('.cd:not(.empty)'); const m = b && /'(\\d{4}-\\d{2})-\\d{2}'/.exec(b.getAttribute('onclick')); return m ? m[1] : null; })()")
def fechas(pg, a, b):
    ir_a_mes(pg, a[:7]); pg.click(f'.cd[onclick*="{a}"]'); pg.wait_for_timeout(80)
    ir_a_mes(pg, b[:7]); pg.click(f'.cd[onclick*="{b}"]'); pg.wait_for_timeout(80)
    pg.click('.calfoot .btn.block'); pg.wait_for_timeout(350)
def filas(pg):
    """«Revisá tu viaje»: la lista tal como se ve, en orden: ['c', ciudad, fechas] o ['h', texto del hueco].
    El texto del hueco tiene dos partes («2 días sin destino» y sus fechas): en el celular van en dos renglones y en la compu en uno, con un punto en el medio; acá se unen igual."""
    return pg.evaluate("[...document.querySelectorAll('#modal .rv > *')].map(e => e.classList.contains('rvgap') ? ['h', [...e.querySelectorAll('.rvgaptx .nw')].map(x => x.innerText.trim()).join(' · ')] : ['c', e.querySelector('.pktx b').innerText.trim(), e.querySelector('.pktx small').innerText.trim()])")

with sync_playwright() as p:
    b = browser(p); todos = []

    @sec('A · Inicio sin viaje')
    def _():
        pg, errs = mk(b, 390, 844); todos.append(errs)
        sin_viaje(pg)
        chk(txt(pg, '#hero h2') == 'Planificá tu viaje a tu manera y en menos tiempo.', 'A: el título es «Planificá tu viaje a tu manera y en menos tiempo.»', txt(pg, '#hero h2'))
        chk(txt(pg, '#hero .herotxt p') == 'Elegí tus destinos y fechas para empezar.', 'A: debajo, «Elegí tus destinos y fechas para empezar.»', txt(pg, '#hero .herotxt p'))
        pg.wait_for_function("(() => { const i = document.querySelector('#hero .startfoto img'); return !!i && i.complete; })()", timeout=8000)
        foto = pg.evaluate("(() => { const i = document.querySelector('#hero .startfoto img'); return i ? [new URL(i.src).origin === location.origin, new URL(i.src).pathname, i.naturalWidth, i.naturalHeight, i.alt] : null; })()")
        chk(foto and foto[0] and foto[1].endswith('/inicio-coliseo.webp') and foto[2] >= 900 and foto[3] >= 500, 'A: la foto del Coliseo carga y es un archivo de la propia app (no se pide a internet)', foto)
        chk(foto and 'Coliseo' in foto[4], 'A: la foto tiene un texto que la describe', foto)
        cred = pg.evaluate("(() => { const a = document.querySelector('#hero .startfoto figcaption a'); return a ? [a.innerText.trim(), a.getAttribute('href'), a.target, a.rel] : null; })()")
        chk(cred and cred[0] == 'Foto: Livioandronico2013 · CC BY-SA 4.0' and cred[1] == 'legal/acerca.html#fotos' and cred[2] == '_blank' and 'noopener' in cred[3], 'A: la foto dice su autor y su licencia, y lleva a los créditos completos', cred)
        bot = pg.evaluate("[...document.querySelectorAll('#hero button')].filter(e => e.getClientRects().length > 0).map(e => [e.dataset.go || '', e.innerText.replace(/\\s+/g, ' ').trim(), !!e.querySelector('svg')])")
        chk(bot == [['define', 'Crear viaje', True]], 'A: un solo botón, «Crear viaje», con su flecha', bot)
        chk(estilo(pg, '#hero [data-go=define]', 'backgroundColor') == VERDE, 'A: el botón es del verde de siempre', estilo(pg, '#hero [data-go=define]', 'backgroundColor'))
        chk(txt(pg, '#quesigue h3') == 'Tu viaje en 3 pasos' and txts(pg, '#quesigue li') == ['1 Elegí destino y fechas', '2 Elegí cómo planificar', '3 Organizá tu itinerario'], 'A: «Tu viaje en 3 pasos» con los tres pasos', [txt(pg, '#quesigue h3'), txts(pg, '#quesigue li')])
        chk(not pg.locator('#pbody .qgrid, #pbody .qcard, #pbody .heroart, #pbody .herogo').count(), 'A: ya no están los 4 atajos ni el dibujo de la brújula')
        orden = [caja(pg, s) for s in ('#hero h2', '#hero .startfoto', '#hero [data-go=define]', '#quesigue')]
        chk(all(orden) and all(orden[i]['b'] <= orden[i + 1]['t'] + 1 for i in range(3)), 'A: de arriba a abajo: título, foto, botón y los 3 pasos', orden)
        chk(sin_desborde(pg), 'A: nada se sale de la pantalla (390 px)')
        sw = pg.evaluate("fetch('sw.js').then(r => r.text())")
        chk('"inicio-coliseo.webp"' in sw, 'A: la foto está en la lista de lo que se guarda para usar sin conexión')
        pg.click('#hero [data-go=define]'); pg.wait_for_timeout(500)
        chk(txt(pg, '#cityask') == 'Elegí tus destinos', 'A: «Crear viaje» abre «Elegí tus destinos»', txt(pg, '#cityask'))
        pg.context.close()
        for w, h in ((320, 568), (360, 640), (375, 667)):
            pg, errs = mk(b, w, h); todos.append(errs)
            sin_viaje(pg)
            bt, nav, f = caja(pg, '#hero [data-go=define]'), caja(pg, '#bnav'), caja(pg, '#hero .startfoto img')
            chk(bt and nav and bt['b'] <= nav['t'] and pg.evaluate('scrollY') == 0, f'A: en {w}×{h} «Crear viaje» se ve entero sin deslizar', [bt, nav])
            chk(f and f['h'] >= 100 and f['w'] >= w - 60, f'A: en {w}×{h} la foto se achica pero se sigue viendo ({f and round(f["h"])} px de alto)', f)
            chk(sin_desborde(pg), f'A: en {w}×{h} nada se sale de la pantalla')
            pg.context.close()
        pg, errs = mk(b, 1280, 800, mobile=False); todos.append(errs)
        sin_viaje(pg)
        f = caja(pg, '#hero .startfoto img')
        chk(f and 150 <= f['h'] <= 320 and hay(pg, '#hero [data-go=define]'), 'A: en la compu la foto no ocupa toda la pantalla y el botón está a la vista', f)
        pg.context.close()

    @sec('B · Inicio con viaje')
    def _():
        pg, errs = mk(b, 390, 844, wiki=wiki); todos.append(errs)
        # la cotización del día (simulada): Inicio la sigue pidiendo aunque ya no muestre «Presupuesto» con el viaje vacío (la usan los precios de las fichas y «Mi viaje»)
        cotiz = []
        def cambio(r):
            cotiz.append(r.request.url)
            r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps({'amount': 1, 'base': 'EUR', 'date': '2026-12-09', 'rates': {'USD': 1.2, 'GBP': 0.8}}))
        pg.route('**/api.frankfurter.dev/**', cambio); pg.route('**/api.frankfurter.app/**', cambio)
        setup(pg, 'roma', '2027-01-19', '2027-01-25'); inicio(pg)
        pg.wait_for_timeout(600)
        chk(len(cotiz) >= 1, 'B: con el viaje vacío, Inicio igual pide la cotización del día (aunque no muestre «Presupuesto»)', len(cotiz))
        chk(txt(pg, '#hero h2') == 'Roma, Italia', 'B: una ciudad: el título es «Roma, Italia»', txt(pg, '#hero h2'))
        chk(txt(pg, '#hero .herotxt p') == '19–25 de enero · 7 días', 'B: debajo, «19–25 de enero · 7 días»', txt(pg, '#hero .herotxt p'))
        pg.wait_for_selector('#hero .herofoto .heroimg', timeout=8000)
        t, f, c = caja(pg, '#hero .herotxt'), caja(pg, '#hero .herofoto'), caja(pg, '#hero .herocredit')
        chk(t and f and t['b'] <= f['t'] + 1, 'B: el título va afuera de la foto, arriba', [t, f])
        chk(c and f and c['t'] >= f['b'] - 1 and txt(pg, '#hero .herocredit') == 'Foto: Wikimedia Commons', 'B: «Foto: Wikimedia Commons» va debajo de la foto', [c, f])
        chk(not pg.locator('#hero .herofade').count(), 'B: la foto va limpia (sin el velo blanco)')
        chk(txt(pg, '#howplan .paso') == 'Paso 2 de 3' and txt(pg, '#howplan h3') == 'Elegí cómo planificar tu viaje', 'B: «Paso 2 de 3» y «Elegí cómo planificar tu viaje»', [txt(pg, '#howplan .paso'), txt(pg, '#howplan h3')])
        ops = pg.evaluate("[...document.querySelectorAll('#howplan .choice')].map(e => [e.dataset.go, e.querySelector('b').innerText.trim(), e.querySelector('small').innerText.trim()])")
        chk(ops == [['smart', 'Planificación inteligente', 'Generá un itinerario adaptado a tus preferencias.'], ['manual', 'Planificación manual', 'Elegí tus visitas y organizá cada día.']], 'B: las dos opciones con sus nombres y textos nuevos', ops)
        chk(estilo(pg, '#howplan [data-go=smart]', 'backgroundColor') == VERDE and estilo(pg, '#howplan [data-go=manual]', 'backgroundColor') == 'rgb(255, 255, 255)' and estilo(pg, '#howplan [data-go=manual]', 'borderTopColor') == VERDE,
            'B: la inteligente en verde lleno y la manual en blanco con borde verde')
        chk(not pg.locator('#pbody .sumcard').count() and not pg.locator('#pbody #budcard').count(), 'B: en esta pantalla ya no están «Resumen del viaje» ni «Presupuesto»')
        chk('Falta hotel' not in pg.inner_text('#pbody'), 'B: tampoco avisa «Falta hotel»')
        chk(sin_desborde(pg), 'B: nada se sale de la pantalla')
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(500)
        chk(pg.locator('#pbody #budcard').count() == 1, 'B: el presupuesto sigue en «Mi viaje»')
        vacio = pg.inner_text('#pbody')
        chk('Planificación inteligente' in vacio and 'Generar itinerario inteligente' not in vacio, 'B: «Mi viaje» vacío nombra «Planificación inteligente»')
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(450)
        chk(txt(pg, '#pbody .pplan b') == 'Planificación inteligente', 'B: en Perfil el botón también se llama «Planificación inteligente»', txt(pg, '#pbody .pplan b'))
        def legs(*cs): return {'trip': {'city': cs[0], 'legs': [{'id': f'L{i}', 'city': c, 'start': f'2027-01-{19 + 2 * i:02d}', 'end': f'2027-01-{20 + 2 * i:02d}', 'hotel': None} for i, c in enumerate(cs)]}}
        for cs, titulo in ((('roma', 'florencia'), 'Roma y Florencia'), (('roma', 'florencia', 'venecia'), 'Roma, Florencia y Venecia'), (('roma', 'florencia', 'venecia', 'milan'), 'Roma y 3 ciudades más')):
            setup(pg, 'roma', extra=legs(*cs)); inicio(pg)
            chk(txt(pg, '#hero h2') == titulo, f'B: con {len(cs)} ciudades el título es «{titulo}»', txt(pg, '#hero h2'))
            chk(sin_desborde(pg), f'B: con {len(cs)} ciudades nada se sale de la pantalla')
        # con itinerario: queda como estaba, salvo el hotel
        setup(pg, 'roma', '2027-01-19', '2027-01-23', [{'uid': 'a1', 'id': 'r-coliseo', 'day': 2}]); inicio(pg)
        chk(txt(pg, '#hero h2') == 'Tu viaje a Roma' and pg.locator('#pbody .sumcard').count() == 1 and pg.locator('#pbody #budcard').count() == 1, 'B: con itinerario, Inicio queda como estaba (título sobre la foto, resumen y presupuesto)', txt(pg, '#hero h2'))
        h = pg.evaluate("(() => { const e = document.querySelector('.sumcol[data-sum=hotel] b'); return [e.innerText.trim(), e.className, getComputedStyle(e).color]; })()")
        otro = estilo(pg, '.sumcol[data-sum=days] b', 'color')
        chk(h[0] == 'Agregar hotel' and h[2] == otro, 'B: sin hotel dice «Agregar hotel», del mismo color que los otros datos (ya no es una alerta)', [h, otro])
        ops = pg.evaluate("[...document.querySelectorAll('#howplan .choice b')].map(e => e.innerText.trim())")
        chk(ops == ['Planificación inteligente', 'Planificación manual'], 'B: con itinerario los dos botones también llevan los nombres nuevos', ops)
        chk(not pg.locator('#howplan .paso').count(), 'B: con itinerario ya no dice «Paso 2 de 3»')
        setup(pg, 'roma', extra={**legs('roma', 'florencia'), 'assign': [{'uid': 'a1', 'id': 'r-coliseo', 'day': 0}]}); inicio(pg)
        chk(txt(pg, '.sumcol[data-sum=hotel] b') == 'Agregar 2 hoteles', 'B: con dos ciudades sin hotel dice «Agregar 2 hoteles»', txt(pg, '.sumcol[data-sum=hotel] b'))
        # (revisión independiente) El total de días de Inicio es el mismo con el viaje vacío y con lugares. Antes, con lugares contaba dos veces el día que comparten dos ciudades
        # (Roma 5–8 y Florencia 8–10 daba «7 días»), y con días sin destino contaba menos que la pantalla vacía.
        def dos(a, b, c, d): return {'trip': {'city': 'roma', 'legs': [{'id': 'L0', 'city': 'roma', 'start': a, 'end': b, 'hotel': None}, {'id': 'L1', 'city': 'florencia', 'start': c, 'end': d, 'hotel': None}]}}
        for caso, v, n in (('día compartido', dos('2027-01-05', '2027-01-08', '2027-01-08', '2027-01-10'), 6), ('días sin destino', dos('2027-01-05', '2027-01-08', '2027-01-11', '2027-01-13'), 9)):
            setup(pg, 'roma', extra=v); inicio(pg)
            vacio = txt(pg, '#hero .herotxt p')
            setup(pg, 'roma', extra={**v, 'assign': [{'uid': 'a1', 'id': 'r-coliseo', 'day': 0}]}); inicio(pg)
            lleno, resumen = txt(pg, '#hero .herotxt p'), txt(pg, '.sumcol[data-sum=days] b')
            chk(f'· {n} días' in vacio and f'· {n} días' in lleno and resumen == f'{n} días', f'B: {caso}: Inicio dice «{n} días» con el viaje vacío, con lugares y en el resumen', [vacio, lleno, resumen])
        chk(not errs, 'B: sin errores de página', errs[:3])
        pg.context.close()

    @sec('C · Elegir destino')
    def _():
        pg, errs = mk(b, 390, 844, wiki=wiki); todos.append(errs)
        sin_viaje(pg); pg.evaluate('App.planTrip()'); pg.wait_for_timeout(500)
        chk(txt(pg, '#pktop .paso') == 'Paso 1 de 3' and txt(pg, '#cityask') == 'Elegí tus destinos', 'C: «Paso 1 de 3» y «Elegí tus destinos»', [txt(pg, '#pktop .paso'), txt(pg, '#cityask')])
        chk(not pg.locator('#modal .pksub').count() and 'Buscá un país o ciudad' not in modal_txt(pg), 'C: ya no dice «Buscá un país o ciudad.»')
        dest = pg.evaluate("[...document.querySelectorAll('#pk_feat .pkfeat')].map(e => [e.innerText.replace(/\\s+/g, ' ').trim(), e.querySelectorAll('svg.bandera').length, e.querySelectorAll('svg').length, e.querySelectorAll('small').length])")
        chk([d[0] for d in dest] == ['España', 'Italia', 'Francia', 'Portugal', 'Reino Unido', 'Alemania'], 'C: los 6 destacados: España, Italia, Francia, Portugal, Reino Unido y Alemania', [d[0] for d in dest])
        chk(all(d[1:] == [1, 1, 0] for d in dest), 'C: cada destacado trae solo su bandera y su nombre (sin cantidad ni flecha)', dest)
        cj = pg.evaluate("[...document.querySelectorAll('#pk_feat .pkfeat')].map(e => { const r = e.getBoundingClientRect(), f = e.querySelector('svg').getBoundingClientRect(), n = e.querySelector('b').getBoundingClientRect(); return {t: Math.round(r.top), l: Math.round(r.left), r: Math.round(r.right), arriba: f.bottom <= n.top + 1, entra: e.scrollWidth <= e.clientWidth + 1 && n.left >= r.left && n.right <= r.right + 1}; })")
        chk(len(cj) == 6 and len({c['t'] for c in cj[:3]}) == 1 and len({c['t'] for c in cj[3:]}) == 1 and cj[3]['t'] > cj[0]['t'] and cj[0]['r'] <= cj[1]['l'] and cj[1]['r'] <= cj[2]['l'], 'C: van en 3 columnas y 2 filas', cj)
        chk(all(c['arriba'] and c['entra'] for c in cj), 'C: en el celular la bandera va arriba y el nombre abajo, y entra entero', cj)
        chk(rectas(banderas(pg, '#pk_feat')) and rectas(banderas(pg, '#pk_all')) and len(banderas(pg, '#pk_all')) == 40, 'C: todas las banderas son rectas, de 3 por 2 (6 destacados y 40 países)', banderas(pg, '#pk_feat'))
        chk(not EMOJI_BANDERA.search(modal_txt(pg)), 'C: no queda ninguna bandera de emoji')
        fila = pg.evaluate("(() => { const e = document.querySelector('#pk_all [data-country=\"Italia\"]'), f = e.querySelector('svg.bandera').getBoundingClientRect(), n = e.querySelector('b').getBoundingClientRect(), c = e.querySelector('small').getBoundingClientRect(), g = e.querySelector('svg.pkch').getBoundingClientRect(); return [e.querySelector('b').innerText, e.querySelector('small').innerText, f.right <= n.left, n.right <= c.left, c.right <= g.left, Math.abs((c.top + c.bottom) - (n.top + n.bottom)) < 6]; })()")
        chk(fila == ['Italia', '31 ciudades', True, True, True, True], 'C: cada país: bandera, nombre, «31 ciudades» a la derecha y la flecha, en un renglón', fila)
        x = pg.evaluate("(() => { const e = document.querySelector('#modal .pkback'), r = e.getBoundingClientRect(), s = getComputedStyle(e); return [s.backgroundColor, s.boxShadow, r.width, r.height]; })()")
        chk(x[0] in ('rgba(0, 0, 0, 0)', 'transparent') and x[1] == 'none' and x[2] >= 44 and x[3] >= 44, 'C: la flecha de volver (v58.70: en lugar de la ✕) va sin círculo, con una zona de toque de 44 px', x)
        chk(sin_desborde(pg), 'C: nada se sale de la pantalla (390 px)')
        pg.context.close()
        pg, errs = mk(b, 320, 568, wiki=wiki); todos.append(errs)
        sin_viaje(pg); pg.evaluate('App.planTrip()'); pg.wait_for_timeout(500)
        cj = pg.evaluate("[...document.querySelectorAll('#pk_feat .pkfeat')].map(e => { const r = e.getBoundingClientRect(), n = e.querySelector('b').getBoundingClientRect(); return e.scrollWidth <= e.clientWidth + 1 && n.left >= r.left && n.right <= r.right + 1 && n.height < 40; })")
        chk(len(cj) == 6 and all(cj) and sin_desborde(pg), 'C: en 320 px los 6 destacados entran, con el nombre entero', cj)
        pg.context.close()
        pg, errs = mk(b, 1280, 800, mobile=False, wiki=wiki); todos.append(errs)
        sin_viaje(pg); pg.evaluate('App.planTrip()'); pg.wait_for_timeout(500)
        cj = pg.evaluate("[...document.querySelectorAll('#pk_feat .pkfeat')].map(e => { const f = e.querySelector('svg').getBoundingClientRect(), n = e.querySelector('b').getBoundingClientRect(); return f.right <= n.left; })")
        chk(len(cj) == 6 and all(cj), 'C: en la compu, la bandera a la izquierda del nombre', cj)
        pg.evaluate('App.close()'); pg.wait_for_timeout(200)
        pg.evaluate('App.cityMenu()'); pg.wait_for_timeout(500)   # sin viaje, el botón de la ciudad abre «explorar»
        chk(hay(pg, '#cityask') and not pg.locator('#modal .paso').count(), 'C: al explorar una ciudad desde el mapa no dice «Paso 1 de 3»', txt(pg, '#cityask'))
        pg.context.close()
        pg, errs = mk(b, 390, 844, wiki=wiki); todos.append(errs)
        setup(pg, 'roma', '2027-01-19', '2027-01-25'); pg.evaluate("App.legAdd('trip')"); pg.wait_for_timeout(500)
        chk(txt(pg, '#countryname') == 'Italia' and not pg.locator('#modal .paso').count(), 'C: sumar una ciudad a un viaje ya creado abre en Italia (el país de la última) y no dice «Paso 1 de 3»', txt(pg, '#countryname'))
        pg.click('#countrybar .link'); pg.wait_for_timeout(250)
        chk(txt(pg, '#cityask') == 'Elegí otro destino', 'C: y al volver a los países el título es «Elegí otro destino»', txt(pg, '#cityask'))
        chk(not errs, 'C: sin errores de página', errs[:3])
        pg.context.close()

    @sec('D · Las ciudades de un país')
    def _():
        pg, errs = mk(b, 390, 844, wiki=wiki); todos.append(errs)
        sin_viaje(pg); pg.evaluate('App.planTrip()'); pg.wait_for_timeout(500)
        pg.click('#pk_all [data-country="Italia"]'); pg.wait_for_timeout(500)
        chk(txt(pg, '#countrybar .link') == '← Países', 'D: el enlace para volver dice «← Países»', txt(pg, '#countrybar .link'))
        l, ps = caja(pg, '#countrybar .link'), caja(pg, '#countrybar .paso')
        chk(txt(pg, '#countrybar .paso') == 'Paso 1 de 3' and l and ps and ps['l'] >= l['r'] and ps['t'] < l['b'] and ps['b'] > l['t'], 'D: «Paso 1 de 3» va a la derecha de ese enlace, en el mismo renglón', [l, ps])
        chk(txt(pg, '#countryname') == 'Italia' and rectas(banderas(pg, '#countrybar')) and len(banderas(pg, '#countrybar')) == 1, 'D: la bandera recta y «Italia»', banderas(pg, '#countrybar'))
        chk(txt(pg, '#countrycount') == '31 ciudades', 'D: debajo, «31 ciudades» (sin «disponibles»)', txt(pg, '#countrycount'))
        chk(pg.get_attribute('#citysearch', 'placeholder') == 'Buscar ciudad', 'D: el buscador dice «Buscar ciudad»', pg.get_attribute('#citysearch', 'placeholder'))
        pg.wait_for_selector('#pk_citylist .pkthumb img', timeout=8000)
        f = pg.evaluate("[...document.querySelectorAll('#pk_citylist .pkcity')].map(e => { const t = e.querySelector('.pkthumb').getBoundingClientRect(); return [e.querySelector('b').innerText.trim(), e.querySelectorAll('small').length, e.querySelectorAll('svg.bandera').length, Math.round(t.width), Math.round(t.height), !!e.querySelector('svg.pkch')]; })")
        chk(len(f) == 31 and f[0][0] == 'Roma', 'D: están las 31 ciudades, con Roma primero', len(f))
        chk(all(x[1] == 0 and x[2] == 0 for x in f), 'D: cada fila dice solo el nombre (sin repetir la bandera ni «Italia»)', f[:2])
        chk(all(x[3] >= x[4] * 1.4 and x[4] >= 48 and x[5] for x in f), 'D: la foto es ancha y cada fila tiene su flecha', f[:2])
        chk(txt(pg, '#pkcredit') == 'Fotos: Wikimedia Commons', 'D: al final, «Fotos: Wikimedia Commons»', txt(pg, '#pkcredit'))
        chk(sin_desborde(pg), 'D: nada se sale de la pantalla')
        pg.fill('#citysearch', 'pal'); pg.wait_for_timeout(250)
        otras = pg.evaluate("[...document.querySelectorAll('#pk_otras .pkcity')].map(e => [e.querySelector('b').innerText.trim(), e.querySelector('small').innerText.trim(), e.querySelectorAll('svg.bandera').length])")
        chk(txts(pg, '#pk_citylist .pkcity b') == ['Palermo'] and otras == [['Palma de Mallorca', 'España', 1]] and txt(pg, '#pk_otras h4').lower() == 'en otros países', 'D: «pal»: primero Palermo y, aparte, «En otros países»: Palma de Mallorca con su bandera y «España»', [txts(pg, '#pk_citylist .pkcity b'), otras])
        pg.fill('#citysearch', 'paris'); pg.wait_for_timeout(250)
        chk(txt(pg, '#cityempty') == 'No encontramos esa ciudad en Italia.' and txts(pg, '#pk_otras .pkcity b') == ['París'], 'D: «paris»: avisa que no está en Italia y ofrece París', [txt(pg, '#cityempty'), txts(pg, '#pk_otras .pkcity b')])
        # (revisión independiente) «Agregar otro destino» abre directo en un país: desde ahí también hay que poder llegar a otro país escribiendo su nombre
        pg.fill('#citysearch', 'franc'); pg.wait_for_timeout(250)
        chk(txts(pg, '#pk_paises .pkrow b') == ['Francia'] and rectas(banderas(pg, '#pk_paises')) and not hay(pg, '#cityempty'), 'D: «franc» con Italia abierta: ofrece el país Francia (con su bandera), sin decir que no encontró nada', [txts(pg, '#pk_paises .pkrow b'), txt(pg, '#cityempty')])
        pg.click('#pk_paises .pkrow'); pg.wait_for_timeout(350)
        chk(txt(pg, '#countryname') == 'Francia' and pg.input_value('#citysearch') == '' and 'París' in txts(pg, '#pk_citylist .pkcity b'), 'D: tocarlo abre las ciudades de Francia, con el buscador vacío', txt(pg, '#countryname'))
        pg.click('#countrybar .link'); pg.wait_for_timeout(300); pg.click('#pk_all [data-country="Italia"]'); pg.wait_for_timeout(350)
        pg.fill('#citysearch', 'zzzz'); pg.wait_for_timeout(250)
        chk(txt(pg, '#cityempty') == 'No encontramos esa ciudad. Probá con otro nombre.' and not pg.locator('#pk_otras').count(), 'D: lo que no existe en ningún país: «No encontramos esa ciudad. Probá con otro nombre.»', txt(pg, '#cityempty'))
        pg.fill('#citysearch', 'paris'); pg.wait_for_timeout(250); pg.click('#pk_otras .pkcity'); pg.wait_for_timeout(400)
        chk(txt(pg, '.cityplate b') == 'París', 'D: tocar una ciudad de otro país abre sus fechas', txt(pg, '.cityplate b'))
        chk(not errs, 'D: sin errores de página', errs[:3])
        pg.context.close()

    @sec('E · Fechas')
    def _():
        pg, errs = mk(b, 390, 844, wiki=wiki); todos.append(errs)
        sin_viaje(pg); pg.evaluate('App.planTrip()'); pg.wait_for_timeout(500); pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(400)
        chk(txt(pg, '#modal .paso') == 'Paso 1 de 3' and not pg.locator('#modal .steps').count(), 'E: «Paso 1 de 3» en lugar de la barra «Destino · Fechas · Planificación»', txt(pg, '#modal .paso'))
        chk(rectas(banderas(pg, '.cityplate')) and not EMOJI_BANDERA.search(modal_txt(pg)), 'E: la tarjeta de la ciudad lleva la bandera recta', banderas(pg, '.cityplate'))
        chk(txt(pg, '.caltitle') == '¿Cuándo viajás?' and pg.locator('.calfoot .btn.block[disabled]').count() == 1, 'E: «¿Cuándo viajás?» y «Confirmar fechas» apagado hasta elegir')
        ir_a_mes(pg, iso(5)[:7]); pg.click(f'.cd[onclick*="{iso(5)}"]'); pg.wait_for_timeout(80)
        chk(pg.locator('.datebox.set').count() == 1 and pg.locator('.calfoot .btn.block[disabled]').count() == 1, 'E: con la llegada sola todavía no se puede confirmar (se marcan las dos fechas)')
        pg.click(f'.cd[onclick*="{iso(8)}"]'); pg.wait_for_timeout(80)
        chk(pg.locator('.datebox.set').count() == 2 and pg.locator('.calfoot .btn.block[disabled]').count() == 0, 'E: con llegada y salida se puede confirmar')
        pg.click('.calfoot .btn.block'); pg.wait_for_timeout(350)
        pg.click('.rvadd'); pg.wait_for_timeout(400); pg.click('#pk_citylist .pkcity:has(b:text-is("Florencia"))'); pg.wait_for_timeout(400)
        chk(mes_abierto(pg) == iso(8)[:7], 'E: para la segunda ciudad el calendario abre en el mes en que termina la anterior', mes_abierto(pg))
        t = modal_txt(pg)
        chk('compartir' not in t and 'termina el' not in t and 'podés llegar' not in t, 'E: sin texto de recomendación sobre los días compartidos')
        chk(pg.locator('.datebox.set').count() == 0, 'E: no viene ninguna fecha marcada: se eligen las dos')
        chk(pg.locator('.callegend').count() == 1 and 'Roma' in txt(pg, '.callegend'), 'E: los días de Roma siguen pintados y nombrados')
        chk(sin_desborde(pg) and not errs, 'E: nada se sale de la pantalla y sin errores de página', errs[:3])
        pg.context.close()

    @sec('F · Revisá tu viaje')
    def _():
        pg, errs = mk(b, 390, 844, wiki=wiki); todos.append(errs)
        sin_viaje(pg); pg.evaluate('App.planTrip()'); pg.wait_for_timeout(500); pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(400)
        fechas(pg, iso(5), iso(8))
        chk(txt(pg, '#modal .paso') == 'Paso 1 de 3' and txt(pg, '#tripttl') == 'Revisá tu viaje', 'F: «Paso 1 de 3» y «Revisá tu viaje»', [txt(pg, '#modal .paso'), txt(pg, '#tripttl')])
        chk(txt(pg, '.rvsum') == f'{largo(iso(5), iso(8))} · 4 días · 1 ciudad', 'F: el resumen: fechas, días y ciudades', txt(pg, '.rvsum'))
        chk(filas(pg) == [['c', 'Roma', f'{largo(iso(5), iso(8))} · 4 días']], 'F: la fila de Roma con sus fechas en largo', filas(pg))
        chk(rectas(banderas(pg, '.rvrow')) and pg.locator('.rvrow .rvedit svg').count() == 1 and pg.locator('.rvrow .rvmore').count() == 1 and pg.locator('.rvrow .rvdot').count() == 1, 'F: cada fila: punto de color, bandera recta, ícono de fechas y menú de tres puntos')
        t = modal_txt(pg)
        chk('Cancelar' not in t and 'puede ser de las dos' not in t and 'Empezar el viaje' not in t and not pg.locator('#modal .steps').count(), 'F: sin «Cancelar», sin el texto del día compartido y sin la barra vieja')
        pg.mouse.move(1, 1); pg.wait_for_timeout(300)   # el puntero quedó donde estaba «Confirmar fechas»: encima del botón nuevo se vería con el color de «pasar por encima» (y el cambio de color tarda un instante)
        pie = pg.evaluate("(() => { const e = document.querySelector('#modal .calfoot .btn.block'), r = e.getBoundingClientRect(); return [e.innerText.replace(/\\s+/g, ' ').trim(), !!e.querySelector('svg'), Math.round(document.querySelector('#modal').getBoundingClientRect().bottom - r.bottom), getComputedStyle(e).backgroundColor]; })()")   # v58.70: «abajo» es arriba de la barra, donde termina la pantalla
        chk(pie[0] == 'Continuar a la planificación' and pie[1] and 0 <= pie[2] <= 60 and pie[3] == VERDE, 'F: abajo, fijo, «Continuar a la planificación» con su flecha', pie)
        pg.click('.rvmore'); pg.wait_for_timeout(150)
        chk(txts(pg, '.rvmenu button') == ['Cambiar ciudad'] and pg.get_attribute('.rvmore', 'aria-expanded') == 'true', 'F: con una sola ciudad el menú ofrece solo «Cambiar ciudad»', txts(pg, '.rvmenu button'))
        pg.click('#tripttl'); pg.wait_for_timeout(150)
        chk(not txts(pg, '.rvmenu button') and pg.get_attribute('.rvmore', 'aria-expanded') == 'false', 'F: tocar afuera cierra el menú')
        chk(txt(pg, '.rvadd') == '+ Agregar otro destino' and estilo(pg, '.rvadd', 'color') == VERDE, 'F: «+ Agregar otro destino» en letra verde', txt(pg, '.rvadd'))
        pg.click('.rvadd'); pg.wait_for_timeout(400)
        chk(txt(pg, '#countryname') == 'Italia' and txt(pg, '#countrybar .link') == '← Países' and txt(pg, '#countrybar .paso') == 'Paso 1 de 3', 'F: «Agregar otro destino» abre directo en Italia, el país de la última ciudad elegida', txt(pg, '#countryname'))
        en = pg.evaluate("[...document.querySelectorAll('#pk_citylist .pkcity')].filter(e => e.querySelector('.pkon')).map(e => { const o = e.querySelector('.pkon').getBoundingClientRect(), g = e.querySelector('svg.pkch').getBoundingClientRect(); return [e.querySelector('b').innerText.trim(), e.querySelector('.pkon').innerText.trim(), o.right <= g.left, e.disabled]; })")
        chk(en == [['Roma', 'En tu viaje', True, False]], 'F: Roma dice «En tu viaje» antes de la flecha, y se puede volver a tocar', en)
        pg.click('#pk_citylist .pkcity:has(b:text-is("Florencia"))'); pg.wait_for_timeout(400)
        fechas(pg, iso(11), iso(13))
        hueco = f'2 días sin destino · {largo(iso(9), iso(10))}'
        chk(filas(pg) == [['c', 'Roma', f'{largo(iso(5), iso(8))} · 4 días'], ['h', hueco], ['c', 'Florencia', f'{largo(iso(11), iso(13))} · 3 días']], 'F: entre Roma y Florencia aparece «2 días sin destino» con sus fechas', filas(pg))
        chk(txt(pg, '.rvsum') == f'{largo(iso(5), iso(13))} · 9 días · 2 ciudades', 'F: el resumen cuenta todo el viaje: 9 días y 2 ciudades', txt(pg, '.rvsum'))
        g = pg.evaluate("(() => { const e = document.querySelector('.rvgap'), d = e.querySelector('.rvdot'), bt = e.querySelector('button'), s = getComputedStyle(d), t = getComputedStyle(e.querySelector('.rvgaptx')), n = getComputedStyle(document.querySelector('.rvrow .pktx b')); return [bt.innerText.trim(), getComputedStyle(bt).color, getComputedStyle(bt).backgroundColor, s.backgroundColor, s.borderTopStyle, parseFloat(t.fontSize) < parseFloat(n.fontSize), bt.getBoundingClientRect().height >= 40]; })()")
        chk(g[0] == 'Agregar destino' and g[1] == VERDE and g[2] in ('rgba(0, 0, 0, 0)', 'transparent') and g[3] == 'rgb(255, 255, 255)' and g[4] == 'solid' and g[5] and g[6], 'F: el hueco: punto hueco, texto chico y «Agregar destino» solo en letra verde', g)
        chk(pg.locator('#modal .calfoot .btn.block[disabled]').count() == 0, 'F: con días sin destino igual se puede continuar (no es un error)')
        chk(sin_desborde(pg), 'F: nada se sale de la pantalla (390 px)')
        pg.click('.rvgap button'); pg.wait_for_timeout(400)
        chk(txt(pg, '#countryname') == 'Italia', 'F: «Agregar destino» abre las ciudades del país de la ciudad anterior', txt(pg, '#countryname'))
        pg.click('#pk_citylist .pkcity:has(b:text-is("Siena"))'); pg.wait_for_timeout(400)
        chk(mes_abierto(pg) == iso(9)[:7], 'F: y el calendario abre en el mes de esos días', mes_abierto(pg))
        fechas(pg, iso(9), iso(10))
        chk([f[1] for f in filas(pg)] == ['Roma', 'Siena', 'Florencia'] and not pg.locator('.rvgap').count(), 'F: con Siena en esos días ya no queda ningún hueco', filas(pg))
        chk(txt(pg, '.rvsum') == f'{largo(iso(5), iso(13))} · 9 días · 3 ciudades', 'F: y el resumen dice 3 ciudades', txt(pg, '.rvsum'))
        # tocar la fila abre sus fechas, ya marcadas
        pg.click('.rvrow[data-leg] .rvmain >> nth=1'); pg.wait_for_timeout(400)
        chk(txt(pg, '.cityplate b') == 'Siena' and pg.locator('.datebox.set').count() == 2 and mes_abierto(pg) == iso(9)[:7], 'F: tocar la fila de Siena abre sus fechas, ya marcadas', txt(pg, '.cityplate b'))
        pg.click('.calfoot .link.quiet'); pg.wait_for_timeout(350)
        chk(txt(pg, '#tripttl') == 'Revisá tu viaje' and len(filas(pg)) == 3, 'F: cancelar las fechas vuelve a «Revisá tu viaje» sin cambiar nada', filas(pg))
        # el menú de tres puntos
        # (revisión independiente) Escape con el menú abierto cierra el menú, no la ventana entera (se perdía el viaje que se estaba armando)
        pg.click('.rvrow >> nth=1 >> .rvmore'); pg.wait_for_timeout(150); pg.keyboard.press('Escape'); pg.wait_for_timeout(250)
        chk(pg.locator('#modal.open').count() == 1 and txt(pg, '#tripttl') == 'Revisá tu viaje' and len(filas(pg)) == 3 and not txts(pg, '.rvmenu button'), 'F: Escape con el menú abierto cierra solo el menú: «Revisá tu viaje» sigue con sus 3 ciudades', filas(pg))
        chk(pg.evaluate("!!document.activeElement && document.activeElement.classList.contains('rvmore') && document.activeElement.getAttribute('aria-expanded') === 'false'"), 'F: …y el foco vuelve al botón de los tres puntos')
        b3 = pg.evaluate("(() => { const r = document.querySelectorAll('.rvrow .rvmore')[1].getBoundingClientRect(); return [r.width, r.height]; })()")
        chk(b3[0] >= 44 and b3[1] >= 44, 'F: el botón de los tres puntos mide 44 px o más de lado', b3)
        pg.click('.rvrow >> nth=1 >> .rvmore'); pg.wait_for_timeout(150)
        chk(txts(pg, '.rvmenu button') == ['Cambiar ciudad', 'Quitar'], 'F: con varias ciudades el menú ofrece «Cambiar ciudad» y «Quitar»', txts(pg, '.rvmenu button'))
        pg.click('.rvmenu:not([hidden]) button >> nth=0'); pg.wait_for_timeout(400)
        chk(txt(pg, '#countryname') == 'Italia' and txt(pg, '#cityask') is None, 'F: «Cambiar ciudad» abre las ciudades del mismo país', txt(pg, '#countryname'))
        pg.click('#pk_citylist .pkcity:has(b:text-is("Pisa"))'); pg.wait_for_timeout(400)
        chk(filas(pg) == [['c', 'Roma', f'{largo(iso(5), iso(8))} · 4 días'], ['c', 'Pisa', f'{largo(iso(9), iso(10))} · 2 días'], ['c', 'Florencia', f'{largo(iso(11), iso(13))} · 3 días']], 'F: Siena pasa a ser Pisa y las fechas quedan como estaban', filas(pg))
        pg.click('.rvrow >> nth=1 >> .rvmore'); pg.wait_for_timeout(150); pg.click('.rvmenu:not([hidden]) button >> nth=1'); pg.wait_for_timeout(350)
        chk([f[0:2] for f in filas(pg)] == [['c', 'Roma'], ['h', hueco], ['c', 'Florencia']], 'F: «Quitar» saca Pisa y vuelven los 2 días sin destino', filas(pg))
        col = pg.evaluate("[...document.querySelectorAll('.rvrow .rvdot')].map(e => getComputedStyle(e).backgroundColor)")
        chk(len(col) == 2 and col[0] != col[1], 'F: cada ciudad tiene su color', col)
        pg.click('#modal .calfoot .btn.block'); pg.wait_for_function("!document.querySelector('#modal').classList.contains('open')", timeout=15000); pg.wait_for_timeout(500)
        chk(txt(pg, '#hero h2') == 'Roma y Florencia' and txt(pg, '#howplan .paso') == 'Paso 2 de 3', 'F: «Continuar a la planificación» crea el viaje y deja en Inicio, en el «Paso 2 de 3»', [txt(pg, '#hero h2'), txt(pg, '#howplan .paso')])
        chk(txt(pg, '#hero .herotxt p') == f'{largo(iso(5), iso(13))} · 9 días', 'F: Inicio cuenta los 9 días del viaje, con los 2 sin destino', txt(pg, '#hero .herotxt p'))
        st = json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
        chk([(l['city'], l['start'], l['end']) for l in st['trip']['legs']] == [('roma', iso(5), iso(8)), ('florencia', iso(11), iso(13))], 'F: el viaje queda guardado con las dos ciudades y sus fechas', st['trip']['legs'])
        # sumar una ciudad al viaje ya creado: también abre en el país de la última
        pg.evaluate("App.legAdd('trip')"); pg.wait_for_timeout(450)
        chk(txt(pg, '#countryname') == 'Italia' and not pg.locator('#modal .paso').count(), 'F: con el viaje creado, «Agregar otra ciudad» también abre en Italia', txt(pg, '#countryname'))
        chk(not errs, 'F: sin errores de página', errs[:3])
        pg.context.close()
        pg, errs = mk(b, 320, 568, wiki=wiki); todos.append(errs)
        sin_viaje(pg); pg.evaluate('App.planTrip()'); pg.wait_for_timeout(500); pick_city(pg, 'Santiago de Compostela', 'España'); pg.wait_for_timeout(400)
        fechas(pg, iso(27), iso(3, 1))
        pg.click('.rvadd'); pg.wait_for_timeout(400)
        chk(txt(pg, '#countryname') == 'España', 'F: (320 px) el segundo destino abre en España', txt(pg, '#countryname'))
        pg.click('#pk_citylist .pkcity:has(b:text-is("Madrid"))'); pg.wait_for_timeout(400); fechas(pg, iso(6, 1), iso(8, 1))
        chk(filas(pg)[1] == ['h', f'2 días sin destino · {largo(iso(4, 1), iso(5, 1))}'] and filas(pg)[0][2] == f'{largo(iso(27), iso(3, 1))} · {(datetime.date.fromisoformat(iso(3, 1)) - datetime.date.fromisoformat(iso(27))).days + 1} días', 'F: (320 px) fechas que cruzan de mes bien escritas, y el hueco', filas(pg))
        enteros = pg.evaluate("[...document.querySelectorAll('#modal .rvmain small, #modal .rvmain b, #modal .rvgaptx')].map(e => [e.innerText.replace(/\\s+/g, ' ').trim(), e.scrollWidth <= e.clientWidth + 1, getComputedStyle(e).textOverflow, Math.round(e.getBoundingClientRect().height)])")
        chk(all(x[1] and x[2] != 'ellipsis' and x[3] <= 42 for x in enteros), 'F: (320 px) las fechas de cada ciudad y el texto del hueco se leen enteros (en dos renglones como mucho, sin puntos suspensivos)', enteros)
        partido = pg.evaluate("[...document.querySelectorAll('#modal .rvmain small .nw, #modal .rvgaptx .nw')].filter(e => e.getClientRects().length > 1).map(e => e.innerText)")
        chk(not partido, 'F: (320 px) ninguna fecha queda partida al medio entre dos renglones', partido)
        dentro = pg.evaluate("[...document.querySelectorAll('#modal .rvrow, #modal .rvgap, #modal .rvsum, #modal .rvadd')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1 && e.scrollWidth <= e.clientWidth + 1; })")
        chk(dentro and sin_desborde(pg), 'F: (320 px) nada se sale de la pantalla ni se corta')
        pg.click('.rvrow >> nth=1 >> .rvmore'); pg.wait_for_timeout(150)
        mn = caja(pg, '.rvmenu:not([hidden])')
        chk(mn and mn['l'] >= 0 and mn['r'] <= 321 and all(x >= 44 for x in pg.evaluate("[...document.querySelectorAll('.rvmenu:not([hidden]) button')].map(e => e.getBoundingClientRect().height)")), 'F: (320 px) el menú entra en la pantalla y sus opciones miden 44 px o más', mn)
        chk(not errs, 'F: (320 px) sin errores de página', errs[:3])
        pg.context.close()

    @sec('G · Planificación inteligente sin «Paso N de 3»')
    def _():
        pg, errs = mk(b, 390, 844); todos.append(errs)
        setup(pg, 'roma', '2027-01-19', '2027-01-23'); wz_abrir(pg, 1)
        # v58.71 (láminas aprobadas por Franco): el avance son tres tramos con nombre; sigue sin número, que es lo que confundía con el recorrido entero
        BAR = "(() => { const p = document.querySelector('.wzprog'), b = p && p.querySelector('.wzbar'), s = b ? [...b.querySelectorAll('.wzseg i')] : [], r = b && b.getBoundingClientRect(), w = l => l.reduce((a, e) => a + e.getBoundingClientRect().width, 0); return p ? [p.innerText.trim().split(/\\s+/), b.getAttribute('aria-valuenow'), w(s.filter(e => getComputedStyle(e).backgroundColor === 'rgb(15, 118, 110)')) / w(s), r.width / innerWidth] : null; })()"
        bar = pg.evaluate(BAR)
        chk(bar and bar[0] == ['Preferencias', 'Horarios', 'Visitas'] and bar[1] == '1' and 0.3 < bar[2] < 0.37 and bar[3] > 0.8, 'G: en el paso 1 queda la barra de avance (un tercio), con los nombres, sin número y a lo ancho', bar)
        chk(not re.search(r'Paso \d de 3', modal_txt(pg)) and not pg.locator('.wzstep').count(), 'G: el asistente ya no dice «Paso N de 3»')
        wz_seguir(pg)
        bar = pg.evaluate(BAR)
        chk(bar[1] == '2' and 0.63 < bar[2] < 0.70 and not re.search(r'Paso \d de 3', modal_txt(pg)), 'G: en el paso 2 la barra avanza a dos tercios', bar)
        chk(not errs, 'G: sin errores de página', errs[:3])
        pg.context.close()

    @sec('H · Salida y Llegada del traslado')
    def _():
        LG = {'city': 'roma', 'legs': [{'id': 'L1', 'city': 'roma', 'start': '2027-01-19', 'end': '2027-01-21', 'hotel': None}, {'id': 'L2', 'city': 'florencia', 'start': '2027-01-21', 'end': '2027-01-23', 'hotel': None}]}
        for w in (320, 390):
            pg, errs = mk(b, w, 700); todos.append(errs)
            setup(pg, 'roma', extra={'trip': LG})
            pg.evaluate("App.trOpen('L1>L2')"); pg.wait_for_selector('#trDep', timeout=8000); pg.wait_for_timeout(200)
            pg.fill('#trDep', '10:30'); pg.fill('#trArr', '12:05'); pg.wait_for_timeout(100)
            r = pg.evaluate("(() => { const q = s => document.querySelector(s).getBoundingClientRect(), a = q('#trDep'), c = q('#trArr'), g = q('.trtimes'), la = q('.trtimes .field:nth-child(1)'), lc = q('.trtimes .field:nth-child(2)'); return {dep: [a.left, a.right], arr: [c.left, c.right], caja: [g.left, g.right], sinPisar: a.right <= c.left - 4 && la.right <= lc.left, dentro: a.left >= g.left - 0.5 && c.right <= g.right + 0.5, iguales: Math.abs(a.width - c.width) < 1, alto: [a.height, c.height]}; })()")
            chk(r['sinPisar'] and r['dentro'] and r['iguales'], f'H: ({w} px) «Salida» y «Llegada» no se pisan, entran en la ventana y miden lo mismo', r)
            chk(min(r['alto']) >= 44 and pg.input_value('#trDep') == '10:30' and pg.input_value('#trArr') == '12:05', f'H: ({w} px) los cuadros miden 44 px o más y guardan la hora', r['alto'])
            chk(sin_desborde(pg) and not errs, f'H: ({w} px) nada se sale de la pantalla y sin errores de página', errs[:3])
            pg.context.close()

    chk(not any(todos), 'sin errores de página', [e for errs in todos for e in errs][:3])
    print('PAGEERR total:', sum(len(e) for e in todos))
    b.close()
