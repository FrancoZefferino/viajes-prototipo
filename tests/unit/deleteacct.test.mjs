// v58 · Función de Supabase «delete-account»: elimina la cuenta de quien la pide, después de comprobar su contraseña.
// Los clientes de Supabase son de mentira (se anota todo lo que se les pide); la clave de servicio nunca aparece acá.
import { t, done } from './fakeenv.mjs';
const { createHandler, ALLOWED_ORIGINS, RATE_PER_MIN, MAX_BODY } = await import('../../supabase/functions/delete-account/handler.js');
const FN_URL = 'https://tqdwdufcxlhxepeftgao.supabase.co/functions/v1/delete-account';
const ORIGIN = ALLOWED_ORIGINS[0];

const logs = [];   // lo que la función anota en el registro de Supabase
console.error = (...a) => { logs.push(a.map(String).join(' ')); };

const U1 = { id: '11111111-1111-1111-1111-111111111111', email: 'ana@example.com' };
const U2 = { id: '22222222-2222-2222-2222-222222222222', email: 'beto@example.com' };
const TOK1 = 'token-de-ana', TOK2 = 'token-de-beto';
const PASS1 = 'clave-correcta-de-ana';

// Un Supabase de mentira: usuarios, contraseñas y un depósito de archivos en carpetas
function fakeSupabase(opts = {}) {
  const s = { calls: [], users: new Map([[U1.id, { ...U1 }], [U2.id, { ...U2 }]]), order: [] };
  const files = new Set(opts.files || [
    `${U1.id}/T1/F1`, `${U1.id}/T1/F2`, `${U1.id}/T2/F3`, `${U1.id}/suelto.pdf`,
    `${U2.id}/T1/F1`, `${U2.id}/T9/F9`,
  ]);
  s.files = files;
  const tokens = { [TOK1]: U1, [TOK2]: U2 };
  const admin = {
    auth: {
      getUser: async token => {
        s.calls.push(['getUser']);
        if (opts.getUserFails) return { data: { user: null }, error: { message: 'boom', status: 500 } };
        const u = tokens[token];
        return u && s.users.has(u.id) ? { data: { user: { ...u } }, error: null } : { data: { user: null }, error: { message: 'invalid JWT', status: 401 } };
      },
      admin: {
        deleteUser: async id => {
          s.calls.push(['deleteUser', id]); s.order.push('deleteUser');
          if (opts.deleteFails) return { data: null, error: { message: 'boom', status: 500 } };
          s.users.delete(id);
          return { data: {}, error: null };
        },
      },
    },
    storage: {
      from: bucket => ({
        list: async (path, o = {}) => {
          s.calls.push(['list', bucket, path]); s.order.push('list');
          if (opts.listFails) return { data: null, error: { message: 'boom' } };
          const prefix = path ? path + '/' : '';
          const seen = new Map();
          for (const f of files) if (f.startsWith(prefix)) { const rest = f.slice(prefix.length), name = rest.split('/')[0]; seen.set(name, rest.includes('/') ? null : 'id-' + f); }
          const all = [...seen].map(([name, id]) => ({ name, id }));
          const off = o.offset || 0, lim = o.limit || 100;
          return { data: all.slice(off, off + lim), error: null };
        },
        remove: async paths => {
          s.calls.push(['remove', bucket, paths.length]); s.order.push('remove');
          if (opts.removeFails) return { data: null, error: { message: 'boom' } };
          for (const p of paths) files.delete(p);
          return { data: paths.map(name => ({ name })), error: null };
        },
      }),
    },
  };
  const anon = {
    auth: {
      signInWithPassword: async ({ email, password }) => {
        s.calls.push(['signIn', email]);
        if (opts.signInThrows) throw new TypeError('Failed to fetch');
        if (opts.signInStatus) return { data: { user: null }, error: { message: 'x', status: opts.signInStatus, code: opts.signInCode } };
        const u = [...s.users.values()].find(x => x.email === email);
        if (u && email === U1.email && password === PASS1) return { data: { user: opts.otherUser ? { ...U2 } : { ...u }, session: {} }, error: null };
        return { data: { user: null, session: null }, error: { message: 'Invalid login credentials', status: 400, code: 'invalid_credentials' } };
      },
    },
  };
  s.makeClients = () => (opts.notConfigured ? null : { admin, anon });
  return s;
}
let clock = 1_700_000_000_000;
const mk = (opts = {}, hopts = {}) => {
  const sb = fakeSupabase(opts);
  const h = createHandler({ env: n => (hopts.env || {})[n], now: () => clock, makeClients: sb.makeClients });
  return { sb, h };
};
const post = (h, { token = TOK1, password = PASS1, origin = ORIGIN, body, ip = '1.1.1.1', auth } = {}) => h(new Request(FN_URL, {
  method: 'POST',
  headers: { 'content-type': 'application/json', ...(origin ? { origin } : {}), ...(auth !== undefined ? { authorization: auth } : token ? { authorization: 'Bearer ' + token } : {}), 'cf-connecting-ip': ip },
  body: body !== undefined ? body : JSON.stringify({ password }),
}));
const js = async r => { try { return await r.clone().json(); } catch { return null; } };

