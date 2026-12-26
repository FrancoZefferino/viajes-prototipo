# Transporte público · madrid

Datos de OpenStreetMap bajados el 2026-12-26. Generado por `scripts/transporte/generar.mjs`: no editar a mano.

- Etiqueta de los tramos: «metro u ómnibus»
- Peso: 9543 bytes (tope 30000)
- Paradas de ómnibus: 5114 · 1516 en el centro (no van a la app todavía)

- Metro: 199 estaciones · 15 líneas · 1 estaciones sin línea · 83 en el centro
- Tren: 32 estaciones · 10 líneas · 1 estaciones sin línea
- Teleférico: 2 estaciones · 0 líneas · 2 estaciones sin línea

## Líneas

- Metro L1 (#67c0dd): 31 estaciones en 1 recorrido · de Pinar de Chamartín a La Gavia
- Metro L2 (#fb0f0c): 20 estaciones en 1 recorrido · de Cuatro Caminos a Las Rosas
- Metro L3 (#ffdf00): 18 estaciones en 1 recorrido · de Moncloa a Villaverde Alto
- Metro L4 (#824100): 23 estaciones en 1 recorrido · de Pinar de Chamartín a Argüelles
- Metro L5 (#96bf0d): 30 estaciones en 1 recorrido · de Casa de Campo a Canillejas
- Metro L6 (#939393): 28 estaciones en 1 recorrido · de Laguna a Laguna
- Metro L7 (#ed7b24): 22 estaciones en 1 recorrido · de Arroyofresno a Las Musas
- Metro L8 (#eba6c9): 5 estaciones en 1 recorrido · de Nuevos Ministerios a Feria de Madrid
- Metro L9 (#9c3293): 22 estaciones en 1 recorrido · de Mirasierra a San Cipriano
- Metro L10 (#015396): 17 estaciones en 1 recorrido · de Begoña a Cuatro Vientos
- Metro L11 (#006400): 7 estaciones en 1 recorrido · de Plaza Elíptica a La Fortuna
- Metro ML1 (#4682b4): 6 estaciones en 1 recorrido · de Pinar de Chamartín a Blasco Ibáñez
- Metro ML2 (#660066): 12 estaciones en 1 recorrido · de Aravaca a Colonia Jardín
- Metro ML3 (#ff0000): 5 estaciones en 1 recorrido · de Cocheras a Colonia Jardín
- Metro R: 2 estaciones en 1 recorrido · de Ópera a Príncipe Pío
- Tren C-1 (#009ad5): 3 estaciones en 1 recorrido · de Madrid-Chamartín-Clara Campoamor a Valdebebas
- Tren C-2 (#008a29): 8 estaciones en 1 recorrido · de Santa Eugenia a Madrid-Chamartín-Clara Campoamor
- Tren C-2 (CIVIS) (#008a29): 2 estaciones en 1 recorrido · de Fuente de la Mora a Madrid-Chamartín-Clara Campoamor
- Tren C-3 (#8b039b): 6 estaciones en 1 recorrido · de Madrid-Chamartín-Clara Campoamor a San Cristóbal de los Ángeles
- Tren C-4 (#00289c): 6 estaciones en 1 recorrido · de Villaverde Alto a Madrid-Chamartín-Clara Campoamor
- Tren C-5 (#fab700): 13 estaciones en 1 recorrido · de Zarzaquemada a Cuatro Vientos
- Tren C-7 (#de0118): 12 estaciones en 2 recorridos · de Santa Eugenia a Ramón y Cajal
- Tren C-8a (#76777a): 9 estaciones en 1 recorrido · de Ramón y Cajal a Santa Eugenia
- Tren C-8b (#a0a0a0): 9 estaciones en 1 recorrido · de Santa Eugenia a Ramón y Cajal
- Tren C-10 (#8fbe00): 10 estaciones en 1 recorrido · de Madrid-Chamartín-Clara Campoamor a Pozuelo

## Saltos (¿la línea sale de la ciudad y vuelve a entrar?)

- Tren C-10: entre Aravaca y Madrid-Príncipe Pío, 6,4 km (lo normal en la línea: 1,9 km; hasta 8 paradas fuera de la ciudad) → seguidas, confirmado a mano: son paradas seguidas del C-10 (lo que queda afuera está más allá de Pozuelo)
- Tren C-7: entre Pozuelo y Ramón y Cajal, 10 km (lo normal en la línea: 2,5 km; hasta 12 paradas fuera de la ciudad) → **se corta** (si son paradas seguidas de verdad, confirmarlo en `ajustes.mjs`, «seguidas»)

## Lo que no entró

- **no es una estación de pasajeros** (1):
  - estación Estación de Mercancías Madrid - Abroñigal
- **sin paradas en la ciudad** (2):
  - subway L12 · Línea 12. Metrosur (Dirección Loranca - Andén 2)
  - subway L12 · Línea 12. Metrosur (Dirección Manuela Malasaña - Andén 1)
- **tren de larga distancia o regional** (41):
  - train 4134;4064 · Alvia Ferrol - Madrid
  - train 4254;4344 · Alvia Santiago - Madrid
  - train 4899;4929;4969;4909 · Alvia Madrid - Salamanca
  - train AV City Madrid-Zamora
  - train AVANT 08058 · Avant 08058 Valladolid-Campo Grande → Madrid-Chamartín
  - train AVANT 08069 · Avant 08069 Madrid-Chamartín → Valladolid-Campo Grande
  - train AVE City Zamora-Madrid
  - train AVE · AVE Madrid - Alicante
  - train AVE · AVE Madrid - Málaga
  - train AVE · AVE Madrid - Sevilla
  - train AVE · AVE Madrid - Valencia
  - train AVE · AVE Málaga - Madrid
  - train AVE · AVE Sevilla - Madrid
  - train AVE · AVE Valencia - Madrid
  - train AVE · Tren AVE: Barcelona-Sants -> Camp de Tarragona -> Lleida-Pirineus -> Zaragoza-Delicias -> Catalayu
  - train AVE · Tren AVE: Barcelona-Sants -> Madrid Puerta de Atocha
  - train AVE · Tren AVE: Madrid Puerta de Atocha -> Barcelona-Sants
  - train AVE · Tren AVE: Madrid Puerta de Atocha -> Catalayud -> Zaragoza-Delicias -> Lleida-Pirineus -> Camp de 
  - train Avant · Train Avant: Madrid -> Toledo
  - train Avant · Train Avant: Toledo -> Madrid
  - train Ferrocarril de las Delicias
  - train Iryo · Train Iryo: Barcelona-Sants → Camp de Tarragona → Zaragoza-Delicias → Madrid-Puerta de Atocha
  - train Iryo · Train Iryo: Barcelona-Sants → Madrid-Puerta de Atocha
  - train Iryo · Train Iryo: Barcelona-Sants → Zaragoza-Delicias → Madrid-Puerta de Atocha
  - train Iryo · Train Iryo: Madrid-Chamartín → Cuenca-Fernando Zóbel → València Joaquín Sorolla
  - … y 16 más
- **tren de media distancia anotado como de cercanías en OpenStreetMap** (8):
  - train Línea convencional Madrid - Zaragoza
  - train Línea convencional Zaragoza - Madrid
  - train MD 18061 · Media Distancia 18061 Madrid-Príncipe Pío → San Sebastián / Donostia
  - train MD 18063 · Media Distancia 18063 Madrid-Príncipe Pío → San Sebastián / Donostia
  - train R-1 · R-1 ×2
  - train R-20 · R-20 ×2
- **tren sin tipo de servicio** (9):
  - train Alvia 00601
  - train Alvia 00602
  - train Alvia 00605
  - train Alvia 00606
  - train Alvia 00609
  - train Alvia 00610
  - train Alvia 00800
  - train Alvia 00801
  - train Alvia 00802
