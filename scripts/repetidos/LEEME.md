# Lugares repetidos (v58.69)

Qué es: un mismo lugar podía estar dos veces en el catálogo con distinto nombre («Museo Reina Sofía» y «Museo Nacional Centro de Arte Reina
Sofía»), o tener cargado aparte algo que está adentro y se ve en la misma visita (la Capilla Sixtina y los Museos Vaticanos). El armado ponía
los dos, a veces el mismo día y a veces en días distintos.

**La regla, igual para todas las ciudades: si con visitar uno ya viste el otro, es la misma visita y se ofrece uno solo.**

Auditoría de las 250 ciudades (31/12/2026 y 1/1/2027, en tres pasadas: sección 5): 616 repetidos en 180 ciudades, en 496 grupos (56 son el mismo
lugar con otro nombre, 514 están adentro de otro y 46 no son un lugar para visitar aparte). Otros 350 pares se parecen, se miraron uno por uno y **no** son
repetidos.

**Nada se borra y nada se migra.** El repetido sigue en los datos con su número de siempre: los viajes guardados de la gente apuntan a él. Sacarlo
de los datos, o cambiar en un viaje guardado el número viejo por el que queda, necesita el OK de Franco (regla de `.claude/rules/datos.md`).

## 1. Archivos

| Archivo | Qué es | ¿Se edita a mano? |
|---|---|---|
| `lista.mjs` | Los repetidos, ciudad por ciudad: cuál queda y qué se ve con él, con la evidencia al final de la línea | **Sí** |
| `distintos.mjs` | Los pares que se parecen y no son repetidos (para no volver a mirarlos) | **Sí** |
| `detector.mjs` | Encuentra los pares que alguien tiene que mirar. Es puro y sin red. No decide nada | No por ciudad |
| `revisar.mjs` | El guion que lista los pares sin mirar | No |
| `src/lib/repetidos.js` | Las reglas de la app: qué se ve en cada viaje, qué se pide al armar, qué dice la ficha | — |
| `src/data/index.js` | Junta los repetidos al cargar una ciudad (`juntarRepetidos`) y cuando cambia el viaje (`verRepetidos`) | — |
| `src/main.js` | Lo llama al cambiar de viaje y al armar; los textos de la ficha, los buscadores y el resultado del asistente | — |
| `scripts/ciudades-build.mjs`, `ciudades-fuente.mjs` | Ponen la lista de cada ciudad en su archivo (`rep`, al armar `docs/`) | — |
| `scripts/importador/relaciones.mjs` | Lo que dice Wikidata de cada lugar: dónde está, de qué es parte, qué museo lo ocupa, otros nombres | — |
| `tests/unit/repetidos.test.mjs`, `repetidos-datos.test.mjs`, `repetidos-armado.test.mjs`, `tests/browser/t87.py` | Pruebas: las reglas, los datos, el armado de verdad y la pantalla | — |

**El motor (`autoplan.js`, `optimizer.js`, `routing.js`) no se toca**: arma con la lista de lugares de la ciudad, y los repetidos ya no están en ella.

## 2. Cómo se anota

Una línea por grupo en `lista.mjs`, en su ciudad:

```js
{ queda: 'Q…', nombre: '…', igual: { Q…: '…' }, adentro: { Q…: '…' }, noEs: { Q…: '…' }, min: 120, datosDe: 'Q…' },   // la evidencia
```

- **`queda`**: el que se sigue ofreciendo. Los números son los de `src/data/gen/<ciudad>.js`; lo escrito a mano va con su id de `src/data/manuales.js`.
  Se elige el que la gente busca y el que abarca la visita: la Acrópolis, no el Partenón. **Lo escrito a mano siempre queda: no se esconde nunca.**
- **`igual`**: el mismo lugar con otro nombre. La ficha dice «También figura como…».
- **`adentro`**: está adentro, o es el edificio de ese museo. La ficha dice «En la misma visita: …». Si es un museo con precio y el que queda figura gratis, agrega
  «(puede tener entrada aparte)» sola (`entradaAparte`): el museo ya no tiene su propia ficha con su precio.
- **`noEs`**: no es un lugar para visitar aparte: la institución que reúne museos ya cargados, un museo que cerró, un edificio que ya no existe (va con lo que
  hoy ocupa su lugar), el nombre antiguo de la ciudad. Se esconde y no se nombra en la ficha.
