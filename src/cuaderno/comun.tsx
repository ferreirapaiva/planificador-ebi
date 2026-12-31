import type { EstadoPagina } from '../datos/avanceCuaderno';

/** Cómo está una página, siempre con palabras. */
export const ESTADOS: Record<EstadoPagina, { texto: string; color: string }> = {
  hecha: { texto: 'Hecha', color: 'bg-pasto text-tinta' },
  retomar: { texto: 'Para retomar', color: 'bg-durazno text-tinta' },
  falta: { texto: 'Falta', color: 'bg-slate-100 text-slate-700' },
};
export const PRIMARIO = 'inline-flex min-h-11 items-center justify-center rounded-[12px] bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-700';
export const SECUNDARIO = 'inline-flex min-h-11 items-center justify-center rounded-[12px] border-2 border-slate-900 bg-white px-4 text-sm font-bold text-slate-900 hover:bg-slate-100';
export const SUBRAYADO = 'inline-flex min-h-11 items-center font-semibold text-slate-900 underline underline-offset-3 hover:text-blue-700';

export const Marca = ({ estado, className = '' }: { estado: EstadoPagina; className?: string }) => (
  <span className={`shrink-0 rounded-full px-2.5 py-1 text-center text-[13px] font-bold ${ESTADOS[estado].color} ${className}`}>{ESTADOS[estado].texto}</span>
);

/** El primer tramo de un contenido del programa: alcanza para reconocerlo. */
export const cortar = (t: string) => t.split(/[:.]/)[0].trim();
