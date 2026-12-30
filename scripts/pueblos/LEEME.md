# Pueblos (v58.60)

Qué es: en un pueblo chico lo que se va a ver **es el pueblo**. Antes el armado podía mandarte primero al yacimiento de las afueras y no hacerte
recorrer el casco (pasó en Hallstatt). Desde la v58.60, en los pueblos de la lista:

1. **El paseo principal del pueblo entra siempre** al armado, aunque «Paseos a pie» esté apagado.
2. **Va en el primer día en el que entra**, y ese día **arranca por el paseo**: lo que queda fuera del pueblo (la subida, la mina, el mirador de
   arriba) va después.
3. Después la persona lo puede **sacar a mano**, como cualquier visita. También lo puede dejar afuera de entrada con «Lugares a excluir».
4. Si sobran días, quedan **libres** (como en cualquier ciudad).

En las ciudades que no son pueblos **no cambia nada** (ni el armado ni el orden del día ni lo que recibe el planificador).

Definido con Franco el 28/12/2026. Las subidas (funiculares, teleféricos) llegaron en la v58.61 y no están acá: ver `scripts/subidas/LEEME.md`.
En Hallstatt la subida es obligatoria y va después del pueblo (el paseo va primero por esta regla).

## 1. La regla

Una ciudad es un pueblo si cumple **las tres** (`regla.mjs`, `REGLA`):

| Condición | Valor | Cómo se mide |
|---|---|---|
| Habitantes | 20.000 o menos | Wikidata, propiedad P1082 (`poblacion.json`) |
| Núcleo | 1,5 km o menos | El grupo más grande de monumentos, museos y parques encadenados a 400 m o menos; su extensión es la distancia entre los dos más alejados |
| Paseo principal | pasa por 4 lugares o más | Un paseo «pasa por» un lugar si queda a 150 m o menos de su recorrido (`traza`, o `path` si no hay) |

**Paseo principal** = el paseo a pie de la ciudad que pasa por más lugares. Si empatan: el que pasa por más a 100 m, después a 50 m, después el
más corto, después por id. Tiendas, restaurantes y excursiones no cuentan como «lugares».

**Sin el dato de habitantes una ciudad no entra**: lo que no se sabe no se presenta como confirmado.

Lo que **no sale de la regla** se escribe a mano en `ajustes.mjs`, con su motivo y quién lo decidió:

- `ADENTRO`: pueblos aunque pasen los 20.000 habitantes. Tienen que cumplir igual las otras dos condiciones (si dejan de cumplirlas,
  `generar.mjs` frena con un error).
- `AFUERA`: cumplen la regla pero no son pueblos para Belanco.

No se suma ni se saca una ciudad de `ajustes.mjs`, ni se cambia un número de `REGLA`, sin el OK de Franco.

## 2. Archivos

```
poblacion.json (Wikidata)  ┐
ajustes.mjs (a mano)       ├─> generar.mjs ──> src/data/pueblos.js  { ciudad: id de su paseo principal }
regla.mjs + el catálogo    ┘                         │
                                             src/lib/pueblos.js  (paseoDePueblo, esPueblo, CERCA_PUEBLO_KM)
                                                     │
                 ┌───────────────────────────────────┼────────────────────────────────┐
        src/main.js (asistente)            src/lib/autoplan.js (paseoFijo)   src/lib/optimizer.js (orderDay)
```

