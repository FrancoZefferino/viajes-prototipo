import sys, json, re; sys.path.insert(0,'/tmp/h8')
from h import *
# Etapas 1 a 4 del catálogo · «Ver [ciudad] como destino»: las excursiones que además pasan a ser ciudad (Toledo, Segovia, Girona, Sintra, Dresde, Bratislava y las de las etapas 2 a 4)
# ofrecen abrir esa ciudad como destino propio, sin tocar el viaje que ya está armado; el id viejo de la excursión sigue andando.
OK=lambda m: print('OK  ',m)
def FAIL(m): print('FALLA',m)
def chk(c,m,x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)))
_mk=mk; ALL=[]
def mk(*a, **k):
    pg, errs = _mk(*a, **k); ALL.append(errs); return pg, errs

# excursión → (ciudad nueva, nombre en pantalla, ciudad desde la que se la ve, país de la ciudad nueva)
EXC = {'m-toledo': ('toledo', 'Toledo', 'madrid', 'España'), 'm-segovia': ('segovia', 'Segovia', 'madrid', 'España'), 'b-girona': ('girona', 'Girona', 'barcelona', 'España'),
       'li-sintra': ('sintra', 'Sintra', 'lisboa', 'Portugal'), 'be-dresde': ('dresde', 'Dresde', 'berlin', 'Alemania'), 'vi-bratislava': ('bratislava', 'Bratislava', 'viena', 'Eslovaquia'),
       'v-padua': ('padua', 'Padua', 'venecia', 'Italia'), 'li-evora': ('evora', 'Évora', 'lisboa', 'Portugal'), 'li-cascais': ('cascais', 'Cascais', 'lisboa', 'Portugal'),   # etapa 2
       'l-windsor': ('windsor', 'Windsor', 'londres', 'Reino Unido'), 'be-potsdam': ('potsdam', 'Potsdam', 'berlin', 'Alemania'), 'vi-melk': ('melk', 'Melk', 'viena', 'Austria'),   # etapa 3
       'p-kutna': ('kutnahora', 'Kutná Hora', 'praga', 'Chequia'), 'p-krumlov': ('ceskykrumlov', 'Český Krumlov', 'praga', 'Chequia')}   # etapa 4
def modal_txt(pg): return pg.evaluate("(() => { const m = document.querySelector('#modal'); return m && m.classList.contains('open') ? m.innerText.replace(/\\s+/g,' ') : '' })()")
def estable(pg, n=10):
    # la ficha de un lugar cambia sola mientras busca las fotos («Buscando…» → «No se encontraron fotos»): se espera a que el texto deje de cambiar
    ant = None
    for _ in range(n):
        t = modal_txt(pg)
        if t == ant: return t
        ant = t; pg.wait_for_timeout(500)
    return ant
def botones(pg): return pg.evaluate("[...document.querySelectorAll('button')].filter(b => b.getClientRects().length).map(b => b.innerText.replace(/\\s+/g,' ').trim())")
def trip_state(pg): return pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")

