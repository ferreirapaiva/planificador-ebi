/** Pruebas de la redacción de juicios: `npm run probar`. Los nombres son inventados. */
import assert from 'node:assert/strict';
import type { Alumno, Juicio, MarcaJuicio, PeriodoJuicios, Trato } from '../src/datos/db';
import { BANCO, FINALES, INICIOS, esDeRecorrido, FRASES_RECORRIDO, INICIO_FORTALEZA, MARCAS, marcasDe, PARTES } from '../src/datos/frasesJuicios';
import { enumerar, nombreDe, redactar, usables } from '../src/datos/redactar';
import { revisarJuicio } from '../src/datos/revisarJuicio';

let n = 0;
const prueba = (nombre: string, f: () => void) => { try { f(); n++; } catch (e) { console.error(`✗ ${nombre}`); throw e; } };
const periodo = (x: Partial<PeriodoJuicios> = {}): PeriodoJuicios => ({ id: 'p', grupoKey: 'g', nombre: 'P', desde: '', hasta: '', tipo: 'durante', partes: PARTES.map((p) => p.id), aspectos: BANCO.map(({ id, parte, nombre }) => ({ id, parte, nombre })), tratoFinal: 'tu', escala: [], maxCaracteres: 0, creada: 0, modificada: 0, ...x });
const juicio = (x: Partial<Juicio> = {}): Juicio => ({ id: 'j', periodoId: 'p', grupoKey: 'g', alumnoId: 'a', inicio: { modelo: 'solidario', detalle: 'suele explicar las consignas a quien no las entendió' }, avance: '', marcas: {}, variantes: {}, apoyos: [], proximoPaso: '', mensajeFinal: '', calificacion: '', texto: '', editado: false, base: '', textoCopiado: '', estado: 'borrador', modificada: 0, ...x });
const alumno = (nombre: string, trato?: Trato, id = nombre): Alumno => ({ id, nombre, trato });
const marcar = (...l: [string, MarcaJuicio, string?][]) => Object.fromEntries(l.map(([id, marca, evidencia]) => [id, { marca, evidencia: evidencia ?? '' }]));
const TRATOS: Trato[] = ['el', 'ella', 'neutro'];

/** Nada de huecos, fichas sin reemplazar, dobles espacios ni puntuación rota. */
const sano = (t: string) => {
  assert.ok(t.trim(), 'vacío');
  assert.doesNotMatch(t, /[{}]|undefined|null| {2}|\.\.|,,| [,.]|:\.|,\./, t);
  for (const p of t.split('\n\n')) assert.match(p, /^[\p{Lu}¡].*[.!?]$/su, p);
};

prueba('ids únicos y frases neutras en cada marca', () => {
  assert.equal(new Set(BANCO.map((a) => a.id)).size, BANCO.length);
  for (const l of Object.values(FRASES_RECORRIDO)) for (const f of l) assert.match(f, /^\p{Ll}[^{}]* en \{S\}$/u);
  for (const a of BANCO) for (const m of MARCAS) {
    if (esDeRecorrido(m.id)) continue;
    assert.ok(usables(a.frases[m.id as 'logra'], 'neutro').length, `${a.id}/${m.id}`);
    for (const f of a.frases[m.id as 'logra']) assert.match(f, /^\p{Ll}.*[^.]$/u, f);
  }
  for (const i of INICIOS) assert.doesNotMatch(i.neutro, /\{(o|lo|un|el)\}/);
});

prueba('todas las frases, marcas, tratos y tipos salen sanas', () => {
  for (const tipo of ['durante', 'cierre'] as const) for (const trato of TRATOS) for (const a of BANCO) for (const m of MARCAS) for (let v = 0; v < 3; v++)
    sano(redactar(juicio({ marcas: marcar([a.id, m.id]), variantes: { [a.id]: v } }), periodo({ tipo }), alumno('Prado, Bruno', trato), v));
});

