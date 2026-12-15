// v58.14 · Ajustes y Perfil: «Copia de seguridad» ya no está en Perfil sino en Ajustes, y todo texto que manda a buscarla (la app, el LEEME de la
// copia .zip y la política de privacidad) tiene que decir la verdad. Lo de la cuenta sigue en Perfil (detrás de la «F» de arriba).
import { t, done } from './fakeenv.mjs';
import { readFileSync, readdirSync, statSync } from 'node:fs';
const read = p => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const plain = html => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
const walk = d => readdirSync(new URL('../../' + d, import.meta.url)).flatMap(n => {
  const p = d + '/' + n;
  return statSync(new URL('../../' + p, import.meta.url)).isDirectory() ? walk(p) : [p];
});

// ---------- ningún texto de la app manda a «Perfil → Copia de seguridad» ----------
const fuentes = walk('src').filter(p => p.endsWith('.js') && !p.startsWith('src/data/'));
const viejos = fuentes.filter(p => /Perfil\s*→\s*Copia de seguridad/.test(read(p)));
t(viejos.length === 0, '58.14: ningún archivo de la app dice «Perfil → Copia de seguridad»', viejos);

const main = read('src/main.js');
t(/guardá una copia en Ajustes → Copia de seguridad/.test(main), '58.14: «Sin conexión» manda a «Ajustes → Copia de seguridad»');
t(/hacé una copia de seguridad \(Ajustes\)/.test(main), '58.14: el aviso «No pude guardar» manda a Ajustes');

// ---------- el LEEME de la copia completa (.zip) ----------
const zip = read('src/lib/backupzip.js');
t(/Abrí Belanco → Ajustes → Copia de seguridad → Restaurar desde un archivo/.test(zip), '58.14: el LEEME del .zip explica cómo restaurar desde Ajustes');
t(!/Abrí Belanco → Perfil/.test(zip), '58.14: …y ya no manda a Perfil');

// ---------- la política de privacidad dice dónde está la copia y dónde está la cuenta ----------
const priv = read('public/legal/privacidad.html'), P = plain(priv);
t(/Desde Ajustes → Copia de seguridad podés guardar un archivo con todos tus viajes/.test(P), '58.14: la política dice que la copia de seguridad está en Ajustes', P.slice(P.indexOf('Copia de seguridad'), P.indexOf('Copia de seguridad') + 120));
t(!/Perfil\s*→\s*Copia de seguridad/.test(P), '58.14: …y ya no la ubica en Perfil');
t(/podés eliminarla cuando quieras desde Perfil → Eliminar cuenta/.test(P), '58.14: la cuenta se elimina desde Perfil (detrás de la «F»): sigue siendo cierto');
t(/cerrar la sesión|cerrás la sesión/i.test(P) && /Desde Perfil/.test(P), '58.14: cerrar la sesión también sigue en Perfil');
const terms = plain(read('public/legal/terminos.html'));
t(/cerrar la sesión o eliminar la cuenta cuando quieras desde Perfil/.test(terms), '58.14: los términos dicen que cerrar la sesión y eliminar la cuenta se hace desde Perfil: sigue siendo cierto');

// ---------- el botón ≡ de arriba abre las preferencias DEL VIAJE: no puede llamarse «Ajustes» (así se llama la sección de la barra de abajo) ----------
t(/<h2>\$\{ic\('sliders-horizontal'\)\} Ajustes del viaje<\/h2>/.test(main), '58.14: la ventana del botón ≡ se llama «Ajustes del viaje»');
t(!/<h2>\$\{ic\('sliders-horizontal'\)\} Ajustes<\/h2>/.test(main), '58.14: …y no queda ninguna ventana que se llame solo «Ajustes»');
t(!/Guardar ajustes/.test(main) && /Guardar cambios<\/button>/.test(main), '58.14: …y su botón dice «Guardar cambios» (no «Guardar ajustes»)');

// ---------- (revisión de la v58.14) ninguna ruta vieja «Perfil → …» de lo que se mudó a Ajustes: ni en un texto ni en un comentario ----------
const MUDADO = 'Copia de seguridad|Sin conexión|Moneda|Idioma|Notificaciones|Aplicación|Diagnóstico|Acerca|Términos|Privacidad|Política';
const rutaVieja = new RegExp(`Perfil\\s*→\\s*(${MUDADO})`);
// (el README no entra: es un historial por versión —«Qué hay de nuevo en la vNN»— y cada nota conserva el camino que tenía en su momento; ver la revisión de la ronda 2)
const candidatas = [...fuentes, 'public/legal/privacidad.html', 'public/legal/terminos.html', 'public/legal/acerca.html'];
const conRutaVieja = candidatas.filter(p => { try { return rutaVieja.test(read(p)); } catch { return false; } });
t(conRutaVieja.length === 0, '58.14: ningún texto ni comentario manda a «Perfil → …» (eso está en Ajustes)', conRutaVieja);
t(/podés borrarlo desde Ajustes → Sin conexión → «Borrar mapa y fotos guardados»/.test(P), '58.14: la política dice que lo guardado para el uso sin conexión se borra desde Ajustes → Sin conexión');

// ---------- (revisión de la v58.14) «Mis viajes»: sin cuenta, la «F» abre el ingreso, así que Ajustes tiene su propia fila hacia la lista ----------
t(/srow\('trips', 'briefcase', 'Mis viajes'/.test(main) && /<div class="card mytrips" id="misviajes">/.test(main), '58.14: Ajustes tiene la fila «Mis viajes», que lleva a la tarjeta de Perfil (id misviajes)');
t(!/Perfil → Mis viajes/.test(main) && (main.match(/queda guardado en Ajustes → Mis viajes/g) || []).length === 2, '58.14: «Tu viaje actual queda guardado…» manda a Ajustes → Mis viajes (a Perfil no llega quien no tiene cuenta)');

// ---------- (revisión de la v58.14) la «F» anuncia dónde estás ----------
t(/aria-current/.test(main) && /setAttribute\('aria-current', 'page'\)/.test(main), '58.14: la «F» se anuncia con aria-current cuando estás en Perfil');
t(/if \(UI\.tab === 'profile' && me\) b\.setAttribute\('aria-current', 'page'\); else b\.removeAttribute\('aria-current'\);/.test(main), '58.14: …pero solo con sesión (sin cuenta la «F» abre el ingreso: no es «la página actual»)');
// (revisión, ronda 2) «Mis viajes» sin cuenta queda pegada al título: solo se desplaza si lo pedido no está ya debajo del título (si no, «Tu perfil de viaje» se esconde)
t(/profileGo\(id\) \{[\s\S]*?\.pagehead[\s\S]*?\n  \},/.test(main), '58.14: «profileGo» mira dónde está el título antes de desplazar (para no esconderlo sin necesidad)');

// ---------- la versión ----------
t(/APP_VERSION = '58\.14'/.test(read('src/version.js')), '58.14: la versión del código es 58.14');
done();
