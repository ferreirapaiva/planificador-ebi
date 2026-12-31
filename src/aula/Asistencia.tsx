import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { diaAnterior, diaSiguiente, ETIQUETA_ASISTENCIA, fechaLarga, idAsistencia, marcarAsistencia, pasarLista, resumenAsistencia, useAsistenciaDelDia, useAsistencias } from '../datos/aula';
import { motivoSinClase } from '../datos/calendario';
import { borrarItem } from '../datos/borrar';
import { db, type Alumno, type EstadoAsistencia } from '../datos/db';
import { hoyIso } from '../datos/planSemanal';
import { useCalendario } from '../datos/useCalendario';
import { Aviso, Boton } from '../componentes/ui';
import { Guardado } from '../componentes/Guardado';
import { useGuardando } from '../componentes/useDocumento';
import { useConfirmar } from '../componentes/Confirmar';
import { useDeshacer } from '../componentes/Deshacer';
import { CLASE_FECHA, type ContextoClase } from './comun';

const ESTILOS: Record<EstadoAsistencia, string> = {
  P: 'bg-pasto text-tinta',
  F: 'bg-teja text-tinta',
  J: 'bg-sol text-tinta',
};
/** Con cada toque: presente → falta → falta justificada → presente. */
const SIGUIENTE: Record<EstadoAsistencia, EstadoAsistencia> = { P: 'F', F: 'J', J: 'P' };
const contar = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

