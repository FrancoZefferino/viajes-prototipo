// v58.17 · A4 · Política de seguridad de contenido (CSP) y cortafuego de marcos de la app publicada.
//
// Qué hace: arma un bloque (política + «referrer» + cortafuego) que el armado de la app (scripts/build-docs.mjs) deja en docs/index.html
// justo después de <meta charset>. GitHub Pages no deja poner cabeceras HTTP, así que la política va en una etiqueta <meta>.
//
// Qué protege (y qué NO — hay que decirlo tal cual):
//   · SÍ frena: scripts, estilos, formularios, <base>, objetos y marcos que vengan de un sitio que no esté en la lista; el uso de eval; y que la app
//     le mande datos a un sitio que no esté en la lista (aunque alguien lograra meter código, no tendría a dónde enviarlos).
//   · NO frena: código escrito en la propia página. La app dibuja con onclick="App.algo()" y por eso la política lleva 'unsafe-inline'
//     en script-src. Lo que impide que alguien meta código en la página es escapar los textos al dibujarlos (v58.17 · A3), no esta política.
//     Sacar 'unsafe-inline' es trabajo para más adelante (hay que pasar los onclick a eventos).
//   · Un <meta> no admite frame-ancestors, report-uri ni sandbox (el navegador los ignora y avisa). Por eso «que no nos pongan dentro de otra
//     página» lo hace el cortafuego de abajo (un script), no la política.
//
// Si la app empieza a pedirle algo a un sitio nuevo: sumarlo en SITIOS (pedidos o imagenes) y correr node scripts/build-docs.mjs.
// tests/unit/csp.test.mjs obliga a clasificar todo sitio que nombre el código, y tests/browser/t58.py comprueba la política en un navegador.

export const MARCA_INICIO = '<!-- seguridad:inicio (lo arma scripts/csp.mjs al armar la app; no editar a mano) -->';
export const MARCA_FIN = '<!-- seguridad:fin -->';

