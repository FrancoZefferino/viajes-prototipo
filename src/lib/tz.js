// =====================================================================
// ZONAS HORARIAS: cada ciudad tiene su zona IANA; las horas de las reservas son hora de allá.
// Para medir cuánto falta o si un traslado es posible, la hora de cada ciudad se pasa a un instante absoluto (milisegundos),
// que vale igual desde Uruguay, París o Londres. Para mostrar se sigue usando la hora local de la ciudad.
// =====================================================================
export const TZ = { paris: 'Europe/Paris', roma: 'Europe/Rome', londres: 'Europe/London', madrid: 'Europe/Madrid', barcelona: 'Europe/Madrid', venecia: 'Europe/Rome', berlin: 'Europe/Berlin',
  praga: 'Europe/Prague', viena: 'Europe/Vienna', lisboa: 'Europe/Lisbon', munich: 'Europe/Berlin',
  milan: 'Europe/Rome', niza: 'Europe/Paris', salzburgo: 'Europe/Vienna',
  // v57.1 · 49 ciudades más
  amsterdam: 'Europe/Amsterdam', florencia: 'Europe/Rome', budapest: 'Europe/Budapest', estambul: 'Europe/Istanbul', edimburgo: 'Europe/London', atenas: 'Europe/Athens',
  sevilla: 'Europe/Madrid', oporto: 'Europe/Lisbon', copenhague: 'Europe/Copenhagen', estocolmo: 'Europe/Stockholm', cracovia: 'Europe/Warsaw', dubrovnik: 'Europe/Zagreb',
  dublin: 'Europe/Dublin', brujas: 'Europe/Brussels', napoles: 'Europe/Rome', granada: 'Europe/Madrid', bruselas: 'Europe/Brussels', lucerna: 'Europe/Zurich',
  valencia: 'Europe/Madrid', tallin: 'Europe/Tallinn', split: 'Europe/Zagreb', estrasburgo: 'Europe/Paris', bolonia: 'Europe/Rome', verona: 'Europe/Rome',
  bergen: 'Europe/Oslo', reikiavik: 'Atlantic/Reykjavik', lavaleta: 'Europe/Malta', lyon: 'Europe/Paris', zurich: 'Europe/Zurich', sansebastian: 'Europe/Madrid',
  burdeos: 'Europe/Paris', palermo: 'Europe/Rome', gante: 'Europe/Brussels', liubliana: 'Europe/Ljubljana', varsovia: 'Europe/Warsaw', hamburgo: 'Europe/Berlin',
  oslo: 'Europe/Oslo', helsinki: 'Europe/Helsinki', malaga: 'Europe/Madrid', siena: 'Europe/Rome', riga: 'Europe/Riga', gdansk: 'Europe/Warsaw',
  bucarest: 'Europe/Bucharest', innsbruck: 'Europe/Vienna', marsella: 'Europe/Paris', vilna: 'Europe/Vilnius', sarajevo: 'Europe/Sarajevo', colonia: 'Europe/Berlin',
  kotor: 'Europe/Podgorica',
  // Etapa 1 · 50 ciudades más
  pisa: 'Europe/Rome', sintra: 'Europe/Lisbon', palma: 'Europe/Madrid', santorini: 'Europe/Athens',
  toledo: 'Europe/Madrid', interlaken: 'Europe/Zurich', monaco: 'Europe/Monaco', oxford: 'Europe/London',
  cordoba: 'Europe/Madrid', glasgow: 'Europe/London', ginebra: 'Europe/Zurich', sorrento: 'Europe/Rome',
  nuremberg: 'Europe/Berlin', bath: 'Europe/London', bilbao: 'Europe/Madrid', turin: 'Europe/Rome',
  sofia: 'Europe/Sofia', bratislava: 'Europe/Bratislava', cannes: 'Europe/Paris', zermatt: 'Europe/Zurich',
  manchester: 'Europe/London', liverpool: 'Europe/London', hallstatt: 'Europe/Vienna', roterdam: 'Europe/Amsterdam',
  heidelberg: 'Europe/Berlin', annecy: 'Europe/Paris', dresde: 'Europe/Berlin', colmar: 'Europe/Paris',
  luxemburgo: 'Europe/Luxembourg', belgrado: 'Europe/Belgrade', rodas: 'Europe/Athens', lacanea: 'Europe/Athens',
  salonica: 'Europe/Athens', segovia: 'Europe/Madrid', salamanca: 'Europe/Madrid', girona: 'Europe/Madrid',
  santiago: 'Europe/Madrid', amalfi: 'Europe/Rome', taormina: 'Europe/Rome', catania: 'Europe/Rome',
  genova: 'Europe/Rome', bari: 'Europe/Rome', berna: 'Europe/Zurich', basilea: 'Europe/Zurich',
  francfort: 'Europe/Berlin', cambridge: 'Europe/London', lahaya: 'Europe/Amsterdam', utrecht: 'Europe/Amsterdam',
  tirana: 'Europe/Tirane', ronda: 'Europe/Madrid',
  // Etapa 2 · 50 ciudades más
  positano: 'Europe/Rome', matera: 'Europe/Rome', mostar: 'Europe/Sarajevo', mikonos: 'Europe/Athens',
  heraclion: 'Europe/Athens', avinon: 'Europe/Paris', toulouse: 'Europe/Paris', carcasona: 'Europe/Paris',
  aixenprovence: 'Europe/Paris', amberes: 'Europe/Brussels', antibes: 'Europe/Paris', saintmalo: 'Europe/Paris',
  montsaintmichel: 'Europe/Paris', ruan: 'Europe/Paris', nantes: 'Europe/Paris', lille: 'Europe/Paris',
  montpellier: 'Europe/Paris', lucca: 'Europe/Rome', padua: 'Europe/Rome', ravena: 'Europe/Rome',
  perugia: 'Europe/Rome', asis: 'Europe/Rome', sangimignano: 'Europe/Rome', alberobello: 'Europe/Rome',
  lecce: 'Europe/Rome', siracusa: 'Europe/Rome', laspezia: 'Europe/Rome', monterosso: 'Europe/Rome',
  portofino: 'Europe/Rome', coimbra: 'Europe/Lisbon', lagos: 'Europe/Lisbon', faro: 'Europe/Lisbon',
  evora: 'Europe/Lisbon', cascais: 'Europe/Lisbon', cadiz: 'Europe/Madrid', alicante: 'Europe/Madrid',
  marbella: 'Europe/Madrid', zaragoza: 'Europe/Madrid', tarragona: 'Europe/Madrid', ibiza: 'Europe/Madrid',
  dusseldorf: 'Europe/Berlin', stuttgart: 'Europe/Berlin', bremen: 'Europe/Berlin', leipzig: 'Europe/Berlin',
  rothenburg: 'Europe/Berlin', fussen: 'Europe/Berlin', garmisch: 'Europe/Berlin', delft: 'Europe/Amsterdam',
  giethoorn: 'Europe/Amsterdam', ohrid: 'Europe/Skopje',
  // Etapa 3 · 50 ciudades más
  alesund: 'Europe/Oslo', tromso: 'Europe/Oslo', stavanger: 'Europe/Oslo', trondheim: 'Europe/Oslo',
  flam: 'Europe/Oslo', gotemburgo: 'Europe/Stockholm', malmo: 'Europe/Stockholm', uppsala: 'Europe/Stockholm',
  visby: 'Europe/Stockholm', aarhus: 'Europe/Copenhagen', odense: 'Europe/Copenhagen', roskilde: 'Europe/Copenhagen',
  turku: 'Europe/Helsinki', rovaniemi: 'Europe/Helsinki', tampere: 'Europe/Helsinki', akureyri: 'Atlantic/Reykjavik',
  vik: 'Atlantic/Reykjavik', killarney: 'Europe/Dublin', galway: 'Europe/Dublin', cork: 'Europe/Dublin',
  kilkenny: 'Europe/Dublin', belfast: 'Europe/London', york: 'Europe/London', brighton: 'Europe/London',
  canterbury: 'Europe/London', windsor: 'Europe/London', stratford: 'Europe/London', cardiff: 'Europe/London',
  inverness: 'Europe/London', standrews: 'Europe/London', stirling: 'Europe/London', jurmala: 'Europe/Riga',
  lovaina: 'Europe/Brussels', lubeck: 'Europe/Berlin', potsdam: 'Europe/Berlin', friburgo: 'Europe/Berlin',
  bamberg: 'Europe/Berlin', ratisbona: 'Europe/Berlin', wurzburgo: 'Europe/Berlin', aquisgran: 'Europe/Berlin',
  treveris: 'Europe/Berlin', badenbaden: 'Europe/Berlin', graz: 'Europe/Vienna', linz: 'Europe/Vienna',
  melk: 'Europe/Vienna', zellamsee: 'Europe/Vienna', tartu: 'Europe/Tallinn', grindelwald: 'Europe/Zurich',
  lauterbrunnen: 'Europe/Zurich', montreux: 'Europe/Zurich',
  // Etapa 4 · 37 ciudades más
  lausana: 'Europe/Zurich', lugano: 'Europe/Zurich', stmoritz: 'Europe/Zurich', vaduz: 'Europe/Vaduz',
  sanmarino: 'Europe/San_Marino', bled: 'Europe/Ljubljana', piran: 'Europe/Ljubljana', maribor: 'Europe/Ljubljana',
  zagreb: 'Europe/Zagreb', zadar: 'Europe/Zagreb', rovinj: 'Europe/Zagreb', pula: 'Europe/Zagreb',
  hvar: 'Europe/Zagreb', sibenik: 'Europe/Zagreb', budva: 'Europe/Podgorica', cetinje: 'Europe/Podgorica',
  skopie: 'Europe/Skopje', prizren: 'Europe/Belgrade', berat: 'Europe/Tirane', gjirokaster: 'Europe/Tirane',
  saranda: 'Europe/Tirane', plovdiv: 'Europe/Sofia', velikotarnovo: 'Europe/Sofia', brasov: 'Europe/Bucharest',
  sibiu: 'Europe/Bucharest', sighisoara: 'Europe/Bucharest', clujnapoca: 'Europe/Bucharest', timisoara: 'Europe/Bucharest',
  breslavia: 'Europe/Warsaw', poznan: 'Europe/Warsaw', zakopane: 'Europe/Warsaw', ceskykrumlov: 'Europe/Prague',
  karlovyvary: 'Europe/Prague', kutnahora: 'Europe/Prague', eger: 'Europe/Budapest', pecs: 'Europe/Budapest',
  kaunas: 'Europe/Vilnius' };
