// Etapa 4 del catálogo (37 ciudades, de Lausana a Kaunas: de 213 a 250). La tabla alimenta scripts/dev/alta-ciudades.mjs.
// Cada fila: id, nombre, país, lng, lat, radio en km, clase, idioma local, alias, nivel de precios, moneda, wikiWord (título de Wikipedia en inglés para la foto),
// código de país, zona horaria, walkFactor (0 = el de siempre) y la frase del selector.
// Clases (plan-250, sección 5): grande (hasta 120 lugares), mediana (60 a 100), chica (30 a 60) y pueblo (15 a 30; sin rellenar). Como en las etapas 2 y 3, la clase fija solo el tope
// y los umbrales de Wikidata: la cantidad real la deciden los lugares con fuente que pasan los filtros, y el mínimo de cada ciudad se baja a lo honesto después de mirar el informe.
// Los lugares famosos que ninguna regla reconoce (incluir) y los que no sirven (excluir) se ajustan después de la primera importación, mirando el informe.
// Casos con trato aparte (plan-250, sección 5): Bled (lago de 6 km de vuelta y desfiladero de Vintgar a 4 km), St. Moritz (valle largo con lago, pueblo y cumbres), Budva (casco viejo y Sveti Stefan a 6 km),
// Zakopane (calle principal y base del teleférico a 3 km) y Veliko Tarnovo (fortaleza y aldea de Arbanasi) quedan con radios largos, igual que Rovaniemi o Killarney en la etapa 3.
// Butrint (18 km de Sarandë), Bran (30 km de Brașov), Brijuni (de Pula) y los lagos de Plitvice no entran: son excursiones, no parte de la ciudad.
// Kutná Hora (`p-kutna`) y Český Krumlov (`p-krumlov`) ya eran excursiones de Praga: pasan a ser ciudad (DESTINO_DE_EXCURSION).
// Países nuevos: Liechtenstein, San Marino y Kosovo (COUNTRY_RANK). Monedas: euro en Eslovenia, Croacia, Montenegro, Kosovo, San Marino, Bulgaria (desde el 1/1/2026) y Lituania; franco suizo en Suiza y Liechtenstein;
// y las que ya existen: ALL (Albania), MKD (Macedonia del Norte), RON, PLN, CZK (se escribe «Kč», como Praga) y HUF. No hay monedas nuevas.
export const ETAPA = 4;
export const PRESETS = {
  grande: { dl: 5, minSl: 6, tope: 120 },
  mediana: { dl: 4, minSl: 5, tope: 90 },
  chica: { dl: 4, minSl: 5, tope: 50 },
  pueblo: { dl: 3, minSl: 4, tope: 50, minimo: 15 },
};
export const ALTAS = [
  ['lausana', 'Lausana', 'Suiza', 6.6323, 46.5197, 4, 'mediana', 'fr', ['Lausana', 'Lausanne'], 1.6, 'CHF', 'Lausanne', 'ch', 'Europe/Zurich', 1.2, 'La catedral gótica, el Museo Olímpico frente al lago Lemán y el barrio de Ouchy'],
  ['lugano', 'Lugano', 'Suiza', 8.9511, 46.0037, 3.5, 'chica', 'it', ['Lugano'], 1.6, 'CHF', 'Lugano', 'ch', 'Europe/Zurich', 1.1, 'El paseo del lago, los montes San Salvatore y Brè y las iglesias renacentistas del Tesino'],
  ['stmoritz', 'St. Moritz', 'Suiza', 9.8355, 46.4908, 5, 'pueblo', 'de', ['St. Moritz', 'Sankt Moritz', 'St Moritz'], 1.7, 'CHF', 'St. Moritz', 'ch', 'Europe/Zurich', 1.2, 'El lago, la torre inclinada y el museo Segantini en la estación de esquí alpina del Engadina'],
  ['vaduz', 'Vaduz', 'Liechtenstein', 9.5215, 47.141, 2.5, 'pueblo', 'de', ['Vaduz'], 1.5, 'CHF', 'Vaduz', 'li', 'Europe/Vaduz', 0, 'El castillo del príncipe, la catedral y los museos de la capital de Liechtenstein'],
  ['sanmarino', 'San Marino', 'San Marino', 12.4463, 43.9424, 3, 'pueblo', 'it', ['San Marino', 'Ciudad de San Marino', 'City of San Marino'], 1, '€', 'City of San Marino', 'sm', 'Europe/San_Marino', 1.3, 'Las tres torres sobre el monte Titano y el casco medieval de la república más antigua del mundo'],
  ['bled', 'Bled', 'Eslovenia', 14.103, 46.368, 5, 'pueblo', 'sl', ['Bled'], 1, '€', 'Bled', 'si', 'Europe/Ljubljana', 1.1, 'El castillo sobre el lago, la isla con su iglesia y el desfiladero de Vintgar'],
  ['piran', 'Piran', 'Eslovenia', 13.5683, 45.5283, 2, 'pueblo', 'sl', ['Piran', 'Pirano'], 0.9, '€', 'Piran', 'si', 'Europe/Ljubljana', 1.1, 'La plaza Tartini, las murallas y las callejuelas venecianas sobre el Adriático'],
  ['maribor', 'Maribor', 'Eslovenia', 15.6459, 46.5547, 3, 'chica', 'sl', ['Maribor'], 0.8, '€', 'Maribor', 'si', 'Europe/Ljubljana', 0, 'La Vid Vieja, la catedral, el castillo y el casco antiguo junto al río Drava'],
  ['zagreb', 'Zagreb', 'Croacia', 15.9819, 45.815, 5.5, 'grande', 'hr', ['Zagreb', 'Zagrab'], 0.8, '€', 'Zagreb', 'hr', 'Europe/Zagreb', 0, 'La Ciudad Alta, la catedral, el mercado Dolac y los museos y parques de la capital de Croacia'],
  ['zadar', 'Zadar', 'Croacia', 15.2314, 44.1194, 3, 'chica', 'hr', ['Zadar', 'Zara'], 0.9, '€', 'Zadar', 'hr', 'Europe/Zagreb', 0, 'El órgano marino, el saludo al sol, la iglesia de San Donato y el foro romano'],
  ['rovinj', 'Rovinj', 'Croacia', 13.6387, 45.0812, 2.5, 'pueblo', 'hr', ['Rovinj', 'Rovigno'], 1.1, '€', 'Rovinj', 'hr', 'Europe/Zagreb', 1.1, 'El casco histórico sobre una península, la iglesia de Santa Eufemia y el bosque del Cabo Dorado'],
  ['pula', 'Pula', 'Croacia', 13.8496, 44.8666, 4, 'chica', 'hr', ['Pula', 'Pola'], 0.9, '€', 'Pula', 'hr', 'Europe/Zagreb', 0, 'El anfiteatro romano, el templo de Augusto y el Arco de los Sergios, en la punta de Istria'],
  ['hvar', 'Hvar', 'Croacia', 16.441, 43.1729, 3.5, 'pueblo', 'hr', ['Hvar'], 1.4, '€', 'Hvar (town)', 'hr', 'Europe/Zagreb', 1.15, 'La plaza de San Esteban, el arsenal y la fortaleza sobre la bahía de la isla de Hvar'],
  ['sibenik', 'Šibenik', 'Croacia', 15.8952, 43.735, 3, 'chica', 'hr', ['Šibenik', 'Sibenik'], 0.9, '€', 'Šibenik', 'hr', 'Europe/Zagreb', 1.1, 'La catedral de Santiago, la fortaleza de San Nicolás y el casco antiguo de piedra'],
  ['budva', 'Budva', 'Montenegro', 18.84, 42.2864, 5, 'chica', 'hr', ['Budva'], 0.8, '€', 'Budva', 'me', 'Europe/Podgorica', 0, 'El casco amurallado sobre el mar, la ciudadela y las playas de la Riviera de Budva'],
  ['cetinje', 'Cetinje', 'Montenegro', 18.9142, 42.3931, 2.5, 'pueblo', 'hr', ['Cetinje'], 0.6, '€', 'Cetinje', 'me', 'Europe/Podgorica', 0, 'La antigua capital real: el monasterio, el palacio del rey Nicolás y los museos'],
  ['skopie', 'Skopie', 'Macedonia del Norte', 21.4316, 41.996, 4.5, 'mediana', 'en', ['Skopie', 'Skopje'], 0.5, 'MKD', 'Skopje', 'mk', 'Europe/Skopje', 0, 'El puente de Piedra, la fortaleza Kale, el bazar viejo y la plaza de Macedonia'],
  ['prizren', 'Prizren', 'Kosovo', 20.7414, 42.2139, 2.5, 'chica', 'sq', ['Prizren'], 0.5, '€', 'Prizren', 'xk', 'Europe/Belgrade', 1.1, 'El puente de piedra, la fortaleza, las mezquitas otomanas y el casco viejo junto al río'],
  ['berat', 'Berat', 'Albania', 19.9522, 40.7058, 2, 'pueblo', 'sq', ['Berat'], 0.5, 'ALL', 'Berat', 'al', 'Europe/Tirane', 1.3, 'La ciudad de las mil ventanas: la ciudadela, los barrios Mangalem y Gorica y el río Osum'],
  ['gjirokaster', 'Gjirokastër', 'Albania', 20.1394, 40.0758, 2, 'pueblo', 'sq', ['Gjirokastër', 'Gjirokaster', 'Argirocastro'], 0.5, 'ALL', 'Gjirokastër', 'al', 'Europe/Tirane', 1.3, 'La ciudad de piedra: el castillo, las casas otomanas y el bazar, Patrimonio de la Humanidad'],
  ['saranda', 'Sarandë', 'Albania', 20.005, 39.8753, 3, 'pueblo', 'sq', ['Sarandë', 'Saranda', 'Sarande'], 0.6, 'ALL', 'Sarandë', 'al', 'Europe/Tirane', 1.1, 'El paseo marítimo sobre el mar Jónico, el castillo de Lëkurësi y las ruinas de los Cuarenta Santos'],
  ['plovdiv', 'Plovdiv', 'Bulgaria', 24.7453, 42.1354, 3.5, 'mediana', 'en', ['Plovdiv'], 0.6, '€', 'Plovdiv', 'bg', 'Europe/Sofia', 1.1, 'El teatro romano, el casco antiguo de casas del Renacimiento búlgaro y el barrio Kapana'],
  ['velikotarnovo', 'Veliko Tarnovo', 'Bulgaria', 25.657, 43.0757, 4, 'chica', 'en', ['Veliko Tarnovo', 'Veliko Tărnovo'], 0.5, '€', 'Veliko Tarnovo', 'bg', 'Europe/Sofia', 1.3, 'La fortaleza Tsarevets sobre el río Yantra y el casco antiguo de casas en cascada'],
  ['brasov', 'Brașov', 'Rumania', 25.6012, 45.6427, 4, 'mediana', 'ro', ['Brașov', 'Brasov', 'Kronstadt'], 0.5, 'RON', 'Brașov', 'ro', 'Europe/Bucharest', 0, 'La plaza del Consejo, la Iglesia Negra, la calle Sforii y el monte Tâmpa'],
  ['sibiu', 'Sibiu', 'Rumania', 24.15, 45.7983, 3, 'mediana', 'ro', ['Sibiu', 'Hermannstadt'], 0.5, 'RON', 'Sibiu', 'ro', 'Europe/Bucharest', 0, 'La plaza Grande, el puente de los Mentirosos y las casas con «ojos» de la Transilvania sajona'],
  ['sighisoara', 'Sighișoara', 'Rumania', 24.792, 46.2197, 2, 'pueblo', 'ro', ['Sighișoara', 'Sighisoara', 'Schässburg'], 0.5, 'RON', 'Sighișoara', 'ro', 'Europe/Bucharest', 1.2, 'La ciudadela medieval todavía habitada, la torre del Reloj y la casa de Vlad Dracul'],
  ['clujnapoca', 'Cluj-Napoca', 'Rumania', 23.5899, 46.7712, 4, 'mediana', 'ro', ['Cluj-Napoca', 'Cluj', 'Klausenburg'], 0.5, 'RON', 'Cluj-Napoca', 'ro', 'Europe/Bucharest', 0, 'La plaza de la Unión, la iglesia de San Miguel, el jardín botánico y la colina Cetățuia'],
  ['timisoara', 'Timișoara', 'Rumania', 21.2272, 45.7489, 3.5, 'chica', 'ro', ['Timișoara', 'Timisoara', 'Temeswar'], 0.5, 'RON', 'Timișoara', 'ro', 'Europe/Bucharest', 0, 'La plaza de la Victoria, la catedral ortodoxa y el centro Art Nouveau, Capital Europea de la Cultura 2023'],
  ['breslavia', 'Breslavia', 'Polonia', 17.0385, 51.1079, 5, 'grande', 'pl', ['Breslavia', 'Wrocław', 'Wroclaw', 'Breslau'], 0.6, 'PLN', 'Wrocław', 'pl', 'Europe/Warsaw', 0, 'La plaza del Mercado, los enanos de bronce, la isla de la Catedral y la Sala del Centenario'],
  ['poznan', 'Poznań', 'Polonia', 16.9252, 52.4064, 4, 'mediana', 'pl', ['Poznań', 'Poznan', 'Posen'], 0.6, 'PLN', 'Poznań', 'pl', 'Europe/Warsaw', 0, 'La plaza del Mercado con su ayuntamiento renacentista y la isla de la Catedral'],
  ['zakopane', 'Zakopane', 'Polonia', 19.9496, 49.2992, 6, 'chica', 'pl', ['Zakopane'], 0.6, 'PLN', 'Zakopane', 'pl', 'Europe/Warsaw', 1.1, 'La calle Krupówki, el teleférico a Kasprowy Wierch y las casas de madera de los Tatra'],
  ['ceskykrumlov', 'Český Krumlov', 'Chequia', 14.3175, 48.8127, 2, 'pueblo', 'cs', ['Český Krumlov', 'Cesky Krumlov', 'Krumau'], 0.8, 'Kč', 'Český Krumlov', 'cz', 'Europe/Prague', 1.1, 'El castillo sobre el meandro del Moldava y el casco medieval de cuento, Patrimonio de la Humanidad'],
  ['karlovyvary', 'Karlovy Vary', 'Chequia', 12.8718, 50.2319, 3, 'chica', 'cs', ['Karlovy Vary', 'Karlsbad', 'Carlsbad'], 0.8, 'Kč', 'Karlovy Vary', 'cz', 'Europe/Prague', 1.1, 'Las columnatas y los manantiales termales del balneario más famoso de Bohemia'],
  ['kutnahora', 'Kutná Hora', 'Chequia', 15.2656, 49.9484, 3, 'pueblo', 'cs', ['Kutná Hora', 'Kutna Hora', 'Kuttenberg'], 0.7, 'Kč', 'Kutná Hora', 'cz', 'Europe/Prague', 0, 'La catedral de Santa Bárbara y el osario de Sedlec de la antigua ciudad de la plata'],
  ['eger', 'Eger', 'Hungría', 20.3773, 47.9025, 3, 'chica', 'hu', ['Eger'], 0.7, 'HUF', 'Eger', 'hu', 'Europe/Budapest', 0, 'El castillo, el minarete otomano, la basílica y el Valle de la Bella Mujer con sus bodegas'],
  ['pecs', 'Pécs', 'Hungría', 18.2323, 46.0727, 3.5, 'chica', 'hu', ['Pécs', 'Pecs', 'Fünfkirchen'], 0.7, 'HUF', 'Pécs', 'hu', 'Europe/Budapest', 0, 'La catedral, la mezquita del pachá Gazi Kasim, la necrópolis paleocristiana y el barrio Zsolnay'],
  ['kaunas', 'Kaunas', 'Lituania', 23.9036, 54.8985, 4.5, 'mediana', 'lt', ['Kaunas', 'Kovno'], 0.7, '€', 'Kaunas', 'lt', 'Europe/Vilnius', 0, 'El casco antiguo, el castillo, el funicular de Žaliakalnis y la arquitectura modernista de entreguerras'],
];
