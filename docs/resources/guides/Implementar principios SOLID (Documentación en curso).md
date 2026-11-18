---
tags:
  - solid
  - angular
  - typescritp
  - spring-boot
  - java
fecha: 2026-06-11
descripcion: Este documento implementara los principios SOLID en los lenguales/framework utilizados hasta ahora
---
---
# Principio SRP
El **SRP (Principio de Responsabilidad Única)** consiste en que una clase (o componente, servicio, etc.) debe tener una única responsabilidad, .
Si una clase hace varias cosas diferentes, cualquier cambio en una de ellas puede romper la otra, y el código se vuelve difícil de mantener.

## Aplicar el principio SRP en Angular:

### Escenario inicial: Componente `Board`
Un componente en Angular solo debe tener la responsabilidad de mostrar la información que se quiere mostrar al usuario y su lógica interna.

### Identificamos la lógica que difiere con la responsabilidad del componente:

```typescript
export class Board implements OnInit {
  private readonly taskService = inject(TasksServices);
  private readonly modalServicce = inject(NgbModal);
  private readonly cdr = inject(ChangeDetectorRef);

  tasks = signal<Task[]>([]);

  columns = computed(() => {
    const tasks = this.tasks();
    return [
      { name: TASK_STATUSES[0], tasks: tasks.filter((t) => t.status === TASK_STATUSES[0]) },
      { name: TASK_STATUSES[1], tasks: tasks.filter((t) => t.status === TASK_STATUSES[1]) },
      { name: TASK_STATUSES[2], tasks: tasks.filter((t) => t.status === TASK_STATUSES[2]) },
    ];
  });

  ngOnInit() {
    this.taskService.getTasks().subscribe({
      next: (data) => {
        this.tasks.set(data);
      },
    });
  }

// Este metodo solo tendria que abrir el modal del componente CreateTask 
  openCreateTaskModal(status: string) {
    const modalCreateTask = this.modalServicce.open(CreateTask);

    modalCreateTask.componentInstance.statTask = status; <---- Añade el estado de la columna al modal que creara la nueva tarea

    modalCreateTask.closed.subscribe((newTask: Task) => { <---- Se subscribe y llama al metodo createTask
      this.createTask(newTask);
    });

    modalCreateTask.dismissed.subscribe(() => { <---- Cierra el modal y muestra un mensaje por pantalla
      console.log('Modal cerrado');
    });
  }

  private createTask(task: Task) { <---- Metodo para crear la tarea y guardar la tarea en tasks
    this.taskService.createTask(task).subscribe({
      next: (response) => {
        console.log(response);
        this.tasks.update(tu => [...tu, response])
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err),
    });
  }
}
```

### ¿Como proceder?
- Lógica interna`openCreateTaskModal`:  El método solo deberá abrir el modal y guardar la tarea en tasks, crearemos un servicio aparte con dicha lógica.
- Método `createTask`: Crearemos un servicio para implementar dicho método fuera del componente.

### Implementacion y creación de los servicios necesarios siguiendo el principio SRP

#### Servicio `RequestTaskDataModalService` cubre la lógica de la recogida de los datos de la tarea extraídos del modal:

```typescript
@Injectable({
  providedIn: 'root',
})
export class RequestTaskDataModalService {
  private readonly modalServicce = inject(NgbModal); <--- Inyeccion de NgbModal

  requestData(initialStatus: string): Observable<Task | null> { <--- Metodo para proporcionar los datos del modal que consumimos
    const modalCreateTask = this.modalServicce.open(CreateTask);

    modalCreateTask.componentInstance.statTask = initialStatus; <--- Añadimos el estado de la columna

    return new Observable((observer) => { <--- Recogemos los datos de la tarea creada
      modalCreateTask.closed.subscribe((newTask: Task) => {
        observer.next(newTask);
        observer.complete();
      });

      modalCreateTask.dismissed.subscribe(() => { <--- Cerramos el modal
        console.log('Modal cerrado');
        observer.next(null);
        observer.complete();
      });
    });
  }
}
```

#### Servicio `TaskManagementService` se encarga de manejar las tareas.

