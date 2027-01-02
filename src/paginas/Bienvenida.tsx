import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { textoAAlumnos } from '../datos/aula';
import { bienvenidaVista, marcarBienvenida } from '../datos/bienvenida';
import { db, leerPerfil } from '../datos/db';
import { grupoNuevo, useGrupos } from '../datos/grupos';
import { esInicial, nombreGrado } from '../datos/grados';
import { GRADOS } from '../datos/programas';
import { Logo } from '../componentes/Marco';

const IMAGENES = import.meta.glob<string>('../assets/bienvenida/*.webp', { eager: true, import: 'default', query: '?url' });
const DE_INICIAL: [string, string, string] = ['Contar y comparar', 'Caligrafía con trazos', 'Dibujo la cara'];
const HOJAS: Record<number, [string, string, string]> = {
  1: ['Sumas y restas con dibujos', 'Sílabas y palabras', 'Pintar por números'],
  2: ['Hora y calendario', 'Leer con dibujos', 'Clasificar animales'],
  3: ['Multiplicación', 'Sopa de letras', 'Ciclos de vida'],
  4: ['Fracciones y decimales', 'Ríos y cuchillas', 'Verbos'],
  5: ['Gráficos y tablas', 'Crucigrama', 'Cadenas alimentarias'],
  6: ['Plano y simetría', 'Esquemas para rotular', 'Porcentajes'],
};
const ZONAS = [
  { t: 'Semana', c: 'text-sol', d: 'Tus clases de lunes a viernes. Tocás una y seguís desde ahí.' },
  { t: 'Material', c: 'text-pasto', d: '231 hojas para ajustar e imprimir, de Inicial a 6.º.' },
  { t: 'Grupo', c: 'text-cielo', d: 'La lista, las evaluaciones, el diario y los juicios.' },
  { t: 'Planificar', c: 'text-durazno', d: 'Unidades, proyectos y plan anual con el programa a mano.' },
];
const CAMPO = 'rounded-[14px] border-2 border-slate-900 bg-white px-4 text-[17px] font-semibold text-slate-900 placeholder:font-medium placeholder:text-slate-500';
const ROTULO = 'font-titulo m-0 text-[19px] font-bold text-slate-900';

