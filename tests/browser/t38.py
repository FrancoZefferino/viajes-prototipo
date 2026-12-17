# v56 · Archivos adjuntos por lo que son (incidencia 43 de la auditoría): un adjunto es un PDF o una foto según SUS BYTES, no según el
# nombre ni el tipo que declara. Se prueba lo que ve la persona: una copia .zip armada a propósito (con una página «entrada.pdf»
# que en realidad es HTML con script), archivos viejos que ya estaban guardados con un tipo equivocado, y adjuntar desde los formularios.
import sys, json, re, os, io, zipfile, base64; sys.path.insert(0, '/tmp/h8')
from h import *
from PIL import Image
from playwright.sync_api import sync_playwright
OK = lambda m: print('OK  ', m)
def FAIL(m): print('FALLA', m)
def chk(c, m, x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)[:300]))
def sec(nombre):
    def deco(fn):
        try: fn()
        except Exception as e: FAIL(f'«{nombre}»: la sección se interrumpió: ' + str(e).strip().splitlines()[0][:140])
    return deco

OUT = '/tmp/h8/out38'; os.makedirs(OUT, exist_ok=True)
def png():
    im = Image.new('RGB', (48, 48), 'white')
    for i in range(48): im.putpixel((i, i), (0, 0, 0)); im.putpixel((47 - i, i), (200, 0, 0))
    b = io.BytesIO(); im.save(b, 'PNG'); return b.getvalue()
PNG = png()
PDF = b'%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n'
HTML = b'<!doctype html><html><body><script>window.__pwned=1;document.title="pwned"</script>hola</body></html>'
SVG = b'<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><script>window.__pwned=1</script></svg>'
b64 = lambda x: base64.b64encode(x).decode()

def ficha(i, name, typ, k, data): return {'id': i, 'name': name, 'type': typ, 'size': len(data), 'k': k}
def state_with(files):
    return {'onboarded': True, 'restOff': True, 'trip': {'city': 'paris', 'legs': [{'id': 'L', 'city': 'paris', 'start': '2027-01-19', 'end': '2027-01-21', 'hotel': None}]},
            'assign': [{'uid': 'a1', 'id': 'eiffel', 'day': 0}, {'uid': 'a2', 'id': 'louvre', 'day': 0}],
            'tickets': [{'id': 't1', 'placeId': 'eiffel', 'date': '2027-01-19', 'time': '10:00', 'provider': 'Directo', 'option': '', 'qty': 2, 'price': 56.5, 'pv': 2, 'cur': '€', 'holder': '', 'email': '', 'code': 'ET-4471', 'files': files}]}
def forge_zip(path, items):
    """items: [(id, extensión, nombre declarado, tipo declarado, k declarado, bytes)] → un .zip SIN comprimir con la copia y los adjuntos."""
    fl = [ficha(i, n, ty, k, d) for i, ext, n, ty, k, d in items]
    J = {'kind': 'easy-tripsy-copia', 'v': 1, 'app': 'Belanco', 'version': '56', 'at': '2026-12-11T12:00:00.000Z', 'settings': {}, 'trips': [{'name': 'Viaje armado a propósito', 'state': state_with(fl)}]}
    w = zipfile.ZipFile(path, 'w', zipfile.ZIP_STORED); w.writestr('copia.json', json.dumps(J))
    for i, ext, n, ty, k, d in items: w.writestr(f'adjuntos/{i}{ext}', d)
    w.close()

def idb_all(pg):
    return pg.evaluate("""() => new Promise(res => { const r = indexedDB.open('viajes-adj', 1); r.onupgradeneeded = () => r.result.createObjectStore('files');
      r.onsuccess = () => { const out = []; const c = r.result.transaction('files').objectStore('files').openCursor();
        c.onsuccess = () => { const cur = c.result; if (cur) { out.push({ key: cur.key, type: cur.value.blob.type, size: cur.value.blob.size, name: cur.value.name }); cur.continue(); } else { r.result.close(); res(out); } };
        c.onerror = () => res(null); }; r.onerror = () => res(null); })""")