// ---------- lo básico: quién puede hablarle
{
  const { h } = mk();
  const g = await h(new Request(FN_URL, { method: 'GET', headers: { origin: ORIGIN } }));
  t(g.status === 200 && (await js(g)).service === 'delete-account', 'GET dice que la función está en pie');
  t(JSON.stringify(await js(g)) === '{"ok":true,"service":"delete-account"}', 'GET no muestra nada más');
  const o = await h(new Request(FN_URL, { method: 'OPTIONS', headers: { origin: ORIGIN } }));
  t(o.status === 204 && o.headers.get('access-control-allow-origin') === ORIGIN, 'OPTIONS desde belanco.app: 204 con permiso de origen');
  t(/authorization/i.test(o.headers.get('access-control-allow-headers')) && /content-type/i.test(o.headers.get('access-control-allow-headers')), 'OPTIONS permite los encabezados authorization y content-type');
  t(!/DELETE|PUT/.test(o.headers.get('access-control-allow-methods')), 'OPTIONS solo permite POST, GET y OPTIONS');
  const bad = await h(new Request(FN_URL, { method: 'OPTIONS', headers: { origin: 'https://malo.example' } }));
  t(bad.status === 403 && !bad.headers.get('access-control-allow-origin'), 'OPTIONS desde otro sitio: 403 sin permiso de origen');
  const m = await h(new Request(FN_URL, { method: 'PUT', headers: { origin: ORIGIN } }));
  t(m.status === 405, 'otro método: 405');
  for (const o2 of ALLOWED_ORIGINS) { const r = await post(mk().h, { origin: o2, password: 'mala' }); t(r.status !== 403 || (await js(r)).error !== 'origin_not_allowed', 'origen permitido: ' + o2); }
}
{
  const { sb, h } = mk();
  const r1 = await post(h, { origin: null });
  t(r1.status === 403 && (await js(r1)).error === 'origin_required', 'POST sin origen: 403 origin_required');
  const r2 = await post(h, { origin: 'https://malo.example' });
  t(r2.status === 403 && (await js(r2)).error === 'origin_not_allowed' && !r2.headers.get('access-control-allow-origin'), 'POST desde otro sitio: 403 origin_not_allowed y sin permiso CORS');
  t(sb.calls.length === 0 && sb.users.size === 2, 'un origen no permitido no toca nada');
  const r3 = await post(mk().h, { origin: 'http://localhost:5240' });
  t(r3.status === 403, 'localhost no se acepta por defecto');
  const r4 = await post(mk({}, { env: { DELETE_ALLOW_LOCALHOST: '1' } }).h, { origin: 'http://localhost:5240', password: 'mala' });
  t((await js(r4)).error === 'wrong_password', 'localhost se acepta solo con DELETE_ALLOW_LOCALHOST=1 (llega hasta probar la contraseña)');
  const r5 = await post(mk({}, { env: { DELETE_ALLOW_LOCALHOST: 'true' } }).h, { origin: 'http://localhost:5240', password: 'mala' });
  t(r5.status === 403 && (await js(r5)).error === 'origin_not_allowed', 'DELETE_ALLOW_LOCALHOST distinto de «1» no habilita localhost');
}

// ---------- quién es: el token de sesión
{
  const { sb, h } = mk();
  const r = await post(h, { token: null });
  t(r.status === 401 && (await js(r)).error === 'unauthorized', 'sin Authorization: 401');
  const r2 = await post(h, { auth: 'Basic abc' });
  t(r2.status === 401, 'Authorization que no es Bearer: 401');
  const r3 = await post(h, { token: 'token-inventado' });
  t(r3.status === 401 && (await js(r3)).error === 'unauthorized', 'token que Supabase no reconoce: 401');
  t(!sb.calls.some(c => c[0] === 'signIn' || c[0] === 'deleteUser' || c[0] === 'remove'), 'sin token válido no se prueba contraseña ni se borra nada');
  const r4 = await post(mk({ getUserFails: true }).h);
  t(r4.status === 401, 'si Supabase no puede confirmar el token: 401 (no se borra)');
  const r5 = await post(h, { auth: 'bearer ' + TOK1, password: 'mala' });
  t((await js(r5)).error === 'wrong_password', 'la palabra Bearer se acepta en minúscula');
}

