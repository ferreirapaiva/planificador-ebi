import type { MarcaJuicio, ParteJuicio } from './db';
import { INICIAL } from './grados';

/**
 * Banco de frases de los juicios (ver docs/GUIA_DE_ESTILO_JUICIOS.md).
 *
 * Cada frase es un predicado en minúscula, sin punto: sirve sola, después de «En Lengua, …» y después de «…, aunque …».
 * Fichas de concordancia: {o} → o/a, {lo} → lo/la, {un} → un/una, {el} → él/ella. {N} es el nombre.
 * Cada aspecto y marca necesita al menos una frase SIN fichas, para cuando no se indicó el trato (lo comprueba `npm run probar`).
 */

export const PARTES: { id: ParteJuicio; nombre: string; entradas: string[] }[] = [
  { id: 'habitos', nombre: 'Hábitos de trabajo', entradas: [''] },
  { id: 'lengua', nombre: 'Lengua', entradas: ['En Lengua, ', 'En el espacio de lengua, ', 'En el área de Lengua, '] },
  { id: 'matematica', nombre: 'Matemática', entradas: ['En Matemática, ', 'En el espacio matemático, ', 'En el área de Matemática, '] },
  { id: 'ciencias', nombre: 'Ciencias y otros espacios', entradas: ['En Ciencias, ', 'En el espacio de ciencias, '] },
  { id: 'convivencia', nombre: 'Convivencia', entradas: ['En la convivencia, ', 'En lo grupal, '] },
];

/** Las palabras para marcar cada aspecto, en el orden en que se muestran, con lo que quieren decir. */
export const MARCAS: { id: MarcaJuicio; nombre: string; significa: string }[] = [
  { id: 'destaca', nombre: 'Destacado', significa: 'Va más allá de lo esperado. En el texto aparece primero, como fortaleza.' },
  { id: 'logra', nombre: 'Logrado', significa: 'Alcanza lo esperado para este momento del año.' },
  { id: 'ascenso', nombre: 'En ascenso', significa: 'Mejoró respecto a cómo venía, aunque todavía pueda seguir creciendo.' },
  { id: 'proceso', nombre: 'En proceso', significa: 'Está cerca: lo hace en parte o con alguna ayuda.' },
  { id: 'incipiente', nombre: 'Incipiente', significa: 'Recién empieza: aparecen los primeros intentos.' },
  { id: 'descenso', nombre: 'En descenso', significa: 'Bajó respecto a cómo venía.' },
  { id: 'dificultad', nombre: 'No logrado', significa: 'Todavía no lo alcanza y necesita más apoyo. En el texto se dice con cuidado, como algo a acompañar.' },
];
/** Las que ofrece un período (las creadas antes de poder elegirlas ofrecen todas). */
export const marcasDe = (p: { criterios?: MarcaJuicio[] }) => (p.criterios?.length ? MARCAS.filter((m) => p.criterios!.includes(m.id)) : MARCAS);

/** Estas tres hablan de un recorrido y se dicen igual en cualquier aspecto. {S} es el aspecto, o varios: «la división y la geometría». */
export type MarcaDeRecorrido = 'ascenso' | 'incipiente' | 'descenso';
export const FRASES_RECORRIDO: Record<MarcaDeRecorrido, string[]> = {
  ascenso: ['ha mejorado en {S}', 'muestra avances en {S}', 'se observa un progreso en {S}'],
  incipiente: ['da sus primeros pasos en {S}', 'comienza a mostrar avances en {S}', 'sus logros son incipientes en {S}'],
  descenso: ['ha bajado su desempeño en {S}', 'muestra un descenso en {S}', 'en el último tiempo bajó su desempeño en {S}'],
};
export const esDeRecorrido = (m: MarcaJuicio): m is MarcaDeRecorrido => m in FRASES_RECORRIDO;

export type AspectoBanco = {
  id: string;
  parte: ParteJuicio;
  nombre: string;
  /** Con artículo, para nombrarlo dentro de una oración: «la fluidez lectora». */
  sustantivo: string;
  /** Grados en los que viene marcado de entrada. */
  grados: number[];
  frases: Record<Exclude<MarcaJuicio, MarcaDeRecorrido>, string[]>;
};