def idb_seed(pg, items):
    pg.evaluate("""(items) => new Promise((res, rej) => { const r = indexedDB.open('viajes-adj', 1); r.onupgradeneeded = () => r.result.createObjectStore('files');
      r.onsuccess = () => { const tx = r.result.transaction('files', 'readwrite'); const st = tx.objectStore('files');
        for (const [k, b64, type, name] of items) { const u = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); st.put({ blob: new Blob([u], { type }), name }, k); }
        tx.oncomplete = () => { r.result.close(); res(1); }; tx.onerror = () => rej(1); }; })""", items)
def all_states(pg):
    return [json.loads(pg.evaluate("k => localStorage.getItem(k)", k)) for k in pg.evaluate("Object.keys(localStorage).filter(k => k === 'viajes-v4' || k.startsWith('viajes-trip-'))")]
def dlg_txt(pg): return pg.evaluate("document.querySelector('#dlg').innerText")
def toast_txt(pg): return pg.evaluate("document.querySelector('#toast').textContent")
def blob_type(pg, href): return blob_tipo(pg, href)      # la política no deja pedir un enlace blob con fetch: se lee el Blob que la app convirtió en enlace (h.py)
def pwned(pg): return pg.evaluate("!!window.__pwned || document.title === 'pwned'")
def fresh(pg):
    pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)

