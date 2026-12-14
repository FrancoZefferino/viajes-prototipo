# Informe de la etapa 1 — v58.9 «50 ciudades más (113 en total)»

14/12/2026, 14:08 (Montevideo). **Estado: PUBLICADA en belanco.app el 14/12 a las 14:04** (commit f391fbe en `main`; versión anterior, para volver atrás: v58.8, commit e5b5e1b). Se publicó sola, sin pedirte permiso, porque cumplió los 12 puntos de `plan-250-ciudades.md` §13.3 (tabla más abajo), como autorizaste el 13/12 a las 23:08; tu «Todo ok» del 14/12 a las 07:39 fue la confirmación de la 0B que habilitaba las etapas. Este informe estaba guardado en el Proyecto desde las 14:03, antes de publicar. El trabajo estuvo en la rama `etapa-1` (último commit d5f0913); en `main` entró como un solo commit con exactamente el mismo contenido probado.

## En una frase
Belanco pasa de 63 a 113 ciudades (de 30 a 36 países): 50 ciudades nuevas, de Pisa a Ronda, con 1.961 lugares, más 3 lugares nuevos en Viena que pediste. El catálogo suma 6.858 lugares.

## Qué cambia para vos
- 50 ciudades nuevas en el selector, agrupadas por país. Países nuevos: Albania, Bulgaria, Eslovaquia, Luxemburgo, Mónaco y Serbia.
- Seis excursiones que ya existían ahora también son ciudad: Toledo, Segovia, Girona, Sintra, Dresde y Bratislava. La ficha de la excursión tiene un botón «Ver [ciudad] como destino»; los viajes guardados con la excursión siguen igual.
- Viena: Rathauspark, Burggarten y la pista de patinaje Wiener Eistraum (solo en diciembre y febrero: ver límites).
- Precios en la moneda local también en las ciudades de libra (6), de franco suizo (5), de lek albanés (Tirana) y de dinar serbio (Belgrado).
- Orden de países: los nuevos (Bulgaria, Albania, Eslovaquia, Serbia, Luxemburgo y Mónaco) van después de Rumania y Bosnia queda última, como en tu ejemplo.
- No cambia: el diseño, el planificador, Supabase ni las cuentas. Sin costo y sin cuentas nuevas.

## Los 13 puntos del plan

**1. Ciudades incorporadas (50) y 2. lugares por ciudad**
- **España** (9): Palma de Mallorca 55, Toledo 44, Córdoba 31, Bilbao 41, Segovia 30, Salamanca 30, Girona 29, Santiago de Compostela 29, Ronda 30 (13 de OSM)
- **Italia** (8): Pisa 33, Sorrento 28 (17 de OSM), Turín 58, Amalfi 25 (12 de OSM), Taormina 22 (14 de OSM), Catania 31, Génova 75, Bari 30 (2 de OSM)
- **Reino Unido** (6): Oxford 30, Glasgow 55, Bath 30, Mánchester 44, Liverpool 37, Cambridge 30
- **Suiza** (5): Interlaken 30 (22 de OSM), Ginebra 54, Zermatt 16 (8 de OSM), Berna 37, Basilea 37
- **Alemania** (4): Núremberg 50, Heidelberg 30, Dresde 62, Fráncfort 54
- **Grecia** (4): Santorini (Fira) 20 (2 de OSM), Rodas 30, La Canea 30 (12 de OSM), Salónica 55
- **Francia** (3): Cannes 30 (15 de OSM), Annecy 30 (15 de OSM), Colmar 30 (14 de OSM)
- **Países Bajos** (3): Róterdam 53, La Haya 34, Utrecht 30
- **Albania** (1): Tirana 37 · **Austria** (1): Hallstatt 20 (10 de OSM) · **Bulgaria** (1): Sofía 55 · **Eslovaquia** (1): Bratislava 74 · **Luxemburgo** (1): Luxemburgo 43 · **Mónaco** (1): Mónaco 30 (5 de OSM) · **Portugal** (1): Sintra 30 (19 de OSM) · **Serbia** (1): Belgrado 113

«De OSM» = lugares con nombre de OpenStreetMap que completan las ciudades chicas donde Wikidata no alcanza. Ocho ciudades quedan con menos de 30 lugares porque son los que tienen sentido, y no se rellenó con dudosos: Zermatt 16, Santorini 20, Hallstatt 20, Taormina 22, Amalfi 25, Sorrento 28, Girona 29 y Santiago de Compostela 29 (hay precedente: Kotor 22, Lucerna 28).

