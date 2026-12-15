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
};
