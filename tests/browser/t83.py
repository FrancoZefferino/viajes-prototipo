# tiempo-maximo: 600
# v58.65 · El día que arma el asistente no termina después de su límite: el del traslado (día de salida) o la «Hora máxima» elegida
# (OK de Franco para el motor, 30/12/2026: primero el traslado y después, «Si corregí», también la «Hora máxima»).
# En la v58.64, medido en 117 armados, el día de salida terminaba después del límite en 7 (hasta 18 min); en los 7, por la vuelta al
# alojamiento: el armado mira que cada lugar quepa por separado, no el recorrido completo. Ahora el repaso final del asistente (repairDays,
# lib/dayfit.js) lo corrige: pasa una visita a otro día, la cambia por otra parecida o, si es opcional, la saca; y lo dice en «Itinerario listo».
# A. Los seis armados en los que se midió el problema (Roma, Londres, Barcelona, Madrid, París y Roma con el hotel lejos; tren, límite de
#    11:30 a 13:00): el día de salida ya no se pasa, no queda vacío y, cuando hubo que tocar algo, el aviso dice qué y por qué.
# B. Un día de salida que ya entraba (Roma, límite 16:00) queda como estaba: sin aviso de traslado.
# C. La «Hora máxima» que elige la persona en el asistente: en Roma con máxima 13:00 el Día 2 terminaba 13:11; ahora los tres días entran.
#    (Si en otra máquina el armado ya deja los tres días dentro de la hora, no hay nada que avisar: el aviso se comprueba solo si lo hubo.)
# El planificador trabaja contra el reloj: no se compara el itinerario exacto, sino que ningún día de salida pase de su límite.
# Para correr una sola sección mientras se trabaja: T83_SOLO=A python3 tests/browser/t83.py
# En todas: sin errores de página.
import sys, json, re, os; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:700]))
SOLO = os.environ.get('T83_SOLO', '')
def sec(nombre):
    def deco(fn):
        if SOLO and nombre[0] not in SOLO: return
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:240])
    return deco

HV = {'lat': 45.4408, 'lng': 12.3155, 'label': 'Hotel Venecia'}
def leg(i, c, a, b, h=None): return {'id': i, 'city': c, 'start': a, 'end': b, 'hotel': h}
def hhmm(m): return f'{m // 60:02d}:{m % 60:02d}'
def mins(s): return int(s[:2]) * 60 + int(s[3:])
def S(pg): return pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")
# la ciudad tres días (19 al 21 de enero) y después Venecia; el tren sale 1 h después del límite, el último día de la ciudad (jornada 2)
def viaje(pg, city, hotel, limite):
    legs = [leg('L1', city, '2027-01-19', '2027-01-21', hotel), leg('L2', 'venecia', '2027-01-22', '2027-01-24', HV)]
    setup(pg, city, extra={'trip': {'city': city, 'legs': legs}, 'transfers': {'L1>L2': {'type': 'tren', 'depT': hhmm(limite + 60), 'arrT': '23:00', 'arrDate': '2027-01-21'}}})
def armar(pg, maxima=None):
    """Arma con el asistente y devuelve lo que dijeron las ventanas del final (la de «Itinerario listo» trae los avisos del repaso).
    maxima: la «Hora máxima» del horario general (paso 2), si se pide."""
    wz_abrir(pg, 2, ms=4500)
    if maxima: wz_general(pg, maxima=maxima)
    wz_seguir(pg); wz_lanzar(pg); pg.wait_for_timeout(600)
    pg.wait_for_selector('#thinking', state='detached', timeout=120000); pg.wait_for_timeout(800)
    dicho = []
    for _ in range(4):
        if pg.evaluate("document.querySelector('#dlgback').classList.contains('open')"):
            dicho.append(pg.evaluate("document.querySelector('#dlgback').innerText.replace(/\\s+/g, ' ').trim()"))
            pg.click('#dlgNo' if pg.locator('#dlgNo').count() else '#dlgYes'); pg.wait_for_timeout(500)
    pg.wait_for_timeout(1500)
    return dicho
