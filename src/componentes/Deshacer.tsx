import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

type Volver = () => void | Promise<unknown>;
type Pedido = { n: number; texto: string; volver: Volver };
type Contexto = { ofrecer: (texto: string, volver: Volver) => number; cerrar: (n: number) => void };

const Ctx = createContext<Contexto>({ ofrecer: () => 0, cerrar: () => {} });
const SEGUNDOS = 12;

/** Aviso después de borrar algo (abajo; en el celular, arriba, para no tapar los botones fijos): «Se eliminó… · Deshacer». Se va solo a los pocos segundos. */
export function DeshacerProvider({ children }: { children: ReactNode }) {
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [quieto, setQuieto] = useState(false);
  const contador = useRef(0);

  const ofrecer = useCallback((texto: string, volver: Volver) => {
    const n = ++contador.current;
    setQuieto(false);
    setPedido({ n, texto, volver });
    return n;
  }, []);
  const cerrar = useCallback((n: number) => setPedido((p) => (p?.n === n ? null : p)), []);
  const valor = useMemo(() => ({ ofrecer, cerrar }), [ofrecer, cerrar]);

  // Mientras se está encima (o con el foco en el botón) no se cierra.
  useEffect(() => {
    if (!pedido || quieto) return;
    const t = window.setTimeout(() => cerrar(pedido.n), SEGUNDOS * 1000);
    return () => window.clearTimeout(t);
  }, [pedido, quieto, cerrar]);

  return (
    <Ctx.Provider value={valor}>
      {children}
      <div role="status" className="no-imprimir pointer-events-none fixed inset-x-0 top-[4.75rem] z-40 flex justify-center px-3 lg:top-auto lg:bottom-24">
        {pedido && (
          <div
            onMouseEnter={() => setQuieto(true)}
            onMouseLeave={() => setQuieto(false)}
            onFocus={() => setQuieto(true)}
            onBlur={() => setQuieto(false)}
            className="pointer-events-auto flex max-w-xl items-center gap-2 rounded-[18px] bg-[#1b1840] py-1.5 pr-2 pl-5 text-sm font-semibold text-white shadow-elevada"
          >
            <span className="min-w-0 py-1.5">{pedido.texto}</span>
            <button
              type="button"
              onClick={() => {
                cerrar(pedido.n);
                void pedido.volver();
              }}
              className="min-h-11 shrink-0 rounded-full px-3 font-extrabold text-amarillo-400 underline underline-offset-4 hover:bg-white/10"
            >
              Deshacer
            </button>
            <button type="button" onClick={() => cerrar(pedido.n)} aria-label="Cerrar el aviso" className="flex h-11 w-9 shrink-0 items-center justify-center rounded-full text-white/80 hover:bg-white/10">✕</button>
          </div>
        )}
      </div>
    </Ctx.Provider>
  );
}

/** Ofrece deshacer algo que ya quedó guardado (sirve aunque se cambie de pantalla). */
export const useDeshacer = () => useContext(Ctx).ofrecer;

/** Ofrece deshacer algo de la pantalla abierta: al salir de ella, el aviso se cierra. */
export function useDeshacerAca() {
  const { ofrecer, cerrar } = useContext(Ctx);
  const ultimo = useRef(0);
  useEffect(() => () => cerrar(ultimo.current), [cerrar]);
  return useCallback((texto: string, volver: Volver) => void (ultimo.current = ofrecer(texto, volver)), [ofrecer]);
}

/** Vuelve a poner un elemento en el lugar que ocupaba. */
export const reponer = <T extends { id: string }>(lista: T[], item: T, lugar: number) => (lista.some((x) => x.id === item.id) ? lista : [...lista.slice(0, lugar), item, ...lista.slice(lugar)]);
