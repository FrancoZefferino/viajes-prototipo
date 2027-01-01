// v58.49 · «Planificación inteligente»: la lógica que no depende de la pantalla.
// Horario general y horario propio de cada día (lo que se recuerda con el viaje), con qué hora abre un día, qué se le avisa a la persona
// y el tope diario POR PERSONA (se sigue guardando el total del grupo, como hasta la v58.48).
import { store, t, done } from './fakeenv.mjs';
const M = await import('../../src/lib/wizmodel.js');

// ---------- horario de siempre ----------
t(JSON.stringify(M.defaultHours()) === JSON.stringify({ from: 570, hard: false, until: 1170 }), 'el horario de siempre: 09:30, «Según mi ritmo» (19:30 solo como referencia)', M.defaultHours());

// ---------- limpiar lo guardado ----------
t(M.cleanHours(undefined) === null && M.cleanHours(null) === null && M.cleanHours('x') === null && M.cleanHours([]) === null, 'sin horarios guardados (viajes de antes): null, para que se lean los datos viejos');
t(M.cleanHours({}) === null && M.cleanHours({ own: {} }) === null, 'un objeto sin horario general tampoco cuenta como guardado');
{
  const h = M.cleanHours({ gen: { from: 600, hard: true, until: 1020 }, own: { 'L:0': { from: 480, hard: false, until: 1170 }, 'L2:13': { from: 840, hard: true, until: 1260 } } });
  t(h && h.gen.from === 600 && h.gen.hard === true && h.gen.until === 1020, 'horario general guardado: se conserva', h);
  t(h && Object.keys(h.own).length === 2 && h.own['L:0'].from === 480 && h.own['L2:13'].hard === true && h.own['L2:13'].until === 1260, 'horarios propios por día (clave tramo:día): se conservan', h);
}
{
  const h = M.cleanHours({ gen: { from: '10:00', hard: 'sí', until: 99999 }, own: { 'L:0': { from: 100, hard: true, until: 200 }, '__proto__': { from: 600 }, 'sin-formato': { from: 600, hard: false, until: 1170 }, 'L:1': 'x', 'L:2': { from: 615.5, hard: true, until: 900 } } });
  t(h && h.gen.from === 570 && h.gen.hard === false && h.gen.until === 1170, 'un horario general roto vuelve al de siempre (no se inventa nada)', h && h.gen);
  t(h && h.own['L:0'] && h.own['L:0'].from === 570 && h.own['L:0'].until === 1170, 'una hora fuera de rango (antes de las 07:00, fin antes de las 06:00) vuelve a la de siempre', h && h.own);
  t(h && !('sin-formato' in h.own) && !('L:1' in h.own) && !Object.prototype.hasOwnProperty.call(h.own, '__proto__'), 'claves con otro formato o valores que no son un horario se descartan', h && Object.keys(h.own));
  t(h && h.own['L:2'].from === 570 && h.own['L:2'].hard === true && h.own['L:2'].until === 900, 'minutos con decimales no valen; lo demás del día se conserva', h && h.own['L:2']);
}
{
  const muchos = { gen: { from: 570, hard: false, until: 1170 }, own: Object.fromEntries(Array.from({ length: 900 }, (_, i) => ['L:' + i, { from: 600, hard: false, until: 1170 }])) };
  const h = M.cleanHours(muchos);
  t(h && Object.keys(h.own).length === 400, 'tope de 400 días con horario propio (un viaje no tiene más)', h && Object.keys(h.own).length);
}

