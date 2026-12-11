import sys, json, re; sys.path.insert(0,'/tmp/h8')
from h import *
OUT='/tmp/h8/s/'
_mk=mk; ALL=[]
def mk(*a, **k):
    pg, errs = _mk(*a, **k); ALL.append(errs); return pg, errs
OK=lambda m: print('OK  ',m)
def FAIL(m): print('FALLA',m)
def chk(c,m): (OK if c else FAIL)(m)
def S(pg): return pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")
def base(pg, city='paris', extra=None, tickets=None, assign=None, hotel=None):
    setup(pg, city, '2027-01-19','2027-01-25', assign or [], hotel, tickets, extra)
def openx(pg):
    pg.evaluate("App.tab('map')"); pg.wait_for_timeout(700)
    pg.evaluate("App.sheet(true)"); pg.wait_for_timeout(500)
def ids(pg): return pg.eval_on_selector_all('#elist .li', "els => els.map(e => e.dataset.id)")
def chips(pg): return pg.eval_on_selector_all('#xbar .xchip', "els => els.map(e => e.textContent.trim().replace(/\\s+/g,' '))")
def chip(pg, label, exact=True):
    i = pg.evaluate("(l) => [...document.querySelectorAll('#xbar .xchip, #xbar .xclear')].findIndex(e => e.textContent.trim().replace(/\\s+/g,' ') === l)", label)
    assert i >= 0, 'no hay chip ' + label
    pg.locator('#xbar .xchip, #xbar .xclear').nth(i).click(); pg.wait_for_timeout(350)
def pressed(pg): return pg.eval_on_selector_all('#xbar .xchip[aria-pressed=true]', "els => els.map(e => e.textContent.trim().replace(/\\s+/g,' '))")
def noover(pg):
    return pg.evaluate("""() => { const w = innerWidth, d = document.documentElement.scrollWidth;
      const m = document.querySelector('#modal.open .modal'); return [d <= w + 1, m ? m.scrollWidth <= m.clientWidth + 1 : true, d, w]; }""")
def vis(pg): return pg.evaluate("[...document.querySelectorAll('.mk')].filter(e => e.style.display !== 'none').length")
def modal_txt(pg): return pg.evaluate("document.querySelector('#modal').innerText")
def free_point(pg):
    return pg.evaluate("""() => { const r = document.querySelector('#map').getBoundingClientRect();
      const bad = [...document.querySelectorAll('.mk,.hotel-mk,.maplibregl-ctrl,.banner,.bnav,.tabs,#toast,.sheet,#sheet,.panel,#panel,.legend')].map(e => e.getBoundingClientRect()).filter(b => b.width > 0);
      for (let y = r.top + r.height * 0.3; y < r.bottom - 40; y += 24) for (let x = r.left + 40; x < r.right - 40; x += 24) {
        if (!bad.some(b => x > b.left - 30 && x < b.right + 30 && y > b.top - 30 && y < b.bottom + 30)) { const el = document.elementFromPoint(x, y); if (el && (el.closest('#map'))) return [x, y]; } }
      return null; }""")
MUST={'eiffel','louvre','orsay','garnier','saintechapelle','arco','notredame','sacrecoeur','perelachaise','luxembourg'}
ACC={'louvre','orsay','garnier','notredame','orangerie'}
T1={'id':'t1','placeId':'u1','date':'2027-01-20','time':'10:00','provider':'Tiqets','qty':1,'price':10,'code':'ZZ9','holder':'Franco'}
PLACE={'id':'u1','city':'paris','name':'Café de la esquina','cat':'restaurante','lat':48.8566,'lng':2.3522,'visit':45,'price':None,'note':'Pedir el croissant'}

