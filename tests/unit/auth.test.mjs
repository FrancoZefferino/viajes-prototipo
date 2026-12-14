// v58 · Cuentas: el cliente de ingreso de la app (src/lib/auth.js) con la librería oficial de Supabase (auth-js de verdad)
// contra un Supabase de mentira (tests/support/fakesb.mjs): registro con código por correo, ingreso, recuperación,
// cierre de sesión, borrado de cuenta, sin conexión y dos cuentas que no se mezclan.
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
import { createFakeSupabase } from '../support/fakesb.mjs';
const A = await import('../../src/lib/auth.js');
const { createAuth, authMessage, mapError, cleanEmail, validEmail, normCode, STORAGE_KEY } = A;

const KEY = 'sb_publishable_TEST_ONLY';
const noise = [];   // lo que la librería escribe en la consola (no ensucia la salida de la prueba, y se revisa que no filtre claves)
for (const m of ['warn', 'error', 'info', 'debug']) console[m] = (...a) => { noise.push(a.map(x => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ')); };

const mkStorage = () => {
  const m = new Map(), writes = [];
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); writes.push(k); }, removeItem: k => { m.delete(k); }, dump: () => Object.fromEntries(m), keys: () => [...m.keys()], writes };
};
const mk = (fopts = {}, storage = mkStorage()) => {
  const fake = createFakeSupabase({ key: KEY, ...fopts });
  const a = createAuth({ url: fake.o.url, key: KEY, storage, fetch: fake.fetch });
  return { fake, storage, a };
};
// otro dispositivo o el mismo después de cerrar la app: misma «nube» y almacenamiento propio (o el mismo)
const device = (fake, storage = mkStorage()) => ({ storage, a: createAuth({ url: fake.o.url, key: KEY, storage, fetch: fake.fetch }) });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const P1 = 'clave-de-ana-123', P2 = 'clave-de-beto-456';
const ANA = { name: 'Ana Pérez', email: 'ana@example.com', password: P1 }, BETO = { name: 'Beto Gómez', email: 'beto@example.com', password: P2 };
async function register(env, who) {   // alta completa: registro + código del «correo»
  const r = await env.a.signUp(who);
  const c = await env.a.confirmSignUp({ email: who.email, code: env.fake.lastCode(who.email, 'signup') });
  return [r, c];
}

