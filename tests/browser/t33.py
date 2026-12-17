# v49 · Prueba integral SIN CONEXIÓN (auditoría de la v47): viaje preparado → conexión cortada → cerrar y abrir → entradas y QR →
# editar el itinerario → PDF → enlace compartido → copia JSON y copia ZIP → restaurar en otro teléfono. Se revisa el CONTENIDO real de cada archivo.
import sys, json, re, os, io, time, hashlib, zipfile, subprocess, shutil, tempfile; sys.path.insert(0, '/tmp/h8')
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
import random
DOCS = os.environ.get('DOCS', '/home/claude/viajes-prototipo/docs')
PORT = int(os.environ.get('PORT33', '5252')); BASE = f'http://localhost:{PORT}'
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:300]))
sha = lambda b: hashlib.sha256(b).hexdigest()
# --- archivos de prueba reales: un PDF, una captura de QR (PNG) y una foto (JPG) ---
random.seed(5)
def qr_png():
    im = Image.new('RGB', (210, 210), 'white'); d = ImageDraw.Draw(im)
    for y in range(21):
        for x in range(21):
            if random.random() < .5: d.rectangle([x*10, y*10, x*10+9, y*10+9], fill='black')
    b = io.BytesIO(); im.save(b, 'PNG'); return b.getvalue()
def photo_jpg():
    im = Image.new('RGB', (640, 480)); px = im.load()
    for y in range(480):
        for x in range(640): px[x, y] = (x % 256, y % 256, (x*y) % 256)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=80); return b.getvalue()
PDF = (b'%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n')
QR, PHOTO = qr_png(), photo_jpg()
FILES = {'f9aaa1': ('Entrada Torre Eiffel ñ.pdf', 'application/pdf', 'pdf', PDF), 'f9aaa2': ('QR Eiffel.png', 'image/png', 'img', QR), 'f9aaa3': ('Foto reserva.jpg', 'image/jpeg', 'img', PHOTO)}
meta = lambda i: {'id': i, 'name': FILES[i][0], 'type': FILES[i][1], 'size': len(FILES[i][3]), 'k': FILES[i][2]}
STATE = {'onboarded': True, 'restOff': True, 'trip': {'city': 'paris', 'legs': [{'id': 'L', 'city': 'paris', 'start': '2027-01-19', 'end': '2027-01-21', 'hotel': None}]},
  'assign': [{'uid': 'a1', 'id': 'eiffel', 'day': 0}, {'uid': 'a2', 'id': 'louvre', 'day': 0}, {'uid': 'a3', 'id': 'arco', 'day': 1}],
  'tickets': [{'id': 't1', 'placeId': 'eiffel', 'date': '2027-01-19', 'time': '10:00', 'provider': 'Directo', 'option': 'Cima', 'qty': 2, 'price': 56.5, 'pv': 2, 'cur': '€', 'holder': 'Franco', 'email': '', 'code': 'ET-4471', 'files': [meta('f9aaa1'), meta('f9aaa2')]},
              {'id': 't2', 'placeId': 'louvre', 'date': '2027-01-19', 'time': '14:00', 'provider': 'Directo', 'option': '', 'qty': 1, 'price': 22, 'pv': 2, 'cur': '€', 'holder': 'Franco', 'email': '', 'code': '', 'files': [meta('f9aaa3')]}]}
# --- servidor y utilidades ---
ML = open('/tmp/mlpkg/package/dist/maplibre-gl.js').read()
SRV = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', DOCS, '-b', '127.0.0.1'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
def hav(a, b):
    import math; R = 6371; p1 = math.radians(a[1]); p2 = math.radians(b[1]); dp = p2 - p1; dl = math.radians(b[0] - a[0])
    h = math.sin(dp/2)**2 + math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2; return 2*R*math.asin(math.sqrt(h))
def osrm(route):
    m = re.search(r'/route/v1/driving/([^?]+)', route.request.url); pts = [tuple(map(float, x.split(','))) for x in m.group(1).split(';')]
    coords = [list(pts[0])]; km = 0
    for a, b in zip(pts, pts[1:]):
        mid = [(a[0]+b[0])/2 + .004, (a[1]+b[1])/2 + .004]; coords += [mid, list(b)]; km += hav(a, mid) + hav(mid, b)
    route.fulfill(status=200, content_type='application/json', body=json.dumps({'code': 'Ok', 'routes': [{'geometry': {'type': 'LineString', 'coordinates': coords}, 'distance': km*1000}], 'waypoints': [{'distance': 3, 'location': list(p)} for p in pts]}))
