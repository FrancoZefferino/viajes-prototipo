// Paseos a pie de Málaga (v58.26). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: la subida al Castillo de Gibralfaro y el paseo de la Alcazaba a Gibralfaro (el camino es sinuoso: a pie el servicio da rodeos de 1,5 a 2,4 veces la línea recta y retrocesos del 14 al 18 %, más que los límites); la Alcazaba queda solo nombrada en el paseo del Teatro Romano.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-malaga-thyssen-catedral-teatro-romano',
    nombre: 'Del Museo Thyssen al Teatro Romano, por la Catedral y el Museo Picasso',
    wiki: 'Málaga Cathedral',
    anclas: ['b:wd-Q5043601', 'b:wd-Q9060974', 'b:wd-Q1368396', 'b:wd-Q3849447'],
    desde: 'Museo Carmen Thyssen', hasta: 'Teatro Romano',
    desc: 'Del Museo Carmen Thyssen a la Plaza de la Constitución y la Catedral, en pleno centro. Sigue el Museo Picasso Málaga y, para terminar, el Teatro Romano, al pie de la Alcazaba, la fortaleza morisca de la colina.',
    tip: 'Es un paseo para ir de museo en museo; el Teatro Romano se ve desde el mirador de la plaza, sin entrar.',
    nombra: ['b:wd-Q5043601', 'b:wd-Q9060974', 'b:wd-Q1582758', 'b:wd-Q1368396', 'b:wd-Q3849447', 'b:wd-Q3127243'],
    hechos: [
      { dato: 'El Museo Carmen Thyssen se abrió en 2011 y tiene una excelente colección de pintura española de los siglos XIX y XX', fuente: 'wikivoyage:en:Málaga' },
      { dato: 'La Catedral de Málaga está en el corazón del centro de la ciudad y vale la pena visitarla', fuente: 'wikivoyage:en:Málaga' },
      { dato: 'El Museo Picasso reúne pinturas y otras obras del artista nacido en Málaga, y además presenta exposiciones temporales de otros artistas', fuente: 'wikivoyage:en:Málaga' },
      { dato: 'Los restos del Teatro Romano se ven desde el mirador de la plaza; dentro se camina junto al antiguo escenario y se puede uno sentar en las gradas de piedra', fuente: 'wikivoyage:en:Málaga' },
      { dato: 'La Alcazaba es un castillo morisco del siglo XI en una colina en medio de la ciudad, el fuerte de su tipo mejor conservado de España; tiene murallas con vistas, jardines y un pequeño palacio morisco en lo alto', fuente: 'wikivoyage:en:Málaga' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-malaga-aduana-pompidou-malagueta',
    nombre: 'Del Palacio de la Aduana al Muelle Uno y la playa de La Malagueta',
    wiki: 'Palacio de la Aduana',
    anclas: ['b:wd-Q4155876', 'wd:Q16545730', 'b:wd-Q6078811'],
    desde: 'Palacio de la Aduana', hasta: 'Playa de La Malagueta',
    desc: 'Del Palacio de la Aduana, donde está el Museo de Málaga, por el Paseo del Parque hasta el puerto, con el Centre Pompidou de Muelle Uno, y de ahí a la playa de La Malagueta, la más cercana al centro.',
    tip: 'El Muelle Uno tiene bares y restaurantes frente al puerto; los fines de semana suele haber conciertos y puestos de mercado.',
    nombra: ['b:wd-Q4155876', 'wd:Q16545730', 'b:wd-Q6078811'],
    hechos: [
      { dato: 'El Centre Pompidou Málaga muestra obras de la colección del Centre Pompidou de París; está justo al norte de Muelle Uno, en la zona del puerto', fuente: 'wikivoyage:en:Málaga' },
      { dato: 'El puerto renovado, o Muelle Uno, tiene bares y restaurantes frente a la bahía y suele haber conciertos y puestos de mercado los fines de semana', fuente: 'wikivoyage:en:Málaga' },
      { dato: 'La playa de La Malagueta es la más cercana al centro; sirve para un día de sol, aunque hay playas más tranquilas y bonitas más al este o al oeste', fuente: 'wikivoyage:en:Málaga' },
    ],
    refs: ['Wikivoyage'],
  },
];
