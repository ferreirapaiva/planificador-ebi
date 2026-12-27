import { useEffect } from 'react';
import { copiaAutomatica } from '../datos/carpeta';
import { pedirAlmacenamientoPersistente } from '../datos/almacenamiento';

/** Al abrir la app: pide la protección del almacenamiento y, si hay una carpeta elegida, guarda la copia del día. */
export function RespaldoAutomatico() {
  useEffect(() => {
    pedirAlmacenamientoPersistente();
    copiaAutomatica();
  }, []);
  return null;
}
