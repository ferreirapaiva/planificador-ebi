import { esRutina } from '../semana/colores';
import { motivoSinClase } from './calendario';
import { nuevoId, type BloqueHorario, type CalendarioEscolar, type Clase, type DiaPlan, type HorarioFijo, type PlanSemanal, type Planificacion } from './db';
import { bloqueDesdeClase, ordenarBloques } from './planSemanal';
import { normalizar } from './programas';

/** Horarios fijos: lo que se repite todas las semanas (recreo, inglés…). Se cargan una vez y cada semana nueva ya los trae. */

export const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes'];
/** 1 = lunes … 5 = viernes. */
export const diaDe = (fecha: string) => new Date(`${fecha}T12:00`).getDay();
export const ordenarFijos = (l: HorarioFijo[]) => [...l].sort((a, b) => a.inicio.localeCompare(b.inicio) || Math.min(...a.dias) - Math.min(...b.dias));

export function textoDias(dias: number[]) {
  if (dias.length === 5) return 'Todos los días';
  const l = [...dias].sort().map((d) => DIAS[d - 1]);
  const t = l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : (l[0] ?? '');
  return t.charAt(0).toUpperCase() + t.slice(1);
}

const seCruzan = (a: { inicio: string; fin: string }, b: { inicio: string; fin: string }) => a.inicio < (b.fin || b.inicio) && b.inicio < (a.fin || a.inicio);
/** Los que caen a la misma hora de un mismo día. */
export const cruces = (f: HorarioFijo, otros: HorarioFijo[]) => otros.filter((o) => o.id !== f.id && o.dias.some((d) => f.dias.includes(d)) && seCruzan(f, o));

const nombreDe = (b: BloqueHorario) => normalizar(b.area.trim() || b.actividad.trim());
/** Un espacio va como espacio (y falta decir qué se trabaja); un recreo o un comedor ya están completos. */
const nombrado = (nombre: string) => (esRutina({ area: '', actividad: nombre }) ? { area: '', actividad: nombre } : { area: nombre, actividad: '' });

/** Todavía no se dijo qué se trabaja. */
export const sinCompletar = (b: BloqueHorario) => !esRutina(b) && !b.actividad.trim() && !b.detalle.trim() && !b.contenidos?.length && !b.origen;
/** Está como lo puso el horario fijo: no se escribió nada adentro. */
const intacto = (b: BloqueHorario) => !b.detalle.trim() && !b.materiales.trim() && !b.contenidos?.length && !b.origen && (!b.actividad.trim() || esRutina(b));

export const bloqueFijo = (f: HorarioFijo, id: string = nuevoId()): BloqueHorario => ({ id, fijo: f.id, inicio: f.inicio, fin: f.fin, ...nombrado(f.nombre), detalle: '', materiales: '' });
export const fijosDe = (fijos: HorarioFijo[], fecha: string) => ordenarFijos(fijos.filter((f) => f.dias.includes(diaDe(fecha))));

/** Los que ese día todavía no tiene (si ya hay algo con el mismo nombre a esa hora, no se repite). */
export const faltantes = (dia: DiaPlan, fijos: HorarioFijo[]) =>
  fijosDe(fijos, dia.fecha).filter((f) => !dia.bloques.some((b) => b.fijo === f.id || (nombreDe(b) === normalizar(f.nombre) && seCruzan(b, f))));

/** Agrega a cada día los que le faltan, menos en los feriados y las vacaciones. */
export const ponerFijos = (dias: DiaPlan[], fijos: HorarioFijo[], cal: CalendarioEscolar | undefined): DiaPlan[] =>
  dias.map((d) => {
    const faltan = motivoSinClase(d.fecha, cal)?.seguro ? [] : faltantes(d, fijos);
    return faltan.length ? { ...d, bloques: ordenarBloques([...d.bloques, ...faltan.map((f) => bloqueFijo(f))]) } : d;
  });

/** Pone al día una semana ya armada, desde una fecha. No toca lo que se escribió. Devuelve null si no hay nada que cambiar. */
export function actualizarFijos(plan: PlanSemanal, fijos: HorarioFijo[], cal: CalendarioEscolar | undefined, desde: string): PlanSemanal | null {
  const dias = plan.dias.map((d) => {
    if (d.fecha < desde) return d;
    const suyos = new Map(fijosDe(fijos, d.fecha).map((f) => [f.id, f]));
    let cambio = false;
    const bloques = d.bloques.flatMap((b) => {
      if (!b.fijo) return [b];
      const f = suyos.get(b.fijo);
      if (!f) {
        cambio = true;
        const { fijo: _f, ...suelto } = b;
        return intacto(b) ? [] : [suelto];
      }
      const nuevo = { ...b, inicio: f.inicio, fin: f.fin, ...(intacto(b) ? nombrado(f.nombre) : {}) };
      if (nuevo.inicio !== b.inicio || nuevo.fin !== b.fin || nuevo.area !== b.area || nuevo.actividad !== b.actividad) cambio = true;
      return [nuevo];
    });
    const [listo] = ponerFijos([{ ...d, bloques }], fijos, cal);
    return cambio || listo.bloques.length !== bloques.length ? listo : d;
  });
  return dias.some((d, i) => d !== plan.dias[i]) ? { ...plan, dias } : null;
}

/** Los horarios que se pueden sacar de una semana ya armada: los mismos nombre y hora se juntan en uno, con sus días. */
export function fijosDesdeSemana(plan: PlanSemanal): HorarioFijo[] {
  const juntos = new Map<string, HorarioFijo & { propio: boolean }>();
  for (const d of plan.dias)
    for (const b of d.bloques) {
      const nombre = b.area.trim() || b.actividad.trim();
      if (!nombre || !b.inicio || !b.fin) continue;
      const clave = `${normalizar(nombre)}|${b.inicio}|${b.fin}`;
      const f = juntos.get(clave) ?? { id: nuevoId(), nombre, inicio: b.inicio, fin: b.fin, dias: [], propio: !!b.area.trim() || esRutina(b) };
      if (!f.dias.includes(diaDe(d.fecha))) f.dias.push(diaDe(d.fecha));
      juntos.set(clave, f);
    }
  // Algo escrito a mano que pasó un solo día es una actividad, no un horario.
  return ordenarFijos([...juntos.values()].filter((f) => f.propio || f.dias.length > 1).map(({ propio: _p, ...f }) => f));
}

/** Pone lo traído de una planificación en un momento que ya estaba en el horario, con su hora, su espacio y sus materiales. */
export const ocupar = (b: BloqueHorario, nuevo: BloqueHorario): BloqueHorario => ({ ...nuevo, id: b.id, inicio: b.inicio, fin: b.fin, area: b.area, materiales: [b.materiales.trim(), nuevo.materiales].filter(Boolean).join('\n'), ...(b.fijo ? { fijo: b.fijo } : {}) });

/** Trae una clase al día: si hay un horario de ese espacio sin completar, va ahí; si no, después del último. */
export function colocarClase(dia: DiaPlan, plan: Planificacion, clase: Clase): BloqueHorario[] {
  const nuevo = bloqueDesdeClase(dia, plan, clase);
  const espacios = nuevo.area.split(' / ').map(normalizar);
  const lugar = ordenarBloques(dia.bloques).find((b) => sinCompletar(b) && b.area.trim() && espacios.includes(normalizar(b.area.trim())));
  if (!lugar) return [...dia.bloques, nuevo];
  return dia.bloques.map((b) => (b.id === lugar.id ? ocupar(b, nuevo) : b));
}