// ---------- el pedido
{
  const { sb, h } = mk();
  for (const [why, body] of [['sin cuerpo', ''], ['JSON roto', '{no'], ['sin contraseña', '{}'], ['contraseña numérica', '{"password":123}'], ['contraseña vacía', '{"password":""}'], ['contraseña de 201 caracteres', JSON.stringify({ password: 'x'.repeat(201) })], ['una lista', '[]']]) {
    const r = await post(h, { body });
    t(r.status === 400 && (await js(r)).error === 'bad_request', 'pedido inválido (' + why + '): 400');
  }
  const big = await post(h, { body: JSON.stringify({ password: 'a', pad: 'z'.repeat(MAX_BODY + 10) }) });
  t(big.status === 413 && (await js(big)).error === 'too_large', 'cuerpo de más de ' + MAX_BODY + ' bytes: 413');
  t(sb.calls.filter(c => c[0] === 'signIn').length === 0 && sb.users.size === 2, 'un pedido inválido no prueba contraseñas ni borra');
}

// ---------- contraseña equivocada: no se borra nada
{
  const { sb, h } = mk();
  const r = await post(h, { password: 'incorrecta' });
  t(r.status === 403 && (await js(r)).error === 'wrong_password', 'contraseña equivocada: 403 wrong_password');
  t(sb.users.size === 2 && sb.files.size === 6, 'contraseña equivocada: no se borró ni el usuario ni los archivos');
  t(!sb.calls.some(c => c[0] === 'remove' || c[0] === 'deleteUser'), 'contraseña equivocada: no se pidió borrar nada');
  const withToken2 = await post(h, { token: TOK2, password: PASS1 });
  t(withToken2.status === 403 && sb.users.has(U1.id) && sb.users.has(U2.id), 'la contraseña de Ana no sirve para borrar la cuenta de Beto');
  t(sb.calls.filter(c => c[0] === 'signIn').every(c => c[1] === U1.email || c[1] === U2.email), 'la contraseña se prueba con el correo del dueño del token, no con uno que mande el pedido');
  const extra = await post(h, { body: JSON.stringify({ password: PASS1, email: U2.email, userId: U2.id }), token: TOK1 });
  t(extra.status === 200 && !sb.users.has(U1.id) && sb.users.has(U2.id), 'un correo o id mandado en el pedido se ignora: solo se borra al dueño del token');
}

// ---------- contraseña correcta: se limpian los archivos y se borra la cuenta
{
  const { sb, h } = mk();
  const r = await post(h);
  const b = await js(r);
  t(r.status === 200 && b.ok === true, 'contraseña correcta: 200 ok');
  t(!sb.users.has(U1.id), 'la cuenta de Ana se borró');
  t(sb.users.has(U2.id), 'la cuenta de Beto sigue');
  t([...sb.files].every(f => f.startsWith(U2.id + '/')) && sb.files.size === 2, 'se borraron todos los archivos de Ana (carpetas incluidas) y quedaron los de Beto');
  t(sb.order.lastIndexOf('remove') < sb.order.indexOf('deleteUser'), 'primero se borran los archivos y recién después el usuario');
  t(sb.calls.filter(c => c[0] === 'deleteUser').length === 1 && sb.calls.find(c => c[0] === 'deleteUser')[1] === U1.id, 'se pidió borrar exactamente a Ana');
  t(sb.calls.filter(c => c[0] === 'list' || c[0] === 'remove').every(c => c[1] === 'attachments'), 'solo se toca el depósito attachments');
  t(sb.calls.filter(c => c[0] === 'list').every(c => c[2] === U1.id || c[2].startsWith(U1.id + '/')), 'solo se recorren carpetas de Ana');
  t(r.headers.get('cache-control') === 'no-store' && r.headers.get('access-control-allow-origin') === ORIGIN, 'la respuesta no se guarda y trae CORS');
  const again = await post(h);
  t(again.status === 401, 'repetir el pedido con el mismo token ya no sirve (la cuenta no existe): 401');
}
// muchos archivos: se recorren por páginas y se borran de a 100
{
  const many = []; for (let i = 0; i < 250; i++) many.push(`${U1.id}/T${i % 5}/F${i}`);
  many.push(`${U2.id}/T1/F1`);
  const { sb, h } = mk({ files: many });
  const r = await post(h);
  t(r.status === 200 && sb.files.size === 1 && [...sb.files][0] === `${U2.id}/T1/F1`, '250 archivos de Ana: se borran todos y no se toca el de Beto');
  t(sb.calls.filter(c => c[0] === 'remove').every(c => c[2] <= 100), 'se borra de a 100 archivos como máximo por pedido');
}
// sin archivos: igual se borra la cuenta
{
  const { sb, h } = mk({ files: [`${U2.id}/T1/F1`] });
  const r = await post(h);
  t(r.status === 200 && !sb.users.has(U1.id) && sb.files.size === 1, 'una cuenta sin archivos también se borra');
}

