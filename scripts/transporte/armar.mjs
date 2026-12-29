// v58.54 · Caminatas 4, parte A · De lo crudo (raw/transporte/<ciudad>.json) a los datos que usa la app, con el control de la ciudad.
// Un solo generador para todas las ciudades: lo único propio de una ciudad son sus ajustes (scripts/transporte/ajustes.mjs). Sin red. Ver LEEME.md.

// Los medios, en orden fijo: en los datos cada estación y cada línea guarda el índice de su medio en esta lista.
export const MEDIOS = ['metro', 'tranvia', 'tren', 'funi', 'tele', 'barco'];
export const NOMBRE_MEDIO = { metro: 'Metro', tranvia: 'Tranvía', tren: 'Tren', funi: 'Funicular', tele: 'Teleférico', barco: 'Barco' };
// Tope de peso por ciudad. Es una alarma: la ciudad que lo pasa no se escribe hasta que alguien la mira (ver LEEME.md).
export const TOPE_BYTES = 30000;
// Distancias, en metros
const UNIR_M = 250;        // dos estaciones del mismo medio y el mismo nombre a menos de esto son una sola (las dos manos de una parada)
const PARADA_NOMBRE_M = 300;   // una parada de una línea es la estación del mismo medio y el mismo nombre que esté a menos de esto
const PARADA_CERCA_M = 100;    // … o, si no hay, la estación del mismo medio que esté a menos de esto (aunque se llame distinto o no tenga nombre);
                               //   y si tampoco, la más cercana (a menos de PARADA_NOMBRE_M) cuyo nombre contiene el de la parada, o al revés
const SALTO_M = 2000, SALTO_VECES = 3, SALTO_MIN_DATOS = 4;   // v58.55: un salto «raro» entre dos paradas seguidas de un recorrido con paradas afuera (ver «Cortes»)
const MUELLE_M = 150;          // un terminal de barco sin línea a menos de esto de otro que ya entró es el mismo muelle: no se repite

// Para comparar nombres: sin mayúsculas, acentos ni signos. Valen las letras y cifras de cualquier alfabeto (griego, cirílico…), no solo las latinas.
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const metros = (a, b) => { const ky = 111320, kx = 111320 * Math.cos(((a.lat + b.lat) / 2) * Math.PI / 180); return Math.hypot((a.lat - b.lat) * ky, (a.lng - b.lng) * kx); };
const r5 = v => +(+v).toFixed(5);
const sinAcentos = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// Un paseo en barco, por cómo se llama: no es transporte (los barcos turísticos van a ser paseos con entrada, más adelante)
// («croisere» también: así está escrito en más de un terminal). Ojo: «tour» es torre en francés; solo se mira en barcos.
const TURISTICO = /\b(tours?|cruises?|sightseeing|rundfahrt(en)?|croisi?eres?|cruceros?|crocier[ae]|cruzeiros?)\b/;
const esTuristico = (...textos) => TURISTICO.test(sinAcentos(textos.filter(Boolean).join(' · ')));
// Una estación que ya no funciona, por cómo se llama o por quien la opera («ehemalige Seilbahnstation», operador «stillgelegt»)
const SIN_SERVICIO = /\b(ehemalig\w*|stillgelegt\w*|disused|abandoned|former|fuera de servicio|en desuso|dismess[ao]|desaffecte\w*|desativad[ao])\b/;
// v58.61 · Un tranvía o un tren que opera un museo, o cuya red lleva «museo» en el nombre («Bergens Tekniske Museum», «Museumslinjen»): sale unos pocos
// días al año, no es transporte. Se mira quién lo opera y su red, nunca el nombre de la parada (una parada «Museo» de la red de la ciudad sí entra).
const DE_MUSEO = /\bmuse/;
// Una playa de cargas, por cómo se llama («Estación de Mercancías», «Güterbahnhof»)
const DE_CARGAS = /\b(mercancias|freight|goods yard|guterbahnhof|rangierbahnhof|marchandises|gare de triage|scalo merci|mercadorias)\b/;
// El nombre de una estación, sin la letra del muelle («Rialto "B"» → «Rialto») ni el número de vía o de andén al final («Atocha - Vía 6», «Chamartín (Vía 3)»,
// «Canary Wharf Platforms 3 & 4», «Hauptbahnhof Gleis 1-2»): así los muelles y los andenes de una estación son una sola. «Gran Vía» no cambia: no lleva número.
// La palabra tiene que estar suelta (después de un espacio, un guion, una coma o un paréntesis): «Bolívia 3» no es «Bolí» + «vía 3».
const ANDEN = /[\s\-–—,(]+(v[ií]a|platforms?|gleis|voie|binario|and[eé]n|perron|spoor|bahnsteig)\s*\d+[a-z]?(\s*(&|\+|\/|,|-|–|y|and|und|et|e)\s*\d+[a-z]?)*\s*\)?\s*$/i;
const nombreEstacion = v => { const s = String(v || '').trim().replace(/\s*"[A-Za-z]\d?"$/, '').trim(), sin = s.replace(ANDEN, '').trim(); return sin || s; };
const menor = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const ORD = { n: 0, w: 1, r: 2 };
const porClave = (a, b) => ORD[a.k[0]] - ORD[b.k[0]] || +a.k.slice(1) - +b.k.slice(1);
// «2» antes que «10» y «T3a» antes que «T3b»: los números de línea se comparan por tramos de letras y de cifras
const natural = (a, b) => {
  const x = String(a).match(/\d+|\D+/g) || [], y = String(b).match(/\d+|\D+/g) || [];
  for (let i = 0; i < Math.min(x.length, y.length); i++) {
    const nx = /^\d/.test(x[i]), ny = /^\d/.test(y[i]);
    const c = nx && ny ? +x[i] - +y[i] || menor(x[i], y[i]) : menor(x[i], y[i]);
    if (c) return c;
  }
  return x.length - y.length;
};

