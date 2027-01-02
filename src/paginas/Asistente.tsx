import { useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { db, estaVacia, TIPOS, type Planificacion } from '../datos/db';
import { fechaCorta } from '../datos/aula';
import { chequeosDe } from '../datos/avance';
import { buscarContenido, buscarCriterio, buscarUC } from '../datos/consultas';
import { useAutoguardado } from '../componentes/useAutoguardado';
import { Boton } from '../componentes/ui';
import { Guardado } from '../componentes/Guardado';
import { Pasos } from '../componentes/Pasos';
import { Icono } from '../componentes/Iconos';
import { PasoDatos } from '../asistente/PasoDatos';
import { PasoLogros } from '../asistente/PasoLogros';
import { PasoContenidos } from '../asistente/PasoContenidos';
import { PasoEvaluacion } from '../asistente/PasoEvaluacion';
import { PasoEnsenanza } from '../asistente/PasoEnsenanza';
import { PasoRevision } from '../asistente/PasoRevision';
import { nombresGrados } from '../datos/grados';

const PASOS = [
  { titulo: 'Datos generales', pregunta: '¿Qué, para quién y cuándo?', nota: 'Para el borrador' },
  { titulo: 'Logros', pregunta: '¿Qué quiero que logren?', nota: 'Para el borrador' },
  { titulo: 'Contenidos', pregunta: '¿Qué voy a enseñar?', nota: 'Para el borrador' },
  { titulo: 'Evaluación', pregunta: '¿Cómo sabré que lo lograron?', nota: 'Puede esperar' },
  { titulo: 'Enseñanza', pregunta: '¿Cómo lo voy a enseñar?', nota: 'Puede esperar' },
  { titulo: 'Revisión', pregunta: 'Revisá, descargá o imprimí', nota: 'Ver y descargar' },
];

const contar = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

/** Quita criterios y contenidos que ya no corresponden a las UC o grados elegidos. */
function depurar(p: Planificacion): Planificacion {
  const vale = (r?: { uc: { id: string }; grado: number }) => !!r && p.ucIds.includes(r.uc.id) && p.grados.includes(r.grado);
  const criterios = p.criterios.filter((id) => vale(buscarCriterio(id)));
  return {
    ...p,
    criterios,
    metas: p.metas && Object.fromEntries(Object.entries(p.metas).filter(([id]) => criterios.includes(id))),
    contenidos: p.contenidos.filter((id) => vale(buscarContenido(id))),
    instrumentos: p.instrumentos.map((i) => ({ ...i, filas: i.filas.filter((f) => f.texto || criterios.includes(f.criterioId)) })),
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
  const ultimo = PASOS.length - 1, chequeos = chequeosDe(plan), faltaBorrador = chequeos.filter((c) => c.borrador && !c.ok);
  const deQue = [TIPOS[plan.tipo].nombre, plan.grupo.trim() || nombresGrados(plan.grados)].join(', ');

  return (
    <div ref={arriba} className="scroll-mt-4 space-y-6">
      <header className="no-imprimir flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="m-0 min-w-0 text-[15px] font-bold break-words text-blue-700">{[deQue, plan.titulo.trim()].filter(Boolean).join(': ')}</p>
          <Guardado estado={estado} />
        </div>
        <Pasos pasos={PASOS} actual={paso} onIr={irAPaso} puedeIr={(i) => i === 0 || plan.ucIds.length > 0} hecho={(i) => { const l = chequeos.filter((c) => c.paso === i); return l.length > 0 && l.every((c) => c.ok); }} />
        <p className="m-0 text-[15px] text-slate-700" aria-live="polite">
          {chequeos.every((c) => c.ok) ? (
            <b className="text-slate-900">La planificación está completa.</b>
          ) : faltaBorrador.length ? (
            <>Con los pasos 1, 2 y 3 ya tenés un borrador para usar. {faltaBorrador.length < 4 && <>Te falta: {faltaBorrador.map((c) => c.texto.toLowerCase()).join(', ')}.</>}</>
          ) : (
            <><b className="text-slate-900">Ya tenés un borrador para usar.</b> La evaluación y las clases las podés completar más adelante.</>
          )}
        </p>
      </header>

      <div className={paso < ultimo ? 'grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(280px,320px)]' : ''}>
        <section className="min-w-0">
          <h1 className="no-imprimir mb-5 text-[32px] leading-[1.1] font-bold tracking-tight text-slate-900 sm:text-[40px]">{PASOS[paso].pregunta}</h1>
          {paso === 0 && <PasoDatos {...props} />}
          {paso === 1 && <PasoLogros {...props} />}
          {paso === 2 && <PasoContenidos {...props} />}
          {paso === 3 && <PasoEvaluacion {...props} />}
          {paso === 4 && <PasoEnsenanza {...props} />}
          {paso === 5 && <PasoRevision {...props} irAPaso={irAPaso} />}
        </section>
        {paso < ultimo && (
          <aside aria-label="Tu planificación" className="hidden flex-col gap-3 rounded-[14px] border-2 border-slate-900 bg-white p-5 shadow-[7px_7px_0_var(--color-sol)] lg:sticky lg:top-4 lg:flex">
            <p className="m-0 text-[13px] font-bold text-blue-700">{deQue}</p>
            <h2 className="m-0 text-[26px] leading-[1.1] font-bold break-words text-slate-900">{plan.titulo.trim() || 'Sin título todavía'}</h2>
            <p className="m-0 text-[15px] text-slate-700">
              {plan.ucIds.map((x) => buscarUC(x)?.nombre).filter(Boolean).join(', ') || 'Sin unidades curriculares'}.
              {plan.desde && ` Desde el ${fechaCorta(plan.desde)}${plan.hasta ? ` hasta el ${fechaCorta(plan.hasta)}` : ''}`}
            </p>
            <ul className="m-0 list-none space-y-1 p-0 text-[16px] font-bold text-slate-900">
              <li>{contar(plan.criterios.length, 'criterio de logro', 'criterios de logro')}</li>
              <li>{contar(plan.contenidos.length, 'contenido', 'contenidos')}</li>
              <li>{contar(plan.clases.length, 'clase', 'clases')}</li>
            </ul>
            <Boton disabled={!puedeAvanzar} onClick={() => irAPaso(paso + 1)}>Seguir a {PASOS[paso + 1].titulo.toLowerCase()}</Boton>
            {!faltaBorrador.length && paso + 1 < ultimo && <Boton variante="secundario" onClick={() => irAPaso(ultimo)}>Ver el borrador</Boton>}
            <Boton variante="secundario" onClick={() => navegar('/nueva')}>Guardar y salir</Boton>
          </aside>
        )}
      </div>

      <footer className="no-imprimir flex flex-wrap items-center justify-between gap-2">
        <Boton variante="secundario" onClick={() => (paso === 0 ? navegar('/nueva') : irAPaso(paso - 1))}>
          <Icono nombre="atras" tamano={18} grosor={2.4} />
          {paso === 0 ? 'Volver a Planificar' : 'Anterior'}
        </Boton>
        {!puedeAvanzar && <span className="text-sm font-semibold text-amarillo-800">Elegí al menos una unidad curricular para seguir.</span>}
        {paso < ultimo && (
          <Boton disabled={!puedeAvanzar} onClick={() => irAPaso(paso + 1)}>
            Siguiente: {PASOS[paso + 1].titulo}
            <Icono nombre="flecha" tamano={18} grosor={2.4} />
          </Boton>
        )}
      </footer>
    </div>
  );
}
