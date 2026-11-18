---
tags:
  - angular
  - httpclient
  - cors
  - spring-boot
  - rest-api
  - post-mapping
  - put-mapping
  - bootstrap
  - modal
  - reactive-forms
  - solid
  - business-case
  - pbs
  - prince2
fecha: 2026-06-05
notas:
---
---
## 🎯 Objetivo 1: Conectar el frontend Angular con el backend Spring Boot

### ¿Qué debes aprender?
- **HttpClient** en Angular: cómo inyectarlo en un servicio y hacer peticiones GET.
- **Inyección de dependencias** en Angular: usar `providedIn: 'root'`.
- **Interfaces TypeScript**: crear una interfaz `Task` que coincida con el JSON que devuelve el backend.
- **CORS en Spring Boot**: qué es y cómo habilitarlo para que el frontend (en `localhost:4200`) pueda llamar a la API (en `localhost:8080`).

### ¿Qué debes hacer?
1. Crear un servicio `TaskService` en Angular que obtenga las tareas desde `http://localhost:8080/api/tasks`.
2. Crear una interfaz `Task` en Angular con los campos `id`, `title`, `description`, `status`.
3. Modificar el componente del tablero para que use el servicio y muestre las tareas reales en las columnas correspondientes (filtrando por `status`).
4. Configurar CORS en Spring Boot para permitir peticiones desde `http://localhost:4200`.
5. Verificar que al abrir el frontend se ven las tareas que devuelve el backend.

### 🔍 Pistas para investigar
- `HttpClient` se importa desde `@angular/common/http`.
- CORS en Spring Boot se configura con `@CrossOrigin` o con un `WebMvcConfigurer`.
- El filtrado de tareas por columna puede hacerse con un simple `*ngIf` o filtrando en el componente.

---

## 🎯 Objetivo 2: Endpoints POST y PUT + formulario en Angular

### ¿Qué debes aprender?
- **@PostMapping y @PutMapping** en Spring Boot: recibir objetos JSON en el cuerpo de la petición con `@RequestBody`.
- **Reactive Forms** o **Template-driven Forms** en Angular: crear un formulario con Bootstrap para añadir/editar tareas.
- **Modal de Bootstrap**: usar el componente modal de ng-bootstrap para mostrar el formulario.

### ¿Qué debes hacer?
1. Añadir endpoints `POST /api/tasks` y `PUT /api/tasks/{id}` en el controlador de Spring Boot.
2. Implementar métodos `createTask` y `updateTask` en el servicio Angular.
3. Crear un formulario (en un modal de Bootstrap) que permita crear una nueva tarea con título, descripción y estado.
4. Hacer que al enviar el formulario se llame al backend y la tarea aparezca en el tablero sin recargar la página.
5. (Opcional) Permitir editar una tarea al hacer clic en ella, abriendo el mismo modal con los datos cargados.

### 🔍 Pistas para investigar
- `@RequestBody Task task` en el controlador Spring.
- `HttpClient.post()` y `HttpClient.put()` en Angular.
- `NgbModal` de `@ng-bootstrap/ng-bootstrap` para el modal.

---

## 🎯 Objetivo 3: Principios SOLID en el backend

### ¿Qué debes aprender?
- **SRP (Single Responsibility Principle)**: cada clase debe tener una sola razón para cambiar.
- **DIP (Dependency Inversion Principle)**: depender de abstracciones (interfaces), no de implementaciones concretas.

### ¿Qué debes hacer?
1. Revisar el controlador actual: ¿está haciendo demasiadas cosas? Si es así, extraer la lógica a una capa de servicio (`TaskService` como interfaz y `TaskServiceImpl` como implementación).
2. Asegurarte de que el controlador depende de la interfaz `TaskService`, no de la implementación.
3. Revisar el repositorio: ¿el controlador o servicio accede directamente a `TaskRepository`? Debe hacerlo a través de una abstracción (la capa de servicio ya lo soluciona).
4. Documentar en `docs/apuntes/semana-2.md` (o en tu Lessons Log) qué decisiones tomaste para cumplir SOLID.

### 🔍 Pistas para investigar
- Crear una interfaz `TaskService` en el paquete `service` y una clase `TaskServiceImpl` en `service.impl`.
- Usar `@Service` en la implementación e inyectar la interfaz en el controlador.
- Spring Boot resuelve automáticamente la implementación si solo hay una clase que implemente la interfaz.

---

## 🎯 Objetivo 4: Documentación PRINCE2 – Business Case y PBS

### ¿Qué debes hacer?
1. **Business Case (`docs/prince2/business-case.md`)**: rellenar la plantilla que ya tienes con la justificación de tu proyecto (por qué aprender estas tecnologías, qué beneficios obtendrás al finalizar). Piensa en términos de empleabilidad, portafolio, habilidades adquiridas.
2. **Product Breakdown Structure (`docs/prince2/pbs.md`)**: hacer una lista jerárquica de todos los productos que entregará el proyecto (software, documentación, imágenes Docker, manifiestos Kubernetes, etc.). No es un cronograma, es un desglose de "qué" se va a producir.

### 🔍 Pistas para investigar
- La PBS se representa como un diagrama de árbol o una lista indentada.
- Busca ejemplos en [prince2.wiki](https://prince2.wiki/management-products/product-breakdown-structure/).
- El Business Case debe responder a: ¿vale la pena hacer este proyecto? ¿Qué gano yo (como desarrollador y como Project Manager)?

---

## ✅ Checklist de la Semana 2

- [x] El tablero muestra tareas reales desde el backend. ✅ 2026-06-05
- [x] El formulario modal crea tareas nuevas que se reflejan en el backend y en el frontend. ✅ 2026-06-06
- [x] Existen endpoints POST y PUT funcionales. ✅ 2026-06-06
- [x] CORS configurado correctamente. ✅ 2026-06-05
- [x] La lógica de negocio está separada del controlador (capa de servicio). ✅ 2026-06-09
- [x] El controlador depende de una interfaz, no de una implementación concreta. ✅ 2026-06-09
- [x] `business-case.md` completado. ✅ 2026-06-09
- [x] `pbs.md` creado con el desglose de productos del proyecto. ✅ 2026-06-09
- [x] Commit con los cambios de la semana. ✅ 2026-06-09
