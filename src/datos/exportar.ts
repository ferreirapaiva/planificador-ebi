import { ESTILOS_WORD } from '../documentos/diseno';

const nombreArchivo = (titulo: string) =>
  (titulo || 'planificacion')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .toLowerCase()
    .slice(0, 60) || 'planificacion';

/**
 * Descarga el documento como PDF (A4), sin pasar por el diálogo de impresión.
 * Lo que arma el PDF se carga solo cuando se usa, para no hacer más lenta la app.
 */
export async function descargarPDF(elemento: HTMLElement, titulo: string, pie: string) {
  const { crearPDF } = await import('./pdf');
  const doc = await crearPDF(elemento, titulo, pie);
  doc.save(`${nombreArchivo(titulo)}.pdf`);
}

const LINEA = '1pt solid #141413';
/** Borde y aire de cada clase de celda. Van escritos en la celda: es lo que respetan Word, LibreOffice y Google Docs. */
const CELDAS: [string, { borde?: string; aire: string }][] = [
  ['.doc-cabeza td', { borde: LINEA, aire: '8pt 10pt' }],
  ['.doc-datos td', { borde: LINEA, aire: '4pt 7pt' }],
  ['td.doc-hueco', { aire: '0pt 0pt' }],
  ['td.doc-caja, td.doc-banda', { borde: LINEA, aire: '6pt 9pt' }],
  ['td.doc-cuerpo', { borde: LINEA, aire: '5pt 9pt' }],
  ['.doc-tabla th, .doc-tabla td', { borde: LINEA, aire: '3pt 6pt' }],
  ['.doc-lista td', { aire: '2pt 3pt' }],
  ['.doc-firmas td', { aire: '4pt 4pt' }],
];

/**
 * Cada tarjeta pasa a ser una sola tabla de seis columnas, sin tablas adentro: se edita mejor
 * y no traba a LibreOffice cuando el documento es largo.
 */
function aplanar(tarjeta: HTMLTableElement) {
  for (const fila of [...tarjeta.rows]) {
    const celda = fila.cells[0];
    const interna = celda.querySelector<HTMLTableElement>(':scope > table');
    if (!interna) {
      celda.colSpan = 6;
      continue;
    }
    const nuevas = [...interna.rows[0].cells];
    if (interna.matches('.doc-titulo')) {
      // El número pasa a estar delante del título.
      const [numero, titulo] = nuevas;
      titulo.querySelector('h3')?.prepend(`${numero.textContent}. `);
      nuevas.shift();
    }
    nuevas.forEach((c, i) => {
      c.className = `${celda.className} ${i ? 'doc-sigue' : ''} ${i < nuevas.length - 1 ? 'doc-continua' : ''}`;
      const titulo = interna.matches('.doc-titulo') && nuevas.length === 2;
      c.colSpan = titulo ? (i ? 1 : 5) : 6 / nuevas.length;
      c.style.width = `${Math.round((c.colSpan / 6) * 100)}%`;
      c.style.background = celda.style.background;
      if (titulo && i) c.classList.add('doc-derecha');
    });
    celda.replaceWith(...nuevas);
  }
}

