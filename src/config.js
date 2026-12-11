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