prueba('combinaciones largas salen sanas', () => {
  for (let s = 0; s < 400; s++) {
    const marcas = marcar(...BANCO.filter((_, i) => (i * 7 + s) % 3 === 0).map((a, i) => [a.id, MARCAS[(i + s) % MARCAS.length].id, i % 5 ? '' : 'resolvió un desafío con regletas'] as [string, MarcaJuicio, string]));
    sano(redactar(juicio({ marcas, avance: 'moderado', apoyos: ['material concreto', 'más tiempo'], proximoPaso: 'leer en casa', inicio: { modelo: [...INICIOS.map((i) => i.id), INICIO_FORTALEZA][s % 16], detalle: s % 2 ? 'arma rimas para el grupo' : '' } }), periodo({ tipo: s % 4 ? 'durante' : 'cierre' }), alumno('Bruno Prado', TRATOS[s % 3]), s));
  }
});

prueba('sin marcar no aparece, y lo vacío no genera nada', () => {
  const t = redactar(juicio({ marcas: marcar(['fluidez', 'logra']) }), periodo(), alumno('Bruno Prado'), 0);
  assert.doesNotMatch(t, /Matemática|Ciencias|divisi/);
  assert.equal(redactar(juicio({ inicio: { modelo: '', detalle: '' } }), periodo(), alumno('Bruno'), 0), '');
  assert.doesNotMatch(redactar(juicio({ marcas: marcar(['division', 'logra']) }), periodo({ partes: ['lengua'] }), alumno('Bruno'), 0), /Matemática/);
});

prueba('ascenso, incipiente y descenso', () => {
  const con = (m: Juicio['marcas'], x: Partial<PeriodoJuicios> = {}) => redactar(juicio({ marcas: m }), periodo(x), alumno('Bruno', 'el'), 0);
  const dos = con(marcar(['division', 'ascenso'], ['geometria', 'ascenso']));
  assert.match(dos, / en la división y la geometría\./);
  assert.match(con(marcar(['fluidez', 'logra'], ['textos', 'descenso'])), /, aunque .*(bajado|bajó|descenso).* en la escritura de textos\./);
  assert.match(con(marcar(['division', 'ascenso'], ['textos', 'incipiente']), { tipo: 'cierre' }), /Se observan avances en la división\. El próximo año será importante seguir trabajando en la escritura de textos\./);
  const cierre = con(marcar(['atencion', 'proceso', 'se distrae'], ['fluidez', 'proceso'], ['textos', 'proceso'], ['division', 'dificultad'], ['geometria', 'logra', 'usó el compás'], ['problemas', 'ascenso', 'explicó su estrategia']), { tipo: 'cierre' });
  assert.match(cierre, /la geometría\. Por ejemplo, usó el compás\. Se observan avances en la resolución de problemas\. Por ejemplo, explicó su estrategia\. .* trabajando en la división, /);
  assert.doesNotMatch(cierre, /se distrae/);
  const propio = periodo({ aspectos: [{ id: 'propio-1', parte: 'matematica', nombre: 'Usa la regla' }] });
  assert.match(redactar(juicio({ marcas: marcar(['propio-1', 'ascenso']) }), propio, alumno('Bruno'), 0), /en lo siguiente: usa la regla\./);
  assert.equal(marcasDe({}).length, MARCAS.length);
  assert.deepEqual(marcasDe({ criterios: ['dificultad', 'logra'] }).map((m) => m.nombre), ['Logrado', 'No logrado']);
});

prueba('concordancia', () => {
  assert.match(redactar(juicio(), periodo(), alumno('Ana', 'ella'), 0), /una estudiante solidaria, dispuesta/);
  assert.match(redactar(juicio(), periodo(), alumno('Bruno', 'el'), 0), /un estudiante solidario, dispuesto/);
  assert.match(redactar(juicio(), periodo(), alumno('Noa'), 0), /^Noa demuestra una actitud solidaria/);
});

prueba('nombres y enumeraciones', () => {
  assert.equal(nombreDe(alumno('Almada, Sofía Inés')), 'Sofía');
  assert.equal(nombreDe(alumno('SOFÍA ALMADA')), 'Sofía');
  assert.equal(nombreDe({ ...alumno('Almada Sofía'), llamado: 'Sofi' }), 'Sofi');
  assert.equal(enumerar(['a', 'b', 'c']), 'a, b y c');
  assert.equal(enumerar(['lee', 'interpreta']), 'lee e interpreta');
  assert.equal(enumerar(['agua', 'hielo']), 'agua y hielo');
});

