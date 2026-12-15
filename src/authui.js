// Pantallas de la cuenta de Belanco: ingresar o crear la cuenta (con un código de 6 números que llega por correo),
// recuperar la contraseña, ver la cuenta en Perfil, cerrar sesión y eliminar la cuenta.
// La misma pantalla de ingreso la abren el icono de perfil de arriba (la «F») y la fila «Mi cuenta» de Ajustes.
// Acá no se guarda ninguna contraseña: se lee del campo en el momento de enviarla y se la pasa al servicio de cuentas.
import { ic } from './lib/icons.js';
import { esc } from './lib/utils.js';
import { auth as defaultAuth, authMessage, cleanEmail } from './lib/auth.js';
import { limit } from './lib/net.js';

// La inicial del nombre (o del correo) para el círculo del perfil
export const initialOf = me => {
  const s = Array.from(String((me && (me.name || me.email)) || '?').trim())[0] || '?';
  return s.toLocaleUpperCase('es');
};
const firstName = me => String((me && me.name) || '').trim().split(/\s+/)[0] || '';
const val = id => { const el = document.getElementById(id); return el ? el.value : ''; };

// Qué campo se marca cuando hay un error
const FIELD_OF = { bad_name: 'au-name', bad_email: 'au-email', user_exists: 'au-email', email_not_authorized: 'au-email', weak_password: 'au-pass', same_password: 'au-pass', invalid_credentials: 'au-pass', bad_code: 'au-code', code_format: 'au-code', wrong_password: 'au-delpass' };

