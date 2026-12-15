// Diferencias contra Wikidata en vivo que ya se miraron una por una y se DEJAN: la auditoría (scripts/dev/auditar-etapa.mjs) las muestra aparte, con su motivo,
// y no las cuenta como pendientes. Clave: número de Wikidata. Para sumar una, el motivo tiene que explicar por qué el lugar se puede visitar hoy.
export const REVISADOS = {
  // etapa 1 (14/12/2026): Wikidata anota el fin de la institución o del edificio original, pero lo que se visita existe
  Q334399: 'Abadía de Bath: Wikidata anota el fin del monasterio (1539); la iglesia sigue abierta y es el principal monumento de la ciudad',
  Q922407: 'Laurenskerk (Róterdam): se destruyó en el bombardeo de 1940 y se reconstruyó; está abierta',
  Q157229: 'Frauenkirche (Dresde): se destruyó en 1945 y se reconstruyó (2005); está abierta',
  Q301607: 'Kreuzkirche (Dresde): se destruyó en 1945 y se reconstruyó; está abierta',
  Q1930209: 'Michaelskloster (Heidelberg): ruinas visitables (OpenStreetMap: historic=ruins, abierto de miércoles a domingo)',
  Q2344391: 'Stephanskloster (Heidelberg): ruinas (OpenStreetMap: historic=ruins, tourism=attraction)',
  Q5142855: 'Colegio de Fonseca (Salamanca): terminó el colegio mayor en 1780; el edificio sigue en pie y OpenStreetMap trae su horario',
  Q1786069: 'Central de Birsfelden (Basilea): 05:00–22:00 es el horario explícito de OpenStreetMap (paso público sobre la represa del Rin)',
  // etapa 2 (14/12/2026): la dirección oficial confirma la coordenada guardada
  Q675617: 'Archivo Literario Suizo (Berna): sigue en Hallwylstrasse 15, en la Biblioteca Nacional junto a la parada Helvetiaplatz (nb.admin.ch); la coordenada guardada está ahí y la que Wikidata trae hoy cae 1 km al oeste. Se consulta con cita (lunes a viernes, 10 a 17)',
  Q547717: 'Goetheturm (Fráncfort): la torre original se quemó en 2017; la nueva, de 2020, está en el mismo lugar y abierta',
  // etapa 2 (14/12/2026): Wikidata anota el fin del edificio o de la institución original, pero lo que se visita existe
  Q9054457: 'Palacio de Cnosos (Heraclión): Wikidata anota la destrucción del palacio minoico (hacia 1370 a. C.); el sitio arqueológico se visita y es el principal de la ciudad',
  Q2942427: "Catedral de San Pedro de Aleth (Saint-Malo): Wikidata anota el fin de la catedral (1255); quedan las ruinas consolidadas de la Cité d'Aleth, sitio arqueológico protegido (Mérimée PA00090800)",
  Q324769: 'Iglesia rusa de San Nicolás (Stuttgart, Seidenstraße 69): Wikidata anota 1944 (daños de guerra); se reconstruyó, está en uso, la turística de Stuttgart la lista (stuttgart-tourist.de) y hay visitas guiadas',
  Q1262213: 'St. Martini (Bremen): los daños de 1944 se repararon tras la guerra; está en uso y abre en el Día del Patrimonio (denkmalpflege.bremen.de, 2024)',
  Q275639: 'Cinque Terre (Monterosso): zona Patrimonio de la Humanidad; la descripción de Wikidata nombra a La Spezia solo como provincia',
  // etapa 3 (14/12/2026): Wikidata anota el fin de la institución o del edificio original, o los daños de la guerra, pero lo que se visita existe
  Q116939: 'Museo de Stavanger (Muségata 16): Wikidata anota 2010, cuando pasó a formar parte de Museum Stavanger (MUST); el museo sigue abierto de martes a domingo (OpenStreetMap: Tu-Su 11:00-16:00; fjordnorway.com)',
  Q372141: 'Gamla Älvsborg (Gotemburgo): Wikidata anota el fin del castillo medieval; quedan las ruinas del castillo renacentista junto al puente de Älvsborg, de acceso libre (OpenStreetMap: opening_hours 24/7, fee no, tourism yes; elfsborgsfastning.se/gamla-elfsborg)',
  Q289298: 'Solberga kloster (Visby): Wikidata anota el fin del monasterio (1404); quedan los muros y terraplenes del convento junto al tribunal, a pie del centro y de acceso libre (Länsstyrelsen Gotland: visby-solberga-kloster; Naturkartan: fornlämning)',
  Q1426965: 'Abadía de Santa María (York): Wikidata anota la disolución de la abadía (1539); las ruinas se ven en los Museum Gardens, junto al Yorkshire Museum',
  Q17530596: 'Holy Trinity Micklegate (York): Wikidata anota la disolución del priorato (1538); la iglesia sigue en uso y trata de abrir todos los días de 10 a 15 (achurchnearyou.com/church/18962)',
  Q334303: 'Abadía de San Agustín (Canterbury): Wikidata anota la disolución de la abadía (1538); las ruinas son un sitio de English Heritage y parte del Patrimonio de la Humanidad, con museo, y se visitan',
  Q747856: 'Catedral de Llandaff (Cardiff): Wikidata anota los daños de la bomba de 1941; se reconstruyó y es una catedral en uso, abierta a los visitantes',
  Q2361738: 'Catedral de St Andrews: Wikidata anota el fin del culto (1560, la Reforma); quedan las ruinas, cuidadas por Historic Environment Scotland, con su museo y la torre de St Rule, y se visitan',
  Q695065: 'Marienkirche (Lübeck): se destruyó en el bombardeo de 1942 y se reconstruyó; está en uso y abierta',
  Q3916007: 'Catedral de Lübeck: el bombardeo de 1942 destruyó parte del edificio y se reconstruyó; está en uso y abierta',
  Q896458: 'Petrikirche (Lübeck): se destruyó en 1942 y se reconstruyó; hoy es una iglesia de uso cultural con mirador en la torre y está abierta',
  Q314088: 'Garnisonkirche (Potsdam): la iglesia se destruyó en 1945 y se demolió en 1968; la torre reconstruida se inauguró el 22/8/2024 y se visita desde el 23/8/2024, con exposición y mirador a 57 m (visitberlin.de; evangelisch.de)',
  Q573737: 'Nikolaikirche (Potsdam): los daños de 1945 se repararon tras la guerra; está en uso y abierta, con mirador en la cúpula',
  Q5924: 'Catedral de Bamberg: Wikidata anota el incendio de 1081 de la primera catedral; la actual (consagrada en 1237) está abierta y es el principal monumento de la ciudad',
  Q260633: 'San Emerano (Ratisbona): Wikidata anota la secularización de la abadía (1803); la basílica es iglesia parroquial y el palacio Thurn und Taxis, en el antiguo monasterio, se visita',
  Q457320: 'Niedermünster (Ratisbona): Wikidata anota la disolución del convento (1803); la iglesia sigue en uso (Dompfarrkirche) y las excavaciones romanas y altomedievales bajo la iglesia se visitan con reserva (tourismus.regensburg.de: document Niedermünster)',
  // etapa 3 (14/12/2026): la descripción de Wikidata nombra el cantón de Berna, no la ciudad
  Q675392: 'Mürren (Lauterbrunnen): la descripción de Wikidata dice «Oberland de Berna», que es la región del cantón de Berna, no la ciudad de Berna',
  // etapa 4 (15/12/2026): Wikidata anota el fin de la institución, del edificio original o los daños de 2004, pero lo que se visita existe
  Q4281383: 'Sinagoga de Maribor: Wikidata anota el fin de la sinagoga medieval (1501, la expulsión de los judíos); hoy es museo y centro cultural, abierto de lunes a viernes de 8 a 16 y con entrada (OpenStreetMap: tourism=museum, opening_hours, fee=yes; sinagogamaribor.si)',
  Q16116808: 'Fortaleza Barone o Šubićevac (Šibenik): Wikidata anota solo el año 2000, no un derribo; la fortaleza se visita, con horario por temporada y entrada de pago (OpenStreetMap: historic=castle, opening_hours, fee=yes)',
  Q12644027: 'Fortaleza de San Juan (Šibenik): Wikidata anota solo el año 2000, no un derribo; está en el cerro sobre el casco antiguo y OpenStreetMap la marca como fortaleza de acceso libre (historic=castle, fee=no)',
  Q3132366: 'Iglesia del Santo Salvador (Prizren): Wikidata anota 2004, el incendio de los disturbios de marzo; la iglesia (c. 1330) se conservó y se restauró en 2010 (Blago Fund: Holy Savior Church); se ve junto a la fortaleza y el interior puede estar cerrado',
  Q3065266: 'Iglesia de San Nicolás (Prizren): Wikidata anota 2004, el vandalismo de los disturbios; se restauró desde 2005 con apoyo de la Unión Europea (Wikipedia: Church of St. Nicholas, Prizren); Wikidata la ubicaba 1,3 km más allá y se usan las coordenadas de OpenStreetMap (Kisha e Shën Nikollës Tutiqëve); el interior puede estar cerrado',
  Q940447: 'Catedral de San Jorge (Prizren): Wikidata anota 2004, el incendio de los disturbios de marzo; se renovó y es la catedral ortodoxa serbia en uso (Wikipedia: Cathedral of Saint George, Prizren); se ve por fuera y el acceso al interior es limitado (Lonely Planet)',
  Q15265687: 'Catedral patriarcal de la Ascensión (Veliko Tarnovo): Wikidata anota la caída de la ciudad (1393) con la catedral medieval; el edificio actual es la reconstrucción de 1981 en la colina Tsarevets y se visita',
  Q542499: 'Puerta de Santa Catalina (Brașov): Wikidata anota 1827, sin más detalle; la puerta medieval sigue en pie junto a la muralla y se ve y se cruza a pie (OpenStreetMap: historic=city_gate, tourism=attraction)',
  Q481571: 'Sinagoga de la Cigüeña Blanca (Breslavia): Wikidata anota 1968, cuando dejó de ser sinagoga; se restauró (reabrió en 2010) y se visita',
  Q2064095: 'Catedral de Poznań (basílica de San Pedro y San Pablo): Wikidata anota los daños de 1945; se reconstruyó tras la guerra y es la catedral en uso, abierta a los visitantes (OpenStreetMap: sitio web de la catedral)',
  Q52965: 'Colegiata de Santa María Magdalena o «Fara» (Poznań): Wikidata anota 1802 como fin de la colegiata; la iglesia barroca sigue en pie, en uso y se visita',
  // etapa 4 (15/12/2026): Wikidata ubica el lugar lejos de donde está; se usan las coordenadas de OpenStreetMap (mismo número de Wikidata o el mismo nombre)
  Q2525093: 'Villa Favorita (Lugano): Wikidata la ubica en un punto grueso (46° exactos) a 458 m del parque; se usan las coordenadas de OpenStreetMap (leisure=park, mismo número de Wikidata)',
  Q5529123: 'Mezquita de Gazi Mehmed Pasha (Prizren): Wikidata la ubica a 1,2 km del edificio; se usan las coordenadas de OpenStreetMap (building=mosque, mismo número de Wikidata)',
  Q13436034: 'Monasterio de Praskvica (Budva): Wikidata lo ubica a 1,3 km del monasterio; se usan las coordenadas de OpenStreetMap (amenity=monastery, mismo número de Wikidata)',
  Q1501330: 'Museo regional de historia (Plovdiv): Wikidata lo ubica a 690 m del museo; se usan las coordenadas de OpenStreetMap (tourism=museum, lunes a sábado de 9:30 a 18, mismo número de Wikidata)',
};

