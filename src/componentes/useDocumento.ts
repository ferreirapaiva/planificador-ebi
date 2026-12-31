import type { EntityTable } from 'dexie';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Sesion, type Cambiar, type EstadoGuardado, type OpcionesDocumento } from '../datos/sesion';

/**
 * Abre algo guardado para escribir en ello: se guarda solo, se mantiene al día si se cambia en otra ventana y
 * no pierde lo último al cerrar. `doc`: undefined mientras carga, null si no existe.
 */
export function useDocumento<T extends { id: string; modificada: number }>(tabla: EntityTable<T, 'id'>, id: string, opciones: OpcionesDocumento<T> = {}) {
  const [v, setV] = useState<{ id: string; doc: T | null | undefined; estado: EstadoGuardado }>({ id, doc: opciones.inicial, estado: 'guardado' });
  const sesion = useRef<Sesion<T> | null>(null);
  useEffect(() => {
    const s: Sesion<T> = new Sesion(tabla, id, opciones, () => setV({ id, doc: s.doc, estado: s.estado }));
    sesion.current = s;
    setV({ id, doc: s.doc, estado: s.estado });
    return () => s.cerrar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  const cambiar = useCallback<Cambiar<T>>((p) => sesion.current?.cambiar(p), []);
  const guardarYa = useCallback(async () => (await sesion.current?.guardarYa()) ?? null, []);
  return { doc: v.id === id ? v.doc : undefined, estado: v.id === id ? v.estado : ('guardado' as const), cambiar, guardarYa };
}

/** Para lo que se guarda con cada toque: sigue el guardado para poder decir si ya terminó. */
export function useGuardando() {
  const [estado, setEstado] = useState<EstadoGuardado>('guardado');
  const cuantos = useRef(0);
  const seguir = useCallback(async <R,>(p: Promise<R>) => {
    cuantos.current++;
    setEstado('guardando');
    try {
      const r = await p;
      if (!--cuantos.current) setEstado('guardado');
      return r;
    } catch (e) {
      cuantos.current--;
      setEstado('error');
      throw e;
    }
  }, []);
  return [estado, seguir] as const;
}
