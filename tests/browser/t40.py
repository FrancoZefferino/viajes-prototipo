# v57 · Lugares importados de Wikidata y OpenStreetMap: ciudades nuevas, aviso de «estimado», plan automático y velocidad del mapa.
import sys, json, re, subprocess; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
REPO = '/home/claude/viajes-prototipo'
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
LISTAS = re.findall(r"\{ id: '([a-z]+)',\s+name: '([^']+)',[^\n]*?ready: (true|false)", CITIES_JS)
LISTAS_OK = [(i, n) for i, n, r in LISTAS if r == 'true']
NUEVAS = {'milan': 'Milán', 'niza': 'Niza', 'salzburgo': 'Salzburgo'}
CON_DATOS = ['madrid', 'barcelona', 'berlin', 'munich', 'roma', 'milan', 'venecia', 'lisboa', 'paris', 'niza', 'praga', 'viena', 'salzburgo']
NOMBRE = {i: n for i, n in LISTAS_OK}
tiempos = {}

with sync_playwright() as p:
    b = browser(p)

    # ---------- A. el selector de ciudades ofrece las 3 ciudades nuevas ----------
    @sec('A · selector de ciudades')
    def _():
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            setup(pg, 'paris', '2027-03-10', '2027-03-13')
            pg.evaluate("App.newTrip()"); pg.wait_for_timeout(600)
            # v58.16: el selector nuevo empieza por los países («N ciudades» en cada uno) y las ciudades se ven al tocar un país o al buscar.
            # Ya no muestra la frase de presentación de cada ciudad (lo pidió Franco): en su lugar se comprueba que cada ciudad diga a qué país pertenece.
            total = pg.evaluate("[...document.querySelectorAll('#modal #pk_all .pkrow small')].map(e => parseInt(e.textContent, 10)).reduce((a, b) => a + b, 0)")
            chk(total == len(LISTAS_OK), f'{W} · A: los países del selector suman las {len(LISTAS_OK)} ciudades que tienen datos', total)
            # v58.16 (revisión): además de la suma, se entra a cada país y se junta lo que ofrece: tienen que estar las ciudades que tienen datos, cada una una vez
            vistas, desparejo, npaises = recorrer_paises(pg)
            chk(npaises == 40 and sorted(vistas) == sorted(n for _, n in LISTAS_OK) and not desparejo, f'{W} · A: al abrir cada uno de los {npaises} países se ven en total las {len(LISTAS_OK)} ciudades que tienen datos (cada una una vez, y tantas como dice el «N ciudades» del país)', (len(vistas), desparejo[:3]))
            for cid, nom in NUEVAS.items():
                pg.fill('#citysearch', nom); pg.wait_for_timeout(200)
                names = pg.evaluate("[...document.querySelectorAll('#modal #pk_cities .pkcity b')].map(e => e.textContent)")
                chk(nom in names, f'{W} · A: aparece {nom}', names)
            pg.fill('#citysearch', ''); pg.wait_for_timeout(200)
            pg.click('#pk_all [data-country="Italia"]'); pg.wait_for_timeout(300)
            # v58.62 (dibujo de Franco del 29/12/2026): en la pantalla de un país cada fila dice solo el nombre de la ciudad (antes repetía «🇮🇹 Italia» en cada una):
            # el país está arriba, una sola vez, con su bandera y «N ciudades»
            subs = pg.evaluate("[...document.querySelectorAll('#modal #pk_citylist .pkcity')].map(e => e.querySelectorAll('small').length)")
            arriba = pg.evaluate("[document.querySelector('#countryname').textContent.trim(), document.querySelector('#countrycount').textContent.trim(), document.querySelectorAll('#countrybar svg.bandera').length]")
            chk(len(subs) >= 10 and not any(subs) and arriba[0] == 'Italia' and arriba[1] == f'{len(subs)} ciudades' and arriba[2] == 1, f'{W} · A: las ciudades de Italia se ven bajo «Italia», con su bandera y cuántas son (cada fila dice solo el nombre)', [arriba, subs[:3]])
            chk(not errs, f'{W} · A: sin errores de página', errs[:2])
            pg.close()

    # ---------- B. cada ciudad con datos: mapa, ficha con aviso, plan automático ----------
    for city in CON_DATOS:
        @sec(f'B · {city}')
        def _(city=city):
            rows = filas(city)
            W = 390
            pg, errs = mk(b, W, 844, True)
            setup(pg, city, '2027-03-10', '2027-03-13')
            nom = NOMBRE.get(city, city)
            n_mk = pg.evaluate("document.querySelectorAll('.mk').length")
            chk(len(rows) >= 28, f'{city} · B: el archivo de datos tiene {len(rows)} lugares importados (≥ 28)')
            chk(n_mk >= min(40, len(rows) // 2), f'{city} · B: el mapa dibuja {n_mk} marcadores', n_mk)
            # nombres, descripciones y estimaciones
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
            else:
                OK(f'{city} · B: (todos los lugares importados llevan alguna estimación: no hay uno sin aviso para comprobar)')
            # velocidad: volver a dibujar el mapa con todos los lugares
            ms = pg.evaluate("(() => { const a = performance.now(); App.filter('museo'); const b = performance.now(); App.filter('museo'); const c = performance.now(); return [b - a, c - b]; })()")
            tiempos[city] = max(ms)
            chk(max(ms) < 3000, f'{city} · B: redibujar el mapa tarda {max(ms):.0f} ms (límite de prueba 3000 ms; el iPhone es más lento)', ms)
            # plan automático de 4 días
            gen(pg); waitplan(pg)
            st = S(pg)
            cnt = {}
            for a in st['assign']: cnt[a['day']] = cnt.get(a['day'], 0) + 1
            chk(len(cnt) == 4 and all(v >= 2 for v in cnt.values()), f'{city} · B: el plan automático arma 4 días con lugares {cnt}', cnt)
            ids = {a['id'] for a in st['assign']}
            chk(len(ids) == len(st['assign']), f'{city} · B: ningún lugar se repite en el plan')
            n_wd = len([i for i in ids if i.startswith('wd-')])
            chk(n_wd >= 1 if len(rows) >= 20 else True, f'{city} · B: el plan usa {n_wd} lugares importados de {len(ids)}')
            chk(not errs, f'{city} · B: sin errores de página', errs[:3])
            pg.close()

    # ---------- C. en pantalla de escritorio también ----------
    @sec('C · escritorio')
    def _():
        for city in ('milan', 'salzburgo', 'paris'):
            pg, errs = mk(b, 1280, 800, False)
            setup(pg, city, '2027-03-10', '2027-03-12')
            n_mk = pg.evaluate("document.querySelectorAll('.mk').length")
            chk(n_mk >= 25, f'1280 · C: {city} dibuja {n_mk} marcadores', n_mk)
            rows = filas(city)
            pg.evaluate(f"App.open('wd-{rows[0][0]}')"); pg.wait_for_timeout(700)
            chk(pg.locator('#modal.open').count() == 1, f'1280 · C: {city}: se abre la ficha de «{rows[0][2]}»')
            chk(not errs, f'1280 · C: {city} sin errores de página', errs[:2])
            pg.close()

    print('TIEMPOS de redibujado (ms, máx de 2 filtros):', {k: round(v) for k, v in tiempos.items()})
    b.close()
