# Transporte público: estaciones y líneas (Caminatas 4)

Qué es: las estaciones de metro, tranvía, tren, funicular, teleférico y barco de cada ciudad, con las líneas que pasan por cada una.
Salen de **OpenStreetMap** (licencia ODbL; el crédito ya está en el mapa: «Datos de OpenStreetMap»). Sin cuentas, sin claves, sin costo.

Sirven para tres cosas: **verlas en el mapa**, **nombrar el transporte de la ciudad** en los tramos («en metro, tranvía u ómnibus»; parte A,
v58.54) y **decir qué línea tomar** en cada tramo en transporte, con sus dos estaciones (parte B, v58.55; sección 3b).
**El armado no las usa para decidir tramos:** qué tramos van en transporte y cuántos minutos llevan lo sigue decidiendo el motor como antes
(desde la v58.59 sí influyen en una cosa: el total «A pie» de cada día, que las incluye, es lo que el planificador mira para ordenar los días por
cansancio, así que cargar estaciones puede cambiar qué día va primero; ver «Lo que sigue»). Desde la
v58.58 (Caminatas 5B) el motor solo **anota** en cada tramo en transporte con línea cuánto se camina hasta sus estaciones, y ese número suma al
total «A pie» del día (sección 3c). Que el armado decida con las estaciones (repartir tramos, minutos según la línea, vaporetto en Venecia) es lo
que queda de la parte C, y eso sí cambia el armado.

## 1. Cómo está armado

```
OpenStreetMap ──(importador, etapa «transporte»)──> raw/transporte/<ciudad>.json   (rama importador-datos)
                                                        │
                              scripts/transporte/generar.mjs  (armar.mjs + ajustes.mjs)
                                                        │
        ┌───────────────────────────────┬───────────────┴──────────────────┐
src/data/transporte/<ciudad>.js   scripts/transporte/controles/<ciudad>.md   src/data/transporte-etiquetas.js
 (lo que va a la app)              (para leer: qué entró y qué no)            (la etiqueta de cada ciudad)
```

| Archivo | Qué hace |
|---|---|
| `crudo.mjs` | Las dos consultas a OpenStreetMap por ciudad (paradas y recorridos) y cómo se reduce la respuesta. Lo usa `scripts/importador/descargar.mjs`. |
| `armar.mjs` | **Las reglas.** De lo crudo a los datos de la app y al control. Sin red. Un solo generador para todas las ciudades. |
| `ajustes.mjs` | Lo único que se escribe por ciudad, siempre con su motivo: qué se saca a mano (`fuera`) y qué salto raro de una línea se confirmó como dos paradas seguidas (`seguidas`, v58.55). |
| `generar.mjs` | Escribe los tres resultados. `node scripts/transporte/generar.mjs --raw <carpeta> [ciudad …]` |
| `controles/<ciudad>.md` | Generado. Se lee antes de dar por buena una ciudad. |
| `src/lib/estaciones.js` | En la app: de los datos a los puntos del mapa, los filtros y las líneas de una estación (funciones puras). |
| `src/lib/lineas.js` | Parte B: qué línea une dos puntos (`buscarRuta`), la de un tramo del viaje (`rutaDeTramo`) y las del día (`rutasDelDia`). Puro; no cambia tramos, minutos ni el orden del día. Desde la v58.58 su `kmHastaEstaciones` entra en el total «A pie» del día (sección 3c). |
| `src/lib/lineasvista.js` | Parte B: cómo se escribe eso en la pantalla (el chip, el bloque del tramo, el cartelito del mapa, el aviso del día). Todo escapado. |
| `src/map.js` | Las capas `estaciones` y `estaciones-viaje`, la ventanita y el tapado de los íconos del mapa de fondo. |

Los datos de una ciudad viajan dentro de su archivo (`docs/ciudades/<ciudad>.<huella>.js`, campo `tr`): se bajan con la ciudad y andan sin conexión.
Una ciudad sin archivo en `src/data/transporte/` no tiene `tr`: no muestra botón ni filtros y sus tramos dicen «transporte público», como siempre.

### El formato (`tr`)

```
{ v: 1, o: [lat, lng], e: [[medio, nombre, dLat, dLng], …], l: [[medio, número, color, [[estación, estación, …], …], puntas], …], bus: cantidad, p: [nombre, …] }
```

- `medio` es el índice en `MEDIOS = ['metro', 'tranvia', 'tren', 'funi', 'tele', 'barco']`.
- El lugar de una estación es `o + [dLat, dLng] / 100000` (enteros desde un origen: pesa menos y conserva 5 decimales, ~1 m).
- En `l`, cada secuencia es el recorrido de la línea como números de estación (índices de `e`), **con su sentido** (ver «Sentidos», abajo). No se
  repite una contenida en otra (en el mismo sentido), ni la inversa exacta de una que se viaja en los dos sentidos.
