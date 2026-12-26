import type { Alumno, Juicio, PeriodoJuicios } from '../datos/db';
import { cambioDespuesDeCopiar, guardarJuicio, textoDe } from '../datos/juicios';

export type Fila = { alumno: Alumno; orden: number; juicio?: Juicio; texto: string };

export const filasDe = (alumnos: Alumno[], juicios: Juicio[], p: PeriodoJuicios): Fila[] => {
  const mapa = new Map(juicios.map((j) => [j.alumnoId, j] as const));
  return alumnos.map((alumno, orden) => {
    const juicio = mapa.get(alumno.id);
    return { alumno, orden, juicio, texto: textoDe(juicio, p, alumno, orden) };
  });
};

export type EstadoFila = 'sin-empezar' | Juicio['estado'];
export const estadoDe = (f: Fila): EstadoFila => (!f.juicio || !f.texto ? 'sin-empezar' : f.juicio.estado);
export const ESTADOS: Record<EstadoFila, { nombre: string; clase: string }> = {
  'sin-empezar': { nombre: 'Sin empezar', clase: 'bg-slate-100 text-slate-700' },
  borrador: { nombre: 'Borrador', clase: 'bg-amarillo-50 text-amarillo-800' },
  revisado: { nombre: 'Revisado', clase: 'bg-blue-100 text-blue-800' },
  'en-guri': { nombre: 'Ya está en GURÍ', clase: 'bg-menta-50 text-menta-700' },
};
export const cambiado = (f: Fila) => !!f.juicio && cambioDespuesDeCopiar(f.juicio, f.texto);

/** Copia el texto sin formato y recuerda qué se copió, para avisar si después cambia. */
export async function copiarJuicio(j: Juicio, texto: string) {
  try {
    await navigator.clipboard.writeText(texto);
  } catch {
    return false;
  }
  await guardarJuicio({ ...j, texto, textoCopiado: texto });
  return true;
}
