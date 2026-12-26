import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Grupo } from '../datos/db';
import { diaSiguiente, fechaCorta, idAsistencia, pasarPendiente } from '../datos/aula';
import { motivoSinClase } from '../datos/calendario';
import { perteneceAlGrupo, useGrupos } from '../datos/grupos';
import { hoyIso, nombreDia, ordenarBloques } from '../datos/planSemanal';
import { claveGrupo } from '../datos/seguimiento';
import { useCalendario } from '../datos/useCalendario';
import { estadoDe, filasDe } from '../juicios/comun';
import { Boton } from '../componentes/ui';
import { useDeshacer } from '../componentes/Deshacer';

const ENLACE = 'inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-extrabold';
const PRIMARIO = `${ENLACE} bg-blue-600 text-white hover:bg-blue-700`;
const SECUNDARIO = `${ENLACE} border-[1.5px] border-slate-200 bg-white text-slate-900 hover:border-blue-300 hover:bg-blue-50`;

function Tarjeta({ titulo, children, accion }: { titulo: string; children: ReactNode; accion?: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-2 rounded-[24px] bg-white p-5 shadow-suave">
      <h3 className="m-0 text-[17px] font-extrabold text-slate-900">{titulo}</h3>
      <div className="text-sm text-slate-600">{children}</div>
      {accion && <div className="mt-auto flex flex-wrap gap-2 pt-1">{accion}</div>}
    </section>
  );
}

function Horario({ grupo, dia }: { grupo: Grupo | null; dia: string }) {
  const planes = useLiveQuery(() => db.planesSemanales.toArray(), []);
  if (!planes) return null;
  const delDia = planes.filter((p) => perteneceAlGrupo(p, grupo)).flatMap((p) => p.dias.filter((d) => d.fecha === dia).flatMap((d) => d.bloques.map((b) => ({ b, plan: p }))));
  const orden = ordenarBloques(delDia.map((x) => x.b)).map((b) => delDia.find((x) => x.b === b)!);
  const titulo = dia === hoyIso() ? 'Horario de hoy' : `Horario del ${nombreDia(dia).toLowerCase()}`;
  if (!orden.length)
    return (
      <Tarjeta titulo={titulo} accion={<Link to="/nuevo-plan-semanal?alcance=semana" className={SECUNDARIO}>Armar el horario</Link>}>
        {dia === hoyIso() ? 'Todavía no hay nada en el horario de hoy.' : 'Todavía no hay nada en el horario de ese día.'}
      </Tarjeta>
    );
  return (
    <Tarjeta titulo={titulo} accion={<Link to={`/plan-semanal/${orden[0].plan.id}`} className={SECUNDARIO}>Ver o cambiar el horario</Link>}>
      <ul className="m-0 list-none space-y-1.5 p-0">
        {orden.map(({ b, plan }) => (
          <li key={b.id} className="flex gap-3">
            <span className="w-[5.5rem] shrink-0 font-bold text-slate-500">{b.inicio}{b.fin && `–${b.fin}`}</span>
            <span className="min-w-0">
              {b.origen ? (
                <Link to={`/planificacion/${b.origen.planificacionId}`} className="font-bold text-blue-700 underline hover:text-blue-900">{b.actividad || b.area || 'Clase'}</Link>
              ) : (
                <b className="text-slate-900">{b.actividad || b.area || 'Sin nombre'}</b>
              )}
              {b.actividad && b.area && ` · ${b.area}`}
              {!grupo && plan.grupo && ` · ${plan.grupo}`}
            </span>
          </li>
        ))}
      </ul>
    </Tarjeta>
  );
}