// El color de una línea: solo «#rrggbb» o «#rgb» (con o sin #). Lo demás («red», dos colores juntos) queda vacío: nunca llega a la página algo sin validar.
export function colorDe(v) {
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(String(v || '').trim());
  if (!m) return '';
  const h = m[1].toLowerCase();
  return h.length === 3 ? h.replace(/./g, c => c + c) : h;
}

// Qué medio es una estación, por sus etiquetas. null: no es una estación de pasajeros.
function medioDeEstacion(t) {
  if (t.amenity === 'ferry_terminal') return 'barco';
  if (t.aerialway === 'station') return 'tele';
  if (t.railway === 'tram_stop') return 'tranvia';
  if (t.railway !== 'station' && t.railway !== 'halt') return null;
  if (t.station === 'funicular' || t.funicular === 'yes') return 'funi';
  if (/^(subway|light_rail|monorail)$/.test(t.station || '') || t.subway === 'yes' || t.light_rail === 'yes' || t.monorail === 'yes') return 'metro';
  if (t.tram === 'yes' && t.train !== 'yes') return 'tranvia';
  return 'tren';
}
// Por qué una estación no entra (o null si entra)
function fueraEstacion(t, medio) {
  if (medio === 'barco' && (t.tourism || t.attraction === 'boat_ride' || t.mooring === 'cruise' || esTuristico(t.name, t.operator))) return 'barco turístico';
  if (t.disused === 'yes' || t.abandoned === 'yes' || SIN_SERVICIO.test(sinAcentos([t.name, t.operator].filter(Boolean).join(' · ')))) return 'fuera de servicio';
  if (medio === 'tren' && t.usage === 'tourism') return 'tren turístico';
  if ((medio === 'tren' || medio === 'tranvia') && DE_MUSEO.test(sinAcentos([t.operator, t.network].filter(Boolean).join(' · ')))) return 'tren turístico';
  if (medio === 'tren' && (/^(miniature|freight)$/.test(t.station || '') || /^(freight|industrial|military|test)$/.test(t.usage || '') || DE_CARGAS.test(sinAcentos(t.name)))) return 'no es una estación de pasajeros';
  return null;
}
// Qué medio es un recorrido y, si no entra, por qué
function medioDeRuta(t) {
  const r = t.route;
  if (r === 'subway' || r === 'light_rail' || r === 'monorail') return { medio: 'metro' };
  if (r === 'tram') return { medio: 'tranvia' };
  if (r === 'funicular') return { medio: 'funi' };
  if (r === 'aerialway') return { medio: 'tele' };
  if (r === 'ferry') return t.tourism || esTuristico(t.ref, t.name) ? { medio: 'barco', motivo: 'barco turístico' } : { medio: 'barco' };
  if (r === 'train') {
    if (/(^|;)\s*commuter\s*(;|$)/.test(t.service || '') || /^(suburban|urban)$/.test(t.passenger || '')) return { medio: 'tren' };
    if (/night/.test(t.service || '')) return { medio: 'tren', motivo: 'tren nocturno' };
    return { medio: 'tren', motivo: t.service || t.passenger ? 'tren de larga distancia o regional' : 'tren sin tipo de servicio' };
  }
  return { medio: null, motivo: 'no es transporte de pasajeros' };
}
// Lo que se saca a mano: { medio, motivo, …etiqueta: valor exacto }. Vale para líneas y para estaciones.
const sacada = (ajustes, medio, t) => ((ajustes && ajustes.fuera) || []).find(a => a.medio === medio && Object.keys(a).filter(k => k !== 'medio' && k !== 'motivo').every(k => t[k] === a[k]));
// Cómo se nombra una línea: por su número; si no tiene, por lo que su nombre dice antes de los dos puntos («Funicular dos Guindais: Batalha → Ribeira»).
// v58.61 · Un funicular o un teleférico que por número lleva un código de horario («2440», «GB 2445»: así están los de Suiza) se nombra por sus puntas
// («First–Grindelwald»): el código no le dice nada a un viajero. En metro, tranvía, tren y barco el número se respeta siempre: ahí sí es la línea que se busca.
const CODIGO_HORARIO = /^([A-Za-z]{1,4}[\s.-]*)?\d{3,}$/;
export function nombreLinea(t, medio) {
  const ref = String(t.ref || '').trim(), nombre = String(t.name || '').trim(), antes = nombre.split(':')[0].trim();
  let n = ref || (nombre.includes(':') && antes.length >= 3 ? antes : nombre) || '?';
  if ((medio === 'funi' || medio === 'tele') && CODIGO_HORARIO.test(n)) { const de = nombrePunta(t.from), a = nombrePunta(t.to); if (de && a) n = `${de}–${a}`; }
  // hasta 48 letras; uno más largo se corta al final de una palabra y lo dice con «…»
  return n.length <= 48 ? n : n.slice(0, 47).replace(/\s+\S*$/, '').replace(/[\s,;:–—-]+$/, '') + '…';
}
// v58.55 · parte B · La punta de una línea como la escribe OpenStreetMap («to» y «from» del recorrido): un texto corto, o nada.
export function nombrePunta(v) { const n = String(v || '').replace(/\s+/g, ' ').trim(); return n && n.length <= 40 ? n : ''; }
// ¿Dos nombres son el mismo lugar? Iguales sin mirar mayúsculas, acentos ni signos, o todas las palabras de uno están en el otro, en cualquier orden
// («Mitte, Am Kupfergraben» y «Am Kupfergraben»; «Noisy-le-Sec-Gare» y «Gare de Noisy-le-Sec»). Vale porque se comparan la punta y una parada del MISMO recorrido.
function mismoLugar(a, b) {
  const x = norm(a).split(' ').filter(Boolean), y = norm(b).split(' ').filter(Boolean);
  return !!x.length && !!y.length && (x.every(w => y.includes(w)) || y.every(w => x.includes(w)));
}
// Hacia dónde va una secuencia guardada S (estaciones por número), en sus dos sentidos: [hacia el final, hacia el principio]. Cada uno es
//   null       la punta es la estación del extremo (lo más común: una línea que entra entera en la ciudad);
//   [nombres]  las puntas que dice OpenStreetMap, cuando no son esa estación: la secuencia está cortada por la caja de la ciudad (el RER A de París se
//              guarda hasta «Saint-Maur Créteil» y va a «Boissy-Saint-Léger») o termina en un lazo. Vacío: no se sabe, y no se dice dirección.
// Cuentan solo los recorridos que hacen esa secuencia entera, al derecho o al revés: uno más corto no llega a todas sus estaciones. Si un sentido no
// tiene recorrido cargado, se usa de dónde sale el otro («from»). Un recorrido entero (sin paradas fuera de la caja) que no dice su punta, o que dice
// la del otro extremo (el dato se contradice), termina en su última parada.
const EXTREMO = Symbol('extremo');
function puntasDe(S, recs, estaciones) {
  const igual = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  const inv = [...S].reverse(), nomFin = estaciones[S[S.length - 1]].nombre, nomIni = estaciones[S[0]].nombre;
  const que = (dice, entera, aca, alla) => (dice && mismoLugar(dice, aca) ? EXTREMO : dice && !(entera && mismoLugar(dice, alla)) ? dice : entera ? EXTREMO : null);
  const fin = [], ini = [], finResp = [], iniResp = [];
  const suma = (arr, x) => { if (x && !arr.some(y => y === x || (typeof x === 'string' && typeof y === 'string' && norm(x) === norm(y)))) arr.push(x); };
  for (const r of recs) {
    const der = igual(r.s, S), rev = !der && igual(r.s, inv);
    if (!der && !rev) continue;
    const aca = der ? nomFin : nomIni, alla = der ? nomIni : nomFin;   // «acá» es donde termina este recorrido
    suma(der ? fin : ini, que(r.to, r.entera, aca, alla));
    suma(der ? iniResp : finResp, que(r.from, r.entera, alla, aca));
  }
  const cod = (arr, resp, nom) => {
    const a = arr.length ? arr : resp;
    if (a.length === 1 && a[0] === EXTREMO) return null;
    return a.map(x => (x === EXTREMO ? nom : x)).filter(Boolean).filter((x, i, l) => l.findIndex(y => norm(y) === norm(x)) === i).sort(menor);
  };
  return [cod(fin, finResp, nomFin), cod(ini, iniResp, nomIni)];
}
// Qué recorridos son la misma línea: mismo medio y mismas palabras en el número (o en el nombre, si no tiene número), en cualquier orden. Así la ida y la
// vuelta son una línea aunque el número cambie con el sentido («U PSB-BRA», «U BRA-PSB») o no haya número. La red no cuenta: muchas veces la dice un solo sentido.
export function claveLinea(medio, t) {
  const texto = sinAcentos(t.ref || t.name || '?');
  return medio + '\n' + texto.split(/[\s:→>=<\-–—]+/).filter(Boolean).sort().join(' ');
}
const queRuta = t => `${t.route} ${[t.ref, t.name].filter(Boolean).join(' · ') || '(sin nombre)'}`.slice(0, 110);

