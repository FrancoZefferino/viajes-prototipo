// v58.61 · SUBIDAS (definido con Franco el 29/12/2026). Lo único que se escribe a mano de cada subida en funicular, teleférico o tren de
// montaña: qué estaciones usa, qué lugares del catálogo quedan arriba y lo leído en el sitio oficial (minutos, precio y cierres), con su fuente.
// Con esto y las estaciones de OpenStreetMap, scripts/subidas/generar.mjs escribe src/data/subidas.js. Ver LEEME.md.
//
// REGLAS (no se aflojan sin el OK de Franco):
//   · Ninguna coordenada a mano: las estaciones se nombran por su clave de OpenStreetMap («n…», «w…») o por una parada de un recorrido
//     («r…:Nombre»), y el generador les pone la ubicación de lo descargado (rama importador-datos, raw/transporte/).
//   · Un lugar va «arriba» solo si se llega por la subida. Cada uno lleva su motivo. La altura sola no alcanza.
//   · Minutos, precio y cierres: SOLO del sitio oficial del medio, con la fecha en que se leyó (`leido`). Lo que el sitio no dice queda sin
//     dato: los minutos se estiman (y se muestran como estimados) y el precio dice «se paga aparte, confirmalo». Nunca de memoria.
//   · `fuera`: cumbres, glaciares y casos dudosos. El armado no los elige nunca; siguen en el mapa y se pueden sumar a mano.
//   · `abajo`: lugares que parecen de montaña y NO lo son (se confirmó que se llega a pie o en transporte común). Quedan como siempre.
//
// Campos de una subida:
//   id, nombre, medio ('funi' | 'tele' | 'tren'), como (cómo se dice en un tramo: «en …»), obligatoria (su lugar principal entra siempre al armado)
//   abajo: la estación de abajo · paradas: [{ nombre, osm, via?, min?, fuenteMin?, como?, tramo?, precio?, cierres? }] de abajo hacia arriba
//     como = cómo se dice subir hasta esa parada, si no alcanza con el de la subida · tramo = cómo se dice el trecho desde la parada anterior
//     (para ir de una parada a otra sin bajar: «teleférico Mürren–Birg»)
//     min = minutos de viaje desde la estación de abajo, con los cambios, según el sitio oficial. Sin `min` se estima.
//     aprox: true = el sitio no da ese total exacto (da un tope, o los tramos sin los cambios): `min` se muestra como estimado («~»)
//   lugares: [{ id, parada (índice), principal?, pieMin?, fuentePie?, motivo }] · pieMin: minutos a pie desde la parada, si el sitio oficial los da
//   precio: { texto, fuente } · cierres: [{ desde, hasta, nota }] (fechas AAAA-MM-DD, las dos incluidas) · semanal: [{ dia (0 = domingo), meses }]
//   hasta: hasta qué fecha llega lo leído sobre cierres (después, la app avisa que no hay fechas) · sitio y leido: de dónde y cuándo se leyó
const LEIDO = '2026-12-29';

