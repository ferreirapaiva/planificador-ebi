import { jsPDF } from 'jspdf';
import inter400 from '../fuentes/inter-400.ttf?url';
import inter700 from '../fuentes/inter-700.ttf?url';
import titulo700 from '../fuentes/space-grotesk-700.ttf?url';

/**
 * Pasa un documento de la app a PDF (A4) con texto de verdad: se puede seleccionar, buscar y copiar, y pesa poco.
 * Se arma una copia del documento con el ancho de la hoja, se mide dónde quedó cada cosa y se dibuja igual en el PDF.
 */
const MM = 25.4 / 96; // milímetros de un píxel
const MARGEN = { x: 14, arriba: 14, abajo: 16 };
const HOJA = { ancho: 210, alto: 297 };
const ANCHO = (HOJA.ancho - MARGEN.x * 2) / MM;
const ALTO = (HOJA.alto - MARGEN.arriba - MARGEN.abajo) / MM;

type RGB = [number, number, number];
type Lado = { ancho: number; color: RGB } | null;
type Caja = { tipo: 'caja'; x: number; y: number; w: number; h: number; fondo: RGB | null; lados: [Lado, Lado, Lado, Lado]; radios: [number, number, number, number] };
type Texto = { tipo: 'texto'; x: number; y: number; w: number; h: number; base: number; texto: string; letra: 'inter' | 'titulo'; negrita: boolean; tamano: number; color: RGB };
type Punto = { tipo: 'punto'; x: number; y: number; h: number; r: number };
type Item = Caja | Texto | Punto;
type Cabezal = { desde: number; hasta: number; tablaHasta: number };

const color = (css: string): RGB | null => {
  const n = css.match(/[\d.]+/g)?.map(Number);
  if (!css.startsWith('rgb') || !n || n.length < 3 || (n.length > 3 && n[3] === 0)) return null;
  return [n[0], n[1], n[2]];
};

