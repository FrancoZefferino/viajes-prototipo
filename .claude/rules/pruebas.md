---
paths:
  - "tests/**"
---
# Pruebas

- **Pruebas primero:** escribirla, verla fallar por la razón correcta y recién entonces escribir el código. Una prueba que pasa de entrada no prueba nada.
- Unitarias: los archivos `tests/unit/*.test.mjs` se descubren solos. Cada uno importa `t, done` de `./fakeenv.mjs`, usa `t(condición, 'qué comprueba', extra)` y termina con `done()`, que imprime `OK=n FALLA=m`.
- Pantalla: `tests/browser/t*.py` (Playwright + Chromium) contra `docs/` servido en `127.0.0.1:5240`. Necesitan `/tmp/mlpkg` (lo deja `scripts/dev/preparar-entorno.sh`). Una prueba puede declarar `# tiempo-maximo: <segundos>` (el límite común es 900).
- `bash scripts/dev/verificar.sh [unit|pantalla|todo] [--solo=a,b] [--forzar]` guarda cada «OK» con una huella del código, los datos, el paquete y la prueba, y solo lo reutiliza si nada cambió. **La regresión de una publicación va siempre con `--forzar`.** Lo que se publique no puede dar menos comprobaciones ni más fallas que la versión anterior (los números están en su informe).
- El planificador trabaja contra el reloj: las pruebas de pantalla se corren con la máquina libre y sin otro proceso pesado en paralelo.
- Las pruebas que usan git (como `guardia.test.mjs`) arman un repositorio temporal y pasan `-c commit.gpgsign=false`: en el entorno de trabajo los commits se firman por defecto.
- No se debilita una prueba para que pase. Si una expectativa quedó vieja, se corrige explicando por qué (pasó con `t24` y `t41` en la Etapa 4).
