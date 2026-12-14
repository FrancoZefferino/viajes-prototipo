// Visitas exteriores (v58.2): «Priorizar lo gratuito» puede sumar lugares con entrada paga como visita exterior (se ven desde afuera, sin pagar)
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const D = await import('../../src/data/index.js');
const C = await import('../../src/data/cities.js');
const { canExterior } = await import('../../src/lib/exterior.js');
const { priceKind } = await import('../../src/lib/price.js');
const { autoPlan } = await import('../../src/lib/autoplan.js');
const { OUTSIDE_MIN } = await import('../../src/lib/optimizer.js');
const { getCity } = await import('../../src/data/cities.js');

const all = [];
for (const c of C.CITIES) { D.setCityData(c.id); for (const it of D.cityItems(c.id)) all.push(it); }
const byName = (re, o = {}) => all.find(i => re.test(i.name) && (!o.cat || i.cat === o.cat) && (o.id ? o.id.test(i.id) : true));

// ---- quién califica: solo monumentos CON entrada paga cuyo exterior se ve y se recorre sin pagar
for (const id of ['eiffel', 'r-coliseo', 'r-foro', 'm-palacio', 'b-sagrada', 'l-towerbridge', 'li-belem', 'v-marcos', 'p-castillo', 'vi-schonbrunn'])
  t(canExterior(D.BY_ID[id] || all.find(i => i.id === id)), `${id}: se puede ver desde afuera, sin pagar`);
for (const id of ['saintechapelle', 'catacumbas', 'b-santpau', 'v-bovolo', 'v-torcello', 'v-lazzaro'])
  t(!canExterior(all.find(i => i.id === id)), `${id}: NO (solo por dentro o dentro de un recinto)`);
t(!canExterior(all.find(i => i.id === 'r-vaticanos')), 'un museo con entrada no se ofrece «desde afuera»');
t(!canExterior(all.find(i => i.id === 'r-sanpedro')), 'lo que ya es gratis no necesita visita exterior', all.find(i => i.id === 'r-sanpedro').price);
t(!canExterior({ id: 'x', cat: 'paseo', name: 'Palacio', price: 9 }) && !canExterior({ id: 'y', cat: 'excursion', name: 'Palacio', price: 9 }) && !canExterior({ id: 'c1', cat: 'monumento', name: 'Palacio', price: 9, custom: true }), 'paseos, excursiones y lugares propios no');
t(!canExterior(null) && !canExterior({}), 'sin datos no explota');
// importados: por el tipo de lugar
const no = ['Catacumbas de Roma', 'Termas de Caracalla', 'Cisterna Basílica', 'Casa Padellás', 'Baños Széchenyi', 'Cementerio de Highgate', 'Acuario Cívico de Milán', 'Castillo de If', 'Anfiteatro romano di Milano'];
for (const n of no) { const it = all.find(i => i.name === n && i.cat === 'monumento'); t(!it || !canExterior(it), `«${n}»: solo por dentro, no se ofrece`, it && it.id); }
const si = all.filter(i => /^wd-/.test(i.id) && i.cat === 'monumento' && i.price > 0 && canExterior(i));
t(si.length >= 400, `hay cientos de lugares importados que califican (${si.length})`, si.length);
t(si.every(i => /palac|palaz|palais|rumai|schloss|slott|castil|castel|kastel|chateau|zamek|hrad|kasteel|fort|alcaz|torre|tower|toren|torn|torony|toranj|kule|turm|tarn|wieza|baszta|vez|bastion|campanil|campanar|faro|farol|feneri|lighthouse|reloj|puerta|porta|brama|tor|arco|muralla|puente|ponte|bridge|catedral|cathedral|basilic|iglesia|igreja|chiesa|kirche|kerk|kirke|kostel|templom|cerkev|crkva|biserica|capilla|chapel|monasterio|mosteiro|abadia|abbey|convento|mezquita|sinagoga|synagog|ayuntamiento|rathaus|rotuse|ratusz|raekoda|radhus|stadhuis|hall|parlamento|parliament|opera|teatro|theatre|theater|estadio|stadium|arena|coliseo|panteon|acropolis|residenz|saray|palota|palatul/.test(i.name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase())), 'y todos los que califican son de un tipo que se ve desde afuera', si.filter(i => !/palac|palaz|castil|torre/i.test(i.name)).slice(0, 5).map(i => i.name));
t(!si.some(i => /catacumb|cripta|cisterna|termas|banos|acuario|cementerio|\bcasa\b|museo|\bvilla\b/i.test(i.name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase())), 'ninguno es de los que solo se ven por dentro');

