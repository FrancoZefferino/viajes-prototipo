// v58.54 · Lo único que se escribe por ciudad para el transporte público: qué se saca a mano, con su motivo.
// Hace falta cuando OpenStreetMap no distingue algo que las reglas generales (scripts/transporte/armar.mjs) no pueden ver, sobre todo un barco turístico
// anotado como una línea común. Cada renglón: { medio, motivo, …etiqueta: valor exacto } (vale para líneas y para estaciones). Ver LEEME.md.
// Si una ciudad parece pedir una regla propia o un tope más flojo, se frena y se consulta a Franco.
export const AJUSTES = {
  londres: { fuera: [
    { medio: 'barco', name: 'London Waterbus', motivo: 'barco de paseo por el canal (Little Venice – Camden): no es una línea de transporte' },
    { medio: 'barco', name: 'Thames River Boats', motivo: 'barco de paseo por el río (Westminster – Kew – Hampton Court): no es una línea de transporte' },
  ] },
  madrid: { fuera: [
    { medio: 'tren', route: 'train', network: 'Renfe Media Distancia', motivo: 'tren de media distancia anotado como de cercanías en OpenStreetMap' },
  ] },
  paris: { fuera: [
    { medio: 'barco', network: 'Batobus', motivo: 'barco turístico: se sube y se baja con un pase, no es una línea de transporte' },
  ] },
};