- `color` es `rrggbb` o vacío. `bus` es solo la cantidad de paradas de ómnibus de la ciudad (las paradas no van a la app todavía).
- **Puntas (v58.55): hacia dónde va la línea.** Las secuencias se guardan cortadas por la caja de la ciudad, así que la última estación guardada
  muchas veces no es la punta real (el RER A no termina en «Saint-Maur – Créteil»). Por eso se guarda el destino que dice OpenStreetMap (`to` y
  `from` de cada recorrido). `p` es la lista de nombres de puntas de la ciudad (ordenada, sin repetir; no existe si no hace falta). `puntas`
  (quinto dato de la línea) es una lista plana con dos valores por secuencia, **hacia el final** y **hacia el principio**: `0` = la punta es la
  estación del extremo de la secuencia; `n` = `p[n-1]`; `[n, m]` = varias (ramales); `[]` = no se sabe. Si toda la línea es `0`, el quinto dato no
  se guarda. Un dato mal formado se lee como «no se sabe»: antes callar la dirección que inventarla.
- **`-1` en «hacia el principio» (v58.55): esa secuencia no se viaja al revés** (es de una sola mano). La app no la usa en ese sentido ni para
  buscar una línea ni para decir la dirección. Sin el quinto dato, o mal formado, la secuencia se viaja en los dos sentidos.

## 2. Las reglas (todas en `armar.mjs`, cada una con su prueba en `tests/unit/transporte.test.mjs`)

**Qué medio es una estación:** `amenity=ferry_terminal` → barco · `aerialway=station` → teleférico · `railway=tram_stop` → tranvía ·
`station=funicular` → funicular · `station=subway|light_rail|monorail` (o `subway=yes`, etc.) → metro · el resto de `railway=station|halt` → tren.
El S-Bahn de Berlín y el Metro do Porto entran como metro (así están anotados: `light_rail`).

**Lo que no es una estación de pasajeros no entra** (queda en el control, con su motivo):
- *tren turístico*: `usage=tourism` (el trencito de un parque);
- *fuera de servicio*: `disused=yes`, `abandoned=yes`, o lo dice su nombre o quien la opera («ehemalige…», «stillgelegt», «former», «fuera de servicio»);
- *no es una estación de pasajeros*: `usage=freight|industrial|military|test`, `station=miniature|freight`, o una playa de cargas por su nombre
  («Estación de Mercancías», «Güterbahnhof», «freight»);
- *tren turístico*, también (v58.61): una parada de tranvía o de tren **que opera un museo**, o cuya red lleva «museo» en el nombre (`operator` o
  `network`: «Bergens Tekniske Museum», «Museumslinjen»). Sale unos pocos días al año. Se mira quién la opera, nunca el nombre de la parada.

**Qué recorridos entran como línea:** metro, tranvía, funicular, teleférico y barco, siempre. **Tren, solo el de cercanías**
(`service=commuter` o `passenger=suburban|urban`). Los de larga distancia, regionales, nocturnos y los que no dicen su tipo quedan afuera,
con su motivo en el control. Una línea sin dos paradas dentro de la ciudad tampoco entra, ni un recorrido sin número ni nombre.
Un nombre de más de 48 letras se corta al final de una palabra, con «…».

**Funicular o teleférico con un código por número (v58.61):** si el número (o lo que el nombre dice antes de los dos puntos) es un código de
horario («2440», «GB 2445», «FUN 2463»: así están los de Suiza), la línea se nombra por sus puntas («First–Grindelwald», con `from` y `to`). El
código no le dice nada a un viajero. En metro, tranvía, tren y barco el número se respeta siempre. Sin las dos puntas, queda el código.

**Parada sin nombre en la punta (v58.61):** la parada sin nombre del principio o del final de un recorrido **entero** (sin paradas fuera de la
caja) y que no es un lazo toma el nombre de esa punta (`from` o `to`); si la estación está en OpenStreetMap pero sin nombre, es esa misma la que
lo toma. Las del medio quedan sin nombre: no se inventa. Pasa en los teleféricos de montaña (la estación de arriba de Pfingstegg, Stechelberg).

**Sentidos (v58.55):** OpenStreetMap tiene un recorrido por sentido. Una secuencia se guarda en el sentido de su recorrido y **se puede viajar al
revés solo si** (a) está el recorrido inverso exacto, o (b) no es un lazo (no cierra sobre sí misma ni dice `roundtrip=yes`) y ningún otro recorrido
de la línea va «para el otro lado» (comparte con ella dos estaciones en orden inverso). Si no, es de una sola mano y lleva `-1`. Así salen bien el
anillo de Berlín (S41 en un sentido, S42 en el otro), los tranvías en lazo de Lisboa y Oporto, y las líneas con una parada distinta a la ida y a la
vuelta (el Metro 10 de París pasa por «Michel-Ange – Auteuil» solo hacia el oeste). Una línea con un solo recorrido anotado y que no es un lazo se
supone de ida y vuelta (si no, media ciudad quedaría sin vuelta por un dato que falta).

