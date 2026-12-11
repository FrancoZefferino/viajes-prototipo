import sys, json, re; sys.path.insert(0,'/tmp/h8')
from h import *
OK=lambda m: print('OK  ',m)
def FAIL(m): print('FALLA',m)
def chk(c,m): (OK if c else FAIL)(m)
HR={'lat':41.9028,'lng':12.4964,'label':'Hotel Roma'}
A=lambda ids,day=0:[{'id':i,'day':day,'uid':f'{i}{day}'} for i in ids]
AS='/tmp/h8/assets/'
def S(pg): return pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")
def idb(pg):
    return pg.evaluate("""() => new Promise(res => { const r = indexedDB.open('viajes-adj', 1); r.onupgradeneeded = () => r.result.createObjectStore('files');
      r.onsuccess = () => { const db = r.result, t = db.transaction('files','readonly'), q = t.objectStore('files').getAllKeys(); q.onsuccess = () => res(q.result.length); }; r.onerror = () => res(-1); })""")
def overflow(pg):
    return pg.evaluate("""() => { const m = document.querySelector('#modal'); const b = document.querySelector('#pbody');
      return [m.scrollWidth - m.clientWidth, b ? b.scrollWidth - b.clientWidth : 0, document.documentElement.scrollWidth - innerWidth]; }""")
T1={'id':'t1','placeId':'r-coliseo','date':'2027-01-20','time':'10:00','provider':'Tiqets','qty':2,'price':32,'code':'ABC123','holder':'Franco'}
def start(pg):
    setup(pg,'roma','2027-01-19','2027-01-25',A(['r-coliseo'],1),HR,[T1])
    pg.evaluate("App.tab('tickets'); App.ticketDay(1)"); pg.wait_for_timeout(500)
