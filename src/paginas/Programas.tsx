import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ESPACIOS, PROGRAMAS, TRAMOS, UC_BASE, idUC } from '../datos/programas';
import { Pildora } from '../componentes/ui';
import { colorDeClase } from '../semana/colores';

const CLAVE_TRAMO = 'programas-tramo';
const tramoGuardado = () => {
  try {
    const t = Number(localStorage.getItem(CLAVE_TRAMO));
    return TRAMOS.some((x) => x.tramo === t) ? t : 3;
  } catch {
    return 3;
  }
};

export function Programas() {
  const [tramo, setTramo] = useState(tramoGuardado);
  const elegir = (t: number) => {
    setTramo(t);
    try {
      localStorage.setItem(CLAVE_TRAMO, String(t));
    } catch {
      /* sin almacenamiento: no se recuerda */
    }
  };
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[32px] leading-[1.1] font-bold tracking-tight sm:text-[40px] text-slate-900">Programas</h1>
        <p className="text-slate-600">Elegí el tramo y una unidad curricular para ver sus contenidos y criterios de logro.</p>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Tramo">
        {TRAMOS.map((t) => (
          <Pildora key={t.tramo} activa={tramo === t.tramo} onClick={() => elegir(t.tramo)}>
            Tramo {t.tramo} · {t.grados.map((g) => `${g}.º`).join(' y ')}
          </Pildora>
        ))}
      </div>
      {ESPACIOS.map((esp) => (
        <section key={esp.nombre}>
          <h2 className="mb-3 text-[20px] font-bold text-slate-900">
            {esp.nombre}
          </h2>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {UC_BASE.filter((u) => u.espacio === esp.nombre).map((u) => {
              const id = idUC(u.id, tramo);
              const cargada = PROGRAMAS.find((p) => p.id === id);
              return cargada ? (
                <Link key={id} to={`/programas/${id}`} className={`flex min-h-[104px] flex-col justify-between gap-2 rounded-[14px] border-2 border-slate-900 p-4 text-[17px] leading-tight font-bold break-words transition-transform hover:-translate-y-0.5 ${colorDeClase({ area: u.nombre, actividad: '' })}`}>
                  {u.nombre}
                  <span className="block text-[13px] font-semibold">
                    {cargada.grados.map((g) => `${g.grado}.º`).join(' y ')} · {cargada.revisado ? 'revisado' : 'en revisión'}
                  </span>
                </Link>
              ) : (
                <div key={id} className="rounded-[14px] border-2 border-dashed border-slate-400 p-4 text-slate-500" aria-disabled>
                  {u.nombre}
                  <span className="mt-1 block text-xs">Pendiente de carga</span>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
