// v58.69 · Lugares repetidos con el ARMADO DE VERDAD y los datos de verdad: lo que la persona eligió no se pierde y nunca va dos veces. Son los casos que encontró la revisión
// independiente del 1/1/2027 (con los dos Reina Sofía elegidos, el armado los ponía a los dos; un favorito que pasaba a un lugar que no podía entrar se perdía).
// Acá se repite, sin pantalla, lo que hace buildWizard en main.js al armar: conSusNombres (lo excluido) → loQueSeVisita (qué se pide) → verRepetidos (qué se ofrece) → armado.
// Las reglas sueltas están en repetidos.test.mjs; lo mismo desde la pantalla, en tests/browser/t87.py (partes H e I).
// El armado trabaja contra el reloj: se comprueba quién está y quién no, nunca un itinerario exacto (.claude/rules/motor.md).
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';
const D = await import('../../src/data/index.js');
const { autoPlan } = await import('../../src/lib/autoplan.js');
const { conSusNombres, loQueSeVisita, entraSolo } = await import('../../src/lib/repetidos.js');
const { getCity } = await import('../../src/data/cities.js');
const { repetidosDe } = await import('../../scripts/repetidos/lista.mjs');

const CUPO = { monumento: 3, museo: 2, parque: 1, tienda: 0, paseo: 0 };
// fijos: lo que está en un día que no se rehace · excl: «Lugares a excluir» · fuera: lo que quedó fuera de las fechas
function arma(ciudad, { must = [], favs = [], fijos = [], excl = [], fuera = [], gratis = false, exterior = false, cupo = CUPO, dias = 3 } = {}) {
  const ya = new Set(fijos), exclude = [...new Set([...fijos, ...fuera, ...conSusNombres(excl, D.BY_ID, new Set([...must, ...favs]))])], [lng, lat] = getCity(ciudad).center;
  const p = loQueSeVisita({ must, favs }, D.BY_ID, { fijos: ya, excluidos: new Set(exclude.filter(id => !ya.has(id))), puede: id => entraSolo(D.BY_ID[id], { gratis, exterior, cupo }) });
  const usados = new Set([...fijos, ...p.must, ...p.favs]);
  D.setCityData(ciudad); D.verRepetidos(usados, ya, true);
  const r = autoPlan({ start: '2027-05-10', dates: Array.from({ length: dias }, (_, i) => `2027-05-${10 + i}`), days: dias, perDay: cupo, pace: 'normal', slack: true, maxMs: 400, center: { lat, lng },
    must: p.must, favs: p.favs, exclude, yaVisita: fijos, ...(gratis ? { freeOnly: true, freeBias: true, exterior } : {}) });
  D.verRepetidos(new Set());
  return { pide: [...new Set([...p.must, ...p.favs])], plan: r.assign.map(a => a.id) };
}
const caso = (que, r, { si = [], no = [], pide = null }) => t(si.every(id => r.plan.filter(x => x === id).length === 1) && no.every(id => !r.plan.includes(id)) && (!pide || pide.join() === r.pide.join()), que,
  { pide: r.pide.map(id => D.BY_ID[id].name), plan: r.plan.map(id => D.BY_ID[id].name) });

/* ---------- el mismo lugar con dos nombres ---------- */
const REINA = 'm-reina', GEMELO = 'wd-Q460889';
caso('Madrid: con los dos Reina Sofía favoritos va uno solo', arma('madrid', { favs: [REINA, GEMELO] }), { pide: [REINA], si: [REINA], no: [GEMELO] });
caso('Madrid: con uno imprescindible y el otro favorito, también', arma('madrid', { must: [GEMELO], favs: [REINA] }), { si: [REINA], no: [GEMELO] });
caso('Madrid: si el gemelo está en un día que no se rehace, no se suma el otro', arma('madrid', { favs: [REINA], fijos: [GEMELO] }), { no: [REINA, GEMELO] });
caso('Madrid: al excluir un nombre no aparece el otro', arma('madrid', { excl: [GEMELO] }), { no: [REINA, GEMELO] });
caso('Madrid: si excluyó un nombre y eligió el otro, va el que eligió', arma('madrid', { must: [REINA], excl: [GEMELO] }), { si: [REINA], no: [GEMELO] });

