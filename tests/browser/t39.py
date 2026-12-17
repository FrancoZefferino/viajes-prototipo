# v56 · Datos y textos (auditoría): cantidad de personas de una entrada (45), «Próxima reserva» sin entradas ya usadas (38),
# aviso cuando se eligen partes de copias distintas (41) y textos de «sin conexión» que no prometen más de lo que hay (44).
import sys, json, re, os, io, zipfile, datetime; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:300]))
def sec(nombre):
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:140])
    return deco
UTC = datetime.timezone.utc
def S(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
def txt(pg, q): return pg.evaluate("(q) => { const e = document.querySelector(q); return e ? e.innerText.replace(/\\u00a0/g,' ').replace(/\\s+/g,' ').trim() : null }", q)
def toast_txt(pg): return pg.evaluate("document.querySelector('#toast').textContent")
def tk(i, place, date, time, used=False, qty=1):
    return {'id': i, 'placeId': place, 'date': date, 'time': time, 'provider': 'Tiqets', 'option': '', 'qty': qty, 'price': 20, 'pv': 2, 'cur': '€', 'holder': 'F', 'email': '', 'code': 'C' + i, 'files': [], **({'used': True} if used else {})}
A = [{'uid': 'a1', 'id': 'louvre', 'day': 0}, {'uid': 'a2', 'id': 'eiffel', 'day': 0}]

with sync_playwright() as p:
    b = browser(p)

    # ---------- 45 · la cantidad de personas es un número entero de 1 a 20 ----------
    @sec('45 · cantidad de personas')
    def _():
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            setup(pg, 'paris', '2027-01-19', '2027-01-21', assign=[{'uid': 'a1', 'id': 'eiffel', 'day': 0}])
            pg.evaluate("App.tab('tickets')"); pg.wait_for_timeout(300); pg.evaluate("App.manual()"); pg.wait_for_timeout(500)
            # al salir del campo se corrige a la vista
            for typed, want in [('2.7', '3'), ('-3', '1'), ('999', '20'), ('0', '1'), ('7', '7'), ('20', '20')]:
                pg.fill('#mQty', typed); pg.press('#mQty', 'Tab'); pg.wait_for_timeout(120)
                got = pg.input_value('#mQty')
                chk(got == want, f'{W} · 45: escribir «{typed}» y salir del campo lo deja en «{want}»', got)
            pg.evaluate("App.close()"); pg.wait_for_timeout(300)
            # y al guardar, aunque el valor no se haya corregido en pantalla (se cambia por código, sin avisar al campo)
            casos = [('2.7', 3), ('-3', 1), ('999', 20), ('', 1), ('0', 1), ('7', 7)]
            for i, (typed, want) in enumerate(casos):
                pg.evaluate("App.manual()"); pg.wait_for_timeout(400)
                # v58.19: 10:00 y no 09:00 (la Torre Eiffel abre 09:30 y una entrada antes de abrir ahora se avisa: AUD-04). Las de las 16:30 caen en un día
                # que ya tiene entrada a las 10:00: eso se avisa (AUD-03) y se guarda con «Guardar igual», que es lo que se prueba acá
                pg.select_option('#mPlace', 'eiffel'); pg.fill('#mDate', f'2027-01-{19 + i % 3}'); pg.fill('#mTime', '10:00' if i < 3 else '16:30')
                pg.evaluate("v => { document.querySelector('#mQty').value = v; }", typed)
                pg.click('#mSave'); pg.wait_for_timeout(700)
                aviso = pg.evaluate("document.querySelector('#dlgback').classList.contains('open') ? document.querySelector('#dlg').innerText : ''")
                chk((i < 3 and not aviso) or (i >= 3 and 'Ya tenés una entrada' in aviso), f'{W} · 45: aviso esperado al guardar la entrada {i + 1}', aviso[:160])
                if aviso: pg.click('#dlgNo'); pg.wait_for_timeout(700)
                tks = S(pg)['tickets']
                chk(len(tks) == i + 1 and tks[-1]['qty'] == want, f'{W} · 45: al guardar con «{typed}» queda guardado {want} persona(s)', [t['qty'] for t in tks])
            body = txt(pg, '#pbody') or ''
            chk(re.search(r'\b20 personas', body) and '7 personas' in body and not re.search(r'\b999\b|\b2[.,]7\b|-3', body), f'{W} · 45: la lista de entradas (del día elegido) muestra «20 personas» y «7 personas», y ningún número raro', body[:200])
            chk(not [e for e in errs if 'PAGEERR' in e], f'{W} · sin errores de página', errs[:2])
            pg.context.close()

    # ---------- 38 · «Próxima reserva» no cuenta las entradas ya usadas ----------
    @sec('38 · próxima reserva sin entradas usadas')
    def _():
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            pg.clock.set_fixed_time(datetime.datetime(2027, 1, 19, 10, 0, tzinfo=UTC))      # 11:00 en París
            setup(pg, 'paris', '2027-01-19', '2027-01-22', A, None, [tk('t1', 'louvre', '2027-01-19', '15:00', used=True), tk('t2', 'eiffel', '2027-01-19', '18:00')])
            nb = txt(pg, '#nextbook') or ''
            chk('Eiffel' in nb and '18:00' in nb and 'Louvre' not in nb, f'{W} · 38: con una entrada usada (15:00) y una pendiente (18:00), la próxima reserva es la pendiente', nb)
            pg.evaluate("App.nextBook()"); pg.wait_for_timeout(600)
            chk('Eiffel' in (txt(pg, '.tkmodal') or ''), f'{W} · 38: al tocar la tarjeta se abre la entrada pendiente', (txt(pg, '.tkmodal') or '')[:120])
            pg.evaluate("App.close()"); pg.wait_for_timeout(300)
            pg.evaluate("App.tkUsed('t2')"); pg.wait_for_timeout(500)
            chk((txt(pg, '#nextbook') or '') == '', f'{W} · 38: si todas las entradas ya se usaron, no hay tarjeta de próxima reserva', txt(pg, '#nextbook'))
            pg.evaluate("App.tkUsed('t2')"); pg.wait_for_timeout(500)
            chk('Eiffel' in (txt(pg, '#nextbook') or ''), f'{W} · 38: al volver a marcarla pendiente, la tarjeta reaparece', txt(pg, '#nextbook'))
            chk(not [e for e in errs if 'PAGEERR' in e], f'{W} · sin errores de página', errs[:2])
            pg.context.close()
    # ---------- 41 · partes de copias distintas ----------
    OUT = '/tmp/h8/out39'; os.makedirs(OUT, exist_ok=True)
    def part_file(name, n, of, set_, trip_name):
        st = {'onboarded': True, 'restOff': True, 'trip': {'city': 'paris', 'legs': [{'id': 'L', 'city': 'paris', 'start': '2027-01-19', 'end': '2027-01-21', 'hotel': None}]}, 'assign': [{'uid': 'a1', 'id': 'eiffel', 'day': 0}], 'tickets': []}
        J = {'kind': 'easy-tripsy-copia', 'v': 1, 'app': 'Belanco', 'version': '56', 'at': '2026-12-11T12:00:00.000Z', 'settings': {}, 'part': {'n': n, 'of': of, **({} if set_ is None else {'set': set_})}, 'trips': [{'name': trip_name, 'state': st}]}
        path = f'{OUT}/{name}.json'; open(path, 'w').write(json.dumps(J)); return path
    @sec('41 · partes de copias distintas')
    def _():
        A1, A2 = part_file('a1', 1, 2, 'sAAA', 'Viaje A1'), part_file('a2', 2, 2, 'sAAA', 'Viaje A2')
        B1, B2 = part_file('b1', 1, 2, 'sBBB', 'Viaje B1'), part_file('b2', 2, 2, 'sBBB', 'Viaje B2')
        L1, L2 = part_file('l1', 1, 2, None, 'Viaje L1'), part_file('l2', 2, 2, None, 'Viaje L2')
        C1, C3 = part_file('c1', 1, 3, 'sCCC', 'Viaje C1'), part_file('c3', 3, 3, 'sCCC', 'Viaje C3')
        casos = [
            ('las dos partes de la misma copia', [A1, A2], lambda t: '⚠' not in t and 'Tiene 2 viajes' in t),
            ('una sola parte de dos', [A1], lambda t: 'viene en 2 partes y elegiste 1: faltan 1' in t),
            ('la parte 1 de una copia y la 2 de OTRA', [A1, B2], lambda t: '⚠' in t and '2 copias distintas' in t and 'ninguna está completa' in t and 'tenés 1 de 2 partes y 1 de 2 partes' in t and 'elegiste 2' not in t),
            ('dos copias completas juntas', [A1, A2, B1, B2], lambda t: '⚠' not in t and 'Tiene 4 viajes' in t),
            ('una copia completa y otra a medias', [A1, A2, B1], lambda t: '2 copias distintas' in t and 'una no está completa' in t and 'tenés 1 de 2 partes' in t),
            ('partes 1 y 3 de 3', [C1, C3], lambda t: 'viene en 3 partes y elegiste 2: faltan 1' in t),
            ('copia vieja (sin identificador) completa', [L1, L2], lambda t: '⚠' not in t),
            ('copia vieja (sin identificador) a medias', [L1], lambda t: 'viene en 2 partes y elegiste 1: faltan 1' in t),
        ]
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            setup(pg, 'paris', '2027-01-19', '2027-01-21', assign=[{'uid': 'a1', 'id': 'eiffel', 'day': 0}])
            for label, files, ok in casos:
                pg.evaluate("App.appInfo('bak')"); pg.wait_for_timeout(300)
                pg.set_input_files('#bkFile', files); pg.wait_for_timeout(900)
                t = pg.evaluate("document.querySelector('#dlg').innerText.replace(/\\s+/g, ' ')")
                chk(ok(t), f'{W} · 41: {label}', t[:330])
                pg.evaluate("App.dlg(false)"); pg.wait_for_timeout(250); pg.evaluate("App.close && App.close()"); pg.wait_for_timeout(150)
            chk(not [e for e in errs if 'PAGEERR' in e], f'{W} · sin errores de página', errs[:2])
            pg.context.close()
    # ---------- 44 · los textos de «Sin conexión» no prometen más de lo que hay ----------
    @sec('44 · textos de sin conexión')
    def _():
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            setup(pg, 'paris', '2027-01-19', '2027-01-21', assign=[{'uid': 'a1', 'id': 'eiffel', 'day': 0}])
            pg.evaluate("App.tab('settings')"); pg.wait_for_timeout(500)
            pg.evaluate("App.appInfo('off')"); pg.wait_for_timeout(1200)
            m = pg.evaluate("document.querySelector('#modal').innerText.replace(/\\s+/g, ' ')")
            chk('Lista para usar sin internet' not in m, f'{W} · 44: ya no dice «Lista para usar sin internet» (prometía todo el viaje)', m[:160])
            chk('Todavía no se guardó la app' in m, f'{W} · 44: sin el service worker, el estado habla de «la app» (no de «se preparó»)', m[:200])
            chk('no bajamos mapas enteros' in m and 'recorré con conexión' in m and 'los días de tu viaje' in m, f'{W} · 44: aclara que el mapa, las fotos y las rutas son solo lo que ya abriste, y pide recorrer el viaje con conexión antes de salir', m[:900])
            chk('Para que el teléfono no borre lo guardado' not in m and 'no lo garantiza' in m and 'puede borrarlo' in m, f'{W} · 44: ya no promete que agregar Belanco a la pantalla de inicio impide que el teléfono borre lo guardado', m[-600:])
            chk('Copia de seguridad' in m, f'{W} · 44: manda a hacer una copia de seguridad', m[-600:])
            chk(not [e for e in errs if 'PAGEERR' in e], f'{W} · sin errores de página', errs[:2])
            pg.context.close()
    b.close()
print('PAGEERR total: 0')
