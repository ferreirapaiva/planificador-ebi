import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, nuevoId, type Grupo, type HorarioFijo } from '../datos/db';
import { perteneceAlGrupo, useGrupos } from '../datos/grupos';
import { actualizarFijos, cruces, DIAS, fijosDesdeSemana, ordenarFijos, textoDias } from '../datos/horarioFijo';
import { hoyIso, sumarMinutos } from '../datos/planSemanal';
import { ESPACIOS, UC_BASE } from '../datos/programas';
import { useCalendario } from '../datos/useCalendario';
import { colorDeClase, esRutina } from '../semana/colores';
import { Aviso, Boton, Pildora } from '../componentes/ui';
import { useDeshacer } from '../componentes/Deshacer';

const CAMPO = 'mt-1 block min-h-11 w-full min-w-0 rounded-[14px] border-[1.5px] border-slate-900 bg-white px-3.5 text-[15px] text-slate-900 focus:border-blue-500 focus:outline-none';
const CAJA = 'rounded-[14px] border-2 border-slate-900 bg-white';
const RUTINAS = ['Recreo', 'Comedor', 'Merienda', 'Entrada', 'Salida'];
const CON_OTROS = ['Inglés', 'Portugués', 'Educación Física', 'Música', 'Teatro', 'Danza', 'Biblioteca', 'Computación'];
const OTRO = '__otro';
const CONOCIDOS = [...RUTINAS, ...CON_OTROS, ...UC_BASE.map((u) => u.nombre)];
const TODOS = [1, 2, 3, 4, 5];
const vacio = (desde = '08:00'): HorarioFijo => ({ id: nuevoId(), nombre: '', dias: [], inicio: desde, fin: sumarMinutos(desde, 45) });

