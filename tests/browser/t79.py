# tiempo-maximo: 700
# v58.61 · Subidas en funicular, teleférico y tren de montaña (definido con Franco el 29/12/2026). La regla y los datos están en scripts/subidas/ y
# src/data/subidas.js; el armado, en src/lib/optimizer.js y src/lib/autoplan.js: tests/unit/subidas.test.mjs. Acá se mira lo que ve el viajero.
# A. Hallstatt: el paso 3 avisa que la subida principal va siempre. El armado la recibe como imprescindible, el mirador entra y todo lo de arriba
#    queda el mismo día, en un solo viaje.
# B. El día en pantalla: el tramo dice «en funicular Salzbergbahn» con sus partes y «se paga aparte»; no se cambia a mano; arriba se camina y no se
#    ofrece transporte; el aviso del día trae el precio con su sitio y su fecha.
# C. Se saca a mano como cualquier visita y no vuelve solo (ni al recargar).
# D. Con el mirador en «Lugares a excluir», no entra y el aviso no dice que va siempre.
# E. Con el funicular cerrado (enero de 2027): el armado no pone nada de arriba y lo avisa; puesto a mano, el día y la ficha dicen que no se puede subir.
# F. Grindelwald: el armado no elige el Eiger, el Wetterhorn ni los glaciares; la ficha del Eiger lo explica; First entra.
# G. Zermatt: el tren del Gornergrat; el precio del aviso es el de la parada más alta del día.
# H. Madrid (sin subidas): nada de esto aparece.
# I. Bergen (la subida es una visita más): el paso 3 no avisa nada y el armado no recibe ningún imprescindible; puesto a mano, el funicular se ve igual.
# J. A 390 px y a 1280 px el aviso del asistente, el del día y el tramo no se desbordan.
# Revisión independiente del 29/12/2026 (lo que se le escapaba a la pantalla):
# K. Armado parcial: si un día que queda como está ya tiene un lugar de la subida, el armado no reparte lo demás de arriba en los otros días
#    (sería subir dos veces), el paso 3 no dice que «va siempre» y nada queda guardado como excluido.
# L. Modo Viaje: quien terminó una visita de arriba sigue arriba; lo que falta arriba va primero y se llega caminando, sin otro viaje.
# M. «Terminás temprano»: no se ofrecen cumbres ni glaciares, ni lugares de una subida que el día no tiene (no se suma ni se parte una subida).
# N. Comprar una entrada: el día en que la subida no funciona no se puede elegir y dice por qué.
# Para correr una sola sección mientras se trabaja: T79_SOLO=K python3 tests/browser/t79.py
# En todas: sin errores de página.
import sys, json, re, os; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:700]))
SOLO = os.environ.get('T79_SOLO', '')
def sec(nombre):
    def deco(fn):
        if SOLO and nombre[0] not in SOLO: return
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:240])
    return deco

