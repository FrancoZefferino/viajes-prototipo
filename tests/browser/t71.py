# tiempo-maximo: 600
# v58.53 · Caminatas 3: aviso de exceso al generar (definido con Franco el 23 y el 25/12/2026).
# Al terminar el armado automático, los días que superan el máximo de caminata más 10 % se listan en una ventana: el viajero elige, día por día,
# dejarlos así o ajustarlos. El ajuste toca solo el paseo a pie (lo cambia por uno más corto, lo pasa a otro día o lo saca).
# A. Un día pasado: título, los tres números, el motivo con el nombre del paseo y la propuesta. El «Previsto» es el «A pie» que muestra el día.
# B. «Dejar así» y «Listo»: nada cambia.   C. «Ajustar» y «Listo»: el día queda dentro, el cartel nombra el cambio y al recargar sigue.
#    El viaje guardado no tiene ningún dato nuevo de la ventana. En un viaje de varias ciudades, la fila nombra la ciudad («Día 3 (Florencia) · jue, 21 ene»).
# D. Tres días: una sola pantalla; se ajusta uno y se dejan dos. «Ajustar todos» marca todos los que tienen ajuste.
# E. Un día con el paseo imprescindible: sin botones y con su motivo.   F. ✕, Esc y tocar afuera: nada cambia y siguen las preguntas de después.
# G. Sumar a mano un paseo a un día en nivel 1: sin ventana.
# H. El asistente de verdad (París, 3 días, nivel 1, con paseos): la ventana sale si hay días pasados y los lista todos; si no hay, no sale.
#    Es una métrica, no un itinerario: el armado trabaja contra el reloj. Si en una corrida ningún día se pasa, se repite (hasta 3 veces):
#    la sección no puede dar bien sin haber visto la ventana.
# I. La nota «según tu preferencia de caminata» en los tramos que van en transporte por el tope por tramo.
# J. A 390 px y a 1280 px nada se desborda.
# K. El orden de lo que sigue al terminar el armado: «Itinerario listo» (si hay avisos) → caminata → «¿Reprogramar…?» → el día que termina
#    temprano; «Itinerario listo» se dice una sola vez. Con App._final (el final del armado, con un viaje armado a mano: no depende del reloj).
# L. El paseo que el ajuste acaba de sacar no se vuelve a ofrecer en la pregunta del día que termina temprano.
# M. Los otros motivos (hora fijada, pausa, caminata propia, sin paseo, no alcanza), un nombre con HTML y «No pude ajustar…».
# En todas: sin errores de página.
import sys, json, re, glob; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:400]))
def sec(nombre):
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:240])
    return deco

ROMA = ('roma', '2027-01-19', '2027-01-22')    # jornadas 0 a 3: mar 19, mié 20, jue 21 y vie 22 de enero
PARIS = ('paris', '2027-03-10', '2027-03-12')
N1 = {'prefs': {'fitness': 1, 'priority': 'equilibrado', 'pace': 'normal'}}   # nivel 1: hasta 2 km al día (con la franja, 2,2)
N6 = {'prefs': {'fitness': 6, 'priority': 'equilibrado', 'pace': 'normal'}}
V5 = ['r-trevi', 'r-navona', 'r-espana', 'r-panteon', 'r-coliseo']          # 5 visitas = 1 km estimado
W5 = ['r-sanpedro', 'r-altare', 'wd-Q34925', 'r-aranci', 'r-foro']
X5 = ['r-castel', 'r-bocca', 'wd-Q2943', 'r-borghese', 'r-capitolinos']
CENTRO, AVENTINO, TRASTEVERE, VILLA, GIANICOLO = 'w-r-centro', 'w-r-aventino', 'w-r-trastevere', 'w-r-villa', 'w-r-gianicolo'
TOTAL = []
def auto(ids, day=0): return [{'uid': f'e{day}{i}', 'id': x, 'day': day, 'auto': True} for i, x in enumerate(ids)]   # como lo deja el asistente
DIA_PASADO = auto(V5 + [CENTRO])   # paseo de 1,94 km + 5 visitas: ≈ 3,0 km
def pitti_de_antes():
    """El archivo de Florencia con el horario y los minutos que tenía el Palacio Pitti hasta la v58.68 (ver la sección M, el día que se cambia de ciudad)."""
    txt = open(glob.glob('/home/claude/viajes-prototipo/docs/ciudades/florencia.*.js')[0], encoding='utf-8').read()
    ini = txt.index('=', txt.index(']=') + 1) + 1
    d = json.loads(txt[ini:].rstrip().rstrip(';'))
    g = next(x for x in d['rep'] if x[0] == 'wd-Q29286'); assert len(g) == 4, g   # [el que queda, lo de adentro, minutos, de quién toma el horario]
    del g[2:]
    return txt[:ini] + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n'

T = "const t = e => e ? e.innerText.replace(/\\u00a0/g, ' ').replace(/\\s+/g, ' ').trim() : '';"
VENT = "(() => { " + T + """ const d = document.querySelector('#dlgback.open #dlg.exceso'); if (!d) return null;
  return { title: t(d.querySelector('h3')), sum: t(d.querySelector('.excsum')), sub: t(d.querySelector('.excsub')), all: t(d.querySelector('#excall')), yes: t(d.querySelector('#dlgYes')), x: !!d.querySelector('.dlgx'),
    rows: [...d.querySelectorAll('.excrow')].map(r => ({ d: +r.dataset.d, pick: r.dataset.pick || '', head: t(r.querySelector('h4')), num: t(r.querySelector('.excnum')), why: t(r.querySelector('.excwhy')), fix: t(r.querySelector('.excfix')),
      no: !!r.querySelector('.excfix.no'), btns: [...r.querySelectorAll('.excbtns button')].map(b => [t(b), b.getAttribute('aria-pressed')]) })) }; })()"""
