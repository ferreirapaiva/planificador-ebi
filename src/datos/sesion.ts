import { liveQuery, type EntityTable } from 'dexie';
import { db } from './db';
import { juntar } from './juntar';

export type EstadoGuardado = 'guardado' | 'guardando' | 'error';
type Base = { id: string; modificada: number };
export type Cambiar<T> = (parcial: Partial<T> | ((x: T) => Partial<T>)) => void;

export type OpcionesDocumento<T> = {
  /** Lo que ya se tiene leído, para mostrarlo sin esperar. */
  inicial?: T;
  /** Si todavía no existe, con qué se empieza (se guarda recién al escribir). Sin esto, no encontrarlo es un error. */
  nuevo?: () => T;
  /** Cuándo se considera vacío, y si se borra al guardar o recién al salir. */
  vacio?: (x: T) => boolean;
  borrarVacio?: 'guardar' | 'salir';
  ajustar?: (nuevo: T, parcial: Partial<T>) => T;
  alGuardar?: (x: T) => void;
};

/** Tablas donde se escribe con autoguardado, y dónde quedan los cambios si la ventana se cierra de golpe. */
const PREFIJO = 'planificador-ebi:sin-guardar:';
const ESPERA = 500;

type Tabla = { name: string; get: (id: string) => Promise<Base | undefined>; put: (x: Base) => Promise<unknown>; delete: (id: string) => Promise<void> };
const enTransaccion = <R,>(t: Tabla, f: () => Promise<R>) => db.transaction('rw', t.name, f);

/** Lo que está abierto ahora en esta ventana. */
const abiertas = new Set<Sesion<never>>();

/**
 * Un documento abierto: guarda solo, medio segundo después del último cambio. Si otra ventana lo cambia, lo trae;
 * si las dos escribieron a la vez, junta los cambios.
 */
export class Sesion<T extends Base> {
  doc: T | null | undefined;
  estado: EstadoGuardado = 'guardado';
  private base: T | null;
  private sucio = false;
  private guardando = false;
  private perdido = false;
  private propios = new Set<number>();
  private temporizador = 0;
  private cola: Promise<unknown> = Promise.resolve();
  private suscripcion: { unsubscribe: () => void };
  private t: Tabla;

  constructor(tabla: EntityTable<T, 'id'>, private id: string, private op: OpcionesDocumento<T>, private avisar: () => void) {
    this.t = tabla as unknown as Tabla;
    this.doc = op.inicial;
    this.base = op.inicial ?? null;
    abiertas.add(this as unknown as Sesion<never>);
    this.suscripcion = liveQuery(() => this.t.get(id) as Promise<T | undefined>).subscribe((x) => this.recibir(x));
  }

  /** Lo que hay guardado, cada vez que cambia (acá o en otra ventana). */
  private recibir(g: T | undefined) {
    if (this.guardando) {
      this.perdido = true;
      return;
    }
    if (g && this.propios.has(g.modificada)) return;
    if (!g) {
      const seVacio = !!this.op.nuevo && !this.sucio && !!this.base?.modificada && !this.propios.has(this.base.modificada);
      if (this.doc && !seVacio) return;
      this.base = null;
      this.doc = this.op.nuevo?.() ?? null;
    } else {
      if (this.doc && this.base?.modificada === g.modificada) return;
      this.doc = this.sucio && this.doc ? juntar(this.base ?? {}, this.doc, g) : g;
      this.base = g;
    }
    this.avisar();
  }

  cambiar: Cambiar<T> = (parcial) => {
    if (!this.doc) return;
    const c = typeof parcial === 'function' ? parcial(this.doc) : parcial;
    const nuevo = { ...this.doc, ...c, modificada: Date.now() };
    this.doc = this.op.ajustar ? this.op.ajustar(nuevo, c) : nuevo;
    this.sucio = true;
    this.estado = 'guardando';
    clearTimeout(this.temporizador);
    this.temporizador = setTimeout(() => void this.guardarYa(), ESPERA) as unknown as number;
    this.avisar();
  };

