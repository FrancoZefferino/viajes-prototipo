// v58.68 · PASEOS TÍPICOS de cada ciudad, en orden de prioridad (lista aprobada por Franco el 30/12/2026).
// Es un DATO de cada ciudad, no una fórmula. Se probaron dos fórmulas y ninguna alcanza: por cuántos lugares importantes toca el paseo,
// Gran Vía queda última en Madrid; por visitas al artículo de Wikipedia del paseo, «Orillas del Sena» queda 12.ª de 13 en París.
// Cada id es un paseo de la app de esa ciudad (src/data/paseos/<ciudad>.js; lo comprueba tests/unit/zonas.test.mjs).
// Qué hace el armado con esto: lib/zonas.js y lib/autoplan.js (punto 11). Una ciudad que no está acá no tiene típicos: sus paseos se
// suman como siempre. Para sumar una ciudad se agrega su lista acá, con el OK de Franco (es contenido, igual que los paseos).
export const TIPICOS = {
  madrid: ['w-m-granvia', 'w-m-retiro', 'w-m-austrias'],              // Gran Vía · El Retiro · Madrid de los Austrias
  paris: ['w-sena', 'w-montmartre', 'w-champs'],                      // Orillas del Sena · Montmartre · Campos Elíseos
  roma: ['w-r-centro', 'w-r-antigua', 'w-r-trastevere'],              // Centro histórico · Roma Antigua · Trastevere
  praga: ['w-p-real', 'w-p-petrin', 'w-p-josefov'],                   // Camino Real · Malá Strana y Petřín · Barrio Judío
  viena: ['w-vi-ring', 'w-vi-centro', 'w-vi-schonbrunn'],             // Ringstrasse · Centro (San Esteban al Hofburg) · Jardines de Schönbrunn
  salzburgo: ['w-salzburgo-altstadt', 'w-salzburgo-monchsberg'],      // Altstadt · Mönchsberg
};