**Cortes (v58.55): una línea que sale de la ciudad y vuelve a entrar.** Lo crudo trae solo las paradas dentro de la caja de la ciudad (y cuántas
quedaron afuera, no dónde). Si la línea sale y vuelve a entrar, dos paradas que no son seguidas quedan pegadas (el C-7 de Madrid: «Ramón y Cajal» y
«Pozuelo», a 10 km) y la app contaría «1 parada». Por eso, en un recorrido **con paradas afuera**, un salto de más de 2 km y de más de 3 veces lo
normal de esa línea (la mediana de sus saltos; con menos de 4 datos, la del medio) **se corta**: quedan dos secuencias y la línea no se ofrece para
cruzar ese salto. El control lista cada caso en «Saltos». Si las dos son paradas seguidas de verdad (un puente, un tramo sin paradas), se confirma en
`ajustes.mjs` (`seguidas`, con motivo). **Ante la duda se deja cortado:** es mejor no sugerir una línea que sugerir un viaje que da la vuelta por afuera.

**Una línea, una sola vez:** dos recorridos son la misma línea si son del mismo medio y su número (o su nombre, si no tiene número) tiene las
mismas palabras en cualquier orden. Así la ida y la vuelta son una aunque el número cambie con el sentido («U PSB-BRA» / «U BRA-PSB»).

**Estaciones:** dos del mismo medio y el mismo nombre a menos de 250 m son una. Una parada de una línea es, en este orden: la estación del
mismo nombre a menos de 300 m; cualquiera del mismo medio a menos de 100 m; la más cercana (a menos de 300 m) cuyo nombre contiene todas las
palabras del de la parada, o al revés («Atocha» es «Atocha-Cercanías»; solo entre las estaciones que OpenStreetMap tiene, no entre paradas de una
línea). Si no hay ninguna, se crea. Quedan las que tienen línea y las que tienen nombre.
Del nombre se sacan la letra del muelle («Rialto "B"» → «Rialto») y el número de vía o de andén del final («Atocha - Vía 6», «Chamartín (Vía 3)»,
«Canary Wharf Platforms 3 & 4», «Hauptbahnhof Gleis 1-2»); «Gran Vía» y «Bolívia 3» no cambian. Los nombres se comparan sin mayúsculas, acentos ni signos, en
cualquier alfabeto (griego, cirílico).

**Barcos:**
- Los paseos turísticos quedan afuera: por etiqueta (`tourism`, `attraction=boat_ride`, `mooring=cruise`) o por nombre (tour, cruise,
  sightseeing, Rundfahrt, croisière, crucero, crociera, cruzeiro), mirando el número y el nombre de la línea, y el nombre y el operador del
  terminal. Los que no se reconocen así van a `ajustes.mjs` (el Batobus de París, dos terminales de paseos de Londres).
  Los barcos turísticos van a ser paseos con entrada, más adelante. Ojo: «tour» es «torre» en francés; por eso solo se mira en barcos.
- Un terminal sin línea entra solo donde el barco es transporte de la ciudad (hay 3 o más terminales con línea en la mitad central), si
  OpenStreetMap dice que es de transporte público, tiene nombre y no está a menos de 150 m de otro que ya entró. Existe por Venecia: varias
  líneas de vaporetto no tienen anotadas sus paradas.

**La etiqueta de la ciudad** nombra metro, tranvía, ómnibus y barco, los que tenga y en ese orden. «Tener» es tener **3 o más estaciones
(o paradas) en la mitad central de la ciudad**. El barco, además, tiene que pesar: al menos un terminal cada 4 estaciones de metro y tranvía.
Tren, funicular y teleférico no entran en la etiqueta: llevan a un punto, no recorren la ciudad.
Ejemplos: París «metro, tranvía u ómnibus» · Innsbruck «tranvía u ómnibus» · Hallstatt «ómnibus o barco» · Londres «metro u ómnibus»
(tiene barco por el río, pero no es cómo se mueve ahí un viajero) · Brujas «ómnibus».
Una ciudad con la etiqueta escrita a mano en `src/data/cities.js` (Venecia «vaporetto», Lisboa) conserva la suya.
**La etiqueta es solo texto:** los minutos de un tramo en transporte siguen saliendo de `transit.base` y `transit.speed`. No cambia el armado.

**Tope de peso:** 30.000 bytes por ciudad (`TOPE_BYTES`). Es una alarma: la ciudad que lo pasa **no se escribe** y el generador termina con error.
No se sube el tope ni se le hace un permiso a la ciudad sin consultarlo con Franco. Berlín, la más pesada, está en 28.599.

## 3. Lo que se ve en la app

- **Mapa:** capa de símbolos `estaciones`, debajo de los recorridos del viaje. Aparecen al acercar (zoom 13). Si no entran todas, van
  primero las del metro, después tren, barco, funicular y teleférico, y al final el tranvía. El nombre se ve desde zoom 15.