def dia_de_salida(pg, d=2):
    """Abre una jornada (por defecto la 2, el día de salida) y devuelve lo que se ve: avisos, fin previsto y la hora de salida de cada visita."""
    pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); pg.evaluate(f"App.openDay({d})"); pg.wait_for_timeout(700)
    avisos = pg.evaluate("[...document.querySelectorAll('.flag.warn')].map(x => x.innerText.replace(/\\s+/g, ' ').trim())")
    fin = pg.evaluate("(() => { const b = [...document.querySelectorAll('.statcard .scgrid > div')].find(x => /Fin previsto/.test(x.innerText)); const m = b && b.innerText.match(/(\\d\\d:\\d\\d)/); return m ? m[1] : null; })()")
    # (v58.72: los paseos a pie vienen puestos según los intereses. Un paseo dice «Fin 12:20» donde una visita dice «Salida 12:20», y si tiene visitas en el medio se hace
    # por tramos, cada uno con su hora: por eso se cuentan las paradas del recorrido y no los lugares asignados)
    salidas = [x for x in pg.eval_on_selector_all('.stop .when', 'els => els.map(e => (e.innerText.match(/(?:Salida|Fin) (\\d\\d:\\d\\d)/) || [])[1] || null)') if x]
    return avisos, fin, salidas, pg.evaluate(f"App._plans[{d}].sim.steps.length")

# (ciudad, hotel, límite): los armados en los que la v58.64 dejó el día de salida pasado, y por cuántos minutos (medido el 30/12/2026)
CASOS = [
    ('roma', {'lat': 41.9028, 'lng': 12.4964, 'label': 'Hotel Roma'}, 13 * 60, 11),
    ('londres', {'lat': 51.5074, 'lng': -0.1278, 'label': 'Hotel Londres'}, 13 * 60, 18),
    ('barcelona', {'lat': 41.3874, 'lng': 2.1686, 'label': 'Hotel Barcelona'}, 12 * 60, 11),
    ('madrid', {'lat': 40.4168, 'lng': -3.7038, 'label': 'Hotel Madrid'}, 11 * 60 + 30, 7),
    ('paris', {'lat': 48.8606, 'lng': 2.3376, 'label': 'Hotel París'}, 12 * 60 + 30, 2),
    ('roma', {'lat': 41.9070, 'lng': 12.4600, 'label': 'Hotel Prati'}, 12 * 60, 1),
]
RE_NOTA = r'(Pasé «[^»]+» del Día 3 al Día \d para que el Día 3 termine antes de tu traslado\.|Cambié «[^»]+» por «[^»]+» el Día 3 para que termine antes de tu traslado\.|Saqué «[^»]+» del Día 3 para que termine antes de tu traslado: no había otro día ni otro lugar parecido\.)'
RE_NOTA_MAX = r'(Pasé «[^»]+» del Día \d al Día \d para que el Día \d termine a la hora que elegiste\.|Cambié «[^»]+» por «[^»]+» el Día \d para que termine a la hora que elegiste\.|Saqué «[^»]+» del Día \d para que termine a la hora que elegiste: no había otro día ni otro lugar parecido\.)'