| Archivo | Qué hace |
|---|---|
| `regla.mjs` | **La regla**, en funciones puras: `REGLA`, `nucleoDe`, `lugaresCerca`, `paseoPrincipal`, `esPueblo`, `medir`. Sin red. |
| `poblacion.json` | Habitantes por ciudad: `{ q (elemento de Wikidata), hab, fecha }`. Lo escribe `habitantes.mjs`. |
| `habitantes.mjs` | Lo único que usa internet: baja los habitantes de una ciudad desde Wikidata y los escribe en `poblacion.json`. |
| `ajustes.mjs` | `ADENTRO` y `AFUERA`: lo decidido a mano, con motivo. |
| `generar.mjs` | Mide todas las ciudades listas, aplica la regla y los ajustes, y escribe `src/data/pueblos.js`. Con `--ver` solo muestra el informe. |
| `src/data/pueblos.js` | **Generado, no se edita a mano.** Va a la app. |
| `src/lib/pueblos.js` | Lo que usa la app: `paseoDePueblo(ciudad)` (id o `null`), `esPueblo(ciudad)`, `CERCA_PUEBLO_KM` (0,15). |

## 3. Cómo lo usa la app

### 3.1 El asistente (`src/main.js`)
- Paso 3: debajo de «Paseos a pie» aparece el aviso `#wzpueblo` («En Hallstatt, el paseo por el pueblo va siempre…») si el viaje tiene algún pueblo.
- Al armar, por cada ciudad: `fijo = paseoDePueblo(ciudad)`. Ese paseo **no** queda en la lista de paseos que se dejan fuera de la búsqueda
  (`paseosFueraDelArmado`) y se le pasa al armado como `paseoFijo`. En una ciudad que no es un pueblo `fijo` es `null` y lo que recibe el
  armado es idéntico a antes (lo cuida `tests/browser/t67.py`).
- Después del armado el paseo se cuida **como un imprescindible**: no lo saca el recorte del día de cambio de ciudad, ni el repaso final de
  horarios (`repairDays`), ni el ajuste por caminata. Lo pueden pasar de día si hace falta; no lo sacan ni lo cambian por otro.

### 3.2 El armado (`src/lib/autoplan.js`, opción `paseoFijo`) — **es motor**
- El paseo queda **fijo en el primer día a armar en el que entra**, igual que una entrada con fecha: que el paseo no esté cerrado ese día, y que
  lo que el día ya tiene tomado (entradas, lugares que la persona mantuvo, arrancar tarde) más el paseo no pase la jornada.
- Por ir por el mismo camino que las entradas, hereda todo lo que ya las trata: no se mueve de día, su día no queda libre ni cambia de lugar al
  ordenar por cansancio (v58.59), y los lugares del pueblo se juntan solos ese día porque «comparten camino» con el paseo.
- **No entra** si la persona lo excluyó o ya lo tiene en un día que no se arma (`exclude`). Si ningún día tiene lugar, **no se fuerza** y sale
  un aviso («El paseo «…» no entró: ningún día tiene tiempo libre para hacerlo. Podés sumarlo a mano.»).
- Un id que no existe, que no es un paseo o que es una caminata propia se ignora.

### 3.3 El orden del día (`src/lib/optimizer.js`, `orderDay`) — **es motor**
- Si la ciudad es un pueblo y el día tiene su paseo, se buscan los órdenes que **arrancan por el paseo**: antes de su primer tramo solo puede
  haber lugares del paseo (a 150 m o menos de su recorrido). Si en ninguno de los dos sentidos del paseo se puede, alcanza con que el bloque del
  paseo vaya primero.
- **No es a cualquier costo.** Se compara con el orden libre (el de siempre) y queda el mejor orden que arranca por el paseo **sin empeorar
  nada del horario**: a ninguna hora fija (una entrada) se llega más tarde, ninguna visita termina más minutos después del cierre de su lugar,
  el día no pasa más de la hora máxima elegida ni de la del traslado (ni de la hora de terminar de un día cortado), y no termina más de 45
  minutos después (`PUEBLO_MAX_MIN`). Se mira **lugar por lugar y en minutos**, no la cantidad de problemas (`fueraDeHora`, `empeoraElDia`).
  Si ningún orden que arranca por el paseo cumple, queda el orden libre.
- La primera versión contaba problemas sin mirar cuáles: cambiaba «un museo cierra 10 minutos antes» por «llegás tarde a tu entrada». Lo
  encontró la revisión independiente del 28/12/2026 (en 99 de 856 días con una hora fija). No volver a comparar por cantidad.
