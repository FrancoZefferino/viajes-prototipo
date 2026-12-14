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
  Q547717: 'Goetheturm (Fráncfort): la torre original se quemó en 2017; la nueva, de 2020, está en el mismo lugar y abierta',
};