export function createAuthUI({ auth = defaultAuth, openModal, closeModal, toast, openDialog }) {
  let V = null;          // la pantalla de ingreso abierta: { mode: 'in'|'up'|'forgot', step: 'form'|'code'|'newpass', email, name, kind, back, info, reason, resume, busy, cool }
  let coolTimer = null;

  /* ---------------- piezas ---------------- */
  const head = (title, sub) => `<div class="menuhead"><img src="logo-192.png" alt=""><div><h2>${title}</h2>${sub ? `<p class="small" style="margin:2px 0 0">${sub}</p>` : ''}</div></div>`;
  const emailField = v => `<label class="field">Correo electrónico<input id="au-email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="254" value="${esc(v)}" placeholder="nombre@correo.com"></label>`;
  const passField = (id, label, auto, hint) => `<label class="field">${label}<span class="pwwrap"><input id="${id}" type="password" autocomplete="${auto}" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="72"><button type="button" class="eye" onclick="App.authEye('${id}')" aria-label="Mostrar la contraseña" aria-pressed="false">${ic('eye', 20)}</button></span>${hint ? `<small>${hint}</small>` : ''}</label>`;
  const msgBox = (info) => `${info ? `<p class="auinfo" id="au-info">${info}</p>` : ''}<p class="auerr" id="au-err" role="alert" hidden></p>`;
  const tabs = mode => `<div class="authtabs" role="tablist"><button type="button" role="tab" class="${mode === 'in' ? 'on' : ''}" aria-selected="${mode === 'in'}" onclick="App.authMode('in')">Ingresar</button><button type="button" role="tab" class="${mode === 'up' ? 'on' : ''}" aria-selected="${mode === 'up'}" onclick="App.authMode('up')">Crear cuenta</button></div>`;
  const go = (label) => `<button class="btn block" id="au-go" type="submit" data-label="${esc(label)}">${label}</button>`;
  const later = `<button type="button" class="btn block line" onclick="App.close()">Seguir sin cuenta</button>`;
  const reasonBox = () => (V.reason ? `<p class="auinfo">${esc(V.reason)}</p>` : '');

  function view() {
    const v = V, form = (inner) => `<form id="au-form" onsubmit="return App.authSubmit(event)" novalidate>${inner}</form>`;
    if (v.step === 'code') {
      const rec = v.kind === 'recovery';
      return `${head('Revisá tu correo', rec ? `Si hay una cuenta con <b>${esc(v.email)}</b>, te mandamos un código de 6 números.` : `Te mandamos un código de 6 números a <b>${esc(v.email)}</b>.`)}
      ${form(`${msgBox(v.info)}<label class="field">Código<input id="au-code" class="codeinput" type="text" inputmode="numeric" pattern="[0-9 -]*" autocomplete="one-time-code" maxlength="9" placeholder="000000" aria-label="Código de 6 números"></label>
        ${go(rec ? 'Continuar' : 'Confirmar mi correo')}`)}
      <div class="stack" style="margin-top:10px"><button type="button" class="btn block line" id="au-resend" onclick="App.authResend()">Reenviar código</button>
        <button type="button" class="link" onclick="App.authBack()">Usar otro correo</button></div>
      <p class="small aulegal">Si no lo ves, mirá en la carpeta de correo no deseado.</p>`;
    }
    if (v.step === 'newpass') {
      return `${head('Elegí tu contraseña nueva', 'Tiene que tener al menos 8 caracteres.')}
      ${form(`${msgBox(v.info)}${passField('au-pass', 'Contraseña nueva', 'new-password')}${go('Guardar contraseña')}`)}`;
    }
    if (v.mode === 'forgot') {
      return `${head('Recuperá tu contraseña', 'Escribí tu correo y te mandamos un código para elegir una contraseña nueva.')}
      ${form(`${msgBox(v.info)}${emailField(v.email)}${go('Enviar código')}`)}
      <div class="stack" style="margin-top:10px"><button type="button" class="btn block line" onclick="App.authMode('in')">Volver</button></div>`;
    }
    if (v.mode === 'up') {
      return `${head('Creá tu cuenta', 'Con tu nombre, tu correo y una contraseña. Te mandamos un código para confirmar el correo.')}
      ${reasonBox()}${tabs('up')}
      ${form(`${msgBox('')}<label class="field">Nombre<input id="au-name" type="text" autocomplete="name" autocapitalize="words" maxlength="80" value="${esc(v.name)}" placeholder="Cómo te llamás"></label>
        ${emailField(v.email)}${passField('au-pass', 'Contraseña', 'new-password', 'Al menos 8 caracteres.')}${go('Crear cuenta')}`)}
      <p class="small aulegal">Al crear la cuenta aceptás los <a href="legal/terminos.html" target="_blank" rel="noopener">Términos de uso</a> y la <a href="legal/privacidad.html" target="_blank" rel="noopener">Política de privacidad</a>.</p>
      <div class="stack" style="margin-top:6px">${later}</div>`;
    }
    return `${head('Ingresá a Belanco', 'Con tu correo y tu contraseña.')}
      ${reasonBox()}${tabs('in')}
      ${form(`${msgBox('')}${emailField(v.email)}${passField('au-pass', 'Contraseña', 'current-password')}${go('Ingresar')}`)}
      <p class="aulinks"><button type="button" class="link" onclick="App.authForgot()">Olvidé mi contraseña</button></p>
      <div class="stack">${later}</div>`;
  }

  function show() {
    stopCool();
    openModal(view(), 'pop authsheet');
    if (V.step === 'code' && V.cool) { paintCool(); coolTimer = setInterval(paintCool, 1000); }
    const first = V.step === 'code' ? 'au-code' : V.step === 'newpass' ? 'au-pass' : V.mode === 'up' ? (V.name ? 'au-email' : 'au-name') : V.email ? 'au-pass' : 'au-email';
    setTimeout(() => { const el = document.getElementById(first); if (el && V) el.focus(); }, 60);
  }

  /* ---------------- avisos y estado ocupado ---------------- */
  function fail(code, extra = '') {
    const el = document.getElementById('au-err');
    if (el) { el.innerHTML = esc(authMessage(code)) + extra; el.hidden = false; }
    const f = document.getElementById(FIELD_OF[code]);
    if (f) { f.classList.add('err'); f.focus(); }
  }
  function clearMsg() {
    const el = document.getElementById('au-err'); if (el) { el.hidden = true; el.textContent = ''; }
    document.querySelectorAll('.authsheet input.err').forEach(i => i.classList.remove('err'));
  }
  function setBusy(on) {
    const b = document.getElementById('au-go'); if (!b) return;
    b.disabled = on; b.setAttribute('aria-busy', on ? 'true' : 'false');
    b.textContent = on ? 'Un momento…' : b.dataset.label || b.textContent;
  }
  async function run(fn) {
    if (!V || V.busy) return;
    V.busy = true; setBusy(true); clearMsg();
    try { await fn(); } catch (e) { fail('unknown'); } finally { if (V) V.busy = false; setBusy(false); }
  }
  const readFields = () => {
    if (document.getElementById('au-email')) V.email = cleanEmail(val('au-email'));
    if (document.getElementById('au-name')) V.name = val('au-name');
  };

  /* ---------------- espera para pedir otro código ---------------- */
  const coolLeft = () => (V && V.cool ? Math.max(0, Math.ceil((V.cool - Date.now()) / 1000)) : 0);
  function paintCool() {
    const b = document.getElementById('au-resend');
    if (!b) { stopCool(); return; }
    const n = coolLeft();
    b.disabled = n > 0;
    b.textContent = n > 0 ? `Reenviar código (${n} s)` : 'Reenviar código';
    if (!n) stopCool();
  }
  function stopCool() { if (coolTimer) { clearInterval(coolTimer); coolTimer = null; } }
  const startCool = () => { if (V) V.cool = Date.now() + limit('authCoolMs'); };   // 60 s de fábrica (Supabase pide esperar entre un código y otro)

  /* ---------------- acciones ---------------- */
  function finish(kind) {
    const me = auth.current(), resume = V && V.resume;
    stopCool(); V = null; closeModal(true);
    const nm = firstName(me);
    toast(kind === 'up' ? `¡Listo${nm ? ', ' + nm : ''}! Tu cuenta está creada.` : kind === 'recovery' ? 'Cambiaste tu contraseña. Ya ingresaste.' : `Ingresaste${nm ? ' como ' + me.name : ''}.`);
    if (typeof resume === 'function') setTimeout(() => { try { resume(me); } catch (e) { /* lo que seguía no se pudo hacer: la cuenta ya quedó */ } }, 80);
  }
  const toCode = (kind, info) => { V.kind = kind; V.step = 'code'; V.info = info || ''; startCool(); show(); };

  async function doSignIn() {
    const r = await auth.signIn({ email: V.email, password: val('au-pass') });
    if (r.ok) { finish('in'); return; }
    if (r.error === 'email_not_confirmed') {
      const s = await auth.resendCode(V.email);
      if (s.ok) { V.back = 'in'; toCode('signup', 'Tu correo todavía no está confirmado. Te mandamos un código nuevo.'); return; }
      if (s.error === 'rate_limit') { V.back = 'in'; toCode('signup', 'Tu correo todavía no está confirmado. Ya te mandamos un código hace un momento: escribilo acá.'); return; }
      fail(s.error); return;
    }
    fail(r.error, r.error === 'invalid_credentials' ? ' <button type="button" class="link sm" onclick="App.authForgot()">¿Olvidaste tu contraseña?</button>' : '');
  }
  async function doSignUp() {
    const r = await auth.signUp({ name: V.name, email: V.email, password: val('au-pass') });
    if (!r.ok) { fail(r.error, r.error === 'user_exists' ? ' <button type="button" class="link sm" onclick="App.authMode(\'in\')">Ingresar</button>' : ''); return; }
    if (r.step === 'signed_in') { finish('up'); return; }
    V.back = 'up'; toCode('signup', '');
  }
  async function doCode() {
    const code = val('au-code');
    if (V.kind === 'signup') {
      const r = await auth.confirmSignUp({ email: V.email, code });
      if (r.ok) finish(V.back === 'in' ? 'in' : 'up'); else fail(r.error);
    } else {
      const r = await auth.verifyRecoveryCode({ email: V.email, code });
      if (r.ok) { stopCool(); V.step = 'newpass'; V.info = ''; show(); } else fail(r.error);
    }
  }
  async function doForgot() {
    const r = await auth.requestRecovery(V.email);
    if (!r.ok) { fail(r.error); return; }
    V.back = 'forgot'; toCode('recovery', '');
  }
  async function doNewPass() {
    const r = await auth.setNewPassword(val('au-pass'));
    if (r.ok) finish('recovery'); else fail(r.error);
  }

  const handlers = {
    // Abre la pantalla de ingreso. reason: por qué se pide (texto corto); resume: lo que sigue una vez adentro
    authOpen({ mode = 'in', reason = '', resume = null } = {}) {
      if (auth.current()) return false;
      V = { mode, step: 'form', email: '', name: '', kind: null, back: mode, info: '', reason, resume, busy: false, cool: 0 };
      show();
      return true;
    },
    authMode(m) { if (!V || V.busy) return; readFields(); V.mode = m; V.step = 'form'; V.info = ''; V.kind = null; show(); },
    authForgot() { if (!V || V.busy) return; readFields(); V.mode = 'forgot'; V.step = 'form'; V.info = ''; show(); },
    authBack() { if (!V || V.busy) return; V.mode = V.back || 'in'; V.step = 'form'; V.info = ''; V.kind = null; V.cool = 0; show(); },
    authEye(id) {
      const el = document.getElementById(id); if (!el) return;
      const on = el.type === 'password', b = el.parentElement.querySelector('.eye');
      el.type = on ? 'text' : 'password';
      if (b) { b.innerHTML = ic(on ? 'eye-off' : 'eye', 20); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', on ? 'Ocultar la contraseña' : 'Mostrar la contraseña'); }
    },
    authSubmit(ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      if (!V || V.busy) return false;
      readFields();
      const { mode, step } = V;
      if (step === 'code') run(doCode);
      else if (step === 'newpass') run(doNewPass);
      else if (mode === 'forgot') run(doForgot);
      else if (mode === 'up') run(doSignUp);
      else run(doSignIn);
      return false;
    },
    authResend() {
      if (!V || V.busy || coolLeft() > 0 || V.step !== 'code') return;
      run(async () => {
        const r = V.kind === 'recovery' ? await auth.requestRecovery(V.email) : await auth.resendCode(V.email);
        if (!r.ok) { fail(r.error); return; }
        startCool(); stopCool(); coolTimer = setInterval(paintCool, 1000); paintCool();
        const box = document.getElementById('au-info');
        const t = 'Te mandamos otro código.';
        if (box) box.textContent = t; else document.getElementById('au-form').insertAdjacentHTML('afterbegin', `<p class="auinfo" id="au-info">${t}</p>`);
      });
    },
    // Icono de perfil de arriba: sin cuenta abre el ingreso; con cuenta lleva a Perfil (el que lo llama decide)
    authAsk() {
      const me = auth.current();
      if (me) return me;
      handlers.authOpen();
      return null;
    },

    /* ---- cuenta abierta ---- */
    acctInfo() {
      const me = auth.current();
      if (!me) { handlers.authOpen(); return; }
      openModal(`<h2>${ic('user-round', 20)} Cuenta</h2>${accountCard(me)}<div class="stack" style="margin-top:12px"><button class="btn block line" onclick="App.close()">Cerrar</button></div>`, 'pop authsheet');
    },
    signOutAsk() {
      openDialog({ icon: ic('log-out', 26), title: '¿Cerrar sesión?', text: 'Tus viajes siguen guardados en este dispositivo. Para volver a entrar vas a necesitar tu correo y tu contraseña.', yes: 'Cerrar sesión', no: 'Cancelar',
        onYes: async () => { await auth.signOut(); closeModal(true); toast('Cerraste la sesión.'); } });
    },
    delOpen() {
      const me = auth.current(); if (!me) return;
      V = null;
      openModal(`<h2>${ic('trash-2', 20)} Eliminar cuenta</h2>
        <p class="small" style="margin-top:0">Vas a borrar <b>para siempre</b> tu cuenta de Belanco (${esc(me.email)}): tu nombre, tu correo y todo lo que tengas guardado en ella. No se puede deshacer.</p>
        <p class="small">Tus viajes que están guardados en este dispositivo no se borran.</p>
        <form id="au-delform" onsubmit="return App.delSubmit(event)" novalidate>
          ${passField('au-delpass', 'Para confirmar, escribí tu contraseña', 'current-password')}
          <p class="auerr" id="au-err" role="alert" hidden></p>
          <div class="stack"><button class="btn block dng" id="au-go" type="submit" data-label="Eliminar mi cuenta">Eliminar mi cuenta</button><button type="button" class="btn block line" onclick="App.close()">Cancelar</button></div>
        </form>`, 'pop authsheet');
      setTimeout(() => { const el = document.getElementById('au-delpass'); if (el) el.focus(); }, 60);
    },
    delSubmit(ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      if (DEL.busy) return false;
      DEL.busy = true; setBusy(true); clearMsg();
      auth.deleteAccount({ password: val('au-delpass') }).then(r => {
        if (r.ok) { closeModal(true); toast('Tu cuenta se eliminó.', 4200); } else fail(r.error);
      }).catch(() => fail('unknown')).finally(() => { DEL.busy = false; setBusy(false); });
      return false;
    },
  };
  const DEL = { busy: false };

  // La tarjeta de la cuenta (arriba de Perfil y dentro de «Cuenta»)
  function accountCard(me) {
    return `<div class="card acctcard" data-acct>
      <div class="acctop"><span class="avatar" aria-hidden="true">${esc(initialOf(me))}</span><div class="acctx"><b>${esc(me.name)}</b><small>${esc(me.email)}</small></div></div>
      <p class="small acctnote">Por ahora tus viajes se guardan solo en este dispositivo. Más adelante se van a guardar también en tu cuenta.</p>
      <div class="acctbtns"><button class="btn sm line" onclick="App.signOutAsk()">${ic('log-out', 15)} Cerrar sesión</button><button class="link danger" onclick="App.delOpen()">Eliminar cuenta</button></div></div>`;
  }

  return { handlers, accountCard, isOpen: () => !!V };
}

