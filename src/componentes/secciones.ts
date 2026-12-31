import type { NombreIcono } from './Iconos';

export type Seccion = { to: string; etiqueta: string; icono: NombreIcono; activa: (ruta: string, ver: string | null) => boolean; /** Otras palabras con las que se la busca. */ buscar?: string };
export type Zona = { id: 'semana' | 'material' | 'grupo' | 'planificar' | 'app'; titulo: string; icono: NombreIcono; to: string; secciones: Seccion[] };

const empieza = (...inicios: string[]) => (ruta: string) => inicios.some((i) => ruta === i || ruta.startsWith(`${i}/`));
const esMiGrupo = (ruta: string, ver: string | null) => ruta === '/clase' && !ver;
/** En la entrada de cada zona las secciones ya están como tarjetas: no hace falta repetirlas arriba. */
export const esEntrada = (ruta: string, ver: string | null) => esMiGrupo(ruta, ver) || ruta === '/nueva' || ruta === '/';
/** Las secciones de «Mi grupo» (ruta /clase), cada una con su lugar en el menú. */
const deClase = (id: string, etiqueta: string, icono: NombreIcono, buscar: string): Seccion => ({
  to: `/clase?ver=${id}`,
  etiqueta,
  icono,
  buscar,
  activa: (r, ver) => r === '/clase' && ver === id,
});

/** Todo lo que tiene la app, en cuatro zonas (la barra de abajo) y «Mi app» (el botón del grupo). */
export const ZONAS: Zona[] = [
  { id: 'semana', titulo: 'Semana', icono: 'calendario', to: '/', secciones: [{ to: '/', etiqueta: 'Mi semana', icono: 'calendario', activa: (r) => r === '/', buscar: 'inicio hoy día horario clases' }, { to: '/horarios-fijos', etiqueta: 'Horarios fijos', icono: 'reloj', activa: empieza('/horarios-fijos'), buscar: 'recreo comedor inglés rutina repetir todas las semanas' }] },
  {
    id: 'material',
    titulo: 'Material',
    icono: 'hoja',
    to: '/actividades',
    secciones: [{ to: '/actividades', etiqueta: 'Hojas de actividades', icono: 'hoja', activa: empieza('/actividades'), buscar: 'material fichas imprimir pdf ejercicios apoyos pictogramas cuadernillo etiquetas' }],
  },
  {
    id: 'grupo',
    titulo: 'Grupo',
    icono: 'grupo',
    to: '/clase',
    secciones: [
      { to: '/clase', etiqueta: 'Mi grupo', icono: 'grupo', activa: esMiGrupo, buscar: 'alumnos ficha todo junto' },
      deClase('asistencia', 'Pasar la lista', 'check', 'asistencia faltas presentes'),
      deClase('evaluaciones', 'Evaluaciones', 'estrella', 'notas niveles rúbrica resultados'),
      deClase('lectura', 'Lectura y escritura', 'libro', 'registro lee escribe sílabas rimas letras refuerzo primero lectoescritura'),
      deClase('diario', 'Diario de clase', 'reloj', 'anotar pendiente cómo salió'),
      { to: '/juicios', etiqueta: 'Juicios', icono: 'juicio', activa: empieza('/juicios'), buscar: 'gurí carné logros dificultades' },
      deClase('informe', 'Informe para familias', 'imprimir', 'padres reunión boletín'),
      deClase('ptp', 'Proyecto personalizado', 'objetivo', 'ptp adecuaciones apoyo inclusión'),
    ],
  },
  {
    id: 'planificar',
    titulo: 'Planificar',
    icono: 'libro',
    to: '/nueva',
    secciones: [
      { to: '/nueva', etiqueta: 'Crear', icono: 'nueva', activa: empieza('/nueva', '/planificacion', '/nuevo-plan-semanal'), buscar: 'nueva planificación unidad proyecto secuencia' },
      { to: '/mis-planificaciones', etiqueta: 'Mis planificaciones', icono: 'carpeta', activa: empieza('/mis-planificaciones', '/plan-semanal'), buscar: 'guardadas horario plan semanal diario' },
      { to: '/plan-anual', etiqueta: 'Plan anual', icono: 'calendario', activa: empieza('/plan-anual', '/nuevo-plan-anual'), buscar: 'año meses calendario' },
      { to: '/programas', etiqueta: 'Programas', icono: 'libro', activa: empieza('/programas'), buscar: 'contenidos criterios de logro' },
      { to: '/cuaderno', etiqueta: 'Cuaderno de lectura', icono: 'juicio', activa: empieza('/cuaderno'), buscar: 'cuaderno para leer y escribir prolee cle primero sapito violín venancio castillo zorrito páginas' },
      { to: '/seguimiento', etiqueta: 'Avance del programa', icono: 'grafico', activa: empieza('/seguimiento'), buscar: 'seguimiento contenidos trabajados' },
    ],
  },
  {
    id: 'app',
    titulo: 'Mi app',
    icono: 'ayuda',
    to: '/grupos',
    secciones: [
      { to: '/grupos', etiqueta: 'Mis grupos y alumnos', icono: 'grupo', activa: empieza('/grupos'), buscar: 'lista de alumnos nombres' },
      { to: '/respaldo', etiqueta: 'Copia de seguridad', icono: 'descargar', activa: empieza('/respaldo'), buscar: 'respaldo guardar restaurar contraseña' },
      { to: '/como-funciona', etiqueta: 'Cómo funciona', icono: 'ayuda', activa: empieza('/como-funciona'), buscar: 'ayuda guía' },
    ],
  },
];