``` typescript
@Injectable({
  providedIn: 'root',
})
export class TaskManagementService {
  private readonly taskService = inject(TasksServices);
  private readonly cdr = inject(ChangeDetectorRef);  

  istasks = signal<Task[]>([]); <--- Se ha llevado el signal istasks ya que el servicio se encarga del manejo del las notas

  createTask(task: Task) { <--- Creacion createTask para actualizar la lista de tareas con la nueva tarea creada 
    this.taskService.createTask(task).subscribe({
      next: (response) => {
        console.log(response);
        this.istasks.update((tu) => [...tu, response]);
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err),
    });
  }
}
```

#### Cambios dentro del componente:

```typescript
export class Board implements OnInit {
// Se ha quitado las siguientes inyecciones porque ya se controlan dentro de los servicios creados
//  private readonly modalServicce = inject(NgbModal);
//  private readonly cdr = inject(ChangeDetectorRef);

// Se ha inyectado los servicios RequestTaskDataModalService y TaskManagementService
  private readonly taskService = inject(TasksServices); 
  private readonly requestTask = inject(RequestTaskDataModalService);
  private readonly taskMs = inject(TaskManagementService);
  
//  tasks = signal<Task[]>([]); 

  columns = computed(() => {
//    const tasks = this.tasks(); 
    const tasks = this.taskMs.istasks(); <--- Ahora se llama desde dentro del servicio TaskManagementService
    return [
      { name: TASK_STATUSES[0], tasks: tasks.filter((t) => t.status === TASK_STATUSES[0]) },
      { name: TASK_STATUSES[1], tasks: tasks.filter((t) => t.status === TASK_STATUSES[1]) },
      { name: TASK_STATUSES[2], tasks: tasks.filter((t) => t.status === TASK_STATUSES[2]) },
    ];
  });

  ngOnInit() {
    // Recogemos las notas
    this.taskService.getTasks().subscribe({
      next: (data) => {
//	    this.tasks.set(data);
        this.taskMs.istasks.set(data);
      },
    });
  }
  
//  openCreateTaskModal(status: string) {
//    const modalCreateTask = this.modalServicce.open(CreateTask);

//    modalCreateTask.componentInstance.statTask = status; <---- Añade el estado de la columna al modal que creara la nueva tarea

//    modalCreateTask.closed.subscribe((newTask: Task) => { <---- Se subscribe y llama al metodo createTask
//      this.createTask(newTask);
//    });

//    modalCreateTask.dismissed.subscribe(() => { <---- Cierra el modal y muestra un mensaje por pantalla
//      console.log('Modal cerrado');
//    });
//  }

  openCreateTaskModal(status: string) { <--- Ahora el metodo solo consume el servicio RequestTaskDataModalService y crea la tarea con el servicio TaskManagementService
    this.requestTask.requestData(status).subscribe((task) => {
      if (task !== null) {
        this.taskMs.createTask(task);
      }
    });
  }
//  private createTask(task: Task) { 
//    this.taskService.createTask(task).subscribe({
//      next: (response) => {
//        console.log(response);
//        this.tasks.update(tu => [...tu, response])
//        this.cdr.detectChanges();
//      },
//      error: (err) => console.error(err),
//    });
//  }
}
```

## Aplicar el principio SRP en Spring Boot:


### Escenario inicial: `TaskController`

Imagina que tienes un endpoint para **crear tareas**.  
El controlador actual lo hace todo él solito:

```java
@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    @PostMapping
    public ResponseEntity<?> createTask(@RequestBody Task task) {
        // 1. Validar
        if (task.getTitle() == null || task.getTitle().trim().length() < 3) {
            return ResponseEntity.badRequest().body("Título demasiado corto");
        }

        // 2. Lógica de negocio: calcular fecha límite
        if ("urgente".equals(task.getPriority())) {
            task.setDueDate(LocalDate.now().plusDays(1));
        } else {
            task.setDueDate(LocalDate.now().plusDays(3));
        }

        // 3. Guardar en base de datos (detalle de infraestructura)
        // Supón que tienes un TaskRepository de Spring Data
        Task saved = taskRepository.save(task);

        // 4. Enviar email de confirmación (detalle externo)
        emailService.send("admin@example.com", "Nueva tarea: " + saved.getTitle());

        return ResponseEntity.ok(saved);
    }
}
```

