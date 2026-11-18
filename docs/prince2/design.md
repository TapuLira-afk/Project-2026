---
tags:
  - diseño-funcional
  - diseño-tecnico
  - clases
  - arquitectura
fecha: 2026-06-10
---
# Documento de Diseño – TaskBoard

## 1. Introducción
Este documento describe el diseño funcional, técnico y de clases de la aplicación TaskBoard, un tablero Kanban para gestión de tareas.  
Su objetivo es servir de guía para el desarrollo y proporcionar una visión completa del sistema.

---

## 2. Diseño funcional

### 2.1 Historias de usuario principales
- **HU01 – Ver tareas**: Como usuario, quiero ver todas las tareas organizadas en columnas según su estado (To Do, In Progress, Done) para conocer el progreso del trabajo. ✅ **Implementado**
- **HU02 – Crear tarea**: Como usuario, quiero abrir un formulario desde cualquier columna y crear una nueva tarea con título, descripción y fecha límite, y que esta aparezca automáticamente en la columna correcta. ✅ **Implementado**
- **HU03 – Editar tarea**: Como usuario, quiero poder modificar el título, la descripción o el estado de una tarea existente. ✅ **Implementado** (edición in‑place y modal)
- **HU04 – Eliminar tarea**: Como usuario, quiero eliminar una tarea que ya no sea necesaria. ✅ **Implementado** (con confirmación y control de concurrencia mediante ETags)
- **HU05 – Mover tarea (drag & drop)**: Como usuario, quiero arrastrar una tarea de una columna a otra para cambiar su estado de forma intuitiva. ✅ **Implementado** (con soporte de teclado)
- **HU06 – Buscar tareas**: Como usuario, quiero buscar tareas por título para encontrarlas rápidamente. ✅ **Implementado** (filtrado reactivo con señales)
- **HU07 – Control de concurrencia**: Como usuario, quiero que el sistema me avise si otra persona ha modificado la tarea que estoy editando o eliminando, para evitar pérdida de datos. ✅ **Implementado** (ETags y `If-Match`)
- **HU08 – Etiquetas (tags)**: Como usuario, quiero añadir y eliminar etiquetas de mis tareas para categorizarlas y organizarlas mejor. ✅ **Implementado**
- **HU09 – Filtrar por etiquetas**: Como usuario, quiero filtrar las tareas por una o varias etiquetas para visualizar solo las que me interesan. ✅ **Implementado**
- **HU10 – Modo oscuro**: Como usuario, quiero cambiar entre tema claro y oscuro según mi preferencia o la luz ambiental. ✅ **Implementado** (con persistencia y detección del sistema)
- **HU11 – Notificaciones (Toasts)**: Como usuario, quiero recibir feedback visual de mis acciones (crear, eliminar, limpiar tareas, exportar). ✅ **Implementado**
- **HU12 – Gráficos de tareas**: Como usuario, quiero ver un gráfico que muestre la distribución de tareas por estado y por etiqueta para analizar el progreso. ✅ **Implementado**
- **HU13 – Historial de cambios**: Como usuario, quiero consultar un registro de todas las modificaciones realizadas sobre las tareas. ✅ **Implementado**
- **HU14 – Exportación de tareas**: Como usuario, quiero exportar las tareas a un archivo CSV (todas, por estado o por ID). ✅ **Implementado**
- **HU15 – Fecha límite**: Como usuario, quiero asignar una fecha límite a las tareas y ver cuáles están vencidas. ✅ **Implementado**

### 2.2 Casos de uso principales
| Caso de uso | Actor | Flujo básico |
|-------------|-------|--------------|
| **Crear tarea** | Usuario | 1. Usuario pulsa "+ Nueva Tarea" en la columna deseada. <br>2. Se abre modal con formulario (título, descripción, fecha límite opcional). <br>3. Usuario rellena y pulsa "Guardar". <br>4. El sistema valida los datos y los envía al backend. <br>5. El backend guarda la tarea y la devuelve con su ID, versión y fecha límite. <br>6. La tarea aparece instantáneamente en la columna correcta. <br>7. Se muestra un toast de éxito. |
| **Editar tarea** | Usuario | 1. Usuario hace clic en el título/descripción para edición in‑place, o en la tarjeta para abrir el modal. <br>2. Usuario modifica los campos y guarda. <br>3. El sistema envía PUT con `If-Match`. <br>4. Si el ETag coincide, devuelve 200 OK. <br>5. Si no coincide, devuelve 412 y se muestra un error. |
| **Eliminar tarea** | Usuario | 1. Usuario pulsa el botón de eliminar (X). <br>2. Se abre un modal de confirmación. <br>3. Si confirma, se envía DELETE con `If-Match`. <br>4. Si el ETag coincide, el backend elimina y devuelve 204. <br>5. Se muestra un toast de advertencia. |
| **Añadir etiqueta** | Usuario | 1. Usuario pulsa el icono de etiqueta. <br>2. Se abre un popover con un campo de texto. <br>3. Usuario escribe el nombre y pulsa Enter o "+". <br>4. El frontend llama a `getOrCreateTag` y añade la etiqueta a la tarea. <br>5. La etiqueta aparece como badge. |
| **Eliminar etiqueta** | Usuario | 1. Usuario pulsa el botón "×" dentro del badge de la etiqueta. <br>2. Se actualiza la tarea sin esa etiqueta. <br>3. Se registra en el historial (`Delete Tag: <name>`). |
| **Filtrar por etiquetas** | Usuario | 1. Usuario pulsa el botón de filtro (embudo). <br>2. Se abre un popover con la lista de etiquetas. <br>3. Usuario selecciona varias etiquetas. <br>4. Las tareas se filtran en tiempo real (operación AND). <br>5. Un punto rojo indica filtros activos. |
| **Cambiar tema** | Usuario | 1. Usuario pulsa el toggle de tema. <br>2. El tema cambia entre claro y oscuro. <br>3. La preferencia se guarda en `localStorage`. <br>4. Se anuncia el cambio con `aria-live="polite"`. |
| **Limpiar tareas completadas** | Usuario | 1. Usuario abre el sidebar y pulsa "Limpiar tareas terminadas". <br>2. Se abre un popover de confirmación. <br>3. Se eliminan todas las tareas con estado `Done`. <br>4. Se muestra un toast con el número de tareas eliminadas. |
| **Ver gráficos** | Usuario | 1. Usuario navega a `/charts` desde el sidebar. <br>2. Se muestra gráfico de barras (por estado) y donut (por etiqueta). <br>3. Se adapta al tema automáticamente. |
| **Ver historial** | Usuario | 1. Usuario navega a `/history` desde el sidebar. <br>2. Se muestra una tabla paginada con todas las acciones. <br>3. Se puede filtrar por cualquier campo. <br>4. La búsqueda contextual del navbar opera en modo `history`. |
| **Exportar tareas** | Usuario | 1. Usuario pulsa "Exportar tareas" en el sidebar (todas) o el icono de descarga en el encabezado de columna (por estado). <br>2. Se descarga `tareas.csv` o `tareas_<status>.csv`. |
| **Fecha límite** | Usuario | 1. Usuario selecciona una fecha en el modal (no anterior a hoy). <br>2. La tarjeta muestra un badge con la fecha. <br>3. Las tareas vencidas se marcan en rojo. |

