// Paseos a pie de Innsbruck. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/innsbruck.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/innsbruck.json.
export const PASEOS = [
  {
    id: "w-innsbruck-altstadt",
    name: "De la Triumphpforte al Hofgarten por la Altstadt",
    wiki: "Goldenes_Dachl",
    km: 1.25,
    visit: 35,
    desc: "Del arco triunfal al parque imperial, por el eje del casco antiguo: sale de la Triumphpforte, recorre la Maria-Theresien-Straße hasta la Annasäule y la Spitalskirche, sigue por la Herzog-Friedrich-Straße hasta el Tejado Dorado y por la Hofgasse hasta la Hofkirche, y termina en el Hofgarten.",
    tip: "Mirá las fachadas de la Herzog-Friedrich-Straße: la Helblinghaus, a pocos pasos del Tejado Dorado, tiene un estuco rococó que parece de pastelería.",
    desde: "Triumphpforte",
    hasta: "Hofgarten (Froschkönig)",
    fuentes: ["Wikivoyage"],
    path: [[47.26268,11.39479],[47.26456,11.39478],[47.26622,11.39392],[47.26857,11.39332],[47.26852,11.39505],[47.26841,11.3951],[47.26861,11.39533],[47.26969,11.39529],[47.26968,11.39548],[47.27066,11.39653],[47.27096,11.39741],[47.27117,11.39755]],
    traza: [[47.26268,11.39479],[47.26456,11.39478],[47.26622,11.39392],[47.26826,11.39329],[47.26827,11.3934],[47.26855,11.39343],[47.26857,11.39332],[47.26852,11.39505],[47.26851,11.39512],[47.26841,11.3951],[47.26851,11.39512],[47.26861,11.39533],[47.26874,11.39519],[47.26969,11.39529],[47.26968,11.39548],[47.26988,11.3955],[47.26987,11.39565],[47.26999,11.39566],[47.27032,11.39606],[47.27035,11.39632],[47.27066,11.39653],[47.27096,11.39741],[47.27117,11.39755]],
  },
  {
    id: "w-innsbruck-inn-alpenzoo",
    name: "Del Innbrücke al Alpenzoo por la orilla norte del Inn",
    wiki: "Alpenzoo",
    km: 1.82,
    visit: 45,
    desc: "Del casco antiguo al zoológico de los Alpes, por la otra orilla del río: sale cerca de la Helblinghaus, cruza el Inn por el Innbrücke, sigue por la Innstraße y toma la Weiherburggasse hasta el castillo de Weiherburg, junto al Alpenzoo.",
    tip: "Al cruzar el Inn por el Innbrücke, recordá que los romanos llamaban Oeni Pons, «puente sobre el Inn», al lugar donde hoy está Innsbruck.",
    desde: "Helblinghaus (Altstadt)",
    hasta: "Schloss Weiherburg (Alpenzoo)",
    fuentes: ["Wikivoyage"],
    path: [[47.2684,11.39189],[47.26909,11.39044],[47.27288,11.39331],[47.27312,11.39254],[47.27442,11.39349],[47.27477,11.3931],[47.27583,11.39339],[47.27788,11.39607],[47.279,11.39639],[47.28043,11.39779],[47.2807,11.39888],[47.28092,11.39835]],
    traza: [[47.2684,11.39189],[47.26844,11.39153],[47.26839,11.39136],[47.26909,11.39044],[47.26995,11.39115],[47.27072,11.39158],[47.2707,11.39167],[47.27138,11.39214],[47.27143,11.39217],[47.27147,11.39204],[47.27207,11.39244],[47.27237,11.39269],[47.27255,11.39302],[47.27288,11.39331],[47.27312,11.39254],[47.27442,11.39349],[47.27477,11.3931],[47.27483,11.39319],[47.27524,11.39332],[47.27583,11.39339],[47.27616,11.39365],[47.27708,11.39497],[47.27741,11.39531],[47.27788,11.39607],[47.279,11.39639],[47.27949,11.39724],[47.27999,11.39765],[47.28043,11.39779],[47.28052,11.39833],[47.2807,11.39888],[47.28082,11.39893],[47.28095,11.39884],[47.28092,11.39835]],
  },
];