// Todos los sitios de afuera que nombra el código, según para qué se usan. Un sitio que está en «enlaces» o «nombres» NO entra a la política:
// un enlace que se abre en otra pestaña no es un pedido de la app.
export const SITIOS = {
  // A dónde la app PIDE datos (connect-src).
  pedidos: [
    'https://tqdwdufcxlhxepeftgao.supabase.co',   // rutas a pie compartidas y, más adelante, cuentas (src/config.js)
    'https://en.wikipedia.org',                   // datos y foto de cada lugar (src/lib/photos.js)
    'https://tiles.openfreemap.org',              // el mapa: estilo, íconos, letras y teselas (src/map.js)
    'https://routing.openstreetmap.de',           // rutas a pie y en auto (src/lib/routing.js)
    'https://nominatim.openstreetmap.org',        // buscador de direcciones (src/lib/search.js)
    'https://api.maptiler.com',                   // buscador de direcciones, con clave (src/lib/search.js)
    'https://api.frankfurter.dev',                // cotizaciones del presupuesto (src/lib/budget.js)
    'https://api.frankfurter.app',                // …y su dirección anterior, por si la nueva falla
  ],
  // De dónde la app MUESTRA imágenes (img-src), además de lo propio, data: y blob:.
  imagenes: [
    'https://upload.wikimedia.org',               // fotos de los lugares guardadas antes del 17/12/2026 y originales de la galería (la dirección la devuelve Wikipedia: ver DERIVADOS)
    'https://thumb.wikimedia.org',                // v58.20 · las miniaturas de los lugares desde el 17/12/2026 (también la devuelve Wikipedia: ver DERIVADOS)
    'https://tiles.openfreemap.org',              // teselas e íconos del mapa
  ],
  // Solo enlaces que la persona toca (se abren en otra pestaña) o créditos escritos como texto: no son pedidos de la app.
  enlaces: [
    'https://lucide.dev',                         // licencia de los íconos (comentario)
    'https://maps.apple.com',                     // «cómo llegar» en Apple Maps
    'https://openfreemap.org',                    // crédito del mapa
    'https://www.catacombes.paris.fr',            // sitios oficiales de los lugares (src/data/fichas.js)
    'https://www.google.com',                     // «cómo llegar» en Google Maps y búsqueda del sitio oficial
    'https://www.louvre.fr',
    'https://www.musee-orangerie.fr',
    'https://www.musee-orsay.fr',
    'https://www.notredamedeparis.fr',
    'https://www.openmaptiles.org',               // crédito del mapa
    'https://www.openstreetmap.org',              // crédito del mapa
    'https://www.operadeparis.fr',
    'https://www.paris-arc-de-triomphe.fr',
    'https://www.paris.fr',
    'https://www.sacre-coeur-montmartre.com',
    'https://www.sainte-chapelle.fr',
    'https://www.senat.fr',
    'https://www.toureiffel.paris',
    // v58.57 · de dónde sale cada ciudad donde el auto del visitante no entra (src/data/auto.js, campo `fuente`): sitios oficiales del municipio
    // o de su oficina de turismo. La app no les pide nada: quedan escritos junto a cada ciudad para poder volver a leerlos.
    'https://dachstein.salzkammergut.at',
    'https://gemeinde.zermatt.ch',
    'https://montsaintmichel.gouv.fr',
    'https://www.veneziaunica.it',
    // v58.56 · de dónde sale cada tarifa de taxi (src/data/taxi.js, campo `fuente`): páginas y boletines oficiales. La app no les pide nada:
    // quedan escritas junto a cada tarifa para poder volver a leerlas.
    'https://be.brussels',
    'https://bocm.es',
    'https://content.tfl.gov.uk',
    'https://dogv.gva.es',
    'https://krakow.pl',
    'https://legislation.mt',
    'https://liverpool.gov.uk',
    'https://mf.gov.cz',
    'https://mobilites.grandlyon.com',
    'https://movilidad.malaga.eu',
    'https://njt.jog.gov.hu',
    'https://ris.bka.gv.at',
    'https://servizi.comune.fi.it',
    'https://silgeneve.ch',
    'https://stad.gent',
    'https://stadt.muenchen.de',
    'https://static-www.comune.napoli.it',
    'https://taxi.amb.cat',
    'https://warszawa19115.pl',
    'https://www.amt-autoridade.pt',
    'https://www.bathnes.gov.uk',
    'https://www.berlin.de',
    'https://www.brugge.be',
    'https://www.cittametropolitana.torino.it',
    'https://www.comune.bologna.it',
    'https://www.comune.milano.it',
    'https://www.comune.roma.it',
    'https://www.dresden.de',
    'https://www.edinburgh.gov.uk',
    'https://www.euskadi.eus',
    'https://www.juntadeandalucia.es',
    'https://www.nuernberg.de',
    'https://www.oxford.gov.uk',
    'https://www.rijksoverheid.nl',
    'https://www.ris.bka.gv.at',
    'https://www.taxheaven.gr',
    'https://www.transportforireland.ie',
    'https://www.wien.gv.at',
    'https://www.york.gov.uk',
  ],
  // Nombres que parecen direcciones pero no se piden: el espacio de nombres de los SVG (en un data: de style.css).
  nombres: [
    'http://www.w3.org',
  ],
};

// Sitios de la política que el código no escribe: se conocen por lo que devuelve otro sitio. Cada uno con su motivo.
export const DERIVADOS = {
  'https://upload.wikimedia.org': 'Las fotos de los lugares: la dirección no está escrita en el código, la devuelve Wikipedia (campo de la miniatura) al pedir los datos de cada lugar. Desde el 17/12/2026 quedan acá las que el teléfono guardó antes y los originales que la galería usa cuando la foto no se achica.',
  'https://thumb.wikimedia.org': 'v58.20 · Las miniaturas de los lugares desde el 17/12/2026: Wikimedia las pasó de upload.wikimedia.org a thumb.wikimedia.org (ticket T427465) y la API de Wikipedia devuelve esa dirección, con ?utm_… al final. Sin este permiso la política las bloqueaba y no se veía ninguna foto.',
};

