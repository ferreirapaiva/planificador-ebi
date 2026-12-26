import type { EntityTable } from 'dexie';
import { useCallback, useEffect, useRef, useState } from 'react';
import { guardarPerfil } from '../datos/db';

type Documento = { id: string; modificada: number; docente: string; escuela: string; grupo: string };
export type Cambiar<T> = (parcial: Partial<T> | ((x: T) => Partial<T>)) => void;

/** Lo que está abierto ahora en esta pestaña (para no borrar un borrador mientras se usa). */
const abiertos = new Set<string>();

/**
 * Abre una planificación o un plan y lo guarda solo, medio segundo después del último cambio.
 * Al salir se guarda lo que estaba por guardarse y, si quedó vacío, se borra.
 */
export function useAutoguardado<T extends Documento>(id: string, tabla: EntityTable<T, 'id'>, vacio: (x: T) => boolean, ajustar: (nuevo: T, parcial: Partial<T>) => T = (x) => x) {
  // undefined: cargando. null: no existe.
  const [plan, setPlan] = useState<T | null | undefined>(undefined);
  const [estado, setEstado] = useState<'guardado' | 'guardando'>('guardado');
  const temporizador = useRef<number | undefined>(undefined);
  const pendiente = useRef<T | null>(null);
  /** Solo se guarda después de que el docente cambia algo (abrir no guarda ni pisa sus datos recordados). */
  const editado = useRef(false);
  const t = tabla as unknown as { get: (id: string) => Promise<T | undefined>; put: (x: T) => Promise<unknown>; delete: (id: string) => Promise<void> };

  useEffect(() => {
    editado.current = false;
    t.get(id).then((p) => setPlan(p ?? null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!plan || !editado.current) return;
    setEstado('guardando');
    pendiente.current = plan;
    window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(async () => {
      pendiente.current = null;
      await t.put(plan);
      guardarPerfil(plan);
      setEstado('guardado');
    }, 500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan]);

  useEffect(() => {
    abiertos.add(id);
    return () => {
      abiertos.delete(id);
      window.clearTimeout(temporizador.current);
      const ultimo = pendiente.current;
      pendiente.current = null;
      // Se espera un instante: en desarrollo React desmonta y vuelve a montar la misma pantalla.
      window.setTimeout(async () => {
        if (abiertos.has(id)) return;
        const p = ultimo ?? (await t.get(id));
        if (!p) return;
        if (vacio(p)) await t.delete(p.id);
        else if (ultimo) await t.put(ultimo);
      }, 0);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const ajuste = useRef(ajustar);
  ajuste.current = ajustar;
  const cambiar = useCallback<Cambiar<T>>((parcial) => {
    editado.current = true;
    setPlan((p) => {
      if (!p) return p;
      const c = typeof parcial === 'function' ? parcial(p) : parcial;
      return ajuste.current({ ...p, ...c, modificada: Date.now() }, c);
    });
  }, []);

  return { plan, estado, cambiar };
}
