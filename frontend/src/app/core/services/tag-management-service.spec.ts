import { TestBed } from '@angular/core/testing';
import { TagManagementService } from './tag-management-service';
import { Task } from '../models/task';
import { Tag } from '../models/tag';
import { of, throwError } from 'rxjs';
import { HISTORY_API, TAG_API, TOAST_API } from '../../shared/tokens/tokens';
import { TaskManagementService } from './task-management-service';
import { signal } from '@angular/core';
import { HistoryManagementService } from './history-management-service';
import { ToastInfo } from '../models/toast-info';
import { HISTORY_ACTIONS } from '../../shared/constants/constants';

describe('TagManagementService (Integration)', () => {
  let service: TagManagementService;
  let mockTaskMs: {
    istasks: ReturnType<typeof signal<Task[]>>;
    updateTask: ReturnType<typeof vi.fn>;
  };
  let mockTagApi: {
    getOrCreateTag: ReturnType<typeof vi.fn>;
  };
  let mockHistoryMS: {
    historyBuilder: ReturnType<typeof vi.fn>;
    addHistory: ReturnType<typeof vi.fn>;
  };
  let mockToastApi: {
    show: ReturnType<typeof vi.fn>;
  };

  const task1: Task = { id: 1, title: 'Task 1', description: '', status: 'To Do', tag: [{ id: 1, name: 'frontend' }] };
  const task2: Task = { id: 2, title: 'Task 2', description: '', status: 'In Progress', tag: [] };
  const taskNoTags: Task = { id: 3, title: 'Task 3', description: '', status: 'Done' }; // tag undefined

  beforeEach(() => {
    mockTaskMs = {
      istasks: signal<Task[]>([]),
      updateTask: vi.fn(),
    };

    mockTagApi = {
      getOrCreateTag: vi.fn(),
    };

    mockHistoryMS = {
      historyBuilder: vi.fn().mockReturnValue({}),
      addHistory: vi.fn(),
    };

    mockToastApi = {
      show: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        TagManagementService,
        { provide: TaskManagementService, useValue: mockTaskMs },
        { provide: TAG_API, useValue: mockTagApi },
        { provide: HistoryManagementService, useValue: mockHistoryMS },
        { provide: HISTORY_API, useValue: {} },
        { provide: TOAST_API, useValue: mockToastApi },
      ],
    });

    service = TestBed.inject(TagManagementService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('isActiveTags', () => {
    it('should flatten tags from all tasks, ignoring tasks without tag array', () => {
      mockTaskMs.istasks.set([task1, task2, taskNoTags]);
      const activeTags = service.isActiveTags();
      expect(activeTags).toEqual([{ id: 1, name: 'frontend' }]);
    });

    it('should return empty array when no tasks have tags', () => {
      mockTaskMs.istasks.set([task2, taskNoTags]);
      expect(service.isActiveTags()).toEqual([]);
    });

    it('should filter out null/undefined tags within tag array', () => {
      const taskWithBadTags: Task = { ...task1, tag: [null, { id: 2, name: 'backend' }, undefined] as any };
      mockTaskMs.istasks.set([taskWithBadTags]);
      expect(service.isActiveTags()).toEqual([{ id: 2, name: 'backend' }]);
    });
  });

  describe('TagPopoverShown', () => {
    it('should do nothing if task.id is missing', () => {
      const taskWithoutId: Task = { id: undefined, title: 'No id', description: '', status: 'To Do' };
      const spySetTimeout = vi.spyOn(global, 'setTimeout');
      const spyGetElementById = vi.spyOn(document, 'getElementById');

      service.TagPopoverShown(taskWithoutId);

      expect(spySetTimeout).not.toHaveBeenCalled();
      expect(spyGetElementById).not.toHaveBeenCalled();
    });

    it('should focus the input element after a timeout', () => {
      vi.useFakeTimers();
      const task: Task = { ...task1 };
      const focusSpy = vi.fn();
      const mockInput = { focus: focusSpy } as unknown as HTMLInputElement;
      const spyGetElementById = vi.spyOn(document, 'getElementById').mockReturnValue(mockInput);

      service.TagPopoverShown(task);

      expect(focusSpy).not.toHaveBeenCalled();

      vi.advanceTimersByTime(0);
      expect(spyGetElementById).toHaveBeenCalledWith('tag-input-1');
      expect(focusSpy).toHaveBeenCalledTimes(1);
    });

    it('should handle missing input element gracefully', () => {
      vi.useFakeTimers();
      const task: Task = { ...task1 };
      vi.spyOn(document, 'getElementById').mockReturnValue(null);
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { });

      expect(() => {
        service.TagPopoverShown(task);
        vi.advanceTimersByTime(0);
      }).not.toThrow();

      expect(consoleSpy).not.toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('addTagToTask', () => {
    let inputElement: HTMLInputElement;

    beforeEach(() => {
      inputElement = { value: '  newTag  ', focus: vi.fn() } as any;
      service.isAddingTag.set(false);
      mockTaskMs.istasks.set([task1, task2]);
      mockTagApi.getOrCreateTag.mockClear();
      mockTaskMs.updateTask.mockClear();
      mockHistoryMS.historyBuilder.mockClear();
      mockHistoryMS.addHistory.mockClear();
    });

    it('should handle task with undefined tag by treating it as empty array', () => {
      const taskWithoutTag: Task = { id: 10, title: 'No tag', description: '', status: 'To Do' };
      mockTaskMs.istasks.set([taskWithoutTag]);
      const newTag: Tag = { id: 20, name: 'new' };
      mockTagApi.getOrCreateTag.mockReturnValue(of(newTag));

      service.addTagToTask(taskWithoutTag, inputElement);

      const expectedTask = { ...taskWithoutTag, tag: [newTag] };
      expect(mockTagApi.getOrCreateTag).toHaveBeenCalledWith({ name: 'newTag' });
      expect(mockTaskMs.updateTask).toHaveBeenCalledWith(expectedTask);
      expect(mockHistoryMS.historyBuilder).toHaveBeenCalledWith(expectedTask, expect.any(String));
      expect(mockHistoryMS.addHistory).toHaveBeenCalled();
      expect(service.isAddingTag()).toBe(false);
    });

    it('should do nothing if isAddingTag is true', () => {
      service.isAddingTag.set(true);
      service.addTagToTask(task1, inputElement);

      expect(mockTagApi.getOrCreateTag).not.toHaveBeenCalled();
      expect(mockTaskMs.updateTask).not.toHaveBeenCalled();
      expect(mockHistoryMS.historyBuilder).not.toHaveBeenCalled();
      expect(mockHistoryMS.addHistory).not.toHaveBeenCalled();
      expect(service.isAddingTag()).toBe(true);
    });

    it('should reset isAddingTag to false and do nothing if input value is empty', () => {
      inputElement.value = '   ';
      service.addTagToTask(task1, inputElement);

      expect(service.isAddingTag()).toBe(false);
      expect(mockTagApi.getOrCreateTag).not.toHaveBeenCalled();
      expect(mockTaskMs.updateTask).not.toHaveBeenCalled();
      expect(mockHistoryMS.historyBuilder).not.toHaveBeenCalled();
      expect(mockHistoryMS.addHistory).not.toHaveBeenCalled();
    });

    it('should reset isAddingTag to false and do nothing if task not found', () => {
      const unknownTask: Task = { id: 999, title: 'Ghost', description: '', status: 'To Do' };
      service.addTagToTask(unknownTask, inputElement);

      expect(service.isAddingTag()).toBe(false);
      expect(mockTagApi.getOrCreateTag).not.toHaveBeenCalled();
      expect(mockTaskMs.updateTask).not.toHaveBeenCalled();
      expect(mockHistoryMS.historyBuilder).not.toHaveBeenCalled();
      expect(mockHistoryMS.addHistory).not.toHaveBeenCalled();
    });

    it('should add tag if it does not already exist and call updateTask', () => {
      const newTag: Tag = { id: 2, name: 'backend' };
      mockTagApi.getOrCreateTag.mockReturnValue(of(newTag));

      service.addTagToTask(task1, inputElement);

      const expectedTask = { ...task1, tag: [...task1.tag!, newTag] };
      expect(mockTagApi.getOrCreateTag).toHaveBeenCalledWith({ name: 'newTag' });
      expect(mockTaskMs.updateTask).toHaveBeenCalledTimes(1);
      expect(mockTaskMs.updateTask).toHaveBeenCalledWith(expectedTask);
      expect(mockHistoryMS.historyBuilder).toHaveBeenCalledWith(expectedTask, expect.any(String));
      expect(mockHistoryMS.addHistory).toHaveBeenCalled();
      expect(inputElement.value).toBe('');
      expect(service.isAddingTag()).toBe(false);
    });

    it('should not call updateTask if tag already exists, but keep the input value and warn (F3)', () => {
      const existingTag = task1.tag![0]; // { id: 1, name: 'frontend' }
      mockTagApi.getOrCreateTag.mockReturnValue(of(existingTag));
      inputElement.value = 'frontend';

      service.addTagToTask(task1, inputElement);

      expect(mockTagApi.getOrCreateTag).toHaveBeenCalledWith({ name: 'frontend' });
      expect(mockTaskMs.updateTask).not.toHaveBeenCalled();
      expect(mockHistoryMS.historyBuilder).not.toHaveBeenCalled();
      expect(mockHistoryMS.addHistory).not.toHaveBeenCalled();
      // F3: se conserva el valor para que el usuario pueda editarlo y se
      // informa con exactitud en vez de tragarse el input en silencio.
      expect(inputElement.value).toBe('frontend');
      expect(service.duplicateTagWarning()).toEqual({ taskId: 1, tagName: 'frontend' });
      expect(service.isAddingTag()).toBe(false);
    });

    it('should clear a previous duplicate warning when a new tag is added successfully (F3)', () => {
      service.duplicateTagWarning.set({ taskId: 1, tagName: 'frontend' });
      const newTag: Tag = { id: 2, name: 'backend' };
      mockTagApi.getOrCreateTag.mockReturnValue(of(newTag));

      service.addTagToTask(task1, inputElement);

      expect(mockTaskMs.updateTask).toHaveBeenCalledTimes(1);
      expect(service.duplicateTagWarning()).toBeNull();
    });

    it('clearDuplicateTagWarning should reset the warning signal (F3)', () => {
      service.duplicateTagWarning.set({ taskId: 2, tagName: 'backend' });

      service.clearDuplicateTagWarning();

      expect(service.duplicateTagWarning()).toBeNull();
    });

    it('should handle error from getOrCreateTag and reset flag', () => {
      mockTagApi.getOrCreateTag.mockReturnValue(throwError(() => new Error('Error')));
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { });

      service.addTagToTask(task1, inputElement);

      expect(mockTaskMs.updateTask).not.toHaveBeenCalled();
      expect(mockHistoryMS.historyBuilder).not.toHaveBeenCalled();
      expect(mockHistoryMS.addHistory).not.toHaveBeenCalled();
      expect(service.isAddingTag()).toBe(false);
      expect(consoleSpy).toHaveBeenCalledWith('Error al crear etiqueta', expect.any(Error));
      consoleSpy.mockRestore();
    });

    // ─── F21: el fallo debe ser visible para el usuario, no solo la consola ───
    it('F21: cuando falla getOrCreateTag muestra un toast con la causa y «Reintentar»', () => {
      const httpError = { status: 500, message: 'Server Error' };
      mockTagApi.getOrCreateTag.mockReturnValue(throwError(() => httpError));
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { });

      service.addTagToTask(task1, inputElement);

      expect(mockToastApi.show).toHaveBeenCalledTimes(1);
      const toast = mockToastApi.show.mock.calls[0][0] as ToastInfo;
      expect(toast.header).toBe('Error');
      expect(toast.body).toContain('No se ha podido añadir la etiqueta');
      expect(toast.body).toContain('500');
      expect(toast.classname).toContain('bg-danger');
      expect(toast.icon).toContain('exclamation-triangle');
      expect(toast.action?.label).toBe('Reintentar');
      expect(typeof toast.action?.run).toBe('function');

      consoleSpy.mockRestore();
    });

    it('F21: «Reintentar» repite la operación original con el mismo payload', () => {
      mockTagApi.getOrCreateTag.mockReturnValueOnce(throwError(() => ({ status: 500 })));
      const newTag: Tag = { id: 30, name: 'newTag' };
      mockTagApi.getOrCreateTag.mockReturnValueOnce(of(newTag));
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { });

      service.addTagToTask(task1, inputElement);

      const toast = mockToastApi.show.mock.calls[0][0] as ToastInfo;
      toast.action!.run();

      expect(mockTagApi.getOrCreateTag).toHaveBeenCalledTimes(2);
      expect(mockTagApi.getOrCreateTag).toHaveBeenLastCalledWith({ name: 'newTag' });
      expect(mockTaskMs.updateTask).toHaveBeenCalledTimes(1);

      consoleSpy.mockRestore();
    });

    it('should filter out null/undefined from current tags before checking and adding', () => {
      const taskWithBadTags: Task = {
        ...task1,
        tag: [null, { id: 5, name: 'old' }, undefined] as any,
      };
      mockTaskMs.istasks.set([taskWithBadTags]);
      const newTag: Tag = { id: 6, name: 'fresh' };
      mockTagApi.getOrCreateTag.mockReturnValue(of(newTag));

      service.addTagToTask(taskWithBadTags, inputElement);

      const expectedTask = { ...taskWithBadTags, tag: [{ id: 5, name: 'old' }, newTag] };
      expect(mockTaskMs.updateTask).toHaveBeenCalledWith(expectedTask);
      expect(mockHistoryMS.historyBuilder).toHaveBeenCalledWith(expectedTask, expect.any(String));
      expect(mockHistoryMS.addHistory).toHaveBeenCalled();
    });

    it('should use trimmed tag name', () => {
      inputElement.value = '  backend  ';
      const newTag: Tag = { id: 2, name: 'backend' };
      mockTagApi.getOrCreateTag.mockReturnValue(of(newTag));

      service.addTagToTask(task1, inputElement);

      expect(mockTagApi.getOrCreateTag).toHaveBeenCalledWith({ name: 'backend' });
      // No es necesario verificar historial aquí, ya se cubre en otros tests
    });
  });

  describe('removeTagFromTask', () => {
    const taskConTags: Task = {
      id: 1,
      title: 'Task',
      description: '',
      status: 'To Do',
      tag: [
        { id: 1, name: 'frontend' },
        { id: 2, name: 'backend' },
      ],
    };

    beforeEach(() => {
      mockTaskMs.updateTask.mockClear();
      mockHistoryMS.historyBuilder.mockClear();
      mockHistoryMS.addHistory.mockClear();
      mockToastApi.show.mockClear();
    });

    it('should remove the tag and call updateTask with updated task', () => {
      const tagToRemove: Tag = { id: 1, name: 'frontend' };
      service.removeTagFromTask(taskConTags, tagToRemove);

      const expectedTask = { ...taskConTags, tag: [{ id: 2, name: 'backend' }] };
      expect(mockTaskMs.updateTask).toHaveBeenCalledWith(expectedTask, { suppressToast: true });
      expect(mockHistoryMS.historyBuilder).toHaveBeenCalledWith(expectedTask, expect.any(String));
      expect(mockHistoryMS.addHistory).toHaveBeenCalled();
    });

    it('should do nothing if task.tag is undefined', () => {
      const taskSinTag: Task = { id: 2, title: 'No tag', description: '', status: 'To Do' };
      service.removeTagFromTask(taskSinTag, { id: 1, name: 'frontend' });
      expect(mockTaskMs.updateTask).not.toHaveBeenCalled();
      expect(mockHistoryMS.historyBuilder).not.toHaveBeenCalled();
      expect(mockHistoryMS.addHistory).not.toHaveBeenCalled();
    });

    it('should do nothing if tag.id is undefined', () => {
      const tagSinId: Tag = { id: undefined, name: 'frontend' } as any;
      service.removeTagFromTask(taskConTags, tagSinId);
      expect(mockTaskMs.updateTask).not.toHaveBeenCalled();
      expect(mockHistoryMS.historyBuilder).not.toHaveBeenCalled();
      expect(mockHistoryMS.addHistory).not.toHaveBeenCalled();
    });

    // ─── F2: deshacer el borrado de etiqueta ───
    it('should show an "Etiqueta Eliminada" toast with an undo action (F2)', () => {
      mockTaskMs.istasks.set([{ ...taskConTags, version: 1 }]);
      service.removeTagFromTask(taskConTags, { id: 1, name: 'frontend' });

      expect(mockToastApi.show).toHaveBeenCalledTimes(1);
      const toastArg = mockToastApi.show.mock.calls[0][0] as ToastInfo;
      expect(toastArg.header).toBe('Etiqueta Eliminada');
      expect(toastArg.delay).toBe(8000);
      expect(toastArg.body).toContain('frontend');
      expect(toastArg.body).toContain('Task');
      expect(toastArg.action?.label).toBe('Deshacer');
    });

    it('should re-add the tag using the current version when the undo action runs (F2)', () => {
      const removed: Task = { ...taskConTags, tag: [{ id: 2, name: 'backend' }], version: 1 };
      mockTaskMs.istasks.set([removed]);
      service.removeTagFromTask(taskConTags, { id: 1, name: 'frontend' });
      const toastArg = mockToastApi.show.mock.calls[0][0] as ToastInfo;

      mockTaskMs.updateTask.mockClear();
      mockHistoryMS.historyBuilder.mockClear();
      mockHistoryMS.addHistory.mockClear();

      toastArg.action?.run();

      // Usa la tarea actual de la señal (versión fresca tras el borrado).
      const expectedRestored: Task = {
        ...removed,
        tag: [{ id: 2, name: 'backend' }, { id: 1, name: 'frontend' }],
        version: 1,
      };
      expect(mockTaskMs.updateTask).toHaveBeenCalledWith(expectedRestored, { suppressToast: true });
      expect(mockHistoryMS.historyBuilder).toHaveBeenCalledWith(
        expectedRestored,
        HISTORY_ACTIONS.ADD_TAG('frontend')
      );
      expect(mockHistoryMS.addHistory).toHaveBeenCalledTimes(1);

      const restoreToast = mockToastApi.show.mock.calls[1][0] as ToastInfo;
      expect(restoreToast.header).toBe('Etiqueta Restaurada');
      expect(restoreToast.body).toContain('frontend');
    });

    it('should not duplicate the tag if it was re-added manually before the undo (F2)', () => {
      const removed: Task = { ...taskConTags, tag: [{ id: 2, name: 'backend' }], version: 1 };
      mockTaskMs.istasks.set([removed]);
      service.removeTagFromTask(taskConTags, { id: 1, name: 'frontend' });
      const toastArg = mockToastApi.show.mock.calls[0][0] as ToastInfo;

      mockTaskMs.updateTask.mockClear();
      mockHistoryMS.addHistory.mockClear();

      // El usuario volvió a añadir la etiqueta a mano antes de pulsar «Deshacer».
      mockTaskMs.istasks.set([
        { ...removed, tag: [{ id: 2, name: 'backend' }, { id: 1, name: 'frontend' }], version: 2 },
      ]);

      toastArg.action?.run();

      expect(mockTaskMs.updateTask).not.toHaveBeenCalled();
      expect(mockHistoryMS.addHistory).not.toHaveBeenCalled();
      expect(mockToastApi.show).toHaveBeenCalledTimes(1); // solo el toast de borrado
    });

    it('should do nothing if the task no longer exists when the undo runs (F2)', () => {
      mockTaskMs.istasks.set([taskConTags]);
      service.removeTagFromTask(taskConTags, { id: 1, name: 'frontend' });
      const toastArg = mockToastApi.show.mock.calls[0][0] as ToastInfo;

      // Limpiamos los mocks tras el borrado (que ya registró su historial
      // DELETE_TAG) para aislar el comportamiento de la acción «Deshacer».
      mockTaskMs.updateTask.mockClear();
      mockHistoryMS.historyBuilder.mockClear();
      mockHistoryMS.addHistory.mockClear();
      mockTaskMs.istasks.set([]); // la tarea se eliminó entretanto

      expect(() => toastArg.action?.run()).not.toThrow();
      expect(mockTaskMs.updateTask).not.toHaveBeenCalled();
      expect(mockHistoryMS.addHistory).not.toHaveBeenCalled();
    });
  });
});