# v58.16 · Elegir país y ciudad con la pantalla nueva (encabezado chico, destacados, A–Z, búsqueda en vivo, país con fotos), el paso de fechas con
# su tarjeta y «Confirmar fechas» apagado hasta tener las dos fechas, y los cambios de Mi viaje (presupuesto entre el itinerario y «¿Cómo optimizamos
# tu recorrido?», bloque de arriba más bajo, y esa tarjeta plegable). Pedido de Franco del 16/12.
# v58.62 (dibujos de Franco del 29/12/2026) · Estas pantallas se rediseñaron y las expectativas de este archivo se pusieron al día (el detalle fino de lo nuevo está en t80.py):
#  · banderas rectas dibujadas (ya no el emoji, que cada teléfono pinta distinto): se comprueba que cada una sea la de su país comparándola con la que arma el código;
#  · título «Elegí tus destinos» con «Paso 1 de 3» (antes «¿A dónde viajás?» + «Buscá un país o ciudad.»); 6 destacados en 3 columnas, solo bandera y nombre (antes 4, de a dos, con «N ciudades»);
#  · en un país: «← Países», buscador «Buscar ciudad» (busca en toda la app: lo de otros países va aparte, debajo), filas con la foto ancha y solo el nombre;
#  · fechas y «Revisá tu viaje» (antes «Tu viaje»): «Paso 1 de 3» en lugar de la barra «Destino · Fechas · Planificación»; «+ Agregar otro destino» abre directo en el país de la última
#    ciudad; cada fila abre sus fechas al tocarla; «Continuar a la planificación» en lugar de «Empezar el viaje».
import sys, json, re, subprocess, unicodedata; sys.path.insert(0, '/tmp/h8')
from h import *
from urllib.parse import urlparse, parse_qs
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
def S(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
def sin_tilde(x): return ''.join(ch for ch in unicodedata.normalize('NFD', x) if unicodedata.category(ch) != 'Mn').lower()
# v58.62: las banderas son dibujos (SVG) que arma flagSvg(cc). Para saber de qué país es la que se ve, se compara con la que da el código para cada país
# (las dos pasan por el mismo navegador, así que si el dibujo es el mismo el texto es idéntico). band(pg, sel) devuelve, por cada elemento, el código del país de su bandera
# ('?' si es un dibujo que no corresponde a ningún país; None si no tiene bandera).
_BAND = json.loads(subprocess.run(['node', '-e', "globalThis.__CIUDADES__={}; globalThis.__LUGARES__={}; Promise.all([import('%s/src/data/cities.js'), import('%s/src/lib/countries.js')]).then(([d, m]) => console.log(JSON.stringify(Object.fromEntries([...new Set(d.CITIES.map(c => c.cc))].map(cc => [cc, m.flagSvg(cc)])))))" % (REPO, REPO)], capture_output=True, text=True).stdout)
def band(pg, sel):
    return pg.evaluate("""([sel, band]) => { const norm = h => { const d = document.createElement('div'); d.innerHTML = h; return d.innerHTML; };
      const inv = Object.fromEntries(Object.entries(band).map(([k, v]) => [norm(v), k]));
      return [...document.querySelectorAll(sel)].map(e => { const b = e.matches('svg.bandera') ? e : e.querySelector('svg.bandera'); return b ? (inv[b.outerHTML] || '?') : null; }); }""", [sel, _BAND])

# ---- los datos de las ciudades, leídos del código (no copiados a mano)
_dump = subprocess.run(['node', '-e', "globalThis.__CIUDADES__={}; globalThis.__LUGARES__={}; import('%s/src/data/cities.js').then(m => console.log(JSON.stringify(m.CITIES.map(c => ({id: c.id, name: c.name, country: c.country, ready: !!c.ready, cc: c.cc})))))" % REPO], capture_output=True, text=True).stdout
CIUDADES = [c for c in json.loads(_dump) if c['ready']]
_rank = json.loads(subprocess.run(['node', '-e', "import('%s/src/lib/countries.js').then(m => console.log(JSON.stringify(m.COUNTRY_RANK)))" % REPO], capture_output=True, text=True).stdout)
PAISES = sorted({c['country'] for c in CIUDADES}, key=sin_tilde)       # A–Z, sin mirar tildes
def ciudades_de(p): return [c['name'] for c in CIUDADES if c['country'] == p]
def cc_de(p): return next(c['cc'] for c in CIUDADES if c['country'] == p)
def cuenta(p): k = len(ciudades_de(p)); return f'{k} ciudad' + ('' if k == 1 else 'es')
def popular(nombre_pais): return _rank.index(nombre_pais) if nombre_pais in _rank else len(_rank)
DIAS = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom']

# ---- Wikipedia simulada: cada título trae una miniatura (el logo del servidor), salvo los que se marquen
THUMB = 'http://localhost:5240/logo-96.png'
W = {'reqs': [], 'sinfoto': set(), 'faltan': set()}
def wiki(route):
    q = parse_qs(urlparse(route.request.url).query); W['reqs'].append(q)
    titulos = q['titles'][0].split('|') if 'titles' in q else []
    pages = {}
    for i, t in enumerate(titulos):
        if t in W['faltan']: pages[str(-(i + 1))] = {'title': t, 'missing': ''}
        elif t in W['sinfoto']: pages[str(100 + i)] = {'pageid': 100 + i, 'title': t}
        else: pages[str(100 + i)] = {'pageid': 100 + i, 'title': t, 'thumbnail': {'source': THUMB}}
    route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps({'query': {'pages': pages}}))

def vis(pg, sel): return pg.evaluate("s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length > 0).map(e => (e.querySelector('b') || e).textContent.trim())", sel)
def esta(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }", sel)
def txt(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\\s+/g, ' ').trim() : null; }", sel)
def modal_txt(pg): return pg.inner_text('#modal') if pg.locator('#modal.open').count() else ''
def abrir(pg):
    """Sin viaje: la primera pantalla de elegir destino (el botón «Crear viaje» de Inicio hace lo mismo que App.planTrip)."""
    pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
    if pg.locator('#modal.open').count(): pg.evaluate('App.close()'); pg.wait_for_timeout(300)
    pg.evaluate('App.planTrip()'); pg.wait_for_timeout(600)
def sin_desborde(pg): return pg.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1 && (() => { const m = document.querySelector('#modal'); return m.scrollWidth <= m.clientWidth + 1; })()")
def fecha(pg, iso):
    """La fecha como la escribe la app (fmtDay: toLocaleDateString('es', {weekday, day, month: short})): se le pide al propio navegador, no se arma a mano."""
    return pg.evaluate("iso => new Date(iso + 'T12:00:00').toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' })", iso)

