// Paseos a pie de Odense. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/odense.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/odense.json.
export const PASEOS = [
  {
    id: "w-odense-casa-andersen-catedral-infancia",
    name: "Tras los pasos de Andersen: de la casa natal a la de su infancia",
    wiki: "Hans_Christian_Andersen_Museum",
    km: 1,
    visit: 25,
    desc: "Entre la casa natal de Andersen y la casa de su infancia: las callecitas antiguas de Overgade, el museo Møntergården y la catedral, no lejos del jardín de los cuentos.",
    tip: "En la cripta de la catedral gótica de San Canuto descansan el rey Canuto el Santo, muerto como mártir en 1086, y su hermano.",
    desde: "Casa de Andersen",
    hasta: "Casa de la infancia",
    fuentes: ["Wikivoyage"],
    path: [[55.39878,10.39071],[55.39807,10.39148],[55.39836,10.39275],[55.39772,10.3933],[55.39784,10.39402],[55.39735,10.39172],[55.39627,10.38823],[55.39567,10.3888],[55.39559,10.38831],[55.39513,10.38836],[55.39502,10.38743],[55.39452,10.38739]],
    traza: [[55.39878,10.39071],[55.39878,10.39086],[55.39807,10.39148],[55.39836,10.39275],[55.39772,10.3933],[55.39784,10.39402],[55.3977,10.39318],[55.39735,10.39172],[55.39672,10.38945],[55.39659,10.38931],[55.39627,10.38823],[55.39567,10.3888],[55.39559,10.38831],[55.39513,10.38836],[55.39518,10.38803],[55.39502,10.38743],[55.3948,10.38748],[55.39452,10.38739]],
  },
  {
    id: "w-odense-kongens-have-teatro-brandts",
    name: "De los jardines del rey al centro de arte Brandts",
    wiki: "King's_Garden_(Odense)",
    km: 1.32,
    visit: 35,
    desc: "Entre Kongens Have y Brandts, por el centro de Odense: el palacio, el teatro, el ayuntamiento, la peatonal Vestergade y el centro cultural y artístico.",
    tip: "Brandts, en una antigua fábrica textil, es el centro de arte y cultura de Odense.",
    desde: "Kongens Have",
    hasta: "Brandts",
    fuentes: ["Wikivoyage"],
    path: [[55.39971,10.38453],[55.39926,10.38489],[55.39951,10.38707],[55.39855,10.38716],[55.39819,10.38845],[55.39667,10.38941],[55.39561,10.38553],[55.39608,10.38492],[55.39563,10.38352],[55.39645,10.38282],[55.39654,10.38165],[55.39618,10.38059]],
    traza: [[55.39971,10.38453],[55.39926,10.38489],[55.39935,10.38497],[55.39951,10.38707],[55.3994,10.38718],[55.39931,10.38708],[55.39906,10.38705],[55.39899,10.38714],[55.39855,10.38716],[55.39851,10.3879],[55.39819,10.38845],[55.39751,10.38902],[55.39667,10.38941],[55.39659,10.38931],[55.39627,10.38823],[55.39606,10.38708],[55.39561,10.38553],[55.39608,10.38492],[55.39563,10.38352],[55.39578,10.38332],[55.39645,10.38282],[55.39631,10.38261],[55.39614,10.38204],[55.39654,10.38165],[55.39618,10.38059]],
  },
];
