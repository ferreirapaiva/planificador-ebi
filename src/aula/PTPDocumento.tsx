import { leerPerfil, type Asistencia, type PTP, type PuntoPTP } from '../datos/db';
import { asistenciaMensual, nombreNivel, resumenObjetivos, textoApoyo } from '../datos/ptp';
import { fechaCorta, fechaLarga } from '../datos/aula';
import { colorDeEspacio, colorGeneral, useAhorro } from '../documentos/diseno';
import { Cabecera, Cuadro, Datos, Firmas, Parrafos, Recuadros } from '../documentos/piezas';
import { GraficoAsistencia, GraficoAvance, GraficoCriterio, LeyendaGrafico } from './GraficosPTP';

export type OpcionesDocPTP = { situacion: boolean; estrategias: boolean; contexto: boolean; objetivos: boolean; graficos: boolean; apoyos: boolean; acciones: boolean; familia: boolean; equipo: boolean; revisiones: boolean };
export const DOC_COMPLETO: OpcionesDocPTP = { situacion: true, estrategias: true, contexto: true, objetivos: true, graficos: true, apoyos: true, acciones: true, familia: true, equipo: true, revisiones: true };
/** Para la familia: lo que se hace y cómo viene, sin el contexto ni las notas internas. */
export const DOC_FAMILIA: OpcionesDocPTP = { situacion: true, estrategias: false, contexto: false, objetivos: true, graficos: true, apoyos: true, acciones: true, familia: true, equipo: false, revisiones: false };

const ESTADO_OBJ = { 'en-curso': 'En curso', logrado: 'Logrado', ajustar: 'A ajustar' } as const;

