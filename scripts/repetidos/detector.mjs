// v58.69 · Encuentra pares de lugares de una ciudad que se parecen tanto que alguien los tiene que mirar: ¿son la misma visita? (ver LEEME.md de esta carpeta).
// Es puro y sin red. Con lo publicado alcanza para lo más obvio (la misma página de Wikipedia, el mismo punto, el mismo nombre); el mismo lugar cargado en dos
// idiomas o el museo que ocupa un palacio se encuentran con lo que dice Wikidata, que baja la etapa «relaciones» del importador (raw/rel/<ciudad>.json).
// No decide nada: lo que encuentra se mira y se anota en lista.mjs (es la misma visita) o en distintos.mjs (no lo es).
import { REPETIDOS, idCompleto } from './lista.mjs';
import { DISTINTOS } from './distintos.mjs';

// Metros: el mismo punto · el mismo nombre · un nombre dentro del otro · una relación de Wikidata
export const RADIO = { punto: 10, nombre: 400, dentro: 150, relacion: 150 };
const metros = (a, b) => { const r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lng - a.lng) * r / 2) ** 2; return 12742000 * Math.asin(Math.sqrt(x)); };
const limpio = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// Palabras que llevan muchos lugares distintos: no sirven para decir que dos son el mismo
const COMUNES = new Set(('de del la las el los en y a al da do dos das di della delle dei degli il lo le les du des of the and et und der die das den dem am im zu zum zur van het een ter ten in on at '
  + 'san santa santo saint sankt st sint sv sveti sveta iglesia igreja chiesa church kirche eglise kerk kirke kyrka kostel kosciol basilica basilique basilika catedral cathedral cattedrale dom duomo '
  + 'capilla cappella chapelle chapel kapelle monasterio monastery kloster convento abadia abbaye abbey sinagoga cementerio palacio palace palazzo palais palast palac castillo castello castle chateau schloss zamek '
  + 'museo museum musee muzeum muzej muzeul museu galeria gallery arte arts art historia history teatro casa house haus huis maison ayuntamiento town hall plaza square platz piazza place praca mercado calle '
  + 'torre tower turm tour puerta arco puente bridge brucke pont ponte parque park parc jardin jardines jardins garden gardens garten fuente estatua monumento '
  + 'ciudad city nacional national real royal viejo vieja old nuevo nueva new gran grand').split(' '));
const propias = (nombre, fuera) => [...new Set(limpio(nombre).split(' ').filter(p => p.length >= 3 && !COMUNES.has(p) && !fuera.has(p)))].sort();

// Lo que dice Wikidata (raw/rel): relaciones que suelen ser la misma visita y señas que solo comparten dos fichas del mismo objeto
const REL = { P276: 'está en', P361: 'es parte de', P527: 'tiene como parte', P466: 'lo ocupa', P460: 'es el mismo que', P1382: 'coincide en parte con' };
const SENA = { P402: 'el mismo dibujo en OpenStreetMap', P10689: 'el mismo dibujo en OpenStreetMap', P11693: 'el mismo nodo de OpenStreetMap', P373: 'la misma carpeta de Commons' };

// lugares: [{ id, name, wiki, lat, lng, cat? }] de UNA ciudad. ciudad y pais: sus palabras no cuentan («Museo de Toledo» y «Catedral de Toledo» no se parecen).
// wikidata (opcional): el archivo raw/rel/<ciudad>.json. → [{ a, b, metros, por: [motivos] }]
export function parecidos(lugares, { ciudad = '', pais = '', wikidata = null } = {}) {
  const fuera = new Set(limpio(ciudad + ' ' + pais).split(' ')), W = wikidata || { q: {}, n: {}, mano: {} }, out = [];
  const L = lugares.filter(i => i.cat !== 'paseo').map(i => {
    const q = /^wd-Q/.test(i.id) ? i.id.slice(3) : (W.mano && W.mano[i.id]) || null, w = (q && W.q[q]) || { rel: [], id: {} };
    return { i, q, rel: w.rel, sena: w.id, p: propias(i.name, fuera), nombres: new Set([i.name, ...((q && W.n[q]) || [])].map(limpio)) };
  });
  for (let x = 0; x < L.length; x++) for (let y = x + 1; y < L.length; y++) {
    const a = L[x], b = L[y], m = Math.round(metros(a.i, b.i)), por = [];
    if (a.i.wiki && a.i.wiki === b.i.wiki) por.push('la misma página de Wikipedia');
    if (m <= RADIO.punto) por.push(`en el mismo punto (a ${m} m)`);
    if (a.p.length && b.p.length) {
      const [c, l] = a.p.length <= b.p.length ? [a.p, b.p] : [b.p, a.p], todas = c.every(z => l.includes(z));
      if (todas && c.length === l.length && m <= RADIO.nombre) por.push(`el mismo nombre («${c.join(' ')}») a ${m} m`);
      else if (todas && m <= RADIO.dentro) por.push(`un nombre dentro del otro («${c.join(' ')}») a ${m} m`);
    }
    if (wikidata) {
      if (a.q && a.q === b.q) por.push('el mismo número de Wikidata');
      if (m <= RADIO.relacion) for (const [u, v] of [[a, b], [b, a]]) for (const [p, q] of u.rel) if (v.q && q === v.q && REL[p]) por.push(`«${u.i.name}» ${REL[p]} «${v.i.name}»`);
      for (const p of Object.keys(SENA)) if (a.sena[p] && b.sena[p] && a.sena[p].some(z => b.sena[p].includes(z))) por.push(SENA[p]);
      if (m <= RADIO.nombre) { const n = [...a.nombres].find(z => z.length >= 6 && b.nombres.has(z)); if (n) por.push(`comparten el nombre «${n}»`); }
    }
    if (por.length) out.push({ a: a.i.id, b: b.i.id, metros: m, por });
  }
  return out;
}

// Los parecidos de una ciudad que todavía nadie anotó en lista.mjs ni en distintos.mjs. Si uno de los dos ya está escondido en otro lugar, el par que vale es con ese otro.
export function sinMirar(id, lugares, { name = '', country = '' } = {}, wikidata = null, { lista = REPETIDOS, distintos = DISTINTOS } = {}) {
  const de = new Map((lista[id] || []).flatMap(g => ['igual', 'adentro', 'noEs'].flatMap(c => Object.keys(g[c] || {}).map(o => [idCompleto(o), idCompleto(g.queda)]))));
  const ya = new Set((distintos[id] || []).flatMap(([a, b]) => [idCompleto(a) + '|' + idCompleto(b), idCompleto(b) + '|' + idCompleto(a)]));
  return parecidos(lugares, { ciudad: name, pais: country, wikidata }).filter(p => !de.has(p.a) && !de.has(p.b) && !ya.has(p.a + '|' + p.b));
}
