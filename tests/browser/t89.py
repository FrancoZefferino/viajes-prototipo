# tiempo-maximo: 1200
# v58.71 · Rediseño de «Planificación inteligente» (láminas aprobadas por Franco el 1/1/2027) y la hora del traslado:
# A. Preferencias: avance en 3 tramos con nombre; cada interés con el nombre arriba y los números abajo, sin recuadro; ritmo en una línea; «Movilidad» plegada al final.
# B. Horarios, una ciudad: empezar y terminar siempre a la vista («Sin límite» hasta que se elige una hora); el día se abre en la misma lista, sin otra pantalla ni «Guardar día».
# C. Horarios, varias ciudades: los días agrupados por ciudad, con sus traslados.
# D. Últimos detalles: la foto, «Lugares», «Actividades», «Presupuesto», «Configuración avanzada», «Todo listo para planificar» y el botón verde «Crear mi itinerario».
# E. La hora del traslado: «Elegir hora» hasta que se toca; la salida abre en las 12:00 y la llegada, 2 horas después. Con el teclado no se carga nada solo.
# F. El aviso de los restaurantes: en «Mi viaje», con ✕, y no vuelve.
# G. Ni violeta ni estrella; de 320 a 900 px y en la computadora nada se sale; botones cómodos para el dedo.
# H. Ir a otra sección y volver: los días abiertos y lo elegido siguen igual.
# v58.72 (pedido de Franco del 31/12/2026): el asistente abre con 09:00 y 19:30 puestas (antes, 09:30 y «Sin límite») y la hora general ya no traba un día de
# llegada que no entra: dice «Sin tiempo», con el motivo, y se sigue. Lo nuevo (recomendado, ritmo, paseos, «Mi viaje») lo cuida t90.
# Para correr una sola sección: T89_SOLO=E python3 tests/browser/t89.py
import sys, json, os; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:420]))
SOLO = os.environ.get('T89_SOLO', ''); ERR = []
def sec(nombre):
    def deco(fn):
        if SOLO and nombre[0] not in SOLO: return
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:260])
    return deco
VERDE, SUAVE = 'rgb(15, 118, 110)', 'rgba(0, 0, 0, 0)'
PD = {'prefsDone': True}
MAD = ('madrid', '2027-01-19', '2027-01-22')   # martes 19 a viernes 22: 4 días
DOS = {'city': 'madrid', 'legs': [
    {'id': 'L1', 'city': 'madrid', 'start': '2027-01-19', 'end': '2027-01-21', 'hotel': None},
    {'id': 'L2', 'city': 'roma', 'start': '2027-01-21', 'end': '2027-01-23', 'hotel': None}]}
