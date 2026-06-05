# Lessons Log – TaskBoard

## Fase 1: Fundamentos (Semanas 1-4)

| ID  | Fecha      | Lección                                                                    | Tipo  | Contexto                                                                                                                      | Acción recomendada                                                                                                                                    | Aplicado en |
| --- | ---------- | -------------------------------------------------------------------------- | ----- | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| L01 | 2026-06-03 | Revisar las anotaciones de mapeo en controladores REST                     | Error | Se usó `@GetMapping("/search")` esperando que respondiera en `/api/tasks`, lo que provocó 404.                                | Hacer una prueba con curl o Postman inmediatamente después de crear un endpoint. El `@GetMapping` sin ruta adicional mapea a la raíz del controlador. | Fase 1      |
| L02 | 2026-06-05 | Verificar convenciones de nombres en repositorios Spring Data JPA          | Error | Se creó un método `findByIdTasks` que Spring no podía interpretar, impidiendo el arranque.                                    | Revisar la documentación de query methods antes de añadir métodos personalizados. Hacer una compilación de prueba (`mvn compile`) tras cada cambio.   | Fase 1      |
| L03 | 2026-06-05 | Inicializar siempre arrays vacíos en componentes Angular que consumen APIs | Error | Declarar `tasks!: Task[]` sin inicializar provocó `Cannot read properties of undefined` al iterar antes de recibir los datos. | Usar `tasks: Task[] = []` y procesar los datos dentro del `next` de la suscripción. Proteger el template con `*ngIf="tasks.length > 0"`.              | Fase 1      |
| L04 | 2026-06-05 | Evitar iteraciones sobre datos asíncronos fuera del callback de respuesta  | Error | Se intentó repartir las tareas en columnas fuera del `subscribe`, cuando aún no habían llegado.                               | Toda lógica que dependa de datos asíncronos debe ejecutarse dentro del callback (`next`) o usando operadores de RxJS.                                 | Fase 1      |
| L05 | 2026-06-04 | Habilitar CORS en desarrollo de forma segura y limitada                    | Éxito | El navegador bloqueaba las peticiones del frontend (puerto 4200) al backend (puerto 8080).                                    | Configurar `@CrossOrigin` con orígenes exactos en lugar de `*`. En producción, considerar un proxy inverso o servir ambos desde el mismo dominio.     | Fase 1      |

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
