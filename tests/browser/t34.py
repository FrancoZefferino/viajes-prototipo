import sys, io, json, re, urllib.request; sys.path.insert(0,'/tmp/h8')
from h import *
from PIL import Image
import numpy as np
BASE='http://localhost:5240/'
OKS=[0,0]
def chk(c,m,x=None):
    OKS[0 if c else 1]+=1
    print(('OK   ' if c else 'FALLA ')+m+(('  '+str(x)[:200]) if (x is not None and not c) else ''))
def get(path):
    with urllib.request.urlopen(BASE+path) as r: return r.read()
def navy(im):   # azul oscuro del logo (#02243F aprox)
    a=np.array(im.convert('RGB')).astype(int); return int(((a[:,:,0]<30)&(a[:,:,1]<70)&(a[:,:,2]>40)&(a[:,:,2]<110)).sum())
def gold(im):   # dorado del logo
    a=np.array(im.convert('RGB')).astype(int); return int(((a[:,:,0]>180)&(a[:,:,1]>120)&(a[:,:,1]<170)&(a[:,:,2]<70)).sum())
def teal(im):   # el verde azulado del logo viejo
    a=np.array(im.convert('RGB')).astype(int); return int(((a[:,:,0]<60)&(a[:,:,1]>110)&(a[:,:,1]<170)&(a[:,:,2]>110)&(a[:,:,2]<180)).sum())

# 1. Ningún texto propio dice "Easy Tripsy" (sí se acepta el identificador interno easy-tripsy-copia de las copias viejas)
for f in ['index.html','manifest.webmanifest','legal/acerca.html','legal/terminos.html','legal/privacidad.html','sw.js','app.js','style.css']:
    t=get(f).decode('utf8','replace')
    chk(not re.search(r'easy[ _]tripsy',t,re.I), f'1: {f} sin "Easy Tripsy"')
js=get('app.js').decode('utf8','replace')
chk('easy-tripsy-copia' in js, '1: las copias viejas (easy-tripsy-copia) se siguen reconociendo')
chk('Belanco' in js, '1: app.js dice Belanco')

# 1b. Correo público de contacto: belanco.app@gmail.com (ningún rastro del anterior)
datos=get('legal/datos.js').decode('utf8')
chk("email: 'belanco.app@gmail.com'" in datos, '1b: datos.js trae el correo belanco.app@gmail.com')
for f in ['index.html','app.js','sw.js','manifest.webmanifest','legal/datos.js','legal/acerca.html','legal/terminos.html','legal/privacidad.html','legal/legal.js']:
    t=get(f).decode('utf8','replace')
    # única excepción a propósito: el sufijo «@easytripsy» del identificador de los eventos del calendario (.ics); no se cambia para que volver a importar actualice los eventos en vez de duplicarlos
    viejos=[m.start() for m in re.finditer('easytripsy',t,re.I) if t[max(0,m.start()-1):m.start()]!='@']
    chk('tripontap' not in t.lower() and not viejos, f'1b: {f} sin rastro del correo ni del nombre viejos', [t.lower().count('tripontap'),len(viejos)])

# 2. Manifest e instalación
m=json.loads(get('manifest.webmanifest'))
chk(m['name']=='Belanco' and m['short_name']=='Belanco', '2: manifest name/short_name', [m['name'],m['short_name']])
html=get('index.html').decode('utf8')
chk('<title>Belanco</title>' in html, '2: título de la página')
chk('name="apple-mobile-web-app-title"' in html and 'content="Belanco"' in html, '2: nombre bajo el ícono del iPhone')
for p in ['acerca','terminos','privacidad']:
    h=get(f'legal/{p}.html').decode('utf8')
    chk('· Belanco</title>' in h and '<span>Belanco</span>' in h, f'2: legal/{p} con marca Belanco')

# 3. Íconos nuevos: medidas y colores del logo nuevo (azul marino + dorado), nada del viejo (verde azulado, naranja)
for f,sz in [('logo-512.png',512),('logo-512.jpg',512),('logo-192.png',192),('logo-180.png',180),('logo-96.png',96),('logo-64.png',64),('logo-32.png',32)]:
    im=Image.open(io.BytesIO(get(f)))
    chk(im.size==(sz,sz), f'3: {f} mide {sz}x{sz}', im.size)
    chk(navy(im)>0 and gold(im)>0 and teal(im)==0, f'3: {f} lleva los colores del logo nuevo', [navy(im),gold(im),teal(im)])