/** Copia del documento con lo que Word necesita: tablas simples, bordes rectos y un renglón chico entre una y otra. */
function paraWord(elemento: HTMLElement) {
  const copia = elemento.cloneNode(true) as HTMLElement;
  copia.querySelectorAll<HTMLTableElement>('.doc-tarjeta').forEach(aplanar);
  copia.querySelectorAll<HTMLTableElement>('table').forEach((t) => {
    const fondoTabla = t.style.backgroundColor;
    t.removeAttribute('style');
    t.setAttribute('width', '100%');
    t.setAttribute('cellspacing', '0');
    t.setAttribute('border', '0');
    for (const fila of t.rows) {
      // Una fila muy larga sí puede seguir en la hoja que viene.
      if ((fila.textContent ?? '').length < 900) fila.style.pageBreakInside = 'avoid';
      const anchos = [...fila.cells].filter((c) => !c.classList.contains('doc-hueco')).length;
      for (const c of fila.cells) {
        const fondo = c.style.backgroundColor || fondoTabla;
        const { borde, aire } = CELDAS.find(([s]) => c.matches(s))?.[1] ?? { borde: undefined, aire: '0pt 0pt' };
        const [vertical, lado] = aire.split(' ');
        const ancho = c.classList.contains('doc-hueco') ? '2%' : c.classList.contains('doc-centro') ? '9%' : c.classList.contains('doc-chips') ? '38%' : c.style.width || (t.matches('.doc-cajas, .doc-datos') ? `${Math.floor(98 / anchos)}%` : t.matches('.doc-lista') ? (c.cellIndex === 0 ? '10%' : c.cellIndex === 2 ? '24%' : '66%') : '');
        c.removeAttribute('style');
        c.setAttribute('valign', t.matches('.doc-cabeza, .doc-lista') ? 'middle' : 'top');
        if (ancho) c.setAttribute('width', ancho);
        const tono = fondo ? aHex(fondo) : c.matches('.doc-tabla thead th, .doc-criterio td') ? '#f3f5fb' : '#ffffff';
        // Las tablas de adentro de una tarjeta toman el color de la tarjeta.
        if (!t.parentElement?.closest('td')) c.setAttribute('bgcolor', tono);
        const continua = c.matches('.doc-continua') || (t.matches('.doc-cabeza') && !!c.nextElementSibling);
        const sigue = c.matches('.doc-sigue') || (t.matches('.doc-cabeza') && !!c.previousElementSibling);
        c.style.cssText = [
          // Los cuatro lados por separado: con el atajo «border», LibreOffice pierde el borde y el aire de la izquierda.
          borde ? `border-top:${borde};border-bottom:${borde};border-left:${sigue ? `1pt solid ${tono}` : borde};border-right:${continua ? `1pt solid ${tono}` : borde}` : 'border:none',
          `padding-top:${vertical};padding-bottom:${vertical};padding-left:${lado};padding-right:${lado}`,
          !t.parentElement?.closest('td') ? `background:${tono}` : '',
        ].filter(Boolean).join(';');
        // Una tabla no puede ser lo primero de una celda: LibreOffice la pasa a la celda de arriba.
        if (c.firstElementChild?.tagName === 'TABLE') {
          const p = document.createElement('p');
          p.className = 'doc-minimo';
          p.innerHTML = '&nbsp;';
          c.prepend(p);
        }
        if (c.matches('.doc-chips, .doc-derecha, .doc-lista td:nth-child(3)')) {
          c.align = 'right';
          c.querySelectorAll('p').forEach((p) => (p.align = 'right'));
        }
      }
    }
    if (!t.parentElement?.closest('td')) {
      const p = document.createElement('p');
      p.className = 'doc-separa';
      p.innerHTML = '&nbsp;';
      t.after(p);
    }
  });
  // Los numeritos no llevan fondo (quedaría una mancha detrás de la letra) y los espacios van en el color del título.
  copia.querySelectorAll('span[style]').forEach((e) => e.removeAttribute('style'));
  const letra = copia.querySelector<HTMLElement>('.doc-cabeza h1')?.style.color;
  if (letra) copia.querySelectorAll<HTMLElement>('.doc-chip').forEach((e) => (e.style.color = aHex(letra)));
  copia.querySelectorAll('.doc-etiqueta').forEach((e, i, todas) => {
    if (todas[i + 1] && e.closest('p') === todas[i + 1].closest('p')) e.append(',');
  });
  return copia.outerHTML;
}
const aHex = (rgb: string) => `#${(rgb.match(/\d+/g) ?? []).slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('')}`;
const escapar = (t: string) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

/**
 * Descarga el documento como archivo de Word (.doc). Word, LibreOffice y Google Docs abren este formato
 * (HTML con estilos) y permiten seguir editándolo.
 */
export function descargarWord(elemento: HTMLElement, titulo: string) {
  const html = `<!DOCTYPE html><html lang="es" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${escapar(titulo)}</title>
<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View></w:WordDocument></xml><![endif]-->
<style>@page { size: 21cm 29.7cm; margin: 1.6cm; } @page Hoja { size: 21cm 29.7cm; margin: 1.6cm; } div.Hoja { page: Hoja; } ${ESTILOS_WORD}</style></head>
<body><div class="Hoja">${paraWord(elemento)}</div></body></html>`;
  const blob = new Blob(['﻿', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${nombreArchivo(titulo)}.doc`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
