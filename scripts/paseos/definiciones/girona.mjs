// Paseos a pie de Girona (v58.26). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-girona-barri-vell-catedral-galligants',
    nombre: 'Girona: del Barri Vell a la Catedral y Sant Pere de Galligants',
    wiki: 'Girona Cathedral',
    anclas: ['b:wd-Q19368166', 'b:wd-Q81217311', 'b:wd-Q11910916', 'osm:w61946027', 'b:wd-Q8245078', 'b:wd-Q932383'],
    desde: 'Plaza del Vino', hasta: 'Monasterio de Sant Pere de Galligants',
    desc: 'Del casco antiguo hacia el norte: la plaza del Vino, la plaza dels Raïms y la judería, hasta la Catedral, los Baños Árabes y el monasterio de Sant Pere de Galligants.',
    tip: 'La entrada principal de la Catedral es por una larga y ancha escalinata; quien quiera evitarla puede acercarse por las calles laterales.',
    nombra: ['b:wd-Q19368166', 'b:wd-Q81217311', 'b:wd-Q11910916', 'b:wd-Q2261322', 'b:wd-Q8245078', 'b:wd-Q932383'],
    hechos: [
      { dato: 'Hubo una gran comunidad judía en Girona durante siglos, hasta su persecución y expulsión en 1492', fuente: 'wikivoyage:en:Girona' },
      { dato: 'La Catedral empezó a construirse en el siglo XI en estilo románico, pero casi todo el interior es gótico del siglo XIII, con una nave muy ancha; la fachada oeste y la escalinata son barrocas, del siglo XVII', fuente: 'wikivoyage:en:Girona' },
      { dato: 'En el Tesoro y Museo de la Catedral se conserva el Tapiz de la Creación, de hacia el año 1100', fuente: 'wikivoyage:en:Girona' },
      { dato: 'Los Baños Árabes se construyeron en estilo románico en 1194; el nombre «árabes» solo se impuso en el siglo XIX', fuente: 'wikivoyage:en:Girona' },
      { dato: 'Sant Pere de Galligants es un monasterio románico de los siglos XI y XII con un claustro tranquilo; en él está el Museo de Arqueología', fuente: 'wikivoyage:en:Girona' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-girona-onyar-cine-puentes-sant-feliu',
    nombre: 'Girona: del Museo del Cine a los puentes del Onyar y Sant Feliu',
    wiki: 'Cinema Museum (Girona)',
    anclas: ['b:wd-Q5120741', 'osm:w61946755', 'b:wd-Q18354833', 'b:wd-Q9007068'],
    desde: 'Museo del Cine', hasta: 'Basílica de San Félix',
    desc: 'Una caminata junto al río Onyar: del Museo del Cine al puente de las Peixateries Velles, el de Eiffel, y a la pasarela de Sant Feliu, para terminar en la Basílica de San Félix.',
    tip: 'El puente de las Peixateries Velles da una buena vista de las casas apiñadas sobre el río.',
    nombra: ['b:wd-Q5120741', 'osm:w61946755', 'b:wd-Q18354833', 'b:wd-Q9007068'],
    hechos: [
      { dato: 'El Museo del Cine recorre la historia del cine hasta hoy', fuente: 'wikivoyage:en:Girona' },
      { dato: 'El puente de las Peixateries Velles es una pasarela peatonal de celosía metálica diseñada por Gustave Eiffel; da una buena vista de las casas apiñadas junto al río', fuente: 'wikivoyage:en:Girona' },
      { dato: 'La Basílica de San Félix fue la iglesia principal de la ciudad antes de la actual catedral; se construyó desde el siglo XII hasta el XVII, con una mezcla de románico, gótico y barroco', fuente: 'wikivoyage:en:Girona' },
      { dato: 'En San Félix hay ocho sarcófagos romanos y paleocristianos de los siglos III y IV, y la tumba gótica de Narciso de Girona, un obispo de los primeros tiempos', fuente: 'wikivoyage:en:Girona' },
    ],
    refs: ['Wikivoyage'],
  },
];
