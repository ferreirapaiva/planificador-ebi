import { Link } from 'react-router-dom';
import { Icono, type NombreIcono } from '../componentes/Iconos';
import { abrirGuia } from '../componentes/GuiaInicial';

type Seccion = { icono: NombreIcono; tile: string; titulo: string; puntos: string[]; enlaces: { to: string; texto: string }[] };

const SECCIONES: Seccion[] = [
  {
    icono: 'grupo',
    tile: 'bg-menta-500 text-white',
    titulo: 'Tus grupos',
    puntos: [
      'Cargá tus grupos (Inicial 4 A, 4.º B…) con su nivel o grado, escuela y docente.',
      'Elegí con qué grupo trabajás en el botón de arriba a la derecha: la app muestra solo sus planificaciones, horarios y avance.',
      'Lo que creás sale con el grupo, la escuela y la docente ya completados.',
      'Cargá la lista de alumnos una sola vez: se usa en planillas, listas de cotejo, carnés y bingo ya con los nombres, y también en la asistencia, las evaluaciones y los juicios.',
    ],
    enlaces: [{ to: '/grupos', texto: 'Mis grupos' }],
  },
  {
    icono: 'nueva',
    tile: 'bg-blue-600 text-white',
    titulo: 'Planificaciones',
    puntos: [
      'En «Planificar» empezás algo nuevo (unidad didáctica, proyecto o secuencia), seguís lo que dejaste a medias y ves tu plan anual mes por mes. Desde ahí también se abren el plan semanal, el plan diario, los programas y el avance.',
      'Las unidades, proyectos y secuencias tienen un asistente paso a paso: qué querés lograr (criterios de logro), qué vas a enseñar, cómo sabrás que lo lograron y cómo lo vas a enseñar. Arriba ves qué pasos ya están listos, y al costado, un resumen de lo que elegiste.',
      'Con los tres primeros pasos (datos, logros y contenidos) ya tenés un borrador para usar. La evaluación y las clases pueden esperar.',
      'Descargá el resultado en Word o PDF, o imprimilo. Si marcás «Ahorrar tinta», sale sin fondos de color.',
      'En «Mis planificaciones» las encontrás todas, con buscador y filtros por tipo, espacio y fecha.',
      'Si eliminás algo sin querer, tocá «Deshacer» en el aviso que aparece.',
    ],
    enlaces: [{ to: '/nueva', texto: 'Planificar' }, { to: '/mis-planificaciones', texto: 'Mis planificaciones' }],
  },
  {
    icono: 'copiar',
    tile: 'bg-coral-500 text-white',
    titulo: 'Reutilizar lo del año pasado',
    puntos: [
      'En cada planificación, plan anual u horario tocá «Más» y después «Reutilizar»: hacés una copia para ajustarla, o la pasás a otro grupo.',
      'En las planificaciones podés dejar las copias sin fechas para ponerlas de nuevo.',
      'En el plan anual elegís el año: se arma el calendario de ese año y se mantiene la distribución de contenidos.',
    ],
    enlaces: [{ to: '/mis-planificaciones', texto: 'Ir a mis planificaciones' }],
  },
  {
    icono: 'calendario',
    tile: 'bg-coral-500 text-white',
    titulo: 'Plan anual',
    puntos: [
      'Repartí los contenidos del programa en los meses del año, con el calendario escolar (vacaciones y efemérides).',
      'La pantalla «Cobertura» te muestra qué ya planificaste en detalle y qué te falta.',
    ],
    enlaces: [{ to: '/plan-anual', texto: 'Plan anual' }],
  },
  {
    icono: 'reloj',
    tile: 'bg-menta-500 text-white',
    titulo: 'Plan diario y semanal',
    puntos: [
      'Se crean desde «Planificar» y se encuentran después en «Mis planificaciones».',
      'En «Semana» los ves de lunes a viernes: tocás una clase y abrís su planificación, preparás la hoja, pasás la lista o anotás cómo salió.',
      'En «Horarios fijos» cargás una sola vez lo que se repite (el recreo de todos los días, inglés los martes). Cada semana ya viene con eso puesto: solo elegís qué vas a trabajar en cada clase.',
      'Si una semana cambia algo, lo cambiás ahí mismo y las demás siguen igual. Los feriados y las vacaciones quedan libres.',
      'Armá el horario del día o de la semana trayendo las clases de tus planificaciones, o agregando actividades y rutinas. En la computadora ves los cinco días juntos.',
      'En cada momento elegís el espacio de una lista y, con «Contenidos de…», desplegás los del programa para el grado de tu grupo y tocás los que vas a trabajar. Salen también en el documento.',
      'La app junta los materiales que tenés que preparar.',
      '«Horario para pegar en el aula» lo muestra en una sola hoja A4 horizontal, con colores por espacio, listo para imprimir.',
      'Desde cada momento podés abrir una hoja de actividades del tema.',
    ],
    enlaces: [{ to: '/nueva', texto: 'Planificar' }, { to: '/horarios-fijos', texto: 'Horarios fijos' }, { to: '/plan-semanal', texto: 'Mis planes del día y la semana' }],
  },
  {
    icono: 'juicio',
    tile: 'bg-menta-500 text-white',
    titulo: 'Cuaderno de lectura de 1.º',
    puntos: [
      'Es una guía del «Cuaderno para leer y escribir en primero» de ANEP (ProLEE): qué hacen los niños en cada página, qué contenidos se trabajan y qué hoja sirve para seguir practicando.',
      'Con «Llevar a mi semana» ponés una página en una de tus clases de Lengua. También podés abrir la clase y tocar «Elegir del cuaderno».',
      'Marcás cada página como hecha, para retomar o falta. Cuando pasa la clase, la app te pregunta si la hicieron.',
      '«Usar la secuencia» crea una planificación con 10 clases para una lectura, y si querés las reparte en tus horarios de Lengua. Después cambiás lo que quieras.',
      'Los textos y los dibujos del cuaderno no están en la app: se trabaja con el impreso.',
    ],
    enlaces: [{ to: '/cuaderno', texto: 'Cuaderno de lectura' }],
  },
  {
    icono: 'grafico',
    tile: 'bg-blue-600 text-white',
    titulo: 'Avance del programa',
    puntos: [
      'Elegí una unidad curricular y tocá cada contenido: el primer toque lo pone «en curso» (amarillo) y el segundo, «trabajado» (verde).',
      'Ves el porcentaje de avance de cada unidad curricular y cuántos contenidos planificaste pero todavía no diste.',
    ],
    enlaces: [{ to: '/seguimiento', texto: 'Avance del programa' }],
  },
  {
    icono: 'grupo',
    tile: 'bg-menta-500 text-white',
    titulo: 'Grupo: lista, evaluaciones, informes y diario',
    puntos: [
      'Al entrar ves cómo está cada cosa (si falta la lista de hoy, cuántos juicios tenés listos) y a todos tus alumnos. Tocá un nombre y encontrás juntas su asistencia, sus evaluaciones, su juicio, su informe y lo que conviene reforzar. También podés escribir el nombre en el buscador.',
      'Pasar la lista: tocá «Vinieron todos», o solo el nombre de quien faltó (otro toque: falta justificada). Te avisa si es feriado. Mirá también el resumen del mes por alumno.',
      'Lectura y escritura: en «Anotar» elegís qué miraste (rimas, sílabas, lee palabras…) y tocás «Sin ayuda», «Con ayuda» o «Todavía no» para cada alumno. En «Para reforzar» ves a quién le cuesta cada cosa, con una página del cuaderno de 1.º y una hoja con su nombre. En los juicios aparece como ayuda: la app propone y vos decidís.',
      'Evaluaciones: registrá el nivel de cada alumno en cada criterio (con el banco de indicadores, desde una rúbrica de tus planificaciones o en blanco). En «Por alumno» tocás el nivel de cada indicador y después imprimís su hoja ya completa, las de todo el grupo, el registro o el resumen. En «Todo el grupo», con «Poner a todos» completás de una vez y cambiás solo las excepciones. Después mirá quién lo logró y a quién reforzar.',
      'Informe para las familias: con la asistencia y los resultados, listo para imprimir, guardar en PDF o copiar; uno por alumno o de todo el grupo.',
      'Proyecto de trabajo personalizado: para un alumno que necesita más apoyo, con objetivos por criterio, apoyos y adaptaciones, acciones y un seguimiento con gráficos. Se arma desde los registros de evaluación y se comparte con la docente de apoyo en un archivo.',
      'Diario de clase: tocá cómo salió cada clase de tu horario (salió bien, faltó tiempo, hay que repasar) y se anota solo. También podés escribir lo que planeaste, lo que hiciste de verdad y lo que quedó pendiente, y pasalo al día siguiente con un toque.',
    ],
    enlaces: [{ to: '/clase', texto: 'Mi grupo' }, { to: '/clase?ver=asistencia', texto: 'Pasar la lista' }],
  },
  {
    icono: 'juicio',
    tile: 'bg-blue-600 text-white',
    titulo: 'Juicios',
    puntos: [
      'Un juicio general por alumno y por período, con la lista de alumnos que ya cargaste en tu grupo.',
      'En cada aspecto elegís una palabra: Destacado, Logrado, En ascenso, En proceso, Incipiente, En descenso o No logrado. Con eso se arma un borrador que podés editar. Lo que no marcás no aparece.',
      'En «Qué significa cada palabra» tenés la explicación, y en «Configurar» elegís cuáles usar.',
      'Cada juicio empieza con un detalle propio del niño o la niña; la app avisa si repetís un inicio o si quedó el nombre de otro alumno.',
      'Cuando lo revisaste, lo copiás y lo pegás en GURÍ. Los textos se arman en tu equipo, sin internet.',
    ],
    enlaces: [{ to: '/juicios', texto: 'Juicios' }],
  },
  {
    icono: 'hoja',
    tile: 'bg-amarillo-400 text-slate-900',
    titulo: 'Hojas de actividades',
    puntos: [
      'Respondés tres preguntas (qué querés trabajar, para quién y cómo se usa) y ves las hojas que sirven, con su imagen. Con «Ver las hojas por materia» recorrés todas, ordenadas por tema.',
      'Se muestran solo las hojas que corresponden al grado elegido, y con «Todos» se ven todas.',
      'En «¿Para quién?» podés elegir un equipo o un alumno de tu lista: la hoja sale con su nombre.',
      'Con Inicial 3, Inicial 4 o Inicial 5 ves solo las hojas que sirven para esa edad, y salen ya ajustadas: menos ejercicios, números más chicos y dibujos grandes. Cada hoja dice desde qué nivel sirve.',
      'Hay 28 hojas hechas para Inicial, casi sin nada para leer: mi nombre, conozco los números, juntar y repartir, busco las figuras, el cuento que escuchamos, las plantas, flota o se hunde, bingo sin leer y más. En «Evaluar» está el registro de observación con los criterios de logro del programa.',
      'En 1.º y 2.º aparecen también las de empezar a leer, escribir y contar: conciencia fonológica, sílabas, letras, caligrafía con trazos guiados y cuentas con dibujos.',
      'Al tocar una hoja pasás a ajustarla: dificultad, cantidad, tamaño de letra y tipos de ejercicio. Después la descargás en PDF o, en la computadora, la imprimís directo. El título, el papel, las versiones y la versión adaptada están en «Más ajustes».',
      'También podés buscar una hoja por su nombre o su tema.',
      'En Lengua hay 30 lecturas con sus preguntas y respuestas, y también podés pegar un texto tuyo. Leé siempre la hoja de respuestas antes de repartirla.',
      'Todas las hojas se pueden imprimir a color o en blanco y negro. En blanco y negro no llevan fondos y los dibujos salen en contorno, para pintar: se elige arriba de la hoja, debajo del botón de descargar.',
      'En «Esquemas para rotular», si marcás uno solo y pedís 2, sale dos veces en la misma hoja, para cortarla o practicar de nuevo.',
      'En «Evaluar» están la evaluación diagnóstica de cada grado, las evaluaciones con rúbrica, los tickets de salida (en cuatro formatos, con temas de todos los espacios y el nombre de cada alumno) y tu banco de preguntas. En «Mi aula», las carátulas, los stickers, planillas, notas para las familias, diplomas y carteles.',
      'En la evaluación diagnóstica marcás o sacás los ejercicios sugeridos para el grado y agregás los que quieras de las demás hojas. En vocales, sílabas y rimas podés elegir que salga solo el dibujo, sin la palabra escrita.',
      'Con la lista de alumnos de tu grupo, las hojas salen con los nombres, y podés imprimir una hoja por alumno.',
      'En «Emociones» hay medallas y pulseras de logros (con el nombre de cada alumno, si querés), hojas para reconocer lo que se siente, calmarse, animarse de a poco, poner límites, cuidar la amistad y acompañar cambios o despedidas, y materiales para todo el grupo: un cartel de llegada, tarjetas para la ronda, carteles para el rincón de la calma y juegos.',
      'Algunas hojas, sobre todo las de «Emociones», traen un recuadro que dice «Para tener en cuenta antes de usarla». Es para vos y no se imprime.',
      'En «Apoyos» hay materiales para estudiantes con dificultades en el aprendizaje: hojas de atención, funciones ejecutivas, memoria, motricidad, lenguaje y emociones, y materiales para recortar y plastificar, con pictogramas.',
      'En la primera pregunta también podés elegir una habilidad (atención, memoria, planificar, lenguaje y más). Al preparar cualquier hoja, en «Cómo sale la hoja» la hacés más accesible: menos ejercicios, letra grande, recuadros, ejemplo resuelto. Los ajustes se aplican a todas las hojas hasta que los quites.',
      'Los pictogramas son de ARASAAC (autor: Sergio Palao, propiedad del Gobierno de Aragón, licencia CC BY-NC-SA). Son de uso gratuito: las hojas que los llevan no se pueden vender.',
      'En «Juegos y repaso» hay seis rompecabezas para recortar: figuras con formas, tangram, mosaicos, piezas que encajan, tiras con números y «La otra mitad». Casi todos traen una hoja de soluciones para vos.',
      'En «Salas de Escape» hay 16 juegos para imprimir: fechas patrias, Ciencias, Matemática, Lengua, Uruguay y convivencia. El equipo resuelve de tres a cinco desafíos; cada respuesta dice qué sobre abrir y da una letra del candado. Traen la guía con las respuestas, las etiquetas de los sobres, las pistas y el diploma. Los números se sortean cada vez: descargá el juego completo y no mezcles hojas de dos descargas.',
      'En «Mi aula», la sección «Carátulas» arma tapas para cuadernos, carpetas y proyectos, a color o para pintar. Elegís los dibujos (Matemática, Lengua, Ciencias, Inglés, Arte y más), escribís el título que quieras y sale una por cada alumno de tu lista, con su nombre y su clase. Hay tres modelos: con dibujos, con personajes y con el nombre en letras gigantes. Para cuadernos chicos, elegí «Media hoja» en Papel.',
      'En «Mi aula», la sección «Stickers» tiene cinco láminas para imprimir en papel autoadhesivo: animales de Uruguay, cosas del aula y de acá, recompensas, minis para el cuaderno y con el nombre de cada alumno. Podés elegir los dibujos, escribir tus frases y llenar la hoja con uno solo. La línea gris finita marca por dónde recortar.',
      'En «Evaluar», «Rúbricas con indicadores» trae 40 indicadores de Matemática y Lengua con cuatro niveles ya escritos: salen como rúbrica, registro del grupo, resumen o propuestas para evaluar. Los mismos indicadores están en «Mi clase», al crear un registro de evaluación, y en las rúbricas de tus planificaciones.',
      'En «Mi aula», «Calendario del mes» saca una hoja acostada por mes, vacía o con información. Cargás una sola vez el día y el mes de cada cumpleaños y aparecen con una torta en su casillero; también salen los feriados, las vacaciones y las fechas que agregues.',
      'En «Mi aula», «Índice de obras de arte» guarda las obras de todo el año: anotás el nombre y la fecha, y el número sale solo. Podés marcar quién hizo cada una. A fin de año imprimís una hoja por alumno con las que hizo. Cada grupo tiene su propio índice.',
      'En «Mi aula», «Etiquetas para obras de arte» saca 20 por hoja con el nombre de la obra, el número, la fecha y cada alumno, para recortar y pegar. Los nombres salen solos de la lista de «Mis grupos».',
      'En «Juegos y repaso», la sección «Colorear» tiene 17 hojas para pintar: escenas, vitrales, mandalas, un mosaico con una figura escondida, juegos con dado, máscaras, señaladores y el nombre de cada niño en letras gigantes, entre otras. Muchas cambian cada vez que tocás «Cambiar el dibujo».',
      '«Mi cuadernillo» junta varias hojas en un solo PDF, seguidas o una para cada día de la semana. En «Mis hojas» quedan las que guardaste y las que ya descargaste.',
    ],
    enlaces: [{ to: '/actividades', texto: 'Hojas de actividades' }],
  },
  {
    icono: 'libro',
    tile: 'bg-amarillo-400 text-slate-900',
    titulo: 'Programas',
    puntos: ['Explorá los contenidos y criterios de logro de cada unidad curricular, de Inicial 3 a 6.º, con búsqueda.'],
    enlaces: [{ to: '/programas', texto: 'Programas' }],
  },
  {
    icono: 'descargar',
    tile: 'bg-coral-500 text-white',
    titulo: 'Tus datos y la copia de seguridad',
    puntos: [
      'Lo que escribís se guarda solo, y arriba dice «Guardado en este equipo». Podés tener la app abierta en dos ventanas: los cambios de una aparecen en la otra.',
      'Todo se guarda en este navegador y funciona sin conexión; se puede instalar como aplicación.',
      'En «Copia de seguridad» descargás una copia con todo: planificaciones, planes, grupos con sus registros, juicios, avance y lo que guardaste en Hojas de actividades. Podés protegerla con contraseña.',
      'La app te recuerda hacer la copia cada cierto tiempo, y en Chrome o Edge puede guardar sola una copia por día en una carpeta que elijas (por ejemplo, la de Drive o OneDrive).',
      'Antes de restaurar, te muestra lo que tiene la copia y comprueba que no esté dañada. Con ese archivo recuperás todo o lo pasás a otro equipo.',
    ],
    enlaces: [{ to: '/respaldo', texto: 'Copia de seguridad' }],
  },
];

