/**
 * Lo que guarda la pantalla de Hojas de actividades (otra página del mismo sitio) en este navegador:
 * fichas favoritas, banco de preguntas, temas propios, índice de obras de arte, cumpleaños y fechas del calendario, historial y opciones. Va en la copia de seguridad.
 */
export type HojasGuardadas = Record<string, unknown>;

/** Listas: al restaurar se suma lo que falta. */
const LISTAS = ['hojas-favs', 'hojas-preguntas', 'hojas-temas', 'hojas-obras', 'hojas-calendario', 'hojas-historial'] as const;
/** Opciones: al restaurar solo se ponen si acá no hay ninguna. */
const OPCIONES = ['hojas-combinada', 'hojas-cuadernillo-modo', 'hojas-semana', 'hojas-paquete', 'hojas-v2'] as const;
const MAX_HISTORIAL = 40;

const leer = (clave: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(clave) ?? 'null');
  } catch {
    return null;
  }
};
const lista = (v: unknown) => (Array.isArray(v) ? (v as { id?: string; cuando?: number }[]) : []);

/** Lo guardado en este navegador, o undefined si no hay nada. */
export function leerHojas(): HojasGuardadas | undefined {
  const r: HojasGuardadas = {};
  for (const k of [...LISTAS, ...OPCIONES]) {
    const v = leer(k);
    if (v !== null && !(Array.isArray(v) && !v.length)) r[k] = v;
  }
  return Object.keys(r).length ? r : undefined;
}

/** Fichas favoritas, preguntas, temas propios, obras de arte y fechas del calendario (sin contar el historial ni las opciones). */
export const cuantasHojas = (h: HojasGuardadas | undefined) => (h ? LISTAS.filter((k) => k !== 'hojas-historial').reduce((n, k) => n + lista(h[k]).length, 0) : 0);

/** Suma lo de la copia a lo de este navegador, sin pisar nada. Devuelve cuántos elementos agregó. */
export function restaurarHojas(h: HojasGuardadas | undefined) {
  if (!h || typeof h !== 'object') return 0;
  let agregadas = 0;
  try {
    for (const k of LISTAS) {
      const actuales = lista(leer(k));
      const nuevas = lista(h[k]).filter((x) => x && typeof x === 'object' && x.id && !actuales.some((y) => y.id === x.id));
      if (!nuevas.length) continue;
      let todas = [...actuales, ...nuevas];
      if (k === 'hojas-historial') todas = todas.sort((a, b) => (b.cuando ?? 0) - (a.cuando ?? 0)).slice(0, MAX_HISTORIAL);
      else agregadas += nuevas.length;
      localStorage.setItem(k, JSON.stringify(todas));
    }
    for (const k of OPCIONES) if (h[k] && leer(k) === null) localStorage.setItem(k, JSON.stringify(h[k]));
  } catch {
    throw new Error('Se restauraron tus planificaciones, pero no se pudo guardar lo de Hojas de actividades: el navegador no tiene más lugar.');
  }
  return agregadas;
}
