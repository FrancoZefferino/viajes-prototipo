// v58.8 · Entrada de la app. Las ciudades ya no viajan dentro del paquete: primero se bajan las que usa el viaje guardado y recién después
// arranca la app (main.js), que necesita esos datos desde su primera línea. Si una ciudad no baja, la app arranca igual (main.js avisa).
// El import dinámico hace que el código de main.js no se ejecute hasta que terminó la carga.
import { S } from './lib/state.js';
import { setLoader, browserLoader, ensureCities, stateCities } from './data/cargar.js';

/* global __CIUDADES__ */
setLoader(browserLoader(typeof __CIUDADES__ !== 'undefined' ? __CIUDADES__ : {}));
ensureCities(stateCities(S)).catch(() => null).then(() => import('./main.js'));
