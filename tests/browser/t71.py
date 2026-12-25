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
#    Es una métrica, no un itinerario: el armado trabaja contra el reloj.
# I. La nota «según tu preferencia de caminata» en los tramos que van en transporte por el tope por tramo.
# J. A 390 px y a 1280 px nada se desborda.   K. Sin errores de página.
import sys, json, re; sys.path.insert(0, '/tmp/h8')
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
        pg, errs = mk(b, 390)
        setup(pg, *PARIS, extra=N1)
        wz_abrir(pg, 3)
        pg.check('#w_paseos'); pg.wait_for_timeout(100); wz_contador(pg, 'paseo', 1)
        wz_generar(pg)
        pasos = []
        d = pg.evaluate("(() => { const d = document.querySelector('#dlgback.open #dlg'); return d ? d.className : ''; })()")
        if 'aviso' in d: pasos.append('aviso'); pg.click('#dlgYes'); pg.wait_for_timeout(600)
        v = vent(pg)
        dias = [0, 1, 2]
        esperadas = [f['d'] for f in filas_de(pg, dias)]
        chk((v is not None) == bool(esperadas) and (v is None or [r['d'] for r in v['rows']] == esperadas), f'H: París, 3 días, nivel 1, con paseos: la ventana sale si hay días pasados y los lista todos ({len(esperadas)} esta vez)', [esperadas, v and [r['d'] for r in v['rows']], pasos])
        n_assign = len(ST(pg)['assign'])
        chk(n_assign >= 6, '(control) el asistente armó el viaje', n_assign)
        if v:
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

    print('PAGEERR total:', len(TOTAL))
    b.close()
