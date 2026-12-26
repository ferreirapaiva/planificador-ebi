# Juicios e informes: diseño

Marcás logros y dificultades de cada alumno, la app arma un borrador, lo revisás y lo copiás en GURÍ.

Estado: diseño, sin desarrollar. Los puntos marcados con ⚠️ dependen de confirmar cómo está hoy GURÍ o el reglamento (sección 12).

## 1. Decisiones principales

| Decisión | Motivo |
|---|---|
| **«Juicios» es una sección propia del menú principal** (`/juicios`), al mismo nivel que «Mi clase» o «Plan anual». | Es una tarea con peso propio y tiene que encontrarse de un vistazo. |
| **No se vuelve a cargar nada que la app ya tenga** (sección 3). | La lista de alumnos, las evaluaciones, la asistencia y los proyectos personalizados (PTP) ya están guardados por grupo. |
| **Cada juicio empieza distinto**, con algo propio de ese niño o niña (sección 5). | Es lo primero que lee la familia y lo que evita que parezcan copiados. |
| El borrador se arma con **reglas y frases editables, sin IA**. | Funciona sin conexión, los datos de los niños no salen del equipo y cada frase se puede rastrear hasta una marca. |
| La app **no se conecta con GURÍ**: se copia y se pega. | No conocemos una vía oficial de conexión, y automatizarlo exigiría la clave de la docente. |
| Nada se copia sin que la docente lo marque como **revisado**. | El juicio es un acto profesional de la docente, no de la app. |
| La app **nunca decide la calificación**. | La elige la docente; la app solo la muestra junto a las marcas. |
| «Informe para familias» sigue existiendo y puede usar el juicio ya revisado. | Son textos con destinatarios distintos; así no se escribe dos veces. |

## 2. Recorrido: seis pasos

Los pasos 1 y 2 se hacen una vez por período. Del 3 al 6, alumno por alumno o de a varios.

### Paso 1. Preparar el período
- El grupo es el que está elegido en el menú, y sus alumnos aparecen solos, sin volver a escribirlos.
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
- Por alumno: **el inicio propio** (sección 5).
- También por alumno: evidencia concreta («explicó su estrategia con regletas»), apoyos y próximo paso, todos opcionales.

### Paso 4. Armar el borrador
Opciones: **extensión** (breve, media, detallada), **persona** («Ana logra…» o «Lográs…») y qué sumar (asistencia, apoyos del PTP, próximo paso).

El texto sale en este orden: **inicio propio** → fortalezas → logros → en proceso → dificultades con su apoyo → próximo paso.

### Paso 5. Revisar y corregir
- A la izquierda, las marcas; a la derecha, el texto editable. En celular, una debajo de la otra.
- Al tocar una frase del borrador se resalta la marca de la que salió.
- «Otra redacción» cambia una sola frase, no todo.
- Si las marcas cambian después de editar, el texto **no se pisa**: aparece «Las marcas cambiaron» con las opciones de ver el borrador nuevo o conservar el propio.
- Avisos (sección 8) y contador de caracteres.
- Botón «Marcar como revisado». Si después se edita, vuelve a «En borrador».

### Paso 6. Copiar en GURÍ
- Vista de copiado con un alumno por renglón, **en el orden de la lista del grupo** (reordenable para que coincida con GURÍ).
- «Copiar» pasa el texto sin formato y lo marca como copiado; «Copiar y seguir» deja listo el próximo.
- La docente marca **«Ya está en GURÍ»**: la app no puede comprobarlo por su cuenta.
- Si un texto cambia después de copiado, se avisa: «Lo cambiaste después de copiarlo».
- Otras salidas: imprimir o PDF, y pasar el juicio al informe para la familia.

## 3. Integración con el resto de la app

| De dónde | Qué se aprovecha en Juicios |
|---|---|
| **Mis grupos** | La lista de alumnos, los grados, la escuela y la docente. Si se agrega un alumno al grupo, aparece solo en Juicios. |
| **Evaluaciones** | Marcas sugeridas para cada criterio |
| **Programas** | Criterios de logro del grado |
| **Mis planificaciones** | Qué criterios se trabajaron en el período |
| **Asistencia** | Días y porcentaje del período, si se quiere incluir |
| **Proyecto personalizado** | Apoyos que ya recibe el alumno |

