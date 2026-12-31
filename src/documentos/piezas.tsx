import type { ReactNode } from 'react';
import { ESTILOS_DOCUMENTO, guardarAhorro, useAhorro, type Color } from './diseno';

/** Los estilos del documento y, al imprimir, el nombre y el número de cada página. */
export function EstilosDocumento({ pie = '' }: { pie?: string }) {
  const texto = pie.replace(/\s+/g, ' ').replace(/[<>]/g, '').replace(/["\\]/g, '\\$&');
  const letra = 'font: 8pt "Inter Variable", Arial, sans-serif; color: #5f6068;';
  return (
    <style>{`${ESTILOS_DOCUMENTO}
@page { size: A4; margin: 14mm 14mm 16mm; @bottom-left { content: "${texto}"; ${letra} } @bottom-right { content: "Página " counter(page) " de " counter(pages); ${letra} } }`}</style>
  );
}

/** Interruptor para que todo salga en blanco, con borde negro. Se recuerda. */
export function AhorrarTinta() {
  const ahorrar = useAhorro();
  return (
    <label className="flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700">
      <input type="checkbox" checked={ahorrar} onChange={(e) => guardarAhorro(e.target.checked)} className="h-5 w-5 accent-blue-600" /> Ahorrar tinta (sin fondos de color)
    </label>
  );
}

const lineas = (t: string) => t.split('\n').map((l) => l.trim()).filter(Boolean);

export const Parrafos = ({ texto }: { texto: string }) => (
  <>
    {lineas(texto).map((l, i) => (
      <p key={i}>{l}</p>
    ))}
  </>
);

/** Un renglón va como párrafo; varios, como lista. */
export const Lista = ({ texto }: { texto: string }) => {
  const l = lineas(texto).map((x) => x.replace(/^[-•*·]\s+/, ''));
  if (l.length < 2) return <Parrafos texto={l.join('')} />;
  return (
    <ul>
      {l.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  );
};

/** Encabezado de color con el tipo de documento, el título y hasta tres espacios. */
export function Cabecera({ tipo, titulo, chips = [], color }: { tipo: string; titulo: string; chips?: string[]; color: Color }) {
  const letra = color.sombra ? '#ffffff' : '#141413';
  return (
    <table className="doc-cabeza" style={{ background: color.fuerte, boxShadow: color.sombra ? `5pt 5pt 0 ${color.sombra}` : undefined }}>
      <tbody>
        <tr>
          <td>
            <p className="doc-tipo" style={{ color: letra }}>{tipo}</p>
            <h1 className={titulo.length > 42 ? 'doc-largo' : undefined} style={{ color: letra }}>{titulo}</h1>
          </td>
          {chips.length > 0 && (
            <td className="doc-chips">
              {chips.map((c) => (
                <p key={c}><span className="doc-chip">{c}</span></p>
              ))}
            </td>
          )}
        </tr>
      </tbody>
    </table>
  );
}

/** Los datos (docente, escuela, grupo…), de a cuatro por fila. Los vacíos no salen. */
export function Datos({ datos }: { datos: [string, string | false | undefined][] }) {
  const d = datos.filter((x): x is [string, string] => !!x[1] && !!x[1].trim());
  if (!d.length) return null;
  const porFila = d.length > 4 ? Math.ceil(d.length / 2) : d.length;
  const filas = Array.from({ length: Math.ceil(d.length / porFila) }, (_, i) => d.slice(i * porFila, (i + 1) * porFila));
  return (
    <>
      <table className="doc-datos">
        <tbody>
          {filas.map((f, i) => (
            <tr key={i}>
              {f.map(([k, v], j) => (
                <td key={k} colSpan={j === f.length - 1 && f.length < porFila ? porFila - j : undefined} style={{ width: `${100 / porFila}%` }}>
                  <p className="doc-rotulo">{k}</p>
                  <p><strong>{v}</strong></p>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

export type Recuadro = { id: string; fondo?: string; ancho?: string; contenido: ReactNode };

/** Uno o más recuadros, uno al lado del otro (en el celular, uno abajo del otro). */
export function Recuadros({ cajas, juntas = true }: { cajas: (Recuadro | false | '' | undefined | null)[]; juntas?: boolean }) {
  const c = cajas.filter((x): x is Recuadro => !!x);
  if (!c.length) return null;
  return (
    <table className={`doc-cajas${juntas ? ' doc-junta' : ''}`}>
      <tbody>
        <tr>
          {c.flatMap((x, i) => [
            ...(i ? [<td key={`${x.id}-h`} className="doc-hueco" />] : []),
            <td key={x.id} className="doc-caja" style={{ background: x.fondo, width: c.length > 1 ? x.ancho : undefined }}>{x.contenido}</td>,
          ])}
        </tr>
      </tbody>
    </table>
  );
}

/** Tarjeta con una banda de color arriba y una o más filas debajo. */
export function Tarjeta({ fondo, titulo, filas, junta = true }: { fondo: string; titulo: ReactNode; filas: ReactNode[]; junta?: boolean }) {
  return (
    <table className={`doc-tarjeta${junta ? ' doc-junta' : ''}`}>
      <tbody>
        <tr>
          <td className="doc-banda" style={{ background: fondo }}>{titulo}</td>
        </tr>
        {filas.map((f, i) => (
          <tr key={i}>
            <td className="doc-cuerpo">{f}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Columnas sin borde dentro de una tarjeta. */
export const Partes = ({ partes }: { partes: { id: string; ancho?: string; contenido: ReactNode }[] }) => (
  <table className="doc-partes">
    <tbody>
      <tr>
        {partes.map((p) => (
          <td key={p.id} style={{ width: p.ancho ?? `${100 / partes.length}%` }}>{p.contenido}</td>
        ))}
      </tr>
    </tbody>
  </table>
);

export const Cuadro = ({ hecho = false }: { hecho?: boolean }) => <span className={`doc-cuadro${hecho ? ' doc-hecho' : ''}`}>{hecho ? '☑' : '☐'}</span>;

export const Firmas = ({ quienes }: { quienes: string[] }) => (
  <table className="doc-firmas">
    <tbody>
      <tr>
        {quienes.flatMap((q, i) => [...(i ? [<td key={`${q}-h`} className="doc-hueco" />] : []), <td key={q}>{q}</td>])}
      </tr>
    </tbody>
  </table>
);
