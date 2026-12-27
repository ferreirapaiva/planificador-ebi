import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useGrupos } from '../datos/grupos';
import { TEMAS, useTema } from '../datos/tema';
import { Icono } from './Iconos';
import { ZONAS } from './secciones';

const OPCION = 'flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-left text-[15px] font-bold';

/** Arriba a la derecha: con qué grupo se trabaja (la app muestra solo lo suyo), y «Mi app»: grupos, copia, ayuda y colores. */
export function MenuGrupo() {
  const { grupos, activo, elegir } = useGrupos();
  const { tema, elegir: elegirTema } = useTema();
  const { pathname, search } = useLocation();
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  useEffect(() => setAbierto(false), [pathname, search]);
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
  const cambiar = (id: string | null) => {
    elegir(id);
    setAbierto(false);
    boton.current?.focus();
  };
  const nombre = activo ? activo.nombre || 'Sin nombre' : grupos.length ? 'Todos los grupos' : 'Mi grupo';
  return (
    <div ref={caja} className="relative shrink-0">
      <button
        ref={boton}
        type="button"
        aria-expanded={abierto}
        aria-label={`Grupo: ${nombre}. Cambiar de grupo y ajustes`}
        onClick={() => setAbierto(!abierto)}
        className="flex h-12 max-w-40 items-center gap-2 rounded-[14px] border-2 border-slate-900 bg-white px-3.5 text-[15px] font-bold text-slate-900 hover:bg-slate-50 sm:max-w-60"
      >
        <span className="truncate">{nombre}</span>
        <span aria-hidden>▾</span>
      </button>
      {abierto && (
        <div className="absolute top-full right-0 z-50 mt-2.5 max-h-[75dvh] w-[min(20rem,calc(100vw-2rem))] overflow-y-auto rounded-[14px] border-2 border-slate-900 bg-white p-2.5">
          {grupos.length > 0 && (
            <div role="group" aria-label="Grupo con el que trabajás" className="mb-2 flex flex-col gap-1 border-b-[1.5px] border-slate-200 pb-2">
              <p className="m-0 px-3 py-1 text-[13px] font-bold text-slate-600">¿Con qué grupo estás?</p>
              {[...grupos.map((g) => ({ id: g.id as string | null, n: g.nombre || 'Sin nombre' })), { id: null, n: 'Todos los grupos' }].map((g) => {
                const si = (activo?.id ?? null) === g.id;
                return (
                  <button key={g.id ?? 'todos'} type="button" aria-pressed={si} onClick={() => cambiar(g.id)} className={`${OPCION} w-full ${si ? 'bg-sol text-tinta' : 'text-slate-900 hover:bg-slate-100'}`}>
                    <span className="min-w-0 flex-1 truncate">{g.n}</span>
                    {si && <Icono nombre="check" tamano={18} grosor={2.6} />}
                  </button>
                );
              })}
            </div>
          )}
          <nav aria-label="Mi app" className="flex flex-col gap-1">
            {ZONAS.find((z) => z.id === 'app')!.secciones.map((s) => (
              <Link key={s.to} to={s.to} onClick={() => setAbierto(false)} className={`${OPCION} text-slate-900 hover:bg-slate-100`}>
                <Icono nombre={s.icono} />
                {s.etiqueta}
              </Link>
            ))}
          </nav>
          <div role="group" aria-label="Colores de la pantalla" className="mt-2 border-t-[1.5px] border-slate-200 pt-2">
            <p className="m-0 px-3 py-1 text-[13px] font-bold text-slate-600">Colores de la pantalla</p>
            <div className="flex gap-1.5 px-1.5 pb-1">
              {TEMAS.map((t) => (
                <button
                  key={t.valor}
                  type="button"
                  aria-pressed={tema === t.valor}
                  onClick={() => elegirTema(t.valor)}
                  className={`min-h-11 flex-1 rounded-[10px] border-2 border-slate-900 px-1 text-[13px] font-bold ${tema === t.valor ? 'bg-sol text-tinta' : 'bg-white text-slate-900'}`}
                >
                  {t.etiqueta}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
