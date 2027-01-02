# tiempo-maximo: 780
# v58.59 · Caminatas 6A: reparto del cansancio (definido con Franco el 27/12/2026). Las reglas se prueban en tests/unit/reparto.test.mjs;
# acá se mira que el asistente le pase al armado lo que necesita y que lo que ve el viajero cumpla la regla.
# A. Roma, 5 días: el armado recibe qué día del viaje es cada uno (1 a 5) y las preferencias de caminata. En el resumen de días, el día 3 es el
#    que menos se camina y los demás van de más a menos, entre los días que se pueden intercambiar (ningún lugar de uno cierra el día del otro).
#    Se compara el «A pie» que se ve, con una tolerancia de 300 m: después del armado, el repaso de horarios puede mover alguna visita.
# B. Con nivel 2 de caminata, el armado recibe ese nivel (el orden sale del «A pie» de ese viajero).
# C. Roma (días 1 a 3) y Florencia (días 3 a 8; el 3 es el del traslado): Florencia recibe los números 3 a 8 y, de sus días completos,
#    el que menos se camina es el 6 del viaje (el cuarto suyo: no se cuenta desde que empieza la ciudad).
# D. Brujas, 10 días y máximos 3/2/1: se arman 6 o 7 días (hasta la v58.58, 5 llenos), los libres quedan al final y ningún día queda con una sola visita.
#    La ventana «Itinerario listo» lo dice («alcanzan 5 días: repartí las visitas en 6 para que los días queden más livianos y … quedan libres») y
#    después NO pregunta si se quiere sumar algo a los días que «terminan temprano»: quedaron livianos a propósito.
# E. Brujas (días 1 a 7) y Roma (días 7 y 8; el 7 es el del traslado): el aviso cuenta días del viaje, no jornadas (el día compartido son dos
#    jornadas y un solo día): decía «34 visitas en 8 días… repartí las visitas en los 9» (revisión del 28/12/2026).
# F. (v58.74) París, 8 días, con los paseos como vienen y el nivel de caminata 8: el viaje que mandó Franco, donde la Torre Eiffel quedaba en el sexto
#    día. Ahora va el 1 o el 2, y el Louvre, en los tres primeros. En A y en C se mira lo mismo con el Coliseo, los Museos Vaticanos y Santa María del
#    Fiore (en Florencia se cuenta desde su primer día, no desde el del viaje), y en C, además, que el Coliseo no quede en el día en que se deja Roma.
#    Por eso, en A, B y C el cansancio solo decide entre los días que se pueden intercambiar sin atrasar lo más importante.
# G. (v58.74) Roma, 5 días, empezando todos los días a las 10:00 y con una entrada para el Coliseo de una fecha de afuera del viaje: el armado sabe que las
#    10:00 son las de todos los días (si no, ninguno se ordenaba) y que el Coliseo no se visita, así que el monumento que le sigue va el día 1 o el 2.
# En todas: sin errores de página.
import sys, json, re, datetime; sys.path.insert(0, '/tmp/h8')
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

TOL = 0.3
def dias_en_pantalla(pg):
    """Cada día con visitas: su número de jornada, la fecha, el «A pie» que muestra el resumen y qué días de la semana y meses cierran sus lugares."""
    pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); pg.evaluate("App.view('all')"); pg.wait_for_timeout(700)
    return pg.evaluate("""(() => {
      const km = {};
      for (const e of document.querySelectorAll('.sumday')) {
        const d = +((e.getAttribute('onclick') || '').match(/App\\.view\\((\\d+)\\)/) || [])[1], w = e.querySelector('.sumwalk');
        const m = w && w.innerText.replace(/\\u00a0/g, ' ').match(/≈ (\\d+),(\\d) km/);
        if (m) km[d] = +(m[1] + '.' + m[2]);
      }
      return App._plans.filter(p => p.order.length).map(p => ({ d: p.d, km: km[p.d], n: p.order.length, ids: [...new Set(p.sim.steps.map(s => s.it.parent || s.id))],
        cierra: [...new Set(p.sim.steps.flatMap(s => s.it.closed || []))], meses: p.sim.steps.map(s => s.it.months || null).filter(Boolean) }));
    })()""")