def vent(pg): return pg.evaluate(VENT)
def abrir(pg, dias, **extra):
    """Abre la ventana como al terminar el armado (las entradas con `auto` son las «creadas en esta corrida»). extra: must, spare (ids)."""
    filas = pg.evaluate("([dias, extra]) => App._exceso(dias, true, { ...extra, next: () => { window.__sig = (window.__sig || 0) + 1; } })", [dias, extra])
    pg.wait_for_timeout(350)
    return filas
def filas_de(pg, dias, **extra): return pg.evaluate("([dias, extra]) => App._exceso(dias, false, extra)", [dias, extra])
def elegir(pg, d, v): pg.click(f'#dlg.exceso .excrow[data-d="{d}"] .excbtns button[data-v="{v}"]'); pg.wait_for_timeout(120)
def listo(pg): pg.click('#dlg.exceso #dlgYes'); pg.wait_for_timeout(700)
def sig(pg): return pg.evaluate("window.__sig || 0")
ST = lambda pg: pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")
def del_dia(pg, d): return sorted(a['id'] for a in ST(pg)['assign'] if a['day'] == d)
def cartel(pg): return pg.evaluate("document.querySelector('#toast').textContent")
def titulo(pg): return pg.evaluate("(() => { const d = document.querySelector('#dlgback.open #dlg h3'); return d ? d.innerText.replace(/\\s+/g, ' ').trim() : ''; })()")   # la ventana abierta ('' si no hay)
def final(pg, dias, **extra): pg.evaluate("([dias, extra]) => App._final(dias, extra)", [dias, extra]); pg.wait_for_timeout(450)   # lo que sigue al terminar el armado
def txt(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\\u00a0/g, ' ').replace(/\\s+/g, ' ').trim() : ''; }", sel)
def dia(pg, d=0): pg.evaluate("App.tab('trip')"); pg.evaluate("d => App.view(d)", d); pg.wait_for_timeout(550)
def a_pie(pg, d=0): dia(pg, d); return txt(pg, '#timeline .scwalk b')
def km_de(s): m = re.search(r'≈ (\d+,\d) km', s); return float(m.group(1).replace(',', '.')) if m else None
def malos(errs): return [e for e in errs if 'PAGEERR' in e or e.startswith('CSP')]
def cierre(pg, errs, tag):
    m = malos(errs); TOTAL.extend(m); chk(not m, f'{tag}: sin errores de página', m[:2]); pg.context.close()
DESBORDE = """(() => { const out = [], c = document.querySelector('#dlgback.open #dlg'); if (!c) return ['no hay ventana'];
  const R = c.getBoundingClientRect();
  if (R.left < -0.5 || R.right > innerWidth + 0.5 || R.top < -0.5 || R.bottom > innerHeight + 0.5) out.push('la ventana se sale de la pantalla: ' + [R.left, R.top, R.right, R.bottom].map(Math.round));
  for (const e of c.querySelectorAll('*')) { const r = e.getBoundingClientRect(); if (r.width && (r.left < R.left - 0.5 || r.right > R.right + 0.5)) out.push((e.id || e.className || e.tagName) + ' ' + Math.round(r.left) + '…' + Math.round(r.right) + ' fuera de ' + Math.round(R.left) + '…' + Math.round(R.right)); }
  if (c.scrollWidth > c.clientWidth + 1) out.push('la ventana se desplaza de costado');
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push('la página se desplaza de costado');
  for (const b of c.querySelectorAll('button')) { const r = b.getBoundingClientRect(); if (r.width && r.height < 36) out.push('botón bajo: ' + b.innerText + ' ' + Math.round(r.height)); }
  return out.slice(0, 6); })()"""

