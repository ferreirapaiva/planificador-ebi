/**
 * Guía del «Cuaderno para leer y escribir en primero» (ANEP, ProLEE): qué se trabaja en cada página y una secuencia por lectura.
 * Solo nombra las páginas y describe las actividades con palabras propias: los cuentos, los poemas y los dibujos son de sus autores y no van en la app.
 * La relación con los contenidos del programa y las secuencias son una propuesta de la app, no del cuaderno.
 */

export type Tipo = 'conocerse' | 'escuchar' | 'silabas' | 'armar' | 'letra' | 'reconocer' | 'rimas' | 'nombres' | 'clasificar' | 'comprender' | 'describir' | 'titulo' | 'oracion' | 'saber' | 'vocab' | 'crear' | 'corregir' | 'poesia' | 'album';

/** `id`: la primera página, tal como está impresa. `cuantas`: páginas que ocupa. */
export type PaginaCuaderno = { id: string; cuantas: number; titulo: string; hace: string; tipo: Tipo; cursiva?: boolean };
export type ClaseSecuencia = { titulo: string; paginas: string[]; meta: string; inicio: string; desarrollo: string; cierre: string; materiales?: string; observar: string };
export type Lectura = { id: string; nombre: string; tipo: string; color: string; letra?: string; tema?: string; paginas: PaginaCuaderno[]; clases: ClaseSecuencia[] };

export type HojaDeLaApp = { act: string; nombre: string; tipo?: string };
type DatosTipo = { trabaja: string; contenidos: string[]; hoja?: HojaDeLaApp };
export const TIPOS_PAGINA: Record<Tipo, DatosTipo> = {
  conocerse: { trabaja: 'Presentarse', contenidos: ['le1-b1-2', 'le1-b3-3'], hoja: { act: 'caligrafia', nombre: 'Caligrafía con trazos' } },
  escuchar: { trabaja: 'Escucha y lectura', contenidos: ['le1-b2-1', 'le1-b2-3'] },
  silabas: { trabaja: 'Contar sílabas', contenidos: ['le1-b4-1'], hoja: { act: 'fonologica', nombre: 'Conciencia fonológica', tipo: 'silabas' } },
  armar: { trabaja: 'Armar palabras', contenidos: ['le1-b4-1', 'le1-b3-3'], hoja: { act: 'silabasPal', nombre: 'Sílabas y palabras' } },
  letra: { trabaja: 'Letra inicial', contenidos: ['le1-b3-3', 'le1-b2-4'], hoja: { act: 'fonologica', nombre: 'Conciencia fonológica', tipo: 'inicial' } },
  reconocer: { trabaja: 'Reconocer palabras', contenidos: ['le1-b2-2', 'le1-b3-3'], hoja: { act: 'palParecidas', nombre: 'Palabras que se confunden' } },
  rimas: { trabaja: 'Rimas', contenidos: ['le1-b4-1', 'le1-b5-3'], hoja: { act: 'fonologica', nombre: 'Conciencia fonológica', tipo: 'rima' } },
  nombres: { trabaja: 'Escribir nombres', contenidos: ['le1-b3-3'], hoja: { act: 'nombrarDib', nombre: 'Escribí lo que ves' } },
  clasificar: { trabaja: 'Clasificar palabras', contenidos: ['le1-b4-2', 'le1-b3-3'] },
  comprender: { trabaja: 'Comprensión', contenidos: ['le1-b2-3', 'le1-b2-2'], hoja: { act: 'comprension', nombre: 'Comprensión lectora' } },
  describir: { trabaja: 'Describir', contenidos: ['le1-b4-4', 'le1-b2-3'] },
  titulo: { trabaja: 'Título y tapa', contenidos: ['le1-b5-2', 'le1-b2-3'], hoja: { act: 'tapaLibro', nombre: 'Tapa del libro' } },
  oracion: { trabaja: 'Ordenar palabras', contenidos: ['le1-b4-2'], hoja: { act: 'ordenarOr', nombre: 'Ordenar oraciones y palabras' } },
  saber: { trabaja: 'Texto informativo', contenidos: ['le1-b2-1', 'le1-b2-3'] },
  vocab: { trabaja: 'Vocabulario', contenidos: ['le1-b2-3', 'le1-b4-2'], hoja: { act: 'loMismo', nombre: 'Es lo mismo que decir' } },
  crear: { trabaja: 'Inventar un texto', contenidos: ['le1-b1-2', 'le1-b2-3'] },
  corregir: { trabaja: 'Mejorar un texto', contenidos: ['le1-b4-2', 'le1-b2-1'], hoja: { act: 'corregimos', nombre: 'Corregimos entre todos' } },
  poesia: { trabaja: 'Poesía y humor', contenidos: ['le1-b1-6', 'le1-b1-3'] },
  album: { trabaja: 'Abecedario', contenidos: ['le1-b2-4', 'le1-b3-3'], hoja: { act: 'albumPal', nombre: 'Álbum de palabras' } },
};

