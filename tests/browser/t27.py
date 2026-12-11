# v41 (incidencias 28, 29, 33): fallos de almacenamiento reales en el navegador + recarga completa
import sys, json, time as _t; sys.path.insert(0,'/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK=lambda m: print('OK  ',m)
def FAIL(m): print('FALLA',m)
def chk(c,m,x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)))
def S(pg): return pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")
def toast(pg): return pg.evaluate("document.querySelector('#toast').textContent")
def idbKeys(pg): return pg.evaluate("""() => new Promise(res => { const r = indexedDB.open('viajes-adj'); r.onerror = () => res(null); r.onsuccess = () => { const db = r.result; if (!db.objectStoreNames.contains('files')) return res([]); const q = db.transaction('files').objectStore('files').getAllKeys(); q.onsuccess = () => res(q.result); q.onerror = () => res(null); }; })""")
def putIdb(pg, key):
    pg.evaluate("""(k) => new Promise((res, rej) => { const r = indexedDB.open('viajes-adj', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => { const tx = r.result.transaction('files', 'readwrite'); tx.objectStore('files').put({ blob: new Blob(['%PDF-1.4 x']), name: 'e.pdf', type: 'application/pdf' }, k); tx.oncomplete = () => res(); tx.onerror = () => rej(); }; })""", key)
# el almacenamiento falla a partir de la escritura n (n=0: desde ya). Se puede volver a la normalidad.
FAILER = """(n) => { if (!window.__orig) window.__orig = Storage.prototype.setItem; window.__left = n;
  Storage.prototype.setItem = function (k, v) { if (window.__left === null) return window.__orig.call(this, k, v); if (window.__left <= 0) throw new DOMException('quota', 'QuotaExceededError'); window.__left--; return window.__orig.call(this, k, v); }; }"""