def tocados(vistas):
    """v58.72: los días (número de día del viaje) a los que el repaso de horarios les cambió una visita después de ordenarlos («Cambié «A» por «B» el Día 4…»,
    «Pasé «A» del Día 1 al Día 4…», «Saqué 3 visitas…: «A» (Día 4)…»). El armado los ordenó con otra visita: su «A pie» ya no dice cómo los ordenó. Con los paseos a
    pie puestos desde el vamos pasa más seguido (un paseo es largo); medido en 12 ciudades el 01/01/2027, en 1 de cada 24 viajes de ritmo equilibrado."""
    txt = re.sub(r'«[^»]*»', '«»', ' '.join(v[1] for v in vistas)); dias = set()   # (los nombres pueden tener puntos: «St. Stephen»)
    for frase in re.findall(r'(?:Cambié|Pasé|Saqué) (?:«»|\d+ visitas)[^.]*\.', txt):
        dias |= set(range(1, 32)) if re.search(r'y \d+ más', frase) else {int(n) for n in re.findall(r'Día (\d+)', frase)}   # («y 2 más»: no dice cuáles)
    return dias
# v58.74: los tres primeros monumentos y museos de cada ciudad, en el orden del catálogo: el número uno es el primero de ellos que el viaje visita
TOP = {'roma': (['r-coliseo', 'r-foro', 'r-panteon'], ['r-vaticanos', 'r-borghese', 'r-capitolinos']),
       'florencia': (['wd-Q191739', 'wd-Q271928', 'wd-Q51177'], ['wd-Q51252', 'wd-Q29286', 'wd-Q10855544']),
       'paris': (['eiffel', 'arco', 'notredame'], ['louvre', 'orsay', 'orangerie'])}
def numeros_uno(dias, city):
    van = {i for x in dias for i in x['ids']}
    return [next((i for i in lista if i in van), None) for lista in TOP[city]]
def dia_de(dias, i, primera=0):
    """En qué día de la ciudad quedó un lugar (1 = el primero; 0 = no está). primera: la jornada en la que empieza la ciudad."""
    return next((x['d'] - primera + 1 for x in dias if i in x['ids']), 0)
def atrasos(dias, city, primera=0):
    """Cuánto se atrasa lo más importante que lleva un día si va en la jornada d: el monumento tiene los 2 primeros días de la ciudad y el museo, los 3 primeros (y el
    monumento va primero: un día suyo de atraso pesa más que todos los del museo)."""
    uno = numeros_uno(dias, city)
    return lambda x, d: sum(p * max(0, d - primera + 1 - h) for i, h, p in zip(uno, (2, 3), (1000, 1)) if i and i in x['ids'])
