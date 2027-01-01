# v58.15 · Ajustes de pantallas (diseño en claude/diseno-v58-15.md del Proyecto).
# A. Encabezado (sin las 3 rayitas, sin «Modo demostración», botón de ciudad solo en el mapa), Perfil (orden y nombres) y el paso 1 del asistente (antes, «Personalizá tu experiencia»).
# tiempo-maximo: 600
import sys, json, re
sys.path.insert(0, '/tmp/h8')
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

def vis(pg, sel):
    return pg.evaluate("""s => { const e = document.querySelector(s); if (!e) return false;
      const r = e.getBoundingClientRect(), c = getComputedStyle(e);
      return c.display !== 'none' && c.visibility !== 'hidden' && r.width > 0 && r.height > 0; }""", sel)
def wait_ui(pg, ms=250): pg.wait_for_timeout(ms)
def modal_open(pg): return pg.evaluate("document.querySelector('#modal').classList.contains('open')")
def nav(mobile): return '.bnav' if mobile else '.tabs'
def go(pg, mobile, tab): pg.click(f'{nav(mobile)} [data-tab={tab}]'); wait_ui(pg, 450)
def texto(pg): return pg.evaluate("document.querySelector('#pbody').innerText")
def sheet_text(pg): return pg.evaluate("document.querySelector('#modal').innerText")
def titulo(pg): return pg.evaluate("(() => { const h = document.querySelector('#pbody .pagehead h2'); return h ? h.innerText.trim() : ''; })()")
def flecha(pg): return vis(pg, '#pbody .pagehead.back .backbtn')
def atras(pg): pg.click('#pbody .pagehead.back .backbtn'); wait_ui(pg, 350)
def en_pantalla(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s), c = document.querySelector('#pbody'); if (!e) return false; const r = e.getBoundingClientRect(), q = c.getBoundingClientRect(); return r.width > 0 && r.top >= q.top - 1 && r.bottom <= q.bottom + 1; }", sel)
# desplazada, la flecha queda pegada a ras del borde de arriba (t cerca de 0: sin ver contenido por encima); sin desplazar, está en su lugar de siempre (a 0 a 16 px del borde)
def a_ras_arriba(pg): return pg.evaluate("() => { const h = document.querySelector('#pbody .pagehead.back'), c = document.querySelector('#pbody'); if (!h) return false; const t = h.getBoundingClientRect().top - c.getBoundingClientRect().top; return c.scrollTop > 0 ? (t <= 1 && t >= -8) : (t >= 0 && t <= 16); }")
def libre_del_encabezado(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s), h = document.querySelector('#pbody .pagehead.back'); if (!e || !h) return false; return e.getBoundingClientRect().top >= h.getBoundingClientRect().bottom - 1; }", sel)
def subs(pg): return pg.evaluate("[...document.querySelectorAll('#pbody [data-sub]')].map(e => [e.dataset.sub, e.querySelector('b').innerText.trim(), e.querySelector('small').innerText.trim()])")
def filas(pg): return pg.evaluate("[...document.querySelectorAll('#pbody [data-row]')].map(e => e.dataset.row)")
SUBS = [['cuenta', 'Cuenta', 'Tu perfil, viajes y preferencias'], ['app', 'Aplicación', 'Idioma, sin conexión y notificaciones'], ['moneda', 'Moneda y precios', 'Moneda, precios y presupuesto'], ['ayuda', 'Ayuda e información', 'Soporte, acerca de Belanco y más']]
def goto_guest(pg): pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900)
import datetime, glob, json
def lugares(cid):   # los que se ofrecen: desde la v58.69 el globo no cuenta los repetidos (`rep`: el que queda y los que se ven con él)
    f = glob.glob(f'/home/claude/viajes-prototipo/docs/ciudades/{cid}.*.js')[0]
    t = open(f, encoding='utf-8').read()
    j = json.loads(t[t.index(']=') + 2: t.rindex(';')])
    return len(j['mano']) + len(j['gen']) - sum(len(ids) for _, tipos in j.get('rep', []) for ids in tipos.values())
def alejar(pg, n):
    for _ in range(n): pg.click('.maplibregl-ctrl-zoom-out'); pg.wait_for_timeout(480)
    pg.wait_for_timeout(500)
def pines(pg): return pg.evaluate("[...document.querySelectorAll('#map .mk')].filter(e => getComputedStyle(e).display !== 'none').length")
def globos(pg): return pg.evaluate("[...document.querySelectorAll('#map .cg')].filter(e => getComputedStyle(e).display !== 'none').map(e => { const r = e.getBoundingClientRect(); return {id: e.dataset.city, nombre: e.querySelector('b').innerText.trim(), n: e.querySelector('span').innerText.trim(), l: r.left, r: r.right, t: r.top, b: r.bottom}; })")
def en_dom(pg): return pg.evaluate("document.querySelectorAll('#map .cg').length")   # globos que existen en la página (se vean o no)
def se_pisan(gs): return [(a['id'], c['id']) for i, a in enumerate(gs) for c in gs[i + 1:] if a['l'] < c['r'] and c['l'] < a['r'] and a['t'] < c['b'] and c['t'] < a['b']]
DOW = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom']; MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
def fecha(iso): d = datetime.date.fromisoformat(iso); return f'{DOW[d.weekday()]} {d.day} {MES[d.month - 1]}'
def dias(ini, n): d0 = datetime.date.fromisoformat(ini); return [(d0 + datetime.timedelta(days=i)).isoformat() for i in range(n)]
def dp_label(pg, sel): return pg.evaluate("s => { const c = document.querySelector(s + ' .dpc'); return c ? c.innerText.replace(/\\s+/g, ' ').trim() : null; }", sel)
def dp_off(pg, sel): return pg.evaluate("s => [document.querySelector(s + ' .dpb.prev').disabled, document.querySelector(s + ' .dpb.next').disabled]", sel)
def dp_click(pg, sel, which): pg.click(f'{sel} .dpb.{which}'); wait_ui(pg, 450)
def hoja(pg): return pg.evaluate("[...document.querySelectorAll('#modal .dsrow')].map(r => [r.querySelector('b').innerText.trim(), (r.querySelector('small') || {innerText: ''}).innerText.trim(), r.classList.contains('on')])")
def hoja_elegir(pg, titulo_fila): pg.click(f'#modal .dsrow:has(b:text-is("{titulo_fila}"))'); wait_ui(pg, 500)
ASG = [{'uid': f'a{i}', 'id': ids, 'day': d} for i, (ids, d) in enumerate([('r-coliseo', 0), ('r-foro', 0), ('r-panteon', 1), ('r-trevi', 3), ('r-navona', 3), ('r-espana', 3)])]
LEGS2 = {'city': 'roma', 'legs': [{'id': 'L1', 'city': 'roma', 'start': '2027-01-19', 'end': '2027-01-20', 'hotel': None}, {'id': 'L2', 'city': 'venecia', 'start': '2027-01-21', 'end': '2027-01-22', 'hotel': None}]}
# v58.56 · Caminatas 5A: se suma, al final, «¿Cómo te vas a mover?» (transporte público o taxi), en Perfil y en el formulario
PREFS = ['Tus intereses', 'Ritmo de viaje', 'Preferencia de caminata', 'Preferencia de movilidad', '¿Cómo te vas a mover?']

