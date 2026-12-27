// =====================================================================
// TARIFAS OFICIALES DE TAXI (v58.56 · Caminatas 5A)
//
// Regla: acá entra SOLO lo que se leyó en la fuente oficial (ordenanza, boletín oficial o página del organismo que fija la tarifa), con su
// dirección y la fecha en que se leyó. Lo que no se pudo leer queda afuera, y esa ciudad muestra una referencia calculada con estas tarifas
// (la de su país o, si de su país no hay ninguna, la general de Europa: src/lib/taxi.js), nunca un número que no salga de acá.
// En el límite de esa regla: Berlín se leyó en el portal oficial de la ciudad, que cita al gremio de taxis como origen del dato (lo dice su nota).
// Grecia se leyó en una base legal privada que reproduce la decisión ministerial: NO se usa (TAXI_EN_ESPERA, al final) hasta que Franco decida;
// mientras tanto Grecia muestra la referencia general.
// Es siempre la tarifa de día laborable, tomando el taxi en la calle o en la parada: sin suplementos (pedido por app o por teléfono,
// aeropuerto, equipaje, noche, festivos). La pantalla lo avisa.
// Vigencia: se carga la tarifa que rige hoy; si la misma fuente ya publicó la que empieza a regir dentro de las próximas semanas, se carga esa
// (los viajes que se arman son futuros) y la nota dice lo que se sabe del cambio (Dresde, Países Bajos y Portugal: las de 2027).
//
// Campos de una tarifa:
//   ini     bajada de bandera o importe inicial
//   incl    metros de viaje que el importe inicial ya incluye (si no dice nada, 0)
//   km      precio por km: un número, o tramos [[hastaKm, precio], …, [null, precio]] (hastaKm: km de viaje contados desde la salida)
//   pmin    precio por minuto de viaje, SOLO donde la norma dice que se suma al precio por distancia (tarifa «paralela»)
//   min     carrera mínima, si la norma fija una (aunque coincida con el importe inicial); 0 = no fija un mínimo
//   tipico  tabla oficial de precios típicos [[km, desde, hasta], …]: se usa tal cual, en lugar de la fórmula (Londres)
//   cur     moneda (código ISO)
//   desde   desde cuándo rige, como lo dice la fuente (AAAA, AAAA-MM o AAAA-MM-DD); null si no lo dice
//   norma   la norma o el documento
//   fuente  dirección donde se leyó · visto: fecha de lectura
//   nota    lo que conviene saber al revisarla
//
// Tarifas con cortes por importe (Roma, Milán, Turín, Florencia, Irlanda): la norma cambia el precio por km cuando el taxímetro llega a un importe.
// Acá esos cortes están pasados a km (importe ÷ precio por km) y la nota dice el corte original.
//
// Para sumar o actualizar una ciudad: leer la fuente oficial, cargar los números y la fecha, y correr tests/unit/taxi.test.mjs.
// No se cargan precios de comparadores, prensa ni operadores (decisión de Franco, 26/12/2026).
// =====================================================================

const VISTO = '2026-12-26';

