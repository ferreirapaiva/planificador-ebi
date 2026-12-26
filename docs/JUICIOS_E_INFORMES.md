# Juicios e informes: diseño

Marcás logros y dificultades de cada alumno, la app arma un borrador, lo revisás y lo copiás en GURÍ.

Estado: diseño, sin desarrollar. Los puntos marcados con ⚠️ dependen de confirmar cómo está hoy GURÍ o el reglamento (sección 10).

## 1. Decisiones principales

| Decisión | Motivo |
|---|---|
| Es una pestaña nueva, **«Juicios»**, en «Mi clase»; no una app aparte. | Ya están ahí los alumnos, las evaluaciones, la asistencia y los proyectos personalizados (PTP). |
| El borrador se arma con **reglas y frases editables, sin IA**. | Funciona sin conexión, los datos de los niños no salen del equipo y cada frase se puede rastrear hasta una marca. |
| La app **no se conecta con GURÍ**: se copia y se pega. | No conocemos una vía oficial de conexión, y automatizarlo exigiría la clave de la docente. |
| Nada se copia sin que la docente lo marque como **revisado**. | El juicio es un acto profesional de la docente, no de la app. |
| La app **nunca decide la calificación**. | La elige la docente; la app solo la muestra junto a las marcas. |
| «Informe para familias» sigue existiendo y puede usar el juicio ya revisado. | Son textos con destinatarios distintos; así no se escribe dos veces. |

## 2. Recorrido: seis pasos

Los pasos 1 y 2 se hacen una vez por período. Del 3 al 6, alumno por alumno o de a varios.

### Paso 1. Preparar el período
- Nombre del período y fechas desde/hasta.
- Qué se escribe: un juicio **general**, uno por **espacio** o uno por **unidad curricular** ⚠️.
- Escala de calificación (editable, o «sin calificación») ⚠️ y máximo de caracteres por texto (vacío = sin límite) ⚠️.
- «Copiar la configuración del período anterior».

### Paso 2. Elegir qué se valora
- Criterios de logro del programa, según los grados del grupo. Vienen sugeridos los ya evaluados en el período y los de las planificaciones de esas fechas.
- Criterios propios, incluidos los de convivencia, participación, autonomía y hábitos de trabajo.
- Recomendación en pantalla: de 3 a 6 por texto. Con más, el juicio se vuelve una lista.

### Paso 3. Marcar logros y dificultades
Cada criterio tiene cuatro marcas posibles:

| Marca | Efecto en el texto |
|---|---|
| ★ Se destaca | Va primero, como fortaleza |
| ✓ Lo logra | Logro |
| ◐ En proceso | Avance, con lo que falta afianzar |
| ! Con dificultad | Dificultad, acompañada de un apoyo o próximo paso |

- Sin marcar = **no aparece en el texto**. Nunca se interpreta como dificultad.
- Si hay registros de evaluación, la marca viene **sugerida** (borde punteado) y muestra su origen: «Evaluación de octubre: En proceso». Se confirma con un toque o se cambia.
- Dos vistas: **por alumno** (tarjetas, cómoda en celular) y **grilla del grupo** (alumnos × criterios, para computadora).
- Acción rápida: «Marcar a todos como Lo logra» y luego ajustar excepciones, con deshacer.
- Por alumno: evidencia concreta («explicó su estrategia con regletas»), apoyos y próximo paso, todos opcionales.

### Paso 4. Armar el borrador
Opciones: **extensión** (breve, media, detallada), **persona** («Ana logra…» o «Lográs…») y qué sumar (asistencia, apoyos del PTP, próximo paso).

El texto sale en este orden: fortalezas → logros → en proceso → dificultades con su apoyo → próximo paso.

### Paso 5. Revisar y corregir
- A la izquierda, las marcas; a la derecha, el texto editable. En celular, una debajo de la otra.
- Al tocar una frase del borrador se resalta la marca de la que salió.
- «Otra redacción» cambia una sola frase, no todo.
- Si las marcas cambian después de editar, el texto **no se pisa**: aparece «Las marcas cambiaron» con las opciones de ver el borrador nuevo o conservar el propio.
- Avisos (sección 6) y contador de caracteres.
- Botón «Marcar como revisado». Si después se edita, vuelve a «En borrador».

### Paso 6. Copiar en GURÍ
- Vista de copiado con un alumno por renglón, **en el orden de la lista del grupo** (reordenable para que coincida con GURÍ).
- «Copiar» pasa el texto sin formato y lo marca como copiado; «Copiar y seguir» deja listo el próximo.
- La docente marca **«Ya está en GURÍ»**: la app no puede comprobarlo por su cuenta.
- Si un texto cambia después de copiado, se avisa: «Lo cambiaste después de copiarlo».
- Otras salidas: imprimir o PDF, y pasar el juicio al informe para la familia.

## 3. Pantallas

**Tablero del período** (entrada de la pestaña)

