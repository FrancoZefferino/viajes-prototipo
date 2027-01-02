# Belanco — prototipo v58.8 (63 ciudades, con cuentas)

App web para armar un viaje sobre el mapa real: marcás qué día vas a cada lugar, la app calcula el mejor recorrido de cada día y te dice si conviene caminar o tomar transporte.

## Cómo abrirlo

1. Necesitás **Node.js** (versión LTS) de https://nodejs.org. Comprobalo con `node -v` (18 o más).
2. Descomprimí el zip y abrí en **VS Code** la carpeta que contiene `package.json` (Archivo → Abrir carpeta).
3. En la terminal de VS Code (Terminal → Nueva terminal):

   ```
   npm install
   npm run dev
   ```

4. Se abre Chrome en `http://localhost:5173`.

> Necesita internet: el mapa, las fotos, el trazado por calles y la búsqueda del hotel se cargan en vivo.
> La v6 sigue usando los datos guardados de la v4 y la v5 (tu viaje de prueba se mantiene). Si querés empezar limpio: menú ☰ → *Borrar mi viaje y empezar de cero*.

## Paseos a pie: cómo se generan (desde la v58.21)

Los paseos a pie nuevos no se escriben a mano con coordenadas: se arman con datos abiertos (OpenStreetMap, Wikidata y Wikivoyage) y cada paso deja rastro. No se usa Komoot, AllTrails ni Wikiloc.

1. **Fuentes.** En GitHub, *Actions → Importador de lugares*, etapa `paseosf <ciudad …>`: baja de OpenStreetMap las calles con nombre que rodean los lugares de la ciudad, sus calles peatonales, senderos, escaleras, puentes, muelles, miradores, plazas, parques, esculturas, monumentos y fuentes con nombre, y los senderos señalizados (rutas a pie) con sus tramos, tengan nombre o no; y de Wikivoyage el artículo en español y en inglés, solo como referencia (no se copia ni se traduce). Queda en la rama `importador-datos`, carpeta `raw/paseos/`.
2. **Definición.** `scripts/paseos/definiciones/<ciudad>.mjs`: por cada paseo, sus puntos de paso («anclas»: referencias a datos bajados, como `b:<id de un lugar de Belanco>`, `wd:Q…` o `osm:w…@0.5`; ninguna coordenada se escribe a mano), el texto propio, los lugares que nombra y de dónde sale cada hecho. Si hace falta una calle que no vino, se la pide por nombre (`CALLES`) o por número (`EXTRAS`) y se corre de nuevo `paseosf`.
3. **Trazado.** Etapa `paseost <ciudad …>`: un pedido por paseo al servicio público de rutas a pie de OpenStreetMap (el mismo que usa la app), como mucho uno por segundo; lo que no cambió no se vuelve a pedir. Queda en `raw/paseos/<ciudad>.rutas.json`.
4. **Generar.**

   ```
   git fetch origin importador-datos && mkdir -p /ruta/vacia && git archive FETCH_HEAD raw | tar -x -C /ruta/vacia
   node scripts/paseos/generar.mjs --raw /ruta/vacia/raw --informe informe-paseos.md
   ```

   Escribe `src/data/paseos/<ciudad>.js` solo con los paseos que pasan todos los controles (`scripts/paseos/controles.mjs`: anclas, rodeos, retrocesos, largo, lugares nombrados, superposición, texto sin precios ni horarios…) y `scripts/paseos/controles/<ciudad>.json` con el rastro de cada uno. Un paseo con una falla no se genera y queda en el informe con su motivo; uno con avisos se genera marcado «dudoso». Una ciudad puede terminar con un paseo o con ninguno: la app lo dice en vez de inventarlo.

**Para elegir las anclas** está `node scripts/paseos/explorar.mjs --raw /ruta/vacia/raw <ciudad>` (no usa internet): sin más, lista las calles con nombre, plazas, miradores, puentes, monumentos y senderos señalizados; con `--lugares`, los lugares de Belanco con su referencia; con `--calle "<nombre>"` o `--ruta "<nombre>"`, los tramos de esa calle o de ese sendero en orden, con su número; con `--cerca <referencia o lat,lng> --radio <metros>`, lo que hay cerca, con la fracción ya escrita (`osm:w123@0.37`); con `--busca <texto>` y `--wv <texto>`, búsqueda por nombre y en los artículos de Wikivoyage.

**Para probar un recorrido antes de fijarlo** (hace falta salida a `routing.openstreetmap.de`): desde una carpeta de trabajo que tenga `raw/` y accesos a `scripts/` y `src/`, `IMPORTADOR_UA='prueba-paseos/1.0' node scripts/importador/descargar.mjs paseost <ciudad>` y después el generador con `--raw`, `--out` y `--controles` apuntando a esa carpeta. El recorrido que se publica es siempre el que pidió GitHub (paso 3).

**Para mirar los paseos sobre el mapa real**: `python3 scripts/paseos/hoja.py --salida <carpeta> [--paseos <dir>] [--controles <dir>] [ciudad …]` arma una imagen por paseo, `hoja.html` y `hoja.pdf` (necesita salida a `tiles.openfreemap.org` y el paquete de MapLibre de las pruebas). Cada paseo se mira antes de publicarlo; la hoja es un documento de trabajo y no va a `docs/`.

Cada paseo generado lleva dos formas del mismo recorrido: `traza` (el recorrido completo, que la app dibuja sin pedir nada a internet) y `path` (hasta 12 puntos de esa traza, que usa el planificador). Los kilómetros son el largo de la traza; los minutos, una estimación por fórmula.

**Estado en la v58.46.** Tienen paseos generados 245 ciudades (486 paseos). Las 8 de la v58.21, con paseos nuevos (23): Oslo (4), Florencia (4), Budapest (3), Atenas (3), Sevilla (3), Oporto (3), Dubrovnik (2) y Hallstatt (1). Desde la v58.22, París (13) y Roma (8): son sus paseos «de siempre», revisados con este método. Desde la v58.23, Ámsterdam (4) y Estambul (5): ciudades de la base de la v58.7 que todavía no tenían paseos recomendados, hechos con el mismo generador (solo se escribió su archivo de definiciones). Desde la v58.24, las seis ciudades de Austria que faltaban: Salzburgo (3), Innsbruck (2), Graz (2), Linz (2), Melk (1) y Zell am See (1), también con el mismo generador y solo con su archivo de definiciones. Desde la v58.25, las 29 ciudades de Italia (49 paseos): Milán (3), Nápoles (3), Bolonia (2), Verona (2), Palermo (2), Siena (2), Pisa (2), Turín (2), Catania (2), Génova (2), Padua (2), Rávena (2), Asís (2), Lecce (2), Sorrento (1), Amalfi (1), Taormina (1), Bari (1), Positano (1), Matera (1), Lucca (1), Perugia (1), San Gimignano (1), Alberobello (1), Siracusa (1), La Spezia (1), Monterosso (1) y Portofino (1), más los 5 paseos de siempre de Venecia, revisados con este método. Desde la v58.26, 19 ciudades de España (34 paseos): Valencia (3), Granada (2), San Sebastián (2), Málaga (2), Bilbao (2), Ronda (2), Cádiz (2), Toledo (2), Córdoba (2), Segovia (2), Gerona (2), Santiago de Compostela (2), Zaragoza (2), Tarragona (2), Palma (1), Salamanca (1), Alicante (1), Marbella (1) e Ibiza (1), también con el mismo generador y solo con su archivo de definiciones. Desde la v58.27, 19 ciudades de Francia (31 paseos): Marsella (3), Niza (2), Estrasburgo (2), Lyon (2), Burdeos (2), Aix-en-Provence (2), Lille (2), Montpellier (2), Ruan (2), Saint-Malo (2), Toulouse (2), Annecy (1), Antibes (1), Aviñón (1), Cannes (1), Carcasona (1), Colmar (1), Mont-Saint-Michel (1) y Nantes (1), con el mismo generador y solo con su archivo de definiciones. Desde la v58.28, 20 ciudades de Alemania (27 paseos): Potsdam (3), Hamburgo (2), Colonia (2), Lübeck (2), Ratisbona (2), Tréveris (2), Núremberg (1), Heidelberg (1), Dresde (1), Fráncfort (1), Düsseldorf (1), Stuttgart (1), Bremen (1), Leipzig (1), Rothenburg ob der Tauber (1), Friburgo (1), Bamberg (1), Wurzburgo (1), Aquisgrán (1) y Baden-Baden (1), con el mismo generador y solo con su archivo de definiciones. Desde la v58.29, 13 ciudades de Suiza (26 paseos): Zúrich (3), Ginebra (3), Berna (3), Basilea (3), Lucerna (2), Grindelwald (2), Lausana (2), Lugano (2), St. Moritz (2), Interlaken (1), Zermatt (1), Lauterbrunnen (1) y Montreux (1), con el mismo generador y solo con su archivo de definiciones. Desde la v58.30, 5 ciudades de Países Bajos (10 paseos): Róterdam (3), La Haya (2), Utrecht (2), Delft (2) y Giethoorn (1), con el mismo generador y solo con su archivo de definiciones. Desde la v58.31, 5 ciudades de Bélgica (12 paseos): Gante (3), Amberes (3), Bruselas (2), Brujas (2) y Lovaina (2), con el mismo generador y solo con su archivo de definiciones. Desde la v58.32, 6 ciudades de Portugal (11 paseos): Lagos (2), Faro (1), Sintra (2), Cascais (2), Coímbra (2) y Évora (2), con el mismo generador y solo con su archivo de definiciones. Y, desde la v58.37, Madrid (6), Barcelona (6) y Lisboa (5), desde la v58.38, Berlín (6) y Múnich (5), y desde la v58.39, Londres (8), Praga (5) y Viena (5): son sus paseos «de siempre», revisados con este método (mismos ids y orden). Desde la v58.41, 17 ciudades del Reino Unido (40 paseos): Edimburgo, Glasgow, Liverpool, Belfast, York y Cardiff (3 cada una) y Oxford, Bath, Mánchester, Cambridge, Brighton, Canterbury, Windsor, Stratford, Inverness, St Andrews y Stirling (2 cada una). Desde la v58.43, 26 ciudades nórdicas y bálticas (51 paseos): Copenhague, Estocolmo, Bergen, Gotemburgo y Helsinki (3 cada una); Tromsø, Stavanger, Trondheim, Malmö, Visby, Aarhus, Odense, Roskilde, Turku, Tampere, Reikiavik, Tallin, Riga, Vilna y Kaunas (2 cada una); y Ålesund, Uppsala, Rovaniemi, Akureyri, Tartu y Jūrmala (1 cada una). Flåm y Vík no tienen. Desde la v58.46, el resto de Europa, 60 ciudades (85 paseos): Dublín, Killarney, Cork, Cracovia, Varsovia, Poznań, Pécs, Bratislava, Luxemburgo, Mónaco, Split, Zagreb, Liubliana, Santorini, Rodas, Salónica, Bucarest, Brașov, Sofía, Plovdiv, Ohrid, Prizren, Tirana, Berat y La Valeta (2 cada una); y Galway, Kilkenny, Gdansk, Breslavia, Zakopane, Český Krumlov, Karlovy Vary, Kutná Hora, Eger, Vaduz, San Marino, Zadar, Rovinj, Pula, Hvar, Šibenik, Bled, Piran, Maribor, Sarajevo, Mostar, Kotor, Cetinje, Belgrado, La Canea, Míkonos, Heraclión, Sibiu, Sighișoara, Cluj-Napoca, Timișoara, Veliko Tarnovo, Skopie, Gjirokastër y Sarandë (1 cada una). Quedan sin paseos Budva, Flåm, Vík, Füssen y Garmisch-Partenkirchen. Un paseo de siempre revisado conserva su id y su lugar en la lista —los viajes guardados apuntan a él— y lo declara en su definición con `deSiempre: true` (el control de id lo deja pasar sin el nombre de la ciudad, y el armado lo sigue teniendo a la vista aunque no se pidan paseos, como antes; `tests/unit/paseos-datos.test.mjs` comprueba que solo lo lleven ids que ya existían en la v58.7). Desde la v58.39 no queda ningún paseo escrito a mano. En una ciudad que todavía no tiene paseos recomendados, la pestaña «Paseos a pie» lo dice y explica cómo armar uno propio. `tests/unit/paseos-datos.test.mjs` vuelve a controlar cada paseo publicado contra su registro (y prueba el control con copias rotas a propósito); `tests/unit/fixtures/etapa-5.json` declara los ids nuevos de la v58.21 y `etapa-6.json`, con su motivo, que los datos de París y Roma cambiaron a propósito en la v58.22 (mismos ids, mismo orden); `etapa-7.json` declara los 9 ids nuevos de Ámsterdam y Estambul de la v58.23 y `etapa-8.json`, los 11 de Austria de la v58.24, `etapa-9.json`, los 44 de Italia de la v58.25 (con Venecia como ciudad corregida: mismos ids, mismo orden), `etapa-10.json`, los 34 de España de la v58.26, `etapa-11.json`, los 31 de Francia de la v58.27 y `etapa-12.json`, los 27 de Alemania de la v58.28, `etapa-13.json`, los 26 de Suiza de la v58.29, `etapa-14.json`, los 10 de Países Bajos de la v58.30, `etapa-15.json`, los 12 de Bélgica de la v58.31 y `etapa-16.json`, los 11 de Portugal de la v58.32, `etapa-17.json`, con su motivo, que los datos de Madrid, Barcelona y Lisboa cambiaron a propósito en la v58.37, `etapa-18.json`, los de Berlín y Múnich en la v58.38, y `etapa-19.json`, los de Londres, Praga y Viena en la v58.39; `etapa-20.json` declara los 40 ids del Reino Unido de la v58.41; `etapa-21.json`, los 51 de los países nórdicos y bálticos de la v58.43, y `etapa-22.json`, los 85 del resto de Europa de la v58.46.

## Qué hay de nuevo en la v58.74 (lo más importante, en los primeros días)

La Torre Eiffel «debería ser el uno o el dos» (pedido de Franco del 2/1/2027). Cambia en qué orden quedan los días y, a veces, con quién comparte el día lo más importante: es motor, con su OK del 2/1/2027.

- **El monumento número uno de cada ciudad va el día 1 o el 2, y el museo número uno, en los 3 primeros.** Hasta la v58.73 los días se ordenaban solo por cansancio y lo más importante caía donde tocara: en París, en 8 días, la Torre Eiffel quedaba en el sexto. Si los dos no pueden estar en término, primero el monumento. En un viaje de varias ciudades se cuenta desde el primer día en cada una.
- **Si en esas fechas cierra, o esos días ya están completos, va el primer día que se pueda.**
- **Con eso fijo, los días se ordenan como siempre**: los que menos se caminan, en el 3, el 6 y el 9 del viaje; los demás, de más a menos.
- **Para ordenarlos, cada día se mueve entero, con las mismas visitas.** Los días con entrada, con traslado o con horario propio no se mueven.
- **Al elegir qué va en cada día, lo más importante no queda donde después no se lo puede adelantar**: ni en el día en que hay que irse, ni con algo que cierra justo en las primeras fechas, mientras haya otra forma. Por eso puede cambiar qué visitas van juntas y, a veces, alguna de las menos importantes. El monumento y el museo se miran juntos, para que adelantar uno no atrase al otro. Nunca quedan afuera por esto.
- **También vale si todos los días empiezan más tarde** (a las 10:00, por ejemplo). Hasta la v58.73, empezando después de las 9:30 los días no se ordenaban.
- **El número uno es el primero de su tipo en nuestro catálogo** entre lo que el viaje visita: es un orden de importancia nuestro, no un dato de cantidad de visitas. Si la persona lo excluye, manda el que le sigue (hasta el tercero). Si ya tiene su día (una entrada dentro del viaje, un día que no se rehace), los demás no se apuran por él.
- **Vale para lo que se arma desde ahora**: un itinerario ya guardado no cambia hasta que se vuelve a planificar.

Medido en 75 viajes de 5 y 8 días (15 ciudades, empezando lunes, martes, sábado y domingo), contra la v58.73: el monumento número uno en los 2 primeros días pasa de 20 a 75 viajes, y el museo número uno en los 3 primeros, de 32 a 75. A cambio, el tercer día se camina un poco más (de 5,1 a 5,4 km de promedio) y es el que menos se camina en 22 viajes, no en 35. El viaje entero queda igual: 3.338 visitas contra 3.310 y la misma caminata. En 27 estadías de 4 y 5 días con llegada a las 16:00 y salida a las 14:00, los dos en término pasan de 9 a 27. Y en 30 más apretadas, de 3 y 4 días, entra lo mismo de importante que antes (173 de 180).

Pruebas: `tests/unit/reparto.test.mjs`, `tests/unit/primeros-dias.test.mjs`, `tests/unit/fin-del-dia.test.mjs`, `tests/browser/t67.py` y `tests/browser/t77.py`.

## Qué hay de nuevo en la v58.73 (el alojamiento queda fijo en el mapa)

«Eso tendría que quedar fijo. Que no se corra "tan fácil"» (pedido de Franco del 2/1/2027). No cambia cómo se arma: el motor no se tocó.

- **El ícono de la cama ya no se arrastra.** Hasta la v58.72, al mover el mapa con el dedo sobre el ícono, el alojamiento se corría y se guardaba en el momento: los recorridos pasaban a salir de otro lugar. Ahora el dedo mueve el mapa.
- **Se cambia solo a propósito**, desde su tarjeta en «Ciudades, fechas y alojamiento» o desde «Planificación inteligente»: «Cambiar», y ahí se lo busca por nombre o dirección, o se toca «Señalar en mapa».
- **Mientras se señala un punto, el toque siempre lo marca**, caiga donde caiga: también sobre la cama, un pin, el cartelito de un tramo o un paseo dibujado. Hasta la v58.72 ahí no se marcaba nada, y un pin o un paseo abrían su ficha. Vale igual para «Marcar en el mapa» de un lugar propio. Si había una ventanita de una estación abierta, se cierra al empezar.
- **«Señalar en mapa» no queda esperando.** Se corta al irse a otra sección, y también si el alojamiento se elige en el buscador o se cancela. Hasta la v58.72 seguía prendido, y más tarde un toque en el mapa lo corría. Un lugar propio a medio cargar sí sigue: no se guarda hasta «Guardar lugar», y se perdería lo escrito. Además hay un modo por vez: pedir otra cosa en el mapa («Crear paseo a pie», por ejemplo) apaga la anterior.
- **Un alojamiento que ya se había corrido no vuelve solo**: no hay cómo saber dónde estaba. Se pone de nuevo con «Cambiar».

Prueba: `tests/browser/t91.py`.

## Qué hay de nuevo en la v58.72 (el asistente, con lo recomendado ya puesto)

«Planificación inteligente» trae puesto lo que casi siempre conviene, para cambiarlo solo si hace falta (pedido de Franco del 31/12/2026). Cambia lo que se arma: es motor, con su OK del 1/1/2027.

- **Horario recomendado: de 09:00 a 19:30** (20:30 en Intenso). Dice «Recomendado» hasta que se lo cambia; la hora que se elige a mano no se pisa, ni al cambiar el ritmo ni al volver a planificar. El resto de la app sigue en las 09:30: un día armado a mano no se corre. Un viaje de antes que había quedado con lo que venía puesto (09:30 y sin límite) también abre con lo recomendado; si se había elegido otra cosa, se respeta.
- **«Mi viaje» no dice «Elegiste…» de lo que nadie eligió.** La hora de terminar recomendada la respetan el armado y el repaso del final, pero no se guarda con el día. La que se elige sí, como siempre. (Las 09:00 tampoco llevan cartel: es la hora de siempre del asistente.)
- **Paseos a pie según los intereses**: con 3, 4 o 5 vienen prendidos; con 0, 1 o 2, no. Ciudad por ciudad: si en una interesan y en otra no, dice en cuáles van. Apagarlos (o prenderlos) a mano se recuerda con el viaje hasta que se cambia ese interés en el paso 1 del asistente. Solo cuentan las ciudades que tienen paseos.
- **El día que se llega a la tarde se aprovecha.** Hasta la v58.71, en Relajado un día que arrancaba después de las 16:22 quedaba vacío, y en Equilibrado desde las 18:30, aunque hubiera tiempo. Ahora se usa lo que queda hasta la hora de terminar, con un tope de media jornada de su ritmo.
- **Si no queda tiempo, se dice** antes («Sin tiempo», con el motivo y cómo sumar algo) y no traba «Continuar». Después, «Itinerario listo» dice por qué un día quedó sin visitas: porque en ese rato no entraba ninguna, o porque no había más lugares para sumar.
- **Un día sin tiempo no pierde lo que no puede faltar.** Una entrada comprada queda siempre en su fecha, y un imprescindible va si cabe entero antes de la hora de terminar. Si no entra en ningún día de su ciudad, se avisa con el motivo (no queda tiempo, o cierra ese día) en vez de desaparecer.

**En el motor** (`src/lib/autoplan.js`): `general` y `especial` (la hora de terminar de todos los días no vuelve «especial» a un día: sin esto se apagaban el orden por cansancio y los días libres), `tarde` y `finSinLimite` (el día que arranca a la tarde), y `noEntraron` (los imprescindibles que no cabían en una ciudad donde ningún día tiene tiempo). `optimizer.js` y `routing.js` no se tocaron. La memoria del horario está en `src/lib/wizmodel.js` (`horarioInicial`, marcas `rf` y `ru`) y la pantalla en `src/main.js`. Pruebas: `tests/unit/fin-del-dia.test.mjs` y `tests/browser/t90.py`.

## Qué hay de nuevo en la v58.71 («Planificación inteligente», más clara)

Los tres pasos del asistente, rediseñados con las láminas que aprobó Franco el 1/1/2027. Cambia cómo se ven y cómo se tocan, no cómo se arma: las horas, los límites y las preferencias que llegan al armado son los mismos.

- **El avance tiene nombres**: «Preferencias · Horarios · Visitas», también dentro de lo que abre cada paso y en el traslado. Se fueron la estrellita y el violeta: todo lo que avanza va en verde.
- **Preferencias.** Cada interés, con su nombre arriba y seis botones separados. «Movilidad» dice las dos cosas que elegiste («Equilibrado · Transporte») y sus opciones se llaman Ahorrar, Equilibrado y Comodidad, igual que en Perfil.
- **Horarios.** «Empezar a las» y «Terminar antes de las» están siempre a la vista. La segunda dice «Sin límite» hasta que la tocás; ahí propone las 19:30 y aparece «Quitar límite». (Antes había que elegir entre «Según mi ritmo» y «Hora máxima».) Cada día se abre en la misma lista, sin otra pantalla ni «Guardar día», y si una hora no sirve lo dice ahí mismo. Con varias ciudades, los días van agrupados por ciudad.
- **Días con traslado.** Si el traslado deja menos de 75 minutos, el armado no pone nada ese día (siempre fue así): ahora la fila dice «Sin tiempo». Falta lo mismo para quien llega a la tarde: según el ritmo, un día que arranca a las 18:30 puede quedar vacío y la fila no lo dice (se resolvió en la v58.72). Si el límite general no entra en un día que se llega tarde, la fila dice «Revisá el horario» y adentro está el motivo.
- **Visitas**, ahora «Últimos detalles»: la foto y las fechas del viaje, Lugares, Actividades y Presupuesto; los límites de visitas por día, en «Configuración avanzada»; y «Todo listo para planificar» con el resumen. El botón es «Crear mi itinerario».
- **El traslado entre ciudades** ya no abre en una hora cualquiera: la salida, a las 12:00; la llegada, 2 horas después de la salida. Hasta que se toca dice «Elegir hora»: nada queda cargado solo.
- **«Los restaurantes los elegís vos»** pasó del asistente a «Mi viaje», donde se ve el itinerario armado, con un enlace a Explorar y una ✕ para no verlo más.

Lo que viene después (empezar a las 09:00, las 19:30 ya puestas, los paseos prendidos según tus intereses) cambia lo que se arma: es motor y va en otra versión. El motor no se tocó. El código está en `src/main.js` (desde «el marco: encabezado, avance…»), `src/lib/wizhours.js` y `src/style.css`. Pruebas: `tests/unit/al-tocar.test.mjs` y `tests/browser/t89.py`.

## Qué hay de nuevo en la v58.70 (la barra de abajo, también al crear el viaje)

Al tocar «Crear viaje» desaparecía la barra de abajo: elegir países, ciudades y fechas, «Revisá tu viaje» y «Planificación inteligente» parecían ventanas emergentes, y para mirar otra sección había que cerrar todo y perder lo elegido. Pedido por Franco el 31/12/2026. Es navegación del celular y la tableta (hasta 900 px de ancho); en la computadora no cambia nada.

- **La barra queda siempre a la vista** en esas pantallas, en los 3 pasos del asistente, en lo que abren y en el traslado. Se esconde solo mientras se arma el itinerario.
- **Viven dentro de «Inicio».** Tocar Mapa, Mi viaje, Entradas o Ajustes lleva ahí; volver a «Inicio» deja todo donde estaba (el país, lo escrito, las fechas a medio elegir, las horas del traslado, las preferencias sin guardar). Otro toque en «Inicio» lleva a la portada.
- **En la portada, «Seguir con tu viaje» y «Empezar de nuevo».** Si ya hay otro viaje, el nuevo se ve aparte en Inicio, para seguirlo o descartarlo. Antes de descartar algo, pregunta. «Planificar mi viaje», desde cualquier sección, también sigue con lo que había.
- **Una flecha en lugar de la ✕.** Vuelve un paso; desde el primero sale a la portada (o a la sección de la que se venía, si no se eligió nada) y lo elegido queda esperando.
- **Si mientras tanto cambió el viaje**, el asistente se pone al día: visitas, fechas, ciudades, horarios quitados en «Mi viaje», preferencias, viajeros y moneda. Lo demás queda como se dejó.
- **Un viaje que ya existe nunca se pisa**: si entra otro por un enlace mientras uno espera, el que esperaba se guarda aparte.
- Como siempre, lo que está a medio armar no se guarda en el teléfono: al cerrar la app del todo se pierde.

