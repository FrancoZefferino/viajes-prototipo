# Paseos a pie generados: cómo funciona y cómo se extiende

Estado: v58.46 (23/12/2026). Este documento es la referencia única del sistema de paseos a pie generados. Está escrito para que
otra sesión pueda sumar ciudades **sin cambiar los criterios y sin escribir lógica nueva por ciudad**.

**Si llegás de un hilo nuevo, empezá por la sección 14**: dónde estamos, qué ciudades faltan, qué decisiones esperan a Franco y los
primeros pasos. No hace falta la conversación anterior ni el Proyecto de Claude.

Si algo de acá contradice al código, manda el código: avisarle a Franco y corregir este documento en la misma versión.

## 0. Lo esencial en una página

1. **Ya hay un solo generador para todas las ciudades.** `scripts/paseos/` no tiene ni una línea que dependa de una ciudad. Lo que
   cambia de una ciudad a otra es **contenido** (su archivo de definiciones), no lógica. Sumar una ciudad es escribir un archivo de
   datos y correr los mismos pasos. Si para una ciudad parece hacer falta tocar el generador o un límite, es una señal de alarma:
   se frena y se le consulta a Franco.
2. **Cada paseo sale de una definición** (`scripts/paseos/definiciones/<ciudad>.mjs`) que escribe una persona o una sesión: por dónde
   pasa (anclas), qué dice (texto propio) y de dónde sale cada hecho. Kilómetros, minutos, recorrido y resumen **se calculan**; nunca
   se escriben a mano.
3. **Ninguna coordenada sale de memoria.** Un ancla es una referencia a un dato ya bajado (`b:`, `wd:`, `osm:`).
4. **El recorrido se pide una sola vez**, desde GitHub Actions, al servicio público de rutas a pie de OpenStreetMap, y queda guardado
   en el paseo (`traza`). La app lo dibuja sin pedir nada a internet.
5. **Un paseo con una falla no se genera.** Uno con avisos se genera igual: el paseo no lleva ninguna marca, los avisos quedan en su
   registro y el informe lo lista como «DUDOSO»; se mira con más cuidado. No se aflojan los
   límites para que un paseo pase: se corrige la definición o se descarta el paseo. Una ciudad puede quedar con un paseo o con ninguno.
6. **Los archivos generados no se editan a mano**: `src/data/paseos/<ciudad>.js` y `scripts/paseos/controles/<ciudad>.json`. Una prueba
   (`tests/unit/paseos-datos.test.mjs`) vuelve a controlar cada paseo publicado y lo detecta.
7. **Fuentes permitidas:** OpenStreetMap, Wikidata y Wikivoyage (solo como referencia: no se copia ni se traduce). **No** Komoot,
   AllTrails ni Wikiloc.
8. **Los controles miden forma, no verdad ni belleza.** Que un paseo sea lindo, que el texto sea cierto y que el servicio de rutas no lo
   haya mandado por una avenida fea no lo comprueba ninguna prueba: para eso está la hoja con el mapa real (`hoja.py`) y la lectura de
   cada hecho contra su fuente. Ese paso es obligatorio y es manual.
9. **El motor de armado no se toca** (`src/lib/autoplan.js`, `optimizer.js`, `routing.js`). Todo lo de paseos vive fuera de él. En este
   documento «generador» es `scripts/paseos/`; «motor» es siempre el planificador protegido.
10. Publicar sigue las reglas de siempre (`CLAUDE.md`): una versión por vez, regresión completa, revisión independiente y OK de Franco.

## 1. Arquitectura

### 1.1 El camino de un paseo

```
 (persona o sesión)                 (GitHub Actions → rama importador-datos, carpeta raw/)
 definiciones/<ciudad>.mjs ──┐      paseosf: raw/paseos/<ciudad>.osm.json  (calles, plazas, miradores, senderos…)
   anclas, texto, hechos     │               raw/paseos/<ciudad>.wv.json   (artículos de Wikivoyage, referencia)
                             │      paseost: raw/paseos/<ciudad>.rutas.json (el recorrido crudo de cada paseo)
                             │      (de antes) raw/<ciudad>.wd.json, raw/<ciudad>.osmn.json
                             ▼
                    scripts/paseos/generar.mjs  (sin internet; determinista)
                      anclas.mjs  → resuelve cada referencia contra lo bajado
                      geo.mjs     → traza, resumen, retroceso, solape, pasadas
                      controles.mjs → fallas, avisos, valores medidos
                             │
        ┌────────────────────┴─────────────────────┐
        ▼                                          ▼
 src/data/paseos/<ciudad>.js              scripts/paseos/controles/<ciudad>.json
 (lo que entra a la app)                  (el rastro: anclas resueltas, valores, avisos, huella del crudo)
        │
        ▼  scripts/ciudades-fuente.mjs (rawOf: walks = escritos a mano + generados)
        ▼  scripts/ciudades-build.mjs / build-docs.mjs → docs/ciudades/<id>.<huella>.js
        ▼
 La app:  src/data/index.js (asItem: un paseo es un lugar con cat 'paseo')
          src/lib/traza.js  (qué línea se dibuja; qué paseos quedan fuera de la búsqueda del armado)
          src/map.js, src/main.js (dibujo, pestaña, ficha, asistente)
          motor (sin tocar): usa `path`, parte el paseo en tramos y lo puede invertir
```

### 1.2 Archivos

| Archivo | Qué hace | ¿Depende de la ciudad? |
|---|---|---|
| `scripts/paseos/definiciones/<ciudad>.mjs` | Lo único que se escribe por ciudad: paseos (`export default`), `CALLES`, `EXTRAS` | **Sí: es el contenido** |
| `scripts/paseos/anclas.mjs` | `resolver(ref, datos)`, `cargarDatos(rawDir, ciudad)`, `lugaresDe(ciudad)` | No |
| `scripts/paseos/geo.mjs` | `trazaDe`, `resumenDe`, `simplificar`, `retroceso`, `solape`, `pasadas`, `indicesDe`, `largoKm`, `distM`, `alturaKm`, `entreM` | No |
| `scripts/paseos/controles.mjs` | `LIMITES`, `minutos`, `controlarTexto`, `controlar` | No (usa `walkFactor` de la ciudad) |
| `scripts/paseos/generar.mjs` | `armarPaseo`, `generarCiudad`, `fuenteDe`; línea de comandos | No |
| `scripts/paseos/explorar.mjs` | Herramienta para elegir anclas mirando lo bajado. No decide nada | No |
| `scripts/paseos/hoja.py` | Cada paseo sobre el mapa real, con texto, números y avisos (HTML y PDF). Documento de trabajo | No |
| `scripts/paseos/controles/<ciudad>.json` | Registro generado: anclas con su distancia, lugares nombrados, hechos, valores, avisos, huella y fecha del crudo | Generado |
| `src/data/paseos/<ciudad>.js` | Generado: `export const PASEOS = [...]` | Generado |
| `scripts/importador/descargar.mjs` | Etapas `paseosf` y `paseost`; `WV_TITULOS` (artículos de Wikivoyage por ciudad) | `WV_TITULOS` sí (ver 8) |
| `.github/workflows/importador.yml` | Corre las etapas (lista cerrada) y sube `raw/` a la rama `importador-datos` | No |
| `scripts/ciudades-fuente.mjs` | `paseosGenerados(id)`, `rawOf(id)`: suma los generados después de los escritos a mano | No |
| `src/data/manuales.js` | Lugares escritos a mano de 11 ciudades. Desde la v58.39 no queda ningún paseo a mano: todas con `walks: []` | Sí (lo viejo) |
| `src/lib/traza.js` | `trazaCoords(it, byId)`, `paseosFueraDelArmado(perDay, lugares)` | No |
| `src/map.js` | `walkCoords` usa la traza si existe; `walkLine(id)` para pruebas y hoja | No |
| `src/main.js` | `pedirRutaPaseo`, pestaña sin paseos, `fuentesPaseo`, `?revisar`, `exclude` del asistente | No |
| `scripts/ids-fixture.mjs`, `tests/unit/fixtures/etapa-N.json` | Huellas e ids publicados por etapa | Una etapa por versión |

## 2. Los datos

### 2.1 La definición (lo que se escribe)

```js
export const CALLES = [];   // calles que hacen falta y no vinieron: por nombre exacto de OpenStreetMap
export const EXTRAS = [];   // elementos por número: 'w123', 'n45', 'r6'

export default [
  {
    id: 'w-<ciudad>-<nombre-corto>',     // minúsculas, números y guiones. La ciudad es su id sin signos
    nombre: '…',                          // 8 a 70 caracteres
    wiki: 'Título de Wikipedia en inglés',// opcional: de ahí sale la foto. Tiene que figurar en lo bajado (ver 3.6)
    anclas: ['b:wd-Q…', 'osm:w…@0.25', 'wd:Q…', 'osm:n…'],   // 3 o más, en el orden en que se camina
    desde: '…', hasta: '…',               // 2 a 40 caracteres cada uno, distintos
    dir: 'rec',                           // solo si el consejo recomienda un sentido o un momento del día
    desc: '…',                            // 120 a 420 caracteres
    tip: '…',                             // 10 a 220 caracteres
    nombra: ['b:…', 'wd:…', 'osm:…'],     // cada lugar que el texto nombra (se mide su distancia al recorrido)
    hechos: [{ dato: '…', fuente: 'osm:w123' | 'wikidata:Q42' | 'wikivoyage:en:Oslo/Sentrum' }],   // al menos uno
    refs: ['Wikivoyage', 'Wikidata'],     // opcional; si está, tiene que coincidir con lo que citan los hechos
    deSiempre: true,                      // SOLO en un paseo de los 72 de siempre que se revisa (ver 9.2). Nunca en uno nuevo
  },
];
```

El **orden** de la lista importa tres veces: es el orden en que la app lista los paseos, es la importancia que les da el planificador
(el primero pesa más) y decide qué paseo se descarta cuando dos se superponen (cae el segundo).

### 2.2 Las anclas (`anclas.mjs`)

| Forma | Qué punto es |
|---|---|
| `b:<id>` | Un lugar de Belanco de esa ciudad (sus coordenadas) |
| `wd:Q…` | Una fila de Wikidata ya bajada (`raw/<ciudad>.wd.json`) |
| `osm:n…` | Un nodo de OpenStreetMap |
| `osm:w…` / `osm:r…` | Si es una línea abierta, su punto medio; si es un área (línea cerrada) o una relación, su centro |
| `osm:w…@0.25` | El punto a esa fracción (0 a 1) del largo de la vía. Solo en vías que traen su recorrido |

Una referencia que no está en lo bajado, o una coordenada suelta, es un error que la nombra. `cargarDatos` es la **única** lectura de
las fuentes: la usan el trazado (`paseost`) y el generador, así un ancla no puede resolverse distinto en un paso que en otro.

### 2.3 El paseo generado

Campos, en este orden fijo: `id, name, wiki, km, visit, desc, tip, desde, hasta, [dir], [deSiempre], fuentes, path, traza`.

- `traza`: el recorrido completo, `[latitud, longitud]` con 5 decimales, hasta 250 puntos. Es lo que se dibuja.
- `path`: el **resumen**, de 3 a 12 puntos que son puntos de la traza (los mismos, en orden, con el primero y el último). Es lo que usa
  el motor. Existe porque con la traza entera el armado se vuelve lento.
- `km`: largo de la traza, con 2 decimales. `visit`: minutos por fórmula (3.3).
- `fuentes`: qué referencias citan los hechos, además de OpenStreetMap (que se nombra siempre): `Wikivoyage` y/o `Wikidata`.
- `wiki`: el título con guiones bajos; si la definición no lo trae, queda `null` (el campo figura igual).
- Nada del andamiaje entra a la app: ni anclas, ni hechos, ni lugares nombrados (viven en el registro).

### 2.4 El registro de controles

Por cada paseo: `anclas` y `nombrados` resueltos (ref, nombre, lat, lng, distancia a la traza), `hechos`, `valores` medidos, `avisos` y
`ruta` (`sha256` de la respuesta cruda, `pedido`, `cuando`, `distanciaM`). Más `descartados: { id: [fallas] }`. Con el registro, la prueba
de datos vuelve a correr todos los controles sin necesitar `raw/`.

## 3. Algoritmos, reglas y parámetros

### 3.1 Descargas

**`paseosf <ciudad…>`** (fuentes). Una consulta a Overpass por ciudad, dentro de la caja de la ciudad (`cajaDe`: el círculo del
importador con 8 % de margen), con `timeout:170`:

- vías con nombre de tipo `pedestrian, footway, path, steps, living_street, track, cycleway`; puentes y muelles con nombre;
- toda vía con nombre a 300 m o menos de cada lugar de Belanco (sin autopistas ni vías en obra);
- las calles de `CALLES` (nombre exacto) y los elementos de `EXTRAS`;
- rutas a pie señalizadas con nombre (`route=foot|hiking`) con la lista de sus tramos, y esos tramos aunque no tengan nombre;
- por su centro: miradores (con o sin nombre) y, solo si tienen nombre, plazas, parques y jardines, esculturas y atracciones, sitios
  históricos (sin placas ni piedras de tropiezo) y fuentes.

De cada elemento se guardan solo las etiquetas de `ETIQUETAS_PASEOS`. Se prueba cada espejo de Overpass hasta 3 vueltas; cada pedido
espera 185 s (`ESPERA_PASEOS_MS`), cada ciudad tiene hasta 11 minutos y la etapa entera, 45. De Wikivoyage se bajan los artículos de
`WV_TITULOS[ciudad]` en español y en inglés (si la ciudad no figura, el artículo con su nombre), con revisión, fecha y licencia.
Si OpenStreetMap no responde, se conserva el archivo anterior.

**`paseost <ciudad…>`** (trazados). Un pedido por paseo, uno por segundo como mucho, a
`routing.openstreetmap.de/routed-foot/route/v1/driving/<lng,lat;…>?overview=full&geometries=geojson` (el mismo servicio que usa la app
de respaldo). Solo se piden los pendientes (`rutasPendientes`): los que no tienen recorrido, los que cambiaron de anclas, aquellos
donde un ancla cambió de lugar (1e-6 grados o más) y los que no dieron recorrido. Lo que ya no está definido se borra del archivo.
Dos comportamientos a tener presentes al leer el registro de la corrida:

