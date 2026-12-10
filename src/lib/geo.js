// =====================================================================
// UBICACIÓN (GPS del navegador). Solo funciona con la app abierta; Safari pide permiso.
// La posición no se guarda en ningún lado ni se envía a servidores: se usa en el teléfono para calcular distancias.
// getMe() devuelve la última posición (o la «simulada», que sirve para probar desde lejos de la ciudad).
// =====================================================================
let watchId = null, last = null, fake = null, status = 'idle';   // idle | asking | on | denied | unavailable
const subs = new Set();
const emit = () => subs.forEach(f => { try { f(getMe(), status); } catch (e) { /* un aviso que falla no corta los demás */ } });

export const geoStatus = () => status;
export const getMe = () => fake || last;
export const isFake = () => !!fake;
export const onGeo = f => { subs.add(f); return () => subs.delete(f); };
export function setFake(pos) { fake = pos ? { lat: pos.lat, lng: pos.lng, acc: 0, t: Date.now(), fake: true } : null; emit(); }

export function startGeo() {
  if (!('geolocation' in navigator)) { status = 'unavailable'; emit(); return; }
  if (watchId != null) return;
  status = 'asking'; emit();
  watchId = navigator.geolocation.watchPosition(
    p => { last = { lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy, t: Date.now() }; status = 'on'; emit(); },
    e => {
      // 1 = el permiso se negó: se corta. 2 y 3 (señal débil, tardó mucho) pasan seguido y se arreglan solas: se sigue escuchando y se conserva la última posición
      if (e && e.code === 1) { status = 'denied'; if (watchId != null) { navigator.geolocation.clearWatch(watchId); watchId = null; } }
      else status = last ? 'on' : 'unavailable';
      emit();
    },
    { enableHighAccuracy: true, maximumAge: 15000, timeout: 20000 });
}
export function stopGeo() {
  if (watchId != null) navigator.geolocation.clearWatch(watchId);
  watchId = null; last = null; status = 'idle'; emit();
}
