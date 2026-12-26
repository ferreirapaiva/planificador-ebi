import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Icono, type NombreIcono } from './Iconos';
import { SelectorGrupo } from './SelectorGrupo';
import { BotonTema, SelectorTema } from './SelectorTema';
import { GuiaInicial } from './GuiaInicial';
import { RespaldoAutomatico, TarjetaCopia } from './TarjetaCopia';

type Seccion = { to: string; etiqueta: string; icono: NombreIcono; activa: (ruta: string, ver: string | null) => boolean };
type Grupo = { id: string; titulo: string; icono: NombreIcono; secciones: Seccion[] };

const empieza = (...inicios: string[]) => (ruta: string) => inicios.some((i) => ruta === i || ruta.startsWith(`${i}/`));
/** Las pestañas de «Mi grupo» (ruta /clase), cada una con su lugar en el menú. */
const deClase = (id: string, etiqueta: string, icono: NombreIcono): Seccion => ({
  to: `/clase?ver=${id}`,
  etiqueta,
  icono,
  activa: (r, ver) => r === '/clase' && (ver ?? 'asistencia') === id,
});

const INICIO: Seccion = { to: '/', etiqueta: 'Inicio', icono: 'inicio', activa: (r) => r === '/' };
const HOJAS: Seccion = { to: '/actividades', etiqueta: 'Hojas de actividades', icono: 'hoja', activa: empieza('/actividades') };

const GRUPOS: Grupo[] = [
  {
    id: 'planificar',
    titulo: 'Planificar',
    icono: 'nueva',
    secciones: [
      { to: '/nueva', etiqueta: 'Nueva planificación', icono: 'nueva', activa: empieza('/nueva', '/planificacion', '/nuevo-plan-semanal') },
      { to: '/mis-planificaciones', etiqueta: 'Mis planificaciones', icono: 'carpeta', activa: empieza('/mis-planificaciones', '/plan-semanal') },
      { to: '/plan-anual', etiqueta: 'Plan anual', icono: 'calendario', activa: empieza('/plan-anual', '/nuevo-plan-anual') },
      { to: '/programas', etiqueta: 'Programas', icono: 'libro', activa: empieza('/programas') },
      { to: '/seguimiento', etiqueta: 'Avance del programa', icono: 'grafico', activa: empieza('/seguimiento') },
    ],
  },
  {
    id: 'grupo',
    titulo: 'Mi grupo',
    icono: 'grupo',
    secciones: [
      deClase('asistencia', 'Asistencia', 'check'),
      deClase('evaluaciones', 'Evaluaciones', 'estrella'),
      deClase('diario', 'Diario de clase', 'reloj'),
      { to: '/juicios', etiqueta: 'Juicios', icono: 'juicio', activa: empieza('/juicios') },
      deClase('informe', 'Informe para familias', 'imprimir'),
      deClase('ptp', 'Proyecto personalizado', 'objetivo'),
    ],
  },
  { id: 'materiales', titulo: 'Materiales', icono: 'hoja', secciones: [HOJAS] },
  {
    id: 'app',
    titulo: 'Mi app',
    icono: 'ayuda',
    secciones: [
      { to: '/grupos', etiqueta: 'Mis grupos', icono: 'grupo', activa: empieza('/grupos') },
      { to: '/respaldo', etiqueta: 'Respaldo y seguridad', icono: 'descargar', activa: empieza('/respaldo') },
      { to: '/como-funciona', etiqueta: 'Cómo funciona', icono: 'ayuda', activa: empieza('/como-funciona') },
    ],
  },
];

function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-3 rounded-xl whitespace-nowrap">
      <span className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-gradient-to-br from-blue-600 to-coral-500 text-white">
        <Icono nombre="check" tamano={22} grosor={2.6} />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-[17px] font-black text-slate-900">Planificador</span>
        <span className="text-[11px] font-extrabold tracking-[0.08em] text-blue-600 uppercase">EBI · 1.º a 6.º</span>
      </span>
    </Link>
  );
}

