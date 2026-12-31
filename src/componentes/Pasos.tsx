import { Icono } from './Iconos';

/** Los pasos de un asistente, siempre a la vista: listo (verde), el de ahora (amarillo) y los que faltan (blanco). */
export function Pasos({
  pasos,
  actual,
  onIr,
  puedeIr = () => true,
  hecho = (i) => i < actual,
}: {
  pasos: { titulo: string; pregunta: string; /** Una ayuda corta debajo del nombre. */ nota?: string }[];
  actual: number;
  onIr: (i: number) => void;
  puedeIr?: (i: number) => boolean;
  hecho?: (i: number) => boolean;
}) {
  return (
    <nav aria-label="Pasos" className="no-imprimir">
      <ol className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3 xl:flex">
        {pasos.map((p, i) => {
          const listo = hecho(i), esActual = i === actual;
          return (
            <li key={p.titulo} className="min-w-0 xl:flex-1">
              <button
                type="button"
                onClick={() => onIr(i)}
                aria-current={esActual ? 'step' : undefined}
                title={p.pregunta}
                disabled={!puedeIr(i)}
                className={`flex min-h-12 w-full items-center gap-2 rounded-[12px] border-2 border-slate-900 px-3 py-2 text-left text-[14px] leading-tight font-bold disabled:cursor-not-allowed disabled:text-slate-500 sm:text-[15px] ${
                  esActual ? 'bg-sol text-tinta' : listo ? 'bg-pasto text-tinta' : 'bg-white text-slate-900 enabled:hover:bg-slate-100'
                }`}
              >
                <span className="min-w-0 flex-1">
                  {i + 1}. {p.titulo}
                  {p.nota && <span className="mt-0.5 block text-[12px] font-semibold">{p.nota}</span>}
                </span>
                {listo && <Icono nombre="check" tamano={16} grosor={2.8} className="shrink-0" />}
                {listo && <span className="sr-only">(listo)</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