**3. Total de lugares.** 1.961 en las 50 ciudades (1.781 de Wikidata y 180 de OpenStreetMap) más 3 en Viena: 1.964 nuevos. El catálogo pasa de 4.894 a 6.858.

**4. Caminatas y excursiones.** No se armaron paseos a pie a mano para las ciudades nuevas (los recomendados que ya existían siguen; en una ciudad sin paseos, «Incluir paseos a pie» queda desactivado y lo explica, y se puede «Crear paseo a pie» desde cualquier lugar). Excursiones: las 6 de arriba también son ciudad, con su id viejo intacto (`t52`: 33 comprobaciones; y `catalogo`). Las otras 8 (Potsdam, Padua, Cascais, Évora, Kutná Hora, Český Krumlov, Melk y Windsor) llegan con sus ciudades en las etapas 2 a 4.

**5. Fuentes** (todo bajado el 14/12/2026)
- Wikidata (CC0): nombre, coordenadas, descripción y qué tan famoso es el lugar (en cuántos idiomas tiene artículo): 1.781 lugares.
- OpenStreetMap (ODbL): 180 lugares con nombre y las etiquetas `opening_hours`, `fee` y `charge`, de donde sale lo «confirmado».
- Estimados: horarios y precios típicos por tipo de lugar (museo, iglesia, castillo…), con los precios llevados a la moneda local según la cotización del BCE del 11/12/2026 (lek y dinar: banco central de cada país, con su fecha).
- Viena: 3 lugares escritos a mano; el horario del Burggarten está verificado con wien.info (fuente y fecha en la ficha); de la pista, las fechas y precios de 2026 van en su ficha, sin marcarlos como confirmados.
- No se usó Google Places ni servicios parecidos, ni se leyeron sitios oficiales uno por uno (muchos bloquean consultas automáticas).

**6. Precios** (1.932 lugares con precio): confirmados 7 %, estimados 54 %, sin dato 40 %. De los principales (965): 8 / 52 / 40. Un precio «sin dato» nunca se muestra como «Gratis».

**7. Horarios** (1.961 lugares): confirmados 20 %, estimados 75 %, sin dato 5 % (rotulados como tales, nunca como «24 h»). De los principales (970): 25 / 70 / 5. Principales = los 20 más famosos de cada ciudad (10 en los pueblos: Santorini, Zermatt y Hallstatt).