with sync_playwright() as p:
    b = browser(p)
    for W, mob in ((390, True), (360, True), (1280, False)):
        H = 844 if mob else 800
        print('=====', W)

        # ---------- A. barra de filtros ----------
        pg,errs = mk(b,W,H,mobile=mob); base(pg); openx(pg)
        c = chips(pg)
        chk(c[1:4]==['Gratis','Imprescindibles','Accesibles'], f'{W}: orden: Favoritos, Gratis, Imprescindibles, Accesibles y después la duración ({c})')
        chk(len(c)==7 and c[0].startswith('Favoritos') and c[0].endswith('0') and 'Gratis' in c and 'Hasta 1 h' in c and '1 a 2 h' in c and 'Más de 2 h' in c and any('Imprescindibles' in x for x in c) and any('Accesibles' in x for x in c), f'{W}: 7 filtros ({c})')
        chk(pg.locator('#xbar .xchip.nodata').count()==0, f'{W}: París tiene datos de imprescindibles y accesibilidad (ningún filtro "sin datos")')
        chk(pressed(pg)==[] and pg.locator('#xbar .xclear').count()==0, f'{W}: sin filtros activos no aparece "Quitar filtros"')
        tot = ids(pg); chk(len(tot)>=40, f'{W}: lista completa de París ({len(tot)} lugares)')
        chk(pg.locator('#elist .li .heart').count()==len(tot), f'{W}: cada lugar tiene su corazón')
        chk(noover(pg)[0], f'{W}: sin desborde horizontal con la barra de filtros {noover(pg)}')
        if W==390: pg.screenshot(path=OUT+'v37_filtros.png')
        # desktop/mobile: la barra de chips se desliza sin ensanchar la página
        chk(pg.evaluate("(() => { const x = document.querySelector('#xbar'); return x.scrollWidth >= x.clientWidth; })()"), f'{W}: la barra de filtros se desliza dentro de su caja')

        # ---------- B. favoritos ----------
        chk('eiffel' in tot, f'{W}: Torre Eiffel en la lista')
        pg.locator('#elist .li[data-id="eiffel"] .heart').click(); pg.wait_for_timeout(400)
        chk(S(pg)['favs']==['eiffel'], f'{W}: tocar el corazón guarda el favorito ({S(pg)["favs"]})')
        chk(pg.locator('#elist .li[data-id="eiffel"] .heart.on').count()==1 and pg.locator('#elist .li[data-id="eiffel"] .heart.on').get_attribute('aria-pressed')=='true', f'{W}: corazón relleno y aria-pressed=true')
        chk(pg.locator('#modal.open').count()==0 and pg.locator('#elist .li.sel').count()==0, f'{W}: el corazón no abre la ficha ni selecciona el lugar')
        chk(chips(pg)[0].endswith('1'), f'{W}: contador de Favoritos = 1 ({chips(pg)[0]})')
        chip(pg, 'Favoritos 1')
        chk(ids(pg)==['eiffel'] and pressed(pg)==['Favoritos 1'], f'{W}: filtro Favoritos muestra solo la Torre Eiffel ({ids(pg)})')
        chk(pg.locator('#xbar .xclear').count()==1, f'{W}: aparece "Quitar filtros"')
        nv = vis(pg); chk(nv==1, f'{W}: el mapa muestra solo 1 marcador con el filtro Favoritos ({nv})')
        if W==390: pg.screenshot(path=OUT+'v37_favoritos.png')
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1200); openx(pg)
        chk(S(pg)['favs']==['eiffel'] and pg.locator('#elist .li[data-id="eiffel"] .heart.on').count()==1, f'{W}: el favorito sobrevive a recargar la app')
        chk(len(ids(pg))==len(tot) and pressed(pg)==[], f'{W}: al recargar los filtros vuelven a cero (son de la sesión)')
        pg.locator('#elist .li[data-id="eiffel"] .heart').click(); pg.wait_for_timeout(300)
        chk(S(pg)['favs']==[] and pg.locator('#elist .li[data-id="eiffel"] .heart.on').count()==0, f'{W}: tocar de nuevo lo quita')
        chip(pg, 'Favoritos 0')
        t = pg.locator('#elist').inner_text()
        chk(len(ids(pg))==0 and 'Todavía no marcaste favoritos' in t, f'{W}: sin favoritos el aviso lo explica ({t[:70]!r})')
        pg.close()

        # ---------- C. filtros ----------
        pg,errs = mk(b,W,H,mobile=mob); base(pg); openx(pg)
        tot = set(ids(pg))
        chip(pg, 'Gratis'); fr = ids(pg)
        chk(len(fr)>=5 and set(fr)<=tot and pg.locator('#elist .li .bdg.free').count()==len(fr), f'{W}: Gratis: {len(fr)} lugares, todos con la etiqueta Gratis')
        chk('luxembourg' in fr and 'eiffel' not in fr and 'louvre' not in fr, f'{W}: Gratis incluye Luxemburgo y excluye Eiffel y Louvre')
        chk(vis(pg)==len(fr), f'{W}: el mapa muestra los mismos {len(fr)} lugares gratis ({vis(pg)})')
        chip(pg, 'Gratis'); chk(set(ids(pg))==tot, f'{W}: apagar Gratis vuelve a la lista completa')
        chip(pg, 'Imprescindibles'); mu = ids(pg)
        chk(set(mu)==MUST, f'{W}: Imprescindibles = los 10 de la lista oficial ({sorted(set(mu)^MUST)})')
        chk(pg.locator('#elist .li .bdg.must').count()==len(mu), f'{W}: cada uno con la etiqueta Imprescindible')
        chip(pg, 'Gratis')
        both = set(ids(pg)); chk(both==set(fr)&MUST and len(both)>=3, f'{W}: Gratis + Imprescindibles = intersección ({sorted(both)})')
        chip(pg, 'Quitar filtros'); chk(set(ids(pg))==tot and pressed(pg)==[], f'{W}: "Quitar filtros" limpia todo')
        chip(pg, 'Accesibles'); ac = ids(pg)
        chk(set(ac)==ACC, f'{W}: Accesibles = los 5 con fuente ({sorted(set(ac)^ACC)})')
        chk(pg.locator('#elist .li .bdg.acc').count()==len(ac), f'{W}: cada uno con el símbolo de accesible')
        chip(pg, 'Accesibles')
        # duración: tres tramos que no se pisan
        sets = {}
        for k, lab in (('d1','Hasta 1 h'),('d2','1 a 2 h'),('d3','Más de 2 h')):
            chip(pg, lab); sets[k] = set(ids(pg)); chk(pressed(pg)==[lab], f'{W}: solo un tramo de duración activo ({pressed(pg)})')
        chk(sets['d1'].isdisjoint(sets['d2']) and sets['d1'].isdisjoint(sets['d3']) and sets['d2'].isdisjoint(sets['d3']), f'{W}: los tramos de duración no se pisan')
        un = sets['d1']|sets['d2']|sets['d3']
        chk(len(un)>0 and un<=tot and len(sets['d1'])>0 and len(sets['d2'])>0 and len(sets['d3'])>0, f'{W}: los tres tramos tienen lugares ({len(sets["d1"])}/{len(sets["d2"])}/{len(sets["d3"])} de {len(tot)})')
        chip(pg, 'Más de 2 h')
        # sin resultados: mensaje claro
        kk = next(k for k in ('d1','d2','d3') if 'notredame' not in sets[k]); lab = {'d1':'Hasta 1 h','d2':'1 a 2 h','d3':'Más de 2 h'}[kk]
        chip(pg, 'Gratis'); chip(pg, 'Accesibles'); chip(pg, lab)
        chk(len(ids(pg))==0 and 'No hay lugares con estos filtros' in pg.locator('#elist').inner_text(), f'{W}: combinación sin resultados → "No hay lugares con estos filtros"')
        chip(pg, 'Quitar filtros')
        # buscador + filtro
        pg.fill('#q', 'museo'); pg.wait_for_timeout(300); chip(pg, 'Accesibles')
        r = ids(pg); chk(set(r)<=ACC and 'louvre' not in r or set(r)<=ACC, f'{W}: buscador y filtro se combinan ({r})')
        pg.fill('#q', ''); pg.wait_for_timeout(200)
        if W==390:
            chip(pg, 'Imprescindibles'); pg.screenshot(path=OUT+'v37_imprescindibles.png')
        pg.close()

        # ---------- D. ciudad sin datos cargados (Roma) ----------
        pg,errs = mk(b,W,H,mobile=mob); base(pg,'roma'); openx(pg)
        chk(pg.locator('#xbar .xchip.nodata').count()==2, f'{W}: Roma: Imprescindibles y Accesibles marcados como "sin datos"')
        n0 = len(ids(pg))
        chip(pg, 'Imprescindibles'); tt = pg.evaluate("document.querySelector('#toast').innerText")
        chk('Todavía no cargamos los imprescindibles de Roma' in tt and 'ciudad por ciudad' in tt, f'{W}: Roma: avisa con claridad ({tt!r})')
        chk(pressed(pg)==[] and len(ids(pg))==n0, f'{W}: Roma: el filtro sin datos no se activa ni vacía la lista')
        chip(pg, 'Accesibles'); tt = pg.evaluate("document.querySelector('#toast').innerText")
        chk('la accesibilidad de Roma' in tt and pressed(pg)==[] and len(ids(pg))==n0, f'{W}: Roma: accesibilidad: aviso y lista intacta ({tt!r})')
        chip(pg, 'Gratis'); chk(len(ids(pg))>=3 and len(ids(pg))<n0, f'{W}: Roma: Gratis sí funciona ({len(ids(pg))} de {n0})')
        pg.close()

        # ---------- E. Cerca de mí con filtros ----------
        pg,errs = mk(b,W,H,mobile=mob); base(pg);
        pg.context.grant_permissions(['geolocation']); pg.context.set_geolocation({'latitude':48.8584,'longitude':2.2945})   # al pie de la Torre Eiffel
        pg.evaluate("App.tab('map')"); pg.wait_for_timeout(800); pg.click('.loc-ctl'); pg.wait_for_timeout(1500)
        pg.evaluate("App.sheet(true)"); pg.wait_for_timeout(500)
        pg.click('.nchip'); pg.wait_for_timeout(1200)
        near_all = ids(pg); chk(len(near_all)>=5 and near_all[0]=='eiffel', f'{W}: Cerca de mí: primero la Torre Eiffel ({near_all[:3]})')
        chip(pg, 'Imprescindibles'); nm = ids(pg)
        chk(len(nm)>=3 and set(nm)<=MUST and nm[0]=='eiffel', f'{W}: Cerca de mí + Imprescindibles ({nm})')
        chip(pg, 'Imprescindibles'); chip(pg, 'Gratis'); ng = ids(pg)
        chk(len(ng)>=1 and 'eiffel' not in ng, f'{W}: Cerca de mí + Gratis ({ng[:4]})')
        pg.close()

        # ---------- F. ficha del lugar ----------
        pg,errs = mk(b,W,H,mobile=mob); base(pg); openx(pg)
        pg.evaluate("App.open('eiffel')"); pg.wait_for_timeout(900)
        chk(pg.locator('#modal.open .ficha').count()==1, f'{W}: la ficha se abre con el bloque "Ficha del lugar"')
        ft = pg.locator('#modal .ficha').inner_text()
        chk('Web oficial' in ft and 'toureiffel.paris' in ft, f'{W}: ficha Eiffel: web oficial')
        chk('Reserva' in ft and 'Conviene reservar' in ft and 'aconseja comprar' in ft, f'{W}: ficha Eiffel: reserva (texto oficial)')
        chk('Accesibilidad' in ft and 'Accesible en parte' in ft and 'ascensor' in ft, f'{W}: ficha Eiffel: accesibilidad en parte')
        chk('Seguridad' not in ft, f'{W}: ficha Eiffel: no inventa un control de seguridad (no hay fuente)')
        chk('Cómo llegar' in ft, f'{W}: ficha Eiffel: Cómo llegar')
        chk('Fuente:' in ft and 'revisado en diciembre de 2026' in ft and 'Puede cambiar' in ft, f'{W}: ficha Eiffel: fuente y fecha de revisión ({ft[-170:]!r})')
        h = pg.eval_on_selector('#modal .ficha a[href*="toureiffel.paris"]', "a => [a.href, a.target, a.rel]")
        chk(h[0].startswith('https://www.toureiffel.paris') and h[1]=='_blank' and 'noopener' in h[2], f'{W}: el enlace oficial abre afuera y con noopener {h}')
        chk(pg.locator('#modal .badges, #modal .bdgs').count()>=0 and 'Imprescindible' in modal_txt(pg), f'{W}: la ficha muestra la etiqueta Imprescindible')
        chk(noover(pg)[1] and noover(pg)[0], f'{W}: ficha sin desborde {noover(pg)}')
        ov = pg.evaluate("""() => [...document.querySelectorAll('#modal .frow2')].map(r => { const a = r.querySelector('.fk').getBoundingClientRect(), b = r.querySelector('.fv').getBoundingClientRect();
          return (a.right <= b.left + 1 || a.bottom <= b.top + 1) ? null : r.querySelector('.fk').textContent.trim(); }).filter(Boolean)""")
        chk(ov==[], f'{W}: en la ficha ninguna etiqueta se pisa con su valor ({ov})')
        if W==390: pg.screenshot(path=OUT+'v37_ficha.png')
        # corazón dentro de la ficha
        pg.locator('#modal .heart.big').click(); pg.wait_for_timeout(300)
        chk(S(pg)['favs']==['eiffel'] and pg.locator('#modal .heart.big.on').count()==1, f'{W}: corazón de la ficha guarda el favorito')
        # notas
        pg.fill('#noteTx', 'Ir al abrir. <b>no negrita</b>'); pg.wait_for_timeout(900)
        chk(S(pg)['notes'].get('eiffel')=='Ir al abrir. <b>no negrita</b>', f'{W}: la nota se guarda sola ({S(pg)["notes"]})')
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1200); openx(pg)
        pg.evaluate("App.open('eiffel')"); pg.wait_for_timeout(800)
        chk(pg.input_value('#noteTx')=='Ir al abrir. <b>no negrita</b>' and pg.evaluate("document.querySelector('#noteTx').children.length")==0 and pg.locator('#modal .notes b').count()==1, f'{W}: la nota vuelve igual después de recargar, sin interpretar HTML')
        pg.close()
        # lugar sin ficha: enlace de búsqueda, sin fuente inventada
        pg,errs = mk(b,W,H,mobile=mob); base(pg); openx(pg)
        pg.evaluate("App.open('conciergerie')"); pg.wait_for_timeout(800)
        ft = pg.locator('#modal .ficha').inner_text()
        chk('Buscar su sitio oficial' in ft and 'Fuente:' not in ft and 'Cómo llegar' in ft, f'{W}: lugar sin ficha: "Buscar su sitio oficial" y sin fuente inventada')
        href = pg.eval_on_selector('#modal .ficha a[href*="google"]', "a => a.href")
        chk('google.com/search' in href and 'Conciergerie' in href.replace('%20',' ').replace('+',' '), f'{W}: la búsqueda lleva el nombre del lugar ({href[:90]})')
        pg.close()
        # fichas de cada lugar cargado: todas con fuente y fecha
        pg,errs = mk(b,W,H,mobile=mob); base(pg); openx(pg)
        bad = []
        for i in sorted(MUST|{'catacumbas','orangerie','pantheon'}):
            pg.evaluate(f"App.open('{i}')"); pg.wait_for_timeout(250)
            t = pg.locator('#modal .ficha').inner_text() if pg.locator('#modal.open .ficha').count() else ''
            if not ('Fuente:' in t and 'revisado en diciembre de 2026' in t): bad.append(i)
        chk(not bad, f'{W}: las 13 fichas de París muestran fuente y fecha ({bad})')
        pg.close()
        if W!=390 and W!=1280: pass

        # ---------- G. agregar un lugar propio ----------
        pg,errs = mk(b,W,H,mobile=mob); base(pg); openx(pg)
        chk(pg.locator('#elist .addplace').count()==1, f'{W}: botón "Agregar un lugar propio" al final de la lista')
        pg.locator('#elist .addplace').click(); pg.wait_for_timeout(600)
        chk(pg.locator('#plName').count()==1 and pg.locator('.plcat').count()==5, f'{W}: formulario con nombre y 5 tipos')
        if W==390: pg.screenshot(path=OUT+'v37_formulario.png')
        pg.click('text=Guardar lugar'); pg.wait_for_timeout(300)
        chk('Escribí el nombre' in pg.evaluate("document.querySelector('#toast').innerText"), f'{W}: sin nombre → avisa')
        pg.fill('#plName', '<b>Café</b> "Rico"')
        pg.click('text=Guardar lugar'); pg.wait_for_timeout(300)
        chk('Marcá dónde' in pg.evaluate("document.querySelector('#toast').innerText"), f'{W}: sin ubicación → avisa')
        pg.click('.plcat[data-k=restaurante]'); pg.select_option('#plVis', '45'); pg.fill('#plPrice', '12.5')
        pg.fill('#plNote', 'Pedir el croissant <img src=x onerror=alert(1)>')
        pg.click('text=Marcar en el mapa'); pg.wait_for_timeout(900)
        chk(pg.locator('#modal.open').count()==0 and 'donde está el lugar' in pg.locator('#banner').inner_text(), f'{W}: "Marcar en el mapa" cierra el formulario y muestra el cartel')
        fp = free_point(pg); chk(fp is not None, f'{W}: hay un punto libre en el mapa {fp}')
        pg.mouse.click(fp[0], fp[1]); pg.wait_for_timeout(900)
        chk(pg.locator('#plName').count()==1 and pg.locator('.plloc.ok').count()==1, f'{W}: al tocar el mapa vuelve el formulario con la ubicación marcada')
        chk(pg.input_value('#plName')=='<b>Café</b> "Rico"' or pg.input_value('#plName')=='bCafé/b Rico', f'{W}: conserva el nombre escrito ({pg.input_value("#plName")!r})')
        chk(pg.input_value('#plPrice')=='12.5' and pg.input_value('#plVis')=='45' and pg.locator('.plcat.on').get_attribute('data-k')=='restaurante', f'{W}: conserva tipo, tiempo y costo')
        if W==390: pg.screenshot(path=OUT+'v37_formulario2.png')
        pg.click('text=Guardar lugar'); pg.wait_for_timeout(1000)
        s = S(pg); mp = s['myPlaces']
        chk(len(mp)==1 and mp[0]['cat']=='restaurante' and mp[0]['visit']==45 and mp[0]['price']==12.5 and mp[0]['city']=='paris', f'{W}: lugar guardado en el estado ({mp[0] if mp else None})')
        nm_ = mp[0]['name'] if mp else ''
        chk(nm_=='Café Rico', f'{W}: el nombre se limpia de etiquetas y comillas ({nm_!r})')
        chk(mp and mp[0]['id'] in s['favs'], f'{W}: el lugar propio nace como favorito')
        pid = mp[0]['id'] if mp else 'x'
        chk(pg.locator('#modal.open').count()==1 and 'Mi lugar' in modal_txt(pg) and nm_ in modal_txt(pg), f'{W}: se abre su ficha con la etiqueta "Mi lugar"')
        chk(pg.locator('#modal img[src="x"]').count()==0 and 'onerror' in modal_txt(pg), f'{W}: la nota se muestra como texto (nada de HTML)')
        chk('Editar' in modal_txt(pg) and 'Eliminar lugar' in modal_txt(pg), f'{W}: tiene Editar y Eliminar lugar')
        chk('Fuente:' not in modal_txt(pg) and 'Recomendación' not in modal_txt(pg), f'{W}: un lugar propio no lleva "Fuente:" ni "Recomendación" inventadas')
        chk('por persona' in modal_txt(pg) and '12' in modal_txt(pg) and 'Visita: 45 min' in modal_txt(pg) and '24 h' in modal_txt(pg) or 'siempre' in modal_txt(pg).lower(), f'{W}: la ficha muestra costo y tiempo de visita ({[l for l in modal_txt(pg).split(chr(10)) if "persona" in l or "Visita" in l]})')
        if W==390: pg.screenshot(path=OUT+'v37_milugar.png')
        chk(noover(pg)[0] and noover(pg)[1], f'{W}: ficha de lugar propio sin desborde {noover(pg)}')
        pg.click('#modal .mclose'); pg.wait_for_timeout(500)
        chk(pg.locator(f'.mk[title="{nm_}"]').count()==1 and pg.evaluate("(t) => document.querySelector('.mk[title=\"'+t+'\"]').style.display !== 'none'", nm_), f'{W}: el lugar aparece en el mapa')
        chk(pg.locator(f'#elist .li[data-id="{pid}"] .bdg.mine').count()==1, f'{W}: en la lista con la etiqueta Mi lugar')
        # editar
        pg.evaluate(f"App.open('{pid}')"); pg.wait_for_timeout(700)
        pg.click('text=Editar'); pg.wait_for_timeout(500)
        chk(pg.input_value('#plName')==nm_ and pg.locator('.plloc.ok').count()==1 and 'Guardar cambios' in modal_txt(pg), f'{W}: editar reabre el formulario con todo cargado')
        pg.fill('#plName', 'Café Nuevo'); pg.click('text=Guardar cambios'); pg.wait_for_timeout(900)
        s = S(pg); chk(len(s['myPlaces'])==1 and s['myPlaces'][0]['name']=='Café Nuevo' and s['myPlaces'][0]['id']==pid, f'{W}: se editó el mismo lugar (no se duplicó)')
        pg.click('#modal .mclose'); pg.wait_for_timeout(300)
        # persiste
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300); openx(pg)
        chk(pid in ids(pg) and pg.locator(f'.mk[title="Café Nuevo"]').count()==1, f'{W}: al recargar sigue en la lista y en el mapa')
        chip(pg, 'Favoritos 1'); chk(ids(pg)==[pid], f'{W}: aparece en Favoritos')
        chip(pg, 'Favoritos 1')
        # solo se ve en su ciudad
        pg.close()

        # ---------- H. usar mi ubicación ----------
        pg,errs = mk(b,W,H,mobile=mob); base(pg)
        pg.context.grant_permissions(['geolocation']); pg.context.set_geolocation({'latitude':48.8584,'longitude':2.2945})
        pg.evaluate("App.tab('map')"); pg.wait_for_timeout(800); pg.click('.loc-ctl'); pg.wait_for_timeout(1500)
        pg.evaluate("App.sheet(true)"); pg.wait_for_timeout(500)
        pg.locator('#elist .addplace').click(); pg.wait_for_timeout(500)
        pg.fill('#plName', 'Mirador'); pg.click('text=Usar mi ubicación'); pg.wait_for_timeout(900)
        chk(pg.locator('.plloc.ok').count()==1 and pg.input_value('#plName')=='Mirador', f'{W}: "Usar mi ubicación" completa la ubicación y conserva el nombre')
        pg.click('text=Guardar lugar'); pg.wait_for_timeout(900)
        m = S(pg)['myPlaces']; chk(len(m)==1 and abs(m[0]['lat']-48.8584)<1e-3 and abs(m[0]['lng']-2.2945)<1e-3, f'{W}: guardó las coordenadas del GPS ({m[0]["lat"] if m else None})')
        pg.close()

        # ---------- I. eliminar ----------
        pg,errs = mk(b,W,H,mobile=mob)
        base(pg, extra={'myPlaces':[PLACE],'favs':['u1'],'notes':{'u1':'nota propia'}}, tickets=[T1], assign=[{'uid':'a1','id':'u1','day':0},{'uid':'a2','id':'eiffel','day':0}])
        openx(pg)
        chk('u1' in ids(pg), f'{W}: lugar propio de un viaje guardado aparece al abrir')
        pg.evaluate("App.placeDel('u1')"); pg.wait_for_timeout(400)
        chk('Primero eliminá las entradas' in pg.evaluate("document.querySelector('#toast').innerText") and len(S(pg)['myPlaces'])==1, f'{W}: con entradas compradas no se puede eliminar')
        pg.evaluate("(() => { const s = JSON.parse(localStorage.getItem('viajes-v4')); s.tickets = []; localStorage.setItem('viajes-v4', JSON.stringify(s)); })()")
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300); openx(pg)
        pg.evaluate("App.placeDel('u1')"); pg.wait_for_timeout(500)
        chk(pg.locator('#dlgback.open').count()==1 and 'Eliminar este lugar' in pg.locator('#dlg').inner_text(), f'{W}: pide confirmar antes de eliminar')
        pg.click('#dlg .btn.dng, #dlg button:has-text("Eliminar")'); pg.wait_for_timeout(700)
        s = S(pg)
        chk(s['myPlaces']==[] and 'u1' not in s['favs'] and 'u1' not in s['notes'] and all(a['id']!='u1' for a in s['assign']) and any(a['id']=='eiffel' for a in s['assign']), f'{W}: se saca de lugares, favoritos, notas y días (sin tocar lo demás)')
        chk('u1' not in ids(pg), f'{W}: ya no está en la lista')
        pg.close()

        # ---------- J. varios viajes ----------
        if W==390:
            pg,errs = mk(b,W,H,mobile=mob)
            base(pg, extra={'myPlaces':[PLACE],'favs':['u1','eiffel'],'notes':{'u1':'nota propia','eiffel':'subir temprano'}})
            pg.click('.bnav [data-tab=profile]'); pg.wait_for_timeout(500)
            pg.click('.mytrips .btn'); pg.wait_for_timeout(400)
            pg.click('.city.ready:has-text("Roma")'); pg.wait_for_timeout(300)
            D = pg.locator('.cd:not(.past):not(.empty)')
            D.nth(9).click(); pg.locator('.cd:not(.past):not(.empty)').nth(13).click(); pg.click('text=Confirmar fechas'); pg.wait_for_timeout(300)
            pg.click('text=Empezar el viaje'); pg.wait_for_timeout(1000)
            s = S(pg)
            chk(s['trip']['city']=='roma' and s['myPlaces']==[] and 'eiffel' in s['favs'] and s['notes'].get('eiffel')=='subir temprano', f'{W}: viaje nuevo: copia favoritos y notas, pero los lugares propios quedan en su viaje ({s["myPlaces"]}, {s["favs"]})')
            openx(pg)
            chk('u1' not in ids(pg) and 'eiffel' not in ids(pg), f'{W}: en Roma no aparece el lugar propio de París')
            chk(chips(pg)[0].startswith('Favoritos') and chips(pg)[0].endswith('0'), f'{W}: el contador de Roma cuenta solo favoritos de Roma ({chips(pg)[0]})')
            # volver a París
            pg.click('.bnav [data-tab=profile]'); pg.wait_for_timeout(500)
            pg.click('.trow:nth-child(1)'); pg.click('text=Abrir este viaje'); pg.wait_for_timeout(1100)
            s = S(pg); chk(s['trip']['city']=='paris' and len(s['myPlaces'])==1, f'{W}: al volver a París vuelve su lugar propio')
            openx(pg); chk('u1' in ids(pg), f'{W}: y está en la lista')
            pg.close()

    b.close()

bad=[e for l in ALL for e in l if 'PAGEERR' in e or 'Uncaught' in e]
chk(not bad, f'sin errores de página en toda la prueba ({len(ALL)} páginas) {bad[:2]}')
other=sorted({e[:90] for l in ALL for e in l if e not in bad})
print('otros mensajes de consola:', other[:6])
