import { db, leerPerfil, type PlanSemanal } from './db';
import { datosGrupoActivo, perteneceAlGrupo } from './grupos';
import { ponerFijos } from './horarioFijo';
import { fechasDel, planSemanalVacio } from './planSemanal';
import { calendarioDe } from './useCalendario';

/** Crea y guarda un plan del día o de la semana, con los datos recordados y los horarios fijos del grupo ya puestos. */
export async function armarPlan(alcance: PlanSemanal['alcance'], pedida = '', grupoId?: string | null): Promise<PlanSemanal> {
  const g = await datosGrupoActivo();
  const vacio = planSemanalVacio(leerPerfil(), alcance);
  const dias = /^\d{4}-\d{2}-\d{2}$/.test(pedida) ? fechasDel(vacio.alcance, pedida) : null;
  const base = dias ? { ...vacio, fecha: dias[0], dias: dias.map((fecha) => ({ fecha, bloques: [] })) } : vacio;
  const p = g ? { ...base, grupoId: g.grupoId, grupo: g.grupo, escuela: g.escuela ?? base.escuela, docente: g.docente ?? base.docente } : base;
  // Los horarios fijos del grupo ya vienen puestos (menos en los días que tienen su propio plan).
  const todos = await db.grupos.toArray();
  const grupo = todos.find((x) => x.id === (grupoId ?? p.grupoId)) ?? (!p.grupoId ? (todos.find((x) => perteneceAlGrupo(p, x)) ?? (todos.length === 1 && !p.grupo.trim() ? todos[0] : undefined)) : undefined);
  const suyo: PlanSemanal = grupo ? { ...p, grupoId: grupo.id, grupo: grupo.nombre, escuela: grupo.escuela.trim() || p.escuela, docente: grupo.docente.trim() || p.docente } : p;
  if (grupo?.horario?.length) {
    const otros = (await db.planesSemanales.toArray()).filter((x) => perteneceAlGrupo(x, grupo)).flatMap((x) => x.dias.map((d) => d.fecha));
    const cal = await calendarioDe(Number(suyo.fecha.slice(0, 4)), suyo);
    suyo.dias = suyo.dias.map((d) => (otros.includes(d.fecha) ? d : ponerFijos([d], grupo.horario!, cal)[0]));
  }
  await db.planesSemanales.add(suyo);
  return suyo;
}
