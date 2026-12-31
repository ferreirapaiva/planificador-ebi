import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, leerPerfil, type BloqueHorario, type DiaPlan, type PlanSemanal, type Planificacion } from '../datos/db';
import {
  bloqueVacio,
  clasesConFecha,
  fechasDel,
  hojaPara,
  materialesParaPreparar,
  nombreDia,
  ordenarBloques,
  planSemanalVacio,
  rearmarDias,
  sumarDias,
  tituloPlan,
} from '../datos/planSemanal';
import { calendarioDe, useCalendario } from '../datos/useCalendario';
import { colocarClase, faltantes, ponerFijos } from '../datos/horarioFijo';
import { semanalVacio } from '../datos/vacios';
import { motivoSinClase } from '../datos/calendario';
import { borrarItem } from '../datos/borrar';
import { fecha as fechaCorta, ESTILOS_DOCUMENTO } from '../componentes/Documento';
import { AreaTexto, Aviso, Boton, Campo, Pildora } from '../componentes/ui';
import { BotonesExportar } from '../componentes/BotonesExportar';
import { useConfirmar } from '../componentes/Confirmar';
import { reponer, useDeshacer, useDeshacerAca } from '../componentes/Deshacer';
import { MenuMas } from '../componentes/MenuMas';
import { Guardado } from '../componentes/Guardado';
import { useAutoguardado } from '../componentes/useAutoguardado';
import { Icono } from '../componentes/Iconos';
import { DocumentoSemanal } from '../planSemanal/DocumentoSemanal';
import { CampoArea, ContenidosDelMomento } from '../planSemanal/AreaYContenidos';
import { HorarioImpreso } from '../planSemanal/HorarioImpreso';
import { DialogoReutilizar } from '../componentes/Reutilizar';
import { CampoGrupo } from '../componentes/CampoGrupo';
import { datosGrupoActivo, mismoGrupo, perteneceAlGrupo, useGrupos } from '../datos/grupos';

const cuando = (ms: number) => new Date(ms).toLocaleDateString('es-UY', { day: 'numeric', month: 'short', year: 'numeric' });
const diaCorto = (iso: string) => nombreDia(iso).split(' ').slice(0, 2).join(' ').replace(',', '');

/** Rutinas que se agregan con un clic. */
const RUTINAS: { nombre: string; minutos: number }[] = [
  { nombre: 'Recreo', minutos: 15 },
  { nombre: 'Comedor', minutos: 30 },
  { nombre: 'Educación Física', minutos: 45 },
  { nombre: 'Inglés', minutos: 45 },
];

/** Crea un plan (de un día o de la semana) con los datos recordados del docente y lo abre. */
export function NuevoPlanSemanal() {
  const navegar = useNavigate();
  const [parametros] = useSearchParams();
  const creado = useRef(false);
  useEffect(() => {
    if (creado.current) return;
    creado.current = true;
    datosGrupoActivo().then(async (g) => {
      const vacio = planSemanalVacio(leerPerfil(), parametros.get('alcance') === 'dia' ? 'dia' : 'semana');
      const pedida = parametros.get('fecha') ?? '';
      const dias = /^\d{4}-\d{2}-\d{2}$/.test(pedida) ? fechasDel(vacio.alcance, pedida) : null;
      const base = dias ? { ...vacio, fecha: dias[0], dias: dias.map((fecha) => ({ fecha, bloques: [] })) } : vacio;
      const p = g ? { ...base, grupoId: g.grupoId, grupo: g.grupo, escuela: g.escuela ?? base.escuela, docente: g.docente ?? base.docente } : base;
      // Los horarios fijos del grupo ya vienen puestos (menos en los días que tienen su propio plan).
      const todos = await db.grupos.toArray();
      const grupo = todos.find((x) => x.id === (parametros.get('grupo') ?? p.grupoId)) ?? (!p.grupoId ? (todos.find((x) => perteneceAlGrupo(p, x)) ?? (todos.length === 1 && !p.grupo.trim() ? todos[0] : undefined)) : undefined);
      const suyo: PlanSemanal = grupo ? { ...p, grupoId: grupo.id, grupo: grupo.nombre, escuela: grupo.escuela.trim() || p.escuela, docente: grupo.docente.trim() || p.docente } : p;
      if (grupo?.horario?.length) {
        const otros = (await db.planesSemanales.toArray()).filter((x) => perteneceAlGrupo(x, grupo)).flatMap((x) => x.dias.map((d) => d.fecha));
        const cal = await calendarioDe(Number(suyo.fecha.slice(0, 4)), suyo);
        suyo.dias = suyo.dias.map((d) => (otros.includes(d.fecha) ? d : ponerFijos([d], grupo.horario!, cal)[0]));
      }
      await db.planesSemanales.add(suyo);
      const pedido = suyo.dias.find((d) => d.fecha === parametros.get('dia'))?.bloques.find((b) => b.fijo && b.fijo === parametros.get('fijo'));
      navegar(`/plan-semanal/${suyo.id}${pedido ? `?momento=${pedido.id}` : ''}`, { replace: true });
    });
  }, [navegar, parametros]);
  return <p className="text-slate-500">Creando plan…</p>;
}

