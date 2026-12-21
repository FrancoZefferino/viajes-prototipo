// Paseos a pie de Siena (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-siena-banchi-campo-duomo',
    nombre: 'De la Piazza Salimbeni al Duomo por la Piazza del Campo',
    wiki: 'Piazza del Campo',
    anclas: ['b:wd-Q16669882', 'osm:w79212092', 'osm:w87321297', 'osm:w24865551@0.966', 'osm:w27854757', 'osm:w397139895'],
    desde: 'Piazza Salimbeni', hasta: 'Duomo de Siena',
    desc: 'El eje peatonal de la Siena medieval: parte de la Piazza Salimbeni, baja por Banchi di Sopra y Banchi di Sotto hasta la Piazza del Campo y sigue por la Via di Città hasta el Duomo, pasando por palacios góticos.',
    tip: 'En la Piazza del Campo está la Fonte Gaia, una fuente esculpida en 1419 por Jacopo della Quercia: vale la pena rodearla con calma.',
    nombra: ['b:wd-Q16669882', 'osm:w79212092', 'osm:w87321297', 'b:wd-Q3890994', 'b:wd-Q3361291', 'b:wd-Q1061229', 'b:wd-Q536048', 'osm:w24865551', 'b:wd-Q282554'],
    hechos: [
      { dato: 'El Palazzo Tolomei se levantó entre 1205 y 1212, cuando la zona todavía estaba fuera de las murallas; hoy queda en el camino entre el Campo y la Piazza Salimbeni', fuente: 'wikivoyage:en:Siena' },
      { dato: 'El Palazzo Chigi-Saracini conserva su fachada gótica y desde 1932 aloja la Accademia Chigiana, el conservatorio de música de la ciudad', fuente: 'wikivoyage:en:Siena' },
      { dato: 'La Fonte Gaia de la Piazza del Campo la esculpió en 1419 Jacopo della Quercia', fuente: 'wikivoyage:en:Siena' },
      { dato: 'El Duomo es una catedral románica de mármol blanco y negro; incluye la Libreria Piccolomini, con frescos de Pinturicchio, y un baptisterio con entrada aparte', fuente: 'wikivoyage:en:Siena' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-siena-san-domenico-fontebranda',
    nombre: 'De San Domenico a la Fontebranda y Santa Maria della Scala',
    wiki: 'Basilica of San Domenico, Siena',
    anclas: ['osm:w1436711164', 'osm:w209586886', 'b:wd-Q185303', 'osm:w28540951@0.252', 'osm:w48922166', 'b:wd-Q1279458'],
    desde: 'San Domenico', hasta: 'Santa Maria della Scala',
    desc: 'La Siena de Santa Catalina: parte de la basílica de San Domenico, pasa por la casa donde nació la santa, baja hasta la Fontebranda, la fuente más antigua de la ciudad, y termina frente al Duomo, en el antiguo hospital de Santa Maria della Scala.',
    tip: 'La Fontebranda se terminó con su forma actual en 1246; es la fuente original, no una réplica, y está algo gastada y cubierta de verde en algunos rincones.',
    nombra: ['b:wd-Q810075', 'b:wd-Q185303', 'osm:w79212056', 'b:wd-Q3747505', 'b:wd-Q1279458'],
    hechos: [
      { dato: 'La basílica de San Domenico, gótica y austera, está dedicada a santa Catalina de Siena además de a santo Domingo, y guarda un retrato de la santa de su época y reliquias, entre ellas su cabeza', fuente: 'wikivoyage:en:Siena' },
      { dato: 'En la casa natal de santa Catalina vivió la mística del siglo XIV, una de las patronas de Italia; se suele visitar junto con San Domenico', fuente: 'wikivoyage:en:Siena' },
      { dato: 'La Fontebranda es la fuente más antigua de Siena: tomó su forma actual en 1246 y es la original, no una réplica', fuente: 'wikivoyage:en:Siena' },
      { dato: 'Santa Maria della Scala es un hospital medieval convertido en museo, con retablos de Bartolommeo Bulgarini y frescos de los hermanos Lorenzetti y de Simone Martini', fuente: 'wikivoyage:en:Siena' },
    ],
    refs: ['Wikivoyage'],
  },
];
