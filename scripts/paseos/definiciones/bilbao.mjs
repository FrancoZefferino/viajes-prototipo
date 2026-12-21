// Paseos a pie de Bilbao (v58.26). Lo escribe una persona; el recorrido, los kilómetros y los minutos los calcula scripts/paseos/generar.mjs.
// Cada ancla y cada lugar nombrado es un dato bajado (Belanco, Wikidata u OpenStreetMap); cada hecho dice de dónde sale.
export const CALLES = [];
export const EXTRAS = [];

export default [
  {
    id: 'w-bilbao-casco-viejo-san-nicolas-san-anton',
    nombre: 'El Casco Viejo de Bilbao: de San Nicolás a San Antón y el mercado',
    wiki: 'Bilbao Cathedral',
    anclas: ['b:wd-Q9007238', 'b:wd-Q7203631', 'b:wd-Q3303976', 'b:wd-Q2350964', 'b:wd-Q8228909', 'b:wd-Q3750901'],
    desde: 'Iglesia de San Nicolás', hasta: 'Iglesia de San Antón',
    desc: 'De la iglesia de San Nicolás a la Plaza Nueva, el corazón del Casco Viejo, y por sus calles peatonales: el Museo Vasco, la catedral de Santiago, el Mercado de la Ribera y la iglesia de San Antón, junto al puente del mismo nombre, a orillas de la ría.',
    tip: 'El Casco Viejo es peatonal y se recorre mejor sin apuro: entre calle y calle hay bares de pintxos para parar.',
    nombra: ['b:wd-Q9007238', 'b:wd-Q7203631', 'b:wd-Q3303976', 'b:wd-Q2350964', 'b:wd-Q8228909', 'b:wd-Q3750901', 'b:wd-Q3751925'],
    hechos: [
      { dato: 'La iglesia de San Nicolás está dedicada al santo patrono de los marineros y es uno de los mejores ejemplos de arquitectura barroca de Vizcaya', fuente: 'wikivoyage:en:Bilbao' },
      { dato: 'La Plaza Nueva se empezó el 31 de diciembre de 1829 y se terminó exactamente veinte años después; fue sede de la Diputación de Vizcaya hasta 1900', fuente: 'wikivoyage:en:Bilbao' },
      { dato: 'La catedral de Santiago es gótica, del siglo XIV; su torre y su fachada neogóticas son del siglo XIX, y en la plaza de Santiago hay una fuente de la época de Carlos III', fuente: 'wikivoyage:en:Bilbao' },
      { dato: 'El Mercado de la Ribera es uno de los mercados cubiertos más grandes de Europa; se construyó en 1929 donde estaba el antiguo mercado de la calle Ribera', fuente: 'wikivoyage:en:Bilbao' },
      { dato: 'La iglesia de San Antón es gótica, de la primera mitad del siglo XV, y mezcla estilos, con un pórtico renacentista y una torre barroca; se levantó sobre las ruinas de un antiguo alcázar y figura en el escudo de Bilbao', fuente: 'wikivoyage:en:Bilbao' },
    ],
    refs: ['Wikivoyage'],
  },
  {
    id: 'w-bilbao-abandoibarra-guggenheim-ayuntamiento',
    nombre: 'La ría de Bilbao: del Euskalduna al Guggenheim y el Ayuntamiento',
    wiki: 'Guggenheim Museum Bilbao',
    anclas: ['b:wd-Q3042272', 'b:wd-Q179199', 'b:wd-Q227583', 'b:wd-Q3397318'],
    desde: 'Museo Marítimo', hasta: 'Puente del Ayuntamiento',
    desc: 'Por la orilla de la ría: del Museo Marítimo Ría de Bilbao y el Palacio Euskalduna al Museo Guggenheim, con el perro Puppy de Jeff Koons, y por el Zubizuri, el puente blanco de Calatrava, hasta el Ayuntamiento y el puente que lleva su nombre.',
    tip: 'El Zubizuri resbala cuando está mojado: conviene cruzarlo con cuidado.',
    nombra: ['b:wd-Q3042272', 'b:wd-Q1783240', 'b:wd-Q179199', 'b:wd-Q227583', 'b:wd-Q3397318'],
    hechos: [
      { dato: 'El Palacio Euskalduna es un centro de congresos y sala de conciertos moderno, al final del paseo de Uribitarte; allí tienen su casa la Orquesta Sinfónica de Bilbao y la Ópera de Bilbao', fuente: 'wikivoyage:en:Bilbao' },
      { dato: 'El museo marítimo está en lo que fue el astillero Euskalduna, junto al palacio del mismo nombre; abarca los tres diques, la pasarela que los rodea y la ría', fuente: 'wikivoyage:en:Bilbao' },
      { dato: 'El Guggenheim de Frank Gehry está revestido de placas de titanio que parecen escamas de pez; sus curvas recuerdan a los barcos que llenaban los muelles de Bilbao', fuente: 'wikivoyage:en:Bilbao' },
      { dato: 'Puppy, de Jeff Koons, está frente al Guggenheim: es un terrier blanco de las tierras altas cubierto de flores que se cambian en cada estación', fuente: 'wikivoyage:en:Bilbao' },
      { dato: 'El Zubizuri es un puente peatonal blanco diseñado por Santiago Calatrava; su nombre significa «puente blanco» en vasco y une los paseos de Campo Volantín y Mazarredo', fuente: 'wikivoyage:en:Bilbao' },
      { dato: 'El Ayuntamiento se abrió en 1892 y es de estilo neobarroco; su recibidor principal se llama Salón Árabe', fuente: 'wikivoyage:en:Bilbao' },
    ],
    refs: ['Wikivoyage'],
  },
];