### 2.3 Flujo de pantallas
- **Pantalla principal (Board)**: Barra de navegación con logo (total de tareas), búsqueda contextual, filtro por etiquetas, toggle de tema y menú lateral. Tres columnas (To Do, In Progress, Done) con tareas, drag & drop, edición in‑place, etiquetas con eliminación, fecha límite, botón de eliminación, contadores y exportación.
- **Pantalla de gráficos (/charts)**: Gráficos de barras y donut, adaptados al tema.
- **Pantalla de historial (/history)**: Tabla con filtros avanzados por columna y búsqueda contextual.
- **Modal de creación/edición**: Campos para título, descripción, fecha límite, validaciones y botones.
- **Offcanvas / Sidebar**: Limpiar tareas, exportar, ver gráficos, ver historial.
- **Modal de confirmación**: Diálogo genérico para acciones peligrosas.
- **Toasts**: Notificaciones emergentes con `aria-live`.
- **Popovers**: Ayudas contextuales para etiquetas, filtros, fecha límite y exportación.

---

## 3. Diseño técnico

### 3.1 Arquitectura general (diagrama de contexto)

```mermaid
graph TD
    A[Navegador - Angular] -->|HTTP/REST JSON| B[Spring Boot Backend]
    B -->|JDBC| C[(PostgreSQL)]
    D[GitLab CI] -->|Compila, prueba, despliega| B
    D -->|Compila, despliega| A
    E[GitOps - Flux] -->|Sincroniza| F[(Clúster k3s)]
    F -->|Ejecuta| A
    F -->|Ejecuta| B
    F -->|Ejecuta| C
    style A fill:#dd0031,color:#fff
    style B fill:#6db33f,color:#fff
    style C fill:#336791,color:#fff
    style D fill:#2088ff,color:#fff
    style E fill:#9b59b6,color:#fff
    style F fill:#2ecc71,color:#fff
```

- **Frontend**: Angular 22 con Bootstrap 5, SASS personalizado, Chart.js, `ng-keyboard-sort`. Modo oscuro, accesibilidad WCAG AA, toasts, gráficos e historial.
- **Backend**: API REST Spring Boot 4.1.0 con arquitectura hexagonal. Endpoints bajo `/api/tasks`, `/api/tags`, `/api/history`, `/api/tasks/export`. Control de concurrencia con ETags y `@Version`.
- **Base de datos**: PostgreSQL 16 con tablas `task`, `tag`, `task_tag` y `history`.
- **CI/CD**: GitLab CI modular (`ci/*.yml`) con stages setup, build, test, integration, docker, deploy, performance y cleanup. Caché S3 con MinIO.
- **GitOps**: Flux sincroniza el clúster k3s con el repositorio GitLab, con Image Automation.
- **Orquestación**: Clúster k3s en VM local.
- **Ingress**: Traefik con middleware `strip-api-prefix`.

### 3.2 Stack tecnológico y justificación
| Tecnología | Justificación |
|------------|---------------|
| **Angular 22** | Framework robusto para SPAs, con señales reactivas, CDK para drag & drop y accesibilidad. |
| **Bootstrap 5** | Sistema responsive con componentes y modo oscuro nativo. |
| **Bootstrap Icons** | Iconografía profesional integrada. |
| **SASS** | Personalización avanzada con escalas de color dinámicas. |
| **ng-keyboard-sort** | Soporte de teclado para listas drag‑and‑drop. |
| **Chart.js + ng2-charts** | Gráficos ligeros y configurables. |
| **Spring Boot 4.1.0** | API REST con JPA, validación, control de concurrencia y manejo global de excepciones. |
| **PostgreSQL 16** | Base de datos con soporte para ENUMs, JSONB y relaciones many‑to‑many. |
| **Testcontainers** | Pruebas de integración con PostgreSQL real. |
| **Docker + Kubernetes** | Contenerización y orquestación estándar. |
| **k3s** | Kubernetes ligero para desarrollo y producción a pequeña escala. |
| **Flux** | GitOps con sincronización e Image Automation. |
| **Traefik** | Ingress con middleware `strip-api-prefix`. |
| **GitLab CI** | CI/CD con pipeline modular, Kaniko y caché S3. |
| **SonarQube** | Análisis estático. |
| **k6** | Pruebas de rendimiento. |
| **MinIO** | Caché S3 para el runner. |
| **Playwright** | Pruebas E2E con selectores semánticos. |
| **Pact** | Contract testing. |
| **PRINCE2** | Metodología de gestión. |

### 3.3 Control de concurrencia con ETags
El backend implementa control de concurrencia optimista mediante **ETags** y `@Version`:

- Cada entidad `Task` tiene un campo `version` (Integer) anotado con `@Version`. Hibernate lo incrementa automáticamente.
- `ShallowEtagHeaderFilter` en `WebConfig` añade el header `ETag` a las respuestas GET (débiles, con `setWriteWeakETag(true)`).
- Los endpoints PUT y DELETE esperan la cabecera `If-Match`. Se normalizan ETags débiles (quitando el prefijo `W/`).
- Si no coincide → 412 Precondition Failed.
- `GlobalExceptionHandler` captura `OptimisticLockException` y `ResponseStatusException`.
- Se permite `*` en `If-Match` para forzar eliminación (administradores).

### 3.4 Seguridad y accesibilidad

**Seguridad:**
- **CSP condicional en Nginx**: dev con `unsafe-eval`/`unsafe-inline`; prod con `strict-dynamic` y nonce.
- **Cabeceras de seguridad**: HSTS, X-Frame-Options, X-Content-Type-Options, COOP, Referrer-Policy.
- **Credenciales**: externalizadas (`${POSTGRES_PASSWORD}`, `${PACT_BROKER_TOKEN}`).
- **CORS**: configurado para desarrollo, ajustable en producción.
- **Escaneo de dependencias**: `resolutions` en `package.json`.
- **Caché de recursos estáticos**: `public, immutable` + `expires 1y`, Gzip nivel 6.
- **Saneamiento**: `textContent` en lugar de `innerHTML`.
- **`robots.txt` y `llms.txt`**: servidos como archivos estáticos.
- **Sealed Secrets**: `postgres-sealed-secret.yaml`, `minio-sealed-secret.yaml`.
- **Documentación API en prod**: deshabilitar o proteger `/api-docs` y `/swagger-ui.html`.