- **El orden libre es siempre el de la búsqueda de siempre, sin cambiarle nada**: es la vara. Con 7 bloques el motor solo llega a probar los
  dos sentidos del primer paseo de la lista (`MAX_SIMS`); si ese no es el del pueblo, el otro sentido del paseo del pueblo se prueba aparte,
  solo en los órdenes que arrancan por él, y no compite por ser el orden libre. (Segunda ronda de la revisión: al poner primero el paseo del
  pueblo en esa lista, el orden libre salía de otra búsqueda y en un pueblo con dos paseos el día podía quedar peor que antes.)
- **El día que se cambia de ciudad** (`ctx.sigue`, lo marca `makeCtx`: a esta jornada le sigue, el mismo día, la de otra ciudad) el margen de 45
  minutos es 0: la jornada de la segunda ciudad empieza cuando termina la del pueblo (`evalDay`, `src/lib/dayfit.js`) y cada minuto de más
  correría sus entradas y sus cierres. `sigue` va en la clave de la memoria de `planDay`.
- Lo que la regla **no** mira (entra en el margen de 45 minutos, medido por la revisión sobre 1.607 días que cambian): en 260 hay 1 o 2 tramos
  más en transporte, en 169 se camina algo más (mediana 0,3 km) y en 22 el día termina más tarde después de las 22 h. Tampoco mira el horario
  de comida de un restaurante: hoy ningún pueblo tiene restaurantes cargados; **si se cargan, sumar el horario de comida a `empeoraElDia`**.
- Consecuencia conocida: con una entrada a media mañana, el paseo puede no ir primero. Los lugares pegados al paseo van en su mismo bloque
  (antes o después de él), y si ese bloque entero no entra antes de la entrada, queda el orden libre aunque el paseo solo sí entrara.
- No corre en el Modo Viaje cuando se recalcula desde donde estás (`ctx.startPos`), ni si el día no tiene el paseo (la persona lo sacó).
- `ctx.sinPueblo` apaga la regla: lo usan las pruebas para comparar con el orden libre. La pantalla no lo pasa.

## 4. Casos conocidos

- **Sarandë (22.613, 2023) y Akureyri (20.050, 2025)** pasan los 20.000. Están en `ADENTRO`: estaban en la lista que aprobó Franco con la
  población «a verificar» y, avisado, las dejó. **Aceptadas por Franco el 28/12/2026**, como excepción.
- **Asís, Kutná Hora y Sighișoara** pasan los 20.000 (el municipio); Franco las aceptó como excepción el 28/12/2026.
- **Killarney** cumple la regla pero está en `AFUERA`: su paseo con más lugares es el de Muckross, a 3,8 km del centro.
- **Kotor: 562 habitantes (2023).** Es el dato de Wikidata para la localidad (el casco, elemento Q171080), no para el municipio, que es bastante
  más grande. Vale: el casco es el pueblo.
- **Mikonos: 10.134 (2011).** El elemento es la isla entera, que ya es un tope de 20.000 o menos; el pueblo (Chora) tiene menos.
- **Santorini y Cetinje** tienen el dato de 2011: es el más nuevo que da Wikidata.
- **Interlaken, Zermatt, Grindelwald, Lauterbrunnen**: chicos, pero su paseo pasa por menos de 4 lugares. No son pueblos para la regla.
- **Un día muy cargado**: si arrancar por el paseo deja un lugar fuera de horario, queda el orden de siempre (por ejemplo, Hallstatt con la mina,
  la torre, el mirador, el yacimiento y todo el casco en un solo día).
