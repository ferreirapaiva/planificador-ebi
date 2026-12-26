import { TIPOS, type TipoPlanificacion } from '../datos/db';
import { ESPACIOS, programasDeGrados, ucIdsParaGrados } from '../datos/programas';
import { Aviso, Campo, Pildora, TarjetaCasilla } from '../componentes/ui';
import { SelectorGrado } from '../componentes/SelectorGrado';
import { alternar, type PropsPaso } from './tipos';
import { Icono } from '../componentes/Iconos';
import { CampoGrupo } from '../componentes/CampoGrupo';

export function PasoDatos({ plan, cambiar }: PropsPaso) {
  const multigrado = plan.grados.length > 1;
  return (
    <div className="space-y-8">
      <details className="group">
        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2.5 text-[15px] text-slate-700 [&::-webkit-details-marker]:hidden">
          <span className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-blue-100 text-blue-700"><Icono nombre={TIPOS[plan.tipo].icono} tamano={20} grosor={2.2} /></span>
          <span>Estás armando: <b className="text-slate-900">{TIPOS[plan.tipo].nombre}</b></span>
          <span className="inline-flex min-h-9 items-center rounded-lg px-1 text-sm font-extrabold text-blue-700 underline">Cambiar</span>
        </summary>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Tipo de planificación">
          {(Object.keys(TIPOS) as TipoPlanificacion[]).map((t) => (
            <Pildora key={t} activa={plan.tipo === t} onClick={() => cambiar({ tipo: t })}>{TIPOS[t].nombre}</Pildora>
          ))}
        </div>
        <p className="mt-2 mb-0 text-sm text-slate-600">{TIPOS[plan.tipo].descripcion} Al cambiar no se pierde nada de lo que cargaste.</p>
      </details>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Campo
            etiqueta="Título"
            valor={plan.titulo}
            onCambio={(v) => cambiar({ titulo: v })}
            placeholder={plan.tipo === 'proyecto' ? 'Ej.: ¿De dónde viene el agua que tomamos?' : 'Ej.: Las fracciones en la vida cotidiana'}
          />
        </div>
        <Campo etiqueta="Docente" valor={plan.docente} onCambio={(v) => cambiar({ docente: v })} />
        <Campo etiqueta="Escuela" valor={plan.escuela} onCambio={(v) => cambiar({ escuela: v })} placeholder="Ej.: Escuela N.º 123, Montevideo" />
        <CampoGrupo valor={plan} onCambio={cambiar} />
        <div className="grid grid-cols-2 gap-3">
          <Campo etiqueta="Desde" tipo="date" valor={plan.desde} onCambio={(v) => cambiar({ desde: v })} />
          <Campo etiqueta="Hasta" tipo="date" valor={plan.hasta} onCambio={(v) => cambiar({ hasta: v })} />
        </div>
      </section>

      <section>
        <h3 className="mb-2 font-semibold text-slate-900">Grado</h3>
        <SelectorGrado grados={plan.grados} onCambio={(grados) => cambiar({ grados, ucIds: ucIdsParaGrados(plan.ucIds, grados) })} />
        {multigrado && (
          <p className="mt-2 text-sm text-slate-600">En los pasos siguientes vas a elegir criterios y contenidos de cada grado por separado.</p>
        )}
      </section>

      <section>
        <h3 className="mb-1 font-semibold text-slate-900">Unidades curriculares</h3>
        <p className="mb-3 text-sm text-slate-600">Podés elegir varias para una propuesta interdisciplinaria.</p>
        <div className="space-y-4">
          {ESPACIOS.map((esp) => (
            <div key={esp.nombre}>
              <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <span className={`h-2.5 w-2.5 rounded-full ${esp.color}`} aria-hidden /> {esp.nombre}
              </p>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {programasDeGrados(plan.grados).filter((p) => p.espacio === esp.nombre).map((p) => (
                  <TarjetaCasilla key={p.id} marcada={plan.ucIds.includes(p.id)} onCambio={(v) => cambiar({ ucIds: alternar(plan.ucIds, p.id, v) })}>
                    {p.nombre}
                  </TarjetaCasilla>
                ))}
              </div>
            </div>
          ))}
        </div>
        {plan.ucIds.length > 1 && (
          <div className="mt-3">
            <Aviso tono="exito">Propuesta interdisciplinaria con {plan.ucIds.length} unidades curriculares.</Aviso>
          </div>
        )}
      </section>
    </div>
  );
}
