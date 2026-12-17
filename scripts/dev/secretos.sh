#!/bin/bash
# v58.8 · Control de claves antes de publicar: compara cada archivo cambiado de una rama con la base (por defecto main) y las líneas agregadas.
# v58.17 (A8) · La salida NUNCA muestra el valor ni un pedazo: solo archivo, línea, tipo y largo (un registro de CI se guarda y se comparte).
#   Además reconoce la clave nueva de rutas (JSON en base64) y tiene un modo que revisa todo el historial.
#   scripts/dev/secretos.sh <rama> [base]       Sin distinguir mayúsculas. Sale con 1 si aparece algo nuevo que parezca una clave.
#   scripts/dev/secretos.sh --historia [<ref>]  Revisa TODO el historial de <ref> (por defecto HEAD): cada commit que haya agregado algo que parezca una clave,
#                                               aunque después se haya borrado (en un repositorio público el historial es público).
#   SECRETOS_REPO=<carpeta>                     Revisa otro repositorio (lo usan las pruebas).
# LÍMITE CONOCIDO: este archivo no se revisa a sí mismo (se lo excluye de las tres búsquedas de abajo) porque trae escritos, a propósito, los nombres de lo que busca
#   (service_role, ghp_, AKIA…) y se marcaría siempre. Una clave pegada ACÁ no la vería este control; la cubren la protección de envíos de GitHub (push protection, activada)
#   y la revisión independiente, que lee este archivo. Lo comprueba la sección 5 de tests/unit/secretos.test.mjs.
cd "${SECRETOS_REPO:-$(cd "$(dirname "$0")/../.." && pwd)}" || exit 2

# Tipo y patrón (ERE) en el mismo orden: al nombrar lo encontrado gana el primero que coincida.
NOMBRES=(clave-rutas clave-rutas-vieja jwt clave-supabase token-supabase rol-servicio token-github aws llave-privada asignacion-secreto key-en-url sk-openai slack)
PATRONES=(
  'eyJvcmciOiI[A-Za-z0-9+/=_-]{20,}'                                                                    # clave de OpenRouteService nueva: {"org":"… en base64
  '5b3ce3597851110001cf6248[a-f0-9]{16,}'                                                               # clave de OpenRouteService del formato anterior
  'eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}'                                       # JWT (llaves de Supabase y otras)
  'sb_secret_[A-Za-z0-9_-]{8,}'
  'sbp_[a-f0-9]{20,}'
  'service_role'
  'gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,}'
  'AKIA[0-9A-Z]{16}'
  '-----BEGIN [A-Z ]*PRIVATE KEY-----'
  '(api[_-]?key|apikey|secret|token|passw(or)?d|clave)["'"'"']?[[:space:]]*[:=][[:space:]]*["'"'"'][A-Za-z0-9_+/=.-]{16,}["'"'"']'
  'key=[A-Za-z0-9]{20,}'
  'sk-[A-Za-z0-9]{32,}'
  'xox[abp]-[A-Za-z0-9-]{10,}'
)
PAT=$(IFS='|'; echo "${PATRONES[*]}")

# El nombre de un archivo sale de la línea «+++ <prefijo><ruta>» del diff. Una línea AGREGADA que empiece con «++ b/» se vería igual («+++ b/…»): se tomaría por un archivo,
# no se revisaría y su texto saldría después como «nombre de archivo». Por eso se le pide a git un prefijo al azar, que quien escribe el contenido no puede adivinar (revisión independiente, ronda 2).
PREF="p$(od -An -N8 -tx1 /dev/urandom | tr -d ' \n')/"

# Qué tipo de clave es lo que coincidió (el valor entra por la entrada estándar, nunca por la línea de comandos)
tipo_de() {
  local i
  for i in "${!PATRONES[@]}"; do
    if grep -qEi -e "${PATRONES[$i]}" <<< "$1"; then echo "${NOMBRES[$i]}"; return; fi
  done
  echo otro
}

# Lee un diff por la entrada (git diff o git log -p con --format='@@@%h') y cuenta en HITS las coincidencias de las líneas agregadas.
# Imprime «  [commit] archivo · tipo · largo N»: nunca el valor.
HITS=0
escanear() {
  local linea c="" f="" m
  while IFS= read -r linea; do
    case "$linea" in
      '@@@'*) c=${linea:3} ;;
      "+++ $PREF"*) f=${linea#"+++ $PREF"} ;;
      '+++ /dev/null') f="" ;;
      *)
        while IFS= read -r m; do
          [ -z "$m" ] && continue
          echo "  ${c:+$c · }${f:-?} · $(tipo_de "$m") · largo ${#m}"; HITS=$((HITS+1))
        done < <(grep -aoEi -e "$PAT" <<< "${linea:1}")
        ;;
    esac
  done < <(grep -aEi -e "^@@@|^\+\+\+ |^\+.*($PAT)")
}

if [ "${1:-}" = "--historia" ]; then
  REF=${2:-HEAD}
  escanear < <(git log -p -U0 --no-color --dst-prefix="$PREF" --format='@@@%h' "$REF" -- . ':!scripts/dev/secretos.sh')
  echo "historial de $REF · coincidencias en lineas agregadas: $HITS"
  [ "$HITS" = 0 ]; exit
fi

RAMA=${1:?uso: secretos.sh <rama> [base] | secretos.sh --historia [ref]}; BASE=${2:-main}
NUEVAS=0; TOTAL=0; T=$(mktemp -d)
while IFS= read -r f; do
  TOTAL=$((TOTAL+1))
  git show "$RAMA:$f" 2>/dev/null | grep -aoEi -e "$PAT" | sort -u > "$T/n"; git show "$BASE:$f" 2>/dev/null | grep -aoEi -e "$PAT" | sort -u > "$T/o"
  comm -13 "$T/o" "$T/n" > "$T/d"
  if [ -s "$T/d" ]; then
    echo "NUEVO en $f:"; NUEVAS=$((NUEVAS+1))
    while IFS= read -r m; do
      ln=$(git show "$RAMA:$f" 2>/dev/null | grep -naFi -m1 -e "$m" | cut -d: -f1)
      echo "  línea ${ln:-?} · $(tipo_de "$m") · largo ${#m}"
    done < "$T/d"
  fi
done < <(git diff --name-only --diff-filter=AMR "$BASE" "$RAMA" -- . ':!scripts/dev/secretos.sh')
# Las líneas agregadas también cuentan (un valor que ya estaba y se vuelve a pegar en otra línea no aparece como «nuevo» en el archivo)
escanear < <(git diff -U0 --no-color --dst-prefix="$PREF" "$BASE" "$RAMA" -- . ':!scripts/dev/secretos.sh') > "$T/a"; ADD=$HITS
[ "$NUEVAS" = 0 ] && [ -s "$T/a" ] && { echo "En líneas agregadas:"; cat "$T/a"; }
rm -rf "$T"
echo "archivos revisados: $TOTAL · con coincidencias nuevas: $NUEVAS · coincidencias en lineas agregadas: $ADD"
[ "$NUEVAS" = 0 ] && [ "$ADD" = 0 ]
