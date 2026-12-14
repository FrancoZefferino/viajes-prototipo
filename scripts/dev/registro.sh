#!/bin/bash
# v58.8 · Registro de tiempo por etapa (pedido de Franco el 13/12/2026 a las 23:35).  Uso: scripts/dev/registro.sh "etapa" ["nota"]
# Agrega una línea a .superpowers/sdd/registro.tsv (fuera de git) y dice cuántos minutos pasaron desde la anterior.
# Los tokens no se pueden medir desde el sandbox (no hay acceso a la transcripción de la sesión): se anotan en la nota cuando la app los informa.
R=$(cd "$(dirname "$0")/../.." && pwd)/.superpowers/sdd/registro.tsv
mkdir -p "$(dirname "$R")"; AHORA=$(date +%s); PREV=$(tail -1 "$R" 2>/dev/null | cut -f1)
printf '%s\t%s\t%s\t%s\n' "$AHORA" "$(date '+%d/%m %H:%M')" "$1" "${2:-}" >> "$R"
[ -n "$PREV" ] && echo "$(date '+%H:%M') · $(( (AHORA-PREV)/60 )) min desde la anterior" || echo "$(date '+%H:%M') · primera línea"
