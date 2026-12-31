import type { BloqueHorario, PlanSemanal } from '../datos/db';
import { nombreDia, tituloPlan } from '../datos/planSemanal';
import { colorDeEspacio, colorGeneral, useAhorro } from '../documentos/diseno';
import { esRutina } from '../semana/colores';

const aMin = (h: string) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(h ?? '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
const hh = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:00`;

type Colocado = { b: BloqueHorario; ini: number; fin: number; carril: number; carriles: number };

/** Reparte en carriles los momentos que se superponen en un mismo día. */
function colocar(bloques: BloqueHorario[]): Colocado[] {
  const validos = bloques
    .map((b) => ({ b, ini: aMin(b.inicio), fin: aMin(b.fin) }))
    .filter((x): x is { b: BloqueHorario; ini: number; fin: number } => x.ini !== null && x.fin !== null && x.fin > x.ini)
    .sort((a, b) => a.ini - b.ini || a.fin - b.fin);
  const salida: Colocado[] = [];
  let grupo: Colocado[] = [];
  let finGrupo = -1;
  const cerrar = () => {
    const carriles = Math.max(1, ...grupo.map((g) => g.carril + 1));
    grupo.forEach((g) => (g.carriles = carriles));
    salida.push(...grupo);
    grupo = [];
  };
  const finCarril: number[] = [];
  for (const x of validos) {
    if (grupo.length && x.ini >= finGrupo) {
      cerrar();
      finCarril.length = 0;
    }
    let carril = finCarril.findIndex((f) => f <= x.ini);
    if (carril < 0) carril = finCarril.length;
    finCarril[carril] = x.fin;
    grupo.push({ ...x, carril, carriles: 1 });
    finGrupo = Math.max(finGrupo, x.fin);
  }
  if (grupo.length) cerrar();
  return salida;
}

/**
 * Horario del día o de la semana en una sola hoja A4 horizontal, para pegar en el aula.
 * Cada momento se ubica según su hora; las áreas tienen colores distintos.
 */
export function HorarioImpreso({ plan }: { plan: PlanSemanal }) {
  const todos = plan.dias.flatMap((d) => d.bloques);
  const inicios = todos.map((b) => aMin(b.inicio)).filter((n): n is number => n !== null);
  const fines = todos.map((b) => aMin(b.fin)).filter((n): n is number => n !== null);
  let t0 = inicios.length ? Math.floor(Math.min(...inicios) / 60) * 60 : 8 * 60;
  let t1 = fines.length ? Math.ceil(Math.max(...fines) / 60) * 60 : 12 * 60;
  if (t1 - t0 < 180) t1 = t0 + 180;
  const total = t1 - t0;
  const horas = Array.from({ length: total / 60 + 1 }, (_, i) => t0 + i * 60);

  const areas = [...new Set(todos.map((b) => b.area.trim()).filter(Boolean))];
  // El mismo color por espacio que en los demás documentos.
  const ahorrar = useAhorro();
  const general = colorGeneral(ahorrar);
  const letra = ahorrar ? '#141413' : '#ffffff';
  const fondoDe = (b: BloqueHorario) => (ahorrar ? '#ffffff' : esRutina(b) ? '#eef1f6' : colorDeEspacio(b.area || b.actividad).suave);
  const marcaDe = (b: BloqueHorario) => (ahorrar || esRutina(b) ? '#141413' : colorDeEspacio(b.area || b.actividad).fuerte);
  const sinHora = plan.dias.map((d) => d.bloques.filter((b) => aMin(b.inicio) === null || aMin(b.fin) === null || (aMin(b.fin) ?? 0) <= (aMin(b.inicio) ?? 0)));
  const alto = 146; // mm de la grilla
  const subtitulo = [plan.grupo, plan.escuela, plan.docente && `Docente: ${plan.docente}`].filter((x): x is string => !!x && !!x.trim());

  return (
    <div className="horario-hoja" style={{ width: '100%', color: '#141413', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8mm', margin: '0 1.5mm 4.5mm 0', background: general.fuerte, color: letra, border: '0.5mm solid #141413', borderRadius: '4mm', boxShadow: general.sombra ? `1.5mm 1.5mm 0 ${general.sombra}` : undefined, padding: '2mm 5mm 2.5mm' }}>
        <div>
          <div style={{ fontSize: '10pt', fontWeight: 700 }}>{plan.alcance === 'dia' ? 'Horario del día' : 'Horario de la semana'}</div>
          <div style={{ fontFamily: 'var(--font-titulo)', fontSize: '17pt', fontWeight: 700, lineHeight: 1.1 }}>{tituloPlan(plan)}</div>
        </div>
        {subtitulo.length > 0 && <div style={{ fontSize: '10pt', fontWeight: 700, textAlign: 'right', lineHeight: 1.35 }}>{subtitulo.map((t) => <div key={t}>{t}</div>)}</div>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: `13mm repeat(${plan.dias.length}, 1fr)`, gap: 0 }}>
        <div />
        {plan.dias.map((d) => (
          <div key={d.fecha} style={{ textAlign: 'center', fontSize: '10pt', fontFamily: 'var(--font-titulo)', fontWeight: 700, padding: '1mm 0 1.5mm', textTransform: 'capitalize' }}>
            {nombreDia(d.fecha).split(',')[0].split(' ').slice(0, 3).join(' ')}
          </div>
        ))}
        {/* horas */}
        <div style={{ position: 'relative', height: `${alto}mm` }}>
          {horas.map((h) => (
            <span key={h} style={{ position: 'absolute', right: '1.5mm', top: `${((h - t0) / total) * 100}%`, transform: 'translateY(-50%)', fontSize: '8pt', fontWeight: 700, color: '#55534d' }}>
              {hh(h)}
            </span>
          ))}
        </div>
        {plan.dias.map((d) => (
          <div key={d.fecha} style={{ position: 'relative', height: `${alto}mm`, borderLeft: '0.3mm solid #cbd5e1', borderRight: d === plan.dias[plan.dias.length - 1] ? '0.3mm solid #cbd5e1' : undefined }}>
            {horas.map((h) => (
              <span key={h} style={{ position: 'absolute', left: 0, right: 0, top: `${((h - t0) / total) * 100}%`, borderTop: '0.25mm solid #e2e8f0' }} />
            ))}
            {colocar(d.bloques).map((c) => {
              const altoMm = ((c.fin - c.ini) / total) * alto;
              return (
                <div
                  key={c.b.id}
                  style={{
                    position: 'absolute',
                    top: `${((c.ini - t0) / total) * 100}%`,
                    height: `calc(${((c.fin - c.ini) / total) * 100}% - 0.6mm)`,
                    left: `calc(${(c.carril / c.carriles) * 100}% + 0.6mm)`,
                    width: `calc(${100 / c.carriles}% - 1.2mm)`,
                    background: fondoDe(c.b),
                    border: '0.35mm solid #141413',
                    borderLeft: `1.6mm solid ${marcaDe(c.b)}`,
                    borderRadius: '1.8mm',
                    padding: '0.6mm 1.2mm',
                    overflow: 'hidden',
                    color: '#141413',
                    lineHeight: 1.15,
                    boxSizing: 'border-box',
                  }}
                >
                  <div style={{ fontSize: altoMm < 9 ? '7.5pt' : '9pt', fontWeight: 700, whiteSpace: altoMm < 9 ? 'nowrap' : 'normal', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    {c.b.actividad || c.b.area || 'Sin nombre'}
                  </div>
                  {altoMm >= 9 && (
                    <div style={{ fontSize: '7.5pt' }}>
                      {c.b.inicio}–{c.b.fin}
                      {c.b.actividad && c.b.area ? ` · ${c.b.area}` : ''}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {sinHora.some((l) => l.length) && (
        <div style={{ marginTop: '2mm', fontSize: '8pt', color: '#55534d' }}>
          Sin horario definido:{' '}
          {plan.dias.flatMap((d, i) => sinHora[i].map((b) => `${nombreDia(d.fecha).split(',')[0]}: ${b.actividad || b.area || 'sin nombre'}`)).join(' · ')}
        </div>
      )}
      {areas.length > 0 && (
        <div style={{ marginTop: '2.5mm', display: 'flex', flexWrap: 'wrap', gap: '1.5mm 4mm', fontSize: '8.5pt', fontWeight: 700 }}>
          {areas.map((a) => (
            <span key={a} style={{ display: 'inline-flex', alignItems: 'center', gap: '1.2mm' }}>
              <span style={{ width: '3.4mm', height: '3.4mm', borderRadius: '0.8mm', background: colorDeEspacio(a, ahorrar).suave, border: '0.35mm solid #141413' }} />
              {a}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
