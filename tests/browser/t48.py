# v58.5 · «Un día que cierra bien» (86 y 90): la tarjeta del día, sus botones y el aviso al armar o al recibir un enlace. Datos REALES de Roma.
# Un día cargado de más deja la última visita fuera de su horario (Castel Sant'Angelo termina a las 20:20 y cierra a las 19:30): el día lo dice con el dato
# concreto y ofrece pasarla a otro día (solo donde entra), verla por fuera o quitarla. Lo que tiene entrada u horario fijado solo se puede cambiar de horario.
import sys, json, re; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OUT = '/tmp/h8/s/'
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:300]))
def sec(nombre):
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:200])
    return deco
def S(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
def toast(pg): return pg.evaluate("document.querySelector('#toast').textContent")
def aviso(pg):   # v58.15: el aviso del final del armado sale en la ventana «Itinerario listo» (con ✕ y «Entendido»); si no hay ventana, en el cartel de siempre
    return pg.evaluate("(() => { const d = document.querySelector('#dlgback.open #dlg'); return (d ? d.innerText + ' ' : '') + document.querySelector('#toast').textContent; })()")
def card(pg): return pg.inner_text('.daycheck') if pg.locator('.daycheck').count() else ''
def btns(pg): return [x.strip() for x in pg.eval_on_selector_all('.daycheck button', 'els => els.map(e => e.innerText.replace(/\\s+/g, " ").trim())')]
def sin_desborde(pg): return pg.evaluate("() => document.documentElement.scrollWidth <= innerWidth + 1")
def ver_dia(pg, k):
    pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300)
    pg.evaluate(f"App.view({k})"); pg.wait_for_timeout(500)
def settle(pg):
    for _ in range(3):
        pg.evaluate("if (document.querySelector('#dlgback.open')) App.dlg(false)"); pg.wait_for_timeout(300)
        pg.evaluate("if (document.querySelector('#modal.open')) App.close()"); pg.wait_for_timeout(200)
CARGADO = ['r-coliseo', 'r-foro', 'r-sanpedro', 'r-castel', 'wd-Q523026', 'wd-Q159884']   # seis lugares reales en un solo día
ASG = [{'uid': f'c{i}', 'id': id, 'day': 0} for i, id in enumerate(CARGADO)]
AP = lambda **k: {'excursions': [], 'must': [], 'exclude': [], 'strict': False, 'freeFirst': False, 'outsideFree': False, 'dayCap': None, **k}
TK = lambda i, id, d, h: {'id': i, 'placeId': id, 'date': d, 'time': h, 'provider': 'Tiqets', 'qty': 1, 'price': 16, 'cur': '€', 'code': 'X1', 'holder': 'Franco', 'files': []}

