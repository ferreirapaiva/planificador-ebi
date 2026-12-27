/** La misma marca que usaba la guía de primer uso: quien ya venía usando la app no vuelve a empezar. */
const CLAVE = 'planificador-ebi:guia-vista';

export function bienvenidaVista() {
  try {
    return !!localStorage.getItem(CLAVE);
  } catch {
    return true;
  }
}
export function marcarBienvenida() {
  try {
    localStorage.setItem(CLAVE, '1');
  } catch {
    /* sin almacenamiento disponible: no es grave */
  }
}
