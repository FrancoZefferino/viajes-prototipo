// El Supabase de mentira (tests/support/fakesb.mjs) como servidor local, para las pruebas de pantalla.
// Uso: node tests/support/fakesb-server.mjs <puerto> [opciones en JSON]   → imprime «LISTO <puerto>» cuando atiende.
// La prueba del navegador desvía a este servidor todo lo que la app le pide al Supabase de verdad (nunca sale a internet).
// Rutas de control (solo de las pruebas): /__test/code?email=&type=  /__test/mails  /__test/state  /__test/set (POST, JSON)  /__test/file (POST)
import http from 'node:http';
import { createFakeSupabase } from './fakesb.mjs';

const port = Number(process.argv[2] || 0), opts = process.argv[3] ? JSON.parse(process.argv[3]) : {};
const fake = createFakeSupabase(opts);
const J = (res, code, o) => { res.writeHead(code, { 'content-type': 'application/json', 'x-fake-supabase': '1' }); res.end(JSON.stringify(o)); };
const readBody = req => new Promise(ok => { const c = []; req.on('data', d => c.push(d)); req.on('end', () => ok(Buffer.concat(c).toString('utf8'))); });

http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://x');
    if (u.pathname.startsWith('/__test/')) {
      const k = u.pathname.slice(8);
      if (k === 'code') return J(res, 200, { code: fake.lastCode(u.searchParams.get('email'), u.searchParams.get('type') || 'signup') || null });
      if (k === 'mails') return J(res, 200, fake.mails);
      if (k === 'state') return J(res, 200, { users: [...fake.users.values()].map(x => ({ email: x.email, confirmed: x.confirmed, name: x.meta.name, id: x.id })), files: [...fake.files], deleted: fake.deleted || 0, mails: fake.mails.length,
        log: fake.log.map(l => ({ method: l.method, path: l.path, grant: l.query.grant_type || null, scope: l.query.scope || null })), offline: fake.offline });
      if (k === 'set') {
        const b = JSON.parse((await readBody(req)) || '{}');
        if ('offline' in b) fake.offline = !!b.offline;
        if ('serverErrors' in b) fake.serverErrors = b.serverErrors;
        if ('advance' in b) fake.advance(b.advance);
        if (b.revokeAll) { fake.refresh.clear(); fake.access.clear(); }       // el servidor «olvida» todas las sesiones
        for (const o of ['confirmEmail', 'minPassword', 'resendEverySec', 'tokenTtlSec', 'codeTtlSec', 'allowedEmails', 'emailLimit']) if (o in b) fake.o[o] = b[o] === 'Infinity' ? Infinity : b[o];
        return J(res, 200, { ok: true });
      }
      if (k === 'file') { const b = JSON.parse((await readBody(req)) || '{}'); fake.addFile(b.path); return J(res, 200, { ok: true }); }
      return J(res, 404, { error: 'no existe' });
    }
    const body = await readBody(req);
    const r = await fake.handle({ method: req.method, url: 'https://x.test' + req.url, headers: req.headers, body });
    res.writeHead(r.status, { ...r.headers, 'x-fake-supabase': '1' });
    res.end(r.body);
  } catch (e) { J(res, 500, { error: String(e && e.message || e) }); }
}).listen(port, '127.0.0.1', function () { console.log('LISTO ' + this.address().port); });