export const TAXI_CIUDAD = {
  // ---------- España (tarifa urbana de cada ayuntamiento o área) ----------
  madrid: { ini: 2.55, km: 1.40, min: 0, cur: 'EUR', desde: '2026-01-01', norma: 'Tarifa 1 del Área de Prestación Conjunta de Madrid (BOCM n.º 290, 5/12/2025)',
    fuente: 'https://bocm.es/boletin/CM_Orden_BOCM/2025/12/05/BOCM-20251205-60.PDF', visto: VISTO },
  barcelona: { ini: 2.80, km: 1.35, min: 0, cur: 'EUR', desde: '2026', norma: 'Tarifa T-1 del Área Metropolitana de Barcelona, tarifas urbanas 2026',
    fuente: 'https://taxi.amb.cat/es/professionals-del-sector/tarifes-urbanes-taxi', visto: VISTO, nota: 'El mínimo de 8 € es solo para servicios pedidos por app o radio.' },
  sevilla: { ini: 1.70, km: 1.16, min: 4.62, cur: 'EUR', desde: '2026-01-27', norma: 'Tarifa 1 de Sevilla (BOJA n.º 52, 17/03/2026)',
    fuente: 'https://www.juntadeandalucia.es/boja/2026/52/BOJA26-052-00002-1212-01_00332436.pdf', visto: VISTO,
    nota: 'La resolución dice que surte efectos desde el día en que se adopta (27/01/2026), aunque el BOJA la publicó el 17/03/2026.' },
  valencia: { ini: 2.00, km: 1.36, min: 4.95, cur: 'EUR', desde: '2025-12-30', norma: 'Tarifa 1 del área de prestación conjunta de València (DOGV, 30/12/2025)',
    fuente: 'https://dogv.gva.es/datos/2025/12/30/pdf/2025_52522_es.pdf', visto: VISTO },
  malaga: { ini: 1.88, km: 1.05, min: 4.61, cur: 'EUR', desde: '2026', norma: 'Tarifas urbanas de Málaga 2026 (resolución del 9/02/2026)',
    fuente: 'https://movilidad.malaga.eu/opencms/export/sites/movilidad/.content/galerias/taxi/3-Tarifas-urbanas-e-interurbanas-actualizado-a-marzo-2026.pdf', visto: VISTO },
  bilbao: { ini: 5.00, incl: 1550, km: 0.95, min: 5.00, cur: 'EUR', desde: '2026', norma: 'Tarifa 1 de Bilbao (BOPV, 19/01/2026)',
    fuente: 'https://www.euskadi.eus/bopv2/datos/2026/01/2600210a.pdf', visto: VISTO, nota: 'La percepción mínima (5 €) incluye 1.550 m de recorrido.' },

  // ---------- Italia (tarifa de cada comune) ----------
  roma: { ini: 3.50, km: [[5.26, 1.33], [22.5, 1.45], [null, 1.73]], min: 9.00, cur: 'EUR', desde: '2026-05-21', norma: 'Delibera di Giunta Capitolina n.º 157 del 21/05/2026',
    fuente: 'https://www.comune.roma.it/web-resources/cms/documents/TariffarioTaxi_giugno2026.pdf', visto: VISTO,
    nota: 'T1 1,33 €/km hasta sumar 7 € sobre la bajada; T2 1,45 hasta 25 € más; después T3 1,73. Carrera mínima de 9 €, todos los días.' },
  milan: { ini: 4.10, km: [[10.04, 1.32], [null, 1.98]], min: 0, cur: 'EUR', desde: '2024-07', norma: 'Tariffario Taxi del Comune di Milano (actualizado a julio de 2024)',
    fuente: 'https://www.comune.milano.it/documents/20118/68224/Tariffario+Taxi+(agg.+luglio+2024).pdf', visto: VISTO,
    nota: '1,32 €/km hasta que el taxímetro marca 17,35 €; después 1,98. El mínimo de 16 € es solo desde los aeropuertos.' },
  florencia: { ini: 3.80, km: [[4.36, 1.10], [null, 2.10]], min: 5.80, cur: 'EUR', desde: '2024-05-01', norma: 'Tabella «Tariffe taxi», Firenze e comuni limitrofi (vigente desde el 1/05/2024)',
    fuente: 'https://servizi.comune.fi.it/sites/www.comune.fi.it/files/all._3_tariffe_fase_2-16052023_df.pdf', visto: VISTO,
    nota: '1,10 €/km en la primera y la segunda franja (hasta 8,60 € en el taxímetro); después 2,10.' },
  bolonia: { ini: 3.90, km: 1.45, min: 0, cur: 'EUR', desde: '2025-01-01', norma: 'Tariffe taxi del Comune di Bologna, en vigor desde el 1/01/2025',
    fuente: 'https://www.comune.bologna.it/myportal/C_A944/api/content/download?id=602cc218af88d000571a3914', visto: VISTO },
  turin: { ini: 3.50, km: [[3.14, 1.75], [7.14, 1.25], [null, 1.51]], min: 0, cur: 'EUR', desde: '2023-06-14', norma: 'Decreto del Consigliere Delegato n.º 186 del 14/06/2023 (Città Metropolitana di Torino)',
    fuente: 'https://www.cittametropolitana.torino.it/sites/default/files/pagina/ub0_uc3/documenti/TAXI%20E%20NCC/TARIFFE_PER_GLI_UTENTI.pdf', visto: VISTO,
    nota: '1,75 €/km hasta 9 € en el taxímetro; 1,25 hasta 14 €; después 1,51.' },
  napoles: { ini: 4.00, km: 1.19, min: 5.00, cur: 'EUR', desde: '2024', norma: 'Delibera di Giunta Comunale n.º 258 del 27/06/2024',
    fuente: 'https://static-www.comune.napoli.it/wp-content/uploads/2025/05/Tariffario_Taxi_2024.pdf', visto: VISTO, nota: 'Un salto de 0,05 € cada 42 m.' },

  // ---------- Francia ----------
  lyon: { ini: 3.10, km: 2.00, min: 8.00, cur: 'EUR', desde: '2026', norma: 'Arrêté préfectoral 69-2026-02-19-00002 (tarifas máximas 2026)',
    fuente: 'https://mobilites.grandlyon.com/univers/voiture/clients-taxi', visto: VISTO,
    nota: 'Tarifa C (ida con cliente y vuelta en vacío, de día). La tarifa A (1 €/km) es para ida y vuelta con el cliente. Mínimo nacional de 8 €.' },

  // ---------- Alemania (Taxitarif de cada ciudad) ----------
  munich: { ini: 5.90, incl: 74, km: [[7, 2.70], [null, 2.50]], min: 5.90, cur: 'EUR', desde: '2026-07-01', norma: 'Taxitarifordnung 410 (texto vigente al 1/07/2026)',
    fuente: 'https://stadt.muenchen.de/rathaus/stadtrecht/vorschrift/410.pdf', visto: VISTO, nota: 'El «Mindestfahrpreis» (5,90 €) es el importe inicial más el primer salto (74 m).' },
  berlin: { ini: 4.30, km: [[3, 2.80], [7, 2.60], [null, 2.10]], min: 0, cur: 'EUR', desde: null, norma: 'Taxitarif de Berlín, como lo publica el portal oficial de la ciudad',
    fuente: 'https://www.berlin.de/tourismus/infos/1756978-1721039-taxi-telefonnummern-preise-regeln.html', visto: VISTO,
    nota: 'Leído en el portal oficial berlin.de, que cita como origen del dato al gremio (Innung des Berliner Taxigewerbes): el sitio de la norma (gesetze.berlin.de) no deja leerla de forma automática.' },
  dresde: { ini: 5.30, km: [[4, 3.20], [10, 2.70], [null, 2.50]], min: 0, cur: 'EUR', desde: '2027-01-15', norma: 'Taxitarifverordnung del 26/03/2026 (Dresdner Amtsblatt e03-04-2026), Tarifstufe I',
    fuente: 'https://www.dresden.de/media/pdf/amtsblatt/2026/elektronische-ausgabe/04/e03-04-2026.pdf', visto: VISTO,
    nota: 'Es la tabla que rige desde el 15/01/2027. Hasta el 14/01/2027: 4,90 € y 3,20 / 2,60 / 2,40 €/km.' },
  nuremberg: { ini: 4.90, incl: 59, km: [[1, 5.10], [5, 2.70], [null, 2.20]], min: 4.90, cur: 'EUR', desde: '2026', norma: 'Taxitarifordnung, modificada por la ordenanza del 12/05/2026 (Amtsblatt p. 215)',
    fuente: 'https://www.nuernberg.de/imperia/md/zentral/dokumente/stadtrecht/320_801.pdf', visto: VISTO, nota: 'El mínimo (4,90 €) es el importe inicial e incluye 59 m.' },

  // ---------- Austria ----------
  viena: { ini: 3.80, km: [[5, 0.95], [null, 0.58]], pmin: 0.58, min: 0, cur: 'EUR', desde: null, norma: 'Wiener Taxitarif (tarifa de día)',
    fuente: 'https://www.wien.gv.at/wirtschaft/taxi-gewerbe', visto: VISTO,
    nota: 'Tarifa paralela: la página dice que durante el viaje se miden a la vez la distancia y el tiempo. Página actualizada el 21/10/2026.' },
  innsbruck: { ini: 8.25, incl: 1000, km: 2.15, min: 0, cur: 'EUR', desde: '2026-01-01', norma: 'Innsbrucker Taxitarif 2026 (Verordnung n.º 132 del 14/11/2025)',
    fuente: 'https://ris.bka.gv.at/Dokumente/Vbl/VBL_TI_LH_20251117_132/VBL_TI_LH_20251117_132.html', visto: VISTO },
  graz: { ini: 4.90, km: [[12, 2.30], [null, 2.80]], min: 0, cur: 'EUR', desde: '2025-01-01', norma: 'Taxitarif de Graz y Graz-Umgebung (LGBl. 8/2023, texto según LGBl. 107/2024)',
    fuente: 'https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=LrStmk&Gesetzesnummer=20001734', visto: VISTO },

  // ---------- Suiza ----------
  ginebra: { ini: 6.30, km: 3.20, min: 0, cur: 'CHF', desde: '2022-11-01', norma: 'RTVTC (H 1 31.01), art. 32: tarifas máximas, tarifa I',
    fuente: 'https://silgeneve.ch/legis/data/rsg_h1_31p01.htm', visto: VISTO, nota: 'Texto con las modificaciones al 27/02/2026.' },

  // ---------- Bélgica ----------
  bruselas: { ini: 2.60, km: 2.30, pmin: 0.60, min: 8.00, cur: 'EUR', desde: null, norma: 'Tarifas de los taxis de parada de la Región de Bruselas-Capital',
    fuente: 'https://be.brussels/en/transport-mobility/public-transport/shared-mobility-and-taxis/taxis-brussels', visto: VISTO,
    nota: 'La página lista bajada, precio por minuto (por minuto empezado) y precio por km como partes de la tarifa.' },
  brujas: { ini: 3.00, km: 3.00, min: 0, cur: 'EUR', desde: null, norma: 'Tarifa B de Brujas (viaje sin regreso al punto de partida)',
    fuente: 'https://www.brugge.be/mobiliteit/taxi/standplaatstaxis-en-tarieven', visto: VISTO },
  gante: { ini: 10.00, incl: 3000, km: 2.60, min: 0, cur: 'EUR', desde: null, norma: 'Tarifa A de los taxis de parada de Gante',
    fuente: 'https://stad.gent/nl/mobiliteit-openbare-werken/mobiliteit/taxi-nemen-gent', visto: VISTO, nota: 'El precio de subida (10 €) incluye 3 km.' },

  // ---------- Reino Unido (hackney carriage fares de cada council) ----------
  londres: { tipico: [[1.609, 8.40, 13.00], [3.219, 12.60, 20.20], [6.437, 21.00, 31.00], [9.656, 33.00, 42.00]], min: 4.40, cur: 'GBP', desde: '2026-04-25',
    norma: 'Transport for London, taxi fares from 25 April 2026 (tarifa 1)',
    fuente: 'https://content.tfl.gov.uk/taxi-fare-card-2026.pdf', visto: VISTO,
    nota: 'TfL publica precios típicos por distancia (1, 2, 4 y 6 millas) y no un precio por km: se usa esa tabla tal cual.' },
  edimburgo: { ini: 3.60, incl: 430, km: [[1.699, 2.13], [null, 1.83]], min: 0, cur: 'GBP', desde: '2026-07-25', norma: 'City of Edinburgh Council, taxi fare table from 25 July 2026 (tarifa 1)',
    fuente: 'https://www.edinburgh.gov.uk/downloads/file/40420/taxi-fare-table-from-25-july-2026', visto: VISTO, nota: '30 peniques cada 141 m hasta los 1.699 m; después cada 164 m.' },
  liverpool: { ini: 3.40, incl: 274, km: 1.33, min: 0, cur: 'GBP', desde: '2025-03-31', norma: 'Liverpool City Council, hackney carriage rates of fare 2025',
    fuente: 'https://liverpool.gov.uk/media/rbnl5l0c/hackney-carriage-rates-of-fare-2025.pdf', visto: VISTO, nota: '20 peniques cada 165 yardas; el inicio incluye 300 yardas.' },
  oxford: { ini: 2.80, incl: 54, km: [[1.609, 2.11], [6.432, 1.24], [null, 2.05]], min: 0, cur: 'GBP', desde: '2024-02-22', norma: 'Oxford City Council, hackney carriage taxi fares',
    fuente: 'https://www.oxford.gov.uk/taxi-information-public/hackney-carriage-taxi-fares', visto: VISTO },
  bath: { ini: 3.40, incl: 302, km: [[8.047, 1.41], [null, 1.72]], min: 0, cur: 'GBP', desde: null, norma: 'Bath & North East Somerset Council, hackney carriage tariff card',
    fuente: 'https://www.bathnes.gov.uk/sites/default/files/Hackney%20Carriage%20Tariff%20Card%202023.pdf', visto: VISTO, nota: 'El inicio incluye 330 yardas. 20 peniques cada 155 yardas (1,41 £/km) hasta las 5 millas (8,047 km) y cada 127 yardas (1,72 £/km) después.' },
  york: { ini: 3.40, incl: 197, km: 1.51, min: 0, cur: 'GBP', desde: null, norma: 'City of York Council, hackney carriage fares',
    fuente: 'https://www.york.gov.uk/HackneyCarriageFares', visto: VISTO, nota: '20 peniques cada 132,4 m.' },

  // ---------- Europa central ----------
  budapest: { ini: 1300, km: 520, min: 0, cur: 'HUF', desde: '2026-08-01', norma: 'Ordenanza 12/2026 (VI. 30.) de Budapest: tarifa fija',
    fuente: 'https://njt.jog.gov.hu/jogszabaly/2026-12-SP-5Y4191.0', visto: VISTO, nota: 'También fija 130 Ft por minuto; no se suma acá porque la norma leída no dice que corra junto con la distancia.' },
  praga: { ini: 70, km: 42, min: 0, cur: 'CZK', desde: '2026-10', norma: 'Cenový výměr č. 3/2026 de la ciudad de Praga (precios máximos; Cenový věstník 106/2026)',
    fuente: 'https://mf.gov.cz/assets/attachments/2026-10-20_Cenovy-vestnik-106-2026.pdf', visto: VISTO, nota: 'Además, 7 Kč por minuto de espera.' },
  varsovia: { ini: 10, km: 5, min: 0, cur: 'PLN', desde: '2024-09-22', norma: 'Uchwała nr VII/181/2024 del 4/07/2024 (precios máximos, tarifa 1)',
    fuente: 'https://warszawa19115.pl/-/op%C5%82aty-za-przejazd-taks%C3%B3wk%C4%85', visto: VISTO },
  cracovia: { ini: 9, km: 4, min: 0, cur: 'PLN', desde: '2026', norma: 'Precios máximos de Cracovia para 2026 (zona I, laborables de 6 a 22 h)',
    fuente: 'https://krakow.pl/getPdf?dok_id=321432', visto: VISTO },
};

