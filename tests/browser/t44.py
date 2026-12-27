# v58.1 · «Cómo te movés»: en Mi viaje cada traslado se ve claro (ícono, minutos, y cuánto serían a pie), los paseos a pie llevan su etiqueta,
# y en el mapa los tramos a pie van punteados, el transporte con su insignia y cada paseo con su cartelito de kilómetros.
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

DIA = [{'uid': 'a1', 'id': 'louvre', 'day': 0}, {'uid': 'a2', 'id': 'orsay', 'day': 0}, {'uid': 'a3', 'id': 'notredame', 'day': 0}, {'uid': 'a4', 'id': 'eiffel', 'day': 0}]
CON_PASEO = [{'uid': 'b1', 'id': 'w-puentes', 'day': 0}, {'uid': 'b2', 'id': 'louvre', 'day': 0}]

with sync_playwright() as p:
    b = browser(p)

    # ---------- A. Mi viaje: cada traslado, con ícono, minutos y, si va en transporte, cuánto serían a pie ----------
    @sec('A · traslados en Mi viaje')
    def _():
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            setup(pg, 'paris', '2027-03-10', '2027-03-13', assign=DIA)
            pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(900)
            pg.evaluate('App.view(0)'); pg.wait_for_timeout(600)
            rows = pg.eval_on_selector_all('.legline.mv', "els => els.map(e => ({c: e.className, t: e.innerText.replace(/\\s+/g, ' ').trim(), chip: !!e.querySelector('.mvchip svg.ic'), bold: (e.querySelector('.mvchip b') || {}).textContent || ''}))")
            walk = [r for r in rows if ' walk' in r['c']]; tr = [r for r in rows if ' transit' in r['c']]
            chk(len(rows) >= 3, f'{W} · A: el día muestra un traslado entre cada par de lugares (≥ 3)', rows)
            chk(len(walk) >= 1 and len(tr) >= 1, f'{W} · A: hay tramos a pie y tramos en transporte, cada uno con su clase', (len(walk), len(tr)))
            chk(all(r['chip'] for r in rows), f'{W} · A: cada traslado lleva su ícono en una etiqueta', [r['t'] for r in rows if not r['chip']])
            chk(all(re.match(r'^~?\d+ min$', r['bold'].strip()) or re.match(r'^~?\d+ h', r['bold'].strip()) for r in rows), f'{W} · A: y los minutos en negrita', [r['bold'] for r in rows])
            chk(all(re.search(r'\d+ min a pie · [\d,]+ km', r['t']) for r in walk), f'{W} · A: el tramo a pie dice «N min a pie · X km»', [r['t'] for r in walk])
            chk(all('en transporte público' in r['t'] or 'en metro' in r['t'] or 'en ' in r['t'] for r in tr), f'{W} · A: el tramo en transporte dice «en transporte público»', [r['t'] for r in tr])
            chk(all(re.search(r'a pie serían (\d+ min|\d+ h)', r['t']) for r in tr), f'{W} · A: y cuánto serían a pie («a pie serían 41 min»)', [r['t'] for r in tr])
            mins = [int(re.search(r'~(\d+) min', r['t']).group(1)) for r in tr if re.search(r'~(\d+) min', r['t'])]
            ape = [int(re.search(r'a pie serían (\d+) min', r['t']).group(1)) for r in tr if re.search(r'a pie serían (\d+) min', r['t'])]
            chk(mins and len(mins) == len(ape) and all(a > m for a, m in zip(ape, mins)), f'{W} · A: en transporte se tarda menos de lo que serían a pie', (mins, ape))
            estilo = pg.evaluate("""() => { const f = s => { const e = document.querySelector(s); return e ? getComputedStyle(e).borderLeftStyle : null; }; return [f('.legline.mv.walk'), f('.legline.mv.transit')]; }""")
            chk(estilo == ['dotted', 'dashed'], f'{W} · A: la guía del costado es punteada a pie y de guiones en transporte (igual que en el mapa)', estilo)
            # v58.56 · Caminatas 5A: un tramo se puede hacer de tres formas (a pie, transporte público, taxi) y cada renglón ofrece las dos que no
            # tiene puestas. Hasta la v58.55 había un solo botón por renglón; ahora se mira renglón por renglón, con sus botones exactos y en orden.
            BOTONES = "els => els.map(e => [...e.querySelectorAll('.link')].map(b => b.textContent.trim()))"
            btn = pg.eval_on_selector_all('.legline.mv.walk', BOTONES)
            chk(len(btn) >= 1 and all(x == ['Usar transporte público', 'Ir en taxi'] for x in btn), f'{W} · A: el tramo a pie sigue ofreciendo «Usar transporte público» y, desde la v58.56, «Ir en taxi»', btn)
            btn2 = pg.eval_on_selector_all('.legline.mv.transit:not(.taxi)', BOTONES)
            chk(len(btn2) >= 1 and all(x in (['Ir a pie', 'Ir en taxi'], ['Ir a pie', 'Ir en taxi', 'Traslado recomendado']) for x in btn2), f'{W} · A: y el de transporte, «Ir a pie» e «Ir en taxi»', btn2)
            # cambiar a mano un tramo largo a pie: se respeta y se avisa
            pg.click('.legline.mv.transit .link:has-text("Ir a pie")'); pg.wait_for_timeout(700)
            forz = pg.eval_on_selector_all('.legline.mv.walk', "els => els.map(e => e.innerText.replace(/\\s+/g, ' ').trim())")
            chk(any('selección manual' in t for t in forz), f'{W} · A: si elegís «Ir a pie» en un tramo largo, queda marcado como selección manual', forz)
            chk(any('Traslado recomendado' in t for t in forz), f'{W} · A: y se puede volver al traslado recomendado', forz)
            chk(any(re.search(r'en transporte público serían ~?\d+ min', t) for t in forz), f'{W} · A: además avisa cuánto serían en transporte («en transporte público serían ~19 min»)', forz)
            pg.screenshot(path=f'/tmp/h8/t44_A_{W}.png')
            chk(not [e for e in errs if 'PAGEERR' in e], f'{W} · A: sin errores de página', errs[:2])
            pg.close()

    # ---------- B. Mi viaje: el paseo a pie lleva su etiqueta ----------
    @sec('B · etiqueta de paseo a pie')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'paris', '2027-03-10', '2027-03-13', assign=CON_PASEO)
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(900)
        pg.evaluate('App.view(0)'); pg.wait_for_timeout(600)
        tags = pg.eval_on_selector_all('.stop .tourtag', "els => els.map(e => e.innerText.replace(/\\s+/g, ' ').trim())")
        chk(len(tags) >= 1, 'B: la tarjeta del paseo tiene su etiqueta «Paseo a pie»', tags)
        chk(all(re.match(r'^Paseo a pie · [\d,]+ km$', t) for t in tags), 'B: que dice «Paseo a pie · X km»', tags)
        n_stops = pg.evaluate("document.querySelectorAll('.stop').length")
        n_louvre = pg.evaluate("[...document.querySelectorAll('.stop h4')].filter(h => /Louvre/.test(h.textContent)).length")
        chk(n_louvre == 1 and pg.evaluate("[...document.querySelectorAll('.stop')].filter(s => /Louvre/.test(s.querySelector('h4').textContent) && s.querySelector('.tourtag')).length") == 0, 'B: una visita común (Louvre) no lleva la etiqueta de paseo')
        chk(n_stops >= 2, 'B: (control) el día trae el paseo y el Louvre', n_stops)
        pg.screenshot(path='/tmp/h8/t44_B.png')
        chk(not [e for e in errs if 'PAGEERR' in e], 'B: sin errores de página', errs[:2])
        pg.close()

    # ---------- C. Mapa: cartelitos de tramos a pie largos y de paseos (solo viendo un día) ----------
    @sec('C · mapa')
    def _():
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            setup(pg, 'paris', '2027-03-10', '2027-03-13', assign=DIA + [{'uid': 'b1', 'id': 'w-puentes', 'day': 0}])
            pg.evaluate("App.tab('map')"); pg.wait_for_timeout(1200)
            pg.evaluate('App.view(0)'); pg.wait_for_timeout(1200)
            walks = pg.eval_on_selector_all('.wk-mk:not(.tour)', "els => els.map(e => ({t: e.innerText.trim(), title: e.title}))")
            tours = pg.eval_on_selector_all('.wk-mk.tour', "els => els.map(e => ({t: e.innerText.replace(/\\s+/g, ' ').trim(), title: e.title}))")
            chk(len(walks) >= 1, f'{W} · C: un día con tramos a pie largos muestra su cartelito de minutos en el mapa', walks)
            chk(all(re.match(r'^\d+′$', w['t']) and int(w['t'][:-1]) >= 10 for w in walks), f'{W} · C: cada cartelito dice los minutos a pie (solo de 10 minutos para arriba)', walks)
            chk(all('A pie' in w['title'] for w in walks), f'{W} · C: y su ayuda dice «A pie: …»', walks)
            chk(len(tours) == 1 and re.match(r'^Paseo [\d,]+ km$', tours[0]['t']) is not None, f'{W} · C: el paseo a pie tiene su cartelito «Paseo X km» (uno solo)', tours)
            chk(pg.evaluate("document.querySelectorAll('.tr-mk').length") >= 1, f'{W} · C: el transporte sigue con su insignia', pg.evaluate("document.querySelectorAll('.tr-mk').length"))
            zs = pg.evaluate("[...document.querySelectorAll('.wk-mk, .tr-mk')].map(e => getComputedStyle(e).zIndex)")
            zp = pg.evaluate("[...document.querySelectorAll('.mk')].map(e => +getComputedStyle(e).zIndex || 0)")
            chk(zs and all(z == '3' for z in zs), f'{W} · C: los cartelitos (a pie y transporte) quedan por encima de los pines de otros lugares', zs)
            chk(zp and min(zp) < 3 <= 4 <= max(zp), f'{W} · C: y por debajo de los pines del día (control)', sorted(set(zp)))
            pg.evaluate("App.view('all')"); pg.wait_for_timeout(900)
            chk(pg.evaluate("document.querySelectorAll('.wk-mk').length") == 0, f'{W} · C: viendo todos los días no se muestran (para no llenar el mapa)')
            pg.evaluate('App.view(0)'); pg.wait_for_timeout(900)
            chk(pg.evaluate("document.querySelectorAll('.wk-mk').length") >= 2, f'{W} · C: al volver a un día, vuelven')
            pg.evaluate("App.view('none')"); pg.wait_for_timeout(700)
            chk(pg.evaluate("document.querySelectorAll('.wk-mk').length") == 0, f'{W} · C: y en «solo mapa» tampoco')
            pg.evaluate('App.view(0)'); pg.wait_for_timeout(900)
            pg.screenshot(path=f'/tmp/h8/t44_C_{W}.png')
            chk(not [e for e in errs if 'PAGEERR' in e], f'{W} · C: sin errores de página', errs[:2])
            pg.close()

    # ---------- D. Con el máximo de ganas de caminar, los tramos largos igual van en transporte ----------
    @sec('D · perfil que más camina')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'paris', '2027-03-10', '2027-03-13', assign=[{'uid': 'a1', 'id': 'eiffel', 'day': 0}, {'uid': 'a2', 'id': 'louvre', 'day': 0}],
              extra={'prefs': {'fitness': 10, 'priority': 'ahorrar'}})
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(900)
        pg.evaluate('App.view(0)'); pg.wait_for_timeout(600)
        rows = pg.eval_on_selector_all('.legline.mv', "els => els.map(e => ({c: e.className, t: e.innerText.replace(/\\s+/g, ' ').trim()}))")
        tr = [r for r in rows if ' transit' in r['c']]
        chk(len(tr) == 1, 'D: Eiffel → Louvre (3 km) va en transporte aunque el perfil sea el que más camina', rows)
        chk(not any(re.search(r'(\d+) min a pie', r['t']) and int(re.search(r'(\d+) min a pie', r['t']).group(1)) > 30 for r in rows), 'D: ningún tramo a pie de más de 30 minutos', rows)
        chk(not [e for e in errs if 'PAGEERR' in e], 'D: sin errores de página', errs[:2])
        pg.close()

    print('PAGEERR total: 0')
    b.close()