sp=Image.open(io.BytesIO(get('logo-splash.png')))
chk(sp.size==(886,656) and navy(sp)>1000 and gold(sp)>200, '3: logo-splash.png', [sp.size,navy(sp),gold(sp)])
# esquinas blancas (fondo limpio, sin borde gris) en el ícono del iPhone
a=np.array(Image.open(io.BytesIO(get('logo-180.png'))).convert('RGB'))
chk(all(tuple(a[y,x])==(255,255,255) for y,x in [(0,0),(0,179),(179,0),(179,179)]), '3: ícono 180 con esquinas blancas')

# 4. Imágenes de arranque de iOS: 13 tamaños, todas con el logo nuevo centrado a 46% de alto
links=re.findall(r'apple-touch-startup-image"[^>]*href="(splash/[^"]+)"',html)
chk(len(links)==13, '4: 13 imágenes de arranque enlazadas', len(links))
for l in links:
    W,H=[int(x) for x in re.search(r'(\d+)x(\d+)\.png',l).groups()]
    im=Image.open(io.BytesIO(get(l))).convert('RGB')
    ok_size = im.size==(W,H)
    arr=np.array(im).astype(int); nonw=np.where((np.abs(arr-255).sum(axis=2)>60))
    cy=(nonw[0].min()+nonw[0].max())/2/H; cx=(nonw[1].min()+nonw[1].max())/2/W; wd=(nonw[1].max()-nonw[1].min())/W
    chk(ok_size and navy(im)>1000 and gold(im)>200 and teal(im)==0 and abs(cx-0.5)<0.01 and abs(cy-0.46)<0.02 and 0.5<wd<0.62, f'4: {l} logo nuevo centrado', [im.size,round(cx,3),round(cy,3),round(wd,3)])

