import { useLiveQuery } from 'dexie-react-hooks';
import { useDeshacer } from '../componentes/Deshacer';
import { anotarPaginas, porResponder, useAvanceCuaderno, type EstadoPagina } from '../datos/avanceCuaderno';
import { buscarPagina, textoPaginas } from '../datos/cuaderno';
import { db, type Grupo } from '../datos/db';
import { perteneceAlGrupo } from '../datos/grupos';
import { hoyIso, nombreDia } from '../datos/planSemanal';
import { claveGrupo } from '../datos/seguimiento';
import { ESTADOS, SECUNDARIO } from './comun';

/** Cuando pasó una clase con páginas del cuaderno: «¿Hicieron la página 19?». Nada se marca sin que se conteste. */
export function PreguntaCuaderno({ grupo }: { grupo: Grupo | null }) {
  const clave = claveGrupo(grupo);
  const avances = useAvanceCuaderno(clave);
  const planes = useLiveQuery(() => db.planesSemanales.toArray(), []);
  const deshacer = useDeshacer();
  if (!avances || !planes) return null;
  const lista = porResponder(planes.filter((p) => perteneceAlGrupo(p, grupo)), avances, hoyIso(), new Date().toTimeString().slice(0, 5));
  const x = lista[0];
  if (!x) return null;
  const varias = x.paginas.length > 1 || (buscarPagina(x.paginas[0])?.cuantas ?? 1) > 1;
  const responder = async (estado: EstadoPagina) => {
    const volver = await anotarPaginas(clave, x.paginas, { estado, fecha: x.fecha });
    const t = textoPaginas(x.paginas).replace('pág.', varias ? 'Páginas' : 'Página');
    deshacer(estado === 'falta' ? `${t}: ${varias ? 'siguen' : 'sigue'} como «Falta».` : `${t}: «${ESTADOS[estado].texto}».`, volver);
  };
  return (
    <section aria-label="Cuaderno de lectura" className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-[14px] border-2 border-slate-900 bg-white px-[18px] py-3.5">
      <div className="min-w-0 flex-[1_1_18rem]">
        <h2 className="m-0 text-[17px] font-bold text-slate-900">¿Hicieron {varias ? 'las páginas' : 'la página'} {textoPaginas(x.paginas).replace('pág. ', '')} del cuaderno?</h2>
        <p className="m-0 mt-0.5 text-[15px] text-slate-700">
          {nombreDia(x.fecha)}: {x.paginas.map((id) => buscarPagina(id)!.titulo).join('; ')}.{lista.length > 1 && ` Después, ${lista.length - 1} ${lista.length === 2 ? 'día' : 'días'} más.`}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => responder('hecha')} className={SECUNDARIO}>Sí, {varias ? 'hechas' : 'hecha'}</button>
        <button type="button" onClick={() => responder('retomar')} className={SECUNDARIO}>Hay que retomar</button>
        <button type="button" onClick={() => responder('falta')} className={SECUNDARIO}>Todavía no</button>
      </div>
    </section>
  );
}
