// «Solo actividades gratuitas» de verdad (v58.3, incidencia 83 de la auditoría de la v58.2):
// con la opción activa el armado no mete lugares de pago ni lugares cuyo precio no se conoce.
// Excepciones, siempre con aviso: lo imprescindible y lo que ya tiene entrada comprada.
import { store, t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const D = await import('../../src/data/index.js');
const { autoPlan } = await import('../../src/lib/autoplan.js');
const { getCity } = await import('../../src/data/cities.js');
const { OUTSIDE_MIN } = await import('../../src/lib/optimizer.js');

const DATES = ['2027-03-01', '2027-03-02', '2027-03-03', '2027-03-04'];
const run = (city, o = {}) => {
  D.setCityData(city);
  const c = getCity(city);
  return autoPlan({ slots: [], start: DATES[0], dates: DATES, days: 4, perDay: { monumento: 7, museo: 5, parque: 5, tienda: 0, excursion: 0, paseo: 0 }, pace: 'normal', hotel: null, maxMs: 1200, center: { lat: c.center[1], lng: c.center[0] }, ...o });
};
const place = a => D.BY_ID[a.id];
const price = id => D.BY_ID[id].price || 0;
const ids = r => r.assign.map(a => a.id);
const PRECIO = ['monumento', 'museo', 'parque'];
const conPrecio = r => r.assign.filter(a => PRECIO.includes(place(a).cat));
const note = (r, re) => r.notes.some(n => re.test(n));

// ---- Madrid y Roma (armadas a mano): ni un lugar de pago
for (const [city, caros] of [['madrid', ['m-prado', 'm-sorolla', 'm-sanfernando', 'm-thyssen', 'm-reina']], ['roma', ['r-coliseo', 'r-foro', 'r-borghese', 'r-capitolinos', 'r-vaticanos']]]) {
  const soft = run(city, { freeBias: true });
  t(soft.assign.some(a => price(a.id) > 0), `${city}: (control) «Priorizar lo gratuito» a secas es solo una preferencia y se cuelan lugares de pago`, ids(soft).filter(i => price(i) > 0));
  const r = run(city, { freeBias: true, freeOnly: true });
  const pagos = r.assign.filter(a => price(a.id) > 0 && PRECIO.includes(place(a).cat));
  t(pagos.length === 0, `${city}: «Solo gratuitas»: ningún lugar de pago`, pagos.map(a => a.id + ':' + price(a.id)));
  t(!ids(r).some(i => caros.includes(i)), `${city}: «Solo gratuitas»: no entran los más caros (${caros.slice(0, 2).join(', ')}…)`, ids(r).filter(i => caros.includes(i)));
  t(conPrecio(r).length >= 8, `${city}: «Solo gratuitas»: igual arma varios lugares gratis (${conPrecio(r).length})`, conPrecio(r).length);
  t(r.assign.every(a => !a.outside), `${city}: sin visitas exteriores no se marca ninguna`);
  t(note(r, /[Ss]olo gratuitas/), `${city}: avisa cuántos lugares con entrada quedaron afuera`, r.notes);
}

// ---- una ciudad importada (Estambul): lo que no se sabe tampoco entra
const SIN_DATO = ['wd-Q12506', 'wd-Q80541', 'wd-Q178643'];   // Santa Sofía, Mezquita Azul, Mezquita de Solimán: no se sabe el precio
const PAGOS = ['wd-Q170495', 'wd-Q216511', 'wd-Q274141'];      // Topkapı, Cisterna Basílica, Dolmabahçe: de pago (estimado)
const AIRE = ['wd-Q4484', 'wd-Q736072', 'wd-Q81523', 'wd-Q89917', 'wd-Q952924', 'wd-Q763854', 'wd-Q1247287'];   // puentes, plaza Taksim, murallas, acueducto, obelisco, columna
t([...SIN_DATO, ...PAGOS, ...AIRE].every(i => D.BY_ID[i]), 'Estambul: existen los lugares de la prueba');
const softE = run('estambul', { freeBias: true });
t(ids(softE).some(i => SIN_DATO.includes(i) || PAGOS.includes(i)), 'Estambul: (control) sin «solo gratuitas» entran Santa Sofía, mezquitas o palacios', ids(softE));
const e = run('estambul', { freeBias: true, freeOnly: true });
t(!ids(e).some(i => SIN_DATO.includes(i)), 'Estambul «Solo gratuitas»: no entra lo que no tiene precio confirmado (Santa Sofía, mezquitas…)', ids(e).filter(i => SIN_DATO.includes(i)));
t(!ids(e).some(i => PAGOS.includes(i)), 'Estambul «Solo gratuitas»: no entran los palacios de pago');
t(ids(e).filter(i => AIRE.includes(i)).length >= 3, `Estambul «Solo gratuitas»: sí entran puentes, plazas y murallas (${ids(e).filter(i => AIRE.includes(i)).length})`, ids(e));
t(conPrecio(e).every(a => { const p = place(a); return p.price === 0; }), 'Estambul «Solo gratuitas»: todo lo que entra tiene precio 0');
t(note(e, /[Ss]olo gratuitas/), 'Estambul: avisa que quedaron lugares afuera', e.notes);

// ---- con visitas exteriores aceptadas: lo de pago entra SOLO por fuera
const x = run('roma', { freeBias: true, freeOnly: true, exterior: true });
const pagoDentro = x.assign.filter(a => !a.outside && price(a.id) > 0 && PRECIO.includes(place(a).cat));
t(pagoDentro.length === 0, 'Roma «Solo gratuitas» con exteriores: nada de pago por dentro (se paga cero)', pagoDentro.map(a => a.id));
t(x.assign.filter(a => a.outside).length >= 3, `Roma con exteriores: varias visitas exteriores (${x.assign.filter(a => a.outside).length})`);
t(x.assign.filter(a => a.outside).every(a => place(a).cat === 'monumento'), 'las visitas exteriores son todas monumentos (ningún museo)', x.assign.filter(a => a.outside && place(a).cat !== 'monumento').map(a => a.id));
const xe = run('estambul', { freeBias: true, freeOnly: true, exterior: true });
t(!ids(xe).some(i => PAGOS.includes(i) && !xe.assign.find(a => a.id === i).outside), 'Estambul con exteriores: los palacios de pago solo por fuera');
t(xe.assign.filter(a => a.outside).every(a => place(a).cat === 'monumento' && !/^museo/i.test(place(a).name)), 'Estambul: las exteriores son monumentos');
t(OUTSIDE_MIN === 30, 'una visita exterior dura 30 minutos');

// ---- excepciones: lo imprescindible y las entradas compradas se respetan, con aviso
const m = run('madrid', { freeBias: true, freeOnly: true, must: ['m-prado'] });
t(m.assign.some(a => a.id === 'm-prado' && !a.outside), 'Madrid: el Prado imprescindible se arma igual, por dentro');
t(note(m, /Se mantuvo 1 lugar con entrada/) , 'Madrid: avisa que se mantuvo un lugar con entrada por ser imprescindible o por tener entrada comprada', m.notes);
t(m.assign.filter(a => price(a.id) > 0).length === 1, 'y solo ese: lo demás sigue siendo gratis', m.assign.filter(a => price(a.id) > 0).map(a => a.id));
const noPago0 = run('madrid', { freeBias: true, freeOnly: true, must: ['m-prado'], tickets: [{ id: 't1', placeId: 'm-sorolla', date: '2027-03-03', time: '11:00', qty: 1, price: 3, pv: 2, pp: 3 }] });
const tk = run('madrid', { freeBias: true, freeOnly: true, tickets: [{ id: 't1', placeId: 'm-sorolla', date: '2027-03-03', time: '11:00', qty: 1, price: 3, pv: 2, pp: 3 }] });
t(tk.assign.some(a => a.id === 'm-sorolla' && a.day === 2 && !a.outside), 'Madrid: una entrada comprada para el Sorolla el día 3 se respeta (día 3, por dentro)', tk.assign.filter(a => a.id === 'm-sorolla'));
t(note(tk, /Se mantuvo 1 lugar con entrada/), 'Madrid: y avisa que se mantuvo', tk.notes);
t(note(noPago0, /Se mantuvieron 2 lugares con entrada/), 'con las dos excepciones juntas avisa que se mantuvieron 2', noPago0.notes);
t(noPago0.assign.filter(a => price(a.id) > 0).length === 2 && noPago0.assign.filter(a => price(a.id) > 0).every(a => a.id === 'm-prado' || a.id === 'm-sorolla'), 'con las dos excepciones: exactamente esos dos de pago', noPago0.assign.filter(a => price(a.id) > 0).map(a => a.id));

// ---- las excursiones elegidas no se tocan, y lo que no lleva precio (restaurantes, paseos) tampoco se filtra
D.setCityData('madrid');
const exc = D.cityItems('madrid').find(i => i.cat === 'excursion');
if (exc) {
  const re = run('madrid', { freeBias: true, freeOnly: true, excursions: [exc.id] });
  t(re.assign.some(a => a.id === exc.id), `una excursión que elegiste (${exc.id}) se arma aunque haya «solo gratuitas»`, re.assign.map(a => a.id));
}
const conPaseos = run('madrid', { freeBias: true, freeOnly: true, perDay: { monumento: 5, museo: 3, parque: 3, tienda: 0, excursion: 0, paseo: 1 } });
t(conPaseos.assign.some(a => place(a).cat === 'paseo'), 'los paseos a pie (gratis) siguen entrando con «solo gratuitas»', conPaseos.assign.map(a => place(a).cat));

// ---- sin «solo gratuitas» no cambia nada: ni avisos ni exclusiones
const libre = run('madrid', {});
t(!note(libre, /[Ss]olo gratuitas/) && !note(libre, /Se mantuv/), 'sin la opción no aparecen los avisos de «solo gratuitas»');
t(libre.assign.some(a => price(a.id) > 0), 'sin la opción se arma como siempre, con lugares de pago');
done();
