import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { comoViene } from '../datos/avance';
import { diaSiguiente, fechaCorta, idAsistencia, pasarPendiente } from '../datos/aula';
import { borrarItem } from '../datos/borrar';
import { calendarioPorDefecto, motivoSinClase } from '../datos/calendario';
import { posponerRecordatorio, useEstadoCopia } from '../datos/copias';
import { db, TIPOS, type BloqueHorario, type Grupo, type PlanSemanal } from '../datos/db';
import { perteneceAlGrupo, useGrupos } from '../datos/grupos';
import { cobertura, porcentaje } from '../datos/planAnual';
import { bloqueFijo, fijosDe, sinCompletar } from '../datos/horarioFijo';
import { fechasDel, hojaPara, hoyIso, lunesDe, nombreDia, ordenarBloques, planSemanalVacio, sumarDias, textosContenidos, tituloPlan } from '../datos/planSemanal';
import { pendientesPTP, usePTPs } from '../datos/ptp';
import { textoPaginas } from '../datos/cuaderno';
import { PreguntaCuaderno } from '../cuaderno/PreguntaCuaderno';
import { copiarPlanSemanal } from '../datos/reutilizar';
import { claveGrupo } from '../datos/seguimiento';
import { useCalendario } from '../datos/useCalendario';
import { borrarVacios } from '../datos/vacios';
import { estadoDe, filasDe } from '../juicios/comun';
import { colorDeClase, esRutina } from '../semana/colores';
import { Icono, type NombreIcono } from '../componentes/Iconos';
import { useDeshacer } from '../componentes/Deshacer';
import { Boton } from '../componentes/ui';

/** `sinGuardar`: viene de los horarios fijos y esa semana todavía no se armó. */
type Clase = { b: BloqueHorario; plan: PlanSemanal; fecha: string; sinGuardar?: boolean };

const CAJA = 'rounded-[14px] border-2 border-slate-900 bg-white';
const PRIMARIO = 'inline-flex min-h-11 items-center justify-center rounded-[12px] bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700';
const SECUNDARIO = 'inline-flex min-h-11 items-center justify-center rounded-[12px] border-2 border-slate-900 bg-white px-5 text-sm font-bold text-slate-900 hover:bg-slate-100';
const SUBRAYADO = 'font-semibold text-slate-900 underline underline-offset-3 hover:text-blue-700';

const nombreClase = (b: BloqueHorario) => b.actividad.trim() || b.area.trim() || 'Sin nombre';
const diaCorto = (f: string) => `${nombreDia(f).slice(0, 3)} ${Number(f.slice(8))}`;
const perfilDe = (g: Grupo) => ({ docente: g.docente, escuela: g.escuela, grupo: g.nombre });
const ahora = () => new Date().toTimeString().slice(0, 5);

/** La clase que conviene mostrar al entrar: la que está pasando o la próxima de hoy; si no, la primera. */
function claseInicial(clases: Clase[]) {
  const deHoy = clases.filter((c) => c.fecha === hoyIso());
  const reales = deHoy.filter((c) => !esRutina(c.b));
  return reales.find((c) => (c.b.fin || c.b.inicio) > ahora()) ?? reales.at(-1) ?? clases.find((c) => c.fecha > hoyIso() && !esRutina(c.b)) ?? clases.find((c) => !esRutina(c.b)) ?? clases[0];
}

function Paso({ to, icono, titulo, texto }: { to: string; icono: NombreIcono; titulo: string; texto: string }) {
  return (
    <Link to={to} className={`${CAJA} flex min-h-[60px] items-center gap-3 px-3.5 py-2.5 text-slate-900 hover:bg-slate-100`}>
      <Icono nombre={icono} tamano={22} className="shrink-0" />
      <span className="min-w-0">
        <span className="block text-[15px] font-bold">{titulo}</span>
        <span className="block text-[13px] text-slate-600">{texto}</span>
      </span>
    </Link>
  );
}