- **Al tocar una:** ventanita con el nombre, el medio y las líneas (con su color si OpenStreetMap lo tiene). Todo se escribe como texto,
  nunca como HTML. Mientras se señala el alojamiento, un lugar o el destino de un paseo, no se abre. Tocar un pin la cierra.
- **La ventanita siempre dice que la lista puede no estar completa** («Líneas según OpenStreetMap: puede faltar alguna»; en el tren, que solo se
  cargan los de cercanías; sin líneas, «No tenemos cargadas las líneas de esta estación»): lo no confirmado no se muestra como confirmado. No se saca.
  Sin líneas la nota habla de lo que Belanco tiene, no de lo que hay: muchas veces la línea existe y es el generador el que no la carga.
- **Botón «Estaciones»** (junto a «Filtros»): las muestra u oculta. En el celular es solo el dibujo.
- **Filtros:** bloque «Transporte público» con una fila por medio que la ciudad tiene (funicular y teleférico van juntos). No cuenta en
  «n/8» ni lo tocan «Marcar todos» y «Desmarcar todos». Se guarda en `S.tr`.
- **Mapa de fondo:** en una ciudad con datos se tapan sus estaciones (capas `poi_transit`, `poi_r1`, `poi_r7`, `poi_r20`; clases `railway`,
  `ferry_terminal`, `aerialway`), para que no se vean dos veces y con otro dibujo; también con «Estaciones» apagado (el botón es para limpiar el mapa).
  Las paradas de ómnibus, los aeropuertos y las bocas de metro del fondo quedan: las paradas de ómnibus se taparán cuando Belanco dibuje las suyas.

## 3b. La línea de cada tramo (parte B, v58.55)

**No cambia el armado.** `rutaDeTramo(tramo, ciudad, perfil)` mira un tramo que el motor ya decidió hacer en transporte y busca qué línea lo
cubre. Los minutos del tramo siguen siendo los del motor (una estimación general), no los de esa línea.

- **La estación se elige por lo que sirve, no por la distancia:** primero una línea directa entre una estación cerca del origen y una cerca del
  destino; si no hay, **una sola combinación** (en la misma estación o entre dos a 150 m o menos; nunca entre dos ramales de la misma línea). Con dos
  combinaciones no se muestra línea.
- **«Directa primero» tiene un límite:** si combinando la cuenta gruesa baja **más de un cuarto de hora** (`MIN_AHORRO_COMBINAR`), gana la
  combinación. Sin el límite, en Londres mandaba 25 paradas por la línea Circle (casi toda la vuelta) del museo V&A a Portobello Road, cuando
  combinando son 10. Por menos de un cuarto de hora, no combinar sigue ganando.
- **«Cerca»** es el tramo máximo a pie del nivel del viajero, con tope de 800 m (`cercaDe`): 300 m en el nivel 1, 500 m en el 2, 800 m desde el 3.
- Entre varias opciones gana la que menos «cuesta»: caminata (línea recta × 1,3, a 4,5 km/h) + 2 min por parada + 5 min por combinar
  (`minutosDeRuta`). Es para elegir y para el aviso de minutos; **no se muestra como tiempo**.
- **Una secuencia se viaja solo en el sentido que permiten los datos** (`-1`, sección 1). En un lazo de una sola mano las paradas se cuentan en el
  sentido en que gira (no «por el lado corto»); en uno que se viaja en los dos sentidos, por el lado corto.
- **La dirección sale del pedazo que de verdad se viaja:** si una estación aparece dos veces en la secuencia (la línea Circle de Londres pasa dos
  veces por «Edgware Road»), se usan las posiciones elegidas y no la primera aparición. **Nunca es la estación donde uno sube** (un tren que
  termina ahí mismo no orienta): en ese caso no se dice dirección. Un ida y vuelta guardado como A-B-A (la lancha de Hallstatt) cuenta como circular.
- **Nunca se ofrece una línea que obligue a caminar más de la mitad del tramo** (en línea recta) ni un viaje de menos de 300 m. Si la única línea
  que une los dos puntos cae en ese caso, **no se dice nada** (el tramo queda como antes): decir «no encontramos una línea» sería falso.
- **Tampoco se ofrece si solo caminar hasta las estaciones ya lleva los minutos que el armado calculó para el tramo:** esa línea no es lo que el
  armado supuso.
- **Ciudades de islas (`transit.water`: Venecia) y tramos en barco (`l.boat`) o de excursión: no se sugiere línea.** «Cerca» se mide en línea
  recta y no ve el agua: proponía bajar del otro lado del canal. Hacerlo bien pide distancias a pie reales hasta cada muelle (Caminatas 5).
- **Sin recorrido:** si hay estaciones cerca pero **ninguna** línea une los dos puntos con una combinación, se muestra una estación cercana al
  origen con el aviso («Estación cercana: … No encontramos una línea…»). No se dice «la más cercana»: se miran solo las estaciones con líneas
  cargadas. Sin estación cerca, el tramo queda como antes.
