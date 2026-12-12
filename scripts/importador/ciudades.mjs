// Las 13 ciudades del importador: centro, radio de búsqueda, idioma local, mínimos de fama y tope de lugares.
// lng/lat: centro de la ciudad · km: radio · lang: idioma local (los nombres salen en español y, si no hay, en éste y recién después en inglés)
// alias: cómo se llama la ciudad en los nombres de Wikidata («Iglesia de San Moisès (Venecia)» pierde el «(Venecia)»)
// dl: mínimo de idiomas de Wikipedia con que se baja de Wikidata (bajo, para poder elegir después) · minSl: piso al elegir (menos que eso es ruido)
// tope: lugares como máximo contando los escritos a mano (120 las grandes; en las chicas el piso corta antes: entre 30 y 50)
// excluir: lugares que se revisaron a mano y no sirven (hoteles que figuran como monumento, lo que ya no existe, estadios de barrio…), por su número de Wikidata.
export const CIUDADES = [
  { id: 'madrid',    nombre: 'Madrid',    lng: -3.7038, lat: 40.4168, km: 8,   lang: 'es', alias: ['Madrid'], dl: 6, minSl: 7, tope: 120, existente: true,
    excluir: ['Q1423431', 'Q1635932', 'Q3145654', 'Q3567521', 'Q2735873'] },     // Madrid Arena y Palacio Vistalegre (recintos de espectáculos), Hotel Ritz, Hotel Palace, Templo mormón
  { id: 'barcelona', nombre: 'Barcelona', lng: 2.1686,  lat: 41.3874, km: 8,   lang: 'ca', alias: ['Barcelona'], dl: 5, minSl: 6, tope: 120, existente: true, excluir: [] },
  { id: 'berlin',    nombre: 'Berlín',    lng: 13.3777, lat: 52.5163, km: 11,  lang: 'de', alias: ['Berlín', 'Berlin'], dl: 8, minSl: 10, tope: 120, existente: true,
    excluir: ['Q153491', 'Q548850', 'Q700216', 'Q19094'] },          // sitio del Führerbunker (hoy un estacionamiento), AquaDom (destruido), Museos Estatales (institución), conjunto de viviendas
  { id: 'munich',    nombre: 'Múnich',    lng: 11.5755, lat: 48.1374, km: 10,  lang: 'de', alias: ['Múnich', 'Munich', 'München'], dl: 5, minSl: 6, tope: 120, existente: true,
    excluir: ['Q847155'] },                                          // montaña rusa del Oktoberfest
  { id: 'roma',      nombre: 'Roma',      lng: 12.4964, lat: 41.9028, km: 9,   lang: 'it', alias: ['Roma', 'Rome'], dl: 9, minSl: 12, tope: 120, existente: true, excluir: [] },
  { id: 'milan',     nombre: 'Milán',     lng: 9.1900,  lat: 45.4642, km: 7,   lang: 'it', alias: ['Milán', 'Milan', 'Milano'], dl: 5, minSl: 6, tope: 120, existente: false,
    excluir: ['Q3866050'] },                                         // mezquita de Segrate (otro municipio)
  { id: 'venecia',   nombre: 'Venecia',   lng: 12.3346, lat: 45.4372, km: 5.5, lang: 'it', alias: ['Venecia', 'Venice', 'Venezia'], dl: 5, minSl: 7, tope: 120, existente: true,
    excluir: ['Q1758658', 'Q2717404', 'Q544119'] },                   // Tronchetto (estacionamiento), Piazzale Roma (terminal de ómnibus) y Sacca Fisola (isla artificial de viviendas)
  { id: 'lisboa',    nombre: 'Lisboa',    lng: -9.1394, lat: 38.7139, km: 8,   lang: 'pt', alias: ['Lisboa', 'Lisbon'], dl: 5, minSl: 6, tope: 120, existente: true,
    excluir: ['Q901283'] },                                          // «Tercera travesía del Tajo» (puente que no existe)
  { id: 'paris',     nombre: 'París',     lng: 2.3522,  lat: 48.8566, km: 9,   lang: 'fr', alias: ['París', 'Paris'], dl: 12, minSl: 14, tope: 120, existente: true,
    excluir: ['Q810700', 'Q912192'] },                               // Bataclan (sala de espectáculos), Hôtel Matignon (residencia del primer ministro)
  { id: 'niza',      nombre: 'Niza',      lng: 7.2661,  lat: 43.7003, km: 6,   lang: 'fr', alias: ['Niza', 'Nice'], dl: 4, minSl: 5, tope: 40, existente: false, excluir: [] },
  { id: 'praga',     nombre: 'Praga',     lng: 14.4208, lat: 50.0870, km: 7,   lang: 'cs', alias: ['Praga', 'Prague', 'Praha'], dl: 6, minSl: 8, tope: 120, existente: true,
    excluir: ['Q1706629'] },                                         // monumento a Stalin (ya no existe)
  { id: 'viena',     nombre: 'Viena',     lng: 16.3738, lat: 48.2082, km: 9,   lang: 'de', alias: ['Viena', 'Vienna', 'Wien'], dl: 7, minSl: 9, tope: 120, existente: true, excluir: [] },
  { id: 'salzburgo', nombre: 'Salzburgo', lng: 13.0450, lat: 47.8000, km: 6,   lang: 'de', alias: ['Salzburgo', 'Salzburg'], dl: 4, minSl: 5, tope: 40, existente: false, excluir: [] },
];