**8. Pendiente de verificar.** Nada pendiente en la auditoría final.
- Los 1.781 lugares de Wikidata se volvieron a pedir a Wikidata en vivo (14/12, GitHub Actions) y se compararon coordenadas (a menos de 150 m), nombre, fecha de fin y páginas de desambiguación: 0 diferencias pendientes (ninguna entre los 900 lugares principales de Wikidata) y 9 ya revisadas y conservadas (abajo). Muestra de 10 lugares al azar por ciudad (494 lugares): 2 con diferencias, 0,4 %, los dos entre los 9 revisados y conservados.
- Lo «confirmado» se controló contra la etiqueta de OpenStreetMap que lo respalda: 0 «confirmado» sin fuente. El informe de datos por ciudad dice «nada raro que revisar» en 112 de las 113 ciudades; en la otra (Basilea) queda la central de Birsfelden, abierta desde las 05:00 según OpenStreetMap, ya revisada.
- **69 candidatos sacados**, cada uno con su motivo en `scripts/importador/ciudades.mjs`: 44 al armar cada ciudad (25 de OpenStreetMap y 19 de Wikidata: hoteles, restaurantes con reserva, clubes de playa, antenas, rutas como el Camino de Santiago, cumbres de alpinismo, un colegio privado…) y 25 por la verificación en vivo, porque Wikidata los da por terminados (entre paréntesis, el año de fin) o estaban repetidos: Bishop's Castle (Glasgow, 1789), Centre pour l'image contemporaine (Ginebra, 2010), sinagoga Adass Jisroel (Núremberg, 1938), mausoleo de Dimitrov (Sofía, 1999), monumento a María Teresa (Bratislava, 1921), zoo Belle Vue (Mánchester, 1977), Cavern Mecca (Liverpool, 1984), las iglesias Westerkerk, Provenierskerk, Stieltjeskerk y Zuiderkerk (Róterdam), abadía de Altmünster (Luxemburgo, 1543), Museo del 4 de julio (Belgrado, 2003), cementerio judío (Salónica, 1942), muralla de Santiago (hacia 1900), Thurn und Taxis, la sinagoga principal y el cementerio de Rat-Beil-Straße (Fráncfort), priorato Blackfriars (Cambridge, 1538), castillo de Vredenburg y Mariakerk (Utrecht), Teatro Nacional (Tirana, 2020), Museo del Bandolero (Ronda, 2020) y dos de Palma (uno repetido y otro disuelto en 1835).
- **9 lugares con diferencias, revisados y conservados** (motivo en `scripts/importador/revisados.mjs`): Abadía de Bath, Laurenskerk (Róterdam), Frauenkirche y Kreuzkirche (Dresde) y Goetheturm (Fráncfort), donde Wikidata anota el fin del edificio original pero lo que se visita hoy existe y está abierto; dos monasterios en ruinas de Heidelberg; Colegio de Fonseca (Salamanca); central de Birsfelden (Basilea, abierta desde las 05:00 según OpenStreetMap).
- **4 coordenadas corregidas** a mano: Women's Library (Glasgow, 1,4 km), Museo diocesano (Bari, 341 m), Therasia y Red Beach (Santorini, 542 y 152 m). Causa de fondo: Wikidata trae dos coordenadas para el mismo lugar y la bajada tomaba una al azar; en la etapa 2 la bajada pasa a pedir todas y elegir la más precisa.
- Liverpool: se dejó afuera el submarino U-534 (su exhibición en Birkenhead cerró en 2020 y no confirmé que reabriera).

**9. Pruebas realizadas**
- Regresión completa (`verificar.sh todo --forzar`, 14/12, 77 minutos, 92 corridas, nada salteado): 9.436 comprobaciones bien y 1 falla, de una prueba y no de la app (punto 10). Corregida esa prueba y repetida, y sumada la prueba sin internet de las 50 ciudades, el resultado final es: unitarias **54 grupos y 4.625 comprobaciones, 0 fallas** (base v58.8: 50 y 3.540); pantalla **38 archivos y 4.816, 0 fallas y 0 errores de página** (base: 37 y 4.011). Total **9.441** contra 7.551.
- Nuevas: `catalogo` (729: radio y país, planes de 1, 3 y 5 días, lugares cerrados, recorridos posibles, «Solo gratuitas», copia de seguridad y enlace de cada una de las 50, los 5 viajes mixtos y las 6 excursiones), `destino` (7), `verificar` (37, la verificación contra Wikidata en vivo), `ajustar-ciudad` (7) y, de pantalla, `t52` (33: el botón «Ver [ciudad] como destino» de las 6 excursiones). Ampliadas: `importador` (328), `t41` (1.562: las 100 ciudades que se cargan de a una —todas menos las 13 primeras— una por una en el navegador) y `t30` (80: las 50 ciudades abren sin internet, una por una, con su viaje).
- Viajes mixtos: Madrid–Toledo–Córdoba–Sevilla, Londres–Oxford–Bath, Lisboa–Sintra–Oporto, Roma–Pisa–Florencia y Niza–Mónaco–Cannes: 5 de 5.
- GitHub Actions (`pruebas.yml`: pruebas unitarias, `docs/ciudades` idéntico al regenerarlo, control de claves): verde sobre 33340f6, 7a087c9 y d5f0913 (el último commit; 7 minutos). Control de claves: 153 archivos, 0 coincidencias. Reconstruir el paquete no cambia ningún archivo de `docs/`.