- Un paseo con un ancla que no se resuelve **no se pide** («no se pide <id> · motivo») y **sale del archivo**, aunque tuviera un
  recorrido anterior. Se arregla el ancla y se corre de nuevo.
- Una respuesta que no es `Ok` se guarda tal cual y se vuelve a pedir en la corrida siguiente.

Una ciudad nombrada que no existe en `scripts/importador/ciudades.mjs` se descarta **en silencio**: la corrida termina bien sin haber
hecho nada. Mirar siempre que el registro nombre a la ciudad.

Sin nombrar ciudades, las dos etapas toman solo las que tienen archivo de definiciones. Nombrándola, `paseosf` sirve para una ciudad que
todavía no lo tiene (es lo normal: primero se bajan las fuentes y después se escribe).

### 3.2 De la respuesta a la traza (`geo.mjs`)

1. `trazaDe`: pasa a `[lat, lng]`, redondea a 5 decimales, saca puntos repetidos seguidos y simplifica con Douglas–Peucker a **4 m** de
   tolerancia y **250 puntos** como mucho (si no alcanzan, quedan los que más forma dan). Siempre deja al menos 3 puntos.
2. `resumenDe`: la misma simplificación sobre la traza, a **10 m** y **12 puntos** como mucho; mínimo 3. Devuelve los mismos puntos
   de la traza, no copias: por eso `traza.js` puede ubicar cada punto del resumen dentro de la traza.
3. Todo se mide en el mismo plano local que usa la app (`pathLenKm` y `projectOnPath` de `src/lib/utils.js`): los km del generador son
   los que la app muestra y reparte.

### 3.3 Kilómetros y minutos

- `km = +pathLenKm(traza).toFixed(2)`.
- `visit = max(10, redondeo a 5 de (km / 2,3 × 60 × walkFactor))`. Son 2,3 km/h: paso de paseo con paradas. `walkFactor` es el factor de
  cuestas de la ciudad en `src/data/cities.js` (1 si no tiene; Oporto 1,25). **Es una estimación**: nunca se presenta como dato medido.

### 3.4 Controles geométricos (`controles.mjs`, `LIMITES`)

Cada franja es `[aviso, falla]`.

| Control | Aviso | Falla | Cómo se mide |
|---|---|---|---|
| Cantidad de anclas | — | menos de 3 | |
| Separación entre anclas seguidas | > 1,0 km | > 1,2 km | línea recta |
| Ancla a la traza | > 25 m | > 40 m | distancia al punto más cercano de la traza |
| Puntas | — | > 60 m | la traza empieza en la primera ancla y termina en la última |
| Orden de las anclas | — | fuera de orden | ver «pasadas» abajo |
| Rodeo entre anclas seguidas | > 1,3 | > 1,5 | km recorridos entre las dos / línea recta (con piso de 150 m) |
| Retroceso | ≥ 5 % | ≥ 8 % | parte del recorrido que pasa otra vez por donde ya pasó |
| Largo | a menos de 0,1 km de un límite | < 0,8 km o > 5,5 km | largo de la traza |
| Principio y fin | < 400 m | < 300 m | línea recta entre las puntas (menos es casi un circuito) |
| Lugar nombrado a la traza | > 100 m | > 150 m | cada referencia de `nombra` |
| Superposición con otro paseo de la ciudad | ≥ 30 % | ≥ 40 % | el mayor de los dos sentidos |
| Traza contra el servicio | — | > 3 % | largo de la traza frente a la distancia que informó el servicio |
| Traza | — | > 250 puntos, > 5 decimales, repetidos seguidos | |
| Resumen | — | fuera de 3–12, un punto que no es de la traza, otro orden, otras puntas | |
| km y minutos | — | no coinciden con la traza y la fórmula | |

Detalles que importan:

- **Retroceso** (`retroceso`): muestras cada 10 m; una cuenta si queda a menos de 12 m de otra muestra de 80 m antes o más. Es la misma
  medida que la revisión de caminatas de la app (`retrace` en `routing.js`); una prueba comprueba que dan prácticamente lo mismo
  (tolera 1,2 puntos porcentuales: las dos usan constantes del plano apenas distintas).
- **Superposición** (`solape`): muestras de un paseo cada 25 m que quedan a 30 m o menos del otro. Se mira desde los dos: un paseo corto
  metido entero dentro de uno largo también es repetir. Solo se compara con los paseos **generados antes** en la misma ciudad.
- **Pasadas** (dónde «pasa» el recorrido por un ancla): `pasadas(traza, ancla, max(40, d + 5))` da cada vez que la traza se acerca al
  ancla. Valen las que no retroceden respecto del ancla anterior (5 m de margen); de esas, la primera que queda a 10 m o menos
  (`pasadaMargenM`) de la más cercana. Así, en un zigzag de rampas, no cuenta la rampa de abajo que pasa cerca antes de llegar. Si el
  recorrido pasa dos veces por el ancla misma, vale la primera y la vuelta se sigue contando como rodeo.
- **Rodeo**: se mide **entre anclas seguidas**, no sobre el paseo entero. Una vuelta de 1,56 veces en un tramo falla aunque el total dé 1,19.

### 3.5 Controles de texto (`controlarTexto`)

- Obligatorios: nombre, principio, final, descripción y consejo. Sin espacios al borde, dobles espacios, saltos de línea, tabuladores ni `<` `>`.
- Largos: nombre 8–70, descripción 120–420, consejo 10–220, puntas 2–40. Principio y final no pueden llamarse igual.
- **Prohibido en cualquier campo**: precios («€», «gratis», «precio», «tarifa», «de pago», «cuesta 3…»), horarios («10:30», «abre»,
  «cierra», «horario», «los lunes»), distancias («2 km», «300 m», «tres cuadras») y duraciones («40 minutos», «media hora»). Esos
  datos se vencen o viven en los campos del paseo. La lista exacta está en `PROHIBIDO` (`controles.mjs`).
- **Sentido**: si el consejo aconseja dónde empezar o terminar, un sentido o un momento del día («empezá», «terminá», «atardecer», «de
  noche», «por la mañana»…), el paseo tiene que declarar `dir: 'rec'`. Contar dónde «empieza» o «termina» no es aconsejar.
- **El consejo tiene que ser cierto con el paseo en cualquier sentido**: el planificador puede darlo vuelta. Se rechaza siempre «este
  sentido», «este orden», «al revés», «subí», «bajalo». El sentido se nombra por sus puntas: «conviene hacerlo de la estación hacia el palacio».
- `dir` solo admite `'rec'`. `deSiempre` solo admite `true`.

### 3.6 Fuentes y hechos (`generar.mjs`)

- Cada hecho lleva una fuente que se puede ir a mirar en lo bajado: `osm:<n|w|r><número>` (tiene que estar en los elementos bajados),
  `wikidata:Q…` (una fila bajada o un lugar de Belanco con ese Q) o `wikivoyage:<es|en>:<título>` (un artículo bajado, en ese idioma).
  Cualquier otra forma descarta el paseo. Un paseo sin hechos se descarta.
- `fuentes` sale de lo que citan los hechos, en orden fijo. Si la definición trae `refs`, tiene que coincidir.
- `wiki` (la foto): el título tiene que figurar en los datos bajados (el título en inglés de una fila de Wikidata o el `wiki` de un
  lugar de Belanco). Conviene comprobar que ese artículo tenga foto principal.
- **Trazado viejo**: si el recorrido guardado se pidió con otras anclas, o un ancla cambió de lugar desde entonces, el paseo se descarta
  hasta pedirlo de nuevo.
- El generador es determinista: sin fechas de hoy ni orden al azar. Generar dos veces con lo mismo da exactamente lo mismo.

Para leer el informe sin ir al código, estos son **todos los motivos por los que un paseo se descarta** (cada uno aparece con su texto
en la consola, en el informe y en `descartados` del registro):

- de la definición: falta el id o un texto; `anclas`, `nombra` o `hechos` no son listas; un ancla o un lugar nombrado no se resuelve;
  sin hechos; un hecho con una fuente que no está en lo bajado o con otra forma; `refs` que no coincide con lo citado;
- del recorrido: «sin trazado» (todavía no se pidió), «trazado viejo» (otras anclas, o anclas que cambiaron de lugar), el servicio no
  contestó `Ok` o no dio recorrido;
- de los controles: cualquier falla de 3.4 o de 3.5, un id mal formado o repetido, `deSiempre` con otro valor que `true`, `fuentes`
  mal armadas, o un `wiki` que no figura en lo bajado.

### 3.7 Id

- Paseo nuevo: `w-<ciudad>-<nombre-corto>` (minúsculas, números y guiones), único en todo el catálogo.
- Paseo de siempre revisado: conserva su id (`w-sena`, `w-r-centro`) y lo declara con `deSiempre: true`.
- **Un id publicado no se cambia ni se saca sin el OK de Franco**: los viajes guardados apuntan a él.

## 4. Criterios geográficos: cómo se piensa un paseo

Los controles fijan estas decisiones de diseño. No son parámetros a ajustar por ciudad.

- **Lineal, de A a B.** No hay circuitos ni idas y vueltas: el motor trata un paseo como un tramo con principio y final, y lo encadena
  con lo que hay cerca de cada punta. Un mirador o un muelle sin salida va como principio o como final, no en el medio.
- **Entre 0,8 y 5,5 km.** Los 486 publicados van de 0,80 a 4,81 km (mediana 1,31 km). Un recorrido más largo se parte en dos paseos.
- **Camina por donde se camina.** Las anclas van sobre calles peatonales, senderos, puentes y plazas (`osm:w…@fracción`), no en el
  centro de un edificio: un lugar de Belanco (`b:`) suele quedar a decenas de metros de la calle y da aviso o falla de distancia. Tampoco en
  el centro de una plaza: el servicio la alcanza por un ramal y vuelve (ida y vuelta de unos 70 m); la plaza se nombra, no se ancla
  (v58.23, Museumplein: sin ese ancla quedó a 51 m del camino y el ramal desapareció). Lo mismo con una plaza peatonal dibujada como línea cerrada
  (v58.24, Rathausplatz de Melk): un ancla en el lado equivocado de su borde hace un ramal de unos 20 m; se ancla del lado por donde pasa el recorrido.
- **Anclas cada pocas cuadras.** El servicio elige el camino más corto entre dos anclas; para que vaya por la calle que se quiere se
  pone un ancla sobre ella. Los 44 de la v58.22 tienen entre 4 y 23 anclas; ocho de cada diez separaciones entre anclas seguidas están
  entre 65 y 300 m (mediana 125 m; la menor, 21 m; la mayor, 990 m). Más anclas no es mejor: cada una es un punto donde el servicio
  puede hacer una vuelta rara.
- **Lo que el texto nombra tiene que estar a la vista**: a 100 m o menos (hasta 150 con aviso). Un lugar más lejos no se nombra como
  parte del paseo.
- **Paseos distintos.** Dos paseos de una ciudad no comparten más del 40 % (30 % ya es aviso).
- **Cuántos por ciudad.** No hay cupo: los que la ciudad tenga y pasen. En la v58.21 quedaron entre 1 (Hallstatt) y 4 (Oslo, Florencia).
  Un candidato que no se puede contar sin inventar se deja afuera y se anota por qué en el encabezado de la definición.
- **Orden de la lista**: del más representativo al menos. En París se conservó el orden histórico (cortos y largos intercalados).

Qué hacer ante cada falla (siempre en la definición, nunca en `LIMITES`):

| Falla | Causa habitual | Arreglo |
|---|---|---|
| Ancla lejos de la traza | El ancla es el centro de un edificio, una plaza grande o un parque | Cambiarla por un punto de la vía (`explorar.mjs --cerca <ref>` da la fracción ya escrita) |
| Rodeo | Calle sin paso peatonal, ancla del otro lado de un río o de una vía, o vereda mal conectada en OpenStreetMap; un camino en herradura o con zigzags (Stefan-Zweig-Weg, Schlossberg de Graz) | Agregar un ancla intermedia sobre la calle buscada (en una herradura, una por tramo), o mover el ancla al puente o cruce real |
| Anclas fuera de orden | La lista no sigue el recorrido | Reordenar o sacar el ancla |
| Retroceso | Un ancla en un callejón o mirador sin salida | Moverla al cruce, o hacer de ese punto el principio o el final |
| Principio y fin cerca | El paseo es casi un circuito | Terminarlo antes, en otro punto de interés |
| Largo | Demasiado corto o demasiado largo | Estirar hasta otro punto de interés real, o partir en dos |
| Lugar nombrado lejos | El texto nombra algo que no está sobre el camino | Sacarlo del texto o acercar el recorrido |
| Superposición | Dos paseos por el mismo eje | Rediseñar uno o quedarse con uno solo |
| Traza contra el servicio > 3 % | Ver 6, punto 9 | No se disimula: se consulta |

## 5. Integración con la app y con el motor de armado

### 5.1 Cómo entra a los datos

`rawOf(id)` devuelve `walks = [...escritos a mano, ...generados]`. `registerCity` pasa cada uno por `asItem`: categoría `paseo`,
`lat/lng` = primer punto de `path`, `end` = último, abierto todo el día, sin entrada ni precio. Los campos nuevos (`traza`, `desde`,
`hasta`, `fuentes`, `dir`, `deSiempre`) viajan tal cual. `build-docs.mjs` arma `docs/ciudades/<id>.<huella>.js` (nunca a mano).

### 5.2 Qué cambia en la app cuando un paseo trae `traza`

- **Dibujo** (`map.js` → `trazaCoords`): entero, la traza; invertido (`…~inv`), la traza al revés; un tramo (`…#a-b`), la parte de la
  traza que le toca. No se pide ninguna ruta (`pedirRutaPaseo` no hace nada si hay traza).
- **Ficha**: «Recorrido trazado sobre OpenStreetMap» y las referencias (`fuentesPaseo`).
- **`?revisar`**: no lista ni pide los paseos con traza (ya se controlaron al generarlos).
- **Pestaña «Paseos a pie»**: cortos (menos de 2 km) y largos; si la ciudad no tiene, lo dice y explica cómo armar uno propio.
- **Asistente**: «Incluir paseos a pie» se habilita si alguna ciudad del viaje tiene paseos cargados.

