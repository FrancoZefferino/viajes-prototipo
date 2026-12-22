#!/bin/bash
# Equipo de agentes · Fase 1 · Deja un hilo nuevo (máquina vacía) listo para trabajar en Belanco con un solo comando. Repetirlo no rompe nada.
#   bash scripts/dev/preparar-entorno.sh [--sin-pantalla]
# Hace: dependencias (npm install si faltan) · maplibre-gl 5.24.2 en /tmp/mlpkg (lo usan las pruebas de pantalla) · comprueba que abre Chromium con Playwright ·
# identidad de git · muestra rama, versión y si main de GitHub coincide con el local. MLPKG=<carpeta> cambia dónde deja maplibre-gl.
# No toca el código, no publica y no usa claves. Sale con 1 si algo no quedó listo (y dice qué).
RAIZ=$(cd "$(dirname "$0")/../.." && pwd); cd "$RAIZ" || exit 2
MLPKG=${MLPKG:-/tmp/mlpkg}; PANTALLA=1; [ "${1:-}" = --sin-pantalla ] && PANTALLA=0
FALTA=0
bien() { echo "  ✓ $1"; }
mal() { echo "  ✗ $1"; FALTA=1; }
echo "Preparando el entorno de Belanco en $RAIZ"

# 1 · Node y dependencias
if command -v node >/dev/null && command -v npm >/dev/null; then bien "node $(node --version)"; else mal "falta node o npm"; fi
if [ -d node_modules/esbuild ] && [ -d node_modules/maplibre-gl ]; then bien "dependencias (node_modules)"
elif [ -f package-lock.json ] && npm ci --no-audit --no-fund > /tmp/npm-install.log 2>&1; then bien "dependencias instaladas (npm ci: las versiones de package-lock.json)"
elif [ ! -f package-lock.json ] && npm install --no-audit --no-fund --no-package-lock > /tmp/npm-install.log 2>&1; then bien "dependencias instaladas (npm install, sin package-lock.json)"
else mal "la instalación de dependencias falló (ver /tmp/npm-install.log)"; fi

if [ "$PANTALLA" = 1 ]; then
  # 2 · maplibre-gl 5.24.2 para las pruebas de pantalla
  if grep -qs "blob/v5.24.2/LICENSE" "$MLPKG/package/dist/maplibre-gl.js"; then bien "maplibre-gl 5.24.2 en $MLPKG"
  elif mkdir -p "$MLPKG" && (cd "$MLPKG" && npm pack maplibre-gl@5.24.2 --silent >/dev/null 2>&1 && tar xzf maplibre-gl-5.24.2.tgz) && [ -f "$MLPKG/package/dist/maplibre-gl.js" ]; then bien "maplibre-gl 5.24.2 preparado en $MLPKG"
  else mal "no pude preparar maplibre-gl@5.24.2 en $MLPKG (npm pack)"; fi
  # 3 · Chromium con Playwright
  if timeout 90 python3 -I -c 'from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    p.chromium.launch().close()' >/dev/null 2>&1; then bien "navegador de pruebas (Playwright + Chromium)"
  else mal "no abre Chromium con Playwright: las pruebas de pantalla no van a correr"; fi
fi

# 4 · git (los commits del proyecto van como Claude <noreply@anthropic.com>)
git config user.name >/dev/null || git config user.name Claude
git config user.email >/dev/null || git config user.email noreply@anthropic.com
bien "git: $(git config user.name) <$(git config user.email)>"

# 5 · dónde estamos
VER=$(grep -o 'VERSION *= *"[^"]*"' docs/sw.js 2>/dev/null | head -1 | grep -o '"[^"]*"' | tr -d '"')
LOCAL=$(git rev-parse --short main 2>/dev/null); REMOTO=$(git ls-remote origin refs/heads/main 2>/dev/null | cut -c1-7)
echo "Rama $(git branch --show-current) en $(git rev-parse --short HEAD) · código v${VER:-?} · main local ${LOCAL:-?}, main en GitHub ${REMOTO:-?}"
if [ -z "$LOCAL" ]; then echo "  ! no hay una rama main local: traerla con «git fetch origin main:main» antes de partir una rama"
elif [ -n "$REMOTO" ] && [ "$LOCAL" != "$REMOTO" ]; then echo "  ! main local y el de GitHub no coinciden: actualizar antes de partir una rama"; fi
if [ "$FALTA" = 0 ]; then echo "Entorno listo."; else echo "Entorno INCOMPLETO: resolver lo marcado con ✗."; fi
exit $FALTA
