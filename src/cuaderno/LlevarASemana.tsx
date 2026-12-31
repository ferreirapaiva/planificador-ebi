import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import { Campo } from '../componentes/ui';
import { useDeshacer } from '../componentes/Deshacer';
import { agregarClaseCon, clasesDeLengua, llevarPagina, type Lugar } from '../datos/avanceCuaderno';
import { diaSiguiente } from '../datos/aula';
import { textoPaginas } from '../datos/cuaderno';
import type { Grupo } from '../datos/db';
import { diaDe } from '../datos/horarioFijo';
import { hoyIso, nombreDia } from '../datos/planSemanal';
import { SECUNDARIO, SUBRAYADO } from './comun';

/** Elegir en qué clase de Lengua va una página, o agregar una clase nueva. */
export function LlevarASemana({ pagina, grupo, onListo }: { pagina: string; grupo: Grupo | null; onListo: () => void }) {
  const lugares = useLiveQuery(() => clasesDeLengua(grupo, 14), [grupo]);
  const [dia, setDia] = useState(() => diaSiguiente(hoyIso()));
  const [ocupado, setOcupado] = useState(false);
  const deshacer = useDeshacer();
  const navegar = useNavigate();
  const texto = textoPaginas([pagina]).replace('pág.', textoPaginas([pagina]).includes(' y ') || textoPaginas([pagina]).includes(' a ') ? 'Las páginas' : 'La página');
  const hacer = async (fecha: string, f: () => Promise<() => Promise<void>>) => {
    if (ocupado) return;
    setOcupado(true);
    const volver = await f();
    deshacer(`${texto} ${texto.startsWith('Las') ? 'quedaron' : 'quedó'} en tu semana: ${nombreDia(fecha).toLowerCase()}.`, volver);
    onListo();
  };
  if (!lugares) return null;
  const libres = lugares.filter((l) => l.libre), otros = lugares.filter((l) => !l.libre && !l.b.cuaderno?.includes(pagina));
  const boton = (l: Lugar) => (
    <li key={l.fecha + l.b.id}>
      <button type="button" disabled={ocupado} onClick={() => hacer(l.fecha, () => llevarPagina(grupo, l, pagina))} className="flex min-h-12 w-full flex-col justify-center rounded-[12px] border-2 border-slate-900 bg-white px-3 py-1.5 text-left text-slate-900 hover:bg-slate-100">
        <span className="text-[15px] font-bold">{nombreDia(l.fecha)}, {l.b.inicio}</span>
        {!l.libre && <span className="line-clamp-2 text-[13px] text-slate-600">Ya tiene «{l.b.actividad.trim() || l.b.detalle.trim() || 'contenidos elegidos'}». La página se suma.</span>}
      </button>
    </li>
  );
  const finde = !dia || [0, 6].includes(diaDe(dia));
  return (
    <div className="flex flex-col gap-3 rounded-[12px] border-2 border-slate-900 bg-slate-50 p-3" role="group" aria-label="Llevar a mi semana">
      {libres.length > 0 && (
        <div>
          <p className="m-0 mb-1.5 text-[15px] font-bold text-slate-900">¿En qué clase de Lengua?</p>
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0">{libres.slice(0, 5).map(boton)}</ul>
        </div>
      )}
      {!libres.length && (
        <p className="m-0 text-[14px] text-slate-700">
          No hay clases de Lengua por completar en las próximas dos semanas. Agregá una acá abajo{grupo && <> o cargá <button type="button" onClick={() => navegar('/horarios-fijos')} className="font-semibold text-slate-900 underline underline-offset-3">tus horarios fijos</button></>}.
        </p>
      )}
      {otros.length > 0 && (
        <details>
          <summary className="flex min-h-11 cursor-pointer items-center text-[14px] font-bold text-slate-900">Sumarla a una clase que ya tiene algo</summary>
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0">{otros.slice(0, 6).map(boton)}</ul>
        </details>
      )}
      <div className="flex flex-wrap items-end gap-2 border-t-[1.5px] border-slate-200 pt-3">
        <div className="min-w-0 flex-[1_1_9rem]"><Campo etiqueta="Otro día" tipo="date" valor={dia} onCambio={setDia} /></div>
        <button type="button" disabled={finde || ocupado} onClick={() => hacer(dia, () => agregarClaseCon(grupo, dia, pagina))} className={`${SECUNDARIO} disabled:opacity-50`}>Agregar la clase</button>
        {finde && <p className="m-0 w-full text-[13px] font-semibold text-slate-700">Elegí un día de lunes a viernes.</p>}
      </div>
      <button type="button" onClick={onListo} className={`${SUBRAYADO} self-start text-[14px]`}>Cancelar</button>
    </div>
  );
}