export function Asistencia({ grupo, grupoKey, alumnos }: ContextoClase) {
  const [params] = useSearchParams();
  const pedida = params.get('dia') ?? '';
  const [fecha, setFecha] = useState(() => (/^\d{4}-\d{2}-\d{2}$/.test(pedida) ? pedida : hoyIso()));
  const [mes, setMes] = useState(() => fecha.slice(0, 7));
  const confirmar = useConfirmar();
  const deshacer = useDeshacer();
  const [estado, seguir] = useGuardando();
  const dia = useAsistenciaDelDia(grupoKey, fecha);
  const todas = useAsistencias(grupoKey);
  const calendario = useCalendario(Number(fecha.slice(0, 4)), grupo ? { grupoId: grupo.id, grupo: grupo.nombre } : null);
  const sinClase = motivoSinClase(fecha, calendario);
  const estados = dia?.id === idAsistencia(grupoKey, fecha) ? dia.estados : {};
  const pasada = alumnos.some((a) => estados[a.id]);
  const cuenta = (e: EstadoAsistencia) => alumnos.filter((a) => estados[a.id] === e).length;
  const sinMarcar = alumnos.filter((a) => !estados[a.id]);
  const hayMes = /^\d{4}-\d{2}$/.test(mes);

  /** La primera marca del día guarda la lista entera: el resto queda presente. */
  const empezar = async (otros: Record<string, EstadoAsistencia> = {}) => {
    if (sinClase && !(await confirmar({ titulo: `${sinClase.texto}. ¿Pasar la asistencia igual?`, mensaje: `Estás en el ${fechaLarga(fecha)}. Fijate que sea el día que querés.`, aceptar: 'Sí, pasarla igual' }))) return;
    // Si ese día ya tenía marcas (y todavía no se habían terminado de leer), no se pisan.
    const previo = await db.asistencia.get(idAsistencia(grupoKey, fecha));
    if (!alumnos.some((a) => previo?.estados[a.id])) await seguir(pasarLista(grupoKey, fecha, alumnos, otros));
  };
  const tocar = (a: Alumno) => (pasada ? seguir(marcarAsistencia(grupoKey, fecha, { [a.id]: estados[a.id] ? SIGUIENTE[estados[a.id]] : 'P' })) : empezar({ [a.id]: 'F' }));

  return (
    <div className="space-y-6">
      <section aria-labelledby="titulo-lista" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
          <div className="mr-auto min-w-0">
            <h1 id="titulo-lista" className="m-0 text-[32px] leading-[1.1] font-bold tracking-tight text-slate-900 sm:text-[40px]">{fecha === hoyIso() ? '¿Quién vino hoy?' : '¿Quién vino ese día?'}</h1>
            <p className="m-0 mt-1.5 text-[15px] font-semibold text-slate-600">
              <span className="inline-block first-letter:uppercase">{fechaLarga(fecha)}</span>{grupo && `, ${grupo.nombre}`}
            </p>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <Boton variante="secundario" onClick={() => setFecha(diaAnterior(fecha))} title="Día de clase anterior">←<span className="sr-only">Día de clase anterior</span></Boton>
            <input type="date" aria-label="Día" value={fecha} onChange={(e) => e.target.value && setFecha(e.target.value)} className={`min-w-0 flex-1 sm:flex-none ${CLASE_FECHA}`} />
            <Boton variante="secundario" onClick={() => setFecha(diaSiguiente(fecha))} title="Día de clase siguiente">→<span className="sr-only">Día de clase siguiente</span></Boton>
            {fecha !== hoyIso() && <Boton variante="secundario" onClick={() => setFecha(hoyIso())}>Hoy</Boton>}
          </div>
        </div>

        {sinClase && (
          <Aviso tono="alerta">
            <b>{sinClase.texto}.</b> {sinClase.seguro ? 'Ese día no hay clase.' : 'La fecha es aproximada: fijate en el calendario de tu escuela.'}
          </Aviso>
        )}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {(!pasada || sinMarcar.length > 0) && (
            <button
              type="button"
              onClick={() => (pasada ? seguir(pasarLista(grupoKey, fecha, sinMarcar)) : empezar())}
              className="min-h-[52px] w-full rounded-[12px] bg-blue-600 px-6 text-[17px] font-bold text-white hover:bg-blue-700 sm:w-auto"
            >
              {pasada ? 'Los demás vinieron' : 'Vinieron todos'}
            </button>
          )}
          <p className="m-0 min-w-0 flex-[1_1_14rem] text-[15px] text-slate-700" aria-live="polite">
            {pasada ? (
              <b className="text-[17px] text-slate-900">
                {contar(cuenta('P'), 'presente', 'presentes')}, {contar(cuenta('F'), 'falta', 'faltas')}
                {cuenta('J') > 0 && `, ${contar(cuenta('J'), 'justificada', 'justificadas')}`}
                {sinMarcar.length > 0 && `, ${sinMarcar.length} sin marcar`}
              </b>
            ) : (
              'Si faltó alguien, tocá solo su nombre: los demás quedan presentes.'
            )}
          </p>
          {pasada && <Guardado estado={estado} />}
          {pasada && <Boton variante="texto" onClick={async () => deshacer('Se borró la lista de este día.', await borrarItem(db.asistencia, idAsistencia(grupoKey, fecha)))}>Borrar este día</Boton>}
        </div>

        <ul className="m-0 grid list-none grid-cols-2 gap-2.5 p-0 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {alumnos.map((a) => {
            const e = estados[a.id];
            const texto = e ? ETIQUETA_ASISTENCIA[e] : 'Sin marcar';
            return (
              <li key={a.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => tocar(a)}
                  aria-label={`${a.nombre}: ${texto.toLowerCase()}. Tocá para ${!pasada ? 'marcar que faltó' : e ? `cambiar a ${ETIQUETA_ASISTENCIA[SIGUIENTE[e]].toLowerCase()}` : 'marcar presente'}`}
                  className={`flex h-full min-h-[84px] w-full flex-col items-start justify-between gap-1.5 rounded-[14px] border-2 border-slate-900 px-3.5 py-3 text-left transition-colors ${e ? ESTILOS[e] : 'bg-white text-slate-900 hover:bg-slate-100'}`}
                >
                  <span className="font-titulo w-full text-[17px] leading-tight font-bold break-words">{a.nombre}</span>
                  <span className="text-[13px] font-semibold">{texto}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {pasada && <p className="m-0 text-[15px] text-slate-600">Tocá un nombre para cambiarlo: presente, falta, falta justificada.</p>}
      </section>

      <details className="rounded-[16px] bg-white p-5 shadow-suave">
        <summary className="cursor-pointer text-[19px] font-extrabold text-slate-900">Resumen del mes</summary>
        <div className="mt-3 space-y-3">
          <label className="block">
            <span className="text-sm font-bold text-slate-700">Mes</span>
            <input type="month" value={mes} onChange={(e) => setMes(e.target.value)} className={`mt-1 block ${CLASE_FECHA}`} />
          </label>
          {hayMes && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-slate-700">
                    <th className="py-2 pr-3">Alumno</th>
                    <th className="px-2 text-center">Presentes</th>
                    <th className="px-2 text-center">Faltas</th>
                    <th className="px-2 text-center">Justificadas</th>
                    <th className="px-2 text-center">Asistencia</th>
                  </tr>
                </thead>
                <tbody>
                  {alumnos.map((a) => {
                    const r = resumenAsistencia(todas, a.id, `${mes}-01`, `${mes}-31`);
                    return (
                      <tr key={a.id} className="border-b border-slate-200">
                        <td className="py-2 pr-3 font-semibold text-slate-900">{a.nombre}</td>
                        <td className="px-2 text-center">{r.presentes}</td>
                        <td className="px-2 text-center">{r.faltas}</td>
                        <td className="px-2 text-center">{r.justificadas}</td>
                        <td className="px-2 text-center font-bold">{r.porcentaje === null ? '—' : `${r.porcentaje} %`}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {!todas.some((x) => x.fecha.startsWith(mes)) && <p className="m-0 text-sm text-slate-500">Todavía no hay asistencia marcada en este mes.</p>}
        </div>
      </details>
    </div>
  );
}
