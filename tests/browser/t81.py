# tiempo-maximo: 600
# v58.63 · El traslado a pantalla completa (pedido de Franco del 29/12/2026: «se ve como una ventana emergente, ¿se podrá hacer como pantalla completa?»).
# Antes: un cartel chico al continuar el paso 2 del asistente y una ventana al tocar «Cargar» o «Editar» en «Destinos». Ahora, en los dos lados, una pantalla
# completa con el mismo aspecto que el asistente: encabezado, cuerpo que se desliza y botones fijos abajo.
# A. En el asistente (dos ciudades el mismo día): ocupa toda la pantalla y ya no hay cartel; queda la barra de avance, sin «Paso N de 3»; las horas arrancan
#    vacías con «Elegir hora» (no se inventa un horario); la duración aparece sola; el botón principal es grande y «Omitir traslado» es secundario;
#    la flecha vuelve al paso 2 sin guardar; «Guardar y seguir» lleva al paso 3.
# B. «Omitir traslado» en el asistente: queda anotado y se sigue.
# C. Tres ciudades: «Traslado 1 de 2» y «Traslado 2 de 2»; el texto de omitir cambia si las ciudades no comparten el día; cada pantalla arranca vacía;
#    un doble toque no omite ni guarda dos traslados, ni genera el itinerario.
# D. Duración con la hora local de cada ciudad: París 10:00 → Londres 11:30 son 2 h 30, y la pantalla lo aclara.
# E. Desde «Destinos»: la misma pantalla, con «Guardar traslado», los datos opcionales y, al editar, «Eliminar traslado».
# F. En un celular chico (320 × 568) los dos botones se ven sin deslizar y nada se sale de la pantalla.
# Para correr una sola sección mientras se trabaja: T81_SOLO=C python3 tests/browser/t81.py
# En todas: sin errores de página.
import sys, json, re, os; sys.path.insert(0, '/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:700]))
SOLO = os.environ.get('T81_SOLO', '')
def sec(nombre):
    def deco(fn):
        if SOLO and nombre[0] not in SOLO: return
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:240])
    return deco

VERDE = 'rgb(15, 118, 110)'
def leg(i, c, a, b): return {'id': i, 'city': c, 'start': a, 'end': b, 'hotel': None}
DOS = [leg('L1', 'roma', '2027-01-19', '2027-01-21'), leg('L2', 'venecia', '2027-01-21', '2027-01-23')]                                             # comparten el 21
TRES = [leg('L1', 'roma', '2027-01-11', '2027-01-14'), leg('L2', 'florencia', '2027-01-15', '2027-01-17'), leg('L3', 'venecia', '2027-01-18', '2027-01-20')]   # cada una en sus días
PL = [leg('L1', 'paris', '2027-01-19', '2027-01-21'), leg('L2', 'londres', '2027-01-21', '2027-01-23')]
def viaje(pg, legs, transfers=None): setup(pg, legs[0]['city'], extra={'trip': {'city': legs[0]['city'], 'legs': legs}, 'transfers': transfers or {}})
def S(pg): return pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")
def tr(pg): return S(pg).get('transfers') or {}
def pedir(pg, primero=True):
    """Paso 2 del asistente → «Continuar»: como falta un traslado, se abre su pantalla. Espera el medio segundo en que los botones de abajo no responden."""
    if primero: wz_abrir(pg, 2, ms=4500)
    pg.wait_for_timeout(420); pg.click('#wznext'); pg.wait_for_selector('.wz[data-sub="tr"]', timeout=8000); pg.wait_for_timeout(450)
PANT = """(() => { const m = document.querySelector('#modal.open'), w = m && m.querySelector('.wz'); if (!w) return null;
  const vis = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const tx = s => { const e = w.querySelector(s); return vis(e) ? e.innerText.replace(/\\s+/g, ' ').trim() : null; };
  const r = m.getBoundingClientRect();
  return { completa: r.left <= 0.5 && r.top <= 0.5 && r.right >= innerWidth - 0.5 && r.bottom >= innerHeight - 0.5, cartel: document.querySelector('#dlgback').classList.contains('open'),
    sub: w.dataset.sub || '', orden: tx('.trord'), titulo: tx('.wzh1'), sale: tx('.wzsub'), barra: vis(w.querySelector('.wzprog .wzbar')), cabeza: tx('.wztitle'),
    tipos: w.querySelectorAll('input[name=trType]').length, dep: (w.querySelector('#trDep') || {}).value, arr: (w.querySelector('#trArr') || {}).value,
    elegir: [...w.querySelectorAll('.trph')].filter(vis).map(e => e.innerText.trim()), dur: tx('#trDur'), win: tx('#trWin'), err: tx('#trErr'),
    go: tx('#trgo'), skip: tx('#trskip'), del: tx('#trdel'), nota: tx('#trskipnote') }; })()"""
