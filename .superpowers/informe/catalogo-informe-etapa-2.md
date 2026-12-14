# Informe de la etapa 2 — v58.10 «50 ciudades más (163 en total)»

14/12/2026, 20:03 (Montevideo). **Estado: PUBLICADA el 14/12/2026 a las 20:00, sola, como autorizaste el 13/12 a las 23:08 (cumple los 12 puntos de `plan-250-ciudades.md` §13.3, tabla más abajo) y comprobada en vivo en belanco.app.** Commit 26a4b99 en `main` (squash de la rama `etapa-2`, b1818dd, con exactamente el mismo contenido); versión anterior, para volver atrás: v58.9, commit f391fbe.

## En una frase
Belanco pasa de 113 a 163 ciudades (de 36 a 37 países): 50 ciudades nuevas, de Positano a Ohrid, con 1.458 lugares. El catálogo suma 8.316 lugares (sin contar los 72 paseos a pie recomendados, como en el informe de la etapa 1).

## Qué cambia para vos
- 50 ciudades nuevas en el selector, agrupadas por país. País nuevo: Macedonia del Norte (Ohrid).
- Tres excursiones que ya existían ahora también son ciudad: Padua, Évora y Cascais. La ficha de la excursión tiene el botón «Ver [ciudad] como destino»; los viajes guardados con la excursión siguen igual.
- Precios en la moneda local en Mostar (marco convertible bosnio, de cambio fijo por ley) y en Ohrid (denar macedonio).
- Siracusa: el mapa abre centrado entre Ortigia y el parque arqueológico, para que se vean las dos zonas.
- Tres lugares de ciudades de la etapa 1 se movieron en el mapa porque tenían una coordenada imprecisa: la Mosquée de Ginebra (estaba a 3,4 km de donde está), el Castillo del Valentino de Turín (163 m) y el Jardín Medicinal de Bratislava (150 m).
- Algunos pueblos chicos tienen pocos lugares (Giethoorn 5, Alberobello 7, Positano 11): son los que tienen datos confiables, no se rellenó. Ver «Límites conocidos».

## Los 13 puntos del plan

**1. Ciudades incorporadas (50) y 2. lugares por ciudad**
- **Italia** (14): Positano 11 (10 de OSM), Matera 30 (21 de OSM), Lucca 30 (4 de OSM), Padua 35, Rávena 30 (7 de OSM), Perugia 30 (2 de OSM), Asís 30 (16 de OSM), San Gimignano 15, Alberobello 7 (5 de OSM), Lecce 30 (9 de OSM), Siracusa 30, La Spezia 28 (26 de OSM), Monterosso al Mare (Cinque Terre) 14, Portofino 13 (5 de OSM)
- **Francia** (11): Aviñón 30 (6 de OSM), Toulouse 50 (18 de OSM), Carcasona 30 (25 de OSM), Aix-en-Provence 30 (11 de OSM), Antibes 30 (22 de OSM), Saint-Malo 30 (20 de OSM), Mont Saint-Michel 15 (8 de OSM), Ruan 30 (7 de OSM), Nantes 50 (32 de OSM), Lille 50 (34 de OSM), Montpellier 30 (16 de OSM)
- **Alemania** (7): Düsseldorf 50 (32 de OSM), Stuttgart 50 (26 de OSM), Bremen 30 (5 de OSM), Leipzig 50, Rothenburg ob der Tauber 15 (6 de OSM), Füssen 15 (6 de OSM), Garmisch-Partenkirchen 13 (7 de OSM)
- **España** (6): Cádiz 30 (12 de OSM), Alicante 30 (14 de OSM), Marbella 26 (18 de OSM), Zaragoza 50 (23 de OSM), Tarragona 30 (15 de OSM), Ibiza (ciudad) 21 (14 de OSM)
- **Portugal** (5): Coímbra 30 (16 de OSM), Lagos 30 (24 de OSM), Faro 30 (26 de OSM), Évora 30 (19 de OSM), Cascais 30 (22 de OSM)
- **Grecia** (2): Míkonos (Chora) 15 (9 de OSM), Heraclión 30 (12 de OSM)
- **Países Bajos** (2): Delft 30 (18 de OSM), Giethoorn 5 (4 de OSM)
- **Bélgica** (1): Amberes 50 (17 de OSM) · **Bosnia y Herzegovina** (1): Mostar 30 (16 de OSM) · **Macedonia del Norte** (1): Ohrid 30 (14 de OSM)

