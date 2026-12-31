import { useSearchParams } from 'react-router-dom';
import { useGrupos } from '../datos/grupos';
import { claveGrupo } from '../datos/seguimiento';
import { Asistencia } from '../aula/Asistencia';
import { Evaluaciones } from '../aula/Evaluaciones';
import { Lectoescritura } from '../aula/Lectoescritura';
import { Informe } from '../aula/Informe';
import { Diario } from '../aula/Diario';
import { ProyectoPersonalizado } from '../aula/PTP';
import { MiGrupo } from '../aula/MiGrupo';
import { FaltaLista } from '../aula/comun';

const PESTANAS = [
  { id: 'asistencia', nombre: 'Pasar la lista', necesitaLista: true },
  { id: 'evaluaciones', nombre: 'Evaluaciones', necesitaLista: true },
  { id: 'lectura', nombre: 'Lectura y escritura', necesitaLista: true },
  { id: 'informe', nombre: 'Informe para familias', necesitaLista: true },
  { id: 'ptp', nombre: 'Proyecto personalizado', necesitaLista: false },
  { id: 'diario', nombre: 'Diario de clase', necesitaLista: false },
] as const;

export function MiClase() {
  const { activo } = useGrupos();
  const [params] = useSearchParams();
  const pestana = PESTANAS.find((p) => p.id === params.get('ver'));
  // Al llegar desde una clase de la semana se abre ese día; desde el menú, el de hoy.
  const dia = params.get('dia') ?? 'hoy';
  const alumnos = activo?.alumnos ?? [];
  const grupoKey = claveGrupo(activo);
  if (!pestana) return <MiGrupo grupo={activo} grupoKey={grupoKey} alumnos={alumnos} />;
  const falta = pestana.necesitaLista ? FaltaLista({ grupo: activo, alumnos }) : null;
  const ctx = { grupo: activo, grupoKey, alumnos };

  return (
    <div className="space-y-5">
      {(falta || pestana.id !== 'asistencia') && <h1 className="text-[32px] leading-[1.1] font-bold tracking-tight text-slate-900 sm:text-[40px]">{pestana.nombre}</h1>}
      {falta ??
        (pestana.id === 'asistencia' ? (
          <Asistencia key={dia} {...ctx} />
        ) : pestana.id === 'evaluaciones' ? (
          <Evaluaciones {...ctx} />
        ) : pestana.id === 'lectura' ? (
          <Lectoescritura {...ctx} />
        ) : pestana.id === 'ptp' ? (
          <ProyectoPersonalizado grupo={activo} alumnos={alumnos} />
        ) : pestana.id === 'informe' && activo ? (
          <Informe {...ctx} grupo={activo} />
        ) : (
          <Diario key={dia} grupoKey={grupoKey} />
        ))}
    </div>
  );
}