**Accesibilidad (WCAG 2.1 AA):**
- Estructura semántica (`<h1>`, `<h2>`, `<h3>`, `<ul>`, `<li>`, roles ARIA).
- ARIA dinámico (`aria-expanded`, `aria-pressed`, `aria-live`, `aria-atomic`, `aria-describedby`, `aria-invalid`).
- Gestión de foco con `cdkTrapFocus` y `cdkTrapFocusAutoCapture`.
- Anuncios `aria-live="polite"` para tema, toasts y movimientos por teclado.
- Soporte de teclado (`KeyboardDragDirective`, `EditableDirective`, `ng-keyboard-sort`).
- Contraste con `color-contrast()`.

### 3.5 Rendimiento y optimización
- **PurgeCSS**: eliminación de CSS no utilizado en build.
- **Importación selectiva de Bootstrap**: solo componentes usados.
- **Lazy loading de rutas**: `/charts` con `loadComponent`.
- **Caché de recursos estáticos**: `expires 1y` + `immutable`.
- **Compresión Gzip**: nivel 6.
- **Análisis de bundles**: `source-map-explorer`, `webpack-bundle-analyzer`.

### 3.6 CI/CD optimizado
- **Pipeline modular** (`ci/*.yml`) con `include` desde `.gitlab-ci.yml`.
- **Workflow rules**: MR, `main`, schedules y disparos manuales.
- **Resource group** (`pipeline-serial`): serializa pipelines.
- **Etapas**: setup, build, test, integration, docker, deploy, performance, cleanup.
- **Kaniko** para construir imágenes sin Docker daemon.
- **Docker-in-Docker** para Testcontainers.
- **MinIO S3** como caché del runner.
- **Housekeeping**: limpieza programada de pods, ReplicaSets y caché > 7 días.
- **clean_all_database**: `TRUNCATE task_tag, tag, task RESTART IDENTITY CASCADE`.
- **Exclusión de `ContractVerificationTest`** en `backend:test` (solo en `integration`).

### 3.7 Kubernetes (k3s)

- **Namespace `default`**: `backend-deployment` (3 réplicas), `frontend-deployment` (3 réplicas), `postgres-statefulset` (1 réplica + PVC 5Gi), `minio-deployment` (1 réplica + PVC 10Gi), Services, ConfigMaps, Sealed Secrets, Ingress y Job `k6-smoke-test`.
- **Namespace `flux-system`**: `GitRepository`, `Kustomization`, `ImageRepository`, `ImagePolicy`, `ImageUpdateAutomation`, `HelmRepository` y `HelmRelease` (gitlab-agent).
- **Namespace `gitlab-agent`**: agente de GitLab.
- **Namespace `gitlab-runner`**: runner con executor Kubernetes y caché S3.
- **Ingress (Traefik)**: `taskboard.local` → `/api` al backend con `strip-api-prefix`; `/` al frontend; `minio.local` → consola MinIO.
- **RBAC**: `taskboard-sa`, `taskboard-role`, `taskboard-binding`, `taskboard-agent-binding`, `gitlab-runner-role`, `gitlab-runner-rolebinding`.
- **Seguridad en pods**: `automountServiceAccountToken: false`, `serviceAccountName` explícito, `imagePullSecrets: [regcred]`, límites de recursos y probes.

---

## 4. Diseño de clases y componentes

### 4.1 Backend (Java) – Diagrama de clases (Arquitectura Hexagonal)

