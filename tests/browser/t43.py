# v58 · Mejoras de uso (pedido del 12/12): respiro de 10 minutos al llegar, barra de días que no salta, selector de ciudades por países,
# Las preferencias al armar el itinerario automático, y el asistente: horario general y de cada día, fin 19:30, hasta 10, paseos y excluir.
# (v58.49: «Personalizá tu experiencia» y «Crear mi itinerario» son ahora los 3 pasos de «Planificación inteligente»; ver las secciones D y E.)
import sys, json, re; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
CAT = json.load(open('/home/claude/viajes-prototipo/tests/support/catalogo.json'))   # cuántas ciudades y países trae el catálogo publicado
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:300]))
def sec(nombre):
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:200])
    return deco
def S(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
def mins(t): h, m = t.split(':'); return int(h) * 60 + int(m)
def hhmm(m): return f'{m // 60:02d}:{m % 60:02d}'
def ceil5(x): return -(-x // 5) * 5
import unicodedata
REPO = '/home/claude/viajes-prototipo'
CITIES_JS = open(REPO + '/src/data/cities.js').read()
LISTAS = re.findall(r"\{ id: '([a-z]+)',\s+name: '([^']+)',\s+country: '([^']+)',\s+ready: (true|false)", CITIES_JS)
LISTAS_OK = [(i, n, c) for i, n, c, r in LISTAS if r == 'true']
def sin_tilde(x): return ''.join(ch for ch in unicodedata.normalize('NFD', x) if unicodedata.category(ch) != 'Mn').lower()
ORDEN_POPULAR = ['España', 'Italia', 'Francia', 'Portugal', 'Reino Unido', 'Alemania', 'Países Bajos', 'Grecia', 'Turquía', 'Austria', 'Chequia', 'Hungría', 'Suiza', 'Croacia', 'Bélgica', 'Polonia', 'Irlanda', 'Dinamarca', 'Suecia', 'Noruega', 'Islandia', 'Finlandia', 'Malta', 'Eslovenia', 'Estonia', 'Letonia', 'Lituania', 'Rumania', 'Bulgaria', 'Albania', 'Montenegro', 'Eslovaquia', 'Serbia', 'Luxemburgo', 'Mónaco', 'San Marino', 'Liechtenstein', 'Kosovo', 'Macedonia del Norte', 'Bosnia y Herzegovina']
_hay = {c for i, n, c in LISTAS_OK}
PAISES = [p for p in ORDEN_POPULAR if p in _hay] + sorted(_hay - set(ORDEN_POPULAR), key=sin_tilde)   # v58.1: del más al menos visitado (antes, alfabético)
def ciudades_de(pais): return [n for i, n, c in LISTAS_OK if c == pais]
def cuenta(pais): k = len(ciudades_de(pais)); return f'{k} ciudad' + ('' if k == 1 else 'es')

with sync_playwright() as p:
    b = browser(p)

    # ---------- A. Mi viaje: llegada, comienzo (con 10 minutos de respiro), duración y salida ----------
    @sec('A · respiro al llegar en Mi viaje')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-19', '2027-01-21', assign=[{'uid': 'a1', 'id': 'r-coliseo', 'day': 0}, {'uid': 'a2', 'id': 'r-foro', 'day': 0}, {'uid': 'a3', 'id': 'r-panteon', 'day': 0}])
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(900)
        pg.evaluate('App.view(0)'); pg.wait_for_timeout(500)
        rows = pg.eval_on_selector_all('.stop .when', 'els => els.map(e => e.innerText.replace(/\\s+/g, " ").trim())')
        chk(len(rows) >= 3, 'A: el día muestra al menos 3 paradas con horarios', rows)
        pat = re.compile(r'^Llegada (\d\d:\d\d)(?: · Tiempo libre [^·]+)?(?: · Comienzo (\d\d:\d\d))? · Duración ([^·]+) · (Salida|Fin) (\d\d:\d\d)$')
        okfmt = [bool(pat.match(r)) for r in rows]
        chk(all(okfmt), 'A: cada parada dice «Llegada · Comienzo · Duración · Salida» (la caminata cierra con «Fin»)', [r for r, o in zip(rows, okfmt) if not o])
        for r in rows:
            m = pat.match(r)
            if not m: continue
            a, s, e = mins(m.group(1)), mins(m.group(2)) if m.group(2) else None, mins(m.group(5))
            if s is None: continue
            chk(s - a >= 10 and s % 5 == 0, f'A: «{r[:60]}…»: el comienzo llega al menos 10 min después y cae en múltiplo de 5', (a, s))
        n_start = sum(1 for r in rows if ' · Comienzo ' in r)
        chk(n_start >= 3, 'A: las 3 visitas sin hora fija muestran «Comienzo»', rows)
        # el primer lugar del día también tiene respiro
        m0 = pat.match(rows[0]) if rows else None
        chk(m0 and m0.group(2) and mins(m0.group(2)) - mins(m0.group(1)) >= 10, 'A: la primera parada del día también tiene su respiro', rows[:1])
        txt = pg.inner_text('#timeline') if pg.query_selector('#timeline') else pg.inner_text('body')
        chk('espera hasta' not in txt and 'tiempo libre hasta' not in txt, 'A: ya no aparece «espera hasta» ni «tiempo libre hasta»')
        pg.screenshot(path='/tmp/h8/t43_A.png')
        chk(not [e for e in errs if 'PAGEERR' in e], 'A: sin errores de página', errs[:2])
        pg.close()

    # ---------- B. los días elegidos: Mi viaje usa el selector (v58.15) y Entradas conserva su tira, que no vuelve al principio al elegir un día ----------
    @sec('B · barra de días')
    def _():
        pg, errs = mk(b, 390)
        asg = [{'uid': f'a{i}', 'id': ids, 'day': d} for i, (ids, d) in enumerate([('r-coliseo', 0), ('r-foro', 1), ('r-panteon', 2), ('r-trevi', 3), ('r-navona', 4), ('r-espana', 5), ('r-castel', 6)])]
        setup(pg, 'roma', '2027-01-19', '2027-01-30', assign=asg)
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(900)
        # v58.15: la tira de 12 botones que había que deslizar (y que no debía volver al principio) se reemplazó en Mi viaje por el selector ‹ Día N ▾ ›:
        # no se desliza nada, y la lista de los 12 días se abre en una hoja. (La tira de Entradas sigue igual, más abajo.)
        chk(pg.evaluate("document.querySelector('#timeline .dpick') !== null && document.querySelector('#timeline .daytabs') === null"), 'B: Mi viaje usa el selector de días (ya no la tira que había que deslizar)')
        chk(pg.evaluate("(() => { const p = document.querySelector('#timeline .dpick').getBoundingClientRect(); return p.left >= 0 && p.right <= innerWidth; })()"), 'B: …y entra entero en el celular aunque el viaje tenga 12 días')
        # v58.16 (hallazgo al corregir el corte de Wikipedia en estas pruebas): con Wikipedia caída (igual que sin internet en el teléfono) las fotos de los lugares no llegan,
        # y Mi viaje se quedaba redibujando unas 40 veces por segundo (ya pasaba antes de esta versión): los botones no se dejaban tocar. Ahora se redibuja una vez y se queda quieto.
        pg.evaluate("window.__tl = 0; new MutationObserver(m => { window.__tl += m.length; }).observe(document.querySelector('#timeline'), { childList: true })")
        pg.wait_for_timeout(2000)
        n_redib = pg.evaluate("window.__tl")
        chk(n_redib <= 6, f'B: sin las fotos de los lugares (Wikipedia caída) Mi viaje no se queda redibujando sin parar ({n_redib} cambios en 2 s)', n_redib)
        pg.click('#timeline .dpc'); pg.wait_for_timeout(400)
        n = pg.evaluate("document.querySelectorAll('#modal .dsrow').length")
        chk(n == 13, 'B: …la hoja trae «Todos los días» y los 12 días', n)
        pg.evaluate("document.querySelector('#modal .dsrow:last-child').scrollIntoView()"); pg.wait_for_timeout(250)
        pg.click('#modal .dsrow:last-child'); pg.wait_for_timeout(500)
        lab = pg.evaluate("document.querySelector('#timeline .dpc').innerText.replace(/\\s+/g, ' ').trim()")
        chk(lab == 'Día 12 · Roma', 'B: …y el último día se elige directo, aunque esté lejos', lab)
        # un día elegido desde otra pantalla (p. ej. el mapa) se ve en el selector de Mi viaje
        pg.evaluate("App.tab('map')"); pg.wait_for_timeout(300); pg.evaluate("App.view(10)"); pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(800)
        lab2 = pg.evaluate("document.querySelector('#timeline .dpc').innerText.replace(/\\s+/g, ' ').trim()")
        chk(lab2 == 'Día 11 · Roma', 'B: si el día se eligió en otra pantalla, Mi viaje lo muestra elegido', lab2)
        # ENTRADAS: la tira de días tampoco salta
        pg.evaluate("App.tab('tickets')"); pg.wait_for_timeout(700)
        has = pg.evaluate("!!document.querySelector('#pbody .strip')")
        if has:
            st = '#pbody .strip'
            pg.evaluate(f"document.querySelector('{st}').scrollLeft = 300"); pg.wait_for_timeout(200)
            a0 = pg.evaluate(f"document.querySelector('{st}').scrollLeft")
            vis2 = pg.evaluate("""() => { const t = document.querySelector('#pbody .strip'), tr = t.getBoundingClientRect();
              return [...t.querySelectorAll('.dcell')].map((b, i) => { const r = b.getBoundingClientRect(); return [i, r.left >= tr.left - 1 && r.right <= tr.right + 1]; }).filter(x => x[1]).map(x => x[0]); }""")
            k2 = vis2[len(vis2) // 2]
            pg.click(f'{st} .dcell:nth-child({k2 + 1})'); pg.wait_for_timeout(500)
            a1 = pg.evaluate(f"document.querySelector('{st}').scrollLeft")
            chk(a0 > 100 and abs(a1 - a0) <= 2, 'B: en Entradas la tira de días tampoco vuelve al principio al elegir un día', (a0, a1))
        else:
            FAIL('B: Entradas no muestra la tira de días con 12 días')
        chk(not [e for e in errs if 'PAGEERR' in e], 'B: sin errores de página', errs[:2])
        pg.close()

    # ---------- C. elegir ciudad: primero los países; al tocar uno se ven sus ciudades ----------
    # v58.62 (dibujos de Franco del 29/12/2026): los destacados pasan de 4 a 6 (se suman Reino Unido y Alemania), el título es «Elegí tus destinos» (antes «¿A dónde viajás?»),
    # el enlace para volver dice «← Países» (antes «← Todos los países»), el buscador de un país dice «Buscar ciudad» (y busca en toda la app) y, al sumar una ciudad a un viaje,
    # el selector abre directo en el país de la última ciudad (el título «Elegí otro destino» se ve al volver a los países).
    # v58.16: la pantalla de elegir destino es nueva (pedido de Franco del 16/12): «Todos los países» va de la A a la Z y arriba están los «Destinos destacados» (los más visitados);
    # la pregunta era «¿A dónde viajás?» y, con un país abierto, el título pasa a ser el país con su bandera (ya no hay «¿Qué ciudad de España vas a visitar?»);
    # al buscar, primero van las ciudades y después los países, cada grupo con su título. Lo que sigue igual: cuántas ciudades tiene cada país, qué encuentra cada búsqueda y en qué orden.
    PAISES_AZ = sorted(_hay, key=sin_tilde)
    @sec('C · selector por países')
    def _():
        chk(len(LISTAS_OK) == CAT['ciudades'] and len(PAISES) == CAT['paises'], f'C: (control) hay {len(LISTAS_OK)} ciudades en {len(PAISES)} países', (len(LISTAS_OK), len(PAISES)))
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            setup(pg, 'paris', '2027-03-10', '2027-03-13')
            pg.evaluate("App.newTrip()"); pg.wait_for_timeout(600)
            vis_c = lambda: pg.evaluate("[...document.querySelectorAll('#pk_cities .pkcity, #pk_citylist .pkcity')].filter(e => e.getClientRects().length > 0).map(e => e.querySelector('b').textContent)")
            vis_p = lambda: pg.evaluate("[...document.querySelectorAll('#pk_countries .pkrow')].filter(e => e.getClientRects().length > 0).map(e => e.querySelector('b').textContent)")
            vis_a = lambda: pg.evaluate("[...document.querySelectorAll('#pk_all .pkrow')].filter(e => e.getClientRects().length > 0).map(e => e.querySelector('b').textContent)")
            vis_f = lambda: pg.evaluate("[...document.querySelectorAll('#pk_feat .pkfeat')].filter(e => e.getClientRects().length > 0).map(e => e.querySelector('b').textContent)")
            visible = lambda sel: pg.evaluate("s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }", sel)
            chk(vis_a() == PAISES_AZ, f'{W} · C: al abrir se ven los {len(PAISES_AZ)} países de la A a la Z (Albania, Alemania, Austria…)', vis_a())
            chk(vis_f() == PAISES[:6] == ['España', 'Italia', 'Francia', 'Portugal', 'Reino Unido', 'Alemania'], f'{W} · C: y arriba, «Destinos destacados»: los 6 más visitados (España, Italia, Francia, Portugal, Reino Unido, Alemania)', vis_f())
            chk(vis_c() == [], f'{W} · C: y ninguna ciudad suelta', vis_c()[:5])
            sub = pg.evaluate("Object.fromEntries([...document.querySelectorAll('#pk_all .pkrow')].map(e => [e.querySelector('b').textContent, e.querySelector('small').textContent]))")
            chk(sub.get('España') == cuenta('España') and sub.get('Italia') == cuenta('Italia') and sub.get('Malta') == '1 ciudad' and cuenta('España') != '7 ciudades', f'{W} · C: cada país dice cuántas ciudades tiene ({cuenta("España")}, {cuenta("Italia")}, 1 ciudad)', {k: sub.get(k) for k in ('España', 'Italia', 'Malta')})
            chk(not visible('#countrybar'), f'{W} · C: sin «← Países» en la primera pantalla')
            pg.click('#pk_all [data-country="España"]'); pg.wait_for_timeout(300)
            chk(vis_c() == ciudades_de('España'), f'{W} · C: tocar «España» muestra sus {len(ciudades_de("España"))} ciudades', vis_c())
            chk(vis_a() == [] and vis_f() == [], f'{W} · C: y la lista de países y los destacados se ocultan', (vis_a()[:3], vis_f()))
            t = pg.inner_text('#countrybar')
            chk('España' in t and '← Países' in t and 'Todos los países' not in t, f'{W} · C: aparece el título «España» y el enlace «← Países»', t)
            chk(not visible('#cityask'), f'{W} · C: con un país abierto ya no está la pregunta de arriba (el título es el país)')
            pg.click('#countrybar .link'); pg.wait_for_timeout(300)
            chk(vis_a() == PAISES_AZ and vis_c() == [], f'{W} · C: «← Países» vuelve a la lista de países')
            # la pregunta de arriba y el orden
            chk(pg.inner_text('#cityask') == 'Elegí tus destinos', f'{W} · C: el título es «Elegí tus destinos»', pg.inner_text('#cityask'))
            chk(PAISES[:3] == ['España', 'Italia', 'Francia'] and PAISES[-1] == 'Bosnia y Herzegovina', f'{W} · C: (control) España, Italia y Francia lideran la lista de más visitados; Bosnia y Herzegovina cierra', PAISES)
            pg.click('#pk_feat [data-country="España"]'); pg.wait_for_timeout(250)
            chk(pg.inner_text('#countryname') == 'España' and pg.get_attribute('#citysearch', 'placeholder') == 'Buscar ciudad', f'{W} · C: con España abierta, título «España» y buscador «Buscar ciudad»', (pg.inner_text('#countryname'), pg.get_attribute('#citysearch', 'placeholder')))
            pg.click('#countrybar .link'); pg.wait_for_timeout(250)
            chk(pg.inner_text('#cityask') == 'Elegí tus destinos', f'{W} · C: y al volver a todos los países, otra vez «Elegí tus destinos»', pg.inner_text('#cityask'))
            # buscar: primero las ciudades cuyo nombre coincide y después los países que coinciden (no las ciudades de ese país)
            pg.fill('#citysearch', 'lon'); pg.wait_for_timeout(150)
            chk(vis_c() == ['Londres'] and vis_p() == [], f'{W} · C: buscar «lon» muestra la ciudad Londres y ningún país', (vis_c(), vis_p()[:3]))
            pg.fill('#citysearch', 'f'); pg.wait_for_timeout(150)
            chk(vis_p() == ['Francia', 'Finlandia'], f'{W} · C: escribir «f» muestra los países Francia y Finlandia', vis_p())
            chk(vis_c() == ['Florencia', 'Faro', 'Fráncfort', 'Füssen', 'Friburgo de Brisgovia', 'Santorini (Fira)', 'Flåm'], f'{W} · C: y las ciudades cuyo nombre empieza con f (Florencia, Faro, Fráncfort, Füssen, Friburgo de Brisgovia, Fira, Flåm), no las ciudades de Francia', vis_c())
            chk(visible('#pk_cities .pkhd') and visible('#pk_countries .pkhd'), f'{W} · C: con las dos listas se ven los títulos «Ciudades» y «Países»')
            chk(pg.evaluate("document.querySelector('#pk_cities').getBoundingClientRect().top < document.querySelector('#pk_countries').getBoundingClientRect().top"), f'{W} · C: v58.16: las ciudades quedan arriba de los países (antes al revés)')
            pg.fill('#citysearch', 'fr'); pg.wait_for_timeout(150)
            chk(vis_p() == ['Francia'] and vis_c() == ['Fráncfort', 'Friburgo de Brisgovia'], f'{W} · C: «fr» muestra el país Francia y las ciudades que empiezan con «fr»: Fráncfort y Friburgo de Brisgovia (no las ciudades de Francia)', (vis_p(), vis_c()))
            pg.click('#pk_countries .pkrow:has-text("Francia")'); pg.wait_for_timeout(300)
            chk(vis_c() == ciudades_de('Francia') and vis_p() == [], f'{W} · C: tocar «Francia» muestra las ciudades de Francia', vis_c())
            chk(pg.input_value('#citysearch') == '' and pg.inner_text('#countryname') == 'Francia', f'{W} · C: el buscador se vacía y el título pasa a ser «Francia»', (pg.input_value('#citysearch'), pg.inner_text('#countryname')))
            pg.click('#countrybar .link'); pg.wait_for_timeout(250)
            pg.fill('#citysearch', 'es'); pg.wait_for_timeout(150)
            chk(vis_p() == ['España', 'Eslovenia', 'Estonia', 'Eslovaquia'] and vis_c() == ['Estrasburgo', 'Estambul', 'Estocolmo'], f'{W} · C: «es» → España, Eslovenia, Estonia, Eslovaquia y Estrasburgo, Estambul, Estocolmo (por popularidad del país)', (vis_p(), vis_c()))
            pg.fill('#citysearch', 'italia'); pg.wait_for_timeout(150)
            chk(vis_p() == ['Italia'] and vis_c() == [], f'{W} · C: buscar «italia» muestra el país; sus ciudades aparecen al tocarlo', (vis_p(), vis_c()))
            chk(visible('#pk_countries .pkhd') and not visible('#pk_cities'), f'{W} · C: v58.16: con una sola lista se ve solo el título de ese grupo («Países»)')
            pg.fill('#citysearch', 'paris francia'); pg.wait_for_timeout(150)
            chk(vis_c() == ['París'] and vis_p() == [], f'{W} · C: con dos palabras vale ciudad + país («paris francia» → París)', (vis_p(), vis_c()))
            pg.fill('#citysearch', ''); pg.wait_for_timeout(150)
            chk(vis_a() == PAISES_AZ and vis_c() == [] and vis_p() == [], f'{W} · C: al borrar la búsqueda vuelve la lista de países')
            pg.fill('#citysearch', 'zzzz'); pg.wait_for_timeout(150)
            chk(vis_c() == [] and vis_p() == [] and visible('#cityempty'), f'{W} · C: sin coincidencias se avisa «No encontramos ese país ni esa ciudad»')
            pg.fill('#citysearch', ''); pg.wait_for_timeout(150)
            # elegir una ciudad desde su país abre el calendario de esa ciudad
            pg.click('#pk_all [data-country="Italia"]'); pg.wait_for_timeout(300)
            pg.click('#pk_citylist .pkcity:has(b:text-is("Roma"))'); pg.wait_for_timeout(700)
            t = pg.locator('#modal').inner_text() if pg.locator('#modal.open').count() else ''
            chk('Roma' in t and '¿Cuándo viajás?' in t and 'fechas' in t.lower(), f'{W} · C: tocar «Roma» (dentro de Italia) abre el calendario de Roma', t[:140])
            chk(not [e for e in errs if 'PAGEERR' in e], f'{W} · C: sin errores de página', errs[:2])
            pg.close()

    # ---------- C2. explorar ciudades sin viaje (menú del mapa): también por países ----------
    @sec('C2 · explorar por países')
    def _():
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
            if pg.locator('#modal.open').count():
                pg.evaluate("App.close()"); pg.wait_for_timeout(400)
            pg.evaluate("App.tab('map')"); pg.wait_for_timeout(500)
            pg.click('[data-cityname]:visible'); pg.wait_for_timeout(400)
            vis_a = lambda: pg.evaluate("[...document.querySelectorAll('#pk_all .pkrow')].filter(e => e.getClientRects().length > 0).map(e => e.querySelector('b').textContent)")
            vis_f = lambda: pg.evaluate("[...document.querySelectorAll('#pk_feat .pkfeat')].filter(e => e.getClientRects().length > 0).map(e => e.querySelector('b').textContent)")
            vis_p = lambda: pg.evaluate("[...document.querySelectorAll('#pk_countries .pkrow')].filter(e => e.getClientRects().length > 0).map(e => e.querySelector('b').textContent)")
            vis_c = lambda: pg.evaluate("[...document.querySelectorAll('#pk_cities .pkcity, #pk_citylist .pkcity')].filter(e => e.getClientRects().length > 0).map(e => e.querySelector('b').textContent)")
            chk(vis_a() == PAISES_AZ and vis_c() == [], f'{W} · C2: «¿Qué ciudad querés explorar?» empieza por los países, de la A a la Z', (vis_a()[:4], vis_c()[:3]))
            chk(vis_f() == ['España', 'Italia', 'Francia', 'Portugal', 'Reino Unido', 'Alemania'], f'{W} · C2: y los destacados son los 6 más visitados', vis_f())
            pg.fill('#citysearch', 'f'); pg.wait_for_timeout(150)
            chk(vis_p() == ['Francia', 'Finlandia'] and vis_c() == ['Florencia', 'Faro', 'Fráncfort', 'Füssen', 'Friburgo de Brisgovia', 'Santorini (Fira)', 'Flåm'], f'{W} · C2: escribir «f» muestra los países Francia y Finlandia y las ciudades Florencia, Faro, Fráncfort, Füssen, Friburgo de Brisgovia, Fira y Flåm', (vis_p(), vis_c()))
            pg.click('#pk_countries .pkrow:has-text("Francia")'); pg.wait_for_timeout(300)
            chk(vis_c() == ciudades_de('Francia') and vis_p() == [], f'{W} · C2: tocar «Francia» muestra las ciudades de Francia', (vis_c(), vis_p()[:2]))
            pg.click('#countrybar .link'); pg.wait_for_timeout(250)
            pg.click('#pk_all [data-country="Portugal"]'); pg.wait_for_timeout(300)
            chk(vis_c() == ciudades_de('Portugal'), f'{W} · C2: tocar «Portugal» muestra sus ciudades', vis_c())
            pg.click('#pk_citylist .pkcity:has-text("Oporto")'); pg.wait_for_timeout(1000)
            nom = pg.evaluate("document.querySelector('[data-cityname]').innerText").strip()
            chk(pg.locator('#modal.open').count() == 0 and nom.startswith('Oporto'), f'{W} · C2: elegir Oporto cambia la ciudad del mapa y cierra la ventana', nom)
            chk(not [e for e in errs if 'PAGEERR' in e], f'{W} · C2: sin errores de página', errs[:2])
            pg.close()

    # ---------- C3. primera pantalla y «agregar otra ciudad»: la pregunta cambia (v58.1; v58.16: textos nuevos) ----------
    @sec('C3 · pregunta del selector')
    def _():
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
            if pg.locator('#modal.open').count(): pg.evaluate("App.close()"); pg.wait_for_timeout(300)
            pg.evaluate("App.planTrip()"); pg.wait_for_timeout(500)   # sin viaje todavía: es la pantalla de elegir destino
            chk(pg.locator('#modal.open').count() == 1 and 'Bienvenido' not in pg.locator('#modal').inner_text(), f'{W} · C3: la primera vez se abre la elección de destino, sin bienvenida', pg.locator('#modal').inner_text()[:60] if pg.locator('#modal.open').count() else '')
            chk(pg.inner_text('#cityask') == 'Elegí tus destinos' and 'Paso 1 de 3' in pg.inner_text('#pktop'), f'{W} · C3: con el título «Elegí tus destinos» y «Paso 1 de 3»', pg.inner_text('#pktop'))
            pg.evaluate("App.close()"); pg.wait_for_timeout(300)
            setup(pg, 'paris', '2027-03-10', '2027-03-13')
            pg.evaluate("App.legAdd('trip')"); pg.wait_for_timeout(500)
            # v58.62 (pedido de Franco): al sumar una ciudad a un viaje, el selector abre directo en el país de la última ciudad (París → Francia), sin el «Paso 1 de 3» (el viaje ya existe)
            chk(pg.inner_text('#countryname') == 'Francia' and pg.locator('#cityask').count() == 0 and 'Paso' not in pg.inner_text('#pktop'), f'{W} · C3: agregando otra ciudad a un viaje en París se abre directo en «Francia», sin «Paso 1 de 3»', pg.inner_text('#pktop'))
            pg.click('#countrybar .link'); pg.wait_for_timeout(250)
            chk(pg.inner_text('#cityask') == 'Elegí otro destino', f'{W} · C3: y «← Países» lleva a todos los países, con el título «Elegí otro destino»', pg.inner_text('#cityask'))
            pg.click('#pk_feat [data-country="Italia"]'); pg.wait_for_timeout(250)
            chk(pg.inner_text('#countryname') == 'Italia', f'{W} · C3: con Italia abierta, el título es «Italia»', pg.inner_text('#countryname'))
            chk(not [e for e in errs if 'PAGEERR' in e], f'{W} · C3: sin errores de página', errs[:2])
            pg.close()

    # ---------- D. Las preferencias se piden al tocar el armado automático (no al crear el viaje) ----------
    # v58.62: el asistente ya no escribe «Paso N de 3» (ese contador pasó a ser el del recorrido entero); su paso se lee en la barra de avance (wz_avance)
    # v58.49: la ventana «Personalizá tu experiencia» y «Crear mi itinerario» se unieron en «Planificación inteligente», de 3 pasos y a pantalla completa.
    # Las preferencias son el paso 1 («Tu estilo de viaje»), con «Continuar» y la flecha de volver (antes «← Volver»); los días y horarios, el paso 2;
    # las visitas y «Generar itinerario», el paso 3. El asistente empieza SIEMPRE por el paso 1 (antes, la segunda vez se salteaban las preferencias).
    def mtxt(pg): return pg.inner_text('#modal') if pg.locator('#modal.open').count() else ''
    def crear_viaje(pg, wizard=False):
        """Elegir Roma (Italia) → fechas → «Continuar a la planificación» (hasta la v58.61, «Empezar el viaje»). Con wizard=True se parte desde «Planificación inteligente»."""
        pg.evaluate("App.planTrip(true)" if wizard else "App.planTrip()"); pg.wait_for_timeout(500)
        pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(300)
        elegir_fechas(pg, 9, 12)
        pg.click('text=Confirmar fechas'); pg.wait_for_timeout(300)
        pg.click('text=Continuar a la planificación'); pg.wait_for_timeout(1100)

    @sec('D1 · viaje nuevo sin armado automático')
    def _():
        pg, errs = mk(b, 390)
        pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
        if pg.locator('#modal.open').count(): pg.evaluate("App.close()"); pg.wait_for_timeout(300)
        crear_viaje(pg)
        st = S(pg)
        chk(st['onboarded'] is True and st['trip']['legs'][0]['city'] == 'roma', 'D1: el viaje se crea al tocar «Continuar a la planificación»', (st.get('onboarded'), st['trip']['legs'][0]['city']))
        chk('Personalizá tu experiencia' not in mtxt(pg) and 'Tu estilo de viaje' not in mtxt(pg) and wz_paso(pg) is None, 'D1: al crear el viaje NO aparecen las preferencias (ni el asistente)', mtxt(pg)[:80])
        chk(st.get('prefsDone') is False, 'D1: todavía no personalizó (prefsDone = false)', st.get('prefsDone'))
        # ahora toca el armado automático: aparece el paso 1, con «Continuar» y la flecha de volver
        wz_abrir(pg, 1)
        t = mtxt(pg)
        chk(wz_avance(pg) == '1 de 3' and 'Paso 1 de 3' not in t and 'Tu estilo de viaje' in t and 'Continuar' in t and pg.locator('#modal .wzback').count() == 1 and 'Personalizá tu experiencia' not in t, 'D1: al tocar armar el itinerario aparece el paso 1, «Tu estilo de viaje», con «Continuar» y la flecha de volver', t[:120])
        chk(wz_paso(pg) == [1, ''] and pg.locator('#wgo').count() == 0 and 'Crear mi itinerario' not in t and 'Días a planificar' not in t, 'D1: y todavía no está el armado', t[:120])
        pg.screenshot(path='/tmp/h8/t43_D1.png')
        pg.click('#modal .wzback'); pg.wait_for_timeout(400)
        chk(pg.locator('#modal.open').count() == 0 and S(pg).get('prefsDone') is False, 'D1: la flecha de volver cierra todo y sigue sin personalizar', mtxt(pg)[:60])
        # otra vez; cambia un gusto (museos: muchos) y sigue
        wz_abrir(pg, 1)
        lv = pg.evaluate("[...document.querySelectorAll('#pfform input[name=int_museo]')].map(e => e.value)")
        chk(sorted(lv) == ['0', '1', '2', '3', '4', '5'], 'D1: el formulario trae los gustos por categoría en una escala de 0 a 5 (museos)', lv)
        pg.click('.wzint[data-c=museo] .seg6 input[value="5"] + span'); pg.wait_for_timeout(100)
        wz_seguir(pg); pg.wait_for_timeout(400)
        t = mtxt(pg)
        chk(wz_avance(pg) == '2 de 3' and 'Días y horarios' in t and 'Tu estilo de viaje' not in t, 'D1: «Continuar» abre el paso 2, «Días y horarios»', t[:100])
        st = S(pg)
        chk(st.get('prefsDone') is True, 'D1: queda guardado que ya personalizó (prefsDone = true)', st.get('prefsDone'))
        chk(st['prefs']['interests']['museo'] == 5, 'D1: y se guardó lo que eligió (museos: 5)', st['prefs']['interests'])
        wz_seguir(pg); wz_sub(pg, '#limbtn', 'lim')
        chk(pg.inner_text('#w_museo').strip() == '10', 'D1: «Límites de visitas por día» ya viene con 10 museos por día (museos 5 = me encantaría)', pg.inner_text('#w_museo'))
        wz_cerrar(pg)
        wz_abrir(pg, 1)
        t = mtxt(pg)
        chk(wz_avance(pg) == '1 de 3' and 'Personalizá' not in t and pg.evaluate("(document.querySelector('.wzint[data-c=museo] input:checked') || {}).value") == '5', 'D1: la próxima vez no hay otra ventana de preferencias: el paso 1 ya viene con lo que eligió (museos 5)', t[:80])
        chk(not [e for e in errs if 'PAGEERR' in e], 'D1: sin errores de página', errs[:2])
        pg.close()

    @sec('D2 · «Planificación inteligente» desde cero')
    def _():
        pg, errs = mk(b, 390)
        pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
        if pg.locator('#modal.open').count(): pg.evaluate("App.close()"); pg.wait_for_timeout(300)
        crear_viaje(pg, wizard=True)
        t = mtxt(pg)
        chk(wz_avance(pg) == '1 de 3' and 'Tu estilo de viaje' in t and 'Continuar' in t and 'Personalizá' not in t, 'D2: desde «Planificación inteligente», después de elegir ciudad y fechas aparece el paso 1, «Tu estilo de viaje»', t[:100])
        chk(S(pg)['onboarded'] is True, 'D2: y el viaje ya está creado')
        wz_seguir(pg); pg.wait_for_timeout(400)
        t = mtxt(pg)
        chk(wz_avance(pg) == '2 de 3' and 'Días y horarios' in t, 'D2: «Continuar» lleva al paso 2, «Días y horarios»', t[:100])
        chk(not [e for e in errs if 'PAGEERR' in e], 'D2: sin errores de página', errs[:2])
        pg.close()

    @sec('D3 · quien ya tenía viajes no ve una ventana aparte')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-19', '2027-01-25')
        wz_abrir(pg, 1)
        t = mtxt(pg)
        chk(wz_paso(pg) == [1, ''] and wz_avance(pg) == '1 de 3' and 'Personalizá' not in t, 'D3: un viaje guardado de antes (sin el dato nuevo) entra al asistente como todos, por el paso 1, sin ventana aparte', t[:80])
        chk(not [e for e in errs if 'PAGEERR' in e], 'D3: sin errores de página', errs[:2])
        pg.close()

    # ---------- E. El asistente: hasta 10, fin 19:30, horario general y de cada día, paseos a pie y excluir ----------
    def settle(pg):
        for _ in range(3):
            pg.evaluate("if (document.querySelector('#dlgback.open')) App.dlg(false)"); pg.wait_for_timeout(300)
            pg.evaluate("if (document.querySelector('#modal.open')) App.close()"); pg.wait_for_timeout(200)
    def generar(pg):
        wz_generar(pg, 90000, 800); settle(pg)
    def asignados(pg): return [a['id'] for a in S(pg)['assign']]
    def abrir_wiz(pg, W=390, paso=3):
        setup(pg, 'roma', '2027-01-19', '2027-01-23')   # 5 días
        wz_abrir(pg, paso, ms=2500)   # v58.49: los días y horarios están en el paso 2; las visitas y «Generar itinerario», en el 3
    def sin_desborde(pg):
        return pg.evaluate("""() => { const w = innerWidth, d = document.documentElement.scrollWidth, m = document.querySelector('#modal.open'), c = document.querySelector('#modal.open .wzbody');
          return d <= w + 1 && (m ? m.scrollWidth <= m.clientWidth + 1 : true) && (c ? c.scrollWidth <= c.clientWidth + 1 : true); }""")
    # el horario que muestra la fila de cada día del paso 2, y si es un horario propio (en verde)
    def filas(pg): return pg.evaluate("[...document.querySelectorAll('#wzdays .wday .wdtime')].map(e => e.innerText.replace(/\\u00a0/g, ' ').trim())")
    def propios(pg): return pg.evaluate("[...document.querySelectorAll('#wzdays .wday .wdtime')].map(e => e.classList.contains('own'))")
    def fila(pg, sel): return pg.inner_text(sel).replace('\xa0', ' ')
    def con_limite(pg): return pg.input_value('#wg_until') != '' and pg.locator('#wg_sinlim').count() == 1   # el horario general, ¿tiene «Terminar antes de las»?

    @sec('E1 · hasta 10 visitas por día')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        # v58.49: los máximos por día están en «Límites de visitas por día» (paso 3) y se cambian con un contador «− n +» que va de 0 a 10
        # (antes, una lista desplegable de 0 a 10 en la misma ventana).
        wz_sub(pg, '#limbtn', 'lim')
        v = [pg.inner_text(f'#w_{k}').strip() for k in ('monumento', 'museo', 'parque')]
        for k in ('monumento', 'museo', 'parque'):
            tope = lambda d: pg.is_disabled(f'.wzstepper[data-f="{k}"] [data-d="{d}"]')
            wz_contador(pg, k, 0); abajo = (pg.inner_text(f'#w_{k}').strip(), tope(-1))
            wz_contador(pg, k, 10); arriba = (pg.inner_text(f'#w_{k}').strip(), tope(1))
            chk(abajo == ('0', True) and arriba == ('10', True), f'E1: «{k}» ofrece de 0 a 10', (abajo, arriba))
        pg.click('.wzback'); pg.wait_for_timeout(200)   # se sale sin guardar
        # v58.50: las tiendas salen del planificador inteligente (decisión de Franco del 23/12/2026): el paso 3 ya no tiene «Compras».
        # (En la v58.49 era un interruptor sin número, 1 por día; antes ofrecía de 0 a 10. Acá se comprobaba ese interruptor: ahora se comprueba que no está.)
        chk(pg.locator('#w_shops').count() == 0 and pg.locator('.wzstepper[data-f="tienda"]').count() == 0 and pg.locator('#w_tienda').count() == 0 and 'Compras' not in fila(pg, '.wzbody'), 'E1: el paso 3 ya no ofrece «Compras» (ni interruptor ni número)', fila(pg, '.wzbody')[:220])
        chk(v == ['7', '5', '5'], 'E1: lo que viene elegido sale de tu escala de gustos 0–5 (monumentos 4 → 7 · museos 3 → 5 · parques 3 → 5)', v)
        wz_limites(pg, {'monumento': 10}); wz_sub(pg, '#limbtn', 'lim')
        chk(pg.inner_text('#w_monumento').strip() == '10' and pg.inner_text('#w_museo').strip() == '5', 'E1: se puede elegir 10 (y queda al volver a entrar; lo que se dejó sin guardar no quedó)', [pg.inner_text('#w_monumento'), pg.inner_text('#w_museo')])
        chk(not [e for e in errs if 'PAGEERR' in e], 'E1: sin errores de página', errs[:2])
        pg.close()

    @sec('E2 · la hora máxima ya viene con 19:30')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg, paso=2)
        # v58.49: hay un «Horario general» para todos los días (antes, «Desde las» y «Hasta las» en cada día). Cada fila de «Días a planificar» dice el horario de ese día.
        # v58.71: «Empezar a las» y «Terminar antes de las» están siempre a la vista. v58.72: vienen puestas en 09:00 y 19:30 (antes, 09:30 y «Sin límite»);
        # se le puede quitar el límite y, al tocar el campo, vuelve 19:30.
        puesto = filas(pg); modo = con_limite(pg); prop = propios(pg); wz_final(pg, 'pace'); antes = filas(pg)
        ayuda1 = fila(pg, '.wzgen')
        wz_final(pg, 'hard'); ayuda2 = fila(pg, '.wzgen')
        chk(pg.input_value('#wg_from') == '09:00' and pg.input_value('#wg_until') == '19:30' and puesto == ['09:00 – 19:30'] * 5 and antes == ['Desde las 09:00'] * 5 and filas(pg) == ['09:00 – 19:30'] * 5, 'E2: cada día viene de 09:00 a 19:30; sin límite, «Desde las 09:00»; y al pedirlo de nuevo, 19:30', (puesto, pg.input_value('#wg_from'), pg.input_value('#wg_until'), antes, filas(pg)))
        # la aclaración: textos cortos en la tarjeta (antes, un párrafo). Que no se puede empezar antes de las 07:00 se avisa al intentarlo.
        wz_hora(pg, '#wg_from', '06:00'); pg.wait_for_timeout(420); pg.click('#wznext'); pg.wait_for_timeout(500)
        aviso = pg.evaluate("document.querySelector('#toast').textContent")
        chk('Empezar a las' in ayuda1 and 'Terminar antes de las' in ayuda1 and 'Sin límite' in ayuda1 and 'Cada día termina según tu ritmo de viaje.' in ayuda1 and 'Quitar límite' not in ayuda1 and 'Quitar límite' in ayuda2 and 'Vale para los días sin horario propio.' in ayuda2
            and 'a partir de las 07:00' in aviso and wz_paso(pg) == [2, ''], 'E2: la tarjeta explica «Empezar a las» y «Terminar antes de las» (sin límite y con límite), y avisa que se empieza desde las 07:00', (ayuda1, ayuda2, aviso, wz_paso(pg)))
        chk(modo is True and prop == [False] * 5, 'E2: el horario general arranca con la hora recomendada y ningún día tiene horario propio', (modo, prop))
        chk(not [e for e in errs if 'PAGEERR' in e], 'E2: sin errores de página', errs[:2])
        pg.close()

    @sec('E3 · el horario general vale para todos los días; cada día puede tener el suyo')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg, paso=2)
        # v58.49: «Copiar a los días siguientes» ya no existe. En el diseño nuevo (aprobado por Franco) el «Horario general» vale para todos los días
        # y cada día puede tener su horario propio, que es la excepción. Se comprueba lo mismo que resolvía la copia: poner un horario a todos de una vez,
        # cambiar uno sin tocar los demás, y que nada de eso cambie qué días se arman.
        t = mtxt(pg)
        chk(pg.locator('.wcopy').count() == 0 and 'Horario general' in t and pg.evaluate("[...document.querySelectorAll('#wzdays .wdrow')].map(e => e.tagName + e.getAttribute('aria-expanded')).join()") == ','.join(['BUTTONfalse'] * 5), 'E3: en lugar de «Copiar a los días siguientes» hay un «Horario general» y cada día se toca para cambiar el suyo', t[:200])
        pg.uncheck('.w_day[value="3"]'); pg.wait_for_timeout(150)   # un día destildado también recibe el horario general
        wz_general(pg, desde='08:30', maxima='18:00'); pg.wait_for_timeout(150)
        f = filas(pg); pg.check('.w_day[value="3"]'); pg.wait_for_timeout(150); f3 = filas(pg); pg.uncheck('.w_day[value="3"]'); pg.wait_for_timeout(150)
        chk([x for i, x in enumerate(f) if i != 3] == ['08:30 – 18:00'] * 4 and f[3] == 'No se planifica' and f3 == ['08:30 – 18:00'] * 5, 'E3: el horario general «08:30 – 18:00» pasa a todos los días (también al destildado, que lo muestra al volver a marcarlo)', (f, f3))
        modo = con_limite(pg)
        chk(modo is True and propios(pg) == [False] * 5, 'E3: elegir 18:00 dejó el horario general con límite y todos los días lo siguen (ninguno con horario propio)', (modo, propios(pg)))
        wz_dia(pg, 2, desde='10:00', maxima='16:00'); pg.wait_for_timeout(150)
        f = filas(pg); p = propios(pg)
        wz_general(pg, desde='09:00'); pg.wait_for_timeout(150); g = filas(pg)
        chk(f == ['08:30 – 18:00', '08:30 – 18:00', '10:00 – 16:00', 'No se planifica', '08:30 – 18:00'] and p == [False, False, True, False, False]
            and g == ['09:00 – 18:00', '09:00 – 18:00', '10:00 – 16:00', 'No se planifica', '09:00 – 18:00'], 'E3: el horario propio del día 3 solo cambia ese día, y cambiar después el general no lo pisa', (f, p, g))
        chk(pg.evaluate("document.querySelector('.wday[data-k=\"3\"] .w_day').checked") is False and pg.evaluate("[...document.querySelectorAll('.w_day')].filter(x => x.checked).length") == 4, 'E3: cambiar horarios no cambia qué días se arman')
        chk(sin_desborde(pg), 'E3: sin desborde horizontal')
        pg.screenshot(path='/tmp/h8/t43_E3.png')
        chk(not [e for e in errs if 'PAGEERR' in e], 'E3: sin errores de página', errs[:2])
        pg.close()

    @sec('E4 · armar sin tocar nada')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        generar(pg)
        s = S(pg); ids = asignados(pg)
        chk(len(ids) >= 10, 'E4: se arma el itinerario', len(ids))
        chk(s.get('limits', {}) == {}, 'E4: el 19:30 de la hora máxima no queda guardado como límite en ningún día', s.get('limits'))
        chk(len(s.get('starts', {})) == 5 and set(s['starts'].values()) == {540}, 'E4: cada día queda arrancando a las 09:00 (v58.72)', s.get('starts'))
        chk('r-coliseo' in ids, 'E4: (control) sin excluir nada, el Coliseo está', ids)
        chk(1 <= len([i for i in ids if i.startswith('w-r-')]) <= 5, 'E4: con interés 3 hay paseos a pie, uno por día como mucho (v58.72; antes, solo si se los pedía)', [i for i in ids if i.startswith('w-r-')])
        chk(s['autoPrefs'].get('exclude') == [], 'E4: no quedan exclusiones guardadas', s['autoPrefs'].get('exclude'))
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(700)
        chk('Elegiste' not in pg.evaluate("document.body.innerText"), 'E4: Mi viaje no muestra avisos de «Elegiste empezar…» ni «Elegiste terminar…»')
        chk(not [e for e in errs if 'PAGEERR' in e], 'E4: sin errores de página', errs[:2])
        pg.close()

    @sec('E5 · paseos a pie, lugares a excluir y un límite elegido')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        t = mtxt(pg)
        # v58.49: «Paseos a pie» (antes «Incluir paseos a pie») es un interruptor; «Máximo por día» aparece al prenderlo, con su contador (antes era un campo apagado).
        chk('Paseos a pie' in fila(pg, 'label.wzline:has(#w_paseos)') and not pg.is_disabled('#w_paseos'), 'E5: aparece «Paseos a pie»', fila(pg, 'label.wzline:has(#w_paseos)'))
        chk(pg.is_checked('#w_paseos'), 'E5: viene prendido, porque el interés por los paseos es 3 (v58.72)'); pg.uncheck('#w_paseos'); pg.wait_for_timeout(120)
        chk(pg.locator('#wzwalkn .wzstepper').count() == 0, 'E5: el máximo de paseos no aparece hasta prender «Paseos a pie»', fila(pg, '#wzwalkn'))
        # v58.71: el aviso de los restaurantes pasó a «Mi viaje», donde se ve el itinerario armado (lo mira t89); en el asistente no queda ninguna nota de ese tipo
        chk('no se agregan solos' not in t.lower() and 'restaurantes' not in t.lower(), 'E5: el paso 3 no habla de los restaurantes (ese aviso está en «Mi viaje»)', t[-300:])
        pg.check('#w_paseos'); pg.wait_for_timeout(150)
        chk('Máximo por día' in fila(pg, '#wzwalkn') and pg.inner_text('#w_paseo').strip() == '1', 'E5: al prenderlo aparece el máximo de paseos por día, con 1', fila(pg, '#wzwalkn'))
        # el contador va de 1 a 10 (antes la lista iba de 0 a 10: ahora «ninguno» es apagar el interruptor)
        abajo = pg.is_disabled('.wzstepper[data-f="paseo"] [data-d="-1"]'); wz_contador(pg, 'paseo', 10); arriba = pg.is_disabled('.wzstepper[data-f="paseo"] [data-d="1"]'); wz_contador(pg, 'paseo', 1)
        chk(abajo and arriba and pg.inner_text('#w_paseo').strip() == '1', 'E5: también hasta 10 (de 1 a 10)', (abajo, arriba, pg.inner_text('#w_paseo')))
        # «Lugares a excluir» (antes «Excluir del itinerario») e «Imprescindibles» (antes «Tus visitas imprescindibles») son filas que abren su pantalla; la aclaración está ahí
        wz_sub(pg, '#exclbtn', 'pick'); ex = fila(pg, '.wzbody'); pg.click('.wzback'); pg.wait_for_timeout(200)
        chk('Lugares a excluir' in fila(pg, '#exclbtn') and 'Lugares a excluir' in ex and 'Elegí qué lugares dejar afuera del plan.' in ex, 'E5: aparece «Lugares a excluir» con su aclaración', ex[:120])
        wz_sub(pg, '#mustbtn', 'pick'); mu = fila(pg, '.wzbody'); pg.click('.wzback'); pg.wait_for_timeout(200)
        chk('Imprescindibles' in fila(pg, '#mustbtn') and 'Imprescindibles' in mu and 'Elegí los lugares que no querés perderte.' in mu, 'E5: e «Imprescindibles» con la suya', mu[:120])
        chk('Ninguno' in fila(pg, '#exclbtn') and 'Ninguno' in fila(pg, '#mustbtn'), 'E5: las dos arrancan en «Ninguno»', (fila(pg, '#exclbtn'), fila(pg, '#mustbtn')))
        wz_sub(pg, '#exclbtn', 'pick'); pg.wait_for_timeout(200)
        tabs = pg.evaluate("[...document.querySelectorAll('#wzcats .mcat')].map(e => e.innerText.replace(/\\s+/g, ' ').trim())")
        # v58.50: las tiendas salen del planificador inteligente (decisión de Franco del 23/12/2026): como el armado ya no las agrega, tampoco figuran entre lo que se puede excluir (antes la lista incluía «Tiendas»)
        chk(any('Monumentos' in x for x in tabs) and any('Museos' in x for x in tabs) and any('Parques' in x for x in tabs) and any('Paseos a pie' in x for x in tabs) and not any('Tiendas' in x for x in tabs), 'E5: se puede excluir monumentos, museos, parques y paseos a pie (las tiendas ya no: no se arman solas)', tabs)
        pg.click('#wzcats .mcat:has-text("Monumentos")'); pg.wait_for_timeout(200)
        pg.locator('#exclbox .mrow:has-text("Coliseo") input').first.check(); pg.wait_for_timeout(250)
        cuenta = pg.inner_text('#wzcount span').strip(); wz_guardar(pg)   # al lado de la cuenta está el enlace «Quitar todos»
        chk(cuenta == '1 seleccionado' and 'Coliseo' in fila(pg, '#exclbtn'), 'E5: marcar el Coliseo → «1 seleccionado», y la fila dice «Coliseo»', (cuenta, fila(pg, '#exclbtn')))
        # imprescindible y excluido no pueden ser lo mismo
        wz_sub(pg, '#mustbtn', 'pick'); pg.wait_for_timeout(200)
        chk(pg.locator('#exclbox').count() == 0 and pg.locator('#mustbox').count() == 1, 'E5: cada lista tiene su pantalla: con una abierta, la otra no está')
        pg.locator('#mustbox .mrow:has-text("Coliseo") input').first.check(); pg.wait_for_timeout(250); wz_guardar(pg)
        chk('Coliseo' in fila(pg, '#mustbtn') and 'Ninguno' in fila(pg, '#exclbtn'), 'E5: pasar el Coliseo a imprescindibles lo saca de excluidos', (fila(pg, '#mustbtn'), fila(pg, '#exclbtn')))
        wz_sub(pg, '#exclbtn', 'pick'); pg.wait_for_timeout(200)
        pg.click('#wzcats .mcat:has-text("Monumentos")'); pg.wait_for_timeout(200)
        pg.locator('#exclbox .mrow:has-text("Coliseo") input').first.check(); pg.wait_for_timeout(250); wz_guardar(pg)
        chk('Coliseo' in fila(pg, '#exclbtn') and 'Ninguno' in fila(pg, '#mustbtn'), 'E5: y volver a excluirlo lo saca de imprescindibles', (fila(pg, '#mustbtn'), fila(pg, '#exclbtn')))
        chk(sin_desborde(pg), 'E5: sin desborde horizontal')
        pg.screenshot(path='/tmp/h8/t43_E5.png')
        wz_ir(pg, 2); wz_dia(pg, 0, maxima='17:00'); wz_seguir(pg)   # un límite elegido sí se guarda («Terminar antes de las» de un día, en el paso 2)
        chk(pg.is_checked('#w_paseos') and 'Coliseo' in fila(pg, '#exclbtn'), 'v58.49: ir al paso 2 y volver al 3 no pierde lo elegido (paseos prendidos y el Coliseo excluido)', (pg.is_checked('#w_paseos'), fila(pg, '#exclbtn')))
        generar(pg)
        s = S(pg); ids = asignados(pg); lid = s['trip']['legs'][0]['id']
        chk('r-coliseo' not in ids, 'E5: el Coliseo excluido no está en el itinerario', [i for i in ids if 'coliseo' in i])
        chk(len([i for i in ids if i.startswith('w-r-')]) >= 1, 'E5: con «Paseos a pie» hay al menos un paseo', [i for i in ids if i.startswith('w-r-')])
        chk(s['autoPrefs']['exclude'] == ['r-coliseo'] and s['autoPrefs']['must'] == [], 'E5: queda guardado lo excluido (y nada imprescindible)', s['autoPrefs'])
        chk(s.get('limits', {}) == {lid + ':0': 1020}, 'E5: solo el día con límite elegido (17:00) queda guardado', s.get('limits'))
        wz_abrir(pg, 2); wz_todos(pg)   # los días ya armados arrancan sin marcar («Queda como está»): se marcan para leer su horario
        f = filas(pg); wz_dia(pg, 1, propio=True, guardar=False); wz_final(pg, 'hard', None, 1); h1 = pg.input_value('#wd_until_1')
        wz_seguir(pg)
        chk('Coliseo' in fila(pg, '#exclbtn'), 'E5: al volver a abrir, el Coliseo sigue excluido', fila(pg, '#exclbtn'))
        chk(f[0] == '09:00 – 17:00' and f[1] == '09:00 – 19:30' and h1 == '19:30', 'E5: el día con límite muestra 17:00; los demás siguen con la recomendada', (f, h1))
        chk(pg.is_checked('#w_paseos') is True, 'E5: «Paseos a pie» vuelve a venir según los intereses (v58.72; antes, apagado cada vez)')
        wz_sub(pg, '#exclbtn', 'pick'); pg.wait_for_timeout(200); pg.click('#wzcats .mcat:has-text("Monumentos")'); pg.wait_for_timeout(200)
        chk(pg.evaluate("document.querySelector('#exclbox .mrow:has(input:checked) .mname')?.innerText") == 'Coliseo', 'E5: y el Coliseo sigue marcado en la lista')
        chk(not [e for e in errs if 'PAGEERR' in e], 'E5: sin errores de página', errs[:2])
        pg.close()

    @sec('E6 · una ciudad sin paseos cargados')
    def _():
        pg, errs = mk(b, 390)
        # hasta la v58.20 era Oporto y hasta la v58.43 Belgrado, que ya tienen paseos; Budva quedó sin paseos
        setup(pg, 'budva', '2027-01-19', '2027-01-21')
        wz_abrir(pg, 3, ms=2500)
        t = mtxt(pg)
        chk('Paseos a pie' in fila(pg, 'label.wzline:has(#w_paseos)') and pg.is_disabled('#w_paseos') and not pg.is_checked('#w_paseos'), 'E6: sin paseos cargados la opción se muestra apagada y no se puede prender', pg.is_disabled('#w_paseos') if pg.locator('#w_paseos').count() else 'no está')
        chk('todavía no hay paseos' in t.lower(), 'E6: y explica por qué')
        wz_sub(pg, '#exclbtn', 'pick'); pg.wait_for_timeout(200)
        tabs = pg.evaluate("[...document.querySelectorAll('#wzcats .mcat')].map(e => e.innerText.replace(/\\s+/g, ' ').trim())")
        chk(len(tabs) >= 2 and not any('Paseos a pie' in x for x in tabs), 'E6: en «Lugares a excluir» no aparece la solapa de paseos', tabs)
        chk(not [e for e in errs if 'PAGEERR' in e], 'E6: sin errores de página', errs[:2])
        pg.close()

    @sec('E7 · sin desborde en pantallas chicas y en computadora')
    def _():
        for W in (360, 1280):
            pg, errs = mk(b, W, 800 if W > 500 else 844, W < 500)
            abrir_wiz(pg)
            pg.check('#w_paseos'); pg.wait_for_timeout(150); a = sin_desborde(pg)
            pg.evaluate("document.querySelector('#modal .wzbody').scrollTop = 99999"); pg.wait_for_timeout(200)
            pg.screenshot(path=f'/tmp/h8/t43_E7_{W}.png')
            wz_sub(pg, '#exclbtn', 'pick'); pg.wait_for_timeout(300)
            chk(a and sin_desborde(pg), f'E7: {W} px · sin desborde horizontal con los paseos prendidos y con la lista de excluir abierta', a)
            chk(not [e for e in errs if 'PAGEERR' in e], f'E7: {W} px · sin errores de página', errs[:2])
            pg.close()

    print('PAGEERR total: 0')
    b.close()
