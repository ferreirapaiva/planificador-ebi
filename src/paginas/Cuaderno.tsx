import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useSearchParams } from 'react-router-dom';
import { Boton, Campo } from '../componentes/ui';
import { useDeshacer } from '../componentes/Deshacer';
import { cortar, ESTADOS, Marca, PRIMARIO, SECUNDARIO } from '../cuaderno/comun';
import { LlevarASemana } from '../cuaderno/LlevarASemana';
import { PreguntaCuaderno } from '../cuaderno/PreguntaCuaderno';
import { Secuencia } from '../cuaderno/Secuencia';
import { anotarPaginas, estadoDe, resumenLectura, useAvanceCuaderno, type Avances, type EstadoPagina } from '../datos/avanceCuaderno';
import { buscarContenido } from '../datos/consultas';
import { buscarPagina, desdeHasta, hojaDePagina, LECTURAS, MOMENTOS, numeros, TIPOS_PAGINA, type PaginaCuaderno } from '../datos/cuaderno';
import { db, type Grupo } from '../datos/db';
import { perteneceAlGrupo, useGrupos } from '../datos/grupos';
import { hoyIso, nombreDia } from '../datos/planSemanal';
import { claveGrupo } from '../datos/seguimiento';

function Barra({ n, de }: { n: number; de: number }) {
  return (
    <span aria-hidden className="block h-2.5 w-full overflow-hidden rounded-full border-[1.5px] border-tinta bg-[#fff]">
      <span className="block h-full bg-tinta" style={{ width: `${(n / de) * 100}%` }} />
    </span>
  );
}

/** Lo que se sabe de una página: qué se hace, cómo va el grupo, los contenidos y qué se puede preparar. */
function Ficha({ x, grupo, avances, lugar }: { x: PaginaCuaderno; grupo: Grupo | null; avances: Avances; lugar: string }) {
  const clave = claveGrupo(grupo), a = avances.get(x.id), estado = estadoDe(avances, x.id);
  const [nota, setNota] = useState(a?.nota ?? '');
  const [llevando, setLlevando] = useState(false);
  const planes = useLiveQuery(() => db.planesSemanales.toArray(), []) ?? [];
  const enSemana = [...new Set(planes.filter((p) => perteneceAlGrupo(p, grupo)).flatMap((p) => p.dias.filter((d) => d.fecha >= hoyIso() && d.bloques.some((b) => b.cuaderno?.includes(x.id))).map((d) => d.fecha)))].sort();
  const hoja = hojaDePagina(x.id);
  const marcar = (e: EstadoPagina) => anotarPaginas(clave, [x.id], { estado: e, fecha: e !== 'falta' && estado !== 'falta' && a?.fecha ? a.fecha : hoyIso() });
  return (
    <aside aria-label="Página elegida" className={`${lugar} flex-col gap-3.5 rounded-[14px] border-2 border-slate-900 bg-white p-5 shadow-[7px_7px_0_var(--color-sol)]`}>
      <p className="m-0 text-[14px] font-bold text-blue-700">{x.cuantas > 1 ? 'Páginas' : 'Página'} {numeros(x)}{x.cursiva && ' · en letra cursiva'}</p>
      <h3 className="m-0 -mt-2 text-[24px] leading-tight font-bold text-slate-900">{x.titulo}</h3>
      <p className="m-0 text-[15px] leading-relaxed text-slate-700">{x.hace}</p>
      {llevando ? (
        <LlevarASemana pagina={x.id} grupo={grupo} onListo={() => setLlevando(false)} />
      ) : (
        <div>
          <button type="button" onClick={() => setLlevando(true)} className={`${PRIMARIO} w-full`}>Llevar a mi semana</button>
          {enSemana.length > 0 && <p className="m-0 mt-1.5 text-[14px] font-semibold text-slate-700">Ya está en tu semana: {enSemana.map((f) => nombreDia(f).toLowerCase()).join('; ')}.</p>}
        </div>
      )}
      <div role="group" aria-label="Cómo está esta página">
        <p className="m-0 mb-1.5 text-[14px] font-bold text-slate-900">¿Cómo está esta página?</p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(ESTADOS) as EstadoPagina[]).map((e) => (
            <button key={e} type="button" aria-pressed={estado === e} onClick={() => marcar(e)} className={`min-h-11 rounded-[12px] border-2 border-slate-900 px-3 text-[14px] font-bold ${estado === e ? 'bg-sol text-tinta' : 'bg-white text-slate-900 hover:bg-slate-100'}`}>{ESTADOS[e].texto}</button>
          ))}
        </div>
        {estado !== 'falta' && <div className="mt-2.5"><Campo etiqueta="Día en que la trabajaron" tipo="date" valor={a?.fecha ?? ''} onCambio={(fecha) => void anotarPaginas(clave, [x.id], { fecha })} /></div>}
      </div>
      <label className="block">
        <span className="text-[14px] font-bold text-slate-900">Mi nota</span>
        <textarea
          rows={2}
          value={nota}
          onChange={(e) => {
            setNota(e.target.value);
            void anotarPaginas(clave, [x.id], { nota: e.target.value });
          }}
          placeholder="Ej.: repetir con tarjetas"
          className="mt-1 w-full rounded-[14px] border-[1.5px] border-slate-900 bg-white px-3.5 py-2 text-[15px] text-slate-900 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
        />
      </label>
      <div>
        <p className="m-0 text-[14px] font-bold text-slate-900">Contenidos del programa</p>
        <ul className="m-0 mt-1 flex list-disc flex-col gap-1 pl-5 text-[14px] text-slate-700">
          {TIPOS_PAGINA[x.tipo].contenidos.map((id) => <li key={id}>{cortar(buscarContenido(id)!.contenido.texto)}.</li>)}
        </ul>
      </div>
      {hoja && (
        <div className="rounded-[12px] bg-slate-50 p-3">
          <p className="m-0 text-[14px] text-slate-700">Para seguir practicando: <strong className="text-slate-900">{hoja.nombre}</strong></p>
          <Link to={hoja.to} className={`${SECUNDARIO} mt-2`}>Preparar la hoja</Link>
        </div>
      )}
    </aside>
  );
}

