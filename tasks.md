# Tareas de implementación

Seguimiento de implementación y verificación derivado de [plan.md](plan.md). Las seis tareas están completadas; las comprobaciones manuales de Edge y Groq se registran según la confirmación del usuario.

## 1. Contrato de datos y estado cliente

**Estado:** COMPLETADA Y ACEPTADA por el usuario.

**Depende de:** nada.

**Archivos:** crear `components/chat/chat-client.tsx`; modificar `app/page.tsx`, `app/nueva/page.tsx` y `lib/chat-sample-data.ts`.

- [x] Definir tipos serializables para mensajes, respuesta API y métricas independientes.
- [x] Crear el componente cliente compartido para `/` y `/nueva`; conservar las páginas como Server Components.
- [x] Gestionar mensajes, borrador, carga, error y métricas con `useState`.
- [x] Definir ambas rutas para renderizar el mismo componente cliente de conversación.
- [x] Verificar que ambas rutas comparten la conversación activa persistida (comprobación de tarea 5; confirmada por el usuario en Edge).
- [x] Iniciar vacío si no hay conversación guardada; excluir las transcripciones y métricas de muestra del historial real.

**Hecho cuando:** la UI puede representar una conversación vacía y mensajes reales en estado React; no se envían fixtures ni credenciales al modelo.

## 2. Route Handler de Groq

**Estado:** COMPLETADA Y VERIFICADA.

**Depende de:** tarea 1, para el contrato de solicitud y respuesta.

**Archivos:** crear `app/api/chat/route.ts`.

- [x] Implementar `POST` y validar JSON, contenido y roles de los mensajes.
- [x] Configurar el modelo `qwen/qwen3.8-27b` y leer `GROQ_API_KEY` solo en el servidor.
- [x] Llamar a Groq con `fetch`, `Authorization: Bearer ...`, `Content-Type: application/json` y `max_completion_tokens: 512`.
- [x] Devolver el contenido, `usage` y el modelo real.
- [x] Identificar HTTP 429 y responder con HTTP 429 y un error controlado con código `RATE_LIMITED`.
- [x] Manejar entrada inválida, clave ausente, otros errores HTTP y fallos de red sin exponer cuerpos técnicos ni la clave.
- [x] Mantener el handler stateless; el cliente proporciona el historial en cada solicitud.

**Verificación:** pruebas con `fetch` simulado pasaron para petición válida y parámetros, historial íntegro, entrada malformada/vacía, 429, upstream 500, fallo de red y clave ausente. TypeScript pasó. El usuario confirma además una llamada real a Groq con respuesta y uso; esta es independiente de las pruebas simuladas.

**Hecho cuando:** una petición válida tiene respuesta estructurada; errores y 429 se comunican con seguridad; la credencial no llega al cliente.

## 3. Envío, historial, carga, errores y reintento

**Estado:** COMPLETADA Y VERIFICADA EN EDGE según confirmación del usuario.

**Depende de:** tareas 1 y 2.

**Archivos:** modificar `components/chat/chat-client.tsx`, `components/chat/chat-shell.tsx`, `components/chat/chat-input.tsx`, `components/chat/thinking-indicator.tsx` y `components/chat/chat-header.tsx`.

- [x] Controlar el campo de texto y el envío desde el componente cliente.
- [x] Añadir el mensaje del usuario una sola vez y enviar el historial completo, en orden y con roles correctos.
- [x] Gestionar la petición con `async/await`, bloquear envíos simultáneos y mostrar el indicador solo mientras espera.
- [x] Mostrar errores HTTP y de red con mensajes comprensibles, sin detalles técnicos.
- [x] Para `RATE_LIMITED`, presentar un mensaje claro y una acción manual «Reintentar».
- [x] Conservar el mensaje pendiente y el historial de la petición para el reintento, sin duplicar mensajes.
- [x] Mostrar el nombre real del modelo devuelto por la API.

**Verificación:** criterios comprobados manualmente en Edge, según confirmación del usuario; incluye carga, historial, errores y reintento 429 sin duplicación.

**Hecho cuando:** completado; el navegador usa solo `/api/chat`, la carga termina ante éxito o error y un 429 permite reintentar el mismo historial sin duplicaciones.

## 4. Métricas independientes y presentación

**Estado:** COMPLETADA Y VERIFICADA EN EDGE según confirmación del usuario.

**Depende de:** tareas 1 y 3.

**Archivos:** modificar `components/chat/chat-client.tsx`, `components/chat/token-stats-panel.tsx`, `components/chat/message-bubble.tsx` y los tipos de `lib/chat-sample-data.ts`.

- [x] Mantener tres valores independientes: `promptTokens`, `completionTokens` y `totalTokens`.
- [x] En cada respuesta sumar directamente `usage.prompt_tokens` a `promptTokens`, `usage.completion_tokens` a `completionTokens` y `usage.total_tokens` a `totalTokens`.
- [x] No calcular ni derivar `totalTokens` desde prompt y completion.
- [x] Mostrar `totalTokens` directamente en el panel y usarlo para las métricas visuales de total.
- [x] Mostrar el uso del intercambio y el modelo real; conservar el panel existente y proteger porcentajes ante un límite cero.

