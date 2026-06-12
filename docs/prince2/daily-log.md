# Daily Log – TaskBoard

## Fase 1 – 2 al 30 de Junio de 2026

### Resumen de actividades

- **Día 2:** Creación del proyecto Angular con Bootstrap. Maquetación del tablero Kanban estático.
- **Día 3:** Configuración del proyecto Spring Boot con Spring Web, JPA, H2.
  - Problema: @GetMapping("/search") no respondía en /api/tasks → Solución: quitar "/search"
- **Día 4:** Estudio de PRINCE2. También se creo plantillas para los documentos a realizar dentro de la metodología PRINCE2.
- **Dia 5**: Creación de la documentación necesaria del proyecto:
  - Project-brief.md: documento de arranque de PRINCE2.
- Readme.md: Explicación e indices del proyecto.
- Useful-links.md: Documento donde se detalla los enlaces de los recursos utilizados durante el proyecto.
- Conexión del frontend Angular con el backend Spring Boot.
  - Creación del servicio `TaskService` en Angular con `HttpClient`.
  - Creación de las interfaces Task y Column.
  - Configuración de CORS en el backend para permitir peticiones desde `localhost:4200`.
  - Visualización de las tareas en el taskboard.
  - Resolución de errores durante el proceso de visualización de las tares I01, I02, I03 y I04.
  - Errores detallados en Issue Register.
- **Dia 6**: Resumen de actividades:
- **Backend (Spring Boot):**
  - Añadidos endpoints `POST /api/tasks`, `PUT /api/tasks/{id}` y `DELETE /api/tasks/{id}` en `TaskController`.
  - Implementada la lógica CRUD básica: creación, actualización por ID y eliminación.
  - Se mantuvo la anotación `@CrossOrigin(origins = "http://localhost:4200")` a nivel de clase.
- **Frontend (Angular):**
  - Creado el componente standalone `CreateTask` con formulario reactivo (`FormBuilder`), campo `title`, `description` y `status` (deshabilitado con valor recibido por `@Input`).
  - Integrado el modal de ng-bootstrap para abrir `CreateTask` desde `BoardComponent` al pulsar "+ Nueva Tarea" en cada columna.
  - Configurado el servicio `TasksServices` con métodos `createTask`, `updateTask`, `deleteTask`.
  - Ajustada la interfaz `Task` (`id` opcional con `?`) y añadida la constante `TASK_STATUSES` en `shared/constants.ts`.
  - Mejorada la maquetación del tablero con clases de Bootstrap (sombras, títulos más destacados, botón por columna).
  - Implementada la distribución de tareas en columnas usando `find`; corrección del error de doble bucle y de `tittle` → `title`.
  - Forzada la detección de cambios con `ChangeDetectorRef.detectChanges()` para evitar el error `ExpressionChangedAfterItHasBeenCheckedError`.
- **Documentación PRINCE2:**
  - Actualizados `Issue Register` y `Lessons Log` con los nuevos problemas (I08–I13) y lecciones (L07–L08).
  - Registrada la petición de cambio I06 (validaciones) y I07 (respuestas HTTP en backend).
- **Aprendizaje**: implementación de modales para crear tareas".
- **Dia 7**: Resolución e implementacion de las peticiones de cambios I05 y I06 detalladas en Issue Register.
- **Dia 8**: Resolución e implementacion de la peticiones de cambio I07 detallada en Issue Register.
- **Dia 9**: Integración de principios SOLID (SRP y DIP) en el proyecto.
- En la parte del fronted se han creado los siguientes servicios para separar la lógica de negocio del componente board:
  - `TaskManagementService`
  - `RequestTaskDataModalService`