### Aplicando SRP – Paso a paso

#### 1. Extraemos la **validación** a una clase dedicada

```java
@Component
public class TaskValidator {

    public void validate(Task task) {
        if (task.getTitle() == null || task.getTitle().trim().length() < 3) {
            throw new IllegalArgumentException("Título demasiado corto");
        }
        // otras validaciones...
    }
}
```

#### 2. Extraemos la **lógica de negocio** (cálculo de fecha) a un servicio de dominio

```java
@Component
public class TaskDueDateCalculator {

    public LocalDate calculateDueDate(String priority) {
        if ("urgente".equals(priority)) {
            return LocalDate.now().plusDays(1);
        }
        return LocalDate.now().plusDays(3);
    }
}
```

#### 3. Creamos un **servicio orquestador** (`TaskService`) que coordine

Él será la fachada que usa el controlador. Su única responsabilidad es **coordinar los pasos del caso de uso**, sin los detalles sucios.

```java
@Service
public class TaskService {

    private final TaskValidator validator;
    private final TaskDueDateCalculator dueDateCalculator;
    private final TaskRepository repository;
    private final EmailService emailService;

    public TaskService(TaskValidator validator,
                       TaskDueDateCalculator dueDateCalculator,
                       TaskRepository repository,
                       EmailService emailService) {
        this.validator = validator;
        this.dueDateCalculator = dueDateCalculator;
        this.repository = repository;
        this.emailService = emailService;
    }

    public Task createTask(Task task) {
        // 1. Validar
        validator.validate(task);

        // 2. Lógica de negocio (fecha)
        task.setDueDate(dueDateCalculator.calculateDueDate(task.getPriority()));

        // 3. Persistir
        Task saved = repository.save(task);

        // 4. Notificar
        emailService.send("admin@example.com", "Tarea creada: " + saved.getTitle());

        return saved;
    }
}
```

### Controlador después del SRP (solo orquesta HTTP)

```java
@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @PostMapping
    public ResponseEntity<?> createTask(@RequestBody Task task) {
        try {
            Task created = taskService.createTask(task);
            return ResponseEntity.ok(created);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
```

# Principio DIP
El Principio de Inversión de Dependencias (DIP) dice básicamente:
Tus clases importantes no deben depender de detalles como una base de datos, una librería de modales o una llamada HTTP. En lugar de eso, ambas deben depender de abstracciones (interfaces).

## Aplicar el principio DIP en Angular:
### Escenario inicial: Componente `Board`

```typescript
export class Board implements OnInit {
  private readonly taskService = inject(TasksServices); 
  private readonly requestTask = inject(RequestTaskDataModalService);
  private readonly taskMs = inject(TaskManagementService);
  
  columns = computed(() => {
    const tasks = this.taskMs.istasks();
    return [
      { name: TASK_STATUSES[0], tasks: tasks.filter((t) => t.status === TASK_STATUSES[0]) },
      { name: TASK_STATUSES[1], tasks: tasks.filter((t) => t.status === TASK_STATUSES[1]) },
      { name: TASK_STATUSES[2], tasks: tasks.filter((t) => t.status === TASK_STATUSES[2]) },
    ];
  });

  ngOnInit() {
    this.taskService.getTasks().subscribe({
      next: (data) => {
        this.taskMs.istasks.set(data);
      },
    });
  }

  openCreateTaskModal(status: string) {
    this.requestTask.requestData(status).subscribe((task) => {
      if (task !== null) {
        this.taskMs.createTask(task);
      }
    });
  }
}
```

### Identificamos los servicios que tienen dependencias para aplicar la interfaz a dicho servicio 

#### Servicio `TasksServices`

