import { forwardRef } from 'react';
import type { PlanSemanal } from '../datos/db';
import { materialesParaPreparar, nombreDia, ordenarBloques, textosContenidos, tituloPlan } from '../datos/planSemanal';
import { colorDeEspacio, colorGeneral, useAhorro } from '../documentos/diseno';
import { Cabecera, Cuadro, Datos, Parrafos, Recuadros } from '../documentos/piezas';

/** El plan diario o semanal como documento: vista previa, impresión, Word y PDF. */
export const DocumentoSemanal = forwardRef<HTMLDivElement, { plan: PlanSemanal; avisos?: Record<string, string[]> }>(function DocumentoSemanal({ plan, avisos = {} }, ref) {
  const ahorrar = useAhorro();
  const materiales = materialesParaPreparar(plan);
  const semana = plan.alcance === 'semana';
  return (
    <div ref={ref} className={`documento${ahorrar ? ' doc-ahorro' : ''}`}>
      <Cabecera tipo={semana ? 'Plan semanal' : 'Plan diario'} titulo={tituloPlan(plan)} color={colorGeneral(ahorrar)} />
      <Datos datos={[['Docente', plan.docente], ['Escuela', plan.escuela], ['Grupo', plan.grupo]]} />

      {plan.dias.map((dia) => (
        <section key={dia.fecha}>
          {semana && <h2>{nombreDia(dia.fecha)}</h2>}
          {avisos[dia.fecha]?.length ? <p className="doc-suave doc-avisos">{avisos[dia.fecha].join('. ')}</p> : null}
          {dia.bloques.length === 0 ? (
            <p className="doc-suave">Sin actividades planificadas.</p>
          ) : (
            <table className="doc-tabla">
              <thead>
                <tr>
                  <th style={{ width: '13%' }}>Horario</th>
                  <th style={{ width: '19%' }}>Espacio</th>
                  <th>Actividad</th>
                  <th style={{ width: '22%' }}>Materiales</th>
                </tr>
              </thead>
              <tbody>
                {ordenarBloques(dia.bloques).map((b) => (
                  <tr key={b.id}>
                    <td className="doc-hora">{b.inicio}{b.fin && <><br />{b.fin}</>}</td>
                    <td style={{ background: b.area.trim() ? colorDeEspacio(b.area, ahorrar).suave : undefined }}><strong>{b.area}</strong></td>
                    <td>
                      {b.actividad && <p><strong>{b.actividad}</strong></p>}
                      {textosContenidos(b).length > 0 && <p>Contenidos: {textosContenidos(b).map((t) => t.replace(/\.$/, '')).join('; ')}.</p>}
                      <Parrafos texto={b.detalle} />
                      {b.origen && <p className="doc-suave">De: {b.origen.titulo}</p>}
                    </td>
                    <td><Parrafos texto={b.materiales} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      ))}

      {(materiales.length > 0 || plan.materiales || plan.notas) && <h2>Para tener en cuenta</h2>}
      <Recuadros
        juntas={materiales.length < 24}
        cajas={[
          (materiales.length > 0 || plan.materiales) && {
            id: 'materiales',
            fondo: ahorrar ? undefined : '#fff3b8',
            contenido: (
              <>
                <h3>Materiales para preparar</h3>
                {materiales.length > 0 && (
                  <ul className="doc-tareas">
                    {materiales.map((m) => (
                      <li key={m.texto}>
                        <Cuadro /> {m.texto}
                        {semana && <span className="doc-suave"> ({m.dias.length === plan.dias.length ? 'toda la semana' : m.dias.join(', ').toLowerCase()})</span>}
                      </li>
                    ))}
                  </ul>
                )}
                {plan.materiales && <Parrafos texto={plan.materiales} />}
              </>
            ),
          },
        ]}
      />
      <Recuadros cajas={[plan.notas && { id: 'notas', contenido: <><h3>Observaciones</h3><Parrafos texto={plan.notas} /></> }]} />
    </div>
  );
});