```mermaid
classDiagram
    %% ===== DOMINIO =====
    class Task {
        +Long id
        +String title
        +String description
        +Integer version
        +TaskStatus status
        +Set~Tag~ tags
        +LocalDate dueDate
        +Task(title, description, status)
    }
    class Tag {
        +Long id
        +String name
    }
    class TaskStatus {
        <<enum>>
        TODO
        IN_PROGRESS
        DONE
        +getValue() String
        +fromValue(String) TaskStatus
    }
    class History {
        +Long id
        +Long taskId
        +String action
        +Instant actionDate
        +TaskSnapshot values
    }
    class TaskSnapshot {
        +Long id
        +String title
        +String description
        +Integer version
        +String status
        +String dueDate
        +Set~String~ tags
    }
    class HistoryActionType {
        <<enum>>
        CREATED
        UPDATED
        DELETED
        ADD_TAG
        DELETE_TAG
        +getDisplayName() String
        +getMessageWithTag(String) String
    }

    %% ===== CASOS DE USO (puertos de entrada) =====
    class TaskUseCase {
        <<interface>>
        +getAllTasks() List~Task~
        +getTaskById(Long) Task
        +createTask(Task) Task
        +updateTask(Long, Task, String) Task
        +deleteTask(Long, String)
    }
    class TagUseCase {
        <<interface>>
        +createTag(String) Tag
        +getTags() List~Tag~
        +searchTag(String) Optional~Tag~
        +getOrCreateTag(String) Tag
        +deleteTag(Long)
    }
    class HistoryUseCase {
        <<interface>>
        +getAllHistory() List~History~
        +createHistory(History) History
        +deleteAllHistory()
        +deleteHistoryForTask(long)
        +deleteHistory(long)
    }
    class TaskExportUseCase {
        <<interface>>
        +exportAllTasks() byte[]
        +exportTaskById(Long) byte[]
        +exportTasksByStatus(TaskStatus) byte[]
    }

    %% ===== SERVICIOS =====
    class TaskServiceImpl {
        -TaskRepository taskRepository
        -TagService tagService
        +getAllTasks()
        +getTaskById(Long)
        +createTask(Task)
        +updateTask(Long, Task, String)
        +deleteTask(Long, String)
        -resolveTags(Set~Tag~)
        -normalizeEtag(String)
    }
    class TagService {
        -TagRepository tagRepository
        +createTag(String)
        +getTags()
        +searchTag(String)
        +getOrCreateTag(String)
        +deleteTag(Long)
    }
    class HistoryService {
        -HistoryRepository historyRepository
        +getAllHistory()
        +createHistory(History)
        +deleteAllHistory()
        +deleteHistoryForTask(long)
        +deleteHistory(long)
    }
    class TaskExportService {
        -TaskRepository taskRepository
        +exportAllTasks() byte[]
        +exportTaskById(Long) byte[]
        +exportTasksByStatus(TaskStatus) byte[]
        -generateCsv(List~Task~) byte[]
        -escapeCsv(String) String
    }

    %% ===== REPOSITORIOS (puertos de salida) =====
    class TaskRepository {
        <<interface>>
        +findByStatus(TaskStatus)
        +findByTitle(String)
        +findByDescription(String)
        +findByIdWithTags(Long)
        +findAllWithTags()
        +findByStatusNative(String)
    }
    class TagRepository {
        <<interface>>
        +findByName(String)
        +existsByName(String)
    }
    class HistoryRepository {
        <<interface>>
        +findByTaskIdOrderByActionDateDesc(Long)
        +findByAction(String)
        +findByActionDateBetween(Instant, Instant)
        +findByTaskIdAndAction(Long, String)
        +deleteByTaskId(Long)
    }

    %% ===== CONTROLADORES =====
    class TaskController {
        -TaskUseCase taskService
        -TaskRestMapper mapper
        +getAllTasks()
        +getTaskById(Long)
        +createTask(TaskRequestDTO)
        +updateTask(Long, TaskRequestDTO, String)
        +deleteTask(Long, String)
    }
    class TagController {
        -TagUseCase tagService
        -TagRestMapper tagMapper
        +getTags()
        +searchTag(String)
        +createTag(TagRequestDTO)
        +getOrCreateTag(TagRequestDTO)
        +deleteTag(Long)
    }
    class HistoryController {
        -HistoryUseCase historyService
        -HistoryRestMapper mapper
        +getAllHistory()
        +createHistory(HistoryRequestDto)
        +deleteAllHistory()
        +deleteHistory(Long)
        +deleteHistoryForTask(Long)
    }
    class TaskExportController {
        -TaskExportUseCase exportService
        +exportAllTasks() ResponseEntity~byte[]~
        +exportTaskById(Long) ResponseEntity~byte[]
        +exportTasksByStatus(String) ResponseEntity~byte[]~
    }

    %% ===== DTOS =====
    class TaskRequestDTO {
        <<record>>
        +String title
        +String description
        +String status
        +List~Tag~ tag
        +LocalDate dueDate
    }
    class TaskResponseDTO {
        <<record>>
        +Long id
        +String title
        +String description
        +TaskStatus status
        +Integer version
        +String dueDate
        +List~Tag~ tag
    }
    class TagRequestDTO {
        <<record>>
        +String name
    }
    class TagResponseDTO {
        <<record>>
        +Long id
        +String name
    }
    class HistoryRequestDto {
        <<class>>
        +Long taskId
        +String action
        +String actionDate
        +Map~String,Object~ values
    }
    class HistoryResponseDTO {
        <<record>>
        +Long id
        +Long taskId
        +String action
        +Instant actionDate
        +Map~String,Object~ values
    }
    class ApiError {
        <<record>>
        +Instant timestamp
        +int status
        +String error
        +String path
        +Map~String,String~ fieldErrors
    }

    %% ===== MAPEADORES (MapStruct) =====
    class TaskRestMapper {
        <<interface>>
        +toDomain(TaskRequestDTO) Task
        +toDTO(Task) TaskResponseDTO
        +toDTOList(List~Task~) List~TaskResponseDTO~
        +updateEntityFromDto(TaskRequestDTO, @MappingTarget Task)
        +map(String) TaskStatus
        +map(TaskStatus) String
        +map(List~Tag~) Set~Tag~
        +mapTagsToTagList(Set~Tag~) List~Tag~
    }
    class TagRestMapper {
        <<interface>>
        +toDomain(TagRequestDTO) Tag
        +toResponseDTO(Tag) TagResponseDTO
        +toDTOList(List~Tag~) List~TagResponseDTO~
        +updateEntity(TagRequestDTO, @MappingTarget Tag)
    }
    class HistoryRestMapper {
        <<abstract>>
        +toEntity(HistoryRequestDto) History
        +toResponseDTO(History) HistoryResponseDTO
        #mapToSnapshot(Map) TaskSnapshot
        #snapshotToMap(TaskSnapshot) Map
    }

    %% ===== EXCEPCIONES Y VALIDACIÓN =====
    class GlobalExceptionHandler {
        +handleValidation(MethodArgumentNotValidException, HttpServletRequest)
        +handleOptimisticLock(OptimisticLockException, HttpServletRequest)
        +handleEntityNotFound(EntityNotFoundException, HttpServletRequest)
        +handleResponseStatus(ResponseStatusException, HttpServletRequest)
        +handleGenericException(Exception, HttpServletRequest)
    }
    class ValidTaskStatus {
        <<annotation>>
        +message()
        +groups()
        +payload()
    }
    class TaskStatusValidator {
        +isValid(String, ConstraintValidatorContext)
    }

    %% ===== CONFIGURACIÓN =====
    class WebConfig {
        +shallowEtagHeaderFilter() Filter
    }

    %% ===== RELACIONES =====
    TaskServiceImpl ..|> TaskUseCase
    TagService ..|> TagUseCase
    HistoryService ..|> HistoryUseCase
    TaskExportService ..|> TaskExportUseCase

    TaskServiceImpl --> TaskRepository : usa
    TaskServiceImpl --> TagService : usa
    TagService --> TagRepository : usa
    HistoryService --> HistoryRepository : usa
    TaskExportService --> TaskRepository : usa

    TaskController --> TaskUseCase : usa
    TaskController --> TaskRestMapper : usa
    TagController --> TagUseCase : usa
    TagController --> TagRestMapper : usa
    HistoryController --> HistoryUseCase : usa
    HistoryController --> HistoryRestMapper : usa
    TaskExportController --> TaskExportUseCase : usa

    Task *-- TaskStatus : usa
    Task *-- Tag : contiene (ManyToMany)
    History *-- TaskSnapshot : contiene

    TaskRestMapper ..> TaskRequestDTO : convierte
    TaskRestMapper ..> TaskResponseDTO : convierte
    TagRestMapper ..> TagRequestDTO : convierte
    TagRestMapper ..> TagResponseDTO : convierte
    HistoryRestMapper ..> HistoryRequestDto : convierte
    HistoryRestMapper ..> HistoryResponseDTO : convierte

    GlobalExceptionHandler --> ApiError : construye
    ValidTaskStatus --> TaskStatusValidator : usa
```

### 4.2 Frontend (Angular) – Diagrama de clases actualizado

