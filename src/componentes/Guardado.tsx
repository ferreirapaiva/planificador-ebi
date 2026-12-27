import { Icono } from './Iconos';

/** Dice si lo último que se escribió ya quedó guardado. */
export function Guardado({ estado }: { estado: string }) {
  const si = estado === 'guardado';
  return (
    <span className={`inline-flex min-h-9 items-center gap-2 rounded-[10px] px-3 text-[13px] font-bold ${si ? 'bg-pasto text-tinta' : 'bg-slate-100 text-slate-600'}`} aria-live="polite">
      {si && <Icono nombre="check" tamano={16} grosor={2.6} />}
      {si ? 'Guardado en este equipo' : 'Guardando…'}
    </span>
  );
}
