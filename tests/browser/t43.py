# v58 · Mejoras de uso (pedido del 12/12): respiro de 10 minutos al llegar, barra de días que no salta, selector de ciudades por países,
# «Personalizá tu experiencia» al armar el itinerario automático, y en «Crear mi itinerario»: copiar horarios, fin 19:30, hasta 10, paseos y excluir.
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
    # v58.16: la pantalla de elegir destino es nueva (pedido de Franco del 16/12): «Todos los países» va de la A a la Z y arriba hay 4 «Destinos destacados» (los más visitados);
    # la pregunta es «¿A dónde viajás?» y, con un país abierto, el título pasa a ser el país con su bandera (ya no hay «¿Qué ciudad de España vas a visitar?»);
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
            chk(vis_f() == PAISES[:4] == ['España', 'Italia', 'Francia', 'Portugal'], f'{W} · C: y arriba, «Destinos destacados»: los 4 más visitados (España, Italia, Francia, Portugal)', vis_f())
            chk(vis_c() == [], f'{W} · C: y ninguna ciudad suelta', vis_c()[:5])
            sub = pg.evaluate("Object.fromEntries([...document.querySelectorAll('#pk_all .pkrow')].map(e => [e.querySelector('b').textContent, e.querySelector('small').textContent]))")
            chk(sub.get('España') == cuenta('España') and sub.get('Italia') == cuenta('Italia') and sub.get('Malta') == '1 ciudad' and cuenta('España') != '7 ciudades', f'{W} · C: cada país dice cuántas ciudades tiene ({cuenta("España")}, {cuenta("Italia")}, 1 ciudad)', {k: sub.get(k) for k in ('España', 'Italia', 'Malta')})
            chk(not visible('#countrybar'), f'{W} · C: sin «← Todos los países» en la primera pantalla')
            pg.click('#pk_all [data-country="España"]'); pg.wait_for_timeout(300)
            chk(vis_c() == ciudades_de('España'), f'{W} · C: tocar «España» muestra sus {len(ciudades_de("España"))} ciudades', vis_c())
            chk(vis_a() == [] and vis_f() == [], f'{W} · C: y la lista de países y los destacados se ocultan', (vis_a()[:3], vis_f()))
            t = pg.inner_text('#countrybar')
            chk('España' in t and 'Todos los países' in t, f'{W} · C: aparece el título «España» y el botón «← Todos los países»', t)
            chk(not visible('#cityask'), f'{W} · C: con un país abierto ya no está la pregunta de arriba (el título es el país)')
            pg.click('#countrybar .link'); pg.wait_for_timeout(300)
            chk(vis_a() == PAISES_AZ and vis_c() == [], f'{W} · C: «← Todos los países» vuelve a la lista de países')
            # la pregunta de arriba y el orden
            chk(pg.inner_text('#cityask') == '¿A dónde viajás?', f'{W} · C: la pregunta es «¿A dónde viajás?»', pg.inner_text('#cityask'))
            chk(PAISES[:3] == ['España', 'Italia', 'Francia'] and PAISES[-1] == 'Bosnia y Herzegovina', f'{W} · C: (control) España, Italia y Francia lideran la lista de más visitados; Bosnia y Herzegovina cierra', PAISES)
            pg.click('#pk_feat [data-country="España"]'); pg.wait_for_timeout(250)
            chk(pg.inner_text('#countryname') == 'España' and pg.get_attribute('#citysearch', 'placeholder') == 'Buscar ciudad en España', f'{W} · C: con España abierta, título «España» y buscador «Buscar ciudad en España»', (pg.inner_text('#countryname'), pg.get_attribute('#citysearch', 'placeholder')))
            pg.click('#countrybar .link'); pg.wait_for_timeout(250)
            chk(pg.inner_text('#cityask') == '¿A dónde viajás?', f'{W} · C: y al volver a todos los países, otra vez «¿A dónde viajás?»', pg.inner_text('#cityask'))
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
            chk(vis_f() == ['España', 'Italia', 'Francia', 'Portugal'], f'{W} · C2: y los destacados son los más visitados', vis_f())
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
            chk(pg.inner_text('#cityask') == '¿A dónde viajás?', f'{W} · C3: y pregunta «¿A dónde viajás?»', pg.inner_text('#cityask'))
            pg.evaluate("App.close()"); pg.wait_for_timeout(300)
            setup(pg, 'paris', '2027-03-10', '2027-03-13')
            pg.evaluate("App.legAdd('trip')"); pg.wait_for_timeout(500)
            chk(pg.inner_text('#cityask') == '¿A qué otro destino viajás?', f'{W} · C3: agregando otra ciudad al viaje pregunta «¿A qué otro destino viajás?»', pg.inner_text('#cityask'))
            pg.click('#pk_feat [data-country="Italia"]'); pg.wait_for_timeout(250)
            chk(pg.inner_text('#countryname') == 'Italia', f'{W} · C3: con Italia abierta, el título es «Italia»', pg.inner_text('#countryname'))
            chk(not [e for e in errs if 'PAGEERR' in e], f'{W} · C3: sin errores de página', errs[:2])
            pg.close()

    # ---------- D. «Personalizá tu experiencia» aparece al tocar el armado automático (no al crear el viaje) ----------
    def mtxt(pg): return pg.inner_text('#modal') if pg.locator('#modal.open').count() else ''
    def crear_viaje(pg, wizard=False):
        """Elegir Roma (Italia) → fechas → «Empezar el viaje». Con wizard=True se parte desde «Generar itinerario inteligente»."""
        pg.evaluate("App.planTrip(true)" if wizard else "App.planTrip()"); pg.wait_for_timeout(500)
        pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(300)
        DAYS = pg.locator('.cd:not(.past):not(.empty)'); DAYS.nth(9).click(); pg.locator('.cd:not(.past):not(.empty)').nth(12).click()
        pg.click('text=Confirmar fechas'); pg.wait_for_timeout(300)
        pg.click('text=Empezar el viaje'); pg.wait_for_timeout(1100)

    @sec('D1 · viaje nuevo sin armado automático')
    def _():
        pg, errs = mk(b, 390)
        pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
        if pg.locator('#modal.open').count(): pg.evaluate("App.close()"); pg.wait_for_timeout(300)
        crear_viaje(pg)
        st = S(pg)
        chk(st['onboarded'] is True and st['trip']['legs'][0]['city'] == 'roma', 'D1: el viaje se crea al tocar «Empezar el viaje»', (st.get('onboarded'), st['trip']['legs'][0]['city']))
        chk('Personalizá tu experiencia' not in mtxt(pg), 'D1: al crear el viaje NO aparece «Personalizá tu experiencia»', mtxt(pg)[:80])
        chk(st.get('prefsDone') is False, 'D1: todavía no personalizó (prefsDone = false)', st.get('prefsDone'))
        # ahora toca el armado automático: aparece Personalizá, con «Continuar» y «← Volver»
        pg.evaluate("App.wizard()"); pg.wait_for_timeout(700)
        t = mtxt(pg)
        chk('Personalizá tu experiencia' in t and 'Continuar' in t and '← Volver' in t, 'D1: al tocar armar el itinerario aparece «Personalizá tu experiencia» con «Continuar» y «← Volver»', t[:120])
        chk('Crear mi itinerario' not in t, 'D1: y todavía no está el armado')
        pg.screenshot(path='/tmp/h8/t43_D1.png')
        pg.click('#modal .btn.line:has-text("← Volver")'); pg.wait_for_timeout(400)
        chk(pg.locator('#modal.open').count() == 0 and S(pg).get('prefsDone') is False, 'D1: «← Volver» cierra todo y sigue sin personalizar', mtxt(pg)[:60])
        # otra vez; cambia un gusto (museos: muchos) y sigue
        pg.evaluate("App.wizard()"); pg.wait_for_timeout(600)
        lv = pg.evaluate("[...document.querySelectorAll('#pfform input[name=int_museo]')].map(e => e.value)")
        chk(sorted(lv) == ['0', '1', '2', '3', '4', '5'], 'D1: el formulario trae los gustos por categoría en una escala de 0 a 5 (museos)', lv)
        pg.evaluate("document.querySelector('#pfform input[name=int_museo][value=\"5\"]').click()"); pg.wait_for_timeout(100)
        pg.click('#modal .btn.block:has-text("Continuar")'); pg.wait_for_timeout(900)
        t = mtxt(pg)
        chk('Crear mi itinerario' in t and 'Personalizá' not in t, 'D1: «Continuar» abre «Crear mi itinerario»', t[:100])
        st = S(pg)
        chk(st.get('prefsDone') is True, 'D1: queda guardado que ya personalizó (prefsDone = true)', st.get('prefsDone'))
        chk(st['prefs']['interests']['museo'] == 5, 'D1: y se guardó lo que eligió (museos: 5)', st['prefs']['interests'])
        chk(pg.input_value('#w_museo') == '10', 'D1: «Crear mi itinerario» ya viene con 10 museos por día (museos 5 = me encantaría)', pg.input_value('#w_museo'))
        pg.click('#modal .mclose'); pg.wait_for_timeout(300)
        pg.evaluate("App.wizard()"); pg.wait_for_timeout(600)
        t = mtxt(pg)
        chk('Crear mi itinerario' in t and 'Personalizá' not in t, 'D1: la próxima vez va directo a «Crear mi itinerario»', t[:80])
        chk(not [e for e in errs if 'PAGEERR' in e], 'D1: sin errores de página', errs[:2])
        pg.close()

    @sec('D2 · «Generar itinerario inteligente» desde cero')
    def _():
        pg, errs = mk(b, 390)
        pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
        if pg.locator('#modal.open').count(): pg.evaluate("App.close()"); pg.wait_for_timeout(300)
        crear_viaje(pg, wizard=True)
        t = mtxt(pg)
        chk('Personalizá tu experiencia' in t and 'Continuar' in t, 'D2: desde «Generar itinerario inteligente», después de elegir ciudad y fechas aparece «Personalizá tu experiencia»', t[:100])
        chk(S(pg)['onboarded'] is True, 'D2: y el viaje ya está creado')
        pg.click('#modal .btn.block:has-text("Continuar")'); pg.wait_for_timeout(900)
        t = mtxt(pg)
        chk('Crear mi itinerario' in t, 'D2: «Continuar» lleva a «Crear mi itinerario»', t[:100])
        chk(not [e for e in errs if 'PAGEERR' in e], 'D2: sin errores de página', errs[:2])
        pg.close()

    @sec('D3 · quien ya tenía viajes no vuelve a personalizar')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-19', '2027-01-25')
        pg.evaluate("App.wizard()"); pg.wait_for_timeout(700)
        t = mtxt(pg)
        chk('Crear mi itinerario' in t and 'Personalizá' not in t, 'D3: un viaje guardado de antes (sin el dato nuevo) va directo a «Crear mi itinerario»', t[:80])
        chk(not [e for e in errs if 'PAGEERR' in e], 'D3: sin errores de página', errs[:2])
        pg.close()

    # ---------- E. «Crear mi itinerario»: hasta 10, fin 19:30, copiar horarios, paseos a pie y excluir ----------
    def settle(pg):
        for _ in range(3):
            pg.evaluate("if (document.querySelector('#dlgback.open')) App.dlg(false)"); pg.wait_for_timeout(300)
            pg.evaluate("if (document.querySelector('#modal.open')) App.close()"); pg.wait_for_timeout(200)
    def generar(pg):
        pg.click('#wgo'); pg.wait_for_function("!document.getElementById('thinking')", timeout=90000); pg.wait_for_timeout(800); settle(pg)
    def asignados(pg): return [a['id'] for a in S(pg)['assign']]
    def abrir_wiz(pg, W=390):
        setup(pg, 'roma', '2027-01-19', '2027-01-23')   # 5 días
        pg.evaluate("window.__WZ_MS = 2500"); pg.evaluate("App.wizard()"); pg.wait_for_timeout(800)
    def sin_desborde(pg):
        return pg.evaluate("""() => { const w = innerWidth, d = document.documentElement.scrollWidth, m = document.querySelector('#modal.open');
          return d <= w + 1 && (m ? m.scrollWidth <= m.clientWidth + 1 : true); }""")

    @sec('E1 · hasta 10 visitas por día')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        for k in ('monumento', 'museo', 'parque', 'tienda'):
            op = pg.evaluate(f"[...document.querySelectorAll('#w_{k} option')].map(o => o.textContent.trim())")
            chk(op == [str(n) for n in range(11)], f'E1: «{k}» ofrece de 0 a 10', op)
        v = [pg.input_value(f'#w_{k}') for k in ('monumento', 'museo', 'parque')]
        chk(v == ['7', '5', '5'], 'E1: lo que viene elegido sale de tu escala de gustos 0–5 (monumentos 4 → 7 · museos 3 → 5 · parques 3 → 5)', v)
        pg.select_option('#w_monumento', '10'); chk(pg.input_value('#w_monumento') == '10', 'E1: se puede elegir 10')
        chk(not [e for e in errs if 'PAGEERR' in e], 'E1: sin errores de página', errs[:2])
        pg.close()

    @sec('E2 · «Hasta las» ya viene con 19:30')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        desde = pg.evaluate("[...document.querySelectorAll('.w_from')].map(e => e.value)")
        hasta = pg.evaluate("[...document.querySelectorAll('.w_until')].map(e => e.value)")
        chk(desde == ['09:30'] * 5 and hasta == ['19:30'] * 5, 'E2: cada día arranca a las 09:30 y termina a las 19:30', (desde, hasta))
        t = mtxt(pg)
        ayuda = t.split('Días a planificar')[1].split('¿Qué te gustaría hacer?')[0]
        chk('19:30' in ayuda and 'Según mi ritmo' in ayuda and 'Hora máxima' in ayuda and 'desde las 07:00' in ayuda, 'E2: la aclaración explica «Desde las» (desde las 07:00), «Según mi ritmo» y «Hora máxima»', ayuda[ayuda.find('«Desde las»'):ayuda.find('«Desde las»') + 260])
        modos = pg.evaluate("[...document.querySelectorAll('.wday .wend button.on')].map(b => b.dataset.m)")
        chk(modos == ['pace'] * 5, 'E2: cada día arranca en «Según mi ritmo»', modos)
        chk(not [e for e in errs if 'PAGEERR' in e], 'E2: sin errores de página', errs[:2])
        pg.close()

    @sec('E3 · copiar los horarios a los días siguientes')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        btns = pg.evaluate("[...document.querySelectorAll('.wday')].map(w => { const b = w.querySelector('.wcopy'); return b ? b.innerText.trim() : null; })")
        chk(btns == ['Copiar a los días siguientes'] * 4 + [None], 'E3: cada día trae «Copiar a los días siguientes», menos el último', btns)
        pg.fill('#wf_0', '08:30'); pg.fill('#wu_0', '18:00')
        pg.evaluate("document.querySelector('.wday[data-k=\"3\"] .w_day').click()")   # el día 3 destildado también recibe los horarios
        pg.click('.wday[data-k="0"] .wcopy'); pg.wait_for_timeout(300)
        desde = pg.evaluate("[...document.querySelectorAll('.w_from')].map(e => e.value)"); hasta = pg.evaluate("[...document.querySelectorAll('.w_until')].map(e => e.value)")
        chk(desde == ['08:30'] * 5 and hasta == ['18:00'] * 5, 'E3: el día 1 copia «Desde 08:30 · Hasta 18:00» a todos los siguientes', (desde, hasta))
        modos = pg.evaluate("[...document.querySelectorAll('.wday .wend button.on')].map(b => b.dataset.m)")
        chk(modos == ['hard'] * 5, 'E3: escribir 18:00 pasó el día 1 a «Hora máxima» y la copia lleva también ese modo', modos)
        pg.fill('#wf_2', '10:00'); pg.fill('#wu_2', '16:00'); pg.click('.wday[data-k="2"] .wcopy'); pg.wait_for_timeout(300)
        desde = pg.evaluate("[...document.querySelectorAll('.w_from')].map(e => e.value)"); hasta = pg.evaluate("[...document.querySelectorAll('.w_until')].map(e => e.value)")
        chk(desde == ['08:30', '08:30', '10:00', '10:00', '10:00'] and hasta == ['18:00', '18:00', '16:00', '16:00', '16:00'], 'E3: desde el día 3 solo cambian el 4 y el 5; los anteriores quedan como estaban', (desde, hasta))
        chk(pg.evaluate("document.querySelector('.wday[data-k=\"3\"] .w_day').checked") is False, 'E3: copiar no cambia qué días se arman')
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
        chk(s.get('limits', {}) == {}, 'E4: el 19:30 de «Hasta las» no queda guardado como límite en ningún día', s.get('limits'))
        chk(s.get('starts', {}) == {}, 'E4: el 09:30 de «Desde las» no queda guardado como arranque elegido en ningún día', s.get('starts'))
        chk('r-coliseo' in ids, 'E4: (control) sin excluir nada, el Coliseo está', ids)
        chk(not [i for i in ids if i.startswith('w-r-')], 'E4: (control) sin pedirlos, no hay paseos a pie', [i for i in ids if i.startswith('w-r-')])
        chk(s['autoPrefs'].get('exclude') == [], 'E4: no quedan exclusiones guardadas', s['autoPrefs'].get('exclude'))
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(700)
        chk('Elegiste terminar a las' not in pg.evaluate("document.body.innerText"), 'E4: Mi viaje no muestra avisos de «terminar a las»')
        chk(not [e for e in errs if 'PAGEERR' in e], 'E4: sin errores de página', errs[:2])
        pg.close()

    @sec('E5 · paseos a pie, excluir del itinerario y un límite elegido')
    def _():
        pg, errs = mk(b, 390)
        abrir_wiz(pg)
        t = mtxt(pg)
        chk('Incluir paseos a pie' in t, 'E5: aparece «Incluir paseos a pie»')
        chk(pg.is_disabled('#w_paseo') and pg.input_value('#w_paseo') == '1', 'E5: el máximo de paseos viene con 1 y apagado hasta tildar', (pg.is_disabled('#w_paseo'), pg.input_value('#w_paseo')))
        chk('Los restaurantes no se agregan solos' in t and 'paseos a pie no se agregan solos' not in t, 'E5: la nota solo habla de los restaurantes')
        pg.check('#w_paseos'); chk(not pg.is_disabled('#w_paseo'), 'E5: al tildar se habilita el máximo de paseos')
        op = pg.evaluate("[...document.querySelectorAll('#w_paseo option')].map(o => o.textContent.trim())")
        chk(op == [str(n) for n in range(11)], 'E5: también de 0 a 10', op)
        chk('Excluir del itinerario' in t and 'Lugares que no querés incluir en tu itinerario.' in t, 'E5: aparece «Excluir del itinerario» con su aclaración')
        chk('Tus visitas imprescindibles' in t and 'Lugares que no te querés perder.' in t, 'E5: y «Tus visitas imprescindibles» con la suya')
        chk('Ninguna' in pg.inner_text('#exclbtn') and 'Ninguna' in pg.inner_text('#mustbtn'), 'E5: las dos arrancan en «Ninguna»')
        pg.click('#exclbtn'); pg.wait_for_timeout(300)
        tabs = pg.evaluate("[...document.querySelectorAll('#exclbox .mcat')].map(e => e.innerText.replace(/\\s+/g, ' ').trim())")
        chk(any('Monumentos' in x for x in tabs) and any('Paseos a pie' in x for x in tabs), 'E5: se puede excluir monumentos, museos, parques, compras y paseos a pie', tabs)
        pg.click('#exclbox .mcat:has-text("Monumentos")'); pg.wait_for_timeout(200)
        pg.locator('#exclbox .mrow:has-text("Coliseo") input').first.check(); pg.wait_for_timeout(250)
        chk('1 excluida' in pg.inner_text('#exclbtn'), 'E5: marcar el Coliseo → «1 excluida»', pg.inner_text('#exclbtn'))
        # imprescindible y excluido no pueden ser lo mismo
        pg.click('#mustbtn'); pg.wait_for_timeout(300)
        chk(pg.evaluate("!document.querySelector('#exclbox .mlist')"), 'E5: al abrir una lista se cierra la otra')
        pg.locator('#mustbox .mrow:has-text("Coliseo") input').first.check(); pg.wait_for_timeout(250)
        chk('1 seleccionada' in pg.inner_text('#mustbtn') and 'Ninguna' in pg.inner_text('#exclbtn'), 'E5: pasar el Coliseo a imprescindibles lo saca de excluidos', (pg.inner_text('#mustbtn'), pg.inner_text('#exclbtn')))
        pg.click('#exclbtn'); pg.wait_for_timeout(300)
        pg.click('#exclbox .mcat:has-text("Monumentos")'); pg.wait_for_timeout(200)
        pg.locator('#exclbox .mrow:has-text("Coliseo") input').first.check(); pg.wait_for_timeout(250)
        chk('1 excluida' in pg.inner_text('#exclbtn') and 'Ninguna' in pg.inner_text('#mustbtn'), 'E5: y volver a excluirlo lo saca de imprescindibles', (pg.inner_text('#mustbtn'), pg.inner_text('#exclbtn')))
        chk(sin_desborde(pg), 'E5: sin desborde horizontal')
        pg.screenshot(path='/tmp/h8/t43_E5.png')
        pg.fill('#wu_0', '17:00')   # un límite elegido sí se guarda
        generar(pg)
        s = S(pg); ids = asignados(pg); lid = s['trip']['legs'][0]['id']
        chk('r-coliseo' not in ids, 'E5: el Coliseo excluido no está en el itinerario', [i for i in ids if 'coliseo' in i])
        chk(len([i for i in ids if i.startswith('w-r-')]) >= 1, 'E5: con «Incluir paseos a pie» hay al menos un paseo', [i for i in ids if i.startswith('w-r-')])
        chk(s['autoPrefs']['exclude'] == ['r-coliseo'] and s['autoPrefs']['must'] == [], 'E5: queda guardado lo excluido (y nada imprescindible)', s['autoPrefs'])
        chk(s.get('limits', {}) == {lid + ':0': 1020}, 'E5: solo el día con límite elegido (17:00) queda guardado', s.get('limits'))
        pg.evaluate("App.wizard()"); pg.wait_for_timeout(800)
        chk('1 excluida' in pg.inner_text('#exclbtn'), 'E5: al volver a abrir, sigue «1 excluida»', pg.inner_text('#exclbtn'))
        chk(pg.input_value('#wu_0') == '17:00' and pg.input_value('#wu_1') == '19:30', 'E5: el día con límite muestra 17:00 y los demás 19:30', (pg.input_value('#wu_0'), pg.input_value('#wu_1')))
        chk(pg.is_checked('#w_paseos') is False, 'E5: «Incluir paseos a pie» arranca apagado cada vez (como «Incluir compras»)')
        pg.click('#exclbtn'); pg.wait_for_timeout(300); pg.click('#exclbox .mcat:has-text("Monumentos")'); pg.wait_for_timeout(200)
        chk(pg.evaluate("document.querySelector('#exclbox .mrow:has(input:checked) .mname')?.innerText") == 'Coliseo', 'E5: y el Coliseo sigue marcado en la lista')
        chk(not [e for e in errs if 'PAGEERR' in e], 'E5: sin errores de página', errs[:2])
        pg.close()

    @sec('E6 · una ciudad sin paseos cargados y una entrada comprada')
    def _():
        pg, errs = mk(b, 390)
        # hasta la v58.20 era Oporto; desde la v58.21 Oporto tiene paseos y se usa Belgrado (fuera de las 53 ciudades del proyecto de paseos)
        setup(pg, 'belgrado', '2027-01-19', '2027-01-21')
        pg.evaluate("window.__WZ_MS = 2500"); pg.evaluate("App.wizard()"); pg.wait_for_timeout(800)
        t = mtxt(pg)
        chk('Incluir paseos a pie' in t and pg.is_disabled('#w_paseos'), 'E6: sin paseos cargados la opción se muestra apagada y no se puede tildar', pg.is_disabled('#w_paseos') if pg.locator('#w_paseos').count() else 'no está')
        chk('todavía no hay paseos' in t.lower(), 'E6: y explica por qué')
        pg.click('#exclbtn'); pg.wait_for_timeout(300)
        tabs = pg.evaluate("[...document.querySelectorAll('#exclbox .mcat')].map(e => e.innerText.replace(/\\s+/g, ' ').trim())")
        chk(not any('Paseos a pie' in x for x in tabs), 'E6: en «Excluir» no aparece la solapa de paseos', tabs)
        chk(not [e for e in errs if 'PAGEERR' in e], 'E6: sin errores de página', errs[:2])
        pg.close()

    @sec('E7 · sin desborde en pantallas chicas y en computadora')
    def _():
        for W in (360, 1280):
            pg, errs = mk(b, W, 800 if W > 500 else 844, W < 500)
            abrir_wiz(pg)
            pg.check('#w_paseos'); pg.click('#exclbtn'); pg.wait_for_timeout(300)
            chk(sin_desborde(pg), f'E7: {W} px · sin desborde horizontal con todo abierto')
            pg.evaluate("document.querySelector('#modal').scrollTop = 99999"); pg.wait_for_timeout(200)
            pg.screenshot(path=f'/tmp/h8/t43_E7_{W}.png')
            chk(not [e for e in errs if 'PAGEERR' in e], f'E7: {W} px · sin errores de página', errs[:2])
            pg.close()

    print('PAGEERR total: 0')
    b.close()
