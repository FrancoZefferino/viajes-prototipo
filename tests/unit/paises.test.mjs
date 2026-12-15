// v58.1 · Elegir país: orden por popularidad (no alfabético) y búsqueda que muestra primero los países
import { t, done } from './fakeenv.mjs';
import '../support/cargar-todo.mjs';   // v58.8: las ciudades se cargan a pedido; esta prueba usa los lugares de todas
const { CITIES } = await import('../../src/data/cities.js');
const C = await import('../../src/lib/countries.js');

const paises = [...new Set(CITIES.map(c => c.country))];
const entries = paises.map(name => ({ name, cities: CITIES.filter(c => c.country === name), ready: CITIES.filter(c => c.country === name && c.ready).length }));
const names = l => l.map(e => e.name);

// ---- orden por popularidad
t(Array.isArray(C.COUNTRY_RANK) && C.COUNTRY_RANK.length > 20, 'hay una lista de países por popularidad', C.COUNTRY_RANK && C.COUNTRY_RANK.length);
t(paises.every(p => C.COUNTRY_RANK.includes(p)), 'todos los países con ciudades están en la lista (ninguno queda sin lugar)', paises.filter(p => !C.COUNTRY_RANK.includes(p)));
t(new Set(C.COUNTRY_RANK).size === C.COUNTRY_RANK.length, 'la lista no repite países');
const ord = C.orderCountries(entries);
t(JSON.stringify(names(ord).slice(0, 3)) === JSON.stringify(['España', 'Italia', 'Francia']), 'arriba: España, Italia y Francia', names(ord).slice(0, 3));
t(names(ord).indexOf('España') < names(ord).indexOf('Bosnia y Herzegovina'), 'España antes que Bosnia y Herzegovina (el ejemplo del pedido)');
t(names(ord)[names(ord).length - 1] === 'Bosnia y Herzegovina', 'Bosnia y Herzegovina queda al final', names(ord).slice(-3));
// los países de la etapa 1 (Bulgaria, Albania, Eslovaquia, Serbia, Mónaco) y de la etapa 2 (Macedonia del Norte) se ordenan por cuánta gente los visita, siempre antes que Bosnia
t(JSON.stringify(names(ord).slice(-13)) === JSON.stringify(['Rumania', 'Bulgaria', 'Albania', 'Montenegro', 'Eslovaquia', 'Serbia', 'Luxemburgo', 'Mónaco', 'San Marino', 'Liechtenstein', 'Kosovo', 'Macedonia del Norte', 'Bosnia y Herzegovina']), 'etapas 1, 2 y 4: Bulgaria, Albania, Eslovaquia, Serbia, Luxemburgo, Mónaco, San Marino, Liechtenstein, Kosovo y Macedonia del Norte entran por su popularidad, antes de Bosnia', names(ord).slice(-13));
t(ord.length === entries.length, 'no se pierde ni se repite ningún país', [ord.length, entries.length]);
t(JSON.stringify(names(ord)) !== JSON.stringify(names(ord).slice().sort((a, b) => a.localeCompare(b, 'es'))), 'ya no es el orden alfabético');
// un país nuevo que todavía no está en la lista va después de los de la lista, en orden alfabético
const nuevo = C.orderCountries([{ name: 'Zambia' }, { name: 'Andorra' }, { name: 'Francia' }, { name: 'España' }]);
t(JSON.stringify(names(nuevo)) === JSON.stringify(['España', 'Francia', 'Andorra', 'Zambia']), 'un país que no está en la lista va después, en orden alfabético', names(nuevo));
const copia = entries.slice(); C.orderCountries(copia);
t(JSON.stringify(names(copia)) === JSON.stringify(names(entries)), 'ordenar no cambia la lista que se le pasa');

