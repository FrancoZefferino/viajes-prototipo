// Paseos a pie de Linz. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/linz.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/linz.json.
export const PASEOS = [
  {
    id: "w-linz-altstadt",
    name: "De la Martinskirche a la catedral nueva por el casco antiguo",
    wiki: "New_Cathedral,_Linz",
    km: 1.59,
    visit: 40,
    desc: "De la iglesia original más antigua de Austria a la más grande del país: pasa por la Martinskirche, el castillo, la Hofgasse y la Hauptplatz, con su Dreifaltigkeitssäule, sigue por la catedral vieja y la Herrenstraße y termina cerca de la catedral nueva.",
    tip: "En la catedral nueva fijate en las vidrieras: una de ellas, la Linzer Fenster, cuenta escenas de la historia de la ciudad.",
    desde: "Martinskirche",
    hasta: "Catedral nueva (Mariendom)",
    fuentes: ["Wikivoyage"],
    path: [[48.30436,14.27979],[48.30465,14.28158],[48.30603,14.28294],[48.30607,14.28653],[48.30542,14.28694],[48.30578,14.28856],[48.30552,14.28872],[48.30512,14.28766],[48.30463,14.28807],[48.30362,14.28572],[48.30138,14.28713],[48.301,14.28609]],
    traza: [[48.30436,14.27979],[48.30459,14.2807],[48.30454,14.28084],[48.30465,14.28158],[48.30497,14.2815],[48.30589,14.28303],[48.30599,14.2829],[48.30603,14.28294],[48.30587,14.28377],[48.30581,14.28481],[48.30593,14.28567],[48.30608,14.2862],[48.30602,14.28629],[48.30607,14.28653],[48.30542,14.28694],[48.3058,14.28846],[48.30578,14.28856],[48.30559,14.28875],[48.30552,14.28872],[48.30512,14.28766],[48.30463,14.28807],[48.30433,14.2873],[48.30416,14.2873],[48.30416,14.28712],[48.30362,14.28572],[48.30299,14.28601],[48.30174,14.28694],[48.30138,14.28713],[48.30129,14.28709],[48.301,14.28609]],
  },
  {
    id: "w-linz-danubio-cultura",
    name: "La milla de la cultura: del Ars Electronica al Brucknerhaus",
    wiki: "Lentos_Art_Museum",
    km: 1.17,
    visit: 30,
    desc: "La milla de la cultura de Linz, a orillas del Danubio: sale del Ars Electronica Center, cruza el río por el Nibelungenbrücke, pasa frente al Lentos, con su fachada de vidrio que se ilumina en colores cambiantes, y sigue junto al río hasta el Brucknerhaus.",
    tip: "Si te interesa el arte moderno, el Lentos guarda obras de Klimt, Schiele y Kokoschka.",
    desde: "Ars Electronica Center",
    hasta: "Brucknerhaus",
    fuentes: ["Wikivoyage"],
    path: [[48.30922,14.28432],[48.3094,14.28418],[48.30702,14.28592],[48.30685,14.28575],[48.30706,14.2856],[48.30679,14.2858],[48.30706,14.28599],[48.3074,14.28687],[48.30756,14.28679],[48.30805,14.28825],[48.30918,14.29031],[48.31137,14.29285]],
    traza: [[48.30922,14.28432],[48.3094,14.28418],[48.30702,14.28592],[48.30693,14.28597],[48.30685,14.28575],[48.30706,14.2856],[48.30679,14.2858],[48.30687,14.28606],[48.30706,14.28599],[48.3074,14.28687],[48.30756,14.28679],[48.308,14.2879],[48.30805,14.28825],[48.30918,14.29031],[48.30997,14.29137],[48.31137,14.29285]],
  },
];