```mermaid
classDiagram
    %% ===== MODELOS =====
    class Task {
        +number id?
        +string title
        +string description?
        +string status
        +number version?
        +Tag[] tag?
        +string dueDate?
    }
    class Tag {
        +number id?
        +string name
    }
    class Column {
        +string name
        +Task[] tasks?
    }
    class TaskHistory {
        +number id?
        +number taskId
        +string action
        +string actionDate
        +TaskSnapshot values
    }
    class TaskSnapshot {
        +number id
        +string title
        +string|null description
        +number version
        +string status
        +string|null dueDate
        +string[] tags
    }
    class ToastInfo {
        +string header
        +string body?
        +number delay?
        +string classname?
        +string icon?
    }
    class Theme {
        <<type>>
        light | dark
    }

    %% ===== INTERFACES DE SERVICIO =====
    class TasksApi {
        <<interface>>
        +getTasks() Observable~Task[]~
        +getTask(id) Observable~Task~
        +createTask(task) Observable~Task~
        +updateTask(task) Observable~Task~
        +deleteTask(task) Observable~Task~
    }
    class TagApi {
        <<interface>>
        +getTags() Observable~Tag[]~
        +getTag(tagName) Observable~Tag[]~
        +createTag(tag) Observable~Tag~
        +getOrCreateTag(tag) Observable~Tag~
        +deleteTag(tag) Observable~Tag~
    }
    class HistoryApi {
        <<interface>>
        +getAllHistory() Observable~TaskHistory[]~
        +createHistory(history) Observable~TaskHistory~
        +deleteAllHistory() Observable~void~
        +deleteHistoryForTask(taskId) Observable~void~
        +deleteHistory(id) Observable~void~
    }
    class TaskExportApi {
        <<interface>>
        +exportAllTasks() Observable~Blob~
        +exportTaskById(id) Observable~Blob~
        +exportTasksByStatus(status) Observable~Blob~
        +downloadFile(blob, filename)
    }
    class ThemeApi {
        <<interface>>
        +currentTheme Signal~Theme~
        +effectiveTheme Signal~Theme~
        +toggleTheme()
        +setTheme(theme)
    }
    class ToastApi {
        <<interface>>
        +toasts Signal~ToastInfo[]~
        +show(toast)
        +remove(toast)
        +clear()
    }
    class SidebarApi {
        <<interface>>
        +initialize(element, options)
        +open()
        +close()
        +dispose()
        +offcanvasAction$ Observable
    }
    class CssVariableApi {
        <<interface>>
        +getColorFromCSS(variable)
        +generateRandomColor()
        +generateRandomColors(count)
        +getColorBackground(element)
    }
    class MessageModalApi {
        <<interface>>
        +openMessageModal(desc, title, icon) Observable~boolean~
    }
    class RequestTaskData {
        <<interface>>
        +requestData(initialStatus) Observable~Task|null~
    }
    class TagManagementApi {
        <<interface>>
        +isAddingTag Signal~boolean~
        +isActiveTags Signal~Tag[]~
        +TagPopoverShown(task)
        +addTagToTask(task, input)
        +removeTagFromTask(task, tag)
    }
    class ChartConfigApi {
        <<interface>>
        +getBarChartData(data, label)
        +getBarChartOptions(title)
        +getDoughnutChartData(labels, data, colors)
        +getDoughnutChartOptions(title)
    }
    class TaskMovement {
        <<interface>>
        +moveTask(event) boolean
        +getNewStatusTask(task, columns)
        +moveTaskWithinList(tasks, task, direction)
        +moveTaskToColumn(tasks, task, newStatus)
        +handleKeydown(...)
    }

    %% ===== IMPLEMENTACIONES =====
    class TasksServices {
        -backendUrl string
        -http HttpClient
        +getTasks()
        +getTask(id)
        +createTask(task)
        +updateTask(task)
        +deleteTask(task)
    }
    class TagServices {
        -http HttpClient
        +getTags()
        +getTag(name)
        +createTag(tag)
        +getOrCreateTag(tag)
        +deleteTag(tag)
    }
    class HistoryService {
        -http HttpClient
        +getAllHistory()
        +createHistory(history)
        +deleteAllHistory()
        +deleteHistoryForTask(taskId)
        +deleteHistory(id)
    }
    class TaskExportService {
        -http HttpClient
        +exportAllTasks()
        +exportTaskById(id)
        +exportTasksByStatus(status)
        +downloadFile(blob, filename)
    }
    class ThemeService {
        -themeSignal Signal~Theme~
        +currentTheme Signal~Theme~
        +effectiveTheme Signal~Theme~
        -renderer Renderer2
        -document
        -isBrowser
        +toggleTheme()
        +setTheme(theme)
        -initializeTheme()
        -applyTheme(theme)
    }
    class ToastService {
        -_toasts Signal~ToastInfo[]~
        +toasts Signal~ToastInfo[]~
        +show(toast)
        +remove(toast)
        +clear()
    }
    class SidebarService {
        -offcanvasAction Subject
        -offcanvasInstance Offcanvas
        -subscription Subscription
        +offcanvasAction$ Observable
        +initialize(element, options)
        +open()
        +close()
        +dispose()
    }
    class CssVariableService {
        +getColorFromCSS(variable)
        +generateRandomColor()
        +generateRandomColors(count)
        +getColorBackground(element)
    }
    class MessageModalService {
        -modalService NgbModal
        +openMessageModal(desc, title, icon)
    }
    class RequestTaskDataModalService {
        -modalService NgbModal
        +requestData(initialStatus)
    }
    class TagManagementService {
        -taskMs TaskManagementService
        -tagService TagApi
        -historyMS HistoryManagementService
        +isAddingTag Signal~boolean~
        +isActiveTags Signal~Tag[]~
        +TagPopoverShown(task)
        +addTagToTask(task, input)
        +removeTagFromTask(task, tag)
    }
    class ChartConfigService {
        -cssVS CssVariableApi
        +getBarChartData(data, label)
        +getBarChartOptions(title)
        +getDoughnutChartData(labels, data, colors)
        +getDoughnutChartOptions(title)
    }
    class TaskManagementService {
        -taskService TasksApi
        -toastService ToastApi
        -historyMS HistoryManagementService
        +istasks Signal~Task[]~
        +searchTerm Signal~string~
        +searchTagTerm Signal~string~
        +selectedTags Signal~string[]~
        +filteredTasks Signal~Task[]~
        +tasksToDoCount
        +tasksInProgressCount
        +tasksDoneCount
        +normalizeTasks(tasks)
        +createTask(task)
        +updateTask(task)
        +deleteTask(task)
        +cleanDoneTasks()
        +searchTasks(term)
        +getTagsOfTaskCount(task)
        +loadTasks()
    }
    class HistoryManagementService {
        -historyHttp HistoryApi
        +isHistories Signal~TaskHistory[]~
        +searchTerm Signal~string~
        +filteredHistories Signal~TaskHistory[]~
        +loadHistory()
        +searchTasks(search)
        +addHistory(history)
        +deleteHistory(id)
        +deleteHistoryForTask(taskId)
        +clearAll()
        +historyBuilder(task, action)
        -searchInTaskHistory(history, term)
    }
    class TaskMovementService {
        +moveTask(event)
        +getNewStatusTask(task, columns)
        +moveTaskWithinList(tasks, task, direction)
        +moveTaskToColumn(tasks, task, newStatus)
        +handleKeydown(...)
    }
    class DateUtilsService {
        +isOverdue(dueDate)
    }

    %% ===== COMPONENTES =====
    class Board {
        -requestTask RequestTaskData
        +taskMs TaskManagementService
        -taskMove TaskMovement
        -messageModal MessageModalApi
        -tagMs TagManagementApi
        -cssServices CssVariableApi
        -dateService DateUtilsService
        +columns
        +hasTasks
        +hasFilteredTasks
        +searchTerm
        +hasActiveFilters
        +isAddingTag
        +bgColor
        +ngOnInit()
        +ngAfterViewInit()
        +openCreateTaskModal(status)
        +onTaskChange(newText, task, property)
        +onDeleteTask(task)
        +dropTasks(event)
        +onTagPopoverShown(task)
        +addTagToTask(task, input)
        +removeTagFromTask(task, tag)
        +onKeydown(...)
        +clearSearch()
        +clearFilters()
        +isOverdue(task)
    }
    class CreateTask {
        -fb FormBuilder
        -activeModal NgbActiveModal
        +statTask string (Input)
        +formCreateTask FormGroup
        +ngOnInit()
        +onSubmit()
        +onDismiss()
        +minToday(control)
    }
    class MessageModal {
        -activeModal NgbActiveModal
        +textDescription string (Input)
        +textTittle string (Input)
        +iconClass string (Input)
        +onConfirm()
        +onCancel()
    }
    class Navbar {
        -taskMs TaskManagementService
        -sidebarService SidebarApi
        -tagMs TagManagementApi
        -historiesMS HistoryManagementService
        +whatSearch SearchType (Input)
        +filters
        +sidebarOpen boolean
        +filterOpen boolean
        +search FormControl
        +selectedTags (get)
        +onSidebar()
        +onSubmit()
        +onEnter(event)
        +closeSidebar()
        +toggleFilter(tag)
        +clearFilters()
        +onFilterPopoverShown()
        +onFilterPopoverHidden()
    }
    class Sidebar {
        -sidebarService SidebarApi
        -taskMs TaskManagementService
        -toastService ToastApi
        -exportService TaskExportApi
        +tasksDoneCount
        +ngAfterViewInit()
        +cleanDoneTasks()
        +exportTasks()
        +drop()
        +ngOnDestroy()
    }
    class HistoryList {
        -historyMS HistoryManagementService
        +TASK_STATUSES
        +filterId Signal
        +filterTaskId Signal
        +filterAction Signal
        +filterActionDate Signal
        +filterTitle Signal
        +filterDescription Signal
        +filterDueDate Signal
        +filterStatus Signal
        +filterTags Signal
        +histories
        +filteredHistories
        +ngOnInit()
        +clearFilters()
        +clearFilterField(type)
        +updateFilter(type, value)
    }
    class TaggedTaskCounter {
        -taskMS TaskManagementService
        +task Task (Input)
        +countTag
        +ngOnInit()
    }
    class TaskStatusBreakdown {
        -taskMs TaskManagementService
        -el ElementRef
        -renderer Renderer2
        +statusTasks string (Input)
        +bgColor string (Input)
        +countTaks
        +ngOnInit()
    }
    class TotalTasksCounter {
        -taskMs TaskManagementService
        +text string (Input)
        +countTaks
    }
    class TasksChart {
        +data ChartData (Input)
        +options ChartOptions (Input)
        +type ChartType (Input)
        +height string (Input)
        +showLegend boolean (Input)
        +refreshTrigger number (Input)
        +chart BaseChartDirective (ViewChild)
        +ngOnChanges(changes)
    }
    class ThemeToggleComponent {
        +themeService ThemeApi
        +themeAnnouncement string
        +toggleTheme()
    }
    class ToastsContainer {
        +toastService ToastApi
    }
    class TaskPrintButton {
        -exportService TaskExportApi
        +typePrint (Input)
        +taskId (Input)
        +status (Input)
        +color (Input)
        +exportPopover NgbPopover (ViewChild)
        +onConfirmExport()
        +onExportAll()
        +onExportById(id)
        +onExportByStatus(status)
        +closePopover()
        -handleError(error)
    }

    %% ===== DIRECTIVAS =====
    class EditableDirective {
        +appEditable string (Input)
        +textChange EventEmitter (Output)
        -el ElementRef
        -renderer Renderer2
        -inputElement
        -isEditing
        -originalText
        -isSaving
        +ngOnInit()
        +onClick()
        +onEnter(event)
        +onBlur(event)
        -startEdit()
        -saveEdit()
    }
    class KeyboardDragDirective {
        -drag CdkDrag
        -dropList CdkDropList
        -element HTMLElement
        -isDragging
        -originalIndex
        +onKeydown(event)
        -startDrag()
        -dropItem()
        -cancelDrag()
        -moveItem(from, to)
        -getCurrentIndex()
        -announce(message)
    }

    %% ===== RELACIONES =====
    TasksServices ..|> TasksApi
    TagServices ..|> TagApi
    HistoryService ..|> HistoryApi
    TaskExportService ..|> TaskExportApi
    ThemeService ..|> ThemeApi
    ToastService ..|> ToastApi
    SidebarService ..|> SidebarApi
    CssVariableService ..|> CssVariableApi
    MessageModalService ..|> MessageModalApi
    RequestTaskDataModalService ..|> RequestTaskData
    TagManagementService ..|> TagManagementApi
    ChartConfigService ..|> ChartConfigApi
    TaskMovementService ..|> TaskMovement

    Task *-- Tag : contiene
    Column o-- Task : contiene
    TaskHistory *-- TaskSnapshot : contiene

    TaskManagementService --> TasksApi : usa
    TaskManagementService --> ToastApi : usa
    TaskManagementService --> HistoryManagementService : usa
    TagManagementService --> TaskManagementService : usa
    TagManagementService --> TagApi : usa
    TagManagementService --> HistoryManagementService : usa
    ChartConfigService --> CssVariableApi : usa

    Board --> RequestTaskData : usa
    Board --> TaskManagementService : usa
    Board --> TaskMovement : usa
    Board --> MessageModalApi : usa
    Board --> TagManagementApi : usa
    Board --> CssVariableApi : usa
    Board --> DateUtilsService : usa

    Navbar --> TaskManagementService : usa
    Navbar --> SidebarApi : usa
    Navbar --> TagManagementApi : usa
    Navbar --> HistoryManagementService : usa

    Sidebar --> SidebarApi : usa
    Sidebar --> TaskManagementService : usa
    Sidebar --> ToastApi : usa
    Sidebar --> TaskExportApi : usa

    HistoryList --> HistoryManagementService : usa
    TaggedTaskCounter --> TaskManagementService : usa
    TaskStatusBreakdown --> TaskManagementService : usa
    TotalTasksCounter --> TaskManagementService : usa
    ThemeToggleComponent --> ThemeApi : usa
    ToastsContainer --> ToastApi : usa
    TaskPrintButton --> TaskExportApi : usa
```