export const tzOf = city => TZ[city] || null;
const pad = n => String(n).padStart(2, '0');
const DTF = {};
function dtf(tz) {
  if (!DTF[tz]) DTF[tz] = new Intl.DateTimeFormat('en-CA', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  return DTF[tz];
}
function wall(ms, tz) {
  const o = {};
  for (const p of dtf(tz).formatToParts(new Date(ms))) o[p.type] = p.value;
  return { y: +o.year, mo: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute, s: +o.second };
}
// Fecha (YYYY-MM-DD) y minutos del día en esa zona (sin zona: la del dispositivo)
export function partsAt(ms, tz) {
  if (!tz) { const d = new Date(ms); return { date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, min: d.getHours() * 60 + d.getMinutes() }; }
  const w = wall(ms, tz);
  return { date: `${w.y}-${pad(w.mo)}-${pad(w.d)}`, min: w.h * 60 + w.mi };
}
// Diferencia en minutos entre la hora de pared de esa zona y UTC, en ese instante
function offsetMin(ms, tz) {
  const w = wall(ms, tz);
  return (Date.UTC(w.y, w.mo - 1, w.d, w.h, w.mi, w.s) - Math.floor(ms / 1000) * 1000) / 60000;
}
// Fecha y minutos locales de una ciudad → instante absoluto (ms). Los minutos pueden pasar de 1440 (llegada al día siguiente).
export function instantOf(date, min, tz) {
  const [y, mo, d] = String(date).split('-').map(Number);
  if (!tz) return new Date(y, mo - 1, d, 0, min).getTime();
  const guess = Date.UTC(y, mo - 1, d, 0, min);
  const t1 = guess - offsetMin(guess, tz) * 60000;
  return guess - offsetMin(t1, tz) * 60000;
}
