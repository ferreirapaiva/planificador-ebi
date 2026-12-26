import type { Planificacion } from '../datos/db';
import type { Cambiar } from '../componentes/useAutoguardado';

export type PropsPaso = {
  plan: Planificacion;
  cambiar: Cambiar<Planificacion>;
};

export const alternar = <T,>(lista: T[], item: T, incluir: boolean) =>
  incluir ? (lista.includes(item) ? lista : [...lista, item]) : lista.filter((x) => x !== item);
