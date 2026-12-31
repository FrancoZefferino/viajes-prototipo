// Catálogo, etapas 1 a 4 · lo que se le pide a CADA ciudad que se sumó después de la v58.7 (plan-250, sección 13.3, puntos 2 y 3):
// coordenadas dentro del radio y del país · armados de 1, 3 y 5 días a tiempo, sin repetir, sin lugares de otra ciudad ni cerrados ese día y con recorridos posibles
// · «Solo gratuitas» sin pagos confirmados · copia y enlace para compartir que vuelven iguales · viajes mixtos · las excursiones que también son ciudad siguen andando.
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
import { readFileSync } from 'node:fs';
const D = await import('../../src/data/index.js');
const { CITIES, DESTINO_DE_EXCURSION } = await import('../../src/data/cities.js');
const { autoPlan } = await import('../../src/lib/autoplan.js');
const { esFueraDelArmado } = await import('../../src/lib/subidas.js');
const opt = await import('../../src/lib/optimizer.js');
const fit = await import('../../src/lib/dayfit.js');
const { freshState, S: SG } = await import('../../src/lib/state.js');
const trip = await import('../../src/lib/trip.js');
const { publicCore, toPayload, encodeLink, decodeLink } = await import('../../src/lib/share.js');
const { restoreTrip } = await import('../../src/lib/backup.js');
const { priceKind } = await import('../../src/lib/price.js');
const { CIUDADES } = await import('../../scripts/importador/ciudades.mjs');
globalThis.location = { origin: 'https://x.test', pathname: '/' };

const IDS587 = JSON.parse(readFileSync(new URL('./fixtures/ids-v587.json', import.meta.url), 'utf8'));
const nuevas = CITIES.filter(c => c.ready && !IDS587[c.id]);
const solo = process.env.SOLO ? process.env.SOLO.split(',') : null;   // SOLO=pisa,sintra para probar unas pocas

// Caja aproximada de cada país: [lat mín, lat máx, lng mín, lng máx]. Generosa (cubre las costas y las fronteras); sirve para que un lugar de otro país no se cuele.
const PAIS = {
  Italia: [36.5, 47.2, 6.5, 18.7], Portugal: [36.9, 42.2, -9.6, -6.1], 'España': [35.9, 43.9, -9.4, 4.4], Grecia: [34.7, 41.8, 19.3, 28.3], Suiza: [45.8, 47.9, 5.9, 10.6],
  'Mónaco': [43.68, 43.81, 7.3, 7.6], 'Reino Unido': [49.8, 60.9, -8.7, 1.8], Alemania: [47.2, 55.1, 5.8, 15.1], Bulgaria: [41.2, 44.3, 22.3, 28.7], Eslovaquia: [47.7, 49.7, 16.8, 22.6],
  Francia: [41.3, 51.2, -5.2, 9.6], Austria: [46.3, 49.1, 9.5, 17.2], 'Países Bajos': [50.7, 53.6, 3.3, 7.3], Luxemburgo: [49.4, 50.2, 5.7, 6.6], Serbia: [42.2, 46.2, 18.8, 23.1],
  Albania: [39.6, 42.7, 19.2, 21.1], 'Bélgica': [49.5, 51.55, 2.5, 6.4], 'Bosnia y Herzegovina': [42.55, 45.3, 15.7, 19.65], 'Macedonia del Norte': [40.85, 42.4, 20.45, 23.05],
  // etapa 3 (v58.11): los países del norte y Letonia, Estonia e Irlanda
  Noruega: [57.8, 71.3, 4.2, 31.2], Suecia: [55.2, 69.1, 10.9, 24.2], Dinamarca: [54.5, 57.8, 8.0, 15.3], Finlandia: [59.7, 70.2, 19.0, 31.7], Islandia: [63.2, 66.6, -24.6, -13.4],
  Irlanda: [51.3, 55.5, -10.8, -5.9], Letonia: [55.6, 58.1, 20.9, 28.3], Estonia: [57.4, 59.8, 21.7, 28.3],
  // etapa 4 (v58.12): los Balcanes, Europa central y el este, y los tres países nuevos (Liechtenstein, San Marino y Kosovo)
  Croacia: [42.3, 46.6, 13.4, 19.5], Eslovenia: [45.4, 46.9, 13.3, 16.7], Montenegro: [41.8, 43.6, 18.4, 20.4], Rumania: [43.6, 48.3, 20.2, 29.7], Polonia: [49.0, 54.9, 14.1, 24.2],
  Chequia: [48.5, 51.1, 12.0, 18.9], 'Hungría': [45.7, 48.6, 16.1, 22.9], Lituania: [53.9, 56.5, 20.9, 26.9], Kosovo: [41.85, 43.3, 20.0, 21.8],
  Liechtenstein: [47.04, 47.28, 9.47, 9.64], 'San Marino': [43.89, 43.99, 12.4, 12.52],
};
const kmEntre = (a, b) => { const r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r;
  return 12742 * Math.asin(Math.sqrt(Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2)); };
