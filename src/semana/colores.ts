import { normalizar } from '../datos/programas';

const RUTINA = /^(recreo|comedor|almuerzo|merienda|entrada|salida|desayuno)\b/;
export const esRutina = (b: { area: string; actividad: string }) => RUTINA.test(normalizar(b.area.trim() || b.actividad.trim()));

/** Un color por materia, siempre el mismo en toda la app. Encima va texto en tinta. */
const COLORES: [RegExp, string][] = [
  [/matemat|geometr|numer/, 'bg-sol'],
  [/lengua|litera|lectura|escritura|ingles|portugues|idioma|comunicac/, 'bg-cielo'],
  [/fisica-quim|quimic|biolog|ambiente|tierra|espacio|ciencias nat|computac|tecnolog/, 'bg-pasto'],
  [/histor|geograf|ciudadan|social|filosof|etic/, 'bg-lila'],
  [/arte|music|danza|teatro|plastic|visual/, 'bg-durazno'],
  [/educacion fisica|corporal|deporte/, 'bg-agua'],
];
export function colorDeClase(b: { area: string; actividad: string }) {
  if (esRutina(b)) return 'bg-slate-100 text-slate-900';
  const en = (t: string) => COLORES.find(([r]) => r.test(normalizar(t)))?.[1];
  return `${en(b.area) ?? en(b.actividad) ?? 'bg-papel'} text-tinta`;
}
