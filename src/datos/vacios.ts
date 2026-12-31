import { calendarioPorDefecto } from './calendario';
import { db, estaVacia, type CalendarioEscolar, type PlanAnual, type PlanSemanal } from './db';
import { programasDeGrados } from './programas';

/** Lo que dice el calendario, sin los identificadores (que cambian cada vez que se arma). */
const contenidoDe = (c: CalendarioEscolar) => JSON.stringify([c.inicio, c.fin, c.sinClases.map(({ nombre, desde, hasta }) => [nombre, desde, hasta]), c.efemerides.map(({ fecha, nombre }) => [fecha, nombre])]);

/** Un plan anual está vacío si no se ubicó ningún contenido, no se escribió nada y no se tocaron el calendario ni las unidades curriculares sugeridas. */
export function anualVacio(p: PlanAnual) {
  if (p.fundamentacion.trim() || p.notas.trim() || Object.values(p.distribucion).some((m) => m.length)) return false;
  if (contenidoDe(p.calendario) !== contenidoDe(calendarioPorDefecto(p.anio))) return false;
  const sugeridas = programasDeGrados(p.grados).map((x) => x.id);
  return p.creada === p.modificada || !p.ucIds.length || (sugeridas.length === p.ucIds.length && sugeridas.every((id) => p.ucIds.includes(id)));
}

/**
 * Un plan del día o de la semana está vacío si no tiene ningún momento ni nada escrito, o si solo tiene los horarios
 * fijos con los que se creó y no se tocó (se ven igual en «Semana», sin guardar nada).
 */
export const semanalVacio = (p: PlanSemanal) => !p.materiales.trim() && !p.notas.trim() && p.dias.every((d) => (p.creada === p.modificada ? d.bloques.every((b) => b.fijo) : !d.bloques.length));

/**
 * Borra lo que quedó vacío de tocar «Nueva planificación», «Plan anual» o «Plan semanal» y salir sin escribir nada.
 * Respeta lo que se tocó en los últimos minutos (puede estar abierto en otra pestaña).
 */
export async function borrarVacios(minutos = 10) {
  const limite = Date.now() - minutos * 60_000;
  const viejo = (x: { modificada: number }) => x.modificada < limite;
  const [p, a, s] = await Promise.all([db.planificaciones.toArray(), db.planesAnuales.toArray(), db.planesSemanales.toArray()]);
  const ids = <T extends { id: string; modificada: number }>(l: T[], vacio: (x: T) => boolean) => l.filter((x) => viejo(x) && vacio(x)).map((x) => x.id);
  const [ip, ia, is] = [ids(p, estaVacia), ids(a, anualVacio), ids(s, semanalVacio)];
  if (ip.length) await db.planificaciones.bulkDelete(ip);
  if (ia.length) await db.planesAnuales.bulkDelete(ia);
  if (is.length) await db.planesSemanales.bulkDelete(is);
  return ip.length + ia.length + is.length;
}
