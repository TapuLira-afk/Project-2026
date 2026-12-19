// board.spec.ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal, CUSTOM_ELEMENTS_SCHEMA, ElementRef } from '@angular/core';
import { of } from 'rxjs';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { CdkDragDrop } from '@angular/cdk/drag-drop';

import { Task } from '../../models/task';
import { TaskManagementService } from '../../services/task-management-service';
import {
  TASK_API,
  REQUEST_TASK_DATA,
  TASK_MOVEMENT,
  MESSAGE_MODAL_API,
  TAG_MANAGEMENT,
  CSS_VARIABLE_API,
  TOAST_API,
  HISTORY_API,
  EXPORT_API,
} from '../../../shared/tokens/tokens';
import { Board } from './board';
import { HistoryManagementService } from '../../services/history-management-service';
import { DateUtilsService } from '../../services/date-utils-service';

describe('Board (Integration)', () => {
  let component: Board;
  let fixture: ComponentFixture<Board>;

  // Mocks de APIs
  let mockTaskApi: {
    getTasks: ReturnType<typeof vi.fn>;
    createTask: ReturnType<typeof vi.fn>;
    updateTask: ReturnType<typeof vi.fn>;
    deleteTask: ReturnType<typeof vi.fn>;
  };
  let mockRequestDataApi: { requestData: ReturnType<typeof vi.fn> };
  let mockTaskMovement: {
    moveTask: ReturnType<typeof vi.fn>;
    getNewStatusTask: ReturnType<typeof vi.fn>;
    handleKeydown: ReturnType<typeof vi.fn>;
  };
  let mockMessageModalApi: { openMessageModal: ReturnType<typeof vi.fn> };
  let mockTagManagement: {
    isAddingTag: ReturnType<typeof signal<boolean>>;
    TagPopoverShown: ReturnType<typeof vi.fn>;
    addTagToTask: ReturnType<typeof vi.fn>;
    removeTagFromTask: ReturnType<typeof vi.fn>;
  };
  let mockCssVariableApi: { getColorBackground: ReturnType<typeof vi.fn> };
  let mockExportApi: {
    exportAllTasks: ReturnType<typeof vi.fn>;
    exportTaskById: ReturnType<typeof vi.fn>;
    exportTasksByStatus: ReturnType<typeof vi.fn>;
    downloadFile: ReturnType<typeof vi.fn>;
  };
  let mockHistoryApi: { getHistory: ReturnType<typeof vi.fn> };
  let mockToastApi: {
    show: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
    clear: ReturnType<typeof vi.fn>;
    toasts: ReturnType<typeof signal<any[]>>;
  };
  let mockDateUtils: {
    isOverdue: ReturnType<typeof vi.fn>;
  };

  const mockTasks: Task[] = [
    { id: 1, description: 'example1', title: 'task1', status: 'Done', tag: [] },
    { id: 2, description: 'example2', title: 'task2', status: 'In Progress', tag: [] },
    { id: 3, description: 'example3', title: 'task3', status: 'To Do', tag: [] },
  ];

  beforeEach(async () => {
    vi.spyOn(console, 'log').mockImplementation(() => { });

    mockTaskApi = {
      getTasks: vi.fn().mockReturnValue(of([...mockTasks])),
      createTask: vi.fn().mockImplementation((task: Task) => of(task)),
      updateTask: vi.fn().mockImplementation((task: Task) => of(task)),
      deleteTask: vi.fn().mockImplementation((task: Task) => of(task)),
    };

    mockRequestDataApi = {
      requestData: vi.fn().mockReturnValue(of(mockTasks[2])),
    };

    mockTaskMovement = {
      moveTask: vi.fn(),
      getNewStatusTask: vi.fn(),
      handleKeydown: vi.fn(),
    };

    mockMessageModalApi = {
      openMessageModal: vi.fn().mockReturnValue(of(true)),
    };

    mockTagManagement = {
      isAddingTag: signal<boolean>(false),
      TagPopoverShown: vi.fn(),
      addTagToTask: vi.fn(),
      removeTagFromTask: vi.fn(),
    };

    mockCssVariableApi = {
      getColorBackground: vi.fn().mockReturnValue('#ffffff'),
    };

    mockExportApi = {
      exportAllTasks: vi.fn(),
      exportTaskById: vi.fn(),
      exportTasksByStatus: vi.fn(),
      downloadFile: vi.fn(),
    };

    mockHistoryApi = {
      getHistory: vi.fn().mockReturnValue(of([])),
    };

    mockToastApi = {
      show: vi.fn(),
      remove: vi.fn(),
      clear: vi.fn(),
      toasts: signal([]),
    };

    mockDateUtils = {
      isOverdue: vi.fn().mockReturnValue(false),
    };

    await TestBed.configureTestingModule({
      imports: [Board],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: TASK_API, useValue: mockTaskApi },
        { provide: REQUEST_TASK_DATA, useValue: mockRequestDataApi },
        { provide: TASK_MOVEMENT, useValue: mockTaskMovement },
        { provide: MESSAGE_MODAL_API, useValue: mockMessageModalApi },
        { provide: TAG_MANAGEMENT, useValue: mockTagManagement },
        { provide: CSS_VARIABLE_API, useValue: mockCssVariableApi },
        { provide: EXPORT_API, useValue: mockExportApi },
        { provide: HISTORY_API, useValue: mockHistoryApi },
        { provide: TOAST_API, useValue: mockToastApi },
        { provide: DateUtilsService, useValue: mockDateUtils },
        {
          provide: HistoryManagementService,
          useValue: {
            histories: signal([]),
            loadHistory: vi.fn(),
            historyBuilder: vi.fn((task: Task, action: string) => ({})),
            addHistory: vi.fn(),
          },
        },
        TaskManagementService,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Board);
    component = fixture.componentInstance;
    component.bgColor = '#ffffff';
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load tasks on init and populate columns correctly', () => {
    expect(mockTaskApi.getTasks).toHaveBeenCalledTimes(1);
    expect(component.taskMs.istasks()).toEqual(mockTasks);

    const columns = component.columns();
    expect(columns).toHaveLength(3);
    expect(columns[0].tasks).toEqual([mockTasks[2]]); // To Do
    expect(columns[1].tasks).toEqual([mockTasks[1]]); // In Progress
    expect(columns[2].tasks).toEqual([mockTasks[0]]); // Done
  });

  describe('computed properties', () => {
    it('searchTerm should return empty string when searchTerm is undefined', () => {
      const original = component.taskMs.searchTerm;
      (component.taskMs as any).searchTerm = undefined;
      fixture.detectChanges();
      expect((component as any).searchTerm()).toBe('');
      (component.taskMs as any).searchTerm = original;
    });

    it('hasTasks should be true when there are tasks', () => {
      expect((component as any).hasTasks()).toBe(true);
    });

    it('hasFilteredTasks should be true when filteredTasks not empty', () => {
      expect((component as any).hasFilteredTasks()).toBe(true);
    });

    it('searchTerm should reflect current search', () => {
      component.taskMs.searchTerm.set('task');
      fixture.detectChanges();
      expect((component as any).searchTerm()).toBe('task');
    });

    it('hasActiveFilters should be true when selectedTags non-empty', () => {
      component.taskMs.selectedTags.set(['frontend']);
      fixture.detectChanges();
      expect((component as any).hasActiveFilters()).toBe(true);
    });

    it('hasActiveFilters should be true when searchTerm non-empty', () => {
      component.taskMs.searchTerm.set('something');
      component.taskMs.selectedTags.set([]);
      fixture.detectChanges();
      expect((component as any).hasActiveFilters()).toBe(true);
    });

    it('hasActiveFilters should be false when no search term and no selected tags', () => {
      component.taskMs.searchTerm.set('');
      component.taskMs.selectedTags.set([]);
      fixture.detectChanges();
      expect((component as any).hasActiveFilters()).toBe(false);
    });

    it('isAddingTag should reflect tagMs.isAddingTag', () => {
      mockTagManagement.isAddingTag.set(true);
      fixture.detectChanges();
      expect(component.isAddingTag()).toBe(true);
    });
  });

  describe('openCreateTaskModal', () => {
    it('should call requestData and create task when data returned', () => {
      const createSpy = vi.spyOn(component.taskMs, 'createTask');

      component.openCreateTaskModal('To Do');

      expect(mockRequestDataApi.requestData).toHaveBeenCalledWith('To Do');
      expect(createSpy).toHaveBeenCalledWith(mockTasks[2]);
    });

    it('should not call createTask when requestData returns null', () => {
      mockRequestDataApi.requestData.mockReturnValue(of(null));
      const createSpy = vi.spyOn(component.taskMs, 'createTask');

      component.openCreateTaskModal('To Do');

      expect(createSpy).not.toHaveBeenCalled();
    });
  });

  describe('onTaskChange', () => {
    it('should update title and call updateTask', () => {
      const task = { ...mockTasks[2] };
      const updateSpy = vi.spyOn(component.taskMs, 'updateTask');

      component.onTaskChange('Nuevo título', task, 'title');

      expect(task.title).toBe('Nuevo título');
      expect(updateSpy).toHaveBeenCalledWith(task);
    });

    it('should update description and call updateTask', () => {
      const task = { ...mockTasks[2] };
      const updateSpy = vi.spyOn(component.taskMs, 'updateTask');

      component.onTaskChange('Nueva descripción', task, 'description');

      expect(task.description).toBe('Nueva descripción');
      expect(updateSpy).toHaveBeenCalledWith(task);
    });

    it('should not call updateTask if value unchanged', () => {
      const task = { ...mockTasks[2] };
      const updateSpy = vi.spyOn(component.taskMs, 'updateTask');

      component.onTaskChange(task.title, task, 'title');

      expect(updateSpy).not.toHaveBeenCalled();
    });
  });

  describe('onDeleteTask', () => {
    it('should open modal and delete if confirmed', () => {
      const deleteSpy = vi.spyOn(component.taskMs, 'deleteTask');
      component.onDeleteTask(mockTasks[2]);

      expect(mockMessageModalApi.openMessageModal).toHaveBeenCalled();
      expect(deleteSpy).toHaveBeenCalledWith(mockTasks[2]);
    });

    it('should not delete if modal returns false', () => {
      mockMessageModalApi.openMessageModal.mockReturnValue(of(false));
      const deleteSpy = vi.spyOn(component.taskMs, 'deleteTask');

      component.onDeleteTask(mockTasks[2]);

      expect(deleteSpy).not.toHaveBeenCalled();
    });
  });

  describe('dropTasks', () => {
    function createDragEvent(
      containerData: Task[],
      previousContainerData: Task[] = [],
      currentIndex = 0,
      previousIndex = 0
    ): CdkDragDrop<Task[]> {
      return {
        container: { data: containerData },
        previousContainer: { data: previousContainerData },
        currentIndex,
        previousIndex,
      } as any;
    }

    it('should do nothing if moveTask returns false', () => {
      mockTaskMovement.moveTask.mockReturnValue(false);
      const updateSpy = vi.spyOn(component.taskMs, 'updateTask');

      component.dropTasks(createDragEvent([mockTasks[0]]));

      expect(updateSpy).not.toHaveBeenCalled();
    });

    it('should update status and call updateTask when moveTask true and status found', () => {
      mockTaskMovement.moveTask.mockReturnValue(true);
      mockTaskMovement.getNewStatusTask.mockReturnValue('In Progress');

      const movedTask = { ...mockTasks[0], status: 'Done' };
      const event = createDragEvent([movedTask], [mockTasks[1]], 0, 0);
      const updateSpy = vi.spyOn(component.taskMs, 'updateTask');

      component.dropTasks(event);

      expect(movedTask.status).toBe('In Progress');
      expect(updateSpy).toHaveBeenCalledWith(movedTask);
    });

    it('should not call updateTask if getNewStatusTask returns undefined', () => {
      mockTaskMovement.moveTask.mockReturnValue(true);
      mockTaskMovement.getNewStatusTask.mockReturnValue(undefined);
      const updateSpy = vi.spyOn(component.taskMs, 'updateTask');

      component.dropTasks(createDragEvent([mockTasks[0]]));

      expect(updateSpy).not.toHaveBeenCalled();
    });
  });

  describe('onKeydown', () => {
    it('should call handleKeydown and update tasks if moved', () => {
      mockTaskMovement.handleKeydown.mockReturnValue({
        newTasks: [mockTasks[2], mockTasks[1], mockTasks[0]],
        taskMoved: true,
        movedTask: mockTasks[2],
      });
      const event = new KeyboardEvent('keydown', { key: 'ArrowDown' });
      const setSpy = vi.spyOn(component.taskMs.istasks, 'set');

      component.onKeydown(event, mockTasks[2], 0, 0);

      expect(mockTaskMovement.handleKeydown).toHaveBeenCalled();
      expect(setSpy).toHaveBeenCalledWith([mockTasks[2], mockTasks[1], mockTasks[0]]);
    });

    it('should not update tasks if taskMoved false', () => {
      mockTaskMovement.handleKeydown.mockReturnValue({
        newTasks: component.taskMs.istasks(),
        taskMoved: false,
      });
      const setSpy = vi.spyOn(component.taskMs.istasks, 'set');

      component.onKeydown(new KeyboardEvent('keydown'), mockTasks[2], 0, 0);

      expect(setSpy).not.toHaveBeenCalled();
    });

    it('should focus moved element after keydown with movedTask', () => {
      vi.useFakeTimers();
      mockTaskMovement.handleKeydown.mockReturnValue({
        newTasks: [mockTasks[2], mockTasks[1], mockTasks[0]],
        taskMoved: true,
        movedTask: mockTasks[2],
      });
      const focusSpy = vi.fn();
      const mockEl = { focus: focusSpy } as any;
      vi.spyOn(document, 'getElementById').mockReturnValue(mockEl);

      component.onKeydown(new KeyboardEvent('keydown'), mockTasks[2], 0, 0);
      vi.advanceTimersByTime(0);

      expect(document.getElementById).toHaveBeenCalledWith('3');
      expect(focusSpy).toHaveBeenCalled();
      vi.useRealTimers();
    });

    it('should not focus if element not found after keydown', () => {
      vi.useFakeTimers();
      mockTaskMovement.handleKeydown.mockReturnValue({
        newTasks: [mockTasks[2], mockTasks[1], mockTasks[0]],
        taskMoved: true,
        movedTask: mockTasks[2],
      });
      vi.spyOn(document, 'getElementById').mockReturnValue(null);

      component.onKeydown(new KeyboardEvent('keydown'), mockTasks[2], 0, 0);
      vi.advanceTimersByTime(0);

      expect(document.getElementById).toHaveBeenCalledWith('3');
      vi.useRealTimers();
    });

    it('should not schedule focus if movedTask is null', () => {
      mockTaskMovement.handleKeydown.mockReturnValue({
        newTasks: [mockTasks[2], mockTasks[1], mockTasks[0]],
        taskMoved: true,
        movedTask: null,
      });
      expect(() => component.onKeydown(new KeyboardEvent('keydown'), mockTasks[2], 0, 0)).not.toThrow();
    });
  });

  describe('onDragHandleKeydown', () => {
    it('should delegate to onKeydown and update tasks when moved', () => {
      mockTaskMovement.handleKeydown.mockReturnValue({
        newTasks: [mockTasks[2], mockTasks[1], mockTasks[0]],
        taskMoved: true,
        movedTask: mockTasks[2],
      });
      const event = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true });
      const setSpy = vi.spyOn(component.taskMs.istasks, 'set');

      component.onDragHandleKeydown(event, mockTasks[2], 0, 0);

      expect(mockTaskMovement.handleKeydown).toHaveBeenCalled();
      expect(setSpy).toHaveBeenCalledWith([mockTasks[2], mockTasks[1], mockTasks[0]]);
    });

    it('should stop propagation to avoid double handling on the parent <li>', () => {
      mockTaskMovement.handleKeydown.mockReturnValue({
        newTasks: component.taskMs.istasks(),
        taskMoved: false,
      });
      const event = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true });
      const stopSpy = vi.spyOn(event, 'stopPropagation');

      component.onDragHandleKeydown(event, mockTasks[2], 0, 0);

      expect(stopSpy).toHaveBeenCalled();
    });

    it('should not update tasks if taskMoved is false', () => {
      mockTaskMovement.handleKeydown.mockReturnValue({
        newTasks: component.taskMs.istasks(),
        taskMoved: false,
      });
      const setSpy = vi.spyOn(component.taskMs.istasks, 'set');

      component.onDragHandleKeydown(new KeyboardEvent('keydown', { key: 'ArrowDown' }), mockTasks[2], 0, 0);

      expect(setSpy).not.toHaveBeenCalled();
    });
  });

  describe('Tag operations', () => {
    it('onTagPopoverShown should call tagMs.TagPopoverShown', () => {
      const task = mockTasks[0];
      component.onTagPopoverShown(task);
      expect(mockTagManagement.TagPopoverShown).toHaveBeenCalledWith(task);
    });

    it('addTagToTask should call tagMs.addTagToTask', () => {
      const input = document.createElement('input');
      component.addTagToTask(mockTasks[0], input);
      expect(mockTagManagement.addTagToTask).toHaveBeenCalledWith(mockTasks[0], input);
    });

    it('removeTagFromTask should call tagMs.removeTagFromTask', () => {
      const task = mockTasks[0];
      const tag = { id: 1, name: 'frontend' };
      component.removeTagFromTask(task, tag);
      expect(mockTagManagement.removeTagFromTask).toHaveBeenCalledWith(task, tag);
    });
  });

  describe('clearSearch and clearFilters', () => {
    it('clearSearch should call taskMs.searchTasks with empty string', () => {
      const searchSpy = vi.spyOn(component.taskMs, 'searchTasks');
      component.clearSearch();
      expect(searchSpy).toHaveBeenCalledWith('');
    });

    it('clearFilters should reset selectedTags', () => {
      component.taskMs.selectedTags.set(['frontend']);
      component.clearFilters();
      expect(component.taskMs.selectedTags()).toEqual([]);
    });
  });

  describe('isOverdue', () => {
    it('should return false if task has no dueDate', () => {
      const task = { ...mockTasks[0], dueDate: undefined };
      expect(component.isOverdue(task)).toBe(false);
      expect(mockDateUtils.isOverdue).not.toHaveBeenCalled();
    });

    it('should call dateService.isOverdue when dueDate is present', () => {
      const task = { ...mockTasks[0], dueDate: '2025-01-01' };
      mockDateUtils.isOverdue.mockReturnValue(true);
      expect(component.isOverdue(task)).toBe(true);
      expect(mockDateUtils.isOverdue).toHaveBeenCalledWith('2025-01-01');
    });

    it('should return false if dateService returns false', () => {
      const task = { ...mockTasks[0], dueDate: '2025-01-01' };
      mockDateUtils.isOverdue.mockReturnValue(false);
      expect(component.isOverdue(task)).toBe(false);
    });
  });
});