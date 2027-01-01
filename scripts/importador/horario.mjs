// Horarios y entradas tal como los escribe OpenStreetMap, pasados al formato de Belanco (abre / cierra / días cerrados / precio).
// Belanco guarda UN horario por lugar (más los días cerrados), así que cuando OpenStreetMap trae horarios distintos según el día o la temporada
// se elige el más acotado: es preferible no ofrecer una hora en la que podría estar cerrado.

const SIEMPRE = { open: '00:00', close: '23:59', closed: [] };
const ORDEN = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const NUM = { Mo: 1, Tu: 2, We: 3, Th: 4, Fr: 5, Sa: 6, Su: 0 };       // como en Belanco: 0 = domingo
const MES = 'Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec';
const DIA = '(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)';
const MESDIA = `(?:${MES})(?:\\s*\\d{1,2}(?!\\d|:\\d))?`;                               // «Mar» o «Mar 30» (el «10» de «Oct 10:00» es una hora, no un día)
const FECHA = `${MESDIA}(?:\\s*-\\s*(?:${MESDIA}|\\d{1,2}(?!\\d|:\\d)))?`;             // «Mar-Oct», «Mar 30-Oct 25», «Apr 01-30»
const RE_FECHAS = new RegExp(`^(${FECHA}(?:\\s*,\\s*${FECHA})*)\\s*:?\\s*`);
const RE_DIAS = new RegExp(`^(${DIA}(?:\\s*-\\s*${DIA})?(?:\\s*,\\s*${DIA}(?:\\s*-\\s*${DIA})?)*)\\s*`);
const RE_HORAS = /^(\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}(?:\s*,\s*\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2})*)$/;
const RE_GRUPOS = new RegExp(`(?<=\\d|off|closed)\\s*,\\s*(?=${DIA}(?![a-z]))`, 'i');   // «Mo-Fr 9:00-17:00, Sa 10:00-14:00» → dos grupos
const MIN_COMUN = 180;   // si lo común a todos los días dura menos de 3 h, se usa el horario de la mayoría de los días

const aMin = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
const aHora = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

function diasDe(sel) {   // «Mo-Fr,Su» → [1,2,3,4,5,0]; los feriados (PH, SH) se ignoran; null si solo hay feriados
  const out = [];
  for (const parte of sel.split(',').map(p => p.trim())) {
    if (/^(PH|SH)/.test(parte)) continue;
    const [a, b] = parte.split('-').map(x => x.trim());
    const i = ORDEN.indexOf(a), j = b ? ORDEN.indexOf(b) : i;
    if (i < 0 || j < 0) continue;
    for (let k = i; ; k = (k + 1) % 7) { out.push(NUM[ORDEN[k]]); if (k === j) break; }
  }
  return out.length ? out : null;
}

function ventanas(txt) {   // «09:00-13:00,14:00-18:00» → [540, 1080] (de la apertura a la última hora de cierre); null si no se entiende
  let ini = Infinity, fin = -Infinity;
  for (const par of txt.split(',')) {
    const [a, b] = par.split('-').map(x => x.trim());
    if (+a.split(':')[0] > 24 || +b.split(':')[0] > 24 || +a.split(':')[1] > 59 || +b.split(':')[1] > 59) return null;
    const ma = aMin(a);
    let mb = aMin(b);
    if (mb >= 24 * 60 || mb <= ma) mb = 24 * 60 - 1;   // 24:00 o pasada la medianoche → hasta las 23:59
    ini = Math.min(ini, ma); fin = Math.max(fin, mb);
  }
  return Number.isFinite(ini) ? [ini, fin] : null;
}

// La mañana en una regla y la tarde en otra, para los mismos días: «Mo-Sa 10:00-13:00; Mo-Fr 15:00-17:30» (la iglesia del Carmen de Faro). Para la norma de OpenStreetMap la segunda reemplaza a
// la primera, pero si las horas no se pisan quien lo cargó quiso decir las dos: se toman juntas, igual que «10:00-13:00,15:00-17:30» en una sola regla. Si se pisan, reemplaza, como siempre.
const juntar = (antes, valor) => (Array.isArray(antes) && Array.isArray(valor) && (valor[0] >= antes[1] || valor[1] <= antes[0]) ? [Math.min(antes[0], valor[0]), Math.max(antes[1], valor[1])] : valor);

// Un horario que cierra de madrugada (a las 06:00 o antes) es un error de carga en OpenStreetMap, no algo que se pueda visitar (caso real: una capilla
// con «Tu 03:00-05:15»). Lo que pasa de la medianoche ya lo lleva parseHorario a las 23:59, así que esto solo atrapa rangos dentro de la madrugada.
export const horarioAbsurdo = h => !!h && aMin(h.close) <= 6 * 60;

