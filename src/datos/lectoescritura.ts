/**
 * Registro de lectura y escritura: qué hace cada alumno, qué le cuesta y con qué seguir.
 * Los aspectos y las sugerencias son una propuesta de la app; quien enseña decide.
 */
import { useLiveQuery } from 'dexie-react-hooks';
import { estadoDe, type Avances } from './avanceCuaderno';
import { buscarPagina, irAHoja, LECTURAS, type HojaDeLaApp, type PaginaCuaderno, type Tipo } from './cuaderno';
import { db, type MarcaJuicio, type MarcaLectura } from './db';

export type NivelLectura = MarcaLectura['nivel'];
export const NIVELES_LECTURA: { id: NivelLectura; nombre: string; significa: string; color: string }[] = [
  { id: 'solo', nombre: 'Sin ayuda', significa: 'Le sale por su cuenta casi siempre.', color: 'bg-pasto text-tinta' },
  { id: 'ayuda', nombre: 'Con ayuda', significa: 'Lo hace en parte, o si alguien le da una pista.', color: 'bg-sol text-tinta' },
  { id: 'no', nombre: 'Todavía no', significa: 'Aún no le sale, aunque tenga ayuda.', color: 'bg-durazno text-tinta' },
];
export const nivelLectura = (id: NivelLectura) => NIVELES_LECTURA.find((n) => n.id === id)!;

type Parte = 'Sonidos de las palabras' | 'Leer' | 'Escribir';
/** `tipos`: las páginas del cuaderno que lo trabajan, de la más parecida a la menos. */
export type Aspecto = { id: string; parte: Parte; nombre: string; mirar: string; tipos: Tipo[]; hoja: HojaDeLaApp };
export const ASPECTOS: Aspecto[] = [
  { id: 'silabas', parte: 'Sonidos de las palabras', nombre: 'Cuenta las sílabas', mirar: 'Dice «mariposa» y da una palma por cada parte.', tipos: ['silabas'], hoja: { act: 'fonologica', nombre: 'Conciencia fonológica', tipo: 'silabas' } },
  { id: 'rimas', parte: 'Sonidos de las palabras', nombre: 'Reconoce rimas', mirar: 'Se da cuenta de que «gato» y «pato» terminan igual.', tipos: ['rimas'], hoja: { act: 'laQueNoVa', nombre: 'La que no va', tipo: 'rimas' } },
  { id: 'inicial', parte: 'Sonidos de las palabras', nombre: 'Reconoce el sonido inicial', mirar: 'Dice con qué sonido empieza «mesa» y busca otra que empiece igual.', tipos: ['letra'], hoja: { act: 'fonologica', nombre: 'Conciencia fonológica', tipo: 'inicial' } },
  { id: 'letras', parte: 'Leer', nombre: 'Conoce las letras', mirar: 'Las nombra o dice cómo suenan, salteadas.', tipos: ['album', 'letra'], hoja: { act: 'letras', nombre: 'Letras y abecedario' } },
  { id: 'lee-palabras', parte: 'Leer', nombre: 'Lee palabras', mirar: 'Lee palabras sin dibujo y no confunde las parecidas.', tipos: ['reconocer', 'armar'], hoja: { act: 'palParecidas', nombre: 'Palabras que se confunden' } },
  { id: 'lee-oraciones', parte: 'Leer', nombre: 'Lee oraciones', mirar: 'Lee una oración corta y cuenta qué dice.', tipos: ['oracion', 'vocab'], hoja: { act: 'loMismo', nombre: 'Es lo mismo que decir' } },
  { id: 'comprende', parte: 'Leer', nombre: 'Comprende un cuento', mirar: 'Cuenta qué pasó y quién lo hizo, después de escucharlo o leerlo.', tipos: ['comprender', 'titulo'], hoja: { act: 'quienDijo', nombre: '¿Quién lo dijo?' } },
  { id: 'su-nombre', parte: 'Escribir', nombre: 'Escribe su nombre', mirar: 'Lo escribe completo, sin mirar un modelo.', tipos: ['conocerse'], hoja: { act: 'caligrafia', nombre: 'Caligrafía con trazos', tipo: 'nombre' } },
  { id: 'escribe-palabras', parte: 'Escribir', nombre: 'Escribe palabras', mirar: 'Escribe el nombre de un dibujo con todas sus letras.', tipos: ['nombres', 'armar'], hoja: { act: 'nombrarDib', nombre: 'Escribí lo que ves' } },
  { id: 'escribe-oraciones', parte: 'Escribir', nombre: 'Escribe oraciones', mirar: 'Escribe una idea completa y separa las palabras.', tipos: ['corregir', 'crear', 'oracion'], hoja: { act: 'conectores', nombre: 'Conectores' } },
  { id: 'cursiva', parte: 'Escribir', nombre: 'Escribe en cursiva', mirar: 'Enlaza las letras de una palabra y se entiende.', tipos: [], hoja: { act: 'cursiva', nombre: 'Letra cursiva', tipo: 'palabras' } },
];
export const PARTES_LECTURA = [...new Set(ASPECTOS.map((a) => a.parte))];

/* ---------- Marcas ---------- */

