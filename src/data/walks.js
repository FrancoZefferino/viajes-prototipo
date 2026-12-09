// =====================================================================
// Paseos a pie recomendados (recorridos por calles)
// path: puntos de paso [lat, lng] en orden. La app traza el camino real
// por las calles con OpenStreetMap; si no hay conexión, une los puntos.
// visit: duración estimada caminando tranquilo (minutos), km: distancia aprox.
// =====================================================================
export const WALKS = [
  {
    id: 'w-sena', name: 'Orillas del Sena: de Notre-Dame a la Torre Eiffel', wiki: 'Seine', km: 5.5, visit: 100,
    desc: 'El paseo clásico por los muelles de la orilla izquierda: bouquinistes, vistas de Notre-Dame y del Louvre, y los muelles peatonales junto al río entre Orsay y el puente del Alma.',
    tip: 'Hacelo al atardecer y en sentido hacia la torre: llegás cuando se ilumina (cada hora en punto destella 5 minutos).',
    path: [[48.8506, 2.3593], [48.8508, 2.3540], [48.8519, 2.3480], [48.8536, 2.3445], [48.8554, 2.3410], [48.8572, 2.3375], [48.8590, 2.3320], [48.8613, 2.3250], [48.8625, 2.3185], [48.8628, 2.3135], [48.8618, 2.3020], [48.8590, 2.2945]],
  },
  {
    id: 'w-islas', name: 'Île de la Cité e Île Saint-Louis', wiki: 'Île_Saint-Louis', km: 2.5, visit: 50,
    desc: 'Las dos islas en el corazón de París: Place Dauphine, el Palacio de Justicia, Notre-Dame y las calles tranquilas de la Île Saint-Louis.',
    tip: 'Terminá con un helado de Berthillon en la Rue Saint-Louis-en-l’Île.',
    path: [[48.8572, 2.3413], [48.8565, 2.3425], [48.8555, 2.3463], [48.8533, 2.3480], [48.8525, 2.3515], [48.8523, 2.3528], [48.8517, 2.3560], [48.8512, 2.3585], [48.8505, 2.3600]],
  },
  {
    id: 'w-montmartre', name: 'Callecitas de Montmartre', wiki: 'Montmartre', km: 2, visit: 60,
    desc: 'Del metro Abbesses al Sacré-Cœur por las calles del barrio de los pintores: el Muro de los Te Quiero, la Rue Lepic, el Moulin de la Galette, la Maison Rose y la Place du Tertre.',
    tip: 'Es en subida: tomalo con calma. Para bajar, usá las escaleras de la Rue Foyatier o el funicular.',
    path: [[48.8844, 2.3384], [48.8848, 2.3386], [48.8858, 2.3345], [48.8873, 2.3365], [48.8875, 2.3398], [48.8865, 2.3408], [48.8867, 2.3431]],
  },
  {
    id: 'w-marais', name: 'Le Marais', wiki: 'Le_Marais', km: 2, visit: 50,
    desc: 'Mansiones del siglo XVII, la Rue des Rosiers, tiendas de diseño y galerías hasta la Plaza de los Vosgos.',
    tip: 'El domingo hay mucho ambiente: es de los pocos barrios con tiendas abiertas.',
    path: [[48.8566, 2.3522], [48.8575, 2.3565], [48.8572, 2.3590], [48.8580, 2.3610], [48.8570, 2.3640], [48.8556, 2.3655]],
  },
  {
    id: 'w-coulee', name: 'Coulée verte René-Dumont', wiki: 'Coulée_verte_René-Dumont', km: 4.5, visit: 75,
    desc: 'Un parque elevado sobre una antigua vía de tren (1993), que inspiró la High Line de Nueva York. Debajo, el Viaducto de las Artes con talleres de artesanos.',
    tip: 'Empezá en Bastilla y terminá cerca del Bosque de Vincennes.',
    path: [[48.8495, 2.3740], [48.8465, 2.3810], [48.8434, 2.3882], [48.8400, 2.3985], [48.8370, 2.4060]],
  },
  {
    id: 'w-canal', name: 'Canal Saint-Martin', wiki: 'Canal_Saint-Martin', km: 2.5, visit: 45,
    desc: 'Esclusas, puentes de hierro, cafés y tiendas independientes a lo largo de un canal arbolado del siglo XIX.',
    tip: 'Los domingos los muelles se cierran a los autos y se llenan de gente.',
    path: [[48.8681, 2.3660], [48.8705, 2.3645], [48.8725, 2.3645], [48.8755, 2.3650], [48.8790, 2.3680], [48.8836, 2.3700]],
  },
  {
    id: 'w-eje', name: 'Eje histórico: del Arco del Triunfo al Louvre', wiki: 'Axe_historique', km: 4, visit: 70,
    desc: 'La gran perspectiva de París: Campos Elíseos, Concordia, Tullerías y el Louvre, en línea recta.',
    tip: 'Hacelo en sentido Arco → Louvre: es en bajada.',
    path: [[48.8738, 2.2950], [48.8693, 2.3080], [48.8670, 2.3140], [48.8656, 2.3212], [48.8634, 2.3275], [48.8610, 2.3358]],
  },
  {
    id: 'w-latino', name: 'Saint-Germain y Barrio Latino', wiki: 'Latin_Quarter,_Paris', km: 2.5, visit: 55,
    desc: 'De los cafés literarios de Saint-Germain a la Rue Mouffetard, pasando por el Odéon, el Jardín de Luxemburgo y el Panteón.',
    tip: 'La Rue Mouffetard tiene mercado a la mañana (excepto los lunes).',
    path: [[48.8540, 2.3339], [48.8532, 2.3365], [48.8520, 2.3390], [48.8490, 2.3400], [48.8462, 2.3464], [48.8425, 2.3500]],
  },
  // ---------- caminatas cortas (menos de 2 km) ----------
  {
    id: 'w-trocadero', name: 'Trocadéro → Torre Eiffel por el Pont d’Iéna', wiki: 'Trocadéro_Gardens', km: 0.8, visit: 30,
    desc: 'El clásico más corto y más lindo de París: de la esplanada del Trocadéro, con la mejor vista de la torre, bajás por los jardines y cruzás el Sena por el puente de Iéna hasta los pies de la Torre Eiffel.',
    tip: 'Sacá las fotos de la torre desde la esplanada del Trocadéro, antes de bajar. Al atardecer hay menos gente y mejor luz.',
    path: [[48.8619, 2.2878], [48.8613, 2.2893], [48.8604, 2.2908], [48.8597, 2.2923], [48.8588, 2.2940]],
  },
  {
    id: 'w-puentes', name: 'Puentes del Sena: Pont des Arts, Pont Neuf y Place Dauphine', wiki: 'Pont_Neuf', km: 0.9, visit: 35,
    desc: 'Del Pont des Arts, frente al Louvre, por el muelle de la orilla izquierda hasta el Pont Neuf, el puente más antiguo de París, y la tranquila Place Dauphine, en la punta de la Île de la Cité.',
    tip: 'Desde el Square du Vert-Galant, en la punta de la isla, hay una de las mejores vistas del río. Ideal para un atardecer.',
    path: [[48.8588, 2.3374], [48.8582, 2.3376], [48.8575, 2.3383], [48.8567, 2.3402], [48.8570, 2.3414], [48.8565, 2.3424], [48.8561, 2.3428]],
  },
  {
    id: 'w-pasajes', name: 'Pasajes cubiertos: Galerie Vivienne y Passage des Panoramas', wiki: 'Passage_des_Panoramas', km: 1.3, visit: 45,
    desc: 'Galerías del siglo XIX con techo de vidrio, mosaicos en el piso, librerías antiguas, salones de té y tiendas de otra época. Del Palais-Royal a los Grands Boulevards.',
    tip: 'Perfecto para un día de lluvia o de mucho calor, porque casi todo es cubierto. Muchos negocios cierran a la tarde y los domingos.',
    path: [[48.8644, 2.3372], [48.8656, 2.3396], [48.8683, 2.3398], [48.8706, 2.3411], [48.8713, 2.3422], [48.8718, 2.3431]],
  },
  {
    id: 'w-champs', name: 'Champs-Élysées: del Rond-Point al Arco del Triunfo', wiki: 'Champs-Élysées', km: 1.5, visit: 40,
    desc: 'El último tramo de la avenida más famosa de París, entre tiendas, cines y cafés, con el Arco del Triunfo al fondo todo el camino.',
    tip: 'Es en subida suave. De noche está iluminada y el Arco se ve espectacular.',
    path: [[48.8689, 2.3126], [48.8701, 2.3082], [48.8713, 2.3038], [48.8724, 2.2994], [48.8736, 2.2950]],
  },
  {
    id: 'w-vendome', name: 'De la Concorde a la Ópera por la Place Vendôme', wiki: 'Place_Vendôme', km: 1.7, visit: 45,
    desc: 'Un paseo elegante: la Place de la Concorde, la Rue de Rivoli, la Place Vendôme con sus joyerías y la Rue de la Paix hasta la Ópera Garnier.',
    tip: 'Mirá las vidrieras de la Place Vendôme: aunque no compres, es un espectáculo. Terminás justo en la Ópera.',
    path: [[48.8656, 2.3212], [48.8644, 2.3250], [48.8648, 2.3283], [48.8675, 2.3295], [48.8695, 2.3306], [48.8716, 2.3316]],
  },
];
