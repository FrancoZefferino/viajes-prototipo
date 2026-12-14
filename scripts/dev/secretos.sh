#!/bin/bash
# v58.8 · Control de claves antes de publicar: compara cada archivo cambiado de una rama con la base (por defecto main) y las líneas agregadas.
#   scripts/dev/secretos.sh <rama> [base]      Sin distinguir mayúsculas. Sale con 1 si aparece algo nuevo que parezca una clave.
RAMA=${1:?uso: secretos.sh <rama> [base]}; BASE=${2:-main}
cd "$(cd "$(dirname "$0")/../.." && pwd)" || exit 2
PAT='eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}|sb_secret_[A-Za-z0-9_-]{8,}|sbp_[a-f0-9]{20,}|service_role|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|5b3ce3597851110001cf6248[a-f0-9]{16,}|(api[_-]?key|apikey|secret|token|passw(or)?d|clave)["'"'"']?[[:space:]]*[:=][[:space:]]*["'"'"'][A-Za-z0-9_+/=.-]{16,}["'"'"']|key=[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{32,}|xox[abp]-[A-Za-z0-9-]{10,}'
NUEVAS=0; TOTAL=0; T=$(mktemp -d)
while IFS= read -r f; do
  TOTAL=$((TOTAL+1))
  git show "$RAMA:$f" 2>/dev/null | grep -aoEi "$PAT" | sort -u > "$T/n"; git show "$BASE:$f" 2>/dev/null | grep -aoEi "$PAT" | sort -u > "$T/o"
  D=$(comm -13 "$T/o" "$T/n"); [ -n "$D" ] && { echo "NUEVO en $f:"; echo "$D" | cut -c1-70; NUEVAS=$((NUEVAS+1)); }
done < <(git diff --name-only --diff-filter=AMR "$BASE" "$RAMA" -- . ':!scripts/dev/secretos.sh')
ADD=$(git diff "$BASE" "$RAMA" -- . ':!scripts/dev/secretos.sh' | grep -a '^+' | grep -aoEi "$PAT" | sort -u | wc -l); rm -rf "$T"
echo "archivos revisados: $TOTAL · con coincidencias nuevas: $NUEVAS · coincidencias en lineas agregadas: $ADD"
[ "$NUEVAS" = 0 ] && [ "$ADD" = 0 ]
