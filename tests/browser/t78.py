# tiempo-maximo: 600
# v58.60 · Pueblos (definido con Franco el 28/12/2026). La regla y los datos están en scripts/pueblos/ y src/data/pueblos.js; el armado, en
# src/lib/autoplan.js (paseoFijo) y src/lib/optimizer.js (orderDay): tests/unit/pueblos.test.mjs. Acá se mira lo que ve el viajero.
# A. Hallstatt: el paso 3 del asistente avisa que el paseo por el pueblo va siempre. Con «Paseos a pie» apagado, el itinerario trae ese paseo una
#    sola vez y en el Día 1; el armado lo recibió (paseoFijo) y no lo dejó fuera de la búsqueda. El Día 1 no queda libre.
# B. El día del pueblo en pantalla: empieza por el paseo; la mina, la torre y el mirador de arriba van después de terminarlo.
# C. Se saca a mano como cualquier visita y no vuelve solo (ni al recargar).
# D. Con el paseo en «Lugares a excluir», no entra.
# E. Con «Paseos a pie» prendido, el paseo del pueblo está una sola vez.
# F. Madrid (no es un pueblo): el paso 3 no trae el aviso y el armado no recibe ningún paseo fijo.
# G. Viena y Melk en un viaje: el aviso nombra solo a Melk; el paseo de Melk entra y Viena no recibe ningún paseo fijo.
# H. A 390 px y a 1280 px el aviso no se desborda.
# En todas: sin errores de página.
import sys, json, re; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:700]))
def sec(nombre):
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:240])
    return deco

W = 'w-hallstatt-orilla-del-lago'
MINA, TORRE, MIRADOR = 'wd-osmn4766732678', 'wd-Q2174349', 'wd-osmn7570123878'
DEL_PUEBLO = ['wd-osmn8754248059', 'wd-Q16334458', 'wd-osmn1493026407', 'wd-Q19796924', 'wd-Q14546973']
W_MELK = 'w-melk-altstadt-abadia'
HALLSTATT = ('hallstatt', '2027-03-10', '2027-03-12')   # miércoles a viernes
AVISO = 'En Hallstatt, el paseo por el pueblo va siempre, aunque «Paseos a pie» esté apagado. Después lo podés sacar como cualquier visita.'
T = "e => e ? e.innerText.replace(/\\u00a0/g, ' ').replace(/\\s+/g, ' ').trim() : null"
def estado(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))
def aviso(pg): return pg.evaluate("(%s)(document.querySelector('.wz #wzpueblo'))" % T)
def cerrar_ventanas(pg):
    """Cierra, una por una, las ventanas que aparecen al terminar el armado, dejando todo como está. Devuelve [título, texto] de cada una."""
    vistas = []
    for _ in range(6):
        v = pg.evaluate("""(() => { const t = e => e ? e.innerText.replace(/\\u00a0/g, ' ').replace(/\\s+/g, ' ').trim() : '';
          const d = document.querySelector('#dlgback.open #dlg'), m = document.querySelector('#modal.open');
          return d ? ['dlg', t(d.querySelector('h3')), t(d)] : m ? ['modal', t(m.querySelector('h2, h3')), t(m).slice(0, 400)] : null; })()""")
        if not v: break
        vistas.append(v[1:])
        if v[0] == 'dlg': pg.click('#dlgNo' if pg.locator('#dlgNo').count() else '#dlgYes')
        else: pg.keyboard.press('Escape')
        pg.wait_for_timeout(450)
    return vistas
def generar(pg):
    wz_generar(pg); pg.wait_for_timeout(600); return cerrar_ventanas(pg)
def apagar(pg):
    """v58.72: «Paseos a pie» viene prendido si el interés es 3 o más (antes, siempre apagado): para probar «sin pedir paseos» se lo apaga a mano."""
    pg.uncheck('#w_paseos'); pg.wait_for_timeout(150)
def paseos(pg, raiz='w-'):
    return [(a['id'], a['day']) for a in estado(pg)['assign'] if a['id'].startswith(raiz)]