- **Lo que se ve:** el chip dice la línea («~22 min en Metro 1», «en Metro 4 y Tren B»); debajo, por cada línea: nombre con su color, «de X a Y»,
  «dirección Z · N paradas» (hasta tres puntas; sin dirección si no se sabe o la línea es circular) y «Unos N m a pie hasta las estaciones
  (estimado)». Al final del día, un aviso: de dónde salen las líneas, que no hay horarios y que hay que revisar.
- **Aviso de minutos:** si la cuenta gruesa del recorrido (`minutosDeRuta`) pasa por **más de 10 minutos** lo que estimó el armado, el bloque dice
  «Contando la caminata (y la combinación), puede llevar más que los ~N min estimados.». El margen es 10 y no 5 porque la cuenta gruesa tiene su
  propio error y con 5 el aviso salía en la mitad de los tramos (con 10: París 27 %, Londres 13 %, Madrid 16 %, Berlín 21 %, Lisboa 39 %). La
  diferencia de fondo (el armado supone 11 minutos entre caminar y esperar; con estaciones a 800 m se camina más) se arregla en la parte C.
- **Desglose de la caminata:** renglón «Hasta las estaciones (estimado)». Hasta la v58.57 decía «no suma al total»; **desde la v58.58 suma al
  total y cuenta para el aviso de los días que superan el máximo** (sección 3c; el armado no reparte tramos por esto). Con 800 m de «cerca» ronda 1 km por tramo.
- **Mapa:** las estaciones que usa lo que se ve (un día, o todos) van en la capa `estaciones-viaje`: con aro, desde zoom 11, por encima de los
  recorridos y **aunque «Estaciones» esté apagado o su medio filtrado**. Al tocarlas la ventanita dice «La usa una línea sugerida para tu viaje».
  El cartelito del tramo dice la línea y las estaciones.
- Pruebas: `tests/unit/lineas.test.mjs`, `tests/unit/lineasvista.test.mjs`, los bloques «estaciones del viaje», «Sentidos» y «Cortes» de
  `transporte.test.mjs` y `tests/browser/t73.py`.

Cobertura medida el 26/12/2026 (pares de lugares del catálogo a 1,5–8 km; directa / combinación / sin línea), con 800 m: París 57/34/9 %,
Londres 58/24/18, Madrid 53/27/19, Berlín 52/25/23, Lisboa 52/26/21, Innsbruck 80/1/19, Oporto 22/17/61, Hallstatt 9/0/91, Brujas 0/0/100.
Con 500 m (nivel 2) la directa baja a 24–37 % en las grandes; con 300 m (nivel 1) más de la mitad de los tramos queda sin línea.
El aviso «No encontramos una línea…» sale en 0–3 % de los tramos de las grandes (Lisboa 14–19 %, Innsbruck hasta 18 %).


## 3c. La caminata hasta las estaciones suma al total del día (v58.58, Caminatas 5B)

Definido con Franco el 27/12/2026, después de medir (en el nivel 2 el día decía 1,2 km de mediana y había 0,9 km más hasta las estaciones):

- **Qué cuenta:** en un tramo en transporte público al que se le muestra una línea, `kmHastaEstaciones(ruta)` (línea recta a las dos estaciones
  por 1,3). Es el mismo número del bloque de la línea. Sigue siendo **estimado** y así se dice en pantalla.
- **Dónde:** al final del paso 3 de `simulate()` (`src/lib/optimizer.js`) cada tramo en transporte guarda `estKm` y el día `estKm`. Es una
  **anotación**: no cambia ningún tramo, minuto ni el orden del día. `desgloseDia()` lo trae como `estaciones` y `totalDia()` lo suma. De ahí lo
  leen el día, el resumen de días, la lista del mapa, el resumen del viaje y el aviso de los días que superan la preferencia (`src/lib/exceso.js`).
- **El máximo del día:** el día se compara contra su máximo con las estaciones contadas, así que puede aparecer en el aviso «días que superan tu
  preferencia» un día que antes no aparecía. Si tiene un paseo a pie, el ajuste de siempre (cambiarlo, pasarlo o sacarlo) puede dejarlo dentro;
  si no, se dice que no hay qué ajustar. **El armado no pasa tramos a transporte por las estaciones.**
- **Por qué no reparte:** la primera versión lo hacía y la revisión independiente mostró que no servía. Los tramos que pasaban a transporte eran
  cortos y sin línea (en la muestra, 50 de 50), tardaban el doble que a pie, en más de la mitad de los casos el día igual no entraba en el máximo
  y en 9 de 11.200 días se llegaba tarde a una visita con hora fija a la que antes se llegaba bien. Queda para cuando haya ómnibus cargados (y
  entonces es motor: necesita el OK de Franco).
- **En la búsqueda del orden no se anota nada** (`orderDay` pasa `ctx.sinEst`): no hace falta y buscar la línea de cada tramo en cada prueba la
  hacía entre 11 y 20 veces más lenta.
