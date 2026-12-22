# Servidores de prueba para el modo sin conexión: la app (5241), un «CDN» (5242), mapa (5244), fotos (5245) y datos (5246).
import http.server, socketserver, threading, os, sys, time, json, re
DOCS='/home/claude/viajes-prototipo/docs'; ML='/tmp/mlpkg/package/dist'
CUR=re.search(r'const VERSION = "([\d.]+)"', open(DOCS+'/sw.js').read()).group(1)
SWVER=os.environ.get('SWVER',CUR); SLOW=float(os.environ.get('SLOW','0'))
CNT={'style':0,'api':0}
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self,*a): pass
    def cors(self): self.send_header('Access-Control-Allow-Origin','*')
    def send(self, code, body, ctype, extra=None):
        self.send_response(code); self.send_header('Content-Type',ctype); self.send_header('Content-Length',str(len(body))); self.cors()
        self.send_header('Cache-Control','no-store')
        for k,v in (extra or {}).items(): self.send_header(k,v)
        self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        port=self.server.server_port; path=self.path.split('?')[0]
        if port==5241:
            if path=='/': path='/index.html'
            f=os.path.join(DOCS, path.lstrip('/'))
            if not os.path.isfile(f): return self.send(404,b'no','text/plain')
            data=open(f,'rb').read()
            if path=='/index.html':
                if SLOW: time.sleep(SLOW)
                if SWVER!=CUR: data=data.replace(('?v='+CUR).encode(), ('?v='+SWVER).encode())
                # v58.17 (A4): la página trae su política de seguridad (solo deja pedir a los sitios de la app). Esta prueba le pide cosas a los servidores locales
                # que hacen de mapa (5244), fotos (5245) y datos (5246): se los permite acá, solo en la copia que sirve. El resto de la política queda igual.
                data=data.replace(b"connect-src 'self'", b"connect-src 'self' http://localhost:5244 http://localhost:5246").replace(b"img-src 'self'", b"img-src 'self' http://localhost:5245")
            if path=='/sw.js':
                data=data.replace(b'https://unpkg.com/maplibre-gl@5.24.2/dist/', b'http://localhost:5242/ml/')
                # v58.20: cada lista de sitios del service worker se reemplaza entera por el servidor local que hace de ese sitio. Antes se buscaba el texto exacto de la
                # lista y, cuando la de fotos pasó a tener dos sitios (upload y thumb.wikimedia.org), el reemplazo dejó de hacerse sin avisar: el service worker no
                # reconocía las fotos de esta prueba y fallaba más adelante sin decir por qué. Ahora, si una lista no aparece, se contesta 500 y la prueba falla de entrada.
                for nombre, local in ((b'MAP_HOSTS', b'localhost:5244'), (b'IMG_HOSTS', b'localhost:5245'), (b'API_HOSTS', b'localhost:5246')):
                    data, n = re.subn(rb'const ' + nombre + rb' = \[[^\]]*\];', b'const ' + nombre + b" = ['" + local + b"'];", data)
                    if n != 1: return self.send(500, b'srv25: no aparece la lista ' + nombre + b' en sw.js', 'text/plain')
                data=data.replace(('const VERSION = "%s"'%CUR).encode(), ('const VERSION = "%s"'%SWVER).encode()).replace(b'[MAP]: 1200', b'[MAP]: 30')
            ct={'html':'text/html','js':'text/javascript','css':'text/css','png':'image/png','jpg':'image/jpeg','woff2':'font/woff2','webmanifest':'application/manifest+json'}.get(f.rsplit('.',1)[-1],'application/octet-stream')
            return self.send(200,data,ct)
        if port==5242:
            f=os.path.join(ML, path.replace('/ml/','').lstrip('/'))
            if not os.path.isfile(f): return self.send(404,b'no','text/plain')
            return self.send(200,open(f,'rb').read(),'text/javascript' if f.endswith('.js') else 'text/css')
        if port==5244:
            if path=='/style.json': CNT['style']+=1; return self.send(200,json.dumps({'n':CNT['style']}).encode(),'application/json')
            return self.send(200,('tile'+path).encode(),'application/x-protobuf')
        if port==5245:
            # un GIF de 1×1
            gif=bytes.fromhex('47494638396101000100800000ffffff00000021f90401000000002c00000000010001000002024401003b')
            return self.send(200,gif,'image/gif')
        if port==5246:
            CNT['api']+=1; return self.send(200,json.dumps({'n':CNT['api'],'q':self.path}).encode(),'application/json')
class T(socketserver.ThreadingMixIn, http.server.HTTPServer): daemon_threads=True; allow_reuse_address=True
for p in (5241,5242,5244,5245,5246):
    s=T(('127.0.0.1',p),H); threading.Thread(target=s.serve_forever,daemon=True).start()
print('listo',flush=True)
while True: time.sleep(1)