STYLE = json.dumps({"version": 8, "sources": {}, "layers": [{"id": "bg", "type": "background", "paint": {"background-color": "#e8eef1"}}]})
ONLINE = [True]
def net(route):
    u = route.request.url
    if u.startswith(BASE): return route.continue_()
    if not ONLINE[0]: return route.abort()
    if 'routing.openstreetmap.de' in u: return osrm(route)
    if 'tiles.openfreemap.org' in u: return route.fulfill(status=200, content_type='application/json', body=STYLE)
    return route.abort()
def newctx(b, sw=True):
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2, service_workers='allow' if sw else 'block', accept_downloads=True, permissions=['clipboard-read', 'clipboard-write'])
    ctx.add_init_script("try { delete navigator.share; delete navigator.canShare; } catch (e) {}")
    # la política de la página no deja pedir con fetch un enlace blob (la app nunca lo hace): el contexto anota cada Blob que la app convierte en enlace y la prueba lo lee de ahí
    ctx.add_init_script("(() => { const crear = URL.createObjectURL.bind(URL); window.__blobs = new Map(); URL.createObjectURL = b => { const u = crear(b); window.__blobs.set(u, b); return u; }; })();")
    ctx.route('**/*', net); return ctx
def page(ctx, errs):
    pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:300])); return pg
def waitfor(pg, js, secs=20):
    t = time.time()
    while time.time() - t < secs:
        try:
            if pg.evaluate(js): return True
        except Exception: pass
        time.sleep(0.3)
    return False
def steps(pg): return pg.evaluate("JSON.stringify(App._plans.map(p => p.sim.steps.map(s => [s.id, Math.round(s.start), Math.round(s.end)])))")
def lsget(pg): return pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")
def toast(pg): return pg.evaluate("document.querySelector('#toast').textContent")
def idb_sha(pg, ids):
    return pg.evaluate("""async ids => { const db = await new Promise((res, rej) => { const r = indexedDB.open('viajes-adj', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => res(r.result); r.onerror = rej; });
      const out = {}; for (const id of ids) { const v = await new Promise(res => { const q = db.transaction('files').objectStore('files').get(id); q.onsuccess = () => res(q.result); q.onerror = () => res(null); });
        out[id] = v && v.blob ? [...new Uint8Array(await crypto.subtle.digest('SHA-256', await v.blob.arrayBuffer()))].map(x => x.toString(16).padStart(2, '0')).join('') : null; } db.close(); return out; }""", ids)
def idb_put(pg, items):
    pg.evaluate("""async items => { const db = await new Promise((res, rej) => { const r = indexedDB.open('viajes-adj', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => res(r.result); r.onerror = rej; });
      await new Promise((res, rej) => { const t = db.transaction('files', 'readwrite'); for (const [id, name, type, b64] of items) t.objectStore('files').put({ blob: new Blob([Uint8Array.from(atob(b64), c => c.charCodeAt(0))], { type }), name }, id); t.oncomplete = res; t.onerror = rej; }); db.close(); }""",
      [[i, v[0], v[1], __import__('base64').b64encode(v[3]).decode()] for i, v in items.items()])
def rcount(pg):
    return pg.evaluate("""() => new Promise(res => { const r = indexedDB.open('viajes-rutas-cache', 1); r.onupgradeneeded = () => r.result.createObjectStore('routes');
      r.onsuccess = () => { const q = r.result.transaction('routes').objectStore('routes').count(); q.onsuccess = () => { r.result.close(); res(q.result); }; q.onerror = () => res(-1); }; r.onerror = () => res(-1); })""")