const TODOS = [1, 2, 3, 4, 5, 6];
/** Lo que también corresponde a Educación Inicial; lo demás se puede agregar a mano. */
const CON_INICIAL = [...INICIAL, ...TODOS];
const asp = (parte: ParteJuicio, id: string, nombre: string, sustantivo: string, grados: number[], destaca: string[], logra: string[], proceso: string[], dificultad: string[]): AspectoBanco => ({
  id, parte, nombre, sustantivo, grados, frases: { destaca, logra, proceso, dificultad },
});

export const BANCO: AspectoBanco[] = [
  /* Hábitos */
  asp('habitos', 'atencion', 'Atención', 'la atención', CON_INICIAL,
    ['mantiene una escucha atenta durante toda la jornada', 'sostiene muy bien la atención, lo que favorece sus aprendizajes'],
    ['logra concentrarse en las propuestas de clase', 'mantiene buenos períodos de atención'],
    ['ha mejorado sus períodos de atención, que seguimos fortaleciendo', 'por momentos se distrae, pero logra retomar la tarea'],
    ['todavía le cuesta sostener la atención durante las actividades', 'las distracciones aún dificultan que siga el hilo de la clase']),
  asp('habitos', 'ritmo', 'Tiempos de trabajo', 'los tiempos de trabajo', TODOS,
    ['organiza muy bien su tiempo y culmina todas las actividades', 'aprovecha los tiempos de clase y termina sus tareas con dedicación'],
    ['culmina las actividades en los tiempos esperados', 'mantiene un buen ritmo de trabajo'],
    ['culmina la mayoría de las actividades, y algunas le llevan más tiempo', 'viene mejorando su ritmo de trabajo'],
    ['necesita más tiempo del previsto para terminar las actividades', 'aún le cuesta culminar las tareas en el tiempo de clase']),
  asp('habitos', 'autonomia', 'Autonomía', 'la autonomía', CON_INICIAL,
    ['trabaja con gran autonomía y busca sus propias estrategias', 'resuelve las propuestas por su cuenta y con seguridad'],
    ['trabaja de manera autónoma', 'resuelve las tareas por su cuenta y consulta cuando lo necesita'],
    ['va ganando autonomía y suele requerir una guía previa', 'cada vez resuelve más tareas por su cuenta'],
    ['requiere acompañamiento cercano para iniciar y terminar las tareas', 'todavía necesita el apoyo docente para resolver las actividades']),
  asp('habitos', 'participacion', 'Participación oral', 'la participación oral', CON_INICIAL,
    ['realiza aportes orales que enriquecen al grupo', 'participa con entusiasmo y comparte ideas muy interesantes'],
    ['participa en clase con aportes pertinentes', 'comparte sus ideas y respeta los turnos para hablar'],
    ['se anima cada vez más a compartir sus ideas', 'participa cuando el tema es de su interés, y buscamos que lo haga con más frecuencia'],
    ['todavía le cuesta expresar sus ideas ante el grupo', 'participa poco en las instancias orales, donde sus ideas serían muy valiosas']),
  asp('habitos', 'cuadernos', 'Cuadernos y prolijidad', 'la presentación de sus cuadernos', [3, 4, 5, 6],
    ['presenta sus cuadernos con una organización destacada', 'cuida mucho la presentación de todos sus trabajos'],
    ['mantiene sus cuadernos ordenados', 'presenta sus trabajos con prolijidad'],
    ['viene mejorando la organización de sus cuadernos', 'puede mejorar la presentación de sus trabajos, y ya se notan avances'],
    ['necesita ayuda para organizar el espacio de su cuaderno', 'aún le cuesta mantener el orden en sus cuadernos']),
  asp('habitos', 'copia', 'Tiempos de copia', 'los tiempos de copia', [],
    ['copia del pizarrón con rapidez y sin omisiones', 'registra en su cuaderno todo lo trabajado, con mucha precisión'],
    ['copia del pizarrón en los tiempos esperados', 'registra en su cuaderno lo trabajado en clase'],
    ['puede mejorar sus tiempos de copia del pizarrón', 'viene mejorando sus tiempos de copia'],
    ['la copia del pizarrón aún le lleva mucho tiempo', 'necesita apoyo para completar lo que copia del pizarrón']),
  asp('habitos', 'domiciliarias', 'Tareas domiciliarias', 'las tareas domiciliarias', [],
    ['cumple con todas las tareas domiciliarias y suma aportes propios', 'trae siempre sus tareas, muy completas'],
    ['cumple con las tareas domiciliarias', 'trae sus tareas domiciliarias en fecha'],
    ['cumple con parte de las tareas domiciliarias', 'viene mejorando el cumplimiento de las tareas domiciliarias'],
    ['aún no logra cumplir con regularidad las tareas domiciliarias', 'necesita más constancia con las tareas domiciliarias']),

  /* Lengua */
  asp('lengua', 'lectoescritura', 'Lectoescritura inicial', 'la lectoescritura', [1, 2],
    ['lee y escribe textos breves con mucha seguridad', 'muestra un avance notable en la lectura y en la escritura'],
    ['lee y escribe palabras y enunciados cortos por su cuenta', 'reconoce la relación entre letras y sonidos al leer y al escribir'],
    ['avanza en la adquisición de la lectoescritura y ya lee palabras cortas', 'comienza a unir los sonidos de las letras para leer palabras'],
    ['está comenzando a reconocer las letras y sus sonidos, con apoyo constante', 'necesita acompañamiento para relacionar cada letra con su sonido']),
  asp('lengua', 'fluidez', 'Fluidez lectora', 'la fluidez lectora', TODOS,
    ['su lectura es fluida y expresiva', 'lee con muy buena fluidez y entonación'],
    ['lee con fluidez', 'su lectura es clara y fluida'],
    ['su lectura ha adquirido mayor fluidez y seguimos trabajando en ella', 'ha mejorado sus tiempos de lectura y se anima a darle más expresividad'],
    ['la lectura aún le requiere un gran esfuerzo', 'su lectura todavía es pausada, lo que dificulta la comprensión']),
  asp('lengua', 'comprension', 'Comprensión lectora', 'la comprensión lectora', TODOS,
    ['comprende textos variados y deduce información que no está dicha', 'interpreta con profundidad lo que lee'],
    ['comprende los textos que lee', 'demuestra una buena comprensión lectora'],
    ['reconoce la información explícita y seguimos trabajando con la que hay que deducir', 'comprende textos sencillos, y en los más complejos suele solicitar ayuda'],
    ['aún le cuesta comprender lo que lee por su cuenta', 'necesita acompañamiento para comprender textos y consignas']),
  asp('lengua', 'lectura-otros', 'Leer ante otros', 'la lectura ante sus pares', [],
    ['disfruta de leer para sus pares y lo hace con gran soltura', 'comparte sus lecturas con el grupo con mucha seguridad'],
    ['se anima a leer en voz alta para el grupo', 'comparte sus lecturas con sus pares'],
    ['se anima cada vez más a leer para sus pares', 'va ganando confianza al leer en voz alta'],
    ['todavía le cuesta animarse a leer en voz alta', 'necesita ganar confianza para leer ante el grupo']),
  asp('lengua', 'textos', 'Escritura de textos', 'la escritura de textos', TODOS,
    ['sus producciones escritas son extensas, claras y muy bien organizadas', 'escribe textos coherentes, con ideas propias y buen vocabulario'],
    ['escribe textos coherentes y acordes a la consigna', 'elabora producciones escritas con claridad'],
    ['escribe textos coherentes pero breves, y trabajamos para que amplíe sus ideas', 'sus enunciados son cada vez más extensos y seguimos trabajando en su organización'],
    ['necesita acompañamiento para organizar sus ideas al escribir', 'aún le cuesta expresar sus ideas por escrito con claridad']),
  asp('lengua', 'puntuacion', 'Mayúsculas y puntuación', 'el uso de mayúsculas y puntuación', [3, 4],
    ['utiliza con precisión las mayúsculas y los signos de puntuación', 'puntúa sus textos con mucho cuidado'],
    ['utiliza adecuadamente mayúsculas y puntos', 'aplica las reglas de puntuación trabajadas'],
    ['está incorporando el uso de mayúsculas y signos de puntuación', 'al releer sus textos logra corregir mayúsculas y puntuación'],
    ['necesita recordatorios para usar mayúsculas y signos de puntuación', 'aún omite mayúsculas y signos de puntuación en sus textos']),
  asp('lengua', 'segmentacion', 'Separación de palabras y omisiones', 'la separación de palabras', [2],
    ['escribe con las palabras bien separadas y completas', 'su escritura es completa y muy clara'],
    ['separa correctamente las palabras al escribir', 'escribe palabras completas, sin omitir letras'],
    ['escribe cada vez con menos omisiones de letras', 'avanza en la separación de las palabras al escribir'],
    ['todavía omite o confunde letras al escribir', 'necesita apoyo para separar las palabras al escribir']),
  asp('lengua', 'ortografia', 'Ortografía', 'la ortografía', [5, 6],
    ['cuida mucho su ortografía y revisa lo que escribe', 'demuestra un excelente manejo de las reglas ortográficas'],
    ['aplica las reglas ortográficas trabajadas', 'mantiene un buen uso de la ortografía'],
    ['seguimos trabajando en el uso de las reglas ortográficas', 'mejora su ortografía cuando relee sus producciones'],
    ['necesita acompañamiento para aplicar las reglas ortográficas', 'la ortografía aún le presenta dificultades']),
  asp('lengua', 'letra', 'Tipos de letra', 'el manejo de los tipos de letra', [],
    ['lee y escribe con soltura en distintos tipos de letra', 'maneja con seguridad la cursiva y la imprenta'],
    ['reconoce y utiliza distintos tipos de letra', 'su letra es clara y legible'],
    ['avanza en la lectura de la imprenta minúscula', 'su letra es cada vez más clara'],
    ['la lectura de la imprenta minúscula le requiere un mayor esfuerzo', 'aún confunde algunas letras al leer y escribir']),

  /* Matemática */
  asp('matematica', 'numeracion', 'Numeración', 'la numeración', [1, 2, 3],
    ['demuestra un excelente dominio de la serie numérica', 'compone, compara y ordena números con mucha seguridad'],
    ['reconoce y ordena los números trabajados', 'presenta un buen dominio de la numeración'],
    ['avanza en el reconocimiento de la serie numérica', 'va afianzando la lectura y escritura de números'],
    ['necesita apoyo para reconocer y ordenar los números', 'la serie numérica aún le presenta dificultades']),
  asp('matematica', 'suma-resta', 'Suma y resta', 'la suma y la resta', [1, 2, 3],
    ['resuelve sumas y restas con rapidez y explica cómo lo hizo', 'domina la suma y la resta con total autonomía'],
    ['resuelve sumas y restas de manera autónoma', 'realiza sumas y restas correctamente'],
    ['resuelve sumas y restas con material concreto y va ganando seguridad', 'avanza en la resolución de sumas y restas'],
    ['necesita material concreto y acompañamiento para sumar y restar', 'la suma y la resta aún le presentan dificultades']),
  asp('matematica', 'multiplicacion', 'Multiplicación', 'la multiplicación', [3, 4],
    ['resuelve multiplicaciones con seguridad y explica sus procedimientos', 'domina la multiplicación con total autonomía'],
    ['resuelve multiplicaciones de manera autónoma', 'se ha afianzado en la multiplicación'],
    ['se está apropiando del procedimiento de la multiplicación', 'avanza en la multiplicación y suele requerir una guía previa'],
    ['aún requiere apoyo para resolver multiplicaciones', 'la multiplicación todavía le presenta dificultades']),
  asp('matematica', 'division', 'División', 'la división', [4, 5, 6],
    ['resuelve divisiones con seguridad y explica cómo las hizo', 'domina la división con total autonomía'],
    ['ha logrado resolver divisiones de manera autónoma', 'comprende y aplica el procedimiento de la división'],
    ['se está apropiando del procedimiento de la división', 'está próxim{o} a resolver divisiones por su cuenta', 'avanza en la división y suele requerir una guía previa'],
    ['aún requiere apoyo para resolver divisiones', 'la división todavía le presenta dificultades']),
  asp('matematica', 'fracciones', 'Fracciones y decimales', 'las fracciones y los decimales', [5, 6],
    ['compara y opera con fracciones y decimales con mucha seguridad', 'explica con claridad cómo trabaja con fracciones y decimales'],
    ['comprende y utiliza fracciones y decimales', 'representa y compara fracciones correctamente'],
    ['avanza en la comprensión de las fracciones y los decimales', 'representa fracciones sencillas y seguimos trabajando para compararlas'],
    ['necesita apoyo para representar y comparar fracciones', 'las fracciones aún le presentan dificultades']),
  asp('matematica', 'calculo-mental', 'Cálculo mental', 'el cálculo mental', [],
    ['demuestra gran agilidad en el cálculo mental', 'calcula mentalmente con rapidez y precisión'],
    ['realiza cálculos mentales adecuados', 'utiliza estrategias propias de cálculo mental'],
    ['va incorporando estrategias de cálculo mental', 'avanza en el cálculo mental con números sencillos'],
    ['necesita apoyo para calcular mentalmente', 'el cálculo mental aún le presenta dificultades']),
  asp('matematica', 'problemas', 'Resolución de problemas', 'la resolución de problemas', TODOS,
    ['resuelve problemas con estrategias propias y las explica con claridad', 'enfrenta los problemas con confianza y justifica sus respuestas'],
    ['comprende y resuelve situaciones problema', 'elige estrategias adecuadas para resolver problemas'],
    ['resuelve problemas cuando los analizamos en conjunto', 'suele requerir ayuda para interpretar algunas situaciones problema'],
    ['aún le cuesta comprender qué se pregunta en las situaciones problema', 'necesita acompañamiento para interpretar y resolver problemas']),
  asp('matematica', 'geometria', 'Geometría e instrumentos', 'la geometría', [3, 4, 5, 6],
    ['maneja con precisión los instrumentos de geometría', 'construye y clasifica figuras con mucha seguridad'],
    ['hace un buen uso de los instrumentos de geometría', 'reconoce y construye las figuras trabajadas'],
    ['mejora en el uso de los instrumentos de geometría, con algo de guía', 'construye figuras y seguimos trabajando en su clasificación'],
    ['necesita ayuda para manejar los instrumentos de geometría', 'el uso de la regla y el compás aún le presenta dificultades']),

  /* Ciencias */
  asp('ciencias', 'interes', 'Interés y curiosidad', 'el interés por las ciencias', CON_INICIAL,
    ['demuestra una gran curiosidad y propone temas para investigar', 'se involucra con entusiasmo y formula preguntas muy interesantes'],
    ['muestra interés por los temas trabajados', 'disfruta de las propuestas y participa en ellas'],
    ['se interesa cada vez más por los temas trabajados', 'participa en las propuestas que despiertan su curiosidad'],
    ['todavía le cuesta involucrarse en las propuestas', 'necesita una invitación especial para sumarse a las actividades']),
  asp('ciencias', 'relacionar', 'Comprender y relacionar contenidos', 'la comprensión de los contenidos de ciencias', TODOS,
    ['relaciona contenidos y elabora reflexiones propias', 'demuestra un gran dominio de los conceptos trabajados'],
    ['comprende y relaciona los contenidos trabajados', 'explica los conceptos trabajados con sus palabras'],
    ['comprende las ideas principales y seguimos trabajando para relacionarlas', 'avanza en la comprensión de los conceptos trabajados'],
    ['necesita apoyo para comprender los conceptos trabajados', 'aún le cuesta relacionar los contenidos entre sí']),
  asp('ciencias', 'informacion', 'Buscar información', 'la búsqueda de información', [],
    ['aporta al aula información que enriquece los temas', 'busca, selecciona y comparte información con mucho criterio'],
    ['trae información adecuada sobre los temas trabajados', 'busca información y la comparte con el grupo'],
    ['comienza a buscar información por su cuenta', 'busca información y necesita guía para seleccionarla'],
    ['requiere acompañamiento para buscar y seleccionar información', 'aún le cuesta encontrar información sobre los temas trabajados']),
  asp('ciencias', 'textos-cientificos', 'Textos científicos', 'los textos de ciencias', [],
    ['comprende y escribe textos de ciencias con vocabulario preciso', 'explica por escrito lo que aprende, con mucha claridad'],
    ['comprende los textos de ciencias trabajados', 'elabora explicaciones escritas sobre los temas trabajados'],
    ['comprende textos de ciencias sencillos y necesita ayuda con algunas palabras', 'avanza en la escritura de explicaciones sobre lo trabajado'],
    ['necesita apoyo para comprender los textos de ciencias', 'aún le cuesta explicar por escrito lo que aprendió']),
  asp('ciencias', 'proyectos', 'Proyectos y experimentos', 'el trabajo en proyectos', [],
    ['tiene un papel muy activo en los proyectos y experimentos', 'aporta ideas valiosas en cada proyecto'],
    ['participa activamente en los proyectos y experimentos', 'colabora en los proyectos del grupo'],
    ['participa en los proyectos cada vez con más compromiso', 'se va integrando al trabajo en proyectos'],
    ['necesita acompañamiento para sostener su tarea en los proyectos', 'aún le cuesta integrarse al trabajo en proyectos']),

  /* Convivencia */
  asp('convivencia', 'normas', 'Normas de convivencia', 'las normas de convivencia', CON_INICIAL,
    ['respeta las normas y ayuda a mantener un buen clima de trabajo', 'es un ejemplo en el cuidado de los acuerdos del grupo'],
    ['respeta las normas de convivencia', 'cumple con los acuerdos del grupo'],
    ['avanza en la apropiación de las normas de convivencia', 'respeta los acuerdos cuando los recordamos en conjunto'],
    ['seguimos trabajando para que respete los acuerdos del grupo', 'aún le cuesta aceptar algunas normas, y al conversarlo logra reflexionar']),
  asp('convivencia', 'vinculo', 'Vínculo con sus pares', 'el vínculo con sus pares', CON_INICIAL,
    ['construye vínculos muy afectuosos y ayuda a quien lo necesita', 'su actitud solidaria favorece a todo el grupo'],
    ['mantiene un buen vínculo con sus pares', 'se integra bien en los juegos y en las actividades'],
    ['va fortaleciendo el vínculo con sus pares', 'se integra cada vez más al grupo'],
    ['necesita apoyo para integrarse con sus pares', 'aún le cuesta vincularse con sus pares, y trabajamos en ello']),
  asp('convivencia', 'equipo', 'Trabajo en equipo', 'el trabajo en equipo', INICIAL,
    ['organiza el trabajo en equipo y escucha las ideas de los demás', 'colabora con generosidad en los trabajos en equipo'],
    ['trabaja bien en equipo', 'colabora en los trabajos grupales'],
    ['se anima cada vez más a trabajar en equipo', 'participa en los equipos y aprende a escuchar otras ideas'],
    ['todavía le cuesta trabajar en equipo', 'necesita acompañamiento para acordar con otros en los trabajos grupales']),
  asp('convivencia', 'conflictos', 'Resolver conflictos', 'la resolución de conflictos', [],
    ['resuelve las diferencias con diálogo y ayuda a que otros lo hagan', 'media con respeto cuando surge un conflicto'],
    ['resuelve las diferencias mediante el diálogo', 'conversa para solucionar los conflictos'],
    ['cada vez recurre más al diálogo ante un conflicto', 'reflexiona sobre lo ocurrido cuando lo conversamos'],
    ['necesita ayuda para resolver los conflictos con diálogo', 'seguimos trabajando para que resuelva las diferencias conversando']),
  asp('convivencia', 'emociones', 'Manejo de las emociones', 'el manejo de sus emociones', INICIAL,
    ['expresa lo que siente y lo maneja con mucha madurez', 'reconoce sus emociones y las comparte con confianza'],
    ['expresa sus emociones de manera adecuada', 'logra calmarse y retomar la tarea ante una dificultad'],
    ['avanza en el manejo de sus emociones', 'logra calmarse cuando cuenta con el apoyo de un adulto'],
    ['necesita apoyo para manejar la frustración', 'aún le cuesta expresar lo que siente cuando algo no le sale']),
];
export const delBanco = (id: string) => BANCO.find((a) => a.id === id);

