// Paseos a pie de Rothenburg ob der Tauber. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/rothenburg.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/rothenburg.json.
export const PASEOS = [
  {
    id: "w-rothenburg-jakob-markt-plonlein-tauber",
    name: "Rothenburg: de St. Jakob al Marktplatz, el Plönlein y el Tauber",
    wiki: "St._James's_Church,_Rothenburg_ob_der_Tauber",
    km: 0.93,
    visit: 25,
    desc: "El paseo sale de la iglesia de St. Jakob, atraviesa el Marktplatz, la plaza del mercado, con el Rathaus, baja hasta el Plönlein, la pequeña plaza entre dos torres, y sigue por la ladera hasta el puente sobre el río Tauber.",
    tip: "En el Plönlein, desde el punto justo, se ven a la vez la Siebersturm y, más abajo, la Kobolzeller Tor.",
    desde: "Iglesia de St. Jakob",
    hasta: "Puente sobre el Tauber",
    fuentes: ["Wikivoyage"],
    path: [[49.37776,10.17761],[49.37779,10.1782],[49.37748,10.17844],[49.37745,10.17881],[49.37694,10.17899],[49.37687,10.17929],[49.3739,10.18029],[49.37394,10.1799],[49.37297,10.17889],[49.37226,10.17709],[49.37236,10.17664],[49.37268,10.17635]],
    traza: [[49.37776,10.17761],[49.37776,10.17781],[49.37772,10.17782],[49.37779,10.1782],[49.37764,10.17824],[49.37763,10.17834],[49.37748,10.17844],[49.37745,10.17881],[49.37694,10.17899],[49.37687,10.17929],[49.3739,10.18029],[49.37387,10.18],[49.37394,10.1799],[49.37351,10.17963],[49.37297,10.17889],[49.37297,10.17874],[49.37268,10.17784],[49.37226,10.17709],[49.37236,10.17664],[49.37268,10.17635]],
  },
];
