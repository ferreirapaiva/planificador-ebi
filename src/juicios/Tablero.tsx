import { useState } from 'react';
import type { PeriodoJuicios } from '../datos/db';
import { guardarJuicio } from '../datos/juicios';
import { marcasVigentes } from '../datos/redactar';
import { PARTES } from '../datos/frasesJuicios';
import { Aviso, Boton, Pildora } from '../componentes/ui';
import { cambiado, copiarJuicio, ESTADOS, estadoDe, type EstadoFila, type Fila } from './comun';

const faltaInicio = (f: Fila) => !f.juicio?.editado && !f.juicio?.inicio.detalle.trim();

export function Tablero({ filas, periodo, onAbrir }: { filas: Fila[]; periodo: PeriodoJuicios; onAbrir: (alumnoId: string) => void }) {
  const [filtro, setFiltro] = useState<EstadoFila | 'todos' | 'inicio'>('todos');
  const cuantos = (e: EstadoFila) => filas.filter((f) => estadoDe(f) === e).length;
  const listos = cuantos('revisado') + cuantos('en-guri');
  const partes = PARTES.filter((p) => periodo.partes.includes(p.id));
  const visibles = filas.filter((f) => (filtro === 'todos' ? true : filtro === 'inicio' ? faltaInicio(f) : estadoDe(f) === filtro));
  return (
    <div className="space-y-4">
      <section className="rounded-[24px] bg-white p-5 shadow-suave">
        <p className="m-0 font-bold text-slate-900">{listos} de {filas.length} revisados · {cuantos('en-guri')} en GURÍ</p>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100" aria-hidden>
          <div className="h-full rounded-full bg-menta-500" style={{ width: `${filas.length ? (listos / filas.length) * 100 : 0}%` }} />
        </div>
      </section>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar alumnos">
        <Pildora activa={filtro === 'todos'} onClick={() => setFiltro('todos')}>Todos</Pildora>
        <Pildora activa={filtro === 'inicio'} onClick={() => setFiltro('inicio')}>Falta su inicio ({filas.filter(faltaInicio).length})</Pildora>
        {(Object.keys(ESTADOS) as EstadoFila[]).map((e) => (
          <Pildora key={e} activa={filtro === e} onClick={() => setFiltro(e)}>{ESTADOS[e].nombre} ({cuantos(e)})</Pildora>
        ))}
      </div>
      {visibles.length === 0 ? (
        <Aviso>No hay alumnos en esta situación.</Aviso>
      ) : (
        <ul className="m-0 grid list-none gap-2.5 p-0">
          {visibles.map((f) => {
            const e = ESTADOS[estadoDe(f)], marcas = f.juicio ? marcasVigentes(f.juicio, periodo) : [];
            return (
              <li key={f.alumno.id}>
                <button type="button" onClick={() => onAbrir(f.alumno.id)} className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 rounded-[20px] border-[1.5px] border-transparent bg-white px-5 py-3.5 text-left shadow-suave hover:border-blue-300">
                  <b className="min-w-0 flex-1 basis-44 text-[16px] text-slate-900">{f.alumno.nombre}</b>
                  <span className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
                    <span className={faltaInicio(f) ? '' : 'font-bold text-menta-700'}>{faltaInicio(f) ? '○' : '✓'} Inicio</span>
                    {partes.map((p) => {
                      const n = marcas.filter((m) => m.aspecto.parte === p.id).length;
                      return <span key={p.id} className={n ? 'font-bold text-menta-700' : ''}>{n ? '✓' : '○'} {p.nombre.split(' ')[0]}</span>;
                    })}
                  </span>
                  {f.juicio?.calificacion && <span className="text-sm font-extrabold text-slate-900">Nota: {f.juicio.calificacion}</span>}
                  {cambiado(f) && <span className="rounded-full bg-coral-50 px-3 py-1 text-xs font-bold text-coral-700">Cambió después de copiarlo</span>}
                  <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${e.clase}`}>{e.nombre}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** Los juicios revisados, uno debajo del otro, para pasarlos a GURÍ de corrido. */
export function CopiarEnGuri({ filas, onAbrir }: { filas: Fila[]; onAbrir: (alumnoId: string) => void }) {
  const [aviso, setAviso] = useState<{ id: string; ok: boolean } | null>(null);
  const listos = filas.filter((f) => f.juicio && f.texto && f.juicio.estado !== 'borrador');
  const pendientes = filas.length - listos.length;
  return (
    <div className="space-y-4">
      <Aviso>Copiá cada juicio, pegalo en GURÍ y marcá «Ya está en GURÍ» para no perder la cuenta. La app no se conecta con GURÍ: ese control lo llevás vos.</Aviso>
      {pendientes > 0 && <p className="m-0 text-sm text-slate-600">{pendientes === 1 ? 'Falta revisar 1 juicio, que no aparece' : `Faltan revisar ${pendientes} juicios, que no aparecen`} en esta lista.</p>}
      <ul className="m-0 grid list-none gap-3 p-0">
        {listos.map((f) => {
          const j = f.juicio!, listo = j.estado === 'en-guri';
          return (
            <li key={f.alumno.id} className="rounded-[24px] bg-white p-5 shadow-suave">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="m-0 mr-auto text-[18px] font-extrabold text-slate-900">{f.alumno.nombre}{j.calificacion && <span className="ml-2 text-sm text-slate-600">Nota: {j.calificacion}</span>}</h2>
                <Boton variante={listo ? 'secundario' : 'primario'} onClick={async () => setAviso({ id: f.alumno.id, ok: await copiarJuicio(j, f.texto) })}>Copiar</Boton>
                <Boton variante="secundario" onClick={() => onAbrir(f.alumno.id)}>Abrir</Boton>
              </div>
              <p className="mt-3 mb-0 text-[15px] leading-relaxed whitespace-pre-wrap text-slate-700">{f.texto}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                <label className="flex min-h-11 items-center gap-2 text-sm font-bold text-slate-900">
                  <input type="checkbox" checked={listo} onChange={(e) => guardarJuicio({ ...j, estado: e.target.checked ? 'en-guri' : 'revisado' })} className="h-5 w-5 accent-blue-600" /> Ya está en GURÍ
                </label>
                {cambiado(f) && <span className="text-sm font-semibold text-coral-700">Lo cambiaste después de copiarlo.</span>}
                {aviso?.id === f.alumno.id && <span role="status" className={`text-sm font-semibold ${aviso.ok ? 'text-menta-700' : 'text-coral-700'}`}>{aviso.ok ? 'Copiado: ya podés pegarlo en GURÍ.' : 'No se pudo copiar: seleccioná el texto y copialo a mano.'}</span>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