El código está en `src/main.js` («la barra de abajo mientras se crea el viaje») y lo que no depende de cómo se dibuja, en `src/lib/recorrido.js`. El motor no se tocó. Pruebas: `tests/unit/recorrido.test.mjs` y `tests/browser/t88.py`.

## Qué hay de nuevo en la v58.69 (un mismo lugar, una sola vez)

En el catálogo había lugares cargados dos veces con distinto nombre (el «Museo Reina Sofía» y el «Museo Nacional Centro de Arte Reina Sofía») y otros que se ven sí o sí en la visita de uno más grande (la Capilla Sixtina y los Museos Vaticanos). El armado ponía los dos, muchas veces el mismo día. Pedido por Franco el 30/12/2026, hecho y medido el 31/12/2026 y el 1/1/2027. La guía completa (cómo se anota, qué no es un repetido, casos conocidos) está en `scripts/repetidos/LEEME.md`.

- **La regla, la misma en todas las ciudades: si con visitar uno ya viste el otro, se ofrece uno solo.** Se revisaron las 250 ciudades: 616 repetidos en 180 (56 son el mismo lugar con otro nombre, 514 están adentro de otro y 46 no son un lugar para visitar aparte, como un museo que cerró o un palacio que ya no existe). Otros 350 pares se parecen, se miraron uno por uno y no lo son. Ante la duda no se junta. No se tocan los barrios, los parques y las islas con cosas adentro, las torres y cúpulas con entrada propia ni los museos de un mismo edificio que se visitan por separado.
- **Nada se borra.** El repetido sigue en los datos con su número de siempre, porque los viajes guardados apuntan a él. Lo que cambia es lo que se ofrece: el armado, el mapa, Explorar, los imprescindibles, las sugerencias y la cantidad de lugares de cada ciudad muestran uno solo (9.937 lugares de los 10.553 publicados; París dice 113 y no 120).
- **El que queda** es el que la gente busca y el que abarca la visita: la Acrópolis, no el Partenón. Dura la visita completa, siempre como estimado (la Acrópolis pasa de 45 min a 2 h; la Alhambra, de 1 h 15 a 3 h; 105 lugares en total), y su ficha dice «En la misma visita: …» o «También figura como…». Si es un lugar gratis con un museo adentro que se paga (el Castillo de Nantes, la Catedral de Amalfi), agrega «(puede tener entrada aparte)». Buscar «Partenón» trae la Acrópolis. Lo escrito a mano no se esconde nunca.
- **Los viajes guardados no pierden nada**: el que ya usaba un repetido (en sus días, favoritos, entradas, notas, paseos o excursiones) lo sigue viendo. Si algo de adentro se visita aparte, el que lo contiene dura lo de siempre: no se cuenta dos veces.
- **Al armar, lo que la persona eligió no se pierde y nunca va dos veces.** Pedir algo que está adentro es pedir la visita que lo contiene, y el resultado lo dice. Con los dos nombres de un mismo lugar elegidos va uno solo, y excluir un lugar lo excluye con todos sus nombres. Un favorito no pasa a un lugar que el armado no pondría (se paga y se pidió solo lo gratuito, abre a las 15, es de un tipo que se puso en cero en esa ciudad): queda como estaba. Y marcar un favorito nunca hace desaparecer el lugar: si ese nombre no puede entrar y el otro sí, va el otro.
- **Lo importante sigue protegido** (v58.68): si el repetido era de los 3 primeros monumentos o museos, el que queda es de los 3 primeros del suyo (Ronda, Timișoara, Bratislava, Dresde, Carcasona, Annecy y Bari). Un edificio que ya no existe no presta su importancia: el Coloso era el primero de Rodas, y eso no hace del fuerte del puerto lo primero para ver.
- **La causa, arreglada.** El importador no reconocía lo escrito a mano cuando su título de Wikipedia era una redirección; ahora lo compara por su número de Wikidata. Y una prueba avisa si aparece un par nuevo evidente (mismo nombre, mismo punto o misma página de Wikipedia) que nadie miró.
- **Un horario mal leído, también.** Cuando OpenStreetMap trae la mañana y la tarde en dos reglas («Mo-Sa 10:00-13:00; Mo-Fr 15:00-17:30»), el importador se quedaba con la segunda y el lugar parecía abrir recién a la tarde. Cambian 6 lugares de 5 ciudades (Annecy, Faro, Rothenburg, Segovia y Split); el Museo Arqueológico de Split no salía nunca en un viaje y ahora sale.

El motor (`autoplan.js`, `optimizer.js`, `routing.js`) no se tocó: arma con la lista de lugares de la ciudad, y los repetidos ya no están en ella.

Medido contra la v58.68 en las 180 ciudades con repetidos (540 viajes de 2, 3 y 5 días con paseos, 1.800 días, con menos tiempo de armado que la app; una corrida de cada versión, y de una corrida a otra un viaje cambia un poco):

| | v58.68 | v58.69 |
|---|---|---|
| Viajes con una misma visita puesta dos veces | 310 | 0 |
| …y las dos el mismo día | 281 | 0 |
| Visitas de más por repetidos | 455 | 0 |
| Visitas a algo que no es un lugar aparte | 27 | 0 |
| Visitas (sin contar paseos) | 10.097 | 9.823 |
| …de esas, distintas | 9.615 | 9.823 |
| Lo más importante que entra | 3.136 de 3.168 | 3.117 de 3.150 |
| Días con visitas | 1.761 | 1.751 |
| Días libres (sin visitas) | 39 | 49 |
| Días con 3 visitas o menos | 70 | 87 |
| …contando solo visitas distintas: días con una o dos | 25 | 15 |
| Días que terminan antes de las 15:00 | 173 | 186 |
| Visitas que llegan antes de abrir o se pasan del cierre | 28 | 25 |
| El día que termina más tarde | 19:05 | 19:42 |
| Kilómetros a pie, en total | 4.389 | 4.427 |
| Saltos de más de 1,2 km, en total | 746 | 778 |

Lo importante que falta es casi siempre por horario o por tiempo, igual que antes. En Toulouse, por ejemplo, el Museo de los Agustinos tomó el horario confirmado de su convento y cierra justo los dos días del viaje medido (martes y miércoles): antes se proponía cerrado.

Lo que hay que saber:

- **Los minutos de las visitas completas son estimados, y en ningún caso se confirmó en el sitio oficial que sea una sola entrada.** Por eso la app dice «en la misma visita», nunca «con la misma entrada».
- **Un viaje guardado que tenía la Acrópolis sola muestra ese día más largo**: la duración sale del catálogo. Es más cercano a la realidad, pero se nota.
- **En pueblos chicos puede quedar un día libre más o un día más corto**: había días que se llenaban con el mismo lugar dos veces (en Hallstatt, 4 días, uno era la iglesia, su altar y el lago; ahora queda un día con una sola visita). Si quedan días libres, la app lo dice, como siempre.
- **Un viaje guardado puede mostrar una «Visita exterior» que antes no estaba.** Diez lugares que tomaron el horario confirmado o estimado de su museo suman un día de cierre (el Castillo Sforzesco, los lunes; los palacios de Dresde y Rohan de Estrasburgo, los martes…). Si estaban puestos ese día, al abrir el viaje la app los pasa a visita por fuera, con su aviso, como hace desde siempre con un lugar cerrado. No se pierden y se pueden cambiar de día.
- **Lo escrito a mano que está adentro de otro sigue apareciendo** (en Praga, la Catedral de San Vito y el Callejón del Oro, que están en el Castillo). Queda para decidir con Franco.
- **Dos lugares importantes no se proponen solos por el horario**: el Centro Portugués de Fotografía de Oporto (antes salía como «Cadeia da Relação», con un horario estimado) y la Catedral de Granada (desde antes). Abren a las 10 la mayoría de los días y a las 15 los domingos (el de Oporto, también los sábados), pero la app guarda un solo horario para toda la semana, el común a todos los días, y el armado no propone solo lo que abre a las 15 o después.
- **El día que termina a las 19:42 es en Aarhus, en 3 días**: el orden del día empieza por un museo que abre a las 12. Esa regla no cambió: al ordenar un día, un minuto de espera pesa un cuarto de uno de traslado.

Pruebas nuevas: `tests/unit/repetidos.test.mjs` (las reglas), `tests/unit/repetidos-datos.test.mjs` (la lista de las 250 ciudades y los pares sin mirar), `tests/unit/repetidos-armado.test.mjs` (lo elegido, con el armado de verdad) y `tests/browser/t87.py` (el asistente, el mapa, Explorar, los buscadores, la ficha y un viaje guardado); `importador.test.mjs` suma lo escrito a mano reconocido por su número y los horarios en dos reglas.

## Qué hay de nuevo en la v58.68 (lo más importante casi siempre, paseos típicos y días con menos ir y volver)

Reglas nuevas del armado, las mismas para todas las ciudades (diseño «Zonas y paseos», aprobado por Franco el 30/12/2026; hechas y medidas el 31/12/2026). Las medidas y las cuentas están en `src/lib/zonas.js`; cómo las usa el armado, en el punto 11 de `src/lib/autoplan.js`.

- **Lo más importante entra si los máximos lo permiten.** Los 3 primeros monumentos y los 3 primeros museos de la ciudad (en el orden de importancia del catálogo) se eligen antes que el resto y se reparten primero (antes lo que tiene menos días posibles y lo que más tiempo lleva), y la mejora no los saca ni los cambia por otro porque queden lejos. Si quedaron afuera porque los días ya estaban llenos, entran en el día donde menos hay que sacar y salen de ahí las visitas de menos valor que hagan falta. No pasa por encima de los gustos de la persona: si pidió 0 museos, o el máximo por día no da, no entran; tampoco se alarga la jornada. Caso: Madrid en 3 días dejaba afuera el Reina Sofía y el Thyssen; Roma en 2 días, los Museos Vaticanos.
- **Los favoritos de la persona van antes que lo importante.** Se eligen primero, lo importante no los saca y, al comparar repartos, un favorito vale como lo más importante de su tipo. Sin esto, en un viaje corto lo importante se llevaba el tiempo y los favoritos quedaban afuera.
- **Días con menos ir y volver.** Dentro de un día, cada salto de un lugar al siguiente de más de 800 m cuesta, y cuesta más cuanto más largo. El salto más largo del día no cuenta (mañana en una zona, tarde en otra, o el viaje hasta algo que queda lejos de todo); del segundo en adelante cuentan enteros, que es lo que saca el ir y volver. Solo mira distancias: no hay barrios dibujados. La regla ordena los días; no decide si un paseo o una tienda se suman.
- **Museos grandes.** Un día no lleva más de dos museos grandes (2 horas o más), salvo por lo imprescindible o lo que tiene entrada. La mezcla de monumentos, museos y parques entre los días queda como estaba.
- **Paseos típicos.** Seis ciudades tienen su lista de paseos típicos (`src/data/tipicos.js`: Madrid, París, Roma, Praga, Viena y Salzburgo; es un dato elegido con Franco, no una fórmula). Con «Paseos a pie» activado entran, hasta uno por día (contando el que ya haya puesto la persona) y en el orden de la lista, dentro de la jornada normal. En las demás ciudades los paseos se suman como siempre. Para sumar una ciudad se agrega su lista ahí, con el OK de Franco.
- **La mejora pierde muchos menos lugares por el camino** (una falla que el armado tenía desde antes y que estas reglas dejaban a la vista): un lugar lejano podía entrar a un día en lugar de otro, porque el día quedaba más parejo, y salir enseguida por lejano; cada vuelta se perdía un lugar. Ahora la mejora no deja un lugar en un día del que el paso siguiente lo sacaría. Caso: Salzburgo, 7 días, sin paseos, bajaba de 29 lugares a 21 o 23; con el arreglo, 28.
- **Un imprescindible alarga el día solo si no entra de otra forma.** Lo imprescindible puede pasar la jornada normal (entra sí o sí). La mejora usaba ese permiso para acortar el recorrido aunque todo entrara en días normales, y con lo importante protegido ya no se corregía solo. Ahora lo imprescindible se reparte antes que todo y primero dentro de la jornada normal (el permiso de alargar queda para lo que no entra así), y la mejora no lo pasa a un día para dejarlo más largo que el que deja. Cambia también contra la v58.67: los viajes con imprescindibles quedan con días de jornada normal y menos visitas (ver abajo).

Medido contra la v58.67. El armado trabaja contra el reloj: un mismo viaje cambia de una corrida a otra, así que cada dato es el rango de varias corridas, no una promesa exacta.

En las seis ciudades con paseos típicos (24 viajes de 2 a 5 días con paseos y límites flexibles, 84 días; 5 corridas de la v58.67 y 9 de la v58.68):

| | v58.67 | v58.68 |
|---|---|---|
| Lo más importante que entra (de 144) | 121 a 124 | 143 |
| Paseos típicos que entran (de 63) | 30 a 32 | 63 |
| Días con dos o más saltos de más de 1,2 km (ir y volver) | 5 a 7 | 3 a 5 |
| Saltos de más de 1,2 km, en total | 26 a 35 | 33 a 37 |
| …de esos, entre dos lugares que no son importantes ni típicos | 20 a 25 | 15 a 19 |
| Visitas (sin contar paseos) | 444 a 459 | 409 a 415 |
| Kilómetros a pie, en total (con los paseos) | 288 a 295 | 285 a 293 |
| Hora media de fin del día | 17:03 a 17:08 | 17:04 a 17:06 |
| Días que terminan a las 17:30 o después | 8 a 15 | 7 a 11 |
| El día que termina más tarde | 17:55 a 18:15 | 17:50 a 18:05 |
| Días con dos paseos típicos | 1 a 4 | 0 |

En las 250 ciudades (500 viajes de 3 y 5 días con paseos, 2.000 días, con menos tiempo de armado que la app; una corrida de cada versión):

| | v58.67 | v58.68 |
|---|---|---|
| Lugares, en total | 11.067 | 11.067 |
| Lo más importante que entra (de 2.844) | 2.660 | 2.816 |
| Días con dos o más saltos de más de 1,2 km (ir y volver) | 217 | 64 |
| Saltos de más de 1,2 km, en total | 919 | 775 |
| Días que terminan a las 18:00 o después | 48 | 32 |
| El día que termina más tarde | 19:30 | 19:05 |
| Días con una sola visita | 8 | 5 |
| Días libres (sin visitas) | 130 | 136 |

Con favoritos (7 favoritos que no son de lo más importante, en viajes de 2 y 3 días de Madrid, Roma, París y Viena): entran 5 a 7 de 7 (v58.67: 4 a 7) y de lo más importante entran 3 a 6 de 6 (v58.67: 1 a 4).

Con imprescindibles sueltos (24 viajes de 2 y 3 días en las seis ciudades, con 4 imprescindibles cada uno, 60 días; dos corridas de cada versión):

| | v58.67 | v58.68 |
|---|---|---|
| Imprescindibles que entran (de 94) | 94 | 94 |
| Viajes que avisan «jornadas extensas» | 13 a 15 | 0 |
| Días que terminan a las 18:00 o después | 7 a 9 | 2 |
| El día que termina más tarde | 19:00 | 18:00 |
| Lo más importante que entra (de 144) | 95 a 97 | 125 |
| Lugares, en total | 398 a 401 | 340 o 341 |

Con imprescindibles cercanos entre sí (lo famoso suele estar junto; muestra de la revisión independiente: 24 viajes de 2 y 3 días, con y sin paseos, con los lugares más cercanos al monumento n.º 1 como imprescindibles hasta ocupar el 75 % del tiempo; 278 imprescindibles):

| | v58.67 | v58.68 |
|---|---|---|
| Imprescindibles que entran (de 278) | 278 | 278 |
| Viajes que avisan «jornadas extensas» | 22 | 0 |
| El día más largo, en minutos de visitas | 595 | 465 |
| Lo más importante que entra (de 144) | 88 a 90 | 98 |
| Lugares, en total | 415 | 375 |

Lo que hay que saber:

- **En las ciudades grandes no hay menos saltos largos en total.** Ahora entra casi todo lo importante y los paseos típicos, y varios quedan lejos (el Vaticano, Montmartre, Schönbrunn): a esos hay que ir igual. Lo que baja es el ir y volver (días con dos o más saltos largos) y los saltos largos entre cosas menores.
- **Hay menos visitas en esas seis ciudades** (unas 0,45 menos por día): los paseos típicos ocupan su tiempo dentro de la jornada y lo importante, que suele ser largo, le saca el lugar a visitas menores (Madrid en 2 días pasa de 16 lugares a 11, con el Prado, el Reina Sofía y el Thyssen). En el resto de las ciudades la cantidad de lugares queda igual.
- **Con imprescindibles entra una visita menos por día, más o menos, que con la v58.67** (341 lugares contra unos 400 en 60 días; 375 contra 415 cuando están cerca entre sí): antes esos días se alargaban para meter más, aunque no hiciera falta; ahora quedan de jornada normal. Si la persona prefiere días más largos, los pide con el ritmo o con «hasta las».
- **Si los imprescindibles ocupan casi todo el viaje, algún día puede alargarse igual:** «solo si no entra de otra forma» vale mientras quede lugar. Con imprescindibles cercanos hasta el 95 % del tiempo (muestra de la revisión, 24 viajes) avisan «jornadas extensas» 7 viajes (v58.67: 23) y el día más largo llega a 530 minutos de visitas (v58.67: 570); en ese extremo entra un poco menos de lo importante que con la v58.67 (83 contra 86 de 144). Si entre los imprescindibles hay lugares que cierran algún día, avisa 1 de 24 (v58.67: 22).
- **Con muchos favoritos, lo importante puede quedar afuera:** los favoritos van primero. Con hasta 25 favoritos por viaje (muestra de la revisión, 12 viajes) entran más favoritos que con la v58.67 (146 contra 114 de 282) y más de lo importante (25 contra 15 de 72), pero París en 2 días queda sin ninguno de sus 6 importantes (v58.67: 1).
- **En 2 días no siempre entra todo:** de los 144 falta 1 (la Orangerie en París), por tiempo. En las 250 ciudades entran 2.816 de 2.844.
- **En pueblos chicos a veces usa un día menos** (8 viajes de 500: Brighton, Baden-Baden, St. Moritz, Vaduz, Karlovy Vary…): los mismos lugares, o uno menos, en días algo más llenos y con un día libre más. Viene de ubicar primero lo importante y de la regla de zona; no pasa las jornadas. Va en contra de la idea de repartir en días más livianos (v58.59) en esos pocos casos.
- **El armado es sensible:** de los 500 viajes, 12 pierden 3 lugares o más y 17 ganan 3 o más (entre dos corridas de la misma v58.67 son 5 y 4).
- **El armado no mira la hora de cierre** (decide por tiempo; eso lo corrige después el repaso de horarios, `lib/dayfit.js`). Con lo importante adentro casi siempre, en 1 o 2 de los 561 armados de la prueba del catálogo (187 ciudades, viajes de 1, 3 y 5 días) una visita termina unos minutos después de su cierre (antes, 0) y el repaso la cambia o la mueve. El repaso no sabe qué es «importante»: puede cambiar una visita importante por otra parecida si no entra en su horario.
- **El tope de museos grandes vale para el armado.** Lo que la persona agrega a mano, lo imprescindible y lo que tiene entrada pueden pasarlo.
- **Lo que se probó y se descartó** (medido el 31/12/2026 en las 250 ciudades): que el salto más largo del día también costara (un lugar lejano prefería quedar solo en un día casi vacío: los días de una sola visita pasaban de 8 a 18 y Pula perdía un lugar y un día), y mezclar entre los días solo los museos, como pedía el diseño (dejaba los días desparejos: un día con 9 a 11 lugares y otro vacío). Por eso la regla de zona quedó más suave que la primera idea: saca parte del ir y volver, no todos los saltos largos.
- **Dos pruebas cambiaron de criterio** (explicado en cada archivo): `catalogo.test.mjs` exige «recorridos posibles» después del repaso de horarios, como los ve la persona, con un tope de 6 armados corregidos de 561 (antes exigía 0 al armado solo) y comprobando que el repaso no le saque lugares al viaje; y un control de `pueblos.test.mjs` amplió su muestra de 3 a 7 horas fijas (mismo umbral), porque con lo importante primero el caso que busca aparece en menos pueblos.

Pruebas nuevas: `tests/unit/zonas.test.mjs` (las reglas, la guarda de la mejora, favoritos, una entrada en dos fechas, imprescindibles sueltos y cercanos entre sí, y el típico que ya puso la persona) y `tests/browser/t86.py` (el asistente en Madrid con y sin paseos, Lisboa y un viaje de dos ciudades); `t67.py` comprueba el dato nuevo que recibe el armado (`tipicos`).

## Qué hay de nuevo en la v58.67 (los paseos, sin vueltas de más)

Tres reglas nuevas, las mismas para todas las ciudades (definidas con Franco el 30/12/2026). Tocan el armado.

- **Sin ida y vuelta por la misma calle.** Un lugar cerca del medio de un paseo se visitaba siempre cortando el paseo: salir, llegar y volver por el mismo camino. Ahora, antes de cortar, la app compara con visitarlo desde una punta del paseo (antes de empezar o después de terminar) y se queda con lo que menos cuesta en el día entero; si dan parecido (hasta un minuto), gana lo que no repite calle. Caso: Madrid, Gran Vía con el Thyssen y el Prado. Antes se bajaba al museo y se volvía a Gran Vía (unos 400 m de ida y 400 de vuelta) para terminar en Cibeles; ahora Gran Vía se hace entera y de Cibeles se va al Thyssen y al Prado. Lo que está sobre el paseo (a menos de 100 m) se sigue visitando al pasar, y lo que queda en el medio de un paseo largo, lejos de las dos puntas, también. No se toca un día si el cambio empeora algo del horario o lo hace terminar más de un minuto después (`sinIdaYVuelta`, `src/lib/optimizer.js`).
- **Sin rodeos inventados.** Muy de vez en cuando, en un tramo corto, el servicio de rutas devuelve un camino que va lejos y vuelve por donde fue: del paseo «Del Palacio Real al Templo de Debod» a los Jardines de Sabatini hay unos 90 m y devolvía 1.278 m, con unos 490 m de camino repetido. Una ruta no se usa si se cumplen las cuatro cosas: el tramo es de 250 m o menos, la ruta mide seis veces esa distancia o más, mide 600 m de más o más, **y un cuarto o más de la ruta pasa por donde ya pasó**. Ese tramo se estima como cualquier tramo sin ruta (va como «aprox.») y en el mapa se dibuja derecho. Las distancias solas no alcanzan (lo encontró la revisión independiente): en Venecia, de Ca' Rezzonico al Palacio Grassi hay 92 m en línea recta y 924 m a pie porque el Gran Canal está en el medio; esa vuelta es de verdad, no repite camino y se usa tal cual. Medido con el servicio real en 902 pares de lugares cercanos de 58 ciudades: 9 cumplen las tres cuentas de distancia (Venecia, Granada, Lyon, Estambul, Hallstatt) y ninguno repite camino (0 a 1 %), así que ninguno se descarta (`src/lib/rodeo.js`; las rutas reales de las pruebas están en `tests/support/rutas-reales.mjs`).
- **El paseo suma lo que tiene al paso.** En la cuenta de tiempo del armado, lo que queda a 400 m o menos de un paseo del mismo día (250 m en Venecia, como en el orden del día; no lo que tiene entrada con hora) paga 3 minutos menos de traslado, porque se visita durante el paseo (el diseño decía 6; medido en la app, con 6 los días con paseo terminaban 12 minutos más tarde que los demás y los que pasan de las 17:30 se triplicaban; con 3 quedan parejos). Y lo rápido (visita de 20 minutos o menos) y sin entrada (lo que la app cuenta como gratis: confirmado, o un lugar al aire libre sin precio cargado) que está a 150 m o menos de un paseo del día se suma solo, aunque el viaje ya tenga el cupo de ese tipo: hasta 2 por paseo, de los 15 más importantes de su tipo en la ciudad (por el orden del catálogo de la ciudad, no de lo que quedó sin usar), si ese día abre, si la jornada tiene lugar y si no queda pegado (100 m) a algo que el viaje ya visita, ese día o cualquier otro. Los máximos por día se respetan como siempre: con «límites estrictos», el máximo; si no, con su holgura y el aviso «Por cercanía…». Al terminar el armado se dice qué se sumó («Sumé «…» porque queda al paso de un paseo de ese día: es una visita corta y no figura con entrada»; no dice «gratis» porque ese dato puede ser estimado). Si después el paseo sale de ese día (el día que se comparte entre dos ciudades se queda con la mitad de las cosas), lo sumado se va con él, y el aviso solo nombra lo que sigue en un día con su paseo. En un viaje sin paseos no cambia nada (`src/lib/alpaso.js`).

Medido contra la versión anterior en Madrid, París, Roma, Praga, Viena y Salzburgo (viajes de 2, 3 y 4 días con paseos y límites flexibles; el armado trabaja contra el reloj, así que son medidas de una corrida, no promesas exactas):

