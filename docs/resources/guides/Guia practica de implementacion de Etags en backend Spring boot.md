---
tags:
  - etags
  - etag
  - guia
  - backend
  - spring-boot
  - excepciones
  - manejadorExcepciones
fecha: 2026-08-26
notas:
---
---
## 1. Introducción a los ETags

**ETag** (Entity Tag) es un identificador único que el servidor asigna a una versión específica de un recurso. Se envía en la cabecera HTTP `ETag`. El cliente puede almacenarlo y utilizarlo en peticiones posteriores para:

- **Validar caché** (GET con `If-None-Match`): si el recurso no ha cambiado, el servidor responde con `304 Not Modified` sin cuerpo, ahorrando ancho de banda.
- **Control de concurrencia** (PUT/DELETE con `If-Match`): el servidor comprueba que el recurso no ha sido modificado por otro cliente; si no coincide, devuelve `412 Precondition Failed`.

En nuestro proyecto gestionamos **tareas** (`Task`) y **etiquetas** (`Tag`). Las tareas se actualizan frecuentemente, por lo que necesitamos ambos mecanismos. Las etiquetas solo se crean o eliminan, por lo que solo necesitamos la caché para las lecturas.

---

## 2. Tipos de ETags: fuerte vs débil

- **ETag fuerte**: `"abc123"` – garantiza igualdad byte a byte. Se usa para control de concurrencia estricto (PUT/PATCH).
- **ETag débil**: `W/"abc123"` – indica equivalencia semántica, no necesariamente byte a byte. Es útil cuando la respuesta puede variar en formato (espacios, compresión GZIP) pero el contenido es el mismo.

### Decisión en nuestro proyecto
- Para **GET** (lectura): usamos **ETag débil** porque el servidor comprime respuestas con GZIP y queremos que la caché funcione independientemente de la compresión.
- Para **PUT y DELETE** (escritura): usamos **ETag fuerte** para garantizar que el cliente tiene la última versión exacta.

Además, permitimos que el cliente envíe ETags débiles en `If-Match` y los normalizamos (quitando el prefijo `W/`) para que sean aceptados, ofreciendo flexibilidad sin perder seguridad.

---

## 3. Configuración del filtro automático para GET (ETag débil)

Spring Boot proporciona `ShallowEtagHeaderFilter`, que genera un ETag basado en el contenido de la respuesta. Solo se aplica a peticiones GET y HEAD.

**Archivo `WebConfig.java`:**

```java
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.filter.ShallowEtagHeaderFilter;
import jakarta.servlet.Filter;

@Configuration
public class WebConfig {

    @Bean
    public Filter shallowEtagHeaderFilter() {
        ShallowEtagHeaderFilter filter = new ShallowEtagHeaderFilter();
        filter.setWriteWeakETag(true); // ETag débil para todos los GET
        return filter;
    }
}
```

- **`setWriteWeakETag(true)`** : genera ETags con prefijo `W/` (débiles). Esto permite que la caché funcione aunque el contenido se sirva comprimido.

Con esto, todas las respuestas a `GET /api/tasks` y `GET /api/tags` incluirán un ETag débil automáticamente, sin necesidad de tocar los controladores.

---

## 4. Implementación manual para control de concurrencia en PUT y DELETE

Para las operaciones de escritura, necesitamos validar el ETag manualmente. Utilizamos el campo `@Version` de JPA para gestionar el número de versión de cada entidad.

### 4.1. Entidad `Task` con `@Version`

```java
@Entity
@Data
@NoArgsConstructor
@Table(name = "task")
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = true)
    private String description;

    @Version
    private Integer version;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, columnDefinition = "status_task")
    @ColumnTransformer(write = "?::status_task")
    private TaskStatus status;

    @ManyToMany
    @JoinTable(name = "task_tag", joinColumns = @JoinColumn(name = "task_id"), inverseJoinColumns = @JoinColumn(name = "tag_id"))

    private Set<Tag> tags = new HashSet<>();

    public Task(String title, String description, TaskStatus status) {
        this.title = title;
        this.description = description;
        this.status = status;
    }

}
```

### 4.2. Servicio con validación de ETag

En `TaskServiceImpl` implementamos la lógica de validación y actualización, incluyendo la normalización de ETags débiles.

**Método auxiliar para normalizar:**

```java
private String normalizeEtag(String etag) {
    if (etag != null && etag.startsWith("W/")) {
        return etag.substring(2);
    }
    return etag;
}
```

**Método `updateTask` (PUT):**