/* ---------- lo que está adentro de otro ---------- */
const PARTENON = 'wd-Q10288', ACROPOLIS = 'wd-Q131013';
caso('Atenas: con el Partenón imprescindible va la Acrópolis, una sola vez', arma('atenas', { must: [PARTENON] }), { pide: [ACROPOLIS], si: [ACROPOLIS], no: [PARTENON] });
caso('Atenas: si la Acrópolis quedó fuera de las fechas, el Partenón imprescindible no se pierde', arma('atenas', { must: [PARTENON], fuera: [ACROPOLIS] }), { pide: [PARTENON], si: [PARTENON], no: [ACROPOLIS] });

/* ---------- un favorito no pasa a un lugar que no puede entrar: se quedaría sin ninguno de los dos ---------- */
const ve = (ciudad, nombre) => { const i = D.cityAll(ciudad).find(x => x.name === nombre), b = i && D.BY_ID[i.id]; return [b && b.id, b && b.incluidoEn && b.incluidoEn.id]; };
{
  const [focas, foro] = ve('roma', 'Columna de Focas');
  caso('Roma: con solo lo gratuito, la Columna de Focas favorita queda (el Foro se paga)', arma('roma', { favs: [focas], gratis: true }), { pide: [focas], si: [focas], no: [foro] });
  caso('Roma: con las visitas por fuera aceptadas va el Foro', arma('roma', { favs: [focas], gratis: true, exterior: true }), { pide: [foro], si: [foro], no: [focas] });
  const [carcel, foto] = ve('oporto', 'Cadeia da Relação');
  caso('Oporto: la Cadeia da Relação favorita queda (el Centro de Fotografía, que está adentro, abre a las 15)', arma('oporto', { favs: [carcel] }), { pide: [carcel], si: [carcel], no: [foto] });
  caso('Oporto: si es imprescindible va el Centro de Fotografía, a su hora', arma('oporto', { must: [carcel] }), { pide: [foto], si: [foto], no: [carcel] });
  const [pinaco, castillo] = ve('milan', 'Pinacoteca del Castello Sforzesco');
  caso('Milán: con «Monumentos» en cero, la Pinacoteca del Castello favorita queda (el Castillo es un monumento)', arma('milan', { favs: [pinaco], cupo: { ...CUPO, monumento: 0 } }), { pide: [pinaco], si: [pinaco], no: [castillo] });
  caso('Milán: con monumentos, va el Castillo con todos sus museos', arma('milan', { favs: [pinaco] }), { pide: [castillo], si: [castillo], no: [pinaco] });
}

/* ---------- y marcar un favorito no hace desaparecer el lugar (segunda revisión, 1/1/2027) ---------- */
// El repetido que eligió la persona no puede entrar (se paga o es de un tipo en cero) y el que queda sí: sin el favorito entraba, así que con el favorito también
{
  const gemelo = (ciudad, nombre, opc) => { const [g, q] = ve(ciudad, nombre), que = `${getCity(ciudad).name}: con «${nombre}» favorito va el que queda`;
    t(!!g && !!q && D.BY_ID[g].incluidoEn.tipo === '=', `${getCity(ciudad).name} (control): «${nombre}» es otro nombre de un lugar que se ofrece`, [g, q]);
    caso(que, arma(ciudad, { favs: [g], ...opc }), { pide: [q], si: [q], no: [g] }); };
  gemelo('roma', 'Monumento a Víctor Manuel II', { gratis: true });
  gemelo('madrid', 'Palacio de Cristal del Retiro', { gratis: true });
  gemelo('cracovia', 'Zamek Królewski na Wawelu – Państwowe Zbiory Sztuki', { cupo: { ...CUPO, museo: 0 } });
  gemelo('varsovia', 'Muzeum Pałac w Wilanowie', { cupo: { ...CUPO, museo: 0 } });
}

/* ---------- sin elegir nada: nunca dos visitas que son la misma ---------- */
for (const c of ['madrid', 'roma', 'atenas', 'estambul', 'cracovia', 'stuttgart']) {
  const { plan } = arma(c), dobles = repetidosDe(c).filter(([q, por]) => [q, ...Object.values(por).flat()].filter(id => plan.includes(id)).length > 1 || Object.values(por).flat().some(id => plan.includes(id)));
  t(plan.length >= 5 && new Set(plan).size === plan.length && dobles.length === 0, `${getCity(c).name}: el armado no pone dos veces la misma visita ni ofrece un repetido`, dobles);
}
done();