export function PTPDocumento({ ptp, auto, asistencias, o }: { ptp: PTP; auto: PuntoPTP[]; asistencias: Asistencia[]; o: OpcionesDocPTP }) {
  const filas = resumenObjetivos(ptp, auto);
  const meses = ptp.alumnoId ? asistenciaMensual(asistencias, ptp.alumnoId) : [];
  const asis = meses.length ? meses : ptp.asistenciaMensual ?? [];
  const escuela = leerPerfil().escuela;
  const apoyos = ptp.apoyos.map(textoApoyo);
  const ahorrar = useAhorro();
  const verde = colorDeEspacio('ciencias', ahorrar).suave;
  return (
    <article className={`documento${ahorrar ? ' doc-ahorro' : ''}`}>
      <Cabecera tipo="Proyecto de trabajo personalizado" titulo={ptp.alumnoNombre} color={colorGeneral(ahorrar)} />
      <Datos
        datos={[
          ['Grupo', ptp.grupoNombre],
          ['Escuela', escuela],
          ['Docente', ptp.docente],
          ['Docente de apoyo', ptp.apoyo],
          ['Desde', fechaLarga(ptp.inicio)],
          ['Próxima revisión', ptp.revisarEl && ptp.estado === 'activo' && fechaCorta(ptp.revisarEl)],
          ['Estado', ptp.estado === 'cerrado' && 'Proyecto cerrado'],
        ]}
      />

      <Recuadros
        cajas={[
          o.situacion && (ptp.situacion.trim() || (o.estrategias && ptp.estrategias.trim()) || (o.contexto && ptp.contexto.trim())) && {
            id: 'partida',
            fondo: ahorrar ? undefined : '#fff3b8',
            contenido: (
              <>
                <h3>Punto de partida</h3>
                <Parrafos texto={ptp.situacion} />
                {o.estrategias && ptp.estrategias.trim() && <div className="doc-otro"><h4>Lo que ya se probó</h4><Parrafos texto={ptp.estrategias} /></div>}
                {o.contexto && ptp.contexto.trim() && <div className="doc-otro"><h4>Contexto</h4><Parrafos texto={ptp.contexto} /></div>}
              </>
            ),
          },
        ]}
      />

      {o.objetivos && filas.length > 0 && (
        <>
          <h2>Objetivos</h2>
          <table className="doc-tabla">
            <thead>
              <tr>
                <th>Criterio y objetivo</th>
                <th style={{ width: '14%' }}>Partió de</th>
                <th style={{ width: '14%' }}>Hoy</th>
                <th style={{ width: '14%' }}>Meta</th>
                <th style={{ width: '17%' }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {filas.map(({ o: ob, actual }) => (
                <tr key={ob.id}>
                  <td><p><strong>{ob.criterio}</strong></p><Parrafos texto={ob.texto} /></td>
                  <td>{ob.partida === null ? 'Sin dato' : nombreNivel(ob.partida)}</td>
                  <td><strong>{actual === null ? 'Sin dato' : nombreNivel(actual)}</strong></td>
                  <td>{nombreNivel(ob.meta)}</td>
                  <td style={{ background: ob.estado === 'logrado' ? verde : undefined }}>{ESTADO_OBJ[ob.estado]}{ob.revision && ob.estado === 'en-curso' ? ` (revisión ${fechaCorta(ob.revision)})` : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {o.graficos && (filas.length > 0 || asis.length > 0) && (
        <>
          <h2>Cómo viene avanzando</h2>
          {filas.length > 0 && <div className="doc-junta"><GraficoAvance ptp={ptp} auto={auto} /></div>}
          <div className="mt-3 grid grid-cols-2 gap-3">
            {filas.slice(0, 4).map(({ o: ob, serie }) => (
              <div key={ob.id} className="doc-junta">
                <h4>{ob.criterio}</h4>
                <GraficoCriterio ptp={ptp} serie={serie} meta={ob.meta} titulo={ob.criterio} />
              </div>
            ))}
          </div>
          {filas.length > 0 && <div className="mt-2 mb-3"><LeyendaGrafico /></div>}
          {asis.length > 0 && (
            <div className="doc-junta mt-3 mb-3">
              <h4>Asistencia por mes (%)</h4>
              <GraficoAsistencia meses={asis} />
            </div>
          )}
        </>
      )}

      <Recuadros
        cajas={[
          o.apoyos && (apoyos.length > 0 || ptp.apoyosOtros.trim()) && {
            id: 'apoyos',
            fondo: verde,
            contenido: (
              <>
                <h3>Apoyos y adaptaciones</h3>
                <ul>
                  {apoyos.map((a) => <li key={a}>{a}</li>)}
                  {ptp.apoyosOtros.trim() && <li>{ptp.apoyosOtros.trim()}</li>}
                </ul>
              </>
            ),
          },
        ]}
      />

      {o.acciones && ptp.acciones.length > 0 && (
        <>
          <h2>Acciones</h2>
          <table className="doc-tabla">
            <thead>
              <tr>
                <th className="doc-centro">Hecha</th>
                <th>Qué se hace</th>
                <th style={{ width: '22%' }}>Quién</th>
                <th style={{ width: '14%' }}>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {[...ptp.acciones].sort((a, b) => a.fecha.localeCompare(b.fecha)).map((a) => (
                <tr key={a.id}>
                  <td className="doc-centro"><Cuadro hecho={a.hecha} /></td>
                  <td>{a.texto}</td>
                  <td>{a.responsable}</td>
                  <td>{a.fecha ? fechaCorta(a.fecha) : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <Recuadros
        cajas={[
          o.familia && ptp.familiaAcuerdos.trim() && { id: 'familia', contenido: <><h3>Acordado con la familia</h3>{ptp.familiaFecha && <p className="doc-suave">{fechaCorta(ptp.familiaFecha)}</p>}<Parrafos texto={ptp.familiaAcuerdos} /></> },
          o.familia && o.equipo && ptp.equipo.trim() && { id: 'equipo', contenido: <><h3>Equipo</h3><Parrafos texto={ptp.equipo} /></> },
        ]}
      />

      {o.revisiones && ptp.revisiones.length > 0 && (
        <>
          <h2>Revisiones</h2>
          <table className="doc-tabla">
            <thead>
              <tr>
                <th style={{ width: '24%' }}>Fecha</th>
                <th>Qué se conversó</th>
              </tr>
            </thead>
            <tbody>
              {[...ptp.revisiones].sort((a, b) => a.fecha.localeCompare(b.fecha)).map((r) => (
                <tr key={r.id}>
                  <td><p><strong>{fechaCorta(r.fecha)}</strong></p>{r.autor && <p>{r.autor}</p>}</td>
                  <td><Parrafos texto={r.nota} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <Firmas quienes={['Docente', 'Docente de apoyo', 'Familia']} />
    </article>
  );
}
