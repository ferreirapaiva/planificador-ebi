import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { fechaCorta, idAsistencia, idDiario, resumenAsistencia, resumenDeRegistro } from '../datos/aula';
import { db, type Alumno } from '../datos/db';
import { ASPECTOS, historial, paraReforzar } from '../datos/lectoescritura';
import { hoyIso } from '../datos/planSemanal';
import { criteriosPendientes } from '../datos/ptp';
import { Icono, type NombreIcono } from '../componentes/Iconos';
import { ESTADOS, estadoDe, filasDe } from '../juicios/comun';
import { FaltaLista, type ContextoClase } from './comun';

const FOCO = 'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-600';
const contar = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

/** Todo lo del grupo, leído junto: así nada aparece «sin empezar» mientras carga. */
function useDatosDelGrupo(grupoKey: string, grupoId: string | undefined) {
  const datos = useLiveQuery(async () => {
    const [asistencias, registros, ptps, lectura, diario, periodos] = await Promise.all([
      db.asistencia.where('grupoKey').equals(grupoKey).toArray(),
      db.evaluaciones.where('grupoKey').equals(grupoKey).toArray(),
      grupoId ? db.ptps.where('grupoKey').equals(grupoId).toArray() : [],
      db.lectura.where('grupoKey').equals(grupoKey).toArray(),
      db.diario.get(idDiario(grupoKey, hoyIso())),
      grupoId ? db.periodosJuicios.where('grupoKey').equals(grupoId).toArray() : [],
    ]);
    const periodo = periodos.sort((a, b) => b.desde.localeCompare(a.desde) || b.creada - a.creada)[0];
    const juicios = periodo ? await db.juicios.where('periodoId').equals(periodo.id).toArray() : [];
    registros.sort((a, b) => b.fecha.localeCompare(a.fecha) || b.modificada - a.modificada);
    return { clave: grupoKey, asistencias, registros, ptps: ptps.filter((p) => p.estado === 'activo'), lectura, diario, periodo, juicios };
  }, [grupoKey, grupoId]);
  return datos?.clave === grupoKey ? datos : undefined;
}
type Datos = NonNullable<ReturnType<typeof useDatosDelGrupo>>;

function Tarjeta({ to, icono, titulo, estado, color }: { to: string; icono: NombreIcono; titulo: string; estado: string; color: string }) {
  return (
    <li className="min-w-0">
      <Link to={to} className={`flex h-full min-h-[104px] flex-col justify-between gap-2 rounded-[14px] border-2 border-slate-900 p-3.5 text-tinta transition-transform hover:-translate-y-0.5 ${FOCO} ${color}`}>
        <span className="flex items-start gap-1.5">
          <span className="font-titulo min-w-0 flex-1 text-[15px] leading-tight font-bold break-words sm:text-[17px]">{titulo}</span>
          <Icono nombre={icono} tamano={20} className="shrink-0" />
        </span>
        <span className="text-[14px] leading-snug font-semibold">{estado}</span>
      </Link>
    </li>
  );
}

/** Una línea de la ficha: qué es, cómo está y a dónde lleva. */
function Dato({ to, titulo, valor, detalle }: { to: string; titulo: string; valor: string; detalle?: string }) {
  return (
    <Link to={to} className={`flex min-h-[56px] items-center gap-3 rounded-[12px] border-2 border-slate-900 bg-white px-3.5 py-2.5 text-slate-900 hover:bg-slate-100 ${FOCO}`}>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-bold break-words">{titulo}</span>
        {detalle && <span className="block text-[13px] text-slate-600">{detalle}</span>}
      </span>
      <span className="font-titulo max-w-[45%] shrink-0 text-right text-[15px] leading-tight font-bold">{valor}</span>
      <Icono nombre="flecha" tamano={16} className="shrink-0" />
    </Link>
  );
}

