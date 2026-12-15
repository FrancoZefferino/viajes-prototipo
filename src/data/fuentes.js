// De dónde salen y de cuándo son los horarios y los precios de cada ciudad (v58.6, incidencias B09 y 98 de la auditoría de la v58.4).
//
// FUENTES: el día en que se bajaron los datos abiertos (Wikidata y OpenStreetMap) con scripts/importador. Es el mismo para toda la ciudad
// porque se bajó de una sola vez; si se vuelve a bajar una ciudad, se cambia su fecha acá (y una prueba avisa si falta alguna).
// Lo escrito a mano en el código no tiene fecha ni fuente verificadas: la app lo dice («cargado a mano, sin verificar»).
//
// VERIFICADO: lo que alguien comprobó a mano contra la fuente oficial, lugar por lugar. Pisa a lo anterior y trae su propia fuente y fecha:
//   'wd-Q123': { fuente: 'Web oficial del museo', fecha: '2026-12-20', horario: true, precio: true }
// (horario y precio son independientes: se marca solo lo que se verificó). Hoy está vacío.

const origen = 'Wikidata y OpenStreetMap';
const dia = (fecha, ids) => Object.fromEntries(ids.split(' ').map(id => [id, { fecha, origen }]));

export const FUENTES = {
  ...dia('2026-12-11', 'barcelona berlin lisboa madrid milan munich niza paris praga roma salzburgo venecia viena'),
  ...dia('2026-12-12', 'amsterdam atenas bergen bolonia brujas bruselas bucarest budapest burdeos colonia copenhague cracovia dublin dubrovnik edimburgo estambul estocolmo estrasburgo florencia gante gdansk granada hamburgo helsinki innsbruck kotor lavaleta liubliana londres lucerna lyon malaga marsella napoles oporto oslo palermo reikiavik riga sansebastian sarajevo sevilla siena split tallin valencia varsovia verona vilna zurich'),
  // Etapa 1 del catálogo: 50 ciudades, de Pisa a Ronda (Wikidata, OpenStreetMap por números y lugares con nombre de OpenStreetMap, todo bajado el 14/12/2026)
  ...dia('2026-12-14', 'pisa sintra palma santorini toledo interlaken monaco oxford cordoba glasgow ginebra sorrento nuremberg bath bilbao turin sofia bratislava cannes zermatt manchester liverpool hallstatt roterdam heidelberg annecy dresde colmar luxemburgo belgrado rodas lacanea salonica segovia salamanca girona santiago amalfi taormina catania genova bari berna basilea francfort cambridge lahaya utrecht tirana ronda'),
  // Etapa 2 del catálogo: 50 ciudades más, de Positano a Ohrid (mismos datos abiertos, bajados el 14/12/2026)
  ...dia('2026-12-14', 'positano matera mostar mikonos heraclion avinon toulouse carcasona aixenprovence amberes antibes saintmalo montsaintmichel ruan nantes lille montpellier lucca padua ravena perugia asis sangimignano alberobello lecce siracusa laspezia monterosso portofino coimbra lagos faro evora cascais cadiz alicante marbella zaragoza tarragona ibiza dusseldorf stuttgart bremen leipzig rothenburg fussen garmisch delft giethoorn ohrid'),
  // Etapa 3 del catálogo: 50 ciudades más, de Ålesund a Montreux (mismos datos abiertos, bajados el 14/12/2026)
  ...dia('2026-12-14', 'alesund tromso stavanger trondheim flam gotemburgo malmo uppsala visby aarhus odense roskilde turku rovaniemi tampere akureyri vik killarney galway cork kilkenny belfast york brighton canterbury windsor stratford cardiff inverness standrews stirling jurmala lovaina lubeck potsdam friburgo bamberg ratisbona wurzburgo aquisgran treveris badenbaden graz linz melk zellamsee tartu grindelwald lauterbrunnen montreux'),
  // Etapa 4 del catálogo: 37 ciudades más, de Lausana a Kaunas, hasta llegar a 250 (mismos datos abiertos, bajados el 15/12/2026)
  ...dia('2026-12-15', 'lausana lugano stmoritz vaduz sanmarino bled piran maribor zagreb zadar rovinj pula hvar sibenik budva cetinje skopie prizren berat gjirokaster saranda plovdiv velikotarnovo brasov sibiu sighisoara clujnapoca timisoara breslavia poznan zakopane ceskykrumlov karlovyvary kutnahora eger pecs kaunas'),
};

