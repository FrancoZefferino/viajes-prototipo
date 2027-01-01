# tiempo-maximo: 900
# v58.48 · Inicio con viaje cargado y colores (definido con Franco el 23/12/2026, con sus capturas):
# v58.62 (dibujo y decisiones de Franco del 29/12/2026): con el viaje VACÍO Inicio pasó a ser el «Paso 2 de 3»: el título son las ciudades («Roma, Italia»), va afuera de la foto,
#    la pregunta es «Elegí cómo planificar tu viaje», las opciones se llaman «Planificación inteligente» y «Planificación manual», y ya no van «Resumen del viaje» ni «Presupuesto».
#    Lo que la sección A comprobaba del resumen (tres columnas, una línea por dato, a dónde lleva cada dato) se comprueba ahora en la B, donde el resumen sigue estando.
#    Y «Falta hotel» pasó a «Agregar hotel», sin color de alerta: puede no estar reservado todavía (antes iba marcado como aviso).
# A. Viaje vacío: foto más baja, «¿Cómo querés armar tu viaje?» sin recuadro, el inteligente en verde lleno y el manual en blanco con borde verde,
#    los botones alineados con la foto, el «Resumen del viaje» en tres columnas (ícono arriba y UNA línea de texto por dato, como en su dibujo) y sin «Siguiente paso».
# B. Con el itinerario armado: primero «Ver mi itinerario», las dos opciones de armado más chicas y «Siguiente paso» de vuelta.
# C. La tarjeta «Hoy · Día N» de Inicio se va solo cuando el día está libre.
# D. Colores: verde para avanzar; violeta, en ningún lado (v58.71, láminas aprobadas por Franco: «Crear mi itinerario» pasó a verde y el asistente perdió la estrellita).
import sys, datetime; sys.path.insert(0, '/tmp/h8')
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

VERDE, BLANCO, VIOLETA, VERDE_SUAVE, TINTA = 'rgb(15, 118, 110)', 'rgb(255, 255, 255)', 'rgb(115, 87, 232)', 'rgb(230, 244, 242)', 'rgb(20, 45, 56)'
ASG = [{'uid': f'a{i}', 'id': pid, 'day': d} for i, (pid, d) in enumerate([('r-coliseo', 0), ('r-foro', 0), ('r-panteon', 1), ('r-trevi', 1), ('r-navona', 2)])]
HOTEL = {'lat': 41.9028, 'lng': 12.4964, 'label': 'Hotel Roma'}
UTC = datetime.timezone.utc

def inicio(pg): pg.evaluate("App.tab('home')"); pg.wait_for_timeout(450)
def texto(pg): return pg.evaluate("document.querySelector('#pbody').innerText")
def caja(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return {l: r.left, r: r.right, t: r.top + scrollY, b: r.bottom + scrollY, w: r.width, h: r.height}; }", sel)
def estilo(pg, sel, prop): return pg.evaluate("([s, p]) => { const e = document.querySelector(s); return e ? getComputedStyle(e)[p] : null; }", [sel, prop])
def estilo_quieto(pg, sel, prop):
    """El mismo dato cuando ya dejó de cambiar. Los botones pasan de un color a otro en 0,15 s (.btn, en style.css): en una máquina lenta se leía el último paso de ese cambio
    (v58.69, en GitHub: rgb(114, 86, 231) en vez de rgb(115, 87, 232)). Espera a leer dos veces seguidas lo mismo, 2 segundos como mucho."""
    v = estilo(pg, sel, prop)
    for _ in range(10):
        pg.wait_for_timeout(200); antes, v = v, estilo(pg, sel, prop)
        if v == antes: break
    return v
def hay(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }", sel)
def pantalla(pg): return pg.evaluate("[...document.querySelector('.app').classList].filter(c => c.startsWith('scr-')).join(' ')")
def modal_abierto(pg): return pg.evaluate("document.querySelector('#modal').classList.contains('open')")
def sin_desborde(pg): return pg.evaluate("document.documentElement.scrollWidth - window.innerWidth") <= 0
def opciones(pg): return pg.evaluate("[...document.querySelectorAll('#howplan .choice')].map(b => [b.dataset.go, b.querySelector('b').innerText.trim(), (b.querySelector('small') && b.querySelector('small').getClientRects().length ? b.querySelector('small').innerText.trim() : '')])")
# el resumen: el texto de cada dato, en cuántas líneas quedó, dónde está su columna, si el ícono va arriba del texto y si el texto se ve entero (ni cortado ni salido de su columna)
RESUMEN = """(() => [...document.querySelectorAll('.sumcard .sumcol')].map(e => { const b = e.querySelector('b'), i = e.querySelector('.sumic'), r = document.createRange(); r.selectNodeContents(b);
  const cajas = [...r.getClientRects()].filter(x => x.width > 0), lineas = new Set(cajas.map(x => Math.round(x.top))).size, q = e.getBoundingClientRect(), qb = b.getBoundingClientRect(), qi = i ? i.getBoundingClientRect() : null;
  return {dato: e.dataset.sum, txt: e.innerText.replace(/\\s+/g, ' ').trim(), lineas, l: Math.round(q.left), r: Math.round(q.right), t: Math.round(q.top), aviso: b.classList.contains('warn'),
    icono_arriba: !!qi && qi.bottom <= qb.top + 1, entero: cajas.every(x => x.left >= q.left - 1 && x.right <= q.right + 1) && b.scrollWidth <= b.clientWidth + 1}; }))()"""