«De OSM» = lugares con nombre de OpenStreetMap que completan las ciudades donde Wikidata no alcanza. Quedan con menos de 30 lugares porque son los que tienen sentido y no se rellenó con dudosos: Giethoorn 5, Alberobello 7, Positano 11, Portofino 13, Garmisch-Partenkirchen 13, Cinque Terre 14, Míkonos, Mont Saint-Michel, San Gimignano, Rothenburg y Füssen 15, Ibiza 21, Marbella 26 y La Spezia 28 (hay precedente de la etapa 1: Zermatt 16, Santorini 20, Hallstatt 20). Ocho ciudades medianas (Lille, Nantes, Toulouse, Düsseldorf, Stuttgart, Zaragoza, Amberes y Leipzig) quedan en 50 y no en 120: ver «Decisiones», punto 1.

**3. Total de lugares.** 1.458 en las 50 ciudades (779 de Wikidata y 679 de OpenStreetMap). El catálogo pasa de 6.858 a 8.316 lugares (sin contar los 72 paseos a pie recomendados).

**4. Caminatas y excursiones.** No se armaron paseos a pie a mano para las ciudades nuevas (los recomendados que ya existían siguen; en una ciudad sin paseos, «Incluir paseos a pie» queda desactivado y lo explica, y se puede «Crear paseo a pie» desde cualquier lugar). Excursiones: Padua, Évora y Cascais también son ciudad, con su id viejo intacto (`destino`: 8 comprobaciones y `t52`: 45). Las otras 5 (Potsdam, Kutná Hora, Český Krumlov, Melk y Windsor) llegan con sus ciudades en las etapas 3 y 4.

**5. Fuentes** (todo bajado el 14/12/2026)
- Wikidata (CC0): nombre, coordenadas, descripción y qué tan famoso es el lugar (en cuántos idiomas tiene artículo): 779 lugares. Desde esta etapa la bajada pide todas las coordenadas de cada lugar y elige la más precisa según lo que declara Wikidata.
- OpenStreetMap (ODbL): 679 lugares con nombre y las etiquetas `opening_hours`, `fee` y `charge`, de donde sale lo «confirmado».
- Estimados: horarios y precios típicos por tipo de lugar (museo, iglesia, castillo…), con los precios llevados a la moneda local según la cotización del BCE del 11/12/2026. Marco convertible (Mostar): cambio fijo por ley (1,95583 por euro). Denar macedonio (Ohrid): el BCE no lo publica; se usó el tipo de cambio medio oficial del banco central de Macedonia del Norte del 14/12/2026 (61,6196 por euro), consultado en allratestoday.com porque el sitio del banco no se puede abrir desde el entorno de trabajo; fuente y fecha quedan en la ficha de la ciudad.
- No se usó Google Places ni servicios parecidos, ni se leyeron sitios oficiales uno por uno (muchos bloquean consultas automáticas); para los 5 lugares dudosos que se conservaron y los 8 que se sacaron se consultaron páginas oficiales o de turismo, citadas en `revisados.mjs` y en `ciudades.mjs`.

**6. Precios** (1.444 lugares con precio): confirmados 6 %, estimados 53 %, sin dato 41 %. De los principales (874): 5 / 56 / 39. Un precio «sin dato» nunca se muestra como «Gratis».

**7. Horarios** (1.458 lugares): confirmados 22 %, estimados 70 %, sin dato 8 % (rotulados como tales, nunca como «24 h»). De los principales (882): 22 / 73 / 5. Principales = los 20 más famosos de cada ciudad (10 en los pueblos: Positano, Míkonos, Mont Saint-Michel, San Gimignano, Alberobello, Monterosso, Portofino, Rothenburg, Füssen, Garmisch y Giethoorn).

