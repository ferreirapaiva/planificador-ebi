import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fechaCorta } from '../datos/aula';
import { useAvanceCuaderno, type Avances } from '../datos/avanceCuaderno';
import { numeros } from '../datos/cuaderno';
import type { MarcaLectura } from '../datos/db';
import { ASPECTOS, historial, hojaPara, marcarLectura, NIVELES_LECTURA, nivelLectura, paginaPara, paraReforzar, PARTES_LECTURA, useMarcasLectura, type Aspecto, type NivelLectura } from '../datos/lectoescritura';
import { hoyIso } from '../datos/planSemanal';
import { adaptacionesHoja, usePTPs } from '../datos/ptp';
import { useDeshacer } from '../componentes/Deshacer';
import { Aviso, Boton, Pildora } from '../componentes/ui';
import { SUBRAYADO } from '../cuaderno/comun';
import { CLASE_FECHA, CLASE_SELECT, type ContextoClase } from './comun';

const CAJA = 'rounded-[14px] border-2 border-slate-900 bg-white';
const VISTAS = [{ id: 'anotar', nombre: 'Anotar' }, { id: 'alumno', nombre: 'Por alumno' }, { id: 'reforzar', nombre: 'Para reforzar' }] as const;

/** Los tres niveles, con palabras. Tocar de nuevo el elegido lo saca. */
function Niveles({ de, elegido, onElegir }: { de: string; elegido?: NivelLectura; onElegir: (n: NivelLectura) => void }) {
  return (
    <div role="group" aria-label={de} className="grid min-w-0 grid-cols-3 gap-1.5">
      {NIVELES_LECTURA.map((n) => (
        <button key={n.id} type="button" aria-pressed={elegido === n.id} title={n.significa} onClick={() => onElegir(n.id)}
          className={`min-h-11 rounded-[12px] border-2 border-slate-900 px-1.5 text-[13px] leading-tight font-bold sm:px-3 sm:text-sm ${elegido === n.id ? n.color : 'bg-white text-slate-900 hover:bg-slate-100'}`}>
          {n.nombre}
        </button>
      ))}
    </div>
  );
}
const Nivel = ({ nivel }: { nivel: NivelLectura }) => <span className={`inline-block shrink-0 rounded-[8px] border-2 border-slate-900 px-2 py-0.5 text-[13px] font-bold ${nivelLectura(nivel).color}`}>{nivelLectura(nivel).nombre}</span>;

/** Con qué seguir: una página del cuaderno (en 1.º) y una hoja con el nombre puesto. */
function Seguir({ aspecto, nombre, nivel, adapt, avances, cuaderno }: { aspecto: Aspecto; nombre: string; nivel: NivelLectura; adapt: string[]; avances: Avances | undefined; cuaderno: boolean }) {
  const pag = cuaderno ? paginaPara(aspecto, avances) : undefined;
  return (
    <span className="flex flex-wrap gap-x-5">
      {pag && <Link to={`/cuaderno?pag=${pag.pagina.id}`} className={SUBRAYADO}>Cuaderno, pág. {numeros(pag.pagina)}: {pag.pagina.titulo} ({pag.motivo})</Link>}
      <Link to={hojaPara(aspecto, nombre, nivel, adapt)} aria-label={`Hoja «${aspecto.hoja.nombre}» para ${nombre}`} className={SUBRAYADO}>Hoja: {aspecto.hoja.nombre}</Link>
    </span>
  );
}

type Datos = Pick<ContextoClase, 'grupoKey' | 'alumnos'> & { marcas: MarcaLectura[]; avances: Avances | undefined; cuaderno: boolean; adaptDe: (alumnoId: string) => string[] };