**10. Errores encontrados y corregidos**
- Lugares que ya no existen o repetidos (los 25 de arriba) y 4 coordenadas imprecisas.
- El Madrid Arena aparecía en Bilbao (Wikidata con coordenadas mal cargadas): excluido, y el verificador ahora marca los lugares cuya descripción nombra otra ciudad del catálogo.
- Descripciones con un «in» en inglés («iglesia in Pisa») y marcas de wiki («[[Cannes]]»): el importador las limpia (con pruebas).
- La auditoría marcaba como diferencia los nombres «Casco antiguo de …»: corregido con prueba.
- Dos lugares de horario corto (por ejemplo 14 a 17) con visita de 90 minutos caían el mismo día y el armado no puede cumplir con ambos (límite del motor): la visita estimada ahora no pasa de un tercio del horario conocido. En los 150 armados de prueba de las ciudades nuevas bajó de 4 armados con el problema a 0.
- Pruebas con valores del catálogo viejo: 17 fallas unitarias y, en la primera pasada de pantalla, 39 (nombres de ciudad buscados por texto parcial —ahora por nombre exacto—, la versión 58.8 escrita fija, monedas, cantidades y orden de países, y el límite de 15 minutos de `t41` con 100 ciudades). Eran expectativas viejas, ninguna falla de la app (salvo `t48`, intermitente: ver más abajo); se corrigieron y se repitieron.
- En la pasada completa final hubo **1 falla**: `t41` pedía al menos 20 lugares por ciudad y Zermatt tiene 16 a propósito. Corregí la expectativa (cada ciudad chica se mide con su mínimo) y repetí `t41` entera: 1.562 de 1.562. Como cambió solo una prueba y no la app ni los datos, no repetí toda la regresión (igual que en la 0B).
- Un hueco de mis pruebas: §13.3 pide abrir sin conexión **todas** las ciudades nuevas y lo había probado solo en Toledo y Pisa; agregué las 50 una por una (`t30`: 80 de 80).
- `t48` falló una vez en la pasada de diagnóstico (botones de alto 0, intermitente) y no volvió a fallar (58 de 58 en la final); no encontré su causa y, si vuelve a aparecer, la investigo a fondo; `t52` esperaba un texto que cambia mientras cargan las fotos: ahora espera a que se estabilice.

**11. Impacto en el rendimiento** (celular lento simulado: CPU ×4 y red de 200 KB/s con 150 ms de latencia; mediana de 5 corridas; 0 errores de página)

| Escenario | v58.8 | v58.9 |
|---|---|---|
| `app.js` | 595.608 caracteres (582 KiB, gzip 201) | 612.470 (598 KiB, gzip 207) |
| Celular lento, sin viaje | 11,25 s · 14,2 MB | 11,21 s · 14,7 MB |
| Celular lento, viaje a Roma | 11,23 s · 15,2 MB | 11,23 s · 15,2 MB |
| Celular lento, 3 ciudades | 11,56 s · 15,3 MB | 11,52 s · 15,0 MB |
| CPU ×4 con buena red, Roma | 0,89 s | 0,76 s |
| Computadora normal, Roma | 335 ms | 296 ms |
| Abrir todas las ciudades en Node | 64,1 ms · 7,2 MB (63) | 75,7 ms · 9,9 MB (113) |
| Buscar en el selector (Node) | 0,064 ms (63) | 0,102 ms (113) |

- El archivo principal crece 16.862 caracteres (+2,8 %): es el índice de ciudades (unos 340 caracteres por ciudad, ≈ 120 bytes comprimidos); los lugares no están en el archivo principal. Las 50 ciudades nuevas pesan 285 KB sin comprimir y 90 KB comprimidas (de 0,7 KB la menor, Zermatt, a 4,7 KB la mayor, Belgrado; mediana 1,6 KB) y solo se baja la que se usa. Las 113 juntas: 1.139 KB.
- Armado automático (50 ciudades, tope de 0,8 s de la prueba; en la app 2,2 s): 1 día, mediana 149 ms y máximo 519 ms; 3 y 5 días tocan el tope (mediana 778 y 795 ms, máximo 805), como cualquier ciudad grande: el planificador no cambió y las nuevas tienen como mucho 113 lugares (las viejas, hasta 120).
- Veredicto: el arranque y la memoria no son peores que la v58.8 (tolerancia de ruido del 10 %); no entra ningún dato de lugares al archivo principal. Proyección: a 250 ciudades el archivo principal sumaría unos 63 mil caracteres más que hoy (≈ +10 %); después de la etapa 4 propongo cargar también el índice por partes.

