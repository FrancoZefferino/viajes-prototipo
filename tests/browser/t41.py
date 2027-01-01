# v57.1 · 50 ciudades más: selector con buscador (63 ciudades) y, en cada ciudad nueva, mapa, ficha con aviso, moneda, plan automático y velocidad.
# tiempo-maximo: 7200   (recorre todas las ciudades una por una, unos 15 s cada una: con 250 ciudades son más de 60 minutos)
import sys, glob, json, re, subprocess; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
REPO = '/home/claude/viajes-prototipo'
CAT = json.load(open(REPO + '/tests/support/catalogo.json'))   # cuántas ciudades y países trae el catálogo publicado
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:300]))
def sec(nombre):
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:160])
    return deco
def S(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
def filas(city):
    out = subprocess.run(['node', '-e', f"import('{REPO}/src/data/gen/{city}.js').then(m => console.log(JSON.stringify(m.GEN)))"], capture_output=True, text=True).stdout
    return json.loads(out)
def repetidos(city):   # v58.69: los importados que la app ya no ofrece porque se ven en la visita de otro (siguen publicados, así que están en filas())
    t = open(glob.glob(f'{REPO}/docs/ciudades/{city}.*.js')[0], encoding='utf-8').read()
    return len([i for g in json.loads(t[t.index(']=') + 2: t.rindex(';')]).get('rep', []) for ids in g[1].values() for i in ids if i.startswith('wd-')])
def gen(pg):
    # v58.49: el asistente tiene 3 pasos; «Generar itinerario» está en el último
    wz_abrir(pg, 3, ms=4500); wz_lanzar(pg); pg.wait_for_timeout(600)
def cerrar_dlg(pg):   # v58.15: la ventana de avisos «Itinerario listo» no tiene «No»: se cierra con «Entendido»; las demás, con «No» como siempre
    pg.click('#dlgNo' if pg.locator('#dlgNo').count() else '#dlgYes')
def waitplan(pg):
    pg.wait_for_selector('#thinking', state='detached', timeout=120000); pg.wait_for_timeout(800)
    for _ in range(4):
        if pg.evaluate("document.querySelector('#dlgback').classList.contains('open')"): cerrar_dlg(pg); pg.wait_for_timeout(500)
    pg.wait_for_timeout(1500)
CITIES_JS = open(REPO + '/src/data/cities.js').read()
LISTAS = re.findall(r"\{ id: '([a-z]+)',\s+name: '([^']+)',\s+country: '([^']+)',\s+ready: (true|false)", CITIES_JS)
LISTAS_OK = [(i, n, c) for i, n, c, r in LISTAS if r == 'true']
VIEJAS13 = ['madrid', 'barcelona', 'berlin', 'munich', 'roma', 'milan', 'venecia', 'lisboa', 'paris', 'niza', 'praga', 'viena', 'salzburgo']
NUEVAS = [i for i, n, c in LISTAS_OK if i not in VIEJAS13]
# v58.61 · Subidas: por ciudad, lo que el armado no elige nunca (f) y las subidas con su lugar principal (pr), si entra siempre (ob) y sus cierres
SUBIDAS = json.loads(subprocess.run(['node', '-e', f"import('{REPO}/src/data/subidas.js').then(m => console.log(JSON.stringify(m.SUBIDAS)))"], capture_output=True, text=True).stdout)
# Casos conocidos (decisión de Franco del 29/12/2026: «1a ahora y b en siguiente versión»). En Zermatt y Grindelwald el armado usa pocos lugares:
# las cumbres y los glaciares quedan fuera del armado, los lugares de una subida van juntos el mismo día, y el armado mide el desvío en km en línea
# recta, así que una cima sola (el Schwarzsee) no se junta con el pueblo: va sola en un día (el mismo caso que Zell am See, más abajo). Medido el
# 29/12/2026 con esta misma prueba: Zermatt {0: 4, 1: 4, 2: 1, 3: 1} en 6 armados de 6, Grindelwald {0: 2}. Detalle: scripts/subidas/LEEME.md.
# En esas ciudades no se pide el 80 % de los lugares ni 2 visitas por día; se pide el piso de acá: (lugares, días) = lo medido, con
# tolerancia en Zermatt (tercera revisión: sin el piso de días, 8 lugares en un solo día también pasaban), y lo que se le pide a toda ciudad con subidas: el lugar principal de cada subida obligatoria en el plan y ningún lugar «fuera del armado».
# Que el armado mida el desvío de un lugar de arriba por su subida queda para la versión siguiente (es motor).
# v58.69: Hallstatt también. De los 19 lugares que ofrece, 4 quedan fuera del armado y otro está arriba de un teleférico que es opcional: puede usar 14 y usa 13. Hasta la v58.68 un día se
# completaba con el altar que está adentro de la iglesia de ese mismo día; sin esa visita repetida queda {0: 6, 1: 4, 2: 1, 3: 2}, con la iglesia de Obertraun (del otro lado del lago) sola en un día.
# Medido el 1/1/2027, igual en 4 armados de 4. El piso pide casi todo: 12 lugares en los 4 días
# v58.69: y Rovaniemi, sin subidas. Santa Claus Village, Santa Park y Snowman World están a 6,7 km. Hasta la v58.68 el Museo Regional de Laponia, que está adentro del Arktikum, ocupaba un
# lugar más y Snowman World quedaba afuera; ahora entran los 13 que se ofrecen, {0: 5, 1: 5, 2: 1, 3: 2}, y Snowman World (3 horas) va solo en un día. El mismo piso: 12 lugares en los 4 días
CASOS_CONOCIDOS = {'zermatt': (8, 3), 'grindelwald': (2, 1), 'hallstatt': (12, 4), 'rovaniemi': (12, 4)}
DESDE, HASTA = '2027-03-10', '2027-03-13'   # las fechas del viaje de la sección B
MONEDA_DE = {'londres': '£', 'edimburgo': '£', 'budapest': 'HUF', 'estambul': 'TRY', 'copenhague': 'DKK', 'estocolmo': 'SEK', 'cracovia': 'PLN', 'varsovia': 'PLN', 'gdansk': 'PLN', 'bergen': 'NOK', 'oslo': 'NOK', 'reikiavik': 'ISK', 'lucerna': 'CHF', 'zurich': 'CHF', 'bucarest': 'RON', 'sarajevo': 'BAM',
            # etapa 1 del catálogo (v58.9): las ciudades de Suiza y del Reino Unido, y las de dinar serbio y lek albanés (las demás van en euros; Bulgaria ya usa el euro)
            'interlaken': 'CHF', 'ginebra': 'CHF', 'zermatt': 'CHF', 'berna': 'CHF', 'basilea': 'CHF',
            'oxford': '£', 'glasgow': '£', 'bath': '£', 'manchester': '£', 'liverpool': '£', 'cambridge': '£', 'belgrado': 'RSD', 'tirana': 'ALL',
            # etapa 2 (v58.10): las dos ciudades de moneda propia (las otras 48 van en euros)
            'mostar': 'BAM', 'ohrid': 'MKD',
            # etapa 3 (v58.11): las 27 ciudades fuera del euro (Noruega, Suecia, Dinamarca, Islandia, Reino Unido y Suiza; las otras 23 van en euros)
            'alesund': 'NOK', 'tromso': 'NOK', 'stavanger': 'NOK', 'trondheim': 'NOK', 'flam': 'NOK',
            'gotemburgo': 'SEK', 'malmo': 'SEK', 'uppsala': 'SEK', 'visby': 'SEK', 'aarhus': 'DKK', 'odense': 'DKK', 'roskilde': 'DKK', 'akureyri': 'ISK', 'vik': 'ISK',
            'belfast': '£', 'york': '£', 'brighton': '£', 'canterbury': '£', 'windsor': '£', 'stratford': '£', 'cardiff': '£', 'inverness': '£', 'standrews': '£', 'stirling': '£',
            'grindelwald': 'CHF', 'lauterbrunnen': 'CHF', 'montreux': 'CHF',
            # etapa 4 (v58.12): las 21 ciudades fuera del euro (franco suizo, denar, lek, leu, esloti, corona checa y forinto; las otras 16 van en euros)
            'lausana': 'CHF', 'lugano': 'CHF', 'stmoritz': 'CHF', 'vaduz': 'CHF', 'skopie': 'MKD', 'berat': 'ALL', 'gjirokaster': 'ALL', 'saranda': 'ALL',
            'brasov': 'RON', 'sibiu': 'RON', 'sighisoara': 'RON', 'clujnapoca': 'RON', 'timisoara': 'RON', 'breslavia': 'PLN', 'poznan': 'PLN', 'zakopane': 'PLN',
            'ceskykrumlov': 'Kč', 'karlovyvary': 'Kč', 'kutnahora': 'Kč', 'eger': 'HUF', 'pecs': 'HUF'}
SIN_DECIMALES = ('HUF', 'ISK', 'ALL', 'RSD', 'MKD')
NOMBRE = {i: n for i, n, c in LISTAS_OK}
tiempos = {}
TOTAL = len(LISTAS_OK)
# Una ciudad chica con su propio «minimo» en el importador (Zermatt 16, Santorini 20, Hallstatt 20…) se mide con ese piso y no con 20: son los lugares que tienen sentido, no se rellena.
MINIMO_DE = {i: int(m) for i, m in re.findall(r"\{ id: '([a-z]+)',[^\n]*?\bminimo: (\d+)", open(REPO + '/scripts/importador/ciudades.mjs').read())}
PISO = lambda city: min(20, MINIMO_DE.get(city, 20))

with sync_playwright() as p:
    b = browser(p)

    # ---------- A. el selector de ciudades con buscador ----------
    @sec('A · buscador del selector')
    def _():
        chk(TOTAL == CAT['ciudades'] and len(NUEVAS) == TOTAL - len(VIEJAS13), f'A: la lista tiene {TOTAL} ciudades listas ({len(VIEJAS13)} de las primeras y {len(NUEVAS)} más)', (TOTAL, len(NUEVAS)))
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            setup(pg, 'paris', '2027-03-10', '2027-03-13')
            pg.evaluate("App.newTrip()"); pg.wait_for_timeout(600)
            # v58.16: la pantalla nueva dibuja solo lo que se ve: los 40 países («N ciudades» en cada uno) y, al buscar o tocar un país, las ciudades que corresponden
            vis = lambda: pg.evaluate("[...document.querySelectorAll('#pk_cities .pkcity, #pk_citylist .pkcity')].filter(e => e.getClientRects().length > 0).map(e => e.querySelector('b').textContent)")
            hay_aviso = lambda: pg.evaluate("(() => { const e = document.querySelector('#cityempty'); return !!e && e.getClientRects().length > 0; })()")
            suma = pg.evaluate("[...document.querySelectorAll('#pk_all .pkrow small')].map(e => parseInt(e.textContent, 10)).reduce((a, b) => a + b, 0)")
            chk(suma == TOTAL and vis() == [], f'{W} · A: el selector ofrece las {TOTAL} ciudades (la suma de «N ciudades» de los países), sin mostrar ninguna suelta hasta tocar un país (v58.16)', (suma, len(vis())))
            # v58.16 (revisión): además de la suma, se entra a cada país y se junta lo que ofrece: tienen que estar las ciudades que tienen datos, cada una una vez
            vistas, desparejo, npaises = recorrer_paises(pg)
            chk(npaises == 40 and sorted(vistas) == sorted(NOMBRE.values()) and not desparejo, f'{W} · A: al abrir cada uno de los {npaises} países se ven en total las {TOTAL} ciudades (cada una una vez, y tantas como dice el «N ciudades» del país)', (len(vistas), desparejo[:3]))
            chk(pg.locator('#citysearch').count() == 1, f'{W} · A: hay un buscador arriba de la lista')
            chk(not hay_aviso(), f'{W} · A: el aviso «no encontramos» no se ve al abrir')
            pg.fill('#citysearch', 'lon'); pg.wait_for_timeout(150)
            chk(vis() == ['Londres'], f'{W} · A: «lon» deja solo Londres', vis())
            pg.fill('#citysearch', 'amsterdam'); pg.wait_for_timeout(150)
            chk(vis() == ['Ámsterdam'], f'{W} · A: «amsterdam» (sin tilde) encuentra Ámsterdam', vis())
            pg.fill('#citysearch', 'SAN SEB'); pg.wait_for_timeout(150)
            chk(vis() == ['San Sebastián'], f'{W} · A: «SAN SEB» (mayúsculas) encuentra San Sebastián', vis())
            visp = lambda: pg.evaluate("[...document.querySelectorAll('#pk_countries .pkrow')].filter(e => e.getClientRects().length > 0).map(e => e.querySelector('b').textContent)")
            for pais in ('Italia', 'Alemania', 'Polonia', 'Países Bajos'):
                esperadas = sorted(n for i, n, c in LISTAS_OK if c == pais)
                pg.fill('#citysearch', pais.lower().replace('í', 'i')); pg.wait_for_timeout(150)
                # v58.1: escribir el país muestra el país (no sus ciudades sueltas); al tocarlo se ven sus ciudades
                chk(visp() == [pais] and vis() == [], f'{W} · A: buscar el país «{pais}» muestra el país, sin ciudades sueltas', (visp(), vis()))
                pg.click('#pk_countries .pkrow'); pg.wait_for_timeout(250)
                chk(sorted(vis()) == esperadas, f'{W} · A: y al tocar «{pais}» se ven sus {len(esperadas)} ciudades', sorted(vis()))
                pg.evaluate("App.cityCountry(null)"); pg.wait_for_timeout(150)
            pg.fill('#citysearch', 'zzzz'); pg.wait_for_timeout(150)
            chk(vis() == [] and visp() == [] and hay_aviso() and 'No encontramos' in pg.inner_text('#cityempty'), f'{W} · A: sin coincidencias se avisa «No encontramos ese país ni esa ciudad»', (vis(), visp()))
            pg.fill('#citysearch', ''); pg.wait_for_timeout(150)
            chk(vis() == [] and pg.evaluate("document.querySelector('#pk_all').getClientRects().length > 0") and not hay_aviso(), f'{W} · A: al borrar el texto vuelve la lista de países (v58)', len(vis()))
            pg.fill('#citysearch', 'kotor'); pg.wait_for_timeout(150)
            pg.click('#pk_cities .pkcity'); pg.wait_for_timeout(700)
            t = pg.locator('#modal').inner_text() if pg.locator('#modal.open').count() else ''
            chk('Kotor' in t and '¿Cuándo viajás?' in t, f'{W} · A: tocar la ciudad filtrada abre el calendario de Kotor', t[:160])
            chk(not errs, f'{W} · A: sin errores de página', errs[:2])
            pg.close()

    # ---------- A2. explorar ciudades sin viaje (menú de arriba) y primera pantalla ----------
    @sec('A2 · explorar sin viaje')
    def _():
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
            if pg.locator('#modal.open').count():
                chk(pg.locator('#citysearch').count() == 1, f'{W} · A2: la primera pantalla de bienvenida también trae el buscador')
                pg.evaluate("App.close()"); pg.wait_for_timeout(400)
            pg.evaluate("App.tab('map')"); pg.wait_for_timeout(500)   # v58: sin viaje, Inicio ya no trae el selector de ciudad; se explora desde el Mapa
            pg.click('[data-cityname]:visible'); pg.wait_for_timeout(400)
            txt = pg.locator('#modal').inner_text()
            chk('¿Qué ciudad querés explorar?' in txt, f'{W} · A2: el botón de la ciudad abre «¿Qué ciudad querés explorar?» (v58.16; antes «Explorar una ciudad»)', txt[:80])
            filasv = lambda: pg.evaluate("[...document.querySelectorAll('#pk_cities .pkcity, #pk_citylist .pkcity')].filter(e => e.getClientRects().length > 0).map(e => e.querySelector('b').textContent)")
            suma2 = pg.evaluate("[...document.querySelectorAll('#pk_all .pkrow small')].map(e => parseInt(e.textContent, 10)).reduce((a, b) => a + b, 0)")
            chk(suma2 == TOTAL and filasv() == [], f'{W} · A2: la lista ofrece las {TOTAL} ciudades (suma de «N ciudades» de los países), sin ninguna suelta hasta tocar un país (v58.16)', (suma2, len(filasv())))
            chk(pg.locator('#citysearch').count() == 1, f'{W} · A2: con buscador')
            pg.fill('#citysearch', 'estambul'); pg.wait_for_timeout(150)
            chk(filasv() == ['Estambul'], f'{W} · A2: «estambul» deja solo Estambul', filasv())
            pg.click('#pk_cities .pkcity'); pg.wait_for_timeout(1000)
            nom = pg.evaluate("document.querySelector('[data-cityname]').innerText").strip()
            chk(pg.locator('#modal.open').count() == 0 and nom.startswith('Estambul'), f'{W} · A2: elegir Estambul cambia la ciudad del mapa y cierra la ventana', nom)
            chk(S(pg).get('onboarded') in (False, None), f'{W} · A2: sigue sin viaje (explorar no lo crea)')
            n_mk = pg.evaluate("document.querySelectorAll('.mk').length")
            chk(n_mk >= 30, f'{W} · A2: el mapa de Estambul dibuja {n_mk} marcadores', n_mk)
            chk(not errs, f'{W} · A2: sin errores de página', errs[:2])
            pg.close()

    # ---------- B. cada ciudad nueva: mapa, ficha con aviso, moneda, plan automático ----------
    for city in NUEVAS:
        @sec(f'B · {city}')
        def _(city=city):
            rows = filas(city)
            n_of = len(rows) - repetidos(city)   # v58.69: los que se ofrecen, que son con los que arma (Windsor tiene 8 y ofrece 6)
            W = 390
            pg, errs = mk(b, W, 844, True)
            setup(pg, city, DESDE, HASTA)
            nom = NOMBRE.get(city, city)
            sym = MONEDA_DE.get(city, '€')   # v58.7: cada ciudad con su moneda (antes se suponía euro, salvo Londres y Edimburgo)
            chk(len(rows) >= PISO(city), f'{city} · B: el archivo de datos tiene {len(rows)} lugares importados (≥ {PISO(city)})')
            n_mk = pg.evaluate("document.querySelectorAll('.mk').length")
            chk(n_mk >= min(40, len(rows) // 2), f'{city} · B: el mapa dibuja {n_mk} marcadores', n_mk)
            nombre_ciudad = pg.evaluate("document.querySelector('[data-cityname]') ? document.querySelector('[data-cityname]').innerText.trim() : ''")
            chk(nombre_ciudad.startswith(nom), f'{city} · B: el botón de arriba dice «{nom}»', nombre_ciudad)
            est = [r for r in rows if r[12] and re.search(r'[hpv]', r[12])]
            real = [r for r in rows if not (r[12] and re.search(r'[hpv]', r[12]))]
            if est:
                r = est[0]
                pg.evaluate(f"App.open('wd-{r[0]}')"); pg.wait_for_timeout(700)
                ok = pg.locator('#modal.open').count() == 1
                chk(ok, f'{city} · B: la ficha de «{r[2]}» se abre', pg.evaluate("document.querySelector('#modal') && document.querySelector('#modal').className"))
                if ok:
                    t = pg.locator('#modal').inner_text()
                    chk(r[2] in t, f'{city} · B: la ficha muestra el nombre «{r[2]}»')
                    chk('Aviso' in t and 'estimad' in t, f'{city} · B: la ficha avisa que hay datos estimados', t[-260:])
                    chk(r[11] and r[11][:20] in t, f'{city} · B: la ficha muestra la descripción en español', t[:200])
                pg.evaluate("App.close()"); pg.wait_for_timeout(300)
            if real:
                r = real[0]
                pg.evaluate(f"App.open('wd-{r[0]}')"); pg.wait_for_timeout(700)
                t = pg.locator('#modal').inner_text() if pg.locator('#modal.open').count() else ''
                chk('Aviso:' not in t, f'{city} · B: «{r[2]}» (horario y precio de OpenStreetMap) no lleva el aviso', t[-200:])
                pg.evaluate("App.close()"); pg.wait_for_timeout(300)
            # moneda: las ofertas de entrada de un lugar con precio se ven con el símbolo de la ciudad (€ o £), con coma decimal, sin mezclar monedas
            pagos = [r for r in rows if r[10] and r[10] > 0]
            if pagos:
                r = pagos[0]
                pg.evaluate(f"App.compare('wd-{r[0]}')"); pg.wait_for_timeout(700)
                abierto = pg.locator('#modal.open').count() == 1
                chk(abierto, f'{city} · B: se abre el comparador de entradas de «{r[2]}»')
                if abierto:
                    t = pg.locator('#modal').inner_text().replace('\xa0', ' ')
                    precios = [x.replace('\xa0', ' ') for x in pg.evaluate("[...document.querySelectorAll('#modal .offer .price')].map(e => e.textContent.trim())")]
                    forma = r'^' + re.escape(sym) + (r' [\d.]+$' if sym in SIN_DECIMALES else r' \d+,\d{2}$')   # HUF e ISK no llevan decimales; las demás, coma decimal
                    chk(len(precios) >= 3 and all(re.match(forma, x) for x in precios), f'{city} · B: las ofertas de «{r[2]}» se ven en {sym}' + ('' if sym in SIN_DECIMALES else ' con coma decimal'), precios)
                    otras = [x for x in ('€', '£', 'Kč', 'US$', 'HUF', 'TRY', 'DKK', 'SEK', 'NOK', 'ISK', 'PLN', 'CHF', 'RON', 'BAM', 'ALL', 'RSD', 'MKD') if x != sym]
                    mezcladas = [x for x in otras if re.search(r'(?<![A-Za-z])' + re.escape(x) + r'(?![A-Za-z])', t)]
                    chk(not mezcladas, f'{city} · B: el comparador no mezcla monedas', (mezcladas, t[:200]))
                pg.evaluate("App.close()"); pg.wait_for_timeout(300)
            ms = pg.evaluate("(() => { const a = performance.now(); App.filter('museo'); const b = performance.now(); App.filter('museo'); const c = performance.now(); return [b - a, c - b]; })()")
            tiempos[city] = max(ms)
            chk(max(ms) < 3000, f'{city} · B: redibujar el mapa tarda {max(ms):.0f} ms (límite de prueba 3000 ms; el iPhone es más lento)', ms)
            gen(pg); waitplan(pg)
            st = S(pg)
            cnt = {}
            for a in st['assign']: cnt[a['day']] = cnt.get(a['day'], 0) + 1
            # una ciudad chica puede entrar entera en 3 días: el armado no inventa un cuarto día vacío
            # un pueblo de 16 lugares o menos (Giethoorn 5, Alberobello 7, Positano 11, Cinque Terre 14, Hvar y Gjirokastër 15…) puede entrar entero en uno o dos días: dos días de 8 lugares, y el armado pone entre 6 y 9 por día
            # (en los 237 planes de esta prueba el día más cargado tiene 9). Ahí se pide que el plan use casi todos sus lugares
            # (80 % o más, 2 o más por día) en vez de 3 días con 12 lugares; todas las demás ciudades siguen con la regla de siempre
            total = sum(cnt.values())
            normal = len(cnt) >= 3 and all(v >= 2 for v in cnt.values()) and total >= 12
            # destino disperso (etapa 3, v58.11): el planificador no junta lugares a más de 4 km del grupo del día, y la cima de Schmittenhöhe queda a 4,4 km del pueblo de Zell am See,
            # así que va sola en un día (cambio del planificador propuesto en los informes de las etapas 2 y 3, no hecho); ahí alcanza con que el plan use casi todos sus lugares
            # v58.69: qué es un pueblo chico se sigue mirando con los lugares publicados (Malmö, Canterbury, Bamberg y Tartu ofrecen ahora 16 o menos y siguen con la regla de siempre);
            # el 80 %, con los que se ofrecen, que son los que el armado puede usar
            DISPERSOS = ('zellamsee',)
            entera = len(rows) <= 16 and len(cnt) >= 1 and (city in DISPERSOS or all(v >= 2 for v in cnt.values())) and total >= 0.8 * n_of
            conocido = not (normal or entera) and city in CASOS_CONOCIDOS and total >= CASOS_CONOCIDOS[city][0] and len(cnt) >= CASOS_CONOCIDOS[city][1]
            chk(normal or entera or conocido, f'{city} · B: el plan automático arma {len(cnt)} días con lugares {cnt}' + ('' if normal else f' (caso conocido: la ciudad tiene {len(rows)} y el armado usa pocos; piso: {CASOS_CONOCIDOS[city][0]} lugares en {CASOS_CONOCIDOS[city][1]} días o más)' if conocido else f' (la ciudad ofrece {n_of}: casi todos entran en menos días)'), cnt)
            ids = {a['id'] for a in st['assign']}
            sub = SUBIDAS.get(city)
            if sub:   # v58.61: en una ciudad con subidas, la principal obligatoria va siempre (si funciona en estas fechas) y lo que está fuera del armado no entra
                ob = [x['pr'] for x in sub['s'] if x.get('ob') and x.get('pr') and not any(a <= HASTA and z >= DESDE for a, z, _ in x.get('cierres') or [])]
                chk(all(i in ids for i in ob), f'{city} · B: el plan tiene el lugar principal de cada subida obligatoria ({len(ob)})', [i for i in ob if i not in ids])
                chk(not (ids & set(sub.get('f') or [])), f'{city} · B: el plan no tiene lugares que quedan fuera del armado', sorted(ids & set(sub.get('f') or [])))
            chk(len(ids) == len(st['assign']), f'{city} · B: ningún lugar se repite en el plan')
            n_wd = len([i for i in ids if i.startswith('wd-')])
            chk(n_wd >= 1 if len(rows) >= PISO(city) else True, f'{city} · B: el plan usa {n_wd} lugares importados de {len(ids)}')
            chk(not errs, f'{city} · B: sin errores de página', errs[:3])
            pg.close()

    # ---------- C. en pantalla de escritorio también ----------
    @sec('C · escritorio')
    def _():
        for city in ('londres', 'estambul', 'kotor'):
            pg, errs = mk(b, 1280, 800, False)
            setup(pg, city, '2027-03-10', '2027-03-12')
            n_mk = pg.evaluate("document.querySelectorAll('.mk').length")
            rows = filas(city)
            chk(n_mk >= min(25, len(rows) - 3), f'1280 · C: {city} dibuja {n_mk} marcadores', n_mk)
            pg.evaluate(f"App.open('wd-{rows[0][0]}')"); pg.wait_for_timeout(700)
            chk(pg.locator('#modal.open').count() == 1, f'1280 · C: {city}: se abre la ficha de «{rows[0][2]}»')
            chk(not errs, f'1280 · C: {city} sin errores de página', errs[:2])
            pg.close()

    print('TIEMPOS de redibujado (ms, máx de 2 filtros):', {k: round(v) for k, v in tiempos.items()})
    b.close()
