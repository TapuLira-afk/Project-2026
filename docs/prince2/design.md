# Documento de Diseño – TaskBoard

## 1. Introducción

Este documento describe el diseño funcional, técnico y de clases de la aplicación TaskBoard, un tablero Kanban para gestión de tareas.  
Su objetivo es servir de guía para el desarrollo y proporcionar una visión completa del sistema.

## 2. Diseño funcional

### 2.1 Historias de usuario principales

- **HU01 – Ver tareas**: Como usuario, quiero ver todas las tareas organizadas en columnas según su estado (To Do, In Progress, Done) para conocer el progreso del trabajo.
- **HU02 – Crear tarea**: Como usuario, quiero abrir un formulario desde cualquier columna y crear una nueva tarea con título y descripción, y que esta aparezca automáticamente en la columna correcta.
- **HU03 – Editar tarea**: Como usuario, quiero poder modificar el título, la descripción o el estado de una tarea existente.
- **HU04 – Eliminar tarea**: Como usuario, quiero eliminar una tarea que ya no sea necesaria.
- **HU05 – Mover tarea (drag & drop)**: Como usuario, quiero arrastrar una tarea de una columna a otra para cambiar su estado de forma intuitiva.

### 2.2 Casos de uso principales

| Caso de uso        | Actor   | Flujo básico                                                                                                                                                                                                                                                                                                                                        |
| ------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Crear tarea**    | Usuario | 1. Usuario pulsa "+ Nueva Tarea" en la columna deseada. <br>2. Se abre modal con formulario (título, descripción). <br>3. Usuario rellena y pulsa "Guardar". <br>4. El sistema valida los datos y los envía al backend. <br>5. El backend guarda la tarea y la devuelve con su ID. <br>6. La tarea aparece instantáneamente en la columna correcta. |
| **Editar tarea**   | Usuario | 1. Usuario hace clic en una tarea existente. <br>2. Se abre modal con los datos precargados. <br>3. Usuario modifica los campos y guarda. <br>4. El sistema actualiza la tarea y refresca la vista.                                                                                                                                                 |
| **Eliminar tarea** | Usuario | 1. Usuario pulsa un botón de eliminar en la tarea. <br>2. El sistema solicita confirmación. <br>3. Se envía petición DELETE al backend. <br>4. La tarea desaparece de la columna.                                                                                                                                                                   |
| **Cargar tareas**  | Sistema | 1. Al entrar en la página, el frontend solicita GET /api/tasks. <br>2. El backend devuelve todas las tareas. <br>3. El frontend las distribuye en las columnas.                                                                                                                                                                                     |

### 2.3 Flujo de pantallas

- **Pantalla principal (Board)**: Contiene la barra de navegación con el nombre "TaskBoard" y tres columnas fijas (To Do, In Progress, Done). Cada columna muestra sus tareas y un botón "+ Nueva Tarea".
- **Modal de creación/edición**: Se superpone al board. Incluye campos para título y descripción, y botones de "Close" y "Save changes".
- **Confirmación de eliminación** (futuro): Un diálogo simple para confirmar la acción.

## 3. Diseño técnico

### 3.1 Arquitectura general (diagrama de contexto)

```mermaid
graph TD
    A[Navegador - Angular] -->|HTTP/REST JSON| B[Spring Boot Backend]
    B -->|JDBC| C[(PostgreSQL)]
    D[GitHub Actions / GitLab CI] -->|Compila, prueba, despliega| B
    D -->|Compila, despliega| A
    style A fill:#dd0031,color:#fff
    style B fill:#6db33f,color:#fff
    style C fill:#336791,color:#fff
    style D fill:#2088ff,color:#fff
```

- **Frontend**: Aplicación Angular 17+ con Bootstrap 5, ejecutada en navegador. Se comunica con el backend mediante peticiones HTTP (REST).
- **Backend**: API REST construida con Spring Boot 3.4. Expone endpoints bajo `/api/tasks`. Gestiona la lógica de negocio y la persistencia.
- **Base de datos**: PostgreSQL (en desarrollo y pruebas, sustituyendo a H2). Almacena las tareas de forma permanente.
- **CI/CD**: GitHub Actions (principal) y GitLab CI (para aprendizaje). Se encargan de compilar, probar y desplegar la aplicación.

### 3.2 Stack tecnológico y justificación

