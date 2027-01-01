# tiempo-maximo: 900
# v58.49 · «Planificación inteligente» en 3 pasos (definido con Franco el 23/12/2026, con sus 11 dibujos):
# A. Marco y paso 1 «Tu estilo de viaje»: pantalla completa, «← ✦ Planificación inteligente ✕», «Paso X de 3», botón inferior fijo;
#    intereses de 0 a 5 con números altos para el dedo, ritmo (una sola vez), «¿Cuánto querés caminar?» y «Movilidad» plegada.
# B. Paso 2 «Días y horarios»: horario general, días a planificar, la pantalla de cada día, alojamiento y «Cambiar fechas».
# C. Paso 3 «Tus visitas en (ciudad)»: imprescindibles, lugares a excluir, actividades, entradas y límites, cada uno con su subpantalla.
# D. Lo que queda guardado: el tope es por persona (y no cambia al sumar viajeros) y los horarios se recuerdan.
# E. Varias ciudades.  F. Anchos de pantalla.  G. Colores: verde para avanzar; violeta, en ningún lado.
# v58.71 (láminas aprobadas por Franco el 1/1/2027): cambia cómo se ve cada paso, no lo que hace. El avance son tres tramos con nombre; en el paso 2 el día se abre en la misma
# lista (sin otra pantalla ni «Guardar día») y «Según mi ritmo / Hora máxima» pasa a ser «Terminar antes de las», «Sin límite» o con su hora; el paso 3 se llama «Últimos detalles»;
# se van la estrellita y el violeta. Cada comprobación de acá que dependía de eso se actualizó y dice por qué; lo nuevo en detalle lo mira t89.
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
def S(pg): return json.loads(pg.evaluate("localStorage.getItem('viajes-v4')"))

VERDE, BLANCO = 'rgb(15, 118, 110)', 'rgb(255, 255, 255)'
PD = {'prefsDone': True}
MAD = ('madrid', '2027-01-19', '2027-01-23')   # martes 19 a sábado 23 de enero de 2027: 5 días
MT = {'type': 'FeatureCollection', 'features': [
  {'id': 'poi.1', 'text': 'Hotel Palacio', 'place_name': 'Hotel Palacio, Calle de Bailén 2, 28071 Madrid, España', 'geometry': {'type': 'Point', 'coordinates': [-3.7142, 40.4179]}}]}
def mt_ok(route): route.fulfill(status=200, content_type='application/json', body=json.dumps(MT))
DOS = {'city': 'madrid', 'legs': [
    {'id': 'L1', 'city': 'madrid', 'start': '2027-01-19', 'end': '2027-01-22', 'hotel': None},
    {'id': 'L2', 'city': 'roma', 'start': '2027-01-22', 'end': '2027-01-24', 'hotel': None}]}
# v58.64: el margen del traslado depende del medio. Las horas que esta prueba espera (Madrid hasta las 11:00, Roma desde las 18:30) son las de 3 h y 2 h,
# que hoy son las del avión: el traslado pasa de 'tren' a 'avion' para que todo lo demás siga probando lo mismo. El tren (1 h y 1 h) lo prueba t82.
TRF = {'L1>L2': {'type': 'avion', 'depT': '14:00', 'arrT': '16:30', 'arrDate': '2027-01-22'}}

def txt(pg, sel='.wz'): return pg.evaluate("s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\\s+/g, ' ').trim() : ''; }", sel)
def cuerpo(pg): return txt(pg, '.wzbody')
def hay(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }", sel)
def caja(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return {l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height}; }", sel)
def estilo(pg, sel, prop): return pg.evaluate("([s, p]) => { const e = document.querySelector(s); return e ? getComputedStyle(e)[p] : null; }", [sel, prop])
# cuánto de la barra está lleno (v58.71: son tres tramos; los recorridos van en verde)
def avance(pg): return pg.evaluate("(() => { const s = [...document.querySelectorAll('.wzbar .wzseg i')], v = e => getComputedStyle(e).backgroundColor === 'rgb(15, 118, 110)', w = l => l.reduce((a, e) => a + e.getBoundingClientRect().width, 0); return s.length ? w(s.filter(v)) / w(s) : null; })()")
def aviso(pg): return pg.evaluate("(() => { const t = document.querySelector('#toast'); return t ? t.innerText : ''; })()")
def dias(pg): return pg.evaluate("[...document.querySelectorAll('.wdays .wday')].map(w => ({k: +w.dataset.k, on: w.querySelector('.w_day').checked, dia: w.querySelector('.wdrow b').innerText.trim(), hora: w.querySelector('.wdtime').innerText.replace(/\\s+/g, ' ').trim(), propio: w.querySelector('.wdtime').classList.contains('own')}))")
def sin_desborde(pg): return pg.evaluate("(() => { const b = document.querySelector('.wzbody'); return document.documentElement.scrollWidth <= innerWidth && b.scrollWidth <= b.clientWidth + 1; })()")
def pie_visible(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 0.5 && r.left >= 0 && r.right <= innerWidth + 0.5 && r.height >= 44; }", sel)
# todo lo que se ve violeta dentro del asistente (letra, fondo o borde): desde la v58.71 no puede haber nada (antes, la estrellita del título y «Generar itinerario»)
VIOLETAS = """(() => { const out = []; for (const e of document.querySelectorAll('#modal *')) { if (!e.getClientRects().length) continue; const c = getComputedStyle(e);
  if ([c.color, c.backgroundColor, c.borderTopColor, c.stroke, c.fill].includes('rgb(115, 87, 232)')) out.push(e.tagName + '.' + e.className); } return [...new Set(out)]; })()"""