### 4.3 Tokens de inyección

| Token | Descripción |
|-------|-------------|
| `TASK_API` | Provee `TasksApi` (por defecto `TasksServices`). |
| `REQUEST_TASK_DATA` | Provee `RequestTaskData` (por defecto `RequestTaskDataModalService`). |
| `TASK_MOVEMENT` | Provee `TaskMovement` (por defecto `TaskMovementService`). |
| `TAG_API` | Provee `TagApi` (por defecto `TagServices`). |
| `TAG_MANAGEMENT` | Provee `TagManagementService`. |
| `TOAST_API` | Provee `ToastService`. |
| `THEME_API` | Provee `ThemeService`. |
| `SIDEBAR_API` | Provee `SidebarService`. |
| `CSS_VARIABLE_API` | Provee `CssVariableService`. |
| `CHART_CONFIG_API` | Provee `ChartConfigService`. |
| `HISTORY_API` | Provee `HistoryService`. |
| `EXPORT_API` | Provee `TaskExportService`. |

---

## 5. Funcionamiento del programa (flujos principales)

### 5.1 Carga inicial de tareas
1. `BoardComponent.ngOnInit` llama a `taskMs.loadTasks()`.
2. `TaskManagementService.loadTasks()` obtiene las tareas desde la API y las normaliza.
3. El backend devuelve tareas con `version`, `tags` y `dueDate`.
4. Se actualiza la señal `istasks`.
5. Las señales computadas (`filteredTasks`, `tasksToDoCount`, etc.) se recalculan.
6. Angular renderiza columnas, contadores y gráfico (si está visible).

