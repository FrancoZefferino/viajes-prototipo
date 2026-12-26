// v58.55 · Caminatas 4, parte B · Cómo se escribe en la pantalla la línea de un tramo (src/lib/lineasvista.js).
// Los nombres de estaciones y líneas vienen de OpenStreetMap: tienen que salir siempre como texto, nunca como HTML.
import { t, done } from './fakeenv.mjs';
const V = await import('../../src/lib/lineasvista.js').catch(e => ({ __falta: String(e.message).slice(0, 160) }));
t(!V.__falta, 'existe src/lib/lineasvista.js', V.__falta);
if (V.__falta) done();

const viaje = (x = {}) => ({ medio: 'metro', ref: '1', color: '#ffbe00', de: { i: 0, n: 'Étoile' }, a: { i: 4, n: 'Louvre' }, paradas: 6, hacia: ['Château de Vincennes'], ...x });
const directa = { tipo: 'ruta', viajes: [viaje()], aPieKm: 0.25, usadas: [0, 4] };
const comb = { tipo: 'ruta', viajes: [viaje({ ref: '4', color: '#bb4d98', a: { i: 7, n: 'Les Halles' }, hacia: ['Bagneux'] }), viaje({ medio: 'tren', ref: 'B', color: '', de: { i: 8, n: 'Châtelet - Les Halles' }, a: { i: 9, n: 'Luxembourg' }, paradas: 1, hacia: ['Robinson', 'Massy'] })], aPieKm: 1.2, usadas: [0, 7, 8, 9] };
const sin = { tipo: 'sin-recorrido', cercana: { i: 3, n: 'Champ de Mars', medio: 'tren', km: 0.4 } };
const texto = h => h.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

// ---- el chip y el dibujo
t(V.chipDeRuta(directa, 'metro') === 'Metro 1' && V.chipDeRuta(comb, 'metro') === 'Metro 4 y Tren B', 'chip: la línea, o las dos en el orden en que se toman', [V.chipDeRuta(directa), V.chipDeRuta(comb)]);
t(V.chipDeRuta(sin, 'metro') === '' && V.chipDeRuta(null) === '', 'chip: sin ruta no hay nada que decir');
t(V.iconoDeRuta(directa) === 'tram-front' && V.iconoDeRuta({ tipo: 'ruta', viajes: [viaje({ medio: 'tren' })] }) === 'train-front' && V.iconoDeRuta({ tipo: 'ruta', viajes: [viaje({ medio: 'barco' })] }) === 'ship', 'dibujo: el del primer medio que se toma');

