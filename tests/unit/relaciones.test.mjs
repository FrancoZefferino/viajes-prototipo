// v58.69 · La etapa «relaciones» del importador: lo que Wikidata dice de cada lugar publicado para saber si dos fichas son la misma visita
// (dónde está, de qué es parte, qué museo ocupa un palacio, con qué otros nombres se lo conoce y el número de los lugares escritos a mano).
// Acá se prueba, sin red, cómo se arman los pedidos y cómo se leen las respuestas.
import { t, done } from './fakeenv.mjs';
import { RELACIONES, SENAS, consultaRelaciones, consultaNombres, unirRelaciones, unirNombres, pedidoTitulos, unirTitulos, numerosPublicados } from '../../scripts/importador/relaciones.mjs';

const b = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
const wd = q => 'http://www.wikidata.org/entity/' + q, wdt = p => 'http://www.wikidata.org/prop/direct/' + p;

// ---------- los pedidos ----------
{
  const q = consultaRelaciones(['Q1', 'Q22']);
  t(/VALUES \?a \{ wd:Q1 wd:Q22 \}/.test(q), 'relaciones: el pedido nombra los lugares', q);
  for (const p of ['P276', 'P361', 'P527', 'P466', 'P1889', 'P460']) t(p in RELACIONES && q.includes('wdt:' + p), `relaciones: se pide ${p}`);
  for (const p of ['P402', 'P10689', 'P373', 'P18']) t(p in SENAS && q.includes('wdt:' + p), `señas: se pide ${p}`);
  t(!Object.keys(RELACIONES).some(p => p in SENAS), 'una propiedad es relación o seña, no las dos cosas');
}
{
  const q = consultaNombres(['Q1'], 'cs');
  t(/skos:altLabel/.test(q) && /rdfs:label/.test(q) && /"es", "en", "cs"/.test(q), 'nombres: se piden el nombre y los otros nombres en español, inglés y el idioma local', q);
  t(/"es", "en"\)/.test(consultaNombres(['Q1'], 'es')) && /"es", "en"\)/.test(consultaNombres(['Q1'])), 'nombres: sin repetir el idioma si el local es español o no se sabe');
}

// ---------- las respuestas ----------
{
  const r = unirRelaciones([
    b({ a: wd('Q1'), p: wdt('P276'), o: wd('Q2') }), b({ a: wd('Q1'), p: wdt('P276'), o: wd('Q2') }), b({ a: wd('Q1'), p: wdt('P527'), o: wd('Q3') }),
    b({ a: wd('Q1'), p: wdt('P402'), o: '123' }), b({ a: wd('Q1'), p: wdt('P18'), o: 'http://commons.wikimedia.org/wiki/Special:FilePath/Foo%20bar.jpg' }),
    b({ a: wd('Q4'), p: wdt('P999'), o: wd('Q5') }), b({ a: wd('Q4'), p: wdt('P276'), o: 'http://www.wikidata.org/.well-known/genid/abc' }), b({}),
  ]);
  t(JSON.stringify(r.Q1.rel) === JSON.stringify([['P276', 'Q2'], ['P527', 'Q3']]), 'relaciones: una vez cada una, con su propiedad y el otro lugar', r);
  t(JSON.stringify(r.Q1.id) === JSON.stringify({ P402: ['123'], P18: ['Foo bar.jpg'] }), 'señas: los números como vienen y la foto con su nombre de archivo', r.Q1);
  t(!r.Q4, 'lo que no se pidió y los valores desconocidos no cuentan', r);
  t(JSON.stringify(unirRelaciones(null)) === '{}', 'sin respuesta: nada');
}
{
  const r = unirNombres([b({ a: wd('Q1'), n: 'Museo Reina Sofía' }), b({ a: wd('Q1'), n: 'MNCARS' }), b({ a: wd('Q1'), n: 'Museo Reina Sofía' }), b({ a: wd('Q2'), n: 'X' })]);
  t(JSON.stringify(r) === JSON.stringify({ Q1: ['Museo Reina Sofía', 'MNCARS'], Q2: ['X'] }), 'nombres: sin repetir', r);
}

// ---------- el número de lo escrito a mano: su título de Wikipedia puede ser una redirección (ese fue el caso del Reina Sofía) ----------
{
  const u = pedidoTitulos(['Museo_Reina_Sofía', 'Palacio_de_Cristal']);
  t(/^https:\/\/en\.wikipedia\.org\/w\/api\.php\?/.test(u) && /redirects=1/.test(u) && /wikibase_item/.test(u) && u.includes(encodeURIComponent('Museo_Reina_Sofía|Palacio_de_Cristal')), 'títulos: se pide el número de Wikidata siguiendo las redirecciones', u);
  const json = { query: {
    normalized: [{ from: 'Museo_Reina_Sofía', to: 'Museo Reina Sofía' }, { from: 'Palacio_de_Cristal', to: 'Palacio de Cristal' }, { from: 'No_existe', to: 'No existe' }],
    redirects: [{ from: 'Museo Reina Sofía', to: 'Museo Nacional Centro de Arte Reina Sofía' }],
    pages: { 1: { title: 'Museo Nacional Centro de Arte Reina Sofía', pageprops: { wikibase_item: 'Q460889' } }, 2: { title: 'Palacio de Cristal', pageprops: { wikibase_item: 'Q9' } }, '-1': { title: 'No existe', missing: '' } },
  } };
  const r = unirTitulos(json, ['Museo_Reina_Sofía', 'Palacio_de_Cristal', 'No_existe']);
  t(r['Museo_Reina_Sofía'] === 'Q460889' && r.Palacio_de_Cristal === 'Q9', 'títulos: la redirección llega al número correcto', r);
  t(r.No_existe === null, 'títulos: lo que no existe queda en null (se sabe que se buscó)', r);
  t(JSON.stringify(unirTitulos(null, ['A'])) === '{}', 'títulos: sin respuesta no se afirma nada');
}

// ---------- qué lugares se preguntan ----------
{
  const gen = [['Q10', 'museo', 'A'], ['osmw55', 'museo', 'B'], ['osmn66', 'museo', 'C'], ['Q10', 'museo', 'A']];
  const osmn = [{ k: 'w55', t: { wikidata: 'Q77' } }, { k: 'n66', t: {} }, { k: 'w99', t: { wikidata: 'Q88' } }];
  const r = numerosPublicados(gen, osmn, ['Q5', null, 'Q10']);
  t(JSON.stringify(r) === JSON.stringify(['Q10', 'Q77', 'Q5']), 'se pregunta por los lugares publicados (también los de OpenStreetMap que dicen su número) y los escritos a mano, sin repetir', r);
}
done();
