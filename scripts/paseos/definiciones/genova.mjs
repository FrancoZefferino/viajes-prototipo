// Paseos a pie de Génova (v58.25). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-genova-san-lorenzo-colon',
    nombre: 'Del Palazzo San Giorgio a la Casa de Colón por la catedral',
    wiki: 'Genoa Cathedral',
    anclas: ['b:wd-Q533269', 'osm:w7963181@0.936', 'b:wd-Q2047566', 'b:wd-Q835461', 'b:wd-Q3661281'],
    desde: 'Palazzo San Giorgio', hasta: 'Casa de Colón',
    desc: 'Del borde del puerto viejo al corazón de la ciudad: sigue por la Via San Lorenzo hasta la catedral, pasa por el Palazzo Ducale y la Piazza De Ferrari, y llega a la Porta Soprana y a la casa donde vivió Colón de chico.',
    tip: 'La Piazza De Ferrari es el punto de encuentro de la ciudad: queda junto al Palazzo Ducale y en la plaza suele haber taxis esperando.',
    nombra: ['b:wd-Q533269', 'osm:w7963181', 'b:wd-Q1306549', 'b:wd-Q2047566', 'b:wd-Q1411612', 'b:wd-Q835461', 'b:wd-Q3661281'],
    hechos: [
      { dato: 'El Palazzo Ducale es el lugar donde vivían los dux de Génova', fuente: 'wikivoyage:en:Genoa' },
      { dato: 'La Piazza De Ferrari está en el corazón de la ciudad, junto al Palazzo Ducale; desde ahí se sigue por la Via San Lorenzo para perderse en el centro histórico', fuente: 'wikivoyage:en:Genoa' },
      { dato: 'La Casa de Cristoforo Colombo es la casa donde vivió Colón de niño', fuente: 'wikivoyage:en:Genoa' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-genova-strada-nuova-palazzo-reale',
    nombre: 'De la Via Garibaldi al Palazzo Reale por Via Cairoli y Via Balbi',
    wiki: 'Via Giuseppe Garibaldi (Genoa)',
    anclas: ['osm:w522281318@0.914', 'osm:w522281318@0.004', 'osm:w106971517@0.12', 'osm:w1091889021', 'osm:w4478294@0.478', 'osm:w141533042@0.516', 'b:wd-Q1514006'],
    desde: 'Via Garibaldi', hasta: 'Palazzo Reale',
    desc: 'La Génova de los palacios de los banqueros: recorre la Via Garibaldi, la Strada Nuova, con sus palacios barrocos y los museos Bianco y Rosso, y sigue por la Via Cairoli y la Via Balbi hasta el Palazzo Reale.',
    tip: 'Los palacios Bianco y Rosso, juntos, son el museo de bellas artes de la Strada Nuova: si querés ver uno solo, el recorrido pasa por la puerta de los dos.',
    nombra: ['osm:w522281318', 'b:wd-Q1808872', 'b:wd-Q2034331', 'osm:w4478294', 'osm:w141533042', 'b:wd-Q1514006'],
    hechos: [
      { dato: 'La Via Garibaldi, también llamada Via Aurea o Strada Nuova ("calle dorada" y "calle nueva"), tiene edificios barrocos muy imponentes', fuente: 'wikivoyage:en:Genoa' },
      { dato: 'Los museos de bellas artes de la Strada Nuova ocupan el Palazzo Bianco (el palacio blanco) y el Palazzo Rosso (el palacio rojo)', fuente: 'wikivoyage:en:Genoa' },
      { dato: 'La Via Balbi tiene edificios parecidos a los de la Via Garibaldi', fuente: 'wikivoyage:en:Genoa' },
      { dato: 'El Palazzo Reale lo construyó la familia Balbi entre 1643 y 1650 y lo amplió la familia Durazzo en el siglo XVIII; conserva frescos, estucos, muebles y una galería de pinturas con obras de Van Dyck, Tintoretto, Guercino, Luca Giordano, Ferdinand Voet y Bassano', fuente: 'wikivoyage:en:Genoa' },
    ],
    refs: ['Wikivoyage'],
  },
];
