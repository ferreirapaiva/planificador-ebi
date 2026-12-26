import type { Alumno, Juicio, MarcaJuicio, PeriodoJuicios, Trato } from './db';
import { delBanco, esDeRecorrido, FINALES, FRASES_PROPIAS, FRASES_RECORRIDO, INICIO_FORTALEZA, INICIOS, MARCAS, PARTES } from './frasesJuicios';

/* Todo acá es texto a texto, sin base de datos: se prueba con `npm run probar`. */

export const sinTildes = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const mayuscula = (t: string) => t.replace(/\p{L}/u, (c) => c.toUpperCase());
const conPunto = (t: string) => (/[.!?…]$/.test(t) ? t : `${t}.`);
const limpiar = (t: string) => t.replace(/\s+/g, ' ').trim();

/** «Almada, Sofía» y «Sofía Almada» → «Sofía». Si no alcanza, la docente lo corrige una vez por alumno. */
export function nombreDe(a: Alumno) {
  if (a.llamado?.trim()) return a.llamado.trim();
  const partes = a.nombre.split(',');
  const nombre = (partes[1]?.trim() || partes[0].trim()).split(/\s+/)[0] ?? '';
  // Las listas suelen venir en mayúsculas.
  return nombre === nombre.toUpperCase() ? nombre.charAt(0) + nombre.slice(1).toLowerCase() : nombre;
}

const tieneFichas = (t: string) => /\{(o|lo|un|el)\}/.test(t);
export function concordar(t: string, trato: Trato, nombre: string) {
  const ella = trato === 'ella';
  return t
    .replaceAll('{N}', () => nombre)
    .replaceAll('{o}', ella ? 'a' : 'o')
    .replaceAll('{lo}', ella ? 'la' : 'lo')
    .replaceAll('{un}', ella ? 'una' : 'un')
    .replaceAll('{el}', ella ? 'ella' : 'él');
}
/** Sin trato indicado, solo valen las frases que no necesitan concordar. */
export const usables = (frases: string[], trato: Trato) => (trato === 'neutro' ? frases.filter((f) => !tieneFichas(f)) : frases);

const numeroDe = (t: string) => [...t].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
const elegir = <T,>(l: T[], n: number) => l[n % l.length];

/** «a, b y c» (con «e» delante de i- o hi-). */
export function enumerar(l: string[]) {
  if (l.length < 2) return l[0] ?? '';
  const ultimo = l[l.length - 1];
  return `${l.slice(0, -1).join(', ')} ${/^h?i(?!e)/i.test(sinTildes(ultimo)) ? 'e' : 'y'} ${ultimo}`;
}

const ORDEN = MARCAS.map((m) => m.id);
export const esLogro = (m: MarcaJuicio) => m === 'destaca' || m === 'logra';
/** Lo que da pie a un comentario positivo: también una mejora. */
export const esFavorable = (m: MarcaJuicio) => esLogro(m) || m === 'ascenso';

/** Las marcas que cuentan: las de aspectos y partes que el período incluye, en su orden. */
export function marcasVigentes(j: Juicio, p: PeriodoJuicios) {
  return p.aspectos.filter((a) => p.partes.includes(a.parte) && j.marcas[a.id]).map((a) => ({ aspecto: a, ...j.marcas[a.id] }));
}

export function textoInicio(j: Juicio, p: PeriodoJuicios, alumno: Alumno) {
  const trato = alumno.trato ?? 'neutro', nombre = nombreDe(alumno), detalle = limpiar(j.inicio.detalle);
  if (!j.inicio.modelo) return detalle ? conPunto(mayuscula(detalle)) : '';
  let base = '';
  if (j.inicio.modelo === INICIO_FORTALEZA) {
    const m = marcasVigentes(j, p);
    const mejor = m.find((x) => x.marca === 'destaca') ?? m.find((x) => x.marca === 'logra');
    if (mejor) {
      const s = delBanco(mejor.aspecto.id)?.sustantivo ?? mejor.aspecto.nombre.toLowerCase();
      base = `Entre las fortalezas de ${nombre} ${/^(las|los) /.test(s) ? 'están' : 'está'} ${s}`;
    }
  } else {
    const i = INICIOS.find((x) => x.id === j.inicio.modelo);
    if (i) base = concordar(trato === 'neutro' ? i.neutro : i.con, trato, nombre);
  }
  if (!base) return detalle ? conPunto(mayuscula(detalle)) : '';
  return conPunto(detalle ? `${base}: ${detalle.charAt(0).toLowerCase() === detalle.charAt(0) || detalle.startsWith(nombre) ? detalle : detalle.charAt(0).toLowerCase() + detalle.slice(1)}` : base);
}

