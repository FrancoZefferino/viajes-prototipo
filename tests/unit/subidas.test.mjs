// v58.61 · Subidas en funicular, teleférico y tren de montaña (definido con Franco el 29/12/2026)
//   · Cada subida se carga con su estación de abajo, sus paradas, los minutos y qué lugares quedan arriba. A esos lugares se llega solo por la
//     subida, juntos y en un solo viaje. No se usa solo la altura; los casos dudosos no entran hasta confirmarlos.
//   · Obligatoria en Hallstatt, Zermatt, Grindelwald y Lauterbrunnen (se puede sacar a mano). En Innsbruck y Bergen es una visita más.
//   · Cumbres y glaciares a los que no se va de paseo: el armado no los elige nunca; siguen en el mapa.
//   · Precio, minutos y cierres: solo del sitio oficial, con fecha. Lo que no se confirmó se estima (y se dice) o queda «se paga aparte, confirmalo».
// Primera parte: los datos y las funciones puras (exactas). Segunda: los tramos y el orden del día (simulate y orderDay no usan el reloj: se
// comprueban exactos). Tercera: el armado, que trabaja contra el reloj: se comprueba la regla sobre lo que devuelve, nunca un itinerario exacto.
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
import { readFileSync } from 'node:fs';
const D = await import('../../src/data/index.js');
const { getCity } = await import('../../src/data/cities.js');
const { distKm } = await import('../../src/lib/utils.js');
const { SUBIDAS } = await import('../../src/data/subidas.js').catch(() => ({ SUBIDAS: {} }));
const SB = await import('../../src/lib/subidas.js').catch(e => ({ falta: e.message }));
const { DEFINICIONES } = await import('../../scripts/subidas/definiciones.mjs');
const { autoPlan } = await import('../../src/lib/autoplan.js');
const O = await import('../../src/lib/optimizer.js');
const { orderDay, planDay, simulate, makeBlocks, pegadosOf, WALK_SPEED } = O;
const { desgloseDia, totalDia } = await import('../../src/lib/caminata.js');
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const leer = f => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
const CIUDADES = ['bergen', 'grindelwald', 'hallstatt', 'innsbruck', 'lauterbrunnen', 'zermatt'];

// los lugares que se usan en las pruebas (ids del catálogo)
const H = { mirador: 'wd-osmn7570123878', torre: 'wd-Q2174349', yacimiento: 'wd-Q14544359', tumba: 'wd-osmw356237258', mina: 'wd-osmn4766732678', museo: 'wd-Q16334458',
  iglesia: 'wd-Q14546973', evangelica: 'wd-Q19796924', fingers: 'wd-Q245432', paseo: 'w-hallstatt-orilla-del-lago', cueva: 'wd-Q1620179', bocamina: 'wd-osmn1792514373' };
const Z = { gornergrat: 'wd-Q666796', golden: 'wd-osmn13479390068', zooom: 'wd-osmw296194816', riffelsee: 'wd-Q672967', sunnegga: 'wd-Q1771753', stellisee: 'wd-Q1626806',
  grindjisee: 'wd-osmw234985032', rothorn: 'wd-osmn11537289295', schwarzsee: 'wd-Q668432', museo: 'wd-Q15251785', capilla: 'wd-osmw239782741', glaciar: 'wd-osmw32462470' };
const G = { first: 'wd-Q154898', lago: 'wd-osmr2192945', paseo: 'w-grindelwald-first-bachalpsee', museo: 'wd-osmw262676505', eiger: 'wd-Q4425', wetterhorn: 'wd-osmn344627857' };
const L = { murren: 'wd-Q675392', birg: 'wd-Q11151331', wengen: 'wd-Q589968', stechelberg: 'wd-Q679832', cascada: 'wd-osmn948595022' };
const B = { floyen: 'wd-Q1420616', ulriken: 'wd-Q386192', rundemanen: 'wd-Q1771244' };
const I = { nordkette: 'wd-Q1635786', zoo: 'wd-Q1319073' };