export const useMarcasLectura = (grupoKey: string) => useLiveQuery(() => db.lectura.where('grupoKey').equals(grupoKey).toArray(), [grupoKey]);
export const idMarca = (grupoKey: string, alumnoId: string, aspecto: string, fecha: string) => `${grupoKey}|${alumnoId}|${aspecto}|${fecha}`;

/** Las marcas de un alumno en un aspecto, de la más nueva a la más vieja. */
export const historial = (marcas: MarcaLectura[], alumnoId: string, aspecto: string) =>
  marcas.filter((m) => m.alumnoId === alumnoId && m.aspecto === aspecto).sort((a, b) => b.fecha.localeCompare(a.fecha));

/** Anota lo mismo para uno o varios alumnos en un día (una marca por día). `null` saca la de ese día. Devuelve cómo volver atrás. */
export async function marcarLectura(grupoKey: string, alumnos: string[], aspecto: string, fecha: string, cambio: { nivel?: NivelLectura; nota?: string } | null) {
  return db.transaction('rw', db.lectura, async () => {
    const ids = alumnos.map((a) => idMarca(grupoKey, a, aspecto, fecha));
    const antes = await db.lectura.bulkGet(ids);
    if (cambio) await db.lectura.bulkPut(alumnos.map((alumnoId, i) => ({ id: ids[i], grupoKey, alumnoId, aspecto, fecha, nivel: 'ayuda' as const, nota: '', ...antes[i], ...cambio, modificada: Date.now() })));
    else await db.lectura.bulkDelete(ids);
    return async () => {
      await db.lectura.bulkDelete(ids);
      await db.lectura.bulkPut(antes.filter((x) => !!x));
    };
  });
}

/* ---------- Con qué seguir ---------- */

export type Sugerencia = { pagina?: { pagina: PaginaCuaderno; motivo: string }; hoja: string };

/** La página del cuaderno que conviene: la que quedó para retomar, si no la próxima sin hacer y, si ya están todas, una para repetir. */
export function paginaPara(a: Aspecto, avances: Avances | undefined): Sugerencia['pagina'] {
  for (const t of a.tipos) {
    const suyas = LECTURAS.flatMap((l) => l.paginas.filter((x) => x.tipo === t));
    const retomar = suyas.find((x) => estadoDe(avances, x.id) === 'retomar');
    if (retomar) return { pagina: retomar, motivo: 'quedó para retomar' };
    const falta = suyas.find((x) => estadoDe(avances, x.id) === 'falta');
    if (falta) return { pagina: falta, motivo: 'todavía no la hicieron' };
  }
  const repetir = LECTURAS.flatMap((l) => l.paginas).filter((x) => a.tipos[0] === x.tipo).pop();
  return repetir && { pagina: buscarPagina(repetir.id)!, motivo: 'para repetir' };
}
/** La hoja para un alumno: con su nombre, en nivel fácil si todavía no le sale y con sus adaptaciones. */
export const hojaPara = (a: Aspecto, nombre: string, nivel: NivelLectura, adapt: string[] = []) =>
  irAHoja(a.hoja, { alumno: nombre, ...(nivel === 'no' ? { nivel: 'facil' } : {}), ...(adapt.length ? { adapt: adapt.join(',') } : {}) });

/** Lo que le cuesta a un alumno: primero lo que todavía no le sale. */
export function paraReforzar(marcas: MarcaLectura[], alumnoId: string) {
  const r = ASPECTOS.flatMap((aspecto) => {
    const [m] = historial(marcas, alumnoId, aspecto.id);
    return m && m.nivel !== 'solo' ? [{ aspecto, marca: m }] : [];
  });
  return r.sort((a, b) => Number(b.marca.nivel === 'no') - Number(a.marca.nivel === 'no'));
}

/* ---------- Para los juicios ---------- */

/** Qué aspectos del registro cuentan para cada aspecto de los juicios. */
const EN_JUICIOS: Record<string, string[]> = {
  lectoescritura: ['inicial', 'letras', 'lee-palabras', 'escribe-palabras'],
  fluidez: ['lee-oraciones'],
  comprension: ['comprende'],
  textos: ['escribe-oraciones'],
  letra: ['cursiva'],
};
/** Marca posible para un aspecto del juicio, con de dónde sale. Nunca se pone sola: se ofrece. */
export function marcaPosible(marcas: MarcaLectura[], alumnoId: string, aspectoJuicio: string): { marca: MarcaJuicio; segun: string } | null {
  const suyas = (EN_JUICIOS[aspectoJuicio] ?? []).flatMap((id) => historial(marcas, alumnoId, id).slice(0, 1));
  if (!suyas.length) return null;
  const hay = (n: NivelLectura) => suyas.filter((m) => m.nivel === n).length;
  const marca: MarcaJuicio = hay('solo') === suyas.length ? 'logra' : hay('no') === suyas.length ? 'dificultad' : 'proceso';
  const segun = suyas.map((m) => `${ASPECTOS.find((a) => a.id === m.aspecto)!.nombre.toLowerCase()}: ${nivelLectura(m.nivel).nombre.toLowerCase()}`).join('; ');
  return { marca, segun };
}
