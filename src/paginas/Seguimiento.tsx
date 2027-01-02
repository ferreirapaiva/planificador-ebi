import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type Grupo } from '../datos/db';
import { useGrupos } from '../datos/grupos';
import { nombreGrado } from '../datos/grados';
import { GRADOS, PROGRAMAS } from '../datos/programas';
import { claveGrupo, marcarContenidos, progresoUC, siguienteEstado, useSeguimiento, type EstadoSeg, type FilaBloque } from '../datos/seguimiento';
import { Pildora } from '../componentes/ui';
import { Icono } from '../componentes/Iconos';

const TEXTO_ESTADO: Record<EstadoSeg | 'pendiente', string> = { pendiente: 'Sin trabajar', 'en-curso': 'En curso', dado: 'Trabajado' };
const ESTILO_ESTADO: Record<EstadoSeg | 'pendiente', string> = {
  pendiente: 'bg-white text-slate-900 hover:bg-slate-100',
  'en-curso': 'bg-sol text-tinta',
  dado: 'bg-pasto text-tinta',
};
const SUBRAYADO = 'inline-flex min-h-11 items-center text-[14px] font-semibold text-slate-900 underline underline-offset-3 hover:text-blue-700';
const fechaCorta = (iso?: string) => {
  if (!iso) return '';
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d).toLocaleDateString('es-UY', { day: 'numeric', month: 'short' });
};

function Barra({ dados, enCurso, total }: { dados: number; enCurso: number; total: number }) {
  const p = (n: number) => (total ? (n / total) * 100 : 0);
  return (
    <span className="flex h-3 w-full overflow-hidden rounded-full border-[1.5px] border-slate-900 bg-white" role="img" aria-label={`${dados} de ${total} trabajados, ${enCurso} en curso`}>
      <span className="block h-full bg-menta-500" style={{ width: `${p(dados)}%` }} />
      <span className="block h-full bg-amarillo-400" style={{ width: `${p(enCurso)}%` }} />
    </span>
  );
}

