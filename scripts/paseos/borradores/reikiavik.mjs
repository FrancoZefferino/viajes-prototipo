// Paseos a pie de Reikiavik (v58.43). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-reikiavik-tjornin-alpingi-hallgrimskirkja',
    nombre: 'Del lago Tjörnin a la iglesia de Hallgrímur',
    wiki: 'Hallgrímskirkja',
    anclas: ['osm:w151389098@0.584', 'osm:w5079440@0.033', 'osm:w5079481@0.337', 'osm:w5079481@1'],
    desde: 'Lago Tjörnin', hasta: 'Hallgrímskirkja',
    desc: 'Entre el lago Tjörnin y Hallgrímskirkja: el ayuntamiento sobre el agua, la plaza Austurvöllur con el Parlamento y la catedral, y la calle Skólavörðustígur.',
    tip: 'Frente a la iglesia, en lo alto de la colina, está la estatua de Leif Ericsson, el explorador nórdico que navegó hasta Norteamérica.',
    nombra: ['b:wd-Q196471', 'b:wd-Q783980', 'b:wd-Q451045', 'b:wd-Q1270853', 'osm:w5079481@0.337', 'b:wd-Q271466'],
    hechos: [
      { dato: 'Delante de Hallgrímskirkja, en lo alto de una colina, hay una estatua de Leif Ericsson, el explorador nórdico que navegó a Norteamérica', fuente: 'wikivoyage:en:Reykjavík' },
      { dato: 'El ayuntamiento, construido sobre el lago Tjörnin, es un buen ejemplo de la arquitectura de fines del siglo XX en Islandia', fuente: 'wikivoyage:en:Reykjavík' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-reikiavik-puerto-viejo-harpa-viajero-del-sol',
    nombre: 'Por el puerto viejo y Harpa hasta el Viajero del Sol',
    wiki: 'Harpa (concert hall)',
    anclas: ['osm:w106200674@0.293', 'osm:w749245325@0.1', 'osm:w232223769@0.486', 'osm:w577776428@0.522'],
    desde: 'Museo Marítimo', hasta: 'Viajero del Sol',
    desc: 'Entre el Museo Marítimo y la escultura Sólfar, el Viajero del Sol: el puerto viejo, el museo de arte Hafnarhús y la sala de conciertos Harpa, junto al mar.',
    tip: 'Harpa es la sala de conciertos y centro de congresos de Reikiavik, y la casa de la Orquesta Sinfónica de Islandia.',
    nombra: ['b:wd-Q7929434', 'b:wd-Q3358410', 'b:wd-Q1783706', 'osm:n295480918'],
    hechos: [
      { dato: 'Harpa es sala de conciertos y centro de congresos, y la sede de la Orquesta Sinfónica de Islandia', fuente: 'wikivoyage:en:Reykjavík' },
    ],
    refs: ['Wikivoyage'],
  },
];
