# Especificación del producto: Asistente IA

**Estado:** Borrador para revisión  
**Producto:** Interfaz web de chat con asistente de IA y métricas de tokens  
**Base:** Interfaz existente y plan de implementación aprobado en la sesión. No se ha encontrado un `plan.md` dentro del workspace.

## 1. Propósito

Permitir que una persona mantenga una conversación con un asistente de IA desde la interfaz web existente, consulte el uso de tokens de la sesión y recupere o borre la conversación en el mismo navegador.

Este documento define el comportamiento esperado del producto y sus criterios de aceptación. Las decisiones concretas de arquitectura y tecnología se recogen por separado en «Decisiones de implementación», de acuerdo con el plan.

## 2. Alcance del producto

Incluye:

- Una conversación activa con mensajes de usuario y respuestas del asistente.
- Continuidad contextual entre turnos.
- Indicador de actividad, manejo comprensible de errores y reintento manual cuando se alcance el límite de uso del servicio.
- Métricas acumuladas de tokens de entrada, salida y total, además de la identificación del modelo de respuesta.
- Persistencia local de la conversación y sus métricas, y acción para borrar ambas.
- Conservación de la interfaz y del comportamiento responsive existentes.

No incluye en este alcance:

- Administración de varias conversaciones persistentes, búsqueda o selección real desde el historial lateral.
- Adjuntos, regeneración de respuestas, reacciones o envío funcional de sugerencias.
- Sincronización de conversaciones entre dispositivos o usuarios.

El historial lateral y otros controles actualmente visibles son datos o elementos de interfaz de muestra; no se consideran funcionales por su sola presencia.

## 3. Requisitos funcionales

### RF-01. Envío y respuesta
La persona usuaria puede enviar un mensaje y recibir una respuesta del asistente dentro de la conversación activa. Los mensajes de usuario y asistente se distinguen visualmente y aparecen en orden conversacional.

**Aceptación:** un envío válido produce una respuesta visible asociada al mensaje; la interfaz no presenta fixtures como si fueran una respuesta real.

### RF-02. Continuidad del contexto
Los turnos anteriores deben estar disponibles para que la respuesta del asistente continúe la conversación y no trate cada mensaje como una sesión aislada.

**Aceptación:** al menos en un segundo turno, la solicitud contiene el historial previo y el mensaje nuevo, con roles y contenidos correspondientes.

### RF-03. Estado de envío
Mientras se espera la respuesta, la interfaz indica que el asistente está procesando y evita envíos simultáneos accidentales.

**Aceptación:** el indicador solo aparece durante una petición pendiente y desaparece al completarse o fallar.

### RF-04. Errores y reintento
Los errores de red y del servicio se comunican con texto comprensible, sin exponer stack traces ni detalles técnicos del proveedor. Si el servicio devuelve HTTP 429, la persona usuaria recibe un mensaje específico y una acción manual para reintentar.

**Aceptación:** un 429 produce un mensaje claro y permite reintentar; el reintento conserva el mensaje pendiente, vuelve a enviar el historial completo de esa petición y no duplica el mensaje en la conversación. Los errores no dejan la interfaz en estado de carga.

### RF-05. Métricas de uso
La interfaz presenta tres acumulados independientes: tokens de prompt, tokens de completion y total de tokens. Cada acumulado se incrementa con el campo correspondiente de uso de cada respuesta. El total mostrado procede directamente del acumulado de total; no se deriva de los otros dos. También se identifica el modelo utilizado en la respuesta.

**Aceptación:** después de varias respuestas, cada valor coincide con la suma de su propio campo de uso recibido. El panel muestra el acumulado de total directamente, incluso si un dato de prueba hace que no coincida con prompt más completion. El nombre del modelo mostrado corresponde al informado por la respuesta.

### RF-06. Persistencia
La conversación y sus tres acumulados se conservan al recargar la página o cerrar y volver a abrir la pestaña en el mismo navegador.

**Aceptación:** hasta completar la restauración inicial, no se puede escribir ni enviar y el estado inicial no sobrescribe los datos guardados. Al reabrir, se restauran mensajes y cada acumulado desde su valor almacenado, sin recalcular el total a partir de prompt y completion.

### RF-07. Borrado
La persona usuaria puede borrar la conversación activa y sus métricas acumuladas.

**Aceptación:** tras borrar, la interfaz vuelve al estado vacío y los datos de esa conversación ya no se recuperan al recargar.

### RF-08. Conversación vacía
Si no existe una conversación persistida, se ofrece el estado vacío existente. El contenido de demostración no se envía al asistente ni se cuenta como uso real.

**Aceptación:** una instalación sin datos guardados no muestra la conversación de muestra como historial activo ni la incluye en la primera solicitud.

## 4. Requisitos no funcionales

### RNF-01. Protección de credenciales
La credencial de Groq no debe estar disponible en el navegador, en el bundle cliente ni en las respuestas de la aplicación.

**Aceptación:** el navegador se comunica con la aplicación; las credenciales se usan solo en solicitudes realizadas desde el servidor. La inspección del bundle y de las solicitudes cliente no revela la clave.

### RNF-02. Integridad durante la carga inicial
La recuperación de datos persistidos no debe ser sobrescrita por el estado inicial vacío antes de completar la hidratación.

**Aceptación:** con datos previamente guardados, una recarga restaura dichos datos y no los reemplaza por valores iniciales.

### RNF-03. Compatibilidad de interfaz
La funcionalidad se integra en la interfaz visual existente y conserva su adaptación a escritorio y dispositivos móviles.

**Aceptación:** las vistas de conversación y conversación vacía siguen siendo utilizables en ambos tamaños, sin solapamientos ni necesidad de rediseño.

