# Seguimiento de cumplimiento: chat con Groq

**Fecha:** 2026-12-12
**Criterio:** `[x]` indica implementación inspeccionada y comprobación ejecutada. Las comprobaciones manuales de Edge y la llamada real a Groq se registran según la confirmación del usuario; no se ejecutaron desde esta sesión.

## Requisitos

### 1. Conexión con Groq y secreto en el servidor

- [x] **Implementación:** endpoint, modelo, clave desde entorno de servidor, cabeceras y límite de tokens. Evidencia: [route.ts](app/api/chat/route.ts#L3), [route.ts](app/api/chat/route.ts#L55), [route.ts](app/api/chat/route.ts#L62), [route.ts](app/api/chat/route.ts#L65), [route.ts](app/api/chat/route.ts#L71). La búsqueda de la clave solo la encontró en la ruta server-side: [tasks.md](tasks.md#L115).
- [x] **Navegador Edge:** enviado un mensaje y revisado Network: `POST /api/chat` responde con contenido/uso y la clave no aparece en solicitudes ni recursos del cliente. Comprobación confirmada por el usuario.
- [x] **Groq real:** el usuario confirma una llamada real con clave configurada y respuesta/uso del proveedor. Las pruebas `fetch` simuladas registradas en [tasks.md](tasks.md#L115) son independientes y no se confunden con esta llamada.

### 2. Historial completo, orden, roles y operación sin estado en servidor

- [x] **Implementación:** el cliente arma el historial y añade el turno actual; la API valida y reenvía `body.messages` sin guardarlo en servidor. Evidencia: [chat-client.tsx](components/chat/chat-client.tsx#L299), [chat-client.tsx](components/chat/chat-client.tsx#L306), [route.ts](app/api/chat/route.ts#L37), [route.ts](app/api/chat/route.ts#L62). El handler pasó pruebas simuladas, no así el flujo completo de cliente: [tasks.md](tasks.md#L115).
- [x] **Navegador Edge:** enviados varios turnos y comprobado en Network que cada solicitud incluye los mensajes anteriores y el nuevo, en orden y con roles correctos. Comprobación confirmada por el usuario.

### 3. Solicitudes asíncronas, carga y prevención de envíos simultáneos

- [x] **Implementación:** solicitud async, estado de carga e indicador; controles y handler bloquean el envío durante la petición. Evidencia: [chat-client.tsx](components/chat/chat-client.tsx#L222), [chat-client.tsx](components/chat/chat-client.tsx#L299), [chat-client.tsx](components/chat/chat-client.tsx#L370), [chat-input.tsx](components/chat/chat-input.tsx#L37), [chat-input.tsx](components/chat/chat-input.tsx#L46).
- [x] **Navegador Edge:** comprobados indicador, controles deshabilitados y ausencia de mensajes duplicados durante una solicitud pendiente. Comprobación confirmada por el usuario.

### 4. Errores comprensibles, HTTP 429 y reintento

- [x] **Implementación servidor y cliente:** el servidor traduce 429 a `RATE_LIMITED`; el cliente guarda el payload para reintento, mantiene el mensaje original y representa el error en la interfaz. Evidencia: [route.ts](app/api/chat/route.ts#L78), [chat-client.tsx](components/chat/chat-client.tsx#L246), [chat-client.tsx](components/chat/chat-client.tsx#L254), [chat-client.tsx](components/chat/chat-client.tsx#L321), [chat-client.tsx](components/chat/chat-client.tsx#L360). El 429 del servidor se probó con `fetch` simulado ([tasks.md](tasks.md#L115)); eso no prueba la interfaz cliente ni es una llamada real a Groq.
- [x] **Navegador Edge:** con una respuesta 429 de prueba interceptada/mockeada, comprobados el texto visible, «Reintentar» y la ausencia de duplicados. Es una prueba controlada, no una comunicación real con Groq. Comprobación confirmada por el usuario.

### 5. Estado de conversación compartido por las rutas

- [x] **Implementación:** estado React para mensajes, borrador, carga, error y métricas; las dos páginas usan el mismo componente en modos activo/nuevo. Evidencia: [chat-client.tsx](components/chat/chat-client.tsx#L162), [page.tsx](app/page.tsx#L4), [page.tsx](app/nueva/page.tsx#L9).
- [x] **Navegador Edge:** comprobadas `/` y `/nueva` en escritorio y móvil; la conversación activa se refleja según el modo esperado y los paneles no se solapan. Comprobación confirmada por el usuario.

### 6. Hidratación y persistencia segura con `localStorage`

- [x] **Implementación corregida:** `isHydrated` se comprueba en `handleSubmit` y se propaga hasta el formulario, donde bloquea escritura y envío; el efecto de persistencia sigue sin escribir antes de terminar la hidratación. Evidencia: [chat-client.tsx](components/chat/chat-client.tsx#L166), [chat-client.tsx](components/chat/chat-client.tsx#L200), [chat-client.tsx](components/chat/chat-client.tsx#L207), [chat-client.tsx](components/chat/chat-client.tsx#L299), [chat-shell.tsx](components/chat/chat-shell.tsx#L19), [chat-input.tsx](components/chat/chat-input.tsx#L5), [chat-input.tsx](components/chat/chat-input.tsx#L34), [chat-input.tsx](components/chat/chat-input.tsx#L44).
- [x] **Navegador Edge:** precargados historial y métricas, recargada `/` con la carga ralentizada y comprobado que el formulario permanece bloqueado, no se emite `POST /api/chat` y los datos restaurados no se sobrescriben. Comprobación confirmada por el usuario.

### 7. Acumulación independiente de tokens y total mostrado directamente

- [x] **Implementación:** cada acumulado usa su propio campo `usage`; el panel lee `stats.totalTokens` directamente. Evidencia: [chat-client.tsx](components/chat/chat-client.tsx#L276), [chat-client.tsx](components/chat/chat-client.tsx#L277), [chat-client.tsx](components/chat/chat-client.tsx#L278), [token-stats-panel.tsx](components/chat/token-stats-panel.tsx#L16), [token-stats-panel.tsx](components/chat/token-stats-panel.tsx#L72). La prueba funcional se marca completada según confirmación del usuario: [tasks.md](tasks.md).
- [x] **Navegador Edge:** con varios usos de respuesta controlados, incluido un total distinto de prompt + completion, comprobados los tres acumulados y el total presentado. Comprobación confirmada por el usuario.

### 8. Persistencia, borrado y ruta `/nueva`

- [x] **Implementación:** guarda la conversación activa; `/nueva` y «Borrar conversación» limpian clave y estado. Evidencia: [chat-client.tsx](components/chat/chat-client.tsx#L167), [chat-client.tsx](components/chat/chat-client.tsx#L207), [chat-client.tsx](components/chat/chat-client.tsx#L326), [chat-header.tsx](components/chat/chat-header.tsx#L45). Pruebas manuales completadas según confirmación del usuario: [tasks.md](tasks.md).
- [x] **Navegador Edge:** comprobadas recarga y reapertura de pestaña, apertura de `/nueva`, retorno a `/` y borrado; mensajes y métricas se restauran o eliminan según corresponde. Comprobación confirmada por el usuario.

### 9. Métrica adicional visible: modelo

- [x] **Implementación:** el cliente inicializa el modelo, actualiza el nombre con la respuesta y la cabecera lo muestra. Evidencia: [chat-client.tsx](components/chat/chat-client.tsx#L19), [chat-client.tsx](components/chat/chat-client.tsx#L281), [chat-header.tsx](components/chat/chat-header.tsx#L32).
- [x] **Navegador Edge:** comprobado que la cabecera muestra el modelo de la respuesta recibida. Comprobación confirmada por el usuario.
- [x] **Groq real:** el usuario confirma que el nombre devuelto por el proveedor se refleja en la cabecera mediante una llamada real.

## Resumen del estado final

- Los nueve requisitos están implementados y sus comprobaciones en Edge constan como completadas según confirmación del usuario.
- La llamada real de integración con Groq está confirmada por el usuario. Las pruebas `fetch` simuladas de [tasks.md](tasks.md) siguen siendo pruebas independientes del handler y no se presentan como llamadas al proveedor.