/** En qué momento del trabajo con la lectura entra cada página. */
export const MOMENTOS: { titulo: string; tipos: Tipo[] }[] = [
  { titulo: 'Conocerse', tipos: ['conocerse'] },
  { titulo: 'Escuchar y leer', tipos: ['escuchar'] },
  { titulo: 'Jugar con las palabras', tipos: ['silabas', 'armar', 'letra', 'reconocer', 'rimas', 'nombres', 'clasificar'] },
  { titulo: 'Comprender la lectura', tipos: ['comprender', 'describir', 'titulo', 'oracion'] },
  { titulo: 'Saber más del tema', tipos: ['saber', 'vocab'] },
  { titulo: 'Escribir entre todos', tipos: ['crear', 'corregir'] },
  { titulo: 'Cierre', tipos: ['poesia'] },
  { titulo: 'Guardar palabras', tipos: ['album'] },
];

const p = (id: number, titulo: string, tipo: Tipo, hace: string, mas: { cuantas?: number; cursiva?: boolean } = {}): PaginaCuaderno => ({ id: String(id), cuantas: 1, titulo, hace, tipo, ...mas });
const c = (titulo: string, paginas: number[], meta: string, inicio: string, desarrollo: string, cierre: string, observar: string, materiales?: string): ClaseSecuencia => ({ titulo, paginas: paginas.map(String), meta, inicio, desarrollo, cierre, observar, ...(materiales ? { materiales } : {}) });

