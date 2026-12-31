import type { EntityTable } from 'dexie';
import { guardarPerfil } from '../datos/db';
import type { Cambiar } from '../datos/sesion';
import { useDocumento } from './useDocumento';

export type { Cambiar };
type Documento = { id: string; modificada: number; docente: string; escuela: string; grupo: string };

/** Abre una planificación o un plan y lo guarda solo (ver useDocumento). Al salir, si quedó vacío, se borra. */
export function useAutoguardado<T extends Documento>(id: string, tabla: EntityTable<T, 'id'>, vacio: (x: T) => boolean, ajustar?: (nuevo: T, parcial: Partial<T>) => T) {
  const { doc, estado, cambiar } = useDocumento<T>(tabla, id, { vacio, borrarVacio: 'salir', ajustar, alGuardar: guardarPerfil });
  return { plan: doc, estado, cambiar };
}
