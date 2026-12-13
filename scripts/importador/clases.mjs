// Qué es cada cosa. Wikidata clasifica cada lugar con «clases» (p. ej. «basílica menor») que cuelgan unas de otras;
// acá se dice de qué clases madre (por su número Q…, no por su nombre) hay que descender para ser un tipo de lugar de Belanco.
// El orden manda: si un lugar es de varios tipos (castillo y museo), gana el primero de esta lista.
export const GRUPOS = [
  ['castillo',   ['Q23413', 'Q57831']],                                                                          // castillo, fortaleza
  ['iglesia',    ['Q16970', 'Q2977', 'Q44613', 'Q160742', 'Q44539', 'Q32815', 'Q34627', 'Q1370598', 'Q108325']], // iglesia, catedral, monasterio, abadía, templo, mezquita, sinagoga, lugar de culto, capilla
  ['museo',      ['Q33506', 'Q207694', 'Q24699794']],                                                            // museo, museo de arte, edificio de museo
  ['palacio',    ['Q16560', 'Q751876', 'Q25550691', 'Q543654', 'Q65177565', 'Q7138926']],   // palacio, château, ayuntamiento (3 clases), edificio de parlamento
  ['torre',      ['Q12518', 'Q39715']],                                                                          // torre, faro
  ['puente',     ['Q12280']],
  ['plaza',      ['Q174782']],
  ['parque',     ['Q22698', 'Q1107656', 'Q167346', 'Q194195']],                                                  // parque, jardín, jardín botánico, parque de atracciones
  ['zoo',        ['Q43501']],
  ['estadio',    ['Q483110', 'Q589481', 'Q1049757']],
  ['teatro',     ['Q24354', 'Q153562', 'Q8719053', 'Q1060829']],                                                 // teatro, ópera, salas de conciertos
  ['ruinas',     ['Q839954', 'Q109607']],                                                                        // sitio arqueológico, ruinas
  ['muralla',    ['Q57821', 'Q57346', 'Q16748868']],                                                             // fortificación, muralla (Muro de Berlín, murallas, fuertes)
  ['monumento',  ['Q4989906', 'Q5003624', 'Q483453', 'Q1930585', 'Q575759', 'Q82117', 'Q143912', 'Q170980', 'Q28662786', 'Q570116', 'Q1200957', 'Q1081138', 'Q358', 'Q474', 'Q4817', 'Q466544']],   // …acueducto, columna, logia
  ['estatua',    ['Q179700']],                                                                                   // estatua (suelta: pide más fama; si además es monumento, gana «monumento»)
  ['casco',      ['Q676050']],                                                                                   // casco antiguo
  ['isla',       ['Q23442']],
  ['colina',     ['Q54050', 'Q8502', 'Q35509']],
  ['playa',      ['Q40080']],
  ['cementerio', ['Q39614']],
  ['comer',      ['Q11707', 'Q30022']],
  ['comprar',    ['Q37654', 'Q330284', 'Q597052', 'Q21000333']],                                                  // mercados, galerías comerciales y calles comerciales
  ['centro',     ['Q31374404', 'Q11315', 'Q216107']],                                                             // centros comerciales y grandes almacenes (después de «comprar»: si además es un mercado, gana el mercado)
  ['calle',      ['Q79007', 'Q54114', 'Q7543083', 'Q369730', 'Q93338609']],
];

// v58.6 · Clases de Wikidata que, por sí mismas, dicen que el lugar está AL AIRE LIBRE (se ve desde la calle, sin puerta que se cierre): fuente, estatua, escultura,
// puerta de la ciudad, arco, obelisco, columna, memorial, calle, plaza, logia… Un «monumento» con una de estas clases sigue abierto siempre aunque no haya horario
// (si no, se le daría la ventana de 09:00 a 19:00 de los lugares sin dato; ver aplicarSinDato). Va por número de clase, no por nombre: sirve en cualquier idioma.
// A propósito NO están las genéricas (monumento, patrimonio cultural, atracción turística, mausoleo, tumba…): hay casas, criptas y panteones con esas clases.
export const AIRE_LIBRE = [
  'Q483453',                                              // fuente
  'Q860861', 'Q179700', 'Q1779653', 'Q659396',            // escultura, estatua, estatua colosal, estatua ecuestre
  'Q82117', 'Q143912', 'Q12277', 'Q97466153', 'Q53060', 'Q57346',   // puerta de la ciudad, arco de triunfo, arco, arco conmemorativo, puerta, muralla
  'Q170980', 'Q4817', 'Q51845395',                        // obelisco, columna, columna conmemorativa
  'Q5003624', 'Q575759', 'Q20011797', 'Q136703445', 'Q1972766',     // monumento conmemorativo, monumento de guerra, memorial de la Shoah, monumento LGBT, monumento coreológico
  'Q24566025', 'Q640692', 'Q1541043', 'Q178743', 'Q203443', 'Q40843', 'Q11331347', 'Q734271',   // piedra rúnica, llama eterna, tumba del soldado desconocido, estela, lápida, cruz, calvario, fosa común
  'Q466544', 'Q186637', 'Q40097962', 'Q185600',           // logia, arcada, pórtico
  'Q79007', 'Q54114', 'Q174782',                          // calle, bulevar, plaza
];

