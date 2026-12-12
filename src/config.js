// Direcciones y claves PÚBLICAS de los servicios que la app usa desde el navegador.
// Acá nunca va una clave secreta: esas viven en Supabase (la de OpenRouteService es el secreto ORS_API_KEY
// de la función «walk-route»).

// Clave de MapTiler (buscador de direcciones). Es una clave pensada para ir en el navegador: en el panel de
// MapTiler está limitada a belanco.app, francozefferino.github.io y localhost («Allowed HTTP origins»),
// así que no sirve pegada en otro sitio. Si hay que cambiarla: crear otra en MapTiler y pegarla acá.
// Vacía = la app busca solo con Nominatim (OpenStreetMap).
export const MAPTILER_KEY = 'UYTlqSfuJ54BWYZ0R4C4';

// Función de Supabase que calcula las caminatas con OpenRouteService (supabase/functions/walk-route).
// Vacía = la app usa solo el servicio público de respaldo.
export const WALK_FN_URL = 'https://tqdwdufcxlhxepeftgao.supabase.co/functions/v1/walk-route';

// Proyecto de Supabase de Belanco: cuentas (ingreso y registro) y base de datos.
// La clave «publishable» es PÚBLICA por diseño (como la de MapTiler): sirve para hablar con el servicio de cuentas y
// con la base, pero no abre nada por sí sola, porque las tablas están protegidas fila por fila (seguridad por filas
// de Postgres) y cada cuenta solo ve lo suyo. La clave secreta del proyecto (la de servicio) NUNCA va acá ni en
// ningún archivo del repositorio: vive solo dentro de la función «delete-account», que Supabase se la da en su entorno.
export const SUPABASE_URL = 'https://tqdwdufcxlhxepeftgao.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_wgycGvajGqmv2eypsqEl-g_TpDodYyA';