/** Al costado (o debajo, en el celular): lo que se puede hacer con la clase tocada. */
function ClaseElegida({ clase, conGrupo, lugar }: { clase: Clase; conGrupo: boolean; lugar: string }) {
  const { b, plan, fecha } = clase;
  const hoja = hojaPara(b);
  const contenidos = textosContenidos(b);
  const porCompletar = sinCompletar(b);
  const enHorario = clase.sinGuardar ? `/nuevo-plan-semanal?${new URLSearchParams({ alcance: 'semana', fecha, grupo: plan.grupoId!, dia: fecha, fijo: b.fijo! })}` : `/plan-semanal/${plan.id}?momento=${b.id}`;
  return (
    <aside aria-label="Clase elegida" className={`${lugar} ${CAJA} min-w-0 flex-[1_1_18rem] flex-col gap-3 p-5 shadow-[7px_7px_0_var(--color-sol)]`}>
      <p className="m-0 text-[13px] font-bold text-blue-700">
        {diaCorto(fecha)} · {b.inicio}{b.fin && ` a ${b.fin}`}{conGrupo && plan.grupo && ` · ${plan.grupo}`}
      </p>
      <div>
        {b.actividad.trim() && b.area.trim() && <p className="m-0 text-[15px] font-semibold text-slate-900">{b.area}</p>}
        <h2 className="m-0 text-[26px] leading-tight font-bold break-words text-slate-900">{nombreClase(b)}</h2>
        {b.detalle.trim() && <p className="m-0 mt-1.5 line-clamp-3 text-[14px] whitespace-pre-line text-slate-600">{b.detalle.trim()}</p>}
        {contenidos.length > 0 && <p className="m-0 mt-1.5 line-clamp-3 text-[14px] text-slate-600"><b className="text-slate-900">Contenidos:</b> {contenidos.map((t) => t.replace(/\.$/, '')).join('; ')}</p>}
        {b.materiales.trim() && <p className="m-0 mt-1.5 text-[14px] text-slate-600"><b className="text-slate-900">Materiales:</b> {b.materiales.trim().replace(/\n+/g, ', ')}</p>}
      </div>
      {porCompletar && <Link to={enHorario} className={PRIMARIO}>Elegir qué vas a trabajar</Link>}
      {!!b.cuaderno?.length && <Paso to={`/cuaderno?pag=${b.cuaderno[0]}`} icono="libro" titulo="Ver la guía del cuaderno" texto={`Qué se trabaja en la ${textoPaginas(b.cuaderno)}`} />}
      {b.origen && <Paso to={`/planificacion/${b.origen.planificacionId}`} icono="libro" titulo="Ver la planificación" texto={b.origen.titulo} />}
      {!esRutina(b) && <Paso to={hoja} icono="hoja" titulo="Preparar la hoja" texto={porCompletar ? `Las de ${b.area}` : 'Con el tema ya elegido'} />}
      <Paso to={`/clase?ver=asistencia&dia=${fecha}`} icono="check" titulo="Pasar la lista" texto="Todos presentes con un toque" />
      <Paso to={`/clase?ver=diario&dia=${fecha}`} icono="juicio" titulo="Anotar cómo salió" texto="Queda en el diario de ese día" />
      {!porCompletar && <Link to={enHorario} className={`${SUBRAYADO} inline-flex min-h-11 items-center self-start text-[15px]`}>Cambiar esta clase</Link>}
    </aside>
  );
}