- Armando con el planificador solo (54 días; repetido el 31/12/2026 con el código final): los paseos cortados por un desvío pasaron de 13 a 7; lo caminado, de 178,7 a 178,1 km con 2 lugares más (311 → 313); ningún día quedó con algo fuera de horario; el día que más tarde termina quedó igual (17:55) y la hora media de fin, 1 minuto más tarde (16:43 → 16:44).
- La primera regla sola, sobre los mismos 54 días ya armados: cambian 5, ninguno cuesta más ni termina más tarde, y se caminan 2,2 km menos (178,7 → 176,5). En la prueba de todas las ciudades (486 días con un paseo y sus paradas más alejadas) cambian 62 y mejoran 61.
- En la app, con el asistente (18 viajes de 3 y 4 días, 63 días; dos corridas de cada versión, repetidas el 31/12/2026 con el código final): 377 y 381 visitas contra 368 y 370; hora media de fin 17:03–17:04 contra 16:58–17:00 (los días con paseo, 17:01 contra 16:54; los días sin paseo, igual: 17:10); 8 días terminan a las 17:30 o después contra 6 y 7 (de esos, con paseo: 3 y 4 contra 4); el más tarde, 17:55 en una corrida y 18:00 en la otra (ese día de las 18:00 no tiene paseo, y la versión anterior ordena esos mismos lugares igual, hasta las 18:00); avisos de «no entraba en su horario»: 0 y 1 (antes, 1 y 2).
- Ordenar los días tarda casi lo mismo en los viajes reales (los 63 días de la medición anterior: de 79 a 82 ms entre todos; 9 de los 63 hacen alguna búsqueda de más). En los peores casos que se buscaron a propósito sube más: de 82 a 403 ms en un día de 6 bloques y de 287 a 660 ms en uno de 7. El repaso tiene un tope de búsquedas (`busquedasDeMas`), no una promesa de «el doble».

Límites: la comparación usa la cuenta del armado (minutos de traslado, esperas y problemas de horario), no la distancia sola; se prueban hasta 3 lugares por día (en un día de 7 bloques, uno solo y desde su punta más cercana, para no tardar); el lugar pasa a una punta junto con lo que ya estaba pegado a esa punta; una ruta que va y vuelve por el mismo camino porque de verdad no hay otro (un muro largo con una sola puerta) quedaría subestimada (en los 902 pares medidos no apareció ninguna), y un rodeo inventado que no repite camino no se detecta: se usa como viene, igual que antes (Lauterbrunnen, del corte del paseo a la Cascada de Staubbach: 183 m en línea recta que el servicio devuelve como 4.214 m). En un pueblo el día sigue arrancando por su paseo salvo que eso termine más de 45 minutos después que el mejor orden o deje más minutos fuera de horario (la regla de siempre); como el mejor orden ahora puede ser mejor, hay días que dejan de arrancar por el paseo: ninguno en 156 días armados por la app en 6 pueblos; en días armados a mano al azar, 51 de 400 en Alberobello (el Museo Casa Pezzolla hace esperar: por el paseo el día terminaba 19:17 y el mejor orden 17:31), ninguno en los demás pueblos en ese barrido, y algún caso en Rothenburg (16:40 contra 15:20).

## Qué hay de nuevo en la v58.36 (los paseos no se estiran)

Las visitas que se hacen en el camino de un paseo pueden sumar como mucho 600 m de caminata, o la mitad del largo del paseo si eso es más (en línea recta, como estima el motor). Se eligen primero las más pegadas al trazado; las que no entran no se pierden: se visitan antes o después. Medido en 858 itinerarios de prueba de las 250 ciudades (dos días, 1 y 2 paseos por día, con y sin una entrada): lo caminado de más dentro de los paseos partidos pasó de 238 km a 124 km; los paseos con más de 800 m de más, de 123 a 22; los que se estiraban más que su propio largo, de 34 a 0; el peor caso, de 2,15 a 1,18 km. La caminata total quedó en 4.194 km (antes 4.258) y las visitas en 9.540 (antes 9.533). El cambio está en `src/lib/optimizer.js`. Prueba: `tests/unit/desvios.test.mjs`.

## Qué hay de nuevo en la v58.35 (los paseos enteros)

Cuando un paseo se partía en tramos para visitar lugares en el camino y quedaban menos de 150 m después de la última parada, ese final no se recorría. Ahora va con el último tramo, en los dos sentidos. En la prueba (cada paseo del catálogo con cada lugar cercano) pasaba en 532 de 15.192 combinaciones y ahora en ninguna. El cambio es una línea en `src/lib/optimizer.js`. Prueba: `tests/unit/tramos.test.mjs`.

## Qué hay de nuevo en la v58.34 (las reservas mandan)

El armado automático ya no deja que llegues tarde a una entrada o a un horario fijado por algo que agregó él: pasa esa visita a otro día, la cambia por otra o, si no hay forma, la saca, y dice por qué («para llegar a tiempo a …»). No toca lo que ya tenías; un imprescindible puede pasarlo de día, nunca sacarlo ni cambiarlo. Cada reserva es todo o nada: si no se logra llegar, no saca nada y avisa a qué hora llegarías. Medido en 1.557 itinerarios de prueba de las 250 ciudades (dos días; entradas a las 10:30, 12:00 y 15:00; 0, 1 y 2 paseos por día; una sola ciudad y sin imprescindibles): sin alojamiento llegaban tarde 39 y ahora ninguno (6 visitas menos sobre 17.583); con alojamiento, 45 y ahora ninguno (12 menos sobre 17.519). Los cambios de ciudad y los imprescindibles los cubre la prueba. El cambio está en `src/lib/dayfit.js` (la reparación de días); la búsqueda automática no cambió. Prueba: `tests/unit/llegada.test.mjs`.

## Qué hay de nuevo en la v58.33 (MapLibre 5.24.2)

La librería del mapa pasa de la 5.6.0 a la 5.24.2, que corrige una falla de seguridad en su limpiador de HTML (GHSA-jrc7-96c5-q579). La app ya no dibujaba los créditos que arma la librería, así que no se conocía forma de aprovecharla. No cambia nada de lo que se ve; cada persona baja el archivo del mapa de nuevo una vez. La librería nueva descarta el estilo si el teléfono le quita la memoria gráfica: `src/map.js` ahora aguanta ese caso y redibuja al volver (`tests/browser/t63.py`). En navegadores muy viejos (iOS anterior a 13.4, Chrome anterior a 80, aproximadamente) el mapa no carga; el resto de la app sí. No cambia el motor, los datos ni `supabase/`.

## Qué hay de nuevo en la v58.8 («Carga por ciudad»: la app baja los datos de cada ciudad solo cuando los necesita)

Etapa 0B del plan de las 250 ciudades; Franco aprobó el plan el 13/12/2026 (`APP_VERSION = '58.8'`). No agrega ciudades y no toca la base de datos, la función de Supabase ni el motor de armado. Lo que se ve en pantalla es lo mismo: cambia cómo llegan los datos, para que la app siga liviana cuando el catálogo pase de 63 a 250 ciudades.

- **Un archivo por ciudad**: antes los datos de las 63 ciudades viajaban dentro de `app.js`; ahora cada una es un archivo `docs/ciudades/<id>.<huella>.js` (63 archivos, 853 KiB en total, el más grande de 43 KB y una mediana de 3 KB comprimida) que arma `scripts/ciudades-build.mjs` desde `src/data/manuales.js` (las 11 ciudades escritas a mano) y `src/data/gen/<id>.js`. La huella son 8 caracteres del SHA-256 del contenido: un archivo solo cambia cuando cambian los datos de esa ciudad, y subir la versión de la app no los toca. El índice de ciudades (`cities.js`) sigue dentro de `app.js`.
- **Arranque** (`src/boot.js`): lee el viaje guardado, baja solo las ciudades de ese viaje y recién entonces carga el resto de la app. Sin viaje no baja ninguna ciudad.
- **Antes de usar una ciudad, se baja** (`src/data/cargar.js`): abrir un viaje, crear uno, agregar un tramo, abrir un enlace o una copia de seguridad y la auditoría esperan los datos de las ciudades que necesitan; si dos toques piden la misma ciudad, se baja una sola vez. Un enlace o una copia con lugares de una ciudad que esta versión no conoce muestra un aviso en vez de fallar. Si el viaje abierto trae lugares que no reconoce, la app baja las demás ciudades en segundo plano (unos 0,85 MB), como hacía la v58.7.
- **Si no se puede bajar**: aparece «No pude bajar los datos de …» con «Reintentar» y «Ahora no». Abrir, borrar o empezar un viaje y agregar un tramo se rechazan sin cambiar nada de lo guardado. Si falla al abrir la app, arranca igual con el aviso y el asistente de viaje queda bloqueado hasta que se baje la ciudad.
- **Sin conexión**: el service worker guarda cada ciudad en su propio caché (`ciudades-v1`), que no se borra al cambiar de versión, y la app lo llena sola con las ciudades de tus viajes; las demás no se precargan.
- **Medición** (celular lento simulado: CPU ×4, 1,6 Mbit/s y 150 ms; tiempo hasta que se va la pantalla de carga, mediana de 5 corridas; 0 errores de página en todas):

  | Escenario | v58.7 | v58.8 |
  |---|---|---|
  | Peso de `app.js` | 1.391 KiB (gzip 417) | 582 KiB (gzip 201) |
  | Celular lento, sin viaje | 15,7 s | 11,3 s |
  | Celular lento, viaje a Roma | 15,7 s | 11,2 s |
  | Celular lento, viaje a 3 ciudades | 15,6 s | 11,6 s |
  | Memoria de JS, celular lento sin viaje | 19,6 MB | 14,2 MB |
  | CPU ×4 con buena red, Roma | 1,20 s | 0,89 s |
  | Computadora normal, Roma | 486 ms | 335 ms |

- **Pruebas**: regresión completa forzada del 14/12/2026 (64 minutos, nada salteado): 50 grupos de datos con 3.540 comprobaciones (antes 44 con 3.433) y 37 archivos de pantalla con 4.011 (antes 36 con 3.932), 7.551 en total, 0 fallas y 0 errores de página. Nuevas: `registro` (15), `cargar` (22), `cargar2` (19), `build0b` (10: un archivo por ciudad y reproducibilidad), `ids` (10: los ids de lugares de la v58.7 no cambian), `warm` (12) y `tests/browser/t51.py` (70: ciudad que falla, que no se conoce, doble toque, abrir, borrar y cambiar de ciudad a 390 y 1280 px; en esa corrida completa t51 tenía 62 y se repitió sola con el caso nuevo del viaje abierto con lugares sin reconocer). Ampliadas: `sw.test.mjs` (81), `t30.py` (66, el caché de ciudades sin conexión) y `t23.py` (32: ahora comprueba la hora en que termina el día; fallaba 4 de cada 20 corridas por contar lugares, y en todas las corridas medidas el planificador respetó el límite).
- **Herramientas**: `scripts/dev/verificar.sh` (pruebas con resultado guardado por archivo, `--solo=` y `--forzar`), `registro.sh`, `secretos.sh` (revisa que no haya claves antes de subir), `medir-todo.py`, `medir-node.mjs` y `medir-arranque.py`, y `.github/workflows/pruebas.yml`, que en cada rama `v…` o `etapa-…` corre las pruebas de datos, comprueba que `docs/ciudades` se regenera idéntico y busca claves. Las pruebas de pantalla no corren ahí.
- **Límites**: al actualizar de la v58.7 a la v58.8, la primera apertura tiene que ser con conexión para guardar las ciudades de tus viajes (si no, sale el aviso y la app se puede usar igual); si dejás la app abierta mientras se publica una versión nueva, una ciudad que todavía no estaba guardada puede fallar hasta que la vuelvas a abrir; `npm run dev` no carga ciudades (solo desarrollo); si al abrir fallan algunas ciudades y otra no se conoce, solo se muestra el aviso de las que fallaron.

## Qué hay de nuevo en la v58.7 («Monedas»: cada ciudad con sus precios en su moneda, con el código ISO y la fecha y la fuente de la cotización)

Segunda entrega del Catálogo 0A del plan de las 250 ciudades; Franco la pidió el 13/12/2026 («Arranca con la moneda si», `APP_VERSION = '58.7'`). No agrega ciudades ni toca la base de datos, la función de Supabase ni el motor de armado.

- **Una sola tabla de monedas** (`src/data/monedas.js`, nueva): 14 monedas (dólar, euro, libra, corona checa, forinto, lira turca, coronas danesa, sueca, noruega e islandesa, esloti, franco suizo, leu rumano y marco convertible), cada una con su símbolo o código, sus decimales y su nombre; la cotización de referencia con su fecha y su fuente (tipos de cambio de referencia del Banco Central Europeo del 11/12/2026); y `fmtLocal`, que escribe un importe en su moneda («€ 9,00», «HUF 2.700»). El euro, la libra, la corona checa y el dólar se siguen escribiendo con su símbolo de siempre; las diez monedas nuevas, con su código. El forinto y la corona islandesa van sin decimales.
- **14 ciudades pasan de euros a su moneda**: Budapest (HUF), Estambul (TRY), Copenhague (DKK), Estocolmo (SEK), Cracovia, Varsovia y Gdansk (PLN), Bergen y Oslo (NOK), Reikiavik (ISK), Lucerna y Zúrich (CHF), Bucarest (RON) y Sarajevo (BAM). Londres, Edimburgo (libras) y Praga (coronas) siguen como estaban. Los precios de esas 14 ciudades se regeneraron con el importador (`generar.mjs`, sin tocar la selección de lugares: salen los mismos lugares, con el mismo horario, la misma descripción y las mismas coordenadas) con la cotización de la tabla y el nivel de precios de cada ciudad; los importes que vienen de OpenStreetMap se guardan tal cual, en la moneda local, y ya no figuran como estimados. `CAMBIO` (`src/data/fuentes.js`) anota con qué cambio, de qué fecha y de qué fuente se calculó cada ciudad, y el informe por ciudad (`informe-datos.mjs`) lo muestra.
- **Lo guardado no se convierte**: una entrada, un gasto o un presupuesto guardados mantienen su moneda. Una entrada vieja que no trae moneda se lee en la de su ciudad como se veía antes (`curAntes`: euros en las 14 ciudades que cambiaron). Una cotización de pago de la v58.6 (solo dólar, libra y corona) se usa solo si cubre las dos monedas del importe; si no, el importe se convierte con la cotización de hoy.
- **Lo que vale en la moneda que elegiste**: si el precio de un lugar está en una moneda que no es el euro ni la elegida en Perfil → Moneda (dólar o euro), la ficha agrega lo que vale en ella («Entrada HUF 2.650 ≈ US$ 7,95 (estimado)»). En las ciudades en euros no cambia nada.
- **Cotizaciones**: Frankfurter se consulta por las 12 monedas que publica el Banco Central Europeo (el marco bosnio es fijo por ley: 1,95583 por euro); lo que el servidor no traiga sale de la tabla, la cotización guardada por la v58.6 se pide de nuevo una vez, y sin conexión se usa la última guardada o la tabla (marcada como aproximada). El formulario de entradas y el de gastos ofrecen las 14 monedas.
- **Pruebas**: `monedas.test.mjs` (93, nueva: tabla, `money`, ciudades, datos regenerados contra el catálogo de la v58.6, cotizaciones, líneas del presupuesto, estado y copias, importador e informe), `tests/browser/t50.py` (70, nueva: ficha de Budapest a 390 y 360 px, una ciudad por moneda, comparador, compra y entradas, formulario manual, presupuesto en forintes, datos viejos sin convertir y respaldo sin conexión), `t41` (precios por ciudad en su moneda), 5 comprobaciones del importador y `t46` (Estambul en liras) actualizadas porque suponían euros.
- **Límites**: el lek, el denar y el dinar serbio (ALL, MKD, RSD) no los publica el Banco Central Europeo y entran con sus ciudades; los precios estimados son una referencia con la cotización del 11/12/2026 y no se actualizan solos (se vuelven a calcular al regenerar la ciudad); los precios con descuento de una ciudad en forintes o coronas islandesas se muestran redondeados a unidades enteras. Intermitencia que ya existía y no se tocó: la prueba `t23` («Hasta las 12:30» en París) falla de vez en cuando (2 de 6 corridas con la v58.6 publicada y 2 de 5 con esta): el día 1 sale con 4 lugares en vez de 3 o menos; el armado busca con un límite de tiempo, así que el resultado puede depender de la velocidad de la máquina (hipótesis, sin confirmar).

## Qué hay de nuevo en la v58.6 («Datos con estado, fuente y fecha»: un precio vacío ya no es «Gratis», el horario «sin dato» y de dónde sale cada dato)

Sale de la auditoría independiente de la v58.4 (B07, B09 y 98), que Franco pidió arreglar el 13/12/2026 (`APP_VERSION = '58.6'`). Es la primera entrega del Catálogo 0A del plan de las 250 ciudades: no agrega ciudades ni toca la base de datos ni la función de Supabase.

- **Un precio que no vale ya no es «Gratis» (B07).** `priceValid` (`src/lib/price.js`): un número finito mayor o igual a 0. `priceKind` lo mira primero y para todos los orígenes (propio, estimado, confirmado, a mano): un precio vacío, NaN, negativo, de texto o infinito es «sin dato», nunca gratis. La misma regla la usan el filtro «gratis», el armado (`priceOf`), el presupuesto (lugares, entradas y «sin precio») y el importador (`aFila` deja el precio vacío, lo marca estimado y lo avisa en el informe de la carga). Hoy no hay ninguno roto en las 63 ciudades: la regla evita que entre uno en las próximas cargas.
- **Horario «sin dato» (B09).** Un teatro, una ópera, una sala de conciertos o una casa sin horario en OpenStreetMap quedaba «abierto las 24 horas» (00:00–23:59) porque su tipo se trataba como una calle. Ahora `aplicarSinDato` (`scripts/importador/armar.mjs`) le pone una ventana prudente de 09:00 a 19:00 con la marca `s` («sin dato de horario»). Quedan exceptuados los objetos al aire libre, por nombre y por clase de Wikidata (fuentes, estatuas, puertas, obeliscos, memoriales…: `AIRE_LIBRE` en `clases.mjs`) y todo lo que sí trae horario. Resultado: 209 horarios «sin dato» en las 63 ciudades (teatros, óperas, salas, casas, criptas, balnearios…). 11 ciudades no se pueden regenerar sin cambiar la selección de lugares (barcelona, berlin, lisboa, madrid, milan, munich, paris, praga, roma, venecia, viena): se parchearon fila por fila con la misma regla y la selección no cambió.
- **Una anomalía corregida.** La Capilla de las Almas (Oporto) llegaba de OpenStreetMap con «03:00–05:15». `horarioAbsurdo` descarta un horario que cierra de madrugada (hasta las 06:00), usa el del tipo de lugar (09:00–18:00) y lo avisa en el informe de la carga.
- **Estado, fuente y fecha (98).** `src/lib/estado.js` (nuevo) dice, para el horario y para el precio de cada lugar, si está **confirmado** (viene de OpenStreetMap o alguien lo verificó a mano), **estimado** (lo calculó el importador según el tipo de lugar), **sin dato**, **a mano** (armado en el código, sin verificar) o **propio** (lo cargó la persona). `src/data/fuentes.js` (nuevo) guarda la fecha de descarga de cada ciudad (las 13 primeras: 11/12/2026; las otras 50: 12/12/2026) y `VERIFICADO`, donde se anota, lugar por lugar, lo que alguien contrastó con la fuente oficial (hoy vacío). En la ficha: el horario lleva «(estimado)», «(sin confirmar)» o «(aprox.)» (lo confirmado va sin etiqueta) y una línea nueva dice la fuente y la fecha, por ejemplo «Horario: confirmado en OpenStreetMap. Precio: estimado según el tipo de lugar. Datos del 12/12/2026. Pueden haber cambiado: confirmalos en la web oficial antes de ir.». En la tarjeta del día, un lugar sin horario conocido lleva «Horario sin confirmar: se usó de 09:00 a 19:00».
- **Informe por ciudad.** `node scripts/importador/informe-datos.mjs [--out archivo.md] [--fecha AAAA-MM-DD] [ciudad …]` arma, sin internet, una tabla con el porcentaje de horarios y precios confirmados, estimados, sin dato y a mano de cada ciudad (con su fuente y fecha), la lista de lugares sin horario conocido y los que conviene mirar (horarios de madrugada, un cierre antes de la apertura, una visita que no entra en el horario del lugar, un precio con un valor roto). Sirve para revisar una ciudad nueva antes de abrirla. El archivo generado (`informe-datos.md`) no se guarda en el repositorio.
- **Cómo está hoy el catálogo.** 4.894 lugares con horario: 1.081 confirmados (22 %), 3.173 estimados (65 %), 209 sin dato (4 %) y 431 a mano (9 %). De 4.673 lugares con precio: 182 confirmados, 2.535 estimados, 1.676 sin dato (36 %) y 280 a mano.
- **Límites que conviene saber.** Unos 30 objetos al aire libre cuya clase en Wikidata es genérica (monumento, mausoleo, cementerio…) quedan como «sin confirmar» de 09:00 a 19:00: es lo prudente, no lo exacto. Las monedas siguen con la regla de siempre (símbolo por ciudad y cambios fijos aproximados para las 14 ciudades fuera del euro: sus importes quedan estimados); pasarlas a códigos ISO es la próxima versión («Monedas»). `VERIFICADO` está vacío: nada se marcó como verificado a mano todavía.
- **Pruebas de esta tanda:** `estados.test.mjs` (167: precio válido en todos los orígenes y consumidores, estados, fuentes, fechas, línea de datos y el catálogo real), `importador.test.mjs` (278: la regla «sin dato», la excepción del aire libre, la anomalía de madrugada y el precio roto), `informe.test.mjs` (59) y `t49.py` en el navegador (32: la ficha y la tarjeta del día con datos reales de Copenhague y Roma, en 390 y 360 px). Se probó rompiendo el código a propósito de 34 maneras (30 en la lógica y 4 en la pantalla): las pruebas detectan las 34 (tres no se detectaban al principio y se agregaron pruebas de entradas, del armado con tope de gasto y de los límites de la madrugada).

## Qué hay de nuevo en la v58.5 («Un día que cierra bien»: lo que no entra en su horario, lugares repetidos y la memoria del orden del día)

Sale de la auditoría independiente de la v58.2 (incidencias 86 y 90) y de la de la v58.4 (95 y 97), que Franco pidió arreglar el 13/12/2026 (`APP_VERSION = '58.5'`). No cambia la base de datos ni la función de Supabase.

- **Una sola regla para «no entra» (86, 90).** `src/lib/dayfit.js` (nuevo): una visita no entra cuando, con el recorrido del día, está cerrada ese día, fuera de temporada o terminaría después de su cierre (`closedDay`, `offSeason` y `lateClose` de `simulate`); un lugar visto «solo por fuera» no cuenta. Es la misma simulación que dibuja el día, así que la pantalla, el armado y los avisos no pueden discrepar. `computePlans` pasó a usar `evalAll()` del módulo nuevo (mismo cálculo de antes).
- **El armado repara lo que deja mal (86, 90).** El armado miraba cuánto tiempo libre quedaba por día, no si los horarios de dos lugares se pisan: dos imprescindibles de 50 min abiertos de 10:00 a 11:00 quedaban el mismo día y el segundo terminaba a las 11:50 (se reprodujo con 1, 2 y 3 días). Ahora, después de armar, `repairDays` revisa cada día y, en este orden: pasa la visita a otro día de la misma ciudad donde sí entra (respetando los máximos por tipo y el tiempo de ese día), la cambia por otro lugar parecido del mismo tipo, o la saca si es opcional. Un imprescindible solo se puede pasar de día (nunca se saca ni se cambia); una entrada comprada, un horario fijado, una excursión, un lugar o paseo propio y lo que ya tenías no se tocan. Si no se puede, se queda y se avisa con el nombre, el horario del lugar y el de la visita («“X” abre de 10:00 a 11:00: con este recorrido la visita sería de 11:00 a 11:50»); con un solo día los dos imprescindibles se quedan y el aviso lo dice. El resumen del armado cuenta lo que se pasó, cambió o sacó. Hay topes de cálculo (400 simulaciones y 2,5 s) por si un viaje es enorme: si se cortan, lo que quedó sin arreglar se avisa igual.
- **La tarjeta del día.** En Mi viaje, un día con algo que no entra muestra «Una visita no entra en su horario» (o «N visitas no entran…») con el dato concreto y las acciones: **«Mover al Día N»** (solo a días donde entra de verdad, comprobado con la misma simulación), **«Visita exterior»** (si el lugar se puede ver por fuera), **«Quitar»** (con la confirmación de siempre) y **«Modificar horario»** para lo que tiene entrada u horario fijado (lo único que se puede hacer ahí). «Todos» marca cada día con un aviso, y al guardar un enlace compartido el aviso cuenta si algo no entra. Las sugerencias de «pasar al día vecino» (`keptDayMoves`) ya no proponen un día donde lo movido no entraría.
- **El mismo lugar dos veces el mismo día (97).** La pantalla no lo permite, pero una copia vieja o un enlace armado a mano podía traerlo y se contaba doble. `cleanTripCore` lo deja como una sola visita (la última con hora fijada; si ninguna la tiene, la última) y lo informa sin contarlo como dato perdido (la copia no se bloquea); al restaurar una copia aparece «Visitas repetidas» (o «Faltaron algunos datos» si además falta algo) diciendo cuál quedó. El presupuesto cuenta el lugar una sola vez; si ya estaba guardado así, la tarjeta del día ofrece **«Dejar una sola»**.
- **La memoria del orden del día (95).** `planDay` memoriza el mejor orden de cada día y la clave llevaba solo los identificadores: un lugar propio que se edita conserva su id y el orden salía de la memoria vieja (con la ubicación, el horario, la duración o los días de cierre de antes). Ahora la clave incluye lo que mira el orden de cada lugar y el «Desde las» del día.
- **Límites que conviene saber.** La reparación corre después de armar (no dentro de la búsqueda); la tolerancia es estricta (terminar un minuto después del cierre cuenta como «no entra», igual que la marca por parada que ya existía); el Modo Viaje conserva su propio aviso de «no entra» (no se unificó el texto); no se probó en un iPhone ni en Safari reales.
- **Pruebas de esta tanda:** `cierra.test.mjs` (102: 95, 97 y la reparación con casos reales y sintéticos, y un lote de 100 combinaciones con invariantes; se probó rompiendo el código a propósito de 14 maneras: las pruebas detectan 13 y la otra no cambia ningún resultado) y `t48.py` en el navegador (58: la tarjeta con seis lugares reales de Roma en un día, un lunes cerrado, una entrada comprada, un lugar repetido, un enlace recibido, el asistente con un solo día y una copia con repetidos). `share.test.mjs` se corrigió: «una copia grande no se recorta» usaba 1.500 visitas que eran en realidad 6 pares lugar-día repetidos; ahora son 1.500 distintas. `t17` y `t34` pasaron a la versión 58.5.