/** Guía del cuaderno de lectura de 1.º: qué se trabaja en cada página, cómo va el grupo y una secuencia por lectura. */
export function Cuaderno() {
  const { listo, grupos, activo, elegir } = useGrupos();
  const grupo = activo ?? (grupos.length === 1 ? grupos[0] : null);
  const clave = claveGrupo(grupo);
  const avances = useAvanceCuaderno(clave);
  const [params, setParams] = useSearchParams();
  const [vista, setVista] = useState<'paginas' | 'clases'>('paginas');
  const [soloFaltan, setSoloFaltan] = useState(false);
  const deshacer = useDeshacer();
  const pedida = buscarPagina(params.get('pag') ?? '');
  useEffect(() => setSoloFaltan(false), [clave]);
  if (!listo || !avances) return null;

  // Sin una página pedida se abre la que sigue, en la primera lectura sin terminar.
  const conClases = LECTURAS.filter((l) => l.clases.length);
  const lectura = pedida?.lectura ?? conClases.find((l) => resumenLectura(l, avances).sigue) ?? conClases[0];
  const r = resumenLectura(lectura, avances);
  const pagina = lectura.paginas.find((x) => x.id === pedida?.id) ?? r.sigue ?? lectura.paginas[0];
  const abrir = (id: string) => setParams({ pag: id }, { replace: true });
  const visibles = lectura.paginas.filter((x) => !soloFaltan || estadoDe(avances, x.id) !== 'hecha' || x.id === pagina.id);
  const clases = vista === 'clases' && lectura.clases.length > 0;
  const terminar = async () => {
    const faltan = lectura.paginas.filter((x) => estadoDe(avances, x.id) === 'falta').map((x) => x.id);
    deshacer(`Quedaron como hechas las páginas que faltaban de «${lectura.nombre}».`, await anotarPaginas(clave, faltan, { estado: 'hecha', fecha: hoyIso() }));
  };

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="m-0 text-[32px] leading-[1.1] font-bold tracking-tight text-slate-900 sm:text-[40px]">Cuaderno para leer y escribir</h1>
        <p className="m-0 mt-2 max-w-[46rem] text-[16px] text-slate-600">El de <strong>1.º</strong>, de ANEP (ProLEE). Mirá qué se trabaja en cada página, llevala a tu semana y anotá cómo va tu grupo.</p>
      </header>

      {!grupo && grupos.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 rounded-[14px] border-2 border-slate-900 bg-white px-[18px] py-3.5">
          <span className="mr-1 text-[15px] font-semibold text-slate-900">Cada grupo lleva su propio avance. ¿Con cuál trabajás?</span>
          {grupos.map((g) => <Boton key={g.id} variante="secundario" onClick={() => elegir(g.id)}>{g.nombre}</Boton>)}
        </div>
      )}
      {grupo && !grupo.grados.includes(1) && <p className="m-0 rounded-[14px] bg-slate-50 px-[18px] py-3.5 text-[15px] text-slate-700">Este cuaderno es de 1.º y estás con <strong>{grupo.nombre}</strong>. Lo que marques queda en ese grupo.</p>}
      <PreguntaCuaderno grupo={grupo} />

      <div role="group" aria-label="Lecturas" className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
        {LECTURAS.map((l) => {
          const s = resumenLectura(l, avances), si = l === lectura;
          return (
            <button
              key={l.id}
              type="button"
              aria-pressed={si}
              onClick={() => abrir((s.sigue ?? l.paginas[0]).id)}
              className={`flex min-h-[124px] flex-col justify-between gap-2 rounded-[14px] border-[3px] p-3.5 text-left text-tinta ${l.color} ${si ? 'border-slate-900' : 'clase-suave border-transparent hover:border-slate-400'}`}
            >
              <span className="font-titulo text-[17px] leading-tight font-bold">{l.nombre}</span>
              <span className="flex w-full flex-col gap-1.5">
                <span className="text-[13px] font-semibold">{l.tipo}<br />{s.trabajadas ? (s.sigue ? `${s.trabajadas} de ${s.total} páginas` : 'Terminada') : `Pág. ${desdeHasta(l)}`}</span>
                <Barra n={s.trabajadas} de={s.total} />
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="mr-auto min-w-0">
          <h2 className="m-0 text-[24px] font-bold text-slate-900">{lectura.nombre}</h2>
          {lectura.letra && <p className="m-0 mt-0.5 text-[15px] text-slate-700">Letra: <strong>{lectura.letra.toLowerCase()}</strong>. Tema para investigar: <strong>{lectura.tema!.toLowerCase()}</strong>.</p>}
        </div>
        {lectura.clases.length > 0 && (
          <div role="group" aria-label="Qué ver" className="flex gap-2">
            {([['paginas', 'Página por página'], ['clases', `Secuencia de ${lectura.clases.length} clases`]] as const).map(([v, t]) => (
              <button key={v} type="button" aria-pressed={clases === (v === 'clases')} onClick={() => setVista(v)} className={`min-h-11 rounded-[12px] border-2 border-slate-900 px-3.5 text-sm font-bold ${clases === (v === 'clases') ? 'bg-sol text-tinta' : 'bg-white text-slate-900 hover:bg-slate-100'}`}>{t}</button>
            ))}
          </div>
        )}
      </div>

      {clases ? (
        <Secuencia key={lectura.id} lectura={lectura} grupo={grupo} />
      ) : (
        <>
          <section aria-label="Cómo va el grupo" className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-[14px] bg-slate-50 px-[18px] py-4">
            <div className="mr-auto min-w-0">
              <p className="m-0 text-[18px] font-bold text-slate-900">{r.trabajadas ? (r.sigue ? `Ya trabajaron ${r.trabajadas} de las ${r.total} páginas` : 'Terminaron esta lectura') : 'Todavía no empezaron esta lectura'}</p>
              <p className="m-0 mt-1 text-[15px] text-slate-700">
                {r.retomar > 0 && `${r.retomar === 1 ? 'Quedó 1' : `Quedaron ${r.retomar}`} para retomar. `}
                {r.sigue ? <>La que sigue es la <strong>página {r.sigue.id}</strong>.</> : 'Podés seguir con otra.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {r.trabajadas > 0 && <button type="button" aria-pressed={soloFaltan} onClick={() => setSoloFaltan(!soloFaltan)} className={`${SECUNDARIO} ${soloFaltan ? 'bg-sol! text-tinta!' : ''}`}>Ver solo las que faltan</button>}
              {r.sigue && <button type="button" onClick={terminar} className={SECUNDARIO}>Ya la hicimos toda</button>}
            </div>
          </section>
          <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="flex flex-col gap-6">
              {MOMENTOS.map((m) => {
                const l = visibles.filter((x) => m.tipos.includes(x.tipo));
                return l.length > 0 && (
                  <section key={m.titulo} aria-label={m.titulo}>
                    <h3 className="m-0 mb-2 text-[18px] font-bold text-slate-900">{m.titulo}</h3>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                      {l.map((x) => {
                        const si = x.id === pagina.id;
                        return (
                          <li key={x.id}>
                            <button type="button" aria-pressed={si} onClick={() => abrir(x.id)} className={`flex min-h-14 w-full items-center gap-3 rounded-[12px] border-2 border-slate-900 px-3 py-2 text-left ${si ? 'bg-sol text-tinta' : 'bg-white text-slate-900 hover:bg-slate-100'}`}>
                              <span className="font-titulo w-[4.25rem] shrink-0 text-[15px] font-bold whitespace-nowrap">{x.cuantas > 1 ? '' : 'Pág. '}{numeros(x)}</span>
                              <span className="min-w-0 flex-1 text-[16px] font-bold">{x.titulo}</span>
                              <span className={`shrink-0 text-[13px] font-semibold max-sm:hidden ${si ? '' : 'text-slate-600'}`}>{TIPOS_PAGINA[x.tipo].trabaja}</span>
                              <Marca estado={estadoDe(avances, x.id)} className="sm:w-28" />
                            </button>
                            {si && <Ficha key={clave + x.id} x={x} grupo={grupo} avances={avances} lugar="mt-2.5 mr-2 mb-3 flex lg:hidden" />}
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                );
              })}
            </div>
            <Ficha key={clave + pagina.id} x={pagina} grupo={grupo} avances={avances} lugar="hidden lg:sticky lg:top-4 lg:flex" />
          </div>
        </>
      )}
      <p className="m-0 text-[13px] text-slate-600">Esta guía acompaña al cuaderno impreso: los textos y los dibujos son de sus autores y no están en la app. La relación con los contenidos del programa y las secuencias son una propuesta de la app.</p>
    </div>
  );
}
