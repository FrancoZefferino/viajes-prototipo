// Subidas en funicular, teleférico y tren de montaña (v58.61). Archivo generado por scripts/subidas/generar.mjs. No se edita a mano: se cambian
// las definiciones (scripts/subidas/definiciones.mjs) y se genera de nuevo. Ver scripts/subidas/LEEME.md.
// Estaciones: © colaboradores de OpenStreetMap (ODbL). Minutos, precios y cierres: el sitio oficial de cada medio (`sitio`), leído el día `leido`.
// Por ciudad: s = sus subidas; f = lugares que el armado no elige nunca (cumbres, glaciares y casos dudosos).
// De cada subida: ab = estación de abajo [lat, lng] · p = paradas de abajo hacia arriba (min = minutos de viaje desde abajo; e: 1 = estimado) ·
// l = lugares de arriba: id → [índice de parada, minutos a pie desde la parada si el sitio oficial los da] · pr = el lugar principal ·
// ob = su lugar principal entra siempre al armado · precio (null = «se paga aparte, confirmalo») · cierres = [desde, hasta, nota] ·
// sem = cierres semanales [día (0 = domingo), meses, nota] · hasta = hasta qué fecha llega lo leído sobre cierres.
export const SUBIDAS = {
 "bergen": {
  "s": [
   {
    "id": "bergen-floibanen",
    "n": "Fløibanen",
    "m": "funi",
    "como": "funicular Fløibanen",
    "ob": false,
    "pr": "wd-Q1420616",
    "ab": [60.396692, 5.32913],
    "abN": "Fløibanen, nedre stasjon",
    "p": [
     {
      "n": "Fløyen",
      "ll": [60.394782, 5.342646],
      "min": 6
     }
    ],
    "l": {
     "wd-Q1420616": [
      0
     ],
     "wd-Q1771244": [
      0
     ]
    },
    "precio": {
     "t": "entre 150 y 230 coronas ida y vuelta por adulto, según la época (la página no dice el año)"
    },
    "cierres": [],
    "hasta": null,
    "sitio": "floyen.no",
    "leido": "2026-12-29",
    "siempre": 1
   },
   {
    "id": "bergen-ulriksbanen",
    "n": "Ulriksbanen",
    "m": "tele",
    "como": "teleférico Ulriksbanen",
    "ob": false,
    "pr": "wd-Q386192",
    "ab": [60.373962, 5.363803],
    "abN": "Ulriksbanen nedre stasjon",
    "p": [
     {
      "n": "Ulriken",
      "ll": [60.377307, 5.381014],
      "min": 4,
      "e": 1
     }
    ],
    "l": {
     "wd-Q386192": [
      0
     ]
    },
    "precio": {
     "t": "545 coronas ida y vuelta por adulto (la página no dice hasta cuándo)"
    },
    "cierres": [
     [
      "2026-12-31",
      "2026-12-31",
      "cerrado el 31 de diciembre de 2026"
     ],
     [
      "2027-01-07",
      "2027-01-31",
      "cerrado por mantenimiento del 7 al 31 de enero de 2027"
     ]
    ],
    "sem": [
     [
      1,
      [
       10,
       11,
       12,
       1,
       2,
       3
      ],
      "cierra los lunes de octubre a marzo"
     ]
    ],
    "hasta": null,
    "sitio": "ulriken643.no",
    "leido": "2026-12-29"
   }
  ],
  "f": []
 },
 "grindelwald": {
  "s": [
   {
    "id": "grindelwald-first",
    "n": "Firstbahn",
    "m": "tele",
    "como": "telecabina Firstbahn",
    "ob": true,
    "pr": "wd-Q154898",
    "ab": [46.625023, 8.041783],
    "abN": "Grindelwald (Firstbahn)",
    "p": [
     {
      "n": "First",
      "ll": [46.659867, 8.053782],
      "min": 25
     }
    ],
    "l": {
     "wd-Q154898": [
      0
     ],
     "wd-osmr2192945": [
      0
     ],
     "w-grindelwald-first-bachalpsee": [
      0
     ]
    },
    "precio": {
     "t": "CHF 76 ida y vuelta por persona (hasta el 30 de abril y desde el 1 de noviembre de 2027) o CHF 80 (de mayo a octubre de 2027)"
    },
    "cierres": [
     [
      "2027-10-25",
      "2027-11-26",
      "cerrado por revisión del 25 de octubre al 26 de noviembre de 2027 (dato en vivo del sitio: puede cambiar)"
     ]
    ],
    "hasta": "2027-12-11",
    "sitio": "jungfrau.ch",
    "leido": "2026-12-29"
   }
  ],
  "f": [
   "wd-Q4425",
   "wd-osmn344627857",
   "wd-osmr131338",
   "wd-osmr1124257"
  ]
 },
 "hallstatt": {
  "s": [
   {
    "id": "hallstatt-salzbergbahn",
    "n": "Salzbergbahn",
    "m": "funi",
    "como": "funicular Salzbergbahn",
    "ob": true,
    "pr": "wd-osmn7570123878",
    "ab": [47.556381, 13.645091],
    "abN": "Salzbergbahn Hallstatt",
    "p": [
     {
      "n": "Salzberg (estación de arriba)",
      "ll": [47.560334, 13.64303],
      "min": 3
     }
    ],
    "l": {
     "wd-osmn7570123878": [
      0
     ],
     "wd-Q2174349": [
      0
     ],
     "wd-Q14544359": [
      0
     ],
     "wd-osmw356237258": [
      0
     ],
     "wd-osmn4766732678": [
      0
     ]
    },
    "precio": {
     "t": "€ 29 ida y vuelta por adulto (2026 y 2027)"
    },
    "cierres": [
     [
      "2026-12-31",
      "2026-12-31",
      "cerrado el 31 de diciembre"
     ],
     [
      "2027-01-07",
      "2027-01-29",
      "cerrado del 7 al 29 de enero de 2027"
     ],
     [
      "2027-12-24",
      "2027-12-24",
      "cerrado el 24 de diciembre"
     ],
     [
      "2027-12-31",
      "2027-12-31",
      "cerrado el 31 de diciembre"
     ]
    ],
    "hasta": "2028-01-06",
    "sitio": "salzwelten.at",
    "leido": "2026-12-29"
   },
   {
    "id": "hallstatt-krippenstein",
    "n": "Dachstein Krippenstein",
    "m": "tele",
    "como": "teleférico Dachstein Krippenstein",
    "ob": false,
    "pr": "wd-Q245432",
    "ab": [47.548059, 13.705299],
    "abN": "Talstation Obertraun",
    "p": [
     {
      "n": "Krippenstein",
      "ll": [47.523203, 13.693302],
      "min": 16,
      "e": 1
     }
    ],
    "l": {
     "wd-Q245432": [0, 40]
    },
    "precio": {
     "t": "Panorama-Ticket, ida y vuelta por adulto comprado en línea: € 47,60 en el invierno 2026/27 y € 48,40 en el verano de 2027"
    },
    "cierres": [
     [
      "2027-03-30",
      "2027-04-30",
      "sin servicio entre la temporada de invierno (hasta el 29 de marzo de 2027) y la de verano (desde el 1 de mayo)"
     ]
    ],
    "hasta": "2027-11-01",
    "sitio": "dachstein-salzkammergut.com",
    "leido": "2026-12-29"
   }
  ],
  "f": [
   "wd-Q1620179",
   "wd-osmn4005535173",
   "wd-osmn3087213809",
   "wd-osmn1792514373"
  ]
 },
 "innsbruck": {
  "s": [
   {
    "id": "innsbruck-nordkette",
    "n": "Nordkette",
    "m": "funi",
    "como": "funicular y teleféricos de Nordkette",
    "ob": false,
    "pr": "wd-Q1635786",
    "ab": [47.271057, 11.395455],
    "abN": "Altstadt",
    "p": [
     {
      "n": "Hafelekar",
      "ll": [47.311976, 11.383566],
      "min": 30,
      "e": 1
     }
    ],
    "l": {
     "wd-Q1635786": [
      0
     ]
    },
    "precio": {
     "t": "€ 59 ida y vuelta por adulto, de Innsbruck a Hafelekar (hasta el 7 de noviembre de 2027)"
    },
    "cierres": [
     [
      "2027-04-26",
      "2027-04-30",
      "cerrado por revisión del 26 al 30 de abril de 2027"
     ]
    ],
    "hasta": "2027-11-07",
    "sitio": "nordkette.com",
    "leido": "2026-12-29"
   }
  ],
  "f": []
 },
 "lauterbrunnen": {
  "s": [
   {
    "id": "lauterbrunnen-murren",
    "n": "Lauterbrunnen – Mürren",
    "m": "tele",
    "como": "teleférico y tren a Mürren",
    "ob": true,
    "pr": "wd-Q675392",
    "ab": [46.598768, 7.907198],
    "abN": "Lauterbrunnen",
    "p": [
     {
      "n": "Mürren",
      "ll": [46.563689, 7.897119],
      "min": 18,
      "e": 1,
      "precio": {
       "t": "CHF 24.80 ida y vuelta por persona hasta Mürren (hasta el 11 de diciembre de 2027)"
      }
     },
     {
      "n": "Birg",
      "ll": [46.562107, 7.85805],
      "min": 29,
      "e": 1,
      "como": "teleférico y tren a Mürren, y teleférico a Birg",
      "tr": "teleférico Mürren–Birg"
     }
    ],
    "l": {
     "wd-Q675392": [
      0
     ],
     "wd-Q11151331": [
      1
     ]
    },
    "precio": null,
    "cierres": [
     [
      "2027-04-19",
      "2027-04-30",
      "cerrado por revisión del 19 al 30 de abril de 2027"
     ],
     [
      "2027-10-25",
      "2027-11-05",
      "cerrado por revisión del 25 de octubre al 5 de noviembre de 2027"
     ]
    ],
    "hasta": "2027-12-11",
    "sitio": "jungfrau.ch",
    "leido": "2026-12-29"
   },
   {
    "id": "lauterbrunnen-wengen",
    "n": "Wengernalpbahn",
    "m": "tren",
    "como": "tren de cremallera a Wengen",
    "ob": false,
    "pr": "wd-Q589968",
    "ab": [46.598427, 7.908092],
    "abN": "Lauterbrunnen",
    "p": [
     {
      "n": "Wengen",
      "ll": [46.604875, 7.921065],
      "min": 12
     }
    ],
    "l": {
     "wd-Q589968": [
      0
     ]
    },
    "precio": {
     "t": "CHF 14.80 ida y vuelta por persona (hasta el 11 de diciembre de 2027)"
    },
    "cierres": [],
    "hasta": null,
    "sitio": "jungfrau.ch",
    "leido": "2026-12-29"
   }
  ],
  "f": []
 },
 "zermatt": {
  "s": [
   {
    "id": "zermatt-gornergrat",
    "n": "Gornergrat Bahn",
    "m": "tren",
    "como": "tren de cremallera Gornergrat Bahn",
    "ob": true,
    "pr": "wd-Q666796",
    "ab": [46.023799, 7.749082],
    "abN": "Zermatt GGB",
    "p": [
     {
      "n": "Rotenboden",
      "ll": [45.984472, 7.765428],
      "min": 26,
      "e": 1,
      "precio": {
       "t": "CHF 96 ida y vuelta por adulto hasta Rotenboden (de noviembre de 2026 a abril de 2027)"
      }
     },
     {
      "n": "Gornergrat",
      "ll": [45.983316, 7.782306],
      "min": 33
     }
    ],
    "l": {
     "wd-Q666796": [
      1
     ],
     "wd-osmn13479390068": [
      1
     ],
     "wd-osmw296194816": [
      1
     ],
     "wd-Q672967": [
      0
     ]
    },
    "precio": {
     "t": "CHF 102 ida y vuelta por adulto de noviembre de 2026 a abril de 2027; en verano el sitio anuncia CHF 132, sin año"
    },
    "cierres": [
     [
      "2027-11-07",
      "2027-11-20",
      "corte de servicio previsto del 7 al 20 de noviembre de 2027"
     ]
    ],
    "hasta": "2027-12-31",
    "sitio": "gornergrat.ch",
    "leido": "2026-12-29"
   },
   {
    "id": "zermatt-sunnegga-rothorn",
    "n": "Sunnegga – Blauherd – Rothorn",
    "m": "funi",
    "como": "funicular de Sunnegga",
    "ob": false,
    "pr": "wd-Q1771753",
    "ab": [46.022506, 7.751732],
    "abN": "Sunneggabahn Talstation",
    "p": [
     {
      "n": "Sunnegga",
      "ll": [46.017295, 7.770062],
      "min": 5,
      "precio": {
       "t": "CHF 26 ida y vuelta por adulto hasta Sunnegga (hasta el 30 de abril de 2027) o CHF 36 (de mayo a octubre de 2027)"
      }
     },
     {
      "n": "Blauherd",
      "ll": [46.016599, 7.788317],
      "min": 20,
      "como": "funicular y telecabina a Blauherd",
      "tr": "telecabina Sunnegga–Blauherd",
      "precio": {
       "t": "CHF 51 ida y vuelta por adulto hasta Blauherd (hasta el 30 de abril de 2027) o CHF 68 (de mayo a octubre de 2027)"
      },
      "cierres": [
       [
        "2027-10-04",
        "2027-10-17",
        "los tramos de Sunnegga a Blauherd y a Rothorn funcionan en verano hasta el 3 de octubre de 2027"
       ]
      ]
     },
     {
      "n": "Rothorn",
      "ll": [46.021495, 7.79735],
      "min": 35,
      "como": "funicular, telecabina y teleférico a Rothorn",
      "tr": "teleférico Blauherd–Rothorn",
      "precio": {
       "t": "CHF 70 ida y vuelta por adulto hasta Rothorn (hasta el 30 de abril de 2027) o CHF 96 (de mayo a octubre de 2027)"
      }
     }
    ],
    "l": {
     "wd-Q1771753": [
      0
     ],
     "wd-Q1626806": [
      1
     ],
     "wd-osmw234985032": [
      1
     ],
     "wd-Q607178": [
      1
     ],
     "wd-osmn11537289295": [
      2
     ]
    },
    "precio": null,
    "cierres": [
     [
      "2027-04-12",
      "2027-07-02",
      "funicular de Sunnegga cerrado por mantenimiento del 12 de abril al 2 de julio de 2027"
     ]
    ],
    "hasta": "2027-10-17",
    "sitio": "matterhornparadise.ch",
    "leido": "2026-12-29"
   },
   {
    "id": "zermatt-schwarzsee",
    "n": "Matterhorn Express",
    "m": "tele",
    "como": "telecabina Matterhorn Express",
    "ob": false,
    "pr": "wd-Q668432",
    "ab": [46.014642, 7.742664],
    "abN": "Zermatt",
    "p": [
     {
      "n": "Schwarzsee",
      "ll": [45.992196, 7.709073],
      "min": 20
     }
    ],
    "l": {
     "wd-Q668432": [
      0
     ]
    },
    "precio": {
     "t": "CHF 53 ida y vuelta por adulto (hasta el 30 de abril de 2027) o CHF 70 (de mayo a octubre de 2027)"
    },
    "cierres": [
     [
      "2027-05-03",
      "2027-06-11",
      "el tramo de Furi a Schwarzsee no funciona del 3 de mayo al 11 de junio de 2027"
     ],
     [
      "2027-09-27",
      "2027-10-31",
      "el tramo de Furi a Schwarzsee no funciona del 27 de septiembre al 31 de octubre de 2027"
     ]
    ],
    "hasta": "2027-10-31",
    "sitio": "matterhornparadise.ch",
    "leido": "2026-12-29"
   }
  ],
  "f": [
   "wd-osmn11537755196",
   "wd-osmn12040710945",
   "wd-osmw32462470",
   "wd-Q351031"
  ]
 }
};
