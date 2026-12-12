// Punto de entrada de la función «delete-account» en Supabase.
// Toda la lógica está en handler.js (se prueba en Node con tests/unit/deleteacct.test.mjs).
// Las claves vienen solas en el entorno de la función (SUPABASE_URL, SUPABASE_PUBLISHABLE_KEYS y SUPABASE_SECRET_KEYS):
// no hay que cargar ningún secreto a mano. La clave secreta nunca sale de acá.
// Se publica con la verificación de JWT apagada (verify_jwt = false): con las claves nuevas esa verificación no
// entiende los tokens, así que la función confirma sola quién es con auth.getUser(token).
import { createClient } from 'npm:@supabase/supabase-js@2';
import { createHandler } from './handler.js';

const env = (name: string) => Deno.env.get(name);
// Las claves nuevas vienen como un JSON {"default": "..."}; si no, las variables de antes
function keyOf(json: string | undefined, legacy: string | undefined): string {
  try { const o = JSON.parse(json || '{}'); if (o && typeof o.default === 'string' && o.default) return o.default; } catch (_) { /* se usa la otra */ }
  return legacy || '';
}

Deno.serve(createHandler({
  env,
  now: () => Date.now(),
  makeClients: () => {
    const url = env('SUPABASE_URL') || '';
    const secret = keyOf(env('SUPABASE_SECRET_KEYS'), env('SUPABASE_SERVICE_ROLE_KEY'));
    const publishable = keyOf(env('SUPABASE_PUBLISHABLE_KEYS'), env('SUPABASE_ANON_KEY'));
    if (!url || !secret || !publishable) return null;
    const opts = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
    return { admin: createClient(url, secret, opts), anon: createClient(url, publishable, opts) };
  },
}));
