# ARCHITECTURE – TaskBoard

Documento de arquitectura técnica de TaskBoard. Describe la estructura del sistema, las decisiones arquitectónicas, la infraestructura y las estrategias de pruebas, seguridad y rendimiento.

---

## Índice

1. [Visión general](#1-visión-general)
2. [Diagrama de contexto](#2-diagrama-de-contexto)
3. [Arquitectura del frontend](#3-arquitectura-del-frontend)
4. [Arquitectura del backend](#4-arquitectura-del-backend)
5. [Modelo de datos](#5-modelo-de-datos)
6. [Infraestructura y despliegue](#6-infraestructura-y-despliegue)
7. [CI/CD](#7-cicd)
8. [Estrategia de pruebas](#8-estrategia-de-pruebas)
9. [Seguridad](#9-seguridad)
10. [Rendimiento](#10-rendimiento)
11. [Accesibilidad](#11-accesibilidad)
12. [Decisiones arquitectónicas (ADR)](#12-decisiones-arquitectónicas-adr)

---

## 1. Visión general

TaskBoard es una aplicación web full-stack de gestión de tareas tipo Kanban. El sistema sigue una arquitectura **cliente-servidor** con:

- **Frontend SPA** en Angular 22 (componentes standalone + signals).
- **Backend REST** en Spring Boot 4.1.0 con **arquitectura hexagonal**.
- **Base de datos** PostgreSQL 16 (con JSONB para historial).
- **Despliegue** en clúster Kubernetes ligero (**k3s**) sobre VM local.
- **GitOps** con Flux para sincronización automática.
- **CI/CD** en GitLab CI con pipeline modular.

El objetivo arquitectónico principal es mantener **separación de responsabilidades**, **testabilidad** y **despliegue reproducible**, sin sobredimensionar la complejidad para un proyecto unipersonal.

---

## 2. Diagrama de contexto

```mermaid
flowchart LR
    USER["👤 Usuario<br/>(navegador)"]
    DEV["👨‍💻 Desarrollador"]

    subgraph SYSTEM["Sistema TaskBoard"]
        FE["Frontend<br/>Angular 22"]
        BE["Backend<br/>Spring Boot"]
        DB[("PostgreSQL 16")]
        FE -->|"REST / JSON"| BE
        BE -->|"JDBC"| DB
    end

    subgraph INFRA["Infraestructura"]
        CI["GitLab CI"]
        FLUX["Flux GitOps"]
        K8S["Clúster k3s"]
        REG["Container Registry"]
    end

    USER --> FE
    DEV -->|push| CI
    CI -->|build + push| REG
    CI -->|rollout restart| K8S
    FLUX -->|apply manifests| K8S
    K8S -->|ejecuta| FE
    K8S -->|ejecuta| BE
    K8S -->|ejecuta| DB
```

**Flujo principal:**
1. El usuario interactúa con el SPA Angular.
2. El frontend consume la API REST del backend con peticiones HTTP/JSON.
3. El backend persiste y consulta datos en PostgreSQL vía JPA.
4. GitLab CI construye imágenes y las publica en el registry.
5. Flux sincroniza el clúster k3s con el repositorio Git (GitOps).
6. Kubernetes ejecuta los pods de frontend, backend y base de datos.

---

## 3. Arquitectura del frontend

### 3.1. Estructura por capas

```
frontend/src/app/
├── components/pages/          # Vistas enrutadas (lazy loading)
│   ├── tab/                   # Tablero principal
│   ├── page-charts/           # Gráficos
│   └── page-history/          # Historial
├── core/
│   ├── components/            # Componentes reutilizables
│   ├── directives/            # Directivas
│   ├── models/                # Interfaces y tipos
│   └── services/              # Servicios inyectables
└── shared/
    ├── constants/             # Constantes globales
    └── tokens/                # InjectionTokens
```

### 3.2. Patrones aplicados

| Patrón | Implementación |
|--------|----------------|
| **Componentes standalone** | Todos los componentes usan `standalone: true` |
| **Estado reactivo** | `signal()` y `computed()` en servicios y componentes |
| **Inyección por tokens** | Servicios detrás de `InjectionToken` para desacoplamiento |
| **Facade de servicios** | Servicios intermedios (`TaskManagementService`, `TagManagementService`, etc.) |
| **Directivas para lógica de UI** | `EditableDirective`, `KeyboardDragDirective` |
| **Lazy loading** | `loadComponent` en rutas (`/charts`, `/history`) |
| **Tree-shaking de dependencias** | Importación selectiva de Bootstrap y Chart.js |

### 3.3. Capas de servicios

```mermaid
flowchart TB
    subgraph PRESENTATION["Presentación"]
        BOARD["Board"]
        NAVBAR["Navbar"]
        SIDEBAR["Sidebar"]
        CHARTS["PageCharts"]
        HISTORY["PageHistory"]
    end

    subgraph FACADE["Fachada / Estado"]
        TMS["TaskManagementService"]
        HMS["HistoryManagementService"]
        TAGMS["TagManagementService"]
        THEME["ThemeService"]
        TOAST["ToastService"]
    end

    subgraph HTTP["Adaptadores HTTP"]
        TASKS["TasksServices"]
        TAGS["TagServices"]
        HIST["HistoryService"]
        EXPORT["TaskExportService"]
    end

    subgraph BACKEND["Backend REST"]
        API["/api/tasks<br/>/api/tags<br/>/api/history<br/>/api/tasks/export"]
    end

    BOARD --> TMS
    BOARD --> TAGMS
    SIDEBAR --> TMS
    NAVBAR --> TMS
    CHARTS --> TMS
    HISTORY --> HMS

    TMS --> TASKS
    TAGMS --> TAGS
    HMS --> HIST
    SIDEBAR --> EXPORT
    BOARD --> THEME

    TASKS --> API
    TAGS --> API
    HIST --> API
    EXPORT --> API
```

### 3.4. Gestión de estado

- **Estado local**: `signal()` dentro del componente cuando es específico de la vista.
- **Estado compartido**: señales en `TaskManagementService` (`istasks`, `searchTerm`, `selectedTags`, `filteredTasks`).
- **Estado derivado**: `computed()` (ej. `tasksToDoCount`, `filteredHistories`).
- **Estado persistente**: `localStorage` para el tema (`app-theme`).

### 3.5. Comunicación con el backend

- **`HttpClient`** con `withFetch()` para mejor rendimiento.
- **Cabecera `If-Match`** en PUT y DELETE con el ETag actual.
- **Respuestas tipadas**: interfaces TypeScript alineadas con los DTOs del backend.
- **Manejo de errores**: `catchError` + toasts + estados de error en componentes.

---

## 4. Arquitectura del backend

### 4.1. Arquitectura hexagonal (puertos y adaptadores)

```
backend/src/main/java/com/project2026/taskboard/
├── domain/                    # Núcleo de negocio (sin dependencias)
│   ├── models/                # Task, Tag, History, TaskSnapshot, TaskStatus
│   └── valueobject/           # HistoryActionType
├── application/               # Casos de uso
│   ├── usecases/              # Puertos de entrada (TaskUseCase, TagUseCase, etc.)
│   ├── services/              # Implementaciones (TaskServiceImpl, etc.)
│   └── config/                # WebConfig (ETags)
└── infrastructure/            # Adaptadores
    ├── adaptaters/in/         # DTOs + Mappers (entrada)
    ├── controllers/           # REST + advice (entrada)
    └── repositories/          # JPA (salida)
```

### 4.2. Flujo de una petición

```mermaid
sequenceDiagram
    participant C as Cliente HTTP
    participant CT as Controller
    participant M as Mapper
    participant UC as UseCase (puerto)
    participant S as Service (impl)
    participant R as Repository (puerto)
    participant DB as PostgreSQL

    C->>CT: POST /api/tasks
    CT->>M: toDomain(dto)
    M-->>CT: Task
    CT->>UC: createTask(Task)
    UC->>S: createTask(Task)
    S->>R: save(Task)
    R->>DB: INSERT
    DB-->>R: Task persistida
    R-->>S: Task
    S-->>UC: Task
    UC-->>CT: Task
    CT->>M: toDTO(Task)
    M-->>CT: TaskResponseDTO
    CT-->>C: 201 Created
```

### 4.3. Principios aplicados

| Principio | Cómo se aplica |
|-----------|----------------|
| **SRP** | Cada clase tiene una responsabilidad: controller (HTTP), service (negocio), repository (persistencia), mapper (conversión). |
| **OCP** | Los casos de uso se definen como interfaces y se pueden extender sin modificar los adaptadores. |
| **LSP** | Las implementaciones respetan los contratos de sus interfaces. |
| **ISP** | Interfaces pequeñas y específicas (`TaskUseCase`, `TagUseCase`, `HistoryUseCase`, `TaskExportUseCase`). |
| **DIP** | Los controladores dependen de `TaskUseCase` (interfaz), no de `TaskServiceImpl`. |

### 4.4. Control de concurrencia

- **`@Version`** en `Task` para concurrencia optimista.
- **`ShallowEtagHeaderFilter`** para generar ETags débiles en GET.
- **Validación manual de `If-Match`** en PUT y DELETE con normalización de ETags débiles.
- **`OptimisticLockException`** capturada por `GlobalExceptionHandler` → 412.

### 4.5. Manejo de excepciones

| Excepción | Código | Descripción |
|-----------|--------|-------------|
| `MethodArgumentNotValidException` | 400 | Validación de DTOs |
| `EntityNotFoundException` | 404 | Recurso no encontrado |
| `OptimisticLockException` | 412 | Conflicto de concurrencia (JPA) |
| `ResponseStatusException` | Variable | Código HTTP personalizado |
| `Exception` | 500 | Error genérico |

Todas las respuestas usan el DTO `ApiError`:

```json
{
  "timestamp": "2026-09-20T10:15:30Z",
  "status": 404,
  "error": "Resource not found",
  "path": "/api/tasks/99",
  "fieldErrors": { "error": "Task not found" }
}
```

---

## 5. Modelo de datos

### 5.1. Esquema

```mermaid
erDiagram
    TASK ||--o{ TASK_TAG : ""
    TAG ||--o{ TASK_TAG : ""
    TASK ||--o{ HISTORY : ""

    TASK {
        bigserial id PK
        text title
        text description
        enum status
        integer version
        date due_date
    }
    TAG {
        bigserial id PK
        varchar name UK
    }
    TASK_TAG {
        bigint task_id PK,FK
        bigint tag_id PK,FK
    }
    HISTORY {
        bigserial id PK
        bigint task_id FK
        text action
        timestamptz action_date
        jsonb values
    }
```

### 5.2. Decisiones de diseño de datos

| Decisión | Justificación |
|----------|---------------|
| **`version` en `task`** | Control de concurrencia optimista con `@Version`. |
| **ENUM `status_task`** | Integridad referencial y legibilidad. |
| **`task_tag` many-to-many** | Relación flexible entre tareas y etiquetas. |
| **JSONB en `history.values`** | Snapshot flexible sin necesidad de columnas adicionales. |
| **Índice `idx_history_task_id`** | Optimiza consultas del historial por tarea. |
| **`ON DELETE CASCADE`** | Limpieza automática de dependencias. |

### 5.3. Migraciones

- `init.sql` para **producción** (crea ENUM, tablas e índice).
- `schema.sql` para **tests** (se ejecuta con Testcontainers).
- **`ddl-auto=validate`** en Spring Boot: Hibernate verifica el esquema pero no lo modifica.

---

## 6. Infraestructura y despliegue

### 6.1. Contenerización

| Imagen | Base | Notas |
|--------|------|-------|
| **Backend** | `eclipse-temurin:21-jre` | Multi-etapa con Maven. Usuario no privilegiado. JAR en `/app`. |
| **Frontend** | `nginx:alpine` | Multi-etapa con Node 22 Alpine. `USER nginx`. Volumen `emptyDir` para logs. |
| **Database** | `postgres:16-alpine` | Volumen persistente + script `init.sql`. |
| **Playwright** | `mcr.microsoft.com/playwright` | Solo para pruebas E2E. |

### 6.2. Orquestación (Kubernetes)

**Namespace `default`:**

| Recurso | Réplicas | Notas |
|---------|----------|-------|
| `backend-deployment` | 3 | Probes liveness/readiness, 256-512Mi, 250-500m CPU |
| `frontend-deployment` | 3 | ConfigMaps montados, `emptyDir` para logs |
| `postgres-statefulset` | 1 | PVC 5Gi, `initContainer` con script SQL |
| `minio-deployment` | 1 | PVC 10Gi, expuesto por NodePort |
| `taskboard-ingress` | — | Traefik con `strip-api-prefix` |

**Ingress:**

| Host | Path | Backend |
|------|------|---------|
| `taskboard.local` | `/api` | `backend-service:8080` |
| `taskboard.local` | `/` | `frontend-service:80` |
| `minio.local` | `/` | `minio:9001` |

**Seguridad en pods:**
- `automountServiceAccountToken: false`
- `serviceAccountName: taskboard-sa`
- `imagePullSecrets: [regcred]`
- Límites de recursos y `ephemeral-storage`
- Sealed Secrets para credenciales

### 6.3. GitOps con Flux

```
GitLab Repo (main)
      │
      ▼
GitRepository (flux-system)
      │
      ├──► Kustomization ───► aplica ./k8s cada 10m
```

---

## 7. CI/CD

### 7.1. Pipeline modular

El archivo `.gitlab-ci.yml` incluye módulos desde `ci/`:

| Módulo | Contenido |
|--------|-----------|
| `ci/build.yml` | `backend:build`, `frontend:build` |
| `ci/test.yml` | `backend:test`, `frontend:test`, `test:e2e` |
| `ci/integration.yml` | `backend:verify-pact`, `test:etags` |
| `ci/docker.yml` | `docker:backend`, `docker:frontend` (Kaniko) |
| `ci/performance.yml` | `performance:smoke` (k6 en K8s) |
| `ci/cleanup.yml` | `clean_all_database`, `housekeeping` |

### 7.2. Características clave

- **Workflow rules**: solo MR, `main`, schedule y web.
- **`resource_group: pipeline-serial`**: serializa pipelines.
- **Kaniko**: build sin Docker daemon.
- **Docker-in-Docker**: para Testcontainers.
- **MinIO S3**: caché de `npm`, `node_modules` y `Maven`.
- **`allow_failure`** en jobs no bloqueantes.

### 7.3. Estrategia de branching

- **`main`**: rama de producción, protegida.
- **`feature/*`**: ramas de desarrollo, eliminadas tras merge.
- **Pipeline obligatorio** antes de merge.

---

## 8. Estrategia de pruebas
### 8.2. Tipos de pruebas

| Tipo | Herramienta | Ubicación | Cobertura |
|------|-------------|-----------|-----------|
| **Unitarias backend** | JUnit 5 + Mockito | `src/test/java` | ≥ 80% |
| **Integración** | Testcontainers + PostgreSQL | `src/test/java` | Repositorios |
| **Contract** | Pact + PactFlow | `pacts/` | Consumer/Provider |
| **Unitarias frontend** | Vitest + TestBed | `*.spec.ts` | ≥ 80% |
| **E2E** | Playwright | `e2e-tests/` | 5 archivos |
| **Rendimiento** | k6 | `k6-tests/` | Smoke/Load/Stress/Spike/Soak |

### 8.3. Convenciones

- **Nombre de tests**: `should_ExpectedBehavior_When_Condition`.
- **Estructura**: Arrange-Act-Assert.
- **Mocks**: `@Mock`/`@InjectMocks` en backend, `vi.fn()` en frontend.
- **Selectores E2E**: `getByRole`, `getByLabel`, `getByTestId`.

---

## 9. Seguridad

### 9.1. Capas de seguridad

| Capa | Medidas |
|------|---------|
| **Transporte** | HTTPS en producción (pendiente de certificado). |
| **Aplicación** | CSP condicional, cabeceras HTTP, validación de entrada. |
| **Autenticación** | No implementada (fuera del alcance). |
| **Datos** | Credenciales externalizadas, Sealed Secrets. |
| **Dependencias** | `resolutions`/`overrides` en `package.json`. |
| **Contenedores** | Usuario no root, imágenes mínimas. |

### 9.2. CSP

| Entorno | Política |
|---------|----------|
| **Desarrollo** | `unsafe-eval`, `unsafe-inline` (para source maps y hot-reload). |
| **Producción** | `strict-dynamic` + nonce dinámico. Sin `unsafe-*`. |

### 9.3. Cabeceras de seguridad

```
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Cross-Origin-Opener-Policy: same-origin
Referrer-Policy: strict-origin-when-cross-origin
```

---

## 10. Rendimiento

### 10.1. Optimizaciones implementadas

| Área | Técnica | Impacto |
|------|---------|---------|
| **Bundle** | PurgeCSS, importación selectiva de Bootstrap | Reduce el CSS no usado |
| **Carga** | Lazy loading de rutas (`/charts`, `/history`) | Bundle inicial más pequeño |
| **Chart.js** | Carga bajo demanda en `/charts` | No afecta a la carga inicial |
| **Caché HTTP** | `public, immutable` + `expires 1y` para assets con hash | Mejora tiempo de carga en visitas repetidas |
| **Compresión** | Gzip nivel 6 en Nginx | Reduce el tamaño de transferencia |
| **JSON** | JSONB para snapshots en `history` | Consultas rápidas con índice |

### 10.2. Pruebas de rendimiento (k6)

| Tipo | VUs | Duración | Thresholds |
|------|-----|----------|------------|
| Smoke | 5 | 30s | p95 < 200ms, fails < 1% |
| Load | 50 | 2m | p95 < 500ms, fails < 5% |
| Stress | 200 | 5m | p95 < 5s, fails < 15% |
| Spike | 500 | 10s | p95 < 1.5s |
| Soak | 30 | 30m | p95 < 800ms |

---

## 11. Accesibilidad

**Estándar**: WCAG 2.1 nivel AA.

| Criterio | Implementación |
|----------|----------------|
| **1.1.1** Contenido no textual | `aria-label` en iconos; `visually-hidden` cuando aplica |
| **1.3.1** Estructura | `<h1>`, `<h2>`, `<h3>`, `<ul>`, `<li>` con roles ARIA |
| **1.4.3** Contraste | `color-contrast()` en encabezados |
| **2.1.1** Teclado | `KeyboardDragDirective` (flechas, Espacio, Escape) |
| **2.4.3** Orden de foco | Lógico y coherente en modales |
| **2.4.7** Foco visible | Estilos de foco personalizados |
| **4.1.3** Mensajes de estado | `aria-live` para toasts y cambios de tema |

---

## 12. Decisiones arquitectónicas (ADR)

### ADR-001: Usar arquitectura hexagonal en el backend

**Contexto**: Necesidad de separar la lógica de negocio de los detalles de infraestructura.

**Decisión**: Adoptar arquitectura hexagonal con capas `domain`, `application` e `infrastructure`.

**Consecuencias**:
- ✅ Mayor testabilidad y desacoplamiento.
- ✅ Facilita cambios de infraestructura sin afectar al dominio.
- ❌ Curva de aprendizaje inicial.

---

### ADR-002: Usar Angular signals en lugar de RxJS para estado

**Contexto**: El estado reactivo puede implementarse con RxJS o con signals.

**Decisión**: Usar **signals** (`signal`, `computed`) para el estado local y compartido.

**Consecuencias**:
- ✅ Código más declarativo y sencillo.
- ✅ Detección de cambios más eficiente.
- ❌ Menos familiar para desarrolladores con background en RxJS.

---

### ADR-003: ETags con `@Version` para concurrencia

**Contexto**: Necesidad de prevenir actualizaciones conflictivas.

**Decisión**: Usar **ETags** basados en `@Version` de JPA, con validación de `If-Match`.

**Consecuencias**:
- ✅ Solución estándar HTTP.
- ✅ Compatible con caching en GET.
- ❌ Requiere que el cliente envíe `If-Match`.

---

### ADR-004: GitOps con Flux en lugar de pipelines tradicionales

**Contexto**: Cómo desplegar en Kubernetes de forma reproducible.

**Decisión**: **GitOps** con Flux, sincronizando el clúster con el repositorio.

**Consecuencias**:
- ✅ Trazabilidad total de los despliegues.
- ✅ Rollback sencillo con `git revert`.
- ✅ Menos dependencia del pipeline para desplegar.
- ❌ Añade complejidad en la curva de aprendizaje.

---

### ADR-005: k3s en VM local en lugar de cloud

**Contexto**: El proyecto originalmente planteaba migrar a AKS/GKE/EKS.

**Decisión**: Usar **k3s** en una VM local (sustituye a cloud).

**Consecuencias**:
- ✅ Sin costes.
- ✅ Entorno realista con limitaciones de recursos.
- ✅ Control total sobre la infraestructura.
- ❌ Menos fiel a un entorno cloud real (IAM, balanceadores, etc.).

---

### ADR-006: Pipeline modular en `ci/*.yml`

**Contexto**: Un único `.gitlab-ci.yml` se volvía inmanejable (>200 líneas).

**Decisión**: Dividir el pipeline en módulos por stage.

**Consecuencias**:
- ✅ Mayor legibilidad y mantenimiento.
- ✅ Facilidad para añadir/quitar jobs.
- ❌ Requiere entender la directiva `include`.

---

### ADR-007: Postgres con JSONB para historial

**Contexto**: El historial de cambios necesita almacenar snapshots de distinta estructura.

**Decisión**: Usar una columna **JSONB** en `history` para almacenar el snapshot.

**Consecuencias**:
- ✅ Flexibilidad total para añadir campos.
- ✅ Consultas con operadores JSON.
- ❌ No hay integridad referencial en el JSON.

---

### ADR-008: Traefik en lugar de NGINX Ingress Controller

**Contexto**: k3s viene con Traefik por defecto.

**Decisión**: Usar **Traefik** con middleware `strip-api-prefix`.

**Consecuencias**:
- ✅ Menos componentes que instalar.
- ✅ Configuración declarativa con `Middleware`.
- ❌ Menos conocido que NGINX en el ecosistema empresarial.

---

### ADR-009: Playwright sobre Cypress para E2E

**Contexto**: Ambos frameworks son populares.

**Decisión**: Usar **Playwright**.

**Consecuencias**:
- ✅ Mejor soporte para drag & drop (Angular CDK).
- ✅ Multi-navegador de serie.
- ✅ Contenedor oficial para CI.
- ❌ Menos comunidad que Cypress.

---

### ADR-010: MinIO como caché S3 para el runner

**Contexto**: Necesidad de caché del runner sin dependencia cloud.

**Decisión**: **MinIO** local, S3-compatible.

**Consecuencias**:
- ✅ Sin costes.
- ✅ Fácil de configurar en k3s.
- ❌ Requiere mantener el pod de MinIO.

---

*Este documento se actualizará si se producen cambios arquitectónicos significativos.*