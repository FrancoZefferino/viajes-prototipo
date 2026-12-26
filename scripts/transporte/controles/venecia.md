# Transporte público · venecia

Datos de OpenStreetMap bajados el 2026-12-26. Generado por `scripts/transporte/generar.mjs`: no editar a mano.

- Etiqueta de los tramos: «ómnibus o barco»
- Peso: 3105 bytes (tope 30000)
- Paradas de ómnibus: 142 · 9 en el centro (no van a la app todavía)

- Tranvía: 5 estaciones · 1 líneas · 0 estaciones sin línea · 1 en el centro
- Tren: 1 estaciones · 0 líneas · 1 estaciones sin línea
- Funicular: 3 estaciones · 1 líneas · 0 estaciones sin línea
- Barco: 73 estaciones · 10 líneas · 20 estaciones sin línea · 62 en el centro

## Líneas

- Tranvía T1: 5 estaciones en 3 recorridos · de San Marco Molmenti a Orlanda San Giuliano
- Funicular PM (#e7db00): 3 estaciones en 1 recorrido · de Piazzale Roma a Tronchetto
- Barco 1: 21 estaciones en 1 recorrido · de Piazzale Roma Scomenzera a Lido Santa Maria Elisabetta
- Barco 1/: 8 estaciones en 1 recorrido · de Piazzale Roma Scomenzera a Rialto
- Barco 2: 18 estaciones en 1 recorrido · de San Zaccaria (M.V.E.) a San Marco Giardinetti
- Barco 3 (#ffa500): 7 estaciones en 1 recorrido · de Murano Colonna a Piazzale Roma Parisi
- Barco 6: 5 estaciones en 1 recorrido · de Lido Santa Maria Elisabetta a Piazzale Roma Sant'Andrea
- Barco 10: 2 estaciones en 1 recorrido · de Lido Santa Maria Elisabetta a Zattere
- Barco 14: 2 estaciones en 2 recorridos · de Lido Santa Maria Elisabetta a Lido Santa Maria Elisabetta
- Barco 20 (#8a7c93): 2 estaciones en 1 recorrido · de San Servolo a San Lazzaro
- Barco A: 8 estaciones en 1 recorrido · de Orto a San Marco Giardinetti
- Barco B: 11 estaciones en 1 recorrido · de Murano Colonna a Molino Stucky

## Saltos (¿la línea sale de la ciudad y vuelve a entrar?)

- Barco 14: entre Lido Santa Maria Elisabetta y San Zaccaria (Pietà), 2,5 km (lo normal en la línea: 0,5 km; hasta 1 paradas fuera de la ciudad) → **se corta** (si son paradas seguidas de verdad, confirmarlo en `ajustes.mjs`, «seguidas»)
- Tranvía T1: entre Orlanda San Giuliano y Piazzale Roma, 5,6 km (lo normal en la línea: 0,6 km; hasta 18 paradas fuera de la ciudad) → **se corta** (si son paradas seguidas de verdad, confirmarlo en `ajustes.mjs`, «seguidas»)

## Lo que no entró

- **barco turístico** (2):
  - estación (sin nombre)
  - estación Msc croisère Terminal
- **sin número ni nombre** (1):
  - ferry (sin nombre)
- **sin paradas en la ciudad** (16):
  - ferry 12 · ACTV Linea 12
  - ferry 13 · ACTV Linea 13
  - ferry 15 · ACTV Linea 15
  - ferry 16 · Fusina-Venezia
  - ferry 17 · Ferry Tronchetto-Lido
  - ferry 21 · ACTV Linea 21
  - ferry 22 · ACTV Linea 22 ×2
  - ferry 4.1 · ACTV Linea 4.1
  - ferry 4.2 · ACTV Linea 4.2
  - ferry 5.1 · ACTV Linea 5.1
  - ferry 5.2 · ACTV Linea 5.2
  - ferry NLN · ACTV Linea Notturno Laguna Nord
  - ferry Pula - Venezia ×2
  - ferry Βενετία- Ηγουμενίτσα - Πάτρα
- **terminal de barco sin línea** (11):
  - estación (sin nombre) ×5
  - estación Capannone
  - estación Fusina (per Zattere)
  - estación S. Giobbe
  - estación San Zaccaria (Jolanda)
  - estación Tronchetto ferry
  - estación Zattere (per Fusina)
- **tren de larga distancia o regional** (22):
  - train 52 · RV Trieste -> Venezia
  - train 52 · RV Venezia -> Trieste
  - train EC 86 · EC 86: Venedig => München
  - train EC 87 · EC 87: München => Venedig
  - train Frecciarossa · Frecciarossa: Roma => Venezia
  - train Frecciarossa · Frecciarossa: Venezia => Roma
  - train R 14 · R Udine -> Venezia S. L.
  - train R · Adria -> Venezia
  - train R · Piove di Sacco -> Venezia
  - train R · Treno regionale Padova - Venezia
  - train R · Treno regionale Venezia - Padova
  - train R12 · Train R12: Venezia => Verona
  - train R12 · Train R12: Verona => Venezia
  - train R13 · R: Portogruaro - Caorle => Venezia Santa Lucia
  - train R13 · R: Venezia Santa Lucia => Portogruaro - Caorle
  - train R225 · R Belluno -> Venezia Santa Lucia
  - train R225 · R Venezia Santa Lucia -> Belluno
  - train R232 · R Bassano del Grappa -> Venezia S.L.
  - train RV · RV Sacile -> Venezia Santa Lucia
  - train RV · RV Venezia Santa Lucia - Sacile
  - train RV55 · Train RV55: Bologna -> Venezia
  - train RV55 · Train RV55: Venezia -> Bologna
- **tren nocturno** (2):
  - train NJ 40236 · NJ 40236: Venedig => München
  - train NJ 40463 · NJ 40463: München => Venedig
- **tren sin tipo de servicio** (3):
  - train R 12 · R Verona P.N. -> Venezia S.L.
  - train R 232 · R Bassano del Grappa -> Venezia S.L.
  - train R13 · R Portogruaro Caorle -> Venezia S.L.