with sync_playwright() as p:
    b = browser(p)

    # ---------- A. un día cargado de más: la última visita no entra y la tarjeta lo dice ----------
    @sec('A · tarjeta del día')
    def _():
        for W in (390, 360):
            pg, errs = mk(b, W)
            setup(pg, 'roma', '2027-01-19', '2027-01-21', ASG)
            ver_dia(pg, 0)
            c = card(pg)
            chk('Una visita no entra en su horario' in c and "Castel Sant'Angelo" in c, f'A1 ({W}): la tarjeta dice cuál no entra', c[:200])
            chk('abre de 09:00 a 19:30' in c and re.search(r'18:\d\d a 20:\d\d', c) is not None, f'A2 ({W}): con el horario del lugar y el que tendría la visita', c)
            bt = btns(pg)
            chk(bt[:2] == ['Mover al Día 2', 'Mover al Día 3'], f'A3 ({W}): ofrece pasarla a los dos días donde sí entra', bt)
            chk('Visita exterior' in bt and 'Quitar' in bt, f'A4 ({W}): y verla por fuera o quitarla', bt)
            chk(sin_desborde(pg), f'A5 ({W}): sin desborde horizontal')
            try: pg.wait_for_selector('.daycheck button', state='visible', timeout=4000)
            except Exception: pass
            hs = pg.eval_on_selector_all('.daycheck button', 'els => els.map(e => e.getBoundingClientRect().height)')
            diag = pg.evaluate("""() => { const c = document.querySelector('.daycheck'); const out = { app: (document.querySelector('.app') || {}).className, y: scrollY, card: c ? [...Object.values(c.getBoundingClientRect().toJSON())].map(Math.round) : null, hid: [] };
              let e = c; while (e && e !== document.body) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || e.hidden) out.hid.push(e.tagName + '#' + e.id + '.' + e.className + ':' + cs.display + '/' + cs.visibility); e = e.parentElement; } return out; }""")
            chk(all(h >= 32 for h in hs), f'A6 ({W}): botones de al menos 32 px de alto', (hs, diag))
            if W == 390: pg.screenshot(path=OUT + 'v585_tarjeta_390.png')
            # el resumen de «Todos» también avisa
            pg.evaluate("App.view('all')"); pg.wait_for_timeout(400)
            sw = pg.eval_on_selector_all('.sumwarn', 'els => els.map(e => e.innerText.replace(/\\s+/g, " ").trim())')
            chk(sw == ['Una visita no entra en su horario'], f'A7 ({W}): en la lista de días solo el Día 1 avisa', sw)
            ver_dia(pg, 0)
            if W == 390:
                pg.click('.daycheck button:has-text("Mover al Día 2")'); pg.wait_for_timeout(600)
                st = S(pg)
                ca = [a for a in st['assign'] if a['id'] == 'r-castel']
                chk(len(ca) == 1 and ca[0]['day'] == 1, 'A8: «Mover al Día 2» pasa Castel Sant\'Angelo al Día 2 y queda guardado', ca)
                chk(len(st['assign']) == 6, 'A8: no se pierde ni se repite ninguna visita', len(st['assign']))
                chk('pasó al Día 2' in toast(pg), 'A8: avisa que pasó al Día 2', toast(pg))
                chk(card(pg) == '', 'A9: el Día 1 ya no tiene tarjeta (todo entra)', card(pg)[:120])
                ver_dia(pg, 1)
                nom = pg.eval_on_selector_all('.stop h4', 'els => els.map(e => e.innerText.trim())')
                chk(nom == ["Castel Sant'Angelo"] and card(pg) == '', 'A10: el Día 2 muestra la visita, sin tarjeta', (nom, card(pg)[:100]))
            chk(not [e for e in errs if 'PAGEERR' in e], f'A: sin errores de página ({W})', errs[:2])
            pg.close()

    # ---------- B. cerrado ese día (lunes): un museo que no se ve por fuera, y un imprescindible que sí ----------
    # (lo que se puede ver por fuera y no es imprescindible ni tiene entrada ya lo pasa solo a «Visita exterior» la app de antes: no es un caso de esta tarjeta)
    @sec('B · cerrado ese día')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-18', '2027-01-20', [{'uid': 'k1', 'id': 'r-borghese', 'day': 0}])   # lunes 18: la Galería Borghese cierra los lunes
        ver_dia(pg, 0)
        c = card(pg)
        chk('Galería Borghese' in c and 'está cerrado ese día (cierra los lunes)' in c, 'B1: dice que cierra los lunes', c)
        bt = btns(pg)
        chk(bt[:2] == ['Mover al Día 2', 'Mover al Día 3'] and 'Quitar' in bt, 'B2: ofrece el martes y el miércoles, o quitarla', bt)
        chk('Visita exterior' not in bt, 'B3: y no ofrece verla por fuera (no se puede)', bt)
        pg.click('.daycheck .rmbtn'); pg.wait_for_timeout(400)
        chk(pg.evaluate("document.querySelector('#dlgback.open') !== null"), 'B4: «Quitar» pide confirmar (el mismo aviso de siempre)')
        pg.evaluate("App.dlg(true)"); pg.wait_for_timeout(500)
        chk(S(pg)['assign'] == [] and card(pg) == '', 'B5: confirmado, se quita y la tarjeta desaparece', S(pg)['assign'])
        chk(not [e for e in errs if 'PAGEERR' in e], 'B: sin errores de página', errs[:2])
        pg.close()
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-18', '2027-01-20', [{'uid': 'k1', 'id': 'r-castel', 'day': 0}], None, [], {'autoPrefs': AP(must=['r-castel'])})   # imprescindible: no se pasa solo a «exterior»
        ver_dia(pg, 0)
        c = card(pg); bt = btns(pg)
        chk("Castel Sant'Angelo" in c and 'cierra los lunes' in c and S(pg)['assign'][0].get('outside') is not True, 'B6: el imprescindible sigue cerrado ese lunes y se avisa', (c[:140], S(pg)['assign']))
        chk('Visita exterior' in bt and bt[:2] == ['Mover al Día 2', 'Mover al Día 3'], 'B7: ofrece los dos días siguientes y «Visita exterior»', bt)
        pg.click('.daycheck button:has-text("Visita exterior")'); pg.wait_for_timeout(500)
        chk(S(pg)['assign'][0].get('outside') is True and card(pg) == '', 'B8: «Visita exterior» la deja por fuera y ya no hay aviso', (card(pg)[:80], S(pg)['assign']))
        chk('Visita exterior' in pg.inner_text('.stop'), 'B9: el recorrido la marca como «Visita exterior»')
        chk(len(S(pg)['assign']) == 1 and S(pg)['assign'][0]['day'] == 0, 'B10: sigue en el mismo día y sin repetirse', S(pg)['assign'])
        chk(not [e for e in errs if 'PAGEERR' in e], 'B: sin errores de página (2)', errs[:2])
        pg.close()

    # ---------- C. con entrada comprada: solo se puede cambiar el horario ----------
    @sec('C · entrada')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-19', '2027-01-21', [{'uid': 'k1', 'id': 'r-castel', 'day': 0}], None, [TK('t1', 'r-castel', '2027-01-19', '19:00')])   # 19:00 + 90 min > cierre 19:30
        ver_dia(pg, 0)
        c = card(pg)
        chk('tiene horario fijado a las 19:00' in c and '(19:30)' in c, 'C1: dice que el horario fijado (la entrada) lo deja fuera del cierre', c)
        chk(btns(pg) == ['Modificar horario'], 'C2: solo ofrece «Modificar horario» (no mover, no quitar)', btns(pg))
        st = S(pg); chk(st['assign'][0]['day'] == 0 and st['tickets'][0]['time'] == '19:00', 'C3: la entrada y su día no se tocaron', (st['assign'], st['tickets']))
        pg.click('.daycheck button'); pg.wait_for_timeout(500)
        chk(pg.evaluate("!!document.querySelector('#modal.open')"), 'C4: «Modificar horario» abre la ficha del lugar')
        chk(not [e for e in errs if 'PAGEERR' in e], 'C: sin errores de página', errs[:2])
        pg.close()

    # ---------- D. el mismo lugar dos veces el mismo día (ya guardado) ----------
    @sec('D · repetido')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-19', '2027-01-21', [{'uid': 'd1', 'id': 'r-castel', 'day': 1, 'time': '10:00'}, {'uid': 'd2', 'id': 'r-castel', 'day': 1}, {'uid': 'd3', 'id': 'r-coliseo', 'day': 1}])
        ver_dia(pg, 1)
        chk('está dos veces el mismo día' in card(pg) and btns(pg) == ['Dejar una sola'], 'D1: avisa del lugar repetido y ofrece dejar una sola', (card(pg)[:150], btns(pg)))
        pg.click('.daycheck button'); pg.wait_for_timeout(500)
        st = S(pg); ca = [a for a in st['assign'] if a['id'] == 'r-castel']
        chk(len(ca) == 1 and ca[0].get('time') == '10:00' and len(st['assign']) == 2, 'D2: queda una sola visita (la que tenía hora fija) y lo demás no cambia', st['assign'])
        chk('quedó una sola visita' in toast(pg) and card(pg) == '', 'D3: avisa y la tarjeta desaparece', toast(pg))
        chk(not [e for e in errs if 'PAGEERR' in e], 'D: sin errores de página', errs[:2])
        pg.close()

    # ---------- E. un viaje recibido por enlace con una visita que no entra: se avisa al guardarlo ----------
    @sec('E · enlace')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-19', '2027-01-21', ASG)
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(400)
        pg.click('.tlshare'); pg.wait_for_timeout(300)
        pg.evaluate("App.shLink()"); pg.wait_for_timeout(600)
        url = pg.evaluate("document.querySelector('#shUrl').value")
        pg.close()
        pg2, errs2 = mk(b, 390)
        pg2.goto('http://localhost:5240/'); pg2.wait_for_selector('#pbody'); pg2.wait_for_timeout(500)
        pg2.goto(url); pg2.wait_for_timeout(1200)
        pg2.evaluate("App.shImport()"); pg2.wait_for_timeout(1000)
        t = toast(pg2)
        chk('Guardé el viaje' in t and 'Una visita no entra en su horario' in t, 'E1: al guardar el enlace avisa que una visita no entra en su horario', t)
        ver_dia(pg2, 0)
        chk("Castel Sant'Angelo" in card(pg2), 'E2: y el día lo muestra', card(pg2)[:120])
        chk(not [e for e in errs + errs2 if 'PAGEERR' in e], 'E: sin errores de página', (errs + errs2)[:2])
        pg2.close()

    # ---------- F. el asistente: seis imprescindibles en un solo día → se avisa y el día lo muestra ----------
    @sec('F · asistente')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-19', '2027-01-19', [], None, [], {'autoPrefs': AP(must=CARGADO)})
        wz_abrir(pg, 3, ms=2500)   # v58.49: «Generar itinerario» está en el paso 3
        wz_generar(pg, 90000, 900)
        t = aviso(pg); settle(pg)
        st = S(pg)
        chk(sorted(a['id'] for a in st['assign']) == sorted(CARGADO), 'F1: los seis imprescindibles siguen en el itinerario (con un solo día no se saca ninguno)', [a['id'] for a in st['assign']])
        chk(re.search(r'(Una visita no entra|\d visitas no entran) del todo en su horario', t) is not None, 'F2: el aviso del final cuenta cuál no entra', t)
        ver_dia(pg, 0)
        chk(card(pg) != '' and 'Mover al' not in ' '.join(btns(pg)), 'F3: el día muestra la tarjeta (con un solo día no hay a dónde mover)', (card(pg)[:100], btns(pg)))
        chk('No hay otro día de esta ciudad donde entre' in card(pg), 'F4: y lo dice', card(pg)[:300])
        chk(not [e for e in errs if 'PAGEERR' in e], 'F: sin errores de página', errs[:2])
        pg.close()

    # ---------- G. restaurar una copia que trae un lugar dos veces el mismo día (97) ----------
    @sec('G · copia con repetidos')
    def _():
        import tempfile
        st_trip = {'trip': {'city': 'roma', 'legs': [{'id': 'L1', 'city': 'roma', 'start': '2027-02-01', 'end': '2027-02-03'}]},
                   'assign': [{'id': 'r-coliseo', 'day': 0, 'time': '09:00'}, {'id': 'r-coliseo', 'day': 0}, {'id': 'r-foro', 'day': 0}, {'id': 'r-coliseo', 'day': 1}]}
        def copia(extra=None):
            s = dict(st_trip); s.update(extra or {})
            fp = tempfile.mktemp(suffix='.json'); open(fp, 'w').write(json.dumps({'kind': 'easy-tripsy-copia', 'v': 1, 'trips': [{'name': 'Roma con repetidos', 'state': s}]})); return fp
        def restaurar(pg, fp):
            pg.evaluate("App.appInfo('bak')"); pg.wait_for_timeout(250)
            # v58.71: se espera a cada cartel en lugar de una pausa fija. Con la máquina cargada el aviso del final llega a los 0,9–1,2 s y G5 leía todavía la pregunta.
            # Si no llega ninguno en 4 s (G6: una copia sin nada que avisar), se lee lo que haya: antes se miraba a los 1,2 s.
            preg = "document.querySelector('#dlg').innerText.includes('¿Restaurar esta copia?')"; abierto = "document.querySelector('#dlgback').classList.contains('open')"
            pg.set_input_files('#bkFile', fp); pg.wait_for_function(f"{abierto} && {preg}", timeout=15000)
            pg.evaluate("App.dlg(true)")
            try: pg.wait_for_function(f"{abierto} && !{preg}", timeout=4000)
            except Exception: pass
            pg.wait_for_timeout(200)
            return pg.evaluate("document.querySelector('#dlg').innerText.replace(/\\s+/g,' ')")
        pg, errs = mk(b, 390)
        setup(pg, 'paris', '2027-01-19', '2027-01-21', [{'uid': 'p1', 'id': 'eiffel', 'day': 0}])
        n0 = pg.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1')).list.length")
        dlg = restaurar(pg, copia())
        reg = pg.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1'))")
        chk(len(reg['list']) == n0 + 1 and 'Restauré 1 viaje' in toast(pg), 'G1: se restaura el viaje y se avisa', (n0, len(reg['list']), toast(pg)))
        chk('Visitas repetidas' in dlg and 'dos veces el mismo día' in dlg, 'G2: un aviso aparte cuenta que había un lugar repetido', dlg)
        chk('Coliseo' in dlg and 'quedó la de las 09:00' in dlg and 'saqué una sin hora fija' in dlg, 'G3: dice cuál quedó (la de hora fija) y cuál se sacó', dlg)
        nid = [t['id'] for t in reg['list'] if t['id'] != reg['active']][-1]
        rs = pg.evaluate("(id) => JSON.parse(localStorage.getItem('viajes-trip-' + id))", nid)
        cc = sorted((a['day'], a.get('time')) for a in rs['assign'] if a['id'] == 'r-coliseo')
        chk(cc == [(0, '09:00'), (1, None)] and any(a['id'] == 'r-foro' for a in rs['assign']) and len(rs['assign']) == 3, 'G4: el Coliseo del día 1 queda una vez (con su hora) y el del día 2 no se toca', rs['assign'])
        pg.evaluate("App.dlg(false)"); pg.wait_for_timeout(300)
        chk(not [e for e in errs if 'PAGEERR' in e], 'G: sin errores de página', errs[:2])
        # con datos que tampoco se pudieron restaurar: un solo aviso con las dos cosas
        dlg2 = restaurar(pg, copia({'tickets': [{'id': 't9', 'placeId': 'nada-de-esto', 'date': '2027-02-01', 'time': '10:00', 'provider': 'X', 'qty': 1, 'price': 10, 'cur': '€', 'files': []}]}))
        chk('Faltaron algunos datos' in dlg2 and 'dos veces el mismo día' in dlg2 and 'Coliseo' in dlg2, 'G5: si además falta algo, un solo aviso con las dos cosas', dlg2)
        pg.evaluate("App.dlg(false)"); pg.wait_for_timeout(300)
        # sin repetidos no hay aviso extra
        sin = dict(st_trip); sin['assign'] = [{'id': 'r-coliseo', 'day': 0}, {'id': 'r-foro', 'day': 1}]
        fp = tempfile.mktemp(suffix='.json'); open(fp, 'w').write(json.dumps({'kind': 'easy-tripsy-copia', 'v': 1, 'trips': [{'name': 'Roma limpia', 'state': sin}]}))
        pg.evaluate("App.appInfo('bak')"); pg.wait_for_timeout(250)
        pg.set_input_files('#bkFile', fp); pg.wait_for_timeout(600); pg.evaluate("App.dlg(true)"); pg.wait_for_timeout(1300)
        chk(not pg.evaluate("document.querySelector('#dlgback').classList.contains('open')"), 'G6: una copia sin repetidos no muestra ningún aviso extra')
        chk(not [e for e in errs if 'PAGEERR' in e], 'G: sin errores de página (2)', errs[:2])
        pg.close()

    b.close()
print('t48 listo')