// Países donde la tarifa (o su máximo) es una sola para todo el país.
export const TAXI_PAIS = {
  'Irlanda': { ini: 4.40, incl: 500, km: [[15, 1.32], [null, 1.72]], min: 0, cur: 'EUR', desde: '2024-12-01', norma: 'National Maximum Taxi Fare (tarifa estándar)',
    fuente: 'https://www.transportforireland.ie/fares/taxi-fares/', visto: VISTO, nota: '1,32 €/km hasta que el taxímetro marca 23,60 €; después 1,72.' },
  'Países Bajos': { ini: 4.50, km: 3.31, pmin: 0.55, min: 0, cur: 'EUR', desde: '2027-01-01', norma: 'Tarifas máximas de taxi 2027 (Rijksoverheid)',
    fuente: 'https://www.rijksoverheid.nl/onderwerpen/taxi/vraag-en-antwoord/wat-zijn-de-kosten-voor-een-taxi', visto: VISTO,
    nota: 'Son máximos, y la página trae los de 2026 y los de 2027. Hasta el 31/12/2026 rigen 4,31 + 3,17 por km + 0,52 por minuto; con esos, el ejemplo oficial (7 km en 15 min) suma los tres: 34,30 €.' },
  'Portugal': { ini: 2.05, km: 0.60, pmin: 0.37, min: 0, cur: 'EUR', desde: '2027', norma: 'Regulamento n.º 1324-A/2026 de la AMT y valores de referencia para 2027 (comunicado del 29/10/2026)',
    fuente: 'https://www.amt-autoridade.pt/media/6186/comunicado-tarifas-a-vigor-nos-t%C3%A1xis-em-2027.pdf', visto: VISTO,
    nota: 'Precio = bandeirada + precio/km × distancia + precio/min × duración (fórmula del reglamento). Los taxímetros se adaptan hasta el 21/01/2027.' },
  'Malta': { ini: 3.50, km: [[1, 2.50], [5, 1.60], [10, 1.40], [15, 1.30], [20, 1.00], [null, 0.85]], min: 0, cur: 'EUR', desde: null, norma: 'Taxi Services Regulations (S.L. 499.59), tabla 1: tarifas máximas',
    fuente: 'https://legislation.mt/eli/sl/499.59/eng/pdf', visto: VISTO, nota: 'Rige cuando no corresponde una tarifa fija.' },
};