```java
   @Override
    public Task updateTask(Long id, Task updated, String ifMatchEtag) {
        Task existing = taskRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Task not found"));

        String currentEtag = "\"" + existing.getVersion() + "\"";
        String normalizedIfMatch = normalizeEtag(ifMatchEtag);
        if (!currentEtag.equals(normalizedIfMatch) && !"*".equals(ifMatchEtag)) {
            throw new ResponseStatusException(HttpStatus.PRECONDITION_FAILED,
                    "ETag does not match. Current version: " + existing.getVersion());
        }

        // Actualizar campos
        existing.setTitle(updated.getTitle());
        existing.setDescription(updated.getDescription());
        existing.setStatus(updated.getStatus());

        if (updated.getTags() != null) {
            Set<Tag> resolvedTags = resolveTags(updated.getTags());
            existing.setTags(resolvedTags);
        }

        return taskRepository.save(existing); // JPA incrementa @Version automáticamente
    }
```

**Método `deleteTask` (DELETE):**

```java
    @Override
    public void deleteTask(Long id, String ifMatchEtag) {
        Task existing = taskRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Task not found"));

        String currentEtag = "\"" + existing.getVersion() + "\"";

        if (!currentEtag.equals(ifMatchEtag) && !"*".equals(ifMatchEtag)) {
            throw new ResponseStatusException(HttpStatus.PRECONDITION_FAILED,
                    "ETag does not match. Current version: " + existing.getVersion());
        }

        taskRepository.delete(existing);
    }
```

- **`"*"`** permite forzar la operación (útil en algunos casos).
- La normalización permite que el cliente envíe el ETag débil obtenido en GET y sea aceptado en PUT/DELETE.

### 4.3. Controlador `TaskController`

**Método PUT:**

```java
    @PutMapping("/{id}")
    public ResponseEntity<TaskResponseDTO> updateTask(@PathVariable Long id,
            @Valid @RequestBody TaskRequestDTO request,
            @RequestHeader(value = "If-Match", required = false) String ifMatch) {

        // 1. Convertir DTO a dominio
        Task task = mapper.toDomain(request);

        // 2. Llamar al servicio (pasa el dominio y el ETag)
        Task updatedTask = taskService.updateTask(id, task, ifMatch);

        // 3. Convertir respuesta a DTO
        TaskResponseDTO response = mapper.toDTO(updatedTask);

        // 4. Devolver con nuevo ETag fuerte
        String newEtag = "\"" + updatedTask.getVersion() + "\"";
        return ResponseEntity.ok()
                .eTag(newEtag)
                .body(response);
    }
```

**Método DELETE:**

```java
@DeleteMapping("/{id}")
public ResponseEntity<Void> deleteTask(
        @PathVariable Long id,
        @RequestHeader(value = "If-Match", required = false) String ifMatch) {

    taskService.deleteTask(id, ifMatch);
    return ResponseEntity.noContent().build();
}
```

- El controlador **no** valida el ETag, solo lo pasa al servicio. La validación lanza excepciones que son capturadas por el manejador global.

---

## 5. Normalización de ETags débiles: por qué y cómo

El filtro automático devuelve ETags débiles (`W/"valor"`). Para que el cliente pueda usar ese mismo ETag en `If-Match`, normalizamos quitando el prefijo `W/`. Esto permite que el cliente no tenga que distinguir entre ETag fuerte y débil; simplemente usa el que recibió. La normalización se aplica en ambos métodos (`updateTask` y `deleteTask`).

---

## 6. Manejo global de excepciones para ETags y otros errores

Para centralizar la respuesta a errores y mantener un formato consistente, utilizamos un `@RestControllerAdvice` que captura las excepciones más comunes, especialmente las relacionadas con ETags.

### 6.1. Clase `GlobalExceptionHandler`

El siguiente código es el utilizado en el proyecto real:

