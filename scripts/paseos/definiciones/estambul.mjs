// Paseos a pie de Estambul (v58.23). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos que quedaron afuera: el lado asiático (Kadıköy y Moda), la costa del Bósforo (de Kabataş a Ortaköy) y las murallas de Teodosio. Los artículos de Wikivoyage de esas zonas
// no están entre los bajados y sin ellos los hechos no tendrían fuente; se pueden sumar agregándolos a WV_TITULOS.
// El colegio griego de Fener (Phanar) queda a unos 160 m de la traza del paseo de Fener y Balat: no se nombra. Sultanahmet no pasa por dentro de ninguna mezquita ni museo.
// El Gran Bazar y el Bazar de las Especias son mercados cubiertos, con horario: los paseos pasan por las calles de afuera y no cruzan sus galerías.
// Varios lugares figuran con nombre turco (Beyazıt, Süleymaniye, Soğukçeşme, Hasırcılar…): el texto los deja así y traduce los que tienen forma corriente en español.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-estambul-sultanahmet',
    nombre: 'Sultanahmet: del Hipódromo a Santa Sofía y el parque Gülhane',
    wiki: 'Hagia Sophia',
    anclas: ['osm:w1465114523@0', 'osm:w335347611@0.405', 'osm:w103339333@0.5', 'osm:w484934943@1', 'osm:w4885642@0.5', 'osm:w1147323572@0.5', 'osm:w4885644@1', 'osm:w109156259@0.5', 'osm:w1465114535@1', 'b:wd-Q636978'],
    desde: 'Hipódromo (Atmeydanı)', hasta: 'Museos Arqueológicos (Gülhane)',
    desc: 'El corazón de la ciudad histórica en una sola caminata: arranca en el antiguo Hipódromo, con sus obeliscos y la Fuente Alemana, pasa junto a la Mezquita Azul y por el Milion, rodea Santa Sofía y sigue por la calle empedrada Soğukçeşme, al pie de los muros del palacio de Topkapı, hasta los Museos Arqueológicos, a la entrada del parque Gülhane.',
    tip: 'Santa Sofía y la Mezquita Azul son mezquitas en uso: conviene vestirse con respeto y evitar los momentos de oración.',
    nombra: ['b:wd-Q80541', 'wd:Q387548', 'b:wd-Q322920', 'b:wd-Q1187329', 'b:wd-Q12506', 'b:wd-Q3076126', 'b:wd-Q636978'],
    hechos: [
      { dato: 'La plaza de Sultanahmet fue el hipódromo de la ciudad bizantina y todavía se puede seguir el trazado en forma de U de la antigua pista', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'El hipódromo se abandonó después del ataque de los cruzados de 1204 y la plaza conserva varios monumentos, entre ellos obeliscos y el tronco de la Columna de las Serpientes', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'La Fuente Alemana, en el extremo norte de la plaza, es de 1901 y fue un regalo del káiser Guillermo II al sultán', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'La Mezquita Azul se terminó en 1617 para el sultán Ahmed I y se distingue por su gran cúpula y sus seis minaretes', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'El Milion es lo que queda del monumento del punto cero desde el que se medían las distancias del Imperio bizantino', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'Santa Sofía se terminó en el año 537 y durante más de mil años su cúpula cubrió el mayor espacio cerrado del mundo', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'Santa Sofía fue mezquita desde 1453 hasta 1931, después museo, y desde 2020 vuelve a ser mezquita', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'La calle Soğukçeşme es peatonal y empedrada, baja junto a Santa Sofía hasta la puerta del parque Gülhane y tiene casas de madera de estilo otomano', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'La fuente de Ahmed III es un quiosco rococó de 1728 junto a la entrada del palacio de Topkapı', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-estambul-divanyolu',
    nombre: 'Divan Yolu: del Milion a Beyazıt y la Süleymaniye',
    wiki: 'Mese (Constantinople)',
    anclas: ['osm:w228463988@1', 'osm:w228463993@0.5', 'osm:w214800349@0', 'osm:w229361140@0.5', 'osm:w229361140@0', 'osm:w485179711@0.5', 'osm:w183297162@0.5', 'osm:w183297162@0', 'osm:w4741939@0.5', 'osm:w4741938@0.5', 'osm:w1457536058@0.737'],
    desde: 'Milion (Divan Yolu)', hasta: 'Mezquita de Süleymaniye',
    desc: 'Sigue la antigua Mese, la calle mayor de Constantinopla: sale del Milion por la peatonal Divan Yolu, junto al tranvía, hasta Çemberlitaş y la plaza de Beyazıt, con la puerta del Gran Bazar a un lado. Desde allí sube por el costado de la universidad hasta la Süleymaniye, la gran mezquita de Sinan que domina el Cuerno de Oro.',
    tip: 'La calle comparte espacio con el tranvía: conviene mirar a ambos lados antes de cruzar las vías.',
    nombra: ['b:wd-Q1187329', 'b:wd-Q216511', 'b:wd-Q1247287', 'b:wd-Q1231380', 'b:wd-Q853064', 'osm:w261817324@0', 'b:wd-Q178643'],
    hechos: [
      { dato: 'La Mese, la antigua «calle del medio», baja hacia el oeste desde las alturas de Sultanahmet; su primer tramo se llama Divan Yolu, «camino del consejo de Estado»', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'Todo este tramo desde Sultanahmet está cerrado a los vehículos, en Çemberlitaş, el antiguo Foro de Constantino, la calle pasa a llamarse Yeniçeriler hasta Beyazıt y el tranvía T1 la recorre de punta a punta', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'La Mese fue la calle principal de la antigua Constantinopla', fuente: 'wikidata:Q1247312' },
      { dato: 'La columna de Constantino se levantó en el año 328 en honor del emperador, y los aros de hierro con que se la reforzó, çemberlitaş, dieron nombre al barrio', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'El barrio de Beyazıt se organiza en torno a la mezquita de Beyazıt II, sultán de los siglos XV y XVI que consolidó el Imperio otomano e invitó a instalarse a los judíos expulsados de España', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'La Süleymaniye, obra de Sinan de la década de 1550, está en lo alto de una colina sobre el Cuerno de Oro y era el centro de un gran complejo religioso con madrazas, una cocina pública y un hospital', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'En el pequeño cementerio al este de la Süleymaniye están los mausoleos de Solimán el Magnífico y de su esposa Hurrem, conocida como Roxelana', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
  {
    id: 'w-estambul-eminonu-bazar',
    nombre: 'Eminönü y Mahmutpaşa: del Bazar de las Especias al Gran Bazar',
    wiki: 'Spice Bazaar',
    anclas: ['osm:w23301340@0.509', 'osm:w290774640@0', 'osm:w61670064@0', 'osm:w61670064@0.5', 'osm:w61670064@1', 'osm:w61669703@1', 'osm:w61669703@0.5', 'osm:w61669703@0', 'osm:w183293393@1', 'osm:w183293393@0.5', 'osm:w183293393@0'],
    desde: 'Mezquita Nueva (Eminönü)', hasta: 'Gran Bazar (Mahmutpaşa Yokuşu)',
    desc: 'Un paseo entre mercados: sale de la Mezquita Nueva, junto al puente de Gálata, pasa por el Bazar de las Especias, sigue por la calle Hasırcılar hasta la pequeña mezquita de Rüstem Paşa, vuelve por Tahtakale y sube por la peatonal Mahmutpaşa hasta las puertas del Gran Bazar, entre tiendas que frecuentan los vecinos.',
    tip: 'Para entrar a las mezquitas conviene llevar hombros y rodillas cubiertos.',
    nombra: ['b:wd-Q911720', 'b:wd-Q668641', 'b:wd-Q1137511', 'osm:w303807317'],
    hechos: [
      { dato: 'La Mezquita Nueva, junto al extremo sur del puente de Gálata, se construyó en la década de 1660: es nueva solo para los criterios de la ciudad', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'El Bazar de las Especias (Mısır Çarşısı) es más pequeño que el Gran Bazar y se especializa en hierbas y especias', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'La pequeña mezquita de Rüstem Paşa, en la calle Hasırcılar, la construyó Sinan en 1564 para el gran visir de Solimán el Magnífico y tiene el interior cubierto de cerámica de Iznik', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'Tahtakale, Mercan y Mahmutpaşa son barrios de tiendas que suben desde la plaza de Eminönü, junto al puente de Gálata, hasta la mezquita de Beyazıt II, y los frecuentan los vecinos de la ciudad', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'El Gran Bazar es un enorme mercado histórico cubierto, con más de 4400 tiendas agrupadas por oficio: los plateros en un callejón y las zapaterías en otro', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-estambul-galata-istiklal',
    nombre: 'Gálata e İstiklal: de la escalera Camondo a la plaza Taksim',
    wiki: 'Galata Tower',
    anclas: ['osm:w319029239@1', 'osm:w132148727@0.5', 'osm:w25569553@0.5', 'osm:w92410041@1', 'osm:w92410041@0.5', 'osm:w24790976@0.5', 'osm:w485070951@0', 'osm:w485070951@0.25', 'osm:w485070951@0.5', 'osm:w485070951@0.75', 'osm:w485070951@1'],
    desde: 'Escalera Camondo (Karaköy)', hasta: 'Taksim (final de İstiklal)',
    desc: 'De Karaköy a Taksim, siempre en subida suave: arranca en la escalera Camondo, pasa junto a la torre de Gálata y baja luego por la calle Galip Dede hasta la plaza Tünel, y sigue por la peatonal İstiklal, con su tranvía antiguo, hasta el final, cerca de la plaza Taksim.',
    tip: 'La avenida es peatonal pero el tranvía antiguo la recorre entera: conviene no detenerse sobre los rieles.',
    nombra: ['b:wd-Q91274', 'wd:Q6027749', 'b:wd-Q3329724', 'wd:Q810122', 'b:wd-Q1143790'],
    hechos: [
      { dato: 'La escalera Camondo sube desde la calle Bankalar hacia la torre de Gálata, mezcla el neobarroco con el primer art nouveau y la hizo construir en la década de 1870 Abraham Salomón Camondo, de una familia de financieros y filántropos', fuente: 'wikivoyage:en:Istanbul/Galata' },
      { dato: 'La torre de Gálata la levantaron los genoveses en el siglo XIV sobre las murallas de Gálata, en el punto más alto de su territorio', fuente: 'wikivoyage:en:Istanbul/Galata' },
      { dato: 'En la calle Galip Dede está la logia más antigua de los derviches mevlevíes de Estambul, iniciada en 1491; el edificio actual es de 1855 y desde 2010 es un museo', fuente: 'wikivoyage:en:Istanbul/Galata' },
      { dato: 'El Tünel, abierto en 1875 entre Karaköy y la plaza Tünel, es el segundo ferrocarril subterráneo urbano más antiguo del mundo, después del de Londres', fuente: 'wikivoyage:en:Istanbul/Galata' },
      { dato: 'İstiklal es una avenida peatonal que une tres plazas: Taksim al norte, Galatasaray en el medio, que es apenas un ensanche de la calle, y Tünel en el extremo sur', fuente: 'wikivoyage:en:Istanbul/Galata' },
      { dato: 'Los coches del tranvía antiguo de İstiklal son de la década de 1920, pero las vías son nuevas: se tendieron al peatonalizar la avenida, decisión que la ciudad tomó en 1992', fuente: 'wikivoyage:en:Istanbul/Galata' },
      { dato: 'La iglesia de San Antonio de Padua, sobre İstiklal pero medio oculta tras su portal, es la iglesia en actividad más grande de Turquía', fuente: 'wikivoyage:en:Istanbul/Galata' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-estambul-fener-balat',
    nombre: 'Fener y Balat: del Patriarcado a la sinagoga Ahrida',
    wiki: 'Balat, Fatih',
    anclas: ['osm:w83700038@0', 'osm:w83700038@0.5', 'osm:w95033317@1', 'osm:w95033317@0.5', 'osm:w95033317@0', 'osm:w95039294@0.765'],
    desde: 'Fener (Dr. Sadık Ahmet Cd)', hasta: 'Sinagoga Ahrida (Balat)',
    desc: 'Un paseo corto por la orilla del Cuerno de Oro, en los barrios que fueron el sector no musulmán de la Estambul otomana: parte de Fener, pasa por la catedral patriarcal de San Jorge, sigue por la calle Vodina, a poca distancia de la Iglesia de Hierro búlgara, y llega a Balat, antiguo barrio judío, hasta la sinagoga Ahrida.',
    tip: 'Varios templos de la zona solo se visitan con cita o por fuera: conviene confirmar antes de ir si se puede entrar.',
    nombra: ['b:wd-Q1346546', 'wd:Q2094950', 'wd:Q3393562', 'osm:n14437359628'],
    hechos: [
      { dato: 'La orilla oeste del Cuerno de Oro fue el sector no musulmán de la Estambul otomana, con los barrios de Fener, Balat y Ayvansaray', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'La catedral de San Jorge es modesta por fuera, porque los otomanos no permitían que los templos no musulmanes rivalizaran con las mezquitas, y su importancia es ser la principal iglesia ortodoxa oriental: el Patriarcado está aquí desde 1586', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'La Iglesia de Hierro búlgara es una iglesia de hierro fundido prefabricada: sus piezas se fundieron en Viena, viajaron hasta aquí y se montaron para inaugurarla en 1898', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
      { dato: 'La sinagoga Ahrida la levantaron en la década de 1430 judíos romaniotas llegados de Ohrid, y Balat fue un barrio judío al que desde 1492 se sumaron los expulsados de España', fuente: 'wikivoyage:en:Istanbul/Historical Peninsula' },
    ],
    refs: ['Wikivoyage'],
  },
];
