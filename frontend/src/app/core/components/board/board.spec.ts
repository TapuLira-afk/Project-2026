// board.spec.ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { signal, CUSTOM_ELEMENTS_SCHEMA, ElementRef } from '@angular/core';
import { of, throwError, Subject } from 'rxjs';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { CdkDragDrop } from '@angular/cdk/drag-drop';

import { ReorderItem, Task } from '../../models/task';
import { ToastInfo } from '../../models/toast-info';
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
    reorderTasks: ReturnType<typeof vi.fn>;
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
    duplicateTagWarning: ReturnType<typeof signal<{ taskId: number; tagName: string } | null>>;
    TagPopoverShown: ReturnType<typeof vi.fn>;
    addTagToTask: ReturnType<typeof vi.fn>;
    removeTagFromTask: ReturnType<typeof vi.fn>;
    clearDuplicateTagWarning: ReturnType<typeof vi.fn>;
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
      reorderTasks: vi.fn().mockReturnValue(of(void 0)),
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
      duplicateTagWarning: signal<{ taskId: number; tagName: string } | null>(null),
      TagPopoverShown: vi.fn(),
      addTagToTask: vi.fn(),
      removeTagFromTask: vi.fn(),
      clearDuplicateTagWarning: vi.fn(),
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

  it('should not render the per-card tag counter pill (F7)', () => {
    // La pill por tarjeta usaba el mismo estilo que los conteos de columna
    // pero con significado distinto y colisionaba con el botón eliminar.
    expect(fixture.nativeElement.querySelector('app-tagged-task-counter')).toBeNull();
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

    it('should update description even when the new value equals the current title', () => {
      const task = { ...mockTasks[2], title: 'Mismo texto', description: 'Otro texto' };
      const updateSpy = vi.spyOn(component.taskMs, 'updateTask');

      component.onTaskChange('Mismo texto', task, 'description');

      expect(task.description).toBe('Mismo texto');
      expect(updateSpy).toHaveBeenCalledWith(task);
    });

    it('should not call updateTask if description is unchanged', () => {
      const task = { ...mockTasks[2] };
      const updateSpy = vi.spyOn(component.taskMs, 'updateTask');

      component.onTaskChange(task.description!, task, 'description');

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

    it('should build a title-specific description mentioning the undo option (F5/F1)', () => {
      component.onDeleteTask(mockTasks[2]);

      const [description, title, icon] = mockMessageModalApi.openMessageModal.mock.calls[0];
      expect(title).toBe('Eliminar Tarea');
      expect(icon).toBe('bi bi-exclamation-triangle-fill');
      expect(description).toContain('task3');
      expect(description).toContain('Podrás deshacerlo');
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

    it('should do nothing if moveTask returns an empty plan', () => {
      mockTaskMovement.moveTask.mockReturnValue([]);
      const reorderSpy = vi.spyOn(component.taskMs, 'reorderTasks');

      component.dropTasks(createDragEvent([mockTasks[0]]));

      expect(reorderSpy).not.toHaveBeenCalled();
    });

    it('should persist the new order with a single bulk reorderTasks call, not updateTask', () => {
      const plan: ReorderItem[] = [
        { id: 1, position: 0, status: 'Done' },
        { id: 2, position: 1, status: 'In Progress' },
      ];
      mockTaskMovement.moveTask.mockReturnValue(plan);
      mockTaskMovement.getNewStatusTask.mockReturnValue('In Progress');

      const movedTask = { ...mockTasks[0], status: 'Done' };
      const event = createDragEvent([movedTask], [mockTasks[1]], 0, 0);
      const reorderSpy = vi.spyOn(component.taskMs, 'reorderTasks');
      const updateSpy = vi.spyOn(component.taskMs, 'updateTask');

      component.dropTasks(event);

      expect(movedTask.status).toBe('In Progress');
      expect(reorderSpy).toHaveBeenCalledTimes(1);
      expect(reorderSpy).toHaveBeenCalledWith(plan);
      expect(updateSpy).not.toHaveBeenCalled();
    });

    it('should not reorder if getNewStatusTask returns undefined', () => {
      mockTaskMovement.moveTask.mockReturnValue([{ id: 1, position: 0, status: 'Done' }]);
      mockTaskMovement.getNewStatusTask.mockReturnValue(undefined);
      const reorderSpy = vi.spyOn(component.taskMs, 'reorderTasks');

      component.dropTasks(createDragEvent([mockTasks[0]]));

      expect(reorderSpy).not.toHaveBeenCalled();
    });
  });

  describe('onKeydown', () => {
    it('should call handleKeydown, update tasks and persist the reorder plan', () => {
      const plan: ReorderItem[] = [
        { id: 3, position: 0, status: 'To Do' },
        { id: 2, position: 1, status: 'In Progress' },
        { id: 1, position: 2, status: 'Done' },
      ];
      mockTaskMovement.handleKeydown.mockReturnValue({
        newTasks: [mockTasks[2], mockTasks[1], mockTasks[0]],
        taskMoved: true,
        movedTask: mockTasks[2],
        plan,
      });
      const event = new KeyboardEvent('keydown', { key: 'ArrowDown' });
      const setSpy = vi.spyOn(component.taskMs.istasks, 'set');
      const reorderSpy = vi.spyOn(component.taskMs, 'reorderTasks');

      component.onKeydown(event, mockTasks[2], 0, 0);

      expect(mockTaskMovement.handleKeydown).toHaveBeenCalled();
      expect(setSpy).toHaveBeenCalledWith([mockTasks[2], mockTasks[1], mockTasks[0]]);
      expect(reorderSpy).toHaveBeenCalledWith(plan, mockTasks[2]);
    });

    it('should show an error toast when persisting the reorder fails', () => {
      mockTaskMovement.handleKeydown.mockReturnValue({
        newTasks: [mockTasks[2], mockTasks[1], mockTasks[0]],
        taskMoved: true,
        movedTask: mockTasks[2],
        plan: [{ id: 3, position: 0, status: 'To Do' }],
      });
      mockTaskApi.reorderTasks.mockReturnValue(throwError(() => new Error('Fail')));

      component.onKeydown(new KeyboardEvent('keydown'), mockTasks[2], 0, 0);

      expect(mockToastApi.show).toHaveBeenCalledTimes(1);
      const toastArg = mockToastApi.show.mock.calls[0][0] as ToastInfo;
      expect(toastArg.classname).toContain('bg-danger');
      expect(toastArg.body).toContain('mover las tareas');
    });

    it('should not update tasks if taskMoved false', () => {
      mockTaskMovement.handleKeydown.mockReturnValue({
        newTasks: component.taskMs.istasks(),
        taskMoved: false,
        plan: [],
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
        plan: [{ id: 3, position: 0, status: 'To Do' }],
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
        plan: [{ id: 3, position: 0, status: 'To Do' }],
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
        plan: [{ id: 3, position: 0, status: 'To Do' }],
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
        plan: [{ id: 3, position: 0, status: 'To Do' }],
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
        plan: [],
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
        plan: [],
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

  describe('señal persistente de tarea vencida (F6)', () => {
    const overdueTask: Task = {
      id: 9,
      description: 'revisar',
      title: 'tareaVencida',
      status: 'To Do',
      tag: [],
      dueDate: '2025-01-01',
    };

    it('should render a warning icon and visible "(Tarea Vencida)" text on an overdue badge', () => {
      mockDateUtils.isOverdue.mockReturnValue(true);
      component.taskMs.istasks.set([...mockTasks, overdueTask]);
      fixture.detectChanges();

      const li = fixture.nativeElement.querySelector('[id="9"]');
      const badge = li.querySelector('span.badge.bg-danger');
      expect(badge).toBeTruthy();

      // Señal no-color persistente: icono de aviso + texto visible
      const icon = badge.querySelector('i');
      expect(icon.classList.contains('bi-exclamation-triangle-fill')).toBe(true);
      expect(icon.classList.contains('bi-calendar-event')).toBe(false);
      expect(badge.textContent).toContain('(Tarea Vencida)');
    });

    it('should render the calendar icon and no overdue text when the task is not overdue', () => {
      component.taskMs.istasks.set([...mockTasks, overdueTask]);
      fixture.detectChanges();

      const li = fixture.nativeElement.querySelector('[id="9"]');
      const badge = li.querySelector('span.badge.bg-success');
      expect(badge).toBeTruthy();

      const icon = badge.querySelector('i');
      expect(icon.classList.contains('bi-calendar-event')).toBe(true);
      expect(icon.classList.contains('bi-exclamation-triangle-fill')).toBe(false);
      expect(badge.textContent).not.toContain('Tarea Vencida');
    });

    it('should extend the task label with ", tarea vencida" only when overdue', () => {
      mockDateUtils.isOverdue.mockReturnValue(true);
      component.taskMs.istasks.set([...mockTasks, overdueTask]);
      fixture.detectChanges();

      const li = fixture.nativeElement.querySelector('[id="9"]');
      expect(li.getAttribute('aria-label')).toBe('Tarea: tareaVencida, tarea vencida');
    });
  });

  describe('accesibilidad por teclado (F9)', () => {
    it('should render every task item with tabindex="0" so it is keyboard focusable', () => {
      const items = fixture.nativeElement.querySelectorAll('li.task-card');
      expect(items.length).toBe(3);
      items.forEach((li: Element) => {
        expect(li.getAttribute('tabindex')).toBe('0');
      });
    });

    it('should render each task item with an accessible label', () => {
      const items = fixture.nativeElement.querySelectorAll('li.task-card');
      const labels = Array.from(items).map(li => li.getAttribute('aria-label'));
      expect(labels).toContain('Tarea: task1');
      expect(labels).toContain('Tarea: task2');
      expect(labels).toContain('Tarea: task3');
    });
  });

  describe('semántica ARIA de la tarjeta de tarea (F11)', () => {
    it('should not use role="button" on task items (they nest interactive controls)', () => {
      const items = fixture.nativeElement.querySelectorAll('li.task-card');
      expect(items.length).toBe(3);
      items.forEach((li: Element) => {
        expect(li.hasAttribute('role')).toBe(false);
      });
    });

    it('should declare the handled arrow keys with aria-keyshortcuts', () => {
      const items = fixture.nativeElement.querySelectorAll('li.task-card');
      expect(items.length).toBe(3);
      items.forEach((li: Element) => {
        expect(li.getAttribute('aria-keyshortcuts')).toBe('ArrowUp ArrowDown ArrowLeft ArrowRight');
      });
    });
  });

  describe('encabezados de columna en español (F7)', () => {
    it('should render Spanish column headers', () => {
      fixture.detectChanges();
      const headers = fixture.nativeElement.querySelectorAll('h2.card-header');
      expect(headers).toHaveLength(3);
      expect(headers[0].textContent).toContain('Por hacer');
      expect(headers[1].textContent).toContain('En progreso');
      expect(headers[2].textContent).toContain('Hecho');
    });

    it('should use Spanish aria-labels on the task lists', () => {
      fixture.detectChanges();
      const labels = Array.from(fixture.nativeElement.querySelectorAll('ul[aria-label]'))
        .map((ul: Element) => ul.getAttribute('aria-label'));
      expect(labels).toContain('Tareas en Por hacer');
      expect(labels).toContain('Tareas en En progreso');
      expect(labels).toContain('Tareas en Hecho');
    });
  });

  describe('descubribilidad del teclado (F15)', () => {
    it('should mention the arrow keys in the drag handle tooltip', () => {
      const tooltip = component.dragHandleTooltip(mockTasks[0]);
      expect(tooltip).toContain('←→↑↓');
      expect(tooltip).toContain(mockTasks[0].title);
    });

    it('should expose an "Atajos" keyboard help popover with the real shortcuts', () => {
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('button[aria-label="Atajos de teclado"]');
      expect(button).toBeTruthy();
      expect(button.textContent).toContain('Atajos');

      button.click();
      fixture.detectChanges();
      const popover = document.body.querySelector('.popover');
      expect(popover).toBeTruthy();
      expect(popover?.textContent).toContain('Reordenar dentro de la columna');
      expect(popover?.textContent).toContain('Mover entre columnas');
      expect(popover?.textContent).toContain('Navegar entre tarjetas');

      // Cerrar el popover para no contaminar otros tests (container="body")
      button.click();
      fixture.detectChanges();
    });
  });

  // ─────────────── F9: estados de carga ───────────────
  describe('estados de carga (F9)', () => {
    it('muestra un skeleton mientras carga la lista inicial (F9)', () => {
      // getTasks no emite hasta que lo decida el test: el board debe
      // mostrar esqueletos en vez del aviso «¡Bienvenido!» (que parpadea
      // hoy durante la carga inicial).
      const subject = new Subject<Task[]>();
      mockTaskApi.getTasks.mockReturnValue(subject.asObservable());

      const fresh = TestBed.createComponent(Board);
      fresh.detectChanges();

      const skeleton = fresh.nativeElement.querySelector('[data-testid="board-skeleton"]');
      expect(skeleton).toBeTruthy();
      expect(skeleton.getAttribute('aria-busy')).toBe('true');
      expect(fresh.nativeElement.textContent).not.toContain('¡Bienvenido!');

      subject.next([...mockTasks]);
      fresh.detectChanges();
      expect(fresh.nativeElement.querySelector('[data-testid="board-skeleton"]')).toBeNull();
    });

    it('muestra un indicador de guardado en la tarjeta mientras se persiste (F9)', () => {
      const subject = new Subject<Task>();
      mockTaskApi.updateTask.mockReturnValue(subject.asObservable());

      component.taskMs.updateTask({ ...mockTasks[2], title: 'task3 edit' });
      fixture.detectChanges();

      const card = fixture.nativeElement.querySelector('[id="3"]');
      expect(card).toBeTruthy();
      expect(card.querySelector('[data-testid="task-pending"]')).toBeTruthy();

      subject.next({ ...mockTasks[2], title: 'task3 edit' });
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[id="3"] [data-testid="task-pending"]')).toBeNull();
    });

    it('limpia el indicador pendiente si el guardado falla (F9)', () => {
      const subject = new Subject<Task>();
      mockTaskApi.updateTask.mockReturnValue(subject.asObservable());

      component.taskMs.updateTask({ ...mockTasks[2] });
      fixture.detectChanges();
      subject.error(new Error('boom'));
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('[id="3"] [data-testid="task-pending"]')).toBeNull();
    });

    it('anuncia la creación de la tarea mientras se envía (F9)', () => {
      const subject = new Subject<Task>();
      mockTaskApi.createTask.mockReturnValue(subject.asObservable());

      component.taskMs.createTask({ ...mockTasks[0], id: 99 });
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[data-testid="creating-indicator"]')).toBeTruthy();

      subject.next({ ...mockTasks[0], id: 99 });
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[data-testid="creating-indicator"]')).toBeNull();
    });
  });

  // ─── F14: contador de resultados + botón «Limpiar» ───
  describe('contador de resultados y limpiar (F14)', () => {
    const bar = () => fixture.debugElement.query(By.css('[data-testid="filter-results-bar"]'));

    it('no muestra el contador cuando no hay filtros activos', () => {
      fixture.detectChanges();
      expect(bar()).toBeNull();
    });

    it('muestra «Mostrando X de Y tareas» cuando hay búsqueda activa', () => {
      // 'task' coincide con las 3 tareas (task1/task2/task3): plural.
      component.taskMs.searchTasks('task');
      fixture.detectChanges();

      expect(bar()).toBeTruthy();
      expect(bar()!.nativeElement.textContent).toContain('Mostrando 3 de 3 tareas');
    });

    it('usa el singular «tarea» cuando hay exactamente un resultado', () => {
      component.taskMs.searchTasks('task2');
      fixture.detectChanges();

      const text = bar()!.nativeElement.textContent as string;
      expect(text).toContain('Mostrando 1 de 3 tarea');
      expect(text).not.toContain('tareas');
    });

    it('muestra el contador cuando hay etiquetas seleccionadas', () => {
      component.taskMs.istasks.set([
        { id: 1, description: 'd1', title: 't1', status: 'To Do', tag: [{ id: 1, name: 'frontend' } as any] },
        { id: 2, description: 'd2', title: 't2', status: 'Done', tag: [{ id: 2, name: 'frontend' } as any] },
      ]);
      component.taskMs.selectedTags.set(['frontend']);
      fixture.detectChanges();

      expect(bar()).toBeTruthy();
      expect(bar()!.nativeElement.textContent).toContain('Mostrando 2 de 2 tareas');
    });

    it('el contador es una región viva (role=status, aria-live=polite)', () => {
      component.taskMs.searchTasks('task2');
      fixture.detectChanges();

      expect(bar()!.nativeElement.getAttribute('role')).toBe('status');
      expect(bar()!.nativeElement.getAttribute('aria-live')).toBe('polite');
    });

    it('«Limpiar» borra búsqueda y etiquetas en un solo clic', () => {
      component.taskMs.searchTasks('task2');
      component.taskMs.selectedTags.set(['frontend']);
      fixture.detectChanges();

      const button = fixture.debugElement.query(By.css('[data-testid="clear-all-filters"]'));
      expect(button).toBeTruthy();
      button.triggerEventHandler('click', null);

      expect(component.taskMs.searchTerm()).toBe('');
      expect(component.taskMs.selectedTags()).toEqual([]);
    });
  });

  // ─── F17: sin ruido de depuración en el flujo de borrado ───
  describe('flujo de borrado sin console.log (F17)', () => {
    it('no registra «Eliminando...» al confirmar el borrado', () => {
      vi.mocked(console.log).mockClear();
      component.onDeleteTask(mockTasks[0]);

      const messages = vi.mocked(console.log).mock.calls.map(c => String(c[0]));
      expect(messages).not.toContain('Eliminando...');
    });

    it('no registra «Cancelado» al cancelar el borrado', () => {
      mockMessageModalApi.openMessageModal.mockReturnValue(of(false));
      vi.mocked(console.log).mockClear();
      component.onDeleteTask(mockTasks[0]);

      const messages = vi.mocked(console.log).mock.calls.map(c => String(c[0]));
      expect(messages).not.toContain('Cancelado');
    });
  });

  // ─── F19: jerarquía de encabezados ───
  describe('jerarquía de encabezados (F19)', () => {
    it('«No hay tareas que coincidan» es un h2 (sin saltar del h1 al h3)', () => {
      component.taskMs.searchTasks('zzz-sin-coincidencias');
      fixture.detectChanges();

      const headings = Array.from(
        fixture.nativeElement.querySelectorAll('h1, h2, h3, h4, h5, h6'),
      ) as HTMLElement[];
      const noResults = headings.find(h => h.textContent?.includes('No hay tareas que coincidan'));

      expect(noResults?.tagName).toBe('H2');
    });
  });

  // ─── F20: legibilidad de la descripción de la tarjeta ───
  describe('legibilidad de la descripción (F20)', () => {
    it('la descripción usa peso 400 (fw-normal), no 300 (fw-light)', () => {
      fixture.detectChanges();

      const paragraphs = Array.from(
        fixture.nativeElement.querySelectorAll('p'),
      ) as HTMLElement[];
      const desc = paragraphs.find(p => p.textContent?.trim() === 'example1');

      expect(desc).toBeTruthy();
      expect(desc!.classList.contains('fw-light')).toBe(false);
      expect(desc!.classList.contains('fw-normal')).toBe(true);
    });
  });

  // ─── F21: validación de longitud en el input de etiquetas ───
  describe('validación de etiquetas (F21)', () => {
    it('el input del popover limita a 20 caracteres y lo anuncia de forma visible', () => {
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('button[aria-label="Añadir etiqueta a task1"]');
      expect(button).toBeTruthy();
      button.click();
      fixture.detectChanges();

      const input = document.body.querySelector('input[id^="tag-input-"]') as HTMLInputElement | null;
      expect(input).toBeTruthy();
      expect(input!.getAttribute('maxlength')).toBe('20');

      // El límite debe ser descubrible sin fallar: el popover lo muestra.
      const popover = input!.closest('.popover') as HTMLElement | null;
      expect(popover?.textContent).toContain('Máximo 20 caracteres');

      // Cerrar el popover para no contaminar otros tests (container="body")
      button.click();
      fixture.detectChanges();
    });
  });
});