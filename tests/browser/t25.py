import re, sys
N = re.search(r'const VERSION = "([\d.]+)"', open('/home/claude/viajes-prototipo/docs/sw.js').read()).group(1)
src = open('/tmp/h8/t25_tpl.py').read().replace('@N@', N).replace('@M@', str(int(N.split('.')[0]) + 1))
exec(compile(src, 't25_tpl', 'exec'))