// ---------- con qué horario abre cada día ----------
const G = { from: 600, hard: true, until: 1020 };
{
  const d = M.dayHours({ saved: { gen: G, own: {} }, ref: 'L:0', start: null, limit: null });
  t(d.own === false && d.from === 600 && d.hard === true && d.until === 1020, 'un día sin horario propio usa el general', d);
  const o = M.dayHours({ saved: { gen: G, own: { 'L:0': { from: 840, hard: false, until: 1170 } } }, ref: 'L:0', start: 480, limit: 900 });
  t(o.own === true && o.from === 840 && o.hard === false, 'un día con horario propio guardado usa el suyo (manda lo que recuerda el asistente)', o);
}
{
  const g0 = M.defaultHours();
  const a = M.dayHours({ saved: null, ref: 'L:1', start: 480, limit: 900, gen: g0 });
  t(a.own === true && a.from === 480 && a.hard === true && a.until === 900, 'viaje de antes: «Desde las 08:00» y «Hasta las 15:00» guardados se muestran como horario propio', a);
  const b = M.dayHours({ saved: null, ref: 'L:3', start: 450, limit: null, gen: g0 });
  t(b.own === true && b.from === 450 && b.hard === false && b.until === 1170, 'viaje de antes: solo «Desde las 07:30»: propio, sin hora máxima', b);
  const c = M.dayHours({ saved: null, ref: 'L:4', start: null, limit: 1080, gen: g0 });
  t(c.own === true && c.from === 570 && c.hard === true && c.until === 1080, 'viaje de antes: solo «Hasta las 18:00»: propio, desde las 09:30', c);
  const d = M.dayHours({ saved: null, ref: 'L:0', start: null, limit: null, gen: g0 });
  t(d.own === false && d.from === 570 && d.hard === false, 'viaje de antes sin nada guardado: horario general de siempre', d);
}

// ---------- la hora con la que arranca un día que no tiene horario propio ----------
t(JSON.stringify(M.dayDefault({ base: 570, prevEnd: null, twFrom: 0 })) === JSON.stringify({ text: '09:30', forced: false }), 'día común: arranca a la hora del horario general');
t(JSON.stringify(M.dayDefault({ base: 600, prevEnd: null, twFrom: 0 })) === JSON.stringify({ text: '10:00', forced: false }), 'horario general a las 10:00: el día arranca a las 10:00 (elegido, no obligado)');
t(JSON.stringify(M.dayDefault({ base: 570, prevEnd: 940, twFrom: 0 })) === JSON.stringify({ text: '15:45', forced: true }), 'día de cambio de ciudad: arranca cuando termina la primera (al cuarto de hora siguiente)');
t(JSON.stringify(M.dayDefault({ base: 570, prevEnd: null, twFrom: 990 })) === JSON.stringify({ text: '16:30', forced: true }), 'día de llegada: arranca 2 h después de llegar');
t(JSON.stringify(M.dayDefault({ base: 570, prevEnd: null, twFrom: 940 })) === JSON.stringify({ text: '15:45', forced: true }), 'llegada + 2 h a las 15:40: al cuarto de hora siguiente (15:45)');
t(JSON.stringify(M.dayDefault({ base: 1020, prevEnd: null, twFrom: 930 })) === JSON.stringify({ text: '17:00', forced: false }), 'si el horario general ya arranca después de la llegada + 2 h, vale el general');
t(JSON.stringify(M.dayDefault({ base: 570, prevEnd: 555, twFrom: 0 })) === JSON.stringify({ text: '09:15', forced: true }), 'cambio de ciudad con la primera terminando temprano: vale esa hora, como hasta ahora');
t(JSON.stringify(M.dayDefault({ base: 570, prevEnd: 900, twFrom: 990 })) === JSON.stringify({ text: '16:30', forced: true }), 'cambio de ciudad y llegada: manda lo que sea más tarde');

// ---------- avisos de un día elegido ----------
t(M.slotError({ from: '06:30', hard: false, until: null, floor: 0 }) === 'early', 'antes de las 07:00 no se puede arrancar');
t(M.slotError({ from: '07:00', hard: false, until: null, floor: 0 }) === null, 'a las 07:00 sí');
t(M.slotError({ from: '09:30', hard: true, until: null, floor: 0 }) === 'nohour', '«Hora máxima» sin hora: falta elegirla');
t(M.slotError({ from: '09:30', hard: true, until: 650, floor: 0 }) === 'short', '«Hora máxima» a menos de 1 h 30 min del arranque: no alcanza');
t(M.slotError({ from: '09:30', hard: true, until: 660, floor: 0 }) === null, 'justo 1 h 30 min: alcanza');
t(M.slotError({ from: '09:30', hard: true, until: 1020, floor: 990 }) === 'short', 'con llegada + 2 h a las 16:30, una hora máxima a las 17:00 no deja 1 h 30 min');
t(M.slotError({ from: '09:30', hard: false, until: 1020, floor: 990 }) === null, '«Según mi ritmo» no tiene hora de fin que revisar');
t(M.slotError({ from: '', hard: false, until: null, floor: 0 }) === null, 'sin hora escrita vale la de siempre');

