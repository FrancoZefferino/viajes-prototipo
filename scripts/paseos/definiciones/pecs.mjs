// Paseos a pie de Pécs (v58.46). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-pecs-catedral-szechenyi-kiraly',
    nombre: 'De la catedral de Pécs a la peatonal Király utca',
    wiki: 'Pécs Cathedral',
    anclas: ['osm:w204662515@0.588', 'osm:w227960710@0.952', 'osm:w4306332@0.378', 'osm:w4306332@0.95'],
    desde: 'Catedral de Pécs', hasta: 'Király utca',
    desc: 'Entre la catedral y el extremo de Király utca: la plaza Széchenyi, con la mezquita de Gazi Kasim, y la peatonal que pasa frente al Teatro Nacional.',
    tip: 'La mezquita de la plaza Széchenyi se levantó con las piedras de una iglesia gótica que había en el lugar y hoy es una iglesia católica.',
    nombra: ['b:wd-Q723968', 'b:wd-Q837446', 'osm:w4306332@0.378', 'b:wd-Q896500'],
    hechos: [
      { dato: 'La mezquita del bajá Qasim se construyó con las piedras de una iglesia gótica que había en el lugar y hoy funciona como iglesia católica', fuente: 'wikivoyage:en:Pécs' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-pecs-jakovali-ferencesek-szechenyi',
    nombre: 'Las dos mezquitas otomanas y la peatonal Ferencesek',
    wiki: 'Yakovalı Hasan Paşa Mosque',
    anclas: ['osm:w3212111@0.029', 'osm:w336696792@0.454', 'osm:w227960710@0.952', 'osm:w4306332@0.378'],
    desde: 'Mezquita de Jakováli Hasán', hasta: 'Teatro Nacional',
    desc: 'Entre la mezquita de Jakováli Hasán y el Teatro Nacional: la peatonal Ferencesek utcája y la plaza Széchenyi, donde está la otra mezquita turca de la ciudad.',
    tip: 'La mezquita de Jakováli Hasán, en Kórház tér, marca el extremo oeste de la peatonal principal y todavía se usa para el culto musulmán.',
    nombra: ['b:wd-Q339765', 'osm:w336696792@0.454', 'b:wd-Q837446', 'b:wd-Q896500'],
    hechos: [
      { dato: 'La mezquita construida por Yakovali Hassan está en la plaza Kórház, en el extremo oeste de la peatonal principal, y todavía la usa la comunidad musulmana', fuente: 'wikivoyage:en:Pécs' },
    ],
    refs: ['Wikivoyage'],
  },
];
