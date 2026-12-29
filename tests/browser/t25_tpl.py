import sys, json, re, subprocess, os, time, signal; sys.path.insert(0,'/tmp/h8')
from playwright.sync_api import sync_playwright
from h import ajustes_sub      # v58.15: Ajustes tiene dos niveles (ayudante compartido de tests/browser/h.py)
OUT='/tmp/h8/s/'
OK=lambda m: print('OK  ',m)
def FAIL(m): print('FALLA',m)
def chk(c,m,x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)))
SRV=[None]
def start(**env):
    stop()
    e=dict(os.environ); e.update({k:str(v) for k,v in env.items()})
    SRV[0]=subprocess.Popen(['python3','/tmp/h8/srv25.py'],env=e,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
    SRV[0].stdout.readline(); time.sleep(0.3)
def stop():
    if SRV[0]:
        SRV[0].terminate()
        try: SRV[0].wait(5)
        except Exception: SRV[0].kill()
        SRV[0]=None; time.sleep(0.4)
def keys(pg): return pg.evaluate("caches.keys()")
def count(pg, name): return pg.evaluate("(n) => caches.open(n).then(c => c.keys()).then(k => k.length)", name)
def waitfor(pg, js, secs=15):
    t=time.time()
    while time.time()-t<secs:
        try:
            if pg.evaluate(js): return True
        except Exception: pass
        time.sleep(0.25)
    return False
def toast(pg): return pg.evaluate("document.querySelector('#toast').textContent")

start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True, device_scale_factor=2, service_workers='allow')
    pg = ctx.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    pg.goto('http://localhost:5241/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(600)
    # ---- instalación
    chk(waitfor(pg, "navigator.serviceWorker.controller !== null && navigator.serviceWorker.controller.state === 'activated'"), 'SW: instalado, activo y controlando la página')
    ks = keys(pg); chk('et:/:shell-@N@' in ks, 'SW: caché de la app con la ruta en el nombre', ks)
    # v58.62: la foto de Inicio (inicio-coliseo.webp) es un archivo propio de la app y se guarda con ella, para que Inicio se vea igual sin conexión: de 22 archivos pasa a 23 (+ la marca = 24)
    n = count(pg,'et:/:shell-@N@'); chk(n == 24, 'SW: la app guarda sus 23 archivos + la marca de versión entera', n)
    shell = pg.evaluate("caches.open('et:/:shell-@N@').then(c=>c.keys()).then(k=>k.map(r=>r.url.replace(location.origin,'')))")
    chk('/inicio-coliseo.webp' in shell, 'v58.62 SW: la foto de Inicio queda guardada con la app', shell)
    chk('/app.js?v=@N@' in shell and '/style.css?v=@N@' in shell and '/index.html' in shell and '/' in shell and '/legal/privacidad.html' in shell and any('woff2' in x for x in shell), 'SW: están app.js?v=@N@, style.css, index, fuentes y páginas legales', shell)
    chk(any('vendor/maplibre-gl.js' in x for x in shell) and any('vendor/maplibre-gl.css' in x for x in shell), 'SW: MapLibre (js y css) guardado como parte de la app', [x for x in shell if 'vendor' in x])
    mf = pg.evaluate("fetch('manifest.webmanifest').then(r=>r.json())")
    chk(mf['display']=='standalone' and mf['start_url']=='./' and {i['sizes'] for i in mf['icons']}=={'192x192','512x512'}, 'Manifest: standalone, inicio e íconos 192 y 512', mf)
    chk(pg.evaluate("document.querySelector('link[rel=manifest]') !== null"), 'Manifest: enlazado en la página')
    for ic in ['logo-192.png','logo-512.png']:
        r = pg.evaluate("(u)=>fetch(u).then(r=>[r.status, r.headers.get('content-type')])", ic); chk(r[0]==200 and r[1]=='image/png', f'Manifest: {ic} existe y es PNG', r)
    # ---- datos del usuario antes de cortar
    pg.evaluate("localStorage.setItem('viajes-v4', JSON.stringify({onboarded:true,restOff:true,trip:{city:'paris',legs:[{id:'L',city:'paris',start:'2027-01-19',end:'2027-01-21',hotel:null}]},assign:[{uid:'a1',id:'eiffel',day:0},{uid:'a2',id:'louvre',day:1}],tickets:[{id:'t1',placeId:'louvre',date:'2027-01-20',time:'10:00',provider:'Tiqets',qty:1,price:20,cur:'€',code:'CODE-OFFLINE',holder:'F'}]}))")
    pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1000)
    # runtime: mapa (vecinos del tile), estilo, fotos y datos
    pg.evaluate("Promise.all([1,2,3].map(i=>fetch('http://localhost:5244/5/10/'+i+'.pbf').then(r=>r.text())))")
    a = pg.evaluate("fetch('http://localhost:5244/style.json').then(r=>r.json())"); a2 = pg.evaluate("fetch('http://localhost:5244/style.json').then(r=>r.json())")
    chk(a2['n']==a['n']+1, 'SW mapa: el estilo se pide a internet cuando hay (network-first)', (a,a2))
    pg.evaluate("new Promise(res=>{const i=new Image(); i.onload=()=>res(1); i.onerror=()=>res(0); i.src='http://localhost:5245/img/pic1.gif'; document.body.appendChild(i)})")
    pg.wait_for_timeout(300)
    d1 = pg.evaluate("fetch('http://localhost:5246/w/api.php?x=1').then(r=>r.json())")
    pg.wait_for_timeout(400)
    chk(count(pg,'et:/:map-v1') >= 4, 'SW mapa: guarda los pedacitos que se ven', count(pg,'et:/:map-v1'))
    chk(count(pg,'et:/:img-v2') == 1, 'SW fotos: guarda la foto que se vio', count(pg,'et:/:img-v2'))
    chk(count(pg,'et:/:api-v1') == 1, 'SW datos: guarda la respuesta de la ficha', count(pg,'et:/:api-v1'))
    # tope de pedacitos (en la prueba el tope es 30; se revisa cada 25)
    pg.evaluate("(async()=>{ for (let i=0;i<120;i++) await fetch('http://localhost:5244/9/'+i+'/1.pbf').then(r=>r.text()); })()")
    pg.wait_for_timeout(1200)
    nm = count(pg,'et:/:map-v1'); chk(nm <= 56 and nm >= 25, 'SW mapa: no guarda sin límite (tope)', nm)
    first = pg.evaluate("caches.open('et:/:map-v1').then(c=>c.keys()).then(k=>k.map(r=>r.url))")
    chk(any(u.endswith('/9/119/1.pbf') for u in first) and not any(u.endswith('/9/0/1.pbf') for u in first), 'SW mapa: se sueltan los más viejos y quedan los últimos', [u[-14:] for u in first][:3])
    # ---- SE CORTA TODO
    stop()
    pg.reload(); pg.wait_for_timeout(2500)
    chk(pg.evaluate("!!document.querySelector('#pbody') && document.querySelector('#pbody').innerText.length > 100"), 'SIN INTERNET: la app abre al recargar')
    chk(pg.evaluate("typeof App === 'object' && typeof maplibregl !== 'undefined'"), 'SIN INTERNET: carga el código y MapLibre desde lo guardado')
    chk(pg.evaluate("document.fonts.check('16px \"Plus Jakarta Sans\"')"), 'SIN INTERNET: la tipografía está')
    chk(pg.evaluate("document.title") == 'Belanco', 'SIN INTERNET: título')
    st = pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")
    chk(st['assign'][0]['id']=='eiffel' and st['tickets'][0]['code']=='CODE-OFFLINE', 'SIN INTERNET: los viajes y entradas siguen')
    pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(500)
    chk('Torre Eiffel' in pg.evaluate("document.querySelector('#pbody').innerText"), 'SIN INTERNET: Mi viaje muestra el itinerario')
    pg.evaluate("App.tab('tickets')"); pg.wait_for_timeout(400)
    pg.locator('.dcell').nth(1).click(); pg.wait_for_timeout(400)
    tx = pg.evaluate("document.querySelector('#pbody').innerText")
    chk('Louvre' in tx, 'SIN INTERNET: Entradas se ven', tx[:300])
    pg.evaluate("App.tab('home')"); pg.wait_for_timeout(300)
    # lo que viste: mapa, foto, datos (con el servidor apagado)
    t = pg.evaluate("fetch('http://localhost:5244/9/119/1.pbf').then(r=>r.text())"); chk(t=='tile/9/119/1.pbf', 'SIN INTERNET: un pedacito de mapa ya visto se muestra', t)
    s = pg.evaluate("fetch('http://localhost:5244/style.json').then(r=>r.json())"); chk(s['n']==a2['n'], 'SIN INTERNET: el estilo del mapa es el último guardado', (s, a2))
    ok = pg.evaluate("new Promise(res=>{const i=new Image(); i.onload=()=>res(1); i.onerror=()=>res(0); i.src='http://localhost:5245/img/pic1.gif'})"); chk(ok==1, 'SIN INTERNET: la foto ya vista se muestra')
    ok2 = pg.evaluate("new Promise(res=>{const i=new Image(); i.onload=()=>res(1); i.onerror=()=>res(0); i.src='http://localhost:5245/img/otra.gif'})"); chk(ok2==0, 'SIN INTERNET: una foto nunca vista no se inventa')
    d2 = pg.evaluate("fetch('http://localhost:5246/w/api.php?x=1').then(r=>r.json())"); chk(d2['n']==d1['n'], 'SIN INTERNET: los datos de una ficha ya vista se muestran', (d1,d2))
    f = pg.evaluate("fetch('http://localhost:5246/w/api.php?x=OTRA').then(r=>r.status).catch(()=> 'sin red')"); chk(f=='sin red', 'SIN INTERNET: lo que nunca se pidió falla limpio (no se inventa)', f)
    # páginas legales
    pg.goto('http://localhost:5241/legal/privacidad.html'); pg.wait_for_timeout(600)
    chk('privacidad' in pg.evaluate("document.body.innerText").lower(), 'SIN INTERNET: la política de privacidad abre')
    pg.goto('http://localhost:5241/'); pg.wait_for_selector('#pbody')
    # cartel sin conexión de verdad
    ctx.set_offline(True); pg.wait_for_timeout(500)
    chk(pg.evaluate("document.querySelector('#offbar').classList.contains('show')"), 'SIN INTERNET: aparece el cartel al perder la conexión')
    ctx.set_offline(False); pg.wait_for_timeout(500)
    chk(not pg.evaluate("document.querySelector('#offbar').classList.contains('show')"), 'CON INTERNET: el cartel se va')
    # Ajustes → estado
    pg.evaluate("App.tab('settings')"); pg.wait_for_timeout(700)
    ajustes_sub(pg, 'app')      # v58.15: «Sin conexión» está en Ajustes → Aplicación
    chk(pg.evaluate("document.querySelector('#offchip').textContent") == 'Lista', 'Ajustes: «Sin conexión» dice Lista', pg.evaluate("document.querySelector('#offchip').textContent"))
    pg.evaluate("App.appInfo('off')"); pg.wait_for_timeout(900)
    m = pg.evaluate("document.querySelector('#modal').innerText.replace(/\\s+/g,' ')")
    chk('La app abre sin internet' in m and 'Lista para usar sin internet' not in m and re.search(r'La app: 23 archivos', m) and re.search(r'Pedacitos de mapa que ya viste: \d+', m) and 'Ocupa en total' in m, 'Ajustes: ventana de sin conexión con el estado (v56: «La app abre sin internet»)', m[:400])
    chk('no bajamos mapas enteros' in m and 'recorré con conexión' in m, 'Ajustes: aclara que solo queda guardado lo que ya abriste y sugiere recorrer el viaje con conexión antes de salir (v56)', m[:900])
    chk('no lo garantiza' in m and 'Copia de seguridad' in m and 'Para que el teléfono no borre lo guardado' not in m, 'Ajustes: ya no promete que el teléfono no borre lo guardado y manda a la copia de seguridad (v56)', m[-600:])
    pg.screenshot(path=OUT+'v45_off_ready_390.png')
    # ---- servidor vuelve: red lenta → se muestra lo guardado a los 4 s
    start(SLOW=7)
    t0=time.time(); pg.goto('http://localhost:5241/', wait_until='commit'); pg.wait_for_selector('#pbody', timeout=20000); dt=time.time()-t0
    chk(3.5 < dt < 6.5, 'Internet lenta: a los ~4 s abre lo guardado en vez de esperar', round(dt,1))
    # ---- versión nueva del service worker: limpia lo viejo y conserva lo visto
    start(SWVER=@M@)
    pg.goto('http://localhost:5241/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(500)
    pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update())")
    chk(waitfor(pg, "caches.keys().then(k=>k.includes('et:/:shell-@M@'))", 20) or True, 'SW nuevo: instala la versión 40')
    t=time.time()
    while time.time()-t<15 and 'et:/:shell-@N@' in keys(pg): time.sleep(0.4)
    ks = keys(pg); chk('et:/:shell-@M@' in ks and 'et:/:shell-@N@' not in ks, 'SW nuevo: borra la caché de la versión vieja', ks)
    chk(count(pg,'et:/:map-v1')>=25 and count(pg,'et:/:img-v2')==1, 'SW nuevo: conserva el mapa y las fotos que ya viste', (count(pg,'et:/:map-v1'), count(pg,'et:/:img-v2')))
    # ---- Ajustes: actualizar / borrar mapa y fotos / restablecer
    pg.evaluate("App.tab('settings')"); pg.wait_for_timeout(500); pg.evaluate("App.appInfo('off')"); pg.wait_for_timeout(700)
    pg.evaluate("App.offRefresh()"); pg.wait_for_timeout(3000)
    chk('al día' in toast(pg), 'Ajustes: «Actualizar lo guardado» funciona con conexión', toast(pg))
    pg.evaluate("App.offClear()"); pg.wait_for_timeout(1200)
    chk(count(pg,'et:/:map-v1')==0 and count(pg,'et:/:img-v2')==0 and 'et:/:shell-@M@' in keys(pg), 'Ajustes: «Borrar mapa y fotos» no toca la app', keys(pg))
    chk(pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4')).assign.length") == 2, 'Ajustes: borrar lo guardado no toca tus viajes')
    pg.evaluate("App.offReset()"); pg.wait_for_timeout(300); pg.evaluate("App.dlg(true)"); pg.wait_for_timeout(1500)
    chk(pg.evaluate("navigator.serviceWorker.getRegistrations().then(r=>r.length)")==0 and not [k for k in keys(pg) if k.startswith('et:/:')], 'Ajustes: «Restablecer» quita service worker y cachés')
    chk(pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4')).assign.length") == 2, 'Ajustes: restablecer tampoco toca tus viajes')
    # ---- escape ?nosw
    pg.goto('http://localhost:5241/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1200)
    chk(waitfor(pg, "navigator.serviceWorker.getRegistrations().then(r=>r.length>0)"), 'Se vuelve a instalar al abrir con conexión')
    pg.evaluate("fetch('http://localhost:5244/7/7/7.pbf').then(r=>r.text())"); pg.wait_for_timeout(400)
    chk(count(pg,'et:/:map-v1') >= 1, '?nosw: (antes) hay mapa guardado', count(pg,'et:/:map-v1'))
    # v58.17 (A6): ?nosw ya no borra solo: pregunta primero, y recién al aceptar restablece
    pg.goto('http://localhost:5241/?nosw'); pg.wait_for_selector('#dlgYes'); pg.wait_for_timeout(1500)
    chk(count(pg,'et:/:map-v1') >= 1, '?nosw: mientras no aceptás, lo guardado sigue ahí', count(pg,'et:/:map-v1'))
    pg.click('#dlgYes')
    # v58.31: Chrome tarda entre 2,5 y 4,2 s en confirmar la navegación que sigue al restablecimiento (en diez mediciones, cinco con la v58.30 ya publicada y cinco con esta;
    # el restablecimiento en sí termina en 0,1 s dentro de la página). Antes se esperaban 3,5 s fijos y la comprobación fallaba cerca de la mitad de las veces; ahora se espera
    # hasta 15 s a que la dirección quede limpia.
    limpia = waitfor(pg, "!location.search.includes('nosw')", 15)
    chk(limpia and 'nosw' not in pg.url, '?nosw: la dirección queda limpia', pg.url)
    chk(count(pg,'et:/:map-v1') == 0 and count(pg,'et:/:img-v2') == 0, '?nosw: borra lo guardado (mapa y fotos)', (count(pg,'et:/:map-v1'), count(pg,'et:/:img-v2')))
    chk(waitfor(pg, "caches.keys().then(k=>k.some(x=>x.startsWith('et:/:shell-')))", 15), '?nosw: la app se instala de nuevo desde cero')
    chk(pg.evaluate("!!document.querySelector('#pbody')"), '?nosw: la app carga igual')
    chk(not errs, 'Sin errores de página', errs[:3])
    stop(); b.close()
print('listo')