// ---------- cómo se lee un día en la lista ----------
t(M.slotLabel({ from: '09:30', hard: false, until: 1170 }) === 'Desde las 09:30', 'sin hora máxima: «Desde las 09:30»', M.slotLabel({ from: '09:30', hard: false, until: 1170 }));
t(M.slotLabel({ from: '09:30', hard: true, until: 900 }) === '09:30 – 15:00', 'con hora máxima: «09:30 – 15:00»', M.slotLabel({ from: '09:30', hard: true, until: 900 }));
t(M.slotLabel({ from: '09:30', hard: true, until: null }) === 'Desde las 09:30', 'hora máxima todavía sin elegir: se lee como «Desde las…»');

// ---------- lo que se guarda al generar ----------
{
  const h = M.hoursToSave({ from: 600, hard: true, until: 1020 }, [
    { ref: 'L:0', own: false, from: 600, hard: true, until: 1020 }, { ref: 'L:1', own: true, from: 840, hard: false, until: 1170 }, { ref: null, own: true, from: 500, hard: false, until: 1170 }]);
  t(JSON.stringify(h) === JSON.stringify({ v: 2, gen: { from: 600, hard: true, until: 1020 }, own: { 'L:1': { from: 840, hard: false, until: 1170 } } }), 'se guarda el general y solo los días con horario propio (v58.72: con la marca de que se sabe qué se eligió)', h);
  t(JSON.stringify(M.cleanHours(h)) === JSON.stringify(h), 'lo guardado pasa la limpieza tal cual');
  // sin «Hora máxima», la hora que quedó escrita en el formulario no vale nada: no se guarda (al volver a pedir una hora máxima se ofrece 19:30, no una vieja)
  const v = M.hoursToSave({ from: 600, hard: false, until: 1080 }, [{ ref: 'L:1', own: true, from: 840, hard: false, until: 1080 }, { ref: 'L:2', own: true, from: 570, hard: true, until: 900 }]);
  t(v.gen.until === 1170 && v.own['L:1'].until === 1170 && v.own['L:2'].until === 900, 'con «Según mi ritmo» no se guarda la hora máxima que había quedado escrita; con «Hora máxima», sí', v);
}

// ---------- al quitar el límite o el inicio de un día desde Mi viaje, el asistente no lo vuelve a poner ----------
{
  const h = { gen: { from: 570, hard: false, until: 1170 }, own: { 'L:1': { from: 480, hard: true, until: 900 } } };
  const a = M.forgetLimit(h, 'L:1');
  t(a.own['L:1'].hard === false && a.own['L:1'].from === 480, 'quitar el límite del día: su horario propio queda sin hora máxima', a);
  t(a.own['L:1'].until === 1170, 'y sin la hora que tenía (si se vuelve a pedir una hora máxima, se ofrece 19:30)', a);
  const b = M.forgetStart(a, 'L:1');
  t(!('L:1' in b.own), 'quitar también el inicio: el día vuelve al horario general (ya no tiene nada propio)', b);
  const g = { gen: { from: 480, hard: true, until: 1020 }, own: {} };
  const c = M.forgetLimit(g, 'L:2');
  t(c.own['L:2'] && c.own['L:2'].hard === false && c.own['L:2'].from === 480 && c.gen.hard === true, 'si el límite venía del horario general, ese día pasa a tener horario propio sin hora máxima (el general no cambia)', c);
  const d = M.forgetStart(g, 'L:2');
  t(d.own['L:2'] && d.own['L:2'].from === 570 && d.own['L:2'].hard === true && d.own['L:2'].until === 1020, 'si el inicio temprano venía del general, ese día pasa a arrancar a las 09:30', d);
  t(M.forgetLimit(null, 'L:1') === null && M.forgetStart(undefined, 'L:1') === null, 'sin horarios guardados no hay nada que tocar');
  t(JSON.stringify(h) === JSON.stringify({ gen: { from: 570, hard: false, until: 1170 }, own: { 'L:1': { from: 480, hard: true, until: 900 } } }), 'no se modifica el objeto recibido');
}