| Tecnología              | Justificación                                                                                                                                        |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Angular 21.2.13**     | Framework robusto para SPAs, con soporte de TypeScript, modularidad y señales reactivas. Amplia demanda laboral.                                     |
| **Bootstrap 5**         | Sistema de diseño responsive con componentes predefinidos; ng-bootstrap proporciona integración nativa con Angular sin jQuery.                       |
| **Spring Boot 4.0.6**   | Simplifica la creación de servicios REST en Java. Gran ecosistema (JPA, Web, Actuator). Estándar en entornos empresariales.                          |
| **PostgreSQL**          | Base de datos relacional open source, potente y ampliamente usada en producción. Reemplaza a H2 para asegurar compatibilidad con entornos reales.    |
| **Testcontainers**      | Permite pruebas de integración con bases de datos reales (PostgreSQL) en contenedores efímeros, garantizando fidelidad con el entorno de producción. |
| **Docker + Kubernetes** | Contenerización y orquestación estándar de la industria. Facilitan el despliegue, escalado y portabilidad.                                           |
| **GitHub Actions**      | CI/CD integrado en GitHub, gratuito para repositorios públicos, con gran comunidad y facilidad de configuración.                                     |
| **GitLab**              | Explorado como herramienta complementaria para aprender otra plataforma de DevOps, con CI/CD propio y registro de contenedores.                      |
| **PRINCE2**             | Metodología de gestión de proyectos que aporta estructura documental y control de fases, enriqueciendo el perfil profesional.                        |

## 4. Diseño de clases y componentes

### 4.1 Backend (Java) – Diagrama de clases

```mermaid
classDiagram
    class Task {
        +Long id
        +String title
        +String description
        +String status
        +Task(String title, String description, String status)
    }

    class TaskRepository {
        <<interface>>
        +findByStatus(String status) List~Task~
        +findByStatus(String status) List~Task~;
  +findByDescription(String description) List~Task~;
  +findByTitle(String title) List~Task~;
    }

    class TaskService {
        <<interface>>
        +getAllTasks() List~TaskResponseDTO~
        +createTask(TaskRequestDTO createdDto) Task
        +updateTask(Long id, TaskRequestDTO updatedDto) Task
        +deleteTask(Long id) void
    }

    class TaskServiceImpl {
        -TaskRepository taskRepository
        +getAllTasks() List~TaskResponseDTO~
        +createTask(TaskRequestDTO createdDto) Task
        +updateTask(Long id, TaskRequestDTO updatedDto) Task
        +deleteTask(Long id) void
        -toTaskResponseDTO(Task dto) TaskResponseDTO
    }

    class TaskController {
        -TaskService taskService
        +getAllTasks() List~TaskResponseDTO~
        +createTask(TaskRequestDTO createdDto) Task
        +updateTask(Long id, TaskRequestDTO updatedDto) Task
        +deleteTask(Long id) void
    }

    TaskRepository <|-- JpaRepository : extends
    TaskRepository ..> Task : uses
    TaskServiceImpl ..|> TaskService : implements
    TaskServiceImpl --> TaskRepository : uses
    TaskController --> TaskService : uses
```

- **`Task`**: Entidad JPA mapeada a la tabla `task`. Atributos: `id`, `title`, `description`, `status`.
- **`TaskRepository`**: Interfaz de Spring Data JPA que extiende `JpaRepository<Task, Long>`. Proporciona métodos CRUD básicos y consultas personalizadas (`findByStatus`).
- **`TaskService`**: Interfaz de servicio que define operaciones de negocio: `findAll()`, `findById()`, `create()`, `update()`, `delete()`.
- **`TaskServiceImpl`**: Implementación concreta que inyecta `TaskRepository` y aplica la lógica de negocio.
- **`TaskController`**: Controlador REST anotado con `@RestController`. Inyecta `TaskService` (la interfaz, cumpliendo DIP). Mapea peticiones HTTP a métodos del servicio y devuelve `ResponseEntity`.

### 4.2 Frontend (Angular) – Diagrama de clases actualizado

