# v58.7 · «Monedas» (B12): cada ciudad con su moneda y su código ISO. Datos REALES de Budapest, Reikiavik, Zúrich, Londres, Praga y Roma.
# El precio de un lugar se ve en la moneda de su ciudad («HUF 2.650»), con su equivalente en la moneda que elegiste («≈ US$ 8») cuando no es euro; las entradas y los gastos
# se pueden cargar en cualquiera de las 16 monedas; y lo que ya estaba guardado (entradas en euros, presupuesto, cotización de pago) se ve exactamente igual.
import sys, json, re, math, subprocess; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
REPO = '/home/claude/viajes-prototipo'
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
def filas(city):
    out = subprocess.run(['node', '-e', f"import('{REPO}/src/data/gen/{city}.js').then(m => console.log(JSON.stringify(m.GEN)))"], capture_output=True, text=True).stdout
    return json.loads(out)
def modal_txt(pg): return pg.evaluate("document.querySelector('#modal').innerText.replace(/\\u00a0/g, ' ').replace(/\\s+/g, ' ')")
def meta(pg): return pg.evaluate("(document.querySelector('#modal .meta') || {innerText: ''}).innerText.replace(/\\u00a0/g, ' ').replace(/\\s+/g, ' ')")
def sin_desborde(pg): return pg.evaluate("() => document.documentElement.scrollWidth <= innerWidth + 1")
def cotizada(pg):
    # la app pide la cotización al arrancar: se espera a que la simulada quede guardada en el dispositivo (así los equivalentes se calculan con 1,2 y 400)
    try: pg.wait_for_function("localStorage.getItem('viajes-rates-v1') !== null", timeout=8000)
    except Exception: pass
def abrir(pg, pid):
    cotizada(pg)
    pg.evaluate(f"App.open('{pid}')"); pg.wait_for_timeout(700)
def cerrar(pg):
    pg.evaluate("App.close()"); pg.wait_for_timeout(250)
# lo que dice la tabla de monedas: se calcula acá, sin usar el código de la app
RATES = {'amount': 1, 'base': 'EUR', 'date': '2026-12-11', 'rates': {'USD': 1.2, 'GBP': 0.8, 'CZK': 25, 'HUF': 400, 'TRY': 50, 'DKK': 7.5, 'SEK': 11, 'NOK': 10, 'ISK': 140, 'PLN': 4, 'CHF': 0.9, 'RON': 5}}
def mockrates(pg, fail=False):
    def h(r):
        if fail: return r.abort()
        r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps(RATES))
    pg.route('**/api.frankfurter.dev/**', h); pg.route('**/api.frankfurter.app/**', h)
def miles(n): return f'{int(round(n)):,}'.replace(',', '.')
def dosdec(v): return f'{math.floor(v * 100 + 0.5) / 100:.2f}'.replace('.', ',')   # como redondea la app (mitades hacia arriba), no Python (mitades al par)
def usd(v):   # como lo muestra la app: redondo desde 10, con centavos por debajo
    return f'US$ {miles(v)}' if abs(v) >= 10 else 'US$ ' + dosdec(v)
def exacto(v): return 'US$ ' + f'{v:,.2f}'.replace(',', '#').replace('.', ',').replace('#', '.')
def importe(txt): return re.search(r'Entrada ([A-Z]{3}|[€£]|Kč) ([\d.,]+)', txt)
MONEDA = {'budapest': 'HUF', 'estambul': 'TRY', 'copenhague': 'DKK', 'estocolmo': 'SEK', 'cracovia': 'PLN', 'varsovia': 'PLN', 'gdansk': 'PLN', 'bergen': 'NOK', 'oslo': 'NOK', 'reikiavik': 'ISK', 'lucerna': 'CHF', 'zurich': 'CHF', 'bucarest': 'RON', 'sarajevo': 'BAM'}
FACTOR = {'HUF': 400, 'TRY': 50, 'DKK': 7.5, 'SEK': 11, 'NOK': 10, 'ISK': 140, 'PLN': 4, 'CHF': 0.9, 'RON': 5, 'BAM': 1.95583}
BUD = ('budapest', '2027-03-10', '2027-03-13')

