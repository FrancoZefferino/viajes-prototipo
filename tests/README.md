# Pruebas

- **Unitarias (Node, sin navegador):** `node tests/unit/storage.test.mjs` y `node tests/unit/share.test.mjs`. Usan un almacenamiento falso (`fakeenv.mjs`) que puede fallar a propósito. Cada una termina con `OK=n FALLA=0`.
- **De navegador (Playwright + Chrome):** `tests/browser/tNN.py`. Necesitan la app construida (`npm run build:docs` o `bash /tmp/h8/build.sh`) servida en `http://localhost:5240` (`cd docs && python3 -m http.server 5240`) y Chrome en `/usr/bin/google-chrome`. `tests/browser/runall.sh` corre todas en orden y deja el resumen en `/tmp/h8/summary.txt`.
- Los scripts de navegador usan `/tmp/h8` para archivos temporales y fixtures (se crean solos o están en `tests/browser/assets`, si hace falta copiarlos allí).
- Regla del proyecto: cada arreglo lleva primero una prueba que falla (rojo) y después pasa (verde).
