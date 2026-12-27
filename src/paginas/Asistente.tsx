import { useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { db, estaVacia, TIPOS, type Planificacion } from '../datos/db';
import { buscarContenido, buscarCriterio } from '../datos/consultas';
import { useAutoguardado } from '../componentes/useAutoguardado';
import { Boton } from '../componentes/ui';
import { Pasos } from '../componentes/Pasos';
import { Icono } from '../componentes/Iconos';
import { PasoDatos } from '../asistente/PasoDatos';
import { PasoLogros } from '../asistente/PasoLogros';
import { PasoContenidos } from '../asistente/PasoContenidos';
import { PasoEvaluacion } from '../asistente/PasoEvaluacion';
import { PasoEnsenanza } from '../asistente/PasoEnsenanza';
import { PasoRevision } from '../asistente/PasoRevision';

const PASOS = [
  { titulo: 'Datos generales', pregunta: '¿Qué, para quién y cuándo?' },
  { titulo: 'Logros', pregunta: '¿Qué quiero que logren?' },
  { titulo: 'Contenidos', pregunta: '¿Qué voy a enseñar?' },
  { titulo: 'Evaluación', pregunta: '¿Cómo sabré que lo lograron?' },
  { titulo: 'Enseñanza', pregunta: '¿Cómo lo voy a enseñar?' },
  { titulo: 'Revisión', pregunta: 'Revisá, descargá o imprimí' },
];

/** Quita criterios y contenidos que ya no corresponden a las UC o grados elegidos. */
function depurar(p: Planificacion): Planificacion {
  const vale = (r?: { uc: { id: string }; grado: number }) => !!r && p.ucIds.includes(r.uc.id) && p.grados.includes(r.grado);
  const criterios = p.criterios.filter((id) => vale(buscarCriterio(id)));
  return {
    ...p,
    criterios,
    metas: p.metas && Object.fromEntries(Object.entries(p.metas).filter(([id]) => criterios.includes(id))),
    contenidos: p.contenidos.filter((id) => vale(buscarContenido(id))),
    instrumentos: p.instrumentos.map((i) => ({ ...i, filas: i.filas.filter((f) => criterios.includes(f.criterioId)) })),
  };
}

export function Asistente() {
  const { id } = useParams();
  const navegar = useNavigate();
  const arriba = useRef<HTMLDivElement>(null);
  const { plan, estado, cambiar } = useAutoguardado<Planificacion>(id!, db.planificaciones, estaVacia, (nuevo, c) => ('ucIds' in c || 'grados' in c ? depurar(nuevo) : nuevo));

  if (plan === undefined) return <p className="text-slate-500">Cargando…</p>;
  if (plan === null)
    return (
      <p>
        No encontramos esa planificación. <Link className="text-blue-700 underline" to="/mis-planificaciones">Ver mis planificaciones</Link>
      </p>
    );

  const irAPaso = (n: number) => {
    cambiar({ paso: n });
    arriba.current?.scrollIntoView({ behavior: 'smooth' });
  };
  const paso = plan.paso;
  const puedeAvanzar = paso !== 0 || plan.ucIds.length > 0;
  const props = { plan, cambiar };

  return (
    <div ref={arriba} className="space-y-6">
      <header className="no-imprimir flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <p className="m-0 text-[11px] font-extrabold tracking-[0.08em] text-blue-600 uppercase">
            {TIPOS[plan.tipo].nombre} · {plan.grados.map((g) => `${g}.º`).join(' y ')}
            {plan.grupo && ` · ${plan.grupo}`}
          </p>
          <h1 className="m-0 text-[32px] leading-[1.1] font-bold tracking-tight sm:text-[40px] text-slate-900">{plan.titulo || 'Nueva planificación'}</h1>
        </div>
        <span
          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-extrabold ${estado === 'guardado' ? 'bg-menta-50 text-menta-700' : 'bg-slate-100 text-slate-500'}`}
          aria-live="polite"
        >
          {estado === 'guardado' ? <Icono nombre="check" tamano={16} grosor={2.6} /> : null}
          {estado === 'guardado' ? 'Guardado en este equipo' : 'Guardando…'}
        </span>
      </header>

      <Pasos pasos={PASOS} actual={paso} onIr={irAPaso} puedeIr={(i) => i === 0 || plan.ucIds.length > 0} />

      <section className="rounded-[16px] bg-white p-5 shadow-suave sm:p-7 print:rounded-none print:p-0 print:shadow-none">
        <h2 className="no-imprimir mb-5 text-[26px] font-extrabold tracking-tight text-slate-900">{PASOS[paso].pregunta}</h2>
        {paso === 0 && <PasoDatos {...props} />}
        {paso === 1 && <PasoLogros {...props} />}
        {paso === 2 && <PasoContenidos {...props} />}
        {paso === 3 && <PasoEvaluacion {...props} />}
        {paso === 4 && <PasoEnsenanza {...props} />}
        {paso === 5 && <PasoRevision {...props} irAPaso={irAPaso} />}
      </section>

      <footer className="no-imprimir flex flex-wrap items-center justify-between gap-2">
        <Boton variante="secundario" onClick={() => (paso === 0 ? navegar('/mis-planificaciones') : irAPaso(paso - 1))}>
          <Icono nombre="atras" tamano={18} grosor={2.4} />
          {paso === 0 ? 'Mis planificaciones' : 'Anterior'}
        </Boton>
        {!puedeAvanzar && <span className="text-sm font-semibold text-amarillo-800">Elegí al menos una unidad curricular para seguir.</span>}
        {paso < PASOS.length - 1 && (
          <Boton disabled={!puedeAvanzar} onClick={() => irAPaso(paso + 1)}>
            Siguiente: {PASOS[paso + 1].titulo}
            <Icono nombre="flecha" tamano={18} grosor={2.4} />
          </Boton>
        )}
      </footer>
    </div>
  );
}
