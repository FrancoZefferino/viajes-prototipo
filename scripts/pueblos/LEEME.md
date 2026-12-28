# Pueblos (v58.60)

Qué es: en un pueblo chico lo que se va a ver **es el pueblo**. Antes el armado podía mandarte primero al yacimiento de las afueras y no hacerte
recorrer el casco (pasó en Hallstatt). Desde la v58.60, en los pueblos de la lista:

1. **El paseo principal del pueblo entra siempre** al armado, aunque «Paseos a pie» esté apagado.
2. **Va en el primer día en el que entra**, y ese día **arranca por el paseo**: lo que queda fuera del pueblo (la subida, la mina, el mirador de
   arriba) va después.
3. Después la persona lo puede **sacar a mano**, como cualquier visita. También lo puede dejar afuera de entrada con «Lugares a excluir».
4. Si sobran días, quedan **libres** (como en cualquier ciudad).

En las ciudades que no son pueblos **no cambia nada** (ni el armado ni el orden del día ni lo que recibe el planificador).

Definido con Franco el 28/12/2026. Las subidas (funiculares, teleféricos) son la v58.61 y no están acá: hoy la app sigue tratando una subida
como una caminata en llano.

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
- Si la ciudad es un pueblo y el día tiene su paseo, se busca el mejor orden que **arranca por el paseo**: antes de su primer tramo solo puede
  haber lugares del paseo (a 150 m o menos de su recorrido). Si en ninguno de los dos sentidos del paseo se puede, alcanza con que el bloque del
  paseo vaya primero.
- **No es a cualquier costo.** Ese orden se compara con el orden libre (el de siempre) y queda el del paseo primero **salvo** que por eso haya
  más problemas de horario (llegar tarde a una hora fija, un lugar que cierra antes de terminar la visita, pasar la hora máxima del día o la del
  traslado) o el día termine más de 45 minutos después (`PUEBLO_MAX_MIN`). En ese caso queda el orden libre.
- No corre en el Modo Viaje cuando se recalcula desde donde estás (`ctx.startPos`), ni si el día no tiene el paseo (la persona lo sacó).
- `ctx.sinPueblo` apaga la regla: lo usan las pruebas para comparar con el orden libre. La pantalla no lo pasa.

## 4. Casos conocidos

- **Sarandë (22.613, 2023) y Akureyri (20.050, 2025)** pasan los 20.000. Están en `ADENTRO` porque estaban en la lista que aprobó Franco con la
  población «a verificar» y no se sacan sin avisarle. **Esperan su decisión.**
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
  viaje guardado que la tenía, esa visita deja de mostrarse.
- **Hallstatt, el osario (Beinhaus)** no está: no vino en lo descargado. Entra cuando se vuelva a descargar la ciudad.

## 5. Pruebas

- `tests/unit/pueblos.test.mjs`: la regla (exacta), los datos (la lista es la aprobada; `src/data/pueblos.js` es lo que da el generador; cada
  pueblo tiene su paseo, sus habitantes con fuente y sus excepciones con motivo; **toda ciudad con forma de pueblo tiene los habitantes
  cargados**), el armado (los 29 pueblos, 1 a 3 días, con entrada, excluido, día lleno, llegada tarde) y el orden del día.
- `tests/browser/t78.py`: lo que ve el viajero (el aviso, el itinerario, el día en pantalla, sacarlo a mano, excluirlo, una ciudad que no es
  un pueblo, un viaje con una ciudad y un pueblo).
- `tests/unit/ids.test.mjs`: el id quitado de Hallstatt.
- El armado trabaja contra el reloj: se comprueba la regla sobre lo que devuelve, nunca un itinerario exacto.

## 6. Procedimiento

### 6.1 Se sumó una ciudad al catálogo, o cambió un paseo o los lugares de una ciudad
1. `node scripts/pueblos/habitantes.mjs --faltan` → dice qué ciudades tienen forma de pueblo (núcleo y paseo) y no tienen habitantes cargados.
2. Para cada una: buscar su elemento en Wikidata (el de la **localidad**, no el del municipio ni la provincia) y
   `node scripts/pueblos/habitantes.mjs <ciudad>=<Q…>` (o `<ciudad>="Título del artículo en la Wikipedia en inglés"`). El script muestra el
   nombre y la descripción del elemento y a cuántos km queda del centro de la ciudad: si queda a más de 15 km no escribe (es otro lugar).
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

- **v58.61 · Subidas**: funiculares y teleféricos como forma de llegar (Hallstatt: el pueblo completo y después la subida en funicular;
  Innsbruck: Nordkette). Hoy la subida se cuenta como caminata en llano.
- **Paseos por país**: Franco tiene armados paseos «más lindos» por país (historia, belleza, calles importantes). Van en versiones aparte,
  después de esta; pueden cambiar cuál es el paseo principal de un pueblo: al cambiarlos, correr `generar.mjs`.
- **Centros guardados** de Akureyri, Cetinje y San Marino: revisar (el paseo principal queda lejos del centro que tiene cargado la ciudad). No
  afecta a esta regla, que mide sobre los lugares y no sobre el centro.
- **Decisión de Franco pendiente**: Sarandë y Akureyri (sección 4).
