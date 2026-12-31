/** Pruebas de la copia de seguridad, lo que queda vacío, los grupos y los feriados: `npm run probar`. Datos inventados. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const guardado = new Map<string, string>();
Object.assign(globalThis, { localStorage: { getItem: (k: string) => guardado.get(k) ?? null, setItem: (k: string, v: string) => void guardado.set(k, v), removeItem: (k: string) => void guardado.delete(k) } });

const { chequeosDe } = await import('../src/datos/avance');
const { anotarComoSalio, comoSalio, diaAnterior, diaSiguiente, registroNuevo, resumenDeRegistro } = await import('../src/datos/aula');
const { calendarioPorDefecto, motivoSinClase } = await import('../src/datos/calendario');
const { nivelesActuales, planificacionVacia } = await import('../src/datos/db');
const { mismoGrupo } = await import('../src/datos/grupos');
const { cuantasHojas, leerHojas, restaurarHojas } = await import('../src/datos/hojasGuardadas');
const { planAnualVacio } = await import('../src/datos/planAnual');
const { juntar } = await import('../src/datos/juntar');
const { actualizarFijos, bloqueFijo, colocarClase, fijosDesdeSemana, ponerFijos, sinCompletar, textoDias } = await import('../src/datos/horarioFijo');
const { fechasDel, planSemanalVacio } = await import('../src/datos/planSemanal');
const { leerRespaldo } = await import('../src/datos/respaldo');
const { anualVacio, semanalVacio } = await import('../src/datos/vacios');

let n = 0;
const prueba = async (nombre: string, f: () => void | Promise<void>) => { try { await f(); n++; } catch (e) { console.error(`✗ ${nombre}`); throw e; } };
const perfil = { docente: 'Alex', escuela: 'Escuela de prueba', grupo: '4.º A' };
const huella = (partes: unknown[]) => createHash('sha256').update(JSON.stringify(partes)).digest('hex');
const archivo = (x: object) => new File([JSON.stringify(x)], 'copia.json');
const comun = { app: 'planificador-ebi', version: 2, fecha: '2027-04-01T00:00:00Z', planificaciones: [], planesAnuales: [], planesSemanales: [], grupos: [], seguimiento: [] };
const completa = { ...comun, asistencia: [], evaluaciones: [], diario: [], ptps: [], periodosJuicios: [], juicios: [] };
const hojas = { 'hojas-favs': [{ id: 'f1', name: 'Sumas' }] };

await prueba('las copias anteriores se siguen verificando y las nuevas traen las hojas', async () => {
  await leerRespaldo(archivo({ ...comun, huella: huella([[], [], [], [], []]) }));
  await leerRespaldo(archivo({ ...completa, huella: huella([[], [], [], [], [], [], [], [], [], [], []]) }));
  const r = await leerRespaldo(archivo({ ...completa, hojas, huella: huella([[], [], [], [], [], [], [], [], [], [], [], hojas]) }));
  assert.deepEqual(r.hojas, hojas);
  await assert.rejects(leerRespaldo(archivo({ ...completa, hojas: { 'hojas-favs': [] }, huella: huella([[], [], [], [], [], [], [], [], [], [], [], hojas]) })), /dañado o fue modificado/);
});
await prueba('restaurar las hojas suma sin pisar', () => {
  assert.equal(leerHojas(), undefined);
  localStorage.setItem('hojas-favs', JSON.stringify([{ id: 'f1', name: 'La mía' }]));
  localStorage.setItem('hojas-v2', JSON.stringify({ esc: 'actual' }));
  const n = restaurarHojas({ 'hojas-favs': [{ id: 'f1', name: 'Vieja' }, { id: 'f2', name: 'Restas' }], 'hojas-preguntas': [{ id: 'p1' }], 'hojas-v2': { esc: 'vieja' }, 'hojas-historial': 'roto' });
  assert.equal(n, 2);
  assert.deepEqual(leerHojas(), { 'hojas-favs': [{ id: 'f1', name: 'La mía' }, { id: 'f2', name: 'Restas' }], 'hojas-preguntas': [{ id: 'p1' }], 'hojas-v2': { esc: 'actual' } });
  assert.equal(cuantasHojas(leerHojas()), 3);
  assert.equal(restaurarHojas(undefined), 0);
});
await prueba('qué cuenta como plan vacío', () => {
  const a = planAnualVacio(perfil), s = planSemanalVacio(perfil, 'semana');
  assert.ok(anualVacio(a) && anualVacio({ ...a, paso: 2, modificada: a.creada + 9 }));
  assert.ok(!anualVacio({ ...a, notas: 'algo' }) && !anualVacio({ ...a, distribucion: { x: [3] } }));
  assert.ok(!anualVacio({ ...a, ucIds: a.ucIds.slice(1), modificada: a.creada + 9 }));
  assert.ok(!anualVacio({ ...a, calendario: { ...a.calendario, fin: '2027-12-01' } }));
  assert.ok(semanalVacio(s) && !semanalVacio({ ...s, materiales: 'cartulina' }));
});
await prueba('el avance cuenta lo que está completo, no el paso abierto', () => {
  const p = { ...planificacionVacia(), paso: 5 };
  assert.equal(chequeosDe(p).filter((x) => x.ok).length, 0);
  assert.equal(chequeosDe({ ...p, titulo: 'Fracciones', ucIds: ['m'] }).filter((x) => x.ok).length, 2);
});
await prueba('no se mezclan grupos', () => {
  assert.ok(!mismoGrupo({ grupoId: 'a', grupo: '4.º A' }, { grupoId: 'b', grupo: '5.º B' }));
  assert.ok(!mismoGrupo({ grupo: '5.º B' }, { grupoId: 'a', grupo: '4.º A' }));
  assert.ok(mismoGrupo({ grupo: '' }, { grupoId: 'a', grupo: '4.º A' }));
  assert.ok(mismoGrupo({ grupo: '4.º a' }, { grupoId: 'a', grupo: '4.º A' }));
});
await prueba('feriados, fines de semana y vacaciones', () => {
  const c = calendarioPorDefecto(2027), m = (f: string) => motivoSinClase(f, c);
  assert.match(m('2027-04-19')!.texto, /feriado: Desembarco/);
  assert.match(m('2027-04-18')!.texto, /domingo/);
  assert.match(m('2027-06-30')!.texto, /Vacaciones de invierno/);
  assert.equal(m('2027-04-21'), null);
  assert.equal(motivoSinClase('2028-08-25', undefined)!.seguro, true);
  assert.equal(motivoSinClase('2028-05-18', calendarioPorDefecto(2028))!.seguro, false);
  assert.equal(diaSiguiente('2027-04-16'), '2027-04-20');
  assert.equal(diaAnterior('2027-04-20'), '2027-04-16');
});
await prueba('«En inicio» se muestra como «Incipiente»', () => {
  assert.equal(nivelesActuales(['En inicio', 'En proceso', 'Logrado', 'Destacado'])[0], 'Incipiente');
  assert.deepEqual(nivelesActuales(['En inicio', 'Listo']), ['En inicio', 'Listo']);
});
await prueba('cómo salió cada clase queda en el diario', () => {
  const a = { linea: '08:00–09:00 · Lengua · Cuento', nombre: 'Lengua, Cuento' }, b = { linea: '10:00–11:00 · Lengua · Cuento', nombre: 'Lengua, Cuento' }, cs = [a, b];
  let e = anotarComoSalio({ hecho: 'Lindo día', pendiente: 'Traer tijeras' }, cs, a, 'Hay que repasar');
  assert.deepEqual(e, { hecho: `Lindo día\n${a.linea}: Hay que repasar`, pendiente: 'Traer tijeras\nHay que repasar: Lengua, Cuento' });
  e = anotarComoSalio(e, cs, b, 'Hay que repasar');
  assert.equal(e.pendiente.split('Hay que').length, 2);
  e = anotarComoSalio(e, cs, a, 'Salió bien');
  assert.match(e.pendiente, /repasar/); // la otra clase todavía lo pide
  e = anotarComoSalio({ ...e, hecho: e.hecho.replace('Salió bien', 'Salió bien, sobre todo en parejas') }, cs, a, 'Faltó tiempo');
  assert.match(e.hecho, /Faltó tiempo, sobre todo en parejas/);
  assert.equal(comoSalio(e.hecho, a), 'Faltó tiempo');
  e = anotarComoSalio(anotarComoSalio(e, cs, a, 'Faltó tiempo'), cs, b, 'Hay que repasar');
  assert.deepEqual(e, { hecho: `Lindo día\n${a.linea}, sobre todo en parejas`, pendiente: 'Traer tijeras' });
});
await prueba('resumen de una evaluación en la ficha', () => {
  const r = registroNuevo('g', { titulo: 'x', criterios: ['a', 'b'], resultados: { z: { 0: 2, 1: 0 }, y: { 1: 0 } } });
  assert.equal(resumenDeRegistro(r, 'z')?.valor, 'Logra 1 de 2');
  assert.equal(resumenDeRegistro(r, 'y')?.valor, 'Incipiente');
  assert.equal(resumenDeRegistro(r, 'nadie'), null);
});
await prueba('dos ventanas a la vez: no se pisan', () => {
  const antes = { id: 'p', titulo: 'A', notas: '', grados: [3], clases: [{ id: '1', t: 'uno' }, { id: '2', t: 'dos' }], modificada: 1 };
  const mio = { ...antes, titulo: 'B', grados: [3, 4], clases: [{ id: '1', t: 'UNO' }, { id: '2', t: 'dos' }, { id: '3', t: 'mía' }], modificada: 2 };
  const otro = { ...antes, notas: 'de la otra', grados: [3, 5], clases: [{ id: '2', t: 'DOS' }, { id: '4', t: 'de la otra' }], modificada: 3 };
  const r = juntar(antes, mio, otro);
  assert.equal(r.titulo, 'B');
  assert.equal(r.notas, 'de la otra');
  assert.deepEqual(r.grados, [3, 4, 5]);
  // La 1 se cambió acá y se quitó allá: no se pierde lo escrito.
  assert.deepEqual(r.clases, [{ id: '1', t: 'UNO' }, { id: '2', t: 'DOS' }, { id: '3', t: 'mía' }, { id: '4', t: 'de la otra' }]);
  assert.deepEqual(juntar({ m: { a: 1, b: 2 } }, { m: { b: 2 } }, { m: { a: 1, b: 3 } }), { m: { b: 3 } });
});
await prueba('horarios fijos', () => {
  const cal = calendarioPorDefecto(2027);
  const recreo = { id: 'r', nombre: 'Recreo', dias: [1, 2, 3, 4, 5], inicio: '10:00', fin: '10:15' }, ingles = { id: 'i', nombre: 'Inglés', dias: [2], inicio: '08:00', fin: '08:45' }, mate = { id: 'm', nombre: 'Matemática', dias: [2, 4], inicio: '09:00', fin: '10:00' };
  const dias = fechasDel('semana', '2027-04-19').map((fecha) => ({ fecha, bloques: [] }));
  const s = { ...planSemanalVacio(perfil, 'semana'), fecha: '2027-04-19', dias: ponerFijos(dias, [mate, recreo, ingles], cal) };
  assert.deepEqual(s.dias.map((d) => d.bloques.map((b) => b.area || b.actividad)), [[], ['Inglés', 'Matemática', 'Recreo'], ['Recreo'], ['Matemática', 'Recreo'], ['Recreo']]); // el lunes es feriado
  assert.ok(semanalVacio(s) && !semanalVacio({ ...s, modificada: s.creada + 1 }));
  assert.deepEqual(ponerFijos(s.dias, [mate, recreo, ingles], cal), s.dias);
  assert.equal(actualizarFijos(s, [mate, recreo, ingles], cal, '2027-04-19'), null);
  assert.ok(sinCompletar(s.dias[1].bloques[0]) && !sinCompletar(s.dias[1].bloques[2]));
  const escrita = { ...s, dias: s.dias.map((d, i) => (i === 1 ? { ...d, bloques: d.bloques.map((b) => (b.fijo === 'm' ? { ...b, actividad: 'Fracciones' } : b)) } : d)) };
  const nueva = actualizarFijos(escrita, [{ ...recreo, inicio: '10:30', fin: '10:45' }], cal, '2027-04-19')!;
  assert.deepEqual(nueva.dias[1].bloques.map((b) => [b.inicio, b.actividad]), [['09:00', 'Fracciones'], ['10:30', 'Recreo']]);
  assert.deepEqual(actualizarFijos(escrita, [], cal, '2027-04-22')!.dias[1], escrita.dias[1]);
  const sacados = fijosDesdeSemana(s);
  assert.deepEqual(sacados.map((f) => [f.nombre, f.dias]), [['Inglés', [2]], ['Matemática', [2, 4]], ['Recreo', [2, 3, 4, 5]]]);
  assert.equal(textoDias([4, 2]), 'Martes y jueves');
});
await prueba('una clase traída ocupa el horario fijo de su espacio', () => {
  const dia = { fecha: '2027-04-20', bloques: [bloqueFijo({ id: 'm', nombre: 'Matemática', dias: [2], inicio: '09:00', fin: '10:00' })] };
  const plan = { ...planificacionVacia(), ucIds: ['matematica'], titulo: 'Fracciones' }, clase = { id: 'c', titulo: 'Medios', duracion: '45 min', fecha: '', proposito: '', inicio: '', desarrollo: 'Plegar', cierre: '', recursos: 'Papel' } as never;
  const [b, ...resto] = colocarClase(dia, plan, clase);
  assert.equal(resto.length, 0);
  assert.deepEqual([b.inicio, b.fin, b.actividad, b.fijo], ['09:00', '10:00', 'Medios', 'm']);
  assert.equal(colocarClase({ ...dia, bloques: [b] }, plan, clase).length, 2);
});
console.log(`✓ ${n} pruebas de los datos`);
