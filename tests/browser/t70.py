# tiempo-maximo: 600
# v58.52 · Extensión Caminatas 2: pausas entre lugares (definido con Franco el 24 y el 25/12/2026).
# «Agregar una pausa» pregunta entre qué lugares va, cuánto dura (de a 15 minutos, hasta 4 horas) y, si se quiere, un nombre. Se pueden poner
# varias por día (una por hueco). La pausa no reordena el día: queda pegada al lugar de antes y corre las horas de lo que sigue.
# A. Agregar: el ejemplo de Franco (Inválidos, pausa, Campo de Marte, Torre Eiffel, Trocadero, pausa, Arco del Triunfo).
# B. Dos pausas el mismo día; una sola por hueco.
# C. Cambiar, cerrar sin guardar y quitar.
# D. Si por la pausa se pierde una visita, la ventana avisa y da a elegir: la duración más larga que entra, «solo por fuera» (si ese lugar se puede
#    ver por fuera y eso lo arregla) o dejar la pausa así. Si se deja, el día lo sigue avisando en la fila de la pausa, con las mismas salidas.
# E. Un viaje que ya tenía la pausa por horario de antes la conserva y la puede eliminar; no se puede crear ni cambiar.
# F. El texto y el PDF llevan cada pausa debajo de su lugar. G. Al recargar siguen ahí. H. El enlace las lleva y quien lo guarda las conserva.
# I. El asistente: «Completar» no las toca; «Replanificar» las deja pegadas a su lugar (si el lugar ya no está, lo avisa).
# J. Nada se desborda a 390 ni a 1280. K. Con un solo lugar no hay dónde. L. Después del último lugar no cuenta, y la fila lo dice.
# M. El nombre se muestra como texto (no como HTML). N. Modo Viaje abre sin errores. O. «Dejar una sola» conserva la pausa.
# P. Mover el lugar de día (desde su ficha o en Modo Viaje) lleva su pausa. Q. Si el día termina tarde, el aviso también propone acortar una pausa.
# De la revisión independiente (25/12/2026):
# I4. El asistente no saca ni cambia un lugar por culpa de una pausa: si algo no entra por ella, queda y lo avisa al terminar.
# I5. Si el lugar con pausa sigue en otro día, el aviso de «se quitó la pausa» no dice que el lugar ya no está en el itinerario.
# R. En un día de cambio de ciudad, la pausa de la primera ciudad también corre la segunda: avisa lo que se pierde allá y ofrece las mismas salidas.
# S. Compartir un paseo en tramos con un lugar en su camino y dos pausas: ninguna se pierde ni cambia de hora (texto y enlace).
import sys, json, re, subprocess, tempfile, datetime; sys.path.insert(0, '/tmp/h8')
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

PARIS = ('paris', '2027-03-10', '2027-03-12')   # el Día 1 es miércoles: abren el Louvre (cierra los martes) y Orsay (cierra los lunes)
ROMA = ('roma', '2027-01-20', '2027-01-22')
EJEMPLO = ['invalides', 'champdemars', 'eiffel', 'chaillot', 'arco']   # el día del ejemplo de Franco
OPERA = [{'uid': 'a1', 'id': 'louvre', 'day': 0, 'time': '09:30'}, {'uid': 'a2', 'id': 'wd-Q329948', 'day': 0}, {'uid': 'a3', 'id': 'garnier', 'day': 0}]   # Louvre → Palacio Real → Ópera Garnier (cierra a la tarde y se puede ver por fuera)
AP = lambda **k: {'excursions': [], 'must': [], 'exclude': [], 'strict': False, 'freeFirst': False, 'outsideFree': False, 'dayCap': None, **k}
TK = lambda i, id, d, h: {'id': i, 'placeId': id, 'date': d, 'time': h, 'provider': 'Tiqets', 'qty': 1, 'price': 16, 'cur': '€', 'code': 'X1', 'holder': 'Franco', 'files': []}
UTC = datetime.timezone.utc
TOTAL = []   # errores de página de toda la prueba

def vis(*ids, day=0, **pausas):
    """Visitas de un día, en ese orden. pausas: lugar=minutos o lugar=(minutos, nombre) (los guiones del id se escriben con _)."""
    out = []
    for i, x in enumerate(ids):
        a = {'uid': f'v{day}{i}', 'id': x, 'day': day}
        p = pausas.get(x.replace('-', '_'))
        if p is not None: a['pause'] = {'m': p[0], 'n': p[1]} if isinstance(p, tuple) else {'m': p}
        out.append(a)
    return out

T = "const t = e => e ? e.innerText.replace(/\\u00a0/g, ' ').replace(/\\s+/g, ' ').trim() : '';"
FILAS = "(() => { " + T + """ return [...document.querySelectorAll('#timeline .stop, #timeline .pauserow')].map(e => e.classList.contains('pauserow')
  ? { pz: e.dataset.pz, off: e.classList.contains('off'), label: t(e.querySelector('.pzlabel')), info: t(e.querySelector('.pzinfo')), warn: t(e.querySelector('.pzwarn')), btns: [...e.querySelectorAll('button')].map(x => t(x)) }
  : { id: e.dataset.root, name: t(e.querySelector('h4')), when: t(e.querySelector('.when')), extra: t(e.querySelector('.sextra')) }); })()"""
def filas(pg): return pg.evaluate(FILAS)
def paradas(pg): return [f for f in filas(pg) if 'id' in f]
def pausas(pg): return [f for f in filas(pg) if 'pz' in f]
def orden(pg): return [f.get('id') or 'pz:' + f['pz'] for f in filas(pg)]
def hhmm(s): return int(s[:2]) * 60 + int(s[3:5])
def horas(f):
    """De la línea «Llegada … · Comienzo … · Duración … · Salida …»: (llegada, comienzo, salida) en minutos."""
    w = f['when']; a = hhmm(re.search(r'Llegada (\d\d:\d\d)', w).group(1)); c = re.search(r'Comienzo (\d\d:\d\d)', w)
    return (a, hhmm(c.group(1)) if c else a, hhmm(re.search(r'(?:Salida|Fin) (\d\d:\d\d)', w).group(1)))
def tabla(pg): return {f['id']: horas(f) for f in paradas(pg)}
def nombres(pg): return {f['id']: f['name'] for f in paradas(pg)}
def fm(m): return f'{m // 60 % 24:02d}:{m % 60:02d}'
def dur(m): h, r = divmod(m, 60); return (f'{h} h' + (f' {r} min' if r else '')) if h else f'{r} min'
def minutos(s): m = re.fullmatch(r'(?:(\d+) h)? ?(?:(\d+) min)?', s.strip()); return int(m.group(1) or 0) * 60 + int(m.group(2) or 0)
def corre(a, k): return tuple(x + k for x in a)
def txt(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\\u00a0/g, ' ').replace(/\\s+/g, ' ').trim() : ''; }", sel)
def hay(pg, sel): return pg.evaluate("s => !!document.querySelector(s)", sel)
def visible(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }", sel)   # se ve de verdad (no alcanza con el atributo hidden)
def cartel(pg): return pg.evaluate("document.querySelector('#toast').textContent")
def final(pg):   # el aviso del final del armado: la ventana «Itinerario listo» o, si no la hay, el cartel de siempre
    return pg.evaluate("(() => { const d = document.querySelector('#dlgback.open #dlg'); return (d ? d.innerText + ' ' : '') + document.querySelector('#toast').textContent; })()").replace('\n', ' ')
def settle(pg):
    for _ in range(3):
        pg.evaluate("if (document.querySelector('#dlgback.open')) App.dlg(false)"); pg.wait_for_timeout(300)
        pg.evaluate("if (document.querySelector('#modal.open')) App.close()"); pg.wait_for_timeout(200)
ST = lambda pg: pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")
def visita(pg, id, day=None): return next((a for a in ST(pg)['assign'] if a['id'] == id and (day is None or a['day'] == day)), None)
def pausa_de(pg, id, day=None): v = visita(pg, id, day); return v.get('pause') if v else 'no está'
def dia(pg, d=0): pg.evaluate("App.tab('trip')"); pg.evaluate("d => App.view(d)", d); pg.wait_for_timeout(550)
def abierta(pg): return pg.evaluate("document.querySelector('#modal').classList.contains('open')")
def abrir(pg): pg.click('#timeline .cutbar button'); pg.wait_for_selector('#modal.open #pz_save', timeout=4000); pg.wait_for_timeout(150)
def cambiar(pg, lugar): pg.click(f'#timeline .pauserow[data-pz="{lugar}"] .pzedit'); pg.wait_for_selector('#modal.open #pz_save', timeout=4000); pg.wait_for_timeout(150)
def elegir(pg, lugar): pg.click(f'#modal label:has(> input[name=pz_gap][value="{lugar}"])'); pg.wait_for_timeout(150)
def elegido(pg): return pg.evaluate("(document.querySelector('#modal input[name=pz_gap]:checked') || {}).value || null")
def llenar(pg, lugar, m, nombre=None):
    elegir(pg, lugar); pg.select_option('#pz_min', str(m))
    if nombre is not None: pg.fill('#pz_name', nombre)
