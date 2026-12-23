import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskStatusBreakdown } from './task-status-breakdown';
import { TASK_STATUSES } from '../../../shared/constants/constants';
import { TaskManagementService } from '../../services/task-management-service';

import { vi, describe, it, expect, beforeEach } from 'vitest';
import { Renderer2 } from '@angular/core';

describe('TaskStatusBreakdown (Integration)', () => {
  let component: TaskStatusBreakdown;
  let fixture: ComponentFixture<TaskStatusBreakdown>;
  let mockTaskMs: {
    tasksToDoCount: ReturnType<typeof vi.fn>;
    tasksInProgressCount: ReturnType<typeof vi.fn>;
    tasksDoneCount: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    mockTaskMs = {
      tasksToDoCount: vi.fn(),
      tasksInProgressCount: vi.fn(),
      tasksDoneCount: vi.fn(),
    };

    TestBed.configureTestingModule({
      imports: [TaskStatusBreakdown],
      providers: [
        { provide: TaskManagementService, useValue: mockTaskMs },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskStatusBreakdown);
    component = fixture.componentInstance;
  });

  it('should be created', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should apply the background color to the host element', () => {
      // Espiar el método setStyle del Renderer2 real inyectado en el componente
      const renderer = (component as any).renderer;
      const setStyleSpy = vi.spyOn(renderer, 'setStyle');

      component.bgColor = '#123456';
      component.ngOnInit(); // Llamada manual

      expect(setStyleSpy).toHaveBeenCalledWith(
        (component as any).el.nativeElement,
        '--badge-bg',
        '#123456'
      );
    });

    it('should apply default background color if no input provided', () => {
      const renderer = (component as any).renderer;
      const setStyleSpy = vi.spyOn(renderer, 'setStyle');

      component.ngOnInit(); // bgColor por defecto '#FFFFFF'

      expect(setStyleSpy).toHaveBeenCalledWith(
        (component as any).el.nativeElement,
        '--badge-bg',
        '#FFFFFF'
      );
    });
  });

  describe('countTaks', () => {
    it('should return tasksToDoCount when statusTasks is "To Do"', () => {
      mockTaskMs.tasksToDoCount.mockReturnValue(5);
      component.statusTasks = TASK_STATUSES[0];
      fixture.detectChanges();

      expect(component.countTaks()).toBe(5);
    });

    it('should return tasksInProgressCount when statusTasks is "In Progress"', () => {
      mockTaskMs.tasksInProgressCount.mockReturnValue(3);
      component.statusTasks = TASK_STATUSES[1];
      fixture.detectChanges();

      expect(component.countTaks()).toBe(3);
    });

    it('should return tasksDoneCount when statusTasks is "Done"', () => {
      mockTaskMs.tasksDoneCount.mockReturnValue(2);
      component.statusTasks = TASK_STATUSES[2];
      fixture.detectChanges();

      expect(component.countTaks()).toBe(2);
    });

    it('should return 0 for unknown status', () => {
      component.statusTasks = 'Unknown Status';
      fixture.detectChanges();

      expect(component.countTaks()).toBe(0);
    });
  });

  describe('template rendering', () => {
    it('should display the statusTasks text localized to Spanish (F7)', () => {
      component.statusTasks = 'To Do';
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.textContent).toContain('Por hacer');
      expect(compiled.textContent).not.toContain('To Do');
    });

    it('should show correct count and visually-hidden text', () => {
      mockTaskMs.tasksToDoCount.mockReturnValue(4);
      component.statusTasks = TASK_STATUSES[0];
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      // El contador se muestra en la plantilla; verificamos que aparezca el número
      expect(compiled.textContent).toContain('4');
      // Texto accesible
      expect(compiled.textContent).toContain('Total de tareas Por hacer');
    });

    it('should apply conditional class bg-wg-to-do when status is "To Do"', () => {
      component.statusTasks = TASK_STATUSES[0];
      fixture.detectChanges();

      const badge = fixture.nativeElement.querySelector('.total-tasks-counter');
      expect(badge.classList).toContain('bg-wg-to-do');
      expect(badge.classList).not.toContain('bg-wg-in-progress');
      expect(badge.classList).not.toContain('bg-wg-done');
    });

    it('should apply conditional class bg-wg-in-progress when status is "In Progress"', () => {
      component.statusTasks = TASK_STATUSES[1];
      fixture.detectChanges();

      const badge = fixture.nativeElement.querySelector('.total-tasks-counter');
      expect(badge.classList).toContain('bg-wg-in-progress');
    });

    it('should apply conditional class bg-wg-done when status is "Done"', () => {
      component.statusTasks = TASK_STATUSES[2];
      fixture.detectChanges();

      const badge = fixture.nativeElement.querySelector('.total-tasks-counter');
      expect(badge.classList).toContain('bg-wg-done');
    });

    it('should not apply any status class for unknown status', () => {
      component.statusTasks = 'Unknown';
      fixture.detectChanges();

      const badge = fixture.nativeElement.querySelector('.total-tasks-counter');
      expect(badge.classList).not.toContain('bg-wg-to-do');
      expect(badge.classList).not.toContain('bg-wg-in-progress');
      expect(badge.classList).not.toContain('bg-wg-done');
    });
  });
});
