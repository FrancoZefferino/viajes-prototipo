// Paseos a pie de Budapest (v58.21). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// El Puente de las Cadenas se nombra por uno de los leones de su cabecera de Pest (osm:n4784902583): el punto de Belanco está en medio del río.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-budapest-colina-del-castillo',
    nombre: 'Colina del Castillo: de la Puerta de Viena al Palacio Real',
    wiki: 'Castle Quarter (Budapest)',
    anclas: ['osm:w1191698755@0', 'osm:w503993809@0.317', 'osm:w381595819@0.067', 'osm:w1462554198@0.5', 'osm:w338592127@0.387', 'osm:w114076289@0.619', 'osm:w436478035@0.55', 'osm:w1513945660@0.695', 'osm:w420323794@0', 'osm:w420323794@0.603'],
    desde: 'Puerta de Viena (Bécsi kapu tér)', hasta: 'Palacio Real (terraza de Saboya)',
    desc: 'El barrio del castillo de punta a punta, por sus calles de adoquines: de la Puerta de Viena se va por Táncsics Mihály utca hasta la plaza de la Santísima Trinidad, con la Iglesia de Matías y las terrazas del Bastión de los Pescadores sobre el Danubio; por Tárnok utca y Dísz tér se llega a la plaza de San Jorge, con el Palacio Sándor, y al Palacio Real, que aloja la Galería Nacional y el Museo de Historia.',
    tip: 'El Palacio Sándor es la residencia del presidente de Hungría. Llevá calzado cómodo: en la colina hay mucho empedrado y el piso es irregular.',
    nombra: ['osm:w306002212', 'b:wd-Q493133', 'b:wd-Q493117', 'b:wd-Q927806', 'b:wd-Q46313', 'b:wd-Q252071'],
    hechos: [
      { dato: 'En la Colina del Castillo hay mucho empedrado y superficies irregulares; conviene no llevar tacos altos', fuente: 'wikivoyage:en:Budapest' },
      { dato: 'El Bastión de los Pescadores es un conjunto de terrazas mirador con el panorama de Budapest; la Iglesia de Matías está en Szentháromság tér', fuente: 'wikivoyage:en:Budapest/Budavár' },
      { dato: 'El Palacio Sándor, en Szent György tér, es la residencia oficial y el lugar de trabajo del presidente de Hungría', fuente: 'wikivoyage:en:Budapest/Budavár' },
      { dato: 'El Palacio Real aloja la Galería Nacional y el Museo de Historia de Budapest', fuente: 'wikivoyage:en:Budapest' },
      { dato: 'Bécsi kapu (Puerta de Viena) es una puerta de la ciudad (historic=city_gate)', fuente: 'osm:w306002212' },
      { dato: 'Táncsics Mihály utca y Tárnok utca tienen pavimento de adoquines (surface=sett)', fuente: 'osm:w503993809' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-budapest-andrassy',
    nombre: 'Avenida Andrássy: de la Basílica al Castillo de Vajdahunyad',
    wiki: 'Andrássy út',
    anclas: ['osm:w1582106021@1', 'osm:w24005698@0.748', 'osm:w431400698@1', 'osm:w1347550789@0.621', 'osm:w226764671@0.148', 'osm:w25348370@0.804', 'osm:w152833104@0.321', 'osm:r6411893', 'osm:w497433002@0.5', 'osm:w25217272@0.5', 'osm:w1344462347@0'],
    desde: 'Basílica de San Esteban', hasta: 'Castillo de Vajdahunyad',
    desc: 'El gran bulevar de Pest, Patrimonio de la Humanidad, de punta a punta: de la Basílica de San Esteban se toma la avenida Andrássy, que pasa por la Ópera, la plaza Oktogon y la Casa del Terror y, entre viejas villas con embajadas, llega a la Plaza de los Héroes y su Monumento del Milenio; el final es el Castillo de Vajdahunyad, en una isla del lago del Parque de la Ciudad.',
    tip: 'En invierno, el lago que rodea el Castillo de Vajdahunyad se convierte en la pista de hielo más grande de la ciudad.',
    nombra: ['b:wd-Q338665', 'b:wd-Q367395', 'b:wd-Q36833', 'b:wd-Q1072717', 'b:wd-Q372376', 'b:wd-Q299973', 'b:wd-Q1177277', 'b:wd-Q1092030'],
    hechos: [
      { dato: 'El bulevar Andrássy út va del centro al Parque de la Ciudad y está en la lista de la UNESCO; sobre él están la Ópera, Oktogon y la Casa del Terror, y después de Oktogon hay embajadas en villas de más de cien años', fuente: 'wikivoyage:en:Budapest' },
      { dato: 'Al final de la avenida está la Plaza de los Héroes con el Monumento del Milenio', fuente: 'wikivoyage:en:Budapest' },
      { dato: 'El Castillo de Vajdahunyad está en una islita de un lago del Parque de la Ciudad; en invierno el lago es la pista de hielo más grande de la ciudad', fuente: 'wikivoyage:en:Budapest' },
      { dato: 'La Basílica de San Esteban es la iglesia principal de Budapest', fuente: 'wikivoyage:en:Budapest' },
      { dato: 'La Plaza de los Héroes es peatonal (highway=pedestrian)', fuente: 'osm:r6411893' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-budapest-parlamento-mercado',
    nombre: 'Pest de norte a sur: del Parlamento al Mercado Central',
    wiki: 'Danube Promenade',
    anclas: ['osm:w503389087@0.497', 'b:wd-Q473811', 'osm:w1136508952@0', 'osm:w24037145@0.415', 'osm:w24037146@0.153', 'osm:w313938174@0.519', 'osm:w23226567@0.608', 'osm:w1533591996@1', 'osm:w4059966@0.465', 'osm:w4059966@0'],
    desde: 'Plaza Kossuth (Parlamento)', hasta: 'Fővám tér (Mercado Central)',
    desc: 'El centro de Pest de punta a punta: de la plaza del Parlamento, joya neogótica sobre el Danubio, se baja a la orilla por el memorial de los Zapatos y se pasa frente al Puente de las Cadenas; se sigue por el paseo peatonal del Dunakorzó hasta Vigadó tér, se entra a Vörösmarty tér y se recorre Váci utca, la principal calle peatonal, hasta el Mercado Central.',
    tip: 'En Váci utca conviene evitar los restaurantes más turísticos. El Mercado Central queda en Fővám tér, justo donde termina la calle, frente al Puente de la Libertad.',
    nombra: ['b:wd-Q920826', 'b:wd-Q11819', 'b:wd-Q473811', 'osm:n4784902583', 'b:wd-Q570848', 'b:wd-Q950534', 'b:wd-Q195344'],
    hechos: [
      { dato: 'El Parlamento es una joya neogótica, muy bien ubicada sobre el Danubio', fuente: 'wikivoyage:en:Budapest' },
      { dato: 'Váci utca empieza en Fővám tér, frente al Mercado Central, y termina en Vörösmarty tér; conviene evitar los restaurantes de las zonas más turísticas como Váci utca', fuente: 'wikivoyage:en:Budapest' },
      { dato: 'El Mercado Central está al final de la principal calle peatonal del lado de Pest', fuente: 'wikivoyage:es:Budapest' },
      { dato: 'El Puente de la Libertad une los Baños Gellért, en Buda, con el Mercado Central, en Pest', fuente: 'wikivoyage:en:Budapest' },
      { dato: 'El Dunakorzó es peatonal (highway=pedestrian)', fuente: 'osm:w1136508952' },
      { dato: 'Uno de los leones del Puente de las Cadenas, en la cabecera de Pest (tourism=artwork)', fuente: 'osm:n4784902583' },
    ],
    refs: ['Wikivoyage'],
  },
];
