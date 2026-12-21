// Paseos a pie de Córdoba. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/cordoba.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/cordoba.json.
export const PASEOS = [
  {
    id: "w-cordoba-calahorra-mezquita-juderia",
    name: "Córdoba: del Puente Romano a la Mezquita y la judería",
    wiki: "Mosque–Cathedral_of_Córdoba",
    km: 1.15,
    visit: 30,
    desc: "Del río a la Mezquita-Catedral y de ahí hacia el oeste por la judería: la Torre de la Calahorra, el Puente Romano, la Puerta del Puente, la Mezquita, la capilla de San Bartolomé, la sinagoga y la Puerta de Almodóvar.",
    tip: "El Patio de los Naranjos de la Mezquita se puede recorrer como un parque público, sin pasar por la entrada al interior.",
    desde: "Torre de la Calahorra",
    hasta: "Puerta de Almodóvar",
    fuentes: ["Wikivoyage"],
    path: [[37.87575,-4.77655],[37.8758,-4.77684],[37.87707,-4.77846],[37.87812,-4.77947],[37.87724,-4.78128],[37.8779,-4.78288],[37.87841,-4.78302],[37.87894,-4.78236],[37.87925,-4.78257],[37.87945,-4.7831],[37.88071,-4.78392],[37.88065,-4.78407]],
    traza: [[37.87575,-4.77655],[37.87581,-4.77663],[37.8758,-4.77684],[37.87707,-4.77846],[37.87812,-4.77947],[37.878,-4.77975],[37.87783,-4.77982],[37.87724,-4.78128],[37.8779,-4.78288],[37.87792,-4.7828],[37.87841,-4.78302],[37.87848,-4.7828],[37.87869,-4.78285],[37.87877,-4.78266],[37.87882,-4.78269],[37.87894,-4.78236],[37.87925,-4.78257],[37.87933,-4.78289],[37.87945,-4.7831],[37.88071,-4.78392],[37.88065,-4.78407]],
  },
  {
    id: "w-cordoba-tendillas-templo-romano-corredera",
    name: "Córdoba: de la Calleja de las Flores a la Corredera",
    wiki: "Roman_temple_of_Córdoba",
    km: 1.48,
    visit: 40,
    desc: "De la Calleja de las Flores, con vistas de la torre de la Mezquita, a la plaza de las Tendillas, el Templo Romano, la Plaza de la Corredera y la Plaza del Potro, donde están los museos de Julio Romero de Torres y de Bellas Artes.",
    tip: "La Plaza de la Corredera tiene muchos bares, así que es un buen lugar para parar.",
    desde: "Calleja de las Flores",
    hasta: "Plaza del Potro",
    fuentes: ["Wikivoyage"],
    path: [[37.88038,-4.77959],[37.88023,-4.77972],[37.88121,-4.78033],[37.88259,-4.77975],[37.88474,-4.77995],[37.88455,-4.77595],[37.88432,-4.77552],[37.88335,-4.77511],[37.88328,-4.77558],[37.88284,-4.77571],[37.88259,-4.77475],[37.88106,-4.7748]],
    traza: [[37.88038,-4.77959],[37.88023,-4.77972],[37.88078,-4.78006],[37.88077,-4.78021],[37.88121,-4.78033],[37.88196,-4.78006],[37.8823,-4.77982],[37.88259,-4.77975],[37.88424,-4.77996],[37.88474,-4.77995],[37.88473,-4.77912],[37.88452,-4.77912],[37.88463,-4.77697],[37.88455,-4.77595],[37.88432,-4.77552],[37.88406,-4.7753],[37.88389,-4.77526],[37.88381,-4.77512],[37.88335,-4.77511],[37.88323,-4.77513],[37.88328,-4.77558],[37.88284,-4.77571],[37.88259,-4.77475],[37.88237,-4.7748],[37.88147,-4.77467],[37.88142,-4.77498],[37.88106,-4.7748]],
  },
];
