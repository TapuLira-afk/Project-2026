# Issue Register – TaskBoard

## Tipos de problema

- **Petición de cambio:** nueva funcionalidad solicitada
- **Off-specification:** producto no cumple especificaciones
- **Problema/Preocupación:** cualquier otro asunto

## Problemas activos

| ID | Fecha | Descripción | Tipo | Prioridad | Impacto | Acción | Responsable | Estado | Fecha límite |
|----|-------|-------------|------|-----------|---------|--------|-------------|--------|-------------|
|    |       |             |      |           |         |        |             |        |             |

## Problemas resueltos

| ID | Fecha resolución | Descripc ión | Tipo | Prioridad | Impacto | Solución aplicada | Responsable | Estado |
|----|-----------------|-------------|------|-----------|---------|-------------------|-------------|--------|
| I01 | 2026-06-05 | Error al arrancar Spring Boot por método `findByIdTasks` no válido en TaskRepository | Off-spec | Alta | Bloquea backend | Eliminar método incorrecto y limpiar compilación | PM | Resuelto |
| I02 | 2026-06-05 | `Cannot read properties of undefined (reading 'forEach')` en Board component | Off-spec | Alta | Frontend no renderiza | Inicializar arrays vacíos, mover lógica dentro del `next` del subscribe, usar `find` | PM | Resuelto |
| I03 | 2026-06-05 | `ExpressionChangedAfterItHasBeenCheckedError` en plantilla Angular | Problema | Media | Posibles fallos de renderizado | Corregido al solucionar I02 (inicialización y *ngIf) | PM | Resuelto |
| I04 | 2026-06-04 | Configuración de CORS necesaria para comunicación frontend-backend | Problema | Baja | Peticiones bloqueadas | Añadir `@CrossOrigin(origins = "http://localhost:4200")` en TaskController | PM | Resuelto |

## Resumen

- Abiertos: 0
- Resueltos: 4
- Última revisión: 2026-06-05
