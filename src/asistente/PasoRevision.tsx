import { useRef } from 'react';
import { Documento } from '../componentes/Documento';
import { EstilosDocumento } from '../documentos/piezas';
import { AreaTexto } from '../componentes/ui';
import { BotonesExportar } from '../componentes/BotonesExportar';
import { chequeosDe } from '../datos/avance';
import type { PropsPaso } from './tipos';

export function PasoRevision({ plan, cambiar, irAPaso }: PropsPaso & { irAPaso: (n: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const pie = [plan.titulo || 'Sin título', plan.grupo].filter(Boolean).join(', ');
  const chequeos = chequeosDe(plan);
  const completos = chequeos.filter((c) => c.ok).length;
  return (
    <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
      <EstilosDocumento pie={pie} />
      <aside className="no-imprimir h-fit space-y-4 lg:sticky lg:top-4">
        <div className="rounded-[16px] border-2 border-slate-900 bg-white p-4">
          <p className="font-semibold text-slate-900">
            {completos === chequeos.length ? 'Completa' : chequeos.every((c) => c.ok || !c.borrador) ? 'Borrador listo para usar' : 'Todavía faltan cosas para el borrador'}: {completos} de {chequeos.length}
          </p>
          <div className="mt-2 h-2 rounded-full bg-slate-100">
            <div className="h-2 rounded-full bg-blue-600" style={{ width: `${(completos / chequeos.length) * 100}%` }} />
          </div>
          <ul className="mt-3 space-y-1 text-sm">
            {chequeos.map((c) => (
              <li key={c.texto}>
                {c.ok ? (
                  <span className="text-menta-700">✓ {c.texto}</span>
                ) : (
                  <button type="button" className="min-h-9 text-left font-semibold text-amarillo-800 underline" onClick={() => irAPaso(c.paso)}>
                    {c.borrador ? 'Falta' : 'Puede esperar'}: {c.texto.toLowerCase()}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
        <BotonesExportar documento={ref} titulo={plan.titulo} pie={pie} />
        <AreaTexto etiqueta="Observaciones" valor={plan.notas} onCambio={(v) => cambiar({ notas: v })} filas={4} />
      </aside>
      <div className="papel rounded-[16px] border-[1.5px] border-slate-900 bg-white p-6 shadow-sm sm:p-10 print:border-0 print:p-0 print:shadow-none">
        <Documento ref={ref} plan={plan} />
      </div>
    </div>
  );
}