def rompen(dias, fechas, nums, fuera=(), atraso=lambda x, d: 0):
    """Los pares de días intercambiables que rompen la regla (con tolerancia), cuántos pares hay, cuántos se miraron y en cuántos de esos decide el cansancio
    (en los demás, cambiarlos atrasaría lo más importante). fuera: los días que el repaso tocó."""
    wd = lambda iso: (datetime.date.fromisoformat(iso).weekday() + 1) % 7      # como getDay(): 0 = domingo
    mes = lambda iso: datetime.date.fromisoformat(iso).month
    puede = lambda a, b: wd(fechas[b['d']]) not in a['cierra'] and all(mes(fechas[b['d']]) in m for m in a['meses'])
    valle = lambda x: nums[x['d']] % 3 == 0
    mal, pares, comparados, deciden = [], 0, 0, 0
    for i, a in enumerate(dias):
        for b in dias[i + 1:]:
            if a['km'] is None or b['km'] is None or not (puede(a, b) and puede(b, a)): continue
            pares += 1
            if nums[a['d']] in fuera or nums[b['d']] in fuera: continue
            comparados += 1
            asi, cambiados = atraso(a, a['d']) + atraso(b, b['d']), atraso(a, b['d']) + atraso(b, a['d'])
            if cambiados < asi: mal.append((a['d'] + 1, b['d'] + 1, 'lo más importante podía ir antes'))
            if cambiados != asi: continue
            deciden += 1
            if valle(a) and not valle(b) and a['km'] > b['km'] + TOL: mal.append((a['d'] + 1, b['d'] + 1, a['km'], b['km']))
            if not valle(a) and valle(b) and b['km'] > a['km'] + TOL: mal.append((a['d'] + 1, b['d'] + 1, a['km'], b['km']))
            if not valle(a) and not valle(b) and a['km'] < b['km'] - TOL: mal.append((a['d'] + 1, b['d'] + 1, a['km'], b['km']))
            if valle(a) and valle(b) and b['km'] > a['km'] + TOL: mal.append((a['d'] + 1, b['d'] + 1, a['km'], b['km']))
    return mal, pares, comparados, deciden
def comparar(nueva, fechas, nums, valle, minimo, city, desde=0, primera=0, ms=6000):
    """Arma el viaje y compara sus días. Si el repaso tocó el día que menos se camina, o quedaron menos de `minimo` pares para comparar, se arma otra vez sin paseos a
    pie (como hasta la v58.71), donde el repaso casi nunca cambia nada: la regla se mira siempre con algo para comparar. desde: la primera jornada que se mira; primera: aquella en la que
    empieza la ciudad (v58.74). Devuelve también todos los días de la ciudad y los que tocó el repaso."""
    for paseos in (None, False):
        pg = nueva(); fuera = tocados(armar(pg, ms=ms, paseos=paseos)); todas = [x for x in dias_en_pantalla(pg) if x['d'] >= primera]; dias = [x for x in todas if x['d'] >= desde]
        mal, pares, comparados, deciden = rompen(dias, fechas, nums, fuera, atrasos(todas, city, primera))
        print(f"   {'con los paseos como vienen' if paseos is None else 'sin paseos'}: días que tocó el repaso: {sorted(fuera) or 'ninguno'}; pares: {pares}, comparados: {comparados}; decide el cansancio en {deciden}")
        if paseos is False or (valle not in fuera and comparados >= minimo and deciden): return pg, dias, mal, pares, comparados, deciden, todas
        pg.context.close()
def fechas_de(inicio, n): return [(datetime.date.fromisoformat(inicio) + datetime.timedelta(days=i)).isoformat() for i in range(n)]
def armar(pg, limites=None, ms=6000, antes=False, paseos=None, desde=None):
    """Arma todos los días y cierra, una por una, las ventanas que aparecen al terminar (avisos, días que superan la caminata, días que terminan
    temprano…) dejando todo como está. Devuelve lo que decía cada una, en orden: [título, texto]."""
    wz_abrir(pg, 2, ms=ms); wz_todos(pg)
    if antes: wz_general(pg, desde='09:30', maxima=False)
    if desde: wz_general(pg, desde=desde)
    wz_seguir(pg)
    if antes or paseos is False: pg.set_checked('#w_paseos', False); pg.wait_for_timeout(150)
    if limites: wz_limites(pg, limites)
    wz_generar(pg)
    pg.wait_for_timeout(600)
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