/** La primera pantalla: con tres datos (grado, nombre y lista) queda armado el grupo y se entra a la semana. */
export function Bienvenida() {
  const { grupos, elegir } = useGrupos();
  const navegar = useNavigate();
  const [primera] = useState(() => !bienvenidaVista());
  const [grado, setGrado] = useState(4);
  const [escrito, setEscrito] = useState<string | null>(null);
  const [lista, setLista] = useState('');
  const [guardando, setGuardando] = useState(false);
  const nombre = escrito ?? `${nombreGrado(grado)} A`;
  const cuantos = textoAAlumnos(lista).length;
  const hojas = HOJAS[grado] ?? DE_INICIAL;
  const imagenes = esInicial(grado) ? 'inicial' : grado;

  const entrar = async (e: FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || guardando) return;
    setGuardando(true);
    const g = { ...grupoNuevo(leerPerfil()), nombre: nombre.trim(), grados: [grado], alumnos: textoAAlumnos(lista) };
    await db.grupos.put(g);
    elegir(g.id);
    marcarBienvenida();
    navegar('/');
  };

  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex flex-1 flex-wrap items-stretch">
        <main className="flex min-w-0 flex-[1_1_26rem] flex-col px-5 pt-6 pb-10 sm:px-12 lg:pt-9">
          <Logo />
          <form onSubmit={entrar} className="my-auto flex max-w-xl flex-col gap-6 pt-7">
            <div>
              <h1 className="m-0 text-[42px] leading-none font-bold tracking-tight text-slate-900 sm:text-[60px]">¡Hola! Armemos tu aula.</h1>
              <p className="m-0 mt-3 text-[17px] text-slate-700">
                {grupos.length ? 'Con estos datos se agrega un grupo más a los que ya tenés.' : 'Son tres datos. Después los podés cambiar cuando quieras.'}
              </p>
            </div>
            <fieldset className="m-0 border-0 p-0">
              <legend className={`${ROTULO} mb-2.5 p-0`}>1. ¿Qué nivel o grado tenés?</legend>
              {[GRADOS.filter(esInicial), GRADOS.filter((g) => !esInicial(g))].map((fila) => (
                <div key={fila[0]} className="mt-2 flex flex-wrap gap-2">
                {fila.map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={g === grado}
                    onClick={() => setGrado(g)}
                    className={`font-titulo h-14 rounded-[14px] border-2 border-slate-900 font-bold ${esInicial(g) ? 'px-3 text-[17px] sm:px-4' : 'w-[3.1rem] text-[20px] sm:w-14'} ${g === grado ? 'bg-sol text-tinta' : 'bg-white text-slate-900 hover:bg-slate-100'}`}
                  >
                    {nombreGrado(g)}
                  </button>
                ))}
              </div>
              ))}
            </fieldset>
            <label className="flex flex-col gap-2.5">
              <span className={ROTULO}>2. ¿Cómo se llama el grupo?</span>
              <input value={nombre} onChange={(e) => setEscrito(e.target.value)} maxLength={40} required className={`${CAMPO} h-[52px] w-full max-w-72`} />
            </label>
            <label className="flex flex-col gap-2.5">
              <span className={ROTULO}>3. Pegá la lista de alumnos</span>
              <textarea value={lista} onChange={(e) => setLista(e.target.value)} rows={4} placeholder="Un nombre por renglón. También la podés cargar después." className={`${CAMPO} py-3`} />
            </label>
            <div className="flex flex-wrap gap-3">
              <button type="submit" disabled={!nombre.trim() || guardando} className="min-h-[52px] rounded-[12px] bg-blue-600 px-6 text-base font-bold text-white hover:bg-blue-700 disabled:opacity-50">
                Entrar a mi semana
              </button>
              <Link to="/" onClick={marcarBienvenida} className="inline-flex min-h-[52px] items-center rounded-[12px] border-2 border-slate-900 bg-white px-5 text-[15px] font-bold text-slate-900 hover:bg-slate-100">
                {primera ? 'Mirar primero' : 'Volver'}
              </Link>
            </div>
            <p className="m-0 text-[14px] text-slate-600">
              Funciona sin conexión. Todo queda guardado en este equipo.{' '}
              <Link to="/respaldo" onClick={marcarBienvenida} className="font-bold text-blue-700 underline">Ya tengo una copia de seguridad</Link>
            </p>
          </form>
        </main>
        <section aria-label="Así va quedando" className="flex min-w-0 flex-[1_1_26rem] flex-col items-center justify-center gap-7 overflow-hidden bg-sol px-5 py-12 text-tinta">
          <p aria-live="polite" className="m-0 flex max-w-full items-center gap-4 rounded-[14px] border-2 border-tinta bg-[#ffffff] px-5 py-4 shadow-[6px_6px_0_var(--color-tinta)]">
            <span className="font-titulo min-w-0 text-[30px] leading-tight font-bold break-words">{nombre || '…'}</span>
            <span className="text-[15px] font-semibold">{cuantos ? `${cuantos} ${cuantos === 1 ? 'alumno' : 'alumnos'}` : 'Todavía sin alumnos'}</span>
          </p>
          <div aria-hidden className="flex items-center justify-center py-4">
            {hojas.map((_, i) => (
              <img
                key={`${grado}-${i}`}
                src={IMAGENES[`../assets/bienvenida/${imagenes}-${i + 1}.webp`]}
                alt=""
                width={320}
                height={452}
                className={`h-auto w-[34vw] max-w-[200px] rounded-md border-2 border-tinta bg-white ${['translate-y-6 -rotate-9', 'relative z-10 -mx-12 sm:-mx-16', 'translate-y-6 rotate-9'][i]}`}
              />
            ))}
          </div>
          <p className="m-0 text-center text-base font-semibold">Hojas para {nombreGrado(grado)}: {hojas[0]}, {hojas[1]} y {hojas[2]}.</p>
        </section>
      </div>
      <section aria-label="Qué vas a encontrar" className="grid gap-x-8 gap-y-5 bg-tinta px-5 py-7 text-white sm:grid-cols-2 sm:px-12 lg:grid-cols-4">
        {ZONAS.map((z) => (
          <div key={z.t}>
            <h2 className={`m-0 text-[22px] font-bold ${z.c}`}>{z.t}</h2>
            <p className="m-0 mt-1 text-[15px] leading-relaxed">{z.d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
