# Subidas en funicular, teleférico y tren de montaña (v58.61)

Qué es: la app no sabe de alturas. Un mirador a 400 m del centro puede estar 350 m más arriba, y el armado lo ponía como «10 minutos a pie».
Desde la v58.61, en las ciudades cargadas:

1. **A un lugar de arriba se llega solo por su subida**: hasta la estación de abajo (a pie o en transporte, como cualquier tramo), la espera,
   el viaje y lo que se camina arriba desde la parada. El tramo se muestra «en funicular Salzbergbahn», con sus partes y «se paga aparte».
2. **Arriba solo se camina** (no hay transporte, taxi ni auto) y los lugares de una misma subida van **juntos, el mismo día y en un solo viaje**.
3. **La subida principal puede ser obligatoria**: su lugar principal entra siempre al armado. Hoy: Hallstatt (después del pueblo), Zermatt,
   Grindelwald y Lauterbrunnen. En Innsbruck y Bergen es una visita más. La persona la puede sacar a mano o excluir antes.
4. **Cumbres, glaciares y casos dudosos**: el armado no los elige nunca. Siguen en el mapa y se pueden sumar a mano.
5. **Minutos, precio y cierres: solo del sitio oficial** del medio, con la fecha en que se leyó. Lo que no se confirmó se estima (y se dice) o
   queda «se paga aparte, confirmalo». Nunca de memoria.

En las ciudades sin subidas cargadas **no cambia nada** (se comprobó: 4.392 días simulados en 244 ciudades dan exactamente lo mismo que la v58.60).

Definido con Franco el 29/12/2026 (documento «Caminatas 6», sección v58.61). **No se usa solo la altura**: cada lugar de arriba se decide a
mano, con su motivo.

## 1. Archivos

| Archivo | Qué es | ¿Se edita a mano? |
|---|---|---|
| `scripts/subidas/definiciones.mjs` | Por ciudad: las subidas (estaciones, lugares de arriba, lo leído en el sitio oficial), `fuera` y `abajo` | **Sí** (lo único) |
| `scripts/subidas/generar.mjs` | Un solo generador para todas las ciudades | No por ciudad |
| `src/data/subidas.js` | Lo que usa la app (generado) | No |
| `scripts/subidas/controles/<ciudad>.md` | Control legible de cada ciudad (generado) | No |
| `scripts/subidas/controles/sospechosos.md` | Lugares descritos como montaña, cima o glaciar en ciudades **sin** subidas: la lista para decidir las próximas | No |
| `src/lib/subidas.js` | La regla: contesta preguntas (¿está arriba?, ¿qué tramo hay entre a y b?, ¿funciona ese día?). No decide nada del día | — |
| `src/lib/subidasvista.js` | Los textos de pantalla (tramo, aviso del día, cierre, ficha, asistente) | — |
| `src/lib/optimizer.js`, `autoplan.js` | **Motor**: usan la regla (ver sección 4) | Solo con el OK de Franco |
| `tests/unit/subidas.test.mjs`, `tests/browser/t79.py` | Pruebas | — |

Generar: `node scripts/subidas/generar.mjs --raw <carpeta con lo crudo de la rama importador-datos>` (`--ver` muestra sin escribir).
Lo crudo se saca así: `git fetch origin importador-datos && git archive FETCH_HEAD raw/transporte | tar -x -C <carpeta>`.

## 2. Reglas de las definiciones (no se aflojan sin el OK de Franco)

- **Ninguna coordenada a mano.** Las estaciones se nombran por su clave de OpenStreetMap (`n…`, `w…`) o por una parada de un recorrido
  (`r…:Nombre`); el generador les pone la ubicación de lo descargado. Una prueba revisa que el archivo no traiga coordenadas.
- **Un lugar va «arriba» solo si se llega por la subida**, y lleva su motivo. La altura sola no alcanza.
- **`fuera`**: cumbres, glaciares y casos dudosos. **`abajo`**: lo que parece de montaña y no lo es (se confirmó que se llega a pie o en
  transporte común). Todo lugar de una ciudad con subidas que el catálogo describe como montaña, cima, glaciar, cueva, mirador, lago… **tiene
  que estar decidido** en `lugares`, `fuera` o `abajo`: si falta uno, el generador no escribe nada y lo lista.
