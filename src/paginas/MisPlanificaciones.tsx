import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, TIPOS, type PlanAnual, type PlanSemanal, type Planificacion } from '../datos/db';
import { borrarVacios } from '../datos/vacios';
import { borrarItem } from '../datos/borrar';
import { buscarContenido, buscarUC } from '../datos/consultas';
import { perteneceAlGrupo, useGrupos } from '../datos/grupos';
import { claveGrupo, marcarContenidos } from '../datos/seguimiento';
import { DialogoReutilizar } from '../componentes/Reutilizar';
import { normalizar, UC_BASE } from '../datos/programas';
import { fechasDel, hoyIso, lunesDe, sumarDias, tituloPlan } from '../datos/planSemanal';
import { Boton, Pildora } from '../componentes/ui';
import { MenuMas } from '../componentes/MenuMas';
import { useDeshacer } from '../componentes/Deshacer';
import { CLASE_SELECT } from '../aula/comun';
import { useConfirmar } from '../componentes/Confirmar';
import { Icono } from '../componentes/Iconos';
import { haceCuanto, useEstadoCopia } from '../datos/copias';
import { TarjetaSemanal } from './PlanSemanal';

const cuando = (ms: number) =>
  new Date(ms).toLocaleDateString('es-UY', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

function Tarjeta({ p }: { p: Planificacion }) {
  const navegar = useNavigate();
  const confirmar = useConfirmar();
  const deshacer = useDeshacer();
  const { grupos, activo } = useGrupos();
  const [reutilizando, setReutilizando] = useState(false);
  const [aviso, setAviso] = useState('');
  const grupoDe = grupos.find((g) => perteneceAlGrupo(p, g)) ?? activo ?? null;
  const borrar = async () => {
    const ok = await confirmar({
      titulo: `¿Eliminar «${p.titulo || 'Sin título'}»?`,
      mensaje: 'Se borra de este equipo.',
      aceptar: 'Eliminar',
      peligro: true,
    });
    if (ok) deshacer(`Se eliminó «${p.titulo || 'Sin título'}».`, await borrarItem(db.planificaciones, p.id));
  };
  /** Pasa los contenidos de esta planificación al avance del programa del grupo. */
  const darPorTrabajados = async () => {
    const porUC = new Map<string, string[]>();
    for (const id of p.contenidos) {
      const uc = buscarContenido(id)?.uc.id;
      if (uc) porUC.set(uc, [...(porUC.get(uc) ?? []), id]);
    }
    const n = [...porUC.values()].reduce((t, l) => t + l.length, 0);
    if (!n) {
      setAviso('Esta planificación todavía no tiene contenidos elegidos.');
      return;
    }
    const ok = await confirmar({
      titulo: `¿Marcar ${n} ${n === 1 ? 'contenido' : 'contenidos'} como trabajados?`,
      mensaje: `Se agregan al avance del programa${grupoDe ? ` de ${grupoDe.nombre}` : ''}. Los podés cambiar cuando quieras en «Avance del programa».`,
      aceptar: 'Marcar como trabajados',
    });
    if (!ok) return;
    for (const [uc, ids] of porUC) await marcarContenidos(claveGrupo(grupoDe), uc, ids, 'dado');
    setAviso(`Listo: ${n} ${n === 1 ? 'contenido marcado' : 'contenidos marcados'} en el avance del programa.`);
  };
  return (
    <article className="flex flex-col rounded-[24px] bg-white p-5 shadow-suave">
      <p className="m-0 flex items-center gap-2 text-[11px] font-extrabold tracking-[0.08em] text-blue-600 uppercase">
        <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-blue-100 text-blue-700">
          <Icono nombre={TIPOS[p.tipo].icono} tamano={18} />
        </span>
        {TIPOS[p.tipo].nombre} · {p.grados.map((g) => `${g}.º`).join(' y ')}
        {p.grupo.trim() && ` · ${p.grupo}`}
      </p>
      <Link to={`/planificacion/${p.id}`} className="mt-2 text-lg font-extrabold text-slate-900 hover:text-blue-700">
        {p.titulo || 'Sin título'}
      </Link>
      <p className="mt-1 text-sm text-slate-600">{p.ucIds.map((id) => buscarUC(id)?.nombre).join(', ') || 'Sin unidades curriculares'}</p>
      <p className="mt-1 text-xs text-slate-500">
        {p.criterios.length} criterios · {p.contenidos.length} contenidos · {p.clases.length} clases
      </p>
      <p className="mt-auto pt-3 text-xs text-slate-400">Modificada: {cuando(p.modificada)}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Boton onClick={() => navegar(`/planificacion/${p.id}`)}>Abrir</Boton>
        <MenuMas
          de={p.titulo || 'esta planificación'}
          opciones={[
            { texto: 'Reutilizar', ayuda: 'Hacer una copia o pasarla a otro grupo', icono: 'copiar', onClick: () => setReutilizando(true) },
            { texto: 'Dar por trabajados', ayuda: 'Marcar sus contenidos en el avance del programa', icono: 'check', onClick: darPorTrabajados },
            { texto: 'Eliminar', peligro: true, onClick: borrar },
          ]}
        />
      </div>
      {aviso && <p className="mt-2 text-sm font-semibold text-menta-700" role="status">{aviso}</p>}
      {reutilizando && <DialogoReutilizar tipo="planificacion" item={p} onCerrar={() => setReutilizando(false)} />}
    </article>
  );
}

function TarjetaAnual({ p }: { p: PlanAnual }) {
  const navegar = useNavigate();
  const confirmar = useConfirmar();
  const deshacer = useDeshacer();
  const [reutilizando, setReutilizando] = useState(false);
  const ubicados = Object.values(p.distribucion).filter((m) => m.length).length;
  return (
    <article className="flex flex-col rounded-[24px] bg-gradient-to-br from-blue-100 to-coral-50 p-5">
      <p className="m-0 flex items-center gap-2 text-[11px] font-extrabold tracking-[0.08em] text-coral-700 uppercase">
        <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-white text-coral-700">
          <Icono nombre="calendario" tamano={18} />
        </span>
        Plan anual · {p.grados.map((g) => `${g}.º`).join(' y ')}
      </p>
      <Link to={`/plan-anual/${p.id}`} className="mt-1 text-[21px] font-extrabold text-slate-900 hover:text-blue-700">
        {p.anio}
        {p.grupo && ` · ${p.grupo}`}
      </Link>
      <p className="text-sm text-slate-600">{p.ucIds.length} unidades curriculares · {ubicados} contenidos ubicados</p>
      <p className="mt-auto pt-3 text-xs text-slate-400">Modificado: {cuando(p.modificada)}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Boton onClick={() => navegar(`/plan-anual/${p.id}`)}>Abrir</Boton>
        <MenuMas
          de={`el plan anual ${p.anio}`}
          opciones={[
            { texto: 'Reutilizar', ayuda: 'Copiarlo para otro año o pasarlo a otro grupo', icono: 'copiar', onClick: () => setReutilizando(true) },
            {
              texto: 'Eliminar',
              peligro: true,
              onClick: async () => {
                const nombre = `el plan anual ${p.anio}${p.grupo ? ` de ${p.grupo}` : ''}`;
                const ok = await confirmar({ titulo: `¿Eliminar ${nombre}?`, mensaje: 'Se borra de este equipo. Tus unidades, proyectos y secuencias no se borran.', aceptar: 'Eliminar', peligro: true });
                if (ok) deshacer(`Se eliminó ${nombre}.`, await borrarItem(db.planesAnuales, p.id));
              },
            },
          ]}
        />
      </div>
      {reutilizando && <DialogoReutilizar tipo="anual" item={p} onCerrar={() => setReutilizando(false)} />}
    </article>
  );
}

/* ---------- Buscar y filtrar ---------- */

const TIPOS_FILTRO = [
  { id: 'todo', nombre: 'Todo' },
  { id: 'unidad', nombre: 'Unidades' },
  { id: 'proyecto', nombre: 'Proyectos' },
  { id: 'secuencia', nombre: 'Secuencias' },
  { id: 'anual', nombre: 'Planes anuales' },
  { id: 'semanal', nombre: 'Planes del día y la semana' },
] as const;
type TipoFiltro = (typeof TIPOS_FILTRO)[number]['id'];

const enFecha = (ms: number) => new Date(ms).toLocaleDateString('sv-SE');
/** Días que abarca cada plan. Sin fechas cargadas, cuenta el día en que se creó. */
const rangoDidactica = (p: Planificacion): [string, string] => {
  const clases = p.clases.map((c) => c.fecha).filter(Boolean).sort();
  const desde = p.desde || clases[0] || p.hasta || enFecha(p.creada);
  const hasta = p.hasta || clases[clases.length - 1] || desde;
  return [desde, hasta < desde ? desde : hasta];
};
const rangoAnual = (p: PlanAnual): [string, string] => [`${p.anio}-01-01`, `${p.anio}-12-31`];
const rangoSemanal = (p: PlanSemanal): [string, string] => [p.dias[0]?.fecha ?? p.fecha, p.dias[p.dias.length - 1]?.fecha ?? p.fecha];
const nombresUC = (ids: string[]) => ids.map((id) => buscarUC(id)?.nombre ?? '');

/** Rango elegido en el filtro de fecha: '', 'semana', 'mes' o un año. */
function rangoFiltro(f: string): [string, string] | null {
  const hoy = hoyIso();
  if (f === 'semana') return [lunesDe(hoy), sumarDias(lunesDe(hoy), 6)];
  if (f === 'mes') return [`${hoy.slice(0, 7)}-01`, `${hoy.slice(0, 7)}-31`];
  return f ? [`${f}-01-01`, `${f}-12-31`] : null;
}

function Respaldo() {
  const { ultima, dias, vencida } = useEstadoCopia();
  return (
    <section id="copia" className={`scroll-mt-24 rounded-[24px] p-5 shadow-suave ${vencida ? 'bg-amarillo-50' : 'bg-white'}`}>
      <h2 className="font-semibold text-slate-900">Copia de seguridad</h2>
      <p className="mt-1 text-sm text-slate-600">
        Tus planificaciones se guardan solo en este navegador y en este equipo. Hacé una copia de vez en cuando —podés protegerla con contraseña o dejar que se guarde sola en
        una carpeta— y así las recuperás o las pasás a otro equipo.
        {ultima && dias !== null && <> Última copia: {haceCuanto(dias)}.</>}
      </p>
      <div className="mt-3">
        <Link to="/respaldo" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-blue-600 px-5 text-sm font-extrabold text-white shadow-[0_8px_20px_rgb(91_75_245/0.28)] hover:bg-blue-700">
          <Icono nombre="descargar" tamano={18} grosor={2.4} />
          Respaldo y seguridad
        </Link>
      </div>
    </section>
  );
}

export function MisPlanificaciones() {
  const { activo, elegir } = useGrupos();
  const datos = useLiveQuery(async () => ({
    didacticas: await db.planificaciones.orderBy('modificada').reverse().toArray(),
    anuales: await db.planesAnuales.orderBy('modificada').reverse().toArray(),
    semanales: await db.planesSemanales.orderBy('fecha').reverse().toArray(),
  }), []);
  const [texto, setTexto] = useState('');
  const [tipo, setTipo] = useState<TipoFiltro>('todo');
  const [area, setArea] = useState('');
  const [fecha, setFecha] = useState('');
  const { hash } = useLocation();
  // Lo que quedó vacío de tocar «Nueva planificación» sin escribir nada.
  useEffect(() => {
    void borrarVacios();
  }, []);
  // El enlace "Descargar copia" lleva a la sección de copia de seguridad.
  useEffect(() => {
    if (hash === '#copia' && datos) document.getElementById('copia')?.scrollIntoView({ behavior: 'smooth' });
  }, [hash, datos]);
  if (!datos) return <p className="text-slate-500">Cargando…</p>;

  const delGrupo = <T extends { grupoId?: string; grupo: string }>(l: T[]) => l.filter((p) => perteneceAlGrupo(p, activo));
  const didacticas = delGrupo(datos.didacticas), anuales = delGrupo(datos.anuales), semanales = delGrupo(datos.semanales);
  const palabras = normalizar(texto).split(/\s+/).filter(Boolean);
  const rango = rangoFiltro(fecha);
  const pasa = (t: TipoFiltro, areas: string[], [desde, hasta]: [string, string], ...textos: string[]) => {
    if (tipo !== 'todo' && tipo !== t) return false;
    if (area && !areas.some((a) => a.includes(area))) return false;
    if (rango && (hasta < rango[0] || desde > rango[1])) return false;
    const donde = normalizar([...textos, ...areas].join(' '));
    return palabras.every((w) => donde.includes(w));
  };
  const verDidacticas = didacticas.filter((p) => pasa(p.tipo, nombresUC(p.ucIds), rangoDidactica(p), p.titulo, p.grupo, TIPOS[p.tipo].nombre, ...p.clases.map((c) => c.titulo)));
  const verAnuales = anuales.filter((p) => pasa('anual', nombresUC(p.ucIds), rangoAnual(p), 'plan anual', String(p.anio), p.grupo));
  const verSemanales = semanales.filter((p) => {
    const bloques = p.dias.flatMap((d) => d.bloques);
    return pasa('semanal', bloques.map((b) => b.area), rangoSemanal(p), tituloPlan(p), p.alcance === 'dia' ? 'plan diario' : 'plan semanal', p.grupo, ...bloques.map((b) => `${b.actividad} ${b.origen?.titulo ?? ''}`));
  });
  const filtrando = !!palabras.length || tipo !== 'todo' || !!area || !!fecha;
  const hayAlgo = didacticas.length + anuales.length + semanales.length > 0;
  const encontradas = verDidacticas.length + verAnuales.length + verSemanales.length;
  const limpiar = () => { setTexto(''); setTipo('todo'); setArea(''); setFecha(''); };
  const anios = [...new Set([...didacticas.flatMap((p) => rangoDidactica(p)), ...anuales.flatMap((p) => rangoAnual(p)), ...semanales.map((p) => fechasDel(p.alcance, p.fecha)[0])].map((f) => f.slice(0, 4)))].sort().reverse();
  /** Sin filtros se ven las tres secciones; al filtrar, solo las que tienen resultados. */
  const ver = (n: number) => !filtrando || n > 0;
  const GRILLA = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-[30px] font-extrabold tracking-tight text-slate-900">Mis planificaciones</h1>
        {activo && (
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3.5 py-1.5 text-sm font-extrabold text-blue-800">
            Grupo: {activo.nombre}
            <button type="button" onClick={() => elegir(null)} className="rounded-full px-1.5 text-blue-700 underline hover:text-blue-900">ver todos</button>
          </span>
        )}
        <Link to="/nueva" className="inline-flex min-h-11 items-center rounded-full bg-blue-600 px-5 text-sm font-extrabold text-white shadow-[0_8px_20px_rgb(91_75_245/0.28)] hover:bg-blue-700">
          + Nueva planificación
        </Link>
      </div>

      {hayAlgo && (
        <section aria-label="Buscar y filtrar" className="space-y-3 rounded-[24px] bg-white p-4 shadow-suave sm:p-5">
          <div className="flex flex-wrap gap-3">
            <input
              type="search"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Buscar por título, área, grupo o clase…"
              aria-label="Buscar en mis planificaciones"
              className={`min-w-0 flex-[2] basis-60 ${CLASE_SELECT}`}
            />
            <select value={area} onChange={(e) => setArea(e.target.value)} aria-label="Área" className={`min-w-0 flex-1 basis-36 ${CLASE_SELECT}`}>
              <option value="">Todas las áreas</option>
              {[...new Set(UC_BASE.map((u) => u.nombre))].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            <select value={fecha} onChange={(e) => setFecha(e.target.value)} aria-label="Fecha" className={`min-w-0 flex-1 basis-36 ${CLASE_SELECT}`}>
              <option value="">Cualquier fecha</option>
              <option value="semana">Esta semana</option>
              <option value="mes">Este mes</option>
              {anios.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Tipo">
            {TIPOS_FILTRO.map((t) => <Pildora key={t.id} activa={tipo === t.id} onClick={() => setTipo(t.id)}>{t.nombre}</Pildora>)}
          </div>
          {filtrando && (
            <p className="m-0 flex flex-wrap items-center gap-3 text-sm text-slate-600" role="status">
              {encontradas === 0 ? 'No encontramos nada con esos filtros.' : `${encontradas} ${encontradas === 1 ? 'resultado' : 'resultados'}.`}
              <Boton variante="texto" onClick={limpiar}>Quitar los filtros</Boton>
            </p>
          )}
        </section>
      )}

      {ver(verDidacticas.length) && (
        <section className="space-y-3">
          <h2 className="text-[21px] font-extrabold text-slate-900">Unidades, proyectos y secuencias</h2>
          {didacticas.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="text-[19px] font-extrabold text-slate-900">Todavía no tenés planificaciones{activo ? ` para ${activo.nombre}` : ''}</p>
              <p className="mt-1 text-slate-600">Creá la primera: el asistente te guía paso a paso desde los criterios de logro del programa.</p>
              <Link to="/nueva" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-blue-600 px-5 text-sm font-extrabold text-white hover:bg-blue-700">Empezar</Link>
            </div>
          ) : (
            <div className={GRILLA}>{verDidacticas.map((p) => <Tarjeta key={p.id} p={p} />)}</div>
          )}
        </section>
      )}

      {ver(verAnuales.length) && (
        <section className="space-y-3 border-t border-slate-200 pt-5">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="mr-auto text-[21px] font-extrabold text-slate-900">Planes anuales</h2>
            <Link to="/nuevo-plan-anual" className="text-[15px] font-extrabold text-blue-700 hover:text-blue-900">+ Nuevo plan anual</Link>
          </div>
          {anuales.length === 0 ? (
            <p className="text-sm text-slate-600">Todavía no tenés un plan anual{activo ? ` para ${activo.nombre}` : ''}. Te ayuda a repartir los contenidos en el año y a ver qué te falta planificar.</p>
          ) : (
            <div className={GRILLA}>{verAnuales.map((p) => <TarjetaAnual key={p.id} p={p} />)}</div>
          )}
        </section>
      )}

      {ver(verSemanales.length) && (
        <section className="space-y-3 border-t border-slate-200 pt-5">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="mr-auto text-[21px] font-extrabold text-slate-900">Planes del día y de la semana</h2>
            {!filtrando && semanales.length > 3 && <Link to="/plan-semanal" className="text-[15px] font-extrabold text-blue-700 hover:text-blue-900">Ver los {semanales.length} →</Link>}
            <Link to="/nuevo-plan-semanal?alcance=semana" className="text-[15px] font-extrabold text-blue-700 hover:text-blue-900">+ Nuevo plan semanal</Link>
          </div>
          {semanales.length === 0 ? (
            <p className="text-sm text-slate-600">Todavía no armaste ningún plan del día o de la semana{activo ? ` para ${activo.nombre}` : ''}.</p>
          ) : (
            <div className={GRILLA}>{(filtrando ? verSemanales : verSemanales.slice(0, 3)).map((p) => <TarjetaSemanal key={p.id} p={p} />)}</div>
          )}
        </section>
      )}
      <Respaldo />
    </div>
  );
}