/** Lo que hay que dibujar, con su lugar medido desde arriba del documento. */
function medir(raiz: HTMLElement) {
  const items: Item[] = [];
  const juntos: [number, number][] = [];
  const cabezales: Cabezal[] = [];
  const cortes = new Set<number>();
  const o = raiz.getBoundingClientRect();
  const lapiz = document.createElement('canvas').getContext('2d')!;
  const subida = new Map<string, number>();

  const texto = (nodo: Text, padre: HTMLElement) => {
    const s = getComputedStyle(padre);
    const tamano = parseFloat(s.fontSize);
    if (!tamano || !nodo.data.trim()) return;
    const negrita = Number(s.fontWeight) >= 600;
    const letra = s.fontFamily.includes('Grotesk') ? 'titulo' : 'inter';
    const clave = `${s.fontWeight} ${tamano}px ${s.fontFamily}`;
    if (!subida.has(clave)) {
      lapiz.font = clave;
      const m = lapiz.measureText('Hg');
      subida.set(clave, m.fontBoundingBoxAscent / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent));
    }
    const tinta = color(s.color) ?? [20, 20, 19];
    let actual: Texto | null = null;
    const agregar = (t: string, r: DOMRect) => {
      const x = r.left - o.left, y = r.top - o.top;
      if (actual && Math.abs(actual.y - y) < 2 && x >= actual.x) {
        actual.texto += ` ${t}`;
        actual.w = x + r.width - actual.x;
        return;
      }
      actual = { tipo: 'texto', x, y, w: r.width, h: r.height, base: y + r.height * subida.get(clave)!, texto: t, letra, negrita, tamano, color: tinta };
      items.push(actual);
    };
    const rango = document.createRange();
    for (const m of nodo.data.matchAll(/[^\s]+/g)) {
      rango.setStart(nodo, m.index);
      rango.setEnd(nodo, m.index + m[0].length);
      const partes = [...rango.getClientRects()].filter((r) => r.width > 0);
      if (partes.length === 1) agregar(m[0], partes[0]);
      else if (partes.length > 1) {
        // La palabra quedó partida en dos renglones: se junta letra por letra.
        let trozo = '', caja: DOMRect | null = null, pos = m.index;
        for (const letraSuelta of m[0]) {
          rango.setStart(nodo, pos);
          rango.setEnd(nodo, (pos += letraSuelta.length));
          const r = rango.getBoundingClientRect();
          if (caja && Math.abs(r.top - caja.top) > 2) {
            agregar(trozo, caja);
            trozo = '';
            caja = null;
          }
          trozo += letraSuelta;
          caja = caja ? new DOMRect(caja.left, caja.top, r.right - caja.left, caja.height) : r;
        }
        if (caja) agregar(trozo, caja);
      }
    }
  };

  const recorrer = (el: HTMLElement) => {
    const s = getComputedStyle(el);
    if (s.display === 'none') return;
    const r = el.getBoundingClientRect();
    const c = { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
    if (el !== raiz && c.w > 0 && c.h > 0) {
      const radio = (v: string) => Math.min(parseFloat(v) || 0, c.w / 2, c.h / 2);
      const radios: Caja['radios'] = [radio(s.borderTopLeftRadius), radio(s.borderTopRightRadius), radio(s.borderBottomRightRadius), radio(s.borderBottomLeftRadius)];
      const sombra = s.boxShadow.match(/^(rgb[^)]*\)) (-?[\d.]+)px (-?[\d.]+)px/);
      if (sombra) items.push({ tipo: 'caja', ...c, x: c.x + Number(sombra[2]), y: c.y + Number(sombra[3]), fondo: color(sombra[1]), lados: [null, null, null, null], radios });
      const lado = (ancho: string, estilo: string, tono: string): Lado => {
        const rgb = color(tono);
        return parseFloat(ancho) > 0 && estilo !== 'none' && rgb ? { ancho: parseFloat(ancho), color: rgb } : null;
      };
      const lados: Caja['lados'] = [
        lado(s.borderTopWidth, s.borderTopStyle, s.borderTopColor),
        lado(s.borderRightWidth, s.borderRightStyle, s.borderRightColor),
        lado(s.borderBottomWidth, s.borderBottomStyle, s.borderBottomColor),
        lado(s.borderLeftWidth, s.borderLeftStyle, s.borderLeftColor),
      ];
      const fondo = color(s.backgroundColor);
      if (fondo || lados.some(Boolean)) items.push({ tipo: 'caja', ...c, fondo, lados, radios });

      if (s.display !== 'inline') cortes.add(c.y);
      if (s.breakInside === 'avoid') juntos.push([c.y, c.y + c.h]);
      const sigue = el.nextElementSibling as HTMLElement | null;
      if (s.breakAfter === 'avoid' && sigue) {
        // Un título nunca queda solo al pie: lleva con él, por lo menos, el comienzo de lo que sigue.
        const q = sigue.getBoundingClientRect();
        juntos.push([c.y, q.top - o.top + Math.min(q.height, 40)]);
      }
      if (el.tagName === 'THEAD') {
        const fila = (sigue?.querySelector('tr') ?? sigue)?.getBoundingClientRect();
        if (fila) juntos.push([c.y, fila.bottom - o.top]);
        const tabla = el.parentElement!.getBoundingClientRect();
        cabezales.push({ desde: c.y, hasta: c.y + c.h, tablaHasta: tabla.bottom - o.top });
      }
      if (s.display === 'list-item' && s.listStyleType === 'disc') {
        const linea = parseFloat(s.lineHeight) || c.h;
        items.push({ tipo: 'punto', x: c.x - parseFloat(s.fontSize) * 0.72, y: c.y + linea / 2, h: 1, r: parseFloat(s.fontSize) * 0.17 });
      }
    }
    for (const n of el.childNodes) {
      if (n instanceof Text) texto(n, el);
      else if (n instanceof HTMLElement) recorrer(n);
    }
  };
  recorrer(raiz);
  return { items, juntos, cabezales, cortes, alto: o.height };
}

type Pagina = { desde: number; hasta: number; cabezal: Cabezal | null };