/** Lo que falta del día: la lista, los juicios y lo que quedó pendiente. */
function AntesDeIrte({ grupo, grupoKey, sinClase, destino }: { grupo: Grupo | null; grupoKey: string; sinClase: { texto: string; seguro: boolean } | null; destino: string }) {
  const deshacer = useDeshacer();
  const hoy = hoyIso();
  const datos = useLiveQuery(async () => {
    const periodos = grupo ? (await db.periodosJuicios.where('grupoKey').equals(grupo.id).toArray()).sort((a, b) => b.desde.localeCompare(a.desde) || b.creada - a.creada) : [];
    const diario = await db.diario.where('grupoKey').equals(grupoKey).toArray();
    return {
      clave: grupoKey,
      asistencia: await db.asistencia.get(idAsistencia(grupoKey, hoy)),
      periodo: periodos[0],
      juicios: periodos[0] ? await db.juicios.where('periodoId').equals(periodos[0].id).toArray() : [],
      pendiente: diario.filter((x) => x.fecha < destino && x.pendiente.trim() && !x.pasado).sort((a, b) => b.fecha.localeCompare(a.fecha))[0],
    };
  }, [grupo?.id, grupoKey, hoy, destino]);
  if (datos?.clave !== grupoKey) return null;
  const { asistencia, periodo, juicios, pendiente } = datos;
  const alumnos = grupo?.alumnos ?? [];
  const cosas: ReactNode[] = [];
  if (grupo && !alumnos.length) cosas.push(<Link key="lista" to="/grupos" className={SUBRAYADO}>Cargar la lista de alumnos</Link>);
  if (alumnos.length) {
    const estados = alumnos.map((a) => asistencia?.estados[a.id]);
    const faltaron = alumnos.filter((_, i) => estados[i] === 'F' || estados[i] === 'J');
    if (estados.some(Boolean))
      cosas.push(<Link key="lista" to="/clase?ver=asistencia" className={SUBRAYADO}>Lista pasada: {faltaron.length ? `${faltaron.length === 1 ? 'faltó' : 'faltaron'} ${faltaron.map((a) => a.nombre).join('; ')}` : 'vinieron todos'}</Link>);
    else if (!sinClase?.seguro) cosas.push(<Link key="lista" to="/clase?ver=asistencia" className={SUBRAYADO}>Pasar la lista</Link>);
    if (periodo) {
      const e = filasDe(alumnos, juicios, periodo).map(estadoDe);
      const faltan = e.filter((x) => x === 'sin-empezar' || x === 'borrador').length, copiar = e.filter((x) => x === 'revisado').length;
      if (faltan) cosas.push(<Link key="juicios" to="/juicios" className={SUBRAYADO}>{faltan} {faltan === 1 ? 'juicio' : 'juicios'} sin terminar</Link>);
      if (copiar) cosas.push(<Link key="guri" to="/juicios" className={SUBRAYADO}>{copiar} {copiar === 1 ? 'juicio' : 'juicios'} para copiar en GURÍ</Link>);
    }
  }
  const pasar = async () => {
    const antes = await db.diario.get(`${grupoKey}|${destino}`);
    await pasarPendiente(pendiente, destino);
    deshacer(`Quedó en «Lo que planeé» del ${fechaCorta(destino)}.`, async () => {
      await db.diario.put(pendiente);
      if (antes) await db.diario.put(antes);
      else await db.diario.delete(`${grupoKey}|${destino}`);
    });
  };
  return (
    <>
      {(cosas.length > 0 || sinClase) && (
        <section aria-labelledby="falta" className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-[14px] border-2 border-slate-900 bg-slate-50 px-[18px] py-3.5">
          <h2 id="falta" className="m-0 mr-auto text-[18px] font-bold text-slate-900">{sinClase?.seguro ? 'Hoy no hay clase' : 'Antes de irte hoy'}</h2>
          {sinClase && <span className="text-[15px] font-semibold text-slate-700">{sinClase.texto}</span>}
          {cosas.map((c, i) => <span key={i} className="flex min-h-9 items-center">{c}</span>)}
        </section>
      )}
      {pendiente && (
        <section aria-label="Quedó pendiente" className={`${CAJA} flex flex-wrap items-center gap-x-5 gap-y-3 px-[18px] py-3.5`}>
          <div className="min-w-0 flex-[1_1_18rem]">
            <h2 className="m-0 text-[17px] font-bold text-slate-900">Quedó pendiente del {nombreDia(pendiente.fecha).toLowerCase()}</h2>
            <p className="m-0 mt-0.5 line-clamp-3 text-[15px] whitespace-pre-line text-slate-700">{pendiente.pendiente.trim()}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Boton onClick={pasar}>{destino === hoy ? 'Traerlo a hoy' : `Pasarlo al ${fechaCorta(destino)}`}</Boton>
            <Link to={`/clase?ver=diario&dia=${pendiente.fecha}`} className={SECUNDARIO}>Abrir el diario</Link>
          </div>
        </section>
      )}
    </>
  );
}

