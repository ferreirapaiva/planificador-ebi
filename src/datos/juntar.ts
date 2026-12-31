/** Junta lo que se cambió a la vez en dos ventanas, para que ninguna pise a la otra. */

type Objeto = Record<string, unknown>;
const esObjeto = (x: unknown): x is Objeto => typeof x === 'object' && x !== null && !Array.isArray(x);
const igual = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);

/** Con qué se reconoce cada elemento de una lista: su id o su fecha; las palabras y los números, por sí mismos. */
const claveDe = (x: unknown): string | null => {
  if (typeof x === 'string' || typeof x === 'number') return `=${x}`;
  if (!esObjeto(x)) return null;
  const c = x.id ?? x.fecha ?? x.criterioId;
  return typeof c === 'string' ? c : null;
};
const comoMapa = (l: unknown[]) => {
  const m = new Map<string, unknown>();
  for (const x of l) {
    const c = claveDe(x);
    if (c === null || m.has(c)) return null;
    m.set(c, x);
  }
  return m;
};

function valor(antes: unknown, mio: unknown, otro: unknown): unknown {
  if (igual(mio, antes) || igual(mio, otro)) return otro;
  if (igual(otro, antes)) return mio;
  if (esObjeto(mio) && esObjeto(otro)) return juntar(esObjeto(antes) ? antes : {}, mio, otro);
  if (Array.isArray(mio) && Array.isArray(otro)) {
    const [a, m, o] = [comoMapa(Array.isArray(antes) ? antes : []), comoMapa(mio), comoMapa(otro)];
    if (a && m && o) {
      const lista: unknown[] = [];
      for (const [c, x] of m) {
        if (o.has(c)) lista.push(valor(a.get(c), x, o.get(c)));
        // La otra ventana lo quitó: se va, salvo que acá se haya cambiado.
        else if (!a.has(c) || !igual(a.get(c), x)) lista.push(x);
      }
      // Lo que agregó la otra ventana. Lo que estaba antes y acá no está, se quitó acá.
      for (const [c, x] of o) if (!m.has(c) && !a.has(c)) lista.push(x);
      return lista;
    }
  }
  return mio;
}

/** `antes`: de dónde partieron las dos. Si las dos cambiaron exactamente lo mismo, queda `mio`. */
export function juntar<T extends object>(antes: object, mio: T, otro: T): T {
  const [a, m, o] = [antes as Objeto, mio as Objeto, otro as Objeto];
  const r: Objeto = {};
  for (const k of new Set([...Object.keys(m), ...Object.keys(o)])) {
    const v = valor(a[k], m[k], o[k]);
    if (v !== undefined) r[k] = v;
  }
  return r as T;
}