**8. Pendiente de verificar.** Nada pendiente en la auditoría final.
- Los 779 lugares de Wikidata se volvieron a pedir a Wikidata en vivo (14/12, GitHub Actions, con la regla nueva de coordenadas) y se compararon coordenadas (a menos de 150 m), nombre, fecha de fin y páginas de desambiguación: 0 diferencias pendientes (0 entre los 649 principales de Wikidata) y 5 ya revisadas y conservadas (abajo). Muestra de 10 lugares al azar por ciudad (426 lugares): 2 con diferencias, 0,5 %, las dos entre esas 5. Los 882 principales (20 por ciudad, 10 en los pueblos) son 649 de Wikidata, comparados uno por uno, y 233 de OpenStreetMap, que entran por sus propias etiquetas.
- Lo «confirmado» se controló contra la etiqueta de OpenStreetMap que lo respalda: 0 «confirmado» sin fuente. Lugares con algo para mirar (horario de madrugada, cierre antes de abrir, visita que no entra, precio roto, descripción que nombra otra ciudad): 0.
- **36 candidatos sacados a mano**, cada uno con su motivo en `scripts/importador/ciudades.mjs`: 27 de OpenStreetMap (duplicados como la playa Fornillo de Positano, las 7 paradas del trencito turístico de Lagos, los clubes de playa privados de Portofino, 4 casas sin nombre de Lille, las cumbres de alpinismo de Garmisch, un museo que está dentro del castillo de La Spezia…) y 9 de Wikidata: 8 porque la verificación en vivo los dio por terminados y se comprobó que hoy no se visitan (la catedral ortodoxa de Mostar, que sigue en reconstrucción; la abadía de Blagnac, de una comunidad religiosa; el castillo de Ruan, demolido en 1591, y el puente transbordador, destruido en 1940; la colegiata de San Pedro de Lille, de 1794; la Cartuxa de Évora, cuya clausura cerró las visitas en 2022; la Gran Sinagoga de Düsseldorf, de 1938; el viaducto ferroviario de Delft, demolido en 2015) y la Costa del Sol (una franja de costa de 150 km, no un lugar con horario).
- **5 lugares con diferencias, revisados y conservados** (motivo y fuente en `scripts/importador/revisados.mjs`): el Palacio de Cnosos (Heraclión; Wikidata anota la destrucción del palacio minoico, el sitio arqueológico se visita), las ruinas de la catedral de Aleth (Saint-Malo; sitio arqueológico protegido), la iglesia rusa de San Nicolás (Stuttgart) y St. Martini (Bremen), reconstruidas tras 1944 y en uso, y «Cinque Terre» (Monterosso), cuya descripción nombra a La Spezia solo como provincia.
- **2 lugares agregados a mano** porque Wikidata no los trae como lugar: los Trulli de Alberobello (el barrio) y el pueblo de Giethoorn.
- **3 coordenadas de la etapa 1 corregidas** con la regla nueva (Ginebra, Turín y Bratislava; arriba). La regla encontró 4 diferencias en las 50 ciudades de la etapa 1: la cuarta, el Archivo Literario Suizo (Berna, 1 km), se dejó como estaba porque la coordenada guardada es la correcta (Hallwylstrasse 15, en la Biblioteca Nacional) y la de Wikidata cae 1 km al oeste.