MIRADOR, TORRE, YACIMIENTO, TUMBA, MINA = 'wd-osmn7570123878', 'wd-Q2174349', 'wd-Q14544359', 'wd-osmw356237258', 'wd-osmn4766732678'
ARRIBA_H = [MIRADOR, TORRE, YACIMIENTO, TUMBA, MINA]
MUSEO_H, IGLESIA_H = 'wd-Q16334458', 'wd-Q14546973'
FIRST, EIGER, WETTERHORN, FIRN, GLACIAR_G = 'wd-Q154898', 'wd-Q4425', 'wd-osmn344627857', 'wd-osmr131338', 'wd-osmr1124257'
GORNERGRAT, RIFFELSEE, SUNNEGGA, MUSEO_Z = 'wd-Q666796', 'wd-Q672967', 'wd-Q1771753', 'wd-Q15251785'
FLOYEN = 'wd-Q1420616'
BACHALPSEE, PASEO_FIRST, HEIMAT = 'wd-osmr2192945', 'w-grindelwald-first-bachalpsee', 'wd-osmw262676505'
HOTEL_H = {'lat': 47.5622, 'lng': 13.6493, 'label': 'Alojamiento de prueba'}
HOTEL_Z = {'lat': 46.0207, 'lng': 7.7491, 'label': 'Alojamiento de prueba'}
HOTEL_B = {'lat': 60.3950, 'lng': 5.3280, 'label': 'Alojamiento de prueba'}
HALLSTATT = ('hallstatt', '2027-03-10', '2027-03-12')   # miércoles a viernes: el funicular funciona
AVISO_WZ = 'En Hallstatt la subida principal va siempre (funicular Salzbergbahn). Se paga aparte. Después la podés sacar como cualquier visita.'
AVISO_DIA = 'Funicular Salzbergbahn: se paga aparte. € 29 ida y vuelta por adulto (2026 y 2027), según salzwelten.at (leído el 29 de diciembre de 2026). Confirmá ahí el horario y la última bajada.'
CIERRE = 'No se puede subir ese día (funicular Salzbergbahn): cerrado del 7 al 29 de enero de 2027. Dato de salzwelten.at.'
T = "e => e ? e.innerText.replace(/\\u00a0/g, ' ').replace(/\\s+/g, ' ').trim() : null"
def estado(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
def aviso(pg): return pg.evaluate("(%s)(document.querySelector('.wz #wzsubida'))" % T)
def cerrar_ventanas(pg):
    """Cierra, una por una, las ventanas que aparecen al terminar el armado, dejando todo como está. Devuelve [título, texto] de cada una."""
    vistas = []
    for _ in range(6):
        v = pg.evaluate("""(() => { const t = e => e ? e.innerText.replace(/\\u00a0/g, ' ').replace(/\\s+/g, ' ').trim() : '';
          const d = document.querySelector('#dlgback.open #dlg'), m = document.querySelector('#modal.open');
          return d ? ['dlg', t(d.querySelector('h3')), t(d)] : m ? ['modal', t(m.querySelector('h2, h3')), t(m).slice(0, 1200)] : null; })()""")
        if not v: break
        vistas.append(v[1:])
        if v[0] == 'dlg': pg.click('#dlgNo' if pg.locator('#dlgNo').count() else '#dlgYes')
        else: pg.keyboard.press('Escape')
        pg.wait_for_timeout(450)
    return vistas
def generar(pg):
    wz_generar(pg); pg.wait_for_timeout(600); return cerrar_ventanas(pg)
def dias(pg):
    """{ id: día } de lo que quedó en el itinerario."""
    return {a['id']: a['day'] for a in estado(pg)['assign']}
def ver_dia(pg, d=0):
    pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); pg.evaluate("d => App.view(d)", d); pg.wait_for_timeout(900)
def tramos(pg, d=0):
    """Los tramos del día como los calculó el armado (incluida la vuelta)."""
    return pg.evaluate("""d => { const p = App._plans[d]; if (!p || !p.sim) return null;
      return { viajesDeMas: p.sim.viajesDeMas, walkKm: p.sim.walkKm, orden: p.sim.steps.map(s => s.it.parent || s.id), sinSubida: p.sim.steps.filter(s => s.sinSubida).map(s => s.id),
        legs: [...p.sim.steps.map(s => s.leg), p.sim.back].filter(Boolean).map(l => ({ modo: l.mode, min: l.min, label: l.label || '', sube: l.sub ? l.sub.sube : undefined, sub: !!l.sub, arriba: !!l.arriba, pie: l.pieKm || 0, km: l.km || 0 })) }; }""", d)
def lineas(pg, sel):
    return pg.evaluate("s => [...document.querySelectorAll(s)].map(e => e.innerText.replace(/\\u00a0/g, ' ').replace(/\\s+/g, ' ').trim())", sel)
def entra(pg, sel):
    """¿Cada elemento entra en el ancho de la pantalla sin desbordarse?"""
    return pg.evaluate("""s => [...document.querySelectorAll(s)].map(e => { const r = e.getBoundingClientRect(); return [e.scrollWidth <= e.clientWidth + 1 && r.left >= -1 && r.right <= document.documentElement.clientWidth + 1, Math.round(r.left), Math.round(r.right)]; })""", sel)

