import datos from './indicadores.json';
import type { Instrumento } from './db';
import { nuevoId } from './db';

/** Banco de indicadores de Matemática y Lengua con cuatro niveles. Las hojas para imprimir usan una copia: public/actividades/indicadores-datos.js. */
export type Indicador = { id: string; espacio: string; eje: string; nombre: string; tramo: string; niveles: string[]; tarea: string };
export const INDICADORES: Indicador[] = datos.lista;
export const NIVELES_INDICADORES: string[] = datos.niveles;
export const TRAMOS_INDICADORES = [{ v: '1a4', t: '1.º a 4.º' }, { v: '5y6', t: '5.º y 6.º' }];
export const ESPACIOS_INDICADORES = ['Matemática', 'Lengua'];

/** Lo que se observa en cada nivel, de menor a mayor. */
export const descriptoresDe = (i: Indicador) => [datos.minimo, ...i.niveles];
/** El banco es de primaria: en Inicial se evalúa con los criterios de logro del programa. */
export const tramoDe = (grados: number[]) => (grados.length && grados.every((g) => g >= 5) ? '5y6' : '1a4');
export const rubricaDelBanco = (lista: Indicador[]): Instrumento => ({
  id: nuevoId(),
  tipo: 'rubrica',
  titulo: `Rúbrica de ${[...new Set(lista.map((i) => i.espacio))].join(' y ')}`,
  niveles: [...NIVELES_INDICADORES],
  filas: lista.map((i) => ({ criterioId: `ind:${i.id}`, texto: i.nombre, descriptores: descriptoresDe(i) })),
});