```mermaid
classDiagram
    class Task {
        +number id?
        +string title
        +string description
        +string status
    }
    class Column {
        +string name
        +Task[] tasks
    }
    class TasksApi {
        <<interface>>
        +getTasks() Observable~Task[]~
        +createTask(Task task) Observable~Task~
        +updateTask(Task task) Observable~Task~
        +deleteTask(number id) Observable~Task~
    }
    class TasksServices {
        -string backendUrl
        -HttpClient http
        +getTasks() Observable~Task[]~
        +createTask(Task task) Observable~Task~
        +updateTask(Task task) Observable~Task~
        +deleteTask(number id) Observable~Task~
    }
    class RequestTaskData {
        <<interface>>
        +requestData(string initialStatus) Observable~Task | null~
    }
    class RequestTaskDataModalService {
        -NgbModal modalService
        +requestData(string initialStatus) Observable~Task | null~
    }
    class TaskManagementService {
        -TasksApi taskService
        +istasks: Signal~Task[]~
        +createTask(Task task) void
    }
    class BoardComponent {
        -TasksApi taskService
        -TaskManagementService taskMs
        -RequestTaskData requestTask
        +columns: Signal~Column[]~
        +openCreateTaskModal(string status) void
    }
    class CreateTaskComponent {
        -FormBuilder fb
        -NgbActiveModal activeModal
        +FormGroup formCreateTask
        +string statTask
        +onSubmit() void
        +onDismiss() void
    }
    TasksServices ..|> TasksApi : implements
    RequestTaskDataModalService ..|> RequestTaskData : implements
    TaskManagementService --> TasksApi : uses
    BoardComponent --> TasksApi : uses (through TASK_API token)
    BoardComponent --> TaskManagementService : uses
    BoardComponent --> RequestTaskData : uses (through REQUEST_TASK_DATA token)
    RequestTaskDataModalService --> CreateTaskComponent : opens via NgbModal
```

- **`Task`** (interface TypeScript): `id?: number`, `title: string`, `description: string`, `status: string`.
- **`Column`**: `name: string`, `tasks: Task[]`.
- **`TasksApi`**: Interfaz que abstrae las operaciones HTTP contra el backend. Define `getTasks()`, `createTask()`, `updateTask()` y `deleteTask()`.
- **`TasksServices`**: Implementación de `TasksApi` que usa `HttpClient` para comunicarse con el backend. Provee los detalles de conexión (URL base).
- **`RequestTaskData`**: Interfaz que abstrae la obtención de datos de una tarea mediante un modal. Expone `requestData(initialStatus)`, que devuelve un `Observable<Task | null>`.
- **`RequestTaskDataModalService`**: Implementación de `RequestTaskData` que utiliza `NgbModal` para abrir el componente `CreateTaskComponent`. Devuelve los datos de la tarea (o `null` si se descarta) encapsulados en un Observable.
- **`TaskManagementService`**: Servicio de estado reactivo. Mantiene la señal `istasks` con la lista de tareas. Internamente usa `TasksApi` para guardar las tareas en el backend y actualiza la señal.
- **`BoardComponent`**: Componente standalone que muestra el tablero. Inyecta `TasksApi` (vía token `TASK_API`), `TaskManagementService` y `RequestTaskData` (vía token `REQUEST_TASK_DATA`). En el `ngOnInit` carga las tareas usando `TasksApi` y las almacena en `TaskManagementService`. Expone un `computed` (`columns`) que deriva las columnas a partir de la señal `istasks`. El método `openCreateTaskModal` delega en `RequestTaskData` y luego llama a `taskMs.createTask()` con el resultado.
- **`CreateTaskComponent`**: Componente standalone (modal) que contiene el formulario reactivo. Recibe el estado inicial (`statTask`) como `@Input`. Al enviar, cierra el modal con `activeModal.close(datos)`; al cancelar, usa `activeModal.dismiss()`.

## 5. Funcionamiento del programa (flujos principales)

### 5.1 Carga inicial de tareas

1. El componente `Board` se inicializa (`ngOnInit`).
2. Llama a `this.taskService.getTasks()` (el servicio inyectado vía `TASK_API`, que es `TasksServices`).
3. Spring Boot recibe la petición en `TaskController.getAllTasks()`, que invoca a `TaskService.getAllTasks()` → `TaskRepository.getAllTasks()` y devuelve una lista de `TaskResponseDTO` desde PostgreSQL.
4. El frontend recibe el JSON y actualiza la señal del `TaskManagementService`: `this.taskMs.istasks.set(data)`.
5. El `computed` que define `columns` se recalcula automáticamente, agrupando las tareas por `status` en tres columnas.
6. Angular renderiza las columnas y sus tarjetas.

