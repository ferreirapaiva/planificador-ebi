import type { EstadoGuardado } from '../datos/sesion';
import { Icono } from './Iconos';

const TEXTO: Record<EstadoGuardado, string> = {
  guardado: 'Guardado en este equipo',
  guardando: 'Guardando…',
  error: 'No se pudo guardar. Copiá lo último que escribiste y recargá la página.',
};

/** Dice si lo último que se escribió ya quedó guardado. Es igual en todas las pantallas donde se escribe. */
export function Guardado({ estado }: { estado: EstadoGuardado }) {
  const color = { guardado: 'bg-pasto text-tinta', guardando: 'bg-slate-100 text-slate-600', error: 'bg-teja text-tinta' }[estado];
  return (
    <span className={`inline-flex min-h-9 items-center gap-2 rounded-[10px] px-3 text-[13px] font-bold ${color}`} aria-live="polite">
      {estado === 'guardado' && <Icono nombre="check" tamano={16} grosor={2.6} />}
      {TEXTO[estado]}
    </span>
  );
}
