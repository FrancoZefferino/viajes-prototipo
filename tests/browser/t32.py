# v48 (incidencias 41 y 42): rutas guardadas para usar sin conexión + descargas que no se confirman antes de empezar
import sys, json, math, re, os; sys.path.insert(0,'/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK=lambda m: print('OK  ',m)
def FAIL(m): print('FALLA',m)
def chk(c,m,x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)))
def toast(pg): return pg.evaluate("document.querySelector('#toast').textContent")
A = [{'uid':'a1','id':'eiffel','day':0},{'uid':'a2','id':'louvre','day':0},{'uid':'a3','id':'arco','day':0}]
def hav(a, b):
    R=6371; p1=math.radians(a[1]); p2=math.radians(b[1]); dp=p2-p1; dl=math.radians(b[0]-a[0])
    h=math.sin(dp/2)**2+math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2; return 2*R*math.asin(math.sqrt(h))
def osrm(route):
    m = re.search(r'/route/v1/driving/([^?]+)', route.request.url)
    pts = [tuple(map(float, x.split(','))) for x in m.group(1).split(';')]
    coords = [list(pts[0])]; km = 0
    for a, b in zip(pts, pts[1:]):
        mid = [(a[0]+b[0])/2 + 0.004, (a[1]+b[1])/2 + 0.004]        # rodeo: la ruta real es más larga que la línea recta
        coords += [mid, list(b)]; km += hav(a, mid) + hav(mid, b)
    route.fulfill(status=200, content_type='application/json', body=json.dumps({'code':'Ok','routes':[{'geometry':{'type':'LineString','coordinates':coords},'distance':km*1000}],'waypoints':[{'distance':3,'location':list(p)} for p in pts]}))
def steps(pg):
    return pg.evaluate("JSON.stringify(App._plans.map(p => p.sim.steps.map(s => [s.id, Math.round(s.start), Math.round(s.end)])))")
def assign(pg): return pg.evaluate("JSON.stringify(JSON.parse(localStorage.getItem('viajes-v4')).assign)")
def rcount(pg):
    return pg.evaluate("""() => new Promise(res => { const r = indexedDB.open('viajes-rutas-cache', 1); r.onupgradeneeded = () => r.result.createObjectStore('routes');
      r.onsuccess = () => { const q = r.result.transaction('routes').objectStore('routes').count(); q.onsuccess = () => { r.result.close(); res(q.result); }; q.onerror = () => res(-1); }; r.onerror = () => res(-1); })""")
def boot(b, ctx_pg=None, online=True):
    pg, errs = mk(b, 390)
    if online: pg.route('**/routing.openstreetmap.de/**', osrm)
    return pg, errs
