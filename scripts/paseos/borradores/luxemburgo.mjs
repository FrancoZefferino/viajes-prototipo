// Paseos a pie de Luxemburgo (v58.44). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-luxemburgo-gelle-fra-palacio-bock',
    nombre: 'De la Gëlle Fra al Bock por el casco antiguo',
    wiki: 'Bock (Luxembourg)',
    anclas: ['osm:w175974134@0.721', 'osm:w161784439@0.644', 'osm:w456814181@0.966', 'osm:w457353964@0.811', 'osm:w50773519@0.365', 'osm:w10929865@0.812'],
    desde: 'Gëlle Fra', hasta: 'Bock',
    desc: 'Entre la Gëlle Fra, en la plaza de la Constitución, y el promontorio del Bock: la Place d\'Armes, el palacio del gran duque y el barrio del mercado de pescado.',
    tip: 'La Gëlle Fra, la «dama dorada», es una figura de mujer que sostiene una corona, símbolo de victoria; los nazis la retiraron durante la ocupación.',
    nombra: ['b:wd-Q1102519', 'osm:w456814181@0.966', 'b:wd-Q1205254', 'b:wd-Q1420366', 'b:wd-Q2714250'],
    hechos: [
      { dato: 'La Gëlle Fra (dama dorada) es una figura dorada de una mujer que sostiene una corona, símbolo de victoria; los nazis la retiraron durante la ocupación', fuente: 'wikivoyage:en:Luxembourg (city)' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-luxemburgo-pescado-corniche-gelle-fra',
    nombre: 'Por la Corniche, el balcón de Europa',
    wiki: 'Gëlle Fra',
    anclas: ['osm:w50773519@0.365', 'osm:w147557545@0.1', 'osm:w82537050@0.5', 'osm:w175974134@0.721'],
    desde: 'Mercado de pescado', hasta: 'Gëlle Fra',
    desc: 'Entre el antiguo mercado de pescado y la Gëlle Fra: el Chemin de la Corniche, un paseo peatonal al borde de la garganta del Alzette, asomado al valle y al barrio del Grund.',
    tip: 'Al Chemin de la Corniche, que bordea la garganta del río Alzette, lo llaman «el balcón más lindo de Europa».',
    nombra: ['b:wd-Q1420366', 'osm:w147557545@0.838', 'b:wd-Q1102519'],
    hechos: [
      { dato: 'El Chemin de la Corniche es un paseo peatonal al borde de la garganta del Alzette, descrito como el balcón más lindo de Europa', fuente: 'wikivoyage:en:Luxembourg (city)' },
    ],
    refs: ['Wikivoyage'],
  },
];