function Ficha({ alumno, alumnos, datos, conLectura, onElegir }: { alumno: Alumno; conLectura: boolean; alumnos: Alumno[]; datos: Datos; onElegir: (id: string) => void }) {
  const caja = useRef<HTMLElement>(null);
  // En el celular la ficha queda debajo de los nombres: al elegir uno, la pantalla baja hasta ella.
  useEffect(() => {
    if (window.innerWidth >= 1024) return;
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    caja.current?.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
  }, [alumno.id]);

  const { asistencias, registros, periodo, juicios, ptps, lectura } = datos;
  const miradas = ASPECTOS.filter((x) => historial(lectura, alumno.id, x.id).length).length, cuestan = paraReforzar(lectura, alumno.id);
  const anio = hoyIso().slice(0, 4);
  const asis = resumenAsistencia(asistencias, alumno.id, `${anio}-01-01`, `${anio}-12-31`);
  const faltas = [asis.faltas && contar(asis.faltas, 'falta', 'faltas'), asis.justificadas && contar(asis.justificadas, 'justificada', 'justificadas')].filter(Boolean).join(', ');
  const suyos = registros.flatMap((r) => {
    const x = resumenDeRegistro(r, alumno.id);
    return x ? [{ r, x }] : [];
  });
  const pendientes = criteriosPendientes(registros, alumno.id).slice(0, 3);
  const fila = periodo && filasDe(alumnos, juicios, periodo).find((f) => f.alumno.id === alumno.id);
  const ptp = ptps.find((p) => p.alumnoId === alumno.id);
  const i = alumnos.findIndex((a) => a.id === alumno.id), anterior = alumnos[i - 1], siguiente = alumnos[i + 1];
  const hoja = (criterio: string) => `/actividades?${new URLSearchParams({ c: criterio.slice(0, 80), q: criterio.slice(0, 400), alumno: alumno.nombre })}`;
  const PASO = `min-h-11 rounded-[12px] border-2 border-slate-900 bg-white px-4 text-sm font-bold text-slate-900 hover:bg-slate-100 disabled:opacity-40 ${FOCO}`;

  return (
    <aside ref={caja} aria-label="Alumno elegido" className="flex min-w-0 scroll-mt-28 flex-col gap-3 rounded-[14px] border-2 border-slate-900 bg-white p-5 shadow-[7px_7px_0_var(--color-cielo)] lg:sticky lg:top-4">
      <h2 aria-live="polite" className="m-0 text-[30px] leading-tight font-bold break-words text-slate-900">{alumno.nombre}</h2>
      <Dato to="/clase?ver=asistencia" titulo="Asistencia" valor={asis.dias ? `${asis.presentes} de ${contar(asis.dias, 'día', 'días')}` : 'Sin datos'} detalle={asis.dias ? faltas || 'Sin faltas' : 'Todavía no se pasó la lista'} />
      {suyos.slice(0, 3).map(({ r, x }) => (
        <Dato key={r.id} to={`/clase?ver=evaluaciones&registro=${r.id}&alumno=${alumno.id}`} titulo={r.titulo} valor={x.valor} detalle={`Evaluación, ${fechaCorta(r.fecha)}`} />
      ))}
      {suyos.length === 0 && <Dato to="/clase?ver=evaluaciones" titulo="Evaluaciones" valor="Sin resultados" />}
      {(conLectura || miradas > 0) && <Dato to={`/clase?ver=lectura&alumno=${alumno.id}`} titulo="Lectura y escritura" valor={!miradas ? 'Sin anotar' : cuestan.length ? `${cuestan.length} para reforzar` : 'Sin dificultades'} detalle={cuestan.length ? cuestan.slice(0, 2).map((x) => x.aspecto.nombre).join(', ') : undefined} />}
      <Dato
        to={periodo ? `/juicios?periodo=${periodo.id}&alumno=${alumno.id}` : '/juicios'}
        titulo="Juicio"
        valor={fila ? ESTADOS[estadoDe(fila)].nombre : 'Sin empezar'}
        detalle={periodo?.nombre}
      />
      <Dato to={`/clase?ver=informe&alumno=${alumno.id}`} titulo="Informe para la familia" valor="Preparar" />
      <Dato to={ptp ? `/clase?ver=ptp&ptp=${ptp.id}` : `/clase?ver=ptp&para=${alumno.id}`} titulo="Proyecto personalizado" valor={ptp ? 'En marcha' : 'No tiene'} />
      {pendientes.length > 0 && (
        <div>
          <h3 className="m-0 text-[16px] font-bold text-slate-900">Para reforzar</h3>
          <ul className="m-0 mt-1 list-none p-0">
            {pendientes.map((p) => (
              <li key={p.clave} className="flex flex-wrap items-center gap-x-3 border-b border-slate-200 py-1 text-[15px] text-slate-700 last:border-0">
                <span className="min-w-0 flex-[1_1_10rem] break-words">{p.criterio}</span>
                <Link to={hoja(p.criterio)} aria-label={`Buscar una hoja: ${p.criterio}`} className="inline-flex min-h-11 items-center font-semibold text-slate-900 underline underline-offset-3 hover:text-blue-700">Buscar una hoja</Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex gap-2">
        <button type="button" disabled={!anterior} onClick={() => onElegir(anterior.id)} className={PASO}>Anterior</button>
        <button type="button" disabled={!siguiente} onClick={() => onElegir(siguiente.id)} className={PASO}>Siguiente</button>
      </div>
    </aside>
  );
}

/** La entrada a «Grupo»: cómo está cada cosa y, al tocar un nombre, todo lo de ese alumno. */
export function MiGrupo({ grupo, grupoKey, alumnos }: ContextoClase) {
  const [params, setParams] = useSearchParams();
  const datos = useDatosDelGrupo(grupoKey, grupo?.id);
  if (!datos) return null;
  const { asistencias, registros, periodo, juicios, ptps, diario, lectura } = datos;
  // El registro de lectura y escritura es para Inicial 5 (-1), 1.º y 2.º: en los demás está en el menú.
  const conLectura = !!grupo?.grados.some((g) => g >= -1 && g <= 2) || lectura.length > 0, mirados = alumnos.filter((a) => lectura.some((m) => m.alumnoId === a.id)).length;
  const elegido = alumnos.find((a) => a.id === params.get('alumno'));
  const elegir = (alumno: string) => setParams({ alumno }, { replace: true });
  const deHoy = asistencias.find((a) => a.id === idAsistencia(grupoKey, hoyIso()))?.estados ?? {};
  const pasada = alumnos.some((a) => deHoy[a.id]);
  const faltaron = alumnos.filter((a) => deHoy[a.id] === 'F' || deHoy[a.id] === 'J').length;
  const listos = periodo ? filasDe(alumnos, juicios, periodo).filter((f) => ['revisado', 'en-guri'].includes(estadoDe(f))).length : 0;
  const anotado = diario && [diario.planeado, diario.hecho, diario.pendiente].some((t) => t.trim());

  return (
    <div className="flex flex-col gap-7">
      <h1 className="text-[32px] leading-[1.1] font-bold tracking-tight text-slate-900 sm:text-[40px]">
        {grupo ? `${grupo.nombre}${alumnos.length ? `, ${contar(alumnos.length, 'alumno', 'alumnos')}` : ''}` : 'Mi grupo'}
      </h1>
      <ul aria-label="Secciones del grupo" className={`m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 ${conLectura ? 'lg:grid-cols-4' : 'xl:grid-cols-6'}`}>
        <Tarjeta to="/clase?ver=asistencia" icono="check" color="bg-sol" titulo="Pasar la lista" estado={!pasada ? 'Falta la de hoy' : faltaron ? `Hoy ${faltaron === 1 ? 'faltó 1' : `faltaron ${faltaron}`}` : 'Hoy vinieron todos'} />
        <Tarjeta to="/clase?ver=evaluaciones" icono="estrella" color="bg-cielo" titulo="Evaluaciones" estado={registros.length ? contar(registros.length, 'registro', 'registros') : 'Ninguna todavía'} />
        {conLectura && <Tarjeta to="/clase?ver=lectura" icono="libro" color="bg-agua" titulo="Lectura y escritura" estado={mirados ? `${mirados} de ${alumnos.length} con algo anotado` : 'Sin empezar'} />}
        <Tarjeta to="/clase?ver=diario" icono="reloj" color="bg-pasto" titulo="Diario de clase" estado={anotado ? 'Hoy ya escribiste' : 'Hoy sin escribir'} />
        <Tarjeta to="/juicios" icono="juicio" color="bg-lila" titulo="Juicios" estado={periodo && alumnos.length ? `${listos} de ${alumnos.length} listos` : 'Sin empezar'} />
        <Tarjeta to="/clase?ver=informe" icono="imprimir" color="bg-durazno" titulo="Informe para familias" estado="Uno por alumno" />
        <Tarjeta to="/clase?ver=ptp" icono="objetivo" color="bg-agua" titulo="Proyecto personalizado" estado={ptps.length ? `${ptps.length} en marcha` : 'Metas y apoyos'} />
      </ul>
      {FaltaLista({ grupo, alumnos }) ?? (
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(320px,380px)]">
          <section aria-labelledby="tus-alumnos" className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 id="tus-alumnos" className="m-0 mr-auto text-[24px] font-bold text-slate-900">Tus alumnos</h2>
              <Link to="/grupos" className="inline-flex min-h-11 items-center font-semibold text-slate-900 underline underline-offset-3 hover:text-blue-700">Cambiar la lista</Link>
            </div>
            <p className="m-0 mb-3 text-[15px] text-slate-600">Tocá un nombre para ver su asistencia, sus evaluaciones, su juicio y su informe.</p>
            <ul className="m-0 grid list-none grid-cols-2 gap-2.5 p-0 sm:grid-cols-3 xl:grid-cols-4">
              {alumnos.map((a) => {
                const si = a.id === elegido?.id, falto = deHoy[a.id] === 'F' || deHoy[a.id] === 'J';
                return (
                  <li key={a.id} className="min-w-0">
                    <button
                      type="button"
                      aria-pressed={si}
                      onClick={() => elegir(a.id)}
                      className={`flex h-full min-h-[72px] w-full flex-col items-start justify-between gap-1 rounded-[14px] border-2 border-slate-900 px-3.5 py-3 text-left ${FOCO} ${si ? 'bg-sol text-tinta' : 'bg-white text-slate-900 hover:bg-slate-100'}`}
                    >
                      <span className="font-titulo w-full text-[17px] leading-tight font-bold break-words">{a.nombre}</span>
                      {falto && <span className="text-[13px] font-semibold">Hoy faltó</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
          {elegido ? (
            <Ficha conLectura={conLectura} alumno={elegido} alumnos={alumnos} datos={datos} onElegir={elegir} />
          ) : (
            <p className="m-0 hidden rounded-[14px] border-2 border-dashed border-slate-900 p-6 text-[17px] font-semibold text-slate-700 lg:block">Acá vas a ver juntos los datos del nombre que toques.</p>
          )}
        </div>
      )}
    </div>
  );
}
