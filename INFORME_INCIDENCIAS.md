# Easy Tripsy — Informe final de las 34 incidencias (v46)

Auditorías: v39 (incidencias 01–27) y segunda auditoría de la v40 (28–34). Se publicó una versión por bloque, cada una con pruebas que **fallaban antes** de corregir (método rojo → verde) y la regresión completa al terminar.

**Cómo leer «Prueba anterior»:** resultado de correr la prueba nueva contra la versión publicada justo antes (o, si el módulo no existía, «no existía»). **«Regresión»**: pruebas viejas que siguen en verde después.

| Versión | Bloque | Commit |
|---|---|---|
| v40 | Datos y privacidad | d04aab2 |
| v41 | Almacenamiento transaccional | d5d1b51 |
| v42 | Presupuesto | 468a523 |
| v43 | Planificación | 4f56ce1 |
| v44 | Modo Viaje | 22b0f94 |
| v45 | Sin conexión | b761ed7 |
| v46 | Exportaciones y copias | ec9406b |

## Tabla por incidencia

| N.º | Confirmación | Causa | Solución | Archivos y funciones | Prueba anterior | Prueba posterior | Regresión | Estado | Commit |
|---|---|---|---|---|---|---|---|---|---|
| 01 Adjuntos al duplicar / quitar | Reproducida (prueba) | Los archivos se borraban por entrada, sin mirar si otra entrada o viaje los usaba | Se borra solo el archivo que nadie usa, nunca uno recién subido ni si algún viaje no se puede leer; en v41 la limpieza mira lo guardado | `main.js gcFiles`, `lib/attach.js`, `state.js duplicateTrip` | storage.test sobre v39: 17 fallas | storage 25/0, storage2 408/0, t27 33/0 | t14–t31 en verde | Corregida | d04aab2, d5d1b51 |
| 02 Pérdida si falla la escritura | Reproducida (corte de almacenamiento) | Se borraba o sobrescribía antes de confirmar; el deshacer también podía fallar | Guardado en 3 tiempos (copias seguras → una sola escritura de registro → limpieza), recuperación al abrir, todo o nada | `state.js save/begin/commit/tx/removeTrip/openTrip/loadReg` | storage2 sobre v40: 17 fallas | storage2 408/0 (corta en cada escritura, cierra y reabre) + t27 | Completa | Corregida | d04aab2, d5d1b51 |
| 03 Entradas en visitas por fuera | Reproducida (€25×2 = €50) | El presupuesto sumaba entrada aunque la visita fuera solo exterior | Las visitas «por fuera» no suman ni piden entrada | `lib/budget.js lines/summarize` | budget.test sobre v40: no corre (faltaba `upgradeTickets`) | budget 29/0 | Completa | Corregida | 468a523 |
| 04 Gastos cambian de día | Reproducida (4 ene → 5 ene) | El día se calculaba por posición dentro de los tramos | Cada gasto guarda su día; si desaparece queda «fuera del itinerario» | `budget.js expenseDay/upgradeBudget` | budget.test sobre v40: no corre (faltaba `upgradeTickets`) | budget 29/0 | Completa | Corregida | 468a523 |
| 05 / 30 Gastos perdidos (300 → 5.000) | Reproducida (301 gastos) | Tope silencioso que recortaba | El tope solo frena agregar; lo existente o importado nunca se recorta y se avisa antes | `state.js BUDGET_MAX`, `budget.js` | budget.test sobre v40: no corre (faltaba `upgradeTickets`) | budget 29/0 | Completa | Corregida | d04aab2, 468a523 |
| 06 Costo histórico vs. cotización actual | Reproducida | Se convertía todo con la cotización de hoy | Lo pagado conserva la cotización del día del pago; lo viejo se rotula «equivalente de hoy» | `budget.js fx/convert`, `state.js cleanFx` | budget.test sobre v40: no corre (faltaba `upgradeTickets`) | budget 29/0 | Completa | Corregida | 468a523 |
| 07 Tope diario con precios de referencia | Reproducida (€95 vs €20) | El armado usaba el precio de referencia, no lo pagado | Usa el importe real pagado; sin tope el armado da lo mismo que antes | `lib/autoplan.js`, `budget.js` | plan.test sobre v40: no corre (faltaba `cleanLimits`) | plan 12/0, budget 29/0 | Completa | Corregida | 468a523 |
| 08 Inicio recomienda entradas de más | Reproducida | No distinguía visitas por fuera ni fecha | Solo recomienda entradas que hacen falta en esa fecha | `budget.js placesNeedingTicket`, `main.js` | budget.test sobre v40: no corre | budget 29/0 | Completa | Corregida | 468a523 |
| 09 Gratis vs. desconocido | Reproducida | Ambos se guardaban como 0 | 0 = gratis; sin importe = «no se sabe» (se estima); lo viejo pasa a «no se sabe» | `state.js upgradeTickets`, `budget.js` | budget.test sobre v40: no corre (faltaba `upgradeTickets`) | budget 29/0 | Completa | Corregida | 468a523 |
| 10 Importes redondeados | Reproducida | Se mostraban sin decimales | Se muestran exactos | `budget.js fmtExact` | budget.test sobre v40: no corre (faltaba `upgradeTickets`) | budget 29/0 | Completa | Corregida | 468a523 |
| 11 Zona horaria | Reproducida (10:00 Montevideo, reserva 15:00 París) | Se usaba la hora del teléfono | Hora y «hoy» se miden en la zona de la ciudad; traslados válidos si llegan después de salir | `lib/tz.js`, `live.js nowIn/upcoming` | live.test: no existía `tz.js` | live 42/0 | Completa | Corregida (límite: «Mis viajes» sigue usando la fecha del teléfono) | 22b0f94 |
| 12 Sugerencias sin respetar límites | Reproducida | Evaluaba cada sugerencia aislada | Arma el día completo antes de proponer; lo que pasa un límite va aparte con «Agregar igual» | `main.js suggestFor`, `autoplan.js` | plan.test sobre v40: no corre (faltaba `cleanLimits`) | plan 12/0 | Completa | Corregida | 4f56ce1 |
| 13 Enlace con datos privados | Reproducida | El enlace incluía notas, precios y lugares no usados | Solo viaja lo del itinerario; propios sin nota ni precio; alojamiento solo si se elige | `lib/share.js publicCore/cleanTripCore` | share.test sobre v39: no existía | share 23/0 | Completa | Corregida | d04aab2 |
| 14 Copia no conserva todo | Reproducida | `restoreTrip` descartaba horarios, automáticas, fuera de fechas y progreso | Se restaura todo lo que la app guarda; lo que no sirve se cuenta; v46: ida y vuelta completa comparada por tipo | `lib/backup.js restoreTrip/verifyBackup` | storage/share.test sobre v39: fallan | backup2 66/0 (ida y vuelta de 17 tipos de datos) | Completa | Corregida (la simulación del Modo Viaje no se guarda, a propósito) | d04aab2, ec9406b |
| 15 Límites silenciosos | Reproducida (31 viajes) | Tope de 30 viajes y límites internos distintos | Hasta 500 viajes y 40 MB reales; se verifica antes de entregar qué volvería | `share.js parseBackup/LIM`, `backup.js planBackup` | backup2 sobre v45: no existía planner | backup2 66/0, t31 | Completa | Corregida | d04aab2, ec9406b |
| 16 Restauración con éxito falso | Reproducida | Se avisaba antes de confirmar el registro | Se informa lo realmente guardado | `main.js applyBackup`, `state.js importTrip` | storage.test sobre v39: 17 fallas | storage 25/0, storage2 408/0 | Completa | Corregida | d04aab2, d5d1b51 |
| 17 No exportar tras restaurar | Reproducida (instalación nueva) | El viaje de ejemplo ocupaba el lugar y se abría uno vacío | Se abre el primer viaje restaurado; el ejemplo no cuenta como real | `main.js applyBackup`, `state.js isRealTrip/realTrips` | storage.test sobre v39: 17 fallas | storage 25/0, t27 | Completa | Corregida | d04aab2 |
| 18 / 31 Simulación pisa lo real | Reproducida | La simulación escribía sobre el estado real | La simulación tiene estado propio; al terminar no pisa lo hecho en el medio; se cierra sola a las 12 h | `live.js realView/stopSim`, `main.js` | live.test sobre v40: no existía | live 42/0 | Completa | Corregida | d04aab2, 22b0f94 |
| 19 Mover visita con entrada | Reproducida | «Finalizar día» movía todo | Solo se mueven visitas sin entrada de ese día; las demás avisan | `main.js` (finalizar día) | plan.test sobre v40: no corre (faltaba `cleanLimits`) | plan 12/0 | Completa | Corregida | 4f56ce1 |
| 20 «Hasta las…» se pierde | Reproducida | Se guardaba por posición y se recalculaba sin él | Se guarda por tramo y día (`limits`), vale al recargar/recalcular y va en la copia | `state.js cleanLimits`, `autoplan.js` | plan.test sobre v40: no corre (faltaba `cleanLimits`) | plan 12/0 | Completa | Corregida | 4f56ce1 |
| 21 «Lista» sin verificar | Reproducida (SW nunca se registraba si fallaba el CDN) | initMap lanzaba antes de `initOffline`; «Lista» solo miraba si había caché | Mapa vendido en `vendor/`, mapa que puede fallar sin trabar; «Lista» exige SW activo, misma versión y 21 archivos + marca | `public/sw.js`, `lib/offline.js offlineInfo`, `map.js initMap` | sw.test sobre v44: 24 fallas; t30: 21 | sw 54/0, t30 52/0, t25 | Completa | Corregida | b761ed7 |
| 22 Errores HTTP sin copia | Reproducida | Respondía el error aunque hubiera copia | 5xx/408/429 usan lo guardado; 404/401/403 pasan; los errores nunca se guardan | `sw.js fetch` | sw.test contra el sw de v44: fallas | sw 54/0, t25 | Completa | Corregida | b761ed7 |
| 23 Reset afecta otros sitios | Confirmada (lectura + prueba de dos rutas) | Nombres de caché iguales para todo el origen | Cachés `et:<ruta>:…`, reset solo toca los propios; se migran los viejos | `sw.js`, `offline.js myReg/cachePrefix` | sw.test contra el sw de v44: fallas | sw 54/0, t30 | Completa | Corregida | b761ed7 |
| 24 Actualización mezclada | Reproducida | Se cacheaban archivos de a uno sin verificar el conjunto | Todo o nada: se arma la caché nueva completa con marca final; si falla se descarta | `sw.js install/activate`, `offline.js refreshOffline` | sw.test contra el sw de v44: fallas | sw 54/0, t25, t30 | Completa | Corregida | b761ed7 |
| 25 Enlace sin lo mostrado | Reproducida (v46: t31 falla sobre v45) | El enlace llevaba solo inicio y nombre | Lleva hora de fin, «por fuera», traslados y alojamiento (si se eligió); texto de privacidad corregido (ver nota) | `share.js toPayload/decodeLink`, `main.js renderShared/openShare` | t31 sobre v45: 4 fallas | link2 16/0, t31 32/0 | Completa | Corregida | ec9406b |
| 26 Enlace que el receptor rechaza | Reproducida (13 tramos) | No se probaba el enlace antes de mostrarlo | `makeLink` lo abre como el receptor y compara; si se recortaría o es largo, no se entrega y ofrece PDF/texto | `share.js makeLink`, `main.js shareLink` | t31 sobre v45: falla | link2 16/0, t31 | Completa | Corregida | ec9406b |
| 27 PDF y confirmaciones | Reproducida («→» salía «?», «listo» al cancelar) | Mapa de caracteres incompleto y avisos sin mirar el resultado | Mapa cp1252 completo, símbolos a ASCII, aviso de lo simplificado/perdido; «listo» solo si se entregó; README corregido | `pdf.js mapChar/toBytes`, `main.js deliverFiles/sharePdf` | pdf.test: 22 fallas; t31 sobre v45 | pdf 32/0, t31 | Completa | Corregida (límite: sin alfabetos no latinos ni emojis; se avisa) | ec9406b |
| 28 Pérdida de un viaje por fallo parcial | Reproducida (aislada) | Borrar el abierto sobrescribía antes de confirmar | Eliminar es todo o nada con copia previa; recuperación al abrir | `state.js removeTrip/resetState/rollback` | storage2 sobre v40: 17 fallas | storage2 408/0 | Completa | Corregida | d5d1b51 |
| 29 Confirmaciones falsas | Reproducida | Se avisaba antes de comprobar la escritura | Gastos, entradas, archivos y demás son una operación: si falla se deshace y el aviso lo dice; cartel «cambios sin guardar» | `state.js tx/commit/isUnsaved`, `main.js` | storage2 sobre v40: 17 fallas | storage2 408/0, t27 | Completa | Corregida | d5d1b51 |
| 33 Limpieza borra documentos válidos | Reproducida | Se limpiaba con una lista de referencias que podía estar vieja | Solo se borra lo que ningún viaje guardado usa; si algo no se lee o hay cambios sin guardar, no se borra nada | `main.js gcFiles`, `attach.js` | storage2 sobre v40: 17 fallas | storage2 408/0, t27 | Completa | Corregida | d5d1b51 |
| 32 Copia pierde el Modo Viaje | Reproducida | Se descartaban horarios recalculados y su motivo | La copia conserva el recálculo y su motivo; prueba de ida y vuelta | `backup.js cleanLive`, `live.js` | live.test sobre v40: no corre (faltaba `tz.js`) | live 42/0, backup2 66/0 | Completa | Corregida | 22b0f94 |
| 34 Exporta copia que no acepta | Reproducida (501 viajes; bytes ≠ letras) | Guardar medía letras y restaurar bytes; topes distintos | Un solo juego de límites, bytes reales UTF-8; si no entra se divide en partes «N de M» con verificación previa; viajes elegibles | `share.js backupFits/parseBackup`, `backup.js planBackup/verifyBackup`, `main.js saveBackup/pickBackup` | backup2 sobre v45: no existía; t31 sobre v45: 5 fallas | backup2 66/0, t31 32/0 | Completa | Corregida | ec9406b |

