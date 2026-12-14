// El ayudante que ajusta la línea de una ciudad en ciudades.mjs: conserva la forma, suma sin repetir y deja el motivo como comentario.
import { t, done } from './fakeenv.mjs';
import { ajustarLinea } from '../../scripts/dev/ajustar-ciudad.mjs';

const base = "  { id: 'zermatt', nombre: 'Zermatt', lng: 7.7491, lat: 46.0207, km: 6, lang: 'de', alias: ['Zermatt'], dl: 3, minSl: 4, tope: 50, minimo: 15, famaParque: 0.8, existente: false, nivel: 1.7, excluir: [] },";
const a = ajustarLinea(base, { osmn: true, minimo: 20, incluir: { Q672967: 'parque' }, excluir: ['Q9'], nota: 'lagos de montaña' });
t(a.startsWith("  { id: 'zermatt', nombre: 'Zermatt', lng: 7.7491, lat: 46.0207, km: 6, lang: 'de', alias: ['Zermatt'], dl: 3, minSl: 4, tope: 50, minimo: 20, famaParque: 0.8, osmn: true, existente: false, nivel: 1.7, incluir: { Q672967: 'parque' }, excluir: ['Q9'] },"), 'ajustar: pone osmn, cambia el mínimo, suma lo incluido y lo excluido, y respeta el orden de las claves', a);
t(/\/\/ lagos de montaña$/.test(a), 'ajustar: el motivo queda como comentario al final');
const b = ajustarLinea(a, { incluir: { Q668432: 'parque', Q672967: 'parque' }, excluir: ['Q9', 'Q10'], nota: 'otro' });
t(b.includes("incluir: { Q672967: 'parque', Q668432: 'parque' }") && b.includes("excluir: ['Q9', 'Q10']") && /lagos de montaña · otro$/.test(b), 'ajustar: lo nuevo se suma sin repetir y los motivos se acumulan', b);
t(ajustarLinea(base, {}) === base, 'ajustar: sin cambios la línea queda idéntica');
const c1 = ajustarLinea(base, { coord: { Q5566961: [55.849, -4.2276] }, nota: 'coordenada de Wikidata en vivo' });
t(c1.includes("excluir: [], coord: { Q5566961: [55.849, -4.2276] } }") && /coordenada de Wikidata en vivo$/.test(c1), 'ajustar: las coordenadas corregidas quedan al final de la línea, con su motivo', c1);
const c2 = ajustarLinea(c1, { coord: { Q55369253: [41.128014, 16.86865], Q5566961: [55.8487, -4.2278] } });
t(c2.includes("coord: { Q5566961: [55.8487, -4.2278], Q55369253: [41.128014, 16.86865] }"), 'ajustar: otra corrección se suma y la del mismo número se reemplaza', c2);
let fallo = false; try { ajustarLinea('esto no es una ciudad', {}); } catch (e) { fallo = true; }
t(fallo, 'ajustar: una línea que no es de ciudad da error y no se toca');
done();