## Qué hay de nuevo en la v58.4 («Horarios reales»: «Desde las» y «Hasta las» de verdad, paseos en 0 y entradas en varias fechas)

Sale de la auditoría independiente de la v58.2 (incidencias 93, 85 y 87), que Franco pidió arreglar el 12/12/2026 (`APP_VERSION = '58.4'`). No cambia la base de datos ni la función de Supabase.

- **«Desde las» llega al recorrido (93).** Antes el selector aceptaba las 08:30 o las 07:00, pero el recorrido seguía diciendo «Llegada 09:30 · Comienzo 09:40»: el optimizador arrancaba siempre a las 09:30. Ahora el día arranca a la hora elegida, desde las **07:00** (antes de las 07:00 se avisa y no se arma). `optimizer.js` usa `DAY_START` (09:30) solo si no se eligió otra hora, y la hora elegida se guarda en el viaje (`starts: { 'tramo:día': minutos }`, solo cuando es anterior a las 09:30; un arranque más tarde sigue siendo el «no antes de las…» de cada visita). Se limpia al cargar y al restaurar una copia (`cleanStarts`) y se conserva al mover las fechas del viaje. Un día con pausa sigue usando el horario de su pausa, y un día de cambio de ciudad no arranca antes de que llegue el traslado. Mi viaje avisa «Elegiste empezar a las 08:30» con «Quitar».
- **Un día que arranca antes tiene más horas para armar (93).** `autoplan.js` descuenta del presupuesto de visita solo las horas que de verdad se usan: antes un día «desde las 07:00» recibía igual capacidad que uno de las 09:30 (el cálculo se recortaba en cero). Ahora cada hora más temprana suma capacidad (en el ritmo normal, unos 50 minutos de visita por hora) y un día de las 07:00 lleva más lugares que uno de las 09:30; los días con entrada fija no se tocan.
- **«Según mi ritmo» o «Hora máxima» (93).** El 19:30 que se ofrecía en «Hasta las» nunca podía ser un límite (se tomaba como «sin límite»). Ahora cada día tiene dos opciones: **«Según mi ritmo»** (por defecto: el día termina cuando se completa el plan, casi siempre antes de las 19:30) y **«Hora máxima»** (el día no pasa de la hora elegida, aunque sea las 19:30). Escribir otra hora pasa solo a «Hora máxima»; vaciar el campo vuelve a «Según mi ritmo»; «Hora máxima» sin hora avisa y no arma. Si el día arranca tan tarde que no quedan 1 h 30 min antes de las 19:30, el campo se ofrece vacío. `wizhours.js`: `untilLimit(text, hard)`, `untilOffer`, `fromTooEarly` y `START_MIN`.
- **«Copiar a los días siguientes» sin tope de las 21:00 (93).** Antes el «Desde las» copiado se cortaba en las 21:00 (y podía quedar antes de la hora que se quería copiar); ahora se copia tal cual (hasta las 23:45), junto con el modo del día. Si un día siguiente no puede arrancar a esa hora por un traslado, queda con la hora del traslado y el aviso lo dice.
- **El 0 de interés en paseos vale en todas las ciudades (85).** En un viaje de varias ciudades, las que no se están mirando en el formulario toman los máximos de sus propios gustos (`perDayOther()` en `prefs.js`) y un 0 en paseos se respeta; antes «Incluir paseos a pie» forzaba al menos 1 caminata por día en esas ciudades.
- **Un lugar con entradas en varias fechas (87).** Si el Coliseo tiene entrada el día 1 y el día 3, el armado lo deja en los dos días (antes solo en el primero y el otro quedaba sin su visita); esos días no se llenan con otros lugares en la hora de la entrada ni se reordenan. Si se rehace solo uno de esos días, la entrada de ese día se conserva aunque el lugar ya esté tomado por otra fecha.
- **Límites que conviene saber.** Los enlaces para compartir no llevan las horas de inicio y de fin elegidas (tampoco las llevaban); sí van en la copia de seguridad. No se probó en un iPhone ni en Safari real.
- **Pruebas de esta tanda:** `horarios.test.mjs` (57: horas, optimizador, guardado, capacidad del armado, interés 0 y entradas en varias fechas) y `armado.test.mjs` (41, actualizada), y `t47.py` en el navegador (58: Roma de 3 días a las 09:30, 08:30 y 07:00 con lo que sale de verdad en Mi viaje, «Según mi ritmo» y «Hora máxima», copiar, el aviso de las 07:00, «Quitar», recarga, paseos en 0 en París y dos entradas del Coliseo; falla sobre la v58.3 y pasa sobre la v58.4). `t43` se actualizó a los dos modos y `t17`/`t34` a la versión. `t18` pedía exactamente 0 visitas el día de llegada de un vuelo (15:30 + 2 h) y fallaba en alrededor de 1 de cada 10 corridas, también con la v58.3 (a veces el armado pone dos visitas cortas de la tarde); ahora comprueba la regla de verdad: ninguna visita empieza antes de las 17:30.

## Qué hay de nuevo en la v58.3 («Datos honestos»: precios, «Solo actividades gratuitas» y visitas exteriores)

Sale de la auditoría independiente de la v58.2 (incidencias 94, 83 y 84), que Franco pidió arreglar el 12/12/2026 (`APP_VERSION = '58.3'`). No cambia la base de datos ni la función de Supabase.

- **Un precio que no se sabe ya no se muestra como «Gratis» (94).** `src/lib/price.js` le da a cada lugar un estado de precio: *confirmado* (importado con precio), *estimado* (importado sin dato confiable: ese 0 solo quería decir «no sé»), *manual* (las 11 ciudades armadas a mano, todavía «sin verificar») y *propio* (lo cargó la persona). En Explorar y en la ficha se ve **«Gratis»** (confirmado o a mano), **«Gratis (estimado)»** (solo lugares al aire libre: plazas, puentes, murallas, calles, fuentes, parques…) o **«Precio sin confirmar»** (monumentos, museos, iglesias… de precio desconocido). El filtro «Gratis» deja solo los dos primeros. En la ficha el importe lleva «(aprox.)» en las ciudades armadas a mano y «(estimado)» en las importadas. De los 2.584 lugares importados cuyo precio era 0, 908 son al aire libre y 1.676 quedan «sin confirmar».
- **El presupuesto cuenta lo que no tiene precio (94).** `unknownPrices()` suma también los lugares importados sin precio confirmado (antes aportaban 0 sin avisar), salvo los que se visitan por fuera o ya tienen entrada ese día: «N lugares no tienen precio cargado».
- **«Solo actividades gratuitas» filtra de verdad (83).** El planificador (`freeOnly` en `autoplan.js`) deja afuera todo lo que no es gratis, confirmado o estimado al aire libre. Si se aceptan las visitas exteriores, lo de pago o sin precio solo entra como «Visita exterior». Lo imprescindible y las entradas compradas se mantienen, con aviso. El resumen cuenta lo que pasó: «Solo gratuitas en Madrid: quedaron afuera N lugares con entrada o sin precio confirmado.» y «Se mantuvieron N lugares con entrada porque son imprescindibles o ya tenés la entrada.». Las excursiones y los paseos a pie no cambian; sin la casilla (o con la preferencia suave `freeBias`) el armado es el de siempre. La casilla ahora dice lo que hace: «Arma el itinerario solo con lugares gratuitos. Lo imprescindible y tus entradas se mantienen, con aviso.».
- **Una sola regla de «Visita exterior» (84).** `exteriorState()` en `exterior.js` (`si` / `no` / `sd`) decide en un único lugar si algo se puede ver por fuera: solo monumentos, nunca un museo, y nada que sea capilla, monasterio, abadía o convento de precio desconocido (la Capilla Sixtina está dentro de los Museos Vaticanos). Un lugar cerrado el día que se marca pasa solo a «Visita exterior» únicamente si se ve por fuera, no es imprescindible y no tiene entrada comprada. La ficha, el aviso «Está cerrado», el cartel «No se puede entrar a esa hora» y el botón de Mi viaje usan esa misma regla; lo que un viaje guardado ya tenía como «Visita exterior» conserva el botón «Visita interior».
- **Límites que conviene saber.** «Al aire libre» se decide por el tipo y el nombre del lugar, no por un dato verificado. En las ciudades chicas importadas el modo estricto deja pocos lugares (Brujas 3, Granada 4, Niza, Gante e Innsbruck 5; la mediana es 18 y Londres llega a 43): el planificador avisa cuánto quedó afuera y no inventa días llenos. Los precios de las 11 ciudades armadas a mano siguen sin verificar.
- **Pruebas de esta tanda:** `precios.test.mjs` (104), `gratis.test.mjs` (36), `exterior.test.mjs` (52) y `budget.test.mjs` (34), y `t46.py` en el navegador (etiquetas en Explorar y en la ficha, «Solo gratuitas» en Madrid y Roma, regla de visita exterior con museos y monumentos cerrados, y presupuesto; falla 31 veces sobre la v58.2). `t17` y `t34` se actualizaron al número de versión.

## Qué hay de nuevo en la v58.2 (inicio nuevo, escala de 0 a 5, alojamiento en las preferencias y visitas exteriores)

Pedido de Franco del 12/12/2026, con 10 capturas de la v58 en el iPhone (`APP_VERSION = '58.2'`). Se publica junto con la v58.1 (que no llegó a salir sola). No cambia la base de datos ni la función de Supabase.

- **Inicio sin viaje.** «Planificá tu próximo viaje» y «Elegí tus destinos, fechas y experiencias.», con dos botones a todo el ancho, uno debajo del otro, los dos con flecha: «Organizar mi viaje» (verde; «Armá tu itinerario paso a paso.») y «Planificación inteligente» (lila; «Creá un itinerario automático según tus preferencias.»).
- **Inicio con viaje.** «Tu viaje a Madrid» arriba, con «Planificación inteligente ›» (lila; «Dejá que la app organice tu itinerario.») y «Organizar mi viaje ›» (verde; «Armá tu itinerario a tu ritmo.»). **«Organizar mi viaje» es a mano:** va directo al mapa, sin pedir preferencias. **«Planificación inteligente» es automática:** la primera vez pide las preferencias y después arma el itinerario.
- **Elegir país y ciudad.** Con «es» aparece «España» arriba; al tocarla se ven solo las ciudades de España. La pregunta dice «¿Qué país vas a visitar?» y, con un país elegido, «¿Qué ciudad de España vas a visitar?» (esto ya estaba en la v58.1; acá se cierra con su prueba).
- **Calendario.** Abre en el mes de hoy (antes, siempre en enero de 2027). Ayer y los días anteriores quedan bloqueados y «mes anterior» no lleva a un mes que ya pasó. Al cambiar las fechas de una ciudad abre en su llegada; al agregar otra ciudad, en la salida de la última.
- **Intereses de 0 a 5.** En «Personalizá tu experiencia» cada interés (monumentos, museos, paseos, parques) va de **0** (no me interesa, exactamente cero) a **5** (me encantaría). Ya no están «No me interesa / Medio / Alto» ni Gastronomía y Compras (se piden más abajo y el motor no las usaba desde acá). Lo guardado con la escala vieja se traduce: Alto → 5, Medio → 3, No me interesa → 0. Por defecto: monumentos 4, museos 3, paseos 3, parques 3.
- **«Agregá tu alojamiento».** Botón entre «Ritmo de viaje» y «Continuar» de las preferencias. Lleva a «Ciudades, fechas y alojamiento» con un aviso «Volver a mis preferencias» que regresa con lo que ya estaba marcado; si todas las ciudades tienen alojamiento, el botón dice «Alojamiento cargado».
- **Cantidades automáticas.** «Crear mi itinerario» llena por día los máximos de monumentos, museos y parques según la escala: 0 → 0, 1 → 1, 2 → 3, 3 → 5, 4 → 7, 5 → 10 (los paseos, 0, 1, 1, 1, 2, 2, y solo si se pide «Incluir paseos a pie»). Se pueden cambiar a mano.
- **Días variados.** El planificador penaliza los días de una sola categoría (`varW` en `autoplan.js`): mezcla monumentos con museos y parques en vez de un día entero de monumentos y otro de museos. En las ciudades de prueba (3, 4 y 5 días), los días «solo monumentos» o «solo museos» bajan de casi un 10 % a cerca de un 1 %, sin alargar el recorrido. Para que con máximos altos no se pierdan los lugares principales, lo nº 1 de cada tipo (el Coliseo, los Museos Vaticanos…) pesa mucho más que el resto al comparar armados (`TOP_VAL`: el nº 1 suma 120, el 2º 60, el 3º 36, el 4º 24 y el 5º 12; los parques, la mitad): en Roma de 3, 4 y 5 días entran siempre el Coliseo, el Foro y los Museos Vaticanos.
- **«Priorizar lo gratuito» pregunta por las visitas exteriores.** Al tildarlo aparece el cartel «¿Incluir visitas exteriores?» («Sí, incluir visitas exteriores» / «Solo actividades gratuitas»; cerrarlo sin elegir equivale a lo segundo). Con «Sí», el planificador puede sumar lugares con entrada paga que se disfrutan desde afuera: 30 minutos, sin imputar la entrada, con la etiqueta **«Visita exterior»** en Mi viaje. Las visitas imprescindibles y las entradas compradas se respetan siempre (se visitan por dentro). Qué lugares califican lo define `src/lib/exterior.js`: solo monumentos pagos de tipo exterior (palacios, castillos, catedrales, torres, estadios, ayuntamientos, teatros…) y una lista curada de sí y no en las ciudades armadas a mano; museos, catacumbas, cisternas, termas, casas museo e islas quedan siempre por dentro. Debajo del tilde se lee lo elegido, con un «Cambiar». Sin el tilde no hay visitas exteriores.
- **Días que arrancan tarde o terminan temprano.** Con los lugares nº 1 pesando más, el armado se animó a usar huecos chicos, como la tarde en que llegás de un traslado, y ponía ahí un lugar que ya había cerrado (la Basílica dei Frari, que cierra a las 18:00, a la tarde de una llegada a las 15:30; o uno de 10:30 a 16:30 en un día que arranca a las 17:00). Ahora, en un día con «desde» más tarde o con «hasta» (llegada o salida de un traslado, «Desde las» o «Hasta las» elegidos), solo entra un lugar que se pueda visitar entero dentro de su horario y antes de «hasta», contando 25 minutos para llegar (`inWindow` en `autoplan.js`). Un día común no cambia; lo imprescindible, lo que tiene entrada, las visitas por fuera y las excursiones no se descartan por esto.
- **Pruebas de esta tanda:** `calendario.test.mjs` (16), `escala.test.mjs` (27), `variedad.test.mjs` (14), `exterior.test.mjs` (51), `ventana.test.mjs` (18) y `t45.py` en el navegador (inicio, selector, calendario, escala en 3 anchos, alojamiento y cartel de visitas exteriores); `t16`, `t18`, `t23` y `t43` se actualizaron a la escala nueva y al cartel de visitas exteriores.

## Qué hay de nuevo en la v58.1 (país primero, traslados más claros y paseos más prolijos)

Pedido de Franco del 12/12/2026, con capturas de la v58 en el iPhone (`APP_VERSION = '58.1'`). No cambia la base de datos ni la función de Supabase.

- **Elegir país, de los más visitados a los menos.** El selector pregunta «¿Qué país vas a visitar?» (o «¿A qué otro destino vas?» si ya hay un viaje) y ordena los países por popularidad en Europa (España, Italia, Francia, Portugal, Reino Unido… hasta Bosnia y Herzegovina), no por orden alfabético; las ciudades de cada país siguen el mismo orden. Es un ranking fijo (`src/lib/countries.js`): la app todavía no cuenta clics de nadie. Al tocar un país pregunta «¿Qué ciudad de Francia vas a visitar?».
- **El buscador mira primero los países.** Con «f» aparecen los países que empiezan con f (Francia, Finlandia) arriba, bajo el título «Países», y después las ciudades. Buscar «italia» o «paris francia» sigue funcionando. Vale en los tres lugares donde se elige ciudad (nuevo viaje, destinos y «Explorar una ciudad»).
- **Caminatas razonables.** Por más ganas de caminar que tenga el perfil, un traslado a pie no pasa de **2 km (≈ 27 min)** y el día, de **16 km** (antes 4 km y 24 km). Lo que pasa del tope va en transporte público; un perfil medio queda igual que antes (1,7 km por tramo y 8,7 km por día). Se puede cambiar a mano con «Ir a pie» / «Usar transporte público».
- **Se ve cómo te movés.** En Mi viaje cada traslado lleva su etiqueta con ícono y minutos en negrita: «12 min a pie · 0,9 km» o «~19 min en transporte público · a pie serían 41 min». La guía del costado es punteada a pie y de guiones en transporte, igual que en el mapa. Si elegiste el modo a mano lo dice («selección manual») y ofrece «Traslado recomendado» para volver.
- **Paseo a pie ≠ traslado a pie.** Los paseos recomendados llevan la etiqueta «Paseo a pie · X km» en su tarjeta y, en el mapa, siguen siendo la línea gruesa con borde blanco y un cartelito «Paseo X km». Los traslados a pie son ahora puntitos con flechas del color del día, con un cartelito de minutos cuando pasan de 10. Los cartelitos nuevos (minutos y «Paseo X km») solo se ven al mirar un día; ellos y el ícono del transporte quedan por encima de los pines grises.
- **Elegir a mano un traslado ya no reordena el día.** Antes, al tocar «Ir a pie» el planificador acomodaba todo de nuevo para esquivar justo ese tramo y el traslado desaparecía. Ahora el orden del día no depende de lo que elegiste para cada tramo: cambia ese tramo y nada más.
- **Menos zigzag alrededor de los paseos.** Los lugares pegados al arranque (se visitan antes) o al final (se visitan después) de un paseo van en el orden más corto, no del más lejano al más cercano (en el paseo «Le Marais» de París eso ahorra alrededor de 1 km).
- **Código de verificación.** Si el campo queda vacío o no tiene 6 números, el aviso dice «Escribí el código de 6 números que te mandamos por correo.» y deja el cursor en el campo; «no es correcto o ya venció» queda para un código de 6 números que el servidor rechaza.
- **Pruebas de esta tanda:** `paises.test.mjs` (39), `traslados.test.mjs` (173: topes, tramos largos y cortos, selección manual y orden estable del día), `paseos.test.mjs` (10: orden más corto frente a una búsqueda exhaustiva en las 63 ciudades), `auth.test.mjs` (146, con el código vacío o incompleto) y, en pantalla, `t41.py`, `t43.py` (selector de país), `t44.py` (60: traslados, etiquetas de paseo y cartelitos del mapa) y `t42.py` (165).

## Qué hay de nuevo en la v58 (cuentas: registro, ingreso y perfil)

Primera de las cinco versiones (v58 a v62) que suman **cuentas reales** con Supabase Auth. Esta pone la base: se puede crear una cuenta, ingresar, recuperar la contraseña, cerrar la sesión y eliminar la cuenta, y el encabezado cambia mientras no hay un viaje. **Todavía no guarda viajes en la cuenta** (siguen solo en el dispositivo; eso llega con la v60 y la v61) **ni pide cuenta para nada** (la v59 la pide al crear un viaje, iniciar una planificación o guardar datos personales, y retoma la acción). Quien no ingresa no hace ni un pedido al servicio de cuentas.

- **Cuenta real.** Nombre, correo y contraseña; el correo se confirma con un **código de 6 dígitos** (no con un enlace: en el iPhone, tocar un enlace del correo abre Safari y no la app de la pantalla de inicio, que tiene su propio almacenamiento); ingreso; «Olvidé mi contraseña» (correo, código y contraseña nueva); cerrar sesión (pide confirmar y no depende de internet); eliminar la cuenta (pide la contraseña, que verifica una función del servidor). El cliente es `src/lib/auth.js` (usa `@supabase/auth-js` 2.120.0, versión fija); las pantallas, `src/authui.js`. La sesión vive en el dispositivo (`belanco-auth-v1`), la contraseña no se guarda nunca y el service worker no guarda ninguna respuesta de `*.supabase.co`. Sin conexión, quien ya ingresó sigue ingresado (la sesión solo se cierra si el servicio la rechaza de verdad). Entre un código y el siguiente hay 60 segundos de espera («Reenviar código»); el valor está en `limit('authCoolMs')` (`src/lib/net.js`) y las pruebas lo acortan.
- **Inicio sin viaje.** Mientras no hay un viaje creado ni elegido, en Inicio, Mi viaje, Entradas y Perfil se esconden el selector de ciudad y el menú de tres líneas, y en su lugar aparece un ícono de perfil (una silueta; con la sesión iniciada, la inicial del nombre). Ese ícono abre la pantalla de ingreso o registro si no hay sesión, y lleva al perfil si la hay. El botón «Perfil» de la barra de abajo conserva su lugar y su aspecto: sin viaje y sin sesión lleva al Perfil y abre además la misma pantalla de ingreso (con «Seguir sin cuenta» queda el Perfil); con un viaje va directo al Perfil, como siempre. El Mapa conserva el selector de ciudad (es donde se explora sin viaje). Con un viaje vuelven los controles de siempre. Es mi lectura del pedido (la regla depende de si hay viaje, no de la pantalla): se puede acotar a Inicio con un cambio chico.
- **Perfil** muestra la cuenta (inicial, nombre, correo, «Cerrar sesión» y «Eliminar cuenta») y avisa con claridad que, por ahora, los viajes se guardan solo en ese dispositivo. Quien no tiene cuenta puede cerrar la pantalla de ingreso («Seguir sin cuenta») y usar todo como antes.
- **Base de datos** (`supabase/migrations/20261212134632_cuentas_v58.sql`, con el nombre y la versión con que quedó registrada en Supabase; solo crea, no borra ni reemplaza nada, y se aplica una vez sobre una base vacía): `profiles`, `trips` y `trip_files` con seguridad por filas (cada cuenta ve y toca solo lo suyo); `save_trip()` es como la app guarda un viaje (guarda si la revisión base coincide; repetir la misma operación no duplica; si hay una versión más nueva la devuelve para que la app conserve las dos; corre con los permisos de quien la llama, así que solo toca filas propias); nadie borra viajes ni perfiles a mano (un viaje borrado queda como lápida); depósito privado `attachments` (15 MB por archivo, 100 MB por cuenta, 1.000 viajes por cuenta, 1 MiB por viaje); el perfil se crea solo al registrarse. `supabase/tests/rls.sql` la prueba con dos usuarios simulados dentro de una transacción que siempre se deshace. La función `delete-account` (`supabase/functions/delete-account/`) valida la sesión y la contraseña en el servidor y borra la cuenta y sus archivos.
- **Privacidad y términos** al día: qué datos tiene una cuenta (nombre, correo, contraseña cifrada, IP y navegador de cada ingreso), dónde se guardan (Supabase, São Paulo), cómo se borra y que los viajes todavía no se guardan en ella. `legal.test.mjs` exige que la política siga diciendo la verdad.
- **Pruebas.** Todo con un Supabase de mentira que imita las respuestas del servicio real (`tests/support/fakesb.mjs`; `fakesb-server.mjs` lo expone por HTTP para el navegador): `auth.test.mjs` (127), `deleteacct.test.mjs` (65, con el manejador real de la función), `sw.test.mjs` (62), `legal.test.mjs` (51), `net.test.mjs` (33) y, en pantalla, `tests/browser/t42.py` (161: encabezado sin viaje a 390 y 1280 px, hoja de ingreso, registro con código, errores, recuperación, dos dispositivos, **dos cuentas que no se mezclan**, eliminar la cuenta, nombre con código malicioso, botón «Perfil» con y sin viaje). Se ajustaron `t14`, `t16`, `t17`, `t21`, `t24`, `t34` y `t41` donde el nuevo encabezado cambia el camino (explorar ciudades ahora es desde el Mapa; sin viaje, el botón «Perfil» abre además la pantalla de ingreso). Regresión completa de esta versión (con la segunda tanda, más abajo): las 29 pruebas unitarias (2.392 verificaciones) y las 29 pruebas de pantalla (t14 a t43, 3.272 verificaciones, en Chromium) en 0 fallas.
- **Estado en Supabase (12/12/2026).** La migración se aplicó en el proyecto Belanco (versión `20261212134632`, nombre `cuentas_v58`; el SQL guardado es byte por byte el del repo) y `supabase/tests/rls.sql` terminó con `RLS_OK: 66 verificaciones, todo deshecho`, sin dejar restos (0 usuarios, perfiles, viajes, archivos ni objetos de prueba). Los avisos de seguridad y de rendimiento de Supabase salieron vacíos. La función `delete-account` está publicada (versión 1, con `verify_jwt = false`: confirma la sesión ella misma) y sus dos archivos son idénticos a los del repo. **Lo que no se probó:** el ingreso con un correo de verdad (código por mail, otro dispositivo, recuperación, eliminar la cuenta), que lo prueba Franco, y las llamadas a la función ya publicada (desde el entorno de trabajo no se llega a `*.supabase.co`).

### Segunda tanda de la v58: armado y recorridos