- **`min`**: los minutos de la visita completa, estimados, cuando la parte más larga no alcanza (o se pasa). Sin `min` vale la parte más larga sin contar
  lo de `noEs`. Nunca en un lugar escrito a mano: su tiempo no se cambia.
- **`datosDe`**: de qué parte toma el que queda el horario y el precio, con sus marcas de estimado. Es para el palacio que figuraba gratis y a toda hora y
  adentro tiene el museo que se paga. **No** va en una iglesia con un museo o un tesoro adentro (Amalfi, Tarragona, Zaragoza, Tartu, St. Andrews): a la iglesia se
  entra igual el día que el museo cierra. Y **nunca cambia un dato confirmado por uno estimado** (la prueba lo revisa): el Castillo de los duques de Bretaña, en
  Nantes, tiene confirmados el horario y la entrada gratis a su patio.
- **Sin cadenas**: el que queda en un grupo no puede estar escondido en otro, y cada repetido es de un solo grupo. La prueba lo revisa.
- El nombre va al lado de cada número para que se pueda leer; la prueba revisa que sea el del catálogo.

## 3. Qué es un repetido y qué no

**Es un repetido** lo que se ve sí o sí en la visita del que queda: las salas, patios, capillas y obras de un museo o palacio; los templos y arcos de un
sitio arqueológico con entrada única; la estatua, fuente, placa o columna adentro de una plaza, de un parque chico o de la explanada de un palacio; el museo y
el edificio que ocupa.

**No es un repetido** (se ofrecen los dos):

- **Vecinos distintos**, aunque estén pegados: la iglesia o el palacio y la plaza, el puente o la calle que llevan su nombre; la Torre China de Múnich y el
  restaurante del mismo nombre que tiene al lado.
- **Un barrio, un casco antiguo, una isla, una colina o un parque libre y lo que tienen adentro**: Retiro y sus pabellones, Sanssouci y sus palacios,
  Tibidabo y el templo, Monte Urgull y el castillo, el Park Güell y la Casa-Museo Gaudí.
- **Los museos de un mismo edificio que se visitan por separado**: el Zwinger, el Palacio de Carlos V, el Palacio Rohan de Estrasburgo (salvo el de Artes
  Decorativas, que son sus salones), la Mole y el Museo del Cine, la Schatzkammer y el Hofburg.
- **La torre, la cúpula o la cripta con su propia entrada**: Duomo, Cúpula y Campanario de Florencia; Uffizi y Corredor; las dos catedrales de Salamanca; la
  iglesia de San Vicente de Fora y el panteón de los Braganza en Lisboa; la cripta de Skałka en Cracovia; los restos romanos abajo del Domplein de Utrecht.
- **Un lugar de compras y uno para ver** («Kärntner Straße y Graben», que es de compras, y el Graben, en Viena): el armado no propone tiendas, así que el Graben se
  perdería.
- **Dos lugares con el mismo nombre en otra parte de la ciudad**, y los que Wikidata ubica mal en el mismo punto.

Ante la duda **no** se junta: dos lugares de más molestan menos que uno que falta.

De dónde sale la evidencia: la distancia, lo que dice Wikidata (etapa `relaciones` del importador) y, en los casos dudosos, la página de Wikipedia. **En
ningún caso se confirmó en el sitio oficial que sea una sola entrada** (desde el entorno de trabajo no se llega a esos sitios). Por eso la app dice «en la
misma visita», nunca «con la misma entrada», y todos los minutos llevan la marca de estimado.

## 4. Cómo se ve en la app

1. **En un viaje nuevo** los repetidos no están: ni en el armado, ni en el mapa, ni en Explorar, ni en los imprescindibles, ni en lo que se sugiere.
2. **El que queda** toma el mejor puesto de importancia de su grupo, dura la visita completa y su ficha dice qué incluye. De ese orden salen los 3
   primeros monumentos y los 3 primeros museos que el armado cuida (`src/lib/zonas.js`), y **eso no se pierde al juntar**: si un repetido era de los
   primeros museos y el que queda es un monumento (o al revés), pasa a ser el tercero de los suyos (`ordenBase`). El que le deja el lugar queda cuarto.
   Para arreglar un día que no cierra, el puesto de los demás no se corre (`cityRank`). **Un edificio que ya no existe no presta su puesto** (`prestaPuesto`): el
   Coloso es lo más conocido de Rodas, y eso no hace del fuerte del puerto lo primero para ver. Una institución o un museo que cerró sí: su colección está ahí.