def guardar(pg): pg.click('#pz_save'); pg.wait_for_timeout(550)
def poner(pg, lugar, m, nombre=None): abrir(pg); llenar(pg, lugar, m, nombre); guardar(pg)
def huecos(pg): return pg.evaluate("(() => { " + T + " return [...document.querySelectorAll('#modal input[name=pz_gap]')].map(i => [i.value, t(i.closest('label')), i.checked]); })()")
def perdidas(pg): return pg.evaluate("(() => { " + T + " return [...document.querySelectorAll('#pz_lost > *')].map(e => t(e)); })()")
def malos(errs): return [e for e in errs if 'PAGEERR' in e or e.startswith('CSP')]
def cierre(pg, errs, tag):
    m = malos(errs); TOTAL.extend(m); chk(not m, f'{tag}: sin errores de página', m[:2]); pg.context.close()
AVISO = 'Con esta pausa te perdés algo'
# ¿algo se sale por los costados? Las filas de pausa y el botón quedan dentro de la lista del día; lo de la ventana, dentro de la ventana
DESBORDE = """(() => { const out = [];
  const dentro = (cont, sel) => { const c = document.querySelector(cont); if (!c) return; const R = c.getBoundingClientRect();
    for (const e of c.querySelectorAll(sel)) { const r = e.getBoundingClientRect(); if (r.width && (r.left < R.left - 0.5 || r.right > R.right + 0.5)) out.push((e.id || e.className || e.tagName) + ' ' + Math.round(r.left) + '…' + Math.round(r.right) + ' fuera de ' + cont + ' ' + Math.round(R.left) + '…' + Math.round(R.right)); } };
  dentro('#timeline', '.pauserow, .pauserow *, .cutbar, .cutbar *, .cutinfo, .cutold');
  dentro('#modal.open', '*');
  const m = document.querySelector('#modal.open'); if (m && m.scrollWidth > m.clientWidth + 1) out.push('la ventana se desplaza de costado');
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push('la página se desplaza de costado');
  return out.slice(0, 6); })()"""

