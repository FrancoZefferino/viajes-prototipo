// Paseos a pie de Belfast (v58.40). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-belfast-ayuntamiento-reloj-catedral',
    nombre: 'El centro: del ayuntamiento a la catedral de Santa Ana',
    wiki: 'Belfast City Hall',
    anclas: ['osm:w552191699@0.012', 'osm:w148210368@0.506', 'osm:w143930427@0.283', 'osm:w133261847@0.313'],
    desde: 'Ayuntamiento de Belfast', hasta: 'Catedral de Santa Ana',
    desc: 'Entre el ayuntamiento y la catedral de Santa Ana, por el centro: Donegall Square, la calle Donegall Place, el reloj Albert Memorial y las calles del barrio de la catedral.',
    tip: 'El ayuntamiento, de 1906, es de piedra caliza blanca de Portland en estilo barroco; el de Durban, en Sudáfrica, tiene el mismo diseño.',
    nombra: ['b:wd-Q3351920', 'b:wd-Q5295642', 'osm:w148210368@0.506', 'b:wd-Q2638495', 'b:wd-Q2942467'],
    hechos: [
      { dato: 'El ayuntamiento se construyó en 1906 en piedra caliza blanca de Portland, en estilo barroco, y el de Durban tiene el mismo diseño', fuente: 'wikivoyage:en:Belfast' },
      { dato: 'La catedral de Santa Ana es de estilo románico, se abrió en 1904 y se fue ampliando desde entonces', fuente: 'wikivoyage:en:Belfast' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-belfast-reloj-albert-titanic',
    nombre: 'El Lagan: del reloj Albert al barrio del Titanic',
    wiki: 'Titanic Belfast',
    anclas: ['osm:w143930427@0.283', 'osm:w1056525172@0.889', 'osm:w375501372@0.604', 'osm:w553082243@0.652', 'osm:w711859200@1'],
    desde: 'Reloj Albert Memorial', hasta: 'Titanic Belfast',
    desc: 'Entre el reloj Albert Memorial y el museo Titanic Belfast, cruzando el río Lagan hacia el barrio del Titanic, con el SS Nomadic, barco auxiliar del Titanic, en el camino.',
    tip: 'El SS Nomadic se construyó en 1911 para llevar pasajeros hasta el Titanic y su gemelo en Cherburgo, porque eran demasiado grandes para atracar allí.',
    nombra: ['b:wd-Q2638495', 'b:wd-Q2287825', 'b:wd-Q924254'],
    hechos: [
      { dato: 'El SS Nomadic se construyó en 1911 para trasladar pasajeros, equipaje y correo al Titanic y al Olympic en Cherburgo, demasiado grandes para atracar', fuente: 'wikivoyage:en:Belfast' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-belfast-golden-mile-queens',
    nombre: 'La Golden Mile: del Crown Liquor Saloon a Queen\'s',
    wiki: 'Crown Liquor Saloon',
    anclas: ['osm:w595963329@0.34', 'osm:w668505165@1', 'osm:w1525326745@0.311', 'osm:w669009606@0.51'],
    desde: 'Crown Liquor Saloon', hasta: 'Museo del Úlster',
    desc: 'Entre el Crown Liquor Saloon y el Museo del Úlster, por la llamada Golden Mile: la Grand Opera House, Shaftesbury Square y el edificio de ladrillo rojo de Queen\'s University.',
    tip: 'Golden Mile es el apodo irónico del tramo que va de la estación a Queen\'s; la universidad, en estilo Tudor, tomó como modelo el Magdalen College de Oxford.',
    nombra: ['b:wd-Q5189405', 'wd:Q565078', 'osm:w1525326745@0.311', 'b:wd-Q3547979'],
    hechos: [
      { dato: 'Golden Mile es el nombre irónico del tramo que va desde la estación, por Shaftesbury Square, hasta Queen\'s University', fuente: 'wikivoyage:en:Belfast' },
      { dato: 'Queen\'s University es un edificio victoriano de ladrillo rojo en estilo Tudor, inspirado en el Magdalen College de Oxford', fuente: 'wikivoyage:en:Belfast' },
    ],
    refs: ['Wikivoyage'],
  },
];
