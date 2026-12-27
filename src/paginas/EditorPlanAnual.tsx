import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { calendarioPorDefecto } from '../datos/calendario';
import { db, leerPerfil, type PlanAnual } from '../datos/db';
import { anualVacio } from '../datos/vacios';
import { programasDeGrados } from '../datos/programas';
import { planAnualVacio } from '../datos/planAnual';
import { datosGrupoActivo, leerGrupoActivo, perteneceAlGrupo, useGrupos } from '../datos/grupos';
import { useAutoguardado } from '../componentes/useAutoguardado';
import { Boton } from '../componentes/ui';
import { Pasos } from '../componentes/Pasos';
import { Icono } from '../componentes/Iconos';
import { PasoDatosAnual } from '../planAnual/PasoDatosAnual';
import { PasoDistribucion } from '../planAnual/PasoDistribucion';
import { PasoCobertura } from '../planAnual/PasoCobertura';
import { PasoDocumentoAnual } from '../planAnual/DocumentoAnual';

const PASOS = [
  { titulo: 'Datos y calendario', pregunta: 'Grupo, unidades curriculares y calendario del año' },
  { titulo: 'Distribución', pregunta: '¿Qué contenidos trabajo en cada mes?' },
  { titulo: 'Cobertura', pregunta: '¿Qué ya planifiqué y qué me falta?' },
  { titulo: 'Documento', pregunta: 'Revisá, descargá o imprimí' },
];

export function NuevoPlanAnual() {
  const navegar = useNavigate();
  const creado = useRef(false);
  useEffect(() => {
    if (creado.current) return;
    creado.current = true;
    datosGrupoActivo().then(async (g) => {
      const p = { ...planAnualVacio(leerPerfil()), ...(g ? { ...g, ucIds: programasDeGrados(g.grados).map((x) => x.id) } : {}) };
      await db.planesAnuales.add(p);
      navegar(`/plan-anual/${p.id}`, { replace: true });
    });
  }, [navegar]);
  return <p className="text-slate-500">Creando plan anual…</p>;
}

/** Abre el plan anual más reciente o, si no hay ninguno, cuenta para qué sirve y ofrece crearlo. */
export function AbrirPlanAnual() {
  const navegar = useNavigate();
  const { activo } = useGrupos();
  const [falta, setFalta] = useState(false);
  useEffect(() => {
    leerGrupoActivo().then(async (g) => {
      const p = await db.planesAnuales.orderBy('modificada').reverse().filter((x) => perteneceAlGrupo(x, g)).first();
      if (p) navegar(`/plan-anual/${p.id}`, { replace: true });
      else setFalta(true);
    });
  }, [navegar, activo?.id]);
  if (!falta) return <p className="text-slate-500">Abriendo plan anual…</p>;
  return (
    <div className="space-y-5">
      <h1 className="text-[32px] leading-[1.1] font-bold tracking-tight sm:text-[40px] text-slate-900">Plan anual</h1>
      <section className="flex flex-col items-start gap-3 rounded-[16px] bg-white p-6 shadow-suave">
        <h2 className="m-0 text-[21px] font-extrabold text-slate-900">Todavía no tenés un plan anual{activo ? ` para ${activo.nombre}` : ''}</h2>
        <p className="m-0 max-w-2xl text-slate-600">
          Te ayuda a repartir los contenidos del programa en los meses del año, con el calendario escolar a la vista, y a ver qué te falta planificar.
        </p>
        <Boton onClick={() => navegar('/nuevo-plan-anual')}>
          <Icono nombre="nueva" tamano={18} grosor={2.4} />
          Crear el plan anual
        </Boton>
      </section>
    </div>
  );
}

export function EditorPlanAnual() {
  const { id } = useParams();
  const navegar = useNavigate();
  const arriba = useRef<HTMLDivElement>(null);
  const { plan, estado, cambiar } = useAutoguardado<PlanAnual>(id!, db.planesAnuales, anualVacio, (nuevo, c) =>
    // Al cambiar de año, el calendario sugerido se recalcula si todavía era el de otro año.
    'anio' in c && !nuevo.calendario.inicio.startsWith(String(nuevo.anio)) ? { ...nuevo, calendario: calendarioPorDefecto(nuevo.anio) } : nuevo,
  );

  if (plan === undefined) return <p className="text-slate-500">Cargando…</p>;
  if (plan === null)
    return (
      <p>
        No encontramos ese plan anual. <Link className="text-blue-700 underline" to="/mis-planificaciones">Ver mis planificaciones</Link>
      </p>
    );

  const irAPaso = (n: number) => {
    cambiar({ paso: n });
    arriba.current?.scrollIntoView({ behavior: 'smooth' });
  };
  const paso = plan.paso;
  const props = { plan, cambiar };

  return (
    <div ref={arriba} className="space-y-6">
      <header className="no-imprimir flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Plan anual</p>
          <h1 className="text-[32px] leading-[1.1] font-bold tracking-tight sm:text-[40px] text-slate-900">
            {plan.anio} · {plan.grados.map((g) => `${g}.º`).join(' y ')}
            {plan.grupo && ` · ${plan.grupo}`}
          </h1>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs ${estado === 'guardado' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`} aria-live="polite">
          {estado === 'guardado' ? '✔ Guardado en este equipo' : 'Guardando…'}
        </span>
      </header>

      <Pasos pasos={PASOS} actual={paso} onIr={irAPaso} />

      <section className="rounded-[16px] bg-white p-5 shadow-suave sm:p-7 print:rounded-none print:p-0 print:shadow-none">
        <h2 className="no-imprimir mb-5 text-[26px] font-extrabold tracking-tight text-slate-900">{PASOS[paso].pregunta}</h2>
        {paso === 0 && <PasoDatosAnual {...props} />}
        {paso === 1 && <PasoDistribucion {...props} />}
        {paso === 2 && <PasoCobertura {...props} />}
        {paso === 3 && <PasoDocumentoAnual {...props} />}
      </section>

      <footer className="no-imprimir flex flex-wrap items-center justify-between gap-2">
        <Boton variante="secundario" onClick={() => (paso === 0 ? navegar('/mis-planificaciones') : irAPaso(paso - 1))}>
          <Icono nombre="atras" tamano={18} grosor={2.4} />
          {paso === 0 ? 'Mis planificaciones' : 'Anterior'}
        </Boton>
        {paso < PASOS.length - 1 && (
          <Boton onClick={() => irAPaso(paso + 1)}>
            Siguiente: {PASOS[paso + 1].titulo}
            <Icono nombre="flecha" tamano={18} grosor={2.4} />
          </Boton>
        )}
      </footer>
    </div>
  );
}
