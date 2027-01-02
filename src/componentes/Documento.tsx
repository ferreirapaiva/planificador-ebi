import { forwardRef } from 'react';
import { TIPOS, type Planificacion } from '../datos/db';
import { buscarContenido, buscarCriterio, buscarUC, competenciasMovilizadas, metaDe, textoDeFila } from '../datos/consultas';
import { textoTramo } from '../datos/programas';
import { colorDeEspacio, colorDeNivel, colorDeNumero, useAhorro } from '../documentos/diseno';
import { Cabecera, Cuadro, Datos, Lista, Parrafos, Partes, Recuadros, Tarjeta, type Recuadro } from '../documentos/piezas';
import { nombreGrado, nombreGradoLargo, nombresGrados, palabraGrado, sonInicial } from '../datos/grados';

export const fecha = (iso: string) => (iso ? iso.split('-').reverse().join('/') : '');

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
/** «10 may» */
const diaCorto = (iso: string) => (iso ? `${Number(iso.slice(8, 10))} ${MESES[Number(iso.slice(5, 7)) - 1]}` : '');

/** Agrupa ids (criterios o contenidos) por "UC · grado", en el orden de las UC de la planificación. */
function agrupar<T>(plan: Planificacion, ids: string[], buscar: (id: string) => { uc: { id: string; nombre: string }; grado: number } | undefined, mapear: (id: string) => T) {
  const grupos: { titulo: string; uc: string; items: T[] }[] = [];
  for (const ucId of plan.ucIds) {
    for (const g of plan.grados) {
      const items = ids.filter((id) => {
        const r = buscar(id);
        return r?.uc.id === ucId && r.grado === g;
      });
      if (items.length) {
        const nombre = buscarUC(ucId)?.nombre ?? ucId;
        grupos.push({ uc: nombre, titulo: plan.grados.length > 1 ? `${nombre}, ${nombreGradoLargo(g)}` : nombre, items: items.map(mapear) });
      }
    }
  }
  return grupos;
}

/**
 * La meta sin repetir el criterio que ya está escrito arriba: «El estudiante <criterio>, para … (CE1).» → «para …».
 * Si el docente la escribió con sus palabras, va entera.
 */
function metaSinRepetir(meta: string, criterio: string) {
  const c = criterio.trim().replace(/\.$/, '');
  const inicio = `El estudiante ${c.charAt(0).toLowerCase()}${c.slice(1)}`;
  if (!meta.startsWith(inicio)) return meta.trim();
  return meta.slice(inicio.length).replace(/\s*\(CE[^)]*\)\.?$/, '.').replace(/^[,.\s]+/, '');
}

