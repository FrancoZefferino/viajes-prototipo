// Mide cuánto tarda y cuánta memoria usa tener disponibles las 63 ciudades (una corrida en un proceso nuevo). Sirve para la v58.7 y la v58.8.
import { performance } from 'node:perf_hooks';
const ROOT = '/home/claude/viajes-prototipo/';
await import(ROOT + 'tests/unit/fakeenv.mjs');
const idx0 = process.argv.includes('--solo-indice');
globalThis.gc(); const m0 = process.memoryUsage().heapUsed;
const t0 = performance.now();
const idx = await import(ROOT + 'src/data/index.js');
let modo = 'estatico (v58.7)';
if (typeof idx.registerCity === 'function' && !idx0) { const { cargarTodo } = await import(ROOT + 'scripts/ciudades-fuente.mjs'); await cargarTodo(); modo = 'registro (v58.8)'; }
const t1 = performance.now();
globalThis.gc(); const m1 = process.memoryUsage().heapUsed;
const { CITIES } = await import(ROOT + 'src/data/cities.js');
const { searchPlaces } = await import(ROOT + 'src/lib/countries.js');
const q = ['f', 'fr', 'ro', 'mad', 'ber', 'lis', 'pra', 'es', 'ita', 'ale'];
const paises = [...new Map(CITIES.map(c => [c.country, { name: c.country }])).values()];
const N = 2000, s0 = performance.now();
for (let i = 0; i < N; i++) searchPlaces(q[i % q.length], paises, CITIES);
const s1 = performance.now();
console.log(JSON.stringify({ modo, cargaMs: +(t1 - t0).toFixed(1), heapMB: +((m1 - m0) / 1048576).toFixed(2), busquedaMs: +((s1 - s0) / N).toFixed(4), ciudades: CITIES.length }));