function Formulario({ inicial, nuevo, otros, onGuardar, onCancelar }: { inicial: HorarioFijo; nuevo: boolean; otros: HorarioFijo[]; onGuardar: (f: HorarioFijo) => void; onCancelar?: () => void }) {
  const [f, setF] = useState(inicial);
  const [escribe, setEscribe] = useState(!!inicial.nombre && !CONOCIDOS.includes(inicial.nombre));
  const [intento, setIntento] = useState(false);
  const caja = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!nuevo) caja.current?.querySelector('select')?.focus();
  }, [nuevo]);
  const set = (p: Partial<HorarioFijo>) => setF((x) => ({ ...x, ...p }));
  const elegir = (nombre: string) => {
    setEscribe(nombre === OTRO);
    if (nombre === OTRO) return set({ nombre: '' });
    // Al empezar uno nuevo, lo más común: el recreo y el comedor son de todos los días y duran menos.
    const rutina = RUTINAS.includes(nombre);
    set({ nombre, ...(nuevo && rutina && !f.dias.length ? { dias: TODOS } : {}), ...(nuevo && rutina && f.fin === sumarMinutos(f.inicio, 45) ? { fin: sumarMinutos(f.inicio, nombre === 'Comedor' ? 30 : 15) } : {}) });
  };
  const falta = [!f.nombre.trim() && 'qué es', !f.dias.length && 'qué días', (!f.inicio || !f.fin) && 'el horario'].filter(Boolean);
  const alReves = !!f.inicio && !!f.fin && f.fin <= f.inicio;
  const pisa = cruces(f, otros);
  return (
    <form
      ref={caja}
      aria-label={nuevo ? 'Agregar un horario fijo' : `Cambiar ${inicial.nombre}`}
      className={`${CAJA} flex flex-col gap-4 p-4 sm:p-5`}
      onSubmit={(e) => {
        e.preventDefault();
        setIntento(true);
        if (falta.length || alReves) return;
        onGuardar({ ...f, nombre: f.nombre.trim(), dias: [...f.dias].sort() });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <label className="block">
            <span className="text-sm font-bold text-slate-700">¿Qué es?</span>
            <select value={escribe ? OTRO : f.nombre} onChange={(e) => elegir(e.target.value)} className={CAMPO}>
              <option value="">Elegí de la lista</option>
              <optgroup label="Rutinas">{RUTINAS.map((n) => <option key={n}>{n}</option>)}</optgroup>
              <optgroup label="Con otros docentes">{CON_OTROS.map((n) => <option key={n}>{n}</option>)}</optgroup>
              {ESPACIOS.map((e) => (
                <optgroup key={e.nombre} label={e.nombre}>
                  {UC_BASE.filter((u) => u.espacio === e.nombre).map((u) => <option key={u.id}>{u.nombre}</option>)}
                </optgroup>
              ))}
              <option value={OTRO}>Otro (lo escribo yo)</option>
            </select>
          </label>
          {escribe && <input value={f.nombre} onChange={(e) => set({ nombre: e.target.value })} aria-label="Escribí qué es" placeholder="Ej.: Taller de ajedrez" className={CAMPO} />}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="block min-w-0">
            <span className="text-sm font-bold text-slate-700">Desde</span>
            <input type="time" value={f.inicio} onChange={(e) => set({ inicio: e.target.value })} className={CAMPO} />
          </label>
          <label className="block min-w-0">
            <span className="text-sm font-bold text-slate-700">Hasta</span>
            <input type="time" value={f.fin} onChange={(e) => set({ fin: e.target.value })} className={CAMPO} />
          </label>
        </div>
      </div>
      <div role="group" aria-label="Qué días">
        <span className="text-sm font-bold text-slate-700">¿Qué días?</span>
        <div className="mt-1.5 flex flex-wrap gap-2">
          <Pildora activa={f.dias.length === 5} onClick={() => set({ dias: f.dias.length === 5 ? [] : TODOS })}>Todos los días</Pildora>
          {DIAS.map((d, i) => (
            <Pildora key={d} activa={f.dias.includes(i + 1)} onClick={() => set({ dias: f.dias.includes(i + 1) ? f.dias.filter((x) => x !== i + 1) : [...f.dias, i + 1] })}>
              <span className="first-letter:uppercase">{d}</span>
            </Pildora>
          ))}
        </div>
      </div>
      {alReves && <Aviso tono="alerta">La hora de «Hasta» tiene que ser después de «Desde».</Aviso>}
      {!alReves && f.dias.length > 0 && pisa.length > 0 && <Aviso tono="alerta">A esa hora ya tenés {pisa.map((p) => `${p.nombre} (${p.inicio} a ${p.fin})`).join(' y ')}. Podés guardarlo igual.</Aviso>}
      {intento && falta.length > 0 && <p role="alert" className="m-0 text-sm font-semibold text-coral-700">Falta elegir {falta.join(' y ')}.</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="min-h-11 rounded-[12px] bg-blue-600 px-5 text-sm font-extrabold text-white hover:bg-blue-700">{nuevo ? 'Agregar' : 'Guardar el cambio'}</button>
        {onCancelar && <Boton variante="secundario" onClick={onCancelar}>Cancelar</Boton>}
      </div>
    </form>
  );
}

/** Así va a venir cada semana. */
function Vista({ fijos }: { fijos: HorarioFijo[] }) {
  return (
    <div className="hidden gap-2 md:grid md:grid-cols-5" aria-label="Así viene cada semana" role="group">
      {DIAS.map((d, i) => (
        <div key={d} className="flex min-w-0 flex-col gap-1.5">
          <h3 className="m-0 px-1 text-[15px] font-bold text-slate-900 first-letter:uppercase">{d}</h3>
          {ordenarFijos(fijos.filter((f) => f.dias.includes(i + 1))).map((f) => (
            <div key={f.id} className={`clase-suave rounded-[10px] px-2.5 py-1.5 ${colorDeClase({ area: '', actividad: f.nombre })}`}>
              <span className="block text-[12px] font-semibold">{f.inicio} a {f.fin}</span>
              <span className="block text-[14px] leading-tight font-bold break-words">{f.nombre}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function DelGrupo({ grupo }: { grupo: Grupo }) {
  const deshacer = useDeshacer();
  const hoy = hoyIso();
  const [editando, setEditando] = useState<string | null>(null);
  const [vuelta, setVuelta] = useState(0);
  const [desde, setDesde] = useState('08:00');
  const planes = useLiveQuery(() => db.planesSemanales.toArray(), []);
  const cal = useCalendario(Number(hoy.slice(0, 4)), { grupoId: grupo.id, grupo: grupo.nombre });
  const fijos = ordenarFijos(grupo.horario ?? []);
  const guardar = (horario: HorarioFijo[]) => db.grupos.update(grupo.id, { horario, modificada: Date.now() });
  const suyos = (planes ?? []).filter((p) => perteneceAlGrupo(p, grupo));

  const ultima = suyos.filter((p) => p.alcance === 'semana' && p.dias.some((d) => d.bloques.length)).sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
  const deLaSemana = !fijos.length && ultima ? fijosDesdeSemana(ultima) : [];
  // Semanas ya armadas, de hoy en adelante, que todavía no tienen estos horarios.
  const atrasadas = fijos.length && cal ? suyos.flatMap((p) => actualizarFijos(p, fijos, cal, hoy) ?? []) : [];

  const quitar = async (f: HorarioFijo) => {
    await guardar(fijos.filter((x) => x.id !== f.id));
    deshacer(`Se quitó «${f.nombre}» de los horarios fijos.`, async () => {
      const g = await db.grupos.get(grupo.id);
      await guardar([...(g?.horario ?? []).filter((x) => x.id !== f.id), f]);
    });
  };
  const ponerEnArmadas = async () => {
    const antes = suyos.filter((p) => atrasadas.some((a) => a.id === p.id));
    await db.planesSemanales.bulkPut(atrasadas.map((p) => ({ ...p, modificada: Date.now() })));
    deshacer(`${atrasadas.length === 1 ? 'Se actualizó 1 horario' : `Se actualizaron ${atrasadas.length} horarios`}.`, () => db.planesSemanales.bulkPut(antes.map((p) => ({ ...p, modificada: Date.now() }))));
  };

  return (
    <div className="flex flex-col gap-6">
      {deLaSemana.length > 0 && (
        <Aviso tono="exito">
          <span className="flex flex-wrap items-center gap-3">
            <span className="min-w-0 flex-[1_1_16rem]">En tu última semana hay {deLaSemana.length} horarios. Podés empezar con esos y después sacar o cambiar los que quieras.</span>
            <Boton
              onClick={async () => {
                await guardar(deLaSemana);
                deshacer('Se trajeron los horarios de tu última semana.', () => guardar([]));
              }}
            >
              Traerlos de mi última semana
            </Boton>
          </span>
        </Aviso>
      )}

      {atrasadas.length > 0 && (
        <Aviso tono="alerta">
          <span className="flex flex-wrap items-center gap-3">
            <span className="min-w-0 flex-[1_1_16rem]">
              {atrasadas.length === 1 ? 'Ya tenés armado 1 horario' : `Ya tenés armados ${atrasadas.length} horarios`} de hoy en adelante que no {atrasadas.length === 1 ? 'coincide' : 'coinciden'} con estos. Lo que escribiste en cada clase no se borra.
            </span>
            <Boton onClick={ponerEnArmadas}>Ponerlos también ahí</Boton>
          </span>
        </Aviso>
      )}

      <section aria-labelledby="agregar-fijo" className="flex flex-col gap-3">
        <h2 id="agregar-fijo" className="m-0 text-[22px] font-bold text-slate-900">{fijos.length ? 'Agregar otro' : 'Agregá el primero'}</h2>
        <Formulario
          key={`nuevo-${vuelta}`}
          nuevo
          inicial={vacio(desde)}
          otros={fijos}
          onGuardar={async (f) => {
            await guardar([...fijos, f]);
            setDesde(esRutina({ area: '', actividad: f.nombre }) ? f.fin : f.inicio);
            setVuelta((n) => n + 1);
          }}
        />
      </section>

      {fijos.length > 0 && (
        <section aria-labelledby="los-fijos" className="flex flex-col gap-3">
          <h2 id="los-fijos" className="m-0 text-[22px] font-bold text-slate-900">Tus horarios fijos ({fijos.length})</h2>
          <ul className="m-0 grid list-none gap-2.5 p-0">
            {fijos.map((f) =>
              editando === f.id ? (
                <li key={f.id}>
                  <Formulario
                    nuevo={false}
                    inicial={f}
                    otros={fijos}
                    onCancelar={() => setEditando(null)}
                    onGuardar={async (n) => {
                      await guardar(fijos.map((x) => (x.id === n.id ? n : x)));
                      setEditando(null);
                    }}
                  />
                </li>
              ) : (
                <li key={f.id} className={`${CAJA} flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5`}>
                  <span className={`w-32 shrink-0 rounded-[10px] px-2 whitespace-nowrap py-1.5 text-center text-[14px] font-bold ${colorDeClase({ area: '', actividad: f.nombre })}`}>{f.inicio} a {f.fin}</span>
                  <span className="min-w-0 flex-[1_1_9rem]">
                    <span className="block text-[17px] leading-tight font-bold break-words text-slate-900">{f.nombre}</span>
                    <span className="block text-[14px] text-slate-600">{textoDias(f.dias)}</span>
                  </span>
                  <span className="flex gap-2">
                    <Boton variante="secundario" onClick={() => setEditando(f.id)}>Cambiar<span className="sr-only"> {f.nombre}</span></Boton>
                    <Boton variante="peligro" onClick={() => quitar(f)}>Quitar<span className="sr-only"> {f.nombre}</span></Boton>
                  </span>
                </li>
              ),
            )}
          </ul>
          <h2 className="m-0 mt-3 hidden text-[22px] font-bold text-slate-900 md:block">Así viene cada semana</h2>
          <Vista fijos={fijos} />
          <div>
            <Link to="/" className="inline-flex min-h-11 items-center rounded-[12px] bg-blue-600 px-5 text-sm font-extrabold text-white hover:bg-blue-700">Ir a mi semana</Link>
          </div>
        </section>
      )}
    </div>
  );
}

/** Lo que se repite todas las semanas: se carga una sola vez. */
export function HorariosFijos() {
  const { listo, grupos, activo } = useGrupos();
  const [elegido, setElegido] = useState<string | null>(null);
  if (!listo) return null;
  const grupo = activo ?? (grupos.length === 1 ? grupos[0] : grupos.find((g) => g.id === elegido) ?? null);
  return (
    <div className="flex max-w-5xl flex-col gap-6">
      <div>
        <h1 className="m-0 text-[32px] leading-[1.1] font-bold tracking-tight text-slate-900 sm:text-[40px]">Horarios fijos{grupo && ` de ${grupo.nombre}`}</h1>
        <p className="m-0 mt-1.5 max-w-2xl text-[16px] text-slate-700">Cargá una sola vez lo que se repite: el recreo de todos los días, inglés los martes. Cada semana ya viene con esto puesto y solo completás qué vas a trabajar.</p>
      </div>
      {!grupos.length && (
        <Aviso>
          <span className="flex flex-wrap items-center gap-3">Los horarios fijos son de cada grupo. Primero cargá el tuyo. <Link to="/grupos" className="font-bold underline">Cargar mi grupo</Link></span>
        </Aviso>
      )}
      {!activo && grupos.length > 1 && (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Grupo">
          <span className="text-[15px] font-semibold text-slate-700">¿De qué grupo?</span>
          {grupos.map((g) => <Pildora key={g.id} activa={g.id === grupo?.id} onClick={() => setElegido(g.id)}>{g.nombre}</Pildora>)}
        </div>
      )}
      {grupo && <DelGrupo key={grupo.id} grupo={grupo} />}
    </div>
  );
}
