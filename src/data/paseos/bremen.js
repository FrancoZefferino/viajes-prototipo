// Paseos a pie de Bremen. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/bremen.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/bremen.json.
export const PASEOS = [
  {
    id: "w-bremen-schnoor-rathaus-schlachte",
    name: "Bremen: del Schnoor al Rathaus, la Böttcherstraße y la Schlachte",
    wiki: "Bremen_City_Hall",
    km: 0.92,
    visit: 25,
    desc: "El paseo sale del Schnoor, el barrio más antiguo de Bremen, pasa por la catedral de San Pedro y la plaza del mercado, con el Rathaus y el Roland, sigue por la Böttcherstraße y termina en la Schlachte, el paseo junto al río Weser.",
    tip: "La estatua del Roland, frente al Rathaus, es el caballero Roland, héroe de un poema medieval.",
    desde: "Schnoor",
    hasta: "Schlachte",
    fuentes: ["Wikivoyage"],
    path: [[53.07281,8.80973],[53.07312,8.80882],[53.074,8.80934],[53.0742,8.80878],[53.07467,8.8093],[53.07492,8.80865],[53.07549,8.80813],[53.07611,8.80716],[53.07559,8.80608],[53.0757,8.80575],[53.07523,8.80353],[53.0761,8.80222]],
    traza: [[53.07281,8.80973],[53.07312,8.80882],[53.07362,8.80905],[53.074,8.80934],[53.0742,8.80878],[53.07467,8.8093],[53.07492,8.80865],[53.07549,8.80813],[53.07611,8.80716],[53.07582,8.80642],[53.07559,8.80608],[53.0757,8.80575],[53.07523,8.80353],[53.07566,8.80308],[53.07559,8.80291],[53.0761,8.80222]],
  },
];
