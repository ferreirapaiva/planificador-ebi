import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { armarPlan } from './armarPlan';
import { motivoSinClase } from './calendario';
import { buscarPagina, conPaginas, contenidosDe, cuantasPaginas, ESPACIO_CUADERNO, detalleDe, esDeLengua, MATERIALES_CUADERNO, ordenarPaginas, type Lectura } from './cuaderno';
import { db, leerPerfil, nuevoId, planificacionVacia, type AvanceCuaderno, type BloqueHorario, type Clase, type Grupo, type PlanSemanal, type Planificacion } from './db';
import { datosDeGrupo, perteneceAlGrupo } from './grupos';
import { bloqueFijo, fijosDe, ocupar, sinCompletar } from './horarioFijo';
import { bloqueDesdeClase, bloqueVacio, hoyIso, ordenarBloques, sumarDias } from './planSemanal';
import { calendarioDe } from './useCalendario';

/* ---------- Cómo va el grupo con cada página ---------- */

export type EstadoPagina = AvanceCuaderno['estado'];
export type Avances = Map<string, AvanceCuaderno>;

export function useAvanceCuaderno(grupoKey: string): Avances | undefined {
  const filas = useLiveQuery(() => db.cuaderno.where('grupoKey').equals(grupoKey).toArray(), [grupoKey]);
  return useMemo(() => filas && new Map(filas.map((f) => [f.pagina, f])), [filas]);
}
export const estadoDe = (a: Avances | undefined, pagina: string): EstadoPagina => a?.get(pagina)?.estado ?? 'falta';

/** Anota algo de una o más páginas. Devuelve cómo volver a como estaba. */
export async function anotarPaginas(grupoKey: string, paginas: string[], cambio: Partial<Pick<AvanceCuaderno, 'estado' | 'fecha' | 'nota'>>) {
  return db.transaction('rw', db.cuaderno, async () => {
    const ids = paginas.map((x) => `${grupoKey}|${x}`);
    const antes = await db.cuaderno.bulkGet(ids);
    await db.cuaderno.bulkPut(paginas.map((pagina, i) => ({ id: ids[i], grupoKey, pagina, estado: 'falta' as const, fecha: '', nota: '', ...antes[i], ...cambio, modificada: Date.now() })));
    return async () => {
      await db.cuaderno.bulkDelete(ids.filter((_, i) => !antes[i]));
      await db.cuaderno.bulkPut(antes.filter((x) => !!x));
    };
  });
}

/** Cuántas páginas (contando las que ocupan más de una) y qué sigue. */
export function resumenLectura(l: Lectura, a: Avances | undefined) {
  const trabajadas = l.paginas.filter((x) => estadoDe(a, x.id) !== 'falta');
  return {
    total: cuantasPaginas(l),
    trabajadas: trabajadas.reduce((n, x) => n + x.cuantas, 0),
    retomar: l.paginas.filter((x) => estadoDe(a, x.id) === 'retomar').reduce((n, x) => n + x.cuantas, 0),
    sigue: l.paginas.find((x) => estadoDe(a, x.id) === 'falta'),
  };
}

export type PorResponder = { fecha: string; paginas: string[] };
/** Páginas que estaban en una clase que ya pasó y de las que todavía no se dijo si se hicieron. */
export function porResponder(planes: PlanSemanal[], a: Avances, hoy: string, hora: string): PorResponder[] {
  const desde = sumarDias(hoy, -21);
  const vistas = new Set<string>(), r = new Map<string, string[]>();
  const pasadas = planes
    .flatMap((p) => p.dias.flatMap((d) => d.bloques.map((b) => ({ fecha: d.fecha, b }))))
    .filter(({ fecha, b }) => b.cuaderno?.length && fecha >= desde && (fecha < hoy || (fecha === hoy && (b.fin || b.inicio) <= hora)))
    .sort((x, y) => y.fecha.localeCompare(x.fecha));
  for (const { fecha, b } of pasadas)
    for (const id of b.cuaderno!) {
      const f = a.get(id);
      if (vistas.has(id) || !buscarPagina(id) || f?.estado === 'hecha' || (f?.fecha && f.fecha >= fecha)) continue;
      vistas.add(id);
      r.set(fecha, [...(r.get(fecha) ?? []), id]);
    }
  return [...r].map(([fecha, l]) => ({ fecha, paginas: ordenarPaginas(l) })).reverse();
}