function Bloques({ bloques, ucId, grupoKey, estados, ocultarDados }: { bloques: FilaBloque[]; ucId: string; grupoKey: string; estados: ReturnType<typeof useSeguimiento>; ocultarDados: boolean }) {
  const hay = bloques.some((b) => b.contenidos.some((c) => !(ocultarDados && c.estado === 'dado')));
  if (!hay) return <p className="m-0 text-[17px] font-semibold text-slate-700">Ya trabajaste todos los contenidos de esta unidad curricular.</p>;
  return (
    <div className="flex flex-col gap-7">
      {bloques.map(({ bloque, contenidos }) => {
        const visibles = contenidos.filter((c) => !(ocultarDados && c.estado === 'dado'));
        if (!visibles.length) return null;
        const ids = contenidos.map((c) => c.contenido.id);
        return (
          <section key={bloque.id}>
            <h3 className="m-0 text-[18px] leading-snug font-bold text-slate-900">
              {bloque.eje ? `${bloque.eje}: ` : ''}
              {bloque.titulo}
              {bloque.transversal && ' (transversal)'}
            </h3>
            <div className="mb-2 flex flex-wrap gap-x-5">
              <button type="button" className={SUBRAYADO} onClick={() => marcarContenidos(grupoKey, ucId, ids, 'dado')}>Marcar todo el bloque como trabajado</button>
              {contenidos.some((c) => c.estado) && <button type="button" className={SUBRAYADO} onClick={() => marcarContenidos(grupoKey, ucId, ids, null)}>Quitar marcas</button>}
            </div>
            <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2">
              {visibles.map((c) => {
                const e = c.estado ?? 'pendiente';
                return (
                  <li key={c.contenido.id} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => marcarContenidos(grupoKey, ucId, [c.contenido.id], siguienteEstado(estados.get(c.contenido.id)?.estado))}
                      aria-label={`${c.contenido.texto}: ${TEXTO_ESTADO[e]}. Tocá para cambiar.`}
                      className={`flex h-full min-h-[84px] w-full flex-col justify-between gap-2 rounded-[14px] border-2 border-slate-900 px-3.5 py-3 text-left transition-colors ${ESTILO_ESTADO[e]}`}
                    >
                      <span className="w-full text-[15px] leading-snug font-semibold break-words">{c.contenido.texto}</span>
                      <span className="flex flex-wrap items-center gap-x-2 text-[13px] font-bold">
                        {e === 'dado' && <Icono nombre="check" tamano={14} grosor={3} />}
                        {TEXTO_ESTADO[e]}{c.fecha && e !== 'pendiente' && `, ${fechaCorta(c.fecha)}`}
                        {e === 'pendiente' && c.planificadoEn.length > 0 && (
                          <span className="font-semibold">Está en «{c.planificadoEn[0]}»{c.planificadoEn.length > 1 ? ` y ${c.planificadoEn.length - 1} más` : ''}</span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export function Seguimiento() {
  const { grupos, activo } = useGrupos();
  const [grupoId, setGrupoId] = useState(activo?.id ?? '');
  const grupo: Grupo | null = grupos.find((g) => g.id === grupoId) ?? null;
  const [grado, setGrado] = useState(grupo?.grados[0] ?? 3);
  // En la dirección va la unidad curricular abierta: al recargar se sigue en la misma.
  const [params, setParams] = useSearchParams();
  const detalle = useRef<HTMLElement>(null);
  const [ocultarDados, setOcultarDados] = useState(false);
  const estados = useSeguimiento(claveGrupo(grupo));
  const planificaciones = useLiveQuery(() => db.planificaciones.toArray(), []) ?? [];

  // Si se cambia el grupo desde la barra lateral, esta pantalla lo acompaña.
  useEffect(() => {
    setGrupoId(activo?.id ?? '');
    if (activo) setGrado(activo.grados[0] ?? 3);
  }, [activo]);

  const progresos = PROGRAMAS.map((uc) => progresoUC(uc, grado, estados, planificaciones, grupo)).filter((p): p is NonNullable<typeof p> => !!p);
  const elegida = progresos.find((p) => p.uc.id === params.get('uc')) ?? progresos[0];
  const elegir = (uc: string) => {
    setParams({ uc }, { replace: true });
    // En el celular los contenidos quedan debajo de la lista: la pantalla baja hasta ellos.
    if (window.innerWidth < 1024) window.setTimeout(() => detalle.current?.scrollIntoView({ block: 'start' }), 0);
  };
  const total = progresos.reduce((n, p) => n + p.total, 0);
  const dados = progresos.reduce((n, p) => n + p.dados, 0);
  const enCurso = progresos.reduce((n, p) => n + p.enCurso, 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[32px] leading-[1.1] font-bold tracking-tight sm:text-[40px] text-slate-900">Avance del programa</h1>
        <p className="mt-1 max-w-2xl text-slate-600">
          Marcá qué contenidos ya trabajaste con tu grupo y mirá cuánto del programa llevás en cada unidad curricular.
        </p>
      </div>

      <section className="flex flex-wrap items-end gap-4 rounded-[16px] bg-white p-5 shadow-suave sm:p-6">
        {grupos.length > 0 && (
          <label className="block min-w-48">
            <span className="text-sm font-bold text-slate-700">Grupo</span>
            <select
              value={grupoId}
              onChange={(e) => {
                setGrupoId(e.target.value);
                const g = grupos.find((x) => x.id === e.target.value);
                if (g) setGrado(g.grados[0] ?? 3);
              }}
              className="mt-1 block min-h-11 w-full rounded-[14px] border-[1.5px] border-slate-900 bg-white px-3.5 text-[15px] focus:border-blue-500 focus:outline-none"
            >
              <option value="">Sin grupo (registro general)</option>
              {grupos.map((g) => (
                <option key={g.id} value={g.id}>{g.nombre}</option>
              ))}
            </select>
          </label>
        )}
        <div>
          <span className="text-sm font-bold text-slate-700">Nivel o grado</span>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {GRADOS.map((g) => (
              <Pildora key={g} activa={grado === g} onClick={() => setGrado(g)}>{nombreGrado(g)}</Pildora>
            ))}
          </div>
        </div>
        <label className="flex cursor-pointer items-center gap-2 pb-2 text-sm font-semibold text-slate-700">
          <input type="checkbox" checked={ocultarDados} onChange={(e) => setOcultarDados(e.target.checked)} className="h-5 w-5 accent-blue-600" />
          Ocultar los ya trabajados
        </label>
        <div className="ml-auto min-w-56 flex-1">
          <p className="m-0 flex items-baseline justify-between text-sm">
            <span className="font-bold text-slate-700">En total{grupo ? ` · ${grupo.nombre}` : ''}</span>
            <span className="text-[26px] leading-none font-extrabold text-slate-900">{total ? Math.round((dados / total) * 100) : 0}%</span>
          </p>
          <div className="mt-2"><Barra dados={dados} enCurso={enCurso} total={total} /></div>
          <p className="mt-1.5 text-xs text-slate-500">{dados} de {total} contenidos trabajados · {enCurso} en curso</p>
        </div>
      </section>

      {grupos.length === 0 && (
        <p className="text-sm text-slate-600">
          Estás llevando un registro general. Si tenés varios grupos, <Link to="/grupos" className="font-bold text-blue-700 underline">cargalos</Link> para llevar el avance de cada uno por separado.
        </p>
      )}

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(260px,340px)_minmax(0,1fr)]">
        <ul aria-label="Unidades curriculares" className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-1">
          {progresos.map((p) => {
            const si = p.uc.id === elegida?.uc.id;
            return (
              <li key={p.uc.id}>
                <button
                  type="button"
                  aria-pressed={si}
                  onClick={() => elegir(p.uc.id)}
                  className={`flex min-h-[60px] w-full flex-col justify-center gap-1.5 rounded-[12px] border-2 border-slate-900 px-3.5 py-2.5 text-left ${si ? 'bg-sol text-tinta' : 'bg-white text-slate-900 hover:bg-slate-100'}`}
                >
                  <span className="flex w-full items-baseline justify-between gap-3">
                    <span className="min-w-0 text-[16px] leading-tight font-bold break-words">{p.uc.nombre}</span>
                    <span className="shrink-0 text-[14px] font-bold">{p.dados} de {p.total}</span>
                  </span>
                  <Barra dados={p.dados} enCurso={p.enCurso} total={p.total} />
                </button>
              </li>
            );
          })}
        </ul>
        {elegida && (
          <section ref={detalle} aria-labelledby="uc-elegida" className="min-w-0 scroll-mt-4">
            <h2 id="uc-elegida" className="m-0 text-[28px] leading-tight font-bold text-slate-900">{elegida.uc.nombre}</h2>
            <p className="mt-1 mb-5 text-[15px] text-slate-600">
              Tocá un contenido: primero queda en curso y después, trabajado.
              {elegida.planificados > 0 && ` ${elegida.planificados} ya ${elegida.planificados === 1 ? 'está' : 'están'} en tus planificaciones y ${elegida.planificados === 1 ? 'falta darlo' : 'falta darlos'}.`}
            </p>
            <Bloques bloques={elegida.bloques} ucId={elegida.uc.id} grupoKey={claveGrupo(grupo)} estados={estados} ocultarDados={ocultarDados} />
          </section>
        )}
      </div>
    </div>
  );
}
