import sys, json, re, subprocess, os, time, shutil; sys.path.insert(0,'/tmp/h8')
from playwright.sync_api import sync_playwright
# v45 · Sin conexión (incidencias 21, 22, 23, 24) con service worker REAL
DOCS = os.environ.get('DOCS', '/home/claude/viajes-prototipo/docs')
OLD = '/tmp/h8/docs_old30'
PORT = 5251; BASE = f'http://localhost:{PORT}'
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)))
SRV = [None]
def ctl(**k): json.dump(k, open('/tmp/h8/ctl30.json', 'w'))
def start():
    stop()
    e = dict(os.environ); e.update({'PORT': str(PORT), 'DOCS': DOCS})
    SRV[0] = subprocess.Popen(['python3', '/tmp/h8/srv30.py'], env=e, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.6)
def stop():
    if SRV[0]:
        SRV[0].terminate()
        try: SRV[0].wait(5)
        except Exception: SRV[0].kill()
        SRV[0] = None; time.sleep(0.5)
def waitfor(pg, js, secs=20):
    t = time.time()
    while time.time() - t < secs:
        try:
            if pg.evaluate(js): return True
        except Exception: pass
        time.sleep(0.3)
    return False
def keys(pg): return pg.evaluate("caches.keys()")
def toast(pg): return pg.evaluate("document.querySelector('#toast').textContent")
def ents(pg, name): return pg.evaluate("(n) => caches.open(n).then(c => c.keys()).then(k => k.map(r => r.url.replace(location.origin,'')))", name)

sw = open(DOCS + '/sw.js').read()
N = re.search(r'const VERSION = "([\d.]+)"', sw).group(1); P = str(int(N.split('.')[0]) - 1)
# versión «anterior» sintética: la misma app con el número de versión anterior (sw.js y página)
shutil.rmtree(OLD, ignore_errors=True); shutil.copytree(DOCS, OLD)
s = open(OLD + '/sw.js').read().replace(f'const VERSION = "{N}"', f'const VERSION = "{P}"'); s = s.replace(f'?v={N}', f'?v={P}'); open(OLD + '/sw.js', 'w').write(s)
h = open(OLD + '/index.html').read().replace(f'?v={N}', f'?v={P}'); open(OLD + '/index.html', 'w').write(h)

def shell(pg, root='/'): return f'et:{root}:shell-'
LAUNCH = dict(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
def newctx(b, allow=True):
    ctx = b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True, device_scale_factor=2, service_workers='allow' if allow else 'block')
    return ctx
def attach(pg, errs):
    pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:200]))

