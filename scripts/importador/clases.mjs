// Clases de Wikidata que le importan al importador. Cada una se identifica por su número (Q…), no por su nombre: los nombres cambian y están en muchos idiomas.
// «TOPS» son las clases «madre»: para cada clase concreta de un lugar (p. ej. «basílica menor») se mira de cuáles de estas desciende.
export const TOPS = [
  // lo que se visita
  'Q33506', 'Q207694', 'Q24699794',                                   // museo, museo de arte, edificio de museo
  'Q16970', 'Q2977', 'Q44613', 'Q160742', 'Q44539', 'Q32815', 'Q34627', 'Q1370598', 'Q108325',   // iglesia, catedral, monasterio, abadía, templo, mezquita, sinagoga, lugar de culto, capilla
  'Q23413', 'Q57821', 'Q57831', 'Q57346', 'Q16748868',               // castillo, fortificación, fortaleza, muralla
  'Q16560', 'Q12518', 'Q39715', 'Q12280',                             // palacio, torre, faro, puente
  'Q174782', 'Q82117', 'Q143912', 'Q170980', 'Q28662786',            // plaza, puerta de ciudad, arco de triunfo, obelisco, escalinata monumental
  'Q4989906', 'Q5003624', 'Q179700', 'Q860861', 'Q483453', 'Q1930585', 'Q575759',   // monumento, memorial, estatua, escultura, fuente, columna triunfal, monumento de guerra
  'Q570116', 'Q1200957', 'Q1081138', 'Q358', 'Q839954', 'Q109607',  // atracción turística, destino turístico, sitio histórico, monumento histórico, sitio arqueológico, ruinas
  'Q483110', 'Q589481', 'Q1049757',                                  // estadio (y estadio olímpico, multiusos)
  'Q24354', 'Q153562', 'Q8719053', 'Q1060829',                       // teatro, ópera, salas de conciertos
  'Q22698', 'Q1107656', 'Q167346', 'Q43501', 'Q194195',             // parque, jardín, jardín botánico, zoológico, parque de atracciones
  'Q23442', 'Q54050', 'Q8502', 'Q40080', 'Q35509', 'Q39614',       // isla, colina, montaña, playa, cueva, cementerio
  'Q79007', 'Q54114', 'Q7543083', 'Q369730', 'Q93338609',           // calle, bulevar, avenida, calle peatonal, paseo marítimo
  // comer y comprar
  'Q11707', 'Q30022', 'Q37654', 'Q330284', 'Q31374404', 'Q11315', 'Q597052', 'Q216107', 'Q21000333',
  // lo que NO es un lugar para visitar
  'Q55488', 'Q928830', 'Q1248784', 'Q3918', 'Q3914', 'Q7278', 'Q34770', 'Q11424', 'Q1656682', 'Q515', 'Q15284',
  'Q486972', 'Q123705', 'Q3024240', 'Q3305213', 'Q7275', 'Q5', 'Q6256', 'Q3624078', 'Q133442',
].filter((q, i, a) => a.indexOf(q) === i);
