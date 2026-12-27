import { useState } from 'react';
import { nuevoId, type ParteJuicio, type PeriodoJuicios } from '../datos/db';
import { BANCO, MARCAS, marcasDe, PARTES } from '../datos/frasesJuicios';
import { Aviso, Boton, Campo, Pildora } from '../componentes/ui';
import { CLASE_FECHA, CLASE_SELECT } from '../aula/comun';

const TARJETA = 'flex flex-col gap-4 rounded-[16px] bg-white p-5 shadow-suave';
const TITULO = 'm-0 text-[19px] font-extrabold text-slate-900';

export function Configurar({ inicial, nuevo, onGuardar, onCancelar, onEliminar }: { inicial: PeriodoJuicios; nuevo: boolean; onGuardar: (p: PeriodoJuicios) => void; onCancelar?: () => void; onEliminar?: () => void }) {
  const [p, setP] = useState(inicial);
  const [escala, setEscala] = useState(inicial.escala.join(', '));
  const [propio, setPropio] = useState<Partial<Record<ParteJuicio, string>>>({});
  const set = (c: Partial<PeriodoJuicios>) => setP((x) => ({ ...x, ...c }));
  const criterios = p.criterios ?? marcasDe(p).map((x) => x.id);
  const conParte = (id: ParteJuicio, si: boolean) => set({ partes: PARTES.map((x) => x.id).filter((x) => (x === id ? si : p.partes.includes(x))) });
  const agregarPropio = (parte: ParteJuicio) => {
    const nombre = propio[parte]?.trim();
    if (!nombre) return;
    set({ aspectos: [...p.aspectos, { id: `propio-${nuevoId()}`, parte, nombre }] });
    setPropio((x) => ({ ...x, [parte]: '' }));
  };
  const falta = !p.nombre.trim() ? 'Poné un nombre al período.' : p.desde > p.hasta ? 'La fecha «desde» es posterior a «hasta».' : !p.partes.length ? 'Elegí al menos una parte.' : !criterios.length ? 'Elegí al menos una palabra para marcar.' : '';

  const opciones = (
    <>
      <section className={TARJETA}>
        <h2 className={TITULO}>Tipo de juicio y mensaje final</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Tipo de juicio">
          <Pildora activa={p.tipo === 'durante'} onClick={() => set({ tipo: 'durante' })}>Durante el año: recorre los espacios</Pildora>
          <Pildora activa={p.tipo === 'cierre'} onClick={() => set({ tipo: 'cierre' })}>Cierre de año: más breve, resume el recorrido</Pildora>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="block">
            <span className="text-sm font-bold text-slate-700">El mensaje final trata de</span>
            <select value={p.tratoFinal} onChange={(e) => set({ tratoFinal: e.target.value as PeriodoJuicios['tratoFinal'] })} className={`mt-1 block ${CLASE_SELECT}`}>
              <option value="tu">tú («¡Continúa así!»)</option>
              <option value="vos">vos («¡Seguí así!»)</option>
              <option value="usted">usted («¡Continúe así!»)</option>
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-bold text-slate-700">Máximo de caracteres</span>
            <input type="number" min={0} step={50} value={p.maxCaracteres || ''} placeholder="Sin límite" onChange={(e) => set({ maxCaracteres: Math.max(0, Number(e.target.value) || 0) })} className={`mt-1 block w-40 ${CLASE_FECHA}`} />
          </label>
          <div className="min-w-[14rem] flex-1"><Campo etiqueta="Notas posibles" valor={escala} onCambio={setEscala} placeholder="Vacío: sin nota" /></div>
        </div>
      </section>

      <section className={TARJETA}>
        <div>
          <h2 className={TITULO}>Con qué palabras vas a marcar</h2>
          <p className="mt-1 text-sm text-slate-600">Son los criterios que vas a poder elegir en cada aspecto. Sacá los que no uses.</p>
        </div>
        <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
          {MARCAS.map((x) => {
            const si = criterios.includes(x.id);
            return (
              <li key={x.id}>
                <label className="flex items-start gap-2.5 text-sm text-slate-600">
                  <input type="checkbox" checked={si} onChange={() => set({ criterios: MARCAS.map((y) => y.id).filter((y) => (y === x.id ? !si : criterios.includes(y))) })} className="mt-0.5 h-5 w-5 shrink-0 accent-blue-600" />
                  <span><b className="block text-[15px] text-slate-900">{x.nombre}</b>{x.significa}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={TARJETA}>
        <div>
          <h2 className={TITULO}>Qué se valora</h2>
          <p className="mt-1 text-sm text-slate-600">Tocá los aspectos que querés tener a mano para todo el grupo. Después, en cada alumno, marcás solo los que quieras mencionar.</p>
        </div>
        {PARTES.map((parte) => {
          const si = p.partes.includes(parte.id);
          return (
            <fieldset key={parte.id} className="m-0 rounded-[18px] border-[1.5px] border-slate-200 p-4">
              <label className="flex min-h-9 items-center gap-2.5 font-extrabold text-slate-900">
                <input type="checkbox" checked={si} onChange={(e) => conParte(parte.id, e.target.checked)} className="h-5 w-5 accent-blue-600" /> {parte.nombre}
              </label>
              {si && (
                <>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {BANCO.filter((a) => a.parte === parte.id).map((a) => {
                      const activa = p.aspectos.some((x) => x.id === a.id);
                      return (
                        <Pildora key={a.id} activa={activa} onClick={() => set({ aspectos: activa ? p.aspectos.filter((x) => x.id !== a.id) : [...p.aspectos, { id: a.id, parte: a.parte, nombre: a.nombre }] })}>{a.nombre}</Pildora>
                      );
                    })}
                    {p.aspectos.filter((a) => a.parte === parte.id && !BANCO.some((b) => b.id === a.id)).map((a) => (
                      <Pildora key={a.id} activa onClick={() => set({ aspectos: p.aspectos.filter((x) => x.id !== a.id) })}>{a.nombre} ✕</Pildora>
                    ))}
                  </div>
                  <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); agregarPropio(parte.id); }}>
                    <input value={propio[parte.id] ?? ''} onChange={(e) => setPropio((x) => ({ ...x, [parte.id]: e.target.value }))} aria-label={`Agregar un aspecto propio en ${parte.nombre}`} placeholder="Agregar otro aspecto…" className={`min-w-0 flex-1 basis-52 ${CLASE_FECHA}`} />
                    <Boton variante="secundario" onClick={() => agregarPropio(parte.id)} disabled={!propio[parte.id]?.trim()}>Agregar</Boton>
                  </form>
                </>
              )}
            </fieldset>
          );
        })}
      </section>
    </>
  );

  return (
    <div className="space-y-5">
      <section className={TARJETA}>
        <h2 className={TITULO}>{nuevo ? 'Preparar un período' : 'Configurar el período'}</h2>
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[14rem] flex-1"><Campo etiqueta="Nombre" valor={p.nombre} onCambio={(nombre) => set({ nombre })} placeholder="Ej.: Marzo - abril" /></div>
          <label className="block">
            <span className="text-sm font-bold text-slate-700">Desde</span>
            <input type="date" value={p.desde} onChange={(e) => e.target.value && set({ desde: e.target.value })} className={`mt-1 block ${CLASE_FECHA}`} />
          </label>
          <label className="block">
            <span className="text-sm font-bold text-slate-700">Hasta</span>
            <input type="date" value={p.hasta} onChange={(e) => e.target.value && set({ hasta: e.target.value })} className={`mt-1 block ${CLASE_FECHA}`} />
          </label>
        </div>
      </section>

      {nuevo ? (
        <details className="rounded-[16px] bg-slate-100 p-4 [&[open]>summary]:mb-4">
          <summary className="cursor-pointer text-[15px] font-extrabold text-slate-900">
            Más opciones <span className="font-semibold text-slate-600">· {p.tipo === 'cierre' ? 'cierre de año' : 'durante el año'}, notas, palabras para marcar y qué se valora. Ya vienen listas; las podés cambiar también después.</span>
          </summary>
          <div className="space-y-5">{opciones}</div>
        </details>
      ) : opciones}

      {falta && <Aviso tono="alerta">{falta}</Aviso>}
      <div className="flex flex-wrap gap-2">
        <Boton
          disabled={!!falta}
          onClick={() => {
            // El orden de los aspectos es el del banco; los propios van al final.
            const lugar = (id: string) => { const i = BANCO.findIndex((b) => b.id === id); return i < 0 ? BANCO.length : i; };
            onGuardar({ ...p, nombre: p.nombre.trim(), aspectos: [...p.aspectos].sort((a, b) => lugar(a.id) - lugar(b.id)), escala: escala.split(',').map((x) => x.trim()).filter(Boolean), modificada: Date.now() });
          }}
        >
          {nuevo ? 'Empezar con los juicios' : 'Guardar'}
        </Boton>
        {onCancelar && <Boton variante="secundario" onClick={onCancelar}>Cancelar</Boton>}
        {onEliminar && <Boton variante="peligro" onClick={onEliminar}>Eliminar el período</Boton>}
      </div>
    </div>
  );
}
