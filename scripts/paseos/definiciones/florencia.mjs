// Paseos a pie de Florencia (v58.21). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-florencia-duomo-pitti',
    nombre: 'Centro de Florencia: del Duomo al Palacio Pitti',
    wiki: 'Historic Centre of Florence',
    anclas: ['osm:w637311394@0.297', 'osm:w637311396@1', 'osm:w463282020@0.5', 'b:wd-Q849846', 'osm:w1188117817@1', 'osm:w773625353@0', 'osm:w893019532@0', 'osm:w24999532@0.5', 'osm:w30030270@0.5', 'osm:w787858333@0.28'],
    desde: 'Piazza del Duomo (Campanario de Giotto)', hasta: 'Piazza dei Pitti',
    desc: 'La línea que une los grandes monumentos del centro, casi toda peatonal: del Baptisterio, la Catedral y el Campanario de Giotto se sigue por Via dei Calzaiuoli, junto a Orsanmichele, hasta la Plaza de la Señoría y el Palazzo Vecchio; se cruza el patio de los Uffizi hasta el Arno, se pasa el Ponte Vecchio entre sus joyerías y se llega al Palacio Pitti.',
    tip: 'El Ponte Vecchio es el único puente de Florencia que sobrevivió a la Segunda Guerra Mundial; a la altura de la calle es peatonal y está bordeado de tiendas de orfebres.',
    nombra: ['b:wd-Q732511', 'b:wd-Q191739', 'b:wd-Q1140023', 'b:wd-Q860816', 'b:wd-Q849846', 'b:wd-Q271928', 'b:wd-Q51252', 'b:wd-Q208633', 'b:wd-Q29286'],
    hechos: [
      { dato: 'El Ponte Vecchio es el puente más antiguo sobre el Arno y el único de Florencia que sobrevivió a la Segunda Guerra Mundial; a nivel de calle es peatonal y lo bordean tiendas de orfebres', fuente: 'wikivoyage:en:Florence' },
      { dato: 'La iglesia más destacada es el Duomo, la catedral de Santa Maria del Fiore', fuente: 'wikivoyage:en:Florence' },
      { dato: 'Via dei Calzaiuoli es peatonal (highway=pedestrian)', fuente: 'osm:w463282020' },
      { dato: 'El Piazzale degli Uffizi es peatonal (highway=pedestrian)', fuente: 'osm:w773625353' },
      { dato: 'Via dei Guicciardini es peatonal (highway=pedestrian)', fuente: 'osm:w30030270' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-florencia-san-miniato',
    nombre: 'Subida a San Miniato: del Ponte alle Grazie a la basílica',
    wiki: 'San Miniato al Monte',
    anclas: ['osm:w118807859@0.511', 'osm:w49137076@0.828', 'osm:w24880693@0.84', 'osm:w706139034@0.836', 'osm:w30030780@0.5', 'osm:w24967618@0.477', 'osm:w43285352@0.5', 'osm:w171854420@0.875', 'osm:w43285349@0', 'osm:w233265213@0', 'osm:w158183860@0.449', 'osm:w226115072@0.5', 'osm:w30806116@1', 'b:wd-Q844337'],
    desde: 'Ponte alle Grazie', hasta: 'San Miniato al Monte',
    dir: 'rec',
    desc: 'La subida a los miradores del sur del río: se cruza el Arno por el Ponte alle Grazie, se sigue por Via di San Niccolò hasta la Porta San Niccolò y se sube por las rampas peatonales al Piazzale Michelangelo, el panorama clásico de la ciudad; un poco más arriba está la basílica románica de San Miniato al Monte.',
    tip: 'Conviene llegar al Piazzale Michelangelo poco antes del atardecer, para ver la puesta de sol sobre el Arno; es parada de todos los buses turísticos y se llena de gente.',
    nombra: ['b:wd-Q2517000', 'b:wd-Q3908806', 'b:wd-Q1348158', 'b:wd-Q844337'],
    hechos: [
      { dato: 'El panorama clásico de la ciudad es el del Piazzale Michelangelo, en la ladera al sur del río, y el de San Miniato al Monte, un poco más arriba; todos los buses turísticos paran ahí y se llena', fuente: 'wikivoyage:en:Florence' },
      { dato: 'Se recomienda subir al mirador del Piazzale Michelangelo poco antes del atardecer para ver la puesta de sol sobre el Arno', fuente: 'wikivoyage:es:Florencia' },
      { dato: 'San Miniato al Monte es una obra del románico', fuente: 'wikivoyage:es:Florencia' },
      { dato: 'Las Rampe Giuseppe Poggi son peatonales (highway=pedestrian)', fuente: 'osm:w43285352' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-florencia-san-lorenzo-annunziata',
    nombre: 'San Lorenzo y San Marco: de la Capilla de los Médici a la Annunziata',
    wiki: 'Piazza della Santissima Annunziata',
    anclas: ['osm:w619531295@1', 'osm:w595450255@1', 'osm:w595450255@0.403', 'osm:w24550706@0.423', 'osm:w23701907@0.213', 'osm:w23701907@0.853', 'osm:w773811574@0.395', 'osm:w39351083@0.44', 'osm:w119417141@0.113', 'osm:w24551271@0.918', 'osm:w113005151@1', 'osm:w461736844@0.714'],
    desde: 'Piazza Madonna degli Aldobrandini', hasta: 'Piazza della Santissima Annunziata',
    desc: 'Del barrio de San Lorenzo a las plazas del norte del centro: se sale de la entrada de la Capilla de los Médici, detrás de San Lorenzo, se rodea la basílica de fachada sin terminar y se pasa junto al Palacio Medici Riccardi; por Via Cavour se llega a la Piazza San Marco, con el convento de los frescos de Fra Angelico, y por Via Ricasoli, frente a la Galería de la Academia, a la Piazza della Santissima Annunziata.',
    tip: 'En la Galería de la Academia está el David original de Miguel Ángel: el de la Plaza de la Señoría es una copia. En San Lorenzo, las esculturas de Miguel Ángel están en la sacristía de la Capilla de los Médici.',
    nombra: ['b:wd-Q1357573', 'b:wd-Q573881', 'b:wd-Q911047', 'b:wd-Q3382259', 'b:wd-Q13453137', 'b:wd-Q10855544', 'b:wd-Q866192'],
    hechos: [
      { dato: 'La fachada de San Lorenzo nunca se terminó; rodeando la iglesia por detrás está la entrada aparte de las Capillas de los Médici, y en la sacristía chica hay esculturas de Miguel Ángel', fuente: 'wikivoyage:en:Florence' },
      { dato: 'El convento de San Marco guarda frescos de Fra Angelico y de su taller', fuente: 'wikivoyage:en:Florence' },
      { dato: 'En el antiguo convento de San Marco el museo conserva la mejor colección de obras de Fra Angelico', fuente: 'wikivoyage:es:Florencia' },
      { dato: 'La Galleria dell\'Accademia está en Via Ricasoli y tiene el David original de Miguel Ángel; el de la Piazza della Signoria es una copia', fuente: 'wikivoyage:en:Florence' },
      { dato: 'El tramo de Via Camillo Cavour junto al Palacio Medici Riccardi es peatonal (highway=pedestrian)', fuente: 'osm:w23701907' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-florencia-tornabuoni-oltrarno',
    nombre: 'Tornabuoni y Oltrarno: de Santa Maria Novella al Carmine',
    wiki: "Via de' Tornabuoni",
    anclas: ['osm:w690244703@0.559', 'osm:w24714937@0', 'osm:w24714939@0.482', 'osm:w38605304@0.39', 'osm:w759622247@0.023', 'osm:w843937617@0.167', 'osm:w158020282@0.696', 'osm:w24785445@0.167', 'osm:w673221323@0.455', 'osm:w673221323@0', 'osm:w24985320@0.385', 'osm:w8241794@0.559', 'osm:w354964377@0.418'],
    desde: 'Piazza di Santa Maria Novella', hasta: 'Piazza del Carmine',
    desc: 'De la iglesia de Santa Maria Novella al otro lado del Arno: se baja por Via dei Tornabuoni, una de las grandes calles de compras, junto al Palacio Strozzi y la Piazza Santa Trinita, se cruza el río por el Ponte Santa Trinita y se entra en el Oltrarno, el barrio de los artesanos, por Via Maggio hasta la basílica del Santo Spirito y la iglesia del Carmine.',
    tip: 'En el Carmine están los frescos de Masaccio de la Capilla Brancacci. El Oltrarno conserva talleres de artesanos y varios de los mejores restaurantes de la ciudad.',
    nombra: ['b:wd-Q51175', 'b:wd-Q3889546', 'b:wd-Q521619', 'b:wd-Q3902327', 'b:wd-Q545578', 'b:wd-Q1519975', 'b:wd-Q1042634', 'b:wd-Q1996075'],
    hechos: [
      { dato: 'Via Tornabuoni y Via Maggio están entre las grandes calles de compras de la ciudad', fuente: 'wikivoyage:en:Florence' },
      { dato: 'El Oltrarno es la «orilla izquierda» de Florencia, hogar de generaciones de artesanos; se llega cruzando el Ponte Vecchio o el Ponte Santa Trinita, y ahí están varios de los mejores restaurantes', fuente: 'wikivoyage:en:Florence' },
      { dato: 'En el Oltrarno todavía se respira, entre sus tiendas de artesanías centenarias, el ambiente de la Florencia del pasado', fuente: 'wikivoyage:es:Florencia' },
      { dato: 'En Santa Maria del Carmine están los frescos de Masaccio, Lippi y Masolino de la Capilla Brancacci', fuente: 'wikivoyage:en:Florence' },
      { dato: 'El tramo de Via dei Tornabuoni junto a la Piazza degli Antinori es peatonal (highway=pedestrian)', fuente: 'osm:w759622247' },
    ],
    refs: ['Wikivoyage'],
  },
];