with sync_playwright() as p:
    b = browser(p)
    todos = []

    @sec('A. Roma, 5 días')
    def _():
        def nueva():
            pg, errs = mk(b, 390); todos.append(errs); setup(pg, 'roma', '2027-03-03', '2027-03-07'); return pg
        pg, dias, mal, pares, comparados, deciden, _todas = comparar(nueva, fechas_de('2027-03-03', 5), [1, 2, 3, 4, 5], 3, 3, 'roma')
        a = pg.evaluate("App._wz && App._wz.args")
        chk(a and len(a) == 1 and a[0].get('nums') == [1, 2, 3, 4, 5], 'A: el armado recibe qué día del viaje es cada uno (1 a 5)', a and [x.get('nums') for x in a])
        chk(a and (a[0].get('profile') or {}).get('fitness') == 6 and 'priority' in (a[0].get('profile') or {}), 'A: el armado recibe el nivel de caminata y la movilidad del viajero', a and a[0].get('profile'))
        chk(len(dias) == 5 and all(x['km'] is not None for x in dias), 'A (control): los cinco días tienen visitas y muestran su «A pie»', dias)
        kms = [x['km'] for x in dias if x['km'] is not None]
        chk(len(kms) > 1 and max(kms) - min(kms) >= 0.5, 'A (control): no todos los días caminan lo mismo', kms)
        chk(pares >= 4 and comparados >= 3 and deciden >= 1, 'A (control): hay días intercambiables para comparar', (pares, comparados, deciden))
        chk(not mal, 'A: en el resumen de días, el día 3 es el que menos se camina y los demás van de más a menos (sin atrasar lo más importante)', (mal, kms))
        uno = numeros_uno(dias, 'roma'); d = [dia_de(dias, i) for i in uno]
        chk(uno == ['r-coliseo', 'r-vaticanos'] and 1 <= d[0] <= 2 and 1 <= d[1] <= 3, f'A (v58.74): el Coliseo va el día 1 o el 2 y los Museos Vaticanos, en los tres primeros (quedaron en el {d[0]} y el {d[1]})', (uno, [x['ids'] for x in dias]))
        pg.context.close()

    @sec('B. nivel 2 de caminata')
    def _():
        def nueva():
            pg, errs = mk(b, 390); todos.append(errs); setup(pg, 'roma', '2027-03-03', '2027-03-07', extra={'prefs': {'fitness': 2, 'priority': 'equilibrado', 'pace': 'normal'}}); return pg
        pg, dias, mal, pares, comparados, deciden, _todas = comparar(nueva, fechas_de('2027-03-03', 5), [1, 2, 3, 4, 5], 3, 3, 'roma')
        a = pg.evaluate("App._wz && App._wz.args")
        chk(a and (a[0].get('profile') or {}).get('fitness') == 2, 'B: con nivel 2 de caminata, el armado recibe ese nivel', a and a[0].get('profile'))
        chk(pares >= 4 and comparados >= 3 and deciden >= 1, 'B (control): hay días intercambiables para comparar', (pares, comparados, deciden))
        chk(not mal, 'B: el resumen de días cumple la regla con el «A pie» de ese nivel', (mal, [x['km'] for x in dias]))
        pg.context.close()

    @sec('C. Roma y Florencia')
    def _():
        # Roma del 6 al 8 y Florencia del 8 al 13: el 8 es el día del traslado (lo comparten las dos; es el día 3 del viaje).
        # Los días completos de Florencia caen de martes a sábado: con lunes o domingo en el medio, los cierres no dejaban ningún par de días
        # intercambiable y la comprobación no decía nada (revisión del 28/12/2026). Son cinco desde la v58.74: con tres, el monumento y el museo
        # número uno ya ocupaban los dos primeros y no quedaba ninguno donde decidiera el cansancio.
        viaje = {'trip': {'city': 'roma', 'legs': [{'id': 'L1', 'city': 'roma', 'start': '2027-03-06', 'end': '2027-03-08', 'hotel': None},
                                                 {'id': 'L2', 'city': 'florencia', 'start': '2027-03-08', 'end': '2027-03-13', 'hotel': None}]},
                 'transfers': {'L1>L2': {'type': 'tren', 'depT': '14:00', 'arrT': '16:30', 'arrDate': '2027-03-08'}}}
        def nueva():
            pg, errs = mk(b, 390); todos.append(errs); setup(pg, 'roma', '2027-03-06', '2027-03-08', extra=viaje); return pg
        # las jornadas, en orden: Roma 6, 7 y 8 de marzo; Florencia del 8 al 13. El día del traslado no se mueve (arranca más tarde o termina antes).
        fechas = fechas_de('2027-03-06', 3) + fechas_de('2027-03-08', 6); nums = [1, 2, 3, 3, 4, 5, 6, 7, 8]
        pg, flo, mal, pares, comparados, deciden, florencia = comparar(nueva, fechas, nums, 6, 3, 'florencia', desde=4, primera=3, ms=9000)
        a = pg.evaluate("App._wz && App._wz.args")
        porc = {x.get('city'): x.get('nums') for x in (a or [])}
        chk(porc.get('roma') == [1, 2, 3] and porc.get('florencia') == [3, 4, 5, 6, 7, 8], 'C: se cuenta sobre el viaje entero: Roma recibe los días 1 a 3 y Florencia, del 3 al 8', porc)
        chk(len(flo) == 5, 'C (control): Florencia tiene visitas en sus cinco días completos', [(x['d'], x['n']) for x in flo])
        chk(pares >= 4 and comparados >= 3 and deciden >= 1, 'C (control): hay días intercambiables para comparar', (pares, comparados, deciden))
        chk(not mal, 'C: en Florencia, de sus días completos (4 a 8 del viaje) el que menos se camina es el 6 (sin atrasar lo más importante)', (mal, [(nums[x['d']], x['km']) for x in flo], pares))
        uno = numeros_uno(florencia, 'florencia'); d = [dia_de(florencia, i, 3) for i in uno]
        chk(1 <= d[0] <= 2 and 1 <= d[1] <= 3, f'C (v58.74): en Florencia, su monumento número uno va en sus 2 primeros días y su museo número uno, en los 3 primeros (quedaron en su día {d[0]} y {d[1]})', (uno, [x['ids'] for x in florencia]))
        # Roma se deja el día 3 a las 14:00: ese día no se mueve, así que lo más importante no tiene que quedar ahí
        roma = [x for x in dias_en_pantalla(pg) if x['d'] <= 2]; d = dia_de(roma, 'r-coliseo')
        chk(1 <= d <= 2, f'C (v58.74): en Roma, que se deja el día 3 a las 14:00, el Coliseo va el 1 o el 2 (quedó en el {d})', [(x['d'] + 1, x['ids']) for x in roma])
        pg.context.close()

    @sec('D. Brujas, 10 días')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        setup(pg, 'brujas', '2027-03-03', '2027-03-12'); vistas = armar(pg, {'monumento': 3, 'museo': 2, 'parque': 1}, ms=9000)
        libres = pg.evaluate("App._wz && App._wz.free") or []
        rp = pg.evaluate("App._wz && App._wz.reparto") or []
        dias = dias_en_pantalla(pg); usados = [x['d'] for x in dias]
        chk(3 <= len(libres) <= 4, f'D: sobran días y se reparte sin exagerar: se arman {10 - len(libres)} días y quedan {len(libres)} libres (hasta la v58.58: 5 y 5)', libres)
        chk(libres == list(range(10 - len(libres), 10)), 'D: los días libres quedan al final', libres)
        chk(usados == list(range(10 - len(libres))), 'D: los días armados son los primeros, sin huecos', usados)
        chk(all(x['n'] >= 2 for x in dias), 'D: ningún día queda con una sola visita', [x['n'] for x in dias])
        chk(len(rp) == 1 and rp[0]['usados'] == len(usados) and rp[0]['necesarios'] < rp[0]['usados'], 'D: el asistente sabe en cuántos días se repartió y cuántos hacían falta', rp)
        listo = next((v for v in vistas if v[0] == 'Itinerario listo'), None)
        esperado = f"Con tus preferencias alcanzan {rp[0]['necesarios']} días: repartí las visitas en {rp[0]['usados']} para que los días queden más livianos y los del Día {len(usados) + 1} al Día 10 quedan libres." if rp else '(sin reparto)'
        chk(listo is not None and esperado in listo[1], 'D: «Itinerario listo» dice cuántos días alcanzaban, en cuántos se repartió y cuáles quedan libres', (esperado, vistas))
        chk(not any('temprano' in v[0].lower() or 'temprano' in v[1].lower() for v in vistas), 'D: después no pregunta por los días que «terminan temprano»: quedaron livianos a propósito', [v[0] for v in vistas])
        fines = pg.evaluate("App._plans.filter(p => p.order.length).map(p => p.sim.end)")
        chk(any(f < 14 * 60 for f in fines), 'D (control): algún día repartido termina antes de las 14:00 (hasta la v58.58 eso disparaba la pregunta)', fines)
        pg.context.close()

    @sec('E. Brujas y Roma: el aviso cuenta días, no jornadas')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        viaje = {'trip': {'city': 'brujas', 'legs': [{'id': 'L1', 'city': 'brujas', 'start': '2027-03-03', 'end': '2027-03-09', 'hotel': None},
                                                   {'id': 'L2', 'city': 'roma', 'start': '2027-03-09', 'end': '2027-03-10', 'hotel': None}]},
                 'transfers': {'L1>L2': {'type': 'tren', 'depT': '18:00', 'arrT': '20:00', 'arrDate': '2027-03-09'}}}
        setup(pg, 'brujas', '2027-03-03', '2027-03-09', extra=viaje)
        # v58.72: acá se mira cómo se cuentan los días en el aviso, y para eso tiene que haber reparto: se arma como hasta la v58.71 (desde las 09:30, sin límite y sin
        # paseos). Con lo que viene puesto ahora también se reparte (sección D), pero en este viaje justo queda en el borde: en 6 días o en ninguno de más, según la máquina.
        vistas = armar(pg, {'monumento': 3, 'museo': 2, 'parque': 1}, ms=9000, antes=True)
        rp = pg.evaluate("App._wz && App._wz.reparto") or []
        libres = pg.evaluate("App._wz && App._wz.free") or []
        chk(len(rp) >= 1 and all(x['usados'] > x['necesarios'] for x in rp), 'E (control): en Brujas sobran días y se reparte', rp)
        # las jornadas, en orden: Brujas del 3 al 9 de marzo (7) y Roma el 9 y el 10 (2). Son 9 jornadas y 8 días.
        dia = [1, 2, 3, 4, 5, 6, 7, 7, 8]
        usados = len({dia[k] for k in range(9) if k not in libres}); de_mas = sum(x['usados'] - x['necesarios'] for x in rp)
        listo = next((v[1] for v in vistas if v[0] == 'Itinerario listo'), '')
        m1 = re.search(r'(\d+) visitas en (\d+) días', listo); m2 = re.search(r'alcanzan (\d+) días?: repartí las visitas en (?:los )?(\d+) ', listo)
        chk(bool(m1) and int(m1.group(2)) == 8, 'E (control): el aviso dice que el viaje tiene 8 días', listo[:200])
        chk(bool(m2) and int(m2.group(2)) == usados and int(m2.group(1)) == usados - de_mas, f'E: «alcanzan {usados - de_mas} días: repartí las visitas en {usados}»: días del viaje, no jornadas', listo[:260])
        chk(bool(m1) and bool(m2) and int(m2.group(2)) <= int(m1.group(2)), 'E: nunca dice que repartió en más días de los que tiene el viaje', listo[:260])
        pg.context.close()

    @sec('F. París, 8 días: lo más importante primero')
    def _():
        # el viaje de Franco: 8 días, hotel en Saint-Germain, nivel de caminata 8 y los paseos a pie como vienen. Lo que se mira es lo que se ve en cada día después de todo:
        # del armado, del repaso de horarios y de las ventanas del final. Empieza un miércoles: si los dos primeros días fueran lunes y martes, un museo que cierra el lunes
        # y otro que cierra el martes en el día de la Torre la mandarían al tercero, y estaría bien.
        hotel = {'name': 'Mi hotel', 'label': 'Mi hotel', 'lat': 48.859, 'lng': 2.3283}
        pg, errs = mk(b, 390); todos.append(errs)
        setup(pg, 'paris', '2027-03-10', '2027-03-17', hotel=hotel, extra={'prefs': {'fitness': 8, 'priority': 'equilibrado', 'pace': 'normal'}}); armar(pg, ms=9000)
        dias = dias_en_pantalla(pg); d = [dia_de(dias, i) for i in ('eiffel', 'louvre')]
        chk(len(dias) == 8, 'F (control): los ocho días tienen visitas', [x['n'] for x in dias])
        chk(1 <= d[0] <= 2, f'F: la Torre Eiffel va el día 1 o el 2 (quedó en el {d[0]}; hasta la v58.73, en el 6)', [(x['d'] + 1, x['ids'], x['km']) for x in dias])
        chk(1 <= d[1] <= 3, f'F: el Louvre va en los tres primeros días (quedó en el {d[1]})', [(x['d'] + 1, x['ids'], x['km']) for x in dias])
        pg.evaluate("App.view(%d)" % max(0, d[0] - 1)); pg.wait_for_timeout(500)
        chk('Torre Eiffel' in pg.evaluate("document.querySelector('#timeline').innerText"), f'F: y se ve en el Día {d[0]} de «Mi viaje»')
        pg.context.close()

    @sec('G. Roma desde las 10:00, con una entrada para otra fecha')
    def _():
        pg, errs = mk(b, 390); todos.append(errs)
        entrada = {'id': 'T1', 'placeId': 'r-coliseo', 'date': '2027-03-20', 'time': '10:00', 'provider': 'Tiqets', 'qty': 2, 'price': 30, 'cur': '€', 'code': 'ABC', 'holder': 'Franco'}
        setup(pg, 'roma', '2027-03-03', '2027-03-07', tickets=[entrada]); armar(pg, desde='10:00')
        a = (pg.evaluate("App._wz && App._wz.args") or [{}])[0]; slots = a.get('slots') or []
        chk(len(slots) == 5 and all(x['from'] == 600 and x.get('desdeGeneral') is True for x in slots), 'G: el armado sabe que las 10:00 son la hora de empezar de todos los días', slots)
        chk('r-coliseo' in (a.get('exclude') or []) and 'r-coliseo' not in (a.get('yaVisita') or []), 'G: una entrada para una fecha de afuera del viaje no cuenta como algo que el viaje visita', (a.get('exclude'), a.get('yaVisita')))
        dias = dias_en_pantalla(pg); uno = numeros_uno(dias, 'roma'); d = [dia_de(dias, i) for i in uno]
        chk(len(dias) == 5 and uno[0] in ('r-foro', 'r-panteon') and uno[1] == 'r-vaticanos', 'G (control): sin el Coliseo, el monumento número uno del viaje es el que le sigue', (uno, [x['ids'] for x in dias]))
        chk(1 <= d[0] <= 2 and 1 <= d[1] <= 3, f'G: empezando a las 10:00, el monumento número uno va el día 1 o el 2 y los Museos Vaticanos, en los tres primeros (quedaron en el {d[0]} y el {d[1]})', (uno, [x['ids'] for x in dias]))
        pg.context.close()

    chk(not any(todos), 'sin errores de página', [e for errs in todos for e in errs][:3])
    print('PAGEERR total:', sum(len(e) for e in todos))
    b.close()