with sync_playwright() as p:
    b = browser(p)

    # ---------- A. Encabezado, Perfil y nombres ----------
    @sec('A · Encabezado, Perfil y nombres')
    def _():
        for W, mobile in ((390, True), (1280, False)):
            pg, errs = mk(b, W, 844 if mobile else 800, mobile); tag = f'{W} · A'
            goto_guest(pg)
            chk(pg.evaluate("document.querySelector('.gear') === null"), f'{tag}: ya no existe el botón de las 3 rayitas')
            chk(pg.evaluate("document.querySelector('.phead .brand').innerText.trim()") == 'Belanco' and pg.evaluate("document.querySelector('.phead .brand small') === null"), f'{tag}: debajo de «Belanco» ya no dice «Modo demostración»', pg.evaluate("document.querySelector('.phead .brand').innerText"))
            chk('Modo demostración' not in pg.evaluate("document.body.innerText"), f'{tag}: «Modo demostración» no aparece en ningún lado')
            # sin viaje: el botón de ciudad solo en el mapa
            chk(not vis(pg, '.phead .citybtn') and vis(pg, '.phead .profbtn'), f'{tag}: sin viaje, en Inicio no hay botón de ciudad y sí la «F»')
            go(pg, mobile, 'map')
            chk(vis(pg, '.maphead .citybtn' if mobile else '.phead .citybtn'), f'{tag}: sin viaje, en el Mapa sí está el botón de ciudad')
            # con viaje: igual (solo en el mapa), la «F» siempre
            setup(pg, 'roma', '2027-01-19', '2027-01-25', extra={'prefsDone': False})   # prefsDone: false = todavía no pasó por las preferencias del asistente
            for tab in ('home', 'trip', 'tickets', 'settings'):
                go(pg, mobile, tab)
                chk(not vis(pg, '.phead .citybtn') and not vis(pg, '.maphead .citybtn') and vis(pg, '.phead .profbtn'), f'{tag}: con viaje, en «{tab}» no hay botón de ciudad y sí la «F»')
            pg.evaluate("App.tab('profile')"); wait_ui(pg, 450)
            chk(not vis(pg, '.phead .citybtn') and vis(pg, '.phead .profbtn'), f'{tag}: con viaje, en Perfil no hay botón de ciudad y sí la «F»')
            go(pg, mobile, 'map')
            chk(vis(pg, '.maphead .citybtn' if mobile else '.phead .citybtn'), f'{tag}: con viaje, en el Mapa sí está el botón de ciudad')
            pg.click('.maphead .citybtn' if mobile else '.phead .citybtn'); wait_ui(pg, 350)
            chk(modal_open(pg) and 'Tu viaje' in sheet_text(pg) and 'Agregar otra ciudad' in sheet_text(pg), f'{tag}: …y sigue abriendo «Tu viaje» (ciudades, agregar otra, cambiar fechas)', sheet_text(pg)[:120])
            pg.evaluate("App.close()"); wait_ui(pg, 250)

            # Perfil: orden y nombres
            pg.evaluate("App.tab('profile')"); wait_ui(pg, 450)
            filas = pg.evaluate("[...document.querySelectorAll('#pbody .plist > .prow .ptx b')].map(e => e.innerText.trim())")
            chk(filas == PREFS, f'{tag}: Mi estilo de viaje: Intereses, Ritmo, Preferencia de caminata, Preferencia de movilidad y «¿Cómo te vas a mover?» (v58.56), en ese orden', filas)
            tx = texto(pg)
            chk('Capacidad para caminar' not in tx and 'Preferencias de movilidad' not in tx, f'{tag}: …y los nombres viejos ya no aparecen')
            chk(pg.evaluate("document.querySelector('#pbody .pplan b').innerText.trim()") == 'Planificación inteligente' and 'Generar itinerario inteligente' not in tx, f'{tag}: la tarjeta de Perfil (verde desde la v58.48; antes lila) se llama «Planificación inteligente» (v58.62, pedido de Franco: antes «Generar itinerario inteligente»)', pg.evaluate("document.querySelector('#pbody .pplan b').innerText"))
            # la ventana que se abre al tocar cada fila lleva el nombre nuevo
            pg.click('#pbody .prow[onclick*="editPref(\'fit\')"]'); wait_ui(pg, 350)
            chk(modal_open(pg) and 'Preferencia de caminata' in sheet_text(pg) and 'Capacidad para caminar' not in sheet_text(pg), f'{tag}: la ventana de la caminata se llama «Preferencia de caminata»', sheet_text(pg)[:100])
            pg.evaluate("App.close()"); wait_ui(pg, 250)
            pg.click('#pbody .prow[onclick*="editPref(\'prio\')"]'); wait_ui(pg, 350)
            chk(modal_open(pg) and 'Preferencia de movilidad' in sheet_text(pg) and 'Preferencias de movilidad' not in sheet_text(pg), f'{tag}: la ventana de movilidad se llama «Preferencia de movilidad»', sheet_text(pg)[:100])
            pg.evaluate("App.close()"); wait_ui(pg, 250)

            # «Tu estilo de viaje» (preferencias por ciudad): mismo orden y nombres
            pg.evaluate("App.editTripPrefs()"); wait_ui(pg, 400)
            hs = pg.evaluate("[...document.querySelectorAll('#pfform .ph3')].map(e => e.innerText.trim())")
            # v58.51 · Caminatas 2: en el formulario, el bloque de la barra pasa a preguntar «¿Cuánto preferís caminar por día?» (la fila de Perfil,
            # el título de su ventana y el nombre con que se anuncia la barra siguen siendo «Preferencia de caminata»)
            chk(hs == [PREFS[0], PREFS[1], '¿Cuánto preferís caminar por día?', PREFS[3], PREFS[4]], f'{tag}: el formulario de preferencias sigue el mismo orden; el bloque de la caminata pregunta «¿Cuánto preferís caminar por día?» (v58.51)', hs)
            chk(pg.evaluate("!!document.querySelector('#pfform [aria-label=\"Preferencia de caminata\"]')"), f'{tag}: …y la barra de caminata se anuncia como «Preferencia de caminata»')
            pg.evaluate("App.close()"); wait_ui(pg, 250)

            # v58.49: «Personalizá tu experiencia» pasó a ser el paso 1 («Tu estilo de viaje») de «Planificación inteligente». Los cuatro bloques siguen el
            # mismo orden (intereses, ritmo, caminata, movilidad) con los títulos del diseño nuevo, y el paso se recorre en cada armado: por eso ya no hace
            # falta el texto que decía dónde cambiar las preferencias después, ni la nota «Preferencia de caminata: …» que traía «Crear mi itinerario».
            wz_abrir(pg, 1); wait_ui(pg, 300)
            t = sheet_text(pg)
            chk(wz_paso(pg) == [1, ''] and 'Planificación inteligente' in t and 'Tu estilo de viaje' in t, f'{tag}: la tarjeta abre «Planificación inteligente» en el paso 1, «Tu estilo de viaje»', t[:120])
            hs = pg.evaluate("[...document.querySelectorAll('#pfform > .wzh3, #pfform .wzwalk .wzcardh span, #pfform .wzmov summary b')].map(e => e.innerText.trim())")
            # v58.51 · Caminatas 2: la tarjeta de la caminata hace la misma pregunta que el formulario (antes, «¿Cuánto querés caminar?»)
            chk(hs == ['¿Qué te interesa?', 'Ritmo de viaje', '¿Cuánto preferís caminar por día?', 'Movilidad'], f'{tag}: …con el mismo orden que en Perfil: intereses, ritmo, caminata y movilidad', hs)
            chk('menú' not in t and 'en la «F»' not in t and pg.evaluate("!!document.querySelector('#pfform #pf_fit[aria-label=\"Cuánto preferís caminar por día\"]')"), f'{tag}: …no manda al «menú ≡» y la barra de caminata se anuncia como «Cuánto preferís caminar por día»', t[:260])
            vistos = [t]
            wz_seguir(pg); vistos.append(sheet_text(pg)); wz_seguir(pg); vistos.append(sheet_text(pg))
            chk(wz_paso(pg) == [3, ''] and not any('Capacidad para caminar' in x for x in vistos), f'{tag}: …y en ninguno de los tres pasos queda el nombre viejo «Capacidad para caminar»', wz_paso(pg))
            pg.evaluate("App.close()"); wait_ui(pg, 250)

            # Mi viaje vacío: el texto también usa el nombre nuevo
            go(pg, mobile, 'trip')
            chk('Planificación inteligente' in texto(pg) and 'Generar itinerario inteligente' not in texto(pg), f'{tag}: Mi viaje vacío manda a «Planificación inteligente» (v58.62: antes «Generar itinerario inteligente»)', texto(pg)[:200])
            chk(not [e for e in errs if 'PAGEERR' in e], f'{tag}: sin errores de página', errs[:2])
            pg.context.close()

    # ---------- B. El cartel del itinerario: con avisos pasa a ser una ventana con ✕ y «Entendido» ----------
    def generar(pg):
        wz_generar(pg, 90000, 900)
    def abrir_wiz(pg, city, s, e, gratis=False):
        setup(pg, city, s, e)
        wz_abrir(pg, 3, ms=2500)   # v58.49: «Generar itinerario» está en el paso 3
        if gratis:   # «Solo visitas gratuitas» → «Solo actividades gratuitas»: el armado avisa cuántos lugares con entrada quedaron afuera
            wz_gratis(pg, False)
    def dlg_abierto(pg): return pg.evaluate("document.querySelector('#dlgback').classList.contains('open')")
    def dlg_titulo(pg): return pg.evaluate("(document.querySelector('#dlg h3') || {innerText: ''}).innerText.trim()")
    def toast_txt(pg): return pg.evaluate("document.querySelector('#toast').textContent")
    def toast_visible(pg): return pg.evaluate("document.querySelector('#toast').classList.contains('show')")
    def assign_n(pg): return len(json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))['assign'])

    @sec('B · cartel del itinerario como ventana')
    def _():
        for W, mobile in ((390, True), (1280, False)):
            pg, errs = mk(b, W, 844 if mobile else 800, mobile); tag = f'{W} · B'
            abrir_wiz(pg, 'madrid', '2027-01-19', '2027-01-22', gratis=True); generar(pg)
            chk(dlg_abierto(pg) and dlg_titulo(pg) == 'Itinerario listo', f'{tag}: con avisos (Madrid «Solo gratuitas»), el resultado sale en una ventana «Itinerario listo»', dlg_titulo(pg))
            d = pg.evaluate("document.querySelector('#dlg').innerText")
            chk(not toast_visible(pg) and 'Solo gratuitas' not in toast_txt(pg), f'{tag}: …y no en el cartel negro que se va solo', toast_txt(pg)[:80])
            notas = pg.evaluate("[...document.querySelectorAll('#dlg .dlgnote')].map(e => e.innerText.trim())")
            chk(any(n.startswith('Solo gratuitas en Madrid: quedaron afuera') for n in notas), f'{tag}: …con el aviso en su propio renglón y con el mismo texto de siempre', notas)
            chk(len(notas) == len(set(notas)) and all(n.endswith('.') for n in notas), f'{tag}: …cada aviso en un renglón distinto y sin repetirse', notas)
            res = pg.evaluate("(document.querySelector('#dlg .dlgsum') || {innerText: ''}).innerText.trim()")
            chk(bool(re.match(r'^\d+ visitas? en \d+ días\.', res)), f'{tag}: …y arriba dice cuántas visitas y en cuántos días', res)
            chk(pg.evaluate("!!document.querySelector('#dlg .dlgx')") and pg.evaluate("document.querySelector('#dlg .dlgx').getAttribute('aria-label')") == 'Cerrar', f'{tag}: …con una ✕ para cerrarla')
            r = pg.evaluate("""() => { const e = document.querySelector('#dlg .dlgx'); if (!e) return null; const x = e.getBoundingClientRect(), d = document.querySelector('#dlg').getBoundingClientRect();
                return { derecha: d.right - x.right, arriba: x.top - d.top, ancho: x.width, alto: x.height }; }""")
            chk(bool(r) and r['derecha'] < 24 and r['arriba'] < 24 and r['ancho'] >= 44 and r['alto'] >= 44, f'{tag}: …la ✕ está arriba a la derecha y se puede tocar con el dedo (≥ 44 px)', r)
            btns = pg.evaluate("[...document.querySelectorAll('#dlg .dlgbtns button')].map(b => b.innerText.trim())")
            chk(btns == ['Entendido'], f'{tag}: …y un solo botón: «Entendido»', btns)
            pg.wait_for_timeout(10500)   # el cartel negro más largo duraba 10 s
            chk(dlg_abierto(pg), f'{tag}: …y NO se cierra solo: cada uno lo lee a su ritmo (sigue abierto a los 10 s)')
            n_antes = assign_n(pg)
            pg.click('#dlg .dlgx'); pg.wait_for_timeout(500)
            chk(not dlg_abierto(pg) or dlg_titulo(pg) != 'Itinerario listo', f'{tag}: la ✕ la cierra', dlg_titulo(pg))
            chk(assign_n(pg) == n_antes and n_antes >= 8, f'{tag}: …y el itinerario queda armado ({n_antes} lugares)')
            if dlg_abierto(pg):   # las preguntas de después («termina temprano», «¿Reprogramar?») vienen recién al cerrar el aviso
                chk(any(k in dlg_titulo(pg) for k in ('termina', 'temprano', 'Reprogramar')), f'{tag}: …si hay una pregunta pendiente («termina temprano»), aparece recién al cerrar el aviso', dlg_titulo(pg))
            chk(not [e for e in errs if 'PAGEERR' in e], f'{tag}: sin errores de página', errs[:2])
            pg.context.close()

        # las otras formas de cerrarla: «Entendido», Esc y tocar afuera (todas dejan el itinerario armado)
        for como in ('Entendido', 'Esc', 'afuera'):
            pg, errs = mk(b, 390); tag = f'390 · B · {como}'
            abrir_wiz(pg, 'madrid', '2027-01-19', '2027-01-22', gratis=True); generar(pg)
            chk(dlg_abierto(pg) and dlg_titulo(pg) == 'Itinerario listo', f'{tag}: la ventana está abierta', dlg_titulo(pg))
            n_antes = assign_n(pg)
            if como == 'Entendido': pg.click('#dlgYes')
            elif como == 'Esc': pg.keyboard.press('Escape')
            else: pg.mouse.click(5, 5)
            pg.wait_for_timeout(500)
            chk(not dlg_abierto(pg) or dlg_titulo(pg) != 'Itinerario listo', f'{tag}: se cierra', dlg_titulo(pg))
            chk(assign_n(pg) == n_antes, f'{tag}: …y el itinerario sigue armado')
            pg.context.close()

        # sin avisos: sigue siendo el cartel negro corto, sin ventana
        pg, errs = mk(b, 390); tag = '390 · B · sin avisos'
        abrir_wiz(pg, 'roma', '2027-01-19', '2027-01-20'); generar(pg)
        t = toast_txt(pg)
        chk(t.startswith('Itinerario listo: ') and ' en 2 días' in t, f'{tag}: el resultado simple sigue siendo el cartel corto «Itinerario listo: N visitas en 2 días»', t)
        chk(not dlg_abierto(pg) or dlg_titulo(pg) != 'Itinerario listo', f'{tag}: …sin ventana de aviso', dlg_titulo(pg))
        chk(len(t) < 90, f'{tag}: …y sin avisos pegados al final', t)
        pg.context.close()

    # ---------- C. Inicio sin viaje: un solo botón «Crear viaje» y «Tu viaje en 3 pasos» ----------
    # v58.62 (dibujo de Franco del 29/12/2026): el título es «Planificá tu viaje a tu manera y en menos tiempo.» (antes «Planificá tu próximo viaje»), el botón dice «Crear viaje»
    # (antes «Definir viaje» + «Elegí ciudades y fechas»), «¿Qué sigue?» pasó a ser «Tu viaje en 3 pasos» con los pasos del recorrido nuevo y se sacaron los 4 atajos
    # (Mapa, Entradas, Mi viaje y Preferencias están en la barra de abajo). El recuadro ya no es un botón entero: además del botón se toca la foto.
    def ys(pg, sels):   # posición vertical (arriba) de cada bloque; None si no está
        return pg.evaluate("sels => sels.map(s => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().top + scrollY) : null; })", sels)
    def sin_desborde(pg): return pg.evaluate("document.documentElement.scrollWidth - window.innerWidth") <= 0
    def fondo(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return e ? getComputedStyle(e).backgroundColor : null; }", sel)

    @sec('C · Inicio sin viaje')
    def _():
        for W, mobile in ((390, True), (1280, False), (360, True), (320, True)):
            pg, errs = mk(b, W, 844 if mobile else 800, mobile); tag = f'{W} · C'
            goto_guest(pg)
            tx = texto(pg)
            chk(pg.evaluate("document.querySelector('#hero h2').innerText.trim()") == 'Planificá tu viaje a tu manera y en menos tiempo.' and pg.evaluate("document.querySelector('#hero p').innerText.trim()") == 'Elegí tus destinos y fechas para empezar.', f'{tag}: arriba dice «Planificá tu viaje a tu manera y en menos tiempo.» y «Elegí tus destinos y fechas para empezar.»')
            btns = pg.evaluate("[...document.querySelectorAll('#hero .choice')].map(b => b.innerText.replace(/\\s+/g, ' ').trim())")
            chk(btns == ['Crear viaje'], f'{tag}: …con UN solo botón: «Crear viaje»', btns)
            chk(fondo(pg, '#hero .choice') == 'rgb(15, 118, 110)', f'{tag}: …verde', fondo(pg, '#hero .choice'))
            chk('Organizar mi viaje' not in tx and 'Generar itinerario inteligente' not in tx and 'Planificación inteligente' not in tx, f'{tag}: …y no están los botones «Organizar mi viaje» ni la planificación inteligente')
            chk(pg.evaluate("document.querySelector('#hero .choice').getBoundingClientRect().height") >= 44, f'{tag}: …y el botón se toca bien con el dedo (≥ 44 px)')
            pasos = pg.evaluate("[...document.querySelectorAll('#quesigue li')].map(e => e.innerText.replace(/\\s+/g, ' ').trim())")
            chk(pg.evaluate("(document.querySelector('#quesigue h3') || {innerText: ''}).innerText.trim()") == 'Tu viaje en 3 pasos' and pasos == ['1 Elegí destino y fechas', '2 Elegí cómo planificar', '3 Organizá tu itinerario'], f'{tag}: la tarjeta «Tu viaje en 3 pasos» tiene los 3 pasos en orden', pasos)
            # v58.48: la tarjeta era lila (rgb(241, 238, 253)); pasó a verde suave porque el violeta quedó solo para «Generar itinerario» y la estrellita del planificador
            chk(fondo(pg, '#quesigue') == 'rgb(230, 244, 242)' and pg.evaluate("document.querySelectorAll('#quesigue button, #quesigue a').length") == 0, f'{tag}: …es verde suave (lila hasta la v58.47) y solo informa (no tiene botones)', fondo(pg, '#quesigue'))
            chk(pg.evaluate("document.querySelector('.qgrid') === null && document.querySelector('.qcard') === null"), f'{tag}: v58.62: se sacaron los 4 atajos (Mapa, Entradas, Mi viaje, Preferencias): están en la barra de abajo')
            foto = pg.evaluate("(() => { const i = document.querySelector('#hero .startfoto img'); return i ? [i.getAttribute('src'), i.complete && i.naturalWidth > 0] : null; })()")
            chk(foto == ['inicio-coliseo.webp', True], f'{tag}: v58.62: lleva la foto del Coliseo, guardada dentro de la app', foto)
            chk(pg.evaluate("document.querySelector('.qcard.wide') === null && document.querySelector('.nextstrip') === null") and 'Ciudades, fechas y alojamiento' not in tx and 'Siguiente paso' not in tx, f'{tag}: …y se sacaron «Ciudades, fechas y alojamiento» y «Siguiente paso»')
            y = ys(pg, ['#hero h2', '#hero .startfoto', '#hero .choice', '#quesigue'])
            chk(None not in y and y[0] < y[1] < y[2] < y[3], f'{tag}: orden de arriba abajo: título, foto, «Crear viaje» y «Tu viaje en 3 pasos»', y)
            chk(sin_desborde(pg), f'{tag}: no se desborda a los costados')
            if W == 390:
                pg.click('#hero .choice'); pg.wait_for_timeout(500)
                chk(modal_open(pg) and 'Elegí tus destinos' in sheet_text(pg) and 'Bienvenido' not in sheet_text(pg), f'{tag}: «Crear viaje» abre la elección de destino (v58.62: «Elegí tus destinos»; sin bienvenida desde la v58.16)', sheet_text(pg)[:80])
                pg.evaluate("App.close()"); wait_ui(pg, 300)
                c = pg.evaluate("(() => { const r = document.querySelector('#hero .startfoto img').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 3]; })()")
                pg.mouse.click(c[0], c[1]); pg.wait_for_timeout(500)   # v58.62: tocar la foto hace lo mismo (hasta la v58.61 era todo el recuadro, título incluido)
                chk(modal_open(pg) and 'Elegí tus destinos' in sheet_text(pg), f'{tag}: …y tocar la foto también lo abre', sheet_text(pg)[:80])
                pick_city(pg, 'Roma', 'Italia'); pg.wait_for_timeout(300)
                elegir_fechas(pg, 9, 12)
                pg.click('text=Confirmar fechas'); pg.wait_for_timeout(300)
                pg.click('text=Continuar a la planificación'); pg.wait_for_timeout(1200)   # v58.62: antes «Empezar el viaje»
                chk(pg.evaluate("document.querySelector('.app').classList.contains('scr-home')") and not modal_open(pg), f'{tag}: al terminar de elegir ciudades y fechas la app queda en Inicio (no en el mapa ni en el armado)', pg.evaluate("document.querySelector('.app').className"))
                chk(pg.evaluate("document.querySelector('#hero h2').innerText").strip() == 'Roma, Italia' and pg.evaluate("(document.querySelector('#howplan h3') || {innerText: ''}).innerText.trim()") == 'Elegí cómo planificar tu viaje' and 'Paso 2 de 3' in texto(pg), f'{tag}: …con «Roma, Italia», «Paso 2 de 3» y «Elegí cómo planificar tu viaje» (v58.62; antes «Tu viaje a Roma» y «¿Cómo querés armar tu viaje?»)')
            chk(not [e for e in errs if 'PAGEERR' in e], f'{tag}: sin errores de página', errs[:2])
            pg.context.close()

    # ---------- D. Inicio con viaje (con o sin lugares): la pregunta «¿Cómo querés armar tu viaje?» ----------
    # v58.48 (dibujo de Franco del 23/12/2026): estas comprobaciones nacieron en la v58.15 con el título «¿Cómo querés planificar tu itinerario?» dentro de una tarjeta,
    # el inteligente lila y el manual verde, el resumen con dos líneas por dato («7 días» + «Duración») y «Siguiente paso» siempre. Ahora: título «¿Cómo querés armar tu viaje?»
    # sin recuadro, el inteligente en verde lleno y el manual en blanco con borde verde, una línea por dato y «Siguiente paso» solo con lugares. Con lugares, primero va
    # «Ver mi itinerario» (verde) y las dos opciones quedan más chicas, sin subtítulo y sin relleno. Se comprueba lo mismo que antes, con lo que vale ahora; el detalle fino está en t65.py.
    # v58.62 (dibujo y decisiones de Franco del 29/12/2026): las dos opciones se llaman «Planificación inteligente» y «Planificación manual». Con el viaje todavía SIN lugares la pantalla
    # es el «Paso 2 de 3»: el título son las ciudades («Roma, Italia»), la pregunta es «Elegí cómo planificar tu viaje» y ya no van «Resumen del viaje» ni «Presupuesto» (sigue en «Mi viaje»).
    # CON lugares queda como estaba, salvo que «Falta hotel» pasó a «Agregar hotel» (no es una alerta: puede no estar reservado todavía).
    @sec('D · Inicio con viaje')
    def _():
        asig = [{'uid': 'a1', 'id': 'r-coliseo', 'day': 0}, {'uid': 'a2', 'id': 'r-panteon', 'day': 1}]
        for W, mobile in ((390, True), (1280, False), (360, True), (320, True)):
            for con_lugares in (False, True):
                pg, errs = mk(b, W, 844 if mobile else 800, mobile); tag = f'{W} · D · {"con" if con_lugares else "sin"} lugares'
                goto_guest(pg); setup(pg, 'roma', '2027-01-19', '2027-01-25', assign=asig if con_lugares else None)
                pg.evaluate("App.tab('home')"); wait_ui(pg, 500)
                tx = texto(pg)
                h2 = pg.evaluate("document.querySelector('#hero h2').innerText").strip()
                chk(h2.startswith('Tu viaje a Roma') if con_lugares else h2 == 'Roma, Italia', f'{tag}: arriba, el viaje (' + ('«Tu viaje a Roma»' if con_lugares else '«Roma, Italia»') + ')', h2)
                chk(pg.evaluate("document.querySelectorAll('#hero button').length") == 0 and pg.evaluate("document.querySelector('.hero [data-go]') === null"), f'{tag}: …ya sin los botones viejos adentro (ni «Generar…» ni «Organizar mi viaje»)')
                VERDE, BLANCO = 'rgb(15, 118, 110)', 'rgb(255, 255, 255)'
                sub = pg.evaluate("(document.querySelector('#howplan > p') || {innerText: ''}).innerText.trim()")
                chk(pg.evaluate("(document.querySelector('#howplan h3') || {innerText: ''}).innerText.trim()") == ('¿Cómo querés armar tu viaje?' if con_lugares else 'Elegí cómo planificar tu viaje') and sub == ('' if con_lugares else 'Paso 2 de 3'), f'{tag}: debajo, ' + ('la pregunta «¿Cómo querés armar tu viaje?»' if con_lugares else '«Paso 2 de 3» y «Elegí cómo planificar tu viaje»'), sub)
                op = pg.evaluate("[...document.querySelectorAll('#howplan .choice')].map(b => [b.dataset.go, b.querySelector('b').innerText.trim(), (b.querySelector('small') || {innerText: ''}).innerText.trim()])")
                textos = ['', ''] if con_lugares else ['Generá un itinerario adaptado a tus preferencias.', 'Elegí tus visitas y organizá cada día.']
                chk(op == [['smart', 'Planificación inteligente', textos[0]], ['manual', 'Planificación manual', textos[1]]], f'{tag}: …con dos botones, en ese orden y con esos textos', op)
                fondos = (fondo(pg, '#howplan [data-go=smart]'), fondo(pg, '#howplan [data-go=manual]'), fondo(pg, '#seeplan') if con_lugares else None)
                chk(fondos == ((BLANCO, BLANCO, VERDE) if con_lugares else (VERDE, BLANCO, None)), f'{tag}: …' + ('«Ver mi itinerario» en verde lleno y las dos opciones en blanco' if con_lugares else 'el inteligente en verde lleno y el manual en blanco'), fondos)
                chk(pg.evaluate("n => [...document.querySelectorAll('#howplan .choice')].every(b => b.getBoundingClientRect().height >= n && b.querySelector('svg'))", 44 if con_lugares else 56)
                    and (not con_lugares or pg.evaluate("document.querySelector('#seeplan').getBoundingClientRect().height") >= 56), f'{tag}: …cada uno con su ícono y de buen tamaño para el dedo')
                chk(not any(k in tx for k in ('Organizar mi viaje', 'Generar itinerario inteligente', 'Crear itinerario manualmente')), f'{tag}: …y no queda ningún nombre viejo')
                chk(pg.evaluate("document.querySelector('.qgrid') === null && document.querySelector('.qcard') === null") and 'Ciudades, fechas y alojamiento' not in tx, f'{tag}: se sacaron los 4 atajos y la tarjeta «Ciudades, fechas y alojamiento»')
                if con_lugares:
                    chk(all(k in tx for k in ('Resumen del viaje', '7 días', '2 lugares', 'Agregar hotel', 'Presupuesto', 'Siguiente paso')) and not any(k in tx for k in ('Duración', 'En tu viaje', 'Falta hotel')),
                        f'{tag}: …y siguen el Resumen del viaje (una línea por dato; «Agregar hotel» en vez de «Falta hotel»), el Presupuesto y «Siguiente paso»')
                    chk(pg.evaluate("(() => { const e = document.querySelector('.sumcol[data-sum=hotel] b'); return !!e && !e.classList.contains('warn'); })()"), f'{tag}: …«Agregar hotel» sin color de alerta')
                else:
                    chk(not any(k in tx for k in ('Resumen del viaje', '0 lugares', 'Falta hotel', 'Agregar hotel', 'Presupuesto', 'Siguiente paso')) and pg.evaluate("document.querySelector('.sumcard') === null && document.querySelector('#budcard') === null"),
                        f'{tag}: …sin «Resumen del viaje», «Presupuesto» ni «Siguiente paso» (el viaje todavía no tiene lugares)')
                    go(pg, mobile, 'trip')
                    chk(pg.evaluate("document.querySelector('#budcard') !== null"), f'{tag}: …el Presupuesto sigue a mano en «Mi viaje»')
                    go(pg, mobile, 'home')
                y = ys(pg, ['#hero', '#seeplan', '#howplan', '.sumcard', '.nextstrip'] if con_lugares else ['#hero', '#howplan'])
                chk(None not in y and y == sorted(y) and len(set(y)) == len(y) and (con_lugares or pg.evaluate("document.querySelector('.nextstrip') === null && document.querySelector('#seeplan') === null")),
                    f'{tag}: orden: el viaje, ' + ('«Ver mi itinerario», ' if con_lugares else '') + ('«¿Cómo querés armar tu viaje?», Resumen y «Siguiente paso»' if con_lugares else '«Elegí cómo planificar tu viaje»'), y)
                chk(sin_desborde(pg), f'{tag}: no se desborda a los costados')
                if W == 390 and con_lugares:
                    pg.click('#howplan [data-go=smart]'); pg.wait_for_timeout(700)
                    chk(modal_open(pg) and wz_paso(pg) == [1, ''] and 'Planificación inteligente' in sheet_text(pg), f'{tag}: «Planificación inteligente» abre el armado, como siempre (paso 1)', sheet_text(pg)[:80])
                    pg.evaluate("App.close()"); wait_ui(pg, 300)
                    pg.click('#howplan [data-go=manual]'); pg.wait_for_timeout(700)
                    chk(pg.evaluate("document.querySelector('.app').classList.contains('scr-map')") and 'Tocá un lugar del mapa' in toast_txt(pg), f'{tag}: «Planificación manual» va directo al mapa, con el aviso de cómo elegir lugares', toast_txt(pg))
                chk(not [e for e in errs if 'PAGEERR' in e], f'{tag}: sin errores de página', errs[:2])
                pg.context.close()

    # ---------- B. Ajustes en dos niveles ----------
    @sec('B · Ajustes en dos niveles')
    def _():
        for W, mobile in ((390, True), (1280, False)):
            pg, errs = mk(b, W, 844 if mobile else 800, mobile); tag = f'{W} · B'
            goto_guest(pg)
            go(pg, mobile, 'settings')
            chk(titulo(pg) == 'Ajustes' and not flecha(pg), f'{tag}: «Ajustes» abre la primera pantalla (sin flecha)', titulo(pg))
            chk(subs(pg) == SUBS, f'{tag}: …con 4 botones: Cuenta, Aplicación, Moneda y precios y Ayuda e información, cada uno con su leyenda', subs(pg))
            chk(filas(pg) == [] and not vis(pg, '.pcur') and 'versión' not in texto(pg), f'{tag}: …y nada más (las filas de cada tema están dentro de su botón)', filas(pg))

            # Cuenta
            pg.click('#pbody [data-sub=cuenta]'); wait_ui(pg, 350)
            chk(titulo(pg) == 'Cuenta' and flecha(pg), f'{tag}: «Cuenta» tiene su título y la flecha para volver', titulo(pg))
            chk(filas(pg) == ['account', 'trips', 'travelprefs'], f'{tag}: …con Mi cuenta, Mis viajes y Preferencias de viaje', filas(pg))
            chk('Sin cuenta' in pg.evaluate("document.querySelector('#pbody [data-row=account]').innerText"), f'{tag}: …un invitado ve «Sin cuenta»')
            atras(pg)
            chk(titulo(pg) == 'Ajustes' and subs(pg) == SUBS, f'{tag}: la flecha de Cuenta vuelve a Ajustes')
            pg.click('#pbody [data-sub=cuenta]'); wait_ui(pg, 300)
            pg.click('#pbody [data-row=account]'); pg.wait_for_selector('#modal.authsheet.open', timeout=4000); wait_ui(pg, 250)
            chk('Ingresá a Belanco' in sheet_text(pg), f'{tag}: invitado: «Mi cuenta» abre la pantalla de ingreso, como la «F»')
            pg.click('text=Seguir sin cuenta'); wait_ui(pg, 350)
            chk(not modal_open(pg) and titulo(pg) == 'Cuenta', f'{tag}: …y al cerrarla se queda en Cuenta', titulo(pg))

            # «Mis viajes» y «Preferencias de viaje» → Perfil, con la flecha de vuelta por el mismo camino
            for fila, destino, nom in (('trips', 'misviajes', 'Mis viajes'), ('travelprefs', 'estilo', 'Preferencias de viaje')):
                pg.click(f'#pbody [data-row={fila}]'); wait_ui(pg, 500)
                chk(titulo(pg) == 'Tu perfil de viaje' and vis(pg, '#' + destino), f'{tag}: «{nom}» lleva a Perfil con esa parte a la vista', titulo(pg))
                chk(flecha(pg), f'{tag}: …y Perfil trae la flecha para volver (llegaste desde Cuenta)')
                chk(en_pantalla(pg, '#pbody .pagehead.back .backbtn'), f'{tag}: …y la flecha se ve en la pantalla (no queda escondida arriba, fuera de la vista)')
                chk(libre_del_encabezado(pg, '#' + destino), f'{tag}: …y «{nom}» queda debajo de la flecha, sin taparse')
                chk(a_ras_arriba(pg), f'{tag}: …y el encabezado con la flecha queda a ras del borde de arriba, sin dejar ver contenido por encima')
                pg.evaluate("document.querySelector('#pbody').scrollTop = 700"); wait_ui(pg, 200)
                chk(en_pantalla(pg, '#pbody .pagehead.back .backbtn'), f'{tag}: …y la flecha queda pegada arriba aunque desplaces la pantalla')
                chk(a_ras_arriba(pg), f'{tag}: …(desplazada) y el encabezado sigue a ras del borde, sin dejar ver contenido por encima')
                pg.evaluate("document.querySelector('#pbody').scrollTop = 0"); wait_ui(pg, 150)
                atras(pg)
                chk(titulo(pg) == 'Cuenta' and flecha(pg), f'{tag}: …la flecha vuelve a Cuenta', titulo(pg))
            atras(pg)
            chk(titulo(pg) == 'Ajustes' and subs(pg) == SUBS, f'{tag}: …y la flecha de Cuenta, a Ajustes')
            # la «F» abre Perfil sin flecha (no se llega por Ajustes)
            pg.evaluate("App.tab('profile')"); wait_ui(pg, 400)
            chk(titulo(pg) == 'Tu perfil de viaje' and not flecha(pg), f'{tag}: Perfil abierto con la «F» queda sin flecha')
            # y la sección «Ajustes» de la barra siempre muestra la primera pantalla, desde donde estés
            go(pg, mobile, 'settings')
            chk(titulo(pg) == 'Ajustes' and subs(pg) == SUBS, f'{tag}: «Ajustes» de la barra vuelve a la primera pantalla desde Perfil')
            pg.click('#pbody [data-sub=ayuda]'); wait_ui(pg, 300)
            go(pg, mobile, 'map'); go(pg, mobile, 'settings')
            chk(titulo(pg) == 'Ajustes' and subs(pg) == SUBS, f'{tag}: …y desde otra sección, aunque hayas dejado abierta «Ayuda e información»')

            # Aplicación
            pg.click('#pbody [data-sub=app]'); wait_ui(pg, 350)
            chk(titulo(pg) == 'Aplicación' and flecha(pg) and filas(pg) == ['lang', 'offline', 'backup', 'notif'], f'{tag}: «Aplicación»: Idioma, Sin conexión, Copia de seguridad y Notificaciones, con flecha', (titulo(pg), filas(pg)))
            chk('Español' in pg.evaluate("document.querySelector('#pbody [data-row=lang]').innerText") and 'Próximamente' in pg.evaluate("document.querySelector('#pbody [data-row=notif]').innerText"), f'{tag}: …el idioma dice «Español» y las notificaciones, «Próximamente»')
            pg.wait_for_function("['Lista', 'Preparando', 'Incompleta', 'Actualizando', 'No disponible'].includes(document.querySelector('#offchip').innerText.trim())", timeout=6000)
            pg.click('#pbody [data-row=lang]'); wait_ui(pg, 350)
            chk(modal_open(pg) and 'Idioma' in sheet_text(pg), f'{tag}: …«Idioma» sigue abriéndose como ventana')
            pg.evaluate("App.close()"); wait_ui(pg, 300)
            chk(titulo(pg) == 'Aplicación' and not modal_open(pg), f'{tag}: …y al cerrarla seguís en «Aplicación»', titulo(pg))
            atras(pg)
            chk(titulo(pg) == 'Ajustes', f'{tag}: la flecha de «Aplicación» vuelve a Ajustes')

            # Moneda y precios
            pg.click('#pbody [data-sub=moneda]'); wait_ui(pg, 350)
            chk(titulo(pg) == 'Moneda y precios' and flecha(pg) and vis(pg, '#pbody .pcur') and filas(pg) == [], f'{tag}: «Moneda y precios» trae la tarjeta de moneda de siempre, con flecha', titulo(pg))
            antes = pg.evaluate("document.querySelector('#pbody .pcur .mini-seg button.on').innerText.trim()")
            pg.click('#pbody .pcur .mini-seg button:not(.on)'); wait_ui(pg, 350)
            despues = pg.evaluate("document.querySelector('#pbody .pcur .mini-seg button.on').innerText.trim()")
            chk(titulo(pg) == 'Moneda y precios' and antes != despues, f'{tag}: …y cambiar la moneda (Dólar/Euro) funciona y no te saca de la pantalla', (antes, despues))
            atras(pg)

            # Ayuda e información
            pg.click('#pbody [data-sub=ayuda]'); wait_ui(pg, 350)
            chk(titulo(pg) == 'Ayuda e información' and flecha(pg) and filas(pg) == ['diag'], f'{tag}: «Ayuda e información» trae el diagnóstico técnico, con flecha', (titulo(pg), filas(pg)))
            enlaces = pg.evaluate("[...document.querySelectorAll('#pbody a.prow')].map(a => [a.querySelector('b').innerText.trim(), a.getAttribute('href')])")
            chk(enlaces == [['Acerca de Belanco', 'legal/acerca.html'], ['Términos de uso', 'legal/terminos.html'], ['Política de privacidad', 'legal/privacidad.html']], f'{tag}: …y los tres textos legales', enlaces)
            chk(f'Belanco · versión {app_version()}' in texto(pg), f'{tag}: …y la versión de la app ({app_version()})')
            pg.click('#pbody [data-row=diag]'); wait_ui(pg, 400)
            chk(modal_open(pg) and 'Diagnóstico técnico' in sheet_text(pg), f'{tag}: …el diagnóstico sigue abriéndose como ventana')
            pg.evaluate("App.close()"); wait_ui(pg, 300)
            atras(pg)
            chk(titulo(pg) == 'Ajustes', f'{tag}: la flecha de «Ayuda e información» vuelve a Ajustes')
            chk(not [e for e in errs if 'PAGEERR' in e], f'{tag}: sin errores de página', errs[:2])
            pg.context.close()

    # ---------- C. De las páginas legales se vuelve a «Ayuda e información» ----------
    @sec('C · Volver desde los textos legales')
    def _():
        pg, errs = mk(b, 390, 844, True); tag = '390 · C'
        for k in ('acerca', 'terminos', 'privacidad'):
            pg.goto(f'http://localhost:5240/legal/{k}.html'); pg.wait_for_timeout(300)
            h = pg.evaluate("document.querySelector('a.back').getAttribute('href')")
            chk(h == '../?ir=ayuda', f'{tag}: «← Volver a la app» de {k} vuelve a «Ayuda e información»', h)
        pg.click('a.back'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1100)
        chk(titulo(pg) == 'Ayuda e información' and flecha(pg) and pg.evaluate("document.querySelector('.bnav [data-tab=settings]').classList.contains('active')"), f'{tag}: …y al volver la app abre Ajustes → Ayuda e información', titulo(pg))
        chk('ir=' not in pg.evaluate("location.search"), f'{tag}: …sin dejar el parámetro en la dirección', pg.evaluate("location.href"))
        atras(pg)
        chk(titulo(pg) == 'Ajustes', f'{tag}: …y la flecha sigue llevando a Ajustes')
        pg.goto('http://localhost:5240/?ir=ayuda&zzz=1'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900)
        chk(titulo(pg) == 'Ayuda e información' and pg.evaluate("location.search") == '?zzz=1', f'{tag}: con otros parámetros en la dirección, solo se quita «ir» (el resto se conserva)', pg.evaluate("location.href"))
        pg.goto('http://localhost:5240/?ir=cualquiera'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900)
        chk(titulo(pg) != 'Ajustes' and not pg.evaluate("document.querySelector('.bnav [data-tab=settings]').classList.contains('active')"), f'{tag}: un parámetro desconocido no cambia nada', titulo(pg))
        chk(not [e for e in errs if 'PAGEERR' in e], f'{tag}: sin errores de página', errs[:2])
        pg.context.close()

    # ---------- D. Selector de días del Mapa: ‹ ● Día 1 · Roma ▾ › ----------
    @sec('D · Selector de días del Mapa')
    def _():
        D = dias('2027-01-19', 7)
        for W, mobile in ((390, True), (1280, False)):
            pg, errs = mk(b, W, 844 if mobile else 800, mobile); tag = f'{W} · D'
            setup(pg, 'roma', D[0], D[-1], assign=ASG, extra={'prefsDone': True})
            go(pg, mobile, 'map'); wait_ui(pg, 500)
            sel = '#daybar'
            chk(vis(pg, sel + ' .dpick') and pg.evaluate("document.querySelector('#daybar .seg, #daybar .segs') === null"), f'{tag}: el Mapa tiene el selector nuevo y ya no la tira de días')
            chk(dp_label(pg, sel) == 'Todos los días' and dp_off(pg, sel) == [True, False], f'{tag}: empieza en «Todos los días» (‹ apagada, › encendida)', (dp_label(pg, sel), dp_off(pg, sel)))
            tam = pg.evaluate("[...document.querySelectorAll('#daybar .dpb, #daybar .dpc')].map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })")
            chk(len(tam) == 3 and all(w >= 44 and h >= 44 for w, h in tam), f'{tag}: los tres botones del selector (‹, el día y ›) se pueden tocar con el dedo (≥ 44 px)', tam)
            if mobile:
                r = pg.evaluate("(() => { const a = document.querySelector('#daybar .dpick').getBoundingClientRect(), n = document.querySelector('.mapacts').getBoundingClientRect(); return {l: a.left, r: a.right, b: a.bottom, nt: n.top, w: innerWidth}; })()")
                chk(r['l'] >= 0 and r['r'] <= r['w'] and r['b'] <= r['nt'], f'{tag}: …entra en la pantalla y no pisa los botones de abajo', r)
            dp_click(pg, sel, 'next')
            chk(dp_label(pg, sel) == 'Día 1 · Roma' and dp_off(pg, sel) == [False, False], f'{tag}: › pasa a «Día 1 · Roma»', (dp_label(pg, sel), dp_off(pg, sel)))
            chk(pg.evaluate("(() => { const d = document.querySelector('#daybar .dpc .dot'); return !!d && getComputedStyle(d).backgroundColor !== 'rgba(0, 0, 0, 0)'; })()"), f'{tag}: …con el punto de color del día')
            for i in range(2, 8): dp_click(pg, sel, 'next')
            chk(dp_label(pg, sel) == 'Día 7 · Roma' and dp_off(pg, sel) == [False, True], f'{tag}: › sigue hasta el último día y ahí se apaga', (dp_label(pg, sel), dp_off(pg, sel)))
            pg.click(sel + ' .dpb.next', force=True); wait_ui(pg, 250)
            chk(dp_label(pg, sel) == 'Día 7 · Roma', f'{tag}: …y no pasa de largo')
            for i in range(7): dp_click(pg, sel, 'prev')
            chk(dp_label(pg, sel) == 'Todos los días' and dp_off(pg, sel) == [True, False], f'{tag}: ‹ vuelve día por día hasta «Todos los días»', dp_label(pg, sel))

            # la hoja «Seleccionar día»
            pg.click(sel + ' .dpc'); wait_ui(pg, 450)
            chk(modal_open(pg) and 'Seleccionar día' in sheet_text(pg) and vis(pg, '#modal .mclose'), f'{tag}: tocar el centro abre «Seleccionar día» (con ✕)', sheet_text(pg)[:60])
            esperado = [['Todos los días', '', True]] + [[f'Día {i + 1} · Roma', fecha(D[i]) + ' · ' + t, False] for i, t in enumerate(['2 lugares', '1 lugar', 'Día libre', '3 lugares', 'Día libre', 'Día libre', 'Día libre'])] + [['Ver solo el mapa', '', False]]
            h = [[a, c.replace(',', ''), e] for a, c, e in hoja(pg)]
            chk(h == esperado, f'{tag}: …lista Todos los días, cada día con su fecha y cantidad de lugares («Día libre» si no hay), y «Ver solo el mapa»', h)
            chk(pg.evaluate("!!document.querySelector('#modal .dsrow.on svg')"), f'{tag}: …la elegida lleva ✓')
            roles = pg.evaluate("({lista: document.querySelectorAll('#modal [role=listbox], #modal [role=option]').length, actual: [...document.querySelectorAll('#modal .dsrow')].filter(e => e.getAttribute('aria-current') === 'true').map(e => e.classList.contains('on')), filas: document.querySelectorAll('#modal .dsrow').length})")
            chk(roles['lista'] == 0 and roles['actual'] == [True], f'{tag}: …sin roles de lista (un lector de pantalla esperaría moverse con flechas) y la elegida marcada con aria-current', roles)
            pg.click('#modal .mclose'); wait_ui(pg, 350)
            chk(not modal_open(pg) and dp_label(pg, sel) == 'Todos los días', f'{tag}: la ✕ cierra sin cambiar el día')
            pg.click(sel + ' .dpc'); wait_ui(pg, 350)
            hoja_elegir(pg, 'Día 4 · Roma')
            chk(not modal_open(pg) and dp_label(pg, sel) == 'Día 4 · Roma' and dp_off(pg, sel) == [False, False], f'{tag}: elegir «Día 4» en la hoja lo pone directo (sin pasar por los otros)', dp_label(pg, sel))
            pg.click(sel + ' .dpc'); wait_ui(pg, 350)
            chk([r for r in hoja(pg) if r[2]][0][0] == 'Día 4 · Roma', f'{tag}: …y la hoja marca el día 4 con ✓')
            hoja_elegir(pg, 'Ver solo el mapa')
            chk(dp_label(pg, sel) == 'Ver solo el mapa' and dp_off(pg, sel) == [True, False], f'{tag}: «Ver solo el mapa»: ‹ apagada', (dp_label(pg, sel), dp_off(pg, sel)))
            dp_click(pg, sel, 'next')
            chk(dp_label(pg, sel) == 'Todos los días', f'{tag}: …y › va a «Todos los días»', dp_label(pg, sel))
            chk(not [e for e in errs if 'PAGEERR' in e], f'{tag}: sin errores de página', errs[:2])
            pg.context.close()

        # varias ciudades: elegir un día de otra ciudad lleva el mapa a esa ciudad
        for W, mobile in ((390, True), (1280, False)):
            pg, errs = mk(b, W, 844 if mobile else 800, mobile); tag = f'{W} · D2'
            setup(pg, 'roma', '2027-01-19', '2027-01-22', extra={'trip': LEGS2, 'prefsDone': True})
            go(pg, mobile, 'map'); wait_ui(pg, 500)
            sel = '#daybar'
            chk(dp_label(pg, sel) == 'Todos · Roma', f'{tag}: con varias ciudades, «Todos» dice la ciudad que se ve en el mapa', dp_label(pg, sel))
            pg.click(sel + ' .dpc'); wait_ui(pg, 350)
            h = [r[0] for r in hoja(pg)]
            chk(h == ['Todos · Roma', 'Día 1 · Roma', 'Día 2 · Roma', 'Día 3 · Venecia', 'Día 4 · Venecia', 'Ver solo el mapa'], f'{tag}: …y la hoja trae los días de las dos ciudades', h)
            hoja_elegir(pg, 'Día 3 · Venecia'); pg.wait_for_timeout(900)
            chk(dp_label(pg, sel) == 'Día 3 · Venecia', f'{tag}: elegir un día de Venecia lo pone', dp_label(pg, sel))
            ciudad = pg.evaluate("[...document.querySelectorAll('[data-cityname]')].filter(e => e.getClientRects().length).map(e => e.innerText)")
            chk(ciudad and all('Venecia' in c for c in ciudad), f'{tag}: …y el mapa pasa a Venecia (el botón de ciudad lo dice)', ciudad)
            dp_click(pg, sel, 'prev'); dp_click(pg, sel, 'prev')
            chk(dp_label(pg, sel) == 'Día 1 · Roma' or dp_label(pg, sel) == 'Día 2 · Roma', f'{tag}: ‹ cruza de Venecia a Roma', dp_label(pg, sel))
            chk(not [e for e in errs if 'PAGEERR' in e], f'{tag}: sin errores de página', errs[:2])
            pg.context.close()

    # ---------- E. El mismo selector en Mi viaje ----------
    @sec('E · Selector de días de Mi viaje')
    def _():
        D = dias('2027-01-19', 7)
        for W, mobile in ((390, True), (1280, False)):
            pg, errs = mk(b, W, 844 if mobile else 800, mobile); tag = f'{W} · E'
            setup(pg, 'roma', D[0], D[-1], assign=ASG, extra={'prefsDone': True})
            go(pg, mobile, 'trip'); wait_ui(pg, 400)
            sel = '#timeline'
            chk(vis(pg, sel + ' .dpick') and pg.evaluate("document.querySelector('#timeline .daytabs, #timeline .daytab') === null"), f'{tag}: Mi viaje tiene el selector nuevo y ya no la tira de pestañas')
            chk(dp_label(pg, sel) == 'Todos los días' and dp_off(pg, sel) == [True, False], f'{tag}: empieza en «Todos los días»', (dp_label(pg, sel), dp_off(pg, sel)))
            chk(pg.evaluate("document.querySelectorAll('#timeline .sumday').length") == 7, f'{tag}: …con los 7 días en la lista')
            dp_click(pg, sel, 'next')
            chk(dp_label(pg, sel) == 'Día 1 · Roma' and pg.evaluate("document.querySelectorAll('#timeline .sumday').length") == 0, f'{tag}: › muestra el día 1 (ya no la lista de todos)', dp_label(pg, sel))
            pg.click(sel + ' .dpc'); wait_ui(pg, 400)
            h = [[a, c.replace(',', ''), e] for a, c, e in hoja(pg)]
            esperado = [['Todos los días', '', False]] + [[f'Día {i + 1} · Roma', fecha(D[i]) + ' · ' + t, i == 0] for i, t in enumerate(['2 lugares', '1 lugar', 'Día libre', '3 lugares', 'Día libre', 'Día libre', 'Día libre'])]
            chk(h == esperado, f'{tag}: la hoja de Mi viaje trae los días con fecha y lugares, y NO trae «Ver solo el mapa»', h)
            hoja_elegir(pg, 'Día 4 · Roma')
            chk(dp_label(pg, sel) == 'Día 4 · Roma', f'{tag}: elegir «Día 4» lo abre directo', dp_label(pg, sel))
            go(pg, mobile, 'map'); wait_ui(pg, 500)
            chk(dp_label(pg, '#daybar') == 'Día 4 · Roma', f'{tag}: el día elegido se comparte con el Mapa', dp_label(pg, '#daybar'))
            pg.click('#daybar .dpc'); wait_ui(pg, 350); hoja_elegir(pg, 'Ver solo el mapa')
            go(pg, mobile, 'trip'); wait_ui(pg, 400)
            chk(dp_label(pg, sel) == 'Todos los días' and dp_off(pg, sel) == [True, False], f'{tag}: si en el Mapa estaba «Ver solo el mapa», Mi viaje muestra «Todos los días»', (dp_label(pg, sel), dp_off(pg, sel)))
            chk(not [e for e in errs if 'PAGEERR' in e], f'{tag}: sin errores de página', errs[:2])
            pg.context.close()

        # varias ciudades: las fichas de ciudad siguen filtrando y el selector cubre solo esa ciudad
        pg, errs = mk(b, 390, 844, True); tag = '390 · E2'
        setup(pg, 'roma', '2027-01-19', '2027-01-22', extra={'trip': LEGS2, 'prefsDone': True})
        go(pg, True, 'trip'); wait_ui(pg, 400)
        sel = '#timeline'
        pg.click(sel + ' .dpc'); wait_ui(pg, 350)
        chk([r[0] for r in hoja(pg)] == ['Todos los días', 'Día 1 · Roma', 'Día 2 · Roma', 'Día 3 · Venecia', 'Día 4 · Venecia'], f'{tag}: sin filtro, la hoja trae los días de las dos ciudades', [r[0] for r in hoja(pg)])
        pg.click('#modal .mclose'); wait_ui(pg, 300)
        pg.click(sel + ' .cfchip:has-text("Venecia")'); pg.wait_for_timeout(900)
        pg.click(sel + ' .dpc'); wait_ui(pg, 350)
        chk([r[0] for r in hoja(pg)] == ['Todos los días', 'Día 3 · Venecia', 'Día 4 · Venecia'], f'{tag}: con la ficha «Venecia», la hoja trae solo sus días', [r[0] for r in hoja(pg)])
        pg.click('#modal .mclose'); wait_ui(pg, 300)
        dp_click(pg, sel, 'next')
        chk(dp_label(pg, sel) == 'Día 3 · Venecia', f'{tag}: …y › va al primer día de Venecia', dp_label(pg, sel))
        chk(not [e for e in errs if 'PAGEERR' in e], f'{tag}: sin errores de página', errs[:2])
        pg.context.close()

    # ---------- F. Globos de ciudades en el Mapa (sin viaje) ----------
    @sec('F · Globos de ciudades')
    def _():
        for W, mobile in ((390, True), (1280, False)):
            pg, errs = mk(b, W, 844 if mobile else 800, mobile); tag = f'{W} · F'
            goto_guest(pg); pg.wait_for_timeout(1800)
            chk(en_dom(pg) == 0, f'{tag}: al arrancar (en Inicio) no hay ningún globo en la página: se crean solo cuando se ven', en_dom(pg))
            go(pg, mobile, 'map'); pg.wait_for_timeout(1800)
            chk(pines(pg) > 20, f'{tag}: sin viaje, al abrir el Mapa se ven los pines de la ciudad (como siempre)', pines(pg))
            chk(en_dom(pg) <= 5, f'{tag}: …y de cerca casi no hay globos en la página (solo los de ciudades que entran en pantalla)', en_dom(pg))
            chk('París' not in [g['nombre'] for g in globos(pg)], f'{tag}: …y la ciudad abierta no muestra su globo mientras se ve de cerca', [g['nombre'] for g in globos(pg)])
            alejar(pg, 3)
            chk(pines(pg) == 0, f'{tag}: al alejar, los pines se esconden (no queda «solo París»)', pines(pg))
            gs = globos(pg); nombres = [g['nombre'] for g in gs]
            chk('París' in nombres, f'{tag}: …y aparece el globo de cada ciudad, también París', nombres)
            par = [g for g in gs if g['id'] == 'paris']
            chk(par and par[0]['n'] == f"{lugares('paris')} lugares", f"{tag}: …con su cantidad de lugares ({lugares('paris')})", par)
            chk(not se_pisan(gs), f'{tag}: …y los globos no se pisan entre sí', se_pisan(gs))
            chk(en_dom(pg) == len(gs) and en_dom(pg) < 80, f'{tag}: …y en la página están solo los que se ven (no los 250): {en_dom(pg)}', (en_dom(pg), len(gs)))
            chk(pg.evaluate("(() => { const c = document.querySelector('#map .cgs'); return !!c && getComputedStyle(c).pointerEvents === 'none' && c.closest('.maplibregl-canvas-container') !== null; })()"), f'{tag}: …en una capa que deja pasar los toques al mapa (solo los globos reciben toques) y vive dentro del mapa')
            alejar(pg, 5)
            gs2 = globos(pg)
            chk(0 < len(gs2) < 250 and not se_pisan(gs2), f'{tag}: muy alejado se ordenan: aparecen solo los que entran, sin pisarse ({len(gs2)} de 250)', (len(gs2), se_pisan(gs2)))
            chk(en_dom(pg) == len(gs2) and en_dom(pg) < 80, f'{tag}: …y siguen estando en la página solo los que se ven ({en_dom(pg)})', (en_dom(pg), len(gs2)))
            otro = next((g for g in gs2 if g['id'] != 'paris'), None)
            chk(otro is not None, f'{tag}: …y hay globos de otras ciudades para tocar', [g['nombre'] for g in gs2])
            CHIP = "[...document.querySelectorAll('.citybtn .cn')].filter(e => e.getClientRects().length).map(e => e.textContent.trim())"
            if otro:
                # arrastrar desde arriba de un globo mueve el mapa: no es un toque, así que no abre esa ciudad (ni al soltar, que el globo queda bajo el dedo)
                cand = pg.evaluate("""(() => { const vw = innerWidth, vh = innerHeight; return [...document.querySelectorAll('#map .cg')].map(e => { const r = e.getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2, t = document.elementFromPoint(x, y); return { id: e.dataset.city, nombre: e.querySelector('b').innerText.trim(), x, y, l: r.left, t: r.top, libre: !!(t && t.closest('.cg') === e), d: Math.hypot(x - vw / 2, y - vh / 2) }; }).filter(c => c.libre && c.id !== 'paris').sort((a, b) => a.d - b.d); })()""")
                chk(len(cand) > 0, f'{tag}: …hay un globo de otra ciudad al alcance para arrastrar desde él', [g['nombre'] for g in gs2])
                if cand:
                    gp = cand[0]; antes = {g['id']: g for g in globos(pg)}
                    pg.mouse.move(gp['x'], gp['y']); pg.mouse.down(); pg.mouse.move(gp['x'] + 40, gp['y'] + 24, steps=8); pg.wait_for_timeout(300); pg.mouse.up(); pg.wait_for_timeout(600)
                    # v58.69: se mira que acompañen todos los globos que siguen en pantalla, no solo el tocado. Al correrse el mapa puede aparecer uno con más lugares que tape
                    # al tocado (regla del mapa: si dos se pisan queda el de más lugares): a 390, Milán sale de la pantalla, aparece Ginebra (54) y tapa a Lyon (52; antes 56).
                    desp = {g['id']: g for g in globos(pg)}; siguen = [i for i in antes if i in desp]; corr = {i: (round(desp[i]['l'] - antes[i]['l']), round(desp[i]['t'] - antes[i]['t'])) for i in siguen}
                    chk(len(siguen) >= 5 and all(abs(x - 40) <= 8 and abs(y - 24) <= 8 for x, y in corr.values()), f"{tag}: arrastrar desde el globo de {gp['nombre']} mueve el mapa (los globos acompañan)", corr)
                    chip0 = pg.evaluate(CHIP)
                    chk(chip0 and all('París' in c for c in chip0) and not any(gp['nombre'] in c for c in chip0), f"{tag}: …y no abre {gp['nombre']} (arrastrar no es tocar)", chip0)
                pg.click(f"#map .cg[data-city={otro['id']}]"); pg.wait_for_timeout(3500)
                chip = pg.evaluate(CHIP)
                chk(chip and all(otro['nombre'] in c for c in chip), f"{tag}: tocar el globo de {otro['nombre']} lleva el mapa a esa ciudad (el botón de ciudad la nombra)", chip)
                chk(pines(pg) > 5, f'{tag}: …y salen los pines de esa ciudad', pines(pg))
                chk(otro['nombre'] not in [g['nombre'] for g in globos(pg)], f"{tag}: …y su globo se esconde mientras la mirás de cerca")
                # con el teclado: se llega a un globo con Tab (a uno de OTRA ciudad que la abierta), se ve dónde está el foco, Enter abre su ciudad y el foco no se pierde
                alejar(pg, 6)
                pg.focus('#map canvas'); foco = None
                for _ in range(8):
                    pg.keyboard.press('Tab'); pg.wait_for_timeout(120)
                    foco = pg.evaluate("""(() => { const a = document.activeElement; if (!a || !a.classList.contains('cg')) return null; const s = getComputedStyle(a); return { id: a.dataset.city, nombre: a.querySelector('b').innerText.trim(), estilo: s.outlineStyle, ancho: parseFloat(s.outlineWidth) }; })()""")
                    if foco and foco['id'] != otro['id']: break
                chk(foco is not None and foco['id'] != otro['id'], f'{tag}: con el teclado (Tab desde el mapa) se llega a un globo de otra ciudad que la abierta', foco)
                chk(foco is not None and foco['estilo'] != 'none' and foco['ancho'] >= 2, f'{tag}: …y se ve dónde está el foco (contorno)', foco)
                if foco:
                    pg.keyboard.press('Enter'); pg.wait_for_timeout(3500)
                    chip2 = pg.evaluate(CHIP)
                    chk(chip2 and all(foco['nombre'] in c for c in chip2) and not any(otro['nombre'] in c for c in chip2), f"{tag}: …y Enter abre la ciudad del globo ({foco['nombre']})", chip2)
                    activo = pg.evaluate("document.activeElement ? document.activeElement.tagName : null")
                    chk(activo == 'CANVAS', f'{tag}: …y el foco no se pierde cuando el globo se esconde (queda en el mapa)', activo)
                # los botones del mapa (+, −, ubicación) van por encima de los globos: con un globo justo debajo del «−», el toque tiene que llegar al botón
                alejar(pg, 6)
                pos = pg.evaluate("""(() => { const b = document.querySelector('.maplibregl-ctrl-zoom-out'); if (!b) return null; const r = b.getBoundingClientRect(); return { bx: (r.left + r.right) / 2, by: (r.top + r.bottom) / 2 }; })()""")
                gl = pg.evaluate("""(() => { const vw = innerWidth, vh = innerHeight; return [...document.querySelectorAll('#map .cg')].map(e => { const r = e.getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2, t = document.elementFromPoint(x, y); return { id: e.dataset.city, x, y, libre: !!(t && t.closest('.cg') === e), d: Math.hypot(x - vw / 2, y - vh / 2) }; }).filter(c => c.libre).sort((a, b) => a.d - b.d); })()""")
                chk(bool(pos) and len(gl) > 0, f'{tag}: …hay un globo para llevar debajo del botón «−» del mapa', (pos, len(gl)))
                if pos and gl:
                    pg.mouse.move(gl[0]['x'], gl[0]['y']); pg.mouse.down(); pg.mouse.move(pos['bx'], pos['by'], steps=10); pg.wait_for_timeout(300)
                    res = pg.evaluate("""(p) => { const t = document.elementFromPoint(p.bx, p.by); const cubre = [...document.querySelectorAll('#map .cg')].some(e => { const r = e.getBoundingClientRect(); return r.left <= p.bx && p.bx <= r.right && r.top <= p.by && p.by <= r.bottom; }); return { cubre, boton: !!(t && t.closest('.maplibregl-ctrl-zoom-out')), globo: !!(t && t.closest('.cg')) }; }""", pos)
                    pg.mouse.up(); pg.wait_for_timeout(500)
                    chk(res['cubre'], f'{tag}: …y un globo quedó justo debajo del botón «−» (la prueba es de verdad)', res)
                    chk(res['boton'] and not res['globo'], f'{tag}: …y el botón «−» sigue por encima del globo (el toque llega al botón, no al globo)', res)
            chk(not [e for e in errs if 'PAGEERR' in e], f'{tag}: sin errores de página', errs[:2])
            pg.context.close()

        # con viaje, el mapa queda como hoy: sin globos y con los pines aunque alejes
        pg, errs = mk(b, 390, 844, True); tag = '390 · F2'
        setup(pg, 'roma', '2027-01-19', '2027-01-25', assign=ASG, extra={'prefsDone': True})
        go(pg, True, 'map'); pg.wait_for_timeout(1500)
        alejar(pg, 6)
        chk(len(globos(pg)) == 0 and en_dom(pg) == 0, f'{tag}: con un viaje no hay globos de ciudades (ni escondidos en la página)', (len(globos(pg)), en_dom(pg)))
        chk(pines(pg) > 20, f'{tag}: …y los pines siguen a la vista aunque alejes', pines(pg))
        chk(not [e for e in errs if 'PAGEERR' in e], f'{tag}: sin errores de página', errs[:2])
        pg.context.close()
    b.close()
print('PAGEERR total: 0')
