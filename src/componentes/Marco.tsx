import { useEffect, useRef } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useGrupos } from '../datos/grupos';
import { bienvenidaVista } from '../datos/bienvenida';
import { Buscador } from './Buscador';
import { GuiaInicial } from './GuiaInicial';
import { Icono } from './Iconos';
import { MenuGrupo } from './MenuGrupo';
import { RespaldoAutomatico } from './RespaldoAutomatico';
import { esEntrada, ZONAS, type Zona } from './secciones';

export function Logo() {
  return (
    <Link to="/" aria-label="Planificador, ir a mi semana" className="font-titulo shrink-0 rounded-lg text-[21px] font-bold text-slate-900">
      Planificador<span className="text-blue-600">.</span>
    </Link>
  );
}

/** Las secciones de la zona en la que se está («Grupo», «Planificar», «Mi app»), a la vista arriba del contenido. */
function Secciones({ zona, ruta, ver }: { zona: Zona; ruta: string; ver: string | null }) {
  const caja = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = caja.current, a = nav?.querySelector<HTMLElement>('[aria-current]');
    if (nav && a) nav.scrollLeft = a.offsetLeft - nav.offsetLeft - 16;
  }, [ruta, ver]);
  return (
    <nav ref={caja} aria-label={`Secciones de ${zona.titulo}`} className="no-imprimir -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 py-1 whitespace-nowrap sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-wrap lg:px-0">
      {zona.secciones.map((s) => {
        const si = s.activa(ruta, ver);
        return (
          <Link
            key={s.to}
            to={s.to}
            aria-current={si ? 'page' : undefined}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[12px] border-2 border-slate-900 px-3.5 text-[15px] font-bold ${si ? 'bg-sol text-tinta' : 'bg-white text-slate-900 hover:bg-slate-100'}`}
          >
            <Icono nombre={s.icono} tamano={18} />
            {s.etiqueta}
          </Link>
        );
      })}
    </nav>
  );
}

/** La barra de abajo: las cuatro zonas de la app, siempre en el mismo lugar. */
function Barra({ actual }: { actual?: string }) {
  return (
    <nav aria-label="Principal" className="no-imprimir pointer-events-none fixed inset-x-0 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-30 flex justify-center px-2.5 lg:bottom-4">
      <div className="barra pointer-events-auto flex w-full max-w-md gap-1 rounded-full border-2 border-white bg-tinta p-1 lg:w-auto lg:max-w-none lg:p-1.5">
        {ZONAS.filter((z) => z.id !== 'app').map((z) => {
          const si = z.id === actual;
          return (
            <Link
              key={z.id}
              to={z.to}
              aria-current={si ? 'page' : undefined}
              className={`flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center rounded-full text-[12px] font-bold focus-visible:outline-offset-[-5px] lg:min-h-11 lg:flex-none lg:flex-row lg:gap-2 lg:px-[18px] lg:text-[15px] ${si ? 'bg-sol text-tinta' : 'text-white hover:bg-white/15 focus-visible:outline-sol'}`}
            >
              <Icono nombre={z.icono} tamano={19} />
              {z.titulo}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function Marco() {
  const { pathname, search } = useLocation();
  const { listo, grupos } = useGrupos();
  const ver = new URLSearchParams(search).get('ver');
  const zona = ZONAS.find((z) => z.secciones.some((s) => s.activa(pathname, ver)));
  // La primera vez, sin grupos cargados, se empieza por la bienvenida.
  if (pathname === '/' && !bienvenidaVista()) {
    if (!listo) return null;
    if (!grupos.length) return <Navigate to="/bienvenida" replace />;
  }
  return (
    <div className="min-h-screen">
      <GuiaInicial />
      <RespaldoAutomatico />
      <header className="no-imprimir mx-auto flex max-w-[1360px] flex-wrap items-center gap-x-5 gap-y-3 px-4 pt-4 sm:px-8 lg:flex-nowrap lg:pt-6">
        <Logo />
        <div className="order-3 flex w-full min-w-0 lg:order-none lg:w-auto lg:flex-1">
          <Buscador />
        </div>
        <div className="ml-auto lg:ml-0">
          <MenuGrupo />
        </div>
      </header>
      <main className="mx-auto max-w-[1360px] min-w-0 px-4 pt-6 pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:px-8 lg:pb-32 print:p-0">
        {zona && zona.secciones.length > 1 && !esEntrada(pathname, ver) && <Secciones zona={zona} ruta={pathname} ver={ver} />}
        <Outlet />
      </main>
      <Barra actual={zona?.id} />
    </div>
  );
}
