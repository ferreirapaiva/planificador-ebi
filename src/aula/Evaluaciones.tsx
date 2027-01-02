import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, nivelesActuales, NIVELES_POR_DEFECTO, type RegistroEvaluacion } from '../datos/db';
import { guardarRegistro, instrumentosDe, logrosDeCriterio, registroDesdeInstrumento, registroNuevo, useRegistros, fechaCorta } from '../datos/aula';
import { perteneceAlGrupo, useGrupos } from '../datos/grupos';
import { hoyIso } from '../datos/planSemanal';
import { Aviso, AreaTexto, Boton, Campo, Pildora } from '../componentes/ui';
import { Guardado } from '../componentes/Guardado';
import { useDocumento } from '../componentes/useDocumento';
import { useConfirmar } from '../componentes/Confirmar';
import { useDeshacer } from '../componentes/Deshacer';
import { borrarItem } from '../datos/borrar';
import { BancoIndicadores } from '../componentes/BancoIndicadores';
import { sonInicial } from '../datos/grados';
import { descriptoresDe, NIVELES_INDICADORES, tramoDe } from '../datos/indicadores';
import { EvaluarAlumno } from './EvaluarAlumno';
import { ImprimirEvaluacion } from './HojasEvaluacion';
import { CLASE_FECHA, CLASE_SELECT, type ContextoClase } from './comun';

/** Celeste: el nivel más alto. Verde: logrado. Amarillo: en camino. Durazno: el más bajo. */
const colorCelda = (r: RegistroEvaluacion, nivel: number | undefined) =>
  nivel === undefined ? 'bg-white text-slate-500' : nivel < r.logro ? (nivel === 0 ? 'bg-durazno text-tinta' : 'bg-sol text-tinta') : nivel > r.logro ? 'bg-cielo text-tinta' : 'bg-pasto text-tinta';

type Vista = 'alumno' | 'grupo';