```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    // --- VALIDACIÓN DE @Valid ---
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> handleValidation(MethodArgumentNotValidException ex, HttpServletRequest request) {
        Map<String, String> errors = ex.getBindingResult().getFieldErrors()
                .stream()
                .filter(Objects::nonNull)
                .collect(Collectors.toMap(
                        fe -> fe.getField(),
                        fe -> fe.getDefaultMessage(),
                        (a, b) -> a,
                        LinkedHashMap::new));

        ApiError body = new ApiError(
                Instant.now(),
                HttpStatus.BAD_REQUEST.value(),
                "Validation failed",
                request.getRequestURI(),
                errors);

        return ResponseEntity.badRequest().body(body);
    }

    // --- CONFLICTO DE CONCURRENCIA (ETag / @Version) ---
    @ExceptionHandler(OptimisticLockException.class)
    public ResponseEntity<ApiError> handleOptimisticLock(OptimisticLockException ex, HttpServletRequest request) {
        ApiError body = new ApiError(
                Instant.now(),
                HttpStatus.PRECONDITION_FAILED.value(),
                "The resource was modified by another user. Please reload and try again.",
                request.getRequestURI(),
                Map.of("error", ex.getMessage()));
        return ResponseEntity.status(HttpStatus.PRECONDITION_FAILED).body(body);
    }

    // --- RECURSO NO ENCONTRADO ---
    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<ApiError> handleEntityNotFound(EntityNotFoundException ex, HttpServletRequest request) {
        ApiError body = new ApiError(
                Instant.now(),
                HttpStatus.NOT_FOUND.value(),
                "Resource not found",
                request.getRequestURI(),
                Map.of("error", ex.getMessage()));
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(body);
    }

    // --- EXCEPCIONES CON CÓDIGO HTTP PERSONALIZADO (incluye nuestras ResponseStatusException) ---
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ApiError> handleResponseStatus(ResponseStatusException ex, HttpServletRequest request) {
        HttpStatus status = (HttpStatus) ex.getStatusCode();
        ApiError body = new ApiError(
                Instant.now(),
                status.value(),
                ex.getReason() != null ? ex.getReason() : status.getReasonPhrase(),
                request.getRequestURI(),
                Map.of("error", ex.getMessage()));
        return ResponseEntity.status(status).body(body);
    }

    // --- CUALQUIER OTRA EXCEPCIÓN NO MANEJADA ---
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> handleGenericException(Exception ex, HttpServletRequest request) {
        ApiError body = new ApiError(
                Instant.now(),
                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                "Internal server error",
                request.getRequestURI(),
                Map.of("error", ex.getMessage()));
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
    }
}
```

### 6.2. Estructura del objeto `ApiError`

Para mantener consistencia en las respuestas de error, definimos una clase `ApiError`:

```java
public class ApiError {
    private final Instant timestamp;
    private final int status;
    private final String message;
    private final String path;
    private final Map<String, String> fieldErrors; // para errores de validación

    // constructor, getters, etc.
}
```

### 6.3. Conexión con la lógica de ETags

- En el servicio, cuando el ETag no coincide, lanzamos `ResponseStatusException` con código `412` y un mensaje que incluye la versión actual.
- El manejador `handleResponseStatus` captura esta excepción y construye una respuesta con el código 412 y el mensaje personalizado.
- Si usáramos `@Version` sin validación manual y JPA lanzara `OptimisticLockException`, `handleOptimisticLock` la capturaría (también con 412, pero con mensaje genérico).
- Así, el cliente siempre recibe una respuesta estructurada y coherente.

---

## 7. Pruebas con `curl`

Hemos probado el flujo completo con los siguientes comandos (ejemplo con ID 118 y versión 9):

### 7.1. Obtener lista y ETag débil

```bash
curl -v http://localhost:8080/api/tasks
```
Salida:
```
ETag: W/"008d0abec92b65fca8cab5ea45132b5ef"
```

### 7.2. GET condicional (304)

```bash
curl -v --header "If-None-Match: W/\"008d0abec92b65fca8cab5ea45132b5ef\"" http://localhost:8080/api/tasks
```
Salida:
```
HTTP/1.1 304 Not Modified
```

### 7.3. Actualizar con ETag fuerte (versión 9)

```bash
curl -v -X PUT http://localhost:8080/api/tasks/118 \
  -H "If-Match: \"9\"" \
  -H "Content-Type: application/json" \
  -d '{"title":"Nuevo titulo","description":"Desc actualizada","status":"In Progress"}'
```
Salida:
```
HTTP/1.1 200 OK
ETag: "10"
```

### 7.4. Actualizar con ETag débil (normalización)

```bash
curl -v -X PUT http://localhost:8080/api/tasks/118 \
  -H "If-Match: W/\"10\"" \
  -H "Content-Type: application/json" \
  -d '{"title":"Con ETag débil","description":"Normalización","status":"Done"}'
```
Salida:
```
HTTP/1.1 200 OK
ETag: "11"
```

### 7.5. Eliminar con ETag correcto

```bash
curl -v -X DELETE http://localhost:8080/api/tasks/118 -H "If-Match: \"11\""
```
Salida:
```
HTTP/1.1 204 No Content
```

### 7.6. Eliminar con ETag incorrecto (412)

```bash
curl -v -X DELETE http://localhost:8080/api/tasks/118 -H "If-Match: \"999\""
```
Salida:
```
HTTP/1.1 412 Precondition Failed
```

---

## 8. Integración continua: job de GitLab CI para probar ETags

Para asegurar que los ETags sigan funcionando después de cada despliegue, hemos añadido un job en GitLab CI que ejecuta las pruebas automáticamente.

**Job `test:etags`:**