export const LECTURAS: Lectura[] = [
  {
    id: 'zorrito', nombre: 'Yo soy Zorrito', tipo: 'Para empezar', color: 'bg-agua', clases: [],
    paginas: [
      p(6, 'Conocer a Zorrito', 'conocerse', 'Conocen al personaje y qué avisa cada dibujo: escribir, leer o escuchar.'),
      p(7, 'Los amigos de Zorrito', 'conocerse', 'Escuchan quiénes son sus amigos y dónde vive.'),
      p(8, 'Me presento', 'conocerse', 'Escriben su nombre y su edad, y dibujan a sus amigos.'),
      p(9, 'Mi casa y mi familia', 'conocerse', 'Dibujan dónde viven y a las personas que quieren, y completan las frases.'),
    ],
  },
  {
    id: 'sapito', nombre: 'El sapito Glo Glo Glo', tipo: 'Poema', color: 'bg-pasto', letra: 'Mayúscula imprenta', tema: 'Los sapos',
    paginas: [
      p(11, 'Entrada a la lectura', 'escuchar', 'Escuchan una pista y anticipan cuándo aparece el personaje.'),
      p(12, 'El poema', 'escuchar', 'Escuchan la lectura y siguen el texto.', { cuantas: 2 }),
      p(14, '¿Dónde vivirá?', 'comprender', 'Completan preguntas con palabras del poema y dan su opinión.'),
      p(15, 'La que no va', 'silabas', 'Cuentan las sílabas con golpes, tachan el dibujo que tiene otra cantidad y escriben su nombre.'),
      p(16, 'Ordenar sílabas', 'armar', 'Ordenan las sílabas de cada animal y escriben su nombre.'),
      p(17, 'La letra inicial', 'letra', 'Completan la primera letra de cada nombre y lo copian.'),
      p(18, 'Palabras que se confunden', 'reconocer', 'Buscan el nombre del dibujo entre palabras parecidas.'),
      p(19, 'Contar sílabas', 'silabas', 'Pintan un círculo por sílaba y escriben otra palabra igual de larga.'),
      p(20, 'Rimas', 'rimas', 'Tachan el dibujo que no rima y escriben las palabras que riman.'),
      p(21, 'Todos al agua', 'nombres', 'Escriben el nombre de cada animal en su cartel.'),
      p(22, '¿Quién lo dijo?', 'comprender', 'Leen los globos, dibujan al animal que habla y escriben su nombre.'),
      p(23, 'El resumen', 'comprender', 'Completan un resumen del poema y lo leen en voz alta.'),
      p(24, 'El título', 'titulo', 'Reconocen el título entre otros parecidos y lo escriben en la tapa.'),
      p(25, 'Ordenar los versos', 'oracion', 'Ordenan palabras para armar preguntas del poema.'),
      p(26, 'Enciclopedia: los sapos', 'saber', 'Escuchan un texto informativo sobre los sapos.'),
      p(27, 'Es lo mismo que decir', 'vocab', 'Eligen la oración que significa lo mismo.'),
      p(28, 'Más sobre sapos', 'vocab', 'Eligen la palabra adecuada y completan con cuando, como o porque.'),
      p(29, 'Mejorar un texto', 'corregir', 'Tachan las repeticiones y dictan la nueva versión al maestro.'),
      p(30, 'La jarana de las palabras', 'poesia', 'Escuchan y dicen coplas sobre sapos.'),
    ],
    clases: [
      c('Conocemos el poema', [11, 12], 'Escuchar un poema y anticipar de qué trata.', 'Leé la pista de la entrada y anotá en el pizarrón quién creen que es el personaje.', 'Leé el poema dos veces: la primera, solo para escuchar; la segunda, siguiendo el texto con el dedo. Después, todos dicen juntos la parte que se repite.', 'Comparan lo que habían pensado con lo que dice el poema.', 'Si escucha con atención y explica qué lo ayudó a adivinar.'),
      c('¿Dónde vive el sapito?', [14, 24], 'Ubicar información del poema y reconocer su título.', 'Volvé a leer el poema y pedí que levanten la mano cuando nombre un lugar de la casa.', 'Completan las preguntas de a dos. Después buscan el título entre los parecidos y lo copian en la tapa.', 'Cada uno dice dónde cree que vive el sapito y por qué.', 'Si vuelve al poema para responder y da una razón.'),
      c('Contamos sílabas', [15, 19], 'Separar palabras en sílabas y comparar cuántas tienen.', 'Dicen su nombre con un golpe por sílaba y se agrupan según la cantidad.', 'Hacen el primer ejercicio entre todos. Los demás, de a dos: primero golpean, después pintan o tachan.', 'Buscan en el salón una palabra de dos sílabas y una de tres.', 'Si da un golpe por sílaba, con ayuda o solo.', 'objetos o dibujos para nombrar'),
      c('Armamos palabras', [16, 17], 'Formar y escribir nombres de animales a partir de sus sílabas y letras.', 'Decí las sílabas de un animal desordenadas: el grupo adivina cuál es.', 'Ordenan las sílabas en parejas, con tarjetas para mover. La letra inicial la completan solos.', 'Cada pareja lee una palabra y cuenta cómo la armó.', 'Si arma la palabra solo, con ayuda o todavía no.', 'tarjetas con sílabas'),
      c('Palabras parecidas y rimas', [18, 20], 'Mirar todas las letras de una palabra y reconocer rimas.', 'Escribí dos palabras que cambien en una letra y pregunten qué cambió.', 'Buscan cada nombre entre los parecidos y muestran en qué letra se dieron cuenta. Después dicen los dibujos en voz alta y tachan el que no rima.', 'Inventan entre todos una rima con el nombre de un animal.', 'Si lee la palabra entera o adivina por la primera letra.'),
      c('Los animales de la laguna', [21, 22], 'Escribir nombres y descubrir quién habla.', 'Jueguen a adivinar: un niño imita a un animal y los demás dicen cuál es.', 'Escriben los nombres en los carteles. Leen cada globo de a dos y conversan quién puede decir eso antes de dibujarlo.', 'Inventan un globo para otro animal y los demás adivinan.', 'Qué letras usa al escribir el nombre y qué pista lo ayudó a saber quién habla.'),
      c('Ordenamos y resumimos', [25, 23], 'Armar oraciones y contar el poema con pocas palabras.', 'Digan juntos el poema de memoria, hasta donde lleguen.', 'Ordenan las palabras de cada verso con tarjetas y las copian. Después completan el resumen y lo leen en voz alta.', 'Un voluntario cuenta el poema a otro grupo o a la familia.', 'Si la oración que arma tiene sentido y si usa los signos de pregunta.', 'tarjetas con palabras'),
      c('Aprendemos sobre los sapos', [26, 27], 'Escuchar un texto informativo y entender lo que dice.', 'Anotá qué saben de los sapos y qué quieren saber.', 'Leé el texto por partes y conversen cada una. Después eligen la oración que dice lo mismo y explican por qué la otra no.', 'Vuelven a la lista: qué respondieron y qué falta averiguar.', 'Si distingue lo que dice el texto de lo que ya sabía.'),
      c('Elegimos palabras y mejoramos un texto', [28, 29], 'Elegir palabras adecuadas y corregir un texto entre todos.', 'Digan oraciones con «porque»: una persona empieza y otra termina.', 'Completan el texto entre todos, probando cada palabra en voz alta. Después escuchan el texto con repeticiones, tachan lo que sobra y te dictan la versión nueva.', 'Leen las dos versiones y dicen cuál se entiende mejor.', 'Si propone cambios y explica para qué sirven.'),
      c('Coplas y cierre', [30], 'Disfrutar y decir coplas de memoria.', 'Leé las coplas con distintas voces: despacio, rápido, bajito.', 'En grupos chicos eligen una copla, la ensayan y le agregan gestos.', 'Hacen un recitado y cuentan qué fue lo que más les gustó de la lectura.', 'Si se anima a decirla y si se le entiende.'),
    ],
  },
  {
    id: 'violin', nombre: 'El violín perdido', tipo: 'Poema', color: 'bg-sol', letra: 'Mayúscula imprenta', tema: 'Los grillos y las cigarras',
    paginas: [
      p(31, 'Entrada a la lectura', 'escuchar', 'Escuchan una adivinanza y descubren quién perdió el violín.'),
      p(32, 'El poema', 'escuchar', 'Escuchan la lectura y siguen el texto.', { cuantas: 2 }),
      p(34, 'El instrumento perdido', 'comprender', 'Tachan los instrumentos que no se perdieron y completan la oración.'),
      p(35, '¿Quién hace qué?', 'comprender', 'Completan cada oración con el personaje que corresponde.'),
      p(36, 'Ordenar sílabas', 'armar', 'Ordenan las sílabas de cada personaje y escriben su nombre.'),
      p(37, 'La sílaba que falta', 'armar', 'Completan cada nombre con su primera sílaba y lo copian.'),
      p(38, 'La que no va', 'silabas', 'Cuentan las sílabas con golpes, tachan el animal que tiene otra cantidad y escriben su nombre.'),
      p(39, 'Tarjetas que riman', 'rimas', 'Leen palabras, las agrupan por su rima y agregan otra.'),
      p(40, 'La palabra repetida', 'reconocer', 'Buscan la palabra que está dos veces, la copian y la dibujan.'),
      p(41, 'Palabras que se confunden', 'reconocer', 'Buscan el nombre del instrumento entre palabras parecidas.'),
      p(42, 'Contar sílabas', 'silabas', 'Pintan un círculo por sílaba y escriben otra palabra igual de larga.'),
      p(43, 'Los amigos en la playa', 'nombres', 'Escriben el nombre de cada personaje en su cartel.'),
      p(44, 'Clasificar animales', 'clasificar', 'Ubican cada nombre en insectos, mamíferos, aves o peces.'),
      p(45, 'El título', 'titulo', 'Reconocen el título entre otros parecidos y lo escriben en la tapa.'),
      p(46, 'Enciclopedia: los grillos', 'saber', 'Escuchan un texto informativo sobre los grillos.'),
      p(47, 'Es lo mismo que decir', 'vocab', 'Eligen la oración que significa lo mismo.'),
      p(48, 'Más sobre cigarras', 'vocab', 'Eligen la palabra adecuada y completan con para, cuando o como.'),
      p(49, 'Mejorar un texto', 'corregir', 'Tachan las repeticiones y dictan la nueva versión al maestro.'),
      p(50, 'La jarana de las palabras', 'poesia', 'Escuchan una adivinanza, versos y coplas.'),
    ],
    clases: [
      c('Conocemos el poema', [31, 32], 'Escuchar un poema y anticipar de qué trata.', 'Leé la adivinanza por partes y anotá lo que van pensando.', 'Leé el poema dos veces. En la segunda, siguen el texto con el dedo y nombran a los personajes que aparecen.', 'Cuentan qué se perdió, quién lo busca y quién lo tiene.', 'Si escucha con atención y recuerda a los personajes.'),
      c('¿Qué se perdió?', [34, 45], 'Ubicar información del poema y reconocer su título.', 'Hagan el sonido de un instrumento: los demás adivinan cuál es.', 'Leen los nombres de los instrumentos, tachan los que no son y completan la oración. Después buscan el título y lo copian en la tapa.', 'Cuentan si alguna vez perdieron algo y cómo lo buscaron.', 'Si lee los nombres o se guía solo por el dibujo.'),
      c('Los personajes', [35, 43], 'Saber qué hace cada personaje y escribir su nombre.', 'Un niño actúa lo que hace un personaje y los demás dicen quién es.', 'Vuelven al poema para comprobar quién hace cada cosa y completan. Después escriben los nombres en los carteles de la playa.', 'Eligen un personaje y cuentan por qué les gustó.', 'Si vuelve al texto para comprobar y qué letras usa al escribir.'),
      c('Armamos palabras', [36, 37], 'Formar y escribir nombres a partir de sus sílabas.', 'Decí el nombre de un personaje sin la primera sílaba: el grupo dice cuál falta.', 'Ordenan las sílabas en parejas, con tarjetas para mover. La sílaba que falta la completan solos.', 'Cada pareja lee una palabra y cuenta cómo la armó.', 'Si arma la palabra solo, con ayuda o todavía no.', 'tarjetas con sílabas'),
      c('Contamos sílabas', [38, 42], 'Separar palabras en sílabas y comparar cuántas tienen.', 'Digan nombres de animales con un paso por sílaba.', 'Hacen el primer ejercicio entre todos y los demás de a dos: primero golpean, después pintan o tachan.', 'Ordenan los animales del poema del nombre más corto al más largo.', 'Si da un golpe por sílaba, con ayuda o solo.'),
      c('Rimas', [39], 'Reconocer palabras que terminan igual y pensar otras.', 'Decí una palabra: quien encuentra otra que rima, la dice y sigue el juego.', 'Leen las tarjetas de a dos y las agrupan por su rima. Después escriben y dibujan una palabra más para cada grupo.', 'Arman entre todos dos versos que rimen.', 'Si se fija en cómo termina la palabra y no en cómo empieza.', 'tarjetas con palabras'),
      c('Leemos con atención', [40, 41, 44], 'Mirar todas las letras de una palabra y clasificar nombres.', 'Escribí tres palabras parecidas y pedí que encuentren las diferencias.', 'Buscan la palabra repetida y el nombre de cada instrumento, y muestran en qué letra se dieron cuenta. Después ubican cada animal en su grupo y explican por qué va ahí.', 'Suman otro animal a cada grupo.', 'Si lee la palabra entera y cómo explica la clasificación.'),
      c('Aprendemos sobre los grillos', [46, 47], 'Escuchar un texto informativo y entender lo que dice.', 'Anotá qué saben de los grillos y qué quieren saber.', 'Leé el texto por partes y conversen cada una. Después eligen la oración que dice lo mismo y explican por qué la otra no.', 'Vuelven a la lista: qué respondieron y qué falta averiguar.', 'Si distingue lo que dice el texto de lo que ya sabía.'),
      c('Elegimos palabras y mejoramos un texto', [48, 49], 'Elegir palabras adecuadas y corregir un texto entre todos.', 'Digan oraciones con «para»: una persona empieza y otra termina.', 'Completan el texto entre todos, probando cada palabra en voz alta. Después escuchan el texto con repeticiones, tachan lo que sobra y te dictan la versión nueva.', 'Leen las dos versiones y dicen cuál se entiende mejor.', 'Si propone cambios y explica para qué sirven.'),
      c('Versos y cierre', [50], 'Disfrutar y decir versos de memoria.', 'Leé la adivinanza y esperá las respuestas antes de mostrar el dibujo.', 'En grupos chicos eligen unos versos, los ensayan y les ponen sonidos con el cuerpo.', 'Hacen un recitado y comparan este poema con «El sapito Glo Glo Glo».', 'Si se anima a decirlos y si se le entiende.'),
    ],
  },
  {
    id: 'venancio', nombre: 'Venancio vuela bajito', tipo: 'Cuento', color: 'bg-cielo', letra: 'Minúscula y cursiva', tema: 'Los perros',
    paginas: [
      p(51, 'Entrada a la lectura', 'escuchar', 'Escuchan una pista y anticipan qué es Venancio.'),
      p(52, 'El cuento', 'escuchar', 'Escuchan la lectura del cuento.', { cuantas: 3 }),
      p(55, '¿Quién es quién?', 'comprender', 'Escriben de qué personaje habla cada oración.'),
      p(56, 'Ordenar letras y hacer una lista', 'armar', 'Ordenan las letras para armar palabras y escriben la lista de lugares del cuento.'),
      p(57, 'Palabras que se confunden', 'reconocer', 'Buscan en cada renglón la palabra dibujada.'),
      p(58, 'Tarjetas que riman', 'rimas', 'Leen palabras, las agrupan por su rima y agregan otra.'),
      p(59, 'Contar sílabas', 'silabas', 'Pintan un círculo por sílaba y escriben otra palabra igual de larga.'),
      p(60, 'El barrio de Venancio', 'nombres', 'Escriben el nombre de cada personaje en su cartel.'),
      p(61, '¿Quién lo dijo?', 'comprender', 'Leen los globos, dibujan al personaje y escriben su nombre.', { cursiva: true }),
      p(62, 'Los comercios del barrio', 'clasificar', 'Ubican cada producto en el comercio donde se compra.'),
      p(63, 'El título', 'titulo', 'Reconocen el título entre otros parecidos y lo escriben en la tapa.'),
      p(64, '¿Cómo vuela Venancio?', 'comprender', 'Completan cómo vuela y cómo no, e inventan otra comparación.'),
      p(65, '¿Cómo aprendió a volar?', 'comprender', 'Completan los pasos en orden y leen el texto en voz alta.'),
      p(66, 'Enciclopedia: los perros', 'saber', 'Escuchan un texto informativo sobre los perros y los seres humanos.'),
      p(67, 'Es lo mismo que decir', 'vocab', 'Eligen la oración que significa lo mismo.'),
      p(68, 'Más sobre perros', 'vocab', 'Eligen la palabra adecuada y completan con cuando, y o porque.'),
      p(69, 'Mejorar un texto', 'corregir', 'Tachan las repeticiones y dictan la nueva versión al maestro.'),
      p(70, 'La jarana de las palabras', 'poesia', 'Escuchan y dicen exageraciones.'),
    ],
    clases: [
      c('Conocemos el cuento', [51, 52], 'Escuchar un cuento y anticipar de qué trata.', 'Leé la pista y el título, y anotá qué creen que es Venancio.', 'Leé el cuento completo. En la mitad, frená y preguntá qué creen que va a pasar.', 'Comparan lo que habían pensado con lo que pasó y cuentan la parte que más les gustó.', 'Si sigue la historia y anticipa con una razón.'),
      c('¿Quién es quién?', [55, 63], 'Reconocer a los personajes y el título del cuento.', 'Cuenten el cuento entre todos: cada uno agrega una parte.', 'Leen cada oración de a dos y deciden de quién habla. Si dudan, vuelven al cuento. Después buscan el título y lo copian en la tapa.', 'Dicen cómo es cada personaje con una palabra.', 'Si vuelve al cuento para comprobar.'),
      c('Armamos palabras', [56, 59], 'Formar palabras con sus letras y contar sus sílabas.', 'Mostrá las letras de una palabra corta desordenadas: el grupo la arma en el pizarrón.', 'Ordenan las letras en parejas, con letras móviles, y escriben la lista de lugares. Después golpean y pintan las sílabas.', 'Leen la lista y muestran hasta dónde llegó cada salto.', 'Si arma la palabra pensando en sus sonidos o probando.', 'letras móviles'),
      c('Palabras parecidas y rimas', [57, 58], 'Mirar todas las letras de una palabra y reconocer rimas.', 'Jueguen a cambiar una letra para formar otra palabra.', 'Buscan la palabra de cada dibujo y muestran en qué letra se dieron cuenta. Después agrupan las tarjetas por su rima.', 'Inventan una rima con el nombre de Venancio.', 'Si lee la palabra entera y reconoce cómo termina.', 'tarjetas con palabras'),
      c('Los personajes del barrio', [60, 61], 'Escribir nombres propios y descubrir quién habla.', 'Imiten la voz de un personaje: los demás dicen quién es.', 'Escriben los nombres en los carteles y conversan por qué empiezan con mayúscula. Después leen los globos y escriben quién habla, en cursiva y con el modelo a la vista.', 'Leen los globos en voz alta, cada uno con su voz.', 'Si usa la mayúscula en los nombres y cómo va con la cursiva.', 'modelo de letra cursiva'),
      c('Cómo aprendió a volar', [64, 65], 'Contar los hechos en orden y hacer comparaciones.', 'Representen con el cuerpo los saltos, del más bajo al más alto.', 'Vuelven a escuchar esa parte del cuento, completan los pasos y los leen en voz alta. Después inventan otra forma de volar.', 'Comparten las comparaciones y las juntan en un cartel.', 'Si ordena los hechos y si su comparación se entiende.', 'papel grande para el cartel'),
      c('Los comercios del barrio', [62], 'Leer nombres de productos y clasificarlos.', 'Cuenten qué comercios hay cerca de la escuela y qué se compra en cada uno.', 'Leen los productos de a dos, los ubican en su comercio y explican por qué. Después suman un producto más a cada uno.', 'Escriben entre todos una lista de compras.', 'Si lee los nombres solo y cómo explica dónde van.', 'folletos o envases'),
      c('Aprendemos sobre los perros', [66, 67], 'Escuchar un texto informativo y entender lo que dice.', 'Anotá qué saben de los perros y qué quieren saber.', 'Leé el texto por partes y conversen cada una. Después eligen la oración que dice lo mismo y explican por qué la otra no.', 'Comparan al perro del cuento con lo que cuenta la enciclopedia.', 'Si distingue un cuento de un texto que informa.'),
      c('Elegimos palabras y mejoramos un texto', [68, 69], 'Elegir palabras adecuadas y corregir un texto entre todos.', 'Digan oraciones con «cuando»: una persona empieza y otra termina.', 'Completan el texto entre todos, probando cada palabra en voz alta. Después escuchan el texto con repeticiones, tachan lo que sobra y te dictan la versión nueva.', 'Leen las dos versiones y dicen cuál se entiende mejor.', 'Si propone cambios y explica para qué sirven.'),
      c('Exageraciones y cierre', [70], 'Jugar con el lenguaje y crear exageraciones.', 'Leé las exageraciones y pedí que las dibujen con las manos.', 'En parejas inventan una: «Era un perro tan rápido, que…». La escriben como pueden y la dibujan.', 'Hacen una ronda de exageraciones y votan la más graciosa.', 'Si entiende que es una exageración y si se anima a inventar.'),
    ],
  },
  {
    id: 'castillo', nombre: 'El castillo encantado', tipo: 'Cuento', color: 'bg-lila', letra: 'Minúscula y cursiva', tema: 'Los castillos',
    paginas: [
      p(71, 'Entrada a la lectura', 'escuchar', 'Escuchan una pista y descubren quién es el héroe.'),
      p(72, 'El cuento', 'escuchar', 'Escuchan la lectura del cuento.', { cuantas: 3 }),
      p(75, '¿Qué dijo Serafín?', 'comprender', 'Completan los globos con la opción correcta.', { cursiva: true }),
      p(76, 'Las tres pruebas', 'armar', 'Ordenan las letras de cada animal y lo unen con la prueba que resolvió.'),
      p(77, 'Palabras que se confunden', 'reconocer', 'Buscan en cada renglón la palabra dibujada.'),
      p(78, 'Rimas', 'rimas', 'Tachan el dibujo que no rima y escriben las palabras que riman.'),
      p(79, '¿Quién lo dijo?', 'comprender', 'Leen los globos, dibujan al personaje y escriben su nombre.', { cursiva: true }),
      p(80, '¿Cómo es Serafín?', 'describir', 'Eligen y escriben las palabras que describen al personaje.', { cursiva: true }),
      p(81, 'El menú del castillo', 'oracion', 'Ordenan las palabras de una oración, pintan los nombres de las comidas y escriben el menú.'),
      p(82, 'Clasificar alimentos', 'clasificar', 'Ubican cada alimento en su grupo.'),
      p(83, 'El título', 'titulo', 'Reconocen el título entre otros parecidos y lo escriben en la tapa.'),
      p(84, 'El misterio de las perlas', 'crear', 'Inventan entre todos una parte del cuento, la dictan al maestro y la copian.'),
      p(85, 'El resumen', 'comprender', 'Tachan la opción incorrecta en un resumen del cuento.'),
      p(86, 'Enciclopedia: los castillos', 'saber', 'Escuchan un texto informativo y conocen las partes de un castillo.'),
      p(87, 'Es lo mismo que decir', 'vocab', 'Eligen la oración que significa lo mismo.'),
      p(88, 'Más sobre castillos', 'vocab', 'Eligen la palabra adecuada y completan con porque, además o aunque.'),
      p(89, 'Mejorar un texto', 'corregir', 'Tachan las repeticiones y dictan la nueva versión al maestro.'),
      p(90, 'La jarana de las palabras', 'poesia', 'Escuchan y cuentan chistes.'),
    ],
    clases: [
      c('Conocemos el cuento', [71, 72], 'Escuchar un cuento y anticipar de qué trata.', 'Leé la pista y pedí que armen el nombre del héroe con sus dos partes.', 'Leé el cuento completo. Antes de cada prueba, frená y preguntá quién lo podrá ayudar.', 'Cuentan entre todos el principio, lo que pasó en el medio y el final.', 'Si sigue la historia y anticipa con una razón.'),
      c('Lo que dijo Serafín', [75, 83], 'Recordar qué dice el personaje y reconocer el título.', 'Representen la parte en que Serafín defiende a los animales.', 'Vuelven a escuchar esa parte y completan los globos en cursiva, con el modelo a la vista. Después buscan el título y lo copian en la tapa.', 'Opinan si Serafín hizo bien y por qué.', 'Si vuelve al cuento para completar y cómo va con la cursiva.', 'modelo de letra cursiva'),
      c('Las tres pruebas', [76, 79], 'Armar palabras y relacionar a los personajes con lo que hacen.', 'Hagan una lista de las pruebas y de quién ayudó en cada una.', 'Ordenan las letras en parejas, con letras móviles, y unen cada animal con su prueba. Después leen los globos y escriben quién habla.', 'Cuentan por qué los animales ayudaron a Serafín.', 'Si arma la palabra pensando en sus sonidos y si explica la causa.', 'letras móviles'),
      c('Palabras parecidas y rimas', [77, 78], 'Mirar todas las letras de una palabra y reconocer rimas.', 'Jueguen a cambiar una letra para formar otra palabra.', 'Buscan la palabra de cada dibujo y muestran en qué letra se dieron cuenta. Después dicen los dibujos en voz alta y tachan el que no rima.', 'Inventan dos versos que rimen con «castillo».', 'Si lee la palabra entera y reconoce cómo termina.'),
      c('¿Cómo es Serafín?', [80], 'Describir a un personaje con palabras adecuadas.', 'Jueguen a adivinar un objeto a partir de cómo es.', 'Leen las palabras de la página y buscan en el cuento qué hizo Serafín para merecer cada una. Escriben en cursiva las que lo describen.', 'Dicen una palabra linda que describa a un compañero.', 'Si elige las palabras a partir de lo que pasó en el cuento.', 'modelo de letra cursiva'),
      c('El menú del castillo', [81, 82], 'Escribir una lista con sentido y clasificar alimentos.', 'Conversen qué es un menú y dónde vieron uno.', 'Ordenan la oración y eligen las comidas para escribir el menú. Después ubican cada alimento en su grupo y explican por qué.', 'Leen los menús y eligen uno para el banquete.', 'Si lee los nombres solo y cómo explica dónde van.', 'folletos o un menú real'),
      c('Resumimos e inventamos', [85, 84], 'Contar lo importante del cuento e inventar una parte nueva.', 'Contá el cuento con errores: el grupo te corrige.', 'Tachan lo que no pasó y leen el resumen. Después inventan entre todos cómo se perdieron las perlas y te lo dictan. Lo escribís en el pizarrón y lo copian.', 'Leen el episodio completo y le ponen un título.', 'Si aporta ideas que tienen que ver con el cuento.'),
      c('Aprendemos sobre los castillos', [86, 87], 'Escuchar un texto informativo y entender lo que dice.', 'Anotá qué saben de los castillos y qué quieren saber.', 'Leé el texto por partes y busquen en el dibujo cada parte del castillo. Después eligen la oración que dice lo mismo y explican por qué la otra no.', 'Comparan el castillo del cuento con los de verdad.', 'Si distingue un cuento de un texto que informa.'),
      c('Elegimos palabras y mejoramos un texto', [88, 89], 'Elegir palabras adecuadas y corregir un texto entre todos.', 'Digan oraciones con «aunque»: una persona empieza y otra termina.', 'Completan el texto entre todos, probando cada palabra en voz alta. Después escuchan el texto con repeticiones, tachan lo que sobra y te dictan la versión nueva.', 'Leen las dos versiones y dicen cuál se entiende mejor.', 'Si propone cambios y explica para qué sirven.'),
      c('Chistes y cierre', [90], 'Entender juegos de palabras y contarlos a otros.', 'Leé un chiste y preguntá qué palabra lo hace gracioso.', 'En parejas eligen un chiste, lo ensayan y lo cuentan. Quien quiera, trae uno de su casa.', 'Hacen una ronda de chistes y eligen la lectura del cuaderno que más les gustó.', 'Si entiende el juego de palabras y si se le entiende al contarlo.'),
    ],
  },
  {
    id: 'album', nombre: 'Álbum de palabras', tipo: 'De la A a la Z', color: 'bg-durazno', clases: [],
    paginas: [
      p(91, 'Para qué sirve el álbum', 'album', 'Conocen el álbum: guardan ahí las palabras que más les gustan, para usarlas al escribir.'),
      p(92, 'De la A a la E', 'album', 'Escriben palabras que empiezan con cada letra.'),
      p(93, 'De la F a la J', 'album', 'Escriben palabras que empiezan con cada letra.'),
      p(94, 'De la K a la O', 'album', 'Escriben palabras que empiezan con cada letra.'),
      p(95, 'De la P a la U', 'album', 'Escriben palabras que empiezan con cada letra.'),
      p(96, 'De la V a la Z', 'album', 'Escriben palabras que empiezan con cada letra y completan el álbum.'),
    ],
  },
];