/** Modelos para los aspectos que agrega la docente: solo cuentan con su nombre. */
export const FRASES_PROPIAS: Record<Exclude<MarcaJuicio, MarcaDeRecorrido>, string[]> = {
  destaca: ['se destaca en este aspecto: {A}', 'muestra un desempeño destacado en lo siguiente: {A}'],
  logra: ['muestra un buen desempeño en este aspecto: {A}', 'ha logrado lo esperado en lo siguiente: {A}'],
  proceso: ['avanza en este aspecto: {A}', 'sigue afianzando lo siguiente: {A}'],
  dificultad: ['necesita más acompañamiento en este aspecto: {A}', 'aún encuentra dificultades en lo siguiente: {A}'],
};

/** Inicios: una cualidad que se completa con un detalle propio del alumno. */
export const INICIOS: { id: string; nombre: string; con: string; neutro: string }[] = [
  { id: 'solidario', nombre: 'Solidaridad', con: '{N} es {un} estudiante solidari{o}, dispuest{o} a ayudar a sus pares', neutro: '{N} demuestra una actitud solidaria con sus pares' },
  { id: 'companero', nombre: 'Compañerismo', con: '{N} es {un} gran compañer{o}', neutro: '{N} demuestra un gran compañerismo' },
  { id: 'curioso', nombre: 'Curiosidad', con: '{N} es {un} estudiante curios{o}, con ganas de entender el porqué de las cosas', neutro: 'La curiosidad acompaña a {N} en cada propuesta' },
  { id: 'participativo', nombre: 'Participación', con: '{N} se muestra participativ{o} en las propuestas de clase', neutro: '{N} participa con entusiasmo en las propuestas de clase' },
  { id: 'perseverante', nombre: 'Perseverancia', con: '{N} es {un} estudiante perseverante, que no se rinde ante las dificultades', neutro: 'La perseverancia de {N} se nota en cada desafío' },
  { id: 'creativo', nombre: 'Creatividad', con: '{N} es {un} estudiante creativ{o}, con ideas originales', neutro: '{N} aporta creatividad e ideas originales' },
  { id: 'responsable', nombre: 'Responsabilidad', con: '{N} es {un} estudiante responsable y preocupad{o} por sus aprendizajes', neutro: '{N} asume sus tareas con responsabilidad' },
  { id: 'respetuoso', nombre: 'Respeto', con: '{N} es {un} estudiante respetuos{o} con sus pares y con los adultos', neutro: '{N} trata con respeto a sus pares y a los adultos' },
  { id: 'escucha', nombre: 'Escucha', con: '{N} es {un} estudiante atent{o} a lo que dicen los demás', neutro: '{N} sabe escuchar a los demás' },
  { id: 'sensible', nombre: 'Sensibilidad', con: '{N} es {un} estudiante sensible y afectuos{o}', neutro: 'La sensibilidad de {N} se nota en el trato con los demás' },
  { id: 'alegre', nombre: 'Alegría y humor', con: '{N} contagia alegría y buen humor al grupo', neutro: '{N} contagia alegría y buen humor al grupo' },
  { id: 'esfuerzo', nombre: 'Esfuerzo', con: '{N} se esfuerza por superarse cada día', neutro: '{N} se esfuerza por superarse cada día' },
  { id: 'confianza', nombre: 'Más confianza', con: '{N} se muestra cada vez más confiad{o} en lo que puede lograr', neutro: '{N} viene ganando confianza en lo que puede lograr' },
  { id: 'compromiso', nombre: 'Más compromiso', con: '{N} se ha mostrado más comprometid{o} con su aprendizaje', neutro: '{N} viene asumiendo un mayor compromiso con su aprendizaje' },
  { id: 'reservado', nombre: 'Perfil reservado', con: '{N} es {un} estudiante reservad{o}, que observa con atención lo que sucede a su alrededor', neutro: '{N} observa con atención lo que sucede a su alrededor' },
];
/** Se arma con la marca más alta del alumno. */
export const INICIO_FORTALEZA = 'fortaleza';

