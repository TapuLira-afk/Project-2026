# Product Breakdown Structure – TaskBoard

Desglose jerárquico de todos los productos que entregará el proyecto.

## 1. Producto principal: Aplicación TaskBoard

### 1.1. Frontend (Angular + Bootstrap)
- 1.1.1. Componente de tablero Kanban (BoardComponent)
- 1.1.2. Componente modal de creación/edición de tareas (CreateTaskComponent)
- 1.1.3. Servicios de comunicación y estado:
    - 1.1.3.1. Interfaz `TasksApi` (define operaciones HTTP del backend)
    - 1.1.3.2. Implementación `TasksServices` (realiza peticiones HTTP con `HttpClient`)
    - 1.1.3.3. Interfaz `RequestTaskData` (abstracción para solicitar datos de una tarea mediante modal)
    - 1.1.3.4. Implementación `RequestTaskDataModalService` (gestiona el modal con `NgbModal`, devuelve un `Observable<Task | null>`)
    - 1.1.3.5. Servicio de estado reactivo `TaskManagementService` (contiene la señal `istasks` y métodos como `createTask`)
- 1.1.4. Interfaces y modelos:
    - 1.1.4.1. `Task` (id?, title, description, status)
    - 1.1.4.2. `Column` (name, tasks?)
- 1.1.5. Constantes de estado (`TASK_STATUSES`)
- 1.1.8. Tokens de inyección – `TASK_API`, `REQUEST_TASK_DATA`

### 1.2. Backend (Spring Boot)
- 1.2.1. Entidad JPA (`Task`)
- 1.2.2. Repositorio (`TaskRepository` – extiende `JpaRepository`)
- 1.2.3. DTOs de comunicación:
    - 1.2.3.1. `TaskRequestDTO` (con validaciones Jakarta Bean Validation: `@NotBlank`, `@Size`, `@Pattern`)
    - 1.2.3.2. `TaskResponseDTO` (id, title, description, status)
- 1.2.4. Servicio de negocio:
    - 1.2.4.1. Interfaz `TaskService` (operaciones CRUD usando DTOs)
    - 1.2.4.2. Implementación `TaskServiceImpl` (convierte entidades, aplica lógica)
- 1.2.5. Controlador REST (`TaskController`) – endpoints GET, POST, PUT, DELETE, manejo de `@Valid` y `ResponseEntity`
- 1.2.6. Configuración de CORS (`@CrossOrigin`)
- 1.2.7. Base de datos PostgreSQL:
    - 1.2.7.1. Contenedor Docker con PostgreSQL
    - 1.2.7.2. Base de datos `taskboard`
    - 1.2.7.3. Tipo ENUM `status_task` ('To Do', 'In Progress', 'Done')
    - 1.2.7.4. Tabla `task` creada manualmente (id SERIAL, title TEXT NOT NULL, description TEXT, status status_task NOT NULL)
- 1.2.8. Configuración de conexión en `application.properties` (driver PostgreSQL, URL JDBC, credenciales)

### 1.3. Contenerización y entorno de desarrollo
- 1.3.1. Contenedor Docker para PostgreSQL (en ejecución local)
- 1.3.2. Dockerfile para backend (multi‑etapa) – pendiente
- 1.3.3. Dockerfile para frontend (Nginx) – pendiente
- 1.3.4. Archivo `docker-compose.yml` (backend, frontend, PostgreSQL) – pendiente
- 1.3.5. Publicación de imágenes en GitHub Container Registry (o GitLab) – pendiente

### 1.4. Pruebas
- 1.4.1. Tests unitarios y de integración con JUnit – pendiente
- 1.4.2. Tests con Testcontainers (PostgreSQL real) – pendiente
- 1.4.3. Pruebas de rendimiento (k6/JMeter) – pendiente (fase 3)

### 1.5. CI/CD
- 1.5.1. Pipeline de GitHub Actions (build, test, push) – pendiente
- 1.5.2. Pipeline de GitLab CI (build, test, push) – aprendizaje complementario – pendiente
- 1.5.3. Despliegue automático a Kubernetes – pendiente

### 1.6. Orquestación y despliegue
- 1.6.1. Manifiestos Kubernetes (Deployments, Services, Ingress, ConfigMaps, Secrets) – pendiente
- 1.6.2. Volúmenes persistentes para PostgreSQL – pendiente
- 1.6.3. Helm chart o Kustomize – pendiente (fase 4)
- 1.6.4. Health checks (liveness/readiness probes) – pendiente

### 1.7. Documentación técnica y de diseño
- 1.7.1. README.md del proyecto (instrucciones de uso, despliegue)
- 1.7.2. Diseño funcional y de clases (DESIGN.md)
- 1.7.3. Plan de estudio (docs/plan-de-estudio.md)

### 1.8. Documentación de gestión (PRINCE2)
- 1.8.1. Project Brief
- 1.8.2. Business Case
- 1.8.3. Product Breakdown Structure (este documento)
- 1.8.4. Risk Register – iniciado (plantilla, se completará en Semana 4)
- 1.8.5. Quality Register – activo (comprobaciones Q01‑Q12 registradas)
- 1.8.6. Issue Register – activo 
- 1.8.7. Lessons Log – activo 
- 1.8.8. Daily Log – activo
- 1.8.9. Project Initiation Documentation (PID) – pendiente (Semana 4)
- 1.8.10. Stage Plans (5 fases) – pendiente (primero en Semana 4)
- 1.8.11. End Stage Reports (5 informes) – pendiente
- 1.8.12. End Project Report – pendiente
- 1.8.13. Project Closure Notification – pendiente

### 1.9. Portafolio y difusión
- 1.9.1. Repositorio público en GitHub
- 1.9.2. Proyecto mirror en GitLab (para aprendizaje) – pendiente

---

## 2. Estructura resumida (vista de árbol)

```
TaskBoard
├── Frontend (Angular + Bootstrap)
│   ├── BoardComponent, CreateTaskComponent
│   ├── Servicios (TasksApi, TasksServices, RequestTaskData, RequestTaskDataModalService, TaskManagementService)
│   ├── Modelos (Task, Column)
│   ├── Tokens (TASK_API, REQUEST_TASK_DATA)
│   └── Validaciones (I06)
├── Backend (Spring Boot + PostgreSQL)
│   ├── Entidad (Task), Repositorio
│   ├── DTOs (TaskRequestDTO, TaskResponseDTO)
│   ├── Servicio (TaskService, TaskServiceImpl)
│   ├── Controlador REST (CORS, ResponseEntity I07)
│   └── Base de datos (contenedor Docker PostgreSQL 16, tipo ENUM status_task, tabla task manual)
├── Contenerización (Docker Compose pendiente)
├── Pruebas (Testcontainers, JUnit, k6 – pendientes)
├── CI/CD (GitHub Actions, GitLab CI – pendientes)
├── Kubernetes (manifests, Helm – pendientes)
├── Documentación técnica (README, DESIGN)
├── Documentación PRINCE2 (13 productos)
└── Portafolio (GitHub, GitLab)
```

Este desglose cubre todos los productos del proyecto y se actualizará si se identifican nuevos entregables durante el desarrollo.
