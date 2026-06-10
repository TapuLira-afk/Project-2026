# Lessons Log – TaskBoard

## Fase 1: Fundamentos (Semanas 1-4)

| ID  | Fecha      | Lección                                                                    | Tipo  | Contexto                                                                                                                      | Acción recomendada                                                                                                                                    | Aplicado en |
| --- | ---------- | -------------------------------------------------------------------------- | ----- | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| L01 | 2026-06-03 | Revisar las anotaciones de mapeo en controladores REST                     | Error | Se usó `@GetMapping("/search")` esperando que respondiera en `/api/tasks`, lo que provocó 404.                                | Hacer una prueba con curl o Postman inmediatamente después de crear un endpoint. El `@GetMapping` sin ruta adicional mapea a la raíz del controlador. | Fase 1      |
| L02 | 2026-06-05 | Verificar convenciones de nombres en repositorios Spring Data JPA          | Error | Se creó un método `findByIdTasks` que Spring no podía interpretar, impidiendo el arranque.                                    | Revisar la documentación de query methods antes de añadir métodos personalizados. Hacer una compilación de prueba (`mvn compile`) tras cada cambio.   | Fase 1      |
| L03 | 2026-06-05 | Inicializar siempre arrays vacíos en componentes Angular que consumen APIs | Error | Declarar `tasks!: Task[]` sin inicializar provocó `Cannot read properties of undefined` al iterar antes de recibir los datos. | Usar `tasks: Task[] = []` y procesar los datos dentro del `next` de la suscripción. Proteger el template con `*ngIf="tasks.length > 0"`.              | Fase 1      |
| L04 | 2026-06-05 | Evitar iteraciones sobre datos asíncronos fuera del callback de respuesta  | Error | Se intentó repartir las tareas en columnas fuera del `subscribe`, cuando aún no habían llegado.                               | Toda lógica que dependa de datos asíncronos debe ejecutarse dentro del callback (`next`) o usando operadores de RxJS.                                 | Fase 1      |
| L05 | 2026-06-04 | Habilitar CORS en desarrollo de forma segura y limitada                    | Éxito | El navegador bloqueaba las peticiones del frontend (puerto 4200) al backend (puerto 8080).                                    | Configurar `@CrossOrigin` con orígenes exactos en lugar de `*`. En producción, considerar un proxy inverso o servir ambos desde el mismo dominio.     | Fase 1      |
| L06 | 2026-06-06 | Diseñar correctamente el flujo de datos entre modal y componente padre               | Éxito  | Al principio se llamaba al servicio HTTP dentro del modal, causando doble creación.                                                                      | El modal solo debe devolver datos con `close(datos)`, y la llamada al backend la hace el componente padre que abrió el modal. Esto mantiene la única fuente de verdad y evita duplicados.                                                                                                                         | Fase 1      |
| L07 | 2026-06-06 | Aplicar validaciones reactivas en formularios Angular mejora la calidad de los datos | Mejora | Se detectó que era posible crear tareas sin título o con datos incompletos.                                                                              | Usar `Validators` de `@angular/forms` en el `FormGroup`, mostrar mensajes de error específicos según el tipo de error (`required`, `minlength`, etc.) y deshabilitar el botón de envío con `[disabled]="form.invalid"`.                                                                                           | Fase 1      |
| L08 | 2026-06-06 | Aprender a utilizar modales con ng‑bootstrap para formularios de creación/edición    | Éxito  | Se necesitaba un formulario emergente para crear nuevas tareas sin salir del tablero. Se investigó e implementó el uso de `NgbModal` y `NgbActiveModal`. | Inyectar `NgbModal` en el componente padre para abrir el modal con `open(Componente)`. Pasar datos al modal mediante `modalRef.componentInstance.propiedad`. Recibir el resultado en el observable `closed` (usando `activeModal.close(datos)` dentro del modal) y manejar el cierre sin guardar con `dismissed`. | Fase 1      |
| L09 | 2026-06-09 | Aplicar los principios SOLID SRP y DIP en el proyecto (backend y frontend)           | Mejora | En el backend, el controlador accedía directamente al repositorio, mezclando responsabilidades HTTP y de persistencia. En el frontend, el componente Board manejaba el estado, las llamadas HTTP y la lógica de columnas. | En Spring Boot, crear un servicio `TaskService`. <br>En Angular, extraer el estado y la lógica a dos servicios nuevos `RequestTaskDataModalService` (Recoge los datos del modal `CreateTask`) y `TaskManagementService` (Crea las tareas).                                                                        | Fase 1      |
| L10 | 2026-06-10 | Documentar el diseño funcional, técnico, de clases antes de continuar el desarrollo y el documento Quality Register | Éxito  | Se creó el documento `design.md` con historias de usuario, casos de uso, diagramas de contexto, y la justificación del stack. Esto obligó a reflexionar sobre la arquitectura real del proyecto y a alinear el código ya escrito con una visión global. También se creo el documento `quality-register.md` para documentar las comprobaciones del proyecto. | Dedicar tiempo al diseño documentado (aunque sea en un proyecto ágil) ayuda a detectar inconsistencias (ej. servicios no mapeados, interfaces no declaradas) y sirve como referencia para futuras incorporaciones.                                                                                                | Fase 1      |

## Fase 2: Docker y arquitectura (Semanas 5-8)

| ID | Fecha | Lección | Tipo | Contexto | Acción recomendada | Aplicado en |

## Fase 3: Kubernetes y CI/CD (Semanas 9-12)

| ID | Fecha | Lección | Tipo | Contexto | Acción recomendada | Aplicado en |

## Fase 4: Cierre (Semanas 13-16)

| ID | Fecha | Lección | Tipo | Contexto | Acción recomendada | Aplicado en |

## Tipos de lección

- **Éxito:** algo que funcionó bien y se debería repetir
- **Error:** algo que salió mal y se debe evitar
- **Mejora:** algo que funcionó pero se puede optimizar