with sync_playwright() as p:
    b=browser(p)
    for W in (390,360,1280):
        mob=W<600; H=844 if mob else 900
        print('=== ancho',W)
        pg,errs=mk(b,W,H,mobile=mob); pg.context.set_default_timeout(15000)
        start(pg)
        chips=pg.locator('.tkchip').all_inner_texts()
        chk(len(chips)==3 and chips[0].startswith('Todas') and chips[1].startswith('Pendientes') and chips[2].startswith('Utilizadas') and '1' in chips[1], f'{W}: filtros {chips}')
        chk('Pagado € 32,00' in pg.locator('.tk').inner_text(), f'{W}: la tarjeta dice Pagado € 32,00')
        # ---- utilizada + filtros ----
        pg.click('.tk .link:has-text("Marcar utilizada")'); pg.wait_for_timeout(300)
        chk(pg.locator('.tk.used').count()==1 and 'Utilizada' in pg.locator('.tk').inner_text() and S(pg)['tickets'][0]['used'] is True, f'{W}: marcada utilizada')
        c=pg.locator('.tkchip').all_inner_texts(); chk('0' in c[1] and '1' in c[2], f'{W}: contadores {c}')
        pg.click('.tkchip:has-text("Pendientes")'); pg.wait_for_timeout(250)
        chk(pg.locator('.tk').count()==0 and 'no tiene entradas pendientes' in pg.locator('#pbody').inner_text(), f'{W}: Pendientes no la muestra')
        pg.click('.tkchip:has-text("Utilizadas")'); pg.wait_for_timeout(250)
        chk(pg.locator('.tk').count()==1, f'{W}: Utilizadas la muestra')
        pg.click('.tk .link:has-text("Marcar pendiente")'); pg.wait_for_timeout(250)
        pg.click('.tkchip:has-text("Todas")'); pg.wait_for_timeout(250)
        chk(pg.locator('.tk.used').count()==0, f'{W}: vuelve a pendiente')
        # ---- registrar con importe y archivos ----
        pg.click('text=＋ Registrar entrada'); pg.wait_for_timeout(400)
        pg.select_option('#mPlace','r-panteon'); pg.fill('#mDate','2027-01-20'); pg.fill('#mTime','15:00'); pg.fill('#mPrice','25.5'); pg.select_option('#mCur','US$')
        pg.set_input_files('#mFile',[AS+'qr.png',AS+'entrada.pdf']); pg.wait_for_timeout(300)
        chk(pg.locator('.mfile').count()==2, f'{W}: dos archivos elegidos')
        pg.set_input_files('#mFile',[AS+'nota.txt']); pg.wait_for_timeout(300)
        chk(pg.locator('.mfile').count()==2 and 'no es un PDF' in pg.locator('#toast').inner_text(), f'{W}: un .txt se rechaza ({pg.locator("#toast").inner_text()})')
        pg.click('.mfile >> nth=1 >> .link'); pg.wait_for_timeout(200)
        chk(pg.locator('.mfile').count()==1, f'{W}: se puede quitar uno antes de guardar')
        pg.set_input_files('#mFile',[AS+'entrada.pdf']); pg.wait_for_timeout(200)
        if W==390: pg.screenshot(path='/tmp/h8/s/v36_manual.png')
        chk(overflow(pg)[0]<=1, f'{W}: manual sin desborde {overflow(pg)}')
        pg.click('#mSave'); pg.wait_for_timeout(900)
        s=S(pg); t2=[t for t in s['tickets'] if t['placeId']=='r-panteon']
        chk(len(t2)==1 and len(t2[0]['files'])==2 and t2[0]['price']==25.5 and t2[0]['cur']=='US$', f'{W}: guardada con 2 archivos e importe {t2[0]["files"] if t2 else None}')
        chk(idb(pg)==2, f'{W}: IndexedDB tiene 2 archivos ({idb(pg)})')
        pg.wait_for_timeout(300)
        tx=pg.locator('#pbody').inner_text()
        chk('Pagado US$ 25,50' in tx and '2 archivos adjuntos' in tx, f'{W}: tarjeta con importe y adjuntos')
        chk('€ 32,00' in tx and 'US$ 25,50' in pg.locator('.tktot').inner_text(), f'{W}: total por moneda: {pg.locator(".tktot").inner_text()}')
        if W==390: pg.screenshot(path='/tmp/h8/s/v36_entradas.png', full_page=True)
        # ---- ver la entrada con archivos ----
        pg.click('.tk:has-text("Panteón") .pdfbtn'); pg.wait_for_timeout(700)
        chk(pg.locator('.tkf').count()==2, f'{W}: la vista lista 2 archivos')
        chk(pg.locator('.tkf img').count()==1 and pg.locator('.tkf img').get_attribute('src').startswith('blob:'), f'{W}: la foto se ve en miniatura')
        href=pg.locator('.tkf a.btn').get_attribute('href'); chk(href and href.startswith('blob:') and pg.locator('.tkf a.btn').get_attribute('target')=='_blank', f'{W}: el PDF abre en una pestaña ({href[:20] if href else None})')
        chk(pg.locator('.qrbox').count()==0 and pg.locator('#tkPrice').count()==1, f'{W}: entrada propia: sin QR de ejemplo y con importe editable')
        if W==390: pg.screenshot(path='/tmp/h8/s/v36_vista.png')
        chk(overflow(pg)[0]<=1, f'{W}: vista sin desborde {overflow(pg)}')
        pg.click('.tkf >> nth=0 >> button.tkfth'); pg.wait_for_timeout(400)
        chk(pg.locator('#qrfull.open img').count()==1, f'{W}: la foto se muestra a pantalla completa')
        if W==390: pg.screenshot(path='/tmp/h8/s/v36_full.png')
        pg.click('#qrfull'); pg.wait_for_timeout(250)
        chk(pg.locator('#qrfull.open').count()==0, f'{W}: se cierra al tocar')
        # adjuntar desde la vista: inválido, grande, válido
        pg.set_input_files('.tkattach input',[AS+'grande.pdf']); pg.wait_for_timeout(600)
        chk('pesa más de 15 MB' in pg.locator('#toast').inner_text() and pg.locator('.tkf').count()==2, f'{W}: un archivo de 16 MB se rechaza')
        pg.set_input_files('.tkattach input',[AS+'qr.png']); pg.wait_for_timeout(700)
        chk(pg.locator('.tkf').count()==3 and idb(pg)==3, f'{W}: se suma un tercero (IndexedDB {idb(pg)})')
        # quitar uno
        pg.click('.tkf >> nth=2 >> .link'); pg.wait_for_timeout(300)
        chk(pg.evaluate("document.querySelector('#dlgback').classList.contains('open')"), f'{W}: pregunta antes de quitar')
        pg.click('#dlgYes'); pg.wait_for_timeout(600)
        chk(pg.locator('.tkf').count()==2 and idb(pg)==2, f'{W}: quitado (IndexedDB {idb(pg)})')
        # importe
        pg.fill('#tkPrice','45.5'); pg.select_option('#tkCur','£'); pg.click('text=Guardar importe'); pg.wait_for_timeout(600)
        chk('Pagado£ 45,50' in pg.locator('.tkgrid').inner_text().replace('\n','') or '£ 45,50' in pg.locator('.tkgrid').inner_text(), f'{W}: importe nuevo en la vista')
        chk(S(pg)['tickets'][1]['price']==45.5 and S(pg)['tickets'][1]['cur']=='£', f'{W}: importe guardado £ 45,5')
        # calendario
        with pg.expect_download() as dl: pg.click('text=Agregar al calendario')
        d=dl.value; path=d.path(); ics=open(path,encoding='utf-8',newline='').read()
        chk(d.suggested_filename.endswith('.ics') and 'panteon' in d.suggested_filename and '2027-01-20' in d.suggested_filename, f'{W}: archivo {d.suggested_filename}')
        chk('BEGIN:VCALENDAR' in ics and ics.count('BEGIN:VEVENT')==1 and 'DTSTART;TZID=Europe/Rome:20270120T150000' in ics and re.search(r'DTEND;TZID=Europe/Rome:20270120T16\d{4}', ics) and 'SUMMARY:Panteín'.replace('́','') in ics.replace('ó','o') or 'SUMMARY:Pante' in ics, f'{W}: .ics válido (hora 15:00 de Roma)')
        chk('GEO:' in ics and 'LOCATION:' in ics and 'TRIGGER:-PT60M' in ics and all(len(l)<=75 for l in ics.split('\r\n')) and ics.endswith('END:VCALENDAR\r\n'), f'{W}: GEO, lugar, aviso 60 min y líneas ≤ 75')
        # utilizar desde la vista
        pg.click('.tkbtns >> text=Marcar como utilizada'); pg.wait_for_timeout(600)
        chk(S(pg)['tickets'][1]['used'] is True and pg.locator('.tkdemo.ok').count()==1 and 'Marcar como pendiente' in pg.locator('.tkbtns').inner_text(), f'{W}: marcada utilizada desde la vista')
        pg.evaluate("App.close()"); pg.wait_for_timeout(300)
        # calendario con todas las pendientes (solo la demo)
        with pg.expect_download() as dl: pg.click('text=Agregar las pendientes al calendario')
        ics=open(dl.value.path(),encoding='utf-8',newline='').read()
        chk(ics.count('BEGIN:VEVENT')==1 and 'Coliseo' in ics and 'Pante' not in ics, f'{W}: todas las pendientes: 1 evento (la utilizada no va)')
        # ---- recargar: sigue todo ----
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1200)
        pg.evaluate("App.tab('tickets'); App.ticketDay(1)"); pg.wait_for_timeout(500)
        pg.click('.tk:has-text("Panteón") .pdfbtn'); pg.wait_for_timeout(700)
        chk(pg.locator('.tkf').count()==2 and pg.locator('.tkf img').count()==1, f'{W}: tras recargar los archivos siguen ahí')
        pg.evaluate("App.close()")
        # ---- entrada de ejemplo (compra simulada) ----
        pg.click('.tk:has-text("Coliseo") .pdfbtn'); pg.wait_for_timeout(500)
        chk(pg.locator('.qrbox').count()==1 and pg.locator('#tkPrice').count()==0 and pg.locator('.tkfiles').count()==1, f'{W}: la de ejemplo mantiene su QR y también acepta archivos')
        pg.evaluate("App.close()")
        # ---- eliminar con archivos ----
        pg.click('.tk:has-text("Panteón") .link.danger'); pg.wait_for_timeout(300)
        chk(pg.evaluate("document.querySelector('#dlgback').classList.contains('open')") and 'archivos adjuntos' in pg.locator('#dlg').inner_text(), f'{W}: avisa que borra los archivos')
        pg.click('#dlgYes'); pg.wait_for_timeout(1200)
        chk(len(S(pg)['tickets'])==1 and idb(pg)==0, f'{W}: se borró la entrada y sus archivos (IndexedDB {idb(pg)})')
        chk(not [e for e in errs if 'PAGEERR' in e], f'{W}: sin errores de página {errs[:2]}')
        pg.close()
    b.close()
