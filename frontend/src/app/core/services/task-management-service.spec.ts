import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { vi } from 'vitest';
import { TaskManagementService } from './task-management-service';
import { Task } from '../models/task';
import { of, throwError, Subject } from 'rxjs';
import { HISTORY_API, TASK_API, TOAST_API } from '../../shared/tokens/tokens';
import { ToastInfo } from '../models/toast-info';
import { HistoryManagementService } from './history-management-service';
import { HISTORY_ACTIONS } from '../../shared/constants/constants';
import { TaskHistory } from '../models/task-history';

describe('TaskManagementService (Integration)', () => {
  let service: TaskManagementService;
  let mockTaskApi: {
    createTask: ReturnType<typeof vi.fn>;
    updateTask: ReturnType<typeof vi.fn>;
    deleteTask: ReturnType<typeof vi.fn>;
    restoreTask: ReturnType<typeof vi.fn>;
    getTasks: ReturnType<typeof vi.fn>;
    reorderTasks: ReturnType<typeof vi.fn>;
  };
  let mockToastApi: {
    show: ReturnType<typeof vi.fn>;
  };
  let mockHistoryApi: {
    getAllHistory: ReturnType<typeof vi.fn>;
    createHistory: ReturnType<typeof vi.fn>;
    deleteHistory: ReturnType<typeof vi.fn>;
    deleteHistoryForTask: ReturnType<typeof vi.fn>;
    deleteAllHistory: ReturnType<typeof vi.fn>;
  };

  const task1: Task = { id: 1, title: 'Task 1', description: 'Desc 1', status: 'To Do' };
  const task2: Task = { id: 2, title: 'Task 2', description: 'Desc 2', status: 'In Progress' };
  const task3: Task = { id: 3, title: 'Another', description: 'Desc 3', status: 'Done' };
  const initialTasks = [task1, task2, task3];

  beforeEach(() => {
    mockTaskApi = {
      createTask: vi.fn(),
      updateTask: vi.fn(),
      deleteTask: vi.fn(),
      restoreTask: vi.fn(),
      getTasks: vi.fn(),
      reorderTasks: vi.fn(),
    };

    mockToastApi = {
      show: vi.fn(),
    };

    mockHistoryApi = {
      getAllHistory: vi.fn().mockReturnValue(of([])),
      createHistory: vi.fn().mockReturnValue(of({})),
      deleteHistory: vi.fn().mockReturnValue(of(null)),
      deleteHistoryForTask: vi.fn().mockReturnValue(of(null)),
      deleteAllHistory: vi.fn().mockReturnValue(of(null)),
    };

    TestBed.configureTestingModule({
      providers: [
        TaskManagementService,
        { provide: TASK_API, useValue: mockTaskApi },
        { provide: TOAST_API, useValue: mockToastApi },
        { provide: HISTORY_API, useValue: mockHistoryApi },
      ],
    });

    service = TestBed.inject(TaskManagementService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have empty initial state', () => {
    expect(service.istasks()).toEqual([]);
    expect(service.searchTerm()).toBe('');
    expect(service.searchTagTerm()).toBe('');
    expect(service.selectedTags()).toEqual([]);
    expect(service.filteredTasks()).toEqual([]);
    expect(service.tasksToDoCount()).toBe(0);
    expect(service.tasksInProgressCount()).toBe(0);
    expect(service.tasksDoneCount()).toBe(0);
  });

  // ─────────────── createTask ───────────────
  describe('createTask', () => {
    it('should add the task to the signal and show toast on success', () => {
      const newTask: Task = { ...task1, tag: [{ id: 1, name: 'frontend' }] };
      const normalizedTask = service.normalizeTasks([newTask])[0];
      mockTaskApi.createTask.mockReturnValue(of(newTask));

      service.createTask(newTask);

      expect(mockTaskApi.createTask).toHaveBeenCalledWith(newTask);
      expect(service.istasks()).toContainEqual(normalizedTask);
      expect(mockToastApi.show).toHaveBeenCalledTimes(1);
      const toastArg = mockToastApi.show.mock.calls[0][0] as ToastInfo;
      expect(toastArg.header).toBeDefined();
      expect(toastArg.body).toContain(newTask.title);
    });

    it('should normalize the task before adding (ensure tag is array)', () => {
      const rawTask: any = { ...task1, tag: null };
      mockTaskApi.createTask.mockReturnValue(of(rawTask));

      service.createTask(rawTask);

      const added = service.istasks()[0];
      expect(added.tag).toEqual([]);
    });

    it('should not modify the signal and should show an error toast if creation fails', () => {
      const newTask = { ...task1 };
      mockTaskApi.createTask.mockReturnValue(throwError(() => new Error('Fail')));

      service.createTask(newTask);

      expect(service.istasks()).toEqual([]);
      expect(mockToastApi.show).toHaveBeenCalledTimes(1);
      const toastArg = mockToastApi.show.mock.calls[0][0] as ToastInfo;
      expect(toastArg.classname).toContain('bg-danger');
      expect(toastArg.body).toContain('crear la tarea');
    });
  });

  // ─────────────── updateTask ───────────────
  describe('updateTask', () => {
    beforeEach(() => {
      service.istasks.set([...initialTasks]);
    });

    it('should update the task in the signal when ID exists', () => {
      const updatedTask: Task = { ...task1, title: 'Updated Title' };
      mockTaskApi.updateTask.mockReturnValue(of(updatedTask));

      service.updateTask(updatedTask);

      const tasks = service.istasks();
      expect(tasks).toHaveLength(3);
      const found = tasks.find(t => t.id === task1.id);
      expect(found?.title).toBe('Updated Title');
      expect(mockToastApi.show).toHaveBeenCalledTimes(1);
      const toastArg = mockToastApi.show.mock.calls[0][0] as ToastInfo;
      expect(toastArg.header).toBe('Tarea Actualizada');
    });

    it('should normalize the updated task before storing', () => {
      const rawUpdated: any = { ...task1, tag: undefined };
      mockTaskApi.updateTask.mockReturnValue(of(rawUpdated));

      service.updateTask(rawUpdated);

      const found = service.istasks().find(t => t.id === task1.id);
      expect(found?.tag).toEqual([]);
    });

    it('should not show the success toast when suppressToast is set (F2)', () => {
      const updatedTask: Task = { ...task1, tag: [] };
      mockTaskApi.updateTask.mockReturnValue(of(updatedTask));

      service.updateTask(updatedTask, { suppressToast: true });

      // El toast genérico se silencia; la tarea se actualiza igual en la señal.
      expect(mockToastApi.show).not.toHaveBeenCalled();
      const found = service.istasks().find(t => t.id === task1.id);
      expect(found).toBeDefined();
    });

    it('should not modify the signal if the task ID is not found', () => {
      const unknownTask: Task = { id: 999, title: 'Ghost', description: '', status: 'To Do' };
      mockTaskApi.updateTask.mockReturnValue(of(unknownTask));

      service.updateTask(unknownTask);

      expect(service.istasks()).toEqual(initialTasks);
    });

    it('should not modify the signal and should show an error toast if update fails', () => {
      const updatedTask = { ...task1, title: 'Fail' };
      mockTaskApi.updateTask.mockReturnValue(throwError(() => new Error('Error')));

      service.updateTask(updatedTask);

      expect(service.istasks()).toEqual(initialTasks);
      expect(mockToastApi.show).toHaveBeenCalledTimes(1);
      const toastArg = mockToastApi.show.mock.calls[0][0] as ToastInfo;
      expect(toastArg.classname).toContain('bg-danger');
      expect(toastArg.body).toContain('actualizar la tarea');
    });

    it('should record UPDATED history when updating a task without changing its tags', () => {
      // La comparación debe ser por nombre de etiqueta, no por identidad de
      // referencia (normalized.tag === task.tag siempre era falsa y la entrada
      // "Actualizada" nunca se registraba).
      const localTask: Task = { id: 1, title: 'Old', description: 'D', status: 'To Do', tag: [{ id: 1, name: 'frontend' }] };
      service.istasks.set([localTask]);
      const response: Task = { ...localTask, title: 'New' };
      const addHistorySpy = vi.spyOn(HistoryManagementService.prototype, 'addHistory');
      mockTaskApi.updateTask.mockReturnValue(of(response));

      service.updateTask(response);

      expect(addHistorySpy).toHaveBeenCalledTimes(1);
      const entry = addHistorySpy.mock.calls[0][0] as TaskHistory;
      expect(entry.action).toBe(HISTORY_ACTIONS.UPDATED);
      addHistorySpy.mockRestore();
    });

    it('should not record UPDATED history when the tag set changed', () => {
      // Añadir/quitar etiquetas genera su propia entrada (Add/Delete Tag) desde
      // TagManagementService; updateTask no debe duplicar con "Actualizada".
      const localTask: Task = { id: 1, title: 'Old', description: 'D', status: 'To Do', tag: [{ id: 1, name: 'frontend' }] };
      service.istasks.set([localTask]);
      const response: Task = { ...localTask, title: 'New', tag: [] };
      const addHistorySpy = vi.spyOn(HistoryManagementService.prototype, 'addHistory');
      mockTaskApi.updateTask.mockReturnValue(of(response));

      service.updateTask(response);

      expect(addHistorySpy).not.toHaveBeenCalled();
      addHistorySpy.mockRestore();
    });
  });

  // ─────────────── reorderTasks ───────────────
  describe('reorderTasks', () => {
    beforeEach(() => {
      service.istasks.set([...initialTasks]);
    });

    it('should persist the order via the API and show a success toast', () => {
      const items = [
        { id: 1, position: 0, status: 'To Do' },
        { id: 2, position: 1, status: 'To Do' },
      ];
      mockTaskApi.reorderTasks.mockReturnValue(of(void 0));
      const movedTask: Task = { ...task1, position: 0 };

      service.reorderTasks(items, movedTask);

      expect(mockTaskApi.reorderTasks).toHaveBeenCalledWith(items);
      expect(mockToastApi.show).toHaveBeenCalledTimes(1);
      const toastArg = mockToastApi.show.mock.calls[0][0] as ToastInfo;
      expect(toastArg.header).toBe('Tarea Movida');
    });

    it('should apply the new position and status to the local signal', () => {
      const items = [{ id: 2, position: 0, status: 'Done' }];
      mockTaskApi.reorderTasks.mockReturnValue(of(void 0));

      service.reorderTasks(items);

      const found = service.istasks().find(t => t.id === 2);
      expect(found?.position).toBe(0);
      expect(found?.status).toBe('Done');
    });

    it('should not call the API when the list of changes is empty', () => {
      service.reorderTasks([]);

      expect(mockTaskApi.reorderTasks).not.toHaveBeenCalled();
    });

    it('should merge the version returned by the API into the local signal', () => {
      // /reorder devuelve las tareas guardadas con su versión actualizada;
      // sin fusionarla, el siguiente PUT mandaría un ETag obsoleto y recibiría
      // un 412 (p. ej. al quitar una etiqueta tras reordenar).
      const items = [{ id: 2, position: 0, status: 'Done' }];
      const savedTasks: Task[] = [
        { id: 2, title: 'Task 2', description: 'Desc 2', status: 'Done', version: 8, position: 0, tag: [] },
      ];
      mockTaskApi.reorderTasks.mockReturnValue(of(savedTasks));

      service.reorderTasks(items);

      const found = service.istasks().find(t => t.id === 2);
      expect(found?.version).toBe(8);
      expect(found?.position).toBe(0);
      expect(found?.status).toBe('Done');
    });

    it('should not modify the signal and should show an error toast if reordering fails', () => {
      const items = [{ id: 1, position: 5, status: 'Done' }];
      mockTaskApi.reorderTasks.mockReturnValue(throwError(() => new Error('Error')));

      service.reorderTasks(items);

      expect(service.istasks()).toEqual(initialTasks);
      expect(mockToastApi.show).toHaveBeenCalledTimes(1);
      const toastArg = mockToastApi.show.mock.calls[0][0] as ToastInfo;
      expect(toastArg.classname).toContain('bg-danger');
      expect(toastArg.body).toContain('mover las tareas');
    });
  });

  // ─────────────── deleteTask ───────────────
  describe('deleteTask', () => {
    beforeEach(() => {
      service.istasks.set([...initialTasks]);
    });

    it('should remove the task and show toast on successful deletion', () => {
      mockTaskApi.deleteTask.mockReturnValue(of(task1));

      service.deleteTask(task1);

      expect(mockTaskApi.deleteTask).toHaveBeenCalledWith(task1);
      expect(service.istasks()).not.toContainEqual(task1);
      expect(service.istasks()).toHaveLength(2);
      expect(mockToastApi.show).toHaveBeenCalledTimes(1);
      const toastArg = mockToastApi.show.mock.calls[0][0] as ToastInfo;
      expect(toastArg.body).toContain(task1.title);
    });

    it('should not modify the signal and should show an error toast if deletion fails', () => {
      mockTaskApi.deleteTask.mockReturnValue(throwError(() => new Error('Error')));

      service.deleteTask(task1);

      expect(service.istasks()).toEqual(initialTasks);
      expect(mockToastApi.show).toHaveBeenCalledTimes(1);
      const toastArg = mockToastApi.show.mock.calls[0][0] as ToastInfo;
      expect(toastArg.classname).toContain('bg-danger');
      expect(toastArg.body).toContain('eliminar la tarea');
    });

    // ─── F1: deshacer borrado ───
    it('should offer an undo action in the delete toast (F1)', () => {
      mockTaskApi.deleteTask.mockReturnValue(of(void 0));

      service.deleteTask(task1);

      const toastArg = mockToastApi.show.mock.calls[0][0] as ToastInfo;
      expect(toastArg.action).toBeDefined();
      expect(toastArg.action?.label).toBe('Deshacer');
      expect(toastArg.delay).toBe(8000);
    });

    it('should restore the task and record history when the undo action runs (F1)', () => {
      mockTaskApi.deleteTask.mockReturnValue(of(void 0));
      const restored: Task = { ...task1, tag: [], version: 1 };
      mockTaskApi.restoreTask.mockReturnValue(of(restored));

      service.deleteTask(task1);
      const toastArg = mockToastApi.show.mock.calls[0][0] as ToastInfo;

      toastArg.action?.run();

      expect(mockTaskApi.restoreTask).toHaveBeenCalledWith(task1.id);
      expect(service.istasks()).toHaveLength(3);
      expect(service.istasks()).toContainEqual(expect.objectContaining({ id: task1.id }));

      const restoredCall = mockHistoryApi.createHistory.mock.calls
        .map(call => call[0] as TaskHistory)
        .find(history => history.action === HISTORY_ACTIONS.RESTORED);
      expect(restoredCall).toBeDefined();
      expect(restoredCall?.values.id).toBe(task1.id);
    });
  });

  // ─────────────── cleanDoneTasks ───────────────
  describe('cleanDoneTasks', () => {
    it('should call deleteTask for every Done task and remove them', () => {
      const tasks: Task[] = [
        { id: 1, title: 'Done 1', description: '', status: 'Done' },
        { id: 2, title: 'In Progress', description: '', status: 'In Progress' },
        { id: 3, title: 'Done 2', description: '', status: 'Done' },
      ];
      service.istasks.set(tasks);
      mockTaskApi.deleteTask.mockImplementation((task: Task) => of(task));

      service.cleanDoneTasks();

      expect(mockTaskApi.deleteTask).toHaveBeenCalledTimes(2);
      expect(mockTaskApi.deleteTask).toHaveBeenCalledWith(tasks[0]);
      expect(mockTaskApi.deleteTask).toHaveBeenCalledWith(tasks[2]);
      expect(service.istasks()).toEqual([tasks[1]]);
    });

    it('should not call deleteTask if there are no Done tasks', () => {
      const tasks: Task[] = [
        { id: 1, title: 'To Do', description: '', status: 'To Do' },
      ];
      service.istasks.set(tasks);

      service.cleanDoneTasks();

      expect(mockTaskApi.deleteTask).not.toHaveBeenCalled();
      expect(service.istasks()).toEqual(tasks);
    });
  });

  // ─────────────── searchTasks and filteredTasks ───────────────
  describe('searchTasks', () => {
    beforeEach(() => {
      service.istasks.set([...initialTasks]);
    });

    it('should update search term and filter tasks by title (case-insensitive)', () => {
      service.searchTasks('task');
      expect(service.searchTerm()).toBe('task');
      const filtered = service.filteredTasks();
      expect(filtered).toHaveLength(2);
      expect(filtered.every(t => t.title.toLowerCase().includes('task'))).toBe(true);
    });

    it('should return all tasks when search term is empty or spaces', () => {
      service.searchTasks('   ');
      expect(service.filteredTasks()).toHaveLength(3);

      service.searchTasks('');
      expect(service.filteredTasks()).toHaveLength(3);
    });

    it('should return empty array if no task matches', () => {
      service.searchTasks('xyznotfound');
      expect(service.filteredTasks()).toEqual([]);
    });
  });

  // ─────────────── búsqueda amplia (F6: título + descripción + etiquetas) ───────────────
  describe('búsqueda amplia (F6)', () => {
    const taskDesc: Task = {
      id: 10,
      title: 'Preparar informe',
      description: 'Revisar métricas del sprint',
      status: 'To Do'
    };
    const taskTagged: Task = {
      id: 11,
      title: 'Deploy',
      description: '',
      status: 'Done',
      tag: [{ id: 3, name: 'urgente' }]
    };

    beforeEach(() => {
      service.istasks.set([...initialTasks, taskDesc, taskTagged]);
    });

    it('should find a task by description when the title does not match', () => {
      service.searchTasks('métricas');
      const filtered = service.filteredTasks();
      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe(10);
    });

    it('should find a task by tag name, case-insensitive', () => {
      service.searchTasks('URGENTE');
      const filtered = service.filteredTasks();
      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe(11);
    });

    it('should still match by title (regression)', () => {
      service.searchTasks('Another');
      const filtered = service.filteredTasks();
      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe(3);
    });

    it('should not match a term that appears in no field', () => {
      service.searchTasks('zzz-no-existe');
      expect(service.filteredTasks()).toEqual([]);
    });

    it('should handle tasks without description or tags', () => {
      service.istasks.set([{ id: 20, title: 'Solo título', status: 'To Do' } as Task]);
      service.searchTasks('cualquier');
      expect(service.filteredTasks()).toEqual([]);
      service.searchTasks('solo');
      expect(service.filteredTasks()).toHaveLength(1);
    });
  });

  // ─────────────── selectedTags and tag filtering ───────────────
  describe('selectedTags', () => {
    const taskWithTags: Task = { ...task1, tag: [{ id: 1, name: 'frontend' }] };
    const taskWithoutTags: Task = { ...task2, tag: [] };
    const taskWithOtherTag: Task = { ...task3, tag: [{ id: 2, name: 'backend' }] };

    beforeEach(() => {
      service.istasks.set([taskWithTags, taskWithoutTags, taskWithOtherTag]);
    });

    it('should filter tasks by selected tag names', () => {
      service.selectedTags.set(['frontend']);
      expect(service.filteredTasks()).toEqual([taskWithTags]);
    });

    it('should combine search term and tag filter', () => {
      service.searchTasks('task');
      service.selectedTags.set(['frontend']);
      const filtered = service.filteredTasks();
      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe(taskWithTags.id);
    });

    it('should return empty if no task has the selected tag', () => {
      service.selectedTags.set(['nonexistent']);
      expect(service.filteredTasks()).toEqual([]);
    });

    it('should ignore tag filter if no tags selected', () => {
      service.selectedTags.set([]);
      expect(service.filteredTasks()).toHaveLength(3);
    });

    it('should exclude tasks with undefined tag when filtering by tags', () => {
      // Tarea con tag undefined
      const taskWithUndefinedTag: Task = { ...task2, tag: undefined } as any;
      service.istasks.set([taskWithTags, taskWithUndefinedTag]);

      service.selectedTags.set(['frontend']);

      expect(service.filteredTasks()).toEqual([taskWithTags]);
      expect(service.filteredTasks()).not.toContainEqual(taskWithUndefinedTag);
    });
  });

  // ─────────────── loadTasks ───────────────
  describe('loadTasks', () => {
    it('should load tasks and normalize them', () => {
      const rawTasks: any[] = [
        { id: 1, title: 'A', description: '', status: 'To Do', tag: null },
        { id: 2, title: 'B', description: '', status: 'In Progress', tag: [{ id: 1, name: 'x' }] },
      ];
      mockTaskApi.getTasks.mockReturnValue(of(rawTasks));

      service.loadTasks();

      expect(mockTaskApi.getTasks).toHaveBeenCalled();
      expect(service.istasks()).toHaveLength(2);
      expect(service.istasks()[0].tag).toEqual([]);
      expect(service.istasks()[1].tag).toEqual([{ id: 1, name: 'x' }]);
    });

    it('should not change signal if loading fails', () => {
      mockTaskApi.getTasks.mockReturnValue(throwError(() => new Error('Error')));
      const previousTasks = [...initialTasks];
      service.istasks.set(previousTasks);

      service.loadTasks();

      expect(service.istasks()).toEqual(previousTasks);
      expect(mockToastApi.show).toHaveBeenCalledTimes(1);
      const toastArg = mockToastApi.show.mock.calls[0][0] as ToastInfo;
      expect(toastArg.classname).toContain('bg-danger');
      expect(toastArg.body).toContain('cargar las tareas');
    });
  });

  // ─────────────── F11: errores específicos y «Reintentar» ───────────────
  describe('F11 errores específicos y acción Reintentar', () => {
    const lastToast = () =>
      mockToastApi.show.mock.calls[mockToastApi.show.mock.calls.length - 1][0] as ToastInfo;

    /** Simula el HttpErrorResponse que emite Angular (status + cuerpo ApiError). */
    const httpError = (status: number, body?: unknown) => ({ status, error: body });

    it('fallo de red: indica la falta de conexión y ofrece Reintentar con el mismo payload', () => {
      const newTask: Task = { ...task1 };
      mockTaskApi.createTask.mockReturnValue(throwError(() => new Error('Fail')));

      service.createTask(newTask);

      const toast = lastToast();
      expect(toast.body).toContain('no hay conexión');
      expect(toast.action?.label).toBe('Reintentar');
      toast.action!.run();
      expect(mockTaskApi.createTask).toHaveBeenCalledTimes(2);
      expect(mockTaskApi.createTask).toHaveBeenLastCalledWith(newTask);
    });

    it('400 con fieldErrors: indica la causa concreta e incluye el detalle del backend', () => {
      mockTaskApi.createTask.mockReturnValue(throwError(() =>
        httpError(400, {
          status: 400,
          error: 'Validation failed',
          fieldErrors: { title: 'El título no puede superar 20 caracteres.' },
        })));

      service.createTask({ ...task1 });

      const toast = lastToast();
      expect(toast.body).toContain('los datos enviados no son válidos');
      expect(toast.body).toContain('no puede superar 20 caracteres');
    });

    it('412: indica que la tarea fue modificada por otro usuario', () => {
      mockTaskApi.updateTask.mockReturnValue(throwError(() =>
        httpError(412, { status: 412, error: 'The resource was modified by another user.' })));

      service.updateTask({ ...task1, title: 'X' });

      expect(lastToast().body).toContain('modificada por otro usuario');
    });

    it('500: indica el fallo del servidor y su código', () => {
      mockTaskApi.getTasks.mockReturnValue(throwError(() =>
        httpError(500, { status: 500, error: 'Internal Server Error' })));

      service.loadTasks();

      const toast = lastToast();
      expect(toast.body).toContain('el servidor ha fallado');
      expect(toast.body).toContain('(500)');
    });

    it('reintentar un movimiento reenvía el mismo plan', () => {
      const items = [{ id: 1, position: 5, status: 'Done' }];
      mockTaskApi.reorderTasks.mockReturnValue(throwError(() => new Error('x')));

      service.reorderTasks(items);
      lastToast().action!.run();

      expect(mockTaskApi.reorderTasks).toHaveBeenCalledTimes(2);
      expect(mockTaskApi.reorderTasks).toHaveBeenLastCalledWith(items);
    });

    it('reintentar la carga inicial vuelve a pedir la lista', () => {
      mockTaskApi.getTasks.mockReturnValue(throwError(() => new Error('x')));

      service.loadTasks();
      lastToast().action!.run();

      expect(mockTaskApi.getTasks).toHaveBeenCalledTimes(2);
    });

    it('actualizar, eliminar y restaurar también ofrecen Reintentar', () => {
      mockTaskApi.updateTask.mockReturnValue(throwError(() => new Error('x')));
      service.updateTask({ ...task1 });
      expect(lastToast().action?.label).toBe('Reintentar');

      mockTaskApi.deleteTask.mockReturnValue(throwError(() => new Error('x')));
      service.deleteTask(task1);
      expect(lastToast().action?.label).toBe('Reintentar');

      mockTaskApi.restoreTask.mockReturnValue(throwError(() => new Error('x')));
      service.restoreDeletedTask(task1);
      expect(lastToast().action?.label).toBe('Reintentar');
    });
  });

  // ─────────────── normalizeTasks (público) ───────────────
  describe('normalizeTasks', () => {
    it('should convert undefined/null tag to empty array and remove null/undefined items', () => {
      const raw: any[] = [
        { id: 1, title: 'A', description: '', status: 'To Do', tag: undefined },
        { id: 2, title: 'B', description: '', status: 'To Do', tag: [null, { id: 1, name: 'x' }, undefined] },
      ];
      const normalized = service.normalizeTasks(raw);
      expect(normalized[0].tag).toEqual([]);
      expect(normalized[1].tag).toEqual([{ id: 1, name: 'x' }]);
    });

    it('should not mutate original objects', () => {
      const original = { id: 1, title: 'A', description: '', status: 'To Do', tag: [{ id: 1, name: 'x' }] };
      const result = service.normalizeTasks([original]);
      expect(result[0]).not.toBe(original);
      expect(original.tag).toEqual([{ id: 1, name: 'x' }]);
    });
  });

  // ─────────────── counts (computed) ───────────────
  describe('task counts', () => {
    it('should compute counts correctly based on status', () => {
      service.istasks.set([
        { ...task1, status: 'To Do' },
        { ...task2, status: 'To Do' },
        { ...task3, status: 'In Progress' },
        { id: 4, title: 'Done1', description: '', status: 'Done' },
        { id: 5, title: 'Done2', description: '', status: 'Done' },
      ]);

      expect(service.tasksToDoCount()).toBe(2);
      expect(service.tasksInProgressCount()).toBe(1);
      expect(service.tasksDoneCount()).toBe(2);
    });

    it('should update counts when tasks change', () => {
      service.istasks.set([task1, task2, task3]);
      expect(service.tasksToDoCount()).toBe(1);
      expect(service.tasksInProgressCount()).toBe(1);
      expect(service.tasksDoneCount()).toBe(1);

      service.istasks.update(tasks => tasks.map(t => t.id === task1.id ? { ...t, status: 'Done' } : t));
      expect(service.tasksToDoCount()).toBe(0);
      expect(service.tasksDoneCount()).toBe(2);
    });
  });

  // ─────────────── getTagsOfTaskCount ───────────────
  describe('getTagsOfTaskCount', () => {
    it('should return the number of tags for a given task', () => {
      const taskWithTags: Task = { ...task1, tag: [{ id: 1, name: 'a' }, { id: 2, name: 'b' }] };
      service.istasks.set([taskWithTags]);

      expect(service.getTagsOfTaskCount(taskWithTags)).toBe(2);
    });

    it('should return 0 if task has no tags or tag is empty', () => {
      service.istasks.set([task1, { ...task2, tag: [] }]);
      expect(service.getTagsOfTaskCount(task1)).toBe(0);
      expect(service.getTagsOfTaskCount(task2)).toBe(0);
    });

    it('should return 0 if task not found', () => {
      const unknown: Task = { id: 999, title: 'X', description: '', status: 'To Do' };
      service.istasks.set([task1]);
      expect(service.getTagsOfTaskCount(unknown)).toBe(0);
    });
  });

  // ─────────────── F9: estados de carga ───────────────
  describe('estados de carga (F9)', () => {
    it('empieza sin cargas activas', () => {
      expect(service.loadingTasks()).toBe(false);
      expect(service.creatingTask()).toBe(false);
      expect(service.isTaskPending(1)).toBe(false);
    });

    it('loadTasks activa loadingTasks hasta que responde', () => {
      const subject = new Subject<Task[]>();
      mockTaskApi.getTasks.mockReturnValue(subject.asObservable());

      service.loadTasks();
      expect(service.loadingTasks()).toBe(true);

      subject.next(initialTasks);
      expect(service.loadingTasks()).toBe(false);
      expect(service.istasks()).toHaveLength(3);
    });

    it('loadTasks apaga loadingTasks si la carga falla', () => {
      const subject = new Subject<Task[]>();
      mockTaskApi.getTasks.mockReturnValue(subject.asObservable());

      service.loadTasks();
      subject.error(new Error('boom'));
      expect(service.loadingTasks()).toBe(false);
    });

    it('createTask activa creatingTask durante la llamada', () => {
      const subject = new Subject<Task>();
      mockTaskApi.createTask.mockReturnValue(subject.asObservable());

      service.createTask(task1);
      expect(service.creatingTask()).toBe(true);

      subject.next({ ...task1, id: 10 });
      expect(service.creatingTask()).toBe(false);
    });

    it('createTask apaga creatingTask si la creación falla', () => {
      const subject = new Subject<Task>();
      mockTaskApi.createTask.mockReturnValue(subject.asObservable());

      service.createTask(task1);
      subject.error(new Error('boom'));
      expect(service.creatingTask()).toBe(false);
    });

    it('updateTask marca la tarea como pendiente hasta la respuesta', () => {
      const subject = new Subject<Task>();
      mockTaskApi.updateTask.mockReturnValue(subject.asObservable());
      service.istasks.set([...initialTasks]);

      service.updateTask({ ...task1, title: 'Cambiado' });
      expect(service.isTaskPending(1)).toBe(true);

      subject.next({ ...task1, title: 'Cambiado' });
      expect(service.isTaskPending(1)).toBe(false);
    });

    it('updateTask limpia el pendiente si la actualización falla', () => {
      const subject = new Subject<Task>();
      mockTaskApi.updateTask.mockReturnValue(subject.asObservable());
      service.istasks.set([...initialTasks]);

      service.updateTask({ ...task1, title: 'Cambiado' });
      subject.error(new Error('boom'));
      expect(service.isTaskPending(1)).toBe(false);
    });

    it('reorderTasks marca todas las tareas del plan como pendientes', () => {
      const subject = new Subject<Task[]>();
      mockTaskApi.reorderTasks.mockReturnValue(subject.asObservable());
      service.istasks.set([...initialTasks]);

      service.reorderTasks([
        { id: 1, position: 0, status: 'To Do' },
        { id: 2, position: 1, status: 'In Progress' },
      ]);
      expect(service.isTaskPending(1)).toBe(true);
      expect(service.isTaskPending(2)).toBe(true);

      subject.next([]);
      expect(service.isTaskPending(1)).toBe(false);
      expect(service.isTaskPending(2)).toBe(false);
    });

    it('reorderTasks con plan vacío no llama a la API ni deja pendientes', () => {
      service.reorderTasks([]);
      expect(mockTaskApi.reorderTasks).not.toHaveBeenCalled();
      expect(service.isTaskPending(1)).toBe(false);
    });
  });
});