function Anotar({ grupoKey, alumnos, marcas, onAlumno }: Datos & { onAlumno: (id: string) => void }) {
  const [params, setParams] = useSearchParams();
  const [fecha, setFecha] = useState(hoyIso);
  const deshacer = useDeshacer();
  const aspecto = ASPECTOS.find((a) => a.id === params.get('que')) ?? ASPECTOS[0];
  const delDia = (id: string) => historial(marcas, id, aspecto.id).find((m) => m.fecha === fecha);
  const sin = alumnos.filter((a) => !delDia(a.id));
  return (
    <div className="flex flex-col gap-4">
      <section className={`${CAJA} flex flex-col gap-3 p-4`}>
        <div className="flex flex-wrap items-end gap-3">
          <label className="block min-w-0 flex-[1_1_16rem]">
            <span className="text-sm font-bold text-slate-700">Qué miraste</span>
            <select value={aspecto.id} onChange={(e) => setParams({ ver: 'lectura', que: e.target.value }, { replace: true })} className={`mt-1 block w-full ${CLASE_SELECT}`}>
              {PARTES_LECTURA.map((p) => <optgroup key={p} label={p}>{ASPECTOS.filter((a) => a.parte === p).map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}</optgroup>)}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-bold text-slate-700">Qué día</span>
            <input type="date" value={fecha} max={hoyIso()} onChange={(e) => e.target.value && setFecha(e.target.value)} className={`mt-1 block ${CLASE_FECHA}`} />
          </label>
        </div>
        <p className="m-0 text-[15px] text-slate-700">{aspecto.mirar}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Boton variante="secundario" disabled={!sin.length} onClick={async () => deshacer(`Se anotó «Sin ayuda» a ${sin.length}.`, await marcarLectura(grupoKey, sin.map((a) => a.id), aspecto.id, fecha, { nivel: 'solo' }))}>
            {sin.length ? 'Poner «Sin ayuda» a quienes faltan' : 'Ya anotaste a todo el grupo'}
          </Boton>
          <span className="text-sm text-slate-600">Después cambiás las excepciones.</span>
        </div>
      </section>
      <ul className={`${CAJA} m-0 list-none divide-y divide-slate-200 p-0`}>
        {alumnos.map((a) => {
          const hoy = delDia(a.id), antes = historial(marcas, a.id, aspecto.id).find((m) => m.fecha < fecha);
          return (
            <li key={a.id} className="grid items-center gap-x-4 gap-y-2 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
              <span className="min-w-0">
                <button type="button" onClick={() => onAlumno(a.id)} className="min-h-9 text-left text-[16px] font-bold break-words text-slate-900 underline-offset-3 hover:underline">{a.nombre}</button>
                {antes && <span className="block text-[13px] text-slate-600">Antes: {nivelLectura(antes.nivel).nombre.toLowerCase()} ({fechaCorta(antes.fecha)})</span>}
              </span>
              <Niveles de={`${a.nombre}: ${aspecto.nombre}`} elegido={hoy?.nivel} onElegir={(n) => void marcarLectura(grupoKey, [a.id], aspecto.id, fecha, hoy?.nivel === n ? null : { nivel: n })} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function PorAlumno({ grupoKey, alumnos, marcas, alumnoId, onAlumno, ...d }: Datos & { alumnoId: string | null; onAlumno: (id: string) => void }) {
  const i = Math.max(0, alumnos.findIndex((a) => a.id === alumnoId)), a = alumnos[i], hoy = hoyIso();
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-2">
        <label className="block min-w-0 flex-[1_1_100%] sm:flex-1">
          <span className="text-sm font-bold text-slate-700">Alumno</span>
          <select value={a.id} onChange={(e) => onAlumno(e.target.value)} className={`mt-1 block w-full ${CLASE_SELECT}`}>{alumnos.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}</select>
        </label>
        <Boton variante="secundario" disabled={!i} onClick={() => onAlumno(alumnos[i - 1].id)}>Anterior</Boton>
        <Boton variante="secundario" disabled={i === alumnos.length - 1} onClick={() => onAlumno(alumnos[i + 1].id)}>Siguiente</Boton>
      </div>
      {PARTES_LECTURA.map((parte) => (
        <section key={parte} className={`${CAJA} p-4`}>
          <h2 className="m-0 text-[20px] font-bold text-slate-900">{parte}</h2>
          <ul className="m-0 mt-1 list-none divide-y divide-slate-200 p-0">
            {ASPECTOS.filter((x) => x.parte === parte).map((x) => {
              const h = historial(marcas, a.id, x.id), [ultima, ...antes] = h, hoyMarca = ultima?.fecha === hoy ? ultima : undefined;
              return (
                <li key={`${a.id}${x.id}`} className="py-3">
                  <div className="grid items-center gap-x-4 gap-y-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
                    <span className="min-w-0">
                      <b className="block text-[16px] text-slate-900">{x.nombre}</b>
                      <span className="block text-[13px] text-slate-600">{ultima ? `Anotado el ${fechaCorta(ultima.fecha)}` : x.mirar}</span>
                      {antes.length > 0 && <span className="block text-[13px] text-slate-600">Antes: {antes.slice(0, 3).map((m) => `${nivelLectura(m.nivel).nombre.toLowerCase()} (${fechaCorta(m.fecha)})`).join(', ')}</span>}
                    </span>
                    <Niveles de={`${a.nombre}: ${x.nombre}`} elegido={ultima?.nivel} onElegir={(n) => void marcarLectura(grupoKey, [a.id], x.id, hoy, hoyMarca?.nivel === n ? null : { nivel: n })} />
                  </div>
                  {ultima && (
                    <input key={ultima.id} defaultValue={ultima.nota} aria-label={`Nota sobre «${x.nombre}»`} placeholder="Una nota (opcional)" onBlur={(e) => e.target.value.trim() !== ultima.nota && void marcarLectura(grupoKey, [a.id], x.id, ultima.fecha, { nota: e.target.value.trim() })} className={`mt-2 w-full ${CLASE_FECHA}`} />
                  )}
                  {ultima && ultima.nivel !== 'solo' && <Seguir aspecto={x} nombre={a.nombre} nivel={ultima.nivel} adapt={d.adaptDe(a.id)} avances={d.avances} cuaderno={d.cuaderno} />}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <p className="m-0 text-sm text-slate-600">Lo que tocás acá queda anotado con la fecha de hoy. Lo de otros días no se borra: así se ve cómo fue avanzando.</p>
    </div>
  );
}

function Reforzar({ alumnos, marcas, avances, cuaderno, adaptDe, onAlumno }: Datos & { onAlumno: (id: string) => void }) {
  const cuesta = alumnos.map((a) => ({ a, l: paraReforzar(marcas, a.id) }));
  const filas = ASPECTOS.map((aspecto) => ({ aspecto, quienes: cuesta.flatMap(({ a, l }) => l.filter((x) => x.aspecto === aspecto).map((x) => ({ a, nivel: x.marca.nivel }))) }))
    .filter((f) => f.quienes.length)
    .sort((x, y) => y.quienes.filter((q) => q.nivel === 'no').length - x.quienes.filter((q) => q.nivel === 'no').length || y.quienes.length - x.quienes.length);
  if (!filas.length) return <Aviso>{marcas.length ? 'Por ahora, todo lo que anotaste sale sin ayuda. Cuando marques «Con ayuda» o «Todavía no», acá aparece con qué seguir.' : 'Todavía no anotaste nada. Empezá por «Anotar»: cuando marques «Con ayuda» o «Todavía no», acá aparece con qué seguir.'}</Aviso>;
  return (
    <ul className="m-0 grid list-none gap-4 p-0 lg:grid-cols-2">
      {filas.map(({ aspecto, quienes }) => {
        const pag = cuaderno ? paginaPara(aspecto, avances) : undefined;
        return (
          <li key={aspecto.id} className={`${CAJA} flex min-w-0 flex-col p-4`}>
            <h2 className="m-0 text-[20px] font-bold text-slate-900">{aspecto.nombre}</h2>
            <p className="m-0 text-sm text-slate-600">{quienes.length === 1 ? 'Le cuesta a 1 alumno' : `Les cuesta a ${quienes.length} alumnos`}</p>
            {pag && <p className="m-0 mt-2 text-[15px] text-slate-700">Para hacer en grupo: <Link to={`/cuaderno?pag=${pag.pagina.id}`} className="py-2 font-semibold text-slate-900 underline underline-offset-3 hover:text-blue-700">Cuaderno, pág. {numeros(pag.pagina)}: {pag.pagina.titulo}</Link> ({pag.motivo}).</p>}
            <p className="m-0 mt-2 text-[15px] text-slate-700">Para cada uno, la hoja «{aspecto.hoja.nombre}» con su nombre:</p>
            <ul className="m-0 mt-1 list-none divide-y divide-slate-200 p-0">
              {quienes.map(({ a, nivel }) => (
                <li key={a.id} className="flex flex-wrap items-center gap-x-2.5 py-1">
                  <button type="button" onClick={() => onAlumno(a.id)} className="min-h-11 min-w-0 flex-[1_1_5rem] text-left text-[15px] font-bold break-words text-slate-900 underline-offset-3 hover:underline">{a.nombre}</button>
                  <Nivel nivel={nivel} />
                  <Link to={hojaPara(aspecto, a.nombre, nivel, adaptDe(a.id))} aria-label={`Hoja «${aspecto.hoja.nombre}» para ${a.nombre}`} className={SUBRAYADO}>Hacer la hoja</Link>
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

/** Registro de lectura y escritura: anotar rápido en clase, ver a cada alumno y saber con qué reforzar. */
export function Lectoescritura({ grupo, grupoKey, alumnos }: ContextoClase) {
  const marcas = useMarcasLectura(grupoKey), avances = useAvanceCuaderno(grupoKey), ptps = usePTPs(grupo?.id ?? '');
  const [params, setParams] = useSearchParams();
  const adaptDe = useMemo(() => (id: string) => adaptacionesHoja(ptps.find((p) => p.alumnoId === id && p.estado === 'activo')?.apoyos ?? []), [ptps]);
  const pedida = params.get('como'), vista = VISTAS.find((v) => v.id === pedida)?.id ?? (params.get('alumno') ? 'alumno' : 'anotar');
  if (!marcas) return null;
  const onAlumno = (alumno: string) => setParams({ ver: 'lectura', como: 'alumno', alumno }, { replace: vista === 'alumno' });
  const datos = { grupoKey, alumnos, marcas, avances, adaptDe, cuaderno: !!grupo?.grados.includes(1) };
  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 max-w-2xl text-slate-600">Anotá qué le sale a cada alumno al leer y al escribir. La app te sugiere con qué seguir, y lo podés usar para los juicios.</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Qué ver">
        {VISTAS.map((v) => <Pildora key={v.id} activa={vista === v.id} onClick={() => setParams({ ver: 'lectura', como: v.id })}>{v.nombre}</Pildora>)}
      </div>
      {vista === 'anotar' ? <Anotar {...datos} onAlumno={onAlumno} /> : vista === 'alumno' ? <PorAlumno {...datos} alumnoId={params.get('alumno')} onAlumno={onAlumno} /> : <Reforzar {...datos} onAlumno={onAlumno} />}
      <details className={`${CAJA} px-4 py-3 text-sm text-slate-700`}>
        <summary className="min-h-8 cursor-pointer text-[16px] font-bold text-slate-900">Qué significa cada palabra</summary>
        <dl className="m-0 mt-2 grid gap-2">
          {NIVELES_LECTURA.map((n) => <div key={n.id} className="flex flex-wrap items-center gap-x-3"><dt><Nivel nivel={n.id} /></dt><dd className="m-0">{n.significa}</dd></div>)}
        </dl>
      </details>
    </div>
  );
}
