// Punto de entrada de la función «walk-route» en Supabase.
// Toda la lógica está en handler.js (se prueba en Node con tests/unit/walkroute.test.mjs).
// La clave de OpenRouteService se carga en Supabase (Edge Functions → Secrets) con el nombre ORS_API_KEY.
import { createHandler } from './handler.js';

Deno.serve(createHandler({ env: (name: string) => Deno.env.get(name), fetch, now: () => Date.now() }));
