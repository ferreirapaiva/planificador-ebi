import { useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { nivelesActuales, type Alumno, type Grupo, type RegistroEvaluacion } from '../datos/db';
import { cuantosPorNivel } from '../datos/aula';
import { colorGeneral, useAhorro } from '../documentos/diseno';
import { AhorrarTinta, Cabecera, Cuadro, Datos, EstilosDocumento } from '../documentos/piezas';
import { Boton } from '../componentes/ui';

/** Los mismos colores que al marcar en la pantalla: durazno, amarillo hasta llegar a lo logrado, verde y celeste por encima. */
const colorDe = (r: RegistroEvaluacion, k: number, ahorrar: boolean) => (ahorrar ? '#ffffff' : k > r.logro ? '#cfe0ff' : k === r.logro ? '#c6efd8' : k === 0 ? '#ffd4c7' : '#ffeb8a');

type Props = { registro: RegistroEvaluacion; grupo: Grupo | null; alumnos: Alumno[] };

function Hoja({ tipo, titulo, registro, grupo, children }: { tipo: string; titulo: string; registro: RegistroEvaluacion; grupo: Grupo | null; children: ReactNode }) {
  const ahorrar = useAhorro();
  return (
    <article className={`documento doc-evaluacion${ahorrar ? ' doc-ahorro' : ''}`}>
      <Cabecera tipo={tipo} titulo={titulo} color={colorGeneral(ahorrar)} />
      <Datos datos={[['Grupo', grupo?.nombre], ['Fecha', registro.fecha.split('-').reverse().join('/')], ['Escuela', grupo?.escuela], ['Docente', grupo?.docente]]} />
      {children}
    </article>
  );
}

/** La rúbrica de un alumno con sus niveles ya marcados. Lo que falta marcar sale con las casillas vacías. */
function HojaAlumno({ registro: r, grupo, alumno }: Omit<Props, 'alumnos'> & { alumno: Alumno }) {
  const ahorrar = useAhorro();
  const niveles = nivelesActuales(r.niveles);
  return (
    <Hoja tipo={r.titulo || 'Evaluación'} titulo={alumno.nombre} registro={r} grupo={grupo}>
      <table className="doc-tabla">
        <thead>
          <tr>
            <th style={{ width: '20%' }}>Indicador</th>
            {niveles.map((n, k) => <th key={n + k} style={{ background: colorDe(r, k, ahorrar) }}>{n}</th>)}
          </tr>
        </thead>
        <tbody>
          {r.criterios.map((c, i) => (
            <tr key={i}>
              <td><strong>{c}</strong></td>
              {niveles.map((n, k) => {
                const si = r.resultados[alumno.id]?.[i] === k;
                const texto = r.descriptores?.[i]?.[k];
                return (
                  <td key={n + k} className={si ? 'doc-marcado' : undefined} style={si ? { background: colorDe(r, k, ahorrar) } : undefined}>
                    <Cuadro hecho={si} /> {si ? <strong>{texto || n}</strong> : texto}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </Hoja>
  );
}

const POR_TABLA = 5;
/** Todos los alumnos con su nivel en cada indicador, de a cinco indicadores por tabla. */
function HojaRegistro({ registro: r, grupo, alumnos }: Props) {
  const ahorrar = useAhorro();
  const niveles = nivelesActuales(r.niveles);
  const tablas = Array.from({ length: Math.ceil(r.criterios.length / POR_TABLA) }, (_, t) => r.criterios.map((_, i) => i).slice(t * POR_TABLA, (t + 1) * POR_TABLA));
  return (
    <>
      {tablas.map((cols, t) => (
        <div key={t} className="hoja-informe">
          <Hoja tipo={`Registro del grupo${tablas.length > 1 ? `, parte ${t + 1} de ${tablas.length}` : ''}`} titulo={r.titulo || 'Evaluación'} registro={r} grupo={grupo}>
            <table className="doc-tabla">
              <thead>
                <tr>
                  <th style={{ width: '27%' }}>Alumno</th>
                  {cols.map((i) => <th key={i}>{r.criterios[i]}</th>)}
                </tr>
              </thead>
              <tbody>
                {alumnos.map((a) => (
                  <tr key={a.id}>
                    <td>{a.nombre}</td>
                    {cols.map((i) => {
                      const v = r.resultados[a.id]?.[i];
                      return <td key={i} style={v === undefined ? undefined : { background: colorDe(r, v, ahorrar) }}>{v !== undefined && <strong>{niveles[v]}</strong>}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </Hoja>
        </div>
      ))}
    </>
  );
}

/** Cuántos alumnos hay en cada nivel, ya contados. */
function HojaResumen({ registro: r, grupo, alumnos }: Props) {
  const ahorrar = useAhorro();
  const niveles = nivelesActuales(r.niveles);
  return (
    <Hoja tipo="Resumen del grupo" titulo={r.titulo || 'Evaluación'} registro={r} grupo={grupo}>
      <table className="doc-tabla">
        <thead>
          <tr>
            <th style={{ width: '38%' }}>Cuántos alumnos hay en cada nivel</th>
            {niveles.map((n, k) => <th key={n + k} style={{ background: colorDe(r, k, ahorrar) }}>{n}</th>)}
            <th>Sin evaluar</th>
          </tr>
        </thead>
        <tbody>
          {r.criterios.map((c, i) => {
            const n = cuantosPorNivel(r, alumnos, i);
            return (
              <tr key={i}>
                <td><strong>{c}</strong></td>
                {n.map((x, k) => <td key={k} className="doc-centro">{x || '—'}</td>)}
              </tr>
            );
          })}
        </tbody>
      </table>
    </Hoja>
  );
}

type Que = 'alumno' | 'todos' | 'registro' | 'resumen';

/** Botones para imprimir la evaluación ya completa. Las hojas están fuera de la app y solo se ven al imprimir (ver index.css). */
export function ImprimirEvaluacion({ registro, grupo, alumnos, alumno }: Props & { alumno?: Alumno }) {
  const [que, setQue] = useState<Que | null>(null);
  const marcados = alumnos.filter((a) => Object.keys(registro.resultados[a.id] ?? {}).length);
  const imprimir = (q: Que) => {
    setQue(q);
    document.body.classList.add('imprimir-informe');
    const fin = () => {
      document.body.classList.remove('imprimir-informe');
      setQue(null);
    };
    window.addEventListener('afterprint', fin, { once: true });
    window.setTimeout(() => window.print(), 150);
  };
  const deQuien = que === 'todos' ? marcados : que === 'alumno' && alumno ? [alumno] : [];
  return (
    <section aria-label="Imprimir la evaluación completa" className="space-y-3 rounded-[14px] border-2 border-slate-900 bg-slate-50 p-4">
      <EstilosDocumento pie={[registro.titulo, grupo?.nombre].filter(Boolean).join(', ')} />
      {que && createPortal(
        <div className="solo-impresion">
          {deQuien.map((a) => <div key={a.id} className="hoja-informe"><HojaAlumno registro={registro} grupo={grupo} alumno={a} /></div>)}
          {que === 'registro' && <HojaRegistro registro={registro} grupo={grupo} alumnos={alumnos} />}
          {que === 'resumen' && <HojaResumen registro={registro} grupo={grupo} alumnos={alumnos} />}
        </div>,
        document.body,
      )}
      <h2 className="m-0 text-[19px] font-bold text-slate-900">Imprimir o guardar en PDF, ya completa</h2>
      <div className="flex flex-wrap gap-2">
        {alumno && <Boton onClick={() => imprimir('alumno')}>La hoja de {alumno.nombre}</Boton>}
        <Boton variante="secundario" disabled={!marcados.length} onClick={() => imprimir('todos')}>{marcados.length ? `Una hoja por alumno (${marcados.length})` : 'Una hoja por alumno'}</Boton>
        <Boton variante="secundario" disabled={!marcados.length} onClick={() => imprimir('registro')}>Registro del grupo</Boton>
        <Boton variante="secundario" disabled={!marcados.length} onClick={() => imprimir('resumen')}>Resumen del grupo</Boton>
      </div>
      {marcados.length < alumnos.length && <p className="m-0 text-sm text-slate-700">«Una hoja por alumno» imprime solo a quienes ya tienen algo marcado.</p>}
      <AhorrarTinta />
    </section>
  );
}