ctl(docs=DOCS); start()
with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH)

    # ======================= 21 · MapLibre dentro de la app + estado exacto =======================
    ctx = newctx(b); pg = ctx.new_page(); errs = []; attach(pg, errs); reqs = []
    pg.on('request', lambda r: reqs.append(r.url))
    pg.goto(BASE + '/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(500)
    chk(waitfor(pg, "navigator.serviceWorker.controller !== null"), '21: el service worker controla la página')
    chk(waitfor(pg, f"caches.keys().then(k => k.includes('et:/:shell-{N}'))"), f'21: la versión {N} queda guardada en su lugar (et:/:shell-{N})', keys(pg))
    pg.wait_for_timeout(800)
    sh = ents(pg, f'et:/:shell-{N}')
    chk(any('vendor/maplibre-gl.js' in u for u in sh) and any('vendor/maplibre-gl.css' in u for u in sh), '21: MapLibre (js y css) forma parte de lo guardado de la app', [u for u in sh if 'vendor' in u])
    chk(not any('unpkg.com' in u for u in reqs), '21: la app no pide nada a unpkg.com (sin CDN)', [u for u in reqs if 'unpkg' in u])
    chk(pg.evaluate("typeof maplibregl !== 'undefined' && !!document.querySelector('#map .maplibregl-canvas')"), '21: el mapa arranca con MapLibre propio')
    pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(900)
    chk(waitfor(pg, "document.querySelector('#offchip') && document.querySelector('#offchip').textContent === 'Lista'", 10), '21: Perfil dice «Lista» solo cuando está todo', pg.evaluate("document.querySelector('#offchip') && document.querySelector('#offchip').textContent"))
    # falta un archivo esencial → NO dice lista
    pg.evaluate(f"caches.open('et:/:shell-{N}').then(c => c.delete(new Request('/vendor/maplibre-gl.js?v=5.6.0')))")
    pg.evaluate("App.tab('home')"); pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(1200)
    chip = pg.evaluate("document.querySelector('#offchip').textContent")
    chk(chip != 'Lista', '21: si falta un archivo esencial (MapLibre) ya no dice «Lista»', chip)
    pg.evaluate("App.appInfo('off')"); pg.wait_for_timeout(1200)
    m = pg.evaluate("document.querySelector('#modal').innerText.replace(/\\s+/g,' ')")
    chk('La app abre sin internet' not in m and 'Falta guardar' in m, '21: la ventana de sin conexión dice que falta guardar algo (y no dice que la app abre sin internet)', m[:200])
    pg.evaluate("App.offRefresh()"); pg.wait_for_timeout(2500)
    chk('al día' in toast(pg), '21: «Actualizar lo guardado» completa lo que faltaba y recién ahí dice «al día»', toast(pg))
    chk(any('vendor/maplibre-gl.js' in u for u in ents(pg, f'et:/:shell-{N}')), '21: el archivo que faltaba volvió a guardarse')
    pg.wait_for_timeout(800)
    pg.evaluate("App.close()"); pg.evaluate("App.tab('home')"); pg.evaluate("App.tab('profile')")
    chk(waitfor(pg, "document.querySelector('#offchip').textContent === 'Lista'", 8), '21: vuelve a decir «Lista»')
    pg.evaluate("App.appInfo('off')"); pg.wait_for_timeout(1200)
    m2 = pg.evaluate("document.querySelector('#modal').innerText.replace(/\\s+/g,' ')")
    chk('La app abre sin internet' in m2 and 'Falta guardar' not in m2, '21: ya completa, la ventana vuelve a decir «La app abre sin internet» (v56)', m2[:200])
    pg.evaluate("App.close()")
    # sin internet de verdad: cerrar y reabrir
    pg.evaluate("localStorage.setItem('viajes-v4', JSON.stringify({onboarded:true,restOff:true,trip:{city:'paris',legs:[{id:'L',city:'paris',start:'2027-01-19',end:'2027-01-21',hotel:null}]},assign:[{uid:'a1',id:'eiffel',day:0}],tickets:[]}))")
    stop(); pg.reload(); pg.wait_for_timeout(3000)
    chk(pg.evaluate("typeof App === 'object' && typeof maplibregl !== 'undefined'"), '21: SIN INTERNET: abre y MapLibre está (viene de lo guardado)')
    chk(pg.evaluate("!!document.querySelector('#map .maplibregl-canvas')"), '21: SIN INTERNET: el mapa se arma')
    pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(500)
    chk('Torre Eiffel' in pg.evaluate("document.querySelector('#pbody').innerText"), '21: SIN INTERNET: el itinerario se ve')
    chk(not errs, '21: sin errores de página', errs[:2])
    pg.close(); ctx.close()
    start()

    # ======================= 21 · el mapa puede fallar sin trabar el resto =======================
    ctx = newctx(b, allow=False); pg = ctx.new_page(); errs = []; attach(pg, errs)
    pg.route('**/maplibre-gl.js*', lambda r: r.abort())
    pg.goto(BASE + '/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1500)
    pg.evaluate("localStorage.setItem('viajes-v4', JSON.stringify({onboarded:true,restOff:true,trip:{city:'paris',legs:[{id:'L',city:'paris',start:'2027-01-19',end:'2027-01-21',hotel:null}]},assign:[{uid:'a1',id:'eiffel',day:0}],tickets:[]}))")
    pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1800)
    chk(not errs, '21: MapLibre no llega → la app arranca sin errores de página', errs[:2])
    chk(pg.evaluate("document.querySelector('#pbody').innerText.length > 100"), '21: MapLibre no llega → Inicio se dibuja igual')
    note = pg.evaluate("(() => { const n = document.querySelector('#mapnote'); return n && !n.hidden ? n.textContent : null })()")
    chk(note and 'No se pudo cargar el mapa' in note, '21: se avisa en el mapa, con el estado exacto', note)
    pg.evaluate("App.tab('trip')"); pg.wait_for_timeout(500)
    chk('Torre Eiffel' in pg.evaluate("document.querySelector('#pbody').innerText"), '21: sin mapa, el itinerario sigue funcionando')
    pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(500); pg.evaluate("App.appInfo('off')"); pg.wait_for_timeout(900)
    m = pg.evaluate("document.querySelector('#modal').innerText.replace(/\\s+/g,' ')")
    chk('El mapa no está disponible' in m, '21: Perfil · Sin conexión explica que el mapa no está disponible', m[:300])
    pg.close(); ctx.close()

    # ======================= 22 · el servidor falla (503) =======================
    ctx = newctx(b); pg = ctx.new_page(); errs = []; attach(pg, errs)
    pg.goto(BASE + '/'); pg.wait_for_selector('#pbody')
    waitfor(pg, f"caches.keys().then(k => k.includes('et:/:shell-{N}'))"); pg.wait_for_timeout(1500)
    ctl(docs=DOCS, status={'/': 503, '/index.html': 503, '/manifest.webmanifest': 503, '/legal/privacidad.html': 503})
    pg.goto(BASE + '/'); pg.wait_for_timeout(2500)
    chk(pg.evaluate("!!document.querySelector('#pbody') && document.title === 'Belanco'"), '22: el servidor devuelve 503 → se abre lo guardado (no la página de error)', pg.evaluate("document.body.innerText.slice(0,80)"))
    r = pg.evaluate("fetch('manifest.webmanifest').then(r => [r.status, r.headers.get('content-type')])")
    chk(r[0] == 200, '22: un archivo propio con 503 se sirve de lo guardado', r)
    bad = pg.evaluate(f"caches.open('et:/:shell-{N}').then(c => c.keys()).then(ks => Promise.all(ks.map(k => caches.match(k).then(r => r && r.status)))).then(l => l.filter(s => s !== 200))")
    chk(bad == [], '22: ningún error (5xx) quedó guardado', bad)
    r = pg.evaluate("fetch('legal/privacidad.html').then(r => r.status)")
    chk(r == 200, '22: la política de privacidad con 503 → lo guardado', r)
    ctl(docs=DOCS, status={'/legal/nueva.html': 404})
    r = pg.evaluate("fetch('legal/nueva.html').then(r => r.status)")
    chk(r == 404, '22: un 404 se muestra tal cual (no se inventa)', r)
    chk(not [e for e in errs if 'PAGEERR' in e], '22: sin errores de página', errs[:2])
    pg.close(); ctx.close()
    ctl(docs=DOCS)

    # ======================= 23 · dos apps en el mismo dominio =======================
    ctx = newctx(b)
    pa = ctx.new_page(); pb = ctx.new_page()
    pa.goto(BASE + '/a/'); pa.wait_for_selector('#pbody'); pb.goto(BASE + '/b/'); pb.wait_for_selector('#pbody')
    chk(waitfor(pa, f"caches.keys().then(k => k.includes('et:/a/:shell-{N}'))"), '23: la app en /a/ guarda lo suyo con su ruta en el nombre', keys(pa))
    chk(waitfor(pb, f"caches.keys().then(k => k.includes('et:/b/:shell-{N}'))"), '23: la app en /b/ guarda lo suyo aparte', keys(pb))
    pa.evaluate("Promise.all([caches.open('otro-sitio').then(c => c.put('/x', new Response('1'))), caches.open('et-ajeno').then(c => c.put('/y', new Response('1'))), caches.open('et:/b/:map-v1').then(c => c.put('/tile', new Response('1')))])")
    regs = pa.evaluate("navigator.serviceWorker.getRegistrations().then(r => r.map(x => x.scope).sort())")
    chk(len(regs) == 2 and regs[0].endswith('/a/') and regs[1].endswith('/b/'), '23: hay dos registros, uno por ruta', regs)
    pa.evaluate("App.tab('profile')"); pa.wait_for_timeout(500); pa.evaluate("App.offReset()"); pa.wait_for_timeout(300); pa.evaluate("App.dlg(true)"); pa.wait_for_timeout(2000)
    regs = pa.evaluate("navigator.serviceWorker.getRegistrations().then(r => r.map(x => x.scope))")
    ks = keys(pa)
    chk(len(regs) == 1 and regs[0].endswith('/b/'), '23: «Restablecer» en /a/ quita solo el registro de /a/', regs)
    chk(not [k for k in ks if k.startswith('et:/a/:')], '23: y solo sus cachés', ks)
    chk(f'et:/b/:shell-{N}' in ks and 'et:/b/:map-v1' in ks, '23: lo de /b/ queda intacto', ks)
    chk('otro-sitio' in ks and 'et-ajeno' in ks, '23: cachés de otros sitios/apps no se tocan', ks)
    # ?nosw en /a/ (se reinstaló al abrir) tampoco toca /b/
    pa.goto(BASE + '/a/'); pa.wait_for_selector('#pbody'); waitfor(pa, f"caches.keys().then(k => k.includes('et:/a/:shell-{N}'))")
    pa.goto(BASE + '/a/?nosw'); pa.wait_for_timeout(3500)
    ks = keys(pa)
    chk(f'et:/b/:shell-{N}' in ks and 'otro-sitio' in ks and 'et-ajeno' in ks, '23: ?nosw en /a/ no toca a /b/ ni a otros sitios', ks)
    regs = pa.evaluate("navigator.serviceWorker.getRegistrations().then(r => r.map(x => x.scope))")
    chk(any(x.endswith('/b/') for x in regs), '23: el registro de /b/ sigue', regs)
    pa.close(); pb.close(); ctx.close()

    # ======================= 23 · migración de lo guardado por versiones anteriores =======================
    ctl(docs=DOCS)
    ctx = newctx(b); pg = ctx.new_page()
    pg.goto(BASE + '/legal/privacidad.html'); pg.wait_for_timeout(500)   # una página de la app que no instala nada: así lo viejo ya está cuando llega la versión nueva
    pg.evaluate("Promise.all([caches.open('et-shell-44').then(c => c.put('/index.html', new Response('v44'))), caches.open('et-map-v1').then(c => Promise.all([c.put('/9/1/1.pbf', new Response('t1')), c.put('/9/1/2.pbf', new Response('t2'))])), caches.open('et-img-v1').then(c => c.put('/a.jpg', new Response('i'))), caches.open('cache-de-otro').then(c => c.put('/z', new Response('z')))])")
    pg.goto(BASE + '/'); pg.wait_for_selector('#pbody')
    chk(waitfor(pg, f"caches.keys().then(k => k.includes('et:/:shell-{N}') && !k.includes('et-shell-44'))", 25), '23: al instalar, los cachés viejos sin ruta se retiran', keys(pg))
    pg.wait_for_timeout(1200)
    ks = keys(pg)
    chk('et-map-v1' not in ks and 'et-img-v1' not in ks and 'cache-de-otro' in ks, '23: lo ajeno queda', ks)
    chk(len(ents(pg, 'et:/:map-v1')) == 2 and len(ents(pg, 'et:/:img-v1')) == 1, '23: lo que ya habías visto del mapa y fotos pasó al lugar nuevo', (ks))
    pg.close(); ctx.close()

    # ======================= 24 · actualización entera o nada =======================
    ctl(docs=OLD)
    ctx = newctx(b); pg = ctx.new_page(); errs = []; attach(pg, errs)
    pg.goto(BASE + '/'); pg.wait_for_selector('#pbody')
    pg.evaluate("localStorage.setItem('viajes-v4', JSON.stringify({onboarded:true,restOff:true,trip:{city:'paris',legs:[{id:'L',city:'paris',start:'2027-01-19',end:'2027-01-21',hotel:null}]},assign:[{uid:'a1',id:'eiffel',day:0}],tickets:[]}))")
    chk(waitfor(pg, f"caches.keys().then(k => k.includes('et:/:shell-{P}'))"), f'24: versión anterior ({P}) instalada', keys(pg))
    pg.wait_for_timeout(1500)
    # la versión nueva se publica, pero se corta la bajada de app.js
    ctl(docs=DOCS, status={f'/app.js': 503})
    pg.goto(BASE + '/'); pg.wait_for_timeout(4000)
    ks = keys(pg)
    chk(f'et:/:shell-{N}' not in ks, '24: la versión nueva cortada a la mitad no queda guardada a medias', ks)
    chk(f'et:/:shell-{P}' in ks, '24: la anterior sigue intacta', ks)
    old_idx = pg.evaluate(f"caches.open('et:/:shell-{P}').then(c => c.match('/index.html')).then(r => r.text())")
    chk(f'app.js?v={P}' in old_idx and f'app.js?v={N}' not in old_idx, '24: la página guardada sigue siendo de la versión anterior (no se mezcla con la nueva)', old_idx[-300:])
    pg.evaluate("1")
    # «Actualizar lo guardado» con la bajada cortada: no dice «al día»
    ctl(docs=DOCS, status={'/app.js': 503, '/index.html': 200})
    ctl(docs=DOCS, status={'/app.js': 503})
    # (en la versión anterior la app tiene el código viejo; se pide la comprobación por el módulo de la página anterior)
    r = pg.evaluate("""async () => { const reg = (await navigator.serviceWorker.getRegistrations())[0]; try { await reg.update(); } catch (e) { return 'sin-red'; }
       const w = reg.installing || reg.waiting; if (!w) return 'nada'; await new Promise(res => { const f = () => { if (['installed','activated','redundant'].includes(w.state)) res(); }; w.addEventListener('statechange', f); f(); }); return w.state; }""")
    chk(r in ('redundant', 'sin-red', 'nada'), '24: el worker nuevo no llega a instalarse si falta un archivo', r)
    # sin internet: se abre y es coherente (versión anterior completa)
    stop(); pg.reload(); pg.wait_for_timeout(3000)
    src = pg.evaluate("[...document.querySelectorAll('script[src]')].map(s => s.getAttribute('src'))")
    chk(any(f'app.js?v={P}' in s for s in src) and pg.evaluate("typeof App === 'object'"), f'24: sin internet abre una versión coherente (la {P} completa)', src)
    chk(pg.evaluate("document.querySelector('#pbody').innerText.length > 50"), '24: la app se ve y funciona')
    chk(not [e for e in errs if 'PAGEERR' in e], '24: sin errores de página', errs[:2])
    # una página nueva mezclada con archivos de otra versión no se instala
    start(); ctl(docs=DOCS, index=OLD + '/index.html')
    pg.goto(BASE + '/'); pg.wait_for_timeout(4000)
    ks = keys(pg)
    chk(f'et:/:shell-{N}' not in ks and f'et:/:shell-{P}' in ks, '24: si la página que se baja es de otra versión (despliegue a medias), no se instala', ks)
    # termina bien: se completa, se usa la nueva y se suelta la anterior
    ctl(docs=DOCS)
    pg.goto(BASE + '/'); pg.wait_for_selector('#pbody')
    pg.evaluate("navigator.serviceWorker.getRegistration().then(r => r.update())")
    chk(waitfor(pg, f"caches.keys().then(k => k.includes('et:/:shell-{N}') && !k.includes('et:/:shell-{P}'))", 25), '24: al completarse, la versión nueva reemplaza a la anterior', keys(pg))
    pg.wait_for_timeout(800)
    stop(); pg.reload(); pg.wait_for_timeout(3000)
    src = pg.evaluate("[...document.querySelectorAll('script[src]')].map(s => s.getAttribute('src'))")
    chk(any(f'app.js?v={N}' in s for s in src) and pg.evaluate("typeof App === 'object' && document.querySelector('#pbody').innerText.length > 50"), f'24: sin internet abre la {N} (la nueva, entera)', src)
    chk(pg.evaluate(f"caches.open('et:/:shell-{N}').then(c => c.keys()).then(k => k.length)") >= 20, '24: la nueva tiene todos sus archivos')
    pg.close(); ctx.close()

    # ---- «Actualizar lo guardado» dice la verdad con una versión nueva
    start(); ctl(docs=OLD)
    ctx = newctx(b); pg = ctx.new_page(); errs = []; attach(pg, errs)
    pg.goto(BASE + '/?nosw'); pg.wait_for_timeout(2500)
    pg.goto(BASE + '/'); pg.wait_for_selector('#pbody')
    waitfor(pg, f"caches.keys().then(k => k.includes('et:/:shell-{P}'))"); pg.wait_for_timeout(1500)
    ctl(docs=DOCS, status={'/app.js': 503})
    pg.goto(BASE + '/'); pg.wait_for_timeout(2500)
    ctl(docs=DOCS)
    pg.goto(BASE + '/'); pg.wait_for_selector('#pbody')   # versión nueva en pantalla; el worker viejo todavía manda
    ok = waitfor(pg, "typeof App === 'object' && !!App.offRefresh")
    pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(600)
    pg.evaluate("App.offRefresh()"); pg.wait_for_timeout(6000)
    txt = pg.evaluate("document.body.innerText")
    chk(ok and ('Hay una versión nueva' in txt or 'al día' in toast(pg)), '24: «Actualizar lo guardado» completa la versión nueva o lo dice; nunca un «al día» falso', toast(pg))
    ks = keys(pg)
    chk(f'et:/:shell-{N}' in ks, '24: la versión nueva quedó entera', ks)
    pg.close(); ctx.close()
    b.close()
stop()
print('listo')