/** Dónde termina cada hoja: sin partir renglones y, mientras se pueda, sin partir tarjetas ni filas. */
export function paginar({ items, juntos, cabezales, cortes, alto }: Omit<ReturnType<typeof medir>, 'items'> & { items: Item[] }, altoHoja = ALTO): Pagina[] {
  const renglones = items.filter((i): i is Texto => i.tipo === 'texto');
  const posibles = [...new Set([...cortes, ...renglones.map((t) => t.y)])].sort((a, b) => a - b).filter((y) => !renglones.some((t) => t.y + 1 < y && t.y + t.h - 1 > y));
  const fin = Math.max(0, ...items.map((i) => i.y + i.h));
  const total = Math.min(alto, fin);
  const paginas: Pagina[] = [];
  let desde = 0;
  while (desde < total - 1) {
    const cabezal = desde > 0 ? cabezales.find((c) => c.hasta < desde + 1 && c.tablaHasta > desde + 1 && c.hasta - c.desde < altoHoja / 4) ?? null : null;
    const lugar = altoHoja - (cabezal ? cabezal.hasta - cabezal.desde : 0);
    if (total - desde <= lugar) {
      paginas.push({ desde, hasta: total + 8, cabezal });
      break;
    }
    const entran = posibles.filter((y) => y > desde + 1 && y <= desde + lugar);
    const mejor = (max: number) => entran.filter((y) => !juntos.some(([a, b]) => b - a <= max && a + 1 < y && b - 1 > y)).at(-1) ?? 0;
    // Primero respeta todo lo que va junto; si dejaría más de media hoja en blanco, permite partir lo más grande.
    let hasta = mejor(altoHoja);
    if (hasta - desde < lugar * 0.45) hasta = Math.max(hasta, mejor(altoHoja * 0.4));
    if (hasta <= desde) hasta = entran.at(-1) ?? desde + lugar;
    paginas.push({ desde, hasta, cabezal });
    desde = hasta;
  }
  return paginas.length ? paginas : [{ desde: 0, hasta: alto, cabezal: null }];
}

const aBase64 = async (url: string) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`No se pudo leer la letra ${url}`);
  const b = new Uint8Array(await r.arrayBuffer());
  let t = '';
  for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192));
  return btoa(t);
};

export async function crearPDF(elemento: HTMLElement, titulo: string, pie: string): Promise<jsPDF> {
  const mesa = document.createElement('div');
  mesa.className = 'papel';
  mesa.setAttribute('aria-hidden', 'true');
  mesa.style.cssText = `position:absolute;left:-20000px;top:0;width:${ANCHO}px;background:#fff;`;
  const copia = elemento.cloneNode(true) as HTMLElement;
  mesa.append(copia);
  document.body.append(mesa);
  try {
    await document.fonts.ready;
    const letras = await Promise.all([inter400, inter700, titulo700].map(aBase64));
    const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
    ([['inter', 'normal'], ['inter', 'bold'], ['titulo', 'bold']] as const).forEach(([n, e], i) => {
      doc.addFileToVFS(`${n}-${e}.ttf`, letras[i]);
      doc.addFont(`${n}-${e}.ttf`, n, e);
    });
    doc.setProperties({ title: titulo, creator: 'Planificador EBI' });
    doc.setLanguage('es-UY');

    const medidas = medir(copia);
    const paginas = paginar(medidas);
    paginas.forEach((p, i) => {
      if (i) doc.addPage();
      let y0 = 0;
      if (p.cabezal) {
        const { desde, hasta } = p.cabezal;
        for (const it of medidas.items) if (it.y >= desde - 1 && it.y + it.h <= hasta + 1) dibujar(doc, it, -desde, desde, hasta);
        y0 = hasta - desde;
      }
      for (const it of medidas.items) {
        const centro = it.y + it.h / 2;
        if (it.tipo === 'caja' ? it.y < p.hasta - 0.5 && it.y + it.h > p.desde + 0.5 : centro >= p.desde && centro < p.hasta) dibujar(doc, it, y0 - p.desde, p.desde, p.hasta);
      }
      doc.setTextColor(95, 96, 104);
      const yPie = HOJA.alto - 8;
      escribir(doc, recortar(doc, pie, 130), 'inter', false, 8, MARGEN.x, yPie);
      const n = `Página ${i + 1} de ${paginas.length}`;
      escribir(doc, n, 'inter', false, 8, HOJA.ancho - MARGEN.x - doc.getTextWidth(n), yPie);
    });
    return doc;
  } finally {
    mesa.remove();
  }
}