// La etiqueta de la ciudad para los tramos en transporte: metro, tranvía, ómnibus y barco regular, los que tenga y en ese orden (tren, funicular y
// teleférico no entran: llevan a un punto, no recorren la ciudad). «Tener» es tener al menos ETIQUETA_MIN estaciones (o paradas) en la mitad central de
// la ciudad: un tranvía que solo pasa por el borde (Londres) o una lancha en la desembocadura (Oporto) no es cómo se mueve ahí un viajero.
// El barco, además, tiene que pesar al lado del metro y el tranvía (un terminal cada BARCO_CADA estaciones, o más): Londres tiene barco por el río,
// pero no es cómo se mueve ahí un viajero; Venecia y Hallstatt, sí.
// n = { metro, tranvia, bus, barco }: cuántas hay en la mitad central. '' si no hay nada: la app dice «transporte público».
export const ETIQUETA_MIN = 3, CENTRO = 0.5, BARCO_CADA = 4;
export function etiquetaDe(n) {
  const hay = [];
  if (n.metro >= ETIQUETA_MIN) hay.push('metro');
  if (n.tranvia >= ETIQUETA_MIN) hay.push('tranvía');
  if (n.bus >= ETIQUETA_MIN) hay.push('ómnibus');
  if (n.barco >= ETIQUETA_MIN && n.barco * BARCO_CADA >= (n.metro || 0) + (n.tranvia || 0)) hay.push('barco');
  if (hay.length < 2) return hay.join('');
  const ultimo = hay[hay.length - 1];
  return hay.slice(0, -1).join(', ') + (/^h?[oó]/i.test(ultimo) ? ' u ' : ' o ') + ultimo;
}