3. **Buscar un repetido encuentra al que queda**: «Partenón» trae la Acrópolis, con «Incluye «Partenón»».
4. **Un viaje que ya usaba un repetido lo sigue viendo**: en sus días, favoritos, entradas, notas, paseos propios, imprescindibles y excursiones
   (`usadosDe`). Haberlo excluido no lo trae de vuelta. Si usa el gemelo y no el que queda, se ve solo el gemelo.
5. **Si algo de adentro se visita aparte** (está en un día o tiene entrada), el que lo contiene dura lo de siempre: no se cuenta dos veces.
6. **Al armar** (`buildWizard` → `loQueSeVisita`), lo que la persona eligió no se pierde y nunca se pide dos veces:
   - Pedir como imprescindible o favorito algo que está adentro es pedir la visita que lo contiene, y el resultado lo dice («Partenón» se ve en la misma visita
     que «Acrópolis de Atenas»). Un gemelo elegido se respeta; con los dos elegidos, va uno.
   - Queda como está si ya hay algo fijo de ese grupo (una entrada, un día que no se rehace), o si el conjunto se excluyó o quedó fuera de las fechas.
   - **Un favorito no pasa a un lugar que el armado no pondría** (`entraSolo`): se paga y se pidió solo lo gratuito, abre a las 15 o después, cuesta más que el tope
     del día o es de un tipo que se puso en cero. Se quedaría sin ninguno de los dos. Un imprescindible sí pasa: el armado lo pone igual. Los máximos por tipo que se
     miran son los de la ciudad de ese lugar, no los de la que está abierta (`maxDe`, en `buildWizard`).
   - **Marcar un favorito nunca hace desaparecer el lugar**: si el nombre que se eligió no puede entrar y el que queda sí, se pide el que queda.
   - **Excluir un lugar es excluirlo con todos sus nombres** (`conSusNombres`), salvo que la persona haya elegido el otro. Excluir una parte no excluye el conjunto.
   - Los favoritos guardados no se modifican.
7. Lo que se acaba de sacar de un día no desaparece de golpe del mapa: sigue hasta que se cambia de viaje o de ciudad.

Un archivo de ciudad viejo (guardado en el teléfono) no trae la lista: la ciudad se ve como antes, sin errores.

## 5. Sumar una ciudad o revisar

1. Bajar lo que dice Wikidata: en GitHub, *Actions → Importador de lugares*, etapa `relaciones <ciudad …>`. Queda en la rama `importador-datos`.
2. `git fetch origin importador-datos && git archive FETCH_HEAD raw/rel | tar -x -C <carpeta vacía>`
3. `node scripts/repetidos/revisar.mjs <ciudad …> --rel=<carpeta>/raw/rel`. Lista los pares sin mirar y sale con 1 si queda alguno. Sin `--rel` mira solo el
   nombre, el punto y la página de Wikipedia (es lo que corre la prueba): encuentra lo más obvio, no el mismo lugar cargado en dos idiomas.
4. Cada par va a `lista.mjs` (es la misma visita) o a `distintos.mjs` (no lo es).
5. `node scripts/build-docs.mjs` y las pruebas de la sección 1. Si se corre `repetidos-datos` con un par nuevo sin anotar, falla y lo nombra.
6. Mirar cómo cambian los 3 primeros monumentos y museos de la ciudad: un museo importante adentro de un edificio sube el edificio. Y el horario del que
   queda: si abre a las 15 o después, el armado no lo propone solo (regla de siempre de `autoplan.js`) y la visita desaparece de los viajes nuevos.
7. **Lo que el detector no ve** se mira a mano: lo que está a menos de 150 m de una plaza, un parque chico, un palacio o un castillo y es una estatua, una fuente, una
   puerta o una torre; y lo que ya no existe. La auditoría se hizo en tres pasadas: lo que se parece (el detector), lo que Wikidata dice que está adentro, y esto. En la
   tercera aparecieron más de cien. Los dudosos se buscaron en Wikipedia (1/1/2027) y la línea lo dice.

**La causa, arreglada.** El importador no reconocía lo escrito a mano cuando su título de Wikipedia era una redirección (`Museo_Reina_Sofía`): por eso se
cargaron dos veces diez lugares. Desde la v58.69 los compara por su número de Wikidata (`fusionar`, `scripts/importador/armar.mjs`). Lo que ya está
publicado no se saca: el informe lo lista para anotarlo acá.

