import { useLiveQuery } from 'dexie-react-hooks';
import { db, nuevoId, type Alumno, type Grupo, type Juicio, type ParteJuicio, type PeriodoJuicios } from './db';
import { BANCO, MARCAS } from './frasesJuicios';
import { redactar } from './redactar';
import { hoyIso } from './planSemanal';

export const ESCALA = ['N/A', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];

export const usePeriodos = (grupoKey: string) =>
  useLiveQuery(async () => (await db.periodosJuicios.where('grupoKey').equals(grupoKey).toArray()).sort((a, b) => b.desde.localeCompare(a.desde) || b.creada - a.creada), [grupoKey]);
/**
 * Los juicios del período, o undefined mientras se cargan. Al cambiar de período, useLiveQuery devuelve por un momento
 * lo del anterior: por eso el resultado dice de cuál es. Abrir un juicio sin sus datos haría que se pisen al guardar.
 */
export function useJuicios(periodoId: string) {
  const r = useLiveQuery(async () => ({ periodoId, lista: await db.juicios.where('periodoId').equals(periodoId).toArray() }), [periodoId]);
  return r?.periodoId === periodoId ? r.lista : undefined;
}

/** Un período listo para usar; si hay uno anterior, copia su configuración. */
export function periodoNuevo(grupo: Grupo, anterior?: PeriodoJuicios): PeriodoJuicios {
  const ahora = Date.now(), hoy = hoyIso();
  return {
    id: nuevoId(), grupoKey: grupo.id, nombre: '', desde: `${hoy.slice(0, 4)}-03-01`, hasta: hoy, tipo: 'durante',
    partes: anterior?.partes ?? (['habitos', 'lengua', 'matematica', 'ciencias', 'convivencia'] satisfies ParteJuicio[]),
    aspectos: anterior?.aspectos ?? BANCO.filter((a) => a.grados.some((g) => grupo.grados.includes(g))).map(({ id, parte, nombre }) => ({ id, parte, nombre })),
    criterios: anterior?.criterios ?? MARCAS.map((m) => m.id),
    tratoFinal: anterior?.tratoFinal ?? 'tu', escala: anterior?.escala ?? ESCALA, maxCaracteres: anterior?.maxCaracteres ?? 0, creada: ahora, modificada: ahora,
  };
}

export const idJuicio = (periodoId: string, alumnoId: string) => `${periodoId}|${alumnoId}`;
export const juicioVacio = (p: PeriodoJuicios, alumnoId: string): Juicio => ({
  id: idJuicio(p.id, alumnoId), periodoId: p.id, grupoKey: p.grupoKey, alumnoId,
  inicio: { modelo: '', detalle: '' }, avance: '', marcas: {}, variantes: {}, apoyos: [], proximoPaso: '', mensajeFinal: '', calificacion: '',
  texto: '', editado: false, base: '', textoCopiado: '', estado: 'borrador', modificada: 0,
});

/** El texto que vale hoy: el guardado si se editó o ya se revisó; si no, el borrador armado con las marcas. */
export const textoDe = (j: Juicio | undefined, p: PeriodoJuicios, alumno: Alumno, orden: number) =>
  !j ? '' : j.editado || j.estado !== 'borrador' ? j.texto : redactar(j, p, alumno, orden);

export const cambioDespuesDeCopiar = (j: Juicio, texto: string) => !!j.textoCopiado && j.textoCopiado !== texto;

export const guardarJuicio = (j: Juicio) => db.juicios.put({ ...j, modificada: Date.now() });

export async function borrarPeriodo(id: string) {
  await db.transaction('rw', db.periodosJuicios, db.juicios, async () => {
    await db.juicios.where('periodoId').equals(id).delete();
    await db.periodosJuicios.delete(id);
  });
}

/** Cambia un dato del alumno en la lista del grupo (trato, cómo se lo nombra). */
export const guardarAlumno = (grupoId: string, alumnoId: string, cambios: Partial<Alumno>) =>
  db.transaction('rw', db.grupos, async () => {
    const g = await db.grupos.get(grupoId);
    if (g) await db.grupos.put({ ...g, alumnos: g.alumnos?.map((a) => (a.id === alumnoId ? { ...a, ...cambios } : a)), modificada: Date.now() });
  });