- **Donde no se sabe, no se cuenta nada:** ciudades sin estaciones cargadas, Venecia (no se sugiere línea), tramos en taxi, en auto, en tren o en
  barco, y tramos en transporte a los que no se les encontró línea. Vale por tramo: quien va en taxi y fija un tramo «en transporte público»
  cuenta las estaciones de ese tramo.
- **Cargar las estaciones de una ciudad cambia sus totales:** los días de esa ciudad pasan a sumar esta caminata y pueden aparecer en el aviso.
  No cambia tramos, minutos ni el orden. Lo mismo si se toca «cerca», `A_PIE`, `MAX_A_PIE` o qué línea se elige en `src/lib/lineas.js`.
- **Un tramo que va por una subida** (funicular, teleférico; v58.61): si a la estación de abajo se llega en transporte, lo que se camina
  hasta esa parada de transporte **no** se anota (el tramo de abajo va dentro del tramo de la subida, `l.acc`). Sí suma lo que se camina
  arriba y, si se va a pie, el camino a la estación. Ver `scripts/subidas/LEEME.md`, «Lo que la app no sabe de una subida».
- Pruebas: `tests/unit/estcuenta.test.mjs` y `tests/browser/t76.py`.

## 4. Cargar ciudades (paso a paso)

**Desde la v58.58, cargar las estaciones de una ciudad cambia el total «A pie» de sus días** (suman lo que se camina hasta las estaciones,
sección 3c) y pueden aparecer en el aviso de los días que superan el máximo. No cambia tramos, minutos ni el orden. Va dicho en el informe de la tanda.

1. **Bajar lo crudo** con el importador, en GitHub (desde acá la red no deja; nunca desde `main`):
   `gh api -X POST repos/FrancoZefferino/viajes-prototipo/actions/workflows/importador.yml/dispatches -f ref=<rama> -f 'inputs[etapas]=transporte ciudad1 ciudad2'`
   Sin nombrar ciudades baja solo las que todavía no tienen archivo. Son dos pedidos por ciudad; no más de ~10 ciudades grandes por corrida.
2. **Traerlo:** `git fetch origin importador-datos && git archive FETCH_HEAD raw/transporte | tar -x -C <carpeta>`
3. **Generar:** `node scripts/transporte/generar.mjs --raw <carpeta>/raw [ciudad …]`
4. **Leer el control de cada ciudad** (`controles/<ciudad>.md`). Qué mirar:
   - la etiqueta: ¿es como se mueve ahí un viajero?
   - ningún medio que la ciudad no tiene; ninguna línea turística entre los barcos;
   - el tren: pocas líneas y con sentido (si aparecen decenas, son variantes que no se juntaron: es la regla, no la ciudad);
   - «Lo que no entró»: que no haya quedado afuera algo que el viajero usa;
   - **«Saltos» (v58.55):** cada salto que dice «se corta» es una línea que no se va a ofrecer para cruzar ese pedazo. Si las dos estaciones son
     paradas seguidas de verdad y se sabe con seguridad, se confirma en `ajustes.mjs` (`seguidas`, con motivo); si no, se deja cortado;
   - los nombres: ninguno con número de vía o andén, ninguna estación repetida con otro nombre, ninguna que no sea de pasajeros
     (`tests/unit/transporte.test.mjs` lo controla sobre los datos cargados: sumar ahí lo que aparezca).
5. **Si algo está mal:** primero se pregunta si es una regla general (se cambia `armar.mjs`, con su prueba primero). Solo lo que OpenStreetMap
   no distingue va a `ajustes.mjs`, con motivo. Si una ciudad parece pedir lógica propia o un tope más flojo, se frena y se consulta a Franco.
6. **Probar:** `node tests/unit/transporte.test.mjs`, armar (`node scripts/build-docs.mjs`) y `bash scripts/dev/verificar.sh pantalla --solo=t72 --forzar`.
7. **Mirar el mapa de verdad** en dos o tres ciudades de la tanda (las pruebas usan un mapa de fondo de mentira).
8. Commit con rutas explícitas: `src/data/transporte/`, `scripts/transporte/controles/`, `src/data/transporte-etiquetas.js` y, si cambió, `ajustes.mjs`.

## 5. Casos conocidos y límites

- **París:** de los trenes entran los RER A–E y la línea L. Los demás Transilien no dicen que son de cercanías en OpenStreetMap y quedan afuera.
  Varias estaciones del RER D quedan sin línea. «Montparnasse-Bienvenüe» y «Stalingrad» son dos estaciones de metro cada una (sus andenes están a
  350 m y 260 m, más que los 250 m de la regla): cada una muestra sus líneas.
- **Venecia:** las líneas 4.1, 4.2, 5.1, 5.2, 12 y 13 no tienen sus paradas anotadas: sus muelles entran como terminales sin línea, y
  «Fondamente Nove» muestra menos líneas de las que tiene (por eso la nota de la ventanita). **Burano queda fuera de la caja de la ciudad**
  (470 m; la caja es la del importador, `cajaDe`, y la comparten otras etapas): está Mazzorbo, no Burano.
