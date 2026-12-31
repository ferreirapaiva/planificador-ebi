import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { db, type AvanceJuicio, type Grupo, type Juicio, type MarcaJuicio, type PeriodoJuicios, type Trato } from '../datos/db';
import { fechaCorta, resumenAsistencia, useAsistencias, useRegistros } from '../datos/aula';
import { estadoPorCriterio, usePTPs } from '../datos/ptp';
import { APOYOS_JUICIO, INICIO_FORTALEZA, INICIOS, MARCAS, marcasDe, PARTES, PROXIMOS_PASOS } from '../datos/frasesJuicios';
import { concordar, esLogro, finalAutomatico, marcasVigentes, nombreDe, redactar } from '../datos/redactar';
import { ASPECTOS, historial, marcaPosible, nivelLectura, useMarcasLectura } from '../datos/lectoescritura';
import { revisarJuicio } from '../datos/revisarJuicio';
import { guardarAlumno, juicioVacio } from '../datos/juicios';
import { Aviso, AreaTexto, Boton, Pildora } from '../componentes/ui';
import { useConfirmar } from '../componentes/Confirmar';
import { Guardado } from '../componentes/Guardado';
import { useDocumento } from '../componentes/useDocumento';
import { CLASE_FECHA, CLASE_SELECT } from '../aula/comun';
import { copiarTexto, ESTADOS, type Fila } from './comun';

const TARJETA = 'flex flex-col gap-3 rounded-[16px] bg-white p-5 shadow-suave';
const TITULO = 'm-0 text-[18px] font-extrabold text-slate-900';
const AVANCES: AvanceJuicio[] = ['mínimo', 'escaso', 'moderado', 'significativo', 'destacado'];
const COLOR: Record<MarcaJuicio, string> = {
  destaca: 'border-slate-900 bg-cielo text-tinta',
  logra: 'border-slate-900 bg-pasto text-tinta',
  ascenso: 'border-slate-900 bg-pasto text-tinta',
  proceso: 'border-slate-900 bg-sol text-tinta',
  incipiente: 'border-slate-900 bg-sol text-tinta',
  descenso: 'border-slate-900 bg-durazno text-tinta',
  dificultad: 'border-slate-900 bg-durazno text-tinta',
};