  guardarYa = async (): Promise<T | null> => {
    clearTimeout(this.temporizador);
    this.cola = this.cola.then(() => this.guardar());
    await this.cola;
    return this.doc ?? null;
  };

  private async guardar() {
    if (!this.sucio || !this.doc) return;
    const mio = this.doc, previa = this.base;
    this.sucio = false;
    this.guardando = true;
    try {
      const final = await enTransaccion(this.t, async () => {
        const g = (await this.t.get(this.id)) as T | undefined;
        const junto = g && g.modificada !== previa?.modificada ? juntar(previa ?? {}, mio, g) : mio;
        const x = { ...junto, modificada: Math.max(Date.now(), (g?.modificada ?? 0) + 1) };
        this.propios.add(x.modificada);
        if (this.op.borrarVacio === 'guardar' && this.op.vacio?.(x)) await this.t.delete(this.id);
        else await this.t.put(x);
        return x;
      });
      this.base = final;
      // Se pudo seguir escribiendo mientras se guardaba.
      const siguio = this.doc !== mio;
      this.doc = siguio ? juntar(mio, this.doc, final) : final;
      this.estado = siguio ? 'guardando' : 'guardado';
      if (!siguio) olvidar(this.clave);
      this.op.alGuardar?.(final);
    } catch (e) {
      console.error(e);
      this.sucio = true;
      this.estado = 'error';
    }
    this.guardando = false;
    if (this.perdido) {
      this.perdido = false;
      const g = (await this.t.get(this.id).catch(() => undefined)) as T | undefined;
      if (g) this.recibir(g);
    }
    this.avisar();
  }

  private get clave() {
    return `${PREFIJO}${this.t.name}|${this.id}`;
  }

  /**
   * La ventana se está por cerrar u ocultar. Guardar lleva un instante que quizás no hay: se anota también
   * en el momento, y si no llegó a guardarse se recupera al volver a abrir la app.
   */
  asegurar() {
    if (!this.sucio && !this.guardando) return;
    try {
      localStorage.setItem(this.clave, JSON.stringify({ tabla: this.t.name, previa: this.base, mio: this.doc }));
    } catch {
      /* sin lugar: queda el intento de guardar */
    }
    void this.guardarYa();
  }

  /** Al salir de la pantalla: guarda lo último y, si quedó vacío, lo borra. */
  cerrar() {
    abiertas.delete(this as unknown as Sesion<never>);
    this.suscripcion.unsubscribe();
    this.avisar = () => {};
    void this.guardarYa().then(async (x) => {
      const otra = [...abiertas].some((s) => (s as unknown as Sesion<Base>).id === this.id);
      if (x && !otra && !this.sucio && this.op.borrarVacio === 'salir' && this.op.vacio?.(x)) await this.t.delete(this.id);
    });
  }
}

const olvidar = (clave: string) => {
  try {
    localStorage.removeItem(clave);
  } catch {
    /* sin almacenamiento */
  }
};

/** Guarda lo que quedó anotado cuando se cerró la ventana en medio de un cambio. */
export async function recuperarSinGuardar() {
  let claves: string[] = [];
  try {
    claves = Object.keys(localStorage).filter((k) => k.startsWith(PREFIJO));
  } catch {
    return;
  }
  for (const k of claves) {
    try {
      const { tabla, previa, mio } = JSON.parse(localStorage.getItem(k) ?? '') as { tabla: string; previa: Base | null; mio: Base };
      const t = db.table(tabla) as unknown as Tabla;
      await enTransaccion(t, async () => {
        const g = await t.get(mio.id);
        const junto = g && g.modificada !== previa?.modificada ? juntar(previa ?? {}, mio, g) : mio;
        await t.put({ ...junto, modificada: Math.max(Date.now(), (g?.modificada ?? 0) + 1) });
      });
    } catch (e) {
      console.error(e);
    }
    olvidar(k);
  }
}

/** Al cerrar, recargar o pasar a otra aplicación (en el celular, muchas veces es lo último que se llega a saber). */
export function vigilarCierre() {
  const asegurar = () => abiertas.forEach((s) => s.asegurar());
  window.addEventListener('pagehide', asegurar);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && asegurar());
}
