# v58.19 · Entradas confiables (auditoría funcional de la v58.16: AUD-01, 02, 04 y 05, y el cambio de fechas con entradas compradas).
# Antes de guardar una entrada la app mira el día entero: si la entrada nueva deja algo en conflicto lo avisa y deja elegir otro horario
# o guardar igual; ninguna entrada anterior se mueve ni desaparece del itinerario por registrar otra.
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
ST = lambda pg: pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")
DLG = lambda pg: pg.evaluate("(() => { const b = document.querySelector('#dlgback'); return b && b.classList.contains('open') ? document.querySelector('#dlg').innerText : ''; })()")
TK = lambda pid, d, t: {'id': 'k' + pid + d + t, 'placeId': pid, 'date': d, 'time': t, 'provider': 'Civitatis', 'qty': 1, 'price': 20, 'pv': 2}
def comprar(pg, pid, fecha, hora):
    pg.evaluate(f"App.compare('{pid}')"); pg.wait_for_selector('.offer button'); pg.click('.offer button'); pg.wait_for_selector('#ckDate')
    pg.select_option('#ckDate', fecha); pg.select_option('#ckTime', hora)
    pg.fill('#ckName', 'Persona de prueba'); pg.fill('#ckEmail', 'prueba@ejemplo.com')
    pg.click('text=Pagar y reservar (simulado)'); pg.wait_for_timeout(500)
def registrar(pg, pid, fecha, hora):
    pg.evaluate("App.tab('tickets')"); pg.evaluate("App.manual()"); pg.wait_for_selector('#mPlace')
    pg.select_option('#mPlace', pid); pg.fill('#mDate', fecha); pg.fill('#mTime', hora)
    pg.click('text=Guardar entrada'); pg.wait_for_timeout(500)
COL = [{'uid': 'a1', 'id': 'r-coliseo', 'day': 0}]