function Enlace({ s, activa, alto = 'min-h-10', onClick }: { s: Seccion; activa: boolean; alto?: string; onClick?: () => void }) {
  return (
    <Link
      to={s.to}
      onClick={onClick}
      aria-current={activa ? 'page' : undefined}
      className={`flex ${alto} items-center gap-3 rounded-[14px] px-3.5 text-[15px] transition ${activa ? 'bg-blue-100 font-extrabold text-blue-800' : 'font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
    >
      <Icono nombre={s.icono} />
      {s.etiqueta}
    </Link>
  );
}

/** Celular y tablet: barra fija abajo. «Planificar», «Mi grupo» y «Más» abren sus secciones justo encima. */
function BarraInferior({ activaDe }: { activaDe: (s: Seccion) => boolean }) {
  const [abierto, setAbierto] = useState<string | null>(null);
  const caja = useRef<HTMLDivElement>(null);
  const { pathname, search } = useLocation();
  useEffect(() => setAbierto(null), [pathname, search]);
  useEffect(() => {
    if (!abierto) return;
    const boton = document.activeElement as HTMLElement | null;
    caja.current?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setAbierto(null);
      boton?.focus();
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [abierto]);

  const grupo = GRUPOS.find((g) => g.id === abierto);
  const clase = (si: boolean) => `flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[14px] text-[12px] ${si ? 'bg-blue-100 font-extrabold text-blue-800' : 'font-bold text-slate-600'}`;
  const directo = (s: Seccion, etiqueta: string) => (
    <Link to={s.to} aria-current={activaDe(s) ? 'page' : undefined} onClick={() => setAbierto(null)} className={clase(!abierto && activaDe(s))}>
      <Icono nombre={s.icono} tamano={22} />
      {etiqueta}
    </Link>
  );
  const deGrupo = (id: string, etiqueta: string, puntos = false) => {
    const g = GRUPOS.find((x) => x.id === id)!;
    return (
      <button type="button" aria-expanded={abierto === id} onClick={() => setAbierto(abierto === id ? null : id)} className={clase(abierto ? abierto === id : g.secciones.some(activaDe))}>
        {puntos ? <span aria-hidden className="flex h-[22px] items-center text-xl leading-none font-black">⋯</span> : <Icono nombre={g.icono} tamano={22} />}
        {etiqueta}
      </button>
    );
  };
  return (
    <div className="no-imprimir lg:hidden">
      {grupo && (
        <>
          <div className="fixed inset-0 z-30 bg-slate-900/40" onClick={() => setAbierto(null)} />
          <div ref={caja} role="group" aria-label={grupo.titulo} className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 max-h-[70dvh] overflow-y-auto rounded-t-[24px] bg-white px-4 pt-4 pb-3 shadow-elevada">
            <p className="m-0 mb-1.5 px-3.5 text-[11px] font-extrabold tracking-[0.08em] text-slate-500 uppercase">{grupo.titulo}</p>
            <div className="grid gap-1 sm:grid-cols-2">
              {grupo.secciones.map((s) => <Enlace key={s.to} s={s} activa={activaDe(s)} alto="min-h-12" onClick={() => setAbierto(null)} />)}
            </div>
          </div>
        </>
      )}
      <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex h-16 max-w-xl items-center gap-1 px-2">
          {directo(INICIO, 'Inicio')}
          {deGrupo('planificar', 'Planificar')}
          {deGrupo('grupo', 'Mi grupo')}
          {directo(HOJAS, 'Hojas')}
          {deGrupo('app', 'Más', true)}
        </div>
      </nav>
    </div>
  );
}

export function Marco() {
  const { pathname, search } = useLocation();
  const ver = new URLSearchParams(search).get('ver');
  const activaDe = (s: Seccion) => s.activa(pathname, ver);
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <GuiaInicial />
      <RespaldoAutomatico />
      {/* Escritorio: menú al costado, por grupos */}
      <aside className="no-imprimir hidden w-[264px] shrink-0 flex-col border-r border-slate-200 bg-white px-5 pt-5 pb-2 lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="px-1.5 pb-3">
          <Logo />
        </div>
        <div className="pb-2">
          <SelectorGrupo />
        </div>
        <nav aria-label="Principal" className="-mx-2 flex min-h-0 flex-1 flex-col overflow-y-auto px-2 pb-3">
          <Enlace s={INICIO} activa={activaDe(INICIO)} alto="min-h-9" />
          {GRUPOS.filter((g) => g.id !== 'app').map((g) => (
            <div key={g.id} role="group" aria-labelledby={`menu-${g.id}`} className="mt-2.5">
              <p id={`menu-${g.id}`} className="m-0 mb-0.5 px-3.5 text-[11px] font-extrabold tracking-[0.08em] text-slate-500 uppercase">{g.titulo}</p>
              {g.secciones.map((s) => <Enlace key={s.to} s={s} activa={activaDe(s)} alto="min-h-9" />)}
            </div>
          ))}
          <div className="mt-auto flex flex-col gap-3 pt-4">
            <SelectorTema />
            <TarjetaCopia />
          </div>
        </nav>
        {/* Siempre a la vista, aunque la pantalla sea baja */}
        <nav aria-label="Mi app" className="flex flex-col border-t border-slate-200 pt-2">
          {GRUPOS.find((g) => g.id === 'app')!.secciones.map((s) => <Enlace key={s.to} s={s} activa={activaDe(s)} alto="min-h-9" />)}
        </nav>
      </aside>

      {/* Celular y tablet: arriba el grupo; abajo, las secciones */}
      <header className="no-imprimir sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur lg:hidden">
        <div className="flex items-center gap-3 px-4 py-2.5">
          <Logo />
          <div className="ml-auto min-w-0 max-w-44 flex-1 basis-0">
            <SelectorGrupo compacto />
          </div>
          <BotonTema />
        </div>
      </header>

      <main className="min-w-0 flex-1 px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-8 lg:px-10 lg:py-8 print:p-0">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
      <BarraInferior activaDe={activaDe} />
    </div>
  );
}