## 6. Casos conocidos

- **Praga**: la Catedral de San Vito y el Callejón del Oro están escritos a mano, así que no se esconden aunque estén adentro del Castillo. Decisión de Franco pendiente.
- **Zadar**: queda el museo (la muestra de arte sacro) y no el monasterio donde está. Con el monasterio, que es un monumento, el Órgano de mar salía de los 3 primeros.
- **Un museo importante adentro de un edificio que no lo era**, siete ciudades: Ronda (Palacio de Mondragón), Timișoara (Castillo de Hunyadi), Bratislava
  (Ayuntamiento Viejo), Dresde (Palacio), Carcasona (Château Comtal), Annecy (Palais de l'Isle) y Bari (Palazzo della Provincia). El edificio es ahora
  el tercer monumento. Sin esa regla, los de Ronda, Timișoara, Bratislava y Dresde dejaban de entrar en los viajes de 2 y 3 días (medido).
- **El horario de mañana y tarde en dos reglas** («Mo-Sa 10:00-13:00; Mo-Fr 15:00-17:30»): el importador leía solo la segunda y la iglesia del Carmen de Faro
  y el Museo Zuloaga de Segovia quedaban como si abrieran a las 15 y a las 16. Arreglado en `scripts/importador/horario.mjs`; cambió 6 renglones en 5
  ciudades (también el Arqueológico de Split, que no salía nunca, y el ayuntamiento de Rothenburg).
- **Un solo horario para toda la semana**: el Centro Portugués de Fotografía de Oporto abre de 10 a 18, pero los fines de semana desde las 15; la app guarda lo
  común a todos los días (15 a 18) y el armado no lo propone solo. Antes salía por el edificio («Cadeia da Relação»), con un horario estimado. Lo mismo le
  pasa desde antes a la Catedral de Granada (domingos desde las 15). Guardar un horario por día es otro trabajo.
- **Visitas que se alargan**: 105 lugares pasan a durar la visita completa (27 minutos más en promedio; la Acrópolis, de 45 min a 2 h; la Alhambra, de 1 h 15 a
  3 h). Un viaje guardado que tenía la Acrópolis sola muestra ese día más largo: la duración sale del catálogo.
- **Visitas que duran menos que su parte más larga**: 38 grupos tienen un `min` menor a propósito (una placita con una iglesia chica estimada en una hora).
- **Un viaje guardado con una visita en un día que ahora figura cerrado**: con `datosDe`, diez lugares que se ven por fuera suman un día de cierre, el de su museo
  (el Castillo Sforzesco, los lunes; el Palacio Rohan de Estrasburgo y el de Dresde, los martes…). Si ese lugar estaba puesto ese día, al abrir el viaje pasa a
  «Visita exterior», con su aviso: es lo que la app hace desde siempre con un lugar cerrado (`fixClosed`, en `main.js`). No se pierde y se puede cambiar de día.
- **Siracusa**: queda el Teatro griego, que pasa a durar 2 horas, y no el parque arqueológico donde está (Neápolis). El parque es un «parque» y está más abajo en la
  lista: con él, la ciudad perdía uno de sus 3 primeros monumentos.
- **York**: los Jardines del Museo de York figuran como un museo de 90 minutos con precio y son un parque chico y gratis, con las ruinas de la abadía en el medio:
  se ven al visitar la abadía. El museo que hay en esos jardines (el de Yorkshire) se ofrece aparte.
- **Gratis con un museo adentro que se paga**: el Castillo de los duques de Bretaña (Nantes), las catedrales de Amalfi, Tarragona, Tartu y St. Andrews, el Palais de
  l'Isle de Annecy… Siguen gratis, que es lo que cuesta entrar al lugar, y la ficha avisa que el museo «puede tener entrada aparte». El presupuesto no lo suma.
- **Mercados navideños** de Tallin, Núremberg, Dresde y Leipzig: figuraban todo el año y quedan en su plaza. Los de Fráncfort (`Q1445063`) y Stuttgart
  (`Q1254215`) siguen: no hay una plaza cargada donde anotarlos.
- **Lugares que ya no existen y siguen cargados** porque no hay con qué juntarlos (por ejemplo, las grandes sinagogas de Varsovia, Gdańsk y Vilna): es otra
  limpieza, no un repetido.
