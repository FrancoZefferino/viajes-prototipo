// =====================================================================
// Múnich — lugares, excursiones y caminatas. Horarios, cierres y precios APROXIMADOS (en €): verificar antes de lanzar.
// ids con prefijo "mu-".
// =====================================================================
import { kinds, ALL } from './make.js';
const { mon, mus, par, shop, eat, exc } = kinds('mu-');

export const PLACES = [
  // ---------------- MONUMENTOS ----------------
  mon('marienplatz', 'Marienplatz y el Glockenspiel', 'Marienplatz', 48.1374, 11.5755, ...ALL, 25, 0,
    'La plaza central con el Ayuntamiento Nuevo neogótico y su carillón de muñecos que bailan.',
    'El Glockenspiel suena a las 11 y a las 12 (y a las 17 de marzo a octubre).'),
  mon('rathaus', 'Torre del Ayuntamiento Nuevo', 'New_Town_Hall_(Munich)', 48.1376, 11.5760, '10:00', '20:00', 20, 6.5,
    'Un ascensor sube a la torre de 85 metros con vista sobre la Marienplatz y, con buen tiempo, los Alpes.',
    'Las entradas tienen horario y se compran en la oficina de turismo de la plaza.'),
  mon('frauenkirche', 'Catedral de Nuestra Señora (Frauenkirche)', 'Frauenkirche,_Munich', 48.1386, 11.5733, '08:00', '20:00', 25, 0,
    'Las dos torres con cúpulas de cebolla son el símbolo de Múnich.',
    'Buscá la "huella del diablo" en el piso de la entrada.'),
  mon('residenz', 'Residenz', 'Munich_Residenz', 48.1410, 11.5790, '09:00', '18:00', 120, 10,
    'El palacio de los reyes de Baviera, con 130 salas, el Antiquarium renacentista y el Tesoro.',
    'Con la entrada combinada sumás el Tesoro y el Teatro Cuvilliés.'),
  mon('peter', 'Torre de San Pedro (Alter Peter)', "St._Peter's_Church,_Munich", 48.1364, 11.5756, '09:00', '19:30', 30, 5,
    'La iglesia más antigua de Múnich; sus 306 escalones llevan a la mejor vista de la Marienplatz.',
    'No hay ascensor, pero la vista del Ayuntamiento desde arriba es la mejor.'),
  mon('feldherrnhalle', 'Odeonsplatz y Feldherrnhalle', 'Feldherrnhalle', 48.1425, 11.5774, ...ALL, 15, 0,
    'Una plaza monumental con la logia de los generales y la iglesia amarilla de los Teatinos.',
    'Desde acá empieza el Hofgarten.'),
  mon('asam', 'Iglesia de Asam', 'Asam_Church,_Munich', 48.1351, 11.5697, '09:00', '19:00', 15, 0,
    'Una iglesia barroca diminuta y recargadísima, construida por los hermanos Asam junto a su casa.',
    'Es chica: entrás y salís en un rato, pero impresiona.'),
  mon('nymphenburg', 'Palacio de Nymphenburg', 'Nymphenburg_Palace', 48.1583, 11.5033, '09:00', '18:00', 120, 8,
    'El palacio de verano de los reyes de Baviera, con la Galería de las Bellezas y el museo de carruajes.',
    'El parque es gratis. En invierno el palacio cierra a las 16.'),
  mon('olympia', 'Parque y Torre Olímpica', 'Olympiaturm', 48.1745, 11.5536, '09:00', '23:00', 60, 13,
    'El parque de los Juegos de 1972, con su techo de lona y la torre de 291 metros con vista a los Alpes.',
    'Combinalo con BMW Welt y su museo, que están enfrente.'),
  mon('allianz', 'Allianz Arena (tour)', 'Allianz_Arena', 48.2188, 11.6247, '10:00', '18:00', 90, 25,
    'El estadio del Bayern Múnich, que de noche se ilumina; el tour incluye el museo del club.',
    'Los días de partido no hay tours.'),

  // ---------------- MUSEOS ----------------
  mus('deutsches', 'Deutsches Museum', 'Deutsches_Museum', 48.1299, 11.5834, '09:00', '17:00', 180, 15,
    'Uno de los museos de ciencia y técnica más grandes del mundo: aviones, minas, barcos y experimentos.',
    'Es enorme: elegí antes qué secciones ver.'),
  mus('altepin', 'Alte Pinakothek', 'Alte_Pinakothek', 48.1482, 11.5700, '10:00', '18:00', 120, 9,
    'Grandes maestros europeos: Durero, Rubens, Rembrandt y Leonardo.',
    'Cierra los lunes. Los domingos la entrada cuesta 1 €.', { closed: [1] }),
  mus('moderne', 'Pinakothek der Moderne', 'Pinakothek_der_Moderne', 48.1471, 11.5721, '10:00', '18:00', 120, 10,
    'Arte moderno, diseño y arquitectura en un gran edificio con rotonda.',
    'Cierra los lunes.', { closed: [1] }),
  mus('bmw', 'Museo BMW y BMW Welt', 'BMW_Museum', 48.1770, 11.5560, '10:00', '18:00', 120, 10,
    'Un siglo de autos y motos BMW en un edificio con forma de cuenco; BMW Welt, al lado, es gratis.',
    'El museo cierra los lunes; BMW Welt abre todos los días.', { closed: [1] }),
  mus('lenbachhaus', 'Lenbachhaus', 'Lenbachhaus', 48.1468, 11.5637, '10:00', '18:00', 90, 10,
    'La villa amarilla con la mejor colección del Jinete Azul: Kandinsky, Franz Marc y Gabriele Münter.',
    'Cierra los lunes.', { closed: [1] }),
  mus('bayerisches', 'Museo Nacional Bávaro', 'Bavarian_National_Museum', 48.1432, 11.5904, '10:00', '17:00', 90, 7,
    'Arte y artesanía bávara: armaduras, belenes, tallas góticas y salones de época.',
    'Cierra los lunes. Los domingos cuesta 1 €.', { closed: [1] }),

  // ---------------- PARQUES ----------------
  par('englischer', 'Jardín Inglés (Englischer Garten)', 'Englischer_Garten', 48.1642, 11.6050, ...ALL, 75, 0,
    'Uno de los parques urbanos más grandes del mundo, con surfistas en la ola del Eisbach y un templo griego.',
    'La ola de surf está en la entrada sur, junto al Museo Nacional Bávaro.'),
  par('hofgarten', 'Hofgarten', 'Hofgarten_(Munich)', 48.1430, 11.5800, ...ALL, 20, 0,
    'El jardín renacentista de la Residenz, con un templete en el centro donde a veces hay músicos.',
    'Un lugar tranquilo para descansar entre visitas.'),
  par('nympark', 'Parque de Nymphenburg', 'Nymphenburg_Palace_Park', 48.1580, 11.4960, '06:00', '20:00', 60, 0,
    'El enorme parque del palacio, con un canal, lagos y pequeños pabellones escondidos.',
    'Entrada gratis; los pabellones se pagan aparte.'),
  par('isar', 'Orillas del Isar', 'Isar', 48.1120, 11.5550, ...ALL, 45, 0,
    'Las playas de piedra del río, donde los muniqueses toman sol y hacen asado en verano.',
    'La zona de Flaucher es la más linda.'),

  // ---------------- TIENDAS ----------------
  shop('viktualien', 'Viktualienmarkt', 'Viktualienmarkt', 48.1351, 11.5762, '08:00', '20:00', 45, 0,
    'El mercado al aire libre más famoso, con frutas, quesos, salchichas y un biergarten en el medio.',
    'Cerrado los domingos.', { closed: [0] }),
  shop('kaufinger', 'Kaufingerstraße y Neuhauser Straße', 'Kaufingerstraße', 48.1380, 11.5700, '10:00', '20:00', 45, 0,
    'La calle peatonal de compras entre el Karlstor y la Marienplatz.',
    'Cerrado los domingos.', { closed: [0] }),
  shop('maximilian', 'Maximilianstraße', 'Maximilianstraße_(Munich)', 48.1390, 11.5840, '10:00', '20:00', 40, 0,
    'La avenida de las marcas de lujo, con la Ópera Estatal de Baviera.',
    'Cerrado los domingos.', { closed: [0] }),

  // ---------------- RESTAURANTES Y CERVECERÍAS ----------------
  eat('hofbrauhaus', 'Hofbräuhaus', 'Hofbräuhaus_am_Platzl', 48.1376, 11.5797, '09:00', '23:30', 90, 0,
    'La cervecería más famosa del mundo (1589), con mesas largas, banda bávara y jarras de un litro.',
    'Probá el codillo de cerdo con chucrut y un pretzel.', { meal: true }),
  eat('augustiner', 'Augustiner-Keller (biergarten)', 'Augustiner-Keller', 48.1440, 11.5530, '10:00', '23:59', 90, 0,
    'Uno de los biergartens más lindos, bajo castaños, con la cerveza Augustiner servida de barril de madera.',
    'En los biergartens tradicionales podés llevar tu propia comida.', { meal: true }),
  eat('chinesischer', 'Biergarten de la Torre China', 'Chinesischer_Turm', 48.1525, 11.5925, '10:00', '23:00', 75, 0,
    'Un biergarten enorme alrededor de una pagoda de madera en el Jardín Inglés.',
    'Los fines de semana hay banda en la torre.', { meal: true }),
  eat('luitpold', 'Café Luitpold', 'Café_Luitpold', 48.1440, 11.5755, '08:00', '19:00', 45, 0,
    'Café histórico con una sala bajo una cúpula de vidrio y muy buena pastelería.',
    'Probá el strudel de manzana.'),

  // ---------------- EXCURSIONES DE DÍA COMPLETO ----------------
  exc('neuschwanstein', 'Castillo de Neuschwanstein', 'Neuschwanstein_Castle', 47.5576, 10.7498, '09:00', '18:00', 480, 21,
    'El castillo de cuento del rey Luis II en los Alpes, que inspiró a Disney.',
    'Las entradas tienen hora y se agotan: comprá online. Del pueblo al castillo hay 40 minutos de subida.',
    { access: { min: 135, label: 'tren a Füssen + ómnibus' } }),
  exc('dachau', 'Memorial de Dachau', 'Dachau_concentration_camp', 48.2700, 11.4680, '09:00', '17:00', 240, 0,
    'El primer campo de concentración nazi, hoy un memorial con un museo muy completo.',
    'Entrada gratis. Conviene la audioguía o la visita guiada.', { access: { min: 45, label: 'tren S2 + ómnibus' } }),
  exc('salzburgo', 'Salzburgo', 'Salzburg', 47.8095, 13.0550, '09:00', '19:00', 420, 0,
    'La ciudad de Mozart, con un casco barroco, la fortaleza en lo alto y los escenarios de La novicia rebelde.',
    'El tren tarda una hora y media. Llevá pasaporte: es otro país (Austria).',
    { access: { min: 90, label: 'tren' } }),
];

// Los 5 paseos a pie (w-mu-altstadt … w-mu-isar) son generados desde la v58.38: src/data/paseos/munich.js