// ---------------------------------------------------------------- 1. los datos
{
  t(!SB.falta, 'existe src/lib/subidas.js', SB.falta);
  t(igual(Object.keys(SUBIDAS).sort(), CIUDADES), 'las seis ciudades de la primera tanda tienen sus subidas cargadas', Object.keys(SUBIDAS).sort());
  const mal = [], lejos = [], sinFuente = [];
  for (const c of CIUDADES) {
    const ids = new Set(D.cityItems(c).map(it => it.id)), ctr = getCity(c).center, centro = { lat: ctr[1], lng: ctr[0] }, def = DEFINICIONES[c];
    for (const s of (SUBIDAS[c] || {}).s || []) {
      const d = def.subidas.find(x => x.id === s.id);
      if (!d) { mal.push([s.id, 'no está en las definiciones']); continue; }
      if (!Object.keys(s.l).length || !ids.has(s.pr) || !s.l[s.pr]) mal.push([s.id, 'principal']);
      for (const id of Object.keys(s.l)) if (!ids.has(id)) mal.push([s.id, 'no está en el catálogo', id]);
      for (const p of [{ ll: s.ab }, ...s.p]) if (!(distKm({ lat: p.ll[0], lng: p.ll[1] }, centro) < 12)) lejos.push([s.id, p.n || 'abajo']);
      // los minutos confirmados son los de las definiciones; los que el sitio no da (o no da exactos: `aprox`) van marcados como estimados
      s.p.forEach((p, k) => { const dp = d.paradas[k]; if (dp.min != null ? p.min !== dp.min || !!p.e !== !!dp.aprox : !p.e || !(p.min >= 2)) mal.push([s.id, 'minutos', p.n, p.min]); if (dp.min != null && !dp.fuenteMin) sinFuente.push([s.id, p.n]); });
      for (let k = 1; k < s.p.length; k++) if (!(s.p[k].min > s.p[k - 1].min)) mal.push([s.id, 'las paradas no suben']);
      if (!!s.precio !== !!d.precio || (s.precio && s.precio.t !== d.precio.texto)) mal.push([s.id, 'precio']);
      if (d.precio && !/^https:\/\//.test(d.precio.fuente)) sinFuente.push([s.id, 'precio']);
      if (s.cierres.length !== (d.cierres || []).length || s.cierres.some(x => !(x[0] <= x[1]) || !x[2])) mal.push([s.id, 'cierres']);
      if (!s.sitio || !/^\d{4}-\d{2}-\d{2}$/.test(s.leido)) sinFuente.push([s.id, 'sitio o fecha']);
      if (!!s.ob !== !!d.obligatoria) mal.push([s.id, 'obligatoria']);
    }
    for (const id of (SUBIDAS[c] || {}).f || []) if (!ids.has(id)) mal.push([c, 'fuera: no está en el catálogo', id]);
    // ningún lugar está a la vez arriba y fuera del armado
    const arriba = new Set(((SUBIDAS[c] || {}).s || []).flatMap(s => Object.keys(s.l)));
    for (const id of (SUBIDAS[c] || {}).f || []) if (arriba.has(id)) mal.push([c, 'arriba y fuera', id]);
    // todo lo decidido a mano lleva su motivo
    for (const x of [...def.subidas.flatMap(s => s.lugares), ...(def.fuera || []), ...(def.abajo || [])]) if (!x.motivo || x.motivo.length < 15) mal.push([c, 'sin motivo', x.id]);
  }
  t(!mal.length, 'cada subida coincide con sus definiciones: lugares del catálogo, principal, minutos, precio, cierres y si es obligatoria', mal.slice(0, 6));
  t(!lejos.length, 'las estaciones (de OpenStreetMap) quedan en la zona de su ciudad', lejos);
  t(!sinFuente.length, 'los minutos confirmados, los precios y los cierres llevan su fuente oficial y la fecha en que se leyó', sinFuente);
  const texto = leer('scripts/subidas/definiciones.mjs');
  t(!/\b(lat|lng)\s*:/.test(texto) && !/\[\s*-?\d{1,3}\.\d{3,}\s*,\s*-?\d{1,3}\.\d{3,}\s*\]/.test(texto), 'las definiciones no traen ninguna coordenada escrita a mano');
  t(igual(CIUDADES.filter(c => SUBIDAS[c].s.some(s => s.ob)), ['grindelwald', 'hallstatt', 'lauterbrunnen', 'zermatt']), 'obligatoria en Hallstatt, Zermatt, Grindelwald y Lauterbrunnen; en Bergen e Innsbruck es una visita más');
  t(CIUDADES.every(c => SUBIDAS[c].s.filter(s => s.ob).length <= 1), 'una sola subida obligatoria por ciudad (la principal)');
}

// ---------------------------------------------------------------- 2. las funciones puras
if (!SB.falta) {
  const { haySubidas, subidasDe, arribaDe, grupoDe, mismoNivel, tramoSubida, cierreDe, subidaCerrada, cerradasEl, obligatoriasDe, fueraDelArmado, esFueraDelArmado, infoSubida, precioDe, extraDe, kmDesdeParada, ESPERA_MIN, PIE_KMH } = SB;
  const it = id => D.BY_ID[id], hotel = { lat: 47.5622, lng: 13.6493 };
  t(PIE_KMH === WALK_SPEED, 'arriba se camina a la misma velocidad que usa el armado');
  t(ESPERA_MIN === 10, 'la espera en la estación es de 10 minutos (estimado)');
  t(haySubidas('hallstatt') && !haySubidas('paris') && !haySubidas(null) && !haySubidas('constructor'), 'haySubidas: solo las ciudades cargadas');
  t(subidasDe('paris').length === 0 && igual(fueraDelArmado('paris'), []) && igual(obligatoriasDe('paris'), []), 'en una ciudad sin subidas las consultas devuelven listas vacías');
  t(igual(obligatoriasDe('hallstatt'), [H.mirador]) && igual(obligatoriasDe('zermatt'), [Z.gornergrat]) && igual(obligatoriasDe('grindelwald'), [G.first]) && igual(obligatoriasDe('lauterbrunnen'), [L.murren]),
    'lo obligatorio: el Welterbe-Blick, el Gornergrat, First y Mürren');
  t(igual(obligatoriasDe('bergen'), []) && igual(obligatoriasDe('innsbruck'), []), 'en Bergen e Innsbruck no hay nada obligatorio');
  t(fueraDelArmado('grindelwald').includes(G.eiger) && fueraDelArmado('grindelwald').includes(G.wetterhorn) && esFueraDelArmado(Z.glaciar) && !esFueraDelArmado(G.first), 'el Eiger, el Wetterhorn y los glaciares quedan fuera del armado');
  t(esFueraDelArmado(H.bocamina) && !arribaDe(H.bocamina), 'un caso dudoso (la bocamina de Hallstatt) no entra hasta confirmarlo');
  t(grupoDe(H.torre) === 'hallstatt-salzbergbahn' && grupoDe(H.mirador) === grupoDe(H.torre) && grupoDe(H.museo) === null && grupoDe(H.fingers) === 'hallstatt-krippenstein', 'grupoDe: la subida de cada lugar');
  t(mismoNivel(it(H.torre), it(H.mirador)) && mismoNivel(it(H.museo), it(H.iglesia)) && !mismoNivel(it(H.museo), it(H.torre)) && !mismoNivel(it(Z.riffelsee), it(Z.gornergrat)), 'mismoNivel: abajo con abajo, o arriba en la misma parada');
  // tramos
  t(tramoSubida(it(H.museo), it(H.iglesia)) === null && tramoSubida(hotel, it(H.museo)) === null, 'entre dos lugares de abajo no hay subida');
  t(igual(tramoSubida(it(H.torre), it(H.mirador)), { arriba: true }), 'entre dos lugares de arriba en la misma parada: solo se camina');
  const sube = tramoSubida(hotel, it(H.torre)), baja = tramoSubida(it(H.torre), hotel);
  t(sube && sube.id === 'hallstatt-salzbergbahn' && sube.sube === 'hallstatt-salzbergbahn' && sube.viajeMin === 3 && sube.esperaMin === 10 && sube.como === 'funicular Salzbergbahn' && !sube.est, 'subir a la Rudolfsturm: funicular Salzbergbahn, 3 minutos de viaje y 10 de espera', sube);
  t(sube && sube.acc && sube.acc[0] === hotel && Math.abs(sube.acc[1].lat - 47.556381) < 1e-6, 'antes se va hasta la estación de abajo');
  t(baja && baja.sube === null && baja.acc && baja.acc[1] === hotel && Math.abs(baja.acc[0].lat - 47.556381) < 1e-6 && baja.viajeMin === 3, 'bajar: el mismo viaje y, después, de la estación de abajo a donde se va (no cuenta como otra subida)', baja);
  t(sube && sube.arribaKm > 0 && sube.arribaKm < 0.3 && sube.pieFijoMin === 0 && Math.abs(sube.pieLibreKm - sube.arribaKm) < 1e-9, 'arriba se camina de la parada al lugar (estimado por la distancia)', sube && sube.arribaKm);
  const f5 = tramoSubida(hotel, it(H.fingers));
  t(f5 && f5.pieFijoMin === 40 && f5.pieLibreKm === 0 && Math.abs(f5.arribaKm - 3) < 1e-9 && f5.est === true, 'al mirador 5 Fingers: 40 minutos a pie desde la estación (dato oficial) y el viaje, estimado', f5);
  const entre = tramoSubida(it(Z.riffelsee), it(Z.gornergrat));
  t(entre && entre.sube === null && entre.acc === null && entre.viajeMin === 33 - SUBIDAS.zermatt.s[0].p[0].min && entre.esperaMin === 10, 'de una parada a otra de la misma subida (Rotenboden → Gornergrat): no se baja ni cuenta como otro viaje', entre);
  t(entre && entre.como === 'tren de cremallera Gornergrat Bahn' && tramoSubida(it(Z.sunnegga), it(Z.stellisee)).como === 'telecabina Sunnegga–Blauherd' && tramoSubida(it(Z.rothorn), it(Z.sunnegga)).como === 'telecabina Sunnegga–Blauherd y teleférico Blauherd–Rothorn'
    && tramoSubida(it(L.murren), it(L.birg)).como === 'teleférico Mürren–Birg' && tramoSubida({ lat: 46.6, lng: 7.9 }, it(L.birg)).como === 'teleférico y tren a Mürren, y teleférico a Birg',
    'de una parada a otra se nombra solo ese trecho (de Mürren a Birg: «teleférico Mürren–Birg»); desde abajo, el viaje entero', [entre && entre.como, tramoSubida(it(L.murren), it(L.birg)).como]);
  const dos = tramoSubida(it(Z.gornergrat), it(Z.sunnegga));
  t(dos && dos.sube === 'zermatt-sunnegga-rothorn' && dos.viajeMin === 33 + 5 && dos.esperaMin === 20 && dos.acc && Math.abs(dos.acc[0].lat - 46.023799) < 1e-6 && Math.abs(dos.acc[1].lat - 46.022506) < 1e-6,
    'de una subida a otra: se baja, se va de una estación de abajo a la otra y se sube', dos);
  // un paseo de arriba: vale por su paseo, también sus tramos, el sentido inverso y el punto donde termina
  const W = it(G.paseo);
  t(!!arribaDe(W) && !!arribaDe({ id: G.paseo + '~inv', parent: G.paseo }) && !!arribaDe({ lat: W.end.lat, lng: W.end.lng, de: G.paseo }) && !arribaDe({ lat: W.end.lat, lng: W.end.lng }), 'un paseo de arriba: cuentan sus tramos, su sentido inverso y el punto donde termina');
  const vuelta = tramoSubida({ lat: W.end.lat, lng: W.end.lng, de: G.paseo }, { lat: 46.6244, lng: 8.0333 });
  t(vuelta && vuelta.arribaKm > 2.5 && vuelta.arribaKm < 4.5, 'desde el final del paseo al Bachalpsee hay que volver caminando a First para bajar', vuelta && vuelta.arribaKm);
  // cierres por fecha
  t(subidaCerrada(H.torre, '2027-01-15') && /7 al 29 de enero/.test(cierreDe(H.torre, '2027-01-15')) && !subidaCerrada(H.torre, '2027-02-01') && !subidaCerrada(H.torre, '2027-01-06') && subidaCerrada(H.torre, '2027-01-07') && subidaCerrada(H.torre, '2027-01-29') && !subidaCerrada(H.torre, '2027-01-30'),
    'Salzbergbahn: cerrado del 7 al 29 de enero de 2027, con las dos puntas');
  t(!subidaCerrada(H.museo, '2027-01-15') && !subidaCerrada(H.torre, null) && !subidaCerrada(H.torre, '') && !subidaCerrada('wd-no-existe', '2027-01-15'), 'un lugar de abajo nunca está cerrado por una subida; sin fecha, tampoco');
  t(subidaCerrada(Z.stellisee, '2027-10-10') && subidaCerrada(Z.rothorn, '2027-10-10') && !subidaCerrada(Z.sunnegga, '2027-10-10'), 'un cierre de una parada alcanza a las de más arriba y no a las de más abajo (Blauherd y Rothorn, octubre de 2027)');
  t(subidaCerrada(Z.sunnegga, '2027-05-01') && subidaCerrada(Z.rothorn, '2027-05-01') && !subidaCerrada(Z.gornergrat, '2027-05-01'), 'el cierre del funicular de Sunnegga cierra todas sus paradas y no las otras subidas');
  t(subidaCerrada(B.ulriken, '2027-11-08') && /lunes/.test(cierreDe(B.ulriken, '2027-11-08')) && !subidaCerrada(B.ulriken, '2027-11-09') && !subidaCerrada(B.ulriken, '2027-06-07'), 'Ulriksbanen: cierra los lunes de octubre a marzo (el 8/11/2027 es lunes) y no los de junio');
  t(cerradasEl('hallstatt', '2027-01-15') === 'hallstatt-salzbergbahn:0' && cerradasEl('hallstatt', '2027-03-03') === '' && cerradasEl('paris', '2027-01-15') === '', 'cerradasEl: las paradas sin servicio ese día');
  // lo que se muestra
  const inf = infoSubida(H.mirador);
  t(inf && inf.nombre === 'Salzbergbahn' && inf.sitio === 'salzwelten.at' && inf.leido === '2026-12-29' && /€ 29/.test(inf.precio) && !inf.estimado && inf.obligatoria, 'infoSubida: nombre, sitio oficial, fecha de lectura y precio', inf);
  t(precioDe('zermatt-sunnegga-rothorn', 0).includes('CHF 26') && precioDe('zermatt-sunnegga-rothorn', 2).includes('CHF 70') && precioDe('zermatt-gornergrat', 1).includes('CHF 102') && precioDe('zermatt-gornergrat', 0).includes('CHF 96'), 'el precio es el de la parada a la que se llega');
  t(precioDe('lauterbrunnen-murren', 1) === null && infoSubida(L.birg).precio === null && infoSubida(L.birg).estimado === true, 'sin precio confirmado (Birg) queda sin dato: la pantalla dice «se paga aparte, confirmalo»');
  // revisión independiente del 29/12/2026: un total que el sitio oficial no da exacto no se muestra como confirmado. La Nordkette («en menos
  // de 30 minutos», y los tramos suman 17 más dos cambios) y Mürren (15 de viaje; el cambio en Grütschalp no lo dice) van como estimados (~)
  t(infoSubida(I.nordkette).estimado === true && infoSubida(L.murren).estimado === true && infoSubida(H.mirador).estimado === false && infoSubida(Z.gornergrat).estimado === false,
    'los minutos que el sitio oficial no da exactos (Nordkette, Mürren) se muestran como estimados; los que sí da (Salzbergbahn, Gornergrat), no', [I.nordkette, L.murren, H.mirador, Z.gornergrat].map(id => infoSubida(id).estimado));
  t(infoSubida(H.museo) === null && extraDe(it(H.museo)) === 0 && kmDesdeParada(it(H.museo)) === 0, 'un lugar de abajo no tiene subida');
  t(extraDe(it(Z.gornergrat)) >= 2 * (10 + 33) && extraDe(it(Z.gornergrat)) <= 2 * (10 + 33) + 12, 'extraDe: ir y volver suma dos esperas, dos viajes y lo que se camina arriba', extraDe(it(Z.gornergrat)));
  t(kmDesdeParada(it(G.lago)) > 2.5 && kmDesdeParada(it(G.first)) < 0.3, 'kmDesdeParada: el Bachalpsee queda a unos 3 km a pie de First');
}

// ---------------------------------------------------------------- 3. los tramos de un día (simulate no usa el reloj)
const ctxDe = (city, iso, extra = {}) => { const dt = new Date(iso + 'T12:00:00'), c = getCity(city).center; return { fixed: {}, outside: {}, after: {}, pause: {}, tour: {}, limitMax: null, dayFrom: null, wd: dt.getDay(), month: dt.getMonth() + 1, fecha: iso, hotel: { lat: c[1], lng: c[0] }, city, profile: {}, prefs: {}, startMin: 0, endMax: null, trf: {}, cut: null, ...extra }; };
const subidasDe = sim => [...sim.steps.map(s => s.leg), sim.back].filter(l => l && l.sub && l.sub.sube).map(l => l.sub.sube);
{
  D.setCityData('hallstatt');
  const ctx = ctxDe('hallstatt', '2027-03-03'), s = simulate([H.museo, H.torre, H.mirador], ctx);
  const [l0, l1, l2] = s.steps.map(x => x.leg), back = s.back;
  t(l0 && !l0.sub && !l0.arriba, 'Hallstatt: del alojamiento al museo es un tramo como cualquiera');
  t(l1 && l1.sub && l1.sub.id === 'hallstatt-salzbergbahn' && l1.mode === 'train' && l1.label === 'funicular Salzbergbahn', 'del museo a la Rudolfsturm se va en el funicular Salzbergbahn (antes: 10 minutos a pie «en llano»)', l1 && { mode: l1.mode, label: l1.label, min: l1.min });
  t(l1 && l1.acc && ['walk', 'transit', 'taxi'].includes(l1.acc.mode) && l1.acc.min > 0 && l1.min === l1.acc.min + 10 + 3 + l1.arribaMin && l1.arribaMin >= 1, 'el tramo suma: hasta la estación de abajo, 10 de espera, 3 de viaje y lo que se camina arriba', l1 && { min: l1.min, acc: l1.acc && l1.acc.min, arriba: l1.arribaMin });
  t(l2 && l2.arriba === true && l2.mode === 'walk' && !l2.sub, 'de la torre al mirador, arriba, se camina');
  t(back && back.sub && back.sub.sube === null && back.mode === 'train' && back.min >= 13, 'la vuelta al alojamiento baja por el funicular');
  t(igual(subidasDe(s), ['hallstatt-salzbergbahn']) && s.viajesDeMas === 0, 'el día sube una sola vez');
  // lo que se camina dentro de un tramo de subida cuenta en el «A pie» del día
  const dg = desgloseDia(s), aPie = [...s.steps.map(x => x.leg), s.back].filter(l => l && l.mode === 'walk').reduce((x, l) => x + l.km, 0);
  const enSubidas = [l1, back].reduce((x, l) => x + l.pieKm, 0);
  t(enSubidas > 0 && Math.abs(dg.traslados - (aPie + enSubidas)) < 1e-9 && Math.abs(s.walkKm - (aPie + enSubidas)) < 1e-9, 'lo que se camina hasta la estación y arriba se suma al «A pie» del día', { traslados: dg.traslados, aPie, enSubidas });
  // arriba no hay transporte: ni el máximo del día ni una elección guardada lo cambian
  const flojo = { fitness: 1, priority: 'comodidad' }, s2 = simulate([H.torre, H.yacimiento, H.mirador], { ...ctx, profile: flojo, prefs: Object.fromEntries(simulate([H.torre, H.yacimiento, H.mirador], ctx).steps.filter(x => x.leg && x.leg.arriba).map(x => [x.leg.key, 'transit'])) });
  t(s2.steps.slice(1).every(x => x.leg && x.leg.arriba && x.leg.mode === 'walk' && !x.leg.forced && !x.leg.capped), 'arriba se camina siempre: no hay transporte, taxi ni auto (ni por el máximo del día ni por una elección guardada)', s2.steps.map(x => x.leg && x.leg.mode));
  // dos subidas en el día se castigan: subir, bajar a ver algo y volver a subir no es «un solo viaje»
  const junto = simulate([H.museo, H.torre, H.mirador, H.iglesia], ctx), partido = simulate([H.torre, H.museo, H.mirador, H.iglesia], ctx);
  t(partido.viajesDeMas === 1 && junto.viajesDeMas === 0 && partido.cost > junto.cost + 200, 'subir dos veces el mismo día se castiga fuerte', { junto: junto.cost, partido: partido.cost });
  // sin alojamiento el día empieza en su primer lugar: si ese lugar está arriba, esa subida ya cuenta (bajar y volver a subir es un viaje de más)
  {
    const sinH = { ...ctx, hotel: null }, x = simulate([H.torre, H.museo, H.mirador], sinH), y = simulate([H.torre, H.mirador, H.museo], sinH);
    t(x.viajesDeMas === 1 && y.viajesDeMas === 0 && x.cost > y.cost + 200, 'sin alojamiento, un día que empieza arriba, baja y vuelve a subir cuenta un viaje de más', [x.viajesDeMas, y.viajesDeMas]);
    const dia = [H.mina, H.yacimiento, H.torre, H.mirador, H.museo, H.iglesia, H.evangelica], od = orderDay(dia, sinH), ar = od.map(id => !!SB.arribaDe(id));
    t(ar.slice(ar.indexOf(true), ar.lastIndexOf(true) + 1).every(Boolean) && simulate(od, sinH).viajesDeMas === 0, 'y orderDay, sin alojamiento, también deja lo de arriba seguido', od.map(id => D.BY_ID[id].name));
  }
  // Modo Viaje (revisión independiente del 29/12/2026): «desde donde estás» lleva de qué lugar se sale (startPos.de). Si ese lugar está
  // arriba, se sigue arriba: no se baja a la estación para volver a subir. Sin `de` (solo una posición) se toma como abajo, como siempre.
  {
    const M = D.BY_ID[H.mirador], c = { ...ctx, startPos: { lat: M.lat, lng: M.lng, de: H.mirador }, startMin: 660 };
    const s = simulate([H.torre, H.yacimiento], c);
    t(s.steps[0].leg && s.steps[0].leg.arriba === true && s.steps[0].leg.min <= 5 && !s.steps.some(x => x.leg && x.leg.sub) && s.viajesDeMas === 0, 'Modo Viaje: parado en el mirador, a la torre se camina (antes: 26 minutos bajando y volviendo a subir)', s.steps.map(x => x.leg && [x.leg.min, !!x.leg.sub, !!x.leg.arriba]));
    t(simulate([H.torre, H.museo, H.yacimiento], c).viajesDeMas === 1, '…y bajar al museo para volver a subir al yacimiento cuenta un viaje de más');
    const g = simulate([H.torre], { ...c, startPos: { lat: M.lat, lng: M.lng } });
    t(g.steps[0].leg && !!g.steps[0].leg.sub, 'sin saber de qué lugar se sale, una posición sola se toma como abajo');
    t(planDay([H.torre, H.yacimiento], c).length === 2 && simulate(planDay([H.museo, H.torre, H.yacimiento], c), c).viajesDeMas === 0, 'planDay, saliendo de arriba, deja primero lo de arriba y baja una sola vez', planDay([H.museo, H.torre, H.yacimiento], c).map(id => D.BY_ID[id].name));
    // la memoria de planDay distingue «salgo de arriba» de «salgo de abajo» aunque la posición sea la misma
    // (segunda revisión: la prueba anterior pasaba igual sin esa parte de la clave, porque los dos órdenes coincidían. Este caso tiene órdenes
    // distintos: saliendo de arriba conviene el yacimiento primero; desde la misma posición tomada como «abajo», la tumba)
    const abajo = { ...c, startPos: { lat: M.lat, lng: M.lng } }, ids3 = [H.yacimiento, H.tumba, H.museo];
    const dA = orderDay(ids3, c), dB = orderDay(ids3, abajo);
    t(!igual(dA, dB), 'control: con esos tres lugares el mejor orden cambia según se salga de arriba o de abajo', [dA, dB].map(o => o.map(id => D.BY_ID[id].name)));
    const oA = planDay(ids3, c), oB = planDay(ids3, abajo), oA2 = planDay(ids3, c);
    t(igual(oA, dA) && igual(oB, dB) && igual(oA2, dA), 'la memoria de planDay no mezcla «salgo de arriba» con «salgo de abajo» aunque la posición sea la misma', [oA, oB, oA2].map(o => o.map(id => D.BY_ID[id].name)));
    // 5 Fingers: saliendo del mirador mismo, hasta la parada son los 40 minutos que da el sitio oficial (no la línea recta)
    {
      const F = D.BY_ID[H.fingers], cf = { ...ctx, startPos: { lat: F.lat, lng: F.lng, de: H.fingers, aqui: true }, startMin: 660 };
      const lf = simulate([H.museo], cf).steps[0].leg, lgps = simulate([H.museo], { ...cf, startPos: { lat: F.lat, lng: F.lng, de: H.fingers } }).steps[0].leg;
      t(lf && lf.sub && lf.arribaMin === 40, 'Modo Viaje: saliendo del 5 Fingers mismo, hasta la parada son los 40 min del sitio oficial', lf && [lf.arribaMin, lf.min]);
      t(lgps && lgps.sub && lgps.arribaMin > 0, '…y desde una posición (GPS) se mide la distancia a la parada', lgps && lgps.arribaMin);
    }
    // ¿sigue arriba? Con GPS: si la posición está más cerca de la parada de arriba de la última visita que de la estación de abajo
    {
      // Regla: a 300 m o menos de la parada de arriba de la última visita, o de un lugar de esa parada cuyo punto esté del lado de arriba (más
      // cerca de la parada que de la estación de abajo). No sirve «más cerca de la parada que de la estación»: en Hallstatt el funicular es
      // tan empinado que el museo y las iglesias del pueblo quedan, en el mapa, más cerca de la parada de arriba que de la estación de abajo.
      const B = id => D.BY_ID[id], TT = B(H.torre), MU = B(H.museo), MI = B(H.mina), sb = SB.subidaPorId('hallstatt-salzbergbahn'), abj = { lat: sb.ab[0], lng: sb.ab[1] };
      const sigue = SB.sigueArriba || (() => null);
      t(sigue(H.torre, TT, B) === true && sigue(H.torre, abj, B) === false && sigue(H.torre, MU, B) === false && sigue(H.torre, B(H.iglesia), B) === false, 'sigueArriba: junto a la torre, sí; en la estación de abajo, en el museo o en la iglesia del pueblo, no');
      t(sigue(H.mina, TT, B) === true && sigue(H.mina, MI, B) === false, 'Salzwelten (su punto es la boletería de abajo): quien está junto a la torre sigue arriba; quien está en la boletería, no (segunda revisión)');
      t(sigue(H.museo, TT, B) === false && sigue(null, TT, B) === false && sigue(H.torre, null, B) === false, 'si la última visita no es de arriba (o no hay posición), no');
      D.setCityData('grindelwald');
      const cg = getCity('grindelwald').center;
      t(sigue(G.first, B(G.lago), B) === true && sigue(G.first, { lat: cg[1], lng: cg[0] }, B) === false, 'First: quien caminó hasta el Bachalpsee sigue arriba; quien está en el pueblo, no');
      D.setCityData('hallstatt');
    }
  }
  // Una caminata propia («caminar desde acá hasta…») entre dos lugares de arriba: se queda arriba (antes: tres viajes en funicular)
  {
    D.registerCustomWalk({ id: 'cw-arriba', from: H.mirador, to: H.torre });
    const s = simulate([H.mirador, 'cw-arriba', H.torre], ctx), legs = s.steps.map(x => x.leg);
    t(legs[0] && !!legs[0].sub && legs.slice(1).every(l => !l || !l.sub) && s.viajesDeMas === 0, 'una caminata propia entre dos lugares de arriba no baja ni vuelve a subir', legs.map(l => l && [l.min, !!l.sub, !!l.arriba, !!l.none]));
    t(igual(subidasDe(s), ['hallstatt-salzbergbahn']) && s.back && !!s.back.sub, '…el día sube una vez y la vuelta baja por el funicular');
    // una que sube a pie (de un lugar de abajo a uno de arriba): termina arriba, y lo que sigue arriba se camina
    D.registerCustomWalk({ id: 'cw-sube', from: H.museo, to: H.torre });
    const u = simulate([H.museo, 'cw-sube', H.mirador], ctx), lu = u.steps.map(x => x.leg);
    t(lu[2] && lu[2].arriba === true && !lu[2].sub && !lu.slice(0, 2).some(l => l && l.sub), 'una caminata propia que sube a pie termina arriba: lo que sigue arriba se camina', lu.map(l => l && [l.min, !!l.sub, !!l.arriba]));
    D.unregisterCustomWalk('cw-arriba'); D.unregisterCustomWalk('cw-sube');
  }
  // el orden del día: lo de arriba queda seguido, en un solo viaje
  const o = orderDay([H.torre, H.museo, H.mirador, H.iglesia, H.yacimiento, H.evangelica], ctx), so = simulate(o, ctx);
  const arr = o.map(id => !!SB.arribaDe(id)), primero = arr.indexOf(true), ultimo = arr.lastIndexOf(true);
  t(arr.slice(primero, ultimo + 1).every(Boolean) && so.viajesDeMas === 0 && subidasDe(so).length === 1, 'orderDay: los lugares de arriba van seguidos y se sube una sola vez', o);
  // con el paseo del pueblo: el paseo va primero y lo de arriba no se mezcla en el paseo
  const dia = [H.paseo, H.torre, H.mirador, H.iglesia, H.museo], bl = makeBlocks(dia, ctx), delPaseo = bl.find(b => b.some(id => (D.BY_ID[id].parent || id) === H.paseo));
  t(delPaseo && ![...delPaseo, ...(delPaseo.alt || [])].some(id => SB.arribaDe(id)), 'la torre y el mirador (arriba) no se visitan «en el camino» del paseo del lago, que va por abajo', delPaseo);
  const op = orderDay(dia, ctx), sp = simulate(op, ctx);
  t((D.BY_ID[op[0]].parent || op[0]) === H.paseo || !SB.arribaDe(op[0]), 'en Hallstatt la subida va después del pueblo: el día no arranca por arriba', op);
  t(sp.viajesDeMas === 0, 'y con el paseo también se sube una sola vez', op);
  // pegados: un lugar de abajo y uno de arriba a pocos metros en el mapa no son «pegados»
  const pg = pegadosOf([H.mina, H.torre, H.mirador, H.museo]);
  t(pg.pairs.every(([a, b]) => SB.mismoNivel(D.BY_ID[a], D.BY_ID[b])), 'pegados: solo entre lugares del mismo nivel', pg.pairs);
  // cierre por fecha: el funicular no funciona → el lugar de arriba queda marcado como cerrado ese día
  const cerrado = simulate([H.museo, H.torre], ctxDe('hallstatt', '2027-01-15')), abierto = simulate([H.museo, H.torre], ctxDe('hallstatt', '2027-02-10'));
  t(cerrado.steps[1].closedDay === true && /enero/.test(cerrado.steps[1].sinSubida || '') && !cerrado.steps[0].closedDay && !cerrado.steps[0].sinSubida, 'con el funicular cerrado (15/1/2027) la torre figura cerrada ese día, con el motivo', cerrado.steps[1].sinSubida);
  t(!abierto.steps[1].closedDay && !abierto.steps[1].sinSubida && cerrado.cost > abierto.cost + 400, 'y el 10/2/2027, no');
  t(planDay([H.museo, H.torre], ctxDe('hallstatt', '2027-01-15')).length === 2, 'planDay arma igual un día con la subida cerrada (lo avisa quien lo muestra)');
}
{
  // Zermatt: dos subidas el mismo día; de Rotenboden al Gornergrat se sigue en el tren
  D.setCityData('zermatt');
  const ctx = ctxDe('zermatt', '2027-03-03'), o = orderDay([Z.museo, Z.gornergrat, Z.riffelsee, Z.golden, Z.sunnegga, Z.capilla], ctx), s = simulate(o, ctx);
  const sb = subidasDe(s).slice().sort();
  t(igual(sb, ['zermatt-gornergrat', 'zermatt-sunnegga-rothorn']) && s.viajesDeMas === 0, 'Zermatt: con lugares de dos subidas se sube una vez por cada una', { o, sb });
  const iR = o.indexOf(Z.riffelsee), iG = o.indexOf(Z.gornergrat), iO = o.indexOf(Z.golden), mn = Math.min(iR, iG, iO), mx = Math.max(iR, iG, iO);
  t(mx - mn === 2, 'los tres lugares del tren del Gornergrat van seguidos', o);
  const leg = simulate([Z.riffelsee, Z.gornergrat], ctx).steps[1].leg;
  t(leg.sub && leg.sub.sube === null && leg.mode === 'train' && leg.acc === null && leg.min >= 10 + 7, 'del Riffelsee al Gornergrat: otra vez el tren, sin bajar', leg && leg.min);
  t(simulate([Z.gornergrat, Z.golden], ctx).steps[1].leg.arriba === true, 'del Gornergrat al Golden Spot se camina');
  // un día con hora fija abajo en el medio no deja de armarse
  const fijo = orderDay([Z.gornergrat, Z.golden, Z.museo], { ...ctx, fixed: { [Z.museo]: 14 * 60 } });
  t(fijo.length === 3, 'un día con una hora fija abajo se arma igual');
}
{
  // Grindelwald: el paseo de arriba y su lago
  D.setCityData('grindelwald');
  const ctx = ctxDe('grindelwald', '2027-06-09'), o = orderDay([G.first, G.paseo, G.lago, G.museo], ctx), s = simulate(o, ctx);
  t(subidasDe(s).length === 1 && s.viajesDeMas === 0, 'Grindelwald: First, el paseo al Bachalpsee y el lago se hacen en una sola subida', o);
  const bl = makeBlocks([G.first, G.paseo, G.lago, G.museo], ctx), delPaseo = bl.find(b => b.some(id => (D.BY_ID[id].parent || id) === G.paseo));
  t(delPaseo && delPaseo.includes(G.lago) && !delPaseo.includes(G.museo), 'el Bachalpsee (arriba, al final del paseo) sí se visita en el camino del paseo', delPaseo);
  const solo = simulate([G.paseo], ctx);
  t(solo.steps[0].leg.sub && solo.back.sub && solo.back.sub.arribaKm > 2.5, 'el paseo empieza arriba (se sube en la telecabina) y al terminar hay que volver a First para bajar', solo.back && solo.back.sub && solo.back.sub.arribaKm);
}
{
  // una ciudad sin subidas: nada de esto aparece
  D.setCityData('salzburgo');
  const ids = D.cityItems('salzburgo').filter(i => i.cat !== 'paseo' && i.cat !== 'excursion').slice(0, 6).map(i => i.id), ctx = ctxDe('salzburgo', '2027-03-03'), s = simulate(orderDay(ids, ctx), ctx);
  t([...s.steps.map(x => x.leg), s.back].every(l => !l || (!l.sub && !l.arriba)) && s.viajesDeMas === 0 && s.steps.every(x => !x.sinSubida), 'en una ciudad sin subidas ningún tramo ni ninguna visita lleva marcas de subida');
}

// ---------------------------------------------------------------- 4. el armado (contra el reloj: se comprueba la regla, no el itinerario)
const fecha = (i, base = Date.UTC(2027, 2, 1)) => new Date(base + i * 864e5).toISOString().slice(0, 10);   // el 1/3/2027 es lunes
const PER = { monumento: 3, museo: 2, parque: 2, tienda: 0, excursion: 0, paseo: 0 };
const arma = (city, days, { perDay, desde = 2, base, maxMs = 900, ...resto } = {}) => {
  D.setCityData(city);
  const c = getCity(city), dates = [...Array(days).keys()].map(i => fecha(desde + i, base));
  const r = autoPlan({ slots: [], start: dates[0], dates, days, perDay: { ...PER, ...(perDay || {}) }, pace: 'normal', hotel: { lat: c.center[1], lng: c.center[0] }, maxMs, slack: true,
    center: { lat: c.center[1], lng: c.center[0] }, must: SB.falta ? [] : SB.obligatoriasDe(city), ...resto });
  return { r, dates, dias: dates.map((_, d) => r.assign.filter(a => a.day === d).map(a => a.id)), ids: r.assign.map(a => a.id) };
};
if (!SB.falta) {
  // Segunda revisión: con un lugar de arriba ya fijo en el día (una entrada, o un día que se completa) su viaje ya está contado en el día. Al
  // elegir los principales, lo demás de esa subida no lo paga otra vez: el día no queda con menos lugares que sin el lugar fijo.
  {
    // como lo pide la pantalla: el lugar fijo va en `keep` y en `exclude`. Se compara con el mismo día cuando ese lugar es un imprescindible
    // que pone el armado (ahí su viaje se cuenta una sola vez desde siempre)
    const total = (id, fijo) => new Set([...arma('hallstatt', 1, { pace: 'tranquilo', maxMs: 1200, ...(fijo ? { slots: [{ from: 570, keep: [id] }], exclude: [id], must: [] } : { must: [id] }) }).ids, id]).size;
    const r = [H.mirador, H.torre].map(id => [total(id, false), total(id, true)]);
    t(r.every(([libre, fijo]) => fijo >= libre), 'con un lugar de arriba ya fijo en el día, el armado no deja menos lugares que si lo pone él (su viaje no se cuenta dos veces)', r);
  }
  const partidos = [], sinPrincipal = [], conFuera = [], dosViajes = [];
  for (const [city, days] of [['hallstatt', 1], ['hallstatt', 2], ['zermatt', 2], ['zermatt', 3], ['grindelwald', 2], ['lauterbrunnen', 2], ['bergen', 3], ['innsbruck', 3]]) {
    const p = arma(city, days);
    for (const id of SB.obligatoriasDe(city)) if (!p.ids.includes(id)) sinPrincipal.push([city, days, id]);
    const diaDe = {};
    for (const a of p.r.assign) { const g = SB.grupoDe(a.id); if (!g) continue; if (diaDe[g] != null && diaDe[g] !== a.day) partidos.push([city, days, g]); diaDe[g] = a.day; }
    for (const id of p.ids) if (SB.esFueraDelArmado(id)) conFuera.push([city, days, D.BY_ID[id].name]);
    p.dias.forEach((ids, d) => { if (!ids.length) return; const ctx = ctxDe(city, p.dates[d]), s = simulate(planDay(ids, ctx), ctx); if (s.viajesDeMas) dosViajes.push([city, days, d]); });
  }
  t(!sinPrincipal.length, 'el lugar principal de la subida obligatoria entra siempre (Hallstatt, Zermatt, Grindelwald, Lauterbrunnen)', sinPrincipal);
  t(!partidos.length, 'los lugares de una misma subida quedan el mismo día', partidos);
  t(!conFuera.length, 'el armado no elige cumbres, glaciares ni casos dudosos', conFuera);
  t(!dosViajes.length, 'ningún día armado sube dos veces por la misma subida', dosViajes);
  // un imprescindible marcado por la persona sí entra aunque esté «fuera del armado»
  const conEiger = arma('grindelwald', 2, { must: [G.first, G.eiger] });
  t(conEiger.ids.includes(G.eiger), 'el Eiger entra si la persona lo marca como imprescindible');
  // lo que queda lejos de su parada (más que el máximo a pie por tramo) no se elige solo
  const gw = arma('grindelwald', 2, { profile: { fitness: 2 } });
  t(!gw.ids.includes(G.lago), 'el Bachalpsee (3 km a pie desde First) no se elige solo: queda en el mapa para sumarlo a mano', gw.ids);
  // cierres por fecha: en mayo de 2027 el funicular de Sunnegga está cerrado → nada de esa subida; el Gornergrat sí
  const mayo = arma('zermatt', 2, { base: Date.UTC(2027, 4, 10), desde: 0 });
  t(!mayo.ids.some(id => SB.grupoDe(id) === 'zermatt-sunnegga-rothorn') && mayo.ids.includes(Z.gornergrat), 'con el funicular de Sunnegga cerrado (mayo de 2027) el armado no pone nada de esa subida', mayo.ids.filter(id => SB.grupoDe(id)));
  // la subida obligatoria cerrada todas las fechas: no entra y se avisa (como cualquier imprescindible cerrado)
  const nov = arma('zermatt', 2, { base: Date.UTC(2027, 10, 8), desde: 0 });
  t(!nov.ids.includes(Z.gornergrat) && nov.r.notes.some(n => /Gornergrat/.test(n)), 'si el tren del Gornergrat no funciona en las fechas del viaje, no entra y se avisa', nov.r.notes);
  // el máximo por día y «el mismo día»: con 1 parque por día (sin margen), del Gornergrat no pueden entrar dos parques. El cupo del viaje no
  // se pierde en el segundo (que no tiene dónde ir): lo toma el parque de otra subida. Así lo mide tests/unit/catalogo.test.mjs (3 días, mínimo 6).
  {
    D.setCityData('zermatt');
    const c = getCity('zermatt'), dates = [0, 1, 2].map(i => fecha(i)), cz = { lat: c.center[1], lng: c.center[0] };
    const r = autoPlan({ slots: [], start: dates[0], dates, days: 3, perDay: { monumento: 3, museo: 2, parque: 1, tienda: 0, excursion: 0 }, pace: 'normal', hotel: null, maxMs: 800, center: cz });
    const parques = r.assign.filter(a => D.BY_ID[a.id].cat === 'parque'), grupos = new Set(parques.map(a => SB.grupoDe(a.id)));
    t(parques.length === 3 && grupos.size === 3 && r.assign.length >= 6, 'Zermatt, 3 días y 1 parque por día: entran 3 parques, uno por subida (no se pierde un cupo en un lugar que no tiene dónde ir)', r.assign.map(a => [a.day, D.BY_ID[a.id].name]));
    const porDia = [0, 1, 2].map(d => parques.filter(a => a.day === d).length);
    t(porDia.every(n => n <= 1), 'y ningún día pasa su máximo de parques', porDia);
  }
  // El viaje de cada subida ocupa tiempo del día, entre el lugar del grupo que entre (revisión independiente del 29/12/2026: antes se le cargaba
  // solo al lugar principal, y si entraba otro del grupo el viaje contaba 0) y con el de la parada más alta de las que se visitan. Se mide como
  // lo cuenta el armado: visitas + 15 minutos por lugar + el viaje de cada subida del día. Con ritmo tranquilo (330 minutos), un día con algo
  // más que los imprescindibles no pasa de 330; uno con imprescindibles, de 330 × 1,4.
  {
    const cuenta = ids => { const m = {}; let tt = 0; for (const id of ids) { const it = D.BY_ID[id]; tt += it.visit + 15; const g = SB.grupoDe(id); if (g) m[g] = Math.max(m[g] || 0, SB.extraDe(it)); } return tt + Object.values(m).reduce((x, y) => x + y, 0); };
    const pasados = [];
    for (const caso of [{ must: [Z.rothorn], exclude: [Z.gornergrat] }, { must: [Z.stellisee], exclude: [Z.gornergrat, Z.sunnegga] }, { must: [], exclude: [Z.gornergrat, Z.sunnegga] }, { must: [Z.gornergrat] }]) {
      for (let k = 0; k < 2; k++) {
        const p = arma('zermatt', 1, { pace: 'tranquilo', profile: { fitness: 6 }, ...caso }), c = cuenta(p.ids), soloMust = p.ids.every(id => caso.must.includes(id));
        if (c > 330 * 1.4 + 1 || (!caso.must.length && c > 330 + 1) || (!soloMust && caso.must.length && c > 330 * 1.4 + 1)) pasados.push([JSON.stringify(caso), c, p.ids.map(id => D.BY_ID[id].name)]);
      }
    }
    t(!pasados.length, 'Zermatt, ritmo tranquilo: el día cuenta el viaje de cada subida que tiene, entre el lugar del grupo que entre', pasados);
    t(SB.extraDe(D.BY_ID[Z.rothorn]) > SB.extraDe(D.BY_ID[Z.sunnegga]) + 30, '(control) llegar al Rothorn lleva bastante más que llegar a Sunnegga: la cuenta usa el de la parada más alta', [SB.extraDe(D.BY_ID[Z.rothorn]), SB.extraDe(D.BY_ID[Z.sunnegga])]);
  }
  // Un paseo de arriba se mide por su punta más lejana a la parada (hay que volver a pie): el de First al Bachalpsee termina a más de 3 km
  {
    D.setCityData('grindelwald');
    const km = SB.kmDesdeParada(D.BY_ID[G.paseo]);
    t(km > 3 && Math.abs(km - SB.kmDesdeParada(D.BY_ID[G.lago])) < 0.6, 'el paseo First–Bachalpsee queda tan lejos de su parada como el lago donde termina', [km, SB.kmDesdeParada(D.BY_ID[G.lago])]);
    t(SB.extraDe(D.BY_ID[G.paseo]) >= 2 * (10 + 25) + 40, 'y su viaje cuenta la vuelta a pie desde el lago', SB.extraDe(D.BY_ID[G.paseo]));
    const flojo = arma('grindelwald', 2, { profile: { fitness: 2 }, perDay: { paseo: 1 } });
    t(!flojo.ids.includes(G.paseo), 'con un máximo a pie por tramo bajo y «Paseos a pie» prendido, ese paseo no se elige solo', flojo.ids.map(id => D.BY_ID[id].name));
  }
  // una ciudad sin subidas: el armado sigue devolviendo lo de siempre (misma forma, sin marcas)
  const sz = arma('salzburgo', 2);
  t(sz.ids.length >= 6 && sz.ids.every(id => !SB.grupoDe(id)), 'en una ciudad sin subidas el armado no cambia de forma');
}

// ---------------------------------------------------------------- 5. lo que se muestra (textos: exactos)
{
  const V = await import('../../src/lib/subidasvista.js').catch(e => ({ falta: e.message }));
  t(!V.falta, 'existe src/lib/subidasvista.js', V.falta);
  if (!V.falta && !SB.falta) {
    D.setCityData('hallstatt');
    const ctx = ctxDe('hallstatt', '2027-03-03'), s = simulate([H.museo, H.torre, H.mirador], ctx), sube = s.steps[1].leg, baja = s.back;
    const p1 = V.partesDeSubida(sube), p2 = V.partesDeSubida(baja);
    t(new RegExp(`^${sube.acc.min} min (a pie|en .+) hasta la estación, ~10 de espera, 3 de viaje y ${sube.arribaMin} a pie arriba$`).test(p1), 'las partes de un tramo de subida: hasta la estación, la espera (estimada), el viaje y lo que se camina arriba', p1);
    t(/^\d+ min a pie arriba, ~10 de espera, 3 de viaje y \d+ (a pie|en .+) desde la estación$/.test(p2), 'al bajar, en el orden en que pasa: arriba, la espera, el viaje y de la estación a donde se va', p2);
    t(igual(V.subidasDelDia(s).map(({ id, k }) => ({ id, k })), [{ id: 'hallstatt-salzbergbahn', k: 0 }]) && igual(V.subidasDelDia(simulate([H.museo, H.iglesia], ctx)), []), 'subidasDelDia: las subidas que usa el día');
    const av = V.avisoSubida({ id: 'hallstatt-salzbergbahn', k: 0 }, '2027-03-03');
    t(av === 'Funicular Salzbergbahn: se paga aparte. € 29 ida y vuelta por adulto (2026 y 2027), según salzwelten.at (leído el 29 de diciembre de 2026). Confirmá ahí el horario y la última bajada.', 'el aviso del día: se paga aparte, el precio con su sitio y su fecha, y confirmar el horario', av);
    const sinPrecio = V.avisoSubida({ id: 'lauterbrunnen-murren', k: 1 }, '2027-06-09');
    t(/^Teleférico y tren a Mürren, y teleférico a Birg: se paga aparte\. No tenemos el precio confirmado: confirmalo en \S+, junto con el horario y la última bajada\. El tiempo de viaje es estimado\.$/.test(sinPrecio), 'sin precio confirmado: «se paga aparte» y «confirmalo», sin inventar un número', sinPrecio);
    t(/No tenemos sus cierres para esa fecha: confirmá que funcione ese día\.$/.test(V.avisoSubida({ id: 'hallstatt-salzbergbahn', k: 0 }, '2028-03-03')) && !/cierres/.test(av), 'pasada la fecha hasta la que se leyeron los cierres, se avisa');
    t(/No tenemos sus cierres/.test(V.avisoSubida({ id: 'lauterbrunnen-wengen', k: 0 }, '2027-06-09')) && !/No tenemos sus cierres/.test(V.avisoSubida({ id: 'bergen-floibanen', k: 0 }, '2029-06-09')), 'sin fechas de cierre publicadas se avisa siempre; en el funicular que funciona todo el año, no');
    D.setCityData('zermatt');
    const z = simulate([Z.sunnegga, Z.stellisee, Z.gornergrat], ctxDe('zermatt', '2027-03-03'));
    t(igual(V.subidasDelDia(z).map(({ id, k }) => ({ id, k })).sort((a, b) => a.id.localeCompare(b.id)), [{ id: 'zermatt-gornergrat', k: 1 }, { id: 'zermatt-sunnegga-rothorn', k: 1 }]), 'con dos subidas, cada una con la parada más alta a la que se llega');
    t(V.avisoSubida({ id: 'zermatt-sunnegga-rothorn', k: 1 }, '2027-03-03').includes('CHF 51') && V.avisoSubida({ id: 'zermatt-sunnegga-rothorn', k: 0 }, '2027-03-03').includes('CHF 26'), 'el precio del aviso es el de la parada más alta del día');
    // el cierre
    const tc = V.textoCierre(D.BY_ID[Z.sunnegga], '2027-05-01');
    t(tc === 'No se puede subir ese día: funicular de Sunnegga cerrado por mantenimiento del 12 de abril al 2 de julio de 2027. Dato de matterhornparadise.ch.' && V.textoCierre(D.BY_ID[Z.sunnegga], '2027-03-03') === null && V.textoCierre(D.BY_ID[Z.museo], '2027-05-01') === null, 'el aviso de una visita cuya subida no funciona ese día (sin repetir el nombre de la subida)', tc);
    {
      // ningún aviso de cierre repite el nombre de la subida («(funicular X): funicular X cerrado…»), en ninguna ciudad
      const dobles = [];
      for (const c of ['hallstatt', 'innsbruck', 'zermatt', 'grindelwald', 'lauterbrunnen', 'bergen']) for (const sb of SB.subidasDe(c)) for (const [id] of Object.entries(sb.l)) {
        for (const ci of [...(sb.cierres || []), ...sb.p.flatMap(x => x.cierres || [])]) { const txt = V.textoCierre(id, ci[0]) || ''; const m = /\(([^)]+)\): (.*)$/.exec(txt); if (m && m[2].toLowerCase().startsWith(m[1].toLowerCase())) dobles.push(txt); }
      }
      t(!dobles.length, 'ningún aviso de cierre repite el nombre de la subida', dobles.slice(0, 3));
    }
    // las horas del plan en el aviso del día (la app no conoce el horario de la subida: se le dice a la persona qué horas confirmar).
    // Segunda revisión: la hora de la bajada era la del fin de la última visita; faltaban la caminata a la parada, la espera y las pausas.
    // Ahora son las horas de TOMAR la subida y de TOMAR la bajada, que es lo que se compara con un horario.
    {
      const hh = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');
      const horas = (ids, cx) => { const sm = simulate(ids, cx), up = sm.steps.filter(x => SB.arribaDe(x.it)), iN = sm.steps.indexOf(up[up.length - 1]);
        const lS = up[0].leg, lB = iN + 1 < sm.steps.length ? sm.steps[iN + 1].leg : sm.back, fin = iN + 1 < sm.steps.length ? sm.steps[iN + 1].arrive : sm.end;
        return { sm, up, lS, lB, fin, sd: V.subidasDelDia(sm) }; };
      D.setCityData('hallstatt');
      const cx = ctxDe('hallstatt', '2027-03-03'), h1 = horas([H.museo, H.torre, H.mirador], cx), sd = h1.sd[0];
      t(sd && sd.sube === h1.up[0].arrive - h1.lS.arribaMin - h1.lS.sub.viajeMin, 'la hora de la subida es la de tomar el funicular: la llegada a la primera visita de arriba, menos lo que se camina arriba y el viaje', sd);
      const ultima = h1.up[h1.up.length - 1];
      t(sd && sd.baja === h1.fin - h1.lB.acc.min - h1.lB.sub.viajeMin && sd.baja >= ultima.end + h1.lB.arribaMin + 10 - 1e-6, 'la hora de la bajada es la de tomar el funicular de vuelta: después de la última visita, de caminar hasta la parada y de la espera', sd && [sd.baja, ultima.end, h1.lB.arribaMin]);
      const txt = V.avisoSubida(sd, '2027-03-03');
      t(txt.endsWith(`Según este plan tomás la subida cerca de las ${hh(sd.sube)} y la bajada cerca de las ${hh(sd.baja)}: confirmá que funcione a esas horas.`), 'el aviso del día dice a qué hora se toma la subida y a qué hora la bajada según el plan, para confirmarlo', txt);
      t(!/Según este plan/.test(V.avisoSubida({ id: 'hallstatt-salzbergbahn', k: 0 }, '2027-03-03')), '…y sin esas horas no las inventa');
      // con una pausa después de la última visita de arriba, la bajada se toma esa pausa más tarde
      // (una pausa vale después de un lugar que no es el último del día: acá, arriba primero y el museo al final)
      const orden = [H.torre, H.mirador, H.museo], sinP = horas(orden, cx).sd[0], conP = horas(orden, { ...cx, pause: { [H.mirador]: 60 } }).sd[0];
      t(sinP && conP && conP.baja === sinP.baja + 60 && conP.sube === sinP.sube, 'una pausa después de la última visita de arriba atrasa la hora de la bajada (y no la de la subida)', [sinP, conP]);
      // un día sin alojamiento que empieza arriba: no hay hora de subida; si además termina arriba, tampoco de bajada (y el aviso no dice horas)
      const sinH = { ...cx, hotel: null }, soloArriba = V.subidasDelDia(simulate([H.torre, H.mirador], sinH))[0], bajaSola = V.subidasDelDia(simulate([H.torre, H.museo], sinH))[0];
      t(soloArriba && soloArriba.sube == null && soloArriba.baja == null && !/Según este plan/.test(V.avisoSubida(soloArriba, '2027-03-03')), 'sin tramos por la subida (día sin alojamiento, todo arriba) no hay horas');
      t(bajaSola && bajaSola.sube == null && Number.isFinite(bajaSola.baja) && V.avisoSubida(bajaSola, '2027-03-03').endsWith(`Según este plan tomás la bajada cerca de las ${hh(bajaSola.baja)}: confirmá que funcione a esa hora.`), 'si solo se baja, el aviso dice solo la hora de la bajada', bajaSola && V.avisoSubida(bajaSola, '2027-03-03'));
      // First + Bachalpsee: desde el lago hay casi una hora a pie hasta la telecabina (el aviso anterior decía una hora antes de tiempo)
      D.setCityData('grindelwald');
      const hg = horas([G.first, 'wd-osmr2192945'], ctxDe('grindelwald', '2027-06-09')), ug = hg.up[hg.up.length - 1];
      t(hg.sd[0] && hg.sd[0].baja - ug.end >= 30, 'First y Bachalpsee: la bajada se toma bastante después de terminar la última visita (hay que volver caminando a la telecabina)', hg.sd[0] && [hg.sd[0].baja, ug.end]);
      // dos subidas el mismo día (Gornergrat y Sunnegga): cada una con sus horas, y la bajada de la primera antes que la subida de la segunda
      D.setCityData('zermatt');
      const sz = simulate([Z.gornergrat, Z.sunnegga], ctxDe('zermatt', '2027-03-03')), dz = Object.fromEntries(V.subidasDelDia(sz).map(x => [x.id, x]));
      const g = dz['zermatt-gornergrat'], su = dz['zermatt-sunnegga-rothorn'], pg = sz.steps.find(x => (x.it.parent || x.id) === Z.gornergrat), ps = sz.steps.find(x => (x.it.parent || x.id) === Z.sunnegga);
      t(g && su && [g.sube, g.baja, su.sube, su.baja].every(Number.isFinite) && g.sube < pg.arrive && g.baja >= pg.end + 10 - 1e-6 && g.baja < su.sube && su.sube < ps.arrive && su.baja >= ps.end + 10 - 1e-6,
        'con dos subidas en el día, cada una tiene su hora de subida y de bajada, en orden', [g, su, pg && [pg.arrive, pg.end], ps && [ps.arrive, ps.end]]);
    }
    // «próxima parada» del Modo Viaje: de un nivel a otro no se llega caminando en línea recta; se dice por dónde
    {
      D.setCityData('hallstatt');
      const B = id => D.BY_ID[id];
      t(V.notaDeTramo && V.notaDeTramo(B(H.museo), B(H.torre)) === 'Se sube en funicular Salzbergbahn.' && V.notaDeTramo(B(H.torre), B(H.museo)) === 'Se baja en funicular Salzbergbahn.' && V.notaDeTramo(null, B(H.torre)) === 'Se sube en funicular Salzbergbahn.',
        'de abajo a arriba o de arriba a abajo se dice por dónde (segunda revisión: «próxima parada» decía minutos a pie en línea recta)', V.notaDeTramo && [V.notaDeTramo(B(H.museo), B(H.torre)), V.notaDeTramo(B(H.torre), B(H.museo))]);
      t(V.notaDeTramo && V.notaDeTramo(B(H.torre), B(H.mirador)) === '' && V.notaDeTramo(B(H.museo), B(H.iglesia)) === '' && V.notaDeTramo(null, B(H.museo)) === '', 'entre dos lugares del mismo nivel no dice nada');
    }
    // Tercera revisión (29/12/2026)
    {
      // la hora del aviso se redondea entera: 779,7 minutos son las 13:00, no las «12:00» (los minutos salen con decimales cuando en un mismo
      // tramo se baja de una subida y se toma otra, porque lo caminado arriba se reparte por km)
      const tx = V.avisoSubida({ id: 'hallstatt-salzbergbahn', k: 0, sube: 645.6, baja: 779.7 }, '2027-03-03');
      t(tx.includes('tomás la subida cerca de las 10:46 y la bajada cerca de las 13:00:'), 'la hora del aviso se redondea entera (779,7 min = 13:00, no 12:00)', tx.slice(-120));
      t(V.avisoSubida({ id: 'hallstatt-salzbergbahn', k: 0, sube: 599.5, baja: 659.4 }, '2027-03-03').includes('la subida cerca de las 10:00 y la bajada cerca de las 10:59:'), '…también al borde de la hora (599,5 = 10:00; 659,4 = 10:59)');
      // de una subida a otra: de la primera se baja y a la segunda se sube
      D.setCityData('zermatt');
      const B = id => D.BY_ID[id], como = id => { const n = SB.arribaDe(id); return SB.comoSeDice(n.s, n.k); };
      const dos = V.notaDeTramo(B(Z.gornergrat), B(Z.sunnegga));
      t(dos === `Se baja en ${como(Z.gornergrat)} y se sube en ${como(Z.sunnegga)}.`, 'de una subida a otra: «Se baja en… y se sube en…» (antes decía que se subía en las dos)', dos);
      t(/^Se va en /.test(V.notaDeTramo(B(Z.sunnegga), B(Z.stellisee))), 'de una parada a otra de la misma subida: «Se va en…»', V.notaDeTramo(B(Z.sunnegga), B(Z.stellisee)));
      // «próxima parada» con la posición: quien ya bajó no «baja» otra vez, y a quien ya bajó se le dice que hay que subir
      D.setCityData('hallstatt');
      const np = V.notaDeProxima || (() => null), SUBE = 'Se sube en funicular Salzbergbahn.', BAJA = 'Se baja en funicular Salzbergbahn.';
      t(np(B(H.torre), B(H.iglesia), null, B) === BAJA && np(B(H.torre), B(H.mirador), null, B) === '' && np(null, B(H.torre), null, B) === SUBE && np(B(H.museo), B(H.torre), null, B) === SUBE,
        'próxima parada, sin GPS: se sale de la última visita hecha', [np(B(H.torre), B(H.iglesia), null, B), np(B(H.torre), B(H.mirador), null, B), np(null, B(H.torre), null, B)]);
      t(np(B(H.torre), B(H.iglesia), B(H.torre), B) === BAJA && np(B(H.torre), B(H.mirador), B(H.torre), B) === '', '…con GPS junto a la torre: sigue arriba');
      t(np(B(H.torre), B(H.iglesia), B(H.museo), B) === '' && np(B(H.torre), B(H.mirador), B(H.museo), B) === SUBE,
        '…con GPS en el museo del pueblo (ya bajó): no dice «se baja» y sí que hay que subir de nuevo', [np(B(H.torre), B(H.iglesia), B(H.museo), B), np(B(H.torre), B(H.mirador), B(H.museo), B)]);
      // una caminata propia cuenta por donde termina (igual que el recálculo del día)
      D.registerCustomWalk({ id: 'cw-baja', from: H.torre, to: H.museo });
      const cw = D.BY_ID['cw-baja'];
      t(!!cw && np(cw, B(H.iglesia), null, B) === '' && np(cw, B(H.mirador), null, B) === SUBE, 'después de una caminata propia que termina abajo, no se «baja» otra vez', cw && [np(cw, B(H.iglesia), null, B), np(cw, B(H.mirador), null, B)]);
      D.unregisterCustomWalk('cw-baja');
      // separaSubida (repaso de horarios): otro lugar de la misma subida en otro día DEL VIAJE; uno que quedó fuera del viaje (día 9999) no cuenta
      const st = await import('../../src/lib/state.js'), trip = await import('../../src/lib/trip.js'), fit = await import('../../src/lib/dayfit.js');
      const antes = JSON.stringify(st.S);
      for (const k of Object.keys(st.S)) delete st.S[k];
      Object.assign(st.S, { ...st.freshState(), onboarded: true, trip: { city: 'hallstatt', days: 0, start: '2027-03-01', legs: [{ id: 'LP', city: 'hallstatt', start: '2027-03-01', end: '2027-03-02', hotel: null }] } });
      trip.syncTrip();
      st.S.assign = [{ uid: 'a1', id: H.torre, day: 1 }];
      t(fit.separaSubida(H.mirador, 0) === true && fit.separaSubida(H.mirador, 1) === false && fit.separaSubida(H.museo, 0) === false, 'separaSubida: sí, si otro lugar de la misma subida está en otro día del viaje', [fit.separaSubida(H.mirador, 0), fit.separaSubida(H.mirador, 1)]);
      st.S.assign = [{ uid: 'a1', id: H.torre, day: trip.OUT_DAY }];
      t(fit.separaSubida(H.mirador, 0) === false, 'separaSubida: un lugar que quedó fuera del viaje (día 9999) no cuenta', fit.separaSubida(H.mirador, 0));
      for (const k of Object.keys(st.S)) delete st.S[k];
      Object.assign(st.S, JSON.parse(antes));
    }
    // la ficha de un lugar
    const f1 = V.notaDeLugar(D.BY_ID[Z.gornergrat]), f2 = V.notaDeLugar(D.BY_ID[Z.glaciar]), f3 = V.notaDeLugar(D.BY_ID[Z.museo]);
    t(/^Se llega en tren de cremallera Gornergrat Bahn: 33 min de viaje desde Zermatt GGB\. Se paga aparte: CHF 102 /.test(f1) && /según gornergrat\.ch \(leído el 29 de diciembre de 2026\)\.$/.test(f1), 'la ficha de un lugar de arriba dice cómo se llega, cuánto tarda y que se paga aparte', f1);
    t(f2 === 'El armado automático no lo incluye: es alta montaña o no pudimos confirmar cómo se llega. Sigue en el mapa y lo podés sumar a mano.' && f3 === null, 'la ficha de una cumbre o un glaciar dice que el armado no lo elige; la de un lugar común no dice nada', f2);
    D.setCityData('hallstatt');
    t(/~16 min de viaje \(estimado\)/.test(V.notaDeLugar(D.BY_ID[H.fingers])) && /y 40 min a pie desde la parada/.test(V.notaDeLugar(D.BY_ID[H.fingers])), 'los minutos estimados se dicen estimados; lo que hay que caminar arriba, también', V.notaDeLugar(D.BY_ID[H.fingers]));
    // el asistente
    t(V.notaDelAsistente(['hallstatt', 'paris', 'zermatt'], new Set()) === 'En Hallstatt y Zermatt la subida principal va siempre (funicular Salzbergbahn; tren de cremallera Gornergrat Bahn). Se paga aparte. Después la podés sacar como cualquier visita.'
      && V.notaDelAsistente(['paris', 'bergen'], new Set()) === '' && V.notaDelAsistente(['hallstatt'], new Set([H.mirador])) === '', 'el aviso del asistente nombra las ciudades con subida obligatoria (no las que la persona excluyó)', V.notaDelAsistente(['hallstatt', 'paris', 'zermatt'], new Set()));
    // si la subida obligatoria no funciona en ninguna de las fechas que se arman, el asistente no dice «va siempre»
    const na = V.notaDelAsistente(['hallstatt', 'zermatt'], new Set(), { hallstatt: ['2027-06-09'], zermatt: ['2027-11-08', '2027-11-09'] });
    t(na === 'En Hallstatt la subida principal va siempre (funicular Salzbergbahn). Se paga aparte. Después la podés sacar como cualquier visita. En Zermatt la subida principal (tren de cremallera Gornergrat Bahn) no funciona en las fechas elegidas: no va a entrar al armado.', 'el aviso del asistente dice si la subida obligatoria no funciona en las fechas elegidas', na);
    t(/va siempre \(tren de cremallera/.test(V.notaDelAsistente(['zermatt'], new Set(), { zermatt: ['2027-11-08', '2027-06-09'] })), '…y si funciona algún día, va');
    // «Solo visitas gratuitas»: la subida obligatoria va igual (es un imprescindible) y se paga aparte: se dice, para que no sorprenda
    const ng = V.notaGratis ? V.notaGratis(['hallstatt', 'paris', 'zermatt'], new Set(), { hallstatt: ['2027-06-09'], zermatt: ['2027-06-10'] }) : null;
    t(ng === 'La subida principal de Hallstatt y Zermatt va igual: no es una entrada y se paga aparte.', 'con «Solo visitas gratuitas», el asistente avisa que la subida obligatoria va igual y se paga aparte', ng);
    t(V.notaGratis && V.notaGratis(['paris', 'bergen'], new Set()) === '' && V.notaGratis(['hallstatt'], new Set([H.mirador])) === '' && V.notaGratis(['zermatt'], new Set(), { zermatt: ['2027-11-08'] }) === '',
      '…y no dice nada si no hay subida obligatoria, si se excluyó o si no funciona en esas fechas');
  }
}
done();
