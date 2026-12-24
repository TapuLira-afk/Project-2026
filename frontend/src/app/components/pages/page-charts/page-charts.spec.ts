// page-charts.spec.ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';

import { PageCharts } from './page-charts';
import { CHART_CONFIG_API, CSS_VARIABLE_API, EXPORT_API, MESSAGE_MODAL_API, REQUEST_TASK_DATA, SIDEBAR_API, TAG_MANAGEMENT, TASK_API, TASK_MOVEMENT, THEME_API, TOAST_API } from '../../../shared/tokens/tokens';
import { TaskManagementService } from '../../../core/services/task-management-service';
import { Tag } from '../../../core/models/tag';
import { Task } from '../../../core/models/task';
import { HistoryManagementService } from '../../../core/services/history-management-service';
import { TaskHistory } from '../../../core/models/task-history';

describe('PageCharts (Integration)', () => {
  let component: PageCharts;
  let fixture: ComponentFixture<PageCharts>;

  // Mocks de servicios
  let mockTaskMs: {
    istasks: ReturnType<typeof signal<Task[]>>;
    tasksToDoCount: ReturnType<typeof vi.fn>;
    tasksInProgressCount: ReturnType<typeof vi.fn>;
    tasksDoneCount: ReturnType<typeof vi.fn>;
    loadTasks: ReturnType<typeof vi.fn>;
    searchTasks: ReturnType<typeof vi.fn>;
    selectedTags: ReturnType<typeof signal<string[]>>;
    searchTerm: ReturnType<typeof signal<string>>;
    filteredTasks: ReturnType<typeof signal<Task[]>>;
    updateTask: ReturnType<typeof vi.fn>;
    deleteTask: ReturnType<typeof vi.fn>;
    createTask: ReturnType<typeof vi.fn>;
  };
  let mockTagManagement: {
    isActiveTags: ReturnType<typeof signal<Tag[]>>;
    isAddingTag: ReturnType<typeof signal<boolean>>;
    TagPopoverShown: ReturnType<typeof vi.fn>;
    addTagToTask: ReturnType<typeof vi.fn>;
  };
  let mockCssApi: {
    getColorFromCSS: ReturnType<typeof vi.fn>;
    generateRandomColors: ReturnType<typeof vi.fn>;
  };
  let mockChartConfig: {
    getBarChartData: ReturnType<typeof vi.fn>;
    getBarChartOptions: ReturnType<typeof vi.fn>;
    getDoughnutChartData: ReturnType<typeof vi.fn>;
    getDoughnutChartOptions: ReturnType<typeof vi.fn>;
  };
  let mockTaskApi: any;
  let mockToastApi: any;
  let mockSidebarApi: any;
  let mockMessageModalApi: any;
  let mockRequestDataApi: any;
  let mockTaskMovement: any;
  let mockThemeApi: any;
  let mockExportApi = {
    exportAllTasks: vi.fn().mockReturnValue(of(new Blob())),
    exportTaskById: vi.fn().mockReturnValue(of(new Blob())),
    exportTasksByStatus: vi.fn().mockReturnValue(of(new Blob())),
    downloadFile: vi.fn(),
  };
  // ✅ Nuevo mock para HistoryManagementService
  let mockHistoryMs: {
    isHistories: ReturnType<typeof signal<TaskHistory[]>>;
    filteredHistories: ReturnType<typeof signal<TaskHistory[]>>;
    searchTerm: ReturnType<typeof signal<string>>;
    loadHistory: ReturnType<typeof vi.fn>;
    searchTasks: ReturnType<typeof vi.fn>;
    addHistory: ReturnType<typeof vi.fn>;
    deleteHistory: ReturnType<typeof vi.fn>;
    deleteHistoryForTask: ReturnType<typeof vi.fn>;
    clearAll: ReturnType<typeof vi.fn>;
    historyBuilder: ReturnType<typeof vi.fn>;
  };

  const mockTasks: Task[] = [
    { id: 1, title: 'Task 1', description: '', status: 'To Do', tag: [{ id: 1, name: 'frontend' }] },
    { id: 2, title: 'Task 2', description: '', status: 'In Progress', tag: [{ id: 1, name: 'frontend' }, { id: 2, name: 'backend' }] },
    { id: 3, title: 'Task 3', description: '', status: 'Done', tag: [{ id: 2, name: 'backend' }] },
  ];

  beforeEach(async () => {
    // Mock TaskManagementService (sin cambios)
    mockTaskMs = {
      istasks: signal<Task[]>([]),
      tasksToDoCount: vi.fn().mockReturnValue(1),
      tasksInProgressCount: vi.fn().mockReturnValue(1),
      tasksDoneCount: vi.fn().mockReturnValue(1),
      loadTasks: vi.fn(),
      searchTasks: vi.fn(),
      selectedTags: signal<string[]>([]),
      searchTerm: signal<string>(''),
      filteredTasks: signal<Task[]>([]),
      updateTask: vi.fn(),
      deleteTask: vi.fn(),
      createTask: vi.fn(),
    };

    mockTagManagement = {
      isActiveTags: signal<Tag[]>([
        { id: 1, name: 'frontend' },
        { id: 2, name: 'backend' },
        { id: 1, name: 'frontend' }, // duplicado
      ]),
      isAddingTag: signal(false),
      TagPopoverShown: vi.fn(),
      addTagToTask: vi.fn(),
    };

    mockCssApi = {
      getColorFromCSS: vi.fn().mockReturnValue('#123456'),
      generateRandomColors: vi.fn().mockReturnValue(['#111111', '#222222']),
    };

    mockChartConfig = {
      getBarChartData: vi.fn().mockReturnValue({ labels: [], datasets: [] }),
      getBarChartOptions: vi.fn().mockReturnValue({}),
      getDoughnutChartData: vi.fn().mockReturnValue({ labels: [], datasets: [] }),
      getDoughnutChartOptions: vi.fn().mockReturnValue({}),
    };

    mockTaskApi = {
      getTasks: vi.fn().mockReturnValue(of([])),
      createTask: vi.fn(),
      updateTask: vi.fn(),
      deleteTask: vi.fn(),
    };
    mockToastApi = { show: vi.fn(), remove: vi.fn(), clear: vi.fn(), toasts: signal([]) };
    mockSidebarApi = { open: vi.fn(), close: vi.fn(), initialize: vi.fn(), dispose: vi.fn() };
    mockMessageModalApi = { openMessageModal: vi.fn().mockReturnValue(of(false)) };
    mockRequestDataApi = { requestData: vi.fn().mockReturnValue(of(null)) };
    mockTaskMovement = { moveTask: vi.fn(), getNewStatusTask: vi.fn(), handleKeydown: vi.fn() };
    mockThemeApi = { currentTheme: signal('light'), toggleTheme: vi.fn() };

    // ✅ Inicializar mockHistoryMs
    mockHistoryMs = {
      isHistories: signal<TaskHistory[]>([]),
      filteredHistories: signal<TaskHistory[]>([]),
      searchTerm: signal<string>(''),
      loadHistory: vi.fn(),
      searchTasks: vi.fn(),
      addHistory: vi.fn(),
      deleteHistory: vi.fn(),
      deleteHistoryForTask: vi.fn(),
      clearAll: vi.fn(),
      historyBuilder: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [
        PageCharts,
        RouterTestingModule,
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: TaskManagementService, useValue: mockTaskMs },
        { provide: TAG_MANAGEMENT, useValue: mockTagManagement },
        { provide: CSS_VARIABLE_API, useValue: mockCssApi },
        { provide: CHART_CONFIG_API, useValue: mockChartConfig },
        { provide: TASK_API, useValue: mockTaskApi },
        { provide: TOAST_API, useValue: mockToastApi },
        { provide: SIDEBAR_API, useValue: mockSidebarApi },
        { provide: MESSAGE_MODAL_API, useValue: mockMessageModalApi },
        { provide: REQUEST_TASK_DATA, useValue: mockRequestDataApi },
        { provide: TASK_MOVEMENT, useValue: mockTaskMovement },
        { provide: THEME_API, useValue: mockThemeApi },
        { provide: EXPORT_API, useValue: mockExportApi },
        { provide: HistoryManagementService, useValue: mockHistoryMs },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PageCharts);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should call loadTasks on init', () => {
    fixture.detectChanges();
    expect(mockTaskMs.loadTasks).toHaveBeenCalledTimes(1);
  });

  describe('computed properties', () => {
    beforeEach(() => {
      mockTaskMs.istasks.set([...mockTasks]);
      fixture.detectChanges();
    });

    it('totalTasks should return number of tasks', () => {
      expect((component as any).totalTasks()).toBe(3);
    });

    it('tasks should return all tasks', () => {
      expect((component as any).tasks()).toEqual(mockTasks);
    });

    it('dataTasksChart should return counts from taskMs', () => {
      const result = (component as any).dataTasksChart();
      expect(result).toEqual([1, 1, 1]);
      expect(mockTaskMs.tasksToDoCount).toHaveBeenCalled();
      expect(mockTaskMs.tasksInProgressCount).toHaveBeenCalled();
      expect(mockTaskMs.tasksDoneCount).toHaveBeenCalled();
    });

    it('uniqueTagNames should return unique tag names', () => {
      const names = (component as any).uniqueTagNames();
      expect(names).toEqual(['frontend', 'backend']);
    });

    it('totalTags should return count of unique tags', () => {
      expect((component as any).totalTags()).toBe(2);
    });

    it('dataTagsChart should count tasks per unique tag', () => {
      const counts = (component as any).dataTagsChart();
      expect(counts).toEqual([2, 2]);
    });

    it('dataTagsChart should handle tasks without tag property', () => {
      const taskWithoutTag: Task = { id: 4, title: 'Task 4', description: '', status: 'Done' };
      mockTaskMs.istasks.set([...mockTasks, taskWithoutTag]);
      fixture.detectChanges();
      const counts = (component as any).dataTagsChart();
      expect(counts).toEqual([2, 2]);
    });

    it('barData should call chartConfig.getBarChartData with correct args', () => {
      (component as any).barData();
      expect(mockChartConfig.getBarChartData).toHaveBeenCalledWith([1, 1, 1], 'Tasks');
    });

    it('barOptions should call chartConfig.getBarChartOptions', () => {
      (component as any).barOptions();
      expect(mockChartConfig.getBarChartOptions).toHaveBeenCalledWith('Gráfico Taskboard');
    });

    it('doughnutData should call chartConfig.getDoughnutChartData', () => {
      (component as any).doughnutData();
      expect(mockChartConfig.getDoughnutChartData).toHaveBeenCalledWith(
        ['frontend', 'backend'],
        [2, 2]
      );
    });

    it('doughnutOptions should call chartConfig.getDoughnutChartOptions', () => {
      (component as any).doughnutOptions();
      expect(mockChartConfig.getDoughnutChartOptions).toHaveBeenCalledWith('Distribución de tareas por tag');
    });
  });
});