export function ComoFunciona() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <div className="mr-auto">
          <h1 className="text-[32px] leading-[1.1] font-bold tracking-tight sm:text-[40px] text-slate-900">Cómo funciona</h1>
          <p className="mt-1 max-w-2xl text-slate-600">Todo lo que podés hacer con el Planificador EBI, explicado en pocas palabras.</p>
        </div>
        <Link to="/bienvenida" className="inline-flex min-h-11 items-center rounded-[12px] border-2 border-slate-900 bg-white px-5 text-sm font-extrabold text-slate-900 hover:bg-slate-100">Ver la bienvenida</Link>
        <button
          type="button"
          onClick={abrirGuia}
          className="inline-flex min-h-11 items-center gap-2 rounded-[12px] bg-blue-600 px-5 text-sm font-extrabold text-white hover:bg-blue-700"
        >
          <Icono nombre="ayuda" tamano={18} grosor={2.4} />
          Ver la guía de primer uso
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {SECCIONES.map((s) => (
          <section key={s.titulo} className="flex flex-col rounded-[16px] bg-white p-5 shadow-suave">
            <h2 className="flex items-center gap-3 text-[19px] font-extrabold text-slate-900">
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] ${s.tile}`}><Icono nombre={s.icono} tamano={22} grosor={2.2} /></span>
              {s.titulo}
            </h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-slate-700 marker:text-blue-400">
              {s.puntos.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap gap-x-5 gap-y-1 pt-4">
              {s.enlaces.map((e) => (
                <Link key={e.to} to={e.to} className="text-[15px] font-extrabold text-blue-700 hover:text-blue-900">{e.texto} →</Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
