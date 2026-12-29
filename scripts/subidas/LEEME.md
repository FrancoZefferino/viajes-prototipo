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
  **`aprox: true`**: el sitio no da ese total exacto (da un tope, o los tramos sin los cambios). El `min` se usa igual, pero se guarda y se
  muestra como estimado. Hoy: Nordkette («en menos de 30 minutos») y Mürren (15 de viaje; el cambio en Grütschalp no lo dice).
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
- **De dónde se sale** (`ctx.startPos.de`, Modo Viaje): una posición sola no dice en qué nivel está quien la ocupa. Si `startPos` trae `de`
  (el id del lugar que se acaba de visitar) y ese lugar está arriba, se sale de arriba: el tramo siguiente no baja a la estación para volver
  a subir y esa subida ya cuenta. Lo pone `liveRecalc` (`main.js`) con la última visita hecha; con GPS, solo si la posición está a 300 m o
  menos de la parada de arriba de esa visita o de un lugar de esa parada cuyo punto esté del lado de arriba (`sigueArriba`; el punto de
  Salzwelten es la boletería de abajo y no cuenta). Sin GPS la posición es el lugar mismo (`aqui`) y valen los minutos a pie del sitio
  oficial (5 Fingers: 40). Va en la clave de la memoria de `planDay`.
- **Un paseo que empieza arriba y termina en otro punto** (First → Bachalpsee): el viaje se mide a su comienzo y la vuelta desde su final
  (`extraDe`, `kmDesdeParada`); después del paseo se sigue desde su final (`finalDe`). Una caminata propia entre dos lugares de arriba vale
  como lugar de arriba (su comienzo); un «lugar propio» puesto arriba, no: se trata como de abajo (no hay cómo saber su nivel).
- `makeBlocks` y `pegadosOf`: un lugar de arriba no queda «en el camino» de un paseo de abajo ni «pegado» a un lugar de abajo.
- `planDay`: la clave de su memoria suma las subidas cerradas ese día.

`autoplan.js` (punto 10 de su encabezado): los lugares de una subida van el mismo día; el viaje (dos esperas, ida, vuelta y lo que se camina
arriba) se cuenta **una vez por subida y por día**, con el del lugar al que más cuesta llegar entre los que ese día tiene (`tOf(it, ids)`:
un lugar suma lo que su viaje agrega al de los que ya están; hasta la primera revisión se le cargaba a un lugar fijo del grupo, y un día con
Rothorn sin ese lugar se contaba de menos. Al elegir los principales se parte de lo que los días ya tienen fijo —una entrada, un día que se
completa—, porque ese viaje ya está contado en el día); un lugar de arriba está cerrado el día en que su subida no funciona; lo de `fuera` no se elige, y
tampoco un lugar de arriba al que hay que caminar desde la parada **más que el máximo a pie por tramo del viajero** (arriba no hay otra forma
de llegar). Lo imprescindible y lo que tiene entrada entran igual. La lista de principales (`principales`) no toma de una misma subida más
lugares de un tipo que el máximo por día de ese tipo: van el mismo día, y el que sobra le sacaba el cupo a otro lugar (con 1 parque por día,
el segundo parque del Gornergrat dejaba afuera a Sunnegga). **Los máximos por día del viajero se respetan siempre**, también en el día de la subida.

`dayfit.js` (no es motor, pero acompaña): el repaso de horarios y el ajuste por caminata no separan el grupo de una subida.

La pantalla (`main.js`) pide el lugar principal de la subida obligatoria como imprescindible y lo cuida como al paseo de un pueblo. Además:
- **Armado parcial** (`subidasEnOtrosDias`): si un día que no se arma ya tiene un lugar de una subida (o hay una entrada para ese día), los
  demás lugares de esa subida no se le pasan al armado (van como excluidos solo en esa corrida; no se guardan) y el asistente no dice que
  «va siempre». Lo imprescindible y lo que tiene entrada entran igual. El armado solo no lo puede ver: de los días que no arma no recibe nada.
  Solo cuentan los días del viaje: un lugar que quedó fuera al acortar el viaje no «usa» ninguna subida (tampoco para `separaSubida`).
- **El aviso del día** (`subidasDelDia`, `avisoSubida`): dice a qué hora se **toma** la subida y a qué hora se **toma** la última bajada según
  el plan (la bajada ya cuenta lo que se camina hasta la parada, la espera y las pausas), y pide confirmarlo.