- **Londres:** 41 líneas de tren (muchas de cercanías sin número, con el nombre de la empresa). El Overground (línea Lioness y otras) queda afuera:
  no dice su tipo de servicio. De los terminales de barco sin línea, dos de paseos se sacaron en `ajustes.mjs`; queda «Trinity Buoy Wharf», dudoso.
- **Berlín:** el S-Bahn va como «Metro» junto con el U-Bahn (así está anotado: `light_rail`). «Betriebshof Weißensee» (tranvía, sin línea) parece una cochera,
  pero está anotada como parada. Varias estaciones del norte de la U6 quedaron sin línea.
- **Madrid:** una línea de media distancia anotada como cercanías se sacó en `ajustes.mjs`.
- **Bergen (v58.61):** el Bybanen (tren ligero) sale como «Metro 1» y «Metro 2» y la etiqueta es «metro u ómnibus»: es la regla de siempre
  (`light_rail` → metro, como el S-Bahn de Berlín), pero en Bergen nadie le dice metro. **Queda para decidir con Franco cómo nombrar el tren ligero.**
  Se sacaron a mano (`ajustes.mjs`) las tres relaciones de la obra de la línea 2 y tres apeaderos de la vieja línea de Voss, por donde hoy solo
  pasa el tren de vapor del museo. El tranvía de museo («Museumslinjen») sale por la regla nueva. El Fløibanen está guardado como un lazo de una
  sola mano (sube directo y baja con paradas): de abajo a Fløyen cuenta 1 parada.
- **Zermatt, Grindelwald y Lauterbrunnen (v58.61):** casi todo son teleféricos y trenes de montaña. Los trenes (Gornergrat, Wengernalp, el de
  Mürren) quedan sin línea porque no dicen su tipo de servicio, así que sus estaciones muestran «No tenemos cargadas las líneas…»; «Gornergrat»
  ni siquiera está como estación (solo como parada del recorrido que no entró). Los teleféricos de Zermatt no tienen recorrido anotado en
  OpenStreetMap (30 estaciones sin línea). «Birg» (Schilthornbahn) no tiene nombre y la estación de arriba del Schilthorn se llama «Skyline View
  Platform»: así están en OpenStreetMap. **Cómo se sube a cada lugar no sale de acá sino de `scripts/subidas/`** (ver su LEEME).
- **Ciudades que no usan letras latinas (Atenas, Sofía…):** lo crudo ya guarda `name:es`, `name:en` e `int_name`, pero **todavía no está decidido
  cómo se muestra el nombre** (hoy sale el de `name`, en su alfabeto). Decidirlo con Franco antes de cargar la primera.
- **Una estación le gana el toque a un paseo a pie** si se toca justo donde están los dos.
- **Parte B, la dirección puede quedar incompleta en ramales:** si un ramal está contenido en otro más largo, se nombran solo las puntas del
  largo (RER A hacia el este: dice «Boissy-Saint-Léger» y no «Marne-la-Vallée»). No manda a un tren equivocado, pero puede hacer dejar pasar uno
  que también servía. Y cuando no se sabe la punta de un ramal, la dirección de ese ramal no se dice.
- **Parte B, saltos cortados (ver «Cortes»):** quedan cortados el C-7 de Madrid (Ramón y Cajal–Pozuelo) y el tranvía 2 de Londres (Avenue
  Road–Morden Road), que salen y vuelven a entrar de verdad. También, por las dudas, varios trenes de Londres (Elizabeth entre Liverpool Street y
  Stratford, Southeastern, SWT, SN3.8, TL10), el barco 14 y el tranvía T1 de Venecia: esos tramos no se ofrecen. Los confirmados a mano como
  seguidos están en `ajustes.mjs` (S25 de Berlín, Fertagus de Lisboa, Metropolitan y Elizabeth de Londres, C-10 de Madrid, RER B de París).
- **Parte B, un salto «casi» raro no se corta:** el corte pide más de 3 veces lo normal de la línea. El tren SWT de Londres (lazo de Kingston) une
  «Norbiton» con «North Sheen» (5,9 km contra un umbral de 6,0) y la app cuenta «1 parada» donde hay unas 8; lo mismo, por una parada, en Raynes
  Park–Norbiton y en el ML2 de Madrid (Dos Castillas–Pozuelo Oeste). No toca a ningún par de lugares del catálogo. Con 2,5 veces se cortaría, pero
  también tramos de verdad del metro (Central, Piccadilly, DLR): 35 saltos en vez de 20, casi todos para confirmar a mano. Mejora pendiente: poder
  cortar a mano en `ajustes.mjs`.
- **Parte B, el Elizabeth de Londres entre «London Liverpool Street» y «Stratford» está bien cortado:** ese salto es del recorrido por la estación
  vieja de superficie; el recorrido por Whitechapel quedó entero.
