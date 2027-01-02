import { nombresGrados, sonInicial } from '../datos/grados';
import { TRAMOS } from '../datos/programas';
import { Pildora } from './ui';

const iguales = (a: number[], b: readonly number[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/** Grupos con más de un grado del tramo: los que están seguidos y, si son tres, todos juntos. */
const combinaciones = (grados: readonly number[]) => {
  const pares = grados.slice(1).map((g, i) => [grados[i], g]);
  return grados.length > 2 ? [...pares, [...grados]] : pares;
};

/** Inicial y los grados de 1.º a 6.º agrupados por tramo, con las opciones multigrado de cada tramo. */
export function SelectorGrado({ grados, onCambio }: { grados: number[]; onCambio: (grados: number[]) => void }) {
  return (
    <div className="flex flex-col gap-3">
      {TRAMOS.map((t) => (
        <div key={t.tramo} className="flex flex-wrap items-center gap-2">
          <span className="w-20 text-xs font-bold tracking-wide text-slate-500 uppercase">Tramo {t.tramo}</span>
          {[...t.grados.map((g) => [g]), ...combinaciones(t.grados)].map((gs) => (
            <Pildora key={gs.join()} activa={iguales(grados, gs)} onClick={() => onCambio(gs)}>
              {nombresGrados(gs)}
              {gs.length > 1 && (sonInicial(gs) ? ' (multinivel)' : ' (multigrado)')}
            </Pildora>
          ))}
        </div>
      ))}
    </div>
  );
}