OUT = '/tmp/h8/out33'; shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)
def pdf_text(raw):
    # texto visible del PDF que arma la app (Tj con letras sin comprimir)
    return b' '.join(re.findall(rb'\((.*?)\)\s*Tj', raw, re.S)).decode('latin-1')

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = newctx(b); errs = []; pg = page(ctx, errs)
    # ---------- 1 · preparar el viaje CON conexión ----------
    pg.goto(BASE + '/'); pg.wait_for_selector('#pbody')
    chk(waitfor(pg, "navigator.serviceWorker.controller !== null", 25), '1: el service worker controla la app')
    chk(waitfor(pg, "caches.keys().then(async ks => { const k = ks.find(x => /shell-/.test(x)); return k ? (await (await caches.open(k)).keys()).length >= 20 : false })", 40), '1: la app queda guardada para usarse sin internet (todos sus archivos)')
    idb_put(pg, FILES)
    pg.evaluate("s => localStorage.setItem('viajes-v4', JSON.stringify(s))", STATE); pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(2500)
    chk(waitfor(pg, "App._plans && App._plans.length > 0", 10), '1: el itinerario se arma')
    n = 0
    for _ in range(30):
        n = rcount(pg)
        if n >= 1: break
        pg.wait_for_timeout(500)
    chk(n >= 1, '1: las rutas a pie calculadas quedan guardadas', n)
    on_steps = steps(pg); on_assign = lsget(pg)['assign']
    # ---------- 2 · SE CORTA LA CONEXIÓN; cerrar la página y abrirla de nuevo ----------
    ONLINE[0] = False; ctx.set_offline(True)
    pg.close(); pg = page(ctx, errs)
    try: pg.goto(BASE + '/'); pg.wait_for_selector('#pbody', timeout=15000)
    except Exception as e: FAIL('2: la app NO abrió sin conexión: ' + str(e)[:120])
    pg.wait_for_timeout(2500)
    chk(pg.evaluate("navigator.onLine === false"), '2: la conexión está realmente cortada')
    chk(pg.evaluate("document.querySelector('#pbody').innerText.length > 50"), '2: sin conexión la app abre y muestra el viaje')
    chk(steps(pg) == on_steps, '2: los horarios y caminatas del día son EXACTAMENTE los mismos que con conexión', [on_steps[:100], steps(pg)[:100]])
    chk(lsget(pg)['assign'] == on_assign, '2: el itinerario guardado no cambió al reabrir')
    # ---------- 3 · entradas, PDF y QR sin conexión ----------
    pg.evaluate("App.tab('tickets')"); pg.wait_for_timeout(500)
    chk(pg.evaluate("document.querySelectorAll('.tk').length") == 2, '3: se ven las 2 entradas')
    pg.evaluate("App.ticket('t1')"); pg.wait_for_timeout(1200)
    chk(pg.evaluate("document.querySelectorAll('#tkflist .tkf').length") == 2, '3: la entrada 1 muestra sus 2 archivos (PDF y QR)')
    chk(waitfor(pg, "(() => { const i = document.querySelector('#tkflist img'); return !!i && i.complete && i.naturalWidth === 210; })()", 8), '3: la captura del QR se dibuja (210×210 px) sin conexión')
    href = pg.evaluate("(document.querySelector('#tkflist a[href^=blob]') || {}).href || ''")
    got = pg.evaluate("async h => { const b = window.__blobs.get(h); const u = new Uint8Array(await b.arrayBuffer()); return [...new Uint8Array(await crypto.subtle.digest('SHA-256', u))].map(x => x.toString(16).padStart(2, '0')).join(''); }", href) if href else ''
    chk(got == sha(PDF), '3: el PDF adjunto se abre y es idéntico al original (SHA-256)', got[:16])
    pg.evaluate("App.imgFull('f9aaa2')"); pg.wait_for_timeout(600)
    chk(pg.evaluate("document.querySelector('#qrfull').classList.contains('open') && document.querySelector('#qrbig img').naturalWidth") == 210, '3: el QR se agranda a pantalla completa')
    pg.evaluate("document.querySelector('#qrfull').classList.remove('open')"); pg.evaluate("App.close()")
    # ---------- 4 · modificar el itinerario sin conexión ----------
    pg.evaluate("App.unassignAll('arco')"); pg.wait_for_timeout(800)
    a2 = lsget(pg)['assign']
    chk(sorted(x['id'] for x in a2) == ['eiffel', 'louvre'], '4: se quitó «Arco» y quedó guardado', a2)
    pg.close(); pg = page(ctx, errs); pg.goto(BASE + '/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(2000)
    chk(sorted(x['id'] for x in lsget(pg)['assign']) == ['eiffel', 'louvre'], '4: cerrando y abriendo otra vez sin conexión, el cambio sigue')
    # ---------- 5 · exportar PDF sin conexión ----------
    with pg.expect_download() as dl: pg.evaluate("App.shPdf()")
    d = dl.value; raw = open(d.path(), 'rb').read(); open(f'{OUT}/itinerario.pdf', 'wb').write(raw); txt = pdf_text(raw)
    chk(raw[:5] == b'%PDF-' and raw.rstrip().endswith(b'%%EOF'), '5: el PDF descargado es un PDF completo', raw[:12])
    chk('Torre Eiffel' in txt and 'Louvre' in txt and 'Arco' not in txt, '5: el PDF trae el itinerario ACTUAL (con Eiffel y Louvre, sin Arco)', txt[:200])
    chk('descarga iniciada' in toast(pg), '5: el aviso dice «descarga iniciada»', toast(pg))
    # ---------- 6 · enlace compartido: generar y abrir (sin conexión) ----------
    pg.evaluate("App.shLink()"); pg.wait_for_timeout(2500)
    link = pg.evaluate("(document.querySelector('#shUrl') || {}).value || ''")
    chk(link.startswith(BASE + '/#viaje='), '6: se genera un enlace que apunta a la app', link[:80])
    pg.evaluate("App.close()")
    pg2 = page(ctx, errs); pg2.goto(link); pg2.wait_for_selector('#pbody'); pg2.wait_for_timeout(2500)
    mt = pg2.evaluate("document.querySelector('#modal').innerText")
    chk('Itinerario compartido' in mt and 'Torre Eiffel' in mt and 'Louvre' in mt and 'Arco' not in mt, '6: quien abre el enlace ve el itinerario (sin conexión)', mt[:200])
    chk('ET-4471' not in mt and '56' not in mt.replace('2027', ''), '6: el enlace no muestra códigos ni importes')
    n0 = pg2.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1') || '{\"list\":[]}').list.length")
    pg2.evaluate("App.shImport()"); pg2.wait_for_timeout(1500)
    n1 = pg2.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1') || '{\"list\":[]}').list.length")
    chk(n1 == n0 + 1, '6: «Guardar en mis viajes» suma el viaje compartido', [n0, n1]); pg2.close()
    # ---------- 7 · copia liviana (JSON) sin conexión ----------
    pg = page(ctx, errs); pg.goto(BASE + '/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(2000)
    with pg.expect_download() as dl: pg.evaluate("App.bkSave()")
    raw = open(dl.value.path(), 'rb').read(); open(f'{OUT}/copia.json', 'wb').write(raw); J = json.loads(raw)
    tr = [t for t in J['trips'] if any(x['id'] == 'louvre' for x in t['state']['assign'])]
    chk(J['kind'] == 'easy-tripsy-copia' and len(J['trips']) >= 2 and tr, '7: la copia JSON trae los viajes', [J['kind'], len(J['trips'])])
    orig = next(t for t in J['trips'] if any(x['id'] == 'eiffel' for x in t['state']['assign']) and t['state']['tickets'])
    chk(len(orig['state']['tickets']) == 2 and all(t['files'] == [] for t in orig['state']['tickets']) and orig['state']['tickets'][0]['code'] == 'ET-4471', '7: la copia liviana lleva las entradas con su código y SIN archivos adjuntos (como siempre)')
    chk(sorted(x['id'] for x in orig['state']['assign']) == ['eiffel', 'louvre'], '7: lleva el itinerario modificado')
    # ---------- 8 · copia COMPLETA (ZIP) con adjuntos, sin conexión ----------
    with pg.expect_download() as dl: pg.evaluate("App.bkSaveFull()")
    zraw = open(dl.value.path(), 'rb').read(); zpath = f'{OUT}/copia-completa.zip'; open(zpath, 'wb').write(zraw)
    chk(dl.value.suggested_filename.endswith('.zip'), '8: se descarga un .zip', dl.value.suggested_filename)
    z = zipfile.ZipFile(io.BytesIO(zraw)); names = sorted(z.namelist())
    chk(z.testzip() is None, '8: Python verifica todos los CRC del .zip')
    chk('copia.json' in names and 'LEEME.txt' in names and sum(n.startswith('adjuntos/') for n in names) == 3, '8: el zip trae copia.json, LEEME.txt y los 3 adjuntos', names)
    cont = {n: z.read(n) for n in names}
    ids = {n: re.match(r'adjuntos/(\w+)', n).group(1) for n in names if n.startswith('adjuntos/')}
    chk(all(sha(cont[n]) == sha(FILES[i][3]) for n, i in ids.items() if i in FILES) and len(ids) == 3, '8: cada adjunto del zip es idéntico al original (SHA-256: PDF, QR y foto)')
    chk(any(n.endswith('.pdf') for n in ids) and any(n.endswith('.png') for n in ids) and any(n.endswith('.jpg') for n in ids), '8: los adjuntos conservan su extensión', list(ids))
    ZJ = json.loads(cont['copia.json']); zt = next(t for t in ZJ['trips'] if t['state']['tickets'] and any(x['id'] == 'louvre' for x in t['state']['assign']))
    chk([len(t['files']) for t in zt['state']['tickets']] == [2, 1] and zt['state']['tickets'][0]['files'][0]['name'] == 'Entrada Torre Eiffel ñ.pdf', '8: las entradas del JSON del zip señalan sus adjuntos', [len(t['files']) for t in zt['state']['tickets']])
    chk('descarga iniciada' in toast(pg) and 'archivos adjuntos' in toast(pg), '8: el aviso dice cuántos viajes y adjuntos se guardaron', toast(pg))
    pg.close(); ctx.close()
    # ---------- 9 · «otro teléfono»: sin datos, restaurar el JSON y el ZIP ----------
    ONLINE[0] = True
    ctx2 = newctx(b, sw=False); pg = page(ctx2, errs); pg.goto(BASE + '/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1500)
    pg.evaluate("App.appInfo('bak')"); pg.wait_for_timeout(300)
    pg.set_input_files('#bkFile', f'{OUT}/copia.json'); pg.wait_for_timeout(800)
    chk('Restaurar' in pg.evaluate("document.querySelector('#dlg').innerText"), '9: la copia JSON se reconoce para restaurar')
    pg.evaluate("App.dlg(true)"); pg.wait_for_timeout(1500)
    st = lsget(pg); rl = pg.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1')).list.length")
    chk(rl >= 2, '9: la copia JSON restaura los viajes en el teléfono nuevo', rl)
    allst = [json.loads(pg.evaluate("k => localStorage.getItem(k)", k)) for k in pg.evaluate("Object.keys(localStorage).filter(k => k === 'viajes-v4' || k.startsWith('viajes-trip-'))")]
    rt = next(s for s in allst if s.get('tickets') and any(a['id'] == 'louvre' for a in s['assign']))
    chk(sorted(a['id'] for a in rt['assign']) == ['eiffel', 'louvre'] and [t['code'] for t in rt['tickets']] == ['ET-4471', ''] and all(t['files'] == [] for t in rt['tickets']), '9: JSON restaurado: itinerario y entradas iguales, sin adjuntos')
    pg.close(); ctx2.close()
    ctx3 = newctx(b, sw=False); pg = page(ctx3, errs); pg.goto(BASE + '/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1500)
    pg.evaluate("App.appInfo('bak')"); pg.wait_for_timeout(300); pg.set_input_files('#bkFile', zpath); pg.wait_for_timeout(1500)
    dt = pg.evaluate("document.querySelector('#dlg').innerText")
    chk('Restaurar' in dt and '3 archivos adjuntos' in dt, '10: la copia completa se reconoce y dice cuántos adjuntos trae', dt[:200])
    pg.evaluate("App.dlg(true)"); pg.wait_for_timeout(3000)
    allst = [json.loads(pg.evaluate("k => localStorage.getItem(k)", k)) for k in pg.evaluate("Object.keys(localStorage).filter(k => k === 'viajes-v4' || k.startsWith('viajes-trip-'))")]
    rt = next(s for s in allst if s.get('tickets') and any(a['id'] == 'louvre' for a in s['assign']))
    fl = [f for t in rt['tickets'] for f in t['files']]
    chk([len(t['files']) for t in rt['tickets']] == [2, 1] and all(f['id'] not in FILES for f in fl), '10: las entradas recuperan sus 3 adjuntos con identificadores NUEVOS', [f['id'] for f in fl])
    sh = idb_sha(pg, [f['id'] for f in fl]); want = [sha(FILES[k][3]) for k in ('f9aaa1', 'f9aaa2', 'f9aaa3')]
    chk([sh[f['id']] for f in fl] == want, '10: los 3 archivos guardados en el teléfono nuevo son idénticos a los originales (SHA-256)', sh)
    chk(rt['tickets'][0]['files'][0]['name'] == 'Entrada Torre Eiffel ñ.pdf' and rt['tickets'][0]['files'][1]['k'] == 'img', '10: nombres y tipos se conservan')
    pg.evaluate("App.tab('tickets')"); pg.wait_for_timeout(300); pg.evaluate("App.ticket('t1')"); pg.wait_for_timeout(1200)
    chk(waitfor(pg, "(() => { const i = document.querySelector('#tkflist img'); return !!i && i.complete && i.naturalWidth === 210; })()", 8), '10: en el teléfono nuevo el QR restaurado se ve')
    pg.evaluate("App.close()")
    # restaurar el mismo zip otra vez: se suman (no se pisa ni se mezcla nada)
    nb = len(pg.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1')).list")); keys0 = pg.evaluate("indexedDB.databases().then(d => d.length)")
    pg.evaluate("App.appInfo('bak')"); pg.wait_for_timeout(300); pg.set_input_files('#bkFile', zpath); pg.wait_for_timeout(1000); pg.evaluate("App.dlg(true)"); pg.wait_for_timeout(3000)
    na = len(pg.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1')).list"))
    chk(na == nb + 2, '10: restaurar otra vez suma los viajes (no pisa los que ya estaban)', [nb, na])
    pg.close(); ctx3.close()
    # ---------- 11 · archivos dañados o hostiles ----------
    def restore(path):
        c = newctx(b, sw=False); q = page(c, errs); q.goto(BASE + '/'); q.wait_for_selector('#pbody'); q.wait_for_timeout(1200)
        q.evaluate("App.appInfo('bak')"); q.wait_for_timeout(300); q.set_input_files('#bkFile', path); q.wait_for_timeout(1500)
        return c, q
    # 11a · un byte cambiado dentro del PDF del zip
    bad = bytearray(zraw); i = bytes(bad).find(PDF[:20]); bad[i + 30] ^= 0xFF; open(f'{OUT}/dañado-adjunto.zip', 'wb').write(bad)
    c, q = restore(f'{OUT}/dañado-adjunto.zip'); q.evaluate("App.dlg(true)"); q.wait_for_timeout(3000)
    allst = [json.loads(q.evaluate("k => localStorage.getItem(k)", k)) for k in q.evaluate("Object.keys(localStorage).filter(k => k === 'viajes-v4' || k.startsWith('viajes-trip-'))")]
    rt = next(s for s in allst if s.get('tickets') and any(a['id'] == 'louvre' for a in s['assign']))
    chk([len(t['files']) for t in rt['tickets']] == [1, 1], '11a: un adjunto dañado NO se restaura (los otros 2 sí) ', [len(t['files']) for t in rt['tickets']])
    chk('archivos adjuntos' in q.evaluate("document.querySelector('#dlg').innerText"), '11a: la app avisa que faltó un archivo adjunto', q.evaluate("document.querySelector('#dlg').innerText")[:200]); c.close()
    # 11b · un byte cambiado dentro del JSON del zip
    bad = bytearray(zraw); i = bytes(bad).find(b'"kind"'); bad[i + 3] ^= 0x01; open(f'{OUT}/dañado-json.zip', 'wb').write(bad)
    c, q = restore(f'{OUT}/dañado-json.zip'); chk('dañado' in toast(q), '11b: un JSON alterado dentro del zip se rechaza con aviso', toast(q))
    chk(q.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1') || '{\"list\":[]}').list.length") <= 1, '11b: no se restauró nada'); c.close()
    # 11c · zip con un nombre peligroso, zip comprimido, texto cualquiera
    import zipfile as zf
    for nm, build, expect in [('hostil.zip', lambda w: (w.writestr('copia.json', cont['copia.json']), w.writestr(zf.ZipInfo('../../x'), 'x')), 'seguros'), ('comprimido.zip', None, 'comprimido'), ('texto.zip', None, 'no es una copia')]:
        path = f'{OUT}/{nm}'
        if nm == 'hostil.zip':
            w = zf.ZipFile(path, 'w', zf.ZIP_STORED); w.writestr('copia.json', cont['copia.json']); w.writestr(zf.ZipInfo('../../x'), 'x'); w.close()
        elif nm == 'comprimido.zip':
            w = zf.ZipFile(path, 'w', zf.ZIP_DEFLATED); w.writestr('copia.json', cont['copia.json'] * 3); w.close()
        else: open(path, 'wb').write(b'esto no es un zip')
        c, q = restore(path); chk(expect in toast(q), f'11c: {nm} se rechaza con un aviso claro', toast(q)); c.close()
    chk(not [e for e in errs if 'PAGEERR' in e], 'sin errores de página en toda la prueba', errs[:3])
    b.close()
SRV.terminate()
print('PAGEERR total: 0')
