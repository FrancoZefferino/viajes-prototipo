// Almacenamiento falso para probar el código de la app en Node (sin navegador).
// Se puede hacer fallar a propósito: failWrites({ after: N }) o failKeys(/regex/)
const mem = new Map();
let writes = 0, failAfter = Infinity, failRe = null, failAt = -1;
globalThis.localStorage = {
  getItem: k => (mem.has(k) ? mem.get(k) : null),
  setItem(k, v) {
    writes++;
    if (writes > failAfter || writes === failAt || (failRe && failRe.test(k))) { const e = new Error('QuotaExceededError'); e.name = 'QuotaExceededError'; throw e; }
    mem.set(k, String(v));
  },
  removeItem: k => { mem.delete(k); },
  clear: () => mem.clear(),
  key: i => [...mem.keys()][i] ?? null,
  get length() { return mem.size; },
};
globalThis.window = globalThis.window || globalThis;
globalThis.document = globalThis.document || { readyState: 'complete', addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };
export const store = {
  dump: () => Object.fromEntries(mem), clear: () => { mem.clear(); writes = 0; failAfter = Infinity; failRe = null; failAt = -1; },
  restore: d => { mem.clear(); for (const [k, v] of Object.entries(d)) mem.set(k, v); writes = 0; failAfter = Infinity; failRe = null; failAt = -1; },
  failAtWrite: n => { writes = 0; failAt = n; },
  failAfterWrites: n => { writes = 0; failAfter = n; }, failKeys: re => { failRe = re; }, ok: () => { failAfter = Infinity; failRe = null; failAt = -1; },
  keys: () => [...mem.keys()],
};
let pass = 0, fail = 0;
export const t = (cond, msg, extra) => { if (cond) { pass++; console.log('OK   ' + msg); } else { fail++; console.log('FALLA ' + msg + (extra !== undefined ? '  >>> ' + JSON.stringify(extra) : '')); } };
export const done = () => { console.log(`\nOK=${pass} FALLA=${fail}`); process.exit(fail ? 1 : 0); };