(En 28–34 el orden de la tabla sigue el de la segunda auditoría salvo 32, agrupada con el Modo Viaje.)

## Pruebas ejecutadas

- **Unitarias (Node):** storage 25, share 23, storage2 408, budget 29, plan 12, live 42, sw 54, **backup2 66**, **pdf 32**, **link2 16** — todas con 0 fallas.
- **Navegador (Chrome real, Playwright):** t31 32/0, t30 52/0, t25 49/0, t29 11/0, t28 27/0, t26 18/0, t27 33/0, t24 301/0, t22 148/0, t23 26/0, t21 285/0, t20 114/0, t19 168/0, t18 102/0, t17 22/0, t16 108/0, t14 66/0 (0 fallas, 0 Traceback; t25 y t24 se repitieron tras corregir un servidor de prueba viejo y un texto).
- **Pruebas que fallan sobre la versión anterior (rojo verificado):** backup2/pdf/link2 y t31 contra la v45; sw.test/t30 contra la v44; storage/storage2 contra v39/v40.

## No ejecutado / límites

- **No se probó en un iPhone físico.** Todo se verificó en Chrome (emulación móvil) y con pruebas de corte de almacenamiento simuladas.
- El PDF solo dibuja letras de la fuente estándar: griego, cirílico, chino y emojis salen como «?» y la app lo avisa. Ampliarlo exige incorporar una fuente con esos alfabetos.
- «Mis viajes» (estado de cada viaje) sigue usando la fecha del teléfono, no la de la ciudad.
- La simulación del Modo Viaje no se incluye en las copias (a propósito).
- Los archivos adjuntos de las entradas no van en la copia (se avisa en pantalla).
- Idiomas (EN/FR/DE/IT) siguen en pausa. No se tocó el diseño visual ni el motor de planificación más allá de lo autorizado (07, 12, 20).

## Riesgos

- Guardar 500+ viajes divide la copia en partes: si falta una parte, se restaura el resto y la app avisa cuántas faltan.
- Al abrir un enlace compartido, «Guardar en mis viajes» vuelve a acomodar los horarios con las preferencias de quien recibe (las visitas con hora fija y «por fuera» se mantienen).
- Cambio de texto de privacidad (25): antes decía «nunca se comparten tus entradas, reservas…»; ahora dice que el PDF, el texto y el enlace muestran la hora de tus entradas y tus traslados, pero nunca códigos, importes, notas ni archivos.

## Build y versión

`bash build` → «Sin conexión: v46, 21 archivos propios y 0 de afuera». Versión 46 (`src/version.js`, `package.json` 0.46.0, `?v=46`).