// crudo (lo que deja reducirTransporte) + ajustes de la ciudad → { datos, control }.
//   datos:   { v: 1, o: [lat, lng], e: [[medio, nombre, dLat, dLng]], l: [[medio, número, color, [secuencias de estaciones], (puntas, si no son las estaciones de los extremos)]], bus: cantidad de paradas de ómnibus, (p: [nombres de puntas]) }
//            el lugar de una estación es o + [dLat, dLng] / 100000 (enteros: pesa menos que dos números con decimales y conserva los 5 decimales)
//   control: { medios: { metro: { est, lineas }, … }, sinLinea: { medio: n }, centro: { metro, tranvia, bus, barco }, bus, descartes: [{ que, motivo, n }],
//              saltos: [{ linea, de, a, km, normal, fuera, cortado, (motivo) }], bytes, etiqueta }
export function armarTransporte(crudo, ajustes = {}) {
  const descartes = new Map();
  const descarta = (que, motivo) => { const k = que + '\n' + motivo, d = descartes.get(k); if (d) d.n++; else descartes.set(k, { que, motivo, n: 1 }); };

  // 1. Estaciones de OpenStreetMap, unidas por medio y nombre
  const est = [];   // { medio, nombre, nm, lat, lng, pts: [{lat,lng}], lineas: Set }
  const nueva = (medio, nombre, p, publico = false, creada = false) => { const e = { medio, nombre, nm: norm(nombre), lat: p.lat, lng: p.lng, pts: [p], lineas: new Set(), publico, creada }; est.push(e); return e; };
  for (const x of [...(crudo.est || [])].sort(porClave)) {
    const t = x.t || {}, medio = medioDeEstacion(t);
    if (!medio) continue;
    const nombre = nombreEstacion(t.name), publico = t.public_transport === 'station';
    const a = sacada(ajustes, medio, t), motivo = a ? a.motivo : fueraEstacion(t, medio);
    if (motivo) { descarta(`estación ${nombre || '(sin nombre)'}`, motivo); continue; }
    const p = { lat: x.lat, lng: x.lng }, nm = norm(nombre);
    const igual = nm && est.find(e => e.medio === medio && e.nm === nm && metros(e, p) <= UNIR_M);
    if (igual) { igual.pts.push(p); igual.lat = igual.pts.reduce((s, q) => s + q.lat, 0) / igual.pts.length; igual.lng = igual.pts.reduce((s, q) => s + q.lng, 0) / igual.pts.length; igual.publico = igual.publico || publico; }
    else nueva(medio, nombre, p, publico);
  }
  // Una parada de una línea → su estación (o una nueva, si OpenStreetMap no tiene la estación)
  const estacionDe = (medio, lat, lng, crudoNombre) => {
    const nombre = nombreEstacion(crudoNombre), p = { lat, lng }, nm = norm(nombre);
    let mejor = null, d = Infinity;
    if (nm) for (const e of est) if (e.medio === medio && e.nm === nm) { const m = metros(e, p); if (m <= PARADA_NOMBRE_M && m < d) { mejor = e; d = m; } }
    if (!mejor) for (const e of est) if (e.medio === medio) { const m = metros(e, p); if (m <= PARADA_CERCA_M && m < d) { mejor = e; d = m; } }
    // … o la más cercana cuyo nombre contiene todas las palabras del de la parada, o al revés («Atocha» es «Atocha-Cercanías»), a la misma distancia que por nombre.
    // Solo entre las estaciones de OpenStreetMap: dos paradas de una línea con un nombre contenido en el otro («Graça», «Rua da Graça») son dos paradas.
    if (!mejor && nm) {
      const mias = nm.split(' ');
      for (const e of est) if (e.medio === medio && e.nm && !e.creada) {
        const suyas = e.nm.split(' '), [corta, larga] = mias.length <= suyas.length ? [mias, suyas] : [suyas, mias];
        if (!corta.every(w => larga.includes(w))) continue;
        const m = metros(e, p); if (m <= PARADA_NOMBRE_M && m < d) { mejor = e; d = m; }
      }
    }
    // v58.61 · La estación está en OpenStreetMap pero sin nombre, y la parada de la línea sí lo tiene (o es la punta del recorrido): toma ese nombre.
    if (mejor && !mejor.nombre && nombre) { mejor.nombre = nombre; mejor.nm = nm; }
    return mejor || nueva(medio, nombre, p, false, true);
  };

  // 2. Líneas: los recorridos que entran, juntados por medio, número y red
  const lineas = new Map();   // clave → { medio, ref, red, color, secs: [[estaciones]] }
  for (const x of [...(crudo.rutas || [])].sort(porClave)) {
    const t = x.t || {}, m = medioDeRuta(t);
    if (!m.medio) continue;
    const sinNada = !String(t.ref || '').trim() && !String(t.name || '').trim();   // sin número ni nombre no hay cómo nombrarla ni saber si dos recorridos son la misma
    const a = sacada(ajustes, m.medio, t), motivo = a ? a.motivo : m.motivo || (sinNada ? 'sin número ni nombre' : (x.p || []).length < 2 ? 'sin paradas en la ciudad' : null);
    if (motivo) { descarta(queRuta(t), motivo); continue; }
    const sec = [];
    // v58.61 · Una parada sin nombre en la punta de un recorrido ENTERO (sin paradas fuera de la caja) y que no es un lazo toma el nombre de esa punta
    // («from» o «to» del recorrido): en los teleféricos de montaña la estación de arriba muchas veces no tiene nombre. Las del medio quedan sin nombre.
    const P = x.p, pri = P[0], ult = P[P.length - 1];
    const conPuntas = !(x.fuera > 0) && t.roundtrip !== 'yes' && metros({ lat: pri[0], lng: pri[1] }, { lat: ult[0], lng: ult[1] }) > PARADA_CERCA_M;
    P.forEach(([lat, lng, nombre], i) => {
      const n = nombre || (conPuntas ? (i === 0 ? nombrePunta(t.from) : i === P.length - 1 ? nombrePunta(t.to) : '') : '');
      const e = estacionDe(m.medio, lat, lng, n); if (sec[sec.length - 1] !== e) sec.push(e);
    });
    if (sec.length < 2) { descarta(queRuta(t), 'sin paradas en la ciudad'); continue; }
    const k = claveLinea(m.medio, t);
    if (!lineas.has(k)) lineas.set(k, { medio: m.medio, ref: nombreLinea(t, m.medio), color: '', secs: [], rec: [], crudos: [] });
    const l = lineas.get(k);
    if (!l.color) l.color = colorDe(t.colour);
    l.crudos.push({ sec, to: nombrePunta(t.to), from: nombrePunta(t.from), fuera: x.fuera > 0 ? x.fuera : 0, lazo: t.roundtrip === 'yes' });   // v58.55: hacia dónde va (para la «dirección» del tramo)
  }

  // 2b. Cortes (v58.55, revisión del 26/12/2026). Lo crudo dice cuántas paradas de un recorrido quedaron fuera de la caja, pero no dónde: si la línea
  // sale de la ciudad y vuelve a entrar, las dos estaciones de los bordes quedan seguidas (el C-7 de Madrid unía Ramón y Cajal con Pozuelo: 10 km y 12
  // paradas afuera) y la app contaría «1 parada». En un recorrido con paradas afuera, un salto de más de SALTO_M y de más de SALTO_VECES lo normal en esa
  // línea (la mediana de sus saltos; con menos de SALTO_MIN_DATOS, la del medio en la ciudad) se corta: quedan dos recorridos. Antes callar que inventar.
  // Un salto así que es de verdad (un puente, un tramo sin paradas) se confirma a mano en ajustes.mjs («seguidas», con su motivo). El control los lista todos.
  const saltos = new Map();
  const mediana = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
  const saltosDe = sec => sec.slice(1).map((e, i) => metros(sec[i], e)), delMedio = new Map();
  for (const l of lineas.values()) { l.saltos = l.crudos.flatMap(c => saltosDe(c.sec)); delMedio.set(l.medio, [...(delMedio.get(l.medio) || []), ...l.saltos]); }
  const confirmada = (l, a, b) => ((ajustes && ajustes.seguidas) || []).find(x => x.medio === l.medio && x.ref === l.ref && Array.isArray(x.entre) && x.entre.length === 2
    && [norm(x.entre[0]), norm(x.entre[1])].sort().join('\n') === [a.nm, b.nm].sort().join('\n'));
  for (const l of lineas.values()) {
    const base = l.saltos.length >= SALTO_MIN_DATOS ? l.saltos : delMedio.get(l.medio).length >= SALTO_MIN_DATOS ? delMedio.get(l.medio) : null, normal = base ? mediana(base) : 0;
    for (const c of l.crudos) {
      const piezas = [[c.sec[0]]];
      for (let i = 1; i < c.sec.length; i++) {
        const a = c.sec[i - 1], b = c.sec[i], m = metros(a, b);
        let corta = false;
        if (c.fuera > 0 && normal > 0 && m > SALTO_M && m > SALTO_VECES * normal) {
          const conf = confirmada(l, a, b), [x, y] = menor(a.nombre, b.nombre) <= 0 ? [a, b] : [b, a], k = l.medio + '\n' + l.ref + '\n' + x.nombre + '\n' + y.nombre, ya = saltos.get(k);
          corta = !conf;
          if (ya) ya.fuera = Math.max(ya.fuera, c.fuera);
          else saltos.set(k, { linea: `${NOMBRE_MEDIO[l.medio]} ${l.ref}`.trim(), de: x.nombre, a: y.nombre, km: Math.round(m / 100) / 10, normal: Math.round(normal / 100) / 10, fuera: c.fuera, cortado: corta, ...(conf ? { motivo: conf.motivo } : {}) });
        }
        if (corta) piezas.push([b]); else piezas[piezas.length - 1].push(b);
      }
      // un pedazo de una sola estación también se guarda: así esa estación sigue mostrando la línea (no sirve para viajar: la app pide dos o más)
      for (const sec of piezas) { l.secs.push(sec); l.rec.push({ sec, to: c.to, from: c.from, entera: !(c.fuera > 0), lazo: c.lazo }); }
    }
  }

  // 3. Qué estaciones quedan: las que tienen línea y las que tienen nombre. Un terminal de barco sin línea entra solo donde el barco es transporte de la
  // ciudad (hay ETIQUETA_MIN terminales con línea en la mitad central), si OpenStreetMap dice que es de transporte público, tiene nombre y no está pegado
  // a otro que ya entró: en Venecia varias líneas de vaporetto no tienen anotadas sus paradas, y sin esto esos muelles no aparecerían.
  for (const l of lineas.values()) for (const s of l.secs) for (const e of s) e.lineas.add(l);
  const caja = crudo.caja || {}, hayCaja = ['s', 'w', 'n', 'e'].every(k => Number.isFinite(caja[k]));
  const centroLL = hayCaja ? { lat: (caja.s + caja.n) / 2, lng: (caja.w + caja.e) / 2 } : null, radio = hayCaja ? (caja.n - caja.s) / 2 * 111320 / 1.08 : 0;   // la caja lleva 8 % de margen (cajaDe)
  const central = p => !!centroLL && metros(centroLL, p) <= radio * CENTRO;
  const barcos = est.filter(e => e.medio === 'barco' && e.lineas.size), barcoEsTransporte = barcos.filter(central).length >= ETIQUETA_MIN;
  for (const e of est) if (e.medio === 'barco' && !e.lineas.size) {
    if (barcoEsTransporte && e.publico && e.nombre && !barcos.some(b => metros(b, e) <= MUELLE_M)) { e.suelto = true; barcos.push(e); }
    else descarta(`estación ${e.nombre || '(sin nombre)'}`, 'terminal de barco sin línea');
  }
  const quedan = est.filter(e => e.lineas.size || e.suelto || (e.nombre && e.medio !== 'barco'))
    .sort((a, b) => MEDIOS.indexOf(a.medio) - MEDIOS.indexOf(b.medio) || menor(a.nombre, b.nombre) || a.lat - b.lat || a.lng - b.lng);
  const idx = new Map(quedan.map((e, i) => [e, i]));

  // 4. Secuencias de cada línea. Cada recorrido de OpenStreetMap va en UN sentido. Se guardan los recorridos máximos de cada sentido (uno contenido en
  // otro del mismo sentido no se repite), y cada uno lleva si además se viaja al revés (v58.55, revisión del 26/12/2026; antes se guardaba uno solo
  // por par y la app lo recorría en los dos sentidos: el S41 de Berlín, que gira en sentido horario, salía para ir al revés, y en el Metro 10 de París
  // mandaba a esperar en un andén por donde el tren pasa solo en el otro sentido). Se viaja al revés si:
  //   · está cargado el recorrido inverso, igual (lo normal: ida y vuelta por las mismas estaciones; se guarda uno solo de los dos); o
  //   · ningún recorrido de la línea va para el otro lado (OpenStreetMap cargó un solo sentido para los dos: pasa en funiculares y teleféricos),
  //     salvo que sea un lazo (termina donde empieza, o dice roundtrip=yes): un lazo con un solo recorrido se viaja en un solo sentido.
  // Si la vuelta está cargada pero con otras paradas, cada recorrido vale solo en su sentido.
  const dentroDe = (corta, larga) => { for (let i = 0; i + corta.length <= larga.length; i++) if (corta.every((v, j) => larga[i + j] === v)) return true; return false; };
  const igualS = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  // ¿«r» pasa por estaciones de «q» en el orden contrario? (más veces hacia atrás que hacia adelante)
  const opuesta = (r, q) => {
    const pos = new Map(); q.forEach((v, i) => { if (!pos.has(v)) pos.set(v, i); });
    let sube = 0, baja = 0, ant = null;
    for (const v of r) { if (!pos.has(v)) continue; const p = pos.get(v); if (ant !== null) { if (p > ant) sube++; else if (p < ant) baja++; } ant = p; }
    return baja > sube;
  };
  const NO = Symbol('no se viaja en ese sentido');
  const L = [...lineas.values()].filter(l => l.secs.length).sort((a, b) => MEDIOS.indexOf(a.medio) - MEDIOS.indexOf(b.medio) || natural(a.ref, b.ref)).map(l => {
    const recs = l.rec.map(r => ({ ...r, s: r.sec.map(e => idx.get(e)) })).sort((a, b) => menor(a.to, b.to) || menor(a.from, b.from) || (a.entera ? 0 : 1) - (b.entera ? 0 : 1));   // el orden de lo crudo no cuenta
    const crudas = l.secs.map(s => s.map(e => idx.get(e)));
    const todas = [...crudas].sort((a, b) => b.length - a.length);   // estable: a igual largo, el orden de los recorridos
    const maximas = [];
    for (const s of todas) if (!maximas.some(q => dentroDe(s, q))) maximas.push(s);
    const quedanS = [], vuelta = new Map();
    for (const q of maximas) {
      if (quedanS.some(k => vuelta.get(k) && dentroDe(q, [...k].reverse()))) continue;   // es la vuelta (o parte de la vuelta) de una que ya se viaja en los dos sentidos
      const inv = [...q].reverse(), lazo = q[0] === q[q.length - 1] || recs.some(r => r.lazo && igualS(r.s, q));
      vuelta.set(q, q.length < 2 || crudas.some(r => igualS(r, inv)) || (!lazo && !crudas.some(r => opuesta(r, q))));
      quedanS.push(q);
    }
    quedanS.sort((a, b) => b.length - a.length || menor(a.join(','), b.join(',')) || 0);
    return [MEDIOS.indexOf(l.medio), l.ref, l.color, quedanS, quedanS.flatMap(S => { const [fin, ini] = puntasDe(S, recs, quedan); return [fin, vuelta.get(S) ? ini : NO]; })];
  });
  // v58.55: las puntas (ver puntasDe) se guardan compactas, por el tope de peso: los nombres una sola vez en «p», y en cada línea, por secuencia, dos valores
  // (hacia el final, hacia el principio): 0 = la estación del extremo; n = p[n - 1]; [n, m] = varias; [] = no se sabe; -1 (solo hacia el principio) = la
  // secuencia no se viaja al revés. Una línea que es toda 0 no lleva nada.
  const P = [...new Set(L.flatMap(l => l[4]).filter(Array.isArray).flat())].sort(menor), nP = new Map(P.map((n, i) => [n, i + 1]));
  for (const l of L) {
    const c = l[4].map(x => (x === NO ? -1 : x === null ? 0 : x.length === 1 ? nP.get(x[0]) : x.map(n => nP.get(n))));
    if (c.every(v => v === 0)) l.length = 4; else l[4] = c;
  }

  const o = quedan.length ? [r5(Math.min(...quedan.map(e => e.lat))), r5(Math.min(...quedan.map(e => e.lng)))] : [0, 0];
  const datos = { v: 1, o, e: quedan.map(e => [MEDIOS.indexOf(e.medio), e.nombre, Math.max(0, Math.round((e.lat - o[0]) * 1e5)), Math.max(0, Math.round((e.lng - o[1]) * 1e5))]), l: L, bus: (crudo.bus || []).length };
  if (P.length) datos.p = P;
  // cuántas estaciones de cada medio de la etiqueta (y paradas de ómnibus) están en la mitad central de la ciudad
  const centro = { metro: 0, tranvia: 0, bus: (crudo.bus || []).filter(b => central({ lat: b[1], lng: b[2] })).length, barco: 0 };
  for (const e of quedan) if (e.medio in centro && central(e)) centro[e.medio]++;
  const medios = {}, sinLinea = {};
  for (const m of MEDIOS) medios[m] = { est: quedan.filter(e => e.medio === m).length, lineas: L.filter(l => MEDIOS[l[0]] === m).length };
  for (const e of quedan) if (!e.lineas.size) sinLinea[e.medio] = (sinLinea[e.medio] || 0) + 1;
  const control = { medios, sinLinea, centro, bus: datos.bus, descartes: [...descartes.values()].sort((a, b) => menor(a.motivo, b.motivo) || menor(a.que, b.que)),
    saltos: [...saltos.values()].sort((a, b) => menor(a.linea, b.linea) || menor(a.de, b.de) || menor(a.a, b.a)),
    bytes: Buffer.byteLength(JSON.stringify(datos)), etiqueta: etiquetaDe(centro) };
  return { datos, control };
}
