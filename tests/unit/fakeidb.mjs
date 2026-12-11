// IndexedDB de mentira para probar en Node lo que routing.js guarda en el teléfono (las rutas calculadas).
// Todo queda en memoria. Se le puede pedir que falle: ctl.commitsToFail = N hace que las próximas N escrituras se aborten
// (como pasa en el teléfono cuando no hay lugar o el sistema corta la operación).
// Hay que instalarlo ANTES de importar routing.js (que lee lo guardado apenas se carga).
export function installFakeIdb() {
  const data = new Map();            // almacén → Map(clave → valor)
  const ctl = {
    commitsToFail: 0,                // cuántas escrituras seguidas se abortan
    commits: 0, aborted: 0,          // escrituras que se intentaron / se abortaron
    failOpen: false,                 // que ni se pueda abrir
    rows: name => data.get(name) || new Map(),
    seed(name, key, value) { if (!data.has(name)) data.set(name, new Map()); data.get(name).set(key, clone(value)); },
    reset() { data.clear(); ctl.commitsToFail = 0; ctl.commits = 0; ctl.aborted = 0; ctl.failOpen = false; },
  };
  const later = fn => setTimeout(fn, 0);
  const clone = v => { try { return structuredClone(v); } catch (e) { return v; } };   // como el navegador: se guarda una copia (los Blob también se copian)

  function transaction(storeName, mode) {
    const tx = { oncomplete: null, onerror: null, onabort: null, open: 0, ops: [], finished: false, error: null };
    const settle = () => later(() => {
      if (tx.finished || tx.open > 0) return;
      tx.finished = true;
      if (tx.ops.length && mode === 'readwrite') {
        ctl.commits++;
        if (ctl.commitsToFail > 0) { ctl.commitsToFail--; ctl.aborted++; tx.error = new Error('QuotaExceededError'); if (tx.onerror) tx.onerror({ target: tx }); if (tx.onabort) tx.onabort({ target: tx }); return; }
      }
      for (const op of tx.ops) op();
      if (tx.oncomplete) tx.oncomplete({ target: tx });
    });
    const request = run => {
      const rq = { result: undefined, error: null, onsuccess: null, onerror: null };
      tx.open++;
      later(() => {
        try { rq.result = run(); if (rq.onsuccess) rq.onsuccess({ target: rq }); }
        catch (e) { rq.error = e; if (rq.onerror) rq.onerror({ target: rq }); }
        tx.open--; settle();
      });
      return rq;
    };
    const rows = () => { if (!data.has(storeName)) data.set(storeName, new Map()); return data.get(storeName); };
    tx.objectStore = () => ({
      getAllKeys: () => request(() => [...rows().keys()]),
      getAll: () => request(() => [...rows().values()].map(clone)),
      get: k => request(() => clone(rows().get(k))),
      put: (v, k) => request(() => { const c = clone(v); tx.ops.push(() => rows().set(k, c)); }),
      delete: k => request(() => { tx.ops.push(() => rows().delete(k)); }),
      clear: () => request(() => { tx.ops.push(() => rows().clear()); }),
    });
    settle();   // una transacción sin pedidos termina sola, como la de verdad
    return tx;
  }

  const opened = new Set();
  globalThis.indexedDB = {
    open(name) {
      const rq = { result: null, error: null, onsuccess: null, onerror: null, onblocked: null, onupgradeneeded: null };
      later(() => {
        if (ctl.failOpen) { if (rq.onerror) rq.onerror({ target: rq }); return; }
        const db = { onversionchange: null, close() { /* nada */ }, transaction, createObjectStore(n) { if (!data.has(n)) data.set(n, new Map()); } };
        rq.result = db;
        if (!opened.has(name)) { opened.add(name); if (rq.onupgradeneeded) rq.onupgradeneeded({ target: rq }); }
        if (rq.onsuccess) rq.onsuccess({ target: rq });
      });
      return rq;
    },
  };
  return ctl;
}
