import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { vi, describe, it, expect, beforeEach } from 'vitest';

import { HistoryManagementService } from '../../services/history-management-service';
import { TaskHistory } from '../../models/task-history'; // Ajusta la ruta
import { HistoryList } from './history-list';

describe('HistoryList', () => {
  let component: HistoryList;
  let fixture: ComponentFixture<HistoryList>;
  let mockHistoryMS: {
    filteredHistories: ReturnType<typeof signal<TaskHistory[]>>; // ✅ ahora coincide con el componente
    loadHistory: ReturnType<typeof vi.fn>;
  };

  const mockHistories: TaskHistory[] = [
    {
      id: 1,
      taskId: 101,
      action: 'Created Task',
      actionDate: '2025-01-01T10:00:00',
      values: {
        id: 101,
        title: 'Comprar pan',
        description: 'Ir a la panadería',
        version: 1,
        status: 'To Do',
        dueDate: '2025-01-05',
        tags: ['frontend', 'backend'],
      },
    },
    {
      id: 2,
      taskId: 102,
      action: 'Updated',
      actionDate: '2025-02-15T14:30:00',
      values: {
        id: 102,
        title: 'Estudiar Angular',
        description: null,
        version: 2,
        status: 'In Progress',
        dueDate: null,
        tags: ['angular'],
      },
    },
    {
      id: 3,
      taskId: 103,
      action: 'Deleted',
      actionDate: '2025-03-10T09:15:00',
      values: {
        id: 103,
        title: 'Tarea sin tags',
        description: 'Sin etiquetas',
        version: 1,
        status: 'Done',
        dueDate: '2025-04-01',
        tags: undefined as unknown as string[],
      },
    },
  ];

  beforeEach(async () => {
    mockHistoryMS = {
      filteredHistories: signal<TaskHistory[]>([]), // ✅ inicialmente vacío
      loadHistory: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [HistoryList, FormsModule], // El componente standalone importa sus dependencias
      providers: [
        { provide: HistoryManagementService, useValue: mockHistoryMS },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HistoryList);
    component = fixture.componentInstance;
    mockHistoryMS.filteredHistories.set([...mockHistories]); // ✅ setear datos
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call loadHistory on init', () => {
    expect(mockHistoryMS.loadHistory).toHaveBeenCalledTimes(1);
  });

  it('should expose histories from service', () => {
    // ✅ Cambiado a component.histories()
    expect(component.histories()).toEqual(mockHistories);
  });

  describe('filteredHistories', () => {
    it('should return all histories when no filters set', () => {
      expect(component.filteredHistories()).toHaveLength(3);
    });

    it('should filter by id (partial match)', () => {
      component.filterId.set('1');
      fixture.detectChanges();
      const result = component.filteredHistories();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(1);

      component.filterId.set('2');
      fixture.detectChanges();
      expect(component.filteredHistories()).toHaveLength(1);
      expect(component.filteredHistories()[0].id).toBe(2);
    });

    it('should filter by taskId', () => {
      component.filterTaskId.set('102');
      fixture.detectChanges();
      const result = component.filteredHistories();
      expect(result).toHaveLength(1);
      expect(result[0].taskId).toBe(102);
    });

    it('should filter by action (startsWith)', () => {
      component.filterAction.set('Created');
      fixture.detectChanges();
      const result = component.filteredHistories();
      expect(result).toHaveLength(1);
      expect(result[0].action).toBe('Created Task');
    });

    it('should filter by actionDate (datetime-local exact)', () => {
      component.filterActionDate.set('2025-02-15T14:30');
      fixture.detectChanges();
      const result = component.filteredHistories();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(2);
    });

    it('should filter by title (case-insensitive)', () => {
      component.filterTitle.set('comprar');
      fixture.detectChanges();
      const result = component.filteredHistories();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(1);
    });

    it('should filter by description (case-insensitive)', () => {
      component.filterDescription.set('panadería');
      fixture.detectChanges();
      const result = component.filteredHistories();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(1);
    });

    it('should handle null description without error', () => {
      component.filterDescription.set('cualquier');
      fixture.detectChanges();
      expect(component.filteredHistories()).toHaveLength(0);
    });

    it('should filter by dueDate (YYYY-MM-DD) only for non-null dueDate', () => {
      component.filterDueDate.set('2025-01-05');
      fixture.detectChanges();
      const result = component.filteredHistories();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(1);
    });

    it('should handle null dueDate without matching dueDate filter', () => {
      component.filterDueDate.set('2025-03-01');
      fixture.detectChanges();
      expect(component.filteredHistories()).toHaveLength(0);
    });

    it('should filter by status exact', () => {
      component.filterStatus.set('To Do');
      fixture.detectChanges();
      const result = component.filteredHistories();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(1);
    });

    it('should filter by tags (comma-separated)', () => {
      component.filterTags.set('angular');
      fixture.detectChanges();
      const result = component.filteredHistories();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(2);
    });

    it('should handle undefined tags in filter by tags', () => {
      component.filterTags.set('sin etiquetas');
      fixture.detectChanges();
      expect(component.filteredHistories()).toHaveLength(0);
    });

    it('should combine multiple filters', () => {
      component.filterStatus.set('In Progress');
      component.filterTags.set('angular');
      fixture.detectChanges();
      const result = component.filteredHistories();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(2);
    });

    it('should return empty array if no matches', () => {
      component.filterTitle.set('no existe');
      fixture.detectChanges();
      expect(component.filteredHistories()).toEqual([]);
    });
  });

  describe('filter actions', () => {
    it('should update each filter via updateFilter', () => {
      const cases = [
        { type: 'id', value: '1' },
        { type: 'taskId', value: '101' },
        { type: 'action', value: 'Created' },
        { type: 'actionDate', value: '2025-01-01T10:00' },
        { type: 'title', value: 'test' },
        { type: 'description', value: 'desc' },
        { type: 'dueDate', value: '2025-01-05' },
        { type: 'status', value: 'To Do' },
        { type: 'tags', value: 'frontend' },
      ];
      for (const c of cases) {
        component.updateFilter(c.type, c.value);
        const propName = `filter${c.type.charAt(0).toUpperCase() + c.type.slice(1)}`;
        expect((component as any)[propName]()).toBe(c.value);
      }
    });

    it('should clear each filter via clearFilterField', () => {
      const types = ['id', 'taskId', 'action', 'actionDate', 'title', 'description', 'dueDate', 'status', 'tags'];
      for (const type of types) {
        component.updateFilter(type, 'some value');
        const propName = `filter${type.charAt(0).toUpperCase() + type.slice(1)}`;
        expect((component as any)[propName]()).toBe('some value');
        component.clearFilterField(type);
        expect((component as any)[propName]()).toBe('');
      }
    });

    it('should clear all filters', () => {
      component.filterId.set('1');
      component.filterTaskId.set('101');
      component.filterAction.set('Created');
      component.filterActionDate.set('2025-01-01T10:00');
      component.filterTitle.set('test');
      component.filterDescription.set('desc');
      component.filterDueDate.set('2025-01-05');
      component.filterStatus.set('To Do');
      component.filterTags.set('tag');

      component.clearFilters();

      expect(component.filterId()).toBe('');
      expect(component.filterTaskId()).toBe('');
      expect(component.filterAction()).toBe('');
      expect(component.filterActionDate()).toBe('');
      expect(component.filterTitle()).toBe('');
      expect(component.filterDescription()).toBe('');
      expect(component.filterDueDate()).toBe('');
      expect(component.filterStatus()).toBe('');
      expect(component.filterTags()).toBe('');
    });
  });

  describe('date formatting private methods', () => {
    it('should format date for comparison as YYYY-MM-DD', () => {
      const formatted = (component as any).formatDateForComparison('2025-01-05T00:00:00');
      expect(formatted).toBe('2025-01-05');
    });

    it('should return empty string for invalid date in formatDateForComparison', () => {
      const formatted = (component as any).formatDateForComparison('invalid');
      expect(formatted).toBe('');
    });

    it('should format datetime-local as YYYY-MM-DDTHH:mm', () => {
      const formatted = (component as any).formatDateTimeLocal('2025-01-01T10:00:00');
      expect(formatted).toBe('2025-01-01T10:00');
    });

    it('should return empty string for invalid date in formatDateTimeLocal', () => {
      const formatted = (component as any).formatDateTimeLocal('invalid');
      expect(formatted).toBe('');
    });
  });

  describe('template rendering', () => {
    it('should display table with rows for each history', () => {
      const rows = fixture.nativeElement.querySelectorAll('tbody tr');
      expect(rows).toHaveLength(3);
    });

    it('should show empty message when no filtered histories', () => {
      component.filterTitle.set('zzz');
      fixture.detectChanges();
      const emptyMessage = fixture.nativeElement.querySelector('.text-center.py-5');
      expect(emptyMessage).toBeTruthy();
      expect(emptyMessage.textContent).toContain('No hay registros que coincidan con los filtros');
    });

    it('should call clearFilters when "Limpiar" button clicked', () => {
      const clearSpy = vi.spyOn(component, 'clearFilters');
      const button = fixture.nativeElement.querySelector('button.btn-outline-secondary');
      button.click();
      expect(clearSpy).toHaveBeenCalled();
    });

    it('should render action and status cells with Spanish labels (F7/F8)', () => {
      fixture.detectChanges();
      const rows = fixture.nativeElement.querySelectorAll('tbody tr');
      const cells = rows[0].querySelectorAll('td');
      // Columna acción (td[1]) y columna estado (td[6])
      expect(cells[1].textContent?.trim()).toBe('Tarea creada');
      expect(cells[6].textContent?.trim()).toBe('Por hacer');
    });

    it('should map action keys to Spanish labels, preserving dynamic tag suffixes (F8)', () => {
      expect(component.actionLabel('Created Task')).toBe('Tarea creada');
      expect(component.actionLabel('Updated')).toBe('Actualizada');
      expect(component.actionLabel('Deleted')).toBe('Eliminada');
      expect(component.actionLabel('Add Tag: frontend')).toBe('Etiqueta añadida: frontend');
      expect(component.actionLabel('Delete Tag: backend')).toBe('Etiqueta eliminada: backend');
    });

    it('should map status keys to Spanish labels for display (F7)', () => {
      expect(component.statusLabel('In Progress')).toBe('En progreso');
      expect(component.statusLabel('Done')).toBe('Hecho');
    });

    it('should still filter by English status keys while showing Spanish labels (F7/F8)', () => {
      component.filterStatus.set('To Do');
      fixture.detectChanges();
      const rows = fixture.nativeElement.querySelectorAll('tbody tr');
      expect(rows).toHaveLength(1);
    });
  });
});
