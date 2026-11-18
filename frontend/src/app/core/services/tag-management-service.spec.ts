import { TestBed } from '@angular/core/testing';
import { TagManagementService } from './tag-management-service';
import { Task } from '../models/task';
import { Tag } from '../models/tag';
import { of, throwError } from 'rxjs';
import { HISTORY_API, TAG_API } from '../../shared/tokens/tokens';
import { TaskManagementService } from './task-management-service';
import { signal } from '@angular/core';
import { HistoryManagementService } from './history-management-service';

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

    TestBed.configureTestingModule({
      providers: [
        TagManagementService,
        { provide: TaskManagementService, useValue: mockTaskMs },
        { provide: TAG_API, useValue: mockTagApi },
        { provide: HistoryManagementService, useValue: mockHistoryMS },
        { provide: HISTORY_API, useValue: {} },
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

    it('should not call updateTask if tag already exists, but clear input and reset flag', () => {
      const existingTag = task1.tag![0];
      mockTagApi.getOrCreateTag.mockReturnValue(of(existingTag));

      service.addTagToTask(task1, inputElement);

      expect(mockTagApi.getOrCreateTag).toHaveBeenCalledWith({ name: 'newTag' });
      expect(mockTaskMs.updateTask).not.toHaveBeenCalled();
      expect(mockHistoryMS.historyBuilder).not.toHaveBeenCalled();
      expect(mockHistoryMS.addHistory).not.toHaveBeenCalled();
      expect(inputElement.value).toBe('');
      expect(service.isAddingTag()).toBe(false);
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
    });

    it('should remove the tag and call updateTask with updated task', () => {
      const tagToRemove: Tag = { id: 1, name: 'frontend' };
      service.removeTagFromTask(taskConTags, tagToRemove);

      const expectedTask = { ...taskConTags, tag: [{ id: 2, name: 'backend' }] };
      expect(mockTaskMs.updateTask).toHaveBeenCalledWith(expectedTask);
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
  });
});