export function finalAutomatico(j: Juicio, p: PeriodoJuicios, orden: number) {
  const m = marcasVigentes(j, p), logros = m.filter((x) => esFavorable(x.marca)).length;
  const lista = FINALES[p.tratoFinal];
  if (p.tipo === 'cierre') return elegir(lista.cierre, orden);
  const tono = m.length && m.every((x) => esLogro(x.marca)) && m.some((x) => x.marca === 'destaca') ? 'muy-bien' : logros * 2 >= m.length ? 'bien' : 'aliento';
  return elegir(lista[tono], orden);
}

type Vigente = ReturnType<typeof marcasVigentes>[number];
function fraseDe(x: Vigente, grupo: Vigente[], j: Juicio, trato: Trato, nombre: string, orden: number) {
  const n = orden + numeroDe(x.aspecto.id) + (j.variantes[x.aspecto.id] ?? 0);
  if (esDeRecorrido(x.marca)) {
    // Los aspectos de una misma parte con la misma marca van en una sola frase: «ha mejorado en la división y la geometría».
    const s = enumerar(grupo.map((g) => delBanco(g.aspecto.id)?.sustantivo ?? g.aspecto.nombre.trim().toLowerCase()));
    const propio = grupo.some((g) => !delBanco(g.aspecto.id));
    const v = orden + ORDEN.indexOf(x.marca) + grupo.reduce((t, g) => t + (j.variantes[g.aspecto.id] ?? 0), 0);
    return elegir(FRASES_RECORRIDO[x.marca], v).replace('{S}', () => (propio ? `lo siguiente: ${s}` : s));
  }
  const banco = delBanco(x.aspecto.id)?.frases[x.marca] ?? FRASES_PROPIAS[x.marca].map((f) => f.replace('{A}', () => x.aspecto.nombre.trim().toLowerCase()));
  // El orden en la lista hace que dos alumnos seguidos con la misma marca no tengan la misma frase.
  return concordar(elegir(usables(banco, trato), n), trato, nombre);
}

/** «Aunque» solo une con lo que falta, no con un avance («…, aunque se anima cada vez más» no tendría sentido). */
const PIDE_AUNQUE = /^(aún|todavía|necesita|puede mejorar|requiere|ha bajado|muestra un descenso|en el último tiempo bajó)|\b(aún|todavía)\b|suele (requerir|solicitar)|seguimos trabajando para que/;

/** Las oraciones de una parte: logros (de a dos) y después lo que falta, a veces unido con «aunque». */
function parrafo(parte: (typeof PARTES)[number], j: Juicio, p: PeriodoJuicios, trato: Trato, nombre: string, orden: number) {
  const m = marcasVigentes(j, p).filter((x) => x.aspecto.parte === parte.id).sort((a, b) => ORDEN.indexOf(a.marca) - ORDEN.indexOf(b.marca));
  if (!m.length) return '';
  type Oracion = { texto: string; evidencias: string[]; logro: boolean; unida: boolean };
  const oraciones: Oracion[] = [];
  for (const x of m) {
    const grupo = esDeRecorrido(x.marca) ? m.filter((y) => y.marca === x.marca) : [x];
    if (grupo[0] !== x) continue;
    const texto = fraseDe(x, grupo, j, trato, nombre, orden), logro = esLogro(x.marca), evs = grupo.map((g) => limpiar(g.evidencia)).filter(Boolean);
    const previa = oraciones[oraciones.length - 1];
    const sirve = previa && !previa.unida && !previa.evidencias.length && previa.texto.length + texto.length < 170;
    if (sirve && previa.logro && logro && !/ [ye] /.test(previa.texto) && !texto.includes(':') && !previa.texto.includes(':')) {
      previa.texto = enumerar([previa.texto, texto]);
      previa.unida = true;
    } else if (sirve && previa.logro && !logro && PIDE_AUNQUE.test(texto) && !texto.includes(':') && !previa.texto.includes(':')) {
      previa.texto += `, aunque ${texto}`;
      previa.unida = true;
    } else {
      oraciones.push({ texto, evidencias: [], logro, unida: false });
    }
    oraciones[oraciones.length - 1].evidencias.push(...evs);
  }
  return oraciones
    .map((o, i) => [conPunto(i === 0 ? mayuscula(elegir(parte.entradas, orden) + o.texto) : mayuscula(o.texto)), ...o.evidencias.map((e) => conPunto(`Por ejemplo, ${e.startsWith(nombre) ? e : e.charAt(0).toLowerCase() + e.slice(1)}`))].join(' '))
    .join(' ');
}

