// Paseos a pie de Graz (v58.24). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Candidatos descartados: la Murpromenade (camino junto al río sin lugares ni hechos propios que contar sin inventar), el parque de Schloss Eggenberg
// (lo bajado solo trae la avenida de acceso, sin los caminos del parque) y el Stadtpark (casi sin caminos con nombre en lo bajado).
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-graz-altstadt',
    nombre: 'De la Kunsthaus a la Burg por el casco antiguo',
    wiki: 'Kunsthaus Graz',
    anclas: ['osm:w365664486@0.5', 'osm:w849040666@0.5', 'osm:w626196561@0.539', 'osm:w365344954@0.5', 'osm:w193687980@0.5', 'osm:w466111094@0.5', 'osm:w201040013@0.5', 'osm:w26240563@0.5'],
    desde: 'Kunsthaus Graz', hasta: 'Burg (Hofgasse)',
    desc: 'Del museo de arte de la burbuja azul a la Graz imperial: sale de la Kunsthaus, cruza el Mur hasta la Hauptplatz, sigue por la Herrengasse, con el Landeszeughaus, y por la Stempfergasse llega a la Glockenspielplatz, la catedral y el mausoleo de Fernando II, junto a la Burg.',
    tip: 'En la Burg, no te pierdas la escalera de caracol doble.',
    nombra: ['b:wd-Q597137', 'b:wd-Q624710', 'osm:w365344954', 'b:wd-Q484911', 'osm:w193687980', 'osm:w466111094', 'b:wd-Q262563', 'b:wd-Q1736098', 'b:wd-Q874547'],
    hechos: [
      { dato: 'El casco antiguo de Graz es Patrimonio de la Humanidad de la UNESCO', fuente: 'wikivoyage:en:Graz' },
      { dato: 'El Kunsthaus está justo al otro lado del río desde la Hauptplatz, en la Südtirolerplatz, y su burbuja azul no pasa inadvertida', fuente: 'wikivoyage:en:Graz' },
      { dato: 'El Glockenspiel de la Glockenspielplatz cobra vida cada día con música y con figuras que giran y bailan', fuente: 'wikivoyage:en:Graz' },
      { dato: 'El Landeszeughaus fue el arsenal de la ciudad y sus armas se hicieron para usarse, no para exhibirse', fuente: 'wikivoyage:en:Graz' },
      { dato: 'El mausoleo del emperador Fernando II tiene la cúpula elíptica más antigua fuera de Italia', fuente: 'wikivoyage:en:Graz' },
      { dato: 'Junto al mausoleo, la catedral conserva en su fachada el Gottesplagenbild, la pintura más antigua que se conserva de Graz', fuente: 'wikivoyage:en:Graz' },
      { dato: 'La Burg se construyó entre 1438 y 1453 por orden del emperador Federico III y hoy la ocupa el gobierno de Estiria', fuente: 'wikivoyage:en:Graz' },
      { dato: 'En la Burg hay una escalera de caracol doble que no hay que perderse', fuente: 'wikivoyage:en:Graz' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-graz-schlossberg',
    nombre: 'De la Burg a la Murinsel por el Schlossberg',
    wiki: 'Schlossberg (Graz)',
    anclas: ['osm:w26240563@0.5', 'osm:w201040013@0.5', 'osm:w27431778@0.5', 'osm:w77126156@0.5', 'osm:w439398585@0.5', 'osm:w439398586@0.988', 'osm:w439398594@0.5', 'osm:w280210346@1', 'osm:w316050912@0.5', 'osm:w27347285@0.5', 'osm:w755246601@0.5', 'osm:w23786583@0.5', 'osm:w23786582@0.5', 'osm:w466121323@1', 'osm:w466121326@0.5'],
    desde: 'Burg (Hofgasse)', hasta: 'Mariahilferkirche',
    desc: 'De la Graz medieval a la moderna por la colina del Schlossberg: pasa por la Karmeliterplatz, atraviesa el parque hasta la Torre del Reloj, sigue por el Kriegssteig hasta la Schloßbergplatz y cruza el Mur por la isla de la Murinsel hasta la iglesia de Mariahilf.',
    tip: 'En lo alto del Schlossberg puede que veas ardillas rojas mansas.',
    nombra: ['b:wd-Q874547', 'osm:w77126156', 'b:wd-Q353239', 'osm:w316050912', 'osm:w27347285', 'b:wd-Q872931', 'b:wd-Q1896575'],
    hechos: [
      { dato: 'El Schlossberg es la colina alrededor de la cual creció Graz, y su fortaleza nunca cayó ante los turcos', fuente: 'wikivoyage:en:Graz' },
      { dato: 'La Torre del Reloj, en lo alto del Schlossberg, es el símbolo de Graz', fuente: 'wikivoyage:en:Graz' },
      { dato: 'Se puede llegar a la Torre del Reloj por una escalinata de 260 escalones desde la Schloßbergplatz, o evitar el esfuerzo con el funicular o el ascensor', fuente: 'wikivoyage:en:Graz' },
      { dato: 'La Murinsel es una isla artificial en el río, con un escenario y un café, diseñada por el artista neoyorquino Vito Acconci', fuente: 'wikivoyage:en:Graz' },
      { dato: 'La Murinsel se hizo como obra temporal para 2003, cuando Graz fue Capital Europea de la Cultura, y gustó tanto que se quedó', fuente: 'wikivoyage:en:Graz' },
      { dato: 'Mariahilf es una de las bellas iglesias barrocas de la otra orilla del Mur', fuente: 'wikivoyage:en:Graz' },
    ],
    refs: ['Wikivoyage'],
  },
];