- **«Próxima parada» del Modo Viaje**: si cambia el nivel respecto de donde está la persona, dice por dónde se va («Se sube en funicular
  Salzbergbahn.»; de una subida a otra, «Se baja en… y se sube en…») y no da minutos a pie en línea recta (`notaDeProxima`, que usa
  `notaDeTramo`). «Donde está» es lo mismo que para el recálculo del día: la última visita hecha (de una caminata, donde termina) y, con
  GPS, arriba solo si `sigueArriba` lo confirma.
- **«Terminás temprano»** (`earlyCands`): no ofrece lo de `fuera`, ni un lugar cuya subida no funciona ese día, ni un lugar de arriba si el
  día no tiene ya otro en su misma parada (una sugerencia no suma una subida ni parte la de otro día). Se suma a mano.
- **Reprogramar** (`keptDayMoves`) no propone partir el grupo de una subida; **comprar una entrada** no deja elegir el día en que la subida
  no funciona («(no se puede subir)»).
- **«Solo visitas gratuitas»**: la subida obligatoria es un imprescindible, así que va igual; la nota de esa opción lo dice (`notaGratis`). El
  pasaje **no entra en el gasto del día ni en su máximo**: el precio es un texto (a veces un rango, a veces no está) y se muestra aparte.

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

### Lo que la app no sabe de una subida (límites, para decidir con Franco)

- **El horario y la última bajada.** No se cargan: Franco autorizó del sitio oficial solo precio, minutos y cierres por fecha (29/12/2026).
  El armado no sabe a qué hora deja de funcionar una subida, ni que en invierno cierran antes: un lugar de arriba que «abre» todo el día
  (First, 5 Fingers, Sunnegga) puede quedar tarde. Lo que hace la app: el aviso del día dice a qué hora se toma la subida y a qué hora la
  última bajada según el plan, y pide confirmarlo.
  **Medición del 29/12/2026** (aproximada: el armado trabaja contra el reloj; rehecha después de la segunda revisión, que encontró mal la
  primera): 288 armados en las 6 ciudades, con los tres ritmos, 1 y 3 días, con y sin paseos, en febrero, junio, agosto y diciembre de 2027;
  273 días con subida. Hora de **tomar la última bajada**:

  | Ritmo | Días | La más tarde | Después de las 17:00 | Después de las 18:00 |
  |---|---|---|---|---|
  | tranquilo | 86 | 14:44 | 0 | 0 |
  | normal | 90 | 16:39 | 0 | 0 |
  | intenso | 97 | 20:14 | 15 | 7 |

  Con ritmo intenso quedaron tarde: Bergen · Fløibanen (4 de 16 días, hasta las 20:14), Zermatt · Sunnegga (3 de 21, hasta las 18:11) y
  Hallstatt (8 de 48, hasta las 17:02). Los números son iguales en diciembre que en agosto: el armado no distingue el invierno. El revisor
  vio además Ulriken (Bergen) hasta las 19:50 con otra combinación. Cargar la hora de la última bajada (por temporada) sería un dato
  nuevo y que el armado la respete es motor: las dos cosas necesitan el OK de Franco.
- **El armado mide el desvío en kilómetros en línea recta, también hacia arriba.** Para decidir si un lugar «vale el desvío» o con qué día
  va, el armado cuenta km de recorrido (`PLACE_KM`, `FILL_KM`, `DROP_KM` en `autoplan.js`), no minutos de subida: una cima a 20 minutos de
  teleférico le cuesta como 4 o 5 km a pie. Por eso no junta una cima sola con el pueblo: va sola en un día, o no entra. Medido el
  29/12/2026 con la prueba de las 250 ciudades (`t41`, 4 días de marzo, sin alojamiento; igual en 6 armados de 6): **Zermatt** arma los
  lagos de Sunnegga–Rothorn (4 visitas), el Gornergrat (4), un día con solo la capilla y otro con solo el Schwarzsee; con alojamiento
  cargado el Schwarzsee no entra (tampoco entraba en la v58.60). **Grindelwald** arma 2 visitas en 1 día y deja 3 libres (lo que Franco
  aceptó al sacar las cumbres del armado). Es el mismo caso que Zell am See (Schmittenhöhe), anotado en `t41` desde la v58.11.
  **Decisión de Franco (29/12/2026): «1a ahora y b en siguiente versión».** Las dos ciudades quedan anotadas en `t41` como casos conocidos
  (`POCOS_POR_SUBIDAS`: un piso de lugares en vez del 80 % y de las 2 visitas por día), y que el armado mida el desvío de un lugar de arriba
  por su subida se hace en la versión siguiente (es motor; ver la sección 7).