const paginas = new Map(LECTURAS.flatMap((l) => l.paginas.map((x) => [x.id, { ...x, lectura: l }] as const)));
export const buscarPagina = (id: string) => paginas.get(id);
export const cuantasPaginas = (l: Lectura) => l.paginas.reduce((n, x) => n + x.cuantas, 0);
export const desdeHasta = (l: Lectura) => `${l.paginas[0].id} a ${Number(l.paginas.at(-1)!.id) + l.paginas.at(-1)!.cuantas - 1}`;

/** Los números que ocupa una página de la guía: «16», «12 y 13», «52 a 54». */
export const numeros = (x: PaginaCuaderno) => (x.cuantas === 1 ? x.id : `${x.id} ${x.cuantas === 2 ? 'y' : 'a'} ${Number(x.id) + x.cuantas - 1}`);
const juntar = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : (l[0] ?? ''));
/** «pág. 16», «pág. 16 y 17», «pág. 11, 12 y 13». */
export const textoPaginas = (ids: string[]) => {
  const l = ids.map(buscarPagina).filter((x) => !!x);
  return `pág. ${l.length === 1 ? numeros(l[0]) : juntar(l.flatMap((x) => Array.from({ length: x.cuantas }, (_, i) => String(Number(x.id) + i))))}`;
};