// Países donde cada ciudad fija su tarifa y hay ciudades leídas: una ciudad sin tarifa propia usa la mediana de los precios de las ciudades leídas
// de su país, para esa misma distancia (decisión de Claude, avisada a Franco el 26/12/2026).
// Francia, Suiza, Chequia y Hungría tienen una sola ciudad leída (Lyon, Ginebra, Praga, Budapest) y usan esa. Se sumaron cuando Franco pidió que
// ningún país quede sin un estimado (26/12/2026: «Un promedio con los datos que ya tenes»). Los países que no están acá ni en TAXI_PAIS usan la
// referencia general de Europa.
export const PAISES_CON_MEDIANA = ['España', 'Italia', 'Alemania', 'Austria', 'Bélgica', 'Reino Unido', 'Polonia', 'Francia', 'Suiza', 'Chequia', 'Hungría'];

// Leídas, pero NO en la fuente oficial: no se usan (esas ciudades muestran la referencia general) hasta que Franco decida si la fuente le alcanza.
// Para activar una, se pasa a TAXI_PAIS o TAXI_CIUDAD y se corre tests/unit/taxi.test.mjs.
export const TAXI_EN_ESPERA = {
  'Grecia': { ini: 1.80, km: 0.90, min: 4.00, cur: 'EUR', desde: '2026-09-18', norma: 'Decisión ministerial 147620/2026 (ΦΕΚ Β\' 5674/18-09-2026), tarifa n.º 1',
    fuente: 'https://www.taxheaven.gr/circulars/55396/147620-16-09-2026', visto: VISTO,
    nota: 'Texto de la decisión oficial, leído en una base legal privada (el boletín oficial griego no se pudo abrir).' },
};
