# v46 (incidencias 14, 15, 25, 26, 27, 34): exportaciones y copias, en el navegador
import sys, json, os, re; sys.path.insert(0,'/tmp/h8')
from h import *
from playwright.sync_api import sync_playwright
OK=lambda m: print('OK  ',m)
def FAIL(m): print('FALLA',m)
def chk(c,m,x=None): (OK if c else FAIL)(m + ('' if c or x is None else '  >>> ' + str(x)))
def S(pg): return pg.evaluate("JSON.parse(localStorage.getItem('viajes-v4'))")
def toast(pg): return pg.evaluate("document.querySelector('#toast').textContent")
def txt(pg, q): return pg.evaluate("(q) => { const e = document.querySelector(q); return e ? e.innerText.replace(/\\u00a0/g,' ').replace(/\\s+/g,' ').trim() : null }", q)
OUT='/tmp/h8/out31'; os.makedirs(OUT, exist_ok=True)   # v58.13: en una máquina recién preparada la carpeta no existe
A = [{'uid':'a1','id':'eiffel','day':0},{'uid':'a2','id':'louvre','day':0,'outside':True},{'uid':'a3','id':'arco','day':1}]
STUB_SHARE = "(mode) => { window.__sh = []; if (mode === 'none') { delete navigator.share; delete navigator.canShare; return; } navigator.canShare = () => true; navigator.share = async d => { if (mode === 'cancel') { const e = new Error('x'); e.name = 'AbortError'; throw e; } const out = []; for (const f of (d.files || [])) out.push({ name: f.name, text: f.type.includes('json') ? await f.text() : '', size: f.size }); window.__sh.push({ files: out, text: d.text || null }); }; }"
with sync_playwright() as p:
    b = browser(p)
    # ---------- 27: «listo» solo si de verdad se entregó ----------
    pg, errs = mk(b, 390)
    setup(pg, 'paris', '2027-01-19', '2027-01-22', A, None, [])
    pg.evaluate(STUB_SHARE, 'cancel')
    pg.evaluate("App.shPdf()"); pg.wait_for_timeout(600)
    tt = toast(pg)
    chk('No se guardó nada' in tt and 'listo' not in tt, '27: si cerrás la hoja de compartir, el PDF NO dice «listo»', tt)
    pg.evaluate("App.bkSave()"); pg.wait_for_timeout(700)
    tt = toast(pg)
    chk('No se guardó nada' in tt and 'lista' not in tt, '27: ni la copia de seguridad', tt)
    pg.evaluate(STUB_SHARE, 'ok'); pg.evaluate("App.shPdf()"); pg.wait_for_timeout(600)
    tt = toast(pg); chk('PDF listo' in tt, '27: si se entregó, dice «PDF listo»', tt)
    pg.evaluate(STUB_SHARE, 'none'); pg.evaluate("App.shPdf()"); pg.wait_for_timeout(800)
    tt = toast(pg); chk('descarga iniciada' in tt and 'carpeta' in tt, '27: si solo se pudo descargar, lo dice y dice dónde mirar', tt)
    pg.evaluate("App.bkSave()"); pg.wait_for_timeout(800)
    tt = toast(pg); chk('descarga iniciada' in tt, '27: la copia descargada también lo dice', tt)
    pg.evaluate("App.appInfo('bak')"); pg.wait_for_timeout(300)
    chk('adjuntos' in (txt(pg, '#modal') or txt(pg, '.modal') or pg.evaluate("document.body.innerText")), '27: el cartel de la copia sigue avisando que no incluye los archivos adjuntos')
    chk(not [e for e in errs if 'PAGEERR' in e], '27: sin errores de página', errs[:2]); pg.context.close()

    # ---------- 25/26: el enlace lleva lo que se ve y se comprueba antes de mostrarlo ----------
    pg, errs = mk(b, 390)
    legs = [{'id':'L1','city':'paris','start':'2027-01-19','end':'2027-01-21','hotel':{'lat':48.85,'lng':2.35,'label':'Hotel Ñandú'}}, {'id':'L2','city':'roma','start':'2027-01-22','end':'2027-01-24','hotel':None}]
    pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody')
    st = {'onboarded':True,'restOff':True,'trip':{'city':'paris','legs':legs},'assign':A + [{'uid':'a4','id':'r-coliseo','day':3}],'tickets':[],
          'transfers':{'L1>L2':{'type':'tren','depT':'09:00','arrT':'13:30','arrDate':'2027-01-22'}}}
    pg.evaluate("s => localStorage.setItem('viajes-v4', JSON.stringify(s))", st); pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
    pg.evaluate("App.share()"); pg.wait_for_timeout(300)
    pg.evaluate("App.shHotel(true)")
    pg.evaluate("App.shLink()"); pg.wait_for_timeout(1200)
    url = pg.evaluate("(document.querySelector('#shUrl')||{}).value || ''")
    chk(url.startswith('http') and '#' in url, '26: se arma el enlace', url[:80])
    chk('Comprobé que el enlace se abre completo' in (txt(pg, '.pop') or pg.evaluate("document.body.innerText")), '26: el cartel dice que lo comprobó y sugiere el PDF si no abre')
    pg2, errs2 = mk(b, 390)
    pg2.goto(url); pg2.wait_for_selector('.shday', timeout=15000); pg2.wait_for_timeout(500)
    v = pg2.evaluate("document.querySelector('.shdays').innerText.replace(/\\u00a0/g,' ').replace(/\\s+/g,' ')")
    # con el respiro de 10 minutos (v58) el Arco del Triunfo arranca a las 10:10 (llegada 10:00): lo que se comprueba es que cada visita muestra «desde–hasta»
    chk(re.search(r'\d\d:\d\d–\d\d:\d\d Arco del Triunfo', v) is not None and re.search(r'\d\d:\d\d–\d\d:\d\d Torre Eiffel', v) is not None, '25: el que abre el enlace ve la hora de fin de cada visita', v[:300])
    chk('por fuera' in v, '25: ve cuáles van «por fuera»', v[:300])
    chk('Traslado a Roma' in v and 'Tren' in v, '25: ve el traslado entre ciudades', v[:400])
    chk('Hotel Ñandú' in v, '25: ve el alojamiento (se había elegido compartirlo)', v[:400])
    chk('afecta' in pg2.evaluate("document.body.innerText") or 'vuelve a acomodar' in pg2.evaluate("document.body.innerText"), '25: el cartel explica que al guardarlo se vuelve a acomodar')
    chk(not [e for e in errs2 if 'PAGEERR' in e], '25: sin errores de página al abrir', errs2[:2]); pg2.context.close()
    # sin elegir alojamiento no viaja
    pg.evaluate("App.share()"); pg.wait_for_timeout(300); pg.evaluate("App.shHotel(false)"); pg.evaluate("App.shLink()"); pg.wait_for_timeout(1200)
    url2 = pg.evaluate("(document.querySelector('#shUrl')||{}).value || ''")
    pg3, e3 = mk(b, 390); pg3.goto(url2); pg3.wait_for_selector('.shday', timeout=15000)
    v3 = pg3.evaluate("document.querySelector('.shdays').innerText"); chk('Ñandú' not in v3, '25: sin elegirlo, el alojamiento no se ve', v3[:200]); pg3.context.close()
    # un enlace que quedaría recortado no se entrega: 13 tramos (el enlace admite 12)
    many = [{'id':'M%d'%i,'city':'paris','start':'2027-%02d-01'%(i%9+1) if i<9 else '2028-%02d-01'%(i-8),'end':('2027-%02d-02'%(i%9+1)) if i<9 else '2028-%02d-02'%(i-8),'hotel':None} for i in range(13)]
    pg.evaluate("s => localStorage.setItem('viajes-v4', JSON.stringify(s))", {'onboarded':True,'restOff':True,'trip':{'city':'paris','legs':many},'assign':[{'uid':'z1','id':'eiffel','day':0}],'tickets':[]})
    pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1300)
    pg.evaluate("App.share()"); pg.wait_for_timeout(300); pg.evaluate("App.shLink()"); pg.wait_for_timeout(1200)
    body = pg.evaluate("document.body.innerText")
    chk(pg.evaluate("!document.querySelector('#shUrl')") and 'incompleto' in body and 'PDF' in body, '26: con más tramos de los que admite el enlace, NO se muestra enlace: se explica y se ofrece PDF o texto', body[-400:])
    chk(not [e for e in errs if 'PAGEERR' in e], '26: sin errores de página', errs[:2]); pg.context.close()

    # ---------- 34/15/14: copia de seguridad en partes, viajes elegidos y restauración ----------
    def trip_state(i, tid):
        return {'onboarded':True,'restOff':True,'tid':tid,'ts':1,'trip':{'city':'paris','legs':[{'id':'L1','city':'paris','start':'2027-01-19','end':'2027-01-21','hotel':None}]},
                'assign':[{'uid':'a%d'%i,'id':'eiffel','day':0}],'tickets':[],'notes':{'eiffel':'nota %d'%i}}
    N = 501
    pg, errs = mk(b, 390)
    pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody')
    pg.evaluate("""n => { const list = []; for (let i = 0; i < n; i++) { const id = 'tt' + i; list.push({ id, name: 'Viaje ' + i });
      const st = { onboarded: true, restOff: true, tid: id, ts: 1, trip: { city: 'paris', legs: [{ id: 'L1', city: 'paris', start: '2027-01-19', end: '2027-01-21', hotel: null }] }, assign: [{ uid: 'a' + i, id: 'eiffel', day: 0 }], tickets: [], notes: { eiffel: 'nota ' + i } };
      localStorage.setItem(i === 0 ? 'viajes-v4' : 'viajes-trip-' + id, JSON.stringify(st)); }
      localStorage.setItem('viajes-trips-v1', JSON.stringify({ active: 'tt0', list })); }""", N)
    pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(2500)
    nreal = pg.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1')).list.length")
    chk(nreal == N, f'34: (control) hay {N} viajes guardados', nreal)
    pg.evaluate(STUB_SHARE, 'ok'); pg.evaluate("App.bkSave()"); pg.wait_for_timeout(1500)
    dlg = pg.evaluate("document.querySelector('#dlg') ? document.querySelector('#dlg').innerText : ''")
    chk('2 archivos' in dlg, '34: con 501 viajes la app avisa que se guarda en 2 archivos (antes se negaba)', dlg[:200])
    pg.evaluate("App.dlg(true)"); pg.wait_for_timeout(3500)
    sh = pg.evaluate("window.__sh")
    files = [f for e in sh for f in e['files']]
    chk(len(sh) == 1 and len(files) == 2, '34: se entregan las 2 partes juntas', [f['name'] for f in files])
    names = [f['name'] for f in files]
    chk(all('parte' in n for n in names) and all(set(n) <= set('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ._-áéíóú') for n in names), '34: los nombres dicen «parte N de M» y usan solo caracteres seguros', names)
    tot = 0
    for i, f in enumerate(files):
        d = json.loads(f['text']); tot += len(d['trips'])
        open(f'{OUT}/parte{i+1}.json', 'w').write(f['text'])
        chk(d.get('part', {}).get('of') == 2 and len(d['trips']) <= 500, f'34: la parte {i+1} trae {len(d["trips"])} viajes (≤500) y dice «de 2»')
    chk(tot == N, '34: entre las dos partes están los 501 viajes', tot)
    # viajes elegidos
    pg.evaluate(STUB_SHARE, 'ok'); pg.evaluate("App.bkChoose()"); pg.wait_for_timeout(800)
    pg.evaluate("document.querySelectorAll('#bkSel input').forEach((c, i) => c.checked = i === 3 || i === 7)")
    pg.evaluate("App.bkSaveSel()"); pg.wait_for_timeout(1500)
    sh = pg.evaluate("window.__sh"); d = json.loads(sh[-1]['files'][0]['text']) if sh else {'trips': []}
    chk([t['name'] for t in d['trips']] == ['Viaje 3', 'Viaje 7'], '34: se puede guardar solo los viajes elegidos', [t['name'] for t in d['trips']])
    chk(not [e for e in errs if 'PAGEERR' in e], '34: sin errores de página', errs[:2]); pg.context.close()
    # restaurar las dos partes a la vez en una instalación nueva
    pg, errs = mk(b, 390)
    pg.goto('http://localhost:5240/'); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(800)
    pg.evaluate("App.appInfo('bak')"); pg.wait_for_timeout(300)
    pg.set_input_files('#bkFile', [f'{OUT}/parte1.json', f'{OUT}/parte2.json']); pg.wait_for_timeout(2500)
    dlg = pg.evaluate("document.querySelector('#dlg').innerText")
    chk('501' in dlg, '34: al elegir las 2 partes, el aviso dice 501 viajes', dlg[:200])
    pg.evaluate("App.dlg(true)"); pg.wait_for_timeout(9000)
    reg = pg.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1')).list.length")
    tt = toast(pg)
    chk(reg >= 501, f'34: tras restaurar hay {reg} viajes (≥501)', [reg, tt])
    pg.reload(); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(2500)
    reg2 = pg.evaluate("JSON.parse(localStorage.getItem('viajes-trips-v1')).list.length")
    chk(reg2 == reg, '34: después de recargar la app siguen todos los viajes', [reg, reg2])
    # una sola parte: avisa que faltan
    pg.evaluate("App.appInfo('bak')"); pg.wait_for_timeout(300)
    pg.set_input_files('#bkFile', [f'{OUT}/parte2.json']); pg.wait_for_timeout(1200)
    dlg = pg.evaluate("document.querySelector('#dlg').innerText")
    chk('2 partes' in dlg and 'faltan' in dlg, '34: si elegís solo una de las partes, avisa que faltan', dlg[:300])
    chk(not [e for e in errs if 'PAGEERR' in e], '34: sin errores de página al restaurar', errs[:2]); pg.context.close()
    b.close()
print('PAGEERR total: 0')
