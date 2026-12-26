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
// v58.15: Ajustes tiene dos niveles, así que el camino lleva un paso más: Ajustes → Aplicación → Copia de seguridad
t(/guardá una copia en Ajustes → Aplicación → Copia de seguridad/.test(main), '58.15: «Sin conexión» manda a «Ajustes → Aplicación → Copia de seguridad»');
t(/hacé una copia de seguridad \(Ajustes → Aplicación\)/.test(main), '58.15: el aviso «No pude guardar» manda a Ajustes → Aplicación');

// ---------- el LEEME de la copia completa (.zip) ----------
const zip = read('src/lib/backupzip.js');
t(/Abrí Belanco → Ajustes → Aplicación → Copia de seguridad → Restaurar desde un archivo/.test(zip), '58.15: el LEEME del .zip explica cómo restaurar desde Ajustes → Aplicación');
t(!/Abrí Belanco → Perfil/.test(zip), '58.14: …y ya no manda a Perfil');

// ---------- la política de privacidad dice dónde está la copia y dónde está la cuenta ----------
const priv = read('public/legal/privacidad.html'), P = plain(priv);
t(/Desde Ajustes → Aplicación → Copia de seguridad podés guardar un archivo con todos tus viajes/.test(P), '58.15: la política dice que la copia de seguridad está en Ajustes → Aplicación', P.slice(P.indexOf('Copia de seguridad'), P.indexOf('Copia de seguridad') + 120));
t(!/Perfil\s*→\s*Copia de seguridad/.test(P), '58.14: …y ya no la ubica en Perfil');
t(/podés eliminarla cuando quieras desde Perfil → Eliminar cuenta/.test(P), '58.14: la cuenta se elimina desde Perfil (detrás de la «F»): sigue siendo cierto');
t(/cerrar la sesión|cerrás la sesión/i.test(P) && /Desde Perfil/.test(P), '58.14: cerrar la sesión también sigue en Perfil');
const terms = plain(read('public/legal/terminos.html'));
t(/cerrar la sesión o eliminar la cuenta cuando quieras desde Perfil/.test(terms), '58.14: los términos dicen que cerrar la sesión y eliminar la cuenta se hace desde Perfil: sigue siendo cierto');

