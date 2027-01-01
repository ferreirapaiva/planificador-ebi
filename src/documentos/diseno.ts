import { useSyncExternalStore } from 'react';
import { normalizar } from '../datos/programas';

/**
 * El diseño de todo lo que se imprime o se descarga (unidades, secuencias, proyectos, planes e informes).
 * Es el mismo de las hojas de actividades: encabezado de color con borde negro, tarjetas redondeadas y números en cuadraditos.
 */
export type Color = { fuerte: string; suave: string; sombra: string };

const AZUL: Color = { fuerte: '#1b43c4', suave: '#e3ebff', sombra: '#ffe14d' };
const COLORES: [RegExp, Color][] = [
  [/matemat|geometr|numer/, { fuerte: '#2459e0', suave: '#e4edff', sombra: '#ffc93c' }],
  [/educacion fisica|corporal|deporte/, { fuerte: '#0c7a7a', suave: '#ddf4f3', sombra: '#ffc93c' }],
  [/lengua|litera|lectura|escritura|ingles|portugues|idioma|comunicac/, { fuerte: '#c93a22', suave: '#ffe8e1', sombra: '#35b5a2' }],
  [/histor|geograf|ciudadan|social|filosof|etic|humanid/, { fuerte: '#7044d6', suave: '#eee7ff', sombra: '#ffc93c' }],
  [/fisica|quimic|biolog|ambient|tierra|espacio|ciencias|computac|tecnolog/, { fuerte: '#1c7d4a', suave: '#e2f5e8', sombra: '#ff9f43' }],
  [/arte|music|danza|teatro|plastic|visual|expresi/, { fuerte: '#c62f64', suave: '#ffe6ef', sombra: '#ffc93c' }],
];
const NEUTRO: Color = { fuerte: '#44546f', suave: '#eef1f6', sombra: '#ffc93c' };
const TINTA: Color = { fuerte: '#ffffff', suave: '#ffffff', sombra: '' };

/** El color de un espacio (materia). Con «Ahorrar tinta» todo va en blanco con borde negro. */
export function colorDeEspacio(nombre: string, ahorrar = false): Color {
  if (ahorrar) return TINTA;
  const n = normalizar(nombre);
  return COLORES.find(([r]) => r.test(n))?.[1] ?? NEUTRO;
}
/** El color de los documentos que no son de un espacio en particular. */
export const colorGeneral = (ahorrar = false) => (ahorrar ? TINTA : AZUL);

const NUMEROS = ['#ffd84d', '#8cc8ff', '#ff9e8a', '#a5e0a0', '#c9aef5', '#8fe3e3'];
export const colorDeNumero = (i: number, ahorrar = false) => (ahorrar ? '#ffffff' : NUMEROS[i % NUMEROS.length]);

const NIVELES = ['#ffd4c7', '#ffeb8a', '#c6efd8', '#cfe0ff'];
/** Color del nivel i de una rúbrica de n niveles: de durazno (recién empieza) a celeste (el más alto). */
export function colorDeNivel(i: number, n: number, ahorrar = false) {
  if (ahorrar) return '#ffffff';
  return NIVELES[n <= 1 ? 2 : Math.round((i / (n - 1)) * (NIVELES.length - 1))];
}

/* ---------- Ahorrar tinta (se recuerda en este equipo) ---------- */

const CLAVE = 'documentos-ahorrar-tinta';
const avisar = new Set<() => void>();
const leer = () => {
  try {
    return localStorage.getItem(CLAVE) === '1';
  } catch {
    return false;
  }
};
let ahorra = leer();
export function guardarAhorro(si: boolean) {
  ahorra = si;
  try {
    localStorage.setItem(CLAVE, si ? '1' : '0');
  } catch {
    /* sin permiso para guardar: vale hasta cerrar */
  }
  avisar.forEach((f) => f());
}
export const useAhorro = () =>
  useSyncExternalStore(
    (f) => {
      avisar.add(f);
      return () => avisar.delete(f);
    },
    () => ahorra,
  );

/* ---------- Estilos ---------- */