prueba('dos alumnos seguidos con las mismas marcas no reciben el mismo texto, y «otra redacción» cambia', () => {
  const j = juicio({ marcas: marcar(['fluidez', 'logra'], ['division', 'proceso']) }), p = periodo();
  const cuerpo = (o: number, x = j) => redactar(x, p, alumno('Bruno', 'el'), o);
  assert.notEqual(cuerpo(0), cuerpo(1));
  assert.notEqual(cuerpo(0), cuerpo(0, { ...j, variantes: { division: 1 } }));
});

prueba('avisos', () => {
  const p = periodo({ escala: ['1', '10'], maxCaracteres: 60 }), yo = alumno('Bruno Prado', 'el'), otra = alumno('Carla Ríos', 'ella'), luz = alumno('Luz Paz');
  const grupo = [yo, otra, luz], ver = (t: string, j = juicio({ calificacion: '5', editado: true }), otros: { alumno: Alumno; texto: string }[] = []) => revisarJuicio(t, j, p, yo, otros, grupo).join(' | ');
  assert.equal(ver('Bruno avanza bien. Prende la luz.'), '');
  assert.match(ver('Bruno avanza. Carla debe leer.'), /Nombra a Carla/);
  assert.match(ver('Avanza muy bien.'), /no nombra a Bruno/);
  assert.match(ver('Bruno es solidaria.'), /Mezcla/);
  assert.equal(ver('Bruno mantiene una escucha atenta.'), '');
  assert.match(ver('Bruno es vago.'), /Revisá «vago»/);
  assert.match(ver('Bruno tiene un avance escaso.', juicio({ calificacion: '8', editado: true })), /La nota es 8/);
  assert.equal(ver('Bruno tiene un avance escaso.', juicio({ calificacion: 'N/A', editado: true })), '');
  assert.match(ver('Bruno avanza.', juicio({ editado: true })), /Falta elegir la nota/);
  assert.match(ver('Bruno lee. '.repeat(9)), /Se pasa/);
  assert.match(ver('Bruno lee bien. Suma. Resta.', undefined, [{ alumno: otra, texto: 'Carla lee bien. Suma. Resta.' }]), /Empieza igual que el de Carla.*parece mucho al de Carla/);
  assert.match(ver('Bruno lee.', juicio({ calificacion: '5', editado: true, marcas: marcar(['fluidez', 'dificultad']) })), /sin un apoyo ni un próximo paso/);
});

prueba('el banco no dispara sus propios avisos', () => {
  for (const trato of ['el', 'ella'] as const) for (const i of INICIOS) for (let k = 0; k < 8; k++) {
    const yo = alumno('Bruno', trato), p = periodo(), j = juicio({ inicio: { modelo: i.id, detalle: 'arma rimas para el grupo' }, proximoPaso: 'Leer en casa.', marcas: marcar(...BANCO.filter((_, x) => x % 3 === k % 3).map((a, x) => [a.id, MARCAS[(x + k) % MARCAS.length].id] as [string, MarcaJuicio])) });
    assert.deepEqual(revisarJuicio(redactar(j, p, yo, k), j, p, yo, [], [yo]), []);
  }
});

for (const t of Object.values(FINALES)) for (const l of Object.values(t)) for (const f of l) assert.match(f, /^¡.*!$/);
console.log(`✓ ${n} pruebas de juicios`);
const muestra = juicio({ avance: 'moderado', marcas: marcar(['atencion', 'proceso'], ['ritmo', 'logra'], ['fluidez', 'logra'], ['textos', 'incipiente'], ['ortografia', 'descenso'], ['comprension', 'logra'], ['problemas', 'ascenso'], ['multiplicacion', 'logra'], ['division', 'dificultad'], ['geometria', 'destaca', 'construyó triángulos con regla y compás'], ['interes', 'destaca'], ['vinculo', 'logra']), apoyos: ['material concreto', 'más tiempo para terminar'], proximoPaso: 'Leer un rato cada día en casa le dará más seguridad.' });
if (process.argv.includes('--ver')) for (const [tipo, t, o] of [['durante', 'el', 0], ['durante', 'neutro', 1], ['cierre', 'ella', 2]] as const) console.log(`\n--- ${tipo}, ${t}\n${redactar(muestra, periodo({ tipo }), alumno('Ariel Prado', t), o)}`);