TREN = {'L1>L2': {'type': 'tren', 'depT': '16:00', 'arrT': '18:30', 'arrDate': '2027-01-21'}}
def S(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4') || '{}'"))
def txt(pg, sel='.wz'): return pg.evaluate("s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\\s+/g, ' ').trim() : ''; }", sel)
def hay(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }", sel)
def est(pg, sel, p): return pg.evaluate("([s, p]) => { const e = document.querySelector(s); return e ? getComputedStyle(e)[p] : null; }", [sel, p])
def caja(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return {l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height}; }", sel)
def sin_desborde(pg): return pg.evaluate("(() => { const b = document.querySelector('.wzbody'); return document.documentElement.scrollWidth <= innerWidth && b.scrollWidth <= b.clientWidth + 1; })()")
def aviso(pg): return txt(pg, '#toast')
# textos del asistente (o del selector pedido) con menos de 4,5:1 de contraste con su fondo (3:1 si son grandes); los botones apagados no cuentan
CONTRASTE = '''sel => { const n = s => { const m = s.match(/[\\d.]+/g).map(Number); return m.length > 3 ? m : [...m, 1]; };
  const L = c => { const f = c.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const fondo = e => { for (; e; e = e.parentElement) { const c = n(getComputedStyle(e).backgroundColor); if (c[3] > .99) return c; } return [255, 255, 255, 1]; };
  return [...document.querySelectorAll(sel + ' *')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.closest(':disabled, [inert]') && ([...e.childNodes].some(x => x.nodeType === 3 && x.textContent.trim()) || e.matches('input[type=time]'))
      && !(e.matches('input[type=time]') && e.parentNode.classList.contains('vacio')))
    .map(e => { const s = getComputedStyle(e), a = L(n(s.color)), b = L(fondo(e)), r = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), px = parseFloat(s.fontSize), g = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700); return [e.textContent.trim().slice(0, 30) || e.id, +r.toFixed(2), g ? 3 : 4.5]; })
    .filter(x => x[1] < x[2]).map(x => x.slice(0, 2)); }'''
def dia(pg, k): return f'.wday[data-k="{k}"]'
def abrir(pg, k): pg.click(dia(pg, k) + ' .wdrow'); pg.wait_for_timeout(120)
def filas(pg): return pg.evaluate("[...document.querySelectorAll('.wz .wday')].map(w => ({k: +w.dataset.k, dia: w.querySelector('.wdtop b').innerText.trim(), hora: w.querySelector('.wdtime').innerText.replace(/\\s+/g, ' ').trim(), on: w.querySelector('.w_day').checked, propio: w.querySelector('.wdtime').classList.contains('own'), ab: !!w.querySelector('.wdx')}))")
def tramos(pg): return pg.evaluate("[...document.querySelectorAll('.wz .wzseg')].map(e => [e.innerText.trim(), e.classList.contains('ya'), e.classList.contains('act'), getComputedStyle(e.querySelector('i')).backgroundColor])")
VIOLETAS = """(() => { const out = []; for (const e of document.querySelectorAll('#modal *, #pbody *')) { if (!e.getClientRects().length) continue; const c = getComputedStyle(e);
  for (const v of [c.color, c.backgroundColor, c.borderTopColor, c.stroke, c.fill]) { const m = /^rgba?\\((\\d+), (\\d+), (\\d+)/.exec(v); if (m && +m[3] > 180 && +m[3] - +m[2] > 60 && +m[1] > 80 && +m[1] < 200) out.push(e.tagName + '.' + (e.getAttribute('class') || '') + ' ' + v); } } return [...new Set(out)].slice(0, 5); })()"""
ESTRELLA = "() => [...document.querySelectorAll('#modal .ic')].filter(e => e.innerHTML.includes('M11.017 2.814') && e.getClientRects().length).length"

def cierra(pg):   # las ventanas de después de armar («Itinerario listo», la caminata, un día cortito)
    for _ in range(8):
        if pg.locator('#dlgback.open').count(): pg.click('#dlgNo' if hay(pg, '#dlgNo') else '#dlgYes')
        elif pg.locator('#modal.open').count(): pg.keyboard.press('Escape')
        else: return
        pg.wait_for_timeout(450)

with sync_playwright() as p:
    b = browser(p)
    def nueva(ancho=390, alto=844, mobile=True, viaje=MAD, extra=None, assign=None):
        pg, errs = mk(b, ancho, alto, mobile); ERR.append(errs)
        setup(pg, *viaje, extra={**PD, **(extra or {})}, assign=assign); return pg

    @sec('A · preferencias')
    def _():
        pg = nueva(); wz_abrir(pg, 1)
        t = tramos(pg)
        chk([x[0] for x in t] == ['Preferencias', 'Horarios', 'Visitas'], 'A1: el avance dice «Preferencias · Horarios · Visitas»', t)
        chk([x[1] for x in t] == [True, False, False] and [x[2] for x in t] == [True, False, False] and t[0][3] == VERDE and t[1][3] != VERDE, 'A1: solo el primer tramo en verde', t)
        chk('Horarios' not in (pg.get_attribute('.wzbar', 'aria-valuetext') or '') and wz_avance(pg) == '1 de 3' and 'Preferencias' in (pg.get_attribute('.wzbar', 'aria-valuetext') or ''), 'A1: el lector de pantalla oye en qué paso está y cómo se llama', pg.get_attribute('.wzbar', 'aria-valuetext'))
        chk(txt(pg, '.wztitle') == 'Planificación inteligente' and pg.evaluate(ESTRELLA) == 0, 'A2: el título sigue igual, sin la estrella')
        f = pg.evaluate("[...document.querySelectorAll('.wzint')].map(c => { const l = c.querySelector('.wzintl').getBoundingClientRect(), s = [...c.querySelectorAll('.seg6 label')].map(x => x.getBoundingClientRect()), e = getComputedStyle(c); return { arriba: l.bottom <= s[0].top + 1, n: s.length, alto: Math.min(...s.map(r => r.height)), ancho: Math.min(...s.map(r => r.width)), sep: s[1].left - s[0].right, lados: [e.borderLeftWidth, e.borderRightWidth, e.borderTopWidth] }; })")
        chk(len(f) == 4 and all(x['arriba'] and x['n'] == 6 for x in f), 'A3: los 4 intereses, con el nombre arriba y los números del 0 al 5 abajo', f)
        chk(all(x['alto'] >= 44 and x['ancho'] >= 44 for x in f), 'A3: cada número mide 44 px o más de ancho y de alto (antes, 36 de alto)', f)
        chk(all(x['lados'] == ['0px', '0px', '0px'] and x['sep'] > 0 for x in f), 'A3: sin recuadro por interés y con los números separados', f)
        r = pg.evaluate("[...document.querySelectorAll('.wz input[name=pf_pace]')].map(i => { const s = i.parentNode.getBoundingClientRect(); return [i.parentNode.innerText.trim(), Math.round(s.top), Math.round(s.height), i.parentNode.querySelectorAll('svg').length]; })")
        chk([x[0] for x in r] == ['Relajado', 'Equilibrado', 'Intenso'] and len({x[1] for x in r}) == 1 and all(44 <= x[2] <= 52 and x[3] == 0 for x in r), 'A4: el ritmo, en una línea compacta y sin dibujos', r)
        v = pg.evaluate("(() => { const p = document.querySelector('.wzfoot').getBoundingClientRect().top, i = document.querySelector('.wz input[name=pf_pace]').parentNode.getBoundingClientRect().bottom; return [i, p]; })()")
        chk(v[0] <= v[1], 'A4: en un iPhone de 390 × 844, los 4 intereses y el ritmo entran sin deslizar', v)
        orden = pg.evaluate("['.wzint', 'input[name=pf_pace]', '.wzwalk', '.wzmov'].map(s => document.querySelector('.wz ' + s).getBoundingClientRect().top)")
        chk(orden == sorted(orden), 'A5: orden: intereses, ritmo, caminata y, al final, «Movilidad»', orden)
        chk(est(pg, '.wzwalk', 'backgroundColor') not in (SUAVE, 'rgb(255, 255, 255)') and '6/10 · Moderada' in txt(pg, '.wzwalk') and 'Hasta 12 km al día, aprox.' in txt(pg, '.wzwalk'), 'A5: la caminata, sobre verde suave', txt(pg, '.wzwalk'))
        chk(pg.evaluate("document.querySelector('.wzmov').open") is False and txt(pg, '.wzmov summary') == 'Movilidad Equilibrado · Transporte', 'A6: «Movilidad» plegada, con «Equilibrado · Transporte» a la vista', txt(pg, '.wzmov summary'))
        pg.click('.wzmov summary'); pg.wait_for_timeout(150)
        o = pg.evaluate("[...document.querySelectorAll('.wzmov .wzopt')].slice(0, 3).map(l => l.innerText.replace(/\\s+/g, ' ').trim())")
        chk(o == ['Ahorrar Caminás más y gastás menos.', 'Equilibrado Un poco de cada cosa.', 'Comodidad Menos caminata, más transporte.'], 'A6: abierta: Ahorrar / Equilibrado / Comodidad, con su aclaración', o)
        pg.check('.wz input[name=pf_prio][value=ahorrar]'); pg.check('.wz input[name=pf_move][value=taxi]'); pg.wait_for_timeout(80)
        chk(txt(pg, '.wzmov summary') == 'Movilidad Ahorrar · Taxi o app', 'A6: el resumen sigue a lo que se elige', txt(pg, '.wzmov summary'))
        pg.click('.wzint[data-c=museo] .seg6 input[value="5"] + span'); wz_seguir(pg)
        s = S(pg)['prefs']
        chk(s['interests']['museo'] == 5 and s['priority'] == 'ahorrar' and s['move'] == 'taxi', 'A7: «Continuar» guarda lo mismo que antes', s)
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(300)
        chk('Ahorrar' in pg.inner_text('#pbody'), 'A7: Perfil usa los mismos nombres', pg.inner_text('#pbody')[:300]); pg.context.close()

    @sec('B · horarios, una ciudad')
    def _():
        pg = nueva(); wz_abrir(pg, 2)
        t = tramos(pg); chk([x[1] for x in t] == [True, True, False] and [x[2] for x in t] == [False, True, False], 'B1: dos tramos en verde y «Horarios» marcado', t)
        chk(txt(pg, '.wztrip').startswith('Madrid · 19–22 ene') and txt(pg, '#wzdates') == 'Cambiar fechas', 'B1: «Madrid · 19–22 ene» y «Cambiar fechas»', txt(pg, '.wztrip'))
        g = txt(pg, '.wzgen')
        chk('Empezar a las' in g and 'Terminar antes de las' in g and hay(pg, '#wg_until') and pg.input_value('#wg_from') == '09:00' and pg.input_value('#wg_until') == '19:30', 'B2: empezar y terminar, los dos a la vista y puestos: 09:00 y 19:30', g)
        chk(not hay(pg, '.wend'), 'B2: ya no está el doble botón «Según mi ritmo / Hora máxima»', g)
        f = filas(pg)
        chk([x['dia'] for x in f] == ['Mar 19', 'Mié 20', 'Jue 21', 'Vie 22'] and all(x['hora'] == '09:00 – 19:30' and x['on'] and not x['propio'] and not x['ab'] for x in f), 'B3: un renglón por día, cerrado', f)
        chk(txt(pg, '#wzcuenta') == '4 de 4', 'B3: «4 de 4» al lado de «Días a planificar»', txt(pg, '#wzcuenta'))
        # el horario general: se le quita el límite; tocar «Terminar» propone 19:30 y lo deja puesto; se puede volver a quitar
        pg.click('#wg_sinlim'); pg.wait_for_timeout(100); g = txt(pg, '.wzgen')
        chk(pg.input_value('#wg_until') == '' and 'Sin límite' in g and 'según tu ritmo' in g and all(x['hora'] == 'Desde las 09:00' for x in filas(pg)), 'B4: «Quitar límite» deja «Sin límite», y se explica en una línea', g)
        pg.evaluate("window.__f = null; document.querySelector('#wg_until').addEventListener('focus', e => { window.__f = e.target.value; })")
        pg.click('#wg_until'); pg.wait_for_timeout(120)
        chk(pg.evaluate('window.__f') == '19:30' and pg.input_value('#wg_until') == '19:30', 'B4: al tocar «Terminar antes de las», el selector abre en 19:30 (ya está puesto cuando el campo recibe el foco)', pg.evaluate('window.__f'))
        chk(all(x['hora'] == '09:00 – 19:30' for x in filas(pg)) and 'Vale para los días sin horario propio' in txt(pg, '.wzgen'), 'B4: los días pasan a «09:00 – 19:30»', filas(pg))
        pg.click('#wg_sinlim'); pg.wait_for_timeout(100)
        chk(pg.input_value('#wg_until') == '' and 'Sin límite' in txt(pg, '.wzgen') and all(x['hora'] == 'Desde las 09:00' for x in filas(pg)), 'B4: «Quitar límite» vuelve a «Sin límite»', txt(pg, '.wzgen'))
        pg.focus('#wg_from'); pg.keyboard.press('Tab'); pg.keyboard.press('Tab'); pg.keyboard.press('Tab'); pg.keyboard.press('Tab'); pg.keyboard.press('Tab'); pg.wait_for_timeout(80)
        chk(pg.input_value('#wg_until') == '', 'B4: pasar con el teclado no pone ninguna hora')
        # un día se abre en la misma lista
        abrir(pg, 1); pan = dia(pg, 1) + ' .wdx'
        chk(wz_paso(pg) == [2, ''] and hay(pg, pan) and pg.get_attribute(dia(pg, 1) + ' .wdrow', 'aria-expanded') == 'true', 'B5: el día se abre ahí mismo, sin otra pantalla', wz_paso(pg))
        chk('Usar horario general' in txt(pg, pan) and pg.is_checked('#wd_gen_1') and not hay(pg, '#wd_from_1') and not hay(pg, '#wzsave'), 'B5: «Usar horario general» marcado; no hay «Guardar día»', txt(pg, pan))
        pg.uncheck('#wd_gen_1'); pg.wait_for_timeout(100)
        chk(pg.input_value('#wd_from_1') == '09:00' and hay(pg, '#wd_until_1') and pg.evaluate("document.activeElement.id") == 'wd_gen_1', 'B6: al sacarlo aparecen sus horas, con las del general, y el foco no se pierde', pg.evaluate("document.activeElement.id"))
        pg.evaluate("document.querySelector('#wd_from_1').__m = 1"); wz_hora(pg, '#wd_from_1', '11:00'); wz_hora(pg, '#wd_until_1', '16:00')
        f = filas(pg)
        chk(f[1]['hora'] == '11:00 – 16:00' and f[1]['propio'] and f[0]['hora'] == 'Desde las 09:00', 'B6: el renglón cambia solo (en verde) y los otros días no', f)
        chk(pg.evaluate("document.querySelector('#wd_from_1').__m === 1"), 'B6: cambiar la hora no redibuja el campo (en el teléfono, el selector no se cierra)')
        wz_hora(pg, '#wg_from', '10:00')
        f = filas(pg); chk(f[1]['hora'] == '11:00 – 16:00' and f[0]['hora'] == 'Desde las 10:00' and f[1]['ab'], 'B6: cambiar el general no toca el día con horario propio ni lo cierra', f)
        # un horario imposible se ve ahí mismo y frena «Continuar»
        wz_hora(pg, '#wd_until_1', '11:30')
        chk('1 h 30 min' in txt(pg, pan + ' .wderr'), 'B7: un horario que no cierra se avisa en el mismo día', txt(pg, pan))
        abrir(pg, 1); chk(not hay(pg, pan), 'B7: tocar el día de nuevo lo cierra')
        pg.wait_for_timeout(420); pg.click('#wznext'); pg.wait_for_timeout(300)
        chk(wz_paso(pg) == [2, ''] and hay(pg, pan) and aviso(pg).startswith('Mié 20'), 'B7: «Continuar» no avanza, nombra el día como se ve en la lista y lo abre', [wz_paso(pg), aviso(pg)])
        wz_hora(pg, '#wd_until_1', '16:00'); chk(not hay(pg, pan + ' .wderr'), 'B7: al corregirlo, el aviso se va')
        pg.check('#wd_gen_1'); pg.wait_for_timeout(80); chk(filas(pg)[1]['hora'] == 'Desde las 10:00', 'B7: «Usar horario general» lo devuelve al general')
        pg.uncheck('.w_day[value="2"]'); pg.wait_for_timeout(100)
        f = filas(pg); chk(f[2]['hora'] == 'No se planifica' and txt(pg, '#wzcuenta') == '3 de 4', 'B8: un día sin marcar: «No se planifica» y «3 de 4»', [f[2], txt(pg, '#wzcuenta')])
        abrir(pg, 2); chk('queda libre' in txt(pg, dia(pg, 2) + ' .wdx') and not hay(pg, '#wd_gen_2'), 'B8: abierto, dice que queda libre', txt(pg, dia(pg, 2)))
        chk(filas(pg)[1]['ab'] and filas(pg)[2]['ab'], 'B8: puede haber más de un día abierto'); pg.context.close()
        # un día que ya tiene visitas de la persona
        pg = nueva(assign=[{'uid': 'a', 'id': 'm-palacio', 'day': 1}, {'uid': 'b', 'id': 'm-rio', 'day': 1}]); wz_abrir(pg, 2)
        f = filas(pg); chk(not f[1]['on'] and f[1]['hora'] == 'Queda como está' and '2 visitas seleccionadas' in txt(pg, dia(pg, 1)) and 'Mié 20' in txt(pg, '#wdaynote'), 'B9: un día con visitas tuyas arranca sin marcar: «Queda como está»', [f[1], txt(pg, '#wdaynote')])
        pg.check('.w_day[value="1"]'); pg.wait_for_timeout(80); abrir(pg, 1); pan = dia(pg, 1) + ' .wdx'; f = filas(pg)
        chk(hay(pg, pan + ' .wmode') and txt(pg, pan + ' .wmode .on') == 'Completar' and f[1]['hora'].endswith(' – 19:30') and f[1]['propio'] and 'Se mantienen tus visitas y se suman otras.' in txt(pg, pan), 'B9: marcado y abierto: «Completar / Replanificar», con «Completar» puesto', txt(pg, pan))
        wz_hora(pg, '#wd_fill_1', '15:30'); chk(filas(pg)[1]['hora'] == '15:30 – 19:30' and 'desde las 15:30' in txt(pg, '#wdaynote'), 'B9: «Sumar visitas desde las» se ve en el renglón y en el aviso de abajo', [filas(pg)[1], txt(pg, '#wdaynote')])
        pg.click(pan + ' .wmode [data-m=redo]'); pg.wait_for_timeout(100)
        chk('Se reemplaza lo planificado' in txt(pg, pan) and not hay(pg, '#wd_fill_1') and 'Mié 20: se reemplaza' in txt(pg, '#wdaynote') and pg.evaluate("document.activeElement.dataset.m") == 'redo', 'B9: «Replanificar» avisa que reemplaza, y el foco queda en el botón', [txt(pg, pan), txt(pg, '#wdaynote')])
        pg.context.close()

    @sec('C · varias ciudades')
    def _():
        pg = nueva(extra={'trip': DOS, 'transfers': TREN}); wz_abrir(pg, 2)
        chk(txt(pg, '.wztrip').startswith('2 ciudades · 19–23 ene'), 'C1: «2 ciudades · 19–23 ene»', txt(pg, '.wztrip'))
        g = pg.evaluate("[...document.querySelectorAll('.wzciu')].map(e => [e.innerText.replace(/\\s+/g, ' ').trim(), [...e.nextElementSibling.querySelectorAll('.wdtop b')].map(b => b.innerText.trim())])")
        chk(g == [['Madrid 19–21 ene', ['Mar 19', 'Mié 20', 'Jue 21']], ['Roma 21–23 ene', ['Jue 21', 'Vie 22', 'Sáb 23']]], 'C1: los días, agrupados por ciudad', g)
        f = filas(pg)
        chk(f[2]['hora'] == '09:00 – 15:00' and 'Tren a las 16:00: se arma hasta las 15:00.' in txt(pg, dia(pg, 2)), 'C2: el día que se va, el renglón dice hasta qué hora se arma, y por qué', txt(pg, dia(pg, 2)))
        chk(f[3]['hora'] == 'Sin tiempo' and 'Llegás a las 18:30: no queda tiempo para armar antes de las 19:30 (se arma desde las 19:30). Para sumar algo, dale un horario propio.' in txt(pg, dia(pg, 3)), 'C2: el día que se llega, si no queda tiempo, lo dice, y cómo sumar algo', txt(pg, dia(pg, 3)))
        pg.context.close()
        pg = nueva(extra={'trip': DOS, 'transfers': {'L1>L2': {'skip': True}}}); wz_abrir(pg, 2)
        f = filas(pg)
        chk(not f[2]['on'] and not f[3]['on'] and 'Traslado omitido' in txt(pg, dia(pg, 2)) and pg.locator(dia(pg, 2) + ' button.wdrow').count() == 0, 'C3: con el traslado omitido, ese día queda afuera y no se abre', [f, txt(pg, dia(pg, 2))])
        chk(txt(pg, '#wzcuenta') == '4 de 6', 'C3: «4 de 6»', txt(pg, '#wzcuenta')); pg.context.close()
        # un día que se va temprano: con menos de 75 minutos el armado no pone nada, y la fila no puede decir «09:00 – 10:00»
        tr = lambda sale, llega: {'trip': DOS, 'transfers': {'L1>L2': {**TREN['L1>L2'], 'depT': sale, 'arrT': llega}}}
        pg = nueva(extra=tr('11:45', '13:45')); wz_abrir(pg, 2); f = filas(pg)
        chk(f[2]['hora'] == '09:00 – 10:45' and 'se arma hasta las 10:45' in txt(pg, dia(pg, 2)), 'C4: con 1 h 45 min se arma, y dice hasta qué hora', txt(pg, dia(pg, 2))); pg.context.close()
        pg = nueva(extra=tr('23:00', '23:30')); wz_abrir(pg, 2); f = filas(pg)
        chk(f[3]['hora'] == 'Sin tiempo' and 'Llegás a las 23:30: no queda tiempo para armar este día.' in txt(pg, dia(pg, 3)), 'C4: llegando tan tarde que el día ya terminó, también lo dice', txt(pg, dia(pg, 3))); pg.context.close()
        pg = nueva(extra=tr('11:00', '13:00')); wz_abrir(pg, 2); f = filas(pg)
        chk(f[2]['hora'] == 'Sin tiempo' and 'Tren a las 11:00: no queda tiempo para armar este día.' in txt(pg, dia(pg, 2)) and 'se arma hasta' not in txt(pg, dia(pg, 2)), 'C4: con una hora no: «Sin tiempo», y por qué', txt(pg, dia(pg, 2)))
        abrir(pg, 2); pg.uncheck('#wd_gen_2'); wz_hora(pg, '#wd_from_2', '08:30'); f = filas(pg)
        chk(f[2]['hora'] == '08:30 – 10:00' and 'se arma hasta las 10:00' in txt(pg, dia(pg, 2)), 'C4: si ese día empieza más temprano, alcanza: la fila y la nota cambian en el momento', txt(pg, dia(pg, 2)))
        pg.check('#wd_gen_2'); wz_seguir(pg); wz_generar(pg); cierra(pg)
        a = [x['day'] for x in S(pg)['assign']]; chk(a.count(2) == 0 and a.count(0) > 0, 'C4: y es cierto: ese día queda sin visitas', a); pg.context.close()
        # el límite general no entra en el día que se llega tarde: se ve en la fila y no traba (v58.72: viene puesto, nadie eligió algo que no cierra)
        pg = nueva(extra={'trip': DOS, 'transfers': TREN}); wz_abrir(pg, 2); f = filas(pg)
        chk(f[3]['hora'] == 'Sin tiempo' and f[4]['hora'] == '09:00 – 19:30', 'C5: con una llegada que deja desde las 19:30, la fila dice «Sin tiempo» (no «19:30 – 19:30»)', f)
        abrir(pg, 3); chk(not hay(pg, dia(pg, 3) + ' .wderr'), 'C5: abierto no hay ningún error que resolver', txt(pg, dia(pg, 3)))
        pg.click('#wg_sinlim'); pg.wait_for_timeout(100); n = txt(pg, dia(pg, 3)); chk(filas(pg)[3]['hora'] == 'Sin tiempo' and 'según tu ritmo (se arma desde las 19:30). Para sumar algo, dale un horario propio y elegí hasta qué hora.' in n, 'C5: sin límite tampoco: a esa hora el ritmo elegido ya no suma nada, y ahora se dice', n)
        pg.uncheck('#wd_gen_3'); pg.wait_for_timeout(80); n = txt(pg, dia(pg, 3)); chk(filas(pg)[3]['hora'] == 'Sin tiempo' and 'elegí «Terminar antes de las»' in n, 'C5: con horario propio y sin límite, pide elegir hasta qué hora', n)
        pg.click('#wd_until_3'); pg.wait_for_timeout(100); f = filas(pg); chk(f[3]['hora'] == '19:30 – 21:30' and f[3]['propio'] and 'se puede armar desde las 19:30' in txt(pg, dia(pg, 3)), 'C5: al tocarlo propone 2 horas después y el día ya se arma', f[3])
        # el día del cambio, armado en una ciudad sola
        pg.uncheck(dia(pg, 3) + ' .w_day'); wz_seguir(pg)
        chk(txt(pg, '#wzlisto') == 'Todo listo para planificar 5 días (1, en parte) · Equilibrado · Caminata 6/10', 'C6: sin la tarde en Roma, el resumen dice que un día se arma en parte', txt(pg, '#wzlisto')); pg.context.close()
        # el resumen no cuenta un día en el que no queda tiempo
        pg = nueva(extra=tr('11:00', '13:00')); wz_abrir(pg, 2); pg.uncheck(dia(pg, 3) + ' .w_day'); wz_seguir(pg)
        chk('4 de 5 días ·' in txt(pg, '#wzlisto'), 'C7: si en una ciudad no hay tiempo y la otra quedó afuera, ese día no se cuenta: «4 de 5 días»', txt(pg, '#wzlisto')); pg.context.close()
        pg = nueva(extra={'trip': DOS, 'transfers': {'L1>L2': {'skip': True}}}); wz_abrir(pg, 3)
        chk('4 de 5 días ·' in txt(pg, '#wzlisto'), 'C7: con el traslado omitido, tampoco', txt(pg, '#wzlisto')); pg.context.close()
        # llegada casi a medianoche: ninguna hora sirve. Con el horario general, el día no se arma y se sigue; con uno propio, el aviso dice qué hacer
        pg = nueva(extra=tr('23:00', '23:30')); wz_abrir(pg, 2); abrir(pg, 3); pg.uncheck('#wd_gen_3'); pg.wait_for_timeout(100)
        chk(filas(pg)[3]['hora'] == 'Revisá el horario' and est(pg, dia(pg, 3) + ' .wdtime', 'color') != est(pg, dia(pg, 4) + ' .wdtime', 'color') and txt(pg, dia(pg, 3) + ' .wderr') == 'Ese día llegás muy tarde: desmarcalo o quitá el límite.', 'C8: si ninguna hora sirve, el aviso propone desmarcar el día', txt(pg, dia(pg, 3)))
        pg.check('#wd_gen_3'); wz_seguir(pg); chk(wz_paso(pg) == [3, ''], 'C8: y con el horario general se puede seguir', wz_paso(pg)); pg.context.close()
        # tres ciudades, la del medio en un solo día: llega y se va
        tres = {'city': 'madrid', 'legs': [DOS['legs'][0], {'id': 'L3', 'city': 'paris', 'start': '2027-01-21', 'end': '2027-01-21', 'hotel': None}, {**DOS['legs'][1]}]}
        pg = nueva(extra={'trip': tres, 'transfers': {'L1>L3': {'type': 'tren', 'depT': '11:00', 'arrT': '13:00', 'arrDate': '2027-01-21'}, 'L3>L2': {'type': 'tren', 'depT': '15:30', 'arrT': '17:00', 'arrDate': '2027-01-21'}}}); wz_abrir(pg, 2)
        n = txt(pg, dia(pg, 3)); chk(filas(pg)[3]['hora'] == 'Sin tiempo' and 'Llegás a las 13:00. Tren a las 15:30: no queda tiempo para armar este día.' in n and 'se puede armar' not in n, 'C9: una ciudad de un rato: la nota no se contradice', n)
        wz_seguir(pg); chk('5 días (1, en parte) ·' in txt(pg, '#wzlisto'), 'C9: con tres ciudades, el día de los dos viajes cuenta una vez, en parte', txt(pg, '#wzlisto')); pg.context.close()

    @sec('D · últimos detalles')
    def _():
        pg = nueva(); wz_abrir(pg, 3); t = txt(pg, '.wzbody')
        chk(txt(pg, '.wzh1') == 'Últimos detalles' and 'Madrid · 19–22 ene' in txt(pg, '.wzfoto') and 'Todo este paso es opcional' in txt(pg, '.wzfoto') and hay(pg, '.wzfoto .wzfimg'), 'D1: «Últimos detalles», con la foto y las fechas', txt(pg, '.wzfoto'))
        chk(hay(pg, '.wzfoto .wzfimg svg'), 'D1: sin conexión no queda un hueco: un dibujo en lugar de la foto')
        h = pg.evaluate("[...document.querySelectorAll('.wzbody .wzh3')].map(e => e.innerText.trim())")
        chk(h == ['Lugares', 'Actividades', 'Presupuesto'], 'D2: «Lugares», «Actividades» y «Presupuesto»', h)
        gr = pg.evaluate("[...document.querySelectorAll('.wzbody .wzgroup')].map(g => [...g.querySelectorAll('.wzrowt b')].map(b => b.innerText.trim()))")
        chk(gr[0] == ['Imprescindibles', 'Lugares a excluir', 'Excursiones de día completo'] and gr[1] == ['Paseos a pie'] and gr[2] == ['Solo visitas gratuitas', 'Tope diario por persona'], 'D2: las excursiones van con los lugares; los límites ya no están ahí', gr)
        chk('restaurantes' not in t, 'D3: el aviso de los restaurantes ya no está en el asistente')
        chk(pg.evaluate("document.querySelector('.wzadv').open") is False and txt(pg, '.wzadv summary') == 'Configuración avanzada', 'D4: «Configuración avanzada», plegada', txt(pg, '.wzadv summary'))
        pg.click('.wzadv summary'); pg.wait_for_timeout(120)
        chk(hay(pg, '#limbtn') and txt(pg, '#limbtn') == 'Límites de visitas por día Flexibles', 'D4: adentro, «Límites de visitas por día»', txt(pg, '#limbtn'))
        wz_limites(pg, estrictos=True)
        chk(pg.evaluate("document.querySelector('.wzadv').open") is True and 'Estrictos' in txt(pg, '#limbtn'), 'D4: al volver de los límites sigue abierta', txt(pg, '.wzadv'))
        pg.click('.wzadv summary'); pg.wait_for_timeout(120); chk('Límites estrictos' in txt(pg, '.wzadv summary'), 'D4: plegada, dice si los límites son estrictos', txt(pg, '.wzadv summary'))
        chk(txt(pg, '#wzlisto') == 'Todo listo para planificar 4 días · Equilibrado · Caminata 6/10', 'D5: «Todo listo para planificar», con el resumen', txt(pg, '#wzlisto'))
        wz_limites(pg, {'museo': 4}, estrictos=False); pg.evaluate("document.querySelector('.wzadv').open = false"); pg.wait_for_timeout(100)
        chk('Límites ajustados' in txt(pg, '.wzadv summary'), 'D4: con un máximo cambiado a mano, «Límites ajustados»', txt(pg, '.wzadv'))
        chk(txt(pg, '#wgo') == 'Crear mi itinerario' and est(pg, '#wgo', 'backgroundColor') == VERDE and pg.evaluate(ESTRELLA) == 0, 'D6: botón «Crear mi itinerario», verde y sin estrella', [txt(pg, '#wgo'), est(pg, '#wgo', 'backgroundColor')])
        chk(txt(pg, '.wzpie') == 'Podrás editarlo después.' and hay(pg, '.wzpie'), 'D6: debajo, «Podrás editarlo después.»', txt(pg, '.wzfoot'))
        wz_ir(pg, 2); pg.uncheck('.w_day[value="0"]'); wz_ir(pg, 3)
        chk('3 de 4 días' in txt(pg, '#wzlisto') and txt(pg, '#wgo') == 'Crear mi itinerario', 'D5: si se dejó un día afuera, «3 de 4 días»', txt(pg, '#wzlisto')); pg.context.close()
        # la foto llega después de dibujar: se pone sola
        import base64; PNG = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==')
        pg, errs = mk(b, 390, wiki=lambda r: r.fulfill(status=200, content_type='application/json', body=json.dumps({'query': {'pages': {'1': {'thumbnail': {'source': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Foto.jpg/960px-Foto.jpg'}}}}}))); ERR.append(errs)
        pg.route('**/upload.wikimedia.org/**', lambda r: r.fulfill(status=200, content_type='image/png', body=PNG))
        setup(pg, *MAD, extra=PD); wz_abrir(pg, 3); pg.wait_for_timeout(500)
        i = pg.evaluate("(() => { const e = document.querySelector('.wzfimg img'); return e ? [e.naturalWidth, Math.round(e.getBoundingClientRect().width), e.getAttribute('alt')] : null; })()")
        chk(i == [1, 112, ''], 'D7: con conexión, la foto de la ciudad', i); pg.context.close()
        # varias ciudades: el día del cambio cuenta una vez
        pg = nueva(extra={'trip': DOS, 'transfers': TREN}); wz_abrir(pg, 3)
        chk('2 ciudades · 19–23 ene' in txt(pg, '.wzfoto') and '5 días' in txt(pg, '#wzlisto'), 'D8: con varias ciudades, «2 ciudades» y los días del calendario (el del cambio, una vez)', [txt(pg, '.wzfoto'), txt(pg, '#wzlisto')]); pg.context.close()

    @sec('E · la hora del traslado')
    def _():
        pg = nueva(extra={'trip': DOS}); wz_abrir(pg, 2); pg.wait_for_timeout(420); pg.click('#wznext'); pg.wait_for_selector('.wz[data-sub="tr"]'); pg.wait_for_timeout(200)
        chk([x[2] for x in tramos(pg)] == [False, True, False], 'E1: en el traslado el avance sigue en «Horarios»', tramos(pg))
        ph = lambda k: hay(pg, f'.trbox:has(#tr{k}) .trph')
        chk(ph('Dep') and ph('Arr') and pg.input_value('#trDep') == '' and pg.input_value('#trArr') == '', 'E1: sin tocar, las dos dicen «Elegir hora» y no hay nada cargado')
        pg.evaluate("window.__f = {}; for (const k of ['trDep', 'trArr']) document.getElementById(k).addEventListener('focus', e => { window.__f[k] = e.target.value; })")
        pg.click('#trDep'); pg.wait_for_timeout(100)
        chk(pg.evaluate('window.__f.trDep') == '12:00' and pg.input_value('#trDep') == '12:00' and not ph('Dep'), 'E2: la salida abre en las 12:00 (ya está puesta cuando el campo recibe el foco)', pg.evaluate('window.__f'))
        chk(pg.input_value('#trArr') == '' and ph('Arr'), 'E2: la llegada sigue en «Elegir hora»')
        pg.click('#trArr'); pg.wait_for_timeout(100)
        chk(pg.evaluate('window.__f.trArr') == '14:00' and '2 h' in txt(pg, '#trDur') and (not pg.locator('#trArrD').count() or pg.input_value('#trArrD') == '2027-01-21'), 'E3: la llegada abre 2 horas después (14:00), el mismo día', [pg.evaluate('window.__f'), txt(pg, '#trDur')])
        pg.fill('#trDep', '09:15'); pg.click('#trDep'); pg.click('#trArr'); pg.wait_for_timeout(80)
        chk(pg.input_value('#trDep') == '09:15' and pg.input_value('#trArr') == '14:00', 'E4: una hora ya elegida no se cambia al volver a tocar', [pg.input_value('#trDep'), pg.input_value('#trArr')])
        pg.fill('#trArr', ''); pg.evaluate("document.activeElement.blur()"); pg.wait_for_timeout(60)
        chk(ph('Arr'), 'E4: al borrarla vuelve «Elegir hora»')
        pg.click('.trtimes .field:has(#trArr)', position={'x': 20, 'y': 6}); pg.wait_for_timeout(80)
        chk(pg.input_value('#trArr') == '11:15', 'E4: también al tocar el nombre «Hora de llegada»: 2 h después de las 09:15', pg.input_value('#trArr'))
        pg.fill('#trDep', '23:00'); pg.fill('#trArr', ''); pg.click('#trArr'); pg.wait_for_timeout(80)
        chk(pg.input_value('#trArr') == '23:55' and not hay(pg, '#trErr'), 'E5: saliendo a las 23:00, si la otra ciudad empieza ese mismo día, la llegada propuesta es 23:55 (no una hora que da error)', [pg.input_value('#trArr'), txt(pg, '#trErr')])
        pg.fill('#trDep', ''); pg.fill('#trArr', ''); pg.evaluate("document.activeElement.blur()"); pg.focus('.trkind input')
        for _ in range(4): pg.keyboard.press('Tab')
        pg.wait_for_timeout(80); chk(pg.input_value('#trDep') == '' and pg.input_value('#trArr') == '', 'E6: pasando con el teclado no se carga ninguna hora')
        pg.click('#trArr'); pg.wait_for_timeout(60); chk(pg.input_value('#trArr') == '14:00', 'E6: la llegada sin salida cargada abre en 14:00', pg.input_value('#trArr'))
        pg.fill('#trDep', '10:00'); pg.fill('#trArr', '12:00'); pg.wait_for_timeout(450); pg.click('#trgo'); pg.wait_for_selector('.wz[data-step="3"]')
        t = S(pg)['transfers']['L1>L2']; chk(t['depT'] == '10:00' and t['arrT'] == '12:00', 'E7: se guarda lo elegido y se sigue', t); pg.context.close()
        for ciu, fin, sale, llega, que in (('roma', '2027-01-22', '23:00', '01:00', 'si la otra ciudad empieza al día siguiente, la 01:00 de ese día'), ('reikiavik', '2027-01-21', '12:00', '14:00', 'a una ciudad con una hora menos, igual 2 horas después')):
            pg = nueva(extra={'trip': {'city': 'madrid', 'legs': [DOS['legs'][0], {'id': 'L2', 'city': ciu, 'start': fin, 'end': '2027-01-24', 'hotel': None}]}})
            pg.evaluate("App.trOpen('L1>L2')"); pg.wait_for_selector('.trpg'); pg.fill('#trDep', sale); pg.click('#trArr'); pg.wait_for_timeout(80)
            chk(pg.input_value('#trArr') == llega and not hay(pg, '#trErr') and (ciu != 'roma' or pg.input_value('#trArrD') == '2027-01-22'), 'E5: ' + que, [pg.input_value('#trArr'), txt(pg, '#trErr')]); pg.context.close()
        pg = nueva(extra={'trip': {'city': 'reikiavik', 'legs': [{**DOS['legs'][0], 'city': 'reikiavik'}, {**DOS['legs'][1], 'city': 'atenas'}]}}); pg.evaluate("App.trOpen('L1>L2')"); pg.wait_for_selector('.trpg'); pg.click('#trDep'); pg.click('#trArr'); pg.wait_for_timeout(80)
        chk(pg.input_value('#trArr') == '15:00' and not hay(pg, '#trErr'), 'E5: de Reikiavik a Atenas (2 horas más) se propone la primera hora que sirve: 15:00', [pg.input_value('#trArr'), txt(pg, '#trErr')]); pg.context.close()
        pg = nueva(extra={'trip': DOS}); pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(300); pg.evaluate("App.trOpen('L1>L2')"); pg.wait_for_selector('.trpg'); chk('Indicá los horarios para reservar el tiempo de traslado en tu itinerario.' in txt(pg, '.trpg'), 'E: en «Destinos» sigue la línea de ayuda del traslado (en el asistente no: la lámina no la tiene)', txt(pg, '.trpg')[:200]); pg.click('#trDep'); pg.wait_for_timeout(80)
        chk(pg.input_value('#trDep') == '12:00' and not hay(pg, '.trpg .wzprog'), 'E8: desde «Destinos», lo mismo', pg.input_value('#trDep')); pg.context.close()
        # el día de llegada elegido a mano manda
        pg = nueva(extra={'trip': {'city': 'madrid', 'legs': [DOS['legs'][0], {**DOS['legs'][1], 'start': '2027-01-22'}]}}); pg.evaluate("App.trOpen('L1>L2')"); pg.wait_for_selector('.trpg')
        pg.select_option('#trArrD', '2027-01-21'); pg.fill('#trDep', '23:00'); pg.click('#trArr'); pg.wait_for_timeout(80)
        chk(pg.input_value('#trArr') == '23:55' and pg.input_value('#trArrD') == '2027-01-21' and not hay(pg, '#trErr'), 'E9: con «Día de llegada» elegido a mano (el mismo día), la hora propuesta es de ese día', [pg.input_value('#trArr'), pg.input_value('#trArrD'), txt(pg, '#trErr')])
        pg.select_option('#trArrD', '2027-01-22'); pg.fill('#trDep', '12:00'); pg.fill('#trArr', ''); pg.click('#trArr'); pg.wait_for_timeout(80)
        chk(pg.input_value('#trArr') == '14:00' and pg.input_value('#trArrD') == '2027-01-22' and not hay(pg, '#trErr'), 'E9: y si eligió el día siguiente, se respeta', [pg.input_value('#trArr'), pg.input_value('#trArrD')]); pg.context.close()

    @sec('F · restaurantes')
    def _():
        pg = nueva(); wz_abrir(pg, 3, ms=300); wz_generar(pg); cierra(pg)
        r = '#restip'
        chk(hay(pg, r) and 'Los restaurantes los elegís vos' in txt(pg, r) and 'No se agregan solos.' in txt(pg, r) and 'Buscar en Explorar' in txt(pg, r), 'F1: con el itinerario armado, «Mi viaje» avisa que los restaurantes los elegís vos', txt(pg, '#pbody')[:200])
        x = caja(pg, '#restip .restx'); y = caja(pg, '#restip .restgo'); chk(x and y and x['w'] >= 40 and x['h'] >= 40 and y['h'] >= 40, 'F1: la ✕ y «Buscar en Explorar» son cómodas para el dedo', [x, y]); c = pg.evaluate(CONTRASTE, '#restip'); chk(not c, 'F1: y se lee bien (contraste)', c)
        pg.evaluate("App.view(0)"); pg.wait_for_timeout(200); chk(not hay(pg, r), 'F1: en la vista de un día no molesta')
        pg.evaluate("App.view('all')"); pg.wait_for_timeout(200); pg.click('#restip .restgo'); pg.wait_for_timeout(700)
        v = pg.evaluate("(() => { const g = [...document.querySelectorAll('#elist .group')].find(x => /Restaurantes|Comer/i.test(x.querySelector('.ghead').innerText)); if (!g) return null; const r = g.getBoundingClientRect(), b = document.querySelector('#pbody').getBoundingClientRect(); return [Math.round(r.top - b.top), Math.round(b.height)]; })()")
        chk(v and -5 <= v[0] < v[1] * .6, 'F2: «Buscar en Explorar» lleva a la lista de restaurantes', v)
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); chk(hay(pg, r), 'F3: si no se cerró, sigue'); pg.click('#restip .restx'); pg.wait_for_timeout(200)
        chk(not hay(pg, r) and pg.evaluate("document.activeElement !== document.body && !!document.activeElement.closest('#pbody')"), 'F3: la ✕ lo cierra, y el foco sigue en «Mi viaje»', pg.evaluate('document.activeElement.outerHTML.slice(0, 80)')); pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900); pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300)
        chk(not hay(pg, r) and pg.locator('.sumday').count() > 0, 'F3: y no vuelve, tampoco al abrir la app de nuevo'); pg.context.close()
        pg = nueva(); pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(300); chk(not hay(pg, r), 'F4: sin itinerario armado no aparece'); pg.context.close()

    @sec('G · colores y medidas')
    def _():
        for w, h, mob in ((320, 568, True), (375, 667, True), (430, 932, True), (768, 1024, True), (1280, 800, False)):
            pg = nueva(w, h, mob, extra={'trip': DOS}); wz_abrir(pg, 1); mal = []
            def mira(n):
                if not sin_desborde(pg): mal.append(n + ': se sale')
                v = pg.evaluate(VIOLETAS); e = pg.evaluate(ESTRELLA)
                if v: mal.append([n, v])
                if e: mal.append(n + ': estrella')
                c = pg.evaluate("[...document.querySelectorAll('.wzseg b')].filter(x => x.scrollWidth > x.clientWidth + 1).length")
                if c: mal.append(n + ': tramo cortado')
                c = pg.evaluate(CONTRASTE, '.wz')
                if c: mal.append([n + ': poco contraste', c])
            mira('paso 1'); pg.evaluate("document.querySelector('.wzmov').open = true"); mira('movilidad')
            wz_seguir(pg); mira('paso 2'); abrir(pg, 0); pg.uncheck('#wd_gen_0'); pg.wait_for_timeout(60); wz_hora(pg, '#wd_until_0', '18:00'); mira('día abierto')
            chicos = pg.evaluate("[...document.querySelectorAll('.wz .wdrow, .wz .wdchk, .wz .wdgen, .wz .wzsinlim, .wz input[type=time]')].filter(e => e.getClientRects().length && e.getBoundingClientRect().height < 40).map(e => e.className || e.id)")
            if chicos: mal.append(['chicos', chicos])
            pg.wait_for_timeout(420); pg.click('#wznext'); pg.wait_for_selector('.wz[data-sub="tr"]'); mira('traslado')
            pg.fill('#trDep', '12:00'); pg.fill('#trArr', '14:00'); mira('traslado con horas'); pg.wait_for_timeout(420); pg.click('#trgo'); pg.wait_for_selector('.wz[data-step="3"]:not([data-sub])'); mira('paso 3')
            pg.evaluate("document.querySelector('.wzadv').open = true"); mira('avanzada')
            pie = caja(pg, '#wgo'); nav = caja(pg, '.bnav') if mob and w <= 900 else None
            if nav and pie['b'] > nav['t']: mal.append(['el botón queda detrás de la barra', pie, nav])
            chk(not mal, f'G1: {w} × {h}: nada se sale, sin violeta ni estrella, renglones cómodos y textos que se leen', mal); pg.context.close()
        pg = nueva(390, 844); pg.evaluate("App.tab('home')"); pg.wait_for_timeout(300); chk(not pg.evaluate(VIOLETAS), 'G2: tampoco hay violeta en Inicio', pg.evaluate(VIOLETAS)); pg.context.close()

    @sec('H · ir y volver')
    def _():
        pg = nueva(); wz_abrir(pg, 2); abrir(pg, 1); pg.uncheck('#wd_gen_1'); wz_hora(pg, '#wd_from_1', '11:00')
        pg.click('.bnav [data-tab=tickets]'); pg.wait_for_timeout(400); pg.click('.bnav [data-tab=home]'); pg.wait_for_timeout(450)
        f = filas(pg); chk(wz_paso(pg) == [2, ''] and f[1]['ab'] and f[1]['hora'] == '11:00 – 19:30' and pg.input_value('#wd_from_1') == '11:00', 'H1: al volver, el día sigue abierto y con su hora', [wz_paso(pg), f])
        wz_seguir(pg); pg.click('.wzadv summary'); pg.click('.bnav [data-tab=map]'); pg.wait_for_timeout(400); pg.click('.bnav [data-tab=home]'); pg.wait_for_timeout(450)
        chk(wz_paso(pg) == [3, ''] and pg.evaluate("document.querySelector('.wzadv').open") is True, 'H2: «Configuración avanzada» también', wz_paso(pg)); pg.context.close()
        # cambiar las fechas con un día abierto
        pg = nueva(); wz_abrir(pg, 2); abrir(pg, 1); pg.uncheck('#wd_gen_1'); wz_hora(pg, '#wd_from_1', '11:00')
        pg.click('#wzdates'); pg.wait_for_selector('#modal.calmodal', timeout=8000); pg.evaluate("App.calPick('2027-01-19'); App.calPick('2027-01-21'); App.calOk()"); pg.wait_for_selector('.wz[data-step="2"]'); pg.wait_for_timeout(400); f = filas(pg)
        chk([x['dia'] for x in f] == ['Mar 19', 'Mié 20', 'Jue 21'] and f[1]['ab'] and f[1]['hora'] == '11:00 – 19:30' and pg.locator('.wz [id=wd_from_1]').count() == 1, 'H3: con otras fechas, el día abierto sigue abierto y con su hora', f); pg.context.close()
        # una hora borrada a medias con el teclado (computadora): queda «Sin límite» y al tocarla vuelve a proponer 19:30
        pg = nueva(1280, 800, False); wz_abrir(pg, 2); pg.click('#wg_until'); pg.keyboard.press('Backspace'); pg.click('.wzh1'); pg.wait_for_timeout(120)
        m = [pg.evaluate("document.querySelector('#wg_until').validity.badInput"), 'Sin límite' in txt(pg, '.wzgen')]; pg.click('#wg_until'); pg.wait_for_timeout(100)
        chk(m == [True, True] and pg.input_value('#wg_until') == '19:30', 'H4: una hora borrada a medias vuelve a «Sin límite», y al tocarla propone otra vez 19:30', [m, pg.input_value('#wg_until')])
        abrir(pg, 0); abrir(pg, 2); g = pg.evaluate("[...document.querySelectorAll('.wz .wdx, .wz .wzgen')].map(e => [e.getAttribute('role'), e.getAttribute('aria-label') || (document.getElementById(e.getAttribute('aria-labelledby')) || {}).innerText])")
        chk(g == [['group', 'Horario general'], ['group', 'Mar 19'], ['group', 'Jue 21']], 'H5: cada tarjeta de horas dice de qué día es (lector de pantalla)', g); pg.context.close()

    for e in ERR:
        for x in e: FAIL('error de página: ' + str(x)[:200])
    print('PAGEERR total:', sum(len(e) for e in ERR)); b.close()