Pedido de Franco del 12/12/2026, con capturas de la v57.1. Va en la misma v58 (`APP_VERSION = '58'`), publicada el 12/12/2026 junto con las cuentas. No cambia el estilo general ni la función de Supabase.

- **Elegir ciudad por países.** El selector (al crear un viaje, en Destinos y desde el Mapa) muestra primero los países; al tocar «España» aparecen sus ciudades. El buscador por nombre sigue igual y encuentra cualquier ciudad sin pasar por los países. Hoy hay pocas ciudades por país: el día del lanzamiento serán muchas más.
- **«Personalizá tu experiencia» sale al armar, no al crear el viaje.** La primera vez que se toca el armado automático se abren las preferencias (botón «Continuar»; «← Volver» las cierra y no arma nada). Crear el viaje termina directo en «Empezar el viaje». El estado guarda `prefsDone` para no repetirlo (los viajes que ya existían cuentan como hechos).
- **«Crear mi itinerario».**
  - «Hasta las» ya viene con **19:30**, como «Desde las» viene con 09:30. Es lo que se muestra, no un límite guardado: el día termina según el ritmo (casi siempre antes). Cambiarlo a cualquier otra hora sí es un límite, como siempre. Un 19:30 que ya estuviera guardado de antes se respeta (`src/lib/wizhours.js`).
  - **«Copiar a los días siguientes»** en cada día repite sus horarios (desde y hasta) en todos los que siguen; si un día siguiente es de traslado, respeta su hora mínima. No aparece en el último día.
  - Las cantidades llegan hasta **10** en cada categoría (antes 4).
  - **«Incluir paseos a pie»** suma paseos al armado, con su cantidad; si la ciudad del viaje no tiene paseos cargados, queda desactivado y lo dice (hoy tienen paseos París, Roma, Londres, Madrid, Barcelona, Venecia, Berlín, Praga, Viena, Lisboa y Múnich). No se recuerda entre una apertura y la otra (igual que «Incluir compras»).
  - **«Preferencias de visitas»:** «Tus visitas imprescindibles» y, nuevo, **«Excluir del itinerario»** (lugares que no querés incluir; también paseos). Un lugar no puede estar en las dos listas, y uno con entrada comprada no se excluye (las entradas no se tocan). Las exclusiones se guardan con las preferencias del viaje (`autoPrefs.exclude`) y el armado nunca incluye esos lugares.
- **La tira de días conserva su lugar.** En Mi viaje y en Entradas, al elegir «Día 6» la barra ya no vuelve a «Todos».
- **Diez minutos de respiro.** Entre la llegada a un lugar y el comienzo de la actividad hay 10 minutos, redondeados hacia arriba al múltiplo de 5 siguiente (llegada 11:34 → 11:44 → comienzo 11:45). Vale para todas las paradas, también la primera del día (un día que arranca 09:30: llegada 09:30, comienzo 09:40); no cambia las visitas con hora fija ni con entrada con horario, ni los tramos que continúan una caminata. El modelo de tiempos del armado automático no se tocó, así que los días terminan algo más tarde (medido: entre 45 y 90 minutos; en Roma, con ritmo normal, terminan entre 16:10 y 17:30).
- **Pruebas de esta tanda:** `respiro.test.mjs` (46: la fórmula, cada tipo de parada, caminatas, traslados y entradas), `armado.test.mjs` (41: paseos, exclusiones, tope de tiempo con «10» de todo, ciudad sin paseos, limpieza del estado y las funciones de horarios) y, en pantalla, `tests/browser/t43.py` (126: respiro en el itinerario, tira de días, países, flujo de «Personalizá», selectores hasta 10, 19:30, copiar horarios, paseos, excluir, límite 17:00 y sin desborde a 360 y 1280 px). Se ajustaron `t14`, `t16`, `t21`, `t28`, `t31`, `t40` y `t41` donde el camino o la hora cambiaron (primer viaje, lista de países, «Hasta las» en 19:30 y el respiro de 10 minutos: en `t31` la visita del Día 2 pasó de las 10:00 a las 10:10).

## Qué hay de nuevo en la v57.1 (50 ciudades más: ahora son 63)

Entran **50 ciudades** con el mismo importador y el mismo criterio de la v57: primero lo más famoso, hasta 120 en las grandes y menos en las chicas para que no se llenen de ruido. Quedan **63 ciudades y 4.463 lugares importados** (3.463 son de las 50 nuevas). Londres, que tenía 47 lugares escritos a mano, suma 73 importados y llega a 120. Las 13 ciudades de la v57 quedan **como estaban** (no se volvieron a generar). No cambia el motor de armado (`autoplan.js`, `optimizer.js`, `prefs.js`), ni el Modo Viaje, ni el diseño.

- **Cuántos lugares trae cada ciudad.** El tope es 120 en las grandes y 50 en las chicas, y cada ciudad llega hasta donde hay lugares que Wikipedia cubre en suficientes idiomas (el piso se baja de a poco, hasta un mínimo propio de cada ciudad, y de ahí no pasa):
  - Con 100 o más: Londres, Florencia, Budapest, Estambul, Copenhague, Estocolmo, Bruselas, Varsovia y Helsinki (120), Ámsterdam (119), Oslo y Cracovia (114), Nápoles (112) y Atenas (108).
  - Entre 40 y 90: Vilna 86, Bolonia 83, Bucarest 80, Palermo 77, Tallin 76, Riga 75, Hamburgo 71, Dublín 67, La Valeta 66, Edimburgo 65, Gdansk 64, Sarajevo 63, Sevilla 62, Verona 61, Liubliana 58, Lyon 56, Oporto 55, Colonia 54, Zúrich 53, Estrasburgo 51, Siena 51, Bergen 49, Valencia 45 y Marsella 41.
  - Chicas, de 30 o menos: Dubrovnik, Brujas, Split, San Sebastián, Burdeos, Gante, Málaga e Innsbruck (30), Granada (31), Reikiavik (33), Lucerna (28) y Kotor (22). Lucerna y Kotor quedan por debajo de 30 porque en su zona no hay más lugares conocidos: bajar más el piso solo suma lugares que casi nadie reconoce.
  - En algunas ciudades (Brujas, San Sebastián, Siena, Kotor) el armado automático usa 3 días y deja el cuarto vacío: no inventa visitas para llenarlo.
- **Precios y monedas.** Todas muestran euros, salvo Londres y Edimburgo (libras) y Praga (coronas, como antes). Si OpenStreetMap trae un monto en la moneda del país (forintos, liras, coronas, zloty, francos suizos, lei…), se pasa a euros con un cambio **aproximado y fijo** (`MONEDA` en `scripts/importador/ciudades.mjs`) y queda marcado como estimado. Lo que OpenStreetMap no trae se estima por tipo de lugar y se multiplica por un **nivel de precios** de la ciudad (Zúrich y Oslo 1,6; Copenhague y Reikiavik 1,5; Bucarest y Sarajevo 0,5). Monedas locales: más adelante, si las querés.
- **Reglas nuevas para clasificar** (todas con pruebas en `tests/unit/importador.test.mjs`): palacios, castillos y alcázares que Wikidata llama «antiguo» o «ancient» se ofrecen (Castillo de Edimburgo, Partenón, Acrópolis), y solo se descartan las instituciones que ya no están abiertas (un antiguo museo, estadio o teatro); lo «desaparecido» o «demolido» se descarta, salvo ruinas y murallas; las ciudades antiguas (Lutecia, Londinium), los guetos y los barrios o islas enteros no son un lugar para visitar; ayuntamientos y parlamentos cuentan como palacios; una pieza de museo (una estatua, un relieve) no es un lugar; los peajes de un puente o una calle no son una entrada; las estatuas y los centros comerciales piden el doble de fama y nunca completan la lista.
- **A mano, con su motivo.** Lo que ninguna regla reconoce se agrega con `incluir` (Stradun en Dubrovnik, Bryggen en Bergen, Christiania en Copenhague, la Biblioteca del Trinity College en Dublín, el Albaicín en Granada…) y lo que no sirve se saca con `excluir` (guetos, hoteles que figuran como monumento, un hospital, una sala de espectáculos), cada número de Wikidata con su motivo en `scripts/importador/ciudades.mjs`.
- **Descripciones.** Si la «española» de Wikidata es una copia de la inglesa, no se muestra: se arma la frase con el tipo («Museo en Sevilla.»).
- **Buscador de ciudades.** Con tantas ciudades, el selector (al crear un viaje y al explorar sin viaje) trae un buscador por nombre o país: sin tildes ni mayúsculas, y cada palabra que escribís tiene que ser el comienzo de una palabra del nombre («lon» encuentra Londres y no Barcelona; «italia» trae sus ciudades).
- **Peso.** `docs/app.js` pasa de 711 KB a 1,25 MB (de 237 a 376 KB comprimido). Todas las ciudades siguen viajando en el mismo archivo; el siguiente paso, si hace falta, es cargar cada ciudad cuando se elige.
- **Pruebas.** `tests/unit/importador.test.mjs` (229), `tests/unit/datos.test.mjs` (334: ids únicos, campos, horarios, cantidades por ciudad, buscador, armado de 3 días en las 63 ciudades) y, en el navegador, `t41` (804: selector con buscador a 390 y 1280 px, y por cada ciudad nueva: mapa, ficha con aviso, precios en su moneda, plan de 4 días y velocidad). `t40.py` (la de la v57) no había quedado en el repositorio y se suma ahora. Regresión completa: t14 a t41 (27 pruebas de pantalla, 2.985 verificaciones) y las 25 pruebas unitarias (2.083), todas en 0 fallas. Las pruebas `t25` y `t30` leían el número de versión solo como entero y ahora aceptan «57.1».

## Qué hay de nuevo en la v57 (hasta 120 lugares por ciudad, importados de datos abiertos)

Cada ciudad grande pasa de unos 30–40 lugares escritos a mano a **120** (contando los escritos a mano, que siguen primero en cada categoría) y entran **3 ciudades nuevas: Milán, Niza y Salzburgo**. Niza y Salzburgo son chicas: tienen 30 y 34 para no llenarse de ruido. Londres queda como estaba (no estaba en la lista). No cambia el motor de armado (`autoplan.js`, `optimizer.js`, `prefs.js`), ni el Modo Viaje, ni el diseño.

- **De dónde salen.** `scripts/importador/` baja de **Wikidata** (dominio público, CC0) lo que está cerca del centro de cada ciudad y tiene artículo en varios idiomas de Wikipedia, lo clasifica (castillo, iglesia, museo, palacio, torre, puente, plaza, parque, ruinas, monumento, muralla, isla, colina, playa, cementerio, café o mercado, calle, casco antiguo) y, para algunos lugares, toma horario y precio de **OpenStreetMap** (licencia ODbL: está citado en «Acerca de»). Se corre a mano desde GitHub (Actions → «Importador de lugares») y deja los datos en la rama `importador-datos`; `node scripts/importador/generar.mjs --raw … --out src/data/gen --informe informe.md` arma los archivos de `src/data/gen/` y un informe para revisar. La app no usa internet para esto: los lugares viajan dentro de la app.
- **El orden es la importancia.** Dentro de cada categoría van primero los escritos a mano y después los importados, de más a menos importante (idiomas de Wikipedia × un peso por tipo: un castillo o una catedral pesan más que un estadio o una calle). El armado automático usa ese orden.
- **Qué es estimado.** Wikidata no trae horarios ni precios. Cuando OpenStreetMap no los tiene (la mayoría), se estiman por tipo de lugar y la ficha lo avisa («Aviso: el horario, el precio y el tiempo de visita son estimados: confirmalos antes de ir»). Las descripciones salen de Wikidata en español o, si no hay, de una frase armada con el tipo («Museo de arte en Salzburgo.»); nunca en inglés.
- **Qué se deja afuera a propósito.** Hoteles, rascacielos, bancos y bolsas, estadios que no son famosos, esculturas sueltas, cosas que ya no existen, teatros por debajo del piso de idiomas, y una lista corta por ciudad que se revisó a mano (`excluir` en `scripts/importador/ciudades.mjs`, cada número de Wikidata con su motivo).
- **Peso.** `docs/app.js` pasa de 557 KB a 711 KB (de 197 a 237 KB comprimido); todas las ciudades viajan en el mismo archivo. Si sigue creciendo, el siguiente paso es cargar cada ciudad cuando se elige.
- **Pruebas.** `tests/unit/importador.test.mjs` (135: horarios, clasificación, selección, nombres), `tests/unit/datos.test.mjs` (75: ids únicos, campos, horarios válidos, cantidades por ciudad, armado de 3 días en las 14 ciudades) y, en el navegador, una prueba por ciudad (mapa, ficha con aviso, plan de 4 días, velocidad).

## Qué hay de nuevo en la v56 (adjuntos, copias y textos más claros)

Tercera y última de las tres versiones que responden a la auditoría de la v53 (el detalle, incidencia por incidencia, está en `claude/auditoria-v53-respuesta.md` del proyecto). No cambia el diseño ni el planificador: revisa qué archivos se aceptan como adjuntos, dos datos de las entradas y de las copias de seguridad, y los textos de «Sin conexión» y de la política de privacidad.

- **Los adjuntos se reconocen por dentro, no por el nombre (incidencia 43).** Antes un archivo valía como PDF si terminaba en «.pdf», y al restaurar una copia completa (.zip) el tipo salía de la ficha escrita dentro de la propia copia: una copia armada a propósito podía lograr que «Abrir» mostrara una página dentro de Belanco. Ahora `sniffFile` (en `src/lib/attach.js`) mira los primeros 1.024 bytes y solo acepta PDF (`%PDF-`) y fotos reales (PNG, JPEG, GIF, WebP, HEIC/HEIF y AVIF). El archivo se guarda con el tipo que se detectó, no con el que declaraba, y al abrirlo se revisa de nuevo, así que lo que ya estaba guardado de antes pasa por el mismo control. Lo que no se reconoce (HTML, SVG, texto, zip, video…) se rechaza: al adjuntar da el aviso de siempre y al restaurar cuenta entre los «archivos adjuntos» que faltaron.
- **Cantidad de personas de 1 a 20 (45).** El campo «Personas» de «Registrar entrada» solo admite enteros de 1 a 20 (`clampQty` y `MAX_QTY` en `src/lib/utils.js`): los decimales se redondean, lo vacío, el texto y los negativos pasan a 1, y lo que supere 20 queda en 20. El campo también se corrige al salir de él.
- **«Próxima reserva» ignora las entradas ya usadas (38).** `nextBooking()` seguía mostrando una entrada marcada como «Utilizada» mientras su hora no hubiera pasado.
- **Copias en partes: el aviso sabe de qué copia es cada parte (41).** `parseBackup` conserva el identificador del conjunto (`set`, solo letras, números, guion y guion bajo) y `missingParts` (en `src/lib/share.js`) agrupa por conjunto. Si elegís partes de dos copias distintas, el aviso lo dice y cuenta lo que falta de cada una; antes podía dar por buena la mezcla.
- **«Sin conexión» promete menos y explica más (44).** El estado dice «La app abre sin internet» (antes «Lista para usar sin internet», que sonaba a que el viaje ya estaba preparado). La pantalla aclara que el mapa, las fotos y las rutas a pie se guardan a medida que se abren o se calculan con conexión, que no se bajan mapas enteros, que conviene recorrer con conexión los días del viaje antes de salir y que agregar Belanco a la pantalla de inicio ayuda a que el teléfono conserve lo guardado pero no lo garantiza.
- **Política de privacidad al día (65 y 46).** Se sacó unpkg.com de la tabla de servicios (el código no lo usa desde la v45). Ahora dice que las caminatas pasan por una función de Belanco alojada en Supabase, que Supabase recibe la IP y lleva registros técnicos de cada pedido (IP, ubicación aproximada y datos del navegador), que la función usa la IP solo en memoria, cerca de un minuto, para limitar los pedidos, y que Belanco no guarda los puntos del recorrido. También dice que los recorridos calculados se guardan en el dispositivo hasta 180 días y que se borran desde Perfil → Sin conexión → «Borrar mapa y fotos guardados». La fecha de actualización pasó al 11 de diciembre de 2026. Antes de abrir la app al público la tiene que revisar un/a abogado/a.
- Cómo se prueba: `attach.test.mjs` (58, nuevo), `qty.test.mjs` (37, nuevo), `backup2.test.mjs` (89), `legal.test.mjs` (28) y, en pantalla, `tests/browser/t38.py` (52, nuevo: una copia .zip armada para engañar, archivos con nombre falso y adjuntos viejos, en celular y en computadora) y `tests/browser/t39.py` (68, nuevo: cantidad, próxima reserva, partes mezcladas y los textos de «Sin conexión»); además se actualizaron `t17`, `t25`, `t30` y `t34`. Cada prueba nueva se vio fallar antes de arreglar el código. Regresión completa: t14 a t39 (25 pruebas de pantalla, 2.004 verificaciones) y las 23 pruebas unitarias (1.517), todas en 0 fallas.
- No hace falta publicar nada en Supabase: la función `walk-route` no cambia (sigue en la versión 6).

## Qué hay de nuevo en la v55 (buscador de alojamiento y respaldo de caminatas más firmes)

Segunda de tres versiones que responden a la auditoría de la v53 (el detalle, incidencia por incidencia, está en `claude/auditoria-v53-respuesta.md` del proyecto). No cambia el diseño ni el planificador: endurece el buscador de alojamiento, el respaldo público de caminatas y el guardado de rutas en el teléfono.

- **El buscador ya no mezcla respuestas viejas (incidencia 54).** Cada búsqueda tiene su número y su pedido se puede cortar: si buscás de nuevo, cambiás de ciudad, tocás «Cancelar» o «Señalar en mapa» o cambiás de pantalla, el pedido en curso se corta y lo que llegue tarde se ignora. Antes, la respuesta de una búsqueda en París podía aparecer en la de Roma y guardarse como alojamiento de Roma. «Elegir» solo vale para la búsqueda vigente y para la ciudad donde se buscó.
- **Los resultados se controlan antes de mostrarse y de guardarse (55).** MapTiler y Nominatim pasan por un mismo control (`cleanPlace`, en el módulo nuevo `src/lib/search.js`): texto limpio y corto, latitud y longitud válidas, sin el punto (0, 0) y hasta 6 resultados; Nominatim solo se acepta si contesta una lista y con coordenadas decimales normales. Si el alojamiento elegido queda a más de 60 km del centro de la ciudad, la app pregunta antes de guardarlo («¿Usar este alojamiento?»).
- **Cada falla del buscador tiene su mensaje y «Reintentar» (62).** Hay un tiempo máximo de 8 segundos por servicio y el mensaje dice qué pasó: sin conexión, demora, servicio ocupado, acceso rechazado u otro error. Todos sugieren «Señalar en mapa» y, salvo el acceso rechazado (donde repetir no sirve), traen el botón «Reintentar».
- **Ritmo con los servicios gratuitos (59).** Nominatim recibe como máximo un pedido por segundo y el respaldo público de caminatas también (módulo nuevo `src/lib/net.js`, que mide con `performance.now()` y no con el reloj del teléfono). Si contestan 429 con `Retry-After`, el pedido siguiente espera lo que pidieron.
- **El respaldo público de caminatas se controla igual que lo guardado (56).** Lo que devuelve el servicio público de OpenStreetMap pasa por `cleanRoute` (largo, coordenadas y puntos): una respuesta rara cuenta como inválida y se reintenta, en lugar de dibujarse.
- **«Borrar mapa» y «Restablecer» borran de verdad (58).** Además de vaciar lo guardado, se descartan las rutas que esperaban turno y las que estaban en camino (contador de generaciones), así que no reaparecen. La app dice «Borré…» solo si pudo borrar; si el teléfono no deja, lo avisa.
- **Las rutas se guardan con reintento (42).** Si falla el guardado en el teléfono, las rutas siguen pendientes y se reintenta hasta 3 veces (con esperas de 4, 8 y 12 segundos); después se rinde sin perderlas de la memoria, y el diagnóstico lo muestra.
- **Diagnóstico técnico:** suma la sección «Buscador de direcciones» (pedidos, errores y último motivo de MapTiler y del respaldo) para notar si MapTiler falla en silencio. No incluye lo que se buscó ni ubicaciones.
- Cómo se prueba: `net.test.mjs` (31, nuevo), `geocode.test.mjs` (106), `routestore.test.mjs` (28, nuevo, con un IndexedDB de mentira en `fakeidb.mjs`), `routefn.test.mjs` (44), `diag.test.mjs` (53) y `tests/browser/t37.py` (89, nuevo: la pantalla en celular y en computadora). Cada prueba nueva se vio fallar antes de arreglar el código (contra la v54, la de pantalla da 21 fallas). Regresión completa: t14 a t37 (23 pruebas de pantalla, 1.881 verificaciones) y las 21 pruebas unitarias (1.386), todas en 0 fallas.
- No hace falta publicar nada en Supabase: la función `walk-route` no cambia (sigue en la versión 6).

## Qué hay de nuevo en la v54 (caminatas y servidor más firmes)

Primera de tres versiones que responden a la auditoría de la v53 (el detalle, incidencia por incidencia, está en `claude/auditoria-v53-respuesta.md` del proyecto). No cambia el diseño ni el planificador: ajusta la función de Supabase `walk-route` y cómo la app se entera de lo que pasa con las caminatas.

- **La función solo hace lo que puede comprobar.** Los pedidos desde `localhost` ya no se aceptan siempre: hace falta el interruptor `WALK_ALLOW_LOCALHOST=1` (en producción no existe, así que solo contestan las páginas de Belanco). El pedido de salud (GET) devuelve únicamente `{"ok":true,"service":"walk-route"}`: ya no cuenta si la clave está cargada. La dirección IP que se usa para el límite por minuto sale solo de `cf-connecting-ip` (la pone Cloudflare; en el registro de Supabase están en todos los pedidos reales) y `x-forwarded-for` se ignora, porque cualquiera puede escribirlo. El tamaño máximo del pedido (8.000 bytes) se mide leyendo los bytes de verdad, no por lo que declara el encabezado.
- **Se revisa lo que contesta OpenRouteService antes de aceptarlo.** La forma de la respuesta, la cantidad de coordenadas (hasta 20.000), el largo (hasta 500 km), que la distancia declarada coincida con la del trazado (diferencia de hasta el 25 % o 200 m) y que el recorrido empiece y termine a menos de 3 km de los puntos pedidos. Si algo no cuadra, la función contesta 502 `upstream_error` (o 422 `no_route` si el recorrido queda lejos) y anota en el registro solo una palabra con el motivo, nunca coordenadas.
- **`Retry-After` ahora llega de verdad a la app.** El navegador esconde los encabezados de otra dirección salvo que se los habilite, así que antes el aviso «esperá N segundos» de OpenRouteService nunca llegaba y la app usaba solo su pausa propia. La función agrega `Access-Control-Expose-Headers: Retry-After`, acepta el valor en segundos o como fecha y lo limita entre 1 segundo y 24 horas.
- **Pausas que no se pisan.** Si una caminata lenta termina bien después de que otra falló, ya no borra la pausa nueva (contador de generaciones en `walkfn.js`). La app respeta lo que pide el servidor hasta 24 horas y registra el último error sin guardar nada personal.
- **Cada ruta guardada sabe quién la calculó.** Las caminatas guardadas en el dispositivo llevan una marca `p` (`ors` = servicio principal, `osm` = respaldo público de OpenStreetMap). Las que se guardaron antes de la v54 no la tienen y se cuentan como «sin dato»: no se inventa de quién son.
- **Diagnóstico técnico (Perfil → Aplicación).** Una pantalla con un texto corto para copiar y pegar en el chat cuando algo no ande: versión, hora, conexión, estado del servicio principal (funcionando, en pausa y cuánto falta, con problemas), del respaldo, cuántas rutas hay guardadas y de quién, pendientes de guardar y estado del almacenamiento del navegador. No incluye coordenadas, claves, direcciones IP ni direcciones web.
- Cómo se prueba: `walkroute.test.mjs` (176), `walkfn.test.mjs` (129), `routes.test.mjs` (25), `routefn.test.mjs` (23), `diag.test.mjs` (39, nuevo) y `tests/browser/t36.py` (37, nuevo: la pantalla en celular y en computadora, copiar y cerrar, la marca de cada ruta y los datos viejos). Cada prueba nueva se vio fallar antes de arreglar el código. Regresión completa t14 a t36 y las 19 pruebas unitarias.
- Para activar la función nueva hay que publicarla de nuevo en Supabase (`handler.js` e `index.ts` de `supabase/functions/walk-route`); no cambia ningún secreto.

## Qué hay de nuevo en la v53 (OpenRouteService cambió de dirección)

- **Corrección de las caminatas:** OpenRouteService cerró su dirección vieja (`api.openrouteservice.org`, que ahora contesta 410) y atiende en `api.heigit.org`. La función `walk-route` apuntaba a la vieja, así que en la v52 todas las caminatas caían en el servicio de respaldo (la app no se rompía, pero no usaba OpenRouteService). Ahora la función llama a `https://api.heigit.org/openrouteservice/v2/directions/foot-walking/geojson`; la clave es la misma. Se vio en los registros de Supabase (`OpenRouteService 410`).
- Si OpenRouteService contesta 410 (o 404 sin código propio), la función avisa `upstream_gone` (502): la app hace una pausa creciente en lugar de insistir con cada caminata. Los errores de un recorrido puntual (no hay calle cerca, no hay camino) siguen siendo 422 y no frenan nada.
- **Privacidad:** la política nombra a HeiGIT (quien opera OpenRouteService) y avisa que puede conservar datos de los pedidos por un tiempo, según su propia política. La prueba de textos legales exige ahora que cada dirección a la que llama el código esté explicada.
- **El registro dice el motivo del rechazo:** cuando OpenRouteService contesta 401 o 403, la función anota en el registro de Supabase el motivo que dio (por ejemplo «Access to this API has been disallowed» o «Quota exceeded») y los contadores de uso que informa (`x-ratelimit-*`, `retry-after`). También anota la forma de la clave guardada (su largo y si el formato es el esperado: letras, números, `+`, `/` y `=` al final), para notar si quedó con comillas, espacios o cortada. Nunca anota la clave (si OpenRouteService la repitiera, se tapa) ni coordenadas, y el texto se corta a 120 caracteres. Sirve para distinguir una clave mal cargada, un bloqueo y un límite superado sin adivinar.
- Pruebas: `walkroute.test.mjs` (119: dirección nueva, errores 410/404, el motivo del rechazo y la forma de la clave) y `legal.test.mjs` (15). Regresión completa t14 a t35.