function recortar(doc: jsPDF, t: string, max: number) {
  doc.setFont('inter', 'normal').setFontSize(8);
  if (doc.getTextWidth(t) <= max) return t;
  while (t && doc.getTextWidth(`${t}…`) > max) t = t.slice(0, -1);
  return `${t.trimEnd()}…`;
}

function dibujar(doc: jsPDF, it: Item, corrida: number, desde: number, hasta: number) {
  const X = (x: number) => MARGEN.x + x * MM;
  const Y = (y: number) => MARGEN.arriba + (y + corrida) * MM;
  if (it.tipo === 'punto') {
    doc.setFillColor(20, 20, 19);
    doc.circle(X(it.x), Y(it.y), it.r * MM, 'F');
    return;
  }
  if (it.tipo === 'texto') {
    doc.setTextColor(...it.color);
    escribir(doc, it.texto, it.letra, it.negrita, (it.tamano * 72) / 96, X(it.x), Y(it.base), it.w * MM);
    return;
  }
  // Un recuadro que sigue en otra hoja se dibuja abierto de ese lado.
  const sigueArriba = it.y < desde - 0.5, sigueAbajo = it.y + it.h > hasta + 0.5;
  const y1 = sigueArriba ? desde : it.y, y2 = sigueAbajo ? hasta : it.y + it.h;
  const radios = [sigueArriba ? 0 : it.radios[0], sigueArriba ? 0 : it.radios[1], sigueAbajo ? 0 : it.radios[2], sigueAbajo ? 0 : it.radios[3]] as Caja['radios'];
  const lados = [sigueArriba ? null : it.lados[0], it.lados[1], sigueAbajo ? null : it.lados[2], it.lados[3]] as Caja['lados'];
  if (it.fondo) {
    doc.setFillColor(...it.fondo);
    contorno(doc, X(it.x), Y(y1), it.w * MM, (y2 - y1) * MM, radios.map((r) => r * MM), 'F');
  }
  const [a] = lados;
  if (!lados.some(Boolean)) return;
  if (a && lados.every((l) => l && l.ancho === a.ancho && l.color.join() === a.color.join())) {
    const g = a.ancho / 2;
    doc.setDrawColor(...a.color).setLineWidth(a.ancho * MM);
    contorno(doc, X(it.x + g), Y(y1 + g), (it.w - g * 2) * MM, (y2 - y1 - g * 2) * MM, radios.map((r) => Math.max(0, r - g) * MM), 'S');
    return;
  }
  // Lados distintos: cada uno con su línea y, en cada esquina redondeada, un arco.
  const x1 = it.x, x2 = it.x + it.w;
  const [arriba, derecha, abajo, izquierda] = lados;
  const m = (l: Lado) => (l ? l.ancho / 2 : 0);
  const linea = (l: Lado, ax: number, ay: number, bx: number, by: number) => {
    if (!l) return;
    doc.setDrawColor(...l.color).setLineWidth(l.ancho * MM);
    doc.line(X(ax), Y(ay), X(bx), Y(by));
  };
  const [r0, r1, r2, r3] = radios;
  linea(arriba, x1 + r0, y1 + m(arriba), x2 - r1, y1 + m(arriba));
  linea(derecha, x2 - m(derecha), y1 + r1, x2 - m(derecha), y2 - r2);
  linea(abajo, x1 + r3, y2 - m(abajo), x2 - r2, y2 - m(abajo));
  linea(izquierda, x1 + m(izquierda), y1 + r0, x1 + m(izquierda), y2 - r3);
  const K = 0.5523;
  /** Arco de la esquina (cx, cy): sale del lado horizontal y termina en el vertical. */
  const arco = (l: Lado, r: number, cx: number, cy: number, sx: 1 | -1, sy: 1 | -1) => {
    if (!l || r <= 0) return;
    const g = l.ancho / 2, q = r - g;
    doc.setDrawColor(...l.color).setLineWidth(l.ancho * MM);
    doc.lines([[-sx * q * K * MM, 0, -sx * q * MM, sy * q * (1 - K) * MM, -sx * q * MM, sy * q * MM]], X(cx + sx * r), Y(cy + sy * g), [1, 1], 'S');
  };
  arco(arriba && izquierda, r0, x1, y1, 1, 1);
  arco(arriba && derecha, r1, x2, y1, -1, 1);
  arco(abajo && derecha, r2, x2, y2, -1, -1);
  arco(abajo && izquierda, r3, x1, y2, 1, -1);
}