- **Innsbruck: el armado casi nunca elige la Nordkette.** Es «una visita más» (decisión de Franco), y en el orden de la ciudad quedó en el
  puesto 31 de 33 (el orden sale de la fama en Wikipedia y la Nordkettenbahn tiene pocas páginas). En 6 armados de prueba no entró ninguna
  vez. Se suma a mano. Hacerla obligatoria o subirla de puesto es decisión de Franco.
- **«A pie» cuando se llega a la estación de abajo en transporte:** el total del día no suma lo que se camina hasta esa parada de transporte
  (sí suma lo de arriba y, si se va a pie, el camino a la estación). Son unos cientos de metros de menos en ese caso.
- **Modo Viaje con GPS:** quien no está a 300 m o menos de la parada de arriba de su última visita (ni de un lugar de esa parada) se toma
  como «abajo»: a mitad de camino entre First y el Bachalpsee, por ejemplo. Una subida con sus dos estaciones a menos de 300 m en el mapa no
  se podría resolver así (hoy la más corta tiene 466 m). Un «lugar propio» puesto arriba se trata como de abajo.

## 6. Para sumar una ciudad

1. Tener sus estaciones descargadas (`scripts/transporte/LEEME.md`) y mirar `controles/sospechosos.md`.
2. Leer el **sitio oficial** de cada medio: minutos, precio, cierres con fecha. Anotar la página y la fecha.
3. Escribir su bloque en `definiciones.mjs` (subidas, `fuera`, `abajo`), cada lugar con su motivo.
4. Generar con `--ver`, leer los avisos (lugares lejos de su parada, minutos estimados) y el control de la ciudad; generar.
5. Sumar la ciudad a `CIUDADES` en `tests/unit/subidas.test.mjs` y correr las pruebas.
6. Si la ciudad parece pedir lógica propia, se frena y se consulta a Franco.

Segunda tanda prevista: Garmisch (Zugspitze) e Interlaken (Harder Kulm).

## 7. Lo que sigue y lo que hay que preguntarle a Franco (anotado el 29/12/2026 a pedido suyo)

**Decidido para la versión siguiente** («1a ahora y b en siguiente versión»):
- Que el armado mida el desvío de un lugar de arriba por su subida, no en km en línea recta (motor). Al hacerlo, sacar a Zermatt de
  `POCOS_POR_SUBIDAS` (`tests/browser/t41.py`) si ya no hace falta, y mirar de nuevo el Schwarzsee con alojamiento y la Nordkette.

**Chico, del motor, para la misma versión** (tercera revisión del 29/12/2026; no se tocó el motor después de la última revisión):
- La clave de la memoria de `planDay` (`optimizer.js`) no incluye `aqui`. Solo importaría si el GPS coincide con el lugar en 4 decimales y
  ese lugar tiene minutos a pie oficiales (5 Fingers): los minutos se calculan bien igual; a lo sumo se reusa el orden del día.
- Las dos cuentas de minutos del reparto en días de más (`autoplan.js`, las que reciben lo que los días ya tienen fijo) no tienen una
  prueba propia: el revisor las deshizo en una copia y `subidas.test.mjs` no lo notó. Leídas, están bien.

**Para preguntarle** (quedaron sin respuesta al publicar la v58.61; hasta entonces sigue lo que está):
1. **Última bajada.** ¿Se carga del sitio oficial la hora de la última bajada, por temporada (dato nuevo), y el armado la respeta (motor)?
   Hoy la app solo avisa a qué hora se toma la subida y la bajada. Con ritmo intenso la bajada queda después de las 17:00 en 15 de 97
   días de prueba, y el armado no distingue el invierno (medición de la sección 5).
2. **Innsbruck.** ¿La Nordkette sigue como «una visita más» (hoy casi nunca se elige: puesto 31 de 33) o pasa a obligatoria como en Hallstatt?
3. **Gasto.** El pasaje de la subida obligatoria no cuenta en el máximo de gasto por día ni en «solo visitas gratuitas» (el asistente lo
   avisa). ¿Alcanza así o tiene que contar?
4. **Bergen.** El tranvía Bybanen figura como «Metro» (`scripts/transporte/LEEME.md`).
5. **Paseo de pueblo primero** (pendiente de la v58.60, solo medido): en 65 de 696 días de prueba el paseo entraba antes de una entrada
   con hora y no fue primero. Ajustarlo cambiaría más o menos 1 de cada 8 días con entrada.
6. **Segunda tanda:** Garmisch (Zugspitze) e Interlaken (Harder Kulm).