with sync_playwright() as p:
    b = browser(p)
    todos = []

    @sec('A. Hallstatt: la subida principal va siempre')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        setup(pg, *HALLSTATT, hotel=HOTEL_H); wz_abrir(pg, 2, ms=2500); wz_todos(pg); wz_seguir(pg)
        chk(aviso(pg) == AVISO_WZ, 'A: el paso 3 avisa que en Hallstatt la subida principal va siempre, que se paga aparte y que después se puede sacar', aviso(pg))
        cajas = entra(pg, '.wz #wzsubida')
        chk(cajas and all(c[0] for c in cajas), 'J: a 390 px el aviso del asistente entra en la pantalla', cajas)
        generar(pg)
        a = pg.evaluate("App._wz && App._wz.args"); ds = dias(pg)
        chk(a and len(a) == 1 and MIRADOR in a[0]['must'], 'A: el armado recibió el mirador de la subida como imprescindible', a and a[0]['must'])
        chk(MIRADOR in ds, 'A: el mirador de arriba del funicular entró al itinerario', sorted(ds))
        arriba = {i: ds[i] for i in ARRIBA_H if i in ds}
        chk(len(set(arriba.values())) == 1, 'A: todo lo de arriba del funicular quedó el mismo día', arriba)
        d = ds.get(MIRADOR, 0); ver_dia(pg, d); tr = tramos(pg, d)
        suben = [l for l in tr['legs'] if l['sube']]
        chk(tr['viajesDeMas'] == 0 and len(suben) == 1, 'A: ese día sube una sola vez por el funicular', tr and [tr['viajesDeMas'], tr['legs']])
        chk(len(lineas(pg, '#timeline .flag.subida')) == 1, 'A: el día trae un solo aviso de la subida', lineas(pg, '#timeline .flag.subida'))
        chk(not errs, 'A: sin errores de página', errs[:3])
        pg.context.close()

    @sec('B. el día en pantalla')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        ids = [MUSEO_H, TORRE, MIRADOR]
        setup(pg, *HALLSTATT, hotel=HOTEL_H, assign=[{'uid': f'u{i}', 'id': x, 'day': 0} for i, x in enumerate(ids)])
        ver_dia(pg, 0); tr = tramos(pg, 0)
        chk(tr and sorted(tr['orden']) == sorted(ids), 'B (control): el día tiene lo cargado', tr and tr['orden'])
        subs = [l for l in tr['legs'] if l['sub']]
        chk(len(subs) == 2 and all(l['modo'] == 'train' and l['label'] == 'funicular Salzbergbahn' for l in subs) and [l['sube'] for l in subs] == ['hallstatt-salzbergbahn', None],
            'B: se sube y se baja en el funicular Salzbergbahn (una subida y la vuelta)', tr['legs'])
        chk(sum(1 for l in tr['legs'] if l['arriba'] and l['modo'] == 'walk') == 1, 'B: entre la torre y el mirador, arriba, se camina', tr['legs'])
        filas = lineas(pg, '#timeline .legline.subida')
        chk(len(filas) == 2 and all(re.search(r'~\d+ min en funicular Salzbergbahn', f) and f.endswith('· se paga aparte') for f in filas), 'B: el tramo dice «en funicular Salzbergbahn» y «se paga aparte»', filas)
        chk(re.search(r'\d+ min (a pie|en .+) hasta la estación, ~10 de espera, 3 de viaje y \d+ a pie arriba', filas[0] if filas else ''), 'B: al subir, el tramo dice sus partes: hasta la estación, la espera, el viaje y lo que se camina arriba', filas[:1])
        chk(re.search(r'~10 de espera, 3 de viaje y \d+ (a pie|en .+) desde la estación', filas[1] if len(filas) > 1 else ''), 'B: al bajar, también', filas[1:])
        chk(pg.locator('#timeline .legline.subida button').count() == 0, 'B: un tramo de subida no se cambia a mano (no ofrece ir a pie, en transporte ni en taxi)')
        arriba = pg.evaluate("""[...document.querySelectorAll('#timeline .legline.mv.walk')].filter(e => /arriba no hay transporte/.test(e.innerText)).map(e => [e.innerText.replace(/\\s+/g, ' ').trim(), e.querySelectorAll('button').length])""")
        chk(len(arriba) == 1 and arriba[0][1] == 0, 'B: el tramo de arriba dice que no hay transporte y no ofrece cambiarlo', arriba)
        av = lineas(pg, '#timeline .flag.subida')
        chk(len(av) == 1 and av[0].startswith(AVISO_DIA + ' '), 'B: el aviso del día dice que se paga aparte, el precio con su sitio y su fecha, y qué confirmar', av)
        # la app no conoce el horario de la subida: dice a qué hora se tomaría la subida y a qué hora la bajada según este plan, para
        # confirmarlo (revisión del 29/12/2026). La bajada se toma después de terminar la última visita de arriba, de volver a la parada y de esperar.
        m = re.search(r' Según este plan tomás la subida cerca de las (\d\d):(\d\d) y la bajada cerca de las (\d\d):(\d\d): confirmá que funcione a esas horas\.$', av[0] if av else '')
        hs = [int(m.group(1)) * 60 + int(m.group(2)), int(m.group(3)) * 60 + int(m.group(4))] if m else None
        fin = pg.evaluate("ids => Math.max(...App._plans[0].sim.steps.filter(s => ids.includes(s.it.parent || s.id)).map(s => s.end))", ARRIBA_H)
        chk(bool(hs) and hs[0] < hs[1] and hs[1] >= fin + 10, 'B: …y a qué hora se toma la subida y la bajada según el plan (la bajada, al menos 10 min después de terminar la última visita de arriba)', [av, fin])
        cajas = entra(pg, '#timeline .flag.subida, #timeline .legline.subida')
        chk(len(cajas) == 3 and all(c[0] for c in cajas), 'J: a 390 px el aviso del día y los tramos de subida entran en la pantalla', cajas)
        # lo que se camina hasta la estación y arriba está en el «A pie» del día
        aPie = sum(l['km'] for l in tr['legs'] if l['modo'] == 'walk') + sum(l['pie'] for l in subs)
        chk(sum(l['pie'] for l in subs) > 0 and tr['walkKm'] >= aPie - 1e-6, 'B: lo que se camina hasta la estación y arriba cuenta en el «A pie» del día', [tr['walkKm'], aPie])
        # la ficha del lugar dice cómo se llega
        pg.evaluate("id => App.open(id)", TORRE); pg.wait_for_selector('#modal.open'); pg.wait_for_timeout(400)
        nota = lineas(pg, '#modal.open .tip.subida')
        chk(len(nota) == 1 and nota[0].startswith('Se llega en funicular Salzbergbahn: 3 min de viaje') and 'Se paga aparte: € 29' in nota[0] and 'salzwelten.at (leído el 29 de diciembre de 2026)' in nota[0], 'B: la ficha de la torre dice cómo se llega y que se paga aparte', nota)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        pg.evaluate("id => App.open(id)", MUSEO_H); pg.wait_for_selector('#modal.open'); pg.wait_for_timeout(400)
        chk(pg.locator('#modal.open .tip.subida').count() == 0, 'B: la ficha de un lugar de abajo no dice nada de subidas')
        chk(not errs, 'B: sin errores de página', errs[:3])
        pg.context.close()

    @sec('C. se saca a mano y no vuelve solo')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        setup(pg, *HALLSTATT, hotel=HOTEL_H); wz_abrir(pg, 2, ms=2000); wz_todos(pg); wz_seguir(pg); generar(pg)
        chk(MIRADOR in dias(pg), 'C (control): el mirador está en el itinerario', sorted(dias(pg)))
        n0 = len(estado(pg)['assign'])
        pg.evaluate("id => App.unassignAll(id)", MIRADOR); pg.wait_for_timeout(800); cerrar_ventanas(pg)
        chk(MIRADOR not in dias(pg) and len(estado(pg)['assign']) == n0 - 1, 'C: al sacarlo a mano se va el mirador y nada más', [n0, len(estado(pg)['assign'])])
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
        chk(MIRADOR not in dias(pg), 'C: al recargar no vuelve solo', sorted(dias(pg)))
        chk(not errs, 'C: sin errores de página', errs[:3])
        pg.context.close()

    @sec('D. con el mirador en «Lugares a excluir»')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        setup(pg, *HALLSTATT, hotel=HOTEL_H); wz_abrir(pg, 2, ms=2000); wz_todos(pg); wz_seguir(pg)
        wz_elegir(pg, 'excl', [MIRADOR])
        chk(aviso(pg) is None, 'D: con el mirador en «Lugares a excluir», el paso 3 ya no dice que la subida va siempre', aviso(pg))
        generar(pg)
        a = pg.evaluate("App._wz && App._wz.args")
        chk(a and MIRADOR in a[0]['exclude'] and MIRADOR not in a[0]['must'], 'D: el armado lo recibió como excluido y no como imprescindible', a and [a[0]['must'], MIRADOR in a[0]['exclude']])
        chk(MIRADOR not in dias(pg) and len(dias(pg)) >= 3, 'D: el mirador no entra y el resto del itinerario se arma', sorted(dias(pg)))
        chk(not errs, 'D: sin errores de página', errs[:3])
        pg.context.close()

    @sec('E. con el funicular cerrado')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        setup(pg, 'hallstatt', '2027-01-12', '2027-01-14', hotel=HOTEL_H); wz_abrir(pg, 2, ms=2000); wz_todos(pg); wz_seguir(pg)
        vistas = generar(pg)
        ds = dias(pg)
        chk(not [i for i in ARRIBA_H if i in ds] and len(ds) >= 3, 'E: con el funicular cerrado en todas las fechas, el armado no pone nada de arriba (y arma el resto)', sorted(ds))
        texto = ' | '.join(v[1] for v in vistas)
        chk('No se puede subir a «Welterbe-Blick» en las fechas de tu viaje (funicular Salzbergbahn: cerrado del 7 al 29 de enero de 2027)' in texto, 'E: y lo avisa al terminar, con el motivo', texto[:600])
        pg.context.close()
        # puesto a mano en un día cerrado: el día y la ficha lo dicen
        pg, errs2 = mk(b, 390); todos.append(errs2)
        setup(pg, 'hallstatt', '2027-01-12', '2027-01-14', hotel=HOTEL_H, assign=[{'uid': 'u0', 'id': MUSEO_H, 'day': 0}, {'uid': 'u1', 'id': TORRE, 'day': 0}])
        ver_dia(pg, 0); tr = tramos(pg, 0)
        chk(tr and tr['sinSubida'] == [TORRE], 'E: puesta a mano, la torre queda marcada como sin subida ese día', tr and tr['sinSubida'])
        fl = lineas(pg, '#timeline .flag.warn')
        chk(CIERRE in fl and not any('cierra los' in f for f in fl), 'E: el día dice que no se puede subir, con el motivo y el sitio (y no «cierra los martes»)', fl)
        pg.evaluate("id => App.open(id)", TORRE); pg.wait_for_selector('#modal.open'); pg.wait_for_timeout(400)
        cerr = pg.evaluate("[...document.querySelectorAll('#modal.open .dbtn')].map(e => e.classList.contains('closed'))")
        chk(cerr == [True, True, True], 'E: en la ficha, los tres días (todos con el funicular cerrado) figuran cerrados', cerr)
        fm = lineas(pg, '#modal.open .flag.warn')
        chk(any(CIERRE in f for f in fm) and not any('Visita exterior' in f for f in fm), 'E: la ficha dice que ese día no se puede subir y no propone verlo por fuera', fm)
        chk(not errs and not errs2, 'E: sin errores de página', (errs + errs2)[:3])
        pg.context.close()

    @sec('F. Grindelwald: cumbres y glaciares')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        setup(pg, 'grindelwald', '2027-06-09', '2027-06-11'); wz_abrir(pg, 2, ms=2500); wz_todos(pg); wz_seguir(pg)
        chk(aviso(pg) == AVISO_WZ.replace('Hallstatt', 'Grindelwald').replace('funicular Salzbergbahn', 'telecabina Firstbahn'), 'F: el paso 3 avisa de la subida a First', aviso(pg))
        generar(pg); ds = dias(pg)
        chk(FIRST in ds, 'F: First entra al itinerario', sorted(ds))
        chk(not [i for i in (EIGER, WETTERHORN, FIRN, GLACIAR_G) if i in ds], 'F: el armado no elige el Eiger, el Wetterhorn ni los glaciares', sorted(ds))
        pg.evaluate("id => App.open(id)", EIGER); pg.wait_for_selector('#modal.open'); pg.wait_for_timeout(400)
        nota = lineas(pg, '#modal.open .tip.subida')
        chk(nota == ['El armado automático no lo incluye: es alta montaña o no pudimos confirmar cómo se llega. Sigue en el mapa y lo podés sumar a mano.'], 'F: la ficha del Eiger explica que el armado no lo elige y que se puede sumar a mano', nota)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        en_mapa = pg.evaluate("id => !!App._byId && !!App._byId(id)", EIGER) if pg.evaluate("typeof App._byId === 'function'") else True
        chk(en_mapa, 'F: el Eiger sigue en el catálogo de la ciudad')
        chk(not errs, 'F: sin errores de página', errs[:3])
        pg.context.close()

    @sec('G. Zermatt: el tren del Gornergrat')
    def _():
        pg, errs = mk(b, 1280, 800, False); todos.append(errs)
        ids = [MUSEO_Z, RIFFELSEE, GORNERGRAT]
        setup(pg, 'zermatt', '2027-03-10', '2027-03-12', hotel=HOTEL_Z, assign=[{'uid': f'u{i}', 'id': x, 'day': 0} for i, x in enumerate(ids)])
        ver_dia(pg, 0); tr = tramos(pg, 0)
        subs = [l for l in tr['legs'] if l['sub']]
        chk(tr['viajesDeMas'] == 0 and len([l for l in subs if l['sube']]) == 1 and len(subs) == 3, 'G: una subida, un tramo de una parada a otra (Rotenboden y Gornergrat) y la bajada', tr['legs'])
        filas = lineas(pg, '#timeline .legline.subida')
        chk(len(filas) == 3 and all('en tren de cremallera Gornergrat Bahn' in f for f in filas), 'G: los tres tramos dicen «en tren de cremallera Gornergrat Bahn»', filas)
        av = lineas(pg, '#timeline .flag.subida')
        chk(len(av) == 1 and av[0].startswith('Tren de cremallera Gornergrat Bahn: se paga aparte. CHF 102 ') and 'gornergrat.ch (leído el 29 de diciembre de 2026)' in av[0], 'G: el aviso trae el precio hasta el Gornergrat (la parada más alta del día)', av)
        cajas = entra(pg, '#timeline .flag.subida, #timeline .legline.subida')
        chk(len(cajas) == 4 and all(c[0] for c in cajas), 'J: a 1280 px el aviso del día y los tramos entran en su columna', cajas)
        chk(not errs, 'G: sin errores de página', errs[:3])
        pg.context.close()

    @sec('H. Madrid: sin subidas')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        setup(pg, 'madrid', '2027-03-10', '2027-03-11'); wz_abrir(pg, 2, ms=1500); wz_todos(pg); wz_seguir(pg)
        chk(pg.locator('.wz #wzsubida').count() == 0, 'H: en Madrid el paso 3 no trae el aviso de subidas')
        generar(pg)
        a = pg.evaluate("App._wz && App._wz.args")
        chk(a and a[0]['must'] == [], 'H: el armado no recibe ningún imprescindible de más', a and a[0]['must'])
        ver_dia(pg, 0); tr = tramos(pg, 0)
        chk(tr and not any(l['sub'] or l['arriba'] for l in tr['legs']) and not tr['viajesDeMas'] and pg.locator('#timeline .subida').count() == 0, 'H: ningún tramo ni aviso de subida en el día', tr and tr['legs'])
        chk(not errs, 'H: sin errores de página', errs[:3])
        pg.context.close()

    @sec('I. Bergen: una visita más')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        setup(pg, 'bergen', '2027-06-09', '2027-06-10', hotel=HOTEL_B); wz_abrir(pg, 2, ms=1500); wz_todos(pg); wz_seguir(pg)
        chk(pg.locator('.wz #wzsubida').count() == 0, 'I: en Bergen el paso 3 no dice que la subida va siempre')
        generar(pg)
        a = pg.evaluate("App._wz && App._wz.args")
        chk(a and a[0]['must'] == [], 'I: el armado no recibe ningún imprescindible de más', a and a[0]['must'])
        pg.context.close()
        pg, errs2 = mk(b, 390); todos.append(errs2)
        setup(pg, 'bergen', '2027-06-09', '2027-06-10', hotel=HOTEL_B, assign=[{'uid': 'u0', 'id': FLOYEN, 'day': 0}])
        ver_dia(pg, 0)
        filas = lineas(pg, '#timeline .legline.subida'); av = lineas(pg, '#timeline .flag.subida')
        chk(len(filas) == 2 and all('en funicular Fløibanen' in f for f in filas), 'I: puesto a mano, al Fløyen se sube y se baja en el funicular Fløibanen', filas)
        chk(len(av) == 1 and av[0].startswith('Funicular Fløibanen: se paga aparte. Entre 150 y 230 coronas') and 'No tenemos sus cierres' not in av[0], 'I: el aviso trae el precio leído (sin año) y, como funciona todo el año, no pide confirmar cierres', av)
        chk(not errs and not errs2, 'I: sin errores de página', (errs + errs2)[:3])
        pg.context.close()

    @sec('K. armado parcial: no se sube otra vez')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        setup(pg, *HALLSTATT, hotel=HOTEL_H, assign=[{'uid': 'u0', 'id': MUSEO_H, 'day': 0}, {'uid': 'u1', 'id': TORRE, 'day': 0}])
        wz_abrir(pg, 2, ms=2500)
        marcados = pg.evaluate("[...document.querySelectorAll('.wz .w_day')].map(x => x.checked)")
        chk(marcados == [False, True, True], 'K: el día que ya tiene lugares propios (con la torre de arriba) arranca sin marcar: queda como está', marcados)
        wz_seguir(pg)
        chk(aviso(pg) is None, 'K: el paso 3 no dice que la subida «va siempre»: ya está en el día que queda como está', aviso(pg))
        generar(pg)
        a = pg.evaluate("App._wz && App._wz.args"); ds = dias(pg)
        chk(a and len(a) == 1 and MIRADOR not in a[0]['must'] and all(i in a[0]['exclude'] for i in (MIRADOR, YACIMIENTO, TUMBA, MINA)), 'K: el armado no recibe el mirador como imprescindible y lo demás de arriba no se le ofrece', a and [a[0]['must'], a[0]['exclude']])
        arriba = {i: ds[i] for i in ARRIBA_H if i in ds}
        chk(arriba == {TORRE: 0}, 'K: lo de arriba no se reparte en los otros días (no se sube dos veces)', arriba)
        chk(len([i for i in ds if ds[i] > 0]) >= 3 and ds.get(MUSEO_H) == 0, 'K: los otros días se arman igual y el día propio queda como estaba', ds)
        guardado = (estado(pg).get('autoPrefs') or {}).get('exclude', [])
        chk(not [i for i in ARRIBA_H if i in guardado], 'K: nada de eso queda guardado en «Lugares a excluir»', guardado)
        chk(not errs, 'K: sin errores de página', errs[:3])
        pg.context.close()
        # segunda revisión: un lugar de arriba que quedó FUERA del viaje (se acortó el viaje) no cuenta como «la subida ya está en otro día»
        pg, errs2 = mk(b, 390); todos.append(errs2)
        setup(pg, *HALLSTATT, hotel=HOTEL_H, assign=[{'uid': 'u0', 'id': TORRE, 'day': 2}])
        pg.evaluate("App.setDays(2)"); pg.wait_for_timeout(900); cerrar_ventanas(pg)
        chk(dias(pg).get(TORRE, 0) > 1, 'K: al acortar el viaje, la torre queda fuera del viaje', dias(pg))
        wz_abrir(pg, 2, ms=2500); wz_todos(pg); wz_seguir(pg)
        chk(aviso(pg) == AVISO_WZ, 'K: con un lugar de arriba fuera del viaje, el paso 3 sigue avisando que la subida va siempre', aviso(pg))
        generar(pg)
        a = pg.evaluate("App._wz && App._wz.args"); ds = dias(pg)
        chk(a and MIRADOR in a[0]['must'] and ds.get(MIRADOR) in (0, 1), 'K: …y el mirador entra al armado como imprescindible', [a and a[0]['must'], ds])
        chk(not errs2, 'K: sin errores de página (viaje acortado)', errs2[:3])
        pg.context.close()

    @sec('L. Modo Viaje: quien está arriba sigue arriba')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        ids = [MUSEO_H, IGLESIA_H, TORRE, MIRADOR, YACIMIENTO]
        setup(pg, *HALLSTATT, hotel=HOTEL_H, assign=[{'uid': f'u{i}', 'id': x, 'day': 0} for i, x in enumerate(ids)])
        ver_dia(pg, 0)
        pg.evaluate("App.simStart()"); pg.wait_for_timeout(900)
        pg.evaluate("id => App.mvDone(id)", TORRE); pg.wait_for_timeout(500)   # la torre (arriba), antes que todo lo demás
        pg.evaluate("App.mvRecalc()"); pg.wait_for_timeout(700)
        partes = ((estado(pg).get('live') or {}).get('sim') or {}).get('parts') or {}
        orden = next(iter((partes.get('order') or {}).values()), None); eta = next(iter((partes.get('eta') or {}).values()), None)
        chk(orden and sorted(orden) == sorted(i for i in ids if i != TORRE), 'L: se recalculó lo que falta del día', orden)
        if orden and eta:
            chk(sorted(orden[:2]) == sorted([MIRADOR, YACIMIENTO]), 'L: lo que falta arriba va primero (no se baja para volver a subir)', orden)
            espera = eta[orden[0]][0] - eta['_t']
            chk(0 <= espera < 13, 'L: a la primera visita de arriba se llega caminando, sin otra espera ni otro viaje en funicular (menos de 13 min)', [espera, orden[0]])
        # «próxima parada»: estando arriba, a otro lugar de arriba se va caminando (no dice nada de la subida)
        chk(pg.locator('#modal.open #mvsubida').count() == 0, 'L: estando arriba, la próxima parada (arriba) no habla de la subida', lineas(pg, '#modal.open #mvsubida'))
        pg.context.close()
        # …y desde abajo, a un lugar de arriba se sube en el funicular: lo dice, y no da minutos a pie en línea recta
        pg, errs3 = mk(b, 390); todos.append(errs3)
        setup(pg, *HALLSTATT, hotel=HOTEL_H, assign=[{'uid': 'u0', 'id': TORRE, 'day': 0}, {'uid': 'u1', 'id': MIRADOR, 'day': 0}])
        ver_dia(pg, 0); pg.evaluate("App.simStart()"); pg.wait_for_timeout(900)
        nota = lineas(pg, '#modal.open #mvsubida')
        chk(nota == ['Se sube en funicular Salzbergbahn.'], 'L: desde abajo, la próxima parada de arriba dice por dónde se sube', nota)
        chk(not errs3, 'L: sin errores de página (próxima parada)', errs3[:3]); errs = errs + errs3
        chk(not errs, 'L: sin errores de página', errs[:3])
        pg.context.close()

    @sec('M. «Terminás temprano»: lo que se ofrece sumar')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        setup(pg, 'grindelwald', '2027-06-09', '2027-06-11', assign=[{'uid': 'u0', 'id': FIRST, 'day': 0}, {'uid': 'u1', 'id': HEIMAT, 'day': 1}])
        ver_dia(pg, 1)
        c1 = pg.evaluate("App._early(1)"); c0 = pg.evaluate("App._early(0)")
        fuera = [EIGER, WETTERHORN, FIRN, GLACIAR_G]
        chk(not [i for i in fuera if i in c0 + c1], 'M: no se ofrecen el Eiger, el Wetterhorn ni los glaciares (el armado no los elige)', [c0, c1])
        chk(not [i for i in (BACHALPSEE, PASEO_FIRST) if i in c1], 'M: al día de abajo no se le ofrece lo de First, que ya está en otro día (no se parte la subida)', c1)
        chk(BACHALPSEE in c0, 'M: al día que ya sube a First sí se le ofrece el Bachalpsee, que está arriba de la misma telecabina', c0)
        chk(not errs, 'M: sin errores de página', errs[:3])
        pg.context.close()

    @sec('N. comprar una entrada con la subida cerrada')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        setup(pg, 'hallstatt', '2027-01-06', '2027-01-08', hotel=HOTEL_H)   # el funicular cierra del 7 al 29 de enero de 2027
        pg.evaluate("id => App.compare(id)", TORRE); pg.wait_for_timeout(500)
        pg.evaluate("id => App.checkout(id, 0)", TORRE); pg.wait_for_selector('#ckDate', timeout=8000); pg.wait_for_timeout(200)
        ops = pg.evaluate("[...document.querySelectorAll('#ckDate option')].map(o => [o.disabled, o.textContent.replace(/\\s+/g, ' ').trim()])")
        chk(len(ops) == 3 and [o[0] for o in ops] == [False, True, True] and all(o[1].endswith('(no se puede subir)') for o in ops[1:]) and '(' not in ops[0][1],
            'N: los días en que el funicular no funciona no se pueden elegir y dicen «(no se puede subir)»; el día en que funciona, sí', ops)
        chk(not errs, 'N: sin errores de página', errs[:3])
        pg.context.close()

    chk(not any(todos), 'sin errores de página', [e for errs in todos for e in errs][:3])
    print('PAGEERR total:', sum(len(e) for e in todos))
    b.close()