export function TarjetaSemanal({ p }: { p: PlanSemanal }) {
  const navegar = useNavigate();
  const confirmar = useConfirmar();
  const deshacer = useDeshacer();
  const [reutilizando, setReutilizando] = useState(false);
  const bloques = p.dias.reduce((n, d) => n + d.bloques.length, 0);
  return (
    <article className="flex flex-col rounded-[16px] bg-menta-50 p-5">
      <p className="m-0 flex items-center gap-2 text-[11px] font-extrabold tracking-[0.08em] text-menta-700 uppercase">
        <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-white text-menta-700">
          <Icono nombre="reloj" tamano={18} />
        </span>
        {p.alcance === 'dia' ? 'Plan diario' : 'Plan semanal'}
        {p.grupo && ` · ${p.grupo}`}
      </p>
      <Link to={`/plan-semanal/${p.id}`} className="mt-2 text-lg leading-snug font-extrabold text-slate-900 hover:text-blue-700">
        {tituloPlan(p)}
      </Link>
      <p className="mt-1 text-sm text-slate-600">
        {bloques} {bloques === 1 ? 'momento' : 'momentos'} en el horario · {materialesParaPreparar(p).length} materiales
      </p>
      <p className="mt-auto pt-3 text-xs text-slate-400">Modificado: {cuando(p.modificada)}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Boton onClick={() => navegar(`/plan-semanal/${p.id}`)}>Abrir</Boton>
        <MenuMas
          de={tituloPlan(p)}
          opciones={[
            { texto: 'Horario para imprimir', ayuda: 'En una sola hoja, para pegar en el aula', icono: 'imprimir', onClick: () => navegar(`/plan-semanal/${p.id}?vista=horario`) },
            { texto: 'Reutilizar', ayuda: 'Copiarlo para otra fecha u otro grupo', icono: 'copiar', onClick: () => setReutilizando(true) },
            {
              texto: 'Eliminar',
              peligro: true,
              onClick: async () => {
                const ok = await confirmar({ titulo: `¿Eliminar el plan «${tituloPlan(p)}»?`, mensaje: 'Se borra de este equipo. Las clases de tus planificaciones no se borran.', aceptar: 'Eliminar', peligro: true });
                if (ok) deshacer(`Se eliminó «${tituloPlan(p)}».`, await borrarItem(db.planesSemanales, p.id));
              },
            },
          ]}
        />
      </div>
      {reutilizando && <DialogoReutilizar tipo="semanal" item={p} onCerrar={() => setReutilizando(false)} />}
    </article>
  );
}

function ListaPlanesSemanales() {
  const { activo } = useGrupos();
  const todos = useLiveQuery(() => db.planesSemanales.orderBy('fecha').reverse().toArray(), []);
  if (!todos) return null;
  const planes = todos.filter((p) => perteneceAlGrupo(p, activo));
  if (planes.length === 0)
    return <p className="text-sm text-slate-600">Todavía no armaste ningún plan del día o de la semana{activo ? ` para ${activo.nombre}` : ''}.</p>;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {planes.map((p) => (
        <TarjetaSemanal key={p.id} p={p} />
      ))}
    </div>
  );
}

export function PlanesSemanales() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <div className="mr-auto">
          <h1 className="text-[32px] leading-[1.1] font-bold tracking-tight sm:text-[40px] text-slate-900">Plan diario y semanal</h1>
          <p className="mt-1 max-w-2xl text-slate-600">
            Armá el horario del día o de la semana con las clases de tus secuencias, unidades y proyectos. Cada momento lleva su horario y sus
            materiales, y la app junta todo lo que tenés que preparar.
          </p>
        </div>
        <Link to="/nuevo-plan-semanal?alcance=dia" className="inline-flex min-h-11 items-center gap-2 rounded-[12px] border-2 border-slate-900 bg-white px-5 text-sm font-extrabold text-slate-900 hover:border-blue-300 hover:bg-blue-50">
          <Icono nombre="nueva" tamano={18} grosor={2.4} />
          Plan del día
        </Link>
        <Link to="/nuevo-plan-semanal?alcance=semana" className="inline-flex min-h-11 items-center gap-2 rounded-[12px] bg-blue-600 px-5 text-sm font-extrabold text-white hover:bg-blue-700">
          <Icono nombre="nueva" tamano={18} grosor={2.4} />
          Plan de la semana
        </Link>
      </div>
      <ListaPlanesSemanales />
    </div>
  );
}