// ---------- v58.15: se sacó el botón ≡ de arriba (y con él la ventana «Ajustes del viaje»): todo lo que abría ya está en Perfil ----------
// (en la v58.14 esa ventana se llamaba «Ajustes del viaje» para no confundirse con la sección «Ajustes» de la barra de abajo; ahora no existe)
t(!/Ajustes del viaje/.test(main), '58.15: ya no existe la ventana «Ajustes del viaje» (se sacó el botón ≡)');
t(!/class="gear"|App\.settings\(|openSettings|mode: 'settings'/.test(main), '58.15: …ni el botón ≡, ni su acción, ni el modo de preferencias que abría');
t(!/Guardar ajustes/.test(main), '58.15: …y no queda ningún botón «Guardar ajustes»');
t(/function renderSettings\b/.test(main) && /\['settings', 'settings', 'Ajustes'\]/.test(main), '58.15: …y la sección «Ajustes» de la barra de abajo sigue');

// ---------- (revisión de la v58.14) ninguna ruta vieja «Perfil → …» de lo que se mudó a Ajustes: ni en un texto ni en un comentario ----------
const MUDADO = 'Copia de seguridad|Sin conexión|Moneda|Idioma|Notificaciones|Aplicación|Diagnóstico|Acerca|Términos|Privacidad|Política';
const rutaVieja = new RegExp(`Perfil\\s*→\\s*(${MUDADO})`);
// (el README no entra: es un historial por versión —«Qué hay de nuevo en la vNN»— y cada nota conserva el camino que tenía en su momento; ver la revisión de la ronda 2)
const candidatas = [...fuentes, 'public/legal/privacidad.html', 'public/legal/terminos.html', 'public/legal/acerca.html'];
const conRutaVieja = candidatas.filter(p => { try { return rutaVieja.test(read(p)); } catch { return false; } });
t(conRutaVieja.length === 0, '58.14: ningún texto ni comentario manda a «Perfil → …» (eso está en Ajustes)', conRutaVieja);
t(/podés borrarlo desde Ajustes → Aplicación → Sin conexión → «Borrar mapa y fotos guardados»/.test(P), '58.15: la política dice que lo guardado para el uso sin conexión se borra desde Ajustes → Aplicación → Sin conexión');

// ---------- (revisión de la v58.14) «Mis viajes»: sin cuenta, la «F» abre el ingreso, así que Ajustes tiene su propia fila hacia la lista ----------
t(/srow\('trips', 'briefcase', 'Mis viajes'/.test(main) && /<div class="card mytrips" id="misviajes">/.test(main), '58.15: Ajustes → Cuenta tiene la fila «Mis viajes», que lleva a la tarjeta de Perfil (id misviajes)');
t(!/Perfil → Mis viajes/.test(main) && (main.match(/queda guardado en Ajustes → Cuenta → Mis viajes/g) || []).length === 2, '58.15: «Tu viaje actual queda guardado…» manda a Ajustes → Cuenta → Mis viajes (a Perfil no llega quien no tiene cuenta)');

// ---------- (revisión de la v58.14) la «F» anuncia dónde estás ----------
t(/aria-current/.test(main) && /setAttribute\('aria-current', 'page'\)/.test(main), '58.14: la «F» se anuncia con aria-current cuando estás en Perfil');
t(/if \(UI\.tab === 'profile' && me\) b\.setAttribute\('aria-current', 'page'\); else b\.removeAttribute\('aria-current'\);/.test(main), '58.14: …pero solo con sesión (sin cuenta la «F» abre el ingreso: no es «la página actual»)');
// (revisión, ronda 2) «Mis viajes» sin cuenta queda pegada al título: solo se desplaza si lo pedido no está ya debajo del título (si no, «Tu perfil de viaje» se esconde)
t(/profileGo\(id\) \{[\s\S]*?\.pagehead[\s\S]*?\n  \},/.test(main), '58.14: «profileGo» mira dónde está el título antes de desplazar (para no esconderlo sin necesidad)');

// ---------- v58.15: Ajustes en dos niveles ----------
// Una primera pantalla con 4 botones (Cuenta, Aplicación, Moneda y precios, Ayuda e información); cada uno abre su tema y trae una flecha para volver.
t(/const SET_PAGES = \[\s*\['cuenta', 'user-round', 'Cuenta'[\s\S]*?\['app', 'smartphone', 'Aplicación'[\s\S]*?\['moneda', 'coins', 'Moneda y precios'[\s\S]*?\['ayuda', 'life-buoy', 'Ayuda e información'/.test(main), '58.15: Ajustes tiene los 4 temas, en este orden: Cuenta, Aplicación, Moneda y precios, Ayuda e información');
t(/App\.setPage\(null\)" aria-label="Volver a Ajustes"/.test(main), '58.15: cada tema trae una flecha «Volver a Ajustes»');
t(/aria-label="Volver a Cuenta"/.test(main) && /UI\.profBack === 'cuenta'/.test(main), '58.15: Perfil trae una flecha «Volver a Cuenta» solo cuando se llegó desde Cuenta (por la «F» no hay flecha)');
t(/if \(t === 'settings'\) UI\.setPage = null;/.test(main), '58.15: tocar «Ajustes» en la barra de abajo siempre muestra la primera pantalla');
// las páginas legales vuelven a Ajustes → Ayuda e información (no a la primera pantalla ni al Inicio)
for (const f of ['acerca', 'terminos', 'privacidad']) t(/<a class="back" href="\.\.\/\?ir=ayuda">/.test(read(`public/legal/${f}.html`)), `58.15: legal/${f}.html vuelve a la app con ?ir=ayuda (Ajustes → Ayuda e información)`);
t(/get\('ir'\) === 'ayuda'/.test(main), '58.15: la app abre Ajustes → Ayuda e información con ?ir=ayuda');
t(!/Ajustes → Mis viajes|Ajustes → Sin conexión|Ajustes → Copia de seguridad|Ajustes → Moneda\b(?! y precios)/.test(main + read('src/lib/backupzip.js') + read('public/legal/privacidad.html')), '58.15: ningún texto manda a un camino de Ajustes de un solo nivel (ahora hay que pasar por Cuenta, Aplicación o Moneda y precios)');

// ---------- (revisión de la v58.15) «Personalizá tu experiencia»: dónde se cambia ----------
// Sin cuenta, la «F» abre el ingreso y no el perfil: el texto tiene que mandar a un camino que funcione con y sin cuenta (Ajustes → Cuenta → Preferencias de viaje).
// v58.49: esa ventana ya no existe (la primera vez se entra directo al paso 1 de «Planificación inteligente», que edita las mismas preferencias que Perfil).
// La comprobación de su texto («…desde Ajustes → Cuenta → Preferencias de viaje.») pasa a cuidar que no quede la ventana ni un texto que mande a cambiarlo a otro lado.
t(!/<h2>[^<`]*Personalizá tu experiencia/.test(main) && !/Podés cambiarlo cuando quieras desde/.test(main), '58.49: ya no existe la ventana «Personalizá tu experiencia» ni su «Podés cambiarlo cuando quieras desde…»');
t(!/cuando quieras desde tu perfil, en la «F»/.test(main), '58.15: …y ya no dice «desde tu perfil, en la «F»» (sin cuenta la «F» abre el ingreso)');

// ---------- la versión ----------
t(/APP_VERSION = '58\.55'/.test(read('src/version.js')), '58.55: la versión del código es 58.55');   // se actualiza con cada versión (como en la 58.14 a la 58.35)
done();
