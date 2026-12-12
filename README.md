# Chat IA con Groq

Chat IA con Groq es una aplicación web para conversar con un modelo de inteligencia artificial desde una interfaz de chat. Envía tus mensajes y recibe respuestas generadas por Groq, con el historial de la conversación disponible en la misma pantalla.

## Vista previa

Todavía no hay capturas reales de la aplicación en el repositorio. Cuando estén disponibles, conviene incorporar aquí una captura de la interfaz en escritorio y otra en móvil. Los recursos de placeholder existentes no representan capturas de la aplicación.

## Tecnologías

- Next.js
- React
- TypeScript
- Tailwind CSS
- API de Groq

## Cómo ejecutar el proyecto

Necesitas Node.js `>=20.9.0` y pnpm `12.3.4`.

Instala las dependencias:

```bash
pnpm install --frozen-lockfile
```

Crea `.env.local` en la raíz del proyecto y añade tu clave privada de Groq:

```dotenv
GROQ_API_KEY=tu_clave_de_groq
```

No publiques ni compartas esta clave. Inicia la aplicación:

```bash
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Funcionalidades

- Envío de mensajes y recepción de respuestas del modelo `qwen/qwen3.8-27b` de Groq.
- Historial de mensajes de la conversación activa, enviado como contexto en los siguientes turnos. El panel lateral muestra conversaciones de ejemplo, no un historial dinámico de conversaciones independientes.
- Indicador de carga mientras se genera una respuesta y gestión de errores de conexión o del servicio; los límites temporales de uso permiten reintentar.
- Persistencia de la conversación activa y sus métricas en `localStorage` del navegador. No se guarda en una base de datos del servidor.
- Métricas de tokens de entrada, salida y total, incluidas las del último intercambio.
- Ruta «Nueva conversación» (`/nueva`), que inicia una conversación vacía y elimina del almacenamiento local la conversación activa guardada.

## Estructura del proyecto

- `app/`: páginas de la aplicación y conexión con la API de chat.
- `components/`: elementos visuales de la interfaz.
- `lib/`: tipos, datos de ejemplo y utilidades compartidas.