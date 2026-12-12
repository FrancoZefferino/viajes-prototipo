// Horarios y entradas tal como los escribe OpenStreetMap, pasados al formato de Belanco (abre / cierra / días cerrados / precio).
// Belanco guarda UN horario por lugar (más los días cerrados), así que cuando OpenStreetMap trae horarios distintos según el día o la temporada
// se elige el más acotado: es preferible no ofrecer una hora en la que podría estar cerrado.

const SIEMPRE = { open: '00:00', close: '23:59', closed: [] };
const ORDEN = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const NUM = { Mo: 1, Tu: 2, We: 3, Th: 4, Fr: 5, Sa: 6, Su: 0 };       // como en Belanco: 0 = domingo
const MES = 'Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec';
const DIA = '(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)';
const RE_MESES = new RegExp(`^(?:(?:${MES})(?:\\s*-\\s*(?:${MES}))?\\s*,?\\s*)+:\\s*`);
const RE_DIAS = new RegExp(`^(${DIA}(?:\\s*-\\s*${DIA})?(?:\\s*,\\s*${DIA}(?:\\s*-\\s*${DIA})?)*)\\s*`);
const RE_HORAS = /^(\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}(?:\s*,\s*\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2})*)$/;
const MIN_COMUN = 180;   // si lo común a todos los días dura menos de 3 h, se usa el horario de la mayoría de los días

const aMin = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
const aHora = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

function diasDe(sel) {   // «Mo-Fr,Su» → [1,2,3,4,5,0]; null si es una regla de feriados (PH, SH)
  const out = [];
  for (const parte of sel.split(',').map(p => p.trim())) {
    if (/PH|SH/.test(parte)) return null;
    const [a, b] = parte.split('-').map(x => x.trim());
    const i = ORDEN.indexOf(a), j = b ? ORDEN.indexOf(b) : i;
    for (let k = i; ; k = (k + 1) % 7) { out.push(NUM[ORDEN[k]]); if (k === j) break; }
  }
  return out;
}

function ventanas(txt) {   // «09:00-13:00,14:00-18:00» → [540, 1080] (de la apertura a la última hora de cierre); null si no se entiende
  let ini = Infinity, fin = -Infinity;
  for (const par of txt.split(',')) {
    const [a, b] = par.split('-').map(x => x.trim());
    let ma = aMin(a), mb = aMin(b);
    if (+a.split(':')[0] > 24 || +b.split(':')[0] > 24 || +a.split(':')[1] > 59 || +b.split(':')[1] > 59) return null;
    if (mb >= 24 * 60 || mb <= ma) mb = 24 * 60 - 1;   // 24:00 o pasada la medianoche → hasta las 23:59
    ini = Math.min(ini, ma); fin = Math.max(fin, mb);
  }
  return Number.isFinite(ini) ? [ini, fin] : null;
}

export function parseHorario(texto) {
  if (!texto || typeof texto !== 'string') return null;
  const s = texto.replace(/"[^"]*"/g, '').split('||')[0].trim();
  if (!s) return null;
  if (/^24\/7$/i.test(s)) return { ...SIEMPRE, closed: [] };

  const base = Array(7).fill(null);          // por día: null = sin regla, 'off' = cerrado, [abre, cierra] = abierto
  const estaciones = [];                     // reglas con meses: cada una se evalúa sobre la base
  for (let regla of s.split(';').map(r => r.trim()).filter(Boolean)) {
    const deTemporada = RE_MESES.test(regla);
    regla = regla.replace(RE_MESES, '').trim();
    let dias = [0, 1, 2, 3, 4, 5, 6];
    const md = RE_DIAS.exec(regla);
    if (md) { dias = diasDe(md[1]); regla = regla.slice(md[0].length).trim(); }
    if (!dias) continue;                     // feriados: no cambian los demás días
    let valor;
    if (/^(off|closed)$/i.test(regla)) valor = 'off';
    else if (RE_HORAS.test(regla)) { valor = ventanas(regla); if (!valor) return null; }
    else continue;                           // no se entiende (sunrise, «+», semanas…): se salta esa regla
    if (deTemporada) estaciones.push({ dias, valor });
    else for (const d of dias) base[d] = valor;
  }
  const patrones = estaciones.length ? estaciones.map(e => { const p = [...base]; for (const d of e.dias) p[d] = e.valor; return p; }) : [base];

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
    const mejor = [...cuenta.entries()].sort((a, b) => b[1] - a[1] || (b[0].split('-')[1] - b[0].split('-')[0]) - (a[0].split('-')[1] - a[0].split('-')[0]))[0][0];
    [open, close] = mejor.split('-').map(Number);
  }
  if (close <= open) return null;
  return { open: aHora(open), close: aHora(close), closed };
}

// «fee» y «charge» de OpenStreetMap → { ticket, price }. price = null cuando se cobra pero no se sabe cuánto. null = no hay datos útiles.
const MONEDAS = { EUR: ['EUR', '€'], CZK: ['CZK', 'Kč', 'Kc'], GBP: ['GBP', '£'] };
export function parseCobro(tags, moneda) {
  if (!tags) return null;
  const fee = String(tags.fee || '').toLowerCase().trim();
  if (fee === 'no') return { ticket: false, price: 0 };
  const charge = String(tags.charge || '').trim();
  if (fee !== 'yes' && !charge) return null;
  let price = null;
  if (charge) {
    const m = /(\d+(?:[.,]\d{1,2})?)\s*([A-Za-zÀ-ž€£]{1,4})?/.exec(charge) || [];
    const antes = /([A-Z]{3}|€|£)\s*(\d+(?:[.,]\d{1,2})?)/.exec(charge);
    const num = antes ? antes[2] : m[1], mon = antes ? antes[1] : m[2];
    const propias = MONEDAS[moneda] || [moneda];
    if (num && (!mon || propias.some(x => x.toLowerCase() === mon.toLowerCase()))) price = +num.replace(',', '.');
  }
  return { ticket: true, price };
}