// ---- el armado
const run = (city, o = {}) => {
  D.setCityData(city);
  const c = getCity(city), dates = ['2027-03-01', '2027-03-02', '2027-03-03', '2027-03-04'];
  return autoPlan({ slots: [], start: dates[0], dates, days: 4, perDay: { monumento: 7, museo: 5, parque: 5, tienda: 0, excursion: 0, paseo: 0 }, pace: 'normal', hotel: null, maxMs: 1200, center: { lat: c.center[1], lng: c.center[0] }, ...o });
};
const price = id => D.BY_ID[id].price || 0;
const outs = r => r.assign.filter(a => a.outside);

const base = run('roma', { freeBias: true });
t(outs(base).length === 0, 'sin «visitas exteriores» no se marca ninguna (como siempre)', outs(base));
const ext = run('roma', { freeBias: true, exterior: true });
t(outs(ext).length >= 3, `con visitas exteriores se suman varios lugares con entrada como exterior (${outs(ext).length})`, outs(ext).map(a => a.id));
t(outs(ext).every(a => canExterior(D.BY_ID[a.id])), 'y todos son lugares cuyo exterior se ve y se recorre sin pagar', outs(ext).filter(a => !canExterior(D.BY_ID[a.id])).map(a => a.id));
t(outs(ext).some(a => a.id === 'r-coliseo' || a.id === 'r-foro' || a.id === 'r-castel'), 'entre ellos, lo más importante de Roma (Coliseo, Foro o Castel Sant\'Angelo)', outs(ext).map(a => a.id));
const porDentro = ext.assign.filter(a => !a.outside && canExterior(D.BY_ID[a.id]));
t(porDentro.length === 0, 'con visitas exteriores, ningún lugar que califica se arma por dentro (se paga solo lo que no tiene exterior: museos y similares)', porDentro.map(a => a.id));
t(ext.assign.every(a => !a.outside || price(a.id) > 0 || priceKind(D.BY_ID[a.id]) === 'sinDato'), 'solo se marcan como exterior lugares con entrada o de precio sin confirmar (lo gratis queda normal)', ext.assign.filter(a => a.outside && !(price(a.id) > 0) && priceKind(D.BY_ID[a.id]) !== 'sinDato').map(a => a.id));
t(!ext.assign.some(a => a.id === 'wd-Q2943' && a.outside), 'la Capilla Sixtina (sin precio, dentro de los Museos Vaticanos) no se arma como visita exterior');
t(new Set(ext.assign.map(a => a.id)).size === ext.assign.length, 'no repite lugares');

// lo imprescindible y las entradas compradas se respetan: se visitan por dentro, con su costo
const must = run('roma', { freeBias: true, exterior: true, must: ['r-coliseo'] });
t(must.assign.some(a => a.id === 'r-coliseo') && !must.assign.find(a => a.id === 'r-coliseo').outside, 'un imprescindible con entrada (el Coliseo) se visita por dentro, no como exterior');
const tk = run('roma', { freeBias: true, exterior: true, tickets: [{ placeId: 'r-foro', date: '2027-03-02', pp: 18 }] });
const f = tk.assign.find(a => a.id === 'r-foro');
t(f && f.day === 1 && !f.outside, 'con entrada comprada (el Foro el 2 de marzo) queda ese día y por dentro', f);
t(!outs(must).some(a => a.id === 'r-coliseo') && !outs(tk).some(a => a.id === 'r-foro'), 'y no aparece además como exterior');

// con un tope de gasto bajo, lo exterior igual entra (no cuesta)
const tope = run('roma', { freeBias: true, exterior: true, dayBudget: 5 });
t(outs(tope).length >= 3, 'con un tope de gasto de 5 por día entran visitas exteriores igual', outs(tope).map(a => a.id));
const sinExt = run('roma', { freeBias: true, dayBudget: 5 });
t(!sinExt.assign.some(a => price(a.id) > 5), 'y sin ellas el tope deja afuera lo que cuesta más');

// otras ciudades: nunca marca algo que no califica
for (const city of ['paris', 'madrid', 'barcelona', 'londres', 'lisboa']) {
  const r = run(city, { freeBias: true, exterior: true });
  t(outs(r).every(a => canExterior(D.BY_ID[a.id])), `${city}: solo exteriores de lugares que califican (${outs(r).length})`, outs(r).filter(a => !canExterior(D.BY_ID[a.id])).map(a => a.id));
}
// la duración se ajusta: una visita exterior dura OUTSIDE_MIN (30 min) en vez de lo que dura por dentro (el Coliseo, 2 horas)
t(OUTSIDE_MIN === 30, 'una visita exterior dura 30 minutos', OUTSIDE_MIN);
t(outs(ext).some(a => D.BY_ID[a.id].visit > OUTSIDE_MIN), 'y hay exteriores de lugares que por dentro llevan más tiempo', outs(ext).map(a => a.id + ':' + D.BY_ID[a.id].visit));
done();