with sync_playwright() as p:
    b = browser(p)
    # ---------- A · cada excursión que también es ciudad ofrece «Ver X como destino» y abre el calendario de X, sin tocar el viaje ----------
    for exc, (cid, nombre, origen, pais) in EXC.items():
        pg, errs = mk(b, 390)
        setup(pg, city=origen, s='2027-03-01', e='2027-03-03')
        before = json.dumps(trip_state(pg)['trip'], sort_keys=True)
        pg.evaluate(f"App.open('{exc}')"); pg.wait_for_timeout(800)
        bt = [x for x in botones(pg) if 'como destino' in x]
        chk(bt == [f'Ver {nombre} como destino'], f'A · {exc}: la ficha ofrece «Ver {nombre} como destino»', bt)
        pg.evaluate(f"document.querySelector('button[onclick=\"App.destino(\\'{cid}\\')\"]').click()"); pg.wait_for_timeout(900)
        mt = modal_txt(pg)
        chk('¿Cuándo viajás?' in mt and nombre in mt and 'Confirmar fechas' in mt, f'A · {exc}: se abre el calendario de {nombre} (v58.16: «¿Cuándo viajás?» con la tarjeta de la ciudad) para armar un viaje nuevo', mt[:120])
        chk(json.dumps(trip_state(pg)['trip'], sort_keys=True) == before, f'A · {exc}: el viaje que estaba armado (en {origen}) no cambió')
        chk(not errs and not [e for e in errs if e], f'A · {exc}: sin errores de página', errs[:2])
        pg.context.close()

    # ---------- B · lo que NO es una excursión con ciudad propia no ofrece el botón ----------
    pg, errs = mk(b, 390)
    setup(pg, city='madrid', s='2027-03-01', e='2027-03-03')
    for id_, que in [('m-escorial', 'una excursión sin ciudad propia (El Escorial)'), ('m-prado', 'un museo de la ciudad (Prado)')]:
        try:
            pg.evaluate(f"App.open('{id_}')"); pg.wait_for_timeout(700)
            chk(not [x for x in botones(pg) if 'como destino' in x], f'B · {que}: no ofrece «como destino»', [x for x in botones(pg) if 'como destino' in x])
        except Exception as e:
            FAIL(f'B · {que}: no se pudo abrir ({str(e)[:80]})')
    antes = estable(pg)
    pg.evaluate("App.destino('paris-no-existe')"); pg.wait_for_timeout(300)
    chk(modal_txt(pg) == antes and '¿Cuándo viajás?' not in modal_txt(pg), 'B · un destino que no existe no cambia nada (y no rompe)', modal_txt(pg)[:100])
    chk(not errs, 'B · sin errores de página', errs[:2])
    pg.context.close()

    # ---------- C · en computadora también aparece, y el viaje nuevo a Toledo se arma de punta a punta ----------
    pg, errs = mk(b, 1280, 800, mobile=False)
    setup(pg, city='madrid', s='2027-03-01', e='2027-03-03')
    pg.evaluate("App.open('m-toledo')"); pg.wait_for_timeout(800)
    chk([x for x in botones(pg) if 'como destino' in x] == ['Ver Toledo como destino'], 'C · en computadora la ficha de Toledo (excursión) ofrece «Ver Toledo como destino»')
    pg.evaluate("App.destino('toledo')"); pg.wait_for_timeout(700)
    elegir_fechas(pg, 9, 11)
    pg.click('text=Confirmar fechas'); pg.wait_for_timeout(500)
    pg.click('text=Continuar a la planificación'); pg.wait_for_timeout(1800)   # v58.62: el botón que cierra el paso 1 se llama «Continuar a la planificación» (antes «Empezar el viaje»)
    st = trip_state(pg)
    chk(st['trip']['city'] == 'toledo' and st['trip']['days'] == 3 and st['trip']['legs'][0]['city'] == 'toledo', 'C · el viaje nuevo queda en Toledo, de 3 días', st['trip'])
    txt = pg.evaluate("document.querySelector('#pbody').innerText.replace(/\\s+/g,' ')")
    # v58.62 (dibujo de Franco del 29/12/2026): con el viaje recién creado, el título de Inicio son las ciudades («Toledo, España»; antes «Tu viaje a Toledo»)
    chk('Toledo, España' in txt and 'Paso 2 de 3' in txt, 'C · Inicio dice «Toledo, España» y sigue con el «Paso 2 de 3»', txt[:80])
    # v58.15: el Inicio con viaje ya no trae la tarjeta «Mapa · Explorá los N lugares» (los atajos se sacaron, están en la barra de abajo):
    # que la ciudad se cargó sola se comprueba ahora por los marcadores que dibuja el mapa de Toledo (mismo piso: 8 lugares)
    pg.evaluate("App.tab('map')"); pg.wait_for_timeout(2000)
    n_mk = pg.evaluate("document.querySelectorAll('.mk').length")
    chk(n_mk >= 8, 'C · el mapa del viaje dibuja los lugares propios de Toledo (la ciudad se cargó sola)', n_mk)
    chk(not errs, 'C · sin errores de página', errs[:2])
    pg.context.close()
    b.close()