| Desde dónde se llega | Qué pasa |
|---|---|
| **Inicio** | Recordatorio cuando falta poco para cerrar el período: «Te faltan 8 juicios de 4.º A» |
| **Evaluaciones** | Botón «Usar en los juicios» en cada registro |
| **Informe para familias** | Opción «Incluir el juicio revisado» |
| **Proyecto personalizado** | Enlace al juicio de ese alumno |
| **Respaldo** | Los juicios entran en la copia de seguridad |

Si falta algo, la sección no queda trabada:
- Sin grupo o sin lista: explica qué falta y lleva a «Mis grupos», igual que hace hoy «Mi clase».
- Sin evaluaciones: se marca a mano; todo lo demás funciona.
- Con «Todos los grupos» elegido: pide elegir uno.

## 4. Pantallas

**Tablero del período** (entrada de la sección)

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
┌ Inicio propio ────────────┐ ┌ Borrador ──────────────────┐
│ Pregunta y busca entender │ │ Bruno pregunta y busca     │
│ [Elegir otro] [Escribir]  │ │ entender el porqué de cada │
├ Marcas ───────────────────┤ │ procedimiento. Identifica  │
│ Números de 5 y 6 cifras   │ │ y utiliza números…         │
│ [★] [✓] [◐] [!]           │ │                            │
│ sugerida por: Eval. oct.  │ │                            │
│ Fracciones equivalentes   │ │ 412 caracteres             │
│ [★] [✓] [◐] [!]           │ │ [Otra redacción] [Copiar]  │
│ + Evidencia + Apoyo       │ │ ⚠ Falta un próximo paso    │
└───────────────────────────┘ └────────────────────────────┘
               [Marcar como revisado y seguir →]
