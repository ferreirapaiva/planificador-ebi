import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { db, type Grupo } from '../datos/db';
import { useGrupos } from '../datos/grupos';
import { borrarPeriodo } from '../datos/borrar';
import { useDeshacer } from '../componentes/Deshacer';
import { periodoNuevo, useJuicios, usePeriodos } from '../datos/juicios';
import { Aviso, Boton, Pildora } from '../componentes/ui';
import { useConfirmar } from '../componentes/Confirmar';
import { CLASE_SELECT, FaltaLista } from '../aula/comun';
import { Configurar } from '../juicios/Configurar';
import { CopiarEnGuri, Tablero } from '../juicios/Tablero';
import { Mesa } from '../juicios/Mesa';
import { filasDe } from '../juicios/comun';

/** En la dirección va qué se está mirando: ?periodo=…&ver=copiar|configurar|nuevo&alumno=… */
function JuiciosDelGrupo({ grupo }: { grupo: Grupo }) {
  const [params, setParams] = useSearchParams();
  const confirmar = useConfirmar();
  const deshacer = useDeshacer();
  const periodos = usePeriodos(grupo.id);
  const periodo = periodos?.find((p) => p.id === params.get('periodo')) ?? periodos?.[0];
  const juicios = useJuicios(periodo?.id ?? '');
  const alumnos = grupo.alumnos ?? [];
  const filas = useMemo(() => (periodo && juicios ? filasDe(alumnos, juicios, periodo) : []), [alumnos, juicios, periodo]);
  const nuevo = useMemo(() => periodoNuevo(grupo, periodos?.[0]), [grupo.id, periodos?.[0]?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const ir = (o: { periodo?: string; ver?: string; alumno?: string }) => {
    setParams({ ...(o.periodo ?? periodo?.id ? { periodo: o.periodo ?? periodo!.id } : {}), ...(o.ver ? { ver: o.ver } : {}), ...(o.alumno ? { alumno: o.alumno } : {}) });
    window.scrollTo({ top: 0 });
  };
  const ver = params.get('ver');

  if (!periodos || (periodo && !juicios)) return null;
  if (!periodo || ver === 'nuevo')
    return (
      <Configurar
        key={nuevo.id}
        inicial={nuevo}
        nuevo
        onCancelar={periodo ? () => ir({}) : undefined}
        onGuardar={async (p) => {
          await db.periodosJuicios.put(p);
          ir({ periodo: p.id });
        }}
      />
    );
  if (ver === 'configurar')
    return (
      <Configurar
        key={periodo.id}
        inicial={periodo}
        nuevo={false}
        onCancelar={() => ir({})}
        onGuardar={async (p) => {
          await db.periodosJuicios.put(p);
          ir({});
        }}
        onEliminar={async () => {
          if (!(await confirmar({ titulo: `¿Eliminar «${periodo.nombre}»?`, mensaje: 'Se borran todos los juicios de este período.', aceptar: 'Eliminar', peligro: true }))) return;
          deshacer(`Se eliminó «${periodo.nombre}» con sus juicios.`, await borrarPeriodo(periodo.id));
          setParams({});
        }}
      />
    );

  const fila = filas.find((f) => f.alumno.id === params.get('alumno'));
  if (fila) return <Mesa key={`${periodo.id}|${fila.alumno.id}`} grupo={grupo} periodo={periodo} fila={fila} filas={filas} onIr={(alumno) => ir({ alumno })} onVolver={() => ir({})} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <select value={periodo.id} aria-label="Período" onChange={(e) => ir({ periodo: e.target.value })} className={`font-bold ${CLASE_SELECT}`}>
          {periodos.map((p) => <option key={p.id} value={p.id}>{p.nombre} · {p.desde.slice(0, 4)}</option>)}
        </select>
        <Boton variante="secundario" onClick={() => ir({ ver: 'configurar' })}>Configurar</Boton>
        <Boton variante="secundario" onClick={() => ir({ ver: 'nuevo' })}>+ Nuevo período</Boton>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Vista">
        <Pildora activa={ver !== 'copiar'} onClick={() => ir({})}>Escribir</Pildora>
        <Pildora activa={ver === 'copiar'} onClick={() => ir({ ver: 'copiar' })}>Copiar en GURÍ</Pildora>
      </div>
      {ver === 'copiar' ? <CopiarEnGuri filas={filas} onAbrir={(alumno) => ir({ alumno })} /> : <Tablero filas={filas} periodo={periodo} onAbrir={(alumno) => ir({ alumno })} />}
      <Aviso>Los juicios se guardan solo en este equipo. Al terminar un período, hacé una copia con contraseña en «Copia de seguridad».</Aviso>
    </div>
  );
}

export function Juicios() {
  const { activo } = useGrupos();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[32px] leading-[1.1] font-bold tracking-tight sm:text-[40px] text-slate-900">Juicios</h1>
        <p className="mt-1 max-w-2xl text-slate-600">
          Marcá logros y dificultades de cada alumno{activo ? <> de <b>{activo.nombre}</b></> : ''}, revisá el borrador y copialo en GURÍ. El texto se arma solo con lo que vos marcás.
        </p>
      </div>
      {activo?.alumnos?.length ? <JuiciosDelGrupo key={activo.id} grupo={activo} /> : FaltaLista({ grupo: activo, alumnos: activo?.alumnos ?? [], para: 'escribir sus juicios' })}
    </div>
  );
}
