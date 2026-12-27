import { useLiveQuery } from 'dexie-react-hooks';
import { db, nuevoId, nivelesActuales, NIVELES_POR_DEFECTO, type Alumno, type Asistencia, type EntradaDiario, type EstadoAsistencia, type Grupo, type Instrumento, type Planificacion, type RegistroEvaluacion } from './db';
import { buscarCriterio } from './consultas';
import { normalizar } from './programas';
import { hoyIso, sumarDias } from './planSemanal';
import { motivoSinClase } from './calendario';

/* ---------- Lista de alumnos ---------- */

const CLAVE_ALUMNOS = 'planificador-ebi:alumnos';

/** Un nombre por renglón. Conserva el id (y las observaciones) de quien ya estaba en la lista. */
export function textoAAlumnos(texto: string, previos: Alumno[] = []): Alumno[] {
  const porNombre = new Map(previos.map((a) => [normalizar(a.nombre.trim()), a] as const));
  const vistos = new Set<string>();
  const lista: Alumno[] = [];
  for (const crudo of texto.split('\n')) {
    const nombre = crudo.replace(/^\s*(\d+\s*[.)\-–]\s*|[-•*]\s*)/, '').replace(/\s+/g, ' ').trim();
    const clave = normalizar(nombre);
    if (!nombre || vistos.has(clave)) continue;
    vistos.add(clave);
    lista.push(porNombre.get(clave) ?? { id: nuevoId(), nombre });
  }
  return lista;
}

/** Qué tan parecidos son dos nombres, de 0 a 1 (por letras cambiadas, sin importar tildes). */
function parecido(a: string, b: string) {
  const x = normalizar(a.trim()), y = normalizar(b.trim());
  let fila = Array.from({ length: y.length + 1 }, (_, i) => i);
  for (let i = 1; i <= x.length; i++) {
    const nueva = [i];
    for (let k = 1; k <= y.length; k++) nueva[k] = Math.min(nueva[k - 1] + 1, fila[k] + 1, fila[k - 1] + (x[i - 1] === y[k - 1] ? 0 : 1));
    fila = nueva;
  }
  return 1 - fila[y.length] / Math.max(x.length, y.length, 1);
}
/** Nombres que salieron de la lista y se parecen a uno que entró: quizás es una corrección y no otro alumno. */
export function posiblesCorrecciones(previos: Alumno[], nuevos: Alumno[]) {
  const salieron = previos.filter((a) => !nuevos.some((b) => b.id === a.id));
  const entraron = nuevos.filter((a) => !previos.some((b) => b.id === a.id));
  const usados = new Set<string>();
  const pares: { antes: Alumno; ahora: Alumno }[] = [];
  for (const antes of salieron) {
    const mejor = entraron.filter((b) => !usados.has(b.id)).map((b) => ({ b, n: parecido(antes.nombre, b.nombre) })).sort((p, q) => q.n - p.n)[0];
    if (!mejor || mejor.n < 0.6) continue;
    usados.add(mejor.b.id);
    pares.push({ antes, ahora: mejor.b });
  }
  return pares;
}
export const alumnosATexto = (alumnos: Alumno[] = []) => alumnos.map((a) => a.nombre).join('\n');

/**
 * Deja la lista del grupo elegido donde la lee la pantalla de Hojas de actividades (otra página del mismo sitio),
 * para que planillas, listas de cotejo, carnés y bingo salgan ya con los nombres.
 */
export function publicarAlumnos(g: Grupo | null) {
  try {
    if (g?.alumnos?.length) localStorage.setItem(CLAVE_ALUMNOS, JSON.stringify({ grupo: g.nombre, nombres: g.alumnos.map((a) => a.nombre) }));
    else localStorage.removeItem(CLAVE_ALUMNOS);
  } catch {
    /* sin almacenamiento disponible: no es grave */
  }
}

/* ---------- Asistencia ---------- */

export const ETIQUETA_ASISTENCIA: Record<EstadoAsistencia, string> = { P: 'Presente', F: 'Falta', J: 'Falta justificada' };

export const idAsistencia = (grupoKey: string, fecha: string) => `${grupoKey}|${fecha}`;

export function useAsistenciaDelDia(grupoKey: string, fecha: string) {
  return useLiveQuery(() => db.asistencia.get(idAsistencia(grupoKey, fecha)), [grupoKey, fecha]);
}
export function useAsistencias(grupoKey: string) {
  return useLiveQuery(() => db.asistencia.where('grupoKey').equals(grupoKey).toArray(), [grupoKey]) ?? [];
}

export async function marcarAsistencia(grupoKey: string, fecha: string, cambios: Record<string, EstadoAsistencia | null>) {
  const id = idAsistencia(grupoKey, fecha);
  await db.transaction('rw', db.asistencia, async () => {
    const actual = (await db.asistencia.get(id)) ?? { id, grupoKey, fecha, estados: {}, modificada: 0 };
    const estados = { ...actual.estados };
    for (const [alumno, e] of Object.entries(cambios)) {
      if (e) estados[alumno] = e;
      else delete estados[alumno];
    }
    if (Object.keys(estados).length) await db.asistencia.put({ ...actual, estados, modificada: Date.now() });
    else await db.asistencia.delete(id);
  });
}

