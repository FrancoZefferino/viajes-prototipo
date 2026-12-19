---
paths:
  - "src/data/**"
  - "scripts/importador/**"
  - "scripts/dev/altas/**"
  - "docs/ciudades/**"
  - "scripts/paseos/**"
---
# Datos de lugares y ciudades

- **Lo estimado nunca se presenta como confirmado.** Cada lugar generado lleva marcas de procedencia (`src/data/make.js`): `h` horario estimado, `s` sin dato de horario (el plan usa una ventana prudente), `p` precio estimado, `v` tiempo de visita estimado, `m` conviene a la hora de comer. La app arma la frase «…son estimados: confirmalos antes de ir». Una pantalla o un texto nuevo que muestre horario, precio o duración de un lugar con marca tiene que decirlo.
- Fuentes: Wikidata (CC0) y OpenStreetMap (ODbL). Se respeta la atribución.
- `src/data/gen/<ciudad>.js` son filas generadas `[wikidataId, categoría, nombre, wikiTitle, lat, lng, abre, cierra, díasCerrado, visita, precio, descripción, marcas]`: no se editan a mano. Los ajustes van por `scripts/dev/ajustar-ciudad.mjs` (con su motivo) y el alta de ciudades por `scripts/dev/alta-ciudades.mjs`.
- **Paseos a pie generados (desde la v58.21).** `src/data/paseos/<ciudad>.js` y `scripts/paseos/controles/<ciudad>.json` los escribe `scripts/paseos/generar.mjs`: no se editan a mano. Se cambia la definición (`scripts/paseos/definiciones/<ciudad>.mjs`) y se genera de nuevo con lo crudo de la rama `importador-datos` (el recorrido que se publica es siempre el que pidió GitHub). Fuentes: OpenStreetMap, Wikidata y Wikivoyage; **no se usa Komoot, AllTrails ni Wikiloc**. Wikivoyage es referencia, no texto: no se copia ni se traduce; el texto es propio, cada hecho cita su fuente y no lleva precios, horarios, distancias ni duraciones. Ninguna coordenada se escribe a mano. Los minutos de un paseo son una estimación por fórmula. `tests/unit/paseos-datos.test.mjs` vuelve a controlar cada paseo publicado contra su registro, y cada paseo se mira sobre el mapa real (`scripts/paseos/hoja.py`) antes de publicarlo. Un paseo «de siempre» que se revisa con este método (París y Roma en la v58.22) conserva su id y su orden y lo declara con `deSiempre: true`; ese campo no va en un paseo nuevo. **El sistema completo (criterios, límites, integración con el armado, casos conocidos y el procedimiento para sumar ciudades) está en `scripts/paseos/LEEME.md`: se lee antes de tocar paseos.**
- `docs/ciudades/<id>.<huella>.js` los arma `node scripts/build-docs.mjs`; nunca a mano (CI comprueba que salgan idénticos del armado).
- **Los ids publicados no se cambian ni se sacan sin el OK de Franco**: los viajes guardados de la gente apuntan a ellos.
- Un cambio de datos es riesgo normal (nivel 1); una etapa de catálogo o una limpieza masiva, nivel 3: auditoría por lotes con `scripts/dev/auditar-etapa.mjs`; lo revisado y conservado queda en `scripts/importador/revisados.mjs`, con su motivo.
- Al sumar ciudades hay valores fijos en pruebas que dependen del catálogo (`tests/support/catalogo.json`, `t41`, `t43`, `t45`, `t50`, `COUNTRY_RANK`, monedas…). La lista completa está en el documento del Proyecto `claude/estado-actual-y-como-retomar.md` (sección «Dónde está cada cosa», «Qué actualizar en cada etapa»). Conviene correr temprano una pasada de pantalla de diagnóstico para encontrar las expectativas viejas.
