import type { Alumno, Juicio, PeriodoJuicios } from './db';
import { esFavorable, marcasVigentes, nombreDe, sinTildes } from './redactar';

export type OtroJuicio = { alumno: Alumno; texto: string };

const oracionesDe = (t: string) => t.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);
const palabras = (t: string) => sinTildes(t).split(/[^\p{L}]+/u).filter((x) => x.length > 1);
/** Para comparar dos juicios sin que cuente el nombre de cada uno. */
const sinNombre = (t: string, a: Alumno) => t.replaceAll(nombreDe(a), '·');

const ROTULOS = ['vago', 'vaga', 'haragan', 'haragana', 'flojo', 'floja', 'malo', 'mala', 'incapaz', 'desganado', 'desganada', 'violento', 'violenta', 'problematico', 'problematica', 'agresivo', 'agresiva', 'desafiante', 'disruptivo', 'disruptiva', 'inmaduro', 'inmadura'];
const DIAGNOSTICOS = ['tdah', 'tda', 'tea', 'autismo', 'autista', 'asperger', 'dislexia', 'dislexico', 'dislexica', 'discalculia', 'hiperactivo', 'hiperactiva', 'hiperactividad'];
const RAICES = ['solidari', 'compañer', 'curios', 'participativ', 'creativ', 'preocupad', 'respetuos', 'atent', 'afectuos', 'confiad', 'comprometid', 'reservad', 'segur', 'insegur', 'dispuest', 'entusiasmad', 'distraíd', 'concentrad', 'involucrad', 'interesad', 'motivad', 'receptiv'];
/** Hasta qué notas acompaña cada adjetivo (con margen: es una costumbre, no una regla). */
const RANGOS: Record<string, [number, number]> = { mínimo: [1, 4], escaso: [1, 5], moderado: [4, 6], significativo: [6, 9], destacado: [8, 10] };

/** Avisos para mirar antes de dar un juicio por revisado. Informan: nunca bloquean ni cambian el texto. */
export function revisarJuicio(texto: string, j: Juicio, p: PeriodoJuicios, alumno: Alumno, otros: OtroJuicio[], grupo: Alumno[]): string[] {
  const avisos: string[] = [];
  if (!texto.trim()) return avisos;
  const nombre = nombreDe(alumno), limpio = sinTildes(texto), sueltas = new Set(palabras(texto));
  const m = marcasVigentes(j, p);

  // Nombres de otros alumnos del grupo (con mayúscula, para no confundir «luz» con Luz).
  const propios = new Set([...palabras(alumno.nombre), ...palabras(nombre)]);
  const conMayuscula = new Set((texto.match(/\p{Lu}\p{L}+/gu) ?? []).map(sinTildes));
  const ajenos = [...new Set(grupo.filter((a) => a.id !== alumno.id).map(nombreDe))].filter((n) => n.length > 2 && palabras(n).every((x) => conMayuscula.has(x) && !propios.has(x)));
  if (ajenos.length) avisos.push(`Nombra a ${ajenos.join(', ')}. ¿Quedó de otro juicio?`);
  if (!palabras(nombre).every((x) => sueltas.has(x))) avisos.push(`El texto no nombra a ${nombre}.`);

  // Inicio propio y parecidos con el resto.
  if (!j.editado && !j.inicio.detalle.trim()) avisos.push(j.inicio.modelo ? 'Al inicio le falta un detalle propio: algo que solo valga para este alumno.' : 'Falta el inicio propio.');
  const mias = oracionesDe(sinNombre(texto, alumno));
  const iguales: string[] = [], parecidos: string[] = [];
  for (const o of otros) {
    const suyas = oracionesDe(sinNombre(o.texto, o.alumno));
    if (!suyas.length) continue;
    if (suyas[0] === mias[0]) iguales.push(nombreDe(o.alumno));
    const comunes = mias.filter((x) => suyas.includes(x)).length;
    if (mias.length > 2 && comunes / mias.length >= 0.6) parecidos.push(nombreDe(o.alumno));
  }
  if (iguales.length) avisos.push(`Empieza igual que el de ${iguales.join(', ')}.`);
  if (parecidos.length) avisos.push(`Se parece mucho al de ${parecidos.join(', ')}. Probá «Otra redacción» o sumá un ejemplo.`);

  // Contenido.
  const dificultades = m.filter((x) => x.marca === 'dificultad' || x.marca === 'descenso');
  if (dificultades.length && !j.apoyos.length && !j.proximoPaso.trim()) avisos.push('Hay algo «No logrado» o «En descenso» sin un apoyo ni un próximo paso.');
  if (m.length > 1 && !m.some((x) => esFavorable(x.marca))) avisos.push('Todavía no menciona ningún logro.');
  const rotulos = ROTULOS.filter((x) => sueltas.has(x));
  if (rotulos.length) avisos.push(`Revisá «${rotulos.join('», «')}»: conviene contar lo que pasa y qué lo ayuda, sin definir al niño por eso.`);
  const diag = DIAGNOSTICOS.filter((x) => sueltas.has(x));
  if (diag.length) avisos.push(`Menciona un posible diagnóstico («${diag.join('», «')}»). Es información sensible: pensá si corresponde acá.`);

  // Concordancia: solo donde el adjetivo habla del alumno («es solidaria», «se muestra atento»).
  if (alumno.trato === 'el' || alumno.trato === 'ella') {
    const mal = alumno.trato === 'el' ? 'a' : 'o';
    const patron = new RegExp(`\\b(?:es|ser|siendo|muestra|mostrado|observa|observado|nota)(?: (?:un|una|muy|mas|gran|estudiante|sumamente|cada|vez|bastante))* (?:${RAICES.map(sinTildes).join('|')})${mal}\\b`);
    const articulo = alumno.trato === 'el' ? /\b(la|una) (alumna|estudiante|nina)\b/ : /\b(el|un) (alumno|estudiante|nino)\b/;
    const hallado = limpio.match(patron)?.[0] ?? limpio.match(articulo)?.[0];
    if (hallado) avisos.push(`Mezcla masculino y femenino: «${hallado}».`);
  }

  // Nota y adjetivo del avance.
  const adjetivo = texto.toLowerCase().match(/avance (?:\p{L}+ )?(mínimo|escaso|moderado|significativo|destacado)/u)?.[1];
  const nota = Number(j.calificacion);
  if (adjetivo && j.calificacion && Number.isFinite(nota) && (nota < RANGOS[adjetivo][0] || nota > RANGOS[adjetivo][1])) avisos.push(`La nota es ${nota} y el texto dice «avance ${adjetivo}». ¿Es lo que querés decir?`);
  if (p.escala.length && !j.calificacion) avisos.push('Falta elegir la nota.');

  // Extensión.
  if (p.maxCaracteres > 0 && texto.length > p.maxCaracteres) avisos.push(`Se pasa ${texto.length - p.maxCaracteres} caracteres del máximo.`);
  const larga = oracionesDe(texto).find((x) => x.split(/\s+/).length > 45);
  if (larga) avisos.push(`Hay una oración muy larga: «${larga.split(/\s+/).slice(0, 7).join(' ')}…».`);
  return avisos;
}
