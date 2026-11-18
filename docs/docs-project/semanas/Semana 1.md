---
tags:
  - proyecto2026
  - angular
  - bootstrap
  - spring-boot
  - rest-api
  - h2
  - azure-devops
  - git
  - prince2
  - project-brief
  - aprendizaje
  - fullstack
fecha: 2026-06-02
notas:
---
---
## 🎯 Objetivo 1: Angular + Bootstrap → Maquetar el tablero Kanban estático

### ¿Qué necesitas aprender?

- **Conceptos básicos de Angular:** módulos (o standalone components), componentes, templates, estilos, interpolación, `*ngFor`.
- **Bootstrap 5:** sistema de grid (`.row`, `.col`), clases de utilidad (márgenes, padding), componentes como `.navbar`, `.card`, `.btn`.
- **Instalación de dependencias en Angular:** cómo añadir Bootstrap a un proyecto Angular (vía npm o CDN).

### Paso a paso práctico

1. **Crea el proyecto Angular (si no lo hiciste)**
   ```bash
   ng new frontend --routing --style scss
   cd frontend
   ```

2. **Instala Bootstrap 5**
   - Opción A (recomendada): usando `ng-bootstrap` (componentes Angular específicos).
     ```bash
     ng add @ng-bootstrap/ng-bootstrap
     ```
     Esto instala Bootstrap y los componentes. Luego en `styles.scss` puedes personalizar variables.
   - Opción B: instalación directa de Bootstrap.
     ```bash
     npm install bootstrap
     ```
     Agrega en `angular.json` la ruta de los estilos: `"styles": ["node_modules/bootstrap/dist/css/bootstrap.min.css", "src/styles.scss"]`.

3. **Limpia el componente inicial**  
   Edita `src/app/app.component.html` y borra todo el contenido. Deja solo un `<router-outlet>` si usas routing, o simplemente tu maquetación. Para esta semana puedes no usar enrutamiento; trabajaremos directamente en `app.component`.

4. **Diseña el esqueleto del tablero**
   - Añade una barra de navegación:
     ```html
     <nav class="navbar navbar-expand-lg navbar-dark bg-primary mb-4">
       <div class="container">
         <a class="navbar-brand" href="#">TaskBoard</a>
       </div>
     </nav>
     ```
   - Crea el contenedor principal con tres columnas:
     ```html
     <div class="container">
       <div class="row">
         <div class="col-4" *ngFor="let col of columns">
           <div class="card">
             <div class="card-header bg-secondary text-white">{{ col }}</div>
             <div class="card-body">
               <!-- Aquí irán las tareas -->
             </div>
           </div>
         </div>
       </div>
     </div>
     ```
   - En el componente (`app.component.ts`), define:
     ```typescript
     columns = ['To Do', 'In Progress', 'Done'];
     ```

5. **Añade tareas de ejemplo estáticas** (para ver algo visual)  
   Puedes agregar un array de tareas y mostrarlas con otro `*ngFor`. Por ahora no necesitan ser dinámicas; la meta es ver el layout.

6. **Verifica**  
   Ejecuta `ng serve -o`. Debes ver una navbar azul y tres columnas con sus cabeceras. La semana que viene llenaremos esas columnas con datos reales desde la API.