// Si un lugar llega a alguna de estas clases NO se ofrece, aunque tenga otra clase visitable
// (estaciones, universidades y escuelas, idiomas, partidos, películas, eventos, ciudades y barrios, países, pinturas, personas).
export const NO_VISITABLE = ['Q55488', 'Q928830', 'Q1248784', 'Q3918', 'Q3914', 'Q7278', 'Q34770', 'Q11424', 'Q1656682', 'Q515', 'Q15284',
  'Q486972', 'Q123705', 'Q3024240', 'Q3305213', 'Q7275', 'Q5', 'Q6256', 'Q3624078', 'Q133442',
  ...[]];
// Bolsas de valores y bancos: heredan de «mercado» y se colaban como lugar de compras. Se descartan por su propia clase
// (sin esperar a que se vuelvan a pedir las clases madre) y también entran en NO_VISITABLE para las próximas descargas.
export const DENEGAR_CLASE = ['Q11691', 'Q475000', 'Q7309637', 'Q22687', 'Q2897058', 'Q896525', 'Q66344', 'Q18761864'];
NO_VISITABLE.push(...DENEGAR_CLASE);

// v57.1 · Wikidata a veces le pone a un edificio famoso una clase «no visitable» de más (una catedral que además es «sede episcopal», un castillo que también es «escuela militar»,
// un alcázar que cuelga de «ciudad»). Reglas: (1) una clase MIXTA (que tiene algo visitable y algo no visitable) es un tropiezo de Wikidata y no veta;
// (2) una clase PURA «no visitable» veta, salvo que el lugar tenga además una clase propia de edificio o sitio (TIPOS_FUERTES) y la pura sea de las blandas
// (estación, universidad, asentamiento, barrio, evento…); (3) las que dicen que el lugar ES otra cosa (NO_ES_UN_LUGAR: ciudad, país, persona, película…) vetan siempre.
export const NO_ES_UN_LUGAR = ['Q515', 'Q15284', 'Q133442', 'Q7275', 'Q3024240', 'Q6256', 'Q3624078', 'Q5', 'Q11424', 'Q7278', 'Q34770', 'Q3305213', ...DENEGAR_CLASE];
export const EXIGEN_NOMBRE = ['Q3918', 'Q3914', 'Q55488', 'Q928830', 'Q1248784'];   // universidad, escuela, estación y aeropuerto: aun con una clase de edificio, el nombre tiene que decir qué edificio es (Castelvecchio sí, Universidad de Granada no)
export const TIPOS_FUERTES = ['castillo', 'iglesia', 'museo', 'palacio', 'torre', 'ruinas'];   // un edificio o un sitio por sí mismos
// Clases que valen por su propio número (en las clases ya bajadas no figuran como clase madre; Wikidata las trae como clase directa del lugar).
export const CLASES_PROPIAS = ['Q25550691', 'Q543654', 'Q65177565', 'Q7138926'];

// Si el lugar es de un tipo «museo» y de otro (palacio-museo), es museo solo si el nombre lo dice.
export const PALABRAS_MUSEO = /museo|museu|museum|mus[eé]e|m[uú]zeum|muzeum|galer[ií]|galler|pinacoteca|pinakothek|kunsthalle|kunsthaus/i;

// Una puerta de la ciudad «desciende» de fortificación, pero no es un castillo (salvo que el nombre lo diga).
export const PUERTAS = ['Q82117', 'Q143912', 'Q170980'];

// El nombre desempata cuando un lugar llega a varios tipos (antiguo monasterio que hoy es palacio, palacio que es museo…).
export const PISTAS = {
  monumento: /memorial|memoriale|m[ée]morial|gedenkst|denkmal|monument|p[aá]m[aá]tn[ií]k|pomn[ií]k/i,
  ruinas: /termas|thermae|th[eè]rmes|\bforo\b|\bforos\b|\bforum\b|\bfori\b|anfiteatro|amphitheat|acueducto|aqued|acquedotto|catacumba|catacomb|coliseo|colosseum|colosseo|villa romana|roman villa|yacimiento|ausgrabung/i,
  castillo: /castillo|castle|castel|castell|castelo|ch[aâ]teau|burg\b|fortaleza|fortress|fortezza|forteresse|festung|alc[aá]zar|alcazaba|ciudadela|citadel|\bfort\b|\bforte\b|hrad\b|muralla|walls?\b/i,
  iglesia: /iglesia|catedral|bas[ií]lica|church|kirche|chiesa|[ée]glise|duomo|\bdom\b|cathedral|cath[ée]drale|abad[ií]a|abbey|abbaye|abtei|kloster|monasterio|monast[eè]re|monastery|convento|capilla|chapel|chapelle|kapelle|sinagoga|synagogue|mezquita|mosque|moschea|templo|temple|santuario|sanctuary|igreja|mosteiro|kostel|chr[aá]m|katedr[aá]la|m[uü]nster|minster/i,
  palacio: /palacio|palazzo|palais|palace|pal[aá][cč]|schloss|pazo|palau|pal[aá]cio|ch[aâ]teau|residenz|residencia|\bca'|\bvilla\b/i,
};

// Todas las clases madre que se le piden a Wikidata (sin repetir).
export const TOPS = [...new Set([...GRUPOS.flatMap(g => g[1]), ...NO_VISITABLE])];