### 5.3 Cómo los usa el motor (se describe para no romperlo; desde la v58.60, además, los pueblos; desde la v58.67, las reglas 5, 6 y 7; desde la v58.68, los paseos típicos)

- **Paseos típicos (v58.68).** Seis ciudades tienen una lista de paseos típicos, en orden de prioridad: `src/data/tipicos.js` (Madrid, París,
  Roma, Praga, Viena y Salzburgo; lista aprobada por Franco el 30/12/2026). **No va en las definiciones ni en los archivos generados**: es un
  dato aparte, así un paseo se puede regenerar sin tocarla. Si se pidieron paseos, la pantalla le pasa la lista al armado (`tipicos`) y esos
  paseos entran con los lugares principales, hasta uno por día (contando el típico que ya haya puesto la persona) y en el orden de la lista,
  dentro de la jornada normal; la mejora no los saca
  (`src/lib/zonas.js`, punto 11 de `autoplan.js`). Los demás paseos se siguen sumando como dice el punto que sigue. **Si se cambia el id de
  un paseo de esas ciudades, o se saca, hay que actualizar `src/data/tipicos.js`** (`tests/unit/zonas.test.mjs` falla si un id de la lista
  ya no es un paseo de su ciudad). Sumar una ciudad a la lista, o cambiar el orden, es contenido: con el OK de Franco.

- El motor **solo mira `path`** (el resumen), nunca la traza. Única excepción, desde la v58.60: en un pueblo, para saber si un lugar es «del
  paseo» (a 150 m o menos), `orderDay` mide contra la traza si la hay (`arrancaPorElPaseo`, `scripts/pueblos/LEEME.md` 3.3).
- Sin pedir paseos (`perDay.paseo` en 0), el planificador no elige ninguno. Pidiéndolos, entran como las tiendas (`FLEXC`): cada paseo va
  al día que ya pasa cerca, si no alarga el recorrido más de 2,5 km (`FLEX_MAX_KM`), prefiriendo los primeros de la lista.
- «Comparten camino» (`autoplan.js`): un lugar a 600 m o menos del `path` de un paseo (250 m en Venecia) conviene el mismo día; dos
  paseos cuyo `path` se pega en 40 % o más (puntos a 250 m), también.
- `makeBlocks` (`optimizer.js`): los lugares a 600 m del `path` (250 m en Venecia) se visitan durante el paseo, **solo** si son
  monumento, museo, parque, tienda o restaurante (`ONWAY_CATS`) y no tienen hora fija, y desde la v58.36 solo mientras lo caminado de más entre el
  primer tramo y el último no pase de 600 m o la mitad del largo del paseo (`DETOUR_KM`, `DETOUR_SHARE`; primero las más pegadas al trazado). El paseo se parte en **tramos**
  (`<id>#<km desde>-<km hasta>`, con 2 decimales, medidos sobre el resumen, mínimo 150 m; desde la v58.35, un final más corto que eso se suma al último tramo para que el paseo se recorra entero) con las paradas en el medio; cada tramo
  lleva su parte proporcional de km y minutos. Cada bloque tiene su alternativa **en sentido inverso** (`<id>~inv`; sus tramos son
  `<id>~inv#<desde>-<hasta>`, con los km medidos sobre el resumen invertido) y el motor elige la que conviene.
- Los lugares pegados a una punta se ordenan por el recorrido más corto hasta `MAX_TIDY = 7`.
- **Sin ida y vuelta (v58.67, regla 7 del diseño de paseos).** Cortar el paseo en el punto más cercano obliga a salir, llegar al lugar y volver
  por el mismo camino. `orderDay` busca primero el orden de siempre y, si algún paseo quedó cortado por un lugar a 100 m o más de su `path`
  (`PUNTA_MIN_KM`; lo que está sobre el paseo no se toca), vuelve a buscar el orden del día entero con ese lugar en cada punta del paseo
  (`ctx.puntas`: va con lo que ya estaba pegado a esa punta, en el orden de `tidyGroup`). Se prueban hasta 3 lugares por día (`MAX_PUNTAS`), del
  más alejado al más cercano, mientras entren en el tope de búsquedas de más (`busquedasDeMas`: en un día de 7 bloques, una sola variante, el
  lugar más alejado desde su punta más cercana; el tope es de búsquedas, no depende del reloj. Medido: los 63 días de 18 viajes reales, de 76
  a 86 ms entre todos; los peores casos buscados a propósito, de 82 a 403 ms con 6 bloques y de 287 a 660 ms con 7). Queda la variante si el día no cuesta más de 1 minuto de más en la cuenta del motor (`PARECIDO_MIN`: «si dan
  parecido, gana lo que no repite calle»), no empeora nada del horario (`empeoraElDia`, la vara de los pueblos) y no termina más de 1 minuto
  después (con `ctx.sigue`, ni un minuto: después viene otra ciudad). Las paradas del paseo son las mismas: solo cambia si una se visita
  cortándolo o desde una punta. En un **pueblo** la vara es el orden libre que quedó después del repaso y compiten los órdenes que arrancan
  por el paseo de todas las búsquedas (`enPuebloConRepaso`, `elegirEnPueblo`). El orden de antes del repaso se conserva si el nuevo cuesta
  más o empeora el horario, mientras el de antes siga cumpliendo la regla contra el orden libre nuevo. Consecuencia: hay días en los que
  arrancar por el paseo pasa a terminar más de 45 minutos después que el orden libre nuevo (o a dejar más minutos fuera de horario) y el
  día deja de arrancar por él. Medido el 31/12/2026: en días armados por la app no pasó (156 días en 6 pueblos, tres ritmos); en días
  armados a mano al azar pasa casi solo en Alberobello (51 de 400; ninguno en los otros pueblos en ese barrido: el Museo Casa Pezzolla
  hace esperar, y por el paseo el día terminaba 19:17 contra 17:31) y alguna vez en Rothenburg (16:40 contra 15:20). Contra la v58.66, en
  unos 134.000 días al azar la segunda revisión no encontró ninguno con más minutos fuera de horario; sí 18 de 60.620 días de pueblo en
  los que la cuenta del armado sube más de 1 minuto aunque el día termina antes. Es la regla de pueblos de siempre con una vara mejor, no
  una regla nueva; si Franco prefiere que en un pueblo el día arranque siempre por el paseo, es un cambio de regla aparte.
  `ctx.sinPuntas` apaga el repaso (solo lo usan las pruebas). Al final `rotular` vuelve a escribir «tramo k de n» según el orden elegido.
- **Sin rodeos inventados (v58.67, regla 6).** `baseLeg` no usa la ruta guardada de un tramo si es un rodeo inventado (`src/lib/rodeo.js`,
  `RODEO`). Tienen que cumplirse las cuatro cosas: 250 m o menos en línea recta, seis veces esa distancia o más, 600 m de más o más **y** que
  un cuarto o más de la ruta pase por donde ya pasó (`RODEO.vuelve`, medido con `retrace` de `routing.js`; sin la forma de la ruta no se
  descarta nada). El tramo queda como cualquier tramo sin ruta (línea recta × 1,3, «aprox.») y `map.js` lo dibuja derecho. Caso que lo
  motivó: de este tipo de corte a los Jardines de Sabatini, 90 m que el servicio devolvía como 1.278 m, con el 38 % repetido. Las distancias
  solas descartaban vueltas de verdad (revisión independiente, 31/12/2026): Venecia, Ca' Rezzonico → Palacio Grassi, 92 m en línea recta y
  924 m a pie por el Gran Canal, repite 0 m y se respeta. Barrido con el servicio real (902 pares cercanos de 58 ciudades): 9 cumplen las
  tres cuentas de distancia y ninguno repite camino; la segunda revisión pidió otros 291 tramos (de un corte de paseo a un lugar) y no se
  descartó ninguno. Límites conocidos: (1) ir y volver por el mismo camino de verdad quedaría subestimado: un muro largo con una sola
  puerta, o dos veredas paralelas a menos de 12 m con un solo cruce lejos (`retrace` cuenta como repetido lo que pasa a 12 m o menos de
  donde ya pasó); no apareció ninguno real. (2) Un rodeo inventado que no repite camino no se detecta, igual que antes de esta versión:
  en Lauterbrunnen, del corte del paseo a la Cascada de Staubbach hay 183 m en línea recta y el servicio devuelve 4.214 m sin repetir
  nada (la ruta se engancha a otra calle, a 157 m del lugar). Para otra versión: mirar cuánto se movió la punta al engancharse (`snap`). Las rutas reales que usan las pruebas están en
  `tests/support/rutas-reales.mjs`.
- **El paseo suma lo que tiene al paso (v58.67, regla 5; `src/lib/alpaso.js`, lo usa `autoplan.js`).** (a) En la cuenta de tiempo del armado
  (`tOf`), un lugar a 400 m o menos del `path` de un paseo del mismo día paga 3 minutos menos de traslado (`AL_PASO.min`; el motivo del 3, medido, está en el encabezado de `alpaso.js`); un lugar al paso de dos paseos
  cuenta una vez y el total del día no depende del orden en que se sumó. Nunca más lejos de lo que el orden del día mete en un paseo
  (`onwayKm`: en Venecia, 250 m) y nunca un lugar con entrada (tiene hora fija y el orden del día no lo mete en un paseo). (b) Con el armado ya elegido, lo rápido (visita de 20 min o
  menos) y gratis a 150 m o menos de un paseo del día entra aunque el viaje ya tenga el cupo de su tipo: hasta 2 por paseo, por importancia,
  de los 15 primeros de su tipo (el puesto es el del catálogo de la ciudad, no el de lo que quedó para elegir), si ese día abre, si la
  jornada tiene lugar, si no es de una subida y si no queda a 100 m o menos de algo que el viaje ya visita: en esos días, en un día que se
  completa o en otro día del viaje (la pantalla lo pasa en `yaVisita`). Los máximos **por día** se respetan (`dayCap`: estrictos, o con la holgura de siempre y su aviso «Por cercanía…»). El
  armado devuelve esos ids en `alPaso` y la pantalla lo dice al terminar («Sumé «…» porque queda al paso de un paseo de ese día…»; no dice
  «gratis»: `isFreePlace` incluye lo estimado). Lo sumado depende de su paseo: si el recorte del día compartido entre dos ciudades saca el
  paseo, lo sumado se va con él, y el aviso solo nombra lo que sigue en un día con su paseo (`alPasoVigentes`). Nada de esto corre si en el armado no puede haber un paseo de la app (`CON_PASEO`).
- **Pueblos (v58.60).** En las ciudades de `src/data/pueblos.js` el **paseo principal** (el que pasa a 150 m o menos por más lugares) entra
  siempre, aunque no se hayan pedido paseos: la pantalla se lo pasa al armado (`paseoFijo`), que lo fija en el primer día en el que entra, y
  `orderDay` arranca ese día por el paseo salvo que eso traiga un problema de horario o alargue el día más de 45 minutos. La regla, los datos y
  el procedimiento están en `scripts/pueblos/LEEME.md`. **Si se cambia, se suma o se saca un paseo de una ciudad, o cambian sus lugares, hay que
  correr `node scripts/pueblos/generar.mjs`**: puede cambiar cuál es el paseo principal (`tests/unit/pueblos.test.mjs` falla si quedó viejo).

### 5.4 El puente entre los dos: `src/lib/traza.js`

- `trazaCoords(it, byId)`: el motor mide los tramos en km **sobre el resumen**; acá se pasan a km **sobre la traza**: exacto en cada punto
  del resumen y proporcional entre dos. Si el recorrido pasa dos veces por un punto, gana la pasada más cercana a los km que trae el id
  del tramo. Un extremo está «sobre» el resumen si queda a menos de 2 m. Si un punto del resumen no estuviera en la traza (no debería:
  lo comprueba la prueba de datos), reparte por regla de tres en vez de romperse. Devuelve `null` si el paseo no trae traza.
- `paseosFueraDelArmado(perDay, lugares)`: cuando **no** se pidieron paseos, devuelve los ids de los paseos con traza (ni propios ni
  `deSiempre`) y `main.js` los pasa en `exclude`. Motivo, medido en la v58.21: aunque no los elija, el planificador compara cada paseo
  con cada lugar en cada reparto, y una ciudad con paseos llegaba al mismo itinerario con más cálculo (8 % a 24 % según el comentario
  del código; 6 % a 16 % según la medición anotada en el commit `c1cfebb`). Sacarlos no cambia el resultado: lo comprueba una prueba.

## 6. Diferencias con la versión anterior

| | Hasta la v58.20 (escritos a mano) | Desde la v58.21 (generados) |
|---|---|---|
| De dónde sale el recorrido | 6 a 10 coordenadas escritas a ojo en `src/data/<ciudad>.js` | Anclas que son referencias a datos bajados; el recorrido lo calcula un servicio de rutas |
| Cuándo se traza | Cada vez, en el teléfono del usuario (función `walk-route` o el servicio público) | Una vez, en GitHub Actions; queda guardado en `traza` |
| Sin conexión o con el servicio caído | Línea recta entre los puntos | El recorrido real, siempre |
| Kilómetros y minutos | Escritos a mano | Medidos sobre la traza y calculados por fórmula |
| Control de calidad | `?revisar` a mano, después de publicar; la app salteaba puntos si la ruta volvía sobre sí misma | Controles automáticos antes de generar; un paseo con una falla no existe |
| Texto | Libre, con horarios y consejos sin fuente | Propio, sin precios, horarios, distancias ni duraciones; cada hecho cita su fuente |
| Rastro | Ninguno | Registro por paseo y huella del recorrido crudo |
| Lo que ve el motor | `path` = los puntos a mano | `path` = resumen de hasta 12 puntos de la traza |
| Ciudad sin paseos | Dos listas vacías con su interruptor | Un cartel que lo dice y explica cómo armar uno propio |
| Costo en el armado sin paseos | — | Los paseos con traza salen de la búsqueda (`paseosFueraDelArmado`) |