### 📚 Recursos rápidos
- Documentación Bootstrap 5: [Grid system](https://getbootstrap.com/docs/5.3/layout/grid/), [Card](https://getbootstrap.com/docs/5.3/components/card/).
- Tour of Heroes de Angular (hasta el punto de componentes): [Angular Tutorial](https://angular.io/tutorial).

---

## 🎯 Objetivo 2: Spring Boot → Primer endpoint REST con datos de prueba

### ¿Qué necesitas aprender?

- **Spring Boot project structure:** `@SpringBootApplication`, estructura de paquetes.
- **Spring Data JPA:** anotaciones `@Entity`, `@Id`, `@GeneratedValue`, repositorios `JpaRepository`.
- **Spring Web:** `@RestController`, `@GetMapping`, manejo de JSON (automático con Jackson).
- **Base de datos H2:** configuración en memoria, consola H2 opcional.
- **Maven:** entender el `pom.xml`, cómo arrancar la aplicación.

### Paso a paso práctico

1. **Crea el proyecto Spring Boot**
   - Ve a [Spring Initializr](https://start.spring.io/).
   - Elige: Maven, Java 17, Spring Boot 3.2+ (la estable).
   - Dependencias: **Spring Web**, **Spring Data JPA**, **H2 Database**, **Lombok** (opcional pero útil).
   - Genera el zip, descomprímelo en la carpeta `backend` de tu repositorio.

2. **Crea la entidad `Task`**
   - Paquete: `com.taskboard.model` (o similar).
   ```java
   @Entity
   @Data   // Lombok, si no lo usas escribe getters y setters manualmente
   public class Task {
       @Id
       @GeneratedValue(strategy = GenerationType.IDENTITY)
       private Long id;
       private String title;
       private String description;
       private String status; // "TODO", "IN_PROGRESS", "DONE"
   }
   ```

3. **Crea el repositorio**
   ```java
   public interface TaskRepository extends JpaRepository<Task, Long> {
       List<Task> findByStatus(String status);
   }
   ```

4. **Crea un controlador REST de prueba**
   ```java
   @RestController
   @RequestMapping("/api/tasks")
   public class TaskController {

       private final TaskRepository taskRepository;

       public TaskController(TaskRepository taskRepository) {
           this.taskRepository = taskRepository;
       }

       @GetMapping
       public List<Task> getAllTasks() {
           return taskRepository.findAll();
       }
   }
   ```

5. **Inserta datos de prueba al iniciar**  
   Crea una clase `DataLoader` que implemente `CommandLineRunner`:
   ```java
   @Component
   public class DataLoader implements CommandLineRunner {
       private final TaskRepository repo;
       public DataLoader(TaskRepository repo) { this.repo = repo; }

       @Override
       public void run(String... args) {
           repo.save(new Task(null, "Aprender Angular", "Estudiar componentes", "TODO"));
           repo.save(new Task(null, "Configurar Docker", "Crear Dockerfile", "IN_PROGRESS"));
           repo.save(new Task(null, "Instalar Bootstrap", "Ya hecho", "DONE"));
       }
   }
   ```

6. **Ejecuta la aplicación**  
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```
   Visita `http://localhost:8080/api/tasks` en el navegador o con Postman. Deberías recibir un JSON con las 3 tareas.

7. **Configura H2 (opcional)**  
   En `application.properties`:
   ```properties
   spring.h2.console.enabled=true
   spring.datasource.url=jdbc:h2:mem:taskdb
   ```
   Accede a `http://localhost:8080/h2-console` con JDBC URL `jdbc:h2:mem:taskdb` para ver las tablas.

### 📚 Recursos rápidos
- [Spring Quickstart Guide](https://spring.io/quickstart)
- [Accessing Data with JPA](https://spring.io/guides/gs/accessing-data-jpa/)

---

## 🎯 Objetivo 3: Azure DevOps y Git → Repositorio remoto

### ¿Qué necesitas aprender?

- **Conceptos básicos de Git:** init, add, commit, push, remote.
- **Azure DevOps:** crear una organización, un proyecto y un repositorio Git.

### Paso a paso práctico

1. **Crea una cuenta en Azure DevOps**  
   Ve a [dev.azure.com](https://dev.azure.com) y regístrate con tu cuenta Microsoft (o crea una). Crea una nueva organización (por ejemplo, `MiAprendizaje`).

2. **Crea un nuevo proyecto**  
   Nombre: `TaskBoard`, visibilidad privada. Elige Git como control de versiones.

3. **Sube tu código local al repo**
   - Asegúrate de que en tu máquina ya tienes la estructura de carpetas así:
     ```
     /tu-ruta-repo/
       frontend/   (el proyecto Angular)
       backend/    (el proyecto Spring Boot)
       docs/       (para documentos PRINCE2)
       README.md
     ```
   - Inicializa Git en la raíz (si aún no lo está):
     ```bash
     git init
     git add .
     git commit -m "Estructura inicial: frontend Angular, backend Spring Boot"
     ```
   - Conecta con Azure Repos: en la página del proyecto, ve a **Repos > Files**, copia la URL del repositorio (algo como `https://dev.azure.com/MiOrg/TaskBoard/_git/TaskBoard`).
   - Agrega el remoto y haz push:
     ```bash
     git remote add origin <URL>
     git push -u origin main
     ```

4. **Verifica**  
   Refresca la página en Azure DevOps; verás tus archivos.

### 📚 Recursos rápidos
- [Microsoft Learn: Get started with Azure DevOps](https://learn.microsoft.com/en-us/azure/devops/user-guide/sign-up-invite-teammates?view=azure-devops)

---

## 🎯 Objetivo 4: PRINCE2 → Project Brief

### ¿Qué necesitas aprender?

- **Los 7 principios de PRINCE2:** enfoque en productos, justificación comercial continua, roles y responsabilidades definidos, gestión por fases, gestión por excepción, adaptación, aprender de la experiencia. No hace falta memorizar, solo entender la idea.
- **Project Brief:** documento que da inicio al proyecto. Contenido: definición del proyecto, business case preliminar, descripción del producto del proyecto, enfoque, riesgos, cronograma.
- **No necesitas certificarte ni comprar libros caros.** Basta con leer resúmenes y plantillas gratuitas.

### Paso a paso práctico

1. **Lee un resumen de los principios**  
   Busca "PRINCE2 7 principles summary" o "PRINCE2 en 10 minutos". Dedica 30 minutos.

3. **Crea una carpeta `docs/prince2`** y dentro un archivo `project-brief.md` (o `docx`).  
   Escribe lo siguiente con tus palabras:

   ```markdown
   # Project Brief: TaskBoard

   ## 1. Definición del proyecto
   El proyecto consiste en desarrollar una aplicación web de gestión de tareas (TaskBoard) 
   que permita a los usuarios crear, visualizar y mover tareas entre columnas (To Do, In Progress, Done).
   El objetivo principal es aplicar de forma práctica los conocimientos adquiridos en el stack tecnológico:
   Angular, Bootstrap, Spring Boot, Docker, Kubernetes, Azure DevOps y PRINCE2.

   ## 2. Business Case preliminar
   Motivos:
   - Necesidad de consolidar aprendizaje en tecnologías modernas para desarrollo profesional.
   - Crear un portafolio que demuestre capacidad de integración full-stack y CI/CD.
   - Aplicar una metodología de gestión de proyectos (PRINCE2) para mejorar habilidades de planificación.
   
   Beneficios esperados:
   - Al finalizar, se tendrá un producto funcional y desplegable, y documentación de gestión profesional.

   ## 3. Producto del proyecto
   - Aplicación TaskBoard con frontend Angular + Bootstrap.
   - Backend Spring Boot con arquitectura hexagonal y pruebas con Testcontainers.
   - Pipeline CI/CD en Azure DevOps.
   - Despliegue en contenedores Docker orquestados con Kubernetes.
   - Documentación PRINCE2 completa (Project Brief, PID, informes de fase, informe de cierre).

   ## 4. Enfoque del proyecto
   Se usará un ciclo de vida en 4 fases de 4 semanas cada una, siguiendo PRINCE2 adaptado.
   Se creará un proyecto en Azure DevOps para gestión de código y pipelines.

   ## 5. Riesgos iniciales
   - Falta de experiencia previa en Kubernetes → se mitigará con estudio progresivo y laboratorio local.
   - Posible sobrecarga por cantidad de tecnologías → priorizar MVP y luego extender.
   - Limitación de tiempo (horas de estudio) → planificación semanal realista.

   ## 6. Cronograma inicial
   - Mes 1: Fundamentos y primera versión funcional.
   - Mes 2: Arquitectura hexagonal, Docker, Testcontainers.
   - Mes 3: Kubernetes y CI/CD.
   - Mes 4: Cierre, documentación y refinamiento.
   ```

3. **Guarda y haz commit**  
   ```bash
   git add docs/
   git commit -m "Añade Project Brief PRINCE2"
   git push
   ```

### 📚 Recursos rápidos
- Plantillas gratis: [Prince2 templates – Axelos](https://www.axelos.com/for-individuals/project-management/prince2) (algunas gratuitas al registrarse).
- Video introductorio de PRINCE2 en YouTube (buscar "PRINCE2 explicado en 10 minutos").

---

## ✅ Checklist final de la Semana 1

- [x] Proyecto Angular creado, Bootstrap funcionando, navbar y 3 columnas visibles. ✅ 2026-06-03
- [x] Proyecto Spring Boot creado, endpoint `/api/tasks` funcionando y devolviendo JSON con datos de prueba. ✅ 2026-06-03
- [x] Repositorio Git subido a Azure DevOps con la estructura `frontend/`, `backend/`, `docs/`. ✅ 2026-06-04
- [x] Documento Project Brief redactado y subido. ✅ 2026-06-05
- [x] Comprensión general de los principios de PRINCE2. ✅ 2026-06-04

---
