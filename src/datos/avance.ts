import type { Planificacion } from './db';

/** Lo que tiene que tener una planificación para estar completa, y en qué paso del asistente se carga. `borrador`: con eso ya sirve. */
export function chequeosDe(plan: Planificacion) {
  return [
    { ok: !!plan.titulo.trim(), texto: 'Título', paso: 0, borrador: true },
    { ok: plan.ucIds.length > 0, texto: 'Unidades curriculares', paso: 0, borrador: true },
    { ok: plan.criterios.length > 0, texto: 'Criterios de logro', paso: 1, borrador: true },
    { ok: plan.contenidos.length > 0, texto: 'Contenidos', paso: 2, borrador: true },
    { ok: !!plan.evidencias.trim() || plan.instrumentos.length > 0, texto: 'Evidencias o instrumentos de evaluación', paso: 3, borrador: false },
    { ok: plan.clases.length > 0, texto: 'Clases o actividades', paso: 4, borrador: false },
  ];
}

/** En pocas palabras, cómo viene: «completa», «borrador listo» o cuánto falta. */
export function comoViene(plan: Planificacion) {
  const partes = chequeosDe(plan), listas = partes.filter((x) => x.ok).length;
  if (listas === partes.length) return 'completa';
  return partes.every((x) => x.ok || !x.borrador) ? 'borrador listo' : `${listas} de ${partes.length} partes listas`;
}
