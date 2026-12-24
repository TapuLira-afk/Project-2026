import { computed, inject, Injectable, signal } from '@angular/core';
import { Task, ReorderItem } from '../models/task';
import { TASK_API, TOAST_API } from '../../shared/tokens/tokens';
import { HISTORY_ACTIONS, TASK_STATUSES, TOAST_MESSAGES, buildErrorToastBody } from '../../shared/constants/constants';
import { ToastInfo } from '../models/toast-info';
import { HistoryManagementService } from './history-management-service';

@Injectable({
  providedIn: 'root',
})
export class TaskManagementService {
  private readonly taskService = inject(TASK_API);
  private readonly toastService = inject(TOAST_API);
  private readonly historyMS = inject(HistoryManagementService);

  readonly tasksToDoCount = computed(() =>
    this.istasks().filter(t => t.status === TASK_STATUSES[0]).length
  );

  readonly tasksInProgressCount = computed(() =>
    this.istasks().filter(t => t.status === TASK_STATUSES[1]).length
  );

  readonly tasksDoneCount = computed(() =>
    this.istasks().filter(t => t.status === TASK_STATUSES[2]).length
  );


  istasks = signal<Task[]>([]);
  searchTerm = signal<string>('');
  searchTagTerm = signal<string>('');

  selectedTags = signal<string[]>([]);

  // F9: estados de carga — feedback inmediato mientras hay peticiones
  // en vuelo (carga inicial, creación y guardado por tarjeta).
  readonly loadingTasks = signal(false);
  readonly creatingTask = signal(false);
  private readonly pendingTaskIdSet = signal<ReadonlySet<number>>(new Set());

  /** F9: si una tarea espera a que se persista un cambio (editar/mover). */
  isTaskPending(taskId: number | undefined): boolean {
    return taskId != null && this.pendingTaskIdSet().has(taskId);
  }

  private markPending(ids: Iterable<number | undefined>): void {
    const valid = [...ids].filter((id): id is number => id != null);
    if (valid.length === 0) return;
    this.pendingTaskIdSet.update(set => new Set([...set, ...valid]));
  }

  private clearPending(ids: Iterable<number | undefined>): void {
    const valid = [...ids].filter((id): id is number => id != null);
    if (valid.length === 0) return;
    this.pendingTaskIdSet.update(set => {
      const next = new Set(set);
      for (const id of valid) next.delete(id);
      return next;
    });
  }

  filteredTasks = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const tags = this.selectedTags(); // array de nombres

    let tasks = this.istasks();

    if (term) {
      // F6: la búsqueda cubre título, descripción y nombres de etiquetas
      // (antes solo el título, sin indicarlo en la interfaz).
      tasks = tasks.filter(t =>
        t.title.toLowerCase().includes(term) ||
        (t.description ?? '').toLowerCase().includes(term) ||
        (t.tag ?? []).some(tg => (tg.name ?? '').toLowerCase().includes(term))
      );
    }

    if (tags.length > 0) {
      tasks = tasks.filter(t =>
        t.tag?.some(tg => tags.includes(tg.name)) ?? false
      );
    }