**12. Consumo de APIs.** Wikidata (SPARQL) y OpenStreetMap (Overpass) solo desde GitHub Actions: 12 corridas del importador (11 bien y 1 cancelada) y unos 86 minutos; gratis (repositorio público con ejecutores estándar); Overpass se saturó varias veces y hubo que repetir tandas (3 corridas de horarios). La app en uso no hace llamadas nuevas: lek y dinar tienen cotización fija de referencia y no se piden. Ningún servicio pago.

**13. Versión y commit.** v58.9, commit f391fbe en `main` (14/12, 14:04), con el mismo árbol de archivos que el último commit de la rama `etapa-1` (d5f0913). Punto bueno anterior: v58.8, e5b5e1b.

## Lista de comprobación de §13.3

| # | Criterio | Resultado |
|---|---|---|
| 1 | Pruebas automáticas | 9.441 comprobaciones, 0 fallas, 0 errores de página (base 7.551) |
| 2 | Pruebas por ciudad nueva (las 50) | `catalogo`, `datos`, `estados`, `ids`, `t41` y `t30`: todas pasan |
| 3 | Viajes mixtos y excursiones | 5 de 5 y las 6 excursiones |
| 4 | Ids estables | ninguno de la v58.7 cambió; fixture `etapa-1.json` guardada |
| 5 | Datos honestos | 0 «confirmado» sin fuente; ningún «Gratis» ni «24 h» por dato desconocido; informe por ciudad revisado |
| 6 | Verificación de principales | 970 principales (20 por ciudad, 10 en pueblos) contra Wikidata en vivo y OpenStreetMap; porcentajes reales arriba |
| 7 | Rendimiento no peor | cumplido (arranque 11,21 s contra 11,25 s; memoria +3,5 %) |
| 8 | Sin conexión | `sw`, `warm`, `cargar` y `t30` (las 50 ciudades, una por una) |
| 9 | Claves | 0 coincidencias en 153 archivos |
| 10 | Informe guardado antes de publicar | guardado en el Proyecto a las 14:03, antes del commit de las 14:04 |
| 11 | Un commit por etapa, con el anterior anotado | f391fbe es el único commit de la etapa en `main`; el anterior bueno es e5b5e1b |
| 12 | Comprobación en vivo | hecha a las 14:06: `sw.js` con VERSION 58.9 y `app.js?v=58.9` y `style.css?v=58.9` en su lista; `app.js?v=58.9` de 612.470 caracteres (igual al local) con el índice de las ciudades nuevas; archivos de Pisa (33 lugares), Belgrado (113) y Viena (con Rathauspark, Burggarten y Wiener Eistraum). No hay navegador conectado para abrir una ciudad nueva en belanco.app: eso se probó antes, con las mismas pruebas, sobre exactamente estos archivos servidos en local; la confirmación en tu iPhone queda en `hoja-de-ruta-probar-iphone.md` |

## Límites conocidos (no corregidos)
- **Wiener Eistraum**: se ofrece en diciembre y febrero (`months: [12, 2]`). La pista chica del mercado navideño va del 13/11/2026 al 6/1/2027 y la grande del 22/1 al 7/3/2027, así que un viaje de enero o de marzo no la ofrece aunque esté abierta. Con fechas exactas hace falta una función nueva del armado («eventos de temporada»), que toca el motor: queda para después de la etapa 4 y con tu OK.
- **Motor del armado**: puede juntar en un día dos lugares de ventana horaria corta. En las 63 ciudades viejas, 2 de 189 armados; en las nuevas, 0 de 150 después del tope de visita. El cambio recomendado («respetar la capacidad horaria del día», en `autoplan.js`) no se hizo: necesita tu OK.
- **Poco «confirmado»**: horarios 20 % y precios 7 %. El resto está rotulado «estimado» o «sin dato». Subirlo exige consultar sitios oficiales uno por uno, y muchos bloquean consultas automáticas.
- Los archivos de las ciudades que ya tenías guardadas se conservan al actualizar; las nuevas se guardan la primera vez que las usás con internet. Viena cambió (3 lugares nuevos): su archivo se baja de nuevo la primera vez.

## Cómo volver atrás
Publicar un `git revert` del commit de la etapa en `main` (nunca reescribir la historia ni forzar). El punto bueno anterior es la v58.8, commit e5b5e1b. Es una propuesta, todavía no la probamos en vivo.

