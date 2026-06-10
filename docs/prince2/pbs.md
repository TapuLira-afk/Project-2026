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
- 1.1.6  Tokens `REQUEST_TASK_DATA` y `TASK_API` (tokens.ts)

### 1.2. Backend (Spring Boot)

- 1.2.1. Entidad JPA (`Task`)
- 1.2.2. Repositorio (`TaskRepository` – extiende `JpaRepository`)
- 1.2.3. DTOs de comunicación:
  - 1.2.3.1. `TaskRequestDTO` (con validaciones: `@NotBlank`, `@Size`, `@Pattern`)
  - 1.2.3.2. `TaskResponseDTO` (id, title, description, status)
- 1.2.4. Servicio de negocio:
  - 1.2.4.1. Interfaz `TaskService` (operaciones CRUD usando DTOs)
  - 1.2.4.2. Implementación `TaskServiceImpl` (convierte entidades, aplica lógica)
- 1.2.5. Controlador REST (`TaskController`) – endpoints GET, POST, PUT, DELETE, manejo de `@Valid` y `ResponseEntity`
- 1.2.6. Configuración de CORS (`@CrossOrigin`)
- 1.2.7. Base de datos PostgreSQL (migración desde H2) (Futura integración)
- 1.2.8. Datos de prueba (DataLoader) – solo para desarrollo

### 1.3. Contenerización y entorno de desarrollo (Futura integración)

- 1.3.1. Dockerfile para backend (multi‑etapa)
- 1.3.2. Dockerfile para frontend (Nginx)
- 1.3.3. Archivo `docker-compose.yml` (backend, frontend, PostgreSQL)
- 1.3.4. Publicación de imágenes en GitHub Container Registry (o GitLab)

### 1.4. Pruebas (Futura integración)

- 1.4.1. Tests unitarios y de integración con JUnit
- 1.4.2. Tests con Testcontainers (PostgreSQL real)
- 1.4.3. Pruebas de rendimiento (k6/JMeter) (fase 3)

### 1.5. CI/CD (Futura integración)

- 1.5.1. Pipeline de GitHub Actions (build, test, push)
- 1.5.2. Pipeline de GitLab CI (build, test, push) – aprendizaje complementario
- 1.5.3. Despliegue automático a Kubernetes

### 1.6. Orquestación y despliegue (Futura integración)

- 1.6.1. Manifiestos Kubernetes (Deployments, Services, Ingress, ConfigMaps, Secrets)
- 1.6.2. Volúmenes persistentes para PostgreSQL
- 1.6.3. Helm chart o Kustomize (fase 4)
- 1.6.4. Health checks (liveness/readiness probes)

### 1.7. Documentación técnica y de diseño

- 1.7.1. README.md del proyecto (instrucciones de uso, despliegue)
- 1.7.2. Arquitectura del sistema (ARCHITECTURE.md)
- 1.7.3. Diseño funcional y de clases (DESIGN.md)
- 1.7.4. Plan de estudio (docs/plan-de-estudio.md)

### 1.8. Documentación de gestión (PRINCE2)

- 1.8.1. Project Brief
- 1.8.2. Business Case
- 1.8.3. Product Breakdown Structure (este documento)
- 1.8.4. Risk Register (Futura integración)
- 1.8.5. Quality Register
- 1.8.6. Issue Register
- 1.8.7. Lessons Log
- 1.8.8. Daily Log
- 1.8.9. Project Initiation Documentation (PID) (Futura integración)
- 1.8.10. Stage Plans (5 fases) (Futura integración)
- 1.8.11. End Stage Reports (5 informes) (Futura integración)
- 1.8.12. End Project Report (Futura integración)
- 1.8.13. Project Closure Notification (Futura integración)

### 1.9. Portafolio y difusión

- 1.9.1. Repositorio público en GitHub
- 1.9.2. Proyecto mirror en GitLab (para aprendizaje)

---

## 2. Estructura resumida (vista de árbol)

``` Text
TaskBoard
├── Frontend (Angular + Bootstrap)
│   ├── BoardComponent, CreateTaskComponent
│   ├── Servicios: TasksApi (TasksServices), RequestTaskData (RequestTaskDataModalService), TaskManagementService
│   └── Modelos (Task, Column), constantes, validaciones
├── Backend (Spring Boot + PostgreSQL)
│   ├── Entidad (Task), repositorio
│   ├── DTOs (TaskRequestDTO, TaskResponseDTO)
│   ├── Servicio (TaskService, TaskServiceImpl)
│   ├── Controlador REST + CORS + ResponseEntity
│   └── Base de datos (PostgreSQL)
├── Contenerización (Docker + Compose)
├── Pruebas (Testcontainers, JUnit, k6)
├── CI/CD (GitHub Actions, GitLab CI)
├── Kubernetes (manifests, Helm)
├── Documentación técnica (README, ARCHITECTURE, DESIGN)
├── Documentación PRINCE2 (13 productos)
└── Portafolio (GitHub, GitLab)
```

Este desglose cubre todos los productos del proyecto y se actualizará si se identifican nuevos entregables durante el desarrollo.
