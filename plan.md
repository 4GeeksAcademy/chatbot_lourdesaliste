# Plan: Implementar chat con Groq

Conservar Next.js, React, TypeScript, Tailwind y la interfaz responsive existente. Añadir una frontera cliente compartida para estado y persistencia, y un Route Handler que llame a Groq con `fetch` y la clave exclusivamente en servidor. La respuesta será completa, no streaming, y la aplicación gestionará una conversación activa; el historial lateral de muestra no se convertirá en un sistema de múltiples conversaciones en este ejercicio.

## Tareas del plan

### 1. Definir el contrato de datos y el propietario del estado

- **Objetivo:** establecer los tipos y el único punto cliente para la conversación interactiva.
- **Archivos:** crear `components/chat/chat-client.tsx`; modificar `app/page.tsx`, `app/nueva/page.tsx` y `lib/chat-sample-data.ts`.
- **Implementación:** mantener ambas páginas como Server Components y hacer que rendericen el componente cliente compartido, conectado a una única conversación activa y una misma clave persistida. Definir tipos serializables para mensajes, uso acumulado y respuesta API. Gestionar con `useState` mensajes, borrador, carga, error y métricas. Si no hay datos guardados, iniciar una conversación vacía; no enviar las transcripciones ni métricas ficticias de muestra a Groq.
- **Requisitos:** R5, R8.
- **Dependencias:** ninguna.
- **Aceptación:** la UI puede representar una conversación vacía y mensajes reales bajo estado React; no hay credenciales ni datos de muestra en el estado enviado como historial.

### 2. Crear la API del servidor para Groq

- **Objetivo:** encapsular la llamada remota y proteger la clave.
- **Archivos:** crear `app/api/chat/route.ts`.
- **Implementación:** aceptar `POST` con la lista de mensajes `role`/`content`; validar JSON, roles permitidos y contenido. Fijar en servidor `qwen/qwen3.8-27b`, leer `process.env.GROQ_API_KEY` y hacer `fetch` al endpoint compatible de Groq con `Authorization: Bearer ...`, `Content-Type: application/json` y `max_completion_tokens: 512`. Devolver contenido, `usage` y `model` real. Detectar expresamente HTTP 429 y responder con un error controlado con código `RATE_LIMITED`, conservando el estado 429 y sin reenviar cuerpos técnicos de Groq ni la clave. Controlar también otros errores HTTP, clave ausente y fallos de red; el handler no conservará estado de conversación.
- **Requisitos:** R1, R2, R4, R10.
- **Dependencias:** tarea 1 para el contrato.
- **Aceptación:** la petición válida incluye `max_completion_tokens: 512` y produce respuesta estructurada; entrada inválida, clave ausente y fallo de red/HTTP se controlan; un 429 upstream llega al cliente como error controlado identificable, con mensaje seguro; el modelo solicitado es el confirmado y `GROQ_API_KEY` solo se consulta en servidor.

### 3. Conectar envío, historial completo, carga y errores

- **Objetivo:** conectar el formulario existente con el endpoint sin rediseñar la interfaz.
- **Archivos:** modificar `components/chat/chat-client.tsx`, `components/chat/chat-shell.tsx`, `components/chat/chat-input.tsx`, `components/chat/thinking-indicator.tsx` y `components/chat/chat-header.tsx`.
- **Implementación:** controlar el textarea desde el estado del cliente; al enviar, añadir el mensaje del usuario una sola vez y mandar todos los mensajes de la conversación, incluidos los turnos anteriores y el nuevo. Usar `async/await`, deshabilitar el envío mientras carga y mostrar condicionalmente `ThinkingIndicator`. Para `RATE_LIMITED` mostrar un mensaje comprensible y una acción manual “Reintentar”; conservar el mensaje pendiente y reenviar exactamente el historial completo de esa petición, sin volver a añadir el mensaje ni duplicarlo. Capturar también fallos de red y otros HTTP con mensajes breves en español, sin stack traces ni detalles del proveedor. Hacer que la etiqueta de modelo de cabecera use el valor devuelto por la API.
- **Requisitos:** R2, R3, R4, R5, R10.
- **Dependencias:** tareas 1 y 2.
- **Aceptación:** el navegador llama solo a `/api/chat`; el payload contiene el historial completo y roles correctos; se ve carga hasta terminar; el 429 muestra mensaje comprensible y permite reintentar sin duplicar mensajes; los errores no dejan la UI bloqueada.

### 4. Acumular uso y mostrar métricas reales

