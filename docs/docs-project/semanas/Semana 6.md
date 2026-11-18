---
tags:
  - arquitectura-hexagonal
  - puertos-adaptadores
  - solid
  - pruebas-unitarias
  - webmvctest
  - mockmvc
  - angular
  - jasmine
  - karma
  - testbed
  - httptestingcontroller
  - prince2
  - documentacion
fecha: 2026-06-23
notas:
---
---
## 🎯 Objetivo 1 – Completar la migración a Arquitectura Hexagonal

### ¿Qué debes aprender?
- Cómo transformar la estructura actual del backend (controlador → servicio → repositorio) en una arquitectura de **puertos y adaptadores** (hexagonal).
- La diferencia entre **puertos de entrada** (casos de uso), **puertos de salida** (interfaces de persistencia) y **adaptadores** (controladores REST, implementaciones JPA).
- Cómo organizar los paquetes para reflejar esta separación (por ejemplo, `domain`, `application`, `infrastructure`).

### ¿Qué debes hacer?
1. **Identificar los puertos de entrada**: tus métodos actuales del servicio (`getAllTasks`, `createTask`, `updateTask`, `deleteTask`) son casos de uso. Debes extraer una interfaz que represente el puerto de entrada (por ejemplo, `TaskUseCase` o mantener `TaskService` como interfaz).
2. **Identificar los puertos de salida**: `TaskRepository` ya es un puerto de salida. Asegúrate de que la interfaz esté limpia y no dependa de detalles de infraestructura.
3. **Reorganizar los paquetes**:
   - `domain`: entidad `Task` y posiblemente objetos de valor.
   - `application`: interfaces de puertos de entrada y salida, y la implementación de los casos de uso (`TaskServiceImpl`).
   - `infrastructure`: adaptadores (controlador REST, implementación JPA del repositorio, configuración de CORS, etc.).
4. **Mover las clases** a los paquetes correspondientes sin cambiar su lógica interna. El controlador debe depender del puerto de entrada, no de la implementación concreta (ya lo haces con la interfaz `TaskService`).
5. **Verificar que la aplicación sigue funcionando**: arranca el backend y prueba los endpoints con Postman o con el frontend. No debe haber cambios en el comportamiento externo.

---

## 🎯 Objetivo 2 – Aplicar SOLID exhaustivamente en la nueva estructura

### ¿Qué debes aprender?
- Cómo verificar que cada clase cumple los principios SOLID tras la reorganización.
- Especial atención a **DIP** (el controlador depende de una abstracción, no de una implementación) y **SRP** (cada clase tiene una sola razón para cambiar).

### ¿Qué debes hacer?
1. **Revisar SRP**:
   - El controlador solo debe manejar HTTP (recibir peticiones, llamar al caso de uso, devolver respuesta).
   - La implementación del caso de uso (`TaskServiceImpl`) solo debe orquestar la lógica de negocio, delegando la persistencia al puerto de salida.
   - El repositorio JPA solo debe ocuparse del acceso a datos.
2. **Revisar DIP**:
   - El controlador inyecta la interfaz `TaskService` (puerto de entrada), no `TaskServiceImpl`. Ya lo tienes así.
   - La implementación del caso de uso inyecta `TaskRepository` (puerto de salida), no la implementación JPA directamente. Spring Data ya te proporciona la interfaz, así que también cumples.
3. **Revisar OCP (Open/Closed Principle)**:
   - Si en el futuro quisieras añadir una nueva operación (por ejemplo, buscar tareas por título), deberías poder extender el sistema sin modificar las clases existentes. Comprueba que tu diseño actual lo permitiría.
4. **Documentar las decisiones** en `docs/design.md` o en una nueva sección de `docs/architecture.md`, explicando cómo se aplican SOLID en la nueva estructura.

---

## 🎯 Objetivo 3 – Pruebas unitarias para los nuevos adaptadores y puertos

### ¿Qué debes aprender?
- Cómo probar **controladores REST** de forma aislada con `@WebMvcTest` y `MockMvc`.
- Cómo probar **casos de uso** (la implementación del servicio) con dependencias mock, similar a lo que ya hiciste con `TaskServiceImplTest`.

