// Paseos a pie de Matera (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-matera-vittorio-veneto-caveoso',
    nombre: 'De la Piazza Vittorio Veneto a San Pietro Caveoso por la catedral',
    wiki: 'Matera Cathedral',
    anclas: ['osm:w772734122', 'osm:w1212977278@0.927', 'osm:w243051764@0.28', 'osm:w238030323@0.575', 'osm:w261115525'],
    desde: 'Piazza Vittorio Veneto', hasta: 'Piazza San Pietro Caveoso',
    desc: 'De la plaza principal de Matera a la catedral y a los Sassi: pasa junto al Palazzo dell’Annunziata, sigue por la Via Duomo hasta la catedral del siglo XIII y continúa por la Via Muro hasta la plaza de San Pietro Caveoso.',
    tip: 'Debajo de la Piazza Vittorio Veneto hay un hipogeo con numerosas salas subterráneas y una antigua cisterna, el Palombaro Lungo, que volvió a la luz hace unos años.',
    nombra: ['osm:w772734122', 'b:wd-osmn14298925645', 'b:wd-Q3891391', 'osm:w1212977278', 'b:wd-osmw242627556', 'b:wd-Q2942710', 'osm:w238030323', 'osm:w261115525'],
    hechos: [
      { dato: 'Bajo la plaza principal de la ciudad hay un hipogeo con numerosas salas subterráneas y una antigua cisterna, el Palombaro Lungo', fuente: 'wikivoyage:es:Matera' },
      { dato: 'El Palazzo dell’Annunziata, de 1735, está en la Piazza Vittorio Veneto; hoy aloja la Biblioteca Provincial y la oficina de turismo de Basilicata', fuente: 'wikivoyage:es:Matera' },
      { dato: 'La iglesia de San Francesco d’Assisi se reconstruyó casi por completo en 1670 en estilo barroco; conserva la antigua cripta de los santos Pedro y Pablo, con un fresco de la visita del papa Urbano II a Matera en 1093', fuente: 'wikivoyage:es:Matera' },
      { dato: 'La catedral se construyó en el siglo XIII en estilo románico apulio, sobre el espolón más alto de la Civita, que separa los dos Sassi', fuente: 'wikivoyage:es:Matera' },
    ],
    refs: ['Wikivoyage'],
  },
];