```typescript
@Injectable({
  providedIn: 'root',
})
export class TasksServices implements TasksApi{ <--- Implementamos la interfaz creada TasksApi

  private readonly backendUrl = 'http://localhost:8080/api/tasks'; <--- Depende de la url del backend

  private readonly http = inject(HttpClient); <--- Depende del servicio HttpClient

  getTasks(): Observable<Task[]>{
    return this.http.get<Task[]>(this.backendUrl);
  }
  
  createTask(task:Task): Observable<Task>{
    return this.http.post<Task>(this.backendUrl, task);
  }

  updateTask(task:Task): Observable<Task>{
    const id = task.id;

    return this.http.put<Task>(`${this.backendUrl}/${id}`, task)
  }

  deleteTask(id:number): Observable<Task>{
    return this.http.delete<Task>(`${this.backendUrl}/${id}`);
  }

}
```

##### Creamos la interfaz `TasksApi`
```typescript
export interface TasksApi {
    getTasks(): Observable<Task[]>;
    createTask(task: Task): Observable<Task>;
    updateTask(task: Task): Observable<Task>;
    deleteTask(id: number): Observable<Task>;
}
```

#### Servicio `RequestTaskDataModalService`
```typescript
@Injectable({
  providedIn: 'root',
})
export class RequestTaskDataModalService implements RequestTaskData{ <--- Implementamos la interfaz creada RequestTaskData
  private readonly modalServicce = inject(NgbModal); <--- Depende de NgbModal 

  requestData(initialStatus: string): Observable<Task | null> {
    const modalCreateTask = this.modalServicce.open(CreateTask);

    modalCreateTask.componentInstance.statTask = initialStatus;

    return new Observable((observer) => {
      modalCreateTask.closed.subscribe((newTask: Task) => {
        observer.next(newTask);
        observer.complete();
      });

      modalCreateTask.dismissed.subscribe(() => {
        console.log('Modal cerrado');
        observer.next(null);
        observer.complete();
      });
    });
  }
} 
```

##### Creamos la interfaz `RequestTaskData`
```typescript
export interface RequestTaskData {
    requestData(initialStatus: string): Observable<Task | null>;
}
```

### Servicio que no se debe implementar una interfaz
```typescript
@Injectable({
  providedIn: 'root',
})
export class TaskManagementService {
  private readonly taskService = inject(TASK_API); <--- Ya aplica DIP devido a que inyecta la interfaz y no el servicio

  istasks = signal<Task[]>([]);

  createTask(task: Task) {
    this.taskService.createTask(task).subscribe({
      next: (response) => {
        console.log(response);
        this.istasks.update((tu) => [...tu, response]);
      },
      error: (err) => console.error(err),
    });
  }
}
```

### Creamos un archivo `tokens.ts`
Aquí crearemos los tokens de las interfaces creadas.

```typescript
export const REQUEST_TASK_DATA = new InjectionToken<RequestTaskData>('RequestTaskData');
export const TASK_API = new InjectionToken<TasksApi>('TasksApi');
```

### Componente `Board` con las interfaces inyectadas para aplicar el DIP
```typescript
@Component({
  selector: 'app-board',
  imports: [],
  templateUrl: './board.html',
  styleUrl: './board.scss',
  providers: [ <--- Hay que usar la propiedad providers para indicar que servicio usar en la interfaz indicada
  { provide: REQUEST_TASK_DATA, useClass: RequestTaskDataModalService }, <--- provide: token, useClass: servicio que se va ha usar
  { provide: TASK_API, useClass: TasksServices },
]
})

export class Board implements OnInit {
// Inyectamos las interfazces mediante los tokens creados:
  private readonly taskService = inject(TASK_API); <--- Token TASK_API
  private readonly requestTask = inject(REQUEST_TASK_DATA); <--- Token REQUEST_TASK_DATA
  private readonly taskMs = inject(TaskManagementService);

  columns = computed(() => {
    const tasks = this.taskMs.istasks();
    return [
      { name: TASK_STATUSES[0], tasks: tasks.filter((t) => t.status === TASK_STATUSES[0]) },
      { name: TASK_STATUSES[1], tasks: tasks.filter((t) => t.status === TASK_STATUSES[1]) },
      { name: TASK_STATUSES[2], tasks: tasks.filter((t) => t.status === TASK_STATUSES[2]) },
    ];
  });

  ngOnInit() {
    // Recogemos las notas
    this.taskService.getTasks().subscribe({
      next: (data) => {
        this.taskMs.istasks.set(data);
      },
    });
  }

  openCreateTaskModal(status: string) {
    this.requestTask.requestData(status).subscribe((task) => {
      if (task !== null) {
        this.taskMs.createTask(task);
      }
    });
  }

}
```