```

## 5. Un inicio distinto para cada niño

La primera oración cuenta algo propio de ese alumno. Sale de lo que la docente registró: **la app propone, no inventa**.

De dónde puede salir, en este orden:

| Origen | Ejemplo |
|---|---|
| 1. Lo que escribe la docente | «Bruno llega cada mañana con una pregunta nueva.» |
| 2. Un rasgo elegido de una lista | «Con entusiasmo y ganas de compartir lo que sabe, Ana participa en las propuestas.» |
| 3. Un avance entre evaluaciones | «En este período, Lucía avanzó en la resolución de problemas.» |
| 4. Una evidencia anotada | «Mateo explicó su estrategia con regletas y ayudó a otros a entenderla.» |
| 5. Su marca más alta | «La lectura en voz alta es una de las fortalezas de Sofía.» |

Los orígenes 3, 4 y 5 se proponen solos si hay datos. El 1 y el 2 dependen de la docente.

**Lista de rasgos** (editable, se eligen uno o dos por alumno): curiosidad, participación, perseverancia, compañerismo, creatividad, autonomía, escucha, organización, sensibilidad, humor, responsabilidad, ritmo propio. Cada uno tiene varias redacciones.

Cómo se evita la repetición:
- Una redacción usada en el grupo pasa al final de la lista y muestra «Ya la usaste con Ana».
- También varía la forma: empezar por el nombre, por el rasgo, por el período o por una situación.
- Si un alumno tiene varios juicios (uno por área), cada uno empieza distinto.
- Se compara con el período anterior para no repetir el mismo inicio.
- Si no hay ningún dato, **no se rellena con una frase genérica**: el alumno aparece en el tablero como «Falta su inicio».

Para completarlos rápido: la vista **«Inicios del grupo»** muestra a todos los alumnos en una sola pantalla, con su propuesta, para elegir o escribir de corrido.

## 6. Cómo se redacta

Los 883 criterios cargados empiezan con un verbo en tercera persona («Identifica…», «Utiliza…»), así que un logro se escribe casi tal cual. Para las dificultades hace falta el infinitivo: un diccionario chico alcanza, porque hay menos de cien formas iniciales. Muchos criterios traen dos verbos («Identifica y utiliza»); hay que convertir ambos.

| Marca | Modelos de frase |
|---|---|
| ★ | «Se destaca al {infinitivo}…» |
| ✓ | «{Nombre} {criterio}…» · «Logra {infinitivo}…» |
| ◐ | «Está avanzando en {infinitivo}…» · «Con apoyo, comienza a {infinitivo}…» |
| ! | «Todavía necesita acompañamiento para {infinitivo}…; lo apoyamos con {apoyo}.» |

Ejemplo, con inicio propio, marcas ✓, ◐ y ! y un apoyo:

> Bruno pregunta y busca entender el porqué de cada procedimiento. Identifica y utiliza números naturales de cinco o seis cifras de forma oral y escrita. Está avanzando en construir significados e interpretar diferentes registros de representación numérica. Todavía necesita acompañamiento para reconocer y generar fracciones equivalentes; lo apoyamos con material concreto.

Reglas:
1. **Solo se escribe lo marcado o anotado.** La app no agrega causas, diagnósticos ni conductas.
2. Los criterios son largos (114 caracteres en promedio, hasta 239). Cada uno admite una **versión corta**, que se escribe una vez y sirve para todo el grupo.
3. El nombre aparece una vez por párrafo, y se alternan los modelos para que los juicios no salgan iguales.
4. **El género no se deduce del nombre.** Se usan frases neutras («recibe apoyo con…»); si la docente indica «él» o «ella» para un alumno, se usa «lo» o «la».
5. Si un verbo no está en el diccionario, se usa una frase que no lo necesita: «Sigue trabajando en este aspecto: {criterio}».
6. La docente puede editar los modelos y guardar frases propias.

## 7. Componentes

La página es `src/paginas/Juicios.tsx`; el resto va en `src/juicios/`.

| Componente | Qué hace |
|---|---|
| `Juicios` | Página de la sección; decide si muestra tablero, configuración, mesa o copiado |
| `TableroJuicios` | Avance del grupo, filtros y estado por alumno y texto |
| `ConfigurarPeriodo` | Pasos 1 y 2 |
| `SelectorCriterios` | Criterios del programa sugeridos y propios, con versión corta |
| `GrillaMarcas` | Marcado del grupo completo, con acción rápida y deshacer |
| `MesaAlumno` | Une marcas, borrador y avisos; anterior y siguiente |
| `MarcaCriterio` | Los cuatro botones, el origen de la sugerencia y la evidencia |
| `InicioPropio` | Elegir, escribir o cambiar el comienzo; muestra si otro alumno ya lo tiene |
| `PanelApoyos` | Apoyos del PTP y próximo paso |
| `EditorBorrador` | Texto, contador, otra redacción, aviso de marcas cambiadas |
| `AvisosRevision` | Lista de avisos de la sección 8 |
| `CopiarEnGuri` | Paso 6 |
| `IniciosDelGrupo` | Todos los inicios en una pantalla |
| `BancoFrases` | Editar modelos y frases propias |

Lógica sin interfaz, para probarla aparte:

| Archivo | Qué hace |
|---|---|
| `src/datos/juicios.ts` | Guardar, consultar, estados y sugerencias desde los registros |
| `src/datos/redactar.ts` | Marcas + opciones → frases, cada una con el criterio de origen |
| `src/datos/inicios.ts` | Propone inicios a partir de lo registrado y evita repetirlos en el grupo |
| `src/datos/verbos.ts` | Tercera persona → infinitivo |
| `src/datos/revisarJuicio.ts` | Avisos |

Se reutiliza: `Pasos`, `Boton`, `Campo`, `AreaTexto`, `Aviso`, `Pildora`, `useConfirmar`, `estadoPorCriterio`, `claveCriterio`, `resumenAsistencia`, `APOYOS` y la impresión de `Informe`.

## 8. Avisos antes de dar por revisado

Informan, no bloquean:
- Hay una dificultad sin apoyo ni próximo paso.
- El texto habla solo de dificultades.
- Aparece el nombre de **otro alumno del grupo** (error típico al copiar y pegar).
- Falta el inicio propio, o es igual o casi igual al de otro alumno del grupo.
- El resto del texto es idéntico al de otro alumno.
- Supera el máximo de caracteres.
- Quedaron marcas sugeridas sin confirmar.
- Usa palabras que rotulan («vago», «malo», «incapaz») o menciona un diagnóstico. Se señala y se explica; no se reemplaza solo.

## 9. Datos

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
  inicio: { texto: string; origen: 'propio' | 'rasgo' | 'avance' | 'fortaleza' | 'evidencia' } | null;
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
- `Marco.tsx`: entrada «Juicios» en el menú, debajo de «Mi clase»; ruta `/juicios` en `main.tsx`; explicación en «Cómo funciona».
- `db.ts`: versión 7, con tablas `periodosJuicios` y `juicios`; `Alumno` suma `trato?: 'el' | 'ella'`.
- `respaldo.ts`: incluir ambas tablas en la copia, el resumen y la restauración. La huella debe seguir validando las copias viejas, igual que se hizo con `ptps`.
- `Grupos.tsx`: al borrar un grupo, borrar también sus juicios y mencionarlo en el aviso.
- **Corregir un nombre hoy crea un alumno nuevo**: `textoAAlumnos` reconoce a cada uno por su nombre, así que al cambiar «Bruno Sosa» por «Bruno Souza» se pierde el vínculo con sus evaluaciones y su asistencia, y se perderían también sus juicios. Hay que resolverlo antes: al guardar la lista, si salió un nombre y entró otro, preguntar «¿Es el mismo alumno?» y conservar su id.
- Los registros de evaluación guardan el **texto** del criterio, no su id: la sugerencia se empareja con `claveCriterio`. Si el texto fue editado no coincide, y ese criterio queda sin sugerencia.

Sugerencia de marca, usando el registro más reciente **dentro del período**: último nivel → ★ (solo con tres niveles o más), logrado → ✓, nivel más bajo → !, el resto → ◐. En una lista Sí/No, «No» sugiere ◐ y no !, porque no distingue entre las dos.

## 10. Privacidad

- Todo queda en el navegador; ningún texto se envía a un servidor.
- Recordar la copia de seguridad **con contraseña** al cerrar un período.
- En equipos compartidos, avisar que cualquiera que use ese navegador puede ver los juicios.
- La información sensible del PTP (situación, contexto) **no se ofrece** para el juicio; solo los apoyos.
- Son datos personales de niños: corresponde la Ley 18.331.

## 11. Etapas

| Etapa | Incluye | Está lista cuando |
|---|---|---|
| 1. Básica | Sección en el menú, lista de alumnos del grupo, período, criterios, inicio propio, mesa por alumno, redacción por reglas, edición, copiar, respaldo | Se completa y copia el juicio de un alumno, y una copia restaurada lo conserva |
| 2. Grupo | Tablero, grilla, sugerencias desde evaluaciones, copiado en serie | Se hace un grupo entero sin salir de la sección |
| 3. Calidad | Avisos, banco de frases, otra redacción | Los textos de prueba con errores disparan el aviso esperado |
| 4. Conexiones | Apoyos del PTP, asistencia, informe para familias, recordatorio en Inicio | El juicio revisado aparece en el informe sin reescribirlo |

Pruebas imprescindibles: los 883 criterios × 4 marcas generan una frase sin huecos ni verbos mal convertidos; regenerar nunca pisa un texto editado; una copia vieja se sigue restaurando.

## 12. ⚠️ Para confirmar antes de programar

No se pudieron consultar los documentos de ANEP al hacer este diseño. Por eso todo esto es configurable, pero conviene confirmarlo para traer buenos valores iniciales:

1. ¿En GURÍ se escribe un juicio general, uno por espacio o uno por unidad curricular?
2. ¿Cuántos caracteres admite cada campo? ¿Respeta los saltos de línea?
3. ¿Cuántos períodos hay en el año y en qué fechas?
4. ¿Qué escala se usa en cada grado? El reglamento de evaluación (REDE) tuvo cambios en 2026.
5. ¿En qué orden muestra GURÍ a los alumnos?
6. ¿La dirección o la inspección piden un formato o una extensión?

## 13. Juicios de ejemplo

La docente va a aportar un PDF con modelos de juicios. De ahí se toma la **estructura** (orden, extensión, tono, conectores, formas de empezar y de nombrar dificultades) para ajustar las secciones 5 y 6 y los valores iniciales. No se copian juicios enteros. El PDF no se sube al repositorio, que se publica en internet, y conviene quitarle antes los nombres de los niños.
