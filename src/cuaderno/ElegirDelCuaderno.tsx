import { useState } from 'react';
import { Link } from 'react-router-dom';
import { estadoDe, resumenLectura, useAvanceCuaderno } from '../datos/avanceCuaderno';
import { buscarPagina, conPaginas, LECTURAS, numeros, ordenarPaginas, textoPaginas } from '../datos/cuaderno';
import type { BloqueHorario } from '../datos/db';
import { Pildora } from '../componentes/ui';
import { Marca, SUBRAYADO } from './comun';

/** En una clase de Lengua del horario: elegir qué páginas del cuaderno se trabajan. */
export function ElegirDelCuaderno({ bloque, grupoKey, onCambio }: { bloque: BloqueHorario; grupoKey: string; onCambio: (b: BloqueHorario) => void }) {
  const avances = useAvanceCuaderno(grupoKey);
  const elegidas = bloque.cuaderno ?? [];
  const [abierto, setAbierto] = useState(false);
  const [lecturaId, setLectura] = useState<string | null>(null);
  // Se abre en la lectura de lo elegido o, si no, en la que el grupo está trabajando.
  const enCurso = LECTURAS.find((l) => l.id !== 'album' && l.id !== 'zorrito' && resumenLectura(l, avances).sigue) ?? LECTURAS[1];
  const lectura = LECTURAS.find((l) => l.id === lecturaId) ?? buscarPagina(elegidas[0] ?? '')?.lectura ?? enCurso;
  return (
    <div className="mt-3">
      <button
        type="button"
        aria-expanded={abierto}
        onClick={() => setAbierto(!abierto)}
        className={`flex min-h-11 w-full items-center gap-3 rounded-[14px] border-2 border-slate-900 px-3.5 py-2 text-left text-[15px] font-bold ${abierto ? 'bg-sol text-tinta' : 'bg-white text-slate-900 hover:bg-slate-100'}`}
      >
        <span className="min-w-0 flex-1">{elegidas.length ? `Cuaderno de lectura: ${textoPaginas(elegidas)}` : 'Elegir del cuaderno de lectura'}</span>
        <span className="shrink-0 text-[13px]">{abierto ? 'Cerrar ▴' : 'Ver ▾'}</span>
      </button>
      {abierto && (
        <div className="mt-2 rounded-[14px] border-2 border-slate-900 bg-white p-3">
          <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Lectura">
            {LECTURAS.map((l) => <Pildora key={l.id} activa={l === lectura} onClick={() => setLectura(l.id)}>{l.nombre}</Pildora>)}
          </div>
          <p className="m-0 mb-2 text-[14px] text-slate-700">Tocá una página o más. La actividad, los contenidos y los materiales se completan solos.</p>
          <ul className="m-0 flex max-h-[50vh] list-none flex-col gap-1.5 overflow-y-auto p-1">
            {lectura.paginas.map((x) => {
              const si = elegidas.includes(x.id);
              return (
                <li key={x.id}>
                  <button
                    type="button"
                    aria-pressed={si}
                    onClick={() => onCambio(conPaginas(bloque, si ? elegidas.filter((y) => y !== x.id) : ordenarPaginas([...elegidas, x.id])))}
                    className={`flex min-h-12 w-full items-center gap-3 rounded-[12px] border-2 border-slate-900 px-3 py-1.5 text-left ${si ? 'bg-sol text-tinta' : 'bg-white text-slate-900 hover:bg-slate-100'}`}
                  >
                    <span className="font-titulo w-[4.25rem] shrink-0 text-[14px] font-bold whitespace-nowrap">{x.cuantas > 1 ? '' : 'Pág. '}{numeros(x)}</span>
                    <span className="min-w-0 flex-1 text-[15px] font-bold">{x.titulo}</span>
                    {estadoDe(avances, x.id) !== 'falta' && <Marca estado={estadoDe(avances, x.id)} />}
                  </button>
                </li>
              );
            })}
          </ul>
          <Link to={`/cuaderno?pag=${elegidas[0] ?? lectura.paginas[0].id}`} className={`${SUBRAYADO} mt-1 text-[14px]`}>Ver qué se trabaja en cada página</Link>
        </div>
      )}
    </div>
  );
}
