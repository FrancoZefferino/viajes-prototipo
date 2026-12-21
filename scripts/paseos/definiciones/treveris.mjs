// Paseos a pie de Tréveris (v58.28). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-treveris-porta-nigra-catedral-aula-palatina',
    nombre: 'Tréveris: de la Porta Nigra a la catedral y a la Aula Palatina',
    wiki: 'Porta Nigra',
    anclas: ['b:wd-Q152339', 'b:wd-Q5920', 'b:wd-Q686773'],
    desde: 'Porta Nigra', hasta: 'Aula Palatina',
    desc: 'El paseo sale de la Porta Nigra, la gran puerta romana de la ciudad, pasa por el Hauptmarkt, la plaza del mercado, llega a la catedral y a la Liebfrauenkirche, y termina en la Aula Palatina, la basílica de Constantino.',
    tip: 'La Liebfrauenkirche está pegada a la catedral y es una de las primeras construcciones góticas de Alemania.',
    nombra: ['b:wd-Q152339', 'b:wd-Q897212', 'b:wd-Q5920', 'b:wd-Q530208', 'b:wd-Q686773'],
    hechos: [
      { dato: 'La Porta Nigra se construyó a fines del siglo II y es la puerta romana más grande que sigue en pie al norte de los Alpes', fuente: 'wikivoyage:en:Trier' },
      { dato: 'La catedral incorpora parte de una iglesia construida por el emperador Constantino y guarda la reliquia de la Santa Túnica', fuente: 'wikivoyage:en:Trier' },
      { dato: 'La Liebfrauenkirche es uno de los primeros edificios góticos de Alemania', fuente: 'wikivoyage:en:Trier' },
      { dato: 'La Aula Palatina es la basílica del palacio romano que mandó construir el emperador Constantino a comienzos del siglo IV', fuente: 'wikivoyage:en:Trier' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-treveris-barbarathermen-karl-marx-haus-landesmuseum',
    nombre: 'Tréveris: de las Barbarathermen a la casa de Marx y al Landesmuseum',
    wiki: 'Barbara Baths',
    anclas: ['b:wd-Q807733', 'b:wd-Q463748', 'b:wd-Q885326'],
    desde: 'Barbarathermen', hasta: 'Landesmuseum',
    desc: 'El paseo sale de las ruinas de las Barbarathermen, las termas romanas, pasa por la casa donde nació Karl Marx, hoy convertida en museo, y termina en el Rheinisches Landesmuseum, el museo arqueológico.',
    tip: 'En la casa de Karl Marx hay un museo sobre Marx y el marxismo, en el lugar donde nació, en 1818.',
    nombra: ['b:wd-Q807733', 'b:wd-Q463748', 'b:wd-Q885326'],
    hechos: [
      { dato: 'El Rheinisches Landesmuseum es uno de los museos arqueológicos más importantes de Alemania', fuente: 'wikivoyage:en:Trier' },
      { dato: 'Las Barbarathermen son las grandes ruinas de unas termas romanas', fuente: 'wikivoyage:en:Trier' },
      { dato: 'En la Karl-Marx-Haus nació Karl Marx, en 1818, y hoy tiene un museo sobre Marx y el marxismo', fuente: 'wikivoyage:en:Trier' },
    ],
    refs: ['Wikivoyage'],
  },
];