    return tasks;
  });

  /**
   * Normaliza el array de tareas asegurando que 'tag' sea siempre un array
   * y que no contenga elementos nulos o indefinidos.
   */
  normalizeTasks(tasks: Task[]): Task[] {
    return tasks.map(task => ({
      ...task,
      tag: (task.tag ?? []).filter(t => t != null)
    }));
  }

  createTask(task: Task) {
    this.creatingTask.set(true);
    this.taskService.createTask(task).subscribe({
      next: (response) => {
        this.creatingTask.set(false);
        // Normalizar la tarea recibida
        const normalized = this.normalizeTasks([response])[0];
        console.log('Tarea creada', normalized);
        this.istasks.update((tu) => [...tu, normalized]);

        const msg = TOAST_MESSAGES.CREATE_TASK;
        const toast_msg: ToastInfo = {
          header: msg.header,
          body: msg.bodyTemplate(normalized),
          delay: msg.delay,
          classname: msg.classname,
          icon: msg.icon
        };
        this.toastService.show(toast_msg);

        const history = this.historyMS.historyBuilder(response, HISTORY_ACTIONS.CREATED);

        this.historyMS.addHistory(history);
      },
      error: (err) => {
        this.creatingTask.set(false);
        console.error('Error al crear tarea', err);
        this.showErrorToast(TOAST_MESSAGES.CREATE_TASK_ERROR, 'crear la tarea', err, () => this.createTask(task));
      },
    });
  }

  /**
   * F11: muestra un toast de error con la causa concreta (buildErrorToastBody)
   * y una acción «Reintentar» que repite la operación original con el mismo
   * payload. El delay lo da la constante (8 s) para poder leer y reaccionar.
   */
  private showErrorToast(
    msg: { header: string; delay: number; classname: string; icon: string },
    operation: string,
    err: unknown,
    retry: () => void
  ): void {
    const toast_msg: ToastInfo = {
      header: msg.header,
      body: buildErrorToastBody(err, operation),
      delay: msg.delay,
      classname: msg.classname,
      icon: msg.icon,
      action: { label: 'Reintentar', run: retry },
    };
    this.toastService.show(toast_msg);
  }

  /**
   * Actualiza una tarea en el backend y en la señal local.
   * @param options.suppressToast Silencia el toast genérico «Tarea
   * Actualizada» (p. ej. al añadir/quitar etiquetas, que muestran su
   * propio toast específico).
   */
  updateTask(task: Task, options?: { suppressToast?: boolean }) {
    this.markPending([task.id]);
    this.taskService.updateTask(task).subscribe({
      next: (response) => {
        this.clearPending([task.id]);
        // Normalizar la tarea recibida
        const normalized = this.normalizeTasks([response])[0];
        console.log('Tarea actualizada en backend', normalized);
        const exists = this.istasks().some(t => t.id === normalized.id);
        const previous = this.istasks().find(t => t.id === normalized.id);
        this.istasks.update(tasks => {
          const index = tasks.findIndex(t => t.id === normalized.id);
          if (index === -1) return tasks;

          const updatedTasks = [...tasks];
          updatedTasks[index] = normalized;
          return updatedTasks;
        });

        // Registrar "Actualizada" solo si el conjunto de etiquetas no cambió:
        // añadir/quitar etiquetas genera su propia entrada desde
        // TagManagementService y no debe duplicarse. La comparación es por
        // nombre (tras normalizar, las referencias nunca coinciden).
        if (previous && this.sameTags(previous.tag, normalized.tag)) {
          const history = this.historyMS.historyBuilder(response, HISTORY_ACTIONS.UPDATED);

          this.historyMS.addHistory(history);
        }

        if (exists && !options?.suppressToast) {
          const msg = TOAST_MESSAGES.UPDATE_TASK;
          const toast_msg: ToastInfo = {
            header: msg.header,
            body: msg.bodyTemplate(normalized),
            delay: msg.delay,
            classname: msg.classname,
            icon: msg.icon
          };
          this.toastService.show(toast_msg);
        }
      },
      error: err => {
        this.clearPending([task.id]);
        console.error('Error al actualizar tarea', err);
        this.showErrorToast(TOAST_MESSAGES.UPDATE_TASK_ERROR, 'actualizar la tarea', err, () => this.updateTask(task, options));
      }
    });
  }

  /**
   * Compara dos conjuntos de etiquetas por nombre (ignorando orden), de modo
   * que la comparación no dependa de la identidad de referencia de los
   * objetos tras normalizar.
   */
  private sameTags(a: Task['tag'], b: Task['tag']): boolean {
    const namesA = (a ?? []).map(t => t.name).sort();
    const namesB = (b ?? []).map(t => t.name).sort();
    return namesA.length === namesB.length && namesA.every((name, i) => name === namesB[i]);
  }

  /**
   * Persiste un plan de reordenación (posiciones y estados) en el backend y
   * aplica el resultado a la señal local. Si el plan está vacío no se llama
   * a la API. movedTask es opcional y solo se usa para personalizar el toast.
   */
  reorderTasks(items: ReorderItem[], movedTask?: Task): void {
    if (!items || items.length === 0) return;

    const pendingIds = items.map(i => i.id);
    this.markPending(pendingIds);
    this.taskService.reorderTasks(items).subscribe({
      next: (savedTasks) => {
        this.clearPending(pendingIds);
        // El backend devuelve las tareas guardadas con su @Version
        // actualizada; se fusiona para que el siguiente PUT no mande un ETag
        // obsoleto (evita un 412, p. ej. al quitar una etiqueta tras
        // reordenar).
        const savedById = new Map((savedTasks ?? []).map(t => [t.id, t]));
        this.istasks.update(tasks => tasks.map(t => {
          const item = items.find(i => i.id === t.id);
          if (!item) return t;
          const saved = savedById.get(t.id);
          return { ...t, position: item.position, status: item.status, version: saved?.version ?? t.version };
        }));

        const msg = TOAST_MESSAGES.MOVE_TASK;
        const toast_msg: ToastInfo = {
          header: msg.header,
          body: msg.bodyTemplate(movedTask),
          delay: msg.delay,
          classname: msg.classname,
          icon: msg.icon
        };
        this.toastService.show(toast_msg);
      },
      error: err => {
        this.clearPending(pendingIds);
        console.error('Error al mover las tareas', err);
        this.showErrorToast(TOAST_MESSAGES.REORDER_TASKS_ERROR, 'mover las tareas', err, () => this.reorderTasks(items, movedTask));
      }
    });
  }

  deleteTask(task: Task) {
    this.taskService.deleteTask(task).subscribe({
      next: () => {
        console.log('Tarea eliminada del backend (borrado suave)');
        this.istasks.update(tasks => tasks.filter(t => t.id !== task.id));

        const msg = TOAST_MESSAGES.DELETE_TASK;
        const toast_msg: ToastInfo = {
          header: msg.header,
          body: msg.bodyTemplate(task),
          delay: msg.delay,
          classname: msg.classname,
          icon: msg.icon,
          action: {
            label: 'Deshacer',
            run: () => this.restoreDeletedTask(task),
          },
        };
        this.toastService.show(toast_msg);

        // El borrado suave devuelve 204 sin cuerpo: el historial se construye
        // con la tarea local para no perder la entrada «Deleted».
        const history = this.historyMS.historyBuilder(task, HISTORY_ACTIONS.DELETED);

        this.historyMS.addHistory(history);
      },
      error: err => {
        console.error('Error al eliminar tarea', err);
        this.showErrorToast(TOAST_MESSAGES.DELETE_TASK_ERROR, 'eliminar la tarea', err, () => this.deleteTask(task));
      }
    });
  }

  restoreDeletedTask(task: Task) {
    this.taskService.restoreTask(task.id!).subscribe({
      next: (response) => {
        const normalized = this.normalizeTasks([response])[0];
        console.log('Tarea restaurada', normalized);

        this.istasks.update(tasks => {
          if (tasks.some(t => t.id === normalized.id)) {
            return tasks; // ya presente: no duplicar
          }
          return [...tasks, normalized].sort(
            (a, b) => (a.position ?? 0) - (b.position ?? 0)
          );
        });

        const history = this.historyMS.historyBuilder(normalized, HISTORY_ACTIONS.RESTORED);
        this.historyMS.addHistory(history);

        const msg = TOAST_MESSAGES.RESTORE_TASK;
        this.toastService.show({
          header: msg.header,
          body: msg.bodyTemplate(normalized),
          delay: msg.delay,
          classname: msg.classname,
          icon: msg.icon,
        });
      },
      error: err => {
        console.error('Error al restaurar tarea', err);
        this.showErrorToast(TOAST_MESSAGES.RESTORE_TASK_ERROR, 'restaurar la tarea', err, () => this.restoreDeletedTask(task));
      }
    });
  }

  cleanDoneTasks(): void {
    const tasksDone = this.istasks().filter(t => t.status === 'Done');
    tasksDone.forEach(td => this.deleteTask(td));
  }

  searchTasks(search: string) {
    this.searchTerm.set(search);
  }

  getTagsOfTaskCount(task: Task): number {
    return this.istasks().find(t => t.id === task.id)?.tag?.length ?? 0;
  }

  loadTasks(): void {
    this.loadingTasks.set(true);
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.loadingTasks.set(false);
        this.istasks.set(this.normalizeTasks(tasks));
      },
      error: (err) => {
        this.loadingTasks.set(false);
        console.error('Error al cargar tareas', err);
        this.showErrorToast(TOAST_MESSAGES.LOAD_TASKS_ERROR, 'cargar las tareas', err, () => this.loadTasks());
      }
    });
  }
}