/** En pantalla, al imprimir y en el PDF. Los colores de cada espacio van en cada elemento (Word no entiende variables). */
export const ESTILOS_DOCUMENTO = `
.documento { container-type: inline-size; font-family: "Inter Variable", Inter, Arial, sans-serif; color: #141413; font-size: 9.75pt; line-height: 1.45; -webkit-print-color-adjust: exact; print-color-adjust: exact; overflow-wrap: break-word; }
.documento :is(h1, h2, h3, h4) { font-family: "Space Grotesk Variable", "Space Grotesk", Arial, sans-serif; font-weight: 700; line-height: 1.18; margin: 0; color: #141413; letter-spacing: 0; break-after: avoid; }
.documento h1 { font-size: 24pt; }
.documento h1.doc-largo { font-size: 18pt; }
.documento h2 { font-size: 15pt; margin: 17pt 0 7pt; }
.documento h3 { font-size: 11.5pt; }
.documento h4 { font-size: 9.5pt; margin: 0 0 2pt; }
.documento p { margin: 0 0 3pt; }
.documento p:last-child { margin-bottom: 0; }
.documento ul { list-style: disc; margin: 0; padding: 0 0 0 13pt; }
.documento ul ul { margin-top: 2pt; }
.documento li { margin: 0 0 2.5pt; }
.documento b, .documento strong { font-weight: 700; }
.documento table { width: 100%; border-collapse: separate; border-spacing: 0; margin: 0; }
.documento :is(td, th) { padding: 0; vertical-align: top; text-align: left; font-weight: 400; }
.documento .doc-suave { color: #55534d; }
.documento .doc-chico { font-size: 8.75pt; }

.documento .doc-cabeza { width: calc(100% - 5pt); margin: 0 5pt 15pt 0; border: 1.5pt solid #141413; border-radius: 12pt; break-inside: avoid; }
.documento .doc-cabeza td { padding: 11pt 15pt 12pt; vertical-align: middle; }
.documento .doc-tipo { font-weight: 700; margin: 0 0 3pt; }
.documento .doc-chips { width: 1%; text-align: right; white-space: nowrap; }
.documento .doc-cabeza td.doc-chips { padding-left: 0; }
.documento .doc-chips p { margin: 0 0 4pt; }
.documento .doc-chips p:last-child { margin: 0; }
.documento .doc-chip { display: inline-block; background: #fff; color: #141413; border: 1pt solid #141413; border-radius: 9pt; padding: 1.5pt 8pt; font-size: 8.75pt; font-weight: 700; line-height: 1.35; text-align: center; }

.documento .doc-datos { margin-bottom: 10pt; break-inside: avoid; }
.documento .doc-datos td { border: 1.25pt solid #141413; border-left: 0; border-right: 0; padding: 6pt 10pt; }
.documento .doc-datos tr + tr td { border-top: 0; }
.documento .doc-datos td:first-child { border-left: 1.25pt solid #141413; }
.documento .doc-datos td:last-child { border-right: 1.25pt solid #141413; }
.documento .doc-datos tr:first-child td:first-child { border-top-left-radius: 9pt; }
.documento .doc-datos tr:first-child td:last-child { border-top-right-radius: 9pt; }
.documento .doc-datos tr:last-child td:first-child { border-bottom-left-radius: 9pt; }
.documento .doc-datos tr:last-child td:last-child { border-bottom-right-radius: 9pt; }
.documento .doc-datos p { margin: 0; font-weight: 700; }
.documento .doc-datos p.doc-rotulo { font-weight: 400; font-size: 8.25pt; color: #55534d; }

.documento .doc-cajas { margin-bottom: 9pt; table-layout: fixed; }
.documento td.doc-hueco { width: 9pt; }
.documento td.doc-caja { border: 1.25pt solid #141413; border-radius: 9pt; padding: 9pt 11pt; }
.documento .doc-caja h3 { margin-bottom: 4pt; }
.documento .doc-junta { break-inside: avoid; }
.documento .doc-grande { font-family: "Space Grotesk Variable", "Space Grotesk", Arial, sans-serif; font-weight: 700; font-size: 11.5pt; line-height: 1.35; }
.documento .doc-otro { margin-top: 7pt; }
.documento .doc-etiqueta { display: inline-block; background: #fff; border: 1pt solid #141413; border-radius: 6pt; padding: 1pt 6pt; margin: 0 2pt 3pt 0; font-size: 8.5pt; font-weight: 700; }
.documento .doc-num { display: inline-block; box-sizing: border-box; min-width: 18pt; height: 18pt; border: 1.25pt solid #141413; border-radius: 5pt; font-family: "Space Grotesk Variable", "Space Grotesk", Arial, sans-serif; font-weight: 700; font-size: 10.5pt; line-height: 15.5pt; text-align: center; }
.documento .doc-lista td { padding: 2.5pt 0; vertical-align: middle; break-inside: avoid; }
.documento .doc-lista td:first-child { width: 25pt; }
.documento .doc-lista td:last-child { width: 46pt; text-align: right; color: #55534d; white-space: nowrap; }

.documento .doc-tarjeta { margin-bottom: 9pt; }
.documento .doc-tarjeta > tbody > tr > td { border-left: 1.25pt solid #141413; border-right: 1.25pt solid #141413; padding: 8pt 11pt; }
.documento .doc-tarjeta > tbody > tr:first-child > td { border-top: 1.25pt solid #141413; border-bottom: 1.25pt solid #141413; border-radius: 9pt 9pt 0 0; padding: 6pt 11pt; }
.documento .doc-tarjeta > tbody > tr:last-child > td { border-bottom: 1.25pt solid #141413; border-radius: 0 0 9pt 9pt; }
.documento .doc-tarjeta > tbody > tr:not(:first-child):not(:last-child) > td { border-bottom: .75pt solid #cfd5e1; }
.documento .doc-tarjeta > tbody > tr:first-child { break-after: avoid; }
.documento .doc-partes td { padding-right: 12pt; }
.documento .doc-partes td:last-child { padding-right: 0; }
.documento .doc-titulo td { vertical-align: middle; }
.documento .doc-titulo td:first-child { width: 27pt; }
.documento .doc-titulo td:nth-child(3) { width: 66pt; text-align: right; font-weight: 700; font-size: 8.75pt; }
.documento .doc-titulo p { margin: 1pt 0 0; }
.documento .doc-item { margin: 0; break-inside: avoid; }
.documento .doc-item + .doc-item { margin-top: 5pt; }
.documento .doc-cod { display: inline-block; border: .75pt solid #141413; border-radius: 4pt; padding: 0 4pt; margin-right: 3pt; font-size: 7.75pt; font-weight: 700; line-height: 1.5; background: #fff; }
.documento .doc-meta { font-size: 8.75pt; color: #55534d; margin-top: 1.5pt; }
.documento .doc-generales { margin-top: 5pt; }

.documento .doc-instrumento { margin: 4pt 0 6pt; }
.documento .doc-tabla { margin-bottom: 10pt; font-size: 9pt; }
.documento .doc-tabla :is(th, td) { padding: 4.5pt 7pt; }
.documento .doc-tabla thead { display: table-header-group; }
.documento .doc-tabla thead tr { break-after: avoid; }
.documento .doc-tabla th { border-top: 1.25pt solid #141413; border-bottom: 1.25pt solid #141413; font-family: "Space Grotesk Variable", "Space Grotesk", Arial, sans-serif; font-weight: 700; background: #f3f5fb; }
.documento .doc-tabla td { border-bottom: .75pt solid #cfd5e1; }
.documento .doc-tabla :is(td, th) + :is(td, th) { border-left: .75pt solid #cfd5e1; }
.documento .doc-tabla :is(td, th):first-child { border-left: 1.25pt solid #141413; }
.documento .doc-tabla :is(td, th):last-child { border-right: 1.25pt solid #141413; }
.documento .doc-tabla th:first-child { border-top-left-radius: 9pt; }
.documento .doc-tabla th:last-child { border-top-right-radius: 9pt; }
.documento .doc-tabla tbody:last-child tr:last-child td { border-bottom: 1.25pt solid #141413; }
.documento .doc-tabla tbody:last-child tr:last-child td:first-child { border-bottom-left-radius: 9pt; }
.documento .doc-tabla tbody:last-child tr:last-child td:last-child { border-bottom-right-radius: 9pt; }
.documento .doc-tabla tr, .documento .doc-tabla.doc-rubrica tbody { break-inside: avoid; }
.documento .doc-tabla .doc-criterio td { background: #f3f5fb; font-weight: 700; }
.documento.doc-evaluacion h1 { font-size: 17pt; }
.documento.doc-evaluacion .doc-tabla { font-size: 8.5pt; line-height: 1.25; table-layout: fixed; }
.documento.doc-evaluacion .doc-tabla :is(th, td) { padding: 2.6pt 5pt; }
.documento.doc-evaluacion .doc-tabla td:has(> .doc-cuadro) { vertical-align: top; }
.documento .doc-tabla td.doc-marcado { box-shadow: inset 0 0 0 1.5pt #141413; }
.documento .doc-tabla .doc-centro { text-align: center; width: 34pt; }
.documento .doc-tabla td:has(> .doc-cuadro) { vertical-align: middle; }
.documento .doc-cuadro { display: inline-block; box-sizing: border-box; width: 11pt; height: 11pt; border: 1pt solid #141413; border-radius: 3pt; font-size: 0; overflow: hidden; vertical-align: -2pt; }
.documento .doc-cuadro.doc-hecho { background: #141413; }
.documento .doc-cuadro.doc-hecho::after { content: "✓"; display: block; margin-top: 0; color: #fff; font-size: 7.5pt; font-weight: 700; line-height: 9pt; text-align: center; }
.documento .doc-hora { font-weight: 700; white-space: nowrap; }
.documento .doc-tareas { list-style: none; margin-bottom: 3pt; padding: 0; columns: 2; column-gap: 16pt; }
.documento .doc-tareas li { break-inside: avoid; padding-left: 17pt; text-indent: -17pt; }
.documento .doc-tareas .doc-cuadro { margin-right: 3pt; text-indent: 0; }
.documento .doc-firmas { table-layout: fixed; margin-top: 44pt; break-inside: avoid; }
.documento .doc-firmas td { border-top: 1pt solid #141413; padding-top: 4pt; text-align: center; font-size: 8.75pt; color: #55534d; }
.documento .doc-firmas td.doc-hueco { border: 0; width: 24pt; }
.documento .doc-pie { margin-top: 13pt; font-size: 8.25pt; color: #5f6068; }

.documento.doc-ahorro :is(.doc-tabla th, .doc-tabla .doc-criterio td) { background: #fff; }

@container (max-width: 560px) {
  .documento h1 { font-size: 19pt; }
  .documento h1.doc-largo { font-size: 16pt; }
  .documento :is(.doc-cabeza, .doc-datos, .doc-cajas, .doc-partes) > tbody > tr > td { display: block; width: auto !important; }
  .documento .doc-cabeza td.doc-chips { padding: 0 15pt 12pt; text-align: left; white-space: normal; }
  .documento .doc-datos > tbody > tr > td { border: 0 solid #141413 !important; border-width: 0 1.25pt !important; border-radius: 0 !important; padding: 4pt 10pt; }
  .documento .doc-datos > tbody > tr:first-child > td:first-child { border-top-width: 1.25pt !important; border-radius: 9pt 9pt 0 0 !important; }
  .documento .doc-datos > tbody > tr:last-child > td:last-child { border-bottom-width: 1.25pt !important; border-radius: 0 0 9pt 9pt !important; }
  .documento .doc-cajas > tbody > tr > td.doc-hueco { height: 9pt; }
  .documento .doc-partes td { padding: 0 0 7pt; }
  .documento .doc-tareas { columns: 1; }
  .documento .doc-tabla { font-size: 8.25pt; hyphens: auto; overflow-wrap: anywhere; }
  .documento .doc-tabla.doc-rubrica { table-layout: fixed; }
  .documento .doc-tabla :is(th, td) { padding: 4pt; }
}
`;