## Aplicar el principio DIP en Spring Boot:
### Escenario inicial: Controller `TaskController`
```Java
@CrossOrigin(origins = "http://localhost:4200") 
@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController( TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public ResponseEntity<List<TaskResponseDTO>> getAllTasks() {

        return ResponseEntity.ok(taskService.getAllTasks());
    }

    @PostMapping
    public ResponseEntity<Task> createTask(@Valid @RequestBody TaskRequestDTO createdDto) {
        Task saved = taskService.createTask(createdDto);
        URI location = URI.create("/api/books/" + saved.getId());

        return ResponseEntity.created(location).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> updateTask(@PathVariable Long id, @Valid @RequestBody TaskRequestDTO updatedDto) {

        return ResponseEntity.ok(taskService.updateTask(id, updatedDto));

    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {

        if (taskService.deleteTask(id)) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.notFound().build();

    }

}
```

### Identificamos los servicios que tienen dependencias para aplicar la interfaz a dicho servicio 

#### Servicio `TaskServiceImpl`
```java
@Service("httpRepo") <--- Añadimos un nombre al servicio para identificarlo frente a otros servicios implementados con TaskService
public class TaskServiceImpl implements TaskService{ <--- Implementamos la interfaz TaskService

    private final TaskRepository taskRepository;

    public TaskServiceImpl(TaskRepository taskRepository){
        this.taskRepository = taskRepository;
    }

    @Override
    public List<TaskResponseDTO> getAllTasks() {
        return taskRepository.findAll()
                .stream()
                .map(this::toTaskResponseDTO)
                .toList();
    }

    @Override
    public Task createTask(TaskRequestDTO createdDto) {
        Task task = new Task(createdDto.title(), createdDto.description(), createdDto.status());
        
        return taskRepository.save(task);
    }

    @Override
    public Task updateTask(Long id, TaskRequestDTO updatedDto) {

        Task existing = taskRepository.findById(id).orElse(null);

        if (existing == null) {
            return null;
        }

        existing.setDescription(updatedDto.description());
        existing.setTitle(updatedDto.title());
        existing.setStatus(updatedDto.status());

        return taskRepository.save(existing);

    }

    @Override
    public boolean deleteTask(Long id) {
        taskRepository.deleteById(id);

        return taskRepository.existsById(id); 
    }

    private TaskResponseDTO toTaskResponseDTO(Task dto) {
        return new TaskResponseDTO(
                dto.getId(),
                dto.getTitle(),
                dto.getDescription(),
                dto.getStatus());
    }

}
```
##### Creamos la interfaz `TaskService`
```typescript
public interface TaskService {

    public List<TaskResponseDTO> getAllTasks();

    public Task createTask(TaskRequestDTO createdDto);

    public Task updateTask(Long id, TaskRequestDTO updatedDto);

    public boolean deleteTask(Long id);

}
```

### Controller `TaskController` con usando la interfaz `TaskService`
```typescript
@CrossOrigin(origins = "http://localhost:4200")
@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService; <--- Usamos la interfaz TaskService y no el servicio

    public TaskController(@Qualifier("httpRepo") TaskService taskService) { <--- Usamos @Qualifier("httpRepo") para identificar el servicio que vamos a usar
        this.taskService = taskService;
    }

    @GetMapping
    public ResponseEntity<List<TaskResponseDTO>> getAllTasks() {

        return ResponseEntity.ok(taskService.getAllTasks());
    }

    @PostMapping
    public ResponseEntity<Task> createTask(@Valid @RequestBody TaskRequestDTO createdDto) {
        Task saved = taskService.createTask(createdDto);
        URI location = URI.create("/api/books/" + saved.getId());

        return ResponseEntity.created(location).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> updateTask(@PathVariable Long id, @Valid @RequestBody TaskRequestDTO updatedDto) {

        return ResponseEntity.ok(taskService.updateTask(id, updatedDto));

    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {

        if (taskService.deleteTask(id)) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.notFound().build();

    }

}
```