// ---------- fallas del servicio: si no se pudo limpiar, NO se borra el usuario (así se puede reintentar)
{
  const a = mk({ listFails: true });
  const r = await post(a.h);
  t(r.status === 502 && (await js(r)).error === 'storage_error' && a.sb.users.has(U1.id), 'no se pueden listar los archivos: 502 storage_error y la cuenta sigue (se puede reintentar)');
  const b = mk({ removeFails: true });
  const r2 = await post(b.h);
  t(r2.status === 502 && (await js(r2)).error === 'storage_error' && b.sb.users.has(U1.id), 'no se pueden borrar los archivos: 502 storage_error y la cuenta sigue');
  const c = mk({ deleteFails: true });
  const r3 = await post(c.h);
  t(r3.status === 502 && (await js(r3)).error === 'delete_failed', 'no se pudo borrar el usuario: 502 delete_failed');
  const d = mk({ notConfigured: true });
  const r4 = await post(d.h);
  t(r4.status === 503 && (await js(r4)).error === 'not_configured', 'sin configuración del servidor: 503 not_configured');
  const e = mk({ signInThrows: true });
  const r5 = await post(e.h);
  t(r5.status === 502 && (await js(r5)).error === 'auth_unavailable' && e.sb.users.has(U1.id), 'el servicio de ingreso no responde: 502 auth_unavailable y no se borra');
  const f = mk({ signInStatus: 429, signInCode: 'over_request_rate_limit' });
  const r6 = await post(f.h);
  t(r6.status === 429 && (await js(r6)).error === 'too_many' && f.sb.users.has(U1.id), 'Supabase limita los intentos de ingreso: 429 too_many');
  const g = mk({ signInStatus: 500 });
  const r7 = await post(g.h);
  t(r7.status === 502 && (await js(r7)).error === 'auth_unavailable', 'error 500 al probar la contraseña: 502 auth_unavailable (no se confunde con contraseña mala)');
  const h2 = mk({ otherUser: true });
  const r8 = await post(h2.h);
  t(r8.status === 403 && h2.sb.users.has(U1.id) && h2.sb.users.has(U2.id), 'si el ingreso devuelve otra persona, no se borra a nadie');
}

// ---------- freno: pedidos por minuto de una misma persona
{
  const { h } = mk();
  let last;
  for (let i = 0; i < RATE_PER_MIN; i++) last = await post(h, { password: 'mala', ip: '9.9.9.9' });
  t(last.status === 403, 'hasta ' + RATE_PER_MIN + ' pedidos por minuto se atienden');
  const over = await post(h, { password: 'mala', ip: '9.9.9.9' });
  t(over.status === 429 && (await js(over)).error === 'too_many' && Number(over.headers.get('retry-after')) >= 1, 'el siguiente: 429 con Retry-After');
  t(/retry-after/i.test(over.headers.get('access-control-expose-headers') || ''), 'la app puede leer Retry-After');
  const other = await post(h, { password: 'mala', ip: '8.8.8.8' });
  t(other.status === 403, 'otra persona no queda frenada');
  clock += 61000;
  const later = await post(h, { password: 'mala', ip: '9.9.9.9' });
  t(later.status === 403, 'pasado el minuto se vuelve a atender');
}

// ---------- secretos: nada de esto sale en respuestas ni registros
{
  logs.length = 0;
  const cases = [{ opts: { listFails: true } }, { opts: { removeFails: true } }, { opts: { deleteFails: true } }, { opts: { signInThrows: true } }, { opts: {} }];
  let leaked = 0;
  for (const c of cases) {
    const { h } = mk(c.opts);
    const r = await post(h, { password: PASS1 });
    const txt = await r.clone().text();
    if (txt.includes(PASS1) || txt.includes(TOK1) || txt.includes(U1.email)) leaked++;
  }
  t(leaked === 0, 'ninguna respuesta repite la contraseña, el token ni el correo');
  t(logs.length > 0 && !logs.some(l => l.includes(PASS1) || l.includes(TOK1) || l.includes(U1.email) || l.includes(U1.id)), 'el registro de Supabase no lleva contraseña, token, correo ni id de usuario');
}
done();