with sync_playwright() as p:
    b = browser(p)

    # ---------- A, B, C. Agregar, dos pausas, cambiar y quitar ----------
    @sec('A-B-C · agregar, dos pausas, cambiar y quitar')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, assign=vis(*EJEMPLO))
        dia(pg)
        chk(txt(pg, '#timeline .cutbar button') == 'Agregar una pausa' and txt(pg, '#timeline .cutbar .small') == 'Entre dos lugares: un café, un almuerzo, un descanso.',
            'A1: el botón «Agregar una pausa» dice para qué es: «Entre dos lugares: un café, un almuerzo, un descanso.»', txt(pg, '#timeline .cutbar'))
        N = nombres(pg); H0 = tabla(pg)
        chk(orden(pg) == EJEMPLO, 'A1: el día del ejemplo queda en el orden del ejemplo, y todavía sin pausas', orden(pg))
        abrir(pg)
        chk(txt(pg, '#modal .tag') == 'Agregar una pausa' and txt(pg, '#modal h2') == 'Día 1 · Pausa entre lugares', 'A2: se abre la ventana «Día 1 · Pausa entre lugares»', [txt(pg, '#modal .tag'), txt(pg, '#modal h2')])
        pregs = pg.evaluate("[...document.querySelectorAll('#modal .pzq')].map(e => e.innerText.trim())")
        chk(pregs == ['¿Entre qué lugares?', '¿Cuánto dura?', 'Nombre (opcional)'], 'A2: pregunta tres cosas: entre qué lugares, cuánto dura y un nombre opcional', pregs)
        hs = huecos(pg)
        chk(hs == [[EJEMPLO[i], f'Después de {N[EJEMPLO[i]]} · antes de {N[EJEMPLO[i + 1]]}', i == 0] for i in range(4)], 'A2: ofrece los cuatro huecos del día, en orden, y arranca en el primero', hs)
        ops = pg.evaluate("[...document.querySelectorAll('#pz_min option')].map(o => [o.value, o.textContent.trim()])")
        chk([o[0] for o in ops] == [str(m) for m in range(15, 241, 15)], 'A2: la duración va de a 15 minutos, de 15 minutos a 4 horas (16 opciones)', ops)
        chk(all(o[1] == dur(int(o[0])) for o in ops) and ops and ops[0][1] == '15 min' and ops[4][1] == '1 h 15 min' and ops[-1][1] == '4 h', 'A2: cada opción se lee «15 min», «1 h 15 min» … «4 h»', ops[:6])
        chk(pg.input_value('#pz_min') == '30', 'A2: arranca en 30 minutos', pg.input_value('#pz_min'))
        chk(pg.get_attribute('#pz_name', 'maxlength') == '30' and pg.get_attribute('#pz_name', 'placeholder') == 'Café, almuerzo, descanso…' and pg.input_value('#pz_name') == '', 'A2: el nombre es opcional, de hasta 30 letras, con la sugerencia «Café, almuerzo, descanso…»', [pg.get_attribute('#pz_name', 'maxlength'), pg.get_attribute('#pz_name', 'placeholder')])
        chk(txt(pg, '#pz_save') == 'Guardar pausa' and not visible(pg, '#pz_del'), 'A2: botón «Guardar pausa»; «Quitar la pausa» no se ofrece donde no hay una', [txt(pg, '#pz_save'), visible(pg, '#pz_del')])
        llenar(pg, 'invalides', 30, 'Tomar un café'); guardar(pg)
        chk(not abierta(pg), 'A3: al guardar, la ventana se cierra')
        chk(cartel(pg) == f'Día 1: pausa de 30 min después de {N["invalides"]}', 'A3: avisa «Día 1: pausa de 30 min después de …»', cartel(pg))
        chk(orden(pg) == ['invalides', 'pz:invalides', 'champdemars', 'eiffel', 'chaillot', 'arco'], 'A3: la pausa aparece entre el primer lugar y el segundo, y el orden del día no cambia', orden(pg))
        pz = pausas(pg)[0]; fin = H0['invalides'][2]; H1 = tabla(pg)
        chk(pz['label'] == 'Pausa · Tomar un café' and pz['info'] == f'30 min · de {fm(fin)} a {fm(fin + 30)}' and not pz['off'] and pz['btns'] == ['Cambiar'], 'A3: la fila dice «Pausa · Tomar un café», «30 min · de HH:MM a HH:MM» (desde que termina la visita) y tiene «Cambiar»', pz)
        chk(H1['invalides'] == H0['invalides'], 'A3: el lugar de antes de la pausa no se mueve', [H0['invalides'], H1['invalides']])
        chk(all(H1[i] == corre(H0[i], 30) for i in EJEMPLO[1:]), 'A3: todo lo que sigue se corre exactamente 30 minutos', [H0, H1])
        chk(pausa_de(pg, 'invalides') == {'m': 30, 'n': 'Tomar un café'}, 'A3: queda guardada en la visita de ese lugar', visita(pg, 'invalides'))
        chk(not hay(pg, '#timeline .daycheck') and not pz['warn'], 'A3: nada queda fuera de horario: sin avisos', pz)

        abrir(pg); hs = huecos(pg)
        chk(len(hs) == 4 and hs[0][1] == f'Después de {N["invalides"]} · antes de {N["champdemars"]} Ya tiene una pausa de 30 min' and [h[2] for h in hs] == [False, True, False, False], 'B1: el hueco que ya tiene pausa lo dice, y la ventana arranca en el primero libre', hs)
        llenar(pg, 'chaillot', 45); guardar(pg)
        chk(orden(pg) == ['invalides', 'pz:invalides', 'champdemars', 'eiffel', 'chaillot', 'pz:chaillot', 'arco'], 'B1: dos pausas el mismo día, cada una después de su lugar', orden(pg))
        H2 = tabla(pg); p2 = pausas(pg)[1]
        chk(p2['label'] == 'Pausa' and p2['info'] == f'45 min · de {fm(H2["chaillot"][2])} a {fm(H2["chaillot"][2] + 45)}', 'B1: sin nombre se llama «Pausa»', p2)
        chk(H2['chaillot'] == H1['chaillot'] and H2['arco'] == corre(H0['arco'], 75), 'B1: lo que sigue a la segunda pausa suma las dos (30 + 45 minutos)', [H0['arco'], H2['arco']])
        chk(pausa_de(pg, 'chaillot') == {'m': 45}, 'B1: se guarda sin nombre', visita(pg, 'chaillot'))
        abrir(pg); elegir(pg, 'invalides')
        chk(txt(pg, '#modal .tag') == 'Cambiar la pausa' and pg.input_value('#pz_min') == '30' and pg.input_value('#pz_name') == 'Tomar un café' and visible(pg, '#pz_del'), 'B2: al elegir un hueco que ya tiene pausa, la ventana pasa a «Cambiar la pausa», con sus datos y «Quitar la pausa»', [txt(pg, '#modal .tag'), pg.input_value('#pz_min'), pg.input_value('#pz_name'), visible(pg, '#pz_del')])
        elegir(pg, 'champdemars')
        chk(txt(pg, '#modal .tag') == 'Agregar una pausa' and pg.input_value('#pz_min') == '30' and pg.input_value('#pz_name') == '' and not visible(pg, '#pz_del'), 'B2: y al pasar a un hueco libre vuelve a «Agregar una pausa», en blanco', [txt(pg, '#modal .tag'), pg.input_value('#pz_min'), pg.input_value('#pz_name')])
        elegir(pg, 'invalides'); pg.select_option('#pz_min', '60'); guardar(pg)
        chk(len(pausas(pg)) == 2 and pausa_de(pg, 'invalides') == {'m': 60, 'n': 'Tomar un café'} and sum(1 for a in ST(pg)['assign'] if a.get('pause')) == 2, 'B2: guardar sobre un hueco con pausa la cambia: sigue habiendo una sola por hueco', [a for a in ST(pg)['assign'] if a.get('pause')])

        cambiar(pg, 'invalides')
        chk(elegido(pg) == 'invalides' and txt(pg, '#modal .tag') == 'Cambiar la pausa' and pg.input_value('#pz_min') == '60' and pg.input_value('#pz_name') == 'Tomar un café', 'C1: «Cambiar», en la fila, abre la ventana en esa pausa', [elegido(pg), pg.input_value('#pz_min'), pg.input_value('#pz_name')])
        pg.select_option('#pz_min', '15'); pg.fill('#pz_name', ''); guardar(pg)
        chk(pausas(pg)[0]['label'] == 'Pausa' and pausas(pg)[0]['info'].startswith('15 min · de ') and pausa_de(pg, 'invalides') == {'m': 15}, 'C1: se puede acortar y sacarle el nombre', [pausas(pg)[0], visita(pg, 'invalides')])
        cambiar(pg, 'invalides'); pg.select_option('#pz_min', '120'); pg.fill('#pz_name', 'No va'); pg.click('#modal .mclose'); pg.wait_for_timeout(350)
        chk(not abierta(pg) and pausa_de(pg, 'invalides') == {'m': 15} and pausas(pg)[0]['label'] == 'Pausa', 'C2: cerrar la ventana sin guardar no cambia nada', [visita(pg, 'invalides'), pausas(pg)[0]])
        cambiar(pg, 'invalides'); pg.click('#pz_del'); pg.wait_for_timeout(550)
        chk(not abierta(pg) and cartel(pg) == 'Día 1: pausa quitada', 'C3: «Quitar la pausa» la saca y avisa «Día 1: pausa quitada»', cartel(pg))
        H3 = tabla(pg)
        chk(orden(pg) == ['invalides', 'champdemars', 'eiffel', 'chaillot', 'pz:chaillot', 'arco'] and 'pause' not in visita(pg, 'invalides'), 'C3: desaparece su fila y la visita queda sin pausa', [orden(pg), visita(pg, 'invalides')])
        chk(all(H3[i] == H0[i] for i in EJEMPLO[:4]) and H3['arco'] == corre(H0['arco'], 45), 'C3: las horas vuelven a ser las de antes; la otra pausa sigue', [H0, H3])
        cierre(pg, errs, 'A-B-C')

    # ---------- D1. El aviso y «solo por fuera» ----------
    @sec('D1 · aviso: se pierde una visita; «solo por fuera»')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, assign=OPERA)
        dia(pg)
        N = nombres(pg); H0 = tabla(pg)
        chk(orden(pg) == ['louvre', 'wd-Q329948', 'garnier'], 'D1: el día queda Louvre → Palacio Real → Ópera Garnier', orden(pg))
        abrir(pg); llenar(pg, 'wd-Q329948', 240, 'Almuerzo largo'); guardar(pg)
        chk(abierta(pg) and txt(pg, '#modal h2') == AVISO, 'D1: con 4 horas antes de la Ópera, la ventana avisa en vez de guardar: «Con esta pausa te perdés algo»', txt(pg, '#modal h2'))
        chk('pause' not in visita(pg, 'wd-Q329948'), 'D1: todavía no se guardó nada', visita(pg, 'wd-Q329948'))
        ls = perdidas(pg); g = H0['garnier']
        chk(len(ls) == 1 and re.fullmatch(re.escape(f'Con una pausa de 4 h, la visita a «{N["garnier"]}» sería de {fm(g[1] + 240)} a {fm(g[2] + 240)} y cierra a las ') + r'\d\d:\d\d \(aprox\.\)\.', ls[0]) is not None,
            'D1: dice qué se pierde y por qué, y marca que ese horario no está confirmado: «Con una pausa de 4 h, la visita a «…» sería de HH:MM a HH:MM y cierra a las HH:MM (aprox.).»', ls)
        mb = re.fullmatch(r'Dejar la pausa en (.+)', txt(pg, '#pz_best')); B = minutos(mb.group(1)) if mb else 0
        chk(mb is not None and B % 15 == 0 and 15 <= B < 240 and mb.group(1) == dur(B), 'D1: recomienda una duración: «Dejar la pausa en …»', txt(pg, '#pz_best'))
        chk('Es lo más largo sin perder esa visita.' in txt(pg, '#modal'), 'D1: y aclara que es lo más largo sin perder esa visita', txt(pg, '#modal')[-300:])
        chk(txt(pg, '#pz_out') == f'Ver «{N["garnier"]}» solo por fuera' and txt(pg, '#pz_keep') == 'Dejar la pausa de 4 h' and txt(pg, '#pz_back') == 'Volver', 'D1: las otras salidas: «Ver «…» solo por fuera», «Dejar la pausa de 4 h» y «Volver»', [txt(pg, '#pz_out'), txt(pg, '#pz_keep'), txt(pg, '#pz_back')])
        pg.click('#pz_back'); pg.wait_for_timeout(300)
        chk(hay(pg, '#pz_save') and elegido(pg) == 'wd-Q329948' and pg.input_value('#pz_min') == '240' and pg.input_value('#pz_name') == 'Almuerzo largo', 'D1: «Volver» vuelve al formulario con lo que se había elegido', [elegido(pg), pg.input_value('#pz_min') if hay(pg, '#pz_min') else None])
        guardar(pg); pg.click('#pz_out'); pg.wait_for_timeout(550)
        v = visita(pg, 'wd-Q329948'); o = visita(pg, 'garnier')
        chk(not abierta(pg) and v.get('pause') == {'m': 240, 'n': 'Almuerzo largo'} and o.get('outside') is True, 'D1: «solo por fuera» guarda la pausa entera y pasa la Ópera a visita exterior', [v, o])
        chk(N['garnier'] in cartel(pg) and 'visita exterior' in cartel(pg) and 'pausa de 4 h' in cartel(pg), 'D1: el cartel dice las dos cosas', cartel(pg))
        chk(orden(pg) == ['louvre', 'wd-Q329948', 'pz:wd-Q329948', 'garnier'], 'D1: el día sigue en el mismo orden, con la pausa en su lugar', orden(pg))
        pz = pausas(pg)[0]; fin = tabla(pg)['wd-Q329948'][2]
        chk(pz['info'] == f'4 h · de {fm(fin)} a {fm(fin + 240)}' and not pz['warn'] and not hay(pg, '#timeline .daycheck') and 'Visita exterior' in paradas(pg)[2]['extra'], 'D1: la pausa dura las 4 horas, el día queda sin avisos y la Ópera figura como visita exterior', [pz, paradas(pg)[2]['extra'][:120]])
        cierre(pg, errs, 'D1')

    # ---------- D2, D3. «Dejar la pausa así», el aviso en el día y la duración recomendada ----------
    @sec('D2-D3 · dejar la pausa así; la duración recomendada')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, assign=OPERA)
        dia(pg)
        N = nombres(pg)
        poner(pg, 'wd-Q329948', 240)
        mb = re.fullmatch(r'Dejar la pausa en (.+)', txt(pg, '#pz_best')); B = minutos(mb.group(1)) if mb else 0
        pg.click('#pz_keep'); pg.wait_for_timeout(550)
        chk(not abierta(pg) and pausa_de(pg, 'wd-Q329948') == {'m': 240} and 'outside' not in visita(pg, 'garnier'), 'D2: «Dejar la pausa de 4 h» la guarda tal cual y no toca la visita', [visita(pg, 'wd-Q329948'), visita(pg, 'garnier')])
        pz = pausas(pg)[0]
        chk(pz['warn'] == f'Con esta pausa no entra «{N["garnier"]}».', 'D2: la fila de la pausa lo sigue avisando: «Con esta pausa no entra «…».»', pz)
        chk(pz['btns'] == ['Cambiar', f'Dejarla en {dur(B)}', f'Ver «{N["garnier"]}» solo por fuera'], 'D2: y ofrece ahí mismo las dos salidas', pz['btns'])
        chk(hay(pg, '#timeline .daycheck'), 'D2: la tarjeta del día también avisa que una visita no entra en su horario')
        chk(not hay(pg, '#timeline .pzday'), 'D2: con una sola pausa no hace falta el aviso de «las pausas de este día»', txt(pg, '#timeline .pzday'))
        pg.click('#timeline .pauserow .pzbest'); pg.wait_for_timeout(550)
        pz = pausas(pg)[0]
        chk(pausa_de(pg, 'wd-Q329948') == {'m': B} and not pz['warn'] and pz['btns'] == ['Cambiar'] and not hay(pg, '#timeline .daycheck'), 'D2: «Dejarla en …» acorta la pausa y los avisos se van', [visita(pg, 'wd-Q329948'), pz])
        cambiar(pg, 'wd-Q329948'); pg.select_option('#pz_min', str(B + 15)); guardar(pg)
        chk(abierta(pg) and txt(pg, '#modal h2') == AVISO and txt(pg, '#pz_best') == f'Dejar la pausa en {dur(B)}', 'D3: con 15 minutos más vuelve el aviso: la recomendada era la más larga que entra', [txt(pg, '#modal h2'), txt(pg, '#pz_best'), B])
        pg.click('#pz_best'); pg.wait_for_timeout(550)
        chk(not abierta(pg) and pausa_de(pg, 'wd-Q329948') == {'m': B} and not pausas(pg)[0]['warn'], 'D3: «Dejar la pausa en …», desde la ventana, guarda esa duración', visita(pg, 'wd-Q329948'))
        cambiar(pg, 'wd-Q329948'); pg.select_option('#pz_min', '240'); guardar(pg); pg.click('#pz_keep'); pg.wait_for_timeout(550)
        pg.click('#timeline .pauserow .pzout'); pg.wait_for_timeout(550)
        chk(visita(pg, 'garnier').get('outside') is True and pausa_de(pg, 'wd-Q329948') == {'m': 240} and not pausas(pg)[0]['warn'] and not hay(pg, '#timeline .daycheck'), 'D2: «Ver «…» solo por fuera», desde la fila, deja la pausa entera y saca el aviso', [visita(pg, 'garnier'), pausas(pg)[0]])
        cierre(pg, errs, 'D2-D3')

    # ---------- D4. Un museo o una entrada no se ofrecen «por fuera» ----------
    @sec('D4 · un museo o una entrada no se ofrecen «por fuera»')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, assign=vis('louvre', 'orsay'))
        dia(pg)
        N = nombres(pg)
        chk(orden(pg) == ['louvre', 'orsay'], 'D4: el día queda Louvre → Orsay', orden(pg))
        poner(pg, 'louvre', 240)
        chk(txt(pg, '#modal h2') == AVISO and N['orsay'] in ' '.join(perdidas(pg)) and hay(pg, '#pz_best') and hay(pg, '#pz_keep') and not hay(pg, '#pz_out'), 'D4: el Museo de Orsay no se puede ver por fuera: el aviso no ofrece esa salida', [perdidas(pg), hay(pg, '#pz_out')])
        pg.click('#pz_keep'); pg.wait_for_timeout(550)
        pz = pausas(pg)[0]
        chk(pz['warn'] == f'Con esta pausa no entra «{N["orsay"]}».' and len(pz['btns']) == 2 and pz['btns'][1].startswith('Dejarla en '), 'D4: en la fila tampoco: solo «Dejarla en …»', pz)
        cierre(pg, errs, 'D4 · museo')
        pg, errs = mk(b, 390)
        setup(pg, *ROMA, assign=vis('r-trevi', 'r-coliseo'), tickets=[TK('t1', 'r-coliseo', '2027-01-20', '11:00')])
        dia(pg)
        N = nombres(pg)
        chk(orden(pg) == ['r-trevi', 'r-coliseo'], 'D4: con entrada a las 11:00, el Coliseo va después de la Fontana', orden(pg))
        poner(pg, 'r-trevi', 240)
        ls = perdidas(pg)
        chk(txt(pg, '#modal h2') == AVISO and len(ls) == 1 and re.fullmatch(re.escape(f'Con una pausa de 4 h no llegás a «{N["r-coliseo"]}» a las 11:00: llegarías a las ') + r'\d\d:\d\d\.', ls[0]) is not None,
            'D4: con una entrada, el aviso habla de la hora de la entrada: «… no llegás a «…» a las 11:00: llegarías a las HH:MM.»', ls)
        chk(not hay(pg, '#pz_out') and hay(pg, '#pz_keep'), 'D4: una visita con entrada no se ofrece «por fuera»')
        pg.click('#pz_keep'); pg.wait_for_timeout(550)
        pz = pausas(pg)[0]
        chk(pz['warn'] == f'Con esta pausa no llegás a tiempo a «{N["r-coliseo"]}».' and not any('por fuera' in x for x in pz['btns']), 'D4: la fila avisa «Con esta pausa no llegás a tiempo a «…».»', pz)
        cierre(pg, errs, 'D4 · entrada')

    # ---------- D5. Varias pausas juntas ----------
    @sec('D5 · dos pausas largas: lo que se pierde por las dos juntas')
    def _():
        pg, errs = mk(b, 390)
        A = [dict(x) for x in OPERA]; A[0]['pause'] = {'m': 240}; A[1]['pause'] = {'m': 240, 'n': 'Almuerzo'}
        setup(pg, *PARIS, assign=A)
        dia(pg)
        N = nombres(pg)
        chk(len(pausas(pg)) == 2 and all(not f['off'] for f in pausas(pg)), 'D5: el día tiene dos pausas de 4 horas, antes de la Ópera', pausas(pg))
        chk(all(N['garnier'] not in f['warn'] for f in pausas(pg)), 'D5: ninguna de las dos filas dice que se pierde la Ópera (sacando una, la otra la sigue haciendo perder)', [f['warn'] for f in pausas(pg)])
        chk(txt(pg, '#timeline .pzday') == f'Con las pausas de este día no entra «{N["garnier"]}». Acortá o quitá alguna.', 'D5: lo avisa el día: «Con las pausas de este día no entra «…». Acortá o quitá alguna.»', txt(pg, '#timeline .pzday'))
        cambiar(pg, 'louvre'); pg.select_option('#pz_min', '15'); guardar(pg)
        if abierta(pg) and hay(pg, '#pz_keep'): pg.click('#pz_keep'); pg.wait_for_timeout(550)
        fila = next((f for f in pausas(pg) if f['pz'] == 'wd-Q329948'), {})
        chk(not hay(pg, '#timeline .pzday') and fila.get('warn') == f'Con esta pausa no entra «{N["garnier"]}».', 'D5: al acortar una, la otra pasa a explicarlo sola: lo dice su fila y el aviso del día se va', [txt(pg, '#timeline .pzday'), pausas(pg)])
        cierre(pg, errs, 'D5')

    # ---------- E. Un viaje con la pausa por horario de antes ----------
    @sec('E · la pausa por horario de antes')
    def _():
        CUT = {'cuts': {'L:0': {'s': 540, 'a': 780, 'b': 900, 'e': 1200}}}
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, assign=vis(*EJEMPLO), extra=CUT)
        dia(pg)
        chk('Jornada con pausa: 09:00 a 13:00 y 15:00 a 20:00' in txt(pg, '#timeline .cutinfo') and hay(pg, '#timeline .cutrow'), 'E1: la pausa por horario que ya tenía el viaje se sigue viendo, con su fila en el recorrido', txt(pg, '#timeline .cutinfo'))
        bs = pg.evaluate("[...document.querySelectorAll('#timeline .cutinfo button')].map(x => x.innerText.trim())")
        chk(bs == ['Eliminar pausa'], 'E1: se puede eliminar, pero ya no cambiar', bs)
        chk(not hay(pg, '#timeline .cutbar') and txt(pg, '#timeline .cutold') == 'Para poner pausas entre lugares, eliminá primero esta pausa por horario.', 'E2: en ese día no se ofrece «Agregar una pausa»: dice que primero hay que eliminar la de horario', txt(pg, '#timeline .cutold'))
        chk(pg.evaluate("typeof App.cutDay + ' ' + typeof App.cutApply") == 'undefined undefined', 'E2: la ventana de la pausa por horario ya no existe', pg.evaluate("typeof App.cutDay + ' ' + typeof App.cutApply"))
        pg.click('#timeline .cutinfo button'); pg.wait_for_timeout(550)
        chk(ST(pg)['cuts'] == {} and not hay(pg, '#timeline .cutinfo') and txt(pg, '#timeline .cutbar button') == 'Agregar una pausa', 'E3: al eliminarla vuelve «Agregar una pausa»', [ST(pg)['cuts'], txt(pg, '#timeline .cutbar')])
        poner(pg, 'invalides', 30)
        chk(orden(pg)[:2] == ['invalides', 'pz:invalides'], 'E3: y ya se pueden poner pausas entre lugares', orden(pg))
        cierre(pg, errs, 'E')
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, assign=vis(*EJEMPLO, invalides=(30, 'Café')), extra=CUT)
        dia(pg)
        chk(hay(pg, '#timeline .cutinfo') and len(pausas(pg)) == 1 and pausas(pg)[0]['btns'] == ['Cambiar'], 'E4: un viaje que trae las dos (por horario y entre lugares) muestra las dos, y la de entre lugares se puede cambiar', pausas(pg))
        cambiar(pg, 'invalides'); pg.click('#pz_del'); pg.wait_for_timeout(550)
        chk(not pausas(pg) and 'pause' not in visita(pg, 'invalides') and hay(pg, '#timeline .cutinfo'), 'E4: y quitar', orden(pg))
        cierre(pg, errs, 'E4')
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, assign=vis(*EJEMPLO), extra={'cuts': {'L:0': {'s': 540, 'a': 550, 'b': 900, 'e': 1200}}})
        dia(pg)
        av = pg.evaluate("(() => { " + T + " return [...document.querySelectorAll('#timeline .flag.warn')].map(e => t(e)); })()")
        chk(any('Ninguna visita entra antes de la pausa de 09:10' in x and x.endswith('Pasá algo corto a este día o eliminá la pausa.') for x in av) and not any('cambiá los horarios' in x for x in av),
            'E5: si nada entra antes de la pausa por horario, el aviso propone eliminarla (ya no se puede cambiar)', av)
        cierre(pg, errs, 'E5')

    # ---------- F, G, H. Compartir (texto, PDF y enlace) y recargar ----------
    @sec('F-G-H · compartir y recargar')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, assign=vis(*EJEMPLO, invalides=(30, 'Tomar un café'), chaillot=45))
        dia(pg)
        N = nombres(pg); H = tabla(pg); o0 = orden(pg); f0 = filas(pg)
        chk(o0 == ['invalides', 'pz:invalides', 'champdemars', 'eiffel', 'chaillot', 'pz:chaillot', 'arco'], 'G1: un viaje guardado con pausas las muestra al abrirlo', o0)
        a, c = H['invalides'][2], H['chaillot'][2]
        pg.evaluate("Object.defineProperty(navigator, 'share', { value: undefined, configurable: true })")
        pg.evaluate("App.share()"); pg.wait_for_timeout(400)
        pg.evaluate("App.shText()"); pg.wait_for_timeout(600)
        ls = pg.evaluate("navigator.clipboard.readText()").splitlines()
        i = next((k for k, l in enumerate(ls) if N['invalides'] in l), -1); j = next((k for k, l in enumerate(ls) if N['chaillot'] in l), -1)
        chk(i >= 0 and ls[i + 1] == f'• {fm(a)}–{fm(a + 30)}  Pausa · Tomar un café', 'F1: el texto lleva la pausa debajo de su lugar, con sus horas y su nombre', ls[i:i + 2])
        chk(j >= 0 and ls[j + 1] == f'• {fm(c)}–{fm(c + 45)}  Pausa', 'F1: y la que no tiene nombre, como «Pausa»', ls[j:j + 2])
        with pg.expect_download() as dl: pg.evaluate("App.shPdf()")
        ruta = tempfile.mktemp(suffix='.pdf'); dl.value.save_as(ruta)
        tx = subprocess.run(['pdftotext', '-layout', ruta, '-'], capture_output=True, text=True).stdout
        chk(f'{fm(a)}–{fm(a + 30)}' in tx and 'Pausa · Tomar un café' in tx and re.search(re.escape(f'{fm(c)}–{fm(c + 45)}') + r'\s+Pausa\s*$', tx, re.M) is not None, 'F2: el PDF también lleva las dos pausas', tx[:500])
        pg.evaluate("App.share()"); pg.wait_for_timeout(300); pg.evaluate("App.shLink()"); pg.wait_for_timeout(700)
        url = pg.evaluate("(document.querySelector('#shUrl') || {}).value || ''")
        pg.evaluate("App.close()"); pg.wait_for_timeout(250)
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300); dia(pg)
        chk(filas(pg) == f0, 'G2: al recargar la página, el día queda igual, con sus pausas', orden(pg))
        cierre(pg, errs, 'F-G')
        pg2, errs2 = mk(b, 390)
        pg2.goto('http://localhost:5240/'); pg2.wait_for_selector('#pbody'); pg2.wait_for_timeout(500)
        pg2.goto(url); pg2.wait_for_timeout(1500)
        prev = pg2.evaluate("(() => { " + T + " return [...document.querySelectorAll('#modal .shstop')].map(e => [e.classList.contains('shpz'), t(e.querySelector('.shtm')), t(e.querySelector('.shnm'))]); })()")
        chk(len(prev) == 7 and prev[1] == [True, f'{fm(a)}–{fm(a + 30)}', 'Pausa · Tomar un café'] and prev[5] == [True, f'{fm(c)}–{fm(c + 45)}', 'Pausa'] and [x[0] for x in prev] == [False, True, False, False, False, True, False],
            'H1: quien abre el enlace ve cada pausa debajo de su lugar, con sus horas', prev)
        chk('las pausas' in txt(pg2, '#modal'), 'H1: y el texto dice que al guardar el viaje las pausas se mantienen', txt(pg2, '#modal')[:400])
        pg2.evaluate("App.shImport()"); pg2.wait_for_timeout(1500)
        chk(pausa_de(pg2, 'invalides') == {'m': 30, 'n': 'Tomar un café'} and pausa_de(pg2, 'chaillot') == {'m': 45}, 'H2: al guardar el viaje compartido, las pausas quedan en sus lugares', [visita(pg2, 'invalides'), visita(pg2, 'chaillot')])
        dia(pg2)
        chk(orden(pg2) == o0 and [x['label'] for x in pausas(pg2)] == ['Pausa · Tomar un café', 'Pausa'], 'H2: y el día las muestra', orden(pg2))
        cierre(pg2, errs2, 'H')

    # ---------- I. El asistente ----------
    @sec('I · el asistente: «Completar» y «Replanificar»')
    def _():
        A = [{'uid': 'a1', 'id': 'louvre', 'day': 0, 'pause': {'m': 30, 'n': 'Café'}}, {'uid': 'a2', 'id': 'orsay', 'day': 0}]
        DOS = ('paris', '2027-03-10', '2027-03-11')
        pg, errs = mk(b, 390)
        setup(pg, *DOS, assign=A)
        wz_abrir(pg, 2, ms=2500); wz_dia(pg, 0, on=True, modo='fill'); wz_seguir(pg); wz_generar(pg, 90000, 900)
        v = visita(pg, 'louvre', 0)
        chk(v is not None and v.get('pause') == {'m': 30, 'n': 'Café'} and v.get('uid') == 'a1', 'I1: «Completar» un día deja la visita y su pausa como estaban', v)
        cierre(pg, errs, 'I1')
        pg, errs = mk(b, 390)
        setup(pg, *DOS, assign=A, extra={'autoPrefs': AP(must=['louvre', 'orsay'])})
        wz_abrir(pg, 2, ms=2500); wz_dia(pg, 0, on=True, modo='redo'); wz_seguir(pg); wz_generar(pg, 90000, 900)
        v = visita(pg, 'louvre'); todas = [a for a in ST(pg)['assign'] if a.get('pause')]
        chk(v is not None and v.get('auto') is True and v.get('pause') == {'m': 30, 'n': 'Café'}, 'I2: «Replanificar» vuelve a armar el día y el Louvre (imprescindible) conserva su pausa, quede en el día que quede', v)
        chk(len(todas) == 1 and 'Se quitó la pausa' not in final(pg), 'I2: una sola pausa (no se duplica) y ningún aviso de pausa quitada', [todas, final(pg)[:200]])
        settle(pg); dia(pg, v['day'] if v else 0)
        chk(any(x['pz'] == 'louvre' and x['label'] == 'Pausa · Café' for x in pausas(pg)), 'I2: y el día la muestra después del Louvre', filas(pg))
        cierre(pg, errs, 'I2')
        pg, errs = mk(b, 390)
        setup(pg, *DOS, assign=A, extra={'autoPrefs': AP(exclude=['louvre'])})
        dia(pg); nom = nombres(pg).get('louvre', '?')
        wz_abrir(pg, 2, ms=2500); wz_dia(pg, 0, on=True, modo='redo'); wz_seguir(pg); wz_generar(pg, 90000, 900)
        chk(visita(pg, 'louvre') is None and not [a for a in ST(pg)['assign'] if a.get('pause')], 'I3: si al replanificar el lugar ya no está (acá, excluido), la pausa se va con él', [a for a in ST(pg)['assign'] if a.get('pause')])
        chk(f'Se quitó la pausa de después de «{nom}»: ese lugar ya no está en el itinerario.' in final(pg), 'I3: y el asistente lo avisa al terminar', final(pg)[:400])
        cierre(pg, errs, 'I3')
        # I4 (revisión independiente, 25/12/2026). Franco eligió que el asistente no descuente las pausas: «Sale el aviso y vos decidís si sacás un lugar o
        # acortás una pausa». Tampoco su repaso final puede sacar o cambiar un lugar por culpa de una. Acá: la Ópera con 4 horas de pausa y dos museos.
        K = [{'uid': 'k1', 'id': 'garnier', 'day': 0, 'pause': {'m': 240, 'n': 'Almuerzo'}}]
        pg, errs = mk(b, 390)
        setup(pg, 'paris', '2027-03-10', '2027-03-10', assign=K, extra={'autoPrefs': AP(must=['louvre', 'orsay'])})
        wz_abrir(pg, 2, ms=2500); wz_dia(pg, 0, on=True, modo='fill'); wz_seguir(pg); wz_generar(pg, 90000, 900)
        fin = final(pg); v = visita(pg, 'garnier', 0)
        chk(v is not None and v.get('uid') == 'k1' and v.get('pause') == {'m': 240, 'n': 'Almuerzo'}, 'I4: «Completar» deja la Ópera y su pausa de 4 horas como estaban', v)
        settle(pg); dia(pg)
        N = nombres(pg); pz = next((x for x in pausas(pg) if x['pz'] == 'garnier'), {})
        pierde = [i for i in ('louvre', 'orsay') if i in N and f'«{N[i]}»' in pz.get('warn', '')]
        chk(orden(pg)[:2] == ['garnier', 'pz:garnier'] and len(pierde) >= 1, 'I4: (armado) el asistente sumó museos después de la Ópera y, con la pausa, alguno no entra en su horario', [orden(pg), pz])
        chk('Con las pausas que tenías' in fin and all(f'«{N[i]}»' in fin for i in pierde) and 'Día 1' in fin and 'tocá el día para acortar la pausa o decidir qué hacer' in fin,
            'I4: el asistente lo avisa al terminar, con el lugar y el día', fin[:600])
        chk(all(visita(pg, i, 0) is not None for i in pierde) and ('No lo saqué' in fin or 'No las saqué' in fin), 'I4: y no lo saca: los museos siguen en el día, decide la persona', [a['id'] for a in ST(pg)['assign']])
        chk(pz.get('btns', [None])[0] == 'Cambiar' and any(x.startswith('Dejarla en ') or x == 'Quitar la pausa' for x in pz.get('btns', [])), 'I4: la fila de la pausa ofrece acortarla', pz)
        cierre(pg, errs, 'I4')
        # I5 (revisión, ronda 2): el lugar con pausa también está en otro día, que no se vuelve a armar. El asistente no lo repite en el día nuevo:
        # la pausa se va, pero el lugar sigue en el viaje. El aviso no puede decir que «ya no está en el itinerario».
        B = [{'uid': 'a1', 'id': 'louvre', 'day': 0, 'pause': {'m': 30, 'n': 'Café'}}, {'uid': 'a2', 'id': 'orsay', 'day': 0}, {'uid': 'b1', 'id': 'louvre', 'day': 1}]
        pg, errs = mk(b, 390)
        setup(pg, *DOS, assign=B)
        dia(pg); nom = nombres(pg).get('louvre', '?')
        wz_abrir(pg, 2, ms=2500); wz_dia(pg, 0, on=True, modo='redo'); wz_seguir(pg); wz_generar(pg, 90000, 900)
        fin = final(pg); ls = [a for a in ST(pg)['assign'] if a['id'] == 'louvre']
        chk(len(ls) == 1 and ls[0]['uid'] == 'b1' and ls[0]['day'] == 1 and 'pause' not in ls[0], 'I5: (armado) el Louvre sigue en el Día 2 como estaba, y el asistente no lo repitió en el Día 1', ls)
        chk(f'Se quitó la pausa de después de «{nom}»: ese lugar ya no está en el día que tenía la pausa (sigue en otro día).' in fin and 'ya no está en el itinerario' not in fin,
            'I5: el aviso dice lo que pasó: el lugar ya no está en el día que tenía la pausa, y sigue en otro', fin[:500])
        cierre(pg, errs, 'I5')

    # ---------- J. Nada se desborda ----------
    for W, mobile in [(390, True), (1280, False)]:
        @sec(f'J · anchos · {W}')
        def _():
            pg, errs = mk(b, W, mobile=mobile)
            LARGO = 'Almuerzo largo en una terraza.'   # 30 letras justas (el máximo)
            A = [dict(x) for x in OPERA]; A[1]['pause'] = {'m': 240, 'n': LARGO}   # el nombre más largo posible, y una visita que no entra
            setup(pg, *PARIS, assign=A)
            dia(pg)
            pz = pausas(pg)[0] if pausas(pg) else {}
            chk(len(LARGO) == 30 and pz.get('label') == 'Pausa · ' + LARGO and len(pz.get('btns', [])) == 3, f'J · {W}: la fila de la pausa, con un nombre de 30 letras, su aviso y sus dos salidas', pz)
            chk(pg.evaluate(DESBORDE) == [], f'J · {W}: el día con la fila de pausa y su aviso entra en la pantalla', pg.evaluate(DESBORDE))
            cambiar(pg, 'wd-Q329948')
            chk(pg.evaluate(DESBORDE) == [], f'J · {W}: la ventana de la pausa entra en la pantalla', pg.evaluate(DESBORDE))
            guardar(pg)
            chk(txt(pg, '#modal h2') == AVISO and pg.evaluate(DESBORDE) == [], f'J · {W}: el aviso de la ventana también', [txt(pg, '#modal h2'), pg.evaluate(DESBORDE)])
            cierre(pg, errs, f'J · {W}')

    # ---------- K, L. Un solo lugar; después del último lugar ----------
    @sec('K-L · un solo lugar; el último lugar del día')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, assign=vis('louvre'))
        dia(pg)
        pg.click('#timeline .cutbar button'); pg.wait_for_timeout(400)
        chk(not abierta(pg) and cartel(pg) == 'Sumá al menos dos lugares a este día para poner una pausa entre ellos.', 'K1: con un solo lugar no hay entre qué: lo dice y no abre la ventana', cartel(pg))
        dia(pg, 1)
        chk(not hay(pg, '#timeline .cutbar') and not hay(pg, '#timeline .pauserow'), 'K2: un día libre no ofrece pausas')
        cierre(pg, errs, 'K')
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, assign=vis('louvre', 'orsay', louvre=(30, 'Merienda')))
        dia(pg)
        H0 = tabla(pg)
        chk(orden(pg) == ['louvre', 'pz:louvre', 'orsay'] and not pausas(pg)[0]['off'], 'L1: con otro lugar después, la pausa cuenta', orden(pg))
        pg.click('#timeline .stop[data-root="orsay"] .rmbtn'); pg.wait_for_timeout(350); pg.click('#dlgYes'); pg.wait_for_timeout(600)
        pz = pausas(pg)[0] if pausas(pg) else {}
        chk(orden(pg) == ['louvre', 'pz:louvre'] and pz.get('off') is True and pz.get('label') == 'Pausa · Merienda' and pz.get('info') == '30 min · no cuenta: no hay otro lugar después' and pz.get('btns') == ['Quitar'],
            'L2: si se saca el lugar de después, la pausa queda apagada y lo dice: «30 min · no cuenta: no hay otro lugar después», con «Quitar»', pz)
        chk(tabla(pg)['louvre'] == H0['louvre'] and pausa_de(pg, 'louvre') == {'m': 30, 'n': 'Merienda'}, 'L2: no cambia las horas del día ni se borra sola', [tabla(pg), visita(pg, 'louvre')])
        pg.click('#timeline .pauserow.off button'); pg.wait_for_timeout(550)
        chk(not pausas(pg) and 'pause' not in visita(pg, 'louvre') and cartel(pg) == 'Día 1: pausa quitada', 'L3: «Quitar» la saca', [orden(pg), cartel(pg)])
        cierre(pg, errs, 'L')

    # ---------- M. El nombre es texto ----------
    @sec('M · el nombre se muestra como texto')
    def _():
        MALO = '<img src=x onerror=__x=1>'
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, assign=vis(*EJEMPLO))
        dia(pg)
        poner(pg, 'invalides', 30, MALO)
        pz = pausas(pg)[0] if pausas(pg) else {}
        chk(pz.get('label') == 'Pausa · ' + MALO and not hay(pg, '#timeline .pauserow img') and pg.evaluate("typeof window.__x") == 'undefined', 'M1: un nombre con HTML se ve como texto en la fila y no se ejecuta', [pz, pg.evaluate("typeof window.__x")])
        abrir(pg)
        chk(huecos(pg)[0][0] == 'invalides' and huecos(pg)[0][1].endswith('Ya tiene una pausa de 30 min') and not hay(pg, '#modal img') and pg.evaluate("typeof window.__x") == 'undefined',
            'M1: la ventana lista ese hueco con su pausa («Ya tiene una pausa de 30 min») y no dibuja ni ejecuta el nombre', huecos(pg)[0])
        elegir(pg, 'invalides')
        chk(pg.input_value('#pz_name') == MALO and not hay(pg, '#modal img') and pg.evaluate("typeof window.__x") == 'undefined', 'M1: y lo carga tal cual en el campo del nombre', pg.input_value('#pz_name'))
        pg.fill('#pz_name', 'Café "El Sol" & Cía'); guardar(pg)
        chk(pausas(pg)[0]['label'] == 'Pausa · Café "El Sol" & Cía' and pausa_de(pg, 'invalides') == {'m': 30, 'n': 'Café "El Sol" & Cía'}, 'M2: comillas y «&» se guardan y se ven tal cual', [pausas(pg)[0], visita(pg, 'invalides')])
        cambiar(pg, 'invalides')
        chk(pg.input_value('#pz_name') == 'Café "El Sol" & Cía', 'M2: y vuelven enteras al campo', pg.input_value('#pz_name'))
        pg.fill('#pz_name', 'x' * 40); guardar(pg)
        chk(pausa_de(pg, 'invalides') == {'m': 30, 'n': 'x' * 30}, 'M3: el campo no deja pasar de 30 letras', visita(pg, 'invalides'))
        cambiar(pg, 'invalides'); pg.fill('#pz_name', '  Café   con   leche  '); guardar(pg)
        chk(pausa_de(pg, 'invalides') == {'m': 30, 'n': 'Café con leche'} and pausas(pg)[0]['label'] == 'Pausa · Café con leche', 'M3: el nombre se guarda sin espacios de más', visita(pg, 'invalides'))
        cambiar(pg, 'invalides'); pg.fill('#pz_name', 'Siesta'); pg.press('#pz_name', 'Enter'); pg.wait_for_timeout(550)
        chk(not abierta(pg) and pausa_de(pg, 'invalides') == {'m': 30, 'n': 'Siesta'}, 'M3: Enter en el nombre guarda la pausa (la tecla «Listo» del teléfono)', [abierta(pg), visita(pg, 'invalides')])
        if abierta(pg): pg.click('#modal .mclose'); pg.wait_for_timeout(300)
        pg.evaluate("(m => { const s = JSON.parse(localStorage.getItem('viajes-v4')); s.assign.find(a => a.id === 'invalides').pause = { m: 30, n: m }; localStorage.setItem('viajes-v4', JSON.stringify(s)); })", MALO)
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300); dia(pg)
        pg.evaluate("App.share()"); pg.wait_for_timeout(300); pg.evaluate("App.shLink()"); pg.wait_for_timeout(700)
        url = pg.evaluate("(document.querySelector('#shUrl') || {}).value || ''")
        cierre(pg, errs, 'M')
        pg2, errs2 = mk(b, 390)
        pg2.goto('http://localhost:5240/'); pg2.wait_for_selector('#pbody'); pg2.wait_for_timeout(500)
        pg2.goto(url); pg2.wait_for_timeout(1500)
        chk('Pausa · ' + MALO in txt(pg2, '#modal') and not hay(pg2, '#modal .shdays img') and pg2.evaluate("typeof window.__x") == 'undefined', 'M4: en el enlace compartido también se ve como texto y no se ejecuta', txt(pg2, '#modal')[:300])
        cierre(pg2, errs2, 'M4')

    # ---------- N, P. Modo Viaje; mover el lugar de día ----------
    @sec('N-P · Modo Viaje y mover el lugar de día')
    def _():
        A = vis('louvre', 'orsay', louvre=(30, 'Café'))
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, assign=A)
        dia(pg); N = nombres(pg); H = tabla(pg)
        pg.evaluate("App.simStart()"); pg.wait_for_timeout(900)
        chk(hay(pg, '#modal.open.mvmodal') and N['louvre'] in txt(pg, '#modal') and N['orsay'] in txt(pg, '#modal'), 'N1: el Modo Viaje (simulación) abre un día con pausas y muestra sus lugares', txt(pg, '#modal')[:200])
        sig = pg.evaluate("(() => { " + T + " return [...document.querySelectorAll('#modal .mvrow')].map(e => [t(e.querySelector('b')), t(e.querySelector('small'))]); })()")
        chk(H['orsay'][0] >= H['louvre'][2] + 30 and any(x[0] == N['orsay'] and x[1].startswith(fm(H['orsay'][0])) for x in sig), 'N1: la hora de lo que sigue cuenta la pausa: es la misma que muestra el día', [sig, H])
        pg.evaluate("App.simStop()"); pg.wait_for_timeout(600)
        chk(pausa_de(pg, 'louvre') == {'m': 30, 'n': 'Café'}, 'N1: al terminar la simulación la pausa sigue en su lugar', visita(pg, 'louvre'))
        pg.evaluate("App.confirmDup('louvre', 1, 'move')"); pg.wait_for_timeout(600)
        chk(visita(pg, 'louvre', 0) is None and pausa_de(pg, 'louvre', 1) == {'m': 30, 'n': 'Café'}, 'P1: al mover el lugar a otro día desde su ficha, la pausa va con él', [a for a in ST(pg)['assign'] if a['id'] == 'louvre'])
        cierre(pg, errs, 'N-P1')
        pg, errs = mk(b, 390, tz='Europe/Paris')
        pg.clock.set_fixed_time(datetime.datetime(2027, 3, 10, 9, 0, tzinfo=UTC))      # 10:00 en París: hoy es el Día 1 de verdad
        setup(pg, *PARIS, assign=A)
        pg.evaluate("App.mv()"); pg.wait_for_timeout(1200)
        chk(hay(pg, '#modal.open.mvmodal'), 'P2: el Modo Viaje de verdad abre el día de hoy')
        pg.evaluate("App.mvMove('louvre')"); pg.wait_for_timeout(300); pg.evaluate("App.mvMoveTo(1)"); pg.wait_for_timeout(800)
        chk(visita(pg, 'louvre', 0) is None and pausa_de(pg, 'louvre', 1) == {'m': 30, 'n': 'Café'}, 'P2: al pasar el lugar a otro día desde el Modo Viaje, la pausa va con él', [a for a in ST(pg)['assign'] if a['id'] == 'louvre'])
        cierre(pg, errs, 'P2')

    # ---------- R. Un día de cambio de ciudad ----------
    @sec('R · día de cambio de ciudad: la pausa de la primera ciudad corre la segunda')
    def _():
        VIAJE = {'trip': {'city': 'paris', 'legs': [{'id': 'A', 'city': 'paris', 'start': '2027-03-09', 'end': '2027-03-10', 'hotel': None}, {'id': 'B', 'city': 'roma', 'start': '2027-03-10', 'end': '2027-03-12', 'hotel': None}]}}
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, assign=vis('arco', 'chaillot', 'eiffel', day=1) + vis('r-coliseo', day=2), extra=VIAJE); pg.wait_for_timeout(900)
        dia(pg, 2); col = nombres(pg).get('r-coliseo', '?'); h0 = tabla(pg).get('r-coliseo')
        dia(pg, 1); o = orden(pg); fin1 = tabla(pg)[o[-1]][2] if o else 0
        chk(len(o) == 3 and h0 is not None and h0[1] >= fin1 and not hay(pg, '#timeline .daycheck'), 'R1: (armado) el 10/3 son tres lugares en París y después el Coliseo, y sin pausas todo entra', [o, h0, fin1])
        abrir(pg); llenar(pg, o[0], 240); guardar(pg)
        ls = perdidas(pg); m = re.fullmatch(re.escape(f'Con una pausa de 4 h, la visita a «{col}» sería de ') + r'(\d\d:\d\d) a (\d\d:\d\d) y cierra a las 18:30( \([^)]+\))?\.', ls[0]) if len(ls) == 1 else None
        chk(abierta(pg) and txt(pg, '#modal h2') == AVISO and m is not None and abs(hhmm(m.group(1)) - (h0[1] + 240)) <= 1 and abs(hhmm(m.group(2)) - (h0[2] + 240)) <= 1,
            'R1: con 4 horas de pausa en París, la ventana avisa que se pierde el Coliseo (está en Roma, ese mismo día) y da sus horas', [txt(pg, '#modal h2'), ls, h0])
        mb = re.fullmatch(r'Dejar la pausa en (.+)', txt(pg, '#pz_best')); B = minutos(mb.group(1)) if mb else 0
        chk(mb is not None and B % 15 == 0 and 15 <= B < 240, 'R1: recomienda la pausa más larga con la que el Coliseo entra', txt(pg, '#pz_best'))
        chk(txt(pg, '#pz_out') == f'Ver «{col}» solo por fuera', 'R1: y ofrece ver el Coliseo solo por fuera', txt(pg, '#pz_out'))
        pg.click('#pz_keep'); pg.wait_for_timeout(600)
        pz = pausas(pg)[0] if pausas(pg) else {}
        chk(pz.get('warn') == f'Con esta pausa no entra «{col}».' and pz.get('btns') == ['Cambiar', f'Dejarla en {dur(B)}', f'Ver «{col}» solo por fuera'], 'R2: si se deja así, la fila de la pausa (en París) lo sigue avisando, con las mismas salidas', pz)
        dia(pg, 2)
        chk(hay(pg, '#timeline .daycheck') or hay(pg, '#timeline .flag.warn'), 'R2: y el día de Roma muestra al Coliseo fuera de su horario', txt(pg, '#timeline')[:300])
        dia(pg, 1)
        pg.click('#timeline .pauserow .pzout'); pg.wait_for_timeout(700)
        c = visita(pg, 'r-coliseo', 2); a = visita(pg, o[0], 1)
        chk(c is not None and c.get('outside') is True and a.get('pause') == {'m': 240} and a.get('outside') is not True, 'R3: «solo por fuera» marca el Coliseo en su jornada (la de Roma) y deja la pausa entera', [c, a])
        chk(col in cartel(pg) and 'visita exterior' in cartel(pg) and 'pausa de 4 h' in cartel(pg), 'R3: el cartel dice las dos cosas', cartel(pg))
        pz = pausas(pg)[0] if pausas(pg) else {'warn': '?'}
        chk(not pz.get('warn') and pz.get('btns') == ['Cambiar'], 'R3: la fila de la pausa ya no avisa nada', pz)
        dia(pg, 2)
        chk(len(paradas(pg)) == 1 and 'Visita exterior' in paradas(pg)[0]['extra'], 'R3: en Roma, el Coliseo figura como visita exterior', paradas(pg)[:1])
        cierre(pg, errs, 'R')

    # ---------- S. Compartir un paseo en tramos con un lugar en su camino ----------
    @sec('S · compartir: un paseo en tramos, un lugar en su camino y dos pausas')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, assign=vis('w-sena', 'madeleine', 'alexandre', 'catacumbas', alexandre=(30, 'Café'), w_sena=(60, 'Siesta')))
        dia(pg)
        o = orden(pg); N = nombres(pg); pzs = {x['pz']: re.search(r'de (\d\d:\d\d) a (\d\d:\d\d)', x['info']) for x in pausas(pg)}
        chk(o == ['madeleine', 'w-sena', 'alexandre', 'pz:alexandre', 'w-sena', 'pz:w-sena', 'catacumbas'] and all(pzs.values()),
            'S1: (armado) el puente queda en el camino del paseo: una pausa después del puente y otra después del paseo', [o, [x['info'] for x in pausas(pg)]])
        cafe = pzs['alexandre'].groups() if pzs.get('alexandre') else ('?', '?'); siesta = pzs['w-sena'].groups() if pzs.get('w-sena') else ('?', '?')
        pg.evaluate("Object.defineProperty(navigator, 'share', { value: undefined, configurable: true })")
        pg.evaluate("App.share()"); pg.wait_for_timeout(400)
        pg.evaluate("App.shText()"); pg.wait_for_timeout(600)
        ls = [l for l in pg.evaluate("navigator.clipboard.readText()").splitlines() if l.startswith('• ')]
        ic_ = next((k for k, l in enumerate(ls) if l == f'• {cafe[0]}–{cafe[1]}  Pausa · Café'), -1); is_ = next((k for k, l in enumerate(ls) if l == f'• {siesta[0]}–{siesta[1]}  Pausa · Siesta'), -1)
        chk(ic_ > 0 and N['alexandre'] in ls[ic_ - 1] and ls[ic_ - 1][8:13] == cafe[0], 'S2: el texto lleva la pausa del puente debajo del puente, a la hora en que el puente termina', ls)
        chk(is_ == ic_ + 2 and ic_ > 1 and 'Sena' in ls[1] and ls[is_ - 1][15:] == ls[1][15:] and ls[is_ - 1][8:13] == siesta[0], 'S2: después sigue el paseo (el tramo que falta, con el nombre del paseo) y, debajo, su pausa', ls)
        chk(all(hhmm(ls[k][2:7]) >= hhmm(ls[k - 1][2:7]) for k in range(1, len(ls))), 'S2: los renglones van en orden de hora', ls)
        pg.evaluate("App.share()"); pg.wait_for_timeout(300); pg.evaluate("App.shLink()"); pg.wait_for_timeout(700)
        url = pg.evaluate("(document.querySelector('#shUrl') || {}).value || ''")
        cierre(pg, errs, 'S')
        pg2, errs2 = mk(b, 390)
        pg2.goto('http://localhost:5240/'); pg2.wait_for_selector('#pbody'); pg2.wait_for_timeout(500)
        pg2.goto(url); pg2.wait_for_timeout(1500)
        prev = pg2.evaluate("(() => { " + T + " return [...document.querySelectorAll('#modal .shday')][0] ? [...[...document.querySelectorAll('#modal .shday')][0].querySelectorAll('.shstop')].map(e => [e.classList.contains('shpz'), t(e.querySelector('.shtm')), t(e.querySelector('.shnm'))]) : []; })()")
        chk([x[0] for x in prev] == [False, False, False, True, False, True, False] and prev[3][1:] == [f'{cafe[0]}–{cafe[1]}', 'Pausa · Café'] and prev[5][1:] == [f'{siesta[0]}–{siesta[1]}', 'Pausa · Siesta'],
            'S3: quien abre el enlace ve las dos pausas, cada una debajo de lo suyo y a su hora', prev)
        chk(len(prev) == 7 and prev[2][1].endswith('–' + cafe[0]) and prev[4][1].endswith('–' + siesta[0]) and prev[4][2] == prev[1][2], 'S3: el puente termina cuando empieza su pausa y el paseo figura otra vez con el tramo que falta', prev)
        cierre(pg2, errs2, 'S3')

    # ---------- O, Q. «Dejar una sola»; el día que termina tarde ----------
    @sec('O-Q · lugar repetido; el día que termina tarde')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, assign=[{'uid': 'a1', 'id': 'louvre', 'day': 0, 'pause': {'m': 30, 'n': 'Café'}}, {'uid': 'a2', 'id': 'louvre', 'day': 0}, {'uid': 'a3', 'id': 'orsay', 'day': 0}])
        dia(pg)
        chk('está dos veces el mismo día' in txt(pg, '#timeline .daycheck') and len(pausas(pg)) == 1, 'O1: un lugar repetido en el día (de una copia vieja) se avisa, y su pausa se ve una sola vez', [txt(pg, '#timeline .daycheck')[:120], orden(pg)])
        pg.click('#timeline .daycheck .dcact button'); pg.wait_for_timeout(600)
        ls = [a for a in ST(pg)['assign'] if a['id'] == 'louvre']
        chk(len(ls) == 1 and ls[0].get('pause') == {'m': 30, 'n': 'Café'} and orden(pg) == ['louvre', 'pz:louvre', 'orsay'], 'O1: «Dejar una sola» conserva la pausa', [ls, orden(pg)])
        cierre(pg, errs, 'O')
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, assign=vis(*EJEMPLO), extra={'limits': {'L:0': 18 * 60}})
        dia(pg)
        fin0 = tabla(pg)['arco'][2]
        avisos = lambda: pg.evaluate("[...document.querySelectorAll('#timeline .flag')].map(e => e.innerText.replace(/\\s+/g, ' ').trim())")
        chk(fin0 <= 18 * 60 and any(x.startswith('Elegiste terminar a las 18:00.') for x in avisos()), 'Q1: sin pausas, el día termina antes de las 18:00 que se eligieron', [fm(fin0), avisos()])
        poner(pg, 'invalides', 60)
        tarde = [x for x in avisos() if x.startswith('Elegiste terminar a las 18:00 y con este recorrido terminás a las ')]
        chk(not abierta(pg) and len(tarde) == 1 and 'Pasá alguna visita a otro día o acortá una pausa.' in tarde[0], 'Q1: con una pausa de 1 hora el día pasa de las 18:00: la pausa se guarda y el aviso de siempre propone también acortar una pausa', [avisos(), fm(tabla(pg)['arco'][2])])
        chk(not pausas(pg)[0]['warn'], 'Q1: no se pierde ninguna visita: la fila de la pausa no lleva aviso', pausas(pg)[0])
        cierre(pg, errs, 'Q')

    print('PAGEERR total:', len(TOTAL))
    b.close()