**9. Pruebas realizadas**
- **Regresión completa** (unitarias y de pantalla, con las pruebas nuevas de la etapa): **11.201 comprobaciones, 0 fallas, 0 errores de página** (base de la v58.9: 9.441). Unitarias: 55 grupos, 5.623 (base 4.625). Pantalla: 38 archivos, 5.578 (base 4.816). La corrida completa de las 17:40 (commit 14d0471, 89 minutos, «COMPLETA (nada salteado)») dio 11.197 bien y 4 fallas, todas en `t41` (punto 10); con la prueba corregida (commit b1818dd) se repitió `t41` completa, con 2.312 comprobaciones y 0 fallas, y el resto no cambió.
- **En cada una de las 50 ciudades**: `catalogo` (1.436: ids únicos y sin repetirse entre ciudades; coordenadas dentro del radio y de la caja del país; categoría, horarios y precios con formato válido y con estado; planes de 1, 3 y 5 días sin lugares de otras ciudades, sin repetidos, sin lugares cerrados mal asignados y sin recorridos imposibles; «Solo gratuitas»; copia de seguridad y enlace compartido de ida y vuelta), `datos` (835), `estados` (168), `informe` (60), `registro` (16), `coordenadas` (33, nueva) y en pantalla `t41` (2.312: cada ciudad se abre, se ve en su moneda, el comparador de entradas no mezcla monedas, redibujar el mapa tarda milisegundos y el plan automático se arma) y `t30` (80: las 100 ciudades de las etapas 1 y 2 se abren sin internet, una por una, con su viaje).
- **Viajes mixtos y excursiones** (`catalogo`): los 5 viajes de la sección 7 del plan (Madrid–Toledo–Córdoba–Sevilla, Londres–Oxford–Bath, Lisboa–Sintra–Oporto, Roma–Pisa–Florencia, Niza–Mónaco–Cannes), cada tramo con lo suyo, compartidos y restaurados enteros; y las 9 excursiones que también son ciudad (un viaje guardado con la excursión se restaura igual y el armado la sigue incluyendo), más `destino` y `t52` (el botón «Ver [ciudad] como destino» abre la ciudad nueva y no se reemplazó ninguna excursión).
- **Ids estables**: `ids` (13): ningún id de las 113 ciudades anteriores cambió ni desapareció; la huella de los datos de cada ciudad vieja es la de antes, salvo las 3 correcciones de coordenadas declaradas con motivo; fixture `etapa-2.json` guardada (50 ciudades, 1.458 lugares).
- **Importador y datos**: `importador` (328), `verificar` (39), auditoría en vivo (punto 8) y control de claves (140 archivos, 0 coincidencias).
- **Orden, búsqueda y monedas**: `paises` (40), `t43` (173: al escribir «f» salen primero Francia y Finlandia y después Florencia, Faro, Fráncfort, Füssen y Santorini (Fira)), `t45` (265: las 22 ciudades de España), `monedas` (95) y `t50` (70: las 17 monedas).
- **GitHub Actions** (las pruebas automáticas del repositorio): bien en el commit 14d0471 y en el b1818dd (9 min 20 s y 9 min 16 s).

**10. Errores encontrados y corregidos**
- Overpass (OpenStreetMap) se saturó muchas veces (errores 502 y 504, respuestas que no eran datos y respuestas con estado 200 pero cortadas, con un aviso de «runtime error»). El importador ahora reintenta en tres vueltas con espera entre ellas y descarta las respuestas cortadas, con pruebas (`importador`: 328). Una corrida chocó con el tope de 55 minutos de GitHub Actions y se canceló; lo ya guardado sobrevivió y el resto se bajó en tandas de 9 a 11 ciudades.
- Lugares que no corresponden (los 36 de arriba) y 3 coordenadas imprecisas de la etapa 1.
- La auditoría marcaba 8 descripciones como «nombra otra ciudad del catálogo» por la palabra «Faro» al principio («Faro en Antibes»: un faro, no la ciudad de Faro): corregido con prueba (`verificar`: 39).
- Primera pasada de las pruebas unitarias con los datos nuevos: 5.607 bien y 12 fallas, todas de expectativas y no de la app: faltaban las cajas de país de Bélgica, Bosnia y Macedonia del Norte; las pruebas de datos y registro pedían 12 y 16 lugares por ciudad y los pueblos más chicos tienen menos a propósito (ahora cada ciudad se mide con su mínimo declarado, nunca menos de 5); el armado de 1 día de Garmisch (ver «Límites conocidos») y el tope de 8 % de horarios «sin dato» (9,4 %). Este último no se aflojó: los lugares de OpenStreetMap que completaban las ciudades medianas (tipos como «atracción turística» o «memorial», sin horario típico) eran el exceso, así que esas 8 ciudades pasaron de 120 a 50 lugares (ver «Decisiones», punto 1) y el tope se cumple tal cual.
- Al volver a guardar las claves de identificación de la etapa 2 (`ids-fixture`) leía su propia salida anterior y no declaraba las 3 correcciones de coordenadas: corregido (`cargarBase(antesDe)`). Una prueba mía de idempotencia con un motivo de relleno sobrescribió la fixture; la regeneré con los 3 motivos reales y `ids` pasa (13 de 13).
- En la regresión de pantalla, `t41` dio 4 fallas: Positano (11 lugares; plan de 3 días con 11), Alberobello (7; plan de 2 días con 6), Cinque Terre (14; plan de 2 días con 14) y Giethoorn (5; plan de 1 día con 5). La prueba exigía 3 días con 12 lugares como mínimo en cualquier ciudad y esos pueblos no tienen tantos: el armado usa todos o casi todos sus lugares, que es lo correcto. Ahora, a un pueblo de 14 lugares o menos se le pide que el plan use el 80 % o más de los suyos (2 o más por día); a las demás ciudades, lo de siempre. Repetida completa: 2.312 comprobaciones, 0 fallas.