/** Trabajo sobre un alumno. Se monta de nuevo con cada uno (key), así que lo que se escribe vive acá y se guarda al momento. */
export function Mesa({ grupo, periodo, fila, filas, onIr, onVolver }: { grupo: Grupo; periodo: PeriodoJuicios; fila: Fila; filas: Fila[]; onIr: (alumnoId: string) => void; onVolver: () => void }) {
  const { alumno, orden } = fila;
  const confirmar = useConfirmar();
  const [partida] = useState<Juicio>(() => fila.juicio ?? juicioVacio(periodo, alumno.id));
  const { doc, estado, cambiar: guardarCambios } = useDocumento(db.juicios, partida.id, { inicial: partida });
  const j = doc ?? partida;
  const [llamado, setLlamado] = useState(() => nombreDe(alumno));
  const [verNuevo, setVerNuevo] = useState(false);
  const [aviso, setAviso] = useState('');
  const registros = useRegistros(grupo.id), asistencias = useAsistencias(grupo.id), ptps = usePTPs(grupo.id);

  const generado = useMemo(() => redactar(j, periodo, alumno, orden), [j, periodo, alumno, orden]);
  const fijo = j.editado || j.estado !== 'borrador';
  const texto = fijo ? j.texto : generado;
  const marcas = marcasVigentes(j, periodo), ofrecidas = marcasDe(periodo);
  const nombre = nombreDe(alumno), trato = alumno.trato ?? 'neutro';
  const anterior = filas[orden - 1], siguiente = filas[orden + 1];

  const guardar = (n: Partial<Juicio>) => { setAviso(''); guardarCambios(n); };
  /** Cualquier cambio vuelve el juicio a borrador: hay que mirarlo otra vez antes de copiarlo. */
  const cambiar = (c: Partial<Juicio>) => guardar({ ...c, estado: 'borrador' });
  const marcar = (id: string, marca: MarcaJuicio) => {
    const { [id]: previa, ...resto } = j.marcas;
    cambiar({ marcas: previa?.marca === marca ? resto : { ...j.marcas, [id]: { marca, evidencia: previa?.evidencia ?? '' } } });
  };

  const otros = filas.filter((f) => f.alumno.id !== alumno.id && f.texto).map((f) => ({ alumno: f.alumno, texto: f.texto }));
  const avisos = revisarJuicio(texto, { ...j }, periodo, alumno, otros, filas.map((f) => f.alumno));
  const usadoCon = (modelo: string) => filas.filter((f) => f.alumno.id !== alumno.id && f.juicio?.inicio.modelo === modelo && !f.juicio.editado).map((f) => nombreDe(f.alumno));

  const enPeriodo = registros.filter((r) => r.fecha >= periodo.desde && r.fecha <= periodo.hasta);
  const evaluado = estadoPorCriterio(enPeriodo, alumno.id);
  const nivelDe = (e: (typeof evaluado)[number]) => (e.logrado ? 'logrado' : 'en proceso');
  const asis = resumenAsistencia(asistencias, alumno.id, periodo.desde, periodo.hasta);
  const lectura = (useMarcasLectura(grupo.id) ?? []).filter((m) => m.fecha <= periodo.hasta && m.fecha >= periodo.desde);
  const leido = ASPECTOS.flatMap((a) => historial(lectura, alumno.id, a.id).slice(0, 1).map((m) => ({ a, m })));
  const ptp = ptps.find((x) => x.alumnoId === alumno.id && x.estado === 'activo');
  const delPtp = APOYOS_JUICIO.filter((a) => ptp?.apoyos.includes(a.ptp) && !j.apoyos.includes(a.texto));

  const revisar = (seguir: boolean) => {
    guardar({ texto, estado: 'revisado' });
    if (seguir && siguiente) onIr(siguiente.alumno.id);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Boton variante="secundario" onClick={onVolver}>← Volver al grupo</Boton>
        <h2 className="m-0 mx-1 text-[22px] font-extrabold text-slate-900">{alumno.nombre}</h2>
        <Link to={`/clase?alumno=${alumno.id}`} className="inline-flex min-h-11 items-center text-sm font-semibold text-slate-900 underline underline-offset-3 hover:text-blue-700">Ver su ficha</Link>
        <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${ESTADOS[j.estado].clase}`}>{ESTADOS[j.estado].nombre}</span>
        <Guardado estado={estado} />
        <span className="ml-auto flex gap-2">
          <Boton variante="secundario" disabled={!anterior} onClick={() => anterior && onIr(anterior.alumno.id)}>Anterior</Boton>
          <Boton variante="secundario" disabled={!siguiente} onClick={() => siguiente && onIr(siguiente.alumno.id)}>Siguiente</Boton>
        </span>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">
          <section className={TARJETA}>
            <div className="flex flex-wrap items-end gap-3">
              <label className="block min-w-0 flex-1 basis-36">
                <span className="text-sm font-bold text-slate-700">En el texto se nombra</span>
                <input value={llamado} onChange={(e) => { setLlamado(e.target.value); if (e.target.value.trim()) void guardarAlumno(grupo.id, alumno.id, { llamado: e.target.value.trim() }); }} onBlur={() => !llamado.trim() && setLlamado(nombre)} className={`mt-1 block w-full ${CLASE_FECHA}`} />
              </label>
              <label className="block">
                <span className="text-sm font-bold text-slate-700">Se habla de</span>
                <select value={trato} onChange={(e) => void guardarAlumno(grupo.id, alumno.id, { trato: e.target.value as Trato })} className={`mt-1 block ${CLASE_SELECT}`}>
                  <option value="neutro">sin indicar</option>
                  <option value="ella">ella</option>
                  <option value="el">él</option>
                </select>
              </label>
              {periodo.escala.length > 0 && (
                <label className="block">
                  <span className="text-sm font-bold text-slate-700">Nota</span>
                  <select value={j.calificacion} onChange={(e) => guardar({ calificacion: e.target.value })} className={`mt-1 block ${CLASE_SELECT}`}>
                    <option value="">—</option>
                    {periodo.escala.map((x) => <option key={x}>{x}</option>)}
                  </select>
                </label>
              )}
            </div>
            {trato === 'neutro' && <p className="m-0 text-xs text-slate-500">Mientras no lo indiques, el texto usa formas neutras. Se guarda con el alumno para los próximos juicios.</p>}
          </section>

          {(evaluado.length > 0 || leido.length > 0 || asis.dias > 0 || ptp) && (
            <details open className="rounded-[16px] bg-blue-100 px-5 py-4 text-sm text-blue-900">
              <summary className="cursor-pointer font-extrabold">Lo que ya registraste en este período</summary>
              {asis.dias > 0 && <p className="mt-2 mb-0"><b>Asistencia:</b> vino {asis.presentes} de {asis.dias} días registrados ({asis.porcentaje} %).</p>}
              {evaluado.length > 0 && (
                <ul className="mt-2 mb-0 space-y-1 pl-5">
                  {evaluado.map((e) => <li key={e.clave}>{e.criterio}: <b>{nivelDe(e)}</b> <span className="opacity-75">({e.registro}, {fechaCorta(e.fecha)})</span></li>)}
                </ul>
              )}
              {leido.length > 0 && (
                <>
                  <p className="mt-2 mb-0"><b>Lectura y escritura:</b></p>
                  <ul className="mt-1 mb-0 space-y-1 pl-5">
                    {leido.map(({ a, m }) => <li key={a.id}>{a.nombre}: <b>{nivelLectura(m.nivel).nombre.toLowerCase()}</b> <span className="opacity-75">({fechaCorta(m.fecha)}{m.nota ? `: ${m.nota}` : ''})</span></li>)}
                  </ul>
                </>
              )}
              {ptp && <p className="mt-2 mb-0">Tiene un proyecto de trabajo personalizado activo.</p>}
            </details>
          )}

          <section className={TARJETA}>
            <h3 className={TITULO}>Su inicio</h3>
            <p className="m-0 text-sm text-slate-600">Elegí una cualidad y completala con un detalle que solo valga para {nombre}. O escribí el inicio entero.</p>
            <div className="flex flex-wrap gap-2">
              <Pildora activa={!j.inicio.modelo} onClick={() => cambiar({ inicio: { ...j.inicio, modelo: '' } })}>Lo escribo yo</Pildora>
              {marcas.some((m) => esLogro(m.marca)) && <Pildora activa={j.inicio.modelo === INICIO_FORTALEZA} onClick={() => cambiar({ inicio: { ...j.inicio, modelo: INICIO_FORTALEZA } })}>Su mayor fortaleza</Pildora>}
              {INICIOS.map((i) => (
                <Pildora key={i.id} activa={j.inicio.modelo === i.id} onClick={() => cambiar({ inicio: { ...j.inicio, modelo: i.id } })}>
                  {i.nombre}{usadoCon(i.id).length > 0 && <span className="ml-1.5 font-semibold opacity-70">· {usadoCon(i.id).length} en el grupo</span>}
                </Pildora>
              ))}
            </div>
            {j.inicio.modelo && usadoCon(j.inicio.modelo).length > 0 && <p className="m-0 text-xs font-semibold text-amarillo-800">Ya lo usaste con {usadoCon(j.inicio.modelo).join(', ')}: el detalle es lo que va a marcar la diferencia.</p>}
            <AreaTexto
              etiqueta={j.inicio.modelo ? `Un detalle propio de ${nombre}` : 'Inicio'}
              valor={j.inicio.detalle}
              onCambio={(detalle) => cambiar({ inicio: { ...j.inicio, detalle } })}
              filas={2}
              placeholder={j.inicio.modelo ? 'Ej.: suele explicar las consignas a quien no las entendió' : `Ej.: ${concordar('{N} llega cada mañana con una pregunta nueva', trato, nombre)}`}
            />
          </section>

          <details className="rounded-[16px] bg-white px-5 py-4 text-sm text-slate-700 shadow-suave">
            <summary className="cursor-pointer text-[16px] font-extrabold text-slate-900">Qué significa cada palabra</summary>
            <dl className="mt-3 mb-0 space-y-2.5">
              {ofrecidas.map((x) => (
                <div key={x.id}>
                  <dt className={`inline-block rounded-[10px] border-2 px-3 py-0.5 font-bold ${COLOR[x.id]}`}>{x.nombre}</dt>
                  <dd className="m-0 mt-1">{x.significa}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 mb-0">En «Configurar» elegís cuáles de estas palabras querés usar.</p>
          </details>

          {PARTES.filter((x) => periodo.partes.includes(x.id)).map((parte) => {
            const aspectos = periodo.aspectos.filter((a) => a.parte === parte.id);
            if (!aspectos.length) return null;
            return (
              <section key={parte.id} className={TARJETA}>
                <h3 className={TITULO}>{parte.nombre}</h3>
                <ul className="m-0 list-none space-y-3 p-0">
                  {aspectos.map((a) => {
                    const m = j.marcas[a.id], idea = m ? null : marcaPosible(lectura, alumno.id, a.id), suya = idea && ofrecidas.find((x) => x.id === idea.marca);
                    return (
                      <li key={a.id} className="border-t border-slate-200 pt-3 first:border-0 first:pt-0">
                        <span className="font-bold text-slate-900">{a.nombre}</span>
                        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={a.nombre}>
                          {MARCAS.filter((x) => ofrecidas.includes(x) || m?.marca === x.id).map((x) => (
                            <button key={x.id} type="button" title={x.significa} aria-pressed={m?.marca === x.id} onClick={() => marcar(a.id, x.id)}
                              className={`min-h-10 rounded-[12px] border-2 px-3.5 text-sm font-bold ${m?.marca === x.id ? COLOR[x.id] : 'border-slate-900 bg-white text-slate-900 hover:bg-slate-100'}`}>
                              {x.nombre}
                            </button>
                          ))}
                        </div>
                        {idea && suya && <p className="mt-1.5 mb-0 text-sm text-slate-600">Según tu registro ({idea.segun}), podría ser <b>{suya.nombre.toLowerCase()}</b>. Vos decidís.</p>}
                        {m && (
                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                            <input value={m.evidencia} onChange={(e) => cambiar({ marcas: { ...j.marcas, [a.id]: { ...m, evidencia: e.target.value } } })} aria-label={`Un ejemplo de ${a.nombre}`} placeholder="Un ejemplo (opcional)" className={`min-w-0 flex-1 basis-44 ${CLASE_FECHA}`} />
                            {periodo.tipo === 'durante' && !fijo && <Boton variante="texto" onClick={() => cambiar({ variantes: { ...j.variantes, [a.id]: (j.variantes[a.id] ?? 0) + 1 } })}>Otra redacción</Boton>}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
          <p className="m-0 px-1 text-xs text-slate-500">Tocá de nuevo una palabra para sacarla. Lo que queda sin marcar no aparece en el texto.</p>

          <section className={TARJETA}>
            <h3 className={TITULO}>Avance, apoyos y cierre</h3>
            <label className="block">
              <span className="text-sm font-bold text-slate-700">Avance general</span>
              <select value={j.avance} onChange={(e) => cambiar({ avance: e.target.value as Juicio['avance'] })} className={`mt-1 block ${CLASE_SELECT}`}>
                <option value="">No mencionarlo</option>
                {AVANCES.map((x) => <option key={x}>{x}</option>)}
              </select>
            </label>
            <div>
              <span className="text-sm font-bold text-slate-700">Apoyos que recibe</span>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {APOYOS_JUICIO.map(({ texto: t }) => (
                  <Pildora key={t} activa={j.apoyos.includes(t)} onClick={() => cambiar({ apoyos: j.apoyos.includes(t) ? j.apoyos.filter((x) => x !== t) : [...j.apoyos, t] })}>{t}</Pildora>
                ))}
              </div>
              {delPtp.length > 0 && <div className="mt-2"><Boton variante="texto" onClick={() => cambiar({ apoyos: [...j.apoyos, ...delPtp.map((a) => a.texto)] })}>Traer los {delPtp.length} de su proyecto personalizado</Boton></div>}
            </div>
            <div>
              <AreaTexto etiqueta="Próximo paso (opcional)" valor={j.proximoPaso} onCambio={(proximoPaso) => cambiar({ proximoPaso })} filas={2} />
              <select value="" aria-label="Elegir un próximo paso" onChange={(e) => e.target.value && cambiar({ proximoPaso: [j.proximoPaso.trim(), e.target.value].filter(Boolean).join(' ') })} className={`mt-2 block w-full ${CLASE_SELECT}`}>
                <option value="">Elegir una sugerencia…</option>
                {PROXIMOS_PASOS.map((x) => <option key={x}>{x}</option>)}
              </select>
            </div>
            <label className="block">
              <span className="text-sm font-bold text-slate-700">Mensaje final</span>
              <input value={j.mensajeFinal} placeholder={finalAutomatico(j, periodo, orden)} onChange={(e) => cambiar({ mensajeFinal: e.target.value })} className={`mt-1 block w-full ${CLASE_FECHA}`} />
              <span className="mt-1 block text-xs text-slate-500">Si lo dejás vacío, se usa el que ves en gris.</span>
            </label>
          </section>
          {/* En pantallas chicas el borrador queda debajo de las marcas: este botón lleva hasta ahí. */}
          <button type="button" onClick={() => document.getElementById('borrador-juicio')?.scrollIntoView({ behavior: 'smooth' })} className="sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] lg:bottom-24 z-10 self-end min-h-11 rounded-[12px] bg-blue-600 px-5 text-sm font-extrabold text-white shadow-elevada lg:hidden">
            Ver el juicio ↓
          </button>
        </div>

        <section className={`${TARJETA} min-w-0 scroll-mt-36 lg:sticky lg:top-4`} id="borrador-juicio" aria-label="Borrador del juicio">
          <div className="flex flex-wrap items-baseline gap-2">
            <h3 className={`${TITULO} mr-auto`}>Juicio de {nombre}</h3>
            <span className={`text-xs font-bold ${periodo.maxCaracteres && texto.length > periodo.maxCaracteres ? 'text-coral-700' : 'text-slate-500'}`}>{texto.length}{periodo.maxCaracteres ? ` de ${periodo.maxCaracteres}` : ''} caracteres</span>
          </div>
          <textarea
            aria-label={`Texto del juicio de ${nombre}`}
            value={texto}
            onChange={(e) => cambiar({ texto: e.target.value, editado: true, base: j.editado ? j.base : generado })}
            lang="es-UY"
            spellCheck
            rows={16}
            placeholder="Elegí su inicio y marcá algunos aspectos: el borrador aparece acá y lo podés editar."
            className="w-full rounded-[14px] border-[1.5px] border-slate-900 bg-white px-3.5 py-3 text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
          {j.editado && j.base !== generado && (
            <Aviso tono="alerta">
              <b>Las marcas cambiaron después de que editaste el texto.</b> Tu texto no se tocó.
              <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                <Boton variante="texto" onClick={() => setVerNuevo((x) => !x)}>{verNuevo ? 'Ocultar el borrador nuevo' : 'Ver el borrador nuevo'}</Boton>
                <Boton variante="texto" onClick={() => { setVerNuevo(false); cambiar({ base: generado }); }}>Conservar el mío</Boton>
              </span>
              {verNuevo && <span className="mt-2 block whitespace-pre-wrap">{generado}</span>}
            </Aviso>
          )}
          {j.editado && (
            <p className="m-0 text-sm text-slate-600">
              Lo editaste a mano, así que ya no cambia solo.{' '}
              <Boton variante="texto" onClick={async () => { if (await confirmar({ titulo: '¿Volver al borrador automático?', mensaje: 'Se pierde lo que escribiste a mano en este juicio.', aceptar: 'Volver al borrador', peligro: true })) { setVerNuevo(false); cambiar({ editado: false, texto: '', base: '' }); } }}>Volver al borrador automático</Boton>
            </p>
          )}
          {avisos.length > 0 && (
            <Aviso tono="alerta">
              <b>Para mirar antes de copiar</b>
              <ul className="mt-1 mb-0 space-y-1 pl-5">{avisos.map((a) => <li key={a}>{a}</li>)}</ul>
            </Aviso>
          )}
          <div className="flex flex-wrap gap-2">
            {j.estado === 'borrador' ? (
              <>
                <Boton disabled={!texto.trim()} onClick={() => revisar(false)}>Marcar como revisado</Boton>
                {siguiente && <Boton variante="secundario" disabled={!texto.trim()} onClick={() => revisar(true)}>Revisado y seguir →</Boton>}
              </>
            ) : (
              <>
                <Boton onClick={async () => {
                  const ok = await copiarTexto(texto);
                  if (ok) guardar({ texto, textoCopiado: texto });
                  setAviso(ok ? 'Copiado: ya podés pegarlo en GURÍ.' : 'No se pudo copiar: seleccioná el texto y copialo a mano.');
                }}>Copiar para GURÍ</Boton>
                <label className="flex min-h-11 items-center gap-2 text-sm font-bold text-slate-900">
                  <input type="checkbox" checked={j.estado === 'en-guri'} onChange={(e) => guardar({ estado: e.target.checked ? 'en-guri' : 'revisado' })} className="h-5 w-5 accent-blue-600" /> Ya está en GURÍ
                </label>
              </>
            )}
          </div>
          {aviso && <p role="status" className="m-0 text-sm font-semibold text-menta-700">{aviso}</p>}
          {j.textoCopiado && j.textoCopiado !== texto && <p className="m-0 text-sm font-semibold text-coral-700">Lo cambiaste después de copiarlo: acordate de actualizarlo en GURÍ.</p>}
        </section>
      </div>
    </div>
  );
}