- **Hallstatt, la mina de sal** estaba dos veces en el catálogo; se quitó `wd-Q27952749` (queda `wd-osmn4766732678`, la estación del funicular,
  que trae el horario). Es la primera vez que se saca un id publicado: quedó anotado en `tests/unit/fixtures/etapa-23.json` (`quitados`). En un
  viaje guardado que la tenía, esa visita deja de mostrarse (probado en el navegador: sin errores). Además: una entrada cargada para ese
  lugar queda con el título «Lugar»; al restaurar una copia de seguridad esa entrada se descarta (`src/lib/backup.js`); y una caminata propia
  que lo usaba de punta se descarta al importar (`src/lib/share.js`). Redirigir el id viejo al que quedó es migrar datos guardados: necesita
  el OK de Franco. **La próxima vez que haya que sacar un id publicado, decidir primero si se redirige.**
- **Un pueblo que aparece dos veces en el viaje** (ida y vuelta): desde la v58.66 las dos estadías se arman juntas, en una sola llamada con
  todos sus días (`tandasDeArmado`, `src/lib/estadias.js`), así que el paseo va una vez y ningún lugar se repite. Si las dos estadías tienen
  alojamientos distintos se arman aparte: el paseo va la primera vez y la segunda no se repite, tampoco con «Paseos a pie» prendido
  (`repetido`, en `planAll` de `src/main.js`), y la segunda no vuelve a proponer lo que puso la primera (`tomadoPorOtras`). Un pueblo tiene
  pocos lugares: en la vuelta pueden quedar días con pocas visitas o libres, en vez de repetir lo ya visto. Se prueba en t78 (sección J) y t84 (E, E2 y E3).
- **Ningún día del pueblo se puede armar** (todos con excursión o sin horario): el paseo no entra y el armado lo avisa.
- **Ajuste por caminata**: si el paseo del pueblo es lo que hace pasar el día de lo que la persona quiere caminar, la ventana dice «es el
  paseo del pueblo. Si querés caminar menos, lo podés sacar a mano» (motivo `pueblo` en `src/lib/exceso.js`), no «es imprescindible para vos».
- **Hallstatt, el osario (Beinhaus)** no está: no vino en lo descargado. Se buscó el 29/12/2026: en Wikidata es **Q37855200** («Karner,
  Michaelskapelle», capilla, 47.563638 / 13.64868), pero tiene artículo en menos de 3 idiomas y la descarga de Hallstatt pide 3 o más (`dl: 3`),
  así que `incluir` solo no alcanza (fuerza un lugar que ya vino, no lo trae). En OpenStreetMap no apareció con nombre en lo descargado. Para
  sumarlo hay que hacer que la descarga traiga también lo pedido en `incluir` y volver a descargar Hallstatt: queda para una próxima versión.

## 5. Pruebas

- `tests/unit/pueblos.test.mjs`: la regla (exacta), los datos (la lista es la aprobada; `src/data/pueblos.js` es lo que da el generador; cada
  pueblo tiene su paseo, sus habitantes con fuente y sus excepciones con motivo; **toda ciudad con forma de pueblo tiene los habitantes
  cargados**), el armado (los 29 pueblos, 1 a 3 días, con entrada, excluido, día lleno, llegada tarde, ningún día para armar), el orden del
  día, qué dato de habitantes se toma (`mejorDato`) y el motivo del ajuste por caminata.
- El orden del día se prueba con una medida propia de la prueba (`medirDia`, `empeora`: minutos por lugar, con los horarios de cada paso), no
  con la cuenta del motor: el Día 1 de los 29 pueblos con una hora fija en cada lugar a cinco horas distintas (más de 400 días), con «Hasta
  las…» y con día de traslado; un pueblo con dos paseos y días de 7 bloques; el día que se cambia de ciudad (`ctx.sigue`); y un día cortado
  (probado quitando la condición a propósito: la prueba falla). **Si se toca `orderDay`, esa parte tiene que seguir dando cero casos.**
- `tests/browser/t78.py`: lo que ve el viajero (el aviso, el itinerario, el día en pantalla, sacarlo a mano, excluirlo, una ciudad que no es
  un pueblo, un viaje con una ciudad y un pueblo, un pueblo cuyos días no se arman, un pueblo que aparece dos veces, con «Paseos a pie» apagado y prendido).
