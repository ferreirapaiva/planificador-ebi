import { useEffect, useRef, useState } from 'react';
import { Icono, type NombreIcono } from './Iconos';

export type OpcionMenu = { texto: string; ayuda?: string; icono?: NombreIcono; peligro?: boolean; onClick: () => void };

/** Botón «Más» con las acciones que se usan de vez en cuando, para que la tarjeta quede despejada. */
export function MenuMas({ de, opciones }: { de: string; opciones: OpcionMenu[] }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!abierto) return;
    const afuera = (e: PointerEvent) => !caja.current?.contains(e.target as Node) && setAbierto(false);
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setAbierto(false);
      boton.current?.focus();
    };
    window.addEventListener('pointerdown', afuera);
    window.addEventListener('keydown', tecla);
    return () => {
      window.removeEventListener('pointerdown', afuera);
      window.removeEventListener('keydown', tecla);
    };
  }, [abierto]);
  return (
    <div ref={caja} className="relative">
      <button
        ref={boton}
        type="button"
        aria-expanded={abierto}
        aria-label={`Más acciones para ${de}`}
        onClick={() => setAbierto(!abierto)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] border-slate-200 bg-white px-5 text-sm font-extrabold text-slate-900 hover:border-blue-300 hover:bg-blue-50"
      >
        Más <span aria-hidden>▾</span>
      </button>
      {abierto && (
        <ul className="absolute bottom-full left-0 z-30 m-0 mb-1.5 w-64 list-none rounded-[18px] border-[1.5px] border-slate-200 bg-white p-1.5 shadow-elevada">
          {opciones.map((o) => (
            <li key={o.texto}>
              <button
                type="button"
                onClick={() => {
                  setAbierto(false);
                  o.onClick();
                }}
                className={`flex min-h-11 w-full items-center gap-2.5 rounded-[14px] px-3 py-2 text-left text-sm font-bold ${o.peligro ? 'text-red-700 hover:bg-red-50' : 'text-slate-900 hover:bg-blue-50'}`}
              >
                {o.icono && <Icono nombre={o.icono} tamano={18} className="shrink-0" />}
                <span>
                  {o.texto}
                  {o.ayuda && <span className="block text-xs font-semibold text-slate-500">{o.ayuda}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