### RNF-04. Compatibilidad de errores
Los errores deben dejar el cliente en un estado recuperable: sin carga perpetua y con la opción de corregir o reintentar cuando corresponda.

**Aceptación:** probar errores HTTP, 429 y fallo de red; en cada caso el mensaje es comprensible y los controles recuperan su estado.

No se han definido objetivos cuantitativos de rendimiento, disponibilidad, accesibilidad, retención de datos o concurrencia. No deben asumirse hasta que se acuerden.

## 5. Restricciones del proyecto

- Conservar las tecnologías y versiones ya instaladas: Next.js, React, TypeScript y Tailwind CSS.
- No añadir SDK ni dependencias para la integración con Groq.
- Mantener la clave exclusivamente en el servidor.
- Conservar la interfaz responsive existente; no forma parte del alcance un rediseño.
- La conversación persistida es local al navegador y a la conversación activa; no se define sincronización remota ni entre dispositivos.

## 6. Decisiones de implementación según el plan

Esta sección describe el «cómo» del plan y no amplía por sí sola el alcance del producto.

- Mantener `app/page.tsx` y `app/nueva/page.tsx` como Server Components y usar un componente cliente compartido para el estado interactivo.
- Crear el endpoint `POST /api/chat` en `app/api/chat/route.ts`; el servidor valida la entrada y realiza la llamada a Groq con `fetch`.
- Usar el modelo `qwen/qwen3.8-27b`, la variable de entorno `GROQ_API_KEY`, las cabeceras `Authorization: Bearer` y `Content-Type: application/json`, y el parámetro `max_completion_tokens: 512`.
- Mantener el servidor stateless respecto de la conversación: el cliente envía el historial completo en cada petición.
- Gestionar los estados del cliente con `useState`; usar `useEffect` para hidratar y sincronizar el historial y los tres acumulados mediante `localStorage`.
- Acumular de forma separada `promptTokens += usage.prompt_tokens`, `completionTokens += usage.completion_tokens` y `totalTokens += usage.total_tokens`. El panel consume `totalTokens` directamente.
- El Route Handler identifica HTTP 429, devuelve un error controlado y el cliente ofrece un reintento manual sin duplicar el mensaje pendiente.
- Ambas rutas comparten una única conversación activa y la misma clave de almacenamiento. El plan no implementa conversaciones múltiples.

## 7. Validación de aceptación

La validación de entrega debe comprobar, como mínimo:

1. La solicitud del servidor a Groq usa el modelo acordado, incluye las cabeceras requeridas y `max_completion_tokens: 512`.
2. El historial completo y ordenado se envía en cada turno; el segundo turno conserva el contexto anterior.
3. La carga aparece solo mientras hay una petición pendiente.
4. Fallos HTTP, de red y 429 se presentan de forma comprensible; el 429 permite reintento manual sin duplicaciones.
5. Cada acumulado corresponde a la suma de su campo `usage` respectivo; el panel presenta el valor independiente de `totalTokens`.
6. Mensajes y los tres acumulados sobreviven a la recarga y reapertura de la pestaña.
7. Borrar limpia la conversación activa y sus datos persistidos.
8. La clave no aparece en el cliente ni en solicitudes o respuestas visibles desde el navegador.
9. Las rutas `/` y `/nueva` conservan la presentación responsive existente.

## 8. Coherencia, discrepancias y cuestiones pendientes

- **Fuente del plan:** no se encontró un archivo `plan.md` en el workspace. Las decisiones de implementación de este documento se contrastaron con el plan de sesión disponible; conviene decidir si se añadirá al repositorio para que sea una referencia compartida y versionada.
- **Una conversación frente al historial visual:** el plan limita el producto a una conversación activa, mientras que la interfaz muestra varias entradas de historial de muestra. La especificación las declara no funcionales; debe confirmarse si se ocultarán, conservarán como muestra o si su comportamiento se definirá en otro alcance.
- **Ruta «Nueva conversación»:** el plan comparte la misma conversación persistida entre `/` y `/nueva`, aunque esta última se presenta como una conversación nueva. Debe confirmarse si navegar a esa ruta debe crear una conversación vacía o mostrar la conversación activa compartida.
- **Cuota de tokens:** se ha indicado una cuota disponible de 1000 tokens por minuto. `max_completion_tokens: 512` limita la generación, pero por sí solo no garantiza que el prompt más la respuesta cumplan esa cuota; el plan sí contempla responder a 429, pero no define limitación de frecuencia, espera ni truncamiento del historial. Debe confirmarse si el manejo controlado de 429 y el reintento manual son suficientes.
- **Espera antes de reintentar:** no se especifica si se debe respetar una cabecera `Retry-After` cuando el proveedor la envíe ni si se presentará al usuario un tiempo sugerido.
- **Uso de `usage`:** no se define qué hacer si una respuesta válida no incluye el objeto `usage` o alguno de sus campos. El comportamiento debe acordarse sin inventar valores ni calcular un acumulado desde otro campo.
- **Alcance de persistencia:** el plan guarda historial y métricas localmente, pero no define expiración, exportación, sincronización entre pestañas ni tratamiento de varios perfiles/dispositivos.

## 9. Estado actual observado

La aplicación contiene una interfaz de chat y datos de muestra. El formulario no procesa envíos; el botón de borrado y el control de modelo no tienen acciones; el indicador de pensamiento se representa estáticamente; las métricas son fixtures, y el panel actual calcula el total sumando prompt y completion. Por tanto, los requisitos anteriores describen el comportamiento objetivo y no deben interpretarse como funcionalidades ya implementadas.
