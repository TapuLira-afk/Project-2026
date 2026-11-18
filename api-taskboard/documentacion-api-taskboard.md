# API Taskboard

Documentación de la API REST para la gestión de tareas, etiquetas (tags) e historial.

- **Versión:** v0
- **Servidor base:** `http://localhost:8080`
- **Formato:** OpenAPI 3.1.0

---

## Índice

1. [Tareas](#tareas)
2. [Tags](#tags)
3. [Historial](#historial)
4. [Exportador de tareas](#exportador-de-tareas)
5. [Actuator](#actuator)
6. [Modelos de datos](#modelos-de-datos)

---

## Tareas

### `GET /api/tasks` — Obtener todas las tareas

Devuelve todas las tareas.

**Respuestas**

| Código | Descripción | Esquema |
|--------|-------------|---------|
| 200 | OK | `Array<TaskResponseDTO>` |

---

### `POST /api/tasks` — Crear una tarea

Crea una nueva tarea.

**Body** (`application/json`, requerido): `TaskRequestDTO`

**Respuestas**

| Código | Descripción | Esquema |
|--------|-------------|---------|
| 200 | OK | `TaskResponseDTO` |

---

### `GET /api/tasks/{id}` — Obtener una tarea por ID

Devuelve una tarea según su identificador.

**Parámetros de ruta**

| Nombre | Tipo | Requerido | Descripción |
|--------|------|-----------|-------------|
| `id` | integer (int64) | Sí | ID de la tarea |

**Respuestas**

| Código | Descripción | Esquema |
|--------|-------------|---------|
| 200 | OK | `TaskResponseDTO` |

---

### `PUT /api/tasks/{id}` — Actualizar una tarea

Actualiza una tarea existente por su identificador.

**Parámetros de ruta**

| Nombre | Tipo | Requerido | Descripción |
|--------|------|-----------|-------------|
| `id` | integer (int64) | Sí | ID de la tarea |

**Cabeceras**

| Nombre | Tipo | Requerido | Descripción |
|--------|------|-----------|-------------|
| `If-Match` | string | No | ETag para control de concurrencia optimista |

**Body** (`application/json`, requerido): `TaskRequestDTO`

**Respuestas**

| Código | Descripción | Esquema |
|--------|-------------|---------|
| 200 | OK | `TaskResponseDTO` |

---

### `DELETE /api/tasks/{id}` — Eliminar una tarea

Elimina una tarea por su identificador.

**Parámetros de ruta**

| Nombre | Tipo | Requerido | Descripción |
|--------|------|-----------|-------------|
| `id` | integer (int64) | Sí | ID de la tarea |

**Cabeceras**

| Nombre | Tipo | Requerido | Descripción |
|--------|------|-----------|-------------|
| `If-Match` | string | No | ETag para control de concurrencia optimista |

**Respuestas**

| Código | Descripción |
|--------|-------------|
| 200 | OK |

---

## Tags

### `GET /api/tags` — Obtener todos los tags

Devuelve todos los tags.

**Respuestas**

| Código | Descripción | Esquema |
|--------|-------------|---------|
| 200 | OK | `Array<TagResponseDTO>` |

---

### `POST /api/tags` — Crear un tag

Crea un nuevo tag.

**Body** (`application/json`, requerido): `TagRequestDTO`

**Respuestas**

| Código | Descripción | Esquema |
|--------|-------------|---------|
| 200 | OK | `Tag` |

---

### `POST /api/tags/get-or-create` — Obtener o crear tag

Busca un tag por nombre o lo crea si no existe.

**Body** (`application/json`, requerido): `TagRequestDTO`

**Respuestas**

| Código | Descripción | Esquema |
|--------|-------------|---------|
| 200 | OK | `TagResponseDTO` |

---

### `GET /api/tags/{tagName}` — Buscar tag por nombre

Devuelve un tag según su nombre.

**Parámetros de ruta**

| Nombre | Tipo | Requerido | Descripción |
|--------|------|-----------|-------------|
| `tagName` | string | Sí | Nombre del tag |

**Respuestas**

| Código | Descripción | Esquema |
|--------|-------------|---------|
| 200 | OK | `TagResponseDTO` |

---

### `DELETE /api/tags/{id}` — Eliminar tag

Elimina un tag por su identificador.

**Parámetros de ruta**

| Nombre | Tipo | Requerido | Descripción |
|--------|------|-----------|-------------|
| `id` | integer (int64) | Sí | ID del tag |

**Respuestas**

| Código | Descripción |
|--------|-------------|
| 200 | OK |

---

## Historial

### `GET /api/history` — Obtener todo el historial

Devuelve todo el historial del taskboard.

**Respuestas**

| Código | Descripción | Esquema |
|--------|-------------|---------|
| 200 | OK | `Array<HistoryResponseDTO>` |

---

### `POST /api/history` — Crear una entrada de historial

Crea una nueva entrada en el historial del taskboard.

**Body** (`application/json`, requerido): `HistoryRequestDto`

**Respuestas**

| Código | Descripción | Esquema |
|--------|-------------|---------|
| 200 | OK | `HistoryResponseDTO` |

---

### `DELETE /api/history` — Eliminar todo el historial

Elimina todas las entradas del historial del taskboard.

**Respuestas**

| Código | Descripción |
|--------|-------------|
| 200 | OK |

---

### `DELETE /api/history/{id}` — Eliminar una entrada de historial

Elimina una entrada específica del historial por su identificador.

**Parámetros de ruta**

| Nombre | Tipo | Requerido | Descripción |
|--------|------|-----------|-------------|
| `id` | integer (int64) | Sí | ID de la entrada de historial |

**Respuestas**

| Código | Descripción |
|--------|-------------|
| 200 | OK |

---

### `DELETE /api/history/task/{taskId}` — Eliminar historial por tarea

Elimina todas las entradas del historial asociadas a una tarea específica.

**Parámetros de ruta**

| Nombre | Tipo | Requerido | Descripción |
|--------|------|-----------|-------------|
| `taskId` | integer (int64) | Sí | ID de la tarea |

**Respuestas**

| Código | Descripción |
|--------|-------------|
| 200 | OK |

---

## Exportador de tareas

### `GET /api/tasks/export/{id}` — Exportar tarea por ID

Exporta un fichero con la tarea indicada por su ID.

**Parámetros de ruta**

| Nombre | Tipo | Requerido | Descripción |
|--------|------|-----------|-------------|
| `id` | integer (int64) | Sí | ID de la tarea |

**Respuestas**

| Código | Descripción | Esquema |
|--------|-------------|---------|
| 200 | OK | string (binary) |

---

### `GET /api/tasks/export/status` — Exportar tareas por estado

Exporta un fichero con las tareas que tienen el estado indicado.

**Parámetros de consulta**

| Nombre | Tipo | Requerido | Descripción |
|--------|------|-----------|-------------|
| `status` | string | Sí | Estado de las tareas a exportar |

**Respuestas**

| Código | Descripción | Esquema |
|--------|-------------|---------|
| 200 | OK | string (binary) |

---

### `GET /api/tasks/export/all` — Exportar todas las tareas

Exporta un fichero con todas las tareas.

**Respuestas**

| Código | Descripción | Esquema |
|--------|-------------|---------|
| 200 | OK | string (binary) |

---

## Actuator

### `GET /actuator` — Endpoint raíz de Actuator

Devuelve los enlaces (links) de los endpoints de Actuator disponibles.

**Respuestas**

| Código | Descripción | Esquema |
|--------|-------------|---------|
| 200 | OK | Objeto con `Link` |

Content types soportados:
- `application/vnd.spring-boot.actuator.v3+json`
- `application/vnd.spring-boot.actuator.v2+json`
- `application/json`

---

### `GET /actuator/health` — Estado de salud

Devuelve el estado de salud de la aplicación.

**Respuestas**

| Código | Descripción | Esquema |
|--------|-------------|---------|
| 200 | OK | object |

---

## Modelos de datos

### `TaskRequestDTO`

Datos para crear o actualizar una tarea.

| Campo | Tipo | Requerido | Restricciones | Descripción | Ejemplo |
|-------|------|-----------|---------------|-------------|---------|
| `title` | string | Sí | minLength: 1, maxLength: 20 | Título de la tarea | "Comprar leche" |
| `description` | string | No | — | Descripción de la tarea | "Ir al supermercado" |
| `status` | string (enum) | Sí | `To Do`, `In Progress`, `Done` | Estado de la tarea | "To Do" |
| `tag` | Array\<`Tag`\> | No | — | Etiquetas asociadas a la tarea | — |
| `dueDate` | string (date) | No | — | Fecha de vencimiento | "2026-10-01" |

---

### `TaskResponseDTO`

Representación de una tarea.

| Campo | Tipo | Descripción | Ejemplo |
|-------|------|-------------|---------|
| `id` | integer (int64) | ID de la tarea | 1 |
| `title` | string | Título de la tarea | "Comprar leche" |
| `description` | string | Descripción de la tarea | "Ir al supermercado" |
| `status` | string (enum) | Estado: `To Do`, `In Progress`, `Done` | "TODO" |
| `version` | integer (int32) | Versión de la tarea (usada para ETag) | 3 |
| `dueDate` | string | Fecha de vencimiento | "2026-10-01" |
| `tag` | Array\<`Tag`\> | Etiquetas asociadas | — |

---

### `Tag`

Etiqueta asociada a una tarea.

| Campo | Tipo | Descripción | Ejemplo |
|-------|------|-------------|---------|
| `id` | integer (int64) | ID del tag | 1 |
| `name` | string | Nombre del tag | "urgente" |

---

### `TagRequestDTO`

Datos para crear un tag.

| Campo | Tipo | Requerido | Restricciones | Descripción | Ejemplo |
|-------|------|-----------|---------------|-------------|---------|
| `name` | string | Sí | minLength: 1 | Nombre del tag | "urgente" |

---

### `TagResponseDTO`

Representación de un tag.

| Campo | Tipo | Descripción | Ejemplo |
|-------|------|-------------|---------|
| `id` | integer (int64) | ID del tag | 1 |
| `name` | string | Nombre del tag | "urgente" |

---

### `HistoryRequestDto`

Datos para crear una entrada de historial.

| Campo | Tipo | Requerido | Restricciones | Descripción | Ejemplo |
|-------|------|-----------|---------------|-------------|---------|
| `taskId` | integer (int64) | Sí | — | ID de la tarea asociada | 1 |
| `action` | string | Sí | minLength: 1 | Acción realizada | "Created Task" |
| `actionDate` | string | No | — | Fecha de la acción (opcional) | "2026-09-19T10:15:30Z" |
| `values` | object | No | additionalProperties: {} | Snapshot de los valores de la tarea | — |

---

### `HistoryResponseDTO`

Representación de una entrada de historial.

| Campo | Tipo | Descripción | Ejemplo |
|-------|------|-------------|---------|
| `id` | integer (int64) | ID del historial | 10 |
| `taskId` | integer (int64) | ID de la tarea asociada | 1 |
| `action` | string | Acción realizada | "Updated" |
| `actionDate` | string (date-time) | Fecha de la acción | "2026-09-19T10:15:30.000Z" |
| `values` | object | Snapshot de los valores de la tarea | — |

---

### `Link`

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `href` | string | URL del enlace |
| `templated` | boolean | Indica si el enlace es una plantilla |

---

## Ejemplos de uso

### Crear una tarea

```bash
curl -X POST http://localhost:8080/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Comprar leche",
    "description": "Ir al supermercado",
    "status": "To Do",
    "dueDate": "2026-10-01"
  }'
```

### Actualizar una tarea con control de concurrencia (ETag)

```bash
curl -X PUT http://localhost:8080/api/tasks/1 \
  -H "Content-Type: application/json" \
  -H "If-Match: \"3\"" \
  -d '{
    "title": "Comprar leche",
    "status": "In Progress"
  }'
```

### Obtener o crear un tag

```bash
curl -X POST http://localhost:8080/api/tags/get-or-create \
  -H "Content-Type: application/json" \
  -d '{ "name": "urgente" }'
```

### Exportar todas las tareas

```bash
curl -OJ http://localhost:8080/api/tasks/export/all
```

---

## Notas

- El campo `version` en `TaskResponseDTO` se usa para control de concurrencia optimista mediante la cabecera `If-Match` (ETag) en las operaciones `PUT` y `DELETE` de tareas.
- El endpoint `/api/tags/get-or-create` es idempotente: busca por nombre y, si no existe, lo crea.
- Los endpoints de exportación devuelven un fichero binario (`string` con formato `binary`).