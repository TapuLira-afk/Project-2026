import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskPrintButton } from './task-print-button';
import { EXPORT_API } from '../../../shared/tokens/tokens';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('TaskPrintButton', () => {
  let component: TaskPrintButton;
  let fixture: ComponentFixture<TaskPrintButton>;
  let mockExportService: {
    exportAllTasks: ReturnType<typeof vi.fn>;
    exportTaskById: ReturnType<typeof vi.fn>;
    exportTasksByStatus: ReturnType<typeof vi.fn>;
    downloadFile: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    mockExportService = {
      exportAllTasks: vi.fn(),
      exportTaskById: vi.fn(),
      exportTasksByStatus: vi.fn(),
      downloadFile: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [TaskPrintButton],
      providers: [
        { provide: EXPORT_API, useValue: mockExportService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskPrintButton);
    component = fixture.componentInstance;
    // No llamamos a detectChanges aquí; cada test lo hará cuando lo necesite.
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('onConfirmExport', () => {
    let closeSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      fixture.detectChanges(); // Para que @ViewChild asigne exportPopover
      closeSpy = vi.spyOn(component.exportPopover, 'close');
    });

    it('should call onExportAll and close popover when typePrint is "onExportAll"', () => {
      component.typePrint = 'onExportAll';
      const spyOnExportAll = vi.spyOn(component, 'onExportAll').mockImplementation(() => { });

      component.onConfirmExport();

      expect(spyOnExportAll).toHaveBeenCalled();
      expect(closeSpy).toHaveBeenCalled();
    });

    it('should call onExportById with taskId and close popover when typePrint is "onExportById"', () => {
      component.typePrint = 'onExportById';
      component.taskId = 123;
      const spyOnExportById = vi.spyOn(component, 'onExportById').mockImplementation(() => { });

      component.onConfirmExport();

      expect(spyOnExportById).toHaveBeenCalledWith(123);
      expect(closeSpy).toHaveBeenCalled();
    });

    it('should not call onExportById if taskId is null or undefined', () => {
      component.typePrint = 'onExportById';
      component.taskId = undefined;
      const spyOnExportById = vi.spyOn(component, 'onExportById');

      component.onConfirmExport();

      expect(spyOnExportById).not.toHaveBeenCalled();
      expect(closeSpy).toHaveBeenCalled();
    });

    it('should call onExportByStatus with status and close popover when typePrint is "onExportByStatus"', () => {
      component.typePrint = 'onExportByStatus';
      component.status = 'PENDING';
      const spyOnExportByStatus = vi.spyOn(component, 'onExportByStatus').mockImplementation(() => { });

      component.onConfirmExport();

      expect(spyOnExportByStatus).toHaveBeenCalledWith('PENDING');
      expect(closeSpy).toHaveBeenCalled();
    });

    it('should not call onExportByStatus if status is empty', () => {
      component.typePrint = 'onExportByStatus';
      component.status = '';
      const spyOnExportByStatus = vi.spyOn(component, 'onExportByStatus');

      component.onConfirmExport();

      expect(spyOnExportByStatus).not.toHaveBeenCalled();
      expect(closeSpy).toHaveBeenCalled();
    });

    it('should do nothing and close popover for unknown typePrint', () => {
      component.typePrint = 'invalid' as any;
      const spyOnExportAll = vi.spyOn(component, 'onExportAll');
      const spyOnExportById = vi.spyOn(component, 'onExportById');
      const spyOnExportByStatus = vi.spyOn(component, 'onExportByStatus');

      component.onConfirmExport();

      expect(spyOnExportAll).not.toHaveBeenCalled();
      expect(spyOnExportById).not.toHaveBeenCalled();
      expect(spyOnExportByStatus).not.toHaveBeenCalled();
      expect(closeSpy).toHaveBeenCalled();
    });
  });

  describe('export methods', () => {
    it('onExportAll should call exportService.exportAllTasks and downloadFile with "tareas.csv"', () => {
      const mockBlob = new Blob(['data'], { type: 'text/csv' });
      mockExportService.exportAllTasks.mockReturnValue(of(mockBlob));

      component.onExportAll();

      expect(mockExportService.exportAllTasks).toHaveBeenCalled();
      expect(mockExportService.downloadFile).toHaveBeenCalledWith(mockBlob, 'tareas.csv');
    });

    it('onExportById should call exportService.exportTaskById and downloadFile with correct filename', () => {
      const taskId = 5;
      const mockBlob = new Blob(['data'], { type: 'text/csv' });
      mockExportService.exportTaskById.mockReturnValue(of(mockBlob));

      component.onExportById(taskId);

      expect(mockExportService.exportTaskById).toHaveBeenCalledWith(taskId);
      expect(mockExportService.downloadFile).toHaveBeenCalledWith(mockBlob, `tarea_${taskId}.csv`);
    });

    it('onExportByStatus should call exportService.exportTasksByStatus and downloadFile with lowercase status', () => {
      const status = 'PENDING';
      const mockBlob = new Blob(['data'], { type: 'text/csv' });
      mockExportService.exportTasksByStatus.mockReturnValue(of(mockBlob));

      component.onExportByStatus(status);

      expect(mockExportService.exportTasksByStatus).toHaveBeenCalledWith(status);
      expect(mockExportService.downloadFile).toHaveBeenCalledWith(mockBlob, `tareas_${status.toLowerCase()}.csv`);
    });

    it('should handle error in exportAllTasks', () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => { });
      const error = new Error('Network error');
      mockExportService.exportAllTasks.mockReturnValue(throwError(() => error));

      component.onExportAll();

      expect(consoleErrorSpy).toHaveBeenCalledWith('Error inesperado', error);
      consoleErrorSpy.mockRestore();
    });

    it('should handle HttpErrorResponse in exportAllTasks', () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => { });
      const httpError = new HttpErrorResponse({ status: 404, statusText: 'Not Found' });
      mockExportService.exportAllTasks.mockReturnValue(throwError(() => httpError));

      component.onExportAll();

      expect(consoleErrorSpy).toHaveBeenCalledWith(`Error 404: ${httpError.message}`);
      consoleErrorSpy.mockRestore();
    });

    it('should handle error in onExportById', () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => { });
      const error = new Error('Network error');
      mockExportService.exportTaskById.mockReturnValue(throwError(() => error));

      component.onExportById(1);

      expect(consoleErrorSpy).toHaveBeenCalledWith('Error inesperado', error);
      consoleErrorSpy.mockRestore();
    });

    it('should handle HttpErrorResponse in onExportById', () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => { });
      const httpError = new HttpErrorResponse({ status: 500, statusText: 'Server Error' });
      mockExportService.exportTaskById.mockReturnValue(throwError(() => httpError));

      component.onExportById(1);

      expect(consoleErrorSpy).toHaveBeenCalledWith(`Error 500: ${httpError.message}`);
      consoleErrorSpy.mockRestore();
    });

    it('should handle error in onExportByStatus', () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => { });
      const error = new Error('Network error');
      mockExportService.exportTasksByStatus.mockReturnValue(throwError(() => error));

      component.onExportByStatus('PENDING');

      expect(consoleErrorSpy).toHaveBeenCalledWith('Error inesperado', error);
      consoleErrorSpy.mockRestore();
    });

    it('should handle HttpErrorResponse in onExportByStatus', () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => { });
      const httpError = new HttpErrorResponse({ status: 403, statusText: 'Forbidden' });
      mockExportService.exportTasksByStatus.mockReturnValue(throwError(() => httpError));

      component.onExportByStatus('PENDING');

      expect(consoleErrorSpy).toHaveBeenCalledWith(`Error 403: ${httpError.message}`);
      consoleErrorSpy.mockRestore();
    });
  });

  describe('closePopover', () => {
    it('should call exportPopover.close()', () => {
      fixture.detectChanges(); // Asigna el popover real
      const closeSpy = vi.spyOn(component.exportPopover, 'close');

      component.closePopover();

      expect(closeSpy).toHaveBeenCalled();
    });
  });

  describe('template rendering', () => {
    it('should render button with popover and icon', () => {
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('button');
      expect(button).toBeTruthy();
      expect(button.getAttribute('aria-label')).toBe('Exportar tareas');
      const icon = button.querySelector('i.bi-file-earmark-arrow-down');
      expect(icon).toBeTruthy();
    });

    it('should have host style --color binding', () => {
      // Asignar color antes de la primera detección de cambios
      component.color = '#ff0000';
      fixture.detectChanges(); // Primera y única detección en este test
      const host = fixture.nativeElement as HTMLElement;
      expect(host.style.getPropertyValue('--color')).toBe('#ff0000');
    });

    it('should map status keys to Spanish labels for display (F7)', () => {
      component.status = 'To Do';
      expect(component.statusLabel()).toBe('Por hacer');
      component.status = 'In Progress';
      expect(component.statusLabel()).toBe('En progreso');
      component.status = 'Done';
      expect(component.statusLabel()).toBe('Hecho');
    });
  });
});