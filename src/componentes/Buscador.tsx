import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../datos/db';
import { perteneceAlGrupo, useGrupos } from '../datos/grupos';
import { normalizar } from '../datos/programas';
import { Icono, type NombreIcono } from './Iconos';
import { ZONAS } from './secciones';

type Resultado = { to: string; titulo: string; detalle: string; icono: NombreIcono };
const SECCIONES = ZONAS.flatMap((z) => z.secciones.map((s) => ({ s, zona: z.titulo })));

/** Un solo buscador para toda la app: alumnos del grupo, secciones, planificaciones propias y hojas de actividades. */
export function Buscador() {
  const navegar = useNavigate();
  const { pathname, search } = useLocation();
  const { activo } = useGrupos();
  const id = useId();
  const caja = useRef<HTMLDivElement>(null);
  const [texto, setTexto] = useState('');
  const [abierto, setAbierto] = useState(false);
  const [marcado, setMarcado] = useState(0);
  const planificaciones = useLiveQuery(() => db.planificaciones.orderBy('modificada').reverse().toArray(), []);

  useEffect(() => {
    setTexto('');
    setAbierto(false);
  }, [pathname, search]);
  useEffect(() => {
    const afuera = (e: PointerEvent) => !caja.current?.contains(e.target as Node) && setAbierto(false);
    document.addEventListener('pointerdown', afuera);
    return () => document.removeEventListener('pointerdown', afuera);
  }, []);

  const pedido = texto.trim();
  const resultados = useMemo<Resultado[]>(() => {
    if (!pedido) return [];
    const palabras = normalizar(pedido).split(/\s+/);
    const esta = (t: string) => palabras.every((p) => normalizar(t).includes(p));
    return [
      ...(activo?.alumnos ?? []).filter((a) => esta(a.nombre)).slice(0, 4).map((a) => ({ to: `/clase?alumno=${a.id}`, titulo: a.nombre, detalle: 'De tu grupo', icono: 'grupo' as const })),
      ...SECCIONES.filter(({ s }) => esta(`${s.etiqueta} ${s.buscar ?? ''}`)).slice(0, 4).map(({ s, zona }) => ({ to: s.to, titulo: s.etiqueta, detalle: zona, icono: s.icono })),
      ...(planificaciones ?? [])
        .filter((p) => perteneceAlGrupo(p, activo) && esta(p.titulo))
        .slice(0, 4)
        .map((p) => ({ to: `/planificacion/${p.id}`, titulo: p.titulo, detalle: 'Tu planificación', icono: 'libro' as const })),
      { to: `/actividades?${new URLSearchParams({ q: pedido, c: pedido.slice(0, 80) })}`, titulo: `Hojas sobre «${pedido}»`, detalle: 'Material para imprimir', icono: 'hoja' },
    ];
  }, [pedido, planificaciones, activo]);
  const visible = abierto && resultados.length > 0;
  const actual = Math.min(marcado, resultados.length - 1);
  const ir = (r: Resultado) => {
    setTexto('');
    setAbierto(false);
    navegar(r.to);
  };
  const tecla = (e: KeyboardEvent) => {
    if (e.key === 'Escape') setAbierto(false);
    if (!visible) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setMarcado((actual + (e.key === 'ArrowDown' ? 1 : resultados.length - 1)) % resultados.length);
    }
    if (e.key === 'Enter') ir(resultados[actual]);
  };

  return (
    <div ref={caja} className="relative min-w-0 flex-1">
      <label className="flex h-12 items-center gap-3 rounded-[14px] border-2 border-slate-900 bg-white px-4 text-slate-900 shadow-[4px_4px_0_var(--color-slate-900)] focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-blue-600 lg:h-[54px]">
        <Icono nombre="buscar" className="shrink-0" />
        <input
          type="text"
          role="combobox"
          aria-label="Buscar en toda la app"
          aria-expanded={visible}
          aria-controls={`${id}-lista`}
          aria-autocomplete="list"
          aria-activedescendant={visible ? `${id}-${actual}` : undefined}
          autoComplete="off"
          enterKeyHint="search"
          value={texto}
          placeholder="¿Qué querés preparar?"
          onChange={(e) => {
            setTexto(e.target.value);
            setMarcado(0);
            setAbierto(true);
          }}
          onFocus={() => setAbierto(true)}
          onKeyDown={tecla}
          className="h-full w-full min-w-0 border-0 bg-transparent text-base font-semibold text-slate-900 placeholder:text-slate-500 outline-none!"
        />
      </label>
      {visible && (
        <ul id={`${id}-lista`} role="listbox" aria-label="Resultados" className="absolute inset-x-0 top-full z-50 m-0 mt-2.5 max-h-[60dvh] list-none overflow-y-auto rounded-[14px] border-2 border-slate-900 bg-white p-1.5">
          {resultados.map((r, i) => (
            <li
              key={r.to}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === actual}
              onPointerMove={() => setMarcado(i)}
              onClick={() => ir(r)}
              className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-[10px] px-3 py-1.5 ${i === actual ? 'bg-sol text-tinta' : 'text-slate-900'}`}
            >
              <Icono nombre={r.icono} className="shrink-0" />
              <span className="min-w-0 flex-1 text-[15px] font-bold break-words">{r.titulo}</span>
              <span className="shrink-0 text-xs font-semibold opacity-80">{r.detalle}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