```
Juicios · 4.º A        [Primer período ▾]  [Configurar]
18 de 26 revisados · 12 en GURÍ      ███████░░░
[Todos] [Sin marcas] [En borrador] [Revisados] [En GURÍ]

Alumno        Matemática    Lengua        General
Ana P.        ● En GURÍ     ● Revisado    ◐ Borrador
Bruno S.      ○ Sin marcas  ◐ Borrador    ○ Sin marcas
                                   [Ir a copiar en GURÍ →]
```

**Mesa de trabajo de un alumno**

```
‹ Bruno S. (2 de 26) ›      Matemática ▾      En borrador
┌ Marcas ───────────────────┐ ┌ Borrador ──────────────────┐
│ Números de 5 y 6 cifras   │ │ Bruno identifica y utiliza │
│ [★] [✓] [◐] [!]           │ │ números naturales…         │
│ sugerida por: Eval. oct.  │ │                            │
│ Fracciones equivalentes   │ │ 412 caracteres             │
│ [★] [✓] [◐] [!]           │ │ [Otra redacción] [Copiar]  │
│ + Evidencia + Apoyo       │ │ ⚠ Falta un próximo paso    │
└───────────────────────────┘ └────────────────────────────┘
               [Marcar como revisado y seguir →]
```

## 4. Cómo se redacta

Los 883 criterios cargados empiezan con un verbo en tercera persona («Identifica…», «Utiliza…»), así que un logro se escribe casi tal cual. Para las dificultades hace falta el infinitivo: un diccionario chico alcanza, porque hay menos de cien formas iniciales. Muchos criterios traen dos verbos («Identifica y utiliza»); hay que convertir ambos.

| Marca | Modelos de frase |
|---|---|
| ★ | «Se destaca al {infinitivo}…» |
| ✓ | «{Nombre} {criterio}…» · «Logra {infinitivo}…» |
| ◐ | «Está avanzando en {infinitivo}…» · «Con apoyo, comienza a {infinitivo}…» |
| ! | «Todavía necesita acompañamiento para {infinitivo}…; lo apoyamos con {apoyo}.» |

Ejemplo, con marcas ✓, ◐ y ! más un apoyo:

> Bruno identifica y utiliza números naturales de cinco o seis cifras de forma oral y escrita. Está avanzando en construir significados e interpretar diferentes registros de representación numérica. Todavía necesita acompañamiento para reconocer y generar fracciones equivalentes; lo apoyamos con material concreto.

Reglas:
1. **Solo se escribe lo marcado o anotado.** La app no agrega causas, diagnósticos ni conductas.
2. Los criterios son largos (114 caracteres en promedio, hasta 239). Cada uno admite una **versión corta**, que se escribe una vez y sirve para todo el grupo.
3. El nombre aparece una vez por párrafo, y se alternan los modelos para que los juicios no salgan iguales.
4. **El género no se deduce del nombre.** Se usan frases neutras («recibe apoyo con…»); si la docente indica «él» o «ella» para un alumno, se usa «lo» o «la».
5. Si un verbo no está en el diccionario, se usa una frase que no lo necesita: «Sigue trabajando en este aspecto: {criterio}».
6. La docente puede editar los modelos y guardar frases propias.

## 5. Componentes

Todos en `src/aula/juicios/`, salvo que se indique.

| Componente | Qué hace |
|---|---|
| `Juicios` | Entrada de la pestaña; decide si muestra tablero, configuración, mesa o copiado |
| `TableroJuicios` | Avance del grupo, filtros y estado por alumno y texto |
| `ConfigurarPeriodo` | Pasos 1 y 2 |
| `SelectorCriterios` | Criterios del programa sugeridos y propios, con versión corta |
| `GrillaMarcas` | Marcado del grupo completo, con acción rápida y deshacer |
| `MesaAlumno` | Une marcas, borrador y avisos; anterior y siguiente |
| `MarcaCriterio` | Los cuatro botones, el origen de la sugerencia y la evidencia |
| `PanelApoyos` | Apoyos del PTP y próximo paso |
| `EditorBorrador` | Texto, contador, otra redacción, aviso de marcas cambiadas |
| `AvisosRevision` | Lista de avisos de la sección 6 |
| `CopiarEnGuri` | Paso 6 |
| `BancoFrases` | Editar modelos y frases propias |

Lógica sin interfaz, para probarla aparte:

| Archivo | Qué hace |
|---|---|
| `src/datos/juicios.ts` | Guardar, consultar, estados y sugerencias desde los registros |
| `src/datos/redactar.ts` | Marcas + opciones → frases, cada una con el criterio de origen |
| `src/datos/verbos.ts` | Tercera persona → infinitivo |
| `src/datos/revisarJuicio.ts` | Avisos |

Se reutiliza: `Pasos`, `Boton`, `Campo`, `AreaTexto`, `Aviso`, `Pildora`, `useConfirmar`, `estadoPorCriterio`, `claveCriterio`, `resumenAsistencia`, `APOYOS` y la impresión de `Informe`.

