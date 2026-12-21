// Paseos a pie de Lyon (v58.27). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: la subida a Fourvière por la Montée du Gourguillon (el servicio de rutas a pie da un rodeo de más de 2 veces la línea recta en la cuesta; hacerlo pediría un límite más flojo y no se cambió).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-lyon-vieux-lyon-saint-paul-saint-georges',
    nombre: 'Lyon: por el Vieux Lyon, de Saint-Paul a Saint-Georges',
    wiki: 'Lyon Cathedral',
    anclas: ['b:wd-Q9528', 'b:wd-Q8654', 'b:wd-Q1521', 'b:wd-Q10181'],
    desde: 'Église Saint-Paul', hasta: 'Église Saint-Georges',
    desc: 'Por el Vieux Lyon de norte a sur: la iglesia de Saint-Paul, la Place du Change con el Temple du Change, la catedral de Saint-Jean y la iglesia de Saint-Georges, entre calles empedradas y traboules.',
    tip: 'Las traboules son pasajes que unen dos calles a través de un edificio y un patio, y algunas están abiertas al público.',
    nombra: ['b:wd-Q9528', 'b:wd-Q8654', 'b:wd-Q1521', 'b:wd-Q10181'],
    hechos: [
      { dato: 'La iglesia de Saint-Paul mezcla los estilos románico y gótico, y sus partes más antiguas son del siglo X', fuente: 'wikivoyage:en:Lyon' },
      { dato: 'En la Place du Change, la Loge du Change, hoy Temple du Change, la construyó en parte el arquitecto Soufflot; enfrente está la Maison Thomassin, con una fachada gótica del siglo XIV', fuente: 'wikivoyage:en:Lyon' },
      { dato: 'La catedral de Saint-Jean se construyó entre 1180 y 1480, es sobre todo gótica con elementos románicos y tiene un reloj astronómico del siglo XIV', fuente: 'wikivoyage:en:Lyon' },
      { dato: 'Las traboules son pasajes típicos de Lyon que unen dos calles a través de un edificio y un patio, con mucha influencia italiana, sobre todo de Florencia', fuente: 'wikivoyage:en:Lyon' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-lyon-terreaux-republica-bellecour',
    nombre: 'Lyon: de la Place des Terreaux a la Place Bellecour',
    wiki: 'Place des Terreaux',
    anclas: ['b:wd-Q1506', 'osm:w138536251@0.309', 'b:wd-Q614'],
    desde: 'Place des Terreaux', hasta: 'Place Bellecour',
    desc: 'Por la Presqu\'île, la franja entre el Ródano y el Saône: de la Place des Terreaux por la Rue de la République hasta la gran Place Bellecour.',
    tip: 'La Presqu\'île es el corazón de la ciudad: en el segundo distrito, entre los dos ríos, está la mayor parte de la acción.',
    nombra: ['b:wd-Q1506', 'osm:w138536251@0.309', 'b:wd-Q614'],
    hechos: [
      { dato: 'Fourvière, el Vieux Lyon, la Croix-Rousse y buena parte de la Presqu\'île son Patrimonio de la Humanidad de la UNESCO', fuente: 'wikivoyage:en:Lyon' },
      { dato: 'El segundo distrito abarca la mayor parte de la Presqu\'île y es donde está la acción de la ciudad', fuente: 'wikivoyage:en:Lyon' },
    ],
    refs: ['Wikivoyage'],
  },
];
