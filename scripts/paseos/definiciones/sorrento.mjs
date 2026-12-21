// Paseos a pie de Sorrento (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-sorrento-centro-miradores',
    nombre: 'Del Museo Correale a los miradores por la Piazza Tasso',
    wiki: 'Sorrento Cathedral',
    anclas: ['b:wd-Q2743852', 'b:wd-Q2332531', 'osm:w53792232@0.763', 'b:wd-osmw1080003444', 'osm:w1101912390@0.363', 'b:wd-osmw56472778'],
    desde: 'Museo Correale', hasta: 'Piazza della Vittoria',
    desc: 'Del museo a los miradores de Sorrento: sale del Museo Correale, llega a la Piazza Torquato Tasso, sigue por la Via San Cesareo, una de las calles más antiguas, pasa por el Sedil Dominova y termina en la Piazza della Vittoria, junto a la Villa Comunale y con vistas a la costa.',
    tip: 'Unos pasos por el Viale Enrico Caruso desde la Piazza Tasso llevan a una baranda con vista hacia el puerto chico de abajo.',
    nombra: ['b:wd-Q2743852', 'osm:w220483715@0.971', 'b:wd-Q2332531', 'osm:w53792232@0.763', 'b:wd-osmw1080003444', 'b:wd-Q2068666', 'b:wd-osmw1083984958', 'b:wd-osmw56472778'],
    hechos: [
      { dato: 'El Museo Correale di Terranova es la pinacoteca de Sorrento', fuente: 'wikivoyage:en:Sorrento' },
      { dato: 'La Piazza Torquato Tasso es la plaza principal de Sorrento y está unida a la Piazza Lauro por el Corso Italia; unos pasos por el Viale Enrico Caruso dan una vista desde la baranda hacia la Marina Piccola', fuente: 'wikivoyage:en:Sorrento' },
      { dato: 'La Via San Cesareo es una de las calles más antiguas de la ciudad', fuente: 'wikivoyage:en:Sorrento' },
      { dato: 'El Sedil Dominova fue el lugar de encuentro de la alta sociedad de Sorrento y hoy es la sede de la Società di Mutuo Soccorso', fuente: 'wikivoyage:en:Sorrento' },
      { dato: 'La Villa Comunale ofrece una vista hermosa de la costa de Sorrento, con el Vesubio a lo lejos, y la Piazza della Vittoria es otro mirador con muy buena vista', fuente: 'wikivoyage:en:Sorrento' },
    ],
    refs: ['Wikivoyage'],
  },
];