// La política. Cada línea dice qué puede cargar cada tipo de cosa.
export function construirCsp() {
  const sitios = lista => lista.join(' ');
  const reglas = [
    ['default-src', "'self'"],
    ['script-src', "'self' 'unsafe-inline'"],                                          // sin eval; 'unsafe-inline' por los onclick de la app (ver arriba)
    ['style-src', "'self' 'unsafe-inline'"],                                           // la pantalla de inicio y los estilos que arma el mapa van en la página
    ['img-src', "'self' data: blob: " + sitios(SITIOS.imagenes)],                      // data: (íconos y QR) · blob: (adjuntos)
    ['font-src', "'self' data:"],                                                      // la tipografía va con la app
    ['connect-src', "'self' " + sitios(SITIOS.pedidos)],
    ['worker-src', "'self' blob:"],                                                    // el service worker es propio; el mapa arma su worker con un blob
    ['child-src', "'self' blob:"],                                                     // lo mismo para navegadores que no conocen worker-src; también rige para marcos
    ['object-src', "'self' blob:"],                                                    // los PDF adjuntos se abren desde un blob: de la propia app
    ['manifest-src', "'self'"],
    ['base-uri', "'self'"],                                                            // nadie cambia la base de las direcciones relativas
    ['form-action', "'self'"],                                                         // ningún formulario manda datos afuera
  ];
  return reglas.map(([k, v]) => k + ' ' + v).join('; ');
}

// Cortafuego: si la página está dentro de otra (marco), no se muestra la app: se frena la carga y queda un aviso con un enlace para abrirla sola.
// No redirige a la ventana de arriba (eso lo haría la página que nos encierra). Se arma con el DOM porque durante la carga no se puede escribir HTML.
// Si preguntar quién está arriba falla (otro sitio), se trata como enmarcada.
export const CORTAFUEGO = [
  '(function () {',
  '  var enMarco = true;',
  '  try { enMarco = window.top !== window.self; } catch (e) { enMarco = true; }',
  '  if (!enMarco) return;',
  '  try { window.stop(); } catch (e) {}',
  '  var raiz = document.documentElement;',
  '  while (raiz.firstChild) raiz.removeChild(raiz.firstChild);',
  '  var cuerpo = document.createElement("body");',
  '  cuerpo.style.cssText = "margin:0;padding:32px 24px;text-align:center;font:16px/1.5 -apple-system,system-ui,sans-serif;background:#fff;color:#111";',
  '  var p = document.createElement("p");',
  '  p.textContent = "Por seguridad, Belanco no se muestra dentro de otra página.";',
  '  var a = document.createElement("a");',
  '  a.href = location.href; a.target = "_blank"; a.rel = "noopener";',
  '  a.textContent = "Abrir Belanco en una ventana nueva";',
  '  cuerpo.appendChild(p); cuerpo.appendChild(a); raiz.appendChild(cuerpo);',
  '})();',
].join('\n');

export function bloqueSeguridad() {
  return [
    MARCA_INICIO,
    '<meta http-equiv="Content-Security-Policy" content="' + construirCsp() + '" />',
    '<meta name="referrer" content="strict-origin-when-cross-origin" />',
    '<script>' + CORTAFUEGO + '</script>',
    MARCA_FIN,
  ].join('\n');
}

// Deja el bloque en el HTML: si ya está (entre las dos marcas) lo reemplaza; si no, lo pone justo después de <meta charset>.
// Es pura y repetible: aplicarla dos veces da lo mismo que una. Una página sin <meta charset> no se arma en silencio: da error.
export function aplicarBloque(html) {
  const bloque = bloqueSeguridad();
  const i = html.indexOf(MARCA_INICIO);
  if (i >= 0) {
    const j = html.indexOf(MARCA_FIN, i);
    if (j < 0) throw new Error('docs/index.html: el bloque de seguridad tiene la marca de inicio pero no la de fin');
    return html.slice(0, i) + bloque + html.slice(j + MARCA_FIN.length);
  }
  const m = /<meta\s+charset=[^>]*>/i.exec(html);
  if (!m) throw new Error('docs/index.html: no tiene <meta charset>; el bloque de seguridad va justo después');
  const k = m.index + m[0].length;
  return html.slice(0, k) + '\n' + bloque + html.slice(k);
}