/** Se leen después de «Para acompañar su proceso le ofrecemos…». `ptp`: el mismo apoyo en el proyecto personalizado. */
export const APOYOS_JUICIO: { texto: string; ptp: string }[] = [
  { texto: 'material concreto', ptp: 'material-concreto' },
  { texto: 'ejemplos resueltos como guía', ptp: 'ejemplos' },
  { texto: 'consignas más cortas y claras', ptp: 'consignas-cortas' },
  { texto: 'una consigna por vez', ptp: 'una-consigna' },
  { texto: 'menos ejercicios por hoja', ptp: 'menos-ejercicios' },
  { texto: 'más tiempo para terminar', ptp: 'mas-tiempo' },
  { texto: 'letra más grande', ptp: 'letra-grande' },
  { texto: 'evaluaciones orales o con apoyo de lectura', ptp: 'eval-oral' },
  { texto: 'un lugar cerca del pizarrón', ptp: 'lugar' },
  { texto: 'el apoyo de otro estudiante', ptp: 'companero' },
  { texto: 'pausas cortas', ptp: 'pausas' },
  { texto: 'una agenda visual de la jornada', ptp: 'agenda' },
];

export const PROXIMOS_PASOS = [
  'Leer un rato cada día en casa le dará más seguridad.',
  'Sugerimos repasar las operaciones en casa con situaciones cotidianas.',
  'Releer lo que escribe le permitirá mejorar sus producciones.',
  'Consultar sus dudas con más frecuencia favorecerá sus avances.',
  'La asistencia regular a clase favorecerá sus avances.',
  'Se valora el apoyo de la familia en su proceso de aprendizaje.',
];