/** Pasa la lista de un día: quien no se indica queda presente. Con un solo toque queda todo el grupo. */
export const pasarLista = (grupoKey: string, fecha: string, alumnos: Alumno[], otros: Record<string, EstadoAsistencia> = {}) =>
  marcarAsistencia(grupoKey, fecha, Object.fromEntries(alumnos.map((a) => [a.id, otros[a.id] ?? 'P'])));

export type ResumenAsistencia = { dias: number; presentes: number; faltas: number; justificadas: number; porcentaje: number | null };

export function resumenAsistencia(asistencias: Asistencia[], alumnoId: string, desde: string, hasta: string): ResumenAsistencia {
  let presentes = 0, faltas = 0, justificadas = 0;
  for (const a of asistencias) {
    if (a.fecha < desde || a.fecha > hasta) continue;
    const e = a.estados[alumnoId];
    if (e === 'P') presentes++;
    else if (e === 'F') faltas++;
    else if (e === 'J') justificadas++;
  }
  const dias = presentes + faltas + justificadas;
  return { dias, presentes, faltas, justificadas, porcentaje: dias ? Math.round((presentes / dias) * 100) : null };
}

/* ---------- Registros de evaluación ---------- */

export function useRegistros(grupoKey: string) {
  return useLiveQuery(() => db.evaluaciones.where('grupoKey').equals(grupoKey).toArray(), [grupoKey]) ?? [];
}

export const logroPorDefecto = (niveles: string[]) => (niveles.length >= 3 ? niveles.length - 2 : Math.max(0, niveles.length - 1));

export function registroNuevo(grupoKey: string, p: Partial<RegistroEvaluacion> & { titulo: string; criterios: string[] }): RegistroEvaluacion {
  const niveles = p.niveles ?? NIVELES_POR_DEFECTO;
  return { id: nuevoId(), grupoKey, fecha: hoyIso(), niveles, logro: logroPorDefecto(niveles), resultados: {}, modificada: Date.now(), ...p };
}

/** Rúbricas (o listas de cotejo) de las planificaciones, listas para pasar a un registro. */
export function instrumentosDe(planificaciones: Planificacion[]) {
  const lista: { planificacion: Planificacion; instrumento: Instrumento }[] = [];
  for (const planificacion of planificaciones) for (const instrumento of planificacion.instrumentos) if (instrumento.filas.length) lista.push({ planificacion, instrumento });
  return lista;
}

export function registroDesdeInstrumento(grupoKey: string, planificacion: Planificacion, instrumento: Instrumento): RegistroEvaluacion {
  const criterios = instrumento.filas.map((f) => buscarCriterio(f.criterioId)?.criterio.texto ?? f.criterioId);
  // En la lista de cotejo "Sí" va primero; en el registro los niveles siempre suben de menor a mayor logro.
  const niveles = instrumento.tipo === 'lista_cotejo' ? ['No', 'Sí'] : instrumento.niveles.length ? instrumento.niveles : NIVELES_POR_DEFECTO;
  return registroNuevo(grupoKey, {
    titulo: instrumento.titulo || planificacion.titulo || 'Evaluación',
    criterios,
    niveles,
    planificacionId: planificacion.id,
  });
}

export const guardarRegistro = (r: RegistroEvaluacion) => db.evaluaciones.put({ ...r, modificada: Date.now() });

/** Cuántos alcanzaron el nivel de logro en un criterio, y quiénes todavía no (de los que ya tienen una marca). */
export function logrosDeCriterio(r: RegistroEvaluacion, alumnos: Alumno[], i: number) {
  const evaluados = alumnos.filter((a) => r.resultados[a.id]?.[i] !== undefined);
  const lograron = evaluados.filter((a) => r.resultados[a.id][i] >= r.logro);
  return { evaluados: evaluados.length, lograron, faltan: evaluados.filter((a) => r.resultados[a.id][i] < r.logro) };
}

/** Cómo le fue a un alumno en un registro: su nivel si hay un solo criterio, o cuántos logra. Null si no tiene marcas. */
export function resumenDeRegistro(r: RegistroEvaluacion, alumnoId: string): { valor: string } | null {
  const marcas = r.criterios.map((_, i) => r.resultados[alumnoId]?.[i]).filter((v) => v !== undefined);
  if (!marcas.length) return null;
  const nivel = nivelesActuales(r.niveles)[marcas[0]];
  return { valor: marcas.length === 1 && nivel ? nivel : `Logra ${marcas.filter((v) => v >= r.logro).length} de ${marcas.length}` };
}

/* ---------- Diario de clase ---------- */

export const COMO_SALIO = ['Salió bien', 'Faltó tiempo', 'Hay que repasar'] as const;
export type ComoSalio = (typeof COMO_SALIO)[number];
/** Una clase del horario: `linea` la distingue en el día y `nombre` es lo que se retoma otro día. */
export type ClaseDelDia = { linea: string; nombre: string };
const inicioDe = (c: ClaseDelDia, o: ComoSalio) => `${c.linea}: ${o}`;