## Qué hay de nuevo en la v52 (buscador de MapTiler y caminatas con OpenRouteService)

- **Caminatas:** los recorridos a pie se piden primero a una función propia de Supabase (`supabase/functions/walk-route`), que usa OpenRouteService con una clave guardada del lado del servidor (secreto `ORS_API_KEY`: no está en el código público ni llega al navegador). Si la función no responde, está saturada o no encuentra camino, la app usa el servicio público de OpenStreetMap de antes; el usuario solo nota que a veces tarda un poco más.
- **Buscador de hoteles y direcciones con MapTiler** (clave pública, limitada a belanco.app, francozefferino.github.io y localhost, en `src/config.js`), con Nominatim de respaldo si MapTiler falla o no encuentra nada. Debajo de los resultados de MapTiler se muestra su crédito.
- **Cuidados de la función:** solo contesta a páginas de Belanco (control de origen y CORS), valida los puntos (de 2 a 50 y a menos de 80 km entre sí), frena a quien pida más de 40 por minuto y no guarda ni los puntos ni las direcciones IP. La app, por su lado, no pide más de 30 por minuto y, si la función falla, se toma una pausa que crece de 1 a 10 minutos.
- **Créditos y privacidad:** «Acerca de» muestra el crédito que pide OpenRouteService y los de MapTiler y OpenStreetMap; la política de privacidad lista los servicios nuevos.
- **Límites a tener presentes antes de lanzar:** OpenRouteService gratis permite 2.000 pedidos por día y 40 por minuto en total, para todos los usuarios, y según su página de planes no admite uso comercial; el plan gratis de MapTiler tampoco: es solo para uso no comercial y desarrollo. Para cobrar o hacer publicidad hay que pasar a planes pagos, acordarlo con ellos o usar un servidor propio. Los precios y condiciones cambian: confirmarlos en cada sitio.
- Cómo cargar o cambiar la clave de OpenRouteService: en Supabase, Edge Functions → Secrets → `ORS_API_KEY` (no hace falta volver a publicar la función). La de MapTiler se cambia en `src/config.js`.
- Si la función contesta `not_configured`, falta cargar el secreto. Si contesta `upstream_gone`, OpenRouteService retiró o cambió su dirección (pasó en noviembre de 2026: ver la v53). Si contesta `upstream_auth`, OpenRouteService rechazó el pedido: puede ser una clave mal cargada o que se superó el límite diario (OpenRouteService responde 403 en los dos casos). En ambos la app sigue funcionando con el servicio de respaldo. Una vez que la función está publicada, abrir su dirección en el navegador muestra `configured: true` o `false`.
- Pruebas nuevas: `tests/unit/walkroute.test.mjs` (la función de Supabase), `walkfn.test.mjs` (el cliente y sus pausas), `routefn.test.mjs` y `geocode.test.mjs` (caminatas y buscador con respaldo) y `tests/browser/t35.py` (la app completa con los servicios simulados).

## Qué hay de nuevo en la v51 (correo público de Belanco)

- Las tres páginas públicas (Acerca de, Términos y Privacidad) muestran ahora **belanco.app@gmail.com** como correo de contacto (antes mostraban el correo del nombre anterior). Se cambia en un solo lugar: `public/legal/datos.js`.
- Los eventos que la app agrega al calendario conservan el identificador interno que ya tenían (termina en `@easytripsy`): así, volver a importar el calendario actualiza esos eventos en vez de duplicarlos. No se ve en ningún lado.
- `tests/browser/t34.py` ahora también revisa el correo en los tres archivos públicos y en las tres páginas ya armadas.

## Qué hay de nuevo en la v50 (la app pasa a llamarse Belanco)

- **Nombre nuevo: Belanco.** Cambió en toda la app (encabezados, bienvenida, menús, avisos), en las tres páginas públicas (acerca, términos y privacidad), en el nombre que aparece bajo el ícono del iPhone y al instalar la app, en los PDF, el calendario (.ics), los textos que se comparten y los nombres de los archivos de copia de seguridad («Copia Belanco …»).
- **Logo nuevo** (globo con avión y nombre) en: ícono de la pantalla de inicio (180, 192 y 512 px), pestaña del navegador y encabezado (versión chica, solo el globo con el avión, porque el nombre no se lee a ese tamaño), pantalla de carga de la app (`logo-splash.png`, ahora apaisado) y las 13 imágenes de arranque del iPhone.
- **Las copias de seguridad viejas siguen sirviendo**: el identificador interno del archivo (`easy-tripsy-copia`) no cambió, así que una copia hecha con el nombre anterior se restaura igual.
- En el iPhone, el ícono que ya estaba en la pantalla de inicio sigue mostrando el nombre y el logo viejos: hay que borrarlo y volver a agregarlo desde Safari (Compartir → Agregar a pantalla de inicio).
- Prueba nueva `tests/browser/t34.py` (marca, íconos, imágenes de arranque y pantalla de carga con el logo nuevo).

## Qué hay de nuevo en la v49 (copia completa con adjuntos)

Corrige el punto 40 de la auditoría de la v47 y suma la prueba integral sin conexión.

- **Copia completa (.zip)**: Perfil → Copia de seguridad → «Copia completa con adjuntos (.zip)» (también con «Elegir qué viajes guardar»). Lleva los viajes (el mismo JSON de siempre) y, una sola vez cada uno, los PDF, fotos y capturas de QR de todas las entradas. La **copia liviana (.json) sigue igual** y sin adjuntos.
- **Se comprueba antes de entregarla**: la app vuelve a abrir el .zip recién armado como lo haría al restaurar, compara el CRC de cada archivo y avisa si algún adjunto ya no está en el teléfono (nunca dice «completa» si no lo es). Tope de 500 MB por copia: si lo pasa, se ofrece elegir menos viajes.
- **Restaurar** acepta .json y .zip (se pueden elegir varios a la vez). Los adjuntos entran con identificadores nuevos (nunca pisan uno existente) y, si uno está dañado, ese archivo no se restaura y la app lo dice; el resto del viaje queda completo. Un .zip comprimido, con contraseña, con nombres peligrosos (`../`), con entradas repetidas o solapadas, o con tamaños que no coinciden se rechaza.
- **ZIP propio** (`src/lib/zip.js`, sin librerías): método «almacenado» (los PDF y las fotos ya vienen comprimidos), CRC32 por tramos, lectura sin juntar todo en memoria.
- Pruebas: `tests/unit/zip.test.mjs` (47, validadas con Python y `unzip`), `tests/unit/backupzip.test.mjs` (25) y la prueba integral `tests/browser/t33.py` (cierra la conexión, cierra y abre la app, mira entradas y QR, edita el itinerario, exporta PDF, genera y abre un enlace, guarda copia JSON y ZIP y las restaura «en otro teléfono», comprobando el contenido real de cada archivo con SHA-256).
- No probado: Safari/WebKit (no se puede instalar en el entorno de trabajo) ni un iPhone físico.

## Qué hay de nuevo en la v48 (sin conexión y descargas)

Corrige los puntos 41 y 42 de la auditoría de la v47.

- **Las rutas a pie calculadas quedan guardadas** en el dispositivo (IndexedDB `viajes-rutas-cache`, hasta 600 rutas y 180 días, todo validado al leer). Al cerrar la app por completo y abrirla sin internet, las distancias, los tiempos y los horarios del día son los mismos que con conexión: ya no vuelven a línea recta. «Borrar mapa y fotos» y «Restablecer» también las borran.
- **Una descarga solo se confirma cuando ya empezó.** Sin hoja de compartir, un archivo se descarga y el aviso dice «descarga iniciada»; si son varios (copia en partes), se muestran uno por uno con un botón cada uno, porque Safari solo permite siempre las descargas que inicia un toque tuyo. Nada de «listo» antes de tiempo.
- Pruebas: `tests/unit/routes.test.mjs` y `tests/browser/t32.py` (cierra y reabre la app sin conexión comparando horarios, y descarga de verdad los archivos para revisar su contenido).

## Qué hay de nuevo en la v47

Se completaron los datos del responsable (Franco Zefferino) y el correo de contacto en las páginas de Acerca, Términos y Privacidad.

## Qué hay de nuevo en la v46 (exportaciones y copias)

Corrige las incidencias 14, 15, 25, 26, 27 y 34.

- **La copia de seguridad usa las mismas reglas al guardar y al restaurar**: hasta 500 viajes y 40 MB reales (contando bytes, no letras: acentos y emojis pesan más). Si tus viajes no entran en un archivo, se guardan en **varias partes** («parte 1 de 2»…), y al restaurar podés elegir todas a la vez. Nunca se pide borrar viajes.
- **Se comprueba antes de entregar**: la app abre la copia como lo haría al restaurar y cuenta qué volvería. Si algo se perdería (visitas, tramos, entradas…), te lo dice y podés cancelar. Al restaurar, un informe con lo que no se pudo recuperar.
- **Elegir qué viajes guardar**, y si un viaje por sí solo no entra, se te dice cuál y se te ofrece PDF, texto o enlace.
- **«Listo» solo si se guardó**: si cerrás la hoja de compartir, la app dice «No se guardó nada»; si se descargó, te lo dice y dónde mirar.
- **PDF**: se escriben todas las letras que la fuente tiene (Œ, š, ž, Ÿ…), las flechas y símbolos pasan a `->`, `<-`… y los caracteres que no se pueden dibujar se cuentan y se te avisan (nada de «?» en silencio).
- **Enlace compartido**: lleva hora de fin, visitas «por fuera», traslados y alojamiento (solo si lo elegís). Antes de mostrarlo, la app lo abre como lo haría quien lo recibe: si faltaría algo (límite de tramos o visitas, demasiado largo), no te lo da y te ofrece PDF o texto. Los enlaces viejos siguen abriendo. Texto aclarado: se comparte la hora de tus entradas y tus traslados, nunca códigos, importes, notas ni archivos.

## Qué hay de nuevo en la v45 (sin conexión)

Corrige las incidencias 21, 22, 23 y 24.

- **El mapa viene dentro de la app** (MapLibre 5.24.2 en `vendor/`, guardado con el resto para usar sin internet). Si aun así el mapa no carga, la app arranca igual: Inicio, itinerario, presupuesto y entradas funcionan y el mapa muestra un aviso con el motivo. Si falta solo el fondo (sin conexión y nunca visto), los lugares y recorridos se ven igual y se reintenta al volver internet.
- **«Lista para usar sin internet» se comprueba de verdad** (desde la v56 el estado dice «La app abre sin internet»): hay un service worker activo que controla la app, es de la misma versión que el código que corre y tiene guardados todos los archivos esenciales (incluido MapLibre). Si falta algo, dice qué pasa («Incompleta», «Actualizando», «Preparando») y «Actualizar lo guardado» lo completa.
- **Un error del servidor no pisa lo guardado**: con HTTP 5xx, 408 o 429 se muestra lo guardado; un 404/401/403 se muestra tal cual (no se guarda ni borra nada). Nunca se guarda un error, y todo lo que se guarda va atado a `waitUntil`.
- **Cada app guarda lo suyo con su ruta en el nombre** (`et:/ruta/:…`): «Restablecer», `?nosw` y «Borrar mapa y fotos» solo tocan el registro y los cachés de esta app, no los de otra app del mismo dominio. Lo que dejaron las versiones anteriores (mapa, fotos, fichas ya vistos) se pasa al lugar nuevo y se retira lo viejo.
- **Actualización entera o nada**: la versión nueva se baja a su propio lugar, se revisa archivo por archivo (y que la página sea de esa versión) y recién entonces se marca como lista y reemplaza a la anterior. Si se corta, o el despliegue está a medias, sigue la anterior intacta. La página nueva no se mezcla con archivos viejos, y «Actualizar lo guardado» ya no dice «al día» si no lo está: informa si falló, si falta algo o si hay una versión nueva lista para recargar.
- Pruebas nuevas: `tests/unit/sw.test.mjs` (54, el service worker con cachés y red simulados) y `tests/browser/t30.py` (navegador real: 503, dos apps en el mismo dominio, instalación cortada, despliegue a medias, mapa que no carga); `t25.py` quedó al día.

## Qué hay de nuevo en la v44 (Modo Viaje)

Corrige las incidencias 11, 18/31 y 32.

- **La simulación tiene su propio estado.** Lo que marcás, saltás, terminás o recalculás en «Probar el Modo Viaje» queda dentro de la simulación; tu itinerario y tu progreso real no se tocan, y al terminar se descarta sin pisar nada de lo que hayas hecho de verdad en el medio (agregar visitas, cargar entradas, cambiar fechas). Dentro de la simulación no se pasan visitas a otro día (avisa). Una simulación que quedó abierta se cierra sola a las 12 h, y una de la v40/v41 vuelve al progreso real de antes. Duplicar o cambiar de viaje nunca lleva la simulación.
- **Zonas horarias.** La hora de cada reserva se mide en la zona de su ciudad: «Próxima reserva» y el Modo Viaje dicen lo mismo desde Uruguay, París o Londres (a las 10:00 en Montevideo, una reserva de las 15:00 en París está a 2 h, no a 5), y «hoy» es el día de la ciudad donde estás. Un traslado entre zonas es válido si llega después de salir de verdad (Madrid 19:00 → Lisboa 18:20 es un vuelo de 1 h 20).
- **La copia de seguridad conserva todo el Modo Viaje**: los horarios recalculados con su motivo («Cerrado») y la hora del recálculo. Lo que se descarta se cuenta. Hay una prueba de ida y vuelta que compara el viaje exportado con el restaurado.

## Qué hay de nuevo en la v43 (planificación)

Corrige las incidencias 12, 19 y 20 (la 08 quedó resuelta en la v42).

- **«Hasta las…» se guarda con el viaje** (por tramo y día, así no se pierde si cambiás fechas). Vale al recargar, recalcular, editar el día o pedir sugerencias, y vuelve a aparecer en el asistente. Si el recorrido lo pasa, el día avisa y ofrece «Quitar el límite»; una visita con entrada u hora fija puede pasarlo y se avisa como excepción. Va también en las copias de seguridad.
- **Las sugerencias de «Terminás temprano» arman el día completo** antes de proponer: respetan tu «Hasta las…», la hora límite por un traslado, los horarios de cierre y tu gasto máximo por día. Lo que pasa algún límite se muestra aparte, dice la consecuencia y solo se agrega con «Agregar igual» si lo confirmás.
- **Finalizar un día no mueve visitas con entrada**: solo se pasan a otro día las que no tienen entrada de ese día (las demás avisan que hay que gestionar la reserva). Las visitas con hora fija sin entrada conservan su hora y lo de «solo por fuera».

## Qué hay de nuevo en la v42 (presupuesto)

Corrige las incidencias 03, 04, 05/30, 06, 07, 08, 09 y 10 de las auditorías.

- **Gratis no es lo mismo que «no se sabe».** Una entrada con 0 es gratis; una sin importe queda como «no se sabe» (se estima con el precio de referencia). Las entradas viejas que tenían 0 pasan a «no se sabe», no a gratis.
- **Visitas «solo por fuera»** no suman entrada ni piden comprarla.
- **Cada gasto conserva su día** aunque cambies los tramos del viaje; si su día desaparece queda «fuera del itinerario» (no se pierde ni se reasigna).
- **Hasta 5.000 gastos nuevos** (el límite solo frena agregar; no recorta lo que ya está guardado).
- **Lo pagado conserva su cotización** del día del pago; lo viejo se muestra como «equivalente de hoy» con una nota.
- **El tope diario del armado usa lo que pagaste de verdad** en cada entrada (sin tope, el armado da lo mismo que antes).
- **Importes exactos** con centavos en el presupuesto, y «≈» en la tarjeta resumen.
- **«Siguiente paso»** cuenta las entradas que faltan por visita y por fecha.

## Qué hay de nuevo en la v41

Bloque de almacenamiento (segunda auditoría: incidencias 02, 28, 29 y 33; también «eliminar el único viaje»):

- **Guardado en tres tiempos.** Cada operación de Mis viajes (abrir, crear, importar, duplicar, renombrar, eliminar) primero agrega copias seguras, después confirma con **una sola escritura chica** (el registro de viajes) y recién entonces limpia. Si se corta en cualquier punto —por falta de lugar o porque se cierra la app—, el viaje que querías conservar sigue guardado y nunca hace falta una escritura nueva para recuperarlo.
- **Recuperación al abrir.** Si algo quedó a medias, al iniciar se decide con el registro y con la copia más reciente de cada viaje (llevan la hora). Si se pierde o corrompe el registro, se vuelven a listar los viajes guardados. Nunca se descarta un viaje guardado.
- **Eliminar el viaje abierto o el único viaje** ya no puede dejarte sin el viaje si falla el guardado: o se borra todo o no se borra nada, y la app dice lo que realmente pasó.
- **Ningún «guardado» falso.** Gastos, entradas, archivos, lugares propios, importes, presupuesto y compra simulada se guardan como una operación: si no se pudo, el cambio se deshace, el formulario sigue abierto con lo que escribiste y el aviso lo dice. Los cambios que no se pueden deshacer (ej. el itinerario) quedan marcados con un cartel «Hay cambios sin guardar» hasta que se pueda guardar; los avisos de «listo» no aparecen si lo último no se guardó. El tope de 5000 gastos avisa antes de llegar y los gastos que ya existen o vienen de una copia nunca se recortan.
- **Limpieza de archivos.** Un adjunto solo se borra si ninguna entrada de ningún viaje guardado (ni de memoria) lo usa; si algún viaje no se puede leer o hay cambios sin guardar, no se borra nada. Los archivos recién subidos no se tocan.
- **Pruebas:** `tests/unit/storage2.test.mjs` corta el almacenamiento en cada escritura (desde ahí en adelante, y solo en esa), cierra y reabre la app y comprueba que no se pierde ningún viaje y que lo informado coincide con lo guardado (405 comprobaciones). `tests/browser/t27.py` hace lo mismo en el navegador con IndexedDB y recarga completa.

## Qué hay de nuevo en la v40

Revisión de datos y privacidad (incidencias 01, 02, 05, 13–18 de la auditoría de la v39):

- **Guardado seguro.** Si el teléfono no tiene lugar para guardar, la app lo dice (nunca finge que quedó guardado) y deshace el cambio entero: abrir, crear, importar, duplicar, renombrar o borrar un viaje se revierte sin perder nada. El presupuesto admite hasta 5000 gastos (antes se cortaba en 300 sin avisar).
- **Adjuntos.** Quitar un archivo de una entrada ya no lo borra si otra entrada (o la copia de un viaje) lo sigue usando; solo se borra el que nadie usa, y nunca uno recién subido ni si algún viaje no se puede leer.
- **Enlace para compartir.** Solo viaja lo que está en el itinerario: los lugares que agregaste vos solo si los usás (nombre y ubicación, nunca nota ni precio), nada «fuera de las fechas», ni alojamiento salvo que lo marques. Aparece un aviso antes de compartir si hay lugares propios.
- **Copia de seguridad fiel.** Se restaura todo: horarios («después de las»), visitas automáticas, visitas fuera de las fechas y el progreso del Modo Viaje. Ya no se recorta en silencio (hasta 500 viajes y 40 MB); lo que no se pueda leer se cuenta y se avisa al terminar. En una instalación nueva se abre el primer viaje restaurado, y el viaje de ejemplo no cuenta como viaje real en Mis viajes ni en la copia.
- **Simulación.** El Modo Viaje de prueba ya no modifica tu viaje: al terminar, las visitas y el progreso vuelven a como estaban.

**Pruebas en el repo** (`tests/`): ver `tests/README.md`.

## Qué hay de nuevo en la v39

**Sin conexión.** La app se guarda en el dispositivo (service worker `public/sw.js`, con `manifest.webmanifest` para instalarla en la pantalla de inicio):

- Abre aunque no haya internet: la página se pide primero a internet (así llegan las versiones nuevas) y, si no hay o tarda más de 4 s, se usa lo guardado. Tus viajes, entradas, presupuesto y Modo Viaje no dependen de internet.
- **Mapa y fotos: solo lo que ya viste.** No se descargan mapas enteros (la política de OpenStreetMap lo prohíbe y OpenFreeMap no lo prevé). Hay un tope de pedacitos (1200) y de fotos (300); se sueltan los más viejos y nunca el estilo del mapa.
- Cartel «Sin conexión · tu viaje sigue acá» al perder la señal; Perfil → Sin conexión muestra el estado, permite actualizar, borrar mapa y fotos guardados o restablecer todo.
- Escape: abrir la app con `?nosw` borra lo guardado y la instala de nuevo desde cero.
- Cada versión cambia el nombre de la caché (`et-shell-<versión>`); la anterior se borra sola. La lista de archivos la genera `scripts/build-docs.mjs`.

**Compartir.** Botón en *Mi viaje* → hoja con tres formas:

- **Texto** para pegar en un chat (copiar o enviar).
- **PDF** paginado según el espacio disponible (un día puede ocupar más de una hoja y una hoja puede traer varios días), armado en el propio dispositivo (`src/lib/pdf.js`, sin librerías). Usa la letra Helvetica estándar: no dibuja alfabetos como el griego, el cirílico ni el chino, ni emojis; esos caracteres salen como «?» y la app avisa cuáles fueron. Flechas y símbolos comunes se escriben como `->`, `<-`, `<=`…
- **Enlace de solo lectura**: el itinerario viaja dentro de la dirección (`#viaje=…`, comprimido; el navegador no lo manda a ningún servidor). Quien lo abre ve el itinerario y puede **guardarlo en sus viajes**.
- Nunca se incluyen entradas, códigos, titulares, notas, presupuesto ni referencias de traslados; el alojamiento queda afuera salvo que lo marques. Todo lo que llega por un enlace se **valida y limpia** antes de mostrarse o guardarse (`cleanTripCore` en `src/lib/share.js`) y tiene límites de tamaño.

**Copia de seguridad.** Perfil → Copia de seguridad: guarda todos tus viajes en un archivo (`.json`) y los restaura **sumándolos** (nunca pisa lo que ya tenés). Las entradas van con sus datos pero sin los archivos adjuntos.

**Perfil → Aplicación**: Idioma (próximamente), Sin conexión, Copia de seguridad, Notificaciones (próximamente) y Cuenta (próximamente).

Pruebas: `t24` (compartir, copia, perfil, cartel; 301 comprobaciones), `t25` (service worker real: instalación, apagar el servidor y reabrir, topes, versión nueva, `?nosw`; 49 comprobaciones) y las anteriores sin cambios.

## Qué hay de nuevo en la v38

**Presupuesto.** En *Mi viaje* y en *Inicio* hay una tarjeta de Presupuesto; al tocarla se abre el detalle:

- **Siempre separado en tres estados**: *estimado* (lo que calculás gastar), *reservado* y *pagado*. Total del viaje, **por categoría** (alojamiento, entradas, transporte, gastronomía, otros) y **por día**, con el detalle de cada gasto.
- Se arma solo con lo que ya cargaste: las **entradas** (con importe → pagado; sin importe → reservado, con el precio del lugar si se conoce), las **visitas del itinerario con precio** que todavía no tienen entrada (precio por persona × personas que viajan → estimado) y los **traslados con costo** (campo nuevo, opcional, en el formulario del traslado). Lo demás (hotel, comidas, taxis…) lo sumás con **Agregar gasto**.
- **Presupuesto disponible** y **personas que viajan**: la tarjeta dice cuánto te queda o por cuánto te pasás.
- **Moneda**: todo se ve en **dólares o euros** (Perfil → Moneda, o el selector dentro del presupuesto). La cotización se pide gratis a Frankfurter (sin clave), se guarda en el dispositivo y se renueva pasadas 12 horas; sin conexión se usa la última guardada (o una aproximada, avisando).
- En el **pago** (simulado) se ve el equivalente en la moneda elegida y el cartel *«El precio es un estimado; la cotización puede variar según tu banco.»*
- Corrección: el selector de moneda de las entradas incluye la **corona checa** (Praga).

**Armado automático — extras** (todos opcionales; sin tocarlos el armado da exactamente lo mismo que antes):

- **Hasta las…** por día (además de «Desde las…»): el día termina a esa hora (mínimo 1 h 30 min después del inicio).
- **Priorizar lo gratuito**: entre lugares parecidos elige primero los que no cuestan (prioridad suave, como los favoritos; lo imprescindible y tus entradas quedan igual).
- **Gasto máximo por día en entradas**: para todas las personas, en la moneda elegida. Lo que elige el armado no lo pasa; lo imprescindible y lo que ya tenés con entrada no se tocan (si por eso un día lo pasa, te lo avisa). No cuenta comidas ni traslados.

## Qué hay de nuevo en la v37

**Favoritos, filtros y fichas.** Explorar ahora ayuda a decidir más rápido:

- **Favoritos** (corazón en cada lugar y en su ficha): el armado automático los **prefiere** (prioridad suave: les «regala» hasta 2 km de recorrido extra y los sube de puesto en su categoría). Un *imprescindible* sigue mandando; sin favoritos, el armado da exactamente lo mismo que antes (comprobado en 16 escenarios).
- **Filtros** sobre la lista, el mapa y «Cerca de mí»: *Favoritos · Gratis · Imprescindibles · Accesibles · Hasta 1 h · 1 a 2 h · Más de 2 h*. Se combinan entre sí y con el buscador; «Quitar filtros» los limpia. Si una ciudad todavía no tiene datos de imprescindibles o accesibilidad, el filtro avisa en vez de mostrar una lista vacía.
- **Ficha del lugar**: web oficial, si conviene reservar, accesibilidad y «Cómo llegar», siempre con **fuente y fecha de revisión**. Solo se muestra lo que una fuente oficial dice; si no hay dato, se ofrece buscar el sitio oficial. Cargada París (13 lugares); el resto, ciudad por ciudad.
- **Notas propias** en cada lugar (se guardan solas, en tu dispositivo).
- **Agregar un lugar propio** (nombre, tipo, ubicación marcada en el mapa o con «Usar mi ubicación», tiempo de visita, costo y nota). Se ve siempre en la lista y el mapa, nace como favorito y el armado lo trata como siempre abierto. Se edita y se elimina (si tiene entradas, primero se eliminan las entradas).
- Un viaje nuevo copia tus favoritos y notas; los lugares propios quedan en el viaje donde los creaste.
- La política de privacidad aclara el uso de «Usar mi ubicación» al agregar un lugar y el enlace de búsqueda.

## Qué hay de nuevo en la v36

**Entradas con tus archivos.** Cada entrada ahora puede llevar su PDF, su foto o la captura del QR que te mandó la plataforma:

- **Adjuntar** (PDF o imágenes, hasta 15 MB cada una) al registrar la entrada o después, desde su vista. Se guardan **solo en tu dispositivo** (IndexedDB), así que los tenés también sin conexión. Las fotos se ven en miniatura y se agrandan a pantalla completa para mostrarlas en la puerta; los PDF se abren en el visor del teléfono. Al quitar una entrada o un viaje se borran sus archivos.
- **Utilizada / pendiente**: marcás la entrada cuando ya la usaste y la lista se filtra por *Todas · Pendientes · Utilizadas* (con contadores).
- **Importe pagado** (opcional, en €, £ o US$) y un resumen por moneda arriba de la lista: «Pagado en entradas: € 64,00 · US$ 20,00». Es la base del Presupuesto (v38).
- **Agregar al calendario**: genera un archivo `.ics` (con la hora de la ciudad, el lugar, el mapa y un aviso 60 minutos antes) para una entrada o para todas las pendientes. En iPhone se abre la hoja «Agregar al calendario».
- Arreglo: en el celular, la vista de la entrada quedaba 30 px más angosta por la «X» flotante.

## Qué hay de nuevo en la v35

- **Tu ubicación en el mapa:** botón de mira junto a los de zoom. La primera vez Safari pide permiso; el punto azul te sigue mientras la app está abierta. Si negás el permiso, un cartel explica cómo activarlo. La ubicación **no se guarda ni se envía a ningún servidor**: se usa en el teléfono.
- **Cerca de mí** (Explorar → Lugares): ordena los lugares del más cercano al más lejano, con la distancia y los minutos a pie *en línea recta* (aprox.). Si estás a más de 50 km de la ciudad (por ejemplo, probando desde tu casa) avisa y ofrece **probar desde el centro de la ciudad**.
- **Próxima reserva** (Inicio, debajo del Resumen): la entrada o el traslado más cercano, con «hoy, en 3 h», «mañana» o «faltan N días». Al tocarla abre la entrada o las ciudades y traslados.
- **Modo Viaje** (se abre desde la tarjeta «Hoy» en Inicio y Mi viaje cuando hoy es un día del viaje): progreso «X de Y», «En hora» o «N min atrasado», próxima parada con la hora prevista y la distancia a vos, **Ir a la próxima** (abre Apple Maps o Google Maps a pie), **Ya lo visité**, **Saltar**, **Deshacer**, y **Finalizar el día** con un resumen.
- **Recalcular lo que falta** (⚙️ toca el motor, aprobado para esta función): arma de nuevo el resto del día desde la hora de ahora y desde donde estás (GPS) o desde tu última visita, respetando las entradas con horario. Se hace solo si marcás una visita fuera de orden. Lo que **no entra** hoy (cerrado, ya pasó su horario, cierra antes de llegar, terminaría muy tarde) se avisa y se ofrece **pasarlo a otro día** de la misma ciudad.
- **Simular el Modo Viaje:** en Mi viaje, «Probar el Modo Viaje: simular que hoy es el Día 1» (hora ajustable, +30 min / +1 h). La tarjeta violeta recuerda que hay una simulación activa y se termina con «Terminar simulación».
- La política de privacidad ahora explica la ubicación y el uso de Google Maps / Apple Maps.
- Arreglos: si el GPS da un error pasajero (señal débil), se sigue escuchando en vez de cortarse.

## Qué hay de nuevo en la v34

- **Traslados entre ciudades** (⚙️ toca el motor, aprobado para esta función). En «Ciudades, fechas y alojamiento» aparece entre cada ciudad y la siguiente una tarjeta **Traslado A → B**: tipo (tren, avión, autobús, auto, barco, otro), hora de salida, día y hora de llegada (también trenes nocturnos), referencia y nota. Se guardan por viaje (`S.transfers`, lib/transfers.js).
- **El armado automático los respeta:** no arma nada desde un rato antes de la salida (el último día en la ciudad que dejás) ni hasta un rato después de la llegada (el primer día en la nueva). Desde la v58.64 ese margen depende del medio del traslado (`bufOf`, lib/transfers.js): avión 3 h antes y 2 h después · barco 2 h y 1 h · tren y autobús 1 h y 1 h · auto 30 min y 30 min · otro 3 h y 2 h (hasta la v58.63 eran 3 h y 2 h para todos). Si lo que queda de día es poco (menos de 75 min), ese día no se arma y queda para el viaje. El día de cambio con traslado cargado ya no reparte «la mitad» a cada ciudad: lo reparten las horas. Desde la v58.65, el repaso final del asistente (`repairDays`, lib/dayfit.js) mira además el día de salida entero, con la vuelta al alojamiento: si terminaría después de ese límite, pasa una visita a otro día, la cambia por otra parecida o saca una opcional, y lo dice en «Itinerario listo» (la búsqueda sola miraba que cada lugar quepa por separado; medido en la v58.64, 7 de 117 días de salida se pasaban, hasta 18 min). Lo mismo con la «Hora máxima» elegida en el asistente. Una entrada, una hora fijada o algo que ya tenías no se tocan; un imprescindible se puede pasar de día, pero nunca se saca ni se cambia; el día nunca queda sin visitas; y si ni así se llega, no se toca nada y el día lo avisa (todo o nada).
- **Con dos o más ciudades y sin traslado cargado**, al tocar «Generar itinerario» aparece una ventana para completarlo con **Guardar y seguir**, **Omitir traslado** o Cancelar. Si se omite, no se arman esos días (el último de la primera ciudad y el primero de la segunda; en un día de cambio, ese día) y se ven sin marcar en el asistente con el aviso «Traslado omitido».
- **Horarios fijos:** no se puede fijar una visita ni registrar una entrada dentro del traslado (aviso «Cae dentro de tu traslado»); los márgenes de antes y de después sí se pueden usar.
- **Mi viaje:** el día de salida y el de llegada muestran el traslado, la hora límite o de inicio, y avisan si el recorrido termina después de la hora límite. En el asistente cada día con traslado dice hasta cuándo o desde cuándo se arma.
- Antes: «Los traslados entre ciudades no están incluidos en el cálculo actual» (ya no).

## Qué hay de nuevo en la v33

- **Páginas públicas:** «Acerca de Belanco», «Términos de uso» y «Política de privacidad» (en `docs/legal/`, fuente en `public/legal/`). Se ven en el celular y en la computadora, y tienen «← Volver a la app». Están pensadas para poder anotarse en los programas de afiliados.
- **Perfil → Acerca de:** tres filas que abren esas páginas, y la versión de la app al pie.
- **Datos a completar una sola vez:** nombre del responsable y correo de contacto se escriben en `public/legal/datos.js`; mientras estén vacíos, las páginas los muestran marcados en amarillo como «[completar: …]».
- Las páginas dicen la verdad de hoy: el viaje se guarda en el dispositivo, no hay cuentas ni analítica, y se listan los servicios externos que consulta la app (GitHub Pages, unpkg, OpenFreeMap, Supabase y OpenRouteService, routing.openstreetmap.de, MapTiler, Nominatim, Wikipedia/Commons, Frankfurter). Si se suma un servicio nuevo, hay que sumarlo a la tabla de `privacidad.html`.

## Qué hay de nuevo en la v32.1

- **La app se puede usar sin tener un viaje armado.** Ya no aparece la bienvenida bloqueada al entrar: se abre directo Inicio, y podés mirar el Mapa, explorar las ciudades (desde el botón de la ciudad, arriba), cambiar tus preferencias y recorrer todas las secciones.
- **Inicio sin viaje:** el recuadro de arriba dice **«Planificá tu próximo viaje»** y todo él es un botón que lleva a la bienvenida (elegir ciudad, fechas y preferencias). Adentro sigue el botón **Planificación inteligente**: pide primero destino y fechas y, al terminar, abre el asistente. «Siguiente paso» y «Ciudades, fechas y alojamiento» llevan al mismo lugar.
- **Se puede volver atrás en cada paso:** la bienvenida, el calendario, la lista de ciudades y las preferencias de la primera vez ya no están bloqueadas. Tienen X, «Ahora no, quiero mirar la app», «Cancelar» y «← Volver». Si cancelás, no se crea nada.
- Sin viaje, Mi viaje, Entradas y Mis viajes (Perfil) muestran un cartel con el botón «Planificar mi viaje», y reservar entradas, marcar un lugar en un día o crear un paseo a pie avisan que primero hay que armar el viaje.
- Al eliminar el único viaje se vuelve a Inicio sin viaje, sin ventanas.

## Qué hay de nuevo en la v32

- **Mis viajes** (Perfil): ahora podés tener varios viajes guardados. Cada uno aparece con su foto, nombre, mes, cantidad de días y estado (En preparación, Próximo viaje, Viaje en curso o Viaje finalizado), y el que tenés abierto lleva la marca «Abierto».
- Tocá un viaje para **abrirlo**, **cambiarle el nombre**, **duplicarlo** o **eliminarlo** (siempre con confirmación). «Crear nuevo viaje» ya no borra el anterior: queda guardado en la lista. El viaje que ya tenías pasa solo a ser el primero, sin perder nada.
- «Borrar mi viaje y empezar de cero» ahora es **«Eliminar este viaje»**, y pide confirmación. Si era el único, la app arranca de cero; si hay más, se abre otro.
- Cada viaje conserva sus propios lugares, alojamientos, entradas y preferencias; un viaje nuevo arranca con el mismo estilo de viaje que el anterior.
- Por dentro: el viaje abierto se guarda como siempre y los demás se guardan aparte (`viajes-trips-v1`), listos para sumar cuentas más adelante. Todo sigue en este dispositivo.

## Qué hay de nuevo en la v31.2

- Paseos corregidos según la revisión del 10/12: **Soho** (Londres), **Paseo del Arte** (Madrid), **Montjuïc** (Barcelona) y **Barrio de los museos** (Múnich) tenían tramos que volvían sobre sus pasos.
- Las 13 caminatas que la app corregía sola (salteando un punto) ahora vienen corregidas en los datos: se ven igual, pero no hace falta pedirle rutas extra al servicio la primera vez.
- La revisión se puede hacer solo para algunas ciudades: `?revisar=londres,madrid`.

## Qué hay de nuevo en la v31.1

- **Revisión de caminatas** (abrir la app con `?revisar`): ahora pide las rutas de a una. Si el servicio gratuito de rutas se ocupa, espera y reintenta de verdad, con una cuenta regresiva y un botón «Reintentar ahora». Antes pedía todas juntas, el servicio las rechazaba y las de otras ciudades nunca se volvían a pedir. Los paseos con ⚠️ dicen cerca de qué puntos repiten, y «Copiar resultados» copia la lista en texto para pegarla en el chat.

## Qué hay de nuevo en la v31

- **Ciudades, fechas y alojamiento** ahora es una pantalla propia. Se abre desde Inicio, tiene una flecha para volver y una tarjeta por ciudad con sus fechas y su hotel. Podés cargar el alojamiento de cada ciudad sin cambiar de ciudad en el mapa; «Señalar en mapa» te lleva a la ciudad correcta y después vuelve a esta pantalla. Ahí también están «Agregar otra ciudad», el aviso «Un viaje, varios destinos» y el de visitas que quedaron fuera de las fechas.
- **Mi viaje** arranca directo en «Tu itinerario» (ciudades, días y tarjetas de cada día), sin las tarjetas de ciudades y alojamiento.
- **Inicio**: las tres columnas del «Resumen del viaje» se tocan. Días lleva a Ciudades, fechas y alojamiento; lugares lleva a Mi viaje; hotel lleva directo a buscar el alojamiento de la primera ciudad que lo necesita. El «Siguiente paso» de alojamiento hace lo mismo.
- Arreglo: el ícono de la cama en la tarjeta del hotel se veía como un cuadrado oscuro.

## Qué hay de nuevo en la v30

Ajustes de Inicio, Perfil y Mapa para que queden como la propuesta (el motor que arma los recorridos no cambió).

- **Inicio**: foto de la ciudad más liviana (degradado blanco desde la izquierda y texto oscuro), cuatro tarjetas horizontales (**Mapa, Entradas, Mi viaje, Preferencias**) con una línea de explicación, la tarjeta **Ciudades y fechas**, el **Resumen del viaje** en tres columnas (días, lugares y alojamiento) y, al final, una franja compacta con el **Siguiente paso** y un botón redondo para hacerlo.
- **Perfil**: cada preferencia en una sola línea con su valor (Capacidad para caminar, Ritmo de viaje, Preferencias de movilidad: Ahorro, Balanceado o Comodidad), tus intereses con sus etiquetas, un mensaje de bienvenida arriba y **Planificación inteligente** como fila violeta. Íconos nuevos para capacidad, ritmo y movilidad.
- **Mapa**: vuelven los botones **+ / −** de zoom en el celular, **Explorar** tiene ícono de brújula y **Todos los días** tiene ícono de calendario.
- Quedó igual, a propósito: la lista de Explorar no tiene botón «Ocultar lista» y el encabezado del mapa sigue con el logo a la izquierda y la ciudad a la derecha.

## Qué hay de nuevo en la v29

Primera entrega de la nueva estructura (el motor que arma los recorridos no cambió).

- **Barra inferior fija** con cinco secciones: **Inicio, Mapa, Mi viaje, Entradas y Perfil**. En la computadora son las mismas cinco pestañas arriba del panel, con el mapa siempre a la derecha.
- **Inicio** es lo primero que se ve: foto real de la ciudad (de Wikimedia Commons, con degradado si no hay internet), «Tu viaje a …» con fechas, días y lugares, el botón violeta **Planificación inteligente**, una tarjeta de **Siguiente paso** (crear itinerario, cargar alojamiento, comprar entradas o ver el Día 1), accesos rápidos y el resumen del viaje.
- **Mapa** a pantalla completa con tres botones abajo: **Explorar** (la lista sube sobre el mapa), **Tus entradas** y **Planificar**. Los **Paseos a pie** ya no tienen pestaña: son una sección dentro de Explorar (*Lugares | Paseos a pie*).
- **Perfil** («Tu perfil de viaje»): tus preferencias en filas que se tocan para cambiarlas (capacidad para caminar, ritmo, movilidad e intereses) y la tarjeta de Planificación inteligente. Las preferencias distintas por ciudad quedan como enlace al final.
- Cada día de **Mi viaje** tiene el botón **Ver en el mapa**. En el celular, tocar una parada o «Señalar en mapa» lleva al mapa y, al terminar, vuelve a donde estabas.
- El botón violeta del encabezado de la v28 se movió a Inicio, Mapa (Planificar) y Perfil. El logo de Easy Tripsy está en todas las pantallas.
- Mapa más claro: sin los escudos de las rutas (N 104, A 1…) y con colores más suaves.

## Qué hay de nuevo en la v28

- Botón violeta **«Planificación inteligente»** en el encabezado, entre la ciudad y el menú ☰. Abre una vista con «Tu viaje, a tu medida» (crear el itinerario automático), **Ciudades y fechas** y **Tu estilo de viaje**. Tocalo de nuevo (o «Volver») para volver a donde estabas.
- **Mi viaje** ya no tiene la tarjeta de planificación ni «Tu estilo de viaje»: queda con ciudades y fechas, alojamiento e itinerario. Al empezar un viaje nuevo (sin lugares) la app abre directo la vista de planificación.

## Qué hay de nuevo en la v27

Revisión de textos y pantallas (el motor que arma los recorridos no cambió: solo cambian las palabras y el diseño de algunas tarjetas).

- **«Paseo a pie»** reemplaza a «caminata» en toda la app (pestaña, filtros, botones, avisos y nombres).
- **Visita interior / exterior** (antes «Entrar» / «Solo por fuera»), **Fijar horario / Modificar horario**, **Horario recomendado**, **Inicio del recorrido** y **Agregar una pausa** (con ícono de taza; antes «Cortar día»).
- Cada parada ahora dice «Llegada · Duración · Salida» y el día abre con una **tarjeta de estadísticas**: a pie, transporte y fin previsto.
- **Tu estilo de viaje**: intereses con tres niveles (*No me interesa / Medio / Alto*), «Capacidad para caminar» con barra y nivel (Muy baja a Muy alta), «Preferencias de movilidad» (*Priorizar el ahorro / Balanceado / Priorizar la comodidad*) y «Ritmo de viaje» (*Relajado / Equilibrado / Intenso*) en tarjetas. «Comida» pasa a **Gastronomía** y «Tiendas» a **Compras**.
- **Asistente**: «Días a planificar», «Respetar límites diarios», «Incluir compras», «Visitas imprescindibles», botón **Generar itinerario** y mensajes de espera más neutros.
- **Entradas**: pantalla vacía con «Registrar entrada», «Titular de la reserva», «Correo electrónico», «Seleccionar» y «Continuar».
- Tres **tarjetas explicativas**: «¿Cómo optimizamos tu recorrido?», «Diseñá tu propio paseo a pie» y «Un viaje, varios destinos».
- «Planificación inteligente» en lugar de «IA» en la tarjeta de Mi viaje.

## Qué hay de nuevo en la v26

- **Fotos en Mi viaje**: cada parada lleva una miniatura a la izquierda, con el número del día encima, y en «Todos» cada día es una tarjeta con la foto de su lugar principal, el recorrido, los km y la hora de fin.
- **Caminatas**: no llevan foto sino una silueta quieta de una persona caminando. Los lugares sin foto muestran el ícono de su categoría.
- Las fotos salen de Wikimedia Commons, en tamaño chico (una sola consulta por tanda de lugares) y quedan guardadas en el teléfono para no volver a pedirlas.
- Arriba de la lista dice «Tu itinerario» y cuántos lugares tiene el viaje.

## Qué hay de nuevo en la v25

- **Encabezado más limpio**: sale el botón «Automático» que estaba al lado de la ciudad y la rueda de ajustes pasa a ser el ícono de **tres rayas** (menú).
- **«Crear mi itinerario»**: la tarjeta de Mi viaje ahora dice «Tu viaje, a tu medida.» con el botón violeta «Crear mi itinerario». El mismo nombre se usa en el asistente y en los avisos.
- **«Señalar en mapa»** reemplaza a «o marcalo con un click en el mapa» en Alojamiento.
- **Comprar entrada / Ver entrada**: si todavía no compraste la entrada del lugar, el botón dice «Comprar entrada» y abre las ofertas (Civitatis y demás); si ya la compraste, dice «Ver entrada» y abre tu entrada, igual que en la pestaña Entradas. Vale tanto en el recorrido del día como en la ficha del lugar.
- **«Descubrí la ciudad a pie»**: nueva tarjeta en Caminatas, en lugar del aviso de que no se arman solas.
- Se quitó el texto «Pasá el cursor por un lugar…» de Explorar.
- Dos avisos mostraban código de íconos en vez de texto; ya están corregidos.

## Qué hay de nuevo en la v24

Rediseño visual (sin cambiar cómo funciona nada):

