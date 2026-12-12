# DiOli MVP - integración de sesiones persistentes

## Estado encontrado en el ZIP

El proyecto ya contenía la base del flujo persistente creada por Lovable:

- `drizzle/migrations/0000_dioli_private_foundation.sql`
- `drizzle/migrations/0001_dioli_persistent_demo_sessions.sql`
- `src/lib/study-contract.ts`
- `src/lib/study.server.ts`
- `src/lib/study.functions.ts`

La causa de que la sesión desapareciera al recargar era que la interfaz seguía usando `src/components/dioli-provider.tsx` con estado React únicamente en memoria.

## Cambios conectados

- `DioliProvider` ahora carga las sesiones desde el servidor y Lovable Cloud/Supabase.
- Inicio, pausa, continuación y reinicio del temporizador se guardan.
- Al recargar se reconstruye el tiempo restante usando las fechas almacenadas.
- Al finalizar se guarda la sesión antes de consultar n8n.
- Se llama al webhook de producción:
  `https://estudiante11.vps1.webservihosting.com/webhook/dioli-sesion`
- La app no inventa cumplimiento ni recomendación.
- Si n8n falla, la sesión permanece en `pending_verification` y puede reintentarse.
- Los puntos se insertan una sola vez y solamente si n8n devuelve `cumplimiento: true`.
- Dashboard y `/progreso` leen sesiones, puntos y racha persistidos.
- Se agregó el campo `Materia` al formulario del temporizador.

## Contrato enviado a n8n

La aplicación hace POST con un cuerpo equivalente a:

```json
{
  "sessionId": "uuid-de-la-sesion",
  "materia": "Física",
  "objetivo": "Comprender las leyes de Newton",
  "inicio": "2026-12-12T...",
  "fin": "2026-12-12T...",
  "duracionPlanificadaMinutos": 25,
  "duracionRealMinutos": 24.8,
  "respuestas": {
    "explicacion": "Texto escrito por el estudiante"
  },
  "evidencia": [],
  "tema": "Leyes de Newton",
  "metodo": "Pomodoro"
}
```

## Respuesta obligatoria de n8n

n8n debe responder HTTP 200 con JSON válido y exactamente estos campos:

```json
{
  "sessionId": "el-mismo-uuid-recibido",
  "cumplimiento": true,
  "recomendacion": "Recomendación generada por la IA",
  "modoRescate": false
}
```

`cumplimiento` y `modoRescate` deben ser booleanos reales, no strings.

## Configuración importante del Webhook de n8n

El Webhook no debe responder con `Immediately` si esa opción devuelve solo el mensaje genérico de n8n. Debe esperar el análisis y responder mediante un nodo **Respond to Webhook**, con el JSON anterior.

Flujo mínimo:

`Webhook -> nodo de IA -> normalizar/estructurar JSON -> Respond to Webhook`

## Base de datos

El código espera que la migración `0001_dioli_persistent_demo_sessions.sql` esté aplicada en la base del proyecto. Entre otras cosas crea `demo_study_access`, añade campos persistentes a `study_sessions` y crea las funciones RPC para temporizador, finalización, verificación y progreso.

Para este MVP no se agregó Clerk. Se usa un perfil demo aislado por navegador mediante cookie segura de 30 días.