def en_columnas(res): return len(res) == 3 and all(abs(r['t'] - res[0]['t']) <= 1 for r in res) and res[0]['r'] <= res[1]['l'] + 1 and res[1]['r'] <= res[2]['l'] + 1 and all(r['icono_arriba'] for r in res)
def una_linea(res): return len(res) == 3 and all(r['lineas'] == 1 and r['entero'] for r in res)
# Todo lo que se ve en violeta (la vieja paleta «magic» y los lilas escritos a mano). Hasta la v58.70 había dos excepciones, el botón de armar (#wgo) y la estrellita del título (.ic.ai); ya no hay ninguna.
VIOLETAS = """(() => {
  const PAL = ['rgb(115, 87, 232)', 'rgb(91, 66, 201)', 'rgb(241, 238, 253)', 'rgb(221, 213, 248)', 'rgb(252, 251, 255)', 'rgb(244, 241, 255)', 'rgb(238, 240, 254)', 'rgb(236, 235, 251)', 'rgb(238, 234, 253)', 'rgb(241, 232, 250)', 'rgb(107, 63, 160)'];
  const out = new Set();
  for (const e of document.querySelectorAll('body *')) {
    if (!e.getClientRects().length) continue;
    const c = getComputedStyle(e); if (c.visibility === 'hidden') continue;
    const que = [];
    if (PAL.includes(c.backgroundColor)) que.push('fondo');
    if (PAL.some(p => c.backgroundImage.includes(p))) que.push('degradé');
    if (PAL.includes(c.color)) que.push('texto');
    if (PAL.includes(c.accentColor)) que.push('casilla');
    if (['Top', 'Right', 'Bottom', 'Left'].some(l => parseFloat(c['border' + l + 'Width']) > 0 && PAL.includes(c['border' + l + 'Color']))) que.push('borde');
    if (c.boxShadow.includes('115, 87, 232')) que.push('sombra');
    if (que.length) out.add(e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\\s+/).join('.') : '') + ' [' + que.join(', ') + ']');
  }
  return [...out].slice(0, 12);
})()"""
def violetas(pg): return pg.evaluate(VIOLETAS)
def es_violeta(css):
    import re, colorsys
    m = re.match(r'rgba?\((\d+), (\d+), (\d+)', css or '')
    if not m: return False
    r, g, b = (int(x) for x in m.groups())
    return max(r, g, b) - min(r, g, b) >= 6 and 235 <= colorsys.rgb_to_hls(r / 255, g / 255, b / 255)[0] * 360 <= 330
ETIQUETA = "s => { const e = [...document.querySelectorAll(s + ' .bdg.mine')].find(x => x.getClientRects().length); if (!e) return null; const c = getComputedStyle(e); return {txt: e.innerText.trim(), fondo: c.backgroundColor, texto: c.color}; }"
def sin_viaje(pg): pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(900)