### 5.2 Creación de una nueva tarea

1. El usuario pulsa "+ Nueva Tarea" en una columna.
2. `BoardComponent.openCreateTaskModal(status)` llama a `this.requestTask.requestData(status)`. `RequestTaskDataModalService` abre el modal `CreateTask` y le pasa `statTask = status`.
3. El usuario rellena el formulario (título, descripción). El campo `status` está deshabilitado con el valor de la columna.
4. Al pulsar "Save changes", `CreateTask.onSubmit()`:
    - Obtiene los datos con `getRawValue()` (para incluir el campo `status` deshabilitado).
    - Cierra el modal con `activeModal.close(taskData)`.
5. `RequestTaskDataModalService` recibe el cierre, emite la tarea en el Observable y completa. `BoardComponent` obtiene la tarea (`task`) y llama a `this.taskMs.createTask(task)`.
6. `TaskManagementService.createTask()` invoca `this.taskService.createTask(task)` (POST /api/tasks). El backend guarda la tarea y devuelve un `TaskResponseDTO` con código 201.
7. Al recibir la respuesta, `TaskManagementService` actualiza la señal `istasks` con `update(tu => [...tu, response])`.
8. El `computed` recalcula las columnas y la nueva tarea aparece instantáneamente en la columna correcta.
9. El usuario no necesita recargar la página.

### 5.3 Edición de una tarea (futuro)

1. El usuario hace clic en una tarea existente.
2. Se abre el mismo modal `CreateTask`, pero se le pasa la tarea a editar (`componentInstance.task = tarea`).
3. El formulario se rellena con los valores actuales.
4. Al guardar, se llama a `updateTask()` (PUT /api/tasks/{id}) y se actualiza la señal correspondiente.

### 5.4 Eliminación de una tarea (futuro)

1. El usuario pulsa el botón de eliminar.
2. Se solicita confirmación.
3. Se llama a `deleteTask(id)` (DELETE /api/tasks/{id}).
4. Al confirmar el backend, se actualiza la señal `tasks` filtrando la tarea eliminada.

## 6. Modelo de datos (base de datos)

La base de datos `taskboard` en PostgreSQL se ha configurado de la siguiente manera:

1. Se crea el tipo ENUM para los estados:

```sql
   CREATE TYPE status_task AS ENUM ('To Do', 'In Progress', 'Done');
```

1. Se crea la tabla `task` de forma manual:

```sql
CREATE TABLE task (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    status status_task NOT NULL
);
```

1. La entidad JPA `Task` se mapea a esta tabla. El campo `status` se define como `String` en Java, y Hibernate se encarga de la conversión automática con el tipo ENUM de PostgreSQL.

| Columna       | Tipo        | Restricciones |
| ------------- | ----------- | ------------- |
| `id`          | SERIAL      | PRIMARY KEY   |
| `title`       | TEXT        | NOT NULL      |
| `description` | TEXT        | NULLABLE      |
| `status`      | status_task | NOT NULL      |

Con `spring.jpa.hibernate.ddl-auto=update`, Hibernate no modifica la estructura de la tabla porque coincide con la entidad. El tipo ENUM se ha creado previamente de manera independiente.

## 7. Consideraciones de seguridad

- **CORS**: Configurado con `@CrossOrigin(origins = "http://localhost:4200")` a nivel de clase en el controlador. En producción se ajustará a dominios concretos.
- **Validaciones**: Implementadas en el frontend (Angular) y en el backend con Jakarta Bean Validation (`@NotBlank`, `@Size`, `@Pattern` en `TaskRequestDTO`). Se añadirá manejo de errores para devolver mensajes claros al cliente (issue I07).
- **Manejo de errores**: El backend devolverá códigos HTTP apropiados (201, 400, 404, 500) para que el frontend reaccione adecuadamente (issue I07).

## 8. Evolución futura

- Implementación de autenticación y autorización (Spring Security + JWT).
- Drag & drop nativo con Angular CDK.
- Tests end‑to‑end (E2E) con Cypress o Playwright.
- Despliegue en un clúster cloud (AKS, GKE, EKS).
- Integración de monitorización (Actuator + Prometheus).

---

_Este documento se irá actualizando a medida que el proyecto avance y se añadan nuevas funcionalidades._