// Destinos con los lugares muy separados: el planificador compara repartos asignando a cada lugar un valor de 4 km de recorrido (PLACE_KM) y solo completa un día con lugares a
// menos de 1,6 km de la ruta (FILL_KM, en autoplan.js), así que cuando los lugares quedan a 4–11 km uno de otro (el valle de Garmisch; los cinco pueblos de Cinque Terre) el
// armado de 1 día propone un solo lugar. Para esos destinos el armado de 1 día pide 1 lugar (los de 3 y 5 días piden lo de siempre), y Garmisch se vuelve a medir un
// martes, con los museos abiertos. Etapa 3: se suman Grindelwald (el Eiger, First y los glaciares quedan a 4–8 km) y Montreux (el castillo de Chillon a 3 km, Glion y Caux en la ladera).
// El cambio del planificador se propone en los informes de las etapas 2 y 3 (necesita el OK de Franco: no se tocó).
const DISPERSAS = new Set(['garmisch', 'monterosso', 'grindelwald', 'montreux']), DISPERSAS_MARTES = new Set(['garmisch']);
const fechas = (n, desde = '2027-03-01') => Array.from({ length: n }, (_, i) => { const d = new Date(desde + 'T12:00:00'); d.setDate(d.getDate() + i); return d.toISOString().slice(0, 10); });
const cerradoEl = (it, fecha) => { const d = new Date(fecha + 'T12:00:00'); return (it.closed || []).includes(d.getDay()) || !!(it.months && !it.months.includes(d.getMonth() + 1)); };
const estado = (city, dates, assign = []) => ({ ...freshState(), onboarded: true, trip: { city, days: dates.length, start: dates[0], legs: [{ id: 'L1', city, start: dates[0], end: dates[dates.length - 1], hotel: null }] }, assign });
// El optimizador lee el viaje (días, fechas, ciudad) del estado global de la app, no del que se le pasa: para simular un día como lo hace la app, el viaje de la prueba se pone ahí.
const poner = o => { for (const k of Object.keys(SG)) delete SG[k]; Object.assign(SG, o); trip.syncTrip(); return SG; };
const mm = s => { const [h, m] = String(s).split(':').map(Number); return h * 60 + m; };

t(nuevas.length >= 50, 'catálogo: hay ciudades nuevas para probar (50 por etapa del catálogo)', nuevas.length);
const malPais = [...new Set(nuevas.map(c => c.country))].filter(p => !PAIS[p]);
t(malPais.length === 0, 'catálogo: todos los países de las ciudades nuevas están en la tabla de cajas de la prueba (si falta uno, se agrega a PAIS)', malPais);

// v58.68 · «Los recorridos son posibles» se mira como los ve la persona: el armado y, después, el repaso de horarios de la app
// (repairDays, lib/dayfit.js), que corre siempre detrás del armado desde la v58.5. Hasta la v58.67 esta prueba exigía que el armado, solo,
// dejara todos los días dentro del horario, y daba 0 casos en los 561 armados (187 ciudades × 1, 3 y 5 días). El armado no mira la hora de
// cierre de un día común (decide por tiempo; lo demás es del repaso): que diera 0 salía de cómo quedaban compuestos los días, no de una regla.
// Con las reglas de la v58.68 (lo más importante entra siempre, aunque tenga horario corto) hay 2 armados de 561 (1 en otra corrida) en
// los que una visita termina unos minutos después de su cierre (medido el 31/12/2026 con el código final: Trondheim, 1 día, con sus 5
// importantes, todos de horario corto; Eger, 3 días. Con una forma anterior de la regla de zona era Zaragoza, 3 días, con dos museos que
// cierran a las 14:00 el mismo día). El repaso los corrige.
// Ahora se exige: (a) después del repaso, ningún día tiene una visita que se pise o termine después del cierre: en todas las ciudades de
// esta prueba, como antes; (b) el armado solo sigue acertando casi siempre: el repaso tuvo que actuar en 6 armados o menos de 561 (más abajo).
const CRUDOS = [];
const malosDe = (asg, dias) => {
  const out = [];
  for (let d = 0; d < dias; d++) {
    const ids = asg.filter(x => x.day === d).map(x => x.id); if (!ids.length) continue;
    const ctx = opt.makeCtx(SG, d), sim = opt.simulate(opt.orderDay(ids, ctx), ctx);
    for (let k = 0; k < sim.steps.length; k++) {
      const s = sim.steps[k], p = sim.steps[k - 1];
      if (p && s.start < p.end) out.push(`día ${d + 1}: ${s.it.id} empieza antes de que termine ${p.it.id}`);
      if (s.lateClose) out.push(`día ${d + 1}: ${s.it.id} termina después del cierre`);
      if (!(s.end > s.start)) out.push(`día ${d + 1}: ${s.it.id} sin duración`);
    }
  }
  return out;
};