with sync_playwright() as p:
    b = browser(p)

    # ---------- A. Inicio con el viaje vacío ----------
    for W, H, mobile in ((390, 844, True), (360, 740, True), (320, 640, True), (1280, 800, False)):
        @sec(f'A · {W}')
        def _():
            pg, errs = mk(b, W, H, mobile); t = f'A · {W}'
            setup(pg, 'roma', '2027-01-19', '2027-01-23'); inicio(pg)
            hero, foto, titulo = caja(pg, '#hero'), caja(pg, '#hero .herofoto'), caja(pg, '#hero h2')
            chk(foto is not None and 120 <= foto['h'] <= 200, f'{t}: la foto del viaje va limpia, en su propio recuadro (130 a 190 px de alto)', foto)
            chk(pg.evaluate("document.querySelector('#hero h2').innerText").strip() == 'Roma, Italia' and pg.evaluate("document.querySelector('#hero .herotxt p').innerText").strip() == '19–23 de enero · 5 días', f'{t}: el título son las ciudades («Roma, Italia») y debajo «19–23 de enero · 5 días»', pg.evaluate("document.querySelector('#hero .herotxt').innerText"))
            chk(titulo is not None and foto is not None and titulo['b'] <= foto['t'] + 1 and not hay(pg, '#hero .herofade'), f'{t}: …el título va afuera de la foto, arriba (ya no encima, con el degradé)', (titulo, foto))
            chk(hay(pg, '#hero .herofoto .heroimg') == hay(pg, '#hero .herocredit') and (not hay(pg, '#hero .herocredit') or (caja(pg, '#hero .herocredit')['t'] >= foto['b'] - 1 and pg.evaluate("document.querySelector('#hero .herocredit').innerText.trim()") == 'Foto: Wikimedia Commons')),
                f'{t}: …y el crédito «Foto: Wikimedia Commons» va debajo de la foto (solo si hay foto)')
            chk(estilo(pg, '#howplan h3', 'display') is not None and pg.evaluate("document.querySelector('#howplan h3').innerText.trim()") == 'Elegí cómo planificar tu viaje', f'{t}: el título es «Elegí cómo planificar tu viaje»')
            chk(pg.evaluate("(document.querySelector('#howplan > p') || {innerText: ''}).innerText.trim()") == 'Paso 2 de 3' and estilo(pg, '#howplan > p.paso', 'color') == VERDE, f'{t}: …con «Paso 2 de 3» arriba, en verde')
            marco = pg.evaluate("(() => { const c = getComputedStyle(document.querySelector('#howplan')); return [c.backgroundColor, c.borderTopWidth, c.borderLeftWidth, c.boxShadow, c.paddingLeft, c.paddingRight]; })()")
            chk(marco == ['rgba(0, 0, 0, 0)', '0px', '0px', 'none', '0px', '0px'], f'{t}: …sin recuadro alrededor (ni fondo, ni borde, ni sombra)', marco)
            op = opciones(pg)
            chk(op == [['smart', 'Planificación inteligente', 'Generá un itinerario adaptado a tus preferencias.'], ['manual', 'Planificación manual', 'Elegí tus visitas y organizá cada día.']], f'{t}: las dos opciones, en ese orden y con los textos nuevos', op)
            sm = [estilo(pg, '#howplan [data-go=smart]', k) for k in ('backgroundColor', 'color')]
            chk(sm == [VERDE, BLANCO], f'{t}: «Planificación inteligente» va en verde lleno, con letras blancas', sm)
            ma = [estilo(pg, '#howplan [data-go=manual]', k) for k in ('backgroundColor', 'borderTopColor', 'borderTopWidth')]
            chk(ma[:2] == [BLANCO, VERDE] and float(ma[2][:-2]) >= 1, f'{t}: «Planificación manual» va en blanco con borde verde', ma)
            chk(estilo(pg, '#howplan [data-go=manual] b', 'color') == TINTA and estilo(pg, '#howplan [data-go=manual] .chic', 'color') == VERDE, f'{t}: …con el título en tinta oscura y el ícono verde', (estilo(pg, '#howplan [data-go=manual] b', 'color'), estilo(pg, '#howplan [data-go=manual] .chic', 'color')))
            cs, cm = caja(pg, '#howplan [data-go=smart]'), caja(pg, '#howplan [data-go=manual]')
            chk(all(abs(c['l'] - foto['l']) <= 1 and abs(c['r'] - foto['r']) <= 1 for c in (cs, cm)), f'{t}: los dos botones quedan alineados con la foto (ni más anchos ni más angostos)', (foto, cs, cm))
            chk(cs['h'] >= 56 and cm['h'] >= 56 and cs['b'] <= cm['t'], f'{t}: …uno debajo del otro y de buen tamaño para el dedo', (cs, cm))
            chk(all(pg.evaluate("s => { const e = document.querySelector(s + ' small'); return !!e && e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().bottom <= document.querySelector(s).getBoundingClientRect().bottom; }", f'#howplan [data-go={k}]') for k in ('smart', 'manual')), f'{t}: …y la explicación de cada uno se lee entera, dentro del botón')
            chk(not hay(pg, '#seeplan'), f'{t}: con el viaje vacío no aparece «Ver mi itinerario»')
            tx = texto(pg)
            chk(not hay(pg, '.sumcard') and not hay(pg, '#budcard') and not any(k in tx for k in ('Resumen del viaje', '0 lugares', 'Falta hotel', 'Agregar hotel', 'Presupuesto')), f'{t}: sin «Resumen del viaje» ni «Presupuesto» (los días ya están arriba y lo demás está vacío; el presupuesto sigue en «Mi viaje»)')
            chk(pg.evaluate("document.querySelector('.nextstrip') === null") and 'Siguiente paso' not in tx, f'{t}: «Siguiente paso» no aparece con el viaje vacío')
            y = [c['t'] if c else None for c in (titulo, foto, caja(pg, '#howplan'))]
            chk(None not in y and y[0] < y[1] < y[2], f'{t}: orden: título, foto y «Elegí cómo planificar tu viaje»', y)
            chk(sin_desborde(pg), f'{t}: no se desborda a los costados')
            chk(violetas(pg) == [], f'{t}: en Inicio no queda nada violeta', violetas(pg))
            if W == 390:
                inicio(pg); pg.click('#howplan [data-go=manual]'); pg.wait_for_timeout(600)
                chk('scr-map' in pantalla(pg), f'{t}: «Planificación manual» sigue yendo al mapa', pantalla(pg))
                inicio(pg); pg.click('#howplan [data-go=smart]'); pg.wait_for_timeout(700)
                chk(modal_abierto(pg), f'{t}: «Planificación inteligente» sigue abriendo el armado')
            chk(not [e for e in errs if 'PAGEERR' in e], f'{t}: sin errores de página', errs[:2])
            pg.context.close()

    # ---------- B. Inicio con el itinerario armado ----------
    for W, H, mobile in ((390, 844, True), (320, 640, True), (1280, 800, False)):
        @sec(f'B · {W}')
        def _():
            pg, errs = mk(b, W, H, mobile); t = f'B · {W}'
            setup(pg, 'roma', '2027-01-19', '2027-01-23', ASG); inicio(pg)
            hero, ver, how = caja(pg, '#hero'), caja(pg, '#seeplan'), caja(pg, '#howplan')
            chk(ver is not None and 'Ver mi itinerario' in pg.evaluate("(document.querySelector('#seeplan') || {innerText: ''}).innerText"), f'{t}: con el itinerario armado aparece «Ver mi itinerario»')
            if ver is None: pg.context.close(); return
            chk(hero['b'] <= ver['t'] and ver['b'] <= how['t'], f'{t}: …primero, entre la foto y las opciones de armado', (hero, ver, how))
            chk([estilo(pg, '#seeplan', k) for k in ('backgroundColor', 'color')] == [VERDE, BLANCO] and ver['h'] >= 56, f'{t}: …en verde lleno y de buen tamaño', ver)
            chk(abs(ver['l'] - hero['l']) <= 1 and abs(ver['r'] - hero['r']) <= 1, f'{t}: …alineado con la foto', (hero, ver))
            op = opciones(pg)
            chk([o[:2] for o in op] == [['smart', 'Planificación inteligente'], ['manual', 'Planificación manual']] and pg.evaluate("document.querySelector('#howplan h3').innerText.trim()") == '¿Cómo querés armar tu viaje?' and not hay(pg, '#howplan .paso'), f'{t}: siguen las dos opciones de armado, bajo «¿Cómo querés armar tu viaje?» (sin «Paso 2 de 3»: el itinerario ya existe)', op)
            cs, cm = caja(pg, '#howplan [data-go=smart]'), caja(pg, '#howplan [data-go=manual]')
            chk(all(44 <= c['h'] <= 52 for c in (cs, cm)), f'{t}: …más chicas (44 a 52 px de alto; con el viaje vacío miden 56 o más)', (cs['h'], cm['h']))
            chk(all(abs(c['l'] - hero['l']) <= 1 and abs(c['r'] - hero['r']) <= 1 for c in (cs, cm)), f'{t}: …y alineadas con la foto', (hero, cs, cm))
            fondos = [estilo(pg, f'#howplan [data-go={k}]', 'backgroundColor') for k in ('smart', 'manual')]
            chk(VERDE not in fondos, f'{t}: …sin competir con «Ver mi itinerario» (ninguna va en verde lleno)', fondos)
            res = pg.evaluate(RESUMEN)
            chk('Resumen del viaje' in (pg.evaluate("(document.querySelector('.sumcard h3') || {innerText: ''}).innerText") or '') and pg.evaluate("document.querySelector('#hero h2').innerText").startswith('Tu viaje a Roma'), f'{t}: con el itinerario armado siguen «Tu viaje a Roma» y el «Resumen del viaje»')
            chk([r['txt'] for r in res] == ['5 días', '5 lugares', 'Agregar hotel'] and una_linea(res) and en_columnas(res), f'{t}: el resumen dice «5 días», «5 lugares» y «Agregar hotel» (v58.62: antes «Falta hotel»), una línea por dato y en columnas', res)
            chk(len(res) == 3 and not any(r['aviso'] for r in res), f'{t}: …y el hotel sin cargar ya no va marcado como aviso (es una invitación, no una alerta)', res)
            tx = texto(pg)
            chk(not any(k in tx for k in ('Duración', 'En tu viaje', 'Hotel pendiente', 'Falta hotel')) and 'Alojamiento' not in pg.evaluate("document.querySelector('.sumcard').innerText"), f'{t}: …sin los rótulos de antes («Duración», «En tu viaje», «Alojamiento», «Hotel pendiente», «Falta hotel»)')
            sigue = pg.evaluate("(() => { const q = s => document.querySelector(s), despues = (a, b) => !!a && !!b && !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING); return [despues(q('.sumcard'), q('#budcard')), despues(q('#budcard'), q('#nextbook'))]; })()")
            chk('Presupuesto' in tx and sigue == [True, True], f'{t}: debajo del resumen siguen el presupuesto y, después, el lugar de la próxima reserva', sigue)
            tira = pg.evaluate("(document.querySelector('.nextstrip') || {innerText: ''}).innerText")
            chk('Siguiente paso' in tira and 'Cargá tu alojamiento' in tira, f'{t}: con lugares vuelve «Siguiente paso» (acá: cargar el alojamiento)', tira)
            y = [c['t'] if c else None for c in (hero, ver, how, caja(pg, '.sumcard'), caja(pg, '#budcard'), caja(pg, '.nextstrip'))]
            chk(None not in y and y == sorted(y) and len(set(y)) == len(y), f'{t}: orden: foto, «Ver mi itinerario», opciones, resumen, presupuesto y «Siguiente paso»', y)
            chk(sin_desborde(pg), f'{t}: no se desborda a los costados')
            chk(violetas(pg) == [], f'{t}: nada violeta en Inicio con itinerario', violetas(pg))
            if W == 390:
                for dato, destino in (('days', 'scr-dest'), ('places', 'scr-trip')):
                    inicio(pg); pg.click(f'.sumcard .sumcol[data-sum={dato}]'); pg.wait_for_timeout(450)
                    chk(destino in pantalla(pg), f'{t}: tocar «{dato}» del resumen lleva a su pantalla ({destino})', pantalla(pg))
                inicio(pg); pg.click('.sumcard .sumcol[data-sum=hotel]'); pg.wait_for_timeout(600)
                chk('scr-dest' in pantalla(pg), f'{t}: tocar «Agregar hotel» lleva a cargar el alojamiento (scr-dest)', pantalla(pg))
                pg.evaluate("App.close()"); pg.wait_for_timeout(250); inicio(pg)
                pg.click('#seeplan'); pg.wait_for_timeout(500)
                chk('scr-trip' in pantalla(pg), f'{t}: «Ver mi itinerario» abre Mi viaje', pantalla(pg))
            chk(not [e for e in errs if 'PAGEERR' in e], f'{t}: sin errores de página', errs[:2])
            pg.context.close()

    @sec('B · hotel cargado y varias ciudades')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-19', '2027-01-23', ASG, HOTEL); inicio(pg)
        res = pg.evaluate(RESUMEN)
        chk([r['txt'] for r in res] == ['5 días', '5 lugares', 'Hotel cargado'] and not res[2]['aviso'] and una_linea(res) and en_columnas(res), 'B: con el hotel cargado el resumen dice «Hotel cargado», sin aviso', res)
        pg.context.close()
        # varias ciudades: se dice cuántos hoteles faltan (o que están todos), siempre en una línea y en columnas, también en la pantalla más angosta (los textos más largos del resumen)
        for W, H in ((390, 844), (360, 740), (320, 640)):
            # v58.62: «Faltan 2 hoteles» / «Falta 1 hotel» pasaron a «Agregar 2 hoteles» / «Agregar hotel», sin color de aviso. Y como el resumen ya no se muestra con el viaje
            # vacío, estos casos llevan lugares cargados (los cuatro de los dos primeros días).
            for hoteles, dice, aviso in (((None, None), 'Agregar 2 hoteles', False), ((HOTEL, None), 'Agregar hotel', False), ((HOTEL, HOTEL), 'Hoteles cargados', False)):
                pg, errs = mk(b, W, H)
                LG = {'city': 'roma', 'legs': [{'id': 'L1', 'city': 'roma', 'start': '2027-01-19', 'end': '2027-01-21', 'hotel': hoteles[0]}, {'id': 'L2', 'city': 'venecia', 'start': '2027-01-21', 'end': '2027-01-23', 'hotel': hoteles[1]}]}
                setup(pg, 'roma', '2027-01-19', '2027-01-21', ASG[:4], None, None, {'trip': LG, 'transfers': {'L1>L2': {'skip': True}}}); inicio(pg)
                res = pg.evaluate(RESUMEN)
                chk(len(res) == 3 and res[2]['txt'] == dice and res[2]['aviso'] == aviso and una_linea(res) and en_columnas(res), f'B · {W}: con dos ciudades y {sum(1 for h in hoteles if h)} hotel(es) cargado(s) dice «{dice}», en una línea', res)
                chk(sin_desborde(pg), f'B · {W}: …sin desbordar («{dice}»)')
                pg.context.close()

    # ---------- C. La tarjeta «Hoy · Día N» ----------
    @sec('C · hoy')
    def _():
        ahora = datetime.datetime(2027, 1, 19, 10, 0, tzinfo=UTC)
        # día libre: en Inicio no hay tarjeta…
        pg, errs = mk(b, 390, tz='Europe/Rome'); pg.clock.set_fixed_time(ahora)
        setup(pg, 'roma', '2027-01-19', '2027-01-23', [{'uid': 'a1', 'id': 'r-coliseo', 'day': 2}]); inicio(pg)
        chk(pg.locator('#livebar .livebar').count() == 0, 'C: con el día de hoy libre, Inicio no muestra la tarjeta «Hoy · Día 1»', pg.evaluate("document.querySelector('#livebar').innerText"))
        pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(250)
        chk(pg.locator('#livebar .livebar').count() == 0, 'C: …ni vuelve cuando la pantalla se refresca sola')
        pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(450)
        bar = pg.evaluate("(document.querySelector('#livebar') || {innerText: ''}).innerText")
        chk('Hoy' in bar and 'Día libre' in bar, 'C: …pero en Mi viaje sigue estando (es la entrada al Modo Viaje de ese día)', bar)
        chk(not [e for e in errs if 'PAGEERR' in e], 'C: sin errores de página (día libre)', errs[:2]); pg.context.close()
        # con visitas hoy: la tarjeta queda
        pg, errs = mk(b, 390, tz='Europe/Rome'); pg.clock.set_fixed_time(ahora)
        setup(pg, 'roma', '2027-01-19', '2027-01-23', ASG); inicio(pg)
        bar = pg.evaluate("(document.querySelector('#livebar') || {innerText: ''}).innerText")
        chk(pg.locator('#livebar .livebar').count() == 1 and 'Hoy' in bar and 'visitas hechas' in bar, 'C: con visitas cargadas para hoy, la tarjeta «Hoy · Día 1» queda en Inicio', bar)
        hero, liv, how = caja(pg, '#hero'), caja(pg, '#livebar .livebar'), caja(pg, '#seeplan')
        chk(liv is not None and how is not None and hero['b'] <= liv['t'] and liv['b'] <= how['t'], 'C: …entre la foto y «Ver mi itinerario»', (hero, liv, how))
        chk(violetas(pg) == [], 'C: …y nada violeta', violetas(pg))
        pg.context.close()
        # simulación sobre un día libre: la tarjeta queda (es la forma de terminar la simulación) y ya no es violeta
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-19', '2027-01-23', [{'uid': 'a1', 'id': 'r-coliseo', 'day': 2}])
        pg.evaluate("App.simStart()"); pg.wait_for_timeout(600)
        chk(violetas(pg) == [], 'C: el Modo Viaje en simulación no usa violeta', violetas(pg))
        pg.evaluate("App.close()"); pg.wait_for_timeout(300); inicio(pg)
        bar = pg.evaluate("(document.querySelector('#livebar') || {innerText: ''}).innerText")
        chk(pg.locator('#livebar .livebar.sim').count() == 1 and 'Simulación' in bar, 'C: en simulación la tarjeta se mantiene aunque el día esté libre', bar)
        chk(violetas(pg) == [] and estilo(pg, '#livebar .livebar.sim', 'backgroundColor') != estilo(pg, '.sumcard', 'backgroundColor'), 'C: …y se distingue sin usar violeta', (violetas(pg), estilo(pg, '#livebar .livebar.sim', 'backgroundColor')))
        pg.context.close()

    # ---------- D. Colores: verde para avanzar; violeta, en ningún lado ----------
    @sec('D · mapa, Mi viaje, Entradas, Perfil y Ajustes')
    def _():
        for W, H, mobile in ((390, 844, True), (1280, 800, False)):
            pg, errs = mk(b, W, H, mobile); t = f'D · {W}'
            setup(pg, 'roma', '2027-01-19', '2027-01-23', ASG, extra={'prefsDone': True})
            pg.evaluate("App.tab('map')"); pg.wait_for_timeout(700)
            if mobile:
                pl = pg.evaluate("(() => { const e = [...document.querySelectorAll('.mapacts button')].find(x => x.innerText.trim() === 'Planificar'); const c = e && getComputedStyle(e); return c ? [c.backgroundColor, c.color] : null; })()")
                chk(pl == [VERDE, BLANCO], f'{t}: «Planificar» del Mapa pasa a verde', pl)
            chk(violetas(pg) == [], f'{t}: nada violeta en el Mapa', violetas(pg))
            for tab, nombre in (('trip', 'Mi viaje'), ('tickets', 'Entradas'), ('settings', 'Ajustes'), ('profile', 'Perfil'), ('dest', 'Ciudades y fechas')):
                pg.evaluate(f"App.tab('{tab}')"); pg.wait_for_timeout(500)
                chk(violetas(pg) == [], f'{t}: nada violeta en {nombre}', violetas(pg))
            pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(400)
            chk(estilo(pg, '#pbody .pplan .pic', 'backgroundColor') == VERDE, f'{t}: en Perfil, «Planificación inteligente» va en verde', estilo(pg, '#pbody .pplan .pic', 'backgroundColor'))
            chk(not [e for e in errs if 'PAGEERR' in e], f'{t}: sin errores de página', errs[:2])
            pg.context.close()
        # Mi viaje con el viaje vacío: el botón para armarlo es verde
        pg, errs = mk(b, 390); setup(pg, 'roma', '2027-01-19', '2027-01-23'); pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(500)
        bt = pg.evaluate("(() => { const e = [...document.querySelectorAll('#pbody .btn')].find(x => x.innerText.includes('Crear mi itinerario')); return e ? getComputedStyle(e).backgroundColor : null; })()")
        chk(bt == VERDE and violetas(pg) == [], 'D: en Mi viaje vacío, «Crear mi itinerario» es verde', (bt, violetas(pg)))
        pg.context.close()

    @sec('D · la etiqueta «Mi lugar»')
    def _():
        # Hallazgo de la revisión independiente (23/12/2026): la etiqueta «Mi lugar» de un lugar propio estaba en violeta, escrita a mano (fuera de la paleta «magic»),
        # y ninguna pantalla de esta prueba mostraba un lugar propio. Se ve en la lista de Explorar y en la ficha del lugar.
        propio = {'id': 'u65', 'city': 'roma', 'name': 'Bar de la esquina', 'cat': 'monumento', 'lat': 41.8986, 'lng': 12.4769, 'visit': 45, 'price': None, 'note': ''}
        pg, errs = mk(b, 390); setup(pg, 'roma', '2027-01-19', '2027-01-23', ASG, extra={'prefsDone': True, 'myPlaces': [propio]})
        pg.evaluate("App.sheet(true)"); pg.wait_for_timeout(700)
        et = pg.evaluate(ETIQUETA, '#elist')
        chk(et is not None and et['txt'] == 'Mi lugar', 'D: en Explorar, un lugar propio lleva la etiqueta «Mi lugar»', et)
        chk(et is not None and not es_violeta(et['fondo']) and not es_violeta(et['texto']) and violetas(pg) == [], 'D: …y la etiqueta no es violeta', (et, violetas(pg)))
        pg.evaluate("App.sheet(false); App.open('u65')"); pg.wait_for_timeout(700)
        et = pg.evaluate(ETIQUETA, '#modal')
        chk(et is not None and et['txt'] == 'Mi lugar' and not es_violeta(et['fondo']) and not es_violeta(et['texto']) and violetas(pg) == [], 'D: tampoco en la ficha del lugar', (et, violetas(pg)))
        chk(not [e for e in errs if 'PAGEERR' in e], 'D: sin errores de página (lugar propio)', errs[:2])
        pg.context.close()

    @sec('D · sin viaje')
    def _():
        pg, errs = mk(b, 390); sin_viaje(pg); inicio(pg)
        chk(estilo(pg, '#quesigue', 'backgroundColor') == VERDE_SUAVE and estilo(pg, '#quesigue .num', 'backgroundColor') == VERDE, 'D: sin viaje, «Tu viaje en 3 pasos» (antes «¿Qué sigue?») va en verde, no en lila', (estilo(pg, '#quesigue', 'backgroundColor'), estilo(pg, '#quesigue .num', 'backgroundColor')))
        chk(violetas(pg) == [], 'D: nada violeta en Inicio sin viaje', violetas(pg))
        for tab, nombre in (('trip', 'Mi viaje'), ('tickets', 'Entradas'), ('map', 'Mapa')):
            pg.evaluate(f"App.tab('{tab}')"); pg.wait_for_timeout(500)
            if tab != 'map':
                bt = pg.evaluate("(() => { const e = [...document.querySelectorAll('#pbody .btn')].find(x => x.innerText.includes('Planificar mi viaje')); return e ? getComputedStyle(e).backgroundColor : null; })()")
                chk(bt == VERDE, f'D: sin viaje, «Planificar mi viaje» de {nombre} es verde', bt)
            chk(violetas(pg) == [], f'D: nada violeta en {nombre} sin viaje', violetas(pg))
        chk(not [e for e in errs if 'PAGEERR' in e], 'D: sin errores de página (sin viaje)', errs[:2])
        pg.context.close()

    @sec('D · el planificador')
    def _():
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-19', '2027-01-23', extra={'prefsDone': True})
        # v58.71: el botón del paso 3 dice «Crear mi itinerario» (antes «Generar itinerario») y va en verde, como todo lo que avanza; el título ya no lleva estrellita.
        wz_abrir(pg, 3, ms=2500)
        color = estilo_quieto(pg, '#wgo', 'backgroundColor')
        chk(color == VERDE and pg.evaluate("document.querySelector('#wgo').innerText.trim()") == 'Crear mi itinerario', 'D: «Crear mi itinerario» va en verde', color)
        chk(pg.locator('#modal h2 .ic').count() == 0 and 'Planificación inteligente' in pg.inner_text('#modal h2'), 'D: …y el título del planificador va sin estrellita', pg.inner_text('#modal h2'))
        chk(violetas(pg) == [], 'D: en el planificador no hay nada violeta', violetas(pg))
        chk(estilo(pg, '#mustbtn .ic', 'color') == VERDE and estilo(pg, '#exclbtn .ic', 'color') == VERDE, 'D: los íconos de Imprescindibles y de Excluir van en verde', (estilo(pg, '#mustbtn .ic', 'color'), estilo(pg, '#exclbtn .ic', 'color')))
        # v58.49: Imprescindibles y «Lugares a excluir» son pantallas propias; la cuenta es el texto «1 seleccionado» (antes, un numerito sobre el botón)
        wz_sub(pg, '#mustbtn', 'pick'); pg.wait_for_timeout(250)
        pg.click('#mustbox .mrow >> nth=0'); pg.wait_for_timeout(300)
        chk(pg.evaluate("document.querySelectorAll('#mustbox .mrow.on').length") == 1 and pg.inner_text('#wzcount span').strip() == '1 seleccionado' and estilo(pg, '#wzcount span', 'color') == VERDE and estilo(pg, '#mustbox .mrow input', 'accentColor') == VERDE,
            'D: al marcar un imprescindible, la cuenta y la casilla van en verde', (pg.inner_text('#wzcount'), estilo(pg, '#wzcount span', 'color'), estilo(pg, '#mustbox .mrow input', 'accentColor')))
        chk(violetas(pg) == [], 'D: …y no aparece violeta en la lista ni en lo elegido', violetas(pg))
        wz_guardar(pg); wz_sub(pg, '#exclbtn', 'pick'); pg.wait_for_timeout(250)
        pg.click('#exclbox .mrow >> nth=1'); pg.wait_for_timeout(300)
        chk(violetas(pg) == [], 'D: tampoco en «Excluir del itinerario»', violetas(pg))
        wz_guardar(pg)
        wz_lanzar(pg); pg.wait_for_selector('#thinking.show', timeout=5000)
        barra = estilo(pg, '#thinking .th-bar i', 'backgroundColor')
        chk(barra == VERDE and violetas(pg) == [], 'D: la barra de «Diseñando tu itinerario…» avanza en verde', (barra, violetas(pg)))
        pg.wait_for_function("!document.querySelector('#thinking')", timeout=60000); pg.wait_for_timeout(600)
        chk(not [e for e in errs if 'PAGEERR' in e], 'D: sin errores de página (planificador)', errs[:2])
        pg.context.close()
        # v58.49: la ventana «Personalizá tu experiencia» ya no existe: la primera vez se entra al paso 1 («Tu estilo de viaje»), con las mismas preferencias.
        # Tampoco existe su atajo al alojamiento con la barra «Volver a mis preferencias»: el alojamiento se agrega desde el paso 2, y si se señala en el mapa
        # queda el aviso «Tocá en el mapa donde está tu alojamiento», desde el que se vuelve al asistente. Se comprueba lo mismo (nada violeta) en lo que las reemplaza.
        pg, errs = mk(b, 390)
        setup(pg, 'roma', '2027-01-19', '2027-01-23', extra={'prefsDone': False})
        wz_abrir(pg, 1)
        chk('Tu estilo de viaje' in pg.inner_text('#modal') and 'Personalizá tu experiencia' not in pg.inner_text('#modal') and violetas(pg) == [], 'D: nada violeta en «Personalizá tu experiencia»', violetas(pg))
        wz_seguir(pg); wz_sub(pg, '#wzhotel', 'hotel'); pg.click('#wzhmap'); pg.wait_for_timeout(700)
        chk(hay(pg, '.banner') and 'alojamiento' in pg.inner_text('.banner') and violetas(pg) == [], 'D: …ni en el aviso para volver a las preferencias desde el alojamiento', (hay(pg, '.banner'), violetas(pg)))
        pg.evaluate("App.cancelModes()"); pg.wait_for_timeout(700)
        chk(wz_paso(pg) is not None and wz_paso(pg)[0] == 2 and violetas(pg) == [], 'v58.49: al cancelar se vuelve al paso 2 del asistente, sin nada violeta', (wz_paso(pg), violetas(pg)))
        pg.context.close()
    b.close()
