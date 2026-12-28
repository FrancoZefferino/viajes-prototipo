// v58.60 · PUEBLOS: lo que NO sale de la regla (scripts/pueblos/regla.mjs) y se decide a mano. Cada línea lleva su motivo y quién lo decidió.
// No se suma ni se saca una ciudad de acá sin el OK de Franco.

// ADENTRO: son pueblos aunque pasen los 20.000 habitantes. Lo demás de la regla lo tienen que cumplir igual (núcleo en 1,5 km y un paseo que
// pase por 4 lugares o más): si dejan de cumplirlo, generar.mjs frena.
export const ADENTRO = {
  asis: 'Franco, 28/12/2026: se aceptó como excepción (27.410 habitantes el municipio; el casco antiguo se recorre entero a pie)',
  kutnahora: 'Franco, 28/12/2026: se aceptó como excepción (21.642 habitantes; el centro histórico se recorre entero a pie)',
  sighisoara: 'Franco, 28/12/2026: se aceptó como excepción (23.927 habitantes; la ciudadela se recorre entera a pie)',
  saranda: 'Está en la lista que aprobó Franco el 28/12/2026 con la población «a verificar». Wikidata da 22.613 habitantes (2023): no cumple la regla. No se saca sin avisarle («si alguno no cumple, te aviso antes de sacarlo»): espera su decisión',
  akureyri: 'Está en la lista que aprobó Franco el 28/12/2026 con la población «a verificar». Wikidata da 20.050 habitantes (2025): pasa por 50. No se saca sin avisarle: espera su decisión',
};

// AFUERA: cumplen la regla pero no son pueblos para Belanco.
export const AFUERA = {
  killarney: 'Franco, 28/12/2026 («Ok»): su paseo con más lugares es el de Muckross, a 3,8 km del centro; el que sale del pueblo pasa por 2 lugares',
};
