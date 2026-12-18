// Paseos a pie de Dubrovnik (v58.21). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
// Varios lugares figuran en Belanco con su nombre croata (Vrata od Pila, Vrata od Ploča, Plaža Banje, Tvrđava Sv. Ivan…): el texto los nombra en español.
// El puerto viejo, las murallas y el casco antiguo se mencionan como referencia: son zonas, no un punto del recorrido. La Plaza de España de Roma es una comparación que hace Wikivoyage.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-dubrovnik-stradun-banje',
    nombre: 'El Stradun y el puerto viejo: de la Puerta de Pile a la playa de Banje',
    wiki: 'Stradun (street)',
    anclas: ['osm:w36932833@0.158', 'osm:w987089809@0.97', 'osm:w987089809@0.5', 'osm:w987089809@0.03', 'osm:w290668105@0.5', 'osm:w290668105@0.95', 'osm:w1297393780@0.5', 'osm:w935862679@0.5', 'osm:w286072251@0.3', 'osm:w286072251@0.665', 'osm:w286072254@0.5', 'osm:w286072253@0.5', 'osm:w37373172@0.95', 'osm:w37373172@0.808'],
    desde: 'Puerta de Pile', hasta: 'Playa de Banje',
    desc: 'El casco antiguo de punta a punta: por la Puerta de Pile se llega a la Fuente de Onofrio y al Stradun, la calle central, de fachadas barrocas iguales. Al fondo esperan el Palacio Sponza, la Torre del Reloj y la Iglesia de San Blas; el Palacio del Rector y la Catedral quedan junto al puerto viejo. Después, la calle del monasterio dominico sale por la Puerta de Ploče, camino de la playa de Banje.',
    tip: 'En lo alto de la Torre del Reloj, dos figuras de bronce, los «Zelenci», golpean la campana. Desde la playa de Banje se ven las murallas y el casco antiguo.',
    nombra: ['b:wd-Q3509061', 'b:wd-Q2624621', 'b:wd-Q1818100', 'b:wd-Q2986276', 'b:wd-Q3509014', 'b:wd-Q2986286', 'b:wd-Q2497590', 'b:wd-Q584428', 'b:wd-Q3509039', 'b:wd-Q3509567', 'b:wd-Q11908072'],
    hechos: [
      { dato: 'La Puerta de Pile, en el extremo occidental del Stradun, es un punto de partida conveniente para pasear por el casco antiguo', fuente: 'wikivoyage:es:Dubrovnik' },
      { dato: 'La Gran Fuente de Onofrio está en la entrada occidental (Pile) del casco antiguo', fuente: 'wikivoyage:es:Dubrovnik' },
      { dato: 'El Stradun (Placa) es la calle central de la ciudad; la arquitectura barroca uniforme de sus casas viene de la restauración posterior al terremoto de 1667', fuente: 'wikivoyage:es:Dubrovnik' },
      { dato: 'El Palacio Sponza es un palacio gótico renacentista, uno de los pocos edificios que mantuvo su forma desde antes del terremoto de 1667', fuente: 'wikivoyage:es:Dubrovnik' },
      { dato: 'En la cima del campanario están los «Zelenci» (Los Verdes), estatuas de bronce que golpean la campana', fuente: 'wikivoyage:es:Dubrovnik' },
      { dato: 'La Iglesia de San Blas es una iglesia barroca dedicada al santo patrón de la ciudad', fuente: 'wikivoyage:es:Dubrovnik' },
      { dato: 'El Palacio del Rector alberga un museo dedicado a la historia de la ciudad', fuente: 'wikivoyage:es:Dubrovnik' },
      { dato: 'La catedral barroca actual data del siglo XVIII', fuente: 'wikivoyage:es:Dubrovnik' },
      { dato: 'El puerto viejo es la parte oriental del casco antiguo', fuente: 'wikivoyage:es:Dubrovnik' },
      { dato: 'El Monasterio Dominicano es un complejo histórico excepcionalmente valioso, con un importante tesoro artístico', fuente: 'wikivoyage:es:Dubrovnik' },
      { dato: 'La playa de Banje es una playa de guijarros cerca del casco antiguo, con vistas a las murallas y al casco antiguo', fuente: 'wikivoyage:es:Dubrovnik' },
      { dato: 'La calle Sv. Dominika va de la Torre del Reloj a la Puerta de Ploče y pasa junto al monasterio dominico (highway=pedestrian)', fuente: 'osm:w286072251' },
      { dato: 'El Stradun es la calle principal de Dubrovnik', fuente: 'wikidata:Q1818100' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
  {
    id: 'w-dubrovnik-lovrijenac-san-juan',
    nombre: 'El lado sur: del fuerte Lovrijenac al fuerte de San Juan',
    wiki: 'Lovrijenac',
    anclas: ['osm:w37521337@0', 'osm:w37521333@0.6', 'osm:w37384471@0.5', 'osm:w36932833@0.47', 'osm:w36932833@0.158', 'osm:w495042181@0.5', 'osm:w37385636@0.8', 'osm:w37385636@0.5', 'osm:w37385636@0.2', 'osm:w37410949@0.5', 'osm:w37410947@0.5', 'osm:w290664475@0.5', 'osm:w1297383709@0.02', 'osm:w37406069@0.5', 'osm:w185945760@0.7', 'osm:w37409197@0.5', 'osm:w37406065@0.3', 'osm:w843280364@0.1'],
    desde: 'Al pie del fuerte Lovrijenac', hasta: 'Fuerte de San Juan (puerto viejo)',
    desc: 'El Dubrovnik que queda a un costado del Stradun: desde el fuerte Lovrijenac, sobre una roca, se entra por la Puerta de Pile y se toma Od Puča, la calle paralela, que pasa por la iglesia de la Anunciación hasta la plaza Gundulić. Al lado, una escalera barroca inspirada en la de la Plaza de España de Roma sube a la iglesia jesuita de San Ignacio; desde su plaza, Ispod Mira y Od Pustijerne llevan al fuerte de San Juan.',
    tip: 'El fuerte Lovrijenac ofrece vistas espectaculares de la ciudad amurallada. En el fuerte de San Juan funcionan el Acuario y el Museo Marítimo.',
    nombra: ['b:wd-Q3396134', 'b:wd-Q3509061', 'b:wd-Q5884916', 'osm:w37410949', 'wd:Q682758', 'b:wd-Q12644033', 'b:wd-Q12640048'],
    hechos: [
      { dato: 'El fuerte Lovrijenac se eleva por encima de 37 m de roca y ofrece espectaculares vistas de la ciudad amurallada; antes de entrar al casco antiguo da una buena vista de la ciudad y su muralla', fuente: 'wikivoyage:es:Dubrovnik' },
      { dato: 'La Iglesia de San Ignacio es una iglesia jesuita, en una plaza elevada cerca del borde sur del casco antiguo, a la que se llega por una escalera barroca inspirada en la de la Plaza de España de Roma', fuente: 'wikivoyage:es:Dubrovnik' },
      { dato: 'En el fuerte de San Juan, en la esquina sureste, se visitan el Acuario (planta baja) y el Museo Marítimo', fuente: 'wikivoyage:en:Dubrovnik' },
      { dato: 'Se recomienda explorar las calles y callejones a los lados del Stradun', fuente: 'wikivoyage:es:Dubrovnik' },
      { dato: 'La iglesia de la Anunciación (Crkva sv. Blagovijesti) es una iglesia de Dubrovnik', fuente: 'wikidata:Q5884916' },
      { dato: 'Od Puča es una calle peatonal del casco antiguo, paralela al Stradun (highway=footway)', fuente: 'osm:w37385636' },
      { dato: 'Gundulićeva poljana es una plaza peatonal (highway=pedestrian)', fuente: 'osm:w37410949' },
      { dato: 'Uz Jezuite es la escalera que lleva a la plaza de la iglesia (highway=steps)', fuente: 'osm:w290664475' },
      { dato: 'Ispod Mira es una calle peatonal que sale de la plaza de la iglesia, Poljana Ruđera Boškovića, hacia el este (highway=footway)', fuente: 'osm:w37406069' },
      { dato: 'Od Pustijerne es una calle peatonal que termina junto al Museo Marítimo, en el fuerte de San Juan (highway=footway)', fuente: 'osm:w843280364' },
    ],
    refs: ['Wikivoyage', 'Wikidata'],
  },
];
