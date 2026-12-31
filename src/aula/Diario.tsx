import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type EntradaDiario } from '../datos/db';
import { anotarComoSalio, COMO_SALIO, comoSalio, diaSiguiente, entradaVacia, fechaCorta, fechaLarga, pasarPendiente, useDiario } from '../datos/aula';
import { perteneceAlGrupo, useGrupos } from '../datos/grupos';
import { hoyIso, sumarDias } from '../datos/planSemanal';
import { Aviso, AreaTexto, Boton, Pildora } from '../componentes/ui';
import { Guardado } from '../componentes/Guardado';
import { useDocumento } from '../componentes/useDocumento';
import { CLASE_FECHA } from './comun';

export function Diario({ grupoKey }: { grupoKey: string }) {
  const { activo } = useGrupos();
  const [params] = useSearchParams();
  const pedida = params.get('dia') ?? '';
  const [fecha, setFecha] = useState(() => (/^\d{4}-\d{2}-\d{2}$/.test(pedida) ? pedida : hoyIso()));
  const { doc, estado, cambiar: guardar, guardarYa } = useDocumento(db.diario, entradaVacia(grupoKey, fecha).id, {
    nuevo: () => entradaVacia(grupoKey, fecha),
    vacio: (x) => !x.planeado.trim() && !x.hecho.trim() && !x.pendiente.trim(),
    borrarVacio: 'guardar',
  });
  const e = doc ?? entradaVacia(grupoKey, fecha);
  const todas = useDiario(grupoKey);
  const planes = useLiveQuery(() => db.planesSemanales.toArray(), []) ?? [];
  const [mensaje, setMensaje] = useState<{ texto: string; destino?: string } | null>(null);

  const cambiar = (p: Partial<EntradaDiario>) => guardar((x) => ({ ...p, ...(p.pendiente !== undefined && p.pendiente !== x.pendiente ? { pasado: false } : {}) }));
  const irA = async (f: string) => {
    if (f === fecha) return;
    await guardarYa();
    setMensaje(null);
    setFecha(f);
  };

  // Lo que dice el horario de ese día.
  const delHorario = planes
    .filter((p) => perteneceAlGrupo(p, activo))
    .flatMap((p) => p.dias.filter((d) => d.fecha === fecha).flatMap((d) => d.bloques))
    .filter((b) => (b.actividad || b.area).trim() && !/^(recreo|comedor|almuerzo|merienda)$/i.test(b.area.trim()))
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
  const clases = delHorario.map((b) => ({
    id: b.id,
    linea: [`${b.inicio}${b.fin ? '–' + b.fin : ''}`, b.area, b.actividad].filter((x) => x.trim()).join(' · '),
    nombre: [b.area, b.actividad].filter((x) => x.trim()).join(', '),
  }));

  // Lo que quedó pendiente en un día anterior y todavía no se pasó.
  const anterior = todas.filter((x) => x.fecha < fecha && x.pendiente.trim() && !x.pasado).sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
  const recientes = todas.filter((x) => x.fecha !== fecha).sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 8);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,340px)]">
      <section className="flex min-w-0 flex-col gap-5 rounded-[16px] bg-white p-5 shadow-suave">
        <div className="flex flex-wrap items-end gap-3">
          <label className="block">
            <span className="text-sm font-bold text-slate-700">Día</span>
            <input type="date" value={fecha} onChange={(ev) => ev.target.value && irA(ev.target.value)} className={`mt-1 block ${CLASE_FECHA}`} />
          </label>
          <Boton variante="secundario" onClick={() => irA(sumarDias(fecha, -1))}>← Anterior</Boton>
          <Boton variante="secundario" onClick={() => irA(sumarDias(fecha, 1))}>Siguiente →</Boton>
          <Boton variante="secundario" onClick={() => irA(hoyIso())}>Hoy</Boton>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="m-0 text-[17px] font-bold text-slate-900 first-letter:uppercase">{fechaLarga(fecha)}</p>
          <Guardado estado={estado} />
        </div>

        {anterior && (
          <Aviso tono="alerta">
            <span className="flex flex-wrap items-center gap-3">
              <span className="min-w-0 flex-[1_1_14rem]">
                <b>Quedó pendiente el {fechaCorta(anterior.fecha)}:</b> {anterior.pendiente.trim().split('\n').join(' · ')}
              </span>
              <Boton
                variante="secundario"
                onClick={async () => {
                  await guardarYa();
                  await pasarPendiente(anterior, fecha);
                  setMensaje({ texto: `Lo pendiente del ${fechaCorta(anterior.fecha)} se agregó a lo planeado de hoy.` });
                }}
              >
                Traerlo a este día
              </Boton>
            </span>
          </Aviso>
        )}

        {clases.length > 0 && (
          <div>
            <h2 className="m-0 text-[20px] font-bold text-slate-900">Tus clases de este día</h2>
            <p className="m-0 mt-0.5 text-[15px] text-slate-600">Tocá cómo salió cada una: se anota abajo, y lo que falta terminar o repasar pasa a pendiente.</p>
            <ul className="m-0 mt-3 grid list-none gap-2.5 p-0">
              {clases.map((c) => {
                const salio = comoSalio(e.hecho, c);
                return (
                  <li key={c.id} className="rounded-[14px] border-2 border-slate-900 bg-white p-3.5">
                    <p className="m-0 text-[15px] font-bold break-words text-slate-900">{c.linea}</p>
                    <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={`Cómo salió ${c.nombre}`}>
                      {COMO_SALIO.map((o) => <Pildora key={o} activa={salio === o} onClick={() => cambiar(anotarComoSalio(e, clases, c, o))}>{o}</Pildora>)}
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="mt-2.5">
              <Boton variante="secundario" onClick={() => cambiar({ planeado: [e.planeado.trim(), ...clases.map((c) => c.linea)].filter(Boolean).join('\n') })}>Copiar las clases a «Lo que planeé»</Boton>
            </div>
          </div>
        )}

        <AreaTexto etiqueta="Lo que hice de verdad" valor={e.hecho} onCambio={(v) => cambiar({ hecho: v })} filas={6} placeholder="Qué se trabajó realmente, cómo respondió el grupo." />
        <div className="grid gap-4 sm:grid-cols-2">
          <AreaTexto etiqueta="Lo que quedó pendiente" valor={e.pendiente} onCambio={(v) => cambiar({ pendiente: v })} filas={5} placeholder="Lo que no llegó a hacerse o hay que retomar." />
          <AreaTexto etiqueta="Lo que planeé" valor={e.planeado} onCambio={(v) => cambiar({ planeado: v })} filas={5} placeholder="Qué pensabas trabajar hoy." />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Boton
            disabled={!e.pendiente.trim()}
            onClick={async () => {
              const x = (await guardarYa()) ?? e;
              const sig = diaSiguiente(fecha);
              await pasarPendiente(x, sig);
              setMensaje({ texto: `Lo pendiente quedó en «Lo planeado» del ${fechaLarga(sig)}.`, destino: sig });
            }}
          >
            Pasar lo pendiente al día siguiente
          </Boton>
          {e.pasado && !mensaje && <span className="text-sm font-semibold text-menta-700">Ya se pasó al día siguiente.</span>}
        </div>
        {mensaje && (
          <p className="m-0 flex flex-wrap items-center gap-3 text-sm font-semibold text-menta-700" role="status">
            {mensaje.texto}
            {mensaje.destino && <Boton variante="texto" onClick={() => irA(mensaje.destino!)}>Ir a ese día →</Boton>}
          </p>
        )}
      </section>

      {recientes.length > 0 && (
        <section className="flex min-w-0 flex-col gap-3 rounded-[16px] bg-white p-5 shadow-suave">
          <h2 className="m-0 text-[20px] font-bold text-slate-900">Otros días</h2>
          <ul className="m-0 grid list-none gap-2 p-0">
            {recientes.map((x) => (
              <li key={x.id}>
                <button type="button" onClick={() => irA(x.fecha)} className="flex w-full flex-wrap items-baseline gap-x-3 rounded-[12px] border-2 border-slate-900 bg-white px-3.5 py-2.5 text-left hover:bg-slate-100">
                  <b className="text-sm text-slate-900">{fechaCorta(x.fecha)}</b>
                  <span className="min-w-0 flex-[1_1_8rem] truncate text-sm text-slate-600">{(x.hecho || x.planeado || x.pendiente).split('\n')[0] || 'Sin texto'}</span>
                  {x.pendiente.trim() && <span className={`text-xs font-bold ${x.pasado ? 'text-menta-700' : 'text-coral-700'}`}>{x.pasado ? 'Pendiente pasado' : 'Con pendientes'}</span>}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
