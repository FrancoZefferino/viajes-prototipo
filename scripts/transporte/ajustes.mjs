// v58.54 · Lo único que se escribe por ciudad para el transporte público, siempre con su motivo. Ver LEEME.md.
//   fuera:    qué se saca a mano. Hace falta cuando OpenStreetMap no distingue algo que las reglas generales (scripts/transporte/armar.mjs) no pueden
//             ver, sobre todo un barco turístico anotado como una línea común. Cada renglón: { medio, motivo, …etiqueta: valor exacto } (líneas y estaciones).
//   seguidas: (v58.55) dos estaciones de una línea que el generador separó por las dudas y que SÍ son paradas seguidas. El generador corta un recorrido
//             donde hay un salto raro y el recorrido tiene paradas fuera de la ciudad (puede ser una línea que sale y vuelve a entrar: el control de la
//             ciudad los lista en «Saltos»). Se confirma solo lo que se sabe con seguridad (un puente, un tramo sin paradas); ante la duda, se deja cortado:
//             cortado no se sugiere esa línea para cruzar ese salto, y eso es mejor que sugerir un viaje que da la vuelta por afuera.
//             Cada renglón: { medio, ref (el nombre de la línea como sale en el control), entre: [estación, estación], motivo }.
// Si una ciudad parece pedir una regla propia o un tope más flojo, se frena y se consulta a Franco.
export const AJUSTES = {
  bergen: { fuera: [
    { medio: 'metro', name: 'Bybanen til Fyllingsdalen', motivo: 'no es una línea: es la relación de la obra de la línea 2 del Bybanen (la línea que se viaja está cargada como «2»)' },
    { medio: 'metro', name: 'Bybanen til Fyllingsdalen, deltrinn 1', motivo: 'no es una línea: es una etapa («deltrinn») de la obra de la línea 2 del Bybanen' },
    { medio: 'metro', name: 'Bybanen til Fyllingsdalen, deltrinn 2', motivo: 'no es una línea: es una etapa («deltrinn») de la obra de la línea 2 del Bybanen' },
    { medio: 'tren', name: 'Helldal', railway: 'halt', motivo: 'apeadero de la vieja línea de Voss (Midttun–Garnes), por donde hoy solo pasa el tren de vapor del museo; OpenStreetMap no lo distingue' },
    { medio: 'tren', name: 'Grimåsen', railway: 'halt', motivo: 'apeadero de la vieja línea de Voss (Midttun–Garnes), por donde hoy solo pasa el tren de vapor del museo; OpenStreetMap no lo distingue' },
    { medio: 'tren', name: 'Brattland', railway: 'halt', motivo: 'apeadero de la vieja línea de Voss (Midttun–Garnes), por donde hoy solo pasa el tren de vapor del museo; OpenStreetMap no lo distingue' },
  ] },
  berlin: { seguidas: [
    { medio: 'metro', ref: 'S25', entre: ['Schulzendorf (b Tegel)', 'Tegel'], motivo: 'son paradas seguidas del S25 (lo que queda afuera es Heiligensee y Hennigsdorf, más allá)' },
  ] },
  lisboa: { seguidas: [
    { medio: 'tren', ref: 'Fertagus', entre: ['Campolide', 'Pragal'], motivo: 'son paradas seguidas: entre las dos está el puente 25 de Abril, sin paradas' },
  ] },
  londres: { fuera: [
    { medio: 'barco', name: 'London Waterbus', motivo: 'barco de paseo por el canal (Little Venice – Camden): no es una línea de transporte' },
    { medio: 'barco', name: 'Thames River Boats', motivo: 'barco de paseo por el río (Westminster – Kew – Hampton Court): no es una línea de transporte' },
  ], seguidas: [
    { medio: 'metro', ref: 'Metropolitan', entre: ['Baker Street', 'Finchley Road'], motivo: 'la línea Metropolitan no para entre las dos' },
    { medio: 'metro', ref: 'Metropolitan', entre: ['Finchley Road', 'Wembley Park'], motivo: 'la línea Metropolitan no para entre las dos' },
    { medio: 'tren', ref: 'Elizabeth', entre: ['Acton Main Line', 'London Paddington'], motivo: 'Acton Main Line es la primera parada al oeste de Paddington' },
    { medio: 'tren', ref: 'Elizabeth', entre: ['Acton Main Line', 'Paddington'], motivo: 'Acton Main Line es la primera parada al oeste de Paddington' },
  ] },
  madrid: { fuera: [
    { medio: 'tren', route: 'train', network: 'Renfe Media Distancia', motivo: 'tren de media distancia anotado como de cercanías en OpenStreetMap' },
  ], seguidas: [
    { medio: 'tren', ref: 'C-10', entre: ['Aravaca', 'Madrid-Príncipe Pío'], motivo: 'son paradas seguidas del C-10 (lo que queda afuera está más allá de Pozuelo)' },
  ] },
  paris: { fuera: [
    { medio: 'barco', network: 'Batobus', motivo: 'barco turístico: se sube y se baja con un pase, no es una línea de transporte' },
  ], seguidas: [
    { medio: 'tren', ref: 'B', entre: ['La Plaine - Stade de France', 'Paris Gare du Nord'], motivo: 'son paradas seguidas del RER B' },
  ] },
};
