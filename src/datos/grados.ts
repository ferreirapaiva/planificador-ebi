/**
 * Los grados de la escuela van del 1 al 6. Los niveles de Educación Inicial se guardan como -3, -2 y -1
 * (3, 4 y 5 años): así no se confunden con 3.º, 4.º y 5.º, y quedan ordenados antes de 1.º.
 */
export const INICIAL = [-3, -2, -1];
export const esInicial = (g: number) => g < 0;
export const sonInicial = (gs: readonly number[]) => gs.length > 0 && gs.every(esInicial);

const lista = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}` : (l[0] ?? ''));

/** «Inicial 3» o «3.º». */
export const nombreGrado = (g: number) => (esInicial(g) ? `Inicial ${g + 6}` : `${g}.º`);
/** «Inicial 3» o «3.º grado». */
export const nombreGradoLargo = (g: number) => (esInicial(g) ? nombreGrado(g) : `${g}.º grado`);
/** «3.º y 4.º», «Inicial 3, 4 y 5». */
export const nombresGrados = (gs: readonly number[]) => (sonInicial(gs) ? `Inicial ${lista(gs.map((g) => `${g + 6}`))}` : lista(gs.map(nombreGrado)));
/** «Nivel» en Inicial, «Grado» en primaria. */
export const palabraGrado = (gs: readonly number[]) => (sonInicial(gs) ? 'Nivel' : 'Grado');
