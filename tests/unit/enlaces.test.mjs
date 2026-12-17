// v58.17 · A6 · Los enlaces que hacen cosas piden confirmación antes de hacerlas.
// «?nosw» borra todo lo guardado de la app para usar sin conexión (initOffline): ya no corre solo, ni siquiera con un enlace ajeno. Se pregunta primero (confirmar() devuelve una
// promesa: true solo si la persona acepta); si no acepta, falla o no hay quien pregunte, no se toca nada y la dirección queda sin el parámetro.
// (La parte de la pantalla —el cuadro, Esc, tocar afuera, «?revisar»— la prueba tests/browser/t57.py en un navegador de verdad.)
import { t, done } from './fakeenv.mjs';
import { initOffline } from '../../src/lib/offline.js';

const espera = (ms = 25) => new Promise(ok => setTimeout(ok, ms));
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const diferida = () => { let ok; const p = new Promise(r => { ok = r; }); return { p, ok }; };

// Un navegador de mentira: la dirección, el service worker, los cachés y el historial, anotando todo lo que se les hace
function entorno({ url = 'https://belanco.test/?nosw&zz=1#h', soportado = true } = {}) {
  const u = new URL(url), log = { registros: 0, desregistrados: [], borrados: [], replace: [], replaceState: [] };
  const regs = [
    { scope: 'https://belanco.test/', unregister: async () => { log.desregistrados.push('esta app'); return true; } },
    { scope: 'https://belanco.test/otra/', unregister: async () => { log.desregistrados.push('otra app'); return true; } },
  ];
  const claves = ['et:/:map-v1', 'et:/:shell-58.16', 'et:/otra/:map-v1', 'otro-sitio', 'et-ajeno'];
  globalThis.location = { protocol: u.protocol, hostname: u.hostname, search: u.search, hash: u.hash, pathname: u.pathname, href: u.href, replace: x => { log.replace.push(x); } };
  globalThis.history = { state: null, replaceState: (_s, _t, x) => { log.replaceState.push(x); } };
  globalThis.document.baseURI = 'https://belanco.test/'; globalThis.document.readyState = 'complete';
  globalThis.caches = { keys: async () => claves.slice(), delete: async k => { log.borrados.push(k); return true; } };
  Object.defineProperty(globalThis, 'navigator', { configurable: true, writable: true, value: soportado
    ? { serviceWorker: { register: async () => { log.registros++; return {}; }, getRegistrations: async () => regs } } : {} });
  return log;
}
const NADA = log => log.registros === 0 && !log.desregistrados.length && !log.borrados.length && !log.replace.length && !log.replaceState.length;

{
  // la persona dice que sí: se restablece (solo lo de esta app) y se recarga sin el parámetro
  const log = entorno();
  initOffline({ confirmar: async () => true }); await espera();
  t(igual(log.desregistrados, ['esta app']), 'A6 · ?nosw confirmado: se quita el registro de esta app y de ninguna otra', log.desregistrados);
  t(igual(log.borrados, ['et:/:map-v1', 'et:/:shell-58.16']), 'A6 · ?nosw confirmado: se borran solo los cachés de esta app (no los de otra ruta ni de otros sitios)', log.borrados);
  t(igual(log.replace, ['/?zz=1#h']), 'A6 · ?nosw confirmado: se recarga sin «nosw» y se conservan los otros parámetros y el «#»', log.replace);
  t(log.registros === 0 && !log.replaceState.length, 'A6 · ?nosw confirmado: en esta carga no se registra nada (se registra al recargar)', log);
}
{
  // la persona dice que no (o cierra el cuadro): no se toca nada, la dirección queda limpia y la app se registra como en cualquier carga
  const log = entorno();
  initOffline({ confirmar: async () => false }); await espera();
  t(!log.desregistrados.length && !log.borrados.length && !log.replace.length, 'A6 · ?nosw cancelado: no se quita ningún registro, no se borra ningún caché y no se recarga', log);
  t(igual(log.replaceState, ['/?zz=1#h']), 'A6 · ?nosw cancelado: la dirección queda sin «nosw» (no pregunta de nuevo al recargar)', log.replaceState);
  t(log.registros === 1, 'A6 · ?nosw cancelado: la app se registra igual que en una carga normal', log.registros);
}
{
  // mientras la persona no contesta, no pasa nada de nada
  const d = diferida(), log = entorno();
  initOffline({ confirmar: () => d.p }); await espera();
  t(NADA(log), 'A6 · ?nosw sin contestar todavía: no se hizo nada (ni borrar, ni recargar, ni limpiar la dirección, ni registrar)', log);
  d.ok(true); await espera();
  t(igual(log.desregistrados, ['esta app']) && log.borrados.length === 2 && igual(log.replace, ['/?zz=1#h']), 'A6 · …y recién al aceptar se restablece', log);
}
{
  // sin nadie que pregunte, o si preguntar falla, o si la respuesta no es un «sí» claro: se trata como que no
  for (const [nombre, opts] of [
    ['sin «confirmar» (nadie pregunta)', undefined], ['con las opciones vacías', {}], ['«confirmar» que falla', { confirmar: async () => { throw new Error('x'); } }],
    ['«confirmar» que se rompe al llamarlo', { confirmar: () => { throw new Error('x'); } }], ['una respuesta que no es true (1)', { confirmar: async () => 1 }],
    ['una respuesta que no es true («si»)', { confirmar: async () => 'si' }], ['una respuesta vacía', { confirmar: async () => undefined }],
  ]) {
    const log = entorno();
    initOffline(opts); await espera();
    t(!log.desregistrados.length && !log.borrados.length && !log.replace.length && igual(log.replaceState, ['/?zz=1#h']) && log.registros === 1, `A6 · ?nosw ${nombre}: no se borra nada y la dirección queda limpia`, log);
  }
}
{
  // otras direcciones: sin «nosw» no se pregunta nada; «?nosw=1» y «?x&nosw» sí cuentan; «?nosw2» y «?xnosw» no
  let preguntas = 0; const confirmar = async () => { preguntas++; return false; };
  for (const [url, pregunta] of [['https://belanco.test/', false], ['https://belanco.test/?ir=ayuda', false], ['https://belanco.test/?nosw2=1', false], ['https://belanco.test/?xnosw', false],
    ['https://belanco.test/?nosw=1', true], ['https://belanco.test/?x=1&nosw', true], ['https://belanco.test/?nosw', true]]) {
    preguntas = 0; const log = entorno({ url });
    initOffline({ confirmar }); await espera();
    t((preguntas === 1) === pregunta, `A6 · ${url.replace('https://belanco.test', '')}: ${pregunta ? 'pregunta antes de hacer algo' : 'no pregunta (no es el enlace de restablecer)'}`, preguntas);
    if (!pregunta) t(log.registros === 1 && !log.borrados.length && !log.replaceState.length, `A6 · ${url.replace('https://belanco.test', '')}: carga normal (se registra y no se toca la dirección)`, log);
  }
  const log = entorno({ url: 'https://belanco.test/?x=1&nosw' });
  initOffline({ confirmar }); await espera();
  t(igual(log.replaceState, ['/?x=1']), 'A6 · «?x=1&nosw» cancelado: queda «?x=1»', log.replaceState);
}
{
  // un navegador sin service worker: no se pregunta nada y no se toca nada
  let preguntas = 0; const log = entorno({ soportado: false });
  initOffline({ confirmar: async () => { preguntas++; return true; } }); await espera();
  t(preguntas === 0 && NADA(log), 'A6 · sin soporte de service worker: no pregunta ni toca nada', [preguntas, log]);
}
done();