with sync_playwright() as p:
    b = browser(p)

    # ---------- A. Marco y paso 1 ----------
    @sec('A · marco y paso 1')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *MAD, extra=PD)
        pg.click('#howplan [data-go=smart]'); pg.wait_for_selector('.wz[data-step="1"]', timeout=8000); pg.wait_for_timeout(300)
        m = caja(pg, '#modal')
        chk(m and m['l'] <= 0.5 and m['t'] <= 0.5 and abs(m['w'] - 390) <= 1 and abs(m['h'] - (844 - 66)) <= 1, 'A1: el asistente ocupa toda la pantalla hasta la barra de abajo, que desde la v58.70 queda a la vista (sin ventana flotante)', m)
        chk(estilo(pg, '#modal', 'borderTopLeftRadius') == '0px' and estilo(pg, '#modal', 'backgroundColor') == BLANCO, 'A1: sin esquinas redondeadas y con fondo blanco', [estilo(pg, '#modal', 'borderTopLeftRadius'), estilo(pg, '#modal', 'backgroundColor')])
        chk(not hay(pg, '#modal > .mclose'), 'A1: no queda la ✕ flotante de las ventanas comunes')
        chk(hay(pg, '.wzhead .wzback') and estilo(pg, '.wzhead .wzx', 'visibility') == 'hidden' and txt(pg, '.wztitle') == 'Planificación inteligente', 'A2: encabezado «← Planificación inteligente» (v58.70: en el celular la ✕ se fue; se sale con la flecha o con la barra de abajo)', txt(pg, '.wzhead'))
        chk(pg.locator('.wztitle .ic').count() == 0, 'A2: el título va sin estrellita (v58.71; antes, una violeta)')
        a = avance(pg)
        # v58.62 (decisión de Franco del 29/12/2026): el asistente ya no escribe «Paso N de 3»: ese contador pasó a ser el del recorrido entero (1 destino y fechas, 2 cómo planificar,
        # 3 itinerario) y dos «Paso 1 de 3» distintos confundían. Queda la barra de avance, que dice «N de 3» para los lectores de pantalla (wz_avance).
        chk(not hay(pg, '.wzstep') and 'Paso 1 de 3' not in txt(pg) and wz_avance(pg) == '1 de 3' and a and abs(a - 1 / 3) < 0.02, 'A3: la barra en un tercio («1 de 3»), ya sin el texto «Paso 1 de 3»', [wz_avance(pg), a])
        chk(estilo(pg, '.wzbar i', 'backgroundColor') == VERDE, 'A3: la barra en verde')
        t = cuerpo(pg)
        chk(txt(pg, '.wzh1') == 'Tu estilo de viaje' and '¿Qué te interesa?' in t and '0 = Nada · 5 = Muchísimo' in t, 'A4: «Tu estilo de viaje», «¿Qué te interesa?» y «0 = Nada · 5 = Muchísimo»', t[:160])
        ints = pg.evaluate("[...document.querySelectorAll('.wzint')].map(c => [c.querySelector('.wzintl').innerText.trim(), c.querySelectorAll('.seg6 input').length, (c.querySelector('.seg6 input:checked') || {}).value, Math.round(c.querySelector('.seg6 label').getBoundingClientRect().height)])")
        chk([i[0] for i in ints] == ['Monumentos históricos', 'Museos', 'Paseos a pie', 'Parques y jardines'], 'A5: una tarjeta por interés: monumentos, museos, paseos a pie y parques', ints)
        chk(all(i[1] == 6 for i in ints) and [i[2] for i in ints] == ['4', '3', '3', '3'], 'A5: cada una de 0 a 5, con lo guardado marcado (4, 3, 3, 3)', ints)
        chk(all(i[3] >= 44 for i in ints), 'A5: números altos para el dedo (44 px o más)', [i[3] for i in ints])
        chk(estilo(pg, '.wzint .seg6 input:checked + span', 'backgroundColor') == VERDE, 'A5: el número elegido va en verde lleno', estilo(pg, '.wzint .seg6 input:checked + span', 'backgroundColor'))
        ritmo = pg.evaluate("[...document.querySelectorAll('.wz input[name=pf_pace]')].map(i => [i.parentNode.innerText.trim(), i.checked])")
        chk(ritmo == [['Relajado', False], ['Equilibrado', True], ['Intenso', False]], 'A6: ritmo: Relajado / Equilibrado / Intenso, con el guardado marcado', ritmo)
        # v58.51 · Caminatas 2: la tarjeta pregunta «¿Cuánto preferís caminar por día?» (antes, «¿Cuánto querés caminar?»), el valor se lee «6/10 · Moderada»
        # y la línea dice «Hasta 12 km al día, aprox.» (antes, «Hasta 2 km por tramo · Aprox. 11,1 km al día»): la tabla es fija y ya no se muestra el tramo
        chk('¿Cuánto preferís caminar por día?' in t and txt(pg, '#pf_fitt') == 'Moderada' and txt(pg, '.wzwalk .fitnum') == '6/10' and txt(pg, '.wzwalk .fitval') == '6/10 · Moderada', 'A7: «¿Cuánto preferís caminar por día?»: 6/10 · Moderada', [txt(pg, '#pf_fitt'), txt(pg, '.wzwalk .fitnum'), txt(pg, '.wzwalk .fitval')])
        chk(txt(pg, '#pf_fitl') == 'Hasta 12 km al día, aprox.', 'A7: «Hasta 12 km al día, aprox.»', txt(pg, '#pf_fitl'))
        pg.evaluate("(() => { const r = document.querySelector('#pf_fit'); r.value = 8; r.dispatchEvent(new Event('input', {bubbles: true})); })()")
        chk(txt(pg, '#pf_fitt') == 'Alta' and txt(pg, '.wzwalk .fitnum') == '8/10' and txt(pg, '#pf_fitl') == 'Hasta 16 km al día, aprox.', 'A7: al mover el deslizador cambian la palabra, el número y los kilómetros', [txt(pg, '#pf_fitt'), txt(pg, '#pf_fitl')])
        # «plegada» es el estado del desplegable (details.open): mirar si los botones de adentro tienen caja no sirve, porque el navegador los mide igual aunque no los dibuje
        chk(txt(pg, '.wzmov summary') == 'Movilidad Equilibrado · Transporte' and pg.evaluate("document.querySelector('.wzmov').open") is False, 'A8: «Movilidad» plegada, con lo elegido a la vista (v58.71: también cómo te movés; «Balanceado» pasó a «Equilibrado»)', txt(pg, '.wzmov summary'))
        pg.click('.wzmov summary'); pg.wait_for_timeout(150)
        chk(pg.evaluate("document.querySelector('.wzmov').open") is True, 'A8: al tocarla se despliega')
        # v58.56 · Caminatas 5A: el desplegable trae además «¿Cómo te vas a mover?». Va acá adentro, y no como tarjeta aparte, para que el paso 1 siga
        # entrando en una pantalla (I1). Las tres opciones de la movilidad no cambiaron: se leen por su nombre, y aparte las dos de la pregunta nueva.
        OPS = "n => [...document.querySelectorAll('.wzmov .wzopt')].filter(l => l.querySelector('input[name=' + n + ']')).map(l => [l.innerText.replace(/\\s+/g, ' ').trim(), l.querySelector('input').checked])"
        mov = pg.evaluate(OPS, 'pf_prio')
        chk(mov == [['Ahorrar Caminás más y gastás menos.', False], ['Equilibrado Un poco de cada cosa.', True], ['Comodidad Menos caminata, más transporte.', False]], 'A8: desplegada: Ahorrar / Equilibrado / Comodidad, con su aclaración (v58.71: nombres de una palabra)', mov)
        como = [txt(pg, '.wzmov .wzmvh'), pg.evaluate(OPS, 'pf_move'), len(pg.query_selector_all('.wzmov .wzopt')), len(pg.query_selector_all('.wzmove'))]
        # v58.57 (Caminatas 5C): la pregunta suma la tercera opción, «Auto propio o alquilado», así que el desplegable tiene 6 renglones y no 5
        chk(como == ['¿Cómo te vas a mover?', [['A pie y en transporte público Los tramos largos, en metro, tranvía u ómnibus', True], ['Taxi o app Los tramos largos, en taxi o app', False], ['Auto propio o alquilado Los tramos largos, en auto', False]], 6, 0],
            'A8: debajo, «¿Cómo te vas a mover?» con sus tres opciones (v58.56; el auto, desde la v58.57); no hay tarjeta aparte', como)
        antes = txt(pg, '#pf_fitl')
        pg.check('.wzmov input[name=pf_prio][value=comodidad]'); pg.wait_for_timeout(150)
        # v58.51 · Caminatas 2: la movilidad ya no cambia los kilómetros del día (antes los multiplicaba): cambia el resumen de «Movilidad» y la línea queda igual
        chk(txt(pg, '.wzmov summary') == 'Movilidad Comodidad · Transporte' and txt(pg, '#pf_fitl') == antes, 'A8: al elegir «Comodidad» cambia el resumen; los kilómetros del día no (v58.51)', [txt(pg, '.wzmov summary'), txt(pg, '#pf_fitl')])
        chk(txt(pg, '#wznext').startswith('Continuar') and estilo(pg, '#wznext', 'backgroundColor') == VERDE, 'A9: botón «Continuar» en verde', [txt(pg, '#wznext'), estilo(pg, '#wznext', 'backgroundColor')])
        pg.evaluate("document.querySelector('.wzbody').scrollTop = 99999"); pg.wait_for_timeout(100)
        chk(pie_visible(pg, '#wznext') and caja(pg, '#wznext')['w'] >= 390 - 40, 'A9: el botón queda fijo abajo, de ancho completo, aunque se baje en la pantalla', caja(pg, '#wznext'))
        chk(pg.evaluate("document.querySelector('.wzbody').scrollTop > 0 && scrollY === 0"), 'A10: se baja dentro del asistente, no en la página de atrás')
        chk(len(pg.query_selector_all('.wz input[name=w_pace]')) == 0 and len(pg.query_selector_all('.wz .tiles')) == 1, 'A6: el ritmo de viaje aparece una sola vez')
        pg.click('.wzint[data-c=museo] .seg6 input[value="5"] + span'); pg.click('.wz input[name=pf_pace][value=intenso] + span')
        wz_seguir(pg)
        s = S(pg)
        chk(wz_paso(pg) == [2, ''] and s['prefs']['interests']['museo'] == 5 and s['prefs']['pace'] == 'intenso' and s['prefs']['fitness'] == 8 and s['prefs']['priority'] == 'comodidad' and s['prefsDone'] is True,
            'A11: «Continuar» guarda las preferencias (las mismas de Perfil) y pasa al paso 2', [wz_paso(pg), s['prefs']])
        pg.click('.wzback'); pg.wait_for_timeout(200)
        back = pg.evaluate("[(document.querySelector('.wzint[data-c=museo] input:checked') || {}).value, (document.querySelector('.wz input[name=pf_pace]:checked') || {}).value, document.querySelector('#pf_fit').value]")
        chk(wz_paso(pg) == [1, ''] and back == ['5', 'intenso', '8'], 'A12: la flecha vuelve al paso 1, con lo guardado', [wz_paso(pg), back])
        pg.click('.wzback'); pg.wait_for_timeout(250)
        chk(wz_paso(pg) is None and not pg.evaluate("document.querySelector('#modal').classList.contains('open')"), 'A12: en el paso 1, la flecha cierra el asistente')
        wz_abrir(pg, 2); wz_cerrar(pg)
        chk(wz_paso(pg) is None, 'A12: con la flecha se sale del asistente desde cualquier paso (v58.70: antes, la ✕)')
        wz_abrir(pg, 2); pg.keyboard.press('Escape'); pg.wait_for_timeout(250)
        chk(wz_paso(pg) is None, 'A12: Esc también lo cierra')
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(400)
        chk('Museos · 5' in pg.inner_text('#pbody') and 'Intenso' in pg.inner_text('#pbody'), 'A11: Perfil muestra lo que se eligió en el paso 1', pg.inner_text('#pbody')[:200])
        chk(not errs, 'A: sin errores en la consola', errs[:2])
        pg.context.close()
        # la primera vez (sin preferencias guardadas) se entra directo al paso 1: ya no hay una ventana aparte «Personalizá tu experiencia»
        pg, errs = mk(b, 390)
        setup(pg, *MAD, extra={'prefsDone': False})
        pg.click('#howplan [data-go=smart]'); pg.wait_for_timeout(600)
        chk(wz_paso(pg) == [1, ''] and 'Personalizá tu experiencia' not in txt(pg, '#modal'), 'A13: la primera vez se abre directo el paso 1', txt(pg, '#modal')[:80])
        wz_seguir(pg)
        chk(S(pg)['prefsDone'] is True and wz_paso(pg) == [2, ''], 'A13: al continuar quedan guardadas las preferencias y se sigue con el paso 2', S(pg).get('prefsDone'))
        chk(not errs, 'A13: sin errores en la consola', errs[:2])
        pg.context.close()

    # ---------- B. Paso 2 ----------
    @sec('B · paso 2')
    def _():
        pg, errs = mk(b, 390)
        pg.route('**/api.maptiler.com/**', mt_ok)
        setup(pg, *MAD, extra=PD)
        wz_abrir(pg, 2)
        a = avance(pg); t = cuerpo(pg)
        chk(wz_avance(pg) == '2 de 3' and a and abs(a - 2 / 3) < 0.02 and txt(pg, '.wzh1') == 'Días y horarios', 'B1: barra en dos tercios («2 de 3») y «Días y horarios»', [wz_avance(pg), a])
        chk('Madrid · 19–23 ene' in txt(pg, '.wztrip') and txt(pg, '#wzdates') == 'Cambiar fechas', 'B1: «Madrid · 19–23 ene» y «Cambiar fechas»', txt(pg, '.wztrip'))
        chk('Horario general' in txt(pg, '.wzgen') and 'Empezar a las' in txt(pg, '.wzgen') and pg.input_value('#wg_from') == '09:00' and pg.get_attribute('#wg_from', 'type') == 'time', 'B2: «Horario general»: «Empezar a las» 09:00 (v58.72), con el selector de hora del teléfono', txt(pg, '.wzgen'))
        # v58.71: un solo campo, siempre a la vista; «Sin límite» es lo que era «Según mi ritmo»
        chk(pg.locator('.wend').count() == 0 and pg.input_value('#wg_until') == '19:30' and 'Recomendado. Vale para los días sin horario propio.' in txt(pg, '.wzgen'), 'B2: «Terminar antes de las» 19:30, recomendado (v58.72; antes, «Sin límite»)', txt(pg, '.wzgen'))
        chk('Días a planificar' in t and txt(pg, '#wzcuenta') == '5 de 5', 'B4: «Días a planificar» · «5 de 5»', txt(pg, '#wzcuenta'))
        d = dias(pg)
        chk([x['dia'] for x in d] == ['Mar 19', 'Mié 20', 'Jue 21', 'Vie 22', 'Sáb 23'] and all(x['on'] and x['hora'] == '09:00 – 19:30' and not x['propio'] for x in d), 'B4: una fila por día, marcada y con «09:00 – 19:30»', d)
        pg.evaluate("document.querySelector('#wg_from').__marca = 1")
        wz_general(pg, desde='10:00')
        d = dias(pg)
        chk(all(x['hora'] == '10:00 – 19:30' for x in d) and pg.evaluate("document.querySelector('#wg_from').__marca === 1"), 'B5: al cambiar el horario general cambian los días, sin redibujar el campo de la hora (no se cierra el selector)', d)
        wz_final(pg, 'hard')
        chk(hay(pg, '#wg_until') and pg.input_value('#wg_until') == '19:30' and 'Terminar antes de las' in txt(pg, '.wzgen') and 'Vale para los días sin horario propio.' in txt(pg, '.wzgen') and hay(pg, '#wg_sinlim'), 'B3: al tocar «Terminar antes de las» queda 19:30, con «Vale para los días sin horario propio.» y «Quitar límite»', txt(pg, '.wzgen'))
        wz_hora(pg, '#wg_until', '18:00')
        chk(all(x['hora'] == '10:00 – 18:00' and not x['propio'] for x in dias(pg)), 'B3: con límite, cada día se lee «10:00 – 18:00»', dias(pg))
        # un día, abierto en la misma lista (v58.71; antes, otra pantalla con «Guardar día»)
        wz_dia_abrir(pg, 0)
        chk(wz_paso(pg) == [2, ''] and hay(pg, '#wdx_0') and hay(pg, '.wzprog') and pg.evaluate("document.querySelector('.wday[data-k=\"0\"]').contains(document.querySelector('#wdx_0'))"), 'B6: el día se abre debajo de su fila, sin cambiar de pantalla', wz_paso(pg))
        chk(pg.is_checked('.w_day[value="0"]') and pg.is_checked('#wd_gen_0') and not hay(pg, '#wd_from_0') and 'Usar horario general' in txt(pg, '#wdx_0') and '10:00 – 18:00' in txt(pg, '#wdx_0'), 'B6: «Usar horario general» marcado, con cuál es; sin horario propio a la vista', txt(pg, '#wdx_0'))
        pg.uncheck('#wd_gen_0'); pg.wait_for_timeout(150)
        chk(hay(pg, '#wd_from_0') and pg.input_value('#wd_from_0') == '10:00' and pg.input_value('#wd_until_0') == '18:00', 'B6: al desmarcarlo aparecen sus dos horas, que arrancan con las del general', txt(pg, '#wdx_0'))
        wz_hora(pg, '#wd_from_0', '14:00'); wz_final(pg, 'pace', None, 0)
        chk('Terminar antes de las Sin límite' in txt(pg, '#wdx_0') and pg.locator('#wzsave').count() == 0, 'B6: «Quitar límite» lo deja «Sin límite»; no hay nada que guardar', txt(pg, '#wdx_0'))
        wz_dia_abrir(pg, 0, False)
        d = dias(pg)
        chk(d[0]['hora'] == 'Desde las 14:00' and d[0]['propio'] and not d[1]['propio'] and d[1]['hora'] == '10:00 – 18:00', 'B6: el día queda con «Desde las 14:00» marcado como propio; los demás siguen con el general', d[:2])
        chk(estilo(pg, '.wday[data-k="0"] .wdtime', 'color') == VERDE and int(estilo(pg, '.wday[data-k="0"] .wdtime', 'fontWeight')) >= 700 and estilo(pg, '.wday[data-k="1"] .wdtime', 'color') != VERDE, 'B6: la hora propia va en verde y negrita', [estilo(pg, '.wday[data-k="0"] .wdtime', 'color'), estilo(pg, '.wday[data-k="0"] .wdtime', 'fontWeight')])
        wz_dia(pg, 4, desde='09:30', maxima='15:00')
        d = dias(pg)
        chk(d[4]['hora'] == '09:30 – 15:00' and d[4]['propio'], 'B7: un día con límite propio se lee «09:30 – 15:00»', d[4])
        wz_dia(pg, 3, on=False)
        d = dias(pg)
        chk(not d[3]['on'] and d[3]['hora'] == 'No se planifica', 'B8: el día desmarcado dice «No se planifica»', d[3])
        pg.check('.w_day[value="3"]'); pg.wait_for_timeout(100)
        chk(dias(pg)[3]['on'] and dias(pg)[3]['hora'] == '10:00 – 18:00', 'B8: la casilla de la lista lo vuelve a marcar', dias(pg)[3])
        # v58.71: lo que se toca en un día vale en el momento, como en el horario general (antes había que «Guardar día»; la flecha descartaba)
        wz_dia(pg, 1, desde='12:00', guardar=False); d1 = dias(pg)[1]; wz_dia(pg, 1, propio=False)
        chk(d1['hora'] == '12:00 – 18:00' and d1['propio'] and dias(pg)[1]['hora'] == '10:00 – 18:00' and not dias(pg)[1]['propio'], 'B9: el cambio se ve en la fila al instante, y volver a «Usar horario general» lo deshace', [d1, dias(pg)[1]])
        # una hora que no sirve se avisa en el día, y «Continuar» no avanza
        wz_dia(pg, 1, desde='06:30', guardar=False); pg.wait_for_timeout(420); pg.click('#wznext'); pg.wait_for_timeout(300)
        chk(wz_paso(pg) == [2, ''] and 'a partir de las 07:00' in aviso(pg) and 'a partir de las 07:00' in txt(pg, '#wd_err_1'), 'B10: un día no puede arrancar antes de las 07:00: avisa y no sigue', [aviso(pg), txt(pg, '#wd_err_1')])
        wz_hora(pg, '#wd_from_1', '09:30'); wz_final(pg, 'hard', '10:30', 1); pg.click('#wznext'); pg.wait_for_timeout(300)
        chk(wz_paso(pg) == [2, ''] and 'al menos 1 h 30 min' in aviso(pg) and 'al menos 1 h 30 min' in txt(pg, '#wd_err_1'), 'B10: el límite tiene que dejar al menos 1 h 30 min: avisa y no sigue', [aviso(pg), txt(pg, '#wd_err_1')])
        wz_dia(pg, 1, propio=False)
        for k in range(5): pg.uncheck(f'.w_day[value="{k}"]')
        pg.wait_for_timeout(120)
        chk(pg.is_disabled('#wznext') and 'Seleccioná al menos un día para planificar' in txt(pg, '#wdaynote'), 'B11: sin ningún día marcado no se puede continuar, y lo dice', txt(pg, '#wdaynote'))
        pg.check('.w_day[value="0"]'); pg.check('.w_day[value="2"]'); pg.wait_for_timeout(100)
        chk(not pg.is_disabled('#wznext'), 'B11: con un día marcado, «Continuar» vuelve a estar disponible')
        # alojamiento
        chk(txt(pg, '#wzhotel') == 'Alojamiento Opcional', 'B12: fila «Alojamiento · Opcional» (v58.71: se llama igual antes y después de cargarlo)', txt(pg, '#wzhotel'))
        wz_sub(pg, '#wzhotel', 'hotel')
        chk(txt(pg, '.wzh1') == 'Agregar alojamiento' and txt(pg, '.wzsub') == 'Madrid · 19–23 ene' and pg.get_attribute('#hq', 'placeholder') == 'Hotel o dirección' and wz_avance(pg) == '2 de 3', 'B12: «Agregar alojamiento» · «Madrid · 19–23 ene», con el buscador «Hotel o dirección»', [txt(pg, '.wzh1'), txt(pg, '.wzsub')])
        chk('punto de partida' not in cuerpo(pg).lower() and hay(pg, '#wzhmap') and 'mapa' in txt(pg, '#wzhmap').lower(), 'B12: sin «Usar como punto de partida»; se puede señalar en el mapa', cuerpo(pg))
        chk(pg.is_disabled('#wzsave') and txt(pg, '#wzsave').startswith('Guardar alojamiento'), 'B12: «Guardar alojamiento» espera a que se elija uno')
        pg.fill('#hq', 'Hotel Palacio'); pg.click('.hsearch .btn'); pg.wait_for_selector('#hres .hopt', timeout=8000); pg.click('#hres .hopt >> nth=0'); pg.wait_for_timeout(300)
        chk(S(pg)['trip']['legs'][0]['hotel'] is None and 'Hotel Palacio' in txt(pg, '.wzhsel') and not pg.is_disabled('#wzsave'), 'B12: al tocar un resultado queda elegido (todavía sin guardar)', txt(pg, '.wzhsel'))
        wz_guardar(pg)
        h = S(pg)['trip']['legs'][0]['hotel']
        chk(h and 'Palacio' in h['label'] and wz_paso(pg) == [2, ''] and 'Hotel Palacio' in txt(pg, '#wzhotel') and 'Opcional' not in txt(pg, '#wzhotel'), 'B12: «Guardar alojamiento» lo guarda y vuelve al paso 2, con el alojamiento en la fila', [h, txt(pg, '#wzhotel')])
        chk([x['on'] for x in dias(pg)] == [True, False, True, False, False] and dias(pg)[0]['hora'] == 'Desde las 14:00', 'B12: al volver, los días y horarios siguen como estaban', dias(pg))
        # señalar en el mapa: se va al mapa y se vuelve al mismo paso
        wz_sub(pg, '#wzhotel', 'hotel'); pg.click('#wzhchange'); pg.wait_for_timeout(200); pg.click('#wzhmap'); pg.wait_for_timeout(500)
        chk(wz_paso(pg) is None and 'scr-map' in pg.evaluate("document.querySelector('.app').className"), 'B12: «Señalar en el mapa» lleva al mapa', pg.evaluate("document.querySelector('.app').className"))
        pg.evaluate("App.cancelModes()"); pg.wait_for_timeout(500)
        chk(wz_paso(pg) == [2, ''] and dias(pg)[0]['hora'] == 'Desde las 14:00', 'B12: al cancelar se vuelve al paso 2, con todo como estaba', wz_paso(pg))
        # cambiar fechas: el calendario de siempre, y se vuelve al paso 2
        antes_tab = pg.evaluate("document.querySelector('.bnav button.active, .tabs button.active').dataset.tab")
        pg.click('#wzdates'); pg.wait_for_selector('#modal.calmodal', timeout=8000); pg.wait_for_timeout(200)
        chk('Madrid' in txt(pg, '#modal') and hay(pg, '.cd'), 'B13: «Cambiar fechas» abre el calendario que ya existía', txt(pg, '#modal')[:80])
        pg.evaluate("App.calBack()"); pg.wait_for_timeout(400)
        chk(wz_paso(pg) == [2, ''] and len(dias(pg)) == 5, 'B13: «Cancelar» vuelve al paso 2 sin cambios', wz_paso(pg))
        pg.click('#wzdates'); pg.wait_for_selector('#modal.calmodal', timeout=8000)
        # los días del calendario se reconocen por la fecha de su onclick (App.calPick('AAAA-MM-DD'))
        pg.click('.cd[onclick*="2027-01-20"]'); pg.wait_for_timeout(120); pg.click('.cd[onclick*="2027-01-22"]'); pg.wait_for_timeout(150); pg.click('#modal .btn.block:has-text("Confirmar fechas")'); pg.wait_for_timeout(700)
        d = dias(pg); leg = S(pg)['trip']['legs'][0]
        chk(wz_paso(pg) == [2, ''] and (leg['start'], leg['end']) == ('2027-01-20', '2027-01-22') and [x['dia'] for x in d] == ['Mié 20', 'Jue 21', 'Vie 22'] and 'Madrid · 20–22 ene' in txt(pg, '.wztrip'),
            'B13: al confirmar se vuelve al paso 2 con las fechas nuevas y sus días', [wz_paso(pg), leg['start'], leg['end'], [x['dia'] for x in d]])
        chk(pg.input_value('#wg_from') == '10:00' and d[0]['hora'] == 'Desde las 14:00' and d[0]['propio'], 'B13: el horario general y el del primer día se conservan', [pg.input_value('#wg_from'), d[0]])
        chk(pg.evaluate("document.querySelector('.bnav button.active, .tabs button.active').dataset.tab") == antes_tab, 'B13: por detrás queda la misma pantalla que antes', antes_tab)
        chk(not errs, 'B: sin errores en la consola', errs[:2])
        pg.context.close()

    # ---------- B bis. Días que ya tienen visitas: «Completar» / «Replanificar» dentro del día ----------
    @sec('B bis · completar y replanificar')
    def _():
        pg, errs = mk(b, 390)
        asg = [{'uid': 'a1', 'id': 'm-prado', 'day': 0}, {'uid': 'a2', 'id': 'm-retiro', 'day': 0}, {'uid': 'a3', 'id': 'm-palacio', 'day': 1, 'auto': True}]
        setup(pg, *MAD, assign=asg, extra=PD)
        wz_abrir(pg, 2)
        d = dias(pg)
        chk([x['on'] for x in d] == [False, False, True, True, True], 'Bb1: los días que ya tienen visitas arrancan sin marcar (quedan como están)', d)
        chk('2 visitas' in txt(pg, '.wday[data-k="0"]') and '1 visita sugerida' in txt(pg, '.wday[data-k="1"]') and 'quedan como están' in txt(pg, '#wdaynote'), 'Bb1: cada fila dice qué tiene el día, y la nota explica que esos días quedan como están', [txt(pg, '.wday[data-k="0"]'), txt(pg, '#wdaynote')])
        wz_dia_abrir(pg, 0)
        chk(not pg.is_checked('.w_day[value="0"]') and not hay(pg, '.wmode'), 'Bb2: con el día sin planificar no se ofrece «Completar / Replanificar»')
        pg.check('.w_day[value="0"]'); pg.wait_for_timeout(150)
        modo = pg.evaluate("[...document.querySelectorAll('.wz .wmode button')].map(x => [x.innerText.trim(), x.classList.contains('on')])")
        chk(modo == [['Completar', True], ['Replanificar', False]] and hay(pg, '#wd_fill_0') and not hay(pg, '#wd_from_0'), 'Bb2: un día con visitas tuyas se completa: «Completar» elegido, con «Sumar visitas desde las»', modo)
        fill0 = pg.input_value('#wd_fill_0')
        wz_hora(pg, '#wd_fill_0', '14:00')
        chk(dias(pg)[0]['on'] and dias(pg)[0]['hora'] == '14:00 – 19:30' and 'se mantienen tus visitas y se suman otras desde las 14:00' in txt(pg, '#wdaynote'), 'Bb2: la fila y la nota dicen desde cuándo se suman visitas', [dias(pg)[0], txt(pg, '#wdaynote')])
        wz_dia(pg, 0, modo='redo')
        chk(dias(pg)[0]['hora'] == '09:00 – 19:30' and 'se reemplaza lo planificado' in txt(pg, '#wdaynote'), 'Bb3: «Replanificar» vuelve al horario del día y avisa que se reemplaza lo planificado', [dias(pg)[0], txt(pg, '#wdaynote')])
        wz_dia(pg, 0, modo='fill')
        chk(dias(pg)[0]['hora'] == fill0 + ' – 19:30', 'Bb3: al volver a «Completar» se repone la hora en que terminan tus visitas', [dias(pg)[0], fill0])
        wz_dia(pg, 1, on=True)
        chk('Mié 20: se reemplaza lo planificado' in txt(pg, '#wdaynote'), 'Bb4: un día armado por el planificador se reemplaza, y se avisa', txt(pg, '#wdaynote'))
        chk(not errs, 'Bb: sin errores en la consola', errs[:2])
        pg.context.close()

    # ---------- C. Paso 3 ----------
    @sec('C · paso 3')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *MAD, extra={**PD, 'budget': {'amount': None, 'cur': 'USD', 'people': 2, 'items': []}})
        wz_abrir(pg, 3)
        a = avance(pg); t = cuerpo(pg)
        chk(wz_avance(pg) == '3 de 3' and a and abs(a - 1) < 0.01 and txt(pg, '.wzh1') == 'Últimos detalles' and txt(pg, '.wzfoto') == 'Madrid · 19–23 ene Todo este paso es opcional', 'C1: barra completa («3 de 3»), «Últimos detalles» (v58.71; antes «Tus visitas en Madrid») · la ciudad, sus fechas y «Todo este paso es opcional»', [wz_avance(pg), a, txt(pg, '.wzh1'), txt(pg, '.wzfoto')])
        chk(txt(pg, '#mustbtn') == 'Imprescindibles Ninguno' and txt(pg, '#exclbtn') == 'Lugares a excluir Ninguno', 'C2: filas «Imprescindibles» y «Lugares a excluir», con «Ninguno»', [txt(pg, '#mustbtn'), txt(pg, '#exclbtn')])
        chk(estilo(pg, '#mustbtn .wzic', 'color') == VERDE and estilo(pg, '#exclbtn .wzic', 'color') == VERDE, 'C2: sus íconos en verde', [estilo(pg, '#mustbtn .wzic', 'color'), estilo(pg, '#exclbtn .wzic', 'color')])
        chk('Actividades' in t and 'Paseos a pie' in t and pg.is_checked('#w_paseos'), 'C3: «Paseos a pie» viene prendido, porque el interés es 3 (v58.72; antes, siempre apagado)', t[:200])
        pg.uncheck('#w_paseos'); pg.wait_for_timeout(150); chk(not hay(pg, '.wzstepper[data-f=paseo]'), 'C3: apagado, sin contador'); pg.check('#w_paseos'); pg.wait_for_timeout(150)
        chk(hay(pg, '.wzstepper[data-f=paseo]') and 'Máximo por día' in cuerpo(pg) and txt(pg, '#w_paseo') == '1', 'C3: al encenderlo aparece «Máximo por día» en 1', txt(pg, '#w_paseo'))
        wz_contador(pg, 'paseo', 2); v2 = txt(pg, '#w_paseo'); wz_contador(pg, 'paseo', 1); menos = pg.is_disabled('.wzstepper[data-f=paseo] [data-d="-1"]')
        chk(v2 == '2' and txt(pg, '#w_paseo') == '1' and menos, 'C3: el contador sube y baja, y no baja de 1', [v2, txt(pg, '#w_paseo'), menos])
        # v58.50: las tiendas salen del planificador inteligente (decisión de Franco del 23/12/2026): «Compras» ya no está en el paso 3 (antes: un interruptor sin número)
        chk('Compras' not in t and pg.locator('#w_shops').count() == 0 and not hay(pg, '#w_tienda'), 'C3: sin «Compras» (las tiendas se suman a mano, desde el mapa)', t)
        chk(txt(pg, '#excbtn') == 'Excursiones de día completo Ninguna', 'C3: fila «Excursiones de día completo · Ninguna»', txt(pg, '#excbtn'))
        chk('Presupuesto' in t and 'Lugares' in t and 'Solo visitas gratuitas' in t and 'Priorizar lo gratuito' not in t and not pg.is_checked('#w_free'), 'C4: «Solo visitas gratuitas» (ya no «Priorizar lo gratuito»), apagado')
        # v58.71: los límites de visitas quedaron en «Configuración avanzada», que viene plegada
        plegada = pg.evaluate("document.querySelector('.wzadv').open") is False; pg.click('.wzadv summary'); pg.wait_for_timeout(120)
        chk(plegada and txt(pg, '#capbtn') == 'Tope diario por persona Sin tope' and txt(pg, '#limbtn') == 'Límites de visitas por día Flexibles', 'C4: «Tope diario por persona · Sin tope» y «Límites de visitas por día · Flexibles»', [txt(pg, '#capbtn'), txt(pg, '#limbtn')])
        chk('Podrás editarlo después.' in txt(pg), 'C5: «Podrás editarlo después.», debajo del botón', txt(pg)[-60:])
        chk(txt(pg, '#wgo') == 'Crear mi itinerario' and estilo(pg, '#wgo', 'backgroundColor') == VERDE and not hay(pg, '#wgo .ic') and pie_visible(pg, '#wgo'), 'C5: botón «Crear mi itinerario» verde, fijo abajo (v58.71; antes «✦ Generar itinerario», violeta)', [txt(pg, '#wgo'), estilo(pg, '#wgo', 'backgroundColor')])
        # imprescindibles
        wz_sub(pg, '#mustbtn', 'pick')
        chk(txt(pg, '.wzh1') == 'Imprescindibles' and txt(pg, '.wzsub') == 'Elegí los lugares que no querés perderte.' and pg.get_attribute('#wzq', 'placeholder') == 'Buscar en Madrid' and wz_avance(pg) == '3 de 3', 'C6: «Imprescindibles» · «Elegí los lugares que no querés perderte.» · buscador «Buscar en Madrid» · con el avance a la vista (v58.71)', [txt(pg, '.wzh1'), txt(pg, '.wzsub')])
        cats = pg.evaluate("[...document.querySelectorAll('.wz .mcats:not(.mcities) .mcat')].map(x => x.innerText.replace(/\\s+/g, ' ').trim())")
        # v58.50: las tiendas salen del planificador inteligente (decisión de Franco del 23/12/2026): ya no se pueden elegir como imprescindibles (antes la lista terminaba en «Tiendas»)
        chk(cats == ['Todos', 'Monumentos', 'Museos', 'Parques'], 'C6: categorías para buscar: Todos, Monumentos, Museos y Parques (sin «Tiendas»)', cats)
        filas = pg.evaluate("[...document.querySelectorAll('#mustbox .mrow')].map(r => [r.querySelector('.mname').innerText.trim(), !!r.querySelector('.th'), r.querySelector('input').type])")
        chk(len(filas) >= 20 and all(f[1] and f[2] == 'checkbox' for f in filas) and ['Museo del Prado', True, 'checkbox'] in filas, 'C6: cada lugar con su foto (o su ícono) y su casilla', filas[:3])
        chk(txt(pg, '.wzcount') == 'Ninguno seleccionado', 'C6: «Ninguno seleccionado»', txt(pg, '.wzcount'))
        pg.check('.mrow input[value="m-prado"]'); pg.wait_for_timeout(100)
        chk(txt(pg, '.wzcount').startswith('1 seleccionado') and estilo(pg, '.wzcount', 'color') == VERDE and pg.evaluate("document.querySelector('.mrow.on .mname').innerText.trim()") == 'Museo del Prado', 'C6: «1 seleccionado» en verde y la fila marcada', txt(pg, '.wzcount'))
        pg.evaluate("document.querySelector('#wzq').__marca = 1"); pg.fill('#wzq', 'palacio real'); pg.wait_for_timeout(200)   # Madrid tiene una docena de palacios: «palacio real» deja uno solo
        nombres = pg.evaluate("[...document.querySelectorAll('#mustbox .mrow .mname')].map(x => x.innerText.trim())")
        chk(nombres == ['Palacio Real'] and pg.evaluate("document.querySelector('#wzq').__marca === 1 && document.activeElement.id === 'wzq'"), 'C6: el buscador filtra mientras se escribe, sin perder el foco', nombres)
        pg.fill('#wzq', ''); pg.wait_for_timeout(150); pg.click('.wz .mcat[data-c=museo]'); pg.wait_for_timeout(150)
        nombres = pg.evaluate("[...document.querySelectorAll('#mustbox .mrow .mname')].map(x => x.innerText.trim())")
        chk('Museo del Prado' in nombres and 'Palacio Real' not in nombres and pg.is_checked('.mrow input[value="m-prado"]'), 'C6: una categoría muestra solo sus lugares y conserva lo marcado', nombres[:4])
        chk(txt(pg, '#wzsave') == 'Guardar selección', 'C6: botón «Guardar selección»', txt(pg, '#wzsave'))
        wz_guardar(pg)
        chk(txt(pg, '#mustbtn') == 'Imprescindibles Museo del Prado', 'C6: la fila muestra lo elegido', txt(pg, '#mustbtn'))
        wz_sub(pg, '#mustbtn', 'pick')
        # dibujo de Franco: al volver a entrar, lo ya elegido va primero (el Prado está entre los museos, después de 60 monumentos: sin esto no se ve)
        orden = pg.evaluate("[...document.querySelectorAll('#mustbox .mrow')].slice(0, 2).map(r => [r.querySelector('.mname').innerText.trim(), r.querySelector('input').checked])")
        chk(orden[0] == ['Museo del Prado', True] and orden[1][1] is False, 'C6: al volver a entrar, lo ya elegido aparece primero en la lista', orden)
        pg.check('.mrow input[value="m-palacio"]'); pg.wait_for_timeout(120)
        orden2 = pg.evaluate("[...document.querySelectorAll('#mustbox .mrow')].slice(0, 2).map(r => r.querySelector('.mname').innerText.trim())")
        chk(orden2 == [orden[0][0], orden[1][0]], 'C6: y las filas no cambian de lugar mientras se marca (no saltan bajo el dedo)', [orden2, orden])
        pg.click('.wzback'); pg.wait_for_timeout(200)
        chk(txt(pg, '#mustbtn') == 'Imprescindibles Museo del Prado', 'C6: la flecha sale sin guardar la selección', txt(pg, '#mustbtn'))
        # lugares a excluir
        wz_sub(pg, '#exclbtn', 'pick')
        cats = pg.evaluate("[...document.querySelectorAll('.wz .mcats:not(.mcities) .mcat')].map(x => x.innerText.replace(/\\s+/g, ' ').trim())")
        chk(txt(pg, '.wzh1') == 'Lugares a excluir' and txt(pg, '.wzsub') == 'Elegí qué lugares dejar afuera del plan.' and cats[-1] == 'Paseos a pie', 'C7: «Lugares a excluir» · «Elegí qué lugares dejar afuera del plan.», también con paseos a pie', [txt(pg, '.wzh1'), cats])
        pg.check('.mrow input[value="m-bernabeu"]'); pg.check('.mrow input[value="m-prado"]'); wz_guardar(pg)
        # (ronda 2 de la revisión: la alternativa anterior dejaba pasar que faltara el segundo excluido; ahora tienen que estar los dos)
        chk(txt(pg, '#exclbtn').startswith('Lugares a excluir ') and 'Museo del Prado' in txt(pg, '#exclbtn') and 'Bernabéu' in txt(pg, '#exclbtn'), 'C7: la fila muestra los excluidos', txt(pg, '#exclbtn'))
        chk(txt(pg, '#mustbtn') == 'Imprescindibles Ninguno', 'C7: un lugar no puede estar en las dos listas: al excluirlo deja de ser imprescindible', txt(pg, '#mustbtn'))
        wz_elegir(pg, 'must', ['m-prado'])
        chk(txt(pg, '#mustbtn') == 'Imprescindibles Museo del Prado' and 'Prado' not in txt(pg, '#exclbtn'), 'C7: y al revés', [txt(pg, '#mustbtn'), txt(pg, '#exclbtn')])
        # excursiones
        wz_sub(pg, '#excbtn', 'exc')
        ex = pg.evaluate("[...document.querySelectorAll('.wz .wzexc')].map(l => [l.innerText.replace(/\\s+/g, ' ').trim(), l.querySelector('input').type, l.querySelector('input').checked])")
        chk(txt(pg, '.wzh1') == 'Excursiones de día completo' and 'Cada excursión ocupa un día del viaje.' in cuerpo(pg) and 'Desde Madrid' in cuerpo(pg), 'C8: «Excursiones de día completo» · «Desde Madrid» · «Cada excursión ocupa un día del viaje.»', cuerpo(pg)[:120])
        chk([e[0] for e in ex] == ['Ninguna', 'Toledo', 'Segovia', 'Monasterio de El Escorial'] or sorted(e[0] for e in ex) == sorted(['Ninguna', 'Toledo', 'Segovia', 'Monasterio de El Escorial']), 'C8: «Ninguna» y las excursiones de la ciudad', ex)
        chk(all(e[1] == 'checkbox' for e in ex) and [e[2] for e in ex if e[0] == 'Ninguna'] == [True], 'C8: con casillas; sin nada elegido está marcada «Ninguna»', ex)
        pg.check('.w_exc[value="m-toledo"]'); pg.wait_for_timeout(100)
        chk(txt(pg, '.wzcount') == '1 excursión seleccionada' and not pg.is_checked('#w_exc_none'), 'C8: «1 excursión seleccionada» y «Ninguna» se desmarca', txt(pg, '.wzcount'))
        pg.check('.w_exc[value="m-segovia"]'); pg.wait_for_timeout(100)
        chk(txt(pg, '.wzcount') == '2 excursiones seleccionadas', 'C8: «2 excursiones seleccionadas»', txt(pg, '.wzcount'))
        pg.check('#w_exc_none'); pg.wait_for_timeout(100)
        chk(not pg.is_checked('.w_exc[value="m-toledo"]') and not pg.is_checked('.w_exc[value="m-segovia"]') and txt(pg, '.wzcount') == 'Ninguna excursión seleccionada', 'C8: «Ninguna» desmarca las demás', txt(pg, '.wzcount'))
        pg.check('.w_exc[value="m-toledo"]'); wz_guardar(pg)
        chk(txt(pg, '#excbtn') == 'Excursiones de día completo Toledo', 'C8: la fila muestra la excursión elegida', txt(pg, '#excbtn'))
        # solo visitas gratuitas
        pg.check('#w_free'); pg.wait_for_selector('#dlgback.open'); pg.wait_for_timeout(200)
        chk('¿Incluir visitas exteriores?' in txt(pg, '#dlg'), 'C9: al encender «Solo visitas gratuitas» se pregunta por las visitas exteriores', txt(pg, '#dlg')[:60])
        pg.click('#dlgYes'); pg.wait_for_timeout(250)
        nota = txt(pg, '#w_freenote')
        chk('Se mantienen tus imprescindibles y las entradas ya compradas' in nota and 'visitas exteriores' in nota, 'C9: debajo aclara que se mantienen imprescindibles y entradas compradas, y que incluye visitas exteriores', nota)
        pg.uncheck('#w_free'); pg.wait_for_timeout(150)
        chk(txt(pg, '#w_freenote') == '', 'C9: al apagarlo, la aclaración se va', txt(pg, '#w_freenote'))
        # tope diario por persona
        wz_sub(pg, '#capbtn', 'cap')
        op = pg.evaluate("[...document.querySelectorAll('.wz input[name=w_capmode]')].map(i => [i.closest('label').innerText.replace(/\\s+/g, ' ').trim().split(' US$')[0], i.checked])")
        chk(txt(pg, '.wzh1') == 'Tope diario por persona' and txt(pg, '.wzsub') == 'Solo para entradas y visitas pagas.' and op == [['Sin tope', True], ['Definir un máximo', False]], 'C10: «Tope diario por persona» · «Solo para entradas y visitas pagas.» · «Sin tope» / «Definir un máximo»', [txt(pg, '.wzh1'), op])
        chk('No incluye comidas ni traslados. Se mantienen tus imprescindibles y las entradas ya compradas.' in cuerpo(pg), 'C10: la nota de qué incluye y qué se mantiene', cuerpo(pg))
        pg.check('input[name=w_capmode][value=max]'); pg.wait_for_timeout(120)
        chk(hay(pg, '#w_cap') and 'US$' in txt(pg, '.wz .bamt') and 'por día' in txt(pg, '.wz .bamt'), 'C10: «Definir un máximo» muestra el campo «US$ … por día»', txt(pg, '.wz .bamt'))
        pg.fill('#w_cap', '40'); pg.wait_for_timeout(120)
        chk('Para 2 personas: US$ 80 por día' in cuerpo(pg), 'C10: con 2 viajeros aclara el total del grupo (US$ 80)', cuerpo(pg))
        chk(txt(pg, '#wzsave') == 'Guardar tope', 'C10: botón «Guardar tope»')
        wz_guardar(pg)
        chk(txt(pg, '#capbtn') == 'Tope diario por persona US$ 40', 'C10: la fila muestra «US$ 40»', txt(pg, '#capbtn'))
        # límites de visitas por día
        wz_sub(pg, '#limbtn', 'lim')
        lim = pg.evaluate("[...document.querySelectorAll('.wz .wzstepper')].map(s => [s.closest('.wzline').innerText.replace(/\\s+/g, ' ').trim().split(' ')[0], s.querySelector('output').innerText.trim()])")
        chk(txt(pg, '.wzh1') == 'Límites de visitas por día' and txt(pg, '.wzsub') == 'Ajustá el máximo de cada categoría.' and lim == [['Monumentos', '7'], ['Museos', '5'], ['Parques', '5']], 'C11: «Límites de visitas por día»: Monumentos 7, Museos 5, Parques 5 (según tus intereses)', lim)
        como = pg.evaluate("[...document.querySelectorAll('.wz input[name=w_strict]')].map(i => [i.closest('label').innerText.replace(/\\s+/g, ' ').trim(), i.checked])")
        chk('Cómo aplicar los límites' in cuerpo(pg) and como == [['Flexibles Se pueden sumar 1 o 2 visitas cercanas.', True], ['Estrictos Nunca se supera el máximo.', False]], 'C11: «Cómo aplicar los límites»: Flexibles / Estrictos, con su aclaración', como)
        wz_contador(pg, 'monumento', 6); wz_contador(pg, 'parque', 0)
        chk(pg.is_disabled('.wzstepper[data-f=parque] [data-d="-1"]'), 'C11: un contador no baja de 0')
        pg.check('input[name=w_strict][value="1"]'); chk(txt(pg, '#wzsave') == 'Guardar límites', 'C11: botón «Guardar límites»'); wz_guardar(pg)
        chk(txt(pg, '#limbtn') == 'Límites de visitas por día Estrictos', 'C11: la fila pasa a «Estrictos»', txt(pg, '#limbtn'))
        v = pg.evaluate(VIOLETAS)
        chk(v == [], 'G: en el paso 3 no hay nada violeta', v)
        # generar: lo que recibe el armado
        pg.evaluate("window.__WZ_MS = 1"); wz_generar(pg)
        w = pg.evaluate("App._wz"); s = S(pg); a0 = w['args'][0]
        chk(a0['perDay'] == {'monumento': 6, 'museo': 5, 'parque': 0, 'tienda': 0, 'paseo': 1} and a0['slack'] is False, 'C12: el armado recibe los límites elegidos (6, 5, 0), paseos 1 y límites estrictos', [a0['perDay'], a0['slack']])
        chk(a0['must'] == ['m-prado'] and a0['excursions'] == ['m-toledo'] and 'm-bernabeu' in a0['exclude'], 'C12: y el imprescindible, la excursión y el excluido', [a0['must'], a0['excursions']])
        # (ronda 2 de la revisión: acá había una cuenta que comparaba el valor consigo mismo; se saca. Que el armado reciba el mismo tope que antes lo compara t67, caso por caso)
        chk(s['autoPrefs']['dayCap'] == {'amount': 80, 'cur': 'USD'} and a0['dayBudget'] > 0, 'C12: el tope se guarda como total del grupo (40 × 2 = 80), igual que antes', [s['autoPrefs']['dayCap'], a0['dayBudget']])
        chk(not pg.evaluate("document.querySelector('#modal').classList.contains('open')") and pg.evaluate("document.querySelector('.bnav button.active, .tabs button.active').dataset.tab") == 'trip' and len(s['assign']) > 0, 'C12: al terminar se cierra el asistente y se ve «Mi viaje» con el itinerario', len(s['assign']))
        chk(not errs, 'C: sin errores en la consola', errs[:2])
        pg.context.close()

    # ---------- D. Lo que queda guardado ----------
    @sec('D · tope por persona y horarios recordados')
    def _():
        pg, errs = mk(b, 390)
        pg.goto('http://localhost:5240/'); pg.evaluate("localStorage.setItem('viajes-settings-v1', JSON.stringify({cur: 'EUR'}))")
        setup(pg, *MAD, extra={**PD, 'budget': {'amount': None, 'cur': 'USD', 'people': 2, 'items': []}})
        wz_abrir(pg, 2, ms=1)
        wz_general(pg, desde='10:00', maxima='18:00'); wz_dia(pg, 1, desde='14:00', maxima=False); wz_dia(pg, 3, on=False)
        wz_seguir(pg); wz_tope(pg, 30); wz_generar(pg)
        w = pg.evaluate("App._wz"); s = S(pg)
        chk(s['autoPrefs']['dayCap'] == {'amount': 60, 'cur': 'EUR'} and w['args'][0]['dayBudget'] == 30, 'D1: tope de € 30 por persona con 2 viajeros: se guarda € 60 y el armado recibe 30 por persona', [s['autoPrefs']['dayCap'], w['args'][0]['dayBudget']])
        chk(s['autoPrefs'].get('hours') == {'v': 2, 'gen': {'from': 600, 'hard': True, 'until': 1080}, 'own': {'L:1': {'from': 840, 'hard': False, 'until': 1170}}}, 'D2: los horarios quedan guardados con el viaje: el general y el propio del Día 2', s['autoPrefs'].get('hours'))
        chk(s['limits'] == {'L:0': 1080, 'L:2': 1080, 'L:4': 1080} and s.get('starts', {}) == {}, 'D2: los días armados quedan con su «Hasta las 18:00» (el Día 2, según su ritmo; el Día 4 no se armó)', [s['limits'], s.get('starts')])
        chk(w['after'] == {'0': '10:00', '1': '14:00', '2': '10:00', '4': '10:00'}, 'D2: las visitas llevan su «no antes de las…» (10:00, y 14:00 el Día 2)', w['after'])
        sl = [(x['from'], x.get('until')) for x in w['args'][0]['slots']]
        chk(sl == [(600, 1080), (840, None), (600, 1080), (600, 1080)], 'D2: el armado recibe esos horarios', sl)
        # se cierra y se vuelve a abrir la app: el asistente recuerda todo
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
        wz_abrir(pg, 2)
        d = dias(pg)
        chk([x['on'] for x in d] == [False, False, False, True, False] and d[0]['hora'] == 'Queda como está', 'D3: al volver a abrir, los días ya armados quedan sin marcar («Queda como está») y el que faltaba, marcado', d)
        # para leer el horario de un día ya armado hay que marcarlo (sin marcar, la fila dice «Queda como está»)
        pg.check('.w_day[value="0"]'); pg.check('.w_day[value="1"]'); pg.wait_for_timeout(120)
        d = dias(pg)
        chk(pg.input_value('#wg_from') == '10:00' and pg.input_value('#wg_until') == '18:00' and hay(pg, '#wg_sinlim'), 'D3: al volver a abrir, el horario general sigue en 10:00 con límite a las 18:00', pg.input_value('#wg_from'))
        chk(d[1]['hora'] == 'Desde las 14:00' and d[1]['propio'] and d[0]['hora'] == '10:00 – 18:00' and not d[0]['propio'], 'D3: y el Día 2 conserva su horario propio (antes un «Desde las» de 09:30 o más tarde se perdía)', d[:2])
        wz_seguir(pg)
        chk(txt(pg, '#capbtn') == 'Tope diario por persona € 30', 'D4: el tope se muestra por persona (€ 30)', txt(pg, '#capbtn'))
        wz_cerrar(pg)
        # cambian los viajeros: el valor por persona queda fijo
        pg.evaluate("App.budget()"); pg.wait_for_timeout(300); pg.evaluate("App.bPeople(1)"); pg.wait_for_timeout(250); pg.evaluate("App.bPeople(1)"); pg.wait_for_timeout(250); pg.evaluate("App.close()")
        s = S(pg)
        chk(s['budget']['people'] == 4 and s['autoPrefs']['dayCap'] == {'amount': 120, 'cur': 'EUR'}, 'D5: al pasar de 2 a 4 viajeros, el total guardado sube a € 120 para que cada uno siga con € 30', [s['budget']['people'], s['autoPrefs']['dayCap']])
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)   # v58.70: en el celular el asistente queda esperando; con la página recargada se lee lo guardado (que se ponga al día sin recargar lo mira t88, G7)
        wz_abrir(pg, 3)
        chk(txt(pg, '#capbtn') == 'Tope diario por persona € 30', 'D5: el asistente sigue mostrando € 30 por persona', txt(pg, '#capbtn'))
        wz_sub(pg, '#capbtn', 'cap')
        chk(pg.input_value('#w_cap') == '30' and 'Para 4 personas: € 120 por día' in cuerpo(pg), 'D5: y su pantalla, 30 con «Para 4 personas: € 120 por día»', [pg.input_value('#w_cap'), cuerpo(pg)])
        pg.check('input[name=w_capmode][value=none]'); wz_guardar(pg)
        chk(txt(pg, '#capbtn') == 'Tope diario por persona Sin tope', 'D5: «Sin tope» lo quita', txt(pg, '#capbtn'))
        wz_cerrar(pg)
        # quitar el límite de un día desde Mi viaje: el asistente no lo vuelve a poner
        pg.evaluate("App.clearLimit(0)"); pg.wait_for_timeout(300)
        wz_abrir(pg, 2)
        pg.check('.w_day[value="0"]'); pg.check('.w_day[value="2"]'); pg.wait_for_timeout(120)   # días ya armados: se marcan para leer su horario
        d = dias(pg)
        chk(d[0]['hora'] == 'Desde las 10:00' and d[0]['propio'] and d[2]['hora'] == '10:00 – 18:00', 'D6: si se quita el «Hasta las…» del Día 1 desde Mi viaje, el asistente lo recuerda sin hora máxima', d[:3])
        chk(not errs, 'D: sin errores en la consola', errs[:2])
        pg.context.close()
        # un viaje de antes (sin horarios recordados): lo guardado por día se ve como horario propio
        pg, errs = mk(b, 390)
        setup(pg, *MAD, extra={**PD, 'limits': {'L:1': 900}, 'starts': {'L:1': 480, 'L:3': 450}})
        wz_abrir(pg, 2)
        d = dias(pg)
        chk(pg.input_value('#wg_from') == '09:00' and d[1]['hora'] == '08:00 – 15:00' and d[1]['propio'] and d[3]['hora'] == 'Desde las 07:30' and d[3]['propio'] and not d[0]['propio'], 'D7: viaje de antes: el Día 2 (08:00 a 15:00) y el Día 4 (07:30) se ven como horarios propios', d)
        chk(not errs, 'D7: sin errores en la consola', errs[:2])
        pg.context.close()

    # ---------- E. Varias ciudades ----------
    @sec('E · varias ciudades')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *MAD, extra={**PD, 'trip': DOS, 'transfers': TRF})
        wz_abrir(pg, 1)
        tabs = pg.evaluate("[...document.querySelectorAll('.wz .pftab')].map(x => [x.innerText.trim(), x.classList.contains('on')])")
        chk(tabs == [['Todas', True], ['Madrid', False], ['Roma', False]], 'E1: paso 1 con las pestañas «Todas / Madrid / Roma»', tabs)
        pg.click('.wz .pftab >> nth=2'); pg.wait_for_timeout(200); pg.click('.wzint[data-c=museo] .seg6 input[value="0"] + span'); pg.wait_for_timeout(100)
        wz_seguir(pg)
        s = S(pg)
        chk(s['cityPrefs'].get('roma', {}).get('interests', {}).get('museo') == 0 and s['prefs']['interests']['museo'] == 3, 'E1: lo que se cambia en la pestaña de Roma vale solo para Roma', [s['cityPrefs'], s['prefs']['interests']])
        # v58.71: arriba, «2 ciudades» y las fechas del viaje; cada ciudad con las suyas es el título de sus días
        ciu = pg.evaluate("[...document.querySelectorAll('#wzdays .wzciu')].map(h => [h.innerText.replace(/\\s+/g, ' ').trim(), h.nextElementSibling.querySelectorAll('.wday').length])")
        chk('2 ciudades · 19–24 ene' in txt(pg, '.wztrip') and ciu == [['Madrid 19–22 ene', 4], ['Roma 22–24 ene', 3]], 'E2: paso 2 con las dos ciudades y sus fechas', [txt(pg, '.wztrip'), ciu])
        filas = pg.evaluate("[...document.querySelectorAll('.wdays .wday')].map(w => w.innerText.replace(/\\s+/g, ' ').trim())")
        chk(len(filas) == 7 and filas[3].startswith('Vie 22') and filas[4].startswith('Vie 22'), 'E2: 7 jornadas (el 22 aparece en las dos ciudades), cada una debajo de su ciudad', filas)
        chk('se arma hasta las 11:00' in filas[3] and 'no queda tiempo para armar antes de las 19:30 (se arma desde las 18:30)' in filas[4] and dias(pg)[4]['hora'] == 'Sin tiempo',   # v58.72: con las 19:30 puestas queda una hora y no se arma nada: se dice (antes, «Desde las 18:30» y el día quedaba vacío)
             'E2: el día del traslado avisa hasta y desde cuándo se arma', [filas[3], filas[4]])
        wz_sub(pg, '#wzdates', 'dates')
        legs = pg.evaluate("[...document.querySelectorAll('.wz .wzrow[data-leg]')].map(x => x.innerText.replace(/\\s+/g, ' ').trim())")
        chk(txt(pg, '.wzh1') == 'Cambiar fechas' and len(legs) == 2 and 'Madrid' in legs[0] and '19–22 ene' in legs[0] and 'Roma' in legs[1], 'E3: «Cambiar fechas» con varias ciudades: una fila por ciudad', legs)
        pg.click('.wz .wzrow[data-leg] >> nth=1'); pg.wait_for_selector('#modal.calmodal', timeout=8000)
        chk('Roma' in txt(pg, '#modal'), 'E3: cada fila abre el calendario de su ciudad', txt(pg, '#modal')[:60])
        pg.evaluate("App.calBack()"); pg.wait_for_timeout(400)
        chk(wz_paso(pg) == [2, ''], 'E3: y se vuelve al paso 2', wz_paso(pg))
        wz_sub(pg, '#wzhotel', 'hotel')
        legs = pg.evaluate("[...document.querySelectorAll('.wz .wzrow[data-leg]')].map(x => x.innerText.replace(/\\s+/g, ' ').trim())")
        chk(len(legs) == 2 and 'Madrid' in legs[0] and 'Roma' in legs[1], 'E4: el alojamiento se carga por ciudad', legs)
        pg.click('.wzback'); pg.wait_for_timeout(150)
        wz_seguir(pg)
        chk(txt(pg, '.wzh1') == 'Últimos detalles' and '2 ciudades · 19–24 ene' in txt(pg, '.wzfoto'), 'E5: paso 3: «Últimos detalles» · «2 ciudades · 19–24 ene»', [txt(pg, '.wzh1'), txt(pg, '.wzfoto')])
        wz_sub(pg, '#mustbtn', 'pick')
        cities = pg.evaluate("[...document.querySelectorAll('.wz .mcities .mcat')].map(x => [x.innerText.trim(), x.classList.contains('active')])")
        chk(cities == [['Madrid', True], ['Roma', False]], 'E5: imprescindibles por ciudad', cities)
        pg.click('.wz .mcities .mcat >> nth=1'); pg.wait_for_timeout(200)
        chk(pg.get_attribute('#wzq', 'placeholder') == 'Buscar en Roma' and pg.evaluate("!!document.querySelector('.mrow input[value=\"r-coliseo\"]')"), 'E5: al pasar a Roma se buscan sus lugares', pg.get_attribute('#wzq', 'placeholder'))
        pg.check('.mrow input[value="r-coliseo"]'); wz_guardar(pg)
        chk(txt(pg, '#mustbtn') == 'Imprescindibles Coliseo', 'E5: y la fila muestra lo elegido', txt(pg, '#mustbtn'))
        wz_sub(pg, '#excbtn', 'exc')
        chk('Desde Madrid' in cuerpo(pg) and 'Desde Roma' in cuerpo(pg), 'E6: excursiones «Desde Madrid» y «Desde Roma»', cuerpo(pg)[:200])
        pg.click('.wzback'); pg.wait_for_timeout(150)
        chk(not errs, 'E: sin errores en la consola', errs[:2])
        pg.context.close()
        # falta el traslado: se pide al continuar el paso 2 (o se omite), como antes al generar
        pg, errs = mk(b, 390)
        setup(pg, *MAD, extra={**PD, 'trip': DOS})
        wz_abrir(pg, 2)
        pg.wait_for_timeout(420)   # el botón de abajo no responde en los primeros 0,4 s de cada pantalla (doble toque)
        # v58.63: se pide en una pantalla completa del asistente (subpantalla «tr»); hasta la v58.62 era un cartel
        pg.click('#wznext'); pg.wait_for_selector('.wz[data-sub="tr"]', timeout=8000); pg.wait_for_timeout(850)   # «Omitir traslado» no responde en los primeros 0,8 s
        chk('Madrid → Roma' in txt(pg, '#modal .wzh1') and wz_paso(pg) == [2, 'tr'], 'E7: si falta un traslado, se pide al continuar el paso 2', txt(pg, '#modal .wzh1')[:60])
        pg.click('#trskip'); pg.wait_for_timeout(500)
        d = dias(pg) if wz_paso(pg) == [2, ''] else []
        chk(wz_paso(pg) in ([2, ''], [3, '']) and S(pg)['transfers'].get('L1>L2') == {'skip': True}, 'E7: «Omitir traslado» lo deja anotado', [wz_paso(pg), S(pg)['transfers']])
        wz_ir(pg, 2); d = dias(pg)
        chk(not d[3]['on'] and not d[4]['on'] and 'Traslado omitido' in txt(pg, '.wday[data-k="3"]'), 'E7: y las dos jornadas del día del cambio quedan sin marcar, con su aviso', [d[3], d[4], txt(pg, '.wday[data-k="3"]')])
        chk(not errs, 'E7: sin errores en la consola', errs[:2])
        pg.context.close()

    # ---------- F. Anchos de pantalla ----------
    @sec('F · anchos')
    def _():
        for W, H, movil in ((320, 568, True), (360, 740, True), (390, 844, True), (1280, 800, False)):
            pg, errs = mk(b, W, H, movil)
            setup(pg, *MAD, extra=PD)
            wz_abrir(pg, 1)
            for paso, boton in ((1, '#wznext'), (2, '#wznext'), (3, '#wgo')):
                if paso > 1: wz_seguir(pg)
                chk(sin_desborde(pg), f'F · {W}: el paso {paso} no se sale de la pantalla', pg.evaluate("[document.documentElement.scrollWidth, document.querySelector('.wzbody').scrollWidth, document.querySelector('.wzbody').clientWidth]"))
                chk(pie_visible(pg, boton), f'F · {W}: paso {paso}: el botón de abajo se ve entero', caja(pg, boton))
                chk(pg.evaluate("(() => { const t = document.querySelector('.wztitle'); return t.scrollWidth <= t.clientWidth + 1 && t.getBoundingClientRect().height < 40; })()"), f'F · {W}: paso {paso}: el título entra en una línea')
            for fila, sub in (('#capbtn', 'cap'), ('#limbtn', 'lim'), ('#mustbtn', 'pick'), ('#excbtn', 'exc')):
                wz_sub(pg, fila, sub)
                chk(sin_desborde(pg) and pie_visible(pg, '#wzsave'), f'F · {W}: la subpantalla «{sub}» entra y su botón se ve entero', caja(pg, '#wzsave'))
                pg.click('.wzback'); pg.wait_for_timeout(120)
            if not movil:
                c = caja(pg, '.wz'); m = caja(pg, '#modal')
                chk(c['w'] <= 720 and abs((c['l'] + c['r']) / 2 - 640) <= 2 and abs(m['h'] - 800) <= 1, 'F · 1280: en una pantalla grande, el asistente es una columna centrada de alto completo', [c, m])
            chk(not errs, f'F · {W}: sin errores en la consola', errs[:2])
            pg.context.close()

    # ---------- H. Doble toque: el botón de abajo queda en el mismo lugar al cambiar de pantalla ----------
    @sec('H · doble toque')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *MAD, extra=PD)
        wz_abrir(pg, 1); pg.wait_for_timeout(450)
        pg.dblclick('#wznext'); pg.wait_for_timeout(500)
        chk(wz_paso(pg) == [2, ''], 'H1: un doble toque en «Continuar» avanza un solo paso (no saltea «Días y horarios»)', wz_paso(pg))
        pg.wait_for_timeout(450); pg.dblclick('#wznext'); pg.wait_for_timeout(700)
        chk(wz_paso(pg) == [3, ''] and pg.evaluate("!document.getElementById('thinking')") and S(pg)['assign'] == [], 'H2: en el paso 2, un doble toque llega al paso 3 y no genera el itinerario', [wz_paso(pg), len(S(pg)['assign'])])
        if wz_paso(pg) == [3, '']:
            wz_sub(pg, '#limbtn', 'lim'); pg.dblclick('#wzsave'); pg.wait_for_timeout(700)
            chk(wz_paso(pg) == [3, ''] and pg.evaluate("!document.getElementById('thinking')") and S(pg)['assign'] == [], 'H3: un doble toque en «Guardar límites» vuelve al paso 3 y no genera', [wz_paso(pg), len(S(pg)['assign'])])
            pg.wait_for_timeout(450); pg.click('#wgo'); pg.wait_for_selector('#thinking', timeout=8000)
            chk(True, 'H4: pasado ese instante, «Crear mi itinerario» responde')
            pg.wait_for_function("!document.getElementById('thinking')", timeout=120000)
        chk(not errs, 'H: sin errores en la consola', errs[:2])
        pg.context.close()

    # ---------- I. Cada paso entra (casi) en una pantalla, como en los dibujos de Franco ----------
    @sec('I · una pantalla por paso')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *MAD, extra=PD)
        def sobra(): return pg.evaluate("(() => { const b = document.querySelector('.wzbody'); return b.scrollHeight - b.clientHeight; })()")
        wz_abrir(pg, 1); s1 = sobra()
        alto = pg.evaluate("[...document.querySelectorAll('.wzint')].map(c => Math.round(c.getBoundingClientRect().height))")
        ritmo_abajo = caja(pg, '.wz .tiles')['b']; borde = caja(pg, '.wzbody')['b']
        wz_seguir(pg); s2 = sobra()
        renglones = pg.evaluate("document.querySelectorAll('.wdrow small').length")
        filas = pg.evaluate("[...document.querySelectorAll('.wday')].map(c => Math.round(c.getBoundingClientRect().height))")
        wz_seguir(pg); s3 = sobra()
        # v58.71: las medidas son las de las láminas aprobadas. El paso 1 lleva el nombre de cada interés arriba y sus seis botones separados abajo (93 px cada uno; antes 84): sin deslizar se ven
        # los cuatro intereses y el ritmo, y quedan abajo la caminata y «Movilidad». El paso 3 suma la foto, los títulos y «Todo listo para planificar»: se desliza un poco. El botón de abajo está siempre.
        chk(s1 <= 120 and ritmo_abajo <= borde, 'I1: en un teléfono de 390 × 844 se ven sin deslizar los cuatro intereses y el ritmo; el resto del paso 1 son 120 px como mucho', [s1, ritmo_abajo, borde])
        chk(len(alto) == 4 and max(alto) <= 94, 'I1: cada interés ocupa 94 px de alto como mucho', alto)
        chk(s2 <= 0, 'I2: el paso 2 entra entero, sin deslizar', s2)
        # v58.72: «Paseos a pie» viene prendido y debajo muestra «Máximo por día», como en la lámina aprobada: un renglón más (43 px)
        chk(s3 <= 135, 'I2: el paso 3 se desliza 135 px como mucho', s3)
        chk(renglones == 0 and len(filas) == 5 and max(filas) <= 52, 'I3: en un viaje de una ciudad y sin visitas, cada día es un solo renglón («Mar 19»), como en el dibujo', [renglones, filas])
        chk(not errs, 'I: sin errores en la consola', errs[:2])
        pg.context.close()

    # ---------- G. Colores en los pasos 1 y 2 y en las subpantallas ----------
    @sec('G · colores')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *MAD, extra=PD)
        wz_abrir(pg, 1)
        chk(pg.evaluate(VIOLETAS) == [], 'G: paso 1: nada violeta', pg.evaluate(VIOLETAS))
        wz_seguir(pg)
        chk(pg.evaluate(VIOLETAS) == [], 'G: paso 2: ídem', pg.evaluate(VIOLETAS))
        wz_dia(pg, 0, propio=True, guardar=False)
        chk(pg.evaluate(VIOLETAS) == [] and estilo(pg, '#wznext', 'backgroundColor') == VERDE, 'G: con un día abierto: ídem, con «Continuar» en verde', pg.evaluate(VIOLETAS))
        wz_seguir(pg); wz_sub(pg, '#mustbtn', 'pick')
        chk(pg.evaluate(VIOLETAS) == [] and estilo(pg, '#wzsave', 'backgroundColor') == VERDE, 'G: imprescindibles: ídem, con «Guardar selección» en verde', pg.evaluate(VIOLETAS))
        chk(not errs, 'G: sin errores en la consola', errs[:2])
        pg.context.close()

    # ---------- J. Los filtros del mapa ----------
    # Antes de la v58.49 el asistente no pasaba por las preferencias (salvo la primera vez), así que no tocaba lo que la persona había elegido ver en el mapa.
    # Ahora el paso 1 se recorre siempre: pasar por él sin cambiar un interés no puede volver a prender (ni apagar) un filtro del mapa.
    # Sí lo acomoda, como siempre hizo Perfil, cuando un interés pasa a 0 («Nada») o deja de estar en 0.
    @sec('J · filtros del mapa')
    def _():
        FIL = "(() => { const f = JSON.parse(localStorage.getItem('viajes-v4')).filters; return [f.monumento, f.museo, f.parque]; })()"
        pg, errs = mk(b, 390)
        setup(pg, *MAD, extra=PD)
        pg.evaluate("App.filter('museo')"); pg.wait_for_timeout(250)
        chk(pg.evaluate(FIL) == [True, False, True], 'J0: (preparación) la persona apagó «Museos» en los filtros del mapa', pg.evaluate(FIL))
        wz_abrir(pg, 2)
        chk(pg.evaluate(FIL) == [True, False, True], 'J1: pasar por el paso 1 sin cambiar nada no vuelve a prender el filtro «Museos» del mapa', pg.evaluate(FIL))
        wz_ir(pg, 1); pg.click('.wz input[name=pf_pace][value=intenso] + span'); wz_seguir(pg)
        chk(pg.evaluate(FIL) == [True, False, True] and S(pg)['prefs']['pace'] == 'intenso', 'J2: cambiar otra preferencia (el ritmo) tampoco toca los filtros del mapa', [pg.evaluate(FIL), S(pg)['prefs']['pace']])
        wz_ir(pg, 1); pg.click('.wzint[data-c=parque] .seg6 input[value="0"] + span'); wz_seguir(pg)
        chk(pg.evaluate(FIL) == [True, False, False], 'J3: poner «Parques y jardines» en 0 apaga ese filtro (y solo ese)', pg.evaluate(FIL))
        wz_ir(pg, 1); pg.click('.wzint[data-c=parque] .seg6 input[value="2"] + span'); wz_seguir(pg)
        chk(pg.evaluate(FIL) == [True, False, True], 'J4: volver a darle interés lo prende; «Museos», que la persona apagó a mano, sigue apagado', pg.evaluate(FIL))
        wz_cerrar(pg)
        # al revés: un interés en 0 (su filtro arranca apagado) que la persona prendió a mano para mirar esos lugares en el mapa
        pg.evaluate("App.filter('museo')"); pg.wait_for_timeout(200)
        wz_abrir(pg, 1); pg.click('.wzint[data-c=monumento] .seg6 input[value="0"] + span'); wz_seguir(pg); wz_cerrar(pg)
        pg.evaluate("App.filter('monumento')"); pg.wait_for_timeout(250)
        chk(pg.evaluate(FIL) == [True, True, True] and S(pg)['prefs']['interests']['monumento'] == 0, 'J5: (preparación) «Monumentos» en 0, con su filtro prendido a mano', [pg.evaluate(FIL), S(pg)['prefs']['interests']])
        wz_abrir(pg, 2)
        chk(pg.evaluate(FIL) == [True, True, True], 'J6: pasar por el paso 1 sin cambiar nada tampoco apaga un filtro prendido a mano', pg.evaluate(FIL))
        chk(not errs, 'J: sin errores en la consola', errs[:2])
        pg.context.close()

    # ---------- K. Lo que marcó la revisión independiente (24/12/2026) ----------
    HN = {'type': 'FeatureCollection', 'features': [
      {'id': 'poi.9', 'text': 'Hotel Norte', 'place_name': 'Hotel Norte, Paseo de la Castellana 200, 28046 Madrid, España', 'geometry': {'type': 'Point', 'coordinates': [-3.6890, 40.4660]}}]}
    # K1/K2. El asistente cambia el viaje sin cerrarse (guardar o quitar el alojamiento): los días se calculan de nuevo. Antes «Sumar visitas desde las»
    # seguía con la hora de antes hasta cerrar y volver a abrir (con el alojamiento lejos, tus visitas terminan más tarde: 13:00 → 13:30).
    @sec('K · el asistente recalcula los días')
    def _():
        pg, errs = mk(b, 390)
        pg.route('**/api.maptiler.com/**', lambda r: r.fulfill(status=200, content_type='application/json', body=json.dumps(HN)))
        setup(pg, *MAD, assign=[{'uid': 'a', 'id': 'm-bernabeu', 'day': 0}, {'uid': 'b', 'id': 'm-rio', 'day': 0}, {'uid': 'c', 'id': 'm-palacio', 'day': 1}], extra=PD)
        def sumar(k=0):   # la hora de «Sumar visitas desde las» que el asistente ofrece para un día (por defecto, el día 1)
            wz_dia_abrir(pg, k); v = pg.input_value(f'#wd_fill_{k}'); wz_dia_abrir(pg, k, False); return v
        wz_abrir(pg, 2); pg.check('.w_day[value="0"]'); pg.wait_for_timeout(150)
        v0 = sumar()
        # lo que la persona ya eligió en otros días tiene que seguir igual después del recálculo: una hora cambiada a mano y un horario propio
        pg.check('.w_day[value="1"]'); pg.wait_for_timeout(150); wz_dia(pg, 1, sumar='16:00'); wz_dia(pg, 2, desde='08:30', maxima='15:00')
        wz_sub(pg, '#wzhotel', 'hotel'); pg.fill('#hq', 'Hotel Norte'); pg.click('.hsearch .btn'); pg.wait_for_selector('#hres .hopt', timeout=8000); pg.click('#hres .hopt >> nth=0'); pg.wait_for_timeout(300)
        wz_guardar(pg); pg.wait_for_timeout(300)
        v1 = sumar(); nota = txt(pg, '#wdaynote')
        d = dias(pg)
        chk([x['on'] for x in d] == [True, True, True, True, True] and sumar(1) == '16:00' and d[2]['hora'] == '08:30 – 15:00' and d[2]['propio'], 'K1: el recálculo conserva lo elegido: los días marcados, la hora de «Sumar visitas» cambiada a mano (16:00) y el horario propio (08:30 – 15:00)', [d, sumar(1)])
        wz_cerrar(pg); wz_abrir(pg, 2); pg.check('.w_day[value="0"]'); pg.wait_for_timeout(150)
        v2 = sumar()   # recién abierto: la hora que corresponde con el alojamiento ya guardado
        chk(v0 != v2 and S(pg)['trip']['legs'][0]['hotel'], 'K1 (preparación): con el alojamiento lejos, tus visitas del día 1 terminan más tarde', [v0, v2])
        chk(v1 == v2, 'K1: al guardar el alojamiento dentro del asistente, «Sumar visitas desde las» ya trae la hora nueva (sin cerrar y volver a abrir)', [v0, v1, v2])
        chk(('desde las ' + v2) in nota, 'K1: y el aviso de los días usa esa misma hora', nota)
        wz_sub(pg, '#wzhotel', 'hotel'); pg.click('#wzhclear'); pg.wait_for_timeout(400); pg.click('.wzback'); pg.wait_for_timeout(250)
        v3 = sumar()
        chk(v3 == v0 and not S(pg)['trip']['legs'][0]['hotel'], 'K2: al quitar el alojamiento, «Sumar visitas desde las» vuelve a la hora de antes', [v0, v3])
        chk(not errs, 'K1: sin errores en la consola', errs[:2])
        pg.context.close()

    # K3/K4. «Marcar todos» y «Quitar todos» actúan sobre lo que está a la vista. El asistente anterior tenía «Marcar todos / Quitar todos» por tipo de lugar;
    # el nuevo los había perdido, y su «Quitar todos» vaciaba la selección entera (también lo de otra ciudad, que no se ve).
    @sec('K · marcar todos')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *MAD, extra=PD)
        wz_abrir(pg, 3); wz_sub(pg, '#exclbtn', 'pick')
        filas = lambda: pg.evaluate("[...document.querySelectorAll('#exclbox .mrow input')].map(i => i.checked)")
        cuenta = lambda: txt(pg, '#wzcount span')
        chk(not hay(pg, '#wzall') and not hay(pg, '#wzclear'), 'K3: en «Todos», sin nada elegido, no hay «Marcar todos» ni «Quitar todos» (nunca se marca la ciudad entera de un toque)', txt(pg, '#wzcount'))
        pg.click('#exclbox .mrow:has(input[value="m-palacio"])'); pg.wait_for_timeout(150)   # uno suelto, de otro tipo
        pg.click('#wzcats .mcat[data-c="museo"]'); pg.wait_for_timeout(200)
        n = len(filas())
        chk(n >= 3 and not any(filas()) and hay(pg, '#wzall') and txt(pg, '#wzall') == 'Marcar todos' and not hay(pg, '#wzclear'), 'K3: dentro de un tipo de lugar se ofrece «Marcar todos»', [n, txt(pg, '#wzcount')])
        pg.click('#wzall'); pg.wait_for_timeout(200)
        chk(len(filas()) == n and all(filas()) and cuenta() == f'{n + 1} seleccionados', 'K3: «Marcar todos» marca todos los museos (y se suman al que ya estaba)', [filas(), txt(pg, '#wzcount')])
        chk(not hay(pg, '#wzall') and hay(pg, '#wzclear') and txt(pg, '#wzclear') == 'Quitar todos', 'K3: con todos marcados queda solo «Quitar todos»', txt(pg, '#wzcount'))
        pg.click('#wzclear'); pg.wait_for_timeout(200)
        chk(not any(filas()) and cuenta() == '1 seleccionado', 'K3: «Quitar todos» saca los museos y deja el lugar elegido en otro tipo', [filas(), txt(pg, '#wzcount')])
        foco = lambda: pg.evaluate("document.activeElement ? document.activeElement.id || document.activeElement.tagName : ''")
        pg.focus('#wzall'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
        chk(all(filas()) and foco() == 'wzclear', 'K3: con el teclado, después de «Marcar todos» el foco pasa a «Quitar todos» (el botón usado ya no está)', foco())
        pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
        chk(not any(filas()) and foco() == 'wzall' and cuenta() == '1 seleccionado', 'K3: y después de «Quitar todos», a «Marcar todos»', foco())
        chk(pg.evaluate("(() => { const c = document.querySelector('#wzcount'), n = c.querySelector('span'); return !c.hasAttribute('aria-live') && n.getAttribute('aria-live') === 'polite' && !n.querySelector('button'); })()"), 'K3: un lector de pantalla anuncia solo la cuenta («1 seleccionado»), sin leer los botones en cada cambio')
        pg.click('#wzcats .mcat[data-c="all"]'); pg.wait_for_timeout(150); pg.fill('#wzq', 'plaza'); pg.wait_for_timeout(250)
        m = len(filas())
        chk(m >= 2 and hay(pg, '#wzall'), 'K3: con una búsqueda también se ofrece «Marcar todos»', [m, txt(pg, '#wzcount')])
        pg.click('#wzall'); pg.wait_for_timeout(200)
        chk(all(filas()) and cuenta() == f'{m + 1} seleccionados', 'K3: y marca solo lo que coincide con la búsqueda', [filas(), txt(pg, '#wzcount')])
        pg.fill('#wzq', ''); pg.wait_for_timeout(250)
        chk(not hay(pg, '#wzall') and hay(pg, '#wzclear') and sum(filas()) == m + 1, 'K3: sin búsqueda ni tipo vuelve a quedar solo «Quitar todos»', [sum(filas()), txt(pg, '#wzcount')])
        wz_guardar(pg); wz_sub(pg, '#exclbtn', 'pick')
        chk(cuenta() == f'{m + 1} seleccionados' and sum(filas()) == m + 1, 'K3: «Guardar selección» guarda lo marcado de a varios', [cuenta(), sum(filas())])
        pg.click('#wzclear'); pg.wait_for_timeout(200)
        chk(cuenta() == 'Ninguno seleccionado' and not any(filas()), 'K3: en «Todos», «Quitar todos» saca todo lo de la ciudad', [cuenta(), sum(filas())])
        chk(sin_desborde(pg), 'K3: la fila de la cuenta no se sale de la pantalla')
        chk(not errs, 'K3: sin errores en la consola', errs[:2])
        pg.context.close()
        # dos ciudades: «Quitar todos» no toca lo elegido en la otra ciudad, y cada ciudad muestra cuántos lugares tiene elegidos
        pg, errs = mk(b, 320, 568)
        setup(pg, *MAD, extra={**PD, 'trip': DOS, 'transfers': TRF})
        wz_abrir(pg, 3); wz_sub(pg, '#mustbtn', 'pick')
        ciudades = lambda: pg.evaluate("[...document.querySelectorAll('.wz .mcities .mcat')].map(x => x.innerText.replace(/\\s+/g, ' ').trim())")
        chk(ciudades() == ['Madrid', 'Roma'], 'K4 (preparación): pestañas de ciudad, sin cuenta mientras no hay nada elegido', ciudades())
        pg.click('#mustbox .mrow >> nth=0'); pg.wait_for_timeout(150); pg.click('#mustbox .mrow >> nth=1'); pg.wait_for_timeout(150)
        pg.click('.wz .mcities .mcat >> nth=1'); pg.wait_for_timeout(250); pg.click('#mustbox .mrow >> nth=0'); pg.wait_for_timeout(150)
        chk(ciudades() == ['Madrid 2', 'Roma 1'] and txt(pg, '#wzcount span') == '3 seleccionados', 'K4: cada ciudad muestra cuántos lugares tiene elegidos', [ciudades(), txt(pg, '#wzcount')])
        pg.click('#wzclear'); pg.wait_for_timeout(200)
        chk(ciudades() == ['Madrid 2', 'Roma'] and txt(pg, '#wzcount span') == '2 seleccionados' and not hay(pg, '#wzclear'), 'K4: «Quitar todos» saca lo de la ciudad que se está viendo y no toca lo de la otra', [ciudades(), txt(pg, '#wzcount')])
        pg.click('.wz .mcities .mcat >> nth=0'); pg.wait_for_timeout(250)
        chk(pg.evaluate("document.querySelectorAll('#mustbox .mrow input:checked').length") == 2 and hay(pg, '#wzclear'), 'K4: en Madrid siguen marcados sus dos lugares', txt(pg, '#wzcount'))
        pg.click('#wzcats .mcat >> nth=1'); pg.wait_for_timeout(200); pg.click('#mustbox .mrow >> nth=0') if not pg.evaluate("document.querySelector('#mustbox .mrow input').checked") else None; pg.wait_for_timeout(150)
        chk(sin_desborde(pg) and pg.evaluate("(() => { const c = document.querySelector('#wzcount'); return c.scrollWidth <= c.clientWidth + 1; })()"), 'K4 · 320: con «Marcar todos» y «Quitar todos» a la vez, la fila de la cuenta entra en la pantalla', txt(pg, '#wzcount'))
        chk(not errs, 'K4: sin errores en la consola', errs[:2])
        pg.context.close()

    # K5. Paso 3: la tarjeta de «Lugares a excluir» sin aire de más (una regla vieja de estilo le dejaba 8 px en blanco arriba de la fila)
    # K6. Paso 2: el renglón de abajo de cada día («3 visitas seleccionadas») se lee entero y en una línea: antes se cortaba con «…» al lado de la hora.
    # v58.71: ese renglón ya no repite el número de día ni la ciudad (los días van agrupados por ciudad, con su título).
    @sec('K · estilos')
    def _():
        for W, H in ((320, 568), (360, 740), (390, 844)):
            pg, errs = mk(b, W, H)
            setup(pg, *MAD, assign=[{'uid': 'a', 'id': 'm-prado', 'day': 0}, {'uid': 'b', 'id': 'm-retiro', 'day': 0}, {'uid': 'c', 'id': 'm-reina', 'day': 0}, {'uid': 'd', 'id': 'm-palacio', 'day': 1}], extra={**PD, 'trip': DOS, 'transfers': TRF})
            wz_abrir(pg, 2)
            r = pg.evaluate("[...document.querySelectorAll('.wday')].map(w => { const s = w.querySelector('small'), n = w.querySelector('.wdrow b'), t = w.querySelector('.wdtime'), rn = n.getBoundingClientRect(), rt = t.getBoundingClientRect(); return { txt: s ? s.innerText.trim() : '', corta: s ? s.scrollWidth > s.clientWidth + 1 || s.getBoundingClientRect().height > 22 : false, nombre: n.scrollWidth > n.clientWidth + 1, linea: Math.abs((rn.top + rn.bottom) / 2 - (rt.top + rt.bottom) / 2) < 6, alto: w.querySelector('.wdrow').getBoundingClientRect().height }; })")
            chk(r and r[0]['txt'] == '3 visitas seleccionadas' and r[1]['txt'] == '1 visita seleccionada' and txt(pg, '.wzciu') == 'Madrid 19–22 ene', f'K6 · {W} (preparación): el renglón dice las visitas; la ciudad está en el título', [x['txt'] for x in r])
            chk(not any(x['corta'] or x['nombre'] for x in r), f'K6 · {W}: ningún renglón de los días se corta ni se parte en dos', [[x['txt'], x['corta'], x['nombre']] for x in r if x['corta'] or x['nombre']])
            chk(all(x['linea'] and x['alto'] >= 48 for x in r), f'K6 · {W}: la hora queda en la línea del día y la fila mide al menos 48 px', [[x['linea'], x['alto']] for x in r])
            tam = pg.evaluate("[...document.querySelectorAll('.wday')].map(w => [getComputedStyle(w.querySelector('.wdtime')).fontSize, getComputedStyle(w.querySelector('.wdrow b')).fontSize, w.querySelectorAll('.wdtime *').length])")
            chk(len(tam) >= 4 and len({a for a, _, _ in tam}) == 1 and all(float(a[:-2]) < float(c[:-2]) and n == 0 for a, c, n in tam), f'K6 · {W}: el horario de cada día va todo del mismo tamaño, más chico que el nombre del día', tam[:3])
            chk(sin_desborde(pg), f'K6 · {W}: el paso 2 no se sale de la pantalla')
            if W == 390:
                wz_seguir(pg)
                # v58.71: las tres filas de «Lugares» van en una tarjeta. La de «Lugares a excluir» tiene que medir lo mismo que la de «Imprescindibles» y venir pegada debajo
                m, e = caja(pg, '#mustbtn'), caja(pg, '#exclbtn')
                chk(estilo(pg, '#exclbtn', 'marginTop') == '0px' and 0 <= e['t'] - m['b'] <= 1.5 and abs(e['h'] - m['h']) <= 1.1, 'K5: la fila «Lugares a excluir» no tiene aire de más arriba (mide lo mismo que «Imprescindibles» y viene pegada debajo)', [estilo(pg, '#exclbtn', 'marginTop'), m, e])
            chk(not errs, f'K6 · {W}: sin errores en la consola', errs[:2])
            pg.context.close()

    # K7. «Señalar en el mapa»: cerrar otra ventana no corta el modo ni reabre el asistente; y si el asistente se abre de nuevo, su ✕ lo cierra.
    @sec('K · señalar en el mapa')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *MAD, extra=PD)
        wz_abrir(pg, 2); wz_sub(pg, '#wzhotel', 'hotel'); pg.click('#wzhmap'); pg.wait_for_timeout(500)
        chk(wz_paso(pg) is None and hay(pg, '.banner') and 'alojamiento' in txt(pg, '.banner'), 'K7 (preparación): «Señalar en el mapa» deja el mapa con su aviso', txt(pg, '.banner'))
        pg.evaluate("App.cityMenu()"); pg.wait_for_timeout(300)
        chk(pg.evaluate("document.querySelector('#modal').classList.contains('open')") and 'Tu viaje' in txt(pg, '#modal'), 'K7 (preparación): se abre otra ventana (el menú de ciudades)', txt(pg, '#modal')[:40])
        pg.click('#modal .mclose'); pg.wait_for_timeout(400)
        chk(wz_paso(pg) is None and hay(pg, '.banner') and 'alojamiento' in txt(pg, '.banner'), 'K7: cerrar esa ventana no reabre el asistente ni corta «Señalar en el mapa»', [wz_paso(pg), txt(pg, '.banner')])
        pg.evaluate("App.cancelModes()"); pg.wait_for_timeout(500)
        chk(wz_paso(pg) == [2, ''], 'K7: «Cancelar» sigue volviendo al paso 2', wz_paso(pg))
        chk(not errs, 'K7: sin errores en la consola', errs[:2])
        pg.context.close()
        pg, errs = mk(b, 1280, 800, False)
        setup(pg, *MAD, extra=PD)
        wz_abrir(pg, 2); wz_sub(pg, '#wzhotel', 'hotel'); pg.click('#wzhmap'); pg.wait_for_timeout(500)
        # el calendario abierto desde otro lado (en una pantalla grande «Destinos» queda a la vista): ni «Cancelar» ni «Confirmar» reabren el asistente
        pg.evaluate("App.legDates('trip', 'L')"); pg.wait_for_selector('#modal.calmodal', timeout=8000); pg.wait_for_timeout(200)
        pg.evaluate("App.calBack()"); pg.wait_for_timeout(400)
        chk(wz_paso(pg) is None and hay(pg, '.banner') and 'alojamiento' in txt(pg, '.banner'), 'K7: «Cancelar» de un calendario abierto desde otro lado no reabre el asistente ni corta «Señalar en el mapa»', [wz_paso(pg), txt(pg, '.banner')])
        pg.evaluate("App.legDates('trip', 'L')"); pg.wait_for_selector('#modal.calmodal', timeout=8000); pg.wait_for_timeout(200)
        pg.evaluate("App.calOk()"); pg.wait_for_timeout(500)
        chk('Fechas de Madrid actualizadas' in aviso(pg), 'K7 (preparación): «Confirmar» de ese calendario guardó las fechas', aviso(pg))
        chk(wz_paso(pg) is None and hay(pg, '.banner') and 'alojamiento' in txt(pg, '.banner'), 'K7: «Confirmar» tampoco reabre el asistente ni corta «Señalar en el mapa»', [wz_paso(pg), txt(pg, '.banner')])
        pg.evaluate('App.wizard()'); pg.wait_for_selector('.wz[data-step="1"]', timeout=8000); pg.wait_for_timeout(300)
        chk(not hay(pg, '.banner'), 'K7: abrir de nuevo el asistente termina «Señalar en el mapa» (no queda el aviso detrás)', txt(pg, '.banner'))
        wz_cerrar(pg)
        chk(wz_paso(pg) is None, 'K7: y la ✕ lo cierra de una (no se vuelve a abrir solo)', wz_paso(pg))
        chk(not errs, 'K7 · 1280: sin errores en la consola', errs[:2])
        pg.context.close()

    # K8. Al redibujar la misma pantalla, el foco queda donde estaba (teclado y lectores de pantalla): opciones del tope y pestañas de preferencias
    @sec('K · foco')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, *MAD, extra={**PD, 'trip': DOS, 'transfers': TRF})
        wz_abrir(pg, 1); pg.click('.wz .pftab >> nth=1'); pg.wait_for_timeout(250)
        chk(pg.evaluate("(() => { const a = document.activeElement; return !!a && a.classList.contains('pftab') && a.classList.contains('on') && a.innerText.trim().startsWith('Madrid'); })()"), 'K8: al cambiar de pestaña en el paso 1, el foco queda en la pestaña elegida', pg.evaluate("document.activeElement && (document.activeElement.tagName + '.' + document.activeElement.className)"))
        wz_ir(pg, 3); wz_sub(pg, '#capbtn', 'cap')
        pg.check('input[name=w_capmode][value=max]'); pg.wait_for_timeout(150); pg.check('input[name=w_capmode][value=none]'); pg.wait_for_timeout(200)
        chk(pg.evaluate("(() => { const a = document.activeElement; return !!a && a.name === 'w_capmode' && a.value === 'none' && a.checked; })()"), 'K8: al elegir «Sin tope», el foco queda en esa opción', pg.evaluate("document.activeElement && (document.activeElement.tagName + '.' + (document.activeElement.name || document.activeElement.className))"))
        chk(not errs, 'K8: sin errores en la consola', errs[:2])
        pg.context.close()

    b.close()
