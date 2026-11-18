// page-history.spec.ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { PageHistory } from './page-history'

import { TaskManagementService } from '../../../core/services/task-management-service';
import {
  TASK_API,
  TOAST_API,
  SIDEBAR_API,
  THEME_API,
  TAG_MANAGEMENT,
  CSS_VARIABLE_API,
  EXPORT_API,
  HISTORY_API,
  REQUEST_TASK_DATA,
  TASK_MOVEMENT,
  MESSAGE_MODAL_API,
} from '../../../shared/tokens/tokens'; // Ajusta la ruta
import { HistoryManagementService } from '../../../core/services/history-management-service';
import { Tag } from '../../../core/models/tag';
import { TaskHistory } from '../../../core/models/task-history';
import { Task } from '../../../core/models/task';

describe('PageHistory', () => {
  let component: PageHistory;
  let fixture: ComponentFixture<PageHistory>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        PageHistory,
        RouterTestingModule,
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA], // Permite ignorar componentes hijos no importados
      providers: [
        // Mock de TaskManagementService
        {
          provide: TaskManagementService,
          useValue: {
            istasks: signal<Task[]>([]),
            filteredTasks: signal<Task[]>([]),
            selectedTags: signal<string[]>([]),
            searchTerm: signal(''),
            tasksToDoCount: vi.fn(() => 0),
            tasksInProgressCount: vi.fn(() => 0),
            tasksDoneCount: vi.fn(() => 0),
            loadTasks: vi.fn(),
            searchTasks: vi.fn(),
            createTask: vi.fn(),
            updateTask: vi.fn(),
            deleteTask: vi.fn(),
          },
        },
        // Mock de HistoryManagementService (CORREGIDO)
        {
          provide: HistoryManagementService,
          useValue: {
            isHistories: signal<TaskHistory[]>([]),
            filteredHistories: vi.fn().mockReturnValue([]), // ✅ Función que devuelve array
            searchTerm: signal(''),
            loadHistory: vi.fn(),
            searchTasks: vi.fn(),
            addHistory: vi.fn(),
            deleteHistory: vi.fn(),
            deleteHistoryForTask: vi.fn(),
            clearAll: vi.fn(),
            historyBuilder: vi.fn(),
          },
        },
        // Mocks de tokens usados por componentes secundarios
        { provide: TASK_API, useValue: { getTasks: vi.fn().mockReturnValue(of([])) } },
        { provide: TOAST_API, useValue: { show: vi.fn(), remove: vi.fn(), clear: vi.fn(), toasts: signal([]) } },
        { provide: SIDEBAR_API, useValue: { open: vi.fn(), close: vi.fn(), initialize: vi.fn(), dispose: vi.fn() } },
        { provide: THEME_API, useValue: { currentTheme: signal('light'), toggleTheme: vi.fn() } },
        {
          provide: TAG_MANAGEMENT,
          useValue: {
            isActiveTags: signal<Tag[]>([]),
            isAddingTag: signal(false),
            TagPopoverShown: vi.fn(),
            addTagToTask: vi.fn(),
          },
        },
        { provide: CSS_VARIABLE_API, useValue: { getColorFromCSS: vi.fn().mockReturnValue('#000000'), generateRandomColors: vi.fn().mockReturnValue([]) } },
        { provide: EXPORT_API, useValue: { exportAllTasks: vi.fn().mockReturnValue(of(new Blob())), exportTaskById: vi.fn().mockReturnValue(of(new Blob())), exportTasksByStatus: vi.fn().mockReturnValue(of(new Blob())), downloadFile: vi.fn() } },
        { provide: HISTORY_API, useValue: { getAllHistory: vi.fn().mockReturnValue(of([])) } },
        { provide: REQUEST_TASK_DATA, useValue: { requestData: vi.fn().mockReturnValue(of(null)) } },
        { provide: TASK_MOVEMENT, useValue: { moveTask: vi.fn(), getNewStatusTask: vi.fn(), handleKeydown: vi.fn() } },
        { provide: MESSAGE_MODAL_API, useValue: { openMessageModal: vi.fn().mockReturnValue(of(false)) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PageHistory);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render Navbar, HistoryList and Sidebar components', () => {
    const nativeElement = fixture.nativeElement;
    expect(nativeElement.querySelector('app-navbar')).toBeTruthy();
    expect(nativeElement.querySelector('app-history-list')).toBeTruthy();
    expect(nativeElement.querySelector('app-sidebar')).toBeTruthy();
  });

  it('should have correct order: navbar, history-list, sidebar', () => {
    const children = Array.from(fixture.nativeElement.children) as HTMLElement[];
    const tagNames = children.map((el) => el.tagName.toLowerCase());
    expect(tagNames).toEqual(['app-navbar', 'app-history-list', 'app-sidebar']);
  });
});