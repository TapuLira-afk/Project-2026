import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { RouterTestingModule } from '@angular/router/testing';
import { Sidebar } from './sidebar';
import { EXPORT_API, SIDEBAR_API, TOAST_API } from '../../../shared/tokens/tokens';
import { TaskManagementService } from '../../services/task-management-service';
import { ToastInfo } from '../../models/toast-info';
import { signal } from '@angular/core';
import { A11yModule } from '@angular/cdk/a11y';
import { TOAST_MESSAGES } from '../../../shared/constants/constants';
import { of, throwError } from 'rxjs';

describe('Sidebar', () => {
  let component: Sidebar;
  let fixture: ComponentFixture<Sidebar>;
  let mockSidebarService: { initialize: any; close: any; dispose: any };
  let mockTaskMs: { tasksDoneCount: any; cleanDoneTasks: any };
  let mockToastService: { show: any };
  let mockExportService: { exportAllTasks: any; downloadFile: any };

  let tasksDoneCountSignal: ReturnType<typeof signal<number>>;

  beforeEach(async () => {
    // Mocks de servicios
    mockSidebarService = {
      initialize: vi.fn(),
      close: vi.fn(),
      dispose: vi.fn(),
    };

    tasksDoneCountSignal = signal(0);
    mockTaskMs = {
      tasksDoneCount: tasksDoneCountSignal,
      cleanDoneTasks: vi.fn(),
    };

    mockToastService = {
      show: vi.fn(),
    };

    mockExportService = {
      exportAllTasks: vi.fn(),
      downloadFile: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [
        Sidebar,
        RouterTestingModule,
        A11yModule, // Para cdkTrapFocus y cdkTrapFocusAutoCapture
      ],
      providers: [
        { provide: SIDEBAR_API, useValue: mockSidebarService },
        { provide: TaskManagementService, useValue: mockTaskMs },
        { provide: TOAST_API, useValue: mockToastService },
        { provide: EXPORT_API, useValue: mockExportService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Sidebar);
    component = fixture.componentInstance;
    fixture.detectChanges(); // Dispara ngAfterViewInit
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize sidebar service after view init with the offcanvas element', () => {
    expect(mockSidebarService.initialize).toHaveBeenCalledTimes(1);
    expect(mockSidebarService.initialize).toHaveBeenCalledWith(
      component.offcanvasElement.nativeElement
    );
  });

  it('should compute tasksDoneCount from service signal', () => {
    tasksDoneCountSignal.set(5);
    fixture.detectChanges();
    expect(component.tasksDoneCount()).toBe(5);
  });

  describe('cleanDoneTasks', () => {
    it('should do nothing if no tasks done', () => {
      tasksDoneCountSignal.set(0);
      component.cleanDoneTasks();

      expect(mockTaskMs.cleanDoneTasks).not.toHaveBeenCalled();
      expect(mockToastService.show).not.toHaveBeenCalled();
    });

    it('should clean tasks and show toast if tasks done exist', () => {
      tasksDoneCountSignal.set(3);
      component.cleanDoneTasks();

      expect(mockTaskMs.cleanDoneTasks).toHaveBeenCalledTimes(1);
      expect(mockToastService.show).toHaveBeenCalledTimes(1);

      const toastArg = mockToastService.show.mock.calls[0][0] as ToastInfo;
      expect(toastArg.header).toBe(TOAST_MESSAGES.DELETE_TASKS.header);
      expect(toastArg.body).toContain('3');
      expect(toastArg.delay).toBe(TOAST_MESSAGES.DELETE_TASKS.delay);
      expect(toastArg.classname).toBe(TOAST_MESSAGES.DELETE_TASKS.classname);
    });
  });

  describe('exportTasks', () => {
    it('should call exportAllTasks and downloadFile with "tareas.csv"', () => {
      const mockBlob = new Blob(['data'], { type: 'text/csv' });
      mockExportService.exportAllTasks.mockReturnValue(of(mockBlob));

      component.exportTasks();

      expect(mockExportService.exportAllTasks).toHaveBeenCalledTimes(1);
      expect(mockExportService.downloadFile).toHaveBeenCalledWith(mockBlob, 'tareas.csv');
    });

    it('should log error if exportAllTasks fails', () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => { });
      const error = new Error('Network error');
      mockExportService.exportAllTasks.mockReturnValue(throwError(() => error));

      component.exportTasks();

      expect(mockExportService.exportAllTasks).toHaveBeenCalled();
      expect(consoleErrorSpy).toHaveBeenCalledWith('Error inesperado', error);
      consoleErrorSpy.mockRestore();
    });
  });

  it('should close sidebar on drop', () => {
    component.drop();
    expect(mockSidebarService.close).toHaveBeenCalledTimes(1);
  });

  it('should dispose sidebar service on destroy', () => {
    component.ngOnDestroy();
    expect(mockSidebarService.dispose).toHaveBeenCalledTimes(1);
  });
});