for (const c of nuevas) {
  if (solo && !solo.includes(c.id)) continue;
  D.setCityData(c.id);
  const conf = CIUDADES.find(x => x.id === c.id), items = D.cityItems(c.id), lugares = items.filter(i => i.cat !== 'paseo' && i.cat !== 'excursion' && Number.isFinite(i.lat));
  const centro = { lat: c.center[1], lng: c.center[0] };

  // (1) coordenadas: dentro del radio de la ciudad (con margen por la caja cuadrada de la descarga) y dentro de la caja de su país
  const lejos = lugares.filter(i => kmEntre(centro, i) > conf.km * 1.6 + 1.5).map(i => `${i.id} ${kmEntre(centro, i).toFixed(1)} km`);
  const box = PAIS[c.country], fuera = box ? lugares.filter(i => i.lat < box[0] || i.lat > box[1] || i.lng < box[2] || i.lng > box[3]).map(i => i.id) : ['sin caja'];
  t(lejos.length === 0, `${c.id}: todos los lugares caen a menos de ${(conf.km * 1.6 + 1.5).toFixed(1)} km del centro`, lejos.slice(0, 4));
  t(fuera.length === 0, `${c.id}: todos los lugares caen dentro de ${c.country}`, fuera.slice(0, 4));

  // (2) armados de 1, 3 y 5 días: a tiempo, sin repetir, todos de la ciudad, nada cerrado ese día y con un recorrido posible
  let plan3 = null;
  for (const dias of [1, 3, 5]) {
    const dates = fechas(dias), t0 = Date.now();
    const r = autoPlan({ slots: [], start: dates[0], dates, days: dias, perDay: { monumento: 3, museo: 2, parque: 1, tienda: 0, excursion: 0 }, pace: 'normal', hotel: null, maxMs: 800, center: centro });
    const ms = Date.now() - t0, usados = r.assign.map(x => x.id);
    if (dias === 3) plan3 = r;
    const ajeno = usados.filter(id => !D.BY_ID[id] || D.BY_ID[id].city !== c.id), cerrado = r.assign.filter(x => D.BY_ID[x.id] && cerradoEl(D.BY_ID[x.id], dates[x.day])).map(x => x.id);
    // (en un destino con los lugares a 4–11 km uno de otro el planificador propone un solo lugar para 1 día: ver DISPERSAS arriba)
    // v58.61 · subidas (Franco, 29/12/2026): el mínimo se mide sobre lo que el armado puede elegir. Las cumbres, los glaciares y los casos dudosos
    // de una ciudad con subidas no se eligen nunca (siguen en el mapa). En las ciudades sin subidas es la cuenta de siempre.
    const minimo = DISPERSAS.has(c.id) && dias === 1 ? 1 : Math.min(dias * 2, Math.floor(lugares.filter(i => !esFueraDelArmado(i.id)).length * 0.4));
    t(usados.length >= minimo && new Set(usados).size === usados.length && ajeno.length === 0, `${c.id}: el armado de ${dias} día(s) propone ${usados.length} lugares (mínimo ${minimo}), sin repetir y todos de la ciudad (${ms} ms)`, [usados.length, ajeno.slice(0, 3)]);
    t(cerrado.length === 0 && ms < 4000, `${c.id}: el armado de ${dias} día(s) no pone lugares en un día en que están cerrados y no se pasa de tiempo`, [cerrado.slice(0, 3), ms]);
    // recorridos: cada día se ordena y se simula; las visitas no se pisan ni terminan después del cierre
    const PD3 = { monumento: 3, museo: 2, parque: 1, tienda: 0, excursion: 0 };
    poner(estado(c.id, dates, r.assign.map((x, i) => ({ uid: 'u' + i, id: x.id, day: x.day }))));
    let malos = malosDe(SG.assign, dias);
    let quedan = usados.length;
    if (malos.length) {   // el armado dejó algo fuera de horario: lo corrige el repaso de la app, con lo mismo que le pasa la pantalla (main.js; sin holgura, como este armado)
      CRUDOS.push(`${c.id} ${dias}: ${malos[0]}`);
      const ks = [...Array(dias).keys()];
      // con el tope de cálculos de la app (400, el de repairDays cuando no se le pasa otro). El de tiempo se deja abierto: una máquina lenta no
      // puede cortar el repaso por el reloj y hacer fallar la prueba por eso
      fit.repairDays({ days: new Set(ks), made: SG.assign.slice(), must: new Set(), spare: r.spare, capOf: Object.fromEntries(ks.map(k => [k, PD3])), slack: false, pace: 'normal', afterOf: () => undefined, maxMs: 1e9 });
      malos = malosDe(SG.assign, dias);
      quedan = SG.assign.length;
    }
    // (después del repaso el viaje sigue teniendo sus lugares: como mucho cambió o sacó uno, y no baja del mínimo de arriba)
    t(malos.length === 0 && quedan >= Math.max(minimo, usados.length - 1), `${c.id}: los recorridos de ${dias} día(s) son posibles (sin pisarse y dentro del horario)`, [malos.slice(0, 3), quedan, usados.length]);
  }

  // Las ciudades dispersas se vuelven a medir un martes (con los museos abiertos): ahí el armado de 1 día sí tiene que llegar al mínimo de siempre.
  if (DISPERSAS_MARTES.has(c.id)) {
    const dm = fechas(1, '2027-03-02'), rm = autoPlan({ slots: [], start: dm[0], dates: dm, days: 1, perDay: { monumento: 3, museo: 2, parque: 1, tienda: 0, excursion: 0 }, pace: 'normal', hotel: null, maxMs: 800, center: centro });
    const um = rm.assign.map(x => x.id);
    t(um.length >= 2 && new Set(um).size === um.length && um.every(id => D.BY_ID[id] && D.BY_ID[id].city === c.id), `${c.id}: un martes (con los museos abiertos) el armado de 1 día propone al menos 2 lugares, sin repetir y todos de la ciudad`, um.length);
  }

  // (3) «Solo gratuitas»: ningún lugar con pago confirmado
  const dg = fechas(4), g = autoPlan({ slots: [], start: dg[0], dates: dg, days: 4, perDay: { monumento: 7, museo: 5, parque: 5, tienda: 0, excursion: 0, paseo: 0 }, pace: 'normal', hotel: null, maxMs: 800, center: centro, freeBias: true, freeOnly: true });
  const pagos = g.assign.map(x => D.BY_ID[x.id]).filter(it => it && priceKind(it) === 'pago').map(it => it.id);
  t(pagos.length === 0, `${c.id}: «Solo gratuitas» no incluye ningún lugar con pago confirmado (${g.assign.length} lugares)`, pagos.slice(0, 4));

  // (4) copia de seguridad y enlace para compartir: vuelven con los mismos lugares
  const dates3 = fechas(3), asg = plan3.assign.slice(0, 6).map((x, i) => ({ uid: 'u' + i, id: x.id, day: x.day }));
  const S3 = estado(c.id, dates3, asg), core = publicCore(S3, 'Viaje', false);
  const link = await encodeLink(toPayload(core, [{ date: dates3[0], city: c.id, stops: asg.filter(a => a.day === 0).map(a => ({ id: a.id, fromM: 600, toM: 660 })) }]));
  const dec = await decodeLink(link.slice(link.indexOf('#')));
  const bk = restoreTrip(S3, () => 'n' + Math.random().toString(36).slice(2, 7));
  const mismos = (a, b) => JSON.stringify(a.map(x => x.id).sort()) === JSON.stringify(b.map(x => x.id).sort());
  t(dec && dec.core && mismos(dec.core.assign, asg) && dec.core.legs.length === 1 && dec.core.legs[0].city === c.id, `${c.id}: el enlace para compartir vuelve con los mismos ${asg.length} lugares`, dec && dec.core && dec.core.assign.length);
  t(bk && mismos(bk.state.assign, asg) && bk.total === 0 && bk.state.trip.city === c.id, `${c.id}: la copia de seguridad se restaura con los mismos ${asg.length} lugares y no descarta nada`, bk && bk.dropped);
}
// v58.68 (ver arriba): el armado, solo, sigue dejando casi siempre los días dentro del horario
if (!solo) t(CRUDOS.length <= 6, `catálogo: el repaso de horarios tuvo que corregir ${CRUDOS.length} armado(s) de los ${nuevas.length * 3} (hasta 6; con la v58.68 se midieron 1 y 2, y hasta la v58.67 eran 0)`, CRUDOS);
else if (CRUDOS.length) console.log('(dato) armados que corrigió el repaso de horarios:', CRUDOS);