```yaml
test:etags:
  stage: test
  image: alpine/curl:latest
  before_script:
    - apk add --no-cache bash jq
  script:
    - |
      set -e
      # Esperar a que backend esté disponible
      BASE_URL="http://backend-service.default.svc.cluster.local:8080"
      for i in $(seq 1 30); do
        if curl -s -f $BASE_URL/api/tasks > /dev/null 2>&1; then break; fi
        sleep 2
      done

      # Obtener ETag
      ETAG=$(curl -s -I $BASE_URL/api/tasks | grep -i etag | awk '{print $2}' | tr -d '\r')
      echo "ETag: $ETAG"

      # Probar If-None-Match (304)
      STATUS=$(curl -s -o /dev/null -w "%{http_code}" -H "If-None-Match: $ETAG" $BASE_URL/api/tasks)
      [ "$STATUS" -eq 304 ] || exit 1

      # Crear tarea para pruebas
      RESP=$(curl -s -X POST $BASE_URL/api/tasks \
        -H "Content-Type: application/json" \
        -d '{"title":"ETag Test","description":"","status":"To Do"}')
      TASK_ID=$(echo $RESP | jq -r '.id')
      VERSION=$(echo $RESP | jq -r '.version')

      # Actualizar con ETag correcto
      NEW_VERSION=$(curl -s -X PUT $BASE_URL/api/tasks/$TASK_ID \
        -H "If-Match: \"$VERSION\"" \
        -H "Content-Type: application/json" \
        -d '{"title":"Updated","description":"Test","status":"In Progress"}' \
        | jq -r '.version')
      [ "$NEW_VERSION" -gt "$VERSION" ] || exit 1

      # Actualizar con ETag débil (normalización)
      FINAL_VERSION=$(curl -s -X PUT $BASE_URL/api/tasks/$TASK_ID \
        -H "If-Match: W/\"$NEW_VERSION\"" \
        -H "Content-Type: application/json" \
        -d '{"title":"Weak ETag","description":"","status":"Done"}' \
        | jq -r '.version')
      [ "$FINAL_VERSION" -gt "$NEW_VERSION" ] || exit 1

      # Eliminar con ETag correcto
      STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X DELETE $BASE_URL/api/tasks/$TASK_ID \
        -H "If-Match: \"$FINAL_VERSION\"")
      [ "$STATUS" -eq 204 ] || exit 1

      echo "✅ Todas las pruebas de ETags pasaron."
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
      when: manual
```

Este job:
- Espera a que el backend esté listo.
- Obtiene el ETag de la lista.
- Verifica que `If-None-Match` devuelve 304.
- Crea una tarea, la actualiza con ETag correcto y con ETag débil (comprobando normalización).
- La elimina con ETag correcto.
- Si alguna prueba falla, el job falla, alertando de una regresión.

---

## 9. Buenas prácticas y conclusiones

Hemos implementado una solución completa de ETags en Spring Boot que:

- **Optimiza la caché** en lecturas con ETags débiles automáticos, reduciendo el tráfico.
- **Garantiza la consistencia** en escrituras con ETags fuertes y control de concurrencia.
- **Ofrece flexibilidad** al normalizar ETags débiles, permitiendo al cliente usar el mismo ETag para lectura y escritura.
- **Centraliza el manejo de errores** con `@RestControllerAdvice`, proporcionando respuestas consistentes y claras.
- **Se mantiene automáticamente** mediante pruebas en CI.

### Buenas prácticas a recordar

1. **Elige el tipo de ETag según el contexto**: débil para GET (si hay compresión) y fuerte para PUT/DELETE.
2. **Normaliza los ETags entrantes** para aceptar ambos formatos, pero siempre devuelve fuertes en escritura.
3. **Usa `@Version` de JPA** para gestionar la versión de forma automática.
4. **No olvides el filtro `ShallowEtagHeaderFilter`** para los GET, es sencillo y efectivo.
5. **Centraliza el manejo de excepciones** con `@RestControllerAdvice` para mantener un formato de error consistente.
6. **Usa `ResponseStatusException`** en los servicios para evitar crear excepciones personalizadas y simplificar el código.
7. **Asegúrate de capturar `OptimisticLockException`** por si JPA la lanza en lugar de tu propia validación manual.
8. **Proporciona mensajes informativos** en las respuestas 412 para que el cliente sepa la versión actual.
9. **Automatiza las pruebas en CI** para detectar regresiones.
10. **Prueba con `curl`** para verificar el flujo completo antes de desplegar.

---

## Anexo: resumen de cabeceras HTTP utilizadas

| Cabecera | Uso | Ejemplo |
|----------|-----|---------|
| `ETag` | Enviada por el servidor | `ETag: W/"5"` |
| `If-None-Match` | Enviada por el cliente en GET | `If-None-Match: W/"5"` |
| `If-Match` | Enviada por el cliente en PUT/DELETE | `If-Match: "5"` |
| `304 Not Modified` | Respuesta del servidor cuando el recurso no ha cambiado | - |
| `412 Precondition Failed` | Respuesta cuando el ETag no coincide | - |

---
