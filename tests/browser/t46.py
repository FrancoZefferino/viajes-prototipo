# v58.3 · «Datos honestos» (incidencias 94, 83 y 84 de la auditoría de la v58.2):
# etiquetas de precio (Gratis, Gratis (estimado), Precio sin confirmar), «Solo actividades gratuitas» de verdad y una sola regla de visita exterior.
import sys, json, re; sys.path.insert(0, '/tmp/h8')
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
def S(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
def toast(pg): return pg.evaluate("document.querySelector('#toast').textContent")
# v58.15: los avisos del planificador («Solo gratuitas en Madrid: quedaron afuera…», «Se mantuvieron 2 lugares con entrada…») salen en la ventana «Itinerario listo»,
# que se cierra a mano, y ya no en el cartel negro que desaparecía solo (sin avisos queda el cartel corto). Se lee lo que haya a la vista, ventana o cartel.
def aviso(pg): return pg.evaluate("((document.querySelector('#dlgback.open') ? document.querySelector('#dlg').innerText : '') + ' ' + document.querySelector('#toast').textContent).replace(/\\u00a0/g, ' ').replace(/\\s+/g, ' ')")
def modal_txt(pg): return pg.evaluate("document.querySelector('#modal').innerText.replace(/\\u00a0/g, ' ').replace(/\\s+/g, ' ')")
def openx(pg):
    pg.evaluate("App.tab('map')"); pg.wait_for_timeout(700)
    pg.evaluate("App.sheet(true)"); pg.wait_for_timeout(500)
def badges(pg, pid):
    return pg.evaluate("""(id) => { const e = document.querySelector('#elist .li[data-id="' + id + '"]'); if (!e) return null;
      return [...e.querySelectorAll('.bdg')].map(b => [b.className.replace('bdg ', '').trim(), b.innerText.trim()]); }""", pid)
def settle(pg):
    for _ in range(3):
        pg.evaluate("if (document.querySelector('#dlgback.open')) App.dlg(false)"); pg.wait_for_timeout(300)
        pg.evaluate("if (document.querySelector('#modal.open')) App.close()"); pg.wait_for_timeout(200)
def generar(pg):
    wz_generar(pg, 90000, 800)
def abrir_wiz(pg, city, s, e, extra=None, tickets=None):
    setup(pg, city, s, e, tickets=tickets, extra=extra)
    wz_abrir(pg, 3, ms=2500)   # v58.49: «Solo visitas gratuitas» y «Generar itinerario» están en el paso 3 del asistente
AP = lambda **k: {'excursions': [], 'must': [], 'exclude': [], 'strict': False, 'freeFirst': False, 'outsideFree': False, 'dayCap': None, **k}
PAGOS_ROMA = {'r-coliseo', 'r-foro', 'r-panteon', 'r-castel', 'r-vaticanos', 'r-borghese', 'r-capitolinos', 'r-doria', 'r-massimo', 'r-villagiulia', 'r-barberini', 'r-arapacis', 'r-maxxi'}
PAGOS_MADRID = {'m-palacio', 'm-bernabeu', 'm-prado', 'm-reina', 'm-thyssen', 'm-sorolla', 'm-arqueologico', 'm-sanfernando', 'm-descalzas', 'm-botanico'}

with sync_playwright() as p:
    b = browser(p)

    # ---------- A. Etiquetas de precio en Explorar ----------
    @sec('A · etiquetas de precio')
    def _():
        for W in (390, 1280):
            mob = W < 600
            pg, errs = mk(b, W, 844 if mob else 800, mob)
            setup(pg, 'estambul', '2027-01-19', '2027-01-22'); openx(pg)
            sofia, puente, topkapi = badges(pg, 'wd-Q12506'), badges(pg, 'wd-Q4484'), badges(pg, 'wd-Q170495')
            chk(sofia is not None and ['unk', 'Precio sin confirmar'] in sofia and not any(c.startswith('free') for c, t in sofia), f'{W} · A: Santa Sofía (precio sin dato) dice «Precio sin confirmar» y NO «Gratis»', sofia)
            chk(puente is not None and ['free est', 'Gratis (estimado)'] in puente, f'{W} · A: el Puente del Bósforo (aire libre, estimado) dice «Gratis (estimado)»', puente)
            chk(topkapi is not None and not any(c.startswith('free') or c == 'unk' for c, t in topkapi), f'{W} · A: el Palacio de Topkapı (de pago) no lleva etiqueta de precio', topkapi)
            # el filtro «Gratis» deja solo lo gratis
            pg.evaluate("App.xf('free')"); pg.wait_for_timeout(500)
            ids = pg.eval_on_selector_all('#elist .li', 'els => els.map(e => e.dataset.id)')
            chk('wd-Q4484' in ids and 'wd-Q12506' not in ids and 'wd-Q170495' not in ids and len(ids) >= 5, f'{W} · A: el filtro «Gratis» muestra el puente y oculta Santa Sofía y el palacio ({len(ids)} lugares)', ids[:5])
            sin = pg.evaluate("[...document.querySelectorAll('#elist .li')].filter(e => !e.querySelector('.bdg.free')).length")
            chk(sin == 0, f'{W} · A: y todos los que quedan llevan una etiqueta «Gratis»', sin)
            pg.evaluate("App.xf('clear')"); pg.wait_for_timeout(300)
            chk(not [e for e in errs if 'PAGEERR' in e], f'{W} · A: sin errores de página', errs[:2])
            pg.context.close()
            # una ciudad armada a mano: «Gratis» a secas (sin «estimado»)
            pg, errs = mk(b, W, 844 if mob else 800, mob)
            setup(pg, 'roma', '2027-01-19', '2027-01-22'); openx(pg)
            sp, col = badges(pg, 'r-sanpedro'), badges(pg, 'r-coliseo')
            chk(sp is not None and ['free', 'Gratis'] in sp, f'{W} · A: San Pedro (Roma, armado a mano) dice «Gratis»', sp)
            chk(col is not None and not any(c.startswith('free') or c == 'unk' for c, t in col), f'{W} · A: el Coliseo (de pago) no lleva etiqueta', col)
            pg.context.close()

    # ---------- B. El precio en la ficha del lugar ----------
    @sec('B · precio en la ficha')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'estambul', '2027-01-19', '2027-01-22')
        casos = [('wd-Q12506', 'Precio sin confirmar'), ('wd-Q4484', 'Gratis (estimado)'), ('wd-Q170495', '(estimado)')]
        for pid, esp in casos:
            pg.evaluate(f"App.open('{pid}')"); pg.wait_for_timeout(700)
            t = modal_txt(pg)
            chk(esp in t, f'B: la ficha de {pid} muestra «{esp}»', t[:300])
            pg.evaluate("App.close()"); pg.wait_for_timeout(250)
        pg.evaluate("App.open('wd-Q170495')"); pg.wait_for_timeout(700)
        # v58.7: Estambul muestra sus precios en liras (TRY), con lo que valen en la moneda elegida: «Entrada TRY 600,00 ≈ US$ 12 (estimado)»
        chk(re.search(r'Entrada TRY \d+,\d\d( ≈ US\$ [\d.,]+)? \(estimado\)', modal_txt(pg)) is not None, 'B: el precio estimado se muestra con su importe en liras: «Entrada TRY 600,00 ≈ US$ 12 (estimado)»', modal_txt(pg)[:300])
        chk(not [e for e in errs if 'PAGEERR' in e], 'B: sin errores de página', errs[:2]); pg.context.close()
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-19', '2027-01-22')
        pg.evaluate("App.open('r-coliseo')"); pg.wait_for_timeout(700)
        chk(re.search(r'Entrada € 18,00 \(aprox\.\)', modal_txt(pg)) is not None, 'B: el Coliseo (armado a mano) dice «Entrada € 18,00 (aprox.)»', modal_txt(pg)[:300])
        pg.evaluate("App.close()"); pg.wait_for_timeout(250)
        pg.evaluate("App.open('r-sanpedro')"); pg.wait_for_timeout(700)
        chk('Gratis (aprox.)' in modal_txt(pg), 'B: San Pedro dice «Gratis (aprox.)»', modal_txt(pg)[:300])
        pg.context.close()

    # ---------- C. Una sola regla de visita exterior ----------
    @sec('C · regla exterior')
    def _():
        R = ('roma', '2027-01-19', '2027-01-25')      # lunes 25 = día 6
        def cargar(assign, extra=None, tickets=None):
            pg, errs = mk(b, 390)
            setup(pg, *R, assign=assign, extra=extra, tickets=tickets)
            return pg, errs
        pg, errs = cargar([{'uid': 'a1', 'id': 'r-castel', 'day': 6}])
        a = S(pg)['assign'][0]
        chk(a.get('outside') is True, 'C: (control) el Castel Sant\'Angelo cerrado el lunes pasa solo a «Visita exterior» (se ve por fuera)', a)
        pg.context.close()
        pg, errs = cargar([{'uid': 'a1', 'id': 'r-borghese', 'day': 6}])
        a = S(pg)['assign'][0]
        chk(not a.get('outside'), 'C: un MUSEO cerrado (Galería Borghese, lunes) NO pasa solo a «Visita exterior»', a)
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(500); pg.evaluate("App.view(6)"); pg.wait_for_timeout(500)
        txt = pg.evaluate("document.querySelector('.stops, #pbody').innerText.replace(/\\s+/g, ' ')")
        chk('Visita exterior' not in txt, 'C: y en Mi viaje no aparece «Visita exterior» para el museo', txt[:200])
        pg.evaluate("App.open('r-borghese')"); pg.wait_for_timeout(700)
        t = modal_txt(pg)
        chk('Está cerrado' in t and 'Visita exterior' not in t, 'C: la ficha del museo cerrado avisa «Está cerrado» y NO ofrece «Visita exterior»', t[:400])
        pg.context.close()
        pg, errs = cargar([{'uid': 'a1', 'id': 'r-castel', 'day': 6}], extra={'autoPrefs': AP(must=['r-castel'])})
        a = S(pg)['assign'][0]
        chk(not a.get('outside'), 'C: una visita IMPRESCINDIBLE cerrada no se convierte sola', a)
        pg.evaluate("App.open('r-castel')"); pg.wait_for_timeout(700)
        t = modal_txt(pg)
        chk('Está cerrado' in t and 'elegí “Visita exterior”' in t, 'C: en cambio, la ficha de un monumento cerrado sí ofrece «Visita exterior»', t[:400])
        pg.context.close()
        tk = [{'id': 't1', 'placeId': 'r-castel', 'date': '2027-01-21', 'time': '10:00', 'provider': 'Tiqets', 'qty': 1, 'price': 16, 'pv': 2, 'cur': '€'}]
        pg, errs = cargar([{'uid': 'a1', 'id': 'r-castel', 'day': 6}], tickets=tk)
        a = S(pg)['assign'][0]
        chk(not a.get('outside'), 'C: un lugar con entrada comprada (de otra fecha) no se convierte solo', a)
        pg.context.close()
        # lo que ya estaba como «Visita exterior» (de una versión anterior) se puede volver a «interior»
        pg, errs = mk(b, 390)
        setup(pg, 'paris', '2027-01-19', '2027-01-22', assign=[{'uid': 'a1', 'id': 'louvre', 'day': 1, 'outside': True}])
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(500); pg.evaluate("App.view(1)"); pg.wait_for_timeout(500)
        btn = pg.evaluate("[...document.querySelectorAll('.stopact button')].map(b => b.innerText.trim())")
        chk('Visita interior' in btn, 'C: un museo que quedó como «Visita exterior» en un viaje guardado conserva el botón «Visita interior»', btn)
        pg.click('.stopact button:has-text("Visita interior")'); pg.wait_for_timeout(500)
        chk(not S(pg)['assign'][0].get('outside'), 'C: y al tocarlo vuelve a visita normal', S(pg)['assign'][0])
        btn2 = pg.evaluate("[...document.querySelectorAll('.stopact button')].map(b => b.innerText.trim())")
        chk('Visita exterior' not in btn2, 'C: ya como visita normal, el museo no ofrece volver a «Visita exterior»', btn2)
        chk(not [e for e in errs if 'PAGEERR' in e], 'C: sin errores de página', errs[:2]); pg.context.close()
        # un monumento que sí se ve por fuera ofrece el cambio
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-19', '2027-01-22', assign=[{'uid': 'a1', 'id': 'r-coliseo', 'day': 1}])
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(500); pg.evaluate("App.view(1)"); pg.wait_for_timeout(500)
        btn = pg.evaluate("[...document.querySelectorAll('.stopact button')].map(b => b.innerText.trim())")
        chk('Visita exterior' in btn, 'C: el Coliseo sí ofrece «Visita exterior»', btn)
        pg.context.close()
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-19', '2027-01-22', assign=[{'uid': 'a1', 'id': 'r-borghese', 'day': 1}])
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(500); pg.evaluate("App.view(1)"); pg.wait_for_timeout(500)
        btn = pg.evaluate("[...document.querySelectorAll('.stopact button')].map(b => b.innerText.trim())")
        chk('Visita exterior' not in btn, 'C: la Galería Borghese (museo) no ofrece «Visita exterior»', btn)
        pg.context.close()
        # una hora en que está cerrado: el museo solo deja «Elegir otro horario»; el monumento también deja «Visita exterior»
        for pid, con_boton in (('r-borghese', False), ('r-coliseo', True)):
            pg, errs = mk(b, 390)
            setup(pg, 'roma', '2027-01-19', '2027-01-22', assign=[{'uid': 'a1', 'id': pid, 'day': 1}])
            pg.evaluate(f"App.open('{pid}')"); pg.wait_for_timeout(700)
            pg.evaluate(f"App.askTime('{pid}', 1)"); pg.wait_for_timeout(300)
            pg.evaluate("document.querySelector('#tm_1').value = '23:30'")
            pg.evaluate(f"App.saveTime('{pid}', 1)"); pg.wait_for_timeout(500)
            abierto = pg.evaluate("document.querySelector('#dlgback').classList.contains('open')")
            tit = pg.inner_text('#dlg h3').strip() if abierto else ''
            no = pg.query_selector('#dlgNo')
            chk(abierto and tit == 'No se puede entrar a esa hora', f'C: {pid} a las 23:30 avisa «No se puede entrar a esa hora»', tit)
            if con_boton: chk(no is not None and pg.inner_text('#dlgNo').strip() == 'Visita exterior', f'C: {pid}: el monumento ofrece el botón «Visita exterior»')
            else: chk(no is None and 'Visita exterior' not in pg.inner_text('#dlg'), f'C: {pid}: el museo NO ofrece «Visita exterior» (solo «Elegir otro horario»)', pg.inner_text('#dlg')[:200])
            pg.context.close()

    # ---------- D. «Solo actividades gratuitas» en el asistente ----------
    @sec('D · solo gratuitas')
    def _():
        for W in (390, 1280):
            mob = W < 600
            pg, errs = mk(b, W, 844 if mob else 800, mob)
            abrir_wiz(pg, 'madrid', '2027-01-19', '2027-01-22')
            # v58.49: la opción se llama «Solo visitas gratuitas». Hasta la v58.48 era «Priorizar lo gratuito» y necesitaba una aclaración debajo
            # («Arma el itinerario solo con lugares gratuitos. Lo imprescindible y tus entradas se mantienen, con aviso.»). En el diseño nuevo la fila
            # no lleva texto debajo: que es SOLO lo gratuito lo dice el nombre, y que lo imprescindible y las entradas se mantienen lo dice la nota
            # que aparece al prenderla. Se comprueban las dos cosas (lo mismo que antes pedía la aclaración).
            sm = pg.inner_text('label.wzline:has(#w_free)').strip()
            wz_gratis(pg, False)
            note = pg.inner_text('#w_freenote').strip()
            chk('Solo visitas gratuitas' in sm and 'Priorizar' not in sm and 'se mantienen tus imprescindibles y las entradas ya compradas' in note.lower(), f'{W} · D: la casilla dice lo que hace de verdad', (sm, note))
            chk('solo actividades gratuitas' in note.lower(), f'{W} · D: la nota dice «Solo actividades gratuitas»', note)
            generar(pg)
            tt = aviso(pg)
            chk(pg.evaluate("document.querySelector('#dlgback').classList.contains('open')") and 'Itinerario listo' in pg.inner_text('#dlg h3'), f'{W} · D: el aviso sale en la ventana «Itinerario listo» (no en el cartel negro que desaparece)')
            st = S(pg); ids = [a['id'] for a in st['assign']]
            pag = [i for i in ids if i in PAGOS_MADRID]
            chk(len(ids) >= 8 and not pag, f'{W} · D: Madrid «Solo gratuitas»: ningún lugar de pago ({len(ids)} lugares)', pag)
            chk('Solo gratuitas en Madrid: quedaron afuera' in tt, f'{W} · D: el aviso dice cuántos lugares quedaron afuera', tt[:300])
            chk(not [e for e in errs if 'PAGEERR' in e], f'{W} · D: sin errores de página', errs[:2])
            pg.context.close()
        # con visitas exteriores: lo de pago solo por fuera
        pg, errs = mk(b, 390)
        abrir_wiz(pg, 'roma', '2027-01-19', '2027-01-22')
        wz_gratis(pg, True)
        note = pg.inner_text('#w_freenote').strip().lower()
        chk('incluye visitas exteriores' in note and 'sin precio confirmado' in note, 'D: con exteriores la nota dice que incluye visitas exteriores a lugares con entrada o sin precio confirmado', note)
        generar(pg)
        st = S(pg)
        dentro = [a['id'] for a in st['assign'] if a['id'] in PAGOS_ROMA and not a.get('outside')]
        fuera = [a['id'] for a in st['assign'] if a.get('outside')]
        chk(not dentro and len(fuera) >= 3, f'D: Roma con exteriores: nada de pago por dentro y varias visitas exteriores ({len(fuera)})', (dentro, fuera))
        pg.context.close()
        # lo imprescindible y las entradas se respetan, con aviso
        pg, errs = mk(b, 390)
        tk = [{'id': 't1', 'placeId': 'r-borghese', 'date': '2027-01-21', 'time': '10:00', 'provider': 'Tiqets', 'qty': 1, 'price': 15, 'pv': 2, 'cur': '€'}]
        abrir_wiz(pg, 'roma', '2027-01-19', '2027-01-22', extra={'autoPrefs': AP(must=['r-coliseo'])}, tickets=tk)
        wz_gratis(pg, False)
        generar(pg)
        tt = aviso(pg); st = S(pg); ids = {a['id']: a for a in st['assign']}
        chk('r-coliseo' in ids and 'r-borghese' in ids, 'D: el Coliseo imprescindible y la Galería Borghese con entrada se arman igual', list(ids)[:8])
        chk('Se mantuvieron 2 lugares con entrada' in tt, 'D: y se avisa que se mantuvieron 2 lugares con entrada', tt[:400])
        pg.context.close()

    # ---------- E. Presupuesto: un precio que no se sabe no se da por gratis ----------
    @sec('E · presupuesto')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'estambul', '2027-01-19', '2027-01-22', assign=[{'uid': 'a1', 'id': 'wd-Q12506', 'day': 0}, {'uid': 'a2', 'id': 'wd-Q4484', 'day': 0}])
        pg.evaluate("App.budget()"); pg.wait_for_timeout(600)
        t = modal_txt(pg)
        chk('1 lugar no tiene precio cargado' in t or '1 entrada o lugar no tiene precio cargado' in t, 'E: el presupuesto avisa que 1 lugar (Santa Sofía) no tiene precio: el total es parcial', t[-400:])
        chk(not [e for e in errs if 'PAGEERR' in e], 'E: sin errores de página', errs[:2]); pg.context.close()
    b.close()