/** Para el archivo de Word: mismos colores y mismo orden, solo con lo que Word sabe mostrar (tablas y bordes rectos). */
export const ESTILOS_WORD = `
body, p, li, td, th { font-family: Calibri, Arial, sans-serif; font-size: 10.5pt; color: #141413; }
p { margin-top: 0; margin-right: 0; margin-bottom: 3pt; margin-left: 0; }
h1, h2, h3, h4 { font-family: Calibri, Arial, sans-serif; font-weight: bold; color: #141413; margin-top: 0; margin-right: 0; margin-bottom: 3pt; margin-left: 0; page-break-after: avoid; }
h1 { font-size: 22pt; }
h2 { font-size: 15pt; margin-top: 16pt; margin-right: 0; margin-bottom: 6pt; margin-left: 0; }
h3 { font-size: 12pt; }
h4 { font-size: 10.5pt; }
ul { margin-top: 0; margin-right: 0; margin-bottom: 3pt; margin-left: 16pt; padding-top: 0; padding-right: 0; padding-bottom: 0; padding-left: 0; }
table { width: 100%; border-collapse: collapse; }
td, th { vertical-align: top; text-align: left; }
.doc-suave, .doc-meta, .doc-rotulo, .doc-pie { color: #55534d; font-size: 9pt; }
.doc-tipo { font-weight: bold; }
td.doc-chips { text-align: right; width: 34%; }
.doc-chips p { text-align: right; }
.doc-chip { font-weight: bold; }
.doc-datos p { font-weight: bold; }
.doc-datos p.doc-rotulo { font-weight: normal; }
.doc-grande { font-size: 12pt; font-weight: bold; }
.doc-num, .doc-cod, .doc-etiqueta { font-weight: bold; }
.doc-num { font-size: 13pt; }
.doc-tabla td, .doc-tabla th { font-size: 9.5pt; }
.doc-tabla td p { font-size: 9.5pt; }
.doc-tabla th { font-weight: bold; }
.doc-criterio td { font-weight: bold; }
.doc-centro { text-align: center; }
.doc-tareas { list-style: none; }
.doc-minimo { font-size: 1pt; line-height: 1pt; margin-top: 0; margin-bottom: 0; }
.doc-separa { font-size: 8pt; line-height: 8pt; margin-top: 0; margin-right: 0; margin-bottom: 0; margin-left: 0; }
`;