/** La planificación como documento: se usa en la vista previa, al imprimir, en el PDF y en Word. */
export const Documento = forwardRef<HTMLDivElement, { plan: Planificacion }>(function Documento({ plan }, ref) {
  const ahorrar = useAhorro();
  const mov = competenciasMovilizadas(plan.criterios);
  const criterios = agrupar(plan, plan.criterios, buscarCriterio, (id) => buscarCriterio(id)!);
  const contenidos = agrupar(plan, plan.contenidos, buscarContenido, (id) => buscarContenido(id)!);
  const ucs = plan.ucIds.map((id) => buscarUC(id)?.nombre).filter((n): n is string => !!n);
  const color = colorDeEspacio(ucs[0] ?? '', ahorrar);
  const proyecto = plan.tipo === 'proyecto';
  // Criterios y contenidos de cada espacio, en el mismo recuadro.
  const espacios = [...criterios, ...contenidos.filter((g) => !criterios.some((c) => c.titulo === g.titulo))].map(({ titulo, uc }) => ({
    titulo,
    color: colorDeEspacio(uc, ahorrar),
    criterios: criterios.find((g) => g.titulo === titulo)?.items ?? [],
    contenidos: contenidos.find((g) => g.titulo === titulo)?.items ?? [],
  }));
  const grado = `${nombresGrados(plan.grados)}${plan.grados.length > 1 ? (sonInicial(plan.grados) ? ' (multinivel)' : ' (multigrado)') : ''}`;
  const grupoDiceGrado = plan.grados.length === 1 && plan.grupo.includes(nombreGrado(plan.grados[0]));
  const conFecha = plan.clases.some((c) => c.fecha);

  const partida: Recuadro | false = !!(plan.preguntaGuia || plan.productoFinal || plan.metodologias.length > 0) && {
    id: 'partida',
    fondo: ahorrar ? undefined : '#fff3b8',
    ancho: plan.clases.length > 1 ? '54%' : undefined,
    contenido: (
      <>
        {plan.preguntaGuia && (<div><h4>{proyecto ? 'Pregunta o problema' : 'Situación de partida'}</h4><div className={plan.preguntaGuia.length < 170 ? 'doc-grande' : undefined}><Parrafos texto={plan.preguntaGuia} /></div></div>)}
        {plan.productoFinal && (<div className={plan.preguntaGuia ? 'doc-otro' : undefined}><h4>Producto final</h4><Parrafos texto={plan.productoFinal} /></div>)}
        {plan.metodologias.length > 0 && (
          <div className={plan.preguntaGuia || plan.productoFinal ? 'doc-otro' : undefined}>
            <h4>Cómo vamos a trabajar</h4>
            <p>{plan.metodologias.map((m) => <span key={m}><span className="doc-etiqueta">{m}</span> </span>)}</p>
          </div>
        )}
      </>
    ),
  };
  const listaClases: Recuadro | false = plan.clases.length > 1 && {
    id: 'clases',
    contenido: (
      <>
        <h4>Las clases</h4>
        <table className="doc-lista">
          <tbody>
            {plan.clases.map((c, i) => (
              <tr key={c.id}>
                <td><span className="doc-num" style={{ background: colorDeNumero(i, ahorrar) }}>{i + 1}</span></td>
                <td><strong>{c.titulo || `Clase ${i + 1}`}</strong></td>
                {conFecha && <td>{diaCorto(c.fecha)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </>
    ),
  };

  return (
    <div ref={ref} className={`documento${ahorrar ? ' doc-ahorro' : ''}`}>
      <Cabecera tipo={TIPOS[plan.tipo].nombre} titulo={plan.titulo || 'Sin título'} chips={ucs.length <= 3 ? ucs : []} color={color} />
      <Datos
        datos={[
          ['Docente', plan.docente],
          ['Escuela', plan.escuela],
          [grupoDiceGrado ? 'Grupo' : plan.grupo ? `Grupo y ${palabraGrado(plan.grados).toLowerCase()}` : palabraGrado(plan.grados), `${grupoDiceGrado ? plan.grupo : [plan.grupo, grado].filter(Boolean).join(', ')}, ${textoTramo(plan.grados).toLowerCase()}`],
          ['Período', (plan.desde || plan.hasta) && `${diaCorto(plan.desde) || '…'} al ${diaCorto(plan.hasta) || '…'} ${(plan.hasta || plan.desde).slice(0, 4)}`],
          ['Unidades curriculares', ucs.length > 3 && ucs.join(', ')],
        ]}
      />

      {(plan.clases.length > 8 ? [[partida], [listaClases]] : [[partida, listaClases]]).map((cajas, i) => <Recuadros key={i} cajas={cajas} />)}

      {espacios.length > 0 && (
        <>
          <h2>Qué queremos lograr</h2>
          {espacios.map((e) => (
            <Tarjeta
              key={e.titulo}
              fondo={e.color.fuerte}
              titulo={<h3 style={{ color: e.color.sombra ? '#ffffff' : '#141413' }}>{e.titulo}</h3>}
              filas={[
                <Partes
                  key="f"
                  partes={[
                    ...(e.criterios.length
                      ? [{
                          id: 'criterios',
                          ancho: e.contenidos.length ? '58%' : '100%',
                          contenido: (
                            <>
                              <h4>Criterios de logro</h4>
                              {e.criterios.map((r) => {
                                const meta = metaSinRepetir(metaDe(plan, r.criterio.id), r.criterio.texto);
                                return (
                                  <div key={r.criterio.id} className="doc-item">
                                    <p><span className="doc-cod">{r.ces.join(', ')}</span> {r.criterio.texto}</p>
                                    {meta && <p className="doc-meta"><strong>Meta:</strong> {meta}</p>}
                                  </div>
                                );
                              })}
                            </>
                          ),
                        }]
                      : []),
                    ...(e.contenidos.length
                      ? [{
                          id: 'contenidos',
                          ancho: e.criterios.length ? '42%' : '100%',
                          contenido: (
                            <>
                              <h4>Contenidos</h4>
                              <ul>
                                {e.contenidos.map((r) => (
                                  <li key={r.contenido.id}>
                                    {r.contenido.texto}
                                    {r.contenido.subitems && (<ul>{r.contenido.subitems.map((s) => (<li key={s.id}>{s.texto}</li>))}</ul>)}
                                  </li>
                                ))}
                              </ul>
                            </>
                          ),
                        }]
                      : []),
                  ]}
                />,
              ]}
            />
          ))}
        </>
      )}

      <Recuadros
        cajas={[
          mov.especificas.length > 0 && {
            id: 'competencias',
            fondo: ahorrar ? undefined : '#f3f5fb',
            contenido: (
              <>
                <h3>Competencias que se trabajan</h3>
                <ul>
                  {mov.especificas.map((e) => (
                    <li key={e.uc.id + e.codigo}><strong>{e.codigo}, {e.uc.nombre}.</strong> {e.texto}</li>
                  ))}
                </ul>
                {mov.generales.length > 0 && <p className="doc-generales"><strong>Competencias generales (MCN):</strong> {mov.generales.join(', ')}.</p>}
              </>
            ),
          },
        ]}
      />

      {plan.clases.length > 0 && (
        <>
          <h2>Clase a clase</h2>
          {plan.clases.map((c, i) => {
            const partes = ([['Inicio', c.inicio], ['Desarrollo', c.desarrollo], ['Cierre', c.cierre]] as const).filter(([, t]) => t?.trim());
            // Si alguna parte es larga, va una debajo de la otra: en columnas angostas costaría leerla.
            const enColumnas = partes.length > 1 && partes.every(([, t]) => t.length <= 330);
            const pie = ([['Materiales', c.recursos], ['Qué miro', c.evaluacion]] as const).filter(([, t]) => t?.trim());
            return (
              <Tarjeta
                key={c.id}
                fondo={color.suave}
                titulo={
                  <table className="doc-titulo">
                    <tbody>
                      <tr>
                        <td><span className="doc-num" style={{ background: colorDeNumero(i, ahorrar) }}>{i + 1}</span></td>
                        <td><h3>{c.titulo || `Clase ${i + 1}`}</h3>{c.proposito && <p>{c.proposito}</p>}</td>
                        {(c.fecha || c.duracion) && <td>{c.fecha && <p>{diaCorto(c.fecha)}</p>}{c.duracion && <p>{c.duracion}</p>}</td>}
                      </tr>
                    </tbody>
                  </table>
                }
                filas={[
                  ...(partes.length
                    ? [enColumnas
                        ? <Partes key="p" partes={partes.map(([t, x]) => ({ id: t, ancho: partes.length === 3 ? (t === 'Desarrollo' ? '42%' : '29%') : '50%', contenido: <><h4>{t}</h4><Parrafos texto={x} /></> }))} />
                        : <div key="p">{partes.map(([t, x], j) => <div key={t} className={j ? 'doc-otro' : undefined}><h4>{t}</h4><Parrafos texto={x} /></div>)}</div>]
                    : []),
                  ...(pie.length ? [<Partes key="m" partes={pie.map(([t, x]) => ({ id: t, contenido: <p className="doc-chico"><strong>{t}:</strong> {x}</p> }))} />] : []),
                ]}
              />
            );
          })}
        </>
      )}

      {(plan.evidencias || plan.instrumentos.length > 0) && (
        <>
          <h2>Cómo evaluamos</h2>
          <Recuadros cajas={[plan.evidencias && { id: 'evidencias', contenido: <><h3>Qué vamos a mirar</h3><Lista texto={plan.evidencias} /></> }]} />
          {plan.instrumentos.map((ins) => (
            <div key={ins.id}>
              <h3 className="doc-instrumento">{ins.titulo}</h3>
              {ins.tipo === 'rubrica' ? (
                <table className="doc-tabla doc-rubrica">
                  <thead>
                    <tr>{ins.niveles.map((n, i) => (<th key={i} style={{ background: colorDeNivel(i, ins.niveles.length, ahorrar), width: `${100 / ins.niveles.length}%` }}>{n}</th>))}</tr>
                  </thead>
                  {ins.filas.map((f, k) => (
                    <tbody key={f.criterioId}>
                      <tr className="doc-criterio"><td colSpan={ins.niveles.length}><strong>{k + 1}. {textoDeFila(f)}</strong></td></tr>
                      <tr>{ins.niveles.map((_, i) => (<td key={i}>{f.descriptores[i]}</td>))}</tr>
                    </tbody>
                  ))}
                </table>
              ) : (
                <table className="doc-tabla">
                  <thead>
                    <tr><th>Criterio de logro</th>{ins.niveles.map((n, i) => (<th key={i} className="doc-centro">{n}</th>))}</tr>
                  </thead>
                  <tbody>
                    {ins.filas.map((f) => (
                      <tr key={f.criterioId}>
                        <td>{textoDeFila(f)}</td>
                        {ins.niveles.map((_, i) => (<td key={i} className="doc-centro"><Cuadro /></td>))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ))}
        </>
      )}

      {(plan.recursos || plan.diversidad || plan.notas) && <h2>Para tener en cuenta</h2>}
      <Recuadros
        cajas={[
          plan.recursos && { id: 'materiales', contenido: <><h3>Materiales</h3><Parrafos texto={plan.recursos} /></> },
          plan.diversidad && { id: 'diversidad', contenido: <><h3>Atención a la diversidad</h3><Parrafos texto={plan.diversidad} /></> },
          plan.notas && { id: 'notas', contenido: <><h3>Observaciones</h3><Parrafos texto={plan.notas} /></> },
        ]}
      />

      <p className="doc-pie">Elaborado a partir de los Programas de Educación Básica Integrada (ANEP), {textoTramo(plan.grados)}.</p>
    </div>
  );
});
