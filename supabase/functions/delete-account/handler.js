// =====================================================================
// Función de Supabase «delete-account»: elimina la cuenta de quien la pide.
//
// Borrar una cuenta es lo único que la app no puede hacer sola: hay que borrar el usuario con la clave de servicio
// de Supabase, y esa clave no puede estar nunca en la app. Por eso vive acá, del lado del servidor (Supabase se la
// da a la función en el entorno; no hace falta cargar ningún secreto a mano).
//
// En orden: 1) solo contesta a páginas de Belanco (y a localhost si se activa DELETE_ALLOW_LOCALHOST=1, para probar
// en la computadora), 2) frena a quien pide demasiado, 3) mira quién es por el token de sesión (Authorization),
// 4) lee la contraseña y la comprueba con el correo de ESA cuenta (un correo mandado en el pedido se ignora),
// 5) borra los archivos de la persona en el depósito «attachments» y 6) recién entonces borra el usuario: las
// tablas (perfil, viajes y archivos) se van solas por la cascada de la base. Si algo falla antes del paso 6 el
// usuario sigue existiendo y se puede reintentar: nunca quedan archivos sin dueño.
// No guarda nada ni anota contraseñas, tokens, correos ni ids de usuario: en el registro de Supabase queda solo
// el tipo de error.
//
// Es JavaScript común, sin nada de Deno: así se prueba en Node (tests/unit/deleteacct.test.mjs).
// index.ts es el único que toca Deno y arma los clientes de Supabase.
// =====================================================================
export const ALLOWED_ORIGINS = ['https://belanco.app', 'https://www.belanco.app', 'https://francozefferino.github.io'];
const LOCAL_RE = /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/;   // solo si DELETE_ALLOW_LOCALHOST=1: para probar en la computadora
export const RATE_PER_MIN = 10;      // pedidos por minuto de una misma persona (borrar la cuenta se hace una vez)
export const MAX_BODY = 2000;        // bytes
export const MAX_PASSWORD = 200;     // caracteres
export const BUCKET = 'attachments';
const PAGE = 100;                    // archivos que se listan y se borran por vez
const MAX_PAGES = 50;                // tope de páginas por carpeta (5.000 archivos): corta cualquier vuelta infinita
const MAX_DEPTH = 3;                 // {usuario}/{viaje}/{archivo}

// El cuerpo del pedido como texto, contando BYTES (no caracteres); apenas pasa del tope se corta
async function readBody(req, max) {
  if (Number(req.headers.get('content-length')) > max) return { error: 'too_large' };
  if (!req.body) return { text: '' };
  const reader = req.body.getReader(), chunks = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > max) { reader.cancel().catch(() => { /* ya se cortó */ }); return { error: 'too_large' }; }
      chunks.push(value);
    }
  } catch (e) { return { error: 'broken' }; }
  const all = new Uint8Array(total);
  let at = 0;
  for (const c of chunks) { all.set(c, at); at += c.byteLength; }
  return { text: new TextDecoder().decode(all) };
}

// Freno de mano en memoria (si la función se reinicia, se vuelve a empezar): pedidos por minuto de cada IP
function rateLimiter(now) {
  const hits = new Map();
  return ip => {
    const t = now(), from = t - 60000;
    let arr = hits.get(ip);
    if (!arr) { arr = []; hits.set(ip, arr); }
    while (arr.length && arr[0] <= from) arr.shift();
    if (arr.length >= RATE_PER_MIN) return Math.max(1, Math.ceil((arr[0] + 60000 - t) / 1000));   // segundos hasta poder volver a pedir
    arr.push(t);
    if (hits.size > 5000) for (const [k, v] of hits) if (!v.length || v[v.length - 1] <= from) hits.delete(k);
    return 0;
  };
}

// Borra todo lo que hay bajo una carpeta del depósito (y sus subcarpetas). Si algo falla, tira un Error.
async function purge(bucket, prefix, depth = 0) {
  const files = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const { data, error } = await bucket.list(prefix, { limit: PAGE, offset: page * PAGE });
    if (error) throw new Error('list');
    if (!Array.isArray(data) || !data.length) break;
    for (const e of data) {
      if (!e || typeof e.name !== 'string' || !e.name) continue;
      // una carpeta viene sin id; un archivo, con id
      if (e.id === null || e.id === undefined) { if (depth < MAX_DEPTH) await purge(bucket, prefix + '/' + e.name, depth + 1); }
      else files.push(prefix + '/' + e.name);
    }
    if (data.length < PAGE) break;
  }
  for (let i = 0; i < files.length; i += PAGE) {
    const { error } = await bucket.remove(files.slice(i, i + PAGE));
    if (error) throw new Error('remove');
  }
}