export const contenidosDe = (ids: string[]) => [...new Set(ids.flatMap((id) => TIPOS_PAGINA[buscarPagina(id)?.tipo ?? 'escuchar'].contenidos))];
const CONECTORES: HojaDeLaApp = { act: 'conectores', nombre: 'Conectores' };
const CURSIVA: HojaDeLaApp = { act: 'cursiva', nombre: 'Letra cursiva' };
/** Páginas con una hoja más parecida que la de su tipo. */
const HOJA_PROPIA: Record<string, HojaDeLaApp> = {
  'La que no va': { act: 'laQueNoVa', nombre: 'La que no va', tipo: 'silabas' },
  'rimas: Rimas': { act: 'laQueNoVa', nombre: 'La que no va', tipo: 'rimas' },
  '¿Quién lo dijo?': { act: 'quienDijo', nombre: '¿Quién lo dijo?' },
};
/** La dirección de una hoja, si hace falta con el nombre de un alumno y sus adaptaciones. */
export const irAHoja = (h: HojaDeLaApp, mas: Record<string, string> = {}) => `/actividades?${new URLSearchParams({ act: h.act, ...(h.tipo ? { tipo: h.tipo } : {}), ...mas })}`;
/** Dirección de la hoja de la app para seguir practicando lo de una página, si hay una. */
export const hojaDePagina = (id: string) => {
  const x = buscarPagina(id);
  if (!x) return null;
  const h = HOJA_PROPIA[x.titulo] ?? HOJA_PROPIA[`${x.tipo}: ${x.titulo}`] ?? (/^Más sobre /.test(x.titulo) ? CONECTORES : TIPOS_PAGINA[x.tipo].hoja) ?? (x.cursiva ? CURSIVA : undefined);
  return h ? { nombre: h.nombre, to: irAHoja(h) } : null;
};

