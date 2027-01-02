import { forwardRef, useRef } from 'react';
import { MESES_LECTIVOS, NOMBRE_MES, type PlanAnual } from '../datos/db';
import { buscarUC } from '../datos/consultas';
import { textoTramo } from '../datos/programas';
import { diasDeClase } from '../datos/calendario';
import { fecha } from '../componentes/Documento';
import { colorDeEspacio, colorGeneral, useAhorro } from '../documentos/diseno';
import { Cabecera, Datos, EstilosDocumento, Parrafos, Recuadros } from '../documentos/piezas';
import { AreaTexto } from '../componentes/ui';
import { BotonesExportar } from '../componentes/BotonesExportar';
import type { PropsAnual } from './PasoDatosAnual';
import { nombreGradoLargo, nombresGrados, palabraGrado, sonInicial } from '../datos/grados';

export const DocumentoAnual = forwardRef<HTMLDivElement, { plan: PlanAnual }>(function DocumentoAnual({ plan }, ref) {
  const ahorrar = useAhorro();
  const cal = plan.calendario;
  return (
    <div ref={ref} className={`documento${ahorrar ? ' doc-ahorro' : ''}`}>
      <Cabecera tipo="Planificación del año" titulo={`Plan anual ${plan.anio}`} color={colorGeneral(ahorrar)} />
      <Datos
        datos={[
          ['Docente', plan.docente],
          ['Escuela', plan.escuela],
          ['Grupo', plan.grupo],
          [palabraGrado(plan.grados), `${nombresGrados(plan.grados)}${plan.grados.length > 1 ? (sonInicial(plan.grados) ? ' (multinivel)' : ' (multigrado)') : ''}, ${textoTramo(plan.grados).toLowerCase()}`],
          ['Año lectivo', `${fecha(cal.inicio)} al ${fecha(cal.fin)}`],
        ]}
      />
      <Recuadros
        juntas={plan.fundamentacion.length < 1500}
        cajas={[plan.fundamentacion && { id: 'fundamentacion', fondo: ahorrar ? undefined : '#fff3b8', contenido: <><h3>Fundamentación</h3><Parrafos texto={plan.fundamentacion} /></> }]}
      />

      <section>
        <h2>Calendario</h2>
        <table className="doc-tabla">
          <thead>
            <tr>
              <th style={{ width: '16%' }}>Mes</th>
              <th style={{ width: '18%' }}>Días de clase</th>
              <th>Períodos sin clases y efemérides</th>
            </tr>
          </thead>
          <tbody>
            {MESES_LECTIVOS.map((m) => {
              const notas = [
                ...cal.sinClases.filter((p) => p.desde && Number(p.desde.slice(5, 7)) === m).map((p) => `${p.nombre} (${fecha(p.desde)} al ${fecha(p.hasta)})`),
                ...cal.efemerides.filter((e) => Number(e.fecha.slice(5, 7)) === m).map((e) => `${e.fecha.slice(8)}: ${e.nombre}`),
              ];
              return (
                <tr key={m}>
                  <td><strong>{NOMBRE_MES[m]}</strong></td>
                  <td>{diasDeClase(cal, plan.anio, m)} (aprox.)</td>
                  <td>{notas.map((n) => <p key={n}>{n}</p>)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {plan.ucIds.flatMap((ucId) => {
        const uc = buscarUC(ucId);
        if (!uc) return [];
        return plan.grados.map((grado) => {
          const g = uc.grados.find((x) => x.grado === grado);
          if (!g) return null;
          const contenidos = g.bloques.filter((b) => !b.transversal).flatMap((b) => b.contenidos);
          const transversales = g.bloques.filter((b) => b.transversal).flatMap((b) => b.contenidos);
          const sinUbicar = contenidos.filter((c) => !plan.distribucion[c.id]?.length);
          const color = colorDeEspacio(uc.nombre, ahorrar);
          const delMes = (m: number) => contenidos.filter((c) => plan.distribucion[c.id]?.includes(m));
          const conTemas = MESES_LECTIVOS.filter((m) => delMes(m).length);
          const vacios = MESES_LECTIVOS.filter((m) => !delMes(m).length);
          return (
            <section key={`${ucId}-${grado}`}>
              <h2>
                {uc.nombre}
                {plan.grados.length > 1 && `, ${nombreGradoLargo(grado)}`}
              </h2>
              {conTemas.length > 0 && (
                <table className="doc-tabla">
                  <thead>
                    <tr>
                      {['Mes', 'Contenidos'].map((t, i) => <th key={t} style={{ width: i ? undefined : '16%', background: color.fuerte, color: color.sombra ? '#ffffff' : '#141413' }}>{t}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {conTemas.map((m) => (
                      <tr key={m}>
                        <td style={{ background: color.suave }}><strong>{NOMBRE_MES[m]}</strong></td>
                        <td><ul>{delMes(m).map((c) => <li key={c.id}>{c.texto}</li>)}</ul></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {vacios.length > 0 && <p className="doc-suave">Meses sin contenidos: {vacios.map((m) => NOMBRE_MES[m].toLowerCase()).join(', ')}.</p>}
              {transversales.length > 0 && (
                <p><strong>A lo largo del año:</strong> {transversales.map((c) => c.texto).join(' ')}</p>
              )}
              {sinUbicar.length > 0 && (
                <p className="doc-suave">Contenidos aún sin ubicar: {sinUbicar.map((c) => c.texto.replace(/\.$/, '')).join('; ')}.</p>
              )}
            </section>
          );
        });
      })}

      {plan.notas && <h2>Para tener en cuenta</h2>}
      <Recuadros cajas={[plan.notas && { id: 'notas', contenido: <><h3>Observaciones</h3><Parrafos texto={plan.notas} /></> }]} />
      <p className="doc-pie">Elaborado a partir de los Programas de Educación Básica Integrada (ANEP), {textoTramo(plan.grados)}.</p>
    </div>
  );
});

export function PasoDocumentoAnual({ plan, cambiar }: PropsAnual) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
      <EstilosDocumento pie={`Plan anual ${plan.anio}${plan.grupo ? `, ${plan.grupo}` : ''}`} />
      <aside className="no-imprimir h-fit space-y-3 lg:sticky lg:top-4">
        <BotonesExportar documento={ref} titulo={`plan-anual-${plan.anio}-${plan.grupo}`} pie={`Plan anual ${plan.anio}${plan.grupo ? `, ${plan.grupo}` : ''}`} />
        <AreaTexto etiqueta="Observaciones" valor={plan.notas} onCambio={(v) => cambiar({ notas: v })} filas={4} />
      </aside>
      <div className="papel rounded-[16px] border-[1.5px] border-slate-900 bg-white p-6 shadow-sm sm:p-10 print:border-0 print:p-0 print:shadow-none">
        <DocumentoAnual ref={ref} plan={plan} />
      </div>
    </div>
  );
}