// ---------- v58.72 · lo que el asistente trae puesto, y cómo se sabe si la persona lo cambió ----------
{
  const J = x => JSON.stringify(x), R = M.horarioRecomendado || (() => ({})), G0 = M.horarioInicial || (() => ({}));
  t(J(R('normal')) === J({ from: 540, hard: true, until: 1170, rf: true, ru: true }) && R('tranquilo').until === 1170, 'recomendado en Relajado y Equilibrado: 09:00 a 19:30, marcado como no elegido por la persona', R('normal'));
  t(R('intenso').until === 1230 && R('intenso').from === 540, 'recomendado en Intenso: 09:00 a 20:30', R('intenso'));
  t(J(G0(null, 'normal')) === J(R('normal')), 'un viaje nuevo abre con lo recomendado');
  // un viaje de antes de la v58.72 que quedó con lo que venía puesto (09:30, sin límite): nadie eligió eso, así que también abre con lo recomendado
  t(J(G0(M.cleanHours({ gen: { from: 570, hard: false, until: 1170 }, own: {} }), 'intenso')) === J(R('intenso')), 'viaje de antes sin tocar el horario: lo recomendado', G0(M.cleanHours({ gen: { from: 570, hard: false, until: 1170 }, own: {} }), 'intenso'));
  t(J(G0(M.cleanHours({ gen: { from: 600, hard: false, until: 1170 }, own: {} }), 'normal')) === J({ from: 600, hard: false, until: 1170 }), 'viaje de antes con otra hora elegida: se respeta');
  t(J(G0(M.cleanHours({ gen: { from: 570, hard: true, until: 1020 }, own: {} }), 'normal')) === J({ from: 570, hard: true, until: 1020 }), 'viaje de antes con límite elegido: se respeta');
  // desde la v58.72 se guarda qué es recomendado: «09:30 sin límite», elegido a mano, no se pisa
  const s = M.hoursToSave({ from: 570, hard: false, until: 1170 }, []);
  t(s.v === 2 && J(G0(M.cleanHours(s), 'normal')) === J({ from: 570, hard: false, until: 1170 }), 'sacar el límite y volver a las 09:30 a mano: el asistente lo recuerda', s);
  const r = M.cleanHours(M.hoursToSave(R('normal'), [{ ref: 'L:1', own: true, from: 600, hard: true, until: 1170, ru: true }]));
  t(r.v === 2 && r.gen.rf === true && r.gen.ru === true && r.own['L:1'].ru === true && !('rf' in r.own['L:1']), 'lo recomendado se guarda con su marca, también el de un día', r);
  t(J(G0(r, 'intenso')) === J(R('intenso')), 'si después se elige otro ritmo, la hora recomendada es la de ese ritmo', G0(r, 'intenso'));
  const raro = M.cleanHours({ v: 'x', gen: { from: 540, hard: true, until: 1170, rf: 'sí', ru: 1 }, own: {} });
  t(!('v' in raro) && !('rf' in raro.gen) && !('ru' in raro.gen), 'una marca que no es una marca se descarta', raro);
  const sinLim = M.cleanHours({ v: 2, gen: { from: 540, hard: false, until: 1170, ru: true }, own: {} });
  t(!('ru' in sinLim.gen), 'sin límite no hay hora recomendada que marcar', sinLim);
  const d = M.dayHours({ saved: r, ref: 'L:0', start: null, limit: null });
  t(d.own === false && d.ru === true && d.rf === true, 'un día que usa el general sabe que es lo recomendado', d);
}

