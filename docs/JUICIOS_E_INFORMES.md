# Juicios e informes: diseño

Marcás logros y dificultades de cada alumno, la app arma un borrador, lo revisás y lo copiás en GURÍ.

Estado: **etapa 1 desarrollada**, más parte de las siguientes.

| Hecho | Pendiente |
|---|---|
| Sección en el menú, lista del grupo, períodos, aspectos, inicio propio, borrador, edición, avisos, copiado, respaldo | Marcas sugeridas desde las evaluaciones (hoy se muestran al lado, sin marcar solas) |
| «Otra redacción» por aspecto y aviso de inicios repetidos | Grilla de todo el grupo y pantalla «Inicios del grupo» |
| Apoyos traídos del proyecto personalizado | Editar el banco de frases y usar criterios del programa |
| Corregir un nombre ya no separa al alumno de sus datos | Incluir el juicio en el informe para familias y recordatorio en Inicio |

Las marcas se eligen **con palabras, no con íconos** (pedido de uso): se leen sin tener que aprender un código. Las pruebas de redacción se corren con `npm run probar`. Los puntos marcados con ⚠️ dependen de confirmar cómo está hoy GURÍ o el reglamento (sección 12).

## 1. Decisiones principales

| Decisión | Motivo |
|---|---|
| **«Juicios» es una sección propia del menú principal** (`/juicios`), al mismo nivel que «Mi clase» o «Plan anual». | Es una tarea con peso propio y tiene que encontrarse de un vistazo. |
| **Un solo juicio general por alumno y período**, organizado por dentro en partes. | Es lo que lleva GURÍ. |
| **Escribe como la docente**: estructura, verbos, inicios y finales salen de la [guía de estilo](GUIA_DE_ESTILO_JUICIOS.md). | Está hecha a partir de 107 juicios reales. |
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
- Tipo de entrega: **durante el año** (recorre las áreas, unos 1.000 caracteres) o **cierre de año** (resume el recorrido, unos 500).
- Partes que se incluyen y su orden: apertura, hábitos, Lengua, Matemática, Ciencias, convivencia, próximo paso y mensaje final.
- Trato del mensaje final para todo el grupo: vos, tú o usted.
- Notas de 1 a 10 y «N/A» (editable) ⚠️ y máximo de caracteres por texto (vacío = sin límite) ⚠️.
- «Copiar la configuración del período anterior».

### Paso 2. Elegir qué se valora
- **Aspectos** cortos por área, como «fluidez lectora» o «división»: es como están escritos los juicios de la docente. Vienen cargados desde la guía de estilo y se pueden cambiar o agregar.
- También se puede sumar un criterio de logro del programa; se le pone un nombre corto.
- Se elige una vez para todo el grupo. En cada alumno se marca solo lo que se quiere mencionar.
- Recomendación en pantalla: de 2 a 4 aspectos por área.

### Paso 3. Marcar logros y dificultades
Cada aspecto se marca con una palabra. En «Configurar» se elige cuáles ofrecer, y en cada alumno hay una explicación («Qué significa cada palabra»):

| Marca | Significa | Efecto en el texto |
|---|---|---|
| Destacado | Va más allá de lo esperado | Va primero, como fortaleza |
| Logrado | Alcanza lo esperado | Logro |
| En ascenso | Mejoró respecto a cómo venía | Avance |
| En proceso | Lo hace en parte o con ayuda | Avance, con lo que falta afianzar |
| Incipiente | Recién empieza | Primeros pasos |
| En descenso | Bajó respecto a cómo venía | Se nombra, y se sugiere sumar un apoyo |
| No logrado | Todavía no lo alcanza | Dificultad, dicha con cuidado y con un apoyo o próximo paso |

- Sin marcar = **no aparece en el texto**. Nunca se interpreta como dificultad.
- Si hay registros de evaluación, la marca viene **sugerida** (borde punteado) y muestra su origen: «Evaluación de octubre: En proceso». Se confirma con un toque o se cambia.
- Dos vistas: **por alumno** (tarjetas, cómoda en celular) y **grilla del grupo** (alumnos × aspectos, para computadora).
- Acción rápida: «Marcar a todos como Logrado» y luego ajustar excepciones, con deshacer.
- Por alumno: **el inicio propio** (sección 5).
- También por alumno: evidencia concreta («explicó su estrategia con regletas»), apoyos y próximo paso, todos opcionales.

