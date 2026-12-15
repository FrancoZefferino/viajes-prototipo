#!/bin/bash
# Equipo de agentes · Fase 1 · Guarda de proceso: mira lo que una rama le cambió a la base y avisa (o bloquea) si toca
#   · archivos prohibidos (notas de trabajo, entornos, claves), o
#   · archivos protegidos (el motor de armado y Supabase) sin la aprobación escrita de Franco.
#   scripts/dev/guardia.sh <rama> [base]       base por defecto: main (en Actions: origin/main)
#   GUARDIA_MODO=aviso (por defecto: avisa y sale con 0) | bloqueo (sale con 1 si hay algo)
#   GUARDIA_REPO=<carpeta>   mira otro repositorio (lo usa la prueba); por defecto, el de este script.
# La aprobación es una línea en el mensaje de CADA commit que toque algo protegido, con la fecha y la frase de Franco, textual, del chat:
#   Aprobado-por-Franco: 2026-12-15 "ok, tocá el motor para esto"
# Protege contra accidentes, no contra mala fe: no es una cerradura. Salida: 0 bien (o solo avisos), 1 problema en modo bloqueo, 2 uso incorrecto.
[ $# -ge 1 ] || { echo "uso: guardia.sh <rama> [base]   (GUARDIA_MODO=aviso|bloqueo)"; exit 2; }
RAMA=$1; BASE=${2:-main}; MODO=${GUARDIA_MODO:-aviso}
case "$MODO" in aviso|bloqueo) ;; *) echo "GUARDIA_MODO tiene que ser aviso o bloqueo (no «$MODO»)"; exit 2;; esac
cd "${GUARDIA_REPO:-$(cd "$(dirname "$0")/../.." && pwd)}" || exit 2
git rev-parse --verify -q "$RAMA^{commit}" >/dev/null || { echo "no encuentro la rama «$RAMA»"; exit 2; }
git rev-parse --verify -q "$BASE^{commit}" >/dev/null || { echo "no encuentro la base «$BASE»"; exit 2; }

PROTEGIDOS=(src/lib/autoplan.js src/lib/optimizer.js src/lib/routing.js supabase)
APROBACION='^Aprobado-por-Franco: [0-9]{4}-[0-9]{2}-[0-9]{2} ".{3,}"[[:space:]]*$'
PROBLEMAS=0; NARCH=0; NCOM=0; NOK=0
nota() {   # un problema: se cuenta y se nombra; en Actions queda como anotación
  echo "AVISO: $1"; PROBLEMAS=$((PROBLEMAS+1))
  if [ -n "${GITHUB_ACTIONS:-}" ]; then [ "$MODO" = bloqueo ] && echo "::error title=Guardia::$1" || echo "::warning title=Guardia::$1"; fi
}

# 1 · archivos prohibidos agregados o modificados por la rama (borrarlos no cuenta)
while IFS= read -r f; do
  [ -n "$f" ] || continue
  NARCH=$((NARCH+1))
  case "$f" in
    .superpowers/*|.env|.env.*|*/.env|*/.env.*|*.pem|*.key|*id_rsa*) nota "archivo prohibido en el cambio: $f (notas de trabajo, entornos y claves no se suben)";;
  esac
done < <(git -c core.quotepath=false diff --name-only --diff-filter=AMR "$BASE...$RAMA")

# 2 · cada commit de la rama que toque algo protegido tiene que traer la aprobación (lo que main avanzó por su lado no se cuenta)
while IFS= read -r c; do
  [ -n "$c" ] || continue
  NCOM=$((NCOM+1))
  if git log -1 --format=%B "$c" | grep -Eq "$APROBACION"; then NOK=$((NOK+1)); continue; fi
  archivos=$(git -c core.quotepath=false show --name-only --format= "$c" -- "${PROTEGIDOS[@]}" | tr '\n' ' ')
  nota "el commit $(git rev-parse --short "$c") toca archivos protegidos sin aprobación: ${archivos% } · falta en su mensaje la línea: Aprobado-por-Franco: AAAA-MM-DD \"frase de Franco, textual\""
done < <(git log --no-merges --format=%H "$BASE..$RAMA" -- "${PROTEGIDOS[@]}")

if [ "$PROBLEMAS" = 0 ]; then
  echo "GUARDIA: sin problemas — $NARCH archivos cambiados; $NCOM commit(s) sobre archivos protegidos, $NOK con aprobación"; exit 0
fi
if [ "$MODO" = bloqueo ]; then echo "GUARDIA: FALLA — $PROBLEMAS problema(s)"; exit 1; fi
echo "GUARDIA: $PROBLEMAS aviso(s); modo aviso: no bloquea (con GUARDIA_MODO=bloqueo sí)"; exit 0
