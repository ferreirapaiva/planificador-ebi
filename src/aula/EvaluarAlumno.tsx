import type { Alumno, RegistroEvaluacion } from '../datos/db';
import { Boton } from '../componentes/ui';
import { CLASE_SELECT } from './comun';

/** La rúbrica de un alumno para marcar tocando: un nivel por indicador. Tocar otra vez el mismo lo desmarca. */
export function EvaluarAlumno({ registro: r, alumnos, alumno, color, onAlumno, onPoner }: {
  registro: RegistroEvaluacion;
  alumnos: Alumno[];
  alumno: Alumno;
  color: (nivel: number) => string;
  onAlumno: (id: string) => void;
  onPoner: (i: number, nivel: number | null) => void;
}) {
  const marcas = r.resultados[alumno.id] ?? {};
  const van = r.criterios.filter((_, i) => marcas[i] !== undefined).length;
  const lugar = alumnos.findIndex((a) => a.id === alumno.id);
  const cuantos = (id: string) => r.criterios.filter((_, i) => r.resultados[id]?.[i] !== undefined).length;
  const ir = (paso: number) => {
    onAlumno(alumnos[lugar + paso].id);
    document.getElementById('evaluar-alumno')?.scrollIntoView({ block: 'start' });
  };
  const botones = (
    <div className="flex flex-wrap gap-2">
      <Boton variante="secundario" disabled={lugar <= 0} onClick={() => ir(-1)}>← Anterior</Boton>
      <Boton variante="secundario" disabled={lugar >= alumnos.length - 1} onClick={() => ir(1)}>Siguiente →</Boton>
    </div>
  );
  return (
    <section id="evaluar-alumno" aria-label={`Evaluación de ${alumno.nombre}`} className="flex scroll-mt-4 flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="block min-w-0 max-w-full">
          <span className="text-sm font-bold text-slate-700">Alumno</span>
          <select value={alumno.id} onChange={(e) => onAlumno(e.target.value)} className={`mt-1 block max-w-full ${CLASE_SELECT}`}>
            {alumnos.map((a) => <option key={a.id} value={a.id}>{a.nombre} ({cuantos(a.id)} de {r.criterios.length})</option>)}
          </select>
        </label>
        {botones}
        <p className="m-0 min-h-11 content-center text-[15px] font-semibold text-slate-700" role="status">{van === r.criterios.length ? 'Todo marcado' : `${van} de ${r.criterios.length} marcados`}</p>
      </div>
      <p className="m-0 text-sm text-slate-700">Tocá el nivel que corresponde en cada indicador. Si te equivocaste, tocá otro; si tocás el mismo, se desmarca.</p>
      <ol className="m-0 list-none space-y-3 p-0">
        {r.criterios.map((c, i) => (
          <li key={i} className="rounded-[14px] border-2 border-slate-900 bg-white p-3 sm:p-4">
            <p id={`ind-${i}`} className="m-0 text-[16px] font-bold text-slate-900">{i + 1}. {c}</p>
            <div role="group" aria-labelledby={`ind-${i}`} className="mt-2.5 grid grid-cols-2 gap-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
              {r.niveles.map((n, k) => {
                const si = marcas[i] === k;
                return (
                  <button
                    key={n + k}
                    type="button"
                    aria-pressed={si}
                    onClick={() => onPoner(i, si ? null : k)}
                    className={`flex min-h-12 min-w-0 flex-col rounded-[12px] border-2 p-2.5 text-left transition ${si ? `border-slate-900 ring-2 ring-slate-900 ${color(k)}` : 'border-slate-300 bg-white text-slate-700 hover:border-slate-900'}`}
                  >
                    <b className="text-[14px] leading-tight">{n}{si && ': marcado'}</b>
                    {r.descriptores?.[i]?.[k] && <span className="mt-1 text-[13px] leading-snug">{r.descriptores[i][k]}</span>}
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ol>
      {botones}
    </section>
  );
}
