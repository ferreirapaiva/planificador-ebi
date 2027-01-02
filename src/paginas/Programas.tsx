import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGrupos } from '../datos/grupos';
import { ESPACIOS, PROGRAMAS, TRAMOS, UC_BASE, idUC, tramoDeGrado, ucEnTramo } from '../datos/programas';
import { Pildora } from '../componentes/ui';
import { colorDeClase } from '../semana/colores';
import { nombresGrados } from '../datos/grados';

const CLAVE_TRAMO = 'programas-tramo';
/** El último tramo que se miró, si fue con este mismo grupo. */
const tramoGuardado = (grupo: string) => {
  try {
    const [t, g] = (localStorage.getItem(CLAVE_TRAMO) ?? '').split('|');
    return (g ?? '') === grupo && TRAMOS.some((x) => x.tramo === Number(t)) ? Number(t) : null;
  } catch {
    return null;
  }
};

export function Programas() {
  const { listo, grupos, activo } = useGrupos();
  const grupo = activo ?? (grupos.length === 1 ? grupos[0] : null);
  const [elegido, setElegido] = useState<{ tramo: number; grupo: string } | null>(null);
  if (!listo) return null;
  const suyo = grupo?.id ?? '';
  // Se empieza por el tramo del grupo con el que se trabaja.
  const tramo = (elegido?.grupo === suyo ? elegido.tramo : tramoGuardado(suyo)) ?? (grupo?.grados.length ? tramoDeGrado(grupo.grados[0]) : 3);
  const elegir = (t: number) => {
    setElegido({ tramo: t, grupo: suyo });
    try {
      localStorage.setItem(CLAVE_TRAMO, `${t}|${suyo}`);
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
            Tramo {t.tramo} · {nombresGrados(t.grados)}
          </Pildora>
        ))}
      </div>
      {ESPACIOS.map((esp) => (
        <section key={esp.nombre}>
          <h2 className="mb-3 text-[20px] font-bold text-slate-900">
            {esp.nombre}
          </h2>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {UC_BASE.filter((u) => u.espacio === esp.nombre && ucEnTramo(u, tramo)).map((u) => {
              const id = idUC(u.id, tramo);
              const cargada = PROGRAMAS.find((p) => p.id === id);
              return cargada ? (
                <Link key={id} to={`/programas/${id}`} className={`flex min-h-[104px] flex-col justify-between gap-2 rounded-[14px] border-2 border-slate-900 p-4 text-[17px] leading-tight font-bold break-words transition-transform hover:-translate-y-0.5 ${colorDeClase({ area: u.nombre, actividad: '' })}`}>
                  {u.nombre}
                  <span className="block text-[13px] font-semibold">
                    {nombresGrados(cargada.grados.map((g) => g.grado))} · {cargada.revisado ? 'revisado' : 'en revisión'}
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