/* ---------- Llevar páginas y clases a la semana ---------- */

/** Una clase de Lengua del horario. Si la semana todavía no se armó, viene del horario fijo. */
export type Lugar = { fecha: string; b: BloqueHorario; libre: boolean };

/** Las clases de Lengua que vienen, de las semanas armadas y de los horarios fijos. */
export async function clasesDeLengua(grupo: Grupo | null, dias: number, desde = hoyIso()): Promise<Lugar[]> {
  const planes = (await db.planesSemanales.toArray()).filter((p) => perteneceAlGrupo(p, grupo));
  const datos = grupo ? { grupoId: grupo.id, grupo: grupo.nombre } : null;
  const calendarios = new Map<string, Awaited<ReturnType<typeof calendarioDe>>>();
  const ahora = new Date().toTimeString().slice(0, 5), hoy = hoyIso();
  const r: Lugar[] = [];
  for (let i = 0; i < dias; i++) {
    const fecha = sumarDias(desde, i), anio = fecha.slice(0, 4);
    if (!calendarios.has(anio)) calendarios.set(anio, await calendarioDe(Number(anio), datos));
    if (motivoSinClase(fecha, calendarios.get(anio))?.seguro) continue;
    const suyos = planes.flatMap((p) => p.dias.filter((d) => d.fecha === fecha));
    const bloques = suyos.length ? suyos.flatMap((d) => d.bloques) : fijosDe(grupo?.horario ?? [], fecha).map((f) => bloqueFijo(f));
    for (const b of ordenarBloques(bloques)) if (esDeLengua(b.area) && (fecha > hoy || (b.fin || b.inicio) > ahora)) r.push({ fecha, b, libre: sinCompletar(b) });
  }
  return r;
}

/** Guarda cambios en el horario y devuelve cómo volver a como estaba. */
async function cambiarHorario(grupo: Grupo | null, cambios: { fecha: string; hacer: (p: PlanSemanal) => PlanSemanal }[]) {
  const antes = new Map<string, PlanSemanal | null>();
  for (const { fecha, hacer } of cambios) {
    const suyos = (await db.planesSemanales.toArray()).filter((p) => perteneceAlGrupo(p, grupo) && p.dias.some((d) => d.fecha === fecha));
    // El que tiene la clase puede no ser el primero: se prueba con cada uno.
    let plan = suyos.find((p) => hacer(p) !== p);
    if (!plan && !suyos.length) {
      plan = await armarPlan('semana', fecha, grupo?.id);
      antes.set(plan.id, null);
    }
    plan ??= suyos[0];
    if (!antes.has(plan.id)) antes.set(plan.id, plan);
    await db.planesSemanales.put({ ...hacer(plan), modificada: Math.max(Date.now(), plan.creada + 1) });
  }
  return async () => {
    for (const [id, p] of antes) {
      if (p) await db.planesSemanales.put(p);
      else await db.planesSemanales.delete(id);
    }
  };
}
const esElLugar = (l: Lugar) => (b: BloqueHorario) => b.id === l.b.id || (!!l.b.fijo && b.fijo === l.b.fijo);
const cambiarDia = (p: PlanSemanal, fecha: string, f: (d: PlanSemanal['dias'][number]) => BloqueHorario[]): PlanSemanal => ({ ...p, dias: p.dias.map((d) => (d.fecha === fecha ? { ...d, bloques: f(d) } : d)) });