La v58.22 no cambió el método: lo aplicó a los 21 paseos de siempre de París y Roma (mismos ids y orden, `deSiempre: true`). Cambió
recorridos donde el viejo era incoherente («Eje histórico» va del Rond-Point al Louvre; «Roma Antigua» va por la Via dei Fori Imperiali).

## 7. Qué es reutilizable y qué depende de cada ciudad

**Igual para todas (no se toca por ciudad):** `anclas.mjs`, `geo.mjs`, `controles.mjs` con sus `LIMITES`, `generar.mjs`,
`explorar.mjs`, `hoja.py`, las dos etapas de descarga, `traza.js`, el dibujo, la ficha, el asistente y todas las pruebas de
`traza.test.mjs` y `paseos-gen.test.mjs`.

**Por ciudad (contenido):**

1. `scripts/paseos/definiciones/<ciudad>.mjs`.
2. `WV_TITULOS[ciudad]` en `descargar.mjs`, solo si hacen falta artículos de distritos o el artículo no se llama como la ciudad.
3. `walkFactor` en `src/data/cities.js` (ya existe para las ciudades con cuestas; se usa, no se cambia para un paseo).
4. Una entrada en la etapa de huellas de la versión (`tests/unit/fixtures/etapa-N.json`).
5. Solo en las ciudades de siempre (9 en la base de la v58.7, ver 9.2): sacar sus `WALKS` escritos a mano.

**Deuda conocida: valores fijos por ciudad dentro de pruebas** (hay que tocarlos al sumar ciudades; ver 8.3). No es lógica por ciudad,
pero es el único lugar donde sumar una ciudad obliga a editar algo que no es contenido.

## 8. Pruebas

### 8.1 Qué hay

| Prueba | Qué garantiza |
|---|---|
| `tests/unit/traza.test.mjs` | `trazaCoords` entero, invertido, por tramos, con vuelta por la misma calle y con datos raros; `paseosFueraDelArmado` |
| `tests/unit/paseos-gen.test.mjs` | Geometría, anclas, cada límite con su caso de aviso y de falla, texto, generador de punta a punta con un crudo de juguete, determinismo, partes puras de las descargas, línea de comandos y `explorar.mjs`. Sin red ni datos reales |
| `tests/unit/paseos-datos.test.mjs` | **La que escala la calidad.** Por cada paseo publicado: campos, km (contra la esfera, ±1 %), minutos, resumen, todos los controles vueltos a correr con su registro, avisos y valores iguales a los guardados, texto y hechos iguales a su definición, fuentes iguales a las citadas, id único en el catálogo, armado en la app y presente en `docs/ciudades`. Además: unas 50 roturas a propósito sobre un paseo real («control del control»: cada una tiene que ser detectada), los 72 ids de siempre presentes, `deSiempre` solo donde corresponde, y el armado con y sin paseos en 5 ciudades |
| `tests/unit/paseos.test.mjs` | Orden más corto de los lugares pegados a las puntas, en todas las ciudades; el límite de 7 anotado |
| `tests/unit/puntas.test.mjs` | v58.67 · Sin ida y vuelta: el caso de Gran Vía con el Thyssen, lo del medio que se sigue visitando al pasar, «si dan parecido» y «hacia dónde sigue el día» con un paseo de regla, y en todas las ciudades: ningún día cuesta más ni termina más tarde, nadie se pierde y el paseo se recorre entero; pueblos: la regla de siempre con el orden libre nuevo como vara (casos fijos de Rothenburg y Alberobello, y barridos); el tope de búsquedas del repaso |
| `tests/unit/rodeo.test.mjs` | v58.67 · Sin rodeos inventados: la regla sola con rutas reales del servicio (Sabatini sí, porque vuelve sobre sus pasos; el Gran Canal de Venecia, el Igueldo y un puerto no; Torre Eiffel, un canal y un tramo largo, no) y en el día simulado, con el servicio de rutas simulado |
| `tests/unit/alpaso.test.mjs` | v58.67 · Al paso: las medidas, qué queda al paso, el descuento (sin depender del orden) y, en el armado, lo que se suma solo y lo que no (máximos por día, límites estrictos, jornada llena, cerrado, pegado a algo del viaje —también de otro día—, lo que no es de los 15 primeros, Venecia a más de 250 m, lugares con entrada, lo sumado que sigue vigente (`alPasoVigentes`), sin paseos) |
| `tests/unit/ids.test.mjs`, `registro.test.mjs` | Ningún id publicado desaparece ni cambia; huellas por etapa |
| `tests/unit/workflows.test.mjs` | `paseosf` y `paseost` en la lista cerrada del workflow |
| `tests/unit/legal.test.mjs` | «Acerca de» acredita los paseos y dice la cobertura real |
| `tests/browser/t85.py` | v58.67 en la app: Gran Vía con el Thyssen sin ida y vuelta; un rodeo inventado (servicio de rutas simulado: va lejos y vuelve por el mismo camino) se estima, va derecho en el mapa y no suma al «A pie», también al recargar; una vuelta de verdad (rodea sin repetir camino) se usa tal cual; el asistente con paseos (lo que se suma al paso, el aviso, los máximos) y sin paseos; dos ciudades con su traslado (lo sumado no queda sin su paseo y el aviso nombra solo eso); un día que no se rearma (la pantalla le manda al armado lo que el viaje ya visita, `yaVisita`) |
| `tests/browser/t62.py` | Pestaña sin paseos; un paseo con traza se dibuja entero y por tramos y no pide rutas; Oslo real; el asistente; `?revisar` |

### 8.2 Qué hace falta para decir «misma calidad» en una ciudad nueva

Nada nuevo por ciudad: `paseos-datos.test.mjs` recorre sola todo `src/data/paseos/`. Una ciudad nueva queda cubierta al existir su
archivo, su registro y su definición. Lo que sí se corre siempre:

1. `bash scripts/dev/verificar.sh unit --solo=paseos-datos,paseos-gen,traza,paseos,ids,registro,armado` mientras se trabaja.
2. Regresión completa con `--forzar` antes de publicar (delegada al `ejecutor-pruebas`).
3. La hoja sobre el mapa real, paseo por paseo (no es automática).

### 8.3 Valores fijos que hay que actualizar

| Dónde | Qué | Cuándo |
|---|---|---|
| `paseos-datos.test.mjs` | `GENERADOS.size >= 72` (es un piso: no hace falta tocarlo al sumar) | — |
| `paseos-datos.test.mjs` | `DE_SIEMPRE`, `SIN_MANO` y el conteo de 72 paseos de siempre (`viejos.length === 0`: no queda ninguno escrito a mano; para probar ese camino arma un paseo de muestra, `MUESTRA`) | Al rehacer una ciudad de siempre |
| `ids.test.mjs` | `MANO` (hoy ninguna ciudad tiene paseos escritos a mano) | Si alguna volviera a tenerlos |
| `registro.test.mjs` | `MAS` (lugares de más en ciudades de la v58.7) | Al sumar paseos a una ciudad de la base v58.7 |
| `tests/unit/fixtures/etapa-N.json` | Etapa nueva con `agregadas` (paseos nuevos) o `corregidas` + motivo (ciudad de siempre) | Siempre |
| `armado.test.mjs`, `t43.py`, `t62.py` | Usan **Budva** como «ciudad sin paseos» (`t62.py` usa Belgrado quitándole los paseos al vuelo) | Si Budva recibe paseos, elegir otra |
| `t57.py`, `t62.py` | Sirven **Londres** con un paseo sin su recorrido guardado (el primero y «South Bank») como control de «paseo que pide su ruta» | Si cambian esos paseos |
| `paseos-datos.test.mjs` | `V5821`: cantidad de paseos de las 8 ciudades de la v58.21 | Al sumar o sacar un paseo en una de esas 8 |
| `tests/unit/ajustes.test.mjs` | `APP_VERSION` (`src/version.js`) | En cada versión |
| `legal.test.mjs` | Fecha «Última actualización» y la frase de cobertura de «Acerca de» | Solo si cambian esos textos |

### 8.4 Lo que las pruebas no cubren (hay que saberlo)

- Que el recorrido sea agradable o seguro: el servicio puede elegir una avenida, una escalera o un cruce feo. Se ve en la hoja.
- Que un hecho diga lo que dice su fuente: se comprueba que la fuente **existe** en lo bajado, no que el dato esté ahí.
- El título `wiki` de un paseo ya publicado (hace falta `raw/`): se controla solo al generar.
- El armado con paseos se prueba en 6 ciudades fijas (Oslo, Oporto, Budapest, París, Roma, Venecia), no en todas.
- Venecia (agua e islas): sus 5 paseos de siempre son generados desde la v58.25 y el armado con paseos pedidos pasa en `paseos-datos.test.mjs`
  (3 días, con las formas que elija el planificador: entero, inverso o tramo; todas se dibujan bien, a tiempo). No se prueba un viaje que mezcle el centro con las islas (Murano, Burano, Lido): ahí el
  motor cambia a barco, y ningún paseo generado de Venecia trae `island`.

## 9. Procedimiento para extender el sistema

### 9.1 Ciudad nueva (sin paseos hoy)

Trabajar en la rama de la versión. Conviene por tandas chicas: la v58.21 fueron 8 ciudades y 23 paseos; la v58.22, 2 ciudades y 21; la v58.23, 2 ciudades y 9; la v58.24, 6 ciudades y 11 (todas las de Austria); la v58.25, 29 ciudades y 49 paseos (todas las de Italia: es una tanda masiva, ver 14.3, punto 6); la v58.26, 19 ciudades y 34 paseos (las de España, salvo Madrid y Barcelona, que son «de siempre»: ver 14.2 B); la v58.27, 19 ciudades y 31 paseos (todas las de Francia que faltaban); la v58.28, 20 ciudades y 27 paseos (las de Alemania, salvo Berlín y Múnich, que son «de siempre» (14.2 B), y Füssen y Garmisch-Partenkirchen, que se descartaron: 10, punto 5); la v58.29, 13 ciudades y 26 paseos (todas las de Suiza que faltaban); la v58.30, 5 ciudades y 10 paseos (todas las de Países Bajos que faltaban); la v58.31, 5 ciudades y 12 paseos (todas las de Bélgica que faltaban); la v58.32, 6 ciudades y 11 paseos (todas las de Portugal que faltaban, salvo Lisboa, que es «de siempre»).
Las ciudades pendientes y su orden de prioridad están en 14.2; qué ciudades entran en cada tanda lo decide Franco.

0. **Antes de empezar.** La ciudad tiene que estar lista en la app (`ready` en `src/data/cities.js`) y figurar en
   `scripts/importador/ciudades.mjs`, y la rama `importador-datos` tiene que tener su `raw/<ciudad>.wd.json`. Comprobado el 19/12/2026:
   las 250 ciudades listas cumplen las tres cosas. `raw/<ciudad>.osmn.json` lo tienen 147 (las de las etapas de catálogo); las demás no
   lo necesitan, pero ahí no existen anclas `b:wd-osmn…`.

1. **Fuentes.** Si la ciudad necesita artículos de distritos de Wikivoyage, agregarlos a `WV_TITULOS` y subir la rama. Después correr la
   etapa **sobre la rama de trabajo** (el workflow lee las definiciones y `WV_TITULOS` de la rama desde la que se lanza):

   ```
   gh api -X POST repos/FrancoZefferino/viajes-prototipo/actions/workflows/importador.yml/dispatches \
     -f ref=<rama> -f 'inputs[etapas]=paseosf <ciudad1> <ciudad2>'
   gh api "repos/FrancoZefferino/viajes-prototipo/actions/workflows/importador.yml/runs?per_page=3" \
     --jq '.workflow_runs[]|"\(.created_at) \(.head_branch) \(.status)/\(.conclusion)"'
   ```

   Leer el registro de la corrida: una ciudad que diga «OpenStreetMap no respondió» se repite sola.

2. **Traer lo bajado** a una carpeta vacía fuera del repositorio:

   ```
   git fetch origin importador-datos && mkdir -p <T> && git archive FETCH_HEAD raw | tar -x -C <T>
   ```

3. **Explorar** (sin internet):

   ```
   node scripts/paseos/explorar.mjs --raw <T>/raw <ciudad>                      # calles, plazas, miradores, senderos, Wikivoyage
   node scripts/paseos/explorar.mjs --raw <T>/raw <ciudad> --lugares            # lugares de Belanco con su b:<id>
   node scripts/paseos/explorar.mjs --raw <T>/raw <ciudad> --calle "<nombre>"   # tramos en orden, para osm:w…@fracción
   node scripts/paseos/explorar.mjs --raw <T>/raw <ciudad> --cerca <ref> --radio 200
   node scripts/paseos/explorar.mjs --raw <T>/raw <ciudad> --wv "<texto>"       # párrafos de Wikivoyage: referencia, no se copian
   ```

4. **Escribir la definición** siguiendo 2.1, 3.5, 3.6 y 4. Texto propio. Cada hecho, con su fuente. Lo que no se puede contar sin
   inventar se deja afuera y se anota en el encabezado del archivo.

5. **Probar el recorrido** (opcional; necesita salida a `routing.openstreetmap.de`). En `<T>`, con accesos a `scripts/` y `src/`:

   ```
   ln -s <repo>/scripts <T>/scripts && ln -s <repo>/src <T>/src && cd <T>
   IMPORTADOR_UA='prueba-paseos/1.0' node scripts/importador/descargar.mjs paseost <ciudad>
   node <repo>/scripts/paseos/generar.mjs --raw <T>/raw --out <T>/out --controles <T>/ctl --informe <T>/informe.md <ciudad>
   python3 <repo>/scripts/paseos/hoja.py --salida <T>/hoja --paseos <T>/out --controles <T>/ctl <ciudad>
   ```

   Iterar sobre la definición hasta que no haya fallas y cada aviso tenga una explicación. **Esto es un ensayo**: el recorrido que se
   publica es siempre el que pide GitHub en el paso 6. (Comprobado el 19/12/2026 con Hallstatt: sin cambios en la definición no pide
   nada y deja el archivo igual; la hoja sale en HTML, PDF y una imagen por paseo.)