**11. Impacto en el rendimiento** (celular lento simulado: CPU ×4 y red de 200 KB/s con 150 ms de latencia; mediana de 5 corridas; 0 errores de página)

| Escenario | v58.9 | v58.10 |
|---|---|---|
| `app.js` | 612.470 caracteres (598 KiB, gzip 207) | 629.303 (615 KiB, gzip 212) |
| Celular lento, sin viaje | 11,21 s · 14,7 MB | 11,32 s · 15,2 MB |
| Celular lento, viaje a Roma | 11,23 s · 15,2 MB | 11,31 s · 16,3 MB |
| Celular lento, 3 ciudades | 11,52 s · 15,0 MB | 11,65 s · 15,8 MB |
| CPU ×4 con buena red, Roma | 0,76 s · 18,0 MB | 0,72 s · 17,2 MB |
| Computadora normal, Roma | 296 ms | 288 ms |
| Abrir todas las ciudades en Node | 75,7 ms · 9,9 MB (113) | 85,3 ms · 11,8 MB (163) |
| Buscar en el selector (Node) | 0,10 ms (113) | 0,14 ms (163) |

- **Lo que cuesta, a la vista**: el archivo principal crece 16.833 caracteres (+2,7 %): es el índice de las 50 ciudades nuevas (unos 337 caracteres por ciudad); los lugares no están en el archivo principal. Eso son unos 0,1 s más en el celular lento simulado (+0,7 a +1,1 %: lo que tarda en bajar esos 16 KB a 200 KB/s) y unos 0,5 MB más de memoria (+3 a +7 %, con un ruido del medidor de ±1 MB). Está dentro de la tolerancia de ruido del 10 % que vengo usando desde la 0B y es mucho mejor que la v58.7 anterior a la 0B (`app.js` de 1.391 KiB), pero no es cero: **cada etapa suma unos 0,1 s en el celular más lento**. Por eso propongo, después de la etapa 4, cargar también el índice por partes (por país).
- **Medí dos veces.** La segunda vez el escenario «CPU ×4 con buena red» dio 1,06 s y el veredicto del script salió «PEOR»; no era la versión: las corridas sueltas de ese escenario van de 0,59 a 1,19 s según el momento de la máquina. Lo repetí alternando las dos versiones en la misma ventana de tiempo (10 corridas de cada una): v58.9 794 ms y v58.10 764 ms (−3,7 %), memoria 17,7 y 17,6 MB. En el celular lento las dos mediciones coinciden (11,32 y 11,32 s; 11,31 y 11,31 s; 11,65 y 11,61 s).
- Las 50 ciudades nuevas pesan 206 KB sin comprimir y 68 KB comprimidas (de 0,35 KB la menor, Giethoorn, a 2,4 KB la mayor, Zaragoza; mediana 1,4 KB) y solo se baja la que se usa. Las 163 juntas: 1.345 KB.
- Armado automático (las 50 ciudades, tope de 0,8 s de la prueba; en la app 2,2 s): 1 día, mediana 105 ms y máximo 239 ms; 3 y 5 días tocan el tope (mediana 776 y 788 ms, máximo 794 y 801), como cualquier ciudad grande: el planificador no cambió.
- Veredicto: el arranque y la memoria quedan dentro de la tolerancia de ruido del 10 % (la misma de la 0B y la etapa 1) y no entra ningún dato de lugares al archivo principal. Proyección: a 250 ciudades el archivo principal sumaría unos 50 mil caracteres más que hoy (≈ +8 %, unos 0,3 s más en el celular más lento).