with sync_playwright() as p:
    b = browser(p)

    # ---------- 1 · una copia .zip armada a propósito: lo falso no entra, lo verdadero se guarda con su tipo ----------
    @sec('restaurar una copia .zip con archivos falsos')
    def _():
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            zp = f'{OUT}/hostil-{W}.zip'
            forge_zip(zp, [('f9bbb1', '.pdf', 'entrada.pdf', 'text/html', 'pdf', HTML),          # una página HTML con nombre de PDF
                           ('f9bbb2', '.pdf', 'real.pdf', 'text/html', 'pdf', PDF),                # un PDF verdadero que declara «text/html»
                           ('f9bbb3', '.jpg', 'foto.jpg', 'image/jpeg', 'img', PNG),               # un PNG que se llama .jpg
                           ('f9bbb4', '.png', 'logo.png', 'image/svg+xml', 'img', SVG)])           # un SVG con script
            fresh(pg)
            pg.evaluate("App.appInfo('bak')"); pg.wait_for_timeout(300)
            pg.set_input_files('#bkFile', zp); pg.wait_for_timeout(1200)
            t = dlg_txt(pg)
            chk('Restaurar' in t and '4 archivos adjuntos' in t, f'{W} · 43: la copia armada a propósito se reconoce y dice que trae 4 adjuntos', t[:200])
            pg.evaluate("App.dlg(true)"); pg.wait_for_timeout(3000)
            sts = [s for s in all_states(pg) if any(a['id'] == 'louvre' for a in s.get('assign', [])) and s.get('tickets')]
            fl = sts[0]['tickets'][0]['files'] if sts else None
            chk(fl is not None and len(fl) == 2, f'{W} · 43: de los 4 adjuntos solo quedan los 2 verdaderos (el HTML y el SVG no se restauran)', fl)
            chk(fl and [f['name'] for f in fl] == ['real.pdf', 'foto.jpg'] and [f['k'] for f in fl] == ['pdf', 'img'], f'{W} · 43: …y conservan su nombre y su clase (PDF y foto)', fl)
            chk(fl and [f['type'] for f in fl] == ['application/pdf', 'image/png'], f'{W} · 43: …con el tipo que les corresponde por su contenido (PDF y PNG), no el que decía la copia', fl and [f['type'] for f in fl])
            rows = idb_all(pg) or []
            chk(len(rows) == 2 and sorted(r['type'] for r in rows) == ['application/pdf', 'image/png'], f'{W} · 43: en el teléfono quedaron guardados solo 2 archivos, con esos tipos (nada «text/html» ni SVG)', rows)
            chk('Faltaron algunos datos' in dlg_txt(pg) and '2 archivos adjuntos' in dlg_txt(pg), f'{W} · 43: la app avisa que 2 archivos adjuntos no se pudieron restaurar', dlg_txt(pg)[:200])
            pg.evaluate("App.dlg(true)"); pg.wait_for_timeout(300)
            pg.evaluate("App.tab('tickets')"); pg.wait_for_timeout(300); pg.evaluate("App.ticket('t1')"); pg.wait_for_timeout(1200)
            chk(pg.locator('.tkf').count() == 2, f'{W} · 43: la entrada restaurada lista sus 2 archivos', pg.locator('.tkf').count())
            href = pg.locator('.tkf a.btn').first.get_attribute('href') if pg.locator('.tkf a.btn').count() else None
            chk(bool(href) and href.startswith('blob:') and blob_type(pg, href) == 'application/pdf', f'{W} · 43: el PDF restaurado se abre como «application/pdf»', href and blob_type(pg, href))
            chk(pg.locator('.tkf img').count() == 1 and pg.evaluate("(() => { const i = document.querySelector('.tkf img'); return !!i && i.complete && i.naturalWidth === 48; })()"), f'{W} · 43: la foto restaurada se ve')
            chk(not pwned(pg), f'{W} · 43: no se ejecutó ningún script de los archivos falsos')
            chk(not [e for e in errs if 'PAGEERR' in e], f'{W} · sin errores de página', errs[:2])
            pg.context.close()

    # ---------- 2 · archivos que ya estaban guardados con un tipo equivocado (versiones anteriores) ----------
    @sec('archivos viejos con tipo equivocado')
    def _():
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            fl = [ficha('fold1', 'bueno.pdf', 'text/html', 'pdf', PDF), ficha('fold2', 'falso.pdf', 'application/pdf', 'pdf', HTML), ficha('fold3', 'foto.png', '', 'img', PNG), ficha('fold4', 'logo.png', 'image/svg+xml', 'img', SVG)]
            setup(pg, 'paris', '2027-01-19', '2027-01-21', assign=[{'uid': 'a1', 'id': 'eiffel', 'day': 0}], tickets=state_with(fl)['tickets'])
            idb_seed(pg, [['fold1', b64(PDF), 'text/html', 'bueno.pdf'], ['fold2', b64(HTML), 'application/pdf', 'falso.pdf'], ['fold3', b64(PNG), '', 'foto.png'], ['fold4', b64(SVG), 'image/svg+xml', 'logo.png']])
            pg.evaluate("App.tab('tickets')"); pg.wait_for_timeout(300); pg.evaluate("App.ticket('t1')"); pg.wait_for_timeout(1500)
            n = pg.locator('.tkf').count()
            chk(n == 4, f'{W} · 43: la entrada lista sus 4 archivos', n)
            txt = [pg.locator('.tkf').nth(i).inner_text() for i in range(n)]
            chk(n == 4 and 'no está en este dispositivo' not in txt[0] and 'no está en este dispositivo' in txt[1] and 'no está en este dispositivo' not in txt[2] and 'no está en este dispositivo' in txt[3],
                f'{W} · 43: el PDF verdadero y la foto se muestran; la página HTML «falso.pdf» y el SVG figuran como «no está en este dispositivo»', txt)
            chk(pg.locator('.tkf').nth(1).locator('a.btn').count() == 0 and pg.locator('.tkf').nth(3).locator('button.tkfth').count() == 0 and pg.locator('.tkf').nth(3).locator('img').count() == 0, f'{W} · 43: …y no tienen botón «Abrir» ni miniatura')
            href = pg.locator('.tkf').nth(0).locator('a.btn').get_attribute('href') if pg.locator('.tkf').nth(0).locator('a.btn').count() else None
            chk(bool(href) and blob_type(pg, href) == 'application/pdf', f'{W} · 43: el PDF que estaba guardado como «text/html» ahora se abre como «application/pdf»', href and blob_type(pg, href))
            chk(pg.locator('.tkf').nth(2).locator('img').count() == 1 and pg.evaluate("(() => { const i = document.querySelectorAll('.tkf')[2].querySelector('img'); return !!i && i.complete && i.naturalWidth === 48; })()"), f'{W} · 43: la foto guardada sin tipo se ve')
            chk(not pwned(pg), f'{W} · 43: no se ejecutó ningún script de los archivos falsos')
            chk(not [e for e in errs if 'PAGEERR' in e], f'{W} · sin errores de página', errs[:2])
            pg.context.close()

    # ---------- 3 · adjuntar desde los formularios ----------
    @sec('adjuntar desde los formularios')
    def _():
        for W in (390, 1280):
            pg, errs = mk(b, W, 844 if W < 600 else 800, W < 600)
            setup(pg, 'paris', '2027-01-19', '2027-01-21', assign=[{'uid': 'a1', 'id': 'eiffel', 'day': 0}])
            pg.evaluate("App.tab('tickets')"); pg.wait_for_timeout(300)
            pg.evaluate("App.manual()") if pg.evaluate("typeof App.manual === 'function'") else pg.click('text=＋ Registrar entrada')
            pg.wait_for_timeout(500)
            pg.set_input_files('#mFile', [{'name': 'entrada.pdf', 'mimeType': 'application/pdf', 'buffer': HTML}, {'name': 'qr.png', 'mimeType': 'application/octet-stream', 'buffer': PNG}]); pg.wait_for_timeout(400)
            chk(pg.locator('.mfile').count() == 2, f'{W} · 43: el formulario acepta elegir los 2 (el filtro rápido mira nombre y tipo)', pg.locator('.mfile').count())
            pg.click('#mSave'); pg.wait_for_timeout(1500)
            sts = [s for s in all_states(pg) if s.get('tickets')]
            allf = [f for s in sts for t in s['tickets'] for f in (t.get('files') or [])]
            chk(len(allf) == 1 and allf[0]['name'] == 'qr.png' and allf[0]['type'] == 'image/png' and allf[0]['k'] == 'img', f'{W} · 43: al guardar la entrada solo queda la foto (tipo «image/png» aunque el teléfono dijo «octet-stream»); la página HTML «entrada.pdf» no', allf)
            chk('no es un PDF ni una imagen' in toast_txt(pg) and 'entrada.pdf' in toast_txt(pg), f'{W} · 43: el aviso nombra el archivo que no se pudo guardar', toast_txt(pg))
            rows = idb_all(pg) or []
            chk(len(rows) == 1 and rows[0]['type'] == 'image/png', f'{W} · 43: en el teléfono solo hay 1 archivo guardado, la foto', rows)
            # desde la vista de una entrada
            tid = next(t['id'] for s in sts for t in s['tickets'] if t.get('files'))
            pg.evaluate(f"App.ticket('{tid}')"); pg.wait_for_timeout(900)
            pg.set_input_files('.tkattach input', [{'name': 'foto.jpg', 'mimeType': 'image/jpeg', 'buffer': SVG}]); pg.wait_for_timeout(900)
            chk('no es un PDF ni una imagen' in toast_txt(pg) and pg.locator('.tkf').count() == 1, f'{W} · 43: un SVG con nombre «foto.jpg» no se agrega a la entrada', [toast_txt(pg), pg.locator('.tkf').count()])
            pg.set_input_files('.tkattach input', [{'name': 'reserva', 'mimeType': '', 'buffer': PDF}]); pg.wait_for_timeout(900)
            fl = [f for s in all_states(pg) for t in s.get('tickets', []) for f in (t.get('files') or [])]
            chk(len(fl) == 2 and fl[-1]['type'] == 'application/pdf' and fl[-1]['k'] == 'pdf' and fl[-1]['name'] == 'reserva', f'{W} · 43: un PDF sin extensión ni tipo, elegido desde la entrada, se agrega como PDF', fl)
            chk(pg.locator('.tkf').count() == 2 and len(idb_all(pg) or []) == 2, f'{W} · 43: …y la entrada muestra sus 2 archivos', [pg.locator('.tkf').count(), len(idb_all(pg) or [])])
            chk(not pwned(pg) and not [e for e in errs if 'PAGEERR' in e], f'{W} · sin scripts ejecutados ni errores de página', errs[:2])
            pg.context.close()
    b.close()
print('PAGEERR total: 0')
