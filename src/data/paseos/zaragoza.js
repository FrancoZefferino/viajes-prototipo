// Paseos a pie de Zaragoza. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/zaragoza.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/zaragoza.json.
export const PASEOS = [
  {
    id: "w-zaragoza-pilar-seo-foro-magdalena",
    name: "Zaragoza: del Pilar a La Seo, el Foro romano y la Magdalena",
    wiki: "Cathedral-Basilica_of_Our_Lady_of_the_Pillar",
    km: 1.16,
    visit: 30,
    desc: "De la basílica del Pilar, junto al Ebro, a La Seo, la otra catedral de la ciudad, con el museo del Foro romano a pocos pasos; después el teatro romano y la iglesia mudéjar de la Magdalena, ya en el casco antiguo.",
    tip: "Esta zona concentra los museos de la ruta romana de Caesaraugusta, que se pueden visitar con un billete conjunto.",
    desde: "Basílica del Pilar",
    hasta: "Iglesia de la Magdalena",
    fuentes: ["Wikivoyage"],
    path: [[41.65703,-0.87821],[41.65626,-0.87662],[41.65569,-0.87705],[41.65549,-0.87642],[41.65448,-0.87639],[41.65411,-0.87566],[41.65398,-0.87622],[41.65261,-0.87733],[41.65287,-0.87694],[41.65292,-0.87518],[41.65245,-0.87418],[41.65258,-0.87376]],
    traza: [[41.65703,-0.87821],[41.65626,-0.87662],[41.65569,-0.87705],[41.65549,-0.87642],[41.65527,-0.87663],[41.65499,-0.8762],[41.65482,-0.87644],[41.65464,-0.87624],[41.65448,-0.87639],[41.65411,-0.87566],[41.65387,-0.8759],[41.65398,-0.87622],[41.65359,-0.8764],[41.65355,-0.87633],[41.65257,-0.87719],[41.65261,-0.87733],[41.65257,-0.87719],[41.65287,-0.87694],[41.65274,-0.8766],[41.65292,-0.87617],[41.65269,-0.87563],[41.65277,-0.87554],[41.65272,-0.87542],[41.65292,-0.87525],[41.65292,-0.87518],[41.65245,-0.87418],[41.65273,-0.87392],[41.65258,-0.87376]],
  },
  {
    id: "w-zaragoza-aljaferia-san-pablo-pilar",
    name: "Zaragoza: de la Aljafería a San Pablo y la plaza del Pilar",
    wiki: "Aljafería",
    km: 1.94,
    visit: 50,
    desc: "Se parte del palacio de la Aljafería, de origen musulmán, y se cruza la ciudad hacia el este por la iglesia mudéjar de San Pablo y la plaza de San Felipe hasta llegar a la plaza del Pilar, junto a la basílica y al Ebro.",
    tip: "La Aljafería queda algo apartada del centro: conviene verla con calma antes de seguir, porque el resto del paseo pasa por calles del casco antiguo.",
    desde: "Palacio de la Aljafería",
    hasta: "Plaza del Pilar",
    fuentes: ["Wikivoyage"],
    path: [[41.6573,-0.89721],[41.65735,-0.89619],[41.657,-0.89549],[41.65634,-0.89547],[41.65617,-0.89415],[41.65672,-0.8934],[41.65555,-0.88767],[41.65608,-0.88741],[41.65545,-0.88387],[41.65566,-0.88354],[41.65431,-0.88086],[41.65635,-0.87864]],
    traza: [[41.6573,-0.89721],[41.65735,-0.89619],[41.65719,-0.89594],[41.65707,-0.89593],[41.657,-0.89549],[41.65634,-0.89547],[41.65617,-0.89415],[41.65618,-0.89394],[41.65654,-0.89375],[41.65651,-0.8935],[41.65672,-0.8934],[41.65624,-0.89105],[41.6563,-0.89103],[41.65606,-0.88972],[41.65555,-0.88767],[41.65608,-0.88741],[41.65545,-0.88387],[41.65563,-0.8837],[41.65566,-0.88354],[41.65487,-0.88214],[41.65431,-0.88086],[41.65644,-0.87887],[41.65635,-0.87864]],
  },
];