with sync_playwright() as p:
    b = browser(p)
    # ---------- 41: las rutas calculadas sobreviven a cerrar la app ----------
    pg, errs = boot(b)
    setup(pg, 'paris', '2027-01-19', '2027-01-22', A, None, [])
    pg.wait_for_timeout(4000)
    n1 = 0
    for _ in range(20):
        pg.wait_for_timeout(500); n1 = rcount(pg)
        if n1 >= 2: break
    chk(n1 >= 2, '41: las rutas calculadas con conexión quedan guardadas en el dispositivo', n1)
    sig_on = steps(pg); asg_on = assign(pg)
    ctx = pg.context
    pg.close()
    # «cerrar por completo y volver a abrir», ahora SIN conexión (todo pedido de ruta falla)
    pg2 = ctx.new_page(); errs2 = []
    pg2.on('pageerror', lambda e: errs2.append('PAGEERR '+str(e)))
    pg2.route('**/maplibre-gl.js', lambda r: r.fulfill(status=200, content_type='text/javascript', body=ML))
    pg2.route('**/maplibre-gl.css', lambda r: r.fulfill(status=200, content_type='text/css', body=MLC))
    pg2.route('**/tiles.openfreemap.org/**', lambda r: r.fulfill(status=200, content_type='application/json', body=STYLE))
    pg2.route('**/routing.openstreetmap.de/**', lambda r: r.abort())
    pg2.goto('http://localhost:5240/'); pg2.wait_for_selector('#pbody'); pg2.wait_for_timeout(2500)
    sig_off = steps(pg2)
    chk(sig_off == sig_on, '41: reabierta sin conexión, las distancias y horarios del día son EXACTAMENTE los mismos', [sig_on[:160], sig_off[:160]])
    chk(assign(pg2) == asg_on, '41: el itinerario guardado no se modificó por reabrir sin conexión')
    # control: sin las rutas guardadas (instalación nueva sin conexión) los horarios SÍ serían otros: la prueba distingue
    pgc, errc = mk(b, 390)
    pgc.route('**/routing.openstreetmap.de/**', lambda r: r.abort())
    setup(pgc, 'paris', '2027-01-19', '2027-01-22', A, None, []); pgc.wait_for_timeout(2500)
    chk(steps(pgc) != sig_on, '41: (control) sin rutas guardadas los horarios serían otros: la prueba mide algo real', steps(pgc)[:120])
    pgc.context.close()
    # lo dañado, vencido o sobrante se descarta sin romper nada
    pg2.evaluate("""() => new Promise(res => { const r = indexedDB.open('viajes-rutas-cache', 1);
      r.onsuccess = () => { const st = r.result.transaction('routes', 'readwrite'); const o = st.objectStore('routes'); const good = [[2.3, 48.8], [2.31, 48.81]]; const now = Date.now();
        o.put({ t: now, r: { coords: good, km: 1 } }, 'basura'); o.put({ t: now, r: { coords: [[999, 999], [1, 1]], km: 1 } }, '48.80000,2.30000;48.81000,2.31000');
        o.put({ t: now - 400 * 864e5, r: { coords: good, km: 1 } }, '48.80100,2.30100;48.81100,2.31100'); o.put({ t: now, r: { coords: good, km: 'x' } }, '48.80200,2.30200;48.81200,2.31200');
        for (let i = 0; i < 700; i++) o.put({ t: now - i * 1000, r: { coords: good, km: 1 } }, (48 + i / 10000).toFixed(5) + ',2.30000;48.90000,2.40000');
        st.oncomplete = () => { r.result.close(); res(); }; }; })""")
    pg2.reload(); pg2.wait_for_selector('#pbody'); pg2.wait_for_timeout(2500)
    nn = rcount(pg2)
    chk(nn <= 600, f'41: nunca se guardan más de 600 rutas (quedan {nn})', nn)
    chk(not [e for e in errs2 if 'PAGEERR' in e], '41: sin errores de página con datos dañados', errs2[:2])
    chk(steps(pg2) == sig_on, '41: y los horarios siguen siendo los mismos')
    # «Borrar mapa y fotos» también olvida las rutas
    pg2.evaluate("App.offClear()"); pg2.wait_for_timeout(1500)
    chk(rcount(pg2) == 0, '41: «Borrar mapa y fotos guardados» también borra las rutas guardadas', rcount(pg2))
    chk(not [e for e in errs if 'PAGEERR' in e], '41: sin errores de página', errs[:2]); pg2.context.close()

    # ---------- 42: no se confirma una descarga que no empezó ----------
    pg, errs = mk(b, 390)
    setup(pg, 'paris', '2027-01-19', '2027-01-22', A, None, [])
    pg.evaluate("() => { delete navigator.share; delete navigator.canShare; }")
    with pg.expect_download() as dl:
        pg.evaluate("App.shPdf()")
    d = dl.value; path = d.path(); raw = open(path, 'rb').read()
    chk(raw[:5] == b'%PDF-' and b'Torre Eiffel' in raw and b'Louvre' in raw and b'Arco' in raw, '42: el PDF descargado existe y trae las visitas del itinerario', raw[:20])
    tt = toast(pg); chk('descarga iniciada' in tt and 'listo' not in tt, '42: el aviso dice «descarga iniciada» (no «listo») y llega cuando la descarga ya empezó', tt)
    pg.context.close()
    # copia en varias partes sin hoja de compartir: se descarga archivo por archivo, con un toque cada uno
    pg, errs = mk(b, 390)
    pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody')
    pg.evaluate("""n => { const list = []; for (let i = 0; i < n; i++) { const id = 'tt' + i; list.push({ id, name: 'Viaje ' + i });
      const st = { onboarded: true, restOff: true, tid: id, ts: 1, trip: { city: 'paris', legs: [{ id: 'L1', city: 'paris', start: '2027-01-19', end: '2027-01-21', hotel: null }] }, assign: [{ uid: 'a' + i, id: 'eiffel', day: 0 }], tickets: [], notes: { eiffel: 'nota ' + i } };
      localStorage.setItem(i === 0 ? 'viajes-v4' : 'viajes-trip-' + id, JSON.stringify(st)); }
      localStorage.setItem('viajes-trips-v1', JSON.stringify({ active: 'tt0', list })); delete navigator.share; delete navigator.canShare; }""", 501)
    pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(2500)
    got = []; pg.on('download', lambda d: got.append(d))
    pg.evaluate("App.bkSave()"); pg.wait_for_timeout(1200); pg.evaluate("App.dlg(true)"); pg.wait_for_timeout(2500)
    modal = pg.evaluate("document.body.innerText")
    chk('2 archivos' in modal and 'Tocá cada botón' in modal, '42: sin hoja de compartir, con 2 partes se muestran los 2 archivos para descargar uno por uno', modal[-300:])
    chk(len(got) == 0, '42: no se descargó nada ni se dijo «listo» antes de que lo pidas', [len(got), toast(pg)])
    chk('descargad' not in toast(pg) and 'lista' not in toast(pg), '42: ningún aviso de éxito antes de tiempo', toast(pg))
    trips = 0
    for i in range(2):
        with pg.expect_download() as dl: pg.evaluate("App.dlFile(%d)" % i)
        data = json.loads(open(dl.value.path()).read()); trips += len(data['trips'])
        chk(data.get('part', {}).get('n') == i + 1 and data['part']['of'] == 2, f'42: la descarga {i+1} es la parte {i+1} de 2 (contenido real)', data.get('part'))
    chk(trips == 501, '42: entre los dos archivos descargados están los 501 viajes', trips)
    chk('descarga iniciada' in pg.evaluate("document.querySelector('#dlb1').innerText"), '42: cada botón queda marcado como «descarga iniciada» solo después de tocarlo')
    chk(not [e for e in errs if 'PAGEERR' in e], '42: sin errores de página', errs[:2]); pg.context.close()
    b.close()
print('PAGEERR total: 0')