### 5.2 Creación de una nueva tarea
1. Usuario pulsa "+ Nueva Tarea" en una columna.
2. Se abre el modal `CreateTaskComponent` con `statTask = status`.
3. Usuario rellena título, descripción y fecha límite (opcional).
4. Al guardar, `activeModal.close(taskData)`.
5. `BoardComponent` llama a `taskMs.createTask(taskData)`.
6. `TaskManagementService` envía POST /api/tasks.
7. El backend guarda y devuelve la tarea con ID, versión y fecha.
8. Se actualiza `istasks` y se muestra un toast de éxito.
9. Se registra en el historial (`Created Task`).

### 5.3 Edición de una tarea (in‑place)
1. Usuario hace clic en el título/descripción de una tarea.
2. `EditableDirective` activa el modo edición.
3. Usuario modifica y pulsa Enter.
4. La directiva emite `textChange` con el nuevo valor.
5. `BoardComponent` llama a `taskMs.updateTask(updatedTask)`.
6. El backend actualiza (validando `@Version` e `If-Match`).
7. Se actualiza la señal y se registra en el historial (`Updated`).

### 5.4 Eliminación de una tarea
1. Usuario pulsa el botón de eliminar (X).
2. Se abre `MessageModalComponent` con confirmación.
3. Si confirma, `TaskManagementService.deleteTask(task)` envía DELETE con `If-Match`.
4. El backend valida y devuelve 204.
5. Se actualiza `istasks` y se muestra un toast de advertencia.
6. Se registra en el historial (`Deleted`).

### 5.5 Añadir etiqueta a una tarea
1. Usuario pulsa el icono de etiqueta.
2. `BoardComponent` llama a `tagMs.TagPopoverShown(task)`.
3. Usuario escribe el nombre y pulsa Enter o "+".
4. `TagManagementService.addTagToTask()`:
   - Verifica `isAddingTag`.
   - Obtiene la tarea actual.
   - Filtra etiquetas existentes.
   - Llama a `tagApi.getOrCreateTag(name)`.
   - Actualiza la tarea y llama a `updateTask()`.
5. Se registra en el historial (`Add Tag: <name>`).

### 5.6 Eliminar etiqueta de una tarea
1. Usuario pulsa el botón "×" dentro del badge.
2. `TagManagementService.removeTagFromTask(task, tag)`:
   - Filtra la etiqueta del array.
   - Actualiza la tarea.
   - Registra en el historial (`Delete Tag: <name>`).

### 5.7 Filtrar por etiquetas
1. Usuario pulsa el botón de filtro (embudo).
2. Se abre un popover con la lista de etiquetas.
3. Usuario selecciona etiquetas.
4. `NavbarComponent.toggleFilter(tag)` actualiza `selectedTags`.
5. `filteredTasks` filtra las tareas que contienen **todas** las etiquetas.
6. Un punto rojo indica filtros activos.

### 5.8 Cambiar tema (modo oscuro)
1. Usuario pulsa el toggle en el navbar.
2. `ThemeToggleComponent` llama a `themeService.toggleTheme()`.
3. `ThemeService` actualiza la señal y guarda en `localStorage`.
4. El atributo `data-bs-theme` en `<html>` se actualiza.
5. Se anuncia el cambio con `aria-live="polite"`.

### 5.9 Limpiar tareas completadas (sidebar)
1. Usuario abre el sidebar y pulsa "Limpiar tareas terminadas".
2. Se abre un popover de confirmación.
3. Se eliminan todas las tareas con estado `Done` una a una.
4. Se muestra un toast con el número de tareas eliminadas.

### 5.10 Ver gráficos
1. Usuario navega a `/charts` desde el sidebar.
2. `PageCharts` se carga con lazy loading.
3. Usa `ChartConfigService` para obtener la configuración.
4. `ChartConfigService` usa `CssVariableService` para leer colores del tema.
5. El gráfico se renderiza con la distribución por estado y por etiqueta.