/* ---------- Una página en una clase del horario ---------- */

export const ESPACIO_CUADERNO = 'Lengua Española';
export const MATERIALES_CUADERNO = 'Cuaderno para leer y escribir, lápiz';
/** «Ordenar sílabas» → «ordenar sílabas». */
const enFrase = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
export const actividadDe = (ids: string[]) => (ids.length ? `Cuaderno de 1.º, ${textoPaginas(ids)}: ${ids.map((id) => enFrase(buscarPagina(id)?.titulo ?? '')).join('; ')}` : '');
export const detalleDe = (ids: string[]) => ids.map((id) => buscarPagina(id)).filter((x) => !!x).map((x) => `${x.cuantas > 1 ? 'Páginas' : 'Página'} ${numeros(x)}: ${enFrase(x.hace)}`).join('\n');

type ConPaginas = { actividad: string; detalle: string; materiales: string; contenidos?: string[]; cuaderno?: string[] };
/** Pone o saca páginas del cuaderno en una clase. Lo que ya estaba escrito no se toca: los textos de la app solo reemplazan a los de la app. */
export function conPaginas<T extends ConPaginas>(b: T, ids: string[]): T {
  const antes = b.cuaderno ?? [];
  const viejas = antes.length ? detalleDe(antes).split('\n') : [];
  const propio = b.detalle.split('\n').filter((l) => !viejas.includes(l)).join('\n').trimEnd();
  const suActividad = b.actividad.trim() && b.actividad !== actividadDe(antes);
  const suyos = (b.contenidos ?? []).filter((x) => !contenidosDe(antes).includes(x) || contenidosDe(ids).includes(x));
  const deLaApp = b.materiales === MATERIALES_CUADERNO;
  const materiales = ids.length ? (b.materiales.includes(MATERIALES_CUADERNO) ? b.materiales : [b.materiales.trim(), MATERIALES_CUADERNO].filter(Boolean).join('\n')) : deLaApp ? '' : b.materiales;
  // Los contenidos que se sacaron a mano no vuelven: solo se suman los de las páginas recién elegidas.
  const contenidos = [...new Set([...suyos, ...contenidosDe(ids.filter((id) => !antes.includes(id)))])];
  return { ...b, actividad: suActividad ? b.actividad : actividadDe(ids), detalle: [propio, detalleDe(ids)].filter(Boolean).join('\n'), materiales, contenidos, cuaderno: ids };
}
export const ordenarPaginas = (ids: string[]) => [...ids].sort((a, b) => Number(a) - Number(b));
export const esDeLengua = (espacio: string) => /lengua|lectura|escritura/i.test(espacio) && !/ingles|inglés|extranjera|segunda/i.test(espacio);