6. **Trazado oficial.** Subir la rama con la definición y lanzar `paseost <ciudad…>` como en el paso 1. Volver a traer `raw/` (paso 2).

7. **Generar** en el repositorio:

   ```
   node scripts/paseos/generar.mjs --raw <T>/raw --informe <T>/informe-paseos.md <ciudad…>
   ```

   Sin ciudades regenera todas; el resultado de las que no cambiaron tiene que quedar idéntico (`git status` limpio para ellas).
   Otras opciones: `--out`, `--controles` y `--defs` (para generar a otra carpeta sin tocar el repositorio).
   Leer el informe: ningún descartado sin motivo entendido; cada paseo con avisos, revisado.

8. **Mirar cada paseo en el mapa real** con `hoja.py` sobre lo generado. Comprobar: que vaya por donde dice el texto, que no cruce por
   lugares absurdos, que las puntas tengan sentido y que cada hecho esté en su fuente. Lo que no convence se corrige en la definición
   (vuelta al paso 4) o se saca. La hoja no va a `docs/`.

9. **Huellas y pruebas.** `node scripts/ids-fixture.mjs --etapa <N>` (los paseos nuevos quedan como `agregadas`), actualizar los
   valores de 8.3, `README.md` («Estado»), versión y `node scripts/build-docs.mjs`.

10. **Cierre de versión**: pruebas dirigidas, regresión completa con `--forzar`, `secretos.sh`, `guardia.sh` en modo bloqueo,
    `revisor-independiente`, informe y OK de Franco para publicar (habilidad `belanco-publicar-version`).

### 9.2 Ciudad de siempre (las que tenían paseos escritos a mano; ya no queda ninguna)

Las nueve ya están hechas (Venecia, con 5 paseos, en la v58.25; Madrid 6, Barcelona 6 y Lisboa 5, en la v58.37; Berlín 6 y Múnich 5, en la v58.38, y Londres 8, Praga 5 y Viena 5, en la v58.39). Queda el procedimiento por si hace falta rehacer una. Igual que 9.1, más:

- **Mismos ids, misma cantidad y mismo orden.** Cada definición lleva `deSiempre: true` y el id viejo. Ninguno se borra sin el OK de Franco.
- **La ciudad entera de una vez.** La superposición solo se mide entre paseos generados: una ciudad a medias no controla un paseo nuevo
  contra uno viejo.
- Sacar sus `WALKS` de `src/data/<ciudad>.js` y dejar `walks: []` en `src/data/manuales.js`.
- En la etapa de huellas la ciudad va como `corregida`, con motivo: `node scripts/ids-fixture.mjs --etapa <N> --motivo <ciudad>=<texto>`.
- Si el recorrido viejo era incoherente, se cambia el recorrido y se le avisa a Franco en el informe (pasó con «Eje histórico» y «Roma Antigua»).
- Un paseo viejo que no pasa los controles (por ejemplo, un circuito) **no se descarta por cuenta propia**: su id está publicado. Se
  rediseña como lineal o se le plantea a Franco.
- Los paseos `deSiempre` siguen a la vista del armado aunque no se pidan paseos (así arma como antes). Cambiar eso es otra decisión.

### 9.3 Listo cuando

- [ ] Generar da 0 descartados inesperados y cada aviso está explicado en el informe.
- [ ] Regenerar todo deja idénticas las ciudades que no se tocaron.
- [ ] Cada paseo se miró en la hoja y cada hecho se leyó contra su fuente.
- [ ] `paseos-datos`, `paseos-gen`, `traza`, `paseos`, `ids` y `registro` en verde; regresión completa con `--forzar` sin fallas.
- [ ] No se tocó `LIMITES`, la fórmula de minutos, el motor ni un id publicado (o está el OK de Franco, textual).
- [ ] `src/data/paseos/` y `scripts/paseos/controles/` salen del generador, sin ediciones a mano.

## 10. Casos extremos y errores conocidos

1. **`dir: 'rec'` no lo usa nadie todavía.** El dato viaja, pero el planificador elige el sentido que más le conviene y puede invertir un
   paseo con sentido recomendado. Por eso el consejo tiene que valer en los dos sentidos. Respetarlo exige tocar el motor: necesita el OK de Franco.
2. **Tope de 7 lugares pegados (`MAX_TIDY`).** Con 8 o más pegados a una punta, el motor no busca el orden más corto: los del arranque
   quedan «de más lejos a más cerca» y los del final, «de más cerca a más lejos». Hoy pasa en
   «Le Marais» (8 pegados al arranque): queda más de 1 km por encima del orden más corto. Está fijado en `paseos.test.mjs` para que salte
   si el motor cambia. Un paseo que arranca en una plaza muy cargada de lugares puede caer en lo mismo.
3. **Los paseos `deSiempre` no salen de la búsqueda** cuando no se piden paseos: París y Roma pagan el costo de cálculo que las ciudades
   nuevas ya no pagan. Fue a propósito (no cambiar cómo arman). Sacarlos es una propuesta aparte, con OK de Franco.
4. **No hay circuitos.** Una vuelta a un lago, a una muralla o a un parque no entra con este diseño. «Callecitas de Montmartre» pasa con
   aviso (392 m entre puntas).
