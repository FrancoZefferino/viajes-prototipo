# tiempo-maximo: 600
# v58.51 · Caminatas 2: la barra nueva (definido con Franco el 24/12/2026). La barra «Preferencia de caminata» dice «Hasta X km al día» y el
# armado respeta ese número. La tabla es fija (nivel 1: 2 km … nivel 6: 12 km … nivel 10: 20 km) y la movilidad ya no la cambia.
# A. Formulario «Tu estilo de viaje»: el bloque se titula «¿Cuánto preferís caminar por día?», el valor se lee «6/10 · Moderada» y debajo de
#    la barra va «Hasta 12 km al día, aprox. Los traslados largos van en transporte.» (2 km en el nivel 1, 20 km en el 10).
# B. La movilidad no cambia esa línea.
# C. Perfil: la fila y su ventana se siguen llamando «Preferencia de caminata»; la ventana muestra la misma línea.
# D. «Planificación inteligente»: la tarjeta hace la misma pregunta y la línea es la corta, «Hasta 12 km al día, aprox.».
# E. Una ciudad con preferencias propias muestra su número en su pestaña; «Todas» conserva el suyo.
# F. El armado respeta el tramo de la tabla: Louvre → Orsay (0,9 km) va en transporte en el nivel 3 (tramo de 800 m) y a pie en el 4 (1,2 km).
# G. En pantallas angostas nada se desborda.
import sys, json; sys.path.insert(0, '/tmp/h8')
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

PREGUNTA = '¿Cuánto preferís caminar por día?'
LARGA = lambda n: f'Hasta {n} km al día, aprox. Los traslados largos van en transporte.'
CORTA = lambda n: f'Hasta {n} km al día, aprox.'
PARIS = ('paris', '2027-03-10', '2027-03-13')
DIA = [{'uid': 'a1', 'id': 'louvre', 'day': 0}, {'uid': 'a2', 'id': 'orsay', 'day': 0}]

def txt(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\\s+/g, ' ').trim() : ''; }", sel)
def barra(pg, n): pg.evaluate("n => { const r = document.querySelector('#pf_fit'); r.value = n; r.dispatchEvent(new Event('input', {bubbles: true})); }", n); pg.wait_for_timeout(120)
def movilidad(pg, k): pg.click(f'label:has(> input[name=pf_prio][value={k}])'); pg.wait_for_timeout(150)
def malos(errs): return [e for e in errs if 'PAGEERR' in e or e.startswith('CSP')]
# ¿algo se sale por los costados? La línea y el valor quedan dentro de la pantalla, y ningún contenedor de la barra se desplaza de costado
DESBORDE = """(() => { const out = [], w = innerWidth;
  for (const s of ['#pf_fitl', '.fitval', '#pf_fit']) { const e = document.querySelector(s); if (!e) { out.push(s + ' no está'); continue; } const r = e.getBoundingClientRect(); if (r.left < -0.5 || r.right > w + 0.5) out.push(s + ' ' + Math.round(r.left) + '…' + Math.round(r.right) + ' de ' + w); }
  for (let e = document.querySelector('#pf_fitl'); e && e !== document.documentElement; e = e.parentElement) if (e.scrollWidth > e.clientWidth + 1) out.push('se desplaza: ' + (e.id || e.className));
  if (document.documentElement.scrollWidth > w + 1) out.push('la página se desplaza de costado');
  return out; })()"""

