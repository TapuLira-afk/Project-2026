import { TestBed } from '@angular/core/testing';

import { HistoryManagementService } from './history-management-service';
import { HISTORY_API } from '../../shared/tokens/tokens';
import { TaskHistory } from '../models/task-history';
import { of, throwError } from 'rxjs';
import { Task } from '../models/task';

describe('HistoryManagementService', () => {
  let service: HistoryManagementService;
  let mockHistoryApi: {
    getAllHistory: ReturnType<typeof vi.fn>;
    createHistory: ReturnType<typeof vi.fn>;
    deleteHistory: ReturnType<typeof vi.fn>;
    deleteHistoryForTask: ReturnType<typeof vi.fn>;
    deleteAllHistory: ReturnType<typeof vi.fn>;
  };

  // Datos de ejemplo modificados para evitar coincidencias no deseadas en búsquedas
  const mockHistories: TaskHistory[] = [
    {
      id: 1,
      taskId: 101,
      action: 'Created Task',
      actionDate: '1999-01-01T10:00:00',
      values: {
        id: 301,
        title: 'Task 1',
        description: 'Desc 1',
        version: 7,
        status: 'To Do',
        dueDate: '1999-01-05',
        tags: ['frontend'],
      },
    },
    {
      id: 2,
      taskId: 102,
      action: 'Updated',
      actionDate: '2000-02-15T14:30:00',
      values: {
        id: 302,
        title: 'Task 2',
        description: null,
        version: 8,
        status: 'Done',
        dueDate: null,
        tags: ['backend'],
      },
    },
  ];

  beforeEach(() => {
    mockHistoryApi = {
      getAllHistory: vi.fn().mockReturnValue(of([...mockHistories])),
      createHistory: vi.fn().mockImplementation((history: TaskHistory) => of(history)),
      deleteHistory: vi.fn().mockImplementation((id: number) => of(id)),
      deleteHistoryForTask: vi.fn().mockImplementation((taskId: number) => of(taskId)),
      deleteAllHistory: vi.fn().mockReturnValue(of(null)),
    };

    TestBed.configureTestingModule({
      providers: [
        HistoryManagementService,
        { provide: HISTORY_API, useValue: mockHistoryApi },
      ],
    });

    service = TestBed.inject(HistoryManagementService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('loadHistory', () => {
    it('should set histories from API response', () => {
      service.loadHistory();
      expect(mockHistoryApi.getAllHistory).toHaveBeenCalledTimes(1);
      expect(service.isHistories()).toEqual(mockHistories);
    });

    it('should handle error when loading fails', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { });
      mockHistoryApi.getAllHistory.mockReturnValue(throwError(() => new Error('fail')));
      service.loadHistory();
      expect(service.isHistories()).toEqual([]);
      consoleSpy.mockRestore();
    });
  });

  describe('addHistory', () => {
    it('should add history to the beginning of the list on success', () => {
      const newHistory: TaskHistory = {
        id: 3,
        taskId: 103,
        action: 'Deleted',
        actionDate: '2025-03-10T09:00:00',
        values: {
          id: 303,
          title: 'Task 3',
          description: '',
          version: 1,
          status: 'Done',
          dueDate: '2025-03-15',
          tags: [],
        },
      };
      service.isHistories.set([...mockHistories]);
      mockHistoryApi.createHistory.mockReturnValue(of(newHistory));

      service.addHistory(newHistory);

      expect(service.isHistories()[0]).toEqual(newHistory);
      expect(service.isHistories()).toHaveLength(3);
    });

    it('should handle error when creating history fails', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { });
      mockHistoryApi.createHistory.mockReturnValue(throwError(() => new Error('fail')));
      service.addHistory({} as TaskHistory);
      expect(service.isHistories()).toHaveLength(0);
      consoleSpy.mockRestore();
    });
  });

  describe('deleteHistory', () => {
    it('should remove history by id', () => {
      service.isHistories.set([...mockHistories]);
      mockHistoryApi.deleteHistory.mockReturnValue(of(1));

      service.deleteHistory(1);

      expect(service.isHistories().find(h => h.id === 1)).toBeUndefined();
      expect(service.isHistories()).toHaveLength(1);
    });

    it('should handle error when deleting fails', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { });
      mockHistoryApi.deleteHistory.mockReturnValue(throwError(() => new Error('fail')));
      service.deleteHistory(999);
      expect(service.isHistories()).toHaveLength(0);
      consoleSpy.mockRestore();
    });
  });

  describe('deleteHistoryForTask', () => {
    it('should remove all histories for a taskId', () => {
      service.isHistories.set([...mockHistories]);
      mockHistoryApi.deleteHistoryForTask.mockReturnValue(of(101));

      service.deleteHistoryForTask(101);

      expect(service.isHistories().find(h => h.taskId === 101)).toBeUndefined();
      expect(service.isHistories()).toHaveLength(1);
    });

    it('should handle error when deleting for task fails', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { });
      mockHistoryApi.deleteHistoryForTask.mockReturnValue(throwError(() => new Error('fail')));
      service.deleteHistoryForTask(101);
      expect(service.isHistories()).toHaveLength(0);
      consoleSpy.mockRestore();
    });
  });

  describe('clearAll', () => {
    it('should clear all histories on success', () => {
      service.isHistories.set([...mockHistories]);
      service.clearAll();
      expect(service.isHistories()).toEqual([]);
    });

    it('should handle error when clearing all fails', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { });
      mockHistoryApi.deleteAllHistory.mockReturnValue(throwError(() => new Error('fail')));
      service.clearAll();
      expect(service.isHistories()).toHaveLength(0);
      consoleSpy.mockRestore();
    });
  });

  describe('historyBuilder', () => {
    it('should build a TaskHistory object from a Task and action', () => {
      const task: Task = {
        id: 99,
        title: 'Test Task',
        description: 'Test Desc',
        version: 3,
        status: 'In Progress',
        dueDate: '2025-12-31',
        tag: [{ id: 1, name: 'frontend' }, { id: 2, name: 'backend' }],
      };

      const history = service.historyBuilder(task, 'Updated');

      expect(history.taskId).toBe(99);
      expect(history.action).toBe('Updated');
      expect(history.values.id).toBe(99);
      expect(history.values.title).toBe('Test Task');
      expect(history.values.description).toBe('Test Desc');
      expect(history.values.version).toBe(3);
      expect(history.values.status).toBe('In Progress');
      expect(history.values.dueDate).toBe('2025-12-31');
      expect(history.values.tags).toEqual(['frontend', 'backend']);
      expect(history.actionDate).toBeDefined();
      expect(new Date(history.actionDate).toString()).not.toBe('Invalid Date');
    });

    it('should use null description and empty tags when missing', () => {
      const task = {
        id: 100,
        title: 'Minimal Task',
        description: undefined,
        version: 0,
        status: 'To Do',
        dueDate: undefined,
        tag: undefined,
      } as unknown as Task;

      const history = service.historyBuilder(task, 'Created');

      expect(history.values.description).toBeNull();
      expect(history.values.dueDate).toBeNull();
      expect(history.values.tags).toEqual([]);
      expect(history.values.version).toBe(0);
    });

    it('should use null description when description is null', () => {
      const task = {
        id: 101,
        title: 'Null Desc',
        description: null,
        version: 1,
        status: 'To Do',
        dueDate: null,
        tag: [],
      } as unknown as Task;

      const history = service.historyBuilder(task, 'Created');

      expect(history.values.description).toBeNull();
      expect(history.values.dueDate).toBeNull();
      expect(history.values.tags).toEqual([]);
    });

    it('should use 0 version when version is undefined', () => {
      const task = {
        id: 102,
        title: 'No Version',
        description: '',
        version: undefined,
        status: 'To Do',
        dueDate: null,
        tag: [],
      } as any as Task;

      const history = service.historyBuilder(task, 'Created');

      expect(history.values.version).toBe(0);
    });
  });

  describe('filteredHistories', () => {
    beforeEach(() => {
      service.isHistories.set([...mockHistories]);
      service.searchTerm.set('');
    });

    it('should return all histories when search term is empty', () => {
      expect(service.filteredHistories()).toEqual(mockHistories);
    });

    it('should filter by taskId', () => {
      service.searchTerm.set('101');
      expect(service.filteredHistories()).toHaveLength(1);
      expect(service.filteredHistories()[0].taskId).toBe(101);
    });

    it('should filter by action (case insensitive)', () => {
      service.searchTerm.set('created');
      expect(service.filteredHistories()).toHaveLength(1);
      expect(service.filteredHistories()[0].action).toContain('Created');
    });

    it('should filter by title from values', () => {
      service.searchTerm.set('task 2');
      expect(service.filteredHistories()).toHaveLength(1);
      expect(service.filteredHistories()[0].values.title).toBe('Task 2');
    });

    it('should filter by tag', () => {
      service.searchTerm.set('backend');
      expect(service.filteredHistories()).toHaveLength(1);
      expect(service.filteredHistories()[0].values.tags).toContain('backend');
    });

    it('should filter by snapshot.id', () => {
      service.searchTerm.set('302'); // id único del snapshot de la segunda historia
      const filtered = service.filteredHistories();
      expect(filtered).toHaveLength(1);
      expect(filtered[0].values.id).toBe(302);
    });

    it('should filter by version', () => {
      service.searchTerm.set('7'); // versión única de la primera historia
      const filtered = service.filteredHistories();
      expect(filtered).toHaveLength(1);
      expect(filtered[0].values.version).toBe(7);
    });

    it('should filter by dueDate', () => {
      service.searchTerm.set('1999-01-05');
      expect(service.filteredHistories()).toHaveLength(1);
      expect(service.filteredHistories()[0].values.title).toBe('Task 1');
    });

    it('should be reactive to changes in searchTerm', () => {
      service.searchTerm.set('done');
      expect(service.filteredHistories()).toHaveLength(1);
      service.searchTerm.set('to do');
      expect(service.filteredHistories()).toHaveLength(1);
      service.searchTerm.set('nonexistent');
      expect(service.filteredHistories()).toHaveLength(0);
    });

    it('should handle null values gracefully', () => {
      service.searchTerm.set('desc');
      const filtered = service.filteredHistories();
      expect(filtered).toHaveLength(1);
      expect(filtered[0].values.title).toBe('Task 1');
    });
  });

  describe('searchTasks', () => {
    it('should set the search term', () => {
      service.searchTasks('test');
      expect(service.searchTerm()).toBe('test');
    });
  });

  describe('searchInTaskHistory (private)', () => {
    it('should return false if history is null or term is empty', () => {
      // Accedemos al método privado
      const search = (service as any).searchInTaskHistory;

      expect(search(null, 'test')).toBe(false);
      expect(search(undefined, 'test')).toBe(false);
      expect(search(mockHistories[0], '')).toBe(false);
    });

    it('should return true when term matches history.id', () => {
      const history = { ...mockHistories[0], id: 999 }; // id único
      const search = (service as any).searchInTaskHistory;
      expect(search(history, '999')).toBe(true);
    });

    it('should return true when term matches history.actionDate', () => {
      const history = { ...mockHistories[0], actionDate: '1999-12-31T23:59:59' };
      const search = (service as any).searchInTaskHistory;
      expect(search(history, '1999-12-31')).toBe(true);
    });

    it('should not crash when actionDate is null', () => {
      // addHistory antepone la respuesta del POST, que puede venir con
      // actionDate null (la columna la rellena la BD); la búsqueda no debe
      // reventar la página entera.
      const history = { ...mockHistories[0], actionDate: null as unknown as string };
      const search = (service as any).searchInTaskHistory;
      expect(() => search(history, 'task 1')).not.toThrow();
    });

    it('should return false when snapshot is null', () => {
      const history = { ...mockHistories[0], values: null };
      const search = (service as any).searchInTaskHistory;
      expect(search(history, 'test')).toBe(false);
    });
  });
});