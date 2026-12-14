# Mide cuánto tarda en arrancar la app (hasta que se va la pantalla de carga) con un celular lento simulado.
# Uso: python3 medir_arranque.py <salida.json> [corridas]
import sys, json, time, statistics
sys.path.insert(0, '/tmp/h8')
from h import mk
from playwright.sync_api import sync_playwright
OUT = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 5
URL = 'http://localhost:5240/'
def viaje(*ciudades):
    legs = []; d = 19
    for i, c in enumerate(ciudades):
        legs.append({'id': 'L%d' % (i + 1), 'city': c, 'start': '2027-01-%02d' % d, 'end': '2027-01-%02d' % (d + 2), 'hotel': None}); d += 3
    return {'onboarded': True, 'restOff': True, 'trip': {'city': ciudades[0], 'legs': legs}, 'assign': [], 'tickets': []}
ESC = {'sin viaje': None, '1 ciudad (Roma)': viaje('roma'), '3 ciudades (Madrid, Barcelona, Lisboa)': viaje('madrid', 'barcelona', 'lisboa')}
COND = {'lento (CPU x4, 1,6 Mbit/s, 150 ms)': (4, True), 'CPU x4, red rapida': (4, False), 'normal': (1, False)}
PLAN = [('lento (CPU x4, 1,6 Mbit/s, 150 ms)', e) for e in ESC] + [('CPU x4, red rapida', '1 ciudad (Roma)'), ('normal', '1 ciudad (Roma)')]
LISTO = "() => { const s = document.getElementById('splash'); return window.__splashDone !== undefined && (!s || s.getAttribute('data-done') === '1'); }"
res = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info'])
    for cond, esc in PLAN:
        cpu, red = COND[cond]; ms = []; heap = []; kb = []; errores = []
        for i in range(N):
            pg, errs = mk(b, 390)
            tam = {'js': 0, 'n': 0}
            def resp(r):
                if r.url.startswith(URL) and r.url.split('?')[0].endswith('.js'):
                    try: tam['js'] += int(r.headers.get('content-length', '0')); tam['n'] += 1
                    except Exception: pass
            pg.on('response', resp)
            pg.goto(URL); pg.wait_for_selector('#pbody')
            st = ESC[esc]
            pg.evaluate("s => { localStorage.clear(); if (s) localStorage.setItem('viajes-v4', JSON.stringify(s)); }", st)
            tam['js'] = 0; tam['n'] = 0
            cdp = pg.context.new_cdp_session(pg)
            cdp.send('Network.enable'); cdp.send('Network.setCacheDisabled', {'cacheDisabled': True})
            if cpu > 1: cdp.send('Emulation.setCPUThrottlingRate', {'rate': cpu})
            if red: cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 150, 'downloadThroughput': 200000, 'uploadThroughput': 93750})
            t0 = time.time()
            pg.goto(URL, wait_until='commit')
            pg.wait_for_function(LISTO, timeout=180000, polling=20)
            ms.append((time.time() - t0) * 1000)
            pg.wait_for_timeout(1500)
            heap.append(pg.evaluate('performance.memory.usedJSHeapSize') / 1048576); kb.append(tam['js'] / 1024)
            errores += [e for e in errs if 'PAGEERR' in e]
            pg.context.close()
        res.append({'condicion': cond, 'escenario': esc, 'ms_mediana': round(statistics.median(ms)), 'ms_todas': [round(x) for x in ms], 'heap_MB_mediana': round(statistics.median(heap), 1), 'js_KB_bajados': round(statistics.median(kb)), 'archivos_js': tam['n'], 'errores_de_pagina': len(errores)})
        print(json.dumps(res[-1], ensure_ascii=False), flush=True)
    b.close()
json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1)