/** Cómo salió una clase, leído de lo que está escrito en «Lo que hice de verdad». */
export const comoSalio = (hecho: string, c: ClaseDelDia) => COMO_SALIO.find((o) => hecho.split('\n').some((l) => l.startsWith(inicioDe(c, o))));

/**
 * Anota (o saca, si ya estaba) cómo salió una clase. Es texto común en el diario: se puede seguir escribiendo en el mismo renglón
 * y no se pierde. Si faltó tiempo o hay que repasar, se suma a lo pendiente; al cambiar de idea se saca solo ese renglón.
 */
export function anotarComoSalio(e: Pick<EntradaDiario, 'hecho' | 'pendiente'>, clases: ClaseDelDia[], c: ClaseDelDia, o: ComoSalio) {
  const antes = comoSalio(e.hecho, c), nueva = antes === o ? undefined : o;
  let hecho = e.hecho;
  if (antes) {
    const lineas = hecho.split('\n'), k = lineas.findIndex((l) => l.startsWith(inicioDe(c, antes))), resto = lineas[k].slice(inicioDe(c, antes).length);
    if (nueva) lineas[k] = inicioDe(c, nueva) + resto;
    else if (resto.trim()) lineas[k] = c.linea + resto;
    else lineas.splice(k, 1);
    hecho = lineas.join('\n');
  } else if (nueva) hecho = [hecho.trimEnd(), inicioDe(c, nueva)].filter(Boolean).join('\n');

  let pendiente = e.pendiente;
  const retomar = (x: ComoSalio) => `${x}: ${c.nombre}`;
  const laUsaOtra = (x: ComoSalio) => clases.some((y) => y.linea !== c.linea && y.nombre === c.nombre && comoSalio(hecho, y) === x);
  if (antes && antes !== 'Salió bien' && !laUsaOtra(antes)) pendiente = pendiente.split('\n').filter((l) => l !== retomar(antes)).join('\n');
  if (nueva && nueva !== 'Salió bien' && !pendiente.split('\n').includes(retomar(nueva))) pendiente = [pendiente.trimEnd(), retomar(nueva)].filter(Boolean).join('\n');
  return { hecho, pendiente };
}

export const idDiario = (grupoKey: string, fecha: string) => `${grupoKey}|${fecha}`;

export function useEntradaDiario(grupoKey: string, fecha: string) {
  return useLiveQuery(() => db.diario.get(idDiario(grupoKey, fecha)), [grupoKey, fecha]);
}
export function useDiario(grupoKey: string) {
  return useLiveQuery(() => db.diario.where('grupoKey').equals(grupoKey).toArray(), [grupoKey]) ?? [];
}

export const entradaVacia = (grupoKey: string, fecha: string): EntradaDiario => ({ id: idDiario(grupoKey, fecha), grupoKey, fecha, planeado: '', hecho: '', pendiente: '', modificada: 0 });

/** Guarda el día (si quedó vacío, lo borra). Devuelve la marca de tiempo con la que quedó guardado. */
export async function guardarEntradaDiario(e: EntradaDiario) {
  const modificada = Date.now();
  const vacia = !e.planeado.trim() && !e.hecho.trim() && !e.pendiente.trim();
  if (vacia) await db.diario.delete(e.id);
  else await db.diario.put({ ...e, modificada });
  return modificada;
}

/** El día de clase que sigue (o el anterior): salta fines de semana y feriados (las vacaciones no se tienen en cuenta). */
const otroDia = (fecha: string, paso: 1 | -1) => {
  let d = sumarDias(fecha, paso);
  for (let i = 0; i < 10 && motivoSinClase(d, undefined); i++) d = sumarDias(d, paso);
  return d;
};
export const diaSiguiente = (fecha: string) => otroDia(fecha, 1);
export const diaAnterior = (fecha: string) => otroDia(fecha, -1);

export const MARCA_PENDIENTE = 'Quedó pendiente de antes:';

/** Lo que quedó pendiente se agrega a «lo planeado» del día de destino (sin repetirlo si ya está) y queda marcado como pasado. */
export async function pasarPendiente(e: EntradaDiario, destino: string) {
  const texto = e.pendiente.trim();
  if (!texto) return;
  await db.transaction('rw', db.diario, async () => {
    const id = idDiario(e.grupoKey, destino);
    const otro = (await db.diario.get(id)) ?? entradaVacia(e.grupoKey, destino);
    if (!otro.planeado.includes(texto)) {
      const bloque = `${MARCA_PENDIENTE}\n${texto}`;
      await db.diario.put({ ...otro, planeado: otro.planeado.trim() ? `${bloque}\n\n${otro.planeado}` : bloque, modificada: Date.now() });
    }
    await db.diario.put({ ...e, pasado: true, modificada: Date.now() });
  });
}

/* ---------- Fechas ---------- */

export const fechaLarga = (iso: string) => {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d).toLocaleDateString('es-UY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
};
export const fechaCorta = (iso: string) => {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d).toLocaleDateString('es-UY', { day: 'numeric', month: 'short' });
};
