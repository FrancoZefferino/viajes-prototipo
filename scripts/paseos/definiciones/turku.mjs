// Paseos a pie de Turku (v58.43). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-turku-catedral-sibelius-aboa-luostarinmaki',
    nombre: 'De la catedral a las casas de Luostarinmäki',
    wiki: 'Turku Cathedral',
    anclas: ['osm:w519305162@0.484', 'osm:w4068505@0.243', 'osm:w978475953@0.516', 'osm:w24003420@0.023'],
    desde: 'Catedral de Turku', hasta: 'Luostarinmäki',
    desc: 'Entre la catedral y Luostarinmäki: el museo Sibelius, el museo Aboa Vetus Ars Nova junto al río Aura y el barrio que se salvó del gran incendio, hoy museo de oficios.',
    tip: 'La catedral puede estar cerrada por obras. En 1827 un incendio arrasó casi toda Turku; Luostarinmäki fue la única zona grande que se salvó.',
    nombra: ['b:wd-Q1187606', 'b:wd-Q4306382', 'b:wd-Q3022430', 'b:wd-Q1979979'],
    hechos: [
      { dato: 'La catedral de Turku está cerrada por restauración desde febrero de 2026 hasta el Adviento de 2028', fuente: 'wikivoyage:en:Turku' },
      { dato: 'En 1827 un incendio destruyó casi toda Turku; Luostarinmäki fue la única parte grande de la ciudad que se salvó', fuente: 'wikivoyage:en:Turku' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-turku-rio-aura-forum-marinum-castillo',
    nombre: 'Del centro al castillo de Turku por el río Aura',
    wiki: 'Turku Castle',
    anclas: ['osm:w4690693@0.829', 'osm:w584251200@0.018', 'osm:w1152001231@1', 'osm:w1106876071@0.507', 'osm:w648836648@0.66'],
    desde: 'Río Aura, en el centro', hasta: 'Castillo de Turku',
    desc: 'Entre el centro y el castillo de Turku, por la orilla del río Aura: la ribera, el Forum Marinum, con sus museos marítimos, y el gran castillo.',
    tip: 'El castillo de Turku es el más grande de Finlandia y empezó a construirse a fines del siglo XIII.',
    nombra: ['osm:w4690693@0.829', 'b:wd-Q3917218', 'b:wd-Q136893'],
    hechos: [
      { dato: 'El castillo de Turku es el más grande de Finlandia y data de fines del siglo XIII', fuente: 'wikivoyage:en:Turku' },
      { dato: 'El Forum Marinum reúne el museo marítimo especializado nacional y el museo de la marina de guerra', fuente: 'wikivoyage:en:Turku' },
    ],
    refs: ['Wikivoyage'],
  },
];