- **`min`** = minutos de viaje desde la estación de abajo, con los cambios, según el sitio oficial (con `fuenteMin`). Sin `min` el generador
  lo estima y lo marca: proporcional a la parada confirmada más cercana por longitud del recorrido; si no hay ninguna, 16 km/h más 2 minutos
  por parada intermedia (`REGLA` en `generar.mjs`). La app lo muestra con «~» y «estimado».
- **`precio`**: `{ texto, fuente }`, con la dirección de la página oficial. Sin precio confirmado, `null`. Puede ir por parada (el precio hasta
  ahí). La app muestra el de la parada más alta del día.
- **`cierres`**: fechas `AAAA-MM-DD`, las dos incluidas, con una nota que se muestra tal cual. Un cierre de una parada alcanza a las de más
  arriba. `semanal`: día de la semana y meses. `hasta`: hasta qué fecha llega lo leído; después la app avisa que no tiene los cierres.
- **`tramo`** (por parada): cómo se dice el trecho desde la parada anterior, para ir de una parada a otra sin bajar («teleférico Mürren–Birg»).

## 3. Lo que se estima (se muestra como estimado)

| Qué | Valor | Dónde |
|---|---|---|
| Espera en la estación, cada vez | 10 min | `ESPERA_MIN`, `src/lib/subidas.js` (las frecuencias reales van de continuo a cada 24 min) |
| Caminata arriba, de la parada al lugar | línea recta × 1,3, a 4,5 km/h con la pendiente de la ciudad | igual que un tramo a pie sin ruta real. Si el sitio oficial da los minutos (`pieMin`), se usan esos |
| Minutos de viaje sin dato oficial | ver sección 2 | `generar.mjs` |

## 4. Cómo lo usa el armado (motor: no se toca sin el OK de Franco)

`optimizer.js`:
- `baseLeg`: si alguna punta está arriba, el tramo lleva `arriba` (los dos en la misma parada: se camina) o `sub` (se va por la subida) y
  `acc` (el tramo de abajo). Dos lugares a metros en el mapa pero en niveles distintos **sí** tienen tramo.
- `modoSubida`: minutos = tramo de abajo (con la regla de siempre) + espera + viaje + lo que se camina arriba. `l.pieKm` es lo que se camina
  dentro del tramo: cuenta en el «A pie» del día, en su máximo y en su aviso de exceso (`caminata.js`, renglón «Traslados a pie»).
- `simulate`: arriba se camina siempre (ni el máximo del día ni una elección guardada lo cambian); si la subida no funciona ese día
  (`ctx.fecha`), la visita queda `closedDay` con `sinSubida` (el motivo); cada vez de más que el día sube por una misma subida cuesta
  `SUBIDA_PEN` (240): así `orderDay` deja lo de arriba seguido. `viajesDeMas` lo informa. Un día sin alojamiento empieza en su primer lugar,
  sin tramo: si ese lugar está arriba, esa subida ya cuenta (bajar y volver a subir es un viaje de más).
- `makeBlocks` y `pegadosOf`: un lugar de arriba no queda «en el camino» de un paseo de abajo ni «pegado» a un lugar de abajo.
- `planDay`: la clave de su memoria suma las subidas cerradas ese día.

`autoplan.js` (punto 10 de su encabezado): los lugares de una subida van el mismo día; el viaje (dos esperas, ida, vuelta y lo que se camina
arriba) se le carga al primero del grupo; un lugar de arriba está cerrado el día en que su subida no funciona; lo de `fuera` no se elige, y
tampoco un lugar de arriba al que hay que caminar desde la parada **más que el máximo a pie por tramo del viajero** (arriba no hay otra forma
de llegar). Lo imprescindible y lo que tiene entrada entran igual. La lista de principales (`principales`) no toma de una misma subida más
lugares de un tipo que el máximo por día de ese tipo: van el mismo día, y el que sobra le sacaba el cupo a otro lugar (con 1 parque por día,
el segundo parque del Gornergrat dejaba afuera a Sunnegga). **Los máximos por día del viajero se respetan siempre**, también en el día de la subida.

