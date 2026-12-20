// Paseos a pie de Ámsterdam (v58.23). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos que quedaron afuera (no se escribieron; se pueden explorar más adelante): el eje Dam–Begijnhof–Spui, Brouwersgracht–Haarlemmerdijk–Westerpark
// y la Plantage. La ciudad queda con cuatro paseos: el canal Prinsengracht, el Jordaan, el casco antiguo con el barrio judío (Nieuwmarkt) y los museos con el Vondelpark.
// El paseo de los museos queda con un aviso de rodeo (1,32 entre el Rijksmuseum y la Pieter Cornelisz. Hooftstraat): el servicio pasa por el pasaje del museo y sigue por la
// Stadhouderskade hasta donde empieza la calle. La primera versión bajaba por la Van Baerlestraat y cruzaba la cuadrícula residencial hasta el parque (rodeo 1,35 y un recorrido en zigzag);
// se rehízo para ir por la Hooftstraat, que lleva derecho al Vondelpark. También se probaron el Stedelijk, la Van Eeghenstraat, el Vondelmonument y el centro del parque como anclas: empeoraban el recorrido o lo hacían caer en una falla.
// El Concertgebouw no es ancla (su centro queda a 26 m del camino y da aviso): el paseo arranca en el camino de la Museumplein, a su lado, y el edificio se nombra.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-amsterdam-prinsengracht',
    nombre: 'Prinsengracht: de la Noordermarkt a la Magere Brug',
    wiki: 'Prinsengracht',
    anclas: ['osm:w7378493@0.953', 'osm:w7372988@0.973', 'osm:w7372636@0.91', 'osm:w610234809@0.939', 'osm:w7372855@0.788', 'osm:w7372855@0.342', 'osm:w334603576@0.811', 'osm:w334603576@0.283', 'osm:w7371942@0.344', 'osm:w7371946@0.316', 'osm:w601096321'],
    desde: 'Noordermarkt (Prinsengracht)', hasta: 'Magere Brug (Amstel)',
    desc: 'Un canal del siglo XVII de punta a punta, por una de sus orillas: sale de la Noordermarkt, en el borde norte del Jordaan, pasa por la Casa de Ana Frank, el Homomonument y la Westerkerk, bordea el Amstelveld y su iglesia y termina en la Magere Brug, sobre el Amstel.',
    tip: 'El paseo sigue una sola orilla: en cada puente podés cruzar para ver las fachadas de la orilla de enfrente.',
    nombra: ['b:wd-Q2915920', 'b:wd-Q165366', 'b:wd-Q51411', 'b:wd-Q1130722', 'b:wd-Q478190', 'b:wd-Q1344400'],
    hechos: [
      { dato: 'Cinco canales concéntricos rodean el casco antiguo de Ámsterdam (Singel, Herengracht, Keizersgracht, Prinsengracht y Singelgracht) y juntos forman el distrito de los canales', fuente: 'wikivoyage:en:Amsterdam' },
      { dato: 'El distrito de los canales es del siglo XVII y está declarado Patrimonio de la Humanidad por la UNESCO', fuente: 'wikivoyage:en:Amsterdam/Canal District' },
      { dato: 'El nombre del barrio Jordaan viene probablemente del apodo «Jordan» que se le daba al Prinsengracht', fuente: 'wikivoyage:en:Amsterdam' },
      { dato: 'La Westerkerk se construyó entre 1620 y 1631 en la Westermarkt, cerca de la Casa de Ana Frank', fuente: 'wikivoyage:en:Amsterdam/Canal District' },
      { dato: 'El Homomonument recuerda a los gays y lesbianas asesinados en la Segunda Guerra Mundial y está formado por tres triángulos de granito rosa', fuente: 'wikivoyage:en:Amsterdam/Canal District' },
      { dato: 'La Casa de Ana Frank es un museo dedicado a la diarista judía Ana Frank', fuente: 'wikidata:Q165366' },
      { dato: 'La Magere Brug cruza el Amstel y su tramo levadizo todavía se maneja a mano', fuente: 'wikivoyage:en:Amsterdam/Canal District' },
      { dato: 'La orilla del Prinsengracht por la que va el paseo es una calle residencial (highway=residential)', fuente: 'osm:w7372855' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
  {
    id: 'w-amsterdam-jordaan',
    nombre: 'El Jordaan: de la Noorderkerk a la Bloemgracht',
    wiki: 'Jordaan',
    anclas: ['b:wd-Q613854', 'osm:w7378517@0.97', 'osm:w7378436@0.5', 'osm:w7373023@0.5', 'osm:w38300083@0.5', 'osm:w7372639@1', 'osm:w7372657@0.5', 'osm:w7372658@0.5', 'osm:w7372658@1'],
    desde: 'Noorderkerk (Noordermarkt)', hasta: 'Bloemgracht (Marnixstraat)',
    desc: 'Por las calles de atrás del antiguo barrio obrero: sale de la Noorderkerk, sigue un tramo de la Westerstraat, sigue por las calles transversales hasta el Egelantiersgracht y termina a lo largo de la Bloemgracht, dos de los canales interiores del barrio.',
    tip: 'En los puentes pequeños conviene detenerse y mirar hacia los dos lados: desde ahí cada canal se ve a lo largo.',
    nombra: ['b:wd-Q613854', 'wd:Q2692522', 'wd:Q2134520'],
    hechos: [
      { dato: 'El Jordaan fue un barrio obrero y hoy es una de las zonas más exclusivas de los Países Bajos: lo caracterizan las galerías de arte, las tiendas especializadas y los restaurantes boutique', fuente: 'wikivoyage:en:Amsterdam/Jordaan' },
      { dato: 'Sus tres calles comerciales principales son, de norte a sur, la Westerstraat, el Rozengracht y la Elandsgracht', fuente: 'wikivoyage:en:Amsterdam/Jordaan' },
      { dato: 'En las transversales Tweede Anjeliersdwarsstraat, Tweede Tuindwarsstraat y Tweede Egelantiersdwarsstraat hay más restaurantes agradables', fuente: 'wikivoyage:en:Amsterdam/Jordaan' },
      { dato: 'El Egelantiersgracht es un canal de Ámsterdam', fuente: 'wikidata:Q2692522' },
      { dato: 'La Bloemgracht figura como calle y canal a la vez', fuente: 'wikidata:Q2134520' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
  {
    id: 'w-amsterdam-nieuwmarkt-jodenbuurt',
    nombre: 'De la Zeedijk a la Esnoga por la Nieuwmarkt y la Jodenbuurt',
    wiki: 'Nieuwmarkt',
    anclas: ['b:wd-Q1350750', 'osm:w7371628@1', 'osm:w7371206@0.4', 'b:wd-Q2466999', 'b:wd-Q228629', 'b:wd-Q277316', 'b:wd-Q1125814', 'b:wd-Q702726', 'b:wd-Q1853707'],
    desde: 'Basílica de San Nicolás', hasta: 'Esnoga (Mr. Visserplein)',
    desc: 'Del extremo norte del casco medieval al antiguo barrio judío: sale de la basílica de San Nicolás, sigue por la Zeedijk hasta la Nieuwmarkt y su Waag, pasa por la Zuiderkerk y la casa donde vivió Rembrandt, y sigue por la Jodenbreestraat hasta el Museo Histórico Judío y la Sinagoga portuguesa.',
    tip: 'Entre la Zeedijk y la Nieuwmarkt hay muchos restaurantes asiáticos: es un buen tramo para hacer una pausa.',
    nombra: ['b:wd-Q1350750', 'b:wd-Q2466999', 'b:wd-Q228629', 'b:wd-Q277316', 'b:wd-Q702726', 'b:wd-Q1853707'],
    hechos: [
      { dato: 'La Nieuwmarkt es una plaza amplia, con muchos cafés, alrededor de la cual se agrupa el pequeño barrio chino de Ámsterdam', fuente: 'wikivoyage:en:Amsterdam/Binnenstad' },
      { dato: 'La Zeedijk concentra restaurantes y locales de comida rápida asiáticos', fuente: 'wikivoyage:en:Amsterdam/Binnenstad' },
      { dato: 'La Waag, en la Nieuwmarkt, formaba parte de las defensas de la ciudad', fuente: 'wikivoyage:en:Amsterdam/Binnenstad' },
      { dato: 'La Zuiderkerk se construyó entre 1603 y 1611 en la Zuiderkerkhof', fuente: 'wikivoyage:en:Amsterdam/Binnenstad' },
      { dato: 'Rembrandt y su esposa Saskia vivieron en la casa de la Jodenbreestraat entre 1639 y 1658; hoy es un museo', fuente: 'wikivoyage:en:Amsterdam/Binnenstad' },
      { dato: 'La Jodenbuurt, el barrio judío, está al este de la Nieuwmarkt, fuera de las antiguas murallas medievales', fuente: 'wikivoyage:en:Amsterdam/Binnenstad' },
      { dato: 'En la Segunda Guerra Mundial los judíos del barrio fueron deportados; el Museo Histórico Judío conserva esa historia', fuente: 'wikivoyage:en:Amsterdam/Binnenstad' },
      { dato: 'La Esnoga (sinagoga portuguesa) es la sinagoga más destacada del centro de la ciudad: data de 1675 y su arquitectura clasicista es de líneas sobrias', fuente: 'wikivoyage:en:Amsterdam/Binnenstad' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-amsterdam-museumplein-vondelpark',
    nombre: 'Museumplein y Vondelpark: del Concertgebouw al Rosarium',
    wiki: 'Vondelpark',
    anclas: ['osm:w30033844@0', 'b:wd-Q224124', 'b:wd-Q190804', 'osm:w1364968285@0.5', 'osm:w322759665@0.5', 'osm:w322759668@0.5', 'osm:w31750191@0.868', 'osm:w100083484@0.486'],
    desde: 'Concertgebouw (Museumplein)', hasta: 'Rosarium (Vondelpark)',
    desc: 'Del barrio de los museos al Vondelpark: sale del Concertgebouw, cruza la Museumplein junto al Stedelijk y el Museo Van Gogh, pasa por el Rijksmuseum, sigue por la calle comercial Pieter Cornelisz. Hooftstraat y entra en el parque para llegar al Rosarium.',
    tip: 'En el Vondelpark los senderos se cruzan a cada rato: mirá el mapa de la app para no perder el recorrido.',
    nombra: ['b:wd-Q849957', 'b:wd-Q639321', 'b:wd-Q224124', 'b:wd-Q924335', 'b:wd-Q190804', 'wd:Q1771112', 'osm:w73998522'],
    hechos: [
      { dato: 'La Museumplein es una plaza rodeada de museos', fuente: 'wikivoyage:en:Amsterdam' },
      { dato: 'El Rijksmuseum es el museo nacional de los Países Bajos y guarda una gran colección de pintura del Siglo de Oro neerlandés, con La ronda de noche de Rembrandt y La lechera de Vermeer', fuente: 'wikivoyage:en:Amsterdam' },
      { dato: 'El edificio del Rijksmuseum es de 1885 y lo diseñó Pierre Cuypers, el mismo arquitecto de la estación Central', fuente: 'wikivoyage:en:Amsterdam' },
      { dato: 'El Museo Van Gogh tiene la mayor colección del mundo de pinturas y dibujos de Vincent van Gogh', fuente: 'wikivoyage:en:Amsterdam' },
      { dato: 'El Stedelijk es el museo de arte moderno, arte contemporáneo y diseño', fuente: 'wikivoyage:en:Amsterdam' },
      { dato: 'El Concertgebouw es una sala de conciertos', fuente: 'wikidata:Q849957' },
      { dato: 'La zona de la Museumplein reúne las calles comerciales de lujo de Ámsterdam, y la P.C. Hooftstraat está entre las que tienen las mejores tiendas de diseñadores', fuente: 'wikivoyage:en:Amsterdam' },
      { dato: 'El Vondelpark se destaca entre los parques de la ciudad por su tamaño y su ambiente animado', fuente: 'wikivoyage:en:Amsterdam' },
      { dato: 'El Rosarium es un jardín dentro del Vondelpark', fuente: 'osm:w73998522' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
