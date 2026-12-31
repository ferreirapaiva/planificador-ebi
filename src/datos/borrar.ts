import type { EntityTable } from 'dexie';
import { db, type Planificacion } from './db';

type Tabla = EntityTable<{ id: string }, 'id'>;

/** Borra un elemento y devuelve cómo volver a ponerlo tal como estaba. */
export async function borrarItem(tabla: unknown, id: string) {
  const t = tabla as Tabla;
  const item = await t.get(id);
  await t.delete(id);
  return async () => {
    if (item) await t.put(item);
  };
}

/** Borra un período con todos sus juicios. */
export async function borrarPeriodo(id: string) {
  return db.transaction('rw', db.periodosJuicios, db.juicios, async () => {
    const periodo = await db.periodosJuicios.get(id);
    const juicios = await db.juicios.where('periodoId').equals(id).toArray();
    await db.juicios.where('periodoId').equals(id).delete();
    await db.periodosJuicios.delete(id);
    return async () => {
      await db.transaction('rw', db.periodosJuicios, db.juicios, async () => {
        if (periodo) await db.periodosJuicios.put(periodo);
        await db.juicios.bulkPut(juicios);
      });
    };
  });
}

/** Borra un grupo con todo lo que se anotó de él. Sus planificaciones y horarios quedan, sin grupo. */
export async function borrarGrupo(id: string) {
  const suyas = [db.seguimiento, db.asistencia, db.evaluaciones, db.diario, db.ptps, db.juicios, db.periodosJuicios, db.cuaderno, db.lectura] as unknown as Tabla[];
  const planes = [db.planificaciones, db.planesAnuales, db.planesSemanales] as (typeof db.planificaciones)[];
  const todas = [db.grupos, ...suyas, ...planes] as Tabla[];
  return db.transaction('rw', todas, async () => {
    const grupo = await db.grupos.get(id);
    const guardado: { id: string }[][] = [];
    for (const t of suyas) {
      guardado.push(await t.where('grupoKey').equals(id).toArray());
      await t.where('grupoKey').equals(id).delete();
    }
    const enlazados: string[][] = [];
    for (const t of planes) {
      const filas = t.toCollection().filter((x: Planificacion) => x.grupoId === id);
      enlazados.push((await filas.toArray()).map((x) => x.id));
      await filas.modify((x) => {
        delete x.grupoId;
      });
    }
    await db.grupos.delete(id);
    return async () => {
      await db.transaction('rw', todas, async () => {
        if (grupo) await db.grupos.put(grupo);
        for (const [i, t] of suyas.entries()) await t.bulkPut(guardado[i]);
        for (const [i, t] of planes.entries()) await t.where('id').anyOf(enlazados[i]).modify({ grupoId: id });
      });
    };
  });
}
