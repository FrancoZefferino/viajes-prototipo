// Paseos a pie de Prizren (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-prizren-ljevis-shadervan-liga',
    nombre: 'Prizren: de Nuestra Señora de Ljeviš a la Liga de Prizren',
    wiki: 'Our Lady of Ljeviš',
    anclas: ['b:wd-Q890652', 'osm:w472720148@0.5', 'b:wd-Q6085799', 'b:wd-osmw432380499'],
    desde: 'Nuestra Señora de Ljeviš', hasta: 'Complejo de la Liga de Prizren',
    desc: 'Por el centro viejo, de la iglesia de Ljeviš a la plaza Shadërvan, cruzando el viejo puente de piedra hasta pasar el hamam de Gazi Mehmet Pasha y llegar al complejo de la Liga de Prizren.',
    tip: 'La plaza Shadërvan es el corazón de la ciudad: la fuente del centro da agua potable y es punto de encuentro en las tardes de verano.',
    nombra: ['b:wd-Q890652', 'b:wd-Q6085799', 'b:wd-osmw173084601', 'b:wd-osmw432380499'],
    hechos: [
      { dato: 'Shadërvan es la plaza principal, con cafés alrededor y una fuente de agua potable en el centro, punto de encuentro en verano', fuente: 'wikivoyage:en:Prizren' },
      { dato: 'El hamam de Gazi Mehmet Pasha es un monumento de la época otomana temprana', fuente: 'wikivoyage:en:Prizren' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-prizren-shadervan-fortaleza',
    nombre: 'De la plaza Shadërvan a la fortaleza de Prizren',
    wiki: 'Prizren Fortress',
    anclas: ['osm:w472720148@0.5', 'b:wd-Q940447', 'b:wd-Q3132366', 'osm:w677250466@0.5', 'osm:w1189092477@0.5', 'osm:w1300291298@0.5', 'b:wd-Q3078443'],
    desde: 'Plaza Shadërvan', hasta: 'Fortaleza de Prizren',
    desc: 'Desde la plaza Shadërvan cuesta arriba, pasando por la catedral de San Jorge y la iglesia del Divino Salvador, hasta la fortaleza que domina la ciudad.',
    tip: 'La iglesia de San Nicolás, ortodoxa serbia y fundada en 1331, está cerca de la plaza: vale una parada.',
    nombra: ['b:wd-Q940447', 'b:wd-Q3132366', 'b:wd-Q3065266', 'b:wd-Q3078443'],
    hechos: [
      { dato: 'La iglesia de San Nicolás, ortodoxa serbia, se fundó en 1331-1332', fuente: 'wikivoyage:en:Prizren' },
    ],
    refs: ['Wikivoyage'],
  },
];
