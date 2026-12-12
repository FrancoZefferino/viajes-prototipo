// Cuentas de Belanco: registro con código por correo, ingreso, recuperar la contraseña, cerrar sesión y eliminar la cuenta,
// con Supabase Auth (librería oficial «auth-js»). La app NUNCA guarda ni ve la contraseña de nadie más allá de mandarla
// a Supabase; lo único que queda en el dispositivo es la sesión (clave «belanco-auth-v1»).
//
// Funciona primero sin conexión: «quién soy» se lee del almacenamiento al instante (current(), sin esperar a la red), así
// la pantalla se dibuja bien aunque no haya internet y aunque el token de acceso ya haya vencido. La sesión solo se cierra
// por pedido de la persona o si Supabase deja de reconocerla (no por una falla de red).
//
// Todas las acciones devuelven { ok: true, … } o { ok: false, error } con un código estable (authMessage(error) da el
// texto en castellano). No se tiran errores hacia la pantalla.
import { AuthClient } from '@supabase/auth-js';
import { SUPABASE_URL, SUPABASE_KEY } from '../config.js';

export const STORAGE_KEY = 'belanco-auth-v1';
const NAME_MAX = 80, PASS_MIN = 8, PASS_MAX_BYTES = 72;   // bcrypt (lo que usa Supabase) corta en 72 bytes

/* ---------------- funciones chicas ---------------- */
export const cleanEmail = s => String(s == null ? '' : s).trim().toLowerCase();
export const validEmail = s => typeof s === 'string' && s.length <= 254 && /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(s);
// El código de 6 números que llega por correo; se aceptan espacios y guiones («123 456»). → '123456' o null
export function normCode(s) {
  const c = String(s == null ? '' : s).replace(/[\s-]/g, '');
  return /^\d{6}$/.test(c) ? c : null;
}
const goodPass = p => typeof p === 'string' && p.length >= PASS_MIN && new TextEncoder().encode(p).length <= PASS_MAX_BYTES;
const cleanName = s => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();

// Un error de la librería (o de la red) → un código estable para la pantalla
export function mapError(e) {
  if (!e) return 'unknown';
  const code = e.code, st = typeof e.status === 'number' ? e.status : undefined, msg = String(e.message || '');
  if (st === 0 || (e.name === 'AuthRetryableFetchError' && !st) || /failed to fetch|networkerror|load failed|network request failed/i.test(msg)) return 'offline';
  switch (code) {
    case 'invalid_credentials': return 'invalid_credentials';
    case 'email_not_confirmed': return 'email_not_confirmed';
    case 'user_already_exists': case 'email_exists': return 'user_exists';
    case 'weak_password': return 'weak_password';
    case 'same_password': return 'same_password';
    case 'over_email_send_rate_limit': case 'over_request_rate_limit': case 'over_sms_send_rate_limit': return 'rate_limit';
    case 'email_address_not_authorized': return 'email_not_authorized';
    case 'otp_expired': return 'bad_code';
    case 'email_address_invalid': return 'bad_email';
    case 'validation_failed': return /email/i.test(msg) ? 'bad_email' : 'unknown';
    case 'signup_disabled': return 'signup_disabled';
    default: break;
  }
  if (st === 429) return 'rate_limit';
  if (/token has expired or is invalid/i.test(msg)) return 'bad_code';
  if (st !== undefined && st >= 500) return 'server';
  return 'unknown';
}
const TEXT = {
  bad_name: 'Escribí tu nombre (hasta 80 letras).',
  bad_email: 'Revisá el correo: parece que está mal escrito.',
  weak_password: 'La contraseña no es lo bastante segura: usá al menos 8 caracteres.',
  same_password: 'Elegí una contraseña distinta de la anterior.',
  bad_code: 'El código no es correcto o ya venció. Revisalo o pedí uno nuevo.',
  code_format: 'Escribí el código de 6 números que te mandamos por correo.',
  invalid_credentials: 'El correo o la contraseña no son correctos.',
  email_not_confirmed: 'Todavía no confirmaste tu correo. Te mandamos un código para hacerlo.',
  user_exists: 'Ya hay una cuenta con ese correo. Ingresá o recuperá tu contraseña.',
  rate_limit: 'Hiciste muchos intentos o pedidos seguidos. Esperá un rato y probá de nuevo.',
  email_not_authorized: 'Por ahora Belanco solo puede mandar correos a cuentas autorizadas (estamos en pruebas).',
  signup_disabled: 'Por ahora no se pueden crear cuentas nuevas.',
  offline: 'No hay conexión con internet. Conectate y probá de nuevo.',
  server: 'Belanco no pudo hablar con el servicio de cuentas. Probá de nuevo en unos minutos.',
  wrong_password: 'La contraseña no es correcta.',
  not_signed_in: 'Tenés que ingresar primero.',
  unknown: 'Algo salió mal. Probá de nuevo en unos minutos.',
};
export const authMessage = code => TEXT[code] || TEXT.unknown;

