// Paseos a pie de Amalfi (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: Ravello (Villa Rufolo y Villa Cimbrone): el artículo de Wikivoyage bajado es el de Amalfi y casi no dice nada de Ravello; falta su fuente para contar los lugares sin inventar.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-amalfi-duomo-valle-mulini',
    nombre: 'Del Arsenal de Amalfi a la Valle dei Mulini por la catedral',
    wiki: 'Amalfi Cathedral',
    anclas: ['b:wd-Q56258162', 'b:wd-Q686306', 'osm:w361218082@0.23', 'b:wd-Q3868061', 'osm:w361218301@0.934'],
    desde: 'Arsenal de Amalfi', hasta: 'Valle dei Mulini',
    desc: 'De la antigua república marinera al valle de los molinos: sale del Arsenal, pasa por la catedral y sube por la Via delle Cartiere, una calle empedrada con un tramo en túnel, junto al Museo della Carta, hasta el museo del valle.',
    tip: 'Pegado a la catedral hay un claustro del siglo XIII con mosaicos, pinturas antiguas y columnas de aire árabe: vale la pena asomarse antes de subir.',
    nombra: ['b:wd-Q56258162', 'b:wd-Q686306', 'osm:w361218300', 'b:wd-Q3868061', 'b:wd-osmn3657245231'],
    hechos: [
      { dato: 'El Arsenal de Amalfi fue un astillero de la república medieval y hoy aloja un museo sobre la historia de esa república', fuente: 'wikivoyage:en:Amalfi' },
      { dato: 'La catedral se levantó en el siglo XIII y su campanario se ve desde el puerto', fuente: 'wikivoyage:en:Amalfi' },
      { dato: 'El Claustro del Paraíso, junto a la catedral, también es del siglo XIII; tiene mosaicos y pinturas antiguas y 120 columnas de estilo árabe', fuente: 'wikivoyage:en:Amalfi' },
      { dato: 'El Museo della Carta, el museo del papel, está en la Via delle Cartiere', fuente: 'wikivoyage:en:Amalfi' },
      { dato: 'La Via delle Cartiere tiene tramos de calzada empedrada y uno que pasa por un túnel', fuente: 'osm:w361218300' },
      { dato: 'El sendero que sube por la Valle delle Ferriere arranca en la zona de la Valle dei Mulini', fuente: 'wikivoyage:en:Amalfi' },
    ],
    refs: ['Wikivoyage'],
  },
];