/** Pone una página en una clase, sin tocar lo que ya tenía escrito. */
export const llevarPagina = (grupo: Grupo | null, l: Lugar, pagina: string) =>
  cambiarHorario(grupo, [{
    fecha: l.fecha,
    hacer: (p) =>
      p.dias.some((d) => d.fecha === l.fecha && d.bloques.some(esElLugar(l)))
        ? cambiarDia(p, l.fecha, (d) => d.bloques.map((b) => (esElLugar(l)(b) ? conPaginas(b, ordenarPaginas([...new Set([...(b.cuaderno ?? []), pagina])])) : b)))
        : p,
  }]);

/** Agrega ese día una clase de Lengua nueva con la página. */
export const agregarClaseCon = (grupo: Grupo | null, fecha: string, pagina: string) =>
  cambiarHorario(grupo, [{ fecha, hacer: (p) => cambiarDia(p, fecha, (d) => [...d.bloques, conPaginas({ ...bloqueVacio(d), area: ESPACIO_CUADERNO }, [pagina])]) }]);

/* ---------- La secuencia de una lectura ---------- */

export const claseDeSecuencia = (x: Lectura['clases'][number]): Clase => ({
  id: nuevoId(),
  titulo: x.titulo,
  fecha: '',
  duracion: '45 min',
  proposito: x.meta,
  inicio: x.inicio,
  desarrollo: `${x.desarrollo}\n${detalleDe(x.paginas)}`,
  cierre: x.cierre,
  recursos: [MATERIALES_CUADERNO, x.materiales].filter(Boolean).join(', '),
  evaluacion: x.observar,
  cuaderno: x.paginas,
});

/** Los criterios de logro de 1.º que acompañan el trabajo con una lectura. */
const CRITERIOS = ['le1-cl-01', 'le1-cl-07', 'le1-cl-09', 'le1-cl-10'];

export function planDeLectura(l: Lectura, grupo: Grupo | null): Planificacion {
  return {
    ...planificacionVacia(),
    ...leerPerfil(),
    ...(grupo ? datosDeGrupo(grupo) : {}),
    tipo: 'secuencia',
    titulo: `${l.nombre}: leer, jugar y escribir`,
    grados: [1],
    ucIds: ['lengua-t2'],
    criterios: CRITERIOS,
    contenidos: contenidosDe(l.paginas.map((x) => x.id)),
    evidencias: 'Las páginas del cuaderno, las palabras y los textos que escriben, lo que cuentan de la lectura y lo que se observa en cada clase.',
    clases: l.clases.map(claseDeSecuencia),
    recursos: `${MATERIALES_CUADERNO}, tarjetas con sílabas y palabras.`,
    diversidad:
      'Para quien necesita apoyo: empezar por palabras cortas, usar tarjetas para mover, leer la consigna juntos y contestar primero en voz alta.\nPara quien termina antes: escribir más palabras del mismo grupo, inventar una oración o ayudar a un compañero.',
    paso: 5,
  };
}

/** Guarda la secuencia. Con lugares, pone cada clase en una de las clases de Lengua por completar. */
export async function usarSecuencia(l: Lectura, grupo: Grupo | null, lugares: Lugar[]) {
  const base = planDeLectura(l, grupo);
  const clases = base.clases.map((x, i) => ({ ...x, fecha: lugares[i]?.fecha ?? '' }));
  const fechas = clases.map((x) => x.fecha).filter(Boolean);
  const plan: Planificacion = { ...base, clases, desde: fechas[0] ?? '', hasta: fechas.at(-1) ?? '' };
  await db.planificaciones.add(plan);
  const volverHorario = await cambiarHorario(grupo, lugares.slice(0, clases.length).map((lugar, i) => ({
    fecha: lugar.fecha,
    hacer: (p) =>
      p.dias.some((d) => d.fecha === lugar.fecha && d.bloques.some(esElLugar(lugar)))
        ? cambiarDia(p, lugar.fecha, (d) => d.bloques.map((b) => (esElLugar(lugar)(b) ? ocupar(b, bloqueDesdeClase(d, plan, clases[i])) : b)))
        : p,
  })));
  return {
    id: plan.id,
    volver: async () => {
      await volverHorario();
      await db.planificaciones.delete(plan.id);
    },
  };
}

