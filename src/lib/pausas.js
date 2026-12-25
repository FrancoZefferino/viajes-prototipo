// =====================================================================
// PAUSAS ENTRE LUGARES (v58.52 · Extensión Caminatas 2): las reglas del dato
// El viajero elige parar un rato después de un lugar (un café, un almuerzo, un descanso). La pausa es una marca más de esa visita,
// como la hora fijada o «solo por fuera»:  S.assign[i].pause = { m: minutos, n?: nombre }
//   · m: de 15 minutos a 4 horas, de a 15 (definido por Franco el 25/12/2026);
//   · n: opcional, hasta 30 caracteres. Sin nombre se llama «Pausa»; con nombre, «Pausa · Tomar un café».
// Cuenta solo si después hay otro lugar ese día (lo decide el armado, src/lib/optimizer.js). Este archivo no depende de ningún otro:
// lo usan el armado, lo que se comparte (share.js) y la pantalla.
// =====================================================================
export const PAUSE_STEP = 15, PAUSE_MIN = 15, PAUSE_MAX = 240, PAUSE_NAME_MAX = 30;

// Las duraciones que se ofrecen: 15, 30, 45 … 240
export const pauseOptions = () => { const out = []; for (let m = PAUSE_MIN; m <= PAUSE_MAX; m += PAUSE_STEP) out.push(m); return out; };

// El nombre, como texto limpio: sin caracteres de control (un salto de línea o un tabulador pasan a ser un espacio), sin espacios de más
// y recortado a 30 caracteres contados como se ven (un emoji es uno). Es texto: quien lo muestra en pantalla lo escapa.
export function cleanPauseName(s) {
  if (typeof s !== 'string') return '';
  const limpio = s.replace(/[\u0000-\u001F\u007F-\u009F\u2028\u2029]/g, ' ').replace(/\s+/g, ' ').trim();
  return [...limpio].slice(0, PAUSE_NAME_MAX).join('').trim();
}

// Una pausa bien formada ({ m, n? }) o null. No arregla una duración que no se puede elegir: la descarta.
export function cleanPause(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
  const m = p.m;
  if (!Number.isInteger(m) || m < PAUSE_MIN || m > PAUSE_MAX || m % PAUSE_STEP !== 0) return null;
  const n = cleanPauseName(p.n);
  return n ? { m, n } : { m };
}

// Los minutos de una pausa válida, o 0
export const pauseMin = p => { const c = cleanPause(p); return c ? c.m : 0; };

// Cómo se llama en pantalla, en el texto y en el PDF
export const pauseLabel = p => { const n = p ? cleanPauseName(p.n) : ''; return n ? 'Pausa · ' + n : 'Pausa'; };

// Al rearmar una visita (el asistente replanifica, se pasa a otro día): su pausa va con ella. Se usa esparcido: { uid, id, day, ...keepPause(vieja) }
export const keepPause = a => { const c = a ? cleanPause(a.pause) : null; return c ? { pause: c } : {}; };
