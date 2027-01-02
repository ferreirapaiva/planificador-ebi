import { useState, type ReactNode } from 'react';
import type { UnidadCurricular } from '../datos/esquema';
import { buscarUC, claveUCGrado } from '../datos/consultas';
import { nombreGrado } from '../datos/grados';

export type Combinacion = { uc: UnidadCurricular; grado: number; clave: string };

/** Pestañas por unidad curricular y grado (en multigrado, una por cada grado). */
export function PestanasUC({
  ucIds,
  grados,
  contar,
  children,
}: {
  ucIds: string[];
  grados: number[];
  contar: (c: Combinacion) => number;
  children: (c: Combinacion) => ReactNode;
}) {
  const combinaciones: Combinacion[] = ucIds.flatMap((id) => {
    const uc = buscarUC(id);
    return uc ? grados.map((g) => ({ uc, grado: g, clave: claveUCGrado(id, g) })) : [];
  });
  const [activa, setActiva] = useState(combinaciones[0]?.clave);
  const actual = combinaciones.find((c) => c.clave === activa) ?? combinaciones[0];
  if (!actual) return null;
  return (
    <div>
      {combinaciones.length > 1 && (
        <div role="tablist" className="mb-5 flex flex-wrap gap-2">
          {combinaciones.map((c) => {
            const n = contar(c);
            return (
              <button
                key={c.clave}
                role="tab"
                type="button"
                aria-selected={c.clave === actual.clave}
                onClick={() => setActiva(c.clave)}
                className={`flex min-h-11 items-center gap-2 rounded-[12px] border-2 border-slate-900 px-3.5 text-left text-[15px] font-bold ${
                  c.clave === actual.clave ? 'bg-sol text-tinta' : 'bg-white text-slate-900 hover:bg-slate-100'
                }`}
              >
                {c.uc.nombre}
                {grados.length > 1 && ` · ${nombreGrado(c.grado)}`}
                {n > 0 && <span className="rounded-full bg-tinta px-2 text-xs leading-5 text-[#ffffff]">{n}</span>}
              </button>
            );
          })}
        </div>
      )}
      {children(actual)}
    </div>
  );
}
