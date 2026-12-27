// =====================================================================
// v58.57 · Caminatas 5C: ciudades donde el auto del visitante NO entra a la zona de los lugares (definido con Franco el 27/12/2026: «salvo los
// lugares que no se puede entrar en el auto como por ejemplo Venecia o Hallstatt, ahí sí se activa lo que caminás»).
// En estas ciudades «Auto propio o alquilado» no cambia el armado: el día se arma a pie y en transporte público y la caminata cuenta como siempre.
//
// Qué entra en la lista: solo destinos ENTEROS sin autos de visitantes (el auto queda afuera y todo el recorrido se hace a pie, en lanzadera, en
// tren o en barco), con una FUENTE OFICIAL que lo diga (municipio, oficina de turismo oficial o el operador oficial del acceso). Un casco histórico
// peatonal o de acceso restringido dentro de una ciudad por la que sí se circula (las ZTL de Italia, Dubrovnik, Toledo…) NO entra: lo cubre el aviso
// del día («en zonas peatonales o de acceso restringido, el auto queda en el estacionamiento más cercano y esa caminata no está contada»).
//
// Cada ciudad: motivo (qué dice la fuente), donde (dónde queda el auto; se lee después de «queda en …»), quien (quién publica la fuente), fuente
// (la dirección), leida (la fecha de consulta) y cotejo: «pagina» si el texto se leyó en la página oficial, «buscador» si solo se vio el extracto
// que el buscador da de esa página (lo estimado no se presenta como confirmado). Para sumar una ciudad hace falta la fuente oficial: sin ella, no entra.
//
// La regla es por CIUDAD ENTERA. En Hallstatt el catálogo tiene un par de lugares en Obertraun (Mirador 5 Fingers, a 4,9 km), adonde sí se llega en
// auto: quedan igual «sin auto» (se arman en ómnibus o barco), porque Franco lo definió así para Hallstatt y un corte por lugar pediría cargar zonas.
//
// Quedaron AFUERA (27/12/2026):
// · Piran: la página oficial, leída, dice que el casco está «largely closed to traffic» pero que el visitante SÍ puede entrar (15 minutos gratis
//   y después pagando por hora): es un casco de acceso restringido, no un destino sin autos.
// · Giethoorn: solo hay texto promocional («casi sin autos»); el municipio tiene estacionamientos dentro del pueblo.
// · Monterosso / Cinque Terre: el Parque solo desaconseja el auto y no se consiguió la ordenanza.
// En los tres vale el aviso general del día (zonas peatonales o de acceso restringido).
//
// Venecia y Zermatt quedan con cotejo «buscador»: sus sitios oficiales rechazan la lectura automática (no se insistió) y solo se vio el extracto
// que el buscador da de cada página. Hallstatt y Mont Saint-Michel se leyeron en la página (27/12/2026).
// =====================================================================
export const SIN_AUTO = {
  venecia: {
    motivo: 'Los vehículos no pasan de las terminales de Piazzale Roma y Tronchetto: quien llega en auto tiene que estacionar ahí.',
    donde: 'Piazzale Roma o Tronchetto',
    quien: 'Venezia Unica (portal oficial de turismo y servicios de la ciudad de Venecia)',
    fuente: 'https://www.veneziaunica.it/en/plan-your-trip/getting-to-venice', leida: '2026-12-27', cotejo: 'buscador' },
  hallstatt: {
    // «Im Zentrum von Hallstatt ist der Platz sehr begrenzt. Deshalb ist es nur den Einwohner von Hallstatt gestattet, mit dem Auto in das Zentrum
    // zu fahren.» · «…kannst du entweder am Parkplatz 1 oder am Parkplatz 2 parken.» · del estacionamiento al centro, 10 a 15 minutos a pie.
    // La misma página dice que a la aerosilla de Krippenstein (5 Fingers, en Obertraun, a 5 km) lo mejor es ir en ómnibus.
    motivo: 'En el centro el espacio es muy limitado: solo los habitantes de Hallstatt pueden entrar al centro en auto.',
    donde: 'los estacionamientos 1 o 2, a 10 o 15 minutos a pie del centro',
    quien: 'Ferienregion Dachstein Salzkammergut (oficina de turismo de Hallstatt)',
    fuente: 'https://dachstein.salzkammergut.at/informieren/unser-welterbe/artikel/detail/8607/faq-hallstatt.html', leida: '2026-12-27', cotejo: 'pagina' },
  zermatt: {
    motivo: 'Zermatt no tiene autos desde 1961: el tránsito privado solo puede llegar hasta Täsch, 5 km antes.',
    donde: 'Täsch, a 5 km (de ahí se sigue en tren)',
    quien: 'Einwohnergemeinde Zermatt (municipio)',
    fuente: 'https://gemeinde.zermatt.ch/mobilitaet-und-verkehr', leida: '2026-12-27', cotejo: 'buscador' },
  montsaintmichel: {
    // «Ces stationnements sont situés à 2,5 km du rocher qui devient ensuite accessible à pied ou bien en navette « Le Passeur » (gratuite).»
    motivo: 'Los estacionamientos están en tierra firme, a 2,5 km del Monte: de ahí se llega a pie o en la lanzadera gratuita «Le Passeur».',
    donde: 'los estacionamientos de tierra firme, a 2,5 km (de ahí, lanzadera gratuita o a pie)',
    quien: 'Établissement public du Mont Saint-Michel',
    fuente: 'https://montsaintmichel.gouv.fr/acceder-au-mont-saint-michel/venir-au-mont-saint-michel', leida: '2026-12-27', cotejo: 'pagina' },
};