type Tono = 'muy-bien' | 'bien' | 'aliento';
export const FINALES: Record<'vos' | 'tu' | 'usted', Record<Tono | 'cierre', string[]>> = {
  vos: {
    'muy-bien': ['¡Felicitaciones, seguí así!', '¡Seguí disfrutando de aprender!', '¡Excelente trabajo, seguí así!'],
    bien: ['¡Seguí trabajando así!', '¡Seguí avanzando!', '¡Seguí adelante!'],
    aliento: ['¡Seguí esforzándote, vas por buen camino!', '¡Confío en vos y en tus ganas de superarte!', '¡Seguí adelante, vos podés!'],
    cierre: ['¡Felicitaciones por el camino recorrido!', '¡Éxitos el próximo año!', '¡Seguí creciendo, éxitos!'],
  },
  tu: {
    'muy-bien': ['¡Felicitaciones, continúa así!', '¡Sigue disfrutando de aprender!', '¡Excelente trabajo, continúa así!'],
    bien: ['¡Continúa trabajando así!', '¡Sigue avanzando!', '¡Continúa avanzando así!'],
    aliento: ['¡Sigue trabajando con esfuerzo!', '¡Confío en ti y en tus ganas de superarte!', '¡Sigue adelante, tú puedes!'],
    cierre: ['¡Felicitaciones por el camino recorrido!', '¡Éxitos el próximo año!', '¡Sigue creciendo, éxitos!'],
  },
  usted: {
    'muy-bien': ['¡Felicitaciones, continúe así!', '¡Siga disfrutando de aprender!', '¡Excelente trabajo, continúe así!'],
    bien: ['¡Continúe trabajando así!', '¡Siga avanzando!', '¡Siga adelante!'],
    aliento: ['¡Siga trabajando con esfuerzo!', '¡Confío en sus ganas de superarse!', '¡Siga adelante, usted puede!'],
    cierre: ['¡Felicitaciones por el camino recorrido!', '¡Éxitos el próximo año!', '¡Siga creciendo, éxitos!'],
  },
};
