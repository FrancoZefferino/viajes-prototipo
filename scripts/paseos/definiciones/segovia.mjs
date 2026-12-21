// Paseos a pie de Segovia (v58.26). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-segovia-acueducto-catedral-alcazar',
    nombre: 'Segovia: del Acueducto a la Catedral y el Alcázar',
    wiki: 'Aqueduct of Segovia',
    anclas: ['b:wd-Q244947', 'b:wd-Q16620289', 'b:wd-Q5910761', 'b:wd-Q1499912', 'b:wd-Q557337'],
    desde: 'Acueducto de Segovia', hasta: 'Real Alcázar de Segovia',
    desc: 'Del Acueducto romano y la plaza del Azoguejo hacia el casco antiguo, con la iglesia de San Martín y la Catedral, hasta el Alcázar, en el extremo oeste del peñasco.',
    tip: 'No se puede caminar sobre el Acueducto: el mejor mirador está en lo alto de la escalera de entrada al casco antiguo, en el Postigo del Consuelo.',
    nombra: ['b:wd-Q244947', 'b:wd-Q16620289', 'b:wd-Q5910761', 'b:wd-Q1499912', 'b:wd-Q557337'],
    hechos: [
      { dato: 'El Acueducto se construyó hacia el año 100 d. C. para abastecer el fuerte y asentamiento romano; trae el agua del río Frío, desde las montañas del sur, y salta el valle por encima de la plaza del Azoguejo', fuente: 'wikivoyage:en:Segovia' },
      { dato: 'La iglesia de San Martín se fundó en 1177', fuente: 'wikivoyage:en:Segovia' },
      { dato: 'La Catedral es de estilo gótico y se construyó entre 1525 y 1577, cuando ese estilo ya había pasado de moda en otros lugares; su predecesora estaba en el Alcázar y quedó destruida en un asedio', fuente: 'wikivoyage:en:Segovia' },
      { dato: 'El Alcázar está en el borde oeste del peñasco del casco antiguo y se levantó hacia el siglo XI; la fachada actual la agregó Felipe II, y sus torres de techo puntiagudo recuerdan al castillo de Disney', fuente: 'wikivoyage:en:Segovia' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-segovia-zuloaga-san-esteban-san-andres',
    nombre: 'Segovia: del Museo Zuloaga a San Esteban y la Puerta de San Andrés',
    wiki: 'Church of San Esteban (Segovia)',
    anclas: ['b:wd-Q28664145', 'b:wd-Q19950092', 'b:wd-Q16867463', 'b:wd-Q48330514', 'b:wd-Q18194102'],
    desde: 'Museo Zuloaga', hasta: 'Puerta de San Andrés',
    desc: 'Por el norte del casco antiguo, del Museo Zuloaga a la iglesia de San Esteban, la casa-museo de Machado y la iglesia de San Andrés, hasta la puerta de San Andrés, en la muralla.',
    tip: 'San Esteban se mira desde fuera: su gran campanario no tiene acceso.',
    nombra: ['b:wd-Q28664145', 'b:wd-Q19950092', 'b:wd-Q16867463', 'b:wd-Q48330514', 'b:wd-Q18194102'],
    hechos: [
      { dato: 'El Museo Zuloaga muestra pinturas y cerámicas de Daniel Zuloaga (1852-1921) en una antigua iglesia', fuente: 'wikivoyage:en:Segovia' },
      { dato: 'La iglesia de San Esteban se construyó en el siglo XIII en estilo románico; sufrió un incendio en el siglo XIX y se arregló en neogótico, sin mucho éxito', fuente: 'wikivoyage:en:Segovia' },
      { dato: 'El poeta Antonio Machado se mudó a la casa de la que hoy es casa-museo en 1919 y fue profesor de francés; huyó a Francia al estallar la Guerra Civil y murió pocas semanas después', fuente: 'wikivoyage:en:Segovia' },
      { dato: 'La muralla que rodea el casco antiguo se levantó en los siglos XI y XII y se reforzó después; al sur la atraviesa la puerta de San Andrés', fuente: 'wikivoyage:en:Segovia' },
    ],
    refs: ['Wikivoyage'],
  },
];
