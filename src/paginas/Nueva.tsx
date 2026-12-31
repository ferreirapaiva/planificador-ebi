import { useEffect, useRef } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { chequeosDe, comoViene } from '../datos/avance';
import { buscarContenido, buscarUC } from '../datos/consultas';
import { db, estaVacia, leerPerfil, MESES_LECTIVOS, NOMBRE_MES, planificacionVacia, TIPOS, type PlanAnual, type Planificacion, type TipoPlanificacion } from '../datos/db';
import { datosGrupoActivo, perteneceAlGrupo, useGrupos } from '../datos/grupos';
import { hoyIso } from '../datos/planSemanal';
import { Icono, type NombreIcono } from '../componentes/Iconos';
import { colorDeClase } from '../semana/colores';

const FOCO = 'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-600';
const SUBRAYADO = 'inline-flex min-h-11 items-center font-semibold text-slate-900 underline underline-offset-3 hover:text-blue-700';
const H2 = 'm-0 text-[24px] font-bold text-slate-900';
const FONDO: Record<TipoPlanificacion, string> = { unidad: 'bg-cielo', proyecto: 'bg-sol', secuencia: 'bg-pasto' };

const ORGANIZAR: { to: string; titulo: string; texto: string; icono: NombreIcono }[] = [
  { to: '/nuevo-plan-semanal?alcance=semana', titulo: 'Plan semanal', texto: 'El horario para pegar en el aula', icono: 'calendario' },
  { to: '/nuevo-plan-semanal?alcance=dia', titulo: 'Plan diario', texto: 'Un día con sus momentos', icono: 'reloj' },
  { to: '/programas', titulo: 'Programas', texto: 'Todos los contenidos y criterios', icono: 'libro' },
  { to: '/cuaderno', titulo: 'Cuaderno de lectura', texto: 'El de 1.º, página por página', icono: 'juicio' },
  { to: '/horarios-fijos', titulo: 'Horarios fijos', texto: 'Lo que se repite cada semana', icono: 'reloj' },
  { to: '/seguimiento', titulo: 'Avance del programa', texto: 'Qué ya trabajaste', icono: 'grafico' },
];

function Seguir({ p }: { p: Planificacion }) {
  return (
    <li>
      <Link to={`/planificacion/${p.id}`} className={`flex min-h-[60px] flex-wrap items-center gap-x-5 gap-y-1 rounded-[14px] border-2 border-slate-900 bg-white px-[18px] py-3 text-slate-900 hover:bg-slate-100 ${FOCO}`}>
        <span className="font-titulo min-w-0 flex-[1_1_14rem] text-[19px] leading-tight font-bold break-words">{p.titulo.trim() || 'Sin título'}</span>
        <span className="text-[15px] text-slate-700">
          {TIPOS[p.tipo].nombre}, {comoViene(p)}
        </span>
      </Link>
    </li>
  );
}