with sync_playwright() as p:
    b = browser(p)

    # ---------- A. la ficha de un lugar de Budapest: forintes, y su equivalente en dólares ----------
    @sec('A · ficha Budapest')
    def _():
        pagos = [r for r in filas('budapest') if r[10] and r[10] > 0]
        r = pagos[0]; pid = 'wd-' + r[0]
        for W in (390, 360):
            pg, errs = mk(b, W); mockrates(pg)
            setup(pg, *BUD)
            abrir(pg, pid)
            t, m = modal_txt(pg), meta(pg)
            mm = importe(t)
            chk(mm is not None and mm.group(1) == 'HUF' and '€' not in m, f'A1 ({W}): «{r[2]}» muestra su entrada en HUF y no en euros', m)
            chk(mm is not None and mm.group(2) == miles(r[10]), f'A2 ({W}): …con el importe de los datos, sin decimales y con punto de miles ({miles(r[10])})', mm and mm.group(0))
            eq = re.search(r'≈ (US\$ [\d.,]+)', m)
            chk(eq is not None and eq.group(1) == usd(r[10] / 400 * 1.2), f'A3 ({W}): …y su equivalente en dólares al cambio del día ({usd(r[10] / 400 * 1.2)})', m)
            chk(sin_desborde(pg), f'A4 ({W}): sin desborde horizontal')
            if W == 390: pg.screenshot(path=OUT + 'v587_ficha_budapest_390.png')
            cerrar(pg)
            # Ajustes → Moneda: en euros, el equivalente pasa a euros
            pg.evaluate("localStorage.setItem('viajes-settings-v1', JSON.stringify({cur: 'EUR'}))"); pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1200)
            abrir(pg, pid); m = meta(pg)
            eq = re.search(r'≈ (€ [\d.,]+)', m)
            chk(eq is not None and eq.group(1) == ('€ ' + (miles(r[10] / 400) if r[10] / 400 >= 10 else dosdec(r[10] / 400))), f'A5 ({W}): con los precios en euros, el equivalente es en euros', m)
            cerrar(pg)
            chk(not [e for e in errs if 'PAGEERR' in e], f'A6 ({W}): sin errores de página', errs[:2]); pg.context.close()

    # ---------- B. las 17 ciudades que no usan euro, y una que sí ----------
    @sec('B · una ciudad por moneda')
    def _():
        pg, errs = mk(b, 390); mockrates(pg)
        ciudades = [('budapest', 'HUF'), ('estambul', 'TRY'), ('copenhague', 'DKK'), ('estocolmo', 'SEK'), ('cracovia', 'PLN'), ('bergen', 'NOK'), ('reikiavik', 'ISK'), ('lucerna', 'CHF'), ('bucarest', 'RON'), ('sarajevo', 'BAM'), ('londres', '£'), ('praga', 'Kč'), ('roma', '€')]
        for city, tok in ciudades:
            setup(pg, city, '2027-03-10', '2027-03-13')
            pagos = [r for r in filas(city) if r[10] and r[10] > 0]
            if not pagos: chk(False, f'B ({city}): hay un lugar con precio'); continue
            abrir(pg, 'wd-' + pagos[0][0])
            m = meta(pg); mm = importe(m)
            chk(mm is not None and mm.group(1) == tok, f'B ({city}): la entrada se ve en {tok}', m)
            if tok in ('€',): chk('≈' not in m, f'B ({city}): en euros no se agrega equivalente (nada cambia en las ciudades de euros)', m)
            else:
                iso = {'£': 'GBP', 'Kč': 'CZK'}.get(tok, tok)
                esperado = pagos[0][10] / (FACTOR.get(iso) or {'GBP': 0.8, 'CZK': 25}[iso]) * 1.2
                eq = re.search(r'≈ (US\$ [\d.,]+)', m)
                chk(eq is not None and abs(float(eq.group(1)[4:].replace('.', '').replace(',', '.')) - esperado) <= max(0.6, esperado * 0.02), f'B ({city}): …con su equivalente en dólares ({usd(esperado)})', m)
            cerrar(pg)
        chk(not [e for e in errs if 'PAGEERR' in e], 'B: sin errores de página', errs[:2]); pg.context.close()

    # ---------- C. comparar entradas y pagar (simulado) en Budapest ----------
    @sec('C · comparador y pago')
    def _():
        pagos = [r for r in filas('budapest') if r[10] and r[10] > 0]
        r = pagos[0]; pid = 'wd-' + r[0]
        pg, errs = mk(b, 390); mockrates(pg)
        setup(pg, *BUD)
        pg.evaluate(f"App.compare('{pid}')"); pg.wait_for_timeout(700)
        precios = [x.replace('\xa0', ' ') for x in pg.evaluate("[...document.querySelectorAll('#modal .offer .price')].map(e => e.textContent.trim())")]
        chk(len(precios) >= 3 and all(re.match(r'^HUF [\d.]+$', x) for x in precios), 'C1: las ofertas se ven en forintes, sin decimales', precios)
        chk('€' not in modal_txt(pg), 'C2: y no se mezclan con euros', modal_txt(pg)[:200])
        pg.evaluate(f"App.checkout('{pid}', 0)"); pg.wait_for_timeout(700)
        tot = pg.evaluate("document.querySelector('#ckTotal').textContent.replace(/\\u00a0/g, ' ')")
        ap = pg.evaluate("document.querySelector('#ckApprox').textContent.replace(/\\u00a0/g, ' ')")
        chk(re.match(r'^HUF [\d.]+$', tot) is not None, 'C3: el total del pago está en forintes', tot)
        mt = re.match(r'^HUF ([\d.]+)$', tot); v = int(mt.group(1).replace('.', '')) if mt else 0
        ma = re.match(r'^≈ US\$ ([\d.,]+)$', ap)
        chk(ma is not None and v > 0 and abs(float(ma.group(1).replace('.', '').replace(',', '.')) - v / 400 * 1.2) <= max(0.6, v / 400 * 1.2 * 0.02), 'C4: …y su equivalente en dólares', ap)
        pg.fill('#ckName', 'Ana Prueba'); pg.fill('#ckEmail', 'ana@example.com'); pg.wait_for_timeout(200)
        pg.evaluate("App.buy()"); pg.wait_for_timeout(1200)
        tk = S(pg)['tickets']
        chk(len(tk) == 1 and tk[0]['cur'] == 'HUF' and isinstance(tk[0]['price'], (int, float)) and tk[0]['price'] > 0, 'C5: la entrada comprada guarda su moneda (HUF) y un importe', tk and {k: tk[0].get(k) for k in ('cur', 'price')})
        chk(tk and tk[0].get('fx') and tk[0]['fx']['r'].get('HUF') == 400, 'C6: y la cotización del día en que se pagó, con el forinto incluido', tk and tk[0].get('fx'))
        pg.evaluate("App.tab('tickets')"); pg.wait_for_timeout(600)
        g = pg.evaluate("document.querySelector('.tkgrid') ? document.querySelector('.tkgrid').innerText.replace(/\\u00a0/g, ' ') : document.querySelector('#pbody').innerText.replace(/\\u00a0/g, ' ')")
        chk(re.search(r'HUF [\d.]+', g) is not None and '€' not in g, 'C7: la pantalla de entradas muestra el importe en forintes', g[:240])
        chk(sin_desborde(pg), 'C8: sin desborde horizontal')
        pg.screenshot(path=OUT + 'v587_entradas_budapest_390.png')
        chk(not [e for e in errs if 'PAGEERR' in e], 'C9: sin errores de página', errs[:2]); pg.context.close()

    # ---------- D. registrar una entrada a mano y cargar un lugar propio ----------
    @sec('D · formularios')
    def _():
        pg, errs = mk(b, 390); mockrates(pg)
        setup(pg, *BUD)
        pg.evaluate("App.manual()"); pg.wait_for_timeout(600)
        opts = pg.evaluate("[...document.querySelectorAll('#mCur option')].map(o => o.textContent)")
        chk(pg.input_value('#mCur') == 'HUF', 'D1: en Budapest la moneda de una entrada nueva ya viene en HUF', pg.input_value('#mCur'))
        chk(opts[:4] == ['€', '£', 'US$', 'Kč'] and all(x in opts for x in ['HUF', 'TRY', 'DKK', 'SEK', 'NOK', 'ISK', 'PLN', 'CHF', 'RON', 'BAM', 'ALL', 'RSD', 'MKD']) and len(opts) == 17, 'D2: se puede elegir cualquiera de las 17 monedas (las de siempre primero; el lek y el dinar de la etapa 1 y el denar de la etapa 2 al final)', opts)
        pg.fill('#mPrice', '3000'); pg.click('#mSave'); pg.wait_for_timeout(900)
        tk = S(pg)['tickets']
        chk(len(tk) == 1 and tk[0]['cur'] == 'HUF' and tk[0]['price'] == 3000, 'D3: la entrada queda en forintes', tk)
        pg.evaluate("App.tab('tickets')"); pg.wait_for_timeout(600)
        g = pg.evaluate("document.querySelector('#pbody').innerText.replace(/\\u00a0/g, ' ')")
        chk('HUF 3.000' in g, 'D4: y se ve «HUF 3.000» (sin decimales)', g[:300])
        pg.evaluate("App.placeNew()"); pg.wait_for_timeout(600)
        ph = pg.evaluate("document.querySelector('#plPrice').placeholder")
        chk(ph == 'HUF por persona', 'D5: al cargar un lugar propio en Budapest, el costo se pide en HUF', ph)
        chk(not [e for e in errs if 'PAGEERR' in e], 'D6: sin errores de página', errs[:2]); pg.context.close()
        # y en Roma todo sigue igual
        pg, errs = mk(b, 390); mockrates(pg)
        setup(pg, 'roma', '2027-03-10', '2027-03-13')
        pg.evaluate("App.manual()"); pg.wait_for_timeout(600)
        chk(pg.input_value('#mCur') == '€', 'D7: (control) en Roma la moneda de una entrada nueva sigue siendo €', pg.input_value('#mCur'))
        pg.evaluate("App.close()"); pg.wait_for_timeout(300)
        pg.evaluate("App.placeNew()"); pg.wait_for_timeout(600)
        chk(pg.evaluate("document.querySelector('#plPrice').placeholder") == '€ por persona', 'D8: (control) …y el lugar propio, en €')
        pg.context.close()

    # ---------- E. presupuesto: gastos en forintes y en otras monedas ----------
    @sec('E · presupuesto')
    def _():
        pg, errs = mk(b, 390); mockrates(pg)
        bud = {'amount': None, 'cur': 'USD', 'people': 1, 'items': [
            {'id': 'e1', 'cat': 'gastronomia', 'title': 'Cena', 'amount': 8000, 'cur': 'HUF', 'status': 'estimado', 'day': 0},
            {'id': 'e2', 'cat': 'transporte', 'title': 'Tren', 'amount': 20, 'cur': 'EUR', 'status': 'estimado', 'day': 1},
            {'id': 'e3', 'cat': 'otros', 'title': 'Souvenir', 'amount': 200, 'cur': 'CZK', 'status': 'estimado', 'day': 1}]}
        setup(pg, *BUD, extra={'budget': bud})
        # v58.62 (decisión de Franco del 29/12/2026): con el viaje todavía sin lugares, Inicio ya no muestra «Presupuesto» (ahí solo se elige cómo planificar); sigue en «Mi viaje»
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(450)
        pg.click('#budcard'); pg.wait_for_timeout(600)
        t = modal_txt(pg)
        esperado = 8000 / 400 * 1.2 + 20 * 1.2 + 200 / 25 * 1.2
        mm = re.search(r'Total del viaje (US\$ [\d.,]+)', t)
        chk(mm is not None and mm.group(1) == exacto(esperado), f'E1: el total suma cada gasto convertido desde su moneda ({exacto(esperado)})', t[:300])
        pg.evaluate("App.bItem()"); pg.wait_for_timeout(500)
        opts = pg.evaluate("[...document.querySelectorAll('#bfCur option')].map(o => o.value)")
        chk(opts[:4] == ['USD', 'EUR', 'GBP', 'CZK'] and len(opts) == 17 and 'HUF' in opts and 'BAM' in opts and opts[-2:] == ['RSD', 'MKD'], 'E2: al cargar un gasto se elige entre las 17 monedas (las de siempre primero)', opts)
        pg.fill('#bfTitle', 'Termas'); pg.select_option('#bfCur', 'HUF', timeout=3000); pg.fill('#bfAmt', '4000'); pg.evaluate("App.bSave()"); pg.wait_for_timeout(700)
        its = S(pg)['budget']['items']
        chk(len(its) == 4 and its[-1]['cur'] == 'HUF' and its[-1]['amount'] == 4000 and its[-1]['title'] == 'Termas', 'E3: un gasto cargado en forintes se guarda en forintes', its[-1:])
        t = modal_txt(pg); mm = re.search(r'Total del viaje (US\$ [\d.,]+)', t)
        chk(mm is not None and mm.group(1) == exacto(esperado + 4000 / 400 * 1.2), f'E4: …y el total lo suma convertido ({exacto(esperado + 4000 / 400 * 1.2)})', t[:300])
        pg.locator('.bday').last.locator('summary').click(); pg.wait_for_timeout(300)
        d = pg.evaluate("[...document.querySelectorAll('.bday')].pop().innerText.replace(/\\u00a0/g, ' ')")
        chk('Termas' in d and 'HUF 4.000' in d, 'E5: el detalle muestra el importe original en forintes junto al convertido', d[:300])
        pg.evaluate("App.close()"); pg.wait_for_timeout(300)
        chk(sin_desborde(pg), 'E6: sin desborde horizontal')
        pg.screenshot(path=OUT + 'v587_presupuesto_390.png')
        chk(not [e for e in errs if 'PAGEERR' in e], 'E7: sin errores de página', errs[:2]); pg.context.close()

    # ---------- F. lo que ya estaba guardado se ve como antes ----------
    @sec('F · lo ya guardado')
    def _():
        pg, errs = mk(b, 390); mockrates(pg)
        pagos = [r for r in filas('budapest') if r[10] and r[10] > 0]
        tks = [
            {'id': 'v1', 'placeId': 'wd-' + pagos[0][0], 'date': '2027-03-10', 'time': '10:00', 'provider': 'GetYourGuide', 'option': '', 'qty': 1, 'price': 15, 'pv': 2, 'cur': '€', 'files': []},
            {'id': 'v2', 'placeId': 'wd-' + pagos[1][0], 'date': '2027-03-10', 'time': '14:00', 'provider': 'Civitatis', 'option': '', 'qty': 1, 'price': 22, 'pv': 2, 'files': []}]
        bud = {'amount': 500, 'cur': 'USD', 'people': 1, 'items': [{'id': 'f1', 'cat': 'otros', 'title': 'Taxi', 'amount': 30, 'cur': 'EUR', 'status': 'pagado', 'day': 0, 'fx': {'d': '2026-12-01', 'r': {'USD': 1.1, 'GBP': 0.86, 'CZK': 24.5}}}]}
        setup(pg, *BUD, tickets=tks, extra={'budget': bud})
        pg.evaluate("App.tab('tickets')"); pg.wait_for_timeout(600)
        g = pg.evaluate("document.querySelector('#pbody').innerText.replace(/\\u00a0/g, ' ')")
        chk('€ 15,00' in g, 'F1: una entrada pagada en euros en la v58.6 se ve «€ 15,00», no en forintes', g[:300])
        chk('€ 22,00' in g, 'F2: …y una vieja sin moneda de Budapest también se ve en euros', g[:300])
        d = S(pg)
        chk(d['tickets'][0]['cur'] == '€' and d['tickets'][0]['price'] == 15 and d['budget']['items'][0]['fx']['r'] == {'USD': 1.1, 'GBP': 0.86, 'CZK': 24.5}, 'F3: nada se convirtió ni se reescribió: el importe, la moneda y la cotización de pago siguen igual', d['tickets'][0])
        pg.click('#budcard') if pg.locator('#budcard').count() else pg.evaluate("App.budget()"); pg.wait_for_timeout(600)
        t = modal_txt(pg)
        chk('Taxi' in t or 'Pagado' in t, 'F4: el presupuesto con un pago en euros y su cotización de entonces abre sin problema', t[:200])
        chk(not [e for e in errs if 'PAGEERR' in e], 'F5: sin errores de página', errs[:2]); pg.context.close()

    # ---------- G. sin conexión: se usa la tabla de referencia (BCE, 11/12/2026) ----------
    @sec('G · sin conexión')
    def _():
        pg, errs = mk(b, 390); mockrates(pg, fail=True)
        r = [r for r in filas('budapest') if r[10] and r[10] > 0][0]
        setup(pg, *BUD)
        abrir(pg, 'wd-' + r[0])
        m = meta(pg)
        eq = re.search(r'≈ (US\$ [\d.,]+)', m)
        esperado = r[10] / 368.43 * 1.082
        chk(eq is not None and abs(float(eq.group(1)[4:].replace('.', '').replace(',', '.')) - esperado) <= max(0.6, esperado * 0.02), f'G1: sin red ni cotización guardada, el equivalente sale de la tabla de referencia ({usd(esperado)})', m)
        cerrar(pg)
        chk(not [e for e in errs if 'PAGEERR' in e], 'G2: sin errores de página', errs[:2]); pg.context.close()

    b.close()