const HORA = 'mt-1 block min-h-11 w-full min-w-0 rounded-[14px] border-[1.5px] border-slate-900 bg-white px-2 text-[15px] focus:border-blue-500 focus:outline-none';

function EditorBloque({ bloque, grados, onCambio, onBorrar }: { bloque: BloqueHorario; grados: number[]; onCambio: (b: BloqueHorario) => void; onBorrar: () => void }) {
  const set = (k: keyof BloqueHorario) => (v: string) => onCambio({ ...bloque, [k]: v });
  return (
    <div id={`momento-${bloque.id}`} className="scroll-mt-28 rounded-[16px] border-[1.5px] border-slate-900 bg-white p-3 focus-within:border-blue-300 sm:p-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="grid min-w-0 flex-[1_1_15rem] grid-cols-[repeat(auto-fit,minmax(8.75rem,1fr))] gap-2 sm:max-w-80">
          <label className="block min-w-0">
            <span className="text-sm font-bold text-slate-700">Desde</span>
            <input type="time" value={bloque.inicio} onChange={(e) => set('inicio')(e.target.value)} className={HORA} />
          </label>
          <label className="block min-w-0">
            <span className="text-sm font-bold text-slate-700">Hasta</span>
            <input type="time" value={bloque.fin} onChange={(e) => set('fin')(e.target.value)} className={HORA} />
          </label>
        </div>
        <div className="flex min-w-0 flex-[2_1_15rem] items-end gap-2">
          <div className="min-w-0 flex-1">
            <CampoArea bloque={bloque} onCambio={onCambio} />
          </div>
          <button type="button" onClick={onBorrar} aria-label="Quitar este momento del horario" title="Quitar" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-red-50 hover:text-red-600">
            ✕
          </button>
        </div>
      </div>
      <ContenidosDelMomento bloque={bloque} grados={grados} onCambio={onCambio} />
      <div className="mt-3">
        <Campo etiqueta="Actividad" valor={bloque.actividad} onCambio={set('actividad')} placeholder="Ej.: ¿Cuánto mide el patio?" />
      </div>
      {bloque.origen && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-blue-700">
          <Icono nombre="libro" tamano={14} />
          De la planificación{' '}
          <Link to={`/planificacion/${bloque.origen.planificacionId}`} className="underline hover:text-blue-900">
            {bloque.origen.titulo}
          </Link>
        </p>
      )}
      <div className="mt-3 grid gap-3 sm:grid-cols-[2fr_1fr]">
        <AreaTexto etiqueta="Qué se hace" valor={bloque.detalle} onCambio={set('detalle')} filas={3} placeholder="Consigna, momentos, agrupamiento…" />
        <AreaTexto etiqueta="Materiales" valor={bloque.materiales} onCambio={set('materiales')} filas={3} placeholder="Uno por línea o separados por coma" />
      </div>
      {(bloque.actividad.trim() || bloque.detalle.trim() || !!bloque.contenidos?.length) && (
        <div className="mt-3">
          <Link
            to={hojaPara(bloque)}
            className="inline-flex min-h-11 items-center gap-2 rounded-[12px] border-2 border-slate-900 bg-white px-5 text-sm font-extrabold text-slate-900 hover:border-blue-300 hover:bg-blue-50"
          >
            <Icono nombre="hoja" tamano={18} grosor={2.2} />
            Hoja de actividades para este momento
          </Link>
        </div>
      )}
    </div>
  );
}