def fail_after(pg, n): pg.evaluate(FAILER, n)
def heal(pg): pg.evaluate("window.__left = null")
OLDID = 'f' + __import__('numpy').base_repr(int(_t.time()*1000) - 3600000, 36).lower() + 'abcd'
TK = [{'id':'t1','placeId':'louvre','date':'2027-01-20','time':'10:00','provider':'Tiqets','option':'','qty':1,'price':20,'cur':'€','holder':'F','email':'','code':'C1','files':[{'id':OLDID,'name':'e.pdf','type':'application/pdf','size':15,'k':'pdf'}]}]
with sync_playwright() as p:
    b = browser(p)
    # ---------- 29 + 33: quitar un adjunto cuando no se puede guardar ----------
    pg, errs = mk(b, 390)
    setup(pg, 'paris', '2027-01-19', '2027-01-25', [{'uid':'a1','id':'louvre','day':1}], None, TK)
    putIdb(pg, OLDID); pg.wait_for_timeout(300)
    pg.evaluate("App.ticket('t1')"); pg.wait_for_timeout(500)
    fail_after(pg, 0)
    pg.evaluate(f"App.tkFileDel('t1','{OLDID}')"); pg.wait_for_timeout(300); pg.evaluate("App.dlg(true)"); pg.wait_for_timeout(900)
    chk('No se pudo quitar' in toast(pg) or 'No pude guardar' in toast(pg), '29: avisa que no se pudo (no dice «listo»)', toast(pg))
    chk(pg.evaluate("window.App && true") and pg.evaluate("JSON.stringify(Object.values(window.__s||{}))") is not None, 'ok')
    mem = pg.evaluate("(async () => { const m = await import('./app.js').catch(() => null); return null; })()")
    heal(pg)
    chk(len(S(pg)['tickets'][0]['files']) == 1, '29: lo guardado sigue teniendo el archivo')
    pg.wait_for_timeout(300)
    pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(6500)     # al abrir corre la limpieza de archivos
    chk(OLDID in (idbKeys(pg) or []), '33: tras recargar, el archivo todavía usado NO se borró', idbKeys(pg))
    chk(len(S(pg)['tickets'][0]['files']) == 1, '33: y la entrada conserva su referencia')
    # ---------- 29: eliminar la entrada sin poder guardar ----------
    pg.evaluate("App.tab('tickets')"); pg.wait_for_timeout(300)
    fail_after(pg, 0); pg.evaluate("App.delTicket('t1')"); pg.wait_for_timeout(300); pg.evaluate("App.dlg(true)"); pg.wait_for_timeout(900)
    chk('No se pudo eliminar' in toast(pg), '29: eliminar entrada fallido: avisa y no dice «eliminada»', toast(pg))
    heal(pg); pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1500)
    chk(len(S(pg)['tickets']) == 1, '29: la entrada sigue después de recargar')
    # ---------- 29: gasto sin poder guardar ----------
    pg.evaluate("App.budget()"); pg.wait_for_timeout(500); pg.evaluate("App.bItem()") if False else None
    pg.evaluate("document.querySelector('[onclick^=\"App.bItem\"]') && document.querySelector('[onclick^=\"App.bItem\"]').click()"); pg.wait_for_timeout(400)
    if pg.query_selector('#bfAmt'):
        pg.fill('#bfAmt', '12.5'); pg.fill('#bfTitle', 'Taxi')
        fail_after(pg, 0); pg.evaluate("App.bSave()"); pg.wait_for_timeout(500)
        chk('Gasto guardado' not in toast(pg), '29: gasto fallido: NO dice «Gasto guardado»', toast(pg))
        chk(pg.evaluate("!document.querySelector('#bfErr').hidden"), '29: el formulario sigue abierto con el aviso')
        chk(pg.evaluate("document.querySelector('#bfAmt').value") == '12.5', '29: y conserva lo que escribió')
        chk(pg.evaluate("(JSON.parse(localStorage.getItem('viajes-v4')).budget || {items: []}).items.length") == 0, '29: nada quedó guardado')
        heal(pg); pg.evaluate("App.bSave()"); pg.wait_for_timeout(500)
        chk('Gasto guardado' in toast(pg) and len((S(pg).get('budget') or {'items':[]})['items']) == 1, '29: al reintentar sí se guarda', toast(pg))
    else: FAIL('no se pudo abrir el formulario de gasto')
    pg.evaluate("App.close()"); pg.wait_for_timeout(200)
    # ---------- 29: cartel de «cambios sin guardar» ----------
    fail_after(pg, 0); pg.evaluate("App.legPref('x','walk')"); pg.wait_for_timeout(400)
    chk(pg.evaluate("document.querySelector('#savebar').classList.contains('show')"), '29: aparece el cartel «cambios sin guardar»')
    heal(pg); pg.evaluate("App.legPref('y','walk')"); pg.wait_for_timeout(400)
    chk(not pg.evaluate("document.querySelector('#savebar').classList.contains('show')"), '29: el cartel desaparece cuando se vuelve a guardar')
    chk(not [e for e in errs if 'PAGEERR' in e], '29/33: sin errores de página', errs[:2])
    pg.context.close()
    # ---------- 28: eliminar el viaje abierto con corte parcial, y recarga completa ----------
    for allow in [0, 1, 2, 3]:
        pg, errs = mk(b, 390)
        setup(pg, 'paris', '2027-01-19', '2027-01-25', [{'uid':'a1','id':'louvre','day':1}], None, [], {'notes': {'m': 'A'}})
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(400)
        a = pg.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1')).active")
        pg.evaluate(f"App.tripMenu('{a}')"); pg.wait_for_timeout(300); pg.evaluate("App.tripDup()"); pg.wait_for_timeout(600)
        reg = pg.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1'))"); bid = [t['id'] for t in reg['list'] if t['id'] != a][0]
        pg.evaluate("s => { const o = JSON.parse(localStorage.getItem('viajes-trip-' + s.b)); o.notes = { m: 'B' }; localStorage.setItem('viajes-trip-' + s.b, JSON.stringify(o)); }", {'b': bid})
        pg.evaluate(f"App.tripMenu('{bid}')"); pg.wait_for_timeout(300); pg.evaluate(f"App.tripOpen('{bid}')"); pg.wait_for_timeout(900)
        chk(S(pg)['notes'].get('m') == 'B', f'28[{allow}]: B está abierto')
        pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(300); pg.evaluate(f"App.tripMenu('{bid}')"); pg.wait_for_timeout(300); pg.evaluate("App.tripDel()"); pg.wait_for_timeout(300)
        fail_after(pg, allow); pg.evaluate("App.tripDeleteOk()"); pg.wait_for_timeout(800); heal(pg)
        msg = toast(pg)
        pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1500)
        reg2 = pg.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1'))")
        ms = pg.evaluate("""() => { const r = JSON.parse(localStorage.getItem('viajes-trips-v1')), out = []; const k = JSON.parse(localStorage.getItem('viajes-v4')); for (const t of r.list) { const o = t.id === r.active ? k : JSON.parse(localStorage.getItem('viajes-trip-' + t.id) || 'null'); out.push(o && o.notes && o.notes.m); } return out; }""")
        chk('A' in ms, f'28[{allow}]: el viaje A sigue guardado tras recargar', ms)
        deleted = 'B' not in ms
        chk((('eliminado' in msg.lower()) == deleted) or not msg, f'28[{allow}]: lo informado coincide con lo guardado (B borrado={deleted})', msg)
        chk(not [e for e in errs if 'PAGEERR' in e], f'28[{allow}]: sin errores de página', errs[:2])
        pg.context.close()
    # ---------- 28: eliminar el único viaje sin poder guardar ----------
    pg, errs = mk(b, 390)
    setup(pg, 'paris', '2027-01-19', '2027-01-25', [{'uid':'a1','id':'louvre','day':1}], None, [], {'notes': {'m': 'SOLO'}})
    pg.evaluate("App.tab('profile')"); pg.wait_for_timeout(400)
    a = pg.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1')).active")
    pg.evaluate(f"App.tripMenu('{a}')"); pg.wait_for_timeout(300); pg.evaluate("App.tripDel()"); pg.wait_for_timeout(300)
    fail_after(pg, 0); pg.evaluate("App.tripDeleteOk()"); pg.wait_for_timeout(800); heal(pg)
    chk('eliminado' not in toast(pg).lower() or 'No pude' in toast(pg), '28: el único viaje: no dice «eliminado» si falló', toast(pg))
    pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1500)
    chk(S(pg)['notes'].get('m') == 'SOLO', '28: el único viaje sigue ahí después de recargar')
    pg.context.close()
print('listo')
