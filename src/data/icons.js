// =====================================================================
// Íconos de los puntos del mapa (dibujos en un cuadro de 24×24, en blanco).
// - Categorías: basados en Material Icons (licencia Apache 2.0).
// - Lugares emblemáticos: siluetas simples propias.
// =====================================================================
const P = d => `<path d="${d}"/>`;
const E = d => `<path fill-rule="evenodd" d="${d}"/>`;

export const ICONS = {
  // ---- categorías ----
  monumento: P('M4 10v7h3v-7H4zm6 0v7h3v-7h-3zM2 22h19v-3H2v3zm14-12v7h3v-7h-3zm-4.5-9L2 6v2h19V6l-9.5-5z'),
  museo: P('M22 11V9L12 2 2 9v2h2v9H2v2h20v-2h-2v-9h2zm-6 7h-2v-4l-2 3-2-3v4H8v-7h2l2 3 2-3h2v7z'),
  parque: P('M17 12h2L12 2 5.05 12H7l-3.9 6h6.92v4h3.95v-4H21z'),
  tienda: P('M19 6h-2c0-2.76-2.24-5-5-5S7 3.24 7 6H5c-1.1 0-1.99.9-1.99 2L3 20c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-7-3c1.66 0 3 1.34 3 3H9c0-1.66 1.34-3 3-3zm0 10c-2.76 0-5-2.24-5-5h2c0 1.66 1.34 3 3 3s3-1.34 3-3h2c0 2.76-2.24 5-5 5z'),
  restaurante: P('M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z'),
  paseo: P('M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM9.8 8.9L7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3C14.8 12 16.8 13 19 13v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1L6 8.3V13h2V9.6l1.8-.7'),
  excursion: P('M12 2c-4 0-8 .5-8 4v9.5C4 17.43 5.57 19 7.5 19L6 20.5v.5h2.23l2-2H14l2 2h2v-.5L16.5 19c1.93 0 3.5-1.57 3.5-3.5V6c0-3.5-3.58-4-8-4zM7.5 17c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm3.5-7H6V6h5v4zm2 0V6h5v4h-5zm3.5 7c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z'),
  hotel: P('M7 13c1.66 0 3-1.34 3-3S8.66 7 7 7s-3 1.34-3 3 1.34 3 3 3zm12-6h-8v7H3V5H1v15h2v-3h18v3h2v-9c0-2.21-1.79-4-4-4z'),

  // ---- lugares emblemáticos (siluetas propias) ----
  eiffel: P('M11.2 1.5h1.6l.6 6.5 1.9 6.8 3.2 7.7h-3c-.6-2.6-2-4.1-3.5-4.1s-2.9 1.5-3.5 4.1h-3l3.2-7.7 1.9-6.8z') + '<rect x="7.4" y="14.2" width="9.2" height="1.3" rx=".4"/><rect x="9.6" y="8.2" width="4.8" height="1.1" rx=".4"/>',
  arco: P('M4 21V7.5h16V21h-5v-5.5a3 3 0 0 0-6 0V21z') + '<rect x="3" y="4.5" width="18" height="2.2" rx=".4"/>',
  notredame: E('M3.5 21V5h5.2v4.5h6.6V5h5.2v16h-6v-3.6a2.5 2.5 0 0 0-5 0V21z M10.4 13.2a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0z'),
  sacrecoeur: P('M12 2.5c-.5 0-.8.6-.8 1.3C8.9 4.6 7.8 6.7 7.8 9h8.4c0-2.3-1.1-4.4-3.4-5.2 0-.7-.3-1.3-.8-1.3z') + '<rect x="7.4" y="9" width="9.2" height="12"/>' + P('M2.8 21v-6.5c0-1.6 1.1-2.9 2.6-3.1 1.5.2 2.6 1.5 2.6 3.1V21zM16 21v-6.5c0-1.6 1.1-2.9 2.6-3.1 1.5.2 2.6 1.5 2.6 3.1V21z'),
  louvre: E('M12 3l10 17.5H2z M12 8.5l-5.2 9.5h10.4z') + '<rect x="11.35" y="8.5" width="1.3" height="9.5"/>',
  invalides: P('M12 1.5l.7 3.5h-1.4zM6.8 12c0-3.1 2.3-5.8 5.2-5.8s5.2 2.7 5.2 5.8z') + '<rect x="5.8" y="12" width="12.4" height="2"/><rect x="3.5" y="14" width="17" height="7"/>',
  opera: E('M4 12h16v9H4z M6.3 14h2v5h-2z M11 14h2v5h-2z M15.7 14h2v5h-2z') + P('M8.8 9c0-1.8 1.4-3.3 3.2-3.3s3.2 1.5 3.2 3.3z') + '<rect x="2.5" y="9" width="19" height="2.4" rx=".4"/>',
  pantheon: P('M7 10c0-2.8 2.2-5 5-5s5 2.2 5 5z') + '<rect x="11.4" y="2.5" width="1.2" height="2.5"/><rect x="4.5" y="10" width="15" height="1.8"/>' + P('M5.7 12.6h2v6.4h-2zm3.6 0h2v6.4h-2zm3.4 0h2v6.4h-2zm3.6 0h2v6.4h-2z') + '<rect x="3.5" y="19" width="17" height="2.2"/>',
  obelisco: P('M12 1.5l1.6 2.6v13.4h-3.2V4.1z') + '<rect x="8.6" y="17.5" width="6.8" height="1.8"/><rect x="6.8" y="19.4" width="10.4" height="2"/>',
  puente: E('M1.5 11h21v9h-3a7.5 7.5 0 0 0-15 0h-3z') + '<rect x="2.8" y="4.5" width="2" height="6.5"/><rect x="19.2" y="4.5" width="2" height="6.5"/><circle cx="3.8" cy="3.4" r="1.5"/><circle cx="20.2" cy="3.4" r="1.5"/>',
  calavera: E('M12 3c-4.4 0-8 3.1-8 7.3 0 2.4 1.2 4.3 3 5.4V19c0 .6.4 1 1 1h8c.6 0 1-.4 1-1v-3.3c1.8-1.1 3-3 3-5.4C20 6.1 16.4 3 12 3z M7.2 10.6a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0-3.8 0z M13 10.6a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0-3.8 0z'),
  tumba: E('M6 21V10a6 6 0 0 1 12 0v11z M11.2 7.5h1.6v2.4H15v1.6h-2.2V17h-1.6v-5.5H9V9.9h2.2z'),
  capilla: P('M12 1.5l1.3 5.2h-2.6z') + E('M5.5 21V11l6.5-4.3 6.5 4.3v10z M10.5 20v-4.5a1.5 2 0 0 1 3 0V20z'),
  reloj: E('M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0z M5.2 12a6.8 6.8 0 1 0 13.6 0a6.8 6.8 0 1 0-13.6 0z') + '<rect x="11.3" y="6.6" width="1.4" height="6"/><rect x="11.3" y="11.3" width="4.6" height="1.4"/>',
};

// Lugares que llevan su propio dibujo; el resto usa el de su categoría
const BY_PLACE = {
  eiffel: 'eiffel', arco: 'arco', notredame: 'notredame', sacrecoeur: 'sacrecoeur', louvre: 'louvre',
  invalides: 'invalides', garnier: 'opera', pantheon: 'pantheon', concorde: 'obelisco', alexandre: 'puente',
  catacumbas: 'calavera', perelachaise: 'tumba', saintechapelle: 'capilla', orsay: 'reloj',
  // Roma y Londres
  'r-panteon': 'pantheon', 'r-sanpedro': 'invalides', 'r-castel': 'invalides', 'r-altare': 'arco',
  'l-bigben': 'reloj', 'l-towerbridge': 'puente', 'l-stpauls': 'invalides', 'l-abadia': 'capilla', 'l-torre': 'arco',
};

export const iconKey = it => BY_PLACE[it.id] || it.cat;