def orden(pg, d=0):
    """El día como se ve: cada parada con su lugar (un tramo de un paseo apunta a su paseo)."""
    pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); pg.evaluate("d => App.view(d)", d); pg.wait_for_timeout(900)
    return pg.evaluate("d => { const p = App._plans[d]; return p && p.sim ? p.sim.steps.map(s => ({ id: s.id, raiz: s.it.parent || s.id, nombre: s.it.name, mal: !!(s.late || s.lateClose) })) : null; }", d)
def en_pantalla(pg):
    return pg.evaluate("[...document.querySelectorAll('#timeline .stop .stname, #timeline .stop h4, #timeline .stop b')].map(e => e.innerText.trim()).filter(Boolean).slice(0, 40)")

with sync_playwright() as p:
    b = browser(p)
    todos = []

    @sec('A. Hallstatt, «Paseos a pie» apagado')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        setup(pg, *HALLSTATT); wz_abrir(pg, 2, ms=2500); wz_todos(pg); wz_seguir(pg)
        chk(aviso(pg) == AVISO, 'A: el paso 3 avisa que en Hallstatt el paseo por el pueblo va siempre y que después se puede sacar', aviso(pg))
        apagar(pg)
        chk(not pg.is_checked('#w_paseos') and aviso(pg) == AVISO, 'A (control): «Paseos a pie» está apagado, y el aviso del pueblo sigue', aviso(pg))
        caja = pg.evaluate("(() => { const e = document.querySelector('.wz #wzpueblo'), r = e.getBoundingClientRect(); return [e.scrollWidth, e.clientWidth, Math.round(r.left), Math.round(r.right), document.documentElement.clientWidth]; })()")
        chk(caja[0] <= caja[1] + 1 and caja[2] >= 0 and caja[3] <= caja[4], 'H: a 390 px el aviso entra en la pantalla', caja)
        vistas = generar(pg)
        ps = paseos(pg); a = pg.evaluate("App._wz && App._wz.args"); wz = pg.evaluate("App._wz && ({ free: App._wz.free, fuera: App._wz.fuera })")
        chk(ps == [(W, 0)], 'A: el itinerario trae el paseo del pueblo una sola vez y en el Día 1 (y ningún otro paseo)', ps)
        chk(a and len(a) == 1 and a[0].get('paseoFijo') == W and a[0]['perDay']['paseo'] == 0, 'A: el armado recibió el paseo del pueblo, sin que se hayan pedido paseos', a and [a[0].get('paseoFijo'), a[0]['perDay']])
        chk(a and W not in a[0]['exclude'] and W not in (wz.get('fuera') or []), 'A: el paseo del pueblo no quedó fuera de la búsqueda', a and [a[0]['exclude'], wz])
        chk(0 not in (wz.get('free') or []), 'A: el Día 1 (el del pueblo) no queda libre', wz)
        libres = sorted(wz.get('free') or [])
        chk(libres == [1, 2][len([1, 2]) - len(libres):], 'A: si sobran días, los libres son los últimos', libres)
        st = orden(pg, 0)
        chk(st and any(s['raiz'] == W for s in st), 'A: el Día 1 muestra el paseo', st and [s['nombre'] for s in st])
        chk(not errs, 'A: sin errores de página', errs[:3])
        pg.context.close()

    @sec('B. el día del pueblo, en pantalla')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        ids = [MINA, TORRE, MIRADOR] + DEL_PUEBLO + [W]
        setup(pg, *HALLSTATT, assign=[{'uid': f'u{i}', 'id': x, 'day': 0} for i, x in enumerate(ids)])
        st = orden(pg, 0); nombres = st and [s['nombre'] for s in st]
        chk(st and len({s['raiz'] for s in st}) == len(ids), 'B (control): el día tiene todo lo cargado', nombres)
        tramos = [i for i, s in enumerate(st) if s['raiz'] == W]
        antes = [s['nombre'] for s in st[:tramos[0]] if s['raiz'] not in DEL_PUEBLO]
        chk(tramos and not antes, 'B: el día arranca por el paseo del pueblo (antes de su primer tramo no hay nada de afuera)', nombres)
        afuera = {s['raiz']: i for i, s in enumerate(st) if s['raiz'] in (MINA, TORRE, MIRADOR)}
        chk(len(afuera) == 3 and min(afuera.values()) > tramos[-1], 'B: la mina, la torre y el mirador de arriba van después de terminar el paseo', nombres)
        chk(max(i for i, s in enumerate(st) if s['raiz'] in DEL_PUEBLO) < min(afuera.values()), 'B: los lugares del pueblo se visitan antes que los de afuera', nombres)
        chk(not any(s['mal'] for s in st), 'B: nada queda fuera de horario', [s['nombre'] for s in st if s['mal']])
        txt = pg.evaluate("(%s)(document.querySelector('#timeline'))" % T) or ''
        pos = lambda frag: txt.find(frag)
        chk(0 <= pos('Hallstatt junto al lago') < pos('Salzwelten Hallstatt'), 'B: en la pantalla, el paseo se lee antes que la mina de sal', [pos('Hallstatt junto al lago'), pos('Salzwelten Hallstatt')])
        chk(not errs, 'B: sin errores de página', errs[:3])
        pg.context.close()

    @sec('C. se saca a mano y no vuelve solo')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        setup(pg, *HALLSTATT); wz_abrir(pg, 2, ms=2000); wz_todos(pg); wz_seguir(pg); generar(pg)
        chk(paseos(pg) == [(W, 0)], 'C (control): el paseo está en el Día 1', paseos(pg))
        n0 = len(estado(pg)['assign'])
        pg.evaluate("id => App.unassignAll(id)", W); pg.wait_for_timeout(800); cerrar_ventanas(pg)
        chk(paseos(pg) == [] and len(estado(pg)['assign']) == n0 - 1, 'C: al sacarlo a mano se va el paseo y nada más', [paseos(pg), n0, len(estado(pg)['assign'])])
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
        st = orden(pg, 0)
        chk(paseos(pg) == [] and st is not None and not any(s['raiz'] == W for s in st), 'C: al recargar no vuelve solo', paseos(pg))
        chk(not errs, 'C: sin errores de página', errs[:3])
        pg.context.close()

    @sec('D. con el paseo en «Lugares a excluir»')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        setup(pg, *HALLSTATT); wz_abrir(pg, 2, ms=2000); wz_todos(pg); wz_seguir(pg)
        wz_elegir(pg, 'excl', [W])
        chk(aviso(pg) is None, 'D: con el paseo en «Lugares a excluir», el paso 3 ya no dice que va siempre', aviso(pg))
        generar(pg)
        a = pg.evaluate("App._wz && App._wz.args")
        chk(a and W in a[0]['exclude'], 'D (control): el armado recibió el paseo como excluido', a and a[0]['exclude'])
        chk(paseos(pg) == [], 'D: si la persona excluyó el paseo del pueblo, no entra', paseos(pg))
        chk(len(estado(pg)['assign']) >= 4, 'D (control): el resto del itinerario se armó', len(estado(pg)['assign']))
        chk(not errs, 'D: sin errores de página', errs[:3])
        pg.context.close()

    @sec('E. con «Paseos a pie» prendido')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        setup(pg, *HALLSTATT); wz_abrir(pg, 2, ms=2000); wz_todos(pg); wz_seguir(pg)
        pg.check('#w_paseos'); pg.wait_for_timeout(150)
        chk(aviso(pg) == AVISO, 'E: con «Paseos a pie» prendido el aviso sigue a la vista', aviso(pg))
        generar(pg)
        ps = paseos(pg)
        chk(ps.count((W, 0)) == 1 and len([x for x in ps if x[0] == W]) == 1, 'E: el paseo del pueblo está una sola vez y en el Día 1', ps)
        chk(not errs, 'E: sin errores de página', errs[:3])
        pg.context.close()

    @sec('F. Madrid no es un pueblo')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        setup(pg, 'madrid', '2027-03-10', '2027-03-11'); wz_abrir(pg, 2, ms=1500); wz_todos(pg); wz_seguir(pg)
        chk(pg.locator('.wz #wzpueblo').count() == 0, 'F: en Madrid el paso 3 no trae el aviso del pueblo')
        apagar(pg); generar(pg)
        a = pg.evaluate("App._wz && App._wz.args")
        chk(a and len(a) == 1 and 'paseoFijo' not in a[0], 'F: en Madrid el armado no recibe ningún paseo fijo', a and sorted(a[0].keys()))
        chk(paseos(pg) == [], 'F: sin pedir paseos, Madrid no trae ninguno', paseos(pg))
        chk(not errs, 'F: sin errores de página', errs[:3])
        pg.context.close()

    @sec('G. Viena y Melk')
    def _():
        pg, errs = mk(b, 1280, 800, False); todos.append(errs)
        viaje = {'trip': {'city': 'viena', 'legs': [{'id': 'L1', 'city': 'viena', 'start': '2027-03-09', 'end': '2027-03-11', 'hotel': None},
                                                  {'id': 'L2', 'city': 'melk', 'start': '2027-03-11', 'end': '2027-03-13', 'hotel': None}]},
                 # con el traslado cargado el asistente no lo pregunta (el horario es solo para la prueba)
                 'transfers': {'L1>L2': {'type': 'tren', 'depT': '10:00', 'arrT': '11:10', 'arrDate': '2027-03-11'}}}
        setup(pg, 'viena', '2027-03-09', '2027-03-11', extra=viaje); wz_abrir(pg, 2, ms=4000); wz_todos(pg); wz_seguir(pg)
        chk(aviso(pg) == AVISO.replace('En Hallstatt,', 'En Melk,'), 'G: en un viaje por Viena y Melk, el aviso nombra solo a Melk', aviso(pg))
        caja = pg.evaluate("(() => { const e = document.querySelector('.wz #wzpueblo'), r = e.getBoundingClientRect(); return [e.scrollWidth, e.clientWidth, Math.round(r.left), Math.round(r.right), document.documentElement.clientWidth]; })()")
        chk(caja[0] <= caja[1] + 1 and caja[2] >= 0 and caja[3] <= caja[4], 'H: a 1280 px el aviso entra en la pantalla', caja)
        apagar(pg); generar(pg)
        a = {x['city']: x for x in (pg.evaluate("App._wz && App._wz.args") or [])}
        chk('paseoFijo' not in a.get('viena', {'paseoFijo': 1}) and a.get('melk', {}).get('paseoFijo') == W_MELK, 'G: Viena no recibe ningún paseo fijo; Melk, el suyo', {k: v.get('paseoFijo') for k, v in a.items()})
        ps = paseos(pg)
        chk(len(ps) == 1 and ps[0][0] == W_MELK and ps[0][1] >= 2, 'G: el itinerario trae el paseo de Melk una sola vez, en un día de Melk, y ningún paseo de Viena', ps)
        chk(not errs, 'G: sin errores de página', errs[:3])
        pg.context.close()

    @sec('I. Viena y Melk, sin armar ningún día de Melk')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        viaje = {'trip': {'city': 'viena', 'legs': [{'id': 'L1', 'city': 'viena', 'start': '2027-03-09', 'end': '2027-03-11', 'hotel': None},
                                                  {'id': 'L2', 'city': 'melk', 'start': '2027-03-11', 'end': '2027-03-13', 'hotel': None}]},
                 'transfers': {'L1>L2': {'type': 'tren', 'depT': '10:00', 'arrT': '11:10', 'arrDate': '2027-03-11'}}}
        setup(pg, 'viena', '2027-03-09', '2027-03-11', extra=viaje); wz_abrir(pg, 2, ms=2000); wz_todos(pg)
        # v58.71: los días van agrupados por ciudad: los de Melk son los de la tarjeta que sigue a su título (antes, cada fila decía la ciudad)
        ks = pg.evaluate("[...document.querySelectorAll('.wzciu')].filter(h => /Melk/.test(h.innerText)).flatMap(h => [...h.nextElementSibling.querySelectorAll('.wday')]).map(w => +w.dataset.k)")
        for k in ks: pg.uncheck(f'.wday[data-k="{k}"] .w_day'); pg.wait_for_timeout(80)
        wz_seguir(pg)
        chk(len(ks) >= 2, 'I (control): el paso 2 muestra los días de Melk', ks)
        chk(pg.locator('.wz #wzpueblo').count() == 0, 'I: si no se arma ningún día de Melk, el paso 3 no dice que su paseo va siempre', aviso(pg))
        chk(not errs, 'I: sin errores de página', errs[:3])
        pg.context.close()

    @sec('J. Hallstatt, Viena y otra vez Hallstatt')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        tren = lambda sale, llega, dia: {'type': 'tren', 'depT': sale, 'arrT': llega, 'arrDate': dia}
        viaje = {'trip': {'city': 'hallstatt', 'legs': [{'id': 'L1', 'city': 'hallstatt', 'start': '2027-03-09', 'end': '2027-03-11', 'hotel': None},
                                                      {'id': 'L2', 'city': 'viena', 'start': '2027-03-11', 'end': '2027-03-13', 'hotel': None},
                                                      {'id': 'L3', 'city': 'hallstatt', 'start': '2027-03-13', 'end': '2027-03-15', 'hotel': None}]},
                 'transfers': {'L1>L2': tren('09:00', '13:00', '2027-03-11'), 'L2>L3': tren('09:00', '13:00', '2027-03-13')}}
        setup(pg, 'hallstatt', '2027-03-09', '2027-03-11', extra=viaje); wz_abrir(pg, 2, ms=5000); wz_todos(pg); wz_seguir(pg)
        chk(aviso(pg) == AVISO, 'J: el aviso nombra a Hallstatt una sola vez', aviso(pg))
        apagar(pg); generar(pg)
        fijos = [x.get('paseoFijo') for x in (pg.evaluate("App._wz && App._wz.args") or []) if x['city'] == 'hallstatt']
        # v58.66 (volver a la misma ciudad): sin alojamiento cargado, las dos estadías del pueblo se arman juntas, en una sola llamada con todos
        # sus días; antes eran dos llamadas ([W, None]). El caso de dos llamadas (alojamientos distintos) lo comprueba t84, secciones E y E2.
        chk(fijos == [W], 'J: un pueblo que aparece dos veces en el viaje se arma de una sola vez, con su paseo fijo', fijos)
        ps = [x for x in paseos(pg) if x[0] == W]
        chk(len(ps) == 1, 'J: el paseo del pueblo queda una sola vez en el viaje', ps)
        chk(not errs, 'J: sin errores de página', errs[:3])
        pg.context.close()
        # con «Paseos a pie» prendido tampoco se repite (desde la v58.66, porque las dos estadías se arman juntas)
        pg, errs = mk(b, 390); todos.append(errs)
        setup(pg, 'hallstatt', '2027-03-09', '2027-03-11', extra=viaje); wz_abrir(pg, 2, ms=5000); wz_todos(pg); wz_seguir(pg)
        pg.check('#w_paseos'); pg.wait_for_timeout(150)
        generar(pg)
        a = [x for x in (pg.evaluate("App._wz && App._wz.args") or []) if x['city'] == 'hallstatt']
        # v58.66: una sola llamada para las dos estadías (antes, dos, y la segunda traía el paseo excluido: eso lo comprueba ahora t84, sección E2, también con los paseos prendidos)
        chk(len(a) == 1 and a[0].get('paseoFijo') == W and W not in a[0]['exclude'], 'J: con «Paseos a pie» prendido, el pueblo se arma de una sola vez y su paseo va fijo (no excluido)', [(x.get('paseoFijo'), W in x['exclude']) for x in a])
        ps = [x for x in paseos(pg) if x[0] == W]
        chk(len(ps) == 1, 'J: con «Paseos a pie» prendido, el paseo del pueblo queda una sola vez en el viaje', ps)
        chk(not errs, 'J: con «Paseos a pie» prendido, sin errores de página', errs[:3])
        pg.context.close()

    chk(not any(todos), 'sin errores de página', [e for errs in todos for e in errs][:3])
    print('PAGEERR total:', sum(len(e) for e in todos))
    b.close()
