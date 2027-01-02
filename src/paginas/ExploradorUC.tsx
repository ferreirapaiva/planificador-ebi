import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { cesDe, type Contenido, type CriterioLogro, type GradoUC, type UnidadCurricular } from '../datos/esquema';
import { useGrupos } from '../datos/grupos';
import { PROGRAMAS, colorEspacio, normalizar } from '../datos/programas';
import { nombreGrado, nombresGrados, palabraGrado } from '../datos/grados';

type Vista = number | 'comparar';
type Filtros = { eje: string | null; ce: string | null; texto: string };

const coincide = (texto: string, q: string) => !q || normalizar(texto).includes(q);
const contenidoCoincide = (c: Contenido, q: string): boolean =>
  coincide(c.texto, q) ||
  (c.profundizacion ?? []).some((p) => coincide(p, q)) ||
  (c.subitems ?? []).some((s) => contenidoCoincide(s, q));
const contenidoTieneCE = (c: Contenido, ce: string): boolean =>
  !!c.ceVinculadas?.includes(ce) || (c.subitems ?? []).some((s) => contenidoTieneCE(s, ce));

function EtiquetasCE({ ces, uc }: { ces: string[]; uc: UnidadCurricular }) {
  return (
    <span className="inline-flex flex-wrap gap-1 align-middle">
      {ces.map((ce) => (
        <span
          key={ce}
          title={uc.competenciasEspecificas.find((c) => c.codigo === ce)?.texto}
          className="rounded bg-blue-100 px-1.5 py-0.5 text-xs font-bold text-blue-800"
        >
          {ce}
        </span>
      ))}
    </span>
  );
}

