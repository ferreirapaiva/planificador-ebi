import { useState } from 'react';
import { alternar } from '../asistente/tipos';
import { Pildora, TarjetaCasilla } from '../componentes/ui';
import { buscarContenido } from '../datos/consultas';
import type { BloqueHorario } from '../datos/db';
import { baseUC, GRADOS, normalizar, programasDeGrados, UC_BASE } from '../datos/programas';
import { nombreGrado, nombresGrados } from '../datos/grados';

type Props = { bloque: BloqueHorario; onCambio: (b: BloqueHorario) => void };

const CAMPO = 'mt-1 block min-h-11 w-full min-w-0 rounded-[14px] border-[1.5px] border-slate-900 bg-white px-3.5 text-[15px] text-slate-900 focus:border-blue-500 focus:outline-none';
const OTRA = '__otra';

/** Las unidades curriculares que nombra el área. Las clases traídas pueden decir varias: «Historia / Geografía». */
const basesDe = (area: string) => {
  const nombres = area.split(' / ').map((a) => normalizar(a.trim()));
  return UC_BASE.filter((u) => nombres.includes(normalizar(u.nombre)));
};

/**
 * Área del momento: una lista del teléfono o de la computadora, y un lugar para escribir otra.
 * No se usa la lista de sugerencias del navegador porque en algunos celulares no se despliega.
 */
export function CampoArea({ bloque, onCambio }: Props) {
  const [escribe, setEscribe] = useState(false);
  const deLista = UC_BASE.find((u) => normalizar(u.nombre) === normalizar(bloque.area.trim()));
  const otra = escribe || (!deLista && !!bloque.area.trim());
  const cambiarArea = (area: string) => {
    // Los contenidos elegidos son de un área: al cambiarla quedan solo los que siguen correspondiendo.
    const bases = basesDe(area).map((u) => u.id);
    const contenidos = bloque.contenidos?.filter((id) => bases.includes(baseUC(buscarContenido(id)?.uc.id ?? '')));
    onCambio({ ...bloque, area, ...(contenidos ? { contenidos } : {}) });
  };
  return (
    <>
      <label className="block">
        <span className="text-sm font-bold text-slate-700">Espacio</span>
        <select
          value={otra ? OTRA : (deLista?.nombre ?? '')}
          onChange={(e) => {
            setEscribe(e.target.value === OTRA);
            cambiarArea(e.target.value === OTRA ? '' : e.target.value);
          }}
          className={CAMPO}
        >
          <option value="">Elegí el espacio</option>
          {UC_BASE.map((u) => <option key={u.id} value={u.nombre}>{u.nombre}</option>)}
          <option value={OTRA}>Otro (lo escribo yo)</option>
        </select>
      </label>
      {otra && <input value={bloque.area} onChange={(e) => { setEscribe(true); onCambio({ ...bloque, area: e.target.value }); }} aria-label="Escribí el espacio" placeholder="Ej.: Educación Física" className={CAMPO} />}
    </>
  );
}

/** Los contenidos del programa para el área y el grado del grupo: se despliegan y se tocan los que se van a trabajar. */
export function ContenidosDelMomento({ bloque, grados, onCambio }: Props & { grados: number[] }) {
  const [abierto, setAbierto] = useState(false);
  const [grado, setGrado] = useState<number | null>(null);
  const bases = basesDe(bloque.area);
  const elegidos = bloque.contenidos ?? [];
  if (!bases.length && !elegidos.length) return null;
  const cambiar = (id: string, si: boolean) => onCambio({ ...bloque, contenidos: alternar(elegidos, id, si) });
  // Sin un grupo cargado no se sabe el grado: se pregunta.
  const queGrados = grados.length ? grados : grado ? [grado] : [];
  const listas = programasDeGrados(queGrados)
    .filter((uc) => bases.some((u) => u.id === baseUC(uc.id)))
    .flatMap((uc) => uc.grados.filter((g) => queGrados.includes(g.grado)).map((g) => ({ uc, g })));
  // Música, Danza, Teatro y Conciencia Corporal tienen programa solo en Inicial: en primaria no hay nada para mostrar.
  const hayPrograma = bases.length > 0 && (!queGrados.length || !grados.length || listas.length > 0);
  if (!hayPrograma && !elegidos.length) return null;
  return (
    <div className="mt-3">
      {hayPrograma && (
        <button
          type="button"
          aria-expanded={abierto}
          onClick={() => setAbierto(!abierto)}
          className={`flex min-h-11 w-full items-center gap-3 rounded-[14px] border-2 border-slate-900 px-3.5 py-2 text-left text-[15px] font-bold ${abierto ? 'bg-sol text-tinta' : 'bg-white text-slate-900 hover:bg-slate-100'}`}
        >
          <span className="min-w-0 flex-1">Contenidos de {bases.map((u) => u.nombre).join(' y ')}{elegidos.length > 0 && ` (${elegidos.length} ${elegidos.length === 1 ? 'elegido' : 'elegidos'})`}</span>
          <span className="shrink-0 text-[13px]">{abierto ? 'Cerrar ▴' : 'Ver ▾'}</span>
        </button>
      )}
      {abierto && hayPrograma && (
        <div className="mt-2 rounded-[14px] border-2 border-slate-900 bg-white p-3">
          {!grados.length && (
            <div className="mb-3 flex flex-wrap items-center gap-2" role="group" aria-label="Nivel o grado">
              <span className="text-sm font-bold text-slate-700">¿De qué nivel o grado?</span>
              {GRADOS.map((g) => <Pildora key={g} activa={g === grado} onClick={() => setGrado(g)}>{nombreGrado(g)}</Pildora>)}
            </div>
          )}
          {queGrados.length > 0 && !listas.length && <p className="m-0 text-[15px] text-slate-700">Este espacio no tiene programa cargado para {nombresGrados(queGrados)}.</p>}
          {listas.length > 0 && (
            <div className="flex max-h-[60vh] flex-col gap-5 overflow-y-auto p-1">
              {listas.map(({ uc, g }) => (
                <div key={uc.id + g.grado} className="flex flex-col gap-4">
                  {listas.length > 1 && <p className="m-0 text-[17px] font-bold text-slate-900">{uc.nombre}, {nombreGrado(g.grado)}</p>}
                  {g.bloques.map((b) => (
                    <div key={b.id}>
                      <p className="m-0 mb-2 text-[15px] font-bold text-slate-900">{b.titulo}</p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {b.contenidos.map((c) => (
                          <TarjetaCasilla key={c.id} marcada={elegidos.includes(c.id)} onCambio={(v) => cambiar(c.id, v)}>
                            {c.texto}
                            {c.subitems && <span className="mt-1 block text-[13px] text-slate-600">{c.subitems.map((s) => s.texto.replace(/\.$/, '')).join('; ')}</span>}
                          </TarjetaCasilla>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {!abierto && elegidos.length > 0 && (
        <ul aria-label="Contenidos elegidos" className="m-0 mt-2 flex list-none flex-col gap-1.5 p-0">
          {elegidos.map((id) => {
            const r = buscarContenido(id);
            return r && (
              <li key={id} className="flex items-center gap-2 rounded-[12px] bg-sol py-1 pr-1 pl-3 text-[14px] leading-snug font-semibold text-tinta">
                <span className="min-w-0 flex-1 break-words">{r.contenido.texto}{!!grados.length && !grados.includes(r.grado) && ` (${nombreGrado(r.grado)})`}</span>
                <button type="button" onClick={() => cambiar(id, false)} aria-label={`Quitar el contenido ${r.contenido.texto}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-black/10">✕</button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