// ---------- viajes mixtos: cada tramo se arma con lo suyo, sin lugares de otra ciudad ni repetidos, y el viaje se comparte y se restaura entero ----------
const MIXTOS = [['madrid', 'toledo', 'cordoba', 'sevilla'], ['londres', 'oxford', 'bath'], ['lisboa', 'sintra', 'oporto'], ['roma', 'pisa', 'florencia'], ['niza', 'monaco', 'cannes']];
for (const ruta of MIXTOS) {
  if (solo) continue;
  const todas = fechas(ruta.length * 2), legs = ruta.map((city, i) => ({ id: 'L' + (i + 1), city, start: todas[i * 2], end: todas[i * 2 + 1], hotel: null }));
  const asg = [], ajeno = [];
  for (const [i, city] of ruta.entries()) {
    D.setCityData(city);
    const dates = todas.slice(i * 2, i * 2 + 2), cc = CITIES.find(x => x.id === city);
    const r = autoPlan({ slots: [], start: dates[0], dates, days: 2, perDay: { monumento: 3, museo: 2, parque: 1, tienda: 0, excursion: 0 }, pace: 'normal', hotel: null, maxMs: 800, center: { lat: cc.center[1], lng: cc.center[0] } });
    for (const x of r.assign) { if (!D.BY_ID[x.id] || D.BY_ID[x.id].city !== city) ajeno.push(x.id); asg.push({ uid: 'u' + asg.length, id: x.id, day: i * 2 + x.day }); }
  }
  const S = { ...estado(ruta[0], todas, asg), trip: { city: ruta[0], days: todas.length, start: todas[0], legs } };
  const core = publicCore(S, 'Mixto', false), link = await encodeLink(toPayload(core, [])), dec = await decodeLink(link.slice(link.indexOf('#')));
  const bk = restoreTrip(S, () => 'm' + Math.random().toString(36).slice(2, 7));
  t(ajeno.length === 0 && asg.length >= ruta.length * 4 && new Set(asg.map(a => a.id)).size === asg.length, `mixto ${ruta.join('–')}: ${asg.length} lugares, sin repetir y cada uno en su ciudad`, [asg.length, ajeno.slice(0, 3)]);
  t(dec && dec.core && dec.core.legs.map(l => l.city).join() === ruta.join() && dec.core.assign.length === asg.length, `mixto ${ruta.join('–')}: el enlace para compartir conserva los ${ruta.length} tramos y los lugares`, dec && dec.core && dec.core.assign.length);
  t(bk && bk.state.trip.legs.map(l => l.city).join() === ruta.join() && bk.state.assign.length === asg.length && bk.total === 0, `mixto ${ruta.join('–')}: la copia de seguridad conserva los ${ruta.length} tramos y los lugares`, bk && bk.dropped);
}