/* ---------------- quién soy (se lee de lo guardado, sin red) ---------------- */
function readStored(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const u = JSON.parse(raw).user;
    if (!u || typeof u.id !== 'string' || typeof u.email !== 'string' || !u.id || !u.email) return null;
    const nm = cleanName(u.user_metadata && u.user_metadata.name).slice(0, NAME_MAX);
    return { id: u.id, email: u.email, name: nm || u.email.split('@')[0] };
  } catch (e) { return null; }
}
// localStorage si anda (en el modo privado de algunos navegadores tira error); si no, memoria: se puede ingresar pero no se recuerda
function defaultStorage() {
  try {
    const s = globalThis.localStorage;
    s.setItem('belanco-test', '1'); s.removeItem('belanco-test');
    return s;
  } catch (e) {
    const m = new Map();
    return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); } };
  }
}

export function createAuth({ url = SUPABASE_URL, key = SUPABASE_KEY, storage = defaultStorage(), fetch: customFetch } = {}) {
  const base = String(url).replace(/\/+$/, '');
  const doFetch = (...a) => (customFetch || globalThis.fetch)(...a);
  let client = null, ready = null, last = JSON.stringify(readStored(storage));
  const subs = new Set();

  // avisa a quien escucha solo cuando cambió quién está adentro
  function notify() {
    const cur = readStored(storage), s = JSON.stringify(cur);
    if (s === last) return;
    last = s;
    for (const fn of [...subs]) { try { fn(cur); } catch (e) { /* una pantalla que falla no frena al resto */ } }
  }
  // El cliente de la librería se arma recién cuando hace falta (un invitado no genera ninguna actividad)
  function ensure() {
    if (client) return client;
    client = new AuthClient({
      url: base + '/auth/v1', headers: { apikey: key }, storageKey: STORAGE_KEY, storage,
      autoRefreshToken: true, persistSession: true, detectSessionInUrl: false, flowType: 'implicit',
      ...(customFetch ? { fetch: customFetch } : {}),
    });
    client.onAuthStateChange(() => { notify(); });
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      // otra pestaña ingresó o salió
      window.addEventListener('storage', e => { if (e.key === STORAGE_KEY || e.key === null) notify(); });
    }
    return client;
  }
  const run = async fn => {
    try { return await fn(ensure()); } catch (e) { return { ok: false, error: mapError(e) }; }
  };
  const fail = error => ({ ok: false, error });

  return {
    current: () => readStored(storage),
    onChange(fn) { subs.add(fn); return () => subs.delete(fn); },
    // Al abrir la app: si hay sesión guardada, se arma el cliente (renueva el token cuando hace falta)
    start() {
      if (!ready) ready = (readStored(storage) ? Promise.resolve(ensure().initialize()).catch(() => {}) : Promise.resolve()).then(() => { notify(); });
      return ready;
    },

    async signUp({ name, email, password }) {
      const nm = cleanName(name), em = cleanEmail(email);
      if (!nm || nm.length > NAME_MAX) return fail('bad_name');
      if (!validEmail(em)) return fail('bad_email');
      if (!goodPass(password)) return fail('weak_password');
      return run(async c => {
        const { data, error } = await c.signUp({ email: em, password, options: { data: { name: nm } } });
        if (error) return fail(mapError(error));
        // Una cuenta que ya existe y está confirmada vuelve «sin identidades» (Supabase no manda ningún correo)
        if (data && data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) return fail('user_exists');
        notify();
        return { ok: true, step: data && data.session ? 'signed_in' : 'confirm' };
      });
    },
    async confirmSignUp({ email, code }) {
      const em = cleanEmail(email), cd = normCode(code);
      if (!validEmail(em)) return fail('bad_email');
      if (!cd) return fail('code_format');   // vacío o sin 6 números: se avisa cómo se escribe, no que «venció»
      return run(async c => {
        const { error } = await c.verifyOtp({ email: em, token: cd, type: 'signup' });
        if (error) return fail(mapError(error));
        notify();
        return { ok: true };
      });
    },
    async resendCode(email) {
      const em = cleanEmail(email);
      if (!validEmail(em)) return fail('bad_email');
      return run(async c => {
        const { error } = await c.resend({ type: 'signup', email: em });
        return error ? fail(mapError(error)) : { ok: true };
      });
    },
    async signIn({ email, password }) {
      const em = cleanEmail(email);
      if (!validEmail(em)) return fail('bad_email');
      if (typeof password !== 'string' || !password) return fail('invalid_credentials');
      return run(async c => {
        const { error } = await c.signInWithPassword({ email: em, password });
        if (error) return fail(mapError(error));
        notify();
        return { ok: true };
      });
    },

    async requestRecovery(email) {
      const em = cleanEmail(email);
      if (!validEmail(em)) return fail('bad_email');
      return run(async c => {
        const { error } = await c.resetPasswordForEmail(em);
        return error ? fail(mapError(error)) : { ok: true };
      });
    },
    // El código correcto deja la sesión abierta, solo para elegir la contraseña nueva
    async verifyRecoveryCode({ email, code }) {
      const em = cleanEmail(email), cd = normCode(code);
      if (!validEmail(em)) return fail('bad_email');
      if (!cd) return fail('code_format');   // vacío o sin 6 números: se avisa cómo se escribe, no que «venció»
      return run(async c => {
        const { error } = await c.verifyOtp({ email: em, token: cd, type: 'recovery' });
        if (error) return fail(mapError(error));
        notify();
        return { ok: true };
      });
    },
    async setNewPassword(password) {
      if (!readStored(storage)) return fail('not_signed_in');
      if (!goodPass(password)) return fail('weak_password');
      return run(async c => {
        const { error } = await c.updateUser({ password });
        return error ? fail(mapError(error)) : { ok: true };
      });
    },

    // Cerrar sesión en ESTE dispositivo (no depende de internet)
    async signOut() {
      if (client || readStored(storage)) {
        try { await ensure().signOut({ scope: 'local' }); } catch (e) { /* abajo se borra igual */ }
      }
      try { storage.removeItem(STORAGE_KEY); } catch (e) { /* sin permiso para borrar: nada más que hacer */ }
      notify();
      return { ok: true };
    },
    async getAccessToken() {
      if (!client && !readStored(storage)) return null;
      try {
        const { data } = await ensure().getSession();
        return data && data.session ? data.session.access_token : null;
      } catch (e) { return null; }
    },
    // Eliminar la cuenta: la función «delete-account» de Supabase comprueba la contraseña, borra los archivos y el usuario
    async deleteAccount({ password }) {
      if (!readStored(storage)) return fail('not_signed_in');
      if (typeof password !== 'string' || !password) return fail('wrong_password');
      const token = await this.getAccessToken();
      if (!token) return fail(readStored(storage) ? 'offline' : 'not_signed_in');
      let res, body = null;
      try {
        res = await doFetch(base + '/functions/v1/delete-account', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: key, Authorization: 'Bearer ' + token },
          body: JSON.stringify({ password }),
        });
        body = await res.json().catch(() => null);
      } catch (e) { return fail('offline'); }
      if (res.ok && body && body.ok === true) { await this.signOut(); return { ok: true }; }
      const err = body && body.error;
      if (err === 'wrong_password') return fail('wrong_password');
      if (err === 'too_many' || res.status === 429) return fail('rate_limit');
      if (err === 'unauthorized') return fail('not_signed_in');
      return fail('server');
    },
  };
}

// La cuenta de este dispositivo (la usa toda la app)
export const auth = createAuth();