**Verificación:** métricas comprobadas en Edge con varios usos controlados, incluido un total distinto de prompt + completion, según confirmación del usuario.

**Hecho cuando:** completado; cada acumulado coincide con la suma de su propio campo `usage` y el panel presenta directamente `totalTokens`.

## 5. Persistencia y borrado

**Estado:** COMPLETADA Y VERIFICADA EN EDGE según confirmación del usuario.

**Depende de:** tareas 1, 3 y 4.

**Archivos:** modificar `components/chat/chat-client.tsx`, `components/chat/chat-shell.tsx` y `components/chat/chat-input.tsx`.

- [x] Cargar con `useEffect` el historial y los tres acumulados desde un registro versionado en `localStorage`.
- [x] Sincronizar los tres valores por separado, sin derivar uno de otro.
- [x] No permitir escribir ni enviar hasta terminar la restauración: deshabilitar textarea y botón, y comprobar `isHydrated` también en `handleSubmit`.
- [x] Mantener el guard de persistencia para no guardar estado inicial antes de la hidratación; manejar datos corruptos o almacenamiento inaccesible con un fallback seguro.
- [x] Conectar «Borrar conversación» para limpiar estado y almacenamiento.

**Hecho cuando:** recargar o reabrir la pestaña restaura mensajes y los tres acumulados; mientras se restauran, no se puede escribir ni enviar y no hay escritura prematura; borrar los elimina y la hidratación no sobrescribe datos guardados.

**Comprobaciones realizadas en Edge (confirmadas por el usuario):**

- [x] Navegar desde `/` con mensajes guardados a `/nueva`; confirmar que se descartan mensajes y los tres acumulados y que el estado vacío queda persistido.
- [x] Volver a `/` y confirmar que ambas rutas muestran la misma conversación activa vacía.
- [x] Recargar y cerrar/reabrir la pestaña; confirmar que se recuperan historial y los tres acumulados por separado.
- [x] Borrar una conversación con datos; confirmar que el estado y la clave de `localStorage` se limpian y no reaparecen al recargar.
- [x] Con la carga ralentizada, confirmar que textarea y botón permanecen deshabilitados hasta restaurar; intentar enviar y verificar que no se genera `POST /api/chat`.
- [x] Confirmar que la carga inicial no sobrescribe datos guardados antes de completar la hidratación.

## 6. Validación funcional y visual

**Estado:** COMPLETADA Y VERIFICADA según comprobaciones automatizadas y confirmación del usuario de las pruebas manuales en Edge y Groq real.

**Depende de:** tareas 1–5.

**Archivos:** no se prevén cambios. `package.json` no declara actualmente un script de pruebas.

- [x] Verificar modelo, cabeceras y `max_completion_tokens: 512`: pasó con `fetch` simulado; el usuario confirma además una llamada real a Groq.
- [x] Verificar petición válida e historial enviado intacto: pasó con `fetch` simulado y el flujo de varios turnos se confirmó en Edge.
- [x] Verificar entrada inválida/vacía, 429, upstream 500, fallo de red y clave ausente: pasó con `fetch` simulado.
- [x] `pnpm exec tsc --noEmit`: **PASÓ**.
- [x] `pnpm build`: **PASÓ**.
- [x] GET `/` y `/nueva`: **HTTP 200** en el servidor local.
- [x] POST local con historial vacío: **HTTP 400** con error de validación esperado.
- [x] Búsqueda de `GROQ_API_KEY`/`NEXT_PUBLIC_` en `app`, `components` y `lib`: solo se encontró `process.env.GROQ_API_KEY` en `app/api/chat/route.ts`; el usuario confirma revisión de solicitudes y bundle en navegador.
- [x] Verificar estado de carga, error visible y reintento manual sin duplicaciones en Edge; comprobación confirmada por el usuario.
- [x] Verificar tres acumulados y presentación directa del total con valores controlados; comprobación confirmada por el usuario.
- [x] Verificar persistencia, navegación entre rutas y borrado en Edge; comprobación confirmada por el usuario.
- [x] Verificar en Edge que no se puede escribir ni enviar antes de completar la hidratación y que no se envía una petición prematura; comprobación confirmada por el usuario.
- [x] Probar visualmente escritorio y móvil en Edge; comprobación confirmada por el usuario.
- [x] Confirmar la conexión real con Groq y la respuesta del modelo; comprobación confirmada por el usuario. No confundirla con los resultados de `fetch` simulado.

**Hecho cuando:** completado; las comprobaciones automatizadas registradas y las comprobaciones manuales de Edge/Groq confirmadas por el usuario cubren los criterios funcionales, de persistencia y responsive. No se instaló un runner automatizado de navegador.

## Resultado final

Las seis tareas de implementación y verificación están completas. Las comprobaciones manuales en Edge y la llamada real a Groq se consignan conforme a la confirmación del usuario.