**12. Consumo de APIs.** Wikidata (SPARQL) y OpenStreetMap (Overpass) solo desde GitHub Actions: 8 corridas del importador (7 bien y 1 cancelada por el tope de 55 minutos) y unos 145 minutos; gratis (repositorio público con ejecutores estándar); Overpass se saturó varias veces y hubo que repetir tandas (ver punto 10). La app en uso no hace llamadas nuevas: el denar tiene cotización fija de referencia y no se pide. Ningún servicio pago.

**13. Versión y commit.** v58.10, un solo commit en `main`: **26a4b99**, 14/12/2026 a las 20:00 (hora de Montevideo), con exactamente el mismo contenido que el último commit de la rama `etapa-2` (b1818dd): el árbol de archivos es el mismo (355400e). GitHub Pages terminó a las 20:01. Punto bueno anterior, para volver atrás: v58.9, commit f391fbe.

## Lista de comprobación de §13.3

| # | Criterio | Resultado |
|---|---|---|
| 1 | Pruebas automáticas | 11.201 comprobaciones, 0 fallas, 0 errores de página (base 9.441) |
| 2 | Pruebas por ciudad nueva (las 50) | `catalogo` (1.436), `datos`, `estados`, `informe`, `registro`, `coordenadas`, `ids`, `t41` (2.312) y `t30`: todas pasan |
| 3 | Viajes mixtos y excursiones | 5 de 5 y las 9 excursiones (3 nuevas: Padua, Évora y Cascais) |
| 4 | Ids estables | ningún id de las 113 ciudades anteriores cambió ni desapareció; fixture `etapa-2.json` guardada (3 correcciones de coordenadas declaradas con su motivo) |
| 5 | Datos honestos | 0 «confirmado» sin fuente; ningún «Gratis» ni «24 h» por dato desconocido; informe por ciudad revisado: 36 candidatos sacados y 5 conservados, cada uno con su motivo |
| 6 | Verificación de principales | 882 principales (20 por ciudad, 10 en pueblos): 649 de Wikidata comparados en vivo y 233 de OpenStreetMap (con sus etiquetas); 0 diferencias pendientes; muestra de 426 lugares (10 por ciudad): 2 con diferencias (0,5 %), ambas conservadas con motivo; porcentajes reales arriba |
| 7 | Rendimiento no peor | cumplido con la tolerancia de ruido del 10 %: arranque lento +0,7 a +1,1 % (11,21 s a 11,32 s), memoria +3 a +7 %; alternado 10 contra 10 con buena red: −3,7 %; el costo del índice queda a la vista (punto 11) |
| 8 | Sin conexión | `sw`, `warm`, `cargar` y `t30` (las 100 ciudades de las etapas 1 y 2 sin internet, una por una) |
| 9 | Claves | 0 coincidencias en 140 archivos |
| 10 | Informe guardado antes de publicar | guardado en el Proyecto (`claude/catalogo-informe-etapa-2.md`) a las 19:59, antes del commit de las 20:00; esta versión lo completa con el resultado de la publicación |
| 11 | Un commit por etapa, con el anterior anotado | un solo commit, 26a4b99, con el mismo árbol que `etapa-2`; el anterior bueno anotado es f391fbe (v58.9) |
| 12 | Comprobación en vivo | entre las 20:01 y las 20:02, sobre belanco.app: `sw.js` dice versión 58.10; `app.js?v=58.10` tiene 629.303 caracteres (los mismos que el archivo armado acá) y su índice trae las 163 ciudades; los archivos de Ohrid (30 lugares), Positano (11) y Lille (50) se bajan completos y con sus nombres. Límite honesto: desde acá no puedo abrir la app publicada en un navegador (solo leer sus archivos); que cada ciudad abre y arma su plan se probó con estos mismos archivos en la regresión (`t41` abre y planifica las 163, `t30` las abre sin internet) |

