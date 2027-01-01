import { useState } from 'react';
import { ESPACIOS_INDICADORES, INDICADORES, TRAMOS_INDICADORES, type Indicador } from '../datos/indicadores';
import { Boton, Pildora } from './ui';

/** Para elegir indicadores ya escritos, con sus cuatro niveles. Lo marcado se mantiene al cambiar de espacio. */
export function BancoIndicadores({ tramoInicial, accion, onElegir }: { tramoInicial: string; /** Qué dice el botón. */ accion: string; onElegir: (l: Indicador[]) => void }) {
  const [tramo, setTramo] = useState(tramoInicial);
  const [espacio, setEspacio] = useState(ESPACIOS_INDICADORES[0]);
  const [marcados, setMarcados] = useState<string[]>([]);
  const lista = INDICADORES.filter((i) => i.tramo === tramo && i.espacio === espacio);
  const ejes = [...new Set(lista.map((i) => i.eje))];
  const todos = lista.every((i) => marcados.includes(i.id));
  return (
    <div className="flex flex-col items-start gap-4 pt-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Grado">
        {TRAMOS_INDICADORES.map((t) => <Pildora key={t.v} activa={tramo === t.v} onClick={() => { setTramo(t.v); setMarcados([]); }}>{t.t}</Pildora>)}
      </div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Espacio">
        {ESPACIOS_INDICADORES.map((e) => <Pildora key={e} activa={espacio === e} onClick={() => setEspacio(e)}>{e}</Pildora>)}
        <button type="button" className="inline-flex min-h-11 items-center px-2 text-[14px] font-semibold text-slate-900 underline underline-offset-3 hover:text-blue-700" onClick={() => setMarcados(todos ? marcados.filter((m) => !lista.some((i) => i.id === m)) : [...new Set([...marcados, ...lista.map((i) => i.id)])])}>
          {todos ? 'Sacar todos' : 'Marcar todos'}
        </button>
      </div>
      {ejes.map((eje) => (
        <fieldset key={eje} className="m-0 w-full min-w-0 border-0 p-0">
          <legend className="mb-2 p-0 text-[15px] font-bold text-slate-900">{eje}</legend>
          <ul className="m-0 grid list-none gap-2 p-0 md:grid-cols-2">
            {lista.filter((i) => i.eje === eje).map((i) => (
              <li key={i.id} className="min-w-0">
                <label className={`flex h-full cursor-pointer gap-3 rounded-[14px] border-2 border-slate-900 p-3 ${marcados.includes(i.id) ? 'bg-sol text-tinta' : 'bg-white text-slate-900'}`}>
                  <input type="checkbox" className="mt-1 size-5 shrink-0" checked={marcados.includes(i.id)} onChange={(e) => setMarcados(e.target.checked ? [...marcados, i.id] : marcados.filter((m) => m !== i.id))} />
                  <span className="min-w-0">
                    <b className="block text-[15px] leading-snug">{i.nombre}</b>
                    <span className="mt-1 block text-[13px] leading-snug">Logrado: {i.niveles[2]}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      ))}
      <Boton disabled={!marcados.length} onClick={() => onElegir(INDICADORES.filter((i) => marcados.includes(i.id)))}>
        {marcados.length ? `${accion} (${marcados.length})` : 'Marcá al menos un indicador'}
      </Boton>
    </div>
  );
}