export function parseHorario(texto) {
  if (!texto || typeof texto !== 'string') return null;
  const s = texto.replace(/"[^"]*"/g, '').split('||')[0].trim();
  if (!s) return null;
  if (/^24\/7$/i.test(s)) return { ...SIEMPRE, closed: [] };

  // Se leen las reglas en orden. Cada una puede traer fechas (temporada). Las reglas sin fechas valen para todo el año.
  const base = Array(7).fill(null);          // por día: null = sin regla, 'off' = cerrado, [abre, cierra] = abierto
  const temporadas = new Map();              // «Apr-Oct» → su propio patrón semanal (parte de lo que valía hasta ahí)
  const dichos = new Set();                  // «temporada|día» que ya nombró otra regla («» = todo el año): solo entonces la nueva puede ser la otra mitad del día
  const aplicar = (patron, dias, valor, clave) => {
    for (const d of dias) { const k = clave + '|' + d; patron[d] = dichos.has(k) ? juntar(patron[d], valor) : valor; if (clave !== undefined) dichos.add(k); }
  };
  for (const regla of s.split(';').map(r => r.trim()).filter(Boolean)) {
    let resto = regla, clave = null;
    const mf = RE_FECHAS.exec(resto);
    if (mf) {
      clave = mf[1].replace(/\s+/g, ' ');
      resto = resto.slice(mf[0].length).trim();
      if (!clave.includes('-')) continue;    // fechas sueltas (25 de diciembre…): son excepciones, no el horario normal
    }
    for (let grupo of resto.split(RE_GRUPOS).map(g => g.trim()).filter(Boolean)) {
      let dias = [0, 1, 2, 3, 4, 5, 6];
      const md = RE_DIAS.exec(grupo);
      if (md) { dias = diasDe(md[1]); grupo = grupo.slice(md[0].length).trim(); }
      if (!dias) continue;                   // solo feriados: no cambian los demás días
      let valor;
      if (/^(off|closed)$/i.test(grupo)) valor = 'off';
      else if (RE_HORAS.test(grupo)) { valor = ventanas(grupo); if (!valor) return null; }
      else continue;                         // no se entiende (sunrise, «+», semanas…): se salta esa regla
      if (clave) { if (!temporadas.has(clave)) temporadas.set(clave, [...base]); aplicar(temporadas.get(clave), dias, valor, clave); }
      else { aplicar(base, dias, valor, ''); for (const p of temporadas.values()) aplicar(p, dias, valor); }
    }
  }
  const patrones = [...temporadas.values()];
  if (!patrones.length || base.some(v => Array.isArray(v))) patrones.push(base);

  // por día: abierto si algún patrón lo abre; ventana = la más acotada entre los patrones que lo abren
  const dia = Array(7).fill(null);
  for (let d = 0; d < 7; d++) {
    const w = patrones.map(p => p[d]).filter(v => Array.isArray(v));
    if (w.length) dia[d] = [Math.max(...w.map(v => v[0])), Math.min(...w.map(v => v[1]))];
  }
  const abiertos = dia.map((v, d) => (v ? d : -1)).filter(d => d >= 0);
  if (!abiertos.length) return null;
  const closed = [0, 1, 2, 3, 4, 5, 6].filter(d => !dia[d]);

  let open = Math.max(...abiertos.map(d => dia[d][0])), close = Math.min(...abiertos.map(d => dia[d][1]));
  if (close - open < MIN_COMUN) {            // casi no hay horas en común: horario de la mayoría
    const cuenta = new Map();
    for (const d of abiertos) { const k = dia[d].join('-'); cuenta.set(k, (cuenta.get(k) || 0) + 1); }
    const largo = k => k.split('-')[1] - k.split('-')[0];
    const mejor = [...cuenta.entries()].sort((a, b) => b[1] - a[1] || largo(b[0]) - largo(a[0]))[0][0];
    [open, close] = mejor.split('-').map(Number);
  }
  if (close <= open) return null;
  return { open: aHora(open), close: aHora(close), closed };
}

// «fee» y «charge» de OpenStreetMap → { ticket, price }. price = null cuando se cobra pero no se sabe cuánto. null = no hay datos útiles.
const MONEDAS = {
  EUR: ['EUR', '€'], CZK: ['CZK', 'Kč', 'Kc'], GBP: ['GBP', '£'],
  HUF: ['HUF', 'Ft'], TRY: ['TRY', '₺', 'TL'], PLN: ['PLN', 'zł', 'zl'], RON: ['RON', 'lei', 'leu'], BAM: ['BAM', 'KM'], CHF: ['CHF', 'Fr', 'SFr'],
  DKK: ['DKK', 'kr'], SEK: ['SEK', 'kr'], NOK: ['NOK', 'kr'], ISK: ['ISK', 'kr'],
};
export function parseCobro(tags, moneda) {
  if (!tags) return null;
  const fee = String(tags.fee || '').toLowerCase().trim();
  if (fee === 'no') return { ticket: false, price: 0 };
  const charge = String(tags.charge || '').trim();
  if (fee !== 'yes' && !charge) return null;
  let price = null;
  if (charge) {
    const m = /(\d+(?:[.,]\d{1,2})?)\s*([A-Za-zÀ-ž€£₺$¥]{1,4})?/.exec(charge) || [];
    const antes = /([A-Z]{3}|€|£|₺|\$)\s*(\d+(?:[.,]\d{1,2})?)/.exec(charge);
    const num = antes ? antes[2] : m[1], mon = antes ? antes[1] : m[2];
    const propias = MONEDAS[moneda] || [moneda];
    if (num && (!mon || propias.some(x => x.toLowerCase() === mon.toLowerCase()))) price = +num.replace(',', '.');
  }
  return { ticket: true, price };
}