// ---------- tope diario por persona ----------
t(M.capPerPerson(60, 2) === 30 && M.capPerPerson(100, 3) === 33.33 && M.capPerPerson(40, 1) === 40, 'se muestra por persona: total ÷ viajeros (2 decimales)', [M.capPerPerson(60, 2), M.capPerPerson(100, 3)]);
t(M.capPerPerson(0, 2) === null && M.capPerPerson(null, 2) === null && M.capPerPerson('', 2) === null && M.capPerPerson(-5, 2) === null, 'sin tope: null');
t(M.capPerPerson(50, 0) === 50 && M.capPerPerson(50, undefined) === 50, 'viajeros sin dato: se toma 1');
t(M.capTotal(30, 2) === 60 && M.capTotal(33.33, 3) === 99.99 && M.capTotal(40, 1) === 40, 'se guarda el total del grupo: por persona × viajeros', [M.capTotal(30, 2), M.capTotal(33.33, 3)]);
t(M.capTotal(0, 2) === null && M.capTotal(NaN, 2) === null && M.capTotal(-1, 2) === null, 'un valor vacío o negativo: sin tope');
{
  const c = M.rescaleCap({ amount: 60, cur: 'EUR' }, 2, 3);
  t(c.amount === 90 && c.cur === 'EUR', 'de 2 a 3 viajeros: el total sube para que cada uno siga con 30', c);
  const d = M.rescaleCap({ amount: 133.33, cur: 'USD' }, 4, 3);
  t(d.amount === 100 && d.cur === 'USD', 'de 4 a 3 viajeros con decimales: vuelve a 100 (33,33 por persona)', d);
  t(M.rescaleCap(null, 2, 3) === null, 'sin tope no hay nada que ajustar');
  const e = { amount: 60, cur: 'EUR' };
  t(M.rescaleCap(e, 2, 2) === e, 'misma cantidad de viajeros: no se toca');
  t(M.capPerPerson(M.rescaleCap({ amount: 100, cur: 'USD' }, 3, 7).amount, 7) === 33.33, 'el valor por persona queda igual después de cambiar los viajeros (3 → 7)', M.rescaleCap({ amount: 100, cur: 'USD' }, 3, 7));
}

// ---------- el estado guardado: los horarios viajan con el viaje y se limpian al leerlos ----------
{
  store.clear();
  const base = { onboarded: true, trip: { city: 'madrid', legs: [{ id: 'L', city: 'madrid', start: '2027-01-19', end: '2027-01-23', hotel: null }] }, assign: [], tickets: [] };
  localStorage.setItem('viajes-v4', JSON.stringify({ ...base, autoPrefs: { excursions: [], must: [], exclude: [], strict: false, freeFirst: false, outsideFree: false, dayCap: { amount: 60, cur: 'EUR' },
    hours: { gen: { from: 600, hard: true, until: 1020 }, own: { 'L:1': { from: 480, hard: false, until: 1170 }, 'malo': { from: 1 } } } } }));
  const S1 = (await import('../../src/lib/state.js?wz=1')).S;   // cada «?wz=n» vuelve a leer lo guardado, como al abrir la app
  t(S1.autoPrefs.hours && S1.autoPrefs.hours.gen.from === 600 && S1.autoPrefs.hours.own['L:1'].from === 480 && !('malo' in S1.autoPrefs.hours.own), 'al cargar el viaje, los horarios guardados se conservan y se limpian', S1.autoPrefs.hours);
  t(S1.autoPrefs.dayCap && S1.autoPrefs.dayCap.amount === 60, 'el tope se sigue guardando como total del grupo', S1.autoPrefs.dayCap);
  localStorage.setItem('viajes-v4', JSON.stringify({ ...base, autoPrefs: { excursions: [], must: [], exclude: [], strict: true, hours: 'basura' } }));
  const S2 = (await import('../../src/lib/state.js?wz=2')).S;
  t(!('hours' in S2.autoPrefs) && S2.autoPrefs.strict === true, 'horarios rotos: se descartan sin perder lo demás', S2.autoPrefs);
  localStorage.setItem('viajes-v4', JSON.stringify({ ...base, autoPrefs: { excursions: [], must: [], exclude: [] } }));
  const S3 = (await import('../../src/lib/state.js?wz=3')).S;
  t(!('hours' in S3.autoPrefs), 'un viaje de antes (sin horarios) no gana un campo vacío', S3.autoPrefs);
  store.clear();
}

done();