// CAMBIO (v58.7, incidencia B12): las 14 ciudades que pasaron a su propia moneda. Guarda el cambio con el que se pasaron a esa moneda los precios ESTIMADOS por tipo de lugar
// (los que trae OpenStreetMap ya vienen en la moneda local, sin cambio). Es un dato de cuando se generó la ciudad, como la fecha de FUENTES: no sigue a COTIZACION (data/monedas.js),
// que sirve para convertir en pantalla. Si se vuelve a generar una ciudad con otra cotización, se actualiza acá. 1 € = tasa unidades de la moneda.
const bce = (moneda, tasa) => ({ moneda, tasa, fecha: '2026-12-11', fuente: 'Banco Central Europeo' });
export const CAMBIO = {
  budapest: bce('HUF', 368.43), estambul: bce('TRY', 55.4064), copenhague: bce('DKK', 7.4751), estocolmo: bce('SEK', 11.2785),
  cracovia: bce('PLN', 4.4675), varsovia: bce('PLN', 4.4675), gdansk: bce('PLN', 4.4675),
  bergen: bce('NOK', 10.726), oslo: bce('NOK', 10.726), reikiavik: bce('ISK', 136.8),
  lucerna: bce('CHF', 0.9297), zurich: bce('CHF', 0.9297), bucarest: bce('RON', 5.3491),
  sarajevo: { moneda: 'BAM', tasa: 1.95583, fecha: '2026-12-11', fuente: 'Cambio fijo por ley (consejo monetario de Bosnia y Herzegovina)' },
  // Etapa 1 del catálogo: las ciudades de libra y de franco suizo (BCE, 11/12/2026) y las dos monedas que el BCE no publica (banco central de cada país)
  oxford: bce('GBP', 0.83505), glasgow: bce('GBP', 0.83505), bath: bce('GBP', 0.83505), manchester: bce('GBP', 0.83505), liverpool: bce('GBP', 0.83505), cambridge: bce('GBP', 0.83505),
  interlaken: bce('CHF', 0.9297), ginebra: bce('CHF', 0.9297), zermatt: bce('CHF', 0.9297), berna: bce('CHF', 0.9297), basilea: bce('CHF', 0.9297),
  tirana: { moneda: 'ALL', tasa: 90.72, fecha: '2026-11-11', fuente: 'Banka e Shqipërisë (tipo de cambio oficial)' },
  belgrado: { moneda: 'RSD', tasa: 117.4948, fecha: '2026-10-05', fuente: 'Narodna banka Srbije (tipo de cambio oficial medio)' },
  // Etapa 2 del catálogo: Mostar (marco convertible, cambio fijo por ley, como Sarajevo) y Ohrid (denar macedonio: el BCE no lo publica, sale del banco central)
  mostar: { moneda: 'BAM', tasa: 1.95583, fecha: '2026-12-11', fuente: 'Cambio fijo por ley (consejo monetario de Bosnia y Herzegovina)' },
  ohrid: { moneda: 'MKD', tasa: 61.6196, fecha: '2026-12-14', fuente: 'Narodna banka na Severna Makedonija (tipo de cambio medio oficial; consultado en allratestoday.com)' },
  // Etapa 3 del catálogo: coronas noruegas, suecas y danesas, corona islandesa, libra y franco suizo (BCE, 11/12/2026; las mismas tasas de las etapas anteriores)
  alesund: bce('NOK', 10.726), tromso: bce('NOK', 10.726), stavanger: bce('NOK', 10.726), trondheim: bce('NOK', 10.726), flam: bce('NOK', 10.726),
  gotemburgo: bce('SEK', 11.2785), malmo: bce('SEK', 11.2785), uppsala: bce('SEK', 11.2785), visby: bce('SEK', 11.2785),
  aarhus: bce('DKK', 7.4751), odense: bce('DKK', 7.4751), roskilde: bce('DKK', 7.4751),
  akureyri: bce('ISK', 136.8), vik: bce('ISK', 136.8),
  belfast: bce('GBP', 0.83505), york: bce('GBP', 0.83505), brighton: bce('GBP', 0.83505), canterbury: bce('GBP', 0.83505), windsor: bce('GBP', 0.83505), stratford: bce('GBP', 0.83505), cardiff: bce('GBP', 0.83505), inverness: bce('GBP', 0.83505), standrews: bce('GBP', 0.83505), stirling: bce('GBP', 0.83505),
  grindelwald: bce('CHF', 0.9297), lauterbrunnen: bce('CHF', 0.9297), montreux: bce('CHF', 0.9297),
  // Etapa 4 del catálogo: franco suizo (Suiza y Liechtenstein), leu, esloti, corona checa y forinto (BCE, 11/12/2026; las mismas tasas de las etapas anteriores) y las dos monedas que el BCE no publica
  // (lek de Albania y denar de Macedonia del Norte: el mismo cambio y la misma fuente que Tirana y Ohrid, no se pidieron de nuevo)
  lausana: bce('CHF', 0.9297), lugano: bce('CHF', 0.9297), stmoritz: bce('CHF', 0.9297), vaduz: bce('CHF', 0.9297),
  brasov: bce('RON', 5.3491), sibiu: bce('RON', 5.3491), sighisoara: bce('RON', 5.3491), clujnapoca: bce('RON', 5.3491), timisoara: bce('RON', 5.3491),
  breslavia: bce('PLN', 4.4675), poznan: bce('PLN', 4.4675), zakopane: bce('PLN', 4.4675),
  ceskykrumlov: bce('CZK', 24.495), karlovyvary: bce('CZK', 24.495), kutnahora: bce('CZK', 24.495),
  eger: bce('HUF', 368.43), pecs: bce('HUF', 368.43),
  berat: { moneda: 'ALL', tasa: 90.72, fecha: '2026-11-11', fuente: 'Banka e Shqipërisë (tipo de cambio oficial)' },
  gjirokaster: { moneda: 'ALL', tasa: 90.72, fecha: '2026-11-11', fuente: 'Banka e Shqipërisë (tipo de cambio oficial)' },
  saranda: { moneda: 'ALL', tasa: 90.72, fecha: '2026-11-11', fuente: 'Banka e Shqipërisë (tipo de cambio oficial)' },
  skopie: { moneda: 'MKD', tasa: 61.6196, fecha: '2026-12-14', fuente: 'Narodna banka na Severna Makedonija (tipo de cambio medio oficial; consultado en allratestoday.com)' },
};

// Lo que alguien verificó a mano contra una fuente oficial, con su fecha: { fuente, fecha, horario?: true, precio?: true }
export const VERIFICADO = {
  'vi-burggarten': { fuente: 'Turismo de Viena (wien.info), horario de noviembre a febrero', fecha: '2026-12-14', horario: true },
};