## Decisiones que tomé (con lo que costaría si me equivoco)
1. Mínimos honestos en ciudades chicas (8 ciudades con menos de 30 lugares) en vez de rellenar: pediste 30 a 50 por ciudad chica. Costo: menos lugares de lo pedido; el relleno habría metido dudosos.
2. Completé las ciudades chicas con lugares con nombre de OpenStreetMap (180), que entran por lo que dicen sus etiquetas (Wikipedia, Wikidata, patrimonio, turismo); ruinas, sitios arqueológicos y cuevas sin esas etiquetas no entran. Costo: se pierde algún sitio real sin etiquetas.
3. Tope de visita de un tercio del horario conocido (mínimo 15 minutos), en vez de tocar el motor. Costo: visitas más cortas de lo real en lugares de horario corto.
4. 69 candidatos sacados y 9 conservados con motivo anotado. Costo: si me equivoqué en uno, falta o sobra un lugar; se corrige en una línea (`excluir` o `incluir`).
5. Las coordenadas se corrigieron a mano para 4 lugares y la causa de fondo se arregla en la etapa 2 (es del importador, no del motor ni de la app).
6. Orden de países nuevos por cuánta gente los visita (mi criterio) con Bosnia última. Costo: el orden real por clics sigue pendiente.
7. Viena: Wiener Eistraum por meses (diciembre y febrero) en vez de fechas exactas; lo exacto queda como función aparte, después de la etapa 4.
8. La prueba de las 100 ciudades declara su tiempo máximo (7.200 s) en su encabezado y `verificar.sh` lo respeta; la regresión completa dura 77 minutos (antes 64).
9. La falla de `t41` y las expectativas viejas se corrigieron en las pruebas (no en la app) y solo se repitió lo que cambió; costo: no hay una segunda pasada completa idéntica.
10. La revisión final del código (≈ 800 líneas en 22 archivos, sin datos ni pruebas) fue una autorrevisión mía, sin ayudantes: sin hallazgos críticos; corregí un comentario duplicado. Es más débil que un revisor nuevo: vos decidís si alcanza.
11. Verificación contra Wikidata en vivo en vez de sitios oficiales, por lo que no se puede prometer más «confirmado».

## Tiempo (hora de Montevideo)
| Paso | Fin | Minutos |
|---|---|---|
| Consulta de Viena, alta de las 50 ciudades y configuración (desde 07:39) | 08:04 | 25 |
| Descarga de Wikidata y clases | 08:16 | 12 |
| Módulo de lugares de OpenStreetMap y su descarga | 08:54 | 38 |
| Descarga de horarios y precios (3 tandas, Overpass saturado) | 09:40 | 46 |
| Verificación en vivo, auditoría, limpieza y pruebas de datos | 10:26 | 46 |
| Pasada de diagnóstico de pantalla y arreglo de pruebas | 11:50 | 84 |
| Regresión completa final | 13:11 | 81 |
| `t41` repetida | 13:34 | 23 |
| Mediciones, prueba sin conexión de las 50, informe | 14:03 | 29 |
| Commit único, publicación y comprobación en vivo | 14:06 | 3 |

Total de la etapa: 6 h 27 min (de 07:39 a 14:06), de las cuales ≈ 2 h 40 corrieron las regresiones (sin que yo trabajara en paralelo en nada pesado).

## Tokens
No se pueden medir por etapa desde el entorno de trabajo. Para gastar poco: la importación y la verificación corrieron en GitHub Actions (nunca entró un archivo de datos completo al contexto, solo recuentos y tablas), reutilicé scripts (`alta-ciudades`, `ajustar-ciudad`, `auditar-etapa`, `verificar.sh`, `medir-todo`), consulté el plan con búsquedas en vez de releerlo y no usé ayudantes ni modelos más baratos (no hubo tareas simples que un script no resolviera). Lo que más pesa son las esperas largas de las regresiones (≈ 2 h 40 en total), que se hicieron con pocas consultas.

## Qué sigue
1. Los pasos para probar la v58.9 en tu iPhone están en `hoja-de-ruta-probar-iphone.md` («Desde la v58.9»); ya no frenan nada.
2. La etapa 2 (de 113 a 163 ciudades, de Positano a Ohrid) arranca sola, con la misma lista de comprobación y su informe `catalogo-informe-etapa-2.md`. Antes corrijo en el importador la elección de coordenadas de Wikidata (causa de las 4 correcciones a mano de esta etapa).