// ---- búsqueda: primero países, después ciudades
const buscar = q => C.searchPlaces(q, entries, CITIES);
const f = buscar('f');
t(JSON.stringify(names(f.countries)) === JSON.stringify(['Francia', 'Finlandia']), '«f»: aparecen los países Francia y Finlandia (por popularidad), no ciudades de esos países', names(f.countries));
t(f.cities.map(c => c.name).includes('Florencia'), '«f»: Florencia (ciudad que empieza con f) viene después, en ciudades', f.cities.map(c => c.name));
t(!f.cities.some(c => c.country === 'Francia' && !/^f/i.test(c.name.normalize('NFD').replace(/[̀-ͯ]/g, ''))), '«f»: no se listan las ciudades de Francia solo por ser de Francia', f.cities.map(c => c.name));
const fr = buscar('fr');
t(JSON.stringify(names(fr.countries)) === JSON.stringify(['Francia']) && JSON.stringify(fr.cities.map(c => c.name)) === JSON.stringify(['Fráncfort', 'Friburgo de Brisgovia']), '«fr»: el país Francia y, después, las ciudades que empiezan con «fr»: Fráncfort y Friburgo de Brisgovia (etapa 3) (no las ciudades de Francia solo por ser de Francia)', [names(fr.countries), fr.cities.map(c => c.name)]);
const lon = buscar('lon');
t(lon.countries.length === 0 && JSON.stringify(lon.cities.map(c => c.name)) === JSON.stringify(['Londres']), '«lon»: solo la ciudad Londres', [names(lon.countries), lon.cities.map(c => c.name)]);
const es = buscar('es');
t(JSON.stringify(names(es.countries)) === JSON.stringify(['España', 'Eslovenia', 'Estonia', 'Eslovaquia']), '«es»: países España, Eslovenia, Estonia y Eslovaquia, en ese orden (por popularidad)', names(es.countries));
const esc = es.cities.map(c => c.name);
t(esc.includes('Estrasburgo') && esc.includes('Estambul') && esc.includes('Estocolmo') && !esc.includes('Madrid'), '«es»: ciudades que empiezan con «es», sin las ciudades de España', esc);
t(esc.indexOf('Estrasburgo') < esc.indexOf('Estambul') && esc.indexOf('Estambul') < esc.indexOf('Estocolmo'), '«es»: las ciudades van por la popularidad de su país (Francia, Turquía, Suecia)', esc);
t(JSON.stringify(names(buscar('TURQ').countries)) === JSON.stringify(['Turquía']), 'sin importar mayúsculas ni tildes: «TURQ» → Turquía', names(buscar('TURQ').countries));
t(JSON.stringify(names(buscar('rein un').countries)) === JSON.stringify(['Reino Unido']), 'varias palabras: «rein un» → Reino Unido', names(buscar('rein un').countries));
t(JSON.stringify(names(buscar('bosnia y').countries)) === JSON.stringify(['Bosnia y Herzegovina']), '«bosnia y» → Bosnia y Herzegovina', names(buscar('bosnia y').countries));
t(buscar('san seb').cities.map(c => c.name).join() === 'San Sebastián', '«san seb» → la ciudad San Sebastián', buscar('san seb').cities.map(c => c.name));
t(buscar('paris francia').cities.map(c => c.name).join() === 'París', 'con dos palabras también vale ciudad + país: «paris francia» → París', buscar('paris francia').cities.map(c => c.name));
t(buscar('roma').cities.map(c => c.name).join() === 'Roma' && buscar('roma').countries.length === 0, '«roma»: la ciudad, y ningún país');
const vacio = buscar('   ');
t(vacio.countries.length === 0 && vacio.cities.length === 0, 'una búsqueda vacía no trae nada (se muestra la lista de países)');
t(buscar('zzz').countries.length === 0 && buscar('zzz').cities.length === 0, 'sin coincidencias: nada');
t(buscar('¿?').countries.length === 0 && buscar('¿?').cities.length === 0, 'una búsqueda de solo signos se trata como vacía (no trae todo)');
t(buscar('ñ').cities.map(c => c.name).sort((x, y) => x.localeCompare(y, 'es')).join() === 'Cluj-Napoca,Nantes,Nápoles,Niza,Núremberg', '«ñ» se lee como «n» (sin tildes ni virgulillas) y no rompe (también encuentra la segunda palabra: «Cluj-Napoca»)', buscar('ñ').cities.map(c => c.name));
// una ciudad que no está lista también se encuentra (se muestra «Próximamente»)
const conSoon = C.searchPlaces('ber', [{ name: 'Alemania' }], [{ name: 'Berlín', country: 'Alemania', ready: false }, { name: 'Bergen', country: 'Noruega', ready: true }]);
t(conSoon.cities.map(c => c.name).join() === 'Bergen,Berlín' || conSoon.cities.map(c => c.name).join() === 'Berlín,Bergen', 'las ciudades que todavía no están listas también salen en la búsqueda', conSoon.cities.map(c => c.name));

// ---- orden de las ciudades (país por popularidad, y dentro del país como vienen)
const oc = C.orderCities(CITIES);
const idx = id => oc.findIndex(c => c.id === id);
t(oc.length === CITIES.length && new Set(oc.map(c => c.id)).size === CITIES.length, 'ordenar las ciudades no pierde ninguna', [oc.length, CITIES.length]);
t(idx('madrid') < idx('barcelona') && idx('barcelona') < idx('roma') && idx('roma') < idx('paris'), 'España antes que Italia antes que Francia', [idx('madrid'), idx('barcelona'), idx('roma'), idx('paris')]);
t(idx('roma') < idx('venecia') && idx('venecia') < idx('milan'), 'dentro de un país queda el orden de siempre (Roma, Venecia, Milán)', [idx('roma'), idx('venecia'), idx('milan')]);

// ---- el texto de la pregunta
t(C.askText({ first: true }) === '¿Qué país vas a visitar?', 'primer viaje: «¿Qué país vas a visitar?»', C.askText({ first: true }));
t(C.askText({}) === '¿Qué país vas a visitar?', 'viaje nuevo: «¿Qué país vas a visitar?»', C.askText({}));
t(C.askText({ adding: true }) === '¿A qué otro destino vas?', 'agregar otro destino: «¿A qué otro destino vas?»', C.askText({ adding: true }));
t(C.askText({ country: 'Francia' }) === '¿Qué ciudad de Francia vas a visitar?', 'con un país abierto: «¿Qué ciudad de Francia vas a visitar?»', C.askText({ country: 'Francia' }));
t(C.askText({ adding: true, country: 'Italia' }) === '¿A qué ciudad de Italia vas?', 'agregando con un país abierto: «¿A qué ciudad de Italia vas?»', C.askText({ adding: true, country: 'Italia' }));
t(C.askText({ country: 'Reino Unido' }) === '¿Qué ciudad del Reino Unido vas a visitar?', 'con artículo: «del Reino Unido»', C.askText({ country: 'Reino Unido' }));
t(C.askText({ adding: true, country: 'Países Bajos' }) === '¿A qué ciudad de los Países Bajos vas?', 'con artículo: «de los Países Bajos»', C.askText({ adding: true, country: 'Países Bajos' }));

done();
