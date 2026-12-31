import { useLiveQuery } from 'dexie-react-hooks';
import { calendarioPorDefecto } from './calendario';
import { db } from './db';
import { mismoGrupo } from './grupos';

/** Calendario escolar de un año: el del plan anual del grupo, o el sugerido si todavía no hay plan. */
export async function calendarioDe(anio: number, grupo: { grupoId?: string; grupo: string } | null) {
  const planes = await db.planesAnuales.where('anio').equals(anio).toArray();
  const plan = planes.filter((p) => !grupo || mismoGrupo(p, grupo)).sort((a, b) => b.modificada - a.modificada)[0];
  return plan?.calendario ?? calendarioPorDefecto(anio);
}
export const useCalendario = (anio: number, grupo: { grupoId?: string; grupo: string } | null) => useLiveQuery(() => calendarioDe(anio, grupo), [anio, grupo?.grupoId, grupo?.grupo]);