- **Paleta unificada**: fondo `#F6F8FA`, tarjetas blancas, texto `#142D38`, secundario `#64748B`. Todas las acciones principales pasan a **verde azulado `#0F766E`** (antes había botones negros, azules, violetas y degradé rosa). El **violeta `#7357E8` queda reservado para la planificación inteligente** (el armado automático, que por ahora es un algoritmo de optimización y no un modelo de IA generativa). Los colores de los días no cambian, porque el mapa los necesita; el color de los museos pasó de violeta a azul marino para no confundirse con el de la planificación inteligente.
- **Tipografía Plus Jakarta Sans** en toda la app (incluida en la carpeta `fonts`, no se pide a internet) y negritas más suaves: títulos 24 px, secundarios 17–19 px, texto 15 px, información adicional 13 px.
- **Sin emojis**: todo pasó a íconos [Lucide](https://lucide.dev) (licencia ISC), dibujados en línea. Los íconos de las categorías, las advertencias, los diálogos, las flechas y el marcador de «Cortar día» también.
- **Tarjetas** con bordes casi invisibles, esquinas de 16 a 20 px y sombras muy suaves; los elementos flotantes del mapa (filtros, selector de días, «Ver mapa») llevan una sombra algo más marcada.
- Las pestañas ahora son un control segmentado, y «Cortar día» pasó de violeta a verde azulado.

## Qué hay de nuevo en la v23

- **Las caminatas ya no se arman solas**: el armado automático y «imprescindibles» ya no las incluyen (se superponían con los lugares y los demás días). Las sumás vos con un click desde la pestaña **Caminatas**: abrís una y tocás el día.
- **Lo pegado va seguido**: los lugares que están a menos de 250 m uno del otro (o una caminata y el lugar donde empieza o termina) se visitan uno a continuación del otro, sin meter algo lejano en el medio. En una caminata con paradas, el lugar donde arranca va justo antes de ella y el que queda donde termina, justo después.
- **✂️ Cortar día**: en cada día, «Cortar día» te deja elegir, por ejemplo, de 8 a 12, una pausa, y de 16 a 20. Los lugares se acomodan en dos tandas (lo que no entra antes de la pausa pasa a después), la lista muestra la pausa y en el mapa el día se ve en dos trayectos del mismo color, con una tijera en el medio. «Quitar corte» lo deja como antes.

## Qué hay de nuevo en la v22

- **Días libres**: si lo que te gusta entra en menos días que los que elegiste (Praga en 15 días, por ejemplo), el armado llena los primeros días a un ritmo normal y deja el resto como **días libres**, en vez de repartir una cosa por día. Si a propósito querés algo más suelto, lo armás a mano.
- **Motor más a fondo**: el armado automático ahora piensa entre 4 y 9 segundos (según los días) y prueba muchísimas más combinaciones, con una pantalla «Armando recorrido…» con una persona caminando y una barra de avance (se puede cortar con «Mostrar lo mejor hasta ahora»).
- **Recorridos que se pisan menos**: además del reparto parejo y cercano, el motor mide cuánto camino de un día pasa pegado al de otro y lo evita. En 60 viajes de prueba, los casos con días que se pisan bajaron de 15 a 4.
- **Pantalla de inicio**: al abrir la app ya no se ve la pantalla blanca; aparece el logo en el centro con una barra de carga (como TikTok o Instagram).
- Lo que recién abre a la tarde-noche (Fuente Mágica de Montjuïc a las 20:00, por ejemplo) ya no entra solo en el armado automático: antes alargaba el día con una espera. Lo podés sumar a mano o marcarlo como imprescindible.

## Qué hay de nuevo en la v21

- **«Límites estrictos»** (en «¿Qué te gustaría hacer?»): apagado de entrada. Apagado, tus máximos por día son una guía: el armado puede sumar hasta 2 más por tipo si tu máximo es 3 o más (hasta 1 más si es 1 o 2) para juntar lugares cercanos y caminar menos. Si un tipo está en 0, sigue en 0; el total del viaje no cambia y el tiempo del día sigue mandando. Prendido, nunca pasa tus máximos. La elección queda guardada.
- **Sin pregunta de por medio**: ya no aparece «¿Junto lugares que están cerca?». Con los límites apagados, al terminar un aviso dice qué días se pasaron y por cuánto («Por cercanía, Día 2 tiene 5 monumentos (tu máximo es 4)»).
- Armar tarda la mitad: antes se calculaban dos armados (estricto y flexible) para comparar.

## Qué hay de nuevo en la v20

- **El día con más cosas va primero**: el automático ahora ordena los días por cansancio. El primer día es el de más energía, así que le toca el más lleno, y el más corto queda para el medio o el final. Respeta las entradas con fecha, lo que armaste vos y los días de cierre de cada lugar.
- **Aviso cuando un día termina temprano**: después de armar, si un día queda libre antes de las 14 h (13 h con ritmo tranquilo, 15 h con intenso) aparece «El Día N termina temprano» con lo más cercano que podés sumar y la pregunta «¿Querés agregar alguna otra actividad?». Si decís que sí, «¿Qué querés agregar?» con filtros (todo, monumentos, museos, caminatas, parques, tiendas, comer) y un botón para sumar cada lugar; muestra a qué hora pasás a terminar. En cada día corto también queda un aviso «Agregar algo más».
- **Menos días que se pisan**: antes el armado probaba solo 7 repartos y se quedaba con el mejor de esos. Ahora prueba muchos más (hasta 80, mientras sigan saliendo mejores y con un tope de tiempo) y además prefiere juntar en el mismo día los lugares pegados, en vez de separarlos y volver a la misma zona otro día.

## Qué hay de nuevo en la v19

- **Caminatas que vuelven sobre sus pasos, corregidas solas (todas las ciudades)**: si un punto del trazado de una caminata quedó adentro de una manzana, la ruta a pie entraba a una calle de adentro y repetía camino. Ahora la app mide cuánto del recorrido pasa otra vez por donde ya pasó y, si es mucho, prueba sin el punto que lo provoca. Solo acepta la corrección si la ruta sigue pasando cerca de todos los puntos de la caminata (una que va y vuelve a propósito, como a un mirador, no se toca). Lo que funcionó queda guardado en el teléfono.
- **Revisión de caminatas**: abriendo la app con `?revisar` (por ejemplo `https://belanco.app/?revisar`) se revisan todas las caminatas de todas las ciudades con el servicio de rutas real: cuáles están bien, cuáles se corrigieron solas y cuáles hay que revisar.

## Qué hay de nuevo en la v18

- **La hora en el popup**: cada lugar sin hora fija muestra a qué hora te toca según el recorrido («🕒 11:30 a 12:45 · según tu recorrido»), con «Fijar otra hora». En una caminata con paradas, de cuando empieza a cuando termina.
- **Venecia, caminata de Dorsoduro**: la vuelta por las Zattere ahora va pegada al agua. Los puntos del trazado estaban unos metros adentro y la ruta a pie volvía por las calles del centro, repitiendo el camino de la ida. También se corrigió dónde está la Fondamenta delle Zattere.

## Qué hay de nuevo en la v17

- **Tiendas solo si las pedís**: el armado automático ya no pone compras. Hay un botón «Sumar compras y tiendas» (apagado de entrada) con cuántas por día.
- **Juntar por cercanía**: si hay lugares a pocas cuadras, el automático arma también una versión que los junta en el mismo día aunque pase tu máximo por día, y te pregunta: «Día 2: 6 monumentos (tu máximo es 4 por día)… ¿Estás de acuerdo?». Si decís que no, respeta tus máximos.
- **Pasar a tus días lo que les queda al lado**: si algo de lo nuevo queda pegado a un día que armaste vos (por ejemplo San Giorgio frente a San Marcos), te pregunta si lo pasa a ese día.
- **Sin desvíos grandes**: un lugar poco importante que obliga a ir lejos de todo lo del día se saca.
- **Venecia**: una caminata ya no «levanta» lugares de otra isla (Giudecca, San Giorgio) como si estuvieran en el camino, y cruzar a otra isla cuenta como más lejos al repartir los días. Las islas quedan después de lo del centro al elegir qué visitar.
- Los lugares tuyos sin hora van a la mañana cuando el automático completa un día «desde las…».

## Qué hay de nuevo en la v16

- **Completar un día desde una hora**: en «¿Qué días armo?», un día que ya tiene lugares tuyos se puede **Completar** (deja lo tuyo y suma cosas) o **Rehacer** (lo reemplaza). Por ejemplo: el Louvre a la mañana y el automático arma el resto **desde las 13:00**.
- La hora sugerida es cuando terminás lo tuyo; se puede cambiar. En los días libres también se puede elegir **desde qué hora** arrancar.
- Lo que suma el automático queda como **«No antes de las 13:00»**: el recorrido pone lo tuyo antes y lo nuevo después. Se ve en el popup del lugar y se puede quitar («Quitar límite») o reemplazar por una hora fija.
- Los días que armó el automático arrancan en «Rehacer»; los que tienen cosas tuyas, en «Completar». Una excursión de día completo nunca va a un día a medias.

## Qué hay de nuevo en la v15

- **Armado automático por días**: el asistente pregunta «¿Qué días armo?». Los días que ya tienen lugares tuyos arrancan sin marcar y se muestran con «N lugares tuyos»; los libres, marcados.
- Los días que no marcás **quedan exactamente como estaban** (lugares, horas, caminatas propias y entradas), y el automático **no repite** esos lugares en los días que arma.
- Si todos los días tienen cosas, arrancan todos marcados y avisa qué se reemplaza. El botón dice qué va a hacer («Armar el Día 3», «Armar 2 días»).

## Qué hay de nuevo en la v14

- **Caminar desde acá hasta…:** después de elegir el destino y el día, se abre la ventana del lugar de destino con la hora a la que llegás caminando (*«Caminando desde el Palacio Ducal llegás el Día 1 a las 12:20»*) y un botón para usarla como hora de inicio (o para agregarlo a ese día con esa hora).
- **Hasta 5 fotos** por lugar: se ven las dos primeras y las demás se deslizan de costado (en la compu, con flechas). Al tocar una foto se ve **en grande**, a pantalla completa, y se pasa de una a otra deslizando o con las flechas.

## Qué hay de nuevo en la v13

- **Restaurantes ocultos al empezar**, como las caminatas: para verlos en el mapa se marcan en *Filtros* o con el interruptor «Ver en el mapa» de Explorar (que los sigue listando). Los que ya pusiste en un día se ven siempre. La preferencia de *Comida* ya no los prende.
- **Islas de Venecia:** Murano, Burano, Torcello, la Giudecca, el Lido, San Michele y San Lazzaro tienen sus lugares. Entre islas distintas el recorrido va siempre en **vaporetto** (no se puede cruzar caminando). El mapa de Venecia abre más alejado para que se vean las islas.
- **Botón «Listo»** abajo en la ventana de cada lugar, para cerrarla al terminar (la ✕ sigue).

## Qué hay de nuevo en la v12

- **Logo de Easy Tripsy** en el encabezado (donde estaba la "V"): al tocarlo se abre el menú de tu viaje para elegir la ciudad. También aparece en la bienvenida, en el menú de ciudades, como ícono de la pestaña del navegador y al agregar la app a la pantalla de inicio del celular. Las imágenes están en `public/`.

## Qué hay de nuevo en la v11

- **Preferencias por ciudad:** arriba del formulario de preferencias (bienvenida, ⚙️ Ajustes y Mi viaje) hay botones **Todas** y uno por cada ciudad del viaje. Una ciudad usa las de *Todas* hasta que le cambiás algo; desde ahí queda con las suyas (marcada con un punto) y se puede volver a *Todas*. El armado automático usa las de cada ciudad.
- **Filtro por ciudad en Mi viaje:** tocás *Madrid* (o el nombre de la ciudad arriba de sus días) y se ve solo lo de esa ciudad, también en la barra de días del mapa. El filtro activo queda como *Madrid ×*: la cruz lo quita. La fecha de cada día se ve más oscura.
- **Caminata marcada:** al tocar una caminata, los demás íconos y recorridos quedan casi transparentes y la caminata se dibuja con línea oscura y flechas de sentido. Solo con un clic, no al pasar por encima.
- **Excursiones organizadas:** las excursiones de día completo (Toledo, Montserrat, Sintra, Neuschwanstein…) tienen *Ver excursiones organizadas*: paquetes simulados de Civitatis, GetYourGuide y Viator (en bus, con guía, con entradas o en grupo reducido), con horario de salida. Si comprás una, el recorrido muestra la salida y el traslado como incluido.

## Qué hay de nuevo en la v10

- **8 ciudades nuevas:** Madrid, Barcelona, Venecia, Berlín, Praga, Viena, Lisboa y Múnich (además de París, Roma y Londres). Cada una tiene entre 35 y 40 lugares (monumentos, museos, parques, tiendas, restaurantes), 5 o 6 caminatas y 3 excursiones de día completo. Horarios, días de cierre y precios son **aproximados**.
- **Transporte de cada ciudad:** en Venecia el transporte es el **vaporetto** (más lento, así que casi todo se hace a pie); en Lisboa la caminata se calcula un 25 % más lenta por las **subidas**. Praga muestra los precios en **coronas checas (Kč)**.

## Qué hay de nuevo en la v9

- **Un viaje, varias ciudades.** Al elegir una ciudad se abre un **calendario** para marcar el día que llegás y el que te vas. Después podés sumar otra ciudad: en su calendario se ven pintados los días de las demás, con el nombre de la ciudad en cada día.
- Dos ciudades pueden **compartir un día** (el del cambio de ciudad), pero no más. Ese día tiene las dos jornadas: primero la ciudad que dejás y después la nueva, que empieza cuando termina la otra. Los horarios no se pueden superponer, tampoco entre ciudades. **El traslado no se muestra.**
- Los días se cuentan por fecha (*Día 6 · París* y *Día 6 · Londres* el día del cambio). Al tocar un día de otra ciudad, el mapa va a esa ciudad. El botón con el nombre de la ciudad (arriba) abre tu viaje: ver otra ciudad, agregar una, cambiar fechas o empezar otro viaje.
- En **Mi viaje → Ciudades y fechas** cambiás las fechas de cada ciudad, agregás o quitás ciudades. Lo que ya marcaste queda en el mismo día de su ciudad (el Día 2 de París sigue siendo el Día 2 de París).
- **Alojamiento por ciudad**, y el **armado automático** arma cada ciudad en sus días (el día del cambio pone más o menos la mitad de cosas en cada una). Desde la v58.66, una ciudad que aparece más de una vez en el viaje (Madrid → Barcelona → Madrid) se arma de una sola vez, con todos sus días juntos (`tandasDeArmado`, lib/estadias.js): ningún lugar se repite en la vuelta y cada uno queda en el día que mejor le va. Si las dos estadías tienen alojamientos distintos, o en esa ciudad se eligió una excursión de día completo, cada una se arma aparte, en orden, y la segunda no vuelve a proponer lo que ya puso la primera (la excursión queda una sola vez, en un día de la primera). Los viajes ya armados no cambian hasta que se vuelven a armar.

## Qué hay de nuevo en la v8

- **Flechas de sentido en el recorrido.** Los tramos a pie y las caminatas llevan flechitas blancas dentro de la línea del color del día; los tramos en transporte y los que van o vuelven del alojamiento, flechitas del color del día con borde blanco. Aparecen de cerca (zoom 13 o más).
- **Ida y vuelta por la misma calle, como carriles.** Cada tramo se dibuja un poquito corrido hacia su derecha, así la ida y la vuelta quedan una al lado de la otra, cada una con sus flechas.
- **Número de orden** de cada parada (1, 2, 3…) en su marcador. Viendo un día sin alojamiento marcado, una **banderita** indica dónde termina el recorrido (el comienzo es la parada 1).
- **Marcar un lugar del recorrido** resalta cómo llegás y adónde seguís, y atenúa el resto de los tramos.

## Qué hay de nuevo en la v7.1

- **«Entrar» no se puede elegir con el lugar cerrado** (monumentos y museos). Si la hora indicada es antes de que abra o después de que cierre, la app no guarda la hora, avisa por qué (*«A las 09:00 todavía está cerrado (abre a las 11:00)»*) y te deja elegir otra hora o dejarlo como **Solo por fuera**. El botón *Entrar* aparece bloqueado (🔒) con el motivo, y al tocarlo explica qué hacer.
- Lo mismo si el día está cerrado (por ejemplo, un museo que cierra los martes): al marcar ese día queda solo por fuera. Si cambiás la fecha de llegada y algo cae en un día de cierre, también pasa a *Solo por fuera* con un aviso. Los viajes guardados antes se acomodan solos al abrir la app.

## Qué hay de nuevo en la v7

- **Celular: manija entre el mapa y la lista.** Una línea gris claro con sombra, justo arriba del nombre de la ciudad. Al apretarla se oscurece.
  - *Arrastrar hacia arriba:* el mapa se achica y puede quedar solo el texto; cuando no se ve el mapa aparece el botón **Ver mapa**.
  - *Arrastrar hacia abajo:* queda solo el mapa y la manija sigue visible abajo del todo. Si la levantás, vuelve sola a la altura de siempre (55 %); después se ajusta a mano.
  - Un toque en la manija (desde solo texto o solo mapa) también vuelve a la altura de siempre. El botón **Ocultar lista** sigue como estaba.
- **Los restaurantes ya no se arman solos** en *✨ Automático* (el motor no distingue bien qué es cada uno y a veces mandaba de restaurante en restaurante). Siguen en el mapa y en Explorar para sumarlos a mano, y ya no están en «Imprescindibles» ni en el máximo por día.

## Qué hay de nuevo en la v6

- **Roma y Londres ya están disponibles** (además de París): al tocar el nombre de la ciudad, arriba a la izquierda, o al empezar un viaje nuevo. Cada ciudad trae sus lugares por categoría, 3 excursiones de día completo y 8 caminatas recomendadas. Roma tiene 42 lugares (con las excursiones) y Londres 47, más 8 caminatas cada una, y todo cambia con la ciudad: la lista, el mapa, las caminatas, las fotos, la moneda (€ en Roma, £ en Londres) y la búsqueda del hotel (limitada al país).
- **⭐ ¿Qué cosas no pueden faltar?** (en *✨ Automático*): elegís un tipo de lugar (monumentos, museos, parques, caminatas, tiendas), marcás lo que quieras y podés combinar varios tipos. Lo marcado entra sí o sí en el viaje, aunque pase el máximo por día: el armado lo acomoda donde menos recorrido agrega y avisa si algún día quedó largo o si un lugar está cerrado todos los días de tu viaje. Se guarda para la próxima vez.
- **Quitar del día:** cada parada del itinerario tiene un botón rojo **Quitar** contra la derecha (a la altura de *Indicar hora*). Pide confirmación: "¿Estás seguro de que querés quitar Campo de Marte del Día 1?". Si tenías una entrada comprada para ese día, avisa que no se cancela.
- **Horarios superpuestos:** si una hora indicada, una entrada comprada o una entrada cargada a mano pisa el horario de otro lugar del mismo día, aparece el aviso *"Se superponen los horarios de X y Y"*, no se guarda el cambio y vuelve al último horario que probaste (marcado en rojo) para que elijas otro.
- **Pestañas:** las principales (Explorar, Caminatas, Mi viaje, Entradas) son más blancas, y las de los días (Todos, Día 1, Día 2…) quedan en blanco y pasan a un gris muy suave al pasar el cursor.
- **Entrada en el celular:** se abre a pantalla completa. Tocando el QR se agranda solo el QR (en toda la pantalla); otro toque lo cierra.
- Las ciudades más chicas del armado automático mejoran: un restaurante o una tienda que queda lejísimos de todo el recorrido del día ya no se agrega.

## Qué trajo la v5

- **Armado automático sin pisarse entre días:** reparte los lugares probando mover y cambiar lugares de un día a otro hasta que la suma de recorridos sea la más corta. Dos días ya no pasan por la misma zona: si un día camina por el Sena, los lugares que quedan a su paso van a ese mismo día, y los restaurantes y tiendas se asignan al día que ya anda cerca. (Con el plan de 4 días de ejemplo, el recorrido total bajó de ~21 km a ~14 km en línea recta.)
- **Sin ida y vuelta por la misma calle:** una caminata recomendada se parte en tramos y los lugares que quedan a menos de 600 m de su trazado se visitan *durante* la caminata. Además se puede hacer en cualquiera de los dos sentidos y la app elige el que mejor encaja (por ejemplo Eiffel → Trocadéro en vez de obligarte a volver). En el itinerario aparece como "tramo 1 de 3", "tramo 2 de 3"… Desde la v58.67, si cortar el paseo para un lugar obliga a ir y volver y visitarlo desde una punta cuesta lo mismo o menos, el paseo no se corta.
- **Rutas a pie más confiables:** si el servicio público de rutas falla o se satura, ahora reintenta solo (antes dejaba el tramo en línea recta para siempre).
- **Botón Filtros:** un solo botón sobre el mapa que despliega la lista completa con casillas para marcar y desmarcar (más *Marcar todos* / *Desmarcar todos*).
- **🗺️ Solo mapa:** en la barra de días, muestra los lugares sin ningún recorrido ni insignias de metro.
- **Panel izquierdo plegable:** la flecha en el borde del mapa (en el celular, el botón *Ocultar lista*) lo esconde para ver solo el mapa.
- **Pestañas** con color sutil que se oscurece al pasar el cursor.
- **Lista ↔ mapa:** al pasar el cursor por un lugar de la lista, su ícono en el mapa se agranda y oscurece (también las caminatas ocultas aparecen mientras tanto). Con un clic queda marcado hasta que lo desmarcás (clic de nuevo en la fila, clic en otro lugar o clic en el mapa vacío). La ventana con fotos y recomendaciones solo se abre al tocar el ícono en el mapa.
- **Entradas:** en lugar de "Ver lugar", un ícono PDF con **Ver entrada**: muestra la entrada con su QR y un botón *Guardar como PDF*. Por ahora el QR es un dibujo de ejemplo (no se puede escanear); cuando conectemos la compra real, acá va la entrada verdadera.

## Qué trajo la v4

- **Ciudad al entrar:** lo primero que te pregunta es qué ciudad vas a visitar. (En la v4 solo estaba París; desde la v6 también Roma y Londres. Madrid, Barcelona, Múnich, Berlín, Venecia, Ámsterdam, Lisboa, Praga y Viena siguen como "Próximamente".)
- **Preguntas iniciales (solo la primera vez):** qué te gusta (monumentos, museos, caminatas, parques, comida, tiendas: No / Algo / Mucho) y tu **estado físico del 1 al 10** (10 = excelente), más cómo querés moverte (ahorrar caminando / equilibrado / comodidad) y el ritmo.
- **Rueda ⚙️ de ajustes:** cambiás esas preferencias generales cuando quieras. También podés empezar un viaje nuevo o borrar los datos de prueba.
- **Al armar un viaje en una ciudad:** te pregunta si seguís con tus preferencias o las cambiás solo para esa ciudad. Se ve en *Mi viaje → Tus preferencias*, donde también podés cambiarlas o volver a las generales.
- **Caminatas en su propia pestaña:** ya no aparecen en el mapa junto a los demás íconos. Hay cortas (menos de 2 km) y largas (2 km o más), cada grupo con un interruptor *Ver en el mapa*. Una caminata también se ve mientras tenés abierta su ventana, y queda siempre visible, pintada con el color del día, cuando la marcás en un día.
- **Sin zigzag:** el orden de cada día evita ir y volver sobre la misma zona, usa tiempos de metro más realistas (incluyen caminar a la estación y esperar) y prefiere caminar cuando el transporte casi no ahorra tiempo.
- **🕒 Indicar hora:** en la ventana de cada lugar, por día. Esa hora queda fija y el resto del día se acomoda alrededor. Sirve aunque no tengas entrada.
- **Entrar / Solo por fuera** (monumentos y museos): si solo lo vas a ver desde afuera, la visita es de unos 30 minutos, no te sugiere entradas y no importa si está cerrado.
- **Ícono de tren/metro** con los minutos en cada tramo en transporte del mapa. La línea es recta porque el tiempo es estimado hasta conectar la API oficial de transporte.

## Cómo se usa

- **Marcar lugares:** los puntos arrancan en gris. Tocá el ícono en el mapa → se abre una ventana con fotos, recomendación y **"¿Qué día vas a ir?"**. Elegí el día y el punto se pinta de ese color. Tocá el mismo día para desmarcarlo, u otro día para agregarlo también o moverlo (te avisa si ya lo tenías marcado).
- **Ver por día o todo el viaje:** arriba a la derecha del mapa: *Todos los días* (cada día con su color, el hotel solo como referencia), *Solo mapa* (los lugares sin recorridos) o un día en particular (con línea punteada desde y hacia el hotel).
- **Alojamiento:** en *Mi viaje* buscás la dirección o el nombre del hotel. Aparece con un ícono de cama, que queda fijo en el mapa. Para corregir el lugar: *Cambiar* → *Señalar en mapa* y tocás dónde está.
- **Caminar un recorrido propio:** en la ventana de un lugar, *Caminar desde acá hasta…* → tocás el destino → elegís el día.
- **A pie o en transporte:** cada tramo del itinerario dice qué conviene según tu estado físico y prioridad, y lo podés cambiar a mano.
- **Armado automático:** botón *✨ Automático*: días, cuántos lugares de cada tipo por día (arranca con lo que marcaste en tus preferencias), excursiones y ritmo. Arma el viaje y después lo modificás.
- **Entradas:** comparador de GetYourGuide, Civitatis y Viator con compra dentro de la página (**simulada**). La entrada va al calendario y el recorrido se acomoda a esa hora.

## Cuánto camina cada persona

El estado físico (1–10) y la prioridad definen el tramo máximo que se camina y los kilómetros por día. Por ejemplo, con prioridad *Equilibrado*: estado 3 → tramos de hasta 1,4 km y ~7 km por día; estado 6 → 2,3 km y ~11 km; estado 10 → 3,5 km y ~16 km. *Ahorrar* camina más y *Comodidad* menos. Las excursiones (por ejemplo Versalles, Pompeya o Windsor) siempre son en tren.

## Colores de los días

10 colores que se repiten cada 10 días (el Día 11 usa el color del Día 1). Gris = sin día.

## Tiempos de traslado

- **A pie:** distancia real por las calles (OpenRouteService, a través de una función de Supabase; de respaldo, el servicio público de OpenStreetMap).
- **Metro / ómnibus:** **estimados** por ahora, con la misma velocidad promedio en todas las ciudades.
- **Excursiones:** tiempo de tren aproximado desde la ciudad.

### Conectar los tiempos reales de transporte (PRIM)

1. Sacá tu clave gratuita en https://prim.iledefrance-mobilites.fr (cuenta → "Mon jeton d'API" → generar).
2. Copiá el archivo `.env.example` como `.env` y pegá la clave en `PRIM_API_KEY=`.
3. Reiniciá `npm run dev`. (La conexión con la app la terminamos juntos en el próximo paso.)

El archivo `.env` queda solo en tu computadora: no lo compartas.

## Estructura del código

```
src/main.js              interfaz: panel, ventanas, bienvenida, ajustes, acciones
src/map.js               mapa (MapLibre + OpenFreeMap), puntos, líneas por día, íconos de metro
src/style.css            estilos
src/data/cities.js       ciudades (París, Roma y Londres listas; las demás "próximamente")  ← sumar ciudades acá
src/data/index.js        categorías, filtros y carga de los datos de la ciudad activa (setCityData)
src/data/places.js       París: 78 lugares (15 por categoría + 3 excursiones)   ← editar acá
src/data/roma.js         Roma: 42 lugares, con constructores cortos
src/data/paseos/         paseos a pie generados (245 ciudades): no se editan a mano, ver «Paseos a pie»
src/data/londres.js      Londres: 47 lugares, con constructores cortos (sus paseos son generados)
src/data/icons.js        íconos de los puntos (lugares emblemáticos y categorías)
src/data/providers.js    plataformas de entradas y precios de ejemplo
src/lib/prefs.js         preferencias, estado físico 1-10 y límites de caminata
src/lib/optimizer.js     mejor orden de cada día, caminatas por tramos y en ambos sentidos, a pie vs transporte, horas fijas, por fuera
src/lib/autoplan.js      armado automático (reparto entre días por recorrido más corto)
src/lib/routing.js       rutas por calles (con reintentos) y búsqueda de direcciones
src/lib/repetidos.js     lugares repetidos: qué se ofrece, qué se ve en cada viaje y qué dice la ficha
scripts/repetidos/       la lista de repetidos de cada ciudad y el guion que encuentra los que nadie miró (LEEME.md)
src/lib/photos.js        fotos de Wikimedia Commons
src/lib/state.js         datos guardados en el navegador
vite.config.js           conexión preparada para la API de transporte (PRIM)
```

## Lo que es de ejemplo

| Parte | Hoy | Versión real |
|---|---|---|
| Precios y compra de entradas | Simulados | APIs de reserva de GetYourGuide / Civitatis / Viator desde un servidor |
| Tiempos de metro/ómnibus | Estimados | API de Île-de-France Mobilités (PRIM) |
| Horarios de los lugares | Aproximados | Verificar con fuentes oficiales |
| Rutas a pie y búsqueda de direcciones | Servicios públicos gratuitos de OpenStreetMap (para pruebas) | Servicio con clave o servidor propio |
| Datos del usuario y preferencias | En el navegador | Base de datos con cuentas |
| Roma y Londres | Datos cargados a mano: coordenadas, horarios, días de cierre y precios **aproximados** (en € y £) | Verificar uno por uno con fuentes oficiales |
| Tiempos de transporte en Roma y Londres | Estimados (la API PRIM es solo de Île-de-France) | Conectar la fuente de datos de transporte de cada ciudad (a definir) |
| Otras ciudades | "Próximamente" | Cargar lugares, caminatas y excursiones de cada una (ver *Sumar una ciudad*) |

## Sumar una ciudad

1. Copiá `src/data/roma.js` como `src/data/<ciudad>.js` y cargá sus lugares (`mon`, `mus`, `par`, `shop`, `eat`, `exc`) y caminatas. Cada línea es: id, nombre, título en Wikipedia (para las fotos), latitud, longitud, abre, cierra, minutos de visita, precio, descripción, consejo y extras (`closed`, `meal`, `access`). Usá un prefijo propio en los ids.
2. Registrala en `src/data/index.js` (objeto `DATA`).
3. En `src/data/cities.js` poné `ready: true` y completá `cur` (moneda), `wikiWord`, `cc` (código de país) y `viewbox` (para buscar el hotel por dirección).

## Versión publicada (GitHub Pages)

La carpeta `docs/` es una copia estática de la app lista para publicar (un solo `app.js`, sin Vite, con MapLibre cargado desde un CDN).
En GitHub: Settings → Pages → Source: *Deploy from a branch* → Branch `main` / carpeta `/docs`.
Dirección pública: **https://belanco.app** (en esa misma pantalla figura como *Custom domain*, con *Enforce HTTPS* tildado). El archivo `public/CNAME` (el build lo copia a `docs/CNAME`) tiene que seguir ahí, si no el dominio se pierde.
Si cambiás el código, regenerala con `npm install` y `npm run build:docs`.
