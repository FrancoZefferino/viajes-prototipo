// =====================================================================
// FICHAS: datos «lugar por lugar», cada uno con su fuente y la fecha en que se revisó.
// Se cargan ciudad por ciudad (lo que no está acá no se muestra: nunca se inventa).
//   web:  sitio oficial · book: 'req' (hay que reservar) | 'rec' (conviene reservar) | 'no' (no hace falta) · bookTxt: aclaración
//   sec:  cómo es el control de seguridad al entrar · acc: { lvl: 'si' | 'parcial' | 'no', txt }
//   must: imprescindible (lo marca la fuente) · src: de dónde sale el dato · rev: mes de la última revisión (AAAA-MM)
// =====================================================================
export const FICHAS = {};
export const fichaOf = id => FICHAS[id] || null;
export const BOOK_TXT = { req: 'Hay que reservar con horario', rec: 'Conviene reservar', no: 'No hace falta reservar' };
export const ACC_TXT = { si: 'Accesible', parcial: 'Accesible en parte', no: 'No es accesible' };
// ¿Esta ciudad ya tiene datos cargados? (para mostrar o no los filtros que dependen de ellos)
export const cityHas = (items, key) => items.some(it => { const f = FICHAS[it.id]; return !!(f && (key === 'must' ? f.must : f.acc && f.acc.lvl === 'si')); });
export const revTxt = rev => { const m = /^(\d{4})-(\d{2})$/.exec(rev || ''); return m ? ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][+m[2] - 1] + ' de ' + m[1] : ''; };
export const hostOf = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };

const F = (id, f) => { FICHAS[id] = { rev: '2026-12', ...f }; };
// «Imprescindible» = figura en la lista oficial de la oficina de turismo de París
const PJT = 'Paris je t’aime (oficina de turismo), «Paris en 12 incontournables», actualizada el 1/10/2026';

/* ---------------- PARÍS (revisado en diciembre de 2026) ---------------- */
F('eiffel', { web: 'https://www.toureiffel.paris/', book: 'rec', bookTxt: 'La web oficial aconseja comprar la entrada con anticipación.',
  acc: { lvl: 'parcial', txt: 'Hay ascensor hasta el 2.º piso; la cumbre y las escaleras no son accesibles para personas con movilidad reducida.' },
  must: true, src: `web oficial de la Torre Eiffel (tarifas y accesibilidad) · ${PJT}` });
F('louvre', { web: 'https://www.louvre.fr/', book: 'req', bookTxt: 'La web oficial indica que la reserva con día y horario es obligatoria.',
  acc: { lvl: 'si', txt: 'Prestan sillas de ruedas gratis y hay baños adaptados; la persona con discapacidad y un acompañante entran gratis.' },
  must: true, src: `web oficial del Louvre (visita y accesibilidad) · ${PJT}` });
F('orsay', { web: 'https://www.musee-orsay.fr/', book: 'rec', bookTxt: 'La web oficial la recomienda mucho; el primer domingo de cada mes es obligatoria.',
  acc: { lvl: 'si', txt: 'Todas las salas y servicios son accesibles; prestan sillas de ruedas, banquitos plegables y bastones gratis. La entrada para movilidad reducida es la «entrada 2», por la explanada.' },
  must: true, src: `web oficial del Museo de Orsay (accesibilidad y obras de 2026-2028) · ${PJT}` });
F('garnier', { web: 'https://www.operadeparis.fr/visites/palais-garnier', book: 'rec', bookTxt: 'Por la afluencia, solo la reserva online garantiza la entrada.',
  acc: { lvl: 'si', txt: 'La visita es accesible en silla de ruedas, con ascensor hasta los espacios de visita; la exposición temporal no es accesible. Se entra por la boletería, esquina de las calles Auber y Scribe.' },
  must: true, src: `web oficial de la Ópera de París (visitas y accesibilidad) · ${PJT}` });
F('saintechapelle', { web: 'https://www.sainte-chapelle.fr/',
  acc: { lvl: 'parcial', txt: 'Se puede visitar, pero el recorrido no es fácil en silla de ruedas. Entran gratis las personas con discapacidad, con certificado.' },
  must: true, src: `Paris je t’aime y Visit Paris Region (accesibilidad) · ${PJT}` });
F('arco', { web: 'https://www.paris-arc-de-triomphe.fr/', book: 'rec', bookTxt: 'Reservar online garantiza un horario, sobre todo en temporada alta.',
  acc: { lvl: 'parcial', txt: 'La terraza está a 284 escalones; hay un ascensor solo para quien lo necesita, sin reserva previa.' },
  must: true, src: `guía de accesibilidad de parisinfo (2022) · Paris je t’aime · ${PJT}` });
F('notredame', { web: 'https://www.notredamedeparis.fr/', book: 'rec', bookTxt: 'La entrada es gratis; reservar un horario gratis (hasta 4 personas) evita la fila.',
  acc: { lvl: 'si', txt: 'Se puede visitar en silla de ruedas, con ayuda del personal.' },
  must: true, src: `web oficial de Notre-Dame (entrada y reserva) · Visit Paris Region (accesibilidad) · ${PJT}` });
F('sacrecoeur', { web: 'https://www.sacre-coeur-montmartre.com/', book: 'no', bookTxt: 'La entrada a la basílica es gratis; la cúpula y la cripta se pagan.',
  acc: { lvl: 'parcial', txt: 'La basílica tiene acceso con ascensor para movilidad reducida (hay que avisar antes, en el 35 rue du Chevalier de la Barre); la cúpula tiene unos 280 escalones sin ascensor.' },
  must: true, src: `paris.fr (acceso) · Paris je t’aime · offi.fr (cúpula) · ${PJT}` });
F('perelachaise', { web: 'https://www.paris.fr/perelachaise', book: 'no', bookTxt: 'Entrada libre y gratuita.',
  acc: { lvl: 'parcial', txt: 'Alguna puerta tiene escalones y no es accesible; el terreno está en pendiente y gran parte es empedrado.' },
  must: true, src: `paris.fr (página oficial del cementerio) · acceslibre.beta.gouv.fr · ${PJT}` });
F('luxembourg', { web: 'https://www.senat.fr/visite/jardin', book: 'no', bookTxt: 'Entrada libre para todos.',
  must: true, src: `Senado de Francia (administra el jardín) · Paris je t’aime · ${PJT}` });
F('catacumbas', { web: 'https://www.catacombes.paris.fr/', book: 'req', bookTxt: 'No se venden entradas en el lugar: hay que comprarla online con horario.',
  acc: { lvl: 'no', txt: 'Según la web oficial, la visita no se recomienda en silla de ruedas (hay una escalera de caracol).' },
  src: 'web oficial de las Catacumbas (accesibilidad) · Visit Paris Region (venta de entradas)' });
F('orangerie', { web: 'https://www.musee-orangerie.fr/', book: 'rec', bookTxt: 'La web oficial recomienda mucho reservar un horario, incluso si la entrada es gratis.',
  acc: { lvl: 'si', txt: 'Es totalmente accesible; las personas con movilidad reducida entran por la puerta lateral, a la izquierda de la entrada principal.' },
  src: 'web oficial del Museo de l’Orangerie (preguntas frecuentes) · Visit Paris Region (accesibilidad)' });
F('pantheon', {
  acc: { lvl: 'parcial', txt: 'Hay rampa de acceso por el costado derecho (con un escalón de 3 cm en la explanada); la cripta no es accesible en silla de ruedas.' },
  src: 'Visit Paris Region (accesibilidad)' });