with sync_playwright() as p:
    b = browser(p)
    for W in (390, 1280):
        mob = W < 600

        @sec(f'{W} · AUD-01 compra sin tiempo para llegar')
        def _():
            pg, errs = mk(b, W, 844 if mob else 800, mob)
            setup(pg, 'roma', '2027-01-19', '2027-01-21', COL, None, [TK('r-coliseo', '2027-01-19', '10:00')])   # Coliseo 10:00–12:00
            comprar(pg, 'r-vaticanos', '2027-01-19', '12:00')
            d = DLG(pg)
            chk('Revisá esta entrada' in d and 'No llegás' in d and 'Museos Vaticanos' in d, f'{W} · AUD-01: Vaticanos 12:00 después del Coliseo: avisa que no llegás', d)
            chk(len(ST(pg)['tickets']) == 1, f'{W} · AUD-01: todavía no se guardó nada')
            pg.click('#dlgYes'); pg.wait_for_timeout(300)
            chk(pg.evaluate("document.querySelector('#ckTime').classList.contains('err')") and len(ST(pg)['tickets']) == 1, f'{W} · AUD-01: «Elegir otro horario» vuelve a la compra con la hora marcada, sin guardar')
            pg.select_option('#ckTime', '14:00'); pg.click('text=Pagar y reservar (simulado)'); pg.wait_for_timeout(600)
            chk(not DLG(pg) and len(ST(pg)['tickets']) == 2 and 'Reserva confirmada' in pg.inner_text('#modal'), f'{W} · AUD-01: a las 14:00 llegás: se compra sin aviso', DLG(pg))
            chk(not errs, f'{W} · sin errores de página', errs[:3]); pg.context.close()

        @sec(f'{W} · AUD-01 comprar igual')
        def _():
            pg, errs = mk(b, W, 844 if mob else 800, mob)
            setup(pg, 'roma', '2027-01-19', '2027-01-21', COL, None, [TK('r-coliseo', '2027-01-19', '10:00')])
            comprar(pg, 'r-vaticanos', '2027-01-19', '12:00')
            chk(pg.inner_text('#dlgNo') == 'Comprar igual', f'{W} · AUD-01: el aviso ofrece «Comprar igual»')
            pg.click('#dlgNo'); pg.wait_for_timeout(600)
            chk(len(ST(pg)['tickets']) == 2 and 'Reserva confirmada' in pg.inner_text('#modal'), f'{W} · AUD-01: «Comprar igual» guarda la entrada')
            chk(not errs, f'{W} · sin errores de página', errs[:3]); pg.context.close()

        @sec(f'{W} · AUD-05 segunda entrada en otra fecha')
        def _():
            pg, errs = mk(b, W, 844 if mob else 800, mob)
            setup(pg, 'roma', '2027-01-19', '2027-01-21', COL, None, [TK('r-coliseo', '2027-01-19', '10:00')])
            comprar(pg, 'r-coliseo', '2027-01-21', '10:00')
            chk(not DLG(pg), f'{W} · AUD-05: una compra común no muestra avisos', DLG(pg))
            s = ST(pg); dias = sorted(a['day'] for a in s['assign'] if a['id'] == 'r-coliseo')
            chk(len(s['tickets']) == 2 and dias == [0, 2], f'{W} · AUD-05: el Coliseo queda el Día 1 (con su entrada) y el Día 3 (con la nueva)', dias)
            chk('Lo pasamos del' not in pg.inner_text('#modal'), f'{W} · AUD-05: no dice que lo movió')
            chk(not errs, f'{W} · sin errores de página', errs[:3]); pg.context.close()

        @sec(f'{W} · AUD-05 sin entrada anterior se sigue moviendo')
        def _():
            pg, errs = mk(b, W, 844 if mob else 800, mob)
            setup(pg, 'roma', '2027-01-19', '2027-01-21', COL, None, [])
            comprar(pg, 'r-coliseo', '2027-01-21', '10:00')
            chk(not DLG(pg), f'{W} · AUD-05: una compra común no muestra avisos', DLG(pg))
            dias = sorted(a['day'] for a in ST(pg)['assign'] if a['id'] == 'r-coliseo')
            chk(dias == [2] and 'Lo pasamos del Día 1 al Día 3' in pg.inner_text('#modal'), f'{W} · AUD-05: sin entrada en el Día 1, la visita pasa al Día 3 y se avisa', dias)
            chk(not errs, f'{W} · sin errores de página', errs[:3]); pg.context.close()

        @sec(f'{W} · AUD-02 la hora recomendada es la del selector')
        def _():
            pg, errs = mk(b, W, 844 if mob else 800, mob)
            setup(pg, 'roma', '2027-01-19', '2027-01-21', COL + [{'uid': 'a2', 'id': 'r-panteon', 'day': 0}, {'uid': 'a3', 'id': 'r-trevi', 'day': 0}], None, [])
            pg.evaluate("App.compare('r-coliseo')")
            pg.wait_for_timeout(400)
            txt = pg.inner_text('#modal')
            import re
            m = re.search(r'te conviene la entrada de las (\d\d:\d\d)', txt)
            chk(m is not None, f'{W} · AUD-02: el comparador recomienda una hora', txt[:200])
            if m:
                pg.click('.offer button'); pg.wait_for_selector('#ckTime')
                sel = pg.evaluate("document.querySelector('#ckTime').value")
                chk(sel == m.group(1), f'{W} · AUD-02: el selector de la compra arranca en la hora recomendada', (sel, m.group(1)))
            chk(not errs, f'{W} · sin errores de página', errs[:3]); pg.context.close()

        @sec(f'{W} · AUD-02 llegás después del último turno')
        def _():
            pg, errs = mk(b, W, 844 if mob else 800, mob)
            # «no antes de las 17:00» en el Coliseo (abre 08:30–18:30, visita 2 h: el último turno es 16:30)
            setup(pg, 'roma', '2027-01-19', '2027-01-21', [{'uid': 'a1', 'id': 'r-coliseo', 'day': 0, 'after': '17:00'}], None, [])
            pg.evaluate("App.compare('r-coliseo')"); pg.wait_for_timeout(400)
            txt = pg.inner_text('#modal')
            chk('después del último turno (16:30)' in txt and 'te conviene la entrada' not in txt, f'{W} · AUD-02: el comparador no recomienda un turno que no existe y dice cuál es el último', txt[:220])
            pg.evaluate("App.close()"); pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300)
            pg.evaluate("App.openDay(0)") if pg.evaluate("typeof App.openDay === 'function'") else None
            pg.wait_for_timeout(500)
            body = pg.inner_text('body')
            chk('Llegás después del último turno (16:30)' in body and 'Horario recomendado: 17:00' not in body, f'{W} · AUD-02: la tarjeta del día tampoco', [l for l in body.split('\n') if 'turno' in l or 'recomendado' in l][:3])
            chk(not errs, f'{W} · sin errores de página', errs[:3]); pg.context.close()

        @sec(f'{W} · AUD-04 registro antes de la apertura')
        def _():
            pg, errs = mk(b, W, 844 if mob else 800, mob)
            setup(pg, 'roma', '2027-01-19', '2027-01-21', [], None, [])
            registrar(pg, 'r-vaticanos', '2027-01-19', '07:30')
            d = DLG(pg)
            chk('todavía está cerrado' in d and '09:00' in d and not ST(pg)['tickets'], f'{W} · AUD-04: Vaticanos 07:30: avisa que abre a las 09:00 y no guarda todavía', d)
            chk(pg.inner_text('#dlgNo') == 'Guardar igual', f'{W} · AUD-04: se puede guardar igual (acceso especial)')
            pg.click('#dlgNo'); pg.wait_for_timeout(700)
            s = ST(pg)
            chk(len(s['tickets']) == 1 and s['tickets'][0]['time'] == '07:30', f'{W} · AUD-04: «Guardar igual» la guarda a las 07:30')
            registrar(pg, 'r-panteon', '2027-01-20', '15:00')
            chk(not DLG(pg) and len(ST(pg)['tickets']) == 2, f'{W} · una entrada sin problemas se guarda sin aviso', DLG(pg))
            chk(not errs, f'{W} · sin errores de página', errs[:3]); pg.context.close()

        @sec(f'{W} · cambio de fechas con entradas')
        def _():
            pg, errs = mk(b, W, 844 if mob else 800, mob)
            setup(pg, 'roma', '2027-01-19', '2027-01-21', COL, None, [TK('r-coliseo', '2027-01-19', '10:00')])
            pg.evaluate("App.setStart('2027-02-10')"); pg.wait_for_timeout(700)
            d = DLG(pg)
            chk('quedó fuera del viaje' in d and 'Coliseo' in d, f'{W} · fechas: al correr el viaje, avisa que la entrada del Coliseo quedó fuera', d)
            chk(len(ST(pg)['tickets']) == 1 and ST(pg)['tickets'][0]['date'] == '2027-01-19', f'{W} · fechas: la entrada no se mueve ni se borra')
            pg.click('#dlgYes'); pg.wait_for_timeout(200)
            pg.evaluate("App.setStart('2027-02-12')"); pg.wait_for_timeout(700)
            chk(not DLG(pg), f'{W} · fechas: si no queda ninguna entrada nueva afuera, no vuelve a avisar', DLG(pg))
            chk(not errs, f'{W} · sin errores de página', errs[:3]); pg.context.close()
    b.close()