### ¿Qué debes hacer?
1. **Pruebas del controlador (`TaskController`)**:
   - Crea una clase `TaskControllerTest` en el directorio de test correspondiente.
   - Usa `@WebMvcTest(TaskController.class)` para cargar solo el controlador y no todo el contexto de Spring.
   - Simula el puerto de entrada (`TaskService`) con `@MockBean`.
   - Escribe pruebas para cada endpoint (GET, POST, PUT, DELETE) usando `MockMvc` para simular peticiones HTTP y verificar:
     - El código de estado HTTP devuelto (200, 201, 404, 204).
     - El cuerpo de la respuesta JSON.
     - Que el método correcto del servicio fue llamado.
2. **Pruebas adicionales del servicio**:
   - Revisa `TaskServiceImplTest` y añade casos que no hayas cubierto (por ejemplo, `update` cuando la tarea no existe, si tu implementación lo contempla).
   - Asegúrate de que los tests sigan funcionando tras la reorganización de paquetes.

---

## 🎯 Objetivo 4 – Pruebas unitarias en Angular (servicios y componentes)

### ¿Qué debes aprender?
- Cómo configurar **Jasmine y Karma** para pruebas unitarias en Angular (ya vienen integrados con Angular CLI).
- Cómo probar **servicios Angular** con `HttpClientTestingModule` y `HttpTestingController`.
- Cómo probar **componentes Angular** con `TestBed` y `ComponentFixture`.

### ¿Qué debes hacer?
1. **Probar `TasksServices`** (el servicio que llama a la API REST):
   - Crea un archivo de test (si no existe) para `TasksServices`.
   - Usa `HttpClientTestingModule` para simular peticiones HTTP.
   - Inyecta `HttpTestingController` para verificar que las peticiones se hacen a la URL correcta y con el método HTTP adecuado.
   - Escribe pruebas para cada método: `getTasks()` (GET), `createTask()` (POST), `updateTask()` (PUT), `deleteTask()` (DELETE).
   - Verifica que las peticiones tienen los headers correctos y el cuerpo adecuado.
2. **Probar `TaskManagementService`** (el servicio de estado reactivo):
   - Prueba que `istasks` se actualiza correctamente cuando se llama a `loadTasks()` o `createTask()`.
   - Simula la dependencia de `TasksServices` con un espía (`jasmine.createSpyObj`) o mock.
3. **Probar `BoardComponent`**:
   - Usa `TestBed.configureTestingModule` para configurar el componente con las dependencias necesarias (servicios mock, `NgbModal` mock, etc.).
   - Prueba que el componente se crea correctamente.
   - Prueba que `openCreateTaskModal` abre el modal y procesa el resultado.
   - Prueba que el `computed` `columns` se actualiza cuando cambia la señal `istasks`.
4. **Ejecutar las pruebas**: `ng test` (o `ng test --watch=false` para una sola ejecución).

---

## 📄 Documentación PRINCE2 asociada

- **Quality Register**: añade comprobaciones para la arquitectura hexagonal (Q35), los tests del controlador (Q36), los tests del servicio adicionales (Q37) y los tests de Angular (Q38, Q39, Q40).
- **PBS**: actualiza los puntos correspondientes a la arquitectura hexagonal (1.2.4) y a las pruebas unitarias del frontend (1.1.9 si lo añadiste).
- **Daily Log**: registra las actividades diarias.
- **Lessons Log**: refleja lo aprendido sobre arquitectura hexagonal, `@WebMvcTest`, `MockMvc`, `HttpClientTestingModule` y pruebas de componentes Angular.

---

## ✅ Checklist de la Semana 6

- [x] Paquetes reorganizados según arquitectura hexagonal (`domain`, `application`, `infrastructure`). ✅ 2026-06-24
- [x] Controlador y servicio desacoplados correctamente (DIP). ✅ 2026-06-24
- [x] Aplicación funcionando tras la reorganización. ✅ 2026-06-24
- [x] Tests del controlador con `@WebMvcTest` y `MockMvc` implementados. ✅ 2026-06-26
- [x] Tests adicionales del servicio completados (casos de error). ✅ 2026-06-26
- [x] Tests unitarios de `TasksServices` con `HttpClientTestingModule`. ✅ 2026-06-27
- [x] Tests unitarios de `TaskManagementService`. ✅ 2026-06-27
- [x] Tests unitarios de `BoardComponent`. ✅ 2026-06-28
- [x] Todos los tests (`mvn test` y `ng test`) pasan correctamente. ✅ 2026-06-28
- [x] Quality Register, Daily Log y Lessons Log actualizados. ✅ 2026-06-28
