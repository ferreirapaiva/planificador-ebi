import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import { useDeshacer } from '../componentes/Deshacer';
import { clasesDeLengua, usarSecuencia } from '../datos/avanceCuaderno';
import { textoPaginas, type Lectura } from '../datos/cuaderno';
import type { Grupo } from '../datos/db';
import { nombreDia } from '../datos/planSemanal';
import { PRIMARIO, SECUNDARIO } from './comun';

/** Las clases que propone la app para una lectura, y el botón para usarlas. */
export function Secuencia({ lectura, grupo }: { lectura: Lectura; grupo: Grupo | null }) {
  const [abierta, setAbierta] = useState<number | null>(null);
  const [repartir, setRepartir] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const libres = (useLiveQuery(() => clasesDeLengua(grupo, 70), [grupo]) ?? []).filter((l) => l.libre).slice(0, lectura.clases.length);
  const conDias = repartir && libres.length > 0;
  const deshacer = useDeshacer();
  const navegar = useNavigate();
  const usar = async () => {
    if (ocupado) return;
    setOcupado(true);
    const { id, volver } = await usarSecuencia(lectura, grupo, conDias ? libres : []);
    navegar(`/planificacion/${id}`);
    deshacer(conDias ? `Se creó la planificación y ${libres.length === 1 ? 'una clase quedó' : `${libres.length} clases quedaron`} en tu semana.` : 'Se creó la planificación.', async () => {
      navegar('/cuaderno');
      await volver();
    });
  };
  return (
    <section aria-label={`Secuencia de ${lectura.nombre}`} className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
      <ol className="m-0 flex list-none flex-col gap-2 p-0">
        {lectura.clases.map((x, i) => (
          <li key={x.titulo}>
            <button type="button" aria-expanded={abierta === i} onClick={() => setAbierta(abierta === i ? null : i)} className={`flex min-h-14 w-full items-center gap-3 rounded-[12px] border-2 border-slate-900 px-3 py-2 text-left ${abierta === i ? 'bg-sol text-tinta' : 'bg-white text-slate-900 hover:bg-slate-100'}`}>
              <span className="font-titulo w-[4.25rem] shrink-0 text-[15px] font-bold">Clase {i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[16px] font-bold">{x.titulo}</span>
                <span className="block text-[13px] font-semibold">{textoPaginas(x.paginas).replace('pág.', 'Pág.')}{conDias && libres[i] && ` · ${nombreDia(libres[i].fecha)}, ${libres[i].b.inicio}`}</span>
              </span>
            </button>
            {abierta === i && (
              <dl className="m-0 mt-2 mb-2 grid gap-3 rounded-[14px] border-2 border-slate-200 bg-white p-4 text-[15px] leading-relaxed text-slate-700">
                {([['Meta', x.meta], ['Inicio (10 min)', x.inicio], ['Desarrollo (25 min)', x.desarrollo], ['Cierre (10 min)', x.cierre], ['Qué observar', x.observar], ...(x.materiales ? [['Además del cuaderno', x.materiales]] : [])] as [string, string][]).map(([t, v]) => (
                  <div key={t}><dt className="font-bold text-slate-900">{t}</dt><dd className="m-0">{v}</dd></div>
                ))}
              </dl>
            )}
          </li>
        ))}
      </ol>
      <aside aria-label="Usar la secuencia" className="flex flex-col gap-3 rounded-[14px] border-2 border-slate-900 bg-white p-5 shadow-[7px_7px_0_var(--color-sol)] max-lg:order-first max-lg:mr-2 lg:sticky lg:top-4">
        <h3 className="m-0 text-[22px] leading-tight font-bold text-slate-900">{lectura.clases.length} clases listas para ajustar</h3>
        <p className="m-0 text-[15px] leading-relaxed text-slate-700">Se crea una planificación tuya con los contenidos, los criterios de logro y las clases. Es una propuesta de la app: cambiá, sacá o agregá lo que quieras.</p>
        {libres.length > 0 ? (
          <label className="flex min-h-11 cursor-pointer items-start gap-3 text-[15px] font-semibold text-slate-900">
            <input type="checkbox" checked={repartir} onChange={(e) => setRepartir(e.target.checked)} className="mt-0.5 h-[22px] w-[22px] shrink-0 accent-blue-600" />
            <span>
              Poner las clases en mis horarios de Lengua por completar
              {libres.length < lectura.clases.length && <span className="block text-[13px] font-normal text-slate-700">Hay lugar para {libres.length}. Las demás quedan sin fecha.</span>}
            </span>
          </label>
        ) : (
          <p className="m-0 text-[14px] text-slate-700">No hay clases de Lengua por completar en tu horario: quedan sin fecha y las ubicás después.</p>
        )}
        <button type="button" onClick={usar} disabled={ocupado} className={PRIMARIO}>Usar la secuencia</button>
        {!libres.length && grupo && <button type="button" onClick={() => navegar('/horarios-fijos')} className={SECUNDARIO}>Cargar mis horarios</button>}
      </aside>
    </section>
  );
}