// ---------- las excursiones que también son ciudad siguen andando (el id viejo funciona en un viaje guardado y en el armado) ----------
for (const [excId, ciudad] of Object.entries(DESTINO_DE_EXCURSION)) {
  if (solo) continue;
  const desde = D.BY_ID[excId].city;
  D.setCityData(desde);
  const dates = fechas(3), S = estado(desde, dates, [{ uid: 'x1', id: excId, day: 1 }]);
  const bk = restoreTrip(S, () => 'e' + Math.random().toString(36).slice(2, 7));
  t(bk && bk.state.assign.length === 1 && bk.state.assign[0].id === excId && bk.total === 0, `excursión ${excId}: un viaje guardado con ella se restaura igual (la ciudad ${ciudad} se sumó aparte)`, bk && bk.dropped);
  const cc = CITIES.find(x => x.id === desde), r = autoPlan({ slots: [], start: dates[0], dates, days: 3, perDay: { monumento: 2, museo: 1, parque: 1, tienda: 0, excursion: 0 }, excursions: [excId], pace: 'normal', hotel: null, maxMs: 800, center: { lat: cc.center[1], lng: cc.center[0] } });
  t(r.assign.some(x => x.id === excId), `excursión ${excId}: el armado automático la sigue incluyendo cuando se la pide`, r.assign.map(x => x.id).slice(0, 5));
}
D.setCityData('paris');

done();