const sustantivos = (l: ReturnType<typeof marcasVigentes>) => l.map((x) => delBanco(x.aspecto.id)?.sustantivo ?? x.aspecto.nombre.trim().toLowerCase());

/** Arma el borrador con lo que marcó y anotó la docente. No agrega nada que no esté ahí. */
export function redactar(j: Juicio, p: PeriodoJuicios, alumno: Alumno, orden: number) {
  const trato = alumno.trato ?? 'neutro', nombre = nombreDe(alumno);
  const m = marcasVigentes(j, p);
  const inicio = textoInicio(j, p, alumno);
  const hayAlgo = m.length || inicio || j.avance || j.apoyos.length || j.proximoPaso.trim() || j.mensajeFinal.trim();
  if (!hayAlgo) return '';
  const parrafos: string[] = [];
  const apoyos = j.apoyos.length ? conPunto(`Para acompañar su proceso le ofrecemos ${enumerar(j.apoyos)}`) : '';
  const paso = j.proximoPaso.trim() ? conPunto(mayuscula(limpiar(j.proximoPaso))) : '';
  const final = j.mensajeFinal.trim() || finalAutomatico(j, p, orden);

  if (p.tipo === 'cierre') {
    const avance = j.avance ? `A lo largo del año ${inicio ? 'ha demostrado' : `${nombre} ha demostrado`} un avance ${j.avance} en sus aprendizajes.` : '';
    parrafos.push([inicio, avance].filter(Boolean).join(' '));
    const logros = m.filter((x) => x.marca === 'destaca').concat(m.filter((x) => x.marca === 'logra')).slice(0, 4);
    const mejoras = m.filter((x) => x.marca === 'ascenso').slice(0, 3);
    // Si son muchas, quedan las que más apoyo necesitan.
    const faltan = m.filter((x) => !esFavorable(x.marca)).sort((a, b) => ORDEN.indexOf(b.marca) - ORDEN.indexOf(a.marca)).slice(0, 3);
    // El ejemplo va pegado a lo que ejemplifica: uno de los logros y uno de los avances.
    const ejemplo = (l: typeof m) => l.map((x) => limpiar(x.evidencia)).filter(Boolean).slice(0, 1).map((e) => conPunto(`Por ejemplo, ${e.startsWith(nombre) ? e : e.charAt(0).toLowerCase() + e.slice(1)}`));
    parrafos.push([
      logros.length ? `Entre sus logros ${logros.length > 1 || /^(las|los) /.test(sustantivos(logros)[0]) ? 'se destacan' : 'se destaca'} ${enumerar(sustantivos(logros))}.` : '',
      ...ejemplo(logros),
      mejoras.length ? `Se observan avances en ${enumerar(sustantivos(mejoras))}.` : '',
      ...ejemplo(mejoras),
      faltan.length ? `El próximo año será importante seguir trabajando en ${enumerar(sustantivos(faltan))}.` : '',
    ].filter(Boolean).join(' '));
  } else {
    const avance = j.avance ? `En este período ${inicio ? 'presenta' : `${nombre} presenta`} un avance ${j.avance}.` : '';
    const partes = PARTES.filter((x) => p.partes.includes(x.id)).map((x) => ({ id: x.id, texto: parrafo(x, j, p, trato, nombre, orden) }));
    parrafos.push([inicio, avance, partes.find((x) => x.id === 'habitos')?.texto].filter(Boolean).join(' '));
    parrafos.push(...partes.filter((x) => x.id !== 'habitos').map((x) => x.texto));
  }
  parrafos.push([apoyos, paso, final].filter(Boolean).join(' '));
  return parrafos.filter(Boolean).join('\n\n');
}
