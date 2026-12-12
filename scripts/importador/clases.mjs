// Clases de Wikidata que le importan al importador. Cada una se identifica por su número (Q…), no por su nombre: los nombres cambian y están en muchos idiomas.
// «TOPS» son las clases «madre»: para cada clase concreta de un lugar (p. ej. «basílica menor») se mira si desciende de alguna de estas.
// (Primera versión: se afina con los datos reales de las 13 ciudades.)
export const TOPS = [
  // lo que se visita
  'Q33506', 'Q207694', 'Q16970', 'Q2977', 'Q44613', 'Q160742', 'Q44539', 'Q32815', 'Q34627', 'Q1370598',
  'Q23413', 'Q16560', 'Q57821', 'Q12518', 'Q12280', 'Q174782', 'Q4989906', 'Q5003624', 'Q179700', 'Q860861',
  'Q483110', 'Q24354', 'Q153562', 'Q570116', 'Q22698', 'Q1107656', 'Q167346', 'Q43501', 'Q23442', 'Q40080',
  'Q8502', 'Q54050', 'Q35509', 'Q39715', 'Q15893266', 'Q811979', 'Q41176', 'Q1081138', 'Q839954', 'Q34763',
  // comer y comprar
  'Q11707', 'Q30022', 'Q4830453', 'Q330284', 'Q31374404', 'Q1021290', 'Q37654',
  // lo que NO es un lugar para visitar
  'Q55488', 'Q928830', 'Q1248784', 'Q3918', 'Q3914', 'Q5341295', 'Q43229', 'Q7278', 'Q34770', 'Q11424',
  'Q1656682', 'Q1190554', 'Q515', 'Q15284', 'Q486972', 'Q123705', 'Q56061', 'Q3024240', 'Q3305213',
  'Q5', 'Q1075', 'Q2221906', 'Q7275', 'Q1763488', 'Q334166', 'Q12143', 'Q1370598',
].filter((q, i, a) => a.indexOf(q) === i);