- `tests/unit/ids.test.mjs`: el id quitado de Hallstatt.
- El armado trabaja contra el reloj: se comprueba la regla sobre lo que devuelve, nunca un itinerario exacto.

## 6. Procedimiento

### 6.1 Se sumó una ciudad al catálogo, o cambió un paseo o los lugares de una ciudad
1. `node scripts/pueblos/habitantes.mjs --faltan` → dice qué ciudades tienen forma de pueblo (núcleo y paseo) y no tienen habitantes cargados.
2. Para cada una: buscar su elemento en Wikidata (el de la **localidad**, no el del municipio ni la provincia) y
   `node scripts/pueblos/habitantes.mjs <ciudad>=<Q…>` (o `<ciudad>="Título del artículo en la Wikipedia en inglés"`). El script muestra el
   nombre y la descripción del elemento y a cuántos km queda del centro de la ciudad: si queda a más de 15 km no escribe (es otro lugar).
   **El script no distingue una localidad de su municipio** (los dos quedan cerca del centro): hay que leer la descripción que muestra y, si
   dice «municipio» y existe un elemento para la localidad, usar ese. Un municipio da más habitantes y puede dejar afuera un pueblo que cumple.
   Desde un entorno con salida por proxy: `NODE_USE_ENV_PROXY=1 node scripts/pueblos/habitantes.mjs …`.
3. `node scripts/pueblos/generar.mjs` → escribe `src/data/pueblos.js` y muestra el informe.
4. **Si aparece un pueblo nuevo o deja de serlo uno que estaba: frenar y consultarle a Franco** antes de publicar (la lista aprobada está fija en
   `tests/unit/pueblos.test.mjs`, que falla hasta que se actualice con su OK). Mientras tanto, la ciudad nueva va a `AFUERA` con el motivo
   «cumple la regla; falta que Franco la vea».
5. `node tests/unit/pueblos.test.mjs` y la regresión que corresponda.

### 6.2 Qué no se cambia sin el OK de Franco
- Los números de `REGLA`, `CERCA_PUEBLO_KM` y `PUEBLO_MAX_MIN`.
- `ADENTRO` y `AFUERA`.
- La fuente de los habitantes (Wikidata).
- `src/lib/autoplan.js` y `src/lib/optimizer.js` son motor: cualquier cambio va con su OK y la línea `Aprobado-por-Franco` en el commit.

## 7. Lo que sigue (no hecho)

- **Subidas** (funiculares y teleféricos como forma de llegar): hecho en la v58.61, ver `scripts/subidas/LEEME.md`.
- **¿El paseo debería dejar de ir primero solo cuando no entra antes de una entrada con hora?** Medido el 29/12/2026 (no se cambió nada): en
  696 días de prueba de los 29 pueblos, sin entrada con hora el día arranca por el paseo en 170 de 174; con una entrada, en 342 de 522. De los
  180 que no, en 115 el paseo no entra antes de la entrada (lo esperado) y en 65 sí entraba: ahí lo frena otra cosa (sobre todo que el día
  terminaría más de 45 minutos después, o un lugar que cierra). Apretar la regla cambiaría más o menos 1 de cada 8 días con entrada, a costa
  de días más largos o de pasar un cierre. La medición es aproximada (compara con un orden de referencia, no con todos). Decide Franco.
- **Paseos por país**: Franco tiene armados paseos «más lindos» por país (historia, belleza, calles importantes). Van en versiones aparte,
  después de esta; pueden cambiar cuál es el paseo principal de un pueblo: al cambiarlos, correr `generar.mjs`.
- **Centros guardados** de Akureyri, Cetinje y San Marino: revisar (el paseo principal queda lejos del centro que tiene cargado la ciudad). No
  afecta a esta regla, que mide sobre los lugares y no sobre el centro.