// ---- el bloque de la línea
{
  const h = V.htmlRuta(directa, 'metro'), x = texto(h);
  t(/^<div class="mvruta">/.test(h) && (h.match(/class="mvv"/g) || []).length === 1, 'línea directa: un bloque con un viaje', h);
  t(x === 'Metro 1 de Étoile a Louvre dirección Château de Vincennes · 6 paradas Unos 330 m a pie hasta las estaciones (estimado)', 'línea directa: línea, estaciones, dirección, paradas y cuánto se camina', x);
  t(/<span class="trl" style="background:#ffbe00;border-color:#ffbe00;color:#111">Metro 1<\/span>/.test(h), 'la línea lleva su color, con letra oscura sobre un color claro', h);
  const c = V.htmlRuta(comb, 'metro'), y = texto(c);
  t((c.match(/class="mvv"/g) || []).length === 2 && /después, de <b>Châtelet - Les Halles<\/b> a <b>Luxembourg<\/b>/.test(c), 'combinación: dos viajes; el segundo empieza con «después, de…»', c);
  t(/color:#fff">Metro 4</.test(c) && /<span class="trl">Tren B<\/span>/.test(c), 'combinación: letra clara sobre un color oscuro; sin color, el chip gris de siempre', c);
  t(/dirección Robinson o Massy · 1 parada/.test(y) && /Unos 1,6 km a pie hasta las estaciones \(estimado\)/.test(y), 'combinación: dos puntas con «o», «1 parada» en singular y la caminata en km', y);
  const sinDir = texto(V.htmlRuta({ ...directa, viajes: [viaje({ hacia: [] })] }, 'metro'));
  t(/de Étoile a Louvre 6 paradas Unos/.test(sinDir), 'sin dirección (línea circular o punta desconocida) solo dice las paradas', sinDir);
  t(texto(V.htmlRuta({ ...directa, viajes: [viaje({ medio: 'barco', ref: '2' })] }, 'vaporetto')).startsWith('Vaporetto 2 de '), 'en una ciudad de vaporetto la línea se llama «Vaporetto 2»');
}
// ---- los minutos del chip son los del armado, no los de la línea: si la cuenta gruesa del recorrido queda más de 10 minutos por arriba, el bloque lo
// dice (revisión del 26/12/2026: «~25 min en Metro S3» con 26 minutos de caminata abajo se contradecía). El margen es de 10 y no de 5 porque la cuenta
// gruesa tiene su propio error (2 minutos por parada es de más en un metro como el de París) y, medido en las ciudades cargadas, con 5 el aviso salía
// en la mitad de los tramos: un aviso que sale siempre no avisa nada.
{
  // directa: 250 m en línea recta (unos 4 min a pie) + 6 paradas (12 min) = unos 16 minutos
  const ojo = h => (/<div class="mvojo">([^<]*)<\/div>/.exec(h) || [])[1] || '';
  t(ojo(V.htmlRuta(directa, 'metro', 22)) === '' && ojo(V.htmlRuta(directa, 'metro', 10)) === '' && ojo(V.htmlRuta(directa, 'metro', 7)) === '' && ojo(V.htmlRuta(directa, 'metro')) === '' && ojo(V.htmlRuta(directa, 'metro', 'x')) === '', 'aviso de minutos: no aparece si el recorrido entra en lo estimado más 10 minutos (o no hay minutos)', [ojo(V.htmlRuta(directa, 'metro', 10)), ojo(V.htmlRuta(directa, 'metro', 7))]);
  t(ojo(V.htmlRuta(directa, 'metro', 6)) === 'Contando la caminata, puede llevar más que los ~6 min estimados.', 'aviso de minutos: aparece si la cuenta gruesa pasa lo estimado por más de 10 minutos', ojo(V.htmlRuta(directa, 'metro', 6)));
  // combinación: 1,2 km en línea recta (unos 21 min a pie) + 6 paradas + 1 parada (14 min) + 5 por combinar = unos 40
  t(ojo(V.htmlRuta(comb, 'metro', 26)) === 'Contando la caminata y la combinación, puede llevar más que los ~26 min estimados.' && ojo(V.htmlRuta(comb, 'metro', 30)) === '' && ojo(V.htmlRuta(comb, 'metro', 75)) === '', 'aviso de minutos: en una combinación lo dice', [ojo(V.htmlRuta(comb, 'metro', 26)), ojo(V.htmlRuta(comb, 'metro', 30))]);
  t(/~1 h 5 min estimados/.test(ojo(V.htmlRuta({ ...comb, aPieKm: 3.4 }, 'metro', 65))), 'aviso de minutos: los minutos se escriben como en el chip', ojo(V.htmlRuta({ ...comb, aPieKm: 3.4 }, 'metro', 65)));
  t(V.htmlRuta(sin, 'metro', 1).indexOf('mvojo') < 0, 'aviso de minutos: sin recorrido no hay aviso');
  const h = V.htmlRuta(directa, 'metro', 6);
  t(h.indexOf('mvojo') > h.indexOf('mvpie') && /<\/div><\/div>$/.test(h), 'aviso de minutos: va al final del bloque, después de la caminata', h);
}
// ---- sin recorrido y sin nada
{
  const h = V.htmlRuta(sin, 'metro'), x = texto(h);
  // «Estación cercana», no «la más cercana»: se miran solo las estaciones con líneas cargadas, y puede haber otra más cerca (revisión del 26/12/2026)
  t(/^<div class="mvruta sinrec">/.test(h) && x === 'Estación cercana: Champ de Mars (Tren, a unos 520 m). No encontramos una línea que una los dos puntos con una sola combinación.', 'sin recorrido: una estación cercana, su medio, a cuánto (estimado) y el aviso', x);
  t(/<span class="mvcerca">Estación cercana: <b>Champ de Mars<\/b>/.test(h) && !/más cercana/.test(h), 'sin recorrido: el nombre va marcado, y no se afirma que sea «la más cercana»', h);
  t(V.htmlRuta(null, 'metro') === '' && V.htmlRuta(undefined) === '' && V.htmlRuta({ tipo: 'otra' }) === '' && V.htmlRuta({ tipo: 'ruta', viajes: [] }) === '' && V.htmlRuta({ tipo: 'sin-recorrido' }) === '', 'sin ruta, o con un dato roto: nada');
}
// ---- lo que viene de afuera no se convierte en HTML
{
  const malo = '<img src=x onerror=alert(1)>"\'&';
  const r = { tipo: 'ruta', viajes: [viaje({ ref: malo, color: 'red;background:url(x)', de: { i: 0, n: malo }, a: { i: 1, n: malo }, hacia: [malo] })], aPieKm: 0.2, usadas: [0, 1] };
  const h = V.htmlRuta(r, malo), s = V.htmlRuta({ tipo: 'sin-recorrido', cercana: { i: 0, n: malo, medio: malo, km: 0.1 } }, malo);
  t(!/<img/.test(h) && !/onerror=alert\(1\)>/.test(h.replace(/&lt;img src=x onerror=alert\(1\)&gt;/g, '')) && (h.match(/&lt;img/g) || []).length === 4, 'un nombre con HTML sale como texto (línea, las dos estaciones y la dirección)', h);
  t(!/style=/.test(h), 'un color que no es «#rrggbb» no se usa', h);
  t(!/<img/.test(s) && /&lt;img/.test(s) && !/\(&lt;img/.test(s), 'sin recorrido: el nombre sale como texto y un medio desconocido no se muestra', s);
  t(V.chipDeRuta(r, 'metro').includes('<img'), 'el chip es texto sin escapar: lo escapa quien lo pone en la página');
  t(V.tituloDeTramo({ mode: 'transit', min: 12, label: 'metro' }, r, 'metro').includes('<img'), 'el título del cartelito es texto (va a un atributo title con el.title)');
}
// ---- el cartelito del mapa
t(V.tituloDeTramo({ mode: 'transit', min: 22, label: 'metro, tranvía u ómnibus' }, directa, 'metro, tranvía u ómnibus') === 'En Metro 1, de Étoile a Louvre: ~22 min (estimado)', 'cartelito: con línea dice la línea y las estaciones', V.tituloDeTramo({ mode: 'transit', min: 22, label: 'x' }, directa, 'x'));
t(V.tituloDeTramo({ mode: 'transit', min: 30, label: 'metro' }, comb, 'metro') === 'En Metro 4, de Étoile a Les Halles, y Tren B hasta Luxembourg: ~30 min (estimado)', 'cartelito: una combinación', V.tituloDeTramo({ mode: 'transit', min: 30, label: 'metro' }, comb, 'metro'));
t(V.tituloDeTramo({ mode: 'transit', min: 22, label: 'metro' }, null) === 'En metro: ~22 min (estimado)' && V.tituloDeTramo({ mode: 'transit', min: 22 }, sin) === 'En transporte público: ~22 min (estimado)', 'cartelito: sin línea queda como antes');
t(V.tituloDeTramo({ mode: 'train', min: 50, label: 'tren regional' }, null) === 'En tren regional: ~50 min' && V.tituloDeTramo({ mode: 'train', min: 50 }, null) === 'En tren: ~50 min', 'cartelito: un tramo largo en tren queda como antes (sin «estimado»)');
// ---- el aviso del día
t(typeof V.NOTA_LINEAS === 'string' && /OpenStreetMap/.test(V.NOTA_LINEAS) && /horarios/.test(V.NOTA_LINEAS) && /revisá/.test(V.NOTA_LINEAS) && /estima/.test(V.NOTA_LINEAS) && !/[<>]/.test(V.NOTA_LINEAS), 'aviso del día: de dónde salen las líneas, que no hay horarios, que hay que revisar y que los minutos son una estimación', V.NOTA_LINEAS);
done();