/** Avisos que no pueden esperar: la copia de seguridad y los proyectos personalizados para revisar. */
function Avisos() {
  const copia = useEstadoCopia();
  const hoy = hoyIso();
  const ptps = usePTPs()
    .map((p) => ({ p, x: pendientesPTP(p).find((y) => y.fecha <= sumarDias(hoy, 7)) }))
    .flatMap(({ p, x }) => (x ? [{ p, x }] : []))
    .slice(0, 3);
  return (
    <>
      {copia.vencida && (
        <section aria-label="Copia de seguridad" className="flex flex-wrap items-center gap-3 rounded-[14px] border-2 border-tinta bg-sol px-[18px] py-3.5 text-tinta">
          <p className="m-0 min-w-0 flex-[1_1_18rem] text-[15px]">
            <strong>{copia.ultima ? `Hace ${copia.dias} días que no hacés una copia de seguridad.` : 'Todavía no hiciste una copia de seguridad.'}</strong> Tus datos están solo en este equipo.
          </p>
          <Link to="/respaldo" className={PRIMARIO}>Hacer la copia ahora</Link>
          <button type="button" onClick={() => posponerRecordatorio(1)} className="min-h-11 px-2 text-sm font-bold underline underline-offset-3">Recordármelo mañana</button>
        </section>
      )}
      {ptps.length > 0 && (
        <section aria-label="Proyectos personalizados para revisar" className={`${CAJA} px-[18px] py-3.5`}>
          <h2 className="m-0 text-[17px] font-bold text-slate-900">Proyectos personalizados para revisar</h2>
          <ul className="m-0 mt-1 list-none p-0">
            {ptps.map(({ p, x }) => (
              <li key={p.id} className="flex min-h-10 flex-wrap items-center gap-x-4 text-[15px] text-slate-700">
                <span className="min-w-0 flex-[1_1_15rem]"><b className="text-slate-900">{p.alumnoNombre}</b>: {x.texto} ({x.fecha < hoy ? 'venció el ' : 'el '}{fechaCorta(x.fecha)})</span>
                <Link to={`/clase?ver=ptp&ptp=${p.id}`} className={SUBRAYADO}>Abrir</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** Debajo de la semana: lo último que se planificó, las fechas que vienen y cómo va el año. */
function ParaSeguir({ grupo }: { grupo: Grupo | null }) {
  const hoy = hoyIso();
  const todas = useLiveQuery(() => db.planificaciones.orderBy('modificada').reverse().toArray(), []);
  const anuales = useLiveQuery(() => db.planesAnuales.orderBy('modificada').reverse().toArray(), []);
  if (!todas || !anuales) return null;
  const planes = todas.filter((p) => perteneceAlGrupo(p, grupo));
  const anual = anuales.find((p) => perteneceAlGrupo(p, grupo));
  const anio = Number(hoy.slice(0, 4));
  const cal = anual?.calendario ?? calendarioPorDefecto(Number(hoy.slice(5, 7)) >= 11 ? anio + 1 : anio);
  const fechas = [
    ...cal.efemerides.map((e) => ({ fecha: e.fecha, nombre: e.nombre })),
    ...cal.sinClases.filter((p) => p.desde).map((p) => ({ fecha: p.desde, nombre: p.nombre })),
    ...(cal.fin ? [{ fecha: cal.fin, nombre: 'Fin de clases' }] : []),
  ].filter((e) => e.fecha >= hoy).sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(0, 4);
  const contenidos = anual ? cobertura(anual, planes).flatMap((c) => c.contenidos.filter((x) => !x.transversal)) : [];
  const ubicados = contenidos.filter((x) => x.meses.length).length;
  return (
    <div className="flex flex-wrap items-start gap-x-8 gap-y-7">
      <section aria-labelledby="seguir" className="min-w-0 flex-[999_1_30rem]">
        <div className="flex items-center justify-between gap-3">
          <h2 id="seguir" className="m-0 text-[22px] font-bold text-slate-900">Seguí donde quedaste</h2>
          {planes.length > 0 && <Link to="/mis-planificaciones" className={`${SUBRAYADO} inline-flex min-h-11 items-center text-[15px]`}>Ver todas</Link>}
        </div>
        {planes.length === 0 ? (
          <div className="mt-2.5 flex flex-wrap items-center gap-4 rounded-[14px] border-2 border-dashed border-slate-400 p-5">
            <p className="m-0 min-w-0 flex-[1_1_15rem] text-[15px] text-slate-700">Todavía no hay planificaciones. Cuando crees una, la vas a encontrar acá.</p>
            <Link to="/nueva" className={PRIMARIO}>Crear la primera</Link>
          </div>
        ) : (
          <ul className="m-0 mt-2.5 flex list-none flex-col gap-2.5 p-0">
            {planes.slice(0, 3).map((p) => (
                <li key={p.id}>
                  <Link to={`/planificacion/${p.id}`} className={`${CAJA} flex min-h-14 flex-wrap items-center gap-x-4 gap-y-0.5 px-4 py-2.5 text-slate-900 hover:bg-slate-100`}>
                    <span className="min-w-0 flex-[1_1_14rem] text-[16px] font-bold break-words">{p.titulo || 'Sin título'}</span>
                    <span className="text-[14px] text-slate-600">{TIPOS[p.tipo].nombre}, {comoViene(p)}</span>
                  </Link>
                </li>
            ))}
          </ul>
        )}
        {anual && contenidos.length > 0 && (
          <p className="m-0 mt-3 text-[15px] text-slate-700">
            Plan anual {anual.anio}: ubicaste el {porcentaje(ubicados, contenidos.length)} % de los contenidos. <Link to="/plan-anual" className={SUBRAYADO}>Abrir</Link>
          </p>
        )}
      </section>
      {fechas.length > 0 && (
        <section aria-labelledby="fechas" className="min-w-0 flex-[1_1_18rem]">
          <h2 id="fechas" className="m-0 flex min-h-11 items-center text-[22px] font-bold text-slate-900">Próximas fechas</h2>
          <ul className="m-0 mt-2.5 list-none p-0">
            {fechas.map((e) => (
              <li key={e.fecha + e.nombre} className="flex gap-3 border-b-[1.5px] border-slate-200 py-2 text-[15px]">
                <span className="w-14 shrink-0 font-bold text-blue-700">{new Date(`${e.fecha}T00:00`).toLocaleDateString('es-UY', { day: 'numeric', month: 'short' }).replace('.', '')}</span>
                <span className="font-semibold text-slate-900">{e.nombre}</span>
              </li>
            ))}
          </ul>
          {!anual && <p className="m-0 mt-2 text-[13px] text-slate-600">Son fechas sugeridas. Ajustalas en tu plan anual.</p>}
        </section>
      )}
    </div>
  );
}



/** La pantalla de entrada: las clases de lunes a viernes, y desde cada una lo que hace falta para darla. */
export function Semana() {
  // La marca «Ahora» acompaña la hora aunque la pantalla quede abierta toda la mañana.
  const [hora, setHora] = useState(ahora);
  useEffect(() => {
    const mirar = () => setHora(ahora());
    const reloj = setInterval(mirar, 20_000);
    document.addEventListener('visibilitychange', mirar);
    return () => {
      clearInterval(reloj);
      document.removeEventListener('visibilitychange', mirar);
    };
  }, []);
  useEffect(() => {
    void borrarVacios();
  }, []);
  const { listo, grupos, activo, elegir } = useGrupos();
  const deshacer = useDeshacer();
  const hoy = hoyIso();
  const esta = lunesDe(hoy);
  const [lunes, setLunes] = useState(esta);
  const [elegida, setElegida] = useState<string | null>(null);
  const [diaMovil, setDiaMovil] = useState<string | null>(null);
  const planes = useLiveQuery(() => db.planesSemanales.toArray(), []);
  const cal = useCalendario(Number(lunes.slice(0, 4)), activo ? { grupoId: activo.id, grupo: activo.nombre } : null);
  const calHoy = useCalendario(Number(hoy.slice(0, 4)), activo ? { grupoId: activo.id, grupo: activo.nombre } : null);
  if (!listo || !planes || !cal || !calHoy) return null;

  const dias = fechasDel('semana', lunes);
  const delGrupo = planes.filter((p) => perteneceAlGrupo(p, activo));
  const clases: Clase[] = dias.flatMap((fecha) => {
    const x: Clase[] = delGrupo.flatMap((plan) => plan.dias.filter((d) => d.fecha === fecha).flatMap((d) => d.bloques.map((b) => ({ b, plan, fecha }))));
    // Los días que nadie armó todavía muestran los horarios fijos de cada grupo.
    if (!motivoSinClase(fecha, cal)?.seguro)
      for (const g of activo ? [activo] : grupos)
        if (g.horario?.length && !delGrupo.some((p) => perteneceAlGrupo(p, g) && p.dias.some((d) => d.fecha === fecha))) {
          const plan: PlanSemanal = { ...planSemanalVacio(perfilDe(g), 'semana'), grupoId: g.id };
          x.push(...fijosDe(g.horario, fecha).map((f) => ({ b: bloqueFijo(f, `${f.id}|${fecha}`), plan, fecha, sinGuardar: true })));
        }
    return ordenarBloques(x.map((c) => c.b)).map((b) => x.find((c) => c.b === b)!);
  });
  const planDeLaSemana = delGrupo.filter((p) => p.dias.some((d) => dias.includes(d.fecha))).sort((a, b) => Number(b.alcance === 'semana') - Number(a.alcance === 'semana') || b.modificada - a.modificada)[0];
  const anterior = delGrupo.filter((p) => p.alcance === 'semana' && p.fecha < lunes && p.dias.some((d) => d.bloques.length)).sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
  const sel = clases.find((c) => c.b.id === elegida) ?? claseInicial(clases);
  const dia = diaMovil && dias.includes(diaMovil) ? diaMovil : sel?.fecha ?? (dias.includes(hoy) ? hoy : dias[0]);
  const sinClaseHoy = motivoSinClase(hoy, calHoy);
  const destino = sinClaseHoy?.seguro ? diaSiguiente(hoy) : hoy;
  const armar = `/nuevo-plan-semanal?alcance=semana&fecha=${lunes}`;
  const mover = (n: number) => {
    setLunes(sumarDias(lunes, n * 7));
    setElegida(null);
    setDiaMovil(null);
  };
  const repetir = async () => {
    const id = await copiarPlanSemanal(anterior, { grupo: activo, conservar: true, fecha: lunes });
    deshacer(`Se repitió la «${tituloPlan(anterior)}».`, async () => void (await borrarItem(db.planesSemanales, id)));
  };
  const tarjeta = (c: Clase) => {
    const si = c.b.id === sel?.b.id;
    const enCurso = c.fecha === hoy && c.b.inicio <= hora && hora < c.b.fin;
    const elegir = () => {
      setElegida(c.b.id);
      setDiaMovil(c.fecha);
    };
    const marcaAhora = enCurso && <span className="rounded-full bg-tinta px-2.5 py-0.5 text-[12px] font-bold text-white">Ahora</span>;
    if (esRutina(c.b))
      return (
        <li key={c.b.id}>
          <button type="button" aria-pressed={si} onClick={elegir} className={`flex min-h-9 w-full items-center gap-2 rounded-[10px] border-2 px-2.5 text-left text-[13px] font-semibold ${si ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-600 hover:border-slate-400'}`}>
            <span>{c.b.inicio} {nombreClase(c.b)}</span>
            {marcaAhora}
            <span aria-hidden className="h-[1.5px] min-w-2 flex-1 bg-slate-200" />
          </button>
          {si && <ClaseElegida clase={c} conGrupo={!activo} lugar="mt-2.5 mr-2 mb-3 flex md:hidden" />}
        </li>
      );
    return (
      <li key={c.b.id}>
        <button
          type="button"
          aria-pressed={si}
          onClick={elegir}
          className={`${enCurso ? '' : 'clase-suave'} flex min-h-[104px] w-full flex-col items-start gap-1 rounded-[14px] border-[3px] px-3 py-2.5 text-left transition-colors ${colorDeClase(c.b)} ${si ? 'border-slate-900' : 'border-transparent hover:border-slate-400'}`}
        >
          {marcaAhora}
          <span className="text-[13px] font-semibold">{c.b.inicio}{c.b.area.trim() && c.b.actividad.trim() && ` · ${c.b.area}`}</span>
          <span className="font-titulo line-clamp-3 w-full text-[17px] leading-tight font-bold break-words">{nombreClase(c.b)}</span>
          {sinCompletar(c.b) && <span className="mt-auto text-[13px] font-semibold underline underline-offset-3">Por completar</span>}
          {!c.b.actividad.trim() && !!c.b.contenidos?.length && <span className="line-clamp-2 text-[13px] leading-snug">{textosContenidos(c.b)[0]}</span>}
          {!activo && c.plan.grupo && <span className="mt-auto text-[12px] font-semibold">{c.plan.grupo}</span>}
        </button>
        {si && <ClaseElegida clase={c} conGrupo={!activo} lugar="mt-2.5 mr-2 mb-3 flex md:hidden" />}
      </li>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start gap-7">
        <section aria-labelledby="titulo-semana" className="flex min-w-0 flex-[999_1_40rem] flex-col gap-4">
          <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
            <div className="mr-auto min-w-0">
              <h1 id="titulo-semana" className="m-0 text-[32px] leading-[1.1] font-bold tracking-tight text-slate-900 sm:text-[40px]">
                {lunes === esta ? 'Tu semana, de un vistazo' : tituloPlan({ alcance: 'semana', fecha: lunes }).replace(/ de \d{4}$/, '')}
              </h1>
              {clases.length > 0 && <p className="m-0 mt-1.5 text-[15px] font-semibold text-slate-600">Tocá una clase para {clases.some((c) => sinCompletar(c.b)) ? 'elegir qué vas a trabajar' : 'prepararla'}. <Link to="/horarios-fijos" className={`${SUBRAYADO} whitespace-nowrap`}>Horarios fijos</Link></p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => mover(-1)} aria-label="Semana anterior" className={`${SECUNDARIO} !px-3.5`}><Icono nombre="atras" /></button>
              {lunes !== esta && <button type="button" onClick={() => { setLunes(esta); setElegida(null); setDiaMovil(null); }} className={SECUNDARIO}>Esta semana</button>}
              <button type="button" onClick={() => mover(1)} aria-label="Semana siguiente" className={`${SECUNDARIO} !px-3.5`}><Icono nombre="flecha" /></button>
              {planDeLaSemana && <Link to={`/plan-semanal/${planDeLaSemana.id}`} className={SECUNDARIO}>Cambiar el horario</Link>}
              {!planDeLaSemana && clases.length > 0 && anterior && <button type="button" onClick={repetir} className={SECUNDARIO}>Repetir la última semana</button>}
            </div>
          </div>

          {!activo && grupos.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[15px] font-semibold text-slate-700">Estás viendo todos los grupos. Elegí uno para pasar la lista:</span>
              {grupos.map((g) => <Boton key={g.id} variante="secundario" onClick={() => elegir(g.id)}>{g.nombre}</Boton>)}
            </div>
          )}

          {clases.length ? (
            <>
              {/* Celular: un día por vez */}
              <div role="group" aria-label="Día" className="grid grid-cols-5 gap-1.5 md:hidden">
                {dias.map((f) => (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={f === dia}
                    onClick={() => {
                      setDiaMovil(f);
                      setElegida(clases.find((c) => c.fecha === f && !esRutina(c.b))?.b.id ?? null);
                    }}
                    className={`font-titulo min-h-12 rounded-[12px] border-2 border-slate-900 text-[14px] leading-tight font-bold ${f === dia ? 'bg-sol text-tinta' : 'bg-white text-slate-900'}`}
                  >
                    {diaCorto(f)}
                    {f === hoy && <span className="block font-sans text-[11px] font-semibold">hoy</span>}
                  </button>
                ))}
              </div>
              <div className="grid gap-2.5 md:grid-cols-5">
                {dias.map((f) => {
                  const motivo = motivoSinClase(f, cal), suyas = clases.filter((c) => c.fecha === f);
                  return (
                    <section key={f} aria-label={nombreDia(f)} className={`${f === dia ? 'flex' : 'hidden'} min-w-0 flex-col gap-2.5 md:flex`}>
                      <h2 className={`m-0 hidden rounded-[10px] px-3 py-2 text-[16px] font-bold md:block ${f === hoy ? 'bg-slate-950 text-slate-50' : 'text-slate-900'}`}>{diaCorto(f)}{f === hoy && ' · hoy'}</h2>
                      {motivo && <p className="m-0 rounded-[12px] border-2 border-dashed border-slate-400 px-3 py-2 text-[13px] font-semibold text-slate-700">{motivo.texto}</p>}
                      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">{suyas.map(tarjeta)}</ul>
                      {!suyas.length && !motivo && <p className="m-0 px-3 py-2 text-[14px] text-slate-600">Sin clases cargadas</p>}
                    </section>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-start gap-4 rounded-[14px] border-2 border-slate-900 bg-white p-6 shadow-[7px_7px_0_var(--color-sol)]">
              <div>
                <h2 className="m-0 text-[24px] font-bold text-slate-900">{lunes === esta ? 'Todavía no armaste esta semana' : 'Esta semana está vacía'}</h2>
                <p className="m-0 mt-1.5 max-w-xl text-[16px] text-slate-700">Cargá tus clases de lunes a viernes. Después, desde cada una, preparás la hoja, pasás la lista y anotás cómo salió. Lo que se repite siempre, como el recreo o inglés, cargalo una sola vez en «Horarios fijos».</p>
                {dias.every((f) => motivoSinClase(f, cal)) && <p className="m-0 mt-2 text-[15px] font-semibold text-slate-900">{motivoSinClase(dias[0], cal)!.texto}</p>}
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link to={planDeLaSemana ? `/plan-semanal/${planDeLaSemana.id}` : armar} className={PRIMARIO}>Armar mi semana</Link>
                <Link to="/horarios-fijos" className={SECUNDARIO}>Horarios fijos</Link>
                {anterior && !planDeLaSemana && <button type="button" onClick={repetir} className={SECUNDARIO}>Repetir la última semana</button>}
              </div>
            </div>
          )}
        </section>
        {sel && <ClaseElegida clase={sel} conGrupo={!activo} lugar="hidden md:flex" />}
      </div>
      <div className="flex flex-col gap-4">
        <AntesDeIrte grupo={activo} grupoKey={claveGrupo(activo)} sinClase={sinClaseHoy} destino={destino} />
        <PreguntaCuaderno grupo={activo ?? (grupos.length === 1 ? grupos[0] : null)} />
        {!grupos.length && (
          <section className={`${CAJA} flex flex-wrap items-center gap-4 px-[18px] py-3.5`}>
            <p className="m-0 min-w-0 flex-[1_1_16rem] text-[15px] text-slate-700"><b className="text-slate-900">Cargá tu grupo.</b> Con la lista de alumnos podés pasar la lista, evaluar y escribir juicios.</p>
            <Link to="/bienvenida" className={PRIMARIO}>Cargar mi grupo</Link>
          </section>
        )}
        <Avisos />
      </div>
      <hr className="m-0 w-full border-0 border-t-[1.5px] border-slate-200" />
      <ParaSeguir grupo={activo} />
    </div>
  );
}
