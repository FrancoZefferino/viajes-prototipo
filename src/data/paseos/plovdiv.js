// Paseos a pie de Plovdiv. Archivo generado por scripts/paseos/generar.mjs. No se edita a mano:
// se cambia la definición (scripts/paseos/definiciones/plovdiv.mjs) y se genera de nuevo.
// traza: el recorrido, calculado una vez por un servicio de rutas a pie sobre OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), pasando por
// puntos tomados de OpenStreetMap, Wikidata y los lugares de Belanco. path: hasta 12 puntos de esa traza (lo que usa el planificador).
// km es el largo de la traza; visit, una estimación por fórmula. El control de cada paseo está en scripts/paseos/controles/plovdiv.json.
export const PASEOS = [
  {
    id: "w-plovdiv-jardin-zar-simeon-estadio-romano",
    name: "La peatonal de Plovdiv: del jardín del Zar Simeón a Dzhumaya",
    wiki: "Stadium_of_Philippopolis",
    km: 0.91,
    visit: 25,
    desc: "Por la calle peatonal Knyaz Aleksandar I, la principal de la ciudad, entre el jardín del Zar Simeón y la mezquita Dzhumaya: el odeón romano y el estadio romano bajo la calle.",
    tip: "El estadio romano está literalmente debajo de las calles del centro: asomate junto a la mezquita para ver una parte de las gradas.",
    desde: "Jardín del Zar Simeón",
    hasta: "Mezquita Dzhumaya",
    fuentes: ["Wikivoyage"],
    path: [[42.14084,24.7474],[42.14131,24.7481],[42.14146,24.74795],[42.14178,24.7484],[42.14233,24.74834],[42.14244,24.74873],[42.14305,24.7493],[42.14308,24.74965],[42.14466,24.74946],[42.14715,24.74817],[42.14758,24.74832],[42.14778,24.74819]],
    traza: [[42.14084,24.7474],[42.14131,24.7481],[42.14146,24.74795],[42.14178,24.7484],[42.14233,24.74834],[42.14243,24.74851],[42.14244,24.74873],[42.14305,24.7493],[42.14308,24.74965],[42.14466,24.74946],[42.14552,24.7491],[42.14715,24.74817],[42.14743,24.74814],[42.14758,24.74832],[42.14778,24.74819]],
  },
  {
    id: "w-plovdiv-dzhumaya-teatro-romano-nebet-tepe",
    name: "El casco antiguo de Plovdiv: de la peatonal a Nebet Tepe",
    wiki: "Roman_theatre_of_Philippopolis",
    km: 1.1,
    visit: 30,
    desc: "Entre la peatonal Knyaz Aleksandar I, junto a la mezquita Dzhumaya, y Nebet Tepe, por el casco antiguo, de calles empedradas y casas del Renacimiento búlgaro: el teatro romano, la iglesia de Constantino y Elena y el Museo Etnográfico.",
    tip: "El teatro romano, parcialmente restaurado y con vista a la ciudad, todavía se usa para conciertos: vale la pena asomarse.",
    desde: "Calle Knyaz Aleksandar I",
    hasta: "Nebet Tepe",
    fuentes: ["Wikivoyage"],
    path: [[42.14551,24.7491],[42.14715,24.74817],[42.14778,24.74819],[42.14766,24.74831],[42.14806,24.74974],[42.14767,24.75053],[42.14764,24.7515],[42.14995,24.75272],[42.14975,24.75319],[42.14987,24.7533],[42.14995,24.75272],[42.15095,24.75276]],
    traza: [[42.14551,24.7491],[42.14715,24.74817],[42.14743,24.74814],[42.14758,24.74832],[42.14778,24.74819],[42.14766,24.74831],[42.14801,24.74921],[42.14806,24.74974],[42.14767,24.75053],[42.14775,24.75137],[42.14764,24.7515],[42.14775,24.75137],[42.14819,24.75167],[42.1484,24.75171],[42.14885,24.75211],[42.14995,24.75272],[42.14975,24.75319],[42.14987,24.7533],[42.14975,24.75319],[42.14995,24.75272],[42.15014,24.7528],[42.15068,24.75271],[42.15095,24.75276]],
  },
];
