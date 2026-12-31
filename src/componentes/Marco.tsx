import { useEffect, useRef, useState } from 'react';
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

/**
 * Las secciones de la zona en la que se está («Grupo», «Planificar», «Mi app»), arriba del contenido.
 * En la computadora se ven todas; en el celular no entran, así que se despliegan en una lista.
 */
function Secciones({ zona, ruta, ver }: { zona: Zona; ruta: string; ver: string | null }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLElement>(null), boton = useRef<HTMLButtonElement>(null);
  const actual = zona.secciones.find((s) => s.activa(ruta, ver)) ?? zona.secciones[0];
  useEffect(() => setAbierto(false), [ruta, ver]);
  useEffect(() => {
    if (!abierto) return;
    const afuera = (e: PointerEvent) => !caja.current?.contains(e.target as Node) && setAbierto(false);
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setAbierto(false);
      boton.current?.focus();
    };
    document.addEventListener('pointerdown', afuera);
    window.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('pointerdown', afuera);
      window.removeEventListener('keydown', tecla);
    };
  }, [abierto]);
  return (
    <nav ref={caja} aria-label={`Secciones de ${zona.titulo}`} className="no-imprimir relative mb-6">
      <button
        ref={boton}
        type="button"
        aria-expanded={abierto}
        onClick={() => setAbierto(!abierto)}
        className="flex min-h-12 w-full items-center gap-2.5 rounded-[12px] border-2 border-slate-900 bg-sol px-3.5 text-left text-[16px] font-bold text-tinta lg:hidden"
      >
        <Icono nombre={actual.icono} tamano={20} className="shrink-0" />
        <span className="min-w-0 flex-1 truncate">{actual.etiqueta}</span>
        <span className="shrink-0 text-[14px] font-semibold">{abierto ? 'Cerrar' : 'Ver más'} <span aria-hidden>{abierto ? '▴' : '▾'}</span></span>
      </button>
      <div className={`${abierto ? 'flex' : 'hidden'} absolute inset-x-0 top-full z-40 mt-1.5 max-h-[70dvh] flex-col gap-1 overflow-y-auto rounded-[14px] border-2 border-slate-900 bg-white p-2 lg:static lg:bg-transparent! lg:mt-0 lg:flex lg:max-h-none lg:flex-row lg:flex-wrap lg:gap-2 lg:overflow-visible lg:rounded-none lg:border-0 lg:p-0`}>
        {zona.secciones.map((s) => {
          const si = s.activa(ruta, ver);
          return (
            <Link
              key={s.to}
              to={s.to}
              onClick={() => setAbierto(false)}
              aria-current={si ? 'page' : undefined}
              className={`inline-flex min-h-12 shrink-0 items-center gap-2.5 rounded-[10px] px-3 text-[16px] font-bold lg:min-h-11 lg:gap-2 lg:rounded-[12px] lg:border-2 lg:border-slate-900 lg:px-3.5 lg:text-[15px] ${si ? 'bg-sol text-tinta' : 'bg-white text-slate-900 hover:bg-slate-100'}`}
            >
              <Icono nombre={s.icono} tamano={18} />
              {s.etiqueta}
            </Link>
          );
        })}
      </div>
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