function Chip({ activo, onClick, children, title }: { activo: boolean; onClick: () => void; children: React.ReactNode; title?: string }) {
  return (
    <button
      type="button"
      title={title}
      aria-pressed={activo}
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-sm font-medium transition ${
        activo ? 'border-slate-900 bg-sol text-tinta' : 'border-slate-900 bg-white text-slate-900 hover:bg-slate-100'
      }`}
    >
      {children}
    </button>
  );
}

function ListaContenidos({ items, uc }: { items: Contenido[]; uc: UnidadCurricular }) {
  return (
    <ul className="ml-5 list-disc space-y-1 text-slate-700">
      {items.map((c) => (
        <li key={c.id}>
          {c.texto} {c.ceVinculadas && <EtiquetasCE ces={c.ceVinculadas} uc={uc} />}
          {c.profundizacion && (
            <p className="text-sm text-slate-600">
              <span className="font-medium">Para profundizar:</span> {c.profundizacion.join(' · ')}
            </p>
          )}
          {c.subitems && <ListaContenidos items={c.subitems} uc={uc} />}
        </li>
      ))}
    </ul>
  );
}

/** Agrupa criterios por su conjunto de competencias, en el orden de las CE del programa. */
function agruparCriterios(uc: UnidadCurricular, criterios: CriterioLogro[]) {
  const orden = (ce: string) => uc.competenciasEspecificas.findIndex((c) => c.codigo === ce);
  const grupos = new Map<string, { ces: string[]; items: CriterioLogro[] }>();
  for (const c of criterios) {
    const ces = cesDe(c);
    const clave = ces.join('|');
    if (!grupos.has(clave)) grupos.set(clave, { ces, items: [] });
    grupos.get(clave)!.items.push(c);
  }
  return [...grupos.values()].sort((a, b) => orden(a.ces[0]) - orden(b.ces[0]));
}

function PanelGrado({ uc, grado, f }: { uc: UnidadCurricular; grado: GradoUC; f: Filtros }) {
  const q = normalizar(f.texto.trim());
  const bloques = grado.bloques
    .filter((b) => !f.eje || b.eje === f.eje)
    .map((b) => {
      // Si el bloque no tiene competencias propias, el filtro por CE se aplica a cada contenido.
      const porCE = !f.ce || b.ceVinculadas.includes(f.ce) ? b.contenidos : b.contenidos.filter((c) => contenidoTieneCE(c, f.ce!));
      const visibles = coincide(b.titulo, q) ? porCE : porCE.filter((c) => contenidoCoincide(c, q));
      return { ...b, contenidos: visibles };
    })
    .filter((b) => b.contenidos.length);
  const criterios = grado.criteriosLogro.filter((c) => (!f.ce || cesDe(c).includes(f.ce)) && coincide(c.texto, q));
  const grupos = agruparCriterios(uc, criterios);

  return (
    <div className="space-y-6">
      <section>
        <h3 className="mb-3 text-[21px] font-extrabold text-slate-900">
          Contenidos específicos de {nombreGrado(grado.grado)} <span className="text-sm font-normal text-slate-500">({bloques.length})</span>
        </h3>
        {bloques.length === 0 && <p className="text-sm text-slate-500">Ningún contenido coincide con los filtros.</p>}
        <div className="space-y-3">
          {bloques.map((b) => (
            <article
              key={b.id}
              className={`rounded-[14px] border-2 p-4 ${b.transversal ? 'border-dashed border-slate-900 bg-slate-50' : 'border-slate-900 bg-white'}`}
            >
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <h4 className="font-semibold uppercase tracking-wide text-slate-800">{b.titulo}</h4>
                {b.eje && b.eje !== b.titulo && <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">Eje {b.eje}</span>}
                {b.contenidoEstructurante && b.contenidoEstructurante !== b.titulo && (
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{b.contenidoEstructurante}</span>
                )}
                {b.transversal && <span className="rounded-[6px] bg-lila px-2 py-0.5 text-xs font-bold text-tinta">Transversal</span>}
                {b.ceVinculadas.length > 0 && (
                  <span className="ml-auto">
                    <EtiquetasCE ces={b.ceVinculadas} uc={uc} />
                  </span>
                )}
              </div>
              {b.conceptosClave && <p className="mb-2 text-xs text-slate-500">Conceptos clave: {b.conceptosClave.join(' · ')}</p>}
              <ListaContenidos items={b.contenidos} uc={uc} />
            </article>
          ))}
        </div>
      </section>
      <section>
        <h3 className="mb-3 text-[21px] font-extrabold text-slate-900">
          Criterios de logro de {nombreGrado(grado.grado)} <span className="text-sm font-normal text-slate-500">({criterios.length})</span>
        </h3>
        {grupos.length === 0 && <p className="text-sm text-slate-500">Ningún criterio coincide con los filtros.</p>}
        <div className="space-y-3">
          {grupos.map(({ ces, items }) => (
            <article key={ces.join('|')} className="rounded-[16px] border-[1.5px] border-slate-900 bg-white p-4">
              <h4 className="mb-2 text-sm text-slate-600">
                <EtiquetasCE ces={ces} uc={uc} />{' '}
                {ces.length === 1 && uc.competenciasEspecificas.find((c) => c.codigo === ces[0])?.texto}
              </h4>
              <ul className="ml-5 list-disc space-y-1 text-slate-700">
                {items.map((c) => <li key={c.id}>{c.texto}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>
      <p className="text-xs text-slate-400">
        Fuente: {grado.fuente.archivo}, págs. {grado.fuente.paginas.join(', ')}
      </p>
    </div>
  );
}

export function ExploradorUC() {
  const { ucId } = useParams();
  // La key reinicia filtros y grado al cambiar de programa.
  return <Explorador key={ucId} ucId={ucId} />;
}

function Explorador({ ucId }: { ucId?: string }) {
  const uc = PROGRAMAS.find((p) => p.id === ucId);
  // Se abre en el grado del grupo con el que se trabaja; después manda lo que se toque.
  const { grupos, activo } = useGrupos();
  const delGrupo = (activo ?? (grupos.length === 1 ? grupos[0] : null))?.grados;
  const [elegida, setVista] = useState<Vista | null>(null);
  const vista: Vista = elegida ?? uc?.grados.find((g) => delGrupo?.includes(g.grado))?.grado ?? uc?.grados[0]?.grado ?? 3;
  const [f, setF] = useState<Filtros>({ eje: null, ce: null, texto: '' });
  const [verCE, setVerCE] = useState(false);
  const grados = useMemo(() => uc?.grados ?? [], [uc]);

  if (!uc) {
    return (
      <p>
        Programa no encontrado. <Link className="text-blue-700 underline" to="/programas">Volver a programas</Link>
      </p>
    );
  }
  const color = colorEspacio(uc.espacio);
  const visibles = vista === 'comparar' ? grados : grados.filter((g) => g.grado === vista);

  return (
    <div className="space-y-5">
      <nav className="text-sm text-slate-500">
        <Link to="/programas" className="hover:underline">Programas</Link> › {uc.nombre}
      </nav>

      <header className={`rounded-2xl border p-5 ${color.suave}`}>
        <p className="text-xs font-semibold uppercase tracking-wide opacity-75">Espacio {uc.espacio} · Tramo {uc.tramo}</p>
        <h1 className="text-3xl font-bold">{uc.nombre}</h1>
        <p className="mt-2 max-w-3xl text-sm opacity-90">{uc.justificacion}</p>
      </header>

      {!uc.revisado && (
        <div role="note" className="rounded-[14px] bg-amarillo-50 p-4 text-sm text-amarillo-800">
          <strong>Programa en revisión.</strong> Los datos se cargaron desde el PDF y falta compararlos con el original.
          {uc.notasRevision.length > 0 && (
            <ul className="ml-5 mt-1 list-disc">
              {uc.notasRevision.map((n) => <li key={n}>{n}</li>)}
            </ul>
          )}
        </div>
      )}

      <section className="rounded-[16px] border-[1.5px] border-slate-900 bg-white">
        <button
          type="button"
          onClick={() => setVerCE(!verCE)}
          aria-expanded={verCE}
          className="flex w-full items-center justify-between p-4 text-left font-semibold text-slate-900"
        >
          Competencias específicas ({uc.competenciasEspecificas.length})
          <span aria-hidden>{verCE ? '▲' : '▼'}</span>
        </button>
        {verCE && (
          <ul className="space-y-3 border-t border-slate-100 p-4">
            {uc.competenciasEspecificas.map((ce) => (
              <li key={ce.codigo}>
                <p className="text-slate-800">
                  <span className="mr-1 rounded bg-blue-100 px-1.5 py-0.5 text-sm font-bold text-blue-800">{ce.codigo}</span>
                  {ce.texto}
                </p>
                <p className="mt-1 text-xs text-slate-500">Contribuye a: {ce.competenciasMCN.join(', ')}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="sticky top-0 z-10 space-y-3 rounded-[16px] border-[1.5px] border-slate-900 bg-white/95 p-4 shadow-sm backdrop-blur">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-slate-600">{palabraGrado(grados.map((g) => g.grado))}:</span>
          {grados.map((g) => (
            <Chip key={g.grado} activo={vista === g.grado} onClick={() => setVista(g.grado)}>{nombreGrado(g.grado)}</Chip>
          ))}
          <Chip activo={vista === 'comparar'} onClick={() => setVista('comparar')}>Comparar {nombresGrados(grados.map((g) => g.grado))}</Chip>
          <input
            type="search"
            value={f.texto}
            onChange={(e) => setF({ ...f, texto: e.target.value })}
            placeholder="Buscar (ej.: fracciones, ángulo…)"
            aria-label="Buscar en el programa"
            className="ml-auto min-w-56 flex-1 min-h-11 rounded-[12px] border-[1.5px] border-slate-900 bg-white px-3.5 text-[15px] sm:flex-none"
          />
        </div>
        {uc.ejes.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-slate-600">Eje:</span>
            <Chip activo={!f.eje} onClick={() => setF({ ...f, eje: null })}>Todos</Chip>
            {uc.ejes.map((e) => (
              <Chip key={e} activo={f.eje === e} onClick={() => setF({ ...f, eje: f.eje === e ? null : e })}>{e}</Chip>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-slate-600">Competencia:</span>
          <Chip activo={!f.ce} onClick={() => setF({ ...f, ce: null })}>Todas</Chip>
          {uc.competenciasEspecificas.map((ce) => (
            <Chip key={ce.codigo} title={ce.texto} activo={f.ce === ce.codigo} onClick={() => setF({ ...f, ce: f.ce === ce.codigo ? null : ce.codigo })}>
              {ce.codigo}
            </Chip>
          ))}
        </div>
      </div>

      <div className={vista === 'comparar' ? `grid gap-6 ${grados.length > 2 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}` : ''}>
        {visibles.map((g) => (
          <PanelGrado key={g.grado} uc={uc} grado={g} f={f} />
        ))}
      </div>
    </div>
  );
}
