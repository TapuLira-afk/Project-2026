import { computed, inject, Injectable, signal } from '@angular/core';
import { Task } from '../models/task';
import { TASK_API, TOAST_API } from '../../shared/tokens/tokens';
import { HISTORY_ACTIONS, TASK_STATUSES, TOAST_MESSAGES } from '../../shared/constants/constants';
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

  filteredTasks = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const tags = this.selectedTags(); // array de nombres

    let tasks = this.istasks();

    if (term) {
      tasks = tasks.filter(t => t.title.toLowerCase().includes(term));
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
    this.taskService.createTask(task).subscribe({
      next: (response) => {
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
      error: (err) => console.error('Error al crear tarea', err),
    });
  }

  updateTask(task: Task) {
    this.taskService.updateTask(task).subscribe({
      next: (response) => {
        // Normalizar la tarea recibida
        const normalized = this.normalizeTasks([response])[0];
        console.log('Tarea actualizada en backend', normalized);
        this.istasks.update(tasks => {
          const index = tasks.findIndex(t => t.id === normalized.id);
          if (index === -1) return tasks;

          if (normalized.tag === task.tag) {
            const history = this.historyMS.historyBuilder(response, HISTORY_ACTIONS.UPDATED);

            this.historyMS.addHistory(history);
          }

          const updatedTasks = [...tasks];
          updatedTasks[index] = normalized;
          return updatedTasks;
        });
      },
      error: err => console.error('Error al actualizar tarea', err)
    });
  }

  deleteTask(task: Task) {
    this.taskService.deleteTask(task).subscribe({
      next: (response) => {
        console.log('Tarea eliminada del backend', response);
        this.istasks.update(tasks => tasks.filter(t => t.id !== task.id));

        const msg = TOAST_MESSAGES.DELETE_TASK;
        const toast_msg: ToastInfo = {
          header: msg.header,
          body: msg.bodyTemplate(task),
          delay: msg.delay,
          classname: msg.classname,
          icon: msg.icon
        };
        this.toastService.show(toast_msg);

        const history = this.historyMS.historyBuilder(response, HISTORY_ACTIONS.DELETED);

        this.historyMS.addHistory(history);
      },
      error: err => console.error('Error al eliminar tarea', err)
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
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.istasks.set(this.normalizeTasks(tasks));
      },
      error: (err) => console.error('Error al cargar tareas', err)
    });
  }
}