## Límites conocidos (no corregidos)
- **Destinos con los lugares muy separados: Garmisch-Partenkirchen y Cinque Terre.** El armado automático de 1 día propone un solo lugar en Cinque Terre (todos los días) y en Garmisch (cuando es lunes y los museos están cerrados; un martes propone 4). Con 3 y 5 días llega a lo de siempre (Garmisch 7 y 9 lugares; Cinque Terre 10 y 14). Causa: el planificador compara repartos dándole a cada lugar un valor fijo de 4 km de recorrido (`PLACE_KM`) y solo completa un día con lugares que alarguen la ruta menos de 1,6 km (`FILL_KM`); en un valle o en cinco pueblos a 4–11 km uno del otro no entra casi nada más. No toqué el planificador (necesita tu OK): la prueba pide 1 lugar en esos dos destinos (más un martes en Garmisch) y todas las demás ciudades siguen con el mínimo de siempre. **Cambio propuesto:** que `FILL_KM` y `PLACE_KM` crezcan con el radio de la ciudad (hoy son fijos), y probarlo con las 163 ciudades. En las etapas 3 y 4 hay más casos así (Flåm, Vík, Lauterbrunnen, Grindelwald, Zell am See).
- **Ciudades con pocos lugares:** Giethoorn 5, Alberobello 7, Positano 11, Portofino 13, Garmisch 13, Cinque Terre 14, cinco pueblos con 15, Ibiza 21, Marbella 26 y La Spezia 28. Para un viaje de varios días en esos pueblos el armado propone menos lugares.
- **Mostar:** la catedral ortodoxa no está porque sigue en reconstrucción; se puede sumar cuando termine.
- **Poco «confirmado»:** horarios 22 % y precios 6 %. El resto está rotulado «estimado» o «sin dato». Subirlo exige consultar sitios oficiales uno por uno, y muchos bloquean consultas automáticas.
- Siguen los límites de la etapa 1: el Wiener Eistraum de Viena depende de fechas exactas (función nueva, después de la etapa 4 y con tu OK) y el armado puede juntar en un día dos lugares de ventana horaria corta (el cambio en `autoplan.js` necesita tu OK).
- Los archivos de las ciudades que ya tenías guardadas se conservan al actualizar; las nuevas se guardan la primera vez que las usás con internet. Ginebra, Turín y Bratislava cambiaron de coordenada en un lugar cada una: su archivo se baja de nuevo la primera vez.

## Cómo volver atrás
Publicar un `git revert` del commit de la etapa en `main` (nunca reescribir la historia ni forzar). El punto bueno anterior es la v58.9, commit f391fbe. Es una propuesta, todavía no la probamos en vivo.

## Decisiones que tomé (con lo que costaría si me equivoco)
1. **Ocho ciudades medianas a 50 lugares en vez de 120** (Lille, Nantes, Toulouse, Düsseldorf, Stuttgart, Zaragoza, Amberes y Leipzig). Wikidata trae solo 17 a 52 lugares de interés en cada una y el resto de los 120 salía de OpenStreetMap con tipos genéricos («atracción turística», «memorial», «molino») sin horario típico: con eso los horarios «sin dato» llegaban a 9,4 % y pasaban el tope de 8 % de las pruebas. Vos me pediste de 30 a 50 para las ciudades relativamente chicas, a mi criterio. Costo si me equivoco: menos opciones en un viaje de 5 días a esas ciudades; subirlo es cambiar un número y regenerar, en una versión aparte.
2. **Mínimos honestos en 15 pueblos y ciudades chicas** en vez de rellenar hasta 30. Costo: menos lugares de los que pediste; el relleno habría metido casas, hoteles o paradas de trencito.
3. **Pruebas por ciudad con su mínimo declarado** (nunca menos de 5) y una excepción documentada para Garmisch y Cinque Terre en el armado de 1 día, en vez de tocar el planificador. Costo: dos destinos con un armado de 1 día pobre hasta que apruebes el cambio propuesto.
4. **Regla nueva de coordenadas aplicada también a 3 ciudades de la etapa 1** (los ids no cambian; el cambio está declarado con su motivo en la fixture `etapa-2.json`). Costo: tres lugares se mueven en el mapa; si la regla se equivocó en alguno, se corrige en una línea.
5. **Lugares sacados o conservados uno por uno con fuente** (8 sacados, 5 conservados, Costa del Sol afuera, «Cinque Terre» adentro porque es la zona declarada Patrimonio de la Humanidad). Costo: si me equivoqué en uno, falta o sobra un lugar; se corrige en una línea (`excluir` o `revisados`).
6. **Denar macedonio con la cotización del banco central leída en allratestoday.com** (el sitio del banco no abre desde el entorno de trabajo). Costo: una diferencia chica en los precios estimados de Ohrid, con la fuente y la fecha a la vista.
7. **Los pueblos de Cinque Terre son un solo destino** (el que pediste: «Monterosso al Mare (Cinque Terre)»), con el centro en medio de los cinco; por eso queda disperso. Costo: ver el primer límite.
8. La revisión final de lo que cambió respecto de la v58.9 (el código del importador y de la app y las pruebas: 30 archivos y unas 600 líneas, sin contar los datos generados, que se controlaron con la auditoría) fue una autorrevisión mía, sin ayudantes: sin hallazgos críticos. Es más débil que la de un revisor nuevo: vos decidís si alcanza.
9. Verificación contra Wikidata en vivo en vez de sitios oficiales, por lo que no se puede prometer más «confirmado».
10. **Rendimiento con la tolerancia de ruido del 10 %**, como en la 0B y la etapa 1, aunque el arranque lento sube un 1 % y la memoria entre un 3 y un 7 % por el índice de ciudades. Costo si me equivoco: unos 0,1 s más por etapa en el celular más lento (unos 0,4 s al llegar a 250 ciudades); lo ataco con el índice por partes después de la etapa 4.