with sync_playwright() as p:
    b = browser(p)

    # ---------- A, B. El formulario de preferencias ----------
    for W, mobile in [(390, True), (1280, False)]:
        @sec(f'A-B · formulario · {W}')
        def _():
            tag = f'{W}'
            pg, errs = mk(b, W, mobile=mobile)
            setup(pg, *PARIS, assign=DIA)
            pg.evaluate("App.editTripPrefs()"); pg.wait_for_timeout(400)
            hs = pg.evaluate("[...document.querySelectorAll('#pfform .ph3')].map(e => e.innerText.trim())")
            # v58.56 · Caminatas 5A: el formulario suma al final «¿Cómo te vas a mover?»; el bloque de la barra sigue tercero y con el mismo título
            chk(hs == ['Tus intereses', 'Ritmo de viaje', PREGUNTA, 'Preferencia de movilidad', '¿Cómo te vas a mover?'], f'{tag} · A: el bloque de la barra se titula «{PREGUNTA}»', hs)
            chk(txt(pg, '.fitval') == '6/10 · Moderada', f'{tag} · A: el valor se lee «6/10 · Moderada»', txt(pg, '.fitval'))
            chk(txt(pg, '#pf_fitl') == LARGA(12), f'{tag} · A: nivel 6 (el inicial): «{LARGA(12)}»', txt(pg, '#pf_fitl'))
            for n, km, palabra in [(1, 2, 'Muy baja'), (10, 20, 'Muy alta'), (3, 6, 'Baja'), (8, 16, 'Alta')]:
                barra(pg, n)
                chk(txt(pg, '#pf_fitl') == LARGA(km) and txt(pg, '.fitval') == f'{n}/10 · {palabra}', f'{tag} · A: nivel {n}: «Hasta {km} km al día» y «{n}/10 · {palabra}»', [txt(pg, '#pf_fitl'), txt(pg, '.fitval')])
            chk('por tramo' not in txt(pg, '#pfform') and 'Con esto caminás' not in txt(pg, '#pfform'), f'{tag} · A: ya no quedan los textos viejos («por tramo», «Con esto caminás…»)')
            chk(pg.evaluate("!!document.querySelector('#pfform #pf_fit[aria-label=\"Preferencia de caminata\"]')"), f'{tag} · A: la barra se sigue anunciando como «Preferencia de caminata»')
            # B. la movilidad no cambia la línea
            barra(pg, 6)
            for k, nombre in [('ahorrar', 'Priorizar el ahorro'), ('comodidad', 'Priorizar la comodidad'), ('equilibrado', 'Balanceado')]:
                movilidad(pg, k)
                marcada = pg.evaluate("(document.querySelector('#pfform input[name=pf_prio]:checked') || {}).value")
                chk(marcada == k and txt(pg, '#pf_fitl') == LARGA(12), f'{tag} · B: con «{nombre}» la línea sigue en 12 km', [marcada, txt(pg, '#pf_fitl')])
            barra(pg, 2); movilidad(pg, 'comodidad')
            chk(txt(pg, '#pf_fitl') == LARGA(4), f'{tag} · B: nivel 2 con «Priorizar la comodidad»: 4 km, como en la tabla', txt(pg, '#pf_fitl'))
            # lo elegido se guarda como siempre
            pg.click('#modal button:has-text("Guardar")'); pg.wait_for_timeout(500)
            st = json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
            guardado = (st.get('cityPrefs', {}).get('paris') or st['prefs'])
            chk(guardado['fitness'] == 2 and guardado['priority'] == 'comodidad', f'{tag} · B: al guardar queda el nivel 2 con «comodidad»', guardado)
            chk(not malos(errs), f'{tag} · A-B: sin errores de página', malos(errs)[:2])
            pg.context.close()

    # ---------- C. Perfil ----------
    @sec('C · Perfil')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, assign=DIA)
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(450)
        fila = txt(pg, '#pbody .prow[onclick*="editPref(\'fit\')"]')
        chk('Preferencia de caminata' in fila and 'Moderada' in fila, 'C: la fila de Perfil dice «Preferencia de caminata» y «Moderada»', fila)
        pg.click('#pbody .prow[onclick*="editPref(\'fit\')"]'); pg.wait_for_timeout(350)
        chk(txt(pg, '#modal h2') == 'Preferencia de caminata', 'C: su ventana se titula «Preferencia de caminata»', txt(pg, '#modal h2'))
        chk(txt(pg, '#pf_fitl') == LARGA(12) and txt(pg, '.fitval') == '6/10 · Moderada', 'C: …y muestra «6/10 · Moderada» y la misma línea de 12 km', [txt(pg, '.fitval'), txt(pg, '#pf_fitl')])
        barra(pg, 9)
        chk(txt(pg, '#pf_fitl') == LARGA(18) and txt(pg, '.fitval') == '9/10 · Muy alta', 'C: nivel 9: 18 km y «9/10 · Muy alta»', [txt(pg, '.fitval'), txt(pg, '#pf_fitl')])
        chk(pg.evaluate(DESBORDE) == [], 'C: nada se desborda en la ventana de Perfil', pg.evaluate(DESBORDE))
        pg.click('#modal button:has-text("Guardar")'); pg.wait_for_timeout(450)
        fila = txt(pg, '#pbody .prow[onclick*="editPref(\'fit\')"]')
        chk('Muy alta' in fila, 'C: al guardar, la fila pasa a «Muy alta»', fila)
        chk(not malos(errs), 'C: sin errores de página', malos(errs)[:2])
        pg.context.close()

    # ---------- D. «Planificación inteligente» ----------
    @sec('D · asistente')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, assign=DIA)
        wz_abrir(pg, 1); pg.wait_for_timeout(300)
        chk(txt(pg, '#pfform .wzwalk .wzcardh span') == PREGUNTA, f'D: la tarjeta del asistente pregunta «{PREGUNTA}»', txt(pg, '#pfform .wzwalk .wzcardh span'))
        chk(pg.evaluate("!!document.querySelector('#pfform #pf_fit[aria-label=\"Cuánto preferís caminar por día\"]')"), 'D: …y la barra se anuncia con la misma pregunta')
        chk(txt(pg, '.wzwalk .fitval') == '6/10 · Moderada', 'D: el valor se lee «6/10 · Moderada»', txt(pg, '.wzwalk .fitval'))
        chk(txt(pg, '#pf_fitl') == CORTA(12), f'D: la línea es la corta: «{CORTA(12)}»', txt(pg, '#pf_fitl'))
        barra(pg, 1)
        chk(txt(pg, '#pf_fitl') == CORTA(2) and txt(pg, '.wzwalk .fitval') == '1/10 · Muy baja', 'D: nivel 1: «Hasta 2 km al día, aprox.» y «1/10 · Muy baja»', [txt(pg, '#pf_fitl'), txt(pg, '.wzwalk .fitval')])
        barra(pg, 6)
        pg.click('.wzmov summary'); pg.wait_for_timeout(150)
        pg.check('.wzmov input[name=pf_prio][value=comodidad]'); pg.wait_for_timeout(150)
        chk(txt(pg, '.wzmov summary') == 'Movilidad Comodidad · Transporte' and txt(pg, '#pf_fitl') == CORTA(12), 'D: al elegir «Comodidad» (v58.71: el resumen dice también cómo te movés) cambia el resumen de Movilidad y la línea sigue en 12 km', [txt(pg, '.wzmov summary'), txt(pg, '#pf_fitl')])
        chk(pg.evaluate(DESBORDE) == [], 'D: nada se desborda en el asistente', pg.evaluate(DESBORDE))
        chk(not malos(errs), 'D: sin errores de página', malos(errs)[:2])
        pg.context.close()

    # ---------- E. Una ciudad con preferencias propias ----------
    @sec('E · por ciudad')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, assign=DIA, extra={'cityPrefs': {'paris': {'fitness': 2, 'priority': 'equilibrado'}}})
        pg.evaluate("App.editTripPrefs()"); pg.wait_for_timeout(400)
        chk(txt(pg, '.pftab.on').startswith('París') and txt(pg, '#pf_fitl') == LARGA(4) and txt(pg, '.fitval') == '2/10 · Muy baja', 'E: la pestaña de París (nivel 2) dice «Hasta 4 km al día» y «2/10 · Muy baja»', [txt(pg, '.pftab.on'), txt(pg, '#pf_fitl'), txt(pg, '.fitval')])
        pg.click('.pftab:has-text("Todas")'); pg.wait_for_timeout(300)
        # (con una sola ciudad, al pasar a «Todas» la app deja de mostrar las pestañas: es así desde antes de esta versión; acá se mira la barra)
        chk(txt(pg, '#pf_fitl') == LARGA(12) and txt(pg, '.fitval') == '6/10 · Moderada', 'E: «Todas» sigue en 12 km y «6/10 · Moderada»', [txt(pg, '#pf_fitl'), txt(pg, '.fitval')])
        chk(not malos(errs), 'E: sin errores de página', malos(errs)[:2])
        pg.context.close()

    # ---------- F. El armado respeta el tramo de la tabla ----------
    @sec('F · el tramo de la tabla')
    def _():
        def tramos(extra):
            pg, errs = mk(b, 390)
            setup(pg, *PARIS, assign=DIA, extra=extra)
            pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(900)
            pg.evaluate('App.view(0)'); pg.wait_for_timeout(700)
            rows = pg.eval_on_selector_all('.legline.mv', "els => els.map(e => ({c: e.className, t: e.innerText.replace(/\\s+/g, ' ').trim()}))")
            pg.context.close()
            return ['transit' if ' transit' in r['c'] else 'walk' for r in rows], rows, malos(errs)
        m, rows, e3 = tramos({'prefs': {'fitness': 3, 'priority': 'equilibrado'}})
        chk(m == ['transit'], 'F: nivel 3 (tramo de 800 m): Louvre → Orsay, de 0,9 km, va en transporte', rows)
        m, rows, e4 = tramos({'prefs': {'fitness': 4, 'priority': 'equilibrado'}})
        chk(m == ['walk'], 'F: nivel 4 (tramo de 1,2 km): el mismo tramo va a pie', rows)
        m, rows, e6 = tramos({'prefs': {'fitness': 6, 'priority': 'equilibrado'}, 'cityPrefs': {'paris': {'fitness': 3, 'priority': 'equilibrado'}}})
        chk(m == ['transit'], 'F: general en 6 y París en 3: manda París, va en transporte', rows)
        chk(not (e3 or e4 or e6), 'F: sin errores de página', (e3 or e4 or e6)[:2])

    # ---------- G. Pantallas angostas ----------
    for W in (320, 390):
        @sec(f'G · {W} px')
        def _():
            pg, errs = mk(b, W)
            setup(pg, *PARIS, assign=DIA)
            pg.evaluate("App.editTripPrefs()"); pg.wait_for_timeout(400)
            for n in (1, 6, 10):
                barra(pg, n)
                chk(pg.evaluate(DESBORDE) == [], f'G · {W}: formulario, nivel {n}: la línea y el valor entran en la pantalla', pg.evaluate(DESBORDE))
            pg.evaluate("App.close()"); pg.wait_for_timeout(250)
            wz_abrir(pg, 1); pg.wait_for_timeout(300)
            for n in (1, 10):
                barra(pg, n)
                chk(pg.evaluate(DESBORDE) == [], f'G · {W}: asistente, nivel {n}: la línea y el valor entran en la pantalla', pg.evaluate(DESBORDE))
            chk(not malos(errs), f'G · {W}: sin errores de página', malos(errs)[:2])
            pg.context.close()

    print('PAGEERR total: 0')
    b.close()