`dayfit.js` (no es motor, pero acompaña): el repaso de horarios y el ajuste por caminata no separan el grupo de una subida.

La pantalla (`main.js`) pide el lugar principal de la subida obligatoria como imprescindible y lo cuida como al paseo de un pueblo.

## 5. Casos conocidos (29/12/2026)

- **Alojamiento arriba** (Wengen, Mürren): se trata como si estuviera abajo. Queda para más adelante.
- **Salzwelten (Hallstatt)**: el punto del catálogo es la boletería, al lado de la estación de abajo, pero la visita empieza arriba: va en la subida.
- **5 Fingers (Krippenstein)**: 40 minutos a pie desde la estación (dato oficial). El armado no lo elige solo a quien camina menos que eso por tramo.
- **Bachalpsee (First), Rundemanen (Fløyen), Stellisee y Grünsee (Blauherd)**: quedan a 1–3 km a pie de su parada. Con máximos por tramo bajos
  el armado no los elige; se suman a mano.
- **Mürren** se carga desde Lauterbrunnen por el teleférico a Grütschalp y el tren (BLM); **Birg** es su segunda parada (minutos estimados, sin
  precio confirmado: la tarifa leída venció el 12/12/2026).
- **Casos dudosos, fuera del armado hasta confirmarlos**: Kaiser Franz Josef Förderstollen (Hallstatt) y Riffelalptram (Zermatt).
- **Lo que el sitio no dice** (queda estimado o sin dato): minutos de Krippenstein, Ulriksbanen, Rotenboden y Birg; el año del precio del
  Fløibanen y del precio de verano del Gornergrat; los cierres del tren a Wengen.
- **Contradicciones dentro del sitio oficial**: Gornergrat (la tabla de precios dice CHF 102 hasta la cumbre y 96 hasta Rotenboden; una
  pregunta frecuente del mismo sitio dice 96 para el Gornergrat: se usa la tabla); Sunnegga (4,5 minutos en la página de pasajes y 12 en la
  página técnica: se usa 5 de viaje, más la espera); Matterhorn Express a Schwarzsee (20 minutos con los cambios en una página y 12 en otra:
  se usa 20).
- **Nordkettenbahn (Innsbruck)**: Wikidata la ubica en su estación de abajo; en el catálogo va en la estación Hafelekar, con la coordenada de
  OpenStreetMap (`coord` en `scripts/importador/ciudades.mjs`). Se llama «Nordkettenbahn» (el nombre de Wikidata).
- **Hallstatt, el día del pueblo**: el paseo del pueblo va primero y la subida después (lo cuida la regla de pueblos, v58.60). Si el día está
  tan cargado que así el yacimiento (cierra a las 17) queda fuera de horario, se sube primero (`tests/unit/pueblos.test.mjs`).
- **Elecciones guardadas**: un «a pie», «transporte» o «auto» elegido a mano para un par de lugares antes de la v58.61 no vale en un tramo que
  ahora va por una subida (ahí el modo lo pone la subida; la elección sigue guardada y no rompe nada).
- **Pruebas que cuentan lugares** (`datos.test.mjs`, `catalogo.test.mjs`): el mínimo que se le pide al armado se mide sobre lo que puede elegir
  (sin lo de `fuera`). Grindelwald arma 2 o 3 lugares en 3 días: Franco lo aceptó el 29/12/2026.

## 6. Para sumar una ciudad

1. Tener sus estaciones descargadas (`scripts/transporte/LEEME.md`) y mirar `controles/sospechosos.md`.
2. Leer el **sitio oficial** de cada medio: minutos, precio, cierres con fecha. Anotar la página y la fecha.
3. Escribir su bloque en `definiciones.mjs` (subidas, `fuera`, `abajo`), cada lugar con su motivo.
4. Generar con `--ver`, leer los avisos (lugares lejos de su parada, minutos estimados) y el control de la ciudad; generar.
5. Sumar la ciudad a `CIUDADES` en `tests/unit/subidas.test.mjs` y correr las pruebas.
6. Si la ciudad parece pedir lógica propia, se frena y se consulta a Franco.

Segunda tanda prevista: Garmisch (Zugspitze) e Interlaken (Harder Kulm).