with sync_playwright() as p:
    b = browser(p)

    # ---------- A. La primera pantalla: encabezado chico, destacados y todos los países de la A a la Z ----------
    @sec('A · primera pantalla')
    def _():
        chk(len(CIUDADES) == 250 and len(PAISES) == 40, '(control) hay 250 ciudades listas en 40 países', (len(CIUDADES), len(PAISES)))
        for Wd in (390, 1280):
            mobile = Wd < 600; tag = f'{Wd} · A'
            pg, errs = mk(b, Wd, 844 if mobile else 800, mobile, wiki=wiki); W['reqs'].clear()
            abrir(pg)
            chk(pg.locator('#modal.open.pickmodal').count() == 1, f'{tag}: se abre la pantalla de elegir destino')
            chk(txt(pg, '#cityask') == 'Elegí tus destinos' and txt(pg, '#pktop .paso') == 'Paso 1 de 3', f'{tag}: «Paso 1 de 3» y el título «Elegí tus destinos»', (txt(pg, '#pktop .paso'), txt(pg, '#cityask')))
            chk(pg.locator('.pksub').count() == 0 and 'Buscá un país o ciudad.' not in modal_txt(pg), f'{tag}: ya sin «Buscá un país o ciudad.» (lo dice el buscador)')
            chk(len(_BAND) == 40 and all(v.startswith('<svg class="bandera"') for v in _BAND.values()), '(control) el código tiene una bandera dibujada para cada uno de los 40 países', len(_BAND))
            chk(pg.get_attribute('#citysearch', 'placeholder') == 'Buscar país o ciudad', f'{tag}: buscador «Buscar país o ciudad»', pg.get_attribute('#citysearch', 'placeholder'))
            mt = modal_txt(pg)
            chk(pg.locator('.welcomelogo').count() == 0 and 'Bienvenido' not in mt and 'Ahora no, quiero mirar' not in mt and 'Armá tu viaje sobre un mapa' not in mt, f'{tag}: sin el logo grande, sin «¡Bienvenido a Belanco!», sin el párrafo ni «Ahora no, quiero mirar la app»', mt[:120])
            # encabezado: logo chico + «Belanco» + la ✕ en la misma fila (v58.70, pedido de Franco: en el celular, en lugar de la ✕, la flecha a la izquierda)
            h = pg.evaluate("""() => { const r = e => e && e.getBoundingClientRect(); const hd = document.querySelector('.pkhead'), im = document.querySelector('.pkhead img'), x = [...document.querySelectorAll('#modal .mclose, #modal .pkback')].find(e => e.getClientRects().length > 0);
              return hd && im && x ? { img: [Math.round(r(im).width), Math.round(r(im).height)], src: im.getAttribute('src'), nat: im.naturalWidth, txt: hd.innerText.trim(), ycx: r(x).top + r(x).height / 2, y0: r(hd).top, y1: r(hd).bottom, xr: r(x).left > r(im).right, xl: r(x).right <= r(im).left + 8 && x.classList.contains('pkback') } : null; }""")
            chk(h and h['txt'] == 'Belanco' and 24 <= h['img'][0] <= 40 and h['img'][0] == h['img'][1] and h['src'] == 'logo-96.png' and h['nat'] == 96, f'{tag}: encabezado con el logo nuevo chico (24–40 px) y «Belanco»', h)
            chk(h and h['y0'] - 2 <= h['ycx'] <= h['y1'] + 2 and (h['xl'] if mobile else h['xr']), f'{tag}: …y ' + ('la flecha de volver va en esa misma fila, a la izquierda' if mobile else 'la ✕ para cerrar va en esa misma fila, a la derecha'), h)
            mb = pg.evaluate("(() => { const r = document.querySelector('#modal').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), Math.round(r.left), Math.round(r.top)]; })()")
            chk((mb[0] == Wd and mb[1] == 844 - 66 and mb[2] == 0 and mb[3] == 0) if mobile else (mb[0] <= 640 and mb[2] > 0), f'{tag}: ' + ('en el celular ocupa toda la pantalla hasta la barra de abajo (66 px), que desde la v58.70 queda a la vista' if mobile else 'en la compu es una ventana centrada de hasta 640 px'), mb)
            # destacados
            chk(txt(pg, '#pk_feat .pkhd') == 'Destinos destacados', f'{tag}: «Destinos destacados»', txt(pg, '#pk_feat .pkhd'))
            dest = vis(pg, '#pk_feat .pkfeat')
            SEIS = ['España', 'Italia', 'Francia', 'Portugal', 'Reino Unido', 'Alemania']
            chk(dest == SEIS, f'{tag}: destacados: España, Italia, Francia, Portugal, Reino Unido y Alemania', dest)
            fe = pg.evaluate("""() => [...document.querySelectorAll('#pk_feat .pkfeat')].map(e => ({ n: e.querySelector('b').textContent, sub: (e.querySelector('small') || {}).textContent || null, svgs: e.querySelectorAll('svg').length, r: (r => [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)])(e.getBoundingClientRect()) }))""")
            chk(band(pg, '#pk_feat .pkfeat') == [cc_de(n) for n in SEIS] and all(f['sub'] is None and f['svgs'] == 1 for f in fe), f'{tag}: cada uno con su bandera (la de su país) y solo el nombre: sin «N ciudades» ni flechita', (band(pg, '#pk_feat .pkfeat'), fe))
            chk(fe[0]['r'][1] == fe[1]['r'][1] == fe[2]['r'][1] and fe[3]['r'][1] == fe[4]['r'][1] == fe[5]['r'][1] and fe[3]['r'][1] > fe[0]['r'][1] + fe[0]['r'][3] - 2 and fe[0]['r'][0] < fe[1]['r'][0] < fe[2]['r'][0], f'{tag}: van de a tres (3 × 2)', [f['r'] for f in fe])
            # todos los países
            chk(txt(pg, '#pk_all .pkhd2 h4') == 'Todos los países' and txt(pg, '#pk_all .pkhd2 span') == '40 países · A–Z', f'{tag}: «Todos los países» con «40 países · A–Z»', (txt(pg, '#pk_all .pkhd2 h4'), txt(pg, '#pk_all .pkhd2 span')))
            todos = vis(pg, '#pk_all .pkrow')
            chk(todos == PAISES, f'{tag}: los 40 países de la A a la Z (Albania, Alemania, Austria, Bélgica…)', todos)
            fr = pg.evaluate("""() => Object.fromEntries([...document.querySelectorAll('#pk_all .pkrow')].map(e => [e.querySelector('b').textContent, { sub: (e.querySelector('small') || {}).textContent, chev: !!e.querySelector('svg:not(.bandera)'), h: Math.round(e.getBoundingClientRect().height), c: e.dataset.country }]))""")
            chk(band(pg, '#pk_all .pkrow') == [cc_de(n) for n in todos] and all(fr[n]['sub'] == cuenta(n) and fr[n]['chev'] and fr[n]['c'] == n for n in PAISES), f'{tag}: cada fila: su bandera, nombre, «N ciudades» y flechita', (band(pg, '#pk_all .pkrow')[:4], {n: fr[n] for n in list(fr)[:3]}))
            chk(fr['Turquía']['sub'] == '1 ciudad' and fr['Malta']['sub'] == '1 ciudad' and fr['España']['sub'] == '22 ciudades' and fr['Italia']['sub'] == '31 ciudades', f'{tag}: «1 ciudad» en singular; España 22 e Italia 31', (fr['Turquía']['sub'], fr['España']['sub'], fr['Italia']['sub']))
            chk(max(f['h'] for f in fr.values()) <= 64, f'{tag}: las filas son compactas (hasta 64 px de alto)', max(f['h'] for f in fr.values()))
            chk(sin_desborde(pg), f'{tag}: sin desborde horizontal')
            chk(len(W['reqs']) == 0, f'{tag}: en esta pantalla no se pide ninguna foto a Wikipedia', len(W['reqs']))
            chk(not txt(pg, '#pkcredit'), f'{tag}: …y como no hay fotos a la vista tampoco se muestra el crédito de las fotos', txt(pg, '#pkcredit'))
            chk(esta(pg, '#pk_feat') and not esta(pg, '#countrybar') and not esta(pg, '#cityempty') and not esta(pg, '#pkclear'), f'{tag}: sin «← Países», sin aviso de «no encontramos» y sin la ✕ del buscador')
            if mobile: pg.screenshot(path='/tmp/h8/v5816_selector_inicio_390.png')
            chk(not errs, f'{tag}: sin errores de página', errs[:2])
            pg.close()

    # ---------- B. Búsqueda en vivo: primero las ciudades y después los países ----------
    @sec('B · búsqueda en vivo')
    def _():
        for Wd in (390, 1280):
            mobile = Wd < 600; tag = f'{Wd} · B'
            pg, errs = mk(b, Wd, 844 if mobile else 800, mobile, wiki=wiki); W['reqs'].clear()
            abrir(pg)
            pg.fill('#citysearch', 'bel'); pg.wait_for_timeout(200)
            esp_c = sorted([c for c in CIUDADES if re.search(r'(^|[^a-z])bel', sin_tilde(c['name']))], key=lambda c: popular(c['country']))
            esp_p = sorted([n for n in PAISES if re.search(r'(^|[^a-z])bel', sin_tilde(n))], key=popular)
            chk(txt(pg, '#pk_cities .pkhd').upper() == 'CIUDADES' and txt(pg, '#pk_countries .pkhd').upper() == 'PAÍSES', f'{tag}: «bel»: grupos CIUDADES y PAÍSES', (txt(pg, '#pk_cities .pkhd'), txt(pg, '#pk_countries .pkhd')))
            chk(pg.evaluate("document.querySelector('#pk_cities').getBoundingClientRect().top < document.querySelector('#pk_countries').getBoundingClientRect().top"), f'{tag}: …las ciudades arriba y los países abajo')
            chk(vis(pg, '#pk_cities .pkcity') == [c['name'] for c in esp_c] and vis(pg, '#pk_countries .pkrow') == esp_p == ['Bélgica'], f'{tag}: «bel» → ciudades {[c["name"] for c in esp_c]} y país {esp_p}', (vis(pg, '#pk_cities .pkcity'), vis(pg, '#pk_countries .pkrow')))
            c0 = pg.evaluate("""() => [...document.querySelectorAll('#pk_cities .pkcity')].map(e => ({ n: e.querySelector('b').textContent, sub: e.querySelector('small').innerText.replace(/\\s+/g, ' ').trim(), pin: !!e.querySelector('.pkpin svg'), chev: !!e.querySelector('svg.pkch'), id: e.dataset.id }))""")
            chk(all(c['pin'] and c['chev'] for c in c0) and [c['sub'] for c in c0] == [c['country'] for c in esp_c] and band(pg, '#pk_cities .pkcity small') == [c['cc'] for c in esp_c], f'{tag}: cada ciudad con su ícono de pin y debajo la bandera y el país', (c0, band(pg, '#pk_cities .pkcity small')))
            p0 = pg.evaluate("""() => [...document.querySelectorAll('#pk_countries .pkrow')].map(e => ({ n: e.querySelector('b').textContent, sub: e.querySelector('small').textContent }))""")
            chk(p0 == [{'n': 'Bélgica', 'sub': 'Explorar ciudades'}] and band(pg, '#pk_countries .pkrow') == [cc_de('Bélgica')], f'{tag}: el país con su bandera y «Explorar ciudades»', (p0, band(pg, '#pk_countries .pkrow')))
            chk(esta(pg, '#pkclear') and not esta(pg, '#pk_feat') and not esta(pg, '#pk_all'), f'{tag}: aparece la ✕ en el buscador y se van los destacados y la lista de países')
            pg.click('#pkclear'); pg.wait_for_timeout(200)
            chk(pg.input_value('#citysearch') == '' and esta(pg, '#pk_feat') and vis(pg, '#pk_all .pkrow') == PAISES and not esta(pg, '#pkclear'), f'{tag}: la ✕ borra lo escrito y vuelve la primera pantalla', pg.input_value('#citysearch'))
            chk(pg.evaluate("document.activeElement && document.activeElement.id") == 'citysearch', f'{tag}: …y el cursor queda en el buscador')
            pg.fill('#citysearch', 'rom'); pg.wait_for_timeout(200)
            chk(vis(pg, '#pk_cities .pkcity') == ['Roma'] and not esta(pg, '#pk_countries'), f'{tag}: «rom» → solo la ciudad Roma (sin grupo de países)', (vis(pg, '#pk_cities .pkcity'), esta(pg, '#pk_countries')))
            pg.fill('#citysearch', 'italia'); pg.wait_for_timeout(200)
            chk(vis(pg, '#pk_countries .pkrow') == ['Italia'] and not esta(pg, '#pk_cities'), f'{tag}: «italia» → solo el país (sus ciudades se ven al tocarlo)', (vis(pg, '#pk_countries .pkrow'), esta(pg, '#pk_cities')))
            pg.fill('#citysearch', 'SAN SEB'); pg.wait_for_timeout(200)
            chk(vis(pg, '#pk_cities .pkcity') == ['San Sebastián'], f'{tag}: «SAN SEB» (mayúsculas) → San Sebastián', vis(pg, '#pk_cities .pkcity'))
            pg.fill('#citysearch', 'amsterdam'); pg.wait_for_timeout(200)
            chk(vis(pg, '#pk_cities .pkcity') == ['Ámsterdam'], f'{tag}: «amsterdam» (sin tilde) → Ámsterdam', vis(pg, '#pk_cities .pkcity'))
            pg.fill('#citysearch', 'paris francia'); pg.wait_for_timeout(200)
            chk(vis(pg, '#pk_cities .pkcity') == ['París'], f'{tag}: con dos palabras vale ciudad + país: «paris francia» → París', vis(pg, '#pk_cities .pkcity'))
            pg.fill('#citysearch', 'f'); pg.wait_for_timeout(200)
            esp_f = sorted([n for n in PAISES if re.search(r'(^|[^a-z])f', sin_tilde(n))], key=popular)
            chk(vis(pg, '#pk_countries .pkrow') == esp_f == ['Francia', 'Finlandia'] and vis(pg, '#pk_cities .pkcity')[:3] == ['Florencia', 'Faro', 'Fráncfort'], f'{tag}: «f» → países Francia y Finlandia, y ciudades que empiezan con f (Florencia, Faro, Fráncfort…)', (vis(pg, '#pk_countries .pkrow'), vis(pg, '#pk_cities .pkcity')[:4]))
            pg.fill('#citysearch', 'zzzz'); pg.wait_for_timeout(200)
            chk(txt(pg, '#cityempty') == 'No encontramos ese país ni esa ciudad. Probá con otro nombre.' and not esta(pg, '#pk_cities') and not esta(pg, '#pk_countries'), f'{tag}: sin coincidencias avisa «No encontramos ese país ni esa ciudad»', txt(pg, '#cityempty'))
            chk(len(W['reqs']) == 0, f'{tag}: buscar tampoco pide fotos', len(W['reqs']))
            chk(sin_desborde(pg), f'{tag}: sin desborde horizontal')
            if mobile:
                pg.fill('#citysearch', 'bel'); pg.wait_for_timeout(200); pg.screenshot(path='/tmp/h8/v5816_selector_busqueda_390.png')
            chk(not errs, f'{tag}: sin errores de página', errs[:2])
            pg.close()

    # ---------- C. Un país: bandera, buscador propio y ciudades con su foto ----------
    @sec('C · pantalla de un país')
    def _():
        for Wd in (390, 1280):
            mobile = Wd < 600; tag = f'{Wd} · C'
            pg, errs = mk(b, Wd, 844 if mobile else 800, mobile, wiki=wiki); W['reqs'].clear(); W['sinfoto'].clear(); W['faltan'].clear()
            W['sinfoto'].add('Belfry of Bruges')   # Brujas: el lugar emblemático no tiene foto → la ciudad la prueba con el título siguiente
            abrir(pg)
            pg.click('#pk_all [data-country="Bélgica"]'); pg.wait_for_timeout(900)
            bar = pg.evaluate("""() => { const b = document.querySelector('#countrybar'); return b ? { t: b.innerText.replace(/\\s+/g, ' ').trim(), h2: (b.querySelector('h2') || {}).textContent, n: (b.querySelector('#countrycount') || {}).textContent } : null; }""")
            chk(bar and bar['h2'] == 'Bélgica' and band(pg, '#countrybar') == ['be'] and bar['t'].startswith('← Países') and 'Paso 1 de 3' in bar['t'] and bar['n'] == cuenta('Bélgica'), f'{tag}: «← Países», «Paso 1 de 3», la bandera con «Bélgica» grande y cuántas ciudades tiene', (bar, band(pg, '#countrybar')))
            chk(not esta(pg, '#cityask') and not esta(pg, '#pk_feat') and not esta(pg, '#pk_all'), f'{tag}: ya no se ven la pregunta, los destacados ni la lista de países')
            chk(pg.get_attribute('#citysearch', 'placeholder') == 'Buscar ciudad', f'{tag}: buscador «Buscar ciudad»', pg.get_attribute('#citysearch', 'placeholder'))
            chk(vis(pg, '#pk_citylist .pkcity') == ciudades_de('Bélgica'), f'{tag}: sus {len(ciudades_de("Bélgica"))} ciudades, en el orden de siempre', vis(pg, '#pk_citylist .pkcity'))
            fi = pg.evaluate("""() => [...document.querySelectorAll('#pk_citylist .pkcity')].map(e => ({ n: e.querySelector('b').textContent, sub: e.querySelectorAll('small').length, band: e.querySelectorAll('svg.bandera').length, th: !!e.querySelector('.pkthumb'), img: !!e.querySelector('.pkthumb img'), pin: !!e.querySelector('.pkthumb svg'), chev: !!e.querySelector('svg.pkch'), w: Math.round(e.querySelector('.pkthumb').getBoundingClientRect().width), fh: Math.round(e.querySelector('.pkthumb').getBoundingClientRect().height), h: Math.round(e.getBoundingClientRect().height) }))""")
            chk(all(f['th'] and f['sub'] == 0 and f['band'] == 0 and f['chev'] for f in fi), f'{tag}: cada ciudad: la foto, solo el nombre (el país ya está arriba) y la flechita', fi)
            chk(all(76 <= f['w'] <= 100 and 1.35 <= f['w'] / f['fh'] <= 1.65 for f in fi), f'{tag}: la foto es ancha (unos 84 px, 3:2; hasta la v58.61 era una miniatura cuadrada de 40 a 72 px)', [(f['w'], f['fh']) for f in fi])
            chk(len(W['reqs']) >= 1 and all(int(q['pithumbsize'][0]) <= 400 and q['prop'][0] == 'pageimages' for q in W['reqs']), f'{tag}: pide las fotos a Wikipedia en tamaño miniatura', [(q.get('prop'), q.get('pithumbsize')) for q in W['reqs']])
            chk(len(W['reqs'][0]['titles'][0].split('|')) == len(ciudades_de('Bélgica')), f'{tag}: …todas en una sola consulta (un título por ciudad)', W['reqs'][0]['titles'])
            fi = pg.evaluate("""() => Object.fromEntries([...document.querySelectorAll('#pk_citylist .pkcity')].map(e => [e.querySelector('b').textContent, !!e.querySelector('.pkthumb img')]))""")
            chk(all(fi.values()), f'{tag}: y cada ciudad termina con su foto (la de Brujas llega con el segundo título)', fi)
            chk(txt(pg, '#pkcredit') == 'Fotos: Wikimedia Commons', f'{tag}: con las fotos a la vista, abajo de la lista dice «Fotos: Wikimedia Commons» (de ahí salen)', txt(pg, '#pkcredit'))
            chk(any('Belfry of Bruges' in q['titles'][0].split('|') for q in W['reqs']) and any(q['titles'][0] == 'Bruges' for q in W['reqs']), f'{tag}: Brujas: primero «Belfry of Bruges» (sin foto) y después «Bruges»', [q['titles'][0] for q in W['reqs']])
            # buscador del país
            pg.fill('#citysearch', 'bru'); pg.wait_for_timeout(200)
            chk(vis(pg, '#pk_citylist .pkcity') == ['Brujas', 'Bruselas'], f'{tag}: «bru» en Bélgica → Brujas y Bruselas', vis(pg, '#pk_citylist .pkcity'))
            chk(esta(pg, '#pkclear'), f'{tag}: la ✕ del buscador aparece')
            pg.fill('#citysearch', 'roma'); pg.wait_for_timeout(200)
            chk(vis(pg, '#pk_citylist .pkcity') == [] and txt(pg, '#cityempty') == 'No encontramos esa ciudad en Bélgica.', f'{tag}: «roma» no está en Bélgica: «No encontramos esa ciudad en Bélgica.»', txt(pg, '#cityempty'))
            otras = pg.evaluate("""() => [...document.querySelectorAll('#pk_otras .pkcity')].map(e => [e.querySelector('b').textContent, (e.querySelector('small') || {innerText: ''}).innerText.replace(/\\s+/g, ' ').trim()])""")
            chk(txt(pg, '#pk_otras .pkhd').upper() == 'EN OTROS PAÍSES' and otras == [['Roma', 'Italia']] and band(pg, '#pk_otras .pkcity') == ['it'], f'{tag}: v58.62: …y debajo, «En otros países», aparece Roma (Italia): el buscador de un país busca en toda la app', otras)
            pg.fill('#citysearch', 'zzzz'); pg.wait_for_timeout(200)
            chk(txt(pg, '#cityempty') == 'No encontramos esa ciudad. Probá con otro nombre.' and not esta(pg, '#pk_otras'), f'{tag}: lo que no está en ningún país: «No encontramos esa ciudad. Probá con otro nombre.»', txt(pg, '#cityempty'))
            pg.click('#pkclear'); pg.wait_for_timeout(200)
            chk(vis(pg, '#pk_citylist .pkcity') == ciudades_de('Bélgica') and pg.evaluate("document.activeElement && document.activeElement.id") == 'citysearch', f'{tag}: la ✕ deja todas las ciudades del país y el cursor en el buscador')
            n_antes = len(W['reqs'])
            pg.fill('#citysearch', 'gan'); pg.wait_for_timeout(300); pg.fill('#citysearch', ''); pg.wait_for_timeout(300)
            chk(len(W['reqs']) == n_antes, f'{tag}: buscar dentro del país no vuelve a pedir fotos', (n_antes, len(W['reqs'])))
            # volver
            pg.click('#countrybar .link'); pg.wait_for_timeout(300)
            chk(esta(pg, '#pk_feat') and vis(pg, '#pk_all .pkrow') == PAISES and not esta(pg, '#countrybar') and txt(pg, '#cityask') == 'Elegí tus destinos' and pg.input_value('#citysearch') == '' and pg.get_attribute('#citysearch', 'placeholder') == 'Buscar país o ciudad', f'{tag}: «← Países» vuelve a la primera pantalla, con el buscador vacío')
            # un país grande: todas sus ciudades entran en la lista y no hay desborde
            pg.click('#pk_feat [data-country="Italia"]'); pg.wait_for_timeout(500)
            chk(vis(pg, '#pk_citylist .pkcity') == ciudades_de('Italia') and len(ciudades_de('Italia')) == 31, f'{tag}: tocar «Italia» en los destacados muestra sus 31 ciudades', len(vis(pg, '#pk_citylist .pkcity')))
            chk(sin_desborde(pg), f'{tag}: sin desborde horizontal')
            if mobile: pg.screenshot(path='/tmp/h8/v5816_selector_pais_390.png')
            # sin conexión (Wikipedia caída): las ciudades aparecen igual, con el ícono de pin
            chk(not errs, f'{tag}: sin errores de página', errs[:2])
            pg.close()
            # sin conexión
            pg, errs = mk(b, Wd, 844 if mobile else 800, mobile)   # mk sin wiki: Wikipedia se corta
            abrir(pg); pg.click('#pk_all [data-country="Chequia"]'); pg.wait_for_timeout(700)
            fi = pg.evaluate("""() => [...document.querySelectorAll('#pk_citylist .pkcity')].map(e => ({ n: e.querySelector('b').textContent, img: !!e.querySelector('.pkthumb img'), pin: !!e.querySelector('.pkthumb svg') }))""")
            chk([f['n'] for f in fi] == ciudades_de('Chequia') and all(f['pin'] and not f['img'] for f in fi), f'{tag}: sin conexión: las ciudades de Chequia se ven igual, con el ícono del mapa en lugar de la foto', fi)
            chk(not txt(pg, '#pkcredit'), f'{tag}: sin conexión (sin fotos) no se muestra el crédito de las fotos', txt(pg, '#pkcredit'))
            chk(not [e for e in errs if 'PAGEERR' in e], f'{tag}: sin conexión, sin errores de página', errs[:2])
            pg.close()

    # ---------- D. Fechas: «Paso 1 de 3», tarjeta de la ciudad, «Cambiar», llegada y salida, «Confirmar fechas» apagado; y «Revisá tu viaje» ----------
    @sec('D · fechas')
    def _():
        for Wd in (390, 1280):
            mobile = Wd < 600; tag = f'{Wd} · D'
            pg, errs = mk(b, Wd, 844 if mobile else 800, mobile, wiki=wiki); W['reqs'].clear(); W['sinfoto'].clear()
            abrir(pg)
            pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(500)
            chk(pg.locator('#modal.open.pickmodal').count() == 1 and txt(pg, '#modal h2') == '¿Cuándo viajás?', f'{tag}: elegir Roma abre «¿Cuándo viajás?»', txt(pg, '#modal h2'))
            chk(txt(pg, '#modal .paso') == 'Paso 1 de 3' and pg.locator('.steps').count() == 0 and 'Planificación' not in modal_txt(pg), f'{tag}: arriba dice «Paso 1 de 3» (v58.62: ya no está la barra «Destino ✓ — 2 Fechas — 3 Planificación»)', txt(pg, '#modal .paso'))
            pl = pg.evaluate("""() => { const e = document.querySelector('.cityplate'); return e ? { n: (e.querySelector('b') || {}).textContent, sub: (e.querySelector('small') || {}).innerText, btn: [...e.querySelectorAll('button')].map(x => x.innerText.trim()), th: !!e.querySelector('.pkthumb') } : null; }""")
            chk(pl and pl['n'] == 'Roma' and pl['sub'].replace('\\n', ' ').strip() == 'Italia' and band(pg, '.cityplate') == ['it'] and pl['btn'] == ['Cambiar'] and pl['th'], f'{tag}: tarjeta de la ciudad: miniatura, «Roma», la bandera con «Italia» y «Cambiar»', (pl, band(pg, '.cityplate')))
            cajas = pg.evaluate("""() => [...document.querySelectorAll('.dateboxes .datebox')].map(e => ({ l: e.querySelector('small').textContent, v: e.querySelector('b').textContent, set: e.classList.contains('set') }))""")
            chk(cajas == [{'l': 'Llegada', 'v': 'Elegí un día', 'set': False}, {'l': 'Salida', 'v': 'Elegí un día', 'set': False}], f'{tag}: cajas «Llegada» y «Salida» vacías', cajas)
            bt = pg.evaluate("""() => { const e = [...document.querySelectorAll('#modal .btn')].find(x => x.innerText.trim() === 'Confirmar fechas'); return e ? { dis: e.disabled, op: +getComputedStyle(e).opacity } : null; }""")
            chk(bt and bt['dis'] and bt['op'] < 0.6, f'{tag}: «Confirmar fechas» se ve apagado (opacidad < 0,6) mientras faltan fechas', bt)
            pg.evaluate("App.calPick('2027-03-10')"); pg.wait_for_timeout(250)
            cajas = pg.evaluate("""() => [...document.querySelectorAll('.dateboxes .datebox')].map(e => e.querySelector('b').textContent)""")
            bt = pg.evaluate("""() => { const e = [...document.querySelectorAll('#modal .btn')].find(x => x.innerText.trim() === 'Confirmar fechas'); return { dis: e.disabled, op: +getComputedStyle(e).opacity }; }""")
            chk(cajas == [fecha(pg, '2027-03-10'), 'Elegí un día'] and bt['dis'] and bt['op'] < 0.6, f'{tag}: con solo la llegada, la caja dice «{fecha(pg, "2027-03-10")}» y el botón sigue apagado', (cajas, bt))
            pg.evaluate("App.calPick('2027-03-13')"); pg.wait_for_timeout(250)
            cajas = pg.evaluate("""() => [...document.querySelectorAll('.dateboxes .datebox')].map(e => e.querySelector('b').textContent)""")
            sm = pg.evaluate("""() => { const e = document.querySelector('.calsum'); return e ? { t: e.innerText.replace(/\\s+/g, ' ').trim(), bed: !!e.querySelector('svg') } : null; }""")
            bt = pg.evaluate("""() => { const e = [...document.querySelectorAll('#modal .btn')].find(x => x.innerText.trim() === 'Confirmar fechas'); return { dis: e.disabled, op: +getComputedStyle(e).opacity }; }""")
            chk(cajas == [fecha(pg, '2027-03-10'), fecha(pg, '2027-03-13')], f'{tag}: llegada «{fecha(pg, "2027-03-10")}» y salida «{fecha(pg, "2027-03-13")}» en las cajas', cajas)
            chk(sm and sm['t'] == '4 días · 3 noches' and sm['bed'], f'{tag}: «4 días · 3 noches» con el ícono de la cama', sm)
            chk(not bt['dis'] and bt['op'] == 1, f'{tag}: «Confirmar fechas» ya se ve normal y se puede tocar', bt)
            pg.evaluate("App.calPick('2027-03-10'); App.calPick('2027-03-10')"); pg.wait_for_timeout(200)
            chk(txt(pg, '.calsum') == '1 día · 0 noches', f'{tag}: llegar y salir el mismo día: «1 día · 0 noches»', txt(pg, '.calsum'))
            pg.evaluate("App.calPick('2027-03-10'); App.calPick('2027-03-11')"); pg.wait_for_timeout(200)
            chk(txt(pg, '.calsum') == '2 días · 1 noche', f'{tag}: «2 días · 1 noche» (noche en singular)', txt(pg, '.calsum'))
            chk(sin_desborde(pg), f'{tag}: sin desborde horizontal')
            # calendario del mes de hoy (o del siguiente, si a este le quedan menos de 6 días): las fechas elegidas en otro mes no se ven, pero el rango de este mes se pinta
            elegir_fechas(pg, 2, 5, mismo_mes=True); pg.wait_for_timeout(250)
            rg = pg.evaluate("({ edge: document.querySelectorAll('.cd.edge').length, in: document.querySelectorAll('.cd.in').length })")
            chk(rg['edge'] == 2 and rg['in'] >= 4, f'{tag}: el rango elegido se ve resaltado en el calendario (2 extremos y el medio)', rg)
            if mobile: pg.screenshot(path='/tmp/h8/v5816_fechas_390.png')
            # «Cambiar» vuelve a elegir (a la pantalla de Italia, de donde venía)
            pg.click('.cityplate >> text=Cambiar'); pg.wait_for_timeout(400)
            chk(esta(pg, '#countrybar') and txt(pg, '#countryname') == 'Italia' and vis(pg, '#pk_citylist .pkcity') == ciudades_de('Italia'), f'{tag}: «Cambiar» vuelve a las ciudades de Italia', (txt(pg, '#countryname'), len(vis(pg, '#pk_citylist .pkcity'))))
            pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(400)
            pg.evaluate("App.calPick('2027-03-10'); App.calPick('2027-03-13')"); pg.wait_for_timeout(200)
            pg.click('text=Confirmar fechas'); pg.wait_for_timeout(500)
            chk(txt(pg, '#modal h2') == 'Revisá tu viaje' and txt(pg, '#modal .paso') == 'Paso 1 de 3' and pg.locator('.steps').count() == 0, f'{tag}: «Revisá tu viaje» (antes «Tu viaje») sigue en el medio, todavía en el «Paso 1 de 3»', (txt(pg, '#modal h2'), txt(pg, '#modal .paso')))
            chk('Roma' in modal_txt(pg) and 'Continuar a la planificación' in modal_txt(pg) and 'Agregar otro destino' in modal_txt(pg) and 'Empezar el viaje' not in modal_txt(pg), f'{tag}: …con Roma, «+ Agregar otro destino» y «Continuar a la planificación»', modal_txt(pg)[:160])
            # otra ciudad del mismo viaje: abre directo en el país de la última (Italia); «← Países» lleva a los demás, con el título «Elegí otro destino»
            pg.click('text=Agregar otro destino'); pg.wait_for_timeout(400)
            chk(txt(pg, '#countryname') == 'Italia' and 'Volver a tu viaje' in modal_txt(pg) and 'En tu viaje' in txt(pg, '#pk_citylist .pkcity[data-id=roma]'), f'{tag}: agregar otro destino abre directo en Italia (el país de Roma), con «← Volver a tu viaje» y Roma marcada «En tu viaje»', txt(pg, '#countryname'))
            pg.click('#countrybar .link'); pg.wait_for_timeout(300)
            chk(txt(pg, '#cityask') == 'Elegí otro destino', f'{tag}: «← Países» lleva a todos los países, con el título «Elegí otro destino»', txt(pg, '#cityask'))
            pick_city(pg, 'Florencia', 'Italia'); pg.wait_for_timeout(400)
            chk(txt(pg, '#modal h2') == '¿Cuándo viajás?' and txt(pg, '#modal .paso') == 'Paso 1 de 3' and pg.locator('.cityplate').count() == 1 and 'Florencia' in txt(pg, '.cityplate'), f'{tag}: la segunda ciudad elige fechas con la misma pantalla', txt(pg, '.cityplate'))
            chk(pg.locator('#modal :text("Cancelar")').count() >= 1, f'{tag}: …y con «Cancelar» para volver a la lista sin sumarla')
            pg.click('#modal >> text=Cancelar'); pg.wait_for_timeout(300)
            chk(txt(pg, '#modal h2') == 'Revisá tu viaje' and 'Florencia' not in modal_txt(pg), f'{tag}: «Cancelar» vuelve a «Revisá tu viaje» sin Florencia')
            # editar las fechas de una ciudad que ya está en la lista (v58.62: tocando su fila): sin «Cambiar» (la ciudad se cambia desde el menú de tres puntos), con «Cancelar»
            pg.click('#modal .rvrow .rvmain'); pg.wait_for_timeout(400)
            chk(txt(pg, '#modal h2') == '¿Cuándo viajás?' and pg.locator('.cityplate button').count() == 0 and pg.locator('#modal >> text=Cancelar').count() >= 1, f'{tag}: editar fechas de una ciudad que ya está: sin «Cambiar», con «Cancelar»')
            pg.click('#modal >> text=Cancelar'); pg.wait_for_timeout(300)
            chk(pg.locator('#modal :text("Cancelar")').count() == 0, f'{tag}: «Revisá tu viaje» no tiene «Cancelar» (se cierra con la ✕)')
            pg.click('text=Continuar a la planificación'); pg.wait_for_timeout(1200)
            s = S(pg)
            chk(s['onboarded'] and s['trip']['legs'][0]['city'] == 'roma' and len(s['trip']['legs']) == 1 and not pg.locator('#modal.open').count(), f'{tag}: «Continuar a la planificación» crea el viaje y vuelve a Inicio', (s['trip']['legs'], pg.locator('#modal.open').count()))
            chk(not errs, f'{tag}: sin errores de página', errs[:2])
            pg.close()

    # ---------- D2. El pie de las fechas («Confirmar fechas») queda pegado al borde de abajo, también cuando el calendario se desplaza ----------
    @sec('D2 · pie de fechas pegado abajo')
    def _():
        for (Wd, Hd, mobile) in ((360, 640, True), (390, 1000, True), (1280, 800, False)):
            tag = f'{Wd}×{Hd} · D2'
            pg, errs = mk(b, Wd, Hd, mobile, wiki=wiki)
            abrir(pg); pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(600)
            def medir():
                return pg.evaluate("""() => { const m = document.querySelector('#modal'), f = document.querySelector('.calfoot'), rm = m.getBoundingClientRect(), rf = f.getBoundingClientRect();
                  return { pie: Math.round(rf.bottom), ventana: Math.round(rm.bottom), arriba: Math.round(m.scrollTop), seDesplaza: m.scrollHeight > m.clientHeight + 1 }; }""")
            a = medir()
            chk(abs(a['pie'] - a['ventana']) <= 1, f'{tag}: el pie con «Confirmar fechas» llega hasta el borde de abajo de la ventana (sin franja por debajo)', a)
            if a['seDesplaza']:
                pg.evaluate("document.querySelector('#modal').scrollTop = 120"); pg.wait_for_timeout(200)
                a2 = medir(); chk(a2['arriba'] > 0 and abs(a2['pie'] - a2['ventana']) <= 1, f'{tag}: …y sigue pegado abajo mientras se desplaza el calendario', a2)
                pg.evaluate("document.querySelector('#modal').scrollTop = 99999"); pg.wait_for_timeout(200)
                a3 = medir(); chk(abs(a3['pie'] - a3['ventana']) <= 1, f'{tag}: …y también al llegar al final', a3)
            else:
                OK(f'{tag}: (el calendario entra entero: no hace falta desplazarlo)')
            chk(not errs, f'{tag}: sin errores de página', errs[:2])
            pg.close()

    # ---------- D3. (revisión, ronda 2) con la franja segura de abajo del iPhone, «Cancelar» y «Confirmar fechas» no quedan tapados ni sobre la barra de inicio ----------
    # El iPhone con barra de inicio tiene unos 34 px de franja segura abajo (env(safe-area-inset-bottom)): en las pruebas valía 0 y por eso nadie veía que el pie fijo tapaba «Cancelar».
    @sec('D3 · franja segura de abajo')
    def _():
        FRANJA = 34
        for (Wd, Hd, mobile, franja) in ((390, 844, True, FRANJA), (360, 640, True, FRANJA), (1280, 800, False, 0)):
            tag = f'{Wd}×{Hd} · D3' + (f' (franja {franja} px)' if franja else '')
            pg, errs = mk(b, Wd, Hd, mobile, wiki=wiki)
            if franja: pg.context.new_cdp_session(pg).send('Emulation.setSafeAreaInsetsOverride', {'insets': {'bottom': franja}})
            abrir(pg); pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(500)
            pg.evaluate("App.calPick('2027-03-10'); App.calPick('2027-03-13')"); pg.wait_for_timeout(200)
            pg.click('text=Confirmar fechas'); pg.wait_for_timeout(500)
            pg.click('text=Agregar otro destino'); pg.wait_for_timeout(400)
            pick_city(pg, 'Florencia', 'Italia'); pg.wait_for_timeout(500)       # la segunda ciudad del viaje tiene «Cancelar»
            real = pg.evaluate("""() => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;padding-bottom:env(safe-area-inset-bottom,0px)'; document.body.appendChild(d); const v = parseFloat(getComputedStyle(d).paddingBottom); d.remove(); return v; }""")
            chk(real == franja, f'{tag}: la franja segura de la prueba vale {franja} px', real)
            for donde, y in (('arriba', 0), ('abajo', 999999)):
                pg.evaluate("y => { document.querySelector('#modal').scrollTop = y; }", y); pg.wait_for_timeout(250)
                r = pg.evaluate("""() => { const q = t => [...document.querySelectorAll('#modal .link.quiet, #modal .btn')].find(x => x.textContent.trim() === t);
                  const c = q('Cancelar'), k = q('Confirmar fechas'); if (!c || !k) return null;
                  const rc = c.getBoundingClientRect(), rk = k.getBoundingClientRect(), px = e => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && (t === e || e.contains(t)); };
                  return { cancelar: [Math.round(rc.top), Math.round(rc.bottom)], confirmar: [Math.round(rk.top), Math.round(rk.bottom)], vh: innerHeight, cancelarSeVe: rc.top >= 0 && rc.bottom <= innerHeight && px(c), confirmarSeVe: rk.top >= 0 && rk.bottom <= innerHeight && px(k) }; }""")
                chk(r and r['cancelarSeVe'], f'{tag}: con el calendario {donde}, «Cancelar» se ve entero y nada lo tapa', r)
                chk(r and r['confirmarSeVe'], f'{tag}: …y «Confirmar fechas» también', r)
                chk(r and r['cancelar'][1] <= r['vh'] - franja + 1 and r['confirmar'][1] <= r['vh'] - franja + 1, f'{tag}: …y los dos quedan arriba de la franja segura de abajo ({franja} px), no sobre la barra de inicio', r)
            chk(not errs, f'{tag}: sin errores de página', errs[:2])
            pg.close()

    # ---------- E. Las otras dos entradas al selector: agregar una ciudad al viaje y explorar desde el mapa ----------
    @sec('E · agregar y explorar')
    def _():
        for Wd in (390, 1280):
            mobile = Wd < 600; tag = f'{Wd} · E'
            pg, errs = mk(b, Wd, 844 if mobile else 800, mobile, wiki=wiki)
            setup(pg, 'paris', '2027-03-10', '2027-03-13')
            pg.evaluate("App.legAdd('trip')"); pg.wait_for_timeout(500)
            # v58.62 (pedido de Franco): abre directo en el país de la última ciudad del viaje (París → Francia), sin «Paso 1 de 3»; «← Países» lleva a la pantalla de siempre
            chk(pg.locator('#modal.open.pickmodal').count() == 1 and txt(pg, '#countryname') == 'Francia' and pg.locator('#modal .paso').count() == 0 and 'En tu viaje' in txt(pg, '#pk_citylist .pkcity[data-id=paris]'), f'{tag}: agregar ciudad al viaje: abre directo en Francia, con París marcada «En tu viaje» y sin «Paso 1 de 3»', txt(pg, '#countryname'))
            pg.click('#countrybar .link'); pg.wait_for_timeout(300)
            chk(txt(pg, '#cityask') == 'Elegí otro destino' and pg.locator('#modal .paso').count() == 0 and vis(pg, '#pk_feat .pkfeat') == ['España', 'Italia', 'Francia', 'Portugal', 'Reino Unido', 'Alemania'], f'{tag}: «← Países»: la misma pantalla con el título «Elegí otro destino»', txt(pg, '#cityask'))
            chk(pg.locator('#modal :text("Volver a tu viaje")').count() == 0, f'{tag}: …y sin «← Volver a tu viaje» (eso es solo al armar un viaje nuevo)')
            pick_city(pg, 'Lisboa', 'Portugal'); pg.wait_for_timeout(500)
            chk(txt(pg, '#modal h2') == '¿Cuándo viajás?' and pg.locator('.steps').count() == 0 and pg.locator('#modal .paso').count() == 0 and 'Lisboa' in txt(pg, '.cityplate') and pg.locator('.cityplate button:has-text("Cambiar")').count() == 1, f'{tag}: sus fechas: la tarjeta de Lisboa con «Cambiar» y sin pasos (no es un viaje nuevo)', txt(pg, '.cityplate'))
            pg.evaluate("App.calPick('2027-03-14'); App.calPick('2027-03-16')"); pg.wait_for_timeout(200)
            pg.click('text=Confirmar fechas'); pg.wait_for_timeout(1500)
            s = S(pg)
            chk([l['city'] for l in s['trip']['legs']] == ['paris', 'lisboa'] and not pg.locator('#modal.open').count(), f'{tag}: «Confirmar fechas» suma Lisboa al viaje y cierra la ventana', [l['city'] for l in s['trip']['legs']])
            pg.close()
            # explorar desde el mapa, sin viaje
            pg, errs = mk(b, Wd, 844 if mobile else 800, mobile, wiki=wiki)
            pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
            if pg.locator('#modal.open').count(): pg.evaluate('App.close()'); pg.wait_for_timeout(300)
            pg.evaluate("App.tab('map')"); pg.wait_for_timeout(500)
            pg.click('[data-cityname]:visible'); pg.wait_for_timeout(500)
            chk(pg.locator('#modal.open.pickmodal').count() == 1 and txt(pg, '#cityask') == '¿Qué ciudad querés explorar?' and pg.locator('#modal .paso').count() == 0 and vis(pg, '#pk_feat .pkfeat') == ['España', 'Italia', 'Francia', 'Portugal', 'Reino Unido', 'Alemania'], f'{tag}: explorar sin viaje: la misma pantalla con «¿Qué ciudad querés explorar?» (sin «Paso 1 de 3»: no es crear un viaje)', txt(pg, '#cityask'))
            chk(pg.locator('#modal .btn:has-text("Planificar mi viaje")').count() == 1, f'{tag}: …y «Planificar mi viaje» sigue al final')
            pg.click('#pk_all [data-country="Turquía"]'); pg.wait_for_timeout(500)
            chk(vis(pg, '#pk_citylist .pkcity') == ['Estambul'], f'{tag}: Turquía → Estambul', vis(pg, '#pk_citylist .pkcity'))
            pg.click('#pk_citylist .pkcity:has(b:text-is("Estambul"))'); pg.wait_for_timeout(1500)
            nom = pg.evaluate("document.querySelector('[data-cityname]').innerText").strip()
            chk(pg.locator('#modal.open').count() == 0 and nom.startswith('Estambul') and S(pg).get('onboarded') in (False, None), f'{tag}: tocar Estambul lleva el mapa a Estambul, cierra la ventana y sigue sin viaje', nom)
            pg.click('[data-cityname]:visible'); pg.wait_for_timeout(500)
            pg.click('#pk_all [data-country="Turquía"]'); pg.wait_for_timeout(400)
            chk(pg.evaluate("[...document.querySelectorAll('#pk_citylist .pkcity')].map(e => e.innerText.replace(/\\s+/g, ' ')).join('|')").find('En el mapa') >= 0, f'{tag}: la ciudad que ya está en el mapa dice «En el mapa»')
            chk(not [e for e in errs if 'PAGEERR' in e], f'{tag}: sin errores de página', errs[:2])
            pg.close()

    # ---------- F. Mi viaje: presupuesto entre el itinerario y «¿Cómo optimizamos tu recorrido?», bloque más bajo y tarjeta plegable ----------
    LEGS = {'city': 'madrid', 'legs': [{'id': 'L1', 'city': 'madrid', 'start': '2027-03-16', 'end': '2027-03-18', 'hotel': None}, {'id': 'L2', 'city': 'barcelona', 'start': '2027-03-19', 'end': '2027-03-21', 'hotel': None}]}
    ASG = [{'uid': 'a1', 'id': 'm-prado', 'day': 0}, {'uid': 'a2', 'id': 'm-palacio', 'day': 0}, {'uid': 'a3', 'id': 'm-reina', 'day': 1}]
    TEXTO_OPT = 'Belanco analiza distintas combinaciones de visitas, teniendo en cuenta los horarios de apertura, tus reservas y preferencias. Así reduce los desplazamientos innecesarios y te ayuda a aprovechar mejor el tiempo.'
    NOTA_OPT = 'Los tiempos de transporte público son estimados.'
    @sec('F · Mi viaje')
    def _():
        for Wd in (390, 360, 1280):
            mobile = Wd < 600; tag = f'{Wd} · F'
            pg, errs = mk(b, Wd, 844 if mobile else 800, mobile)
            setup(pg, 'madrid', '2027-03-16', '2027-03-21', assign=ASG, extra={'trip': LEGS, 'prefsDone': True})
            pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(1200)
            y = pg.evaluate("""() => { const top = s => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().top + scrollY : null; }; return { tl: top('#timeline'), bud: top('#budcard'), opt: top('#optcard'), live: top('#livebar'), eli: top('#pbody .link.danger') }; }""")
            chk(all(v is not None for k, v in y.items() if k != 'live') and y['live'] <= y['tl'] < y['bud'] < y['opt'] < y['eli'], f'{tag}: orden: Tu itinerario, Presupuesto, «¿Cómo optimizamos tu recorrido?» y «Eliminar este viaje»', y)
            chk(pg.evaluate("(() => { const t = document.querySelector('#timeline'), b = document.querySelector('#budcard'); return t.getBoundingClientRect().bottom <= b.getBoundingClientRect().top + 1 && !t.contains(b); })()"), f'{tag}: el presupuesto queda debajo de toda la lista de días, no adentro')
            chk(pg.evaluate("document.querySelector('#budcard').getBoundingClientRect().height") > 100 and 'Presupuesto' in txt(pg, '#budcard'), f'{tag}: la tarjeta de Presupuesto sigue completa')
            # bloque de título, fichas de ciudad y selector de días: de 180 px a 135–162 px (≈ −10 % a −25 %), con los botones de 44 px
            m = pg.evaluate("""() => { const r = s => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; }, cs = s => getComputedStyle(document.querySelector(s));
              const a = r('#timeline .tlhead'), d = r('#timeline .dpick'); return { total: Math.round((d.bottom + parseFloat(cs('#timeline .dpick').marginBottom) - (a.top - parseFloat(cs('#timeline .tlhead').marginTop))) * 10) / 10,
              dpb: Math.round(r('#timeline .dpb').height), dpc: Math.round(r('#timeline .dpc').height), chip: Math.round(r('#timeline .cfchip').height), share: Math.round(r('#timeline .tlshare').height) }; }""")
            # v58.50 (Caminatas 1): en el celular la cabecera suma un renglón, el de la etiqueta con los km del viaje, que no entra al lado de «N lugares»
            # (decisión de Franco del 23/12/2026: «si no entra en un celular angosto, baja a un segundo renglón»). El bloque pasa de 157 a 185 px en el celular;
            # en pantalla ancha la etiqueta entra en el renglón del título y el bloque sigue midiendo lo mismo. El tope del celular sube de 162 a 190 por ese renglón.
            tope = 190 if mobile else 162
            chk(135 <= m['total'] <= tope, f'{tag}: el bloque de título, fichas y días mide {m["total"]} px: entre 135 y {tope}' + (' (con el renglón de los km del viaje)' if mobile else ' (antes 180)'), m)
            chk(m['dpb'] >= 44 and m['dpc'] >= 44, f'{tag}: ‹ › y el botón del día siguen en 44 px', m)
            chk(m['chip'] >= 30, f'{tag}: las fichas de ciudad siguen siendo tocables (30 px o más)', m)
            chk(pg.evaluate("document.querySelectorAll('#timeline .cfchip').length") == 2, f'{tag}: (control) las dos fichas de ciudad, Madrid y Barcelona')
            # tarjeta plegable
            c = pg.evaluate("""() => { const e = document.querySelector('#optcard'), h = e && e.querySelector('button.foldhead'), r = x => x.getBoundingClientRect(); if (!h) return null; const ch = h.querySelector('svg.foldch'), ic = h.querySelector('.infoic'), t = h.querySelector('b'), body = e.querySelector('#optbody');
              return { exp: h.getAttribute('aria-expanded'), ctl: h.getAttribute('aria-controls'), title: t.textContent, ic: !!ic, ch: !!ch, hh: Math.round(r(h).height), chRight: ch ? Math.round(r(e).right - r(ch).right) : null, chY: ch ? r(ch).top + r(ch).height / 2 : null, hY0: r(h).top, hY1: r(h).bottom, icLeft: Math.round(r(ic).left - r(e).left), tLeft: r(t).left > r(ic).right,
                bodyHidden: !body || body.getClientRects().length === 0, ptxt: body ? body.querySelector('p').textContent : null, small: body ? body.querySelector('small').textContent : null, tr: ch ? getComputedStyle(ch).transform : null }; }""")
            chk(c and c['title'] == '¿Cómo optimizamos tu recorrido?' and c['ic'] and c['ch'] and c['exp'] == 'false' and c['bodyHidden'], f'{tag}: cerrada: ícono, título y flechita; el texto no se ve (aria-expanded=false)', c)
            chk(c and c['hh'] >= 44 and c['hh'] <= 72, f'{tag}: cerrada es una franja baja y tocable ({c and c["hh"]} px)', c)
            chk(c and c['chRight'] is not None and c['chRight'] <= 24 and c['hY0'] <= c['chY'] <= c['hY1'] and c['tLeft'], f'{tag}: la flechita va a la derecha, al medio de la franja', c)
            pg.evaluate("document.querySelector('#optcard').scrollIntoView({block: 'center'})"); pg.wait_for_timeout(200)
            pg.click('#optcard .foldhead'); pg.wait_for_timeout(300)
            c2 = pg.evaluate("""() => { const e = document.querySelector('#optcard'), h = e.querySelector('button.foldhead'), body = e.querySelector('#optbody'); return { exp: h.getAttribute('aria-expanded'), vis: body.getClientRects().length > 0, ptxt: body.querySelector('p').textContent, small: body.querySelector('small').textContent, tr: getComputedStyle(h.querySelector('svg.foldch')).transform, id: body.id, ctl: h.getAttribute('aria-controls'), pv: body.querySelector('p').getClientRects().length > 0 }; }""")
            chk(c2['exp'] == 'true' and c2['vis'] and c2['pv'] and c2['ptxt'] == TEXTO_OPT and c2['small'] == NOTA_OPT and c2['id'] == c2['ctl'], f'{tag}: al tocarla se despliega con el texto de siempre y la nota «{NOTA_OPT}»', c2)
            chk(c2['tr'] != 'none' and c2['tr'] != c['tr'], f'{tag}: …y la flechita se da vuelta', (c['tr'], c2['tr']))
            # sigue abierta aunque la pantalla se vuelva a dibujar
            pg.evaluate("App.tab('home')"); pg.wait_for_timeout(400); pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(700)
            chk(pg.evaluate("document.querySelector('#optcard .foldhead').getAttribute('aria-expanded')") == 'true' and esta(pg, '#optbody'), f'{tag}: al salir y volver a Mi viaje sigue abierta (mientras se usa la app)')
            pg.evaluate("App.view(0)"); pg.wait_for_timeout(500)
            chk(pg.evaluate("document.querySelector('#optcard .foldhead').getAttribute('aria-expanded')") == 'true', f'{tag}: y al elegir un día también')
            pg.evaluate("document.querySelector('#optcard').scrollIntoView({block: 'center'})"); pg.wait_for_timeout(200)
            pg.click('#optcard .foldhead'); pg.wait_for_timeout(300)
            chk(pg.evaluate("document.querySelector('#optcard .foldhead').getAttribute('aria-expanded')") == 'false' and not esta(pg, '#optbody'), f'{tag}: otro toque la vuelve a plegar')
            pg.click('#optcard .foldhead'); pg.wait_for_timeout(200)
            pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1200); pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(800)
            chk(pg.evaluate("document.querySelector('#optcard .foldhead').getAttribute('aria-expanded')") == 'false' and not esta(pg, '#optbody'), f'{tag}: al abrir la app de nuevo arranca cerrada')
            # las otras tarjetas de información no se pliegan
            pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(600)
            otras = pg.evaluate("""() => [...document.querySelectorAll('.infocard')].map(e => ({ t: (e.querySelector('b') || {}).textContent, fold: !!e.querySelector('button.foldhead') || e.classList.contains('fold'), p: e.querySelector('p') ? e.querySelector('p').getClientRects().length > 0 : null }))""")
            chk(otras and any(o['t'] == 'Un viaje, varios destinos' for o in otras) and all(not o['fold'] and o['p'] for o in otras), f'{tag}: «Un viaje, varios destinos» sigue con su texto a la vista (no se pliega)', otras)
            if Wd == 390:
                pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(500); pg.evaluate("window.scrollTo(0, 0)"); pg.screenshot(path='/tmp/h8/v5816_mi_viaje_390.png')
            chk(not [e for e in errs if 'PAGEERR' in e], f'{tag}: sin errores de página', errs[:2])
            pg.close()

    # ---------- G. Un botón que todavía no se puede tocar se ve apagado (no solo «Confirmar fechas») ----------
    @sec('G · botones apagados')
    def _():
        pg, errs = mk(b, 390, 844, True)
        pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900)
        r = pg.evaluate("""() => { const x = document.createElement('button'); x.className = 'btn block'; x.disabled = true; x.textContent = 'x'; document.body.appendChild(x); const o = +getComputedStyle(x).opacity, c = getComputedStyle(x).cursor; x.remove(); return { o, c }; }""")
        chk(r['o'] < 0.6 and r['c'] != 'pointer', 'G: cualquier .btn deshabilitado se ve apagado y sin mano', r)
        pg.close()

    # ---------- H. (revisión) los botones chicos se pueden tocar con el dedo (44 px) y el foco no se pierde al cambiar de pantalla ----------
    @sec('H · botones táctiles y foco')
    def _():
        MIN = 44
        def caja(pg, sel):
            return pg.evaluate("""s => { const e = [...document.querySelectorAll(s)].find(x => x.getClientRects().length > 0); if (!e) return null; const r = e.getBoundingClientRect(); return { w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 }; }""", sel)
        def foco(pg):
            return pg.evaluate("""(() => { const a = document.activeElement; return a ? { id: a.id || '', cls: String(a.className || ''), tag: a.tagName, ol: getComputedStyle(a).outlineStyle, ti: a.getAttribute('tabindex') } : null; })()""")
        def grande(c, ancho=True): return bool(c) and c['h'] >= MIN and (not ancho or c['w'] >= MIN)
        for Wd in (390, 1280):
            mobile = Wd < 600; tag = f'{Wd} · H'
            pg, errs = mk(b, Wd, 844 if mobile else 800, mobile, wiki=wiki); W['reqs'].clear(); W['sinfoto'].clear(); W['faltan'].clear()
            abrir(pg)
            c = caja(pg, '#modal .pkback' if mobile else '#modal .mclose'); chk(grande(c), f'{tag}: la ' + ('flecha de volver' if mobile else '✕ de cerrar') + f' de la ventana mide al menos {MIN} × {MIN} px', c)
            # entrar a un país: el botón tocado desaparece al redibujar, así que el foco pasa al nombre del país
            pg.click('#pk_all [data-country="Bélgica"]'); pg.wait_for_timeout(500)
            f = foco(pg); chk(f and f['id'] == 'countryname' and f['ol'] == 'none', f'{tag}: al entrar a un país el foco queda en su nombre (sin recuadro)', f)
            c = caja(pg, '#countrybar .link'); chk(grande(c, ancho=False), f'{tag}: «← Países» mide al menos {MIN} px de alto', c)
            pg.fill('#citysearch', 'bru'); pg.wait_for_timeout(150)
            c = caja(pg, '#pkclear'); chk(grande(c), f'{tag}: la ✕ del buscador mide al menos {MIN} × {MIN} px', c)
            pg.click('#pkclear'); pg.wait_for_timeout(150)
            chk(foco(pg)['id'] == 'citysearch', f'{tag}: la ✕ del buscador deja el cursor en el buscador')
            pg.click('#countrybar .link'); pg.wait_for_timeout(300)
            f = foco(pg); chk(f and f['id'] == 'cityask' and f['ol'] == 'none', f'{tag}: «← Países» deja el foco en el título de arriba', f)
            # tocar un país que salió en los resultados de la búsqueda también lo lleva al nombre del país
            pg.fill('#citysearch', 'ital'); pg.wait_for_timeout(200)
            pg.click('#pk_countries [data-country="Italia"]'); pg.wait_for_timeout(400)
            f = foco(pg); chk(f and f['id'] == 'countryname', f'{tag}: tocar un país en los resultados de la búsqueda deja el foco en su nombre', f)
            # fechas: el foco pasa al título, y los botones chicos de la tarjeta y de abajo se pueden tocar
            pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(500)
            f = foco(pg); chk(f and f['cls'].find('caltitle') >= 0 and f['ol'] == 'none', f'{tag}: al abrir las fechas el foco queda en «¿Cuándo viajás?»', f)
            c = caja(pg, '.cityplate .btn'); chk(grande(c, ancho=False), f'{tag}: «Cambiar» mide al menos {MIN} px de alto', c)
            pg.evaluate("App.calPick('2027-03-10'); App.calPick('2027-03-13')"); pg.wait_for_timeout(200)
            pg.click('text=Confirmar fechas'); pg.wait_for_timeout(500)
            f = foco(pg); chk(f and f['id'] == 'tripttl' and f['ol'] == 'none' and txt(pg, '#tripttl') == 'Revisá tu viaje', f'{tag}: al confirmar las fechas, «Revisá tu viaje» abre con el foco en su título (sin recuadro)', (f, txt(pg, '#tripttl')))
            pg.click('text=Agregar otro destino'); pg.wait_for_timeout(400)
            f = foco(pg); chk(f and f['id'] == 'countryname' and txt(pg, '#countryname') == 'Italia', f'{tag}: v58.62: «+ Agregar otro destino» abre en Italia con el foco en su nombre', (f, txt(pg, '#countryname')))
            pick_city(pg, 'Florencia', 'Italia'); pg.wait_for_timeout(500)
            c = caja(pg, '#modal .link.quiet'); chk(grande(c, ancho=False), f'{tag}: «Cancelar» mide al menos {MIN} px de alto', c)
            c = caja(pg, '.calnav .btn:last-of-type'); c2 = caja(pg, '.calnav .btn'); chk(grande(c) and grande(c2), f'{tag}: las flechas del mes miden al menos {MIN} × {MIN} px', (c2, c))
            c = caja(pg, '#modal .calfoot .btn'); chk(grande(c, ancho=False), f'{tag}: «Confirmar fechas» mide al menos {MIN} px de alto', c)
            # «Cambiar» vuelve a la pantalla del país: el foco queda en el nombre del país
            pg.click('.cityplate >> text=Cambiar'); pg.wait_for_timeout(400)
            f = foco(pg); chk(f and f['id'] == 'countryname' and txt(pg, '#countryname') == 'Italia', f'{tag}: «Cambiar» vuelve a Italia y deja el foco en su nombre', (f, txt(pg, '#countryname')))
            chk(not errs, f'{tag}: sin errores de página', errs[:2])
            pg.close()
    b.close()