### Paso 4. Armar el borrador
Opciones: **extensión** (breve, media, detallada) y qué sumar (asistencia, apoyos del PTP, próximo paso).

El texto sale en el orden de las partes elegido en el paso 1. Dentro de cada área: logro → avance → lo que falta, con su apoyo.

El mensaje final varía según las marcas y evita repetir el mismo en todo el grupo.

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
| **Evaluaciones** | Marcas sugeridas para cada aspecto |
| **Programas** | Criterios de logro del grado |
| **Mis planificaciones** | Qué criterios se trabajaron, para sugerir aspectos en el período |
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
[Todos] [Falta su inicio] [Sin marcas] [En borrador] [Revisados] [En GURÍ]

Alumno      Inicio  Lengua  Matem.  Ciencias  Nota  Estado
Ana P.        ✓       ✓       ✓        ✓       7    ● En GURÍ
Bruno S.      ✓       ✓       ✓        –       6    ● Revisado
Carla T.    falta     ✓       ✓        –       –    ● Borrador
                                   [Ir a copiar en GURÍ →]
```

**Mesa de trabajo de un alumno**

```
‹ Bruno S. (2 de 26) ›      Nota [6 ▾]        En borrador
┌ Inicio propio ────────────┐ ┌ Borrador ──────────────────┐
│ Pregunta y busca entender │ │ Bruno pregunta y busca     │
│ [Elegir otro] [Escribir]  │ │ entender el porqué de cada │
├ Marcas ───────────────────┤ │ procedimiento.             │
│ Matemática: suma y resta  │ │ En Matemática resuelve…    │
│ [Destacado] [Logrado] […] │ │                            │
│ sugerida por: Eval. oct.  │ │                            │
│ Matemática: división      │ │ 412 caracteres             │
│ [Destacado] [Logrado] […] │ │ [Otra redacción] [Copiar]  │
│ + Evidencia + Apoyo       │ │ ⚠ Falta un próximo paso    │
└───────────────────────────┘ └────────────────────────────┘
               [Marcar como revisado y seguir →]