def pant(pg): return pg.evaluate(PANT)
def caja(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return {l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height}; }", sel)
def estilo(pg, sel, prop): return pg.evaluate("([s, p]) => { const e = document.querySelector(s); return e ? getComputedStyle(e)[p] : null; }", [sel, prop])
def sin_desborde(pg): return pg.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1 && (() => { const m = document.querySelector('#modal'); return !m || m.scrollWidth <= m.clientWidth + 1; })()")
def horas(pg, dep, arr):
    pg.fill('#trDep', dep); pg.fill('#trArr', arr); pg.wait_for_timeout(200)
def tiempos_sin_pisar(pg):
    return pg.evaluate("(() => { const q = s => document.querySelector(s).getBoundingClientRect(), a = q('#trDep'), c = q('#trArr'), g = q('.trtimes'); return a.right <= c.left - 4 && a.left >= g.left - 0.5 && c.right <= g.right + 0.5 && Math.abs(a.width - c.width) < 1 && a.height >= 44 && c.height >= 44; })()")

with sync_playwright() as p:
    b = browser(p); todos = []

    @sec('A · En el asistente: pantalla completa')
    def _():
        pg, errs = mk(b, 390, 844); todos.append(errs)
        viaje(pg, DOS); pedir(pg)
        x = pant(pg)
        chk(x and x['completa'] and not x['cartel'] and x['sub'] == 'tr' and wz_paso(pg) == [2, 'tr'], 'A: al continuar el paso 2 con un traslado sin cargar se abre una pantalla completa (ya no un cartel)', x)
        chk(x['barra'] and not re.search(r'Paso \d de 3', pg.inner_text('#modal')), 'A: queda la barra de avance, sin «Paso N de 3»')
        chk(x['titulo'] == 'Roma → Venecia' and x['orden'] is None and '21 de enero' in (x['sale'] or ''), 'A: dice de dónde a dónde y qué día sale; con un solo traslado no se numera', [x['titulo'], x['orden'], x['sale']])
        chk(x['tipos'] == 6 and x['dep'] == '' and x['arr'] == '' and x['elegir'] == ['Elegir hora', 'Elegir hora'] and x['dur'] is None and x['err'] is None, 'A: las horas arrancan vacías con «Elegir hora» (no se inventa un horario) y todavía no hay duración', x)
        chk('Salida' in pg.evaluate("document.querySelector('#trDep').labels[0].innerText") and 'Llegada' in pg.evaluate("document.querySelector('#trArr').labels[0].innerText"), 'A: cada hora tiene su nombre («Salida», «Llegada») para el lector de pantalla')
        chk(x['go'] == 'Guardar y seguir' and x['skip'] == 'Omitir traslado' and x['nota'] == 'Si lo omitís, el 21 de enero queda sin armar.', 'A: «Guardar y seguir», «Omitir traslado» y qué pasa si se omite (las dos ciudades comparten el 21)', [x['go'], x['skip'], x['nota']])
        g, s = caja(pg, '#trgo'), caja(pg, '#trskip')
        chk(g and s and g['h'] >= 50 and g['w'] >= 390 * 0.85 and estilo(pg, '#trgo', 'backgroundColor') == VERDE and estilo(pg, '#trskip', 'backgroundColor') != VERDE and s['h'] >= 44 and g['b'] <= s['t'] + 1 and s['b'] <= 844,
            'A: el botón principal es grande y verde; «Omitir traslado» va debajo, sin relleno, y los dos se ven sin deslizar', [g, s, estilo(pg, '#trskip', 'backgroundColor')])
        chk(tiempos_sin_pisar(pg) and sin_desborde(pg), 'A: «Salida» y «Llegada» no se pisan y nada se sale de la pantalla')
        pg.screenshot(path='/tmp/h8/s/v5863_asistente_vacio.png')
        # guardar sin horas: avisa y no guarda
        pg.click('#trgo'); pg.wait_for_timeout(300); x = pant(pg)
        chk(x['sub'] == 'tr' and x['err'] == 'Falta la hora de salida o la de llegada.' and not tr(pg), 'A: sin horas, «Guardar y seguir» avisa qué falta y no guarda nada', [x['err'], tr(pg)])
        # al enfocar un campo vacío se va su «Elegir hora» (en la computadora se escribe ahí mismo)
        pg.focus('#trDep'); pg.wait_for_timeout(100)
        chk(pant(pg)['elegir'] == ['Elegir hora'], 'A: al entrar a «Salida» se va su «Elegir hora» (queda el de «Llegada»)', pant(pg)['elegir'])
        horas(pg, '09:00', '13:00'); pg.evaluate("document.activeElement.blur()"); pg.wait_for_timeout(150); x = pant(pg)
        chk(x['elegir'] == [] and x['dur'] and '4 h' in x['dur'] and 'ada hora' not in x['dur'] and x['err'] is None, 'A: con 09:00 y 13:00 aparece «Duración: 4 h» y se van los «Elegir hora»', x)
        chk(x['win'] and '06:00' in x['win'] and '15:00' in x['win'], 'A: y dice hasta qué hora se arma en Roma y desde cuál en Venecia', x['win'])
        pg.screenshot(path='/tmp/h8/s/v5863_asistente_con_horas.png')
        pg.fill('#trArr', '08:00'); pg.wait_for_timeout(200); x = pant(pg)
        chk(x['err'] and 'después de la salida' in x['err'] and x['dur'] is None, 'A: si la llegada es antes que la salida, lo avisa y no muestra duración', x)
        # la flecha: vuelve al paso 2 sin guardar
        pg.click('.wzback'); pg.wait_for_timeout(300)
        chk(wz_paso(pg) == [2, ''] and not tr(pg) and pg.locator('#thinking').count() == 0, 'A: la flecha vuelve al paso 2 sin guardar ni armar', [wz_paso(pg), tr(pg)])
        # otra vez: arranca vacía (lo escrito antes se descartó) y «Guardar y seguir» lleva al paso 3
        pedir(pg, primero=False); x = pant(pg)
        chk(x['dep'] == '' and x['arr'] == '' and x['err'] is None, 'A: al volver a entrar arranca vacía', x)
        horas(pg, '09:00', '13:00'); pg.click('#trgo'); pg.wait_for_selector('.wz[data-step="3"]:not([data-sub])', timeout=8000); pg.wait_for_timeout(200)
        t = tr(pg).get('L1>L2') or {}
        chk(wz_paso(pg) == [3, ''] and t.get('depT') == '09:00' and t.get('arrT') == '13:00' and t.get('type') == 'tren' and t.get('arrDate') == '2027-01-21' and not t.get('skip'), 'A: «Guardar y seguir» guarda el traslado y pasa al paso 3', [wz_paso(pg), t])
        chk(not errs, 'A: sin errores de página', errs[:3])
        pg.context.close()

    @sec('B · Omitir en el asistente')
    def _():
        pg, errs = mk(b, 390, 844); todos.append(errs)
        viaje(pg, DOS); pedir(pg)
        pg.click('#trskip'); pg.wait_for_timeout(600)
        chk(tr(pg).get('L1>L2') == {'skip': True} and wz_paso(pg) in ([2, ''], [3, '']) and not pant(pg)['cartel'], 'B: «Omitir traslado» lo deja anotado y vuelve al asistente', [wz_paso(pg), tr(pg)])
        chk(not errs, 'B: sin errores de página', errs[:3])
        pg.context.close()

    @sec('C · Tres ciudades: «Traslado 1 de 2»')
    def _():
        pg, errs = mk(b, 390, 844); todos.append(errs)
        viaje(pg, TRES); pedir(pg); x = pant(pg)
        chk(x['orden'] == 'Traslado 1 de 2' and x['titulo'] == 'Roma → Florencia' and '14 de enero' in (x['sale'] or ''), 'C: el primero dice «Traslado 1 de 2», Roma → Florencia, y sale el 14', [x['orden'], x['titulo'], x['sale']])
        chk(x['nota'] == 'Si lo omitís, no se reserva tiempo para viajar.' and pg.locator('#trArrD option').count() == 2, 'C: con cada ciudad en sus días, el texto de omitir es el corto y se puede elegir el día de llegada', x['nota'])
        # doble toque en «Omitir traslado»: omite uno solo
        c = caja(pg, '#trskip'); pg.mouse.dblclick(c['l'] + c['w'] / 2, c['t'] + c['h'] / 2); pg.wait_for_timeout(600); x = pant(pg); t = tr(pg)
        chk(x and x['sub'] == 'tr' and x['orden'] == 'Traslado 2 de 2' and x['titulo'] == 'Florencia → Venecia' and t.get('L1>L2') == {'skip': True} and 'L2>L3' not in t, 'C: un doble toque en «Omitir traslado» omite uno solo y pasa al «Traslado 2 de 2»', [x and x['orden'], t])
        chk(x['dep'] == '' and x['arr'] == '' and x['elegir'] == ['Elegir hora', 'Elegir hora'] and x['err'] is None and x['dur'] is None, 'C: el segundo arranca vacío', x)
        horas(pg, '10:00', '11:40'); x = pant(pg)
        chk(x['dur'] and '1 h 40' in x['dur'], 'C: 10:00 → 11:40: «Duración: 1 h 40 min»', x['dur'])
        # doble toque en «Guardar y seguir»: guarda y pasa al paso 3, pero no llega a tocar «Generar itinerario», que queda en el mismo lugar
        c = caja(pg, '#trgo'); pg.mouse.dblclick(c['l'] + c['w'] / 2, c['t'] + c['h'] / 2); pg.wait_for_timeout(700); t = tr(pg)
        chk(wz_paso(pg) == [3, ''] and pg.locator('#thinking').count() == 0 and (t.get('L2>L3') or {}).get('depT') == '10:00' and (t.get('L2>L3') or {}).get('arrT') == '11:40', 'C: un doble toque en «Guardar y seguir» guarda y pasa al paso 3 sin generar el itinerario', [wz_paso(pg), t])
        chk(not errs, 'C: sin errores de página', errs[:3])
        pg.context.close()
        # guardando el primero: el segundo no hereda sus horas
        pg, errs = mk(b, 390, 844); todos.append(errs)
        viaje(pg, TRES); pedir(pg)
        pg.click('label.trkind >> nth=2'); horas(pg, '09:00', '10:35'); pg.click('#trgo'); pg.wait_for_timeout(600); x = pant(pg); t = tr(pg)
        chk(x and x['orden'] == 'Traslado 2 de 2' and x['dep'] == '' and x['arr'] == '' and x['dur'] is None and pg.evaluate("document.querySelector('input[name=trType]:checked').value") == 'tren',
            'C: después de guardar el primero, el segundo arranca vacío y en «Tren» (no hereda lo del anterior)', x)
        chk((t.get('L1>L2') or {}).get('type') == 'bus' and (t.get('L1>L2') or {}).get('depT') == '09:00' and 'L2>L3' not in t, 'C: el primero quedó guardado con su medio y sus horas', t)
        pg.click('.wzback'); pg.wait_for_timeout(300)
        chk(wz_paso(pg) == [2, ''] and 'L2>L3' not in tr(pg) and (tr(pg).get('L1>L2') or {}).get('depT') == '09:00', 'C: la flecha en el segundo vuelve al paso 2; el primero queda guardado y el segundo sin cargar', tr(pg))
        pedir(pg, primero=False); x = pant(pg)
        chk(x['orden'] == 'Traslado 2 de 2' and x['titulo'] == 'Florencia → Venecia', 'C: al continuar otra vez pide solo el que falta, y sigue siendo el «2 de 2»', [x['orden'], x['titulo']])
        chk(not errs, 'C: sin errores de página', errs[:3])
        pg.context.close()

    @sec('D · Duración con la hora de cada ciudad')
    def _():
        pg, errs = mk(b, 390, 844); todos.append(errs)
        viaje(pg, PL); pedir(pg)
        horas(pg, '10:00', '11:30'); x = pant(pg)
        chk(x['titulo'] == 'París → Londres' and x['dur'] and '2 h 30' in x['dur'] and 'Cada hora es la de su ciudad.' in x['dur'] and x['err'] is None, 'D: París 10:00 → Londres 11:30 son 2 h 30, y aclara que cada hora es la de su ciudad', x['dur'])
        pg.screenshot(path='/tmp/h8/s/v5863_paris_londres.png')
        chk(not errs, 'D: sin errores de página', errs[:3])
        pg.context.close()

    @sec('E · Desde «Destinos»')
    def _():
        pg, errs = mk(b, 390, 844); todos.append(errs)
        viaje(pg, DOS); pg.evaluate("App.tab('dest')"); pg.wait_for_timeout(400)
        pg.click('.trcard .btn'); pg.wait_for_selector('#trDep', timeout=8000); pg.wait_for_timeout(250); x = pant(pg)
        chk(x and x['completa'] and not x['cartel'] and pg.locator('#modal.open.trfull').count() == 1 and not x['barra'] and x['sub'] == '', 'E: «Cargar» abre la misma pantalla completa, sin barra de avance (no es un paso del asistente)', x)
        chk(x['cabeza'] == 'Traslado' and x['titulo'] == 'Roma → Venecia' and '21 de enero' in (x['sale'] or '') and x['elegir'] == ['Elegir hora', 'Elegir hora'], 'E: encabezado «Traslado», de dónde a dónde, y las horas vacías con «Elegir hora»', x)
        chk(x['go'] == 'Guardar traslado' and x['skip'] == 'Omitir traslado' and x['del'] is None and x['nota'] == 'Si lo omitís, el 21 de enero queda sin armar.', 'E: «Guardar traslado» y «Omitir traslado» con su aclaración', [x['go'], x['skip'], x['del'], x['nota']])
        chk(all(pg.locator(s).count() == 1 for s in ('#trRef', '#trNote', '#trPrice', '#trCur', '#trPSt')), 'E: siguen los datos opcionales (referencia, nota y costo)')
        g, s = caja(pg, '#trgo'), caja(pg, '#trskip')
        chk(g['h'] >= 50 and estilo(pg, '#trgo', 'backgroundColor') == VERDE and s['h'] >= 44 and s['b'] <= 844 and tiempos_sin_pisar(pg) and sin_desborde(pg), 'E: botón principal grande, «Omitir traslado» a la vista y nada se pisa ni se sale', [g, s])
        pg.screenshot(path='/tmp/h8/s/v5863_destinos_nuevo.png')
        pg.click('label.trkind >> nth=1'); horas(pg, '10:30', '12:05'); pg.fill('#trRef', 'FR 1234'); pg.click('#trgo'); pg.wait_for_timeout(600)
        t = tr(pg).get('L1>L2') or {}
        chk(pg.locator('#modal.open').count() == 0 and t.get('type') == 'avion' and t.get('depT') == '10:30' and t.get('arrT') == '12:05' and t.get('ref') == 'FR 1234', 'E: «Guardar traslado» guarda y cierra la pantalla', t)
        card = pg.locator('.trcard').inner_text()
        chk('10:30' in card and '12:05' in card and 'Editar' in card, 'E: la tarjeta de «Destinos» muestra las horas y pasa a «Editar»', card[:200])
        # editar: trae lo guardado, con la duración a la vista y «Eliminar traslado»
        pg.click('.trcard .btn'); pg.wait_for_selector('#trDep', timeout=8000); pg.wait_for_timeout(250); x = pant(pg)
        chk(x['dep'] == '10:30' and x['arr'] == '12:05' and x['elegir'] == [] and x['dur'] and '1 h 35' in x['dur'] and pg.input_value('#trRef') == 'FR 1234', 'E: al editar trae lo guardado y ya muestra «Duración: 1 h 35 min»', x)
        chk(x['go'] == 'Guardar traslado' and x['del'] == 'Eliminar traslado' and x['skip'] is None and x['nota'] is None, 'E: al editar, el botón secundario es «Eliminar traslado»', [x['go'], x['del'], x['skip'], x['nota']])
        pg.screenshot(path='/tmp/h8/s/v5863_destinos_editar.png')
        pg.fill('#trArr', '14:00'); pg.click('.wzback'); pg.wait_for_timeout(400)
        chk(pg.locator('#modal.open').count() == 0 and (tr(pg).get('L1>L2') or {}).get('arrT') == '12:05', 'E: la flecha cierra sin guardar lo cambiado', tr(pg))
        # con la pantalla del traslado cerrada, el asistente sigue andando (y con ella abierta no se confunde con el asistente)
        pg.evaluate("App.trOpen('L1>L2')"); pg.wait_for_selector('#trDep', timeout=8000); pg.wait_for_timeout(200)
        pg.click('#trdel'); pg.wait_for_timeout(500)
        chk(pg.locator('#modal.open').count() == 0 and 'L1>L2' not in tr(pg) and 'Cargar' in pg.locator('.trcard .btn').inner_text(), 'E: «Eliminar traslado» lo borra y la tarjeta vuelve a «Cargar»', tr(pg))
        pg.click('.trcard .btn'); pg.wait_for_selector('#trDep', timeout=8000); pg.wait_for_timeout(200)
        pg.click('#trskip'); pg.wait_for_timeout(500)
        chk(pg.locator('#modal.open').count() == 0 and tr(pg).get('L1>L2') == {'skip': True} and 'Omitido' in pg.locator('.trcard').inner_text(), 'E: «Omitir traslado» desde «Destinos» lo deja como omitido', tr(pg))
        chk(not errs, 'E: sin errores de página', errs[:3])
        pg.context.close()

    @sec('F · Celular chico (320 × 568)')
    def _():
        for donde in ('asistente', 'destinos'):
            pg, errs = mk(b, 320, 568); todos.append(errs)
            viaje(pg, TRES)
            if donde == 'asistente': pedir(pg)
            else:
                pg.evaluate("App.trOpen('L1>L2')"); pg.wait_for_selector('#trDep', timeout=8000); pg.wait_for_timeout(250)
            x = pant(pg); g, s, n = caja(pg, '#trgo'), caja(pg, '#trskip'), caja(pg, '#trskipnote')
            chk(x['completa'] and g and s and n and g['h'] >= 48 and s['h'] >= 44 and g['l'] >= 0 and g['r'] <= 320.5 and n['b'] <= 568.5 and g['t'] >= 568 * 0.45, f'F: ({donde}) los dos botones y la aclaración se ven sin deslizar, abajo', [g, s, n])
            chk(tiempos_sin_pisar(pg) and sin_desborde(pg), f'F: ({donde}) «Salida» y «Llegada» no se pisan y nada se sale de la pantalla')
            enteros = pg.evaluate("[...document.querySelectorAll('#modal .wzh1, #modal .trord, #modal .wzsub, #modal #trskipnote, #modal .trkind em')].filter(e => e.getClientRects().length).map(e => [e.innerText.trim().slice(0, 30), e.scrollWidth <= e.clientWidth + 1])")
            chk(all(e[1] for e in enteros), f'F: ({donde}) los textos se leen enteros', enteros)
            horas(pg, '22:30', '07:00'); x = pant(pg)
            chk(pg.input_value('#trArrD') == '2027-01-15' and x['dur'] and '8 h 30' in x['dur'], f'F: ({donde}) un nocturno (22:30 → 07:00) pasa solo al día siguiente y dura 8 h 30', [pg.input_value('#trArrD'), x['dur']])
            cuerpo = pg.evaluate("(() => { const bd = document.querySelector('#modal .wzbody'), d = document.querySelector('#trDur').getBoundingClientRect(), f = document.querySelector('#modal .wzfoot').getBoundingClientRect(); bd.scrollTop = bd.scrollHeight; const u = bd.lastElementChild.getBoundingClientRect(); return [bd.scrollHeight >= bd.clientHeight, u.bottom <= f.top + 1]; })()")
            chk(cuerpo[1], f'F: ({donde}) deslizando se llega al final del contenido sin que lo tape el pie', cuerpo)
            pg.screenshot(path=f'/tmp/h8/s/v5863_320_{donde}.png')
            chk(not errs, f'F: ({donde}) sin errores de página', errs[:3])
            pg.context.close()

    chk(not any(todos), 'sin errores de página', [e for errs in todos for e in errs][:3])
    b.close()
