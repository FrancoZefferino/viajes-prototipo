// v58.8 · Entrada de la app. Las ciudades ya no viajan dentro del paquete: primero se bajan las que usa el viaje guardado y recién después
// arranca la app (main.js), que necesita esos datos desde su primera línea. Si una ciudad no baja, la app arranca igual: main.js lo avisa (arranque).
// El import dinámico hace que el código de main.js no se ejecute hasta que terminó la carga.
import { S } from './lib/state.js';
import { setLoader, setManifest, browserLoader, prepareState, arranque } from './data/cargar.js';

/* global __CIUDADES__ */
const MANIFEST = typeof __CIUDADES__ !== 'undefined' ? __CIUDADES__ : {};
setLoader(browserLoader(MANIFEST)); setManifest(MANIFEST);
prepareState(S).catch(() => ({ failed: [], unknown: [] }))
  .then(r => { arranque.failed = r.failed || []; arranque.unknown = r.unknown || []; })
  .then(() => import('./main.js'));