// ---------- el módulo y sus funciones chicas
{
  t(STORAGE_KEY === 'belanco-auth-v1', 'la sesión se guarda con la clave belanco-auth-v1', STORAGE_KEY);
  t(cleanEmail('  ANA@Example.COM ') === 'ana@example.com', 'el correo se limpia: espacios y mayúsculas');
  t(validEmail('ana@example.com') && validEmail('a.b+c@sub.dominio.uy') && !validEmail('ana@') && !validEmail('ana example@x.com') && !validEmail('') && !validEmail('a@b'), 'correos válidos e inválidos');
  t(normCode('123456') === '123456' && normCode(' 123 456 ') === '123456' && normCode('123-456') === '123456', 'el código acepta espacios y guiones');
  t(normCode('12345') === null && normCode('1234567') === null && normCode('12345a') === null && normCode('') === null && normCode(null) === null, 'el código tiene que ser de 6 números');
  const cases = [
    [{ code: 'invalid_credentials', status: 400 }, 'invalid_credentials'], [{ code: 'email_not_confirmed', status: 400 }, 'email_not_confirmed'],
    [{ code: 'user_already_exists', status: 422 }, 'user_exists'], [{ code: 'email_exists', status: 422 }, 'user_exists'], [{ code: 'weak_password', status: 422 }, 'weak_password'],
    [{ code: 'same_password', status: 422 }, 'same_password'], [{ code: 'over_email_send_rate_limit', status: 429 }, 'rate_limit'], [{ code: 'over_request_rate_limit', status: 429 }, 'rate_limit'],
    [{ status: 429, message: 'x' }, 'rate_limit'], [{ code: 'email_address_not_authorized', status: 400 }, 'email_not_authorized'], [{ code: 'otp_expired', status: 403 }, 'bad_code'],
    [{ status: 403, message: 'Token has expired or is invalid' }, 'bad_code'], [{ code: 'validation_failed', status: 400, message: 'Unable to validate email address: invalid format' }, 'bad_email'],
    [{ code: 'email_address_invalid', status: 400 }, 'bad_email'], [{ code: 'signup_disabled', status: 422 }, 'signup_disabled'], [{ name: 'AuthRetryableFetchError', status: 0, message: 'Failed to fetch' }, 'offline'],
    [{ message: 'Failed to fetch' }, 'offline'], [{ message: 'Load failed' }, 'offline'], [{ status: 503, message: 'x' }, 'server'], [{ status: 500, message: 'x' }, 'server'], [{ status: 418, message: 'x' }, 'unknown'], [null, 'unknown'],
  ];
  for (const [e, want] of cases) t(mapError(e) === want, `error ${JSON.stringify(e)} → ${want}`, mapError(e));
  const all = ['bad_name', 'bad_email', 'weak_password', 'same_password', 'bad_code', 'code_format', 'invalid_credentials', 'email_not_confirmed', 'user_exists', 'rate_limit', 'email_not_authorized', 'signup_disabled', 'offline', 'server', 'wrong_password', 'not_signed_in', 'unknown'];
  t(all.every(k => typeof authMessage(k) === 'string' && authMessage(k).length > 8 && !/undefined|\[object/.test(authMessage(k))), 'cada tipo de error tiene un texto en castellano');
  t(authMessage('algo-raro') === authMessage('unknown'), 'un error desconocido usa el texto general');
  t(/conexi/i.test(authMessage('offline')) && /contraseña/i.test(authMessage('invalid_credentials')), 'los textos dicen lo que pasó');
}

// ---------- invitado: sin sesión no se hace ningún pedido ni se escribe nada
{
  const { fake, storage, a } = mk();
  t(a.current() === null, 'sin sesión: current() es null');
  await a.start();
  t(fake.log.length === 0 && storage.writes.length === 0, 'un invitado no hace pedidos a Supabase ni escribe en el almacenamiento', { pedidos: fake.log.length, escrituras: storage.writes });
  t(await a.getAccessToken() === null, 'sin sesión no hay token');
}

// ---------- registro: validación local (sin red)
{
  const { fake, a } = mk();
  const bad = async (who, err, why) => { const r = await a.signUp(who); t(r.ok === false && r.error === err, why, r); };
  await bad({ ...ANA, name: '' }, 'bad_name', 'nombre vacío');
  await bad({ ...ANA, name: '   ' }, 'bad_name', 'nombre de solo espacios');
  await bad({ ...ANA, name: 'x'.repeat(81) }, 'bad_name', 'nombre de más de 80 letras');
  await bad({ ...ANA, email: 'ana' }, 'bad_email', 'correo sin arroba');
  await bad({ ...ANA, email: 'ana@x' }, 'bad_email', 'correo sin punto');
  await bad({ ...ANA, password: '1234567' }, 'weak_password', 'contraseña de 7 letras (mínimo 8)');
  await bad({ ...ANA, password: 'x'.repeat(73) }, 'weak_password', 'contraseña de más de 72 letras (bcrypt corta ahí)');
  t(fake.log.length === 0, 'ninguna de esas pruebas llegó a Supabase');
  const r = await a.signIn({ email: 'ana', password: P1 });
  t(r.ok === false && r.error === 'bad_email' && fake.log.length === 0, 'ingresar con un correo mal escrito: bad_email sin pedido');
  const r2 = await a.signIn({ email: ANA.email, password: '' });
  t(r2.ok === false && r2.error === 'invalid_credentials' && fake.log.length === 0, 'ingresar sin contraseña: no se manda');
  const r3 = await a.confirmSignUp({ email: ANA.email, code: '12ab56' });
  t(r3.ok === false && r3.error === 'code_format' && fake.log.length === 0, 'un código con letras ni se manda (v58.1: avisa que son 6 números)', r3);
  // v58.1: código vacío o que no tiene 6 números → «Escribí el código de 6 números» (antes decía «no es correcto o ya venció», que asusta y no ayuda)
  for (const [v, why] of [['', 'vacío'], ['   ', 'solo espacios'], ['- -', 'solo guiones'], [null, 'null'], [undefined, 'sin valor'], ['12345', 'de 5 números'], ['1234567', 'de 7 números'], ['12 34', 'incompleto con espacio']]) {
    const r = await a.confirmSignUp({ email: ANA.email, code: v });
    t(r.ok === false && r.error === 'code_format', `confirmar el registro con un código ${why}: code_format`, r);
    const q = await a.verifyRecoveryCode({ email: ANA.email, code: v });
    t(q.ok === false && q.error === 'code_format', `recuperar la contraseña con un código ${why}: code_format`, q);
  }
  t(fake.log.length === 0, 'ninguno de esos códigos llegó a Supabase', fake.log.length);
  t(/6 números/.test(authMessage('code_format')) && !/venci|no es correcto/.test(authMessage('code_format')), 'el texto dice «6 números» y no culpa al código', authMessage('code_format'));
  t(/venci/.test(authMessage('bad_code')), 'y «ya venció» queda para el código de 6 números que el servidor rechaza', authMessage('bad_code'));
}

// ---------- registro de punta a punta
{
  const env = mk();
  const { fake, storage, a } = env;
  const seen = [];
  const off = a.onChange(u => seen.push(u && u.email));
  const r = await a.signUp(ANA);
  t(r.ok === true && r.step === 'confirm', 'registro: pide confirmar el correo', r);
  t(a.current() === null, 'antes de confirmar no hay sesión');
  const req = fake.log.find(l => l.path === '/auth/v1/signup');
  const sent = JSON.parse(req.body);
  t(sent.email === ANA.email && sent.data && sent.data.name === 'Ana Pérez', 'el registro manda correo y nombre (en los datos del usuario)');
  t(req.headers.apikey === KEY && !/^bearer\s+sb_/i.test(req.headers.authorization || ''), 'va con la clave pública en apikey y sin usarla como sesión');
  t(fake.mails.length === 1 && /^\d{6}$/.test(fake.mails[0].code), 'se «mandó» un correo con un código de 6 números');
  const bad = await a.confirmSignUp({ email: ANA.email, code: fake.mails[0].code === '000000' ? '000001' : '000000' });
  t(bad.ok === false && bad.error === 'bad_code', 'código equivocado: bad_code', bad);
  t(a.current() === null, 'con el código equivocado sigue sin sesión');
  const spaced = fake.mails[0].code.slice(0, 3) + ' ' + fake.mails[0].code.slice(3);
  const ok = await a.confirmSignUp({ email: '  ANA@Example.com ', code: spaced });
  t(ok.ok === true, 'código correcto (con espacio y el correo en mayúsculas): entra', ok);
  const me = a.current();
  t(me && me.email === ANA.email && me.name === 'Ana Pérez' && /^[0-9a-f-]{36}$/.test(me.id), 'current() trae id, correo y nombre', me);
  t(JSON.stringify(seen) === JSON.stringify([ANA.email]), 'quien escucha se entera una sola vez del ingreso', seen);
  t(storage.keys().length === 1 && storage.keys()[0] === STORAGE_KEY, 'lo único que se guarda en el dispositivo es la sesión', storage.keys());
  t(!JSON.stringify(storage.dump()).includes(P1) && !JSON.stringify(fake.log.filter(l => l.path !== '/auth/v1/signup' && l.path !== '/auth/v1/token')).includes(P1), 'la contraseña no se guarda ni viaja en otros pedidos');
  const tok = await a.getAccessToken();
  t(typeof tok === 'string' && tok.split('.').length === 3, 'getAccessToken() da el token de la sesión');
  const again = await a.confirmSignUp({ email: ANA.email, code: fake.mails[0].code });
  t(again.ok === false && again.error === 'bad_code', 'un código ya usado no sirve de nuevo');
  off();
}

// ---------- registro con una cuenta que ya existe, reenvío y límites
{
  const env = mk();
  const { fake, a } = env;
  await register(env, ANA);
  await a.signOut();
  const dup = await a.signUp(ANA);
  t(dup.ok === false && dup.error === 'user_exists', 'registrarse con un correo que ya tiene cuenta: user_exists', dup);
  t(fake.mails.length === 1, 'no se mandó otro correo');
  const dup2 = await a.signUp({ ...ANA, name: 'Otro', password: 'otra-clave-999' });
  t(dup2.ok === false && dup2.error === 'user_exists', 'también con otra contraseña');
  // cuenta sin confirmar: se puede pedir otro código (tras la espera) y el anterior deja de servir
  await a.signUp(BETO);
  const first = fake.lastCode(BETO.email, 'signup');
  const rate = await a.resendCode(BETO.email);
  t(rate.ok === false && rate.error === 'rate_limit', 'reenviar enseguida: rate_limit (hay que esperar)', rate);
  fake.advance(61);
  const re = await a.resendCode(BETO.email);
  const second = fake.lastCode(BETO.email, 'signup');
  t(re.ok === true && fake.mails.filter(m => m.to === BETO.email).length === 2, 'pasada la espera se manda otro código', re);
  const old = first !== second ? await a.confirmSignUp({ email: BETO.email, code: first }) : { ok: false };
  t(old.ok === false, 'el código anterior ya no sirve');
  const fin = await a.confirmSignUp({ email: BETO.email, code: second });
  t(fin.ok === true && a.current().email === BETO.email, 'con el código nuevo entra');
}
{
  const env = mk({ allowedEmails: ['ana@example.com'] });
  const r = await env.a.signUp(BETO);
  t(r.ok === false && r.error === 'email_not_authorized', 'el servicio de correo de pruebas solo manda a cuentas autorizadas: email_not_authorized', r);
  const env2 = mk({ emailLimit: 1 });
  await env2.a.signUp(ANA);
  const r2 = await env2.a.signUp(BETO);
  t(r2.ok === false && r2.error === 'rate_limit', 'tope de correos por hora: rate_limit', r2);
  const env3 = mk({ minPassword: 30 });
  const r3 = await env3.a.signUp(ANA);
  t(r3.ok === false && r3.error === 'weak_password', 'si el servidor pide una contraseña más larga: weak_password', r3);
}

// ---------- ingreso
{
  const env = mk();
  const { fake, a } = env;
  await register(env, ANA);
  await a.signOut();
  t(a.current() === null, 'después de cerrar sesión no hay sesión');
  const wrong = await a.signIn({ email: ANA.email, password: 'incorrecta-123' });
  t(wrong.ok === false && wrong.error === 'invalid_credentials', 'contraseña equivocada: invalid_credentials', wrong);
  const noUser = await a.signIn({ email: 'nadie@example.com', password: P1 });
  t(noUser.ok === false && noUser.error === 'invalid_credentials', 'cuenta que no existe: el mismo error (no se filtra quién está registrado)', noUser);
  const ok = await a.signIn({ email: 'ANA@example.com ', password: P1 });
  t(ok.ok === true && a.current().email === ANA.email && a.current().name === 'Ana Pérez', 'ingresar con el correo en mayúsculas y espacios', ok);
  // sin confirmar
  await a.signOut();
  await a.signUp(BETO);
  const unc = await a.signIn({ email: BETO.email, password: P2 });
  t(unc.ok === false && unc.error === 'email_not_confirmed', 'cuenta sin confirmar: email_not_confirmed', unc);
  t(a.current() === null, 'sin confirmar no hay sesión');
}

// ---------- la sesión sobrevive a cerrar y abrir la app
{
  const env = mk({ tokenTtlSec: 3600 });
  await register(env, ANA);
  const { fake, storage } = env;
  const logAntes = fake.log.length;
  const app2 = device(fake, storage);
  const me = app2.a.current();   // sin esperar nada: la pantalla tiene que dibujarse ya con la cuenta
  t(me && me.email === ANA.email && me.name === 'Ana Pérez', 'al abrir la app, current() ya sabe quién es (sincrónico)', me);
  await app2.a.start();
  t(fake.log.length === logAntes, 'si el token sigue vigente, abrir la app no hace pedidos', fake.log.slice(logAntes).map(l => l.path));
  t(typeof (await app2.a.getAccessToken()) === 'string', 'sigue teniendo token');
}
// token por vencer + sin conexión: sigue adentro
{
  const env = mk({ tokenTtlSec: 60 });   // dentro del margen de refresco de la librería: siempre intenta renovar
  await register(env, ANA);
  const { fake, storage } = env;
  fake.offline = true;
  const app2 = device(fake, storage);
  await app2.a.start();
  t(app2.a.current() && app2.a.current().email === ANA.email, 'sin conexión y con el token vencido sigue con la sesión (no se pierde)', app2.a.current());
  t(storage.keys().includes(STORAGE_KEY), 'la sesión sigue guardada');
  const tok = await app2.a.getAccessToken();
  t(tok === null || typeof tok === 'string', 'pedir el token sin conexión no tira error');
  fake.offline = false;
  const app3 = device(fake, storage);
  await app3.a.start();
  await sleep(30);
  t(app3.a.current() && app3.a.current().email === ANA.email, 'al volver la conexión sigue con la sesión y se renueva');
  t(fake.log.some(l => l.path === '/auth/v1/token' && l.query.grant_type === 'refresh_token'), 'se renovó el token con el refresh token');
}
// sesión revocada en el servidor: se cierra sola (la librería espera a que el token de acceso venza de verdad: mientras sirve, lo conserva)
{
  const env = mk({ tokenTtlSec: 1 });
  await register(env, ANA);
  const { fake, storage } = env;
  await sleep(1300);       // el token de acceso (1 s) ya venció
  fake.refresh.clear();    // el servidor ya no reconoce esa sesión
  const app2 = device(fake, storage);
  const seen = [];
  app2.a.onChange(u => seen.push(u ? u.email : null));
  await app2.a.start();
  await sleep(30);
  t(app2.a.current() === null && !storage.keys().includes(STORAGE_KEY), 'si el servidor ya no reconoce la sesión, se cierra y se borra del dispositivo', { cur: app2.a.current(), keys: storage.keys() });
  t(seen[seen.length - 1] === null, 'la pantalla se entera del cierre', seen);
}
// un servidor que falla un rato (503) no cierra la sesión
{
  const env = mk({ tokenTtlSec: 60 });
  await register(env, ANA);
  const { fake, storage } = env;
  fake.serverErrors = 3;
  const app2 = device(fake, storage);
  await app2.a.start();
  t(app2.a.current() && app2.a.current().email === ANA.email, 'una falla pasajera del servidor (503) no cierra la sesión');
}

// ---------- recuperar la contraseña
{
  const env = mk();
  const { fake, a } = env;
  await register(env, ANA);
  await a.signOut();
  const none = await a.requestRecovery('nadie@example.com');
  t(none.ok === true && fake.mails.filter(m => m.type === 'recovery').length === 0, 'recuperar una cuenta que no existe: dice ok y no manda nada (no se filtra quién está registrado)', none);
  const bad = await a.requestRecovery('ana');
  t(bad.ok === false && bad.error === 'bad_email', 'recuperar con un correo mal escrito: bad_email');
  const req = await a.requestRecovery('ANA@example.com');
  t(req.ok === true && fake.mails.filter(m => m.type === 'recovery').length === 1, 'se manda el código de recuperación', req);
  const again = await a.requestRecovery(ANA.email);
  t(again.ok === false && again.error === 'rate_limit', 'pedirlo otra vez enseguida: rate_limit', again);
  const wrong = await a.verifyRecoveryCode({ email: ANA.email, code: '000000' === fake.lastCode(ANA.email, 'recovery') ? '111111' : '000000' });
  t(wrong.ok === false && wrong.error === 'bad_code', 'código de recuperación equivocado: bad_code');
  t(a.current() === null, 'sin el código correcto no hay sesión');
  const good = await a.verifyRecoveryCode({ email: ANA.email, code: fake.lastCode(ANA.email, 'recovery') });
  t(good.ok === true && a.current() && a.current().email === ANA.email, 'código correcto: queda adentro para elegir la contraseña nueva', good);
  const same = await a.setNewPassword(P1);
  t(same.ok === false && same.error === 'same_password', 'la misma contraseña de antes: same_password', same);
  const short = await a.setNewPassword('corta');
  t(short.ok === false && short.error === 'weak_password', 'contraseña corta: weak_password (se revisa antes de mandarla)', short);
  const ok = await a.setNewPassword('nueva-clave-789');
  t(ok.ok === true, 'contraseña nueva: ok', ok);
  await a.signOut();
  const old = await a.signIn({ email: ANA.email, password: P1 });
  const nu = await a.signIn({ email: ANA.email, password: 'nueva-clave-789' });
  t(old.ok === false && old.error === 'invalid_credentials' && nu.ok === true, 'la contraseña vieja ya no sirve y la nueva sí');
  const nosess = createAuth({ url: fake.o.url, key: KEY, storage: mkStorage(), fetch: fake.fetch });
  const r = await nosess.setNewPassword('otra-clave-000');
  t(r.ok === false && r.error === 'not_signed_in', 'cambiar la contraseña sin haber verificado el código: not_signed_in', r);
}

// ---------- cerrar sesión
{
  const env = mk();
  const { fake, storage, a } = env;
  await register(env, ANA);
  const seen = [];
  a.onChange(u => seen.push(u ? u.email : null));
  const r = await a.signOut();
  t(r.ok === true && a.current() === null && !storage.keys().includes(STORAGE_KEY), 'cerrar sesión: sin sesión y sin nada guardado');
  t(seen.includes(null), 'quien escucha se entera');
  t(fake.log.some(l => l.path === '/auth/v1/logout' && l.query.scope === 'local'), 'se avisa al servidor (solo este dispositivo)');
  const after = await a.getAccessToken();
  t(after === null, 'ya no hay token');
  // sin conexión se cierra igual
  const env2 = mk();
  await register(env2, ANA);
  env2.fake.offline = true;
  const r2 = await env2.a.signOut();
  t(r2.ok === true && env2.a.current() === null && !env2.storage.keys().includes(STORAGE_KEY), 'sin conexión también se cierra la sesión en este dispositivo');
  t(await env2.a.signOut().then(x => x.ok), 'cerrar sesión sin tener sesión no falla');
}

// ---------- eliminar la cuenta
{
  const env = mk();
  const { fake, storage, a } = env;
  await register(env, ANA);
  await register(env.fake === fake ? { ...device(fake), fake } : env, BETO);   // Beto en otro dispositivo
  const aid = a.current().id;
  fake.addFile(`${aid}/T1/F1`); fake.addFile(`${aid}/T2/F2`);
  const bid = [...fake.users.values()].find(u => u.email === BETO.email).id;
  fake.addFile(`${bid}/T1/F1`);
  const noPass = await a.deleteAccount({ password: '' });
  t(noPass.ok === false && noPass.error === 'wrong_password', 'sin contraseña: wrong_password y no se manda', noPass);
  const wrong = await a.deleteAccount({ password: 'incorrecta-123' });
  t(wrong.ok === false && wrong.error === 'wrong_password', 'contraseña equivocada: wrong_password', wrong);
  t(a.current() && fake.users.has(ANA.email) && fake.files.size === 3, 'con la contraseña equivocada no se borra nada y sigue la sesión');
  fake.offline = true;
  const off = await a.deleteAccount({ password: P1 });
  t(off.ok === false && off.error === 'offline' && fake.users.has(ANA.email), 'sin conexión: offline y no se borra nada', off);
  fake.offline = false;
  const ok = await a.deleteAccount({ password: P1 });
  t(ok.ok === true, 'contraseña correcta: se borra la cuenta', ok);
  t(!fake.users.has(ANA.email) && fake.users.has(BETO.email), 'se fue la cuenta de Ana y quedó la de Beto');
  t([...fake.files].every(f => f.startsWith(bid + '/')) && fake.files.size === 1, 'se fueron los archivos de Ana y quedó el de Beto');
  t(a.current() === null && !storage.keys().includes(STORAGE_KEY), 'este dispositivo quedó sin sesión');
  const login = await a.signIn({ email: ANA.email, password: P1 });
  t(login.ok === false && login.error === 'invalid_credentials', 'no se puede volver a entrar con la cuenta borrada');
  const call = fake.log.find(l => l.path === '/functions/v1/delete-account');
  t(call && /^Bearer eyJ|^Bearer [\w.-]+\.[\w.-]+\.[\w.-]+$/.test(call.headers.authorization), 'el pedido de borrado lleva el token de la sesión');
  const nosess = await a.deleteAccount({ password: P1 });
  t(nosess.ok === false && nosess.error === 'not_signed_in', 'sin sesión no se puede borrar: not_signed_in', nosess);
}

// ---------- dos cuentas que no se mezclan
{
  const env = mk();
  const { fake } = env;
  const d1 = device(fake), d2 = device(fake);
  await register({ ...d1, fake }, ANA);
  await register({ ...d2, fake }, BETO);
  t(d1.a.current().email === ANA.email && d2.a.current().email === BETO.email, 'cada dispositivo tiene su propia cuenta');
  t(d1.a.current().id !== d2.a.current().id, 'los ids son distintos');
  const t1 = await d1.a.getAccessToken(), t2 = await d2.a.getAccessToken();
  t(t1 !== t2, 'cada cuenta tiene su propio token');
  await d1.a.signOut();
  t(d2.a.current() && d2.a.current().email === BETO.email, 'cerrar la sesión de Ana no toca la de Beto');
  // Ana entra en el dispositivo de Beto después de que Beto sale: el dispositivo no guarda nada de Beto
  await d2.a.signOut();
  await d2.a.signIn({ email: ANA.email, password: P1 });
  t(d2.a.current().email === ANA.email, 'en el mismo dispositivo, ahora entra Ana');
  t(!JSON.stringify(d2.storage.dump()).includes(BETO.email) && !JSON.stringify(d2.storage.dump()).includes('Beto'), 'no queda nada de Beto en ese dispositivo');
  // Ana en dos dispositivos a la vez
  const d3 = device(fake);
  await d3.a.signIn({ email: ANA.email, password: P1 });
  t(d3.a.current().id === d2.a.current().id, 'Ana en dos dispositivos es la misma cuenta (mismo id)');
}

// ---------- higiene: claves, consola y destinos
{
  const env = mk();
  const { fake, storage, a } = env;
  await register(env, ANA);
  await a.signOut();
  await a.signIn({ email: ANA.email, password: P1 });
  await a.requestRecovery(ANA.email).catch(() => {});
  await a.signOut();
  const all = JSON.stringify(noise);
  t(!all.includes(P1) && !all.includes(KEY) && !all.includes(fake.mails[0].code), 'la consola no recibe contraseñas, claves ni códigos', noise.slice(0, 3));
  t(fake.log.every(l => l.path.startsWith('/auth/v1/')), 'solo se habla con /auth/v1');
  t(fake.log.every(l => l.headers.apikey === KEY), 'todos los pedidos llevan la clave pública en apikey');
  t(fake.log.every(l => !(l.headers.authorization || '').includes(KEY)), 'la clave pública nunca va como sesión (Authorization)');
  t(!/service_role|sb_secret/i.test(JSON.stringify(fake.log) + JSON.stringify(storage.dump())), 'no aparece ninguna clave de servicio');
  t(storage.writes.every(k => k === STORAGE_KEY), 'la única clave que se escribe en el dispositivo es la de la sesión', [...new Set(storage.writes)]);
}
done();
