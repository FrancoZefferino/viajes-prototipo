# Servidor de prueba (v45, sin conexión): sirve una carpeta «docs» en /, /a/ y /b/ y lee a cada pedido /tmp/h8/ctl30.json:
#   {"docs": "/ruta", "status": {"/app.js": 503}, "drop": ["/app.js"], "index": "/ruta/a/otro/index.html", "slow": {"/": 3}}
import http.server, socketserver, os, json, time, sys
PORT = int(os.environ.get('PORT', '5251'))
CT = {'html':'text/html','js':'text/javascript','css':'text/css','png':'image/png','jpg':'image/jpeg','woff2':'font/woff2','webmanifest':'application/manifest+json','txt':'text/plain'}
def ctl():
    try: return json.load(open('/tmp/h8/ctl30.json'))
    except Exception: return {}
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def send(self, code, body, ctype='text/plain'):
        self.send_response(code); self.send_header('Content-Type', ctype); self.send_header('Content-Length', str(len(body))); self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        c = ctl(); path = self.path.split('?')[0]
        for pre in ('/a', '/b'):
            if path == pre or path.startswith(pre + '/'): path = path[len(pre):] or '/'; break
        key = path
        if key in (c.get('drop') or []): self.connection.close(); return
        if key in (c.get('slow') or {}): time.sleep(c['slow'][key])
        if str(key) in (c.get('status') or {}): return self.send(int(c['status'][key]), b'Service Unavailable' if int(c['status'][key]) >= 500 else b'nope')
        if path == '/': path = '/index.html'
        f = os.path.join(c.get('docs') or os.environ.get('DOCS'), path.lstrip('/'))
        if path in ('/index.html',) and c.get('index'): f = c['index']
        if not os.path.isfile(f): return self.send(404, b'no')
        self.send(200, open(f, 'rb').read(), CT.get(f.rsplit('.', 1)[-1], 'application/octet-stream'))
class T(socketserver.ThreadingMixIn, http.server.HTTPServer): daemon_threads = True; allow_reuse_address = True
T(('127.0.0.1', PORT), H).serve_forever()