export function createHandler({ env = () => undefined, now = Date.now, makeClients } = {}) {
  const allow = rateLimiter(now);
  // localhost solo si se lo pide a propósito (únicamente el valor «1»); en producción esa variable no existe
  const okOrigin = o => typeof o === 'string' && (ALLOWED_ORIGINS.includes(o) || (env('DELETE_ALLOW_LOCALHOST') === '1' && LOCAL_RE.test(o)));
  function headersFor(origin, extra = {}) {
    const h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', Vary: 'Origin', ...extra };
    if (okOrigin(origin)) {
      h['Access-Control-Allow-Origin'] = origin;
      h['Access-Control-Allow-Methods'] = 'POST, GET, OPTIONS';
      h['Access-Control-Allow-Headers'] = 'content-type, authorization, apikey, x-client-info';
      h['Access-Control-Expose-Headers'] = 'Retry-After';
      h['Access-Control-Max-Age'] = '86400';
    }
    return h;
  }
  const send = (status, body, origin, extra) => new Response(body === null ? null : JSON.stringify(body), { status, headers: headersFor(origin, extra) });
  const fail = (status, error, origin, extra) => send(status, { ok: false, error }, origin, extra);

  return async function handle(req) {
    const origin = req.headers.get('origin');
    if (req.method === 'OPTIONS') return okOrigin(origin) ? send(204, null, origin) : fail(403, 'origin_not_allowed', origin);
    if (req.method === 'GET') return send(200, { ok: true, service: 'delete-account' }, origin);   // solo dice que está en pie
    if (req.method !== 'POST') return fail(405, 'method_not_allowed', origin);

    if (!origin) return fail(403, 'origin_required', origin);
    if (!okOrigin(origin)) return fail(403, 'origin_not_allowed', origin);

    // quién pregunta: la IP que agrega Cloudflare (cf-connecting-ip). x-forwarded-for no sirve: lo puede escribir cualquiera
    const ip = (req.headers.get('cf-connecting-ip') || '').trim().slice(0, 64) || 'desconocida';
    const wait = allow(ip);
    if (wait) return fail(429, 'too_many', origin, { 'Retry-After': String(wait) });

    const m = /^Bearer\s+(\S{1,4000})$/i.exec((req.headers.get('authorization') || '').trim());
    const token = m && m[1];
    if (!token) return fail(401, 'unauthorized', origin);

    const got = await readBody(req, MAX_BODY);
    if (got.error === 'too_large') return fail(413, 'too_large', origin);
    if (got.error) return fail(400, 'bad_request', origin);
    let body = null;
    try { body = JSON.parse(got.text); } catch (e) { /* queda en null */ }
    const password = body && !Array.isArray(body) && typeof body === 'object' ? body.password : null;
    if (typeof password !== 'string' || !password || password.length > MAX_PASSWORD) return fail(400, 'bad_request', origin);

    const clients = makeClients();
    if (!clients) return fail(503, 'not_configured', origin);
    const { admin, anon } = clients;

    // 1) quién es: Supabase confirma el token (la verificación automática de JWT está apagada a propósito: con las claves nuevas no sirve)
    let user = null;
    try {
      const r = await admin.auth.getUser(token);
      user = r && r.data && r.data.user;
    } catch (e) { user = null; }
    if (!user || !user.id || !user.email) return fail(401, 'unauthorized', origin);

    // 2) la contraseña, con el correo de ESA cuenta
    let signed;
    try { signed = await anon.auth.signInWithPassword({ email: user.email, password }); }
    catch (e) { console.error('delete-account: sin respuesta del servicio de ingreso'); return fail(502, 'auth_unavailable', origin); }
    if (signed.error) {
      const st = signed.error.status, code = signed.error.code;
      if (st === 429 || code === 'over_request_rate_limit') return fail(429, 'too_many', origin, { 'Retry-After': '60' });
      if (code === 'invalid_credentials' || st === 400 || st === 401 || st === 403) return fail(403, 'wrong_password', origin);
      console.error('delete-account: el servicio de ingreso falló', st);
      return fail(502, 'auth_unavailable', origin);
    }
    if (!signed.data || !signed.data.user || signed.data.user.id !== user.id) return fail(403, 'wrong_password', origin);

    // 3) los archivos de esta persona (primero: si fallan, la cuenta sigue y se reintenta)
    try { await purge(admin.storage.from(BUCKET), user.id); }
    catch (e) { console.error('delete-account: no se pudieron borrar los archivos', e && e.message); return fail(502, 'storage_error', origin); }

    // 4) el usuario: las tablas se borran solas por la cascada
    let del;
    try { del = await admin.auth.admin.deleteUser(user.id); } catch (e) { del = { error: { message: 'exception' } }; }
    if (!del || del.error) { console.error('delete-account: no se pudo borrar el usuario'); return fail(502, 'delete_failed', origin); }
    return send(200, { ok: true }, origin);
  };
}
