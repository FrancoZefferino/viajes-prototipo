// Supabase de mentira para probar las cuentas de Belanco sin red ni correos de verdad.
// Imita lo que usa la app: Auth (registro con código por correo, ingreso, recuperación, refresco de sesión, cierre) y la
// función «delete-account» (la de verdad: se le conectan clientes falsos que usan estos mismos usuarios).
// «Los correos» no se mandan: quedan en .mails (cada uno con su código de 6 dígitos), que es lo que la prueba lee.
// Se usa de dos formas: directo desde Node (fake.fetch se le pasa a auth-js) o por HTTP (tests/support/fakesb-server.mjs)
// para las pruebas de pantalla.
import crypto from 'node:crypto';
import { createHandler } from '../../supabase/functions/delete-account/handler.js';

const b64 = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const uuid = () => crypto.randomUUID();
const code6 = () => String(crypto.randomInt(0, 1000000)).padStart(6, '0');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const err = (status, error_code, msg, extra = {}) => ({ status, body: { code: status, error_code, msg, ...extra } });

export function createFakeSupabase(opts = {}) {
  const o = {
    url: 'https://tqdwdufcxlhxepeftgao.supabase.co', key: 'sb_publishable_TEST_ONLY', origin: 'https://belanco.app',
    confirmEmail: true, minPassword: 6, resendEverySec: 60, tokenTtlSec: 3600, codeTtlSec: 3600,
    allowedEmails: null,      // lista: solo a esos correos se les puede mandar (como el SMTP de Supabase sin servicio propio)
    emailLimit: Infinity,     // tope de correos en total (como «2 por hora»)
    ...opts,
  };
  const S = {
    o, users: new Map(), mails: [], log: [], offline: false, clock: Date.now(), auto: true,
    access: new Map(), refresh: new Map(), files: new Set(), serverErrors: 0,
  };
  const now = () => (S.auto ? Date.now() + S.skew : S.clock);
  S.skew = 0;
  S.advance = sec => { S.skew += sec * 1000; };                  // adelantar el reloj del servidor (vencimientos, esperas)
  const userByEmail = e => S.users.get(String(e || '').trim().toLowerCase());
  const userById = id => [...S.users.values()].find(u => u.id === id);

  const publicUser = (u, identities = true) => ({
    id: u.id, aud: 'authenticated', role: 'authenticated', email: u.email, phone: '', email_confirmed_at: u.confirmed ? u.confirmedAt : undefined,
    confirmed_at: u.confirmed ? u.confirmedAt : undefined, last_sign_in_at: u.lastSignIn, app_metadata: { provider: 'email', providers: ['email'] },
    user_metadata: { ...u.meta, email: u.email, email_verified: u.confirmed, sub: u.id }, identities: identities ? [{ identity_id: uuid(), id: u.id, user_id: u.id, provider: 'email', identity_data: { email: u.email, sub: u.id } }] : [],
    created_at: u.createdAt, updated_at: u.updatedAt,
  });
  function issue(u) {
    const iat = Math.floor(now() / 1000), exp = iat + o.tokenTtlSec, sid = uuid();
    const at = b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ sub: u.id, email: u.email, role: 'authenticated', aud: 'authenticated', exp, iat, session_id: sid }) + '.firma-falsa';
    const rt = crypto.randomBytes(8).toString('hex');
    S.access.set(at, { userId: u.id, exp });
    S.refresh.set(rt, { userId: u.id });
    u.lastSignIn = new Date(now()).toISOString();
    return { access_token: at, token_type: 'bearer', expires_in: o.tokenTtlSec, expires_at: exp, refresh_token: rt, user: publicUser(u) };
  }
  function sendMail(u, type) {
    if (S.mails.length >= o.emailLimit) return false;
    const code = code6();
    u.codes[type] = { code, at: now() };
    S.mails.push({ to: u.email, type, code, at: now() });
    return true;
  }
  const cooldownLeft = (u, type) => { const c = u.codes[type]; return c ? Math.max(0, Math.ceil(o.resendEverySec - (now() - c.at) / 1000)) : 0; };
  const bearer = h => { const m = /^Bearer\s+(\S+)$/i.exec(h.authorization || ''); return m && m[1]; };
  const sessionOf = h => { const t = bearer(h); const a = t && S.access.get(t); return a && a.exp * 1000 > now() && S.users.has(userById(a.userId)?.email) ? userById(a.userId) : null; };

  // ---------------- Auth
  const routes = {
    'POST /auth/v1/signup'({ body }) {
      const email = String(body.email || '').trim().toLowerCase();
      if (!EMAIL_RE.test(email)) return err(400, 'validation_failed', 'Unable to validate email address: invalid format');
      if (typeof body.password !== 'string' || body.password.length < o.minPassword) return err(422, 'weak_password', `Password should be at least ${o.minPassword} characters.`, { weak_password: { reasons: ['length'] } });
      if (o.allowedEmails && !o.allowedEmails.includes(email)) return err(400, 'email_address_not_authorized', `Email address "${email}" cannot be used as it is not authorized`);
      const ex = userByEmail(email);
      if (ex && ex.confirmed) {   // una cuenta ya confirmada: igual que Supabase, no avisa con un error ni manda nada (identities queda vacío)
        return { status: 200, body: { ...publicUser({ ...ex, id: uuid(), meta: body.data || {}, confirmed: false }, false), identities: [] } };
      }
      if (ex) {                   // sin confirmar: otro código (con la misma espera que el reenvío)
        if (cooldownLeft(ex, 'signup') > 0) return err(429, 'over_email_send_rate_limit', `For security purposes, you can only request this after ${cooldownLeft(ex, 'signup')} seconds.`);
        ex.meta = { ...(body.data || {}) };
        if (!sendMail(ex, 'signup')) return err(429, 'over_email_send_rate_limit', 'email rate limit exceeded');
        return { status: 200, body: publicUser(ex) };
      }
      const u = { id: uuid(), email, password: body.password, confirmed: !o.confirmEmail, confirmedAt: o.confirmEmail ? undefined : new Date(now()).toISOString(), meta: { ...(body.data || {}) }, codes: {}, createdAt: new Date(now()).toISOString(), updatedAt: new Date(now()).toISOString() };
      if (o.confirmEmail && !sendMail(u, 'signup')) return err(429, 'over_email_send_rate_limit', 'email rate limit exceeded');
      S.users.set(email, u);
      return { status: 200, body: o.confirmEmail ? publicUser(u) : issue(u) };
    },
    'POST /auth/v1/verify'({ body }) {
      const u = userByEmail(body.email), type = body.type;
      if (type !== 'signup' && type !== 'recovery') return err(400, 'validation_failed', 'Verify requires a verification type');
      const c = u && u.codes[type];
      if (!c || c.code !== String(body.token || '') || (now() - c.at) / 1000 > o.codeTtlSec) return err(403, 'otp_expired', 'Token has expired or is invalid');
      delete u.codes[type];
      if (type === 'signup') { u.confirmed = true; u.confirmedAt = new Date(now()).toISOString(); }
      return { status: 200, body: issue(u) };
    },
    'POST /auth/v1/resend'({ body }) {
      const u = userByEmail(body.email);
      if (body.type !== 'signup') return err(400, 'validation_failed', 'Only signup is supported here');
      if (!u || u.confirmed) return { status: 200, body: { message_id: null } };
      if (cooldownLeft(u, 'signup') > 0) return err(429, 'over_email_send_rate_limit', `For security purposes, you can only request this after ${cooldownLeft(u, 'signup')} seconds.`);
      if (!sendMail(u, 'signup')) return err(429, 'over_email_send_rate_limit', 'email rate limit exceeded');
      return { status: 200, body: { message_id: uuid() } };
    },
    'POST /auth/v1/token'({ query, body }) {
      if (query.grant_type === 'password') {
        const u = userByEmail(body.email);
        if (!u || u.password !== body.password) return err(400, 'invalid_credentials', 'Invalid login credentials');
        if (!u.confirmed) return err(400, 'email_not_confirmed', 'Email not confirmed');
        return { status: 200, body: issue(u) };
      }
      if (query.grant_type === 'refresh_token') {
        const r = S.refresh.get(body.refresh_token);
        const u = r && userById(r.userId);
        if (!u) return err(400, 'refresh_token_not_found', 'Invalid Refresh Token: Refresh Token Not Found');
        S.refresh.delete(body.refresh_token);
        return { status: 200, body: issue(u) };
      }
      return err(400, 'validation_failed', 'unsupported_grant_type');
    },
    'POST /auth/v1/recover'({ body }) {
      const u = userByEmail(body.email);
      if (u && u.confirmed) {
        if (cooldownLeft(u, 'recovery') > 0) return err(429, 'over_email_send_rate_limit', `For security purposes, you can only request this after ${cooldownLeft(u, 'recovery')} seconds.`);
        if (!sendMail(u, 'recovery')) return err(429, 'over_email_send_rate_limit', 'email rate limit exceeded');
      }
      return { status: 200, body: {} };      // igual exista o no la cuenta: no se filtra quién está registrado
    },
    'PUT /auth/v1/user'({ headers, body }) {
      const u = sessionOf(headers);
      if (!u) return err(401, 'bad_jwt', 'invalid JWT: unable to parse or verify signature');
      if (typeof body.password === 'string') {
        if (body.password.length < o.minPassword) return err(422, 'weak_password', `Password should be at least ${o.minPassword} characters.`, { weak_password: { reasons: ['length'] } });
        if (body.password === u.password) return err(422, 'same_password', 'New password should be different from the old password.');
        u.password = body.password; u.updatedAt = new Date(now()).toISOString();
      }
      return { status: 200, body: publicUser(u) };
    },
    'GET /auth/v1/user'({ headers }) {
      const u = sessionOf(headers);
      return u ? { status: 200, body: publicUser(u) } : err(401, 'bad_jwt', 'invalid JWT: unable to parse or verify signature');
    },
    'POST /auth/v1/logout'({ headers, query }) {
      const t = bearer(headers), a = t && S.access.get(t);
      if (!a) return err(401, 'bad_jwt', 'invalid JWT');
      S.access.delete(t);
      for (const [rt, r] of S.refresh) if (r.userId === a.userId && query.scope !== 'others') S.refresh.delete(rt);
      return { status: 204, body: null };
    },
  };

  // ---------------- la función delete-account de verdad, con clientes que miran estos usuarios
  const deleteUserNow = id => {
    const u = userById(id);
    if (u) S.users.delete(u.email);
    for (const [t, a] of S.access) if (a.userId === id) S.access.delete(t);
    for (const [t, r] of S.refresh) if (r.userId === id) S.refresh.delete(t);
    for (const f of [...S.files]) if (f.startsWith(id + '/')) S.files.delete(f);
  };
  const admin = {
    auth: {
      getUser: async token => { const a = S.access.get(token); const u = a && a.exp * 1000 > now() && userById(a.userId); return u ? { data: { user: { id: u.id, email: u.email } }, error: null } : { data: { user: null }, error: { status: 401, message: 'invalid JWT' } }; },
      admin: { deleteUser: async id => { S.deleted = (S.deleted || 0) + 1; deleteUserNow(id); return { data: {}, error: null }; } },
    },
    storage: { from: () => ({
      list: async (path, lo = {}) => {
        const prefix = path ? path + '/' : '', seen = new Map();
        for (const f of S.files) if (f.startsWith(prefix)) { const rest = f.slice(prefix.length), name = rest.split('/')[0]; seen.set(name, rest.includes('/') ? null : 'id-' + f); }
        const all = [...seen].map(([name, id]) => ({ name, id })), off = lo.offset || 0;
        return { data: all.slice(off, off + (lo.limit || 100)), error: null };
      },
      remove: async paths => { for (const p of paths) S.files.delete(p); return { data: paths.map(name => ({ name })), error: null }; },
    }) },
  };
  const anon = { auth: { signInWithPassword: async ({ email, password }) => { const u = userByEmail(email); return u && u.confirmed && u.password === password ? { data: { user: { id: u.id, email: u.email }, session: {} }, error: null } : { data: { user: null }, error: { status: 400, code: 'invalid_credentials', message: 'Invalid login credentials' } }; } } };
  const deleteHandler = createHandler({ env: () => undefined, now, makeClients: () => ({ admin, anon }) });

  // ---------------- entrada común: { method, url, headers, body (texto) } → { status, headers, body (texto) }
  async function handle({ method, url, headers = {}, body = '' }) {
    const u = new URL(url, o.url), h = Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]));
    S.log.push({ method, path: u.pathname, query: Object.fromEntries(u.searchParams), headers: h, body });
    if (S.offline) throw new TypeError('Failed to fetch');
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET, POST, PUT, OPTIONS', 'access-control-expose-headers': 'retry-after' };
    if (method === 'OPTIONS') return { status: 204, headers: cors, body: '' };
    if (u.pathname === '/functions/v1/delete-account') {
      const req = new Request(o.url + u.pathname, { method, headers: { origin: o.origin, 'cf-connecting-ip': '203.0.113.' + (S.log.length % 200), ...h }, body: method === 'GET' || method === 'HEAD' ? undefined : body });
      const res = await deleteHandler(req);
      return { status: res.status, headers: { ...cors, 'content-type': 'application/json' }, body: await res.text() };
    }
    if (S.serverErrors > 0 && u.pathname.startsWith('/auth/v1/')) { S.serverErrors--; return { status: 503, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ code: 503, error_code: 'unexpected_failure', msg: 'Service temporarily unavailable' }) }; }
    if (!(h.apikey === o.key)) return { status: 401, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ message: 'No API key found in request', hint: 'No `apikey` request header or url param was found.' }) };
    const fn = routes[method + ' ' + u.pathname];
    if (!fn) return { status: 404, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ code: 404, error_code: 'not_found', msg: 'Path not found' }) };
    let json = {};
    if (body) { try { json = JSON.parse(body); } catch { return { status: 400, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ code: 400, error_code: 'bad_json', msg: 'Could not parse request body as JSON' }) }; } }
    const r = fn({ query: Object.fromEntries(u.searchParams), headers: h, body: json });
    return { status: r.status, headers: { ...cors, 'content-type': 'application/json', 'x-supabase-api-version': '2024-01-01' }, body: r.body === null ? '' : JSON.stringify(r.body) };
  }
  // fetch con la forma de la API web (lo que se le pasa a auth-js)
  S.fetch = async (input, init = {}) => {
    const req = input instanceof Request ? input : new Request(input, init);
    const headers = {}; req.headers.forEach((v, k) => { headers[k] = v; });
    const r = await handle({ method: req.method, url: req.url, headers, body: ['GET', 'HEAD'].includes(req.method) ? '' : await req.text() });
    return new Response(r.status === 204 ? null : r.body, { status: r.status, headers: r.headers });
  };
  S.handle = handle;
  S.lastCode = (email, type) => { const m = [...S.mails].reverse().find(x => x.to === String(email).toLowerCase() && x.type === type); return m && m.code; };
  S.addFile = p => S.files.add(p);
  S.requestsTo = prefix => S.log.filter(l => l.path.startsWith(prefix));
  return S;
}
