// v58.69 · Pares de lugares que se parecen (los encuentra detector.mjs) y que se miraron uno por uno: NO son la misma visita, así que se ofrecen los dos.
// Por qué dos lugares parecidos no son un repetido (la regla completa está en LEEME.md):
//   · la iglesia o el palacio y la plaza, el puente o la calle que llevan su nombre;
//   · un barrio, un casco antiguo, una isla, una colina o un parque libre y lo que tienen adentro;
//   · los museos de un mismo edificio que se visitan por separado, y la torre, la cúpula o la cripta con su propia entrada;
//   · dos lugares del mismo nombre que están en otra parte, o uno al lado del otro sin ser el mismo;
//   · dos lugares que Wikidata ubica mal en el mismo punto.
// Lo usa la prueba tests/unit/repetidos-datos.test.mjs para avisar solo de los nuevos. Auditoría de las 250 ciudades: 31/12/2026 y 1/1/2027.
export const DISTINTOS = {
  paris: [   // París
    ['luxembourg', 'Q329852'],   // Jardín de Luxemburgo · Palacio del Luxemburgo (238 m)
    ['Q857276', 'Q1535247'],   // Museo de Arte Moderno de París · Palais de Tokyo (55 m)
  ],
  roma: [   // Roma
    ['r-sanpedro', 'Q83425'],   // Basílica de San Pedro · Plaza de San Pedro (276 m)
    ['r-castel', 'Q870476'],   // Castel Sant'Angelo · Puente de Sant’Angelo (145 m)
    ['r-altare', 'Q874832'],   // Altar de la Patria (Vittoriano) · Plaza Venezia (205 m)
    ['r-barberini', 'Q947037'],   // Palazzo Barberini (Galería Nacional de Arte Antiguo) · Plaza Barberini (64 m)
    ['Q223079', 'Q207896'],   // Palacio del Quirinal · Quirinal (141 m)
    ['Q824997', 'Q869513'],   // Piazza del Popolo · Basílica de Santa María del Popolo (83 m)
    ['Q1123879', 'Q874832'],   // Palazzo Venezia · Plaza Venezia (85 m)
  ],
  londres: [   // Londres
    ['l-trafalgar', 'l-nationalgallery'],   // Trafalgar Square · National Gallery (101 m)
    ['l-kensgardens', 'Q207385'],   // Kensington Gardens · Palacio de Kensington (386 m)
    ['l-stjames', 'Q272162'],   // St James's Park · Palacio de St. James (322 m)
    ['l-coventgarden', 'Q55018'],   // Covent Garden Market · Ópera Real de Londrés (152 m)
    ['l-coventgarden', 'Q1541098'],   // Covent Garden Market · London Transport Museum (70 m)
    ['Q564981', 'Q1199924'],   // Casa de la Reina (Greenwich) · Museo Marítimo Nacional (124 m)
  ],
  madrid: [   // Madrid
    ['m-cibeles', 'Q1849031'],   // Plaza de Cibeles · Palacio de Cibeles (138 m)
    ['m-prado', 'Q2079615'],   // Museo del Prado · Paseo del Prado (134 m)
    ['m-preciados', 'Q2099125'],   // Calle Preciados y Callao · Plaza del Callao (39 m)
    ['m-sanmiguel', 'Q4407295'],   // Mercado de San Miguel · Basílica pontificia de San Miguel (125 m)
    ['Q970525', 'Q2882441'],   // Plaza de Colón · Cristóbal Colón (91 m)
  ],
  barcelona: [   // Barcelona
    ['b-guell', 'Q1968399'],   // Park Güell · Casa-Museo Gaudí (73 m)
    ['Q658271', 'Q1189293'],   // Tibidabo · Templo Expiatorio del Sagrado Corazón (52 m)
    ['Q658271', 'Q1138985'],   // Tibidabo · Parque de Atracciones Tibidabo (146 m)
    ['Q3819019', 'Q549314'],   // Templo de Augusto · Monte Táber (7 m)
  ],
  munich: [   // Múnich
    ['mu-rathaus', 'Q445524'],   // Torre del Ayuntamiento Nuevo · Casco Antiguo de Münich (63 m)
    ['mu-residenz', 'Q532191'],   // Residenz · Teatro de Cuvilliés (76 m)
    ['mu-peter', 'Q445524'],   // Torre de San Pedro (Alter Peter) · Casco Antiguo de Münich (90 m)
    ['mu-bayerisches', 'Q636743'],   // Museo Nacional Bávaro · Museo Arqueológico Bávaro (94 m)
    ['Q161751', 'Q320903'],   // Sinagoga Ohel Jakob · Museo Judío de Múnich (35 m)
  ],
  berlin: [   // Berlín
    ['be-tiergarten', 'Q154987'],   // Tiergarten · Columna de la victoria (1 m)
    ['be-tiergarten', 'Q679124'],   // Tiergarten · Monumento a Bismarck en Berlín (150 m)
  ],
  venecia: [   // Venecia
    ['v-marcos', 'v-campanile'],   // Basílica de San Marcos · Campanile de San Marcos (78 m)
    ['v-marcos', 'v-piazza'],   // Basílica de San Marcos · Plaza San Marcos (118 m)
    ['v-campanile', 'v-piazza'],   // Campanile de San Marcos · Plaza San Marcos (56 m)
    ['v-piazza', 'Q1470912'],   // Plaza San Marcos · Museo Correr (93 m)
    ['v-piazza', 'Q966625'],   // Plaza San Marcos · Torre del Rejoj (10 m)
    ['v-rialto', 'v-mercado'],   // Puente de Rialto · Mercado de Rialto (172 m)
    ['v-rialto', 'Q922677'],   // Puente de Rialto · Iglesia de San Giacomo de Rialto (62 m)
    ['v-mercado', 'v-cicchetti'],   // Mercado de Rialto · Cicchetti en Rialto (107 m)
    ['v-mercado', 'Q922677'],   // Mercado de Rialto · Iglesia de San Giacomo de Rialto (111 m)
    ['v-cannaregio', 'Q1265593'],   // Bacari de Cannaregio · Ca' Vendramin Calergi (103 m)
    ['Q957551', 'Q1563366'],   // Ca' Foscari · Palacio Giustinian (4 m)
    ['Q1813687', 'Q3654629'],   // Iglesia de Santa Maria Formosa · Campo Santa Maria Formosa (53 m)
    ['Q2248913', 'Q1641449'],   // Campo Santa Margherita · Scuola Grande dei Carmini (141 m)
  ],
  milan: [   // Milán
    ['Q5471', 'Q3902450'],   // La Scala · Piazza della Scala (92 m)
    ['Q150066', 'Q1580885'],   // Pinacoteca de Brera · Observatorio Astronómico de Brera (10 m)
    ['Q810080', 'Q1053483'],   // Basílica de San Lorenzo · Columnas de San Lorenzo (87 m)
    ['Q2054135', 'Q3902450'],   // Gallerie d'Italia – Milano · Piazza della Scala (75 m)
    ['Q1648312', 'Q929968'],   // Palazzo della Ragione · Piazza Mercanti (21 m)
    ['Q1255602', 'Q2783781'],   // Basilica di San Babila · Piazza San Babila (76 m)
  ],
  salzburgo: [   // Salzburgo
    ['Q675735', 'Q877651'],   // Abadía de San Pedro · St. Peter Stiftskeller (120 m)
  ],
  amsterdam: [   // Ámsterdam
    ['Q713124', 'Q2267276'],   // Artis · Ethnographisch Museum Artis (133 m)
    ['Q623558', 'Q1350750'],   // Oude Kerk · Iglesia de San Nicolás (334 m)
  ],
  lisboa: [   // Lisboa
    ['li-augusta', 'li-augustarua'],   // Arco de la Rua Augusta · Rua Augusta (164 m)
    ['li-carmo', 'Q10316373'],   // Convento do Carmo · Largo do Carmo (29 m)
    ['li-gulbenkian', 'Q10306238'],   // Museo Calouste Gulbenkian · Parque Gulbenkian (92 m)
    ['li-estrela', 'Q2657972'],   // Jardín de la Estrela · Basílica da Estrela (71 m)
    ['li-fado', 'Q1954395'],   // Cena con fado en la Alfama · Museo del Fado (120 m)
    ['Q1054339', 'Q10306238'],   // Centro de Arte Moderna Gulbenkian · Parque Gulbenkian (150 m)
  ],
  praga: [   // Praga
    ['p-castillo', 'p-vito'],   // Castillo de Praga · Catedral de San Vito (18 m)
    ['p-reloj', 'p-torre'],   // Plaza de la Ciudad Vieja y Reloj astronómico · Torre del Ayuntamiento Viejo (70 m)
    ['p-nicolas', 'Q1019208'],   // Iglesia de San Nicolás (Malá Strana) · Plaza de Malá Strana (31 m)
    ['p-vysehrad', 'Q2916171'],   // Vyšehrad · Basílica de San Pedro y San Pablo (18 m)
    ['p-kampa', 'Q2139553'],   // Isla Kampa · Museum Kampa (117 m)
    ['Q1509185', 'Q1019208'],   // Torre de puente de Malá Strana · Plaza de Malá Strana (229 m)
  ],
  viena: [   // Viena
    ['vi-hofburg', 'Q3573245'],   // Hofburg (Apartamentos imperiales y Museo Sisi) · Josefsplatz (121 m)
    ['vi-rathaus', 'vi-eistraum'],   // Ayuntamiento de Viena · Wiener Eistraum (pista de patinaje del Ayuntamiento) (124 m)
    ['vi-khm', 'Q699952'],   // Museo de Historia del Arte · Maria-Theresien-Platz (126 m)
    ['vi-leopold', 'Q699943'],   // Museo Leopold · Museumsquartier (87 m)
    ['vi-eistraum', 'Q2132674'],   // Wiener Eistraum (pista de patinaje del Ayuntamiento) · Rathausplatz (0 m)
    ['Q699943', 'Q689951'],   // Museumsquartier · Mumok (116 m)
    ['Q686443', 'Q666713'],   // Museo del Esperanto de la Biblioteca Nacional de Austria · Globenmuseum (0 m)
  ],
  florencia: [   // Florencia
    ['Q191739', 'Q2707802'],   // Santa María del Fiore · Centro histórico de Florencia (67 m)
    ['Q191739', 'Q1140023'],   // Santa María del Fiore · Campanario de Giotto (95 m)
    ['Q191739', 'Q2252810'],   // Santa María del Fiore · Piazza del Duomo (37 m)
    ['Q191739', 'Q3699556'],   // Santa María del Fiore · Cúpula de Santa María del Fiore (98 m)
    ['Q51252', 'Q913058'],   // Galería Uffizi · Corredor vasariano (116 m)
    ['Q271928', 'Q208633'],   // Palazzo Vecchio · Ponte Vecchio (285 m)
    ['Q732511', 'Q2707802'],   // Baptisterio de San Juan · Centro histórico de Florencia (89 m)
    ['Q732511', 'Q2252810'],   // Baptisterio de San Juan · Piazza del Duomo (127 m)
    ['Q51175', 'Q2517185'],   // Iglesia de Santa María Novella · Farmacia de Santa María Novella (195 m)
    ['Q573881', 'Q856419'],   // Basílica de San Lorenzo de Florencia · Biblioteca Laurenciana (64 m)
    ['Q573881', 'Q1357573'],   // Basílica de San Lorenzo de Florencia · Capilla de los Médici (66 m)
    ['Q573881', 'Q978994'],   // Basílica de San Lorenzo de Florencia · Piazza San Lorenzo (82 m)
    ['Q849846', 'Q839746'],   // Plaza de la Señoría · Loggia della Signoria (58 m)
    ['Q2707802', 'Q2252810'],   // Centro histórico de Florencia · Piazza del Duomo (42 m)
    ['Q1140023', 'Q2252810'],   // Campanario de Giotto · Piazza del Duomo (61 m)
    ['Q1042634', 'Q1996075'],   // Iglesia de Santa María del Carmine · Capilla Brancacci (7 m)
    ['Q1062114', 'Q545578'],   // Iglesia de la Santa Trinidad de Florencia · Puente Santa Trinidad (144 m)
    ['Q1200696', 'Q2252810'],   // Museo dell'Opera del Duomo · Piazza del Duomo (62 m)
    ['Q1200696', 'Q3699556'],   // Museo dell'Opera del Duomo · Cúpula de Santa María del Fiore (0 m)
    ['Q3382259', 'Q2941087'],   // Piazza San Marco · Casino Mediceo di San Marco (135 m)
    ['Q3506938', 'Q3763846'],   // Palazzo Mozzi · Giardino Bardini (7 m)
  ],
  budapest: [   // Budapest
    ['Q299973', 'Q840886'],   // Plaza de los Héroes · Museo de Bellas Artes de Budapest (116 m)
    ['Q920826', 'Q6433434'],   // Plaza Kossuth · Monumento a Kossuth (135 m)
    ['Q897556', 'Q958750'],   // Müpa · Ludwig Múzeum – Kortárs Művészeti Múzeum (43 m)
  ],
  estambul: [   // Estambul
    ['Q911734', 'Q1818005'],   // Palacio de Yıldız · Parque de Yıldız (392 m)
    ['Q911734', 'Q3394745'],   // Palacio de Yıldız · Torre del Reloj de Yıldız (120 m)
    ['Q1247291', 'Q853029'],   // Foro de Teodosio · Torre de Beyazıt (354 m)
    ['Q853029', 'Q6043077'],   // Torre de Beyazıt · Beyazıt (345 m)
  ],
  edimburgo: [   // Edimburgo
    ['Q505950', 'Q2640532'],   // Palacio de Holyrood · Parque de Holyrood (332 m)
    ['Q980646', 'Q1548664'],   // Princes Street Gardens · Princes Street (192 m)
    ['Q2033510', 'Q6941127'],   // The Mound · Museum on the Mound (143 m)
    ['Q2876448', 'Q17570789'],   // Cementerio Greyfriars · Greyfriars Bobby Fountain (87 m)
    ['Q3752968', 'Q17570789'],   // George IV Bridge · Greyfriars Bobby Fountain (149 m)
  ],
  atenas: [   // Atenas
    ['Q395367', 'Q2118071'],   // Ágora de Atenas · Templo de Afrodita Urania (143 m)
  ],
  sevilla: [   // Sevilla
    ['Q2665595', 'Q2162366'],   // Palacio de San Telmo · Puente de San Telmo (249 m)
    ['Q1108897', 'Q621729'],   // Basílica de Nuestra Señora de la Esperanza de la Macarena · Puerta de la Macarena (37 m)
    ['Q858907', 'Q5710444'],   // Hospital de la Santa Caridad · Atarazanas Reales de Sevilla (74 m)
    ['Q3162660', 'Q24024931'],   // Paseo de Catalina de Ribera y Jardines de Murillo · Monumento a Cristóbal Colón (7 m)
  ],
  oporto: [   // Oporto
    ['Q18642', 'Q20986654'],   // Iglesia de los Clérigos · Torre de los Clérigos (55 m)
    ['Q10306385', 'Q127708'],   // Jardines del Palacio de Cristal · Capilla del Rey Carlos Alberto (117 m)
  ],
  copenhague: [   // Copenhague
    ['Q214619', 'Q2983172'],   // La Sirenita de Copenhague · Langelinie (62 m)
    ['Q206101', 'Q1898947'],   // Castillo de Rosenborg · Jardines del castillo de Rosenborg (120 m)
    ['Q923130', 'Q872947'],   // Slotsholmen · Dansk Jødisk Museum (120 m)
    ['Q1347634', 'Q4572749'],   // Strøget · Amagertorv (68 m)
    ['Q2043643', 'Q3434214'],   // Danish Design Centre · Dansk Arkitektur Center (9 m)
  ],
  estocolmo: [   // Estocolmo
    ['Q208559', 'Q3058143'],   // Palacio de Drottningholm · Teatro de Drottningholm (172 m)
    ['Q579854', 'Q1133075'],   // Gamla Stan · Catedral de San Nicolás de Estocolmo (94 m)
    ['Q579854', 'Q1968711'],   // Gamla Stan · Museo Nobel (24 m)
    ['Q579854', 'Q2164087'],   // Gamla Stan · Iglesia Alemana (104 m)
    ['Q579854', 'Q3048023'],   // Gamla Stan · Stortorget (0 m)
    ['Q579854', 'Q783848'],   // Gamla Stan · Palacio de Tessin (144 m)
    ['Q579854', 'Q4357115'],   // Gamla Stan · Finska kyrkan (100 m)
    ['Q579854', 'Q403404'],   // Gamla Stan · Palacio de Axel Oxenstierna (132 m)
    ['Q750444', 'Q1636176'],   // Palacio Real de Estocolmo · Real Armería de Suecia (79 m)
    ['Q1331646', 'Q2854887'],   // Museo Arqueológico del Mediterráneo y del Medio Oriente · Plaza Gustavo Adolfo (58 m)
  ],
  cracovia: [   // Cracovia
    ['Q638519', 'Q18820'],   // Catedral de Wawel · Castillo de Wawel (88 m)
    ['Q1143171', 'Q770631'],   // Basílica de Santa María · Plaza del Mercado (139 m)
    ['Q770631', 'Q898260'],   // Plaza del Mercado · Iglesia de San Adalberto (102 m)
    ['Q770631', 'Q1786361'],   // Plaza del Mercado · Torre del Ayuntamiento de Cracovia (58 m)
    ['Q770631', 'Q7635861'],   // Plaza del Mercado · Galeria Sztuki Polskiej XIX wieku w Sukiennicach (4 m)
    ['Q286522', 'Q11787222'],   // Fábrica de Oskar Schindler · Muzeum Sztuki Współczesnej w Krakowie (57 m)
    ['Q1363724', 'Q3394795'],   // Puerta de San Florián · Iglesia de San Florián (345 m)
  ],
  dubrovnik: [   // Dubrovnik
    ['Q931733', 'Q910661'],   // Murallas de Dubrovnik · Casco antiguo de Dubrovnik (135 m)
    ['Q3434033', 'Q3509061'],   // Iglesia de San Salvador · Vrata od Pila (6 m)
    ['Q4679200', 'Q12627206'],   // Tvrđava Revelin · Arheološki muzej (9 m)
  ],
  dublin: [   // Dublín
    ['Q3040529', 'Q3467626'],   // Dublin Writers Museum · Parnell Square (144 m)
  ],
  napoles: [   // Nápoles
    ['Q290549', 'Q3895569'],   // Museo Nacional de Capodimonte · Parque de Capodimonte (305 m)
    ['Q718774', 'Q1611116'],   // Iglesia del Gesù Nuovo · Piazza del Gesù Nuovo (61 m)
    ['Q717930', 'Q572009'],   // Basílica de Santa Maria del Carmine Maggiore · Castillo del Carmine (78 m)
    ['Q514901', 'Q3663202'],   // Basílica de Santa Maria della Sanità · Catacumbas de San Gaudioso (25 m)
    ['Q1007726', 'Q729943'],   // Galleria Umberto I · Museo del Corallo (51 m)
  ],
  granada: [   // Granada
    ['Q47476', 'Q2479372'],   // Alhambra · Monasterio de San Francisco (102 m)
    ['Q5419362', 'Q429192'],   // S.A.I. Catedral Metropolitana de la Encarnación · Capilla Real de Granada (0 m)
    ['Q5419362', 'Q9007719'],   // S.A.I. Catedral Metropolitana de la Encarnación · Iglesia del Sagrario (4 m)
    ['Q429192', 'Q9007719'],   // Capilla Real de Granada · Iglesia del Sagrario (4 m)
    ['Q5904202', 'Q3363819'],   // Casa Huerta de San Vicente · Parque Federico García Lorca (17 m)
  ],
  bruselas: [   // Bruselas
    ['Q215429', 'Q18435290'],   // Grand-Place · Casco antiguo de Bruselas (16 m)
    ['Q1101790', 'Q1395176'],   // Parque del Cincuentenario · Real museo de las Fuerzas Armadas e Historia Militar (50 m)
    ['Q1101790', 'Q5121082'],   // Parque del Cincuentenario · Museo del Cincuentenario (182 m)
    ['Q2002492', 'Q726984'],   // Iglesia de Nuestra Señora · Iglesia de Nuestra Señora de la Capilla (382 m)
    ['Q18435290', 'Q2762071'],   // Casco antiguo de Bruselas · Église Saint-Nicolas de Bruxelles (141 m)
  ],
  lucerna: [   // Lucerna
    ['Q665311', 'Q1792543'],   // Sala de Conciertos de Lucerna · Kunstmuseum de Lucerna (38 m)
  ],
  valencia: [   // Valencia
    ['Q1466926', 'Q2975344'],   // Catedral de Santa María de Valencia · Torre del Miguelete (78 m)
    ['Q1577723', 'Q2701512'],   // L'ETNO, Museu Valencià d'Etnologia · Museo de Prehistoria de Valencia (0 m)
    ['Q978306', 'Q1779244'],   // Basílica de la Virgen de los Desamparados · Plaza de la Virgen (44 m)
  ],
  tallin: [   // Tallin
    ['Q859010', 'Q171196'],   // Castillo de Toompea · Toompea (220 m)
    ['Q726803', 'Q1070298'],   // Casco histórico de Tallin · Raekoja plats (0 m)
    ['Q914562', 'Q2089605'],   // Kiek in de Kök · Muralla de Tallin (41 m)
    ['Q2089605', 'Q2089915'],   // Muralla de Tallin · Neitsitorn (11 m)
  ],
  estrasburgo: [   // Estrasburgo
    ['Q1561438', 'Q1535963'],   // Palacio Rohan · Musée des Beaux-Arts de Strasbourg (15 m)
    ['Q1561438', 'Q782003'],   // Palacio Rohan · Musée archéologique de Strasbourg (20 m)
  ],
  bolonia: [   // Bolonia
    ['Q604770', 'Q2006730'],   // Palazzo Re Enzo · Palacio del Podestà (36 m)
    ['Q634917', 'Q1478440'],   // Piazza Maggiore · Palacio de los Bancos (72 m)
    ['Q810107', 'Q2091949'],   // Basilica di Santo Stefano · Piazza Santo Stefano (41 m)
    ['Q28772011', 'Q27989760'],   // Palazzo Pepoli · Palazzo Pepoli Campogrande (96 m)
  ],
  verona: [   // Verona
    ['Q641556', 'Q1056360'],   // Arena de Verona · Piazza Bra (130 m)
    ['Q1049016', 'Q1809027'],   // Castelvecchio · Puente de Castelvecchio (105 m)
    ['Q1056360', 'Q3909325'],   // Piazza Bra · Puerta del Bra (131 m)
  ],
  bergen: [   // Bergen
    ['Q153430', 'Q4980773'],   // Bryggen · Museo de Bryggen (103 m)
    ['Q583428', 'Q3356362'],   // Fortaleza de Bergenhus · Rosenkrantztårnet (63 m)
  ],
  lavaleta: [   // La Valeta
    ['Q613619', 'Q7593616'],   // Concatedral de San Juan · Plaza de San Juan (61 m)
  ],
  zurich: [   // Zúrich
    ['Q668300', 'Q692097'],   // Museum Rietberg · Rieterpark (59 m)
  ],
  sansebastian: [   // San Sebastián
    ['Q2030934', 'Q12268644'],   // Monte Urgull · Castillo de la Mota (30 m)
    ['Q28247', 'Q12266995'],   // Santa Clara · Faro de la isla de Santa Clara (70 m)
  ],
  burdeos: [   // Burdeos
    ['Q954222', 'Q1822513'],   // Museo de Bellas Artes de Burdeos · Palais Rohan, Bordeaux (109 m)
  ],
  palermo: [   // Palermo
    ['Q588036', 'Q972315'],   // Palazzo Pretorio · Piazza Pretoria (67 m)
    ['Q1772789', 'Q3902293'],   // Iglesia de Santo Domingo · Piazza San Domenico (0 m)
  ],
  liubliana: [   // Liubliana
    ['Q1785618', 'Q1889515'],   // Iglesia de la Anunciación · Plaza Preseren (55 m)
    ['Q2033282', 'Q3666739'],   // Museo nacional de Eslovenia · Prirodoslovni muzej Slovenije (0 m)
    ['Q5160826', 'Q7314417'],   // Plaza del Congreso en Liubliana · Plaza de la República (277 m)
  ],
  varsovia: [   // Varsovia
    ['Q167566', 'Q6940852'],   // Palacio de la Cultura y la Ciencia · Muzeum Ewolucji PAN w Warszawie (0 m)
    ['Q1139084', 'Q648754'],   // Centro histórico de Varsovia · Catedral de San Juan de Varsovia (132 m)
    ['Q1139084', 'Q1798918'],   // Centro histórico de Varsovia · Kościół Matki Bożej Łaskawej w Warszawie (109 m)
    ['Q345276', 'Q345279'],   // Palacio Łazienki · Parque Łazienki (333 m)
  ],
  oslo: [   // Oslo
    ['Q644464', 'Q1781522'],   // Fortaleza de Akershus · Museo de la Resistencia Noruega (146 m)
    ['Q1782787', 'Q7061181'],   // Teatro de Christiania · Museo de Arte Contemporáneo de Noruega (7 m)
  ],
  helsinki: [   // Helsinki
    ['Q1292442', 'Q11856942'],   // Suomenlinna · Ehrensvärd-museo (100 m)
    ['Q754507', 'Q3130332'],   // Ateneum · Plaza del Ferrocarril (115 m)
    ['Q1418116', 'Q3330350'],   // Museo de Arquitectura Finlandesa · Taideteollisuusmuseo (69 m)
    ['Q322921', 'Q11884006'],   // Capilla de Kamppi · Narinkka (66 m)
    ['Q22662489', 'Q3067249'],   // Amos Rex · Amos Andersonin kotimuseo ja kappeli (6 m)
    ['Q3070485', 'Q3135324'],   // Hietalahdentori · Hietalahden kauppahalli (62 m)
    ['Q11895148', 'Q11863662'],   // Suomen valokuvataiteen museo · Hotelli- ja ravintolamuseo (9 m)
    ['Q3390709', 'Q3126107'],   // Hakaniementori · Hakaniemen kauppahalli (122 m)
  ],
  siena: [   // Siena
    ['Q1190961', 'Q2472396'],   // Palacio Comunal de Siena · Torre del Mangia (33 m)
    ['Q925549', 'Q16669882'],   // Palacio Salimbeni · Piazza Salimbeni (26 m)
    ['Q4489201', 'Q3747505'],   // Porta di Fontebranda · Fontebranda (139 m)
  ],
  riga: [   // Riga
    ['Q1026415', 'Q17318484'],   // Vecpilsēta · Līvu laukums (131 m)
    ['Q2577054', 'Q4345252'],   // Monumento a la Victoria · Parque de la Victoria (295 m)
    ['Q3409339', 'Q7587443'],   // Iglesia de San Francisco · Iglesia de Santa Catalina, Riga (1859 m)
    ['Q1368285', 'Q4343329'],   // Esplanāde · Raiņa piemineklis (59 m)
  ],
  gdansk: [   // Gdansk
    ['Q4845346', 'Q455096'],   // Narodowe Muzeum Morskie w Gdańsku · Sołdek (44 m)
    ['Q252800', 'Q10971573'],   // Pałac Opatów w Oliwie · Park Oliwski (147 m)
    ['Q30609098', 'Q11823367'],   // Muzeum Poczty Polskiej w Gdańsku · Pomnik Obrońców Poczty Polskiej w Gdańsku (55 m)
  ],
  bucarest: [   // Bucarest
    ['Q1855757', 'Q2740973'],   // Curtea Veche · Biserica Curtea Veche (85 m)
  ],
  innsbruck: [   // Innsbruck
    ['Q672833', 'Q683996'],   // Bergiselschanze · Bergisel (250 m)
  ],
  marsella: [   // Marsella
    ['Q83013', 'Q1619084'],   // Musée des Beaux-Arts de Marseille · Palacio Longchamp (52 m)
    ['Q251672', 'Q597747'],   // Castillo Borély · Parque Borély (262 m)
  ],
  kotor: [   // Kotor
    ['Q1370044', 'Q1288177'],   // Monte Lovćen · Parque nacional Lovćen (4607 m)
  ],
  pisa: [   // Pisa
    ['Q39054', 'Q1754247'],   // Torre de Pisa · Catedral de Pisa (95 m)
    ['Q750245', 'Q1754247'],   // Plaza de los Milagros · Catedral de Pisa (60 m)
    ['Q750245', 'Q1278477'],   // Plaza de los Milagros · Baptisterio de Pisa (50 m)
    ['Q750245', 'Q1031614'],   // Plaza de los Milagros · Camposanto monumental de Pisa (65 m)
  ],
  santorini: [   // Santorini (Fira)
    ['Q1655349', 'Q2613520'],   // Oia · Museum of Ancient Greek, Byzantine and Post-Byzantine Instruments (129 m)
    ['Q1655349', 'Q115222098'],   // Oia · Anastasi Church (Oia) (112 m)
  ],
  toledo: [   // Toledo
    ['Q581532', 'Q3398982'],   // Puente de Alcántara · Puerta de Alcántara (67 m)
    ['Q7258531', 'Q1112621'],   // Puerta Antigua de Bisagra · Puerta Nueva de Bisagra (92 m)
  ],
  glasgow: [   // Glasgow
    ['Q1061094', 'Q493929'],   // Museo Kelvingrove · Kelvingrove Park (306 m)
    ['Q3094799', 'Q7374157'],   // Galería de Arte Moderno de Glasgow · Royal Exchange Square (16 m)
    ['Q7592405', 'Q7592319'],   // St Andrew's Square · St Andrew's-by-the-Green (113 m)
  ],
  ginebra: [   // Ginebra
    ['Q371872', 'Q584164'],   // Monumento Internacional de la Reforma · Museo Internacional de la Reforma (249 m)
    ['Q671822', 'Q3364177'],   // Museo Ariana · Parque de Ariana (134 m)
    ['Q1119058', 'Q19824862'],   // Parc de la Perle du Lac · Musée d'histoire des sciences de la Ville de Genève (1 m)
  ],
  sorrento: [   // Sorrento
    ['Q17622423', 'osmn1729435213'],   // Basilica di Sant'Antonino · Sant'Antonino Abate (54 m)
  ],
  bilbao: [   // Bilbao
    ['Q3750901', 'Q3751925'],   // Iglesia de San Antón · Puente San Antón (38 m)
    ['Q1783240', 'Q3396530'],   // Palacio Euskalduna · Puente Euskalduna (178 m)
  ],
  turin: [   // Turín
    ['Q201902', 'Q19874'],   // Mole Antonelliana · Museo Nacional del Cine de Turín (62 m)
    ['Q19829', 'Q1062079'],   // Palacio Carignano · Museo nazionale del Risorgimento italiano (36 m)
    ['Q19830', 'Q1061804'],   // Castillo del Valentino · Parco del Valentino (68 m)
    ['Q3902294', 'Q3669736'],   // Piazza San Carlo · Chiesa di San Carlo (99 m)
  ],
  bratislava: [   // Bratislava
    ['Q938516', 'Q6188001'],   // Palacio Primacial · Kostol Najsvätejšieho Spasiteľa (9 m)
    ['Q938516', 'Q12771076'],   // Palacio Primacial · Mariánsky stĺp na Františkánskom námestí (9 m)
    ['Q1407277', 'Q848283'],   // Torre de TV de Kamzík · Kamzík (120 m)
    ['Q949192', 'Q2047055'],   // Hlavné námestie · Kutscherfeldov palác (0 m)
    ['Q949192', 'Q701982'],   // Hlavné námestie · Kaffee Mayer (0 m)
    ['Q662825', 'Q873832'],   // Pálfiho palác · Pálfiho palác (82 m)
    ['Q6188001', 'Q12771076'],   // Kostol Najsvätejšieho Spasiteľa · Mariánsky stĺp na Františkánskom námestí (0 m)
    ['Q2047055', 'Q701982'],   // Kutscherfeldov palác · Kaffee Mayer (0 m)
  ],
  manchester: [   // Mánchester
    ['Q2578415', 'Q6747527'],   // Ayuntamiento de Mánchester · Manchester Town Hall Extension (141 m)
  ],
  liverpool: [   // Liverpool
    ['Q517612', 'Q2831123'],   // Tate Liverpool · Royal Albert Dock (126 m)
    ['Q2831123', 'Q6053221'],   // Royal Albert Dock · International Slavery Museum (80 m)
    ['Q2831123', 'Q12061716'],   // Royal Albert Dock · Merseyside Maritime Museum (80 m)
    ['Q6053221', 'Q12061716'],   // International Slavery Museum · Merseyside Maritime Museum (0 m)
  ],
  heidelberg: [   // Heidelberg
    ['Q874724', 'Q1468403'],   // Kurpfälzisches Museum · Heidelberger Kunstverein (8 m)
    ['Q1595132', 'Q1930209'],   // Heiligenberg · Michaelskloster (0 m)
    ['Q1594011', 'Q1169041'],   // Casco antiguo de Heidelberg · Universitätsplatz (0 m)
  ],
  dresde: [   // Dresde
    ['Q155107', 'Q321088'],   // Zwinger · Mathematisch-Physikalischer Salon (78 m)
    ['Q167314', 'Q707407'],   // Palacio de Dresde · Grünes Gewölbe (38 m)
  ],
  colmar: [   // Colmar
    ['Q1851283', 'Q18736621'],   // Museo de Unterlinden · Place des Unterlinden (60 m)
    ['Q1237974', 'Q108057379'],   // Convento de los dominicos de Colmar · Iglesia de los dominicos de Colmar (31 m)
  ],
  luxemburgo: [   // Luxemburgo
    ['Q1966656', 'Q1414793'],   // Ville-Haute · Plaza de Armas (70 m)
  ],
  belgrado: [   // Belgrado
    ['Q2633804', 'Q1274777'],   // Plaza de la República · Stambol kapija (24 m)
  ],
  lacanea: [   // La Canea
    ['Q6505833', 'Q2826858'],   // Lazaretta · Agioi Apostoloi (0 m)
  ],
  salonica: [   // Salónica
    ['Q1258082', 'Q3891634'],   // Arco de Galerio · Palacio de Galerio (294 m)
    ['Q2331186', 'Q2613530'],   // Museo de fotografía de Salónica · Cinema Museum of Thessaloniki (6 m)
  ],
  segovia: [   // Segovia
    ['Q18194102', 'Q48330514'],   // Puerta de San Andrés · Iglesia de San Andrés (195 m)
  ],
  salamanca: [   // Salamanca
    ['Q2462558', 'Q3047420'],   // Catedral Nueva de Salamanca · Catedral Vieja de Salamanca (47 m)
    ['Q1561555', 'Q1025650'],   // Plaza Mayor de Salamanca · Café Novelty (49 m)
  ],
  girona: [   // Girona
    ['Q2261322', 'Q11694558'],   // Catedral de Santa María de Gerona · Museo de Arte de Gerona (79 m)
    ['Q11694558', 'Q11910916'],   // Museo de Arte de Gerona · Judería de Gerona (91 m)
    ['Q11694558', 'Q19593974'],   // Museo de Arte de Gerona · Barrio Viejo de Gerona (89 m)
  ],
  santiago: [   // Santiago de Compostela
    ['Q205136', 'Q3394488'],   // Catedral Basílica Metropolitana de Santiago de Compostela · Museo Catedralicio de Santiago de Compostela (65 m)
    ['Q3327474', 'Q12386144'],   // Monasterio de San Pelayo de Antealtares · Casco viejo de Santiago de Compostela (134 m)
  ],
  amalfi: [   // Amalfi
    ['Q1246201', 'osmn4401712099'],   // Duomo di Ravello · Museo Duomo (10 m)
  ],
  catania: [   // Catania
    ['Q488863', 'Q3671516'],   // San Nicolò l'Arena · Iglesia de San Nicolò l'Arena (106 m)
    ['Q3902428', 'Q3891414'],   // Piazza dell'Università · Palazzo dell'Università (59 m)
  ],
  berna: [   // Berna
    ['Q687973', 'Q688315'],   // Ciudad vieja de Berna · Catedral de Berna (126 m)
    ['Q687973', 'Q684054'],   // Ciudad vieja de Berna · St. Peter und Paul (140 m)
    ['Q687973', 'Q678445'],   // Ciudad vieja de Berna · Simsonbrunnen (14 m)
    ['Q687973', 'Q247322'],   // Ciudad vieja de Berna · Zähringerbrunnen (81 m)
    ['Q687973', 'Q6950566'],   // Ciudad vieja de Berna · Münsterplatz (100 m)
    ['Q30911', 'Q30933'],   // Palacio federal de Suiza · Bundesplatz (61 m)
  ],
  basilea: [   // Basilea
    ['Q667144', 'Q669522'],   // Spalentor · St. Johanns-Tor (935 m)
  ],
  utrecht: [   // Utrecht
    ['Q936545', 'Q3368242'],   // Catedral de San Martín · Domtoren (66 m)
  ],
  tirana: [   // Tirana
    ['Q637170', 'Q3372379'],   // Museo arqueológico nacional · Sheshi Nënë Tereza (70 m)
    ['Q473371', 'Q3699227'],   // Palacio de las Brigadas · Palacio presidencial de Tirana (1375 m)
  ],
  mikonos: [   // Míkonos (Chora)
    ['Q190210', 'Q15178241'],   // Miconos · Museo Marítimo del Egeo (76 m)
  ],
  heraclion: [   // Heraclión
    ['Q6980521', 'Q4306279'],   // Natural History Museum of Crete · Museum of Visual Arts (8 m)
  ],
  toulouse: [   // Toulouse
    ['Q3584182', 'Q3390113'],   // Église Saint-Pierre-des-Cuisines · Place Saint-Pierre (12 m)
    ['Q3584181', 'Q3390113'],   // Église Saint-Pierre des Chartreux de Toulouse · Place Saint-Pierre (93 m)
  ],
  carcasona: [   // Carcasona
    ['osmw27181953', 'osmw68352748'],   // Église Saint-Gimer · Chapelle Saint-Gimer (74 m)
    ['osmn1778934137', 'osmn9137598213'],   // La Grand Puit · Maison Hantée (9 m)
  ],
  aixenprovence: [   // Aix-en-Provence
    ['Q965780', 'osmw88613461'],   // Musée Granet · Granet XXème - Collection Planque (134 m)
  ],
  montsaintmichel: [   // Mont Saint-Michel
    ['Q651388', 'Q20883'],   // Abadía del Monte Saint-Michel · Mont Saint-Michel (7 m)
    ['Q651388', 'Q3078509'],   // Abadía del Monte Saint-Michel · Fortificaciones del Monte Saint-Michel (148 m)
    ['Q3076056', 'Q2956759'],   // Fuente de Saint-Aubert · Capilla de Saint-Aubert (0 m)
  ],
  ruan: [   // Ruan
    ['Q743548', 'Q30599793'],   // Place du Vieux-Marché · La Couronne (restaurante) (65 m)
  ],
  nantes: [   // Nantes
    ['osmw284552928', 'osmw27532467'],   // Château du Grand Blottereau · Parc du Grand Blottereau (237 m)
    ['osmn1571542382', 'osmw84704570'],   // Site Gallo Romain Saint-Lupien · Chapelle Saint-Lupien (50 m)
  ],
  lucca: [   // Lucca
    ['Q1282278', 'Q3902313'],   // Catedral de San Martín · Plaza San Martín (68 m)
    ['Q1809639', 'Q3902314'],   // Iglesia de San Miguel en Foro · Plaza de San Miguel (9 m)
  ],
  ravena: [   // Rávena
    ['osmn12956403085', 'osmn12956403086'],   // Museo Byron · Museo del Risorgimento (7 m)
  ],
  perugia: [   // Perugia
    ['Q2004573', 'Q666214'],   // Palazzo dei Priori · Collegio del Cambio (59 m)
  ],
  asis: [   // Asís
    ['Q1433207', 'osmw254854443'],   // Catedral de San Rufino · Museo diocesano e cripta di San Rufino (42 m)
  ],
  lecce: [   // Lecce
    ['Q3982369', 'osmn4142364689'],   // Teatro romano de Lecce · Museo del Teatro Romano (43 m)
  ],
  siracusa: [   // Siracusa
    ['Q3663213', 'Q3670539'],   // Catacombe di Siracusa · Chiesa di San Giovanni alle catacombe (108 m)
  ],
  coimbra: [   // Coímbra
    ['Q2351947', 'Q979100'],   // Catedral Vieja de Coímbra · Catedral Nueva de Coímbra (232 m)
    ['Q2351947', 'Q15229957'],   // Catedral Vieja de Coímbra · Casco antiguo de Coímbra (128 m)
  ],
  evora: [   // Évora
    ['Q2561983', 'Q1085296'],   // Capilla de los huesos · Iglesia de San Francisco (26 m)
    ['Q737441', 'Q8343770'],   // Templo romano de Évora · Centro Histórico de Évora (62 m)
  ],
  cadiz: [   // Cádiz
    ['Q650007', 'Q5911549'],   // Catedral de Santa Cruz de Cádiz · Iglesia de Santa Cruz (106 m)
    ['Q24022072', 'Q7572160'],   // Playa de La Caleta · Balneario de Nuestra Señora de la Palma y del Real (96 m)
  ],
  alicante: [   // Alicante
    ['Q429562', 'Q1123457'],   // Castillo de Santa Bárbara · Benacantil (111 m)
  ],
  zaragoza: [   // Zaragoza
    ['Q810684', 'Q2196869'],   // Catedral-Basílica de Nuestra Señora del Pilar de Zaragoza · Catedral del Salvador en su Epifanía de Zaragoza (330 m)
    ['Q810684', 'Q9061008'],   // Catedral-Basílica de Nuestra Señora del Pilar de Zaragoza · Plaza de Nuestra Señora del Pilar (59 m)
    ['Q810684', 'osmn1334337694'],   // Catedral-Basílica de Nuestra Señora del Pilar de Zaragoza · Museo Pilarista (8 m)
    ['Q3573686', 'osmw507920117'],   // Puerta del Carmen · Iglesia de Nuestra Señora del Carmen (139 m)
  ],
  stuttgart: [   // Stuttgart
    ['Q384841', 'Q695076'],   // Castillo Antiguo de Stuttgart · Castillo Nuevo de Stuttgart (207 m)
  ],
  bremen: [   // Bremen
    ['Q19479', 'Q884013'],   // Ayuntamiento de Bremen · Bremer Ratskeller (38 m)
    ['Q538341', 'Q873562'],   // Schnoor · Propsteikirche St. Johann (142 m)
    ['Q531367', 'Q318983'],   // Böttcherstrasse · Museo Paula Modersohn-Becker (47 m)
    ['Q1756463', 'Q1522091'],   // Iglesia de Nuestra Señora de Bremen · Unser Lieben Frauen Kirchhof (62 m)
  ],
  leipzig: [   // Leipzig
    ['Q1543522', 'Q876610'],   // Museo Grassi · Museo de Etnografía de Leipzig (59 m)
    ['Q1543522', 'Q1954665'],   // Museo Grassi · Museum für Musikinstrumente der Universität Leipzig (36 m)
    ['Q1543522', 'Q1543524'],   // Museo Grassi · Museo de Artes Aplicadas de Leipzig (57 m)
    ['Q876610', 'Q1543524'],   // Museo de Etnografía de Leipzig · Museo de Artes Aplicadas de Leipzig (7 m)
    ['Q1980313', 'Q18748122'],   // Neues Bach-Denkmal · Bach-Museum Leipzig (58 m)
    ['Q439130', 'Q18748122'],   // Altes Bach-Denkmal · Bach-Museum Leipzig (59 m)
  ],
  visby: [   // Visby
    ['Q3182302', 'Q10507692'],   // Gotlands museum · Gotlands konstmuseum (73 m)
  ],
  tampere: [   // Tampere
    ['Q1190334', 'Q961917'],   // Näsinneula · Särkänniemi (85 m)
    ['Q10502462', 'Q11896302'],   // Tampereen vanha kirkko · Keskustori (68 m)
  ],
  york: [   // York
    ['Q80637', 'Q2024016'],   // Castillo de York · Museo del Castillo de York (116 m)
  ],
  cardiff: [   // Cardiff
    ['Q3396731', 'Q2092795'],   // Bahía de Cardiff · Pierhead Building (69 m)
  ],
  potsdam: [   // Potsdam
    ['Q151330', 'Q451555'],   // Palacio de Sanssouci · Pinacoteca de Sanssouci (175 m)
    ['Q694708', 'Q301684'],   // Puente Glienicke · Palacio de Glienicke (354 m)
    ['Q702477', 'Q315105'],   // Palacio de Babelsberg · Parque Babelsberg (249 m)
    ['Q322512', 'Q438091'],   // Altes Rathaus · Alter Markt (54 m)
  ],
  tartu: [   // Tartu
    ['Q11896548', 'Q12376513'],   // Tartu Ülikooli peahoone · Tartu Ülikooli Kunstimuuseum (7 m)
  ],
  sanmarino: [   // San Marino
    ['Q1705125', 'Q25053403'],   // Palazzo Pubblico · Piazza della Libertà (38 m)
    ['Q3670091', 'Q37411608'],   // Iglesia de San Francisco · Museo della tortura (0 m)
  ],
  piran: [   // Piran
    ['Q3234894', 'Q12796379'],   // Tartinijev trg · Mestna hiša, Piran (42 m)
  ],
  zagreb: [   // Zagreb
    ['Q1637186', 'Q2501733'],   // Iglesia de San Marcos · Plaza de San Marcos (31 m)
    ['Q268151', 'Q1557929'],   // Teatro nacional de Croacia de Zagreb · Plaza de la República de Croacia (7 m)
    ['Q12061727', 'Q12643863'],   // Pabellón Meštrović · Trg žrtava fašizma (6 m)
  ],
  skopie: [   // Skopie
    ['Q3070972', 'Q7161510'],   // Plaza Macedonia · Plaza Pella (2 m)
  ],
  prizren: [   // Prizren
    ['Q1365953', 'Q3403669'],   // Monasterio de los Santos Arcángeles · Fortaleza de Višegrad (0 m)
  ],
  berat: [   // Berat
    ['Q5643755', 'Q7386768'],   // Teqeja halevite · Teqeja e Ryfaive (8 m)
  ],
  brasov: [   // Brașov
    ['Q439345', 'Q4684917'],   // Casa Sfatului din Brașov · Piața Sfatului din Brașov (45 m)
  ],
  sibiu: [   // Sibiu
    ['Q1760429', 'Q18544222'],   // Catedral Luterana de Sibiu · Monumentul lui Georg Daniel Teutsch din Sibiu (6 m)
    ['Q12742702', 'Q12723089'],   // Turnul Gros din Sibiu · Bustul împăratului Francisc I din Sibiu (0 m)
  ],
  breslavia: [   // Breslavia
    ['Q2320729', 'Q9380319'],   // Kościół Najświętszej Maryi Panny na Piasku we Wrocławiu · Wyspa Piaskowa (80 m)
    ['Q9187469', 'Q9380319'],   // Cerkiew Świętych Cyryla i Metodego we Wrocławiu · Wyspa Piaskowa (15 m)
  ],
  poznan: [   // Poznań
    ['Q2064095', 'Q7107952'],   // Catedral de Poznań · Ostrów Tumski (6 m)
    ['Q53211', 'Q179523'],   // Ayuntamiento de Poznań · Plaza Mayor de Poznań (43 m)
    ['osmw35273660', 'Q179523'],   // Wielkopolskie Muzeum Wojskowe · Plaza Mayor de Poznań (10 m)
    ['Q11823093', 'Q11811292'],   // Pomnik Adama Mickiewicza w Poznaniu · Park Adama Mickiewicza w Poznaniu (100 m)
  ],
  karlovyvary: [   // Karlovy Vary
    ['Q46025992', 'Q37340238'],   // Dvořákovy sady · Sadová kolonáda (62 m)
  ],
  kaunas: [   // Kaunas
    ['Q20744042', 'Q15790997'],   // Laisvės paminklas · Kauno kariljonas (2 m)
    ['Q5764923', 'Q9339017'],   // Kauno Kristaus Prisikėlimo cerkvė · Kauno Apreiškimo Švč. Dievo Motinai soboras (5 m)
  ],
};
