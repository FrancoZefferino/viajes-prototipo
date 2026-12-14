// Las ciudades del importador (13 en la v57, 63 desde la v57.1): centro, radio de búsqueda, idioma local, mínimos de fama y tope de lugares.
// lng/lat: centro de la ciudad · km: radio · lang: idioma local (los nombres salen en español y, si no hay, en éste y recién después en inglés)
// alias: cómo se llama la ciudad en los nombres de Wikidata («Iglesia de San Moisès (Venecia)» pierde el «(Venecia)»)
// dl: mínimo de idiomas de Wikipedia con que se baja de Wikidata y por debajo del cual no se usa nada, ni para completar · minSl: piso al elegir (menos que eso se usa solo para completar hasta el mínimo)
// tope: lugares como máximo contando los escritos a mano (120 las grandes; en las chicas el piso corta antes: entre 30 y 50)
// nivel: cuánto más caro (>1) o barato (<1) es el lugar que el resto de Europa occidental; solo mueve los precios ESTIMADOS por tipo (nunca un dato de OpenStreetMap)
// excluir: lugares que se revisaron a mano y no sirven (hoteles que figuran como monumento, lo que ya no existe, estadios de barrio…), por su número de Wikidata.
// incluir: lugares famosos que ninguna regla reconoce (barrios, calles, plazas, bibliotecas con visita…), agregados a mano con su tipo: { Q… : 'tipo' }. Entran siempre (si también están en «excluir», gana «excluir»).
import { COTIZACION } from '../../src/data/monedas.js';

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
  // ---- v57.1: 50 ciudades más (Londres ya tenía lugares escritos a mano; las demás son nuevas) ----
  // nivel: cuánto más caro o barato que el precio base (estimado a ojo: 1 = como el resto de Europa occidental); solo mueve las estimaciones por tipo, nunca un dato de OpenStreetMap.
  { id: 'londres',   nombre: 'Londres',   lng: -0.1276, lat: 51.5072, km: 10.5, lang: 'en', alias: ['Londres', 'London'], dl: 8, minSl: 10, tope: 120, existente: true, nivel: 1.1, incluir: { Q192687: 'calle', Q23308: 'museo', Q7725501: 'museo', Q215255: 'plaza', Q55019: 'plaza' }, excluir: ['Q2916209'] },   // incluir: Downing Street · Biblioteca Británica · Shakespeare's Globe · Piccadilly Circus · Covent Garden · excluir: Salón Condal (County Hall, nombre mal traducido)
  { id: 'amsterdam', nombre: 'Ámsterdam', lng: 4.8936,  lat: 52.3732, km: 6,    lang: 'nl', alias: ['Ámsterdam', 'Amsterdam'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 1.4, incluir: { Q340013: 'casco' }, excluir: [] },   // incluir: Canales de Ámsterdam (UNESCO)
  { id: 'florencia', nombre: 'Florencia', lng: 11.2558, lat: 43.7731, km: 5.5,  lang: 'it', alias: ['Florencia', 'Florence', 'Firenze'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 1.4, incluir: { Q839746: 'monumento', Q856419: 'monumento' }, excluir: ['Q2280593'] },   // incluir: Loggia della Signoria · Biblioteca Laurenciana · excluir: Tumba del antipapa Juan XXIII (está dentro del Baptisterio)
  { id: 'budapest',  nombre: 'Budapest',  lng: 19.0500, lat: 47.4979, km: 8,    lang: 'hu', alias: ['Budapest'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 0.8, incluir: { Q493117: 'monumento' }, excluir: ['Q2605415'] },   // incluir: Bastión de los Pescadores · excluir: Gueto de Budapest (una zona, no un lugar)
  { id: 'estambul',  nombre: 'Estambul',  lng: 28.9740, lat: 41.0200, km: 10,   lang: 'tr', alias: ['Estambul', 'Istanbul', 'İstanbul', 'Constantinopla'], dl: 6, minSl: 8, tope: 120, existente: false, nivel: 1.2, excluir: [] },
  { id: 'edimburgo', nombre: 'Edimburgo', lng: -3.1883, lat: 55.9533, km: 6,    lang: 'en', alias: ['Edimburgo', 'Edinburgh'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 1.1, excluir: [] },
  { id: 'atenas',    nombre: 'Atenas',    lng: 23.7300, lat: 37.9750, km: 7,    lang: 'en', alias: ['Atenas', 'Athens'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 1.2, incluir: { Q147478: 'palacio' }, excluir: [] },   // incluir: Zappeion ·  lang en: los nombres griegos salen en alfabeto griego
  { id: 'sevilla',   nombre: 'Sevilla',   lng: -5.9930, lat: 37.3860, km: 6,    lang: 'es', alias: ['Sevilla', 'Seville'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 1.0, incluir: { Q477051: 'monumento' }, excluir: [] },   // incluir: Archivo General de Indias
  { id: 'oporto',    nombre: 'Oporto',    lng: -8.6120, lat: 41.1460, km: 6,    lang: 'pt', alias: ['Oporto', 'Porto'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 0.9, excluir: [] },
  { id: 'copenhague', nombre: 'Copenhague', lng: 12.5683, lat: 55.6761, km: 8,  lang: 'da', alias: ['Copenhague', 'Copenhagen', 'København'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 1.5, incluir: { Q202206: 'casco', Q214619: 'monumento' }, excluir: ['Q1201043', 'Q4992047'] },   // incluir: Christiania · La Sirenita · excluir: Instituto Danés del Cine · Piedra de Sørup (pieza de museo)
  { id: 'estocolmo', nombre: 'Estocolmo', lng: 18.0700, lat: 59.3250, km: 11,   lang: 'sv', alias: ['Estocolmo', 'Stockholm'], dl: 6, minSl: 8, tope: 120, existente: false, nivel: 1.4, incluir: { Q579854: 'casco', Q831527: 'isla' }, excluir: ['Q1146587'] },   // incluir: Gamla Stan · Djurgården · excluir: Instituto Sueco del Cine
  { id: 'cracovia',  nombre: 'Cracovia',  lng: 19.9370, lat: 50.0614, km: 6,    lang: 'pl', alias: ['Cracovia', 'Kraków', 'Krakow', 'Cracow'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 0.6, incluir: { Q93706: 'casco', Q286522: 'museo' }, excluir: ['Q309472'] },   // incluir: Kazimierz · Fábrica de Oskar Schindler · excluir: Gueto de Cracovia
  { id: 'dubrovnik', nombre: 'Dubrovnik', lng: 18.1080, lat: 42.6410, km: 4,    lang: 'hr', alias: ['Dubrovnik'], dl: 4, minSl: 5, tope: 50, existente: false, nivel: 1.4, incluir: { Q1818100: 'calle' }, excluir: [] },   // incluir: Stradun
  { id: 'dublin',    nombre: 'Dublín',    lng: -6.2600, lat: 53.3440, km: 6,    lang: 'en', alias: ['Dublín', 'Dublin'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 1.2, incluir: { Q856559: 'museo' }, excluir: [] },   // incluir: Biblioteca del Trinity College
  { id: 'brujas',    nombre: 'Brujas',    lng: 3.2247,  lat: 51.2090, km: 2.5,  lang: 'nl', alias: ['Brujas', 'Bruges', 'Brugge'], dl: 4, minSl: 5, tope: 50, existente: false, nivel: 1.0, excluir: [] },
  { id: 'napoles',   nombre: 'Nápoles',   lng: 14.2550, lat: 40.8450, km: 7,    lang: 'it', alias: ['Nápoles', 'Naples', 'Napoli'], dl: 6, minSl: 8, tope: 120, existente: false, nivel: 0.9, excluir: [] },
  { id: 'granada',   nombre: 'Granada',   lng: -3.5940, lat: 37.1760, km: 4,    lang: 'es', alias: ['Granada'], dl: 4, minSl: 5, tope: 50, existente: false, nivel: 1.2, incluir: { Q576339: 'casco' }, excluir: [] },   // incluir: Albaicín
  { id: 'bruselas',  nombre: 'Bruselas',  lng: 4.3600,  lat: 50.8500, km: 6,    lang: 'fr', alias: ['Bruselas', 'Brussels', 'Bruxelles'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 1.0, incluir: { Q377500: 'museo' }, excluir: [] },   // incluir: Museos Reales de Bellas Artes
  { id: 'lucerna',   nombre: 'Lucerna',   lng: 8.3071,  lat: 47.0502, km: 5,  lang: 'de', alias: ['Lucerna', 'Lucerne', 'Luzern'], dl: 3, minSl: 5, tope: 50, existente: false, nivel: 1.5, excluir: [] },
  { id: 'valencia',  nombre: 'Valencia',  lng: -0.3700, lat: 39.4699, km: 6,    lang: 'es', alias: ['Valencia', 'València'], dl: 5, minSl: 5, tope: 50, existente: false, nivel: 0.9, incluir: { Q588009: 'monumento' }, excluir: [] },   // incluir: Lonja de la Seda
  { id: 'tallin',    nombre: 'Tallin',    lng: 24.7453, lat: 59.4370, km: 5,    lang: 'et', alias: ['Tallin', 'Tallinn'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 0.9, incluir: { Q11883539: 'monumento' }, excluir: [] },   // incluir: Casa de los Cabezas Negras
  { id: 'split',     nombre: 'Split',     lng: 16.4402, lat: 43.5081, km: 5,  lang: 'hr', alias: ['Split'], dl: 4, minSl: 5, tope: 50, existente: false, nivel: 0.9, excluir: [] },
  { id: 'estrasburgo', nombre: 'Estrasburgo', lng: 7.7500, lat: 48.5839, km: 4.5, lang: 'fr', alias: ['Estrasburgo', 'Strasbourg', 'Straßburg'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 0.9, incluir: { Q1895943: 'casco' }, excluir: [] },   // incluir: Gran Isla
  { id: 'bolonia',   nombre: 'Bolonia',   lng: 11.3426, lat: 44.4938, km: 4.5,  lang: 'it', alias: ['Bolonia', 'Bologna'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 0.8, excluir: ['Q1092493'] },   // excluir: Cineteca di Bologna
  { id: 'verona',    nombre: 'Verona',    lng: 10.9916, lat: 45.4384, km: 4,    lang: 'it', alias: ['Verona'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 0.9, excluir: [] },
  { id: 'bergen',    nombre: 'Bergen',    lng: 5.3280,  lat: 60.3950, km: 6,    lang: 'nb', alias: ['Bergen'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 1.3, incluir: { Q153430: 'monumento' }, excluir: ['Q1770239'] },   // incluir: Bryggen · excluir: Hospital universitario de Haukeland
  { id: 'reikiavik', nombre: 'Reikiavik', lng: -21.9330, lat: 64.1470, km: 6.5,   lang: 'is', alias: ['Reikiavik', 'Reykjavik', 'Reykjavík'], dl: 5, minSl: 5, tope: 50, existente: false, nivel: 1.5, incluir: { Q1067075: 'monumento' }, excluir: [] },   // incluir: Höfði
  { id: 'lavaleta',  nombre: 'La Valeta', lng: 14.5120, lat: 35.9010, km: 3.5,  lang: 'mt', alias: ['La Valeta', 'Valletta'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 0.8, incluir: { Q19882533: 'palacio', Q576808: 'monumento' }, excluir: [] },   // incluir: Casa del Parlamento · Ópera Real (ruinas)
  { id: 'lyon',      nombre: 'Lyon',      lng: 4.8330,  lat: 45.7640, km: 5.5,  lang: 'fr', alias: ['Lyon'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 0.9, excluir: [] },
  { id: 'zurich',    nombre: 'Zúrich',    lng: 8.5400,  lat: 47.3730, km: 5.5,  lang: 'de', alias: ['Zúrich', 'Zurich', 'Zürich'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 1.6, excluir: ['Q688143'] },   // excluir: Cinémathèque suisse
  { id: 'sansebastian', nombre: 'San Sebastián', lng: -1.9900, lat: 43.3200, km: 4, lang: 'es', alias: ['San Sebastián', 'San Sebastian', 'Donostia'], dl: 4, minSl: 5, tope: 50, existente: false, nivel: 1.0, excluir: [] },
  { id: 'burdeos',   nombre: 'Burdeos',   lng: -0.5750, lat: 44.8400, km: 5,    lang: 'fr', alias: ['Burdeos', 'Bordeaux'], dl: 4, minSl: 5, tope: 50, existente: false, nivel: 0.9, excluir: [] },
  { id: 'palermo',   nombre: 'Palermo',   lng: 13.3562, lat: 38.1156, km: 8,    lang: 'it', alias: ['Palermo'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 0.8, excluir: [] },
  { id: 'gante',     nombre: 'Gante',     lng: 3.7250,  lat: 51.0540, km: 3.5,  lang: 'nl', alias: ['Gante', 'Ghent', 'Gent'], dl: 4, minSl: 5, tope: 50, existente: false, nivel: 0.9, excluir: [] },
  { id: 'liubliana', nombre: 'Liubliana', lng: 14.5058, lat: 46.0511, km: 4,    lang: 'sl', alias: ['Liubliana', 'Ljubljana'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 0.8, excluir: [] },
  { id: 'varsovia',  nombre: 'Varsovia',  lng: 21.0150, lat: 52.2300, km: 9,    lang: 'pl', alias: ['Varsovia', 'Warsaw', 'Warszawa'], dl: 6, minSl: 8, tope: 120, existente: false, nivel: 0.6, incluir: { Q47473: 'palacio' }, excluir: ['Q154607'] },   // incluir: Palacio de Wilanów · excluir: Gueto de Varsovia (queda su monumento)
  { id: 'hamburgo',  nombre: 'Hamburgo',  lng: 9.9900,  lat: 53.5450, km: 8,    lang: 'de', alias: ['Hamburgo', 'Hamburg'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 1.0, incluir: { Q661881: 'casco', Q542783: 'monumento' }, excluir: ['Q456140'] },   // incluir: Speicherstadt · Chilehaus · excluir: Star-Club (ya no existe)
  { id: 'oslo',      nombre: 'Oslo',      lng: 10.7300, lat: 59.9200, km: 8,    lang: 'nb', alias: ['Oslo'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 1.6, incluir: { Q34771: 'monumento' }, excluir: ['Q6514373'] },   // incluir: Holmenkollen · excluir: Instituto Noruego de Cinematografía
  { id: 'helsinki',  nombre: 'Helsinki',  lng: 24.9384, lat: 60.1699, km: 6,    lang: 'fi', alias: ['Helsinki', 'Helsingfors'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 1.2, excluir: ['Q11881923', 'Q646339'] },   // excluir: Instituto Audiovisual Nacional · Hotel Torni
  { id: 'malaga',    nombre: 'Málaga',    lng: -4.4200, lat: 36.7200, km: 4.5,  lang: 'es', alias: ['Málaga', 'Malaga'], dl: 3, minSl: 5, tope: 50, existente: false, nivel: 0.9, excluir: [] },
  { id: 'siena',     nombre: 'Siena',     lng: 11.3308, lat: 43.3188, km: 2.5,  lang: 'it', alias: ['Siena'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 1.0, excluir: [] },
  { id: 'riga',      nombre: 'Riga',      lng: 24.1052, lat: 56.9496, km: 4,    lang: 'lv', alias: ['Riga'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 0.8, incluir: { Q74736: 'monumento', Q282196: 'monumento' }, excluir: ['Q698342'] },   // incluir: Casa de los Cabezas Negras · Tres Hermanos · excluir: Gueto de Riga (queda su museo)
  { id: 'gdansk',    nombre: 'Gdansk',    lng: 18.6350, lat: 54.3750, km: 7.5,  lang: 'pl', alias: ['Gdansk', 'Gdańsk', 'Danzig'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 0.6, incluir: { Q517081: 'monumento' }, excluir: [] },   // incluir: Westerplatte
  { id: 'bucarest',  nombre: 'Bucarest',  lng: 26.1000, lat: 44.4350, km: 7,    lang: 'ro', alias: ['Bucarest', 'Bucharest', 'București'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 0.5, incluir: { Q1827587: 'casco', Q1855757: 'monumento' }, excluir: [] },   // incluir: Lipscani · Curtea Veche
  { id: 'innsbruck', nombre: 'Innsbruck', lng: 11.3940, lat: 47.2680, km: 5,    lang: 'de', alias: ['Innsbruck'], dl: 4, minSl: 5, tope: 50, existente: false, nivel: 1.1, incluir: { Q672833: 'monumento' }, excluir: [] },   // incluir: Trampolín de Bergisel
  { id: 'marsella',  nombre: 'Marsella',  lng: 5.3720,  lat: 43.2960, km: 6,    lang: 'fr', alias: ['Marsella', 'Marseille'], dl: 5, minSl: 5, tope: 50, existente: false, nivel: 0.8, incluir: { Q1412364: 'monumento', Q1464953: 'isla' }, excluir: [] },   // incluir: Unité d'Habitation · Archipiélago de Frioul
  { id: 'vilna',     nombre: 'Vilna',     lng: 25.2850, lat: 54.6870, km: 4,    lang: 'lt', alias: ['Vilna', 'Vilnius'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 0.7, incluir: { Q945499: 'casco' }, excluir: ['Q707539'] },   // incluir: Užupis · excluir: Gueto de Vilna
  { id: 'sarajevo',  nombre: 'Sarajevo',  lng: 18.4200, lat: 43.8570, km: 5.5,  lang: 'bs', alias: ['Sarajevo'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 0.5, excluir: ['Q8079798'] },   // excluir: puente Čobanija (ya está la mezquita con el mismo nombre)
  { id: 'colonia',   nombre: 'Colonia',   lng: 6.9583,  lat: 50.9413, km: 6,    lang: 'de', alias: ['Colonia', 'Cologne', 'Köln'], dl: 5, minSl: 6, tope: 120, existente: false, nivel: 0.9, excluir: [] },
  { id: 'kotor',     nombre: 'Kotor',     lng: 18.7712, lat: 42.4247, km: 12,    lang: 'hr', alias: ['Kotor', 'Cattaro'], dl: 3, minSl: 4, tope: 50, existente: false, nivel: 0.7, excluir: [] },
];

// Moneda de cada ciudad (v58.7: cada ciudad con la suya, ver src/data/monedas.js). En ella se leen los montos de OpenStreetMap («charge=4000 HUF») y en ella se guardan, tal cual y sin pasarlos a euros.
// Los precios ESTIMADOS por tipo de lugar se calculan en euros de Europa occidental y se pasan a la moneda local con la cotización de referencia (COTIZACION, BCE) por el nivel de la ciudad.
// Londres, Edimburgo y Praga traen su factor a mano, el de siempre. Croacia, Montenegro, Estonia, Letonia, Lituania, Malta, Eslovenia, Irlanda, Grecia y Finlandia usan el euro.
const MONEDA = {
  praga: { moneda: 'CZK', fx: 25 },
  londres: { moneda: 'GBP', fx: 0.85 }, edimburgo: { moneda: 'GBP', fx: 0.85 },
  budapest: { moneda: 'HUF' }, estambul: { moneda: 'TRY' },
  copenhague: { moneda: 'DKK' }, estocolmo: { moneda: 'SEK' },
  cracovia: { moneda: 'PLN' }, varsovia: { moneda: 'PLN' }, gdansk: { moneda: 'PLN' },
  bergen: { moneda: 'NOK' }, oslo: { moneda: 'NOK' },
  reikiavik: { moneda: 'ISK' },
  lucerna: { moneda: 'CHF' }, zurich: { moneda: 'CHF' },
  bucarest: { moneda: 'RON' }, sarajevo: { moneda: 'BAM' },
};
// { moneda: la de la ciudad (y la de los montos de OpenStreetMap), fx: cuánto vale 1 € ahí por el nivel de precios de la ciudad = factor de los precios estimados }
export const monedaDe = c => { const m = MONEDA[c.id] || { moneda: 'EUR' }; return { moneda: m.moneda, fx: (m.fx || COTIZACION.tasas[m.moneda] || 1) * (c.nivel || 1) }; };