function Editor({ registro, grupo, alumnos, alumnoId, vista, onVer, onCerrar }: {
  registro: RegistroEvaluacion;
  grupo: ContextoClase['grupo'];
  alumnos: ContextoClase['alumnos'];
  /** Quien se está mirando: se abre su hoja y, en la tabla del grupo, su fila queda señalada. */
  alumnoId: string | null;
  vista: Vista;
  onVer: (vista: Vista, alumno?: string) => void;
  onCerrar: () => void;
}) {
  const { doc, estado, cambiar } = useDocumento(db.evaluaciones, registro.id, { inicial: registro });
  const r = { ...(doc ?? registro), niveles: nivelesActuales((doc ?? registro).niveles) };
  const deshacer = useDeshacer();
  const [nivelTodos, setNivelTodos] = useState(r.logro);
  const [dondeTodos, setDondeTodos] = useState('todos');
  const navegar = useNavigate();
  const suFila = useRef<HTMLTableRowElement>(null);
  const alumno = alumnos.find((a) => a.id === alumnoId) ?? alumnos[0];
  useEffect(() => {
    suFila.current?.scrollIntoView({ block: 'center' });
  }, [vista]);
  const poner = (alumnoId: string, i: number, v: number | null) =>
    cambiar((d) => {
      const fila = { ...(d.resultados[alumnoId] ?? {}) };
      if (v === null) delete fila[i];
      else fila[i] = v;
      const resultados = { ...d.resultados, [alumnoId]: fila };
      if (!Object.keys(fila).length) delete resultados[alumnoId];
      return { resultados };
    });

  const columnas = dondeTodos === 'todos' || !r.criterios[Number(dondeTodos)] ? r.criterios.map((_, i) => i) : [Number(dondeTodos)];
  const sinMarcar = (l: number[]) => alumnos.reduce((n, a) => n + l.filter((i) => r.resultados[a.id]?.[i] === undefined).length, 0);
  const faltan = sinMarcar(columnas);
  /** Pone el mismo nivel en todo lo que está sin marcar: después se cambian solo las excepciones. */
  const ponerATodos = () => {
    const resultados = { ...r.resultados };
    for (const a of alumnos) resultados[a.id] = { ...Object.fromEntries(columnas.map((i) => [i, nivelTodos])), ...resultados[a.id] };
    cambiar({ resultados });
    deshacer(`Se puso «${r.niveles[nivelTodos]}» en ${faltan} ${faltan === 1 ? 'lugar' : 'lugares'}.`, async () => {
      // Solo se sacan las marcas que se pusieron de una vez; lo que se cambió después queda.
      const ahora = await db.evaluaciones.get(r.id);
      if (!ahora) return;
      const vuelta = Object.entries(ahora.resultados).map(([id, fila]) => [id, Object.fromEntries(Object.entries(fila).filter(([i, v]) => v !== nivelTodos || !columnas.includes(Number(i)) || r.resultados[id]?.[Number(i)] !== undefined))] as const);
      await guardarRegistro({ ...ahora, resultados: Object.fromEntries(vuelta.filter(([, fila]) => Object.keys(fila).length)) });
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[14rem] flex-1">
          <Campo etiqueta="Título" valor={r.titulo} onCambio={(v) => cambiar({ titulo: v })} />
        </div>
        <label className="block">
          <span className="text-sm font-bold text-slate-700">Fecha</span>
          <input type="date" value={r.fecha} onChange={(e) => cambiar({ fecha: e.target.value })} className={`mt-1 block ${CLASE_FECHA}`} />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-slate-700">Se considera logrado desde</span>
          <select value={r.logro} onChange={(e) => cambiar({ logro: Number(e.target.value) })} className={`mt-1 block ${CLASE_SELECT}`}>
            {r.niveles.map((n, i) => (
              <option key={n + i} value={i}>{n}</option>
            ))}
          </select>
        </label>
        <Boton variante="secundario" onClick={onCerrar}>← Volver a los registros</Boton>
        <Guardado estado={estado} />
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Cómo querés marcar">
        <Pildora activa={vista === 'alumno'} onClick={() => onVer('alumno', alumno.id)}>Por alumno</Pildora>
        <Pildora activa={vista === 'grupo'} onClick={() => onVer('grupo', alumno.id)}>Todo el grupo</Pildora>
      </div>

      {vista === 'alumno' && (
        <EvaluarAlumno registro={r} alumnos={alumnos} alumno={alumno} color={(k) => colorCelda(r, k)} onAlumno={(id) => onVer('alumno', id)} onPoner={(i, k) => poner(alumno.id, i, k)} />
      )}

      {vista === 'grupo' && <>
      <section aria-label="Marcar a todos de una vez" className="flex flex-wrap items-end gap-3 rounded-[14px] border-2 border-slate-900 bg-slate-50 p-4">
        <label className="block min-w-0">
          <span className="text-sm font-bold text-slate-700">Poner a todos</span>
          <select value={nivelTodos} onChange={(e) => setNivelTodos(Number(e.target.value))} className={`mt-1 block ${CLASE_SELECT}`}>
            {r.niveles.map((n, i) => <option key={n + i} value={i}>{n}</option>)}
          </select>
        </label>
        <label className="block min-w-0 max-w-full">
          <span className="text-sm font-bold text-slate-700">En</span>
          <select value={dondeTodos} onChange={(e) => setDondeTodos(e.target.value)} className={`mt-1 block max-w-full sm:max-w-72 ${CLASE_SELECT}`}>
            <option value="todos">Todos los criterios</option>
            {r.criterios.map((c, i) => <option key={i} value={i}>{c}</option>)}
          </select>
        </label>
        <Boton disabled={!faltan} onClick={ponerATodos}>{faltan ? `Poner «${r.niveles[nivelTodos]}»` : 'Ya está todo marcado'}</Boton>
        <p className="m-0 min-w-0 flex-1 basis-56 text-sm text-slate-700">
          Se completa solo lo que está sin marcar. Después cambiás las excepciones{faltan ? `: ${faltan === 1 ? 'queda 1 lugar' : `quedan ${faltan} lugares`} sin marcar` : ''}. Si alguien no vino, dejalo en «—».
        </p>
      </section>

      <div className="overflow-x-auto rounded-[14px] border-2 border-slate-900 bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b-2 border-slate-200 text-slate-700">
              <th className="sticky left-0 z-10 min-w-40 bg-white p-3">Alumno</th>
              {r.criterios.map((c, i) => (
                <th key={i} className="min-w-36 p-3 align-bottom font-bold">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {alumnos.map((a) => (
              <tr key={a.id} ref={a.id === alumnoId ? suFila : undefined} className="border-b border-slate-200">
                <th scope="row" className={`sticky left-0 z-10 p-2.5 text-left font-semibold ${a.id === alumnoId ? 'bg-sol text-tinta' : 'bg-white text-slate-900'}`}>{a.nombre}</th>
                {r.criterios.map((c, i) => {
                  const v = r.resultados[a.id]?.[i];
                  return (
                    <td key={i} className="p-1.5">
                      <select
                        aria-label={`${a.nombre}: ${c}`}
                        value={v ?? ''}
                        onChange={(e) => poner(a.id, i, e.target.value === '' ? null : Number(e.target.value))}
                        className={`min-h-10 w-full rounded-[10px] border-2 border-slate-900 px-2 text-sm font-bold ${colorCelda(r, v)}`}
                      >
                        <option value="">—</option>
                        {r.niveles.map((n, k) => (
                          <option key={n + k} value={k}>{n}</option>
                        ))}
                      </select>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {r.descriptores?.some((d) => d.some(Boolean)) && (
        <details className="rounded-[14px] border-2 border-slate-900 bg-white p-4">
          <summary className="min-h-11 cursor-pointer content-center text-[16px] font-bold text-slate-900">Qué se observa en cada nivel</summary>
          <ul className="m-0 mt-3 grid list-none gap-4 p-0 md:grid-cols-2">
            {r.criterios.map((c, i) => (
              <li key={i} className="min-w-0">
                <p className="m-0 font-bold text-slate-900">{c}</p>
                <ul className="m-0 mt-1 list-none space-y-1 p-0 text-[14px] text-slate-700">
                  {r.niveles.map((n, k) => r.descriptores?.[i]?.[k] && <li key={n + k}><b>{n}:</b> {r.descriptores[i][k]}</li>)}
                </ul>
              </li>
            ))}
          </ul>
        </details>
      )}
      </>}

      <ImprimirEvaluacion registro={r} grupo={grupo} alumnos={alumnos} alumno={vista === 'alumno' ? alumno : undefined} />

      {vista === 'grupo' && <section className="flex flex-col gap-3 rounded-[16px] bg-white p-5 shadow-suave">
        <h2 className="m-0 text-[20px] font-bold text-slate-900">Quién logró cada criterio</h2>
        <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2">
          {r.criterios.map((c, i) => {
            const l = logrosDeCriterio(r, alumnos, i);
            const pct = l.evaluados ? Math.round((l.lograron.length / l.evaluados) * 100) : 0;
            return (
              <li key={i} className="rounded-[14px] border-2 border-slate-900 p-3.5">
                <p className="m-0 font-bold text-slate-900">{c}</p>
                {l.evaluados === 0 ? (
                  <p className="mt-1 text-sm text-slate-500">Todavía sin marcas.</p>
                ) : (
                  <>
                    <p className="mt-1 text-sm text-slate-700">Lo lograron {l.lograron.length} de {l.evaluados} ({pct} %)</p>
                    <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-slate-100" aria-hidden>
                      <div className="h-full rounded-full bg-blue-600" style={{ width: `${pct}%` }} />
                    </div>
                    {l.faltan.length > 0 && (
                      <p className="mt-2 text-sm text-slate-700">
                        <b>Falta reforzar:</b>{' '}
                        {l.faltan.map((a, k) => (
                          <span key={a.id}>
                            {k > 0 && '; '}
                            <button type="button" onClick={() => navegar(`/clase?ver=ptp&nuevo=${a.id}`)} title="Armar un proyecto de trabajo personalizado" className="rounded font-semibold text-blue-700 underline hover:text-blue-900">{a.nombre}</button>
                          </span>
                        ))}
                        <Link to={`/actividades?${new URLSearchParams({ c: c.slice(0, 80), q: c.slice(0, 400) })}`} className="mt-1 flex min-h-11 w-fit items-center font-semibold text-slate-900 underline underline-offset-3 hover:text-blue-700">Buscar una hoja para reforzar</Link>
                      </p>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </section>}
    </div>
  );
}

function Nuevo({ grupoKey, onCrear, onCancelar }: { grupoKey: string; onCrear: (r: RegistroEvaluacion) => void; onCancelar: () => void }) {
  const { activo } = useGrupos();
  const planificaciones = useLiveQuery(() => db.planificaciones.orderBy('modificada').reverse().toArray(), []) ?? [];
  const instrumentos = instrumentosDe(planificaciones.filter((p) => perteneceAlGrupo(p, activo)));
  const [titulo, setTitulo] = useState('');
  const [criterios, setCriterios] = useState('');
  const [niveles, setNiveles] = useState(NIVELES_POR_DEFECTO.join(', '));
  const lista = criterios.split('\n').map((t) => t.trim()).filter(Boolean);
  const nivs = niveles.split(',').map((t) => t.trim()).filter(Boolean);
  const valido = !!titulo.trim() && lista.length > 0 && nivs.length >= 2;

  return (
    <div className="space-y-5">
      <section className="space-y-3 rounded-[16px] bg-white p-5 shadow-suave">
        <h2 className="m-0 text-[19px] font-extrabold text-slate-900">Con el banco de indicadores</h2>
        <p className="m-0 text-sm text-slate-600">Indicadores de Matemática y Lengua con lo que se observa en cada nivel. Marcá los que vas a evaluar.{sonInicial(activo?.grados ?? []) && ' Son de primaria: en Inicial conviene usar los criterios de logro del programa, que salen de tus planificaciones.'}</p>
        <BancoIndicadores
          tramoInicial={tramoDe(activo?.grados ?? [])}
          accion="Crear el registro"
          onElegir={(l) =>
            onCrear(registroNuevo(grupoKey, { titulo: `Evaluación de ${[...new Set(l.map((i) => i.espacio))].join(' y ')}`, criterios: l.map((i) => i.nombre), niveles: [...NIVELES_INDICADORES], descriptores: l.map(descriptoresDe), fecha: hoyIso() }))
          }
        />
      </section>
      <section className="space-y-3 rounded-[16px] bg-white p-5 shadow-suave">
        <h2 className="m-0 text-[19px] font-extrabold text-slate-900">Desde una rúbrica de tus planificaciones</h2>
        {instrumentos.length === 0 ? (
          <p className="m-0 text-sm text-slate-600">Cuando armes una rúbrica o una lista de cotejo en el paso «¿Cómo sabré que lo lograron?» de una planificación, aparece acá para registrar los resultados.</p>
        ) : (
          <ul className="m-0 grid list-none gap-2 p-0 md:grid-cols-2">
            {instrumentos.map(({ planificacion, instrumento }) => (
              <li key={instrumento.id} className="flex flex-wrap items-center gap-2 rounded-[16px] border-[1.5px] border-slate-200 p-3">
                <span className="min-w-0 flex-1 basis-40">
                  <b className="block text-[15px] text-slate-900">{instrumento.titulo || 'Rúbrica'}</b>
                  <span className="text-xs text-slate-500">{planificacion.titulo || 'Planificación sin título'} · {instrumento.filas.length} criterios</span>
                </span>
                <Boton onClick={() => onCrear(registroDesdeInstrumento(grupoKey, planificacion, instrumento))}>Usar</Boton>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="space-y-3 rounded-[16px] bg-white p-5 shadow-suave">
        <h2 className="m-0 text-[19px] font-extrabold text-slate-900">O armarlo en blanco</h2>
        <Campo etiqueta="Título" valor={titulo} onCambio={setTitulo} placeholder="Ej.: Evaluación de matemática de octubre" />
        <AreaTexto etiqueta="Criterios" valor={criterios} onCambio={setCriterios} filas={5} placeholder={'Ej.: Resuelve sumas con llevada\nExplica cómo lo pensó'} ayuda="Lo que vas a mirar, uno por renglón. Pueden ser los temas de la hoja de evaluación." />
        <Campo etiqueta="Niveles" valor={niveles} onCambio={setNiveles} ayuda="Separados por coma, de menor a mayor logro." />
        <div className="flex flex-wrap gap-2">
          <Boton disabled={!valido} onClick={() => onCrear(registroNuevo(grupoKey, { titulo: titulo.trim(), criterios: lista, niveles: nivs, fecha: hoyIso() }))}>Crear registro</Boton>
          <Boton variante="secundario" onClick={onCancelar}>Cancelar</Boton>
        </div>
      </section>
    </div>
  );
}


export function Evaluaciones({ grupo, grupoKey, alumnos }: ContextoClase) {
  const registros = useRegistros(grupoKey);
  const confirmar = useConfirmar();
  const deshacer = useDeshacer();
  // En la dirección va el registro abierto: al recargar se sigue en el mismo lugar.
  const [params, setParams] = useSearchParams();
  const abierto = params.get('registro');
  const setAbierto = (registro: string | null, replace = false) => setParams({ ver: 'evaluaciones', ...(registro ? { registro } : {}) }, { replace });
  const actual = registros.find((r) => r.id === abierto);

  if (abierto === 'nuevo') {
    return (
      <Nuevo
        grupoKey={grupoKey}
        onCancelar={() => setAbierto(null)}
        onCrear={async (r) => {
          await guardarRegistro(r);
          setAbierto(r.id, true);
        }}
      />
    );
  }
  if (actual) {
    // Con una rúbrica (o si se llegó desde un alumno) se empieza por alumno; si no, por la tabla del grupo.
    const vista: Vista = params.get('vista') === 'grupo' ? 'grupo' : params.get('vista') === 'alumno' || params.get('alumno') || actual.descriptores ? 'alumno' : 'grupo';
    return (
      <Editor
        key={actual.id}
        registro={actual}
        grupo={grupo}
        alumnos={alumnos}
        alumnoId={params.get('alumno')}
        vista={vista}
        onVer={(v, a) => setParams({ ver: 'evaluaciones', registro: actual.id, vista: v, ...(a && { alumno: a }) }, { replace: true })}
        onCerrar={() => setAbierto(null)}
      />
    );
  }

  const ordenados = [...registros].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.modificada - a.modificada);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <p className="m-0 mr-auto max-w-2xl text-slate-600">Marcá cómo le fue a cada alumno en cada indicador, tocando el nivel sobre la rúbrica, e imprimí las hojas ya completas. Con eso también ves quién lo logró y quién necesita refuerzo, y se arma el informe para las familias.</p>
        <Boton onClick={() => setAbierto('nuevo')}>+ Nuevo registro</Boton>
      </div>
      {ordenados.length === 0 ? (
        <Aviso>Todavía no hay registros de evaluación. Creá uno desde una rúbrica de tus planificaciones, con el banco de indicadores o armalo en blanco con los criterios que quieras.</Aviso>
      ) : (
        <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {ordenados.map((r) => {
            const evaluados = alumnos.filter((a) => r.resultados[a.id]).length;
            return (
              <li key={r.id} className="flex flex-col rounded-[16px] bg-white p-5 shadow-suave">
                <p className="m-0 text-[11px] font-extrabold tracking-[0.08em] text-blue-600 uppercase">{fechaCorta(r.fecha)}</p>
                <h2 className="mt-1 text-[19px] font-extrabold text-slate-900">{r.titulo}</h2>
                <p className="mt-1 text-sm text-slate-600">{r.criterios.length} criterios · {evaluados} de {alumnos.length} alumnos con resultados</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Boton onClick={() => setAbierto(r.id)}>Abrir</Boton>
                  <Boton
                    variante="peligro"
                    onClick={async () => {
                      if (await confirmar({ titulo: `¿Eliminar «${r.titulo}»?`, mensaje: 'Se borran sus resultados.', aceptar: 'Eliminar', peligro: true })) deshacer(`Se eliminó «${r.titulo}».`, await borrarItem(db.evaluaciones, r.id));
                    }}
                  >
                    Eliminar
                  </Boton>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