- En la parte de backend se ha creado el servicio `TaskService` para separar la lógica HTTP del controlador `TaskController` .
- Se ha creado la documentación Product Breakdown Structure y Business Case para el proyecto.
- **Dia 10**: Resumen de actividades:
  - **Diseño funcional**: Redactadas las historias de usuario y los casos de uso principales. Definido el flujo de pantallas (Board → Modal).
  - **Diseño técnico**: Creado el diagrama de contexto de Angular, Spring Boot, PostgreSQL y CI/CD. También se ha Justificado las decisiones del stack tecnológico.
  - **Diseño de clases**:
    - Backend: Añadidos los DTOs `TaskRequestDTO` y `TaskResponseDTO` al diagrama de clases, y las validaciones.
    - Frontend: Actualizado el diagrama con los servicios reales (`TasksApi`, `TasksServices`, `RequestTaskData`, `RequestTaskDataModalService`, `TaskManagementService`) y la inyección de tokens.
  - **Documentación PRINCE2**:
    - Actualizada la PBS con los nuevos componentes (DTOs, interfaces de servicio).
    - Creado el Quality Register y registradas las comprobaciones ya realizadas.
    - Incorporada la lección L10 al Lessons Log sobre la importancia del diseño documentado.
- **Dia 11**: Resumen de actividades:
  - **Corrección de errores en la documentación existente**:
    - Revisión y ajustes menores en `design.md`.
    - Actualización del diagrama de clases de Angular para reflejar los servicios reales (`TasksApi`, `RequestTaskData`, `TaskManagementService`, etc.).
  - **Creación de guía de implementación de principios SOLID**:
    - Documento de referencia interna que explica cómo se aplican SRP y DIP en Angular (servicios, tokens) y en Spring Boot (interfaces de servicio, inyección de dependencias).
    - Incluye ejemplos basados en el propio proyecto TaskBoard.
  - **Consolidación del Quality Register**:
    - Se dieron por aprobadas las comprobaciones Q06 (Documentación PRINCE2 básica) y Q07 (Documento de diseño).
- **Dia 12**: Resumen de actividades:
  - **Migración completa a PostgreSQL**:
    - Levantado contenedor Docker con PostgreSQL usando `docker run` con usuario, contraseña y base de datos `taskboard`.
    - Configurado `application.properties` con la URL JDBC, driver y credenciales.
    - Solucionado error de autenticación por un espacio en blanco en `spring.datasource.username`.
    - Creado tipo ENUM `status_task` con los valores 'To Do', 'In Progress', 'Done'.
    - Creada tabla `task` usando el tipo ENUM; la entidad JPA sigue con `String status` y Hibernate mapea automáticamente.
    - Verificada la persistencia con inserción y consulta SQL manual.
  - **Ajustes en Angular relacionados con DIP**:
    - Detectado y solucionado error `NG0201` (I11): el token `TASK_API` no estaba proveído globalmente. Se movió el provider a `app.config.ts`, permitiendo que `TaskManagementService` lo inyecte correctamente.
    - Discusión sobre múltiples implementaciones de una misma interfaz: se concluyó que la forma escalable es usar tokens diferentes para cada rol, manteniendo ambos la misma interfaz.
  - **Documentación actualizada**:
    - PBS: añadidos el contenedor Docker, la base de datos, el tipo ENUM y la configuración de conexión.
    - Issue Register: registrados y resueltos I11 e I12 .
    - Lessons Log: añadidas lecciones L12 a L15.

### Lecciones aprendidas (preliminar)

- PRINCE2.
- Conceptos básicos de estilos de Bootstrap 5.
- Redactar documentación clave al inicio del proyecto.
- Verificar convenciones de nombres en repositorios Spring Data JPA.
- Inicializar siempre arrays vacíos en componentes Angular que consumen APIs.
- Evitar iteraciones sobre datos asíncronos fuera del callback de respuesta.
- Habilitar CORS en desarrollo de forma segura y limitada.
- Verificar siempre que los nombres de los controles del formulario coincidan exactamente con los `formControlName` de la plantilla.
- El modal debe limitarse a recoger datos y cerrarse; la lógica de negocio y las peticiones HTTP deben residir en el componente que lo invoca.
- Cuando se actualizan datos fuera del ciclo normal de detección de cambios de Angular (p. ej., tras un `closed` de modal), es necesario forzar una nueva comprobación con `ChangeDetectorRef.detectChanges()` o actualizar la vista con señales reactivas.
- Integración de los principios SOLID en un proyecto real.
- Dedicar una sesión a documentar el diseño para asentar conceptos, para que sirva de guía para el resto del proyecto.
  