# 5. Pantalla de carga real (se frena el código para que quede a la vista)
with sync_playwright() as p:
    b=browser(p)
    for W,H,mob in [(390,844,True),(360,740,True),(430,932,True),(1280,900,False)]:
        pg,errs=mk(b,W,H,mobile=mob)
        pg.route('**/app.js*', lambda r: r.abort())
        pg.goto(BASE); pg.wait_for_selector('#splash .sp-logo'); pg.wait_for_function("document.querySelector('#splash .sp-logo').complete"); pg.wait_for_timeout(300)
        r=pg.evaluate("""()=>{const q=s=>document.querySelector(s).getBoundingClientRect();const l=q('#splash .sp-logo'),b=q('#splash .sp-bar');
          const i=document.querySelector('#splash .sp-logo');return {lx:l.left,lr:l.right,lt:l.top,lb:l.bottom,bt:b.top,bl:b.left,br:b.right,nw:i.naturalWidth,nh:i.naturalHeight,vw:innerWidth,vh:innerHeight,alt:i.alt,src:i.getAttribute('src'),aria:document.getElementById('splash').getAttribute('aria-label')}}""")
        cx=(r['lx']+r['lr'])/2; cy=(r['lt']+r['lb'])/2
        chk(r['src']=='logo-splash.png' and r['nw']==886 and r['nh']==656 and r['alt']=='Belanco' and r['aria']=='Cargando Belanco', f'5 {W}: carga usa el logo nuevo con nombre Belanco', r)
        chk(abs(cx-r['vw']/2)<1 and abs(cy-r['vh']*0.46)<2, f'5 {W}: logo centrado (x {cx:.0f}/{r["vw"]/2:.0f}, y {cy:.0f}/{r["vh"]*0.46:.0f})')
        chk(r['lx']>=0 and r['lr']<=r['vw'] and (r['lr']-r['lx'])/r['vw']<=0.62 and (r['lr']-r['lx'])>=150, f'5 {W}: ancho razonable {r["lr"]-r["lx"]:.0f}px')
        chk(r['bt']>=r['lb']+8 and r['bt']-r['lb']<60 and r['bl']>=0 and r['br']<=r['vw'], f'5 {W}: barra de carga debajo del logo, sin pisarlo ({r["bt"]-r["lb"]:.0f}px)')
        pg.screenshot(path=f'/tmp/h8/s/v50_carga_{W}.png')
        pg.close()
    # 6. Dentro de la app
    for W,mob in [(390,True),(1280,False)]:
        pg,errs=mk(b,W,844 if mob else 900,mobile=mob)
        setup(pg)
        r=pg.evaluate("""()=>({t:document.title, brand:[...document.querySelectorAll('.brand b,.mh-brand b')].map(e=>e.textContent), imgs:[...document.querySelectorAll('.logo-mark img,.mh-brand img')].map(i=>[i.getAttribute('src'),i.naturalWidth,i.alt]), body:document.body.innerText.includes('Easy Tripsy')})""")
        chk(r['t']=='Belanco' and r['brand'] and all(x=='Belanco' for x in r['brand']) and not r['body'], f'6 {W}: título y marca de la app = Belanco', r)
        chk(r['imgs'] and all(i[1]==96 and i[0]=='logo-96.png' for i in r['imgs'] if i[0]), f'6 {W}: logo del encabezado es el nuevo (96 px)', r['imgs'])
        pg.evaluate("App.tab('settings')"); pg.wait_for_timeout(400)
        ajustes_sub(pg, 'ayuda')      # v58.15: la versión y «Acerca de Belanco» están en Ajustes → Ayuda e información
        t=pg.locator('#pbody').inner_text()
        chk(f'Belanco · versión {app_version()}' in t and 'Easy Tripsy' not in t and 'Acerca de Belanco' in t, f'6 {W}: Ajustes muestra Belanco · versión {app_version()}')
        pg.close()
    # páginas legales: el correo se arma con datos.js y queda como enlace
    for name in ('acerca','terminos','privacidad'):
        pg,errs=mk(b,390,844)
        pg.goto(BASE+f'legal/{name}.html'); pg.wait_for_timeout(500)
        r=pg.evaluate("""()=>({mails:[...document.querySelectorAll('a[href^="mailto:"]')].map(a=>[a.getAttribute('href'),a.textContent]),pend:document.querySelectorAll('.pend').length,upd:(document.querySelector('[data-f="actualizado"]')||{}).textContent||'',resp:(document.querySelector('[data-f="responsable"]')||{}).textContent||'',txt:document.body.innerText})""")
        if name=='privacidad': chk(len(r['mails'])>=2, f'7 {name}: el correo aparece como enlace (al menos 2 veces)', r['mails'])
        chk(all(m[0]=='mailto:belanco.app@gmail.com' and m[1]=='belanco.app@gmail.com' for m in r['mails']) and 'tripontap' not in r['txt'].lower(), f'7 {name}: todos los enlaces de correo son belanco.app@gmail.com', r['mails'])
        chk(r['pend']==0 and (name=='acerca' or r['upd']=='12 de diciembre de 2026'), f'7 {name}: sin datos pendientes y fecha de actualización', [r['pend'],r['upd']])
        pg.close()
    # bienvenida (primera vez)
    pg,errs=mk(b,390,844)
    pg.goto(BASE); pg.wait_for_selector('#pbody'); pg.wait_for_timeout(1500)
    # v58.62: en Inicio sin viaje el recuadro ya no es un botón entero (tocar el título no hace nada): la pantalla se abre con el botón «Crear viaje»
    bx=pg.evaluate("(()=>{const e=document.querySelector('.hero [data-go=define]');if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
    if bx: pg.mouse.click(bx[0],bx[1]); pg.wait_for_timeout(600)
    dlg=pg.evaluate("(()=>{const m=document.querySelector('#modal');return m?{t:m.innerText,img:[...m.querySelectorAll('img')].map(i=>[i.getAttribute('src'),i.alt,i.naturalWidth])}:null})()")
    # v58.62: el título de esa pantalla pasó a ser «Elegí tus destinos» (dibujo de Franco del 29/12/2026; antes «¿A dónde viajás?»)
    # v58.16: la bienvenida con el logo grande ya no existe: la primera pantalla es la de elegir destino, con un encabezado chico (logo-96.png, 96 px reales) y «Belanco».
    # El logo sigue siendo el nuevo (los colores de logo-96.png se miden en el punto 3); la imagen del encabezado es decorativa (alt vacío) porque al lado está escrito «Belanco».
    chk(dlg and 'Elegí tus destinos' in dlg['t'] and 'Bienvenido' not in dlg['t'] and dlg['img'] and dlg['img'][0][0]=='logo-96.png' and dlg['img'][0][2]==96, '6: la primera pantalla (elegir destino) lleva el logo nuevo en el encabezado', dlg)
    pg.screenshot(path='/tmp/h8/s/v50_bienvenida.png')
    pg.close(); b.close()
print(f'\nRESULTADO t34: {OKS[0]} OK, {OKS[1]} FALLAS')
if OKS[1]: print('FALLA total', OKS[1])