/** El año de un vistazo: en cada mes, qué áreas tienen temas ubicados y cuántos. */
function Anual({ plan }: { plan: PlanAnual }) {
  const meses = new Map<number, Map<string, number>>();
  for (const [id, ms] of Object.entries(plan.distribucion)) {
    const uc = buscarContenido(id)?.uc.id;
    if (!uc || !plan.ucIds.includes(uc)) continue;
    for (const m of ms) meses.set(m, (meses.get(m) ?? new Map()).set(uc, (meses.get(m)?.get(uc) ?? 0) + 1));
  }
  const hoy = hoyIso(), esteMes = plan.anio === Number(hoy.slice(0, 4)) ? Number(hoy.slice(5, 7)) : 0;
  const caja = useRef<HTMLDivElement>(null);
  // En el celular los meses no entran todos: se empieza por el de ahora.
  useEffect(() => {
    const c = caja.current, m = c?.querySelector<HTMLElement>('[data-ahora]');
    if (c && m) c.scrollLeft = m.offsetLeft - c.offsetLeft;
  }, [plan.id]);
  return (
    <div ref={caja} tabIndex={0} role="group" aria-label="Meses del año" className={`overflow-x-auto ${FOCO}`}>
      <ol className="m-0 grid min-w-[1180px] list-none grid-cols-10 gap-2 p-0">
        {MESES_LECTIVOS.map((m) => {
          const areas = [...(meses.get(m) ?? [])].sort((a, b) => b[1] - a[1]);
          return (
            <li key={m} data-ahora={m === esteMes || undefined} className="flex min-w-0 flex-col gap-1.5">
              <b className={`rounded-[8px] px-2 py-1.5 text-[15px] ${m === esteMes ? 'bg-sol text-tinta' : 'text-slate-900'}`}>{NOMBRE_MES[m]}{m === esteMes && <span className="sr-only"> (este mes)</span>}</b>
              {areas.slice(0, 4).map(([uc, n]) => {
                const nombre = buscarUC(uc)?.nombre ?? '';
                return (
                  <span key={uc} className={`rounded-[10px] px-2 py-1.5 text-[13px] leading-tight ${colorDeClase({ area: nombre, actividad: '' })}`}>
                    <b className="block hyphens-auto break-words" lang="es">{nombre}</b>{n} {n === 1 ? 'tema' : 'temas'}
                  </span>
                );
              })}
              {areas.length > 4 && <span className="px-2 text-[13px] font-semibold text-slate-700">y {areas.length - 4} {areas.length === 5 ? 'espacio' : 'espacios'} más</span>}
              {areas.length === 0 && <span className="rounded-[10px] border-2 border-dashed border-slate-400 p-2 text-[13px] font-semibold text-slate-600">Sin temas</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** La entrada a «Planificar»: empezar algo, seguir lo que quedó a medias y ver el año. */
export function NuevaPlanificacion() {
  const { activo } = useGrupos();
  const datos = useLiveQuery(async () => ({
    didacticas: await db.planificaciones.orderBy('modificada').reverse().toArray(),
    anuales: await db.planesAnuales.orderBy('modificada').reverse().toArray(),
  }), []);
  const propias = (datos?.didacticas ?? []).filter((p) => perteneceAlGrupo(p, activo) && !estaVacia(p));
  // Primero lo que falta terminar; dentro de cada parte, lo último que se tocó.
  const incompleta = (p: Planificacion) => chequeosDe(p).some((x) => !x.ok);
  const seguir = [...propias.filter(incompleta), ...propias.filter((p) => !incompleta(p))].slice(0, 4);
  const anuales = (datos?.anuales ?? []).filter((p) => perteneceAlGrupo(p, activo));
  const anual = anuales.find((p) => p.anio === Number(hoyIso().slice(0, 4))) ?? anuales[0];

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-[32px] leading-[1.1] font-bold tracking-tight text-slate-900 sm:text-[40px]">¿Qué vas a planificar?</h1>
      <ul aria-label="Empezar una planificación" className="m-0 grid list-none gap-3 p-0 sm:grid-cols-3 sm:gap-4">
        {(Object.keys(TIPOS) as TipoPlanificacion[]).map((t) => (
          <li key={t}>
            <Link to={`/nueva/${t}`} className={`flex h-full flex-col justify-between gap-2 rounded-[14px] border-2 border-slate-900 p-4 text-tinta transition-transform hover:-translate-y-0.5 sm:min-h-[168px] sm:gap-3 sm:p-5 ${FOCO} ${FONDO[t]}`}>
              <span className="flex items-start gap-2">
                <span className="font-titulo min-w-0 flex-1 text-[22px] leading-[1.1] font-bold sm:text-[24px]">{TIPOS[t].nombre}</span>
                <Icono nombre={TIPOS[t].icono} tamano={22} className="shrink-0" />
              </span>
              <span className="text-[15px] leading-snug">{TIPOS[t].descripcion}</span>
            </Link>
          </li>
        ))}
      </ul>

      {datos && (
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(320px,400px)]">
          <section aria-labelledby="seguir" className="min-w-0">
            <div className="mb-2 flex flex-wrap items-baseline gap-x-4">
              <h2 id="seguir" className={`${H2} mr-auto`}>Seguí donde quedaste</h2>
              <Link to="/mis-planificaciones" className={SUBRAYADO}>Ver todo lo guardado</Link>
            </div>
            {seguir.length ? (
              <ul className="m-0 grid list-none gap-2.5 p-0">{seguir.map((p) => <Seguir key={p.id} p={p} />)}</ul>
            ) : (
              <p className="m-0 rounded-[14px] border-2 border-dashed border-slate-900 p-5 text-[16px] text-slate-700">
                Todavía no empezaste ninguna{activo ? ` para ${activo.nombre}` : ''}. Tocá una de las tres de arriba y la app te guía paso a paso.
              </p>
            )}
          </section>
          <section aria-labelledby="organizar" className="min-w-0">
            <h2 id="organizar" className={`${H2} mb-2 flex min-h-11 items-center`}>Para organizarte</h2>
            <ul className="m-0 grid list-none grid-cols-2 gap-2.5 p-0">
              {ORGANIZAR.map((o) => (
                <li key={o.to}>
                  <Link to={o.to} className={`flex h-full min-h-[104px] flex-col justify-between gap-2 rounded-[14px] border-2 border-slate-900 bg-white p-3.5 text-slate-900 hover:bg-slate-100 ${FOCO}`}>
                    <span className="flex items-start gap-1.5">
                      <span className="font-titulo min-w-0 flex-1 text-[16px] leading-tight font-bold sm:text-[17px]">{o.titulo}</span>
                      <Icono nombre={o.icono} tamano={20} className="shrink-0" />
                    </span>
                    <span className="text-[13px] leading-snug text-slate-600">{o.texto}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {datos && (
        <section aria-labelledby="anual" className="flex min-w-0 flex-col gap-3 rounded-[14px] border-2 border-slate-900 bg-white p-5">
          <div className="flex flex-wrap items-baseline gap-x-4">
            <h2 id="anual" className={`${H2} mr-auto`}>Tu plan anual{anual ? ` ${anual.anio}` : ''}</h2>
            {anual && <Link to={`/plan-anual/${anual.id}`} className={SUBRAYADO}>Abrir el plan anual</Link>}
          </div>
          {anual ? (
            <Anual plan={anual} />
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <p className="m-0 min-w-0 flex-[1_1_18rem] text-[16px] text-slate-700">Repartí los contenidos del programa en los meses del año y mirá qué te falta planificar.</p>
              <Link to="/nuevo-plan-anual" className={`inline-flex min-h-11 items-center rounded-[12px] bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700 ${FOCO}`}>Crear el plan anual</Link>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

/** Crea una planificación del tipo elegido (con los datos recordados y los del grupo) y abre el asistente. */
export function CrearPlanificacion() {
  const { tipo } = useParams();
  const navegar = useNavigate();
  const creada = useRef(false);
  const valido = !!tipo && tipo in TIPOS;
  useEffect(() => {
    if (!valido || creada.current) return; // StrictMode ejecuta los efectos dos veces en desarrollo
    creada.current = true;
    datosGrupoActivo().then(async (g) => {
      const p = { ...planificacionVacia(), ...leerPerfil(), ...(g ?? {}), tipo: tipo as TipoPlanificacion };
      await db.planificaciones.add(p);
      navegar(`/planificacion/${p.id}`, { replace: true });
    });
  }, [valido, tipo, navegar]);
  if (!valido) return <Navigate to="/nueva" replace />;
  return <p className="text-slate-500">Creando planificación…</p>;
}