/** Las tareas del grupo elegido: asistencia, lo pendiente y los juicios que faltan. */
function DelGrupo({ grupo, sinClase }: { grupo: Grupo; sinClase: boolean }) {
  const hoy = hoyIso();
  const datos = useLiveQuery(async () => {
    const periodos = (await db.periodosJuicios.where('grupoKey').equals(grupo.id).toArray()).sort((a, b) => b.desde.localeCompare(a.desde) || b.creada - a.creada);
    return {
      grupoId: grupo.id,
      asistencia: await db.asistencia.get(idAsistencia(grupo.id, hoy)),
      periodo: periodos[0],
      juicios: periodos[0] ? await db.juicios.where('periodoId').equals(periodos[0].id).toArray() : [],
    };
  }, [grupo.id, hoy]);
  if (datos?.grupoId !== grupo.id) return null;
  const alumnos = grupo.alumnos ?? [];
  if (!alumnos.length)
    return (
      <Tarjeta titulo={`La lista de ${grupo.nombre}`} accion={<Link to="/grupos" className={PRIMARIO}>Cargar la lista</Link>}>
        Cargá los nombres una sola vez y pasá asistencia, evaluá y escribí los juicios con esa misma lista.
      </Tarjeta>
    );
  const estados = alumnos.map((a) => datos.asistencia?.estados[a.id]);
  const pasada = estados.some(Boolean), faltaron = alumnos.filter((_, i) => estados[i] === 'F' || estados[i] === 'J');
  const { periodo } = datos;
  const porEstado = periodo ? filasDe(alumnos, datos.juicios, periodo).map(estadoDe) : [];
  const cuantos = (e: string) => porEstado.filter((x) => x === e).length;
  const partes = [[cuantos('sin-empezar'), 'sin empezar'], [cuantos('borrador'), 'en borrador'], [cuantos('revisado'), 'para copiar en GURÍ']].filter(([n]) => n).map(([n, t]) => `${n} ${t}`);
  return (
    <>
      <Tarjeta titulo="Asistencia de hoy" accion={(!sinClase || pasada) && <Link to="/clase?ver=asistencia" className={pasada ? SECUNDARIO : PRIMARIO}>{pasada ? 'Ver o cambiar' : 'Pasar asistencia'}</Link>}>
        {pasada ? (
          <>
            <b className="text-slate-900">{estados.filter((e) => e === 'P').length} presentes</b>
            {faltaron.length ? <> · Faltaron: {faltaron.map((a) => a.nombre).join('; ')}</> : ' · Vinieron todos'}
          </>
        ) : sinClase ? 'Hoy no hay clase.' : `Todavía no la pasaste. Son ${alumnos.length} alumnos.`}
      </Tarjeta>
      <Tarjeta titulo="Juicios" accion={<Link to="/juicios" className={SECUNDARIO}>{!periodo ? 'Preparar un período' : partes.length ? 'Seguir con los juicios' : 'Ver los juicios'}</Link>}>
        {!periodo ? 'Todavía no preparaste ningún período.' : partes.length ? <><b className="text-slate-900">{periodo.nombre}:</b> {partes.join(', ')}.</> : <><b className="text-slate-900">{periodo.nombre}:</b> ya están todos en GURÍ.</>}
      </Tarjeta>
    </>
  );
}

function Pendiente({ grupoKey, destino }: { grupoKey: string; destino: string }) {
  const deshacer = useDeshacer();
  const hoy = hoyIso();
  const ultima = useLiveQuery(async () => (await db.diario.where('grupoKey').equals(grupoKey).toArray()).filter((x) => x.fecha < destino && x.pendiente.trim() && !x.pasado).sort((a, b) => b.fecha.localeCompare(a.fecha))[0], [grupoKey, destino]);
  if (!ultima) return null;
  const pasar = async () => {
    const antes = await db.diario.get(`${grupoKey}|${destino}`);
    await pasarPendiente(ultima, destino);
    deshacer(`Quedó en «Lo que planeé» del ${fechaCorta(destino)}.`, async () => {
      await db.diario.put(ultima);
      if (antes) await db.diario.put(antes);
      else await db.diario.delete(`${grupoKey}|${destino}`);
    });
  };
  return (
    <Tarjeta
      titulo={`Quedó pendiente del ${nombreDia(ultima.fecha).toLowerCase()}`}
      accion={<><Boton onClick={pasar}>{destino === hoy ? 'Traerlo a hoy' : `Pasarlo al ${fechaCorta(destino)}`}</Boton><Link to="/clase?ver=diario" className={SECUNDARIO}>Abrir el diario</Link></>}
    >
      <span className="line-clamp-4 whitespace-pre-line">{ultima.pendiente.trim()}</span>
    </Tarjeta>
  );
}

/** Lo de hoy: horario, asistencia, lo que quedó pendiente y los juicios que faltan. */
export function TuDia() {
  const { listo, grupos, activo, elegir } = useGrupos();
  const hoy = hoyIso();
  const calendario = useCalendario(Number(hoy.slice(0, 4)), activo ? { grupoId: activo.id, grupo: activo.nombre } : null);
  if (!listo || !calendario) return null;
  const sinClase = motivoSinClase(hoy, calendario);
  const cerrado = !!sinClase?.seguro;
  // Si hoy no hay clase, se muestra el día que sigue.
  const dia = cerrado ? diaSiguiente(hoy) : hoy;
  return (
    <section aria-labelledby="tu-dia" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline gap-x-3">
        <h2 id="tu-dia" className="m-0 text-[21px] font-extrabold text-slate-900">Tu día{activo ? ` con ${activo.nombre}` : ''}</h2>
        {sinClase && <span className="text-sm font-bold text-amarillo-800">{sinClase.texto}{cerrado ? ': no hay clase.' : '.'}</span>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Horario grupo={activo} dia={dia} />
        {activo ? (
          <DelGrupo grupo={activo} sinClase={cerrado} />
        ) : grupos.length ? (
          <Tarjeta titulo="¿Con qué grupo estás?" accion={grupos.map((g) => <Boton key={g.id} variante="secundario" onClick={() => elegir(g.id)}>{g.nombre}</Boton>)}>
            Elegí uno y vas a ver acá su asistencia, lo pendiente y sus juicios.
          </Tarjeta>
        ) : (
          <Tarjeta titulo="Cargá tu grupo" accion={<Link to="/grupos" className={PRIMARIO}>Cargar mi grupo</Link>}>
            Con la lista de alumnos podés pasar asistencia, evaluar y escribir juicios.
          </Tarjeta>
        )}
        <Pendiente grupoKey={claveGrupo(activo)} destino={dia} />
      </div>
    </section>
  );
}
