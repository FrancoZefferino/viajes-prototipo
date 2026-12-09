// Constructores cortos para cargar los datos de una ciudad (mismo formato que roma.js).
// place(prefijo)(categoría)(id, nombre, título en Wikipedia, lat, lng, abre, cierra, minutos de visita, precio, descripción, consejo, extras)
// closed: 0 = domingo, 1 = lunes … · price: precio de referencia por persona en la moneda de la ciudad · wiki: null si no hay fotos
export const place = prefix => cat => (id, name, wiki, lat, lng, open, close, visit, price, desc, tip, x = {}) =>
  ({ id: prefix + id, cat, name, wiki, lat, lng, open, close, closed: [], visit, ticket: price > 0, price, desc, tip, ...x });
export const kinds = prefix => {
  const m = place(prefix);
  return { mon: m('monumento'), mus: m('museo'), par: m('parque'), shop: m('tienda'), eat: m('restaurante'), exc: m('excursion') };
};
export const ALL = ['00:00', '23:59'];
// caminata recomendada: (id, nombre, wiki, km, minutos, descripción, consejo, [[lat, lng], …])
export const walk = prefix => (id, name, wiki, km, visit, desc, tip, path) => ({ id: 'w-' + prefix + id, name, wiki, km, visit, desc, tip, path });