- **Parte B, paradas que quedan «solo de ida» por un hueco de OpenStreetMap:** si a un recorrido le falta una parada en un sentido, la app no ofrece
  llegar ahí en ese sentido (sí salir). Pasa en «Parc de Sceaux» (RER B), «West Finchley» (Northern), «Highams Park», «Shortlands» y «Mehrower
  Allee», todas en el borde. Es callar, no mentir.
- **Parte B, una línea con un solo recorrido anotado se supone de ida y vuelta** (salvo los lazos). Si en la realidad es de una sola mano, la app
  puede ofrecerla al revés: es un dato que falta en OpenStreetMap.
- **Parte B, las puntas se muestran como están en OpenStreetMap,** con sus erratas («(Asnières-Genevilliers) Les Courtilles»).
- **Parte B, los minutos no son los de la línea:** con una combinación y bastante caminata el viaje real puede tardar más que lo que dice el tramo.
  Medido: la cuenta gruesa del recorrido da, de mediana, unos 5 minutos más que el armado en París (1 en Londres, 4 en Madrid y Berlín, 7 en
  Lisboa). Cuando la diferencia pasa los 10 minutos, el bloque lo avisa (sección 3b). El arreglo de fondo es la parte C.
- **Parte B, las estaciones del viaje suelen quedar debajo del pin del lugar** (están pegadas): se ven al acercar el mapa.
- **Parte B, Berlín:** el S-Bahn sale como «Metro S3» (viene de la parte A: está anotado como `light_rail`).
- **Líneas sin número:** se nombran por lo que su nombre dice antes de los dos puntos; en una estación, dos que se llaman igual se muestran una vez.
- **Los datos son los de OpenStreetMap del día en que se bajaron** (la fecha está en cada archivo). Una estación nueva o cerrada después no se entera.
- **Lo crudo de las 10 primeras ciudades se bajó antes de guardar `disused`, `abandoned`, `name:es`, `name:en` e `int_name`:** en ellas «fuera de
  servicio» sale solo por el nombre o el operador. Si se vuelven a bajar, sus datos pueden cambiar un poco: leer el control otra vez.
- **Estaciones gemelas:** OpenStreetMap a veces tiene dos nodos para una estación (París «Paris Austerlitz» y «Paris Austerlitz RER», a 79 m; Berlín
  «U Potsdamer Platz»; Lisboa «Campolide-A»). Una lleva las líneas y la otra queda sin ninguna, con la nota «No tenemos cargadas…».
- **Las estaciones no se pueden recorrer con el teclado** (son parte del dibujo del mapa, como las del mapa de fondo).
- **Paradas de ómnibus:** se bajan (están en lo crudo, con nombre y lugar) pero no van a la app todavía.
- `src/data/transporte-etiquetas.js` va en el paquete principal: unas pocas decenas de bytes por ciudad. Con las ~250 serán unos 10 KB.

## 6. Estado y lo que sigue

- **Hecho (v58.54, parte A):** 10 ciudades — Berlín, Brujas, Hallstatt, Innsbruck, Lisboa, Londres, Madrid, Oporto, París y Venecia.
- **Hecho (v58.55, parte B):** cada tramo en transporte dice la línea y las estaciones (sección 3b). **No tocó el motor.**
- **Hecho (v58.61):** 4 ciudades más — Bergen, Grindelwald, Lauterbrunnen y Zermatt (14 en total), con tres reglas generales nuevas (sección 2):
  el funicular o teleférico con código, la parada sin nombre en la punta y el tranvía de museo. Las 10 ciudades anteriores no cambiaron.
- **Ómnibus:** la versión que sigue (mostrar la parada más cercana, con el aviso de verificar qué ómnibus tomar).
- **Carga de las ~240 ciudades restantes:** por tandas, en otros hilos y con un modelo más barato (pedido de Franco).
- **Hecho (v58.58, Caminatas 5B):** la caminata hasta las estaciones suma al total «A pie» del día y al aviso de los días que superan el máximo
  (sección 3c). El motor solo la anota (con el OK de Franco del 27/12/2026); **el armado no cambia**.
- **Hecho (v58.59, Caminatas 6A):** el planificador ordena los días por cansancio con el total «A pie» de cada uno (los días 3, 6 y 9 del
  viaje son los que menos se caminan; `src/lib/reparto.js`). Ese total incluye la caminata hasta las estaciones, así que cargar las estaciones
  de una ciudad o tocar `lineas.js` puede cambiar **qué día va primero**. No cambia qué lugares se eligen, los tramos, los minutos ni el orden
  dentro del día.
- **Lo que queda de la parte C:** que el armado reparta tramos por las estaciones (no sirve sin ómnibus: ver 3c), minutos según la línea y
  vaporetto en Venecia con distancias a pie reales. **Toca el motor:** necesita el OK de Franco y su línea `Aprobado-por-Franco` en cada commit.
- **Caminatas 5:** «¿Cómo te vas a mover?» (auto alquilado, niveles 1 y 2).

La definición completa y las decisiones están en el documento «Belanco · Caminatas 4 · Paradas y estaciones» (Claude Docs).
