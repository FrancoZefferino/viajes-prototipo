#!/usr/bin/env python3
# v58.8 · Mediciones de rendimiento en un solo comando: paquete, memoria con todas las ciudades y arranque en el navegador (celular lento simulado).
# Uso: python3 scripts/dev/medir-todo.py <etiqueta> <salida.json> [base.json] [corridas=5]
# Imprime una comparación corta contra la base (si se da) y el veredicto: el arranque y la memoria no pueden ser peores (tolerancia de ruido del 10 %).
import sys, os, json, gzip, glob, subprocess, statistics, socket, time
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ETQ, SAL = sys.argv[1], sys.argv[2]
BASE = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] not in ('', '-') else None
N = int(sys.argv[4]) if len(sys.argv) > 4 else 5
TOL = 1.10
sh = lambda *a, **k: subprocess.run(a, capture_output=True, text=True, cwd=RAIZ, **k)
commit = sh('git', 'rev-parse', '--short', 'HEAD').stdout.strip()

# 1) paquete
app = open(RAIZ + '/docs/app.js', 'rb').read()
cs = sorted(glob.glob(RAIZ + '/docs/ciudades/*.js'))
sizes = [os.path.getsize(f) for f in cs]
gz = [len(gzip.compress(open(f, 'rb').read(), 6)) for f in cs]
paquete = {'app_js_bytes': len(app), 'app_js_gzip_bytes': len(gzip.compress(app, 6))}
if cs: paquete.update({'ciudades_archivos': len(cs), 'ciudades_bytes_total': sum(sizes), 'ciudad_mayor_bytes': max(sizes), 'ciudad_mediana_gzip_bytes': int(statistics.median(gz))})

# 2) memoria y tiempo de tener las 63 ciudades (proceso nuevo, N corridas)
runs = []
for _ in range(N):
    r = sh('node', '--expose-gc', 'scripts/dev/medir-node.mjs')
    try: runs.append(json.loads(r.stdout.strip().splitlines()[-1]))
    except Exception: pass
med = lambda k: round(statistics.median(x[k] for x in runs), 2) if runs else None
nodo = {'corridas': len(runs), 'carga_ms_mediana': med('cargaMs'), 'heap_MB_mediana': med('heapMB'), 'busqueda_ms_mediana': med('busquedaMs')}

# 3) arranque en el navegador (Chromium con CPU x4 y red lenta); necesita el servidor de docs/ en el puerto 5240
srv = None
def arriba():
    try: socket.create_connection(('127.0.0.1', 5240), 1).close(); return True
    except OSError: return False
if not arriba():
    srv = subprocess.Popen(['python3', '-m', 'http.server', '5240', '--bind', '127.0.0.1'], cwd=RAIZ + '/docs', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    tmp = SAL + '.arranque.json'
    r = subprocess.run(['python3', RAIZ + '/scripts/dev/medir-arranque.py', tmp, str(N)], capture_output=True, text=True, cwd=RAIZ, timeout=1500)
    arr = json.load(open(tmp)) if os.path.exists(tmp) else []
finally:
    if srv: srv.terminate()
res = {'version': ETQ, 'commit': commit, 'paquete': paquete, 'node_63_ciudades': nodo, 'arranque_navegador': arr}
json.dump(res, open(SAL, 'w'), indent=1, ensure_ascii=False)

# 4) comparación
print(f"paquete: app.js {paquete['app_js_bytes']/1024:.0f} KB (gzip {paquete['app_js_gzip_bytes']/1024:.0f} KB)" + (f" · {paquete['ciudades_archivos']} ciudades, {paquete['ciudades_bytes_total']/1024:.0f} KB en total, la mayor {paquete['ciudad_mayor_bytes']/1024:.0f} KB, mediana gzip {paquete['ciudad_mediana_gzip_bytes']/1024:.1f} KB" if cs else ''))
print(f"63 ciudades en Node: {nodo['carga_ms_mediana']} ms · {nodo['heap_MB_mediana']} MB · búsqueda {nodo['busqueda_ms_mediana']} ms")
if not BASE: sys.exit(0)
b = json.load(open(BASE)); peor = []
bp, bn = b['paquete'], b['node_63_ciudades']
print(f"paquete app.js: {bp['app_js_bytes']/1024:.0f} → {paquete['app_js_bytes']/1024:.0f} KB (gzip {bp['app_js_gzip_bytes']/1024:.0f} → {paquete['app_js_gzip_bytes']/1024:.0f} KB)")
for k, u in (('carga_ms_mediana', 'ms'), ('heap_MB_mediana', 'MB')):
    print(f"63 ciudades (Node) {k}: {bn[k]} → {nodo[k]} {u} (esto es solo si se cargaran todas; la app ya no lo hace)")
for e in arr:
    o = next((x for x in b['arranque_navegador'] if x['condicion'] == e['condicion'] and x['escenario'] == e['escenario']), None)
    if not o: continue
    ms_ok, heap_ok = e['ms_mediana'] <= o['ms_mediana'] * TOL, e['heap_MB_mediana'] <= o['heap_MB_mediana'] * TOL
    if not (ms_ok and heap_ok) or e['errores_de_pagina']: peor.append(e['condicion'] + ' / ' + e['escenario'])
    print(f"arranque {e['condicion'].split(' (')[0]} · {e['escenario']}: {o['ms_mediana']} → {e['ms_mediana']} ms · memoria {o['heap_MB_mediana']} → {e['heap_MB_mediana']} MB · JS bajado {o['js_KB_bajados']} → {e['js_KB_bajados']} KB · errores {e['errores_de_pagina']} {'✔' if ms_ok and heap_ok else '✘ PEOR'}")
print('VEREDICTO:', 'arranque y memoria no son peores que la base' if not peor else 'PEOR en: ' + '; '.join(peor))
sys.exit(1 if peor else 0)
