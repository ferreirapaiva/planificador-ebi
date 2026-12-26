import type { Planificacion } from './db';

/** Lo que tiene que tener una planificación para estar completa, y en qué paso del asistente se carga. */
export function chequeosDe(plan: Planificacion) {
  return [
    { ok: !!plan.titulo.trim(), texto: 'Tiene título', paso: 0 },
    { ok: plan.ucIds.length > 0, texto: 'Unidades curriculares elegidas', paso: 0 },
    { ok: plan.criterios.length > 0, texto: 'Criterios de logro', paso: 1 },
    { ok: plan.contenidos.length > 0, texto: 'Contenidos', paso: 2 },
    { ok: !!plan.evidencias.trim() || plan.instrumentos.length > 0, texto: 'Evidencias o instrumentos de evaluación', paso: 3 },
    { ok: plan.clases.length > 0, texto: 'Clases o actividades', paso: 4 },
  ];
}
