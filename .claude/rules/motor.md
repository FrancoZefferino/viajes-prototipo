---
paths:
  - "src/lib/autoplan.js"
  - "src/lib/optimizer.js"
  - "src/lib/routing.js"
---
# El motor de armado: protegido

`autoplan.js` (planificador automático), `optimizer.js` (orden y rutas) y `routing.js` (traslados y caché) son el corazón de Belanco.

- **No se tocan sin el OK explícito de Franco**, aunque el cambio parezca chico. Se propone en el informe; no se hace «de paso».
- Con el OK, cada commit que los toque lleva en su mensaje una línea con la fecha y su frase, textual del chat: `Aprobado-por-Franco: AAAA-MM-DD "frase suya"`. `scripts/dev/guardia.sh` la verifica (avisa en la rama; antes de publicar se corre en modo bloqueo). La misma regla vale para `supabase/`.
- Todo cambio del motor es riesgo **alto** (nivel 2): OK antes de empezar, pruebas primero, regresión completa con `--forzar` y revisión independiente.
- **Trabaja contra el reloj.** Los bucles con `Date.now() < until` prueban más variantes en una máquina más rápida, así que el itinerario cambia de una corrida a otra. Una prueba nunca compara el itinerario exacto: compara métricas con tolerancia (imprescindibles incluidos, ningún día pasa del «hasta las», caminata diaria bajo el umbral, traslados ≤ referencia × 1,10, mezcla de museos y monumentos).
- Un modo determinista (iteraciones fijas) para las pruebas **también toca el motor**: necesita su OK propio.
- Muchas pruebas unitarias importan el motor (`grep -l "autoplan\|optimizer" tests/unit/*.test.mjs`); las de pantalla del armado se corren con la máquina libre.
- `routing.js` usa `Date.now()` solo para la caché de IndexedDB.