- **Objetivo:** sustituir los fixtures de consumo por datos devueltos en cada respuesta.
- **Archivos:** modificar `components/chat/chat-client.tsx`, `components/chat/token-stats-panel.tsx`, `components/chat/message-bubble.tsx` y los tipos de `lib/chat-sample-data.ts`.
- **Implementación:** mantener en estado tres acumulados independientes: `promptTokens`, `completionTokens` y `totalTokens`. En cada respuesta sumar directamente y solo su campo correspondiente: `usage.prompt_tokens`, `usage.completion_tokens` y `usage.total_tokens`, respectivamente; no derivar `totalTokens` de los otros dos. Reflejar el uso del intercambio en sus mensajes y en “Último intercambio”. El panel debe mostrar `totalTokens` directamente, sin recalcularlo, y usarlo en las métricas visuales de total. Mantener el límite visual existente y proteger porcentajes ante límite cero. Mostrar el nombre real del modelo de respuesta en cabecera o panel.
- **Requisitos:** R5, R7, R10.
- **Dependencias:** tareas 1 y 3.
- **Aceptación:** tras varios turnos, cada acumulado es la suma de su propio campo `usage` recibido; `totalTokens` se muestra directamente y nunca se calcula a partir de prompt/completion; se muestran el modelo y los usos reales en vez de fixtures.

### 5. Hidratar y persistir la conversación con `localStorage`

- **Objetivo:** conservar historial y métricas durante recargas y reaperturas de pestaña.
- **Archivos:** modificar `components/chat/chat-client.tsx` y `components/chat/chat-header.tsx`.
- **Implementación:** usar `useEffect` para leer un registro versionado con mensajes y las tres métricas independientes (`promptTokens`, `completionTokens`, `totalTokens`), y sincronizar cada valor sin derivar uno de otro. No permitir escribir ni enviar hasta que termine la lectura de `localStorage` y se haya aplicado el estado restaurado (o el estado vacío si no hay datos válidos). Mantener un guard en `handleSubmit` además de deshabilitar los controles de entrada; no escribir valores iniciales antes de completar la hidratación. Tratar datos corruptos o almacenamiento no disponible con fallback seguro. Conectar “Borrar conversación” para limpiar estado y clave almacenada.
- **Requisitos:** R5, R6, R8, R9.
- **Dependencias:** tareas 1, 3 y 4.
- **Aceptación:** tras guardar una conversación, recargar o cerrar y reabrir la pestaña restaura mensajes y cada uno de los tres acumulados desde su propio valor; borrar actualiza la pantalla y elimina el registro; la inicialización no reemplaza el registro previo por una conversación vacía.

### 6. Pruebas funcionales y de regresión visual

- **Objetivo:** demostrar todos los requisitos y que el diseño actual sigue siendo usable.
- **Archivos:** sin cambios previstos; añadir pruebas solo si durante implementación se confirma un framework ya instalado. `package.json` actualmente no declara script de pruebas.
- **Implementación/verificación:** comprobar que la petición a Groq incluye `max_completion_tokens: 512`; probar respuesta válida y errores HTTP, red y proveedor no disponible. Simular explícitamente un 429 y verificar respuesta controlada, mensaje comprensible y reintento manual que reenvía el historial completo sin duplicar el mensaje pendiente. Tras varias respuestas, verificar por separado que `promptTokens` suma los `usage.prompt_tokens`, `completionTokens` suma `usage.completion_tokens` y `totalTokens` suma `usage.total_tokens`; comprobar que el panel representa el valor `totalTokens` directamente (usar datos de prueba con total distinto de prompt + completion para detectar recálculos). Verificar persistencia individual de los tres valores tras recarga/reapertura y su limpieza al borrar. Revisar Network/Bundle para confirmar que la clave no aparece en el cliente y que las llamadas del navegador son solo al Route Handler. Ejecutar `pnpm build` y probar visualmente `/` y `/nueva` en escritorio y móvil.
- **Requisitos:** R1–R10.
- **Dependencias:** tareas 1–5.
- **Aceptación:** se cumplen los diez criterios, incluido límite de salida, gestión/reintento de 429 sin duplicación y acumulación, visualización y persistencia independientes de las tres métricas; compilación correcta y diseño responsive conservado.

## Decisiones y límites

- Respuesta completa, sin streaming ni SDK ni dependencias nuevas.
- Una conversación activa persistida; las conversaciones del sidebar y sus controles de búsqueda/selección siguen siendo fixtures y no se implementa gestión de múltiples conversaciones.
- El botón de borrar sí queda funcional. Adjuntar, regenerar, feedback y sugerencias accionables no son requisitos y quedan fuera de alcance.
- La conversación inicial funcional será vacía si no existe estado guardado; los mensajes de ejemplo no deben enviarse al modelo.
- No se leerá ni expondrá el valor de `.env.local`; la ruta usa `process.env.GROQ_API_KEY` y el desarrollador verifica que esté configurada en su entorno.