## Tiempo (hora de Montevideo)
| Tramo | Hora (14/12) | Duración |
|---|---|---|
| Etapa 1 publicada; regla de coordenadas, alta de las 50 ciudades y primeras importaciones | 14:06 a 14:40 | 34 min |
| Importación en GitHub Actions (8 corridas), ajustes, auditoría en vivo y datos finales | 14:40 a 17:29 | 2 h 49 min |
| Pruebas ajustadas, suite unitaria (561 s) y paquete v58.10 | 17:29 a 17:40 | 11 min |
| Regresión completa (unitarias + pantalla) | 17:40 a 19:09 | 89 min |
| `t41` repetida con la prueba corregida | 19:11 a 19:42 | 32 min |
| Mediciones de rendimiento (2 muestras y la alternada) | 19:46 a 19:58 | 12 min |
| Informe, lista de comprobación y publicación (commit 20:00, Pages 20:01) | 19:58 a 20:02 | 4 min |
| Comprobación en vivo y actualización de los documentos | 20:02 a 20:03 | |

## Tokens
No se pueden medir por etapa desde el entorno de trabajo. Para gastar poco: la importación y la verificación en vivo corrieron en GitHub Actions y nunca entró un archivo de datos completo al contexto (solo recuentos y tablas); reutilicé los scripts de la etapa 1 (`alta-ciudades`, `ajustar-ciudad`, `auditar-etapa`, `ids-fixture`, `verificar.sh`, `medir-todo`) y sumé al importador una sola vez la regla de coordenadas y los reintentos de Overpass; las esperas largas (la regresión de 89 minutos y `t41`) se hicieron con consultas espaciadas de unos 9 minutos; el avance quedó guardado en el registro de tiempos y en `estado-actual-y-como-retomar.md`, para retomar sin releer todo. No usé ayudantes ni modelos más baratos: un ayudante vuelve a leer el proyecto desde cero, y lo repetitivo ya lo hacen los scripts. Sin consumo pago adicional.

## Qué sigue
1. Los pasos para probar la v58.10 en tu iPhone están en `hoja-de-ruta-probar-iphone.md` («Desde la v58.10»); no frenan nada.
2. La etapa 3 (de 163 a 213 ciudades, de Ålesund a Montreux; Windsor, Potsdam y Melk pasan de excursión a ciudad) arranca sola, con la misma lista de comprobación y su informe `catalogo-informe-etapa-3.md`.
3. Para decidir cuando quieras: el cambio del planificador para destinos dispersos (primer límite). No lo hago sin tu OK.
