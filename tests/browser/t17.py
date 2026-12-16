import sys; sys.path.insert(0,'/tmp/h8')
from h import *
OK=lambda m: print('OK  ',m)
def FAIL(m): print('FALLA',m)
with sync_playwright() as p:
    b=browser(p)
    for W in (390,360,1280):
        mob = W<600
        pg,errs=mk(b,W,844 if mob else 900,mobile=mob)
        setup(pg)
        pg.evaluate("App.tab('settings')"); pg.wait_for_timeout(500)
        ajustes_sub(pg, 'ayuda')      # v58.15: los enlaces legales y la versión están en Ajustes → Ayuda e información
        rows=pg.locator('a.prow[href^="legal/"]')
        (OK if rows.count()==3 else FAIL)(f'{W}: 3 enlaces legales en Ajustes → Ayuda e información ({rows.count()})')
        hrefs=[rows.nth(i).get_attribute('href') for i in range(rows.count())]
        (OK if hrefs==['legal/acerca.html','legal/terminos.html','legal/privacidad.html'] else FAIL)(f'{W}: hrefs {hrefs}')
        ver=pg.locator('#pbody').inner_text()
        (OK if f'versión {app_version()}' in ver else FAIL)(f'{W}: version visible')
        rows.nth(2).scroll_into_view_if_needed(); pg.wait_for_timeout(200)
        pg.screenshot(path=f'/tmp/h8/s/v33_ajustes_{W}.png')
        # horizontal overflow en perfil
        ov=pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        (OK if ov<=0 else FAIL)(f'{W}: sin desborde en Ajustes ({ov})')
        print('   errs:', errs[:3])
        pg.close()
        for name in ('acerca','terminos','privacidad'):
            pg,errs=mk(b,W,844 if mob else 900,mobile=mob)
            pg.goto(f'http://localhost:5240/legal/{name}.html'); pg.wait_for_timeout(500)
            h1=pg.locator('h1').inner_text()
            ov=pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            pend=pg.locator('.pend').count()
            fnt=pg.evaluate("getComputedStyle(document.body).fontFamily")
            back=pg.locator('a.back').get_attribute('href')
            (OK if ov<=0 else FAIL)(f'{W} {name}: h1="{h1}" sin desborde ({ov}) pendientes={pend} back={back}')
            if name=='privacidad':
                tb=pg.evaluate("(()=>{const t=document.querySelector('.tbl');return t.scrollWidth-t.clientWidth})()")
                print('   tabla scroll extra:',tb)
            if W==390: pg.screenshot(path=f'/tmp/h8/s/v33_{name}_{W}.png', full_page=True)
            if W==1280 and name=='privacidad': pg.screenshot(path=f'/tmp/h8/s/v33_{name}_{W}.png')
            print('   errs:', errs[:3])
            pg.close()
    # relleno de datos
    pg,errs=mk(b,390)
    pg.route('**/legal/datos.js', lambda r: r.fulfill(status=200, content_type='text/javascript', body="window.EASY_LEGAL={responsable:'Ana Prueba',email:'hola@ejemplo.com',actualizado:'1 de enero de 2027'}"))
    pg.goto('http://localhost:5240/legal/terminos.html'); pg.wait_for_timeout(400)
    t=pg.locator('article').inner_text()
    (OK if 'Ana Prueba' in t and '1 de enero de 2027' in t and pg.locator('.pend').count()==0 and pg.locator('a[href="mailto:hola@ejemplo.com"]').count()==1 else FAIL)('datos se completan y se saca la marca')
    b.close()