## 6. Avisos antes de dar por revisado

Informan, no bloquean:
- Hay una dificultad sin apoyo ni próximo paso.
- El texto habla solo de dificultades.
- Aparece el nombre de **otro alumno del grupo** (error típico al copiar y pegar).
- Es idéntico al de otro alumno.
- Supera el máximo de caracteres.
- Quedaron marcas sugeridas sin confirmar.
- Usa palabras que rotulan («vago», «malo», «incapaz») o menciona un diagnóstico. Se señala y se explica; no se reemplaza solo.

## 7. Datos

```ts
type Marca = 'destaca' | 'logra' | 'proceso' | 'dificultad';
type EstadoJuicio = 'borrador' | 'revisado' | 'copiado' | 'en-guri'; // sin fila = sin marcas

type CriterioJuicio = {
  id: string;
  ambito: string;          // 'general', espacio o ucId
  criterioId?: string;     // si sale del programa
  texto: string;           // copia: no cambia si cambia el programa
  corto?: string;
};

type PeriodoJuicios = {
  id: string; grupoKey: string; nombre: string; desde: string; hasta: string;
  organizacion: 'general' | 'espacio' | 'uc';
  ambitos: string[]; criterios: CriterioJuicio[];
  escala: string[]; maxCaracteres?: number;
  modificada: number;
};

type Juicio = {
  id: string;              // periodoId|alumnoId|ambito
  periodoId: string; grupoKey: string; alumnoId: string; ambito: string;
  marcas: Record<string, { marca: Marca; confirmada: boolean; origen?: string; evidencia?: string }>;
  apoyos: string[]; proximoPaso: string; calificacion?: string;
  texto: string;
  editado: boolean;        // si es true, nunca se pisa el texto
  huellaMarcas: string;    // para detectar que las marcas cambiaron
  textoCopiado?: string;   // para avisar cambios posteriores
  estado: EstadoJuicio;
  modificada: number;
};
```

Cambios en lo existente:
- `db.ts`: versión 7, con tablas `periodosJuicios` y `juicios`; `Alumno` suma `trato?: 'el' | 'ella'`.
- `respaldo.ts`: incluir ambas tablas en la copia, el resumen y la restauración. La huella debe seguir validando las copias viejas, igual que se hizo con `ptps`.
- `Grupos.tsx`: al borrar un grupo, borrar también sus juicios y mencionarlo en el aviso.
- Los registros de evaluación guardan el **texto** del criterio, no su id: la sugerencia se empareja con `claveCriterio`. Si el texto fue editado no coincide, y ese criterio queda sin sugerencia.

Sugerencia de marca, usando el registro más reciente **dentro del período**: último nivel → ★ (solo con tres niveles o más), logrado → ✓, nivel más bajo → !, el resto → ◐. En una lista Sí/No, «No» sugiere ◐ y no !, porque no distingue entre las dos.

## 8. Privacidad

- Todo queda en el navegador; ningún texto se envía a un servidor.
- Recordar la copia de seguridad **con contraseña** al cerrar un período.
- En equipos compartidos, avisar que cualquiera que use ese navegador puede ver los juicios.
- La información sensible del PTP (situación, contexto) **no se ofrece** para el juicio; solo los apoyos.
- Son datos personales de niños: corresponde la Ley 18.331.

## 9. Etapas

| Etapa | Incluye | Está lista cuando |
|---|---|---|
| 1. Básica | Período, criterios, mesa por alumno, redacción por reglas, edición, copiar, respaldo | Se completa y copia el juicio de un alumno, y una copia restaurada lo conserva |
| 2. Grupo | Tablero, grilla, sugerencias desde evaluaciones, copiado en serie | Se hace un grupo entero sin salir de la pestaña |
| 3. Calidad | Avisos, banco de frases, otra redacción | Los textos de prueba con errores disparan el aviso esperado |
| 4. Conexiones | Apoyos del PTP, asistencia, informe para familias, recordatorio en Inicio | El juicio revisado aparece en el informe sin reescribirlo |

Pruebas imprescindibles: los 883 criterios × 4 marcas generan una frase sin huecos ni verbos mal convertidos; regenerar nunca pisa un texto editado; una copia vieja se sigue restaurando.

## 10. ⚠️ Para confirmar antes de programar

No se pudieron consultar los documentos de ANEP al hacer este diseño. Por eso todo esto es configurable, pero conviene confirmarlo para traer buenos valores iniciales:

1. ¿En GURÍ se escribe un juicio general, uno por espacio o uno por unidad curricular?
2. ¿Cuántos caracteres admite cada campo? ¿Respeta los saltos de línea?
3. ¿Cuántos períodos hay en el año y en qué fechas?
4. ¿Qué escala se usa en cada grado? El reglamento de evaluación (REDE) tuvo cambios en 2026.
5. ¿En qué orden muestra GURÍ a los alumnos?
6. ¿La dirección o la inspección piden un formato o una extensión?