/** Rectángulo con cada esquina a su medida: arriba izquierda, arriba derecha, abajo derecha, abajo izquierda. */
function contorno(doc: jsPDF, x: number, y: number, w: number, h: number, [a, b, c, d]: number[], modo: 'F' | 'S') {
  if (!a && !b && !c && !d) {
    doc.rect(x, y, w, h, modo);
    return;
  }
  const k = 0.5523;
  doc.lines(
    [
      [w - a - b, 0],
      [b * k, 0, b, b * (1 - k), b, b],
      [0, h - b - c],
      [0, c * k, -c * (1 - k), c, -c, c],
      [-(w - c - d), 0],
      [-d * k, 0, -d, -d * (1 - k), -d, -d],
      [0, -(h - d - a)],
      [0, -a * k, a * (1 - k), -a, a, -a],
    ],
    x + a,
    y,
    [1, 1],
    modo,
    true,
  );
}

const enLetra = (doc: jsPDF, c: string) => {
  const { metadata } = doc.getFont() as unknown as { metadata: { characterToGlyph: (n: number) => number } };
  return c === ' ' || !!metadata.characterToGlyph(c.codePointAt(0)!);
};

/** Escribe un renglón del ancho que tenía en pantalla. Lo que la letra no trae (emojis, flechas) va como dibujo. */
function escribir(doc: jsPDF, texto: string, letra: 'inter' | 'titulo', negrita: boolean, puntos: number, x: number, y: number, ancho?: number) {
  doc.setFont(letra, negrita || letra === 'titulo' ? 'bold' : 'normal').setFontSize(puntos);
  const t = texto.normalize('NFC');
  const simbolos = [...new Intl.Segmenter('es', { granularity: 'grapheme' }).segment(t)].map((s) => s.segment);
  const partes: { texto: string; dibujo: boolean }[] = [];
  for (const c of simbolos) {
    const dibujo = ![...c].every((u) => enLetra(doc, u));
    const ultima = partes.at(-1);
    if (ultima && ultima.dibujo === dibujo && !dibujo) ultima.texto += c;
    else partes.push({ texto: c, dibujo });
  }
  const mmPorPunto = 25.4 / 72;
  const lapiz = document.createElement('canvas').getContext('2d')!;
  const anchoDibujo = (c: string) => {
    lapiz.font = `${negrita ? 700 : 400} 100px "Inter Variable", sans-serif`;
    return (lapiz.measureText(c).width / 100) * puntos * mmPorPunto;
  };
  const natural = partes.reduce((s, p) => s + (p.dibujo ? anchoDibujo(p.texto) : doc.getTextWidth(p.texto)), 0);
  const aire = ancho && simbolos.length > 1 ? Math.max(-0.12, Math.min(0.12, (ancho - natural) / (simbolos.length - 1))) : 0;
  for (const p of partes) {
    if (!p.dibujo) {
      doc.text(p.texto, x, y, { charSpace: aire });
      x += doc.getTextWidth(p.texto) + aire * p.texto.length;
      continue;
    }
    const w = anchoDibujo(p.texto);
    const alto = puntos * mmPorPunto * 1.4;
    const hoja = document.createElement('canvas');
    const escala = 14; // puntos de dibujo por milímetro
    hoja.width = Math.max(1, Math.ceil(w * escala));
    hoja.height = Math.ceil(alto * escala);
    const g = hoja.getContext('2d')!;
    g.font = `${negrita ? 700 : 400} ${puntos * mmPorPunto * escala}px "Inter Variable", sans-serif`;
    g.fillStyle = doc.getTextColor();
    g.fillText(p.texto, 0, alto * escala * 0.76);
    doc.addImage(hoja, 'PNG', x, y - alto * 0.76, w, alto);
    x += w + aire;
  }
}