### 5.11 Ver historial
1. Usuario navega a `/history` desde el sidebar.
2. `PageHistory` carga `HistoryList`.
3. `HistoryManagementService.loadHistory()` obtiene las entradas.
4. `filteredHistories` (computed) aplica la búsqueda del navbar (modo `history`).
5. La tabla muestra ID, taskId, acción, fecha, título, descripción, fecha límite, estado y etiquetas.
6. Cada columna tiene su propio popover de filtro.

### 5.12 Exportar tareas
1. Usuario pulsa "Exportar tareas" en el sidebar (todas) o el icono de descarga en el encabezado de columna (por estado).
2. `TaskExportService` envía la petición al endpoint correspondiente.
3. `downloadFile(blob, filename)` crea un enlace temporal y descarga el archivo.

### 5.13 Estados de carga y vacío en el Board
1. El Board usa señales computadas:
   - `hasTasks`: verdadero si hay tareas.
   - `hasFilteredTasks`: verdadero si la búsqueda o filtros devuelven tareas.
   - `hasActiveFilters`: verdadero si hay búsqueda o filtros activos.
2. Si no hay tareas → mensaje de bienvenida.
3. Si hay tareas pero no resultados → mensaje de "sin resultados" con botones para limpiar.

### 5.14 Contadores en el logo y encabezados
- `TotalTasksCounter` en el logo.
- `TaskStatusBreakdown` en cada encabezado de columna.
- `TaggedTaskCounter` en cada tarea.

### 5.15 Fecha límite
1. Usuario selecciona fecha en el modal (con validador `minToday`).
2. La tarjeta muestra un badge con la fecha.
3. `DateUtilsService.isOverdue()` determina si está vencida.
4. El badge cambia a rojo si está vencida.

---

## 6. Modelo de datos (base de datos)

La base de datos `taskboard` en PostgreSQL:

```sql
-- Tipo ENUM para estados
CREATE TYPE status_task AS ENUM ('TODO', 'IN_PROGRESS', 'DONE');

-- Tabla task
CREATE TABLE task (
    id BIGSERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    status status_task NOT NULL,
    version INTEGER DEFAULT 0 NOT NULL,
    due_date DATE
);

-- Tabla tag
CREATE TABLE tag (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

-- Tabla task_tag (many-to-many)
CREATE TABLE task_tag (
    task_id BIGINT NOT NULL,
    tag_id BIGINT NOT NULL,
    PRIMARY KEY (task_id, tag_id),
    FOREIGN KEY (task_id) REFERENCES task(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tag(id) ON DELETE CASCADE
);

-- Tabla history
CREATE TABLE history (
    id BIGSERIAL PRIMARY KEY,
    task_id BIGINT NOT NULL,
    action TEXT NOT NULL,
    action_date TIMESTAMPTZ DEFAULT NOW(),
    values JSONB,
    FOREIGN KEY (task_id) REFERENCES task(id) ON DELETE CASCADE
);

CREATE INDEX idx_history_task_id ON history(task_id);
```

| Tabla | Columnas principales |
|-------|----------------------|
| `task` | `id`, `title`, `description`, `status`, `version`, `due_date` |
| `tag` | `id`, `name` (único) |
| `task_tag` | `task_id`, `tag_id` (PK compuesta) |
| `history` | `id`, `task_id`, `action`, `action_date`, `values` (JSONB) |

Con `spring.jpa.hibernate.ddl-auto=validate`, Hibernate verifica la coherencia.

---

## 7. Consideraciones de seguridad y calidad

- **CORS**: configurado para desarrollo.
- **Validaciones**: Jakarta Bean Validation + Reactive Forms.
- **Manejo de errores**: `GlobalExceptionHandler` devuelve `ApiError` estructurado (200, 201, 204, 400, 404, 412, 500).
- **Control de concurrencia**: ETags y `@Version`.
- **Seguridad en contenedores**: Nginx con usuario `nginx`, volumen `emptyDir`, CSP condicional.
- **CSP**: dev con `unsafe-eval`/`unsafe-inline`; prod con `strict-dynamic` + nonce.
- **Cabeceras**: HSTS, XFO, XCTO, COOP, Referrer-Policy.
- **Caché y compresión**: `expires 1y` + `immutable`, Gzip nivel 6.
- **Proxy API**: Nginx → `backend-service:8080`.
- **Análisis estático**: SonarQube.
- **Escaneo de dependencias**: `resolutions` en `package.json`.
- **Credenciales**: externalizadas.
- **Accesibilidad (WCAG 2.1 AA)**: semántica, ARIA, foco, `aria-live`, teclado, contraste.
- **Rendimiento**: PurgeCSS, lazy loading, importación selectiva, análisis de bundles.
- **CI/CD**: resource group, workflow rules, integration, ETags.
- **Sealed Secrets** para credenciales en Kubernetes.

---

## 8. Mejoras visuales y funcionales implementadas

- **Gráficos de tareas**: Página `/charts` con barras (estado) y donut (etiqueta). Adaptación al tema. Etiquetas únicas con `Set`.
- **Historial de cambios**: Página `/history` con filtros avanzados por columna y búsqueda contextual.
- **Exportación de tareas**: CSV desde sidebar (todas) y por columna (estado).
- **Fecha límite**: Campo con validador `minToday` y popover de vencimiento.
- **Estados de carga y vacío**: Mensajes informativos y botones de acción.
- **Encabezados enriquecidos**: `TaskStatusBreakdown` con badge de conteo.
- **Contador de etiquetas**: `TaggedTaskCounter` en cada tarea.
- **Total de tareas en el logo**: `TotalTasksCounter`.
- **Modo oscuro**: persistencia y detección del sistema.
- **Etiquetas (tags)**: popover para añadir, badges con botón de eliminar, filtrado múltiple.
- **Toast notifications**: feedback visual con `aria-live`.
- **Tooltips y Popovers**: ayudas contextuales.
- **Edición in-place**: `EditableDirective`.
- **Eliminación directa**: con `MessageModalComponent`.
- **Drag & drop**: CDK + soporte de teclado.
- **Búsqueda funcional**: filtrado reactivo por título.
- **Colores por columna**: con `color-contrast()`.
- **Sidebar**: limpiar, exportar, gráficos, historial.
- **Personalización SASS**: escalas dinámicas, tipografía Inter.
- **Accesibilidad**: roles ARIA, `cdkTrapFocus`, ARIA dinámico.
- **Favicon y título**: `assets/index.png` y "Taskboard".
- **Traefik Ingress** con `strip-api-prefix`.
- **GitOps con Flux Image Automation**.
- **Pipeline modular** con `ci/*.yml`.

---

*Este documento se actualizará a medida que el proyecto avance.*