/** Lista de clases de las planificaciones para traer al día elegido. */
function ElegirClase({ dia, planificaciones, enUso, onElegir, onCerrar }: { dia: DiaPlan; planificaciones: Planificacion[]; enUso: Set<string>; onElegir: (p: Planificacion, c: Planificacion['clases'][number]) => void; onCerrar: () => void }) {
  const conClases = planificaciones.filter((p) => p.clases.length > 0);
  return (
    <div className="rounded-[16px] border-2 border-blue-600 bg-blue-50 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h4 className="font-extrabold text-slate-900">Traer una clase para el {diaCorto(dia.fecha).toLowerCase()}</h4>
        <Boton variante="texto" onClick={onCerrar}>Cerrar</Boton>
      </div>
      {conClases.length === 0 ? (
        <p className="text-sm text-slate-700">
          Tus planificaciones todavía no tienen clases. Agregalas en el paso «Enseñanza» del asistente.{' '}
          <Link to="/mis-planificaciones" className="font-bold text-blue-700 underline">Ir a mis planificaciones</Link>
        </p>
      ) : (
        <div className="max-h-[26rem] space-y-4 overflow-y-auto pr-1">
          {conClases.map((p) => (
            <div key={p.id}>
              <p className="mb-1.5 text-xs font-extrabold tracking-[0.06em] text-blue-800 uppercase">{p.titulo || 'Sin título'}</p>
              <div className="flex flex-col gap-1.5">
                {p.clases.map((c, i) => {
                  const usada = enUso.has(c.id);
                  const deHoy = c.fecha === dia.fecha;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onElegir(p, c)}
                      className="flex flex-wrap items-center gap-2 rounded-[14px] bg-white px-3.5 py-2.5 text-left text-[15px] ring-1 ring-slate-200 hover:ring-2 hover:ring-blue-400"
                    >
                      <span className="font-bold text-slate-900">
                        {i + 1}. {c.titulo || `Clase ${i + 1}`}
                      </span>
                      {c.duracion && <span className="text-sm text-slate-500">{c.duracion}</span>}
                      {c.fecha && <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${deHoy ? 'bg-menta-500 text-white' : 'bg-slate-100 text-slate-600'}`}>{deHoy ? 'Es de este día' : fechaCorta(c.fecha)}</span>}
                      {usada && <span className="rounded-full bg-amarillo-50 px-2 py-0.5 text-xs font-bold text-amarillo-800">Ya está en el horario</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Los cinco días juntos (en pantallas anchas). Se toca un día o un momento y se edita abajo. */
function SemanaALaVista({ plan, avisos, elegido, onElegir }: { plan: PlanSemanal; avisos: Record<string, string[]>; elegido: number; onElegir: (dia: number, bloqueId?: string) => void }) {
  return (
    <div className="mb-6 hidden grid-cols-5 gap-2.5 lg:grid" role="group" aria-label="La semana completa">
      {plan.dias.map((d, i) => (
        <div key={d.fecha} className={`flex min-w-0 flex-col gap-1.5 rounded-[18px] p-2 ${i === elegido ? 'bg-blue-100 ring-2 ring-blue-600' : 'bg-slate-50'}`}>
          <button type="button" aria-pressed={i === elegido} onClick={() => onElegir(i)} className="rounded-[12px] px-2 py-1.5 text-left hover:bg-blue-50">
            <span className="block text-sm font-extrabold text-slate-900">{diaCorto(d.fecha)}</span>
            {avisos[d.fecha]?.map((a) => <span key={a} className="block text-xs font-semibold text-slate-600">{a}</span>)}
          </button>
          {ordenarBloques(d.bloques).map((b) => (
            <button key={b.id} type="button" onClick={() => onElegir(i, b.id)} title="Editar este momento" className="min-w-0 rounded-[12px] border-[1.5px] border-slate-900 bg-white px-2.5 py-1.5 text-left hover:border-blue-300">
              <span className="block text-xs font-bold text-slate-500">{b.inicio}{b.fin && `–${b.fin}`}</span>
              <span className="line-clamp-2 text-[13px] leading-snug font-bold break-words text-slate-900">{b.actividad || b.area || 'Sin nombre'}</span>
              {b.actividad && b.area && <span className="block truncate text-xs text-slate-600">{b.area}</span>}
            </button>
          ))}
          {!d.bloques.length && <span className="px-2 text-xs text-slate-500">Sin momentos</span>}
        </div>
      ))}
    </div>
  );
}

export function EditorPlanSemanal() {
  const { id } = useParams();
  const { plan, estado, cambiar } = useAutoguardado<PlanSemanal>(id!, db.planesSemanales, semanalVacio);
  const deshacer = useDeshacerAca();
  const { grupos } = useGrupos();
  const [parametros] = useSearchParams();
  const [vista, setVista] = useState<'armar' | 'horario' | 'documento'>(parametros.get('vista') === 'horario' ? 'horario' : 'armar');
  const [diaSel, setDiaSel] = useState(0);
  const [eligiendo, setEligiendo] = useState(false);
  /** Momento del horario al que se fue desde la vista de la semana. */
  const [momento, setMomento] = useState<string | null>(null);
  const documento = useRef<HTMLDivElement>(null);
  const todas = useLiveQuery(() => db.planificaciones.orderBy('modificada').reverse().toArray(), []);
  // Solo las del mismo grupo: las clases de otro grupo no van en este horario.
  const planificaciones = (todas ?? []).filter((p) => !plan || mismoGrupo(p, plan));
  const anio = Number((plan?.fecha ?? '').slice(0, 4)) || new Date().getFullYear();
  const calendario = useCalendario(anio, plan ?? null);

  useEffect(() => setDiaSel(0), [id]);
  // Desde «Semana» se llega a una clase: se abre su día y se la muestra.
  const pedido = parametros.get('momento');
  const cargado = !!plan;
  useEffect(() => {
    const i = pedido && plan ? plan.dias.findIndex((d) => d.bloques.some((b) => b.id === pedido)) : -1;
    if (i < 0) return;
    setDiaSel(i);
    setMomento(pedido);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedido, cargado, id]);
  useEffect(() => {
    if (!momento) return;
    const caja = document.getElementById(`momento-${momento}`);
    caja?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    caja?.querySelector('input')?.focus({ preventScroll: true });
    setMomento(null);
  }, [momento]);

  /** Vacaciones y efemérides de cada día, del plan anual de ese año (o del calendario sugerido). */
  const avisos = useMemo(() => {
    const r: Record<string, string[]> = {};
    if (!plan || !calendario) return r;
    const cal = calendario;
    for (const d of plan.dias) {
      r[d.fecha] = [
        ...cal.sinClases.filter((p) => p.desde && p.desde <= d.fecha && d.fecha <= (p.hasta || p.desde)).map((p) => `Sin clases: ${p.nombre}`),
        ...cal.efemerides.filter((e) => e.fecha === d.fecha).map((e) => e.nombre),
      ];
    }
    return r;
  }, [plan, calendario]);

  if (plan === undefined) return <p className="text-slate-500">Cargando…</p>;
  if (plan === null)
    return (
      <p>
        No encontramos ese plan. <Link className="text-blue-700 underline" to="/plan-semanal">Ver mis planes del día y de la semana</Link>
      </p>
    );

  const cambiarFecha = (alcance: PlanSemanal['alcance'], fecha: string) => {
    if (!fecha) return;
    const dias = rearmarDias(plan, alcance, fecha);
    cambiar({ alcance, fecha: alcance === 'semana' ? fechasDel('semana', fecha)[0] : fecha, dias });
    setDiaSel((i) => Math.min(i, dias.length - 1));
  };
  const cambiarDia = (i: number, bloques: BloqueHorario[]) => cambiar({ dias: plan.dias.map((d, j) => (j === i ? { ...d, bloques } : d)) });
  const quitarMomento = (fecha: string, b: BloqueHorario) => {
    const enElDia = (f: (l: BloqueHorario[]) => BloqueHorario[]) => cambiar((p) => ({ dias: p.dias.map((d) => (d.fecha === fecha ? { ...d, bloques: f(d.bloques) } : d)) }));
    enElDia((l) => l.filter((x) => x.id !== b.id));
    deshacer(`Se quitó «${b.actividad || b.area || 'el momento'}» del horario.`, () => enElDia((l) => reponer(l, b, l.length)));
  };

  const dia = plan.dias[Math.min(diaSel, plan.dias.length - 1)];
  const iDia = plan.dias.indexOf(dia);
  const suGrupo = grupos.find((g) => perteneceAlGrupo(plan, g));
  const grados = suGrupo?.grados ?? [];
  const fijos = suGrupo?.horario ?? [];
  const faltanFijos = calendario ? plan.dias.reduce((n, d) => n + (motivoSinClase(d.fecha, calendario)?.seguro ? 0 : faltantes(d, fijos).length), 0) : 0;
  const enUso = new Set(plan.dias.flatMap((d) => d.bloques.map((b) => b.origen?.claseId).filter((x): x is string => !!x)));
  const pendientes = clasesConFecha(plan, planificaciones);
  const ubicarPendientes = () => {
    const dias = plan.dias.map((d) => {
      let actual = d;
      for (const { plan: p, clase } of pendientes.filter((x) => x.clase.fecha === d.fecha)) {
        actual = { ...actual, bloques: colocarClase(actual, p, clase) };
      }
      return actual;
    });
    cambiar({ dias });
  };
  const materiales = materialesParaPreparar(plan);
  /** Imprime solo el horario: la hoja A4 horizontal que está fuera de la app (ver index.css). */
  const imprimirHorario = () => {
    document.body.classList.add('imprimir-horario');
    const fin = () => document.body.classList.remove('imprimir-horario');
    window.addEventListener('afterprint', fin, { once: true });
    window.setTimeout(() => window.print(), 80);
  };

  return (
    <div className="space-y-6">
      {createPortal(
        <div className="solo-impresion">
          <HorarioImpreso plan={plan} />
        </div>,
        document.body,
      )}
      <header className="no-imprimir flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <p className="m-0 text-[11px] font-extrabold tracking-[0.08em] text-menta-700 uppercase">
            {plan.alcance === 'dia' ? 'Plan diario' : 'Plan semanal'}
            {plan.grupo && ` · ${plan.grupo}`}
          </p>
          <h1 className="m-0 text-[32px] leading-[1.1] font-bold tracking-tight sm:text-[40px] text-slate-900">{tituloPlan(plan)}</h1>
        </div>
        <Guardado estado={estado} />
      </header>

      <div className="no-imprimir flex flex-wrap gap-2" role="group" aria-label="Vista">
        <Pildora activa={vista === 'armar'} onClick={() => setVista('armar')}>Armar el horario</Pildora>
        <Pildora activa={vista === 'horario'} onClick={() => setVista('horario')}>Horario para pegar en el aula</Pildora>
        <Pildora activa={vista === 'documento'} onClick={() => setVista('documento')}>Ver documento y descargar</Pildora>
      </div>

      {vista === 'documento' ? (
        <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
          <style>{ESTILOS_DOCUMENTO}</style>
          <aside className="no-imprimir h-fit space-y-3 lg:sticky lg:top-4">
            <BotonesExportar documento={documento} titulo={`${plan.alcance === 'dia' ? 'plan-diario' : 'plan-semanal'}-${plan.fecha}-${plan.grupo}`} />
            <AreaTexto etiqueta="Observaciones" valor={plan.notas} onCambio={(v) => cambiar({ notas: v })} filas={4} />
          </aside>
          <div className="papel rounded-[16px] border-[1.5px] border-slate-900 bg-white p-6 shadow-sm sm:p-10 print:border-0 print:p-0 print:shadow-none">
            <DocumentoSemanal ref={documento} plan={plan} avisos={avisos} />
          </div>
        </div>
      ) : vista === 'horario' ? (
        <section className="space-y-4">
          <div className="no-imprimir flex flex-wrap items-center gap-3 rounded-[16px] bg-white p-5 shadow-suave sm:p-6">
            <div className="mr-auto">
              <h2 className="text-[21px] font-extrabold text-slate-900">Horario para pegar en el aula</h2>
              <p className="mt-1 max-w-2xl text-sm text-slate-600">
                Sale en una sola hoja A4 horizontal, con cada momento en su hora y un color por espacio. Si tu navegador no la pone horizontal, elegí «Horizontal» en las
                opciones de impresión.
              </p>
            </div>
            <Boton onClick={imprimirHorario}>
              <Icono nombre="imprimir" tamano={18} grosor={2.2} />
              Imprimir el horario
            </Boton>
          </div>
          {plan.dias.every((d) => d.bloques.length === 0) && <Aviso tono="alerta">Todavía no cargaste momentos en el horario. Volvé a «Armar el horario» para agregarlos.</Aviso>}
          <div className="papel no-imprimir overflow-x-auto rounded-[16px] border-[1.5px] border-slate-900 bg-white p-4 shadow-sm sm:p-6">
            <div style={{ minWidth: '820px' }}>
              <HorarioImpreso plan={plan} />
            </div>
          </div>
        </section>
      ) : (
        <>
          {/* Datos */}
          <section className="rounded-[16px] bg-white p-5 shadow-suave sm:p-7">
            <div className="flex flex-wrap items-end gap-4">
              <div>
                <span className="text-sm font-bold text-slate-700">¿Qué querés armar?</span>
                <div className="mt-1 flex gap-2">
                  <Pildora activa={plan.alcance === 'dia'} onClick={() => cambiarFecha('dia', plan.alcance === 'dia' ? plan.fecha : dia.fecha)}>Un día</Pildora>
                  <Pildora activa={plan.alcance === 'semana'} onClick={() => cambiarFecha('semana', plan.fecha)}>Una semana</Pildora>
                </div>
              </div>
              <div className="flex items-end gap-1.5">
                <button
                  type="button"
                  aria-label={plan.alcance === 'dia' ? 'Día anterior' : 'Semana anterior'}
                  onClick={() => cambiarFecha(plan.alcance, sumarDias(plan.fecha, plan.alcance === 'dia' ? -1 : -7))}
                  className="mb-0.5 flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  <Icono nombre="atras" tamano={18} />
                </button>
                <Campo etiqueta={plan.alcance === 'dia' ? 'Día' : 'Cualquier día de la semana'} tipo="date" valor={plan.fecha} onCambio={(v) => cambiarFecha(plan.alcance, v)} />
                <button
                  type="button"
                  aria-label={plan.alcance === 'dia' ? 'Día siguiente' : 'Semana siguiente'}
                  onClick={() => cambiarFecha(plan.alcance, sumarDias(plan.fecha, plan.alcance === 'dia' ? 1 : 7))}
                  className="mb-0.5 flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  <Icono nombre="flecha" tamano={18} />
                </button>
              </div>
              <div className="min-w-32 flex-1">
                <CampoGrupo valor={plan} onCambio={cambiar} />
              </div>
              <div className="min-w-40 flex-1">
                <Campo etiqueta="Docente" valor={plan.docente} onCambio={(v) => cambiar({ docente: v })} />
              </div>
              <div className="min-w-40 flex-1">
                <Campo etiqueta="Escuela" valor={plan.escuela} onCambio={(v) => cambiar({ escuela: v })} />
              </div>
            </div>
          </section>

          {pendientes.length > 0 && (
            <Aviso tono="exito">
              <span className="flex flex-wrap items-center gap-3">
                <span className="flex-1">
                  {pendientes.length === 1 ? 'Hay 1 clase' : `Hay ${pendientes.length} clases`} de tus planificaciones con fecha en {plan.alcance === 'dia' ? 'este día' : 'esta semana'}:{' '}
                  <strong>{pendientes.map((x) => x.clase.titulo).join(', ')}</strong>.
                </span>
                <Boton onClick={ubicarPendientes}>Ubicarlas en el horario</Boton>
              </span>
            </Aviso>
          )}

          {/* Días */}
          <section className="rounded-[16px] bg-white p-3 shadow-suave sm:p-7">
            {plan.alcance === 'semana' && (
              <SemanaALaVista
                plan={plan}
                avisos={avisos}
                elegido={iDia}
                onElegir={(i, bloqueId) => {
                  setDiaSel(i);
                  setEligiendo(false);
                  if (bloqueId) setMomento(bloqueId);
                }}
              />
            )}
            {plan.alcance === 'semana' && (
              <div className="mb-5 flex gap-2 overflow-x-auto pb-1 lg:hidden" role="tablist" aria-label="Días de la semana">
                {plan.dias.map((d, i) => (
                  <button
                    key={d.fecha}
                    type="button"
                    role="tab"
                    aria-selected={i === iDia}
                    onClick={() => {
                      setDiaSel(i);
                      setEligiendo(false);
                    }}
                    className={`flex min-w-[6.5rem] shrink-0 flex-col items-start rounded-[16px] px-3.5 py-2.5 text-left transition ${
                      i === iDia ? 'bg-blue-600 text-white shadow-suave' : 'bg-slate-50 text-slate-700 hover:bg-blue-50'
                    }`}
                  >
                    <span className="text-sm font-extrabold">{diaCorto(d.fecha)}</span>
                    <span className={`text-xs font-semibold ${i === iDia ? 'text-white/85' : 'text-slate-500'}`}>
                      {avisos[d.fecha]?.some((a) => a.startsWith('Sin clases')) ? 'Sin clases' : `${d.bloques.length} ${d.bloques.length === 1 ? 'momento' : 'momentos'}`}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className="mb-4 flex flex-wrap items-center gap-2">
              <h2 className="mr-auto text-[21px] font-extrabold text-slate-900">{nombreDia(dia.fecha)}</h2>
              {avisos[dia.fecha]?.map((a) => (
                <span key={a} className={`rounded-full px-3 py-1 text-xs font-bold ${a.startsWith('Sin clases') ? 'bg-amarillo-50 text-amarillo-800' : 'bg-coral-50 text-coral-700'}`}>
                  {a}
                </span>
              ))}
            </div>

            <div className="space-y-3">
              {dia.bloques.length === 0 && !eligiendo && (
                <Aviso>Empezá trayendo una clase de una de tus planificaciones, o agregá una nueva actividad. El horario se ordena solo por hora.</Aviso>
              )}
              {ordenarBloques(dia.bloques).map((b) => (
                <EditorBloque
                  key={b.id}
                  bloque={b}
                  grados={grados}
                  onCambio={(nuevo) => cambiarDia(iDia, dia.bloques.map((x) => (x.id === b.id ? nuevo : x)))}
                  onBorrar={() => quitarMomento(dia.fecha, b)}
                />
              ))}
              {eligiendo && (
                <ElegirClase
                  dia={dia}
                  planificaciones={planificaciones}
                  enUso={enUso}
                  onCerrar={() => setEligiendo(false)}
                  onElegir={(p, c) => {
                    cambiarDia(iDia, colocarClase(dia, p, c));
                    setEligiendo(false);
                  }}
                />
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Boton onClick={() => setEligiendo(true)}>
                <Icono nombre="libro" tamano={18} />
                Traer una clase
              </Boton>
              <Boton variante="secundario" onClick={() => cambiarDia(iDia, [...dia.bloques, bloqueVacio(dia)])}>
                <Icono nombre="nueva" tamano={18} grosor={2.4} />
                Nueva actividad
              </Boton>
              <span className="ml-1 text-sm font-semibold text-slate-500">Rutinas:</span>
              {RUTINAS.map((r) => (
                <Pildora key={r.nombre} activa={false} onClick={() => cambiarDia(iDia, [...dia.bloques, bloqueVacio(dia, r.nombre, r.minutos)])}>
                  + {r.nombre}
                </Pildora>
              ))}
            </div>
            <p className="m-0 mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
              {faltanFijos > 0 && (
                <Boton variante="secundario" onClick={() => cambiar((p) => ({ dias: ponerFijos(p.dias, fijos, calendario) }))}>
                  Poner {faltanFijos === 1 ? 'el horario fijo que falta' : `los ${faltanFijos} horarios fijos que faltan`}
                </Boton>
              )}
              <Link to="/horarios-fijos" className="inline-flex min-h-11 items-center font-semibold text-slate-900 underline underline-offset-3 hover:text-blue-700">{fijos.length ? 'Cambiar mis horarios fijos' : '¿Se repite todas las semanas? Cargalo como horario fijo'}</Link>
            </p>

            {plan.alcance === 'semana' && iDia > 0 && dia.bloques.length === 0 && plan.dias[iDia - 1].bloques.length > 0 && (
              <p className="mt-3 text-sm text-slate-600">
                ¿Mismo horario que el día anterior?{' '}
                <Boton
                  variante="texto"
                  onClick={() => cambiarDia(iDia, plan.dias[iDia - 1].bloques.filter((b) => !b.origen).map((b) => ({ ...b, id: crypto.randomUUID(), fijo: undefined })))}
                >
                  Copiar las rutinas y actividades
                </Boton>
              </p>
            )}
          </section>

          {/* Materiales */}
          <section className="grid gap-5 rounded-[16px] bg-white p-5 shadow-suave sm:p-7 lg:grid-cols-2">
            <div>
              <h2 className="text-[21px] font-extrabold text-slate-900">Materiales para preparar</h2>
              <p className="mt-1 text-sm text-slate-600">Se juntan solos a partir de los materiales de cada momento.</p>
              {materiales.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">Todavía no hay materiales cargados.</p>
              ) : (
                <ul className="mt-3 space-y-1.5">
                  {materiales.map((m) => (
                    <li key={m.texto} className="flex items-baseline gap-2 text-[15px]">
                      <span className="text-menta-700"><Icono nombre="check" tamano={16} grosor={2.6} /></span>
                      <span className="font-semibold text-slate-900">{m.texto}</span>
                      {plan.alcance === 'semana' && <span className="text-xs text-slate-500">{m.dias.join(', ')}</span>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="space-y-3">
              <AreaTexto etiqueta="Otros materiales o tareas para preparar" valor={plan.materiales} onCambio={(v) => cambiar({ materiales: v })} filas={3} placeholder="Ej.: fotocopiar la ficha, pedir la sala de informática…" />
              <AreaTexto etiqueta="Observaciones" valor={plan.notas} onCambio={(v) => cambiar({ notas: v })} filas={3} />
            </div>
          </section>

          <footer className="flex flex-wrap justify-between gap-2">
            <Link to="/plan-semanal" className="inline-flex min-h-11 items-center gap-2 rounded-[12px] border-2 border-slate-900 bg-white px-5 text-sm font-extrabold text-slate-900 hover:bg-blue-50">
              <Icono nombre="atras" tamano={18} grosor={2.4} />
              Mis planes del día y la semana
            </Link>
            <Boton onClick={() => { setVista('documento'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
              Ver documento y descargar
              <Icono nombre="flecha" tamano={18} grosor={2.4} />
            </Boton>
          </footer>
        </>
      )}
    </div>
  );
}