// Posibles lugares repetidos (posiblesRepetidos en verificar.mjs) que se miraron y son dos lugares distintos, de la etapa 4 (15/12/2026).
// Clave: los dos números de lugar, ordenados y unidos con «|». Valor: por qué no son el mismo. Los que sí eran el mismo (Wildschloss y el Castillo Schalun en Vaduz, el monasterio de
// Santa María en Zadar, Vila Piranesi y el acuario de Piran, el museo Astra y el museo Franz Binder en Sibiu, el Museo de la Farmacia y la Casa Hintz en Cluj-Napoca, el Museo de Arte y el
// Palacio Barroco en Timișoara, la cervecería y el Egon Schiele Art Centrum en Český Krumlov, la Galería Nacional y el hammam de Daut Pasha en Skopie, el Museo de Historia y la Casa Sfatului en
// Brașov, la iglesia de San Francisco y el monasterio de los Menores en Piran, y la «Fortaleza de Kaunas» —el anillo de fuertes— puesta en el castillo) se sacaron de la lista (ciudades.mjs).
export const REPETIDOS_REVISADOS = {
  'Q1792561|osmn3685747206': 'Vaduz: el Kunstmuseum Liechtenstein y la Hilti Art Foundation son dos instituciones con nombre propio, una al lado de la otra',
  'Q972697|osmn4231615562': 'Vaduz: el Postmuseum y el tesoro (Schatzkammer Liechtenstein) son dos museos de la misma calle',
  'Q3670091|osmn5840181054': 'San Marino: la iglesia de San Francisco y el Museo del Sello y la Moneda son dos lugares de la misma calle',
  'Q3064968|osmn1755318129': 'San Marino: la estatua de la Libertad (en la plaza) y el Museo de Armas Modernas son dos lugares',
  'Q37411608|osmn5840181054': 'San Marino: el Museo de la Tortura y el Museo del Sello y la Moneda son dos museos',
  'Q15868125|osmn4137809589': 'Piran: la iglesia de San Pedro y la casa natal de Tartini son dos lugares, uno junto al otro',
  'Q15633517|osmn707125777': 'Piran: la iglesia de Nuestra Señora de la Salud y el faro de la punta son dos lugares en el mismo extremo',
  'osmw1249103228|osmw1249103229': 'Piran: Marija Snežna (Madonna della Neve) y Marija Tolažnica (Madonna della Consolazione) son dos iglesias, con páginas de Wikipedia distintas',
  'Q179523|osmw35273660': 'Poznań: la Plaza Mayor y el Museo Militar de Gran Polonia (en una de sus casas) son dos lugares',
  'Q19558397|osmn3124544659': 'Český Krumlov: el ayuntamiento y el Museo del Derecho de Tortura son dos lugares de la misma plaza',
  'Q12639210|Q2986837': 'Zagreb: la torre Lotrščak (fortaleza del siglo XIII) y el palacio Dverce son dos edificios, cada uno con su número de Wikidata y su ficha',
  'osmn2418992321|osmn4324965014': 'Zadar: el Museo del Vidrio Antiguo y el Museo de las Ilusiones son dos museos con sitio web y horario propios (OpenStreetMap)',
  'Q12284656|osmw313311224': 'Plovdiv: la Casa Lamartine y la Casa Klianti son dos casas museo del casco antiguo (la Klianti tiene su propio número de Wikidata, Q50073497, y su página de Old Plovdiv)',
  'Q26046109|Q26260744': 'Plovdiv: el odeón romano y la biblioteca de Filipópolis son dos ruinas distintas (Wikidata: «odeón romano antiguo» y «biblioteca»)',
  'osmw205197318|osmw205197320': 'Plovdiv: la Casa Georgiadi y la Casa Nedkovich son dos casas museo, cada una con su número de Wikidata (Q29961275 y Q61412843)',
  'Q1501330|Q637043': 'Plovdiv: el Museo Regional de Historia (con la coordenada de OpenStreetMap, ver arriba) y el Museo Arqueológico son dos museos distintos',
  'osmn2634652195|osmn2634652318': 'Brașov: el Museo de Arte (Q18544238) y el Museo de Etnografía (Q1221305) son dos museos, cada uno con su sitio web',
  'osmn3413993784|osmn457951415': 'Pécs: el Museo de la Minería del Mecsek (Q1175250) y el Museo Vasarely (Q1426026) son dos museos con página propia',
};