export const DEFINICIONES = {
  hallstatt: {
    subidas: [
      {
        id: 'hallstatt-salzbergbahn', nombre: 'Salzbergbahn', medio: 'funi', como: 'funicular Salzbergbahn', obligatoria: true,
        abajo: 'n14313436',
        paradas: [
          { nombre: 'Salzberg (estación de arriba)', osm: 'n14313440', min: 3,
            fuenteMin: 'salzwelten.at, nota de prensa del 28/8/2026: «Fahrzeit: 2,6 min»' },
        ],
        lugares: [
          { id: 'wd-osmn7570123878', parada: 0, principal: true, motivo: 'Welterbe-Blick: la pasarela mirador está junto a la estación de arriba' },
          { id: 'wd-Q2174349', parada: 0, motivo: 'Rudolfsturm: la torre está junto a la estación de arriba' },
          { id: 'wd-Q14544359', parada: 0, motivo: 'Yacimiento de Hallstatt: la necrópolis está en el valle alto del Salzberg, arriba del funicular' },
          { id: 'wd-osmw356237258', parada: 0, motivo: 'Schaugrab: la tumba de muestra está en el valle alto, en el camino a la mina' },
          { id: 'wd-osmn4766732678', parada: 0, motivo: 'Salzwelten: la visita a la mina empieza en el valle alto (salzwelten.at vende «mina con funicular»); el punto del catálogo es la boletería, al lado de la estación de abajo' },
        ],
        precio: { texto: '€ 29 ida y vuelta por adulto (2026 y 2027)', fuente: 'https://www.salzwelten.at/de/hallstatt/preise-oeffnungszeiten' },
        cierres: [
          { desde: '2026-12-31', hasta: '2026-12-31', nota: 'cerrado el 31 de diciembre' },
          { desde: '2027-01-07', hasta: '2027-01-29', nota: 'cerrado del 7 al 29 de enero de 2027' },
          { desde: '2027-12-24', hasta: '2027-12-24', nota: 'cerrado el 24 de diciembre' },
          { desde: '2027-12-31', hasta: '2027-12-31', nota: 'cerrado el 31 de diciembre' },
        ],
        hasta: '2028-01-06', sitio: 'salzwelten.at', leido: LEIDO,
      },
      {
        id: 'hallstatt-krippenstein', nombre: 'Dachstein Krippenstein', medio: 'tele', como: 'teleférico Dachstein Krippenstein', obligatoria: false,
        abajo: 'w85485482',
        paradas: [
          // el sitio no dice cuánto tarda (solo «cada 15 minutos»): los minutos se estiman
          { nombre: 'Krippenstein', osm: 'w85485486', via: ['w25732348'] },
        ],
        lugares: [
          { id: 'wd-Q245432', parada: 0, principal: true, pieMin: 40,
            fuentePie: 'dachstein-salzkammergut.com (5fingers): «Startpunkt = Bergstation Krippenstein», «Gehzeit = ca. 35 bis 40 Minuten»',
            motivo: 'Mirador 5 Fingers: se llega caminando desde la estación Krippenstein, la de arriba del segundo tramo' },
        ],
        precio: { texto: 'Panorama-Ticket, ida y vuelta por adulto comprado en línea: € 47,60 en el invierno 2026/27 y € 48,40 en el verano de 2027',
          fuente: 'https://www.dachstein-salzkammergut.com/de/tickets-angebote/tickets-sommer/einzeltarife' },
        cierres: [
          { desde: '2027-03-30', hasta: '2027-04-30', nota: 'sin servicio entre la temporada de invierno (hasta el 29 de marzo de 2027) y la de verano (desde el 1 de mayo)' },
        ],
        hasta: '2027-11-01', sitio: 'dachstein-salzkammergut.com', leido: LEIDO,
      },
    ],
    fuera: [
      { id: 'wd-Q1620179', motivo: 'Hirlatzhöhle: cueva de montaña sin visita turística' },
      { id: 'wd-osmn4005535173', motivo: 'Äußerer Schönbühel: paraje de montaña en la meseta del Dachstein; no se va de paseo' },
      { id: 'wd-osmn3087213809', motivo: 'Blekarkogel: cumbre; no se va de paseo' },
      { id: 'wd-osmn1792514373', motivo: 'Kaiser Franz Josef Förderstollen: bocamina en la ladera, entre el pueblo y el valle alto. CASO DUDOSO: no se pudo confirmar por dónde se llega; no entra hasta confirmarlo' },
    ],
    abajo: [
      { id: 'wd-osmn761547893', motivo: 'Simonydenkmal: está en el fondo del valle de Echern; se llega caminando por el valle' },
      { id: 'wd-osmr21485', motivo: 'Hallstätter See: el lago está al nivel del pueblo' },
    ],
  },

  innsbruck: {
    subidas: [
      {
        id: 'innsbruck-nordkette', nombre: 'Nordkette', medio: 'funi', como: 'funicular y teleféricos de Nordkette', obligatoria: false,
        abajo: 'n275808921',
        paradas: [
          { nombre: 'Hafelekar', osm: 'n275415175', via: ['n275810487', 'n274379246'], min: 30, aprox: true,
            fuenteMin: 'nordkette.com: del centro a Hafelekar «in weniger als 30 Minuten» (funicular 8 min, Seegrubenbahn 6,5 y Hafelekarbahn 2,5, más los dos cambios, que no dice cuánto llevan). Se usa el tope de 30 y se muestra como estimado' },
        ],
        lugares: [
          { id: 'wd-Q1635786', parada: 0, principal: true, motivo: 'Nordkettenbahn («Top of Innsbruck»): lo que se visita es la estación Hafelekar, arriba del último teleférico' },
        ],
        precio: { texto: '€ 59 ida y vuelta por adulto, de Innsbruck a Hafelekar (hasta el 7 de noviembre de 2027)', fuente: 'https://nordkette.com/service/tarife/' },
        cierres: [
          { desde: '2027-04-26', hasta: '2027-04-30', nota: 'cerrado por revisión del 26 al 30 de abril de 2027' },
        ],
        hasta: '2027-11-07', sitio: 'nordkette.com', leido: LEIDO,
      },
    ],
    fuera: [],
    abajo: [
      { id: 'wd-Q1319073', motivo: 'Alpenzoo: se llega a pie o en ómnibus desde el centro (el paseo de la app termina ahí); el funicular es una opción, no la única' },
      { id: 'wd-Q1407602', motivo: 'Schloss Weiherburg: al lado del Alpenzoo; se llega a pie' },
      { id: 'wd-Q683996', motivo: 'Bergisel: colina en el borde sur de la ciudad; se llega en tranvía y a pie' },
    ],
  },

  zermatt: {
    subidas: [
      {
        id: 'zermatt-gornergrat', nombre: 'Gornergrat Bahn', medio: 'tren', como: 'tren de cremallera Gornergrat Bahn', obligatoria: true,
        abajo: 'r12267970:Zermatt GGB',
        paradas: [
          // el sitio no dice cuánto tarda hasta Rotenboden: se estima en proporción al recorrido
          { nombre: 'Rotenboden', osm: 'r12267970:Rotenboden',
            precio: { texto: 'CHF 96 ida y vuelta por adulto hasta Rotenboden (de noviembre de 2026 a abril de 2027)', fuente: 'https://www.gornergrat.ch/en/pages/prices-gornergrat-bahn' } },
          { nombre: 'Gornergrat', osm: 'r12267970:Gornergrat', min: 33,
            fuenteMin: 'gornergrat.ch: «The Gornergrat Bahn takes 33 minutes from Zermatt to the Gornergrat.»' },
        ],
        lugares: [
          { id: 'wd-Q666796', parada: 1, principal: true, motivo: 'Gornergrat: la cresta y su mirador están en la estación final del tren' },
          { id: 'wd-osmn13479390068', parada: 1, motivo: 'Golden Spot: mirador junto a la estación Gornergrat' },
          { id: 'wd-osmw296194816', parada: 1, motivo: 'Zooom the Matterhorn: está en el edificio de la cumbre del Gornergrat' },
          { id: 'wd-Q672967', parada: 0, motivo: 'Riffelsee: el lago está a unos minutos a pie de la estación Rotenboden' },
        ],
        precio: { texto: 'CHF 102 ida y vuelta por adulto de noviembre de 2026 a abril de 2027; en verano el sitio anuncia CHF 132, sin año', fuente: 'https://www.gornergrat.ch/en/pages/prices-gornergrat-bahn' },
        cierres: [
          { desde: '2027-11-07', hasta: '2027-11-20', nota: 'corte de servicio previsto del 7 al 20 de noviembre de 2027' },
        ],
        hasta: '2027-12-31', sitio: 'gornergrat.ch', leido: LEIDO,
      },
      {
        id: 'zermatt-sunnegga-rothorn', nombre: 'Sunnegga – Blauherd – Rothorn', medio: 'funi', como: 'funicular de Sunnegga', obligatoria: false,
        abajo: 'n247119169',
        paradas: [
          { nombre: 'Sunnegga', osm: 'n240135050', min: 5,
            fuenteMin: 'matterhornparadise.ch (tickets/sunnegga): «After just 4.5 minutes on the underground funicular…»',
            precio: { texto: 'CHF 26 ida y vuelta por adulto hasta Sunnegga (hasta el 30 de abril de 2027) o CHF 36 (de mayo a octubre de 2027)', fuente: 'https://www.matterhornparadise.ch/en/information/tickets-prices/sightseeing-tickets' } },
          { nombre: 'Blauherd', osm: 'n240139870', min: 20, como: 'funicular y telecabina a Blauherd', tramo: 'telecabina Sunnegga–Blauherd',
            fuenteMin: 'matterhornparadise.ch (tickets/blauherd): «around 20 minutes, including changes»',
            precio: { texto: 'CHF 51 ida y vuelta por adulto hasta Blauherd (hasta el 30 de abril de 2027) o CHF 68 (de mayo a octubre de 2027)', fuente: 'https://www.matterhornparadise.ch/en/information/tickets-prices/sightseeing-tickets' },
            cierres: [{ desde: '2027-10-04', hasta: '2027-10-17', nota: 'los tramos de Sunnegga a Blauherd y a Rothorn funcionan en verano hasta el 3 de octubre de 2027' }] },
          { nombre: 'Rothorn', osm: 'n3400307817', min: 35, como: 'funicular, telecabina y teleférico a Rothorn', tramo: 'teleférico Blauherd–Rothorn',
            fuenteMin: 'matterhornparadise.ch (tickets/rothorn): «around 35 minutes»',
            precio: { texto: 'CHF 70 ida y vuelta por adulto hasta Rothorn (hasta el 30 de abril de 2027) o CHF 96 (de mayo a octubre de 2027)', fuente: 'https://www.matterhornparadise.ch/en/information/tickets-prices/sightseeing-tickets' } },
        ],
        lugares: [
          { id: 'wd-Q1771753', parada: 0, principal: true, motivo: 'Sunnegga: la terraza está en la estación de arriba del funicular' },
          { id: 'wd-Q1626806', parada: 1, motivo: 'Stellisee: se llega caminando desde Blauherd (primer lago del camino de los cinco lagos)' },
          { id: 'wd-osmw234985032', parada: 1, motivo: 'Grindjisee: segundo lago del camino de los cinco lagos, que sale de Blauherd' },
          { id: 'wd-Q607178', parada: 1, motivo: 'Grünsee: tercer lago del camino de los cinco lagos, que sale de Blauherd' },
          { id: 'wd-osmn11537289295', parada: 2, motivo: 'Unterrothorn: la cumbre es la estación Rothorn del teleférico' },
        ],
        precio: null,
        cierres: [
          { desde: '2027-04-12', hasta: '2027-07-02', nota: 'funicular de Sunnegga cerrado por mantenimiento del 12 de abril al 2 de julio de 2027' },
        ],
        hasta: '2027-10-17', sitio: 'matterhornparadise.ch', leido: LEIDO,
      },
      {
        id: 'zermatt-schwarzsee', nombre: 'Matterhorn Express', medio: 'tele', como: 'telecabina Matterhorn Express', obligatoria: false,
        abajo: 'n240240207',
        paradas: [
          { nombre: 'Schwarzsee', osm: 'n3404216693', via: ['n240240209'], min: 20,
            fuenteMin: 'matterhornparadise.ch (tickets/schwarzsee): «in 20 minutes on the Matterhorn Express, including changes»' },
        ],
        lugares: [
          { id: 'wd-Q668432', parada: 0, principal: true, motivo: 'Schwarzsee: el lago está al lado de la estación del mismo nombre' },
        ],
        precio: { texto: 'CHF 53 ida y vuelta por adulto (hasta el 30 de abril de 2027) o CHF 70 (de mayo a octubre de 2027)', fuente: 'https://www.matterhornparadise.ch/en/information/tickets-prices/sightseeing-tickets' },
        cierres: [
          { desde: '2027-05-03', hasta: '2027-06-11', nota: 'el tramo de Furi a Schwarzsee no funciona del 3 de mayo al 11 de junio de 2027' },
          { desde: '2027-09-27', hasta: '2027-10-31', nota: 'el tramo de Furi a Schwarzsee no funciona del 27 de septiembre al 31 de octubre de 2027' },
        ],
        hasta: '2027-10-31', sitio: 'matterhornparadise.ch', leido: LEIDO,
      },
    ],
    fuera: [
      { id: 'wd-osmn11537755196', motivo: 'Bösentrift: paraje de alta montaña; no se va de paseo' },
      { id: 'wd-osmn12040710945', motivo: 'Eseltschuggen: cumbre; no se va de paseo' },
      { id: 'wd-osmw32462470', motivo: 'Gabelhorngletscher: glaciar; no se va de paseo' },
      { id: 'wd-Q351031', motivo: 'Riffelalptram: es el tranvía que une la estación Riffelalp con un hotel, no una visita. CASO DUDOSO: está en el catálogo como museo' },
    ],
    abajo: [],
  },

  grindelwald: {
    subidas: [
      {
        id: 'grindelwald-first', nombre: 'Firstbahn', medio: 'tele', como: 'telecabina Firstbahn', obligatoria: true,
        abajo: 'n272868374',
        paradas: [
          { nombre: 'First', osm: 'w1338563085', via: ['r3114039:Bort', 'r3114039:Schreckfeld'], min: 25,
            fuenteMin: 'jungfrau.ch (grindelwaldfirst): «takes you to First in just 25 minutes»' },
        ],
        lugares: [
          { id: 'wd-Q154898', parada: 0, principal: true, motivo: 'First: la cumbre y su pasarela están en la estación de arriba' },
          { id: 'wd-osmr2192945', parada: 0, motivo: 'Bachalpsee: se llega caminando desde First (unos 3 km)' },
          { id: 'w-grindelwald-first-bachalpsee', parada: 0, motivo: 'paseo de la app que empieza en First y termina en el Bachalpsee' },
        ],
        precio: { texto: 'CHF 76 ida y vuelta por persona (hasta el 30 de abril y desde el 1 de noviembre de 2027) o CHF 80 (de mayo a octubre de 2027)',
          fuente: 'https://dam.media.jungfrau.ch/image/upload/v1796629497/Jungfraubahnen_Fahrpreise_Preisliste_2027.pdf' },
        cierres: [
          { desde: '2027-10-25', hasta: '2027-11-26', nota: 'cerrado por revisión del 25 de octubre al 26 de noviembre de 2027 (dato en vivo del sitio: puede cambiar)' },
        ],
        hasta: '2027-12-11', sitio: 'jungfrau.ch', leido: LEIDO,
      },
    ],
    fuera: [
      { id: 'wd-Q4425', motivo: 'Eiger: cumbre de 3.967 m; no se va de paseo' },
      { id: 'wd-osmn344627857', motivo: 'Wetterhorn: cumbre; no se va de paseo' },
      { id: 'wd-osmr131338', motivo: 'Grindelwald-Fiescherfirn: glaciar; no se va de paseo' },
      { id: 'wd-osmr1124257', motivo: 'Oberer Grindelwaldgletscher: glaciar; no se va de paseo' },
    ],
    abajo: [],
  },

  lauterbrunnen: {
    subidas: [
      {
        id: 'lauterbrunnen-murren', nombre: 'Lauterbrunnen – Mürren', medio: 'tele', como: 'teleférico y tren a Mürren', obligatoria: true,
        abajo: 'r1627878:Lauterbrunnen',
        paradas: [
          { nombre: 'Mürren', osm: 'n13991021971', via: ['n12997356529', 'r1627877:Winteregg'], min: 18, aprox: true,
            fuenteMin: 'jungfrau.ch: teleférico 4 minutos y tren 11 (15 de viaje); el cambio en Grütschalp no lo dice. Se usa 18, que es lo que da el horario 2027 publicado en schilthorn.ch, y se muestra como estimado',
            precio: { texto: 'CHF 24.80 ida y vuelta por persona hasta Mürren (hasta el 11 de diciembre de 2027)',
              fuente: 'https://dam.media.jungfrau.ch/image/upload/v1796629497/Jungfraubahnen_Fahrpreise_Preisliste_2027.pdf' } },
          // de Mürren a Birg: se cruza el pueblo a pie y se toma el teleférico del Schilthorn. El sitio no da el tiempo total: se estima
          { nombre: 'Birg', osm: 'r2446261:Birg', como: 'teleférico y tren a Mürren, y teleférico a Birg', tramo: 'teleférico Mürren–Birg' },
        ],
        lugares: [
          { id: 'wd-Q675392', parada: 0, principal: true, motivo: 'Mürren: pueblo sin autos en la terraza de arriba; se llega en teleférico y tren' },
          { id: 'wd-Q11151331', parada: 1, motivo: 'Birg: estación intermedia del teleférico del Schilthorn, arriba de Mürren' },
        ],
        precio: null,   // hasta Birg no hay precio confirmado (el de la tarifa leída venció el 12/12/2026): «se paga aparte, confirmalo»
        cierres: [
          { desde: '2027-04-19', hasta: '2027-04-30', nota: 'cerrado por revisión del 19 al 30 de abril de 2027' },
          { desde: '2027-10-25', hasta: '2027-11-05', nota: 'cerrado por revisión del 25 de octubre al 5 de noviembre de 2027' },
        ],
        hasta: '2027-12-11', sitio: 'jungfrau.ch', leido: LEIDO,
      },
      {
        id: 'lauterbrunnen-wengen', nombre: 'Wengernalpbahn', medio: 'tren', como: 'tren de cremallera a Wengen', obligatoria: false,
        abajo: 'r3090322:Lauterbrunnen',
        paradas: [
          { nombre: 'Wengen', osm: 'r3090322:Wengen', min: 12,
            fuenteMin: 'jungfrau.ch (Wengernalpbahn): «The trip from Lauterbrunnen to Wengen takes 12 minutes.»' },
        ],
        lugares: [
          { id: 'wd-Q589968', parada: 0, principal: true, motivo: 'Wengen: pueblo sin autos en la ladera; se llega en el tren de cremallera' },
        ],
        precio: { texto: 'CHF 14.80 ida y vuelta por persona (hasta el 11 de diciembre de 2027)',
          fuente: 'https://dam.media.jungfrau.ch/image/upload/v1796629497/Jungfraubahnen_Fahrpreise_Preisliste_2027.pdf' },
        cierres: [],
        hasta: null, sitio: 'jungfrau.ch', leido: LEIDO,
      },
    ],
    fuera: [],
    abajo: [
      { id: 'wd-Q679832', motivo: 'Stechelberg: está en el fondo del valle; se llega en ómnibus' },
    ],
  },

  bergen: {
    subidas: [
      {
        id: 'bergen-floibanen', nombre: 'Fløibanen', medio: 'funi', como: 'funicular Fløibanen', obligatoria: false,
        abajo: 'n17980710',
        paradas: [
          { nombre: 'Fløyen', osm: 'n1768574459', min: 6, fuenteMin: 'floyen.no: «takes just six minutes»' },
        ],
        lugares: [
          { id: 'wd-Q1420616', parada: 0, principal: true, motivo: 'Fløyen: el mirador está en la estación de arriba del funicular' },
          { id: 'wd-Q1771244', parada: 0, motivo: 'Rundemanen: cumbre a la que se llega caminando desde Fløyen (unos 3 km)' },
        ],
        precio: { texto: 'entre 150 y 230 coronas ida y vuelta por adulto, según la época (la página no dice el año)', fuente: 'https://www.floyen.no/en/floibanen/prices-and-ticket-types' },
        cierres: [],
        hasta: null, sitio: 'floyen.no', leido: LEIDO, todoElAnio: 'floyen.no: «every day of the year»',
      },
      {
        id: 'bergen-ulriksbanen', nombre: 'Ulriksbanen', medio: 'tele', como: 'teleférico Ulriksbanen', obligatoria: false,
        abajo: 'w38093635',
        paradas: [
          // el sitio no dice cuánto tarda (solo la frecuencia): los minutos se estiman
          { nombre: 'Ulriken', osm: 'w38093636' },
        ],
        lugares: [
          { id: 'wd-Q386192', parada: 0, principal: true, motivo: 'Ulriken: la cumbre es la estación de arriba del teleférico' },
        ],
        precio: { texto: '545 coronas ida y vuelta por adulto (la página no dice hasta cuándo)', fuente: 'https://ulriken643.no/en/prices' },
        cierres: [
          { desde: '2026-12-31', hasta: '2026-12-31', nota: 'cerrado el 31 de diciembre de 2026' },
          { desde: '2027-01-07', hasta: '2027-01-31', nota: 'cerrado por mantenimiento del 7 al 31 de enero de 2027' },
        ],
        semanal: [{ dia: 1, meses: [10, 11, 12, 1, 2, 3], nota: 'cierra los lunes de octubre a marzo' }],
        hasta: null, sitio: 'ulriken643.no', leido: LEIDO,
      },
    ],
    fuera: [],
    abajo: [],
  },
};
