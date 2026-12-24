# F1 — Deshacer el borrado de tareas (borrado suave)

Fecha: 2026-12-24 · Lote A de correcciones /impeccable (F1, P1)

## Intención

El borrado advierte «esta acción no se puede deshacer» y el toast posterior no
ofrece recuperación alguna (F1 de la crítica de 2026-12-23). La corrección
aprobada en el lote: **borrado suave + toast «Deshacer» que restaure la tarea
(ventana 5–10 s)**. El usuario está fuera (modo autónomo); las decisiones aquí
marcadas como «mías» son corregibles a su vuelta.

## Hallazgos que condicionan el diseño

- `DELETE /api/tasks/{id}` responde 204 → en el frontend `response` es `null`
  → `historyBuilder(null, DELETED)` lanza TypeError: la entrada de historial
  «Deleted» **nunca se ha persistido desde la UI**. Se corrige de paso usando
  la tarea local.
- Rutas de lectura a filtrar: `getAllTasks` (tablero), `getTaskById` y las
  tres exportaciones (`findAll`, `findById`, consulta nativa
  `findByStatusNative`).
- `init.sql` ya tiene precedente de migración idempotente
  (`ADD COLUMN IF NOT EXISTS position`); el volumen vivo requiere ALTER manual.
- `ContractVerificationTest` implementa `TaskUseCase` como stub anónimo: toda
  nueva interfaz obliga a actualizarlo (como ocurrió con `reorder`).
- `board.spec.ts:321` y `sidebar.html:29` repiten «no se puede deshacer»: el
  texto cambia porque la crítica lo señala como teatro de confirmación.

## Enfoques considerados

- **A. Undo solo-frontend (recrear vía POST):** descartado. La tarea recreada
  recibe un `id` nuevo y deja huérfano su historial (las entradas referencing
  el `id` viejo desaparecen del panel). Rompe la función de historial, que es
  evidencia del producto.
- **B. Borrado suave en backend (elegido):** flag `deleted` en `Task`; DELETE
  marca como borrada; nuevo `POST /api/tasks/{id}/restore` devuelve la tarea;
  lecturas y exportaciones excluyen borradas. Conserva `id`, `version` e
  historial completo; el toast «Tarea Eliminada» es honesto (la tarea sale de
  todas las lecturas); sobrevive a refresh y a pestañas múltiples.
- **C. Borrado duro diferido (setTimeout 8 s):** descartado. Durante la ventana
  la tarea sigue viva en servidor: un refresh la resucita (contradice el
  toast), cerrar la pestaña cancela el borrado en silencio. Patrón frágil que
  no encaja con «cada afirmación respaldada por artefactos reales».

## Diseño (B)

### Backend

1. `Task.deleted`: `boolean`, `nullable = false`, valor por defecto `false`.
   MapStruct no lo filtra: `TaskResponseDTO` no incluye ese componente.
2. Migración: `ALTER TABLE task ADD COLUMN IF NOT EXISTS deleted BOOLEAN NOT
   NULL DEFAULT FALSE;` en `init.sql` + ALTER manual en el volumen vivo.
3. `TaskRepository`: `findAllByDeletedFalse(Sort)`; la consulta nativa
   `findByStatusNative` añade `AND deleted = false`.
4. `TaskServiceImpl`: `getAllTasks` filtra; `getTaskById` devuelve `null` si
   está borrada; `deleteTask` marca `deleted = true` y guarda (mantiene la
   comprobación `If-Match`); nuevo `restoreTask(id)` que reactiva y devuelve
   la tarea (idempotente).
5. `TaskUseCase.restoreTask`; `TaskController`: `POST /{id}/restore` → 200 con
   `TaskResponseDTO` o 404 si no existe.
6. `TaskExportService`: las tres rutas de exportación excluyen borradas.
7. Stub de `ContractVerificationTest` actualizado con `restoreTask`.

### Frontend

1. `ToastInfo.action?: { label: string; run: () => void }` y botón de acción
   en `toasts-container.html` (clic → `run()` + cerrar el toast).
2. Toast `DELETE_TASK`: `delay` 8000 (ventana dentro de 5–10 s) + acción
   «Deshacer» → `restoreDeletedTask(task)`: POST restore → re-añade la tarea
   normalizada sin duplicar → historial «Restored» (etiqueta «Restaurada») →
   toast de éxito.
3. La entrada DELETED del historial usa la tarea local (corrige el crash con
   `response` nula).
4. Copys: `MESSAGE_WARNING.description` pasa a «¿Estás seguro…? Podrás
   deshacerlo durante unos segundos.»; el aviso de limpieza masiva del sidebar
   se alinea con la realidad (cada tarea terminada queda deshacible).
5. `restoreTask` en `TasksApi` / `TasksServices`.

### Decisiones mías (corregibles)

- **Ventana: 8 s** (dentro del 5–10 s que fija la crítica); al cerrar el
  toast, la ventana se cierra.
- **Limpieza masiva** (sidebar) mantiene el undo por tarea: los toasts
  apilados ya existían; ahora cada una es recuperable. Copys actualizadas.
- **Restore sin `If-Match`**: idempotente; la respuesta incluye la `version`
  nueva para que el estado local quede sincronizado.
- **Nueva acción de historial `Restored`** en inglés (las acciones persistidas
  se quedan en inglés; la etiqueta española vive en `HISTORY_ACTION_LABELS`).

### Fuera de alcance (notas para el usuario)

- Papelera/purga de tareas borradas: se acumulan ocultas en la BD. ¿Purga
  periódica o visible? (pregunta aparcada)
- Undo masivo en un solo toast («Deshacer N tareas»).
- Excluir borradas de `reorder` (el tablero no las manda; la carrera entre
  pestañas se tolera).

## Verificación

- Backend (TDD): delete marca y guarda; `getAllTasks` filtra; restore
  reactiva; controller 200/404; exportaciones excluyen; stub contrato.
- Frontend (TDD): toast con acción; restore re-añade + historial; DELETED con
  datos locales; contenedor pinta el botón; copys.
- Suite completa + `tsc --noEmit` + `ng build`.
- En vivo: ALTER en el volumen, rebuild de imágenes, flujo curl
  (delete → fuera del listado → restore → de vuelta → DELETED + RESTORED en
  historial con `actionDate`).