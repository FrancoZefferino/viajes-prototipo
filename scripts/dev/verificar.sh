#!/bin/bash
# v58.8 · Regresión en un solo comando, con un resumen corto (el detalle queda en archivos, no en pantalla).
#   scripts/dev/verificar.sh [unit|pantalla|todo] [--forzar] [--solo=a,b]
#   unit      tests/unit/*.test.mjs (se descubren solas: una prueba nueva entra sin tocar este archivo)
#   pantalla  tests/browser/t[0-9]*.py contra docs/ (sincroniza las pruebas a /tmp/h8, que es donde las pruebas buscan su ayudante, y levanta su propio servidor)
#   --forzar  vuelve a correr TODO sin mirar resultados guardados. Es obligatorio para la regresión de una publicación.
# Un «OK» guardado solo se reusa si no cambió nada de lo que esa prueba usa (código, datos, paquete y la prueba misma). Una prueba con fallas nunca se saltea.
# Salida: una línea por grupo, los primeros fallos de los grupos que fallan, los totales y si la corrida fue COMPLETA. Código de salida 1 si algo falla.
RAIZ=$(cd "$(dirname "$0")/../.." && pwd); cd "$RAIZ" || exit 2
QUE=todo; FORZAR=0; SOLO=""
for a in "$@"; do case "$a" in unit|pantalla|todo) QUE=$a;; --forzar) FORZAR=1;; --solo=*) SOLO=",${a#--solo=},";; esac; done
LOG=${VERIF_LOG:-/tmp/verif}; CACHE="$RAIZ/.superpowers/verif"; mkdir -p "$LOG" "$CACHE"; [ -f "$CACHE/.gitignore" ] || printf '*\n' > "$CACHE/.gitignore"
hash_de() { find "$@" -type f -not -path '*/__pycache__/*' -print0 2>/dev/null | sort -z | xargs -0 sha256sum 2>/dev/null | sha256sum | cut -c1-16; }
SALTADAS=0; CORRIDAS=0; FALLAN=""; OKS=0; FALLAS=0; INICIO=$(date +%s)
# registra una prueba: nombre, ok, falla, extra, clave, archivo de detalle
cierra() {
  local n=$1 ok=$2 fa=$3 ex=$4 k=$5 det=$6 estado=OK
  OKS=$((OKS+ok)); FALLAS=$((FALLAS+fa))
  if [ "$fa" != 0 ] || [ "$ok" = 0 ] || [ "$ex" != 0 ]; then estado=FALLA; FALLAN="$FALLAN $n"; rm -f "$CACHE/$n.ok"; else echo "$k $ok" > "$CACHE/$n.ok"; fi
  echo "$n: OK=$ok FALLA=$fa$([ "$ex" != 0 ] && echo " errores=$ex") → $estado"
  if [ $estado = FALLA ]; then grep -a -m4 '^FALLA\|Traceback\|PAGEERR\|Error' "$det" 2>/dev/null | cut -c1-190 | sed 's/^/    /'; fi
}
guardada() { [ $FORZAR = 0 ] && [ -f "$CACHE/$1.ok" ] && [ "$(cut -d' ' -f1 "$CACHE/$1.ok")" = "$2" ]; }
unit() {
  local H f n k r
  H=$(hash_de src scripts package.json tests/unit/fixtures tests/unit/fakeenv.mjs tests/unit/fakeidb.mjs tests/support)
  for f in tests/unit/*.test.mjs; do
    n=$(basename "$f" .test.mjs); [ -n "$SOLO" ] && [[ "$SOLO" != *",$n,"* ]] && continue
    k=$(echo "$H $(sha256sum < "$f")" | sha256sum | cut -c1-16)
    if guardada "unit-$n" "$k"; then SALTADAS=$((SALTADAS+1)); OKS=$((OKS+$(cut -d' ' -f2 "$CACHE/unit-$n.ok"))); echo "unit-$n: OK=$(cut -d' ' -f2 "$CACHE/unit-$n.ok") FALLA=0 (guardado)"; continue; fi
    node "$f" > "$LOG/unit-$n.log" 2>&1; CORRIDAS=$((CORRIDAS+1))
    r=$(grep -a 'OK=[0-9]* FALLA=[0-9]*' "$LOG/unit-$n.log" | tail -1)
    cierra "unit-$n" "$(echo "$r" | sed -n 's/.*OK=\([0-9]*\).*/\1/p' | grep . || echo 0)" "$(echo "$r" | sed -n 's/.*FALLA=\([0-9]*\).*/\1/p' | grep . || echo 1)" 0 "$k" "$LOG/unit-$n.log"
  done
}
pantalla() {
  local H f n k SRV=0 e
  mkdir -p /tmp/h8 && cp -ru tests/browser/. /tmp/h8/ && cp -u tests/browser/h.py /tmp/h8/h.py
  grep -qs 'blob/v5.24.2/LICENSE' /tmp/mlpkg/package/dist/maplibre-gl.js || { echo "falta /tmp/mlpkg (npm pack maplibre-gl@5.24.2 y descomprimir en /tmp/mlpkg)"; FALLAN="$FALLAN mlpkg"; return; }
  if ! (exec 3<>/dev/tcp/127.0.0.1/5240) 2>/dev/null; then (cd docs && nohup python3 -m http.server 5240 --bind 127.0.0.1 > /dev/null 2>&1 & echo $! > "$LOG/srv.pid"); SRV=1; sleep 1; fi
  H=$(hash_de docs tests/browser/h.py tests/browser/assets)
  for f in tests/browser/t[0-9]*.py; do
    n=$(basename "$f" .py); [ "$n" = t25_tpl ] && continue; [ -n "$SOLO" ] && [[ "$SOLO" != *",$n,"* ]] && continue
    k=$(echo "$H $(sha256sum < "$f")" | sha256sum | cut -c1-16)
    if guardada "pantalla-$n" "$k"; then SALTADAS=$((SALTADAS+1)); OKS=$((OKS+$(cut -d' ' -f2 "$CACHE/pantalla-$n.ok"))); echo "pantalla-$n: OK=$(cut -d' ' -f2 "$CACHE/pantalla-$n.ok") FALLA=0 (guardado)"; continue; fi
    LIM=$(sed -n 's/^# *tiempo-maximo: *\([0-9][0-9]*\).*/\1/p' "$f" | head -1); LIM=${LIM:-900}   # una prueba larga lo declara en su encabezado («# tiempo-maximo: segundos»); las demás tienen 15 minutos
    (cd /tmp/h8 && timeout "$LIM" python3 "$n.py" > "$LOG/pantalla-$n.log" 2>&1); RC=$?; CORRIDAS=$((CORRIDAS+1))
    [ $RC -ge 124 ] && echo "FALLA la prueba se cortó sin terminar (código $RC; tope ${LIM}s)" >> "$LOG/pantalla-$n.log"   # v58.33: una prueba colgada contaba como buena
    e=$(( $(grep -ac 'Traceback' "$LOG/pantalla-$n.log") + $(grep -a 'PAGEERR' "$LOG/pantalla-$n.log" | grep -avc 'PAGEERR total: 0') ))
    cierra "pantalla-$n" "$(grep -ac '^OK' "$LOG/pantalla-$n.log")" "$(grep -ac '^FALLA' "$LOG/pantalla-$n.log")" "$e" "$k" "$LOG/pantalla-$n.log"
  done
  [ $SRV = 1 ] && kill "$(cat "$LOG/srv.pid")" 2>/dev/null
}
[ $QUE = unit ] || [ $QUE = todo ] && unit
[ $QUE = pantalla ] || [ $QUE = todo ] && pantalla
SEG=$(( $(date +%s) - INICIO ))
[ $FORZAR = 1 ] && [ -z "$SOLO" ] && [ $SALTADAS = 0 ] && COMP="COMPLETA (nada salteado)" || COMP="PARCIAL ($SALTADAS salteadas por resultado guardado${SOLO:+, solo un subconjunto})"
echo "== $QUE: OK=$OKS FALLA=$FALLAS · corridas=$CORRIDAS · $COMP · ${SEG}s"
[ -n "$FALLAN" ] && { echo "== con problemas:$FALLAN"; exit 1; }
exit 0