5. **Avisos vigentes: 292 de 486 paseos.** Los 13 de las 18 ciudades anteriores: seis por un lugar nombrado entre 100 y 150 m (Torre Eiffel, Coliseo dos veces, Museo de la
   Acrópolis, Zappeion, Maestranza), tres por rodeo (Budapest, 1,37; Ámsterdam, «Museumplein y Vondelpark», 1,32 entre el Rijksmuseum y la
   Pieter Cornelisz. Hooftstraat: el servicio sale por el pasaje del museo y sigue por la Stadhouderskade; Salzburgo, «Mirabell y
   Kapuzinerberg», 1,33 entre dos anclas del Stefan-Zweig-Weg, un camino en herradura), uno por superposición (`w-puentes` con `w-sena`, 32 %), uno por
   ancla a 26 m (Museo Vigeland), uno por casi circuito (Montmartre) y uno por retroceso (Salzburgo, «Mönchsberg»: 7,6 %, el espolón al
   mirador Richterhöhe). **Italia (v58.25) suma 32 paseos con avisos, de 49:** el casco antiguo de las ciudades italianas es un laberinto de callejones y
   las anclas de sus lugares caen a decenas de metros de la calle. Contados por aviso (un paseo puede tener varios; ninguno llega al límite que
   hace fallar): 36 de rodeo (entre 1,30 y 1,49 veces la línea recta), 13 de ancla a la traza (de 26 a 38 m), 5 de lugar nombrado entre 100 y
   150 m (de 110 a 128 m), 5 de retroceso (de 6 a 8 %), 4 de largo (de 0,82 a 0,9 km) y 1 de principio y fin cerca (casi circuito); ninguno de
   superposición. Los que más
   se ven en el mapa: «Verona: Ponte Pietra y Giardino Giusti» (ida a Sant'Anastasia y vuelta al puente, retroceso 6 %), «Rávena: San Vital y
   Dante», «Positano: Fornillo» (zigzag al inicio), «Lucca: Fillungo y el anfiteatro» y «Lecce: Porta Napoli» (ramales de unas decenas de metros).
   **España (v58.26) suma 29 paseos con avisos, de 34:** las calles de los cascos antiguos son estrechas y las anclas de los lugares de Belanco caen
   a decenas de metros de ellas. Contados por aviso (un paseo puede tener varios; ninguno llega al límite que hace fallar): 27 de rodeo (entre
   1,30 y 1,47 veces la línea recta), 13 de ancla a la traza (de 27 a 39 m), 7 de largo (de 0,82 a 0,9 km), 4 de lugar nombrado entre 100 y
   150 m (de 101 a 124 m), 1 de retroceso (6 %: «Ronda: Puente Romano, Baños Árabes, Puente Viejo y Almocábar», el espolón a los baños) y 1 de
   anclas muy separadas («La ría de Bilbao: del Euskalduna al Guggenheim y el Ayuntamiento», 1,04 km entre el Museo Marítimo y el Guggenheim); ninguno de
   superposición. El más flojo es «Del Palau de la Música a la Ciudad de las Artes y las Ciencias» (Valencia, 2,33 km), con 5 avisos. Los que más se ven en el mapa:
   «Santiago: del Obradoiro a la Catedral, Praterías y la Quintana» (da la vuelta a la catedral en U, que es la forma de esas plazas), «Tarragona: del Portal
   del Roser a Sant Antoni por el casco antiguo» y «Zaragoza: del Pilar a La Seo, el Foro romano y la Magdalena» (zigzags y ramales del casco antiguo).
   **Francia (v58.27) suma 22 paseos con avisos, de 31:** los cascos antiguos franceses también son laberintos de calles angostas y las anclas
   de los lugares de Belanco caen a decenas de metros de ellas. Contados por aviso (un paseo puede tener varios; ninguno pasa el límite que hace
   fallar): 29 de rodeo (entre 1,30 y 1,49 veces la línea recta), 6 de ancla a la traza (de 26 a 28 m), 3 de retroceso (5, 6 y 8 %: «Toulouse: de
   Saint-Sernin al Capitole y la Daurade por la Rue du Taur», 5 %; «Cannes: de la Croisette al Suquet por el Palais des Festivals», 6 %, y «Antibes: del Port
   Vauban al Musée Picasso y al de Arqueología», 7,9 %, casi en el límite de 8 %), 1 de lugar nombrado entre 100 y 150 m (la catedral
   de Marsella, a 107 m) y 1 de anclas separadas (Niza, entre el Musée Matisse y el Boulevard de Cimiez, 1,10 km); ninguno de largo ni de
   superposición. El más flojo es «Toulouse: de Saint-Sernin al Capitole y la Daurade por la Rue du Taur», con 5 avisos. Los que más se ven en el mapa son «Niza: de la Place
   Masséna al Vieux Nice y al monumento de Rauba-Capeù» (un ramal al Palais Lascaris, retroceso 4,7 %) y «Marsella: del Vieux-Port al Panier y la Vieille Charité» (un ramal corto a
   la Vieille Charité). **Un caso que el control no detecta:** el primer ensayo de «Aix-en-Provence: del Cours Mirabeau a la catedral de Saint-Sauveur»
   empezaba en la Place des Quatre-Dauphins, llegaba a la Rotonde y volvía por la vereda opuesta del mismo bulevar (unos 270 m repetidos con retroceso 2 %): el control de
   retroceso solo mide el mismo trazo y no ve una ida y vuelta por lados opuestos de una avenida ancha. Se rehízo para que salga de la Rotonde (1,02 km, sin repetidos); al mirar
   la hoja de un paseo hay que buscar también eso.
   **Alemania (v58.28) suma 18 paseos con avisos, de 27:** las anclas de los lugares de Belanco caen a decenas de metros de las calles de los cascos antiguos y de los
   parques de palacios. Contados por aviso (un paseo puede tener varios; ninguno pasa el límite que hace fallar): 18 de rodeo (entre 1,30 y 1,46 veces la línea
   recta), 7 de ancla a la traza (de 26 a 38 m), 3 de anclas separadas (Colonia, entre San Gereón y Santa Cecilia, 1,03 km; Stuttgart, entre la Markthalle y la
   Johanneskirche, 1,13 km; Potsdam, entre la Orangerie y el Neues Palais, 1,01 km) y 3 de lugar nombrado entre 100 y 150 m (la abadía de Michelsberg, en Bamberg, a 121 m;
   el Altmarkt, en Dresde, a 116 m, y el Stadtschloss, en Potsdam, a 136 m); ninguno de retroceso, de largo ni de superposición. Los más flojos son «Colonia: iglesias románicas,
   de St. Gereon a St. Georg» (3 avisos, 2,19 km) y «Dresde: de la Kreuzkirche a la Frauenkirche y la Semperoper» (3 avisos, 1,11 km). Los que más se ven en el mapa son
   «Núremberg: de la Weißer Turm al Hauptmarkt y al castillo imperial» (un ramal a San Lorenzo, retroceso 2,5 %) y «Ratisbona: del Puente de Piedra al Altes Rathaus y a la
   Alte Kapelle» (un ramal al ayuntamiento, retroceso 4,2 %).
   **Suiza (v58.29) suma 2 paseos con avisos, de 26:** «Lauterbrunnen: del mirador de Staubbach a las Trümmelbachfälle», por rodeo (1,34 veces la línea recta entre la
   Alte Stechelbergstrasse y las cataratas: el camino cruza el río por una pasarela para llegar a la entrada) e «Interlaken: de Interlaken-West a Interlaken-Ost por el Höheweg», por un lugar nombrado a 127 m (la Höhematte, un prado grande que se mide por su centro; el consejo del paseo, ver la Jungfrau desde ahí, es de Wikivoyage). Los otros 24 no tienen avisos. Lo más cerca del límite:
   el ancla del MASI, en el paseo de la catedral al MASI de Lugano, a 24,7 m de la traza (el aviso es de más de 25 m) y cinco lugares nombrados entre 78 y 94 m (el aviso es de más de 100 m): la Bruderklausenkirche y el Bachalpsee
   en Grindelwald, el Cresta Run y el Berry Museum en St. Moritz y el Palais Wilson en Ginebra. El solape más grande es el del paseo de la iglesia reformada al Olympia Bob Run con el del Schiefer Turm al Museo Segantini, en St. Moritz (28,6 %; el aviso es desde 30 %).
   **Países Bajos (v58.30) suma 1 paseo con avisos, de 10:** «La Haya: del Plein al Vredespaleis por Noordeinde y Zeestraat», por un lugar nombrado a 126 m (el Palacio de la Paz: es un edificio
   grande y se mide por su centro; el paseo termina en la Carnegieplein, la calle de su dirección). Los otros 9 no tienen avisos. Lo más cerca del límite: el ancla del molino Distilleerketel, en el paseo
   de Delfshaven al Euromast de Róterdam, a 24,3 m de la traza (el aviso es de más de 25 m); dos lugares nombrados a 91 y 92 m (el aviso es de más de 100 m): el Panorama Mesdag en La Haya y el ayuntamiento
   de Róterdam; «Delft: de la Nieuwe Kerk al Beestenmarkt y la Oostpoort», de 0,91 km (el aviso es de menos de 0,9 km), y el rodeo más alto, el de «Róterdam: de la Laurenskerk a la Kunsthal por la Westersingel»
   (1,29; el aviso es de más de 1,3). El solape más grande es de 2,7 %: los dos paseos de Delft.
   **Bélgica (v58.31) suma 1 paseo con avisos, de 12:** «Bruselas: de la Place Royale al Palais de Justice y las Marolles», por rodeo (1,34 veces la línea recta entre la Rue de l'Épée y la
   Rue des Renards, dos calles del barrio de las Marolles: el servicio da una vuelta). Los otros 11 no tienen avisos. Lo más cerca del límite: el rodeo de «Lovaina: de la Grote Markt al Groot Begijnhof
   por la Naamsestraat» (1,297; el aviso es de más de 1,3) y dos lugares nombrados a 97 y 89 m (el aviso es de más de 100 m): el Palacio de Justicia, en el paseo de las Marolles de Bruselas, y la Oude Markt,
   en el de Lovaina. El solape más grande es de 13 %: «Gante: del Groot Begijnhof al Gravensteen y la Vrijdagmarkt» con «Gante: de la catedral de San Bavón al Graslei y al Gravensteen». Una advertencia de forma:
   este último recorre el Graslei y vuelve por el Korenlei, el muelle de enfrente del Leie; el control de retroceso no lo cuenta (son calles distintas, una a cada lado del río), pero es una pasada doble por el mismo tramo del puerto medieval.
   **Portugal (v58.32) no suma ningún paseo con avisos:** los 11 salieron sin ninguno. Lo más cerca de un límite: el rodeo de «Sintra: del Palácio Nacional al Castelo dos Mouros» (1,292; el aviso es de más de 1,3),
   la Ciudadela de Cascais, a 97 m del recorrido de «Cascais: de la Praça 5 de Outubro a la Boca do Inferno» (el aviso es de más de 100 m) y tres paseos de menos de 1 km (los dos de Coímbra, de 0,94 km, y el primero de Évora,
   de 0,95 km; el aviso es de menos de 0,9 km). El solape más grande es de 14 %: el paseo del Castelo dos Mouros con el de la Quinta da Regaleira, los dos de Sintra. Dos advertencias de forma: el tramo final de «Évora: de la Praça do Giraldo
   al Aqueduto da Água de Prata» va por ciclovías sin nombre (highway=cycleway, sin etiqueta de acceso a pie) junto al acueducto, que queda a 65 m de la traza: son unos 0,8 de sus 1,43 km y el texto lo dice; no hay etiqueta `foot=*`, pero esas dos ciclovías son parte de tres senderos de caminata de OpenStreetMap (`route=hiking`: «Água da Prata» PR1EVR, «De Évora ao Alto de São Bento» y el «Percurso da Água de Prata», también llamado «Trilho do Aqueduto Água de Prata»), así que los datos sugieren el acceso a pie pero no lo confirman (queda para Franco); el paseo usa solo el primer tramo de ese Percurso, que como recorrido entero se dejó afuera (3,9 km en pleno campo), y la coordenada de la Capela dos Ossos de Faro en Wikivoyage está unos 550 m corrida respecto de Wikidata y OpenStreetMap (se usaron estas dos).
   **Madrid, Barcelona y Lisboa (v58.37) suman 14 paseos con avisos, de 17** (eran «de siempre», escritos a mano): 18 de rodeo (entre 1,30 y 1,47 veces la
   línea recta), 5 de lugar nombrado entre 100 y 150 m (la playa de la Barceloneta, a 107 m; el Thyssen, a 108 m; en «Debod», la Plaza de Oriente a 106 m y el
   Palacio Real a 141 m; en «Alfama», el castillo de San Jorge a 133 m), 1 de casi circuito («Alfama», 308 m entre puntas) y 1 de largo (Bairro Alto,
   0,82 km); ninguno de retroceso ni de superposición. El más flojo es «Alfama»: para pasar los controles lleva un punto de paso en la Calçada do Correio
   Velho que alarga el camino unos 170 m respecto del más corto. Los recorridos se comprobaron en la hoja.
   **Berlín y Múnich (v58.38) suman 9 paseos con avisos, de 11** (eran «de siempre», escritos a mano): 14 de rodeo (entre 1,30 y 1,44 veces la línea
   recta), 2 de lugar nombrado entre 100 y 150 m (la Residenz, a 102 m, y la Alte Pinakothek, a 105 m) y 1 de anclas separadas (en Tiergarten, 1,01 km por
   la avenida del 17 de Junio, que es recta); ninguno de retroceso ni de superposición. Los recorridos se comprobaron en la hoja.
   **Londres, Praga y Viena (v58.39) suman 13 paseos con avisos, de 18** (eran «de siempre», escritos a mano): 11 de rodeo (entre 1,34 y 1,48 veces la
   línea recta), 6 de lugar nombrado entre 100 y 150 m (el Palacio de Buckingham, a 142 m; la Torre de Londres, a 102 m; el zoológico, a 120 m; el antiguo
   Colegio Naval de Greenwich, a 129 m; el Museo Nacional de Praga, a 116 m, y el Ayuntamiento de Viena, a 106 m), 1 de anclas separadas (Regent's Canal, 1,03 km), 2 de largo (Josefov, 0,83 km,
   y el centro de Viena, 0,87 km) y 2 de anclas cerca del máximo de distancia a la traza (Schönbrunn: 32 y 26 m, de 40); ninguno de retroceso ni de
   superposición. Los recorridos se comprobaron en la hoja.
   **Reino Unido (v58.41) suma 33 paseos con avisos, de 40:** 36 de rodeo (entre 1,30 y 1,50 veces la línea recta, con máximo 1,5: centros
   medievales, ríos y parques), 12 de lugar nombrado entre 101 y 141 m (la Necrópolis de Glasgow, las dos catedrales de Liverpool, el Brighton Pier,
   la catedral de Canterbury, el castillo de Cardiff y el de Stirling, entre otros), 5 de largo (entre 0,83 y 0,89 km), 2 de principio y fin (quedan
   a 316 y 399 m en línea recta: casi un circuito), 1 de retroceso (Hope Street, en Liverpool: repite el 7 %, máximo 8 %) y 1 de ancla (Museo del
   Castillo de York, a 28 m de la traza, máximo 40). Los 40 recorridos se miraron en el mapa real.
   **Países nórdicos y bálticos (v58.43) suman 39 paseos con avisos, de 51:** 36 paseos con rodeo (entre 1,30 y 1,50 veces la línea recta, máximo
   1,5: puertos, canales y lagos), 4 de lugar nombrado entre 109 y 120 m (Trädgårdsföreningen y el museo de la ciudad en Gotemburgo, el
   Upplandsmuseet de Uppsala y Eventyrhaven en Odense), 3 de retroceso (Gotemburgo, Visby y Tallin: 6 a 7 %, máximo 8 %), 2 de ancla (la catedral
   de Vilna, a 32 m de la traza, en sus dos paseos), 1 de anclas separadas (Haga, en Gotemburgo, 1,03 km), 1 de principio y fin (Roskilde: 377 m en
   línea recta) y 1 de superposición (los dos paseos de Vilna comparten el 35 %, máximo 40 %). Los 51 recorridos se miraron en el mapa real.
   Flåm y Vík no tienen paseo (en Flåm ningún recorrido cumple los límites; en Vík no se armó ninguno).
   **El resto de Europa (v58.46) suma 66 paseos con avisos, de 85:** 50 con rodeo (entre 1,30 y 1,50 veces la línea recta, máximo 1,5),
   13 cortos (0,80 a 0,90 km), 12 de lugar nombrado entre 102 y 130 m (la mitad, castillos y monasterios grandes, medidos al punto del mapa del edificio),
   4 de retroceso (Gjirokastra, Piran, Zakopane y Berat: 6 a 8 %, máximo 8 %), 3 con anclas a entre 27 y 31 m de la traza (Tirana, Sarandë y
   Berat, máximo 40), 3 de principio y fin (Zagreb, Prizren y Cracovia: 390 a 399 m en línea recta), 1 de anclas separadas (Split, 1,03 km)
   y 1 de superposición (los dos paseos de Plovdiv comparten el 32 %, máximo 40 %). Los 85 recorridos se miraron en el mapa real.
   Budva no tiene paseo: su casco viejo es muy chico (sus lugares están a menos de 140 m entre sí) y hacia las playas no salió un
   recorrido válido (junto a la playa no hay calles en lo bajado y el servicio de rutas rodea el tramo a Mogren, a unos 480 m).
   El punto de la galería Crawford en la ficha de Cork (el de Wikidata) está a unos 125 m del de OpenStreetMap; con este último la
   galería queda a 37 m del recorrido. Es un dato de la ciudad, no del paseo, y no se tocó.
   Para la auditoría de paseos (la próxima versión de paseos, todavía sin número): en Gjirokastra el consejo dice que el museo etnográfico «está donde estuvo la casa» de Enver Hoxha (el museo es de 1966
   según la Wikipedia en inglés), pero la fuente permitida que cita el hecho, Wikivoyage, dice que fue la casa.
   Avisos «puede estar cerrado por obras» puestos según Wikivoyage: Cork (galería Crawford, hasta 2028; los dos paseos que la nombran),
   Bucarest (museo de Curtea Veche) y Turku (catedral, hasta 2028). El barrido de avisos de cierre se hizo solo en las ciudades de la v58.43
   y la v58.46: para la auditoría de paseos hay que repetirlo en las publicadas antes y revisar el Museo Nacional de Cetinje (cerrado por remontaje en 2025),
   el minarete de Eger (figura cerrado por reconstrucción en un dato de 2018; no se puso aviso) y el consejo del Palacio de Cristal de Madrid
   (avisa que puede estar cerrado y ningún hecho lo respalda).
   Ningún paseo fue descartado en las 245 ciudades; los candidatos que se dejaron afuera en las tandas por países (v58.25 a v58.32) quedaron anotados en el encabezado de cada definición
   (en España: la subida al castillo de Alicante, Dalt Vila en Ibiza, el Passeig Arqueològic de Tarragona, Santa Clara en Santiago y Gibralfaro en Málaga; en Francia: la Colline du Château en Niza, Fourvière en Lyon, el Vallon des Auffes en Marsella, el Rocher des Doms en Aviñón, el Fort Carré en Antibes y Les Machines de l'Île en Nantes; en Alemania: un segundo paseo en Núremberg (el Kettensteg y la Sebalduskirche), el castillo y el Philosophenweg en Heidelberg, la Neustadt en Dresde y un segundo paseo en Fráncfort, de la Alte Oper a la casa de Goethe; en Suiza: el Lindenhof de Zúrich, la Ginebra internacional (el Palacio de las Naciones queda a 411 m de la traza), el Sentiero di Gandria de Lugano, las Gorges du Chauderon de Montreux, Sauvabelin en Lausana, el paseo de Ouchy al Museo Olímpico (rodeo de 1,6), de la estación a la Via Serlas en St. Moritz (rodeo de 1,87), Unterseen en Interlaken, el Zentrum Paul Klee y el Gurten en Berna y un segundo paseo en Zermatt, a la Kapelle der Heiligen Familie y la Gornerschlucht; en Países Bajos: Delfshaven por sí solo (el tramo del puerto histórico no alcanza el largo mínimo: es el comienzo del paseo al Euromast), la Lange Voorhout y la Nieuwe Kerk en La Haya (un ramal de ida y vuelta), el tramo del Panorama Mesdag y el Vredespaleis al Kunstmuseum (rodeo y senderos sin nombre) y, sin ensayar, Van Nelle, el Kralingse Plas y De Hef en Róterdam, un tercer paseo en Utrecht (Maliebaan, Wilhelminapark y la Rietveld Schröderhuis) y otro en Delft (hofjes, molino De Roos y Bagijnetoren); en Bélgica: el Barrio Europeo y el Parque del Cincuentenario en Bruselas (en lo bajado de OpenStreetMap no hay sendas con nombre dentro del parque), el Parque de Bruselas con el Palacio Real y la Columna del Congreso (rodeos de 2,13 y 1,38), el MSK, el SMAK y el Citadelpark en Gante (rodeo de 1,7 a 2,1 por senderos sin nombre), el Gravensteen con la Kraanlei y la Sint-Jacobs solos (0,71 km, menos del mínimo), el Museo Plantin-Moretus con Sint-Andries en Amberes (0,77 km), el Zuiderpershuis (sin datos bajados para anclarlo) y, sin ensayar, Santa Catalina, la Torre Negra, el Béguinage y la Bolsa en Bruselas, el Minnewater y las puertas de la muralla en Brujas y, en Lovaina, la Abdij van 't Park, el castillo de Arenberg, el Hortus Botanicus y el Sint-Donatuspark; en Portugal: en Lagos la marina y la ribera del Bensafrim (sin calle ni camino con nombre en lo bajado), las playas, Meia Praia y Monte Molião (a más de 1 km entre anclas y sin hechos que contar), el sendero del borde del acantilado junto a la Ponta da Piedade y una variante hasta el faro (rodeo de 1,6 y un lugar nombrado a 125 m); en Faro un segundo paseo por el puerto, la Rua de Santo António y los museos (recorrería casi el mismo suelo y no hay hechos que contar); en Sintra el recorrido hasta el Miradouro de Seteais (rodeos de 1,56 y 1,57), del Castelo dos Mouros al Palácio da Pena (senderos sin nombre; rodeos de 2,2 a 3,15) y de la Quinta da Regaleira al Palácio de Monserrate (rodeo de 1,47, casi en la falla); en Cascais la prolongación hasta el Forte de São Teodósio da Cadaveira (últimos 150 m por pasos sin nombre, rodeo de 1,34), anclar adentro de la Cidadela (una vuelta de unos 800 m), el punto de la roca de la Boca do Inferno (a 33 m del camino) y el Farol de Santa Marta (a 104 m); en Coímbra la Baixa sola (0,60 km), la subida a Santa Clara-a-Nova por la Calçada de Santa Isabel (rodeo de 1,93), el paseo por la orilla del Mondego, el Jardim Botânico y el Aqueduto de São Sebastião; en Évora la Universidade como principio (rodeo de 1,59), el Palácio de Dom Manuel y el Jardim Público como final y el Percurso da Água de Prata (3,9 km en pleno campo)). **Füssen y Garmisch-Partenkirchen quedaron sin definición:** en Füssen los recorridos retroceden entre el 11 y el 15 % y dan rodeos de 1,68 a 3,06 veces la línea recta; en Garmisch-Partenkirchen no hay hechos del casco que se puedan leer en una fuente y los atractivos son de montaña, fuera de lo que el servicio de rutas a pie ve. Pedirían un límite más flojo y no se cambió.
6. **Zigzag de rampas** (subida al Piazzale Michelangelo): resuelto con la regla de las pasadas (3.4). Si aparece un rodeo imposible en
   una subida con rampas, mirar primero si el ancla está sobre la rampa correcta.
7. **Ciudades grandes en Overpass.** Ámsterdam y Estambul necesitaron la espera de 185 s (bajaron bien; sus paseos son de la v58.23).
   Si una ciudad no baja, no se reduce la consulta por cuenta propia: se reintenta o se consulta.
8. **Volver a correr `paseosf` en una ciudad terminada puede mover sus anclas** (cambió la geometría de una vía en OpenStreetMap). El
   generador lo detecta («trazado viejo») y hay que pedir el recorrido de nuevo, que puede salir distinto. No se vuelve a bajar una ciudad
   terminada sin necesidad. Lo mismo si se corrigen las coordenadas de un lugar de Belanco usado como ancla `b:`.
9. **Traza contra el servicio: el margen es fino.** El límite es 3 % y los publicados dan entre 0,2 % y 2,9 % («San Gimignano» 2,9 %, «Le Marais»
   y «Schlossberg» 2,8 %, «Islas» 2,4 %): la simplificación a 4 m y el plano local acortan un poco. Un paseo muy sinuoso puede fallar por esto sin estar mal.
   No se «arregla» sacando anclas a ciegas: se anota y se consulta si corresponde recalibrar.
10. **km contra la esfera: también fino en paseos cortos.** La prueba de datos tolera 1 % y hoy el máximo es 0,63 %. En un paseo de menos
    de 1 km orientado norte–sur se suman el plano local (hasta 0,6 %) y el redondeo a 2 decimales (hasta 0,6 %): podría fallar sin que
    haya un error. No pasó todavía.
11. **La rama `importador-datos` es la única copia del crudo** y el workflow la reescribe en cada corrida (rama huérfana, subida forzada),
    arrastrando lo anterior. Si se perdiera, los paseos publicados siguen sirviendo (traen su traza), pero no se podrían regenerar
    idénticos: el servicio contestaría con el mapa de ese día. El registro guarda la huella de cada respuesta para auditar.
12. **Un solo servicio de rutas, público y gratuito.** Si cambia o se cae, `paseost` no anda; la app no se entera porque no lo usa para
    estos paseos.
13. **Ciudad a medias.** Si una ciudad mezcla paseos escritos a mano y generados, la lista muestra primero los viejos y la superposición
    entre unos y otros no se controla. Evitarlo.
14. **`hoja.py`** necesita `/usr/bin/google-chrome`, el paquete de MapLibre en `/tmp/mlpkg` y salida a `tiles.openfreemap.org`.
15. **Venecia.** El motor tiene reglas propias para el agua (entre islas no se camina: cambia a barco). Sus 5 paseos de siempre son generados
    desde la v58.25, todos en el centro histórico, y el armado con paseos pedidos se prueba también ahí. Al migrarlos cambiaron los recorridos
    respecto de los escritos a mano, con los mismos ids y el mismo orden: Rialto de 0,9 a 0,92 km (35 a 25 min), Dorsoduro de 1,6 a 0,83 km
    (45 a 20 min: va de las Zattere a la Salute y ya no hace la vuelta, porque un circuito no pasa el control de principio y fin; queda con
    aviso de largo), Cannaregio de 2,0 a 2,10 km (55 min), Castello de 1,9 a 1,75 km (50 a 45 min) y Frari de 0,9 a 1,02 km (30 a 25 min). Es
    una decisión de recorrido que se le informa a Franco (9.2). Sigue siendo caso especial: mirarla con más cuidado.
16. **El `desc` no afirma pendientes ni sentidos de marcha** («sube», «baja», «en subida suave»), salvo que la fuente lo diga y valga
    en el sentido en que se camina. El generador solo controla eso en el `tip`; en el `desc` lo controla quien escribe y quien revisa.
    En la v58.23 la revisión independiente encontró uno falso («Gálata e İstiklal» decía que bajaba por la calle Galip Dede, que en
    realidad sube desde la torre hacia Tünel): se escribe «sigue por…» y se deja la pendiente afuera. Por lo mismo, en «Eminönü y el
    Gran Bazar» el «sube» pasó a «toma»: el planificador puede dar vuelta el paseo y el texto tiene que valer en los dos sentidos.
    En la v58.26 la revisión independiente encontró otros 12 `desc` de España con el mismo problema: cuatro con un rumbo («hacia el oeste»,
    «hacia el norte», «hacia el este») y ocho con un orden de llegada («se parte de…», «luego vienen…», «para terminar en…», «y, al final,…»). Se
    reescribieron como «Entre X y Y, por…», que vale en los dos sentidos. En la v58.27 encontró otros 15 de Francia con el mismo orden contado con
    verbos de movimiento («sale de…», «termina en…», «llega a…», «entra en…», «va de… y sigue hasta…»): el planificador da vuelta el paseo (`<id>~inv`)
    y deja el mismo `desc`, que entonces miente. Quedaron como «Entre X y Y, el paseo pasa por…». En la v58.28 se hizo la misma pasada con los 27 de Alemania, en la v58.29 con los 26 de Suiza y en la v58.30 con los 10 de Países Bajos, en la v58.31 con los 12 de Bélgica y en la v58.32 con los 11 de Portugal, antes de pedir la revisión. El generador no lo controla: antes de pedir la
    revisión se buscan con
    `grep -n -i -E "hacia el (norte|sur|este|oeste)|se parte|se arranca|se empieza|para terminar|luego|vienen|al final|sale d|termina en|entra (en|a)|llega a|\bva d" scripts/paseos/definiciones/<ciudad>.mjs`.
    Tampoco entran en un `hecho` los datos que la fuente trae mal (una fecha o un siglo que se saben erróneos): se saca el dato o se deja sin la fecha.
17. **`nombra` solo con lugares que el texto nombra.** Si un lugar se controla pero el `desc` no lo menciona, se saca de `nombra`
    (en la v58.23 salieron la Cisterna Basílica, Galatasaray Müzesi, Renkli Merdivenler, la Fuente de Ahmet III y la iglesia de San
    Antonio de Padua).
18. **La foto sale del `wiki`: si el artículo tiene un mapa como imagen principal, se elige otro.** «Mese (Constantinople)» tenía un
    mapa bizantino: «Divan Yolu» usa «Süleymaniye Mosque». Conviene mirar la imagen principal del artículo antes de fijarlo.
19. **`paseosf` solo baja vías con nombre** (más las pedidas en `CALLES` y `EXTRAS`): los caminos sin nombre no existen para el generador. En
    Austria (v58.24) quedaron afuera por eso la Hellbrunner Allee de Salzburgo (hueco de más de un kilómetro sin vías) y los parques de
    Leopoldskron y de la abadía de Melk. Si se quiere uno de esos, se pide por número en `EXTRAS` y se baja de nuevo; si no se puede contar
    sin inventar, se deja afuera y se anota en el encabezado de la definición.
20. **Generar con lo crudo viejo borra paseos publicados.** Si la copia de `importador-datos` es anterior a un cambio de anclas, ese paseo sale
    «descartado: trazado viejo» y desaparece de `src/data/paseos/<ciudad>.js`. Pasó al armar la v58.41 con una copia bajada antes del arreglo del
    Ring de Viena. El control de ids lo frena, pero hay que mirarlo: usar siempre la punta de `importador-datos` y comprobar que el total de paseos
    no baje y que ninguna ciudad anterior cambie.

## 11. Qué no se cambia sin el OK de Franco

- `LIMITES`, la fórmula de minutos, las reglas de texto y las fuentes permitidas: son los criterios de calidad. Un cambio, además,
  hace fallar `paseos-datos.test.mjs` en los paseos ya publicados (avisos y valores guardados), y eso es intencional.
- El motor (`autoplan.js`, `optimizer.js`, `routing.js`) y `supabase/`.
- Las medidas de la v58.67: `RODEO` (`rodeo.js`), `AL_PASO` (`alpaso.js`) y `PUNTA_MIN_KM`, `PARECIDO_MIN`, `MAX_PUNTAS` (`optimizer.js`).
- Cualquier id publicado.
- Publicar.

## 12. Mejoras propuestas (no hechas)

Ninguna es necesaria para seguir sumando ciudades. Cada una se propone en un informe antes de hacerla.

1. Mover `WV_TITULOS` al archivo de definiciones de cada ciudad (`export const WIKIVOYAGE`), para que todo lo que depende de la ciudad
   viva en un solo archivo.
2. Sacar de las pruebas las listas fijas de 8.3 y derivarlas de los datos (por ejemplo, «ciudad sin paseos» elegida sola).
3. Correr el armado con paseos sobre una muestra rotativa de ciudades con paseos generados, no sobre 5 fijas.
4. Que el planificador respete `dir: 'rec'` (toca el motor: nivel 2).
5. Sacar también los paseos `deSiempre` de la búsqueda cuando no se piden (cambia cómo arman París y Roma en tiempo, no en resultado).
6. Un control automático del hecho contra su fuente cuando la fuente es una etiqueta de OpenStreetMap o un artículo bajado.
7. Un control automático en el `desc` de los rumbos («hacia el oeste») y de los órdenes de llegada («se parte de…», «luego vienen…», «para
   terminar en…», «al final»), como el que ya hay en el `tip` (3.5 y 10.16). Cambia las reglas de texto: necesita el OK de Franco.

## 13. Estado al cierre de la v58.46

- 250 ciudades listas. Con paseos: 245. Generados: 245 ciudades, 486 paseos, 707,0 km (París 13, Roma 8, Oslo 4, Florencia 4, Budapest 3,
  Atenas 3, Sevilla 3, Oporto 3, Dubrovnik 2, Hallstatt 1, Ámsterdam 4, Estambul 5, Salzburgo 3, Innsbruck 2, Graz 2, Linz 2, Melk 1,
  Zell am See 1, de Italia 29 ciudades con 49 paseos: Venecia 5, Milán 3, Nápoles 3, Bolonia 2, Verona 2, Palermo 2, Siena 2, Pisa 2, Turín 2,
  Catania 2, Génova 2, Padua 2, Rávena 2, Asís 2, Lecce 2 y una cada una Sorrento, Amalfi, Taormina, Bari, Positano, Matera, Lucca, Perugia,
  San Gimignano, Alberobello, Siracusa, La Spezia, Monterosso y Portofino, y de España 19 ciudades con 34 paseos: Valencia 3, Granada 2, San Sebastián 2,
  Málaga 2, Bilbao 2, Ronda 2, Cádiz 2, Toledo 2, Córdoba 2, Segovia 2, Gerona 2, Santiago 2, Zaragoza 2, Tarragona 2 y una cada una Palma,
  Salamanca, Alicante, Marbella e Ibiza, y de Francia 19 ciudades con 31 paseos: Marsella 3, Niza 2, Estrasburgo 2, Lyon 2, Burdeos 2, Aix-en-Provence 2, Lille 2, Montpellier 2, Ruan 2, Saint-Malo 2,
  Toulouse 2 y una cada una Annecy, Antibes, Aviñón, Cannes, Carcasona, Colmar, Mont-Saint-Michel y Nantes, y de Alemania 20 ciudades con 27 paseos: Potsdam 3, Hamburgo 2, Colonia 2, Lübeck 2,
  Ratisbona 2, Tréveris 2 y una cada una Núremberg, Heidelberg, Dresde, Fráncfort, Düsseldorf, Stuttgart, Bremen, Leipzig, Rothenburg, Friburgo, Bamberg, Wurzburgo, Aquisgrán y Baden-Baden, y de Suiza 13 ciudades con 26 paseos: Zúrich 3, Ginebra 3, Berna 3, Basilea 3, Lucerna 2, Grindelwald 2, Lausana 2, Lugano 2, St. Moritz 2 y una cada una Interlaken, Zermatt, Lauterbrunnen y Montreux, y de Países Bajos 5 ciudades con 10 paseos: Róterdam 3, La Haya 2, Utrecht 2, Delft 2 y Giethoorn 1, y de Bélgica 5 ciudades con 12 paseos: Gante 3, Amberes 3, Bruselas 2, Brujas 2 y Lovaina 2, y de Portugal 6 ciudades con 11 paseos: Lagos 2, Faro 1, Sintra 2, Cascais 2, Coímbra 2 y Évora 2, y los «de siempre» revisados en la v58.37 (Madrid 6, Barcelona 6 y Lisboa 5), en la v58.38 (Berlín 6 y Múnich 5) y en la v58.39 (Londres 8, Praga 5 y Viena 5), y del Reino Unido (v58.41) 17 ciudades con 40 paseos: Glasgow 3, Liverpool 3, Belfast 3, York 3, Cardiff 3, Edimburgo 3 y dos cada una Oxford, Bath, Mánchester, Cambridge, Brighton, Canterbury, Windsor, Stratford, Inverness, St Andrews y Stirling, y de los países nórdicos y bálticos (v58.43) 26 ciudades con 51 paseos: Copenhague 3, Estocolmo 3, Bergen 3, Gotemburgo 3, Helsinki 3, dos cada una Tromsø, Stavanger, Trondheim, Malmö, Visby, Aarhus, Odense, Roskilde, Turku, Tampere, Reikiavik, Tallin, Riga, Vilna y Kaunas, y una cada una Ålesund, Uppsala, Rovaniemi, Akureyri, Tartu y Jūrmala, y del resto de Europa (v58.46) 60 ciudades con 85 paseos: Dublín, Killarney, Cork, Cracovia, Varsovia, Poznań, Pécs, Bratislava, Luxemburgo, Mónaco, Split, Zagreb, Liubliana, Santorini, Rodas, Salónica, Bucarest, Brașov, Sofía, Plovdiv, Ohrid, Prizren, Tirana, Berat y La Valeta 2 cada una, y Galway, Kilkenny, Gdansk, Breslavia, Zakopane, Český Krumlov, Karlovy Vary, Kutná Hora, Eger, Vaduz, San Marino, Zadar, Rovinj, Pula, Hvar, Šibenik, Bled, Piran, Maribor, Sarajevo, Mostar, Kotor, Cetinje, Belgrado, La Canea, Míkonos, Heraclión, Sibiu, Sighișoara, Cluj-Napoca, Timișoara, Veliko Tarnovo, Skopie, Gjirokastër y Sarandë 1 cada una). Escritos a mano: ninguno. Sin paseos: 5 (Budva, Flåm, Vík, Füssen y Garmisch-Partenkirchen).
- Fuentes bajadas y sin definiciones publicadas: las de Füssen y Garmisch-Partenkirchen (se exploraron y se descartaron: 10, punto 5),
  Flåm, Vík y Budva (10, punto 5).
- Comprobado el 23/12/2026: al generar las 245 ciudades con lo crudo de `importador-datos` (`9db5149`), las 185 anteriores salen idénticas,
  byte por byte, a las publicadas en `src/data/paseos/` y `scripts/paseos/controles/` (la rama se reescribe en cada corrida, pero lo de
  esas ciudades no cambia: las corridas siguientes solo suman fuentes de otras ciudades).

## 14. Para retomar desde un hilo nuevo

Esta sección alcanza para seguir el trabajo de paseos **sin la conversación anterior y sin el Proyecto de Claude**. Es una foto del
23/12/2026 y se actualiza al cerrar cada tanda (14.6). Si algo de acá no coincide con el repositorio, manda el repositorio.

### 14.0 Cómo continuar (plan del 22/12/2026)

**Publicado hasta la v58.46** (las nueve ciudades «de siempre» ya son generadas y 245 de las 250 ciudades tienen paseos).

**Plan acordado con Franco el 22/12/2026** (cada versión, con regresión completa, claves, guarda y revisión independiente):

| Versión | Qué |
|---|---|
| v58.37 | Madrid, Barcelona y Lisboa pasan al generador (9.2) |
| v58.38 | Berlín y Múnich, igual |
| v58.39 | Praga, Viena y Londres, igual: queda un solo sistema |
| v58.41 | Gran Bretaña (17 ciudades), publicada junta con la v58.40 |
| v58.43 | Dinamarca, Suecia, Noruega, Finlandia, Islandia y países bálticos, publicada junta con la v58.42 |
| v58.46 | Irlanda, Europa central, microestados, los Balcanes, Grecia, Rumania y Bulgaria (60 ciudades), publicada junta con las v58.44 y v58.45 |
| sin número | Auditoría nueva de todos los paseos con ChatGPT (la pide Franco) y correcciones juntas. Iba a ser la v58.47, pero ese número y los dos siguientes se usaron para otra cosa: la v58.47 fue el Mapa con «Solo mi viaje», la v58.48 es el Inicio con viaje cargado y los colores, y la v58.49 será «Planificación inteligente» en 3 pasos. La auditoría toma el número que esté libre cuando se haga |

El 23/12/2026 Franco aprobó juntar las versiones que faltaban en cuatro publicaciones, cada una con su regresión completa y su revisión:
v58.39 (con la v58.38), v58.41 (con la v58.40), v58.43 (con la v58.42) y v58.46 (con las v58.44 y v58.45).

**Las correcciones de la auditoría anterior de ChatGPT se saltean** (decisión de Franco del 22/12/2026): no se corrigen una por una; van en la auditoría nueva (la próxima versión de paseos, todavía sin número).

**OK para publicar (solo para el hilo del 22/12/2026):** Franco escribió en el chat «Ok hasta la versión 58.46, y publica si todo sale ok. Si no sale
todo ok pregúntame, yo voy a copiar y pegar tu pregunta y responderte. No te tranques. Seguí trabajando con el siguiente». «Todo ok» es: regresión
completa sin fallas nuevas, control de claves y guarda en bloqueo limpios y revisión independiente sin críticos ni importantes. Si una versión no
pasa, se le deja la pregunta escrita y se sigue con la siguiente. **Un hilo nuevo no hereda este OK** (regla 1 de `CLAUDE.md`).

### 14.1 Dónde estamos

- **Publicado:** hasta la v58.46 (el resto de Europa; la v58.43, países nórdicos y bálticos; la v58.41, Reino Unido; la v58.39 pasó Londres, Praga y Viena al generador; los commits se ven con `git log -- src/version.js`). La v58.22 es `937b230`.
- **Paseos:** lo que dice la sección 13. Generados: 245 ciudades y 486 paseos. Escritos a mano: ninguno. Sin paseos: 5.
- **Lo crudo:** rama `importador-datos`, commit `9db5149` al cerrar la v58.46 (cambia en cada corrida). Tiene `raw/<ciudad>.wd.json` de las 250 ciudades;
  `raw/paseos/<ciudad>.osm.json`, `.wv.json` y `.rutas.json` de las ciudades con paseos generados y de las del plan de 14.0. Tiene además fuentes (`.osm.json` y `.wv.json`)
  de las 5 sin paseos (Budva, Flåm, Füssen, Garmisch-Partenkirchen y Vík), bajadas para explorarlas (10, punto 5).
- **En curso:** nada: el plan de 14.0 (v58.37 a v58.46) está hecho y sigue la auditoría nueva (la pide Franco), todavía sin número: las v58.47 a v58.49 no son de paseos (ver la tabla de 14.0). Antes, el 21/12/2026, Franco pidió la tanda por países (v58.25 a v58.32:
  Italia, España, Francia, Alemania, Suiza, Países Bajos, Bélgica y Portugal, una versión por país), ya hecha. **Un OK para publicar vale solo para el hilo y las
  versiones para las que se dio (regla 1 de `CLAUDE.md`).**
- **Pueblos (v58.60, 28/12/2026):** no cambió ningún paseo. En 29 pueblos el paseo principal ahora entra siempre al armado (5.3 y
  `scripts/pueblos/LEEME.md`). Al tocar los paseos de una ciudad: `node scripts/pueblos/generar.mjs`. Franco tiene armados paseos «más lindos»
  por país (Austria y España ya los mostró): van en versiones aparte, una por país, después de la v58.60.
- **El Proyecto de Claude** («APP para viajes») guarda los informes de cada versión y el diseño original. Según el cierre de la v58.22
  y el del hilo que escribió este documento, esos hilos no pudieron leerlo ni escribirlo, así que puede estar atrasado. Para paseos, lo que vale es este documento y el repositorio. Si un hilo
  nuevo tampoco puede leerlo, se le dice a Franco y se sigue.

### 14.2 Ciudades pendientes

**No queda ninguna del plan.** Las 52 ciudades del catálogo original (la base de la v58.7, `tests/unit/fixtures/ids-v587.json`) que no
tenían paseos, más Hallstatt, y las demás ciudades que se sumaron después ya están hechas (v58.21 a v58.46).

**Las «de siempre»: terminadas** (v58.25 Venecia, v58.37 Madrid, Barcelona y Lisboa, v58.38 Berlín y Múnich, v58.39 Londres, Praga y
Viena). No queda ningún paseo escrito a mano; las pruebas que usaban Londres como control arman ahora su propio paseo de muestra (8.3).

**Sin paseos quedan 5:**

- `fussen` y `garmisch` (Alemania): se exploraron y se descartaron en la v58.28 (10, punto 5).
- `flam` (Noruega): ningún recorrido cumple los límites (10, punto 5).
- `vik` (Islandia): no se armó ninguno (10, punto 5).
- `budva` (Montenegro): casco viejo muy chico y ningún recorrido válido hacia las playas (10, punto 5).

Para volver a sacar las tres listas del repositorio (por si este documento quedó atrasado):

```
node --input-type=module -e "
import { readdirSync, readFileSync } from 'node:fs';
import { CITIES } from './src/data/cities.js';
import { MANUALES } from './src/data/manuales.js';
const gen = new Set(readdirSync('src/data/paseos').map(f => f.replace(/\.js$/, '')));
const base = Object.keys(JSON.parse(readFileSync('tests/unit/fixtures/ids-v587.json', 'utf8')));
const mano = id => ((MANUALES[id] || {}).walks || []).length > 0;
const sin = CITIES.filter(c => c.ready && !gen.has(c.id) && !mano(c.id)).map(c => c.id);
const a = sin.filter(id => base.includes(id)), c = sin.filter(id => !base.includes(id));
console.log('A · plan acordado (' + a.length + '):', a.join(' '));
console.log('B · de siempre:', CITIES.filter(x => mano(x.id)).map(x => x.id + ' ' + MANUALES[x.id].walks.length).join(' · '));
console.log('C · el resto (' + c.length + '):', c.join(' '));
"
```

### 14.3 Decisiones abiertas (esperan a Franco; ninguna se hace sin su OK)

1. **Cambios del motor para los paseos** (desvíos a lugares cercanos, respetar el sentido recomendado y recortar un paseo que no entra en
   el día). Según el cierre de los hilos anteriores, hay un diseño aprobado por Franco que vive en el Proyecto
   (`claude/diseno-paseos-a-pie.md`) y **no está en este repositorio ni implementado**. El 19/12/2026 Franco pidió no tocar el motor.
   Este documento **no** es una autorización: antes de empezar hay que pedirle el diseño y su OK de nuevo, para esa tarea.
2. **Sacar también los paseos `deSiempre` de la búsqueda** cuando no se piden paseos (10, punto 3).
3. **El tope de 7 lugares pegados** del motor (10, punto 2).
4. **Los dos recorridos que cambiaron en la v58.22** («Eje histórico» en París y «Roma Antigua»): falta que Franco los mire y diga si
   quedan así.
5. **Detalles de redacción de la v58.21 que quedaron sin corregir.** La lista estaba en el informe de esa versión (en el Proyecto). Uno
   se ve en el repositorio: el consejo de un paseo de Atenas dice «donde termina el paseo», que deja de ser cierto si el planificador lo
   da vuelta (el control de texto no lo detecta: ver 3.5). Al tocar una ciudad ya hecha, releer sus consejos con ese ojo.
6. **Resuelto el 22/12/2026:** el orden y las tandas que siguen están en 14.0 (primero las «de siempre», v58.38 y v58.39; después las ciudades nuevas, por
   región). Cada tanda grande es riesgo masivo (nivel 3 de `CLAUDE.md`): se revisa por lotes y con una muestra.

### 14.4 Limitaciones conocidas, en corto

El detalle está en la sección 10 y en 8.4. Las que más pesan al planificar:

- El sistema no inventa paseos: cada uno lo define y lo revisa alguien. No hay atajo automático que mantenga la calidad.
- Los controles miden forma y geometría; que el recorrido sea agradable y que cada hecho sea cierto se comprueba a ojo.
- Solo paseos lineales de 0,8 a 5,5 km: sin circuitos ni idas y vueltas.
- El planificador puede dar vuelta cualquier paseo y no mira el sentido recomendado.
- Venecia y las ciudades muy grandes en OpenStreetMap son los casos a vigilar.
- Lo crudo vive solo en la rama `importador-datos`; el recorrido depende de un servicio público.

### 14.5 Primeros pasos de un hilo nuevo

1. `bash scripts/dev/preparar-entorno.sh` y resolver lo que marque con ✗.
2. `git ls-remote origin refs/heads/main refs/heads/importador-datos` y comparar con 14.1. Si `main` avanzó, mirar con `git log` qué
   entró (la v58.22 es `937b230`; la v58.23 suma Ámsterdam y Estambul, la v58.24 las seis de Austria, la v58.25 las 29 de Italia, la v58.26 las 19 de España, la v58.27 las 19 de Francia, la v58.28 las 20 de Alemania, la v58.29 las 13 de Suiza, la v58.30 las 5 de Países Bajos, la v58.31 las 5 de Bélgica, la v58.32 las 6 de Portugal, la v58.37 Madrid, Barcelona y Lisboa, la v58.38 Berlín y Múnich, la v58.39 Londres, Praga y Viena, la v58.41 las 17 del Reino Unido, la v58.43 las 26 nórdicas y bálticas y la v58.46 las 60 del resto de Europa: se ven con `git log -- src/version.js`).
3. Intentar leer el estado del Proyecto como dice `CLAUDE.md`. Si no se puede, decírselo a Franco en una línea y seguir con esto.
4. Leer este documento entero. Como mínimo: 0, 4, 9, 10 y 11.
5. Comprobar que el punto de partida está sano, sin cambiar nada:

   ```
   git fetch origin importador-datos && mkdir -p <T> && git archive FETCH_HEAD raw | tar -x -C <T>
   node scripts/paseos/generar.mjs --raw <T>/raw --out <T>/out --controles <T>/ctl
   diff -rq <T>/out src/data/paseos && diff -rq <T>/ctl scripts/paseos/controles && echo IDENTICO
   bash scripts/dev/verificar.sh unit --solo=paseos-datos,paseos-gen,traza,paseos,ids,registro,armado
   ```

   Tiene que decir «486 paseo(s) en 245 ciudad(es) · 292 con avisos · 0 descartado(s)», `IDENTICO` y 0 fallas. Si no, se frena y se avisa.
6. **Confirmar con Franco antes de empezar una tanda.** Las ciudades de cada versión están en la tabla de 14.0; el OK para publicar no se hereda.
   Lo que no está en esa tabla no se empieza por cuenta propia.
7. Rama de trabajo nueva para la versión y, de ahí en más, la sección 9 (9.1 para una ciudad nueva, 9.2 para una de siempre).

### 14.6 Qué actualizar acá al cerrar cada tanda

En la misma versión que suma los paseos: la sección 13 y 14.1 (cantidades y commits), 14.2 (sacar las ciudades hechas), el punto 5 de la
sección 10 (avisos vigentes), 8.3 si cambió algún valor fijo y 14.3 si Franco decidió algo. Un documento atrasado es peor que ninguno.