with sync_playwright() as p:
    b = browser(p)

    # ---------- A, B. Un día pasado; «Dejar así» ----------
    @sec('A-B · un día pasado; dejar así')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *ROMA, assign=DIA_PASADO, extra=N1)
        chk(pg.evaluate("typeof App._exceso") == 'function', 'A: existe el gancho de prueba App._exceso')
        visto = a_pie(pg, 0)
        antes = ST(pg)
        filas = abrir(pg, [0], spare=[AVENTINO])
        v = vent(pg)
        chk(v is not None, 'A: se abre la ventana', filas)
        if not v: cierre(pg, errs, 'A'); return
        nc, na = filas[0]['over']['paseos'][0]['name'], filas[0]['fix']['steps'][0]['in']['name']
        chk(v['title'] == 'El Día 1 supera tu preferencia de caminata', 'A: el título nombra el día', v['title'])
        chk(len(v['rows']) == 1 and v['rows'][0]['head'] == 'Día 1 · mar, 19 ene', 'A: una fila, con el día y la fecha', [r['head'] for r in v['rows']])
        r = v['rows'][0]
        chk(r['num'] == 'Tu máximo: 2 km · Previsto: ≈ 3,0 km · De más: 1,0 km', 'A: los tres números: el máximo, lo previsto y lo que sobra', r['num'])
        chk(visto == '≈ 3,0 km' and km_de(r['num']) == km_de(visto), 'A: lo «Previsto» es el «A pie» que muestra el día', [visto, r['num']])
        chk(r['why'] == f'Paseo «{nc}»: 2,0 km · 5 visitas: 1,0 km (200 m cada una, estimado)', 'A: el motivo nombra el paseo y cuenta las visitas (lo estimado se dice)', r['why'])
        chk(r['fix'] == f'Si ajusto: cambio el paseo «{nc}» por «{na}» (1,1 km) y el día queda en ≈ 2,1 km.' and not r['no'], 'A: la propuesta dice qué haría el ajuste y cómo queda el día', r['fix'])
        chk(r['btns'] == [['Dejar así', 'true'], ['Ajustar', 'false']] and r['pick'] == 'keep', 'A: dos botones por día, y arranca en «Dejar así»', r)
        chk(v['sub'] == 'Elegí qué hacer. Si no tocás nada, queda como está.' and v['yes'] == 'Listo' and v['x'] and not v['all'] and not v['sum'], 'A: la bajada, «Listo» y la ✕; con un solo día no hay «Ajustar todos»', v)
        chk(pg.evaluate("document.activeElement && document.activeElement.id") == 'dlgYes', 'A: el foco queda en «Listo»')
        chk(not pg.evaluate(DESBORDE), 'J: a 390 px nada se desborda (un día)', pg.evaluate(DESBORDE))
        listo(pg)
        chk(vent(pg) is None and ST(pg) == antes and sig(pg) == 1, 'B: «Dejar así» y «Listo»: el viaje queda idéntico y sigue lo de después', [sig(pg), del_dia(pg, 0)])
        chk('paseo' not in cartel(pg).lower(), 'B: sin cambios no hay cartel de cambios', cartel(pg))
        cierre(pg, errs, 'A-B')

    # ---------- C. «Ajustar» ----------
    @sec('C · ajustar')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *ROMA, assign=DIA_PASADO, extra=N1)
        pg.evaluate("App.pickDay('r-sanpedro', 3)"); pg.wait_for_timeout(700)   # una acción cualquiera, para que la app guarde el viaje con todas sus claves (setup() escribe uno mínimo)
        pg.evaluate("if (document.querySelector('#modal.open')) App.close()"); pg.wait_for_timeout(200)
        antes = ST(pg)
        filas = abrir(pg, [0], spare=[AVENTINO])
        nc, na = filas[0]['over']['paseos'][0]['name'], filas[0]['fix']['steps'][0]['in']['name']
        elegir(pg, 0, 'fix')
        r = vent(pg)['rows'][0]
        chk(r['pick'] == 'fix' and r['btns'] == [['Dejar así', 'false'], ['Ajustar', 'true']], 'C: al tocar «Ajustar» queda marcado', r)
        elegir(pg, 0, 'keep'); chk(vent(pg)['rows'][0]['pick'] == 'keep', 'C: y se puede volver a «Dejar así»'); elegir(pg, 0, 'fix')
        listo(pg)
        ahora = ST(pg)
        chk(vent(pg) is None and del_dia(pg, 0) == sorted(V5 + [AVENTINO]), 'C: «Ajustar» y «Listo»: el paseo cambia y lo demás queda', del_dia(pg, 0))
        chk(cartel(pg) == f'Cambié el paseo «{nc}» por «{na}» el Día 1.', 'C: el cartel nombra el cambio', cartel(pg))
        chk(sig(pg) == 1, 'C: después siguen las preguntas de siempre', sig(pg))
        chk(a_pie(pg, 0) == '≈ 2,1 km' and filas_de(pg, [0]) == [], 'C: el día queda dentro del máximo más la franja, y es lo que muestra', a_pie(pg, 0))
        chk(len(antes.keys()) > 10 and sorted(ahora.keys()) == sorted(antes.keys()), 'C: el viaje guardado no tiene ningún dato nuevo de la ventana (las mismas claves que antes)', sorted(set(ahora.keys()) ^ set(antes.keys())))
        chk(all(set(a.keys()) <= {'uid', 'id', 'day', 'auto'} for a in ahora['assign']), 'C: tampoco las visitas', [a for a in ahora['assign'] if set(a.keys()) - {'uid', 'id', 'day', 'auto'}])
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1200)
        chk(del_dia(pg, 0) == sorted(V5 + [AVENTINO]) and vent(pg) is None, 'C: al recargar sigue ajustado y la ventana no vuelve a salir', del_dia(pg, 0))
        cierre(pg, errs, 'C')
        # varias ciudades: la fila nombra la ciudad (el 20/01 es el día de cambio: Roma a la mañana, Florencia a la tarde)
        pg, errs = mk(b, 390)
        legs = [{'id': 'L1', 'city': 'roma', 'start': '2027-01-19', 'end': '2027-01-20', 'hotel': None}, {'id': 'L2', 'city': 'florencia', 'start': '2027-01-20', 'end': '2027-01-21', 'hotel': None}]
        setup(pg, *ROMA, assign=auto(['r-trevi', 'r-navona', 'r-espana', VILLA], 1) + auto(['wd-Q191739', 'wd-Q271928', 'wd-Q179900', 'w-florencia-san-miniato'], 3), extra={**N1, 'trip': {'city': 'roma', 'legs': legs}})
        abrir(pg, [0, 1, 2, 3])
        v = vent(pg)
        chk(v and v['title'] == '2 días superan tu preferencia de caminata' and [r['head'] for r in v['rows']] == ['Día 2 (Roma) · mié, 20 ene', 'Día 3 (Florencia) · jue, 21 ene'],
            'C: en un viaje de varias ciudades cada fila nombra su ciudad (también el día de cambio de ciudad)', v and [v['title'], [r['head'] for r in v['rows']]])
        cierre(pg, errs, 'C (ciudades)')

    # ---------- D. Tres días ----------
    @sec('D · tres días en una pantalla')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *ROMA, assign=DIA_PASADO + auto(W5 + [TRASTEVERE], 1) + auto(X5 + [VILLA], 2), extra=N1)
        filas = abrir(pg, [0, 1, 2, 3], spare=[AVENTINO])
        v = vent(pg)
        chk(v and v['title'] == '3 días superan tu preferencia de caminata' and [r['d'] for r in v['rows']] == [0, 1, 2], 'D: tres días pasados en una sola pantalla, en orden', v and [v['title'], [r['d'] for r in v['rows']]])
        if not v: cierre(pg, errs, 'D'); return
        chk(v['sub'] == 'Elegí qué hacer con cada día. Si no tocás nada, quedan como están.' and v['all'] == 'Ajustar todos', 'D: la bajada en plural y el atajo «Ajustar todos»', [v['sub'], v['all']])
        chk(all(r['pick'] == 'keep' and len(r['btns']) == 2 for r in v['rows']), 'D: cada día tiene su respuesta y todos arrancan en «Dejar así»', [(r['d'], r['pick'], r['fix']) for r in v['rows']])
        chk(len({r['fix'] for r in v['rows']}) == 3 and sum('por «' in r['fix'] for r in v['rows']) <= 1, 'D: dos días no proponen el mismo paseo de reemplazo', [r['fix'] for r in v['rows']])
        chk(not pg.evaluate(DESBORDE), 'J: a 390 px nada se desborda (tres días)', pg.evaluate(DESBORDE))
        alto = pg.evaluate("(() => { const d = document.querySelector('#dlg'), y = document.querySelector('#dlgYes').getBoundingClientRect(); d.scrollTop = d.scrollHeight; const y2 = document.querySelector('#dlgYes').getBoundingClientRect(); return [d.getBoundingClientRect().bottom <= innerHeight + 0.5, y2.bottom <= innerHeight + 0.5]; })()")
        chk(all(alto), 'J: si la lista es larga, se desliza dentro de la ventana y «Listo» se alcanza', alto)
        pg.click('#excall'); pg.wait_for_timeout(150)
        chk([r['pick'] for r in vent(pg)['rows']] == ['fix', 'fix', 'fix'], 'D: «Ajustar todos» marca todos los días que tienen ajuste', [r['pick'] for r in vent(pg)['rows']])
        elegir(pg, 1, 'keep'); elegir(pg, 2, 'keep')
        d1, d2 = del_dia(pg, 1), del_dia(pg, 2)
        listo(pg)
        chk(CENTRO not in del_dia(pg, 0) and del_dia(pg, 1) == d1 and del_dia(pg, 2) == d2, 'D: se ajusta un día y se dejan dos: esos dos quedan tal cual', [del_dia(pg, 0), del_dia(pg, 1), del_dia(pg, 2)])
        chk([f['d'] for f in filas_de(pg, [0, 1, 2, 3])] == [1, 2] and 'Día 1' in cartel(pg) and 'Día 2' not in cartel(pg) and 'Día 3' not in cartel(pg), 'D: el día ajustado ya no está pasado; los otros dos siguen, porque así se eligió', [cartel(pg), [f['d'] for f in filas_de(pg, [0, 1, 2, 3])]])
        cierre(pg, errs, 'D')
        # ajustar los tres
        pg, errs = mk(b, 390)
        setup(pg, *ROMA, assign=DIA_PASADO + auto(W5 + [TRASTEVERE], 1) + auto(X5 + [VILLA], 2), extra=N1)
        abrir(pg, [0, 1, 2, 3], spare=[AVENTINO]); pg.click('#excall'); pg.wait_for_timeout(120); listo(pg)
        c = cartel(pg)
        chk(filas_de(pg, [0, 1, 2, 3]) == [] and all(f'Día {n}' in c for n in (1, 2, 3)), 'D: ajustados los tres, ninguno queda pasado y el cartel los nombra', [c, [(f['d'], f['over']['total']) for f in filas_de(pg, [0, 1, 2, 3])]])
        ids = [a['id'] for a in ST(pg)['assign']]
        chk(len(ids) == len(set(ids)) and all(x in ids for x in V5 + W5 + X5), 'D: no se repite ningún lugar y no se sacó ningún monumento, museo ni parque', ids)
        cierre(pg, errs, 'D (los tres)')

    # ---------- E. Lo que no se ajusta ----------
    @sec('E · un día sin ajuste')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *ROMA, assign=DIA_PASADO, extra=N1)
        antes = ST(pg)
        filas = abrir(pg, [0], must=[CENTRO], spare=[AVENTINO])
        nc = filas[0]['over']['paseos'][0]['name']
        r = vent(pg)['rows'][0]
        chk(r['fix'] == f'No lo ajusto: «{nc}» es imprescindible para vos.' and r['no'] and r['btns'] == [], 'E: un paseo imprescindible no se toca: la fila lo dice y no tiene botones', r)
        chk(not vent(pg)['all'], 'E: sin días para ajustar no hay «Ajustar todos»')
        listo(pg)
        chk(ST(pg) == antes and sig(pg) == 1, 'E: «Listo» deja todo como está', del_dia(pg, 0))
        cierre(pg, errs, 'E')
        # un paseo que ya estaba (no es de esta corrida) y un día con 3 visitas
        pg, errs = mk(b, 390)
        ya = [{k: v for k, v in a.items() if k != 'auto' or a['id'] != CENTRO} for a in DIA_PASADO]   # el paseo no lleva `auto`: ya estaba antes de armar
        setup(pg, *ROMA, assign=ya + auto(['r-sanpedro', 'r-altare', VILLA], 1), extra=N1)
        abrir(pg, [0, 1])
        v = vent(pg)
        chk(v and len(v['rows']) == 2 and v['rows'][0]['fix'].endswith('ya estaba en el día antes de armar.') and v['rows'][0]['btns'] == [], 'E: un paseo que ya estaba en el día no se toca', v and v['rows'][0])
        chk(v and v['rows'][1]['fix'] == 'No lo ajusto: sin el paseo, el día quedaría con menos de 3 visitas.' and v['rows'][1]['btns'] == [], 'E: un día con 3 visitas no pierde el paseo: solo se avisa', v and v['rows'][1])
        cierre(pg, errs, 'E (otros motivos)')

    # ---------- F. Cerrar sin elegir ----------
    @sec('F · cerrar con la ✕, con Esc o tocando afuera')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *ROMA, assign=DIA_PASADO, extra=N1)
        antes = ST(pg)
        for i, (como, hacer) in enumerate([('la ✕', lambda: pg.click('#dlg .dlgx')), ('Esc', lambda: pg.keyboard.press('Escape')), ('tocar afuera', lambda: pg.mouse.click(8, 8))]):
            abrir(pg, [0], spare=[AVENTINO]); elegir(pg, 0, 'fix')   # aunque haya marcado «Ajustar», cerrar sin «Listo» no hace nada
            hacer(); pg.wait_for_timeout(500)
            chk(vent(pg) is None and ST(pg) == antes and sig(pg) == i + 1, f'F: cerrar con {como}: nada cambia y siguen las preguntas de después', [vent(pg) is None, sig(pg), del_dia(pg, 0)])
        cierre(pg, errs, 'F')

    # ---------- G. A mano no hay ventana ----------
    @sec('G · sumar un paseo a mano')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *ROMA, assign=auto(V5), extra=N1)
        pg.evaluate("id => App.pickDay(id, 0)", CENTRO); pg.wait_for_timeout(900)
        chk(CENTRO in del_dia(pg, 0) and len(filas_de(pg, [0])) == 1, '(control) el paseo quedó en el día y el día supera el máximo', del_dia(pg, 0))
        chk(vent(pg) is None, 'G: al sumar un paseo a mano no sale la ventana (es solo al terminar el armado)')
        cierre(pg, errs, 'G')

    # ---------- H. El asistente de verdad ----------
    @sec('H · el asistente')
    def _():
        v, dias = None, [0, 1, 2]
        for intento in (1, 2, 3):
            pg, errs = mk(b, 390)
            setup(pg, *PARIS, extra=N1)
            wz_abrir(pg, 3)
            pg.check('#w_paseos'); pg.wait_for_timeout(100); wz_contador(pg, 'paseo', 1)
            wz_generar(pg)
            pasos = []
            d = pg.evaluate("(() => { const d = document.querySelector('#dlgback.open #dlg'); return d ? d.className : ''; })()")
            if 'aviso' in d: pasos.append('aviso'); pg.click('#dlgYes'); pg.wait_for_timeout(600)
            v = vent(pg)
            esperadas = [f['d'] for f in filas_de(pg, dias)]
            chk((v is not None) == bool(esperadas) and (v is None or [r['d'] for r in v['rows']] == esperadas), f'H: París, 3 días, nivel 1, con paseos: la ventana sale si hay días pasados y los lista todos ({len(esperadas)} esta vez)', [esperadas, v and [r['d'] for r in v['rows']], pasos])
            n_assign = len(ST(pg)['assign'])
            chk(n_assign >= 6, '(control) el asistente armó el viaje', n_assign)
            if v: break
            cierre(pg, errs, f'H (intento {intento}: ningún día pasado)')
        chk(v is not None, 'H: (preparación) en alguno de tres armados de París en nivel 1 con paseos queda un día pasado: sin eso la sección no vio la ventana', intento)
        if v is None: return
        chk(not any('ya estaba' in r['fix'] or 'caminata tuya' in r['fix'] for r in v['rows']), 'H: el viaje estaba vacío: ningún paseo figura como «ya estaba» (lo armado en esta corrida se reconoce)', [r['fix'] for r in v['rows']])
        chk(not v['sum'] or v['sum'].startswith('Itinerario listo:'), 'H: si no hubo ventana de avisos antes, esta dice que el itinerario está listo', [pasos, v['sum']])
        chk(('aviso' in pasos) != bool(v['sum']), 'H: «Itinerario listo» se dice una sola vez (en la ventana de avisos o en esta)', [pasos, v['sum']])
        con = [r['d'] for r in v['rows'] if r['btns']]
        for x in con: elegir(pg, x, 'fix')
        fijos = sorted(a['id'] for a in ST(pg)['assign'] if not a['id'].startswith('w-'))
        listo(pg)
        quedan = [f['d'] for f in filas_de(pg, dias)]
        chk(not set(quedan) & set(con), 'H: los días que se ajustaron quedan dentro del máximo más la franja', [con, quedan, cartel(pg)])
        chk(sorted(a['id'] for a in ST(pg)['assign'] if not a['id'].startswith('w-')) == fijos, 'H: el ajuste no tocó ningún monumento, museo ni parque')
        chk(vent(pg) is None, 'H: la ventana se cierra')
        sigue = titulo(pg)
        chk(sigue == '' or 'temprano' in sigue or sigue.startswith('¿Reprogramar'), 'H: después sigue lo de siempre (reprogramar o el día que termina temprano), o nada', sigue)
        chk('Itinerario listo' not in cartel(pg), 'H: el cartel de después no repite «Itinerario listo»', cartel(pg))
        cierre(pg, errs, 'H')

    # ---------- I. La nota del tramo ----------
    @sec('I · la nota del tramo')
    def _():
        NOTAS = "(() => { " + T + " return [...document.querySelectorAll('#timeline .legline')].map(e => t(e)); })()"
        pg, errs = mk(b, 390)
        setup(pg, *ROMA, assign=auto(V5 + [AVENTINO]), extra=N1)
        dia(pg, 0)
        ls = pg.evaluate(NOTAS); con = [x for x in ls if 'según tu preferencia de caminata' in x]
        chk(len(con) >= 1 and all('a pie serían' in x and 'estimado' in x for x in con), 'I: en el nivel 1, el tramo que va en transporte aunque a pie se llegue igual o antes dice «según tu preferencia de caminata»', ls)
        chk(all(x.index('a pie serían') < x.index('según tu preferencia de caminata') for x in con), 'I: la nota va después de «a pie serían…»', con[:2])
        chk(not pg.evaluate("document.documentElement.scrollWidth > innerWidth + 1"), 'J: con la nota, el día no se desplaza de costado a 390 px')
        cierre(pg, errs, 'I')
        pg, errs = mk(b, 390)
        setup(pg, *ROMA, assign=auto(V5 + [AVENTINO]), extra=N6)
        dia(pg, 0)
        ls = pg.evaluate(NOTAS)
        chk(len(ls) >= 3 and not any('según tu preferencia de caminata' in x for x in ls), 'I: en el nivel 6 esos tramos se caminan y la nota no aparece', ls)
        cierre(pg, errs, 'I (nivel 6)')

    # ---------- J. Escritorio ----------
    @sec('J · 1280 px')
    def _():
        pg, errs = mk(b, 1280, 800, mobile=False)
        setup(pg, *ROMA, assign=DIA_PASADO + auto(W5 + [TRASTEVERE], 1) + auto(X5 + [VILLA], 2), extra=N1)
        abrir(pg, [0, 1, 2, 3], spare=[AVENTINO])
        chk(vent(pg) is not None and not pg.evaluate(DESBORDE), 'J: a 1280 px nada se desborda', pg.evaluate(DESBORDE))
        cierre(pg, errs, 'J')

    # ---------- K. El orden de las ventanas ----------
    MIO = [{'uid': 'm0', 'id': 'r-trevi', 'day': 0}, {'uid': 'm1', 'id': 'r-espana', 'day': 0}]   # el Día 1 lo armó el viajero (no es de la corrida)
    VATICANO = ['r-sanpedro', 'r-castel', 'r-panteon']   # el Panteón queda lejos de los otros dos y al lado de lo del Día 1: es lo que se ofrece reprogramar
    @sec('K · el orden de las ventanas al terminar el armado')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *ROMA, assign=MIO + auto(VATICANO + [VILLA], 1), extra=N1)
        nv = filas_de(pg, [1])[0]['over']['paseos'][0]['name']
        final(pg, [1], head='4 visitas en Día 2.', avisos=['Un aviso de prueba.'])
        chk(titulo(pg) == 'Itinerario listo' and 'Un aviso de prueba.' in txt(pg, '#dlg') and vent(pg) is None, 'K: primero, la ventana «Itinerario listo» con los avisos', titulo(pg))
        pg.click('#dlgYes'); pg.wait_for_timeout(500)
        v = vent(pg)
        chk(v is not None and v['title'] == 'El Día 2 supera tu preferencia de caminata' and not v['sum'], 'K: después, la de caminata, sin repetir «Itinerario listo»', v and [v['title'], v['sum']])
        chk(v is not None and v['rows'][0]['fix'] == f'Si ajusto: saco el paseo «{nv}» y el día queda en ≈ 0,6 km.', '(preparación) el ajuste es sacar el paseo', v and v['rows'][0]['fix'])
        elegir(pg, 1, 'fix'); listo(pg)
        chk(titulo(pg) == '¿Reprogramar para el Día 1?' and 'Panteón' in txt(pg, '#dlg'), 'K: después, «¿Reprogramar…?» (se calcula con el paseo ya sacado)', [titulo(pg), txt(pg, '#dlg')[:120]])
        chk(cartel(pg) == f'Saqué el paseo «{nv}» del Día 2.', 'K: el cartel dice lo que hizo el ajuste', cartel(pg))
        pg.click('#dlgYes'); pg.wait_for_timeout(800)
        chk('r-panteon' in del_dia(pg, 0) and del_dia(pg, 1) == ['r-castel', 'r-sanpedro'], '(control) «Reprogramar» pasó el Panteón al Día 1', [del_dia(pg, 0), del_dia(pg, 1)])
        chk(titulo(pg) == 'El Día 2 termina temprano', 'K: y al final, el día que termina temprano', titulo(pg))
        chk('Itinerario listo' not in cartel(pg) and 'pasó al Día 1' in cartel(pg), 'K: «Itinerario listo» se dijo una sola vez: el cartel solo cuenta lo que se movió', cartel(pg))
        pg.click('#dlgNo'); pg.wait_for_timeout(450)
        chk(titulo(pg) == '', 'K: no queda ninguna ventana abierta', titulo(pg))
        cierre(pg, errs, 'K')
        # sin avisos: la de caminata es la primera y dice ella «Itinerario listo»; cerrarla con la ✕ sigue con lo demás sin cambiar nada
        pg, errs = mk(b, 390)
        setup(pg, *ROMA, assign=MIO + auto(VATICANO + [VILLA], 1), extra=N1)
        antes = ST(pg)
        final(pg, [1], head='4 visitas en Día 2.')
        v = vent(pg)
        chk(v is not None and v['sum'] == 'Itinerario listo: 4 visitas en Día 2.', 'K: sin avisos, la ventana de caminata es la primera y dice «Itinerario listo: …»', v and v['sum'])
        pg.click('#dlg .dlgx'); pg.wait_for_timeout(500)
        chk(titulo(pg).startswith('¿Reprogramar') and ST(pg) == antes, 'K: al cerrarla con la ✕ sigue «¿Reprogramar…?» y nada cambió', titulo(pg))
        pg.click('#dlgNo'); pg.wait_for_timeout(500)
        chk('Itinerario listo' not in cartel(pg) and ST(pg) == antes, 'K: «Mantener itinerario» no repite «Itinerario listo» en el cartel ni cambia nada', cartel(pg))
        cierre(pg, errs, 'K (sin avisos)')
        # sin días pasados todo sigue como antes de esta versión: el cartel corto «Itinerario listo: …»
        pg, errs = mk(b, 390)
        setup(pg, *ROMA, assign=auto(V5, 1), extra=N6)
        final(pg, [1], head='5 visitas en Día 2.')
        chk(vent(pg) is None and cartel(pg) == 'Itinerario listo: 5 visitas en Día 2.', 'K: sin días pasados no hay ventana de caminata y el cartel dice «Itinerario listo: …», como siempre', [titulo(pg), cartel(pg)])
        cierre(pg, errs, 'K (sin días pasados)')

    # ---------- L. Lo recién sacado no se vuelve a ofrecer ----------
    # Turku, nivel 1: tres visitas y el paseo del río. Sin el paseo el día termina temprano, y ese paseo es de lo más cercano al recorrido: fuera de una
    # corrida del asistente está entre las tres primeras sugerencias (control); justo después de que el ajuste lo sacó, no se ofrece.
    @sec('L · el día que termina temprano no ofrece el paseo recién sacado')
    def _():
        TURKU = ('turku', '2027-04-20', '2027-04-23')
        TRES, RIO = ['wd-Q136893', 'wd-Q1187606', 'wd-Q2601015'], 'w-turku-rio-aura-forum-marinum-castillo'
        NOMBRES = "(() => { " + T + " return [...document.querySelectorAll('#modal .erow .grow > b')].map(e => t(e)); })()"
        def ofrecidos(pg):
            pg.evaluate("App.earlyCat('todo')"); pg.wait_for_timeout(350); return pg.evaluate(NOMBRES)
        pg, errs = mk(b, 390)
        setup(pg, *TURKU, assign=auto(TRES + [RIO], 1), extra=N1)
        fs = filas_de(pg, [1]); nc = fs[0]['over']['paseos'][0]['name'] if fs else '(el día no se pasa)'
        final(pg, [1], head='4 visitas en Día 2.')
        v = vent(pg)
        chk(v is not None and v['rows'][0]['fix'].startswith('Si ajusto: saco el paseo'), '(preparación) el día se pasa y el ajuste es sacar el paseo', v and v['rows'][0]['fix'])
        elegir(pg, 1, 'fix'); listo(pg)
        chk(titulo(pg) == 'El Día 2 termina temprano' and nc not in txt(pg, '#dlg'), 'L: la pregunta del día que termina temprano no nombra el paseo recién sacado', [titulo(pg), txt(pg, '#dlg')[:300]])
        pg.click('#dlgYes'); pg.wait_for_timeout(600)
        lista = ofrecidos(pg)
        chk(len(lista) >= 1 and not any(nc in x for x in lista), 'L: y la lista para agregar tampoco lo ofrece (sí otros lugares)', [nc, lista])
        chk(RIO not in del_dia(pg, 1), '(control) el paseo sigue fuera del día', del_dia(pg, 1))
        cierre(pg, errs, 'L')
        # (control) el mismo día sin el paseo, fuera de una corrida del asistente: ahí sí se ofrece, y primero
        pg, errs = mk(b, 390)
        setup(pg, *TURKU, assign=auto(TRES, 1), extra=N1)
        pg.evaluate("App.early(1)"); pg.wait_for_timeout(600)
        libres = ofrecidos(pg)
        chk(any(nc in x for x in libres[:3]), '(control) con el paseo fuera del viaje, la lista del día lo ofrece entre los tres primeros: la comprobación de arriba mira algo', [nc, libres[:4]])
        cierre(pg, errs, 'L (control)')

    # ---------- M. Los otros motivos, un nombre con HTML y «No pude ajustar…» ----------
    @sec('M · otros motivos y «No pude ajustar»')
    def _():
        def fila(assign, dias=[0], extra=None, **op):
            pg, errs = mk(b, 390)
            setup(pg, *ROMA, assign=assign, extra={**N1, **(extra or {})})
            fs = abrir(pg, dias, **op); v = vent(pg)
            return pg, errs, fs, (v['rows'][0] if v and v['rows'] else None)
        con = lambda **k: auto(V5) + [{'uid': 'p1', 'id': CENTRO, 'day': 0, 'auto': True, **k}]
        pg, errs, fs, r = fila(con(time='10:00'), spare=[AVENTINO])
        nc = fs[0]['over']['paseos'][0]['name'] if fs else ''
        chk(r is not None and r['fix'] == f'No lo ajusto: «{nc}» tiene hora fijada o entrada.' and r['btns'] == [], 'M: un paseo con hora fijada no se toca y la fila lo dice', r)
        cierre(pg, errs, 'M (hora fijada)')
        pg, errs, fs, r = fila(con(pause={'m': 45}), spare=[AVENTINO])
        chk(r is not None and r['fix'] == f'No lo ajusto: «{nc}» tiene una pausa tuya y no hay otro día donde entre.' and r['btns'] == [], 'M: un paseo con una pausa tuya, sin otro día donde entre, no se toca', r)
        cierre(pg, errs, 'M (pausa)')
        pg, errs, fs, r = fila(auto(V5 + W5 + X5[:3]))
        chk(r is not None and r['fix'].startswith('No hay un paseo a pie para ajustar: el total viene de las visitas') and r['btns'] == [] and 'Paseo «' not in r['why'], 'M: un día pasado sin paseo a pie: se avisa de dónde viene el total', r)
        cierre(pg, errs, 'M (sin paseo)')
        pg, errs, fs, r = fila(auto(V5 + W5 + X5[:2] + [AVENTINO]))
        chk(r is not None and r['fix'] == 'No encontré cómo dejarlo dentro de tu máximo.' and r['btns'] == [], 'M: si ni sacando el paseo alcanza (12 visitas), lo dice y no cambia nada', r)
        cierre(pg, errs, 'M (no alcanza)')
        # una caminata del viajero, desde un lugar suyo cuyo nombre trae HTML: se muestra como texto
        MALO = '<img src=x onerror="window.__xss=1"><i>Bar</i>'
        mio = {'myPlaces': [{'id': 'u1', 'city': 'roma', 'name': MALO, 'cat': 'restaurante', 'lat': 41.9000, 'lng': 12.4800, 'visit': 45, 'price': None, 'note': ''}]}
        pg, errs = mk(b, 390)
        setup(pg, *ROMA, assign=auto(V5), extra={**N1, **mio})
        pg.evaluate("App.createWalk('u1', 'r-sanpedro', 0)"); pg.wait_for_timeout(900)   # como desde la pantalla: un paseo a pie propio entre dos lugares del día
        abrir(pg, [0]); v = vent(pg); r = v['rows'][0] if v and v['rows'] else None
        chk(r is not None and r['fix'].endswith('es una caminata tuya.') and r['btns'] == [], 'M: una caminata tuya no se toca y la fila lo dice', r)
        chk(r is not None and MALO in r['fix'] and MALO in r['why'], 'M: un nombre con HTML se muestra como texto, tal cual', r)
        dentro = pg.evaluate("[document.querySelectorAll('#dlg.exceso img, #dlg.exceso i').length, window.__xss === undefined]")
        chk(dentro == [0, True], 'M: ese HTML no se interpreta (ni imagen ni cursiva dentro de la ventana, y no corrió nada)', dentro)
        cierre(pg, errs, 'M (caminata propia, nombre con HTML)')
        # el día que se cambia de ciudad, con las dos jornadas pasadas: si el ajuste de la segunda depende del de la primera, no se propone
        pg, errs = mk(b, 390)
        legs = [{'id': 'L1', 'city': 'roma', 'start': '2027-01-19', 'end': '2027-01-20', 'hotel': None}, {'id': 'L2', 'city': 'florencia', 'start': '2027-01-20', 'end': '2027-01-22', 'hotel': None}]
        roma = [{'uid': f'a{i}', 'id': x, 'day': 1, 'auto': True, **({'pause': {'m': 45}} if x == 'wd-Q83425' else {})} for i, x in enumerate(['wd-Q5786', 'wd-Q625149', 'wd-Q83425', 'r-doria', 'w-r-antigua', 'w-r-vaticano'])]
        # v58.67: la jornada de Florencia tenía otros dos lugares ('wd-Q913058' y 'wd-Q13453137'). Con el orden nuevo del día (un paseo ya no se corta
        # para ir a un lugar y volver: optimizer.sinIdaYVuelta) esa jornada camina menos y sacar un paseo pasó a valer con y sin el ajuste de Roma,
        # así que dejó de mostrar este caso. Con estos lugares se da de nuevo: son los mismos de B21 en tests/unit/exceso.test.mjs.
        flor = auto(['wd-Q191739', 'wd-Q51252', 'wd-Q29286', 'w-florencia-duomo-pitti', 'w-florencia-san-lorenzo-annunziata'], 2) + [{'uid': 'c0', 'id': 'wd-Q2418618', 'day': 3, 'auto': True}, {'uid': 'c1', 'id': 'w-florencia-san-miniato', 'day': 3, 'auto': True, 'pause': {'m': 45}}]
        # v58.69: el caso está armado con el horario y los minutos que tenía el Palacio Pitti ('wd-Q29286', 10 a 18, 90 min). Desde esta versión toma el horario de la Galería
        # Palatina, que es lo que se visita adentro (8:15 a 18:30), y dura 2 horas: el orden del día de Florencia cambia y el caso no se da (igual que B21 en
        # tests/unit/exceso.test.mjs, donde se comprobó que es lo único que cambió). Se sirve Florencia con los datos de antes para seguir probando lo mismo.
        pg.route('**/ciudades/florencia.*.js', lambda r: r.fulfill(status=200, content_type='text/javascript', body=pitti_de_antes()))
        # v58.56: este caso está armado con los minutos de los tramos en transporte público (como B21 en tests/unit/exceso.test.mjs). Desde la 58.56 el
        # nivel 1 sin elegir va en taxi, que tarda otros minutos y deja a la jornada de Florencia sin ajuste posible: se elige «transporte público»
        # para seguir probando lo mismo que antes.
        setup(pg, *ROMA, assign=roma + flor, extra={'prefs': {**N1['prefs'], 'move': 'publico'}, 'trip': {'city': 'roma', 'legs': legs}})
        abrir(pg, [0, 1, 2, 3, 4]); v = vent(pg)
        f2 = next((r for r in (v['rows'] if v else []) if r['d'] == 2), None)
        chk(v is not None and v['title'] == 'El Día 2 supera tu preferencia de caminata' and [r['d'] for r in v['rows']] == [1, 2] and 'Día 2 (Roma)' in v['rows'][0]['head'] and 'Día 2 (Florencia)' in v['rows'][1]['head'],
            'M: en el día que se cambia de ciudad hay una fila por ciudad y el título cuenta un solo día', v and [v['title'], [r['head'] for r in v['rows']]])
        chk(f2 is not None and f2['fix'] == 'No lo ajusto: ese día cambiás de ciudad y el ajuste depende de lo que elijas para la otra parte del día.' and f2['btns'] == [], 'M: si el ajuste de la segunda ciudad depende del de la primera, no se propone y la fila lo dice', f2)
        etiquetas = pg.evaluate("[...document.querySelectorAll('#dlg.exceso .excbtns')].map(e => e.getAttribute('aria-label'))")
        chk(etiquetas == ['Qué hacer con el Día 2 (Roma)'], 'M: el grupo de botones nombra la ciudad', etiquetas)
        cierre(pg, errs, 'M (cambio de ciudad)')
        # «No pude ajustar…»: lo que la ventana mostró ya no se puede hacer (el paseo de reemplazo se usó en otro día mientras estaba abierta)
        pg, errs = mk(b, 390)
        setup(pg, *ROMA, assign=DIA_PASADO + auto(['r-sanpedro'], 2), extra=N1)
        abrir(pg, [0], spare=[AVENTINO])
        chk(' por «' in vent(pg)['rows'][0]['fix'], '(preparación) el ajuste es cambiar el paseo por otro', vent(pg)['rows'][0]['fix'])
        pg.evaluate("id => App.pickDay(id, 2)", AVENTINO); pg.wait_for_timeout(700)
        antes = del_dia(pg, 0)
        chk(AVENTINO in del_dia(pg, 2) and vent(pg) is not None, '(preparación) el paseo de reemplazo quedó en otro día y la ventana sigue abierta', [del_dia(pg, 2), vent(pg) is not None])
        elegir(pg, 0, 'fix'); listo(pg)
        chk(cartel(pg) == 'No pude ajustar el Día 1: quedó como estaba.' and del_dia(pg, 0) == antes and CENTRO in antes, 'M: si el ajuste mostrado ya no se puede hacer, avisa «No pude ajustar…» y el día queda como estaba', [cartel(pg), del_dia(pg, 0)])
        chk(sig(pg) == 1 and vent(pg) is None, 'M: y siguen las preguntas de después', sig(pg))
        cierre(pg, errs, 'M (no pude ajustar)')

    print('PAGEERR total:', len(TOTAL))
    b.close()