```

## 5. Un inicio distinto para cada niño

En los juicios leídos, varios niños del mismo grupo comparten la apertura palabra por palabra. Acá la primera oración combina un modelo conocido («{Nombre} continúa siendo un estudiante solidario») con **un detalle que solo vale para ese niño** («suele ser el primero en explicar una consigna»). Sale de lo que la docente registró: **la app propone, no inventa**.

De dónde puede salir, en este orden:

| Origen | Ejemplo |
|---|---|
| 1. Lo que escribe la docente | «Bruno llega cada mañana con una pregunta nueva.» |
| 2. Un rasgo elegido de una lista | «Con entusiasmo y ganas de compartir lo que sabe, Ana participa en las propuestas.» |
| 3. Un avance entre evaluaciones | «En este período, Lucía avanzó en la resolución de problemas.» |
| 4. Una evidencia anotada | «Simón explicó su estrategia con regletas y ayudó a otros a entenderla.» |
| 5. Su marca más alta | «La lectura en voz alta es una de las fortalezas de Sofía.» |

Los orígenes 3, 4 y 5 se proponen solos si hay datos. El 1 y el 2 dependen de la docente.

**Lista de rasgos** (editable, se eligen uno o dos por alumno): curiosidad, participación, perseverancia, compañerismo, creatividad, autonomía, escucha, organización, sensibilidad, humor, responsabilidad, ritmo propio. Cada uno tiene varias redacciones.

Cómo se evita la repetición:
- Una redacción usada en el grupo pasa al final de la lista y muestra «Ya la usaste con Ana».
- También varía la forma: empezar por el nombre, por el rasgo, por el período o por una situación.
- Se compara con el período anterior para no repetir el mismo inicio.
- Si no hay ningún dato, **no se rellena con una frase genérica**: el alumno aparece en el tablero como «Falta su inicio».

Para completarlos rápido: la vista **«Inicios del grupo»** muestra a todos los alumnos en una sola pantalla, con su propuesta, para elegir o escribir de corrido.

## 6. Cómo se redacta

Los modelos de frase, verbos, conectores, inicios y finales están en la [guía de estilo](GUIA_DE_ESTILO_JUICIOS.md). Cada aspecto trae varias redacciones para cada marca. Por ejemplo, para **división**:

| Marca | Frase |
|---|---|
| Destacado | «Resuelve divisiones con seguridad y explica cómo las hizo.» |
| Logrado | «Ha logrado resolver divisiones de manera autónoma.» |
| En proceso | «Está próximo a resolver divisiones por sí mismo; suele requerir una guía previa.» |
| No logrado | «La división aún le presenta dificultades; {apoyo}.» |

Si se usa un criterio del programa, se redacta por reglas. Los 883 criterios cargados empiezan con un verbo en tercera persona («Identifica…», «Utiliza…»): un logro se escribe casi tal cual, y para el resto se pasa a infinitivo con un diccionario de menos de cien formas. Muchos traen dos verbos y hay que convertir ambos.

Reglas:
1. **Solo se escribe lo marcado o anotado.** La app no agrega causas, diagnósticos ni conductas.
2. Dos aspectos con la misma marca se unen en una oración; nunca más de dos ideas por oración.
3. El nombre aparece en la apertura y, como mucho, una o dos veces más.
4. Las redacciones se alternan entre alumnos para que los juicios no salgan iguales.
5. **El género no se deduce del nombre.** Estos juicios dicen «un estudiante» o «una estudiante», así que se pregunta una sola vez por alumno (él, ella o neutro). Sin indicarlo, se usa una forma neutra: «{Nombre} se muestra solidario/a» se reemplaza por «{Nombre} ayuda a sus pares».
6. Los párrafos se separan por parte, con opción de salir todo corrido.
7. La docente puede editar los modelos y guardar frases propias.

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
| `src/datos/redactar.ts` | Marcas + opciones → frases, cada una con el aspecto de origen |
| `src/datos/inicios.ts` | Propone inicios a partir de lo registrado y evita repetirlos en el grupo |
| `src/datos/verbos.ts` | Tercera persona → infinitivo |
| `src/datos/revisarJuicio.ts` | Avisos |

Se reutiliza: `Pasos`, `Boton`, `Campo`, `AreaTexto`, `Aviso`, `Pildora`, `useConfirmar`, `estadoPorCriterio`, `claveCriterio`, `resumenAsistencia`, `APOYOS` y la impresión de `Informe`.

## 8. Avisos antes de dar por revisado

Informan, no bloquean:
- Hay una dificultad sin apoyo ni próximo paso.
- El texto habla solo de dificultades.
- La nota y el adjetivo del avance no coinciden («8» y «avance escaso»).
- Mezcla masculino y femenino al hablar del alumno.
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

type Parte = 'apertura' | 'habitos' | 'lengua' | 'matematica' | 'ciencias' | 'convivencia' | 'proximo-paso' | 'final';

type AspectoJuicio = {
  id: string;
  parte: Parte;
  nombre: string;          // corto: «división»
  criterioId?: string;     // si sale del programa
};

type PeriodoJuicios = {
  id: string; grupoKey: string; nombre: string; desde: string; hasta: string;
  tipo: 'durante' | 'cierre';
  partes: Parte[];         // incluidas, en su orden
  aspectos: AspectoJuicio[];
  tratoFinal: 'vos' | 'tu' | 'usted';
  escala: string[]; maxCaracteres?: number;
  modificada: number;
};

type Juicio = {
  id: string;              // periodoId|alumnoId
  periodoId: string; grupoKey: string; alumnoId: string;
  marcas: Record<string, { marca: Marca; confirmada: boolean; origen?: string; evidencia?: string }>;
  inicio: { texto: string; origen: 'propio' | 'rasgo' | 'avance' | 'fortaleza' | 'evidencia' } | null;
  apoyos: string[]; proximoPaso: string; mensajeFinal: string; calificacion?: string;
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
- `db.ts`: versión 7, con tablas `periodosJuicios` y `juicios`; `Alumno` suma `trato?: 'el' | 'ella' | 'neutro'`.
- `respaldo.ts`: incluir ambas tablas en la copia, el resumen y la restauración. La huella debe seguir validando las copias viejas, igual que se hizo con `ptps`.
- `Grupos.tsx`: al borrar un grupo, borrar también sus juicios y mencionarlo en el aviso.
- **Corregir un nombre hoy crea un alumno nuevo**: `textoAAlumnos` reconoce a cada uno por su nombre, así que al cambiar «Bruno Núñes» por «Bruno Núñez» se pierde el vínculo con sus evaluaciones y su asistencia, y se perderían también sus juicios. Hay que resolverlo antes: al guardar la lista, si salió un nombre y entró otro, preguntar «¿Es el mismo alumno?» y conservar su id.
- Los registros de evaluación guardan el **texto** del criterio, no su id: para sugerir una marca, cada aspecto se vincula una vez con los criterios evaluados que le corresponden («Restas» → «suma y resta»). Sin ese vínculo, queda sin sugerencia.

Sugerencia de marca, usando el registro más reciente **dentro del período**: último nivel → Destacado (solo con tres niveles o más), logrado → Logrado, nivel más bajo → No logrado, el resto → En proceso. En una lista Sí/No, «No» sugiere En proceso y no No logrado, porque no distingue entre las dos.

## 10. Privacidad

- Todo queda en el navegador; ningún texto se envía a un servidor.
- Recordar la copia de seguridad **con contraseña** al cerrar un período.
- En equipos compartidos, avisar que cualquiera que use ese navegador puede ver los juicios.
- La información sensible del PTP (situación, contexto) **no se ofrece** para el juicio; solo los apoyos.
- Son datos personales de niños: corresponde la Ley 18.331.

## 11. Etapas

| Etapa | Incluye | Está lista cuando |
|---|---|---|
| 1. Básica | Sección en el menú, lista de alumnos del grupo, período, aspectos, inicio propio, partes del juicio, mesa por alumno, redacción por reglas, edición, copiar, respaldo | Se completa y copia el juicio de un alumno, y una copia restaurada lo conserva |
| 2. Grupo | Tablero, grilla, sugerencias desde evaluaciones, copiado en serie | Se hace un grupo entero sin salir de la sección |
| 3. Calidad | Avisos, banco de frases, otra redacción | Los textos de prueba con errores disparan el aviso esperado |
| 4. Conexiones | Apoyos del PTP, asistencia, informe para familias, recordatorio en Inicio | El juicio revisado aparece en el informe sin reescribirlo |

Pruebas imprescindibles: todos los aspectos y los 883 criterios, con las 4 marcas y los 3 tratos, generan una frase sin huecos ni concordancias equivocadas; regenerar nunca pisa un texto editado; una copia vieja se sigue restaurando.

## 12. Confirmado y por confirmar

Confirmado por la docente: en GURÍ va **un solo juicio general**.

Tomado de sus juicios: notas numéricas con «N/A», cinco entregas en 2025 (cuatro bimestrales desde marzo y una de cierre) y textos de hasta unos 1.900 caracteres.

⚠️ Por confirmar. No se pudieron consultar los documentos de ANEP, así que queda configurable:
1. ¿GURÍ tiene un máximo de caracteres? ¿Respeta los saltos de línea?
2. ¿Cuántas entregas hay en 2027 y en qué fechas?
3. ¿La escala sigue siendo la misma? El reglamento de evaluación (REDE) tuvo cambios en 2026.
4. ¿En qué orden muestra GURÍ a los alumnos?

## 13. Juicios de ejemplo

Ya se analizaron dos documentos de la docente. El resultado está en la [guía de estilo](GUIA_DE_ESTILO_JUICIOS.md). Los originales tienen datos de niños: no se suben al repositorio ni se incluyen dentro de la app.
