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

// Lugares que bajó el importador (scripts/importador) en forma compacta:
// [número de Wikidata, categoría, nombre, artículo de Wikipedia o null, lat, lng, abre, cierra, días cerrados, minutos, precio, descripción, marcas]
// marcas: h = horario estimado · s = sin dato de horario (el plan usa una ventana prudente) · p = precio estimado · v = tiempo de visita estimado · m = conviene a la hora de comer
const lista = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1] : a[0]);
const avisoEstimado = (marcas, open, close) => {
  const sin = marcas.includes('s'), partes = [];
  if (marcas.includes('h') && !sin) partes.push('el horario');
  if (marcas.includes('p')) partes.push('el precio');
  if (marcas.includes('v')) partes.push('el tiempo de visita');
  const base = sin ? `Sin horario conocido: el plan usa de ${open} a ${close}.` : '';
  if (!partes.length) return base;
  const txt = lista(partes);
  const frase = partes.length > 1 ? `${txt[0].toUpperCase() + txt.slice(1)} son estimados: confirmalos antes de ir.` : `${txt[0].toUpperCase() + txt.slice(1)} es estimado.`;
  return sin ? `${base} ${frase}` : frase;
};
export const genPlaces = rows => rows.map(([q, cat, name, wiki, lat, lng, open, close, closed, visit, price, desc, marcas = '']) => {
  const x = { id: 'wd-' + q, cat, name, wiki: wiki || null, lat, lng, open, close, closed, visit, ticket: price > 0, price, desc, tip: avisoEstimado(marcas, open, close), est: marcas.replace('m', '') };
  if (marcas.includes('m')) x.meal = true;
  return x;
});