todos = []
with sync_playwright() as p:
    b = browser(p)

    @sec('A · Los armados en los que el día de salida se pasaba: ya no se pasa')
    def _():
        con_nota = 0
        for city, hotel, limite, eran in CASOS:
            tag = f"A: {city} ({hotel['label']}), límite {hhmm(limite)}"
            pg, errs = mk(b, 390, 844); todos.append(errs)
            viaje(pg, city, hotel, limite)
            dicho = armar(pg)
            s = S(pg); en_dia = [a['id'] for a in s['assign'] if a['day'] == 2]
            avisos, fin, salidas, paradas_n = dia_de_salida(pg)
            pasado = [t for t in avisos if 'antes de tu traslado' in t]
            print(f'   {tag}: visitas {len(en_dia)}, fin previsto {fin}, última salida {salidas[-1] if salidas else None}; en la v58.64 se pasaba {eran} min')
            chk(not pasado, f'{tag}: el día de salida no avisa que termina después del límite', pasado)
            chk(fin is not None and mins(fin) <= limite, f'{tag}: el fin previsto ({fin}) no pasa de las {hhmm(limite)}, con la vuelta al alojamiento incluida', fin)
            chk(len(salidas) == paradas_n >= len(en_dia) and all(mins(x) <= limite for x in salidas), f'{tag}: ninguna visita termina después del límite', salidas)
            chk(len(en_dia) >= 1, f'{tag}: el día de salida no quedó vacío', en_dia)
            notas = [m for d in dicho for m in re.findall(RE_NOTA, d)]
            if notas:
                con_nota += 1
                chk(any('Itinerario listo' in d and notas[0] in d for d in dicho), f'{tag}: lo que se tocó se dice en «Itinerario listo»: {notas[0]}', dicho)
                # lo que el aviso dice que se pasó a otro día o se sacó ya no figura en el día de salida
                fuera = [re.search(r'^(?:Pasé|Saqué|Cambié) «([^»]+)»', n).group(1) for n in notas]
                paradas = pg.evaluate("[...document.querySelectorAll('.stop')].map(x => x.innerText.replace(/\\s+/g, ' ').trim())")
                chk(not any(any(f in t for t in paradas) for f in fuera), f'{tag}: {fuera} ya no está entre las paradas del día de salida', paradas)
            else:
                chk(not any('antes de tu traslado' in d for d in dicho), f'{tag}: no hubo que tocar nada y no se avisa nada del traslado', dicho)
            chk(not errs, f'{tag}: sin errores de página', errs[:3])
            pg.context.close()
        # en la v58.64 los seis se pasaban; con el arreglo, al menos en alguno tuvo que tocarse algo y decirlo (el armado va contra el reloj: no se exige en todos)
        chk(con_nota >= 1, f'A: en al menos uno de los seis armados el repaso tuvo que tocar el día de salida y lo dijo ({con_nota} de {len(CASOS)})', con_nota)

    @sec('B · Un día de salida que ya entraba queda como estaba')
    def _():
        pg, errs = mk(b, 390, 844); todos.append(errs)
        limite = 16 * 60
        viaje(pg, 'roma', CASOS[0][1], limite)
        dicho = armar(pg)
        s = S(pg); en_dia = [a['id'] for a in s['assign'] if a['day'] == 2]
        avisos, fin, salidas, _n = dia_de_salida(pg)
        chk(not [t for t in avisos if 'antes de tu traslado' in t] and fin is not None and mins(fin) <= limite, f'B: Roma, límite 16:00: el día de salida termina {fin}, dentro del límite', [avisos, fin])
        chk(len(en_dia) >= 3, f'B: y tiene sus visitas ({len(en_dia)})', en_dia)
        chk(not any('antes de tu traslado' in d for d in dicho), 'B: «Itinerario listo» no dice nada del traslado: no hubo que tocar nada', dicho)
        chk(not errs, 'B: sin errores de página', errs[:3])
        pg.context.close()

    @sec('C · La «Hora máxima» elegida en el asistente: ningún día termina después')
    def _():
        pg, errs = mk(b, 390, 844); todos.append(errs)
        limite = 13 * 60
        setup(pg, 'roma', s='2027-01-19', e='2027-01-21', hotel=CASOS[0][1])
        dicho = armar(pg, maxima='13:00')
        s = S(pg)
        for d in range(3):
            en_dia = [a['id'] for a in s['assign'] if a['day'] == d]
            avisos, fin, salidas, paradas_n = dia_de_salida(pg, d)
            pasado = [t for t in avisos if 'Elegiste terminar a las' in t]
            print(f'   C: Día {d + 1}: visitas {len(en_dia)}, fin previsto {fin}')
            chk(not pasado, f'C: Día {d + 1}: no avisa que termina después de la hora elegida', pasado)
            chk(fin is not None and mins(fin) <= limite, f'C: Día {d + 1}: el fin previsto ({fin}) no pasa de las 13:00, con la vuelta al alojamiento incluida', fin)
            chk(len(en_dia) >= 1 and len(salidas) == paradas_n >= len(en_dia) and all(mins(x) <= limite for x in salidas), f'C: Día {d + 1}: tiene visitas y ninguna termina después de las 13:00', salidas)
            chk(pg.evaluate("[...document.querySelectorAll('.flag.free')].some(x => /Elegiste terminar a las 13:00/.test(x.innerText))"), f'C: Día {d + 1}: sigue diciendo «Elegiste terminar a las 13:00» (el límite queda guardado)', avisos)
        notas = [m for x in dicho for m in re.findall(RE_NOTA_MAX, x)]
        # el planificador trabaja contra el reloj: en esta máquina el Día 2 se pasaba (13:11) y hay aviso, pero en otra el armado puede dejarlo
        # dentro de la hora de entrada. Lo que se exige siempre es lo de arriba (ningún día pasa de las 13:00); el aviso, solo si se tocó algo.
        print(f'   C: avisos del repaso por la hora elegida: {notas}')
        if notas: chk(all(any('Itinerario listo' in x and n in x for x in dicho) for n in notas), f'C: lo que se tocó se dice en «Itinerario listo», con su motivo: {notas[:1]}', dicho)
        chk(not any('antes de tu traslado' in x for x in dicho), 'C: y no habla de un traslado (no hay)', dicho)
        chk(not errs, 'C: sin errores de página', errs[:3])
        pg.context.close()

    chk(not any(todos), 'Sin errores de página en toda la prueba', [e[:2] for e in todos if e])
    b.close()
