# TaskBoard

![Status](https://img.shields.io/badge/status-proyecto%20finalizado-brightgreen)
![Angular](https://img.shields.io/badge/Angular-21-dd0031?logo=angular)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1.0-brightgreen?logo=springboot)
![Java](https://img.shields.io/badge/Java-21-orange)
![SASS](https://img.shields.io/badge/SASS-customized-CC6699?logo=sass)
![Docker](https://img.shields.io/badge/Docker-ready-blue?logo=docker)
![GitLab CI](https://img.shields.io/badge/CI%2FCD-GitLab%20CI-orange?logo=gitlab)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue?logo=postgresql)
![Kubernetes](https://img.shields.io/badge/Kubernetes-deployed-blue?logo=kubernetes)
![OpenAPI](https://img.shields.io/badge/OpenAPI-3.1-6BA539?logo=openapiinitiative)
![PRINCE2](https://img.shields.io/badge/Metodolog%C3%ADa-PRINCE2-purple)
![Bootstrap Icons](https://img.shields.io/badge/Icons-Bootstrap%20Icons-blueviolet?logo=bootstrap)
![Playwright](https://img.shields.io/badge/E2E-Playwright-2EAD33?logo=playwright)
![K6](https://img.shields.io/badge/Load%20Testing-K6-7D64FF?logo=k6)
![ETags](https://img.shields.io/badge/Concurrencia-ETags-important)
![Accesibilidad](https://img.shields.io/badge/Accesibilidad-WCAG%20AA-success)
![Dark Mode](https://img.shields.io/badge/Dark%20Mode-soporte-1a1a2e?logo=githubdark)
![Charts](https://img.shields.io/badge/Charts-Chart.js-FF6384?logo=chartdotjs)
![License](https://img.shields.io/badge/license-MIT-green)

Aplicación web de gestión de tareas tipo Kanban, desarrollada como proyecto de aprendizaje full‑stack con enfoque profesional.

---

## 🎯 Objetivo

TaskBoard es un proyecto de aprendizaje que integra un stack tecnológico con una metodología de gestión de proyectos real (PRINCE2). Permite crear, visualizar, editar, etiquetar, mover tareas entre columnas, consultar un historial completo de cambios, exportar datos, visualizar estadísticas gráficas y ejecutar pruebas de rendimiento, mientras se aplican buenas prácticas de arquitectura, testing, contenerización, despliegue continuo, accesibilidad y seguridad.

---

## 🧰 Stack tecnológico

| Capa                              | Tecnología                                                                                                                                                                                                                                               |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend**                      | [Angular 21](https://angular.io), [Bootstrap 5](https://getbootstrap.com), [Bootstrap Icons](https://icons.getbootstrap.com), [SASS](https://sass-lang.com), [Chart.js](https://www.chartjs.org/) + [ng2-charts](https://valor-software.com/ng2-charts/) |
| **Backend**                       | [Spring Boot 4.1.0](https://spring.io/projects/spring-boot), Java 21, Spring Data JPA, MapStruct, Lombok                                                                                                                                                 |
| **Documentación API**             | [OpenAPI 3.1](https://swagger.io/specification/), [SpringDoc OpenAPI](https://springdoc.org/), [Scalar](https://scalar.com/)                                                                                                                             |
| **Base de datos**                 | [PostgreSQL 16](https://www.postgresql.org)                                                                                                                                                                                                              |
| **Pruebas unitarias/integración** | [Testcontainers](https://testcontainers.com), JUnit 5, Mockito, [Vitest](https://vitest.dev)                                                                                                                                                             |
| **Pruebas E2E**                   | [Playwright](https://playwright.dev)                                                                                                                                                                                                                     |
| **Pruebas de rendimiento**        | [k6](https://grafana.com/oss/k6/)                                                                                                                                                                                                                        |
| **Contenerización**               | [Docker](https://docker.com), Docker Compose                                                                                                                                                                                                             |
| **Orquestación**                  | [Kubernetes](https://kubernetes.io) (k3s en VM local)                                                                                                                                                                                                    |
| **CI/CD**                         | [GitLab CI](https://docs.gitlab.com/ee/ci/)                                                                                                                                                                                                              |
| **GitOps**                        | [Flux](https://fluxcd.io), [Helm](https://helm.sh), [Kustomize](https://kustomize.io)                                                                                                                                                                    |
| **Ingress**                       | [Traefik](https://traefik.io/) con middleware                                                                                                                                                                                                            |
| **Análisis estático**             | [SonarQube](https://www.sonarqube.org) / [SonarCloud](https://sonarcloud.io)                                                                                                                                                                             |
| **Caché de CI/CD**                | [MinIO](https://min.io) (S3-compatible, para runner de GitLab)                                                                                                                                                                                           |
| **Gestión**                       | [PRINCE2](https://www.axelos.com/certifications/prince2) (adaptado a proyecto unipersonal)                                                                                                                                                               |

---

## 📚 Documentación de la API

La API REST del backend está completamente documentada con **OpenAPI 3.1** usando **SpringDoc** y **Scalar**.

### Acceso a la documentación

- **Interfaz interactiva (Scalar)**: `http://localhost:8080/scalar`
- **Especificación OpenAPI (JSON)**: `http://localhost:8080/api-docs`

### Documentación estática

| Documento | Ubicación |
|-----------|-----------|
| **Especificación OpenAPI** | [`api-taskboard/api-taskboard.json`](api-taskboard/api-taskboard.json) |
| **Documentación en Markdown** | [`api-taskboard/documentacion-api-taskboard.md`](api-taskboard/documentacion-api-taskboard.md) |

### Endpoints principales

| Recurso         | Endpoints                                                                                                       |
| --------------- | --------------------------------------------------------------------------------------------------------------- |
| **Tareas**      | `GET/POST /api/tasks`, `GET/PUT/DELETE /api/tasks/{id}`                                                         |
| **Etiquetas**   | `GET/POST /api/tags`, `POST /api/tags/get-or-create`, `GET/DELETE /api/tags/{tagName}`                          |
| **Historial**   | `GET/POST /api/history`, `DELETE /api/history`, `DELETE /api/history/{id}`, `DELETE /api/history/task/{taskId}` |
| **Exportación** | `GET /api/tasks/export/all`, `GET /api/tasks/export/status`, `GET /api/tasks/export/{id}`                       |


---

## 🏗️ Arquitectura

### Backend (Spring Boot)

```mermaid
classDiagram
    %% =============================================
    %%  DOMINIO
    %% =============================================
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
        +Tag(name)
    }
    class TaskStatus {
        <<enum>>
        TODO
        IN_PROGRESS
        DONE
        +getValue()
        +fromValue(String)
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
        +getDisplayName()
        +getMessageWithTag(String)
    }

    %% =============================================
    %%  CASOS DE USO (puertos de entrada)
    %% =============================================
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

    %% =============================================
    %%  SERVICIOS (implementaciones)
    %% =============================================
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

    %% =============================================
    %%  REPOSITORIOS (puertos de salida)
    %% =============================================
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

    %% =============================================
    %%  CONTROLADORES
    %% =============================================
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
        +exportTaskById(Long) ResponseEntity~byte[]~
        +exportTasksByStatus(String) ResponseEntity~byte[]~
    }

    %% =============================================
    %%  DTOS
    %% =============================================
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

    %% =============================================
    %%  MAPEADORES (MapStruct)
    %% =============================================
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

    %% =============================================
    %%  MANEJO DE EXCEPCIONES Y VALIDACIÓN
    %% =============================================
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

    %% =============================================
    %%  CONFIGURACIÓN
    %% =============================================
    class WebConfig {
        +shallowEtagHeaderFilter() Filter
    }
    class TaskboardApplication {
        +main(String[])
    }

    %% =============================================
    %%  RELACIONES
    %% =============================================

    %% Implementación de casos de uso
    TaskServiceImpl ..|> TaskUseCase
    TagService ..|> TagUseCase
    HistoryService ..|> HistoryUseCase
    TaskExportService ..|> TaskExportUseCase

    %% Dependencias de servicios
    TaskServiceImpl --> TaskRepository : usa
    TaskServiceImpl --> TagService : usa
    TagService --> TagRepository : usa
    HistoryService --> HistoryRepository : usa
    TaskExportService --> TaskRepository : usa

    %% Dependencias de controladores
    TaskController --> TaskUseCase : usa
    TaskController --> TaskRestMapper : usa
    TagController --> TagUseCase : usa
    TagController --> TagRestMapper : usa
    HistoryController --> HistoryUseCase : usa
    HistoryController --> HistoryRestMapper : usa
    TaskExportController --> TaskExportUseCase : usa

    %% Relaciones de composición (modelo)
    Task *-- TaskStatus : usa
    Task *-- Tag : contiene (ManyToMany)
    History *-- TaskSnapshot : contiene

    %% Mapeadores con DTOs
    TaskRestMapper ..> TaskRequestDTO : convierte
    TaskRestMapper ..> TaskResponseDTO : convierte
    TagRestMapper ..> TagRequestDTO : convierte
    TagRestMapper ..> TagResponseDTO : convierte
    HistoryRestMapper ..> HistoryRequestDto : convierte
    HistoryRestMapper ..> HistoryResponseDTO : convierte

    %% Manejador de excepciones usa ApiError
    GlobalExceptionHandler --> ApiError : construye

    %% Validación
    ValidTaskStatus --> TaskStatusValidator : usa

    %% Configuración
    WebConfig ..> TaskboardApplication : configura
```

---

### Frontend (Angular) 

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

---

### Kubernetes

Manifiestos en `k8s/` gestionados con **Kustomize** y sincronizados con **Flux**:

- `backend-deployment.yaml` y `backend-service.yaml` (3 réplicas, probes, recursos).
- `frontend-deployment.yaml` y `frontend-service.yaml` (3 réplicas, ConfigMaps, volumen `emptyDir` para logs).
- `frontend-configmap.yaml` con configuración Nginx (caché, CSP, proxy).
- `frontend-angular-config.yaml` con `config.js` para Angular.
- `postgres-statefulset.yaml`, `postgres-service.yaml`, `postgres-pvc.yaml`, `postgres-init-scripts.yaml`, `sealed-postgres-secret.yaml`.
- `minio-deployment.yaml`, `minio-service.yaml`, `minio-nodeport.yaml`, `minio-pvc.yaml`, `minio-sealed-secret.yaml`.
- `taskboard-ingress.yaml` y `traefik-middleware.yaml`.
- `gitlab-helm-repository.yaml` y `gitlab-agent-helm-release.yaml`.
- `gitlab-runner-role.yaml`, `gitlab-runner-rolebinding.yaml`, `role.yaml`, `role-binding.yaml`, `role-binding-agent.yaml`, `sa.yaml`.
- `flux-system/gotk-components.yaml`, `gotk-sync.yaml`, `kustomization.yaml`.
- `k6-smoke-test.yaml` para pruebas de rendimiento en el clúster (pod con `automountServiceAccountToken: false`, límites de CPU/memoria y `ephemeral-storage`).
- Nota: los secretos de PostgreSQL **ya no se versionan** en texto plano; solo existen los `sealed-postgres-secret.yaml` / `minio-sealed-secret.yaml` cifrados con Sealed Secrets.
- `values.yaml` para el GitLab Runner con executor Kubernetes y caché S3 (MinIO).

---

### K6 (Pruebas de rendimiento)

Estructura en `k6-tests/`:

```
k6-tests/
├── config/
│   └── config.js          # Configuración central (URL, umbrales, etapas)
├── lib/
│   ├── testUtils.js       # Utilidades (validación, checks, stagesGenerator)
│   └── reportGenerator.js # Generador de informes MD/CSV/HTML
├── tests/
│   └── test.js            # Script único de pruebas CRUD
├── package.json
├── results.json           # Resultado de la última ejecución (generado)
└── README.md
```

**Tipos de prueba disponibles:**

| Tipo | VUs | Duración | P95 máximo |
|------|-----|----------|------------|
| Smoke | 5 | 30s | 200ms |
| Load | 50 | 2m | 500ms |
| Stress | 200 | 5m | 5s |
| Spike | 500 | 10s | 1.5s |
| Soak | 30 | 30m | 800ms |
### Pruebas de rendimiento con k6

```bash
cd k6-tests
npm run test:smoke
npm run test:load
npm run test:all
```

---

## 🚀 Ejecución rápida

### Docker Compose

```bash
# Clonar el repositorio
git clone https://github.com/TapuLira-afk/Project-2026.git
cd Project-2026

# Exportar variables necesarias
export POSTGRES_PASSWORD=12345678

# Levantar el stack
docker compose up -d --build
```

El `docker-compose.yml` incluye:
- **backend**: Spring Boot en puerto `8080`, conectado a `database`.
- **database**: PostgreSQL 16 con volumen `pgdata` y script `init.sql`.
- **frontend**: Angular servido con Nginx en puerto `4201`.
- **playwright**: contenedor con Playwright para pruebas E2E (`BASE_URL=http://frontend:80`, `API_URL=http://backend:8080`).

Con el stack levantado:

- **Frontend**: `http://localhost:4201`
- **API REST**: `http://localhost:8080/api/tasks`
- **Documentación de la API (Scalar)**: `http://localhost:8080/scalar`

### Kubernetes

```bash
kubectl apply -k k8s/
# o con Flux sincronizado automáticamente
flux reconcile kustomization flux-system
```

Acceso en `http://taskboard.local` (requiere configurar `/etc/hosts`).

---

## 📁 Estructura del proyecto

```
Project-2026/
├── api-taskboard/                                # Documentación de la API
│   ├── api-taskboard.json
│   └── documentacion-api-taskboard.md
├── backend/
│   └── taskboard/
│       ├── pom.xml
│       ├── dockerfile
│       └── src/
│           ├── main/
│           │   ├── java/com/project2026/taskboard/
│           │   │   ├── application/
│           │   │   │   ├── config/               # WebConfig (ETags)
│           │   │   │   ├── services/             # TaskServiceImpl, TagService, HistoryService, TaskExportService
│           │   │   │   └── usecases/             # TaskUseCase, TagUseCase, HistoryUseCase, TaskExportUseCase
│           │   │   ├── domain/
│           │   │   │   ├── models/               # Task, Tag, History, TaskSnapshot, TaskStatus
│           │   │   │   └── valueobject/          # HistoryActionType
│           │   │   └── infraestructure/
│           │   │       ├── adaptaters/in/        # DTOs + Mappers (MapStruct)
│           │   │       ├── controllers/          # TaskController, TagController, HistoryController, TaskExportController
│           │   │       │   └── advice/           # GlobalExceptionHandler, ValidTaskStatus, TaskStatusValidator
│           │   │       └── repositories/         # TaskRepository, TagRepository, HistoryRepository
│           │   └── resources/
│           │       ├── application.properties
│           │       ├── application-test-github.properties
│           │       ├── application-test-gitlab.properties
│           │       └── init.sql
│           └── test/                             # Pruebas unitarias, integración y contrato
├── frontend/
│   ├── angular.json
│   ├── dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── playwright.config.ts
│   ├── postcss.config.js
│   ├── proxy.conf.json
│   ├── public/favicon.ico
│   ├── robots.txt
│   ├── llms.txt
│   ├── pacts/                                    # Contratos Pact (consumer Angular)
│   │   └── app-angular-api-spring-boot.json
│   ├── e2e-tests/                                # Pruebas E2E (Playwright)
│   ├── vite.config.mts
│   └── src/
│   │   ├── app/
│   │   │   ├── app.config.ts / app.config.server.ts
│   │   │   ├── app.routes.ts / app.routes.server.ts
│   │   │   ├── app.html / app.ts / app.scss
│   │   │   ├── components/pages/
│   │   │   │   ├── tab/
│   │   │   │   ├── page-charts/
│   │   │   │   └── page-history/
│   │   │   ├── core/
│   │   │   │   ├── components/                   # Board, CreateTask, Navbar, Sidebar, etc.
│   │   │   │   ├── directives/                   # EditableDirective, KeyboardDragDirective
│   │   │   │   ├── models/                       # Task, Tag, TaskHistory, TaskSnapshot, etc.
│   │   │   │   └── services/                     # Todos los servicios
│   │   │   └── shared/
│   │   │       ├── constants/                    # TASK_STATUSES, HISTORY_ACTIONS, SEARCH_TYPE, etc.
│   │   │       └── tokens/                       # Tokens de inyección
│   │   ├── assets/index.png
│   │   ├── index.html
│   │   ├── main.ts / main.server.ts / server.ts
│   │   ├── styles/
│   │   │   ├── _variables.scss
│   │   │   └── _variables-dark.scss
│   │   ├── styles.scss
│   │   └── test-setup.ts
├── k6-tests/                                     # Pruebas de rendimiento
├── k8s/                                          # Manifiestos Kubernetes (Kustomize + Flux)
├── ci/                                           # Jobs modulares de GitLab CI
├── docs/
│   ├── docs-project/                             # Documentación del proyecto y seguimiento semanal
│   ├── prince2/                                  # Gestión del proyecto (PRINCE2)
│   └── resources/
│       ├── guides/                               # Guías técnicas
│       └── useful-links.md
├── .github/workflows/ci.yml                      # GitHub Actions (build + test del backend)
├── .gitlab-ci.yml                                # Pipeline GitLab CI (básico: build + test)
├── docker-compose.yml
├── README.md
└── LICENSE
```

---

## 📅 Plan de aprendizaje

El desarrollo sigue un [plan de estudio de 20 semanas](<docs/docs-project/Documentacion del proyecto.md>).

**Fases del proyecto:**

1. **Fase 1 (Semanas 1‑4):** Fundamentos y primera versión funcional 
2. **Fase 2 (Semanas 5‑8):** Docker, arquitectura hexagonal, Testcontainers, CI/CD con GitLab 
3. **Fase 3 (Semanas 9‑12):** Kubernetes, despliegue continuo, GitOps, mejoras visuales 
4. **Fase 4 (Semanas 13‑16):** Seguridad, infraestructura como código, documentación técnica 
5. **Fase 5 (Semanas 17‑20):** Extensiones, consolidación y cierre 

> [Contenido de las semanas.](docs/docs-project/semanas)

---

## 🧪 Pruebas y CI/CD

### Pipeline GitLab CI

> ⚠️ **Estado actual**: el `.gitlab-ci.yml` de la raíz contiene un pipeline **básico** (stages `build` y `test`: compilación del backend y prueba/smoke contra PostgreSQL como servicio) y **no incluye** los archivos modulares de `ci/` descritos a continuación. Para activar el pipeline modular hay que añadir un bloque `include:` en el `.gitlab-ci.yml` con los ficheros de `ci/`.
>
> El repositorio incluye además un workflow de **GitHub Actions** (`.github/workflows/ci.yml`) que compila el backend (`build-backend`) y lo prueba contra un servicio PostgreSQL (`test-backend`) en pushes y PRs a `main`. Las actions están pineadas a SHA completo (`actions/checkout`, `actions/setup-java`, `actions/setup-node`, `peaceiris/actions-gh-pages`) y `npm ci` se ejecuta con `--ignore-scripts`.
>
> El análisis estático en SonarCloud se rige por `sonar-project.properties` (exclusiones de archivos generados como `k8s/flux-system/gotk-components.yaml` y `playwright-report/`, así como `node_modules/`, `dist/`, `test-results/` y `e2e-tests/`).

Stages del pipeline modular: `build`, `test`, `integration`, `docker`, `performance`, `cleanup`.

- Ejecuta en Merge Requests, rama `main`, schedules y disparos manuales.
- **Workflow rules** para evitar ejecuciones innecesarias.
- **Resource group** (`pipeline-serial`) para serializar pipelines.
- **Kaniko** para construir imágenes sin Docker daemon.
- **Docker-in-Docker** para Testcontainers.
- **MinIO S3** como caché del runner.
- **clean_all_database** para limpiar el contenido de la base de datos (ejecución manual).
- Exclusión de `ContractVerificationTest` en `backend:test` (se ejecuta solo en `backend:verify-pact`).

### Pruebas E2E con Playwright

Organizadas por áreas funcionales:

| Archivo | Cobertura |
|---------|-----------|
| `additional-features.spec.ts` | Estados vacíos, validación de fecha, exportación, historial, teclado |
| `filters-navigation.spec.ts` | Filtro por etiqueta, gráficos, contador, cambio de tema |
| `sidebar.spec.ts` | Apertura/cierre, limpieza de tareas terminadas |
| `task-creation.spec.ts` | Creación, búsqueda, validaciones, `dueDate` |
| `task-movement.spec.ts` | Movimiento entre columnas con drag & drop |

### Pruebas de contrato (Pact)

- Consumer Angular (`tasks-service.pact.spec.ts`) con `lastValueFrom` para respuestas 204.
- Provider Spring Boot (`ContractVerificationTest`) con `@PactBroker` y `HttpTestTarget`.
- Contratos en `frontend/pacts/app-angular-api-spring-boot.json`.

### Cobertura de código

- **Backend**: JaCoCo (excluye `TaskboardApplication.class`, `config`, `dto`).
- **Frontend**: Vitest con umbral del 80%.

---
## 🔷 CI/CD – Pipeline modular en GitLab

El pipeline está **modularizado** en archivos dentro de `ci/`, pensados para importarse desde el `.gitlab-ci.yml` principal mediante `include` (ver nota sobre el estado actual del `.gitlab-ci.yml` raíz).

```
ci/
├── build.yml         # Compilación de backend y frontend
├── test.yml          # Pruebas unitarias (Vitest) y smoke tests
├── integration.yml   # Verificación de contratos (Pact) y Testcontainers
├── docker.yml        # Construcción y publicación de imágenes (Kaniko)
├── performance.yml   # Pruebas de carga con k6
└── cleanup.yml       # Limpieza de BD, pods huérfanos y caché MinIO
```

#### Flujo del pipeline
```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#ffffff', 'edgeLabelBackground':'#ffffff' }}}%%
flowchart TD
  Inicio([Inicio del pipeline]) --> WF{Workflow rules}
  WF -- "MR / main / schedule / web" --> BuildStage
  WF -- "otro" --> NoEjecutar[Pipeline no se ejecuta]
  subgraph BuildStage[Stage: build]
    BB[backend:build<br/>maven:3.9.9<br/>mvn clean package -DskipTests]
    FB[frontend:build<br/>node:22-alpine<br/>npm run build --configuration=production]
  end
  subgraph TestStage[Stage: test]
    BT[backend:test<br/>mvn clean verify -Dtest='!ContractVerificationTest']
    FT[frontend:test<br/>npm run test:ci]
    E2E[test:e2e<br/>Playwright]
  end
  subgraph DockerStage[Stage: docker]
    DB[docker:backend<br/>Kaniko]
    DF[docker:frontend<br/>Kaniko]
  end
  subgraph IntegrationStage[Stage: integration]
    FP[frontend:publish-pact]
    BV[backend:verify-pact]
  end
  subgraph PerformanceStage[Stage: performance]
    PS[performance:smoke<br/>manual / allow_failure: true]
  end
  subgraph CleanupStage[Stage: cleanup]
    CDB[clean_all_database<br/>manual / blocking]
    CDP[clean_dead_pods<br/>manual / blocking]
    CC[clean_cache<br/>manual / blocking]
  end
  %% Dependencias declaradas con needs
  BB --> BT
  BB --> DB
  FB --> FT
  FB --> DF
  FT -.->|needs opcional| FP
  FP --> BV
  %% test:e2e no tiene needs: espera a que termine el stage build
  BB --> E2E
  FB --> E2E
  %% performance y cleanup no tienen needs: esperan stages previos y son manuales
  BV --> PS
  BV --> CDB
  BV --> CDP
  BV --> CC
  %% Estilos por tipo de job
  classDef build fill:#e3f2fd,stroke:#1565c0,stroke-width:2px,color:#000;
  classDef test fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px,color:#000;
  classDef docker fill:#fff3e0,stroke:#ef6c00,stroke-width:2px,color:#000;
  classDef integration fill:#f3e5f5,stroke:#6a1b9a,stroke-width:2px,color:#000;
  classDef performance fill:#ffebee,stroke:#c62828,stroke-width:2px,color:#000;
  classDef cleanup fill:#eceff1,stroke:#455a64,stroke-width:2px,color:#000;
  classDef manual fill:#fffde7,stroke:#f9a825,stroke-width:2px,stroke-dasharray: 5 5,color:#000;
  class BB,FB build;
  class BT,FT,E2E test;
  class DB,DF docker;
  class FP,BV integration;
  class PS performance;
  class CDB,CDP,CC cleanup;
  class PS,CDB,CDP,CC manual;
```

### Leyenda

| Símbolo | Significado |
|---------|-------------|
| `-->` | Dependencia `needs:` explícita (bloqueante) |
| `-.->` | Dependencia lógica (no bloqueante o implícita por stage) |
| `allow_failure` | El job puede fallar sin bloquear el pipeline |
| `when: always` | El job se ejecuta aunque fallen jobs anteriores |
| `when: manual` | El job requiere aprobación manual |
| `rules: main` | Solo se ejecuta en la rama `main` |
| `optional` | `needs` con `optional: true` (no falla si el job no existe) |

### Etapas y jobs

| Stage | Job | Descripción |
|-------|-----|-------------|
| **build** | `backend:build` | `mvn clean package -DskipTests` con Maven + Temurin 21 |
| **build** | `frontend:build` | `npm ci` + `npm run build --configuration=production` con Node 22 Alpine |
| **test** | `backend:test` | `mvn clean verify -Dtest='!ContractVerificationTest'` con Testcontainers + Docker-in-Docker |
| **test** | `frontend:test` | `npm run test:ci` (Vitest, `allow_failure: true`) |
| **test** | `test:e2e` | `npx playwright test` en contenedor Playwright (`allow_failure: true`) |
| **docker** | `docker:backend` | Kaniko build backend con `--cache-ttl=336h` |
| **docker** | `docker:frontend` | Kaniko build frontend con `--cache-ttl=336h` |
| **integration** | `frontend:publish-pact` | `pact-broker publish ./pacts/` |
| **integration** | `backend:verify-pact` | `ContractVerificationTest` con Pact Broker |
| **performance** | `performance:smoke` | k6 (`manual`, `allow_failure: true`) contra `backend-service.default.svc.cluster.local:8080/api` |
| **cleanup** | `clean_all_database` | `TRUNCATE TABLE history, task_tag, tag, task RESTART IDENTITY CASCADE` (`manual`, blocking) |
| **cleanup** | `clean_dead_pods` | Elimina pods en estado `Failed`/`Succeeded` del namespace `default` (`manual`, blocking) |
| **cleanup** | `clean_cache` | Limpia el bucket `gitlab-cache` en MinIO con `mc rm --recursive --force` (`manual`, blocking) |

### Características del pipeline

- **Workflow rules**: solo se ejecuta en MR, `main`, schedules y disparos manuales.
- **Resource group** (`pipeline-serial`): serializa pipelines para evitar conflictos.
- **Caché S3 con MinIO**: `npm`, `node_modules` y `Maven` se cachean en MinIO.
- **Kaniko**: construcción de imágenes sin Docker daemon (más seguro y rápido).
- **Docker-in-Docker**: para Testcontainers con `TESTCONTAINERS_RYUK_DISABLED=true`.
- **Housekeeping manual**: limpieza del clúster (`clean_dead_pods`) y caché MinIO (`clean_cache`) bajo demanda.
- **Exclusión de tests de contrato** en `backend:test` (solo se ejecutan en `integration`).
- **allow_failure** en jobs no bloqueantes (`frontend:test`, `test:e2e`, `performance:smoke`).

### Estructura del runner GitLab (Kubernetes executor)

El runner se despliega vía Helm (`values.yaml`) con:

- **Executor**: Kubernetes con `taskboard-sa` como ServiceAccount.
- **Host alias**: `taskboard.local` → IP de la VM (para acceder al Ingress desde el runner).
- **Recursos por pod de job**: `cpu_request=300m`, `cpu_limit=2`, `memory_request=256Mi`, `memory_limit=2Gi`.
- **Caché S3**: apunta a MinIO vía `NodePort 30900` con bucket `gitlab-cache`.
- **Tolerancias** para el nodo master de k3s y `dns_policy: ClusterFirst`.

---
## ☸️ Kubernetes

El proyecto se despliega en un clúster **k3s** (Kubernetes ligero) sobre una máquina virtual local con Ubuntu Server. Los manifiestos se gestionan con **Kustomize** (path `./k8s`) y se sincronizan automáticamente con **Flux** (GitOps).

### Arquitectura del clúster

```mermaid
flowchart TB
    DEV["👨‍💻 Usuario"] -->|"taskboard.local"| ING["🚦 Traefik Ingress"]

    ING -->|"/api → strip-prefix"| BE["backend-service:8080"]
    ING -->|"/"| FE["frontend-service:80"]
    ING -->|"minio.local"| MINIO["minio:9001 (console)"]

    subgraph CLUSTER["🖥️ k3s (VM Ubuntu Server)"]
        subgraph DEFAULT["namespace: default"]
            BE_D["backend-deployment<br/>3 réplicas"] --> BE
            FE_D["frontend-deployment<br/>3 réplicas"] --> FE
            PG["postgres-statefulset<br/>1 réplica + PVC 5Gi"]
            MINIO_D["minio-deployment<br/>1 réplica + PVC 10Gi"] --> MINIO
            MINIO_D -->|NodePort 30900| S3["S3 API :9000"]
            K6["k6-smoke-test<br/>(Job · NO gestionado por Flux)"]
        end

        subgraph FLUX["namespace: flux-system"]
            GR["GitRepository<br/>ssh://git@gitlab.com/.../Project-2026"] --> K["Kustomization<br/>path: ./k8s · 10m"]
            HR["HelmRepository gitlab"] --> HRel["HelmRelease gitlab-agent"]
        end

        RUNNER["gitlab-runner<br/>(executor: kubernetes, SA taskboard-sa)"]
        AGENT["gitlab-agent<br/>(Helm chart)"]
    end

    FLUX -->|"pull + apply"| REPO["📚 GitLab Repo"]
    RUNNER -->|"cache S3 vía NodePort"| S3
```

### Recursos desplegados

| Namespace         | Recursos                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **default**       | `backend-deployment` (3 pods), `frontend-deployment` (3 pods), `postgres-statefulset` (1 pod), `minio-deployment` (1 pod), **5 Services** (`backend`, `frontend`, `postgres`, `minio`, `minio-nodeport`), **3 ConfigMaps** (`frontend-configmap`, `frontend-angular-config`, `postgres-init-scripts`), **3 Secrets** (`postgres-secret`, `minio-secret`, `regcred`), **2 PVCs** (`postgres-pvc` 5Gi, `minio-pvc` 10Gi), **1 Ingress**, **1 Middleware Traefik**, **6 objetos RBAC** (1 SA, 2 Roles, 3 RoleBindings) |
| **flux-system**   | `GitRepository`, `Kustomization`, `HelmRepository`, `HelmRelease`                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **gitlab-agent**  | `gitlab-agent` (Helm)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **gitlab-runner** | `gitlab-runner` (Helm, executor Kubernetes)                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

> ⚠️ `k6-smoke-test.yaml` existe en el repo pero **no está listado en `kustomization.yaml`**, por lo que Flux no lo aplica. Debe aplicarse manualmente (`kubectl apply -f k6-smoke-test.yaml`) o moverlo al `kustomization.yaml`.

### Componentes clave

- **Ingress (Traefik)** — `taskboard.local` enruta `/api` al backend con el middleware `strip-api-prefix@kubernetescrd` y `/` al frontend. `minio.local` expone la **consola** de MinIO (`:9001`).
- **Backend** — Spring Boot con 3 réplicas, `imagePullSecrets: regcred`, `serviceAccountName: taskboard-sa`, `automountServiceAccountToken: false`. Probes en `/actuator/health/{liveness,readiness}`. Credenciales de BD desde `postgres-secret`.
- **Frontend** — Nginx con 3 réplicas. Monta `frontend-configmap` → `/etc/nginx/conf.d/default.conf` (subPath), `frontend-angular-config` → `/usr/share/nginx/html/assets/config` y `emptyDir` → `/var/log/nginx`.
- **PostgreSQL** — StatefulSet con PVC de 5Gi. El ConfigMap `postgres-init-scripts` se monta en `/docker-entrypoint-initdb.d/01-schema.sql`; el entrypoint de la imagen `postgres:16-alpine` lo ejecuta **solo la primera vez** (no es un `initContainer`).
- **MinIO** — S3-compatible con PVC de 10Gi. `ClusterIP minio` para uso interno + `NodePort minio-nodeport` en `30900` (API S3) y `30901` (consola). Usado como **caché del runner**; no interviene en Flux Image Automation.
- **Secrets** — `postgres-secret` y `minio-secret` se generan descifrando `sealed-postgres-secret.yaml` y `minio-sealed-secret.yaml` con **Sealed Secrets** (requiere el controller `sealed-secrets-controller` instalado, dependencia externa). `regcred` se crea fuera del repo (vía `kubectl`/CI) para autenticación con GitLab Registry.
- **RBAC** — `taskboard-sa` acumula permisos de dos roles: `taskboard-role` (get/list de pods, services, configmaps, deployments, secrets) y `gitlab-runner-role` (CRUD sobre pods, pods/exec, pods/attach, pods/log, secrets, configmaps, services). El `gitlab-agent` en `gitlab-agent` se enlaza con `taskboard-role` vía `taskboard-agent-binding`.
- **GitOps (Flux)** — El `GitRepository flux-system` apunta a `ssh://git@gitlab.com/TapuLira-afk/Project-2026` (rama `main`, intervalo 1m) usando el secret `flux-system`. La `Kustomization flux-system` aplica `./k8s` cada 10 minutos con `prune: true`. El `HelmRelease gitlab-agent` se reconcilia contra el `HelmRepository gitlab`.
- **GitLab Runner** — Desplegado por Helm, executor Kubernetes, `service_account: taskboard-sa` (namespace `default`). Host alias `taskboard.local → 192.168.1.14`. Caché S3 apuntando a `192.168.1.14:30900` (bucket `gitlab-cache`, `Insecure = true`). Recursos por pod de job: `cpu_request=300m`, `cpu_limit=2`, `memory_request=256Mi`, `memory_limit=2Gi`, `ephemeral_storage_request=2Gi`, `ephemeral_storage_limit=5Gi`. `concurrent = 4`.

### Flujo de despliegue

1. **`git push` a `main`** → trigger del pipeline GitLab CI.
2. **CI** compila, testea y publica imágenes en GitLab Registry con tag `<timestamp>-<sha>`.
3. **Flux Image Automation** (si está configurado) detectaría el nuevo tag y actualizaría los manifiestos. En el conjunto de manifiestos entregado, no hay `ImageRepository`/`ImagePolicy`/`ImageUpdateAutomation`; los deployments usan `imagePullPolicy: Always` con tag `:latest` y las anotaciones `fluxcd.io/image-policy` / `fluxcd.io/image-update` (no estándar).
4. **Flux Kustomize** reconcilia `./k8s` cada 10m → **RollingUpdate** de pods.
5. **Verificación**:
   - Manual: `kubectl apply -f k8s/k6-smoke-test.yaml` (Job k6 con `API_URL=http://backend-service.default.svc.cluster.local:8080/api`, `VUS=5`, `DURATION_SEC=30s`).
   - `performance:smoke` (job de CI) es **manual** y `allow_failure: true`.

### Verificación

```bash
# Todos los pods deben estar Running
kubectl get pods -n default
kubectl get pods -n flux-system
kubectl get pods -n gitlab-agent
kubectl get pods -n gitlab-runner

# Estado de Flux
flux get kustomizations
flux get sources git
flux get helmreleases -A

# Probar el Ingress
curl -H "Host: taskboard.local" http://192.168.1.14/api/tasks
curl -H "Host: taskboard.local" http://192.168.1.14/

# Consola MinIO (NodePort)
# http://192.168.1.14:30901

# Job k6 (no gestionado por Flux)
kubectl apply -f k8s/k6-smoke-test.yaml
kubectl logs -n default job/k6-smoke-test -f
```

> [Configuración del servidor k3s](<docs/resources/guides/Configuracion Servidor K3s (Kubernetes).md>)

---
## 🎑 Flujo completo CI/CD
```mermaid
sequenceDiagram
    autonumber
    participant DEV as 👨‍💻 Dev
    participant CI as ⚙️ GitLab CI
    participant REG as 📦 GitLab Registry
    participant FLUX as 🔄 Flux
    participant K8S as ☸️ k3s
    participant MINIO as 🗄️ MinIO

    Note over DEV,K8S: Trigger · main / MR / schedule / web

    DEV->>CI: git push (main)
    activate CI

    Note over CI: stage: build
    CI->>CI: backend:build (mvn package -DskipTests)
    CI->>CI: frontend:build (ng build --configuration=production)

    Note over CI: stage: test
    CI->>CI: backend:test (mvn verify, Testcontainers+DinD)
    CI->>CI: frontend:test (Vitest · allow_failure)
    CI->>CI: test:e2e (Playwright · allow_failure)

    Note over CI: stage: docker
    CI->>REG: Kaniko push backend:TAG + backend:latest
    CI->>REG: Kaniko push frontend:TAG + frontend:latest
    CI->>MINIO: cache Kaniko (bucket gitlab-cache)

    Note over CI: stage: integration
    CI->>CI: frontend:publish-pact (Pact Broker)
    CI->>CI: backend:verify-pact (mvn verify ContractVerificationTest)

    Note over CI: stage: performance (manual)
    CI-->>K8S: (manual) k6 Job → backend-service:8080/api

    Note over CI: stage: cleanup (manual, blocking)
    CI-->>K8S: (manual) clean_all_database (TRUNCATE)
    CI-->>K8S: (manual) clean_dead_pods (Failed/Succeeded)
    CI-->>MINIO: (manual) clean_cache (mc rm recursive)

    deactivate CI

    loop cada 1m
        FLUX->>FLUX: GitRepository poll (ssh, rama main)
    end

    loop cada 10m
        FLUX->>FLUX: Kustomization reconcile ./k8s (prune: true)
        alt hay cambios en ./k8s
            FLUX->>K8S: kubectl apply -k ./k8s
            K8S->>REG: pull backend:latest (imagePullPolicy: Always)
            K8S->>REG: pull frontend:latest (imagePullPolicy: Always)
            K8S->>K8S: RollingUpdate (backend + frontend)
        else sin cambios
            FLUX->>FLUX: no-op
        end
    end

    Note over FLUX,K8S: HelmRelease gitlab-agent<br/>se reconcilia contra HelmRepository gitlab
```
---
## 📜 Historial de cambios

Página `/history` con:

- **Acciones registradas**: `Created Task`, `Updated`, `Deleted`, `Add Tag: <name>`, `Delete Tag: <name>`.
- **Filtros avanzados** por ID, taskId, acción, fecha, título, descripción, fecha límite, estado y etiquetas.
- **Búsqueda contextual** desde la navbar (modo `history`).
- **Tabla paginada** con snapshot JSONB del estado de cada tarea.

---

## 📤 Exportación de tareas

- **Todas las tareas** desde el sidebar (`exportAllTasks`).
- **Por estado** desde el encabezado de cada columna (`TaskPrintButton` con `onExportByStatus`).
- **Por ID** (`exportTaskById`).
- Formato **CSV** con nombre `tareas.csv` o `tareas_<status>.csv`.

---

## 🔒 Control de concurrencia con ETags

- Campo `version` en `Task` con `@Version` de JPA.
- GET incluye `ETag` (débil) vía `ShallowEtagHeaderFilter` (`setWriteWeakETag(true)`).
- PUT y DELETE requieren `If-Match` (se normalizan ETags débiles eliminando el prefijo `W/`).
- Conflicto → `412 Precondition Failed`.
- `*` permitido en DELETE para forzar eliminación (administradores).

---

## ♿ Accesibilidad (WCAG 2.1 nivel AA)

- **Estructura semántica**: `<h1>` oculto, `<h2>` para columnas, `<h3>` para tareas, `<ul>/<li>` con roles ARIA.
- **ARIA dinámico**: `aria-expanded`, `aria-pressed`, `aria-live`, `aria-atomic`, `aria-describedby`, `aria-invalid`.
- **Gestión de foco**: `cdkTrapFocus` y `cdkTrapFocusAutoCapture` en modales y offcanvas.
- **Anuncios**: `aria-live="polite"` para cambios de tema, toasts y movimientos por teclado.
- **Soporte de teclado**: `KeyboardDragDirective` (flechas, Espacio, Escape) y `EditableDirective` (Enter).
- **Contraste**: `color-contrast()` en encabezados de columna.

---

## 🔒 Seguridad

- **CSP condicional en Nginx**: `unsafe-eval`/`unsafe-inline` en desarrollo; `strict-dynamic` + nonce en producción.
- **Cabeceras de seguridad**: HSTS, X-Frame-Options, X-Content-Type-Options, COOP, Referrer-Policy.
- **Caché de recursos estáticos**: `expires 1y` + `immutable` para archivos con hash.
- **Saneamiento**: Uso de `textContent` en lugar de `innerHTML`.
- **Credenciales**: Externalizadas mediante variables de entorno (`${POSTGRES_PASSWORD}`, `${PACT_BROKER_TOKEN}`, etc.).
- **Sealed Secrets**: `sealed-postgres-secret.yaml`, `minio-sealed-secret.yaml`.
- **Escaneo de dependencias**: `resolutions` en `package.json`.
- **Documentación de API en producción**: Deshabilitar o proteger `/api-docs` y `/scalar`.

---

# 📚 Documentación del proyecto

Toda la documentación está organizada en cuatro bloques: **PRINCE2** (gestión), **semanas** (seguimiento), **guías técnicas** (por área) y **referencias generales**.

---

## 🗂️ Gestión del proyecto (PRINCE2)

| Documento                             | Ubicación                                                                  |
| ------------------------------------- | -------------------------------------------------------------------------- |
| **Project Brief**                     | [project-brief.md](docs/prince2/project-brief.md)                               |
| **PID (Project Initiation Document)** | [PID.md](docs/prince2/PID.md)                                                   |
| **Business Case**                     | [business-case.md](docs/prince2/business-case.md)                               |
| **Product Breakdown Structure (PBS)** | [pbs.md](docs/prince2/pbs.md)                                                   |
| **Arquitectura**                      | [architecture.md](docs/prince2/architecture.md)                                 |
| **Diseño**                            | [design.md](docs/prince2/design.md)                                             |
| **Daily Log**                         | [daily-log.md](docs/prince2/daily-log.md)                                       |
| **Issue Register**                    | [issue-register.md](docs/prince2/issue-register.md)                             |
| **Lessons Log**                       | [lessons-log.md](docs/prince2/lessons-log.md)                                   |
| **Logs (hoja de cálculo)**            | [logs.xlsx](docs/prince2/logs.xlsx)                                             |
| **Informe fin de etapa 1**            | [end-stage-report-1.md](docs/prince2/end-stage-report-1.md)                     |
| **Informe fin de etapa 2**            | [end-stage-report-2.md](docs/prince2/end-stage-report-2.md)                     |
| **Informe fin de etapa 3**            | [end-stage-report-3.md](docs/prince2/end-stage-report-3.md)                     |
| **Informe fin de etapa 4**            | [end-stage-report-4.md](docs/prince2/end-stage-report-4.md)                     |
| **Plan de etapa 2**                   | [plan-stage-report-2.md](docs/prince2/plan-stage-report-2.md)                   |
| **Plan de etapa 3**                   | [plan-stage-report-3.md](docs/prince2/plan-stage-report-3.md)                   |
| **Informe final del proyecto**        | [end-proyect-report.md](docs/prince2/end-proyect-report.md)                     |
| **Notificación de cierre**            | [project-closure-notification.md](docs/prince2/project-closure-notification.md) |

---

## 📅 Seguimiento semanal

| Semana | Enlace |
|--------|--------|
| Semana 1 | [Semana 1.md](<docs/docs-project/semanas/Semana 1.md>) |
| Semana 2 | [Semana 2.md](<docs/docs-project/semanas/Semana 2.md>) |
| Semana 3 | [Semana 3.md](<docs/docs-project/semanas/Semana 3.md>) |
| Semana 4 | [Semana 4.md](<docs/docs-project/semanas/Semana 4.md>) |
| Semana 5 | [Semana 5.md](<docs/docs-project/semanas/Semana 5.md>) |
| Semana 6 | [Semana 6.md](<docs/docs-project/semanas/Semana 6.md>) |
| Semana 7 | [Semana 7.md](<docs/docs-project/semanas/Semana 7.md>) |
| Semana 8 | [Semana 8.md](<docs/docs-project/semanas/Semana 8.md>) |
| Semana 9 | [Semana 9.md](<docs/docs-project/semanas/Semana 9.md>) |
| Semana 10 | [Semana 10.md](<docs/docs-project/semanas/Semana 10.md>) |
| Semana 11 | [Semana 11 – Peticiones de cambio.md](<docs/docs-project/semanas/Semana 11 – Peticiones de cambio.md>) |
| Semana 12 | [Semana 12.md](<docs/docs-project/semanas/Semana 12.md>) |
| Semana 13 | [Semana 13.md](<docs/docs-project/semanas/Semana 13.md>) |
| Semana 14 | [Semana 14.md](<docs/docs-project/semanas/Semana 14.md>) |
| Semana 15 | [Semana 15.md](<docs/docs-project/semanas/Semana 15.md>) |
| Semana 16 | [Semana 16.md](<docs/docs-project/semanas/Semana 16.md>) |
| Semana 17 | [Semana 17.md](<docs/docs-project/semanas/Semana 17.md>) |
| Semana 18 | [Semana 18.md](<docs/docs-project/semanas/Semana 18.md>) |
| Semana 19 | [Semana 19 – Documentación técnica, demo y preparación para el cierre.md](<docs/docs-project/semanas/Semana 19 – Documentación técnica, demo y preparación para el cierre.md>) |
| Semana 20 | [Semana 20.md](<docs/docs-project/semanas/Semana 20.md>) |

---

## 🛠️ Guías técnicas

### Backend

| Guía | Enlace |
|------|--------|
| **Arquitectura Hexagonal** | [Arquitectura Hexagonal.md](<docs/resources/guides/Arquitectura Hexagonal.md>) |
| **Testing Spring Boot** | [Guia testing Spring Boot.md](<docs/resources/guides/Guia testing Spring Boot.md>) |
| **Testcontainers** | [Testcontainer uso y configuracion.md](<docs/resources/guides/Testcontainer uso y configuracion.md>) |
| **ETags en Spring Boot** | [Guia practica de implementacion de Etags en backend Spring boot.md](<docs/resources/guides/Guia practica de implementacion de Etags en backend Spring boot.md>) |
| **Principios SOLID** | [Implementar principios SOLID (Documentación en curso).md](<docs/resources/guides/Implementar principios SOLID (Documentación en curso).md>) |
| **PostgreSQL vía Docker** | [Instalacion postgres via docker.md](<docs/resources/guides/Instalacion postgres via docker.md>) |

### Frontend

| Guía | Enlace |
|------|--------|
| **Angular CDK** | [Apuntes angularcdk.md](<docs/resources/guides/Apuntes angularcdk.md>) |
| **Routing** | [Routing.md](<docs/resources/guides/Routing.md>) |
| **ng2-charts (gráficos)** | [Documentacion ng2-charts (Graficos Angular).md](<docs/resources/guides/Documentacion ng2-charts (Graficos Angular).md>) |
| **Bootstrap Icons** | [Instalar Bootstrap Icons.md](<docs/resources/guides/Instalar Bootstrap Icons.md>) |
| **Testing Angular** | [Guia Testing Angular.md](<docs/resources/guides/Guia Testing Angular.md>) |
| **Tests E2E con Playwright** | [Guia Implementacion y realizacion tests E2E.md](<docs/resources/guides/Guia Implementacion y realizacion tests E2E.md>) |
| **Accesibilidad WCAG 2.1 AA** | [Guía de Accesibilidad WCAG 2.1 AA – Proyecto Angular.md](<docs/resources/guides/Guía de Accesibilidad WCAG 2.1 AA – Proyecto Angular.md>) |
| **Cobertura de tests (Angular + Spring Boot)** | [Cobertura test para angular y spring boot configuración y uso.md](<docs/resources/guides/Cobertura test para angular y spring boot configuración y uso.md>) |
| **Dockerizar frontend Angular** | [Dockerizar frontend Angular.md](<docs/resources/guides/Dockerizar frontend Angular.md>) |
| **Task-list** | [Documentacion task-list.md](<docs/resources/guides/Documentacion task-list.md>) |

### Infraestructura y DevOps

| Guía | Enlace |
|------|--------|
| **Instalación de k3s** | [Configuracion Servidor K3s (Kubernetes).md](<docs/resources/guides/Configuracion Servidor K3s (Kubernetes).md>) |
| **GitLab Runner** | [Configuración GitLab-Runner.md](<docs/resources/guides/Configuración GitLab-Runner.md>) |
| **Caché con MinIO** | [Crear almacenamiento cache en runner local configuracion e instalacion.md](<docs/resources/guides/Crear almacenamiento cache en runner local configuracion e instalacion.md>) |
| **Nginx como proxy** | [Proxy simple Nginx.md](<docs/resources/guides/Proxy simple Nginx.md>) |
| **Pruebas de rendimiento con k6** | [K6 configuracion e instalacion.md](<docs/resources/guides/K6 configuracion e instalacion.md>) |

---

## 📖 Documentación general y referencias

| Documento | Enlace |
|-----------|--------|
| **Documentación del proyecto** | [Documentacion del proyecto.md](<docs/docs-project/Documentacion del proyecto.md>) |
| **Documentación PRINCE2** | [Documentación PRINCE2.md](<docs/resources/guides/Documentación PRINCE2.md>) |
| **Enlaces útiles** | [useful-links.md](docs/resources/useful-links.md) |

---

## 🎨 Mejoras visuales y funcionales implementadas

### Identidad visual y branding
- **Favicon personalizado** (`assets/index.png`).
- **Título de ventana**: "Taskboard".
- **Modo oscuro**: persistencia en `localStorage`, detección del sistema, toggle con `aria-pressed` y anuncio `aria-live`.
- **Personalización SASS**: escalas de color dinámicas (9 tonos), tipografía Inter, Bootstrap selectivo.
- **Bootstrap Icons** integrados.

### Funcionalidades avanzadas
- **Historial de cambios** con filtros y búsqueda contextual.
- **Exportación de tareas** (CSV) desde sidebar y columnas.
- **Fecha límite** con popover de vencimiento y validador `minToday`.
- **Etiquetas (tags)**: popover para añadir, badges con botón de eliminar, filtrado múltiple.
- **Gráficos**: barras (por estado) y donut (por etiqueta).
- **Toast notifications** con `aria-live` y `role="alert"/"status"`.
- **Tooltips y Popovers** en todos los componentes clave.
- **Edición in-place** con `EditableDirective`.
- **Eliminación directa** con `MessageModalComponent`.
- **Drag & drop** con CDK y soporte de teclado.
- **Búsqueda funcional** y contextual (task/history).
- **Contadores** en columnas, tareas y logo.
- **Estados de carga y vacío** con mensajes informativos.
- **Sidebar** con acceso a gráficos, historial y exportación.
- **Traefik Ingress** con middleware `strip-api-prefix`.

### Accesibilidad y UX
- **WCAG 2.1 AA** completo.
- **Responsive completo** (móvil, tablet, escritorio).
- **Feedback visual**: toasts, tooltips, popovers, estados vacíos.

---

## 📄 Licencia

Este proyecto está bajo la licencia MIT.

---

## 👤 Autora

**Lira Acedo Gijón** – [TapuLira-afk](https://github.com/TapuLira-afk)

_Proyecto desarrollado como parte de un plan de aprendizaje full‑stack con metodología PRINCE2._