# Product Breakdown Structure – TaskBoard

Desglose jerárquico de todos los productos que entregará el proyecto.

## 1. Producto principal: Aplicación TaskBoard

### 1.1. Frontend (Angular + Bootstrap)

- 1.1.1. Componente de tablero Kanban (Board)
- 1.1.2. Componente modal de creación/edición de tareas (CreateTask)
- 1.1.3. Servicio de consumo de API (TasksServices)
- 1.1.4. Interfaces y modelos (Task, Column)
- 1.1.5. Constantes de estado (TASK_STATUSES)
- 1.1.6. Validaciones de formulario (I06)
- 1.1.7. Estilos y diseño responsive (Bootstrap 5)

### 1.2. Backend (Spring Boot)

- 1.2.1. Entidad JPA (Task)
- 1.2.2. Repositorio (TaskRepository)
- 1.2.3. Interfaz de servicio (TaskService)
- 1.2.4. Implementación de servicio (TaskServiceImpl)
- 1.2.5. Controlador REST (TaskController)
- 1.2.6. Configuración de CORS
- 1.2.7. Manejo de respuestas HTTP (ResponseEntity) (I07)
- 1.2.8. Base de datos PostgreSQL (migración desde H2)
- 1.2.9. Datos de prueba (DataLoader) – solo para desarrollo

### 1.3. Contenerización y entorno de desarrollo

- 1.3.1. Dockerfile para backend (multi‑etapa)
- 1.3.2. Dockerfile para frontend (Nginx)
- 1.3.3. Archivo docker‑compose.yml (backend, frontend, PostgreSQL)
- 1.3.4. Publicación de imágenes en GitHub Container Registry (o GitLab)

### 1.4. Pruebas

- 1.4.1. Tests unitarios y de integración con JUnit
- 1.4.2. Tests con Testcontainers (PostgreSQL real)
- 1.4.3. Pruebas de rendimiento (k6/JMeter) (fase 3)

### 1.5. CI/CD

- 1.5.1. Pipeline de GitHub Actions (build, test, push)
- 1.5.2. Pipeline de GitLab CI (build, test, push) – aprendizaje complementario
- 1.5.3. Despliegue automático a Kubernetes

### 1.6. Orquestación y despliegue

- 1.6.1. Manifiestos Kubernetes (Deployments, Services, Ingress, ConfigMaps, Secrets)
- 1.6.2. Volúmenes persistentes para PostgreSQL
- 1.6.3. Helm chart o Kustomize (fase 4)
- 1.6.4. Health checks (liveness/readiness probes)

### 1.7. Documentación técnica y de diseño

- 1.7.1. README.md del proyecto (instrucciones de uso, despliegue)
- 1.7.2. Arquitectura del sistema (ARCHITECTURE.md) – diagrama hexagonal, decisiones
- 1.7.3. Diseño funcional y de clases (DESIGN.md) – diagramas UML, casos de uso, flujo principal
- 1.7.4. Plan de estudio (docs/plan-de-estudio.md)

### 1.8. Documentación de gestión (PRINCE2)

- 1.8.1. Project Brief
- 1.8.2. Business Case
- 1.8.3. Product Breakdown Structure (este documento)
- 1.8.4. Risk Register
- 1.8.5. Quality Register
- 1.8.6. Issue Register
- 1.8.7. Lessons Log
- 1.8.8. Daily Log
- 1.8.9. Project Initiation Documentation (PID)
- 1.8.10. Stage Plans (4 fases)
- 1.8.11. End Stage Reports (4 informes)
- 1.8.12. End Project Report
- 1.8.13. Project Closure Notification

### 1.9. Portafolio y difusión

- 1.9.1. Repositorio público en GitHub
- 1.9.2. Proyecto mirror en GitLab (para aprendizaje)
- 1.9.3. Demo grabada (vídeo 3‑5 min)
- 1.9.4. Publicación en LinkedIn / portfolio personal

---

## 2. Estructura resumida (vista de árbol)

TaskBoard
├── Frontend (Angular + Bootstrap)
├── Backend (Spring Boot + PostgreSQL)
├── Contenerización (Docker + Compose)
├── Pruebas (Testcontainers, JUnit, k6)
├── CI/CD (GitHub Actions, GitLab CI)
├── Kubernetes (manifests, Helm)
├── Documentación técnica (README, ARCHITECTURE, DESIGN)
├── Documentación PRINCE2 (13 productos)
└── Portafolio (GitHub, GitLab, demo)

Este desglose cubre todos los productos del proyecto y se actualizará si se identifican nuevos entregables durante el desarrollo.
